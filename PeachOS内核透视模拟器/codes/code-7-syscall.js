/**
 * 模块七 · 系统调用与用户态 —— 参考源码片段
 *
 * 真实源码摘自 PeachOS：
 *   src/idt/idt.asm              —— isr80h_wrapper (int 0x80 汇编包装)
 *   src/idt/idt.c                —— isr80h_register_command / isr80h_handle_command / isr80h_handler
 *   src/isr80h/isr80h.h          —— enum SystemCommands 命令枚举
 *   src/isr80h/isr80h.c          —— isr80h_register_commands 命令注册
 *   src/isr80h/misc.c            —— isr80h_command0_sum (第一个内核命令)
 *   src/isr80h/io.c              —— isr80h_command1_print (print 命令)
 *   src/task/task.c              —— copy_string_from_task / task_get_stack_item
 *   programs/stdlib/src/peachos.asm —— print() 用户侧系统调用封装
 *
 * srcLines 为片段在真实文件中的物理行号区间（文件头约 28~31 行 GPL 注释）。
 * 概念课（用户态与内核通信）无对应源码，srcFile/srcLines 置 null，code 放示意伪代码。
 * codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」(第 1 行=1)。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.syscall = window.CODE_DATA.syscall || {};

/* M7-01 用户态与内核通信 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.syscall["talk-to-kernel"] = {
    srcFile: null,
    srcLines: null,
    code: `/* ===== 示意：用户态如何「请内核代劳」（非真实源码）===== */
/* Ring3 用户程序受 CPU 特权级限制，不能直接操作硬件 */

void user_program() {
    /* ✗ 直接读硬件端口：CPL=3 无权，CPU 触发保护异常 */
    /* outb(0x60, cmd);   // 会被硬件拒绝 */

    /* ✓ 正确方式：通过约定的软中断「请内核代劳」 */
    asm("mov eax, 1");     // eax = 命令号(1=print)
    asm("push msg");       // 参数压栈
    asm("int 0x80");       // 软中断陷入内核(提权到 Ring0)
    /* 内核校验后代为完成，再 iret 返回用户态 */
}`
};

/* M7-02 创建 int 0x80 通信中断 —— src/idt/idt.asm isr80h_wrapper（物理行 96-121） */
window.CODE_DATA.syscall["create-int80"] = {
    srcFile: "src/idt/idt.asm",
    srcLines: [96, 121],
    code: `; idt.c 中 idt_set(0x80, isr80h_wrapper) 把 0x80 登记为可被
; Ring3 触发的门(type_attr=0xEE，DPL=3)。用户 int 0x80 即进入此处：
isr80h_wrapper:
    ; 中断帧(ip/cs/flags/sp/ss)已由 CPU 压栈
    ; 保存用户全部通用寄存器(现场)
    pushad
    push esp        ; 压入栈指针，指向中断帧，供 C 处理函数使用
    push eax        ; EAX 保存命令号，压栈作为参数
    call isr80h_handler
    mov dword[tmp_res], eax  ; 暂存 C 处理函数的返回值
    add esp, 8      ; 清理刚压入的两个参数

    popad           ; 恢复用户通用寄存器现场
    mov eax, [tmp_res]       ; 把返回值放回 eax 交给用户
    iretd           ; 中断返回 → 降权回到 Ring3 用户态`
};

/* M7-03 创建与执行内核命令 —— src/isr80h/isr80h.c + isr80h.h（物理行 38-50 / 35-47） */
window.CODE_DATA.syscall["create-kernel-commands"] = {
    srcFile: "src/isr80h/isr80h.c",
    srcLines: [38, 50],
    code: `// 命令枚举(isr80h.h)：SYSTEM_COMMAND0_SUM=0, _PRINT=1, _GETKEY=2 ...
// idt.c 用函数指针表 isr80h_commands[] 按命令号分发、查表调用：
//   ISR80H_COMMAND command_func = isr80h_commands[command];
void isr80h_register_commands()
{
    isr80h_register_command(SYSTEM_COMMAND0_SUM, isr80h_command0_sum);
    isr80h_register_command(SYSTEM_COMMAND1_PRINT, isr80h_command1_print);
    isr80h_register_command(SYSTEM_COMMAND2_GETKEY, isr80h_command2_getkey);
    isr80h_register_command(SYSTEM_COMMAND3_PUTCHAR, isr80h_command3_putchar);
    isr80h_register_command(SYSTEM_COMMAND4_MALLOC, isr80h_command4_malloc);
    isr80h_register_command(SYSTEM_COMMAND5_FREE, isr80h_command5_free);
    isr80h_register_command(SYSTEM_COMMAND6_PROCESS_LOAD_START, isr80h_command6_process_load_start);
    isr80h_register_command(SYSTEM_COMMAND7_INVOKE_SYSTEM_COMMAND, isr80h_command7_invoke_system_command);
    isr80h_register_command(SYSTEM_COMMAND8_GET_PROGRAM_ARGUMENTS, isr80h_command8_get_program_arguments);
    isr80h_register_command(SYSTEM_COMMAND9_EXIT, isr80h_command9_exit);
}`
};

/* M7-04 创建第一个内核命令 —— src/isr80h/misc.c isr80h_command0_sum（物理行 36-41） */
window.CODE_DATA.syscall["first-kernel-command"] = {
    srcFile: "src/isr80h/misc.c",
    srcLines: [36, 41],
    code: `// 命令 0：把用户传入的两个整数相加，结果经 eax 返回用户
void* isr80h_command0_sum(struct interrupt_frame* frame)
{
    // 从用户任务栈取参数（下标 1、下标 0）
    int v2 = (int) task_get_stack_item(task_current(), 1);
    int v1 = (int) task_get_stack_item(task_current(), 0);
    // 返回值会被汇编 wrapper 放进 eax 交回用户
    return (void*)(v1 + v2);
}`
};

/* M7-05 调用内核命令 —— programs/stdlib/src/peachos.asm print 封装（物理行 44-53） */
window.CODE_DATA.syscall["calling-kernel-command"] = {
    srcFile: "programs/stdlib/src/peachos.asm",
    srcLines: [44, 53],
    code: `; void print(const char* filename) —— 用户侧系统调用封装
print:
    push ebp
    mov ebp, esp
    push dword[ebp+8]   ; 把字符串指针参数压入用户栈
    mov eax, 1          ; 命令号 1 = print 放进 eax
    int 0x80            ; 触发软中断，陷入内核处理
    add esp, 4          ; 内核返回后清理压入的参数
    pop ebp
    ret`
};

/* M7-06 从任务进程拷贝字符串 —— src/task/task.c copy_string_from_task（物理行 172-207） */
window.CODE_DATA.syscall["copy-strings-from-task"] = {
    srcFile: "src/task/task.c",
    srcLines: [172, 207],
    code: `// 把用户虚拟地址 virtual 处的字符串安全拷到内核缓冲 phys
int copy_string_from_task(struct task* task, void* virtual, void* phys, int max)
{
    if (max >= PAGING_PAGE_SIZE)   // 限制一页内，避免跨页复杂处理
    {
        return -EINVARG;
    }

    int res = 0;
    char* tmp = kzalloc(max);      // 内核临时缓冲
    if (!tmp)
    {
        res = -ENOMEM;
        goto out;
    }

    uint32_t* task_directory = task->page_directory->directory_entry;
    uint32_t old_entry = paging_get(task_directory, tmp);  // 备份原映射
    paging_map(task->page_directory, tmp, tmp, PAGING_IS_WRITEABLE | PAGING_IS_PRESENT | PAGING_ACCESS_FROM_ALL);
    paging_switch(task->page_directory);  // 切到用户任务页表
    strncpy(tmp, virtual, max);           // 读出用户字符串到 tmp
    kernel_page();                        // 切回内核页表

    res = paging_set(task_directory, tmp, old_entry);  // 还原原映射
    if (res < 0)
    {
        res = -EIO;
        goto out_free;
    }

    strncpy(phys, tmp, max);       // 再拷到内核目标缓冲 phys
out_free:
    kfree(tmp);
out:
    return res;
}`
};

/* M7-07 读取任务的栈 —— src/task/task.c task_get_stack_item（物理行 269-284） */
window.CODE_DATA.syscall["read-task-stack"] = {
    srcFile: "src/task/task.c",
    srcLines: [269, 284],
    code: `// 按索引从用户任务保存的栈中取出第 index 个参数
void* task_get_stack_item(struct task* task, int index)
{
    void* result = 0;
    // 取该任务保存的用户栈指针 esp
    uint32_t* sp_ptr = (uint32_t*) task->registers.esp;

    // 临时切到该任务的页表（参数在用户地址空间）
    task_page_task(task);

    result = (void*) sp_ptr[index];  // 按下标读出栈项

    // 切回内核页表
    kernel_page();

    return result;
}`
};

/* M7-08 实现内核 print 命令 —— src/isr80h/io.c isr80h_command1_print（物理行 36-44） */
window.CODE_DATA.syscall["print-command"] = {
    srcFile: "src/isr80h/io.c",
    srcLines: [36, 44],
    code: `void* isr80h_command1_print(struct interrupt_frame* frame)
{
    // ① 从用户栈取第 0 个参数：字符串指针(用户虚拟地址)
    void* user_space_msg_buffer = task_get_stack_item(task_current(), 0);
    char buf[1024];
    // ② 跨地址空间把用户字符串安全拷进内核缓冲 buf
    copy_string_from_task(task_current(), user_space_msg_buffer, buf, sizeof(buf));
    // ③ 逐字符写进显存，显示到屏幕
    print(buf);
    return 0;
}`
};
