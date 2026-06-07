/**
 * 模块十二 · 内核改进与汇编基础 —— 参考源码片段
 *
 * 前 7 个为「内核改进」实现课，代码摘自 PeachOS 真实源码：
 *   src/fs/fat/fat16.c  —— fat16_new_fat_item_for_directory_item / fat16_open
 *                          / fat16_get_root_directory / fat16_to_proper_string
 *   src/task/process.c  —— process_load_binary
 *   src/task/task.asm   —— restore_general_purpose_registers
 *   src/kernel.c        —— kernel_main 收尾
 *
 * 后 8 个为概念课(汇编基础 + 彩蛋)，无对应源码：srcFile/srcLines 置 null，
 * code 放一段顶部注明「示意」的伪代码。
 *
 * srcLines 为片段在真实文件中的物理行号区间（文件头约 28~31 行 GPL 注释）。
 * codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」(第 1 行=1)，已逐函数核对。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.extras = window.CODE_DATA.extras || {};

/* M12-01 改进目录项创建函数 —— src/fs/fat/fat16.c（物理行 595-613） */
window.CODE_DATA.extras["fix-fat-dir-item"] = {
    srcFile: "src/fs/fat/fat16.c",
    srcLines: [595, 613],
    code: `// 由「目录项」创建 fat_item（区分子目录 / 普通文件）
struct fat_item *fat16_new_fat_item_for_directory_item(
        struct disk *disk, struct fat_directory_item *item)
{
    struct fat_item *f_item = kzalloc(sizeof(struct fat_item));
    if (!f_item)            // ★ 分配失败防御：返回 0 避免后续空指针解引用
        return 0;

    // ★ 关键判定：attribute 含子目录位 → 当作目录递归加载
    if (item->attribute & FAT_FILE_SUBDIRECTORY)
    {
        f_item->directory = fat16_load_fat_directory(disk, item);
        f_item->type = FAT_ITEM_TYPE_DIRECTORY;
        return f_item;
    }

    // 否则按普通文件处理：克隆目录项，记录为 FILE 类型
    f_item->type = FAT_ITEM_TYPE_FILE;
    f_item->item = fat16_clone_directory_item(item, sizeof(struct fat_directory_item));
    return f_item;
}`
};

/* M12-02 改进 fat16_open 函数 —— src/fs/fat/fat16.c（物理行 660-692） */
window.CODE_DATA.extras["fix-fat-open"] = {
    srcFile: "src/fs/fat/fat16.c",
    srcLines: [660, 692],
    code: `// 打开 FAT16 文件：当前只支持只读模式
void *fat16_open(struct disk *disk, struct path_part *path, FILE_MODE mode)
{
    struct fat_file_descriptor *descriptor = 0;
    int err_code = 0;
    if (mode != FILE_MODE_READ)   // ★ 模式校验：非只读直接拒绝
    {
        err_code = -ERDONLY;
        goto err_out;
    }

    descriptor = kzalloc(sizeof(struct fat_file_descriptor));
    if (!descriptor)              // 分配失败 → ENOMEM
    {
        err_code = -ENOMEM;
        goto err_out;
    }

    descriptor->item = fat16_get_directory_entry(disk, path);
    if (!descriptor->item)        // 路径找不到 → EIO
    {
        err_code = -EIO;
        goto err_out;
    }

    descriptor->pos = 0;
    return descriptor;            // 成功：返回描述符指针

err_out:                          // ★ 统一出错清理：释放已分配资源
    if (descriptor)
        kfree(descriptor);
    return ERROR(err_code);       // 返回错误码（不是裸 0）
}`
};

/* M12-03 改进根目录读取函数 —— src/fs/fat/fat16.c（物理行 238-288） */
window.CODE_DATA.extras["fix-root-directory"] = {
    srcFile: "src/fs/fat/fat16.c",
    srcLines: [238, 288],
    code: `// 读取 FAT16 根目录：计算起始扇区、目录项总数并读入内存
int fat16_get_root_directory(struct disk *disk,
        struct fat_private *fat_private, struct fat_directory *directory)
{
    int res = 0;
    struct fat_directory_item *dir = 0x00;
    struct fat_header *primary_header = &fat_private->header.primary_header;
    // ★ 根目录起始扇区 = FAT 副本数 × 每FAT扇区数 + 保留扇区
    int root_dir_sector_pos = (primary_header->fat_copies * primary_header->sectors_per_fat)
                               + primary_header->reserved_sectors;
    int root_dir_entries = fat_private->header.primary_header.root_dir_entries;
    int root_dir_size = (root_dir_entries * sizeof(struct fat_directory_item));
    int total_sectors = root_dir_size / disk->sector_size;
    if (root_dir_size % disk->sector_size)   // ★ 不整除则向上取整一个扇区
        total_sectors += 1;

    int total_items = fat16_get_total_items_for_directory(disk, root_dir_sector_pos);
    dir = kzalloc(root_dir_size);            // 按目录大小分配缓冲
    if (!dir) { res = -ENOMEM; goto err_out; }

    struct disk_stream *stream = fat_private->directory_stream;
    // 定位到根目录起始字节，再整块读入
    if (diskstreamer_seek(stream, fat16_sector_to_absolute(disk, root_dir_sector_pos)) != PEACHOS_ALL_OK)
    { res = -EIO; goto err_out; }
    if (diskstreamer_read(stream, dir, root_dir_size) != PEACHOS_ALL_OK)
    { res = -EIO; goto err_out; }

    directory->item = dir;                   // ★ 填充目录结构：项数组/总数/扇区范围
    directory->total = total_items;
    directory->sector_pos = root_dir_sector_pos;
    directory->ending_sector_pos = root_dir_sector_pos + total_sectors;
out:
    return res;
err_out:
    if (dir) kfree(dir);                     // 出错释放已分配缓冲
    return res;
}`
};

/* M12-04 改进二进制加载函数 —— src/task/process.c（物理行 359-404） */
window.CODE_DATA.extras["fix-process-load-binary"] = {
    srcFile: "src/task/process.c",
    srcLines: [359, 404],
    code: `// 加载纯二进制程序到进程内存（含完整错误回滚）
static int process_load_binary(const char* filename, struct process* process)
{
    void* program_data_ptr = 0x00;
    int res = 0;
    int fd = fopen(filename, "r");      // ① 打开文件
    if (!fd) { res = -EIO; goto out; }

    struct file_stat stat;              // ② fstat 取文件大小
    res = fstat(fd, &stat);
    if (res != PEACHOS_ALL_OK)
        goto out;

    program_data_ptr = kzalloc(stat.filesize);   // ③ 按大小分配内存
    if (!program_data_ptr) { res = -ENOMEM; goto out; }

    if (fread(program_data_ptr, stat.filesize, 1, fd) != 1)  // ④ 读入内容
    { res = -EIO; goto out; }

    process->filetype = PROCESS_FILETYPE_BINARY;  // ⑤ 记录类型/指针/大小
    process->ptr = program_data_ptr;
    process->size = stat.filesize;
out:
    if (res < 0)                        // ★ 出错回滚：释放已分配内存
    {
        if (program_data_ptr)
            kfree(program_data_ptr);
    }
    fclose(fd);                         // 无论成败都关闭文件描述符
    return res;
}`
};

/* M12-05 改进 FAT 文件名转换 —— src/fs/fat/fat16.c（物理行 337-354） */
window.CODE_DATA.extras["fix-fat-to-string"] = {
    srcFile: "src/fs/fat/fat16.c",
    srcLines: [337, 354],
    code: `// 把 FAT 目录项里的定长字段转成正常 C 字符串（去掉填充空格）
void fat16_to_proper_string(char **out, const char *in, size_t size)
{
    int i = 0;
    // ★ 遇到 0x00(结束) 或 0x20(空格填充) 即停止拷贝
    while (*in != 0x00 && *in != 0x20)
    {
        **out = *in;       // 拷贝一个字符到输出
        *out += 1;         // 输出指针前移
        in += 1;           // 输入指针前移
        // ★ 防越界：已达输入缓冲上限就退出
        if (i >= size - 1)
            break;
        i++;
    }
    **out = 0x00;          // ★ 补上 C 字符串结束符 '\\0'
}`
};

/* M12-06 改进寄存器恢复函数 —— src/task/task.asm（物理行 78-92） */
window.CODE_DATA.extras["fix-restore-registers"] = {
    srcFile: "src/task/task.asm",
    srcLines: [78, 92],
    code: `; void restore_general_purpose_registers(struct registers* regs);
restore_general_purpose_registers:
    push ebp
    mov ebp, esp
    mov ebx, [ebp+8]      ; ebx = regs 结构体指针(入口参数)
    mov edi, [ebx]        ; ★ 按结构体偏移逐个还原：edi = regs->edi
    mov esi, [ebx+4]      ; esi = regs->esi
    mov ebp, [ebx+8]      ; ebp = regs->ebp
    mov edx, [ebx+16]     ; edx = regs->edx
    mov ecx, [ebx+20]     ; ecx = regs->ecx
    mov eax, [ebx+24]     ; eax = regs->eax
    mov ebx, [ebx+12]     ; ★ ebx 放最后还原(之前还要用它当基址)
    add esp, 4            ; 平衡入口处压栈
    ret`
};

/* M12-07 最终内核改进 —— src/kernel.c kernel_main 收尾（物理行 159-230） */
window.CODE_DATA.extras["final-kernel-improvements"] = {
    srcFile: "src/kernel.c",
    srcLines: [159, 230],
    code: `void kernel_main()
{
    // ……前略：terminal/gdt/heap/fs/disk/idt/tss 初始化……
    // 设置分页：创建 4GB 页表并切换、开启分页
    kernel_chunk = paging_new_4gb(PAGING_IS_WRITEABLE | PAGING_IS_PRESENT | PAGING_ACCESS_FROM_ALL);
    paging_switch(kernel_chunk);
    enable_paging();

    // 注册系统调用命令 + 初始化键盘
    isr80h_register_commands();
    keyboard_init();

    // ★ 加载第一个用户进程；失败则 panic 停机
    struct process* process = 0;
    int res = process_load_switch("0:/blank.elf", &process);
    if (res != PEACHOS_ALL_OK)
        panic("Failed to load blank.elf\\n");

    // 向进程注入命令行参数
    struct command_argument argument;
    strcpy(argument.argument, "Testing!");
    argument.next = 0x00;
    process_inject_arguments(process, &argument);

    // ★ 启动有史以来第一个任务 → 降权进入用户态运行 shell
    task_run_first_ever_task();
    while(1) {}            // 主任务返回不应发生；兜底死循环
}`
};

/* M12-08 什么是汇编语言 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.extras["what-is-assembly"] = {
    srcFile: null,
    srcLines: null,
    code: `; ===== 示意：汇编是机器指令的人类可读助记符（非真实源码）=====
; 一条汇编 ≈ 一条机器指令，几乎与机器码一一对应

; 汇编源码           机器码(十六进制)       含义
mov eax, 1         ; B8 01 00 00 00       把 1 放进 eax
add eax, 2         ; 83 C0 02             eax = eax + 2
int 0x80           ; CD 80                触发软中断(系统调用)

; 汇编器(nasm) 把上面的助记符翻译成右侧机器码字节
; CPU 取指 → 译码 → 执行，吃进去的正是这些字节`
};

/* M12-09 安装模拟器 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.extras["install-emulator"] = {
    srcFile: null,
    srcLines: null,
    code: `# ===== 示意：搭建汇编学习/调试环境（非真实命令流程）=====
# 目标：能单步执行、实时观察寄存器与内存

# 1) 安装汇编器与模拟器
sudo apt install nasm        # 汇编器：把 .asm 编译成机器码
sudo apt install qemu        # 模拟器：在虚拟机里跑你的程序

# 2) 编译并运行
nasm -f bin hello.asm -o hello.bin
qemu-system-i386 hello.bin   # 启动模拟器执行

# 3) 接调试器单步执行，观察寄存器 / 内存变化
qemu ... -s -S               # 模拟器暂停并等待 gdb 连接
gdb -> target remote :1234   # 单步执行、查看 eax/esp/内存`
};

/* M12-10 汇编中的 Hello World —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.extras["hello-world-assembly"] = {
    srcFile: null,
    srcLines: null,
    code: `; ===== 示意：最小可运行汇编程序(Linux int 0x80 写屏)=====
section .data
    msg db "Hello, World!", 0x0A   ; 待输出字符串 + 换行符
    len equ $ - msg                ; 字符串长度(汇编期计算)

section .text
    global _start                  ; 程序入口标签
_start:
    mov eax, 4          ; 系统调用号 4 = sys_write
    mov ebx, 1          ; 文件描述符 1 = 标准输出
    mov ecx, msg        ; 缓冲区地址
    mov edx, len        ; 写入长度
    int 0x80            ; 陷入内核执行 write

    mov eax, 1          ; 系统调用号 1 = sys_exit
    mov ebx, 0          ; 退出码 0
    int 0x80            ; 陷入内核退出`
};

/* M12-11 晶体管与逻辑门 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.extras["transistors-logic-gates"] = {
    srcFile: null,
    srcLines: null,
    code: `// ===== 示意：晶体管 → 逻辑门 → 运算电路（非真实源码）=====
// 晶体管 = 受电压控制的开关(导通/截止)，对应 1 / 0

// 用晶体管组合出基本逻辑门：
AND(a, b) = a & b      // 与门：两者都为 1 才输出 1
OR (a, b) = a | b      // 或门：任一为 1 即输出 1
NOT(a)    = ~a         // 非门：取反

// 逻辑门再组合成「半加器」：
sum   = XOR(a, b)      // 本位和
carry = AND(a, b)      // 进位

// 半加器 → 全加器 → 多位加法器 → ALU(算术逻辑单元)
// 这正是 CPU 能做 add/cmp 等运算的物理基础`
};

/* M12-12 8086 的寄存器 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.extras["registers-8086"] = {
    srcFile: null,
    srcLines: null,
    code: `; ===== 示意：8086 / IA-32 寄存器全景（非真实源码）=====
; 通用寄存器(可拆 16/8 位)：存放运算数据
AX  ; 累加器   (AH|AL)  —— 算术/IO 默认使用
BX  ; 基址寄存器(BH|BL) —— 常做内存基址
CX  ; 计数器   (CH|CL)  —— loop/rep 的循环计数
DX  ; 数据寄存器(DH|DL) —— 端口号/乘除高位

; 指针与变址寄存器：
SP  ; 栈指针   —— 指向栈顶
BP  ; 基址指针 —— 指向当前栈帧基址
SI  ; 源变址   —— 串操作源地址
DI  ; 目的变址 —— 串操作目的地址

; 段寄存器：配合偏移定位内存
CS  ; 代码段     DS ; 数据段
SS  ; 栈段       ES ; 附加段

; 32 位扩展：EAX/EBX/... (前缀 E = Extended)`
};

/* M12-13 分段内存模型详解 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.extras["segmentation-explained"] = {
    srcFile: null,
    srcLines: null,
    code: `// ===== 示意：分段内存模型(实模式 vs 保护模式)（非真实源码）=====

// 【实模式】物理地址 = 段寄存器 × 16 + 偏移   (可寻址 1MB)
seg = 0x1000; off = 0x0020;
phys = seg * 16 + off;        // = 0x10000 + 0x20 = 0x10020

// 【保护模式】段寄存器存的是「段选择子」，不再是基址
selector = 0x08;              // 索引=1, TI=0(查 GDT), RPL=0
// CPU 用选择子查 GDT 取出该段的 base/limit/权限
descriptor = GDT[selector >> 3];
if (off > descriptor.limit) fault();        // 越界保护
if (cpl > descriptor.DPL)  fault();         // 特权级检查
phys = descriptor.base + off;               // 再加偏移得线性地址

// 同一种「段:偏移」写法，两种模式下含义完全不同`
};

/* M12-14 栈·子程序·字节序 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.extras["stack-subroutines-endian"] = {
    srcFile: null,
    srcLines: null,
    code: `// ===== 示意：栈·子程序(call/ret)·小端字节序（非真实源码）=====

// 【栈】向低地址增长，push 压入 / pop 弹出
push eax        ; esp -= 4, [esp] = eax
pop  ebx        ; ebx = [esp], esp += 4

// 【子程序】call 压入返回地址，ret 弹出并跳回
call func       ; push 返回地址(下一条指令) → 跳转到 func
; --- func 的函数序言/收尾(建立与销毁栈帧) ---
func:
    push ebp        ; 保存调用者栈帧基址
    mov  ebp, esp   ; ebp 指向本帧基址
    ; ... 局部变量位于 [ebp-x] ...
    mov  esp, ebp   ; 函数收尾：回收局部空间
    pop  ebp        ; 还原调用者栈帧
    ret             ; 弹出返回地址并跳回

// 【小端】多字节数据「低字节存低地址」
// 0x12345678 存为: 78 56 34 12 (地址由低到高)`
};

/* M12-15 彩蛋 · 通往 64 位 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.extras["bonus-lecture"] = {
    srcFile: null,
    srcLines: null,
    code: `// ===== 示意：32 位内核回顾 & 通往 64 位长模式（非真实源码）=====

// 【已完成 · 32 位主线】
boot16 -> protected_mode(32位) -> paging -> 中断/IDT
      -> 磁盘/FAT16 -> 任务/进程 -> 用户态 Ring3 -> shell

// 【下一步 · 进入 64 位 Long Mode】
if (cpuid_supports_long_mode()) {
    enable_PAE();               // CR4.PAE = 1 (物理地址扩展)
    load_PML4();                // 4 级页表(PML4/PDPT/PD/PT)
    set_EFER_LME();             // 打开长模式使能位
    enable_paging();            // 与之配合正式进入 64 位
}

// 64 位新增：RAX..R15 共 16 个通用寄存器、48 位虚拟地址
// 之后可继续做：图形界面(GUI) 内核、更多驱动与多核支持`
};
