/**
 * 🏗️ 建造工坊 (Build Lab) —— 参考面板内容（手搓 OS 内核十阶段流水线）
 *
 * 结构：window.CODE_DATA_BUILDLAB[阶段key] = { srcFile, srcLines, lang, code }
 * 阶段 key（已冻结，与 buildlab.js 严格一致）：
 *   boot / pmode / screen / interrupt / memory / fs / task / syscall / userland / multitask
 *
 * 代码片段全部摘自真实 PeachOS 源码（h:\全栈\短线程内核32位\32位源码\PeachOS），
 * 为适配参考面板逐行渲染做了精简，保留原始逻辑与函数名，未编造。
 * 逐行渲染、行号从 1 开始，供 buildlab.js 用 codeHL(n) 点亮对应行。
 * srcFile / srcLines 标注片段在真实文件中的来源，供面板顶部「源码定位」展示。
 */
window.CODE_DATA_BUILDLAB = {};

// ① 引导扇区 —— 来源：src/boot/boot.asm（实模式 → 读盘加载内核）
window.CODE_DATA_BUILDLAB.boot = {
    srcFile: 'src/boot/boot.asm',
    srcLines: [44, 73],
    lang: 'NASM',
    code: `ORG 0x7c00            ; BIOS 把引导扇区装到 0x7C00
BITS 16               ; 开机处于 16 位实模式
jmp short start
nop
; FAT16 头（OEM 标识、每扇区字节数等 BPB 字段）
start:
    jmp 0:step2       ; 远跳，规整 CS:IP
step2:
    cli               ; 关中断，准备初始化段寄存器
    mov ax, 0x00
    mov ds, ax        ; 数据段清零
    mov es, ax
    mov ss, ax        ; 栈段清零
    mov sp, 0x7c00    ; 栈顶设在 0x7C00 之下
    sti               ; 恢复中断
.load_protected:
    cli
    lgdt[gdt_descriptor] ; 加载 GDT（保护模式前置）
    mov eax, cr0
    or eax, 0x1          ; 置 CR0.PE 位
    mov cr0, eax         ; 正式进入 32 位保护模式
    jmp CODE_SEG:load32  ; 远跳刷新流水线
; 引导扇区结尾必须是 0xAA55 魔数
times 510-($ - $$) db 0
dw 0xAA55`
};

// ② 保护模式 + 读盘 —— 来源：src/boot/boot.asm（开 A20、ATA/LBA 读内核）
window.CODE_DATA_BUILDLAB.pmode = {
    srcFile: 'src/boot/boot.asm',
    srcLines: [97, 122],
    lang: 'NASM',
    code: `[BITS 32]
load32:
    mov ax, DATA_SEG   ; 用数据段选择子刷新各段寄存器
    mov ds, ax
    mov ss, ax
    ; 打开 A20 地址线（否则 1MB 以上地址回绕）
    in al, 0x92
    or al, 2
    out 0x92, al
    ; 准备从硬盘把内核读进内存
    mov eax, 1         ; 起始 LBA = 1（跳过引导扇区）
    mov ecx, 100       ; 读 100 个扇区
    mov edi, 0x0100000 ; 目标地址 1MB
    call ata_lba_read  ; 调用 ATA/LBA 读盘
    jmp CODE_SEG:0x0100000 ; 跳到内核入口执行
ata_lba_read:
    mov ebx, eax       ; 备份 LBA
    shr eax, 24
    or eax, 0xE0       ; 选择主盘
    mov dx, 0x1F6
    out dx, al         ; 发送 LBA 最高 8 位
    mov eax, ecx
    mov dx, 0x1F2
    out dx, al         ; 发送要读的扇区总数
    ret`
};

// ③ 点亮屏幕 —— 来源：src/kernel.c（0xB8000 文本显存写字符）
window.CODE_DATA_BUILDLAB.screen = {
    srcFile: 'src/kernel.c',
    srcLines: [55, 108],
    lang: 'C',
    code: `uint16_t* video_mem = 0;          // 指向文本显存
uint16_t terminal_row = 0;
uint16_t terminal_col = 0;
// 每个字符 2 字节：高字节颜色，低字节 ASCII
uint16_t terminal_make_char(char c, char colour)
{
    return (colour << 8) | c;
}
void terminal_putchar(int x, int y, char c, char colour)
{
    // 行列换算成显存线性偏移后写入
    video_mem[(y * VGA_WIDTH) + x] = terminal_make_char(c, colour);
}
void terminal_writechar(char c, char colour)
{
    if (c == '\\n') { terminal_row += 1; terminal_col = 0; return; }
    terminal_putchar(terminal_col, terminal_row, c, colour);
    terminal_col += 1;            // 光标右移，满行换行
    if (terminal_col >= VGA_WIDTH) { terminal_col = 0; terminal_row += 1; }
}
void terminal_initialize()
{
    video_mem = (uint16_t*)(0xB8000); // 文本显存固定基址
    terminal_row = 0;
    terminal_col = 0;
}`
};

// ④ 中断系统 —— 来源：src/idt/idt.c（IDT 表项 + 注册 int 0x80 与时钟）
window.CODE_DATA_BUILDLAB.interrupt = {
    srcFile: 'src/idt/idt.c',
    srcLines: [76, 117],
    lang: 'C',
    code: `void idt_set(int interrupt_no, void* address)
{
    struct idt_desc* desc = &idt_descriptors[interrupt_no];
    desc->offset_1 = (uint32_t) address & 0x0000ffff; // 入口低 16 位
    desc->selector = KERNEL_CODE_SELECTOR;            // 内核代码段选择子
    desc->zero = 0x00;
    desc->type_attr = 0xEE;                           // P=1 DPL=3 中断门
    desc->offset_2 = (uint32_t) address >> 16;        // 入口高 16 位
}
void idt_init()
{
    memset(idt_descriptors, 0, sizeof(idt_descriptors));
    idtr_descriptor.limit = sizeof(idt_descriptors) - 1;
    idtr_descriptor.base = (uint32_t) idt_descriptors;
    // 先用统一入口表填满 256 项
    for (int i = 0; i < PEACHOS_TOTAL_INTERRUPTS; i++)
        idt_set(i, interrupt_pointer_table[i]);
    idt_set(0x80, isr80h_wrapper);   // 系统调用软中断入口
    // 时钟中断 0x20 注册调度回调
    idt_register_interrupt_callback(0x20, idt_clock);
    idt_load(&idtr_descriptor);      // lidt 加载 IDT
}
void idt_clock()
{
    outb(0x20, 0x20);   // 给 PIC 发 EOI
    task_next();        // 切换到下一个任务
}`
};

// ⑤ 内存管理 —— 来源：src/memory/heap/heap.c + paging/paging.c（堆位图 + 分页）
window.CODE_DATA_BUILDLAB.memory = {
    srcFile: 'src/memory/heap/heap.c · paging/paging.c',
    srcLines: [109, 146],
    lang: 'C',
    code: `// 堆：用占用表（位图）找连续空闲块
int heap_get_start_block(struct heap* heap, uint32_t total_blocks)
{
    struct heap_table* table = heap->table;
    int bc = 0; int bs = -1;
    for (size_t i = 0; i < table->total; i++) {
        if (heap_get_entry_type(table->entries[i]) != HEAP_BLOCK_TABLE_ENTRY_FREE) {
            bc = 0; bs = -1; continue;     // 遇占用则重新计数
        }
        if (bs == -1) bs = i;              // 记录起始空闲块
        bc++;
        if (bc == total_blocks) break;     // 凑够连续块
    }
    if (bs == -1) return -ENOMEM;
    return bs;
}
// 分页：两级表把虚拟地址映射到物理页
int paging_set(uint32_t* directory, void* virt, uint32_t val)
{
    if (!paging_is_aligned(virt)) return -EINVARG;
    uint32_t directory_index = 0, table_index = 0;
    paging_get_indexes(virt, &directory_index, &table_index);
    uint32_t entry = directory[directory_index]; // 取页目录项
    uint32_t* table = (uint32_t*)(entry & 0xfffff000); // 定位页表
    table[table_index] = val;             // 写页表项（物理页 + 标志）
    return 0;
}`
};

// ⑥ 文件系统 —— 来源：src/fs/file.c（VFS 统一 fopen → 分派文件系统）
window.CODE_DATA_BUILDLAB.fs = {
    srcFile: 'src/fs/file.c',
    srcLines: [134, 219],
    lang: 'C',
    code: `struct filesystem* fs_resolve(struct disk* disk)
{
    struct filesystem* fs = 0;
    // 逐个问已注册文件系统：你能识别这块盘吗？
    for (int i = 0; i < PEACHOS_MAX_FILESYSTEMS; i++) {
        if (filesystems[i] != 0 && filesystems[i]->resolve(disk) == 0) {
            fs = filesystems[i];  // FAT16 认领
            break;
        }
    }
    return fs;
}
int fopen(const char* filename, const char* mode_str)
{
    // 路径解析：0:/path/file → 驱动号 + 路径段链表
    struct path_root* root_path = pathparser_parse(filename, NULL);
    struct disk* disk = disk_get(root_path->drive_no);
    // 交给该盘的文件系统驱动打开
    void* private = disk->filesystem->open(disk, root_path->first, mode);
    struct file_descriptor* desc = 0;
    file_new_descriptor(&desc);   // 分配文件描述符
    desc->filesystem = disk->filesystem;
    desc->private = private;
    desc->disk = disk;
    return desc->index;           // 返回 fd 给上层
}`
};

// ⑦ 任务与进程 —— 来源：src/task/task.c（上下文切换 + 保存现场）
window.CODE_DATA_BUILDLAB.task = {
    srcFile: 'src/task/task.c',
    srcLines: [146, 199],
    lang: 'C',
    code: `void task_next()
{
    struct task* next_task = task_get_next(); // 取下一个任务
    if (!next_task) panic("No more tasks!\\n");
    task_switch(next_task);                   // 切地址空间
    task_return(&next_task->registers);       // 恢复现场并跳入
}
int task_switch(struct task* task)
{
    current_task = task;
    paging_switch(task->page_directory);      // 切到该任务页目录(CR3)
    return 0;
}
// 中断进来时，把被打断任务的寄存器现场存进它的结构
void task_save_state(struct task* task, struct interrupt_frame* frame)
{
    task->registers.ip = frame->ip;
    task->registers.cs = frame->cs;
    task->registers.flags = frame->flags;
    task->registers.esp = frame->esp;
    task->registers.ss = frame->ss;
    task->registers.eax = frame->eax;
    task->registers.ebp = frame->ebp;
    task->registers.ebx = frame->ebx;
    task->registers.ecx = frame->ecx;
    task->registers.edi = frame->edi;
    task->registers.edx = frame->edx;
    task->registers.esi = frame->esi;
}`
};

// ⑧ 系统调用 + 用户态 —— 来源：src/idt/idt.c（int 0x80 分发）
window.CODE_DATA_BUILDLAB.syscall = {
    srcFile: 'src/idt/idt.c',
    srcLines: [135, 180],
    lang: 'C',
    code: `// 注册一个系统调用命令到命令表
void isr80h_register_command(int command_id, ISR80H_COMMAND command)
{
    if (command_id < 0 || command_id >= PEACHOS_MAX_ISR80H_COMMANDS)
        panic("The command is out of bounds\\n");
    isr80h_commands[command_id] = command;
}
// 按命令号分发到对应处理函数
void* isr80h_handle_command(int command, struct interrupt_frame* frame)
{
    if (command < 0 || command >= PEACHOS_MAX_ISR80H_COMMANDS)
        return 0;
    ISR80H_COMMAND command_func = isr80h_commands[command];
    if (!command_func) return 0;
    return command_func(frame);   // 执行命令，结果经 eax 回传
}
// int 0x80 总入口：切内核页、存用户现场、分发、再切回
void* isr80h_handler(int command, struct interrupt_frame* frame)
{
    void* res = 0;
    kernel_page();                       // 切到内核地址空间
    task_current_save_state(frame);      // 保存用户态现场
    res = isr80h_handle_command(command, frame);
    task_page();                         // 切回用户地址空间
    return res;
}`
};

// ⑨ ELF 加载（程序入籍）—— 来源：src/loader/formats/elfloader.c
window.CODE_DATA_BUILDLAB.userland = {
    srcFile: 'src/loader/formats/elfloader.c',
    srcLines: [44, 96],
    lang: 'C',
    code: `const char elf_signature[] = {0x7f, 'E', 'L', 'F'};
// 校验魔数：是否合法 ELF
static bool elf_valid_signature(void* buffer)
{
    return memcmp(buffer, (void*) elf_signature, sizeof(elf_signature)) == 0;
}
// 只支持 32 位
static bool elf_valid_class(struct elf_header* header)
{
    return header->e_ident[EI_CLASS] == ELFCLASSNONE
        || header->e_ident[EI_CLASS] == ELFCLASS32;
}
// 必须是可执行类型，且入口落在用户虚拟地址区
static bool elf_is_executable(struct elf_header* header)
{
    return header->e_type == ET_EXEC
        && header->e_entry >= PEACHOS_PROGRAM_VIRTUAL_ADDRESS;
}
// 程序头表偏移：指向各个可加载段
struct elf32_phdr* elf_pheader(struct elf_header* header)
{
    if (header->e_phoff == 0) return 0;
    return (struct elf32_phdr*)((int)header + header->e_phoff);
}
// 取得第 index 个程序头（PT_LOAD 段据此映射进内存）
struct elf32_phdr* elf_program_header(struct elf_header* header, int index)
{
    return &elf_pheader(header)[index];
}`
};

// ⑩ 多任务通电 —— 来源：src/kernel.c（kernel_main 组装全部子系统并跑起来）
window.CODE_DATA_BUILDLAB.multitask = {
    srcFile: 'src/kernel.c',
    srcLines: [160, 213],
    lang: 'C',
    code: `void kernel_main()
{
    terminal_initialize();          // ① 点亮屏幕
    gdt_load(gdt_real, sizeof(gdt_real)-1); // ② 加载 GDT
    kheap_init();                   // ③ 初始化内核堆
    fs_init();                      // ④ 初始化文件系统
    disk_search_and_init();         // ⑤ 探测磁盘
    idt_init();                     // ⑥ 装好中断表
    // ⑦ 配置 TSS：特权级切换时找内核栈
    tss.esp0 = 0x600000;
    tss.ss0 = KERNEL_DATA_SELECTOR;
    tss_load(0x28);
    // ⑧ 开启分页：每个进程独立地址空间
    kernel_chunk = paging_new_4gb(PAGING_IS_WRITEABLE | PAGING_IS_PRESENT | PAGING_ACCESS_FROM_ALL);
    paging_switch(kernel_chunk);
    enable_paging();
    isr80h_register_commands();     // ⑨ 注册系统调用
    keyboard_init();                // ⑩ 初始化键盘
    // 加载用户程序为进程，时钟中断驱动多任务轮转
    struct process* process = 0;
    process_load_switch("0:/blank.elf", &process);
    task_run_first_ever_task();     // 通电：跑起第一个任务
    while(1) {}
}`
};
