/**
 * 模拟器实现 —— 模块二 · 进入 64 位长模式（longmode）
 *
 * 共 10 个知识点，函数名与 data.js 的 KNOWLEDGE_DATA.longmode.topics 的 simulate 字段一一对应：
 *   whyLongMode / fourLevelPagingIntro / buildInitPageTables / enterLongMode / reloadGdtLongmode
 *   setupStackSeg / picRemapLongmode / pagingLoadCr3 / invlpgTlb / jumpKernelMain
 *
 * DOM id 一律用 lm- 前缀避免冲突；所有 DOM 访问加 if($('..')) 防御。
 * codeHL(n) 的 n 对应 codes/code-2-longmode.js 中该知识点 code 字符串的相对行号。
 */

/* ===================== M2-01 为什么需要长模式（概念课 · code 6 行） ===================== */
Simulators.whyLongMode = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 为什么需要长模式 · 64 位运行模式 =====', 'info');
    explain('long mode：48 位虚拟地址、rax/r8~r15 寄存器、强制四级分页，是现代 x86-64 的运行模式。', 'info');
    explain('本节为概念讲解，理解它是整个 Part 2 所有 64 位代码的运行前提。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="lm-wl-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap" id="lm-wl-cards">
                <div id="lm-wl-c0" style="min-width:130px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;color:var(--text-muted);transition:all .3s">64 位寄存器 rax/r8~r15</div>
                <div id="lm-wl-c1" style="min-width:130px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;color:var(--text-muted);transition:all .3s">48 位虚拟地址</div>
                <div id="lm-wl-c2" style="min-width:130px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;color:var(--text-muted);transition:all .3s">四级分页 PML4→PT</div>
                <div id="lm-wl-c3" style="min-width:130px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;color:var(--text-muted);transition:all .3s">三开关：PAE+LME+PG</div>
            </div>
            <div id="lm-wl-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">理解 64 位运行模式…</div>
        </div>`);
    setMetrics(0, 0, '64 位模式');
    const steps = [
        { t:'通用寄存器扩展为 64 位 rax/rbx/.../r8~r15', hl:2, el:'lm-wl-c0', c:'var(--blue)' },
        { t:'虚拟地址 48 位（远超 32 位的 4GB）',        hl:3, el:'lm-wl-c1', c:'var(--purple)' },
        { t:'地址翻译走四级页表 PML4/PDPT/PD/PT',       hl:3, el:'lm-wl-c2', c:'var(--green)' },
        { t:'进入需 CR4.PAE、EFER.LME、CR0.PG 三者齐备', hl:4, el:'lm-wl-c3', c:'var(--yellow)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const box = $(s.el);
        if (box) { box.style.borderColor = s.c; box.style.color = s.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('lm-wl-status')) $('lm-wl-status').textContent = s.t;
        flyBall($('lm-wl-pipe'), { dir:'l2r', label:String(i+1), color:s.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, '64 位模式');
    }, spd(450 + i*850)));
    State.setTimeout(() => {
        explain('✓ long mode = 64 位寄存器 + 48 位虚址 + 四级分页，下面逐步动手把 CPU 推进这个模式。', 'success');
        if ($('lm-wl-status')) $('lm-wl-status').textContent = '✓ 长模式概念建立';
        codeHL(6);
        State.setRunning(mod, false);
    }, spd(450 + steps.length*850));
};

/* ===================== M2-02 四级页表结构（code 17 行） ===================== */
Simulators.fourLevelPagingIntro = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 四级页表 PML4→PDPT→PD→PT · long mode 页表骨架 =====', 'info');
    explain('源码 src/kernel.asm：每级 512 项；48 位虚址按 9+9+9+9+12 位拆分逐级索引。', 'info');
    explain('对照 32 位两级(1024×1024)，64 位是四级(512×512×512×512)。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="lm-fp-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div id="lm-fp-chain" style="display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap"></div>
            <div id="lm-fp-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">沿四级页表逐级索引…</div>
        </div>`);
    setMetrics(0, 0, '4 级 / 512 项');
    const levels = [
        { k:'PML4', d:'顶层 · 虚址[47:39]', hl:[2,4],  c:'var(--blue)' },
        { k:'PDPT', d:'虚址[38:30] · 指向 PD', hl:[7,9], c:'var(--purple)' },
        { k:'PD',   d:'虚址[29:21] · 2MB 大页', hl:[12,16], c:'var(--green)' },
        { k:'PT',   d:'虚址[20:12]（大页省略）', hl:17,    c:'var(--yellow)' }
    ];
    if ($('lm-fp-chain')) {
        $('lm-fp-chain').innerHTML = levels.map((l, i) =>
            `<div id="lm-fp-l${i}" style="min-width:104px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 8px;font-size:12px;color:var(--text-muted);transition:all .3s"><div style="font-family:var(--mono);font-weight:bold">${l.k}</div><div style="font-size:10px;margin-top:4px">${l.d}</div></div>`
        ).join('<span style="align-self:center;color:var(--text-muted)">→</span>');
    }
    levels.forEach((l, i) => State.setTimeout(() => {
        explain(`${i+1}. ${l.k}：${l.d}`, 'info');
        codeHL(l.hl);
        const box = $('lm-fp-l' + i);
        if (box) { box.style.borderColor = l.c; box.style.color = l.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('lm-fp-status')) $('lm-fp-status').textContent = `${l.k} · ${l.d}`;
        flyBall($('lm-fp-pipe'), { dir:'l2r', label:l.k, color:l.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, (i+1)*512, '4 级 / 512 项');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ 四级页表：48 位虚址被 9+9+9+9+12 拆开，逐级查表得到物理页，CR3 指向 PML4。', 'success');
        if ($('lm-fp-status')) $('lm-fp-status').textContent = '✓ 四级页表结构理解完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + levels.length*900));
};

/* ===================== M2-03 建立初始页表（2MB 大页）（code 18 行） ===================== */
Simulators.buildInitPageTables = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 建立初始页表 · PML4/PDPT/PD 静态铺设 =====', 'info');
    explain('源码 src/kernel.asm：PML4 指向 PDPT、PDPT 指向 PD，PD 用 %rep 512 生成 2MB 大页。', 'info');
    explain('恒等映射首 1GB（标志 0x83 = Present|RW|PS），供刚进 long mode 时直接用。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="lm-bp-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div id="lm-bp-rows" style="display:flex;flex-direction:column;gap:6px;font-family:var(--mono);font-size:12px"></div>
            <div id="lm-bp-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">铺设初始页表…</div>
        </div>`);
    setMetrics(0, 0, '512×2MB');
    const rows = [
        { n:'PML4_Table[0] = PDPT + 0x03', d:'顶层指向 PDPT（Present|RW）', hl:[3,4], c:'var(--blue)' },
        { n:'PDPT_TABLE[0] = PD + 0x03',   d:'指向 PD（Present|RW）',       hl:[8,9], c:'var(--purple)' },
        { n:'%rep 512 dq addr + 0x83',     d:'512 个 2MB 大页（PS 位）',    hl:[14,16], c:'var(--green)' },
        { n:'addr += 0x200000',            d:'步进 2MB，恒等映射首 1GB',    hl:17,    c:'var(--yellow)' }
    ];
    if ($('lm-bp-rows')) {
        $('lm-bp-rows').innerHTML = rows.map((r, i) =>
            `<div id="lm-bp-r${i}" style="padding:8px 10px;border:1px solid var(--border);border-radius:6px;background:rgba(0,0,0,.25);color:var(--text-muted);transition:all .3s"><div class="lm-bp-title">${r.n}</div><div style="font-size:10px;color:var(--text-muted);margin-top:3px">${r.d}</div></div>`
        ).join('');
    }
    rows.forEach((r, i) => State.setTimeout(() => {
        explain(`${i+1}. ${r.n} —— ${r.d}`, 'info');
        codeHL(r.hl);
        const box = $('lm-bp-r' + i);
        if (box) {
            box.style.borderColor = r.c; box.style.background = 'rgba(255,255,255,.05)';
            const title = box.querySelector('.lm-bp-title');
            if (title) title.style.color = r.c;
        }
        if ($('lm-bp-status')) $('lm-bp-status').textContent = r.n;
        flyBall($('lm-bp-pipe'), { dir:'l2r', label:String(i+1), color:r.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, (i+1)*128, '512×2MB');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ 三级页表静态就位，512 个 2MB 大页恒等映射首 1GB，CR3 装上它即可在 long mode 翻译地址。', 'success');
        if ($('lm-bp-status')) $('lm-bp-status').textContent = '✓ 初始页表建立完成';
        codeHL(18);
        State.setRunning(mod, false);
    }, spd(500 + rows.length*900));
};

/* ===================== M2-04 切入长模式 long_mode_entry（code 14 行） ===================== */
Simulators.enterLongMode = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 切入长模式 long_mode_entry · 64 位代码起点 =====', 'info');
    explain('源码 src/kernel.asm：[BITS 64] 入口先 mov cr3,PML4_Table 换页表，再 lgdt 装 64 位 GDT。', 'info');
    explain('这是 64 位代码真正开始运行的地方，随后重载段寄存器。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="lm-le-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div id="lm-le-steps" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:12px"></div>
            <div id="lm-le-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">进入 long_mode_entry…</div>
        </div>`);
    setMetrics(0, 0, 'long mode');
    const steps = [
        { t:'mov cr3, PML4_Table：装入四级页表',         hl:[1,4],   c:'var(--blue)' },
        { t:'lgdt [gdt_descriptor]：装载 64 位 GDT',     hl:[6,7],   c:'var(--purple)' },
        { t:'设 ax = LONG_MODE_DATA_SEG (0x20)',         hl:9,       c:'var(--yellow)' },
        { t:'mov ds/es/fs/gs/ss：重载段为长模式数据段',  hl:[10,14], c:'var(--green)' }
    ];
    if ($('lm-le-steps')) {
        $('lm-le-steps').innerHTML = steps.map((s, i) =>
            `<div id="lm-le-s${i}" style="padding:6px 10px;border:1px solid var(--border);border-radius:5px;background:rgba(0,0,0,.25);color:var(--text-muted);transition:all .3s">${i+1}. ${s.t}</div>`
        ).join('');
    }
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const box = $('lm-le-s' + i);
        if (box) { box.style.borderColor = s.c; box.style.color = s.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('lm-le-status')) $('lm-le-status').textContent = s.t;
        flyBall($('lm-le-pipe'), { dir:'l2r', label:String(i+1), color:s.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, 'long mode');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ CR3、GDT、段寄存器全部就位，CPU 已在 64 位长模式数据段下运行，下一步切换代码段。', 'success');
        if ($('lm-le-status')) $('lm-le-status').textContent = '✓ long_mode_entry 完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length*900));
};

/* ===================== M2-05 远跳刷新 64 位代码段（code 7 行） ===================== */
Simulators.reloadGdtLongmode = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 远跳刷新 64 位代码段 · push + retfq =====', 'info');
    explain('源码 src/kernel.asm：push 0x18 + push 标号 + retfq，伪造远返回刷新 CS。', 'info');
    explain('CS 不能直接 mov，必须用 push 选择子 + push 地址 + retfq 的远返回技巧切换。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="lm-rq-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div style="display:flex;gap:10px;justify-content:center;align-items:flex-end;margin-bottom:12px">
                <div id="lm-rq-stack" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px;min-width:200px">
                    <div style="color:var(--text-dim);text-align:center;margin-bottom:6px">栈</div>
                    <div id="lm-rq-s1" style="padding:4px 6px;border:1px dashed var(--border);border-radius:4px;margin-bottom:4px;color:var(--text-muted)">（空）</div>
                    <div id="lm-rq-s2" style="padding:4px 6px;border:1px dashed var(--border);border-radius:4px;color:var(--text-muted)">（空）</div>
                </div>
                <div id="lm-rq-cs" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;color:var(--text-muted);transition:all .3s">CS<br><span id="lm-rq-csv">旧选择子</span></div>
            </div>
            <div id="lm-rq-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备切换代码段…</div>
        </div>`);
    setMetrics(0, 0, 'retfq');
    const steps = [
        { t:'push QWORD 0x18：压入 64 位代码段选择子', hl:3, fx:() => { if ($('lm-rq-s1')) { $('lm-rq-s1').textContent='0x18 (选择子)'; $('lm-rq-s1').style.color='var(--blue)'; $('lm-rq-s1').style.borderColor='var(--blue)'; } } },
        { t:'push QWORD 目标地址：压入返回地址',        hl:4, fx:() => { if ($('lm-rq-s2')) { $('lm-rq-s2').textContent='long_mode_new_gdt_complete'; $('lm-rq-s2').style.color='var(--purple)'; $('lm-rq-s2').style.borderColor='var(--purple)'; } } },
        { t:'retfq：远返回，弹出地址与选择子刷新 CS',   hl:5, fx:() => { if ($('lm-rq-cs')) { $('lm-rq-cs').style.borderColor='var(--green)'; $('lm-rq-cs').style.color='var(--green)'; } if ($('lm-rq-csv')) $('lm-rq-csv').textContent='0x18 (64 位)'; } },
        { t:'抵达 long_mode_new_gdt_complete，运行在 64 位代码段', hl:7, fx:() => { if ($('lm-rq-s1')) $('lm-rq-s1').textContent='（已弹出）'; if ($('lm-rq-s2')) $('lm-rq-s2').textContent='（已弹出）'; } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.fx();
        if ($('lm-rq-status')) $('lm-rq-status').textContent = s.t;
        flyBall($('lm-rq-pipe'), { dir:'l2r', label:String(i+1), color:'var(--green)', dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, 'retfq');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ CS 已刷新为 64 位代码段选择子 0x18，CPU 完整运行在 long mode 代码段下。', 'success');
        if ($('lm-rq-status')) $('lm-rq-status').textContent = '✓ CS 已切换到 64 位代码段';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length*900));
};

/* ===================== M2-06 设置 64 位段寄存器与栈（code 11 行） ===================== */
Simulators.setupStackSeg = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 设置 64 位段寄存器与栈 · 准备调用 C =====', 'info');
    explain('源码 src/kernel.asm：把 ds/es/fs/gs/ss 设为长模式数据段(0x20)，rsp 指向 2MB 栈顶。', 'info');
    explain('调用 C 函数 kernel_main 前，必须备好 64 位运行栈环境。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="lm-ss-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div style="display:flex;gap:12px;justify-content:center;align-items:center;font-family:var(--mono);font-size:12px;flex-wrap:wrap">
                <div id="lm-ss-seg" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;color:var(--text-muted);transition:all .3s">ds/es/fs/gs/ss<br><span id="lm-ss-segv" style="font-size:10px">未设置</span></div>
                <div id="lm-ss-rsp" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;color:var(--text-muted);transition:all .3s">rsp<br><span id="lm-ss-rspv" style="font-size:10px">未设置</span></div>
                <div id="lm-ss-rbp" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;color:var(--text-muted);transition:all .3s">rbp<br><span id="lm-ss-rbpv" style="font-size:10px">未设置</span></div>
            </div>
            <div id="lm-ss-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备 64 位栈环境…</div>
        </div>`);
    setMetrics(0, 0, '64 位栈');
    const steps = [
        { t:'ax = LONG_MODE_DATA_SEG，重载五个段寄存器为 0x20', hl:[1,6], fx:() => { if ($('lm-ss-seg')) { $('lm-ss-seg').style.borderColor='var(--blue)'; $('lm-ss-seg').style.color='var(--blue)'; } if ($('lm-ss-segv')) $('lm-ss-segv').textContent='= 0x20'; } },
        { t:'mov rsp, 0x00200000：栈指针指向 2MB',  hl:10, fx:() => { if ($('lm-ss-rsp')) { $('lm-ss-rsp').style.borderColor='var(--green)'; $('lm-ss-rsp').style.color='var(--green)'; } if ($('lm-ss-rspv')) $('lm-ss-rspv').textContent='0x200000'; } },
        { t:'mov rbp, rsp：基址指针与栈顶对齐',     hl:11, fx:() => { if ($('lm-ss-rbp')) { $('lm-ss-rbp').style.borderColor='var(--green)'; $('lm-ss-rbp').style.color='var(--green)'; } if ($('lm-ss-rbpv')) $('lm-ss-rbpv').textContent='= rsp'; } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.fx();
        if ($('lm-ss-status')) $('lm-ss-status').textContent = s.t;
        flyBall($('lm-ss-pipe'), { dir:'l2r', label:String(i+1), color:'var(--green)', dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, '64 位栈');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ 段寄存器全指向 0x20、rsp/rbp 就位，64 位调用栈建立完成，可安全 call kernel_main。', 'success');
        if ($('lm-ss-status')) $('lm-ss-status').textContent = '✓ 64 位段与栈就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length*900));
};

/* ===================== M2-07 long mode 下重映射 PIC（code 28 行） ===================== */
Simulators.picRemapLongmode = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== long mode 下重映射 PIC · 避开 CPU 异常号 =====', 'info');
    explain('源码 src/kernel.asm：向 0x20/0xA0 发 ICW1-4，把主从 8259 PIC 重映射到 0x20/0x28。', 'info');
    explain('CPU 前 32 个向量是异常号，PIC 默认偏移与之冲突，必须重映射。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="lm-pic-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div style="display:flex;gap:18px;justify-content:center;margin-bottom:12px">
                <div id="lm-pic-m" style="flex:1;max-width:200px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px">主 PIC (0x20/0x21)<br><span id="lm-pic-mv" style="color:var(--text-muted);font-family:var(--mono)">偏移 0x08（冲突）</span></div>
                <div id="lm-pic-s" style="flex:1;max-width:200px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px">从 PIC (0xA0/0xA1)<br><span id="lm-pic-sv" style="color:var(--text-muted);font-family:var(--mono)">偏移 0x70（冲突）</span></div>
            </div>
            <div id="lm-pic-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">开始发送 ICW…</div>
        </div>`);
    setMetrics(0, 0, 'PIC 重映射');
    const steps = [
        { t:'主 PIC：ICW1(0x11) 级联模式初始化',     hl:[2,3],   fx:() => { if ($('lm-pic-m')) $('lm-pic-m').style.borderColor='var(--blue)'; } },
        { t:'主 PIC：ICW2(0x20) 设主片向量偏移 0x20', hl:[4,5],   fx:() => { if ($('lm-pic-mv')) { $('lm-pic-mv').textContent='偏移 0x20 ✓'; $('lm-pic-mv').style.color='var(--green)'; } } },
        { t:'主 PIC：ICW3/ICW4 告知从片 + 8086 模式', hl:[6,9],   fx:() => {} },
        { t:'从 PIC：ICW1/ICW2(0x28) 设从片偏移 0x28', hl:[12,15], fx:() => { if ($('lm-pic-s')) $('lm-pic-s').style.borderColor='var(--purple)'; if ($('lm-pic-sv')) { $('lm-pic-sv').textContent='偏移 0x28 ✓'; $('lm-pic-sv').style.color='var(--green)'; } } },
        { t:'设掩码：主片放行 IRQ2(0xFB)，从片全屏蔽(0xFF)', hl:[21,24], fx:() => {} },
        { t:'发 EOI(0x20) 给主从片收尾',              hl:[26,28], fx:() => { if ($('lm-pic-m')) $('lm-pic-m').style.background='rgba(34,197,94,.08)'; if ($('lm-pic-s')) $('lm-pic-s').style.background='rgba(34,197,94,.08)'; } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.fx();
        if ($('lm-pic-status')) $('lm-pic-status').textContent = s.t;
        flyBall($('lm-pic-pipe'), { dir:'l2r', label:String(i+1), color:'var(--yellow)', dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, 'PIC 重映射');
    }, spd(450 + i*820)));
    State.setTimeout(() => {
        explain('✓ 主片偏移 0x20、从片 0x28，避开了 CPU 前 32 个异常号，硬件中断不再与异常冲突。', 'success');
        if ($('lm-pic-status')) $('lm-pic-status').textContent = '✓ PIC 重映射完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(450 + steps.length*820));
};

/* ===================== M2-08 paging_load_directory 写 CR3（code 5 行） ===================== */
Simulators.pagingLoadCr3 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== paging_load_directory · 运行期写 CR3 =====', 'info');
    explain('源码 src/memory/paging/paging.asm：mov rax,rdi; mov cr3,rax; ret，把 PML4 地址装入 CR3。', 'info');
    explain('按 System V AMD64 约定，第一参数 directory 在 rdi，是 paging_switch 的汇编底座。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="lm-cr3-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div style="display:flex;gap:12px;justify-content:center;align-items:center;font-family:var(--mono);font-size:12px">
                <div id="lm-cr3-rdi" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;color:var(--text-muted);transition:all .3s">rdi<br><span style="font-size:10px">参数:PML4 地址</span></div>
                <span id="lm-cr3-arrow" style="color:var(--text-muted)">— rax →</span>
                <div id="lm-cr3-reg" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;color:var(--text-muted);transition:all .3s">CR3<br><span id="lm-cr3-v" style="font-size:10px">旧地址空间</span></div>
            </div>
            <div id="lm-cr3-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备切换地址空间…</div>
        </div>`);
    setMetrics(0, 0, 'paging_switch');
    const steps = [
        { t:'System V AMD64：第一参数 directory 在 rdi', hl:[1,2], fx:() => { if ($('lm-cr3-rdi')) { $('lm-cr3-rdi').style.borderColor='var(--blue)'; $('lm-cr3-rdi').style.color='var(--blue)'; } } },
        { t:'mov rax, rdi：取出 PML4 地址',              hl:3, fx:() => { if ($('lm-cr3-arrow')) $('lm-cr3-arrow').style.color='var(--yellow)'; } },
        { t:'mov cr3, rax：写入 CR3，切换地址空间',      hl:4, fx:() => { if ($('lm-cr3-reg')) { $('lm-cr3-reg').style.borderColor='var(--green)'; $('lm-cr3-reg').style.color='var(--green)'; } if ($('lm-cr3-v')) $('lm-cr3-v').textContent='新地址空间'; } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.fx();
        if ($('lm-cr3-status')) $('lm-cr3-status').textContent = s.t;
        flyBall($('lm-cr3-pipe'), { dir:'l2r', label:String(i+1), color:'var(--green)', dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, 'paging_switch');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ rdi 中的 PML4 地址写入 CR3，地址空间切换完成，这正是进程切换换页表的核心动作。', 'success');
        if ($('lm-cr3-status')) $('lm-cr3-status').textContent = '✓ 地址空间已切换';
        codeHL(5);
        State.setRunning(mod, false);
    }, spd(500 + steps.length*900));
};

/* ===================== M2-09 TLB 失效 invlpg（code 4 行） ===================== */
Simulators.invlpgTlb = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== TLB 失效 invlpg · 缓存一致性 =====', 'info');
    explain('源码 src/memory/paging/paging.asm：改了页表项后用 invlpg [rdi] 使该虚址的 TLB 缓存失效。', 'info');
    explain('CPU 会缓存翻译结果到 TLB，改页表后必须 invlpg，否则会继续用旧映射。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="lm-tlb-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div id="lm-tlb-cache" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:12px"></div>
            <div id="lm-tlb-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">TLB 缓存翻译结果…</div>
        </div>`);
    setMetrics(0, 0, 'TLB');
    const cacheRows = [
        { v:'0x1000 → 物理 0xA000 (旧)', id:'lm-tlb-r0' },
        { v:'0x2000 → 物理 0xB000', id:'lm-tlb-r1' }
    ];
    if ($('lm-tlb-cache')) {
        $('lm-tlb-cache').innerHTML = cacheRows.map((r) =>
            `<div id="${r.id}" style="padding:6px 10px;border:1px solid var(--border);border-radius:5px;background:rgba(0,0,0,.25);color:var(--text-dim);transition:all .3s">TLB: ${r.v}</div>`
        ).join('');
    }
    const steps = [
        { t:'页表项被修改：0x1000 应改指向新物理页', hl:[1,2], fx:() => { if ($('lm-tlb-r0')) { $('lm-tlb-r0').style.borderColor='var(--red)'; $('lm-tlb-r0').style.color='var(--red)'; } } },
        { t:'invlpg [rdi]：使 rdi(=0x1000) 的 TLB 项失效', hl:3, fx:() => { if ($('lm-tlb-r0')) { $('lm-tlb-r0').textContent='TLB: 0x1000 → (已失效)'; $('lm-tlb-r0').style.color='var(--text-muted)'; } } },
        { t:'下次访问 0x1000 强制重新查页表', hl:4, fx:() => { if ($('lm-tlb-r0')) { $('lm-tlb-r0').textContent='TLB: 0x1000 → 物理 0xC000 (新)'; $('lm-tlb-r0').style.borderColor='var(--green)'; $('lm-tlb-r0').style.color='var(--green)'; } } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.fx();
        if ($('lm-tlb-status')) $('lm-tlb-status').textContent = s.t;
        flyBall($('lm-tlb-pipe'), { dir:'l2r', label:String(i+1), color:'var(--yellow)', dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, 'TLB');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ invlpg 让旧 TLB 项失效，CPU 重新翻译得到新映射，页表变更后的缓存一致性得到保证。', 'success');
        if ($('lm-tlb-status')) $('lm-tlb-status').textContent = '✓ TLB 已刷新';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length*900));
};

/* ===================== M2-10 跳入 C 的 kernel_main（code 15 行） ===================== */
Simulators.jumpKernelMain = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 跳入 C 的 kernel_main · asm 交棒给 C =====', 'info');
    explain('源码 src/kernel.asm：把 UEFI 传来的图形信息存入 default_graphics_info，再 jmp kernel_main。', 'info');
    explain('栈、段、页表、PIC 都备好后，正式从汇编交棒给 64 位 C 内核。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="lm-jk-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div id="lm-jk-steps" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:12px"></div>
            <div style="display:flex;gap:10px;justify-content:center;align-items:center;margin-top:12px;font-size:12px">
                <div id="lm-jk-asm" style="text-align:center;border:1px solid var(--blue);border-radius:8px;padding:10px 14px;color:var(--blue)">kernel.asm<br><span style="color:var(--text-muted)">[BITS 64]</span></div>
                <span id="lm-jk-arrow" style="color:var(--text-muted);font-family:var(--mono)">— jmp →</span>
                <div id="lm-jk-c" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px 14px;color:var(--text-muted);transition:all .3s">kernel_main<br><span id="lm-jk-cv">C 内核 等待</span></div>
            </div>
            <div id="lm-jk-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备交棒…</div>
        </div>`);
    setMetrics(0, 0, '交棒 C 内核');
    const steps = [
        { t:'存 framebuffer 指针(rdi)到 default_graphics_info', hl:[2,3],  c:'var(--blue)' },
        { t:'存分辨率/scanline(edx/ecx/esi) 32 位字段',         hl:[4,7],  c:'var(--purple)' },
        { t:'重映射 PIC、设掩码（见上一节）',                   hl:9,      c:'var(--yellow)' },
        { t:'发 EOI(0x20) 给主从片收尾',                        hl:[11,13], c:'var(--pink)' },
        { t:'jmp kernel_main：交棒给 64 位 C 内核',             hl:15,     c:'var(--green)' }
    ];
    if ($('lm-jk-steps')) {
        $('lm-jk-steps').innerHTML = steps.map((s, i) =>
            `<div id="lm-jk-s${i}" style="padding:6px 10px;border:1px solid var(--border);border-radius:5px;background:rgba(0,0,0,.25);color:var(--text-muted);transition:all .3s">${i+1}. ${s.t}</div>`
        ).join('');
    }
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const box = $('lm-jk-s' + i);
        if (box) { box.style.borderColor = s.c; box.style.color = s.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if (i === steps.length - 1) {
            if ($('lm-jk-arrow')) $('lm-jk-arrow').style.color = 'var(--green)';
            if ($('lm-jk-c')) { $('lm-jk-c').style.borderColor = 'var(--green)'; $('lm-jk-c').style.color = 'var(--green)'; }
            if ($('lm-jk-cv')) $('lm-jk-cv').textContent = 'C 内核 运行中';
        }
        if ($('lm-jk-status')) $('lm-jk-status').textContent = s.t;
        flyBall($('lm-jk-pipe'), { dir:'l2r', label:String(i+1), color:s.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, '交棒 C 内核');
    }, spd(450 + i*850)));
    State.setTimeout(() => {
        explain('✓ 图形信息已存好、PIC 配置完毕，jmp kernel_main 把控制权交给 C，汇编引导阶段结束。', 'success');
        if ($('lm-jk-status')) $('lm-jk-status').textContent = '✓ 已进入 C 的 kernel_main';
        codeHL();
        State.setRunning(mod, false);
    }, spd(450 + steps.length*850));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
