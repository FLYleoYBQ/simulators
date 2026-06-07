/**
 * 模块十一 · ELF64 加载与用户程序 —— 参考源码片段（真实摘自 PeachOS 64 位）
 *
 * 真实源码：
 *   src/loader/formats/elfloader.c —— ELF64 校验/加载/程序头处理
 *   src/task/process.c             —— process_map_elf（映射 ELF 段到进程页表）
 *   programs/stdlib/src/start.asm  —— 用户程序 crt0 入口 _start
 *   programs/shell/src/shell.c     —— shell 交互主循环
 *   src/kernel.c                   —— kernel_main 末尾跑第一个用户进程
 *
 * codeHL(n) 的 n 是下面每个 code 字符串的「面板相对行号」(第 1 行=1)。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.userland = window.CODE_DATA.userland || {};

/* M11-01 ELF64 文件格式 —— src/loader/formats/elfloader.c（物理行 40-66） */
window.CODE_DATA.userland["elf64-format"] = {
    srcFile: "src/loader/formats/elfloader.c",
    srcLines: [40, 66],
    code: `// ELF64 文件以 4 字节魔数开头：0x7F 'E' 'L' 'F'
const char elf_signature[] = {0x7f, 'E', 'L', 'F'};

// 校验魔数是否匹配
static bool elf_valid_signature(void* buffer)
{
    return memcmp(buffer, (void*) elf_signature, sizeof(elf_signature)) == 0;
}

// 只支持 64 位二进制：e_ident[EI_CLASS] 必须是 ELFCLASS64
static bool elf_valid_class(struct elf_header* header)
{
    return header->e_ident[EI_CLASS] == ELFCLASSNONE ||
           header->e_ident[EI_CLASS] == ELFCLASS64;
}

// 入口 e_entry 必须 >= 用户程序虚拟基址，且类型为可执行
static bool elf_is_executable(struct elf_header* header)
{
    return header->e_type == ET_EXEC &&
           header->e_entry >= PEACHOS_PROGRAM_VIRTUAL_ADDRESS;
}

// 必须有程序头表(e_phoff != 0)，否则没有可加载段
static bool elf_has_program_header(struct elf_header* header)
{
    return header->e_phoff != 0;
}`
};

/* M11-02 校验 ELF 合法性 —— src/loader/formats/elfloader.c（物理行 134-137） */
window.CODE_DATA.userland["elf-validate"] = {
    srcFile: "src/loader/formats/elfloader.c",
    srcLines: [134, 137],
    code: `// 串联五项校验，任一不过即返回 -EINFORMAT(回退当二进制加载)
int elf_validate_loaded(struct elf_header* header)
{
    return (
        elf_valid_signature(header)      // ① 魔数 0x7F 'E' 'L' 'F'
        && elf_valid_class(header)       // ② 64 位类 ELFCLASS64
        && elf_valid_encoding(header)    // ③ 小端编码 ELFDATA2LSB
        && elf_has_program_header(header)// ④ 有程序头表
        && elf_is_executable(header)     // ⑤ 可执行且入口在用户区
    ) ? PEACHOS_ALL_OK : -EINFORMAT;
}`
};

/* M11-03 加载 ELF 到内存 —— src/loader/formats/elfloader.c（物理行 232-272） */
window.CODE_DATA.userland["elf-load-file"] = {
    srcFile: "src/loader/formats/elfloader.c",
    srcLines: [232, 272],
    code: `// 把 ELF 文件整个读进内核缓冲，再校验并处理程序头
int elf_load(const char* filename, struct elf_file** file_out)
{
    struct elf_file* elf_file = elf_file_new();
    int fd = 0;
    int res = fopen(filename, "r");          // ① 打开文件
    if (res <= 0) { res = -EIO; goto out; }

    fd = res;
    struct file_stat stat;
    res = fstat(fd, &stat);                  // ② 取文件大小
    if (res < 0) goto out;

    elf_file->elf_memory = kzalloc(stat.filesize);   // ③ 按大小分配缓冲
    res = fread(elf_file->elf_memory, stat.filesize, 1, fd); // ④ 整体读入
    if (res < 0) goto out;

    res = elf_process_loaded(elf_file);      // ⑤ 校验 + 处理程序头
    if (res < 0) goto out;

    *file_out = elf_file;                    // 返回内存中的 ELF 映像
out:
    if (res < 0) elf_file_free(elf_file);
    fclose(fd);
    return res;
}`
};

/* M11-04 处理 PT_LOAD 程序段 —— src/loader/formats/elfloader.c（物理行 139-186） */
window.CODE_DATA.userland["elf-program-headers"] = {
    srcFile: "src/loader/formats/elfloader.c",
    srcLines: [139, 186],
    code: `// 处理一个 PT_LOAD 段：记录虚拟/物理基址与末址，bss 清零
int elf_process_phdr_pt_load(struct elf_file* elf_file, struct elf64_phdr* phdr)
{
    // ① 记录最低虚拟基址及其对应的物理位置
    if (elf_file->virtual_base_address >= (void*) phdr->p_vaddr ||
        elf_file->virtual_base_address == 0x00)
    {
        elf_file->virtual_base_address = (void*) phdr->p_vaddr;
        elf_file->physical_base_address = elf_memory(elf_file) + phdr->p_offset;
    }

    // ② 记录最高虚拟末址（p_filesz = 文件中实际字节）
    uintptr_t end_virtual_address = phdr->p_vaddr + phdr->p_filesz;
    if (elf_file->virtual_end_address <= (void*)(end_virtual_address) ||
        elf_file->virtual_end_address == 0x00)
    {
        elf_file->virtual_end_address = (void*) end_virtual_address;
        elf_file->physical_end_address = elf_memory(elf_file) + phdr->p_offset + phdr->p_filesz;
    }

    // ③ memsz > filesz 的部分是 bss，清零
    size_t filesize = phdr->p_filesz;
    size_t total_size = phdr->p_memsz;
    if (total_size > filesize)
        memset((char*)elf_file->physical_base_address + filesize, 0, total_size - filesize);
    return 0;
}

// 遍历所有程序头，仅对 PT_LOAD 段做上面的处理
int elf_process_pheaders(struct elf_file* elf_file)
{
    int res = 0;
    struct elf_header* header = elf_header(elf_file);
    for (int i = 0; i < header->e_phnum; i++)
    {
        struct elf64_phdr* phdr = elf_program_header(header, i);
        res = elf_process_pheader(elf_file, phdr);  // 内部 switch(PT_LOAD)
        if (res < 0) break;
    }
    return res;
}`
};

/* M11-05 映射 ELF 段到进程空间 —— src/task/process.c（物理行 605-630） */
window.CODE_DATA.userland["elf-map-process"] = {
    srcFile: "src/task/process.c",
    srcLines: [605, 630],
    code: `// 按各程序头把 ELF 段映射进进程独立的四级页表
static int process_map_elf(struct process *process)
{
    int res = 0;
    struct elf_file *elf_file = process->elf_file;
    struct elf_header *header = elf_header(elf_file);
    struct elf64_phdr *phdrs = elf_pheader(header);
    for (int i = 0; i < header->e_phnum; i++)
    {
        struct elf64_phdr *phdr = &phdrs[i];
        void *phdr_phys_address = elf_phdr_phys_address(elf_file, phdr);
        // 默认 present + 用户可访问
        int flags = PAGING_IS_PRESENT | PAGING_ACCESS_FROM_ALL;
        if (phdr->p_flags & PF_W)          // 段可写则加 WRITEABLE 标志
            flags |= PAGING_IS_WRITEABLE;
        // 按 p_vaddr/p_memsz 把物理段映射到进程页表(四级 PML4)
        res = paging_map_to(process->paging_desc,
            paging_align_to_lower_page((void *)(uintptr_t)phdr->p_vaddr),
            paging_align_to_lower_page(phdr_phys_address),
            paging_align_address(phdr_phys_address + phdr->p_memsz), flags);
        if (ISERR(res)) break;
    }
    return res;
}`
};

/* M11-06 用户态 stdlib 与入口 —— programs/stdlib/src/start.asm（物理行 29-39） */
window.CODE_DATA.userland["user-stdlib"] = {
    srcFile: "programs/stdlib/src/start.asm",
    srcLines: [29, 39],
    code: `[BITS 64]
; 用户程序入口(crt0)：内核把 rip 指向 _start 后开始执行
global _start
extern c_start          ; C 侧入口(内部会调用 main)
extern peachos_exit     ; 退出系统调用(命令9)

section .asm

_start:
    call c_start        ; ① 进入 C 运行时 → main()
    call peachos_exit   ; ② main 返回后请求内核退出进程
    ret`
};

/* M11-07 Shell 用户程序 —— programs/shell/src/shell.c（物理行 32-47） */
window.CODE_DATA.userland["shell-program"] = {
    srcFile: "programs/shell/src/shell.c",
    srcLines: [32, 47],
    code: `// 第一个交互式用户程序：跑在 Ring3 上的命令行
int main(int argc, char** argv)
{
    print("PeachOS v1.0.0\\n");
    while(1)
    {
        print("> ");                                  // ① 打印提示符
        char buf[1024];
        peachos_terminal_readline(buf, sizeof(buf), true); // ② 读一行输入
        print("\\n");
        peachos_system_run(buf);                      // ③ 交内核加载并运行命令
        print("\\n");
    }
    return 0;
}`
};

/* M11-08 运行第一个用户进程 —— src/kernel.c（物理行 224-234） */
window.CODE_DATA.userland["first-user-process"] = {
    srcFile: "src/kernel.c",
    srcLines: [224, 234],
    code: `// kernel_main 末尾：加载首个用户程序并降权进入 Ring3
    print("Loading program...\\n");
    struct process* process = 0;
    // ① 把 @:/blank.elf 加载为进程并切换过去
    int res = process_load_switch("@:/blank.elf", &process);
    if (res != PEACHOS_ALL_OK)
    {
        panic("Failed to load user program\\n");
    }

    // ② 跑第一个任务：经 task_return → iretq 首次降到 Ring3 用户态
    task_run_first_ever_task();`
};
