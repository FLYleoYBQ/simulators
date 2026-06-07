/**
 * 模块五 · 内存管理（E820 · 四级分页）—— 主面板模拟器（64 位）
 *
 * 知识点（与 data.js memory.topics 的 simulate 字段一一对应）：
 *   e820Parse / pagingDescNew / pagingMap / pagingMapTo / mapE820Regions /
 *   pagingGetPhys / pagingSwitch64 / multiheapAlloc / multiheapPaging
 *
 * codeHL(n) 对齐 codes/code-5-memory.js 对应 code 字符串的「面板相对行号」。
 * DOM id 一律用 mem- 前缀，避免与其他模块冲突。
 */

// ===== M5-01 解析 E820 内存图（src/memory/memory.c）=====
Simulators.e820Parse = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 解析 E820 内存图 =====', 'info');
    explain('引导期 int 0x15(E820) 把内存图存到固定地址，内核启动后读出。', 'info');
    explain('遍历每条记录(base/length/type)，挑出 type==1 的可用内存段。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">E820 记录数组（0x210008 起，每条 24 字节）</div>
            <div id="mem-rows" style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px"></div>
            <div id="mem-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">读取条目数…</div>
        </div>`);
    const rows = [
        { base: '0x000000', len: '640 KB', type: 1 },
        { base: '0x0A0000', len: '384 KB', type: 2 },
        { base: '0x100000', len: '1024 MB', type: 1 },
        { base: '0xBFF00000', len: '64 KB', type: 3 }
    ];
    if ($('mem-rows')) {
        $('mem-rows').innerHTML = rows.map((r, i) =>
            `<div id="mem-r-${i}" style="display:flex;gap:8px;align-items:center;padding:7px 10px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:11px;transition:all .3s"><span style="flex:1">base ${r.base}</span><span style="flex:1">len ${r.len}</span><span id="mem-rt-${i}" style="width:70px;text-align:right;color:var(--text-muted)">type ${r.type}</span></div>`).join('');
    }
    setMetrics(0, 0, `${rows.length} 条`);
    State.setTimeout(() => {
        explain('① e820_total_entries：读 0x210000 处的条目总数。', 'info');
        codeHL([2, 4]);
        if ($('mem-status')) $('mem-status').textContent = 'e820_total_entries() = 4';
    }, spd(600));
    State.setTimeout(() => {
        explain('② e820_entry(i)：按下标取出第 i 条记录。', 'info');
        codeHL([8, 13]);
        if ($('mem-status')) $('mem-status').textContent = '逐条读取 base/length/type';
        rows.forEach((r, i) => State.setTimeout(() => { const e = $('mem-r-' + i); if (e) { e.style.borderColor = 'var(--blue)'; e.style.background = 'rgba(0,229,255,.1)'; } }, spd(i * 300)));
    }, spd(1600));
    State.setTimeout(() => {
        explain('③ 只保留 type==1（可用 RAM），其余(保留/ACPI)跳过。', 'info');
        codeHL([25]);
        rows.forEach((r, i) => State.setTimeout(() => {
            const e = $('mem-r-' + i), t = $('mem-rt-' + i);
            if (!e) return;
            if (r.type === 1) { e.style.borderColor = 'var(--green)'; e.style.background = 'rgba(34,197,94,.15)'; if (t) { t.style.color = 'var(--green)'; t.textContent = 'type 1 ✓'; } }
            else { e.style.borderColor = 'var(--border)'; e.style.background = 'rgba(0,0,0,.25)'; e.style.opacity = '.4'; if (t) { t.style.color = 'var(--red)'; t.textContent = `type ${r.type} ✕`; } }
        }, spd(i * 300)));
        if ($('mem-status')) $('mem-status').textContent = '筛选 type==1 可用段';
        setMetrics(4, 2, '2 段可用');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ e820_largest_free_entry：在可用段里挑最大的一段（1024 MB）。', 'info');
        codeHL([32, 33]);
        const e = $('mem-r-2');
        if (e) { e.style.borderColor = 'var(--purple)'; e.style.background = 'rgba(168,85,247,.18)'; e.classList.add('node-flash'); }
        if ($('mem-status')) $('mem-status').textContent = '✓ 最大可用段 = 0x100000 (1024 MB)';
    }, spd(4200));
    State.setTimeout(() => {
        explain('✓ E820 内存图解析完毕，得到可用 RAM 段，作为多堆/分页的依据。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(5100));
};

// ===== M5-02 创建四级页表描述符（src/memory/paging/paging.c）=====
Simulators.pagingDescNew = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 创建四级页表描述符 =====', 'info');
    explain('paging_desc_new 校验 map level，再 kzalloc 一个 desc + PML4 项表。', 'info');
    explain('这就是「一个进程一套地址空间」的载体，区别于 32 位的 4GB chunk。', 'info');
    viz(`
        <div style="padding:16px">
            <div id="mem-flow" style="display:flex;align-items:center;gap:8px;margin-bottom:14px">
                <div id="mem-lvl" style="flex:1;text-align:center;padding:12px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px;font-family:var(--mono)">校验 level<br>== 四级?</div>
                <div id="mem-desc" style="flex:1;text-align:center;padding:12px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px;font-family:var(--mono)">kzalloc<br>paging_desc</div>
                <div id="mem-pml4" style="flex:1;text-align:center;padding:12px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px;font-family:var(--mono)">PML4<br>512 项</div>
            </div>
            <div id="mem-pipe" class="viz-stage" style="height:38px;margin-bottom:10px"></div>
            <div id="mem-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备创建地址空间…</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    const steps = [
        { hl: [4, 7], t: 'paging_map_level_is_valid：必须是四级映射', el: 'mem-lvl', c: 'var(--yellow)' },
        { hl: [9, 13], t: 'kzalloc 一个 paging_desc（失败返回 -ENOMEM）', el: 'mem-desc', c: 'var(--blue)' },
        { hl: [15], t: 'paging_pml4_entries_new：分配 512 项 PML4 根表', el: 'mem-pml4', c: 'var(--purple)' },
        { hl: [16, 17], t: 'desc->level = 四级，返回 desc（一套地址空间）', el: null, c: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        flyBall($('mem-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if (s.el && $(s.el)) { $(s.el).style.background = 'rgba(0,229,255,.15)'; $(s.el).style.borderColor = s.c; $(s.el).classList.add('node-flash'); }
        if ($('mem-status')) $('mem-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'O(1)');
    }, spd(600 + i * 950)));
    State.setTimeout(() => {
        explain('✓ 一套全新四级地址空间就绪，可往里 paging_map 建映射。', 'success');
        if ($('mem-status')) $('mem-status').textContent = '✓ paging_desc 创建完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 950));
};

// ===== M5-03 四级映射 paging_map（src/memory/paging/paging.c）=====
Simulators.pagingMap = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 四级映射 paging_map =====', 'info');
    explain('48 位虚址拆成 PML4/PDPT/PD/PT 四个 9 位索引 + 12 位页内偏移。', 'info');
    explain('沿四级逐层走，缺哪级就 kzalloc 哪级，最后页表项填物理页与标志。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">虚址 9+9+9+9+12 位拆分 → 四级页表</div>
            <div style="display:flex;gap:5px;margin-bottom:12px">
                <div id="mem-i0" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border-top:3px solid var(--blue);border-radius:6px;padding:6px;font-family:var(--mono);font-size:10px">PML4<br>[47:39]</div>
                <div id="mem-i1" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border-top:3px solid var(--purple);border-radius:6px;padding:6px;font-family:var(--mono);font-size:10px">PDPT<br>[38:30]</div>
                <div id="mem-i2" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border-top:3px solid var(--yellow);border-radius:6px;padding:6px;font-family:var(--mono);font-size:10px">PD<br>[29:21]</div>
                <div id="mem-i3" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border-top:3px solid var(--pink);border-radius:6px;padding:6px;font-family:var(--mono);font-size:10px">PT<br>[20:12]</div>
                <div id="mem-i4" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border-top:3px solid var(--green);border-radius:6px;padding:6px;font-family:var(--mono);font-size:10px">offset<br>[11:0]</div>
            </div>
            <div id="mem-pipe" class="viz-stage" style="height:38px;margin-bottom:10px"></div>
            <div id="mem-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备拆分虚址…</div>
        </div>`);
    setMetrics(0, '4 级', '512^4 页');
    const steps = [
        { hl: [6, 9], t: '取四级索引：(va>>39/30/21/12) & 0x1FF', el: null, c: 'var(--blue)' },
        { hl: [11, 17], t: 'PML4 项为空 → kzalloc 一张 PDPT', el: 'mem-i0', c: 'var(--blue)' },
        { hl: [19, 26], t: 'PDPT 项为空 → kzalloc 一张 PD', el: 'mem-i1', c: 'var(--purple)' },
        { hl: [28, 35], t: 'PD 项为空 → kzalloc 一张 PT', el: 'mem-i2', c: 'var(--yellow)' },
        { hl: [37, 42], t: 'PT 项填物理页基址 + present/rw/user 标志', el: 'mem-i3', c: 'var(--pink)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        flyBall($('mem-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if (s.el && $(s.el)) $(s.el).classList.add('node-flash');
        if ($('mem-status')) $('mem-status').textContent = s.t;
        setMetrics(i + 1, i + 1, '512^4 页');
    }, spd(600 + i * 950)));
    State.setTimeout(() => {
        explain('✓ 四级页表打通，一个虚拟页正式映射到指定物理页。', 'success');
        if ($('mem-i4')) $('mem-i4').classList.add('node-flash');
        if ($('mem-status')) $('mem-status').textContent = '✓ 虚拟页 → 物理页 映射建立';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 950));
};

// ===== M5-04 区间映射 paging_map_to（src/memory/paging/paging.c）=====
Simulators.pagingMapTo = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 区间映射 paging_map_to =====', 'info');
    explain('校验 virt/phys/phys_end 都 4KB 对齐，再算出总页数。', 'info');
    explain('paging_map_range 逐页调用 paging_map，把一整段连续内存映射进去。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">phys 0x100000 → 0x104000（4 页）逐页映射</div>
            <div id="mem-pages" style="display:flex;gap:6px;justify-content:center;margin-bottom:14px"></div>
            <div id="mem-pipe" class="viz-stage" style="height:38px;margin-bottom:10px"></div>
            <div id="mem-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备校验对齐…</div>
        </div>`);
    if ($('mem-pages')) {
        let h = '';
        for (let i = 0; i < 4; i++) h += `<div id="mem-p-${i}" style="width:56px;text-align:center;padding:10px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:10px;transition:all .3s">页${i}</div>`;
        $('mem-pages').innerHTML = h;
    }
    setMetrics(0, 0, '4 页');
    State.setTimeout(() => {
        explain('① 校验 virt/phys/phys_end 均 4KB 对齐，否则 -EINVARG。', 'info');
        codeHL([20, 23]);
        if ($('mem-status')) $('mem-status').textContent = '三个地址都 4KB 对齐 ✓';
    }, spd(600));
    State.setTimeout(() => {
        explain('② total_pages = (phys_end - phys) / 4096 = 4。', 'info');
        codeHL([25, 26]);
        if ($('mem-status')) $('mem-status').textContent = 'total_pages = 4';
        setMetrics(0, 0, '4 页');
    }, spd(1600));
    State.setTimeout(() => {
        explain('③ paging_map_range 进入循环，逐页 paging_map。', 'info');
        codeHL([5, 11]);
        if ($('mem-status')) $('mem-status').textContent = '循环映射：每页 +4KB';
        [0, 1, 2, 3].forEach((i) => State.setTimeout(() => {
            const e = $('mem-p-' + i);
            if (e) { e.style.background = 'rgba(34,197,94,.18)'; e.style.borderColor = 'var(--green)'; e.classList.add('node-flash'); }
            flyBall($('mem-pipe'), { dir: 'l2r', label: String(i), color: 'var(--green)', dur: '0.5s' });
            setMetrics(i + 1, i + 1, '4 页');
        }, spd(i * 500)));
    }, spd(2700));
    State.setTimeout(() => {
        explain('✓ 整段连续物理内存已映射完成（内核镜像/栈/framebuffer 都靠它）。', 'success');
        if ($('mem-status')) $('mem-status').textContent = '✓ 4 页区间映射完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(5000));
};

// ===== M5-05 映射全部 E820 区域（src/memory/paging/paging.c）=====
Simulators.mapE820Regions = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 映射全部 E820 区域 =====', 'info');
    explain('先恒等映射首 1MB，再遍历 E820 可用段、对齐后逐段恒等映射。', 'info');
    explain('恒等映射 = 物理地址==虚拟地址，让内核能直接用物理地址访问全部 RAM。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">物理内存条带（恒等映射进地址空间）</div>
            <div id="mem-bars" style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px"></div>
            <div id="mem-pipe" class="viz-stage" style="height:34px;margin-bottom:10px"></div>
            <div id="mem-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备映射低端 1MB…</div>
        </div>`);
    const bars = [
        { name: '0~1MB 低端', w: '20%', ok: true },
        { name: 'E820 段#1 (640KB)', w: '30%', ok: true },
        { name: 'E820 段#2 (1024MB)', w: '70%', ok: true }
    ];
    if ($('mem-bars')) {
        $('mem-bars').innerHTML = bars.map((b, i) =>
            `<div style="display:flex;align-items:center;gap:8px;font-family:var(--mono);font-size:10px"><span style="width:130px;color:var(--text-dim)">${b.name}</span><div style="flex:1;background:rgba(0,0,0,.3);border-radius:4px;height:18px"><div id="mem-bar-${i}" style="width:0;height:100%;background:var(--blue);border-radius:4px;transition:width .6s"></div></div></div>`).join('');
    }
    setMetrics(0, 0, '恒等映射');
    State.setTimeout(() => {
        explain('① paging_map_to(0, 0, 0x100000)：恒等映射低端 0~1MB。', 'info');
        codeHL([5, 6]);
        const e = $('mem-bar-0'); if (e) { e.style.width = bars[0].w; }
        flyBall($('mem-pipe'), { dir: 'l2r', label: '1MB', color: 'var(--blue)', dur: '0.6s' });
        if ($('mem-status')) $('mem-status').textContent = '低端 1MB 已恒等映射';
        setMetrics(1, 1, '恒等映射');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 遍历 E820 条目，仅对 type==1 可用段处理。', 'info');
        codeHL([8, 12]);
        if ($('mem-status')) $('mem-status').textContent = '遍历 E820，筛选 type==1';
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 每段起始向上、结束向下对齐到页边界。', 'info');
        codeHL([17, 20]);
        if ($('mem-status')) $('mem-status').textContent = 'base 向上对齐 / end 向下对齐';
    }, spd(2700));
    State.setTimeout(() => {
        explain('④ paging_map_to 把每个可用段恒等映射进地址空间。', 'info');
        codeHL([23, 24]);
        [1, 2].forEach((i, k) => State.setTimeout(() => {
            const e = $('mem-bar-' + i); if (e) { e.style.background = 'var(--green)'; e.style.width = bars[i].w; }
            flyBall($('mem-pipe'), { dir: 'l2r', label: '#' + i, color: 'var(--green)', dur: '0.6s' });
            setMetrics(2 + k, 2 + k, '恒等映射');
        }, spd(k * 700)));
        if ($('mem-status')) $('mem-status').textContent = '逐段恒等映射可用 RAM';
    }, spd(3700));
    State.setTimeout(() => {
        explain('✓ 全部 E820 可用内存已映射，内核可直接访问整个物理 RAM。', 'success');
        if ($('mem-status')) $('mem-status').textContent = '✓ 全物理内存映射完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(5300));
};

// ===== M5-06 虚址翻译为物理址（src/memory/paging/paging.c）=====
Simulators.pagingGetPhys = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 虚址翻译为物理址 =====', 'info');
    explain('paging_get 沿四级表查到页表项（任一级为空即返回 NULL）。', 'info');
    explain('物理址 = (页表项地址 << 12) + 页内偏移(低 12 位)。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">虚址 0x...1ABC 翻译过程</div>
            <div id="mem-flow" style="display:flex;align-items:center;gap:6px;margin-bottom:14px">
                <div id="mem-va" style="flex:1;text-align:center;padding:10px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px;font-family:var(--mono)">虚址</div>
                <div id="mem-walk" style="flex:1.4;text-align:center;padding:10px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px;font-family:var(--mono)">四级游走<br>PML4→PT</div>
                <div id="mem-pt" style="flex:1;text-align:center;padding:10px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px;font-family:var(--mono)">PT 项<br>地址</div>
                <div id="mem-pa" style="flex:1;text-align:center;padding:10px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px;font-family:var(--mono)">物理址</div>
            </div>
            <div id="mem-pipe" class="viz-stage" style="height:38px;margin-bottom:10px"></div>
            <div id="mem-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备翻译…</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    const steps = [
        { hl: [5, 8], t: '从虚址取四级索引', el: 'mem-va', c: 'var(--blue)' },
        { hl: [10, 18], t: '逐级走 PML4→PDPT→PD→PT，得到页表项', el: 'mem-walk', c: 'var(--purple)' },
        { hl: [24, 25], t: 'paging_get 返回 PT 项（空则 NULL）', el: 'mem-pt', c: 'var(--yellow)' },
        { hl: [27], t: 'physical_base = (PT 项地址) << 12', el: null, c: 'var(--green)' },
        { hl: [28, 29], t: '物理址 = physical_base + (虚址 & 0xFFF)', el: 'mem-pa', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        flyBall($('mem-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if (s.el && $(s.el)) { $(s.el).style.background = 'rgba(0,229,255,.15)'; $(s.el).style.borderColor = s.c; $(s.el).classList.add('node-flash'); }
        if ($('mem-status')) $('mem-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'O(1)');
    }, spd(600 + i * 900)));
    State.setTimeout(() => {
        explain('✓ 拿到完整物理地址，可用于调试与跨地址空间拷贝。', 'success');
        if ($('mem-status')) $('mem-status').textContent = '✓ 虚址 → 物理址 翻译完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 900));
};

// ===== M5-07 切换地址空间 paging_switch（src/memory/paging/paging.c）=====
Simulators.pagingSwitch64 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 切换地址空间 paging_switch =====', 'info');
    explain('记录当前 desc，把 PML4 表首地址写入 CR3，切换整个地址空间。', 'info');
    explain('每次任务切换都会调用它，切到目标进程的页表。', 'info');
    viz(`
        <div style="padding:16px">
            <div id="mem-spaces" style="display:flex;gap:10px;justify-content:center;margin-bottom:14px">
                <div id="mem-sp-0" style="flex:1;text-align:center;padding:14px 6px;background:rgba(34,197,94,.18);border:1px solid var(--green);border-radius:8px;font-family:var(--mono);font-size:11px">进程 A<br>PML4_A</div>
                <div id="mem-sp-1" style="flex:1;text-align:center;padding:14px 6px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:11px">进程 B<br>PML4_B</div>
            </div>
            <div id="mem-cr3" style="text-align:center;padding:10px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:12px;margin-bottom:10px">CR3 = PML4_A</div>
            <div id="mem-pipe" class="viz-stage" style="height:34px;margin-bottom:10px"></div>
            <div id="mem-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">当前地址空间：进程 A</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    State.setTimeout(() => {
        explain('① 任务切换：要切到进程 B 的地址空间。', 'info');
        codeHL([2, 3]);
        if ($('mem-status')) $('mem-status').textContent = 'paging_switch(desc_B) 被调用';
    }, spd(600));
    State.setTimeout(() => {
        explain('② current_paging_desc = desc：记录当前页表描述符。', 'info');
        codeHL([4]);
        if ($('mem-status')) $('mem-status').textContent = '记录 current_paging_desc = B';
        setMetrics(1, 1, 'O(1)');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ paging_load_directory(&desc->pml->entries[0])：把 PML4 首址写 CR3。', 'info');
        codeHL([5]);
        flyBall($('mem-pipe'), { dir: 'l2r', label: 'CR3', color: 'var(--purple)', dur: '0.8s' });
        if ($('mem-sp-0')) { $('mem-sp-0').style.background = 'rgba(0,0,0,.3)'; $('mem-sp-0').style.borderColor = 'var(--border)'; }
        if ($('mem-sp-1')) { $('mem-sp-1').style.background = 'rgba(34,197,94,.18)'; $('mem-sp-1').style.borderColor = 'var(--green)'; $('mem-sp-1').classList.add('node-flash'); }
        if ($('mem-cr3')) { $('mem-cr3').textContent = 'CR3 = PML4_B'; $('mem-cr3').style.borderColor = 'var(--green)'; $('mem-cr3').style.color = 'var(--green)'; }
        if ($('mem-status')) $('mem-status').textContent = 'CR3 ← PML4_B，地址空间已切换';
        setMetrics(2, 2, 'O(1)');
    }, spd(2700));
    State.setTimeout(() => {
        explain('✓ CR3 一换，整个虚拟地址空间随之切到进程 B（TLB 随之刷新）。', 'success');
        if ($('mem-status')) $('mem-status').textContent = '✓ 已切换到进程 B 地址空间';
        codeHL();
        State.setRunning(mod, false);
    }, spd(3800));
};

// ===== M5-08 多堆管理 multiheap（src/memory/heap/multiheap.c）=====
Simulators.multiheapAlloc = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 多堆管理 multiheap =====', 'info');
    explain('64 位把分散的物理内存段各封装成一个 heap，串成链表。', 'info');
    explain('分配时沿链表逐堆 heap_malloc，命中即返回（应对内存段不连续）。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">multiheap 链表：逐堆尝试分配</div>
            <div id="mem-heaps" style="display:flex;align-items:center;gap:6px;justify-content:center;margin-bottom:14px"></div>
            <div id="mem-pipe" class="viz-stage" style="height:38px;margin-bottom:10px"></div>
            <div id="mem-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">malloc(8KB) 请求到来…</div>
        </div>`);
    const heaps = [
        { name: 'heap#0', free: '满', ok: false },
        { name: 'heap#1', free: '不足', ok: false },
        { name: 'heap#2', free: '空闲', ok: true }
    ];
    if ($('mem-heaps')) {
        let h = '';
        heaps.forEach((hp, i) => {
            h += `<div id="mem-h-${i}" style="text-align:center;padding:12px 10px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:11px;transition:all .3s">${hp.name}<br><span style="font-size:9px;color:var(--text-muted)">${hp.free}</span></div>`;
            if (i < heaps.length - 1) h += `<span style="color:var(--text-muted)">→</span>`;
        });
        $('mem-heaps').innerHTML = h;
    }
    setMetrics(0, 0, 'O(堆数)');
    State.setTimeout(() => {
        explain('① multiheap_add：每段物理内存 heap_create 后串进链表。', 'info');
        codeHL([2, 8]);
        if ($('mem-status')) $('mem-status').textContent = '3 块 heap 已串成链表';
    }, spd(600));
    State.setTimeout(() => {
        explain('② multiheap_alloc_first_pass：从链表头开始逐堆尝试。', 'info');
        codeHL([12, 16]);
        if ($('mem-status')) $('mem-status').textContent = '从 heap#0 开始尝试 heap_malloc';
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ heap#0/#1 容量不够 → current = current->next 换下一块。', 'info');
        codeHL([18, 21]);
        [0, 1].forEach((i, k) => State.setTimeout(() => {
            const e = $('mem-h-' + i);
            if (e) { e.style.borderColor = 'var(--red)'; e.style.background = 'rgba(239,68,68,.12)'; e.style.opacity = '.5'; }
            flyBall($('mem-pipe'), { dir: 'l2r', label: '✕', color: 'var(--red)', dur: '0.5s' });
        }, spd(k * 500)));
        if ($('mem-status')) $('mem-status').textContent = 'heap#0/#1 失败，继续往后找';
        setMetrics(2, 2, 'O(堆数)');
    }, spd(2700));
    State.setTimeout(() => {
        explain('④ heap#2 有连续空闲块 → heap_malloc 命中，break 返回地址。', 'info');
        codeHL([18, 20]);
        const e = $('mem-h-2');
        if (e) { e.style.borderColor = 'var(--green)'; e.style.background = 'rgba(34,197,94,.18)'; e.classList.add('node-flash'); }
        flyBall($('mem-pipe'), { dir: 'l2r', label: '✓', color: 'var(--green)', dur: '0.6s' });
        if ($('mem-status')) $('mem-status').textContent = '✓ heap#2 分配成功';
        setMetrics(3, 3, 'O(堆数)');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 多堆让内核统一管理分散的大块物理内存（32 位单堆的升级）。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(5000));
};

// ===== M5-09 分页去碎片二次分配（src/memory/heap/multiheap.c）=====
Simulators.multiheapPaging = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 分页去碎片二次分配 =====', 'info');
    explain('首遍分配失败（物理碎片化）时，启用 multiheap_alloc_second_pass。', 'info');
    explain('逐块取物理碎片，用 paging_map 映射到连续虚址，把碎片「拼」成连续内存。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">物理碎片 → 分页拼成连续虚拟内存</div>
            <div style="margin-bottom:6px;font-size:10px;color:var(--text-dim)">物理内存（碎片散落）</div>
            <div id="mem-phys" style="display:flex;gap:4px;margin-bottom:12px"></div>
            <div style="margin-bottom:6px;font-size:10px;color:var(--text-dim)">连续虚拟地址（分页映射后）</div>
            <div id="mem-virt" style="display:flex;gap:4px;margin-bottom:12px"></div>
            <div id="mem-pipe" class="viz-stage" style="height:34px;margin-bottom:10px"></div>
            <div id="mem-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">首遍分配失败…</div>
        </div>`);
    // 物理：散落的 4 个空闲块（位置 1,3,4,6），其余被占
    const phys = [0, 1, 0, 1, 1, 0, 1, 0];
    if ($('mem-phys')) {
        $('mem-phys').innerHTML = phys.map((f, i) =>
            `<div id="mem-ph-${i}" style="flex:1;height:30px;border-radius:4px;border:1px solid ${f ? 'var(--green)' : 'var(--border)'};background:${f ? 'rgba(34,197,94,.12)' : 'rgba(0,0,0,.4)'};display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:9px;color:${f ? 'var(--green)' : 'var(--text-muted)'}">${f ? 'free' : '占'}</div>`).join('');
    }
    if ($('mem-virt')) {
        let h = '';
        for (let i = 0; i < 4; i++) h += `<div id="mem-v-${i}" style="flex:1;height:30px;border-radius:4px;border:1px dashed var(--border);background:rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:9px;color:var(--text-muted)">虚${i}</div>`;
        $('mem-virt').innerHTML = h;
    }
    setMetrics(0, 0, '碎片拼接');
    const freeBlocks = [1, 3, 4, 6];
    State.setTimeout(() => {
        explain('① 物理已碎片化，没有 4 个连续空闲块 → 第一遍失败。', 'info');
        codeHL([1, 4]);
        if ($('mem-status')) $('mem-status').textContent = '物理不连续，启动二次分配';
    }, spd(600));
    State.setTimeout(() => {
        explain('② multiheap_alloc_paging：在分页堆预订一段连续虚址。', 'info');
        codeHL([13, 15]);
        if ($('mem-status')) $('mem-status').textContent = '预订连续虚拟地址段';
        setMetrics(1, 1, '碎片拼接');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 循环：每次 heap_zalloc 取一个物理碎片块。', 'info');
        codeHL([19, 22]);
        if ($('mem-status')) $('mem-status').textContent = '逐块取物理碎片';
        freeBlocks.forEach((p, k) => State.setTimeout(() => {
            const e = $('mem-ph-' + p);
            if (e) { e.style.background = 'rgba(168,85,247,.25)'; e.style.borderColor = 'var(--purple)'; e.textContent = `块${k}`; e.style.color = 'var(--purple)'; }
        }, spd(k * 350)));
    }, spd(2700));
    State.setTimeout(() => {
        explain('④ paging_map 把每个物理碎片映射到连续虚址，拼成连续内存。', 'info');
        codeHL([24, 26]);
        freeBlocks.forEach((p, k) => State.setTimeout(() => {
            flyBall($('mem-pipe'), { dir: 'l2r', label: String(k), color: 'var(--purple)', dur: '0.5s' });
            const v = $('mem-v-' + k);
            if (v) { v.style.background = 'rgba(168,85,247,.22)'; v.style.borderColor = 'var(--purple)'; v.style.borderStyle = 'solid'; v.textContent = `块${k}`; v.style.color = 'var(--purple)'; v.classList.add('node-flash'); }
            setMetrics(2 + k, 2 + k, '碎片拼接');
        }, spd(k * 450)));
        if ($('mem-status')) $('mem-status').textContent = '碎片 → 连续虚址 映射中';
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 物理碎片被分页「拼」成连续虚拟内存，palloc 成功返回。', 'success');
        if ($('mem-status')) $('mem-status').textContent = '✓ 连续虚拟内存分配完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(5600));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
