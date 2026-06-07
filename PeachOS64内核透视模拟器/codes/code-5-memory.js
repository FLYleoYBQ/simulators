/**
 * 模块五 · 内存管理（E820 · 四级分页）—— 参考源码片段（64 位）
 *
 * 真实源码摘自 PeachOS 64-Bit：
 *   src/memory/memory.c           —— e820_total_entries / e820_entry / e820_largest_free_entry
 *   src/memory/paging/paging.c    —— paging_desc_new / paging_map(四级) / paging_map_range
 *                                    / paging_map_to / paging_map_e820_memory_regions
 *                                    / paging_get_physical_address / paging_switch
 *   src/memory/heap/multiheap.c   —— multiheap_alloc_first_pass / multiheap_palloc / multiheap_alloc_second_pass
 *
 * srcLines 为片段在真实文件中的物理行号区间（文件头约 27 行 GPL 注释）。
 * codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」(第 1 行=1)。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.memory = window.CODE_DATA.memory || {};

/* M5-01 解析 E820 内存图 —— src/memory/memory.c（物理行 31-73） */
window.CODE_DATA.memory["e820-parse"] = {
    srcFile: "src/memory/memory.c",
    srcLines: [31, 73],
    code: `// 引导期 int 0x15(E820) 探测到的条目数，存在固定地址
size_t e820_total_entries()
{
    return *((uint16_t*) PEACHOS_MEMORY_MAP_TOTAL_ENTRIES_LOCATION);  // 0x210000
}

// 取第 index 条 E820 记录(base/length/type)
struct e820_entry* e820_entry(size_t index)
{
    if (index >= e820_total_entries())
        return NULL;
    struct e820_entry* entries = (struct e820_entry*) PEACHOS_MEMORY_MAP_LOCATION; // 0x210008
    return &entries[index];
}

// 遍历所有记录，挑出 type==1(可用)中最大的一段
struct e820_entry* e820_largest_free_entry()
{
    size_t total = e820_total_entries();
    struct e820_entry* entries = (struct e820_entry*) PEACHOS_MEMORY_MAP_LOCATION;
    struct e820_entry* chosen_entry = NULL;
    for (int i = 0; i < total; i++)
    {
        struct e820_entry* entry = &entries[i];
        if (entry->type == 1)                  // 1 = Usable RAM
        {
            if (chosen_entry == NULL)
            {
                chosen_entry = entry;
                continue;
            }
            if (entry->length > chosen_entry->length)
                chosen_entry = entry;          // 记下更大的可用段
        }
    }
    return chosen_entry;
}`
};

/* M5-02 创建四级页表描述符 —— src/memory/paging/paging.c（物理行 149-168） */
window.CODE_DATA.memory["paging-desc-new"] = {
    srcFile: "src/memory/paging/paging.c",
    srcLines: [149, 168],
    code: `// 创建一套地址空间描述符：校验 map level + 分配 PML4 项表
struct paging_desc* paging_desc_new(paging_map_level_t root_map_level)
{
    if (!paging_map_level_is_valid(root_map_level))   // 目前仅支持四级
    {
        return NULL;                                  // 非法层级
    }

    struct paging_desc* desc = kzalloc(sizeof(struct paging_desc));
    if (!desc)
    {
        return NULL;                                  // -ENOMEM
    }

    desc->pml = paging_pml4_entries_new();   // 分配 512 项 PML4 根表
    desc->level = root_map_level;            // 记录层级(PAGING_MAP_LEVEL_4)
    return desc;                             // 一个进程 = 一套 paging_desc
}`
};

/* M5-03 四级映射 paging_map —— src/memory/paging/paging.c（物理行 175-252，节选） */
window.CODE_DATA.memory["paging-map"] = {
    srcFile: "src/memory/paging/paging.c",
    srcLines: [175, 252],
    code: `// 建立一个虚拟页 -> 物理页映射，逐级缺表则分配
int paging_map(struct paging_desc* desc, void* virt, void* phys, int flags)
{
    uintptr_t va = (uintptr_t) virt;
    // 48 位虚址按 9+9+9+9+12 拆成四级索引
    size_t pml4_index = (va >> 39) & 0x1FF;   // PML4 索引
    size_t pdpt_index = (va >> 30) & 0x1FF;   // PDPT 索引
    size_t pd_index   = (va >> 21) & 0x1FF;   // PD   索引
    size_t pt_index   = (va >> 12) & 0x1FF;   // PT   索引

    struct paging_desc_entry* pml4_entry = &desc->pml->entries[pml4_index];
    if (paging_null_entry(pml4_entry))        // PML4 项为空 → 建 PDPT
    {
        void* new_pdpt = kzalloc(sizeof(struct paging_desc_entry) * PAGING_TOTAL_ENTRIES_PER_TABLE);
        pml4_entry->address = ((uintptr_t) new_pdpt) >> 12;
        pml4_entry->present = 1; pml4_entry->read_write = 1; pml4_entry->user_supervisor = 1;
    }

    struct paging_desc_entry* pdpt_entries = (struct paging_desc_entry*)((uintptr_t)(pml4_entry->address) << 12);
    struct paging_desc_entry* pdpt_entry = &pdpt_entries[pdpt_index];
    if (paging_null_entry(pdpt_entry))        // PDPT 项为空 → 建 PD
    {
        void* new_pd = kzalloc(sizeof(struct paging_desc_entry) * PAGING_TOTAL_ENTRIES_PER_TABLE);
        pdpt_entry->address = ((uintptr_t) new_pd) >> 12;
        pdpt_entry->present = 1; pdpt_entry->read_write = 1; pdpt_entry->user_supervisor = 1;
    }

    struct paging_desc_entry* pd_entries = (struct paging_desc_entry*)((uintptr_t)(pdpt_entry->address) << 12);
    struct paging_desc_entry* pd_entry = &pd_entries[pd_index];
    if (paging_null_entry(pd_entry))          // PD 项为空 → 建 PT
    {
        void* new_pt = kzalloc(sizeof(struct paging_desc_entry) * PAGING_TOTAL_ENTRIES_PER_TABLE);
        pd_entry->address = ((uintptr_t) new_pt) >> 12;
        pd_entry->present = 1; pd_entry->read_write = 1; pd_entry->user_supervisor = 1;
    }

    struct paging_desc_entry* pt_entries = (struct paging_desc_entry*)((uintptr_t)(pd_entry->address) << 12);
    struct paging_desc_entry* pt_entry = &pt_entries[pt_index];   // 最终页表项
    pt_entry->address = ((uintptr_t) phys) >> 12;                 // 填物理页基址
    pt_entry->present = (flags & PAGING_IS_PRESENT) ? 1 : 0;
    pt_entry->read_write = (flags & PAGING_IS_WRITEABLE) ? 1 : 0;
    pt_entry->user_supervisor = (flags & PAGING_ACCESS_FROM_ALL) ? 1 : 0;
    return 0;
}`
};

/* M5-04 区间映射 paging_map_to —— src/memory/paging/paging.c（物理行 284-339） */
window.CODE_DATA.memory["paging-map-range"] = {
    srcFile: "src/memory/paging/paging.c",
    srcLines: [284, 339],
    code: `// 按页数循环调用 paging_map，映射一段连续物理内存
int paging_map_range(struct paging_desc* desc, void* virt, void* phys, size_t count, int flags)
{
    int res = 0;
    for (int i = 0; i < count; i++)
    {
        res = paging_map(desc, virt, phys, flags);   // 逐页映射
        if (res < 0)
            break;
        virt += PAGING_PAGE_SIZE;     // 虚址前进 4KB
        phys += PAGING_PAGE_SIZE;     // 物理址前进 4KB
    }
    return res;
}

// 高层接口：校验三地址 4KB 对齐后算出页数，交给 paging_map_range
int paging_map_to(struct paging_desc* desc, void* virt, void* phys, void* phys_end, int flags)
{
    int res = 0;
    if ((uintptr_t) virt % PAGING_PAGE_SIZE)      { res = -EINVARG; goto out; }
    if ((uintptr_t) phys % PAGING_PAGE_SIZE)      { res = -EINVARG; goto out; }
    if ((uintptr_t) phys_end % PAGING_PAGE_SIZE)  { res = -EINVARG; goto out; }
    if ((uintptr_t) phys_end < (uintptr_t) phys)  { res = -EINVARG; goto out; }

    uint64_t total_bytes = phys_end - phys;
    size_t total_pages = total_bytes / PAGING_PAGE_SIZE;   // 总页数
    res = paging_map_range(desc, virt, phys, total_pages, flags);
out:
    return res;
}`
};

/* M5-05 映射全部 E820 区域 —— src/memory/paging/paging.c（物理行 253-284） */
window.CODE_DATA.memory["map-e820-regions"] = {
    srcFile: "src/memory/paging/paging.c",
    srcLines: [253, 284],
    code: `// 恒等映射首 1MB + 遍历 E820 可用段逐段恒等映射
int paging_map_e820_memory_regions(struct paging_desc* desc)
{
    // 先把低端 0~1MB 恒等映射(中断向量/BIOS 数据等)
    paging_map_to(desc, (void*) 0x00, (void*) 0x00, (void*) 0x100000,
                  PAGING_IS_WRITEABLE | PAGING_IS_PRESENT);

    size_t total_entries = e820_total_entries();
    for (size_t i = 0; i < total_entries; i++)
    {
        struct e820_entry* entry = e820_entry(i);
        if (entry->type == 1)               // 只映射可用 RAM
        {
            void* base_addr = (void*) entry->base_addr;
            void* end_addr  = (void*)(entry->base_addr + entry->length);

            if (!paging_is_aligned(base_addr))   // 起始向上对齐到页
                base_addr = paging_align_address(base_addr);
            if (!paging_is_aligned(end_addr))    // 结束向下对齐到页
                end_addr = paging_align_to_lower_page(end_addr);

            // 物理地址 == 虚拟地址(恒等映射)，让内核能直接访问全部 RAM
            paging_map_to(desc, base_addr, base_addr, end_addr,
                          PAGING_IS_WRITEABLE | PAGING_IS_PRESENT);
        }
    }
    return 0;
}`
};

/* M5-06 虚址翻译为物理址 —— src/memory/paging/paging.c（物理行 340-410，节选） */
window.CODE_DATA.memory["paging-get-phys"] = {
    srcFile: "src/memory/paging/paging.c",
    srcLines: [340, 410],
    code: `// 沿四级表查到页表项(任一级为空即返回 NULL)
struct paging_desc_entry* paging_get(struct paging_desc* desc, void* virt)
{
    uint64_t va = (uint64_t) virt;
    size_t pml4_index = (va >> 39) & 0x1FF;
    size_t pdpt_index = (va >> 30) & 0x1FF;
    size_t pd_index   = (va >> 21) & 0x1FF;
    size_t pt_index   = (va >> 12) & 0x1FF;

    struct paging_desc_entry* pml4_entry = &desc->pml->entries[pml4_index];
    if (paging_null_entry(pml4_entry)) return NULL;
    struct paging_desc_entry* pdpt_entries = (struct paging_desc_entry*)(((uint64_t)(pml4_entry->address)) << 12);
    struct paging_desc_entry* pdpt_entry = &pdpt_entries[pdpt_index];
    struct paging_desc_entry* pd_entries = (struct paging_desc_entry*)(((uint64_t)(pdpt_entry->address)) << 12);
    struct paging_desc_entry* pd_entry = &pd_entries[pd_index];
    if (paging_null_entry(pd_entry)) return NULL;
    struct paging_desc_entry* pt_entries = (struct paging_desc_entry*)((uint64_t)(pd_entry->address) << 12);
    return &pt_entries[pt_index];          // 返回最终页表项
}

// 物理地址 = (页表项地址 << 12) + 页内偏移(低 12 位)
void* paging_get_physical_address(struct paging_desc* desc, void* virtual_address)
{
    struct paging_desc_entry* desc_entry = paging_get(desc, virtual_address);
    if (!desc_entry) return NULL;

    uint64_t physical_base = ((uint64_t) desc_entry->address) << 12;   // 物理页基址
    uint64_t offset = ((uint64_t) virtual_address) & 0xFFF;            // 页内偏移
    return (void*)(physical_base + offset);
}`
};

/* M5-07 切换地址空间 paging_switch —— src/memory/paging/paging.c（物理行 143-148） */
window.CODE_DATA.memory["paging-switch"] = {
    srcFile: "src/memory/paging/paging.c",
    srcLines: [143, 148],
    code: `// 切换整个地址空间：记录当前 desc 并把 PML4 写入 CR3
void paging_switch(struct paging_desc* desc)
{
    current_paging_desc = desc;                              // 记录当前页表
    paging_load_directory((uint64_t*)(&desc->pml->entries[0]));  // 把 PML4 首址写 CR3
}`
};

/* M5-08 多堆管理 multiheap —— src/memory/heap/multiheap.c（物理行 249-335，节选） */
window.CODE_DATA.memory["multiheap"] = {
    srcFile: "src/memory/heap/multiheap.c",
    srcLines: [249, 335],
    code: `// 把一段物理内存封装成 heap 并挂入多堆链表
int multiheap_add(struct multiheap* multiheap, void* saddr, void* eaddr, int flags)
{
    struct heap* heap = heap_zalloc(multiheap->starting_heap, sizeof(struct heap));
    struct heap_table* table = heap_zalloc(multiheap->starting_heap, sizeof(struct heap_table));
    if (!heap || !table) return -ENOMEM;
    heap_create(heap, saddr, eaddr, table);          // 初始化这块堆
    return multiheap_add_heap(multiheap, heap, flags); // 串进链表
}

// 第一遍分配：沿链表逐个 heap 尝试 heap_malloc
void* multiheap_alloc_first_pass(struct multiheap* multiheap, size_t size)
{
    void* allocation_ptr = NULL;
    struct multiheap_single_heap* current = multiheap->first_multiheap;
    while (current != 0)
    {
        allocation_ptr = heap_malloc(current->heap, size);  // 在该堆里找连续块
        if (allocation_ptr)
            break;                                          // 命中即返回
        current = current->next;                            // 否则换下一块堆
    }
    return allocation_ptr;
}`
};

/* M5-09 分页去碎片二次分配 —— src/memory/heap/multiheap.c（物理行 370-413） */
window.CODE_DATA.memory["multiheap-paging"] = {
    srcFile: "src/memory/heap/multiheap.c",
    srcLines: [370, 413],
    code: `// palloc：第一遍失败时启用「分页拼碎片」的二次分配
void* multiheap_alloc_second_pass(struct multiheap* multiheap, size_t size)
{
    void* allocation_ptr = NULL;
    struct paging_desc* paging_desc = paging_current_descriptor();
    if (!paging_desc)
        panic("You must setup paging before defragmentation\\n");

    size = heap_align_value_to_upper(size);
    size_t total_blocks = size / PEACHOS_HEAP_BLOCK_SIZE;
    struct multiheap_single_heap* chosen_real_heap = NULL;

    // 在分页堆里预订一段连续虚拟地址
    void* virt_saddr = multiheap_alloc_paging(multiheap, size, &chosen_real_heap);
    if (!virt_saddr) { goto out; }

    void* virt_cur = virt_saddr;
    allocation_ptr = virt_saddr;
    for (size_t i = 0; i < total_blocks; i++)
    {
        // 每次取一个物理块(可能彼此不连续)
        void* block_addr = heap_zalloc(chosen_real_heap->heap, PEACHOS_HEAP_BLOCK_SIZE);
        // 用分页把物理碎片块映射到连续虚址
        paging_map(paging_desc, virt_cur, block_addr,
                   PAGING_IS_WRITEABLE | PAGING_IS_PRESENT);
        virt_cur += (uint64_t) PEACHOS_HEAP_BLOCK_SIZE;
    }
out:
    return allocation_ptr;     // 返回这段「看似连续」的虚拟内存
}`
};
