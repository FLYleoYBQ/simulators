/**
 * 模块十 · 系统调用与用户态 —— 主面板模拟器
 *
 * 知识点（与 data.js syscall.topics 的 simulate 字段一一对应）：
 *   syscallWhy / isr80hHandler / registerCommands / commandProcessLoad /
 *   commandSystemRun / commandExit / processFread / userSyscallStub
 *
 * codeHL(n) 对齐 codes/code-10-syscall.js 对应 code 字符串的「面板相对行号」(第 1 行=1)。
 * DOM id 统一用 sys- 前缀避免冲突。
 */

// ===== M10-01 为什么需要系统调用（概念课）=====
Simulators.syscallWhy = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 为什么需要系统调用 =====', 'info');
    explain('Ring3 用户程序无权直接碰硬件，想打印/读键盘/申请内存都得「请内核代劳」。', 'info');
    explain('通道就是软中断 int 0x80：一道受控的入口，把控制权从 Ring3 交给 Ring0。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:16px;margin-bottom:14px">
                <div id="sys-why-user" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:14px;font-size:12px">
                    <div style="font-size:22px">🔒</div><b style="color:var(--yellow)">Ring3 用户程序</b>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:6px">不能写显存 / 不能碰端口</div>
                </div>
                <div id="sys-why-gate" style="min-width:90px;text-align:center;align-self:center;font-family:var(--mono);font-size:12px;color:var(--text-muted)">int 0x80<br>──▶</div>
                <div id="sys-why-kernel" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:14px;font-size:12px">
                    <div style="font-size:22px">👑</div><b style="color:var(--green)">Ring0 内核</b>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:6px">代为完成特权操作</div>
                </div>
            </div>
            <div id="sys-why-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="sys-why-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备演示系统调用动机…</div>
        </div>`);
    setMetrics(0, 'Ring3→Ring0', 'int 0x80');
    const steps = [
        { hl: [6, 7], t: '用户程序想直接写显存 → 越权，CPU 触发异常', box: 'sys-why-user', c: 'var(--red)', s: '✗ 直接碰硬件被禁止' },
        { hl: [9, 11], t: '改为：命令号入 rax、参数压栈', box: 'sys-why-user', c: 'var(--yellow)', s: '准备命令号与参数' },
        { hl: [13, 14], t: 'int 0x80：经 IDT 0x80 门受控陷入内核(Ring0)', box: 'sys-why-gate', c: 'var(--blue)', s: 'int 0x80 陷入内核' },
        { hl: [16], t: '内核校验后代劳，再 iretq 返回，结果在 rax', box: 'sys-why-kernel', c: 'var(--green)', s: '✓ 内核代劳并返回' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, i === 0 ? 'warn' : 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).classList.add('node-flash'); }
        if ($('sys-why-pipe')) flyBall($('sys-why-pipe'), { dir: i === 3 ? 'r2l' : 'l2r', label: i === 2 ? 'int' : String(i + 1), color: s.c, dur: '0.7s' });
        if ($('sys-why-status')) $('sys-why-status').textContent = s.s;
        setMetrics(i + 1, 'Ring3→Ring0', 'int 0x80');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 系统调用 = 用户态请求内核服务的唯一受控通道，隔离与协作兼得。', 'success');
        if ($('sys-why-status')) $('sys-why-status').textContent = '✓ 系统调用动机已明';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M10-02 系统调用总处理 isr80h_handler（src/idt/idt.c）=====
Simulators.isr80hHandler = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 系统调用总处理 isr80h_handler =====', 'info');
    explain('int 0x80 陷入后，汇编 wrapper 把命令号(rax)与现场交给 isr80h_handler。', 'info');
    explain('它先切内核页表、存任务现场，再按命令号查表分发，结果经 rax 返回。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">isr80h_handler(command, frame) 执行流水线</div>
            <div id="sys-h-flow" style="display:flex;flex-direction:column;gap:4px;margin-bottom:12px"></div>
            <div id="sys-h-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="sys-h-rax" style="padding:8px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">rax = ?（返回值）</div>
        </div>`);
    const flow = ['① kernel_page() 切内核地址空间', '② task_current_save_state 存任务现场', '③ isr80h_handle_command 按号查表分发', '④ task_page() 切回任务页表', '⑤ return res → 结果放 rax 返回'];
    if ($('sys-h-flow')) $('sys-h-flow').innerHTML = flow.map((f, i) => `<div id="sys-h-f-${i}" style="padding:6px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${f}</div>`).join('');
    setMetrics(0, 0, '查表 O(1)');
    const steps = [
        { hl: [6], t: 'kernel_page()：切到内核地址空间，内核才能访问自身数据', idx: 0, c: 'var(--blue)' },
        { hl: [7], t: 'task_current_save_state：把用户现场存进当前任务', idx: 1, c: 'var(--purple)' },
        { hl: [8, 19], t: 'isr80h_handle_command：按命令号在 isr80h_commands[] 查表调函数', idx: 2, c: 'var(--green)' },
        { hl: [9], t: 'task_page()：切回当前任务页表', idx: 3, c: 'var(--yellow)' },
        { hl: [10], t: 'return res：处理结果经 rax 返回用户态', idx: 4, c: 'var(--pink)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const el = $('sys-h-f-' + s.idx); if (el) { el.style.borderLeftColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.45)'; el.classList.add('node-flash'); }
        if ($('sys-h-pipe')) flyBall($('sys-h-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if (i === 4 && $('sys-h-rax')) { $('sys-h-rax').innerHTML = 'rax = <span style="color:var(--green)">result</span>（返回用户态）'; $('sys-h-rax').style.borderColor = 'var(--green)'; }
        setMetrics(i + 1, i + 1, '查表 O(1)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ isr80h_handler 是所有系统调用的统一入口：切页表→存现场→查表→返回。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M10-03 注册系统调用命令表（src/isr80h/isr80h.c）=====
Simulators.registerCommands = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 注册系统调用命令表 =====', 'info');
    explain('isr80h_register_commands 把命令号 0~15 映射到各自的处理函数。', 'info');
    explain('用户传入的命令号(rax)就是这张函数指针表 isr80h_commands[] 的下标。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">isr80h_commands[0..15] 命令分发表</div>
            <div id="sys-rc-table" style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:12px"></div>
            <div id="sys-rc-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="sys-rc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">命令表为空…</div>
        </div>`);
    const cmds = ['0 SUM', '1 PRINT', '2 GETKEY', '3 PUTCHAR', '4 MALLOC', '5 FREE', '6 PLOAD', '7 SYSRUN', '8 ARGS', '9 EXIT', '10 FOPEN', '11 FCLOSE', '12 FREAD', '13 FSEEK', '14 FSTAT', '15 REALLOC'];
    if ($('sys-rc-table')) $('sys-rc-table').innerHTML = cmds.map((c, i) => `<div id="sys-rc-c-${i}" style="padding:6px 4px;background:rgba(0,0,0,.35);border:1px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:10px;color:var(--text-muted);text-align:center">${c}</div>`).join('');
    setMetrics(0, 0, '16 命令');
    const steps = [
        { hl: [4, 6], t: '命令 0~2：SUM / PRINT / GETKEY 登记进表', idx: [0, 1, 2], c: 'var(--blue)' },
        { hl: [7, 9], t: '命令 3~5：PUTCHAR / MALLOC / FREE', idx: [3, 4, 5], c: 'var(--purple)' },
        { hl: [10, 13], t: '命令 6~9：进程加载 / 系统运行 / 取参 / EXIT', idx: [6, 7, 8, 9], c: 'var(--green)' },
        { hl: [14, 19], t: '命令 10~15：文件类 FOPEN/FREAD… 与 REALLOC', idx: [10, 11, 12, 13, 14, 15], c: 'var(--yellow)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.idx.forEach(k => { const el = $('sys-rc-c-' + k); if (el) { el.style.borderColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.5)'; el.classList.add('node-flash'); } });
        if ($('sys-rc-pipe')) flyBall($('sys-rc-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('sys-rc-status')) $('sys-rc-status').textContent = s.t;
        setMetrics(i + 1, s.idx.length, '16 命令');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 16 个系统调用全部登记进函数指针表，handler 按号 O(1) 查表分发。', 'success');
        if ($('sys-rc-status')) $('sys-rc-status').textContent = '✓ 命令分发表注册完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M10-04 命令：加载并启动进程（src/isr80h/process.c）=====
Simulators.commandProcessLoad = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 命令6：加载并启动进程 =====', 'info');
    explain('从用户栈取文件名，拼成 0:/ 路径，加载为进程并切过去运行。', 'info');
    explain('这是 shell 启动另一个程序的内核侧实现。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">isr80h_command6_process_load_start 流程</div>
            <div id="sys-pl-flow" style="display:flex;flex-direction:column;gap:4px;margin-bottom:12px"></div>
            <div id="sys-pl-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="sys-pl-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备加载进程…</div>
        </div>`);
    const flow = ['① 从用户栈取文件名指针', '② copy_string_from_task 跨页表拷文件名', '③ 拼成 "0:/文件名" 路径', '④ process_load_switch 加载为进程', '⑤ task_switch + task_return 跳过去运行'];
    if ($('sys-pl-flow')) $('sys-pl-flow').innerHTML = flow.map((f, i) => `<div id="sys-pl-f-${i}" style="padding:6px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${f}</div>`).join('');
    setMetrics(0, 0, 'O(文件)');
    const steps = [
        { hl: [4, 5], t: 'task_get_stack_item：从用户栈取文件名指针', idx: 0, c: 'var(--blue)' },
        { hl: [7, 8], t: 'copy_string_from_task：跨进程页表把文件名拷进内核', idx: 1, c: 'var(--purple)' },
        { hl: [12, 15], t: 'strcpy 拼成 "0:/文件名" 完整路径', idx: 2, c: 'var(--yellow)' },
        { hl: [17, 19], t: 'process_load_switch：把程序加载为新进程', idx: 3, c: 'var(--green)' },
        { hl: [24, 25], t: 'task_switch + task_return：iretq 跳进新进程运行', idx: 4, c: 'var(--pink)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const el = $('sys-pl-f-' + s.idx); if (el) { el.style.borderLeftColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.45)'; el.classList.add('node-flash'); }
        if ($('sys-pl-pipe')) flyBall($('sys-pl-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('sys-pl-status')) $('sys-pl-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'O(文件)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 用户程序通过命令6 让内核加载并切到另一个程序，进程得以接力运行。', 'success');
        if ($('sys-pl-status')) $('sys-pl-status').textContent = '✓ 进程加载并启动完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M10-05 命令：按参数运行系统命令（src/isr80h/process.c）=====
Simulators.commandSystemRun = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 命令7：按参数运行系统命令 =====', 'info');
    explain('取用户传入的参数链(argv)，首项当程序名，@:/ 加载并注入参数后运行。', 'info');
    explain('这是 shell 解析命令行（如 "echo hi"）并执行的内核侧。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">isr80h_command7_invoke_system_command 流程</div>
            <div id="sys-sr-flow" style="display:flex;flex-direction:column;gap:4px;margin-bottom:12px"></div>
            <div id="sys-sr-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="sys-sr-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备解析命令行…</div>
        </div>`);
    const flow = ['① 取参数链(argv)并转物理地址', '② 校验参数非空', '③ 首项即程序名 → 拼 "@:/程序名"', '④ process_load_switch 加载进程', '⑤ process_inject_arguments 注入 argv', '⑥ task_switch + task_return 运行'];
    if ($('sys-sr-flow')) $('sys-sr-flow').innerHTML = flow.map((f, i) => `<div id="sys-sr-f-${i}" style="padding:6px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${f}</div>`).join('');
    setMetrics(0, 0, 'O(argv)');
    const steps = [
        { hl: [4, 6], t: 'task_virtual_address_to_physical：取参数链并转物理址', idx: [0], c: 'var(--blue)' },
        { hl: [7, 8], t: '校验 arguments 非空、首项参数非空字符串', idx: [1], c: 'var(--yellow)' },
        { hl: [10, 17], t: '首项 argument 当程序名，拼 "@:/程序名" 路径', idx: [2], c: 'var(--purple)' },
        { hl: [19, 22], t: 'process_load_switch：@:/ 主分区加载进程', idx: [3], c: 'var(--green)' },
        { hl: [24, 27], t: 'process_inject_arguments：把 argv 注入新进程', idx: [4], c: 'var(--pink)' },
        { hl: [30, 31], t: 'task_switch + task_return：切过去运行', idx: [5], c: 'var(--blue)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.idx.forEach(k => { const el = $('sys-sr-f-' + k); if (el) { el.style.borderLeftColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.45)'; el.classList.add('node-flash'); } });
        if ($('sys-sr-pipe')) flyBall($('sys-sr-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('sys-sr-status')) $('sys-sr-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'O(argv)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 命令7 把「程序名 + 参数」变成一个带 argv 的运行中进程，是 shell 执行命令的核心。', 'success');
        if ($('sys-sr-status')) $('sys-sr-status').textContent = '✓ 带参运行系统命令完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M10-06 命令：进程退出 exit（src/isr80h/process.c）=====
Simulators.commandExit = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 命令9：进程退出 exit =====', 'info');
    explain('终止当前进程、回收其全部资源，再 task_next 切到下一个任务。', 'info');
    explain('这是用户程序 return/exit 后内核做的收尾工作。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;align-items:center;margin-bottom:14px">
                <div id="sys-ex-proc" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--green);border-radius:8px;padding:14px;font-family:var(--mono);font-size:12px;color:var(--green)">当前进程<br><span style="font-size:10px;color:var(--text-dim)">运行中 (内存/页表/句柄)</span></div>
                <div id="sys-ex-pipe" class="viz-stage" style="flex:1;height:36px"></div>
                <div id="sys-ex-next" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:14px;font-family:var(--mono);font-size:12px;color:var(--text-muted)">下一个任务<br><span style="font-size:10px">等待调度</span></div>
            </div>
            <div id="sys-ex-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">进程运行中…</div>
        </div>`);
    setMetrics(0, 0, '回收');
    const steps = [
        { hl: [4], t: 'task_current()->process：取当前正在运行的进程', s: '定位当前进程', act: null },
        { hl: [5], t: 'process_terminate：释放进程内存/页表/文件句柄', s: '回收进程资源', act: 'term' },
        { hl: [6], t: 'task_next：切到下一个任务继续运行', s: '切到下一任务', act: 'next' },
        { hl: [7], t: 'return 0：退出处理完成，CPU 去跑别的进程', s: '✓ 退出收尾完成', act: 'done' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, i === 1 ? 'warn' : 'info');
        codeHL(s.hl);
        if (s.act === 'term' && $('sys-ex-proc')) { $('sys-ex-proc').style.borderColor = 'var(--red)'; $('sys-ex-proc').style.color = 'var(--red)'; $('sys-ex-proc').innerHTML = '当前进程<br><span style="font-size:10px;color:var(--red)">✗ 已终止/回收</span>'; }
        if (s.act === 'next') { if ($('sys-ex-pipe')) flyBall($('sys-ex-pipe'), { dir: 'l2r', label: 'next', color: 'var(--blue)', dur: '0.8s' }); if ($('sys-ex-next')) { $('sys-ex-next').style.borderColor = 'var(--green)'; $('sys-ex-next').style.color = 'var(--green)'; $('sys-ex-next').innerHTML = '下一个任务<br><span style="font-size:10px">▶ 获得 CPU</span>'; $('sys-ex-next').classList.add('node-flash'); } }
        if ($('sys-ex-status')) $('sys-ex-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '回收');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 命令9 干净地回收退出进程的资源并把 CPU 让给下一个任务，避免泄漏。', 'success');
        if ($('sys-ex-status')) $('sys-ex-status').textContent = '✓ 进程退出完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M10-07 进程态文件读取校验（src/task/process.c）=====
Simulators.processFread = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 进程态文件读取校验 process_fread =====', 'info');
    explain('用户给的缓冲指针不可信：要先校验它属于该进程合法内存，再转物理址。', 'info');
    explain('防止用户传非法指针让内核越权写内存，这是系统调用的安全封装。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">process_fread 安全校验链</div>
            <div id="sys-fr-flow" style="display:flex;flex-direction:column;gap:4px;margin-bottom:12px"></div>
            <div id="sys-fr-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="sys-fr-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备校验缓冲…</div>
        </div>`);
    const flow = ['① 取文件句柄 handle', '② 校验缓冲在进程合法内存内(否则终止进程)', '③ 用户虚址 → 物理址翻译', '④ 用物理缓冲调底层 VFS fread'];
    if ($('sys-fr-flow')) $('sys-fr-flow').innerHTML = flow.map((f, i) => `<div id="sys-fr-f-${i}" style="padding:6px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${f}</div>`).join('');
    setMetrics(0, 0, '安全读');
    const steps = [
        { hl: [5, 7], t: 'process_file_handle_get：取文件描述符对应句柄', idx: 0, c: 'var(--blue)' },
        { hl: [9, 12], t: 'process_validate_memory_or_terminate：校验缓冲合法，越界则终止进程', idx: 1, c: 'var(--red)' },
        { hl: [14, 16], t: 'task_virtual_address_to_physical：把用户虚址转物理址', idx: 2, c: 'var(--purple)' },
        { hl: [18, 20], t: 'fread(phys_ptr,...)：用物理缓冲真正读文件', idx: 3, c: 'var(--green)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, i === 1 ? 'warn' : 'info');
        codeHL(s.hl);
        const el = $('sys-fr-f-' + s.idx); if (el) { el.style.borderLeftColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.45)'; el.classList.add('node-flash'); }
        if ($('sys-fr-pipe')) flyBall($('sys-fr-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('sys-fr-status')) $('sys-fr-status').textContent = s.t;
        setMetrics(i + 1, i + 1, '安全读');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 先校验、再翻译、后读取：内核绝不盲信用户指针，这是系统调用安全的关键。', 'success');
        if ($('sys-fr-status')) $('sys-fr-status').textContent = '✓ 安全读取校验完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M10-08 用户态系统调用桩（programs/stdlib/src/peachos.asm）=====
Simulators.userSyscallStub = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 用户态系统调用桩 peachos.asm =====', 'info');
    explain('[BITS 64] 用户库把每个系统调用包成函数：命令号入 rax、参数压栈、int 0x80。', 'info');
    explain('64 位用 rax 传命令号、用栈传参，调用后 add rsp 清栈再 ret。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;align-items:flex-start">
                <div style="min-width:140px">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">寄存器 / 栈</div>
                    <div id="sys-st-rax" style="padding:6px 8px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;margin-bottom:4px">rax = ?</div>
                    <div id="sys-st-stack" style="padding:6px 8px;background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">栈：空</div>
                </div>
                <div style="flex:1">
                    <div id="sys-st-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
                    <div id="sys-st-ring" style="text-align:center;padding:14px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:13px">当前：<b style="color:var(--yellow)">Ring3 用户态</b></div>
                </div>
            </div>
            <div id="sys-st-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备发起系统调用…</div>
        </div>`);
    setMetrics(0, 0, 'rax+栈');
    const steps = [
        { hl: [4, 5], t: 'print: push qword rdi —— 把字符串指针参数压栈', s: '参数压栈', act: 'push' },
        { hl: [6], t: 'mov rax, 1 —— 命令号 1(print)放进 rax', s: 'rax = 1 (print)', act: 'rax' },
        { hl: [7], t: 'int 0x80 —— 软中断陷入内核 isr80h_handler', s: 'int 0x80 陷入内核', act: 'int' },
        { hl: [8, 9], t: 'add rsp, 8 清栈 → ret 返回(结果在 rax)', s: '✓ 清栈并返回', act: 'ret' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.act === 'push' && $('sys-st-stack')) { $('sys-st-stack').innerHTML = '栈：<span style="color:var(--blue)">[rdi] 字符串指针</span>'; $('sys-st-stack').style.borderStyle = 'solid'; $('sys-st-stack').style.borderColor = 'var(--blue)'; }
        if (s.act === 'rax' && $('sys-st-rax')) { $('sys-st-rax').innerHTML = 'rax = <span style="color:var(--yellow)">1</span> (print)'; $('sys-st-rax').style.borderColor = 'var(--yellow)'; }
        if (s.act === 'int') { if ($('sys-st-pipe')) flyBall($('sys-st-pipe'), { dir: 'l2r', label: 'int', color: 'var(--green)', dur: '0.8s' }); if ($('sys-st-ring')) { $('sys-st-ring').innerHTML = '当前：<b style="color:var(--green)">Ring0 内核态</b>'; $('sys-st-ring').style.borderColor = 'var(--green)'; $('sys-st-ring').classList.add('node-flash'); } }
        if (s.act === 'ret') { if ($('sys-st-pipe')) flyBall($('sys-st-pipe'), { dir: 'r2l', label: 'ret', color: 'var(--purple)', dur: '0.8s' }); if ($('sys-st-stack')) { $('sys-st-stack').innerHTML = '栈：空(已 add rsp 清理)'; $('sys-st-stack').style.color = 'var(--text-muted)'; } if ($('sys-st-ring')) $('sys-st-ring').innerHTML = '当前：<b style="color:var(--yellow)">Ring3 用户态</b>'; }
        if ($('sys-st-status')) $('sys-st-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'rax+栈');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 用户库的 asm 桩把繁琐的 rax/压栈/int 0x80 封装成 print()/malloc() 等 C 友好函数。', 'success');
        if ($('sys-st-status')) $('sys-st-status').textContent = '✓ 系统调用桩演示完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
