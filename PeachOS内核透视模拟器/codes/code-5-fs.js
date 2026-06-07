/**
 * 模块五 · 磁盘与文件系统 —— 参考源码片段
 *
 * 真实源码摘自 PeachOS：
 *   src/disk/disk.h          —— struct disk 抽象与 C 层磁盘接口声明
 *   src/disk/disk.c          —— disk_read_sector / disk_search_and_init / disk_read_block
 *   src/disk/streamer.c      —— diskstreamer_new / seek / read（按字节流读盘）
 *   src/fs/pparser.c         —— pathparser_parse（路径→驱动号+段链表）
 *   src/fs/file.c            —— VFS：filesystems[]/file_descriptors[] / fs_resolve / fopen/fread/fseek/fstat/fclose
 *   src/fs/fat/fat16.c       —— FAT16：结构体 / fat16_resolve / get_directory_entry / open/read/seek/stat/close
 *
 * srcLines 为片段在真实文件中的物理行号区间（文件头约 31 行 GPL 注释）。
 * 概念课（what-is-filesystem / fat-explained / vfs-layer）无对应源码，srcFile/srcLines 置 null，code 放示意伪代码。
 * codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」(第 1 行=1)。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.fs = window.CODE_DATA.fs || {};

/* M5-01 准备从硬盘读取 —— src/disk/disk.h struct disk + 接口声明（物理行 43-62） */
window.CODE_DATA.fs["prepare-read-disk"] = {
    srcFile: "src/disk/disk.h",
    srcLines: [43, 62],
    code: `// struct disk：把一块物理磁盘抽象成结构体，供 C 层驱动统一操作
struct disk
{
    PEACHOS_DISK_TYPE type;        // 磁盘类型(真实物理盘=0)
    int sector_size;              // 扇区大小(512 字节)

    int id;                       // 磁盘编号(0)

    struct filesystem* filesystem; // 绑定的文件系统(由 fs_resolve 认领)
    void* fs_private;              // 文件系统私有数据(如 fat_private)
};

// C 层磁盘驱动对外接口：
void disk_search_and_init();                 // 探测并初始化磁盘
struct disk* disk_get(int index);            // 按编号取磁盘
int disk_read_block(struct disk* idisk, unsigned int lba, int total, void* buf); // 按 LBA 读 total 个扇区到 buf`
};

/* M5-02 用 ATA 控制器在 C 中读盘 —— src/disk/disk.c disk_read_sector（物理行 40-69） */
window.CODE_DATA.fs["ata-read-c"] = {
    srcFile: "src/disk/disk.c",
    srcLines: [40, 69],
    code: `// 用 ATA 控制器按 LBA 读 total 个扇区到 buf（C 复刻汇编的 ata_lba_read）
int disk_read_sector(int lba, int total, void* buf)
{
    outb(0x1F6, (lba >> 24) | 0xE0);              // 发 LBA 高位 + 选主盘
    outb(0x1F2, total);                            // 要读的扇区总数
    outb(0x1F3, (unsigned char)(lba & 0xff));      // LBA 低 8 位
    outb(0x1F4, (unsigned char)(lba >> 8));        // LBA 中 8 位
    outb(0x1F5, (unsigned char)(lba >> 16));       // LBA 高 8 位
    outb(0x1F7, 0x20);                             // 发读命令 0x20

    unsigned short* ptr = (unsigned short*) buf;
    for (int b = 0; b < total; b++)
    {
        // 轮询状态端口，等 DRQ(0x08) 置位表示数据就绪
        char c = insb(0x1F7);
        while(!(c & 0x08))
        {
            c = insb(0x1F7);
        }

        // 把一个扇区(256 字 = 512 字节)从硬盘搬进内存
        for (int i = 0; i < 256; i++)
        {
            *ptr = insw(0x1F0);
            ptr++;
        }
    }
    return 0;
}`
};

/* M5-03 改进磁盘驱动 —— src/disk/disk.c disk_search_and_init / disk_get / disk_read_block（物理行 70-96） */
window.CODE_DATA.fs["improve-disk-driver"] = {
    srcFile: "src/disk/disk.c",
    srcLines: [70, 96],
    code: `// 探测并初始化磁盘：填好 struct disk，再让 VFS 认领文件系统
void disk_search_and_init()
{
    memset(&disk, 0, sizeof(disk));
    disk.type = PEACHOS_DISK_TYPE_REAL;     // 真实物理盘
    disk.sector_size = PEACHOS_SECTOR_SIZE; // 512 字节/扇区
    disk.id = 0;
    disk.filesystem = fs_resolve(&disk);    // 遍历驱动找谁能识别本盘
}

// 按编号取磁盘(目前只支持 0 号盘)
struct disk* disk_get(int index)
{
    if (index != 0)
        return 0;
    return &disk;
}

// 统一读块入口：校验是本盘后，转交底层 ATA 读扇区
int disk_read_block(struct disk* idisk, unsigned int lba, int total, void* buf)
{
    if (idisk != &disk)
    {
        return -EIO;
    }
    return disk_read_sector(lba, total, buf);
}`
};

/* M5-04 什么是文件系统 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.fs["what-is-filesystem"] = {
    srcFile: null,
    srcLines: null,
    code: `/* ===== 示意：文件系统是建在裸扇区之上的组织层（非真实源码）===== */

/* 最底层：磁盘只认「扇区」——按 512 字节为单位的编号块 */
sector[0], sector[1], sector[2], ... sector[N];   // 一堆没名字的字节块

/* 没有文件系统时：你只能说"读第 100 号扇区"，无法说"读 a.txt" */

/* 文件系统 = 在扇区之上加一层「目录项 + 簇链」的组织规则 */
struct directory_entry {
    char     name[11];      // 文件名 a.txt
    uint16_t first_cluster; // 内容从哪个簇开始
    uint32_t filesize;      // 文件多大
};

/* 于是裸磁盘变成「有文件名的存储」： */
fopen("0:/a.txt", "r");     // 用名字打开，而不是扇区号
/* pparser 解析路径 -> VFS 选驱动 -> FAT16 顺簇链读出内容 */`
};

/* M5-05 创建路径解析器 —— src/fs/pparser.c pathparser_parse（物理行 143-199） */
window.CODE_DATA.fs["path-parser"] = {
    srcFile: "src/fs/pparser.c",
    srcLines: [143, 199],
    code: `// 把 "0:/folder/file.txt" 解析成「驱动号 + 路径段链表」
struct path_root* pathparser_parse(const char* path, const char* current_directory_path)
{
    int res = 0;
    const char* tmp_path = path;
    struct path_root* path_root = NULL;
    struct path_part* first_part = NULL;
    struct path_part* part = NULL;

    if (strlen(path) > PEACHOS_MAX_PATH) { res = -1; goto out; }

    // (1) 取驱动号：校验 "0:/" 格式，返回 0 并把指针推进 3 字节
    res = pathparser_get_drive_by_path(&tmp_path);
    if (res < 0) { res = -1; goto out; }

    // (2) 建根节点，记录驱动号
    path_root = pathparser_create_root(res);
    if (!path_root) { res = -1; goto out; }

    // (3) 切出第一段(folder)，挂到根上
    first_part = pathparser_parse_path_part(NULL, &tmp_path);
    if (!first_part) { res = -1; goto out; }
    path_root->first = first_part;

    // (4) 循环切出后续每一段(file.txt...)，串成链表
    part = pathparser_parse_path_part(first_part, &tmp_path);
    while(part)
    {
        part = pathparser_parse_path_part(part, &tmp_path);
    }
out:
    return path_root;
}`
};

/* M5-06 创建磁盘流 —— src/disk/streamer.c diskstreamer_new/seek/read（物理行 37-95） */
window.CODE_DATA.fs["disk-stream"] = {
    srcFile: "src/disk/streamer.c",
    srcLines: [37, 95],
    code: `// 新建一个磁盘流：绑定磁盘，读位置 pos 从 0 开始
struct disk_stream* diskstreamer_new(int disk_id)
{
    struct disk* disk = disk_get(disk_id);
    if (!disk) { return 0; }
    struct disk_stream* streamer = kzalloc(sizeof(struct disk_stream));
    streamer->pos = 0;
    streamer->disk = disk;
    return streamer;
}

// 把流的读位置移动到任意字节偏移
int diskstreamer_seek(struct disk_stream* stream, int pos)
{
    stream->pos = pos;
    return 0;
}

// 从当前 pos 读 total 字节(可跨扇区)：屏蔽 512 字节边界
int diskstreamer_read(struct disk_stream* stream, void* out, int total)
{
    int sector = stream->pos / PEACHOS_SECTOR_SIZE;   // pos 落在哪个扇区
    int offset = stream->pos % PEACHOS_SECTOR_SIZE;   // 扇区内的字节偏移
    int total_to_read = total;
    bool overflow = (offset+total_to_read) >= PEACHOS_SECTOR_SIZE;
    char buf[PEACHOS_SECTOR_SIZE];

    if (overflow)   // 这次最多读到扇区末尾，剩下的递归再读
    {
        total_to_read -= (offset+total_to_read) - PEACHOS_SECTOR_SIZE;
    }

    int res = disk_read_block(stream->disk, sector, 1, buf);  // 整扇区读进 buf
    if (res < 0) { goto out; }

    for (int i = 0; i < total_to_read; i++)
    {
        *(char*)out++ = buf[offset+i];   // 从扇区内偏移处拷出需要的字节
    }

    stream->pos += total_to_read;
    if (overflow)   // 还没读够，跨到下一扇区递归续读
    {
        res = diskstreamer_read(stream, out, total-total_to_read);
    }
out:
    return res;
}`
};

/* M5-07 文件分配表(FAT)详解 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.fs["fat-explained"] = {
    srcFile: null,
    srcLines: null,
    code: `/* ===== 示意：FAT 是一张「簇 -> 下一簇」的链表（非真实源码）===== */

/* 磁盘内容区被切成等大的「簇」(cluster)，FAT 表每个簇一个表项 */
uint16_t FAT[] = {
    /* 簇号:  2     3       4     5       6   */
              4,    5,  0xFFFF,   6,  0xFFFF
};
/* 含义：簇2 -> 簇4 -> 簇5 -> 结束 ；这串簇拼成 file_A 的完整内容 */

/* 读文件 file_A(起始簇=2) 时顺着链走： */
int cluster = 2;                 // 目录项里记录的起始簇
while (cluster != 0xFFFF) {      // 0xFFFF/0xFFF8 = 链结束标记
    read_cluster(cluster);       // 读出这个簇的数据
    cluster = FAT[cluster];      // 跳到下一个簇
}
/* 0xFF7=坏簇，0x000=空闲簇 —— FAT 同时也是空间分配表 */`
};

/* M5-08 开始创建 FAT 文件系统 —— src/fs/fat/fat16.c fat_private + fat16_fs + fat16_init（物理行 138-174） */
window.CODE_DATA.fs["create-fat-fs"] = {
    srcFile: "src/fs/fat/fat16.c",
    srcLines: [138, 174],
    code: `// FAT16 私有数据：挂在 disk->fs_private，保存解析后的全部状态
struct fat_private
{
    struct fat_h header;                 // 引导扇区头(主头+扩展头)
    struct fat_directory root_directory; // 解析好的根目录

    struct disk_stream *cluster_read_stream; // 读数据簇的流
    struct disk_stream *fat_read_stream;     // 读 FAT 表的流
    struct disk_stream *directory_stream;    // 读目录的流
};

// 把 FAT16 驱动登记成一个 filesystem，函数指针指向各实现
struct filesystem fat16_fs =
{
    .resolve = fat16_resolve,   // 能否识别这块盘
    .open = fat16_open,
    .read = fat16_read,
    .seek = fat16_seek,
    .stat = fat16_stat,
    .close = fat16_close
};

// 初始化驱动：起名 "FAT16"，返回该 filesystem 给 VFS 注册
struct filesystem *fat16_init()
{
    strcpy(fat16_fs.name, "FAT16");
    return &fat16_fs;
}`
};

/* M5-09 理解虚拟文件系统(VFS)层 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.fs["vfs-layer"] = {
    srcFile: null,
    srcLines: null,
    code: `/* ===== 示意：VFS 用统一函数指针屏蔽具体文件系统（非真实源码）===== */

/* 每种文件系统都实现同一套回调，填进一个 filesystem 结构 */
struct filesystem {
    FS_RESOLVE_FUNCTION resolve;  // 认领磁盘
    FS_OPEN_FUNCTION    open;     // 打开文件
    FS_READ_FUNCTION    read;     // 读
    FS_SEEK_FUNCTION    seek;     // 定位
    FS_STAT_FUNCTION    stat;     // 取属性
    FS_CLOSE_FUNCTION   close;    // 关闭
    char name[20];
};

/* 上层只调统一接口，VFS 转发给该盘绑定的驱动 */
int fread(void* ptr, ... , int fd) {
    desc = file_get_descriptor(fd);
    // 不关心底层是 FAT16 还是别的，照着指针调即可
    return desc->filesystem->read(desc->disk, desc->private, size, nmemb, ptr);
}
/* 想加 ext2/NTFS？实现同一套回调、注册进 filesystems[] 即可 */`
};

/* M5-10 实现 VFS 核心功能 —— src/fs/file.c 两张全局表 + file_new_descriptor + fs_resolve（物理行 41-158） */
window.CODE_DATA.fs["vfs-core"] = {
    srcFile: "src/fs/file.c",
    srcLines: [41, 158],
    code: `// VFS 两张全局表：注册的文件系统 + 打开的文件描述符
struct filesystem* filesystems[PEACHOS_MAX_FILESYSTEMS];
struct file_descriptor* file_descriptors[PEACHOS_MAX_FILE_DESCRIPTORS];

// 分配一个文件描述符：找空槽，下标+1 作为句柄(描述符从 1 开始)
static int file_new_descriptor(struct file_descriptor** desc_out)
{
    int res = -ENOMEM;
    for (int i = 0; i < PEACHOS_MAX_FILE_DESCRIPTORS; i++)
    {
        if (file_descriptors[i] == 0)
        {
            struct file_descriptor* desc = kzalloc(sizeof(struct file_descriptor));
            desc->index = i + 1;            // 句柄 = 槽位下标 + 1
            file_descriptors[i] = desc;
            *desc_out = desc;
            res = 0;
            break;
        }
    }
    return res;
}

// fs_resolve：遍历所有驱动，谁的 resolve 返回 0 就是能识别本盘的
struct filesystem* fs_resolve(struct disk* disk)
{
    struct filesystem* fs = 0;
    for (int i = 0; i < PEACHOS_MAX_FILESYSTEMS; i++)
    {
        if (filesystems[i] != 0 && filesystems[i]->resolve(disk) == 0)
        {
            fs = filesystems[i];        // 认领成功
            break;
        }
    }
    return fs;
}`
};

/* M5-11 实现 FAT16 驱动核心 —— src/fs/fat/fat16.c fat16_resolve（物理行 289-367） */
window.CODE_DATA.fs["fat16-core"] = {
    srcFile: "src/fs/fat/fat16.c",
    srcLines: [289, 367],
    code: `// fat16_resolve：判断这块盘是不是 FAT16，是则初始化 private 与根目录
int fat16_resolve(struct disk *disk)
{
    int res = 0;
    struct fat_private *fat_private = kzalloc(sizeof(struct fat_private));
    fat16_init_private(disk, fat_private);   // 建三条磁盘流

    disk->fs_private = fat_private;
    disk->filesystem = &fat16_fs;

    struct disk_stream *stream = diskstreamer_new(disk->id);
    if (!stream) { res = -ENOMEM; goto out; }

    // (1) 读引导扇区到 header
    if (diskstreamer_read(stream, &fat_private->header, sizeof(fat_private->header)) != PEACHOS_ALL_OK)
    {
        res = -EIO;
        goto out;
    }

    // (2) 校验扩展头签名是否 0x29 —— 不是就不归本驱动管
    if (fat_private->header.shared.extended_header.signature != 0x29)
    {
        res = -EFSNOTUS;
        goto out;
    }

    // (3) 读取并解析根目录
    if (fat16_get_root_directory(disk, fat_private, &fat_private->root_directory) != PEACHOS_ALL_OK)
    {
        res = -EIO;
        goto out;
    }
out:
    if (stream) { diskstreamer_close(stream); }
    if (res < 0) { kfree(fat_private); disk->fs_private = 0; } // 不是 FAT16，回滚
    return res;
}`
};

/* M5-12 实现 FAT16 结构体 —— src/fs/fat/fat16.c 目录项/fat_item/描述符（物理行 97-137） */
window.CODE_DATA.fs["fat16-structures"] = {
    srcFile: "src/fs/fat/fat16.c",
    srcLines: [97, 137],
    code: `// 32 字节的目录项：磁盘上每个文件/子目录的元数据
struct fat_directory_item
{
    uint8_t  filename[8];                 // 8.3 文件名主体
    uint8_t  ext[3];                      // 扩展名
    uint8_t  attribute;                   // 属性位(只读/子目录...)
    uint8_t  reserved;
    uint8_t  creation_time_tenths_of_a_sec;
    uint16_t creation_time;
    uint16_t creation_date;
    uint16_t last_access;
    uint16_t high_16_bits_first_cluster;  // 起始簇高 16 位
    uint16_t last_mod_time;
    uint16_t last_mod_date;
    uint16_t low_16_bits_first_cluster;   // 起始簇低 16 位
    uint32_t filesize;                    // 文件大小(字节)
} __attribute__((packed));

// fat_item：统一表示「文件」或「目录」(联合体二选一)
struct fat_item
{
    union {
        struct fat_directory_item *item;  // 当它是文件
        struct fat_directory *directory;  // 当它是目录
    };
    FAT_ITEM_TYPE type;                   // 区分是文件还是目录
};

// 打开文件后的描述符：指向 fat_item，并记录当前读位置
struct fat_file_descriptor
{
    struct fat_item *item;
    uint32_t pos;                         // 文件内读取偏移
};`
};

/* M5-13 实现 FAT16 解析函数 —— src/fs/fat/fat16.c find_item_in_directory + get_directory_entry（物理行 615-659） */
window.CODE_DATA.fs["fat16-resolver"] = {
    srcFile: "src/fs/fat/fat16.c",
    srcLines: [615, 659],
    code: `// 在一个目录里按名字找匹配项，找到就封装成 fat_item
struct fat_item *fat16_find_item_in_directory(struct disk *disk, struct fat_directory *directory, const char *name)
{
    struct fat_item *f_item = 0;
    char tmp_filename[PEACHOS_MAX_PATH];
    for (int i = 0; i < directory->total; i++)
    {
        fat16_get_full_relative_filename(&directory->item[i], tmp_filename, sizeof(tmp_filename));
        if (istrncmp(tmp_filename, name, sizeof(tmp_filename)) == 0)
        {
            f_item = fat16_new_fat_item_for_directory_item(disk, &directory->item[i]);
        }
    }
    return f_item;
}

// 沿路径段逐级定位：根目录 -> 子目录 -> ... -> 目标文件
struct fat_item *fat16_get_directory_entry(struct disk *disk, struct path_part *path)
{
    struct fat_private *fat_private = disk->fs_private;
    struct fat_item *current_item = 0;
    // (1) 先在根目录找第一段
    struct fat_item *root_item = fat16_find_item_in_directory(disk, &fat_private->root_directory, path->part);
    if (!root_item) { goto out; }

    struct path_part *next_part = path->next;
    current_item = root_item;
    while (next_part != 0)        // (2) 还有下一段就继续往里钻
    {
        if (current_item->type != FAT_ITEM_TYPE_DIRECTORY) { current_item = 0; break; }
        // (3) 在当前子目录里找下一段
        struct fat_item *tmp_item = fat16_find_item_in_directory(disk, current_item->directory, next_part->part);
        fat16_fat_item_free(current_item);
        current_item = tmp_item;
        next_part = next_part->next;
    }
out:
    return current_item;
}`
};

/* M5-14 实现 VFS fopen —— src/fs/file.c fopen（物理行 159-249） */
window.CODE_DATA.fs["vfs-fopen"] = {
    srcFile: "src/fs/file.c",
    srcLines: [159, 249],
    code: `// 统一打开入口：解析路径 -> 选盘 -> 委托驱动 open -> 分配描述符返回句柄
int fopen(const char* filename, const char* mode_str)
{
    int res = 0;
    // (1) 解析 "0:/path/file" -> 驱动号 + 路径段链表
    struct path_root* root_path = pathparser_parse(filename, NULL);
    if (!root_path) { res = -EINVARG; goto out; }
    if (!root_path->first) { res = -EINVARG; goto out; }

    // (2) 按驱动号取磁盘，确认它已绑定文件系统
    struct disk* disk = disk_get(root_path->drive_no);
    if (!disk) { res = -EIO; goto out; }
    if (!disk->filesystem) { res = -EIO; goto out; }

    // (3) 解析打开模式(r/w/a)
    FILE_MODE mode = file_get_mode_by_string(mode_str);
    if (mode == FILE_MODE_INVALID) { res = -EINVARG; goto out; }

    // (4) 委托具体文件系统打开，拿到私有数据
    void* descriptor_private_data = disk->filesystem->open(disk, root_path->first, mode);
    if (ISERR(descriptor_private_data)) { res = ERROR_I(descriptor_private_data); goto out; }

    // (5) 分配 VFS 文件描述符，记录驱动/磁盘/私有数据，返回整数句柄
    struct file_descriptor* desc = 0;
    res = file_new_descriptor(&desc);
    if (res < 0) { goto out; }
    desc->filesystem = disk->filesystem;
    desc->private = descriptor_private_data;
    desc->disk = disk;
    res = desc->index;          // 句柄(>=1)
out:
    if (res < 0) { res = 0; }   // fopen 失败统一返回 0
    return res;
}`
};

/* M5-15 实现 FAT16 fopen —— src/fs/fat/fat16.c fat16_open（物理行 660-693） */
window.CODE_DATA.fs["fat16-fopen"] = {
    srcFile: "src/fs/fat/fat16.c",
    srcLines: [660, 693],
    code: `// FAT16 的打开实现：VFS fopen 第(4)步委托到这里
void *fat16_open(struct disk *disk, struct path_part *path, FILE_MODE mode)
{
    struct fat_file_descriptor *descriptor = 0;
    int err_code = 0;
    if (mode != FILE_MODE_READ)      // 本实现只读
    {
        err_code = -ERDONLY;
        goto err_out;
    }

    descriptor = kzalloc(sizeof(struct fat_file_descriptor));  // 分配 FAT 描述符
    if (!descriptor) { err_code = -ENOMEM; goto err_out; }

    // 沿路径解析到具体 fat_item(即 fat16_get_directory_entry)
    descriptor->item = fat16_get_directory_entry(disk, path);
    if (!descriptor->item) { err_code = -EIO; goto err_out; }

    descriptor->pos = 0;             // 读位置从文件头开始
    return descriptor;               // 返回私有数据给 VFS

err_out:
    if (descriptor)
        kfree(descriptor);
    return ERROR(err_code);
}`
};

/* M5-16 实现 VFS fread —— src/fs/file.c fread（物理行 298-317） */
window.CODE_DATA.fs["vfs-fread"] = {
    srcFile: "src/fs/file.c",
    srcLines: [298, 317],
    code: `// 统一读取入口：校验参数 -> 按句柄取描述符 -> 委托驱动 read
int fread(void* ptr, uint32_t size, uint32_t nmemb, int fd)
{
    int res = 0;
    if (size == 0 || nmemb == 0 || fd < 1)   // 参数校验
    {
        res = -EINVARG;
        goto out;
    }

    struct file_descriptor* desc = file_get_descriptor(fd);  // 句柄 -> 描述符
    if (!desc)
    {
        res = -EINVARG;
        goto out;
    }

    // 委托该盘绑定的文件系统去读，size x nmemb 字节拷进 ptr
    res = desc->filesystem->read(desc->disk, desc->private, size, nmemb, (char*) ptr);
out:
    return res;
}`
};

/* M5-17 实现 FAT16 fread —— src/fs/fat/fat16.c fat16_read（物理行 730-752） */
window.CODE_DATA.fs["fat16-fread"] = {
    srcFile: "src/fs/fat/fat16.c",
    srcLines: [730, 752],
    code: `// FAT16 读取实现：从起始簇沿簇链 + offset 用 disk_stream 逐块读
int fat16_read(struct disk *disk, void *descriptor, uint32_t size, uint32_t nmemb, char *out_ptr)
{
    int res = 0;
    struct fat_file_descriptor *fat_desc = descriptor;
    struct fat_directory_item *item = fat_desc->item->item;   // 取目录项
    int offset = fat_desc->pos;                               // 当前读位置
    for (uint32_t i = 0; i < nmemb; i++)
    {
        // 从起始簇 + offset 处沿簇链定位，读 size 字节到 out_ptr
        res = fat16_read_internal(disk, fat16_get_first_cluster(item), offset, size, out_ptr);
        if (ISERR(res)) { goto out; }
        out_ptr += size;     // 输出指针前移
        offset  += size;     // 读位置前移
    }
    fat_desc->pos = offset;  // 回写新的读位置
    res = nmemb;             // 返回成功读取的元素个数
out:
    return res;
}`
};

/* M5-18 实现 VFS fseek —— src/fs/file.c fseek（物理行 284-298） */
window.CODE_DATA.fs["vfs-fseek"] = {
    srcFile: "src/fs/file.c",
    srcLines: [284, 298],
    code: `// 统一定位入口：按句柄取描述符 -> 委托驱动 seek 调整读位置
int fseek(int fd, int offset, FILE_SEEK_MODE whence)
{
    int res = 0;
    struct file_descriptor* desc = file_get_descriptor(fd);
    if (!desc)
    {
        res = -EIO;
        goto out;
    }

    // whence = SEEK_SET / SEEK_CUR / SEEK_END，交给具体文件系统处理
    res = desc->filesystem->seek(desc->private, offset, whence);
out:
    return res;
}`
};

/* M5-19 实现 FAT16 fseek —— src/fs/fat/fat16.c fat16_seek（物理行 753-791） */
window.CODE_DATA.fs["fat16-fseek"] = {
    srcFile: "src/fs/fat/fat16.c",
    srcLines: [753, 791],
    code: `int fat16_seek(void *private, uint32_t offset, FILE_SEEK_MODE seek_mode)
{
    int res = 0;
    struct fat_file_descriptor *desc = private;
    struct fat_item *desc_item = desc->item;
    if (desc_item->type != FAT_ITEM_TYPE_FILE)   // 只能 seek 文件
    {
        res = -EINVARG;
        goto out;
    }

    struct fat_directory_item *ritem = desc_item->item;
    if (offset >= ritem->filesize)               // 越界检查
    {
        res = -EIO;
        goto out;
    }

    switch (seek_mode)
    {
    case SEEK_SET:
        desc->pos = offset;       // 从头定位
        break;
    case SEEK_END:
        res = -EUNIMP;            // 未实现
        break;
    case SEEK_CUR:
        desc->pos += offset;      // 从当前位置相对移动
        break;
    default:
        res = -EINVARG;
        break;
    }
out:
    return res;
}`
};

/* M5-20 实现 VFS fstat —— src/fs/file.c fstat（物理行 250-264） */
window.CODE_DATA.fs["vfs-fstat"] = {
    srcFile: "src/fs/file.c",
    srcLines: [250, 264],
    code: `// 统一属性查询：按句柄取描述符 -> 委托驱动 stat 填 file_stat
int fstat(int fd, struct file_stat* stat)
{
    int res = 0;
    struct file_descriptor* desc = file_get_descriptor(fd);
    if (!desc)
    {
        res = -EIO;
        goto out;
    }

    // 把文件大小、只读标志等填进调用者的 stat 结构
    res = desc->filesystem->stat(desc->disk, desc->private, stat);
out:
    return res;
}`
};

/* M5-21 实现 FAT16 fstat —— src/fs/fat/fat16.c fat16_stat（物理行 707-729） */
window.CODE_DATA.fs["fat16-fstat"] = {
    srcFile: "src/fs/fat/fat16.c",
    srcLines: [707, 729],
    code: `int fat16_stat(struct disk* disk, void* private, struct file_stat* stat)
{
    int res = 0;
    struct fat_file_descriptor* descriptor = (struct fat_file_descriptor*) private;
    struct fat_item* desc_item = descriptor->item;
    if (desc_item->type != FAT_ITEM_TYPE_FILE)   // 只能 stat 文件
    {
        res = -EINVARG;
        goto out;
    }

    struct fat_directory_item* ritem = desc_item->item;   // 取目录项
    stat->filesize = ritem->filesize;                     // 填文件大小
    stat->flags = 0x00;

    if (ritem->attribute & FAT_FILE_READ_ONLY)            // 只读属性位
    {
        stat->flags |= FILE_STAT_READ_ONLY;
    }
out:
    return res;
}`
};

/* M5-22 实现 VFS fclose —— src/fs/file.c fclose（物理行 265-283） */
window.CODE_DATA.fs["vfs-fclose"] = {
    srcFile: "src/fs/file.c",
    srcLines: [265, 283],
    code: `// 统一关闭入口：委托驱动释放私有数据 -> 归还描述符槽位
int fclose(int fd)
{
    int res = 0;
    struct file_descriptor* desc = file_get_descriptor(fd);
    if (!desc)
    {
        res = -EIO;
        goto out;
    }

    // 委托文件系统释放它的私有数据
    res = desc->filesystem->close(desc->private);
    if (res == PEACHOS_ALL_OK)
    {
        file_free_descriptor(desc);   // 清空并归还 file_descriptors 槽位
    }
out:
    return res;
}`
};

/* M5-23 实现 FAT16 fclose —— src/fs/fat/fat16.c fat16_close + free_file_descriptor（物理行 694-706） */
window.CODE_DATA.fs["fat16-fclose"] = {
    srcFile: "src/fs/fat/fat16.c",
    srcLines: [694, 706],
    code: `// 释放 FAT 文件描述符占用的堆内存
static void fat16_free_file_descriptor(struct fat_file_descriptor* desc)
{
    fat16_fat_item_free(desc->item);  // 先释放它引用的 fat_item(及目录/目录项)
    kfree(desc);                       // 再释放描述符本身
}

int fat16_close(void* private)
{
    fat16_free_file_descriptor((struct fat_file_descriptor*) private);
    return 0;
}`
};
