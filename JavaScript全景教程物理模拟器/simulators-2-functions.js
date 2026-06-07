/**
 * 模块二 · 函数与作用域 —— 主面板模拟器
 *
 * 对应章节：第 03 章（函数基础 003-006）+ 第 10 章（函数进阶 003-013）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染结构化动画。
 *
 * 契约：State.setTimeout 串联 ≥3 步、explain ≥4 条、每步 codeHL 点亮对应代码行、
 *       收尾 State.setRunning('functions', false)，DOM 访问前防御，专属 id 用 fn2- 前缀。
 *
 * 公共助手 spd/viz/setMetrics/codeHL/memCells/callStack/scopeChain 等定义在 simulators-common.js。
 * codeHL 行号上界（该知识点代码总行数）：
 *   function-basics 15 / declaration-vs-expression 17 / arrow-functions 14 /
 *   functions-calling-functions 17 / default-parameters 18 / value-vs-reference 16 /
 *   first-class-hof 19 / functions-accepting-callbacks 19 / functions-returning-functions 19 /
 *   call-apply 21 / bind 21 / iife 19 / closures 20 / more-closures 20
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M2-01 函数基础 ====================
Simulators.functionBasics = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 函数基础 =====', 'info');
    explain('函数像一台机器：输入参数 → 函数体加工 → return 输出结果。', 'info');
    setMetrics('0', '-', '函数');

    viz(`<div style="padding:18px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:12px">fruitProcessor(apples, oranges) 机器</div>
        ${memCells('fn2', [{ name: 'apples', value: '?', kind: '参数' }, { name: 'oranges', value: '?', kind: '参数' }])}
        <div id="fn2-machine" style="margin:14px auto;width:70%;padding:12px;border:2px dashed var(--blue);border-radius:8px;text-align:center;font-size:12px;color:var(--blue)">⚙️ 函数体：拼接 juice 字符串</div>
        <div id="fn2-out" style="padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center;min-height:20px">return 输出 →</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 定义函数：function fruitProcessor(apples, oranges) 声明两个参数。', 'info');
        codeHL([3, 4]);
    }, spd(600));
    State.setTimeout(() => {
        explain('② 调用 fruitProcessor(5, 0)：实参 5、0 填入参数占位符。', 'info');
        codeHL(10); memValue('fn2', 0, '5'); memValue('fn2', 1, '0');
        memState('fn2', 0, 'change'); memState('fn2', 1, 'change'); setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 函数体用模板字面量拼出 juice，再用 return 带出结果。', 'info');
        codeHL([5, 6]);
        if ($('fn2-machine')) $('fn2-machine').style.background = 'rgba(0,229,255,.12)';
        if ($('fn2-out')) $('fn2-out').textContent = 'Juice with 5 apples and 0 oranges.';
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 换实参 (2,4) 复用同一函数，得到不同输出，体现 DRY 复用。', 'info');
        codeHL([13, 14]); memValue('fn2', 0, '2'); memValue('fn2', 1, '4');
        if ($('fn2-out')) { $('fn2-out').textContent = 'Juice with 2 apples and 4 oranges.'; $('fn2-out').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 函数封装可复用逻辑，接收参数并返回值，是程序的基本积木。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M2-02 函数声明 vs 函数表达式 ====================
Simulators.declarationVsExpression = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 函数声明 vs 函数表达式 =====', 'info');
    explain('声明会被提升（可先用后定义）；表达式存入变量，不提升。', 'info');
    setMetrics('0', '-', '定义形式');

    viz(`<div style="padding:18px">
        <div style="display:flex;gap:14px">
            <div id="fn2-decl" style="flex:1;border:1px solid var(--green);border-radius:8px;padding:12px;transition:all .3s">
                <div style="color:var(--green);font-size:13px;margin-bottom:8px">函数声明 calcAge1</div>
                <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim)">function calcAge1(){}</div>
                <div id="fn2-decl-r" style="margin-top:8px;font-size:13px">提升状态：?</div>
            </div>
            <div id="fn2-expr" style="flex:1;border:1px solid var(--yellow);border-radius:8px;padding:12px;transition:all .3s">
                <div style="color:var(--yellow);font-size:13px;margin-bottom:8px">函数表达式 calcAge2</div>
                <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim)">const calcAge2 = function(){}</div>
                <div id="fn2-expr-r" style="margin-top:8px;font-size:13px">提升状态：?</div>
            </div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① 函数声明被提升：第 2 行可在第 4 行定义之前就调用。', 'info');
        codeHL([2, 4]);
        if ($('fn2-decl-r')) { $('fn2-decl-r').textContent = '✓ 可先用后定义'; $('fn2-decl-r').style.color = 'var(--green)'; }
        if ($('fn2-decl')) $('fn2-decl').style.background = 'rgba(34,197,94,.12)';
    }, spd(700));
    State.setTimeout(() => {
        explain('② 函数表达式：把匿名函数存进变量 calcAge2。', 'info');
        codeHL([9, 10, 11]); setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ 表达式不提升：定义前调用会报 Cannot access before initialization。', 'warn');
        codeHL(16);
        if ($('fn2-expr-r')) { $('fn2-expr-r').textContent = '✗ 不能先用后定义'; $('fn2-expr-r').style.color = 'var(--pink)'; }
        if ($('fn2-expr')) $('fn2-expr').style.background = 'rgba(236,72,153,.12)';
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 两者都正常调用得到 46；函数本质是值，所以才能存进变量。', 'info');
        codeHL([12, 13, 17]); setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 选哪种多是偏好：表达式逼你先定义后调用，结构更清晰。', 'success');
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M2-03 箭头函数 ====================
Simulators.arrowFunctions = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 箭头函数 =====', 'info');
    explain('箭头函数是函数表达式的简洁写法，单表达式可隐式返回。', 'info');
    setMetrics('0', '-', '箭头函数');

    viz(`<div style="padding:18px">
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">单参数 + 单行：省略括号/花括号/return</div>
        <div id="fn2-one" style="padding:10px;background:rgba(0,229,255,.1);border-radius:6px;font-family:var(--mono);font-size:13px;margin-bottom:14px">birthYear => 2037 - birthYear</div>
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">多参数 + 多行：需括号、花括号与显式 return</div>
        <div id="fn2-multi" style="padding:10px;background:rgba(234,179,8,.1);border-radius:6px;font-family:var(--mono);font-size:12px;min-height:20px">(birthYear, firstName) => { ... return ... }</div>
        <div id="fn2-out" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① 最简形式：一个参数、一行返回，自动隐式返回结果。', 'info');
        codeHL(3);
        if ($('fn2-one')) $('fn2-one').style.background = 'rgba(0,229,255,.2)';
    }, spd(700));
    State.setTimeout(() => {
        explain('② calcAge3(1991) 自动返回 2037-1991 = 46，无需写 return。', 'info');
        codeHL(4);
        if ($('fn2-out')) { $('fn2-out').textContent = 'calcAge3(1991) → 46'; $('fn2-out').style.color = 'var(--green)'; }
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ 多行函数体需要花括号，且必须显式写 return。', 'info');
        codeHL([7, 8, 9, 10, 11]);
        if ($('fn2-multi')) $('fn2-multi').style.background = 'rgba(234,179,8,.2)';
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 多参数要用括号包裹，可返回模板字面量字符串。', 'info');
        codeHL([12, 13]);
        if ($('fn2-out')) $('fn2-out').textContent = 'Jonas retires in 19 years';
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 箭头函数适合简短回调；它没有自己的 this（后续详解）。', 'success');
        codeHL(14);
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M2-04 函数调用其他函数 ====================
Simulators.functionsCallingFunctions = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 函数调用其他函数 =====', 'info');
    explain('一个函数内部调用另一个函数，数据在函数间流动，组合出复杂逻辑。', 'info');
    setMetrics('0', '-', '函数组合');

    viz(`<div style="padding:14px">
        ${callStack('fn2')}
        <div id="fn2-flow" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center;min-height:20px">数据流动：fruitProcessor(2,3)</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 调用 fruitProcessor(2, 3)，主函数帧入栈。', 'info');
        codeHL([8, 16]); stackPush('fn2', 'fruitProcessor(2,3)', 'var(--blue)');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 内部调用 cutFruitPieces(apples=2)，子函数帧入栈。', 'info');
        codeHL([9, 3]); stackPush('fn2', 'cutFruitPieces(2)', 'var(--green)');
        if ($('fn2-flow')) $('fn2-flow').textContent = 'cutFruitPieces(2) → 2 * 4 = 8';
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ 子函数返回 8，弹栈；再对 oranges=3 调用一次得 12。', 'info');
        codeHL([4, 10]); stackPop('fn2');
        if ($('fn2-flow')) $('fn2-flow').textContent = 'applePieces=8, orangePieces=12';
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 主函数用两个结果拼出 juice 字符串并返回，主帧弹栈。', 'info');
        codeHL([11, 12]); stackPop('fn2');
        if ($('fn2-flow')) { $('fn2-flow').textContent = '8 pieces of apple / 12 pieces of orange'; $('fn2-flow').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 切法改了只需改 cutFruitPieces 一处，正是 DRY 的价值。', 'success');
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M2-05 默认参数 ====================
Simulators.defaultParameters = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 默认参数 =====', 'info');
    explain('形参可设默认值，未传或传 undefined 时生效，还可引用前面的参数。', 'info');
    setMetrics('0', '-', '默认参数');

    viz(`<div style="padding:18px">
        ${memCells('fn2', [
            { name: 'flightNum', value: '?' },
            { name: 'numPassengers', value: '1', kind: '默认' },
            { name: 'price', value: '199*n', kind: '默认' }
        ])}
        <div id="fn2-call" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center;min-height:20px">createBooking(...)</div>
    </div>`);

    State.setTimeout(() => {
        explain('① createBooking(\'LH123\')：只传航班号，其余用默认值。', 'info');
        codeHL([4, 5, 6]);
        memValue('fn2', 0, "'LH123'"); memState('fn2', 0, 'change');
        if ($('fn2-call')) $('fn2-call').textContent = '{ LH123, 1, 199 }';
    }, spd(700));
    State.setTimeout(() => {
        explain('② 默认值可引用前面的参数：price = 199 * numPassengers。', 'info');
        codeHL(6); memState('fn2', 1, 'current'); memState('fn2', 2, 'current');
        if ($('fn2-call')) $('fn2-call').textContent = "createBooking('LH123', 5) → price 995";
        memValue('fn2', 1, '5'); memValue('fn2', 2, '995');
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ 传入实参可覆盖默认值：createBooking(\'LH123\', 2, 800)。', 'info');
        codeHL([15, 16]); memValue('fn2', 1, '2'); memValue('fn2', 2, '800');
        memState('fn2', 1, 'change'); memState('fn2', 2, 'change');
        if ($('fn2-call')) $('fn2-call').textContent = '{ LH123, 2, 800 }';
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 想跳过某参数用默认值，传 undefined 占位（等于不传）。', 'warn');
        codeHL(18); memValue('fn2', 1, '1'); memState('fn2', 1, 'key');
        if ($('fn2-call')) $('fn2-call').textContent = "createBooking('LH123', undefined, 1000)";
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ ES6 默认参数比老式 || 短路写法更直观、可读。', 'success');
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M2-06 值传递 vs 引用传递 ====================
Simulators.valueVsReference = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 值传递 vs 引用传递 =====', 'info');
    explain('原始值传入的是拷贝；对象传入的是引用，函数内修改会影响原对象。', 'info');
    setMetrics('0', '-', '传参');

    viz(`<div style="padding:18px">
        ${memCells('fn2', [
            { name: 'flight', value: "'LH234'", kind: '原始值' },
            { name: 'jonas', value: '{name,…}', kind: '对象引用' }
        ])}
        <div id="fn2-fn" style="margin:14px auto;width:80%;padding:10px;border:2px dashed var(--purple);border-radius:8px;text-align:center;font-size:12px;color:var(--purple)">checkIn(flightNum, passenger)</div>
        <div id="fn2-res" style="padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;min-height:18px"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① flight 是字符串（原始值），jonas 是对象（引用类型）。', 'info');
        codeHL([2, 3, 4, 5]);
        memState('fn2', 0, 'current'); memState('fn2', 1, 'current');
    }, spd(700));
    State.setTimeout(() => {
        explain('② checkIn 内改 flightNum：改的只是副本，外部 flight 不变。', 'info');
        codeHL([8, 9]); memState('fn2', 0, 'done');
        if ($('fn2-res')) $('fn2-res').textContent = "flight 仍是 'LH234'（按值拷贝）";
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ 改 passenger.name：操作的是同一个堆对象，jonas 被改。', 'warn');
        codeHL(10); memValue('fn2', 1, '{Mr.…}'); memState('fn2', 1, 'change');
        if ($('fn2-res')) { $('fn2-res').textContent = "jonas.name → 'Mr. Jonas …'（同一对象）"; $('fn2-res').style.color = 'var(--pink)'; }
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 调用后打印：flight 未变、jonas 已变，印证两种行为差异。', 'info');
        codeHL([13, 14, 15]); setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ JS 只有按值传递：对象传的"值"是指向堆的引用地址。', 'success');
        codeHL(16);
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M2-07 一等函数与高阶函数 ====================
Simulators.firstClassHof = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 一等函数与高阶函数 =====', 'info');
    explain('函数是值：可存变量、作属性、当参数传、被返回；接收/返回函数者称高阶函数。', 'info');
    setMetrics('0', '-', '高阶函数');

    viz(`<div style="padding:18px">
        ${memCells('fn2', [
            { name: 'add', value: 'ƒ (a,b)', kind: '值' },
            { name: 'counter.inc', value: 'ƒ ()', kind: '方法' }
        ])}
        <div style="margin-top:14px;display:flex;gap:12px">
            <div id="fn2-hof1" style="flex:1;border:1px solid var(--blue);border-radius:8px;padding:10px;font-size:12px;transition:all .3s">高阶函数①：<br>接收函数作参数（回调）</div>
            <div id="fn2-hof2" style="flex:1;border:1px solid var(--purple);border-radius:8px;padding:10px;font-size:12px;transition:all .3s">高阶函数②：<br>返回一个新函数</div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① 函数是值，可存进变量：const add = (a,b) => a+b。', 'info');
        codeHL(2); memState('fn2', 0, 'current');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 函数也能作为对象属性（方法）：counter.inc。', 'info');
        codeHL([3, 4, 5, 6]); memState('fn2', 1, 'current'); setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ 高阶函数①：把函数当参数传入（如 addEventListener 收回调）。', 'info');
        codeHL([9, 10, 11]);
        if ($('fn2-hof1')) $('fn2-hof1').style.background = 'rgba(0,229,255,.15)';
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 高阶函数②：从函数里返回一个新函数。', 'info');
        codeHL([14, 15, 16, 17]);
        if ($('fn2-hof2')) $('fn2-hof2').style.background = 'rgba(168,85,247,.15)';
        memState('fn2', 0, 'done');
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ typeof add 是 "function"——函数其实是一种可调用的对象。', 'success');
        codeHL([18, 19]);
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M2-08 接收回调的函数 ====================
Simulators.functionsAcceptingCallbacks = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 接收回调的函数 =====', 'info');
    explain('把函数作参数传入，由高阶函数在合适时机调用，实现抽象与解耦。', 'info');
    setMetrics('0', '-', '回调');

    viz(`<div style="padding:14px">
        ${callStack('fn2')}
        <div style="margin-top:12px;display:flex;gap:10px">
            <div id="fn2-hi" style="flex:1;border:1px solid var(--blue);border-radius:8px;padding:8px;text-align:center;font-size:11px">transformer<br>(高阶函数)</div>
            <div id="fn2-cb" style="flex:1;border:1px solid var(--green);border-radius:8px;padding:8px;text-align:center;font-size:11px">upperFirstWord<br>(回调 fn)</div>
        </div>
        <div id="fn2-out" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center;min-height:18px"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① transformer(str, fn) 第二参数 fn 是回调——它是高阶函数。', 'info');
        codeHL([13, 14]); stackPush('fn2', 'transformer(str, fn)', 'var(--blue)');
        if ($('fn2-hi')) $('fn2-hi').style.background = 'rgba(0,229,255,.15)';
    }, spd(700));
    State.setTimeout(() => {
        explain('② 调用时只传入函数本身（upperFirstWord），不加括号、不立即执行。', 'info');
        codeHL(18);
        if ($('fn2-out')) $('fn2-out').textContent = "transformer('JavaScript is the best!', upperFirstWord)";
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ 由 transformer 在内部调用 fn(str)，回调帧入栈执行。', 'info');
        codeHL([4, 5, 6, 7]); stackPush('fn2', 'upperFirstWord(str)', 'var(--green)');
        if ($('fn2-cb')) $('fn2-cb').style.background = 'rgba(34,197,94,.15)';
        if ($('fn2-out')) { $('fn2-out').textContent = "Transformed: JavaScript is the best!"; $('fn2-out').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 回调执行完弹栈；fn.name 还能读到回调函数名。', 'info');
        codeHL(15); stackPop('fn2');
        if ($('fn2-out')) $('fn2-out').textContent = 'Transformed by: upperFirstWord';
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 回调让 transformer 不关心"怎么转换"，这就是抽象（abstraction）。', 'success');
        codeHL(19);
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M2-09 返回函数的函数 ====================
Simulators.functionsReturningFunctions = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 返回函数的函数 =====', 'info');
    explain('函数返回另一个函数，形成函数工厂；内层函数记住外层变量，是闭包的基础。', 'info');
    setMetrics('0', '-', '函数工厂');

    viz(`<div style="padding:14px">
        ${scopeChain('fn2', [
            { name: "greet('Hey') 外层作用域", vars: ['greeting = "Hey"'] },
            { name: 'return 的内层函数', vars: ['name', '↑ 记住 greeting'] }
        ])}
        <div id="fn2-out" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center;min-height:18px"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① greet(greeting) 不直接干活，而是 return 一个新函数。', 'info');
        codeHL([2, 3, 4, 5, 6]); scopeState('fn2', 0, 'current');
    }, spd(700));
    State.setTimeout(() => {
        explain('② greet(\'Hey\') 返回的函数存进 greeterHey，它就是一个函数。', 'info');
        codeHL(10); scopeState('fn2', 1, 'current'); setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ greeterHey(\'Jonas\') 调用内层函数，仍记得外层的 greeting。', 'info');
        codeHL([11, 12]);
        if ($('fn2-out')) { $('fn2-out').textContent = 'Hey Jonas'; $('fn2-out').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 也可一步到位 greet(\'Hello\')(\'Jonas\') 连续两次调用。', 'info');
        codeHL(15);
        if ($('fn2-out')) $('fn2-out').textContent = 'Hello Jonas';
        scopeState('fn2', 1, 'done');
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 全箭头写法 greeting => name => …，是函数式编程的常用模式。', 'success');
        codeHL([18, 19]);
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M2-10 call 与 apply 方法 ====================
Simulators.callApply = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== call 与 apply 方法 =====', 'info');
    explain('手动设置函数调用时的 this：call 逐个传参，apply 传数组。', 'info');
    setMetrics('0', '-', 'this 绑定');

    viz(`<div style="padding:18px">
        <div style="display:flex;gap:12px;justify-content:center">
            <div id="fn2-lh" style="flex:1;border:1px solid var(--blue);border-radius:8px;padding:10px;text-align:center;font-size:12px">lufthansa<br><span style="color:var(--text-dim);font-size:11px">LH</span></div>
            <div id="fn2-ew" style="flex:1;border:1px solid var(--green);border-radius:8px;padding:10px;text-align:center;font-size:12px">eurowings<br><span style="color:var(--text-dim);font-size:11px">EW</span></div>
        </div>
        <div id="fn2-this" style="margin-top:14px;padding:10px;background:rgba(168,85,247,.12);border:1px solid var(--purple);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">this → ?</div>
        <div id="fn2-out" style="margin-top:10px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;min-height:18px"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① lufthansa.book(...) 作为方法调用，this 指向 lufthansa。', 'info');
        codeHL([6, 7, 11]);
        if ($('fn2-lh')) $('fn2-lh').style.background = 'rgba(0,229,255,.18)';
        if ($('fn2-this')) $('fn2-this').textContent = 'this → lufthansa';
    }, spd(700));
    State.setTimeout(() => {
        explain('② const book = lufthansa.book 取出方法成普通函数，this 丢失。', 'warn');
        codeHL(14);
        if ($('fn2-lh')) $('fn2-lh').style.background = 'transparent';
        if ($('fn2-this')) { $('fn2-this').textContent = 'this → undefined（严格模式）'; $('fn2-this').style.color = 'var(--pink)'; }
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ book.call(eurowings, 23, …)：第一个参数把 this 设为 eurowings。', 'info');
        codeHL(17);
        if ($('fn2-ew')) $('fn2-ew').style.background = 'rgba(34,197,94,.18)';
        if ($('fn2-this')) { $('fn2-this').textContent = 'this → eurowings'; $('fn2-this').style.color = 'var(--purple)'; }
        if ($('fn2-out')) { $('fn2-out').textContent = 'Sarah booked on Eurowings EW23'; $('fn2-out').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ apply 把参数装数组传入；现代多用 call + 展开运算符代替。', 'info');
        codeHL([19, 20, 21]);
        if ($('fn2-out')) $('fn2-out').textContent = 'book.apply(ew, [583, "George"]) ≡ call(ew, ...arr)';
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ call/apply 都立即调用函数，只是传参形式不同。', 'success');
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M2-11 bind 方法 ====================
Simulators.bindMethod = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== bind 方法 =====', 'info');
    explain('bind 返回一个 this 被永久绑定的新函数，可预设部分参数（偏函数）。', 'info');
    setMetrics('0', '-', 'bind');

    viz(`<div style="padding:18px">
        ${memCells('fn2', [
            { name: 'book', value: 'ƒ', kind: '原方法' },
            { name: 'bookEW', value: '?', kind: 'bind 后' },
            { name: 'bookEW23', value: '?', kind: '偏函数' }
        ])}
        <div id="fn2-this" style="margin-top:14px;padding:10px;background:rgba(168,85,247,.12);border:1px solid var(--purple);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">绑定的 this / 预设参数</div>
        <div id="fn2-out" style="margin-top:10px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;min-height:18px"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① bind 不立即调用，而是返回新函数：this 固定为 eurowings。', 'info');
        codeHL(11); memValue('fn2', 1, 'ƒ(this=EW)'); memState('fn2', 1, 'change');
        if ($('fn2-this')) $('fn2-this').textContent = 'bookEW: this 永久 = eurowings';
    }, spd(700));
    State.setTimeout(() => {
        explain('② bookEW(23, name) 像普通函数调用，this 已就位。', 'info');
        codeHL(12);
        if ($('fn2-out')) { $('fn2-out').textContent = 'Steven booked on Eurowings EW23'; $('fn2-out').style.color = 'var(--green)'; }
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ 偏函数：bind 时多传 23，预设航班号，只剩姓名要传。', 'info');
        codeHL([15, 16]); memValue('fn2', 2, 'ƒ(EW,23)'); memState('fn2', 2, 'change');
        if ($('fn2-this')) { $('fn2-this').textContent = 'bookEW23: this=EW, flightNum=23 已预设'; $('fn2-this').style.color = 'var(--purple)'; }
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 不关心 this 时用 null 占位，只为预设参数（如预设税率）。', 'info');
        codeHL([19, 20, 21]);
        if ($('fn2-out')) $('fn2-out').textContent = 'addVAT = addTax.bind(null, 0.23) → addVAT(100)=123';
        memState('fn2', 0, 'done');
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ bind 常用于事件处理器固定 this，及偏函数应用。', 'success');
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M2-12 立即调用函数表达式 IIFE ====================
Simulators.iife = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 立即调用函数表达式 IIFE =====', 'info');
    explain('定义后立刻执行一次的函数，用于创建私有作用域、隔离变量。', 'info');
    setMetrics('0', '-', 'IIFE');

    viz(`<div style="padding:14px">
        ${scopeChain('fn2', [
            { name: '全局作用域', vars: ['notPrivate'] },
            { name: 'IIFE 私有作用域', vars: ['isPrivate = 23', '🔒 外部不可见'] }
        ])}
        <div id="fn2-out" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center;min-height:18px"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① 用括号把函数包成表达式：(function(){ … })。', 'info');
        codeHL([3, 4, 5]); scopeState('fn2', 1, 'current');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 紧跟 () 立即调用，执行一次后不再保留引用。', 'info');
        codeHL(6);
        if ($('fn2-out')) { $('fn2-out').textContent = "'This will never run again'"; $('fn2-out').style.color = 'var(--green)'; }
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ 内部 isPrivate 被封装在函数作用域，外部访问会报错。', 'warn');
        codeHL(12); scopeState('fn2', 1, 'key');
        if ($('fn2-out')) { $('fn2-out').textContent = 'console.log(isPrivate) → ReferenceError'; $('fn2-out').style.color = 'var(--pink)'; }
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 现代 JS：只为私有作用域用 { let/const } 块即可；var 会泄漏。', 'info');
        codeHL([15, 16, 17, 18]); scopeState('fn2', 0, 'current');
        if ($('fn2-out')) { $('fn2-out').textContent = 'notPrivate = 46（var 泄漏到外部）'; $('fn2-out').style.color = 'var(--yellow)'; }
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 若只需"执行一次"，IIFE 仍是现代 JS 的可选方案。', 'success');
        codeHL(19);
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M2-13 闭包 ====================
Simulators.closures = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 闭包 =====', 'info');
    explain('函数记住其"出生地"的变量环境，即使外层函数已返回仍能访问其变量。', 'info');
    setMetrics('0', '-', '闭包');

    viz(`<div style="padding:12px">
        ${callStack('fn2')}
        ${scopeChain('fn2c', [
            { name: 'secureBooking 变量环境（背包）', vars: ['passengerCount = 0'] }
        ])}
        <div id="fn2-out" style="margin-top:10px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center;min-height:18px"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① 调用 secureBooking()：入栈，局部变量 passengerCount = 0。', 'info');
        codeHL([2, 3]); stackPush('fn2', 'secureBooking()', 'var(--blue)');
        scopeState('fn2c', 0, 'current');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 它返回内层函数（闭包捕获 passengerCount），存进 booker。', 'info');
        codeHL([6, 7, 8, 9, 13]); stackPush('fn2', 'return 内层函数', 'var(--green)');
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ secureBooking 执行完出栈，但变量环境被闭包保留在堆中。', 'info');
        codeHL(13); stackPop('fn2'); stackPop('fn2');
        scopeState('fn2c', 0, 'key');
        if ($('fn2-out')) $('fn2-out').textContent = '执行上下文已出栈，passengerCount 仍存活';
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ booker() 多次调用，仍能读写闭包里的 passengerCount。', 'info');
        codeHL([15, 16, 17]);
        if ($('fn2-out')) { $('fn2-out').textContent = '1 → 2 → 3 passengers'; $('fn2-out').style.color = 'var(--green)'; }
        scopeState('fn2c', 0, 'done');
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 闭包像背包：函数永远背着出生地的变量，可用 console.dir 查看。', 'success');
        codeHL(20);
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M2-14 更多闭包示例 ====================
Simulators.moreClosures = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 更多闭包示例 =====', 'info');
    explain('重新赋值函数、定时器回调等场景同样会产生闭包——无需返回函数。', 'info');
    setMetrics('0', '-', '闭包场景');

    viz(`<div style="padding:12px">
        ${scopeChain('fn2', [
            { name: 'g() 的变量环境', vars: ['a = 23'] },
            { name: 'f 闭包（被 g 重新赋值）', vars: ['↑ 记住 a'] }
        ])}
        <div style="margin-top:10px">
            ${callStack('fn2t')}
        </div>
        <div id="fn2-out" style="margin-top:10px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center;min-height:18px"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① 示例1：g() 内把 f 重新赋值为捕获 a 的函数。', 'info');
        codeHL([2, 3, 4, 5]); scopeState('fn2', 0, 'current');
    }, spd(700));
    State.setTimeout(() => {
        explain('② g 已返回，但 f() 仍打印 46——闭包记住了 a=23。', 'info');
        codeHL([6, 7]); scopeState('fn2', 1, 'done');
        if ($('fn2-out')) { $('fn2-out').textContent = 'f() → 46（a * 2，g 已结束）'; $('fn2-out').style.color = 'var(--green)'; }
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ 示例2：boardPassengers 用 setTimeout 注册一个回调。', 'info');
        codeHL([11, 12, 13]); stackPush('fn2t', 'boardPassengers(180,3)', 'var(--blue)');
        if ($('fn2-out')) { $('fn2-out').textContent = 'Will start boarding in 3 seconds'; $('fn2-out').style.color = 'var(--text)'; }
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 父函数早已返回，3 秒后回调执行仍记得 n 与 perGroup（闭包）。', 'info');
        codeHL([14, 15, 16, 17]); stackPop('fn2t');
        if ($('fn2-out')) { $('fn2-out').textContent = 'boarding all 180 / 3 groups, 60 each'; $('fn2-out').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 闭包优先级高于作用域链，是 JS 中无处不在的机制。', 'success');
        codeHL(20);
        State.setRunning(mod, false);
    }, spd(5100));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
