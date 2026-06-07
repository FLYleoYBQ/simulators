/**
 * 模块七 · 磁盘与 GPT 分区 —— 参考源码片段
 *
 * 真实源码摘自 PeachOS 64 位课程：
 *   src/disk/disk.c      —— disk_read_sector / disk_create_new / disk_read_block / disk_search_and_init
 *   src/disk/gpt.c       —— gpt_partition_table_header_read / gpt_mount_partitions
 *   src/disk/streamer.c  —— diskstreamer_read（字节流读取）
 *
 * srcLines 为片段在真实文件中的物理行号区间（文件头约 27 行 GPL 注释）。
 * codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」(第 1 行=1)。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.disk = window.CODE_DATA.disk || {};

/* M7-01 ATA 读扇区 disk_read_sector —— src/disk/disk.c（物理行 47-98） */
window.CODE_DATA.disk["ata-read-sector"] = {
    srcFile: "src/disk/disk.c",
    srcLines: [44, 92],
    code: `int disk_read_sector(int lba, int total, void* buf)
{
    // 等磁盘 BSY 位(0x80)清零
    while(insb(0x1F7) & 0x80) { }

    // 选盘：bit7..4=0xE，bit3..0=lba 高 4 位
    outb(0x1F6, 0xE0 | ((lba >> 24) & 0x0F));
    outb(0x1F2, (unsigned char) total);              // 扇区总数
    outb(0x1F3, (unsigned char)(lba & 0xff));        // LBA 低 8 位
    outb(0x1F4, (unsigned char)((lba >> 8) & 0xff)); // LBA 中 8 位
    outb(0x1F5, (unsigned char)((lba >> 16) & 0xff));// LBA 高 8 位

    outb(0x1F7, 0x20);   // 发读扇区命令 0x20

    unsigned short* ptr = (unsigned short*) buf;
    for (int b = 0; b < total; b++)
    {
        while(insb(0x1F7) & 0x80) { }     // 等不忙
        char status = insb(0x1F7);
        if (status & 0x01) return -EIO;   // 错误位
        while(!(insb(0x1F7) & 0x08)) { }  // 等 DRQ 数据就绪
        // insw 每扇区读 256 字 = 512 字节到内存
        for (int word = 0; word < 256; word++)
            *ptr++ = insw(0x1F0);
    }
    return 0;
}`
};

/* M7-02 磁盘抽象 disk_create_new —— src/disk/disk.c（物理行 99-138） */
window.CODE_DATA.disk["disk-abstraction"] = {
    srcFile: "src/disk/disk.c",
    srcLines: [94, 135],
    code: `// 把一块盘抽象成 struct disk：真实盘或 GPT 分区都用它
int disk_create_new(int type, int starting_lba, int ending_lba,
                    size_t sector_size, struct disk** disk_out)
{
    int res = 0;
    struct disk* disk = kzalloc(sizeof(struct disk));
    if (!disk) { res = -ENOMEM; goto out; }
    disk->type = type;            // REAL 或 PARTITION
    disk->id = vector_count(disk_vector);  // 分配盘号
    disk->sector_size = sector_size;
    disk->starting_lba = starting_lba;     // 分区起始 LBA
    disk->ending_lba = ending_lba;         // 分区结束 LBA

    // 探测该盘的文件系统(没有也不算错)
    disk->filesystem = fs_resolve(disk);
    if (disk->filesystem)
    {
        char fs_name[11] = {0};
        disk->filesystem->volume_name(disk->fs_private,
                                      fs_name, sizeof(fs_name));
        // 若卷名等于内核主文件系统名，记为主盘
        if (strncmp(fs_name, PEACHOS_KERNEL_FILESYSTEM_NAME,
                    sizeof(fs_name)) == 0)
            primary_fs_disk = disk;
    }

    if (disk_out) *disk_out = disk;
    vector_push(disk_vector, &disk);   // 加入磁盘向量
out:
    return res;
}`
};

/* M7-03 分区相对寻址 disk_read_block —— src/disk/disk.c（物理行 183-202） */
window.CODE_DATA.disk["disk-read-block"] = {
    srcFile: "src/disk/disk.c",
    srcLines: [165, 185],
    code: `// 分区相对寻址：把分区内 lba 加上 starting_lba 得绝对扇区
int disk_read_block(struct disk* idisk, unsigned int lba,
                    int total, void* buf)
{
    size_t absolute_lba = idisk->starting_lba + lba;
    size_t absolute_ending_lba = absolute_lba + total;
    // 越界检查：不能读到别的虚拟分区里去
    if (absolute_ending_lba > idisk->ending_lba)
    {
        // 主盘 starting/ending 都为 0，不做此限制
        if (idisk->starting_lba != 0 && idisk->ending_lba != 0)
            return -EIO;   // 越界，拒绝
    }
    // 通过校验后转交底层按绝对扇区读
    return disk_read_sector(absolute_lba, total, buf);
}`
};

/* M7-04 读取 GPT 分区表头 —— src/disk/gpt.c（物理行 42-56） */
window.CODE_DATA.disk["gpt-header"] = {
    srcFile: "src/disk/gpt.c",
    srcLines: [40, 60],
    code: `// 读取 GPT 分区表头(位于 LBA1)，再由 gpt_init 校验签名
int gpt_partition_table_header_read(
        struct gpt_partition_table_header* header_out)
{
    int res = 0;
    char sector[gpt_primary_disk->sector_size];
    // 从 LBA1 读一个扇区(GPT 头紧跟在保护性 MBR 之后)
    res = disk_read_block(gpt_primary_disk,
            GPT_PARTITION_TABLE_HEADER_LBA, 1, sector);
    if (res < 0) goto out;
    // 把扇区内容拷进 GPT 头结构体
    memcpy(header_out, sector, sizeof(*header_out));
out:
    return res;
}

// gpt_init 中校验 'EFI PART' 签名确认是 GPT 盘：
// if (memcmp(header.signature, GPT_SIGNATURE, ...) != 0)
//     res = -EINFORMAT;   // 不是 GPT 盘`
};

/* M7-05 挂载 GPT 各分区为虚拟盘 —— src/disk/gpt.c（物理行 57-111） */
window.CODE_DATA.disk["gpt-mount"] = {
    srcFile: "src/disk/gpt.c",
    srcLines: [62, 110],
    code: `// 把 GPT 的每个分区项挂成一块虚拟盘
int gpt_mount_partitions(
        struct gpt_partition_table_header* partition_header)
{
    size_t total_entries = partition_header->total_array_entries;
    uint64_t starting_lba = partition_header->guid_array_lba_start;
    uint64_t starting_byte = starting_lba * gpt_primary_disk->sector_size;
    size_t entry_size = partition_header->array_entry_size;
    // 用磁盘流定位到分区项数组起始字节
    struct disk_stream* streamer = diskstreamer_new(gpt_primary_disk->id);
    diskstreamer_seek(streamer, (int) starting_byte);

    for (size_t i = 0; i < total_entries; i++)
    {
        char buffer[entry_size];
        // 按 entry_size 读出一个分区项
        diskstreamer_read(streamer, buffer, sizeof(buffer));
        struct gpt_partition_entry* entry =
            (struct gpt_partition_entry*) buffer;
        char guid_empty[16] = {0};
        // GUID 全零 → 空槽，跳过
        if (memcmp(entry->guid, guid_empty,
                   sizeof(entry->guid)) == 0)
            continue;
        // 有效分区：按起止 LBA 创建 PARTITION 虚拟盘
        disk_create_new(PEACHOS_DISK_TYPE_PARTITION,
            entry->starting_lba, entry->ending_lba,
            gpt_primary_disk->sector_size, NULL);
    }
    return 0;
}`
};

/* M7-06 磁盘流 diskstreamer_read —— src/disk/streamer.c（物理行 62-91） */
window.CODE_DATA.disk["disk-stream"] = {
    srcFile: "src/disk/streamer.c",
    srcLines: [55, 95],
    code: `// 把块设备包装成"字节流"：可从任意字节偏移读任意长度
int diskstreamer_read(struct disk_stream* stream,
                      void* out, int total)
{
    int sector = stream->pos / PEACHOS_SECTOR_SIZE;  // 当前扇区
    int offset = stream->pos % PEACHOS_SECTOR_SIZE;  // 扇区内偏移
    int total_to_read = total;
    // 是否跨过本扇区末尾
    bool overflow = (offset + total_to_read) >= PEACHOS_SECTOR_SIZE;
    char buf[PEACHOS_SECTOR_SIZE];
    if (overflow)
        total_to_read -= (offset + total_to_read) - PEACHOS_SECTOR_SIZE;

    // 整扇区读进 buf
    int res = disk_read_block(stream->disk, sector, 1, buf);
    if (res < 0) goto out;
    // 从 offset 处拷出本次需要的字节
    for (int i = 0; i < total_to_read; i++)
        *(char*)out++ = buf[offset + i];

    stream->pos += total_to_read;   // 推进流位置
    // 还有剩余 → 递归续读下一扇区
    if (overflow)
        res = diskstreamer_read(stream, out, total - total_to_read);
out:
    return res;
}`
};

/* M7-07 磁盘枚举初始化 disk_search_and_init —— src/disk/disk.c（物理行 138-156） */
window.CODE_DATA.disk["disk-search-init"] = {
    srcFile: "src/disk/disk.c",
    srcLines: [137, 155],
    code: `// 内核启动时枚举磁盘：建向量 + 注册 0 号真实盘
void disk_search_and_init()
{
    int res = 0;
    // 新建磁盘向量(元素为 struct disk*，初始容量 4)
    disk_vector = vector_new(sizeof(struct disk*), 4, 0);
    if (!disk_vector) { res = -ENOMEM; goto out; }

    // 创建 0 号真实盘(REAL)，starting/ending_lba 均为 0
    res = disk_create_new(PEACHOS_DISK_TYPE_REAL, 0, 0,
                          PEACHOS_SECTOR_SIZE, &disk);
    if (res < 0) goto out;
out:
    return;
    // 之后 kernel_main 调 gpt_init 把分区追加进磁盘向量
}`
};
