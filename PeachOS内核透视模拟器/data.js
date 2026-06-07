/**
 * 数据配置 - 《手搓 OS 内核源码透视模拟器》（PeachOS 32 位）
 *
 * 课程来源：Daniel McCarthy《Developing a Multithreaded Kernel From Scratch》
 *   字幕目录 H:\全栈\短线程内核32位\01~07，共 137 节，逐节覆盖。
 * 源码透视对象：H:\全栈\短线程内核32位\32位源码\PeachOS\src
 *
 * 字段约定（在框架标准字段 num/name/level/concept/scenario/simulate/prereq/prereqSims 之外）：
 *   srcFile : 该知识点对应的真实源码相对路径（如 "src/memory/heap/heap.c"）；概念课为 null。
 *   srcLines: 对应源码的真实物理行号区间 [起,止]（含版权头偏移）；概念课为 null。
 *             面板用相对行号渲染，srcLines 仅用于顶部「📂 路径 · 第 N-M 行」定位标签。
 *
 * 维护说明：
 *   - simulate 必须与某个 Simulators.xxx 函数名一致（在 simulators-N-*.js 中实现）。
 *   - prereqSims 引用的概念必须在 minisim.js 中真实实现并在 PREREQ_SIM_LABELS 登记。
 *   - 标注 srcLines:[0,0] 的为「待精读」占位，将在实现该模块那一轮打开真实源码精确化。
 */

const KNOWLEDGE_DATA = {

    // ============ 模块一 · 引导与实模式（01 引言 + 02 内存与启动 + 03 实模式引导）============
    boot: {
        title: "🥾 模块一 · 引导与实模式",
        topics: {
            "course-intro": { num: "M1-01", name: "课程导览", level: "basic", concept: "从零手写一个 32 位多任务内核：引导→保护模式→内存→文件系统→任务→用户态。", scenario: "建立全局认知地图。", simulate: "courseIntro", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。全课程起点，先建立「裸机上电→BIOS→引导扇区→内核→用户程序」这条主线，后面每一块代码都挂在这条线上。", prereqSims: ["bootProcess"] },
            "what-is-memory": { num: "M1-02", name: "什么是内存", level: "basic", concept: "RAM 可读写、断电即失；ROM 只读、持久保存 BIOS；内存以线性地址按字节寻址。", scenario: "理解一切存储的物理基础。", simulate: "whatIsMemory", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。先分清 RAM 与 ROM、理解内存是线性编址的字节数组，后面段:偏移寻址、显存 0xB8000、堆分配才有物理依托。", prereqSims: ["memoryLayout"] },
            "boot-process": { num: "M1-03", name: "启动流程", level: "basic", concept: "上电→BIOS 自检→读磁盘第一个扇区(512B)到 0x7C00→检查 0xAA55→跳转执行。", scenario: "理解引导扇区从何而来。", simulate: "bootProcessTopic", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解 BIOS 把引导扇区加载到 0x7C00 并校验 0xAA55，是看懂 boot.asm 为什么 ORG 0x7C00、结尾为什么要 dw 0xAA55 的前提。", prereqSims: ["bootProcess", "biosService"] },
            "install-tools": { num: "M1-04", name: "搭建实模式开发环境", level: "basic", concept: "安装 NASM 汇编器与 QEMU 模拟器，用 nasm -f bin 直接产出可引导的二进制。", scenario: "准备工具链。", simulate: "installTools", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。了解 NASM（汇编器）与 QEMU（模拟器）的角色，知道 nasm -f bin 产出纯二进制、QEMU 直接当磁盘启动，后面才能动手编译引导程序。", prereqSims: ["asmInstr"] },
            "hello-bootloader": { num: "M1-05", name: "Hello World 引导程序", level: "basic", concept: "用 BIOS 中断 0x10 在实模式打印字符，ORG 0x7C00 定位，填充到 510 字节加 0xAA55。", scenario: "第一个能跑的引导扇区。", simulate: "helloBootloader", srcFile: "src/boot/boot.asm", srcLines: [33, 47], prereq: "需先理解「启动流程」。本节写出第一个 512 字节引导扇区，用 BIOS int 0x10 打字、用 times 填充、用 0xAA55 收尾，是所有后续引导代码的骨架。", prereqSims: ["bootProcess", "biosService", "asmInstr"] },
            "real-mode": { num: "M1-06", name: "理解实模式", level: "basic", concept: "开机即处于 16 位实模式：可寻址 1MB、无内存保护、可直接调用 BIOS 中断。", scenario: "理解 CPU 的初始状态。", simulate: "realMode", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解实模式只有 20 位地址线(1MB)、无特权保护、能直接用 BIOS，是后面切换到保护模式「为什么要切、切了得到什么」的对照基础。", prereqSims: ["realModeAddr", "cpuRegisters"] },
            "segmentation": { num: "M1-07", name: "实模式分段内存模型", level: "intermediate", concept: "物理地址 = 段寄存器 ×16 + 偏移；CS:IP、DS:SI、SS:SP 各司其职。", scenario: "实模式寻址。", simulate: "segmentationRealMode", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。掌握「段×16+偏移」的实模式寻址公式，理解 CS/DS/SS 的分工，才能看懂 boot.asm 里设置各段寄存器的那几行。", prereqSims: ["segmentRegisters", "realModeAddr"] },
            "improve-bootloader": { num: "M1-08", name: "改进引导程序与 FAT16 头", level: "intermediate", concept: "加入 BPB(BIOS Parameter Block) FAT16 头、跳过保留区，让 BIOS 认为这是合法 FAT 盘。", scenario: "兼容真实硬件。", simulate: "improveBootloader", srcFile: "src/boot/boot.asm", srcLines: [40, 66], prereq: "需先写过「Hello World 引导程序」。本节在扇区开头铺一段 FAT16 BPB 头（OEM 标识、每扇区字节数、FAT 份数等），让真实 BIOS/U盘把它当成合法磁盘，是上真机的前提。", prereqSims: ["bootProcess", "fatTable"] },
            "prepare-real-hardware": { num: "M1-09", name: "准备在真机引导", level: "basic", concept: "真实 BIOS 对引导扇区更挑剔：需正确的 jmp short、nop、BPB 与签名。", scenario: "从模拟器到真机。", simulate: "prepareRealHardware", srcFile: "src/boot/boot.asm", srcLines: [37, 39], prereq: "需先完成「改进引导程序与 FAT16 头」。理解真机 BIOS 要求开头是 jmp short start + nop 才能跳过 BPB，这是兼容真实硬件的细节。", prereqSims: ["bootProcess"] },
            "write-usb": { num: "M1-10", name: "写入 U 盘", level: "basic", concept: "用 dd 把引导二进制写到 U 盘原始扇区，使其成为可引导介质。", scenario: "制作启动盘。", simulate: "writeUsb", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。了解用 dd 把 boot.bin 直接写进 U 盘的物理扇区 0，理解「引导扇区就是磁盘第一个 512 字节」的实际含义。", prereqSims: ["sectorCluster", "bootProcess"] },
            "booting-bootloader": { num: "M1-11", name: "引导启动验证", level: "basic", concept: "在真机或 QEMU 上启动，验证 0xAA55 被识别、代码在 0x7C00 执行。", scenario: "端到端验证。", simulate: "bootingBootloader", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。把前面几节串起来实测启动，确认 BIOS 真的把控制权交给了 0x7C00 处的代码。", prereqSims: ["bootProcess"] },
            "ivt": { num: "M1-12", name: "中断向量表(IVT)详解", level: "intermediate", concept: "实模式下内存最低 1KB 是 IVT：256 个 4 字节(段:偏移)入口，int n 跳到第 n 项。", scenario: "理解实模式中断。", simulate: "ivtTopic", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解实模式 IVT 在物理地址 0 处、每项 4 字节存段:偏移，是后面保护模式 IDT 的前身，也是 int 0x10/0x13 能工作的原理。", prereqSims: ["ivtMini", "segmentRegisters"] },
            "own-interrupts-real": { num: "M1-13", name: "实模式自定义中断", level: "intermediate", concept: "直接改写 IVT 某一项指向自己的处理程序，再用 int 触发。", scenario: "挂接自定义中断。", simulate: "ownInterruptsReal", srcFile: null, srcLines: null, prereq: "需先理解「中断向量表(IVT)详解」。本节把 IVT 某项改写成自己的 handler 地址，再 int 调用它，亲手验证中断分发机制。", prereqSims: ["ivtMini", "isrFrame"] },
            "disk-access": { num: "M1-14", name: "磁盘访问原理", level: "intermediate", concept: "BIOS int 0x13 按 CHS/LBA 读扇区；扇区是磁盘最小读写单位(512B)。", scenario: "理解磁盘 I/O。", simulate: "diskAccessTopic", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解磁盘以 512 字节扇区为单位、用 int 0x13 读取，为下一节「从硬盘读取」和后面 32 位 ATA 驱动打基础。", prereqSims: ["sectorCluster", "ataLba"] },
            "reading-disk": { num: "M1-15", name: "从硬盘读取(实模式)", level: "intermediate", concept: "用 BIOS int 0x13 把更多扇区读入内存，突破 512 字节限制装载内核。", scenario: "加载第二阶段。", simulate: "readingDisk", srcFile: "src/boot/boot.asm", srcLines: [120, 171], prereq: "需先懂「磁盘访问原理」。引导扇区只有 512 字节，必须再用磁盘读取把真正的内核从后续扇区搬进内存，本节是「引导加载器」的核心动作。", prereqSims: ["ataLba", "sectorCluster"] }
        }
    },

    // ============ 模块二 · 保护模式与 C 环境（04.001-009）============
    pmode: {
        title: "🛡️ 模块二 · 保护模式与 C 环境",
        topics: {
            "what-is-pmode": { num: "M2-01", name: "什么是保护模式", level: "intermediate", concept: "32 位保护模式：4GB 寻址、特权级(Ring0-3)、内存保护、靠 GDT 描述段。", scenario: "现代内核运行模式。", simulate: "whatIsPmode", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解保护模式带来的 4GB 寻址、特权级与内存保护，是整个 32 位内核的运行前提，也解释了为何要费力从实模式切换过去。", prereqSims: ["protectedMode", "privilegeRing"] },
            "switch-pmode": { num: "M2-02", name: "切换到保护模式", level: "advanced", concept: "加载 GDT→置 CR0 的 PE 位→远跳刷新 CS，进入 32 位代码段。", scenario: "模式切换关键步骤。", simulate: "switchPmode", srcFile: "src/boot/boot.asm", srcLines: [88, 118], prereq: "需先理解「什么是保护模式」和实模式 GDT 概念。本节是切换三步曲：lgdt 加载 GDT、置 cr0 最低位、jmp CODE_SEG:load32 刷新流水线，亲手把 CPU 推进 32 位世界。", prereqSims: ["gdtMini", "controlRegisters", "segmentSelector"] },
            "restructure-project": { num: "M2-03", name: "重构项目结构", level: "basic", concept: "拆出 boot.asm 与 kernel，用 Makefile 分别编译再链接，目录按子系统划分。", scenario: "工程化组织。", simulate: "restructureProject", srcFile: "Makefile", srcLines: [0, 0], prereq: "本节偏工程组织。了解把引导器和内核拆成独立编译单元、用 Makefile/链接脚本组织，是后面几十个 .c/.asm 文件能协作的基础。", prereqSims: ["linkerScript"] },
            "a20-line": { num: "M2-04", name: "启用 A20 地址线", level: "intermediate", concept: "历史遗留：A20 默认关闭会让地址在 1MB 处回绕；通过端口 0x92 置位打开。", scenario: "解锁 1MB 以上内存。", simulate: "a20Line", srcFile: "src/boot/boot.asm", srcLines: [120, 124], prereq: "需先进入保护模式。A20 是 8086 兼容遗留问题，不打开它地址会在 1MB 回绕，本节用 in/out 操作端口 0x92 的第 2 位将其启用。", prereqSims: ["a20Line", "portIO"] },
            "cross-compiler": { num: "M2-05", name: "构建交叉编译器", level: "intermediate", concept: "用 i686-elf-gcc 交叉工具链产出不依赖宿主 OS 的裸机代码。", scenario: "用 C 写内核。", simulate: "crossCompiler", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解为何要自建 i686-elf 交叉编译器（宿主 gcc 会链接宿主 libc/启动代码，不能用于裸机），这是从汇编过渡到用 C 写内核的工具前提。", prereqSims: ["crossCompile"] },
            "load-32-kernel": { num: "M2-06", name: "加载 32 位内核与调试符号", level: "advanced", concept: "保护模式下用 ATA 驱动把内核读到 0x100000，保留调试符号便于 gdb。", scenario: "装载并调试内核。", simulate: "load32Kernel", srcFile: "src/boot/boot.asm", srcLines: [126, 135], prereq: "需先掌握「切换到保护模式」与「从硬盘读取」。本节在 32 位下用 ata_lba_read 把内核搬到 1MB 处(0x100000)再跳过去执行，并讲如何保留调试符号。", prereqSims: ["ataLba", "memoryLayout"] },
            "clean-object-files": { num: "M2-07", name: "清理目标文件", level: "basic", concept: "Makefile 的 clean 规则与 build 目录管理，避免陈旧 .o 干扰链接。", scenario: "构建卫生。", simulate: "cleanObjectFiles", srcFile: "Makefile", srcLines: [0, 0], prereq: "本节偏工程组织。了解 build/ 目录与 make clean 的意义，避免旧目标文件污染链接结果。", prereqSims: ["linkerScript"] },
            "alignment-issues": { num: "M2-08", name: "处理对齐问题", level: "advanced", concept: "内核入口必须对齐，asm 入口与 C 代码段顺序需经链接脚本精确安排。", scenario: "链接布局。", simulate: "alignmentIssues", srcFile: "src/linker.ld", srcLines: [0, 0], prereq: "需先了解「加载 32 位内核」。本节用链接脚本控制各段对齐与顺序，确保汇编入口在最前、C 代码紧随，解决跳进内核后跑飞的对齐问题。", prereqSims: ["linkerScript", "memoryLayout"] },
            "c-in-pmode": { num: "M2-09", name: "保护模式下运行 C 代码", level: "advanced", concept: "汇编入口设置好段寄存器与栈后 call kernel_main，正式进入 C 世界。", scenario: "asm 交棒给 C。", simulate: "cInPmode", srcFile: "src/kernel.asm", srcLines: [0, 0], prereq: "需先完成「构建交叉编译器」与「处理对齐问题」。本节由 kernel.asm 准备好数据段和栈，再 call C 的 kernel_main，完成从汇编到 C 的交接，后面就能用 C 写内核了。", prereqSims: ["callConvention", "segmentSelector"] }
        }
    },

    // ============ 模块三 · 文本显示与中断（04.010-016, 019）============
    screen: {
        title: "🖥️ 模块三 · 文本显示与中断",
        topics: {
            "text-mode": { num: "M3-01", name: "文本模式详解", level: "basic", concept: "VGA 文本模式：显存 0xB8000 起，每字符 2 字节(ASCII + 颜色属性)，80×25。", scenario: "向屏幕输出的原理。", simulate: "textMode", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解文本模式显存 0xB8000、每个字符占两字节(字符+颜色)，是下一节直接写屏幕的物理基础。", prereqSims: ["textVideoMem", "memoryLayout"] },
            "write-screen": { num: "M3-02", name: "写屏幕 Hello World", level: "basic", concept: "把 (颜色<<8)|字符 写入显存对应偏移即可显示；维护行列光标。", scenario: "内核第一行输出。", simulate: "writeScreen", srcFile: "src/kernel.c", srcLines: [54, 120], prereq: "需先理解「文本模式详解」。本节用 C 把字符按 (颜色<<8|字符) 写进 0xB8000 偏移，并维护 terminal_row/col 光标，是内核能「说话」的第一步。", prereqSims: ["textVideoMem", "byteOrder"] },
            "idt-explained": { num: "M3-03", name: "中断描述符表(IDT)详解", level: "intermediate", concept: "保护模式用 IDT 替代 IVT：每项 8 字节，含偏移、段选择子、类型与特权级。", scenario: "保护模式中断机制。", simulate: "idtExplained", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解保护模式 IDT 每项 8 字节(含偏移高低位、段选择子、属性)，是实模式 IVT 的升级版，为下一节实现 IDT 做铺垫。", prereqSims: ["idtMini", "segmentSelector", "privilegeRing"] },
            "implement-idt": { num: "M3-04", name: "实现 IDT", level: "advanced", concept: "填充 idt_desc 数组、设置每个门的偏移与属性、用 lidt 加载 IDT 寄存器。", scenario: "让 CPU 知道中断去哪。", simulate: "implementIdt", srcFile: "src/idt/idt.c", srcLines: [0, 0], prereq: "需先理解「IDT 详解」与段选择子。本节用 idt_set 填充各中断门、idt_init 用 lidt 装载 IDT，让 CPU 收到中断时能找到对应处理程序。", prereqSims: ["idtMini", "isrFrame"] },
            "in-out-functions": { num: "M3-05", name: "实现 in/out 端口函数", level: "intermediate", concept: "用汇编封装 in/out 指令读写硬件端口，C 通过 insb/outb 与设备通信。", scenario: "硬件 I/O 基础。", simulate: "inOutFunctions", srcFile: "src/io/io.asm", srcLines: [30, 65], prereq: "需先理解端口 I/O 概念。本节把 x86 的 in/out 指令封装成 insb/insw/outb/outw 供 C 调用，是后面 PIC、ATA 磁盘、键盘等所有设备驱动的通信底座。", prereqSims: ["portIO", "callConvention"] },
            "pic-explained": { num: "M3-06", name: "可编程中断控制器(PIC)详解", level: "intermediate", concept: "8259 PIC 把硬件 IRQ 汇集成中断号；需重映射避免与 CPU 异常冲突。", scenario: "硬件中断管理。", simulate: "picExplained", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解 PIC 把键盘/时钟等 IRQ 路由到 CPU、且默认中断号会和 CPU 异常冲突所以要重映射，是下一节实现 PIC 的原理。", prereqSims: ["picIrq", "idtMini"] },
            "pic-implementation": { num: "M3-07", name: "PIC 实现", level: "advanced", concept: "向 0x20/0xA0 发 ICW 重映射主从 PIC，处理完中断须发 EOI(0x20)。", scenario: "驱动可编程中断控制器。", simulate: "picImplementation", srcFile: "src/idt/idt.c", srcLines: [0, 0], prereq: "需先理解「PIC 详解」与 in/out 端口函数。本节向 PIC 命令端口写初始化字(ICW)完成重映射，并在中断处理末尾发 EOI 通知 PIC 可继续，是硬件中断能持续工作的关键。", prereqSims: ["picIrq", "portIO"] },
            "enable-interrupts": { num: "M3-08", name: "实现开中断函数", level: "intermediate", concept: "用 sti/cli 汇编封装 enable/disable interrupts，控制 CPU 是否响应可屏蔽中断。", scenario: "中断使能开关。", simulate: "enableInterrupts", srcFile: "src/idt/idt.asm", srcLines: [0, 0], prereq: "需先实现 IDT 与 PIC。本节封装 sti(开)/cli(关)中断指令，内核初始化完成后开中断、临界区前关中断，是中断安全的基本控制手段。", prereqSims: ["isrFrame", "asmInstr"] }
        }
    },

    // ============ 模块四 · 内存管理（04.017-018, 020-022）============
    memory: {
        title: "🧠 模块四 · 内存管理",
        topics: {
            "heap-explained": { num: "M4-01", name: "理解堆与内存分配", level: "intermediate", concept: "堆是一大块可动态切分的内存；用位图(entry table)记录每个块的占用状态。", scenario: "动态内存原理。", simulate: "heapExplained", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解内核堆是一整块内存配一张「块占用表」按需切分，是下一节实现 heap.c 的设计思想，也解释 malloc/free 到底在管什么。", prereqSims: ["heapAlloc", "memoryLayout"] },
            "implement-heap": { num: "M4-02", name: "实现内核堆", level: "advanced", concept: "用块表标记 TAKEN/FREE、按 4096 字节对齐，malloc 找连续空闲块、free 归还。", scenario: "kmalloc/kfree 实现。", simulate: "implementHeap", srcFile: "src/memory/heap/heap.c", srcLines: [0, 0], prereq: "需先理解「理解堆与内存分配」。本节用 entry table 标记每块 TAKEN/FREE/FIRST/HAS_N，heap_malloc 找连续空闲块返回地址、heap_free 清表归还，是内核动态内存的真正实现。", prereqSims: ["heapAlloc", "bitmap"] },
            "paging-explained": { num: "M4-03", name: "理解分页", level: "advanced", concept: "分页把虚拟地址经页目录/页表映射到物理页(4KB)，实现隔离与虚拟内存。", scenario: "虚拟内存原理。", simulate: "pagingExplained", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解 32 位分页：虚拟地址拆成「页目录索引+页表索引+页内偏移」，经两级表映射到物理页，是进程隔离和后面 task 各自地址空间的核心机制。", prereqSims: ["pagingMini", "virtualAddr", "pageTableMini"] },
            "implement-paging": { num: "M4-04", name: "实现分页", level: "advanced", concept: "构建 1024 项页目录、每个页表 1024 项，置 CR3、开 CR0 的 PG 位启用分页。", scenario: "建立页表并启用。", simulate: "implementPaging", srcFile: "src/memory/paging/paging.c", srcLines: [0, 0], prereq: "需先理解「理解分页」。本节用 paging_new_4gb 建立页目录与页表、paging_switch 写 CR3、再开 CR0 的 PG 位启用分页，让虚拟内存真正生效。", prereqSims: ["pageTableMini", "controlRegisters"] },
            "modify-page-table": { num: "M4-05", name: "修改页表", level: "advanced", concept: "提供按虚拟地址设置页表项的接口，改变某页指向的物理地址与权限位。", scenario: "动态映射内存。", simulate: "modifyPageTable", srcFile: "src/memory/paging/paging.c", srcLines: [0, 0], prereq: "需先实现分页。本节用 paging_set 按虚拟地址定位到页表项并写入新的物理地址与标志位，是后面给每个进程映射独立内存、ELF 加载映射页面的通用工具。", prereqSims: ["pageTableMini", "virtualAddr"] }
        }
    },

    // ============ 模块五 · 磁盘与文件系统（04.023-045）============
    fs: {
        title: "💾 模块五 · 磁盘与文件系统",
        topics: {
            "prepare-read-disk": { num: "M5-01", name: "准备从硬盘读取", level: "intermediate", concept: "在保护模式下规划磁盘驱动接口：按 LBA 读扇区到缓冲区。", scenario: "C 层磁盘驱动起步。", simulate: "prepareReadDisk", srcFile: "src/disk/disk.h", srcLines: [0, 0], prereq: "需先掌握模块二的端口 I/O。本节规划 C 语言磁盘驱动的接口（disk_read_block 等），从汇编的 ata_lba_read 过渡到结构化的磁盘子系统。", prereqSims: ["ataLba", "sectorCluster"] },
            "ata-read-c": { num: "M5-02", name: "用 ATA 控制器在 C 中读盘", level: "advanced", concept: "向 ATA 端口(0x1F0-0x1F7)写 LBA 与扇区数，轮询状态后用 insw 读 256 字×N。", scenario: "C 实现磁盘读取。", simulate: "ataReadC", srcFile: "src/disk/disk.c", srcLines: [0, 0], prereq: "需先「准备从硬盘读取」并掌握 in/out 端口。本节用 C 复刻汇编里的 ATA LBA 读盘流程：选盘、发 LBA、发命令、轮询 BSY/DRQ、insw 读数据，是文件系统的物理读层。", prereqSims: ["ataLba", "portIO"] },
            "improve-disk-driver": { num: "M5-03", name: "改进磁盘驱动", level: "intermediate", concept: "把磁盘抽象成 disk 结构体(类型/扇区大小/绑定的文件系统)，提供统一读接口。", scenario: "磁盘抽象层。", simulate: "improveDiskDriver", srcFile: "src/disk/disk.c", srcLines: [0, 0], prereq: "需先实现「用 ATA 在 C 中读盘」。本节把裸读盘封装成 struct disk(记录类型、扇区大小、所绑定文件系统)，并提供 disk_read_block 统一入口，为上层 VFS 解耦硬件。", prereqSims: ["diskStream", "ataLba"] },
            "what-is-filesystem": { num: "M5-04", name: "什么是文件系统", level: "basic", concept: "文件系统在扇区之上组织目录与文件，把字节流映射为有名字的可读写对象。", scenario: "理解文件抽象。", simulate: "whatIsFilesystem", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解文件系统是建在裸扇区之上的组织层(目录项+簇链)，把磁盘变成「有文件名的存储」，是后面 pparser、VFS、FAT16 的总纲。", prereqSims: ["fatTable", "sectorCluster"] },
            "path-parser": { num: "M5-05", name: "创建路径解析器", level: "intermediate", concept: "把 \"0:/bin/sh\" 拆成 驱动号 + 路径段链表，供 VFS 逐级定位。", scenario: "解析文件路径。", simulate: "pathParserTopic", srcFile: "src/fs/pparser.c", srcLines: [0, 0], prereq: "需先理解「什么是文件系统」。本节把形如 0:/folder/file.txt 的路径解析成「驱动号 + 路径段链表」，是 fopen 找到目标文件的第一步。", prereqSims: ["pathParser", "linkedNode"] },
            "disk-stream": { num: "M5-06", name: "创建磁盘流", level: "intermediate", concept: "在块设备之上提供按字节定位/读取的流接口，屏蔽扇区边界。", scenario: "字节级读取。", simulate: "diskStreamTopic", srcFile: "src/disk/streamer.c", srcLines: [0, 0], prereq: "需先「改进磁盘驱动」。磁盘只能按 512 字节扇区读，本节用 disk_stream 把它包装成「能从任意字节偏移读任意长度」的流，FAT 解析时按字节读结构体全靠它。", prereqSims: ["diskStream", "sectorCluster"] },
            "fat-explained": { num: "M5-07", name: "文件分配表(FAT)详解", level: "intermediate", concept: "FAT 是一张簇链表：每个表项指向文件的下一个簇，0xFFFF 表示结束。", scenario: "理解 FAT 文件系统。", simulate: "fatExplained", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解 FAT 用一张「簇→下一簇」的链表把分散的簇串成文件，是后面实现 FAT16 驱动解析目录与读文件的核心数据结构。", prereqSims: ["fatTable", "sectorCluster"] },
            "create-fat-fs": { num: "M5-08", name: "开始创建 FAT 文件系统", level: "advanced", concept: "定义 FAT16 头结构、private 数据、注册 fat16 文件系统到内核。", scenario: "FAT16 驱动骨架。", simulate: "createFatFs", srcFile: "src/fs/fat/fat16.c", srcLines: [0, 0], prereq: "需先理解「FAT 详解」与 VFS 概念。本节搭起 FAT16 驱动骨架：定义引导头/扩展头结构体、fat_private 私有数据，并实现 fat16_init 把驱动注册进 VFS。", prereqSims: ["fatTable", "vfsMini"] },
            "vfs-layer": { num: "M5-09", name: "理解虚拟文件系统(VFS)层", level: "intermediate", concept: "VFS 定义统一的 fopen/fread/fseek/fstat/fclose 接口，下接多种具体文件系统。", scenario: "文件系统抽象。", simulate: "vfsLayer", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解 VFS 用一套统一函数指针(resolve/open/read...)屏蔽底层是 FAT 还是别的格式，是「一个 fopen 调用任意文件系统」的关键设计。", prereqSims: ["vfsMini", "fileDescriptor"] },
            "vfs-core": { num: "M5-10", name: "实现 VFS 核心功能", level: "advanced", concept: "维护 filesystems[] 与 file_descriptors[]，fs_resolve 选择能识别该盘的驱动。", scenario: "VFS 注册与分发。", simulate: "vfsCore", srcFile: "src/fs/file.c", srcLines: [0, 0], prereq: "需先理解「VFS 层」。本节实现文件系统注册表、文件描述符表，以及 fs_resolve 遍历各驱动找出能识别该磁盘的那个，是 VFS 的中枢。", prereqSims: ["vfsMini", "fileDescriptor"] },
            "fat16-core": { num: "M5-11", name: "实现 FAT16 驱动核心", level: "advanced", concept: "实现 fat16_resolve 校验签名、读取引导扇区与根目录，确认这是 FAT16 盘。", scenario: "识别 FAT16 磁盘。", simulate: "fat16Core", srcFile: "src/fs/fat/fat16.c", srcLines: [0, 0], prereq: "需先「开始创建 FAT 文件系统」。本节实现 fat16_resolve：读引导扇区、校验是否 FAT16、初始化根目录与簇信息，VFS 正是靠它认领磁盘。", prereqSims: ["fatTable", "vfsMini"] },
            "fat16-structures": { num: "M5-12", name: "实现 FAT16 结构体", level: "advanced", concept: "定义目录项(fat_directory_item)、目录、fat_item、fat_file_descriptor 等结构。", scenario: "FAT16 数据建模。", simulate: "fat16Structures", srcFile: "src/fs/fat/fat16.c", srcLines: [0, 0], prereq: "需先「实现 FAT16 驱动核心」。本节定义 FAT16 的核心结构：32 字节目录项、目录、统一的 fat_item(文件或目录)，以及文件描述符，是后面解析与读取的载体。", prereqSims: ["fatTable", "structurePeach"] },
            "fat16-resolver": { num: "M5-13", name: "实现 FAT16 解析函数", level: "advanced", concept: "fat16_get_directory_entry 沿路径段在目录中查找匹配项，返回 fat_item。", scenario: "按路径定位文件。", simulate: "fat16Resolver", srcFile: "src/fs/fat/fat16.c", srcLines: [0, 0], prereq: "需先「实现 FAT16 结构体」与路径解析器。本节沿 pparser 给出的路径段逐级在目录里查名字、跟随簇链，最终把路径解析成具体的 fat_item，是 fopen 的查找内核。", prereqSims: ["fatTable", "pathParser"] },
            "vfs-fopen": { num: "M5-14", name: "实现 VFS fopen", level: "advanced", concept: "fopen 解析路径→选驱动→调具体 open→分配文件描述符返回。", scenario: "打开文件统一入口。", simulate: "vfsFopen", srcFile: "src/fs/file.c", srcLines: [0, 0], prereq: "需先实现 VFS 核心。本节实现统一 fopen：用 pparser 解析路径、用 fs_resolve 选驱动、调该驱动的 open、分配 file_descriptor 返回整数句柄，是用户读文件的总入口。", prereqSims: ["vfsMini", "fileDescriptor"] },
            "fat16-fopen": { num: "M5-15", name: "实现 FAT16 fopen", level: "advanced", concept: "fat16_open 解析路径得到 fat_item，封装成 descriptor 并记录读位置。", scenario: "FAT16 打开实现。", simulate: "fat16Fopen", srcFile: "src/fs/fat/fat16.c", srcLines: [0, 0], prereq: "需先「实现 VFS fopen」与 FAT16 解析函数。本节是 VFS fopen 委托给 FAT16 的具体实现：解析路径拿到 fat_item、建 fat_file_descriptor 记录起始位置，返回给 VFS。", prereqSims: ["fatTable", "fileDescriptor"] },
            "vfs-fread": { num: "M5-16", name: "实现 VFS fread", level: "advanced", concept: "fread 按描述符找到驱动，委托其 read 把 size×nmemb 字节拷入缓冲区。", scenario: "读文件统一入口。", simulate: "vfsFread", srcFile: "src/fs/file.c", srcLines: [0, 0], prereq: "需先实现 VFS fopen。本节实现统一 fread：由文件描述符找到对应文件系统，委托其 read 回调读取数据，是上层读文件内容的统一接口。", prereqSims: ["vfsMini", "fileDescriptor"] },
            "fat16-fread": { num: "M5-17", name: "实现 FAT16 fread", level: "advanced", concept: "沿簇链按 disk_stream 定位文件偏移，逐簇读取请求的字节数。", scenario: "FAT16 读取实现。", simulate: "fat16Fread", srcFile: "src/fs/fat/fat16.c", srcLines: [0, 0], prereq: "需先「实现 VFS fread」与磁盘流。本节按 fat_item 的起始簇沿 FAT 簇链跳转、用 disk_stream 定位字节偏移逐块读取，把磁盘上分散的簇拼成连续文件数据。", prereqSims: ["fatTable", "diskStream"] },
            "vfs-fseek": { num: "M5-18", name: "实现 VFS fseek", level: "intermediate", concept: "fseek 按 SEEK_SET/CUR/END 调整描述符的读写位置。", scenario: "随机访问定位。", simulate: "vfsFseek", srcFile: "src/fs/file.c", srcLines: [0, 0], prereq: "需先实现 VFS fread。本节实现 fseek：委托驱动按起始/当前/末尾调整文件内读位置，让程序能随机访问而非只能顺序读。", prereqSims: ["vfsMini", "fileDescriptor"] },
            "fat16-fseek": { num: "M5-19", name: "实现 FAT16 fseek", level: "intermediate", concept: "fat16_seek 修改 fat_file_descriptor 的 pos 字段，校验是否越界。", scenario: "FAT16 定位实现。", simulate: "fat16Fseek", srcFile: "src/fs/fat/fat16.c", srcLines: [0, 0], prereq: "需先「实现 VFS fseek」。本节在 FAT16 描述符里更新读取位置 pos 并做边界检查，配合 fread 实现文件内任意定位。", prereqSims: ["fatTable", "fileDescriptor"] },
            "vfs-fstat": { num: "M5-20", name: "实现 VFS fstat", level: "intermediate", concept: "fstat 取文件元信息(大小、只读标志等)填入 file_stat 结构。", scenario: "查询文件属性。", simulate: "vfsFstat", srcFile: "src/fs/file.c", srcLines: [0, 0], prereq: "需先实现 VFS fopen。本节实现 fstat：委托驱动把文件大小、属性填入 file_stat，让程序在读之前知道文件多大、能否写。", prereqSims: ["vfsMini", "fileDescriptor"] },
            "fat16-fstat": { num: "M5-21", name: "实现 FAT16 fstat", level: "intermediate", concept: "从 fat_item 目录项读取文件大小与只读属性，填充 file_stat。", scenario: "FAT16 属性实现。", simulate: "fat16Fstat", srcFile: "src/fs/fat/fat16.c", srcLines: [0, 0], prereq: "需先「实现 VFS fstat」。本节从 FAT16 目录项里取出文件大小(filesize)和属性位填入 file_stat，是 VFS fstat 的具体落地。", prereqSims: ["fatTable", "structurePeach"] },
            "vfs-fclose": { num: "M5-22", name: "实现 VFS fclose", level: "intermediate", concept: "fclose 委托驱动释放私有数据并归还文件描述符槽位。", scenario: "关闭文件。", simulate: "vfsFclose", srcFile: "src/fs/file.c", srcLines: [0, 0], prereq: "需先实现 VFS fopen。本节实现 fclose：委托驱动释放文件私有内存、清空并归还 file_descriptor 槽位，避免描述符泄漏。", prereqSims: ["vfsMini", "fileDescriptor"] },
            "fat16-fclose": { num: "M5-23", name: "实现 FAT16 fclose", level: "intermediate", concept: "释放 fat_file_descriptor 与其引用的 fat_item 占用的堆内存。", scenario: "FAT16 关闭实现。", simulate: "fat16Fclose", srcFile: "src/fs/fat/fat16.c", srcLines: [0, 0], prereq: "需先「实现 VFS fclose」与内核堆。本节用 kfree 释放 fat_file_descriptor 及其 fat_item 占用的堆内存，是打开文件资源的正确回收，呼应模块四的堆管理。", prereqSims: ["heapAlloc", "fileDescriptor"] }
        }
    },

    // ============ 模块六 · 任务与进程（04.046-057）============
    task: {
        title: "⚙️ 模块六 · 任务与进程",
        topics: {
            "kernel-panic": { num: "M6-01", name: "实现内核 panic", level: "basic", concept: "遇到不可恢复错误时打印信息并停机(cli; hlt)，避免带病运行。", scenario: "错误兜底。", simulate: "kernelPanic", srcFile: "src/kernel.c", srcLines: [0, 0], prereq: "需先能写屏幕。本节实现 panic：打印错误信息后 cli+hlt 彻底停机，是内核遇到致命错误(如内存耗尽)时的安全兜底，后面很多检查失败都会 panic。", prereqSims: ["isrFrame"] },
            "understanding-userland": { num: "M6-02", name: "理解用户态", level: "intermediate", concept: "内核跑在 Ring0，用户程序跑在 Ring3，权限受限、需经系统调用进内核。", scenario: "内核态与用户态隔离。", simulate: "understandingUserland", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解 Ring0(内核全权)与 Ring3(用户受限)的隔离、用户态不能直接碰硬件，是后面 TSS、任务切换、系统调用存在的根本原因。", prereqSims: ["privilegeRing", "protectedMode"] },
            "gdt-in-c": { num: "M6-03", name: "用 C 改写 GDT 段描述符", level: "advanced", concept: "把汇编里硬编码的 GDT 改为 C 结构体数组，加入用户态代码/数据段与 TSS 段。", scenario: "可维护的 GDT。", simulate: "gdtInC", srcFile: "src/gdt/gdt.c", srcLines: [0, 0], prereq: "需先理解 GDT 与用户态。本节把引导阶段硬编码的 GDT 用 C 结构体重写，并新增 Ring3 代码段、数据段和 TSS 段，为运行用户进程铺好段基础。", prereqSims: ["gdtMini", "structurePeach", "privilegeRing"] },
            "implement-tss": { num: "M6-04", name: "实现 TSS(任务状态段)", level: "advanced", concept: "TSS 保存 Ring0 栈指针(ss0/esp0)，特权级切换时 CPU 据此找内核栈。", scenario: "特权级切换支撑。", simulate: "implementTss", srcFile: "src/task/tss.asm", srcLines: [0, 0], prereq: "需先「用 C 改写 GDT」。本节定义 TSS 并用 ltr 加载：当用户态 int 进内核时，CPU 从 TSS 的 ss0:esp0 取内核栈，是 Ring3→Ring0 切换不可或缺的硬件机制。", prereqSims: ["tssMini", "privilegeRing"] },
            "task-foundations": { num: "M6-05", name: "实现任务基础", level: "advanced", concept: "task 结构保存寄存器现场(registers)、页目录、链入任务链表。", scenario: "任务抽象。", simulate: "taskFoundations", srcFile: "src/task/task.c", srcLines: [0, 0], prereq: "需先实现 TSS 与分页。本节定义 struct task：保存一套寄存器现场、独立页目录、前后指针组成链表，是「一个可被调度执行的执行流」的载体。", prereqSims: ["taskState", "pageTableMini"] },
            "process-foundations-1": { num: "M6-06", name: "实现进程基础(上)", level: "advanced", concept: "process 结构持有 task、加载到内存的程序数据、栈、文件名等。", scenario: "进程抽象。", simulate: "processFoundations1", srcFile: "src/task/process.c", srcLines: [0, 0], prereq: "需先「实现任务基础」。本节定义 struct process：把程序的内存映像、栈、关联的 task 打包，区分「进程(资源容器)」与「任务(执行流)」，是后面加载和运行程序的主体。", prereqSims: ["processMini", "taskState"] },
            "process-foundations-2": { num: "M6-07", name: "实现进程基础(下)", level: "advanced", concept: "process_load 读取程序文件到内存、建立任务、登记到进程表。", scenario: "加载程序为进程。", simulate: "processFoundations2", srcFile: "src/task/process.c", srcLines: [0, 0], prereq: "需先「实现进程基础(上)」与文件系统 fread。本节实现 process_load：用 fopen/fread 把程序读进堆内存、创建对应 task、登记进 processes[] 表，是「把磁盘上的程序变成可运行进程」的关键步骤。", prereqSims: ["processMini", "heapAlloc"] },
            "packing-gdt": { num: "M6-08", name: "打包 GDT(结构体对齐)", level: "advanced", concept: "用 __attribute__((packed)) 让 C 结构体精确匹配硬件 GDT 字节布局。", scenario: "C 结构匹配硬件。", simulate: "packingGdt", srcFile: "src/gdt/gdt.c", srcLines: [0, 0], prereq: "需先「用 C 改写 GDT」。本节把人类可读的 gdt_structured 转换成 CPU 要求的紧凑字节布局(段限长/基址分散在各字节)，并用 packed 防止编译器填充，是 C 结构对接硬件的典型。", prereqSims: ["gdtMini", "structurePeach"] },
            "userland-functionality": { num: "M6-09", name: "实现用户态功能", level: "advanced", concept: "task_return 用 iret 伪造栈帧，把 CPU 从内核态切到 Ring3 执行用户代码。", scenario: "进入用户态。", simulate: "userlandFunctionality", srcFile: "src/task/task.asm", srcLines: [0, 0], prereq: "需先实现 TSS 与任务基础。本节用 task.asm 在栈上伪造一个 iret 帧(用户 ss/esp/eflags/cs/eip)，iret 后 CPU 跳入 Ring3 用户代码，是真正「降权进入用户态」的动作。", prereqSims: ["taskState", "privilegeRing", "isrFrame"] },
            "first-user-process": { num: "M6-10", name: "创建第一个用户进程", level: "advanced", concept: "把一个简单程序加载进进程、映射其页面、设置入口，准备运行。", scenario: "运行首个用户程序。", simulate: "firstUserProcess", srcFile: "src/task/process.c", srcLines: [0, 0], prereq: "需先「实现进程基础(下)」与用户态功能。本节把第一个用户程序加载成进程、给它映射独立虚拟内存、设好入口地址，是从「有进程结构」到「有可运行内容」的一步。", prereqSims: ["processMini", "pageTableMini"] },
            "drop-to-userland": { num: "M6-11", name: "执行进程并降权到用户态", level: "advanced", concept: "切换到进程页目录→恢复其寄存器→task_return iret，正式运行用户进程。", scenario: "首次跑用户代码。", simulate: "dropToUserland", srcFile: "src/task/task.c", srcLines: [0, 0], prereq: "需先「创建第一个用户进程」与用户态功能。本节 task_switch 切到进程页目录、恢复寄存器现场、task_return 经 iret 降到 Ring3，第一次真正运行用户写的代码。", prereqSims: ["contextSwitch", "taskState"] },
            "change-paging": { num: "M6-12", name: "调整分页功能", level: "advanced", concept: "为每个进程建立独立页目录，把用户虚拟地址映射到各自物理内存。", scenario: "进程地址空间隔离。", simulate: "changePaging", srcFile: "src/memory/paging/paging.c", srcLines: [0, 0], prereq: "需先实现分页与进程基础。本节让每个进程拥有独立页目录、把相同的用户虚拟地址映射到不同物理页，实现进程间内存隔离，是多任务安全的基础。", prereqSims: ["pageTableMini", "virtualAddr"] }
        }
    },

    // ============ 模块七 · 系统调用与用户态（04.058-065）============
    syscall: {
        title: "📞 模块七 · 系统调用与用户态",
        topics: {
            "talk-to-kernel": { num: "M7-01", name: "用户态与内核通信", level: "intermediate", concept: "用户态无权直接操作硬件，必须通过软中断陷入内核请求服务。", scenario: "系统调用动机。", simulate: "talkToKernel", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解 Ring3 程序想读键盘、打印、申请内存都得「请内核代劳」，于是需要一道受控的入口(软中断)，这正是系统调用的来由。", prereqSims: ["int80Mini", "privilegeRing"] },
            "create-int80": { num: "M7-02", name: "创建 int 0x80 通信中断", level: "advanced", concept: "在 IDT 注册 0x80 门(DPL=3 允许用户调用)，汇编保存现场后转入 C 分发。", scenario: "系统调用入口。", simulate: "createInt80", srcFile: "src/idt/idt.asm", srcLines: [0, 0], prereq: "需先实现 IDT 与用户态。本节在 IDT 把 0x80 设为可被 Ring3 触发的门，汇编 isr80h_wrapper 保存全部寄存器后调 C 处理函数，是用户进入内核的专用通道。", prereqSims: ["int80Mini", "isrFrame", "idtMini"] },
            "create-kernel-commands": { num: "M7-03", name: "创建与执行内核命令", level: "advanced", concept: "用命令号→处理函数指针表分发 int 0x80，每个号对应一个系统调用。", scenario: "系统调用分发表。", simulate: "createKernelCommands", srcFile: "src/isr80h/isr80h.c", srcLines: [0, 0], prereq: "需先「创建 int 0x80」。本节建立 isr80h_commands[] 函数指针表，按用户传入的命令号查表调用对应处理函数，是系统调用的分发中枢。", prereqSims: ["int80Mini", "callConvention"] },
            "first-kernel-command": { num: "M7-04", name: "创建第一个内核命令", level: "advanced", concept: "注册命令 0(sum)：从任务栈取参数、计算、把结果放进 eax 返回用户。", scenario: "首个系统调用。", simulate: "firstKernelCommand", srcFile: "src/isr80h/misc.c", srcLines: [0, 0], prereq: "需先「创建与执行内核命令」。本节实现第一个命令(求和)：演示如何从用户任务栈读参数、在内核算好后通过 eax 返回，跑通系统调用全链路。", prereqSims: ["int80Mini", "stackMini"] },
            "calling-kernel-command": { num: "M7-05", name: "调用内核命令", level: "intermediate", concept: "用户程序把命令号放 eax、参数压栈，再 int 0x80 触发内核处理。", scenario: "从用户侧发起调用。", simulate: "callingKernelCommand", srcFile: "src/isr80h/isr80h.c", srcLines: [0, 0], prereq: "需先「创建第一个内核命令」。本节从用户侧看：约定 eax 放命令号、参数压栈、int 0x80 触发，理解用户与内核之间的调用约定。", prereqSims: ["int80Mini", "callConvention"] },
            "copy-strings-from-task": { num: "M7-06", name: "从任务进程拷贝字符串", level: "advanced", concept: "内核需把用户虚拟地址的数据安全拷到内核空间(切页目录或临时映射)。", scenario: "跨地址空间传参。", simulate: "copyStringsFromTask", srcFile: "src/task/task.c", srcLines: [0, 0], prereq: "需先理解分页与系统调用。用户传来的指针指向用户虚拟地址，内核不能直接解引用，本节实现 copy_string_from_task：临时映射用户页把字符串安全搬进内核，是跨地址空间传参的关键。", prereqSims: ["virtualAddr", "pageTableMini"] },
            "read-task-stack": { num: "M7-07", name: "读取任务的栈", level: "advanced", concept: "task_get_stack_item 按索引从用户任务保存的栈中取出第 n 个参数。", scenario: "读取系统调用参数。", simulate: "readTaskStack", srcFile: "src/task/task.c", srcLines: [0, 0], prereq: "需先理解任务现场与系统调用。本节实现 task_get_stack_item：从用户任务保存的 esp 处按索引取参数，是内核命令读取用户传参的标准手段。", prereqSims: ["stackMini", "taskState"] },
            "print-command": { num: "M7-08", name: "实现内核 print 命令", level: "advanced", concept: "命令 1(print)：从用户栈取字符串指针、拷入内核、调 print 输出到屏幕。", scenario: "用户态打印。", simulate: "printCommand", srcFile: "src/isr80h/io.c", srcLines: [0, 0], prereq: "需先「从任务拷贝字符串」与「读取任务的栈」。本节实现 print 系统调用：取用户字符串指针、copy_string_from_task 拷入内核、写屏幕，是用户程序能打印的第一个实用系统调用。", prereqSims: ["int80Mini", "textVideoMem"] }
        }
    },

    // ============ 模块八 · 键盘驱动（04.066-076）============
    keyboard: {
        title: "⌨️ 模块八 · 键盘驱动",
        topics: {
            "keyboard-access-pmode": { num: "M8-01", name: "理解保护模式键盘访问", level: "intermediate", concept: "键盘经 PS2 控制器(端口 0x60/0x64)产生 IRQ1，扫描码需转成 ASCII。", scenario: "键盘输入原理。", simulate: "keyboardAccessPmode", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解键盘按下会经 PS2 控制器触发 IRQ1、数据在端口 0x60、给出的是扫描码而非字符，是后面实现键盘驱动的硬件背景。", prereqSims: ["keyboardScan", "picIrq"] },
            "virtual-keyboard-layer": { num: "M8-02", name: "创建虚拟键盘层", level: "advanced", concept: "抽象 keyboard 结构(init/名字/链表)，支持注册多种键盘驱动。", scenario: "键盘抽象层。", simulate: "virtualKeyboardLayer", srcFile: "src/keyboard/keyboard.c", srcLines: [0, 0], prereq: "需先理解「保护模式键盘访问」。本节仿照 VFS 思路建虚拟键盘层：定义 struct keyboard(初始化函数+名字)、注册链表，让具体 PS2 驱动挂上来，是可扩展键盘设计。", prereqSims: ["keyboardScan", "vfsMini"] },
            "ps2-driver-1": { num: "M8-03", name: "创建 PS2 键盘驱动(上)", level: "advanced", concept: "初始化 PS2 控制器、定义扫描码→ASCII 映射表。", scenario: "PS2 驱动起步。", simulate: "ps2Driver1", srcFile: "src/keyboard/classic.c", srcLines: [0, 0], prereq: "需先「创建虚拟键盘层」。本节实现经典 PS2 驱动的上半：向 0x64 发命令启用第一端口、准备扫描码集到 ASCII 的映射表 keyboard_scan_set，注册进虚拟键盘层。", prereqSims: ["keyboardScan", "portIO"] },
            "improve-idt-design": { num: "M8-04", name: "改进 IDT 设计", level: "advanced", concept: "把中断处理改造成「统一汇编包装→C 回调表」，便于注册 IRQ 处理。", scenario: "可扩展中断处理。", simulate: "improveIdtDesign", srcFile: "src/idt/idt.c", srcLines: [0, 0], prereq: "需先实现 IDT 与 PIC。本节重构中断处理：用统一汇编 wrapper 保存现场后查 interrupt_callbacks[] 调 C 函数，让键盘等 IRQ 能干净地注册处理程序。", prereqSims: ["idtMini", "isrFrame"] },
            "cleaner-interrupt-handlers": { num: "M8-05", name: "更优雅地创建中断处理", level: "advanced", concept: "用宏/循环批量生成中断 wrapper，注册 C 回调，消除重复汇编。", scenario: "中断处理工程化。", simulate: "cleanerInterruptHandlers", srcFile: "src/idt/idt.asm", srcLines: [0, 0], prereq: "需先「改进 IDT 设计」。本节用汇编宏批量生成 0-255 号中断的 wrapper、统一跳到一个 C 分发器，避免为每个中断手写汇编，是中断子系统的工程化收尾。", prereqSims: ["idtMini", "isrFrame"] },
            "change-current-process": { num: "M8-06", name: "改变当前进程", level: "advanced", concept: "维护 current_process / current_task，中断里据此确定服务对象。", scenario: "进程上下文跟踪。", simulate: "changeCurrentProcess", srcFile: "src/task/process.c", srcLines: [0, 0], prereq: "需先实现进程基础。本节维护「当前进程/当前任务」全局指针，键盘中断、系统调用都靠它知道该把输入投递给谁、读谁的栈，是多任务上下文的锚点。", prereqSims: ["processMini", "contextSwitch"] },
            "ps2-driver-2": { num: "M8-07", name: "创建 PS2 键盘驱动(下)", level: "advanced", concept: "注册 IRQ1 处理：读 0x60 扫描码、查表转 ASCII、压入当前进程键盘缓冲。", scenario: "键盘中断处理。", simulate: "ps2Driver2", srcFile: "src/keyboard/classic.c", srcLines: [0, 0], prereq: "需先「创建 PS2 键盘驱动(上)」与改进的 IDT。本节注册 IRQ1 回调：中断里从 0x60 读扫描码、用映射表转 ASCII、push 进当前进程的键盘缓冲区，键盘真正可用。", prereqSims: ["keyboardScan", "keyBuffer"] },
            "key-from-buffer-userland": { num: "M8-08", name: "用户态从键盘缓冲取键", level: "advanced", concept: "系统调用 getkey 从当前进程键盘环形缓冲弹出一个字符返回用户。", scenario: "用户读键盘。", simulate: "keyFromBufferUserland", srcFile: "src/keyboard/keyboard.c", srcLines: [0, 0], prereq: "需先「创建 PS2 键盘驱动(下)」与系统调用。本节实现 keyboard_pop 与对应系统调用：用户程序调 getkey 时，从当前进程的环形缓冲弹出最早的字符返回，是交互输入的取数端。", prereqSims: ["keyBuffer", "int80Mini"] },
            "putchar-command": { num: "M8-09", name: "实现 putchar 命令", level: "intermediate", concept: "系统调用 putchar 把一个字符写到终端当前光标位置。", scenario: "逐字符输出。", simulate: "putcharCommand", srcFile: "src/isr80h/io.c", srcLines: [0, 0], prereq: "需先实现 print 命令与写屏幕。本节实现 putchar 系统调用：从用户取单个字符写到终端光标处，配合 getkey 就能做出「输入即回显」的交互。", prereqSims: ["int80Mini", "textVideoMem"] },
            "backspace-terminal": { num: "M8-10", name: "实现终端退格", level: "intermediate", concept: "退格把光标回退一格、写空格、再回退，处理行首边界。", scenario: "可编辑输入行。", simulate: "backspaceTerminal", srcFile: "src/kernel.c", srcLines: [0, 0], prereq: "需先实现写屏幕与 putchar。本节处理退格键：光标回退、用空格擦除、再回退一格，并处理到行首的边界，让终端输入可删改。", prereqSims: ["textVideoMem"] },
            "revise-stream-reader": { num: "M8-11", name: "修订流读取器", level: "intermediate", concept: "修正 disk_stream 跨扇区读取的偏移与缓冲处理，提升健壮性。", scenario: "流读取修复。", simulate: "reviseStreamReader", srcFile: "src/disk/streamer.c", srcLines: [0, 0], prereq: "需先实现磁盘流。本节修订 disk_stream 在跨扇区、非对齐偏移读取时的处理，修掉前面遗留的边界 bug，让后面 ELF 加载读大文件更可靠。", prereqSims: ["diskStream", "sectorCluster"] }
        }
    },

    // ============ 模块九 · ELF 加载器（04.077-083）============
    elf: {
        title: "🧩 模块九 · ELF 加载器",
        topics: {
            "elf-explained": { num: "M9-01", name: "ELF 文件结构详解", level: "intermediate", concept: "ELF = 头(魔数/入口/程序头表偏移) + 程序头(可加载段) + 节区。", scenario: "理解可执行格式。", simulate: "elfExplained", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解 ELF 头的魔数 0x7F'ELF'、入口地址 e_entry、程序头表描述哪些段要加载到哪个虚拟地址，是后面实现 ELF 加载器的格式基础。", prereqSims: ["elfStruct", "programLoad"] },
            "elf-loader-1": { num: "M9-02", name: "实现 ELF 加载器(1)", level: "advanced", concept: "定义 elf_header/elf32_phdr 等结构，校验 ELF 魔数与类型。", scenario: "解析 ELF 头。", simulate: "elfLoader1", srcFile: "src/loader/formats/elf.c", srcLines: [0, 0], prereq: "需先理解「ELF 文件结构」。本节定义 ELF 头与程序头结构体、校验魔数与 32 位可执行类型，是加载器读懂文件的第一步。", prereqSims: ["elfStruct", "structurePeach"] },
            "elf-loader-2": { num: "M9-03", name: "实现 ELF 加载器(2)", level: "advanced", concept: "封装 elf_file，加载整个 ELF 到内存并定位各结构指针。", scenario: "载入 ELF 镜像。", simulate: "elfLoader2", srcFile: "src/loader/formats/elfloader.c", srcLines: [0, 0], prereq: "需先「实现 ELF 加载器(1)」。本节把 ELF 文件整体读入内存并建立 elf_file，计算出头、程序头表、各段在内存里的指针，便于后续映射。", prereqSims: ["elfStruct", "heapAlloc"] },
            "elf-loader-3": { num: "M9-04", name: "实现 ELF 加载器(3)", level: "advanced", concept: "遍历程序头表，找出 PT_LOAD 可加载段及其虚拟地址范围。", scenario: "识别可加载段。", simulate: "elfLoader3", srcFile: "src/loader/formats/elfloader.c", srcLines: [0, 0], prereq: "需先「实现 ELF 加载器(2)」。本节遍历程序头表挑出 PT_LOAD 段、记录最低/最高虚拟地址，确定进程内存映像的大小与布局。", prereqSims: ["programLoad", "virtualAddr"] },
            "elf-loader-4": { num: "M9-05", name: "实现 ELF 加载器(4)", level: "advanced", concept: "计算程序的内存基址与上界，为分配物理内存做准备。", scenario: "规划内存布局。", simulate: "elfLoader4", srcFile: "src/loader/formats/elfloader.c", srcLines: [0, 0], prereq: "需先「实现 ELF 加载器(3)」。本节根据各可加载段算出整个程序的虚拟基址(virtual_base)与结束地址，决定要为它分配多少物理内存。", prereqSims: ["programLoad", "memoryLayout"] },
            "elf-loader-5": { num: "M9-06", name: "实现 ELF 加载器(5)", level: "advanced", concept: "把 ELF 接入 process 加载流程，区分二进制格式与 ELF 格式。", scenario: "进程加载多格式。", simulate: "elfLoader5", srcFile: "src/task/process.c", srcLines: [0, 0], prereq: "需先「实现 ELF 加载器(4)」与进程加载。本节让 process_load 先尝试按 ELF 解析、失败再当纯二进制，使内核同时支持两种可执行格式。", prereqSims: ["programLoad", "processMini"] },
            "elf-loader-6": { num: "M9-07", name: "实现 ELF 加载器(6)", level: "advanced", concept: "按程序头把各段映射到进程页表的对应虚拟地址，设好入口。", scenario: "段到页表映射。", simulate: "elfLoader6", srcFile: "src/task/process.c", srcLines: [0, 0], prereq: "需先「实现 ELF 加载器(5)」与分页。本节按每个 PT_LOAD 段的虚拟地址，把物理内存映射进进程页表、设置任务入口为 e_entry，ELF 程序终于能在自己的地址空间运行。", prereqSims: ["pageTableMini", "programLoad"] }
        }
    },

    // ============ 模块十 · 用户程序与 stdlib（04.084-098）============
    stdlib: {
        title: "📦 模块十 · 用户程序与 stdlib",
        topics: {
            "user-programs-c": { num: "M10-01", name: "用 C 编写用户程序", level: "intermediate", concept: "用户程序独立编译链接(linker.ld)，从入口跑起，经系统调用与内核交互。", scenario: "第一个 C 用户程序。", simulate: "userProgramsC", srcFile: "programs/blank/blank.c", srcLines: [0, 0], prereq: "需先完成 ELF 加载与系统调用。本节用 C 写一个独立用户程序、用自己的 linker.ld 链接到约定虚拟地址，理解用户程序与内核是分开编译的两套世界。", prereqSims: ["programLoad", "linkerScript"] },
            "system-print-stdlib": { num: "M10-02", name: "stdlib 实现 system print", level: "intermediate", concept: "stdlib 封装 print()：把字符串指针压栈、命令号入 eax、int 0x80。", scenario: "封装系统调用。", simulate: "systemPrintStdlib", srcFile: "programs/stdlib/src/peachos.asm", srcLines: [0, 0], prereq: "需先实现内核 print 命令。本节在用户态 stdlib 里封装 print()：用汇编把参数压栈、命令号放 eax、int 0x80 陷入内核，是用户程序调用系统调用的标准包装。", prereqSims: ["int80Mini", "callConvention"] },
            "system-getkey-stdlib": { num: "M10-03", name: "stdlib 实现 getkey", level: "intermediate", concept: "封装 getkey()：触发取键系统调用，无键时返回 0。", scenario: "用户读键封装。", simulate: "systemGetkeyStdlib", srcFile: "programs/stdlib/src/peachos.c", srcLines: [0, 0], prereq: "需先实现用户态取键系统调用。本节在 stdlib 封装 getkey()：调取键系统调用、无输入返回 0，让用户程序用一个普通函数就能读键盘。", prereqSims: ["int80Mini", "keyBuffer"] },
            "malloc-stdlib": { num: "M10-04", name: "stdlib 实现 malloc", level: "advanced", concept: "封装 malloc()：经系统调用向内核 process 堆申请内存返回指针。", scenario: "用户态动态内存。", simulate: "mallocStdlib", srcFile: "programs/stdlib/src/peachos.c", srcLines: [0, 0], prereq: "需先实现内核堆与系统调用。本节封装用户态 malloc()：通过系统调用让内核从该进程的内存池分配一块并返回地址，是用户程序动态内存的入口。", prereqSims: ["int80Mini", "heapAlloc"] },
            "free-stdlib": { num: "M10-05", name: "stdlib 实现 free", level: "advanced", concept: "封装 free()：经系统调用让内核归还该进程申请的内存。", scenario: "用户态内存释放。", simulate: "freeStdlib", srcFile: "programs/stdlib/src/peachos.c", srcLines: [0, 0], prereq: "需先「stdlib 实现 malloc」。本节封装 free()：经系统调用通知内核归还之前分配的内存，与 malloc 配对，避免用户进程内存泄漏。", prereqSims: ["int80Mini", "heapAlloc"] },
            "map-virtual-pages": { num: "M10-06", name: "调整进程虚拟页映射", level: "advanced", concept: "记录每个进程的内存分配(allocations)，便于回收与按页映射。", scenario: "进程内存追踪。", simulate: "mapVirtualPages", srcFile: "src/task/process.c", srcLines: [0, 0], prereq: "需先实现进程基础与分页。本节让进程记录自己 malloc 过的内存(allocations 表)、按页映射到用户虚拟地址，使进程退出时能整体回收，是用户态 malloc/free 背后的内核支撑。", prereqSims: ["pageTableMini", "processMini"] },
            "itoa": { num: "M10-07", name: "实现 itoa 函数", level: "basic", concept: "把整数逐位转成字符(取余倒序)，是 printf 输出数字的基础。", scenario: "整数转字符串。", simulate: "itoa", srcFile: "programs/stdlib/src/stdlib.c", srcLines: [0, 0], prereq: "需先有用户程序框架。本节实现 itoa：用反复取余得到各位数字、倒序写入字符缓冲，是后面 printf 打印整数的基础工具。", prereqSims: ["asciiTable"] },
            "putchar-fn": { num: "M10-08", name: "实现 putchar 函数", level: "basic", concept: "stdlib 的 putchar() 调用 putchar 系统调用输出单字符。", scenario: "字符输出封装。", simulate: "putcharFn", srcFile: "programs/stdlib/src/stdio.c", srcLines: [0, 0], prereq: "需先实现 putchar 系统调用。本节在 stdlib 封装 putchar()：直接转调内核 putchar 命令，是 printf 逐字符输出的底层。", prereqSims: ["int80Mini", "textVideoMem"] },
            "printf": { num: "M10-09", name: "实现 printf 函数", level: "advanced", concept: "解析格式串 %s/%d/%c，用可变参数 va_list 逐项格式化输出。", scenario: "格式化输出。", simulate: "printf", srcFile: "programs/stdlib/src/stdio.c", srcLines: [0, 0], prereq: "需先实现 putchar 与 itoa。本节实现 printf：扫描格式串遇 %s/%d/%c 时从 va_list 取对应参数、格式化后逐字符输出，是用户程序最常用的输出函数。", prereqSims: ["callConvention", "asciiTable"] },
            "read-lines": { num: "M10-10", name: "实现按行读取", level: "intermediate", concept: "循环 getkey 累积字符、回显、遇回车结束，得到一行输入。", scenario: "行输入。", simulate: "readLines", srcFile: "programs/stdlib/src/peachos.c", srcLines: [0, 0], prereq: "需先实现 getkey 与 putchar。本节用循环 getkey 收集字符、实时回显、遇回车返回整行，是 shell 读取用户命令的输入函数。", prereqSims: ["keyBuffer", "asciiTable"] },
            "create-shell": { num: "M10-11", name: "创建 Shell", level: "advanced", concept: "Shell 循环：打印提示符→读一行→解析命令→执行→回到循环。", scenario: "命令行界面。", simulate: "createShell", srcFile: "programs/shell/src/shell.c", srcLines: [0, 0], prereq: "需先实现按行读取与 printf。本节写出 shell 主循环：显示提示符、读入一行命令、解析后执行，是用户与内核交互的门面程序。", prereqSims: ["processMini", "keyBuffer"] },
            "load-programs-shell": { num: "M10-12", name: "从 Shell 加载其他程序", level: "advanced", concept: "Shell 经系统调用让内核加载并启动指定程序为新进程。", scenario: "启动程序。", simulate: "loadProgramsShell", srcFile: "src/isr80h/process.c", srcLines: [0, 0], prereq: "需先「创建 Shell」与进程加载。本节实现「加载并运行程序」系统调用：shell 传入程序名，内核 process_load_switch 把它加载成新进程并切换执行，让 shell 能启动别的程序。", prereqSims: ["processMini", "programLoad"] },
            "important-stdlib-fns": { num: "M10-13", name: "创建重要 stdlib 函数", level: "intermediate", concept: "补全 strlen/strcpy/strncmp/memset/memcpy 等常用 C 库函数。", scenario: "用户态 C 库。", simulate: "importantStdlibFns", srcFile: "programs/stdlib/src/string.c", srcLines: [0, 0], prereq: "需先有用户程序框架。本节补全用户态字符串与内存函数(strlen/strcpy/strncmp/memset...)，是 shell 解析命令、比较参数所必需的基础库。", prereqSims: ["asciiTable"] },
            "mmap-malloc-stdlib": { num: "M10-14", name: "stdlib 内存映射 malloc", level: "advanced", concept: "完善 malloc：让内核为分配的内存在进程页表建立映射。", scenario: "可用的用户 malloc。", simulate: "mmapMallocStdlib", srcFile: "src/task/process.c", srcLines: [0, 0], prereq: "需先「stdlib 实现 malloc」与调整进程虚拟页映射。本节完善 malloc：内核分配物理内存后在进程页表建立映射、记入 allocations，使返回的指针在用户地址空间真正可访问。", prereqSims: ["pageTableMini", "heapAlloc"] },
            "munmap-free-stdlib": { num: "M10-15", name: "stdlib 内存解映射 free", level: "advanced", concept: "完善 free：解除进程页表映射并从 allocations 移除该块。", scenario: "可用的用户 free。", simulate: "munmapFreeStdlib", srcFile: "src/task/process.c", srcLines: [0, 0], prereq: "需先「stdlib 内存映射 malloc」。本节完善 free：在进程页表解除该内存的映射、从 allocations 表删除并归还堆，与 mmap malloc 配对，杜绝用户进程内存泄漏。", prereqSims: ["pageTableMini", "heapAlloc"] }
        }
    },

    // ============ 模块十一 · 进程参数·Shell·多任务（04.099-107）============
    multitask: {
        title: "🔀 模块十一 · 进程参数·Shell·多任务",
        topics: {
            "process-args-1": { num: "M11-01", name: "进程参数(1)", level: "advanced", concept: "设计 command_argument 链表，把命令行拆成 argv 风格的参数序列。", scenario: "命令行参数解析。", simulate: "processArgs1", srcFile: "src/task/process.c", srcLines: [0, 0], prereq: "需先实现进程基础与字符串库。本节设计 command_argument 链表来表示一条命令拆出的多个参数，是让用户程序能收到 argc/argv 的数据结构基础。", prereqSims: ["processMini", "linkedNode"] },
            "process-args-2": { num: "M11-02", name: "进程参数(2)", level: "advanced", concept: "把参数链表拷入进程地址空间，构造 argv 数组供程序读取。", scenario: "参数注入进程。", simulate: "processArgs2", srcFile: "src/task/process.c", srcLines: [0, 0], prereq: "需先「进程参数(1)」与跨地址空间拷贝。本节把解析出的参数搬进新进程的用户内存、构造 argv 指针数组，使被启动的程序能在自己的地址空间里读到参数。", prereqSims: ["virtualAddr", "processMini"] },
            "process-args-3": { num: "M11-03", name: "进程参数(3)", level: "advanced", concept: "stdlib 侧解析栈上的 argc/argv，提供给用户 main 使用。", scenario: "用户侧读参数。", simulate: "processArgs3", srcFile: "programs/stdlib/src/start.c", srcLines: [0, 0], prereq: "需先「进程参数(2)」。本节在用户 stdlib 的启动代码里从栈上取出内核注入的 argc/argv 传给 main，完成参数从内核到用户程序的最后一棒。", prereqSims: ["stackMini", "callConvention"] },
            "system-command": { num: "M11-04", name: "实现 system 命令", level: "advanced", concept: "解析一行命令为程序名+参数，加载对应程序为新进程运行。", scenario: "执行外部命令。", simulate: "systemCommand", srcFile: "programs/shell/src/shell.c", srcLines: [0, 0], prereq: "需先实现进程参数与从 shell 加载程序。本节让 shell 把一整行拆成程序名和参数、调用加载系统调用运行它，是 shell「敲命令跑程序」的完整实现。", prereqSims: ["processMini", "programLoad"] },
            "program-termination": { num: "M11-05", name: "实现程序终止", level: "advanced", concept: "进程退出时回收其内存、页表、任务并从进程表移除。", scenario: "进程清理。", simulate: "programTermination", srcFile: "src/task/process.c", srcLines: [0, 0], prereq: "需先实现进程基础与内存映射。本节实现 process_terminate：释放进程所有 allocations、页表、关联 task 并从 processes[] 移除，让程序能干净退出而不漏资源。", prereqSims: ["processMini", "heapAlloc"] },
            "handle-crashes": { num: "M11-06", name: "处理程序崩溃", level: "advanced", concept: "用户进程触发异常时，内核捕获并终止该进程而非整机 panic。", scenario: "故障隔离。", simulate: "handleCrashes", srcFile: "src/kernel.c", srcLines: [0, 0], prereq: "需先实现程序终止与中断。本节让用户进程触发异常(如非法访问)时，内核异常处理终止该进程并切回 shell，而非整机停机，是多任务系统的故障隔离。", prereqSims: ["isrFrame", "processMini"] },
            "exit-command": { num: "M11-07", name: "实现 exit 命令", level: "intermediate", concept: "用户程序结束时调 exit 系统调用，请求内核终止自己。", scenario: "正常退出。", simulate: "exitCommand", srcFile: "src/isr80h/process.c", srcLines: [0, 0], prereq: "需先「实现程序终止」。本节实现 exit 系统调用：用户程序 main 返回或主动退出时通知内核终止自己并切回 shell，与程序终止配套。", prereqSims: ["int80Mini", "processMini"] },
            "caps-lock-case": { num: "M11-08", name: "处理大小写与 Caps Lock", level: "intermediate", concept: "维护 shift/caps 状态，据此把扫描码映射成大写或小写字符。", scenario: "完整键盘输入。", simulate: "capsLockCase", srcFile: "src/keyboard/classic.c", srcLines: [0, 0], prereq: "需先实现 PS2 键盘驱动。本节跟踪 Shift 与 Caps Lock 状态，按状态把扫描码转成大写或小写字母，让键盘输入支持完整字符集。", prereqSims: ["keyboardScan", "asciiTable"] },
            "multitasking": { num: "M11-09", name: "多任务并发运行", level: "advanced", concept: "时钟/调度在多个任务的寄存器现场间切换，实现并发执行。", scenario: "多任务调度。", simulate: "multitaskingTopic", srcFile: "src/task/task.c", srcLines: [0, 0], prereq: "需先实现任务、进程与上下文切换。本节让内核在多个任务的寄存器现场间切换(保存当前、恢复下一个)，实现「同时运行多个程序」的多任务，是整个课程的高潮收束。", prereqSims: ["contextSwitch", "multitask"] }
        }
    },

    // ============ 模块十二 · 内核改进与汇编基础（05 改进 + 06 汇编基础 + 07 彩蛋）============
    extras: {
        title: "🛠️ 模块十二 · 内核改进与汇编基础",
        topics: {
            "fix-fat-dir-item": { num: "M12-01", name: "改进目录项创建函数", level: "advanced", concept: "修正 fat16_new_fat_item_for_directory_item 对目录与文件项的判定与内存处理。", scenario: "FAT16 健壮性修复。", simulate: "fixFatDirItem", srcFile: "src/fs/fat/fat16.c", srcLines: [0, 0], prereq: "需先完成模块五 FAT16 驱动。本节修订目录项转 fat_item 的函数，修正目录与文件分支的判断与内存分配缺陷，是对前面 FAT16 实现的纠错。", prereqSims: ["fatTable", "structurePeach"] },
            "fix-fat-open": { num: "M12-02", name: "改进 fat16_open 函数", level: "advanced", concept: "完善只读模式校验与错误返回，避免非法打开导致崩溃。", scenario: "打开健壮性。", simulate: "fixFatOpen", srcFile: "src/fs/fat/fat16.c", srcLines: [0, 0], prereq: "需先实现 FAT16 fopen。本节完善 fat16_open：严格校验打开模式(目前只支持只读)、错误时清理已分配资源并返回错误码，提升健壮性。", prereqSims: ["fatTable", "fileDescriptor"] },
            "fix-root-directory": { num: "M12-03", name: "改进根目录读取函数", level: "advanced", concept: "修正 fat16_get_root_directory 的扇区计算与目录项总数处理。", scenario: "根目录修复。", simulate: "fixRootDirectory", srcFile: "src/fs/fat/fat16.c", srcLines: [0, 0], prereq: "需先实现 FAT16 驱动核心。本节修订根目录读取：修正根目录起始扇区与目录项数量的计算，确保能正确枚举根目录下所有文件。", prereqSims: ["fatTable", "sectorCluster"] },
            "fix-process-load-binary": { num: "M12-04", name: "改进二进制加载函数", level: "advanced", concept: "完善 process_load_binary 的内存分配与读取错误处理。", scenario: "加载健壮性。", simulate: "fixProcessLoadBinary", srcFile: "src/task/process.c", srcLines: [0, 0], prereq: "需先实现进程加载。本节完善纯二进制程序的加载：检查 fstat 取大小、分配足够内存、读取失败时回滚，避免加载半途出错留下脏状态。", prereqSims: ["processMini", "heapAlloc"] },
            "fix-fat-to-string": { num: "M12-05", name: "改进 FAT 文件名转换", level: "intermediate", concept: "改进 fat16_to_proper_string 去除填充空格、正确拼接扩展名。", scenario: "文件名处理。", simulate: "fixFatToString", srcFile: "src/fs/fat/fat16.c", srcLines: [0, 0], prereq: "需先实现 FAT16 结构体。本节改进 8.3 文件名转换：去掉 FAT 目录项里的填充空格、把主名与扩展名用点拼好，让文件名显示正确。", prereqSims: ["fatTable", "asciiTable"] },
            "fix-restore-registers": { num: "M12-06", name: "改进寄存器恢复函数", level: "advanced", concept: "修正 restore_general_purpose_registers 的栈偏移，确保任务现场正确还原。", scenario: "上下文切换修复。", simulate: "fixRestoreRegisters", srcFile: "src/task/task.asm", srcLines: [0, 0], prereq: "需先实现任务切换。本节修订汇编里恢复通用寄存器的栈偏移，确保切回任务时寄存器现场被完整正确还原，是多任务稳定运行的关键修复。", prereqSims: ["contextSwitch", "taskState"] },
            "final-kernel-improvements": { num: "M12-07", name: "最终内核改进", level: "advanced", concept: "汇总收尾修复与清理，让内核稳定运行多任务 shell。", scenario: "课程收官。", simulate: "finalKernelImprovements", srcFile: "src/kernel.c", srcLines: [0, 0], prereq: "需先完成前面所有改进。本节汇总各处收尾修复与清理，让内核能稳定运行带多任务的 shell，是 32 位内核主线的收官。", prereqSims: ["multitask", "processMini"] },
            "what-is-assembly": { num: "M12-08", name: "什么是汇编语言", level: "basic", concept: "汇编是 CPU 指令的助记符表示，一条汇编≈一条机器指令，最贴近硬件。", scenario: "汇编入门。", simulate: "whatIsAssembly", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解汇编是机器指令的人类可读形式、几乎一一对应机器码，是看懂前面所有 .asm 文件的语言基础。", prereqSims: ["asmInstr"] },
            "install-emulator": { num: "M12-09", name: "安装模拟器", level: "basic", concept: "安装汇编学习用的模拟器/调试器，单步观察寄存器与内存变化。", scenario: "汇编练习环境。", simulate: "installEmulator", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。了解用模拟器单步执行汇编、实时看寄存器与内存，是动手学汇编的练习环境。", prereqSims: ["asmInstr"] },
            "hello-world-assembly": { num: "M12-10", name: "汇编中的 Hello World", level: "intermediate", concept: "用系统调用/中断在汇编里输出字符串，理解最小可运行汇编程序。", scenario: "第一个汇编程序。", simulate: "helloWorldAssembly", srcFile: null, srcLines: null, prereq: "需先「什么是汇编语言」。本节写一个最小汇编程序输出字符串，理解段、标签、系统调用号的基本骨架。", prereqSims: ["asmInstr", "callConvention"] },
            "transistors-logic-gates": { num: "M12-11", name: "晶体管与逻辑门", level: "basic", concept: "晶体管组成与/或/非门，逻辑门组成加法器等运算单元，是处理器的物理基础。", scenario: "理解处理器底层。", simulate: "transistorsLogicGates", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解晶体管→逻辑门→运算电路这条从物理到运算的链条，是理解 CPU 为何能做算术与判断的最底层背景。", prereqSims: ["logicGate"] },
            "registers-8086": { num: "M12-12", name: "8086 的寄存器", level: "intermediate", concept: "8086 通用寄存器(AX/BX/CX/DX)、段寄存器、指针与变址寄存器的用途。", scenario: "寄存器全景。", simulate: "registers8086", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。系统梳理 8086 各类寄存器的分工，回看前面 boot.asm/io.asm 里 mov eax/dx 等操作就一目了然。", prereqSims: ["cpuRegisters", "segmentRegisters"] },
            "segmentation-explained": { num: "M12-13", name: "分段内存模型详解", level: "intermediate", concept: "段:偏移如何映射到物理地址，段寄存器在实模式与保护模式的不同含义。", scenario: "分段深入。", simulate: "segmentationExplained", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。深入对比实模式(段×16+偏移)与保护模式(段选择子查 GDT)两种分段含义，串起模块一与模块二的寻址知识。", prereqSims: ["segmentRegisters", "segmentSelector"] },
            "stack-subroutines-endian": { num: "M12-14", name: "栈·子程序·字节序", level: "intermediate", concept: "栈用于保存返回地址与局部数据；call/ret 配对；x86 是小端字节序。", scenario: "汇编核心机制。", simulate: "stackSubroutinesEndian", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解栈如何配合 call/ret 实现子程序调用、以及 x86 小端存储，是看懂前面 push ebp/mov ebp,esp 函数序言与多字节数据布局的关键。", prereqSims: ["stackMini", "callConvention", "byteOrder"] },
            "bonus-lecture": { num: "M12-15", name: "彩蛋 · 通往 64 位", level: "basic", concept: "32 位内核完成后的延伸：长模式(Long Mode)、64 位寄存器与 GUI 内核。", scenario: "课程展望。", simulate: "bonusLecture", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。回顾 32 位内核全貌并展望 64 位长模式与图形界面，正是本模拟器第二阶段(64 位)要做的内容。", prereqSims: ["protectedMode", "multitask"] }
        }
    }
};

// ============ 前置知识库（概念小模拟，供 prereqSims 引用，按分类组织）============
const PREREQUISITE_DATA = {
    cpu: {
        title: "🧮 CPU 与寄存器",
        keywords: [
            { id: "cpuRegisters", name: "通用寄存器", desc: "EAX/EBX/ECX/EDX 等存放运算数据的高速存储单元", sim: "cpuRegisters" },
            { id: "segmentRegisters", name: "段寄存器", desc: "CS/DS/SS/ES 指定代码、数据、栈所在的段", sim: "segmentRegisters" },
            { id: "controlRegisters", name: "控制寄存器", desc: "CR0(开保护/分页)、CR3(页目录基址)等控制 CPU 行为", sim: "controlRegisters" },
            { id: "logicGate", name: "逻辑门/晶体管", desc: "与/或/非门由晶体管构成，是 CPU 运算的物理基础", sim: "logicGate" },
            { id: "asmInstr", name: "汇编指令", desc: "mov/add/jmp 等机器指令的助记符", sim: "asmInstr" },
            { id: "callConvention", name: "调用约定", desc: "cdecl：参数压栈、返回值放 eax、调用者清栈", sim: "callConvention" },
            { id: "byteOrder", name: "字节序", desc: "x86 小端：低字节存低地址", sim: "byteOrder" }
        ]
    },
    mode: {
        title: "🔁 模式与寻址",
        keywords: [
            { id: "realModeAddr", name: "实模式寻址", desc: "物理地址 = 段×16 + 偏移，可寻址 1MB", sim: "realModeAddr" },
            { id: "protectedMode", name: "保护模式", desc: "32 位模式：4GB 寻址、特权级、内存保护", sim: "protectedMode" },
            { id: "privilegeRing", name: "特权级 Ring", desc: "Ring0 内核全权、Ring3 用户受限", sim: "privilegeRing" },
            { id: "gdtMini", name: "GDT", desc: "全局描述符表：定义各内存段的基址、限长与权限", sim: "gdtMini" },
            { id: "segmentSelector", name: "段选择子", desc: "指向 GDT 表项的索引(含 RPL 特权位)", sim: "segmentSelector" },
            { id: "a20Line", name: "A20 地址线", desc: "历史遗留开关，打开才能寻址 1MB 以上", sim: "a20Line" },
            { id: "crossCompile", name: "交叉编译", desc: "在宿主机产出运行于裸机目标的代码", sim: "crossCompile" }
        ]
    },
    interrupt: {
        title: "⚡ 中断与端口",
        keywords: [
            { id: "ivtMini", name: "中断向量表 IVT", desc: "实模式低 1KB，256 个段:偏移中断入口", sim: "ivtMini" },
            { id: "idtMini", name: "中断描述符表 IDT", desc: "保护模式中断表，每项 8 字节含选择子与属性", sim: "idtMini" },
            { id: "picIrq", name: "PIC/IRQ", desc: "8259 中断控制器把硬件 IRQ 汇集给 CPU", sim: "picIrq" },
            { id: "isrFrame", name: "中断栈帧", desc: "中断时 CPU 自动压入 eip/cs/eflags 等现场", sim: "isrFrame" },
            { id: "int80Mini", name: "int 0x80 软中断", desc: "用户态陷入内核的系统调用入口", sim: "int80Mini" },
            { id: "portIO", name: "端口 I/O", desc: "用 in/out 指令读写硬件端口寄存器", sim: "portIO" },
            { id: "biosService", name: "BIOS 中断服务", desc: "实模式经 int 0x10/0x13 调用 BIOS 功能", sim: "biosService" }
        ]
    },
    memory: {
        title: "🧠 内存与存储",
        keywords: [
            { id: "memoryLayout", name: "内存布局", desc: "代码区/栈区/堆区/显存等地址分区", sim: "memoryLayout" },
            { id: "heapAlloc", name: "堆分配", desc: "用块占用表按需切分一大块内存", sim: "heapAlloc" },
            { id: "bitmap", name: "位图标记", desc: "用表项标记每块内存 TAKEN/FREE", sim: "bitmap" },
            { id: "pagingMini", name: "分页", desc: "虚拟地址经页目录/页表映射到物理页(4KB)", sim: "pagingMini" },
            { id: "pageTableMini", name: "页目录/页表", desc: "两级表：1024 项页目录×1024 项页表", sim: "pageTableMini" },
            { id: "virtualAddr", name: "虚拟地址翻译", desc: "虚址拆成目录索引+表索引+页内偏移", sim: "virtualAddr" },
            { id: "stackMini", name: "栈", desc: "后进先出，push/pop 保存返回地址与局部量", sim: "stackMini" },
            { id: "textVideoMem", name: "文本显存", desc: "0xB8000 起，每字符 2 字节(字符+颜色)", sim: "textVideoMem" }
        ]
    },
    disk: {
        title: "💾 磁盘与文件系统",
        keywords: [
            { id: "ataLba", name: "ATA/LBA 寻址", desc: "用逻辑块号经 0x1F0-0x1F7 端口读扇区", sim: "ataLba" },
            { id: "sectorCluster", name: "扇区与簇", desc: "扇区(512B)是最小读写单位，簇是分配单位", sim: "sectorCluster" },
            { id: "diskStream", name: "磁盘流", desc: "在扇区之上提供按字节定位读取", sim: "diskStream" },
            { id: "fatTable", name: "FAT 表", desc: "簇链表：每项指向文件下一个簇", sim: "fatTable" },
            { id: "vfsMini", name: "VFS 虚拟文件系统", desc: "统一 fopen/fread 接口，下接多种文件系统", sim: "vfsMini" },
            { id: "fileDescriptor", name: "文件描述符", desc: "打开文件的整数句柄，索引描述符表", sim: "fileDescriptor" },
            { id: "pathParser", name: "路径解析", desc: "把 0:/dir/file 拆成驱动号+路径段链表", sim: "pathParser" }
        ]
    },
    taskcat: {
        title: "⚙️ 任务与程序",
        keywords: [
            { id: "tssMini", name: "TSS 任务状态段", desc: "保存 Ring0 栈指针，供特权级切换取内核栈", sim: "tssMini" },
            { id: "taskState", name: "任务现场", desc: "一套寄存器快照，切换时保存/恢复", sim: "taskState" },
            { id: "processMini", name: "进程", desc: "资源容器：内存映像+栈+关联任务", sim: "processMini" },
            { id: "contextSwitch", name: "上下文切换", desc: "保存当前任务现场、恢复下一个任务", sim: "contextSwitch" },
            { id: "multitask", name: "多任务轮转", desc: "在多个任务间切换实现并发执行", sim: "multitask" },
            { id: "elfStruct", name: "ELF 文件结构", desc: "头(魔数/入口)+程序头(可加载段)", sim: "elfStruct" },
            { id: "programLoad", name: "程序段加载", desc: "把可加载段映射到进程虚拟地址并设入口", sim: "programLoad" },
            { id: "linkerScript", name: "链接脚本", desc: "linker.ld 控制各段的虚拟地址与顺序", sim: "linkerScript" }
        ]
    },
    misc: {
        title: "🔧 其它基石概念",
        keywords: [
            { id: "bootProcess", name: "启动流程", desc: "上电→BIOS→读 0x7C00→校验 0xAA55→执行", sim: "bootProcess" },
            { id: "structurePeach", name: "C 结构体", desc: "把多个字段打包成一个整体连续存放", sim: "structurePeach" },
            { id: "linkedNode", name: "链表节点", desc: "data+next 指针串起离散内存", sim: "linkedNode" },
            { id: "keyboardScan", name: "PS2 扫描码", desc: "键盘按键产生的编码，需转 ASCII", sim: "keyboardScan" },
            { id: "keyBuffer", name: "键盘环形缓冲", desc: "环形队列暂存按键供用户态读取", sim: "keyBuffer" },
            { id: "asciiTable", name: "ASCII 编码", desc: "字符与数值的对应表，'0'=48,'A'=65", sim: "asciiTable" }
        ]
    }
};

if (typeof module !== 'undefined') module.exports = { KNOWLEDGE_DATA, PREREQUISITE_DATA };
