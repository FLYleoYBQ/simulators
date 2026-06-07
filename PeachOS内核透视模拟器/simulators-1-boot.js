/**
 * 模拟器实现 —— 模块一 · 引导与实模式（boot）
 *
 * 共 15 个知识点，与 data.js 的 simulate 字段一一对应：
 *   courseIntro / whatIsMemory / bootProcessTopic / installTools / helloBootloader
 *   realMode / segmentationRealMode / improveBootloader / prepareRealHardware / writeUsb
 *   bootingBootloader / ivtTopic / ownInterruptsReal / diskAccessTopic / readingDisk
 *
 * 框架 API（simulators-common.js / utils.js 已全局提供）：
 *   const { $, explain, State, flyBall } = Utils;
 *   viz(html) / setMetrics(steps,ops,complexity) / codeHL(n|[a,b]) / spd(ms)
 *   State.setTimeout(fn,ms) / State.setRunning(mod,false)
 * DOM id 一律用 boot- 前缀避免冲突，所有 DOM 访问加 if($('..')) 防御。
 */

/* ===================== M1-01 课程导览 ===================== */
Simulators.courseIntro = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 课程导览 · 全景认知地图 =====', 'info');
    explain('从零手写 32 位多任务内核：引导 → 保护模式 → 内存 → 文件系统 → 任务/用户态。', 'info');
    explain('本节为概念讲解，下面把整门课的主线一段段点亮。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="boot-ci-pipe" class="viz-stage" style="height:40px;margin-bottom:14px"></div>
            <div id="boot-ci-row" style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"></div>
            <div id="boot-ci-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">建立全局认知地图…</div>
        </div>`);
    setMetrics(0, 0, '7 大模块');
    const phases = [
        { k:'boot',   t:'引导 · BIOS 把第 1 扇区读到 0x7C00', c:'var(--blue)',   hl:2 },
        { k:'pmode',  t:'保护模式 · 开 A20、装 GDT、置 CR0',   c:'var(--purple)', hl:3 },
        { k:'kernel', t:'内核 · call kernel_main 进入 C',      c:'var(--green)',  hl:4 },
        { k:'memory', t:'内存 · 堆 + 分页',                    c:'var(--yellow)', hl:5 },
        { k:'fs',     t:'文件系统 · VFS + FAT16',              c:'var(--pink)',   hl:6 },
        { k:'task',   t:'任务/用户态 · 降权到 Ring3',          c:'var(--red)',    hl:7 }
    ];
    if ($('boot-ci-row')) {
        $('boot-ci-row').innerHTML = phases.map((p,i) =>
            `<div id="boot-ci-${i}" style="min-width:74px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px 6px;font-size:11px;color:var(--text-muted);transition:all .3s">${p.k}</div>`
        ).join('<span style="align-self:center;color:var(--text-muted)">→</span>');
    }
    phases.forEach((p, i) => State.setTimeout(() => {
        explain(`${i+1}. ${p.t}`, 'info');
        codeHL(p.hl);
        const box = $('boot-ci-' + i);
        if (box) { box.style.borderColor = p.c; box.style.color = p.c; box.style.background = 'rgba(255,255,255,.04)'; }
        if ($('boot-ci-status')) $('boot-ci-status').textContent = p.t;
        flyBall($('boot-ci-pipe'), { dir:'l2r', label:String(i+1), color:p.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, undefined, '7 大模块');
    }, spd(450 + i*850)));
    State.setTimeout(() => {
        explain('✓ 后面每一块代码都挂在这条主线上，先记住地图再钻细节。', 'success');
        if ($('boot-ci-status')) $('boot-ci-status').textContent = '✓ 认知地图建立完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(450 + phases.length*850));
};

/* ===================== M1-02 什么是内存 ===================== */
Simulators.whatIsMemory = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 什么是内存 · 线性编址的字节数组 =====', 'info');
    explain('RAM 可读写、断电即失；ROM 只读、持久保存 BIOS。', 'info');
    explain('内存以「线性地址」按字节寻址，是一切存储的物理基础。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="boot-mem-pipe" class="viz-stage" style="height:36px;margin-bottom:12px"></div>
            <div style="display:flex;gap:18px;justify-content:center;margin-bottom:14px">
                <div id="boot-mem-ram" style="flex:1;max-width:160px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px">RAM<br><span style="color:var(--text-muted)">可读写 / 断电即失</span></div>
                <div id="boot-mem-rom" style="flex:1;max-width:160px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px">ROM<br><span style="color:var(--text-muted)">只读 / 持久</span></div>
            </div>
            <div id="boot-mem-ladder" style="display:flex;flex-direction:column;gap:3px;font-family:var(--mono);font-size:12px"></div>
            <div id="boot-mem-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">理解存储的物理基础…</div>
        </div>`);
    setMetrics(0, 0, '按字节寻址');
    const rows = [
        { a:'0x00000', v:'··· IVT/BIOS 数据 ···', c:'var(--text-muted)' },
        { a:'0x07C00', v:'引导扇区被载入处', c:'var(--blue)' },
        { a:'0xB8000', v:'显存（文本模式）', c:'var(--green)' },
        { a:'0xFFFFF', v:'实模式 1MB 上限', c:'var(--text-muted)' }
    ];
    if ($('boot-mem-ladder')) {
        $('boot-mem-ladder').innerHTML = rows.map((r,i) =>
            `<div id="boot-mem-r${i}" style="display:flex;justify-content:space-between;padding:6px 10px;border:1px solid var(--border);border-radius:5px;background:rgba(0,0,0,.25);transition:all .3s"><span>${r.a}</span><span style="color:var(--text-muted)">${r.v}</span></div>`
        ).join('');
    }
    const steps = [
        { t:'RAM：运行时数据驻留，断电丢失', hl:2, fx:() => { if ($('boot-mem-ram')) { $('boot-mem-ram').style.borderColor='var(--blue)'; $('boot-mem-ram').style.background='rgba(0,229,255,.08)'; } } },
        { t:'ROM：只读，固化 BIOS 固件',     hl:3, fx:() => { if ($('boot-mem-rom')) { $('boot-mem-rom').style.borderColor='var(--yellow)'; $('boot-mem-rom').style.background='rgba(234,179,8,.08)'; } } },
        { t:'地址线性递增，每个地址 = 1 字节', hl:[4,5], fx:() => { if ($('boot-mem-r0')) $('boot-mem-r0').style.borderColor='var(--text)'; } },
        { t:'0x7C00 是引导扇区落点',          hl:6, fx:() => { if ($('boot-mem-r1')) { $('boot-mem-r1').style.borderColor='var(--blue)'; $('boot-mem-r1').style.background='rgba(0,229,255,.12)'; } } },
        { t:'0xB8000 是文本显存',             hl:7, fx:() => { if ($('boot-mem-r2')) { $('boot-mem-r2').style.borderColor='var(--green)'; $('boot-mem-r2').style.background='rgba(34,197,94,.12)'; } } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.fx();
        if ($('boot-mem-status')) $('boot-mem-status').textContent = s.t;
        flyBall($('boot-mem-pipe'), { dir:'l2r', label:'B', color:'var(--blue)', dur:'0.7s', top:'50%' });
        setMetrics(i+1, (i+1), '按字节寻址');
    }, spd(450 + i*850)));
    State.setTimeout(() => {
        explain('✓ 段:偏移寻址、显存 0xB8000、堆分配都建立在这张线性内存图上。', 'success');
        if ($('boot-mem-status')) $('boot-mem-status').textContent = '✓ 内存模型已建立';
        codeHL();
        State.setRunning(mod, false);
    }, spd(450 + steps.length*850));
};

/* ===================== M1-03 启动流程 ===================== */
Simulators.bootProcessTopic = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 启动流程 · 引导扇区从何而来 =====', 'info');
    explain('上电 → BIOS 自检 → 读磁盘第 1 扇区(512B)到 0x7C00 → 校验 0xAA55 → 跳转执行。', 'info');
    explain('本节为概念讲解，理解它才看得懂 boot.asm 为何 ORG 0x7C00、结尾为何 dw 0xAA55。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="boot-bp-pipe" class="viz-stage" style="height:40px;margin-bottom:14px"></div>
            <div id="boot-bp-row" style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap"></div>
            <div id="boot-bp-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">等待上电…</div>
        </div>`);
    setMetrics(0, 0, 'BIOS 引导');
    const steps = [
        { k:'上电',       hl:2, c:'var(--blue)' },
        { k:'POST 自检',  hl:3, c:'var(--purple)' },
        { k:'读扇区512B', hl:4, c:'var(--yellow)' },
        { k:'载入0x7C00', hl:5, c:'var(--green)' },
        { k:'校验0xAA55', hl:6, c:'var(--pink)' },
        { k:'jmp 0x7C00', hl:7, c:'var(--red)' }
    ];
    if ($('boot-bp-row')) {
        $('boot-bp-row').innerHTML = steps.map((s,i) =>
            `<div id="boot-bp-${i}" style="min-width:78px;text-align:center;border:1px solid var(--border);border-radius:7px;padding:9px 5px;font-size:11px;color:var(--text-muted);transition:all .3s">${s.k}</div>`
        ).join('<span style="align-self:center;color:var(--text-muted)">▸</span>');
    }
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.k}`, 'info');
        codeHL(s.hl);
        const box = $('boot-bp-' + i);
        if (box) { box.style.borderColor = s.c; box.style.color = s.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('boot-bp-status')) $('boot-bp-status').textContent = s.k;
        flyBall($('boot-bp-pipe'), { dir:'l2r', label:String(i+1), color:s.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, 'BIOS 引导');
    }, spd(450 + i*820)));
    State.setTimeout(() => {
        explain('✓ BIOS 把 512 字节引导扇区交到 0x7C00，控制权正式移交我们的代码。', 'success');
        if ($('boot-bp-status')) $('boot-bp-status').textContent = '✓ 控制权移交 0x7C00';
        codeHL();
        State.setRunning(mod, false);
    }, spd(450 + steps.length*820));
};

/* ===================== M1-04 搭建实模式开发环境 ===================== */
Simulators.installTools = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 搭建实模式开发环境 · NASM + QEMU =====', 'info');
    explain('NASM 是汇编器，QEMU 是模拟器；nasm -f bin 直接产出可引导的纯二进制。', 'info');
    explain('本节为概念讲解，理清工具链角色，后面才能动手编译引导程序。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="boot-it-pipe" class="viz-stage" style="height:40px;margin-bottom:16px"></div>
            <div style="display:flex;gap:14px;justify-content:center;align-items:center;font-size:12px">
                <div id="boot-it-src" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 14px">boot.asm<br><span style="color:var(--text-muted)">汇编源码</span></div>
                <span id="boot-it-a1" style="color:var(--text-muted)">— nasm →</span>
                <div id="boot-it-bin" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 14px">boot.bin<br><span style="color:var(--text-muted)">纯二进制</span></div>
                <span id="boot-it-a2" style="color:var(--text-muted)">— qemu →</span>
                <div id="boot-it-vm" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 14px">虚拟机<br><span style="color:var(--text-muted)">从磁盘启动</span></div>
            </div>
            <div id="boot-it-status" style="margin-top:16px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备工具链…</div>
        </div>`);
    setMetrics(0, 0, '工具链');
    const steps = [
        { t:'nasm -f bin 把汇编翻成纯机器码', hl:2, id:'boot-it-src', a:'boot-it-a1', c:'var(--blue)' },
        { t:'产出 boot.bin（无任何文件头）',   hl:[4], id:'boot-it-bin', a:'boot-it-a2', c:'var(--green)' },
        { t:'qemu 把 boot.bin 当磁盘启动',     hl:3, id:'boot-it-vm', a:null, c:'var(--yellow)' },
        { t:'QEMU 模拟整台 x86 机器并引导',    hl:5, id:'boot-it-vm', a:null, c:'var(--pink)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const box = $(s.id);
        if (box) { box.style.borderColor = s.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if (s.a && $(s.a)) $(s.a).style.color = s.c;
        if ($('boot-it-status')) $('boot-it-status').textContent = s.t;
        flyBall($('boot-it-pipe'), { dir:'l2r', label:String(i+1), color:s.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, '工具链');
    }, spd(450 + i*850)));
    State.setTimeout(() => {
        explain('✓ 工具链就绪：写 .asm → nasm 编译 → QEMU 运行，闭环可验证。', 'success');
        if ($('boot-it-status')) $('boot-it-status').textContent = '✓ 开发环境就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(450 + steps.length*850));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;

/* ===================== M1-05 Hello World 引导程序（实现课） ===================== */
Simulators.helloBootloader = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== Hello World 引导程序 · 第一个能跑的引导扇区 =====', 'info');
    explain('源码 src/boot/boot.asm：ORG 0x7C00 定位、BITS 16、jmp short start 跳过头部。', 'info');
    explain('这是所有后续引导代码的骨架，先把扇区的「壳」立起来。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="boot-hb-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div id="boot-hb-sector" style="border:2px dashed var(--border);border-radius:8px;padding:14px;font-family:var(--mono);font-size:12px;min-height:90px">
                <div id="boot-hb-org" style="color:var(--text-muted);transition:all .3s">[ ORG 0x7C00 ] 定位地址未设置</div>
                <div id="boot-hb-bits" style="color:var(--text-muted);margin-top:6px;transition:all .3s">[ BITS 16 ] 位宽未设置</div>
                <div id="boot-hb-jmp" style="color:var(--text-muted);margin-top:6px;transition:all .3s">[ jmp short start ] 入口跳转未设置</div>
            </div>
            <div id="boot-hb-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">构建引导扇区骨架…</div>
        </div>`);
    setMetrics(0, 0, '512B 扇区');
    const steps = [
        { t:'ORG 0x7C00：告诉汇编器代码将运行在 0x7C00', hl:1, el:'boot-hb-org', txt:'[ ORG 0x7C00 ] ✓ 定位到 BIOS 载入地址', c:'var(--blue)' },
        { t:'BITS 16：实模式下生成 16 位指令', hl:2, el:'boot-hb-bits', txt:'[ BITS 16 ] ✓ 16 位实模式代码', c:'var(--purple)' },
        { t:'定义 CODE_SEG/DATA_SEG 段选择子常量', hl:[4,5], el:null, txt:null, c:'var(--yellow)' },
        { t:'jmp short start + nop：跳过头部进入逻辑', hl:[7,8], el:'boot-hb-jmp', txt:'[ jmp short start ] ✓ 跳转到 start', c:'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.el && $(s.el)) { $(s.el).textContent = s.txt; $(s.el).style.color = s.c; }
        if ($('boot-hb-status')) $('boot-hb-status').textContent = s.t;
        flyBall($('boot-hb-pipe'), { dir:'l2r', label:String(i+1), color:s.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, '512B 扇区');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ 引导扇区骨架完成：定位 + 位宽 + 入口跳转，后续逻辑挂在 start 标签后。', 'success');
        if ($('boot-hb-sector')) $('boot-hb-sector').style.borderColor = 'var(--green)';
        if ($('boot-hb-status')) $('boot-hb-status').textContent = '✓ 引导骨架就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length*900));
};

/* ===================== M1-06 理解实模式 ===================== */
Simulators.realMode = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 理解实模式 · CPU 的初始状态 =====', 'info');
    explain('开机即 16 位实模式：可寻址 1MB、无内存保护、可直接调 BIOS 中断。', 'info');
    explain('本节为概念讲解，它是后面「为什么要切到保护模式」的对照基础。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="boot-rm-pipe" class="viz-stage" style="height:36px;margin-bottom:14px"></div>
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap" id="boot-rm-cards">
                <div id="boot-rm-c0" style="min-width:130px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;color:var(--text-muted);transition:all .3s">16 位指令</div>
                <div id="boot-rm-c1" style="min-width:130px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;color:var(--text-muted);transition:all .3s">20 位地址线 → 1MB</div>
                <div id="boot-rm-c2" style="min-width:130px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;color:var(--text-muted);transition:all .3s">无内存保护</div>
                <div id="boot-rm-c3" style="min-width:130px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;color:var(--text-muted);transition:all .3s">可直调 BIOS 中断</div>
            </div>
            <div id="boot-rm-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">CPU 上电后的初始世界…</div>
        </div>`);
    setMetrics(0, 0, '实模式 1MB');
    const steps = [
        { t:'BITS 16：CPU 默认执行 16 位指令', hl:2, el:'boot-rm-c0', c:'var(--blue)' },
        { t:'仅 20 根地址线，寻址上限 1MB', hl:3, el:'boot-rm-c1', c:'var(--purple)' },
        { t:'无特权级、无内存保护，谁都能改任意地址', hl:5, el:'boot-rm-c2', c:'var(--red)' },
        { t:'可直接 int 0x10 / int 0x13 调用 BIOS', hl:4, el:'boot-rm-c3', c:'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const box = $(s.el);
        if (box) { box.style.borderColor = s.c; box.style.color = s.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('boot-rm-status')) $('boot-rm-status').textContent = s.t;
        flyBall($('boot-rm-pipe'), { dir:'l2r', label:String(i+1), color:s.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, '实模式 1MB');
    }, spd(450 + i*850)));
    State.setTimeout(() => {
        explain('✓ 实模式方便但受限：要 4GB 寻址与保护，就得切到保护模式。', 'success');
        if ($('boot-rm-status')) $('boot-rm-status').textContent = '✓ 实模式特征理解完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(450 + steps.length*850));
};

/* ===================== M1-07 实模式分段内存模型 ===================== */
Simulators.segmentationRealMode = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实模式分段内存模型 · 段×16+偏移 =====', 'info');
    explain('物理地址 = 段寄存器 ×16 + 偏移；CS:IP、DS:SI、SS:SP 各司其职。', 'info');
    explain('本节为概念讲解，看懂它才能读懂 boot.asm 里设置段寄存器的那几行。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="boot-sg-pipe" class="viz-stage" style="height:36px;margin-bottom:14px"></div>
            <div style="text-align:center;font-family:var(--mono);font-size:14px;margin-bottom:14px">
                <span id="boot-sg-seg" style="padding:4px 10px;border:1px solid var(--border);border-radius:6px">段 0x07C0</span>
                <span style="color:var(--text-muted)"> ×16 + </span>
                <span id="boot-sg-off" style="padding:4px 10px;border:1px solid var(--border);border-radius:6px">偏移 0x0000</span>
                <span style="color:var(--text-muted)"> = </span>
                <span id="boot-sg-phys" style="padding:4px 10px;border:1px solid var(--border);border-radius:6px;color:var(--text-muted)">物理 ?</span>
            </div>
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
                <div id="boot-sg-cs" style="min-width:120px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;color:var(--text-muted);transition:all .3s">CS:IP 取指令</div>
                <div id="boot-sg-ds" style="min-width:120px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;color:var(--text-muted);transition:all .3s">DS:SI 取数据</div>
                <div id="boot-sg-ss" style="min-width:120px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;color:var(--text-muted);transition:all .3s">SS:SP 管栈</div>
            </div>
            <div id="boot-sg-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">演示段:偏移寻址…</div>
        </div>`);
    setMetrics(0, 0, '段:偏移');
    const steps = [
        { t:'段寄存器 0x07C0 左移 4 位（×16）', hl:[2,3], fx:() => { if ($('boot-sg-seg')) { $('boot-sg-seg').style.borderColor='var(--blue)'; $('boot-sg-seg').style.color='var(--blue)'; } } },
        { t:'加上偏移 0x0000', hl:5, fx:() => { if ($('boot-sg-off')) { $('boot-sg-off').style.borderColor='var(--yellow)'; $('boot-sg-off').style.color='var(--yellow)'; } } },
        { t:'物理地址 = 0x07C0×16 + 0 = 0x7C00', hl:6, fx:() => { if ($('boot-sg-phys')) { $('boot-sg-phys').textContent='物理 0x7C00'; $('boot-sg-phys').style.color='var(--green)'; $('boot-sg-phys').style.borderColor='var(--green)'; } } },
        { t:'CS/DS/SS 分工：取指令 / 取数据 / 管栈', hl:7, fx:() => { ['boot-sg-cs','boot-sg-ds','boot-sg-ss'].forEach((id,k) => { const e=$(id); if (e) { e.style.borderColor=['var(--blue)','var(--purple)','var(--pink)'][k]; e.style.color=['var(--blue)','var(--purple)','var(--pink)'][k]; } }); } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.fx();
        if ($('boot-sg-status')) $('boot-sg-status').textContent = s.t;
        flyBall($('boot-sg-pipe'), { dir:'l2r', label:String(i+1), color:'var(--blue)', dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, '段:偏移');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ 同一物理地址可由多组段:偏移表示，这正是实模式寻址的核心规则。', 'success');
        if ($('boot-sg-status')) $('boot-sg-status').textContent = '✓ 段:偏移寻址掌握';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length*900));
};

/* ===================== M1-08 改进引导程序与 FAT16 头（实现课） ===================== */
Simulators.improveBootloader = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 改进引导程序 · 铺设 FAT16 BPB 头 =====', 'info');
    explain('源码 src/boot/boot.asm：在扇区开头放 BPB(BIOS Parameter Block)，让 BIOS 认它是合法 FAT 盘。', 'info');
    explain('OEM 标识、每扇区字节数、FAT 份数等字段按 FAT16 规范排布。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="boot-ib-pipe" class="viz-stage" style="height:36px;margin-bottom:14px"></div>
            <div id="boot-ib-fields" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:12px"></div>
            <div id="boot-ib-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">铺设 FAT16 头部…</div>
        </div>`);
    setMetrics(0, 0, 'FAT16 BPB');
    const fields = [
        { n:'OEMIdentifier = "PEACHOS "', hl:2, c:'var(--blue)' },
        { n:'BytesPerSector = 0x200 (512)', hl:3, c:'var(--purple)' },
        { n:'SectorsPerCluster / ReservedSectors', hl:[4,5], c:'var(--yellow)' },
        { n:'FATCopies = 2 / RootDirEntries = 0x40', hl:[6,7], c:'var(--green)' },
        { n:'扩展 BPB：DriveNumber / Signature 0x29', hl:[16,18], c:'var(--pink)' },
        { n:'SystemIDString = "FAT16   "', hl:22, c:'var(--red)' }
    ];
    if ($('boot-ib-fields')) {
        $('boot-ib-fields').innerHTML = fields.map((f,i) =>
            `<div id="boot-ib-f${i}" style="padding:6px 10px;border:1px solid var(--border);border-radius:5px;background:rgba(0,0,0,.25);color:var(--text-muted);transition:all .3s">${f.n}</div>`
        ).join('');
    }
    fields.forEach((f, i) => State.setTimeout(() => {
        explain(`${i+1}. 写入 ${f.n}`, 'info');
        codeHL(f.hl);
        const box = $('boot-ib-f' + i);
        if (box) { box.style.borderColor = f.c; box.style.color = f.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('boot-ib-status')) $('boot-ib-status').textContent = f.n;
        flyBall($('boot-ib-pipe'), { dir:'l2r', label:String(i+1), color:f.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, 'FAT16 BPB');
    }, spd(450 + i*820)));
    State.setTimeout(() => {
        explain('✓ BPB 头就位：真实 BIOS / U 盘会把它当成合法 FAT16 磁盘，这是上真机的前提。', 'success');
        if ($('boot-ib-status')) $('boot-ib-status').textContent = '✓ FAT16 头部完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(450 + fields.length*820));
};

/* ===================== M1-09 准备在真机引导（实现课） ===================== */
Simulators.prepareRealHardware = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 准备在真机引导 · jmp short start + nop =====', 'info');
    explain('源码 src/boot/boot.asm：真实 BIOS 期望扇区开头是 jmp short start 加 nop，正好跳过其后的 BPB 头。', 'info');
    explain('这是从模拟器走向真机时容易忽略、却必须满足的兼容细节。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="boot-pr-pipe" class="viz-stage" style="height:36px;margin-bottom:14px"></div>
            <div style="display:flex;flex-direction:column;gap:6px;font-family:var(--mono);font-size:13px">
                <div id="boot-pr-jmp" style="padding:8px 12px;border:1px solid var(--border);border-radius:6px;color:var(--text-muted);transition:all .3s">jmp short start &nbsp; ; 3 字节短跳</div>
                <div id="boot-pr-nop" style="padding:8px 12px;border:1px solid var(--border);border-radius:6px;color:var(--text-muted);transition:all .3s">nop &nbsp; ; 1 字节占位，凑齐 BPB 偏移</div>
                <div id="boot-pr-bpb" style="padding:8px 12px;border:1px solid var(--border);border-radius:6px;color:var(--text-muted);transition:all .3s">; FAT16 Header（BPB 从此开始）</div>
            </div>
            <div id="boot-pr-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">满足真机 BIOS 的开头约定…</div>
        </div>`);
    setMetrics(0, 0, '真机兼容');
    const steps = [
        { t:'开头 jmp short start：3 字节短跳到真正逻辑', hl:1, el:'boot-pr-jmp', c:'var(--blue)' },
        { t:'紧跟 nop：补足 1 字节，使 BPB 落在固定偏移', hl:2, el:'boot-pr-nop', c:'var(--purple)' },
        { t:'其后即 FAT16 Header，被这条短跳越过', hl:[4,5], el:'boot-pr-bpb', c:'var(--green)' },
        { t:'真机 BIOS 据此识别为可引导磁盘', hl:1, el:'boot-pr-jmp', c:'var(--yellow)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const box = $(s.el);
        if (box) { box.style.borderColor = s.c; box.style.color = s.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('boot-pr-status')) $('boot-pr-status').textContent = s.t;
        flyBall($('boot-pr-pipe'), { dir:'l2r', label:String(i+1), color:s.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, '真机兼容');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ jmp short start + nop 的开头让真机 BIOS 满意，引导扇区可上真实硬件。', 'success');
        if ($('boot-pr-status')) $('boot-pr-status').textContent = '✓ 真机引导前提满足';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length*900));
};

/* ===================== M1-10 写入 U 盘 ===================== */
Simulators.writeUsb = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 写入 U 盘 · 制作启动盘 =====', 'info');
    explain('用 dd 把 boot.bin 直接写进 U 盘的物理扇区 0，使其成为可引导介质。', 'info');
    explain('本节为概念讲解，理解「引导扇区就是磁盘第一个 512 字节」的实际含义。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="boot-wu-pipe" class="viz-stage" style="height:40px;margin-bottom:16px"></div>
            <div style="display:flex;gap:16px;justify-content:center;align-items:center;font-size:12px">
                <div id="boot-wu-bin" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:14px 16px">boot.bin<br><span style="color:var(--text-muted)">512B</span></div>
                <span id="boot-wu-arrow" style="color:var(--text-muted);font-family:var(--mono)">— dd →</span>
                <div id="boot-wu-usb" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:14px 16px">U 盘<br><span id="boot-wu-sec" style="color:var(--text-muted)">扇区0 空</span></div>
            </div>
            <div id="boot-wu-status" style="margin-top:16px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备写盘…</div>
        </div>`);
    setMetrics(0, 0, 'dd 写盘');
    const steps = [
        { t:'读取编译好的 512B boot.bin', hl:3, fx:() => { if ($('boot-wu-bin')) { $('boot-wu-bin').style.borderColor='var(--blue)'; $('boot-wu-bin').style.background='rgba(0,229,255,.08)'; } } },
        { t:'dd if=boot.bin of=/dev/sdX bs=512 count=1', hl:2, fx:() => { if ($('boot-wu-arrow')) $('boot-wu-arrow').style.color='var(--yellow)'; } },
        { t:'写入 U 盘物理扇区 0', hl:4, fx:() => { if ($('boot-wu-sec')) { $('boot-wu-sec').textContent='扇区0 ✓ 已写入'; } if ($('boot-wu-usb')) { $('boot-wu-usb').style.borderColor='var(--green)'; $('boot-wu-usb').style.background='rgba(34,197,94,.08)'; } } },
        { t:'U 盘第 0 扇区成为可引导介质', hl:5, fx:() => { if ($('boot-wu-usb')) $('boot-wu-usb').style.borderColor='var(--green)'; } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.fx();
        if ($('boot-wu-status')) $('boot-wu-status').textContent = s.t;
        flyBall($('boot-wu-pipe'), { dir:'l2r', label:String(i+1), color:'var(--green)', dur:'0.8s', top:'50%' });
        setMetrics(i+1, 512, 'dd 写盘');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ 引导扇区已落到 U 盘扇区 0，插上真机即可从它启动。', 'success');
        if ($('boot-wu-status')) $('boot-wu-status').textContent = '✓ 启动盘制作完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length*900));
};

/* ===================== M1-11 引导启动验证 ===================== */
Simulators.bootingBootloader = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 引导启动验证 · 端到端实测 =====', 'info');
    explain('在真机或 QEMU 上启动，验证 0xAA55 被识别、代码在 0x7C00 执行。', 'info');
    explain('本节为概念讲解，把前面几节串起来确认控制权真的交到了我们手里。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="boot-bb-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div id="boot-bb-list" style="display:flex;flex-direction:column;gap:5px;font-size:12px"></div>
            <div id="boot-bb-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">启动并验证…</div>
        </div>`);
    setMetrics(0, 0, '端到端验证');
    const checks = [
        { t:'插入启动盘 / qemu -hda boot.bin', hl:2 },
        { t:'BIOS 读第 1 扇区 512B 到 0x7C00', hl:3 },
        { t:'检测末尾 2 字节 == 0xAA55', hl:4 },
        { t:'签名匹配 → 跳 0x7C00 执行引导代码', hl:5 },
        { t:'屏幕出现预期输出，验证通过', hl:6 }
    ];
    if ($('boot-bb-list')) {
        $('boot-bb-list').innerHTML = checks.map((c,i) =>
            `<div id="boot-bb-c${i}" style="display:flex;align-items:center;gap:8px;padding:6px 10px;border:1px solid var(--border);border-radius:5px;background:rgba(0,0,0,.25);color:var(--text-muted);transition:all .3s"><span id="boot-bb-m${i}">○</span>${c.t}</div>`
        ).join('');
    }
    checks.forEach((c, i) => State.setTimeout(() => {
        explain(`${i+1}. ${c.t}`, 'info');
        codeHL(c.hl);
        const box = $('boot-bb-c' + i), mk = $('boot-bb-m' + i);
        if (box) { box.style.borderColor = 'var(--green)'; box.style.color = 'var(--text)'; box.style.background = 'rgba(34,197,94,.08)'; }
        if (mk) { mk.textContent = '✓'; mk.style.color = 'var(--green)'; }
        if ($('boot-bb-status')) $('boot-bb-status').textContent = c.t;
        flyBall($('boot-bb-pipe'), { dir:'l2r', label:String(i+1), color:'var(--green)', dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, '端到端验证');
    }, spd(450 + i*820)));
    State.setTimeout(() => {
        explain('✓ 全链路验证通过：BIOS 确实把控制权交给了 0x7C00 处的代码。', 'success');
        if ($('boot-bb-status')) $('boot-bb-status').textContent = '✓ 引导验证成功';
        codeHL();
        State.setRunning(mod, false);
    }, spd(450 + checks.length*820));
};

/* ===================== M1-12 中断向量表(IVT)详解 ===================== */
Simulators.ivtTopic = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 中断向量表(IVT) · 实模式中断机制 =====', 'info');
    explain('实模式下内存最低 1KB 是 IVT：256 个 4 字节(段:偏移)入口。', 'info');
    explain('本节为概念讲解，int n 会跳到第 n 项指向的处理程序。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="boot-iv-pipe" class="viz-stage" style="height:36px;margin-bottom:14px"></div>
            <div id="boot-iv-table" style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;font-family:var(--mono);font-size:11px"></div>
            <div id="boot-iv-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">物理地址 0 起的中断表…</div>
        </div>`);
    setMetrics(0, 0, '256 项 × 4B');
    const entries = [
        { idx:'int 0', a:'0x0000', d:'除零', i:0 },
        { idx:'int 1', a:'0x0004', d:'调试', i:1 },
        { idx:'int 0x10', a:'0x0040', d:'显示服务', i:2 },
        { idx:'int 0x13', a:'0x004C', d:'磁盘服务', i:3 }
    ];
    if ($('boot-iv-table')) {
        $('boot-iv-table').innerHTML = entries.map((e) =>
            `<div id="boot-iv-e${e.i}" style="text-align:center;border:1px solid var(--border);border-radius:6px;padding:8px 4px;background:rgba(0,0,0,.25);color:var(--text-muted);transition:all .3s"><div>${e.idx}</div><div style="font-size:9px;color:var(--text-muted)">@${e.a}</div><div style="font-size:9px">${e.d}</div></div>`
        ).join('');
    }
    const steps = [
        { t:'IVT 位于物理地址 0，占最低 1KB', hl:2, i:0, c:'var(--blue)' },
        { t:'每项 4 字节：2 字节偏移 + 2 字节段', hl:3, i:1, c:'var(--purple)' },
        { t:'int 0x10 → 第 0x10 项 → 显示服务', hl:5, i:2, c:'var(--green)' },
        { t:'int 0x13 → 第 0x13 项 → 磁盘服务', hl:6, i:3, c:'var(--yellow)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const box = $('boot-iv-e' + s.i);
        if (box) { box.style.borderColor = s.c; box.style.color = s.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('boot-iv-status')) $('boot-iv-status').textContent = s.t;
        flyBall($('boot-iv-pipe'), { dir:'l2r', label:String(i+1), color:s.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, (i+1)*4, '256 项 × 4B');
    }, spd(450 + i*850)));
    State.setTimeout(() => {
        explain('✓ IVT 是 int 0x10/0x13 能工作的原理，也是保护模式 IDT 的前身。', 'success');
        if ($('boot-iv-status')) $('boot-iv-status').textContent = '✓ IVT 机制理解完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(450 + steps.length*850));
};

/* ===================== M1-13 实模式自定义中断 ===================== */
Simulators.ownInterruptsReal = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实模式自定义中断 · 挂接自己的 handler =====', 'info');
    explain('直接改写 IVT 某一项指向自己的处理程序，再用 int 触发验证。', 'info');
    explain('本节为概念讲解，亲手体会中断分发机制是如何工作的。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="boot-oi-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div style="display:flex;gap:14px;justify-content:center;align-items:center;font-size:12px;margin-bottom:12px">
                <div id="boot-oi-slot" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px">IVT[0x80]<br><span id="boot-oi-ptr" style="color:var(--text-muted)">未设置</span></div>
                <span style="color:var(--text-muted)">→</span>
                <div id="boot-oi-isr" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px;color:var(--text-muted)">my_isr<br><span style="color:var(--text-muted)">自定义 handler</span></div>
            </div>
            <div id="boot-oi-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">挂接自定义中断…</div>
        </div>`);
    setMetrics(0, 0, '自定义中断');
    const steps = [
        { t:'cli 关中断，保护改表过程', hl:2, fx:() => {} },
        { t:'把 my_isr 偏移写入 IVT[0x80]', hl:3, fx:() => { if ($('boot-oi-ptr')) { $('boot-oi-ptr').textContent='→ my_isr'; $('boot-oi-ptr').style.color='var(--blue)'; } if ($('boot-oi-slot')) $('boot-oi-slot').style.borderColor='var(--blue)'; } },
        { t:'写入段值，并 sti 重新开中断', hl:[4,5], fx:() => { if ($('boot-oi-slot')) $('boot-oi-slot').style.background='rgba(0,229,255,.08)'; } },
        { t:'int 0x80 触发 → CPU 跳到 my_isr', hl:6, fx:() => { if ($('boot-oi-isr')) { $('boot-oi-isr').style.borderColor='var(--green)'; $('boot-oi-isr').style.color='var(--green)'; $('boot-oi-isr').style.background='rgba(34,197,94,.08)'; } } },
        { t:'handler 执行后 iret 返回', hl:[7,8], fx:() => {} }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.fx();
        if ($('boot-oi-status')) $('boot-oi-status').textContent = s.t;
        flyBall($('boot-oi-pipe'), { dir:'l2r', label:String(i+1), color:'var(--blue)', dur:'0.7s', top:'50%' });
        setMetrics(i+1, i+1, '自定义中断');
    }, spd(450 + i*850)));
    State.setTimeout(() => {
        explain('✓ 改写 IVT 项 + int 触发，亲手验证了实模式的中断分发机制。', 'success');
        if ($('boot-oi-status')) $('boot-oi-status').textContent = '✓ 自定义中断挂接成功';
        codeHL();
        State.setRunning(mod, false);
    }, spd(450 + steps.length*850));
};

/* ===================== M1-14 磁盘访问原理 ===================== */
Simulators.diskAccessTopic = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 磁盘访问原理 · 扇区与 int 0x13 =====', 'info');
    explain('BIOS int 0x13 按 CHS/LBA 读扇区；扇区是磁盘最小读写单位(512B)。', 'info');
    explain('本节为概念讲解，为下一节「从硬盘读取」和后面 32 位 ATA 驱动打基础。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="boot-da-pipe" class="viz-stage" style="height:38px;margin-bottom:14px"></div>
            <div id="boot-da-disk" style="display:flex;gap:5px;justify-content:center;margin-bottom:12px"></div>
            <div id="boot-da-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">理解磁盘 I/O…</div>
        </div>`);
    setMetrics(0, 0, '扇区 512B');
    if ($('boot-da-disk')) {
        $('boot-da-disk').innerHTML = [0,1,2,3,4].map((n) =>
            `<div id="boot-da-s${n}" style="width:54px;text-align:center;border:1px solid var(--border);border-radius:6px;padding:10px 4px;font-size:11px;background:rgba(0,0,0,.25);color:var(--text-muted);transition:all .3s">扇区${n}<br><span style="font-size:9px">512B</span></div>`
        ).join('');
    }
    const steps = [
        { t:'扇区 = 磁盘最小读写单位 = 512 字节', hl:2, i:0, c:'var(--blue)' },
        { t:'int 0x13 功能 02 = 读扇区', hl:3, i:1, c:'var(--purple)' },
        { t:'al 指定读取扇区数，CHS 定位位置', hl:[4,5], i:2, c:'var(--yellow)' },
        { t:'数据读入 ES:BX 指向的缓冲区', hl:[6,7], i:3, c:'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const box = $('boot-da-s' + s.i);
        if (box) { box.style.borderColor = s.c; box.style.color = s.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('boot-da-status')) $('boot-da-status').textContent = s.t;
        flyBall($('boot-da-pipe'), { dir:'l2r', label:String(i+1), color:s.c, dur:'0.7s', top:'50%' });
        setMetrics(i+1, (i+1)*512, '扇区 512B');
    }, spd(450 + i*850)));
    State.setTimeout(() => {
        explain('✓ 磁盘以 512B 扇区为单位、用 int 0x13 读取，这是所有磁盘驱动的起点。', 'success');
        if ($('boot-da-status')) $('boot-da-status').textContent = '✓ 磁盘访问原理掌握';
        codeHL();
        State.setRunning(mod, false);
    }, spd(450 + steps.length*850));
};

/* ===================== M1-15 从硬盘读取(实模式)（实现课） ===================== */
Simulators.readingDisk = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 从硬盘读取 · ATA/LBA 装载内核 =====', 'info');
    explain('源码 src/boot/boot.asm 的 ata_lba_read：引导扇区仅 512B，需用 ATA 把内核从后续扇区读进内存。', 'info');
    explain('向 ATA 端口分次发送 LBA 与扇区数，轮询状态后用 insw 批量读入。', 'info');
    viz(`
        <div style="padding:18px">
            <div id="boot-rd-pipe" class="viz-stage" style="height:40px;margin-bottom:14px"></div>
            <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:12px" id="boot-rd-ports"></div>
            <div class="mini-progress" style="margin-bottom:10px"><div id="boot-rd-bar" class="mini-progress-fill" style="width:0%"></div></div>
            <div id="boot-rd-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备读盘…</div>
        </div>`);
    setMetrics(0, 0, 'O(扇区数)');
    const ports = [
        { p:'0x1F6', d:'选盘+LBA高8位' },
        { p:'0x1F2', d:'扇区总数' },
        { p:'0x1F3-5', d:'LBA其余位' },
        { p:'0x1F7', d:'命令0x20/状态' },
        { p:'0x1F0', d:'insw 数据口' }
    ];
    if ($('boot-rd-ports')) {
        $('boot-rd-ports').innerHTML = ports.map((p,i) =>
            `<div id="boot-rd-p${i}" style="min-width:92px;text-align:center;border:1px solid var(--border);border-radius:7px;padding:9px 5px;font-family:var(--mono);font-size:11px;color:var(--text-muted);transition:all .3s">${p.p}<br><span style="font-size:9px">${p.d}</span></div>`
        ).join('');
    }
    const steps = [
        { t:'选主盘并发送 LBA 高 8 位到 0x1F6', hl:[2,7], i:0, c:'var(--blue)' },
        { t:'发送要读的扇区总数到 0x1F2', hl:[11,13], i:1, c:'var(--purple)' },
        { t:'分次把 LBA 其余位发到 0x1F3-0x1F5', hl:[17,33], i:2, c:'var(--yellow)' },
        { t:'发读命令 0x20 到 0x1F7，轮询 BSY/DRQ', hl:[36,49], i:3, c:'var(--pink)' },
        { t:'rep insw 每扇区读 256 字到内存', hl:[52,54], i:4, c:'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const box = $('boot-rd-p' + s.i);
        if (box) { box.style.borderColor = s.c; box.style.color = s.c; box.style.background = 'rgba(255,255,255,.05)'; }
        if ($('boot-rd-bar')) $('boot-rd-bar').style.width = Math.round(((i+1)/steps.length)*100) + '%';
        if ($('boot-rd-status')) $('boot-rd-status').textContent = s.t;
        flyBall($('boot-rd-pipe'), { dir:'l2r', label:String(i+1), color:s.c, dur:'0.75s', top:'50%' });
        setMetrics(i+1, (i+1)*256, 'O(扇区数)');
    }, spd(500 + i*900)));
    State.setTimeout(() => {
        explain('✓ 内核已从磁盘后续扇区读入内存，引导加载器完成「加载第二阶段」的核心动作。', 'success');
        if ($('boot-rd-bar')) $('boot-rd-bar').style.width = '100%';
        if ($('boot-rd-status')) $('boot-rd-status').textContent = '✓ 读盘完成，内核就位';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length*900));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
