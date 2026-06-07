/**
 * 模块四 · 中断系统（IDT / IRQ）—— 参考源码片段（64 位）
 *
 * 真实源码摘自 PeachOS 64-Bit：
 *   src/idt/idt.c   —— idt_set / idt_init / interrupt_handler / idt_clock / isr80h 门
 *   src/idt/idt.asm —— idt_load（lidt 装载 IDTR）
 *   src/idt/irq.c   —— IRQ_enable / IRQ_disable（独立 IRQ 掩码管理）
 *
 * srcLines 为片段在真实文件中的物理行号区间（文件头约 27 行 GPL 注释）。
 * 概念课（64 位 IDT 详解）无对应源码，srcFile/srcLines 置 null，code 放示意伪代码。
 * codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」(第 1 行=1)。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.idt = window.CODE_DATA.idt || {};

/* M4-01 64 位 IDT 详解 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.idt["idt-explained-64"] = {
    srcFile: null,
    srcLines: null,
    code: `/* ===== 示意：64 位中断门描述符 = 16 字节（非真实源码）===== */
struct idt_desc {
    uint16_t offset_1;     // handler 地址 [15:0]
    uint16_t selector;     // 长模式代码段选择子 0x18
    uint8_t  ist;          // 中断栈表索引(IST)，64 位新增
    uint8_t  type_attr;    // 类型+DPL：0x8E 中断门 / 0xEE 陷阱门(Ring3)
    uint16_t offset_2;     // handler 地址 [31:16]
    uint32_t offset_3;     // handler 地址 [63:32]，支持完整 64 位地址
    uint32_t zero;         // 保留
} __attribute__((packed)); // 共 16 字节（32 位中断门仅 8 字节）`
};

/* M4-02 填充中断门 idt_set —— src/idt/idt.c（物理行 76-93） */
window.CODE_DATA.idt["idt-set"] = {
    srcFile: "src/idt/idt.c",
    srcLines: [76, 93],
    code: `// 填充一个中断门：把 64 位 handler 地址拆成三段写入
void idt_set(int interrupt_no, void* address)
{
   struct idt_desc* desc = &idt_descriptors[interrupt_no];
   uintptr_t _address = (uintptr_t) address;
   desc->offset_1 = _address & 0x000000000000ffff;   // 地址 [15:0]
   desc->selector = KERNEL_LONG_MODE_CODE_SELECTOR;   // 0x18 长模式码段
   desc->ist = 0;                                     // 不使用 IST

   desc->type_attr = 0xEE;            // 默认 DPL=3 陷阱门(允许用户态)
   if (interrupt_no <= 0x31)
   {
      desc->type_attr = 0x8E;         // CPU 异常用 DPL=0 中断门
   }

   desc->offset_2 = (_address >> 16) & 0x000000000000ffff;  // 地址 [31:16]
   desc->offset_3 = (_address >> 32) & 0x00000000ffffffff;  // 地址 [63:32]
}`
};

/* M4-03 初始化 IDT 并 lidt —— src/idt/idt.c（物理行 109-135） */
window.CODE_DATA.idt["idt-init"] = {
    srcFile: "src/idt/idt.c",
    srcLines: [109, 135],
    code: `// 初始化 IDT：清表 → 填 IDTR → 批量绑定 → 特殊门 → lidt
void idt_init()
{
    memset(idt_descriptors, 0, sizeof(idt_descriptors));   // 清零整张表
    idtr_descriptor.limit = sizeof(idt_descriptors) - 1;   // 界限 = 大小-1
    idtr_descriptor.base = (uint64_t) idt_descriptors;     // 64 位基址

    for (int i = 0; i < PEACHOS_TOTAL_INTERRUPTS; i++)     // 共 512 项
    {
        idt_set(i, interrupt_pointer_table[i]);            // 全绑到包装例程
    }

    idt_set(0, idt_zero);              // 0 号：除零异常
    idt_set(0x80, isr80h_wrapper);     // 0x80：系统调用门(DPL3)

    for (int i = 0; i < 0x20; i++)
    {
        idt_register_interrupt_callback(i, idt_handle_exception);  // 前 32 异常
    }

    idt_register_interrupt_callback(0x20, idt_clock);      // 0x20：时钟中断

    idt_load(&idtr_descriptor);        // lidt 装载 IDTR
}`
};

/* M4-04 通用中断分发 interrupt_handler —— src/idt/idt.c（物理行 56-67） */
window.CODE_DATA.idt["interrupt-handler"] = {
    srcFile: "src/idt/idt.c",
    srcLines: [56, 67],
    code: `// 所有中断的统一 C 入口（汇编包装例程已先保存 rax..r15 现场）
void interrupt_handler(int interrupt, struct interrupt_frame* frame)
{
    kernel_page();                          // ① 切到内核页表
    if (interrupt_callbacks[interrupt] != 0)
    {
        task_current_save_state(frame);     // ② 保存当前任务 64 位现场
        interrupt_callbacks[interrupt](frame);  // ③ 执行该中断的回调
    }

    task_page();                            // ④ 切回被中断任务的页表
    outb(0x20, 0x20);                       // ⑤ 向主 PIC 发 EOI
}`
};

/* M4-05 idt_load 装载 IDTR —— src/idt/idt.asm（物理行 76-80） */
window.CODE_DATA.idt["idt-load-asm"] = {
    srcFile: "src/idt/idt.asm",
    srcLines: [76, 80],
    code: `; idt_load —— 把 IDTR 描述符装入 CPU（System V AMD64：首参在 rdi）
idt_load:
    mov rbx, rdi      ; rbx = idtr_descriptor 地址(界限 + 64 位基址)
    lidt [rbx]        ; 执行 lidt，IDT 正式被 CPU 采用
    ret               ; 返回调用者，此后按 IDT 查门`
};

/* M4-06 IRQ 屏蔽与开启 —— src/idt/irq.c（物理行 31-75） */
window.CODE_DATA.idt["irq-mask"] = {
    srcFile: "src/idt/irq.c",
    srcLines: [31, 75],
    code: `// 开启某条 IRQ：按号定位主/从 PIC，读改写掩码位
void IRQ_enable(IRQ irq)
{
    int port = IRQ_MASTER_PORT;          // 默认主片端口 0x21
    IRQ relative_irq = irq;
    if (irq >= PIC_SLAVE_STARTING_IRQ)   // IRQ >= 8 属于从片
    {
        port = IRQ_SLAVE_PORT;           // 从片端口 0xA1
        relative_irq = irq - PIC_SLAVE_STARTING_IRQ;  // 相对从片的位
    }

    int pic_value = insb(port);          // 读当前掩码字节
    pic_value &= ~(1 << relative_irq);   // 清对应位 → 放行该 IRQ
    outb(port, pic_value);               // 写回掩码
}

// 关闭某条 IRQ：逻辑对称，置位屏蔽
void IRQ_disable(IRQ irq)
{
    // ... 同样定位 port / relative_irq ...
    int pic_value = insb(port);
    pic_value |= (1 << relative_irq);    // 置对应位 → 屏蔽该 IRQ
    outb(port, pic_value);
}`
};

/* M4-07 时钟中断与任务切换 —— src/idt/idt.c（物理行 101-108） */
window.CODE_DATA.idt["clock-interrupt"] = {
    srcFile: "src/idt/idt.c",
    srcLines: [101, 108],
    code: `// 时钟中断回调：抢占式多任务的心跳
void idt_clock()
{
    outb(0x20, 0x20);   // ① 立刻发 EOI，允许后续时钟中断
    print("test\\n");    // (调试输出，每滴答一次)
    // Switch to the next task
    task_next();        // ② 切换到下一个就绪任务
}`
};

/* M4-08 int 0x80 系统调用门 —— src/idt/idt.c（物理行 84-121） */
window.CODE_DATA.idt["isr80h-gate"] = {
    srcFile: "src/idt/idt.c",
    srcLines: [84, 121],
    code: `// idt_set 中：interrupt_no > 0x31 时保持 0xEE(DPL=3 陷阱门)
   desc->type_attr = 0xEE;       // 默认：允许 Ring3 主动触发
   if (interrupt_no <= 0x31)
   {
      desc->type_attr = 0x8E;    // 仅 CPU 异常用 DPL=0
   }

// idt_init 中：登记 0x80 系统调用门
   idt_set(0x80, isr80h_wrapper);  // 0x80 > 0x31 → 取 0xEE，用户态可 int 0x80`
};
