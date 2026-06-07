/**
 * 模块十二 · 容器·键盘·收尾 —— 参考源码片段（真实摘自 PeachOS 64 位）
 *
 * 真实源码：
 *   src/lib/vector/vector.c —— 动态数组 vector_new/push/at/resize/reorder
 *   src/keyboard/keyboard.c —— 键盘环形缓冲 push/pop、keyboard_init/insert
 *   src/kernel.c            —— kernel_main 总装流程
 *   src/string/string.c     —— 内核自实现字符串工具
 *
 * codeHL(n) 的 n 是下面每个 code 字符串的「面板相对行号」(第 1 行=1)。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.extras = window.CODE_DATA.extras || {};

/* M12-01 动态数组 vector —— src/lib/vector/vector.c（物理行 59-121） */
window.CODE_DATA.extras["vector-container"] = {
    srcFile: "src/lib/vector/vector.c",
    srcLines: [59, 121],
    code: `// 创建动态数组：按元素大小存储，记录每次扩容预留量
struct vector *vector_new(size_t element_size, size_t total_reserved_elements_per_resize, int flags)
{
    struct vector *vec = kpzalloc(sizeof(struct vector));
    if (!vec) return NULL;            // 内存不足
    vec->e_size = element_size;       // 每个元素的字节大小
    vec->flags = flags;
    vec->t_elems = 0;                 // 当前元素个数
    vec->t_reserved_elements = total_reserved_elements_per_resize; // 扩容预留
    vec->tm_elems = 0;                // 当前内存能容纳的元素数
    vec->memory = NULL;               // 数据区(惰性分配)
    return vec;
}

// 扩容：若现有内存装不下，则 krealloc 扩大(会使旧指针失效)
int vector_resize(struct vector *vec, size_t total_needed_elements)
{
    int res = 0;
    size_t total_elements_required = vec->t_elems + total_needed_elements;
    if (vec->tm_elems > total_elements_required)
        return 0;                     // 现有内存已够，无需扩容

    // 需要扩容：预留量 + 需求量，换算成字节后 krealloc
    size_t final_total = vec->t_reserved_elements + total_elements_required;
    size_t total_bytes_required = final_total * vec->e_size;
    vec->memory = krealloc(vec->memory, total_bytes_required);
    if (!vec->memory) { res = -ENOMEM; goto out; }

    vec->tm_elems = final_total;      // 记录新容量(只增不减)
out:
    return res;
}`
};

/* M12-02 vector 读写与扩容 —— src/lib/vector/vector.c（物理行 123-310 选段） */
window.CODE_DATA.extras["vector-at-push"] = {
    srcFile: "src/lib/vector/vector.c",
    srcLines: [123, 310],
    code: `// 在末尾追加一个元素：先按需扩容，再 memcpy 拷入
int vector_push(struct vector *vec, void *elem)
{
    int res = 0;
    res = vector_resize(vec, 1);      // ① 可能触发 krealloc 扩容
    if (res < 0) goto out;

    res = vec->t_elems;               // ② 返回写入的下标(即当前个数)
    // ③ 把 elem 处 e_size 字节拷到第 t_elems 个槽位
    memcpy(vector_memory_at_index(vec, vec->t_elems), elem, vec->e_size);
    vec->t_elems++;                   // ④ 元素计数 +1
out:
    return res;
}

// 按下标取值：要求调用者传 size 防越界，拷贝到 data_out
int vector_at(struct vector *vec, size_t index, void *data_out, size_t size)
{
    int res = 0;
    if (size < vec->e_size) { res = -EINVARG; goto out; } // size 校验
    if (!data_out) { res = -EINVARG; goto out; }

    res = vector_valid_bounds(vec, index);  // 下标越界检查
    if (res < 0) goto out;

    // 拷贝「值」给调用者(不返回指针：krealloc 可能搬迁内存使指针失效)
    memcpy(data_out, vector_memory_at_index(vec, index), vec->e_size);
out:
    if (res < 0) memset(data_out, 0, size); // 出错时清零输出
    return res;
}`
};

/* M12-03 vector 排序 reorder —— src/lib/vector/vector.c（物理行 198-249） */
window.CODE_DATA.extras["vector-reorder"] = {
    srcFile: "src/lib/vector/vector.c",
    srcLines: [198, 249],
    code: `// 用比较回调对元素冒泡排序(图形子系统按 z_index 排层用)
void vector_reorder(struct vector* vec, VECTOR_REORDER_FUNCTION reorder_function)
{
    if (!vec || !reorder_function) return;

    size_t count = vector_count(vec);
    if (count < 2) return;            // 0/1 个元素无需排序

    // 借两个临时缓冲在交换时暂存元素
    uint8_t* elem1 = kzalloc(vec->e_size);
    uint8_t* elem2 = kzalloc(vec->e_size);
    if (!elem1 || !elem2) { if (elem1) kfree(elem1); if (elem2) kfree(elem2); return; }

    for (size_t i = 0; i < count - 1; i++)          // 冒泡外层
    {
        for (size_t j = 0; j < count - i - 1; j++)  // 相邻两两比较
        {
            if (vector_at(vec, j, elem1, vec->e_size) < 0) goto cleanup;
            if (vector_at(vec, j + 1, elem2, vec->e_size) < 0) goto cleanup;
            // 回调 > 0 表示 elem1 应排在 elem2 之后 → 交换
            if (reorder_function(elem1, elem2) > 0)
            {
                vector_overwrite(vec, j, elem2, vec->e_size);
                vector_overwrite(vec, j + 1, elem1, vec->e_size);
            }
        }
    }
cleanup:
    kfree(elem1);
    kfree(elem2);
}`
};

/* M12-04 键盘环形缓冲 —— src/keyboard/keyboard.c（物理行 69-128） */
window.CODE_DATA.extras["keyboard-buffer"] = {
    srcFile: "src/keyboard/keyboard.c",
    srcLines: [69, 128],
    code: `// tail 取模得到环形缓冲的真实写入下标
static int keyboard_get_tail_index(struct process* process)
{
    return process->keyboard.tail % sizeof(process->keyboard.buffer);
}

// 中断里收到按键 → 写入「当前进程」的环形缓冲尾部
void keyboard_push(char c)
{
    struct process* process = process_current();
    if (!process) return;
    if (c == 0) return;

    int real_index = keyboard_get_tail_index(process); // tail % size
    process->keyboard.buffer[real_index] = c;          // 写 tail 处
    process->keyboard.tail++;                          // 推进 tail
}

// 用户态 getkey → 从环形缓冲头部取一个按键
char keyboard_pop()
{
    if (!task_current()) return 0;
    struct process* process = task_current()->process;
    int real_index = process->keyboard.head % sizeof(process->keyboard.buffer);
    char c = process->keyboard.buffer[real_index];     // 读 head 处
    if (c == 0x00) return 0;                            // 空，无按键

    process->keyboard.buffer[real_index] = 0;           // 取走后清空
    process->keyboard.head++;                           // 推进 head
    return c;
}`
};

/* M12-05 键盘子系统与链表 —— src/keyboard/keyboard.c（物理行 38-66） */
window.CODE_DATA.extras["keyboard-init"] = {
    srcFile: "src/keyboard/keyboard.c",
    srcLines: [38, 66],
    code: `// 键盘子系统入口：链入经典 PS2 驱动并执行其 init
void keyboard_init()
{
    keyboard_insert(classic_init());   // classic_init 返回 classic 驱动结构
}

// 把一个键盘驱动链入全局键盘链表
int keyboard_insert(struct keyboard* keyboard)
{
    int res = 0;
    if (keyboard->init == 0)           // 驱动必须提供 init 回调
    {
        res = -EINVARG;
        goto out;
    }

    if (keyboard_list_last)            // 链表非空：接到尾部
    {
        keyboard_list_last->next = keyboard;
        keyboard_list_last = keyboard;
    }
    else                               // 链表为空：成为头与尾
    {
        keyboard_list_head = keyboard;
        keyboard_list_last = keyboard;
    }

    res = keyboard->init();            // 执行驱动 init(注册 IRQ)
out:
    return res;
}`
};

/* M12-06 kernel_main 总装流程 —— src/kernel.c（物理行 124-234 选段） */
window.CODE_DATA.extras["kernel-main-flow"] = {
    srcFile: "src/kernel.c",
    srcLines: [124, 234],
    code: `// 64 位内核总装线：把所有子系统按依赖顺序串起来
void kernel_main()
{
    kheap_init();                                   // ① 内核堆
    kernel_paging_desc = paging_desc_new(PAGING_MAP_LEVEL_4); // ② 四级页表
    paging_map_e820_memory_regions(kernel_paging_desc);
    paging_switch(kernel_paging_desc);              // 切到内核地址空间
    kheap_post_paging();                            // 多堆就绪

    graphics_setup(&default_graphics_info);         // ③ 图形(framebuffer)
    idt_init();                                     // ④ 中断描述符表
    fs_init();                                      // ⑤ 文件系统(VFS)
    disk_search_and_init();                         // ⑥ 磁盘枚举
    gpt_init();                                     // ⑦ GPT 多分区
    font_system_init();                             // ⑧ 字体
    terminal_system_setup();                        // ⑨ 图形终端

    // ⑩ 设置并加载 TSS(Ring3→Ring0 切栈)
    gdt_set_tss(tssdesc, &tss, sizeof(tss)-1, TSS_DESCRIPTOR_TYPE, 0x00);
    tss_load(KERNEL_LONG_MODE_TSS_SELECTOR);

    process_system_init();                          // ⑪ 进程系统
    isr80h_register_commands();                     // ⑫ 注册系统调用表
    keyboard_init();                                // ⑬ 键盘

    // ⑭ 加载第一个用户进程并降权进 Ring3
    struct process* process = 0;
    int res = process_load_switch("@:/blank.elf", &process);
    if (res != PEACHOS_ALL_OK) panic("Failed to load user program\\n");
    task_run_first_ever_task();
}`
};

/* M12-07 内核字符串工具 —— src/string/string.c（物理行 30-93 选段） */
window.CODE_DATA.extras["string-utils"] = {
    srcFile: "src/string/string.c",
    srcLines: [30, 93],
    code: `// 裸机内核没有 libc，string.c 自己实现这些工具
// 大写字母转小写(供大小写不敏感比较)
char tolower(char s1)
{
    if (s1 >= 65 && s1 <= 90) s1 += 32;
    return s1;
}

// 求字符串长度：数到 '\\0' 为止
int strlen(const char* ptr)
{
    int i = 0;
    while(*ptr != 0) { i++; ptr += 1; }
    return i;
}

// 大小写不敏感比较前 n 个字符(路径/文件名比较用)
int istrncmp(const char* s1, const char* s2, int n)
{
    unsigned char u1, u2;
    while(n-- > 0)
    {
        u1 = (unsigned char)*s1++;
        u2 = (unsigned char)*s2++;
        if (u1 != u2 && tolower(u1) != tolower(u2)) return u1 - u2;
        if (u1 == '\\0') return 0;
    }
    return 0;
}

// 拷贝字符串(含结尾 '\\0')
char* strcpy(char* dest, const char* src)
{
    char* res = dest;
    while(*src != 0) { *dest = *src; src += 1; dest += 1; }
    *dest = 0x00;
    return res;
}`
};
