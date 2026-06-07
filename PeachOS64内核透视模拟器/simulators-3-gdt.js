/**
 * 模拟器实现 —— 模块三 · 64 位 GDT 与段（gdt）
 *
 * 共 8 个知识点，函数名与 data.js 的 KNOWLEDGE_DATA.gdt.topics 的 simulate 字段一一对应：
 *   gdtInLongmode / gdtEntryLayout / longmodeCodeSeg / userSegments
 *   gdtSetC / tssDesc64 / gdtLoadAsm / tssLoadKernel
 *
 * DOM id 一律用 gdt- 前缀避免冲突；所有 DOM 访问加 if($('..')) 防御。
 * codeHL(n) 的 n 对应 codes/code-3-gdt.js 中该知识点 code 字符串的相对行号。
 */

/* ===================== M3-01 长模式下的 GDT（概念课 · code 7 行） ===================== */
Simulators.gdtInLongmode = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 长模式下的 GDT · 分段形存实简 =====', 'info');
    explain('long mode 段基址/限长大多被忽略，但仍需代码/数据段描述符与特权级、L 位标记。', 'info');
    explain('本节为概念讲解，理解 64 位下「内存隔离交给分页、分段只管特权级与 64 位码段」。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="gdt-il-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap" id="gdt-il-cards">
                <div id="gdt-il-c0" style="min-width:150px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;color:var(--text-muted);transition:all .3s">平坦模型：段基址/限长被忽略</div>
                <div id="gdt-il-c1" style="min-width:150px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;color:var(--text-muted);transition:all .3s">仍需选对 64 位代码段</div>
                <div id="gdt-il-c2" style="min-width:150px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;color:var(--text-muted);transition:all .3s">DPL/RPL 决定 Ring0/Ring3</div>
                <div id="gdt-il-c3" style="min-width:150px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;color:var(--text-muted);transition:all .3s">L 位标明 64 位段</div>
            </div>
            <div id="gdt-il-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">理解 64 位分段…</div>
        </div>`);
    setMetrics(0, 0, '平坦模型');
    const steps = [
        { t:'平坦模型：内存隔离交给分页，段基址/限长大多被忽略', hl:2, el:'gdt-il-c0', c:'var(--blue)' },
        { t:'CS 仍要选对 64 位代码段（选择子 0x18）',          hl:3, el:'gdt-il-c1', c:'var(--purple)' },
        { t:'特权级仍由段选择子决定：Ring0 内核 / Ring3 用户', hl:4, el:'gdt-il-c2', c:'var(--yellow)' },
        { t:'64 位代码段靠访问字节 + L 位（标志 0x20）标明',    hl:[5,6], el:'gdt-il-c3', c:'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const box = $(s.el);
        if (box) { box.style.borderColor = s.c; box.style.color = s.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('gdt-il-status')) $('gdt-il-status').textContent = s.t;
        flyBall($('gdt-il-pipe'), { dir:'l2r', label:String(i+1), color:s.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, '平坦模型');
    }, spd(450 + i*850)));
    State.setTimeout(() => {
        explain('✓ 64 位分段「形存实简」：保留代码/数据段与特权级，内存保护改由四级分页负责。', 'success');
        if ($('gdt-il-status')) $('gdt-il-status').textContent = '✓ 长模式 GDT 概念建立';
        codeHL(7);
        State.setRunning(mod, false);
    }, spd(450 + steps.length*850));
};

/* ===================== M3-02 GDT 描述符字节布局（code 14 行） ===================== */
Simulators.gdtEntryLayout = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== GDT 描述符字节布局 · 看懂硬件紧凑结构 =====', 'info');
    explain('源码 src/kernel.asm：gdt 段顺序为 空/32位码/32位数据/64位码/64位数据/用户码/用户数据/TSS×2。', 'info');
    explain('每项 8 字节：段限长 + 基址分散字节 + 访问字节 + 标志位（含 L 长模式位）。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="gdt-el-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div id="gdt-el-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:12px"></div>
            <div id="gdt-el-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐项点亮 GDT…</div>
        </div>`);
    setMetrics(0, 0, '8 表项');
    const rows = [
        { off:'0x00', n:'空描述符（必需）',        hl:4,    c:'var(--text-muted)' },
        { off:'0x08', n:'32 位代码段 (0x9A)',      hl:5,    c:'var(--blue)' },
        { off:'0x10', n:'32 位数据段 (0x92)',      hl:6,    c:'var(--blue)' },
        { off:'0x18', n:'64 位代码段 (0x9A/L=1)',  hl:7,    c:'var(--green)' },
        { off:'0x20', n:'64 位数据段 (0x92)',      hl:8,    c:'var(--green)' },
        { off:'0x28', n:'用户代码段 (0xFA/DPL3)',  hl:9,    c:'var(--purple)' },
        { off:'0x30', n:'用户数据段 (0xF2/DPL3)',  hl:10,   c:'var(--purple)' },
        { off:'0x38', n:'64 位 TSS（双表项）',      hl:[11,12], c:'var(--pink)' }
    ];
    if ($('gdt-el-rows')) {
        $('gdt-el-rows').innerHTML = rows.map((r, i) =>
            `<div id="gdt-el-r${i}" style="display:flex;justify-content:space-between;padding:6px 10px;border:1px solid var(--border);border-radius:5px;background:rgba(0,0,0,.25);color:var(--text-muted);transition:all .3s"><span>${r.off}</span><span>${r.n}</span></div>`
        ).join('');
    }
    rows.forEach((r, i) => State.setTimeout(() => {
        explain(`${i+1}. [${r.off}] ${r.n}`, 'info');
        codeHL(r.hl);
        const box = $('gdt-el-r' + i);
        if (box) { box.style.borderColor = r.c; box.style.color = r.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('gdt-el-status')) $('gdt-el-status').textContent = `[${r.off}] ${r.n}`;
        flyBall($('gdt-el-pipe'), { dir:'l2r', label:String(i+1), color:r.c, dur:'0.6s', top:'50%' });
        setMetrics(i+1, (i+1)*8, '8 表项');
    }, spd(400 + i*720)));
    State.setTimeout(() => {
        explain('✓ 8 个表项各 8 字节，访问字节区分代码/数据与特权级，标志字节的 L 位标明 64 位段。', 'success');
        if ($('gdt-el-status')) $('gdt-el-status').textContent = '✓ GDT 字节布局理解完成';
        codeHL(14);
        State.setRunning(mod, false);
    }, spd(400 + rows.length*720));
};

/* ===================== M3-03 64 位代码段描述符（code 7 行） ===================== */
Simulators.longmodeCodeSeg = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 64 位代码段描述符 · 关键在 L 位 =====', 'info');
    explain('源码 src/kernel.asm：访问字节 0x9A(可执行可读)、标志字节 0x20 置 L 位标明长模式。', 'info');
    explain('选择子 0x18 即指向它，0x20 的 L 位是「这是 64 位段」的唯一标记。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="gdt-cs-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div id="gdt-cs-bytes" style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;font-family:var(--mono);font-size:12px"></div>
            <div id="gdt-cs-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐字段点亮 64 位代码段…</div>
        </div>`);
    setMetrics(0, 0, '8 字节');
    const bytes = [
        { lbl:'限长低', v:'00 00', hl:2, c:'var(--text-muted)' },
        { lbl:'基址低', v:'00 00', hl:3, c:'var(--text-muted)' },
        { lbl:'基址中', v:'00',    hl:4, c:'var(--text-muted)' },
        { lbl:'访问字节', v:'9A',  hl:5, c:'var(--blue)' },
        { lbl:'标志(L位)', v:'20', hl:6, c:'var(--green)' },
        { lbl:'基址高', v:'00',    hl:7, c:'var(--text-muted)' }
    ];
    if ($('gdt-cs-bytes')) {
        $('gdt-cs-bytes').innerHTML = bytes.map((b, i) =>
            `<div id="gdt-cs-b${i}" style="min-width:78px;text-align:center;border:1px solid var(--border);border-radius:6px;padding:8px 6px;color:var(--text-muted);transition:all .3s"><div style="font-size:10px;color:var(--text-muted)">${b.lbl}</div><div style="font-size:14px;margin-top:3px">${b.v}</div></div>`
        ).join('');
    }
    bytes.forEach((b, i) => State.setTimeout(() => {
        explain(`${i+1}. ${b.lbl} = ${b.v}`, 'info');
        codeHL(b.hl);
        const box = $('gdt-cs-b' + i);
        if (box) { box.style.borderColor = b.c; box.style.color = b.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('gdt-cs-status')) $('gdt-cs-status').textContent = `${b.lbl} = ${b.v}`;
        flyBall($('gdt-cs-pipe'), { dir:'l2r', label:String(i+1), color:b.c, dur:'0.6s', top:'50%' });
        setMetrics(i+1, i+1, '8 字节');
    }, spd(450 + i*820)));
    State.setTimeout(() => {
        explain('✓ 访问字节 0x9A + 标志 0x20(L=1) 构成 64 位代码段，选择子 0x18 指向它，CS 切换的目标。', 'success');
        if ($('gdt-cs-status')) $('gdt-cs-status').textContent = '✓ 64 位代码段描述符完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(450 + bytes.length*820));
};

/* ===================== M3-04 用户态代码/数据段（code 15 行） ===================== */
Simulators.userSegments = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 用户态代码/数据段 · 为 Ring3 铺段 =====', 'info');
    explain('源码 src/kernel.asm：用户段访问字节 0xFA/0xF2 含 DPL=3，供用户进程使用。', 'info');
    explain('选择子 0x2B/0x33（低 2 位 RPL=3），是 iretq 降权到 Ring3 时压入的 cs/ss。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="gdt-us-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">
                <div id="gdt-us-code" style="flex:1;max-width:230px;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;color:var(--text-muted);transition:all .3s">
                    <div style="font-family:var(--mono);font-weight:bold">用户代码段</div>
                    <div style="font-size:11px;margin-top:6px">访问字节 <span id="gdt-us-cv" style="color:var(--text-muted)">0xFA</span></div>
                    <div style="font-size:11px">选择子 <span id="gdt-us-csel" style="color:var(--text-muted)">0x2B</span></div>
                </div>
                <div id="gdt-us-data" style="flex:1;max-width:230px;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;color:var(--text-muted);transition:all .3s">
                    <div style="font-family:var(--mono);font-weight:bold">用户数据段</div>
                    <div style="font-size:11px;margin-top:6px">访问字节 <span id="gdt-us-dv" style="color:var(--text-muted)">0xF2</span></div>
                    <div style="font-size:11px">选择子 <span id="gdt-us-dsel" style="color:var(--text-muted)">0x33</span></div>
                </div>
            </div>
            <div id="gdt-us-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">铺设用户态段…</div>
        </div>`);
    setMetrics(0, 0, 'Ring3 段');
    const steps = [
        { t:'用户代码段访问字节 0xFA：代码段 + 可读 + Present + DPL=3', hl:[1,5], fx:() => { if ($('gdt-us-code')) { $('gdt-us-code').style.borderColor='var(--blue)'; } if ($('gdt-us-cv')) $('gdt-us-cv').style.color='var(--blue)'; } },
        { t:'用户代码段标志 0x20：仍含 Long Mode 位',                 hl:6,     fx:() => { if ($('gdt-us-csel')) { $('gdt-us-csel').textContent='0x2B (RPL=3)'; $('gdt-us-csel').style.color='var(--blue)'; } } },
        { t:'用户数据段访问字节 0xF2：数据段 + 读写 + Present + DPL=3', hl:[9,13], fx:() => { if ($('gdt-us-data')) { $('gdt-us-data').style.borderColor='var(--purple)'; } if ($('gdt-us-dv')) $('gdt-us-dv').style.color='var(--purple)'; } },
        { t:'选择子低 2 位 RPL=3：0x2B / 0x33，iretq 降权时压入',      hl:14,    fx:() => { if ($('gdt-us-dsel')) { $('gdt-us-dsel').textContent='0x33 (RPL=3)'; $('gdt-us-dsel').style.color='var(--purple)'; } } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.fx();
        if ($('gdt-us-status')) $('gdt-us-status').textContent = s.t;
        flyBall($('gdt-us-pipe'), { dir:'l2r', label:String(i+1), color:'var(--purple)', dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, 'Ring3 段');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ 用户码段(0xFA/0x2B)与数据段(0xF2/0x33) DPL=3 就位，iretq 据此降权到 Ring3 跑用户进程。', 'success');
        if ($('gdt-us-status')) $('gdt-us-status').textContent = '✓ 用户态段铺设完成';
        codeHL(15);
        State.setRunning(mod, false);
    }, spd(500 + steps.length*900));
};

/* ===================== M3-05 用 C 设置 GDT 项 gdt_set（code 15 行） ===================== */
Simulators.gdtSetC = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 用 C 设置 GDT 项 gdt_set · 可维护地填充 =====', 'info');
    explain('源码 src/gdt/gdt.c：gdt_set 把 32 位基址拆成 base_first/base/base_24_31 三段写入。', 'info');
    explain('先校验地址在 32 位范围内，再连同限长、访问字节、标志填进硬件要求的字节槽。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="gdt-sc-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div style="text-align:center;font-family:var(--mono);font-size:12px;margin-bottom:12px">
                32 位基址 <span id="gdt-sc-base" style="color:var(--blue)">0x00B8_F000</span> 拆分写入：
            </div>
            <div id="gdt-sc-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:12px"></div>
            <div id="gdt-sc-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">拆分基址填入字节槽…</div>
        </div>`);
    setMetrics(0, 0, 'gdt_set');
    const rows = [
        { n:'校验 address ≤ 0xFFFFFFFF（必须 32 位内）', hl:[4,5], c:'var(--yellow)' },
        { n:'base_first = base & 0xFFFF（基址 0-15 位）', hl:8, c:'var(--blue)' },
        { n:'base = (base>>16) & 0xFF（基址 16-23 位）',  hl:9, c:'var(--purple)' },
        { n:'base_24_31_bits = (base>>24) & 0xFF',       hl:10, c:'var(--pink)' },
        { n:'segment/access/high_flags 写限长与属性',     hl:[12,14], c:'var(--green)' }
    ];
    if ($('gdt-sc-rows')) {
        $('gdt-sc-rows').innerHTML = rows.map((r, i) =>
            `<div id="gdt-sc-r${i}" style="padding:6px 10px;border:1px solid var(--border);border-radius:5px;background:rgba(0,0,0,.25);color:var(--text-muted);transition:all .3s">${i+1}. ${r.n}</div>`
        ).join('');
    }
    rows.forEach((r, i) => State.setTimeout(() => {
        explain(`${i+1}. ${r.n}`, 'info');
        codeHL(r.hl);
        const box = $('gdt-sc-r' + i);
        if (box) { box.style.borderColor = r.c; box.style.color = r.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('gdt-sc-status')) $('gdt-sc-status').textContent = r.n;
        flyBall($('gdt-sc-pipe'), { dir:'l2r', label:String(i+1), color:r.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, 'gdt_set');
    }, spd(450 + i*850)));
    State.setTimeout(() => {
        explain('✓ gdt_set 把基址按 0-15/16-23/24-31 位分散填入描述符，并写好限长/访问/标志，结构合规。', 'success');
        if ($('gdt-sc-status')) $('gdt-sc-status').textContent = '✓ gdt_set 填充完成';
        codeHL(15);
        State.setRunning(mod, false);
    }, spd(450 + rows.length*850));
};

/* ===================== M3-06 64 位 TSS 描述符（双表项）（code 16 行） ===================== */
Simulators.tssDesc64 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 64 位 TSS 描述符 · 双表项 16 字节 =====', 'info');
    explain('源码 src/gdt/gdt.c：gdt_set_tss 把 64 位 TSS 基址拆成 base0/1/2/3 填入两连续表项。', 'info');
    explain('类型 type=0x89 标明可用 64 位 TSS，是 64 位下 ltr 加载 TSS 的前提。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="gdt-td-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;font-family:var(--mono);font-size:11px" id="gdt-td-base"></div>
            <div id="gdt-td-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:12px;margin-top:12px"></div>
            <div id="gdt-td-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">拆 64 位基址填双表项…</div>
        </div>`);
    setMetrics(0, 0, '16 字节');
    const baseParts = ['base0\n0-15', 'base1\n16-23', 'base2\n24-31', 'base3\n32-63'];
    if ($('gdt-td-base')) {
        $('gdt-td-base').innerHTML = baseParts.map((b, i) =>
            `<div id="gdt-td-bp${i}" style="min-width:74px;text-align:center;border:1px solid var(--border);border-radius:6px;padding:8px 6px;color:var(--text-muted);white-space:pre-line;transition:all .3s">${b}</div>`
        ).join('');
    }
    const rows = [
        { n:'memset 清零 16 字节（占两个表项）',          hl:4,  bp:-1, c:'var(--text-muted)' },
        { n:'limit0 / limit1_flags 写段限长',            hl:[5,6], bp:-1, c:'var(--yellow)' },
        { n:'base0 = base & 0xFFFF（基址 0-15）',         hl:9,  bp:0,  c:'var(--blue)' },
        { n:'base1 = (base>>16)&0xFF（16-23）',           hl:10, bp:1,  c:'var(--purple)' },
        { n:'base2 = (base>>24)&0xFF（24-31）',           hl:11, bp:2,  c:'var(--pink)' },
        { n:'base3 = (base>>32)（32-63，64 位扩展）',      hl:12, bp:3,  c:'var(--green)' },
        { n:'type=0x89 标明可用 64 位 TSS',               hl:14, bp:-1, c:'var(--red)' }
    ];
    if ($('gdt-td-rows')) {
        $('gdt-td-rows').innerHTML = rows.map((r, i) =>
            `<div id="gdt-td-r${i}" style="padding:6px 10px;border:1px solid var(--border);border-radius:5px;background:rgba(0,0,0,.25);color:var(--text-muted);transition:all .3s">${i+1}. ${r.n}</div>`
        ).join('');
    }
    rows.forEach((r, i) => State.setTimeout(() => {
        explain(`${i+1}. ${r.n}`, 'info');
        codeHL(r.hl);
        const box = $('gdt-td-r' + i);
        if (box) { box.style.borderColor = r.c; box.style.color = r.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if (r.bp >= 0) { const bp = $('gdt-td-bp' + r.bp); if (bp) { bp.style.borderColor = r.c; bp.style.color = r.c; bp.style.background = 'rgba(255,255,255,.05)'; } }
        if ($('gdt-td-status')) $('gdt-td-status').textContent = r.n;
        flyBall($('gdt-td-pipe'), { dir:'l2r', label:String(i+1), color:r.c, dur:'0.6s', top:'50%' });
        setMetrics(i+1, i+1, '16 字节');
    }, spd(420 + i*780)));
    State.setTimeout(() => {
        explain('✓ 64 位 TSS 基址被拆成 base0~base3 填入两连续表项，type=0x89，占 16 字节，可被 ltr 加载。', 'success');
        if ($('gdt-td-status')) $('gdt-td-status').textContent = '✓ 64 位 TSS 描述符完成';
        codeHL(16);
        State.setRunning(mod, false);
    }, spd(420 + rows.length*780));
};

/* ===================== M3-07 gdt_load 加载 GDTR（code 12 行） ===================== */
Simulators.gdtLoadAsm = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== gdt_load 加载 GDTR · 让 CPU 认得新 GDT =====', 'info');
    explain('源码 src/gdt/gdt.asm：把 GDT 大小与基址填入 gdt_descriptor，再用 lgdt 装载到 GDTR。', 'info');
    explain('装载后 CPU 后续按这张表解释所有段选择子。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="gdt-la-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div style="display:flex;gap:10px;justify-content:center;align-items:center;font-family:var(--mono);font-size:12px">
                <div id="gdt-la-desc" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;color:var(--text-muted);transition:all .3s">gdt_descriptor<br><span id="gdt-la-dv" style="font-size:10px">size:? addr:?</span></div>
                <span id="gdt-la-arrow" style="color:var(--text-muted)">— lgdt →</span>
                <div id="gdt-la-reg" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;color:var(--text-muted);transition:all .3s">GDTR<br><span id="gdt-la-rv" style="font-size:10px">未装载</span></div>
            </div>
            <div id="gdt-la-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备装载 GDTR…</div>
        </div>`);
    setMetrics(0, 0, 'lgdt');
    const steps = [
        { t:'取参数：GDT 起始地址，写入描述符基址字段', hl:[2,3], fx:() => { if ($('gdt-la-dv')) { $('gdt-la-dv').textContent='size:? addr:✓'; } if ($('gdt-la-desc')) $('gdt-la-desc').style.borderColor='var(--blue)'; } },
        { t:'取参数：GDT 大小，写入描述符界限字段',     hl:[4,5], fx:() => { if ($('gdt-la-dv')) { $('gdt-la-dv').textContent='size:✓ addr:✓'; $('gdt-la-dv').style.color='var(--green)'; } } },
        { t:'lgdt [gdt_descriptor]：装载到 GDTR 寄存器', hl:6,    fx:() => { if ($('gdt-la-arrow')) $('gdt-la-arrow').style.color='var(--green)'; if ($('gdt-la-reg')) { $('gdt-la-reg').style.borderColor='var(--green)'; $('gdt-la-reg').style.color='var(--green)'; } if ($('gdt-la-rv')) $('gdt-la-rv').textContent='✓ 已装载'; } },
        { t:'gdt_descriptor 数据结构：dw 界限 + dd 基址', hl:[10,12], fx:() => { if ($('gdt-la-desc')) $('gdt-la-desc').style.background='rgba(0,229,255,.06)'; } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.fx();
        if ($('gdt-la-status')) $('gdt-la-status').textContent = s.t;
        flyBall($('gdt-la-pipe'), { dir:'l2r', label:String(i+1), color:'var(--green)', dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, 'lgdt');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ 大小与基址填入 gdt_descriptor 后 lgdt 装载到 GDTR，CPU 自此按这张 GDT 解释段选择子。', 'success');
        if ($('gdt-la-status')) $('gdt-la-status').textContent = '✓ GDTR 装载完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length*900));
};

/* ===================== M3-08 内核装载 TSS（code 11 行） ===================== */
Simulators.tssLoadKernel = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 内核装载 TSS · Ring3→Ring0 取内核栈 =====', 'info');
    explain('源码 src/kernel.c：kernel_main 里设 tss.rsp0=内核栈顶，gdt_set_tss 写描述符，ltr 加载。', 'info');
    explain('中断从用户态进内核时，CPU 据 TSS 的 rsp0 切到内核栈。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="gdt-tl-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div id="gdt-tl-steps" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:12px"></div>
            <div id="gdt-tl-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">装载内核 TSS…</div>
        </div>`);
    setMetrics(0, 0, 'TSS');
    const steps = [
        { t:'memset 清零 tss 结构',                          hl:[1,2], c:'var(--blue)' },
        { t:'tss.rsp0 = 内核栈顶（Ring0 栈）',               hl:3,     c:'var(--purple)' },
        { t:'tss.iopb_offset = sizeof(tss)：无 I/O 位图',    hl:4,     c:'var(--yellow)' },
        { t:'gdt_set_tss 填第 7 个 GDT 项（双表项）',        hl:[6,8], c:'var(--pink)' },
        { t:'tss_load(0x38)：ltr 加载 TSS 选择子',           hl:11,    c:'var(--green)' }
    ];
    if ($('gdt-tl-steps')) {
        $('gdt-tl-steps').innerHTML = steps.map((s, i) =>
            `<div id="gdt-tl-s${i}" style="padding:6px 10px;border:1px solid var(--border);border-radius:5px;background:rgba(0,0,0,.25);color:var(--text-muted);transition:all .3s">${i+1}. ${s.t}</div>`
        ).join('');
    }
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const box = $('gdt-tl-s' + i);
        if (box) { box.style.borderColor = s.c; box.style.color = s.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('gdt-tl-status')) $('gdt-tl-status').textContent = s.t;
        flyBall($('gdt-tl-pipe'), { dir:'l2r', label:String(i+1), color:s.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, 'TSS');
    }, spd(450 + i*850)));
    State.setTimeout(() => {
        explain('✓ tss.rsp0 设为内核栈、描述符写入 GDT 第 7 项、ltr(0x38) 装载，中断进内核时即可切到内核栈。', 'success');
        if ($('gdt-tl-status')) $('gdt-tl-status').textContent = '✓ 内核 TSS 装载完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(450 + steps.length*850));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
