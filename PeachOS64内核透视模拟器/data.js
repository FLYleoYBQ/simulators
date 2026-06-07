/**
 * 数据配置 - 《手搓 OS 内核源码透视模拟器》（PeachOS 64 位 / Part 2）
 *
 * 课程来源：Daniel McCarthy《Developing a Multithreaded Kernel From Scratch · Part Two》
 * 源码透视对象：H:\全栈\短线程内核32位\64位源码\PeachOS64BitCourse\PeachOS64Bit\src（与 programs）
 *
 * 64 位特色（区别于 32 位 Part 1）：long mode、四级页表 PML4→PDPT→PD→PT、E820 内存探测、
 *   UEFI framebuffer 像素图形、GPT 多分区、独立 irq.c、lib/vector 动态数组、System V AMD64 调用约定。
 *
 * 字段约定（框架标准字段 num/name/level/concept/scenario/simulate/prereq/prereqSims 之外）：
 *   srcFile : 该知识点对应的真实 64 位源码相对路径；概念课为 null。
 *   srcLines: 对应源码物理行号区间 [起,止]；概念课为 null。data.js 内为后备值，
 *             codes/code-N-*.js 会以真实物理行号覆盖（app.js 优先取代码条目里的 srcLines）。
 *
 * 维护说明：
 *   - simulate 必须与某个 Simulators.xxx 函数名一致（在 simulators-N-*.js 中实现）。
 *   - prereqSims 引用的概念必须在 minisim.js 中真实实现，并与 PREREQUISITE_DATA 的 sim 字段对应。
 */

const KNOWLEDGE_DATA = {

    // ============ 模块一 · 引导与 long mode 之路（src/boot/boot.asm）============
    boot: {
        title: "🥾 模块一 · 引导与 long mode 之路",
        topics: {
            "course-intro": { num: "M1-01", name: "课程导览（Part 2）", level: "basic", concept: "从 32 位内核跨入 64 位：实模式→保护模式→long mode→四级页表→图形→GPT→多任务→用户态。", scenario: "建立 64 位内核全景认知。", simulate: "courseIntro64", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。先建立「裸机上电→BIOS→引导扇区→32 位→64 位长模式→C 内核」这条主线，后面每块代码都挂在这条线上。", prereqSims: ["bootSeq", "longModeMini"] },
            "bios-boot": { num: "M1-02", name: "BIOS 引导与 0x7C00", level: "basic", concept: "上电→BIOS 自检→把磁盘第一个扇区(512B)读到 0x7C00→校验 0xAA55→跳转执行。", scenario: "理解引导扇区从何而来。", simulate: "biosBoot64", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解 BIOS 把引导扇区加载到 0x7C00 并校验 0xAA55，是看懂 boot.asm 为何 ORG 0x7C00、结尾为何 dw 0xAA55 的前提。", prereqSims: ["bootSeq", "asmInstr64"] },
            "real-mode-start": { num: "M1-03", name: "实模式入口与段初始化", level: "basic", concept: "开机处于 16 位实模式：cli 关中断，把 ds/es/ss/fs 清零，设置 sp=0x7C00 准备栈。", scenario: "引导程序第一段代码。", simulate: "realModeStart", srcFile: "src/boot/boot.asm", srcLines: [60, 76], prereq: "需先理解 BIOS 引导。本节是 boot.asm 的 start/step2：远跳 0:step2 规整 CS，清各段寄存器，建立栈，是后续一切操作的起点。", prereqSims: ["realModeAddr", "segReg"] },
            "enable-a20": { num: "M1-04", name: "启用 A20 地址线", level: "intermediate", concept: "历史遗留：A20 默认关闭会让地址在 1MB 处回绕；通过端口 0x92 第 1 位置位打开。", scenario: "解锁 1MB 以上内存。", simulate: "enableA20Boot", srcFile: "src/boot/boot.asm", srcLines: [70, 73], prereq: "需先进入实模式。A20 是 8086 兼容遗留问题，不打开地址会在 1MB 回绕，本节用 in/out 操作端口 0x92 将其启用。", prereqSims: ["a20Mini", "portIO"] },
            "e820-probe": { num: "M1-05", name: "E820 内存探测", level: "advanced", concept: "用 BIOS int 0x15 / EAX=0xE820 逐条读取内存图（base/length/type），存到 0x7E00。", scenario: "64 位内核必须先知道有多少可用内存。", simulate: "e820Probe", srcFile: "src/boot/boot.asm", srcLines: [120, 148], prereq: "需先在实模式且能调用 BIOS。load_memory_map 反复调用 int 0x15(E820)，每次 24 字节记录一段物理内存，是 64 位多堆与按需分页的数据来源。", prereqSims: ["e820Mini", "asmInstr64"] },
            "gdt-setup-boot": { num: "M1-06", name: "引导期 GDT 与段描述符", level: "intermediate", concept: "进保护模式前先铺一张最小 GDT：空段 + 32 位代码段(0x9A) + 数据段(0x92)。", scenario: "保护模式寻址前提。", simulate: "gdtSetupBoot", srcFile: "src/boot/boot.asm", srcLines: [88, 116], prereq: "需先了解段的概念。本节在 boot.asm 内联定义 gdt_start/gdt_code/gdt_data 与 gdt_descriptor，是 lgdt 指令的加载目标。", prereqSims: ["gdtMini", "segSelector"] },
            "switch-pmode": { num: "M1-07", name: "切换到 32 位保护模式", level: "advanced", concept: "lgdt 加载 GDT → 置 CR0 的 PE 位 → 远跳 CODE_SEG:load32 刷新流水线进入 32 位。", scenario: "模式切换关键三步。", simulate: "switchPmode64", srcFile: "src/boot/boot.asm", srcLines: [80, 86], prereq: "需先备好 GDT。.load_protected 三步曲：lgdt、or cr0,1、jmp CODE_SEG:load32，把 CPU 从实模式推进 32 位保护模式（64 位前的中转站）。", prereqSims: ["protMode", "controlReg64"] },
            "ata-load-kernel": { num: "M1-08", name: "ATA 读盘装载内核", level: "advanced", concept: "保护模式下用 ATA 端口(0x1F0-0x1F7)按 LBA 把内核读到 0x100000，再跳过去。", scenario: "装载第二阶段内核。", simulate: "ataLoadKernel", srcFile: "src/boot/boot.asm", srcLines: [150, 210], prereq: "需先进入保护模式。load32 设好数据段后调用 ata_lba_read：选盘、发 LBA、发读命令、轮询 BSY/DRQ、rep insw 读 256 字/扇区，把内核搬到 1MB 处。", prereqSims: ["ataLba", "portIO"] },
            "boot-signature": { num: "M1-09", name: "引导扇区签名 0xAA55", level: "basic", concept: "用 times 把代码填充到 510 字节，结尾两字节写 0xAA55，BIOS 据此认定可引导。", scenario: "让 BIOS 接受引导扇区。", simulate: "bootSignature", srcFile: "src/boot/boot.asm", srcLines: [212, 214], prereq: "需先写过引导代码。times 510-($-$$) db 0 填充、dw 0xAA55 收尾，是 512 字节引导扇区的固定结尾，缺它 BIOS 不会引导。", prereqSims: ["bootSeq", "byteOrder"] }
        }
    },

    // ============ 模块二 · 进入 64 位长模式（src/kernel.asm、src/memory/paging/paging.asm）============
    longmode: {
        title: "🧬 模块二 · 进入 64 位长模式",
        topics: {
            "why-long-mode": { num: "M2-01", name: "为什么需要长模式", level: "intermediate", concept: "long mode 提供 64 位寄存器(rax/r8~r15)、48 位虚址、强制分页，是现代 x86-64 的运行模式。", scenario: "理解 64 位内核运行环境。", simulate: "whyLongMode", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解长模式相对 32 位的升级：更多更宽的寄存器、四级分页、System V AMD64 调用约定，是后面所有 64 位代码的运行前提。", prereqSims: ["longModeMini", "regs64"] },
            "four-level-paging": { num: "M2-02", name: "四级页表结构", level: "advanced", concept: "64 位分页四级：PML4→PDPT→PD→PT，每级 512 项；48 位虚址按 9+9+9+9+12 位拆分。", scenario: "理解长模式内存映射。", simulate: "fourLevelPagingIntro", srcFile: "src/kernel.asm", srcLines: [200, 220], prereq: "本节讲结构。对照 32 位两级(1024×1024)，64 位是四级(512×512×512×512)，进长模式前必须先建好这套表，CR3 指向 PML4。", prereqSims: ["fourLevelMini", "vaddr48"] },
            "build-page-tables": { num: "M2-03", name: "建立初始页表（2MB 大页）", level: "advanced", concept: "kernel.asm 静态铺设 PML4/PDPT/PD：PD 用 512 个 2MB 大页(标志 0x83)恒等映射首 1GB。", scenario: "长模式启用前的页表。", simulate: "buildInitPageTables", srcFile: "src/kernel.asm", srcLines: [205, 228], prereq: "需先理解四级页表。PML4_Table 指向 PDPT_TABLE、PDPT 指向 PD_Table、PD 用 %rep 512 生成 2MB 大页(Present|RW|PS)，恒等映射，供刚进长模式时直接用。", prereqSims: ["fourLevelMini", "pageEntry"] },
            "enter-long-mode": { num: "M2-04", name: "切入长模式 long_mode_entry", level: "advanced", concept: "把 PML4 基址写入 CR3，加载 64 位 GDT，正式以 64 位代码执行。", scenario: "长模式入口动作。", simulate: "enterLongMode", srcFile: "src/kernel.asm", srcLines: [48, 60], prereq: "需先建好页表。long_mode_entry 先 mov cr3,PML4_Table 换上四级页表，再 lgdt 加载 64 位 GDT，是 [BITS 64] 代码真正开始运行的地方。", prereqSims: ["controlReg64", "fourLevelMini"] },
            "reload-gdt-longmode": { num: "M2-05", name: "远跳刷新 64 位代码段", level: "advanced", concept: "push 段选择子 0x18 + 目标地址，retfq 远返回，把 CS 切到 64 位代码段。", scenario: "激活 long mode 代码段。", simulate: "reloadGdtLongmode", srcFile: "src/kernel.asm", srcLines: [62, 75], prereq: "需先加载 64 位 GDT。用 push 0x18 + push 标号 + retfq 这种「伪造远返回」方式刷新 CS，使其指向 long mode 代码段描述符，正式进入 64 位执行。", prereqSims: ["segSelector", "longModeMini"] },
            "setup-stack-seg": { num: "M2-06", name: "设置 64 位段寄存器与栈", level: "intermediate", concept: "把 ds/es/fs/gs/ss 设为长模式数据段(0x20)，rsp 指向高地址栈顶。", scenario: "准备 64 位运行栈。", simulate: "setupStackSeg", srcFile: "src/kernel.asm", srcLines: [50, 70], prereq: "需先进长模式。设置 64 位数据段选择子并把 rsp/rbp 指向 0x200000 栈区，是调用 C 函数(kernel_main)前必须备好的栈环境。", prereqSims: ["segReg", "sysvAbi"] },
            "pic-remap-longmode": { num: "M2-07", name: "long mode 下重映射 PIC", level: "advanced", concept: "向 0x20/0xA0 发 ICW1-4，把主从 8259 PIC 的中断号重映射到 0x20/0x28，再设掩码。", scenario: "硬件中断不与 CPU 异常冲突。", simulate: "picRemapLongmode", srcFile: "src/kernel.asm", srcLines: [82, 130], prereq: "需先进长模式。kernel.asm 用 out 向 PIC 命令/数据端口写初始化字(ICW)，把主 PIC 偏移设为 0x20、从设为 0x28，避开 CPU 前 32 个异常号。", prereqSims: ["picRemap", "portIO"] },
            "paging-load-cr3": { num: "M2-08", name: "paging_load_directory 写 CR3", level: "intermediate", concept: "C 调用约定下首参在 rdi，把它写入 CR3 即切换当前四级页表根(PML4)。", scenario: "切换地址空间。", simulate: "pagingLoadCr3", srcFile: "src/memory/paging/paging.asm", srcLines: [34, 40], prereq: "需先理解 CR3。paging_load_directory(uintptr_t* dir)：mov rax,rdi; mov cr3,rax; ret，按 System V AMD64 约定从 rdi 取参，是 paging_switch 的汇编底座。", prereqSims: ["controlReg64", "sysvAbi"] },
            "invlpg-tlb": { num: "M2-09", name: "TLB 失效 invlpg", level: "advanced", concept: "改了某个虚址映射后用 invlpg [addr] 让该页的 TLB 缓存失效，强制下次重查页表。", scenario: "保证页表修改即时生效。", simulate: "invlpgTlb", srcFile: "src/memory/paging/paging.asm", srcLines: [42, 46], prereq: "需先理解分页与缓存。paging_invalidate_tlb_entry(void* addr) 执行 invlpg [rdi]，避免 CPU 继续用旧的虚实映射缓存，是动态改页表后的必要收尾。", prereqSims: ["fourLevelMini", "pageEntry"] },
            "jump-kernel-main": { num: "M2-10", name: "跳入 C 的 kernel_main", level: "intermediate", concept: "汇编把 framebuffer 信息存好、PIC 配好后 jmp kernel_main，正式交棒给 C。", scenario: "asm 交棒给 C 内核。", simulate: "jumpKernelMain", srcFile: "src/kernel.asm", srcLines: [76, 135], prereq: "需先备好栈、段、页表、PIC。long_mode_new_gdt_complete 把 UEFI 传来的图形信息(rdi/edx/ecx/esi)存入 default_graphics_info，再 jmp kernel_main 进入 C 世界。", prereqSims: ["sysvAbi", "framebufferMem"] }
        }
    },

    // ============ 模块三 · 64 位 GDT 与段（src/gdt/gdt.c、gdt.asm、kernel.asm 内 GDT）============
    gdt: {
        title: "🧱 模块三 · 64 位 GDT 与段",
        topics: {
            "gdt-in-longmode": { num: "M3-01", name: "长模式下的 GDT", level: "intermediate", concept: "long mode 段基址/限长大多被忽略，但仍需代码/数据段描述符与特权级、L 位标记。", scenario: "理解 64 位分段的退化与保留。", simulate: "gdtInLongmode", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解 64 位下分段「形存实简」：平坦模型不再用段做内存隔离(交给分页)，但 CS 仍要选对 64 位代码段、Ring 由段决定。", prereqSims: ["gdtMini", "privRing"] },
            "gdt-entry-layout": { num: "M3-02", name: "GDT 描述符字节布局", level: "advanced", concept: "每个段描述符 8 字节：限长、基址分散字节 + 访问字节 + 标志位(含 L 长模式位)。", scenario: "看懂硬件要求的紧凑布局。", simulate: "gdtEntryLayout", srcFile: "src/kernel.asm", srcLines: [138, 230], prereq: "需先了解 GDT。kernel.asm 的 gdt: 段顺序为 空/32位码/32位数据/64位码(L位 0x20)/64位数据/用户码/用户数据/TSS×2，每项字节含义要逐字段对照。", prereqSims: ["gdtMini", "structPacked"] },
            "longmode-code-seg": { num: "M3-03", name: "64 位代码段描述符", level: "advanced", concept: "64 位代码段：访问字节 0x9A(可执行可读)、标志字节 0x20 置 L 位标明长模式。", scenario: "long mode 代码段的关键位。", simulate: "longmodeCodeSeg", srcFile: "src/kernel.asm", srcLines: [160, 168], prereq: "需先懂描述符布局。64-bit code segment 用 db 0x9A + db 0x20，其中 0x20 的 L 位是「这是 64 位段」的唯一标记，选择子 0x18 即指向它。", prereqSims: ["segSelector", "longModeMini"] },
            "user-segments": { num: "M3-04", name: "用户态代码/数据段", level: "advanced", concept: "用户段访问字节 0xFA/0xF2 含 DPL=3，选择子 0x2B/0x33（低 2 位 RPL=3）供 Ring3 使用。", scenario: "为运行用户进程铺段。", simulate: "userSegments", srcFile: "src/kernel.asm", srcLines: [170, 186], prereq: "需先懂特权级。64-bit user code(0xFA)/user data(0xF2) 段 DPL=3，config.h 里 USER_CODE_SEGMENT=0x2B、USER_DATA_SEGMENT=0x33，是 iretq 降权到 Ring3 时压入的 cs/ss。", prereqSims: ["privRing", "segSelector"] },
            "gdt-set-c": { num: "M3-05", name: "用 C 设置 GDT 项 gdt_set", level: "advanced", concept: "gdt_set 把 32 位基址拆成 base_first/base/base_24_31 三段，连同限长、访问字节、标志写入。", scenario: "可维护地填充 GDT。", simulate: "gdtSetC", srcFile: "src/gdt/gdt.c", srcLines: [30, 48], prereq: "需先懂描述符布局。gdt_set(entry,address,limit,access,flags) 校验地址在 32 位范围内，再把基址按 0-15/16-23/24-31 位分散写入硬件要求的字节槽。", prereqSims: ["structPacked", "gdtMini"] },
            "tss-desc-64": { num: "M3-06", name: "64 位 TSS 描述符（双表项）", level: "advanced", concept: "64 位 TSS 描述符占两个 GDT 项(16 字节)：基址扩展到 64 位，类型 0x89 标明可用 64 位 TSS。", scenario: "特权级切换的硬件支撑。", simulate: "tssDesc64", srcFile: "src/gdt/gdt.c", srcLines: [50, 80], prereq: "需先懂 GDT 与 TSS。gdt_set_tss 把 64 位 TSS 基址拆成 base0/1/2/3(共 64 位)填入两连续表项，type=0x89，是 64 位下 ltr 加载 TSS 的前提。", prereqSims: ["tssMini64", "structPacked"] },
            "gdt-load-asm": { num: "M3-07", name: "gdt_load 加载 GDTR", level: "intermediate", concept: "把 GDT 大小与基址填入 gdt_descriptor，再用 lgdt 指令装载到 GDTR 寄存器。", scenario: "让 CPU 认得新 GDT。", simulate: "gdtLoadAsm", srcFile: "src/gdt/gdt.asm", srcLines: [30, 42], prereq: "需先备好 GDT 数组。gdt_load 把传入的大小/地址写进 gdt_descriptor 结构，lgdt [gdt_descriptor] 装载，使 CPU 后续按这张表解释段选择子。", prereqSims: ["gdtMini", "asmInstr64"] },
            "tss-load-kernel": { num: "M3-08", name: "内核装载 TSS", level: "advanced", concept: "在 kernel_main 里设置 tss.rsp0=内核栈顶，gdt_set_tss 写描述符，ltr 加载 TSS 选择子。", scenario: "Ring3→Ring0 时 CPU 取内核栈。", simulate: "tssLoadKernel", srcFile: "src/kernel.c", srcLines: [200, 230], prereq: "需先懂 TSS 描述符。kernel_main 分配 1MB 内核栈，memset tss、设 rsp0/iopb_offset，gdt_set_tss 填第 7 个 GDT 项，tss_load(0x38) 装载，使中断从用户态进内核时切到内核栈。", prereqSims: ["tssMini64", "privRing"] }
        }
    },

    // ============ 模块四 · 中断系统（src/idt/idt.c、idt.asm、irq.c）============
    idt: {
        title: "⚡ 模块四 · 中断系统（IDT / IRQ）",
        topics: {
            "idt-explained-64": { num: "M4-01", name: "64 位 IDT 详解", level: "intermediate", concept: "长模式 IDT 每项 16 字节：偏移拆成 offset_1/2/3(共 64 位)、选择子、IST、类型属性。", scenario: "理解 64 位中断表项结构。", simulate: "idtExplained64", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。64 位中断门比 32 位(8 字节)更大(16 字节)：偏移扩到 64 位、新增 IST 字段，是下一节填充 IDT 的结构基础。", prereqSims: ["idtMini64", "isrFrame64"] },
            "idt-set": { num: "M4-02", name: "填充中断门 idt_set", level: "advanced", concept: "idt_set 把处理函数地址拆成 offset_1/2/3 写入门，选择子设内核 64 位码段，type_attr 区分门类型。", scenario: "登记一个中断处理入口。", simulate: "idtSet64", srcFile: "src/idt/idt.c", srcLines: [70, 90], prereq: "需先理解 64 位 IDT 结构。idt_set(interrupt_no,address) 把地址按 0-15/16-31/32-63 位分散写入 offset_1/2/3，selector 设 0x18，异常用 0x8E、其余 0xEE(DPL3)。", prereqSims: ["idtMini64", "segSelector"] },
            "idt-init": { num: "M4-03", name: "初始化 IDT 并 lidt", level: "advanced", concept: "memset 清表→批量 idt_set 全部 512 项→设 0 号除零、0x80 系统调用→注册异常回调→idt_load。", scenario: "让 CPU 知道中断去哪。", simulate: "idtInit64", srcFile: "src/idt/idt.c", srcLines: [120, 155], prereq: "需先实现 idt_set。idt_init 用 interrupt_pointer_table 批量填 512 个门，单独设 idt_zero 与 isr80h_wrapper，注册前 32 个异常处理与 0x20 时钟，最后 idt_load 装载 IDTR。", prereqSims: ["idtMini64", "isrFrame64"] },
            "interrupt-handler": { num: "M4-04", name: "通用中断分发 interrupt_handler", level: "advanced", concept: "中断进来先切内核页表→保存任务现场→查回调表执行→恢复任务页表→发 EOI(0x20)。", scenario: "中断的统一 C 入口。", simulate: "interruptHandler64", srcFile: "src/idt/idt.c", srcLines: [56, 70], prereq: "需先有 IDT 与任务。interrupt_handler(interrupt,frame) 先 kernel_page() 切内核地址空间，存当前任务现场，调对应 interrupt_callbacks[]，再 task_page() 切回并 outb(0x20,0x20) 通知 PIC。", prereqSims: ["isrFrame64", "picRemap"] },
            "idt-load-asm": { num: "M4-05", name: "idt_load 装载 IDTR", level: "intermediate", concept: "汇编 idt_load 接收 idtr_desc 指针(rdi)，用 lidt 把限长+基址装入 IDTR 寄存器。", scenario: "激活中断描述符表。", simulate: "idtLoadAsm", srcFile: "src/idt/idt.asm", srcLines: [30, 45], prereq: "需先备好 idtr_descriptor。idt_load 按 System V AMD64 从 rdi 取 IDTR 描述符地址，lidt [rdi] 装载，使 CPU 收到向量号时按 IDT 查门。", prereqSims: ["idtMini64", "sysvAbi"] },
            "irq-mask": { num: "M4-06", name: "IRQ 屏蔽与开启", level: "intermediate", concept: "通过读改写 PIC 数据端口的掩码位，按 IRQ 号(>=8 走从片)置/清对应位来开关该中断线。", scenario: "精细控制硬件中断。", simulate: "irqMask", srcFile: "src/idt/irq.c", srcLines: [30, 75], prereq: "需先重映射 PIC。IRQ_enable/IRQ_disable 判断 IRQ 属主片(0x21)还是从片(0xA1)，insb 读当前掩码，清/置对应位后 outb 写回，独立的 irq.c 是 64 位版相对 32 位的拆分。", prereqSims: ["picRemap", "portIO"] },
            "clock-interrupt": { num: "M4-07", name: "时钟中断与任务切换", level: "advanced", concept: "0x20 时钟中断回调发 EOI 后调用 task_next()，是抢占式多任务轮转的心跳。", scenario: "时间片驱动调度。", simulate: "clockInterrupt", srcFile: "src/idt/idt.c", srcLines: [100, 110], prereq: "需先注册中断回调与任务系统。idt_clock 在每次时钟 IRQ 触发时 outb(0x20,0x20) 发 EOI，再 task_next() 切到下一个任务，使多个进程轮流获得 CPU。", prereqSims: ["isrFrame64", "contextSwitch64"] },
            "isr80h-gate": { num: "M4-08", name: "int 0x80 系统调用门", level: "advanced", concept: "把 0x80 号门设为 DPL=3(type_attr 0xEE)，指向 isr80h_wrapper，允许 Ring3 主动触发陷入内核。", scenario: "用户态进内核的专用通道。", simulate: "isr80hGate", srcFile: "src/idt/idt.c", srcLines: [128, 132], prereq: "需先有 IDT。idt_set(0x80, isr80h_wrapper) 因 0x80>0x31 取 type_attr=0xEE(DPL3)，使用户进程能用 int 0x80 主动陷入内核请求服务，是系统调用的入口门。", prereqSims: ["int80Mini", "privRing"] }
        }
    },

    // ============ 模块五 · 内存管理（E820 多堆 + 四级分页，src/memory/）============
    memory: {
        title: "🧠 模块五 · 内存管理（E820 · 四级分页）",
        topics: {
            "e820-parse": { num: "M5-01", name: "解析 E820 内存图", level: "intermediate", concept: "从固定地址读取引导期存下的 E820 记录数与数组，遍历找出 type==1 的可用内存段。", scenario: "内核启动后清点可用内存。", simulate: "e820Parse", srcFile: "src/memory/memory.c", srcLines: [30, 95], prereq: "需先在引导期完成 E820 探测。e820_total_entries 读 0x210000 处的条目数，e820_entry/e820_largest_free_entry/e820_total_accessible_memory 遍历 0x210008 的记录数组，是多堆划分的依据。", prereqSims: ["e820Mini", "memLayout64"] },
            "paging-desc-new": { num: "M5-02", name: "创建四级页表描述符", level: "advanced", concept: "paging_desc_new 校验 map level，kzalloc 一个 desc 并分配 PML4 项表，作为一套地址空间。", scenario: "为内核或进程建独立地址空间。", simulate: "pagingDescNew", srcFile: "src/memory/paging/paging.c", srcLines: [140, 165], prereq: "需先理解四级页表。paging_desc_new(PAGING_MAP_LEVEL_4) 分配 paging_desc 与 paging_pml4_entries(512 项 PML4)，是「一个进程一套页表」的载体，区别于 32 位的 4GB chunk。", prereqSims: ["fourLevelMini", "pageEntry"] },
            "paging-map": { num: "M5-03", name: "四级映射 paging_map", level: "advanced", concept: "把虚址拆成 PML4/PDPT/PD/PT 四个 9 位索引，逐级缺则建表，最终页表项填物理页与标志。", scenario: "建立一个虚拟页→物理页映射。", simulate: "pagingMap", srcFile: "src/memory/paging/paging.c", srcLines: [175, 250], prereq: "需先有页表描述符。paging_map(desc,virt,phys,flags) 用 (va>>39/30/21/12)&0x1FF 取四级索引，沿途 kzalloc 缺失的下级表，最后置 pt_entry 的 address/present/rw/user 位。", prereqSims: ["fourLevelMini", "vaddr48"] },
            "paging-map-range": { num: "M5-04", name: "区间映射 paging_map_to", level: "intermediate", concept: "校验虚址/物理址按 4KB 对齐后，按页数循环调用 paging_map 把一段连续物理内存映射进去。", scenario: "批量映射内核镜像、栈、framebuffer。", simulate: "pagingMapTo", srcFile: "src/memory/paging/paging.c", srcLines: [255, 305], prereq: "需先实现 paging_map。paging_map_to(desc,virt,phys,phys_end,flags) 计算总页数后 paging_map_range 逐页映射，要求三个地址都 4KB 对齐，是映射整段内存的高层接口。", prereqSims: ["pageEntry", "memLayout64"] },
            "map-e820-regions": { num: "M5-05", name: "映射全部 E820 区域", level: "advanced", concept: "先恒等映射首 1MB，再遍历 E820 可用段、对齐后逐段恒等映射，让整个物理内存可访问。", scenario: "内核初始化完整地址空间。", simulate: "mapE820Regions", srcFile: "src/memory/paging/paging.c", srcLines: [265, 295], prereq: "需先能解析 E820 并实现区间映射。paging_map_e820_memory_regions 把每个 type==1 的内存段对齐后 paging_map_to 恒等映射，使内核能直接用物理地址访问全部 RAM。", prereqSims: ["e820Mini", "fourLevelMini"] },
            "paging-get-phys": { num: "M5-06", name: "虚址翻译为物理址", level: "advanced", concept: "paging_get 沿四级表查到页表项，paging_get_physical_address 取物理基址 + 页内偏移(低 12 位)。", scenario: "调试与跨地址空间拷贝。", simulate: "pagingGetPhys", srcFile: "src/memory/paging/paging.c", srcLines: [310, 360], prereq: "需先实现映射。paging_get 逐级取 pml4/pdpt/pd/pt 项(空则返回 NULL)，paging_get_physical_address 把 pt 项地址<<12 加上 va&0xFFF 得到完整物理地址，是 copy_string_from_task 等跨页表操作的基础。", prereqSims: ["vaddr48", "fourLevelMini"] },
            "paging-switch": { num: "M5-07", name: "切换地址空间 paging_switch", level: "intermediate", concept: "记录当前 desc，把 PML4 表首地址交给 paging_load_directory 写入 CR3，切换整个地址空间。", scenario: "任务切换时换页表。", simulate: "pagingSwitch64", srcFile: "src/memory/paging/paging.c", srcLines: [130, 138], prereq: "需先有页表描述符与 paging_load_directory。paging_switch(desc) 更新 current_paging_desc 并把 &desc->pml->entries[0] 写入 CR3，每次 task_switch 都会调用它切到目标进程的地址空间。", prereqSims: ["controlReg64", "contextSwitch64"] },
            "multiheap": { num: "M5-08", name: "多堆管理 multiheap", level: "advanced", concept: "64 位把多个物理内存段做成多个 heap 串成链表，分配时逐堆尝试，支持分页去碎片。", scenario: "管理分散的大块物理内存。", simulate: "multiheapAlloc", srcFile: "src/memory/heap/multiheap.c", srcLines: [38, 75], prereq: "需先理解堆与 E820。multiheap_new/multiheap_add 把各内存段封装成 multiheap_single_heap 链表，multiheap_alloc 逐堆 heap_malloc，是 64 位相对 32 位单堆的升级(应对内存段不连续)。", prereqSims: ["heapAlloc", "linkedNode64"] },
            "multiheap-paging": { num: "M5-09", name: "分页去碎片二次分配", level: "advanced", concept: "首遍分配失败时，用分页把多个物理碎片块映射成连续虚拟内存，再返回这段虚址。", scenario: "物理碎片化下仍分配大块。", simulate: "multiheapPaging", srcFile: "src/memory/heap/multiheap.c", srcLines: [330, 380], prereq: "需先实现多堆与分页。multiheap_alloc_second_pass 在物理不连续时，逐块 heap_zalloc 物理页并 paging_map 到连续虚址，把碎片「拼」成连续内存，是 palloc 的高级能力。", prereqSims: ["fourLevelMini", "heapAlloc"] }
        }
    },

    // ============ 模块六 · 图形子系统（src/graphics/，64 位独有亮点）============
    graphics: {
        title: "🖼️ 模块六 · 图形子系统（framebuffer）",
        topics: {
            "framebuffer-intro": { num: "M6-01", name: "UEFI framebuffer 原理", level: "intermediate", concept: "64 位用像素 framebuffer 取代 0xB8000 文本模式：每像素含 RGB 分量，按 (y×scanline+x) 寻址。", scenario: "理解图形输出的物理基础。", simulate: "framebufferIntro", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解 framebuffer 是一大块像素内存(每像素 4 字节 RGB)，写某个像素就是往 framebuffer[(y×pixels_per_scanline)+x] 赋值，是 32 位文本模式的彻底升级。", prereqSims: ["framebufferMem", "pixelRGB"] },
            "graphics-setup": { num: "M6-02", name: "初始化图形系统 graphics_setup", level: "advanced", concept: "保存真实 framebuffer 参数，分配后备缓冲并映射到真实显存，初始化主 graphics_info 与子节点向量。", scenario: "图形子系统启动。", simulate: "graphicsSetup", srcFile: "src/graphics/graphics.c", srcLines: [430, 490], prereq: "需先有分页与 vector。graphics_setup 记录分辨率/scanline，kzalloc 后备 framebuffer 并 paging_map_to 到真实显存，建 children 向量、清屏、加载图像格式，是一切绘制的前提。", prereqSims: ["framebufferMem", "vectorMini"] },
            "draw-pixel": { num: "M6-03", name: "绘制像素 graphics_draw_pixel", level: "intermediate", concept: "边界检查后把像素写入该 graphics 的本地 pixels 缓冲对应下标，支持 ignore 颜色跳过。", scenario: "最小绘制单元。", simulate: "drawPixel", srcFile: "src/graphics/graphics.c", srcLines: [150, 175], prereq: "需先初始化图形系统。graphics_draw_pixel(g,x,y,pixel) 先比对 ignore_color、再 x<width&&y<height 边界检查，最后 pixels[y*width+x]=pixel，所有更高层绘制(矩形/字符/图像)都落到它。", prereqSims: ["pixelRGB", "framebufferMem"] },
            "paste-framebuffer": { num: "M6-04", name: "合成到屏幕 framebuffer", level: "advanced", concept: "把某 graphics 的局部像素按透明键裁剪后逐行拷到屏幕真实 framebuffer 的目标坐标。", scenario: "把图层合成到真实显示。", simulate: "pasteFramebuffer", srcFile: "src/graphics/graphics.c", srcLines: [58, 145], prereq: "需先能画像素。graphics_paste_pixels_to_framebuffer 裁剪源/目标矩形、逐行逐像素判断 transparency_key 是否跳过，再写 screen->framebuffer，是窗口/终端刷新的核心。", prereqSims: ["pixelRGB", "framebufferMem"] },
            "font-load": { num: "M6-05", name: "位图字体加载 font_load", level: "advanced", concept: "从 BMP 字体图按字符网格逐像素提取，非黑像素置位生成每字符位图，缓存进 loaded_fonts。", scenario: "把图片字模变成可绘制字体。", simulate: "fontLoad", srcFile: "src/graphics/font.c", srcLines: [55, 130], prereq: "需先有图像加载。font_load_from_image 按 pixel_width×height 切分字体图，遍历每字符每像素，非黑则在 character_data 对应 bit 置 1，font_create 封装成 font，是文字渲染的数据来源。", prereqSims: ["bitmapFont", "pixelRGB"] },
            "font-draw": { num: "M6-06", name: "绘制字符 font_draw", level: "advanced", concept: "按字符位图逐 bit 检查，置位的 bit 调 graphics_draw_pixel 画点，再把该区域刷到屏幕。", scenario: "在图形上画出一个字符。", simulate: "fontDraw", srcFile: "src/graphics/font.c", srcLines: [180, 220], prereq: "需先加载字体。font_draw_from_index 遍历字符位图 width×height 个 bit，置位处 graphics_draw_pixel 画 font_color，最后 graphics_redraw_graphics_to_screen 刷新，font_draw_text 循环它画整串字符串。", prereqSims: ["bitmapFont", "asciiTable64"] },
            "terminal-create": { num: "M6-07", name: "图形终端 terminal_create", level: "advanced", concept: "在 framebuffer 上划一块区域当文本终端：记录字体、光标行列、保存背景，挂入终端向量。", scenario: "在像素屏上模拟文本终端。", simulate: "terminalCreate", srcFile: "src/graphics/terminal.c", srcLines: [55, 110], prereq: "需先有字体与图形。terminal_create 在 graphics 上按 bounds 建终端，记录 font/font_color/光标，terminal_background_save 备份区域背景，是 print() 能在图形界面输出文字的容器。", prereqSims: ["bitmapFont", "vectorMini"] },
            "terminal-write": { num: "M6-08", name: "终端写字符与换行", level: "advanced", concept: "处理 \\n 换行、退格，普通字符算出绝对像素坐标 font_draw 后推进光标，到边界自动折行。", scenario: "终端逐字符输出。", simulate: "terminalWrite", srcFile: "src/graphics/terminal.c", srcLines: [330, 365], prereq: "需先创建终端。terminal_write 按字体宽高把光标行列换算成绝对像素坐标，调 font_draw 画字符，再 terminal_update_position_after_draw 推进光标并处理折行/回卷。", prereqSims: ["bitmapFont", "asciiTable64"] }
        }
    },

    // ============ 模块七 · 磁盘与 GPT 分区（src/disk/）============
    disk: {
        title: "💽 模块七 · 磁盘与 GPT 分区",
        topics: {
            "ata-read-sector": { num: "M7-01", name: "ATA 读扇区 disk_read_sector", level: "advanced", concept: "轮询 0x1F7 状态，向 ATA 端口发 LBA 与扇区数、读命令 0x20，按字逐扇区 insw 读入缓冲。", scenario: "C 层物理读盘。", simulate: "ataReadSector", srcFile: "src/disk/disk.c", srcLines: [44, 92], prereq: "需先懂端口 I/O。disk_read_sector 先等 BSY 清，outb 选盘/扇区数/LBA、发 0x20 命令，再轮询 DRQ、每扇区 insw 256 字到 buf，是文件系统的最底层读取。", prereqSims: ["ataLba", "portIO"] },
            "disk-abstraction": { num: "M7-02", name: "磁盘抽象与虚拟盘", level: "intermediate", concept: "把磁盘抽象成 struct disk(类型/扇区大小/起止 LBA/文件系统)，真实盘与 GPT 分区都是 disk。", scenario: "统一管理真实盘与分区。", simulate: "diskAbstraction", srcFile: "src/disk/disk.c", srcLines: [94, 135], prereq: "需先能读扇区。disk_create_new 创建 disk(type 可为 REAL 或 PARTITION)、分配 id、fs_resolve 探测文件系统，push 进 disk_vector，是 64 位多分区(每分区一块虚拟盘)的基础。", prereqSims: ["sectorCluster", "vectorMini"] },
            "disk-read-block": { num: "M7-03", name: "分区相对寻址 disk_read_block", level: "intermediate", concept: "把分区内相对 LBA 加上分区 starting_lba 得到绝对 LBA，并做越界检查后调 disk_read_sector。", scenario: "让每个分区像独立盘一样寻址。", simulate: "diskReadBlock", srcFile: "src/disk/disk.c", srcLines: [165, 185], prereq: "需先有磁盘抽象。disk_read_block(idisk,lba,total,buf) 用 starting_lba+lba 算绝对扇区，校验不越界到别的分区，再 disk_read_sector，是 GPT 多分区隔离访问的关键。", prereqSims: ["sectorCluster", "ataLba"] },
            "gpt-header": { num: "M7-04", name: "读取 GPT 分区表头", level: "advanced", concept: "从 LBA1 读 GPT 头，校验 'EFI PART' 签名，取出分区项数组的起始 LBA、项数与项大小。", scenario: "识别 GPT 磁盘。", simulate: "gptHeader", srcFile: "src/disk/gpt.c", srcLines: [40, 60], prereq: "需先能读扇区。gpt_partition_table_header_read 读 LBA1 的 GPT 头到结构体，gpt_init 比对 GPT_SIGNATURE，确认这是 GPT 盘(取代 32 位单盘 MBR)。", prereqSims: ["gptMini", "sectorCluster"] },
            "gpt-mount": { num: "M7-05", name: "挂载 GPT 各分区为虚拟盘", level: "advanced", concept: "用磁盘流从分区项数组起始处逐条读分区项，GUID 非空则 disk_create_new 挂为一块虚拟盘。", scenario: "把 GPT 分区变成可用磁盘。", simulate: "gptMount", srcFile: "src/disk/gpt.c", srcLines: [62, 110], prereq: "需先读到 GPT 头并有磁盘流。gpt_mount_partitions 用 diskstreamer 定位到 guid_array_lba_start，循环读 entry_size 的分区项，跳过全零 GUID，其余按 starting/ending_lba 创建 PARTITION 类型虚拟盘。", prereqSims: ["gptMini", "diskStream"] },
            "disk-stream": { num: "M7-06", name: "磁盘流 disk_stream", level: "intermediate", concept: "在按扇区读的盘上提供按任意字节偏移读取：算出扇区与偏移，跨扇区递归续读。", scenario: "按字节读结构体而非整扇区。", simulate: "diskStream64", srcFile: "src/disk/streamer.c", srcLines: [55, 95], prereq: "需先能读块。diskstreamer_read 把 pos 拆成 sector+offset，读该扇区后从 offset 拷 total 字节，溢出扇区则递归续读，让上层(GPT/FAT)能按字节读结构体，屏蔽 512 边界。", prereqSims: ["diskStream", "sectorCluster"] },
            "disk-search-init": { num: "M7-07", name: "磁盘枚举初始化", level: "basic", concept: "建 disk_vector，创建 0 号真实盘(REAL)，后续 gpt_init 再把分区追加进来。", scenario: "内核启动时枚举磁盘。", simulate: "diskSearchInit", srcFile: "src/disk/disk.c", srcLines: [137, 155], prereq: "需先有磁盘抽象与 vector。disk_search_and_init 新建 disk_vector 并 disk_create_new(REAL,...) 注册主盘，是 kernel_main 里磁盘子系统的入口，之后 gpt_init 挂分区。", prereqSims: ["vectorMini", "sectorCluster"] }
        }
    },

    // ============ 模块八 · 文件系统（src/fs/，VFS + FAT16 + 多分区路径）============
    fs: {
        title: "💾 模块八 · 文件系统（VFS · FAT16）",
        topics: {
            "vfs-layer-64": { num: "M8-01", name: "VFS 虚拟文件系统层", level: "intermediate", concept: "VFS 用函数指针(resolve/open/read/seek/stat/close)统一各文件系统，下接 FAT16 等具体实现。", scenario: "一套 fopen 调用任意文件系统。", simulate: "vfsLayer64", srcFile: "src/fs/file.c", srcLines: [40, 75], prereq: "本节讲抽象。fs_load/fs_insert_filesystem 把 fat16_init() 注册进 filesystems[] 数组，fs_resolve 遍历找能识别该盘的驱动，是「磁盘换格式上层无感」的关键。", prereqSims: ["vfsMini", "fileDescriptor"] },
            "path-parser-64": { num: "M8-02", name: "路径解析器（多分区）", level: "intermediate", concept: "把 0:/dir/file 或 @:/file 拆成驱动号+路径段链表；@ 解析为主文件系统盘。", scenario: "解析跨分区文件路径。", simulate: "pathParser64", srcFile: "src/fs/pparser.c", srcLines: [44, 120], prereq: "需先有磁盘抽象。pathparser_parse 校验 N:/ 或 @:/ 格式，pathparser_get_drive_by_path 把 @ 映射到 disk_primary_fs_disk，再逐段切成 path_part 链表，是 fopen 定位文件的第一步。", prereqSims: ["pathParser", "linkedNode64"] },
            "fat16-resolve": { num: "M8-03", name: "FAT16 识别 fat16_resolve", level: "advanced", concept: "读引导扇区到 fat_header，校验扩展头 signature==0x29，读根目录，确认是 FAT16 盘。", scenario: "VFS 认领磁盘。", simulate: "fat16Resolve", srcFile: "src/fs/fat/fat16.c", srcLines: [280, 330], prereq: "需先有磁盘流与 VFS。fat16_resolve 用 diskstreamer 读 fat_private->header，校验 0x29 签名，fat16_get_root_directory 读根目录项，成功则把 fat16_fs 挂到 disk->filesystem。", prereqSims: ["fatTable", "vfsMini"] },
            "fat16-structures": { num: "M8-04", name: "FAT16 结构体建模", level: "advanced", concept: "定义 32 字节目录项、fat_header、fat_item(文件或目录)、fat_file_descriptor 等核心结构。", scenario: "FAT16 数据建模。", simulate: "fat16Structures", srcFile: "src/fs/fat/fat16.c", srcLines: [50, 130], prereq: "需先理解 FAT。fat_directory_item(文件名/簇号/大小)、fat_header(BPB)、统一的 fat_item、fat_private(根目录+流) 都用 __attribute__((packed)) 精确匹配磁盘布局。", prereqSims: ["fatTable", "structPacked"] },
            "fat16-cluster-chain": { num: "M8-05", name: "FAT 簇链跟随", level: "advanced", concept: "按偏移算出要跳过几个簇，沿 FAT 表逐项取下一簇号，0xFFF8+ 表示链尾。", scenario: "把分散的簇串成文件。", simulate: "fat16ClusterChain", srcFile: "src/fs/fat/fat16.c", srcLines: [430, 480], prereq: "需先懂 FAT 结构。fat16_get_cluster_for_offset 按 offset/簇大小算 clusters_ahead，fat16_get_fat_entry 逐个读 FAT 表项跟随簇链，遇 >=0xFFF8 即文件结束，是读文件的寻址核心。", prereqSims: ["fatTable", "diskStream"] },
            "fat16-resolver": { num: "M8-06", name: "按路径定位 fat_item", level: "advanced", concept: "在根目录按名字找首段，若为目录则进入下一级，沿路径段链逐级定位到目标 fat_item。", scenario: "把路径解析成具体文件/目录。", simulate: "fat16Resolver", srcFile: "src/fs/fat/fat16.c", srcLines: [600, 640], prereq: "需先有路径解析与簇链。fat16_get_directory_entry 用 fat16_find_item_in_directory 在根目录找 path->part，是目录则 fat16_load_fat_directory 进入下级，沿 path_part 链一路定位，是 fopen 的查找内核。", prereqSims: ["pathParser", "fatTable"] },
            "vfs-fopen-64": { num: "M8-07", name: "VFS fopen 打开文件", level: "advanced", concept: "解析路径→取磁盘→校验模式→调驱动 open→分配 file_descriptor 返回整数句柄。", scenario: "打开文件统一入口。", simulate: "vfsFopen64", srcFile: "src/fs/file.c", srcLines: [150, 230], prereq: "需先有 VFS 与路径解析。fopen 用 pathparser_parse 拆路径、disk_get 取盘、file_get_mode_by_string 解析模式，调 disk->filesystem->open(即 fat16_open)，file_new_descriptor 分配从 1 起的句柄返回。", prereqSims: ["vfsMini", "fileDescriptor"] },
            "vfs-fread-64": { num: "M8-08", name: "VFS fread 读文件", level: "advanced", concept: "由 fd 找到描述符与驱动，委托其 read 沿簇链按 disk_stream 把 size×nmemb 字节读入缓冲。", scenario: "读文件内容统一入口。", simulate: "vfsFread64", srcFile: "src/fs/file.c", srcLines: [300, 320], prereq: "需先实现 fopen 与簇链。fread 由 file_get_descriptor 找驱动，调 fat16_read：循环 nmemb 次 fat16_read_internal 沿簇链用 disk_stream 读数据，更新 pos，把分散簇拼成连续文件流。", prereqSims: ["fatTable", "diskStream"] }
        }
    },

    // ============ 模块九 · 任务与进程（64 位现场 r8~r15，src/task/）============
    task: {
        title: "⚙️ 模块九 · 任务与进程",
        topics: {
            "task-foundations-64": { num: "M9-01", name: "64 位任务结构", level: "advanced", concept: "task 保存 64 位寄存器现场(rip/rsp/rflags/cs/ss/rax~rsi 等)、关联进程页表，链入任务链表。", scenario: "可调度执行流的载体。", simulate: "taskFoundations64", srcFile: "src/task/task.c", srcLines: [48, 95], prereq: "需先懂进程与分页。task_new 分配 task、task_init 设 rip=程序入口、ss/cs=用户段、rsp=用户栈顶，链入 task_head/tail，64 位现场比 32 位多了 r8~r15，是「一个可被切换的执行流」。", prereqSims: ["taskState64", "regs64"] },
            "task-save-state": { num: "M9-02", name: "保存任务现场", level: "advanced", concept: "中断发生时把 interrupt_frame 里的 64 位寄存器快照拷进 task->registers，供之后恢复。", scenario: "切走前保存现场。", simulate: "taskSaveState", srcFile: "src/task/task.c", srcLines: [165, 185], prereq: "需先有任务结构与中断帧。task_save_state 把 frame 的 ip/cs/flags/rsp/ss/rax/rbp/rbx/rcx/rdi/rdx/rsi 逐一存入 task->registers，是中断/系统调用进内核时第一步，确保稍后能原样恢复。", prereqSims: ["isrFrame64", "taskState64"] },
            "task-return": { num: "M9-03", name: "iretq 降权返回用户态", level: "advanced", concept: "在栈上伪造 SS/RSP/RFLAGS/CS/RIP 帧，恢复通用寄存器后 iretq 跳到 Ring3 执行用户代码。", scenario: "内核态切到用户态。", simulate: "taskReturn", srcFile: "src/task/task.asm", srcLines: [35, 60], prereq: "需先保存好现场。task_return(regs) 按 iretq 要求 push 用户 ss/rsp/rflags(置 IF)/cs(0x2B)/rip，restore_general_purpose_registers 恢复 rsi~rdi，iretq 一步降到 Ring3，是真正「跑用户代码」的动作。", prereqSims: ["taskState64", "privRing"] },
            "context-switch-64": { num: "M9-04", name: "上下文切换 task_switch", level: "advanced", concept: "把 current_task 指向目标任务，并 paging_switch 切到它的页表，再 task_return 恢复现场。", scenario: "多任务轮转核心。", simulate: "contextSwitch64sim", srcFile: "src/task/task.c", srcLines: [130, 160], prereq: "需先有任务与分页切换。task_switch(task) 设 current_task 并 paging_switch(task 的页表)，task_next 取下一任务后 task_return 恢复其寄存器，时钟中断驱动它实现抢占式多任务。", prereqSims: ["contextSwitch64", "taskState64"] },
            "process-foundations": { num: "M9-05", name: "进程结构与加载", level: "advanced", concept: "process 持有独立页表、程序映像(binary/ELF)、栈、文件句柄、内存分配表，是资源容器。", scenario: "区分进程(资源)与任务(执行流)。", simulate: "processFoundations64", srcFile: "src/task/process.c", srcLines: [560, 640], prereq: "需先有任务系统。process_load_for_slot 分配 process、process_load_data 读程序、kzalloc 栈、paging_desc_new 建独立四级页表、process_map_memory 映射、task_new 建任务，是「磁盘程序→可运行进程」的总装。", prereqSims: ["processMini", "taskState64"] },
            "process-map-memory": { num: "M9-06", name: "进程地址空间映射", level: "advanced", concept: "先映射全部 E820 物理内存，再按文件类型映射 ELF 各段或二进制镜像，最后映射用户栈。", scenario: "为进程铺好虚拟内存。", simulate: "processMapMemory", srcFile: "src/task/process.c", srcLines: [690, 730], prereq: "需先有分页与进程结构。process_map_memory 调 paging_map_e820_memory_regions 铺底，再按 ELF/BINARY 分别 process_map_elf/binary 映射程序段，最后把用户栈映射到 0x3FF000 附近，每个进程一套独立映射。", prereqSims: ["fourLevelMini", "programLoad"] },
            "task-get-stack-item": { num: "M9-07", name: "跨页表读用户栈参数", level: "advanced", concept: "切到任务页表读其用户栈上第 index 个参数，再切回内核页表，安全取系统调用参数。", scenario: "系统调用取用户传参。", simulate: "taskGetStackItem", srcFile: "src/task/task.c", srcLines: [300, 320], prereq: "需先有任务与页表切换。task_get_stack_item 先 task_page_task 切到用户地址空间，从 rsp[index] 取栈上参数，再 kernel_page 切回内核，是 isr80h 命令从用户栈安全取参的工具。", prereqSims: ["contextSwitch64", "sysvAbi"] },
            "copy-string-from-task": { num: "M9-08", name: "跨地址空间拷贝字符串", level: "advanced", concept: "临时把内核缓冲映射进任务页表，切到任务页表拷字符串，再切回并还原映射。", scenario: "从用户态安全取文件名等字符串。", simulate: "copyStringFromTask", srcFile: "src/task/task.c", srcLines: [187, 230], prereq: "需先懂虚实地址翻译。copy_string_from_task 用 paging_get 取临时页旧项、临时映射成可读写、task_page_task 切到用户页表 strncpy、kernel_page 切回再还原映射，解决「内核与用户不在同一地址空间」的拷贝难题。", prereqSims: ["vaddr48", "contextSwitch64"] }
        }
    },

    // ============ 模块十 · 系统调用与用户态（src/isr80h/、src/idt/）============
    syscall: {
        title: "📞 模块十 · 系统调用与用户态",
        topics: {
            "syscall-why": { num: "M10-01", name: "为什么需要系统调用", level: "intermediate", concept: "Ring3 用户程序无权直接碰硬件，必须经 int 0x80 软中断陷入内核请求服务。", scenario: "理解用户态与内核的边界。", simulate: "syscallWhy", srcFile: null, srcLines: null, prereq: "本节为概念讲解，无对应源码。理解用户程序想打印、读键盘、申请内存都得「请内核代劳」，于是用一道受控的软中断入口(int 0x80)，这正是系统调用的动机。", prereqSims: ["int80Mini", "privRing"] },
            "isr80h-handler": { num: "M10-02", name: "系统调用总处理 isr80h_handler", level: "advanced", concept: "陷入后切内核页表、保存任务现场，按命令号查表分发到对应处理函数，返回值放 rax。", scenario: "int 0x80 的 C 入口。", simulate: "isr80hHandler", srcFile: "src/idt/idt.c", srcLines: [195, 230], prereq: "需先有 0x80 门与任务。isr80h_handler(command,frame) 先 kernel_page、task_current_save_state，再 isr80h_handle_command 查 isr80h_commands[] 调对应函数，task_page 切回，结果经 rax 返回用户。", prereqSims: ["int80Mini", "isrFrame64"] },
            "register-commands": { num: "M10-03", name: "注册系统调用命令表", level: "advanced", concept: "把命令号 0~15 与处理函数(sum/print/getkey/malloc/fopen...)登记进 isr80h_commands 指针表。", scenario: "建立系统调用分发表。", simulate: "registerCommands", srcFile: "src/isr80h/isr80h.c", srcLines: [35, 55], prereq: "需先有命令分发机制。isr80h_register_commands 用 isr80h_register_command 把 16 个系统调用(SYSTEM_COMMAND0_SUM ~ 15_REALLOC)挂到函数指针表，按用户传入的命令号查表执行。", prereqSims: ["int80Mini", "sysvAbi"] },
            "command-process-load": { num: "M10-04", name: "命令：加载并启动进程", level: "advanced", concept: "从用户栈取文件名，拼成 0:/ 路径，process_load_switch 加载进程并 task_return 切过去运行。", scenario: "用户程序启动另一个程序。", simulate: "commandProcessLoad", srcFile: "src/isr80h/process.c", srcLines: [40, 70], prereq: "需先有进程加载与跨页表取参。isr80h_command6_process_load_start 用 copy_string_from_task 取文件名、process_load_switch 建进程、task_switch+task_return 跳进新进程，是 shell 启动程序的内核侧实现。", prereqSims: ["processMini", "contextSwitch64"] },
            "command-system-run": { num: "M10-05", name: "命令：按参数运行系统命令", level: "advanced", concept: "取用户传入的 command_argument 链，按程序名以 @:/ 加载进程并注入参数后运行。", scenario: "shell 带参运行程序。", simulate: "commandSystemRun", srcFile: "src/isr80h/process.c", srcLines: [72, 105], prereq: "需先有进程加载与参数注入。isr80h_command7_invoke_system_command 取参数链首项当程序名、@:/ 路径 process_load_switch、process_inject_arguments 注入 argv，再切过去，是「shell 解析命令行并执行」的内核侧。", prereqSims: ["processMini", "programLoad"] },
            "command-exit": { num: "M10-06", name: "命令：进程退出 exit", level: "advanced", concept: "终止当前进程、回收其资源，task_next 切到下一个任务继续运行。", scenario: "程序运行结束清理。", simulate: "commandExit", srcFile: "src/isr80h/process.c", srcLines: [115, 125], prereq: "需先有进程终止与调度。isr80h_command9_exit 调 process_terminate 释放当前进程的内存/页表/文件句柄，再 task_next 切到下一任务，是用户程序 return/exit 后内核的收尾。", prereqSims: ["processMini", "contextSwitch64"] },
            "process-fread": { num: "M10-07", name: "进程态文件读取校验", level: "advanced", concept: "校验用户给的缓冲地址属于该进程合法内存，翻译成物理地址后调 VFS fread。", scenario: "系统调用读文件的安全封装。", simulate: "processFread", srcFile: "src/task/process.c", srcLines: [880, 915], prereq: "需先有 VFS fread 与进程内存表。process_fread 先 process_validate_memory_or_terminate 校验目标缓冲在进程分配范围内(否则终止进程)，再 task_virtual_address_to_physical 转物理址，最后 fread，防止用户传非法指针。", prereqSims: ["fileDescriptor", "vaddr48"] },
            "user-syscall-stub": { num: "M10-08", name: "用户态系统调用桩 peachos.asm", level: "intermediate", concept: "用户库把每个系统调用包装成函数：命令号入 rax、参数压栈、int 0x80、清栈返回。", scenario: "用户程序如何发起系统调用。", simulate: "userSyscallStub", srcFile: "programs/stdlib/src/peachos.asm", srcLines: [55, 75], prereq: "需先理解 int 0x80。peachos.asm 里 print/peachos_malloc/peachos_fopen 等把命令号放 rax、参数 push qword、int 0x80 触发，返回后 add rsp 清栈，是用户态对系统调用的封装(64 位用 rax 与栈传参)。", prereqSims: ["int80Mini", "sysvAbi"] }
        }
    },

    // ============ 模块十一 · ELF64 加载与用户程序（src/loader/、programs/）============
    userland: {
        title: "🧩 模块十一 · ELF64 加载与用户程序",
        topics: {
            "elf64-format": { num: "M11-01", name: "ELF64 文件格式", level: "intermediate", concept: "ELF64 头含魔数 0x7F'ELF'、64 位入口 e_entry、程序头表偏移 e_phoff，描述可加载段。", scenario: "理解可执行文件结构。", simulate: "elf64Format", srcFile: "src/loader/formats/elfloader.c", srcLines: [44, 75], prereq: "本节讲结构。elf_signature 校验 0x7F454C46，elf_valid_class 只认 ELFCLASS64，e_entry 是 64 位入口地址、e_phoff 指向程序头表，是 64 位加载器只接受 64 位 ELF 的依据。", prereqSims: ["elfStruct", "byteOrder"] },
            "elf-validate": { num: "M11-02", name: "校验 ELF 合法性", level: "advanced", concept: "依次校验签名、64 位类、小端编码、有程序头、是可执行类型且入口在用户区。", scenario: "加载前确认是合法 64 位可执行。", simulate: "elfValidate", srcFile: "src/loader/formats/elfloader.c", srcLines: [44, 100], prereq: "需先懂 ELF64 头。elf_validate_loaded 串联 elf_valid_signature/class/encoding/has_program_header/is_executable，任一不过即 -EINFORMAT(回退当二进制加载)，保证只运行合法 64 位 ELF。", prereqSims: ["elfStruct", "structPacked"] },
            "elf-load-file": { num: "M11-03", name: "加载 ELF 到内存", level: "advanced", concept: "fopen→fstat 取大小→kzalloc 缓冲→fread 读入→处理程序头，得到内存中的 ELF 映像。", scenario: "把 ELF 文件读进内核。", simulate: "elfLoadFile", srcFile: "src/loader/formats/elfloader.c", srcLines: [230, 270], prereq: "需先有文件系统。elf_load 用 fopen/fstat/fread 把整个 ELF 读进 kzalloc 的缓冲，再 elf_process_loaded 校验并处理程序头，*file_out 返回 elf_file，是进程加载 ELF 分支的核心。", prereqSims: ["elfStruct", "programLoad"] },
            "elf-program-headers": { num: "M11-04", name: "处理 PT_LOAD 程序段", level: "advanced", concept: "遍历程序头，对 PT_LOAD 段记录虚拟基址/末址与物理位置，bss 部分清零。", scenario: "确定各段加载位置。", simulate: "elfProgramHeaders", srcFile: "src/loader/formats/elfloader.c", srcLines: [160, 210], prereq: "需先读入 ELF。elf_process_pheaders 遍历 e_phnum 个程序头，对 PT_LOAD 调 elf_process_phdr_pt_load 记录 virtual/physical base/end，memsz>filesz 的部分(bss)memset 清零，是后续映射程序段的依据。", prereqSims: ["programLoad", "memLayout64"] },
            "elf-map-process": { num: "M11-05", name: "映射 ELF 段到进程空间", level: "advanced", concept: "按各程序头的虚址与权限(可写段加 RW)，把物理段映射进进程的四级页表。", scenario: "让 ELF 在进程地址空间可执行。", simulate: "elfMapProcess", srcFile: "src/task/process.c", srcLines: [745, 775], prereq: "需先有 ELF 程序头与分页。process_map_elf 遍历 phdr，按 p_vaddr/p_memsz 与 p_flags(PF_W 加 PAGING_IS_WRITEABLE) 调 paging_map_to，把每个段映射到进程独立页表，是 ELF 进程能运行的最后一步。", prereqSims: ["fourLevelMini", "programLoad"] },
            "user-stdlib": { num: "M11-06", name: "用户态 stdlib 与入口", level: "intermediate", concept: "start.asm 调 c_start 进 main，结束后 peachos_exit；stdlib 提供 malloc/printf 等封装。", scenario: "用户程序的运行时支撑。", simulate: "userStdlib", srcFile: "programs/stdlib/src/start.asm", srcLines: [30, 42], prereq: "需先能加载用户程序。start.asm 的 _start 调 c_start(里面调 main)、再 call peachos_exit 退出，stdlib 把系统调用包装成 C 友好的 malloc/free/fopen，是用户程序的 crt0 与标准库。", prereqSims: ["programLoad", "sysvAbi"] },
            "shell-program": { num: "M11-07", name: "Shell 用户程序", level: "intermediate", concept: "shell 循环：打印提示符→读一行→交给 peachos_system_run 执行命令→重复。", scenario: "第一个交互式用户程序。", simulate: "shellProgram", srcFile: "programs/shell/src/shell.c", srcLines: [30, 45], prereq: "需先有用户态与系统调用。shell.c 的 main 死循环 print('> ')、peachos_terminal_readline 读输入、peachos_system_run 经命令 7 让内核加载并运行程序，是跑在 Ring3 上的交互入口。", prereqSims: ["processMini", "int80Mini"] },
            "first-user-process": { num: "M11-08", name: "运行第一个用户进程", level: "advanced", concept: "kernel_main 加载 @:/blank.elf 为进程，task_run_first_ever_task 经 iretq 首次降到 Ring3。", scenario: "内核交棒给用户态。", simulate: "firstUserProcess64", srcFile: "src/kernel.c", srcLines: [235, 250], prereq: "需先备好进程、TSS、系统调用、键盘。kernel_main 末尾 process_load_switch('@:/blank.elf')、task_run_first_ever_task() 切到首个任务并 task_return iretq 降到 Ring3，标志内核启动完成、进入用户态运行。", prereqSims: ["processMini", "privRing"] }
        }
    },

    // ============ 模块十二 · 收尾：vector / 键盘 / 字符串（src/lib/、keyboard/、string/）============
    extras: {
        title: "🛠️ 模块十二 · 容器·键盘·收尾",
        topics: {
            "vector-container": { num: "M12-01", name: "动态数组 vector", level: "intermediate", concept: "lib/vector 是按元素大小存储的动态数组：不够时 krealloc 扩容，按下标拷入/拷出。", scenario: "内核里的通用动态容器。", simulate: "vectorContainer", srcFile: "src/lib/vector/vector.c", srcLines: [55, 130], prereq: "需先懂堆分配。vector_new 记录元素大小/预留量，vector_push 调 vector_resize(krealloc 扩容)后 memcpy 写入，是 64 位版新增容器，被磁盘/进程/图形子系统广泛复用。", prereqSims: ["vectorMini", "heapAlloc"] },
            "vector-at-push": { num: "M12-02", name: "vector 读写与扩容", level: "advanced", concept: "push 末尾追加并按需扩容，at 带 size 校验后按下标 memcpy 取出，扩容会使旧指针失效。", scenario: "安全地存取动态数组。", simulate: "vectorAtPush", srcFile: "src/lib/vector/vector.c", srcLines: [140, 230], prereq: "需先有 vector 结构。vector_push/vector_at 都要求调用者传元素 size 防越界，扩容用 krealloc 故返回的是「拷贝值」而非指针(realloc 可能搬迁内存)，理解这点才能正确用容器。", prereqSims: ["vectorMini", "heapAlloc"] },
            "vector-reorder": { num: "M12-03", name: "vector 排序 reorder", level: "advanced", concept: "用比较回调对元素冒泡排序，借两个临时缓冲交换，用于图形按 z_index 排层。", scenario: "按规则重排容器元素。", simulate: "vectorReorder", srcFile: "src/lib/vector/vector.c", srcLines: [245, 300], prereq: "需先有 vector 读写。vector_reorder(vec,fn) 用回调 fn 决定先后，冒泡交换元素(借 kzalloc 的临时缓冲)，图形子系统正是用它按 z_index 给窗口排层，是容器的高级能力。", prereqSims: ["vectorMini", "structPacked"] },
            "keyboard-buffer": { num: "M12-04", name: "键盘环形缓冲", level: "intermediate", concept: "每个进程有环形键盘缓冲，push 写 tail、pop 读 head，按缓冲大小取模回绕。", scenario: "暂存按键供用户态读取。", simulate: "keyboardBuffer", srcFile: "src/keyboard/keyboard.c", srcLines: [80, 130], prereq: "需先有进程概念。keyboard_push 把字符写进当前进程的 keyboard.buffer[tail%size]、keyboard_pop 从 head 取，是「中断里收按键、用户态 getkey 取按键」的环形队列桥梁。", prereqSims: ["keyBuffer", "processMini"] },
            "keyboard-init": { num: "M12-05", name: "键盘子系统与链表", level: "intermediate", concept: "键盘驱动以链表登记，keyboard_init 插入 classic 驱动并调用其 init 注册 IRQ。", scenario: "注册键盘驱动。", simulate: "keyboardInit", srcFile: "src/keyboard/keyboard.c", srcLines: [40, 75], prereq: "需先有中断系统。keyboard_init 调 keyboard_insert(classic_init()) 把经典 PS2 驱动链入 keyboard_list 并执行其 init，是键盘能产生输入的初始化入口。", prereqSims: ["keyboardScan", "linkedNode64"] },
            "kernel-main-flow": { num: "M12-06", name: "kernel_main 总装流程", level: "advanced", concept: "依次初始化堆→分页→图形→IDT→文件系统→磁盘→GPT→字体→终端→TSS→进程→键盘→跑首进程。", scenario: "把所有子系统串成可运行内核。", simulate: "kernelMainFlow", srcFile: "src/kernel.c", srcLines: [120, 250], prereq: "需先理解各子系统。kernel_main 是 64 位内核总装线：kheap_init、paging、graphics_setup、idt_init、fs_init、disk_search_and_init、gpt_init、font/terminal、TSS、process_system_init、keyboard_init，最后跑第一个用户进程，是全课程的收束。", prereqSims: ["bootSeq", "processMini"] },
            "string-utils": { num: "M12-07", name: "内核字符串工具", level: "basic", concept: "内核自带 strlen/strncmp/strcpy/itoa 等，不依赖宿主 libc，供各子系统使用。", scenario: "裸机环境的字符串处理。", simulate: "stringUtils", srcFile: "src/string/string.c", srcLines: [28, 80], prereq: "本节为工具讲解。裸机内核没有标准库，string.c 自己实现 strlen/strncmp/strcpy/istrncmp/itoa 等，路径解析、文件名比较、打印数字都靠它，是内核自给自足的基础设施。", prereqSims: ["asciiTable64", "byteOrder"] }
        }
    }
};

// ============ 前置知识库（概念小模拟，供 prereqSims 引用，按分类组织）============
// 每个 keyword 的 sim 字段必须在 minisim.js 中实现为 MiniSimulators.xxx。
const PREREQUISITE_DATA = {
    cpu: {
        title: "🧮 CPU 与 64 位寄存器",
        keywords: [
            { id: "regs64", name: "64 位寄存器", desc: "rax/rbx/rcx/rdx/rsi/rdi/rbp/rsp/r8~r15，比 32 位更宽更多", sim: "regs64" },
            { id: "segReg", name: "段寄存器", desc: "cs/ds/ss/es/fs/gs，长模式下多被忽略但仍定权限", sim: "segReg" },
            { id: "controlReg64", name: "控制寄存器", desc: "CR0(分页/保护)、CR3(PML4 基址)、CR4(PAE)等控制 CPU", sim: "controlReg64" },
            { id: "asmInstr64", name: "x86-64 汇编指令", desc: "mov/push/jmp/iretq 等 64 位机器指令助记符", sim: "asmInstr64" },
            { id: "sysvAbi", name: "System V AMD64 调用约定", desc: "前六参经 rdi/rsi/rdx/rcx/r8/r9 传，返回值在 rax", sim: "sysvAbi" },
            { id: "byteOrder", name: "字节序", desc: "x86 小端：低字节存低地址", sim: "byteOrder" },
            { id: "asciiTable64", name: "ASCII 编码", desc: "字符与数值对应表，'0'=48、'A'=65", sim: "asciiTable64" }
        ]
    },
    mode: {
        title: "🔁 模式与长模式",
        keywords: [
            { id: "realModeAddr", name: "实模式寻址", desc: "物理地址 = 段×16 + 偏移，可寻址 1MB", sim: "realModeAddr" },
            { id: "protMode", name: "保护模式", desc: "32 位中转模式：4GB 寻址、特权级、GDT 分段", sim: "protMode" },
            { id: "longModeMini", name: "长模式 long mode", desc: "64 位模式：48 位虚址、强制分页、r8~r15", sim: "longModeMini" },
            { id: "privRing", name: "特权级 Ring", desc: "Ring0 内核全权、Ring3 用户受限", sim: "privRing" },
            { id: "gdtMini", name: "GDT 全局描述符表", desc: "定义各段基址/限长/权限/L 位", sim: "gdtMini" },
            { id: "segSelector", name: "段选择子", desc: "指向 GDT 表项的索引(含 RPL 特权位)，如 0x18/0x2B", sim: "segSelector" },
            { id: "a20Mini", name: "A20 地址线", desc: "历史遗留开关，打开才能寻址 1MB 以上", sim: "a20Mini" },
            { id: "bootSeq", name: "启动流程", desc: "上电→BIOS→读 0x7C00→校验 0xAA55→执行", sim: "bootSeq" }
        ]
    },
    interrupt: {
        title: "⚡ 中断与端口",
        keywords: [
            { id: "idtMini64", name: "64 位 IDT", desc: "长模式中断描述符表，每项 16 字节含 64 位偏移", sim: "idtMini64" },
            { id: "isrFrame64", name: "64 位中断栈帧", desc: "中断时压入 rip/cs/rflags/rsp/ss 等现场", sim: "isrFrame64" },
            { id: "picRemap", name: "PIC 重映射", desc: "8259 PIC 把硬件 IRQ 重映射到 0x20/0x28 避开异常", sim: "picRemap" },
            { id: "int80Mini", name: "int 0x80 软中断", desc: "用户态陷入内核的系统调用入口", sim: "int80Mini" },
            { id: "portIO", name: "端口 I/O", desc: "用 in/out 指令读写硬件端口寄存器", sim: "portIO" }
        ]
    },
    memory: {
        title: "🧠 内存与四级分页",
        keywords: [
            { id: "memLayout64", name: "64 位内存布局", desc: "代码/栈/堆/framebuffer 等地址分区", sim: "memLayout64" },
            { id: "e820Mini", name: "E820 内存图", desc: "BIOS 报告的物理内存段(base/length/type)列表", sim: "e820Mini" },
            { id: "heapAlloc", name: "堆分配", desc: "用块占用表按需切分一大块内存", sim: "heapAlloc" },
            { id: "fourLevelMini", name: "四级页表", desc: "PML4→PDPT→PD→PT，每级 512 项", sim: "fourLevelMini" },
            { id: "vaddr48", name: "48 位虚址翻译", desc: "虚址按 9+9+9+9+12 位拆成四级索引+页内偏移", sim: "vaddr48" },
            { id: "pageEntry", name: "页表项", desc: "含物理页帧地址与 present/rw/user 等标志位", sim: "pageEntry" },
            { id: "framebufferMem", name: "framebuffer 显存", desc: "像素内存，按 (y×scanline+x) 寻址，每像素 RGB", sim: "framebufferMem" },
            { id: "pixelRGB", name: "RGB 像素", desc: "一个像素由红/绿/蓝分量组成", sim: "pixelRGB" }
        ]
    },
    disk: {
        title: "💾 磁盘与文件系统",
        keywords: [
            { id: "ataLba", name: "ATA/LBA 寻址", desc: "用逻辑块号经 0x1F0-0x1F7 端口读扇区", sim: "ataLba" },
            { id: "sectorCluster", name: "扇区与簇", desc: "扇区(512B)是最小读写单位，簇是分配单位", sim: "sectorCluster" },
            { id: "diskStream", name: "磁盘流", desc: "在扇区之上提供按任意字节偏移读取", sim: "diskStream" },
            { id: "gptMini", name: "GPT 分区表", desc: "EFI PART 头+分区项数组，支持多分区", sim: "gptMini" },
            { id: "fatTable", name: "FAT 表", desc: "簇链表：每项指向文件下一个簇", sim: "fatTable" },
            { id: "vfsMini", name: "VFS 虚拟文件系统", desc: "统一 fopen/fread 接口，下接多种文件系统", sim: "vfsMini" },
            { id: "fileDescriptor", name: "文件描述符", desc: "打开文件的整数句柄，索引描述符表", sim: "fileDescriptor" },
            { id: "pathParser", name: "路径解析", desc: "把 0:/dir/file 或 @:/file 拆成驱动号+路径段链表", sim: "pathParser" }
        ]
    },
    taskcat: {
        title: "⚙️ 任务·进程·程序",
        keywords: [
            { id: "tssMini64", name: "64 位 TSS", desc: "保存 rsp0(内核栈)，特权级切换时 CPU 取内核栈", sim: "tssMini64" },
            { id: "taskState64", name: "64 位任务现场", desc: "一套 64 位寄存器快照(含 r8~r15)，切换时存/恢复", sim: "taskState64" },
            { id: "contextSwitch64", name: "上下文切换", desc: "保存当前任务现场+换页表+恢复下一任务", sim: "contextSwitch64" },
            { id: "processMini", name: "进程", desc: "资源容器：独立页表+内存映像+栈+文件句柄", sim: "processMini" },
            { id: "programLoad", name: "程序段加载", desc: "把程序各段映射到进程虚拟地址并设入口", sim: "programLoad" },
            { id: "elfStruct", name: "ELF64 结构", desc: "头(魔数/64 位入口)+程序头(可加载段)", sim: "elfStruct" }
        ]
    },
    misc: {
        title: "🔧 容器·键盘·其它",
        keywords: [
            { id: "structPacked", name: "紧凑结构体", desc: "用 packed 让 C 结构体精确匹配硬件字节布局", sim: "structPacked" },
            { id: "linkedNode64", name: "链表节点", desc: "data+next 指针串起离散内存", sim: "linkedNode64" },
            { id: "vectorMini", name: "动态数组 vector", desc: "按需扩容的通用容器，存任意大小元素", sim: "vectorMini" },
            { id: "bitmapFont", name: "位图字体", desc: "字符用像素位图表示，置位的 bit 画点成字", sim: "bitmapFont" },
            { id: "keyboardScan", name: "PS2 扫描码", desc: "键盘按键产生的编码，需转 ASCII", sim: "keyboardScan" },
            { id: "keyBuffer", name: "键盘环形缓冲", desc: "环形队列暂存按键供用户态读取", sim: "keyBuffer" }
        ]
    }
};

if (typeof module !== 'undefined') module.exports = { KNOWLEDGE_DATA, PREREQUISITE_DATA };
