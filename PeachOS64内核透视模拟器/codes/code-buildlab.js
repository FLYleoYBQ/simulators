/**
 * 🏗️ 建造工坊 (Build Lab) —— 参考面板内容（手搓 64 位 OS 内核十阶段流水线）
 *
 * 结构：window.CODE_DATA_BUILDLAB[阶段key] = { srcFile, srcLines, lang, code }
 * 阶段 key（已冻结，与 buildlab.js 严格一致）：
 *   boot / longmode / gdt / interrupt / memory / graphics / disk / fs / task / syscall
 *
 * 代码片段全部摘自真实 PeachOS 64 位源码
 * （h:\全栈\短线程内核32位\64位源码\PeachOS64BitCourse\PeachOS64Bit），
 * 为适配参考面板逐行渲染做了精简，保留原始逻辑与函数名，未编造。
 * 逐行渲染、行号从 1 开始，供 buildlab.js 用 codeHL(n) 点亮对应行。
 * srcFile / srcLines 标注片段在真实文件中的来源，供面板顶部「源码定位」展示。
 */
window.CODE_DATA_BUILDLAB = {};

// ① 引导扇区 —— 来源：src/boot/boot.asm（上电 → 0x7C00 → E820 探测 → 0xAA55）
window.CODE_DATA_BUILDLAB.boot = {
    srcFile: 'src/boot/boot.asm',
    srcLines: [29, 145],
    lang: 'NASM 汇编',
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
    mov ds, ax
    mov es, ax
    mov ss, ax
    ; 打开 A20 地址线，解锁 1MB 以上地址
    in al, 0x92
    or al, 2
    out 0x92, al
    mov sp, 0x7c00    ; 栈顶设在 0x7C00 之下
    call load_memory_map ; 用 E820 探测物理内存布局
    sti
load_memory_map:
    mov word [total_memory_map_entries], 0
    mov di, 0x7e00    ; ES:DI 指向 E820 记录缓冲区
    o32 mov eax, 0xE820     ; 功能号 0xE820
    o32 mov edx, 0x534D4150 ; 魔数 'SMAP'
    int 0x15          ; 调用 BIOS E820 探测每段内存
    inc word [total_memory_map_entries]
    ret
times 510-($ - $$) db 0  ; 填充到第 510 字节
total_memory_map_entries:
dw 0xAA55             ; 引导扇区结尾魔数 0xAA55`
};

// ② 进入长模式 —— 来源：src/kernel.asm（建四级页表 → CR3 → lgdt → retfq → kernel_main）
window.CODE_DATA_BUILDLAB.longmode = {
    srcFile: 'src/kernel.asm',
    srcLines: [27, 96],
    lang: 'NASM 汇编',
    code: `[BITS 64]
CODE_SEG equ 0x08
LONG_MODE_CODE_SEG equ 0x18
LONG_MODE_DATA_SEG equ 0x20 ; 64 位数据段选择子
_start:
    cli
    jmp long_mode_entry
long_mode_entry:
    ; 安装四级页表：把 PML4 物理地址写进 CR3
    mov rax, PML4_Table
    mov cr3, rax
    ; 加载 64 位 GDT
    lgdt [gdt_descriptor]
    mov ax, LONG_MODE_DATA_SEG
    mov ds, ax
    mov es, ax
    mov ss, ax
    ; 设置 64 位栈指针 RSP
    mov rsp, 0x00200000
    mov rbp, rsp
    ; 用 retfq 刷新 CS 为 64 位码段选择子 0x18
    push QWORD 0x18
    push QWORD long_mode_new_gdt_complete
    retfq
long_mode_new_gdt_complete:
    ; 重映射主从 PIC（IRQ 偏移到 0x20/0x28）
    mov al, 0x11
    out 0x20, al
    mov al, 0x20
    out 0x21, al
    jmp kernel_main   ; 跳入 C 语言内核主函数`
};

// ③ 64 位 GDT 与 TSS —— 来源：src/gdt/gdt.c（gdt_set + gdt_set_tss 填 64 位 TSS 双表项）
window.CODE_DATA_BUILDLAB.gdt = {
    srcFile: 'src/gdt/gdt.c',
    srcLines: [30, 70],
    lang: 'C',
    code: `// 填一个普通 GDT 段描述符（基址必须落在 32 位范围）
void gdt_set(struct gdt_entry* gdt_entry, void* address,
             uint16_t limit_low, uint8_t access_byte, uint8_t flags)
{
    uint32_t base = (uint32_t)(uintptr_t) address;
    gdt_entry->base_first = base & 0xffff;        // 基址低 16 位
    gdt_entry->base = (base >> 16) & 0xFF;        // 基址 16-23 位
    gdt_entry->base_24_31_bits = (base >> 24) & 0xFF; // 基址 24-31 位
    gdt_entry->segment = limit_low;               // 段限长
    gdt_entry->access = access_byte;              // 访问字节
    gdt_entry->high_flags = flags;                // 高位标志（含 L 位）
}
// 64 位 TSS 描述符占两个表项，base 扩展到 64 位
void gdt_set_tss(struct tss_desc_64* desc, void* tss_addr,
                 uint16_t limit, uint8_t type, uint8_t flags)
{
    memset(desc, 0, sizeof(struct tss_desc_64));
    desc->limit0 = limit & 0xFFFF;                // 限长低 16 位
    desc->limit1_flags = (uint8_t)((limit >> 16) & 0x0F);
    uint64_t base = (uint64_t) tss_addr;          // TSS 的 64 位基址
    desc->base0 = (uint16_t)(base & 0xFFFF);      // 基址 0..15
    desc->base1 = (uint8_t)((base >> 16) & 0xFF); // 基址 16..23
    desc->base2 = (uint8_t)((base >> 24) & 0xFF); // 基址 24..31
    desc->base3 = (uint32_t)((base >> 32) & 0xFFFFFFFF); // 基址 32..63
    desc->type = type;                            // 类型字节，通常 0x89
    desc->reserved = 0;
}`
};

// ④ 中断系统 —— 来源：src/idt/idt.c（idt_set 填 16 字节门 + idt_init 512 项 + lidt）
window.CODE_DATA_BUILDLAB.interrupt = {
    srcFile: 'src/idt/idt.c',
    srcLines: [73, 128],
    lang: 'C',
    code: `// 填一个 64 位中断门（16 字节，入口偏移拆成 3 段）
void idt_set(int interrupt_no, void* address)
{
    struct idt_desc* desc = &idt_descriptors[interrupt_no];
    uintptr_t _address = (uintptr_t) address;
    desc->offset_1 = _address & 0x000000000000ffff;   // 偏移 0-15 位
    desc->selector = KERNEL_LONG_MODE_CODE_SELECTOR;  // 内核 64 位码段
    desc->ist = 0;
    desc->type_attr = 0xEE;                           // P=1 DPL=3 中断门
    if (interrupt_no <= 0x31)
        desc->type_attr = 0x8E;                       // 异常用 DPL=0
    desc->offset_2 = (_address >> 16) & 0x000000000000ffff; // 偏移 16-31
    desc->offset_3 = (_address >> 32) & 0x00000000ffffffff; // 偏移 32-63
}
void idt_clock()
{
    outb(0x20, 0x20);   // 给 PIC 发 EOI
    task_next();        // 时钟驱动：切换到下一个任务
}
void idt_init()
{
    memset(idt_descriptors, 0, sizeof(idt_descriptors));
    idtr_descriptor.limit = sizeof(idt_descriptors) - 1;
    idtr_descriptor.base = (uint64_t) idt_descriptors;
    // 先用统一入口表填满全部 512 项
    for (int i = 0; i < PEACHOS_TOTAL_INTERRUPTS; i++)
        idt_set(i, interrupt_pointer_table[i]);
    idt_set(0x80, isr80h_wrapper);   // 0x80 系统调用门
    idt_register_interrupt_callback(0x20, idt_clock); // 时钟中断回调
    idt_load(&idtr_descriptor);      // lidt 加载 IDT
}`
};

// ⑤ 内存管理 —— 来源：src/memory/paging/paging.c（E820 多堆 + 四级分页 PML4→PDPT→PD→PT）
window.CODE_DATA_BUILDLAB.memory = {
    srcFile: 'src/memory/paging/paging.c',
    srcLines: [162, 235],
    lang: 'C',
    code: `// 四级分页：把虚拟地址映射到物理页（PML4→PDPT→PD→PT）
int paging_map(struct paging_desc* desc, void* virt, void* phys, int flags)
{
    uintptr_t va = (uintptr_t) virt;
    // 从 64 位虚拟地址里切出四级索引，每级 9 位
    size_t pml4_index = (va >> 39) & 0x1FF;
    size_t pdpt_index = (va >> 30) & 0x1FF;
    size_t pd_index   = (va >> 21) & 0x1FF;
    size_t pt_index   = (va >> 12) & 0x1FF;
    struct paging_desc_entry* pml4_entry = &desc->pml->entries[pml4_index];
    if (paging_null_entry(pml4_entry)) {
        void* new_pdpt = kzalloc(sizeof(struct paging_desc_entry) * 512);
        pml4_entry->address = ((uintptr_t) new_pdpt) >> 12; // 指向 PDPT
        pml4_entry->present = 1;
        pml4_entry->read_write = 1;
    }
    struct paging_desc_entry* pdpt_entries =
        (struct paging_desc_entry*)((uintptr_t)(pml4_entry->address) << 12);
    struct paging_desc_entry* pdpt_entry = &pdpt_entries[pdpt_index];
    if (paging_null_entry(pdpt_entry)) {
        void* new_pd = kzalloc(sizeof(struct paging_desc_entry) * 512);
        pdpt_entry->address = ((uintptr_t) new_pd) >> 12;   // 指向 PD
        pdpt_entry->present = 1;
    }
    struct paging_desc_entry* pd_entries =
        (struct paging_desc_entry*)((uintptr_t)(pdpt_entry->address) << 12);
    struct paging_desc_entry* pd_entry = &pd_entries[pd_index];
    if (paging_null_entry(pd_entry)) {
        void* new_pt = kzalloc(sizeof(struct paging_desc_entry) * 512);
        pd_entry->address = ((uintptr_t) new_pt) >> 12;     // 指向 PT
        pd_entry->present = 1;
    }
    struct paging_desc_entry* pt_entries =
        (struct paging_desc_entry*)((uintptr_t)(pd_entry->address) << 12);
    struct paging_desc_entry* pt_entry = &pt_entries[pt_index];
    pt_entry->address = ((uintptr_t) phys) >> 12;           // 落到物理页
    pt_entry->present = (flags & PAGING_IS_PRESENT) ? 1 : 0;
    pt_entry->read_write = (flags & PAGING_IS_WRITEABLE) ? 1 : 0;
    return 0;
}`
};

// ⑥ 图形子系统 —— 来源：src/graphics/graphics.c（graphics_setup 映射 framebuffer + 画像素）
window.CODE_DATA_BUILDLAB.graphics = {
    srcFile: 'src/graphics/graphics.c',
    srcLines: [149, 175],
    lang: 'C',
    code: `// 画一个像素：写进本地像素缓冲区（带忽略色/边界检查）
void graphics_draw_pixel(struct graphics_info* graphics_info,
                         uint32_t x, uint32_t y, struct framebuffer_pixel pixel)
{
    // 在范围内才落笔
    if (x < graphics_info->width && y < graphics_info->height)
        graphics_info->pixels[y * graphics_info->width + x] = pixel;
}
// 初始化图形系统：登记 framebuffer 并映射到内核地址空间
void graphics_setup(struct graphics_info* main_graphics_info)
{
    real_framebuffer = main_graphics_info->framebuffer;
    real_framebuffer_width = main_graphics_info->horizontal_resolution;
    real_framebuffer_height = main_graphics_info->vertical_resolution;
    size_t framebuffer_size = real_framebuffer_width *
        real_framebuffer_pixels_per_scanline * sizeof(struct framebuffer_pixel);
    void* new_framebuffer_memory = kzalloc(framebuffer_size);
    main_graphics_info->framebuffer = new_framebuffer_memory;
    main_graphics_info->width = main_graphics_info->horizontal_resolution;
    main_graphics_info->height = main_graphics_info->vertical_resolution;
    // 把分配的内存映射到真实 framebuffer 物理地址
    paging_map_to(kernel_desc(), new_framebuffer_memory, real_framebuffer,
                  real_framebuffer_end, PAGING_IS_WRITEABLE | PAGING_IS_PRESENT);
    loaded_graphics_info = main_graphics_info;
    graphics_image_formats_init();   // 装载图像/字体格式
    graphics_redraw_all();           // 全屏重绘上屏
}`
};

// ⑦ GPT 磁盘 —— 来源：src/disk/gpt.c（读 GPT 头校验签名 + 挂载分区为虚拟盘）
window.CODE_DATA_BUILDLAB.disk = {
    srcFile: 'src/disk/gpt.c',
    srcLines: [42, 152],
    lang: 'C',
    code: `// 从 LBA1 读出 GPT 分区表头
int gpt_partition_table_header_read(struct gpt_partition_table_header* header_out)
{
    char sector[gpt_primary_disk->sector_size];
    int res = disk_read_block(gpt_primary_disk,
                              GPT_PARTITION_TABLE_HEADER_LBA, 1, sector);
    if (res < 0) return res;
    memcpy(header_out, sector, sizeof(*header_out));
    return res;
}
// 遍历 GPT 分区数组，把每个有效分区挂成虚拟盘
int gpt_mount_partitions(struct gpt_partition_table_header* partition_header)
{
    size_t total_entries = partition_header->total_array_entries;
    uint64_t starting_lba = partition_header->guid_array_lba_start;
    struct disk_stream* streamer = diskstreamer_new(gpt_primary_disk->id);
    for (size_t i = 0; i < total_entries; i++) {
        char buffer[partition_header->array_entry_size];
        diskstreamer_read(streamer, buffer, sizeof(buffer));
        struct gpt_partition_entry* entry = (struct gpt_partition_entry*) buffer;
        char guid_empty[16] = {0};
        if (memcmp(entry->guid, guid_empty, sizeof(entry->guid)) == 0)
            continue;   // 全零 GUID 跳过
        // 把分区注册成一块虚拟盘
        disk_create_new(PEACHOS_DISK_TYPE_PARTITION, entry->starting_lba,
                        entry->ending_lba, gpt_primary_disk->sector_size, NULL);
    }
    return 0;
}
int gpt_init()
{
    struct gpt_partition_table_header partition_header = {0};
    gpt_primary_disk = disk_get(0);
    gpt_partition_table_header_read(&partition_header);
    // 校验 "EFI PART" 签名，确认是 GPT 盘
    if (memcmp(partition_header.signature, GPT_SIGNATURE,
               sizeof(partition_header.signature)) != 0)
        return -EINFORMAT;
    return gpt_mount_partitions(&partition_header); // 挂载所有分区
}`
};

// ⑧ 文件系统 —— 来源：src/fs/file.c（fopen → 路径解析 → VFS resolve → FAT16 → fd）
window.CODE_DATA_BUILDLAB.fs = {
    srcFile: 'src/fs/file.c',
    srcLines: [122, 220],
    lang: 'C',
    code: `// VFS 逐个问已注册文件系统：你能识别这块盘吗？
struct filesystem* fs_resolve(struct disk* disk)
{
    struct filesystem* fs = 0;
    for (int i = 0; i < PEACHOS_MAX_FILESYSTEMS; i++) {
        if (filesystems[i] != 0 && filesystems[i]->resolve(disk) == 0) {
            fs = filesystems[i];   // FAT16 认领
            break;
        }
    }
    return fs;
}
int fopen(const char* filename, const char* mode_str)
{
    int res = 0;
    struct file_descriptor* desc = 0;
    // 路径解析：@:/blank.elf → 驱动号 + 路径段链表
    struct path_root* root_path = pathparser_parse(filename, NULL);
    struct disk* disk = disk_get(root_path->drive_no);
    FILE_MODE mode = file_get_mode_by_string(mode_str);
    // 交给该盘的文件系统驱动 open（FAT16 顺簇链读取）
    void* descriptor_private_data =
        disk->filesystem->open(disk, root_path->first, mode);
    res = file_new_descriptor(&desc);   // 分配文件描述符
    if (res < 0) goto out;
    desc->filesystem = disk->filesystem;
    desc->private = descriptor_private_data;
    desc->disk = disk;
    res = desc->index;                  // 返回 fd 给上层
out:
    return res;
}`
};

// ⑨ 任务进程 —— 来源：src/task/task.c · task.asm（保存 64 位现场 → 切 CR3 → iretq 降 Ring3）
window.CODE_DATA_BUILDLAB.task = {
    srcFile: 'src/task/task.c · task.asm',
    srcLines: [125, 175],
    lang: 'C',
    code: `void task_next()
{
    struct task* next_task = task_get_next(); // 链表轮转取下一个任务
    if (!next_task) panic("No more tasks!\\n");
    task_switch(next_task);                   // 切地址空间
    task_return(&next_task->registers);       // 恢复现场并跳入
}
int task_switch(struct task* task)
{
    current_task = task;
    paging_switch(task->process->paging_desc); // 换 CR3 = 换四级页表
    return 0;
}
// 中断进来时，把被打断任务的 64 位寄存器现场存进它的结构
void task_save_state(struct task* task, struct interrupt_frame* frame)
{
    task->registers.ip = frame->ip;
    task->registers.cs = frame->cs;
    task->registers.flags = frame->flags;
    task->registers.rsp = frame->rsp;
    task->registers.rax = frame->rax;
    task->registers.rbx = frame->rbx;
    task->registers.rcx = frame->rcx;
    task->registers.rdx = frame->rdx;
    task->registers.rsi = frame->rsi;
    task->registers.rdi = frame->rdi;
    task->registers.rbp = frame->rbp;
}
; ---- task.asm：task_return 用 iretq 降到 Ring3 ----
task_return:
    push qword [rdi+88] ; SS（用户数据段）
    push qword [rdi+80] ; RSP
    mov rax, [rdi+72]   ; RFLAGS
    or rax, 0x200       ; 置 IF 位，开中断
    push rax
    push qword 0x2B     ; 用户码段选择子
    push qword [rdi+56] ; RIP
    call restore_general_purpose_registers
    iretq               ; 离开内核，跳进用户态`
};

// ⑩ 系统调用通电 —— 来源：src/idt/idt.c + src/kernel.c（int 0x80 陷入 → 分发 + kernel_main 组装）
window.CODE_DATA_BUILDLAB.syscall = {
    srcFile: 'src/idt/idt.c · src/kernel.c',
    srcLines: [160, 200],
    lang: 'C',
    code: `// int 0x80 总入口：切内核页 → 存用户现场 → 分发 → 切回用户页
void* isr80h_handler(int command, struct interrupt_frame* frame)
{
    void* res = 0;
    kernel_page();                       // 切到内核地址空间
    task_current_save_state(frame);      // 保存用户态 64 位现场
    res = isr80h_handle_command(command, frame); // 按命令号分发
    task_page();                         // 切回用户地址空间
    return res;
}
// kernel_main：组装全部子系统并跑起首个用户进程
void kernel_main()
{
    kheap_init();                        // 初始化内核堆
    kernel_paging_desc = paging_desc_new(PAGING_MAP_LEVEL_4);
    paging_map_e820_memory_regions(kernel_paging_desc); // E820 建映射
    paging_switch(kernel_paging_desc);
    graphics_setup(&default_graphics_info); // 图形子系统
    idt_init();                          // 中断表
    fs_init();                           // 文件系统
    disk_search_and_init();              // 探测磁盘
    gpt_init();                          // 挂载 GPT 分区
    terminal_system_setup();             // 终端
    gdt_set_tss(tssdesc, &tss, sizeof(tss)-1, TSS_DESCRIPTOR_TYPE, 0x00);
    tss_load(KERNEL_LONG_MODE_TSS_SELECTOR); // 装 64 位 TSS
    isr80h_register_commands();          // 注册系统调用
    keyboard_init();                     // 键盘
    struct process* process = 0;
    process_load_switch("@:/blank.elf", &process); // 载入用户程序
    task_run_first_ever_task();          // 通电：跑起首个用户进程
    while (1) {}
}`
};
