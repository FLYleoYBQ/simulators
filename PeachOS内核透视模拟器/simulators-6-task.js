/**
 * 模块六 · 任务与进程 —— 主面板模拟器
 *
 * 知识点（与 data.js task.topics 的 simulate 字段一一对应）：
 *   kernelPanic / understandingUserland / gdtInC / implementTss / taskFoundations /
 *   processFoundations1 / processFoundations2 / packingGdt / userlandFunctionality /
 *   firstUserProcess / dropToUserland / changePaging
 *
 * codeHL(n) 对齐 codes/code-6-task.js 对应 code 字符串的「面板相对行号」(第 1 行=1)。
 */

// ===== M6-01 实现内核 panic（src/kernel.c）=====
Simulators.kernelPanic = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现内核 panic =====', 'info');
    explain('遇到不可恢复错误(如内存耗尽)时，宁可彻底停机也不带病运行。', 'info');
    explain('panic 先 print 错误信息，再用 while(1) 死循环挂起 CPU。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">panic("Failed to load blank.elf") 执行</div>
            <div id="task-kp-screen" style="background:#000;border:2px solid var(--red);border-radius:6px;padding:14px;min-height:60px;font-family:var(--mono);font-size:12px;color:#ddd;margin-bottom:12px">屏幕(显存 0xB8000)：</div>
            <div id="task-kp-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="task-kp-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">系统运行中…</div>
        </div>`);
    setMetrics(0, 0, '停机');
    const steps = [
        { hl: [12], t: '检测到致命错误，调用 panic(msg)', s: '⚠ 检测到致命错误' },
        { hl: [2, 8], t: 'print(msg)：逐字符把错误写进显存', s: 'print 写显存' },
        { hl: [14], t: '错误信息显示到屏幕', s: '屏幕已显示错误' },
        { hl: [15], t: 'while(1){} 死循环 → CPU 永久挂起', s: '✗ 系统已停机' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, i === 3 ? 'error' : 'info');
        codeHL(s.hl);
        if ($('task-kp-pipe')) flyBall($('task-kp-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--red)' : 'var(--yellow)', dur: '0.7s' });
        if (i === 2 && $('task-kp-screen')) { $('task-kp-screen').innerHTML = '屏幕(显存 0xB8000)：<br><span style="color:var(--red)">Failed to load blank.elf</span>'; }
        if (i === 3 && $('task-kp-screen')) { $('task-kp-screen').style.background = '#1a0000'; $('task-kp-screen').classList.add('node-flash'); }
        if ($('task-kp-status')) { $('task-kp-status').textContent = s.s; if (i === 3) $('task-kp-status').style.color = 'var(--red)'; }
        setMetrics(i + 1, i + 1, '停机');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ panic 是内核最后的安全兜底：打印现场后停机，便于排错。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M6-02 理解用户态（概念课）=====
Simulators.understandingUserland = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 理解用户态 =====', 'info');
    explain('x86 用特权级 Ring0~Ring3 隔离权限，PeachOS 只用 Ring0 与 Ring3。', 'info');
    explain('内核跑在 Ring0(全权)，用户程序跑在 Ring3(受限)。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:16px;margin-bottom:14px">
                <div id="task-uu-ring0" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:14px;font-size:12px">
                    <div style="font-size:22px">👑</div><b style="color:var(--green)">Ring0 内核态</b>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:6px">特权指令 / 直接访问硬件 / 全部内存</div>
                </div>
                <div id="task-uu-ring3" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:14px;font-size:12px">
                    <div style="font-size:22px">🔒</div><b style="color:var(--yellow)">Ring3 用户态</b>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:6px">受限指令 / 不能碰硬件 / 仅自己内存</div>
                </div>
            </div>
            <div id="task-uu-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="task-uu-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备演示特权隔离…</div>
        </div>`);
    setMetrics(0, 'Ring0/Ring3', '隔离');
    const steps = [
        { hl: [4, 6], t: 'Ring0：内核段 DPL=0，可执行任意特权操作', box: 'task-uu-ring0', c: 'var(--green)', s: 'Ring0 内核全权' },
        { hl: [8, 10], t: 'Ring3：用户段 DPL=3，越权碰硬件即触发异常', box: 'task-uu-ring3', c: 'var(--yellow)', s: 'Ring3 用户受限' },
        { hl: [13, 14], t: '用户想请求服务 → int 0x80 受控陷入内核', box: null, c: 'var(--blue)', s: 'int 0x80 陷入内核' },
        { hl: [14], t: '内核代劳完成 → 返回用户态继续', box: null, c: 'var(--purple)', s: '返回 Ring3' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).classList.add('node-flash'); }
        if ($('task-uu-pipe')) flyBall($('task-uu-pipe'), { dir: i === 3 ? 'r2l' : 'l2r', label: i < 2 ? String(i + 1) : 'int', color: s.c, dur: '0.7s' });
        if ($('task-uu-status')) $('task-uu-status').textContent = s.s;
        setMetrics(i + 1, 'Ring0/Ring3', '隔离');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 特权隔离是 TSS、任务切换、系统调用存在的根本原因。', 'success');
        if ($('task-uu-status')) $('task-uu-status').textContent = '✓ 内核态/用户态隔离';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M6-03 用 C 改写 GDT 段描述符（src/gdt/gdt.c）=====
Simulators.gdtInC = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 用 C 改写 GDT 段描述符 =====', 'info');
    explain('把引导阶段硬编码的 GDT 改用 C 结构体数组描述，可读可维护。', 'info');
    explain('新增 Ring3 用户代码段、用户数据段与 TSS 段，为跑用户进程铺路。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">gdt_structured[] → gdt_real[]（6 个段）</div>
            <div id="task-gc-segs" style="display:flex;flex-direction:column;gap:4px;margin-bottom:12px"></div>
            <div id="task-gc-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="task-gc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备编码 GDT…</div>
        </div>`);
    const segs = [
        { n: 'NULL 段', t: '0x00' },
        { n: '内核代码段 Ring0', t: '0x9a' },
        { n: '内核数据段 Ring0', t: '0x92' },
        { n: '用户代码段 Ring3', t: '0xf8' },
        { n: '用户数据段 Ring3', t: '0xf2' },
        { n: 'TSS 段', t: '0xE9' }
    ];
    if ($('task-gc-segs')) {
        $('task-gc-segs').innerHTML = segs.map((s, i) =>
            `<div id="task-gc-s-${i}" style="display:flex;justify-content:space-between;padding:6px 10px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:11px"><span>${i}. ${s.n}</span><span style="color:var(--text-dim)">type=${s.t}</span></div>`
        ).join('');
    }
    setMetrics(0, 0, '6 段');
    const steps = [
        { hl: [2, 3], t: '内核代码/数据段：type 0x9a / 0x92（DPL=0）', idx: [1, 2], c: 'var(--green)' },
        { hl: [4, 5], t: '新增用户代码/数据段：type 0xf8 / 0xf2（DPL=3）', idx: [3, 4], c: 'var(--yellow)' },
        { hl: [6], t: '新增 TSS 段：type 0xE9，base 指向 tss', idx: [5], c: 'var(--purple)' },
        { hl: [11, 13], t: 'gdt_structured_to_gdt 逐项 encode 成硬件字节', idx: [0], c: 'var(--blue)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.idx.forEach(k => { const el = $('task-gc-s-' + k); if (el) { el.style.borderColor = s.c; el.style.color = s.c; el.classList.add('node-flash'); } });
        if ($('task-gc-pipe')) flyBall($('task-gc-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('task-gc-status')) $('task-gc-status').textContent = s.t;
        setMetrics(i + 1, (i + 1), '6 段');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ GDT 用 C 重写并加上用户态/TSS 段，运行用户进程的段基础就绪。', 'success');
        if ($('task-gc-status')) $('task-gc-status').textContent = '✓ GDT 编码完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M6-04 实现 TSS（src/task/tss.asm）=====
Simulators.implementTss = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 TSS(任务状态段) =====', 'info');
    explain('TSS 保存 Ring0 栈指针 ss0:esp0，特权级切换时 CPU 据此找内核栈。', 'info');
    explain('tss_load 用 LTR 指令把 TSS 段选择子加载进任务寄存器 TR。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;align-items:center;margin-bottom:14px">
                <div id="task-tss-box" style="min-width:150px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px">
                    <div style="color:var(--text-dim);margin-bottom:4px">struct tss</div>
                    <div id="task-tss-esp0">esp0 = ?</div>
                    <div id="task-tss-ss0">ss0 = ?</div>
                </div>
                <div id="task-tss-pipe" class="viz-stage" style="flex:1;height:36px"></div>
                <div id="task-tss-tr" style="min-width:90px;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:14px;font-family:var(--mono);font-size:12px">TR = ?</div>
            </div>
            <div id="task-tss-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备加载 TSS…</div>
        </div>`);
    setMetrics(0, 0, 'LTR');
    const steps = [
        { hl: [5, 6], t: 'TSS 字段已在 kernel_main 填好(esp0/ss0)；进入 tss_load 入口', s: '填充 TSS 字段', act: 'fill' },
        { hl: [9], t: 'mov ax,[ebp+8]：取 TSS 段选择子参数 0x28', s: '取段选择子 0x28', act: 'pipe' },
        { hl: [10], t: 'ltr ax：把 0x28 加载进任务寄存器 TR', s: 'LTR 加载 TR', act: 'ltr' },
        { hl: [12], t: 'ret 返回；此后用户态 int 进内核，CPU 取 ss0:esp0 切内核栈', s: '✓ 特权级切换支撑就位', act: 'done' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.act === 'fill') { if ($('task-tss-esp0')) $('task-tss-esp0').innerHTML = 'esp0 = <span style="color:var(--green)">0x600000</span>'; if ($('task-tss-ss0')) $('task-tss-ss0').innerHTML = 'ss0 = <span style="color:var(--green)">0x10</span>'; if ($('task-tss-box')) $('task-tss-box').style.borderColor = 'var(--green)'; }
        if (s.act === 'pipe' && $('task-tss-pipe')) flyBall($('task-tss-pipe'), { dir: 'l2r', label: '0x28', color: 'var(--blue)', dur: '0.8s' });
        if (s.act === 'ltr' && $('task-tss-tr')) { $('task-tss-tr').textContent = 'TR = 0x28'; $('task-tss-tr').style.borderColor = 'var(--purple)'; $('task-tss-tr').style.color = 'var(--purple)'; $('task-tss-tr').classList.add('node-flash'); }
        if ($('task-tss-status')) $('task-tss-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'LTR');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ TSS 加载完毕：Ring3→Ring0 切换时 CPU 能找到内核栈，硬件机制就绪。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M6-05 实现任务基础（src/task/task.c）=====
Simulators.taskFoundations = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现任务基础 =====', 'info');
    explain('task = 一个可被调度执行的执行流：保存寄存器现场 + 独立页目录。', 'info');
    explain('task_new 分配结构、task_init 初始化现场，再链入任务链表。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">任务链表 head → … → tail</div>
            <div id="task-tf-list" style="display:flex;align-items:center;gap:6px;margin-bottom:12px;min-height:54px"></div>
            <div id="task-tf-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="task-tf-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">链表为空…</div>
        </div>`);
    if ($('task-tf-list')) $('task-tf-list').innerHTML = '<span style="color:var(--text-muted);font-family:var(--mono);font-size:12px">head = 0（空）</span>';
    setMetrics(0, 0, '链表');
    function node(label, color) {
        return `<div style="display:inline-flex;flex-direction:column;align-items:center;padding:8px 12px;background:rgba(0,0,0,.3);border:2px solid ${color};border-radius:8px;font-family:var(--mono);font-size:11px;color:${color}"><b>${label}</b><span style="font-size:9px;color:var(--text-dim)">registers+页目录</span></div>`;
    }
    const steps = [
        { hl: [5], t: 'kzalloc 在堆上分配 task 结构', s: 'kzalloc(sizeof task)' },
        { hl: [8], t: 'task_init：建独立页目录 + 设寄存器现场(cs/ss/eip/esp)', s: 'task_init 初始化现场' },
        { hl: [11, 16], t: '链表为空 → 该任务成为 head/tail/current', s: '第一个任务入链' },
        { hl: [19, 21], t: '再创建任务 → 接到 tail 后，链成双向链表', s: '第二个任务接到尾部' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('task-tf-pipe')) flyBall($('task-tf-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--blue)', dur: '0.7s' });
        if (i === 2 && $('task-tf-list')) $('task-tf-list').innerHTML = node('task #0 (head)', 'var(--green)');
        if (i === 3 && $('task-tf-list')) $('task-tf-list').innerHTML = node('task #0 (head)', 'var(--green)') + '<span style="color:var(--text-dim)">⇄</span>' + node('task #1 (tail)', 'var(--purple)');
        if ($('task-tf-status')) $('task-tf-status').textContent = s.s;
        setMetrics(i + 1, i >= 2 ? (i - 1) : 0, '链表');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ task 结构 = 现场 + 页目录 + 前后指针，多任务调度的基本载体就绪。', 'success');
        if ($('task-tf-status')) $('task-tf-status').textContent = '✓ 任务链表建立完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M6-06 实现进程基础(上)（src/task/process.c）=====
Simulators.processFoundations1 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现进程基础(上) =====', 'info');
    explain('进程(process) = 资源容器；任务(task) = 执行流，两者要区分开。', 'info');
    explain('本节定义 struct process 与全局进程表 processes[]，及取/切接口。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:16px;align-items:flex-start">
                <div id="task-pf1-proc" style="min-width:160px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px">
                    <div style="color:var(--text-dim);margin-bottom:4px">struct process</div>
                    <div id="task-pf1-f0" style="opacity:.35">id / filename</div>
                    <div id="task-pf1-f1" style="opacity:.35">task* (执行流)</div>
                    <div id="task-pf1-f2" style="opacity:.35">ptr / stack (内存映像)</div>
                </div>
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">processes[] 全局进程表</div>
                    <div id="task-pf1-table" style="display:grid;grid-template-columns:repeat(6,1fr);gap:3px"></div>
                </div>
            </div>
            <div id="task-pf1-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备定义进程结构…</div>
        </div>`);
    if ($('task-pf1-table')) { let h = ''; for (let i = 0; i < 12; i++) h += `<div id="task-pf1-t-${i}" style="aspect-ratio:1;background:rgba(0,0,0,.35);border:1px solid var(--border);border-radius:3px;display:flex;align-items:center;justify-content:center;font-size:9px;color:var(--text-muted);font-family:var(--mono)">${i}</div>`; $('task-pf1-table').innerHTML = h; }
    setMetrics(0, 0, '进程表');
    const steps = [
        { hl: [2, 4], t: 'current_process + processes[] 进程表（按 id 存放）', f: null, s: '定义进程表' },
        { hl: [7, 9], t: 'process_init：memset 把进程结构整块清零', f: 'task-pf1-f0', s: 'process_init 清零' },
        { hl: [18, 22], t: 'process_get(id)：按 id 从进程表取进程', f: 'task-pf1-f1', s: 'process_get 取进程', cell: 2 },
        { hl: [26, 29], t: 'process_switch：切换"当前进程"指针', f: 'task-pf1-f2', s: 'process_switch 切换', cell: 2 }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.f && $(s.f)) { $(s.f).style.opacity = '1'; $(s.f).style.color = 'var(--blue)'; }
        if (s.cell !== undefined) { const el = $('task-pf1-t-' + s.cell); if (el) { el.style.background = 'rgba(0,229,255,.25)'; el.style.borderColor = 'var(--blue)'; el.style.color = 'var(--blue)'; el.classList.add('node-flash'); } }
        if ($('task-pf1-status')) $('task-pf1-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '进程表');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 进程 = 把内存映像/栈/关联 task 打包的资源容器，与任务执行流分离。', 'success');
        if ($('task-pf1-status')) $('task-pf1-status').textContent = '✓ 进程结构与进程表就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M6-07 实现进程基础(下)（src/task/process.c）=====
Simulators.processFoundations2 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现进程基础(下) =====', 'info');
    explain('process_load_for_slot：把磁盘程序变成可运行进程的关键流程。', 'info');
    explain('读文件→分配栈→建任务→映射内存→登记进程表，环环相扣。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">process_load_for_slot 加载流水线</div>
            <div id="task-pf2-flow" style="display:flex;flex-direction:column;gap:4px;margin-bottom:12px"></div>
            <div id="task-pf2-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="task-pf2-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备加载程序…</div>
        </div>`);
    const flow = ['① 检查槽位空闲', '② kzalloc 进程结构', '③ 读程序文件到内存', '④ 分配用户栈', '⑤ task_new 建任务', '⑥ 映射内存 + 登记进程表'];
    if ($('task-pf2-flow')) $('task-pf2-flow').innerHTML = flow.map((f, i) => `<div id="task-pf2-f-${i}" style="padding:6px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${f}</div>`).join('');
    setMetrics(0, 0, 'O(文件大小)');
    const steps = [
        { hl: [6], t: 'process_get 检查槽位是否已被占用', idx: [0], c: 'var(--yellow)' },
        { hl: [8, 12], t: 'kzalloc 进程结构 + process_load_data 读文件(ELF/二进制)', idx: [1, 2], c: 'var(--blue)' },
        { hl: [15, 19], t: 'kzalloc 用户栈、记录文件名与 id', idx: [3], c: 'var(--purple)' },
        { hl: [21], t: 'task_new(_process)：为进程创建主任务(执行流)', idx: [4], c: 'var(--green)' },
        { hl: [24, 28], t: 'process_map_memory 映射内存，登记进 processes[]', idx: [5], c: 'var(--pink)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.idx.forEach(k => { const el = $('task-pf2-f-' + k); if (el) { el.style.borderLeftColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.45)'; el.classList.add('node-flash'); } });
        if ($('task-pf2-pipe')) flyBall($('task-pf2-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('task-pf2-status')) $('task-pf2-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'O(文件大小)');
    }, spd(600 + i * 1100)));
    State.setTimeout(() => {
        explain('✓ 磁盘上的程序已变成登记在册的可运行进程，含任务与内存映射。', 'success');
        if ($('task-pf2-status')) $('task-pf2-status').textContent = '✓ 程序加载为进程完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1100));
};

// ===== M6-08 打包 GDT(结构体对齐)（src/gdt/gdt.c）=====
Simulators.packingGdt = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 打包 GDT(结构体对齐) =====', 'info');
    explain('CPU 要求的 GDT 描述符是 8 字节紧凑布局，段限长/基址被拆散到各字节。', 'info');
    explain('encodeGdtEntry 把人类可读的 base/limit/type 编码进这 8 个字节。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">target[0..7] 8 字节描述符</div>
            <div id="task-pg-bytes" style="display:flex;gap:4px;margin-bottom:14px"></div>
            <div id="task-pg-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="task-pg-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备编码…</div>
        </div>`);
    if ($('task-pg-bytes')) { let h = ''; for (let i = 0; i < 8; i++) h += `<div id="task-pg-b-${i}" style="flex:1;aspect-ratio:1;background:rgba(0,0,0,.35);border:1px solid var(--border);border-radius:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:var(--mono);font-size:10px;color:var(--text-muted)"><b>[${i}]</b></div>`; $('task-pg-bytes').innerHTML = h; }
    setMetrics(0, 0, '8 字节');
    function light(idx, color, txt) { idx.forEach(k => { const el = $('task-pg-b-' + k); if (el) { el.style.background = 'rgba(0,0,0,.5)'; el.style.borderColor = color; el.style.color = color; el.classList.add('node-flash'); el.innerHTML = `<b>[${k}]</b><span style="font-size:8px">${txt}</span>`; } }); }
    const steps = [
        { hl: [4, 5], t: 'limit 非法则 panic；校验段限长合法性', idx: [], c: 'var(--yellow)', s: '校验 limit' },
        { hl: [8, 11], t: 'limit 超 64KB → 右移 12 改用 4KB 粒度(byte6=0xC0)', idx: [6], c: 'var(--yellow)', s: '设置粒度位 byte[6]', txt: '粒度' },
        { hl: [15, 17], t: 'limit 拆进 byte0、byte1 与 byte6 低 4 位', idx: [0, 1], c: 'var(--blue)', s: '编码 limit', txt: 'limit' },
        { hl: [20, 23], t: 'base 拆进 byte2、byte3、byte4、byte7', idx: [2, 3, 4, 7], c: 'var(--purple)', s: '编码 base', txt: 'base' },
        { hl: [26], t: 'type/访问字节写入 byte5', idx: [5], c: 'var(--green)', s: '编码 type', txt: 'type' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.idx.length) light(s.idx, s.c, s.txt || '');
        if ($('task-pg-pipe')) flyBall($('task-pg-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('task-pg-status')) $('task-pg-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '8 字节');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ packed 结构 + 手工分散字节，让 C 结构精确匹配硬件 GDT 布局。', 'success');
        if ($('task-pg-status')) $('task-pg-status').textContent = '✓ 8 字节描述符编码完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M6-09 实现用户态功能（src/task/task.asm）=====
Simulators.userlandFunctionality = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现用户态功能 =====', 'info');
    explain('task_return 在内核栈上"伪造"一个 iret 栈帧（ss/esp/eflags/cs/eip）。', 'info');
    explain('iretd 弹出该帧 → CPU 降权跳入 Ring3，开始执行用户代码。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:16px;align-items:flex-start">
                <div style="min-width:150px">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">内核栈（自顶向下压入）</div>
                    <div id="task-uf-stack" style="display:flex;flex-direction:column;gap:3px"></div>
                </div>
                <div style="flex:1">
                    <div id="task-uf-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
                    <div id="task-uf-ring" style="text-align:center;padding:14px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:13px">当前：<b style="color:var(--green)">Ring0 内核态</b></div>
                </div>
            </div>
            <div id="task-uf-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备伪造 iret 栈帧…</div>
        </div>`);
    const stackItems = ['ss (用户数据段)', 'esp (用户栈)', 'eflags | IF', 'cs (用户代码段)', 'eip (用户入口)'];
    if ($('task-uf-stack')) $('task-uf-stack').innerHTML = stackItems.map((s, i) => `<div id="task-uf-st-${i}" style="padding:6px 8px;background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:4px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">${s}</div>`).join('');
    setMetrics(0, 0, 'iret');
    const steps = [
        { hl: [5, 7], t: 'mov ebx=regs；压入用户 ss、esp', idx: [0, 1], c: 'var(--blue)' },
        { hl: [9, 11], t: '压入 eflags 并置 IF 位(进用户态开中断)', idx: [2], c: 'var(--yellow)' },
        { hl: [13, 14], t: '压入用户 cs、用户入口 eip', idx: [3, 4], c: 'var(--purple)' },
        { hl: [16, 20], t: 'ds/es/fs/gs 设为用户数据段，恢复通用寄存器', idx: [], c: 'var(--pink)' },
        { hl: [26], t: 'iretd：弹出伪造帧 → 降权进入 Ring3！', idx: [], c: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.idx.forEach(k => { const el = $('task-uf-st-' + k); if (el) { el.style.borderStyle = 'solid'; el.style.borderColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.5)'; el.classList.add('node-flash'); } });
        if ($('task-uf-pipe')) flyBall($('task-uf-pipe'), { dir: 'l2r', label: i === 4 ? 'iret' : String(i + 1), color: s.c, dur: '0.7s' });
        if (i === 4 && $('task-uf-ring')) { $('task-uf-ring').innerHTML = '当前：<b style="color:var(--yellow)">Ring3 用户态</b>'; $('task-uf-ring').style.borderColor = 'var(--yellow)'; $('task-uf-ring').classList.add('node-flash'); }
        if ($('task-uf-status')) $('task-uf-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'iret');
    }, spd(600 + i * 1100)));
    State.setTimeout(() => {
        explain('✓ 伪造栈帧 + iretd 是真正"降权进入用户态"的硬件级动作。', 'success');
        if ($('task-uf-status')) $('task-uf-status').textContent = '✓ 已进入 Ring3 用户态';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1100));
};

// ===== M6-10 创建第一个用户进程（src/task/process.c）=====
Simulators.firstUserProcess = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 创建第一个用户进程 =====', 'info');
    explain('把第一个用户程序映射到独立虚拟内存、设好入口，准备运行。', 'info');
    explain('process_map_memory 按文件类型映射程序页面，最后映射用户栈。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">进程虚拟地址空间映射</div>
            <div id="task-fp-map" style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px">
                <div id="task-fp-code" style="padding:8px 12px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">0x00400000 程序代码段 → 物理页 ?</div>
                <div id="task-fp-stack" style="padding:8px 12px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">0x3FF000  用户栈 → 物理页 ?</div>
            </div>
            <div id="task-fp-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="task-fp-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备映射进程内存…</div>
        </div>`);
    setMetrics(0, 0, '虚拟空间');
    const steps = [
        { hl: [5, 7], t: 'process_map_binary：把程序映射到虚拟地址 0x400000', s: '映射程序代码段', el: 'task-fp-code', c: 'var(--blue)' },
        { hl: [15, 25], t: 'process_map_memory 按 filetype 分派 ELF/二进制映射', s: '按文件类型分派', el: null, c: 'var(--purple)' },
        { hl: [18], t: 'ELF：process_map_elf 按程序头逐段映射', s: 'ELF 逐段映射', el: 'task-fp-code', c: 'var(--purple)' },
        { hl: [29, 31], t: '最后映射用户栈到栈顶虚拟地址', s: '映射用户栈', el: 'task-fp-stack', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.el && $(s.el)) { $(s.el).style.borderColor = s.c; $(s.el).style.color = s.c; $(s.el).classList.add('node-flash'); if (s.el === 'task-fp-code' && i === 0) $(s.el).innerHTML = '0x00400000 程序代码段 → <span style="color:var(--green)">物理页 ✓</span>'; if (s.el === 'task-fp-stack') $(s.el).innerHTML = '0x3FF000  用户栈 → <span style="color:var(--green)">物理页 ✓</span>'; }
        if ($('task-fp-pipe')) flyBall($('task-fp-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('task-fp-status')) $('task-fp-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '虚拟空间');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 第一个用户进程已加载、映射独立虚拟内存、入口就位，可运行内容就绪。', 'success');
        if ($('task-fp-status')) $('task-fp-status').textContent = '✓ 第一个用户进程准备完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M6-11 执行进程并降权到用户态（src/task/task.c）=====
Simulators.dropToUserland = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 执行进程并降权到用户态 =====', 'info');
    explain('切换到进程页目录 → 恢复寄存器现场 → task_return 经 iret 降到 Ring3。', 'info');
    explain('这是第一次真正运行用户写的代码。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;align-items:center;margin-bottom:14px">
                <div id="task-du-s0" style="flex:1;text-align:center;padding:10px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;font-size:11px;font-family:var(--mono)">① task_switch<br>切页目录(CR3)</div>
                <div style="color:var(--text-dim)">→</div>
                <div id="task-du-s1" style="flex:1;text-align:center;padding:10px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;font-size:11px;font-family:var(--mono)">② 恢复寄存器<br>现场</div>
                <div style="color:var(--text-dim)">→</div>
                <div id="task-du-s2" style="flex:1;text-align:center;padding:10px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;font-size:11px;font-family:var(--mono)">③ iret 降权<br>Ring0→Ring3</div>
            </div>
            <div id="task-du-pipe" class="viz-stage" style="height:38px;margin-bottom:10px"></div>
            <div id="task-du-ring" style="text-align:center;padding:10px;background:rgba(0,0,0,.3);border:2px solid var(--green);border-radius:8px;font-family:var(--mono);font-size:13px">当前：<b style="color:var(--green)">Ring0 内核态</b></div>
            <div id="task-du-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备运行进程…</div>
        </div>`);
    setMetrics(0, 0, '上下文切换');
    const steps = [
        { hl: [4], t: 'task_get_next：取下一个要运行的任务', box: null, c: 'var(--blue)' },
        { hl: [6, 13, 14], t: 'task_switch：current_task=task，paging_switch 切 CR3 到进程页目录', box: 'task-du-s0', c: 'var(--blue)' },
        { hl: [7], t: 'task_return(&registers)：恢复该任务寄存器现场', box: 'task-du-s1', c: 'var(--purple)' },
        { hl: [7], t: 'task_return 内部 iret → 降权到 Ring3 运行用户代码', box: 'task-du-s2', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).style.color = s.c; $(s.box).classList.add('node-flash'); }
        if ($('task-du-pipe')) flyBall($('task-du-pipe'), { dir: 'l2r', label: i === 3 ? 'iret' : String(i + 1), color: s.c, dur: '0.7s' });
        if (i === 3 && $('task-du-ring')) { $('task-du-ring').innerHTML = '当前：<b style="color:var(--yellow)">Ring3 用户态</b>'; $('task-du-ring').style.borderColor = 'var(--yellow)'; $('task-du-ring').classList.add('node-flash'); }
        if ($('task-du-status')) $('task-du-status').textContent = s.t;
        setMetrics(i + 1, i + 1, '上下文切换');
    }, spd(600 + i * 1100)));
    State.setTimeout(() => {
        explain('✓ 切页目录+恢复现场+iret 三步走，内核第一次跑起了用户进程。', 'success');
        if ($('task-du-status')) $('task-du-status').textContent = '✓ 用户进程已运行';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1100));
};

// ===== M6-12 调整分页功能（src/memory/paging/paging.c）=====
Simulators.changePaging = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 调整分页功能 =====', 'info');
    explain('为每个进程建立独立页目录，把用户虚拟地址映射到各自物理页。', 'info');
    explain('paging_map / paging_map_range / paging_map_to 提供分级映射接口。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:16px;margin-bottom:14px">
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">进程 A 页目录</div>
                    <div id="task-cp-a" style="padding:10px;background:rgba(0,0,0,.3);border:2px solid var(--blue);border-radius:8px;font-family:var(--mono);font-size:11px;color:var(--blue)">虚拟 0x400000<br>→ 物理 0x10000</div>
                </div>
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">进程 B 页目录</div>
                    <div id="task-cp-b" style="padding:10px;background:rgba(0,0,0,.3);border:2px solid var(--purple);border-radius:8px;font-family:var(--mono);font-size:11px;color:var(--purple)">虚拟 0x400000<br>→ 物理 0x90000</div>
                </div>
            </div>
            <div id="task-cp-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="task-cp-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备建立映射…</div>
        </div>`);
    setMetrics(0, 0, '进程隔离');
    const steps = [
        { hl: [2, 4, 5], t: 'paging_map：校验 virt/phys 均 4KB 对齐', s: '校验对齐', box: null, c: 'var(--yellow)' },
        { hl: [6], t: 'paging_set：写入页表项 = 物理地址 | flags', s: '写页表项', box: 'task-cp-a', c: 'var(--blue)' },
        { hl: [13, 19], t: 'paging_map_range：循环映射连续 count 个页', s: '映射连续多页', box: 'task-cp-a', c: 'var(--blue)' },
        { hl: [33, 35], t: 'paging_map_to：把物理区间换算页数后批量映射', s: '映射物理区间', box: 'task-cp-b', c: 'var(--purple)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).classList.add('node-flash'); }
        if ($('task-cp-pipe')) flyBall($('task-cp-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('task-cp-status')) $('task-cp-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '进程隔离');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 相同虚拟地址 0x400000 在 A/B 进程映射到不同物理页 → 内存隔离。', 'success');
        if ($('task-cp-status')) $('task-cp-status').textContent = '✓ 进程地址空间隔离建立';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
