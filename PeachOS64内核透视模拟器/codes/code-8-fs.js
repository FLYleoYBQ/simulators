/**
 * 模块八 · 文件系统（VFS · FAT16）—— 参考源码片段
 *
 * 真实源码摘自 PeachOS 64 位课程：
 *   src/fs/file.c        —— fs_resolve / fopen / fread（VFS 层）
 *   src/fs/pparser.c     —— pathparser_get_drive_by_path / pathparser_parse（路径解析）
 *   src/fs/fat/fat16.c   —— 结构体 / fat16_resolve / 簇链 / 按路径定位
 *
 * srcLines 为片段在真实文件中的物理行号区间（文件头约 27 行 GPL 注释）。
 * codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」(第 1 行=1)。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.fs = window.CODE_DATA.fs || {};

/* M8-01 VFS 虚拟文件系统层 —— src/fs/file.c（物理行 40-153） */
window.CODE_DATA.fs["vfs-layer-64"] = {
    srcFile: "src/fs/file.c",
    srcLines: [40, 75],
    code: `// 两张全局表：注册的文件系统 与 打开的文件描述符
struct filesystem* filesystems[PEACHOS_MAX_FILESYSTEMS];
struct file_descriptor* file_descriptors[PEACHOS_MAX_FILE_DESCRIPTORS];

// 把一个文件系统驱动插入空槽
void fs_insert_filesystem(struct filesystem* filesystem)
{
    struct filesystem** fs = fs_get_free_filesystem();
    if (!fs) { print("Problem inserting filesystem"); while(1){} }
    *fs = filesystem;
}

// 静态加载：把 fat16_init() 注册进 filesystems[]
static void fs_static_load()
{
    fs_insert_filesystem(fat16_init());
}

// 遍历所有驱动，找出能识别该磁盘的那个
struct filesystem* fs_resolve(struct disk* disk)
{
    struct filesystem* fs = 0;
    for (int i = 0; i < PEACHOS_MAX_FILESYSTEMS; i++)
    {
        // 调每个驱动的 resolve 探测，==0 表示认领成功
        if (filesystems[i] != 0 && filesystems[i]->resolve(disk) == 0)
        {
            fs = filesystems[i];
            break;
        }
    }
    return fs;
}`
};

/* M8-02 路径解析器（多分区）—— src/fs/pparser.c（物理行 42-194） */
window.CODE_DATA.fs["path-parser-64"] = {
    srcFile: "src/fs/pparser.c",
    srcLines: [44, 120],
    code: `// 取驱动号：校验 N:/ 或 @:/，@ 解析为主文件系统盘
static int pathparser_get_drive_by_path(const char** path)
{
    if(!pathparser_path_valid_format(*path))
        return -EBADPATH;     // 必须形如 0:/ 或 @:/

    char drive_character = *path[0];
    int drive_no = tonumericdigit(*path[0]);
    if (drive_character == '@')
    {
        // @ → 主文件系统盘(64 位多分区特性)
        struct disk* primary_fs_disk = disk_primary_fs_disk();
        if (!primary_fs_disk) return -EIO;
        drive_no = primary_fs_disk->id;
    }
    *path += 3;   // 跳过 "0:/" 三字节
    return drive_no;
}

// 解析整条路径 → 驱动号 + 路径段链表
struct path_root* pathparser_parse(const char* path,
                                   const char* current_directory_path)
{
    int res = 0;
    const char* tmp_path = path;
    struct path_root* path_root = NULL;
    struct path_part* first_part = NULL;
    struct path_part* part = NULL;

    res = pathparser_get_drive_by_path(&tmp_path); // 取驱动号
    if (res < 0) { res = -1; goto out; }
    path_root = pathparser_create_root(res);       // 建根节点
    if (!path_root) { res = -1; goto out; }

    // 切出第一段挂到根上
    first_part = pathparser_parse_path_part(NULL, &tmp_path);
    if (!first_part) { res = -1; goto out; }
    path_root->first = first_part;

    // 循环切出后续段，串成链表
    part = pathparser_parse_path_part(first_part, &tmp_path);
    while(part)
        part = pathparser_parse_path_part(part, &tmp_path);
out:
    return path_root;
}`
};

/* M8-03 FAT16 识别 fat16_resolve —— src/fs/fat/fat16.c（物理行 289-340） */
window.CODE_DATA.fs["fat16-resolve"] = {
    srcFile: "src/fs/fat/fat16.c",
    srcLines: [280, 330],
    code: `// VFS 调它来探测该磁盘是不是 FAT16
int fat16_resolve(struct disk *disk)
{
    int res = 0;
    struct fat_private *fat_private = kzalloc(sizeof(struct fat_private));
    fat16_init_private(disk, fat_private);

    disk->fs_private = fat_private;
    disk->filesystem = &fat16_fs;

    // 用磁盘流读引导扇区到 fat_header
    struct disk_stream *stream = diskstreamer_new_from_disk(disk);
    if (!stream) { res = -ENOMEM; goto out; }
    if (diskstreamer_read(stream, &fat_private->header,
                          sizeof(fat_private->header)) != PEACHOS_ALL_OK)
    { res = -EIO; goto out; }

    // 校验扩展头签名 0x29，不是则不是 FAT16
    if (fat_private->header.shared.extended_header.signature != 0x29)
    { res = -EFSNOTUS; goto out; }

    // 读根目录项
    if (fat16_get_root_directory(disk, fat_private,
            &fat_private->root_directory) != PEACHOS_ALL_OK)
    { res = -EIO; goto out; }

    // 把卷名拷进私有数据(用于识别主盘)
    strncpy(fat_private->name,
        (const char*) fat_private->header.shared.extended_header.volume_id_string,
        sizeof(fat_private->name));
out:
    if (stream) diskstreamer_close(stream);
    if (res < 0) kfree(fat_private);
    return res;
}`
};

/* M8-04 FAT16 结构体建模 —— src/fs/fat/fat16.c（物理行 58-149） */
window.CODE_DATA.fs["fat16-structures"] = {
    srcFile: "src/fs/fat/fat16.c",
    srcLines: [50, 130],
    code: `// 引导扇区 BPB 头：所有布局参数(packed 精确匹配磁盘)
struct fat_header
{
    uint8_t short_jmp_ins[3];
    uint8_t oem_identifier[8];
    uint16_t bytes_per_sector;
    uint8_t sectors_per_cluster;
    uint16_t reserved_sectors;
    uint8_t fat_copies;
    uint16_t root_dir_entries;
    uint16_t number_of_sectors;
    uint8_t media_type;
    uint16_t sectors_per_fat;
    // ... 省略若干磁头/磁道字段
} __attribute__((packed));

// 32 字节目录项：文件名/扩展名/属性/簇号/大小
struct fat_directory_item
{
    uint8_t filename[8];
    uint8_t ext[3];
    uint8_t attribute;
    uint8_t reserved;
    uint8_t creation_time_tenths_of_a_sec;
    uint16_t creation_time;
    uint16_t creation_date;
    uint16_t last_access;
    uint16_t high_16_bits_first_cluster;  // 起始簇高 16 位
    uint16_t last_mod_time;
    uint16_t last_mod_date;
    uint16_t low_16_bits_first_cluster;   // 起始簇低 16 位
    uint32_t filesize;                    // 文件大小
} __attribute__((packed));

// 统一的 fat_item：可能是文件，也可能是目录
struct fat_item
{
    union {
        struct fat_directory_item *item;
        struct fat_directory *directory;
    };
    FAT_ITEM_TYPE type;   // FILE 或 DIRECTORY
};

// 驱动私有数据：BPB 头 + 根目录 + 三条磁盘流
struct fat_private
{
    struct fat_h header;
    struct fat_directory root_directory;
    struct disk_stream *cluster_read_stream;   // 读数据簇
    struct disk_stream *fat_read_stream;       // 读 FAT 表
    struct disk_stream *directory_stream;      // 读目录
    char name[11];
};`
};

/* M8-05 FAT 簇链跟随 —— src/fs/fat/fat16.c（物理行 405-468） */
window.CODE_DATA.fs["fat16-cluster-chain"] = {
    srcFile: "src/fs/fat/fat16.c",
    srcLines: [430, 480],
    code: `// 读 FAT 表中某个簇号对应的表项(即"下一簇号")
static int fat16_get_fat_entry(struct disk *disk, int cluster)
{
    struct fat_private *private = disk->fs_private;
    struct disk_stream *stream = private->fat_read_stream;
    if (!stream) return -1;
    // 定位到 FAT 表起始 + cluster*2 字节处
    uint32_t fat_table_position =
        fat16_get_first_fat_sector(private) * disk->sector_size;
    diskstreamer_seek(stream,
        fat_table_position + (cluster * PEACHOS_FAT16_FAT_ENTRY_SIZE));
    uint16_t result = 0;
    diskstreamer_read(stream, &result, sizeof(result));
    return result;   // 返回下一簇号
}

// 根据起始簇与字节偏移，算出应使用的簇号
int fat16_get_cluster_for_offset(struct disk *disk,
        uint16_t starting_cluster, int offset)
{
    struct fat_private *private = disk->fs_private;
    int size_of_cluster_bytes =
        private->header.primary_header.sectors_per_cluster * disk->sector_size;
    uint16_t cluster_to_use = starting_cluster;
    // 需要往后跳几个簇
    int clusters_ahead = offset / size_of_cluster_bytes;
    for (int i = 0; i < clusters_ahead; i++)
    {
        uint16_t entry = fat16_get_fat_entry(disk, cluster_to_use);
        if (entry >= 0xFFF8)          // 链尾标记
            return -EOUTOFRANGE;
        if (entry == PEACHOS_FAT16_BAD_SECTOR ||  // 坏簇/保留/空闲
            (entry >= 0xFFF0 && entry <= 0xFFF6) || entry == 0x0000)
            return -EIO;
        cluster_to_use = entry;       // 跟随到下一簇
    }
    return cluster_to_use;
}`
};

/* M8-06 按路径定位 fat_item —— src/fs/fat/fat16.c（物理行 621-665） */
window.CODE_DATA.fs["fat16-resolver"] = {
    srcFile: "src/fs/fat/fat16.c",
    srcLines: [600, 640],
    code: `// 在某目录里按名字找一项
struct fat_item *fat16_find_item_in_directory(struct disk *disk,
        struct fat_directory *directory, const char *name)
{
    struct fat_item *f_item = 0;
    char tmp_filename[PEACHOS_MAX_PATH];
    for (int i = 0; i < directory->total; i++)
    {
        // 拼出 8.3 全名再比较
        fat16_get_full_relative_filename(&directory->item[i],
                                         tmp_filename, sizeof(tmp_filename));
        if (istrncmp(tmp_filename, name, sizeof(tmp_filename)) == 0)
            f_item = fat16_new_fat_item_for_directory_item(disk,
                                         &directory->item[i]);
    }
    return f_item;
}

// 沿路径段链表逐级定位到目标文件/目录
struct fat_item *fat16_get_directory_entry(struct disk *disk,
        struct path_part *path)
{
    struct fat_private *fat_private = disk->fs_private;
    struct fat_item *current_item = 0;
    // 先在根目录找首段
    struct fat_item *root_item = fat16_find_item_in_directory(disk,
            &fat_private->root_directory, path->part);
    if (!root_item) goto out;

    struct path_part *next_part = path->next;
    current_item = root_item;
    while (next_part != 0)
    {
        // 当前不是目录就无法再进入
        if (current_item->type != FAT_ITEM_TYPE_DIRECTORY)
        { current_item = 0; break; }
        // 进入下一级目录继续找
        struct fat_item *tmp_item = fat16_find_item_in_directory(disk,
                current_item->directory, next_part->part);
        fat16_fat_item_free(current_item);
        current_item = tmp_item;
        next_part = next_part->next;
    }
out:
    return current_item;
}`
};

/* M8-07 VFS fopen 打开文件 —— src/fs/file.c（物理行 155-294） */
window.CODE_DATA.fs["vfs-fopen-64"] = {
    srcFile: "src/fs/file.c",
    srcLines: [150, 230],
    code: `// 打开文件统一入口：返回从 1 起的整数句柄
int fopen(const char* filename, const char* mode_str)
{
    int res = 0;
    struct disk* disk = NULL;
    FILE_MODE mode = FILE_MODE_INVALID;
    void* descriptor_private_data = NULL;
    struct file_descriptor* desc = 0;

    // 1. 解析路径 "0:/dir/a.txt" → 驱动号 + 段链表
    struct path_root* root_path = pathparser_parse(filename, NULL);
    if (!root_path) { res = -EINVARG; goto out; }
    if (!root_path->first) { res = -EINVARG; goto out; } // 不能只有根

    // 2. 取磁盘并确认它有文件系统
    disk = disk_get(root_path->drive_no);
    if (!disk) { res = -EIO; goto out; }
    if (!disk->filesystem) { res = -EIO; goto out; }

    // 3. 解析打开模式 "r"/"w"/"a"
    mode = file_get_mode_by_string(mode_str);
    if (mode == FILE_MODE_INVALID) { res = -EINVARG; goto out; }

    // 4. 调驱动 open(即 fat16_open) 拿私有描述数据
    descriptor_private_data =
        disk->filesystem->open(disk, root_path->first, mode);
    if (ISERR(descriptor_private_data))
    { res = ERROR_I(descriptor_private_data); goto out; }

    // 5. 分配 file_descriptor，填好驱动/私有/磁盘
    res = file_new_descriptor(&desc);
    if (res < 0) goto out;
    desc->filesystem = disk->filesystem;
    desc->private = descriptor_private_data;
    desc->disk = disk;
    res = desc->index;   // 返回句柄(从 1 起)
out:
    if (res < 0) res = 0;   // fopen 失败约定返回 0
    return res;
}`
};

/* M8-08 VFS fread 读文件 —— src/fs/file.c（物理行 294-313） */
window.CODE_DATA.fs["vfs-fread-64"] = {
    srcFile: "src/fs/file.c",
    srcLines: [300, 320],
    code: `// 读文件统一入口：由 fd 找驱动，委托其 read
int fread(void* ptr, uint32_t size, uint32_t nmemb, int fd)
{
    int res = 0;
    // 参数校验：尺寸/数量非零，fd 合法
    if (size == 0 || nmemb == 0 || fd < 1)
    { res = -EINVARG; goto out; }

    // 由 fd 找到描述符
    struct file_descriptor* desc = file_get_descriptor(fd);
    if (!desc) { res = -EINVARG; goto out; }

    // 委托给该盘绑定的驱动 read(即 fat16_read)
    // fat16_read 会沿簇链用 disk_stream 把 size*nmemb 字节读入 ptr
    res = desc->filesystem->read(desc->disk, desc->private,
                                 size, nmemb, (char*) ptr);
out:
    return res;
}`
};
