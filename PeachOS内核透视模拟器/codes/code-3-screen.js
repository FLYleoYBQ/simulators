/**
 * 模块三 · 文本显示与中断 —— 参考源码片段
 *
 * 真实源码摘自 PeachOS：
 *   src/kernel.c        —— terminal 系列 + print（写屏幕）
 *   src/idt/idt.c       —— idt_set / idt_init（实现 IDT）、中断处理发 EOI（PIC）
 *   src/io/io.asm       —— insb / insw / outb / outw（端口 I/O）
 *   src/idt/idt.asm     —— enable_interrupts / disable_interrupts（sti/cli）
 *
 * srcLines 为片段在真实文件中的物理行号区间（文件头约 30 行 GPL 注释）。
 * 概念课（文本模式 / IDT 详解 / PIC 详解）无对应源码，srcFile/srcLines 置 null，
 * code 放示意性伪代码（顶部已注明「示意」）。
 *
 * 注意：模拟器里 codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」(第 1 行=1)，
 * 不是文件物理行号。下面每段已按相对行号设计供动画点亮。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.screen = window.CODE_DATA.screen || {};

/* M3-01 文本模式详解 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.screen["text-mode"] = {
    srcFile: null,
    srcLines: null,
    code: `; ===== 示意：VGA 文本模式显存布局（非真实源码）=====
; 显存起始物理地址 0xB8000，文本模式 80 列 × 25 行
VIDEO_MEMORY = 0xB8000
VGA_WIDTH    = 80
VGA_HEIGHT   = 25

; 每个字符单元占 2 字节：低字节 ASCII，高字节颜色属性
; 颜色属性 = 高 4 位背景色 | 低 4 位前景色
cell = (colour << 8) | ascii

; 第 (row, col) 个字符在显存里的线性偏移（按字单位）
offset = row * VGA_WIDTH + col
; 写入 0xB8000 + offset*2 即可在屏幕对应位置显示该字符`
};

/* M3-02 写屏幕 Hello World —— src/kernel.c terminal 系列 + print（物理行 53-131） */
window.CODE_DATA.screen["write-screen"] = {
    srcFile: "src/kernel.c",
    srcLines: [53, 131],
    code: `uint16_t* video_mem = 0;            // 指向 VGA 文本显存基址 0xB8000
uint16_t terminal_row = 0;          // 当前光标所在行
uint16_t terminal_col = 0;          // 当前光标所在列

// 合成显存字：高 8 位放颜色，低 8 位放 ASCII 字符
uint16_t terminal_make_char(char c, char colour)
{
    return (colour << 8) | c;
}

// 把合成字写入显存：线性偏移 = y*VGA_WIDTH + x
void terminal_putchar(int x, int y, char c, char colour)
{
    video_mem[(y * VGA_WIDTH) + x] = terminal_make_char(c, colour);
}

// 写一个字符并推进光标，处理换行/退格/行尾折行
void terminal_writechar(char c, char colour)
{
    if (c == '\\n')
    {
        terminal_row += 1;          // 换行：行号 +1
        terminal_col = 0;           // 回到行首
        return;
    }

    if (c == 0x08)
    {
        terminal_backspace();       // 退格：回退并清字符
        return;
    }

    terminal_putchar(terminal_col, terminal_row, c, colour);
    terminal_col += 1;              // 光标右移一列
    if (terminal_col >= VGA_WIDTH)
    {
        terminal_col = 0;           // 到行尾则折到下一行
        terminal_row += 1;
    }
}

// 逐字符打印整个字符串（颜色 15 = 亮白）
void print(const char* str)
{
    size_t len = strlen(str);
    for (int i = 0; i < len; i++)
    {
        terminal_writechar(str[i], 15);
    }
}`
};

/* M3-03 中断描述符表(IDT)详解 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.screen["idt-explained"] = {
    srcFile: null,
    srcLines: null,
    code: `/* ===== 示意：保护模式 IDT 表项结构（非真实源码）===== */
/* IVT(实模式) 每项 4 字节；IDT(保护模式) 每项 8 字节 */
struct idt_desc {
    uint16_t offset_1;   // 处理函数地址 低 16 位
    uint16_t selector;   // 段选择子（指向 GDT 代码段）
    uint8_t  zero;       // 保留，置 0
    uint8_t  type_attr;  // 类型 + DPL + P 存在位 (如 0xEE)
    uint16_t offset_2;   // 处理函数地址 高 16 位
};

/* CPU 收到中断 n：从 IDTR 找到表基址，取第 n 项， */
/* 拼出 offset_2:offset_1 得到处理函数地址并跳转执行 */
handler = (idt[n].offset_2 << 16) | idt[n].offset_1;`
};

/* M3-04 实现 IDT —— src/idt/idt.c idt_set + idt_init（物理行 77-127） */
window.CODE_DATA.screen["implement-idt"] = {
    srcFile: "src/idt/idt.c",
    srcLines: [77, 127],
    code: `// 填充一个中断门描述符：把处理函数地址拆成高低 16 位填入
void idt_set(int interrupt_no, void* address)
{
    struct idt_desc* desc = &idt_descriptors[interrupt_no];
    desc->offset_1 = (uint32_t) address & 0x0000ffff;  // 偏移低 16 位
    desc->selector = KERNEL_CODE_SELECTOR;             // 段选择子 = 内核代码段
    desc->zero = 0x00;
    desc->type_attr = 0xEE;                            // 类型/属性：32 位中断门
    desc->offset_2 = (uint32_t) address >> 16;         // 偏移高 16 位
}

// 初始化整张 IDT 并用 lidt 装载到 IDTR
void idt_init()
{
    memset(idt_descriptors, 0, sizeof(idt_descriptors));   // 全表清零
    idtr_descriptor.limit = sizeof(idt_descriptors) - 1;   // 表界限(字节数-1)
    idtr_descriptor.base = (uint32_t) idt_descriptors;     // 表基址

    for (int i = 0; i < PEACHOS_TOTAL_INTERRUPTS; i++)
    {
        idt_set(i, interrupt_pointer_table[i]);            // 每个向量先挂统一入口
    }

    idt_set(0, idt_zero);                                  // 0 号：除零异常
    idt_set(0x80, isr80h_wrapper);                         // 0x80：系统调用门

    for (int i = 0; i < 0x20; i++)
    {
        idt_register_interrupt_callback(i, idt_handle_exception); // 前 32 个异常回调
    }

    idt_register_interrupt_callback(0x20, idt_clock);      // 0x20：时钟中断回调

    idt_load(&idtr_descriptor);                            // lidt 装载 IDTR
}`
};

/* M3-05 实现 in/out 端口函数 —— src/io/io.asm insb/insw/outb/outw（物理行 37-80） */
window.CODE_DATA.screen["in-out-functions"] = {
    srcFile: "src/io/io.asm",
    srcLines: [37, 80],
    code: `insb:                    ; 从端口读 1 字节(byte)
    push ebp
    mov ebp, esp
    xor eax, eax         ; 清零返回值
    mov edx, [ebp+8]     ; 第 1 个参数 = 端口号 → dx
    in al, dx            ; 读端口到 al
    pop ebp
    ret                  ; 返回值放在 eax

insw:                    ; 从端口读 1 字(word, 2 字节)
    push ebp
    mov ebp, esp
    xor eax, eax
    mov edx, [ebp+8]     ; 端口号 → dx
    in ax, dx            ; 读端口到 ax
    pop ebp
    ret

outb:                    ; 向端口写 1 字节
    push ebp
    mov ebp, esp
    mov eax, [ebp+12]    ; 第 2 个参数 = 要写的值 → al
    mov edx, [ebp+8]     ; 第 1 个参数 = 端口号 → dx
    out dx, al           ; 把 al 写到端口
    pop ebp
    ret

outw:                    ; 向端口写 1 字(2 字节)
    push ebp
    mov ebp, esp
    mov eax, [ebp+12]    ; 要写的值 → ax
    mov edx, [ebp+8]     ; 端口号 → dx
    out dx, ax           ; 把 ax 写到端口
    pop ebp
    ret`
};

/* M3-06 可编程中断控制器(PIC)详解 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.screen["pic-explained"] = {
    srcFile: null,
    srcLines: null,
    code: `; ===== 示意：8259 可编程中断控制器(PIC) 重映射（非真实源码）=====
; 主 PIC 命令端口 0x20 / 数据端口 0x21
; 从 PIC 命令端口 0xA0 / 数据端口 0xA1

; 问题：PIC 默认把 IRQ0~7 映射到中断号 0x08~0x0F
;       这与 CPU 内部异常(0~31)冲突，必须重映射

; ICW1：开始初始化序列
out 0x20, 0x11
; ICW2：把主 PIC 的中断号基址重映射到 0x20 起
out 0x21, 0x20
; ICW3 / ICW4：级联与 8086 模式设置
out 0x21, 0x04
out 0x21, 0x01
; 处理完中断后须发 EOI(0x20) 通知 PIC 可继续
out 0x20, 0x20`
};

/* M3-07 PIC 实现 —— src/idt/idt.c 中断处理末尾发 EOI（物理行 54-71） */
window.CODE_DATA.screen["pic-implementation"] = {
    srcFile: "src/idt/idt.c",
    srcLines: [54, 71],
    code: `// 无回调的中断默认处理：直接对主 PIC 发 EOI
void no_interrupt_handler()
{
    outb(0x20, 0x20);   // 向主 PIC 命令端口 0x20 写 EOI(0x20)
}

// 通用中断处理：执行回调后必须发 EOI，否则 PIC 不再上报同类中断
void interrupt_handler(int interrupt, struct interrupt_frame* frame)
{
    kernel_page();                          // 切到内核页表
    if (interrupt_callbacks[interrupt] != 0)
    {
        task_current_save_state(frame);     // 保存当前任务现场
        interrupt_callbacks[interrupt](frame); // 调用注册的回调
    }

    task_page();                            // 切回任务页表
    outb(0x20, 0x20);                       // 发 EOI：通知 PIC 中断处理完毕
}`
};

/* M3-08 实现开中断函数 —— src/idt/idt.asm enable/disable_interrupts（物理行 44-51） */
window.CODE_DATA.screen["enable-interrupts"] = {
    srcFile: "src/idt/idt.asm",
    srcLines: [44, 51],
    code: `; 开中断：执行 sti 置 EFLAGS.IF=1，CPU 开始响应可屏蔽中断
enable_interrupts:
    sti                  ; set interrupt flag
    ret

; 关中断：执行 cli 清 EFLAGS.IF=0，进入临界区屏蔽可屏蔽中断
disable_interrupts:
    cli                  ; clear interrupt flag
    ret`
};
