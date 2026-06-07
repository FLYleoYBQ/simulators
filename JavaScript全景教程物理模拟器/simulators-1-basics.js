/**
 * 模块一 · 语言基础与语法 —— 主面板模拟器
 *
 * 对应章节：第 02 章（语言基础）+ 第 03 章（严格模式）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染动画。
 *
 * 契约：State.setTimeout 串联 ≥3 步、explain ≥4 条、每步 codeHL 点亮对应代码行、
 *       收尾 State.setRunning('basics', false)，DOM 访问前防御，专属 id 用 b1- 前缀。
 *
 * 公共助手 spd/viz/setMetrics/memCells/memState/codeHL 等定义在 simulators-common.js。
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M1-01 第一段 JS 与脚本引入 ====================
Simulators.firstScriptLink = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 第一段 JS 与脚本引入 =====', 'info');
    explain('浏览器解析 HTML，遇到 <script> 就加载并执行其中的 JS。', 'info');
    setMetrics('0', '-', '脚本引入');

    viz(`
        <div style="padding:16px;display:flex;flex-direction:column;gap:12px">
            <div id="b1-html" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .25s">
                &lt;body&gt; ... &lt;/body&gt;
            </div>
            <div id="b1-script" style="border:1px solid var(--blue);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;color:var(--blue);transition:all .25s">
                &lt;script src="script.js"&gt;
            </div>
            <div id="b1-console" style="background:#000;border-radius:8px;padding:12px;min-height:48px;font-family:var(--mono);font-size:13px;color:var(--green)">控制台输出：</div>
        </div>`);

    State.setTimeout(() => {
        explain('① 浏览器自上而下解析 HTML 文档。', 'info');
        codeHL(1);
        if ($('b1-html')) $('b1-html').style.background = 'rgba(0,229,255,.12)';
    }, spd(500));
    State.setTimeout(() => {
        explain('② 遇到 <script>，下载并执行其中的 JS 代码。', 'info');
        codeHL([6, 7]);
        if ($('b1-script')) $('b1-script').style.background = 'rgba(168,85,247,.15)';
    }, spd(1500));
    State.setTimeout(() => {
        explain('③ 内联脚本里 console.log 把结果打印到控制台。', 'info');
        codeHL([2, 4]);
        if ($('b1-console')) $('b1-console').innerHTML = '控制台输出：<br>61<br>JavaScript is FUN!';
        setMetrics('1', '2', '脚本引入');
    }, spd(2600));
    State.setTimeout(() => {
        explain('✓ 推荐用 src 外链脚本，放在 </body> 前以保证 DOM 已就绪。', 'success');
        State.setRunning(mod, false);
    }, spd(3700));
};

// ==================== M1-02 值与变量 ====================
Simulators.valuesVariables = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 值与变量 =====', 'info');
    explain('变量是命名的盒子，= 把右侧的值绑定到左侧的名字。', 'info');
    setMetrics('0', '-', '变量');

    viz(`<div style="padding:20px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:14px">内存中的变量盒子</div>
        ${memCells('b1', [{ name: 'firstName', value: '?' }, { name: 'myFirstJob', value: '?' }, { name: 'PI', value: '?' }])}
    </div>`);

    State.setTimeout(() => {
        explain('① let firstName = \'Jonas\'：把字符串值放进 firstName 盒子。', 'info');
        codeHL(2); memValue('b1', 0, "'Jonas'"); memState('b1', 0, 'change');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 同一变量可反复读取复用其中的值。', 'info');
        codeHL([3, 6]); memState('b1', 0, 'current'); setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ myFirstJob 用 camelCase 命名，存放职业字符串。', 'info');
        codeHL(9); memValue('b1', 1, "'Programmer'"); memState('b1', 1, 'change'); setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 常量惯例用大写命名，如 PI。', 'info');
        codeHL(11); memValue('b1', 2, '3.1415'); memState('b1', 2, 'done'); setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 变量让我们保存并复用数据，是程序的基本积木。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M1-03 数据类型 ====================
Simulators.dataTypes = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 数据类型 =====', 'info');
    explain('JS 有 7 种原始类型与对象；typeof 可查看类型。', 'info');
    setMetrics('0', '-', '类型');

    viz(`<div style="padding:18px">
        ${memCells('b1', [
            { name: 'age', value: '23', kind: 'Number' },
            { name: 'firstName', value: "'Jonas'", kind: 'String' },
            { name: 'fullAge', value: 'true', kind: 'Boolean' },
            { name: 'year', value: undefined, kind: 'Undefined' },
            { name: 'children', value: 'null', kind: 'Null' }
        ])}
        <div id="b1-typeof" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">typeof ?</div>
    </div>`);

    const types = [
        { i: 0, line: 2, t: "typeof age → 'number'" },
        { i: 1, line: 3, t: "typeof firstName → 'string'" },
        { i: 2, line: 4, t: "typeof fullAge → 'boolean'" },
        { i: 3, line: 5, t: "typeof year → 'undefined'" }
    ];
    types.forEach((step, k) => {
        State.setTimeout(() => {
            explain(`检查 ${step.t}`, 'info');
            codeHL(step.line);
            for (let j = 0; j < 5; j++) memState('b1', j, j === step.i ? 'current' : 'default');
            if ($('b1-typeof')) $('b1-typeof').textContent = step.t;
            setMetrics(String(k + 1));
        }, spd(600 + k * 1000));
    });
    State.setTimeout(() => {
        explain('⚠️ typeof null 返回 "object" 是 JS 的历史遗留 bug。', 'warn');
        codeHL(12); memState('b1', 4, 'key');
    }, spd(4600));
    State.setTimeout(() => {
        explain('✓ 原始类型的值直接存于变量；理解类型是写对代码的前提。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M1-04 let / const / var ====================
Simulators.letConstVar = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== let / const / var =====', 'info');
    explain('let 可变块级、const 不可重新赋值、var 老式函数级。', 'info');
    setMetrics('0', '-', '声明');

    viz(`<div style="padding:18px">
        ${memCells('b1', [
            { name: 'age', value: '30', kind: 'let' },
            { name: 'birthYear', value: '1991', kind: 'const' },
            { name: 'job', value: "'programmer'", kind: 'var' }
        ])}
        <div id="b1-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">观察三种声明的可变性</div>
    </div>`);

    State.setTimeout(() => {
        explain('① let age = 30：可变变量，块级作用域。', 'info');
        codeHL(2); memState('b1', 0, 'current');
    }, spd(600));
    State.setTimeout(() => {
        explain('② age = 31：let 允许重新赋值（mutate）。', 'info');
        codeHL(3); memValue('b1', 0, '31'); memState('b1', 0, 'change'); setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ const birthYear 不能重新赋值，否则 TypeError。', 'warn');
        codeHL([6, 7]); memState('b1', 1, 'key');
        if ($('b1-msg')) $('b1-msg').textContent = 'const 重新赋值 → ❌ TypeError';
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ var 是老式声明，函数级作用域，尽量改用 let/const。', 'info');
        codeHL([11, 12]); memValue('b1', 2, "'teacher'"); memState('b1', 2, 'done'); setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 默认用 const，需要改变时用 let，避免使用 var。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M1-05 基本运算符 ====================
Simulators.basicOperators = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 基本运算符 =====', 'info');
    explain('算术、赋值、比较运算符对值运算并产生新值。', 'info');
    setMetrics('0', '-', '运算');

    viz(`<div style="padding:20px">
        ${arrayCells('b1op', ['46', '19', '92', '8', '?'], { showIndex: false })}
        <div id="b1-expr" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:13px;text-align:center">运算表达式</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 算术：2037 - 1991 = 46（ageJonas）。', 'info');
        codeHL([2, 3]); cellState('b1op', 0, 'current');
        if ($('b1-expr')) $('b1-expr').textContent = 'ageJonas = now - 1991 = 46';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 字符串用 + 拼接：firstName + lastName。', 'info');
        codeHL([7, 8, 9]); cellState('b1op', 2, 'change');
        if ($('b1-expr')) $('b1-expr').textContent = "'Jonas' + ' ' + 'Schmedtmann'";
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 赋值运算符：x += 10、x++ 在原值上更新。', 'info');
        codeHL([12, 13, 14]); cellState('b1op', 3, 'compare');
        if ($('b1-expr')) $('b1-expr').textContent = 'x = 15 → += 10 → 25 → ++ → 26';
        setMetrics('1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 比较运算符产生布尔值：ageJonas > ageSarah。', 'info');
        codeHL(17); cellState('b1op', 4, 'done'); cellValue('b1op', 4, 'true');
        setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 运算符是处理数据的核心工具。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M1-06 运算符优先级 ====================
Simulators.operatorPrecedence = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 运算符优先级 =====', 'info');
    explain('优先级与结合性决定表达式的求值顺序。', 'info');
    setMetrics('0', '-', '优先级');

    viz(`<div style="padding:20px">
        <div id="b1-expr" style="padding:14px;background:rgba(0,0,0,.3);border-radius:8px;font-family:var(--mono);font-size:15px;text-align:center;margin-bottom:14px">x = y = 25 - 10 - 5</div>
        ${memCells('b1', [{ name: 'x', value: '?' }, { name: 'y', value: '?' }])}
    </div>`);

    State.setTimeout(() => {
        explain('① 减法优先于赋值，且从左向右：25 - 10 = 15。', 'info');
        codeHL(10);
        if ($('b1-expr')) $('b1-expr').textContent = 'x = y = 15 - 5';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 继续：15 - 5 = 10。', 'info');
        codeHL(10);
        if ($('b1-expr')) $('b1-expr').textContent = 'x = y = 10';
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 赋值从右向左结合：先 y = 10。', 'info');
        codeHL(10); memValue('b1', 1, '10'); memState('b1', 1, 'change'); setMetrics('1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 再把 y 的值赋给 x：x = 10。', 'info');
        codeHL(11); memValue('b1', 0, '10'); memState('b1', 0, 'change'); setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 用括号可显式控制优先级，如 (a + b) / 2。', 'success');
        codeHL(14);
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M1-07 字符串与模板字面量 ====================
Simulators.stringsTemplate = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 字符串与模板字面量 =====', 'info');
    explain('反引号 + ${} 内嵌表达式，告别繁琐的 + 拼接。', 'info');
    setMetrics('0', '-', '模板字面量');

    viz(`<div style="padding:18px">
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">老式拼接：</div>
        <div id="b1-old" style="padding:10px;background:rgba(236,72,153,.1);border-radius:6px;font-family:var(--mono);font-size:12px;margin-bottom:14px">"I'm " + firstName + ...</div>
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">模板字面量：</div>
        <div id="b1-tpl" style="padding:10px;background:rgba(0,229,255,.1);border-radius:6px;font-family:var(--mono);font-size:13px;min-height:40px"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① 老式：用大量 + 和引号拼接，容易出错。', 'warn');
        codeHL(7);
    }, spd(600));
    State.setTimeout(() => {
        explain('② 模板字面量用反引号包裹整段文本。', 'info');
        codeHL(10);
        if ($('b1-tpl')) $('b1-tpl').textContent = "`I'm ${...} year old ${...}!`";
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ ${firstName}、${year - birthYear} 内嵌变量与表达式。', 'info');
        codeHL(10);
        if ($('b1-tpl')) { $('b1-tpl').textContent = "I'm Jonas, a 46 year old teacher!"; $('b1-tpl').style.color = 'var(--green)'; }
        setMetrics('1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 模板字面量天然支持多行字符串。', 'info');
        codeHL([13, 14, 15]); setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 现代 JS 优先用模板字面量构造动态文本。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M1-08 if / else 决策 ====================
Simulators.ifElse = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== if / else 决策 =====', 'info');
    explain('根据布尔条件选择执行不同的代码分支。', 'info');
    setMetrics('0', '-', '控制流');

    viz(`<div style="padding:18px;text-align:center">
        <div id="b1-cond" style="display:inline-block;padding:12px 20px;border:2px solid var(--yellow);border-radius:8px;font-family:var(--mono);font-size:14px;color:var(--yellow)">age >= 18 ?</div>
        <div style="display:flex;justify-content:center;gap:40px;margin-top:20px">
            <div id="b1-true" style="padding:12px;border:1px solid var(--border);border-radius:8px;opacity:.4;transition:all .3s">✓ 可以开车</div>
            <div id="b1-false" style="padding:12px;border:1px solid var(--border);border-radius:8px;opacity:.4;transition:all .3s">✗ 还太年轻</div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① 给定 age = 15，先求条件 age >= 18。', 'info');
        codeHL(1);
    }, spd(600));
    State.setTimeout(() => {
        explain('② 15 >= 18 为 false，跳过 if 分支。', 'info');
        codeHL(4);
        if ($('b1-cond')) { $('b1-cond').style.borderColor = 'var(--pink)'; $('b1-cond').style.color = 'var(--pink)'; $('b1-cond').textContent = '15 >= 18 → false'; }
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 条件为假，执行 else 分支。', 'info');
        codeHL([6, 7, 8]);
        if ($('b1-false')) { $('b1-false').style.opacity = '1'; $('b1-false').style.borderColor = 'var(--pink)'; }
        setMetrics('1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ else 里计算 yearsLeft 并提示等待年数。', 'info');
        codeHL(7); setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ if/else 是最基础的控制流，条件决定走哪条路。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M1-09 类型转换与强制转换 ====================
Simulators.typeConversion = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 类型转换与强制转换 =====', 'info');
    explain('显式 Number()/String() 转换 vs 运算时隐式 coercion。', 'info');
    setMetrics('0', '-', '类型转换');

    viz(`<div style="padding:18px">
        ${memCells('b1', [{ name: "'1991'", value: 'String', kind: '输入' }, { name: 'Number(...)', value: '?', kind: '转换' }])}
        <div id="b1-coerce" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① 显式转换：Number(\'1991\') → 数字 1991。', 'info');
        codeHL([2, 3]); memValue('b1', 1, '1991'); memState('b1', 1, 'change');
    }, spd(600));
    State.setTimeout(() => {
        explain('② Number(\'Jonas\') 无法转换，得到 NaN。', 'warn');
        codeHL(5); memValue('b1', 1, 'NaN'); memState('b1', 1, 'key');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 隐式强制：+ 把数字转成字符串拼接。', 'info');
        codeHL(9);
        if ($('b1-coerce')) $('b1-coerce').textContent = "'I am ' + 23 → 'I am 23'";
        setMetrics('1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ - * / 则把字符串转成数字：\'23\' - \'10\' = 13。', 'info');
        codeHL([10, 11]);
        if ($('b1-coerce')) $('b1-coerce').textContent = "'23' - '10' - 3 → 10";
        setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ + 倾向拼接，其余算术运算倾向转数字，注意区分。', 'success');
        codeHL(12);
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M1-10 真值与假值 ====================
Simulators.truthyFalsy = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 真值与假值 =====', 'info');
    explain('5 个假值：0、空串、undefined、null、NaN，其余皆真。', 'info');
    setMetrics('0', '-', '布尔转换');

    viz(`<div style="padding:18px">
        ${arrayCells('b1f', ['0', "''", 'undef', 'null', 'NaN', "'Jonas'", '{}'], { showIndex: false })}
        <div id="b1-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">Boolean(值) = ?</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 5 个假值转布尔都为 false（灰）。', 'info');
        codeHL([3, 4, 5]);
        for (let i = 0; i < 5; i++) cellState('b1f', i, 'idle');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 非空字符串、对象等都为真值（绿）。', 'info');
        codeHL([6, 7]);
        cellState('b1f', 5, 'done'); cellState('b1f', 6, 'done');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ if(money) 中 money=0 为假，走 else 分支。', 'info');
        codeHL([10, 11, 12, 13]); cellState('b1f', 0, 'key');
        if ($('b1-msg')) $('b1-msg').textContent = 'money = 0 → falsy → else 分支';
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ if(height) 中 height 为 undefined，同样为假。', 'info');
        codeHL([17, 18]); cellState('b1f', 2, 'key');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 隐式布尔转换常用于 if 条件，记牢 5 个假值即可。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M1-11 相等运算符 == vs === ====================
Simulators.equalityOperators = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 相等运算符 == vs === =====', 'info');
    explain('=== 不转换类型（安全）；== 会强制转换（易出 bug）。', 'info');
    setMetrics('0', '-', '相等');

    viz(`<div style="padding:18px">
        <div style="display:flex;gap:14px;justify-content:center">
            <div id="b1-strict" style="flex:1;border:1px solid var(--green);border-radius:8px;padding:14px;text-align:center">
                <div style="color:var(--green);font-size:13px;margin-bottom:8px">=== 严格相等</div>
                <div style="font-family:var(--mono);font-size:12px">18 === '18'</div>
                <div id="b1-sr" style="margin-top:8px;font-size:18px">?</div>
            </div>
            <div id="b1-loose" style="flex:1;border:1px solid var(--yellow);border-radius:8px;padding:14px;text-align:center">
                <div style="color:var(--yellow);font-size:13px;margin-bottom:8px">== 宽松相等</div>
                <div style="font-family:var(--mono);font-size:12px">18 == '18'</div>
                <div id="b1-lr" style="margin-top:8px;font-size:18px">?</div>
            </div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① age === 18 严格比较，类型与值都相同才为真。', 'info');
        codeHL(4);
        if ($('b1-sr')) { $('b1-sr').textContent = 'true'; $('b1-sr').style.color = 'var(--green)'; }
    }, spd(600));
    State.setTimeout(() => {
        explain('② 18 === \'18\' 类型不同（Number vs String）→ false。', 'info');
        codeHL(4);
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 18 == \'18\'：== 把 \'18\' 转成 18 再比 → true。', 'warn');
        codeHL([7, 8]);
        if ($('b1-lr')) { $('b1-lr').textContent = 'true'; $('b1-lr').style.color = 'var(--yellow)'; }
        setMetrics('1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 实战读取输入后用 === 比较，避免隐式转换的坑。', 'info');
        codeHL([11, 12, 13]); setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 始终优先用 === 与 !==，远离 == 带来的意外。', 'success');
        codeHL(19);
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M1-12 布尔逻辑 ====================
Simulators.booleanLogic = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 布尔逻辑 =====', 'info');
    explain('AND/OR/NOT 按真值表组合布尔值。', 'info');
    setMetrics('0', '-', '布尔逻辑');

    viz(`<div style="padding:18px">
        ${memCells('b1', [{ name: 'A 驾照', value: 'true' }, { name: 'B 视力', value: 'true' }, { name: 'C 疲劳', value: 'false' }])}
        <div id="b1-res" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:13px;text-align:center">逻辑运算结果</div>
    </div>`);

    State.setTimeout(() => {
        explain('① AND (&&)：A && B，两者都真才真。', 'info');
        codeHL(7); memState('b1', 0, 'current'); memState('b1', 1, 'current');
        if ($('b1-res')) $('b1-res').textContent = 'true && true → true';
    }, spd(600));
    State.setTimeout(() => {
        explain('② OR (||)：A || B，任一真即真。', 'info');
        codeHL(9); memState('b1', 1, 'change');
        if ($('b1-res')) $('b1-res').textContent = 'true || true → true';
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ NOT (!)：!A 把真值取反。', 'info');
        codeHL(11); memState('b1', 0, 'key');
        if ($('b1-res')) $('b1-res').textContent = '!true → false';
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 组合：A && B && !C → true（能开车）。', 'info');
        codeHL(13); memState('b1', 2, 'done');
        if ($('b1-res')) $('b1-res').textContent = 'true && true && !false → true';
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 布尔逻辑是条件判断的基础运算。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M1-13 逻辑运算符 ====================
Simulators.logicalOperators = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 逻辑运算符 =====', 'info');
    explain('用 &&、||、! 组合条件做决策。', 'info');
    setMetrics('0', '-', '逻辑运算');

    viz(`<div style="padding:18px;text-align:center">
        <div id="b1-cond" style="display:inline-block;padding:12px 18px;border:2px solid var(--yellow);border-radius:8px;font-family:var(--mono);font-size:13px;color:var(--yellow)">license && vision && !tired</div>
        <div id="b1-out" style="margin-top:18px;padding:12px;border:1px solid var(--border);border-radius:8px;opacity:.5;transition:all .3s">判断结果</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 三个布尔变量：license=true, vision=true, tired=false。', 'info');
        codeHL([1, 2, 3]);
    }, spd(600));
    State.setTimeout(() => {
        explain('② if 条件组合三者：&& 与 ! 联合判断。', 'info');
        codeHL(6);
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 结果为真，执行 if 分支：可以开车。', 'info');
        codeHL(7);
        if ($('b1-out')) { $('b1-out').style.opacity = '1'; $('b1-out').style.borderColor = 'var(--green)'; $('b1-out').textContent = 'Sarah is able to drive!'; }
        setMetrics('1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ && 与 || 还有短路特性，返回操作数本身。', 'info');
        codeHL([12, 13]); setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 逻辑运算符把多个条件合成一个决策。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M1-14 switch 语句 ====================
Simulators.switchStatement = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== switch 语句 =====', 'info');
    explain('用 === 把表达式与各 case 比较，break 防止穿透。', 'info');
    setMetrics('0', '-', '多分支');

    const days = ['monday', 'tuesday', 'wed/thu', 'default'];
    viz(`<div style="padding:18px">
        <div id="b1-day" style="text-align:center;font-family:var(--mono);font-size:14px;color:var(--blue);margin-bottom:14px">switch (day = 'monday')</div>
        <div style="display:flex;flex-direction:column;gap:8px">
            ${days.map((d, i) => `<div id="b1-case-${i}" style="padding:8px 12px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:12px;transition:all .25s">case '${d}'</div>`).join('')}
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① day = \'monday\'，从第一个 case 开始用 === 比较。', 'info');
        codeHL(1);
    }, spd(600));
    State.setTimeout(() => {
        explain('② case \'monday\' 匹配成功，执行其语句块。', 'info');
        codeHL([4, 5, 6, 7]);
        if ($('b1-case-0')) { $('b1-case-0').style.background = 'rgba(34,197,94,.18)'; $('b1-case-0').style.borderColor = 'var(--green)'; }
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 遇到 break，跳出 switch，不再比较后续 case。', 'info');
        codeHL(7); setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 多个 case 可共享逻辑（wednesday/thursday）；default 兜底。', 'info');
        codeHL([12, 13, 14, 15]);
        if ($('b1-case-2')) $('b1-case-2').style.borderColor = 'var(--yellow)';
        if ($('b1-case-3')) $('b1-case-3').style.borderColor = 'var(--purple)';
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ switch 适合一个值对多个固定取值的分支选择。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M1-15 语句与表达式 ====================
Simulators.statementsExpressions = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 语句与表达式 =====', 'info');
    explain('表达式产生值，语句执行动作。', 'info');
    setMetrics('0', '-', '语法结构');

    viz(`<div style="padding:18px">
        <div style="display:flex;gap:14px">
            <div style="flex:1;border:1px solid var(--blue);border-radius:8px;padding:12px">
                <div style="color:var(--blue);font-size:13px;margin-bottom:8px">表达式（产生值）</div>
                <div id="b1-expr" style="font-family:var(--mono);font-size:12px;color:var(--text-dim)">等待...</div>
            </div>
            <div style="flex:1;border:1px solid var(--purple);border-radius:8px;padding:12px">
                <div style="color:var(--purple);font-size:13px;margin-bottom:8px">语句（执行动作）</div>
                <div id="b1-stmt" style="font-family:var(--mono);font-size:12px;color:var(--text-dim)">等待...</div>
            </div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① 3 + 4 是表达式，求值得到 7。', 'info');
        codeHL(2);
        if ($('b1-expr')) { $('b1-expr').textContent = '3 + 4 → 7'; $('b1-expr').style.color = 'var(--blue)'; }
    }, spd(600));
    State.setTimeout(() => {
        explain('② true && false 也是表达式，产生布尔值。', 'info');
        codeHL(4);
        if ($('b1-expr')) $('b1-expr').textContent = 'true && false → false';
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ const 声明、if 都是语句，执行动作不产生值。', 'info');
        codeHL([7, 8]);
        if ($('b1-stmt')) { $('b1-stmt').textContent = 'const age = 23; if (...) {}'; $('b1-stmt').style.color = 'var(--purple)'; }
        setMetrics('1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 模板字面量 ${} 内只接受表达式，不能放语句。', 'info');
        codeHL(13); setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 分清表达式与语句，有助于理解 JS 何处能放什么。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M1-16 条件（三元）运算符 ====================
Simulators.ternaryOperator = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 条件（三元）运算符 =====', 'info');
    explain('condition ? a : b 是产生值的表达式。', 'info');
    setMetrics('0', '-', '三元');

    viz(`<div style="padding:18px;text-align:center">
        <div id="b1-cond" style="display:inline-block;padding:10px 18px;border:2px solid var(--yellow);border-radius:8px;font-family:var(--mono);font-size:14px;color:var(--yellow)">age >= 18 ? 🍷 : 💧</div>
        <div style="display:flex;justify-content:center;gap:40px;margin-top:18px">
            <div id="b1-t" style="padding:12px;border:1px solid var(--border);border-radius:8px;opacity:.4;transition:all .3s">🍷 wine</div>
            <div id="b1-f" style="padding:12px;border:1px solid var(--border);border-radius:8px;opacity:.4;transition:all .3s">💧 water</div>
        </div>
        <div id="b1-drink" style="margin-top:16px;font-family:var(--mono);font-size:13px"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① age = 23，求三元条件 age >= 18。', 'info');
        codeHL([1, 4]);
    }, spd(600));
    State.setTimeout(() => {
        explain('② 条件为真，取 ? 后面的值（第一分支）。', 'info');
        codeHL([4, 5]);
        if ($('b1-t')) { $('b1-t').style.opacity = '1'; $('b1-t').style.borderColor = 'var(--green)'; }
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 因为它产生值，可直接赋给变量 drink。', 'info');
        codeHL(9);
        if ($('b1-drink')) { $('b1-drink').textContent = "drink = 'wine 🍷'"; $('b1-drink').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 也能内嵌进模板字面量的 ${} 里。', 'info');
        codeHL(13); setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 三元运算符是简洁的「条件求值」，适合赋值与内嵌。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M1-17 JS 版本 ====================
Simulators.jsVersions = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== JS 版本：ES5 / ES6+ / ESNext =====', 'info');
    explain('从 ES5 到 ES6+ 再到 ESNext 的演进与兼容策略。', 'info');
    setMetrics('0', '-', '版本演进');

    const eras = ['ES5 (2009)', 'ES6/ES2015', 'ES6+ (每年)', 'ESNext (提案)'];
    viz(`<div style="padding:18px">
        <div style="display:flex;align-items:center;gap:6px;justify-content:center;flex-wrap:wrap">
            ${eras.map((e, i) => `<div id="b1-era-${i}" style="padding:10px 12px;border:1px solid var(--border);border-radius:8px;font-size:12px;transition:all .25s">${e}</div>${i < eras.length - 1 ? '<span style="color:var(--blue)">→</span>' : ''}`).join('')}
        </div>
        <div id="b1-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① ES5 (2009)：所有浏览器全面支持，无需转译。', 'info');
        codeHL(2);
        if ($('b1-era-0')) { $('b1-era-0').style.background = 'rgba(34,197,94,.18)'; $('b1-era-0').style.borderColor = 'var(--green)'; }
        if ($('b1-msg')) $('b1-msg').textContent = 'ES5：var、function 等基础语法';
    }, spd(600));
    State.setTimeout(() => {
        explain('② ES6/ES2015：let/const、箭头函数、类、模板字面量等。', 'info');
        codeHL(5);
        if ($('b1-era-1')) { $('b1-era-1').style.background = 'rgba(0,229,255,.18)'; $('b1-era-1').style.borderColor = 'var(--blue)'; }
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ ES6+：之后每年增量发布新特性（如 includes）。', 'info');
        codeHL([8, 9]);
        if ($('b1-era-2')) { $('b1-era-2').style.background = 'rgba(0,229,255,.18)'; $('b1-era-2').style.borderColor = 'var(--blue)'; }
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ ESNext：提案中的未来特性，旧浏览器需 Babel 转译。', 'info');
        codeHL([11, 12]);
        if ($('b1-era-3')) { $('b1-era-3').style.background = 'rgba(168,85,247,.2)'; $('b1-era-3').style.borderColor = 'var(--purple)'; }
        if ($('b1-msg')) $('b1-msg').textContent = '旧浏览器：Babel 转译 + polyfill';
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 现代浏览器支持大部分 ES6+；生产中用工具链兼容旧环境。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M1-18 激活严格模式 ====================
Simulators.strictMode = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 激活严格模式 =====', 'info');
    explain("文件首行 'use strict' 开启更严格的错误检查。", 'info');
    setMetrics('0', '-', '严格模式');

    viz(`<div style="padding:18px">
        <div id="b1-flag" style="text-align:center;padding:10px;border:2px dashed var(--border);border-radius:8px;font-family:var(--mono);font-size:13px;margin-bottom:14px">'use strict' 未启用</div>
        <div style="display:flex;flex-direction:column;gap:8px">
            <div id="b1-c0" style="padding:8px 12px;border:1px solid var(--border);border-radius:6px;font-size:12px;transition:all .25s">① 禁止意外全局变量</div>
            <div id="b1-c1" style="padding:8px 12px;border:1px solid var(--border);border-radius:6px;font-size:12px;transition:all .25s">② 静默错误变显式抛错</div>
            <div id="b1-c2" style="padding:8px 12px;border:1px solid var(--border);border-radius:6px;font-size:12px;transition:all .25s">③ 保留未来关键字</div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain("① 在脚本第一行写 'use strict' 即开启严格模式。", 'info');
        codeHL(1);
        if ($('b1-flag')) { $('b1-flag').textContent = "'use strict' 已启用 ✓"; $('b1-flag').style.borderColor = 'var(--green)'; $('b1-flag').style.color = 'var(--green)'; }
    }, spd(600));
    State.setTimeout(() => {
        explain('② 漏写声明（拼错变量名）会直接报错而非创建全局变量。', 'info');
        codeHL([4, 5, 6]);
        if ($('b1-c0')) { $('b1-c0').style.background = 'rgba(0,229,255,.15)'; $('b1-c0').style.borderColor = 'var(--blue)'; }
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 把一些静默失败变成显式错误，更易调试。', 'info');
        codeHL(9);
        if ($('b1-c1')) { $('b1-c1').style.background = 'rgba(0,229,255,.15)'; $('b1-c1').style.borderColor = 'var(--blue)'; }
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 保留 interface、private 等未来关键字，避免误用。', 'info');
        codeHL([10, 11, 12]);
        if ($('b1-c2')) { $('b1-c2').style.background = 'rgba(168,85,247,.2)'; $('b1-c2').style.borderColor = 'var(--purple)'; }
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 建议始终开启严格模式，写更安全规范的代码。', 'success');
        codeHL(13);
        State.setRunning(mod, false);
    }, spd(5000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
