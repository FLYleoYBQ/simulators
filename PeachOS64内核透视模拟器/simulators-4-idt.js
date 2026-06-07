/**
 * 模块四 · 中断系统（IDT / IRQ）—— 主面板模拟器（64 位）
 *
 * 知识点（与 data.js idt.topics 的 simulate 字段一一对应）：
 *   idtExplained64 / idtSet64 / idtInit64 / interruptHandler64 /
 *   idtLoadAsm / irqMask / clockInterrupt / isr80hGate
 *
 * codeHL(n) 对齐 codes/code-4-idt.js 对应 code 字符串的「面板相对行号」。
 * DOM id 一律用 idt- 前缀，避免与其他模块冲突。
 */

// ===== M4-01 64 位 IDT 详解（概念课）=====
Simulators.idtExplained64 = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 64 位 IDT 详解 =====', 'info');
    explain('长模式中断门 = 16 字节，是 32 位（8 字节）门的两倍。', 'info');
    explain('64 位 handler 地址被拆成 offset_1/2/3 三段，外加 IST 栈索引。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">中断门描述符布局（16 字节）</div>
            <div id="idt-fields" style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:14px"></div>
            <div id="idt-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备拆解 16 字节门…</div>
        </div>`);
    const fields = [
        { n: 'offset_1', d: '[15:0]', c: 'var(--blue)' },
        { n: 'selector', d: '0x18', c: 'var(--purple)' },
        { n: 'ist', d: '栈索引', c: 'var(--yellow)' },
        { n: 'type_attr', d: '0x8E/0xEE', c: 'var(--pink)' },
        { n: 'offset_2', d: '[31:16]', c: 'var(--blue)' },
        { n: 'offset_3', d: '[63:32]', c: 'var(--green)' }
    ];
    if ($('idt-fields')) {
        $('idt-fields').innerHTML = fields.map((f, i) =>
            `<div id="idt-f-${i}" style="flex:1;min-width:80px;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--border);border-top:3px solid ${f.c};border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;opacity:.35;transition:all .3s">${f.n}<br><b style="color:${f.c}">${f.d}</b></div>`).join('');
    }
    setMetrics(0, '16 字节', '6 字段');
    const steps = [
        { hl: [3], t: 'offset_1：handler 地址低 16 位', i: 0 },
        { hl: [4], t: 'selector：长模式代码段选择子 0x18', i: 1 },
        { hl: [5], t: 'ist：中断栈表索引（64 位新增）', i: 2 },
        { hl: [6], t: 'type_attr：0x8E 中断门 / 0xEE 陷阱门(Ring3)', i: 3 },
        { hl: [7], t: 'offset_2：handler 地址中 16 位', i: 4 },
        { hl: [8], t: 'offset_3：handler 地址高 32 位（凑齐 64 位地址）', i: 5 }
    ];
    steps.forEach((s, k) => State.setTimeout(() => {
        explain(`${k + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const el = $('idt-f-' + s.i);
        if (el) { el.style.opacity = '1'; el.classList.add('node-flash'); }
        if ($('idt-status')) $('idt-status').textContent = s.t;
        setMetrics(k + 1, '16 字节', '6 字段');
    }, spd(500 + k * 800)));
    State.setTimeout(() => {
        explain('✓ 16 字节门把 64 位 handler 地址分三段存放，是 64 位中断的基础。', 'success');
        if ($('idt-status')) $('idt-status').textContent = '✓ 中断门结构解析完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length * 800));
};

// ===== M4-02 填充中断门 idt_set（src/idt/idt.c）=====
Simulators.idtSet64 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 填充中断门 idt_set =====', 'info');
    explain('把 64 位 handler 地址按位拆进 offset_1/2/3 三个字段。', 'info');
    explain('按中断号选门类型：CPU 异常用 0x8E，其余（含系统调用）用 0xEE。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">handler = 0xFFFF8000_12345678</div>
            <div id="idt-pipe" class="viz-stage" style="height:40px;margin-bottom:12px"></div>
            <div style="display:flex;gap:6px;margin-bottom:12px">
                <div id="idt-o1" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px">offset_1<br><b>?</b></div>
                <div id="idt-o2" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px">offset_2<br><b>?</b></div>
                <div id="idt-o3" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px">offset_3<br><b>?</b></div>
                <div id="idt-ta" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px">type_attr<br><b>?</b></div>
            </div>
            <div id="idt-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备拆地址…</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    const steps = [
        { hl: [6], t: 'offset_1 = addr & 0xFFFF = 0x5678', el: 'idt-o1', v: '0x5678', c: 'var(--blue)' },
        { hl: [7, 8], t: 'selector = 0x18（长模式码段），ist = 0', el: null, v: null, c: 'var(--purple)' },
        { hl: [10, 13], t: 'interrupt_no<=0x31 → type_attr = 0x8E（中断门）', el: 'idt-ta', v: '0x8E', c: 'var(--pink)' },
        { hl: [16], t: 'offset_2 = (addr>>16) & 0xFFFF = 0x1234', el: 'idt-o2', v: '0x1234', c: 'var(--blue)' },
        { hl: [17], t: 'offset_3 = (addr>>32) = 0xFFFF8000', el: 'idt-o3', v: '0xFFFF8000', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        flyBall($('idt-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if (s.el && $(s.el)) {
            const b = $(s.el).querySelector('b');
            if (b) b.textContent = s.v;
            $(s.el).style.borderColor = s.c;
            $(s.el).classList.add('node-flash');
        }
        if ($('idt-status')) $('idt-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'O(1)');
    }, spd(500 + i * 900)));
    State.setTimeout(() => {
        explain('✓ handler 地址三段就位、门类型设定，该中断号已可被 CPU 识别。', 'success');
        if ($('idt-status')) $('idt-status').textContent = '✓ 中断门填充完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length * 900));
};

// ===== M4-03 初始化 IDT 并 lidt（src/idt/idt.c）=====
Simulators.idtInit64 = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 初始化 IDT 并 lidt =====', 'info');
    explain('memset 清表 → 填 idtr（界限+64 位基址）→ 批量绑定 512 项 → lidt 装载。', 'info');
    explain('特殊绑定：0 号除零、0x80 系统调用、0x20 时钟中断。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">IDT 表（512 项，每项 16 字节）</div>
            <div id="idt-table" style="display:grid;grid-template-columns:repeat(16,1fr);gap:2px;margin-bottom:12px"></div>
            <div id="idt-idtr" style="display:flex;gap:10px;font-family:var(--mono);font-size:12px;margin-bottom:10px">
                <div id="idt-limit" style="padding:6px 12px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px">limit = ?</div>
                <div id="idt-base" style="padding:6px 12px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px">base = ?</div>
            </div>
            <div id="idt-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备清表…</div>
        </div>`);
    if ($('idt-table')) {
        let h = '';
        for (let i = 0; i < 48; i++) h += `<div id="idt-c-${i}" style="aspect-ratio:1;background:rgba(0,0,0,.35);border:1px solid var(--border);border-radius:2px"></div>`;
        $('idt-table').innerHTML = h;
    }
    setMetrics(0, 0, '512 项');
    State.setTimeout(() => {
        explain('① memset 把整张 IDT 清零。', 'info');
        codeHL([4]);
        if ($('idt-status')) $('idt-status').textContent = 'memset(idt_descriptors, 0, ...)';
        for (let i = 0; i < 48; i++) State.setTimeout(() => { const e = $('idt-c-' + i); if (e) { e.style.background = 'rgba(0,0,0,.5)'; e.style.borderColor = 'var(--text-muted)'; } }, spd(i * 16));
    }, spd(500));
    State.setTimeout(() => {
        explain('② 填 idtr_descriptor：limit = 大小-1，base = 表的 64 位地址。', 'info');
        codeHL([5, 6]);
        if ($('idt-limit')) { $('idt-limit').textContent = 'limit = 8191'; $('idt-limit').style.borderColor = 'var(--blue)'; $('idt-limit').style.color = 'var(--blue)'; }
        if ($('idt-base')) { $('idt-base').textContent = 'base = &idt'; $('idt-base').style.borderColor = 'var(--blue)'; $('idt-base').style.color = 'var(--blue)'; }
        if ($('idt-status')) $('idt-status').textContent = 'idtr.limit/base 已填好（64 位基址）';
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 循环 idt_set 把每个中断绑到 interrupt_pointer_table 包装例程。', 'info');
        codeHL([8, 11]);
        if ($('idt-status')) $('idt-status').textContent = '批量绑定 512 个中断包装例程';
        for (let i = 0; i < 48; i++) State.setTimeout(() => { const e = $('idt-c-' + i); if (e) { e.style.background = 'rgba(0,229,255,.2)'; e.style.borderColor = 'var(--blue)'; } }, spd(i * 20));
        setMetrics(512, 512, '512 项');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 特殊绑定：0 号除零、0x80 系统调用、0x20 时钟。', 'info');
        codeHL([13, 21]);
        [0, 32, 16].forEach((idx, k) => State.setTimeout(() => {
            const e = $('idt-c-' + idx);
            if (e) { e.style.background = 'rgba(236,72,153,.25)'; e.style.borderColor = 'var(--pink)'; e.classList.add('node-flash'); }
        }, spd(k * 300)));
        if ($('idt-status')) $('idt-status').textContent = 'idt_set(0/0x80) + 时钟回调 0x20';
    }, spd(4100));
    State.setTimeout(() => {
        explain('⑤ idt_load(&idtr) → lidt 装载，中断系统正式上线。', 'info');
        codeHL([23]);
        if ($('idt-status')) $('idt-status').textContent = '✓ lidt 装载完成，中断已启用';
    }, spd(5100));
    State.setTimeout(() => {
        explain('✓ IDT 构建并装载完毕，CPU 收到中断会查这张表分发处理。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(5900));
};

// ===== M4-04 通用中断分发 interrupt_handler（src/idt/idt.c）=====
Simulators.interruptHandler64 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 通用中断分发 interrupt_handler =====', 'info');
    explain('汇编包装例程先保存 rax/rbx…/r8~r15 现场，再调 C 的 interrupt_handler。', 'info');
    explain('流程：切内核页表 → 存任务现场 → 调回调 → 切回任务页 → 发 EOI。', 'info');
    viz(`
        <div style="padding:16px">
            <div id="idt-flow" style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:14px">
                <div id="idt-s0" style="flex:1;text-align:center;padding:10px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px">内核页表<br>kernel_page</div>
                <div id="idt-s1" style="flex:1;text-align:center;padding:10px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px">保存现场<br>r8~r15</div>
                <div id="idt-s2" style="flex:1;text-align:center;padding:10px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px">调用回调</div>
                <div id="idt-s3" style="flex:1;text-align:center;padding:10px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px">切回任务页<br>task_page</div>
                <div id="idt-s4" style="flex:1;text-align:center;padding:10px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px">发 EOI<br>0x20</div>
            </div>
            <div id="idt-pipe" class="viz-stage" style="height:38px;margin-bottom:10px"></div>
            <div id="idt-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">中断到来…</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    const steps = [
        { hl: [4], t: 'kernel_page：切到内核页表（访问内核数据）', el: 'idt-s0', c: 'var(--blue)' },
        { hl: [7], t: 'task_current_save_state：保存当前任务 64 位现场', el: 'idt-s1', c: 'var(--purple)' },
        { hl: [8], t: 'interrupt_callbacks[interrupt]：调用该中断的回调', el: 'idt-s2', c: 'var(--yellow)' },
        { hl: [11], t: 'task_page：切回被中断任务的页表', el: 'idt-s3', c: 'var(--green)' },
        { hl: [12], t: 'outb(0x20,0x20)：向主 PIC 发 EOI', el: 'idt-s4', c: 'var(--pink)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        flyBall($('idt-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($(s.el)) { $(s.el).style.background = 'rgba(0,229,255,.15)'; $(s.el).style.borderColor = s.c; $(s.el).classList.add('node-flash'); }
        if ($('idt-status')) $('idt-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'O(1)');
    }, spd(500 + i * 900)));
    State.setTimeout(() => {
        explain('✓ 中断分发中枢完成一轮：现场无损保存、回调执行、PIC 解锁。', 'success');
        if ($('idt-status')) $('idt-status').textContent = '✓ 中断处理完成，恢复任务';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length * 900));
};

// ===== M4-05 idt_load 装载 IDTR（src/idt/idt.asm）=====
Simulators.idtLoadAsm = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== idt_load 装载 IDTR =====', 'info');
    explain('汇编 idt_load 按 System V AMD64 从 rdi 取 IDTR 描述符地址。', 'info');
    explain('lidt 指令把「界限+64 位基址」装入 CPU 的 IDTR 寄存器。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
                <div id="idt-rdi" style="flex:1;text-align:center;padding:12px 6px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:11px">rdi<br><b>idtr 地址</b></div>
                <div style="color:var(--text-muted)">→</div>
                <div id="idt-rbx" style="flex:1;text-align:center;padding:12px 6px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:11px">rbx<br><b>?</b></div>
                <div style="color:var(--text-muted)">→</div>
                <div id="idt-reg" style="flex:1.2;text-align:center;padding:12px 6px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:11px">IDTR<br><b>未装载</b></div>
            </div>
            <div id="idt-pipe" class="viz-stage" style="height:38px;margin-bottom:10px"></div>
            <div id="idt-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备执行 idt_load…</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    const steps = [
        { hl: [3], t: 'mov rbx, rdi：把 IDTR 描述符地址搬到 rbx', el: 'idt-rbx', v: 'idtr 地址', c: 'var(--blue)' },
        { hl: [4], t: 'lidt [rbx]：装载界限+64 位基址到 IDTR', el: 'idt-reg', v: '✓ 已装载', c: 'var(--green)' },
        { hl: [5], t: 'ret：返回，此后 CPU 按 IDT 查门分发中断', el: null, v: null, c: 'var(--purple)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        flyBall($('idt-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if (s.el && $(s.el)) {
            const b = $(s.el).querySelector('b');
            if (b) b.textContent = s.v;
            $(s.el).style.borderColor = s.c;
            $(s.el).style.background = 'rgba(0,229,255,.12)';
            $(s.el).classList.add('node-flash');
        }
        if ($('idt-status')) $('idt-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'O(1)');
    }, spd(600 + i * 950)));
    State.setTimeout(() => {
        explain('✓ IDTR 已就位，中断描述符表正式生效。', 'success');
        if ($('idt-status')) $('idt-status').textContent = '✓ lidt 完成，IDT 已激活';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 950));
};

// ===== M4-06 IRQ 屏蔽与开启（src/idt/irq.c）=====
Simulators.irqMask = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== IRQ 屏蔽与开启 =====', 'info');
    explain('64 位版把 IRQ 开关拆成独立 irq.c：按 IRQ 号定位主/从 PIC 端口。', 'info');
    explain('读掩码 → 改对应位 → 写回，精确开关单条 IRQ。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">IRQ_enable(IRQ 10) 执行过程</div>
            <div id="idt-flow" style="display:flex;align-items:center;gap:8px;margin-bottom:14px">
                <div id="idt-dec" style="flex:1;text-align:center;padding:10px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px;font-family:var(--mono)">IRQ10 ≥ 8 ?</div>
                <div id="idt-port" style="flex:1;text-align:center;padding:10px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px;font-family:var(--mono)">port = ?</div>
                <div id="idt-read" style="flex:1;text-align:center;padding:10px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px;font-family:var(--mono)">insb 读掩码</div>
                <div id="idt-write" style="flex:1;text-align:center;padding:10px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px;font-family:var(--mono)">outb 写回</div>
            </div>
            <div id="idt-pipe" class="viz-stage" style="height:38px;margin-bottom:10px"></div>
            <div id="idt-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备开启 IRQ10…</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    const steps = [
        { hl: [6, 7], t: 'IRQ10 ≥ PIC_SLAVE_STARTING_IRQ(8) → 属于从 PIC', el: 'idt-dec', c: 'var(--yellow)' },
        { hl: [8, 9], t: 'port = 0xA1，relative_irq = 10-8 = 2', el: 'idt-port', c: 'var(--blue)' },
        { hl: [12], t: 'insb(port)：读当前掩码字节', el: 'idt-read', c: 'var(--purple)' },
        { hl: [13], t: 'pic_value &= ~(1<<2)：清第 2 位（放行）', el: null, c: 'var(--green)' },
        { hl: [14], t: 'outb(port, pic_value)：写回掩码', el: 'idt-write', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        flyBall($('idt-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if (s.el && $(s.el)) { $(s.el).style.background = 'rgba(0,229,255,.15)'; $(s.el).style.borderColor = s.c; $(s.el).classList.add('node-flash'); }
        if (i === 1 && $('idt-port')) $('idt-port').innerHTML = 'port = 0xA1';
        if ($('idt-status')) $('idt-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'O(1)');
    }, spd(500 + i * 900)));
    State.setTimeout(() => {
        explain('✓ 单条 IRQ 已精确开启；IRQ_disable 则置位屏蔽，逻辑对称。', 'success');
        if ($('idt-status')) $('idt-status').textContent = '✓ IRQ10 已开启';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + steps.length * 900));
};

// ===== M4-07 时钟中断与任务切换（src/idt/idt.c）=====
Simulators.clockInterrupt = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 时钟中断与任务切换 =====', 'info');
    explain('时钟 IRQ(0x20) 每滴答触发一次 idt_clock 回调。', 'info');
    explain('idt_clock 先发 EOI，再调 task_next() 切到下一个任务。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">时间片驱动的抢占式任务轮转</div>
            <div id="idt-tasks" style="display:flex;gap:10px;justify-content:center;margin-bottom:14px"></div>
            <div id="idt-pipe" class="viz-stage" style="height:38px;margin-bottom:10px"></div>
            <div id="idt-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">等待时钟滴答…</div>
        </div>`);
    const tasks = ['Task A', 'Task B', 'Task C'];
    if ($('idt-tasks')) {
        $('idt-tasks').innerHTML = tasks.map((t, i) =>
            `<div id="idt-t-${i}" style="padding:12px 18px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:12px;transition:all .3s">${t}</div>`).join('');
    }
    setMetrics(0, 0, '抢占式');
    const highlight = (idx) => tasks.forEach((t, i) => {
        const el = $('idt-t-' + i);
        if (!el) return;
        const on = i === idx;
        el.style.background = on ? 'rgba(34,197,94,.22)' : 'rgba(0,0,0,.3)';
        el.style.borderColor = on ? 'var(--green)' : 'var(--border)';
        el.style.color = on ? 'var(--green)' : 'var(--text)';
        if (on) el.classList.add('node-flash');
    });
    State.setTimeout(() => {
        explain('① Task A 正在运行……', 'info');
        codeHL([2, 3]);
        highlight(0);
        if ($('idt-status')) $('idt-status').textContent = '当前运行：Task A';
    }, spd(500));
    const ticks = [1, 2, 0];
    ticks.forEach((next, k) => State.setTimeout(() => {
        explain(`${k + 2}. 时钟滴答 → outb(0x20,0x20) 发 EOI → task_next() 切到 ${tasks[next]}`, 'info');
        codeHL([4, 7]);
        flyBall($('idt-pipe'), { dir: 'l2r', label: '⏱', color: 'var(--yellow)', dur: '0.6s' });
        highlight(next);
        if ($('idt-status')) $('idt-status').textContent = `时钟中断 → 切换到 ${tasks[next]}`;
        setMetrics(k + 1, k + 1, '抢占式');
    }, spd(1500 + k * 1000)));
    State.setTimeout(() => {
        explain('✓ 时钟中断是抢占式多任务的心跳：每个时间片自动轮转任务。', 'success');
        if ($('idt-status')) $('idt-status').textContent = '✓ 抢占式调度运转中';
        codeHL();
        State.setRunning(mod, false);
    }, spd(1500 + ticks.length * 1000));
};

// ===== M4-08 int 0x80 系统调用门（src/idt/idt.c）=====
Simulators.isr80hGate = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== int 0x80 系统调用门 =====', 'info');
    explain('0x80 号门设为 DPL=3（type_attr=0xEE），允许 Ring3 主动触发陷入内核。', 'info');
    explain('它指向 isr80h_wrapper，是用户态进内核的专用通道。', 'info');
    viz(`
        <div style="padding:16px">
            <div id="idt-ring" style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:14px">
                <div id="idt-u" style="flex:1;text-align:center;padding:14px 6px;background:rgba(234,179,8,.12);border:1px solid var(--yellow);border-radius:8px;font-size:11px">Ring3 用户态<br><b style="color:var(--yellow)">int 0x80</b></div>
                <div id="idt-gate" style="flex:1;text-align:center;padding:14px 6px;background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:8px;font-size:11px;font-family:var(--mono)">门 0x80<br><b>type_attr=?</b></div>
                <div id="idt-k" style="flex:1;text-align:center;padding:14px 6px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;font-size:11px">Ring0 内核<br><b>isr80h_wrapper</b></div>
            </div>
            <div id="idt-pipe" class="viz-stage" style="height:38px;margin-bottom:10px"></div>
            <div id="idt-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备登记 0x80 门…</div>
        </div>`);
    setMetrics(0, 0, 'DPL=3');
    const steps = [
        { hl: [2], t: 'idt_set 默认 type_attr = 0xEE（DPL=3 陷阱门）', c: 'var(--blue)' },
        { hl: [3, 6], t: '0x80 > 0x31 → 不降为 0x8E，保持 0xEE', c: 'var(--purple)' },
        { hl: [9], t: 'idt_set(0x80, isr80h_wrapper)：门指向系统调用入口', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (i === 0 && $('idt-gate')) { const b = $('idt-gate').querySelector('b'); if (b) b.textContent = 'type_attr=0xEE'; $('idt-gate').style.borderStyle = 'solid'; $('idt-gate').style.borderColor = 'var(--blue)'; }
        if (i === 2) {
            flyBall($('idt-pipe'), { dir: 'l2r', label: '0x80', color: 'var(--green)', dur: '0.8s' });
            if ($('idt-gate')) { $('idt-gate').style.borderColor = 'var(--green)'; $('idt-gate').classList.add('node-flash'); }
            if ($('idt-k')) { $('idt-k').style.borderColor = 'var(--green)'; $('idt-k').classList.add('node-flash'); }
        }
        if ($('idt-status')) $('idt-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'DPL=3');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 0x80 门以 DPL=3 开放，用户进程可用 int 0x80 陷入内核请求服务。', 'success');
        if ($('idt-status')) $('idt-status').textContent = '✓ 系统调用门就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
