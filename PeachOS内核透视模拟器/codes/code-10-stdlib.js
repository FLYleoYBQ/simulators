/**
 * 模块十 · 用户程序与 stdlib —— 参考源码片段
 *
 * 真实源码摘自 PeachOS（32 位）：
 *   programs/blank/blank.c          —— 第一个 C 用户程序(独立 linker.ld 链接)
 *   programs/stdlib/src/peachos.asm —— print/getkey/putchar/malloc/free 系统调用封装(int 0x80)
 *   programs/stdlib/src/peachos.c   —— peachos_getkeyblock / peachos_terminal_readline
 *   programs/stdlib/src/stdlib.c    —— itoa / malloc / free
 *   programs/stdlib/src/stdio.c     —— putchar / printf
 *   programs/stdlib/src/string.c    —— strlen / strncmp / strcpy ...
 *   programs/shell/src/shell.c      —— Shell 主循环
 *   src/isr80h/process.c            —— command6 加载并启动程序
 *   src/task/process.c              —— 进程 allocations 表 / process_malloc / process_free(内核侧映射)
 *
 * srcLines 为片段在真实文件中的物理行号区间（文件头约 31 行 GPL 注释）。
 * codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」(第 1 行=1)。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.stdlib = window.CODE_DATA.stdlib || {};

/* M10-01 用 C 编写用户程序 —— programs/blank/blank.c（物理行 36-47） */
window.CODE_DATA.stdlib["user-programs-c"] = {
    srcFile: "programs/blank/blank.c",
    srcLines: [36, 47],
    code: `// 用户程序独立编译：用自己的 linker.ld 链接到约定虚拟地址 0x400000
#include "peachos.h"   // 用户态 stdlib 头(print/getkey/malloc...)
#include "stdlib.h"
#include "stdio.h"
int main(int argc, char** argv)   // 入口由 _start 调用，带 argc/argv
{
    while(1)
    {
        print(argv[0]);            // 经系统调用 int 0x80 请内核打印
        for (int i = 0; i < 1000000; i++)
        {
            // 空转延时，避免刷屏过快
        }
    }
    return 0;
}`
};

/* M10-02 stdlib 实现 system print —— programs/stdlib/src/peachos.asm（物理行 45-53） */
window.CODE_DATA.stdlib["system-print-stdlib"] = {
    srcFile: "programs/stdlib/src/peachos.asm",
    srcLines: [45, 53],
    code: `; void print(const char* filename) —— 用户态 print 系统调用封装
print:
    push ebp
    mov ebp, esp
    push dword[ebp+8]      ; 压入参数：字符串指针
    mov eax, 1             ; eax=1 → 命令号 Command print
    int 0x80               ; 陷入内核(中断 0x80)
    add esp, 4             ; 平衡栈：弹掉刚压的参数
    pop ebp
    ret`
};

/* M10-03 stdlib 实现 getkey —— programs/stdlib/src/peachos.c（物理行 81-90） */
window.CODE_DATA.stdlib["system-getkey-stdlib"] = {
    srcFile: "programs/stdlib/src/peachos.c",
    srcLines: [81, 90],
    code: `// peachos_getkey()(汇编)触发取键系统调用：命令号 2 → int 0x80
//   键盘缓冲为空时内核返回 0
// peachos_getkeyblock()：循环等到真正按下一个键才返回
int peachos_getkeyblock()
{
    int val = 0;
    do
    {
        val = peachos_getkey();   // 无键 → 返回 0，继续循环
    }
    while(val == 0);              // 直到取到非 0 的键码
    return val;
}`
};

/* M10-04 stdlib 实现 malloc —— programs/stdlib/src/peachos.asm（物理行 76-84） */
window.CODE_DATA.stdlib["malloc-stdlib"] = {
    srcFile: "programs/stdlib/src/peachos.asm",
    srcLines: [76, 84],
    code: `; void* peachos_malloc(size_t size) —— 用户态 malloc 系统调用封装
peachos_malloc:
    push ebp
    mov ebp, esp
    mov eax, 4             ; eax=4 → 命令号 malloc(为本进程分配内存)
    push dword[ebp+8]      ; 压入参数：要申请的字节数 size
    int 0x80               ; 陷入内核 → 内核 process_malloc 分配并返回指针
    add esp, 4             ; 平衡栈
    pop ebp
    ret                    ; 返回值(指针)在 eax 中`
};

/* M10-05 stdlib 实现 free —— programs/stdlib/src/peachos.asm（物理行 87-95） */
window.CODE_DATA.stdlib["free-stdlib"] = {
    srcFile: "programs/stdlib/src/peachos.asm",
    srcLines: [87, 95],
    code: `; void peachos_free(void* ptr) —— 用户态 free 系统调用封装
peachos_free:
    push ebp
    mov ebp, esp
    mov eax, 5             ; eax=5 → 命令号 free(归还本进程内存)
    push dword[ebp+8]      ; 压入参数：要释放的指针 ptr
    int 0x80               ; 陷入内核 → 内核 process_free 解映射并 kfree
    add esp, 4             ; 平衡栈
    pop ebp
    ret`
};

/* M10-06 调整进程虚拟页映射 —— src/task/process.c（物理行 78-91） */
window.CODE_DATA.stdlib["map-virtual-pages"] = {
    srcFile: "src/task/process.c",
    srcLines: [78, 91],
    code: `// 每个 process 有一张 allocations[] 表，记录它 malloc 过的每块内存
// 找到第一个空槽位(ptr==0)，用于登记新分配
static int process_find_free_allocation_index(struct process* process)
{
    int res = -ENOMEM;
    for (int i = 0; i < PEACHOS_MAX_PROGRAM_ALLOCATIONS; i++)
    {
        if (process->allocations[i].ptr == 0)   // 空槽
        {
            res = i;
            break;
        }
    }
    return res;
}`
};

/* M10-07 实现 itoa 函数 —— programs/stdlib/src/stdlib.c（物理行 35-60） */
window.CODE_DATA.stdlib["itoa"] = {
    srcFile: "programs/stdlib/src/stdlib.c",
    srcLines: [35, 60],
    code: `char* itoa(int i)
{
    static char text[12];        // 最多 11 位 + 结尾 '\\0'
    int loc = 11;
    text[11] = 0;                // 末尾放字符串结束符
    char neg = 1;
    if (i >= 0)
    {
        neg = 0;
        i = -i;                  // 统一按负数处理，规避 INT_MIN 溢出
    }
    while(i)
    {
        text[--loc] = '0' - (i % 10);   // 取最低位 → 字符，倒序写入
        i /= 10;
    }
    if (loc == 11)
        text[--loc] = '0';       // i==0 的特例
    if (neg)
        text[--loc] = '-';       // 负号
    return &text[loc];           // 返回首位字符的地址
}`
};

/* M10-08 实现 putchar 函数 —— programs/stdlib/src/stdio.c（物理行 36-41） */
window.CODE_DATA.stdlib["putchar-fn"] = {
    srcFile: "programs/stdlib/src/stdio.c",
    srcLines: [36, 41],
    code: `// stdlib 的 putchar()：直接转调内核 putchar 命令输出单字符
int putchar(int c)
{
    peachos_putchar((char)c);   // 汇编封装：eax=3, int 0x80
    return 0;
}`
};

/* M10-09 实现 printf 函数 —— programs/stdlib/src/stdio.c（物理行 42-78） */
window.CODE_DATA.stdlib["printf"] = {
    srcFile: "programs/stdlib/src/stdio.c",
    srcLines: [42, 78],
    code: `int printf(const char *fmt, ...)
{
    va_list ap;
    const char *p;
    char* sval;
    int ival;
    va_start(ap, fmt);                 // 初始化可变参数游标
    for (p = fmt; *p; p++)             // 逐字符扫描格式串
    {
        if (*p != '%')
        {
            putchar(*p);               // 普通字符直接输出
            continue;
        }
        switch (*++p)                  // 遇 % 看下一个格式符
        {
        case 'i':
            ival = va_arg(ap, int);    // 取一个 int
            print(itoa(ival));         // 用 itoa 转字符串再打印
            break;
        case 's':
            sval = va_arg(ap, char *); // 取一个字符串指针
            print(sval);
            break;
        default:
            putchar(*p);
            break;
        }
    }
    va_end(ap);
    return 0;
}`
};

/* M10-10 实现按行读取 —— programs/stdlib/src/peachos.c（物理行 92-124） */
window.CODE_DATA.stdlib["read-lines"] = {
    srcFile: "programs/stdlib/src/peachos.c",
    srcLines: [92, 124],
    code: `void peachos_terminal_readline(char* out, int max, bool output_while_typing)
{
    int i = 0;
    for (i = 0; i < max -1; i++)
    {
        char key = peachos_getkeyblock();   // 阻塞读一个键
        if (key == 13)                      // 回车(CR) → 一行结束
        {
            break;
        }
        if (output_while_typing)
        {
            peachos_putchar(key);           // 实时回显
        }
        if (key == 0x08 && i >= 1)          // 退格键处理
        {
            out[i-1] = 0x00;
            i -= 2;
            continue;
        }
        out[i] = key;                       // 普通字符存入缓冲
    }
    out[i] = 0x00;                          // 补字符串结束符
}`
};

/* M10-11 创建 Shell —— programs/shell/src/shell.c（物理行 36-50） */
window.CODE_DATA.stdlib["create-shell"] = {
    srcFile: "programs/shell/src/shell.c",
    srcLines: [36, 50],
    code: `int main(int argc, char** argv)
{
    print("PeachOS v1.0.0\\n");        // 启动横幅
    while(1)                          // Shell 主循环
    {
        print("> ");                  // 1. 打印提示符
        char buf[1024];
        peachos_terminal_readline(buf, sizeof(buf), true);  // 2. 读一行(带回显)
        print("\\n");
        peachos_system_run(buf);      // 3. 解析并执行命令
        print("\\n");
    }
    return 0;
}`
};

/* M10-12 从 Shell 加载其他程序 —— src/isr80h/process.c（物理行 41-67） */
window.CODE_DATA.stdlib["load-programs-shell"] = {
    srcFile: "src/isr80h/process.c",
    srcLines: [41, 67],
    code: `void* isr80h_command6_process_load_start(struct interrupt_frame* frame)
{
    // 从用户栈取出程序名指针(用户空间)
    void* filename_user_ptr = task_get_stack_item(task_current(), 0);
    char filename[PEACHOS_MAX_PATH];
    int res = copy_string_from_task(task_current(), filename_user_ptr, filename, sizeof(filename));
    if (res < 0)
    {
        goto out;
    }
    char path[PEACHOS_MAX_PATH];
    strcpy(path, "0:/");              // 拼成磁盘路径 0:/<filename>
    strcpy(path+3, filename);
    struct process* process = 0;
    res = process_load_switch(path, &process);   // 加载并切到新进程
    if (res < 0)
    {
        goto out;
    }
    task_switch(process->task);       // 切换页表/段到新任务
    task_return(&process->task->registers);   // iret 降权进入新程序
out:
    return 0;
}`
};

/* M10-13 创建重要 stdlib 函数 —— programs/stdlib/src/string.c（物理行 44-126） */
window.CODE_DATA.stdlib["important-stdlib-fns"] = {
    srcFile: "programs/stdlib/src/string.c",
    srcLines: [44, 126],
    code: `// 用户态 C 库：shell 解析/比较命令所需的基础字符串函数
int strlen(const char* ptr)          // 求字符串长度
{
    int i = 0;
    while(*ptr != 0)
    {
        i++;
        ptr += 1;
    }
    return i;
}
int strncmp(const char* str1, const char* str2, int n)  // 比较前 n 字节
{
    unsigned char u1, u2;
    while(n-- > 0)
    {
        u1 = (unsigned char)*str1++;
        u2 = (unsigned char)*str2++;
        if (u1 != u2)
            return u1 - u2;
        if (u1 == '\\0')
            return 0;
    }
    return 0;
}
char* strcpy(char* dest, const char* src)   // 拷贝字符串
{
    char* res = dest;
    while(*src != 0)
    {
        *dest = *src;
        src += 1;
        dest += 1;
    }
    *dest = 0x00;
    return res;
}`
};

/* M10-14 stdlib 内存映射 malloc —— src/task/process.c（物理行 93-122） */
window.CODE_DATA.stdlib["mmap-malloc-stdlib"] = {
    srcFile: "src/task/process.c",
    srcLines: [93, 122],
    code: `void* process_malloc(struct process* process, size_t size)
{
    void* ptr = kzalloc(size);        // 从内核堆分配物理内存
    if (!ptr)
    {
        goto out_err;
    }
    int index = process_find_free_allocation_index(process);  // 找登记槽
    if (index < 0)
    {
        goto out_err;
    }
    // 关键：在该进程页表里把这块内存映射成可读写、用户可访问
    int res = paging_map_to(process->task->page_directory, ptr, ptr,
                paging_align_address(ptr+size),
                PAGING_IS_WRITEABLE | PAGING_IS_PRESENT | PAGING_ACCESS_FROM_ALL);
    if (res < 0)
    {
        goto out_err;
    }
    process->allocations[index].ptr = ptr;    // 登记到 allocations 表
    process->allocations[index].size = size;
    return ptr;
out_err:
    if(ptr)
    {
        kfree(ptr);
    }
    return 0;
}`
};

/* M10-15 stdlib 内存解映射 free —— src/task/process.c（物理行 336-357） */
window.CODE_DATA.stdlib["munmap-free-stdlib"] = {
    srcFile: "src/task/process.c",
    srcLines: [336, 357],
    code: `void process_free(struct process* process, void* ptr)
{
    // 按地址在 allocations 表里找到这块分配
    struct process_allocation* allocation = process_get_allocation_by_addr(process, ptr);
    if (!allocation)
    {
        return;                       // 不是本进程的指针，忽略
    }
    // 解除映射：把页表项标志位清 0(第四参传 0x00)
    int res = paging_map_to(process->task->page_directory, allocation->ptr,
                allocation->ptr,
                paging_align_address(allocation->ptr+allocation->size), 0x00);
    if (res < 0)
    {
        return;
    }
    process_allocation_unjoin(process, ptr);   // 从 allocations 表移除
    kfree(ptr);                       // 归还内核堆
}`
};
