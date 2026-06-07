/**
 * 模块八 · 键盘驱动 —— 参考源码片段
 *
 * 真实源码摘自 PeachOS：
 *   src/keyboard/keyboard.c   —— 虚拟键盘层 keyboard_init/insert、keyboard_push/pop、缓冲区
 *   src/keyboard/classic.c    —— PS2 驱动、扫描码表、scancode_to_char、handle_interrupt
 *   src/idt/idt.c             —— 改进的中断设计 interrupt_handler / idt_register_interrupt_callback
 *   src/idt/idt.asm           —— 用宏批量生成中断 wrapper、interrupt_pointer_table
 *   src/task/process.c        —— process_current / process_switch（当前进程锚点）
 *   src/isr80h/io.c           —— getkey / putchar 系统调用命令
 *   src/kernel.c              —— terminal_backspace 终端退格
 *   src/disk/streamer.c       —— 修订后的 diskstreamer_read 流读取器
 *
 * srcLines 为片段在真实文件中的物理行号区间（文件头约 31 行 GPL 注释）。
 * 概念课（理解保护模式键盘访问）无对应源码，srcFile/srcLines 置 null，code 放示意伪代码。
 * codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」(第 1 行=1)。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.keyboard = window.CODE_DATA.keyboard || {};

/* M8-01 理解保护模式键盘访问 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.keyboard["keyboard-access-pmode"] = {
    srcFile: null,
    srcLines: null,
    code: `/* ===== 示意：保护模式下的键盘访问（非真实源码）===== */
/* 键盘是 PS2 设备，经 8042 控制器接入，端口如下： */
#define KEYBOARD_DATA_PORT    0x60   /* 数据端口：读扫描码 */
#define KEYBOARD_STATUS_PORT  0x64   /* 状态/命令端口 */

/* 按下/松开按键 → PS2 控制器经 PIC 触发 IRQ1(中断号 0x21) */
void on_irq1_keyboard() {
    uint8_t scancode = inb(KEYBOARD_DATA_PORT); /* 拿到的是扫描码，不是 ASCII */
    uint8_t ascii = scancode_to_ascii(scancode);/* 需查表转成字符 */
    buffer_push(ascii);                         /* 存入缓冲供程序读取 */
}

/* 要点：①数据在 0x60 ②IRQ1=中断 0x21 ③得到的是扫描码需自行转 ASCII */`
};

/* M8-02 创建虚拟键盘层 —— src/keyboard/keyboard.c（物理行 42-71） */
window.CODE_DATA.keyboard["virtual-keyboard-layer"] = {
    srcFile: "src/keyboard/keyboard.c",
    srcLines: [42, 71],
    code: `// 虚拟键盘层：用链表注册多种键盘驱动（head/last）
void keyboard_init()
{
    keyboard_insert(classic_init());   // 把经典 PS2 驱动挂进链表
}

int keyboard_insert(struct keyboard* keyboard)
{
    int res = 0;
    if (keyboard->init == 0)   // 没有 init 函数 → 非法驱动
    {
        res = -EINVARG;
        goto out;
    }

    if (keyboard_list_last)    // 链表非空：接到尾部
    {
        keyboard_list_last->next = keyboard;
        keyboard_list_last = keyboard;
    }
    else                       // 链表为空：成为 head 与 last
    {
        keyboard_list_head = keyboard;
        keyboard_list_last = keyboard;
    }

    res = keyboard->init();    // 调用驱动自己的初始化
out:
    return res;
}`
};

/* M8-03 创建 PS2 键盘驱动(上) —— src/keyboard/classic.c（物理行 46-77） */
window.CODE_DATA.keyboard["ps2-driver-1"] = {
    srcFile: "src/keyboard/classic.c",
    srcLines: [46, 77],
    code: `// 扫描码集 1 → ASCII 映射表（数组索引 = 扫描码）
static uint8_t keyboard_scan_set_one[] = {
    0x00, 0x1B, '1', '2', '3', '4', '5',   // Esc 1 2 3 4 5
    '6', '7', '8', '9', '0', '-', '=',
    0x08, 0x09, 'Q', 'W', 'E', 'R', 'T',   // 退格 Tab Q W E R T
    'Y', 'U', 'I', 'O', 'P', '[', ']',
    /* … 其余按键略 … */
};

// 经典 PS2 键盘驱动结构（名字 + 初始化函数）
struct keyboard classic_keyboard = {
    .name = {"Classic"},
    .init = classic_keyboard_init
};

int classic_keyboard_init()
{
    // 注册 IRQ1(中断 0x21) 的中断回调
    idt_register_interrupt_callback(ISR_KEYBOARD_INTERRUPT, classic_keyboard_handle_interrupt);
    keyboard_set_capslock(&classic_keyboard, KEYBOARD_CAPS_LOCK_OFF);
    // 向 PS2 控制器(0x64)发命令，启用第一端口
    outb(PS2_PORT, PS2_COMMAND_ENABLE_FIRST_PORT);
    return 0;
}`
};

/* M8-04 改进 IDT 设计 —— src/idt/idt.c（物理行 45-137） */
window.CODE_DATA.keyboard["improve-idt-design"] = {
    srcFile: "src/idt/idt.c",
    srcLines: [45, 137],
    code: `// 统一的 C 中断回调表（每号中断一个 C 函数指针）
static INTERRUPT_CALLBACK_FUNCTION interrupt_callbacks[PEACHOS_TOTAL_INTERRUPTS];

// 所有中断的汇编 wrapper 都跳到这里：查表分发到对应 C 回调
void interrupt_handler(int interrupt, struct interrupt_frame* frame)
{
    kernel_page();                       // 切回内核页表
    if (interrupt_callbacks[interrupt] != 0)
    {
        task_current_save_state(frame);  // 保存被中断任务的现场
        interrupt_callbacks[interrupt](frame);  // 调对应 C 回调
    }
    task_page();                         // 切回任务页表
    outb(0x20, 0x20);                    // 给 PIC 发 EOI
}

// 注册某号中断的 C 回调（键盘 IRQ1 就靠它挂上）
int idt_register_interrupt_callback(int interrupt, INTERRUPT_CALLBACK_FUNCTION interrupt_callback)
{
    if (interrupt < 0 || interrupt >= PEACHOS_TOTAL_INTERRUPTS)
    {
        return -EINVARG;
    }
    interrupt_callbacks[interrupt] = interrupt_callback;
    return 0;
}`
};

/* M8-05 更优雅地创建中断处理 —— src/idt/idt.asm（物理行 69-137） */
window.CODE_DATA.keyboard["cleaner-interrupt-handlers"] = {
    srcFile: "src/idt/idt.asm",
    srcLines: [69, 137],
    code: `; 用宏批量生成 0~511 号中断的 wrapper，消除重复汇编
%macro interrupt 1
    global int%1
    int%1:
        ; 处理器已压入 ip/cs/flags/sp/ss（中断帧）
        pushad                  ; 再压通用寄存器，保存现场
        push esp                ; 传入中断帧指针
        push dword %1           ; 传入中断号
        call interrupt_handler  ; 统一进 C 分发器
        add esp, 8
        popad                   ; 恢复现场
        iret
%endmacro

; 循环展开：为 0~511 每个中断号各生成一个 wrapper
%assign i 0
%rep 512
    interrupt i
%assign i i+1
%endrep

; 生成中断向量表：每项是对应 wrapper 的地址
%macro interrupt_array_entry 1
    dd int%1
%endmacro

interrupt_pointer_table:
%assign i 0
%rep 512
    interrupt_array_entry i
%assign i i+1
%endrep`
};

/* M8-06 改变当前进程 —— src/task/process.c（物理行 45-77） */
window.CODE_DATA.keyboard["change-current-process"] = {
    srcFile: "src/task/process.c",
    srcLines: [45, 77],
    code: `// 正在运行的当前进程（全局锚点）
struct process* current_process = 0;

static struct process* processes[PEACHOS_MAX_PROCESSES] = {};

// 取当前进程：键盘中断据此知道把字符投递给谁
struct process* process_current()
{
    return current_process;
}

// 按 id 从进程表取进程
struct process* process_get(int process_id)
{
    if (process_id < 0 || process_id >= PEACHOS_MAX_PROCESSES)
    {
        return NULL;
    }
    return processes[process_id];
}

// 改变当前进程：切换上下文锚点
int process_switch(struct process* process)
{
    current_process = process;
    return 0;
}`
};

/* M8-07 创建 PS2 键盘驱动(下) —— src/keyboard/classic.c（物理行 79-125） */
window.CODE_DATA.keyboard["ps2-driver-2"] = {
    srcFile: "src/keyboard/classic.c",
    srcLines: [79, 125],
    code: `// 扫描码 → ASCII（含大小写/越界处理）
uint8_t classic_keyboard_scancode_to_char(uint8_t scancode)
{
    size_t size = sizeof(keyboard_scan_set_one) / sizeof(uint8_t);
    if (scancode > size) return 0;              // 越界扫描码丢弃
    char c = keyboard_scan_set_one[scancode];   // 查表得字符
    if (keyboard_get_capslock(&classic_keyboard) == KEYBOARD_CAPS_LOCK_OFF)
    {
        if (c >= 'A' && c <= 'Z') c += 32;      // 未开大写锁 → 转小写
    }
    return c;
}

// IRQ1 中断回调：读扫描码 → 转字符 → 压入缓冲
void classic_keyboard_handle_interrupt()
{
    kernel_page();
    uint8_t scancode = insb(KEYBOARD_INPUT_PORT);   // 从 0x60 读扫描码
    insb(KEYBOARD_INPUT_PORT);                       // 吞掉多余字节

    if (scancode & CLASSIC_KEYBOARD_KEY_RELEASED)
        return;                                      // 松开(抬键)事件忽略

    if (scancode == CLASSIC_KEYBOARD_CAPSLOCK)        // 大写锁定键 → 翻转状态
    {
        KEYBOARD_CAPS_LOCK_STATE old = keyboard_get_capslock(&classic_keyboard);
        keyboard_set_capslock(&classic_keyboard,
            old == KEYBOARD_CAPS_LOCK_ON ? KEYBOARD_CAPS_LOCK_OFF : KEYBOARD_CAPS_LOCK_ON);
    }

    uint8_t c = classic_keyboard_scancode_to_char(scancode);
    if (c != 0) keyboard_push(c);                     // 压入当前进程键盘缓冲
    task_page();
}`
};

/* M8-08 用户态从键盘缓冲取键 —— src/keyboard/keyboard.c（物理行 95-132） */
window.CODE_DATA.keyboard["key-from-buffer-userland"] = {
    srcFile: "src/keyboard/keyboard.c",
    srcLines: [95, 132],
    code: `// 中断里把字符压入「当前进程」环形缓冲(尾部 tail)
void keyboard_push(char c)
{
    struct process* process = process_current();
    if (!process) return;
    if (c == 0) return;

    int real_index = keyboard_get_tail_index(process);  // tail % size
    process->keyboard.buffer[real_index] = c;
    process->keyboard.tail++;
}

// 用户态 getkey：从环形缓冲「头部 head」弹出最早的字符
char keyboard_pop()
{
    if (!task_current()) return 0;
    struct process* process = task_current()->process;
    int real_index = process->keyboard.head % sizeof(process->keyboard.buffer);
    char c = process->keyboard.buffer[real_index];
    if (c == 0x00) return 0;          // 缓冲为空 → 返回 0

    process->keyboard.buffer[real_index] = 0;  // 取走后清位
    process->keyboard.head++;
    return c;
}`
};

/* M8-09 实现 putchar 命令 —— src/isr80h/io.c（物理行 47-58） */
window.CODE_DATA.keyboard["putchar-command"] = {
    srcFile: "src/isr80h/io.c",
    srcLines: [47, 58],
    code: `// getkey 系统调用：从键盘缓冲弹出一个字符返回用户
void* isr80h_command2_getkey(struct interrupt_frame* frame)
{
    char c = keyboard_pop();
    return (void*)((int)c);
}

// putchar 系统调用：把用户传来的一个字符写到终端光标处
void* isr80h_command3_putchar(struct interrupt_frame* frame)
{
    char c = (char)(int) task_get_stack_item(task_current(), 0);  // 取用户栈第 0 项
    terminal_writechar(c, 15);                                    // 写到显存光标处
    return 0;
}`
};

/* M8-10 实现终端退格 —— src/kernel.c（物理行 67-84） */
window.CODE_DATA.keyboard["backspace-terminal"] = {
    srcFile: "src/kernel.c",
    srcLines: [67, 84],
    code: `// 终端退格：光标回退 → 写空格擦除 → 再回退
void terminal_backspace()
{
    if (terminal_row == 0 && terminal_col == 0)
    {
        return;             // 已在屏幕左上角，无可退
    }

    if (terminal_col == 0)  // 行首：回退到上一行末尾
    {
        terminal_row -= 1;
        terminal_col = VGA_WIDTH;
    }

    terminal_col -= 1;           // 光标回退一格
    terminal_writechar(' ', 15); // 写空格擦除该字符（内部会使 col 再 +1）
    terminal_col -= 1;           // 再回退，停在被删位置
}`
};

/* M8-11 修订流读取器 —— src/disk/streamer.c（物理行 57-89） */
window.CODE_DATA.keyboard["revise-stream-reader"] = {
    srcFile: "src/disk/streamer.c",
    srcLines: [57, 89],
    code: `// 修订后的磁盘流读取：正确处理跨扇区与非对齐偏移
int diskstreamer_read(struct disk_stream* stream, void* out, int total)
{
    int sector = stream->pos / PEACHOS_SECTOR_SIZE;   // 当前扇区号
    int offset = stream->pos % PEACHOS_SECTOR_SIZE;   // 扇区内偏移
    int total_to_read = total;
    bool overflow = (offset + total_to_read) >= PEACHOS_SECTOR_SIZE;
    char buf[PEACHOS_SECTOR_SIZE];

    if (overflow)   // 跨扇区：本次只读到扇区边界为止
    {
        total_to_read -= (offset + total_to_read) - PEACHOS_SECTOR_SIZE;
    }

    int res = disk_read_block(stream->disk, sector, 1, buf);  // 读整扇区到 buf
    if (res < 0) goto out;

    for (int i = 0; i < total_to_read; i++)   // 从 offset 处拷出需要的字节
    {
        *(char*)out++ = buf[offset + i];
    }

    stream->pos += total_to_read;   // 推进流位置
    if (overflow)   // 还有剩余 → 递归读下一扇区
    {
        res = diskstreamer_read(stream, out, total - total_to_read);
    }
out:
    return res;
}`
};
