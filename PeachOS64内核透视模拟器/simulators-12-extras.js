/**
 * 模块十二 · 容器·键盘·收尾 —— 主面板模拟器
 *
 * 知识点（与 data.js extras.topics 的 simulate 字段一一对应）：
 *   vectorContainer / vectorAtPush / vectorReorder / keyboardBuffer /
 *   keyboardInit / kernelMainFlow / stringUtils
 *
 * codeHL(n) 对齐 codes/code-12-extras.js 对应 code 字符串的「面板相对行号」(第 1 行=1)。
 * DOM id 统一用 ext- 前缀避免冲突。
 */

// ===== M12-01 动态数组 vector（src/lib/vector/vector.c）=====
Simulators.vectorContainer = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 动态数组 vector =====', 'info');
    explain('lib/vector 是按元素大小存储的动态数组：记录 e_size、元素数与容量。', 'info');
    explain('内存不够时 krealloc 扩容，是 64 位版新增的通用容器，被磁盘/进程/图形复用。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">struct vector 与内存区</div>
            <div style="display:flex;gap:14px;align-items:flex-start;margin-bottom:12px">
                <div id="ext-vc-meta" style="min-width:160px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px">
                    <div id="ext-vc-esize" style="opacity:.4">e_size = ?</div>
                    <div id="ext-vc-telems" style="opacity:.4">t_elems = 0</div>
                    <div id="ext-vc-tmelems" style="opacity:.4">tm_elems = 0</div>
                    <div id="ext-vc-mem" style="opacity:.4">memory = NULL</div>
                </div>
                <div id="ext-vc-cells" style="flex:1"></div>
            </div>
            <div id="ext-vc-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="ext-vc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备创建 vector…</div>
        </div>`);
    if ($('ext-vc-cells')) $('ext-vc-cells').innerHTML = arrayCells('ext-vc', ['?', '?', '?', '?'], { showIndex: true });
    setMetrics(0, 0, '动态数组');
    const steps = [
        { hl: [6, 7], t: 'vector_new：kpzalloc 结构，记录元素大小 e_size', f: 'ext-vc-esize', txt: 'e_size = 8', c: 'var(--blue)' },
        { hl: [8, 11], t: '初始化：t_elems=0、预留量、tm_elems=0、memory=NULL', f: 'ext-vc-telems', txt: 't_elems = 0', c: 'var(--purple)' },
        { hl: [19, 22], t: 'vector_resize：算需求量，若现有内存够则直接返回', f: 'ext-vc-tmelems', txt: 'tm_elems = 4(预留)', c: 'var(--yellow)' },
        { hl: [26, 30], t: 'krealloc 扩容 + 记录新容量（只增不减）', f: 'ext-vc-mem', txt: 'memory = 0x…(已分配)', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.f && $(s.f)) { $(s.f).style.opacity = '1'; $(s.f).style.color = s.c; $(s.f).textContent = s.txt; }
        if (i === 3) for (let k = 0; k < 4; k++) cellState('ext-vc', k, 'sorted');
        if ($('ext-vc-pipe')) flyBall($('ext-vc-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('ext-vc-status')) $('ext-vc-status').textContent = s.t;
        setMetrics(i + 1, i + 1, '动态数组');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ vector = 元素大小 + 元素数 + 容量 + 数据区，按需 krealloc 扩容的通用动态容器。', 'success');
        if ($('ext-vc-status')) $('ext-vc-status').textContent = '✓ vector 结构与扩容机制就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M12-02 vector 读写与扩容（src/lib/vector/vector.c）=====
Simulators.vectorAtPush = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== vector 读写与扩容 =====', 'info');
    explain('push 末尾追加并按需扩容；at 带 size 校验后按下标 memcpy 取出「值」。', 'info');
    explain('关键：扩容用 krealloc 会搬迁内存，故 at 返回拷贝值而非指针，避免悬空。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">vector_push 追加 / vector_at 取值</div>
            <div id="ext-ap-cells" style="margin-bottom:12px"></div>
            <div id="ext-ap-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="ext-ap-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">vector 为空…</div>
        </div>`);
    if ($('ext-ap-cells')) $('ext-ap-cells').innerHTML = arrayCells('ext-ap', ['·', '·', '·', '·'], { showIndex: true });
    setMetrics(0, 0, 'push/at');
    const steps = [
        { hl: [5, 6], t: 'vector_push(10)：先 vector_resize 按需扩容', cell: 0, val: '10', st: 'active', s: 'push 10 → 下标0' },
        { hl: [9, 11], t: 'memcpy 拷入第 t_elems 槽位，t_elems++', cell: 1, val: '20', st: 'active', s: 'push 20 → 下标1' },
        { hl: [9, 11], t: '再 push 30：又一次追加到末尾', cell: 2, val: '30', st: 'active', s: 'push 30 → 下标2' },
        { hl: [18, 28], t: 'vector_at(1)：size 校验 + 下标校验后 memcpy 取值', cell: 1, val: '20', st: 'compare', s: 'at(1) 读出值 20' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (i < 3) { cellValue('ext-ap', s.cell, s.val); cellState('ext-ap', s.cell, 'active'); if ($('ext-ap-pipe')) flyBall($('ext-ap-pipe'), { dir: 'l2r', label: s.val, color: 'var(--blue)', dur: '0.7s' }); }
        else { cellState('ext-ap', s.cell, 'compare'); }
        if ($('ext-ap-status')) $('ext-ap-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'push/at');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ push 负责追加与扩容、at 负责安全取值；返回拷贝是为了对抗 realloc 内存搬迁。', 'success');
        if ($('ext-ap-status')) $('ext-ap-status').textContent = '✓ vector 读写演示完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M12-03 vector 排序 reorder（src/lib/vector/vector.c）=====
Simulators.vectorReorder = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== vector 排序 reorder =====', 'info');
    explain('vector_reorder 用比较回调对元素冒泡排序，借两个临时缓冲交换。', 'info');
    explain('图形子系统正是用它按 z_index 给窗口排层，是容器的高级能力。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">按 z_index 冒泡排序（回调 fn 决定先后）</div>
            <div id="ext-ro-bars" style="margin-bottom:12px"></div>
            <div id="ext-ro-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="ext-ro-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备排序…</div>
        </div>`);
    const arr = [3, 1, 4, 2];
    if ($('ext-ro-bars')) $('ext-ro-bars').innerHTML = barChart('ext-ro', arr, { maxHeight: 130 });
    setMetrics(0, 0, 'O(n²)');
    const steps = [
        { hl: [5, 7], t: 'count<2 直接返回；否则进入冒泡', a: null, s: '准备冒泡(n=4)' },
        { hl: [10, 11], t: 'kzalloc 两个临时缓冲 elem1/elem2 供交换', a: null, s: '分配临时缓冲' },
        { hl: [18, 21], t: 'vector_at 取相邻两元素，回调 fn 比较', a: 'cmp', s: '比较相邻元素' },
        { hl: [23, 26], t: 'fn>0 则 vector_overwrite 交换两者', a: 'swap', s: '逆序则交换' },
        { hl: [29, 31], t: '冒泡完成 → kfree 释放临时缓冲', a: 'done', s: '✓ 已按序排好' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.a === 'cmp') { barState('ext-ro', 0, 'compare'); barState('ext-ro', 1, 'compare'); }
        if (s.a === 'swap') { barState('ext-ro', 0, 'swap'); barState('ext-ro', 1, 'swap'); barValue('ext-ro', 0, 1); barValue('ext-ro', 1, 3); if ($('ext-ro-pipe')) flyBall($('ext-ro-pipe'), { dir: 'l2r', label: '⇄', color: 'var(--pink)', dur: '0.7s' }); }
        if (s.a === 'done') { const sorted = [1, 2, 3, 4]; sorted.forEach((v, k) => { barValue('ext-ro', k, v); barState('ext-ro', k, 'sorted'); }); }
        if ($('ext-ro-status')) $('ext-ro-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(n²)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ reorder 用回调 + 冒泡 + 临时缓冲交换，让通用容器也能按任意规则重排元素。', 'success');
        if ($('ext-ro-status')) $('ext-ro-status').textContent = '✓ vector 排序完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M12-04 键盘环形缓冲（src/keyboard/keyboard.c）=====
Simulators.keyboardBuffer = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 键盘环形缓冲 =====', 'info');
    explain('每个进程有环形键盘缓冲：push 写 tail、pop 读 head，按大小取模回绕。', 'info');
    explain('它是「中断里收按键、用户态 getkey 取按键」之间的环形队列桥梁。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">process->keyboard.buffer 环形缓冲（head 读 / tail 写）</div>
            <div id="ext-kb-cells" style="margin-bottom:8px"></div>
            <div id="ext-kb-ptr" style="font-family:var(--mono);font-size:11px;color:var(--text-dim);margin-bottom:12px">head = 0 , tail = 0</div>
            <div id="ext-kb-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="ext-kb-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">缓冲为空…</div>
        </div>`);
    if ($('ext-kb-cells')) $('ext-kb-cells').innerHTML = arrayCells('ext-kb', ['·', '·', '·', '·', '·'], { showIndex: true });
    setMetrics(0, 0, '环形队列');
    const steps = [
        { hl: [7, 14], t: 'keyboard_push("A")：写 tail%size 处，tail++', cell: 0, val: 'A', ptr: 'head = 0 , tail = 1', s: '中断收到 A → 写入 tail' },
        { hl: [7, 14], t: 'keyboard_push("B")：再写一个，tail 推进', cell: 1, val: 'B', ptr: 'head = 0 , tail = 2', s: '中断收到 B → 写入 tail' },
        { hl: [18, 26], t: 'keyboard_pop()：读 head%size 处取 A，head++', cell: 0, val: '·', ptr: 'head = 1 , tail = 2', s: 'getkey 取走 A → head 推进' },
        { hl: [1, 3], t: 'tail%size 取模回绕：到末尾自动绕回开头', cell: null, ptr: 'head = 1 , tail = 2', s: '取模回绕，循环使用' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.cell !== null && s.cell !== undefined) { cellValue('ext-kb', s.cell, s.val); cellState('ext-kb', s.cell, i === 2 ? 'muted' : 'active'); }
        if (i < 2 && $('ext-kb-pipe')) flyBall($('ext-kb-pipe'), { dir: 'l2r', label: s.val, color: 'var(--blue)', dur: '0.7s' });
        if (i === 2 && $('ext-kb-pipe')) flyBall($('ext-kb-pipe'), { dir: 'r2l', label: 'A', color: 'var(--green)', dur: '0.7s' });
        if ($('ext-kb-ptr')) $('ext-kb-ptr').textContent = s.ptr;
        if ($('ext-kb-status')) $('ext-kb-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '环形队列');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ tail 写 / head 读 / 取模回绕，环形缓冲让中断与用户态读键解耦、互不阻塞。', 'success');
        if ($('ext-kb-status')) $('ext-kb-status').textContent = '✓ 键盘环形缓冲演示完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M12-05 键盘子系统与链表（src/keyboard/keyboard.c）=====
Simulators.keyboardInit = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 键盘子系统与链表 =====', 'info');
    explain('键盘驱动以链表登记：keyboard_init 插入 classic 驱动并调用其 init 注册 IRQ。', 'info');
    explain('这是键盘能产生输入的初始化入口。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">keyboard_list 驱动链表</div>
            <div id="ext-ki-list" style="display:flex;align-items:center;gap:6px;min-height:54px;margin-bottom:12px"></div>
            <div id="ext-ki-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="ext-ki-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">链表为空…</div>
        </div>`);
    if ($('ext-ki-list')) $('ext-ki-list').innerHTML = '<span style="color:var(--text-muted);font-family:var(--mono);font-size:12px">head = 0（空）</span>';
    setMetrics(0, 0, '链表');
    function node(label, color) {
        return `<div style="display:inline-flex;flex-direction:column;align-items:center;padding:8px 12px;background:rgba(0,0,0,.3);border:2px solid ${color};border-radius:8px;font-family:var(--mono);font-size:11px;color:${color}"><b>${label}</b><span style="font-size:9px;color:var(--text-dim)">init / next</span></div>`;
    }
    const steps = [
        { hl: [3, 5], t: 'keyboard_init：classic_init() 造出经典 PS2 驱动', s: 'classic_init 创建驱动' },
        { hl: [11, 14], t: 'keyboard_insert：校验 init 回调非空', s: '校验 init 回调' },
        { hl: [21, 25], t: '链表为空 → 该驱动成为 head/last', s: '驱动链入(head=last)' },
        { hl: [28], t: 'keyboard->init()：执行驱动 init 注册 IRQ', s: '✓ 执行 init 注册 IRQ' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('ext-ki-pipe')) flyBall($('ext-ki-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--blue)', dur: '0.7s' });
        if (i === 2 && $('ext-ki-list')) $('ext-ki-list').innerHTML = node('classic (head=last)', 'var(--green)');
        if (i === 3 && $('ext-ki-list')) $('ext-ki-list').innerHTML = node('classic ✓init', 'var(--purple)');
        if ($('ext-ki-status')) $('ext-ki-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '链表');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ classic 驱动链入键盘链表并执行 init 注册 IRQ，键盘从此能产生按键输入。', 'success');
        if ($('ext-ki-status')) $('ext-ki-status').textContent = '✓ 键盘子系统初始化完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M12-06 kernel_main 总装流程（src/kernel.c）=====
Simulators.kernelMainFlow = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== kernel_main 总装流程 =====', 'info');
    explain('kernel_main 是 64 位内核总装线：按依赖顺序把所有子系统串成可运行内核。', 'info');
    explain('堆→分页→图形→中断→文件→磁盘→GPT→字体→终端→TSS→进程→键盘→跑首进程。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">kernel_main 初始化流水线（13 步）</div>
            <div id="ext-km-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:12px"></div>
            <div id="ext-km-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="ext-km-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">内核启动…</div>
        </div>`);
    const subs = ['堆 kheap', '四级分页', '图形', '中断 IDT', '文件 VFS', '磁盘', 'GPT', '字体', '终端', 'TSS', '进程', '键盘', '跑首进程'];
    if ($('ext-km-grid')) $('ext-km-grid').innerHTML = subs.map((sb, i) => `<div id="ext-km-s-${i}" style="padding:6px 4px;background:rgba(0,0,0,.35);border:1px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:10px;color:var(--text-muted);text-align:center">${i + 1}.${sb}</div>`).join('');
    setMetrics(0, 0, '总装');
    const steps = [
        { hl: [4, 7], t: '内存基座：kheap_init + 四级页表 + 切地址空间', idx: [0, 1], c: 'var(--blue)' },
        { hl: [9, 11], t: '外设与中断：图形 framebuffer + IDT 中断表', idx: [2, 3], c: 'var(--purple)' },
        { hl: [12, 14], t: '存储栈：文件系统 + 磁盘枚举 + GPT 多分区', idx: [4, 5, 6], c: 'var(--green)' },
        { hl: [16, 24], t: '显示与特权：字体/终端 + TSS + 进程系统 + 系统调用 + 键盘', idx: [7, 8, 9, 10, 11], c: 'var(--yellow)' },
        { hl: [27, 30], t: '收束：加载 @:/blank.elf 并 task_run_first_ever_task 进 Ring3', idx: [12], c: 'var(--pink)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.idx.forEach(k => { const el = $('ext-km-s-' + k); if (el) { el.style.borderColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.5)'; el.classList.add('node-flash'); } });
        if ($('ext-km-pipe')) flyBall($('ext-km-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('ext-km-status')) $('ext-km-status').textContent = s.t;
        setMetrics(i + 1, s.idx.length, '总装');
    }, spd(600 + i * 1100)));
    State.setTimeout(() => {
        explain('✓ kernel_main 按依赖顺序点亮全部子系统，最后跑起第一个用户进程，全课程收束。', 'success');
        if ($('ext-km-status')) $('ext-km-status').textContent = '✓ 内核总装完成，进入用户态';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1100));
};

// ===== M12-07 内核字符串工具（src/string/string.c）=====
Simulators.stringUtils = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 内核字符串工具 =====', 'info');
    explain('裸机内核没有标准库，string.c 自己实现 strlen/istrncmp/strcpy/tolower 等。', 'info');
    explain('路径解析、文件名比较、打印数字都靠它，是内核自给自足的基础设施。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">字符串工具逐个演示</div>
            <div id="ext-su-demo" style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px">
                <div id="ext-su-d0" style="padding:7px 10px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">tolower('A') = ?</div>
                <div id="ext-su-d1" style="padding:7px 10px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">strlen("peach") = ?</div>
                <div id="ext-su-d2" style="padding:7px 10px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">istrncmp("ELF","elf",3) = ?</div>
                <div id="ext-su-d3" style="padding:7px 10px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">strcpy(dest,"0:/") = ?</div>
            </div>
            <div id="ext-su-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="ext-su-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备调用字符串工具…</div>
        </div>`);
    setMetrics(0, 0, '自实现');
    const steps = [
        { hl: [4, 6], t: "tolower：'A'(65) 在 65~90 → +32 得 'a'", el: 'ext-su-d0', txt: "tolower('A') = 'a'", c: 'var(--blue)' },
        { hl: [10, 14], t: 'strlen：从头数到 \\0，"peach" = 5', el: 'ext-su-d1', txt: 'strlen("peach") = 5', c: 'var(--purple)' },
        { hl: [21, 26], t: 'istrncmp：大小写不敏感比较，"ELF"≈"elf" → 0', el: 'ext-su-d2', txt: 'istrncmp("ELF","elf",3) = 0(相等)', c: 'var(--green)' },
        { hl: [31, 38], t: 'strcpy：逐字符拷贝 "0:/" 并补 \\0', el: 'ext-su-d3', txt: 'strcpy(dest,"0:/") → dest="0:/"', c: 'var(--yellow)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.el && $(s.el)) { $(s.el).style.borderColor = s.c; $(s.el).style.color = s.c; $(s.el).textContent = s.txt; $(s.el).classList.add('node-flash'); }
        if ($('ext-su-pipe')) flyBall($('ext-su-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('ext-su-status')) $('ext-su-status').textContent = s.t;
        setMetrics(i + 1, i + 1, '自实现');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 这些自实现的字符串工具支撑着路径解析、文件名比较与数字打印，内核不依赖宿主 libc。', 'success');
        if ($('ext-su-status')) $('ext-su-status').textContent = '✓ 字符串工具演示完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
