/**
 * 模块十一 · 进程参数·Shell·多任务 —— 参考源码片段
 *
 * 真实源码摘自 PeachOS：
 *   src/task/process.h           —— command_argument / process_arguments 链表与结构
 *   src/task/process.c           —— process_inject_arguments / process_terminate / process_free_process
 *   programs/stdlib/src/start.c  —— c_start 用户侧取回 argc/argv 并调用 main
 *   programs/shell/src/shell.c   —— shell 主循环：readline + system_run
 *   src/idt/idt.c                —— idt_handle_exception 异常隔离（崩溃只终止该进程）
 *   src/isr80h/process.c         —— isr80h_command9_exit（exit 系统调用）
 *   src/keyboard/classic.c       —— 扫描码转字符 + Caps Lock 大小写
 *   src/task/task.c              —— task_get_next / task_next / task_switch 多任务轮转
 *
 * srcLines 为片段在真实文件中的物理行号区间（文件头约 31 行 GPL 注释）。
 * codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」(第 1 行=1)。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.multitask = window.CODE_DATA.multitask || {};

/* M11-01 进程参数(1)：设计 command_argument 链表 —— src/task/process.h（物理行 51-60） */
window.CODE_DATA.multitask["process-args-1"] = {
    srcFile: "src/task/process.h",
    srcLines: [51, 60],
    code: `// command_argument：把一条命令拆成的「参数」用单向链表串起来
// 每个节点存一个参数字符串(最多 512B) + 指向下一个参数的指针
struct command_argument
{
    char argument[512];            // 单个参数文本，如 "shell"、"-l"
    struct command_argument* next; // 指向下一个参数，最后一个为 0
};

// process_arguments：注入进程后，程序最终拿到的 argc/argv
struct process_arguments
{
    int argc;     // 参数个数
    char** argv;  // 参数指针数组
};`
};

/* M11-02 进程参数(2)：注入参数到进程地址空间 —— src/task/process.c（物理行 296-336） */
window.CODE_DATA.multitask["process-args-2"] = {
    srcFile: "src/task/process.c",
    srcLines: [296, 336],
    code: `// 把解析出的参数链表，逐个拷进新进程的用户地址空间，构造 argv 数组
int process_inject_arguments(struct process* process, struct command_argument* root_argument)
{
    int res = 0;
    struct command_argument* current = root_argument;
    int i = 0;
    int argc = process_count_command_arguments(root_argument); // 先数有几个参数
    if (argc == 0)
    {
        res = -EIO;
        goto out;
    }

    // ① 在进程地址空间里分配 argv 指针数组（argc 个 char*）
    char **argv = process_malloc(process, sizeof(const char*) * argc);
    if (!argv)
    {
        res = -ENOMEM;
        goto out;
    }

    // ② 遍历链表，把每个参数字符串拷进进程内存，登记到 argv[i]
    while(current)
    {
        char* argument_str = process_malloc(process, sizeof(current->argument));
        strncpy(argument_str, current->argument, sizeof(current->argument));
        argv[i] = argument_str;
        current = current->next;
        i++;
    }

    // ③ 把 argc/argv 写进进程结构，供程序启动时读取
    process->arguments.argc = argc;
    process->arguments.argv = argv;
out:
    return res;
}`
};

/* M11-03 进程参数(3)：用户侧解析 argc/argv —— programs/stdlib/src/start.c（物理行 34-47） */
window.CODE_DATA.multitask["process-args-3"] = {
    srcFile: "programs/stdlib/src/start.c",
    srcLines: [34, 47],
    code: `// 用户程序入口前的启动桩：从内核取回 argc/argv，再调用真正的 main
extern int main(int argc, char** argv);

void c_start()
{
    struct process_arguments arguments;
    // 经 int 0x80 命令 8 向内核索要本进程的参数（内核已注入到本进程内存）
    peachos_process_get_arguments(&arguments);

    // 把 argc/argv 交给用户写的 main —— 参数从内核到用户的最后一棒
    int res = main(arguments.argc, arguments.argv);
    if (res == 0)
    {

    }
}`
};

/* M11-04 实现 system 命令：shell 主循环 —— programs/shell/src/shell.c（物理行 36-51） */
window.CODE_DATA.multitask["system-command"] = {
    srcFile: "programs/shell/src/shell.c",
    srcLines: [36, 51],
    code: `// shell 主循环：读入一行命令 → 解析并运行对应程序
int main(int argc, char** argv)
{
    print("PeachOS v1.0.0\\n");
    while(1)
    {
        print("> ");                         // 打印提示符
        char buf[1024];
        // 阻塞读取用户输入的一整行（带回显），回车结束
        peachos_terminal_readline(buf, sizeof(buf), true);
        print("\\n");
        // 解析命令行为「程序名 + 参数」链表，并经系统调用加载运行
        peachos_system_run(buf);
        print("\\n");
    }
    return 0;
}`
};

/* M11-05 实现程序终止 —— src/task/process.c（物理行 225-274） */
window.CODE_DATA.multitask["program-termination"] = {
    srcFile: "src/task/process.c",
    srcLines: [225, 274],
    code: `// 解除进程与全局进程表的链接；若退出的是当前进程，则切到任意其它进程
static void process_unlink(struct process* process)
{
    processes[process->id] = 0x00;        // 从 processes[] 移除
    if (current_process == process)
    {
        process_switch_to_any();          // 当前进程没了 → 换一个继续跑
    }
}

// 回收进程占用的全部资源
int process_free_process(struct process* process)
{
    process_terminate_allocations(process); // ① 释放进程 malloc 的所有内存
    process_free_program_data(process);     // ② 释放程序映像(ELF/二进制)
    if (process->stack)
    {
        kfree(process->stack);              // ③ 释放用户栈
    }
    if (process->task)
    {
        task_free(process->task);           // ④ 释放关联任务(含页目录)
    }
    kfree(process);                         // ⑤ 释放进程结构本身
    return 0;
}

// 程序终止入口：先解链，再回收资源
int process_terminate(struct process* process)
{
    process_unlink(process);
    int res = process_free_process(process);
    return res;
}`
};

/* M11-06 处理程序崩溃：异常隔离 —— src/idt/idt.c（物理行 87-122） */
window.CODE_DATA.multitask["handle-crashes"] = {
    srcFile: "src/idt/idt.c",
    srcLines: [87, 122],
    code: `// 用户进程触发 CPU 异常(0~0x1F，如非法访问/除零)时调用此回调
void idt_handle_exception()
{
    // 不再整机 panic：只终止「闯祸」的当前进程，回收它的资源
    process_terminate(task_current()->process);
    // 切到下一个任务继续运行，系统照常存活
    task_next();
}

void idt_init()
{
    // ……（省略 IDT 表初始化）……

    // 把前 0x20 个 CPU 异常向量全部指向 idt_handle_exception
    for (int i = 0; i < 0x20; i++)
    {
        idt_register_interrupt_callback(i, idt_handle_exception);
    }

    // 时钟中断 0x20 → idt_clock（多任务轮转）
    idt_register_interrupt_callback(0x20, idt_clock);
}`
};

/* M11-07 实现 exit 命令 —— src/isr80h/process.c（物理行 112-118） */
window.CODE_DATA.multitask["exit-command"] = {
    srcFile: "src/isr80h/process.c",
    srcLines: [112, 118],
    code: `// 系统调用命令 9：用户程序请求退出自己
void* isr80h_command9_exit(struct interrupt_frame* frame)
{
    // 取出发起调用的当前进程
    struct process* process = task_current()->process;
    // 终止它：解链 + 回收内存/栈/任务/页目录
    process_terminate(process);
    // 当前任务已消失，切到下一个任务（通常切回 shell）
    task_next();
    return 0;
}`
};

/* M11-08 处理大小写与 Caps Lock —— src/keyboard/classic.c（物理行 79-116） */
window.CODE_DATA.multitask["caps-lock-case"] = {
    srcFile: "src/keyboard/classic.c",
    srcLines: [79, 116],
    code: `// 扫描码 → 字符：根据 Caps Lock 状态决定大写还是小写
uint8_t classic_keyboard_scancode_to_char(uint8_t scancode)
{
    size_t size = sizeof(keyboard_scan_set_one) / sizeof(uint8_t);
    if (scancode > size)
    {
        return 0;
    }

    char c = keyboard_scan_set_one[scancode];   // 查表得到「大写」基准字符
    // Caps Lock 关时：把 'A'..'Z' 加 32 转成小写 'a'..'z'
    if (keyboard_get_capslock(&classic_keyboard) == KEYBOARD_CAPS_LOCK_OFF)
    {
        if (c >= 'A' && c <= 'Z')
        {
            c += 32;
        }
    }
    return c;
}

// 中断里：遇到 Caps Lock 键(0x3A)就翻转大小写锁定状态
void classic_keyboard_handle_interrupt()
{
    // ……取扫描码……
    if (scancode == CLASSIC_KEYBOARD_CAPSLOCK)
    {
        KEYBOARD_CAPS_LOCK_STATE old = keyboard_get_capslock(&classic_keyboard);
        keyboard_set_capslock(&classic_keyboard,
            old == KEYBOARD_CAPS_LOCK_ON ? KEYBOARD_CAPS_LOCK_OFF : KEYBOARD_CAPS_LOCK_ON);
    }
    // ……scancode_to_char 后 keyboard_push(c)……
}`
};

/* M11-09 多任务并发运行 —— src/task/task.c（物理行 95-154） */
window.CODE_DATA.multitask["multitasking"] = {
    srcFile: "src/task/task.c",
    srcLines: [95, 154],
    code: `// 取「下一个」要运行的任务：到链表尾就回到头，形成环形轮转
struct task *task_get_next()
{
    if (!current_task->next)
    {
        return task_head;     // 没有下一个 → 回到链表头（环形）
    }
    return current_task->next;
}

// 切到下一个任务：保存现场已在中断里完成，这里负责恢复下一个
void task_next()
{
    struct task* next_task = task_get_next();
    if (!next_task)
    {
        panic("No more tasks!\\n");
    }
    task_switch(next_task);                 // 切「当前任务」指针 + 切页目录
    task_return(&next_task->registers);     // 恢复其寄存器现场并 iret 运行
}

// 切换当前任务：换 current_task，并切到该任务的页目录(CR3)
int task_switch(struct task *task)
{
    current_task = task;
    paging_switch(task->page_directory);
    return 0;
}`
};
