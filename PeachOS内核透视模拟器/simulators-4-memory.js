/**
 * 模块四 · 内存管理 —— 主面板模拟器
 *
 * 知识点（与 data.js memory.topics 的 simulate 字段一一对应）：
 *   heapExplained / implementHeap / pagingExplained / implementPaging / modifyPageTable
 *
 * codeHL(n) 对齐 codes/code-4-memory.js 对应 code 字符串的「面板相对行号」。
 */

// ===== M4-01 理解堆与内存分配（概念课）=====
Simulators.heapExplained = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 理解堆与内存分配 =====', 'info');
    explain('内核堆 = 一大块内存切成等大的块(4096B) + 一张占用表。', 'info');
    explain('表条目低 4 位记类型(FREE/TAKEN)，高位记 IS_FIRST/HAS_NEXT。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">块占用表（每格 = 一个 4KB 块）</div>
            <div id="he-blocks" style="display:flex;gap:3px;flex-wrap:wrap;margin-bottom:14px"></div>
            <div id="he-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">全部空闲 FREE</div>
        </div>`);
    if ($('he-blocks')) {
        let h = '';
        for (let i = 0; i < 16; i++) h += `<div id="he-b-${i}" style="width:34px;height:34px;background:rgba(34,197,94,.15);border:1px solid var(--green);border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:9px;color:var(--green);font-family:var(--mono)">F</div>`;
        $('he-blocks').innerHTML = h;
    }
    setMetrics(0, '16 块空闲', '4096B/块');
    const steps = [
        { hl: [3], t: '每块固定 4096 字节', n: 0 },
        { hl: [6, 7], t: 'malloc(9000)→向上取整 3 块', n: 3 },
        { hl: [8], t: '首块标 TAKEN|IS_FIRST|HAS_NEXT', n: 3 },
        { hl: [10, 11], t: 'free 后连续块清回 FREE', n: 0 }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('he-status')) $('he-status').textContent = s.t;
        for (let b = 0; b < 16; b++) {
            const el = $('he-b-' + b);
            if (!el) continue;
            const taken = b < s.n;
            el.style.background = taken ? 'rgba(236,72,153,.2)' : 'rgba(34,197,94,.15)';
            el.style.borderColor = taken ? 'var(--pink)' : 'var(--green)';
            el.style.color = taken ? 'var(--pink)' : 'var(--green)';
            el.textContent = taken ? (b === 0 ? 'T*' : 'T') : 'F';
        }
        setMetrics(s.n ? `${s.n} 块占用` : '16 块空闲', i + 1, '4096B/块');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 堆分配 = 在占用表里找连续空闲块并标记，free 即清标记。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M4-02 实现内核堆（src/memory/heap/heap.c）=====
Simulators.implementHeap = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 实现内核堆 =====', 'info');
    explain('heap_get_start_block 扫描占用表找连续空闲段。', 'info');
    explain('heap_mark_blocks_taken 给首块打 IS_FIRST，中间块打 HAS_NEXT。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">heap_malloc(3 块) 执行过程</div>
            <div id="ih-blocks" style="display:flex;gap:3px;flex-wrap:wrap;margin-bottom:10px"></div>
            <div id="ih-scan" style="font-family:var(--mono);font-size:11px;color:var(--blue);margin-bottom:10px;min-height:16px"></div>
            <div id="ih-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备扫描占用表…</div>
        </div>`);
    // 预置：块 2、3 已被占用，演示跳过
    const init = [0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0];
    if ($('ih-blocks')) {
        let h = '';
        for (let i = 0; i < init.length; i++) {
            const t = init[i];
            h += `<div id="ih-b-${i}" style="width:36px;height:36px;background:${t ? 'rgba(236,72,153,.2)' : 'rgba(34,197,94,.15)'};border:1px solid ${t ? 'var(--pink)' : 'var(--green)'};border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:9px;color:${t ? 'var(--pink)' : 'var(--green)'};font-family:var(--mono)">${t ? 'T' : 'F'}</div>`;
        }
        $('ih-blocks').innerHTML = h;
    }
    setMetrics(0, 0, 'O(N)');
    explain('① heap_get_start_block：从头扫描，遇 TAKEN 则计数清零。', 'info');
    codeHL([1, 19]);
    // 扫描动画
    let found = -1, run = 0;
    init.forEach((t, i) => State.setTimeout(() => {
        const el = $('ih-b-' + i);
        if (el) { el.style.outline = '2px solid var(--yellow)'; State.setTimeout(() => { if (el) el.style.outline = 'none'; }, spd(300)); }
        if (t) { run = 0; if ($('ih-scan')) $('ih-scan').textContent = `块 ${i}: TAKEN → 连续计数清零`; }
        else { if (run === 0) found = i; run++; if ($('ih-scan')) $('ih-scan').textContent = `块 ${i}: FREE → 连续 ${run}/3 (起始块 ${found})`; }
        setMetrics(i + 1, run, 'O(N)');
    }, spd(700 + i * 450)));
    // 标记占用
    State.setTimeout(() => {
        explain('② 凑够 3 个连续空闲块，从块 4 起。', 'info');
        explain('③ heap_mark_blocks_taken：标记这 3 块为占用。', 'info');
        codeHL([22, 35]);
        [4, 5, 6].forEach((b, k) => State.setTimeout(() => {
            const el = $('ih-b-' + b);
            if (el) { el.style.background = 'rgba(0,229,255,.25)'; el.style.borderColor = 'var(--blue)'; el.style.color = 'var(--blue)'; el.textContent = k === 0 ? 'T*' : 'T'; el.classList.add('node-flash'); }
            if ($('ih-status')) $('ih-status').textContent = `标记块 ${b} 为 ${k === 0 ? 'TAKEN|IS_FIRST' : 'TAKEN|HAS_NEXT'}`;
        }, spd(k * 400)));
    }, spd(700 + init.length * 450));
    State.setTimeout(() => {
        explain('④ heap_malloc 返回首块地址 = saddr + 4*4096。', 'info');
        codeHL([38, 44]);
        if ($('ih-status')) $('ih-status').textContent = '✓ 返回地址 = saddr + 块4偏移';
    }, spd(700 + init.length * 450 + 1400));
    State.setTimeout(() => {
        explain('✓ 内核堆实现完毕：连续块查找 + 占用标记 = kmalloc 内核。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(700 + init.length * 450 + 2200));
};

// ===== M4-03 理解分页（概念课）=====
Simulators.pagingExplained = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 理解分页 =====', 'info');
    explain('分页把 32 位虚拟地址拆成「目录索引+页表索引+页内偏移」三段。', 'info');
    explain('经页目录→页表两级查找，映射到物理页(4KB)。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">虚拟地址 0x00403008 翻译过程</div>
            <div style="display:flex;gap:6px;margin-bottom:14px">
                <div id="pe-f0" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border-top:3px solid var(--blue);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px">目录索引<br><b style="color:var(--blue)">[31:22]</b></div>
                <div id="pe-f1" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border-top:3px solid var(--purple);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px">页表索引<br><b style="color:var(--purple)">[21:12]</b></div>
                <div id="pe-f2" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border-top:3px solid var(--green);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px">页内偏移<br><b style="color:var(--green)">[11:0]</b></div>
            </div>
            <div id="pe-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="pe-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备翻译…</div>
        </div>`);
    setMetrics(0, '2 级表', '4KB 页');
    const steps = [
        { hl: [7], t: 'di = vaddr>>22 = 1（取页目录项）', f: 'pe-f0', c: 'var(--blue)' },
        { hl: [8], t: 'ti = (vaddr>>12)&0x3FF = 3（取页表项）', f: 'pe-f1', c: 'var(--purple)' },
        { hl: [9], t: 'offset = vaddr&0xFFF = 8（页内偏移）', f: 'pe-f2', c: 'var(--green)' },
        { hl: [13, 14], t: '物理地址 = (页表项&0xFFFFF000) + offset', f: null, c: 'var(--yellow)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.f && $(s.f)) $(s.f).classList.add('node-flash');
        flyBall($('pe-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('pe-status')) $('pe-status').textContent = s.t;
        setMetrics(i + 1, '2 级表', '4KB 页');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 分页让每个进程都有独立 4GB 虚拟空间，互不干扰。', 'success');
        if ($('pe-status')) $('pe-status').textContent = '✓ 翻译完成：虚拟→物理';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M4-04 实现分页（src/memory/paging/paging.c）=====
Simulators.implementPaging = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 实现分页 =====', 'info');
    explain('paging_new_4gb 建 1024 项页目录，每项指向一张 1024 项页表。', 'info');
    explain('paging_switch 把目录基址写入 CR3，再开 CR0.PG 启用分页。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;align-items:flex-start">
                <div style="min-width:120px">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">页目录 (1024 项)</div>
                    <div id="ip-dir" style="display:grid;grid-template-columns:repeat(4,1fr);gap:2px"></div>
                </div>
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">页表 (1024 项 × 4KB)</div>
                    <div id="ip-table" style="display:grid;grid-template-columns:repeat(8,1fr);gap:2px"></div>
                </div>
            </div>
            <div id="ip-cr" style="margin-top:12px;display:flex;gap:10px;font-family:var(--mono);font-size:12px">
                <div id="ip-cr3" style="padding:6px 12px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px">CR3 = ?</div>
                <div id="ip-cr0" style="padding:6px 12px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px">CR0.PG = 0</div>
            </div>
            <div id="ip-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备建立页表…</div>
        </div>`);
    if ($('ip-dir')) { let h = ''; for (let i = 0; i < 16; i++) h += `<div id="ip-d-${i}" style="aspect-ratio:1;background:rgba(0,0,0,.35);border:1px solid var(--border);border-radius:3px"></div>`; $('ip-dir').innerHTML = h; }
    if ($('ip-table')) { let h = ''; for (let i = 0; i < 24; i++) h += `<div id="ip-t-${i}" style="aspect-ratio:1;background:rgba(0,0,0,.35);border:1px solid var(--border);border-radius:3px"></div>`; $('ip-table').innerHTML = h; }
    setMetrics(0, 0, '1024×1024');
    State.setTimeout(() => {
        explain('① kzalloc 分配 1024 项页目录。', 'info');
        codeHL([4]);
        if ($('ip-status')) $('ip-status').textContent = 'kzalloc 页目录 (1024 项)';
        for (let i = 0; i < 16; i++) State.setTimeout(() => { const e = $('ip-d-' + i); if (e) { e.style.background = 'rgba(0,229,255,.18)'; e.style.borderColor = 'var(--blue)'; } }, spd(i * 40));
    }, spd(600));
    State.setTimeout(() => {
        explain('② 外层循环 1024 个目录项，每项再建 1024 项页表。', 'info');
        codeHL([6, 12]);
        if ($('ip-status')) $('ip-status').textContent = '每个目录项建一张页表，线性映射物理页';
        for (let i = 0; i < 24; i++) State.setTimeout(() => { const e = $('ip-t-' + i); if (e) { e.style.background = 'rgba(168,85,247,.2)'; e.style.borderColor = 'var(--purple)'; } }, spd(i * 50));
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ entry[b] = 物理偏移 | flags，目录项指向页表。', 'info');
        codeHL([11, 14]);
        if ($('ip-status')) $('ip-status').textContent = 'directory[i] = 页表基址 | flags | WRITEABLE';
        setMetrics(1024, 1048576, '1024×1024');
    }, spd(3000));
    State.setTimeout(() => {
        explain('④ paging_switch：把目录基址写入 CR3。', 'info');
        codeHL([22, 26]);
        if ($('ip-cr3')) { $('ip-cr3').textContent = 'CR3 = 目录基址'; $('ip-cr3').style.borderColor = 'var(--green)'; $('ip-cr3').style.color = 'var(--green)'; }
        if ($('ip-status')) $('ip-status').textContent = 'paging_load_directory → mov cr3';
    }, spd(4000));
    State.setTimeout(() => {
        explain('⑤ 开 CR0.PG 位，分页正式生效。', 'info');
        if ($('ip-cr0')) { $('ip-cr0').textContent = 'CR0.PG = 1'; $('ip-cr0').style.borderColor = 'var(--green)'; $('ip-cr0').style.color = 'var(--green)'; $('ip-cr0').classList.add('node-flash'); }
        if ($('ip-status')) $('ip-status').textContent = '✓ 分页启用，虚拟内存生效';
    }, spd(4900));
    State.setTimeout(() => {
        explain('✓ 页目录+页表建好并启用，CPU 此后所有访存都经分页翻译。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(5600));
};

// ===== M4-05 修改页表（src/memory/paging/paging.c）=====
Simulators.modifyPageTable = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 修改页表 =====', 'info');
    explain('paging_set 按虚拟地址定位到页表项，写入新物理地址与标志位。', 'info');
    explain('这是给进程映射独立内存、ELF 加载映射页面的通用工具。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">paging_set(dir, 0x400000, phys|flags)</div>
            <div id="mp-flow" style="display:flex;align-items:center;gap:8px;margin-bottom:14px">
                <div style="text-align:center;min-width:74px"><div style="font-size:20px">📍</div><div style="font-size:10px">虚拟地址</div></div>
                <div id="mp-pipe1" class="viz-stage" style="flex:1;height:36px"></div>
                <div id="mp-dir" style="text-align:center;min-width:74px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:10px;font-family:var(--mono)">页目录[di]</div>
                <div id="mp-pipe2" class="viz-stage" style="flex:1;height:36px"></div>
                <div id="mp-tbl" style="text-align:center;min-width:74px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:10px;font-family:var(--mono)">页表[ti]</div>
            </div>
            <div id="mp-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备修改页表项…</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    const steps = [
        { hl: [3, 7], t: '校验虚拟地址 4KB 对齐', pipe: null, c: 'var(--yellow)' },
        { hl: [11, 12], t: 'paging_get_indexes：拆出 di、ti', pipe: 'mp-pipe1', c: 'var(--blue)' },
        { hl: [21, 22], t: 'directory[di] → 抠出页表基址', pipe: 'mp-pipe2', c: 'var(--purple)' },
        { hl: [23], t: 'table[ti] = val（写入物理地址|标志）', pipe: null, c: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.pipe) flyBall($(s.pipe), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if (i === 2 && $('mp-dir')) { $('mp-dir').style.borderColor = 'var(--purple)'; $('mp-dir').style.color = 'var(--purple)'; }
        if (i === 3 && $('mp-tbl')) { $('mp-tbl').style.background = 'rgba(34,197,94,.2)'; $('mp-tbl').style.color = 'var(--green)'; $('mp-tbl').classList.add('node-flash'); $('mp-tbl').textContent = '页表[ti]=phys'; }
        if ($('mp-status')) $('mp-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'O(1)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 页表项已更新，该虚拟页现在指向新的物理地址。', 'success');
        if ($('mp-status')) $('mp-status').textContent = '✓ 映射建立完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
