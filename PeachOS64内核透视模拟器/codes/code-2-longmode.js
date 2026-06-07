/**
 * 源码透视片段 —— 模块二 · 进入 64 位长模式（longmode）
 *
 * 真实源码对象：src/kernel.asm 与 src/memory/paging/paging.asm
 * 每个知识点 key 与 data.js 的 KNOWLEDGE_DATA.longmode.topics 完全一致。
 * code 字符串里的行号即 simulators-2-longmode.js 中 codeHL(n) 的相对行号（第 1 行 = 1）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.longmode = window.CODE_DATA.longmode || {};

/* ===== M2-01 为什么需要长模式（概念课 · 示意伪代码） ===== */
window.CODE_DATA.longmode["why-long-mode"] = {
    srcFile: null,
    srcLines: null,
    code: `; 示意：long mode 关键特征（非真实源码）
; 1. 64 位运行模式，通用寄存器扩展为 rax/rbx/.../r8~r15
; 2. 虚拟地址 48 位（拆成 PML4/PDPT/PD/PT 四级 + 12 位页内偏移）
; 3. 进入条件：CR4.PAE=1、EFER.LME=1、CR0.PG=1 三者齐备
; 4. 强制分页：long mode 必须开启分页才能运行
mov rax, 0xFFFFFFFFFFFF   ; 64 位寄存器可直接存放 48 位虚址`
};

/* ===== M2-02 四级页表结构（kernel.asm 物理行 225-241） ===== */
window.CODE_DATA.longmode["four-level-paging"] = {
    srcFile: "src/kernel.asm",
    srcLines: [225, 241],
    code: `align 4096
PML4_Table:
    dq PDPT_TABLE + 0x03    ; PML4[0] 指向 PDPT（Present + RW）
    times 511 dq 0          ; 其余 511 项清零

align 4096
PDPT_TABLE:
    dq PD_Table + 0x03      ; PDPT[0] 指向 PD（Present + RW）
    times 511 dq 0          ; 其余 511 项清零

align 4096
PD_Table:
    %assign addr 0x0000000
    %rep 512                ; 512 个 PD 项，每项一页
    dq addr + 0x83          ; 2MB 大页：Present + RW + PS
    %assign addr addr + 0x200000
    %endrep`
};

/* ===== M2-03 建立初始页表（2MB 大页）（kernel.asm 物理行 224-241） ===== */
window.CODE_DATA.longmode["build-page-tables"] = {
    srcFile: "src/kernel.asm",
    srcLines: [224, 241],
    code: `; Page table definitions
align 4096
PML4_Table:
    dq PDPT_TABLE + 0x03    ; 顶层指向 PDPT
    times 511 dq 0

align 4096
PDPT_TABLE:
    dq PD_Table + 0x03      ; 指向 PD
    times 511 dq 0

align 4096
PD_Table:
    %assign addr 0x0000000
    %rep 512                ; 用 %rep 512 静态生成 512 个 PD 项
    dq addr + 0x83          ; 每项 = 物理基址 + 0x83（Present|RW|PS）
    %assign addr addr + 0x200000  ; 步进 2MB，恒等映射前 1GB
    %endrep`
};

/* ===== M2-04 切入长模式 long_mode_entry（kernel.asm 物理行 54-67） ===== */
window.CODE_DATA.longmode["enter-long-mode"] = {
    srcFile: "src/kernel.asm",
    srcLines: [54, 67],
    code: `long_mode_entry:
    ; Set up page tables
    mov rax, PML4_Table       ; 取 PML4 顶层表物理基址
    mov cr3, rax              ; 写入 CR3，换上四级页表

    ; Load the global descriptor table
    lgdt [gdt_descriptor]     ; 加载 64 位 GDT

    mov ax, LONG_MODE_DATA_SEG ; 长模式数据段选择子 0x20
    mov ds, ax
    mov es, ax
    mov fs, ax
    mov gs, ax
    mov ss, ax                ; 重载段寄存器为长模式数据段`
};

/* ===== M2-05 远跳刷新 64 位代码段（kernel.asm 物理行 74-80） ===== */
window.CODE_DATA.longmode["reload-gdt-longmode"] = {
    srcFile: "src/kernel.asm",
    srcLines: [74, 80],
    code: `    ; Purpose is to switch the code selector
    ; Code will jump to long_mode_new_gdt_complete
    push QWORD 0x18                       ; 压入 64 位代码段选择子 0x18
    push QWORD long_mode_new_gdt_complete ; 压入目标地址
    retfq                                 ; 远返回，弹出并刷新 CS

long_mode_new_gdt_complete:               ; 此后运行在 64 位代码段`
};

/* ===== M2-06 设置 64 位段寄存器与栈（kernel.asm 物理行 62-72） ===== */
window.CODE_DATA.longmode["setup-stack-seg"] = {
    srcFile: "src/kernel.asm",
    srcLines: [62, 72],
    code: `    mov ax, LONG_MODE_DATA_SEG ; 长模式数据段选择子 0x20
    mov ds, ax
    mov es, ax
    mov fs, ax
    mov gs, ax
    mov ss, ax                ; ds/es/fs/gs/ss 全部指向 0x20

    ; Set up the stack pointer RSP
    ; (HIGH 32 BITS ARE NEW | ESP (32 bits) )
    mov rsp, 0x00200000       ; 64 位栈指针 rsp 指向 2MB
    mov rbp, rsp              ; 基址指针与栈顶对齐`
};

/* ===== M2-07 long mode 下重映射 PIC（kernel.asm 物理行 90-128 节选） ===== */
window.CODE_DATA.longmode["pic-remap-longmode"] = {
    srcFile: "src/kernel.asm",
    srcLines: [90, 128],
    code: `    ; Remap the master PIC
    mov al, 0x11    ; ICW1：级联模式开始初始化
    out 0x20, al    ; 发往主 PIC 命令端口
    mov al, 0x20    ; ICW2：主 PIC 向量偏移 = 0x20
    out 0x21, al    ; 发往主 PIC 数据端口
    mov al, 0x04    ; ICW3：IRQ2 上挂了从片
    out 0x21, al
    mov al, 0x01    ; ICW4：8086/88 模式
    out 0x21, al

    ; Remap the slave PIC
    mov al, 0x11    ; 从片 ICW1
    out 0xA0, al
    mov al, 0x28    ; ICW2：从 PIC 向量偏移 = 0x28
    out 0xA1, al
    mov al, 0x02    ; ICW3：从片级联身份
    out 0xA1, al
    mov al, 0x01
    out 0xA1, al

    mov al, 0xFB    ; 主片掩码：仅放行 IRQ2
    out 0x21, al
    mov al, 0xFF    ; 从片掩码：全部屏蔽
    out 0xA1, al

    mov al, 0x20    ; EOI 命令
    out 0x20, al
    out 0xA0, al`
};

/* ===== M2-08 paging_load_directory 写 CR3（paging.asm 物理行 34-39） ===== */
window.CODE_DATA.longmode["paging-load-cr3"] = {
    srcFile: "src/memory/paging/paging.asm",
    srcLines: [34, 39],
    code: `; void paging_load_directory(uintptr_t* directory)
paging_load_directory:
    mov rax, rdi  ; System V AMD64 第一参数 directory 在 rdi
    mov cr3, rax  ; 把 PML4 地址写入 CR3，切换地址空间
    ret`
};

/* ===== M2-09 TLB 失效 invlpg（paging.asm 物理行 41-44） ===== */
window.CODE_DATA.longmode["invlpg-tlb"] = {
    srcFile: "src/memory/paging/paging.asm",
    srcLines: [41, 44],
    code: `; void paging_invalidate_tlb_entry(void* addr)
paging_invalidate_tlb_entry:
    invlpg [rdi]  ; 使 rdi 所指虚址的 TLB 缓存项失效
    ret           ; 下次访问该地址会强制重新查页表`
};

/* ===== M2-10 跳入 C 的 kernel_main（kernel.asm 物理行 80-128 节选） ===== */
window.CODE_DATA.longmode["jump-kernel-main"] = {
    srcFile: "src/kernel.asm",
    srcLines: [80, 128],
    code: `long_mode_new_gdt_complete:
    ; Copy over the framebuffer information
    mov [default_graphics_info + 0], rdi   ; UEFI 传来的 framebuffer 指针(rdi)
    ; Copy over the 32-bit fields
    mov [default_graphics_info + 8], edx   ; 水平分辨率
    mov [default_graphics_info + 12], ecx  ; 垂直分辨率
    mov [default_graphics_info + 16], esi  ; 每行像素数

    ; ... 重映射主/从 PIC 并设掩码（见上一节）...

    mov al, 0x20    ; EOI 命令
    out 0x20, al    ; 通知主片
    out 0xA0, al    ; 通知从片

    jmp kernel_main ; 交棒给 64 位 C 内核`
};
