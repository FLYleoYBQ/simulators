/**
 * 模块七 · 系统调用与用户态 —— 主面板模拟器
 *
 * 知识点（与 data.js syscall.topics 的 simulate 字段一一对应）：
 *   talkToKernel / createInt80 / createKernelCommands / firstKernelCommand /
 *   callingKernelCommand / copyStringsFromTask / readTaskStack / printCommand
 *
 * codeHL(n) 对齐 codes/code-7-syscall.js 对应 code 字符串的「面板相对行号」(第 1 行=1)。
 * DOM id 统一用 sc- 前缀，避免与其它模块冲突；所有 DOM 访问均加 if($) 防御。
 */

// ===== M7-01 用户态与内核通信（概念课，无源码）=====
Simulators.talkToKernel = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 用户态与内核通信 =====', 'info');
    explain('Ring3 用户程序无权直接读键盘、操作硬件端口、申请内存。', 'info');
    explain('它必须通过软中断(int 0x80)受控陷入内核，「请内核代劳」。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;align-items:stretch;margin-bottom:14px">
                <div id="sc-tk-user" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:14px;font-size:12px">
                    <div style="font-size:22px">🔒</div><b style="color:var(--yellow)">Ring3 用户程序</b>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:6px">想打印 / 读键盘 / 申请内存</div>
                </div>
                <div id="sc-tk-gate" style="min-width:96px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(0,0,0,.3);border:2px dashed var(--border);border-radius:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">
                    <div style="font-size:18px">🚪</div><div>int 0x80</div>
                </div>
                <div id="sc-tk-kernel" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:14px;font-size:12px">
                    <div style="font-size:22px">👑</div><b style="color:var(--green)">Ring0 内核</b>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:6px">代为访问硬件后返回</div>
                </div>
            </div>
            <div id="sc-tk-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="sc-tk-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备演示受控陷入…</div>
        </div>`);
    setMetrics(0, 'Ring3→Ring0', '受控入口');
    const steps = [
        { hl: [5, 6], t: '用户想直接 outb 读硬件端口 → 越权', box: 'sc-tk-user', c: 'var(--yellow)', s: '用户尝试直接碰硬件', dir: null },
        { hl: [5, 6], t: 'CPU 检测 CPL=3 无权 → 触发保护异常被拒', box: 'sc-tk-user', c: 'var(--red)', s: '✗ 被 CPU 拒绝', dir: null },
        { hl: [8, 11], t: '改用约定：命令号入 eax、参数压栈、int 0x80', box: 'sc-tk-gate', c: 'var(--blue)', s: 'int 0x80 受控陷入', dir: 'l2r' },
        { hl: [12], t: '内核校验后代劳完成 → iret 返回用户态', box: 'sc-tk-kernel', c: 'var(--green)', s: '内核代劳后返回', dir: 'r2l' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, i === 1 ? 'error' : 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).classList.add('node-flash'); }
        if (s.dir && $('sc-tk-pipe')) flyBall($('sc-tk-pipe'), { dir: s.dir, label: s.dir === 'l2r' ? 'int' : 'ret', color: s.c, dur: '0.8s' });
        if ($('sc-tk-status')) { $('sc-tk-status').textContent = s.s; if (i === 1) $('sc-tk-status').style.color = 'var(--red)'; if (i === 3) $('sc-tk-status').style.color = 'var(--green)'; }
        setMetrics(i + 1, 'Ring3→Ring0', '受控入口');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 系统调用 = 用户态与内核之间唯一受控的「服务请求」通道。', 'success');
        if ($('sc-tk-status')) $('sc-tk-status').textContent = '✓ 受控陷入机制理解完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M7-02 创建 int 0x80 通信中断（src/idt/idt.asm isr80h_wrapper）=====
Simulators.createInt80 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 创建 int 0x80 通信中断 =====', 'info');
    explain('在 IDT 把 0x80 设为 DPL=3 的门(type_attr=0xEE)，允许 Ring3 触发。', 'info');
    explain('汇编 isr80h_wrapper 先 pushad 保存全部寄存器现场，再转入 C 分发。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">用户 int 0x80 → isr80h_wrapper(保存现场) → C 处理 → iretd 返回</div>
            <div style="display:flex;gap:10px;align-items:center;margin-bottom:12px">
                <div id="sc-i8-frame" style="flex:1;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">
                    <div style="color:var(--text-dim);margin-bottom:4px">内核栈现场</div>
                    <div id="sc-i8-pushad" style="opacity:.35">pushad: eax/ebx/.../edi</div>
                    <div id="sc-i8-eax" style="opacity:.35">push eax = 命令号</div>
                </div>
                <div id="sc-i8-pipe" class="viz-stage" style="flex:1;height:40px"></div>
                <div id="sc-i8-c" style="min-width:120px;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:14px;font-family:var(--mono);font-size:12px;color:var(--text-muted)">isr80h_handler()</div>
            </div>
            <div id="sc-i8-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备处理软中断…</div>
        </div>`);
    setMetrics(0, 0, 'int 0x80');
    const steps = [
        { hl: [1, 3], t: 'idt_set(0x80, isr80h_wrapper)：登记可被 Ring3 触发的门', act: 'gate', s: '0x80 门已登记(DPL=3)' },
        { hl: [6], t: 'pushad：保存用户全部通用寄存器(现场)', act: 'pushad', s: 'pushad 保存现场' },
        { hl: [7, 8], t: 'push esp(中断帧) + push eax(命令号) 作为入参', act: 'eax', s: '压入帧指针与命令号' },
        { hl: [9], t: 'call isr80h_handler：转入 C 分发处理', act: 'call', s: 'call C 分发函数' },
        { hl: [13, 15], t: 'popad 恢复现场、eax 放返回值、iretd 回 Ring3', act: 'iret', s: '✓ iretd 返回用户态' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.act === 'gate' && $('sc-i8-frame')) $('sc-i8-frame').style.borderColor = 'var(--blue)';
        if (s.act === 'pushad' && $('sc-i8-pushad')) { $('sc-i8-pushad').style.opacity = '1'; $('sc-i8-pushad').style.color = 'var(--purple)'; }
        if (s.act === 'eax' && $('sc-i8-eax')) { $('sc-i8-eax').style.opacity = '1'; $('sc-i8-eax').style.color = 'var(--yellow)'; }
        if (s.act === 'call' && $('sc-i8-pipe')) flyBall($('sc-i8-pipe'), { dir: 'l2r', label: 'cmd', color: 'var(--blue)', dur: '0.8s' });
        if (s.act === 'call' && $('sc-i8-c')) { $('sc-i8-c').style.borderColor = 'var(--blue)'; $('sc-i8-c').style.color = 'var(--blue)'; $('sc-i8-c').classList.add('node-flash'); }
        if (s.act === 'iret' && $('sc-i8-pipe')) flyBall($('sc-i8-pipe'), { dir: 'r2l', label: 'ret', color: 'var(--green)', dur: '0.8s' });
        if ($('sc-i8-status')) $('sc-i8-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'int 0x80');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ int 0x80 专用门 + 汇编包装，是用户进入内核的硬件级通道。', 'success');
        if ($('sc-i8-status')) $('sc-i8-status').textContent = '✓ int 0x80 入口就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M7-03 创建与执行内核命令（src/isr80h/isr80h.c 命令表）=====
Simulators.createKernelCommands = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 创建与执行内核命令 =====', 'info');
    explain('每个系统调用对应一个命令号；用 isr80h_commands[] 函数指针表分发。', 'info');
    explain('isr80h_register_commands 把「命令号 → 处理函数」逐项登记进表。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">isr80h_commands[] 命令分发表（号 → 处理函数）</div>
            <div id="sc-ck-table" style="display:flex;flex-direction:column;gap:3px;margin-bottom:12px"></div>
            <div id="sc-ck-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="sc-ck-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">命令表为空…</div>
        </div>`);
    const cmds = [
        '0 → sum', '1 → print', '2 → getkey', '3 → putchar', '4 → malloc',
        '5 → free', '6 → process_load_start', '7 → invoke_system_command', '8 → get_program_arguments', '9 → exit'
    ];
    if ($('sc-ck-table')) $('sc-ck-table').innerHTML = cmds.map((c, i) =>
        `<div id="sc-ck-c-${i}" style="display:flex;justify-content:space-between;padding:5px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)"><span>SYSTEM_COMMAND${i}</span><span>${c}</span></div>`).join('');
    setMetrics(0, 0, '命令表');
    const steps = [
        { hl: [1, 2], t: '命令枚举(isr80h.h)：每个号是一个系统调用编号', idx: [], c: 'var(--blue)', s: '定义命令枚举' },
        { hl: [4, 5], t: 'isr80h_register_commands：开始往指针表登记', idx: [], c: 'var(--blue)', s: '建立分发表' },
        { hl: [6], t: '登记命令 0 → isr80h_command0_sum', idx: [0], c: 'var(--green)', s: '注册命令 0 sum' },
        { hl: [7], t: '登记命令 1 → isr80h_command1_print', idx: [1], c: 'var(--purple)', s: '注册命令 1 print' },
        { hl: [8, 15], t: '其余命令 2~9 依次登记(getkey/putchar/malloc…/exit)', idx: [2, 3, 4, 5, 6, 7, 8, 9], c: 'var(--yellow)', s: '注册命令 2~9' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.idx.forEach(k => { const el = $('sc-ck-c-' + k); if (el) { el.style.borderLeftColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.5)'; el.classList.add('node-flash'); } });
        if ($('sc-ck-pipe')) flyBall($('sc-ck-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('sc-ck-status')) $('sc-ck-status').textContent = s.s;
        setMetrics(i + 1, i >= 2 ? (i === 4 ? 10 : i - 1) : 0, '命令表');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 命令表把分散的系统调用统一成「按号查表调用」，分发清晰可扩展。', 'success');
        if ($('sc-ck-status')) $('sc-ck-status').textContent = '✓ 内核命令分发表建立完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M7-04 创建第一个内核命令（src/isr80h/misc.c sum）=====
Simulators.firstKernelCommand = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 创建第一个内核命令 =====', 'info');
    explain('命令 0(sum)：从用户任务栈取两个参数、相加、把结果经 eax 返回。', 'info');
    explain('它跑通了系统调用全链路：取参 → 计算 → 返回用户。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;align-items:flex-start;margin-bottom:12px">
                <div style="min-width:150px">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">用户任务栈</div>
                    <div id="sc-fk-s0" style="padding:6px 8px;background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-bottom:3px">[0] = 20</div>
                    <div id="sc-fk-s1" style="padding:6px 8px;background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">[1] = 30</div>
                </div>
                <div id="sc-fk-pipe" class="viz-stage" style="flex:1;height:40px"></div>
                <div id="sc-fk-eax" style="min-width:120px;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:14px;font-family:var(--mono);font-size:13px;color:var(--text-muted)">eax = ?</div>
            </div>
            <div id="sc-fk-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备执行 sum 命令…</div>
        </div>`);
    setMetrics(0, 0, 'sum');
    let v1 = 0, v2 = 0;
    const steps = [
        { hl: [1, 2], t: '命令 0 被分发到 isr80h_command0_sum 处理', act: null, s: '进入 sum 处理函数' },
        { hl: [5], t: 'task_get_stack_item(任务,1) 取第 1 个参数 = 30', act: 's1', s: '取参数 [1]=30' },
        { hl: [6], t: 'task_get_stack_item(任务,0) 取第 0 个参数 = 20', act: 's0', s: '取参数 [0]=20' },
        { hl: [8], t: 'v1 + v2 = 50，作为返回值经 eax 交回用户', act: 'eax', s: '✓ eax = 50' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.act === 's1' && $('sc-fk-s1')) { v2 = 30; $('sc-fk-s1').style.borderStyle = 'solid'; $('sc-fk-s1').style.borderColor = 'var(--blue)'; $('sc-fk-s1').style.color = 'var(--blue)'; $('sc-fk-s1').classList.add('node-flash'); }
        if (s.act === 's0' && $('sc-fk-s0')) { v1 = 20; $('sc-fk-s0').style.borderStyle = 'solid'; $('sc-fk-s0').style.borderColor = 'var(--purple)'; $('sc-fk-s0').style.color = 'var(--purple)'; $('sc-fk-s0').classList.add('node-flash'); }
        if ((s.act === 's0' || s.act === 's1') && $('sc-fk-pipe')) flyBall($('sc-fk-pipe'), { dir: 'l2r', label: s.act === 's1' ? '30' : '20', color: 'var(--blue)', dur: '0.7s' });
        if (s.act === 'eax' && $('sc-fk-eax')) { $('sc-fk-eax').textContent = 'eax = ' + (v1 + v2); $('sc-fk-eax').style.borderColor = 'var(--green)'; $('sc-fk-eax').style.color = 'var(--green)'; $('sc-fk-eax').classList.add('node-flash'); }
        if ($('sc-fk-status')) $('sc-fk-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'sum');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 第一个内核命令打通「取用户栈参数 → 内核计算 → eax 返回」全链路。', 'success');
        if ($('sc-fk-status')) $('sc-fk-status').textContent = '✓ sum 命令执行完成，返回 50';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M7-05 调用内核命令（programs/stdlib/src/peachos.asm print 封装）=====
Simulators.callingKernelCommand = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 调用内核命令(用户侧) =====', 'info');
    explain('用户侧调用约定：参数压栈、命令号放进 eax，再 int 0x80 触发。', 'info');
    explain('以 stdlib 的 print() 封装为例，看用户如何发起一次系统调用。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">print("Hello") → 压参 → eax=1 → int 0x80</div>
            <div style="display:flex;gap:10px;align-items:center;margin-bottom:12px">
                <div id="sc-cc-eax" style="min-width:110px;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;color:var(--text-muted)">eax = ?</div>
                <div id="sc-cc-stack" style="flex:1;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">
                    <div style="color:var(--text-dim);margin-bottom:4px">用户栈</div>
                    <div id="sc-cc-arg" style="opacity:.35">push 字符串指针</div>
                </div>
                <div id="sc-cc-pipe" class="viz-stage" style="flex:1;height:40px"></div>
                <div id="sc-cc-kernel" style="min-width:96px;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;color:var(--text-muted)">内核</div>
            </div>
            <div id="sc-cc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备发起系统调用…</div>
        </div>`);
    setMetrics(0, 0, '调用约定');
    const steps = [
        { hl: [2, 4], t: '建立栈帧(push ebp / mov ebp,esp)，准备取参数', act: null, s: '建立调用栈帧' },
        { hl: [5], t: 'push 字符串指针参数到用户栈', act: 'arg', s: '参数压栈' },
        { hl: [6], t: 'mov eax, 1：把命令号 1(print) 放进 eax', act: 'eax', s: 'eax = 1 (print)' },
        { hl: [7], t: 'int 0x80：触发软中断，陷入内核处理', act: 'int', s: 'int 0x80 陷入内核' },
        { hl: [8, 10], t: '内核返回后 add esp,4 清理参数、ret 回用户', act: 'ret', s: '✓ 调用返回' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.act === 'arg' && $('sc-cc-arg')) { $('sc-cc-arg').style.opacity = '1'; $('sc-cc-arg').style.color = 'var(--blue)'; }
        if (s.act === 'eax' && $('sc-cc-eax')) { $('sc-cc-eax').textContent = 'eax = 1'; $('sc-cc-eax').style.borderColor = 'var(--yellow)'; $('sc-cc-eax').style.color = 'var(--yellow)'; $('sc-cc-eax').classList.add('node-flash'); }
        if (s.act === 'int' && $('sc-cc-pipe')) flyBall($('sc-cc-pipe'), { dir: 'l2r', label: 'int', color: 'var(--blue)', dur: '0.8s' });
        if (s.act === 'int' && $('sc-cc-kernel')) { $('sc-cc-kernel').style.borderColor = 'var(--green)'; $('sc-cc-kernel').style.color = 'var(--green)'; $('sc-cc-kernel').classList.add('node-flash'); }
        if (s.act === 'ret' && $('sc-cc-pipe')) flyBall($('sc-cc-pipe'), { dir: 'r2l', label: 'ret', color: 'var(--green)', dur: '0.8s' });
        if ($('sc-cc-status')) $('sc-cc-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '调用约定');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 用户侧调用约定：参数压栈 + eax 放命令号 + int 0x80，简洁统一。', 'success');
        if ($('sc-cc-status')) $('sc-cc-status').textContent = '✓ 系统调用发起完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M7-06 从任务进程拷贝字符串（src/task/task.c copy_string_from_task）=====
Simulators.copyStringsFromTask = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 从任务进程拷贝字符串 =====', 'info');
    explain('用户传来的指针指向用户虚拟地址，内核不能直接解引用。', 'info');
    explain('copy_string_from_task：临时映射用户页，把字符串安全搬进内核。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:12px;align-items:center;margin-bottom:12px">
                <div id="sc-cs-user" style="flex:1;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">
                    <div style="color:var(--text-dim);margin-bottom:4px">用户地址空间</div>
                    <div>virtual → "Hello"</div>
                </div>
                <div id="sc-cs-pipe" class="viz-stage" style="flex:1;height:40px"></div>
                <div id="sc-cs-kernel" style="flex:1;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">
                    <div style="color:var(--text-dim);margin-bottom:4px">内核缓冲</div>
                    <div id="sc-cs-buf">phys → ?</div>
                </div>
            </div>
            <div id="sc-cs-page" style="text-align:center;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;font-family:var(--mono);color:var(--text-muted);margin-bottom:10px">当前页表：内核页表</div>
            <div id="sc-cs-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备跨地址空间拷贝…</div>
        </div>`);
    setMetrics(0, 0, 'O(max)');
    const steps = [
        { hl: [4, 10], t: '校验长度(限一页内)、kzalloc 分配内核临时缓冲 tmp', s: '分配临时缓冲 tmp', page: null },
        { hl: [17, 18], t: 'paging_get 备份 tmp 在用户页表里的原映射', s: '备份原映射', page: null },
        { hl: [19], t: 'paging_map：把 tmp 同时映射进用户任务页表', s: 'tmp 映射进用户页表', page: null },
        { hl: [20, 21], t: 'paging_switch 切到用户页表，strncpy 读出用户字符串', s: '切用户页表读字符串', page: '用户任务页表', fly: true },
        { hl: [22, 31], t: 'kernel_page 切回内核、还原映射、再 strncpy 到目标', s: '切回内核拷入目标', page: '内核页表', done: true }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.page && $('sc-cs-page')) { $('sc-cs-page').textContent = '当前页表：' + s.page; $('sc-cs-page').style.color = s.done ? 'var(--green)' : 'var(--yellow)'; }
        if (s.fly && $('sc-cs-pipe')) flyBall($('sc-cs-pipe'), { dir: 'r2l', label: 'str', color: 'var(--blue)', dur: '0.8s' });
        if (s.done && $('sc-cs-buf')) { $('sc-cs-buf').innerHTML = 'phys → <span style="color:var(--green)">"Hello"</span>'; }
        if (s.done && $('sc-cs-kernel')) { $('sc-cs-kernel').style.borderColor = 'var(--green)'; $('sc-cs-kernel').classList.add('node-flash'); }
        if ($('sc-cs-status')) $('sc-cs-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(max)');
    }, spd(600 + i * 1100)));
    State.setTimeout(() => {
        explain('✓ 临时映射 + 切页表，跨地址空间把用户字符串安全搬进内核。', 'success');
        if ($('sc-cs-status')) $('sc-cs-status').textContent = '✓ 字符串已安全拷入内核';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1100));
};

// ===== M7-07 读取任务的栈（src/task/task.c task_get_stack_item）=====
Simulators.readTaskStack = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 读取任务的栈 =====', 'info');
    explain('task_get_stack_item 按索引从用户任务保存的栈中取第 n 个参数。', 'info');
    explain('参数在用户地址空间，需临时切到该任务页表才能读到。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;align-items:flex-start;margin-bottom:12px">
                <div style="min-width:160px">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">task->registers.esp 指向的用户栈</div>
                    <div id="sc-rs-s0" style="padding:6px 8px;background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-bottom:3px">sp_ptr[0] = 0x401000</div>
                    <div id="sc-rs-s1" style="padding:6px 8px;background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">sp_ptr[1] = 42</div>
                </div>
                <div id="sc-rs-pipe" class="viz-stage" style="flex:1;height:40px"></div>
                <div id="sc-rs-result" style="min-width:120px;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:14px;font-family:var(--mono);font-size:13px;color:var(--text-muted)">result = ?</div>
            </div>
            <div id="sc-rs-page" style="text-align:center;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;font-family:var(--mono);color:var(--text-muted);margin-bottom:10px">当前页表：内核页表</div>
            <div id="sc-rs-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备读取任务栈…</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    const steps = [
        { hl: [6], t: '取出该任务保存的用户栈指针 esp(sp_ptr)', act: 'esp', s: '取栈指针 esp' },
        { hl: [9], t: 'task_page_task：临时切到该任务的页表', act: 'page', s: '切到任务页表' },
        { hl: [11], t: 'sp_ptr[index] 按下标读出第 index 个栈项 = 42', act: 'read', s: '读 sp_ptr[1]=42' },
        { hl: [14, 16], t: 'kernel_page 切回内核页表，返回取到的值', act: 'back', s: '✓ 返回 42' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.act === 'esp' && $('sc-rs-s0')) { $('sc-rs-s0').style.borderStyle = 'solid'; $('sc-rs-s0').style.borderColor = 'var(--blue)'; }
        if (s.act === 'page' && $('sc-rs-page')) { $('sc-rs-page').textContent = '当前页表：任务页表'; $('sc-rs-page').style.color = 'var(--yellow)'; }
        if (s.act === 'read') { if ($('sc-rs-s1')) { $('sc-rs-s1').style.borderStyle = 'solid'; $('sc-rs-s1').style.borderColor = 'var(--purple)'; $('sc-rs-s1').style.color = 'var(--purple)'; $('sc-rs-s1').classList.add('node-flash'); } if ($('sc-rs-pipe')) flyBall($('sc-rs-pipe'), { dir: 'l2r', label: '42', color: 'var(--purple)', dur: '0.8s' }); }
        if (s.act === 'back') { if ($('sc-rs-page')) { $('sc-rs-page').textContent = '当前页表：内核页表'; $('sc-rs-page').style.color = 'var(--green)'; } if ($('sc-rs-result')) { $('sc-rs-result').textContent = 'result = 42'; $('sc-rs-result').style.borderColor = 'var(--green)'; $('sc-rs-result').style.color = 'var(--green)'; $('sc-rs-result').classList.add('node-flash'); } }
        if ($('sc-rs-status')) $('sc-rs-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(1)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 切任务页表 → 按索引读栈 → 切回内核，是内核读用户传参的标准手段。', 'success');
        if ($('sc-rs-status')) $('sc-rs-status').textContent = '✓ 任务栈参数读取完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M7-08 实现内核 print 命令（src/isr80h/io.c isr80h_command1_print）=====
Simulators.printCommand = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现内核 print 命令 =====', 'info');
    explain('命令 1(print)：取用户字符串指针、拷入内核、写到屏幕显存。', 'info');
    explain('它串起了前两节：读任务栈取参 + 跨地址空间拷字符串。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">int 0x80(命令1) → 取指针 → 拷入内核 → 写显存</div>
            <div style="display:flex;flex-direction:column;gap:4px;margin-bottom:12px">
                <div id="sc-pc-f0" style="padding:6px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">① task_get_stack_item(任务,0) 取字符串指针</div>
                <div id="sc-pc-f1" style="padding:6px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">② copy_string_from_task 拷入内核 buf[1024]</div>
                <div id="sc-pc-f2" style="padding:6px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">③ print(buf) 写显存</div>
            </div>
            <div id="sc-pc-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="sc-pc-screen" style="background:#000;border:2px solid var(--border);border-radius:6px;padding:12px;min-height:40px;font-family:var(--mono);font-size:12px;color:#ddd;margin-bottom:10px">屏幕(显存 0xB8000)：</div>
            <div id="sc-pc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备执行 print 命令…</div>
        </div>`);
    setMetrics(0, 0, 'print');
    const steps = [
        { hl: [1, 2], t: '命令 1 被分发到 isr80h_command1_print 处理', f: null, c: 'var(--blue)', s: '进入 print 处理函数' },
        { hl: [4], t: '从用户栈取第 0 个参数：字符串指针(用户虚拟地址)', f: 'sc-pc-f0', c: 'var(--blue)', s: '取用户字符串指针' },
        { hl: [7], t: 'copy_string_from_task 把字符串安全拷进内核 buf', f: 'sc-pc-f1', c: 'var(--purple)', s: '拷入内核缓冲' },
        { hl: [9], t: 'print(buf)：逐字符写进显存，显示到屏幕', f: 'sc-pc-f2', c: 'var(--green)', s: 'print 写显存', screen: true }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.f && $(s.f)) { $(s.f).style.borderLeftColor = s.c; $(s.f).style.color = s.c; $(s.f).style.background = 'rgba(0,0,0,.5)'; $(s.f).classList.add('node-flash'); }
        if ($('sc-pc-pipe')) flyBall($('sc-pc-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if (s.screen && $('sc-pc-screen')) { $('sc-pc-screen').innerHTML = '屏幕(显存 0xB8000)：<br><span style="color:var(--green)">Hello, PeachOS!</span>'; $('sc-pc-screen').style.borderColor = 'var(--green)'; }
        if ($('sc-pc-status')) $('sc-pc-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'print');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ print 是第一个实用系统调用：用户程序终于能往屏幕输出文字。', 'success');
        if ($('sc-pc-status')) $('sc-pc-status').textContent = '✓ print 命令执行完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
