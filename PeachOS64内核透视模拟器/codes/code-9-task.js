/**
 * 模块九 · 任务与进程 —— 参考源码片段
 *
 * 真实源码摘自 PeachOS 64 位课程：
 *   src/task/task.c     —— task_new/task_init / task_save_state / task_switch /
 *                          task_get_stack_item / copy_string_from_task
 *   src/task/task.asm   —— task_return（iretq 降权到 Ring3）
 *   src/task/process.c  —— process_load_for_slot / process_map_memory
 *
 * srcLines 为片段在真实文件中的物理行号区间（文件头约 27 行 GPL 注释）。
 * codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」(第 1 行=1)。
 * 64 位现场比 32 位多了 r8~r15，段用 USER_CODE/DATA_SEGMENT(0x2B/0x33)。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.task = window.CODE_DATA.task || {};

/* M9-01 64 位任务结构 task_new/task_init —— src/task/task.c（物理行 53-90、266-283） */
window.CODE_DATA.task["task-foundations-64"] = {
    srcFile: "src/task/task.c",
    srcLines: [48, 95],
    code: `// 分配一个任务并链入任务链表
struct task *task_new(struct process *process)
{
    int res = 0;
    struct task *task = kzalloc(sizeof(struct task));
    if (!task) { res = -ENOMEM; goto out; }

    res = task_init(task, process);   // 初始化现场
    if (res != PEACHOS_ALL_OK) goto out;

    if (task_head == 0)
    {
        // 第一个任务：head=tail=current 都指向它
        task_head = task;
        task_tail = task;
        current_task = task;
        goto out;
    }
    // 否则追加到链表尾
    task_tail->next = task;
    task->prev = task_tail;
    task_tail = task;
out:
    if (ISERR(res)) { task_free(task); return ERROR(res); }
    return task;
}

// 初始化任务现场：入口 rip、用户段、用户栈顶
int task_init(struct task *task, struct process *process)
{
    memset(task, 0, sizeof(struct task));
    task->registers.ip = PEACHOS_PROGRAM_VIRTUAL_ADDRESS;
    if (process->filetype == PROCESS_FILETYPE_ELF)
        task->registers.ip = elf_header(process->elf_file)->e_entry;
    task->registers.ss = USER_DATA_SEGMENT;   // 0x33
    task->registers.cs = USER_CODE_SEGMENT;   // 0x2B
    task->registers.rsp = PEACHOS_PROGRAM_VIRTUAL_STACK_ADDRESS_START;
    task->process = process;
    return 0;
}`
};

/* M9-02 保存任务现场 task_save_state —— src/task/task.c（物理行 170-185） */
window.CODE_DATA.task["task-save-state"] = {
    srcFile: "src/task/task.c",
    srcLines: [165, 185],
    code: `// 中断发生时把中断帧里的 64 位寄存器快照存进 task->registers
void task_save_state(struct task *task, struct interrupt_frame *frame)
{
    task->registers.ip = frame->ip;       // 返回地址
    task->registers.cs = frame->cs;       // 代码段
    task->registers.flags = frame->flags; // RFLAGS
    task->registers.rsp = frame->rsp;     // 用户栈指针
    task->registers.ss = frame->ss;       // 栈段
    task->registers.rax = frame->rax;
    task->registers.rbp = frame->rbp;
    task->registers.rbx = frame->rbx;
    task->registers.rcx = frame->rcx;
    task->registers.rdi = frame->rdi;
    task->registers.rdx = frame->rdx;
    task->registers.rsi = frame->rsi;
    // 64 位下现场更宽更多，是稍后原样恢复的依据
}`
};

/* M9-03 iretq 降权返回用户态 task_return —— src/task/task.asm（物理行 35-60） */
window.CODE_DATA.task["task-return"] = {
    srcFile: "src/task/task.asm",
    srcLines: [35, 60],
    code: `[BITS 64]
; void task_return(struct registers* regs);
; 在栈上伪造 iretq 帧，一步从内核降到 Ring3 跑用户代码
task_return:
    push qword [rdi+88] ; SS    用户栈段
    push qword [rdi+80] ; RSP   用户栈指针
    mov rax, [rdi+72]   ; RFLAGS
    or rax, 0x200       ; 置 IF 位(开中断)
    push rax

    push qword 0x2B     ; CS    用户代码段(RPL=3)
    push qword [rdi+56] ; RIP   用户入口
    call restore_general_purpose_registers  ; 恢复通用寄存器

    ; 离开内核，跳到用户态执行
    iretq

; void restore_general_purpose_registers(struct registers* regs);
restore_general_purpose_registers:
    mov rsi, [rdi+8]
    mov rbp, [rdi+16]
    mov rbx, [rdi+24]
    mov rdx, [rdi+32]
    mov rcx, [rdi+40]
    mov rax, [rdi+48]
    mov rdi, [rdi]      ; 最后才恢复 rdi
    ret`
};

/* M9-04 上下文切换 task_switch —— src/task/task.c（物理行 134-150） */
window.CODE_DATA.task["context-switch-64"] = {
    srcFile: "src/task/task.c",
    srcLines: [130, 160],
    code: `// 切到下一个任务：取下一任务 → 切页表 → 恢复现场
void task_next()
{
    struct task* next_task = task_get_next();
    if (!next_task) panic("No more tasks!\\n");
    task_switch(next_task);              // 设 current + 切页表
    task_return(&next_task->registers);  // 恢复其寄存器并 iretq
}

// 切换当前任务与其地址空间
int task_switch(struct task *task)
{
    current_task = task;                       // 更新当前任务
    paging_switch(task->process->paging_desc); // 换上它的四级页表
    return 0;
}

// task_get_next：链表到尾则回到表头(轮转)
struct task *task_get_next()
{
    if (!current_task->next)
        return task_head;
    return current_task->next;
}`
};

/* M9-05 进程结构与加载 process_load_for_slot —— src/task/process.c（物理行 727-805） */
window.CODE_DATA.task["process-foundations"] = {
    srcFile: "src/task/process.c",
    srcLines: [560, 640],
    code: `// 把磁盘上的程序总装成一个可运行进程
int process_load_for_slot(const char *filename,
        struct process **process, int process_slot)
{
    int res = 0;
    struct process *_process;
    if (process_get(process_slot) != 0) { res = -EISTKN; goto out; }

    _process = kzalloc(sizeof(struct process));   // 分配进程
    if (!_process) { res = -ENOMEM; goto out; }

    process_init(_process);
    // 读程序(优先 ELF，失败回退二进制)
    res = process_load_data(filename, _process);
    if (res < 0) goto out;

    // 分配用户栈
    _process->stack = kzalloc(PEACHOS_USER_PROGRAM_STACK_SIZE);
    if (!_process->stack) { res = -ENOMEM; goto out; }
    strncpy(_process->filename, filename, sizeof(_process->filename));
    _process->id = process_slot;

    // 为进程建独立的四级页表(一进程一地址空间)
    _process->paging_desc = paging_desc_new(PAGING_MAP_LEVEL_4);
    if (!_process->paging_desc) { res = -EIO; goto out; }

    // 映射程序段、栈、物理内存
    res = process_map_memory(_process);
    if (res < 0) goto out;

    // 为进程创建一个任务(执行流)
    _process->task = task_new(_process);
    if (ERROR_I(_process->task) == 0)
    { res = ERROR_I(_process->task); _process->task = NULL; goto out; }

    *process = _process;
    // 把分配好的进程写回进程向量槽位，取得所有权
    vector_overwrite(process_vector, process_slot,
                     &_process, sizeof(&_process));
out:
    return res;
}`
};

/* M9-06 进程地址空间映射 process_map_memory —— src/task/process.c（物理行 629-660） */
window.CODE_DATA.task["process-map-memory"] = {
    srcFile: "src/task/process.c",
    srcLines: [690, 730],
    code: `// 为进程铺好整套虚拟内存
int process_map_memory(struct process *process)
{
    int res = 0;

    // 1. 先恒等映射全部 E820 物理内存，整个地址空间可访问
    paging_map_e820_memory_regions(process->paging_desc);

    // 2. 按文件类型映射程序段
    switch (process->filetype)
    {
    case PROCESS_FILETYPE_ELF:
        res = process_map_elf(process);     // 逐段映射 ELF
        break;
    case PROCESS_FILETYPE_BINARY:
        res = process_map_binary(process);  // 整块映射二进制
        break;
    default:
        panic("process_map_memory: Invalid filetype\\n");
    }
    if (res < 0) goto out;

    // 3. 最后映射用户栈(可读写)
    paging_map_to(process->paging_desc,
        (void *)PEACHOS_PROGRAM_VIRTUAL_STACK_ADDRESS_END,
        process->stack,
        paging_align_address(process->stack + PEACHOS_USER_PROGRAM_STACK_SIZE),
        PAGING_IS_PRESENT | PAGING_ACCESS_FROM_ALL | PAGING_IS_WRITEABLE);
out:
    return res;
}`
};

/* M9-07 跨页表读用户栈参数 task_get_stack_item —— src/task/task.c（物理行 284-299） */
window.CODE_DATA.task["task-get-stack-item"] = {
    srcFile: "src/task/task.c",
    srcLines: [300, 320],
    code: `// 从任务的用户栈上取第 index 个参数(系统调用取参)
void* task_get_stack_item(struct task* task, int index)
{
    void* result = 0;
    // 用户栈指针(在任务自己的地址空间里)
    uint64_t* sp_ptr = (uint64_t*) task->registers.rsp;

    // 切到该任务的页表(否则读不到用户栈)
    task_page_task(task);

    // 在用户地址空间里取栈上第 index 项
    result = (void*) sp_ptr[index];

    // 切回内核页表
    kernel_page();

    return result;
}`
};

/* M9-08 跨地址空间拷贝字符串 copy_string_from_task —— src/task/task.c（物理行 185-230） */
window.CODE_DATA.task["copy-string-from-task"] = {
    srcFile: "src/task/task.c",
    srcLines: [187, 230],
    code: `// 从用户态地址空间安全拷贝一个字符串到内核
int copy_string_from_task(struct task* task, void* virtual,
                          void* phys, int max)
{
    if (max >= PAGING_PAGE_SIZE) return -EINVARG;
    int res = 0;
    char* tmp = kzalloc(max);          // 内核临时缓冲
    if (!tmp) { res = -ENOMEM; goto out; }

    // 取临时缓冲的物理地址，并备份任务页表里该页旧映射
    void* phys_tmp = paging_get_physical_address(kernel_desc(), tmp);
    struct paging_desc* task_desc = task_paging_desc(task);
    struct paging_desc_entry old_entry;
    memcpy(&old_entry, paging_get(task_desc, phys_tmp),
           sizeof(struct paging_desc_entry));
    int old_entry_flags = 0;
    old_entry_flags |= old_entry.read_write | old_entry.present
                     | old_entry.user_supervisor;

    // 把临时缓冲临时映射进任务页表(可读写、用户可访问)
    paging_map(task_desc, phys_tmp, phys_tmp,
        PAGING_IS_WRITEABLE | PAGING_IS_PRESENT | PAGING_ACCESS_FROM_ALL);

    task_page_task(task);          // 切到用户页表
    strncpy(tmp, virtual, max);    // 在用户空间拷出字符串
    kernel_page();                 // 切回内核页表
    strncpy(phys, tmp, max);       // 再拷给内核目标缓冲

    // 还原任务页表里该页原来的映射
    paging_map(task_desc, phys_tmp,
        (void*)((uint64_t)(old_entry.address << 12)), old_entry_flags);
out:
    if (tmp) kfree(tmp);
    return res;
}`
};
