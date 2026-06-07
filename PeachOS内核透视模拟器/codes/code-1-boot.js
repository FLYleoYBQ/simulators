/**
 * 源码透视数据 —— 模块一 · 引导与实模式（boot）
 *
 * 实现课片段摘自真实源码：H:\全栈\短线程内核32位\32位源码\PeachOS\src\boot\boot.asm
 *   该文件共 199 行，开头 1~28 行为 GPL 版权注释头，30 行起为正文。
 *   srcLines 为片段在该真实文件中的物理行号区间；概念课 srcFile/srcLines 均为 null。
 *
 * codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」（第 1 行 = 1），不是文件物理行号。
 */

window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.boot = window.CODE_DATA.boot || {};

/* ============ 概念课（示意伪代码，非真实源码） ============ */

window.CODE_DATA.boot["course-intro"] = {
    srcFile: null,
    srcLines: null,
    code: `; 示意：全课程主线（非真实源码）
phase boot    -> BIOS 把第 1 扇区读到 0x7C00
phase pmode   -> 切到 32 位保护模式，开 A20、装 GDT
phase kernel  -> call kernel_main，进入 C 世界
phase memory  -> 堆 + 分页，管理内存
phase fs      -> VFS + FAT16，读写文件
phase task    -> 进程/任务，降权到 Ring3 用户态`
};

window.CODE_DATA.boot["what-is-memory"] = {
    srcFile: null,
    srcLines: null,
    code: `; 示意：内存是按字节编址的线性数组（非真实源码）
RAM  : 可读写，断电即失     ; 程序/数据运行时驻留
ROM  : 只读，持久保存       ; 存放 BIOS 固件
addr 0x00000  -> byte
addr 0x00001  -> byte
addr 0x07C00  -> 引导扇区被载入处
addr 0xB8000  -> 显存(文本模式)
; 每个地址对应 1 字节，线性递增`
};

window.CODE_DATA.boot["boot-process"] = {
    srcFile: null,
    srcLines: null,
    code: `; 示意：BIOS 启动流程（非真实源码）
power_on:          ; 上电
    bios_post      ; 自检 POST
    read_sector    ; 读磁盘第 1 个扇区 512B
    load 0x7C00    ; 拷到物理地址 0x7C00
    check 0xAA55   ; 校验引导签名
    jmp 0x7C00     ; 移交控制权给引导代码`
};

window.CODE_DATA.boot["install-tools"] = {
    srcFile: null,
    srcLines: null,
    code: `# 示意：实模式开发工具链（非真实源码）
nasm -f bin boot.asm -o boot.bin    # 汇编成纯二进制
qemu-system-x86_64 -hda boot.bin    # 把二进制当磁盘启动
# NASM : 把 .asm 翻成机器码（-f bin 不带任何头）
# QEMU : 模拟一台 x86 机器，直接从磁盘引导`
};

window.CODE_DATA.boot["real-mode"] = {
    srcFile: null,
    srcLines: null,
    code: `; 示意：开机即处于 16 位实模式（非真实源码）
BITS 16              ; CPU 默认执行 16 位指令
; 地址 = 段 << 4 + 偏移，仅 20 根地址线 -> 1MB
mov ah, 0x0e         ; 可直接调用 BIOS 中断服务
int 0x10             ; 无内存保护、无特权级
; 局限：寻址仅 1MB、无保护 -> 需切到保护模式`
};

window.CODE_DATA.boot["segmentation"] = {
    srcFile: null,
    srcLines: null,
    code: `; 示意：实模式分段寻址（非真实源码）
; 物理地址 = 段寄存器 << 4 ( ×16 ) + 偏移
mov ax, 0x07C0
mov ds, ax           ; DS 段基 = 0x07C0
mov si, 0x0000       ; 偏移 = 0x0000
; 物理 = 0x07C0 * 16 + 0 = 0x7C00
; 分工：CS:IP 取指令 / DS:SI 取数据 / SS:SP 栈`
};

window.CODE_DATA.boot["write-usb"] = {
    srcFile: null,
    srcLines: null,
    code: `# 示意：把引导二进制写进 U 盘原始扇区（非真实源码）
dd if=boot.bin of=/dev/sdX bs=512 count=1
# if : 输入 = 编译好的 512B 引导扇区
# of : 输出 = U 盘块设备（写入物理扇区 0）
# 写完后 U 盘第 0 扇区即成为可引导介质`
};

window.CODE_DATA.boot["booting-bootloader"] = {
    srcFile: null,
    srcLines: null,
    code: `; 示意：端到端启动验证（非真实源码）
1) 插入启动盘 / 指定 qemu -hda boot.bin
2) BIOS 读第 1 扇区 512B 到 0x7C00
3) 检测末尾 2 字节是否等于 0xAA55
4) 是 -> 跳 0x7C00 执行我们的引导代码
5) 屏幕出现预期输出 = 验证通过`
};

window.CODE_DATA.boot["ivt"] = {
    srcFile: null,
    srcLines: null,
    code: `; 示意：实模式中断向量表 IVT（非真实源码）
; 位于物理地址 0x0000 起，最低 1KB
IVT[0]    = seg:off    ; int 0  -> 段:偏移(4 字节)
IVT[1]    = seg:off    ; int 1
IVT[0x10] = seg:off    ; int 0x10 显示服务
IVT[0x13] = seg:off    ; int 0x13 磁盘服务
IVT[255]  = seg:off    ; 共 256 项 × 4 字节 = 1KB
; int n -> CPU 取 IVT[n] 的段:偏移跳过去`
};

window.CODE_DATA.boot["own-interrupts-real"] = {
    srcFile: null,
    srcLines: null,
    code: `; 示意：实模式挂接自定义中断（非真实源码）
cli                           ; 关中断，保护改表过程
mov word [0x80*4], my_isr     ; 偏移写入 IVT 第 0x80 项
mov word [0x80*4+2], 0x0000   ; 段写入 IVT 第 0x80 项
sti                           ; 开中断
int 0x80                      ; 触发 -> 跳到 my_isr
my_isr:
    iret                      ; 处理完用 iret 返回`
};

window.CODE_DATA.boot["disk-access"] = {
    srcFile: null,
    srcLines: null,
    code: `; 示意：磁盘访问原理（非真实源码）
; 扇区 = 磁盘最小读写单位 = 512 字节
mov ah, 0x02      ; int 0x13 功能 02 = 读扇区
mov al, 1         ; 读取的扇区数 = 1
mov ch, 0         ; CHS：柱面/磁头(dh)/扇区(cl)
int 0x13          ; BIOS 磁盘服务（也支持 LBA）
; 数据被读入 ES:BX 指向的缓冲区`
};

/* ============ 实现课（摘自真实 boot.asm，srcLines 为物理行号） ============ */

// 物理行 30~37：引导扇区骨架（ORG 定位 + 16 位 + 跳过 BPB）
window.CODE_DATA.boot["hello-bootloader"] = {
    srcFile: "src/boot/boot.asm",
    srcLines: [30, 37],
    code: `ORG 0x7c00
BITS 16

CODE_SEG equ gdt_code - gdt_start
DATA_SEG equ gdt_data - gdt_start

jmp short start
nop`
};

// 物理行 39~60：FAT16 BPB 头（BIOS Parameter Block + 扩展 BPB）
window.CODE_DATA.boot["improve-bootloader"] = {
    srcFile: "src/boot/boot.asm",
    srcLines: [39, 60],
    code: `; FAT16 Header
OEMIdentifier           db 'PEACHOS '
BytesPerSector          dw 0x200
SectorsPerCluster       db 0x80
ReservedSectors         dw 200
FATCopies               db 0x02
RootDirEntries          dw 0x40
NumSectors              dw 0x00
MediaType               db 0xF8
SectorsPerFat           dw 0x100
SectorsPerTrack         dw 0x20
NumberOfHeads           dw 0x40
HiddenSectors           dd 0x00
SectorsBig              dd 0x773594

; Extended BPB (Dos 4.0)
DriveNumber             db 0x80
WinNTBit                db 0x00
Signature               db 0x29
VolumeID                dd 0xD105
VolumeIDString          db 'PEACHOS BOO'
SystemIDString          db 'FAT16   '`
};

// 物理行 36~40：真机要求开头是 jmp short start + nop，跳过其后的 BPB
window.CODE_DATA.boot["prepare-real-hardware"] = {
    srcFile: "src/boot/boot.asm",
    srcLines: [36, 40],
    code: `jmp short start
nop

; FAT16 Header
OEMIdentifier           db 'PEACHOS '`
};

// 物理行 139~196：ata_lba_read —— 实模式后用 ATA/LBA 把内核从后续扇区读入内存
window.CODE_DATA.boot["reading-disk"] = {
    srcFile: "src/boot/boot.asm",
    srcLines: [139, 196],
    code: `ata_lba_read:
    mov ebx, eax, ; Backup the LBA
    ; Send the highest 8 bits of the lba to hard disk controller
    shr eax, 24
    or eax, 0xE0 ; Select the  master drive
    mov dx, 0x1F6
    out dx, al
    ; Finished sending the highest 8 bits of the lba

    ; Send the total sectors to read
    mov eax, ecx
    mov dx, 0x1F2
    out dx, al
    ; Finished sending the total sectors to read

    ; Send more bits of the LBA
    mov eax, ebx ; Restore the backup LBA
    mov dx, 0x1F3
    out dx, al
    ; Finished sending more bits of the LBA

    ; Send more bits of the LBA
    mov dx, 0x1F4
    mov eax, ebx ; Restore the backup LBA
    shr eax, 8
    out dx, al
    ; Finished sending more bits of the LBA

    ; Send upper 16 bits of the LBA
    mov dx, 0x1F5
    mov eax, ebx ; Restore the backup LBA
    shr eax, 16
    out dx, al
    ; Finished sending upper 16 bits of the LBA

    mov dx, 0x1f7
    mov al, 0x20
    out dx, al

    ; Read all sectors into memory
.next_sector:
    push ecx

; Checking if we need to read
.try_again:
    mov dx, 0x1f7
    in al, dx
    test al, 8
    jz .try_again

; We need to read 256 words at a time
    mov ecx, 256
    mov dx, 0x1F0
    rep insw
    pop ecx
    loop .next_sector
    ; End of reading sectors into memory
    ret`
};
