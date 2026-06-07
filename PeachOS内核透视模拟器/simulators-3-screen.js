/**
 * 模块三 · 文本显示与中断 —— 主面板模拟器
 *
 * 知识点（与 data.js screen.topics 的 simulate 字段一一对应）：
 *   textMode / writeScreen / idtExplained / implementIdt /
 *   inOutFunctions / picExplained / picImplementation / enableInterrupts
 *
 * codeHL(n) 的 n 对齐 codes/code-3-screen.js 对应 code 字符串的「面板相对行号」(第1行=1)。
 * 框架 API 由 simulators-common.js 全局提供：viz/setMetrics/codeHL/spd 等。
 */

// ===== M3-01 文本模式详解（概念课）=====
Simulators.textMode = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 文本模式详解 =====', 'info');
    explain('VGA 文本模式：显存从物理地址 0xB8000 起，80 列 × 25 行。', 'info');
    explain('每个字符单元占 2 字节：低字节存 ASCII，高字节存颜色属性。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:10px">显存 0xB8000 — 每格 2 字节 (字符 + 颜色)</div>
            <div id="tm-grid" style="display:grid;grid-template-columns:repeat(10,1fr);gap:3px;margin-bottom:14px"></div>
            <div id="tm-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备写入显存…</div>
        </div>`);
    if ($('tm-grid')) {
        let cells = '';
        for (let i = 0; i < 30; i++) cells += `<div id="tm-c-${i}" style="aspect-ratio:1;background:rgba(0,0,0,.35);border:1px solid var(--border);border-radius:4px;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:13px;color:var(--text-muted)">·</div>`;
        $('tm-grid').innerHTML = cells;
    }
    setMetrics(0, '0xB8000', '80×25');
    const word = 'PEACHOS';
    const steps = [
        { hl: [3, 4], t: '约定：VGA_WIDTH=80, VGA_HEIGHT=25' },
        { hl: [7, 8], t: '每格 cell = (颜色<<8) | ASCII，共 2 字节' },
        { hl: [11, 12], t: '偏移 offset = row*80 + col，定位字符位置' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('tm-status')) $('tm-status').textContent = s.t;
        setMetrics(i + 1, '0xB8000', '80×25');
    }, spd(500 + i * 850)));
    // 逐字写入显存网格
    State.setTimeout(() => {
        explain('④ 把字符串逐字写入 0xB8000：屏幕立即显示。', 'info');
        codeHL([7, 8]);
        word.split('').forEach((ch, i) => State.setTimeout(() => {
            const c = $('tm-c-' + i);
            if (c) { c.textContent = ch; c.style.color = 'var(--green)'; c.style.background = 'rgba(34,197,94,.18)'; c.classList.add('bounce-in'); }
            if ($('tm-status')) $('tm-status').textContent = `写入 '${ch}' 到 0xB8000 + ${i * 2}`;
        }, spd(i * 260)));
    }, spd(500 + steps.length * 850));
    State.setTimeout(() => {
        explain('✓ 文本模式即「往显存填字节」，无需任何驱动。', 'success');
        if ($('tm-status')) $('tm-status').textContent = '✓ 显示完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length * 850 + word.length * 260 + 400));
};

// ===== M3-02 写屏幕 Hello World（src/kernel.c）=====
Simulators.writeScreen = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 写屏幕 Hello World =====', 'info');
    explain('内核第一次「说话」：把字符按 (颜色<<8|字符) 写进显存。', 'info');
    explain('terminal_writechar 推进光标，print 逐字符输出整串。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:16px;align-items:flex-start">
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">📺 VGA 屏幕</div>
                    <div id="ws-screen" style="background:#000;border:2px solid var(--border);border-radius:6px;padding:10px;min-height:90px;font-family:var(--mono);font-size:15px;color:#22c55e;letter-spacing:2px"></div>
                </div>
                <div style="min-width:120px">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">光标</div>
                    <div id="ws-cursor" style="font-family:var(--mono);font-size:12px;color:var(--blue)">row=0 col=0</div>
                </div>
            </div>
            <div id="ws-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备打印…</div>
        </div>`);
    setMetrics(0, 0, 'O(n)');
    const text = 'Hello World';
    explain('① video_mem 指向显存基址，terminal_row/col 记录光标。', 'info');
    codeHL([1, 3]);
    State.setTimeout(() => {
        explain('② terminal_make_char：高 8 位颜色 | 低 8 位字符。', 'info');
        codeHL([5, 9]);
        if ($('ws-status')) $('ws-status').textContent = '合成显存字 (colour<<8)|c';
    }, spd(900));
    State.setTimeout(() => {
        explain('③ print 调用 strlen 后逐字符 terminal_writechar。', 'info');
        codeHL([46, 54]);
        if ($('ws-status')) $('ws-status').textContent = 'print() 逐字符输出';
    }, spd(1800));
    // 逐字符打印动画
    State.setTimeout(() => {
        codeHL([18, 41]);
        text.split('').forEach((ch, i) => State.setTimeout(() => {
            if ($('ws-screen')) $('ws-screen').textContent += ch;
            if ($('ws-cursor')) $('ws-cursor').textContent = `row=0 col=${i + 1}`;
            if ($('ws-status')) $('ws-status').textContent = `terminal_writechar('${ch}') → col+1`;
            setMetrics(i + 1, i + 1, 'O(n)');
        }, spd(i * 230)));
    }, spd(2700));
    State.setTimeout(() => {
        explain('✓ 屏幕显示 "Hello World"，内核成功输出。', 'success');
        if ($('ws-status')) $('ws-status').textContent = '✓ 打印完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(2700 + text.length * 230 + 400));
};

// ===== M3-03 中断描述符表(IDT)详解（概念课）=====
Simulators.idtExplained = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 中断描述符表(IDT)详解 =====', 'info');
    explain('保护模式用 IDT 取代实模式 IVT：每项从 4 字节扩到 8 字节。', 'info');
    explain('表项含偏移高低位、段选择子、类型/特权属性。', 'info');
    viz(`
        <div style="padding:16px">
            <div id="idt-pipe" class="viz-stage" style="height:40px;margin-bottom:14px"></div>
            <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">IDT 表项 (8 字节) 字段分解</div>
            <div id="idt-fields" style="display:flex;gap:4px;flex-wrap:wrap"></div>
            <div id="idt-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">CPU 收到中断 n → 查 IDT 第 n 项</div>
        </div>`);
    setMetrics(0, '8 字节/项', '256 项');
    const fields = [
        { n: 'offset_1', d: '偏移低16位', c: 'var(--blue)', hl: [4] },
        { n: 'selector', d: '段选择子', c: 'var(--purple)', hl: [5] },
        { n: 'zero', d: '保留', c: 'var(--text-muted)', hl: [6] },
        { n: 'type_attr', d: '类型+DPL+P', c: 'var(--yellow)', hl: [7] },
        { n: 'offset_2', d: '偏移高16位', c: 'var(--green)', hl: [8] }
    ];
    fields.forEach((f, i) => State.setTimeout(() => {
        explain(`字段 ${i + 1}：${f.n} —— ${f.d}`, 'info');
        codeHL(f.hl);
        if ($('idt-fields')) {
            const e = document.createElement('div');
            e.className = 'bounce-in';
            e.style.cssText = `flex:1;min-width:70px;text-align:center;background:rgba(0,0,0,.3);border-top:3px solid ${f.c};border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px`;
            e.innerHTML = `${f.n}<br><small style="color:${f.c}">${f.d}</small>`;
            $('idt-fields').appendChild(e);
        }
        flyBall($('idt-pipe'), { dir: 'l2r', label: String(i + 1), color: f.c, dur: '0.6s' });
        setMetrics(i + 1, '8 字节/项', '256 项');
    }, spd(500 + i * 800)));
    State.setTimeout(() => {
        explain('⑥ 拼出 offset_2:offset_1 得到处理函数地址并跳转。', 'info');
        codeHL([13]);
        if ($('idt-status')) $('idt-status').textContent = 'handler = (offset_2<<16) | offset_1';
    }, spd(500 + fields.length * 800));
    State.setTimeout(() => {
        explain('✓ IDT 是保护模式下「中断号→处理函数」的查找表。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + fields.length * 800 + 800));
};

// ===== M3-04 实现 IDT（src/idt/idt.c）=====
Simulators.implementIdt = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 实现 IDT =====', 'info');
    explain('idt_set 填充单个门，idt_init 建整张表并用 lidt 装载。', 'info');
    explain('每个向量先挂统一入口，再为 0 号、0x80、异常、时钟单独注册。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:16px">
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">IDT 表（256 项）</div>
                    <div id="ii-table" style="display:grid;grid-template-columns:repeat(8,1fr);gap:2px"></div>
                </div>
            </div>
            <div class="mini-progress" style="margin-top:14px"><div id="ii-bar" class="mini-progress-fill"></div></div>
            <div id="ii-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备初始化 IDT…</div>
        </div>`);
    if ($('ii-table')) {
        let cells = '';
        for (let i = 0; i < 32; i++) cells += `<div id="ii-e-${i}" style="aspect-ratio:1;background:rgba(0,0,0,.35);border:1px solid var(--border);border-radius:3px;font-size:8px;display:flex;align-items:center;justify-content:center;color:var(--text-muted)">${i}</div>`;
        $('ii-table').innerHTML = cells;
    }
    setMetrics(0, 0, 'O(N)');
    const steps = [
        { hl: [4, 7], t: 'idt_set：偏移拆高低 16 位填入门描述符', act: () => {} },
        { hl: [13, 15], t: 'idt_init：memset 清零 + 设置 limit/base', act: () => { for (let i = 0; i < 32; i++) { const e = $('ii-e-' + i); if (e) { e.style.background = 'rgba(0,0,0,.5)'; } } } },
        { hl: [17, 20], t: '循环为每个向量挂统一入口', act: () => { for (let i = 0; i < 32; i++) State.setTimeout(() => { const e = $('ii-e-' + i); if (e) { e.style.background = 'rgba(0,229,255,.18)'; e.style.borderColor = 'var(--blue)'; } }, spd(i * 40)); } },
        { hl: [22, 23], t: '0 号挂除零、0x80 挂系统调用门', act: () => { [0].forEach(i => { const e = $('ii-e-' + i); if (e) { e.style.background = 'rgba(239,68,68,.25)'; e.style.borderColor = 'var(--red)'; e.textContent = '0!'; } }); } },
        { hl: [30], t: '0x20 注册时钟中断回调', act: () => {} },
        { hl: [32], t: 'idt_load：lidt 把 IDTR 装入 CPU', act: () => {} }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('ii-status')) $('ii-status').textContent = s.t;
        if ($('ii-bar')) $('ii-bar').style.width = Math.round(((i + 1) / steps.length) * 100) + '%';
        s.act();
        setMetrics(i + 1, (i + 1) * 32, 'O(N)');
    }, spd(500 + i * 950)));
    State.setTimeout(() => {
        explain('✓ IDT 已装载，CPU 收到中断就能找到对应处理程序。', 'success');
        if ($('ii-status')) $('ii-status').textContent = '✓ lidt 完成，IDT 生效';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length * 950));
};

// ===== M3-05 实现 in/out 端口函数（src/io/io.asm）=====
Simulators.inOutFunctions = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 in/out 端口函数 =====', 'info');
    explain('x86 用 in/out 指令读写硬件端口，封装成 C 可调的 insb/outb 等。', 'info');
    explain('参数从栈取（[ebp+8] 端口号、[ebp+12] 值），返回值放 eax。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
                <div style="text-align:center;min-width:70px"><div style="font-size:26px">🧠</div><div style="font-size:11px">CPU</div></div>
                <div id="io-pipe" class="viz-stage" style="flex:1;height:44px"></div>
                <div style="text-align:center;min-width:70px"><div style="font-size:26px">🔌</div><div style="font-size:11px" id="io-dev">端口设备</div></div>
            </div>
            <div id="io-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">选择 in / out 操作…</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    const steps = [
        { hl: [1, 7], t: 'insb：读端口 1 字节 → al', dir: 'r2l', label: 'in', color: 'var(--green)' },
        { hl: [9, 15], t: 'insw：读端口 1 字(2字节) → ax', dir: 'r2l', label: 'in', color: 'var(--green)' },
        { hl: [17, 24], t: 'outb：写 1 字节 al → 端口', dir: 'l2r', label: 'out', color: 'var(--blue)' },
        { hl: [26, 33], t: 'outw：写 1 字 ax → 端口', dir: 'l2r', label: 'out', color: 'var(--blue)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('io-status')) $('io-status').textContent = s.t;
        flyBall($('io-pipe'), { dir: s.dir, label: s.label, color: s.color, dur: '0.8s' });
        setMetrics(i + 1, i + 1, 'O(1)');
    }, spd(500 + i * 1100)));
    State.setTimeout(() => {
        explain('✓ 有了 in/out 封装，PIC、磁盘、键盘等驱动才能与硬件通信。', 'success');
        if ($('io-status')) $('io-status').textContent = '✓ 端口 I/O 就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length * 1100));
};

// ===== M3-06 可编程中断控制器(PIC)详解（概念课）=====
Simulators.picExplained = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 可编程中断控制器(PIC)详解 =====', 'info');
    explain('8259 PIC 把硬件 IRQ0~15 汇集后上报给 CPU。', 'info');
    explain('默认 IRQ 映射到 0x08~0x0F，与 CPU 异常冲突，必须重映射。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
                <div style="text-align:center;min-width:60px"><div style="font-size:22px">⌨️</div><div style="font-size:10px">IRQ1键盘</div></div>
                <div style="text-align:center;min-width:60px"><div style="font-size:22px">⏰</div><div style="font-size:10px">IRQ0时钟</div></div>
                <div id="pic-pipe" class="viz-stage" style="flex:1;height:40px"></div>
                <div style="text-align:center;min-width:70px"><div style="font-size:24px">🎛️</div><div style="font-size:10px">PIC</div></div>
                <div id="pic-pipe2" class="viz-stage" style="flex:1;height:40px"></div>
                <div style="text-align:center;min-width:60px"><div style="font-size:24px">🧠</div><div style="font-size:10px">CPU</div></div>
            </div>
            <div id="pic-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">重映射前：IRQ → 0x08~0x0F（冲突！）</div>
        </div>`);
    setMetrics(0, '0x20/0x21', '主从级联');
    const steps = [
        { hl: [10], t: 'ICW1：向 0x20 写 0x11 开始初始化', color: 'var(--yellow)' },
        { hl: [12], t: 'ICW2：把主 PIC 基址重映射到 0x20 起', color: 'var(--blue)' },
        { hl: [14, 15], t: 'ICW3/ICW4：级联与 8086 模式', color: 'var(--purple)' },
        { hl: [17], t: '处理完中断须发 EOI(0x20)', color: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('pic-status')) $('pic-status').textContent = s.t;
        flyBall($('pic-pipe'), { dir: 'l2r', label: 'IRQ', color: s.color, dur: '0.6s' });
        State.setTimeout(() => flyBall($('pic-pipe2'), { dir: 'l2r', label: 'INT', color: s.color, dur: '0.6s' }), spd(300));
        setMetrics(i + 1, '0x20/0x21', '主从级联');
    }, spd(500 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 重映射后 IRQ 落在 0x20~0x2F，与异常不再冲突。', 'success');
        if ($('pic-status')) $('pic-status').textContent = '✓ IRQ → 0x20~0x2F（已重映射）';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length * 1000));
};

// ===== M3-07 PIC 实现（src/idt/idt.c 发 EOI）=====
Simulators.picImplementation = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== PIC 实现 =====', 'info');
    explain('中断处理流程：切内核页表 → 调回调 → 切回任务页表 → 发 EOI。', 'info');
    explain('EOI(0x20) 不发，PIC 就不再上报同类中断——键盘会"卡死"。', 'info');
    viz(`
        <div style="padding:16px">
            <div id="pi-steps" style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px"></div>
            <div id="pi-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="pi-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">中断到达 interrupt_handler…</div>
        </div>`);
    setMetrics(0, 0, 'EOI=0x20');
    const steps = [
        { hl: [10], t: 'kernel_page()：切到内核页表', color: 'var(--purple)' },
        { hl: [11, 15], t: '有回调则保存现场并调用回调', color: 'var(--blue)' },
        { hl: [17], t: 'task_page()：切回任务页表', color: 'var(--yellow)' },
        { hl: [18], t: 'outb(0x20,0x20)：发 EOI 通知 PIC', color: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('pi-steps')) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${s.color};border-radius:0 6px 6px 0;padding:6px 10px;font-size:12px`;
            e.textContent = `${i + 1}. ${s.t}`;
            $('pi-steps').appendChild(e);
        }
        flyBall($('pi-pipe'), { dir: i === 3 ? 'l2r' : 'r2l', label: i === 3 ? 'EOI' : 'INT', color: s.color, dur: '0.7s' });
        if ($('pi-status')) $('pi-status').textContent = s.t;
        setMetrics(i + 1, i === 3 ? 'EOI已发' : '处理中', 'EOI=0x20');
    }, spd(500 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 发出 EOI 后 PIC 可继续上报中断，硬件中断持续工作。', 'success');
        if ($('pi-status')) $('pi-status').textContent = '✓ EOI 已发，PIC 解除屏蔽';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length * 1000));
};

// ===== M3-08 实现开中断函数（src/idt/idt.asm sti/cli）=====
Simulators.enableInterrupts = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现开中断函数 =====', 'info');
    explain('enable_interrupts 执行 sti 置 EFLAGS.IF=1，开始响应可屏蔽中断。', 'info');
    explain('disable_interrupts 执行 cli 清 IF=0，进入临界区屏蔽中断。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="text-align:center;margin-bottom:14px">
                <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">EFLAGS.IF 中断标志位</div>
                <div id="ei-flag" style="display:inline-block;padding:14px 30px;border-radius:10px;font-family:var(--mono);font-size:20px;background:rgba(239,68,68,.2);border:2px solid var(--red);color:var(--red)">IF = 0 (关)</div>
            </div>
            <div id="ei-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="ei-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">初始：中断关闭</div>
        </div>`);
    setMetrics(0, 'IF=0', 'sti/cli');
    State.setTimeout(() => {
        explain('① 内核初始化期间保持关中断，避免半成品状态被打断。', 'info');
        codeHL([6, 8]);
        if ($('ei-status')) $('ei-status').textContent = 'disable_interrupts → cli';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 初始化完成，调用 enable_interrupts 执行 sti。', 'info');
        codeHL([2, 4]);
        if ($('ei-flag')) { $('ei-flag').textContent = 'IF = 1 (开)'; $('ei-flag').style.background = 'rgba(34,197,94,.2)'; $('ei-flag').style.borderColor = 'var(--green)'; $('ei-flag').style.color = 'var(--green)'; $('ei-flag').classList.add('node-flash'); }
        if ($('ei-status')) $('ei-status').textContent = 'enable_interrupts → sti，IF=1';
        setMetrics(1, 'IF=1', 'sti/cli');
    }, spd(1600));
    State.setTimeout(() => {
        explain('③ 此后键盘、时钟等 IRQ 才能被 CPU 响应。', 'info');
        codeHL([2, 4]);
        ['IRQ0', 'IRQ1', 'IRQ'].forEach((l, i) => State.setTimeout(() => flyBall($('ei-pipe'), { dir: 'l2r', label: l, color: 'var(--green)', dur: '0.7s' }), spd(i * 350)));
        if ($('ei-status')) $('ei-status').textContent = '中断已开放，IRQ 可被响应';
        setMetrics(2, 'IF=1', 'sti/cli');
    }, spd(2600));
    State.setTimeout(() => {
        explain('✓ sti/cli 是中断使能的总开关，临界区用 cli 保护。', 'success');
        if ($('ei-status')) $('ei-status').textContent = '✓ 中断使能机制就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(4000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
