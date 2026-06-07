/**
 * 模块四 · 内存管理 —— 参考源码片段
 *
 * 真实源码摘自 PeachOS：
 *   src/memory/heap/heap.c       —— heap_get_start_block / heap_mark_blocks_taken / heap_malloc / heap_free
 *   src/memory/paging/paging.c   —— paging_new_4gb / paging_switch / paging_get_indexes / paging_set
 *
 * srcLines 为片段在真实文件中的物理行号区间（文件头约 31 行 GPL 注释）。
 * 概念课（理解堆 / 理解分页）无对应源码，srcFile/srcLines 置 null，code 放示意伪代码。
 * codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」(第 1 行=1)。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.memory = window.CODE_DATA.memory || {};

/* M4-01 理解堆与内存分配 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.memory["heap-explained"] = {
    srcFile: null,
    srcLines: null,
    code: `/* ===== 示意：内核堆 = 一大块内存 + 一张块占用表（非真实源码）===== */
/* 堆区被切成等大的块，每块 4096 字节 (PEACHOS_HEAP_BLOCK_SIZE) */
#define HEAP_BLOCK_SIZE 4096

/* 占用表：每个块对应一个字节条目，记录该块状态 */
/* 低 4 位是类型：FREE(空闲) / TAKEN(占用) */
/* 高位标志：IS_FIRST(分配的首块) / HAS_NEXT(后面还有连续块) */
entry = TYPE_TAKEN | IS_FIRST | HAS_NEXT;

/* malloc(size)：把 size 向上取整成若干块，找一段连续 FREE 块标 TAKEN */
/* free(ptr)：由地址反算块号，从首块起把连续 HAS_NEXT 的块清回 FREE */`
};

/* M4-02 实现内核堆 —— src/memory/heap/heap.c（物理行 99-217） */
window.CODE_DATA.memory["implement-heap"] = {
    srcFile: "src/memory/heap/heap.c",
    srcLines: [99, 217],
    code: `// 找出连续 total_blocks 个空闲块的起始块号
int heap_get_start_block(struct heap* heap, uint32_t total_blocks)
{
    struct heap_table* table = heap->table;
    int bc = 0;            // 当前连续空闲计数
    int bs = -1;           // 候选起始块
    for (size_t i = 0; i < table->total; i++)
    {
        if (heap_get_entry_type(table->entries[i]) != HEAP_BLOCK_TABLE_ENTRY_FREE)
        {
            bc = 0; bs = -1;   // 遇到占用块，连续计数清零
            continue;
        }
        if (bs == -1) { bs = i; }   // 记下首个空闲块
        bc++;
        if (bc == total_blocks) { break; }  // 凑够连续块
    }
    if (bs == -1) { return -ENOMEM; }   // 没有足够连续空闲块
    return bs;
}

// 把从 start_block 起的 total_blocks 个块标记为已占用
void heap_mark_blocks_taken(struct heap* heap, int start_block, int total_blocks)
{
    int end_block = (start_block + total_blocks) - 1;
    HEAP_BLOCK_TABLE_ENTRY entry = HEAP_BLOCK_TABLE_ENTRY_TAKEN | HEAP_BLOCK_IS_FIRST;
    if (total_blocks > 1) { entry |= HEAP_BLOCK_HAS_NEXT; }
    for (int i = start_block; i <= end_block; i++)
    {
        heap->table->entries[i] = entry;        // 写入占用标记
        entry = HEAP_BLOCK_TABLE_ENTRY_TAKEN;
        if (i != end_block - 1) { entry |= HEAP_BLOCK_HAS_NEXT; }
    }
}

// malloc：size 向上对齐成块数，找空闲段并占用，返回首块地址
void* heap_malloc(struct heap* heap, size_t size)
{
    size_t aligned_size = heap_align_value_to_upper(size);
    uint32_t total_blocks = aligned_size / PEACHOS_HEAP_BLOCK_SIZE;
    return heap_malloc_blocks(heap, total_blocks);
}

// free：由地址反算块号，把连续块清回 FREE
void heap_free(struct heap* heap, void* ptr)
{
    heap_mark_blocks_free(heap, heap_address_to_block(heap, ptr));
}`
};

/* M4-03 理解分页 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.memory["paging-explained"] = {
    srcFile: null,
    srcLines: null,
    code: `/* ===== 示意：32 位二级分页地址翻译（非真实源码）===== */
/* 虚拟地址 32 位被拆成三段： */
/*   [31:22] 高 10 位 = 页目录索引 (1024 项)   */
/*   [21:12] 中 10 位 = 页表索引   (1024 项)   */
/*   [11:0 ] 低 12 位 = 页内偏移   (4096 字节) */

directory_index = virtual_address >> 22;
table_index     = (virtual_address >> 12) & 0x3FF;
page_offset     = virtual_address & 0xFFF;

/* 翻译：页目录[di] → 页表基址；页表[ti] → 物理页基址 */
/* 物理地址 = (页表项 & 0xFFFFF000) + page_offset */
physical = (page_table[table_index] & 0xFFFFF000) + page_offset;`
};

/* M4-04 实现分页 —— src/memory/paging/paging.c paging_new_4gb + paging_switch（物理行 38-65） */
window.CODE_DATA.memory["implement-paging"] = {
    srcFile: "src/memory/paging/paging.c",
    srcLines: [38, 65],
    code: `// 创建一张映射满 4GB 的页目录（1024 个页表，每个 1024 项）
struct paging_4gb_chunk *paging_new_4gb(uint8_t flags)
{
    uint32_t *directory = kzalloc(sizeof(uint32_t) * PAGING_TOTAL_ENTRIES_PER_TABLE);
    int offset = 0;
    for (int i = 0; i < PAGING_TOTAL_ENTRIES_PER_TABLE; i++)   // 遍历 1024 个页目录项
    {
        uint32_t *entry = kzalloc(sizeof(uint32_t) * PAGING_TOTAL_ENTRIES_PER_TABLE);
        for (int b = 0; b < PAGING_TOTAL_ENTRIES_PER_TABLE; b++)   // 每个页表 1024 项
        {
            entry[b] = (offset + (b * PAGING_PAGE_SIZE)) | flags;  // 线性映射物理页
        }
        offset += (PAGING_TOTAL_ENTRIES_PER_TABLE * PAGING_PAGE_SIZE);
        directory[i] = (uint32_t)entry | flags | PAGING_IS_WRITEABLE;  // 目录项指向页表
    }
    struct paging_4gb_chunk *chunk_4gb = kzalloc(sizeof(struct paging_4gb_chunk));
    chunk_4gb->directory_entry = directory;
    return chunk_4gb;
}

// 切换页目录：把目录基址写入 CR3（paging_load_directory 内部 mov cr3）
void paging_switch(struct paging_4gb_chunk *directory)
{
    paging_load_directory(directory->directory_entry);
    current_directory = directory->directory_entry;
}`
};

/* M4-05 修改页表 —— src/memory/paging/paging.c paging_get_indexes + paging_set（物理行 88-205） */
window.CODE_DATA.memory["modify-page-table"] = {
    srcFile: "src/memory/paging/paging.c",
    srcLines: [88, 205],
    code: `// 把虚拟地址拆成 页目录索引 与 页表索引
int paging_get_indexes(void *virtual_address, uint32_t *directory_index_out, uint32_t *table_index_out)
{
    int res = 0;
    if (!paging_is_aligned(virtual_address))   // 必须 4KB 对齐
    {
        res = -EINVARG;
        goto out;
    }
    // 高 10 位 = 目录索引；中 10 位 = 页表索引
    *directory_index_out = ((uint32_t)virtual_address / (PAGING_TOTAL_ENTRIES_PER_TABLE * PAGING_PAGE_SIZE));
    *table_index_out = ((uint32_t)virtual_address % (PAGING_TOTAL_ENTRIES_PER_TABLE * PAGING_PAGE_SIZE) / PAGING_PAGE_SIZE);
out:
    return res;
}

// 设置某个虚拟地址对应页表项的值（物理地址 | 标志位）
int paging_set(uint32_t *directory, void *virt, uint32_t val)
{
    if (!paging_is_aligned(virt)) { return -EINVARG; }
    uint32_t directory_index = 0;
    uint32_t table_index = 0;
    int res = paging_get_indexes(virt, &directory_index, &table_index);
    if (res < 0) { return res; }

    uint32_t entry = directory[directory_index];        // 取页目录项
    uint32_t *table = (uint32_t *)(entry & 0xfffff000); // 抠出页表基址
    table[table_index] = val;                           // 写入新的页表项
    return 0;
}`
};
