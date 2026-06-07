/**
 * 模块八 · 键盘驱动 —— 主面板模拟器
 *
 * 知识点（与 data.js keyboard.topics 的 simulate 字段一一对应）：
 *   keyboardAccessPmode / virtualKeyboardLayer / ps2Driver1 / improveIdtDesign /
 *   cleanerInterruptHandlers / changeCurrentProcess / ps2Driver2 /
 *   keyFromBufferUserland / putcharCommand / backspaceTerminal / reviseStreamReader
 *
 * codeHL(n) 对齐 codes/code-8-keyboard.js 对应 code 字符串的「面板相对行号」(第 1 行=1)。
 * DOM id 统一用 kb 前缀避免冲突；所有 DOM 访问均做 if($('id')) 防御。
 */

// ===== M8-01 理解保护模式键盘访问（概念课）=====
Simulators.keyboardAccessPmode = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 理解保护模式键盘访问 =====', 'info');
    explain('键盘是 PS2 设备，经 8042 控制器接入；按键经 PIC 触发 IRQ1(中断 0x21)。', 'info');
    explain('数据端口 0x60 给出的是「扫描码」而非 ASCII，需软件查表转换。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;align-items:center;margin-bottom:14px">
                <div id="kb-ap-key" style="min-width:78px;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-size:12px">⌨️<br><b>按键</b></div>
                <div id="kb-ap-ctrl" style="min-width:96px;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:11px">PS2 控制器<br><span style="color:var(--text-dim)">0x60/0x64</span></div>
                <div id="kb-ap-pic" style="min-width:78px;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:11px">PIC<br><span style="color:var(--text-dim)">IRQ1</span></div>
                <div id="kb-ap-cpu" style="min-width:96px;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:11px">CPU<br><span style="color:var(--text-dim)">中断 0x21</span></div>
            </div>
            <div id="kb-ap-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="kb-ap-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备演示一次按键的硬件路径…</div>
        </div>`);
    setMetrics(0, '0x60', 'IRQ1');
    const steps = [
        { hl: [7, 8], t: '用户按下一个键 → 键盘产生「扫描码」', box: 'kb-ap-key', c: 'var(--blue)', s: '按键产生扫描码' },
        { hl: [3, 4], t: 'PS2 控制器把扫描码放进数据端口 0x60', box: 'kb-ap-ctrl', c: 'var(--purple)', s: '扫描码进 0x60' },
        { hl: [6], t: 'PS2 经 PIC 拉起 IRQ1 → CPU 收到中断 0x21', box: 'kb-ap-pic', c: 'var(--yellow)', s: 'PIC 触发 IRQ1' },
        { hl: [9, 11], t: 'CPU 进中断：inb(0x60) 读扫描码、查表转 ASCII、入缓冲', box: 'kb-ap-cpu', c: 'var(--green)', s: '读 0x60 → 转 ASCII' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).style.color = s.c; $(s.box).classList.add('node-flash'); }
        if ($('kb-ap-pipe')) flyBall($('kb-ap-pipe'), { dir: 'l2r', label: i === 2 ? 'IRQ1' : String(i + 1), color: s.c, dur: '0.7s' });
        if ($('kb-ap-status')) $('kb-ap-status').textContent = s.s;
        setMetrics(i + 1, '0x60', 'IRQ1');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 记牢三点：数据在 0x60、IRQ1=中断 0x21、拿到的是扫描码需自行转 ASCII。', 'success');
        if ($('kb-ap-status')) $('kb-ap-status').textContent = '✓ 键盘硬件访问路径已厘清';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M8-02 创建虚拟键盘层（src/keyboard/keyboard.c）=====
Simulators.virtualKeyboardLayer = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 创建虚拟键盘层 =====', 'info');
    explain('仿照 VFS 思路抽象 struct keyboard(init 函数 + 名字 + next 指针)。', 'info');
    explain('用链表 head/last 注册多种键盘驱动，具体 PS2 驱动挂上来即可。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">键盘驱动链表 head → … → last</div>
            <div id="kb-vl-list" style="display:flex;align-items:center;gap:6px;margin-bottom:12px;min-height:56px"></div>
            <div id="kb-vl-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="kb-vl-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">链表为空…</div>
        </div>`);
    if ($('kb-vl-list')) $('kb-vl-list').innerHTML = '<span style="color:var(--text-muted);font-family:var(--mono);font-size:12px">head = 0（空）</span>';
    setMetrics(0, 0, '链表');
    function node(label, color) {
        return `<div style="display:inline-flex;flex-direction:column;align-items:center;padding:8px 12px;background:rgba(0,0,0,.3);border:2px solid ${color};border-radius:8px;font-family:var(--mono);font-size:11px;color:${color}"><b>${label}</b><span style="font-size:9px;color:var(--text-dim)">init() + name</span></div>`;
    }
    const steps = [
        { hl: [2, 4], t: 'keyboard_init：取得 classic_init() 返回的驱动结构', s: 'keyboard_init 启动' },
        { hl: [10, 14], t: 'keyboard_insert：先校验 init != 0（必须有初始化函数）', s: '校验驱动合法' },
        { hl: [21, 25], t: '链表为空 → 该驱动成为 head 与 last', s: '首个驱动入链' },
        { hl: [27, 29], t: 'res = keyboard->init()：调用驱动自身初始化', s: '调用驱动 init()' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('kb-vl-pipe')) flyBall($('kb-vl-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--blue)', dur: '0.7s' });
        if (i === 2 && $('kb-vl-list')) $('kb-vl-list').innerHTML = node('Classic (head/last)', 'var(--green)');
        if (i === 3 && $('kb-vl-list')) { const el = $('kb-vl-list'); el.innerHTML = node('Classic ✓已初始化', 'var(--purple)'); }
        if ($('kb-vl-status')) $('kb-vl-status').textContent = s.s;
        setMetrics(i + 1, i >= 2 ? 1 : 0, '链表');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 虚拟键盘层 = 抽象结构 + 注册链表，可扩展挂接多种键盘驱动。', 'success');
        if ($('kb-vl-status')) $('kb-vl-status').textContent = '✓ 虚拟键盘层建立完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M8-03 创建 PS2 键盘驱动(上)（src/keyboard/classic.c）=====
Simulators.ps2Driver1 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 创建 PS2 键盘驱动(上) =====', 'info');
    explain('准备扫描码→ASCII 映射表 keyboard_scan_set_one（数组索引=扫描码）。', 'info');
    explain('定义 classic_keyboard 结构，init 里启用 PS2 第一端口并注册 IRQ1。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">扫描码 → ASCII 映射表（前几项）</div>
            <div id="kb-d1-tbl" style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:12px"></div>
            <div id="kb-d1-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="kb-d1-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备初始化 PS2 驱动…</div>
        </div>`);
    const cells = [{ s: '0x02', c: '1' }, { s: '0x03', c: '2' }, { s: '0x10', c: 'Q' }, { s: '0x11', c: 'W' }, { s: '0x1E', c: 'A' }, { s: '0x1F', c: 'S' }];
    if ($('kb-d1-tbl')) $('kb-d1-tbl').innerHTML = cells.map((x, i) => `<div id="kb-d1-c-${i}" style="min-width:54px;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;padding:6px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">${x.s}<br><b>${x.c}</b></div>`).join('');
    setMetrics(0, 0, '0x64');
    const steps = [
        { hl: [2, 7], t: '定义 keyboard_scan_set_one[]：扫描码作下标，值为 ASCII', s: '映射表就位', light: true },
        { hl: [11, 14], t: 'classic_keyboard 结构：name="Classic"、init=classic_keyboard_init', s: '驱动结构定义', light: false },
        { hl: [18, 19], t: 'init 里 idt_register_interrupt_callback 注册 IRQ1(0x21) 回调', s: '注册 IRQ1 回调', light: false },
        { hl: [21, 22], t: 'outb(0x64, 0xAE)：向 PS2 控制器发命令，启用第一端口', s: '启用 PS2 第一端口', light: false }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.light) cells.forEach((x, k) => { const el = $('kb-d1-c-' + k); if (el) { el.style.borderColor = 'var(--blue)'; el.style.color = 'var(--blue)'; el.classList.add('node-flash'); } });
        if ($('kb-d1-pipe')) flyBall($('kb-d1-pipe'), { dir: 'l2r', label: i === 3 ? '0xAE' : String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('kb-d1-status')) $('kb-d1-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '0x64');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ PS2 驱动上半就绪：映射表 + 启用端口 + 注册 IRQ1，等待中断处理(下半)。', 'success');
        if ($('kb-d1-status')) $('kb-d1-status').textContent = '✓ PS2 驱动(上) 初始化完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M8-04 改进 IDT 设计（src/idt/idt.c）=====
Simulators.improveIdtDesign = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 改进 IDT 设计 =====', 'info');
    explain('把"每个中断手写汇编"改造成「统一汇编 wrapper → C 回调表」。', 'info');
    explain('interrupt_callbacks[] 按中断号存 C 函数指针，键盘等 IRQ 可干净注册。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;align-items:center;margin-bottom:14px">
                <div id="kb-id-wrap" style="min-width:110px;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:11px">汇编 wrapper<br><span style="color:var(--text-dim)">保存现场</span></div>
                <div id="kb-id-pipe" class="viz-stage" style="flex:1;height:36px"></div>
                <div id="kb-id-tbl" style="min-width:130px;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:11px">interrupt_callbacks[]<br><span style="color:var(--text-dim)">C 回调表</span></div>
            </div>
            <div id="kb-id-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备分发一次中断…</div>
        </div>`);
    setMetrics(0, 0, 'O(1) 分发');
    const steps = [
        { hl: [5, 7], t: 'interrupt_handler：所有中断的 wrapper 统一跳到这里', box: 'kb-id-wrap', c: 'var(--blue)', s: '进统一 C 分发器' },
        { hl: [8, 11], t: '查 interrupt_callbacks[interrupt]，非空则保存现场后调用', box: 'kb-id-tbl', c: 'var(--purple)', s: '查表分发 C 回调' },
        { hl: [13, 14], t: 'task_page() 切回任务页表，outb(0x20,0x20) 发 EOI', box: null, c: 'var(--yellow)', s: '收尾发 EOI' },
        { hl: [18, 25], t: 'idt_register_interrupt_callback：把某号中断 C 回调登记进表', box: 'kb-id-tbl', c: 'var(--green)', s: '注册中断回调' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).style.color = s.c; $(s.box).classList.add('node-flash'); }
        if ($('kb-id-pipe')) flyBall($('kb-id-pipe'), { dir: i === 3 ? 'r2l' : 'l2r', label: i === 3 ? 'reg' : String(i + 1), color: s.c, dur: '0.7s' });
        if ($('kb-id-status')) $('kb-id-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(1) 分发');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 中断处理解耦成 wrapper + C 回调表，新增 IRQ 处理只需注册一个函数。', 'success');
        if ($('kb-id-status')) $('kb-id-status').textContent = '✓ IDT 设计改进完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M8-05 更优雅地创建中断处理（src/idt/idt.asm）=====
Simulators.cleanerInterruptHandlers = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 更优雅地创建中断处理 =====', 'info');
    explain('用 NASM 宏 %macro + %rep 批量生成 0~511 号中断 wrapper，消除重复汇编。', 'info');
    explain('每个 wrapper 压入中断号后统一 call interrupt_handler，再建向量表。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">%rep 512 展开生成 int0 … int511</div>
            <div id="kb-ci-grid" style="display:grid;grid-template-columns:repeat(8,1fr);gap:3px;margin-bottom:12px"></div>
            <div id="kb-ci-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="kb-ci-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备宏展开…</div>
        </div>`);
    if ($('kb-ci-grid')) { let h = ''; for (let i = 0; i < 24; i++) h += `<div id="kb-ci-g-${i}" style="aspect-ratio:1.6;background:rgba(0,0,0,.35);border:1px solid var(--border);border-radius:3px;display:flex;align-items:center;justify-content:center;font-size:8px;color:var(--text-muted);font-family:var(--mono)">int${i}</div>`; $('kb-ci-grid').innerHTML = h; }
    setMetrics(0, 0, '512 个');
    const steps = [
        { hl: [2, 4], t: '%macro interrupt 1：定义带参数的中断 wrapper 模板', s: '定义宏模板', fill: [0, 1, 2] },
        { hl: [6, 9], t: 'pushad 保存现场，push 中断号，call interrupt_handler', s: 'wrapper 体：保存+分发', fill: [3, 4, 5, 6, 7] },
        { hl: [16, 20], t: '%rep 512 循环：为 0~511 每个中断各展开一个 wrapper', s: '批量展开 512 个', fill: 'all' },
        { hl: [27, 32], t: 'interrupt_pointer_table：再 %rep 把每个 wrapper 地址填进向量表', s: '生成中断向量表', fill: 'all' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const targets = s.fill === 'all' ? Array.from({ length: 24 }, (_, k) => k) : s.fill;
        targets.forEach(k => { const el = $('kb-ci-g-' + k); if (el) { el.style.borderColor = i === 3 ? 'var(--green)' : 'var(--blue)'; el.style.color = i === 3 ? 'var(--green)' : 'var(--blue)'; el.classList.add('node-flash'); } });
        if ($('kb-ci-pipe')) flyBall($('kb-ci-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('kb-ci-status')) $('kb-ci-status').textContent = s.s;
        setMetrics(i + 1, i >= 2 ? 512 : (i + 1), '512 个');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 宏 + 循环自动生成全部中断 wrapper 与向量表，告别手写重复汇编。', 'success');
        if ($('kb-ci-status')) $('kb-ci-status').textContent = '✓ 中断处理工程化完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M8-06 改变当前进程（src/task/process.c）=====
Simulators.changeCurrentProcess = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 改变当前进程 =====', 'info');
    explain('全局指针 current_process 是多任务上下文的锚点。', 'info');
    explain('键盘中断、系统调用都靠它知道该把输入投递给谁、读谁的栈。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">processes[] 进程表 + current_process 指针</div>
            <div id="kb-cp-table" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:12px"></div>
            <div id="kb-cp-cur" style="text-align:center;padding:10px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:13px;margin-bottom:10px">current_process = <b style="color:var(--text-muted)">0（无）</b></div>
            <div id="kb-cp-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备切换当前进程…</div>
        </div>`);
    if ($('kb-cp-table')) { let h = ''; for (let i = 0; i < 4; i++) h += `<div id="kb-cp-t-${i}" style="text-align:center;background:rgba(0,0,0,.35);border:1px solid var(--border);border-radius:5px;padding:10px;font-size:10px;color:var(--text-muted);font-family:var(--mono)">proc[${i}]</div>`; $('kb-cp-table').innerHTML = h; }
    setMetrics(0, 0, '进程表');
    function setCur(id, color) { if ($('kb-cp-cur')) { $('kb-cp-cur').innerHTML = `current_process = <b style="color:${color}">proc[${id}]</b>`; $('kb-cp-cur').style.borderColor = color; $('kb-cp-cur').classList.add('node-flash'); } const el = $('kb-cp-t-' + id); if (el) { el.style.borderColor = color; el.style.color = color; el.classList.add('node-flash'); } }
    const steps = [
        { hl: [2, 4], t: 'current_process=0、processes[] 进程表初始为空', s: '定义全局锚点', act: null },
        { hl: [7, 10], t: 'process_current()：直接返回 current_process', s: 'process_current 读锚点', act: null },
        { hl: [23, 26], t: 'process_switch(proc[1])：把 current_process 指向 proc[1]', s: '切换到 proc[1]', act: () => setCur(1, 'var(--green)') },
        { hl: [23, 26], t: '再 process_switch(proc[3])：当前进程改为 proc[3]', s: '切换到 proc[3]', act: () => setCur(3, 'var(--purple)') }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.act) s.act();
        if ($('kb-cp-status')) $('kb-cp-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '进程表');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ current_process 随调度移动，中断与系统调用据此锁定服务对象。', 'success');
        if ($('kb-cp-status')) $('kb-cp-status').textContent = '✓ 当前进程锚点机制就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M8-07 创建 PS2 键盘驱动(下)（src/keyboard/classic.c）=====
Simulators.ps2Driver2 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 创建 PS2 键盘驱动(下) =====', 'info');
    explain('注册到 IRQ1 的中断回调：读 0x60 扫描码 → 查表转 ASCII → 压入缓冲。', 'info');
    explain('松开键(0x80 位)忽略；CapsLock 翻转大小写状态。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:8px;align-items:center;margin-bottom:14px;flex-wrap:wrap">
                <div id="kb-d2-port" style="min-width:80px;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px">端口 0x60<br><span id="kb-d2-scan" style="color:var(--text-dim)">scan=?</span></div>
                <div style="color:var(--text-dim)">→</div>
                <div id="kb-d2-map" style="min-width:96px;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px">查表转 ASCII<br><span id="kb-d2-char" style="color:var(--text-dim)">char=?</span></div>
                <div style="color:var(--text-dim)">→</div>
                <div id="kb-d2-buf" style="min-width:96px;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px">键盘缓冲<br><span id="kb-d2-bufc" style="color:var(--text-dim)">空</span></div>
            </div>
            <div id="kb-d2-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="kb-d2-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">等待 IRQ1 中断…</div>
        </div>`);
    setMetrics(0, 0, 'IRQ1');
    const steps = [
        { hl: [17, 19], t: 'IRQ1 触发：kernel_page 后 insb(0x60) 读扫描码(如 0x1E=A)', s: '读扫描码 0x1E', act: () => { if ($('kb-d2-scan')) $('kb-d2-scan').innerHTML = 'scan=<b style="color:var(--blue)">0x1E</b>'; if ($('kb-d2-port')) $('kb-d2-port').style.borderColor = 'var(--blue)'; } },
        { hl: [21, 22], t: '检查 0x80 位：是松开(抬键)事件就直接 return 忽略', s: '过滤松开事件', act: null },
        { hl: [31, 31], t: 'classic_keyboard_scancode_to_char 查表得 ASCII，未开大写锁转小写', s: '转成字符 a', act: () => { if ($('kb-d2-char')) $('kb-d2-char').innerHTML = "char=<b style='color:var(--purple)'>'a'</b>"; if ($('kb-d2-map')) $('kb-d2-map').style.borderColor = 'var(--purple)'; } },
        { hl: [32, 32], t: 'c != 0 → keyboard_push(c) 压入当前进程键盘缓冲', s: "'a' 入缓冲", act: () => { if ($('kb-d2-bufc')) $('kb-d2-bufc').innerHTML = "<b style='color:var(--green)'>[ a ]</b>"; if ($('kb-d2-buf')) { $('kb-d2-buf').style.borderColor = 'var(--green)'; $('kb-d2-buf').classList.add('node-flash'); } } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.act) s.act();
        if ($('kb-d2-pipe')) flyBall($('kb-d2-pipe'), { dir: 'l2r', label: i === 0 ? '0x1E' : (i === 3 ? 'a' : String(i + 1)), color: ['var(--blue)', 'var(--yellow)', 'var(--purple)', 'var(--green)'][i], dur: '0.7s' });
        if ($('kb-d2-status')) $('kb-d2-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'IRQ1');
    }, spd(600 + i * 1100)));
    State.setTimeout(() => {
        explain('✓ IRQ1 回调闭环：扫描码→ASCII→入当前进程缓冲，键盘真正可用。', 'success');
        if ($('kb-d2-status')) $('kb-d2-status').textContent = '✓ PS2 驱动(下) 中断处理完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1100));
};

// ===== M8-08 用户态从键盘缓冲取键（src/keyboard/keyboard.c）=====
Simulators.keyFromBufferUserland = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 用户态从键盘缓冲取键 =====', 'info');
    explain('键盘缓冲是环形队列：中断在 tail 端 push，用户从 head 端 pop。', 'info');
    explain('keyboard_pop 取出最早的字符返回，是 getkey 系统调用的取数端。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">进程键盘环形缓冲（head 取 / tail 存）</div>
            <div id="kb-kb-ring" style="display:flex;gap:4px;margin-bottom:8px"></div>
            <div id="kb-kb-ptr" style="font-family:var(--mono);font-size:11px;color:var(--text-dim);margin-bottom:12px">head=0  tail=0</div>
            <div id="kb-kb-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="kb-kb-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">缓冲为空…</div>
        </div>`);
    const buf = ['', '', '', '', '', ''];
    function render(headIdx) { if ($('kb-kb-ring')) $('kb-kb-ring').innerHTML = buf.map((c, i) => `<div id="kb-kb-r-${i}" style="min-width:40px;text-align:center;background:rgba(0,0,0,.35);border:2px solid ${i === headIdx ? 'var(--yellow)' : 'var(--border)'};border-radius:5px;padding:10px;font-family:var(--mono);font-size:13px;color:${c ? 'var(--green)' : 'var(--text-muted)'}">${c || '·'}</div>`).join(''); }
    render(-1);
    setMetrics(0, 0, '环形缓冲');
    const steps = [
        { hl: [8, 10], t: '中断侧 keyboard_push：在 tail 端写入 "h","i"，tail++', s: 'push h,i（tail 端）', act: () => { buf[0] = 'h'; buf[1] = 'i'; render(-1); if ($('kb-kb-ptr')) $('kb-kb-ptr').textContent = 'head=0  tail=2'; } },
        { hl: [16, 19], t: 'keyboard_pop：算 head%size，读出 buffer[head]', s: 'pop 读 head 处', act: () => { render(0); } },
        { hl: [20, 20], t: '若为 0x00 说明空则返回 0；此处取出 "h"', s: "取出 'h'", act: () => { if ($('kb-kb-pipe')) flyBall($('kb-kb-pipe'), { dir: 'r2l', label: 'h', color: 'var(--green)', dur: '0.7s' }); } },
        { hl: [22, 24], t: '取走后清位、head++，下次 pop 拿到 "i"', s: "清位 head++ → 下个是 'i'", act: () => { buf[0] = ''; render(1); if ($('kb-kb-ptr')) $('kb-kb-ptr').textContent = 'head=1  tail=2'; } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.act) s.act();
        if ($('kb-kb-status')) $('kb-kb-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '环形缓冲');
    }, spd(600 + i * 1100)));
    State.setTimeout(() => {
        explain('✓ push/pop 分居 tail/head 形成环形队列，getkey 即调 keyboard_pop 取键。', 'success');
        if ($('kb-kb-status')) $('kb-kb-status').textContent = '✓ 用户态取键流程完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1100));
};

// ===== M8-09 实现 putchar 命令（src/isr80h/io.c）=====
Simulators.putcharCommand = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 putchar 命令 =====', 'info');
    explain('putchar 系统调用：从用户栈取一个字符，写到终端当前光标处。', 'info');
    explain('配合 getkey 就能做出「输入即回显」的交互终端。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;align-items:center;margin-bottom:14px">
                <div id="kb-pc-stack" style="min-width:120px;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:11px">用户栈[0]<br><span id="kb-pc-arg" style="color:var(--text-dim)">arg=?</span></div>
                <div id="kb-pc-pipe" class="viz-stage" style="flex:1;height:36px"></div>
                <div id="kb-pc-term" style="min-width:120px;background:#000;border:2px solid var(--border);border-radius:6px;padding:12px;font-family:var(--mono);font-size:13px;color:#ddd;text-align:left">终端：<span id="kb-pc-out" style="color:var(--green)"></span><span style="color:var(--text-dim)">_</span></div>
            </div>
            <div id="kb-pc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">等待 putchar 调用…</div>
        </div>`);
    setMetrics(0, 0, 'int 0x80');
    const steps = [
        { hl: [2, 5], t: '回顾 getkey：keyboard_pop 取字符，转 int 返回用户', s: 'getkey 取得字符', act: null },
        { hl: [9, 11], t: 'putchar：task_get_stack_item(task,0) 取用户栈第 0 项(字符)', s: '从用户栈取字符', act: () => { if ($('kb-pc-arg')) $('kb-pc-arg').innerHTML = "arg=<b style='color:var(--blue)'>'A'</b>"; if ($('kb-pc-stack')) $('kb-pc-stack').style.borderColor = 'var(--blue)'; } },
        { hl: [12, 12], t: 'terminal_writechar(c, 15)：把字符写到显存光标处', s: '写到终端光标处', act: () => { if ($('kb-pc-out')) $('kb-pc-out').textContent = 'A'; if ($('kb-pc-term')) $('kb-pc-term').style.borderColor = 'var(--green)'; } },
        { hl: [13, 13], t: 'return 0：命令完成，光标已前移一格', s: 'putchar 返回', act: null }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.act) s.act();
        if ($('kb-pc-pipe')) flyBall($('kb-pc-pipe'), { dir: 'l2r', label: i === 2 ? 'A' : String(i + 1), color: i === 2 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('kb-pc-status')) $('kb-pc-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'int 0x80');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ putchar 取单字符写屏，与 getkey 配对即得逐字符输入回显。', 'success');
        if ($('kb-pc-status')) $('kb-pc-status').textContent = '✓ putchar 命令实现完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M8-10 实现终端退格（src/kernel.c）=====
Simulators.backspaceTerminal = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现终端退格 =====', 'info');
    explain('退格三步：光标回退一格 → 写空格擦除 → 再回退一格停在原位。', 'info');
    explain('还要处理行首边界：col=0 时回退到上一行末尾。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">终端文本行（█ = 光标位置）</div>
            <div id="kb-bs-line" style="background:#000;border:2px solid var(--border);border-radius:6px;padding:14px;font-family:var(--mono);font-size:16px;letter-spacing:2px;color:#ddd;margin-bottom:12px;min-height:24px">ABC<span style="color:var(--yellow)">█</span></div>
            <div id="kb-bs-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="kb-bs-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">已输入 "ABC"，准备退格…</div>
        </div>`);
    setMetrics(0, 0, '退格');
    function setLine(html) { if ($('kb-bs-line')) $('kb-bs-line').innerHTML = html; }
    const steps = [
        { hl: [4, 7], t: '边界检查：row=0 且 col=0 才直接返回；当前可退', s: '边界检查通过', act: null },
        { hl: [15, 15], t: 'terminal_col -= 1：光标回退一格(指向 C)', s: '光标回退到 C', act: () => setLine('AB<span style="color:var(--yellow)">C</span>') },
        { hl: [16, 16], t: "terminal_writechar(' ')：写空格擦除 C(内部使 col 再 +1)", s: '空格擦除 C', act: () => setLine('AB<span style="color:var(--text-dim)"> </span><span style="color:var(--yellow)">█</span>') },
        { hl: [17, 17], t: 'terminal_col -= 1：再回退，光标停在被删位置', s: '光标停在删除处', act: () => setLine('AB<span style="color:var(--yellow)">█</span>') }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.act) s.act();
        if ($('kb-bs-pipe')) flyBall($('kb-bs-pipe'), { dir: 'r2l', label: '⌫', color: 'var(--red)', dur: '0.6s' });
        if ($('kb-bs-status')) $('kb-bs-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '退格');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 回退-擦除-再回退三步加行首边界处理，终端输入可删改。', 'success');
        if ($('kb-bs-status')) $('kb-bs-status').textContent = '✓ 终端退格实现完成（"ABC"→"AB"）';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M8-11 修订流读取器（src/disk/streamer.c）=====
Simulators.reviseStreamReader = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 修订流读取器 =====', 'info');
    explain('disk_stream 按字节偏移读盘，但磁盘按 512B 扇区读，需处理跨扇区。', 'info');
    explain('修订点：跨扇区时只读到边界，剩余部分递归读下一扇区。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">读取请求跨越扇区边界（每扇区 512B）</div>
            <div style="display:flex;gap:6px;margin-bottom:8px">
                <div id="kb-sr-sec0" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:12px;font-family:var(--mono);font-size:11px">扇区 N<br><span style="color:var(--text-dim)">offset…511</span></div>
                <div id="kb-sr-sec1" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:12px;font-family:var(--mono);font-size:11px">扇区 N+1<br><span style="color:var(--text-dim)">0…剩余</span></div>
            </div>
            <div id="kb-sr-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="kb-sr-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备读取跨扇区数据…</div>
        </div>`);
    setMetrics(0, 0, 'O(扇区数)');
    const steps = [
        { hl: [4, 7], t: 'sector=pos/512、offset=pos%512，判断 offset+total 是否溢出扇区', s: '算扇区与偏移', box: null, c: 'var(--blue)' },
        { hl: [10, 13], t: 'overflow → total_to_read 削减到「只读到本扇区边界」', s: '本次读到边界', box: 'kb-sr-sec0', c: 'var(--yellow)' },
        { hl: [15, 21], t: 'disk_read_block 读整扇区到 buf，再从 offset 拷出需要字节', s: '读扇区 N 拷出', box: 'kb-sr-sec0', c: 'var(--purple)' },
        { hl: [23, 27], t: 'pos += 已读；仍 overflow → 递归读扇区 N+1 的剩余部分', s: '递归读扇区 N+1', box: 'kb-sr-sec1', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).style.color = s.c; $(s.box).classList.add('node-flash'); }
        if ($('kb-sr-pipe')) flyBall($('kb-sr-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('kb-sr-status')) $('kb-sr-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(扇区数)');
    }, spd(600 + i * 1100)));
    State.setTimeout(() => {
        explain('✓ 跨扇区拆成「读到边界 + 递归读余下」，流读取器健壮，ELF 大文件加载可靠。', 'success');
        if ($('kb-sr-status')) $('kb-sr-status').textContent = '✓ 流读取器修订完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1100));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
