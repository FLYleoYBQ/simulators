/**
 * 模块六 · 任务与进程 —— 参考源码片段
 *
 * 真实源码摘自 PeachOS：
 *   src/kernel.c                 —— print / panic
 *   src/gdt/gdt.c                —— gdt_structured_to_gdt / encodeGdtEntry
 *   src/task/tss.asm             —— tss_load (ltr)
 *   src/task/task.c              —— task_new / task_next / task_switch
 *   src/task/task.asm            —— task_return (iret 降权)
 *   src/task/process.c           —— 进程表 / process_load_for_slot / process_map_memory
 *   src/memory/paging/paging.c   —— paging_map / paging_map_range / paging_map_to
 *
 * srcLines 为片段在真实文件中的物理行号区间（文件头约 31 行 GPL 注释）。
 * 概念课（理解用户态）无对应源码，srcFile/srcLines 置 null，code 放示意伪代码。
 * codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」(第 1 行=1)。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.task = window.CODE_DATA.task || {};

/* M6-01 实现内核 panic —— src/kernel.c（物理行 124-140） */
window.CODE_DATA.task["kernel-panic"] = {
    srcFile: "src/kernel.c",
    srcLines: [124, 140],
    code: `// 打印字符串到屏幕（逐字符写显存）
void print(const char* str)
{
    size_t len = strlen(str);
    for (int i = 0; i < len; i++)
    {
        terminal_writechar(str[i], 15);
    }
}

// 内核 panic：遇到不可恢复错误时打印信息并永久停机
void panic(const char* msg)
{
    print(msg);          // 先把错误信息打到屏幕
    while(1) {}          // 死循环挂起：宁可停机也不带病运行
}`
};

/* M6-02 理解用户态 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.task["understanding-userland"] = {
    srcFile: null,
    srcLines: null,
    code: `/* ===== 示意：Ring0 内核态 vs Ring3 用户态（非真实源码）===== */
/* x86 用 CPL(当前特权级) 0~3 控制权限，PeachOS 只用 0 和 3 */

/* Ring0：内核全权——可执行特权指令、直接访问硬件与全部内存 */
kernel_code_segment.DPL = 0;   // 0x9a 类型，内核代码段
kernel_data_segment.DPL = 0;   // 0x92 类型，内核数据段

/* Ring3：用户受限——不能碰硬件端口、不能改页表，越权即触发异常 */
user_code_segment.DPL = 3;     // 0xfa 类型，用户代码段
user_data_segment.DPL = 3;     // 0xf2 类型，用户数据段

/* 用户态想请求内核服务，只能经「软中断 int 0x80」受控陷入内核 */
if (user_wants_service) {
    asm("int 0x80");           // 陷入内核（提权到 Ring0 执行）
}`
};

/* M6-03 用 C 改写 GDT 段描述符 —— src/gdt/gdt.c gdt_structured_to_gdt（物理行 65-71） */
window.CODE_DATA.task["gdt-in-c"] = {
    srcFile: "src/gdt/gdt.c",
    srcLines: [65, 71],
    code: `// ① 先用「人类可读」的 C 结构体数组描述每个段（在 kernel.c 中定义）：
//   {.base=0, .limit=0xffffffff, .type=0x9a}  内核代码段 Ring0
//   {.base=0, .limit=0xffffffff, .type=0x92}  内核数据段 Ring0
//   {.base=0, .limit=0xffffffff, .type=0xf8}  用户代码段 Ring3
//   {.base=0, .limit=0xffffffff, .type=0xf2}  用户数据段 Ring3
//   {.base=&tss, .limit=sizeof(tss), .type=0xE9}  TSS 段

// ② 把结构体数组逐项编码成 CPU 要求的真实 GDT 字节布局
void gdt_structured_to_gdt(struct gdt* gdt, struct gdt_structured* structured_gdt, int total_entires)
{
    for (int i = 0; i < total_entires; i++)
    {
        encodeGdtEntry((uint8_t*)&gdt[i], structured_gdt[i]);
    }
}`
};

/* M6-04 实现 TSS —— src/task/tss.asm（物理行 30-40） */
window.CODE_DATA.task["implement-tss"] = {
    srcFile: "src/task/tss.asm",
    srcLines: [30, 40],
    code: `section .asm

global tss_load

; void tss_load(int tss_segment)
tss_load:
    push ebp
    mov ebp, esp
    mov ax, [ebp+8] ; 取参数：TSS 段选择子 (0x28)
    ltr ax          ; LTR 指令把 TSS 段加载进任务寄存器 TR
    pop ebp
    ret`
};

/* M6-05 实现任务基础 —— src/task/task.c task_new（物理行 57-91） */
window.CODE_DATA.task["task-foundations"] = {
    srcFile: "src/task/task.c",
    srcLines: [57, 91],
    code: `// 创建一个新任务：分配结构、初始化现场、链入任务链表
struct task *task_new(struct process *process)
{
    int res = 0;
    struct task *task = kzalloc(sizeof(struct task)); // 在堆上分配 task 结构
    if (!task) { res = -ENOMEM; goto out; }

    res = task_init(task, process);   // 初始化寄存器现场、独立页目录
    if (res != PEACHOS_ALL_OK) { goto out; }

    if (task_head == 0)               // 链表为空：这是第一个任务
    {
        task_head = task;
        task_tail = task;
        current_task = task;
        goto out;
    }

    task_tail->next = task;           // 否则接到链表尾部
    task->prev = task_tail;
    task_tail = task;
out:
    if (ISERR(res)) { task_free(task); return ERROR(res); }
    return task;
}`
};

/* M6-06 实现进程基础(上) —— src/task/process.c（物理行 45-78） */
window.CODE_DATA.task["process-foundations-1"] = {
    srcFile: "src/task/process.c",
    srcLines: [45, 78],
    code: `// 当前正在运行的进程
struct process* current_process = 0;
// 全局进程表：按 id 存放所有进程
static struct process* processes[PEACHOS_MAX_PROCESSES] = {};

// 进程结构初始化：整块清零
static void process_init(struct process* process)
{
    memset(process, 0, sizeof(struct process));
}

struct process* process_current()
{
    return current_process;
}

// 按 id 从进程表取进程
struct process* process_get(int process_id)
{
    if (process_id < 0 || process_id >= PEACHOS_MAX_PROCESSES)
        return NULL;
    return processes[process_id];
}

// 切换「当前进程」指针
int process_switch(struct process* process)
{
    current_process = process;
    return 0;
}`
};

/* M6-07 实现进程基础(下) —— src/task/process.c process_load_for_slot（物理行 530-601） */
window.CODE_DATA.task["process-foundations-2"] = {
    srcFile: "src/task/process.c",
    srcLines: [530, 601],
    code: `// 把磁盘上的程序加载成一个进程，占用指定槽位
int process_load_for_slot(const char* filename, struct process** process, int process_slot)
{
    int res = 0;
    struct process* _process;
    if (process_get(process_slot) != 0) { res = -EISTKN; goto out; } // 槽位已被占用

    _process = kzalloc(sizeof(struct process));   // 分配进程结构
    if (!_process) { res = -ENOMEM; goto out; }

    process_init(_process);
    res = process_load_data(filename, _process);  // 读程序文件到内存(ELF/二进制)
    if (res < 0) { goto out; }

    _process->stack = kzalloc(PEACHOS_USER_PROGRAM_STACK_SIZE); // 分配用户栈
    if (!_process->stack) { res = -ENOMEM; goto out; }

    strncpy(_process->filename, filename, sizeof(_process->filename));
    _process->id = process_slot;

    _process->task = task_new(_process);           // 为进程创建主任务(执行流)
    if (ERROR_I(_process->task) == 0) { res = ERROR_I(_process->task); _process->task = NULL; goto out; }

    res = process_map_memory(_process);            // 映射程序与栈到虚拟内存
    if (res < 0) { goto out; }

    *process = _process;
    processes[process_slot] = _process;            // 登记进全局进程表
out:
    if (ISERR(res)) {
        if (_process) { process_free_process(_process); _process = NULL; *process = NULL; }
    }
    return res;
}`
};

/* M6-08 打包 GDT(结构体对齐) —— src/gdt/gdt.c encodeGdtEntry（物理行 35-64） */
window.CODE_DATA.task["packing-gdt"] = {
    srcFile: "src/gdt/gdt.c",
    srcLines: [35, 64],
    code: `// 把人类可读的 gdt_structured 编码成 CPU 要求的 8 字节紧凑布局
void encodeGdtEntry(uint8_t* target, struct gdt_structured source)
{
    if ((source.limit > 65536) && ((source.limit & 0xFFF) != 0xFFF))
        panic("encodeGdtEntry: Invalid argument\\n");

    target[6] = 0x40;
    if (source.limit > 65536)          // 段限长超 64KB：改用 4KB 粒度
    {
        source.limit = source.limit >> 12;
        target[6] = 0xC0;
    }

    // 编码段限长 limit（拆散到 byte0、byte1、byte6 低 4 位）
    target[0] = source.limit & 0xFF;
    target[1] = (source.limit >> 8) & 0xFF;
    target[6] |= (source.limit >> 16) & 0x0F;

    // 编码段基址 base（拆散到 byte2、byte3、byte4、byte7）
    target[2] = source.base & 0xFF;
    target[3] = (source.base >> 8) & 0xFF;
    target[4] = (source.base >> 16) & 0xFF;
    target[7] = (source.base >> 24) & 0xFF;

    // 设置类型/访问字节
    target[5] = source.type;
}`
};

/* M6-09 实现用户态功能 —— src/task/task.asm task_return（物理行 38-76） */
window.CODE_DATA.task["userland-functionality"] = {
    srcFile: "src/task/task.asm",
    srcLines: [38, 76],
    code: `; void task_return(struct registers* regs);
; 在内核栈上「伪造」一个 iret 栈帧，iret 后 CPU 跳入 Ring3 执行用户代码
task_return:
    mov ebp, esp
    mov ebx, [ebp+4]      ; ebx = regs 结构指针
    push dword [ebx+44]   ; 压入用户数据段选择子 (ss)
    push dword [ebx+40]   ; 压入用户栈指针 (esp)

    mov eax, [ebx+36]
    or eax, 0x200         ; 置 IF 位：进入用户态后开中断
    push eax              ; 压入 eflags

    push dword [ebx+32]   ; 压入用户代码段选择子 (cs)
    push dword [ebx+28]   ; 压入用户入口地址 (eip)

    mov ax, [ebx+44]      ; 把数据段寄存器都设为用户数据段
    mov ds, ax
    mov es, ax
    mov fs, ax
    mov gs, ax

    push dword [ebp+4]
    call restore_general_purpose_registers ; 恢复通用寄存器现场
    add esp, 4

    iretd                 ; 弹出伪造帧 → 降权进入 Ring3 用户态！`
};

/* M6-10 创建第一个用户进程 —— src/task/process.c 映射函数（物理行 433-491） */
window.CODE_DATA.task["first-user-process"] = {
    srcFile: "src/task/process.c",
    srcLines: [433, 491],
    code: `// ① 把二进制程序映射到固定用户虚拟地址 0x400000
int process_map_binary(struct process* process)
{
    int res = 0;
    paging_map_to(process->task->page_directory, (void*) PEACHOS_PROGRAM_VIRTUAL_ADDRESS,
                  process->ptr, paging_align_address(process->ptr + process->size),
                  PAGING_IS_PRESENT | PAGING_ACCESS_FROM_ALL | PAGING_IS_WRITEABLE);
    return res;
}

// ② 根据文件类型映射程序页面，最后再映射用户栈
int process_map_memory(struct process* process)
{
    int res = 0;
    switch(process->filetype)
    {
        case PROCESS_FILETYPE_ELF:
            res = process_map_elf(process);   // ELF：按程序头逐段映射
        break;
        case PROCESS_FILETYPE_BINARY:
            res = process_map_binary(process);
        break;
        default:
            panic("process_map_memory: Invalid filetype\\n");
    }
    if (res < 0) { goto out; }

    // 映射用户栈到栈顶虚拟地址
    paging_map_to(process->task->page_directory, (void*)PEACHOS_PROGRAM_VIRTUAL_STACK_ADDRESS_END,
                  process->stack, paging_align_address(process->stack+PEACHOS_USER_PROGRAM_STACK_SIZE),
                  PAGING_IS_PRESENT | PAGING_ACCESS_FROM_ALL | PAGING_IS_WRITEABLE);
out:
    return res;
}`
};

/* M6-11 执行进程并降权到用户态 —— src/task/task.c task_next + task_switch（物理行 138-154） */
window.CODE_DATA.task["drop-to-userland"] = {
    srcFile: "src/task/task.c",
    srcLines: [138, 154],
    code: `// 切换到下一个任务并降权运行它
void task_next()
{
    struct task* next_task = task_get_next();
    if (!next_task) { panic("No more tasks!\\n"); }
    task_switch(next_task);                 // ① 切到该任务的页目录
    task_return(&next_task->registers);     // ② 恢复寄存器+iret 降到 Ring3
}

// 把「当前任务」指向 task，并切换到它的页目录
int task_switch(struct task *task)
{
    current_task = task;                     // 更新当前任务指针
    paging_switch(task->page_directory);     // 切换 CR3 到进程独立页目录
    return 0;
}`
};

/* M6-12 调整分页功能 —— src/memory/paging/paging.c 映射接口（物理行 119-173） */
window.CODE_DATA.task["change-paging"] = {
    srcFile: "src/memory/paging/paging.c",
    srcLines: [119, 173],
    code: `// 映射单页：把一个虚拟页 virt 指向物理页 phys
int paging_map(struct paging_4gb_chunk* directory, void* virt, void* phys, int flags)
{
    if (((unsigned int)virt % PAGING_PAGE_SIZE) || ((unsigned int) phys % PAGING_PAGE_SIZE))
        return -EINVARG;                 // 虚拟/物理地址都必须 4KB 对齐
    return paging_set(directory->directory_entry, virt, (uint32_t) phys | flags);
}

// 映射连续 count 个页
int paging_map_range(struct paging_4gb_chunk* directory, void* virt, void* phys, int count, int flags)
{
    int res = 0;
    for (int i = 0; i < count; i++)
    {
        res = paging_map(directory, virt, phys, flags);
        if (res < 0) break;
        virt += PAGING_PAGE_SIZE;
        phys += PAGING_PAGE_SIZE;
    }
    return res;
}

// 把 [phys, phys_end) 物理区间映射到从 virt 起的虚拟区间
int paging_map_to(struct paging_4gb_chunk *directory, void *virt, void *phys, void *phys_end, int flags)
{
    int res = 0;
    // 三个地址都必须 4KB 对齐，且 phys_end >= phys
    if ((uint32_t)virt % PAGING_PAGE_SIZE) { res = -EINVARG; goto out; }
    if ((uint32_t)phys % PAGING_PAGE_SIZE) { res = -EINVARG; goto out; }
    if ((uint32_t)phys_end % PAGING_PAGE_SIZE) { res = -EINVARG; goto out; }
    if ((uint32_t)phys_end < (uint32_t)phys) { res = -EINVARG; goto out; }

    uint32_t total_bytes = phys_end - phys;
    int total_pages = total_bytes / PAGING_PAGE_SIZE;   // 换算成页数
    res = paging_map_range(directory, virt, phys, total_pages, flags);
out:
    return res;
}`
};
