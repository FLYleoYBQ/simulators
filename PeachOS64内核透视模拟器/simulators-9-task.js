/**
 * 模块九 · 任务与进程 —— 主面板模拟器
 *
 * 知识点（与 data.js task.topics 的 simulate 字段一一对应，共 8 个）：
 *   taskFoundations64 / taskSaveState / taskReturn / contextSwitch64sim /
 *   processFoundations64 / processMapMemory / taskGetStackItem / copyStringFromTask
 *
 * codeHL(n) 对齐 codes/code-9-task.js 对应 code 字符串的「面板相对行号」(第 1 行=1)。
 * DOM id 统一加 tsk 前缀避免冲突；所有 DOM 访问均做 if($('id')) 防御。
 * 64 位现场比 32 位多 r8~r15，用户段 0x2B/0x33。
 */

// ===== M9-01 64 位任务结构 task_new/task_init（src/task/task.c）=====
Simulators.taskFoundations64 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 64 位任务结构 =====', 'info');
    explain('task 是可被调度的执行流：保存 64 位寄存器现场、关联进程页表，链入任务链表。', 'info');
    explain('task_new 分配 task、task_init 设入口 rip / 用户段 / 用户栈顶，再链入 head/tail。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">struct task —— 一个可切换的执行流</div>
            <div id="tsk-tf-box" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;line-height:1.9">
                <div id="tsk-tf-f1">registers.rip = ?</div>
                <div id="tsk-tf-f2">cs / ss = ?</div>
                <div id="tsk-tf-f3">registers.rsp = ?</div>
                <div id="tsk-tf-f4">task 链表 = ?</div>
            </div>
            <div id="tsk-tf-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="tsk-tf-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">创建任务…</div>
        </div>`);
    setMetrics(0, 0, '执行流');
    const steps = [
        { hl: [5, 6], t: 'kzalloc 一个 struct task', fld: null, s: '分配 task' },
        { hl: [31, 34], t: 'task_init：rip = 程序入口(ELF 用 e_entry)', fld: 'tsk-tf-f1', val: 'registers.rip = e_entry', s: '设入口 rip' },
        { hl: [35, 37], t: '设 cs=0x2B / ss=0x33 用户段，rsp=用户栈顶', fld: 'tsk-tf-f2', val: 'cs=0x2B, ss=0x33', s: '设用户段/栈' },
        { hl: [11, 18], t: '链入 task_head/tail；首个任务即 current_task', fld: 'tsk-tf-f4', val: 'task 链表 = head→…→tail', s: '✓ 链入任务链表' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.fld && $(s.fld)) { $(s.fld).textContent = s.val; $(s.fld).style.color = 'var(--green)'; }
        if (i === 2 && $('tsk-tf-f3')) { $('tsk-tf-f3').textContent = 'registers.rsp = 用户栈顶'; $('tsk-tf-f3').style.color = 'var(--green)'; }
        if ($('tsk-tf-pipe')) flyBall($('tsk-tf-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('tsk-tf-status')) $('tsk-tf-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '执行流');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 一个 task 就是「一份 64 位寄存器现场 + 一套进程页表」，是调度的最小单位。', 'success');
        if ($('tsk-tf-status')) $('tsk-tf-status').textContent = '✓ 任务结构就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M9-02 保存任务现场 task_save_state（src/task/task.c）=====
Simulators.taskSaveState = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 保存任务现场 =====', 'info');
    explain('中断/系统调用进内核时，要先把 interrupt_frame 里的 64 位寄存器快照存进 task。', 'info');
    explain('task_save_state 逐一拷 ip/cs/flags/rsp/ss 与 rax~rsi，供之后原样恢复。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;margin-bottom:12px;font-family:var(--mono);font-size:11px">
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">interrupt_frame（中断现场）</div>
                    <div id="tsk-ss-frame" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px;line-height:1.8">ip / cs / flags<br>rsp / ss<br>rax / rbp / rbx / rcx / rdi / rdx / rsi</div>
                </div>
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">task->registers（保存到任务）</div>
                    <div id="tsk-ss-regs" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px;line-height:1.8;color:var(--text-dim)">等待保存…</div>
                </div>
            </div>
            <div id="tsk-ss-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="tsk-ss-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">保存现场…</div>
        </div>`);
    setMetrics(0, 0, '现场快照');
    const steps = [
        { hl: [4, 6], t: '存 ip / cs / flags（返回地址、段、标志）', regs: 'ip, cs, flags ✓', s: '存控制寄存器' },
        { hl: [7, 8], t: '存 rsp / ss（用户栈指针与栈段）', regs: '+ rsp, ss ✓', s: '存栈相关' },
        { hl: [9, 12], t: '存 rax / rbp / rbx / rcx（通用寄存器）', regs: '+ rax, rbp, rbx, rcx ✓', s: '存通用寄存器' },
        { hl: [13, 15], t: '存 rdi / rdx / rsi，现场完整', regs: '+ rdi, rdx, rsi ✓ 现场完整', s: '✓ 现场已保存' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('tsk-ss-regs')) { $('tsk-ss-regs').textContent = s.regs; $('tsk-ss-regs').style.color = i === 3 ? 'var(--green)' : 'var(--blue)'; }
        if ($('tsk-ss-pipe')) flyBall($('tsk-ss-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('tsk-ss-status')) $('tsk-ss-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '现场快照');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 现场存进 task->registers，这是中断/切换进内核的第一步，确保稍后能原样回到用户态。', 'success');
        if ($('tsk-ss-status')) $('tsk-ss-status').textContent = '✓ 现场保存完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M9-03 iretq 降权返回用户态 task_return（src/task/task.asm）=====
Simulators.taskReturn = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== iretq 降权返回用户态 =====', 'info');
    explain('要从 Ring0 内核跳回 Ring3 用户态，得在栈上伪造一个 iretq 帧再执行 iretq。', 'info');
    explain('task_return 依次 push SS/RSP/RFLAGS/CS(0x2B)/RIP，恢复通用寄存器后 iretq。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">在内核栈上构造 iretq 帧（自顶向下 push）</div>
            <div id="tsk-tr-stack" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:12px">
                <div id="tsk-tr-ss" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px;opacity:.3">SS  ← [rdi+88]</div>
                <div id="tsk-tr-rsp" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px;opacity:.3">RSP ← [rdi+80]</div>
                <div id="tsk-tr-fl" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px;opacity:.3">RFLAGS (置 IF)</div>
                <div id="tsk-tr-cs" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px;opacity:.3">CS = 0x2B (Ring3)</div>
                <div id="tsk-tr-rip" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px;opacity:.3">RIP ← [rdi+56]</div>
            </div>
            <div id="tsk-tr-ring" style="margin-top:10px;background:rgba(0,0,0,.3);border-radius:6px;padding:10px;font-family:var(--mono);font-size:13px;text-align:center">当前特权级：Ring0（内核）</div>
            <div id="tsk-tr-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="tsk-tr-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">构造 iretq 帧…</div>
        </div>`);
    setMetrics(0, 0, 'Ring0→Ring3');
    const steps = [
        { hl: [5, 6], t: 'push SS、RSP（用户栈段与栈指针）', els: ['tsk-tr-ss', 'tsk-tr-rsp'], s: 'push SS/RSP' },
        { hl: [7, 9], t: 'push RFLAGS 并 or 0x200 置 IF 位(返回后开中断)', els: ['tsk-tr-fl'], s: 'push RFLAGS' },
        { hl: [11, 12], t: 'push CS=0x2B(Ring3) 与用户入口 RIP', els: ['tsk-tr-cs', 'tsk-tr-rip'], s: 'push CS/RIP' },
        { hl: [13], t: 'restore_general_purpose_registers 恢复 rsi~rdi', els: [], s: '恢复通用寄存器' },
        { hl: [16], t: 'iretq！一步弹出帧降到 Ring3 执行用户代码', els: [], ring: '当前特权级：Ring3（用户态）✓', s: '✓ 降权到 Ring3' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        (s.els || []).forEach(id => { if ($(id)) { $(id).style.opacity = '1'; $(id).style.borderColor = 'var(--blue)'; } });
        if (s.ring && $('tsk-tr-ring')) { $('tsk-tr-ring').textContent = s.ring; $('tsk-tr-ring').style.color = 'var(--green)'; $('tsk-tr-ring').style.borderColor = 'var(--green)'; }
        if ($('tsk-tr-pipe')) flyBall($('tsk-tr-pipe'), { dir: 'l2r', label: i === 4 ? '↓3' : String(i + 1), color: i === 4 ? 'var(--green)' : 'var(--purple)', dur: '0.7s' });
        if ($('tsk-tr-status')) $('tsk-tr-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'Ring0→Ring3');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ iretq 把伪造的帧当成「中断返回」弹出，CPU 据 CS 的 RPL=3 降到用户态运行。', 'success');
        if ($('tsk-tr-status')) $('tsk-tr-status').textContent = '✓ 已进入用户态';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M9-04 上下文切换 task_switch（src/task/task.c）=====
Simulators.contextSwitch64sim = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 上下文切换 task_switch =====', 'info');
    explain('多任务轮转核心：把 current_task 指向目标任务，并切到它的页表，再恢复现场。', 'info');
    explain('task_next 取下一任务 → task_switch 换页表 → task_return 恢复寄存器并 iretq。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;align-items:center;gap:8px;justify-content:center;font-family:var(--mono);font-size:12px;margin-bottom:12px">
                <div id="tsk-cs-a" style="flex:1;text-align:center;background:rgba(0,229,255,.15);border:2px solid var(--blue);border-radius:8px;padding:12px">任务A<br><span style="color:var(--text-dim)">current</span></div>
                <div id="tsk-cs-arrow" style="color:var(--text-dim);font-size:18px">→</div>
                <div id="tsk-cs-b" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px">任务B<br><span style="color:var(--text-dim)">next</span></div>
            </div>
            <div id="tsk-cs-info" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;font-family:var(--mono);font-size:12px;line-height:1.8">
                <div id="tsk-cs-cur">current_task = 任务A</div>
                <div id="tsk-cs-pg">CR3(页表) = 任务A 的 PML4</div>
            </div>
            <div id="tsk-cs-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="tsk-cs-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备切换…</div>
        </div>`);
    setMetrics(0, 0, '抢占轮转');
    const steps = [
        { hl: [4, 5], t: 'task_next：task_get_next 取下一任务 B', cur: null, pg: null, s: '取下一任务' },
        { hl: [13], t: 'task_switch：current_task = 任务B', cur: 'current_task = 任务B', pg: null, s: '更新 current' },
        { hl: [14], t: 'paging_switch：CR3 换上任务B 的四级页表', cur: null, pg: 'CR3(页表) = 任务B 的 PML4', s: '切换地址空间' },
        { hl: [6, 7], t: 'task_return 恢复任务B 现场并 iretq 跑起来', cur: null, pg: null, s: '✓ 切到任务B' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (i === 1 && $('tsk-cs-a') && $('tsk-cs-b')) {
            $('tsk-cs-a').style.cssText = 'flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px';
            $('tsk-cs-b').style.cssText = 'flex:1;text-align:center;background:rgba(34,197,94,.15);border:2px solid var(--green);border-radius:8px;padding:12px';
        }
        if (s.cur && $('tsk-cs-cur')) { $('tsk-cs-cur').textContent = s.cur; $('tsk-cs-cur').style.color = 'var(--green)'; }
        if (s.pg && $('tsk-cs-pg')) { $('tsk-cs-pg').textContent = s.pg; $('tsk-cs-pg').style.color = 'var(--green)'; }
        if ($('tsk-cs-pipe')) flyBall($('tsk-cs-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('tsk-cs-status')) $('tsk-cs-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '抢占轮转');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 时钟中断不断驱动 task_next，让多个任务轮流占用 CPU，这就是抢占式多任务。', 'success');
        if ($('tsk-cs-status')) $('tsk-cs-status').textContent = '✓ 上下文切换完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M9-05 进程结构与加载 process_load_for_slot（src/task/process.c）=====
Simulators.processFoundations64 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 进程结构与加载 =====', 'info');
    explain('进程是资源容器：独立页表、程序映像、栈、文件句柄；任务是它的执行流。', 'info');
    explain('process_load_for_slot 把「磁盘程序」总装成「可运行进程」，是关键的装配线。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">磁盘程序 → 可运行进程（装配线）</div>
            <div style="display:flex;flex-direction:column;gap:6px;font-family:var(--mono);font-size:11px">
                <div id="tsk-pf-s1" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px;opacity:.4">① kzalloc process</div>
                <div id="tsk-pf-s2" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px;opacity:.4">② process_load_data 读程序(ELF/二进制)</div>
                <div id="tsk-pf-s3" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px;opacity:.4">③ kzalloc 用户栈</div>
                <div id="tsk-pf-s4" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px;opacity:.4">④ paging_desc_new 建独立四级页表</div>
                <div id="tsk-pf-s5" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px;opacity:.4">⑤ process_map_memory 映射</div>
                <div id="tsk-pf-s6" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px;opacity:.4">⑥ task_new 建任务</div>
            </div>
            <div id="tsk-pf-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="tsk-pf-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">总装进程…</div>
        </div>`);
    setMetrics(0, 0, '资源容器');
    const steps = [
        { hl: [9, 10], t: 'kzalloc 一个 struct process', box: 'tsk-pf-s1', s: '分配 process' },
        { hl: [14], t: 'process_load_data 读程序(优先 ELF，回退二进制)', box: 'tsk-pf-s2', s: '读程序映像' },
        { hl: [18, 19], t: 'kzalloc 用户栈', box: 'tsk-pf-s3', s: '分配用户栈' },
        { hl: [24], t: 'paging_desc_new(LEVEL_4) 建独立四级页表', box: 'tsk-pf-s4', s: '建独立页表' },
        { hl: [28], t: 'process_map_memory 映射程序段/栈/物理内存', box: 'tsk-pf-s5', s: '映射内存' },
        { hl: [32], t: 'task_new 为进程建执行流任务', box: 'tsk-pf-s6', s: '✓ 进程装配完成' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.opacity = '1'; $(s.box).style.borderColor = i === 5 ? 'var(--green)' : 'var(--blue)'; }
        if ($('tsk-pf-pipe')) flyBall($('tsk-pf-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 5 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('tsk-pf-status')) $('tsk-pf-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '资源容器');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 进程持有页表/程序/栈/任务，「资源(进程) vs 执行流(任务)」的分工就此成立。', 'success');
        if ($('tsk-pf-status')) $('tsk-pf-status').textContent = '✓ 进程加载完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M9-06 进程地址空间映射 process_map_memory（src/task/process.c）=====
Simulators.processMapMemory = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 进程地址空间映射 =====', 'info');
    explain('为进程铺好整套虚拟内存：先映射全部 E820 物理内存，再映射程序段，最后映射用户栈。', 'info');
    explain('每个进程一套独立映射，互不干扰，靠各自的四级页表隔离。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">进程虚拟地址空间布局</div>
            <div style="display:flex;flex-direction:column;gap:6px;font-family:var(--mono);font-size:11px">
                <div id="tsk-mm-e820" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px;opacity:.4">① E820 物理内存（恒等映射底座）</div>
                <div id="tsk-mm-prog" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px;opacity:.4">② 程序段（ELF 各段 / 二进制镜像）</div>
                <div id="tsk-mm-stack" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px;opacity:.4">③ 用户栈（可读写）</div>
            </div>
            <div id="tsk-mm-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="tsk-mm-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">映射地址空间…</div>
        </div>`);
    setMetrics(0, 0, '地址空间');
    const steps = [
        { hl: [6, 7], t: 'paging_map_e820_memory_regions 恒等映射全部物理内存', box: 'tsk-mm-e820', s: '映射 E820 底座' },
        { hl: [12, 14], t: 'ELF：process_map_elf 按 p_vaddr/p_flags 逐段映射', box: 'tsk-mm-prog', s: '映射 ELF 段' },
        { hl: [15, 17], t: '二进制：process_map_binary 整块映射到程序虚址', box: 'tsk-mm-prog', s: '映射程序段' },
        { hl: [23, 28], t: 'paging_map_to 把用户栈映射到栈虚址(可读写)', box: 'tsk-mm-stack', s: '✓ 映射用户栈' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.opacity = '1'; $(s.box).style.borderColor = i === 3 ? 'var(--green)' : 'var(--blue)'; }
        if ($('tsk-mm-pipe')) flyBall($('tsk-mm-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('tsk-mm-status')) $('tsk-mm-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '地址空间');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 物理内存 + 程序段 + 用户栈三层映射就位，进程拥有了完整且隔离的虚拟地址空间。', 'success');
        if ($('tsk-mm-status')) $('tsk-mm-status').textContent = '✓ 地址空间映射完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M9-07 跨页表读用户栈参数 task_get_stack_item（src/task/task.c）=====
Simulators.taskGetStackItem = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 跨页表读用户栈参数 =====', 'info');
    explain('系统调用要取用户压在栈上的参数，但参数在用户地址空间，内核页表里读不到。', 'info');
    explain('task_get_stack_item 先切到任务页表读 rsp[index]，再切回内核页表，安全取参。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;align-items:center;gap:8px;justify-content:center;font-family:var(--mono);font-size:12px;margin-bottom:12px">
                <div id="tsk-gs-kp" style="flex:1;text-align:center;background:rgba(0,229,255,.15);border:2px solid var(--blue);border-radius:8px;padding:12px">内核页表<br><span style="color:var(--text-dim)">当前</span></div>
                <div style="color:var(--text-dim);font-size:18px">⇄</div>
                <div id="tsk-gs-up" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px">用户页表<br><span style="color:var(--text-dim)">任务地址空间</span></div>
            </div>
            <div id="tsk-gs-info" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;font-family:var(--mono);font-size:12px;line-height:1.8">
                <div id="tsk-gs-sp">sp_ptr = task->registers.rsp</div>
                <div id="tsk-gs-val">result = ?</div>
            </div>
            <div id="tsk-gs-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="tsk-gs-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备取参…</div>
        </div>`);
    setMetrics(0, 0, '跨页表');
    const steps = [
        { hl: [6], t: 'sp_ptr = task->registers.rsp（用户栈指针）', focus: null, val: null, s: '取用户栈指针' },
        { hl: [9], t: 'task_page_task：切到该任务的用户页表', focus: 'up', val: null, s: '切到用户页表' },
        { hl: [12], t: '在用户地址空间读 sp_ptr[index] 取栈上参数', focus: 'up', val: 'result = sp_ptr[index] ✓', s: '读栈上参数' },
        { hl: [15], t: 'kernel_page：切回内核页表', focus: 'kp', val: null, s: '✓ 切回内核' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.focus === 'up' && $('tsk-gs-up') && $('tsk-gs-kp')) {
            $('tsk-gs-up').style.cssText = 'flex:1;text-align:center;background:rgba(168,85,247,.18);border:2px solid var(--purple);border-radius:8px;padding:12px';
            $('tsk-gs-kp').style.cssText = 'flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px';
        }
        if (s.focus === 'kp' && $('tsk-gs-up') && $('tsk-gs-kp')) {
            $('tsk-gs-kp').style.cssText = 'flex:1;text-align:center;background:rgba(0,229,255,.15);border:2px solid var(--blue);border-radius:8px;padding:12px';
            $('tsk-gs-up').style.cssText = 'flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px';
        }
        if (s.val && $('tsk-gs-val')) { $('tsk-gs-val').textContent = s.val; $('tsk-gs-val').style.color = 'var(--green)'; }
        if ($('tsk-gs-pipe')) flyBall($('tsk-gs-pipe'), { dir: s.focus === 'kp' ? 'r2l' : 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--purple)', dur: '0.7s' });
        if ($('tsk-gs-status')) $('tsk-gs-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '跨页表');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 「切到用户页表→读栈→切回内核」让 isr80h 能安全从用户栈取系统调用参数。', 'success');
        if ($('tsk-gs-status')) $('tsk-gs-status').textContent = '✓ 取参完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M9-08 跨地址空间拷贝字符串 copy_string_from_task（src/task/task.c）=====
Simulators.copyStringFromTask = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 跨地址空间拷贝字符串 =====', 'info');
    explain('内核要拷用户传的文件名等字符串，但内核与用户不在同一地址空间，不能直接 strncpy。', 'info');
    explain('做法：临时把内核缓冲映射进任务页表，切过去拷字符串，再切回并还原映射。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">在两套页表间安全搬运字符串</div>
            <div id="tsk-cst-box" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;line-height:1.9">
                <div id="tsk-cst-s1">① tmp = kzalloc(max) = ?</div>
                <div id="tsk-cst-s2">② 备份旧映射 + 临时映射 = ?</div>
                <div id="tsk-cst-s3">③ 切用户页表 strncpy(tmp,virtual) = ?</div>
                <div id="tsk-cst-s4">④ 切回内核 strncpy(phys,tmp) = ?</div>
                <div id="tsk-cst-s5">⑤ 还原原映射 = ?</div>
            </div>
            <div id="tsk-cst-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="tsk-cst-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备跨空间拷贝…</div>
        </div>`);
    setMetrics(0, 0, '跨地址空间');
    const steps = [
        { hl: [7], t: 'kzalloc 一块内核临时缓冲 tmp', el: 'tsk-cst-s1', val: '① tmp = kzalloc(max) ✓', s: '分配临时缓冲' },
        { hl: [11, 15], t: '取 tmp 物理址，备份任务页表里该页旧映射', el: 'tsk-cst-s2', val: '② 备份 old_entry ✓', s: '备份旧映射' },
        { hl: [21, 25], t: '临时把 tmp 映射进任务页表，task_page_task 切过去 strncpy', el: 'tsk-cst-s3', val: '③ 在用户空间拷出字符串 ✓', s: '用户空间拷出' },
        { hl: [26, 27], t: 'kernel_page 切回内核，再 strncpy 到 phys 目标', el: 'tsk-cst-s4', val: '④ 拷给内核目标缓冲 ✓', s: '拷给内核' },
        { hl: [30, 31], t: 'paging_map 还原任务页表该页原来的映射', el: 'tsk-cst-s5', val: '⑤ 还原原映射 ✓', s: '✓ 跨空间拷贝完成' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.el && $(s.el)) { $(s.el).textContent = s.val; $(s.el).style.color = i === 4 ? 'var(--green)' : 'var(--blue)'; }
        if ($('tsk-cst-pipe')) flyBall($('tsk-cst-pipe'), { dir: i === 3 ? 'r2l' : 'l2r', label: String(i + 1), color: i === 4 ? 'var(--green)' : 'var(--purple)', dur: '0.7s' });
        if ($('tsk-cst-status')) $('tsk-cst-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '跨地址空间');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 临时映射 + 双向 strncpy + 还原，解决了内核与用户不在同一地址空间的拷贝难题。', 'success');
        if ($('tsk-cst-status')) $('tsk-cst-status').textContent = '✓ 字符串拷贝完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
