/**
 * 模块七 · 运行机制（引擎·执行上下文·作用域·提升·this·内存） —— 主面板模拟器
 *
 * 对应章节：第 08 章（How JavaScript Works Behind the Scenes）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染结构化动画。
 *
 * 契约：≥2 条开场 explain + viz() 结构化 + State.setTimeout 串 ≥3 步（每步 explain 且
 *       codeHL 点亮对应代码行）+ 收尾 State.setRunning('engine', false)，DOM 访问前防御，
 *       专属 id 用 en7- 前缀。
 *
 * 公共助手 spd/viz/setMetrics/codeHL/callStack/stackPush/stackPop/scopeChain/scopeState/
 * memCells/memState/memValue 定义在 simulators-common.js。
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M7-01 JS 高层概览 ====================
Simulators.jsHighLevel = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== JS 高层概览 =====', 'info');
    explain('JS 是高级、垃圾回收、解释/JIT 编译、多范式、单线程的语言。', 'info');
    setMetrics('0', '-', '语言特性');

    viz(`<div style="padding:16px">
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">动态类型：变量类型运行时才确定</div>
        ${memCells('en7', [{ name: 'age', value: '23', kind: 'Number' }])}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px">
            <div id="en7-t0" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;transition:all .25s">① 高级 + 垃圾回收<br><span style="color:var(--text-muted);font-size:11px">内存自动管理</span></div>
            <div id="en7-t1" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;transition:all .25s">② 动态类型<br><span style="color:var(--text-muted);font-size:11px">类型可随赋值改变</span></div>
            <div id="en7-t2" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;transition:all .25s">③ 一等函数<br><span style="color:var(--text-muted);font-size:11px">函数即值</span></div>
            <div id="en7-t3" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;transition:all .25s">④ 单线程 + 事件循环<br><span style="color:var(--text-muted);font-size:11px">非阻塞并发</span></div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① 高级语言：声明变量无需管理内存，引擎自动分配与回收。', 'info');
        codeHL(3); memState('en7', 0, 'current');
        if ($('en7-t0')) { $('en7-t0').style.background = 'rgba(0,229,255,.15)'; $('en7-t0').style.borderColor = 'var(--blue)'; }
    }, spd(700));
    State.setTimeout(() => {
        explain('② 动态类型：age 从 Number 重新赋值为 String，类型随之改变。', 'info');
        codeHL([6, 7]); memValue('en7', 0, "'twenty-three'"); memState('en7', 0, 'change');
        if ($('en7-t1')) { $('en7-t1').style.background = 'rgba(236,72,153,.18)'; $('en7-t1').style.borderColor = 'var(--pink)'; }
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 一等函数：函数能赋给变量、放进数组、当参数传递。', 'info');
        codeHL([10, 11]);
        if ($('en7-t2')) { $('en7-t2').style.background = 'rgba(168,85,247,.2)'; $('en7-t2').style.borderColor = 'var(--purple)'; }
        setMetrics('2');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ 单线程 + 非阻塞：setTimeout 交后台，主线程同步代码先输出。', 'info');
        codeHL([14, 15]);
        if ($('en7-t3')) { $('en7-t3').style.background = 'rgba(34,197,94,.18)'; $('en7-t3').style.borderColor = 'var(--green)'; }
        setMetrics('3');
    }, spd(4300));
    State.setTimeout(() => {
        explain('✓ 这一句定义浓缩了 JS 的全部核心特性，后续逐一展开。', 'success');
        State.setRunning(mod, false);
    }, spd(5500));
};

// ==================== M7-02 JS 引擎与运行时 ====================
Simulators.engineRuntime = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== JS 引擎与运行时 =====', 'info');
    explain('引擎含调用栈与堆；运行时 = 引擎 + Web API + 回调队列 + 事件循环。', 'info');
    setMetrics('0', '-', '执行环境');

    viz(`<div style="padding:14px">
        <div id="en7-runtime" style="border:2px dashed var(--purple);border-radius:10px;padding:12px">
            <div style="text-align:center;font-size:12px;color:var(--purple);margin-bottom:10px">🧰 JS 运行时 Runtime</div>
            <div id="en7-engine" style="border:1px solid var(--blue);border-radius:8px;padding:10px;margin-bottom:10px;transition:all .25s">
                <div style="font-size:12px;color:var(--blue);margin-bottom:8px">⚙️ JS 引擎（解析 → JIT 编译 → 执行）</div>
                <div style="display:flex;gap:10px">
                    <div id="en7-stack" style="flex:1;border:1px solid var(--border);border-radius:6px;padding:8px;font-size:11px;text-align:center;transition:all .25s">📚 调用栈<br>执行代码</div>
                    <div id="en7-heap" style="flex:1;border:1px solid var(--border);border-radius:6px;padding:8px;font-size:11px;text-align:center;transition:all .25s">🗄️ 堆 Heap<br>存放对象</div>
                </div>
            </div>
            <div style="display:flex;gap:10px">
                <div id="en7-webapi" style="flex:1;border:1px solid var(--border);border-radius:6px;padding:8px;font-size:11px;text-align:center;transition:all .25s">🌐 Web API<br>DOM/定时器</div>
                <div id="en7-queue" style="flex:1;border:1px solid var(--border);border-radius:6px;padding:8px;font-size:11px;text-align:center;transition:all .25s">📥 回调队列 + 事件循环</div>
            </div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① 引擎先解析代码生成 AST：const x = 23 被拆成有意义的片段。', 'info');
        codeHL([4, 5]);
        if ($('en7-engine')) $('en7-engine').style.background = 'rgba(0,229,255,.1)';
    }, spd(700));
    State.setTimeout(() => {
        explain('② JIT 即时编译成机器码，在调用栈中立即执行 add(2,3)=5。', 'info');
        codeHL([7, 8, 9]);
        if ($('en7-stack')) { $('en7-stack').style.background = 'rgba(0,229,255,.15)'; $('en7-stack').style.borderColor = 'var(--blue)'; }
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 对象存在堆中，函数本质也是对象，同样进堆。', 'info');
        codeHL([1, 2]);
        if ($('en7-heap')) { $('en7-heap').style.background = 'rgba(168,85,247,.18)'; $('en7-heap').style.borderColor = 'var(--purple)'; }
        setMetrics('2');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ Web API（DOM 等）非语言本身；事件回调先进队列，待栈空再执行。', 'info');
        codeHL([12, 13, 14]);
        if ($('en7-webapi')) { $('en7-webapi').style.background = 'rgba(234,179,8,.18)'; $('en7-webapi').style.borderColor = 'var(--yellow)'; }
        if ($('en7-queue')) { $('en7-queue').style.background = 'rgba(236,72,153,.18)'; $('en7-queue').style.borderColor = 'var(--pink)'; }
        setMetrics('3');
    }, spd(4300));
    State.setTimeout(() => {
        explain('✓ 引擎负责执行代码，运行时把执行所需的一切打包在一起。', 'success');
        State.setRunning(mod, false);
    }, spd(5500));
};

// ==================== M7-03 执行上下文与调用栈 ====================
Simulators.executionContext = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 执行上下文与调用栈 =====', 'info');
    explain('每次函数调用都创建执行上下文压入调用栈，返回时出栈。', 'info');
    setMetrics('0', '-', '调用栈');

    viz(`<div style="padding:14px">
        ${callStack('en7')}
        <div id="en7-flow" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center;min-height:18px">等待执行...</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 顶层代码先运行：全局执行上下文压入调用栈（栈底）。', 'info');
        codeHL([1, 2, 3]); stackPush('en7', '全局执行上下文', 'var(--purple)');
        if ($('en7-flow')) $('en7-flow').textContent = '全局上下文执行顶层代码';
    }, spd(700));
    State.setTimeout(() => {
        explain('② 执行到 first()：为它创建上下文并压栈，成为当前上下文。', 'info');
        codeHL([6, 17]); stackPush('en7', 'first()  { a=1 }', 'var(--blue)');
        if ($('en7-flow')) $('en7-flow').textContent = 'const x = first()';
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ first 内调用 second(7,9)：再压一帧，first 被暂停等待。', 'info');
        codeHL([8, 12]); stackPush('en7', 'second(7,9) { c=2 }', 'var(--green)');
        if ($('en7-flow')) $('en7-flow').textContent = 'second 入栈，first 暂停';
        setMetrics('2');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ second 返回 18，其上下文出栈，控制权回到 first。', 'info');
        codeHL([13, 14]); stackPop('en7');
        if ($('en7-flow')) { $('en7-flow').textContent = 'second 返回 18 → 出栈'; $('en7-flow').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4300));
    State.setTimeout(() => {
        explain('⑤ first 返回 19 后也出栈，最终回到全局上下文。', 'info');
        codeHL([9, 18]); stackPop('en7');
        if ($('en7-flow')) $('en7-flow').textContent = 'first 返回 19 → 出栈，x = 19';
    }, spd(5500));
    State.setTimeout(() => {
        explain('✓ 调用栈像一张地图，记录“我们当前在哪、该返回哪”。', 'success');
        State.setRunning(mod, false);
    }, spd(6700));
};

// ==================== M7-04 作用域与作用域链 ====================
Simulators.scopeChainSim = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 作用域与作用域链 =====', 'info');
    explain('内层作用域沿作用域链向外查找变量，是一条单向街。', 'info');
    setMetrics('0', '-', '作用域链');

    viz(`<div style="padding:10px">
        ${scopeChain('en7', [
            { name: '全局作用域', vars: ['firstName = "Jonas"', 'calcAge'] },
            { name: 'calcAge 函数作用域', vars: ['birthYear', 'age'] },
            { name: 'printAge 函数作用域', vars: ['output'] },
            { name: 'if 块级作用域', vars: ['const str', 'var millennial ↑'] }
        ])}
        <div id="en7-look" style="margin-top:10px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center;min-height:18px">变量查找演示</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 全局作用域定义 firstName 与 calcAge 函数。', 'info');
        codeHL([22, 23]); scopeState('en7', 0, 'current');
        if ($('en7-look')) $('en7-look').textContent = '全局：firstName = "Jonas"';
    }, spd(700));
    State.setTimeout(() => {
        explain('② calcAge 创建自己的作用域，含参数 birthYear 与 age。', 'info');
        codeHL([3, 4]); scopeState('en7', 1, 'current');
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ printAge 里用 firstName：本层没有 → 沿链向外查到全局。', 'info');
        codeHL([6, 8]); scopeState('en7', 2, 'current'); scopeState('en7', 0, 'key');
        if ($('en7-look')) { $('en7-look').textContent = 'printAge → calcAge → 全局 ✓ 找到 firstName'; $('en7-look').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ if 块内 const str 是块级作用域，只在块内可见。', 'info');
        codeHL([11, 12]); scopeState('en7', 3, 'current');
        if ($('en7-look')) { $('en7-look').textContent = '块外访问 str → ReferenceError'; $('en7-look').style.color = 'var(--pink)'; }
        setMetrics('3');
    }, spd(4300));
    State.setTimeout(() => {
        explain('⑤ 但 var millennial 无视块、属于函数作用域，块外仍可访问。', 'warn');
        codeHL(16); scopeState('en7', 3, 'change');
        if ($('en7-look')) { $('en7-look').textContent = 'console.log(millennial) → true（var 函数作用域）'; $('en7-look').style.color = 'var(--yellow)'; }
    }, spd(5500));
    State.setTimeout(() => {
        explain('✓ 作用域链只能由内向外查找，外层永远看不到内层变量。', 'success');
        State.setRunning(mod, false);
    }, spd(6700));
};

// ==================== M7-05 变量环境：提升与 TDZ ====================
Simulators.hoistingTdz = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 变量环境：提升与 TDZ =====', 'info');
    explain('var 提升为 undefined，let/const 处于暂时性死区（TDZ）不可访问。', 'info');
    setMetrics('0', '-', '提升');

    viz(`<div style="padding:16px">
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">在声明之前访问这些变量会怎样？</div>
        ${memCells('en7', [
            { name: 'me', value: undefined, kind: 'var' },
            { name: 'job', value: 'TDZ', kind: 'let' },
            { name: 'year', value: 'TDZ', kind: 'const' },
            { name: 'addDecl', value: 'fn ✓', kind: 'function' },
            { name: 'addExpr', value: 'TDZ', kind: 'const' }
        ])}
        <div id="en7-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center;min-height:18px">在声明前访问...</div>
    </div>`);

    State.setTimeout(() => {
        explain('① var me 被提升并初始化为 undefined：提前访问得到 undefined。', 'info');
        codeHL(3); memState('en7', 0, 'current');
        if ($('en7-msg')) $('en7-msg').textContent = 'console.log(me) → undefined';
    }, spd(700));
    State.setTimeout(() => {
        explain('② let job / const year 也被提升，但落在 TDZ：访问即报错。', 'warn');
        codeHL([6, 7]); memState('en7', 1, 'key'); memState('en7', 2, 'key');
        if ($('en7-msg')) { $('en7-msg').textContent = 'console.log(job) → ReferenceError'; $('en7-msg').style.color = 'var(--pink)'; }
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 执行到声明行，变量才真正被赋值，离开 TDZ。', 'info');
        codeHL([9, 10, 11]);
        memValue('en7', 0, "'Jonas'"); memState('en7', 0, 'change');
        memValue('en7', 1, "'teacher'"); memState('en7', 1, 'done');
        memValue('en7', 2, '1991'); memState('en7', 2, 'done');
        if ($('en7-msg')) { $('en7-msg').textContent = '声明后正常赋值'; $('en7-msg').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ 函数声明整体提升，可先调用后定义：addDecl(2,3)=5。', 'info');
        codeHL([14, 15]); memState('en7', 3, 'done');
        if ($('en7-msg')) $('en7-msg').textContent = 'addDecl(2,3) → 5（先用后定义 OK）';
        setMetrics('3');
    }, spd(4300));
    State.setTimeout(() => {
        explain('⑤ 函数表达式/箭头函数按变量规则走，仍在 TDZ 不可先用。', 'warn');
        codeHL([18, 19]); memState('en7', 4, 'key');
        if ($('en7-msg')) { $('en7-msg').textContent = 'addExpr(2,3) → ReferenceError'; $('en7-msg').style.color = 'var(--pink)'; }
    }, spd(5500));
    State.setTimeout(() => {
        explain('✓ 最佳实践：用 const/let、变量声明置于作用域顶部、先声明再使用。', 'success');
        State.setRunning(mod, false);
    }, spd(6700));
};

// ==================== M7-06 this 关键字 ====================
Simulators.thisKeyword = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== this 关键字 =====', 'info');
    explain('this 不在定义时确定，而取决于函数“如何被调用”。', 'info');
    setMetrics('0', '-', 'this 指向');

    viz(`<div style="padding:16px">
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">不同调用方式下 this 的归属</div>
        ${memCells('en7', [
            { name: '全局 this', value: '?', kind: '全局' },
            { name: '普通调用 this', value: '?', kind: 'calcAge(1991)' },
            { name: '方法调用 this', value: '?', kind: 'jonas.calcAge()' }
        ])}
        <div id="en7-call" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center;min-height:18px">观察 this</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 全局作用域中，this 指向 window（全局对象）。', 'info');
        codeHL(5); memValue('en7', 0, 'window'); memState('en7', 0, 'done');
        if ($('en7-call')) $('en7-call').textContent = 'console.log(this) → window';
    }, spd(700));
    State.setTimeout(() => {
        explain('② 普通函数调用 calcAge(1991)：严格模式下 this 为 undefined。', 'warn');
        codeHL([8, 10, 12]); memValue('en7', 1, 'undefined'); memState('en7', 1, 'key');
        if ($('en7-call')) { $('en7-call').textContent = '普通调用 → this = undefined'; $('en7-call').style.color = 'var(--pink)'; }
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 方法调用 jonas.calcAge()：this 指向“点”前的调用者 jonas。', 'info');
        codeHL([15, 17, 18]); memValue('en7', 2, 'jonas {}'); memState('en7', 2, 'change');
        if ($('en7-call')) { $('en7-call').textContent = 'jonas.calcAge() → this = jonas'; $('en7-call').style.color = 'var(--blue)'; }
        setMetrics('2');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ 借此用 this.year 计算：2037 - 1991 = 46，无需重复传参。', 'info');
        codeHL([19, 22]); memState('en7', 2, 'done');
        if ($('en7-call')) { $('en7-call').textContent = 'return 2037 - this.year → 46'; $('en7-call').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4300));
    State.setTimeout(() => {
        explain('✓ 谁调用方法，this 就指向谁——把方法复制给别的对象也随之改变。', 'success');
        State.setRunning(mod, false);
    }, spd(5500));
};

// ==================== M7-07 常规函数 vs 箭头函数 ====================
Simulators.regularVsArrow = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 常规函数 vs 箭头函数 =====', 'info');
    explain('箭头函数没有自己的 this 与 arguments，从外层词法继承 this。', 'info');
    setMetrics('0', '-', 'this 差异');

    viz(`<div style="padding:16px">
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">同一个 jonas 对象里的三种 this</div>
        ${memCells('en7', [
            { name: 'greet 箭头方法', value: '?', kind: 'this=?' },
            { name: 'calcAge 常规方法', value: '?', kind: 'this=?' },
            { name: '内层箭头函数', value: '?', kind: 'this=?' }
        ])}
        <div id="en7-out" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center;min-height:18px">输出结果</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 箭头函数当方法：this 继承全局，this.firstName 取不到。', 'warn');
        codeHL([7, 20]); memValue('en7', 0, 'window'); memState('en7', 0, 'key');
        if ($('en7-out')) { $('en7-out').textContent = "jonas.greet() → 'Hey undefined'"; $('en7-out').style.color = 'var(--pink)'; }
    }, spd(700));
    State.setTimeout(() => {
        explain('② 常规函数当方法：this = jonas，能正确读 this.year。', 'info');
        codeHL([9, 10, 21]); memValue('en7', 1, 'jonas {}'); memState('en7', 1, 'done');
        if ($('en7-out')) { $('en7-out').textContent = 'jonas.calcAge() → 2037 - 1991 = 46'; $('en7-out').style.color = 'var(--green)'; }
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 方法内的箭头函数继承 calcAge 的 this（jonas），解决了陷阱。', 'info');
        codeHL([13, 15, 17]); memValue('en7', 2, 'jonas（继承）'); memState('en7', 2, 'change');
        if ($('en7-out')) { $('en7-out').textContent = 'isMillennial() → this.year=1991 → true'; $('en7-out').style.color = 'var(--blue)'; }
        setMetrics('2');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ 对比：若内层用普通函数，this 会是 undefined（旧时代要靠 self=this）。', 'warn');
        codeHL([12, 13]); memState('en7', 2, 'compare');
        setMetrics('3');
    }, spd(4300));
    State.setTimeout(() => {
        explain('✓ 最佳实践：永远不要用箭头函数当对象方法；需继承 this 时才用箭头。', 'success');
        State.setRunning(mod, false);
    }, spd(5500));
};

// ==================== M7-08 内存管理：原始值 vs 对象 ====================
Simulators.primitivesVsObjects = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 内存管理：原始值 vs 对象 =====', 'info');
    explain('原始值存调用栈、赋值即拷贝值；对象存堆、变量只持有引用。', 'info');
    setMetrics('0', '-', '栈与堆');

    viz(`<div style="padding:14px">
        <div style="display:flex;gap:14px">
            <div style="flex:1">
                <div style="font-size:11px;color:var(--blue);margin-bottom:8px;text-align:center">📚 调用栈 Call Stack</div>
                ${memCells('en7', [
                    { name: 'age', value: '30', kind: '原始值' },
                    { name: 'oldAge', value: '?', kind: '原始值' },
                    { name: 'me', value: '→ #001', kind: '引用' },
                    { name: 'friend', value: '?', kind: '引用' }
                ])}
            </div>
            <div style="flex:1">
                <div style="font-size:11px;color:var(--purple);margin-bottom:8px;text-align:center">🗄️ 堆 Heap</div>
                <div id="en7-obj" style="border:1px solid var(--purple);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;transition:all .25s">
                    #001 { name: 'Jonas',<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;age: <span id="en7-objage">30</span> }
                </div>
            </div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① 原始值 age=30 存在栈中；oldAge=age 复制了一份“值”。', 'info');
        codeHL([3, 4]); memState('en7', 0, 'current'); memValue('en7', 1, '30'); memState('en7', 1, 'change');
    }, spd(700));
    State.setTimeout(() => {
        explain('② age=31 只改 age 自己的拷贝，oldAge 仍是 30——彼此独立。', 'info');
        codeHL([5, 6]); memValue('en7', 0, '31'); memState('en7', 0, 'change'); memState('en7', 1, 'done');
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 对象 me 存进堆，栈里的 me 只持有引用 #001；friend=me 复制引用。', 'info');
        codeHL([9, 10]); memState('en7', 2, 'key'); memValue('en7', 3, '→ #001'); memState('en7', 3, 'key');
        if ($('en7-obj')) $('en7-obj').style.background = 'rgba(168,85,247,.18)';
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ friend.age=27 改的是堆中同一对象，me.age 也跟着变成 27。', 'warn');
        codeHL([11, 12, 13]); memState('en7', 2, 'change'); memState('en7', 3, 'change');
        if ($('en7-objage')) { $('en7-objage').textContent = '27'; $('en7-objage').style.color = 'var(--pink)'; }
        setMetrics('2');
    }, spd(4300));
    State.setTimeout(() => {
        explain('✓ 原始值各持独立拷贝；对象共享同一引用，改一处即改所有。', 'success');
        State.setRunning(mod, false);
    }, spd(5500));
};

// ==================== M7-09 对象引用：浅拷贝 vs 深拷贝 ====================
Simulators.objectReferences = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 对象引用：浅拷贝 vs 深拷贝 =====', 'info');
    explain('展开运算符只复制第一层（浅拷贝）；structuredClone 复制所有层级（深拷贝）。', 'info');
    setMetrics('0', '-', '拷贝层级');

    viz(`<div style="padding:14px">
        <div style="display:flex;flex-direction:column;gap:10px">
            <div id="en7-orig" style="border:1px solid var(--blue);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .25s">
                jessica { lastName: '<span id="en7-oln">Williams</span>',<br>&nbsp;&nbsp;family → <span id="en7-ofam">['Alice','Bob']</span> }
            </div>
            <div id="en7-copy" style="border:1px dashed var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;opacity:.4;transition:all .3s">
                jessicaCopy（浅拷贝）{ lastName: '<span id="en7-cln">?</span>',<br>&nbsp;&nbsp;family → 同一引用 }
            </div>
            <div id="en7-clone" style="border:1px dashed var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;opacity:.4;transition:all .3s">
                jessicaClone（深拷贝）{ family → <span id="en7-kfam">独立副本</span> }
            </div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① 原对象 jessica 在堆中，family 是它内部的嵌套数组（也是对象）。', 'info');
        codeHL([2, 6, 7]);
        if ($('en7-orig')) $('en7-orig').style.background = 'rgba(0,229,255,.12)';
    }, spd(700));
    State.setTimeout(() => {
        explain('② {...jessica} 浅拷贝：改 jessicaCopy.lastName 不影响原对象（第一层独立）。', 'info');
        codeHL([10, 11]);
        if ($('en7-copy')) { $('en7-copy').style.opacity = '1'; $('en7-copy').style.borderColor = 'var(--green)'; }
        if ($('en7-cln')) { $('en7-cln').textContent = 'Davis'; $('en7-cln').style.color = 'var(--green)'; }
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 但 jessicaCopy.family.push("Mary")：嵌套数组是同一引用，原对象被连累！', 'warn');
        codeHL([12, 13]);
        if ($('en7-ofam')) { $('en7-ofam').textContent = "['Alice','Bob','Mary']"; $('en7-ofam').style.color = 'var(--pink)'; }
        if ($('en7-orig')) $('en7-orig').style.borderColor = 'var(--pink)';
        setMetrics('2');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ structuredClone(jessica) 深拷贝：连嵌套对象一并复制成独立副本。', 'info');
        codeHL([16, 17]);
        if ($('en7-clone')) { $('en7-clone').style.opacity = '1'; $('en7-clone').style.borderColor = 'var(--purple)'; }
        setMetrics('3');
    }, spd(4300));
    State.setTimeout(() => {
        explain('⑤ 给克隆体 family 加 "John" 时，原对象完全不受影响。', 'info');
        codeHL(18);
        if ($('en7-kfam')) { $('en7-kfam').textContent = "[...,'John'] 独立"; $('en7-kfam').style.color = 'var(--green)'; }
    }, spd(5500));
    State.setTimeout(() => {
        explain('✓ 需要真正隔离原数据时用深拷贝 structuredClone，浅拷贝只挡得住第一层。', 'success');
        State.setRunning(mod, false);
    }, spd(6700));
};

// ==================== M7-10 内存管理：垃圾回收 ====================
Simulators.garbageCollection = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 内存管理：垃圾回收 =====', 'info');
    explain('标记-清除算法：从“根”出发标记可达对象，回收不可达对象。', 'info');
    setMetrics('0', '-', '垃圾回收');

    viz(`<div style="padding:14px">
        <div style="font-size:11px;color:var(--text-dim);margin-bottom:8px;text-align:center">🌱 根：全局上下文 / 运行中的函数 / 定时器</div>
        ${memCells('en7', [
            { name: 'hobbies', value: "{sports}", kind: '全局引用' },
            { name: 'tasks', value: "{study}", kind: '全局引用' },
            { name: 'timer 回调', value: "{tick}", kind: '定时器引用' }
        ])}
        <div id="en7-gc" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center;min-height:18px">标记-清除阶段</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 标记阶段：从根出发，hobbies、tasks 可达 → 标记为“存活”。', 'info');
        codeHL([3, 4]); memState('en7', 0, 'done'); memState('en7', 1, 'done');
        if ($('en7-gc')) $('en7-gc').textContent = 'Mark：可达对象标记为存活（绿）';
    }, spd(700));
    State.setTimeout(() => {
        explain('② tasks = null 切断引用：study 对象变得不可达。', 'warn');
        codeHL(7); memValue('en7', 1, 'null'); memState('en7', 1, 'key');
        if ($('en7-gc')) { $('en7-gc').textContent = 'tasks=null → study 对象不可达'; $('en7-gc').style.color = 'var(--pink)'; }
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 清除阶段：不可达对象被回收，内存归还给引擎复用。', 'info');
        codeHL([6, 7]); memValue('en7', 1, '🗑 已回收'); memState('en7', 1, 'idle');
        if ($('en7-gc')) { $('en7-gc').textContent = 'Sweep：清除 study，释放内存'; $('en7-gc').style.color = 'var(--text-muted)'; }
        setMetrics('2');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ 内存泄漏陷阱：未清理的定时器一直引用对象，使其永远“可达”。', 'warn');
        codeHL([10, 11, 12]); memState('en7', 2, 'compare');
        if ($('en7-gc')) { $('en7-gc').textContent = 'setInterval 回调持续引用 → 无法回收'; $('en7-gc').style.color = 'var(--yellow)'; }
        setMetrics('3');
    }, spd(4300));
    State.setTimeout(() => {
        explain('⑤ clearInterval(timer) 断开根引用，对象才可被回收。', 'info');
        codeHL(15); memState('en7', 2, 'idle');
        if ($('en7-gc')) { $('en7-gc').textContent = 'clearInterval → 断根，可被回收'; $('en7-gc').style.color = 'var(--green)'; }
    }, spd(5500));
    State.setTimeout(() => {
        explain('✓ GC 自动运行不可手动触发；用完务必清理定时器与监听器，避免泄漏。', 'success');
        State.setRunning(mod, false);
    }, spd(6700));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
