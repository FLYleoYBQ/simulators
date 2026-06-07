/**
 * 源码透视片段 —— 模块三 · 64 位 GDT 与段（gdt）
 *
 * 真实源码对象：src/kernel.asm（内联 GDT 表）、src/gdt/gdt.c、src/gdt/gdt.asm、src/kernel.c
 * 每个知识点 key 与 data.js 的 KNOWLEDGE_DATA.gdt.topics 完全一致。
 * code 字符串里的行号即 simulators-3-gdt.js 中 codeHL(n) 的相对行号（第 1 行 = 1）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.gdt = window.CODE_DATA.gdt || {};

/* ===== M3-01 长模式下的 GDT（概念课 · 示意伪代码） ===== */
window.CODE_DATA.gdt["gdt-in-longmode"] = {
    srcFile: null,
    srcLines: null,
    code: `; 示意：long mode 下分段「形存实简」（非真实源码）
; 1. 平坦模型：段基址/限长大多被忽略，内存隔离交给分页
; 2. 仍需代码/数据段描述符：CS 必须选对 64 位代码段
; 3. 特权级 (DPL/RPL) 仍由段选择子决定：Ring0 内核 / Ring3 用户
; 4. 64 位代码段靠访问字节 + L 位（标志 0x20）标明
CODE_SEG_64  equ 0x18   ; 64 位内核代码段选择子
USER_CODE    equ 0x2B   ; 64 位用户代码段选择子（RPL=3）`
};

/* ===== M3-02 GDT 描述符字节布局（kernel.asm 物理行 140-217 纵览） ===== */
window.CODE_DATA.gdt["gdt-entry-layout"] = {
    srcFile: "src/kernel.asm",
    srcLines: [140, 217],
    code: `; Global descriptor table (GDT)
align 8
gdt:
    dq 0x0000000000000000  ; [0x00] 空描述符（必需）
    ; [0x08] 32 位代码段：访问 0x9A，标志 11001111b
    ; [0x10] 32 位数据段：访问 0x92，标志 11001111b
    ; [0x18] 64 位代码段：访问 0x9A，标志 0x20（含 L 长模式位）
    ; [0x20] 64 位数据段：访问 0x92
    ; [0x28] 64 位用户代码段：访问 0xFA（DPL=3）
    ; [0x30] 64 位用户数据段：访问 0xF2（DPL=3）
    ; [0x38] 64 位 TSS 描述符 槽 1（C 代码填充）
    ;        64 位 TSS 描述符 槽 2（占第二个 8 字节表项）
gdt_end:
; 每项 8 字节 = 段限长 + 基址分散字节 + 访问字节 + 标志位`
};

/* ===== M3-03 64 位代码段描述符（kernel.asm 物理行 162-168） ===== */
window.CODE_DATA.gdt["longmode-code-seg"] = {
    srcFile: "src/kernel.asm",
    srcLines: [162, 168],
    code: `    ; 64 bit code segment descriptor
    dw 0x0000   ; 段限长低（long mode 下被忽略）
    dw 0x0000   ; 基址低（被忽略）
    db 0x00     ; 基址中
    db 0x9A     ; 访问字节：可执行可读的代码段
    db 0x20     ; 标志字节：Long Mode 位(L=1) —— 这是 64 位段的唯一标记
    db 0x00     ; 基址高`
};

/* ===== M3-04 用户态代码/数据段（kernel.asm 物理行 179-192） ===== */
window.CODE_DATA.gdt["user-segments"] = {
    srcFile: "src/kernel.asm",
    srcLines: [179, 192],
    code: `    ; 64-bit user code segment descriptor
    dw 0x0000   ; 段限长低
    dw 0x0000   ; 基址低
    db 0x00     ; 基址中
    db 0xFA     ; 访问字节：代码段 + 可读 + Present + DPL=3
    db 0x20     ; 标志字节：Long Mode 位
    db 0x00     ; 基址高

    ; 64-bit user data segment
    dw 0x0000   ; 段限长低
    dw 0x0000   ; 基址低
    db 0x00     ; 基址中
    db 0xF2     ; 访问字节：数据段 + 读写 + Present + DPL=3
    db 0x00     ; 标志字节
    db 0x00     ; 基址高`
};

/* ===== M3-05 用 C 设置 GDT 项 gdt_set（gdt.c 物理行 32-48） ===== */
window.CODE_DATA.gdt["gdt-set-c"] = {
    srcFile: "src/gdt/gdt.c",
    srcLines: [32, 48],
    code: `void gdt_set(struct gdt_entry* gdt_entry, void* address,
             uint16_t limit_low, uint8_t access_byte, uint8_t flags)
{
    if ((uintptr_t) address > 0xffffffff)
        panic("Address must be within a 32 bit range for gdt entry\\n");

    uint32_t base = (uint32_t)(uintptr_t) address;
    gdt_entry->base_first = base & 0xffff;            // 基址 0-15 位
    gdt_entry->base = (base >> 16) & 0xFF;            // 基址 16-23 位
    gdt_entry->base_24_31_bits = (base >> 24) & 0xFF; // 基址 24-31 位

    gdt_entry->segment = limit_low;   // 段限长
    gdt_entry->access = access_byte;  // 访问字节
    gdt_entry->high_flags = flags;    // 高位标志
}`
};

/* ===== M3-06 64 位 TSS 描述符（双表项）（gdt.c 物理行 49-71） ===== */
window.CODE_DATA.gdt["tss-desc-64"] = {
    srcFile: "src/gdt/gdt.c",
    srcLines: [49, 71],
    code: `void gdt_set_tss(struct tss_desc_64* desc, void* tss_addr,
                 uint16_t limit, uint8_t type, uint8_t flags)
{
    memset(desc, 0, sizeof(struct tss_desc_64));  // 清零 16 字节（占两个表项）
    desc->limit0 = limit & 0xFFFF;                // 段限长低 16 位
    desc->limit1_flags = (uint8_t)((limit >> 16) & 0x0F); // 限长高 4 位

    uint64_t base = (uint64_t) tss_addr;          // 64 位基址
    desc->base0 = (uint16_t)(base & 0xFFFF);      // 基址 0-15
    desc->base1 = (uint8_t)((base >> 16) & 0xFF); // 基址 16-23
    desc->base2 = (uint8_t)((base >> 24) & 0xFF); // 基址 24-31
    desc->base3 = (uint32_t)((base >> 32) & 0xFFFFFFFF); // 基址 32-63

    desc->type = type;     // 类型字节，通常 0x89（可用 64 位 TSS）
    desc->reserved = 0;
}`
};

/* ===== M3-07 gdt_load 加载 GDTR（gdt.asm 物理行 30-42） ===== */
window.CODE_DATA.gdt["gdt-load-asm"] = {
    srcFile: "src/gdt/gdt.asm",
    srcLines: [30, 42],
    code: `gdt_load:
    mov eax, [esp+4]              ; 取参数：GDT 起始地址
    mov [gdt_descriptor + 2], eax ; 写入描述符的基址字段
    mov ax, [esp+8]               ; 取参数：GDT 大小
    mov [gdt_descriptor], ax      ; 写入描述符的界限字段
    lgdt [gdt_descriptor]         ; lgdt 装载到 GDTR 寄存器
    ret

section .data
gdt_descriptor:
    dw 0x00 ; Size（界限）
    dd 0x00 ; GDT Start Address（基址）`
};

/* ===== M3-08 内核装载 TSS（kernel.c 物理行 199-208） ===== */
window.CODE_DATA.gdt["tss-load-kernel"] = {
    srcFile: "src/kernel.c",
    srcLines: [199, 208],
    code: `    // Setup the TSS
    memset(&tss, 0x00, sizeof(tss));
    tss.rsp0 = (uint64_t) megabyte_stack_tss_begin; // Ring0 内核栈顶
    tss.iopb_offset = sizeof(tss);                  // 无 I/O 权限位图

    struct tss_desc_64* tssdesc =
        (struct tss_desc_64*)&gdt[KERNEL_LONG_MODE_TSS_GDT_INDEX];
    gdt_set_tss(tssdesc, &tss, sizeof(tss)-1, TSS_DESCRIPTOR_TYPE, 0x00);

    // load the tss
    tss_load(KERNEL_LONG_MODE_TSS_SELECTOR);        // ltr 选择子 0x38`
};
