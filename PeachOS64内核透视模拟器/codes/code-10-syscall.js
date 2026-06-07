/**
 * 模块十 · 系统调用与用户态 —— 参考源码片段（真实摘自 PeachOS 64 位）
 *
 * 真实源码：
 *   src/idt/idt.c            —— isr80h_handler / isr80h_handle_command
 *   src/isr80h/isr80h.c      —— isr80h_register_commands（命令 0~15）
 *   src/isr80h/process.c     —— command6/7/9（加载进程 / 带参运行 / 退出）
 *   src/task/process.c       —— process_fread（进程态读文件安全封装）
 *   programs/stdlib/src/peachos.asm —— [BITS 64] 用户态系统调用桩
 *
 * codeHL(n) 的 n 是下面每个 code 字符串的「面板相对行号」(第 1 行=1)。
 * srcLines 为片段在真实文件中的物理行号区间。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.syscall = window.CODE_DATA.syscall || {};

/* M10-01 为什么需要系统调用 —— 概念课，示意伪代码 */
window.CODE_DATA.syscall["syscall-why"] = {
    srcFile: null,
    srcLines: null,
    code: `/* ===== 示意：为什么需要系统调用(非真实源码) ===== */
/* Ring3 用户程序无权直接碰硬件，想打印/读键盘/申请内存
   都得「请内核代劳」，通道就是软中断 int 0x80 */

void user_program_wants_to_print(const char* msg) {
    /* ① 不能直接写显存(那是特权操作，会触发异常) */
    // framebuffer[...] = pixel;   // ✗ Ring3 越权

    /* ② 把命令号放进 rax，参数压栈 */
    rax = 1;            // 命令1 = print
    push(msg);

    /* ③ int 0x80：CPU 经 IDT 0x80 门受控陷入内核(Ring0) */
    asm("int 0x80");   // 受控提权

    /* ④ 内核校验后代为打印，再 iretq 返回用户态，结果在 rax */
}`
};

/* M10-02 系统调用总处理 —— src/idt/idt.c（物理行 162-189） */
window.CODE_DATA.syscall["isr80h-handler"] = {
    srcFile: "src/idt/idt.c",
    srcLines: [162, 189],
    code: `// 系统调用总入口：int 0x80 陷入后由汇编 wrapper 调到这里
// command = 命令号(放在 rax)，frame = 中断现场
void* isr80h_handler(int command, struct interrupt_frame* frame)
{
    void* res = 0;
    kernel_page();                       // ① 切到内核地址空间
    task_current_save_state(frame);      // ② 保存当前任务寄存器现场
    res = isr80h_handle_command(command, frame); // ③ 按命令号查表分发
    task_page();                         // ④ 切回当前任务页表
    return res;                          // 结果经 rax 返回用户态
}

// 按命令号在 isr80h_commands[] 函数指针表中查找并调用
void* isr80h_handle_command(int command, struct interrupt_frame* frame)
{
    void* result = 0;
    if (command < 0 || command >= PEACHOS_MAX_ISR80H_COMMANDS)
        return 0;                        // 命令号越界，非法
    ISR80H_COMMAND command_func = isr80h_commands[command];
    if (!command_func)
        return 0;                        // 未注册该命令
    result = command_func(frame);        // 调对应处理函数
    return result;
}`
};

/* M10-03 注册系统调用命令表 —— src/isr80h/isr80h.c（物理行 35-53） */
window.CODE_DATA.syscall["register-commands"] = {
    srcFile: "src/isr80h/isr80h.c",
    srcLines: [35, 53],
    code: `// 注册系统调用命令表：把命令号(0~15)映射到对应处理函数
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
    isr80h_register_command(SYSTEM_COMMAND10_FOPEN, isr80h_command10_fopen);
    isr80h_register_command(SYSTEM_COMMAND11_FCLOSE, isr80h_command11_fclose);
    isr80h_register_command(SYSTEM_COMMAND12_FREAD, isr80h_command12_fread);
    isr80h_register_command(SYSTEM_COMMAND13_FSEEK, isr80h_command13_fseek);
    isr80h_register_command(SYSTEM_COMMAND14_FSTAT, isr80h_command14_fstat);
    isr80h_register_command(SYSTEM_COMMAND15_REALLOC, isr80h_command15_realloc);
}`
};

/* M10-04 命令：加载并启动进程 —— src/isr80h/process.c（物理行 37-62） */
window.CODE_DATA.syscall["command-process-load"] = {
    srcFile: "src/isr80h/process.c",
    srcLines: [37, 62],
    code: `// 命令6：加载并启动一个新进程（shell 启动程序的内核侧）
void* isr80h_command6_process_load_start(struct interrupt_frame* frame)
{
    // ① 从用户栈取出文件名指针（属于用户地址空间）
    void* filename_user_ptr = task_get_stack_item(task_current(), 0);
    char filename[PEACHOS_MAX_PATH];
    // ② 跨页表把文件名字符串拷进内核缓冲
    int res = copy_string_from_task(task_current(), filename_user_ptr, filename, sizeof(filename));
    if (res < 0)
        goto out;

    // ③ 拼成 "0:/文件名" 的完整路径
    char path[PEACHOS_MAX_PATH];
    strcpy(path, "0:/");
    strcpy(path+3, filename);

    // ④ 加载该程序为进程
    struct process* process = 0;
    res = process_load_switch(path, &process);
    if (res < 0)
        goto out;

    // ⑤ 切到新进程任务并 iretq 跳过去运行
    task_switch(process->task);
    task_return(&process->task->registers);
out:
    return 0;
}`
};

/* M10-05 命令：按参数运行系统命令 —— src/isr80h/process.c（物理行 65-97） */
window.CODE_DATA.syscall["command-system-run"] = {
    srcFile: "src/isr80h/process.c",
    srcLines: [65, 97],
    code: `// 命令7：按命令行参数运行系统命令（shell 解析命令行后调用）
void* isr80h_command7_invoke_system_command(struct interrupt_frame* frame)
{
    // ① 取用户传入的参数链(argv)并转成物理地址访问
    struct command_argument* arguments = task_virtual_address_to_physical(
        task_current(), task_get_stack_item(task_current(), 0));
    if (!arguments || strlen(arguments[0].argument) == 0)
        return ERROR(-EINVARG);

    // ② 参数链首项即程序名
    struct command_argument* root_command_argument = &arguments[0];
    const char* program_name = root_command_argument->argument;

    // ③ 用 "@:/" 主分区路径加载程序为进程
    char path[PEACHOS_MAX_PATH];
    strcpy(path, "@:/");
    strncpy(path+3, program_name, sizeof(path));

    struct process* process = 0;
    int res = process_load_switch(path, &process);
    if (res < 0)
        return ERROR(res);

    // ④ 把 argv 注入新进程地址空间
    res = process_inject_arguments(process, root_command_argument);
    if (res < 0)
        return ERROR(res);

    // ⑤ 切过去运行
    task_switch(process->task);
    task_return(&process->task->registers);
    return 0;
}`
};

/* M10-06 命令：进程退出 exit —— src/isr80h/process.c（物理行 108-114） */
window.CODE_DATA.syscall["command-exit"] = {
    srcFile: "src/isr80h/process.c",
    srcLines: [108, 114],
    code: `// 命令9：当前进程退出（用户程序 return/exit 后的内核收尾）
void* isr80h_command9_exit(struct interrupt_frame* frame)
{
    struct process* process = task_current()->process;
    process_terminate(process);   // 释放进程内存/页表/文件句柄
    task_next();                  // 切到下一个任务继续运行
    return 0;
}`
};

/* M10-07 进程态文件读取校验 —— src/task/process.c（物理行 926-952） */
window.CODE_DATA.syscall["process-fread"] = {
    srcFile: "src/task/process.c",
    srcLines: [926, 952],
    code: `// 进程态文件读取：先校验缓冲合法、转物理址，再走 VFS fread
int process_fread(struct process *process, void *virt_ptr, uint64_t size, uint64_t nmemb, int fd)
{
    int res = 0;
    // ① 取文件句柄
    struct process_file_handle *handle = process_file_handle_get(process, fd);
    if (!handle) { res = -EIO; goto out; }

    // ② 校验用户给的缓冲在本进程合法内存范围内(否则终止进程)
    size_t true_size = size * nmemb;
    res = process_validate_memory_or_terminate(process, virt_ptr, true_size);
    if (res < 0) goto out;

    // ③ 把用户虚拟地址翻译成物理地址
    void *phys_ptr = task_virtual_address_to_physical(process->task, virt_ptr);
    if (!phys_ptr) goto out;

    // ④ 用物理缓冲调底层 VFS fread 真正读文件
    res = fread(phys_ptr, size, nmemb, handle->fd);
    if (res < 0) goto out;
out:
    return res;
}`
};

/* M10-08 用户态系统调用桩 —— programs/stdlib/src/peachos.asm（物理行 48-76） */
window.CODE_DATA.syscall["user-syscall-stub"] = {
    srcFile: "programs/stdlib/src/peachos.asm",
    srcLines: [48, 76],
    code: `[BITS 64]
; 用户态系统调用桩：命令号入 rax，参数 push 入栈，int 0x80 陷入内核
; void print(const char* filename)   命令1：打印字符串
print:
    push qword rdi        ; 参数：字符串指针入栈
    mov rax, 1            ; 命令号 1 = print
    int 0x80             ; 软中断陷入内核(isr80h_handler)
    add rsp, 8           ; 清理压入的 1 个参数
    ret                  ; 返回(内核结果在 rax)

; void* peachos_malloc(size_t size)  命令4：申请内存
peachos_malloc:
    mov rax, 4           ; 命令号 4 = malloc
    push qword rdi        ; 参数：size 入栈
    int 0x80
    add rsp, 8           ; 清栈
    ret                  ; rax = 分配到的地址

; int peachos_getkey()               命令2：取一个按键(无参)
peachos_getkey:
    mov rax, 2           ; 命令号 2 = getkey
    int 0x80
    ret                  ; rax = 按键字符`
};
