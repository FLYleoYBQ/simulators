/**
 * 模拟器实现 —— 模块一 · 引导与 long mode 之路（boot）
 *
 * 共 9 个知识点，函数名与 data.js 的 KNOWLEDGE_DATA.boot.topics 的 simulate 字段一一对应：
 *   courseIntro64 / biosBoot64 / realModeStart / enableA20Boot / e820Probe
 *   gdtSetupBoot / switchPmode64 / ataLoadKernel / bootSignature
 *
 * 框架 API（utils.js / simulators-common.js 已全局提供）：
 *   const { $, explain, State, flyBall } = Utils;
 *   viz(html) / setMetrics(steps,ops,complexity) / codeHL(n|[a,b]) / spd(ms)
 *   State.setTimeout(fn,ms) / State.setRunning(mod,false)
 * DOM id 一律用 bt- 前缀避免冲突；所有 DOM 访问加 if($('..')) 防御。
 * codeHL(n) 的 n 对应 codes/code-1-boot.js 中该知识点 code 字符串的相对行号。
 */

/* ===================== M1-01 课程导览（概念课 · code 8 行） ===================== */
Simulators.courseIntro64 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 课程导览 · 64 位内核全景认知地图 =====', 'info');
    explain('从零手写 64 位多任务内核：实模式 → 保护模式 → long mode → 四级分页 → 图形 → GPT → 文件系统 → 任务/用户态。', 'info');
    explain('本节为概念讲解，下面把整门课的主线一段段点亮。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="bt-ci-pipe" class="viz-stage" style="height:40px;margin-bottom:14px"></div>
            <div id="bt-ci-row" style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"></div>
            <div id="bt-ci-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">建立 64 位认知地图…</div>
        </div>`);
    setMetrics(0, 0, '8 大模块');
    const phases = [
        { k:'引导',      t:'引导 · BIOS 把第 0 扇区读到 0x7C00',         c:'var(--blue)',   hl:3 },
        { k:'保护模式',  t:'保护模式 · 开 A20、E820、lgdt + CR0.PE',     c:'var(--purple)', hl:[4,6] },
        { k:'long mode', t:'long mode · 四级页表 + CR0.PG 进 64 位',     c:'var(--green)',  hl:7 },
        { k:'图形/GPT',  t:'图形 framebuffer + GPT 多分区',             c:'var(--yellow)', hl:7 },
        { k:'文件系统',  t:'文件系统 · VFS + FAT16',                    c:'var(--pink)',   hl:8 },
        { k:'任务/用户', t:'任务/用户态 · 降权到 Ring3 跑进程',          c:'var(--red)',    hl:8 }
    ];
    if ($('bt-ci-row')) {
        $('bt-ci-row').innerHTML = phases.map((p, i) =>
            `<div id="bt-ci-${i}" style="min-width:82px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px 6px;font-size:11px;color:var(--text-muted);transition:all .3s">${p.k}</div>`
        ).join('<span style="align-self:center;color:var(--text-muted)">→</span>');
    }
    phases.forEach((p, i) => State.setTimeout(() => {
        explain(`${i+1}. ${p.t}`, 'info');
        codeHL(p.hl);
        const box = $('bt-ci-' + i);
        if (box) { box.style.borderColor = p.c; box.style.color = p.c; box.style.background = 'rgba(255,255,255,.04)'; }
        if ($('bt-ci-status')) $('bt-ci-status').textContent = p.t;
        flyBall($('bt-ci-pipe'), { dir:'l2r', label:String(i+1), color:p.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, undefined, '8 大模块');
    }, spd(450 + i*820)));
    State.setTimeout(() => {
        explain('✓ 后面每一块代码都挂在这条主线上，先记住地图再钻细节。', 'success');
        if ($('bt-ci-status')) $('bt-ci-status').textContent = '✓ 64 位认知地图建立完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(450 + phases.length*820));
};

/* ===================== M1-02 BIOS 引导与 0x7C00（概念课 · code 6 行） ===================== */
Simulators.biosBoot64 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== BIOS 引导与 0x7C00 · 引导扇区从何而来 =====', 'info');
    explain('上电 → BIOS 自检 → 读磁盘第 0 扇区(512B)到 0x7C00 → 校验 0xAA55 → 跳转执行。', 'info');
    explain('本节为概念讲解，理解它才看得懂 boot.asm 为何 ORG 0x7C00、结尾为何 dw 0xAA55。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="bt-bp-pipe" class="viz-stage" style="height:40px;margin-bottom:14px"></div>
            <div id="bt-bp-row" style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap"></div>
            <div id="bt-bp-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">等待上电…</div>
        </div>`);
    setMetrics(0, 0, 'BIOS 引导');
    const steps = [
        { k:'上电',        hl:2, c:'var(--blue)' },
        { k:'POST 自检',   hl:3, c:'var(--purple)' },
        { k:'读扇区512B',  hl:4, c:'var(--yellow)' },
        { k:'载入0x7C00',  hl:4, c:'var(--green)' },
        { k:'校验0xAA55',  hl:5, c:'var(--pink)' },
        { k:'jmp 0x7C00',  hl:6, c:'var(--red)' }
    ];
    if ($('bt-bp-row')) {
        $('bt-bp-row').innerHTML = steps.map((s, i) =>
            `<div id="bt-bp-${i}" style="min-width:80px;text-align:center;border:1px solid var(--border);border-radius:7px;padding:9px 5px;font-size:11px;color:var(--text-muted);transition:all .3s">${s.k}</div>`
        ).join('<span style="align-self:center;color:var(--text-muted)">▸</span>');
    }
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.k}`, 'info');
        codeHL(s.hl);
        const box = $('bt-bp-' + i);
        if (box) { box.style.borderColor = s.c; box.style.color = s.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('bt-bp-status')) $('bt-bp-status').textContent = s.k;
        flyBall($('bt-bp-pipe'), { dir:'l2r', label:String(i+1), color:s.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, 'BIOS 引导');
    }, spd(450 + i*820)));
    State.setTimeout(() => {
        explain('✓ BIOS 把 512 字节引导扇区交到 0x7C00，控制权正式移交我们的代码。', 'success');
        if ($('bt-bp-status')) $('bt-bp-status').textContent = '✓ 控制权移交 0x7C00';
        codeHL();
        State.setRunning(mod, false);
    }, spd(450 + steps.length*820));
};

/* ===================== M1-03 实模式入口与段初始化（code 16 行） ===================== */
Simulators.realModeStart = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实模式入口与段初始化 · 干净的执行环境 =====', 'info');
    explain('源码 src/boot/boot.asm：远跳 0:step2 规整 CS，cli 关中断，清零 DS/ES/SS/FS。', 'info');
    explain('这是引导程序的第一段代码，是后续一切操作的起点。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="bt-rs-pipe" class="viz-stage" style="height:36px;margin-bottom:14px"></div>
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap" id="bt-rs-regs">
                <div id="bt-rs-jmp" style="min-width:110px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;color:var(--text-muted);transition:all .3s">jmp 0:step2</div>
                <div id="bt-rs-cli" style="min-width:110px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;color:var(--text-muted);transition:all .3s">cli 关中断</div>
                <div id="bt-rs-seg" style="min-width:110px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;color:var(--text-muted);transition:all .3s">DS/ES/SS/FS = 0</div>
                <div id="bt-rs-a20" style="min-width:110px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;color:var(--text-muted);transition:all .3s">开 A20 地址线</div>
            </div>
            <div id="bt-rs-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备实模式环境…</div>
        </div>`);
    setMetrics(0, 0, '实模式环境');
    const steps = [
        { t:'jmp 0:step2 远跳规范化 CS:IP',  hl:2,      el:'bt-rs-jmp', c:'var(--blue)' },
        { t:'cli：关中断，准备改段寄存器',    hl:5,      el:'bt-rs-cli', c:'var(--purple)' },
        { t:'清零 DS/ES/SS/FS 段寄存器',      hl:[6,11], el:'bt-rs-seg', c:'var(--yellow)' },
        { t:'in/or/out 0x92：顺手打开 A20',   hl:[13,16], el:'bt-rs-a20', c:'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.el && $(s.el)) { $(s.el).style.borderColor = s.c; $(s.el).style.color = s.c; $(s.el).style.background = 'rgba(255,255,255,.05)'; }
        if ($('bt-rs-status')) $('bt-rs-status').textContent = s.t;
        flyBall($('bt-rs-pipe'), { dir:'l2r', label:String(i+1), color:s.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, '实模式环境');
    }, spd(450 + i*850)));
    State.setTimeout(() => {
        explain('✓ CS 规范化、段寄存器清零、A20 打开，实模式执行环境干净稳定。', 'success');
        if ($('bt-rs-status')) $('bt-rs-status').textContent = '✓ 实模式环境就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(450 + steps.length*850));
};

/* ===================== M1-04 启用 A20 地址线（code 4 行） ===================== */
Simulators.enableA20Boot = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 启用 A20 地址线 · 解锁 1MB 以上内存 =====', 'info');
    explain('源码 src/boot/boot.asm：读端口 0x92、置第 1 位、写回，打开 A20。', 'info');
    explain('不打开 A20，地址会在 1MB 处回绕；long mode 要寻址海量内存必须先解锁。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="bt-a20-pipe" class="viz-stage" style="height:36px;margin-bottom:14px"></div>
            <div style="display:flex;gap:14px;justify-content:center;align-items:center;font-family:var(--mono);font-size:13px">
                <div id="bt-a20-port" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 14px;color:var(--text-muted);transition:all .3s">端口 0x92<br><span id="bt-a20-bits" style="color:var(--text-muted)">xxxx xx0x</span></div>
                <span id="bt-a20-arrow" style="color:var(--text-muted)">→</span>
                <div id="bt-a20-line" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 14px;color:var(--text-muted);transition:all .3s">A20 地址线<br><span id="bt-a20-state">关闭（1MB 回绕）</span></div>
            </div>
            <div id="bt-a20-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备打开 A20…</div>
        </div>`);
    setMetrics(0, 0, 'A20');
    const steps = [
        { t:'in al, 0x92：读系统控制端口当前值', hl:2, fx:() => { if ($('bt-a20-port')) { $('bt-a20-port').style.borderColor='var(--blue)'; $('bt-a20-port').style.color='var(--blue)'; } } },
        { t:'or al, 2：把第 1 位（A20 使能位）置 1', hl:3, fx:() => { if ($('bt-a20-bits')) { $('bt-a20-bits').textContent='xxxx xx1x'; $('bt-a20-bits').style.color='var(--yellow)'; } } },
        { t:'out 0x92, al：写回端口，A20 打开', hl:4, fx:() => { if ($('bt-a20-arrow')) $('bt-a20-arrow').style.color='var(--green)'; if ($('bt-a20-line')) { $('bt-a20-line').style.borderColor='var(--green)'; $('bt-a20-line').style.color='var(--green)'; } if ($('bt-a20-state')) $('bt-a20-state').textContent='开启（线性寻址）'; } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.fx();
        if ($('bt-a20-status')) $('bt-a20-status').textContent = s.t;
        flyBall($('bt-a20-pipe'), { dir:'l2r', label:String(i+1), color:'var(--green)', dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, 'A20');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ A20 已打开，1MB 地址回绕被解除，CPU 可线性访问全部物理内存。', 'success');
        if ($('bt-a20-status')) $('bt-a20-status').textContent = '✓ A20 地址线已开启';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length*900));
};

/* ===================== M1-05 E820 内存探测（code 24 行） ===================== */
Simulators.e820Probe = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== E820 内存探测 · 64 位内核获知物理内存布局 =====', 'info');
    explain('源码 src/boot/boot.asm：用 int 0x15/EAX=0xE820 逐条读内存映射(base/length/type)，记录总条数。', 'info');
    explain('这是 64 位版独有的关键步骤，后面四级分页据此映射真实内存。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="bt-e8-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div id="bt-e8-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:12px"></div>
            <div style="margin-top:10px;text-align:center;font-size:12px">已探测条数：<span id="bt-e8-cnt" style="color:var(--green);font-family:var(--mono)">0</span></div>
            <div id="bt-e8-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">int 0x15 探测中…</div>
        </div>`);
    setMetrics(0, 0, 'E820');
    const entries = [
        { a:'0x00000000', l:'640 KB',   t:'1 可用',  c:'var(--green)',      hl:[6,7] },
        { a:'0x000A0000', l:'384 KB',   t:'2 保留',  c:'var(--text-muted)', hl:[9,10] },
        { a:'0x00100000', l:'127 MB',   t:'1 可用',  c:'var(--green)',      hl:[12,13] },
        { a:'0x07FF0000', l:'64 KB',    t:'2 保留',  c:'var(--text-muted)', hl:[15,18] },
        { a:'0xFFFC0000', l:'256 KB',   t:'2 保留',  c:'var(--text-muted)', hl:[19,23] }
    ];
    if ($('bt-e8-rows')) {
        $('bt-e8-rows').innerHTML = entries.map((e, i) =>
            `<div id="bt-e8-r${i}" style="display:flex;justify-content:space-between;padding:6px 10px;border:1px solid var(--border);border-radius:5px;background:rgba(0,0,0,.25);color:var(--text-muted);transition:all .3s"><span>base ${e.a}</span><span>len ${e.l}</span><span>type ${e.t}</span></div>`
        ).join('');
    }
    entries.forEach((e, i) => State.setTimeout(() => {
        explain(`${i+1}. 读到一条：base ${e.a}, len ${e.l}, type ${e.t}`, 'info');
        codeHL(e.hl);
        const box = $('bt-e8-r' + i);
        if (box) { box.style.borderColor = e.c; box.style.color = e.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('bt-e8-cnt')) $('bt-e8-cnt').textContent = String(i + 1);
        if ($('bt-e8-status')) $('bt-e8-status').textContent = `条目 ${i+1}：type ${e.t}`;
        flyBall($('bt-e8-pipe'), { dir:'l2r', label:String(i+1), color:e.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, 'E820');
    }, spd(450 + i*820)));
    State.setTimeout(() => {
        explain('✓ E820 映射探测完毕，total_memory_map_entries 记录了条数，供 long mode 四级分页使用。', 'success');
        if ($('bt-e8-status')) $('bt-e8-status').textContent = '✓ E820 内存映射就绪';
        codeHL(24);
        State.setRunning(mod, false);
    }, spd(450 + entries.length*820));
};

/* ===================== M1-06 引导期 GDT 与段描述符（code 28 行） ===================== */
Simulators.gdtSetupBoot = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 引导期 GDT 与段描述符 · 保护模式寻址前提 =====', 'info');
    explain('源码 src/boot/boot.asm：内联铺一张最小 GDT：空段 + 32 位代码段(0x9A) + 数据段(0x92)。', 'info');
    explain('lgdt 的加载目标就是这张表，是切保护模式前必须备好的内存结构。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="bt-gd-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div id="bt-gd-rows" style="display:flex;flex-direction:column;gap:6px;font-family:var(--mono);font-size:12px"></div>
            <div id="bt-gd-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">铺设引导期 GDT…</div>
        </div>`);
    setMetrics(0, 0, '3 项 GDT');
    const rows = [
        { n:'gdt_null（offset 0x00）空描述符',          d:'必需的占位项，全 0',          hl:[2,5],   c:'var(--text-muted)' },
        { n:'gdt_code（offset 0x08）32 位代码段',        d:'访问字节 0x9A，CS 指向它',    hl:[8,14],  c:'var(--blue)' },
        { n:'gdt_data（offset 0x10）32 位数据段',        d:'访问字节 0x92，DS/SS 等用',   hl:[17,23], c:'var(--purple)' },
        { n:'gdt_descriptor：界限(大小-1) + 基址',       d:'lgdt 的加载目标',             hl:[27,29], c:'var(--green)' }
    ];
    if ($('bt-gd-rows')) {
        $('bt-gd-rows').innerHTML = rows.map((r, i) =>
            `<div id="bt-gd-r${i}" style="padding:8px 10px;border:1px solid var(--border);border-radius:6px;background:rgba(0,0,0,.25);color:var(--text-muted);transition:all .3s"><div class="bt-gd-title">${r.n}</div><div style="font-size:10px;color:var(--text-muted);margin-top:3px">${r.d}</div></div>`
        ).join('');
    }
    rows.forEach((r, i) => State.setTimeout(() => {
        explain(`${i+1}. ${r.n} —— ${r.d}`, 'info');
        codeHL(r.hl);
        const box = $('bt-gd-r' + i);
        if (box) {
            box.style.borderColor = r.c;
            box.style.background = 'rgba(255,255,255,.05)';
            const title = box.querySelector('.bt-gd-title');
            if (title) title.style.color = r.c;
        }
        if ($('bt-gd-status')) $('bt-gd-status').textContent = r.n;
        flyBall($('bt-gd-pipe'), { dir:'l2r', label:String(i+1), color:r.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, '3 项 GDT');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ 最小 GDT 就位：空段/代码段/数据段 + 描述符，lgdt 可据此把 CPU 推进保护模式。', 'success');
        if ($('bt-gd-status')) $('bt-gd-status').textContent = '✓ 引导期 GDT 完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + rows.length*900));
};

/* ===================== M1-07 切换到 32 位保护模式（code 7 行） ===================== */
Simulators.switchPmode64 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 切换到 32 位保护模式 · 模式切换三步曲 =====', 'info');
    explain('源码 src/boot/boot.asm：lgdt 装表 → 置 CR0.PE → 远跳 CODE_SEG:load32 刷新流水线。', 'info');
    explain('64 位也要先经过 32 位保护模式作跳板，这是切换的第一步。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="bt-sp-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div style="display:flex;gap:10px;justify-content:center;align-items:center;font-size:12px">
                <div id="bt-sp-mode" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 16px;transition:all .3s">当前模式<br><span id="bt-sp-modev" style="color:var(--blue);font-family:var(--mono)">实模式 16 位</span></div>
                <span id="bt-sp-arrow" style="color:var(--text-muted);font-family:var(--mono)">→</span>
                <div id="bt-sp-cr0" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 16px;transition:all .3s">CR0.PE<br><span id="bt-sp-cr0v" style="color:var(--text-muted);font-family:var(--mono)">0</span></div>
            </div>
            <div id="bt-sp-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备切换保护模式…</div>
        </div>`);
    setMetrics(0, 0, '模式切换');
    const steps = [
        { t:'cli：关中断准备切换',                 hl:2,     fx:() => {} },
        { t:'lgdt[gdt_descriptor]：装载 GDT 到 GDTR', hl:3,  fx:() => {} },
        { t:'置 CR0.PE（最低位 = 1）',             hl:[4,6], fx:() => { if ($('bt-sp-cr0v')) { $('bt-sp-cr0v').textContent='1'; $('bt-sp-cr0v').style.color='var(--yellow)'; } if ($('bt-sp-cr0')) $('bt-sp-cr0').style.borderColor='var(--yellow)'; } },
        { t:'jmp CODE_SEG:load32 远跳刷新流水线',  hl:7,     fx:() => { if ($('bt-sp-arrow')) $('bt-sp-arrow').style.color='var(--green)'; if ($('bt-sp-modev')) { $('bt-sp-modev').textContent='保护模式 32 位'; $('bt-sp-modev').style.color='var(--green)'; } if ($('bt-sp-mode')) $('bt-sp-mode').style.borderColor='var(--green)'; } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.fx();
        if ($('bt-sp-status')) $('bt-sp-status').textContent = s.t;
        flyBall($('bt-sp-pipe'), { dir:'l2r', label:String(i+1), color:'var(--purple)', dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, '模式切换');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ CR0.PE 置位 + 远跳完成，CPU 进入 32 位保护模式，为装载内核与进 long mode 铺路。', 'success');
        if ($('bt-sp-status')) $('bt-sp-status').textContent = '✓ 已进入 32 位保护模式';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length*900));
};

/* ===================== M1-08 ATA 读盘装载内核（code 44 行） ===================== */
Simulators.ataLoadKernel = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== ATA 读盘装载内核 · 把内核搬进内存 =====', 'info');
    explain('源码 src/boot/boot.asm：32 位下用 ATA 端口(0x1F0-0x1F7)按 LBA 读 250 扇区到 0x100000。', 'info');
    explain('引导扇区只有 512 字节，必须用 ATA LBA 读盘把真正的内核搬到 1MB 处。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="bt-at-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div id="bt-at-steps" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:12px"></div>
            <div class="mini-progress" style="margin-top:12px"><div id="bt-at-bar" class="mini-progress-fill" style="width:0%"></div></div>
            <div id="bt-at-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备读盘…</div>
        </div>`);
    setMetrics(0, 0, '250 扇区');
    const steps = [
        { t:'load32 设 32 位数据段、LBA=1、扇区数=250、edi=0x100000', hl:[2,12],  c:'var(--blue)' },
        { t:'选主盘并发送 LBA 高 8 位到 0x1F6',         hl:[16,21], c:'var(--purple)' },
        { t:'发送扇区数到 0x1F2',                       hl:[22,24], c:'var(--yellow)' },
        { t:'发送读命令 0x20 到 0x1F7',                 hl:[25,27], c:'var(--pink)' },
        { t:'轮询 DRQ 就绪位（test al,8）',             hl:[28,34], c:'var(--green)' },
        { t:'rep insw 每扇区读 256 字，循环 250 次',     hl:[35,40], c:'var(--red)' }
    ];
    if ($('bt-at-steps')) {
        $('bt-at-steps').innerHTML = steps.map((s, i) =>
            `<div id="bt-at-s${i}" style="padding:6px 10px;border:1px solid var(--border);border-radius:5px;background:rgba(0,0,0,.25);color:var(--text-muted);transition:all .3s">${i+1}. ${s.t}</div>`
        ).join('');
    }
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const box = $('bt-at-s' + i);
        if (box) { box.style.borderColor = s.c; box.style.color = s.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('bt-at-bar')) $('bt-at-bar').style.width = Math.round((i + 1) / steps.length * 100) + '%';
        if ($('bt-at-status')) $('bt-at-status').textContent = s.t;
        flyBall($('bt-at-pipe'), { dir:'l2r', label:String(i+1), color:s.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, (i+1)*256, '250 扇区');
    }, spd(450 + i*820)));
    State.setTimeout(() => {
        explain('✓ 250 个扇区已读入内存 0x100000，内核镜像装载完成，可远跳交棒。', 'success');
        if ($('bt-at-status')) $('bt-at-status').textContent = '✓ 内核已装载到 0x100000';
        codeHL(40);
        State.setRunning(mod, false);
    }, spd(450 + steps.length*820));
};

/* ===================== M1-09 引导扇区签名 0xAA55（code 3 行） ===================== */
Simulators.bootSignature = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 引导扇区签名 0xAA55 · 让 BIOS 接受引导扇区 =====', 'info');
    explain('源码 src/boot/boot.asm：times 510-($-$$) db 0 填充，结尾 dw 0xAA55 收尾。', 'info');
    explain('512 字节引导扇区的固定结尾，缺它 BIOS 不会引导。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="bt-bs-pipe" class="viz-stage" style="height:36px;margin-bottom:14px"></div>
            <div style="text-align:center;margin-bottom:12px">
                <div style="font-family:var(--mono);font-size:12px;color:var(--text-dim);margin-bottom:6px">512 字节引导扇区</div>
                <div id="bt-bs-bar" style="display:flex;height:30px;border:1px solid var(--border);border-radius:6px;overflow:hidden">
                    <div id="bt-bs-code" style="flex:0 0 0%;background:rgba(0,229,255,.2);transition:all .6s"></div>
                    <div id="bt-bs-pad" style="flex:1;background:rgba(0,0,0,.25);transition:all .6s"></div>
                    <div id="bt-bs-sig" style="flex:0 0 12%;background:rgba(0,0,0,.25);border-left:1px solid var(--border);display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:10px;color:var(--text-muted);transition:all .6s">??</div>
                </div>
            </div>
            <div id="bt-bs-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">填充引导扇区…</div>
        </div>`);
    setMetrics(0, 0, '512B 扇区');
    const steps = [
        { t:'代码与 BPB 占用扇区前部', hl:1, fx:() => { if ($('bt-bs-code')) $('bt-bs-code').style.flexBasis='40%'; } },
        { t:'times 510-($-$$) db 0：用 0 填充到第 510 字节', hl:1, fx:() => { if ($('bt-bs-pad')) $('bt-bs-pad').style.background='rgba(234,179,8,.18)'; } },
        { t:'第 511-512 字节写 0xAA55（小端 0x55 0xAA）', hl:3, fx:() => { if ($('bt-bs-sig')) { $('bt-bs-sig').textContent='AA55'; $('bt-bs-sig').style.background='rgba(34,197,94,.25)'; $('bt-bs-sig').style.color='var(--green)'; } } },
        { t:'BIOS 检出 0xAA55，认定为可引导扇区', hl:3, fx:() => { if ($('bt-bs-bar')) $('bt-bs-bar').style.borderColor='var(--green)'; } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.fx();
        if ($('bt-bs-status')) $('bt-bs-status').textContent = s.t;
        flyBall($('bt-bs-pipe'), { dir:'l2r', label:String(i+1), color:'var(--green)', dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, '512B 扇区');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ 引导扇区以 0xAA55 收尾，恰好 512 字节，BIOS 据此识别并加载执行。', 'success');
        if ($('bt-bs-status')) $('bt-bs-status').textContent = '✓ 引导签名 0xAA55 就位';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length*900));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
