/**
 * 源码透视片段 —— 模块一 · 引导与 long mode 之路（boot）
 *
 * 真实源码对象：64位源码/PeachOS64BitCourse/PeachOS64Bit/src/boot/boot.asm
 * 每个知识点 key 与 data.js 的 KNOWLEDGE_DATA.boot.topics 完全一致。
 * code 字符串里的行号即 simulators-1-boot.js 中 codeHL(n) 的相对行号（第 1 行 = 1）。
 * 概念课（srcFile=null）的 code 为示意伪代码，顶部注明"示意"。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.boot = window.CODE_DATA.boot || {};

/* ===== M1-01 课程导览（概念课 · 示意伪代码） ===== */
window.CODE_DATA.boot["course-intro"] = {
    srcFile: null,
    srcLines: null,
    code: `; 示意：64 位内核启动主线（非真实源码，仅作认知地图）
[BITS 16]
start:                   ; ① BIOS 把引导扇区载入 0x7C00
    call enable_a20      ; ② 解锁 1MB 以上地址线
    call load_memory_map ; ③ E820 探测物理内存布局
    call enter_pmode     ; ④ lgdt + CR0.PE 进 32 位保护模式
    call enter_longmode  ; ⑤ 四级页表 + CR0.PG 进 64 位 long mode
    call kernel_main     ; ⑥ 交棒给 64 位 C 内核`
};

/* ===== M1-02 BIOS 引导与 0x7C00（概念课 · 示意伪代码） ===== */
window.CODE_DATA.boot["bios-boot"] = {
    srcFile: null,
    srcLines: null,
    code: `; 示意：上电 → BIOS → 引导扇区（非真实源码）
; 1. 上电，CPU 复位为 16 位实模式，执行 ROM 中的 BIOS 固件
; 2. BIOS 进行 POST 自检（检测 CPU/内存/磁盘等硬件）
; 3. BIOS 读磁盘第 0 扇区(512 字节)到内存物理地址 0x7C00
; 4. 校验扇区最后两字节是否为 0x55 0xAA（小端即 0xAA55）
; 5. 校验通过则 jmp 0x7C00，把控制权交给引导扇区代码`
};

/* ===== M1-03 实模式入口与段初始化（boot.asm 物理行 60-76） ===== */
window.CODE_DATA.boot["real-mode-start"] = {
    srcFile: "src/boot/boot.asm",
    srcLines: [60, 76],
    code: `start:
    jmp 0:step2          ; 远跳规范化 CS:IP 为 0:step2

step2:
    cli                  ; 关中断，准备初始化段寄存器
    mov ax, 0x00
    mov ds, ax           ; 数据段清零
    mov es, ax           ; 附加段清零
    mov ss, ax           ; 栈段清零
    mov fs, ax
    mov es, ax

    ; Enable A20 line
    in al, 0x92          ; 读系统控制端口
    or al, 2             ; 置 A20 使能位
    out 0x92, al         ; 写回，打开 A20`
};

/* ===== M1-04 启用 A20 地址线（boot.asm 物理行 70-73） ===== */
window.CODE_DATA.boot["enable-a20"] = {
    srcFile: "src/boot/boot.asm",
    srcLines: [70, 73],
    code: `    ; Enable A20 line
    in al, 0x92          ; 读系统控制端口 0x92 当前值
    or al, 2             ; 置第 1 位（A20 使能位）
    out 0x92, al         ; 写回，打开 A20 地址线`
};

/* ===== M1-05 E820 内存探测（boot.asm 物理行 120-148） ===== */
window.CODE_DATA.boot["e820-probe"] = {
    srcFile: "src/boot/boot.asm",
    srcLines: [120, 148],
    code: `load_memory_map:
    mov word [total_memory_map_entries], 0
    mov di, 0x7e00          ; ES:DI 指向 E820 缓冲区
    mov cx, 24              ; 每条 E820 记录至少 24 字节
    xor bx, bx              ; 续传值清零

    o32 mov eax, 0xE820     ; 功能号 EAX = 0xE820
    o32 mov edx, 0x534D4150 ; 魔数 EDX = 'SMAP'
.get_e820_entry:
    int 0x15                ; 调用 BIOS E820 内存探测
    jc .done                ; CF 置位 = 结束或出错

    o32 cmp eax, 0x534D4150 ; 返回签名须为 'SMAP'
    jne .done

    inc word [total_memory_map_entries] ; 有效条数 +1

    o32 mov eax, 0xE820
    mov cx, 24
    add di, cx              ; 缓冲区指针前移一条
    test bx, bx
    jnz .get_e820_entry     ; bx 非 0 则继续探测
.done:
    ret`
};

/* ===== M1-06 引导期 GDT 与段描述符（boot.asm 物理行 88-116） ===== */
window.CODE_DATA.boot["gdt-setup-boot"] = {
    srcFile: "src/boot/boot.asm",
    srcLines: [88, 116],
    code: `; GDT
gdt_start:
gdt_null:
    dd 0x0
    dd 0x0

; offset 0x8
gdt_code:                ; CS 应指向这里
    dw 0xffff            ; 段限长 0-15 位
    dw 0                 ; 基址 0-15 位
    db 0                 ; 基址 16-23 位
    db 0x9a              ; 访问字节（可执行可读代码段）
    db 11001111b         ; 高低 4 位标志
    db 0                 ; 基址 24-31 位

; offset 0x10
gdt_data:                ; DS/SS/ES/FS/GS
    dw 0xffff            ; 段限长 0-15 位
    dw 0                 ; 基址 0-15 位
    db 0                 ; 基址 16-23 位
    db 0x92              ; 访问字节（可读写数据段）
    db 11001111b         ; 高低 4 位标志
    db 0                 ; 基址 24-31 位

gdt_end:

gdt_descriptor:
    dw gdt_end - gdt_start-1  ; GDT 界限（大小 - 1）
    dd gdt_start              ; GDT 基址`
};

/* ===== M1-07 切换到 32 位保护模式（boot.asm 物理行 80-86） ===== */
window.CODE_DATA.boot["switch-pmode"] = {
    srcFile: "src/boot/boot.asm",
    srcLines: [80, 86],
    code: `.load_protected:
    cli                     ; 关中断
    lgdt[gdt_descriptor]    ; 加载 GDT 到 GDTR
    mov eax, cr0
    or eax, 0x1             ; 置 CR0.PE（保护模式使能位）
    mov cr0, eax
    jmp CODE_SEG:load32     ; 远跳刷新流水线，进入 32 位保护模式`
};

/* ===== M1-08 ATA 读盘装载内核（boot.asm 物理行 150-210 节选） ===== */
window.CODE_DATA.boot["ata-load-kernel"] = {
    srcFile: "src/boot/boot.asm",
    srcLines: [150, 210],
    code: `[BITS 32]
load32:
    mov ax, DATA_SEG       ; 32 位数据段选择子
    mov ds, ax
    mov es, ax
    mov fs, ax
    mov gs, ax
    mov ss, ax

    mov eax, 1             ; 起始 LBA = 1
    mov ecx, 250           ; 读取 250 个扇区
    mov edi, 0x0100000     ; 目标内存地址 1MB
    call ata_lba_read
    jmp CODE_SEG:0x0100000 ; 跳入内核

ata_lba_read:
    mov ebx, eax           ; 备份 LBA
    shr eax, 24
    or eax, 0xE0           ; 选主盘 + LBA 高 8 位
    mov dx, 0x1F6
    out dx, al
    mov eax, ecx           ; 发送扇区数
    mov dx, 0x1F2
    out dx, al
    mov dx, 0x1f7
    mov al, 0x20           ; 读命令 0x20
    out dx, al
.next_sector:
    push ecx
.try_again:
    mov dx, 0x1f7
    in al, dx
    test al, 8             ; 轮询 DRQ 就绪位
    jz .try_again
    mov ecx, 256           ; 每扇区读 256 字
    mov dx, 0x1F0
    rep insw               ; 批量读入内存
    pop ecx
    loop .next_sector
    ret`
};

/* ===== M1-09 引导扇区签名 0xAA55（boot.asm 物理行 212-214） ===== */
window.CODE_DATA.boot["boot-signature"] = {
    srcFile: "src/boot/boot.asm",
    srcLines: [212, 214],
    code: `times 510-($ - $$) db 0   ; 填充 0 直到第 510 字节
total_memory_map_entries:
dw 0xAA55                  ; 引导签名（小端字节序为 0x55 0xAA）`
};
