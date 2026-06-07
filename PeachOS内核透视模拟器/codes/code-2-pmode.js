/**
 * 模块二 · 保护模式与 C 环境 —— 参考源码片段
 *
 * 所有片段摘自真实 PeachOS 源码（src/boot/boot.asm、src/kernel.asm、
 * src/linker.ld、Makefile），srcLines 为片段在真实文件中的物理行号区间。
 * 概念课（什么是保护模式 / 构建交叉编译器）无对应源码，srcFile/srcLines 置 null，
 * code 放示意性伪代码（顶部已注明「示意」）。
 *
 * 注意：模拟器里 codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」(第 1 行=1)，
 * 由于片段逐行摘录，相对行号 = 物理行号 - srcLines[0] + 1。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.pmode = window.CODE_DATA.pmode || {};

/* M2-01 什么是保护模式 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.pmode["what-is-pmode"] = {
    srcFile: null,
    srcLines: null,
    code: `; ===== 示意：保护模式核心特性（非真实源码）=====
; 实模式：20 位地址线，最多寻址 1MB，无内存保护
; 保护模式：32 位地址线，可寻址 4GB

; 1) 4GB 线性地址空间
max_address = 0xFFFFFFFF         ; 2^32 - 1 = 4GB

; 2) 特权级 Ring0~Ring3（CPL 写在段选择子低 2 位）
Ring0 = 内核态                    ; 最高权限，可执行特权指令(lgdt/mov cr0)
Ring3 = 用户态                    ; 受限，越权访问触发 #GP 异常

; 3) 段靠 GDT 描述（基址/限长/访问权限）
segment = GDT[selector >> 3]      ; 选择子高 13 位作 GDT 索引
; 4) 进入条件：加载 GDT → 置 CR0.PE → 远跳刷新流水线`
};

/* M2-02 切换到保护模式 —— src/boot/boot.asm 切换三步曲 + GDT（物理行 78-114） */
window.CODE_DATA.pmode["switch-pmode"] = {
    srcFile: "src/boot/boot.asm",
    srcLines: [78, 114],
    code: `.load_protected:
    cli                          ; 关中断，切换期间不能被打断
    lgdt[gdt_descriptor]         ; 加载 GDT（基址+限长）到 GDTR
    mov eax, cr0
    or eax, 0x1                  ; 置 CR0 最低位 PE = 1
    mov cr0, eax                 ; 正式进入保护模式
    jmp CODE_SEG:load32          ; 远跳刷新 CS / 流水线，进入 32 位代码段

; GDT
gdt_start:
gdt_null:
    dd 0x0
    dd 0x0

; offset 0x8
gdt_code:     ; CS SHOULD POINT TO THIS
    dw 0xffff ; Segment limit first 0-15 bits
    dw 0      ; Base first 0-15 bits
    db 0      ; Base 16-23 bits
    db 0x9a   ; Access byte
    db 11001111b ; High 4 bit flags and the low 4 bit flags
    db 0        ; Base 24-31 bits

; offset 0x10
gdt_data:      ; DS, SS, ES, FS, GS
    dw 0xffff ; Segment limit first 0-15 bits
    dw 0      ; Base first 0-15 bits
    db 0      ; Base 16-23 bits
    db 0x92   ; Access byte
    db 11001111b ; High 4 bit flags and the low 4 bit flags
    db 0        ; Base 24-31 bits

gdt_end:

gdt_descriptor:
    dw gdt_end - gdt_start-1      ; GDT 限长(字节数-1)
    dd gdt_start                  ; GDT 基址`
};

/* M2-03 重构项目结构 —— Makefile 关键编译/链接规则（物理行 45-56） */
window.CODE_DATA.pmode["restructure-project"] = {
    srcFile: "Makefile",
    srcLines: [45, 56],
    code: `./bin/kernel.bin: $(FILES)
	i686-elf-ld -g -relocatable $(FILES) -o ./build/kernelfull.o
	i686-elf-gcc $(FLAGS) -T ./src/linker.ld -o ./bin/kernel.bin -ffreestanding -O0 -nostdlib ./build/kernelfull.o

./bin/boot.bin: ./src/boot/boot.asm
	nasm -f bin ./src/boot/boot.asm -o ./bin/boot.bin

./build/kernel.asm.o: ./src/kernel.asm
	nasm -f elf -g ./src/kernel.asm -o ./build/kernel.asm.o

./build/kernel.o: ./src/kernel.c
	i686-elf-gcc $(INCLUDES) $(FLAGS) -std=gnu99 -c ./src/kernel.c -o ./build/kernel.o`
};

/* M2-04 启用 A20 地址线 —— src/boot/boot.asm 进入 32 位后开 A20（物理行 116-128） */
window.CODE_DATA.pmode["a20-line"] = {
    srcFile: "src/boot/boot.asm",
    srcLines: [116, 128],
    code: ` [BITS 32]
 load32:
    mov ax, DATA_SEG             ; 已在保护模式，用数据段选择子
    mov ds, ax
    mov es, ax
    mov fs, ax
    mov gs, ax
    mov ss, ax

    ; Enable the A20 line
    in al, 0x92                  ; 读系统控制端口 0x92
    or al, 2                     ; 置第 1 位(bit1) = 打开 A20
    out 0x92, al                 ; 写回端口，解锁 1MB 以上寻址`
};

/* M2-05 构建交叉编译器 —— 概念课，无源码，示意脚本 */
window.CODE_DATA.pmode["cross-compiler"] = {
    srcFile: null,
    srcLines: null,
    code: `# ===== 示意：构建 i686-elf 交叉编译器（非真实源码）=====
# 目标：产出运行于裸机(无宿主 OS)的 32 位 ELF 代码

# 1) 编译 binutils（汇编器 as / 链接器 ld），目标三元组 i686-elf
../binutils/configure --target=i686-elf --prefix=$PREFIX \\
    --with-sysroot --disable-nls --disable-werror
make && make install

# 2) 仅编译 GCC 的 C 编译器与 libgcc（不链接宿主 libc / 启动代码）
../gcc/configure --target=i686-elf --prefix=$PREFIX \\
    --disable-nls --enable-languages=c --without-headers
make all-gcc all-target-libgcc
make install-gcc install-target-libgcc

# 3) 用交叉编译器编译内核（freestanding，无标准库）
i686-elf-gcc -ffreestanding -nostdlib -c kernel.c -o kernel.o`
};

/* M2-06 加载 32 位内核 —— src/boot/boot.asm 读盘到 0x100000 并跳转（物理行 130-137） */
window.CODE_DATA.pmode["load-32-kernel"] = {
    srcFile: "src/boot/boot.asm",
    srcLines: [130, 137],
    code: `    ; For the loading...
    mov eax, 1                   ; 起始 LBA = 1（boot 扇区之后）
    mov ecx, 100                 ; 要读取的扇区数
    mov edi, 0x0100000           ; 目标内存地址 = 1MB(0x100000)


    call ata_lba_read            ; 调用 ATA 驱动把内核读进内存
    jmp CODE_SEG:0x0100000       ; 远跳到 1MB 处开始执行内核`
};

/* M2-07 清理目标文件 —— Makefile clean 规则（物理行 156-166） */
window.CODE_DATA.pmode["clean-object-files"] = {
    srcFile: "Makefile",
    srcLines: [156, 166],
    code: `user_programs_clean:
	cd ./programs/stdlib && $(MAKE) clean
	cd ./programs/blank && $(MAKE) clean
	cd ./programs/shell && $(MAKE) clean

clean: user_programs_clean
	rm -rf ./bin/boot.bin
	rm -rf ./bin/kernel.bin
	rm -rf ./bin/os.bin
	rm -rf \${FILES}
	rm -rf ./build/kernelfull.o`
};

/* M2-08 处理对齐问题 —— src/linker.ld 段布局与 4KB 对齐（物理行 32-62） */
window.CODE_DATA.pmode["alignment-issues"] = {
    srcFile: "src/linker.ld",
    srcLines: [32, 62],
    code: `ENTRY(_start)
OUTPUT_FORMAT(binary)
SECTIONS
{
    . = 1M;                  /* 内核装载基址 = 1MB */
    .text : ALIGN(4096)      /* 代码段，4KB 对齐，必须在最前 */
    {
        *(.text)
    }

    .asm : ALIGN(4096)       /* 汇编入口段，紧随其后 */
    {
        *(.asm)
    }

    .rodata : ALIGN(4096)
    {
        *(.rodata)
    }

    .data : ALIGN(4096)
    {
        *(.data)
    }

    .bss : ALIGN(4096)
    {
        *(COMMON)
        *(.bss)
    }
}`
};

/* M2-09 保护模式下运行 C 代码 —— src/kernel.asm 汇编入口 call kernel_main（物理行 30-66） */
window.CODE_DATA.pmode["c-in-pmode"] = {
    srcFile: "src/kernel.asm",
    srcLines: [30, 66],
    code: `[BITS 32]

global _start
global kernel_registers
extern kernel_main               ; 声明 C 函数 kernel_main

CODE_SEG equ 0x08
DATA_SEG equ 0x10

_start:
    mov ax, DATA_SEG             ; 用 GDT 数据段选择子初始化段寄存器
    mov ds, ax
    mov es, ax
    mov fs, ax
    mov gs, ax
    mov ss, ax
    mov ebp, 0x00200000          ; 设置栈底
    mov esp, ebp                 ; 栈顶 = 栈底（空栈）


    ; Remap the master PIC
    mov al, 00010001b
    out 0x20, al ; Tell master PIC

    mov al, 0x20 ; Interrupt 0x20 is where master ISR should start
    out 0x21, al

    mov al, 0x04 ; ICW3
    out 0x21, al

    mov al, 00000001b
    out 0x21, al
    ; End remap of the master PIC

    call kernel_main             ; 交棒：跳进 C 世界

    jmp $`
};
