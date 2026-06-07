/**
 * 模块十一 · ELF64 加载与用户程序 —— 主面板模拟器
 *
 * 知识点（与 data.js userland.topics 的 simulate 字段一一对应）：
 *   elf64Format / elfValidate / elfLoadFile / elfProgramHeaders /
 *   elfMapProcess / userStdlib / shellProgram / firstUserProcess64
 *
 * codeHL(n) 对齐 codes/code-11-userland.js 对应 code 字符串的「面板相对行号」(第 1 行=1)。
 * DOM id 统一用 usr- 前缀避免冲突。
 */

// ===== M11-01 ELF64 文件格式（src/loader/formats/elfloader.c）=====
Simulators.elf64Format = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== ELF64 文件格式 =====', 'info');
    explain('ELF64 头以 4 字节魔数 0x7F "ELF" 开头，含 64 位入口 e_entry 与程序头偏移 e_phoff。', 'info');
    explain('64 位加载器只接受 ELFCLASS64，这些字段是判定与定位可加载段的依据。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">ELF64 头部关键字段</div>
            <div id="usr-fmt-fields" style="display:flex;flex-direction:column;gap:5px;margin-bottom:12px"></div>
            <div id="usr-fmt-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="usr-fmt-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备解析 ELF64 头…</div>
        </div>`);
    const fields = ['e_ident[0..3] = 0x7F "ELF"（魔数）', 'e_ident[EI_CLASS] = ELFCLASS64（64 位）', 'e_entry（64 位入口地址）', 'e_phoff（程序头表偏移）'];
    if ($('usr-fmt-fields')) $('usr-fmt-fields').innerHTML = fields.map((f, i) => `<div id="usr-fmt-f-${i}" style="padding:6px 10px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${f}</div>`).join('');
    setMetrics(0, 0, 'ELF64');
    const steps = [
        { hl: [1, 7], t: 'elf_valid_signature：校验魔数 0x7F "ELF"', idx: 0, c: 'var(--blue)' },
        { hl: [10, 14], t: 'elf_valid_class：e_ident[EI_CLASS] 必须 ELFCLASS64', idx: 1, c: 'var(--purple)' },
        { hl: [17, 21], t: 'elf_is_executable：ET_EXEC 且 e_entry 在用户区', idx: 2, c: 'var(--green)' },
        { hl: [24, 27], t: 'elf_has_program_header：e_phoff != 0 才有可加载段', idx: 3, c: 'var(--yellow)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const el = $('usr-fmt-f-' + s.idx); if (el) { el.style.borderColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.5)'; el.classList.add('node-flash'); }
        if ($('usr-fmt-pipe')) flyBall($('usr-fmt-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('usr-fmt-status')) $('usr-fmt-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'ELF64');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ ELF64 头的魔数/类/入口/程序头偏移，共同决定了文件是否为合法 64 位可执行。', 'success');
        if ($('usr-fmt-status')) $('usr-fmt-status').textContent = '✓ ELF64 头部解析完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M11-02 校验 ELF 合法性（src/loader/formats/elfloader.c）=====
Simulators.elfValidate = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 校验 ELF 合法性 =====', 'info');
    explain('elf_validate_loaded 串联五项校验，任一不过即 -EINFORMAT（回退当二进制加载）。', 'info');
    explain('依次校验：签名 → 64 位类 → 小端编码 → 有程序头 → 可执行。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">elf_validate_loaded 五项校验链(短路与)</div>
            <div id="usr-val-checks" style="display:flex;flex-direction:column;gap:5px;margin-bottom:12px"></div>
            <div id="usr-val-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="usr-val-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备校验…</div>
        </div>`);
    const checks = ['① 签名 0x7F "ELF"', '② 64 位类 ELFCLASS64', '③ 小端编码 ELFDATA2LSB', '④ 有程序头表', '⑤ 可执行且入口在用户区'];
    if ($('usr-val-checks')) $('usr-val-checks').innerHTML = checks.map((c, i) => `<div id="usr-val-c-${i}" style="display:flex;justify-content:space-between;padding:6px 10px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:11px;color:var(--text-muted)"><span>${c}</span><span id="usr-val-m-${i}">…</span></div>`).join('');
    setMetrics(0, 0, '5 校验');
    const steps = [
        { hl: [5], t: 'elf_valid_signature：魔数匹配', idx: 0, c: 'var(--blue)' },
        { hl: [6], t: 'elf_valid_class：ELFCLASS64 通过', idx: 1, c: 'var(--purple)' },
        { hl: [7], t: 'elf_valid_encoding：小端 ELFDATA2LSB 通过', idx: 2, c: 'var(--green)' },
        { hl: [8], t: 'elf_has_program_header：有程序头通过', idx: 3, c: 'var(--yellow)' },
        { hl: [9, 10], t: 'elf_is_executable：可执行通过 → 返回 ALL_OK', idx: 4, c: 'var(--pink)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const el = $('usr-val-c-' + s.idx); if (el) { el.style.borderColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.5)'; el.classList.add('node-flash'); }
        const m = $('usr-val-m-' + s.idx); if (m) { m.textContent = '✓'; m.style.color = 'var(--green)'; }
        if ($('usr-val-pipe')) flyBall($('usr-val-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.6s' });
        if ($('usr-val-status')) $('usr-val-status').textContent = s.t;
        setMetrics(i + 1, i + 1, '5 校验');
    }, spd(600 + i * 900)));
    State.setTimeout(() => {
        explain('✓ 五项全过才认定为合法 64 位 ELF；任一不过则回退按二进制加载，绝不盲目执行。', 'success');
        if ($('usr-val-status')) $('usr-val-status').textContent = '✓ ELF 合法性校验通过';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 900));
};

// ===== M11-03 加载 ELF 到内存（src/loader/formats/elfloader.c）=====
Simulators.elfLoadFile = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 加载 ELF 到内存 =====', 'info');
    explain('elf_load：fopen → fstat 取大小 → kzalloc 缓冲 → fread 读入 → 处理程序头。', 'info');
    explain('得到内核内存中的完整 ELF 映像，供后续映射进进程地址空间。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">elf_load 读取流水线</div>
            <div id="usr-load-flow" style="display:flex;flex-direction:column;gap:4px;margin-bottom:12px"></div>
            <div id="usr-load-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="usr-load-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备打开 ELF…</div>
        </div>`);
    const flow = ['① fopen 打开文件', '② fstat 取文件大小', '③ kzalloc 按大小分配缓冲', '④ fread 整体读入内存', '⑤ elf_process_loaded 校验+处理程序头'];
    if ($('usr-load-flow')) $('usr-load-flow').innerHTML = flow.map((f, i) => `<div id="usr-load-f-${i}" style="padding:6px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${f}</div>`).join('');
    setMetrics(0, 0, 'O(文件)');
    const steps = [
        { hl: [6], t: 'fopen(filename,"r")：打开 ELF 文件取 fd', idx: 0, c: 'var(--blue)' },
        { hl: [11], t: 'fstat：读出文件大小 filesize', idx: 1, c: 'var(--purple)' },
        { hl: [14], t: 'kzalloc(filesize)：按大小分配内核缓冲', idx: 2, c: 'var(--yellow)' },
        { hl: [15], t: 'fread：把整个 ELF 读进缓冲', idx: 3, c: 'var(--green)' },
        { hl: [18], t: 'elf_process_loaded：校验并处理程序头', idx: 4, c: 'var(--pink)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const el = $('usr-load-f-' + s.idx); if (el) { el.style.borderLeftColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.45)'; el.classList.add('node-flash'); }
        if ($('usr-load-pipe')) flyBall($('usr-load-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('usr-load-status')) $('usr-load-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'O(文件)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ ELF 文件已完整读入内核缓冲并通过校验，内存中得到可处理的 elf_file 映像。', 'success');
        if ($('usr-load-status')) $('usr-load-status').textContent = '✓ ELF 加载到内存完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M11-04 处理 PT_LOAD 程序段（src/loader/formats/elfloader.c）=====
Simulators.elfProgramHeaders = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 处理 PT_LOAD 程序段 =====', 'info');
    explain('遍历程序头，对 PT_LOAD 段记录虚拟/物理基址与末址，memsz>filesz 的 bss 清零。', 'info');
    explain('这些记录是后续把段映射进进程地址空间的依据。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">PT_LOAD 段处理（记录区间 + bss 清零）</div>
            <div id="usr-ph-seg" style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px">
                <div id="usr-ph-base" style="padding:8px 12px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">virtual_base / physical_base = ?</div>
                <div id="usr-ph-end" style="padding:8px 12px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">virtual_end / physical_end = ?</div>
                <div id="usr-ph-bss" style="padding:8px 12px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">bss (memsz-filesz) = ?</div>
            </div>
            <div id="usr-ph-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="usr-ph-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备遍历程序头…</div>
        </div>`);
    setMetrics(0, 0, 'O(phnum)');
    const steps = [
        { hl: [34, 37], t: 'elf_process_pheaders：遍历 e_phnum 个程序头', el: null, c: 'var(--blue)', s: '遍历程序头' },
        { hl: [5, 9], t: '记录最低虚拟基址与对应物理位置', el: 'usr-ph-base', c: 'var(--purple)', s: '记录 base', txt: 'virtual_base = 0x400000 / phys ✓' },
        { hl: [13, 18], t: '记录最高虚拟末址（p_vaddr + p_filesz）', el: 'usr-ph-end', c: 'var(--green)', s: '记录 end', txt: 'virtual_end = base+filesz ✓' },
        { hl: [21, 25], t: 'memsz>filesz 的部分是 bss，memset 清零', el: 'usr-ph-bss', c: 'var(--yellow)', s: 'bss 清零', txt: 'bss 区已清零 ✓' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.el && $(s.el)) { $(s.el).style.borderColor = s.c; $(s.el).style.color = s.c; $(s.el).innerHTML = s.txt; $(s.el).classList.add('node-flash'); }
        if ($('usr-ph-pipe')) flyBall($('usr-ph-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('usr-ph-status')) $('usr-ph-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(phnum)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 每个 PT_LOAD 段的虚实区间已登记、bss 已清零，映射所需信息齐备。', 'success');
        if ($('usr-ph-status')) $('usr-ph-status').textContent = '✓ 程序段处理完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M11-05 映射 ELF 段到进程空间（src/task/process.c）=====
Simulators.elfMapProcess = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 映射 ELF 段到进程空间 =====', 'info');
    explain('process_map_elf 遍历程序头，按虚址与权限把物理段映射进进程的四级页表。', 'info');
    explain('可写段(PF_W)额外加 PAGING_IS_WRITEABLE，这是 ELF 进程能运行的最后一步。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">phdr[] → 进程四级页表(PML4) 映射</div>
            <div id="usr-map-segs" style="display:flex;flex-direction:column;gap:5px;margin-bottom:12px"></div>
            <div id="usr-map-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="usr-map-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备映射 ELF 段…</div>
        </div>`);
    const segs = ['代码段 .text (p_flags = R-X)', '只读数据 .rodata (p_flags = R--)', '可写数据 .data (p_flags = RW-, 加 WRITEABLE)'];
    if ($('usr-map-segs')) $('usr-map-segs').innerHTML = segs.map((sg, i) => `<div id="usr-map-s-${i}" style="display:flex;justify-content:space-between;padding:7px 10px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:11px;color:var(--text-muted)"><span>${sg}</span><span id="usr-map-r-${i}">未映射</span></div>`).join('');
    setMetrics(0, 0, '四级页表');
    const steps = [
        { hl: [8, 11], t: '取 phdrs 数组，遍历每个程序头取物理地址', idx: [], c: 'var(--blue)', s: '遍历 phdr' },
        { hl: [13], t: '默认权限：present + 用户可访问', idx: [0], c: 'var(--purple)', s: '代码段映射(只读执行)' },
        { hl: [14, 15], t: 'p_flags & PF_W → 加 PAGING_IS_WRITEABLE', idx: [2], c: 'var(--yellow)', s: '可写段加 RW 标志' },
        { hl: [17, 20], t: 'paging_map_to：把物理段映射到进程 PML4', idx: [0, 1, 2], c: 'var(--green)', s: '全部段映射就位' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.idx.forEach(k => { const el = $('usr-map-s-' + k); const r = $('usr-map-r-' + k); if (el) { el.style.borderColor = s.c; el.style.color = s.c; el.classList.add('node-flash'); } if (r) { r.textContent = '✓ 已映射'; r.style.color = 'var(--green)'; } });
        if ($('usr-map-pipe')) flyBall($('usr-map-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('usr-map-status')) $('usr-map-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '四级页表');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ ELF 各段按权限映射进进程独立的四级页表，进程现在能在自己的地址空间执行。', 'success');
        if ($('usr-map-status')) $('usr-map-status').textContent = '✓ ELF 段映射完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M11-06 用户态 stdlib 与入口（programs/stdlib/src/start.asm）=====
Simulators.userStdlib = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 用户态 stdlib 与入口 =====', 'info');
    explain('start.asm 的 _start 是用户程序 crt0：先 call c_start 进 main，再 call peachos_exit。', 'info');
    explain('stdlib 把系统调用包装成 C 友好的 malloc/printf/fopen，是用户程序的运行时支撑。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">用户程序执行链：_start → c_start → main → exit</div>
            <div id="usr-std-chain" style="display:flex;align-items:center;gap:6px;justify-content:center;margin-bottom:14px"></div>
            <div id="usr-std-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="usr-std-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备进入用户程序…</div>
        </div>`);
    const nodes = ['_start', 'c_start', 'main()', 'peachos_exit'];
    if ($('usr-std-chain')) $('usr-std-chain').innerHTML = nodes.map((n, i) => `<div id="usr-std-n-${i}" style="padding:8px 12px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${n}</div>${i < nodes.length - 1 ? '<span style="color:var(--text-dim)">→</span>' : ''}`).join('');
    setMetrics(0, 0, 'crt0');
    const steps = [
        { hl: [9], t: '_start：内核把 rip 指向这里，用户程序开始执行', idx: 0, c: 'var(--blue)' },
        { hl: [10], t: 'call c_start：进入 C 运行时（内部会调用 main）', idx: 1, c: 'var(--purple)' },
        { hl: [10], t: 'main()：用户的业务逻辑在此运行', idx: 2, c: 'var(--green)' },
        { hl: [11, 12], t: 'main 返回 → call peachos_exit 请求内核退出', idx: 3, c: 'var(--yellow)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const el = $('usr-std-n-' + s.idx); if (el) { el.style.borderColor = s.c; el.style.color = s.c; el.classList.add('node-flash'); }
        if ($('usr-std-pipe')) flyBall($('usr-std-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('usr-std-status')) $('usr-std-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'crt0');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ start.asm 是用户程序的 crt0，配合 stdlib 让用户能像写普通 C 程序一样跑在 Ring3。', 'success');
        if ($('usr-std-status')) $('usr-std-status').textContent = '✓ 用户运行时链路完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M11-07 Shell 用户程序（programs/shell/src/shell.c）=====
Simulators.shellProgram = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== Shell 用户程序 =====', 'info');
    explain('shell 是第一个交互式用户程序：打印提示符 → 读一行 → 交内核运行 → 重复。', 'info');
    explain('它经系统调用命令7 让内核加载并运行命令，是跑在 Ring3 上的交互入口。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">shell 主循环（模拟终端）</div>
            <div id="usr-sh-term" style="background:#000;border:1px solid var(--green);border-radius:6px;padding:12px;min-height:80px;font-family:var(--mono);font-size:12px;color:#0f0;margin-bottom:12px;white-space:pre-line">PeachOS v1.0.0</div>
            <div id="usr-sh-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="usr-sh-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">shell 启动…</div>
        </div>`);
    setMetrics(0, 0, '死循环');
    const steps = [
        { hl: [4], t: 'print("PeachOS v1.0.0")：启动横幅', s: '打印启动横幅', term: 'PeachOS v1.0.0' },
        { hl: [7], t: 'print("> ")：打印命令提示符', s: '打印提示符', term: 'PeachOS v1.0.0\n> ' },
        { hl: [9], t: 'peachos_terminal_readline：读用户输入一行', s: '读入一行命令', term: 'PeachOS v1.0.0\n> echo hi' },
        { hl: [11], t: 'peachos_system_run：经命令7 让内核运行该命令', s: '交内核运行命令', term: 'PeachOS v1.0.0\n> echo hi\nhi' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('usr-sh-term')) $('usr-sh-term').textContent = s.term;
        if ($('usr-sh-pipe')) flyBall($('usr-sh-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--green)', dur: '0.7s' });
        if ($('usr-sh-status')) $('usr-sh-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '死循环');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ shell 用一个 while(1) 把「读命令→执行」串成交互循环，是用户态的门面程序。', 'success');
        if ($('usr-sh-status')) $('usr-sh-status').textContent = '✓ shell 交互循环演示完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M11-08 运行第一个用户进程（src/kernel.c）=====
Simulators.firstUserProcess64 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 运行第一个用户进程 =====', 'info');
    explain('kernel_main 末尾加载 @:/blank.elf 为进程，task_run_first_ever_task 经 iretq 降到 Ring3。', 'info');
    explain('这是内核交棒给用户态、整个启动流程的收束动作。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">内核收尾 → 首次降到 Ring3</div>
            <div id="usr-fp-flow" style="display:flex;flex-direction:column;gap:4px;margin-bottom:12px"></div>
            <div id="usr-fp-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="usr-fp-ring" style="text-align:center;padding:12px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:13px;margin-bottom:10px">当前：<b style="color:var(--green)">Ring0 内核态</b></div>
            <div id="usr-fp-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">内核初始化完成…</div>
        </div>`);
    const flow = ['① print("Loading program...")', '② process_load_switch("@:/blank.elf")', '③ 校验加载结果(失败则 panic)', '④ task_run_first_ever_task → iretq 降到 Ring3'];
    if ($('usr-fp-flow')) $('usr-fp-flow').innerHTML = flow.map((f, i) => `<div id="usr-fp-f-${i}" style="padding:6px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${f}</div>`).join('');
    setMetrics(0, 0, 'iretq');
    const steps = [
        { hl: [2], t: 'print("Loading program...")：提示开始加载', idx: 0, c: 'var(--blue)' },
        { hl: [5], t: 'process_load_switch：把 @:/blank.elf 加载为进程并切换', idx: 1, c: 'var(--purple)' },
        { hl: [6, 8], t: '校验结果：!= ALL_OK 则 panic 停机', idx: 2, c: 'var(--yellow)' },
        { hl: [11, 12], t: 'task_run_first_ever_task：iretq 首次降到 Ring3 用户态', idx: 3, c: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, i === 2 ? 'warn' : 'info');
        codeHL(s.hl);
        const el = $('usr-fp-f-' + s.idx); if (el) { el.style.borderLeftColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.45)'; el.classList.add('node-flash'); }
        if ($('usr-fp-pipe')) flyBall($('usr-fp-pipe'), { dir: 'l2r', label: i === 3 ? 'iretq' : String(i + 1), color: s.c, dur: '0.7s' });
        if (i === 3 && $('usr-fp-ring')) { $('usr-fp-ring').innerHTML = '当前：<b style="color:var(--yellow)">Ring3 用户态</b>'; $('usr-fp-ring').style.borderColor = 'var(--yellow)'; $('usr-fp-ring').classList.add('node-flash'); }
        if ($('usr-fp-status')) $('usr-fp-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'iretq');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 第一个用户进程跑起来、CPU 降到 Ring3，内核启动全流程完成、进入用户态运行。', 'success');
        if ($('usr-fp-status')) $('usr-fp-status').textContent = '✓ 已进入用户态运行';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
