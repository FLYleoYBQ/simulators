/**
 * 模块十一 · 进程参数·Shell·多任务 —— 主面板模拟器
 *
 * 知识点（与 data.js multitask.topics 的 simulate 字段一一对应）：
 *   processArgs1 / processArgs2 / processArgs3 / systemCommand / programTermination /
 *   handleCrashes / exitCommand / capsLockCase / multitaskingTopic
 *
 * codeHL(n) 对齐 codes/code-11-multitask.js 对应 code 字符串的「面板相对行号」(第 1 行=1)。
 */

// ===== M11-01 进程参数(1)：设计 command_argument 链表（src/task/process.h）=====
Simulators.processArgs1 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 进程参数(1) =====', 'info');
    explain('一条命令拆出的多个参数，用单向链表 command_argument 串起来。', 'info');
    explain('每个节点存一个参数串(512B) + next 指针；最终给程序 argc/argv。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">命令 "shell -l /bin" 拆成参数链表</div>
            <div id="mt-pa1-list" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:12px;min-height:54px"></div>
            <div id="mt-pa1-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="mt-pa1-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备拆分命令…</div>
        </div>`);
    setMetrics(0, 0, '链表');
    const args = ['shell', '-l', '/bin'];
    explain('① struct command_argument：argument[512] + next 指针。', 'info');
    codeHL([3, 8]);
    args.forEach((a, i) => State.setTimeout(() => {
        explain(`② 参数 ${i + 1} "${a}" 成为一个链表节点。`, 'info');
        codeHL([3, 8]);
        if ($('mt-pa1-list')) {
            if (i > 0) { const arrow = document.createElement('span'); arrow.style.cssText = 'color:var(--text-dim);font-family:var(--mono)'; arrow.textContent = '→'; $('mt-pa1-list').appendChild(arrow); }
            const e = document.createElement('div');
            e.className = 'bounce-in';
            e.style.cssText = 'display:inline-flex;flex-direction:column;align-items:center;padding:8px 12px;background:rgba(0,229,255,.12);border:2px solid var(--blue);border-radius:8px;font-family:var(--mono);font-size:11px;color:var(--blue)';
            e.innerHTML = `<b>"${a}"</b><span style="font-size:9px;color:var(--text-dim)">next ↓</span>`;
            $('mt-pa1-list').appendChild(e);
        }
        flyBall($('mt-pa1-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--blue)', dur: '0.6s' });
        if ($('mt-pa1-status')) $('mt-pa1-status').textContent = `节点 ${i + 1}: "${a}"`;
        setMetrics(i + 1, i + 1, '链表');
    }, spd(700 + i * 800)));
    State.setTimeout(() => {
        explain('③ process_arguments：最终汇成 argc + argv 交给程序。', 'info');
        codeHL([11, 15]);
        if ($('mt-pa1-status')) $('mt-pa1-status').textContent = 'argc=3, argv=["shell","-l","/bin"]';
    }, spd(700 + args.length * 800));
    State.setTimeout(() => {
        explain('✓ 参数链表是让用户程序能收到 argc/argv 的数据结构基础。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(700 + args.length * 800 + 800));
};

// ===== M11-02 进程参数(2)：注入参数到进程地址空间（src/task/process.c）=====
Simulators.processArgs2 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 进程参数(2) =====', 'info');
    explain('process_inject_arguments 把参数链表拷进新进程的用户内存。', 'info');
    explain('在进程地址空间分配 argv 数组，逐个拷参数串并登记。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:16px;align-items:flex-start">
                <div style="min-width:130px">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">内核侧参数链表</div>
                    <div id="mt-pa2-src" style="display:flex;flex-direction:column;gap:3px"></div>
                </div>
                <div id="mt-pa2-pipe" class="viz-stage" style="flex:1;height:90px;align-self:center"></div>
                <div style="min-width:130px">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">进程地址空间 argv[]</div>
                    <div id="mt-pa2-dst" style="display:flex;flex-direction:column;gap:3px"></div>
                </div>
            </div>
            <div id="mt-pa2-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备注入参数…</div>
        </div>`);
    const args = ['shell', '-l', '/bin'];
    if ($('mt-pa2-src')) $('mt-pa2-src').innerHTML = args.map((a, i) => `<div id="mt-pa2-s-${i}" style="padding:5px 8px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">"${a}"</div>`).join('');
    if ($('mt-pa2-dst')) $('mt-pa2-dst').innerHTML = args.map((a, i) => `<div id="mt-pa2-d-${i}" style="padding:5px 8px;background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:4px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">argv[${i}] = ?</div>`).join('');
    setMetrics(0, 0, 'argc=3');
    explain('① process_count_command_arguments 先数出 argc=3。', 'info');
    codeHL([6, 11]);
    State.setTimeout(() => {
        explain('② process_malloc 在进程内存分配 argv 指针数组。', 'info');
        codeHL([14, 19]);
        if ($('mt-pa2-status')) $('mt-pa2-status').textContent = 'process_malloc(argc 个 char*)';
    }, spd(900));
    State.setTimeout(() => {
        explain('③ 遍历链表，把每个参数串拷进进程内存并登记 argv[i]。', 'info');
        codeHL([22, 30]);
        args.forEach((a, i) => State.setTimeout(() => {
            flyBall($('mt-pa2-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--green)', dur: '0.7s' });
            const s = $('mt-pa2-s-' + i), d = $('mt-pa2-d-' + i);
            if (s) { s.style.borderColor = 'var(--green)'; s.style.color = 'var(--green)'; }
            State.setTimeout(() => { if (d) { d.style.borderStyle = 'solid'; d.style.borderColor = 'var(--green)'; d.style.color = 'var(--green)'; d.innerHTML = `argv[${i}] = "${a}"`; d.classList.add('node-flash'); } }, spd(350));
            if ($('mt-pa2-status')) $('mt-pa2-status').textContent = `拷贝 "${a}" → argv[${i}]`;
            setMetrics(i + 1, i + 1, 'argc=3');
        }, spd(i * 800)));
    }, spd(1800));
    State.setTimeout(() => {
        explain('④ 把 argc/argv 写进 process->arguments 供启动时读取。', 'info');
        codeHL([32, 34]);
        if ($('mt-pa2-status')) $('mt-pa2-status').textContent = '✓ argc/argv 写入进程结构';
    }, spd(1800 + args.length * 800 + 400));
    State.setTimeout(() => {
        explain('✓ 参数已搬进进程自己的地址空间，程序能在本进程读到它们。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(1800 + args.length * 800 + 1200));
};

// ===== M11-03 进程参数(3)：用户侧解析 argc/argv（programs/stdlib/src/start.c）=====
Simulators.processArgs3 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 进程参数(3) =====', 'info');
    explain('用户程序启动桩 c_start：从内核取回 argc/argv 再调 main。', 'info');
    explain('这是参数从内核到用户程序的最后一棒。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;align-items:center;margin-bottom:14px">
                <div id="mt-pa3-k" style="flex:1;text-align:center;padding:12px;background:rgba(0,0,0,.3);border:2px solid var(--purple);border-radius:8px;font-size:11px;font-family:var(--mono);color:var(--purple)">内核<br>已注入 argc/argv</div>
                <div id="mt-pa3-pipe" class="viz-stage" style="flex:1;height:36px"></div>
                <div id="mt-pa3-u" style="flex:1;text-align:center;padding:12px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;font-size:11px;font-family:var(--mono)">c_start<br>启动桩</div>
            </div>
            <div id="mt-pa3-main" style="text-align:center;padding:12px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:12px">main(argc, argv) 待调用</div>
            <div id="mt-pa3-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备取回参数…</div>
        </div>`);
    setMetrics(0, 0, 'int 0x80');
    const steps = [
        { hl: [2], t: 'extern main：声明用户写的真正入口', box: null, c: 'var(--blue)' },
        { hl: [7, 8], t: 'peachos_process_get_arguments：经命令8向内核索要参数', box: 'mt-pa3-u', c: 'var(--purple)' },
        { hl: [11], t: '内核把本进程的 argc/argv 填回结构体', box: 'mt-pa3-u', c: 'var(--green)' },
        { hl: [11], t: 'main(argc, argv)：交给用户代码，参数到位', box: 'mt-pa3-main', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).style.color = s.c; $(s.box).classList.add('node-flash'); }
        flyBall($('mt-pa3-pipe'), { dir: i === 1 ? 'l2r' : 'r2l', label: i === 1 ? 'req' : 'argv', color: s.c, dur: '0.7s' });
        if (i === 3 && $('mt-pa3-main')) $('mt-pa3-main').innerHTML = 'main(3, ["shell","-l","/bin"]) ✓';
        if ($('mt-pa3-status')) $('mt-pa3-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'int 0x80');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 用户 main 收到内核注入的 argc/argv，参数传递全链路打通。', 'success');
        if ($('mt-pa3-status')) $('mt-pa3-status').textContent = '✓ 参数已交付 main';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M11-04 实现 system 命令：shell 主循环（programs/shell/src/shell.c）=====
Simulators.systemCommand = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 system 命令 =====', 'info');
    explain('shell 主循环：打印提示符 → 读一行 → 解析运行 → 回到循环。', 'info');
    explain('peachos_system_run 把命令行拆成程序名+参数并加载运行。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">📺 Shell 终端</div>
            <div id="mt-sc-term" style="background:#000;border:2px solid var(--border);border-radius:6px;padding:12px;min-height:80px;font-family:var(--mono);font-size:13px;color:#22c55e;margin-bottom:12px">PeachOS v1.0.0<br></div>
            <div id="mt-sc-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="mt-sc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">shell 启动…</div>
        </div>`);
    setMetrics(0, 0, '循环');
    const steps = [
        { hl: [4], t: '打印版本横幅 PeachOS v1.0.0', term: 'PeachOS v1.0.0<br>', c: 'var(--blue)' },
        { hl: [7], t: 'print("> ")：打印提示符', term: 'PeachOS v1.0.0<br>> ', c: 'var(--green)' },
        { hl: [10], t: 'readline 阻塞读入整行命令(带回显)', term: 'PeachOS v1.0.0<br>> blank.elf', c: 'var(--yellow)' },
        { hl: [14], t: 'peachos_system_run("blank.elf")：解析并加载运行', term: 'PeachOS v1.0.0<br>> blank.elf<br><span style="color:#888">[运行 blank.elf]</span>', c: 'var(--purple)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('mt-sc-term')) $('mt-sc-term').innerHTML = s.term;
        flyBall($('mt-sc-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('mt-sc-status')) $('mt-sc-status').textContent = s.t;
        setMetrics(i + 1, i + 1, '循环');
    }, spd(600 + i * 1100)));
    State.setTimeout(() => {
        explain('✓ 读命令→运行程序→循环，shell 成为用户与内核交互的门面。', 'success');
        if ($('mt-sc-status')) $('mt-sc-status').textContent = '✓ shell 主循环运转';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1100));
};

// ===== M11-05 实现程序终止（src/task/process.c）=====
Simulators.programTermination = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现程序终止 =====', 'info');
    explain('process_terminate：先从进程表解链，再回收全部资源。', 'info');
    explain('依次释放分配内存、程序映像、用户栈、任务、进程结构。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">进程资源回收（自顶向下）</div>
            <div id="mt-pt-res" style="display:flex;flex-direction:column;gap:4px;margin-bottom:12px"></div>
            <div id="mt-pt-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="mt-pt-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备终止进程…</div>
        </div>`);
    const res = ['从 processes[] 解链', '① 释放 malloc 的内存', '② 释放程序映像', '③ 释放用户栈', '④ 释放任务(含页目录)', '⑤ 释放进程结构'];
    if ($('mt-pt-res')) $('mt-pt-res').innerHTML = res.map((r, i) => `<div id="mt-pt-r-${i}" style="padding:6px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${r}</div>`).join('');
    setMetrics(0, 0, '资源回收');
    const steps = [
        { hl: [2, 9], t: 'process_unlink：从进程表移除，必要时切到其它进程', idx: [0], c: 'var(--yellow)' },
        { hl: [15], t: 'process_terminate_allocations 释放进程申请的内存', idx: [1], c: 'var(--blue)' },
        { hl: [16, 23], t: '释放程序映像与用户栈', idx: [2, 3], c: 'var(--purple)' },
        { hl: [24, 28], t: 'task_free 释放任务(含页目录) + kfree 进程结构', idx: [4, 5], c: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.idx.forEach(k => { const el = $('mt-pt-r-' + k); if (el) { el.style.borderLeftColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.45)'; el.classList.add('node-flash'); } });
        flyBall($('mt-pt-pipe'), { dir: 'r2l', label: '♻', color: s.c, dur: '0.7s' });
        if ($('mt-pt-status')) $('mt-pt-status').textContent = s.t;
        setMetrics(i + 1, i + 1, '资源回收');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 进程干净退出：解链 + 五步回收，不留内存泄漏。', 'success');
        if ($('mt-pt-status')) $('mt-pt-status').textContent = '✓ 进程已终止并回收';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M11-06 处理程序崩溃：异常隔离（src/idt/idt.c）=====
Simulators.handleCrashes = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 处理程序崩溃 =====', 'info');
    explain('用户进程触发 CPU 异常时，内核不再整机 panic，只终止闯祸进程。', 'info');
    explain('idt_handle_exception → process_terminate + task_next，系统照常存活。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;margin-bottom:14px">
                <div id="mt-hc-p1" style="flex:1;text-align:center;padding:10px;background:rgba(0,0,0,.3);border:2px solid var(--green);border-radius:8px;font-size:11px;font-family:var(--mono);color:var(--green)">进程 A<br>运行中</div>
                <div id="mt-hc-p2" style="flex:1;text-align:center;padding:10px;background:rgba(0,0,0,.3);border:2px solid var(--blue);border-radius:8px;font-size:11px;font-family:var(--mono);color:var(--blue)">进程 B<br>运行中</div>
                <div id="mt-hc-sys" style="flex:1;text-align:center;padding:10px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;font-size:11px;font-family:var(--mono)">内核<br>存活</div>
            </div>
            <div id="mt-hc-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="mt-hc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">进程正常运行…</div>
        </div>`);
    setMetrics(0, 0, '故障隔离');
    const steps = [
        { hl: [2, 3], t: '进程 A 非法访问 → 触发 CPU 异常(0~0x1F)', s: '⚠ 进程 A 触发异常', c: 'var(--red)' },
        { hl: [5], t: 'idt_handle_exception：terminate 闯祸的当前进程', s: '终止进程 A', c: 'var(--red)' },
        { hl: [7], t: 'task_next：切到下一个任务继续运行', s: '切到进程 B', c: 'var(--green)' },
        { hl: [16, 19], t: 'idt_init 已把前 0x20 异常都挂到此回调', s: '系统照常存活', c: 'var(--blue)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, i < 2 ? 'error' : 'info');
        codeHL(s.hl);
        if (i === 1 && $('mt-hc-p1')) { $('mt-hc-p1').style.borderColor = 'var(--red)'; $('mt-hc-p1').style.color = 'var(--red)'; $('mt-hc-p1').innerHTML = '进程 A<br>✗ 已终止'; $('mt-hc-p1').classList.add('node-flash'); }
        if (i === 2 && $('mt-hc-p2')) { $('mt-hc-p2').classList.add('node-flash'); $('mt-hc-p2').innerHTML = '进程 B<br>✓ 继续运行'; }
        if (i === 3 && $('mt-hc-sys')) { $('mt-hc-sys').style.borderColor = 'var(--green)'; $('mt-hc-sys').style.color = 'var(--green)'; $('mt-hc-sys').innerHTML = '内核<br>✓ 未崩溃'; }
        flyBall($('mt-hc-pipe'), { dir: 'l2r', label: i < 2 ? '✗' : '✓', color: s.c, dur: '0.7s' });
        if ($('mt-hc-status')) $('mt-hc-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '故障隔离');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 单进程崩溃被隔离，内核与其它进程不受影响——多任务系统的健壮性。', 'success');
        if ($('mt-hc-status')) $('mt-hc-status').textContent = '✓ 故障隔离成功';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M11-07 实现 exit 命令（src/isr80h/process.c）=====
Simulators.exitCommand = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 exit 命令 =====', 'info');
    explain('系统调用命令 9：用户程序请求退出自己。', 'info');
    explain('终止当前进程 → task_next 切到下一个(通常切回 shell)。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;align-items:center;margin-bottom:14px">
                <div id="mt-ex-prog" style="flex:1;text-align:center;padding:12px;background:rgba(0,0,0,.3);border:2px solid var(--blue);border-radius:8px;font-size:11px;font-family:var(--mono);color:var(--blue)">用户程序<br>main 返回</div>
                <div id="mt-ex-pipe" class="viz-stage" style="flex:1;height:36px"></div>
                <div id="mt-ex-shell" style="flex:1;text-align:center;padding:12px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;font-size:11px;font-family:var(--mono)">shell<br>等待</div>
            </div>
            <div id="mt-ex-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">程序运行中…</div>
        </div>`);
    setMetrics(0, 0, 'cmd 9');
    const steps = [
        { hl: [4], t: 'task_current()->process：取发起调用的当前进程', box: 'mt-ex-prog', c: 'var(--blue)' },
        { hl: [6], t: 'process_terminate：解链 + 回收内存/栈/任务/页目录', box: 'mt-ex-prog', c: 'var(--red)' },
        { hl: [8], t: 'task_next：当前任务已消失，切到下一个', box: null, c: 'var(--green)' },
        { hl: [9], t: '返回 → 通常切回 shell 继续接收命令', box: 'mt-ex-shell', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (i === 1 && $('mt-ex-prog')) { $('mt-ex-prog').style.borderColor = 'var(--red)'; $('mt-ex-prog').style.color = 'var(--red)'; $('mt-ex-prog').innerHTML = '用户程序<br>✗ 已退出'; $('mt-ex-prog').classList.add('node-flash'); }
        if (i === 3 && $('mt-ex-shell')) { $('mt-ex-shell').style.borderColor = 'var(--green)'; $('mt-ex-shell').style.color = 'var(--green)'; $('mt-ex-shell').innerHTML = 'shell<br>✓ 恢复'; $('mt-ex-shell').classList.add('node-flash'); }
        flyBall($('mt-ex-pipe'), { dir: 'r2l', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('mt-ex-status')) $('mt-ex-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'cmd 9');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ exit 与程序终止配套：用户程序能主动、干净地退出。', 'success');
        if ($('mt-ex-status')) $('mt-ex-status').textContent = '✓ 已退出并切回 shell';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M11-08 处理大小写与 Caps Lock（src/keyboard/classic.c）=====
Simulators.capsLockCase = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 处理大小写与 Caps Lock =====', 'info');
    explain('扫描码先查表得「大写」基准字符，再按 Caps Lock 状态决定大小写。', 'info');
    explain('Caps Lock 键(0x3A)会翻转大小写锁定状态。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;align-items:center;margin-bottom:14px">
                <div id="mt-cl-scan" style="min-width:90px;text-align:center;padding:12px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:12px">扫描码<br>0x1E</div>
                <div id="mt-cl-pipe" class="viz-stage" style="flex:1;height:36px"></div>
                <div id="mt-cl-char" style="min-width:90px;text-align:center;padding:12px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:18px">?</div>
            </div>
            <div style="text-align:center;margin-bottom:10px">
                <span id="mt-cl-lock" style="display:inline-block;padding:6px 16px;border-radius:6px;font-family:var(--mono);font-size:12px;background:rgba(239,68,68,.2);border:1px solid var(--red);color:var(--red)">Caps Lock: OFF</span>
            </div>
            <div id="mt-cl-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备转换扫描码…</div>
        </div>`);
    setMetrics(0, 0, 'scancode');
    const steps = [
        { hl: [4, 8], t: '校验扫描码范围，越界返回 0', char: '?', c: 'var(--yellow)' },
        { hl: [10], t: '查表 keyboard_scan_set_one[0x1E] = 大写 "A"', char: 'A', c: 'var(--blue)' },
        { hl: [11, 17], t: 'Caps Lock OFF → 把 A..Z 加 32 转小写', char: 'a', c: 'var(--green)' },
        { hl: [22, 30], t: '按 Caps Lock 键(0x3A) → 翻转锁定状态为 ON', char: 'a', c: 'var(--purple)', lock: true }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('mt-cl-char')) { $('mt-cl-char').textContent = s.char; $('mt-cl-char').style.color = s.c; $('mt-cl-char').style.borderColor = s.c; if (i >= 1) $('mt-cl-char').classList.add('node-flash'); }
        if (s.lock && $('mt-cl-lock')) { $('mt-cl-lock').textContent = 'Caps Lock: ON'; $('mt-cl-lock').style.background = 'rgba(34,197,94,.2)'; $('mt-cl-lock').style.borderColor = 'var(--green)'; $('mt-cl-lock').style.color = 'var(--green)'; }
        flyBall($('mt-cl-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('mt-cl-status')) $('mt-cl-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'scancode');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 扫描码→字符→大小写，键盘输入支持完整字符集。', 'success');
        if ($('mt-cl-status')) $('mt-cl-status').textContent = '✓ 大小写处理完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M11-09 多任务并发运行（src/task/task.c）=====
Simulators.multitaskingTopic = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 多任务并发运行 =====', 'info');
    explain('时钟中断驱动调度：在多个任务的寄存器现场间环形轮转切换。', 'info');
    explain('task_get_next 到链表尾就回到头，task_next 恢复下一个任务并运行。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">任务链表（环形轮转）</div>
            <div id="mt-ms-tasks" style="display:flex;align-items:center;gap:8px;justify-content:center;margin-bottom:14px"></div>
            <div id="mt-ms-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="mt-ms-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备调度…</div>
        </div>`);
    const tasks = ['shell', 'blank', 'prog'];
    if ($('mt-ms-tasks')) $('mt-ms-tasks').innerHTML = tasks.map((t, i) => `<div id="mt-ms-t-${i}" style="text-align:center;padding:10px 14px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${t}</div>`).join('<span style="color:var(--text-dim)">→</span>') + '<span style="color:var(--text-dim)">↻</span>';
    setMetrics(0, 0, '环形轮转');
    let cur = 0;
    const steps = [
        { hl: [2, 8], t: 'task_get_next：取下一个任务(到尾回到头，环形)', c: 'var(--blue)' },
        { hl: [11, 18], t: 'task_next：切到下一个并恢复其现场', c: 'var(--green)' },
        { hl: [20, 24], t: 'task_switch：换 current_task + 切页目录(CR3)', c: 'var(--purple)' },
        { hl: [18], t: 'task_return：iret 恢复现场运行 → 轮转下一轮', c: 'var(--yellow)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        tasks.forEach((t, k) => { const el = $('mt-ms-t-' + k); if (el) { const on = k === (cur % tasks.length); el.style.borderColor = on ? 'var(--green)' : 'var(--border)'; el.style.color = on ? 'var(--green)' : 'var(--text-muted)'; el.style.background = on ? 'rgba(34,197,94,.15)' : 'rgba(0,0,0,.3)'; if (on) el.classList.add('node-flash'); } });
        flyBall($('mt-ms-pipe'), { dir: 'l2r', label: tasks[cur % tasks.length], color: s.c, dur: '0.7s' });
        if ($('mt-ms-status')) $('mt-ms-status').textContent = `运行中: ${tasks[cur % tasks.length]} — ${s.t}`;
        cur++;
        setMetrics(i + 1, i + 1, '环形轮转');
    }, spd(600 + i * 1100)));
    State.setTimeout(() => {
        explain('✓ 时钟中断不断触发 task_next，多个程序看起来"同时"运行 = 多任务。', 'success');
        if ($('mt-ms-status')) $('mt-ms-status').textContent = '✓ 多任务并发运转';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1100));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
