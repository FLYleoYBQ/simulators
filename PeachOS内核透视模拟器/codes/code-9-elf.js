/**
 * 模块九 · ELF 加载器 —— 参考源码片段
 *
 * 真实源码摘自 PeachOS：
 *   src/loader/formats/elf.h        —— ELF 头/程序头结构体、魔数与 PT_LOAD 等宏
 *   src/loader/formats/elf.c        —— elf_get_entry / elf_get_entry_ptr 入口访问器
 *   src/loader/formats/elfloader.c  —— elf_load / elf_validate_loaded /
 *                                      elf_process_pheaders / elf_process_phdr_pt_load /
 *                                      elf_header / elf_pheader / elf_phdr_phys_address 访问器
 *   src/task/process.c              —— process_load_elf / process_load_data / process_map_elf
 *
 * srcLines 为片段在真实文件中的物理行号区间（文件头约 31 行 GPL 注释）。
 * 概念课（ELF 文件结构详解）无对应源码，srcFile/srcLines 置 null，code 放示意伪代码。
 * codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」(第 1 行=1)，已逐行数准。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.elf = window.CODE_DATA.elf || {};

/* M9-01 ELF 文件结构详解 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.elf["elf-explained"] = {
    srcFile: null,
    srcLines: null,
    code: `/* ===== 示意：ELF 可执行文件结构（非真实源码）===== */
/* ELF = 文件头(ELF Header) + 程序头表(Program Headers) + 节区(Sections) */

struct elf_header {
    u8  e_ident[16];   // ① 魔数：e_ident[0..3] = 0x7F 'E' 'L' 'F'
    u16 e_type;        // ② 类型：ET_EXEC(2) 表示可执行文件
    u32 e_entry;       // ③ 入口虚拟地址：程序从这里开始执行
    u32 e_phoff;       // ④ 程序头表在文件中的偏移
    u16 e_phnum;       // ⑤ 程序头表的项数
};

/* 程序头：描述「哪段文件内容 → 加载到哪个虚拟地址」 */
struct elf32_phdr {
    u32 p_type;        // PT_LOAD(1) 表示这是要加载进内存的段
    u32 p_offset;      // 段在文件中的偏移
    u32 p_vaddr;       // 段要加载到的虚拟地址
    u32 p_filesz;      // 段在文件里的字节数
    u32 p_memsz;       // 段在内存里的字节数（可大于 filesz，余下清零）
    u32 p_flags;       // 权限：PF_R 读 / PF_W 写 / PF_X 执行
};

/* 加载器流程：校验魔数 → 遍历程序头 → PT_LOAD 段映射到 p_vaddr → 跳到 e_entry */`
};

/* M9-02 实现 ELF 加载器(1) —— src/loader/formats/elfloader.c 校验魔数与类型（物理行 44-66） */
window.CODE_DATA.elf["elf-loader-1"] = {
    srcFile: "src/loader/formats/elfloader.c",
    srcLines: [44, 66],
    code: `// ELF 魔数：文件头前 4 字节必须是 0x7F 'E' 'L' 'F'
const char elf_signature[] = {0x7f, 'E', 'L', 'F'};

static bool elf_valid_signature(void* buffer)
{
    // 比较前 4 字节是否等于魔数
    return memcmp(buffer, (void*) elf_signature, sizeof(elf_signature)) == 0;
}

static bool elf_valid_class(struct elf_header* header)
{
    // 只支持 32 位二进制(ELFCLASS32)
    return header->e_ident[EI_CLASS] == ELFCLASSNONE || header->e_ident[EI_CLASS] == ELFCLASS32;
}

static bool elf_valid_encoding(struct elf_header* header)
{
    // 只支持小端编码(ELFDATA2LSB)
    return header->e_ident[EI_DATA] == ELFDATANONE || header->e_ident[EI_DATA] == ELFDATA2LSB;
}

static bool elf_is_executable(struct elf_header* header)
{
    // 必须是可执行类型 ET_EXEC，且入口落在用户程序基址之上
    return header->e_type == ET_EXEC && header->e_entry >= PEACHOS_PROGRAM_VIRTUAL_ADDRESS;
}`
};

/* M9-03 实现 ELF 加载器(2) —— src/loader/formats/elfloader.c elf_load（物理行 221-261，注释精简） */
window.CODE_DATA.elf["elf-loader-2"] = {
    srcFile: "src/loader/formats/elfloader.c",
    srcLines: [221, 261],
    code: `int elf_load(const char* filename, struct elf_file** file_out)
{
    struct elf_file* elf_file = elf_file_new();   // 分配并清零 elf_file
    int res = fopen(filename, "r");               // ① 打开 ELF 文件
    int fd = res;

    struct file_stat stat;
    res = fstat(fd, &stat);                       // ② 取得文件大小

    elf_file->elf_memory = kzalloc(stat.filesize);// ③ 按大小分配内存
    res = fread(elf_file->elf_memory, stat.filesize, 1, fd); // ④ 整体读入内存

    res = elf_process_loaded(elf_file);           // ⑤ 校验 + 解析程序头
    if (res < 0) { goto out; }

    *file_out = elf_file;                         // 成功：回传 elf_file
out:
    fclose(fd);
    return res;
}`
};

/* M9-04 实现 ELF 加载器(3) —— src/loader/formats/elfloader.c 遍历程序头找 PT_LOAD（物理行 159-185） */
window.CODE_DATA.elf["elf-loader-3"] = {
    srcFile: "src/loader/formats/elfloader.c",
    srcLines: [159, 185],
    code: `// 处理单个程序头：只关心 PT_LOAD（要加载进内存的段）
int elf_process_pheader(struct elf_file* elf_file, struct elf32_phdr* phdr)
{
    int res = 0;
    switch(phdr->p_type)
    {
        case PT_LOAD:
            res = elf_process_phdr_pt_load(elf_file, phdr);
        break;
    }
    return res;
}

// 遍历程序头表的全部 e_phnum 项
int elf_process_pheaders(struct elf_file* elf_file)
{
    int res = 0;
    struct elf_header* header = elf_header(elf_file);
    for(int i = 0; i < header->e_phnum; i++)
    {
        struct elf32_phdr* phdr = elf_program_header(header, i);
        res = elf_process_pheader(elf_file, phdr);
        if (res < 0) { break; }
    }
    return res;
}`
};

/* M9-05 实现 ELF 加载器(4) —— src/loader/formats/elfloader.c 计算虚拟基址/上界（物理行 143-158） */
window.CODE_DATA.elf["elf-loader-4"] = {
    srcFile: "src/loader/formats/elfloader.c",
    srcLines: [143, 158],
    code: `// 处理一个 PT_LOAD 段：更新整个程序的虚拟基址与结束地址
int elf_process_phdr_pt_load(struct elf_file* elf_file, struct elf32_phdr* phdr)
{
    // 取所有段里最低的 p_vaddr 作为程序虚拟基址
    if (elf_file->virtual_base_address >= (void*) phdr->p_vaddr
        || elf_file->virtual_base_address == 0x00)
    {
        elf_file->virtual_base_address = (void*) phdr->p_vaddr;
        elf_file->physical_base_address = elf_memory(elf_file) + phdr->p_offset;
    }

    // 取最高的 (p_vaddr + p_filesz) 作为程序结束地址
    unsigned int end_virtual_address = phdr->p_vaddr + phdr->p_filesz;
    if (elf_file->virtual_end_address <= (void*)(end_virtual_address)
        || elf_file->virtual_end_address == 0x00)
    {
        elf_file->virtual_end_address = (void*) end_virtual_address;
        elf_file->physical_end_address = elf_memory(elf_file) + phdr->p_offset + phdr->p_filesz;
    }
    return 0;
}`
};

/* M9-06 实现 ELF 加载器(5) —— src/task/process.c ELF 接入进程加载（物理行 406-432） */
window.CODE_DATA.elf["elf-loader-5"] = {
    srcFile: "src/task/process.c",
    srcLines: [406, 432],
    code: `static int process_load_elf(const char* filename, struct process* process)
{
    int res = 0;
    struct elf_file* elf_file = 0;
    res = elf_load(filename, &elf_file);          // 调用 ELF 加载器
    if (ISERR(res)) { goto out; }

    process->filetype = PROCESS_FILETYPE_ELF;     // 标记为 ELF 格式
    process->elf_file = elf_file;
out:
    return res;
}

static int process_load_data(const char* filename, struct process* process)
{
    int res = 0;
    res = process_load_elf(filename, process);    // ① 先按 ELF 解析
    if (res == -EINFORMAT)
    {
        // ② 不是合法 ELF → 退回当作纯二进制加载
        res = process_load_binary(filename, process);
    }
    return res;
}`
};

/* M9-07 实现 ELF 加载器(6) —— src/task/process.c 段映射到进程页表（物理行 440-463） */
window.CODE_DATA.elf["elf-loader-6"] = {
    srcFile: "src/task/process.c",
    srcLines: [440, 463],
    code: `static int process_map_elf(struct process* process)
{
    int res = 0;
    struct elf_file* elf_file = process->elf_file;
    struct elf_header* header = elf_header(elf_file);
    struct elf32_phdr* phdrs = elf_pheader(header);
    // 遍历每个程序头，把对应物理内存映射到它的虚拟地址
    for (int i = 0; i < header->e_phnum; i++)
    {
        struct elf32_phdr* phdr = &phdrs[i];
        void* phdr_phys_address = elf_phdr_phys_address(elf_file, phdr);
        int flags = PAGING_IS_PRESENT | PAGING_ACCESS_FROM_ALL;
        if (phdr->p_flags & PF_W)              // 段可写则追加可写标志
        {
            flags |= PAGING_IS_WRITEABLE;
        }
        // 把物理地址按页对齐后映射到 phdr->p_vaddr
        res = paging_map_to(process->task->page_directory,
            paging_align_to_lower_page((void*)phdr->p_vaddr),
            paging_align_to_lower_page(phdr_phys_address),
            paging_align_address(phdr_phys_address + phdr->p_memsz), flags);
        if (ISERR(res)) { break; }
    }
    return res;
}`
};
