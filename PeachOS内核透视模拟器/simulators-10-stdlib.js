/**
 * 模块十 · 用户程序与 stdlib —— 主面板模拟器
 *
 * 知识点（与 data.js stdlib.topics 的 simulate 字段一一对应）：
 *   userProgramsC / systemPrintStdlib / systemGetkeyStdlib / mallocStdlib / freeStdlib /
 *   mapVirtualPages / itoa / putcharFn / printf / readLines / createShell /
 *   loadProgramsShell / importantStdlibFns / mmapMallocStdlib / munmapFreeStdlib
 *
 * 全部为实现课（无概念课）：每个片段摘自真实源码。
 * codeHL(n) 对齐 codes/code-10-stdlib.js 对应 code 字符串的「面板相对行号」(第 1 行=1)。
 */

// ===== M10-01 用 C 编写用户程序（programs/blank/blank.c）=====
Simulators.userProgramsC = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 用 C 编写用户程序 =====', 'info');
    explain('用户程序与内核是两套独立编译的世界：它用自己的 linker.ld 链接。', 'info');
    explain('约定虚拟地址 0x400000，入口 _start 调用 main(argc, argv)。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;margin-bottom:14px">
                <div id="std-up-user" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-size:12px">
                    <div style="font-size:20px">📦</div><b style="color:var(--yellow)">用户程序 blank.elf</b>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:6px">Ring3 / 虚拟地址 0x400000</div>
                </div>
                <div id="std-up-kernel" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-size:12px">
                    <div style="font-size:20px">👑</div><b style="color:var(--green)">PeachOS 内核</b>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:6px">Ring0 / 提供 print 等服务</div>
                </div>
            </div>
            <div id="std-up-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="std-up-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备运行用户程序…</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    const steps = [
        { hl: [2, 4], t: '包含用户态 stdlib 头：print/getkey/malloc 等', box: 'std-up-user', c: 'var(--yellow)', s: '链接独立 stdlib' },
        { hl: [5], t: '入口 main(argc, argv)：argv[0] 是程序名', box: 'std-up-user', c: 'var(--purple)', s: '进入 main' },
        { hl: [9], t: 'print(argv[0]) → int 0x80 陷入内核', box: null, c: 'var(--blue)', s: '系统调用陷入内核' },
        { hl: [10, 13], t: '空转延时后回到 while(1) 循环', box: 'std-up-kernel', c: 'var(--green)', s: '内核代劳打印' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).classList.add('node-flash'); }
        if ($('std-up-pipe')) flyBall($('std-up-pipe'), { dir: 'l2r', label: i === 2 ? 'int' : String(i + 1), color: s.c, dur: '0.7s' });
        if ($('std-up-status')) $('std-up-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(1)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 用户程序经 ELF 加载、按约定地址映射后，靠系统调用与内核交互。', 'success');
        if ($('std-up-status')) $('std-up-status').textContent = '✓ 用户程序运行中';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M10-02 stdlib 实现 system print（programs/stdlib/src/peachos.asm）=====
Simulators.systemPrintStdlib = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== stdlib 实现 system print =====', 'info');
    explain('print() 是用户态对系统调用的标准包装：用汇编完成调用约定。', 'info');
    explain('规则：参数压栈 → 命令号入 eax → int 0x80 陷入内核。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;margin-bottom:14px">
                <div id="std-sp-stack" style="flex:1;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-size:11px;font-family:var(--mono)">栈：<span style="color:var(--text-dim)">(空)</span></div>
                <div id="std-sp-eax" style="flex:1;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-size:11px;font-family:var(--mono)">eax = <span style="color:var(--text-dim)">?</span></div>
            </div>
            <div id="std-sp-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="std-sp-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备封装 print 系统调用…</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    const steps = [
        { hl: [3, 4], t: '建立栈帧：push ebp / mov ebp,esp', upd: () => { if ($('std-sp-stack')) $('std-sp-stack').innerHTML = '栈：<span style="color:var(--yellow)">ebp</span>'; }, s: '建立栈帧' },
        { hl: [5], t: 'push dword[ebp+8]：把字符串指针压栈', upd: () => { if ($('std-sp-stack')) $('std-sp-stack').innerHTML = '栈：<span style="color:var(--yellow)">char* msg</span>'; }, s: '压入字符串指针' },
        { hl: [6], t: 'mov eax,1：命令号 print 放入 eax', upd: () => { if ($('std-sp-eax')) $('std-sp-eax').innerHTML = 'eax = <span style="color:var(--blue)">1 (print)</span>'; }, s: 'eax=1 命令号' },
        { hl: [7], t: 'int 0x80：陷入内核执行命令1', upd: () => { if ($('std-sp-status')) $('std-sp-status').style.color = 'var(--green)'; }, s: '✓ int 0x80 陷入内核' },
        { hl: [8, 9], t: 'add esp,4 平衡栈 / pop ebp 返回', upd: null, s: '平衡栈并返回' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.upd) s.upd();
        if ($('std-sp-pipe')) flyBall($('std-sp-pipe'), { dir: i === 3 ? 'l2r' : 'r2l', label: i === 3 ? '0x80' : String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('std-sp-status') && s.s) $('std-sp-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(1)');
    }, spd(600 + i * 950)));
    State.setTimeout(() => {
        explain('✓ 用户程序只需调一个普通函数 print()，背后是这套标准系统调用封装。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 950));
};

// ===== M10-03 stdlib 实现 getkey（programs/stdlib/src/peachos.c）=====
Simulators.systemGetkeyStdlib = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== stdlib 实现 getkey =====', 'info');
    explain('peachos_getkey() 触发取键系统调用(命令号2)，缓冲空时内核返回 0。', 'info');
    explain('getkeyblock() 在外面套一个循环：一直问到拿到真正的按键为止。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">键盘缓冲(环形队列)：</div>
            <div id="std-gk-buf" style="display:flex;gap:6px;margin-bottom:14px;font-family:var(--mono);font-size:13px">
                <div class="std-gk-slot" style="flex:1;text-align:center;padding:10px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;color:var(--text-dim)">空</div>
            </div>
            <div id="std-gk-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="std-gk-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">val = 0，循环等待…</div>
        </div>`);
    setMetrics(0, 0, 'O(等待)');
    const steps = [
        { hl: [6, 11], t: 'do{ val=peachos_getkey(); }while(val==0)：第一次缓冲为空', buf: '空', val: 'val = 0（无键，继续循环）', c: 'var(--text-dim)', s: '缓冲空 → val=0' },
        { hl: [9], t: '再次取键：缓冲仍空，内核返回 0，继续循环', buf: '空', val: 'val = 0（仍无键）', c: 'var(--yellow)', s: '继续轮询' },
        { hl: [9], t: '用户按下 "A"，键码入缓冲', buf: 'A', val: 'val = 65 (A)', c: 'var(--green)', s: '取到键码 65' },
        { hl: [11, 12], t: 'val != 0，跳出循环，return val', buf: '空', val: 'return 65', c: 'var(--green)', s: '✓ 返回按键' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('std-gk-buf')) $('std-gk-buf').innerHTML = `<div style="flex:1;text-align:center;padding:10px;background:rgba(0,0,0,.3);border:1px solid ${s.c};border-radius:6px;color:${s.c}">${s.buf}</div>`;
        if ($('std-gk-status')) $('std-gk-status').textContent = s.val;
        if ($('std-gk-pipe')) flyBall($('std-gk-pipe'), { dir: 'l2r', label: i === 2 ? 'A' : String(i + 1), color: s.c, dur: '0.7s' });
        setMetrics(i + 1, i + 1, 'O(等待)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ getkeyblock 把"可能返回0"的系统调用包装成"必拿到一个键"的阻塞函数。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M10-04 stdlib 实现 malloc（programs/stdlib/src/peachos.asm）=====
Simulators.mallocStdlib = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== stdlib 实现 malloc =====', 'info');
    explain('用户态 malloc() 不直接管内存，而是经系统调用让内核为本进程分配。', 'info');
    explain('封装规则：命令号4入 eax、size 压栈、int 0x80，返回指针在 eax。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;margin-bottom:14px">
                <div id="std-mc-user" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-size:12px">
                    <div style="font-size:18px">📦</div><b style="color:var(--yellow)">用户程序</b>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:6px">malloc(64)</div>
                </div>
                <div id="std-mc-kernel" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-size:12px">
                    <div style="font-size:18px">👑</div><b style="color:var(--green)">内核 process_malloc</b>
                    <div id="std-mc-ret" style="font-size:10px;color:var(--text-dim);margin-top:6px">未分配</div>
                </div>
            </div>
            <div id="std-mc-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="std-mc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备申请内存…</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    const steps = [
        { hl: [5], t: 'mov eax,4：malloc 命令号入 eax', box: 'std-mc-user', c: 'var(--yellow)', s: 'eax=4 命令号' },
        { hl: [6], t: 'push dword[ebp+8]：把 size 压栈', box: 'std-mc-user', c: 'var(--purple)', s: '压入 size=64' },
        { hl: [7], t: 'int 0x80：陷入内核分配内存', box: 'std-mc-kernel', c: 'var(--blue)', s: '陷入内核分配', ret: '分配 64B' },
        { hl: [8, 10], t: 'add esp,4 平衡栈；返回值(指针)在 eax', box: 'std-mc-kernel', c: 'var(--green)', s: '✓ 返回指针 0x...', ret: '返回 ptr' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).classList.add('node-flash'); }
        if (s.ret && $('std-mc-ret')) { $('std-mc-ret').textContent = s.ret; $('std-mc-ret').style.color = s.c; }
        if ($('std-mc-pipe')) flyBall($('std-mc-pipe'), { dir: i < 3 ? 'l2r' : 'r2l', label: i === 2 ? '0x80' : String(i + 1), color: s.c, dur: '0.7s' });
        if ($('std-mc-status')) $('std-mc-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(1)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 用户 malloc 是动态内存入口：内核从该进程内存池分配并返回可用指针。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M10-05 stdlib 实现 free（programs/stdlib/src/peachos.asm）=====
Simulators.freeStdlib = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== stdlib 实现 free =====', 'info');
    explain('free() 与 malloc() 配对：经系统调用通知内核归还之前分配的内存。', 'info');
    explain('封装规则：命令号5入 eax、ptr 压栈、int 0x80 陷入内核归还。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">进程已分配的内存块：</div>
            <div id="std-fr-block" style="text-align:center;padding:16px;background:rgba(0,0,0,.3);border:2px solid var(--green);border-radius:8px;margin-bottom:14px;font-family:var(--mono);font-size:13px;color:var(--green)">ptr=0x401000 [64B 已占用]</div>
            <div id="std-fr-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="std-fr-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备释放内存…</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    const steps = [
        { hl: [5], t: 'mov eax,5：free 命令号入 eax', c: 'var(--yellow)', s: 'eax=5 命令号' },
        { hl: [6], t: 'push dword[ebp+8]：把要释放的 ptr 压栈', c: 'var(--purple)', s: '压入 ptr' },
        { hl: [7], t: 'int 0x80：陷入内核 process_free 解映射并 kfree', c: 'var(--blue)', s: '陷入内核归还', free: true },
        { hl: [8, 9], t: 'add esp,4 平衡栈；内存已归还进程池', c: 'var(--green)', s: '✓ 内存已释放' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.free && $('std-fr-block')) { $('std-fr-block').style.borderColor = 'var(--text-dim)'; $('std-fr-block').style.color = 'var(--text-dim)'; $('std-fr-block').textContent = 'ptr=0x401000 [已释放]'; }
        if ($('std-fr-pipe')) flyBall($('std-fr-pipe'), { dir: 'l2r', label: i === 2 ? '0x80' : String(i + 1), color: s.c, dur: '0.7s' });
        if ($('std-fr-status')) $('std-fr-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(1)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ malloc/free 必须配对：及时 free 避免用户进程内存泄漏。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M10-06 调整进程虚拟页映射（src/task/process.c）=====
Simulators.mapVirtualPages = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 调整进程虚拟页映射 =====', 'info');
    explain('每个进程有一张 allocations[] 表，登记它 malloc 过的每块内存。', 'info');
    explain('这样进程退出时能整体回收，是用户态 malloc/free 背后的内核支撑。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">process->allocations[]（寻找空槽 ptr==0）：</div>
            <div id="std-mv-table" style="display:flex;gap:6px;margin-bottom:14px;font-family:var(--mono);font-size:11px">
                <div class="std-mv-slot" data-i="0" style="flex:1;text-align:center;padding:10px;background:rgba(0,0,0,.3);border:1px solid var(--green);border-radius:6px;color:var(--green)">[0]<br>0x401000</div>
                <div class="std-mv-slot" data-i="1" style="flex:1;text-align:center;padding:10px;background:rgba(0,0,0,.3);border:1px solid var(--green);border-radius:6px;color:var(--green)">[1]<br>0x402000</div>
                <div class="std-mv-slot" data-i="2" style="flex:1;text-align:center;padding:10px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;color:var(--text-dim)">[2]<br>空(0)</div>
                <div class="std-mv-slot" data-i="3" style="flex:1;text-align:center;padding:10px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;color:var(--text-dim)">[3]<br>空(0)</div>
            </div>
            <div id="std-mv-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="std-mv-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">扫描 allocations 表…</div>
        </div>`);
    setMetrics(0, 0, 'O(N槽位)');
    const slots = () => document.querySelectorAll('.std-mv-slot');
    const steps = [
        { hl: [3, 5], t: '进入函数，res 默认 -ENOMEM', scan: -1, s: '初始化 res=-ENOMEM' },
        { hl: [6, 8], t: '检查 [0]：ptr 非 0，已占用 → 跳过', scan: 0, s: '[0] 已占用' },
        { hl: [6, 8], t: '检查 [1]：ptr 非 0，已占用 → 跳过', scan: 1, s: '[1] 已占用' },
        { hl: [8, 11], t: '检查 [2]：ptr==0 空槽！记 res=2 并 break', scan: 2, found: true, s: '✓ 找到空槽 [2]' },
        { hl: [14], t: 'return res(=2)：把新分配登记到该槽', scan: 2, s: 'return 2' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        slots().forEach(el => el.classList.remove('node-flash'));
        if (s.scan >= 0 && slots()[s.scan]) {
            const el = slots()[s.scan];
            el.classList.add('node-flash');
            if (s.found) { el.style.borderColor = 'var(--yellow)'; el.style.color = 'var(--yellow)'; el.innerHTML = '[2]<br>← 选中'; }
        }
        if ($('std-mv-pipe')) flyBall($('std-mv-pipe'), { dir: 'l2r', label: String(i + 1), color: s.found ? 'var(--yellow)' : 'var(--blue)', dur: '0.6s' });
        if ($('std-mv-status')) $('std-mv-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(N槽位)');
    }, spd(600 + i * 950)));
    State.setTimeout(() => {
        explain('✓ allocations 表把"进程分了哪些内存"记账下来，是按页映射与整体回收的基础。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 950));
};

// ===== M10-07 实现 itoa 函数（programs/stdlib/src/stdlib.c）=====
Simulators.itoa = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 itoa 函数 =====', 'info');
    explain('itoa 把整数逐位转成字符：反复取余得到各位、倒序写入缓冲。', 'info');
    explain('它是 printf 打印 %i 整数的底层工具。以 i=426 为例。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">text[12] 缓冲（loc 从 11 往前写）：</div>
            <div id="std-it-buf" style="display:flex;gap:4px;margin-bottom:14px;font-family:var(--mono);font-size:13px">
                <div style="flex:1;text-align:center;padding:8px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;color:var(--text-dim)">…</div>
                <div id="std-it-c9" style="flex:1;text-align:center;padding:8px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;color:var(--text-dim)">[9]</div>
                <div id="std-it-c10" style="flex:1;text-align:center;padding:8px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;color:var(--text-dim)">[10]</div>
                <div id="std-it-c11" style="flex:1;text-align:center;padding:8px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;color:var(--text-dim)">\\0</div>
            </div>
            <div id="std-it-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="std-it-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">i = 426，loc = 11</div>
        </div>`);
    setMetrics(0, 0, 'O(位数)');
    const steps = [
        { hl: [3, 5], t: 'static text[12]，loc=11，text[11]=\\0', cell: null, s: 'loc=11，末尾置 \\0' },
        { hl: [7, 10], t: 'i=426>=0 → 取反 i=-426（统一按负数处理）', cell: null, s: 'i=-426 统一处理' },
        { hl: [13, 14], t: '取最低位：text[--loc=10]= \'6\'，i=-42', cell: 'std-it-c10', ch: '6', s: 'text[10]=6' },
        { hl: [13, 14], t: '取最低位：text[--loc=9]= \'2\'，i=-4', cell: 'std-it-c9', ch: '2', s: 'text[9]=2' },
        { hl: [13, 14], t: '继续直到 i=0；返回 &text[loc] → "426"', cell: null, s: '✓ 返回 "426"' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.cell && $(s.cell)) { $(s.cell).textContent = s.ch; $(s.cell).style.color = 'var(--green)'; $(s.cell).style.borderColor = 'var(--green)'; $(s.cell).classList.add('node-flash'); }
        if ($('std-it-pipe')) flyBall($('std-it-pipe'), { dir: 'r2l', label: s.ch || String(i + 1), color: 'var(--green)', dur: '0.7s' });
        if ($('std-it-status')) $('std-it-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(位数)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 倒序写入+返回首位地址，整数就变成了可打印的字符串。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M10-08 实现 putchar 函数（programs/stdlib/src/stdio.c）=====
Simulators.putcharFn = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 putchar 函数 =====', 'info');
    explain('stdlib 的 putchar() 极薄：直接转调内核 putchar 命令输出单字符。', 'info');
    explain('它是 printf 逐字符输出的最底层。以输出 \'A\' 为例。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;margin-bottom:14px">
                <div id="std-pc-fn" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-size:12px">
                    <div style="font-size:18px">🔤</div><b style="color:var(--yellow)">putchar('A')</b>
                </div>
                <div id="std-pc-screen" style="flex:1;background:#000;border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:14px;color:#0f0;min-height:48px">屏幕：</div>
            </div>
            <div id="std-pc-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="std-pc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备输出字符…</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    const steps = [
        { hl: [2, 3], t: 'putchar(int c)：收到字符码 c=65(\'A\')', box: 'std-pc-fn', c: 'var(--yellow)', s: '收到 c=65' },
        { hl: [4], t: 'peachos_putchar((char)c)：转调内核命令(eax=3)', box: 'std-pc-fn', c: 'var(--blue)', s: '转调 int 0x80', show: false },
        { hl: [4], t: 'int 0x80 陷入内核 → terminal_writechar 写显存', box: 'std-pc-screen', c: 'var(--green)', s: '内核写显存', show: true },
        { hl: [5], t: 'return 0：字符已显示在屏幕上', box: 'std-pc-screen', c: 'var(--green)', s: '✓ 输出完成', show: true }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).classList.add('node-flash'); }
        if (s.show && $('std-pc-screen')) $('std-pc-screen').innerHTML = '屏幕：<span style="color:#0f0">A</span>';
        if ($('std-pc-pipe')) flyBall($('std-pc-pipe'), { dir: 'l2r', label: i === 1 ? '0x80' : 'A', color: s.c, dur: '0.7s' });
        if ($('std-pc-status')) $('std-pc-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(1)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ putchar 是 stdlib 与内核显示之间最薄的一层转调。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M10-09 实现 printf 函数（programs/stdlib/src/stdio.c）=====
Simulators.printf = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 printf 函数 =====', 'info');
    explain('printf 扫描格式串：普通字符直接输出，遇 % 从 va_list 取对应参数。', 'info');
    explain('以 printf("x=%i", 42) 为例：%i 取一个 int，用 itoa 转字符串打印。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">格式串：<span style="font-family:var(--mono);color:var(--text)">"x=%i"</span> ，可变参数：42</div>
            <div id="std-pf-screen" style="background:#000;border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:14px;color:#0f0;min-height:44px;margin-bottom:14px">输出：</div>
            <div id="std-pf-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="std-pf-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">va_start：初始化参数游标</div>
        </div>`);
    setMetrics(0, 0, 'O(格式串长)');
    const steps = [
        { hl: [7, 8], t: 'va_start：开始扫描格式串 p', out: '', s: '初始化 va_list' },
        { hl: [10, 12], t: "'x' 非 %，putchar 直接输出", out: 'x', s: "输出 'x'" },
        { hl: [10, 12], t: "'=' 非 %，putchar 直接输出", out: 'x=', s: "输出 '='" },
        { hl: [15, 20], t: "遇 %i：va_arg 取 int=42 → print(itoa(42))", out: 'x=42', s: '格式化整数 42' },
        { hl: [30, 31], t: 'va_end：结束，返回 0', out: 'x=42', s: '✓ 输出完成' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('std-pf-screen')) $('std-pf-screen').innerHTML = `输出：<span style="color:#0f0">${s.out}</span>`;
        if ($('std-pf-pipe')) flyBall($('std-pf-pipe'), { dir: 'l2r', label: i === 3 ? '%i' : String(i + 1), color: i === 3 ? 'var(--purple)' : 'var(--green)', dur: '0.7s' });
        if ($('std-pf-status')) $('std-pf-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(格式串长)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ printf 组合 putchar(普通字符)+itoa/print(格式参数)，是最常用的输出函数。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M10-10 实现按行读取（programs/stdlib/src/peachos.c）=====
Simulators.readLines = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现按行读取 =====', 'info');
    explain('terminal_readline 循环 getkey 收字符、实时回显，遇回车返回整行。', 'info');
    explain('它是 shell 读取用户命令的输入函数。以输入 "hi" + 回车为例。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">out 缓冲 / 屏幕回显：</div>
            <div id="std-rl-screen" style="background:#000;border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:14px;color:#0f0;min-height:44px;margin-bottom:14px">&gt; <span id="std-rl-cur" style="color:#0f0"></span><span style="color:#0f0">_</span></div>
            <div id="std-rl-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="std-rl-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">i=0，等待输入…</div>
        </div>`);
    setMetrics(0, 0, 'O(行长)');
    const steps = [
        { hl: [3, 6], t: 'for 循环，getkeyblock 阻塞读第一个键', cur: '', s: 'i=0 读键' },
        { hl: [11, 14], t: '键 \'h\'：回显 + out[0]=\'h\'', cur: 'h', s: "存入 'h'，i=1" },
        { hl: [21], t: '键 \'i\'：回显 + out[1]=\'i\'', cur: 'hi', s: "存入 'i'，i=2" },
        { hl: [7, 10], t: '键==13(回车) → break 结束本行', cur: 'hi', s: '遇回车结束' },
        { hl: [23], t: 'out[i]=\\0 补结束符，得到整行 "hi"', cur: 'hi', s: '✓ 返回 "hi"' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('std-rl-cur')) $('std-rl-cur').textContent = s.cur;
        if (i === 4 && $('std-rl-screen')) $('std-rl-screen').innerHTML = '&gt; <span style="color:#0f0">hi</span>';
        if ($('std-rl-pipe')) flyBall($('std-rl-pipe'), { dir: 'l2r', label: i === 1 ? 'h' : (i === 2 ? 'i' : (i === 3 ? 'CR' : String(i + 1))), color: i === 3 ? 'var(--yellow)' : 'var(--green)', dur: '0.7s' });
        if ($('std-rl-status')) $('std-rl-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(行长)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 把一连串 getkey 攒成一行带结束符的字符串，shell 才能拿去解析命令。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M10-11 创建 Shell（programs/shell/src/shell.c）=====
Simulators.createShell = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 创建 Shell =====', 'info');
    explain('Shell 是用户与内核交互的门面：一个永不退出的主循环。', 'info');
    explain('循环：打印提示符 → 读一行 → 解析执行 → 回到循环。', 'info');
    viz(`
        <div style="padding:16px">
            <div id="std-sh-screen" style="background:#000;border:2px solid var(--green);border-radius:8px;padding:14px;font-family:var(--mono);font-size:13px;color:#0f0;min-height:80px;margin-bottom:14px">PeachOS v1.0.0</div>
            <div id="std-sh-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="std-sh-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">启动 shell…</div>
        </div>`);
    setMetrics(0, 0, 'O(∞循环)');
    const screen = (html) => { if ($('std-sh-screen')) $('std-sh-screen').innerHTML = html; };
    const steps = [
        { hl: [3], t: 'print("PeachOS v1.0.0") 启动横幅', html: 'PeachOS v1.0.0', s: '显示横幅' },
        { hl: [4, 6], t: 'while(1) → print("> ") 打印提示符', html: 'PeachOS v1.0.0<br>&gt; <span style="color:#0f0">_</span>', s: '打印提示符' },
        { hl: [7, 8], t: 'terminal_readline 读一行命令(带回显)', html: 'PeachOS v1.0.0<br>&gt; <span style="color:#0f0">blank</span>', s: '读入命令 blank' },
        { hl: [10], t: 'peachos_system_run(buf) 解析并执行', html: 'PeachOS v1.0.0<br>&gt; blank<br><span style="color:var(--yellow)">运行 blank…</span>', s: '解析执行命令' },
        { hl: [4, 11], t: '回到 while(1)，再次打印提示符', html: 'PeachOS v1.0.0<br>&gt; blank<br>&gt; <span style="color:#0f0">_</span>', s: '✓ 循环不息' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        screen(s.html);
        if ($('std-sh-pipe')) flyBall($('std-sh-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 4 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('std-sh-status')) $('std-sh-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(∞循环)');
    }, spd(600 + i * 1050)));
    State.setTimeout(() => {
        explain('✓ Shell 主循环组合了 print/readline/system_run，是用户操作系统的入口。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1050));
};

// ===== M10-12 从 Shell 加载其他程序（src/isr80h/process.c）=====
Simulators.loadProgramsShell = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 从 Shell 加载其他程序 =====', 'info');
    explain('shell 传入程序名，内核 command6 把它加载成新进程并切换执行。', 'info');
    explain('涉及跨地址空间拷贝程序名、拼路径、加载、切任务、降权返回。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;margin-bottom:14px">
                <div id="std-lp-shell" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-size:11px"><div style="font-size:16px">🐚</div><b style="color:var(--yellow)">Shell</b><div style="font-size:10px;color:var(--text-dim)">load "blank"</div></div>
                <div id="std-lp-kernel" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-size:11px"><div style="font-size:16px">👑</div><b style="color:var(--green)">内核 command6</b><div style="font-size:10px;color:var(--text-dim)">process_load_switch</div></div>
                <div id="std-lp-new" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-size:11px"><div style="font-size:16px">📦</div><b style="color:var(--purple)">新进程</b><div style="font-size:10px;color:var(--text-dim)">blank.elf</div></div>
            </div>
            <div id="std-lp-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="std-lp-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">等待 shell 发起加载…</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    const steps = [
        { hl: [3, 6], t: 'copy_string_from_task：把用户空间程序名拷进内核', box: 'std-lp-shell', c: 'var(--yellow)', s: '拷贝程序名' },
        { hl: [11, 13], t: 'strcpy 拼磁盘路径 "0:/blank"', box: 'std-lp-kernel', c: 'var(--blue)', s: '拼路径 0:/blank' },
        { hl: [15], t: 'process_load_switch：加载程序为新进程', box: 'std-lp-new', c: 'var(--purple)', s: '加载成新进程' },
        { hl: [20], t: 'task_switch：切换页表/段到新任务', box: 'std-lp-new', c: 'var(--purple)', s: '切换任务上下文' },
        { hl: [21], t: 'task_return：iret 降权进入新程序', box: 'std-lp-new', c: 'var(--green)', s: '✓ 新程序运行' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).classList.add('node-flash'); }
        if ($('std-lp-pipe')) flyBall($('std-lp-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('std-lp-status')) $('std-lp-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(1)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 这条系统调用让 shell 能启动别的程序，是"运行命令"的内核实现。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M10-13 创建重要 stdlib 函数（programs/stdlib/src/string.c）=====
Simulators.importantStdlibFns = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 创建重要 stdlib 函数 =====', 'info');
    explain('补全用户态 C 库：strlen/strncmp/strcpy 等是 shell 解析命令的基础。', 'info');
    explain('它们都不依赖内核，纯在用户态对字符内存做操作。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:8px;margin-bottom:14px">
                <div id="std-is-strlen" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-size:11px"><b style="color:var(--blue)">strlen</b><div style="font-size:10px;color:var(--text-dim)">数到 \\0</div></div>
                <div id="std-is-strncmp" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-size:11px"><b style="color:var(--purple)">strncmp</b><div style="font-size:10px;color:var(--text-dim)">逐字节比较</div></div>
                <div id="std-is-strcpy" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-size:11px"><b style="color:var(--green)">strcpy</b><div style="font-size:10px;color:var(--text-dim)">逐字节拷贝</div></div>
            </div>
            <div id="std-is-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="std-is-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">演示用户态 C 库…</div>
        </div>`);
    setMetrics(0, 0, 'O(N)');
    const steps = [
        { hl: [2, 11], t: 'strlen("ls")：while 走到 \\0，返回长度 2', box: 'std-is-strlen', c: 'var(--blue)', s: 'strlen("ls")=2' },
        { hl: [12, 25], t: 'strncmp("ls","ls",2)：逐字节相等返回 0', box: 'std-is-strncmp', c: 'var(--purple)', s: 'strncmp=0 (相等)' },
        { hl: [19, 20], t: 'strncmp 遇不等字节立刻返回差值', box: 'std-is-strncmp', c: 'var(--yellow)', s: '不等 → 返回差值' },
        { hl: [26, 37], t: 'strcpy(dest,src)：逐字节拷贝并补 \\0', box: 'std-is-strcpy', c: 'var(--green)', s: '✓ 拷贝完成' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).classList.add('node-flash'); }
        if ($('std-is-pipe')) flyBall($('std-is-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('std-is-status')) $('std-is-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(N)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 这些基础库让 shell 能比较命令名、拷贝参数，是用户态程序的地基。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M10-14 stdlib 内存映射 malloc（src/task/process.c）=====
Simulators.mmapMallocStdlib = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== stdlib 内存映射 malloc（内核侧）=====', 'info');
    explain('完善 malloc：内核分配物理内存后，必须在进程页表建立映射。', 'info');
    explain('否则返回的指针在用户地址空间里访问会触发缺页，等于没用。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;margin-bottom:14px">
                <div id="std-mm-heap" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-size:11px"><div style="font-size:16px">🧱</div><b style="color:var(--blue)">内核堆</b><div id="std-mm-heaptxt" style="font-size:10px;color:var(--text-dim)">kzalloc</div></div>
                <div id="std-mm-page" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-size:11px"><div style="font-size:16px">🗺️</div><b style="color:var(--purple)">进程页表</b><div id="std-mm-pagetxt" style="font-size:10px;color:var(--text-dim)">未映射</div></div>
                <div id="std-mm-tbl" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-size:11px"><div style="font-size:16px">📋</div><b style="color:var(--green)">allocations</b><div id="std-mm-tbltxt" style="font-size:10px;color:var(--text-dim)">空</div></div>
            </div>
            <div id="std-mm-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="std-mm-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">process_malloc(64)…</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    const steps = [
        { hl: [3, 4], t: 'kzalloc(size)：从内核堆拿一块物理内存 ptr', upd: () => { if ($('std-mm-heaptxt')) { $('std-mm-heaptxt').textContent = 'ptr=0x..已分配'; $('std-mm-heaptxt').style.color = 'var(--blue)'; } }, box: 'std-mm-heap', c: 'var(--blue)', s: '物理内存已分配' },
        { hl: [8, 9], t: 'find_free_allocation_index：找登记空槽', upd: null, box: 'std-mm-tbl', c: 'var(--yellow)', s: '找到登记空槽' },
        { hl: [13, 16], t: 'paging_map_to：在进程页表建立映射(可写/用户可访问)', upd: () => { if ($('std-mm-pagetxt')) { $('std-mm-pagetxt').textContent = '✓ 已映射'; $('std-mm-pagetxt').style.color = 'var(--purple)'; } }, box: 'std-mm-page', c: 'var(--purple)', s: '页表映射建立' },
        { hl: [21, 23], t: '登记到 allocations[index] 并 return ptr', upd: () => { if ($('std-mm-tbltxt')) { $('std-mm-tbltxt').textContent = '[i]=ptr,64'; $('std-mm-tbltxt').style.color = 'var(--green)'; } }, box: 'std-mm-tbl', c: 'var(--green)', s: '✓ 返回可用指针' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.upd) s.upd();
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).classList.add('node-flash'); }
        if ($('std-mm-pipe')) flyBall($('std-mm-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('std-mm-status')) $('std-mm-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(1)');
    }, spd(600 + i * 1050)));
    State.setTimeout(() => {
        explain('✓ 分配+映射+登记三步齐全，malloc 返回的指针在用户态才真正可访问。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1050));
};

// ===== M10-15 stdlib 内存解映射 free（src/task/process.c）=====
Simulators.munmapFreeStdlib = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== stdlib 内存解映射 free（内核侧）=====', 'info');
    explain('完善 free：解除进程页表映射、从 allocations 移除、再归还堆。', 'info');
    explain('与 mmap malloc 配对，杜绝用户进程内存泄漏。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;margin-bottom:14px">
                <div id="std-uf-tbl" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--green);border-radius:8px;padding:10px;font-size:11px"><div style="font-size:16px">📋</div><b style="color:var(--green)">allocations</b><div id="std-uf-tbltxt" style="font-size:10px;color:var(--green)">[i]=ptr,64</div></div>
                <div id="std-uf-page" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--purple);border-radius:8px;padding:10px;font-size:11px"><div style="font-size:16px">🗺️</div><b style="color:var(--purple)">进程页表</b><div id="std-uf-pagetxt" style="font-size:10px;color:var(--purple)">已映射</div></div>
                <div id="std-uf-heap" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--blue);border-radius:8px;padding:10px;font-size:11px"><div style="font-size:16px">🧱</div><b style="color:var(--blue)">内核堆</b><div id="std-uf-heaptxt" style="font-size:10px;color:var(--blue)">占用 64B</div></div>
            </div>
            <div id="std-uf-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="std-uf-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">process_free(ptr)…</div>
        </div>`);
    setMetrics(0, 0, 'O(N槽位)');
    const steps = [
        { hl: [3, 8], t: 'get_allocation_by_addr：按地址找到这块分配', upd: null, box: 'std-uf-tbl', c: 'var(--yellow)', s: '定位分配块' },
        { hl: [9, 12], t: 'paging_map_to(...,0x00)：清页表项标志位解除映射', upd: () => { if ($('std-uf-pagetxt')) { $('std-uf-pagetxt').textContent = '✗ 已解映射'; $('std-uf-pagetxt').style.color = 'var(--text-dim)'; } if ($('std-uf-page')) $('std-uf-page').style.borderColor = 'var(--border)'; }, box: 'std-uf-page', c: 'var(--purple)', s: '解除页表映射' },
        { hl: [17], t: 'process_allocation_unjoin：从 allocations 表移除', upd: () => { if ($('std-uf-tbltxt')) { $('std-uf-tbltxt').textContent = '[i]=空(0)'; $('std-uf-tbltxt').style.color = 'var(--text-dim)'; } if ($('std-uf-tbl')) $('std-uf-tbl').style.borderColor = 'var(--border)'; }, box: 'std-uf-tbl', c: 'var(--yellow)', s: '从表中移除' },
        { hl: [18], t: 'kfree(ptr)：把物理内存归还内核堆', upd: () => { if ($('std-uf-heaptxt')) { $('std-uf-heaptxt').textContent = '✓ 已归还'; $('std-uf-heaptxt').style.color = 'var(--text-dim)'; } if ($('std-uf-heap')) $('std-uf-heap').style.borderColor = 'var(--border)'; }, box: 'std-uf-heap', c: 'var(--green)', s: '✓ 内存已归还' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.upd) s.upd();
        if (s.box && $(s.box)) $(s.box).classList.add('node-flash');
        if ($('std-uf-pipe')) flyBall($('std-uf-pipe'), { dir: 'r2l', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('std-uf-status')) $('std-uf-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(N槽位)');
    }, spd(600 + i * 1050)));
    State.setTimeout(() => {
        explain('✓ 解映射→移除登记→kfree 三步对称回收，与 malloc 严格配对。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1050));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
