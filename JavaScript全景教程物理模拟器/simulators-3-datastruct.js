/**
 * 模块三 · 数组·对象·现代操作符 —— 主面板模拟器
 *
 * 对应章节：第 03 章（数组/对象/循环）+ 第 09 章（解构/展开/Set/Map/字符串等）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染动画。
 *
 * 契约：State.setTimeout 串联 ≥3 步、explain ≥4 条、每步 codeHL 点亮对应代码行、
 *       收尾 State.setRunning('datastruct', false)，DOM 访问前防御，专属 id 用 ds3- 前缀。
 *
 * 公共助手 spd/viz/setMetrics/memCells/memState/arrayCells/cellState/codeHL 等
 * 定义在 simulators-common.js。
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M3-01 数组入门 ====================
Simulators.arrayIntro = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 数组入门 =====', 'info');
    explain('数组是有序集合，用方括号字面量创建，下标从 0 开始访问。', 'info');
    setMetrics('0', '-', '数组');

    viz(`<div style="padding:20px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:12px">const friends = ['Michael', 'Steven', 'Peter']</div>
        ${arrayCells('ds3a', ['Michael', 'Steven', 'Peter'])}
        <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">观察数组的创建与访问</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 用方括号字面量创建数组，三个名字按顺序入位。', 'info');
        codeHL(2);
        cellState('ds3a', 0, 'current'); cellState('ds3a', 1, 'current'); cellState('ds3a', 2, 'current');
    }, spd(600));
    State.setTimeout(() => {
        explain('② friends[0] 取第一个元素：下标从 0 开始。', 'info');
        codeHL(9); cellState('ds3a', 0, 'done');
        if ($('ds3-msg')) $('ds3-msg').textContent = "friends[0] → 'Michael'";
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ friends[friends.length - 1] 取最后一个元素。', 'info');
        codeHL([11, 12]); cellState('ds3a', 1, 'default'); cellState('ds3a', 2, 'compare');
        if ($('ds3-msg')) $('ds3-msg').textContent = "length=3，friends[2] → 'Peter'";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 数组可变：friends[2] = "Jay" 直接改写元素（即便 const）。', 'info');
        codeHL([15, 16]); cellValue('ds3a', 2, 'Jay'); cellState('ds3a', 2, 'change');
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 数组把多个相关值打包进一个有序容器，按下标存取。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-02 数组基本操作（方法） ====================
Simulators.arrayBasicOps = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 数组基本操作（方法） =====', 'info');
    explain('push/unshift 加、pop/shift 删、indexOf/includes 查。', 'info');
    setMetrics('0', '-', '数组方法');

    viz(`<div style="padding:20px">
        ${arrayCells('ds3b', ['Michael', 'Steven', 'Peter'])}
        <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">调用方法增删查改数组</div>
    </div>`);

    State.setTimeout(() => {
        explain('① push("Jay")：在末尾添加元素，返回新长度 4。', 'info');
        codeHL([4, 5]);
        viz(`<div style="padding:20px">
            ${arrayCells('ds3b', ['Michael', 'Steven', 'Peter', 'Jay'])}
            <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">push 后长度 = 4</div>
        </div>`);
        cellState('ds3b', 3, 'change');
        setMetrics('1');
    }, spd(700));
    State.setTimeout(() => {
        explain('② unshift("John")：在开头插入元素。', 'info');
        codeHL([8, 9]);
        viz(`<div style="padding:20px">
            ${arrayCells('ds3b', ['John', 'Michael', 'Steven', 'Peter', 'Jay'])}
            <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">unshift 后开头多了 John</div>
        </div>`);
        cellState('ds3b', 0, 'change');
        setMetrics('2');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ pop() 删末尾、shift() 删开头，均返回被删元素。', 'info');
        codeHL([12, 13, 16]);
        viz(`<div style="padding:20px">
            ${arrayCells('ds3b', ['Michael', 'Steven', 'Peter'])}
            <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">pop 删 Jay、shift 删 John</div>
        </div>`);
        setMetrics('3');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ indexOf 返回下标；includes 用严格相等返回布尔值。', 'info');
        codeHL([19, 20, 21]); cellState('ds3b', 1, 'key');
        if ($('ds3-msg')) $('ds3-msg').textContent = "indexOf('Steven')=1，includes('Bob')=false";
        setMetrics('4');
    }, spd(4300));
    State.setTimeout(() => {
        explain('✓ 这些内置方法让数组的增删查改既直观又高效。', 'success');
        State.setRunning(mod, false);
    }, spd(5400));
};

// ==================== M3-03 对象入门 ====================
Simulators.objectIntro = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 对象入门 =====', 'info');
    explain('对象用花括号定义键值对集合，按名字（键）而非顺序访问。', 'info');
    setMetrics('0', '-', '对象');

    viz(`<div style="padding:18px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:12px">const jonas = { ... } 的键值对</div>
        ${memCells('ds3o', [
            { name: 'firstName', value: '?', kind: 'key' },
            { name: 'lastName', value: '?', kind: 'key' },
            { name: 'age', value: '?', kind: 'key' },
            { name: 'job', value: '?', kind: 'key' },
            { name: 'friends', value: '?', kind: 'key' }
        ])}
    </div>`);

    State.setTimeout(() => {
        explain('① 花括号开启对象字面量，键值对用逗号分隔。', 'info');
        codeHL([2, 3]); memValue('ds3o', 0, "'Jonas'"); memState('ds3o', 0, 'change');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 值可以是任意表达式，如 age: 2037 - 1991。', 'info');
        codeHL([4, 5]); memValue('ds3o', 1, "'Schmedtmann'"); memState('ds3o', 1, 'current');
        memValue('ds3o', 2, '46'); memState('ds3o', 2, 'change');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 值也可以是数组，friends 存放一组朋友。', 'info');
        codeHL([6, 7]); memValue('ds3o', 3, "'teacher'"); memState('ds3o', 3, 'current');
        memValue('ds3o', 4, "[3 项]"); memState('ds3o', 4, 'change');
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 共 5 个属性；按名字 jonas.firstName 检索，与顺序无关。', 'info');
        codeHL(13); memState('ds3o', 0, 'done');
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 对象用于无序的结构化数据，键给每个值起了名字。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-04 点表示法 vs 方括号表示法 ====================
Simulators.dotVsBracket = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 点表示法 vs 方括号表示法 =====', 'info');
    explain('点访问固定键；方括号里可放任意表达式做动态访问。', 'info');
    setMetrics('0', '-', '属性访问');

    viz(`<div style="padding:18px">
        ${memCells('ds3d', [
            { name: 'firstName', value: "'Jonas'" },
            { name: 'lastName', value: "'Schmedtmann'" },
            { name: 'age', value: '46' },
            { name: 'job', value: "'teacher'" }
        ])}
        <div id="ds3-expr" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">访问表达式</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 点表示法：jonas.lastName 直接写固定属性名。', 'info');
        codeHL(9); memState('ds3d', 1, 'current');
        if ($('ds3-expr')) $('ds3-expr').textContent = "jonas.lastName → 'Schmedtmann'";
    }, spd(600));
    State.setTimeout(() => {
        explain('② 方括号表示法：jonas["lastName"] 结果相同。', 'info');
        codeHL(12); memState('ds3d', 1, 'compare');
        if ($('ds3-expr')) $('ds3-expr').textContent = "jonas['lastName'] → 'Schmedtmann'";
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 方括号里能放表达式：拼出键名 "first"+nameKey。', 'info');
        codeHL([13, 14]); memState('ds3d', 1, 'default'); memState('ds3d', 0, 'key');
        if ($('ds3-expr')) $('ds3-expr').textContent = "jonas['first'+'Name'] → 'Jonas'";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 访问不存在的属性得 undefined；点/方括号都能新增属性。', 'info');
        codeHL([17, 20, 21]);
        if ($('ds3-expr')) $('ds3-expr').textContent = "jonas.location='Portugal' 新增属性";
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 固定键用点更简洁；需计算键名时必须用方括号。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-05 对象方法 ====================
Simulators.objectMethods = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 对象方法 =====', 'info');
    explain('值为函数的属性即「方法」，用 this 引用所属对象。', 'info');
    setMetrics('0', '-', '方法');

    viz(`<div style="padding:18px">
        ${memCells('ds3m', [
            { name: 'firstName', value: "'Jonas'" },
            { name: 'birthYear', value: '1991' },
            { name: 'calcAge', value: 'ƒ()', kind: 'method' },
            { name: 'getSummary', value: 'ƒ()', kind: 'method' }
        ])}
        <div id="ds3-out" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">调用方法的结果</div>
    </div>`);

    State.setTimeout(() => {
        explain('① calcAge 是值为函数的属性，所以它是一个方法。', 'info');
        codeHL([7, 8, 9]); memState('ds3m', 2, 'current');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 方法内 this 指向调用它的对象 jonas，读 this.birthYear。', 'info');
        codeHL(8); memState('ds3m', 1, 'key');
        if ($('ds3-out')) $('ds3-out').textContent = 'this.birthYear = 1991';
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ jonas.calcAge() 计算 2037-1991 = 46。', 'info');
        codeHL(18); memState('ds3m', 2, 'done');
        if ($('ds3-out')) $('ds3-out').textContent = 'jonas.calcAge() → 46';
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ getSummary 用 this 拼出对象自我介绍字符串。', 'info');
        codeHL([12, 13, 14]); memState('ds3m', 3, 'done');
        if ($('ds3-out')) $('ds3-out').textContent = 'Jonas 今年 46 岁，有驾照。';
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 方法 + this 让对象自带行为，引用自身数据而不写死名字。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-06 for 循环迭代 ====================
Simulators.forLoop = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== for 循环迭代 =====', 'info');
    explain('for(init; condition; update) 按计数器重复执行代码块。', 'info');
    setMetrics('0', '-', '循环');

    viz(`<div style="padding:18px">
        <div style="text-align:center;font-family:var(--mono);font-size:13px;color:var(--blue);margin-bottom:14px">for (let rep = 1; rep &lt;= 10; rep++)</div>
        ${memCells('ds3f', [{ name: 'rep', value: '?' }, { name: 'condition', value: '?' }])}
        <div style="margin-top:16px;height:18px;background:rgba(0,0,0,.3);border-radius:9px;overflow:hidden"><div id="ds3-fill" style="height:100%;width:0;background:var(--blue);transition:width .3s"></div></div>
        <div id="ds3-msg" style="margin-top:10px;font-family:var(--mono);font-size:12px;text-align:center">已执行 0 / 10 次</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 初始化：let rep = 1，计数器从 1 起步。', 'info');
        codeHL(3); memValue('ds3f', 0, '1'); memState('ds3f', 0, 'change');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 每轮先测条件 rep <= 10，为真才执行循环体。', 'info');
        codeHL([3, 4]); memValue('ds3f', 1, 'true'); memState('ds3f', 1, 'current');
        if ($('ds3-fill')) $('ds3-fill').style.width = '50%';
        if ($('ds3-msg')) $('ds3-msg').textContent = '已执行 5 / 10 次';
        setMetrics('5');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ rep++ 在每轮末尾把计数器加 1，逼近终点。', 'info');
        codeHL(3); memValue('ds3f', 0, '10'); memState('ds3f', 0, 'change');
        if ($('ds3-fill')) $('ds3-fill').style.width = '100%';
        if ($('ds3-msg')) $('ds3-msg').textContent = '已执行 10 / 10 次';
        setMetrics('10');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ rep 变 11 时条件为假，循环停止，恰好执行 10 次。', 'info');
        codeHL(10); memValue('ds3f', 1, 'false'); memState('ds3f', 1, 'key');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ for 循环适合已知次数的重复，三部分各司其职。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-07 遍历数组、break 与 continue ====================
Simulators.loopingArraysBreak = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 遍历数组、break 与 continue =====', 'info');
    explain('用 for 遍历数组；continue 跳过本次、break 终止整个循环。', 'info');
    setMetrics('0', '-', '遍历控制');

    viz(`<div style="padding:18px">
        ${arrayCells('ds3l', ["'Jonas'", "'Schmedt.'", '46', "'teacher'", '[..]', 'true'])}
        <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">逐个检查元素类型</div>
    </div>`);

    State.setTimeout(() => {
        explain('① for 计数器 i 从 0 到 length-1 遍历每个下标。', 'info');
        codeHL(5); cellState('ds3l', 0, 'current');
    }, spd(600));
    State.setTimeout(() => {
        explain('② continue：非字符串元素被跳过，只打印字符串。', 'info');
        codeHL([7, 8]); cellState('ds3l', 0, 'done'); cellState('ds3l', 1, 'done'); cellState('ds3l', 3, 'done');
        cellState('ds3l', 2, 'idle'); cellState('ds3l', 4, 'idle'); cellState('ds3l', 5, 'idle');
        if ($('ds3-msg')) $('ds3-msg').textContent = "数字/数组/布尔被 continue 跳过（灰）";
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 第二个循环用 break：遇到第一个数字就终止。', 'info');
        codeHL([13, 14]);
        for (let j = 0; j < 6; j++) cellState('ds3l', j, j < 2 ? 'done' : 'default');
        cellState('ds3l', 2, 'key');
        if ($('ds3-msg')) $('ds3-msg').textContent = "打印两个字符串后，遇 46 break";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ break 之后的元素都不会被访问，循环彻底结束。', 'info');
        codeHL(16);
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ continue 跳过当前轮、break 结束整个循环，按需控制遍历。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-08 反向循环与循环嵌套 ====================
Simulators.loopingBackwardsNested = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 反向循环与循环嵌套 =====', 'info');
    explain('从末尾递减遍历；循环里套循环处理二维重复。', 'info');
    setMetrics('0', '-', '反向/嵌套');

    viz(`<div style="padding:18px">
        ${arrayCells('ds3n', ["'Jonas'", "'Schmedt.'", '46', "'teacher'", '[..]'])}
        <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">先反向，再演示嵌套</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 反向循环：i 从 length-1（=4）开始。', 'info');
        codeHL(4); cellState('ds3n', 4, 'current');
        if ($('ds3-msg')) $('ds3-msg').textContent = 'i = 4 → jonas[4]';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 每轮 i-- 递减，依次访问 3、2、1、0。', 'info');
        codeHL([4, 5]); cellState('ds3n', 4, 'done'); cellState('ds3n', 2, 'current'); cellState('ds3n', 0, 'compare');
        if ($('ds3-msg')) $('ds3-msg').textContent = 'i = 4,3,2,1,0 倒序遍历';
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 嵌套循环：外层 3 组动作，i<4 时条件为真继续。', 'info');
        codeHL(9);
        viz(`<div style="padding:18px">
            ${memCells('ds3n2', [{ name: 'exercise', value: '1' }, { name: 'rep', value: '1..5' }])}
            <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">外层动作 1 → 内层重复 5 次</div>
        </div>`);
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 内层每组重复 5 次，共 3×5 = 15 次。', 'info');
        codeHL([11, 12]);
        memValue('ds3n2', 0, '3'); memState('ds3n2', 0, 'change'); memState('ds3n2', 1, 'done');
        if ($('ds3-msg')) $('ds3-msg').textContent = '3 组 × 5 次 = 15 次重复';
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 反向用 i-- 递减；嵌套用外层控行、内层控列处理二维数据。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-09 while 循环 ====================
Simulators.whileLoop = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== while 循环 =====', 'info');
    explain('只指定条件，条件为真就反复执行，适合次数未知的场景。', 'info');
    setMetrics('0', '-', 'while');

    viz(`<div style="padding:18px">
        ${memCells('ds3w', [{ name: 'dice', value: '?' }, { name: 'dice !== 6', value: '?' }])}
        <div id="ds3-dice" style="margin-top:16px;text-align:center;font-size:42px">🎲</div>
        <div id="ds3-msg" style="margin-top:6px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">掷骰子直到出现 6</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 先掷一次骰子，得到一个 1~6 的随机数。', 'info');
        codeHL(9); memValue('ds3w', 0, '2'); memState('ds3w', 0, 'change');
        if ($('ds3-msg')) $('ds3-msg').textContent = '第一次掷出 2';
    }, spd(600));
    State.setTimeout(() => {
        explain('② while 条件 dice !== 6 为真，进入循环体。', 'info');
        codeHL([10, 11]); memValue('ds3w', 1, 'true'); memState('ds3w', 1, 'current');
        if ($('ds3-msg')) $('ds3-msg').textContent = '2 ≠ 6 → 继续掷';
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 循环体内重新掷骰子并重新赋值，不断逼近 6。', 'info');
        codeHL(12); memValue('ds3w', 0, '4'); memState('ds3w', 0, 'change');
        if ($('ds3-msg')) $('ds3-msg').textContent = '又掷出 4，仍然继续';
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 掷出 6 时条件为假，循环停止。', 'info');
        codeHL([13, 14]); memValue('ds3w', 0, '6'); memState('ds3w', 0, 'done');
        memValue('ds3w', 1, 'false'); memState('ds3w', 1, 'key');
        if ($('ds3-dice')) $('ds3-dice').textContent = '🎲 6';
        if ($('ds3-msg')) $('ds3-msg').textContent = '掷出 6 → 循环结束';
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ while 不依赖计数器；次数未知时它是合适的工具。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-10 数组解构 ====================
Simulators.arrayDestructuring = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 数组解构 =====', 'info');
    explain('用 [a,b]=arr 按位置提取元素，支持跳过、交换、默认值。', 'info');
    setMetrics('0', '-', '数组解构');

    viz(`<div style="padding:18px">
        <div style="color:var(--text-dim);font-size:12px;margin-bottom:6px;text-align:center">源数组</div>
        ${arrayCells('ds3ad', ['2', '3', '4'])}
        <div style="color:var(--text-dim);font-size:12px;margin:14px 0 6px;text-align:center">解构出的变量</div>
        ${memCells('ds3adv', [{ name: 'x', value: '?' }, { name: 'y', value: '?' }, { name: 'z', value: '?' }])}
    </div>`);

    State.setTimeout(() => {
        explain('① const [x, y, z] = arr：按位置一次声明三个变量。', 'info');
        codeHL(4); cellState('ds3ad', 0, 'current'); memValue('ds3adv', 0, '2'); memState('ds3adv', 0, 'change');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 三个元素按顺序对位赋值给 x、y、z。', 'info');
        codeHL(5);
        cellState('ds3ad', 1, 'current'); cellState('ds3ad', 2, 'current');
        memValue('ds3adv', 1, '3'); memState('ds3adv', 1, 'change');
        memValue('ds3adv', 2, '4'); memState('ds3adv', 2, 'change');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 中间留空可跳过元素：[first, , third]。', 'info');
        codeHL([8, 9]); cellState('ds3ad', 1, 'idle');
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 交换变量无需临时变量：[a, b] = [b, a]。', 'info');
        codeHL([12, 13, 14]);
        memValue('ds3adv', 0, '4'); memValue('ds3adv', 2, '2');
        memState('ds3adv', 0, 'done'); memState('ds3adv', 2, 'done');
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 解构不破坏原数组，还能配默认值应对越界（如 r=1）。', 'success');
        codeHL([17, 18]);
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-11 对象解构 ====================
Simulators.objectDestructuring = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 对象解构 =====', 'info');
    explain('用 {a,b}=obj 按键提取，支持重命名、默认值、嵌套。', 'info');
    setMetrics('0', '-', '对象解构');

    viz(`<div style="padding:18px">
        <div style="color:var(--text-dim);font-size:12px;margin-bottom:6px;text-align:center">restaurant 对象</div>
        ${memCells('ds3od', [
            { name: 'name', value: "'Classico'" },
            { name: 'categories', value: '[..]' },
            { name: 'openingHours', value: '{..}' }
        ])}
        <div id="ds3-out" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">解构结果</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 用花括号按键名提取：const { name, categories }。', 'info');
        codeHL(8); memState('ds3od', 0, 'current'); memState('ds3od', 1, 'current');
        if ($('ds3-out')) $('ds3-out').textContent = "name='Classico', categories=[..]";
    }, spd(600));
    State.setTimeout(() => {
        explain('② 顺序无关：对象按名字匹配，而非位置。', 'info');
        codeHL(9); memState('ds3od', 0, 'done');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 重命名 + 默认值：{ name: restaurantName, menu = [] }。', 'info');
        codeHL([12, 13]); memState('ds3od', 0, 'key');
        if ($('ds3-out')) $('ds3-out').textContent = "menu 不存在 → 默认值 []";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 嵌套解构：{ fri: { open: o, close: c } } 深入取值。', 'info');
        codeHL([16, 17]); memState('ds3od', 2, 'change');
        if ($('ds3-out')) $('ds3-out').textContent = "o=11, c=23（来自 fri）";
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 对象解构在处理 API 数据与函数参数时极为常用。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-12 展开运算符 (...) ====================
Simulators.spreadOperator = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 展开运算符 (...) =====', 'info');
    explain('把可迭代对象展开为独立元素，用于复制、合并、传参。', 'info');
    setMetrics('0', '-', '展开');

    viz(`<div style="padding:18px">
        <div style="color:var(--text-dim);font-size:12px;margin-bottom:6px;text-align:center">arr = [7, 8, 9]</div>
        ${arrayCells('ds3sp', ['7', '8', '9'])}
        <div style="color:var(--text-dim);font-size:12px;margin:14px 0 6px;text-align:center">newArr = [1, 2, ...arr]</div>
        ${arrayCells('ds3spn', ['1', '2', '?', '?', '?'])}
    </div>`);

    State.setTimeout(() => {
        explain('① ...arr 把 [7,8,9] 拆成独立元素 7 8 9。', 'info');
        codeHL([4, 5]); cellState('ds3sp', 0, 'current'); cellState('ds3sp', 1, 'current'); cellState('ds3sp', 2, 'current');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 展开的元素填进新数组：[1, 2, 7, 8, 9]。', 'info');
        codeHL([4, 6]);
        cellValue('ds3spn', 2, '7'); cellValue('ds3spn', 3, '8'); cellValue('ds3spn', 4, '9');
        cellState('ds3spn', 2, 'change'); cellState('ds3spn', 3, 'change'); cellState('ds3spn', 4, 'change');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 复制数组 [...arr]、合并数组都靠展开实现。', 'info');
        codeHL([9, 12]); cellState('ds3sp', 0, 'done'); cellState('ds3sp', 1, 'done'); cellState('ds3sp', 2, 'done');
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 字符串也可迭代：[..."Jonas"] 拆成单个字母。', 'info');
        codeHL([15, 16]);
        viz(`<div style="padding:18px">
            <div style="color:var(--text-dim);font-size:12px;margin-bottom:6px;text-align:center">[...'Jonas']</div>
            ${arrayCells('ds3spl', ['J', 'o', 'n', 'a', 's'])}
        </div>`);
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 自 ES2018 起对象也能展开；展开只用于建数组或传参处。', 'success');
        codeHL([19, 20]);
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-13 剩余模式与剩余参数 ====================
Simulators.restPattern = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 剩余模式与剩余参数 =====', 'info');
    explain('... 在赋值左侧或参数末尾把剩余元素收集成数组。', 'info');
    setMetrics('0', '-', 'Rest');

    viz(`<div style="padding:18px">
        <div style="color:var(--text-dim);font-size:12px;margin-bottom:6px;text-align:center">[a, b, ...others] = [1,2,3,4,5]</div>
        ${arrayCells('ds3rp', ['1', '2', '3', '4', '5'])}
        <div style="color:var(--text-dim);font-size:12px;margin:14px 0 6px;text-align:center">收集结果</div>
        ${memCells('ds3rpv', [{ name: 'a', value: '?' }, { name: 'b', value: '?' }, { name: 'others', value: '?' }])}
    </div>`);

    State.setTimeout(() => {
        explain('① a、b 取前两个元素，与普通解构一样。', 'info');
        codeHL(2); cellState('ds3rp', 0, 'current'); cellState('ds3rp', 1, 'current');
        memValue('ds3rpv', 0, '1'); memValue('ds3rpv', 1, '2');
        memState('ds3rpv', 0, 'change'); memState('ds3rpv', 1, 'change');
    }, spd(600));
    State.setTimeout(() => {
        explain('② ...others 把剩余元素 3、4、5 打包成新数组。', 'info');
        codeHL([2, 3]);
        cellState('ds3rp', 2, 'done'); cellState('ds3rp', 3, 'done'); cellState('ds3rp', 4, 'done');
        memValue('ds3rpv', 2, '[3,4,5]'); memState('ds3rpv', 2, 'key');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 对象的 Rest：把剩余属性收集成新对象 weekdays。', 'info');
        codeHL([6, 7]);
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ Rest 参数：...numbers 把任意实参收成数组求和。', 'info');
        codeHL([10, 11, 12, 13, 14]);
        memValue('ds3rpv', 2, 'add(2,3)=5');
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ Rest 是展开的反操作：展开拆包、Rest 收集，须放最后。', 'success');
        codeHL([16, 17, 18]);
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-14 短路求值 (&& 与 ||) ====================
Simulators.shortCircuiting = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 短路求值 (&& 与 ||) =====', 'info');
    explain('|| 返回第一个真值，&& 返回第一个假值，可设默认值。', 'info');
    setMetrics('0', '-', '短路');

    viz(`<div style="padding:18px">
        ${memCells('ds3sc', [
            { name: '3 || "Jonas"', value: '?' },
            { name: '"" || "Jonas"', value: '?' },
            { name: '0 && "Jonas"', value: '?' },
            { name: '7 && "Jonas"', value: '?' }
        ])}
        <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">观察短路返回的操作数</div>
    </div>`);

    State.setTimeout(() => {
        explain('① || 遇到第一个真值就短路返回它：3 || "Jonas" → 3。', 'info');
        codeHL(2); memValue('ds3sc', 0, '3'); memState('ds3sc', 0, 'done');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 第一个为假则继续："" || "Jonas" → "Jonas"。', 'info');
        codeHL(3); memValue('ds3sc', 1, "'Jonas'"); memState('ds3sc', 1, 'change');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ && 遇到第一个假值就短路返回它：0 && "Jonas" → 0。', 'info');
        codeHL(13); memValue('ds3sc', 2, '0'); memState('ds3sc', 2, 'key');
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ && 全真则返回最后一个：7 && "Jonas" → "Jonas"。', 'info');
        codeHL(14); memValue('ds3sc', 3, "'Jonas'"); memState('ds3sc', 3, 'done');
        if ($('ds3-msg')) $('ds3-msg').textContent = "|| 设默认值；&& 在存在时才执行";
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ || 设默认值、&& 条件执行；但 0/空串是假值有坑。', 'success');
        codeHL([8, 9]);
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-15 空值合并运算符 (??) ====================
Simulators.nullishCoalescing = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 空值合并运算符 (??) =====', 'info');
    explain('?? 仅在左侧为 null/undefined 时取右侧，0 与空串视为有效。', 'info');
    setMetrics('0', '-', '空值合并');

    viz(`<div style="padding:18px">
        ${memCells('ds3nc', [
            { name: 'numGuests', value: '0' },
            { name: 'numGuests || 10', value: '?' },
            { name: 'numGuests ?? 10', value: '?' }
        ])}
        <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">对比 || 与 ?? 处理 0</div>
    </div>`);

    State.setTimeout(() => {
        explain('① numGuests = 0，本应是有效值。', 'info');
        codeHL(1); memState('ds3nc', 0, 'current');
    }, spd(600));
    State.setTimeout(() => {
        explain('② || 把 0 当假值，错误地取默认 10。', 'warn');
        codeHL([4, 5]); memValue('ds3nc', 1, '10'); memState('ds3nc', 1, 'key');
        if ($('ds3-msg')) $('ds3-msg').textContent = "|| 的坑：0 → 10（不对）";
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ ?? 只在 null/undefined 时取右侧，0 被保留。', 'info');
        codeHL([9, 10]); memValue('ds3nc', 2, '0'); memState('ds3nc', 2, 'done');
        if ($('ds3-msg')) $('ds3-msg').textContent = "?? 正确：0 → 0 ✓";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 属性真的不存在（undefined）时，?? 才回退默认值。', 'info');
        codeHL([13, 14]); memState('ds3nc', 0, 'default');
        if ($('ds3-msg')) $('ds3-msg').textContent = "numWaiters ?? 5 → 5";
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 需要把 0/空串当有效值时，用 ?? 设默认值更安全。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-16 逻辑赋值运算符 ====================
Simulators.logicalAssignment = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 逻辑赋值运算符 =====', 'info');
    explain('||=、??=、&&= 把逻辑运算与赋值结合，简化条件赋值。', 'info');
    setMetrics('0', '-', '逻辑赋值');

    viz(`<div style="padding:18px">
        ${memCells('ds3la', [
            { name: 'rest1.numGuests', value: '0' },
            { name: 'rest2.numGuests', value: 'undef' },
            { name: 'rest2.owner', value: "'Giovanni'" }
        ])}
        <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">三种逻辑赋值各自的行为</div>
    </div>`);

    State.setTimeout(() => {
        explain('① ||= 当前为假值时赋值：0 被错误改成 10。', 'warn');
        codeHL([5, 6]); memValue('ds3la', 0, '10'); memState('ds3la', 0, 'key');
        if ($('ds3-msg')) $('ds3-msg').textContent = "||= 的坑：0 → 10";
    }, spd(600));
    State.setTimeout(() => {
        explain('② ??= 仅 null/undefined 时赋值：0 保持不变（推荐）。', 'info');
        codeHL([9, 10, 11]); memValue('ds3la', 0, '0'); memState('ds3la', 0, 'done');
        memValue('ds3la', 1, '10'); memState('ds3la', 1, 'change');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ &&= 当前为真值时才赋值：owner 被改为 ANONYMOUS。', 'info');
        codeHL(13); memValue('ds3la', 2, "'ANONYMOUS'"); memState('ds3la', 2, 'change');
        if ($('ds3-msg')) $('ds3-msg').textContent = "&&= 用于脱敏已有值";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 三者本质：把 ||、??、&& 的短路逻辑接到赋值上。', 'info');
        codeHL(14); memState('ds3la', 1, 'done');
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ ??= 最安全；&&= 改已有值；||= 注意假值坑。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-17 for-of 循环 ====================
Simulators.forOf = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== for-of 循环 =====', 'info');
    explain('直接遍历可迭代对象的每个值，可用 entries() 取下标。', 'info');
    setMetrics('0', '-', 'for-of');

    viz(`<div style="padding:18px">
        ${arrayCells('ds3fo', ['Focaccia', 'Pasta', 'Pizza', 'Risotto'])}
        <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">for (const item of menu)</div>
    </div>`);

    State.setTimeout(() => {
        explain('① for-of 自动取每个元素，无需计数器和条件。', 'info');
        codeHL(4); cellState('ds3fo', 0, 'current');
        if ($('ds3-msg')) $('ds3-msg').textContent = 'item = "Focaccia"';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 每轮 item 是当前元素，依次走完整个数组。', 'info');
        codeHL(4); cellState('ds3fo', 0, 'done'); cellState('ds3fo', 1, 'done');
        cellState('ds3fo', 2, 'current');
        if ($('ds3-msg')) $('ds3-msg').textContent = 'item 依次取每个值';
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 仍可用 continue / break：遇 Pizza 就 break。', 'info');
        codeHL([7, 8, 9]); cellState('ds3fo', 2, 'key'); cellState('ds3fo', 3, 'idle');
        if ($('ds3-msg')) $('ds3-msg').textContent = '遇到 Pizza → break';
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 需要下标用 menu.entries()，解构出 [i, el]。', 'info');
        codeHL([12, 13, 14]);
        for (let j = 0; j < 4; j++) cellState('ds3fo', j, 'done');
        if ($('ds3-msg')) $('ds3-msg').textContent = '1: Focaccia  2: Pasta ...';
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ for-of 是遍历数组/Set/Map 的简洁现代写法。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-18 增强对象字面量 ====================
Simulators.enhancedObjectLiterals = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 增强对象字面量 =====', 'info');
    explain('属性简写、方法简写、计算属性名三种 ES6 写法。', 'info');
    setMetrics('0', '-', '增强字面量');

    viz(`<div style="padding:18px">
        ${memCells('ds3eo', [
            { name: 'openingHours', value: '简写', kind: '①' },
            { name: 'order()', value: '方法简写', kind: '②' },
            { name: '[day-thu]', value: '计算名', kind: '③' }
        ])}
        <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">三种增强写法</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 属性简写：变量名即属性名，直接写 openingHours。', 'info');
        codeHL(11); memState('ds3eo', 0, 'current');
        if ($('ds3-msg')) $('ds3-msg').textContent = '不再写 openingHours: openingHours';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 方法简写：省略 function 关键字直接写 order(){}。', 'info');
        codeHL([14, 15, 16]); memState('ds3eo', 0, 'done'); memState('ds3eo', 1, 'change');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 计算属性名：方括号内的表达式作为键。', 'info');
        codeHL(19); memState('ds3eo', 2, 'key');
        if ($('ds3-msg')) $('ds3-msg').textContent = "[`day-${weekdays[3]}`] → 'day-thu'";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 这些写法在最终对象里效果与老写法完全一致。', 'info');
        codeHL(20); memState('ds3eo', 1, 'done'); memState('ds3eo', 2, 'done');
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 三种增强写法让对象定义更简洁、更灵活。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-19 可选链 (?.) ====================
Simulators.optionalChaining = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 可选链 (?.) =====', 'info');
    explain('?. 在属性不存在时短路返回 undefined，避免深层访问报错。', 'info');
    setMetrics('0', '-', '可选链');

    viz(`<div style="padding:18px">
        ${memCells('ds3oc', [
            { name: 'restaurant', value: '{..}' },
            { name: '.openingHours', value: '{fri}' },
            { name: '.mon', value: 'undefined' },
            { name: '.open', value: '?' }
        ])}
        <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">沿链逐级安全访问</div>
    </div>`);

    State.setTimeout(() => {
        explain('① openingHours.mon 不存在，普通访问 .mon.open 会报错。', 'warn');
        codeHL(8); memState('ds3oc', 0, 'current'); memState('ds3oc', 1, 'current'); memState('ds3oc', 2, 'key');
    }, spd(600));
    State.setTimeout(() => {
        explain('② mon?.open：mon 为空就短路，立即返回 undefined，不报错。', 'info');
        codeHL(8); memValue('ds3oc', 3, 'undefined'); memState('ds3oc', 3, 'change');
        if ($('ds3-msg')) $('ds3-msg').textContent = "mon?.open → undefined（不报错）";
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 存在的链正常返回：openingHours?.fri?.open → 11。', 'info');
        codeHL(9); memState('ds3oc', 2, 'default');
        memValue('ds3oc', 3, '11'); memState('ds3oc', 3, 'done');
        if ($('ds3-msg')) $('ds3-msg').textContent = "fri?.open → 11";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 配 ?? 设默认值，也能用 ?.() 安全调用方法。', 'info');
        codeHL([12, 16, 17]);
        if ($('ds3-msg')) $('ds3-msg').textContent = "order?.(0,1) ?? '方法不存在'";
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 可选链常与空值合并搭配，安全访问深层属性与方法。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-20 遍历对象：keys/values/entries ====================
Simulators.loopingObjects = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 遍历对象：keys/values/entries =====', 'info');
    explain('对象不可迭代，需先用 Object.keys/values/entries 转成数组再遍历。', 'info');
    setMetrics('0', '-', '遍历对象');

    viz(`<div style="padding:18px">
        <div style="color:var(--text-dim);font-size:12px;margin-bottom:6px;text-align:center">openingHours 对象</div>
        ${memCells('ds3lo', [
            { name: 'thu', value: '{12,22}' },
            { name: 'fri', value: '{11,23}' },
            { name: 'sat', value: '{0,24}' }
        ])}
        <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">三种取值方式</div>
    </div>`);

    State.setTimeout(() => {
        explain('① Object.keys 取所有键名，得到 [thu, fri, sat]。', 'info');
        codeHL(8); memState('ds3lo', 0, 'current'); memState('ds3lo', 1, 'current'); memState('ds3lo', 2, 'current');
        if ($('ds3-msg')) $('ds3-msg').textContent = "keys → 一周营业 3 天";
    }, spd(600));
    State.setTimeout(() => {
        explain('② Object.values 取所有值，用 for-of 遍历。', 'info');
        codeHL(12); memState('ds3lo', 0, 'change'); memState('ds3lo', 1, 'change'); memState('ds3lo', 2, 'change');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ Object.entries 同时取键和值，每项是 [键, 值]。', 'info');
        codeHL(15); memState('ds3lo', 1, 'key');
        if ($('ds3-msg')) $('ds3-msg').textContent = "entries → [day, {open,close}]";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 在 for-of 里直接解构出 day、open、close 拼成字符串。', 'info');
        codeHL([15, 16]); memState('ds3lo', 0, 'done'); memState('ds3lo', 1, 'done'); memState('ds3lo', 2, 'done');
        if ($('ds3-msg')) $('ds3-msg').textContent = "fri 营业：11 点到 23 点";
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ keys 取键、values 取值、entries 取键值对，再用 for-of 遍历。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-21 Set 集合 ====================
Simulators.sets = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Set 集合 =====', 'info');
    explain('存放唯一值的集合，自动去重，可判存在、求大小。', 'info');
    setMetrics('0', '-', 'Set');

    viz(`<div style="padding:18px">
        <div style="color:var(--text-dim);font-size:12px;margin-bottom:6px;text-align:center">new Set(['Pasta','Pizza','Pizza','Risotto','Pasta'])</div>
        ${arrayCells('ds3se', ['Pasta', 'Pizza', 'Pizza', 'Risotto', 'Pasta'])}
        <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">观察自动去重</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 传入数组创建 Set，重复的 Pizza、Pasta 被标记。', 'info');
        codeHL(2); cellState('ds3se', 2, 'key'); cellState('ds3se', 4, 'key');
    }, spd(600));
    State.setTimeout(() => {
        explain('② Set 自动去重，只保留唯一值，size = 3。', 'info');
        codeHL([3, 5]);
        viz(`<div style="padding:18px">
            <div style="color:var(--text-dim);font-size:12px;margin-bottom:6px;text-align:center">去重后的 Set（size = 3）</div>
            ${arrayCells('ds3se2', ['Pasta', 'Pizza', 'Risotto'], { showIndex: false })}
            <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">用 size 而非 length</div>
        </div>`);
        cellState('ds3se2', 0, 'done'); cellState('ds3se2', 1, 'done'); cellState('ds3se2', 2, 'done');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ has 判断是否存在、add 添加、delete 删除元素。', 'info');
        codeHL([6, 7, 8]); cellState('ds3se2', 1, 'compare');
        if ($('ds3-msg')) $('ds3-msg').textContent = "has('Pizza')=true，方法名很直观";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 最常见用途：[...new Set(staff)] 给数组去重。', 'info');
        codeHL([13, 14, 15, 16]);
        if ($('ds3-msg')) $('ds3-msg').textContent = "数组去重：3 个唯一职位";
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ Set 没有下标、无需取值；需要唯一值时用它补充数组。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-22 Set 的新操作 ====================
Simulators.setOperations = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Set 的新操作 =====', 'info');
    explain('intersection/union/difference 等集合运算（ES2025）。', 'info');
    setMetrics('0', '-', '集合运算');

    viz(`<div style="padding:18px">
        <div style="color:var(--text-dim);font-size:12px;margin-bottom:6px;text-align:center">italian ∩ ∪ ∖ mexican</div>
        ${arrayCells('ds3so', ['pasta', 'tomatoes', 'garlic', 'tortillas', 'rice'], { showIndex: false })}
        <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">两套食材的集合代数</div>
    </div>`);

    State.setTimeout(() => {
        explain('① intersection 交集：两集合都有的 tomatoes、garlic。', 'info');
        codeHL([4, 5, 6]); cellState('ds3so', 1, 'done'); cellState('ds3so', 2, 'done');
        if ($('ds3-msg')) $('ds3-msg').textContent = "交集 → ['tomatoes','garlic']";
    }, spd(600));
    State.setTimeout(() => {
        explain('② union 并集：两集合所有元素，自动去重。', 'info');
        codeHL([8, 9, 10]);
        for (let j = 0; j < 5; j++) cellState('ds3so', j, 'change');
        if ($('ds3-msg')) $('ds3-msg').textContent = "并集 → 全部唯一食材";
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ difference 差集：在 italian 但不在 mexican。', 'info');
        codeHL([12, 13, 14]); cellState('ds3so', 0, 'key');
        cellState('ds3so', 1, 'idle'); cellState('ds3so', 2, 'idle');
        cellState('ds3so', 3, 'default'); cellState('ds3so', 4, 'default');
        if ($('ds3-msg')) $('ds3-msg').textContent = "差集 → 仅意式独有";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ symmetricDifference 对称差、isDisjointFrom 判不相交。', 'info');
        codeHL([17, 18]);
        if ($('ds3-msg')) $('ds3-msg').textContent = "isDisjointFrom → false";
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 这些集合运算与数学集合一致，配数组转换非常实用。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-23 Map 基础 ====================
Simulators.mapsFundamentals = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Map 基础 =====', 'info');
    explain('任意类型作键的键值映射，set/get/has/delete 操作。', 'info');
    setMetrics('0', '-', 'Map');

    viz(`<div style="padding:18px">
        <div style="color:var(--text-dim);font-size:12px;margin-bottom:6px;text-align:center">rest = new Map() 的键值对</div>
        ${memCells('ds3mf', [
            { name: "'name'", value: '?', kind: 'String键' },
            { name: '1', value: '?', kind: 'Number键' },
            { name: 'true', value: '?', kind: 'Boolean键' }
        ])}
        <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">键可以是任意类型</div>
    </div>`);

    State.setTimeout(() => {
        explain('① set(key, value) 添加键值对，键类型不限。', 'info');
        codeHL([5, 6]); memValue('ds3mf', 0, "'Classico'"); memState('ds3mf', 0, 'change');
        memValue('ds3mf', 1, "'Firenze'"); memState('ds3mf', 1, 'change');
    }, spd(600));
    State.setTimeout(() => {
        explain('② set 返回更新后的 map，可链式连续调用。', 'info');
        codeHL([7, 8]); memValue('ds3mf', 2, "'We are open'"); memState('ds3mf', 2, 'current');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ get(key) 按键读取；键的数据类型必须严格一致。', 'info');
        codeHL([11, 12]); memState('ds3mf', 1, 'key');
        if ($('ds3-msg')) $('ds3-msg').textContent = "get(1) → 'Firenze'，get('1') → undefined";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 布尔值作键的妙用 + has/delete/size 管理映射。', 'info');
        codeHL([16, 18, 19, 20]); memState('ds3mf', 2, 'done');
        if ($('ds3-msg')) $('ds3-msg').textContent = "用 true/false 键直接取营业状态";
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ Map 比对象更适合纯键值存储，键可为任意类型。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-24 Map 迭代 ====================
Simulators.mapsIteration = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Map 迭代 =====', 'info');
    explain('从「数组的数组」构造 Map 并遍历；对象与 Map 可互转。', 'info');
    setMetrics('0', '-', 'Map 迭代');

    viz(`<div style="padding:18px">
        ${memCells('ds3mi', [
            { name: "'question'", value: '题目' },
            { name: '1', value: 'C' },
            { name: '3', value: 'JavaScript' },
            { name: 'true', value: '答对了' }
        ])}
        <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">小测验 Map</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 用数组的数组直接建 Map，每项是 [键, 值]。', 'info');
        codeHL([2, 3, 4]); memState('ds3mi', 0, 'current'); memState('ds3mi', 1, 'current');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 对象转 Map：Object.entries 的结构正好匹配。', 'info');
        codeHL([12, 13]); memState('ds3mi', 0, 'done');
        if ($('ds3-msg')) $('ds3-msg').textContent = "new Map(Object.entries(obj))";
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ for-of 遍历 Map，每项解构为 [key, value]。', 'info');
        codeHL([17, 18]); memState('ds3mi', 1, 'change'); memState('ds3mi', 2, 'change');
        if ($('ds3-msg')) $('ds3-msg').textContent = "只打印数字键的答案选项";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 用布尔键取反馈；[...map] 又能把 Map 转回数组。', 'info');
        codeHL([21, 22]); memState('ds3mi', 3, 'key');
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ Map 可与对象、数组自由互转，遍历配解构很顺手。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-25 数据结构选型 ====================
Simulators.dataStructureChoice = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 数据结构选型 =====', 'info');
    explain('数组 vs Set vs 对象 vs Map：先看是否需要键值对。', 'info');
    setMetrics('0', '-', '选型');

    viz(`<div style="padding:18px">
        ${memCells('ds3dc', [
            { name: '数组', value: '有序·可重复', kind: '列表' },
            { name: 'Set', value: '唯一值', kind: '列表' },
            { name: '对象', value: '易写·可含方法', kind: '键值' },
            { name: 'Map', value: '任意键·高性能', kind: '键值' }
        ])}
        <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">按需求选对容器</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 第一问：只需简单值列表？→ 数组 或 Set。', 'info');
        codeHL([2, 3, 4]); memState('ds3dc', 0, 'current'); memState('ds3dc', 1, 'current');
        if ($('ds3-msg')) $('ds3-msg').textContent = "有序可重复用数组，仅唯一值用 Set";
    }, spd(600));
    State.setTimeout(() => {
        explain('② 第二问：需要键值对描述值？→ 对象 或 Map。', 'info');
        codeHL([6, 7, 8]); memState('ds3dc', 2, 'change'); memState('ds3dc', 3, 'change');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 需要方法和 this，或处理 JSON，优先用对象。', 'info');
        codeHL(7); memState('ds3dc', 2, 'done');
        if ($('ds3-msg')) $('ds3-msg').textContent = "Map：任意类型键、易迭代、好求 size";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ Web API 返回的 JSON 常是「对象的数组」。', 'info');
        codeHL([11, 12, 13, 14, 15]); memState('ds3dc', 0, 'key');
        if ($('ds3-msg')) $('ds3-msg').textContent = "对象的数组是最常见的数据形态";
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 列表用数组/Set，键值用对象/Map，按场景对号入座。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M3-26 字符串处理 ====================
Simulators.workingWithStrings = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 字符串处理 =====', 'info');
    explain('索引、slice、大小写、replace、split/join、padStart 等方法。', 'info');
    setMetrics('0', '-', '字符串');

    viz(`<div style="padding:18px">
        <div style="color:var(--text-dim);font-size:12px;margin-bottom:6px;text-align:center">airline = 'TAP Air Portugal'</div>
        ${arrayCells('ds3ws', ['T', 'A', 'P', ' ', 'A', 'i', 'r'])}
        <div id="ds3-msg" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">字符串方法返回新串（不可变）</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 字符串可像数组一样按索引取字符、读 length。', 'info');
        codeHL(5); cellState('ds3ws', 0, 'current');
        if ($('ds3-msg')) $('ds3-msg').textContent = "plane[0]='A'，length=16";
    }, spd(600));
    State.setTimeout(() => {
        explain('② indexOf 找位置，slice(start, end) 截取子串。', 'info');
        codeHL([8, 9, 10]); cellState('ds3ws', 0, 'done'); cellState('ds3ws', 1, 'done'); cellState('ds3ws', 2, 'done');
        if ($('ds3-msg')) $('ds3-msg').textContent = "slice(0, indexOf(' ')) → 'TAP'";
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ toUpperCase/trim/replace/split/join 处理文本。', 'info');
        codeHL([13, 16, 17, 18, 19]); cellState('ds3ws', 4, 'change'); cellState('ds3ws', 5, 'change'); cellState('ds3ws', 6, 'change');
        if ($('ds3-msg')) $('ds3-msg').textContent = "split('+') 拆分，join(' ') 拼接";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ startsWith/includes 返回布尔；padStart 补齐位数。', 'info');
        codeHL([22, 23]); cellState('ds3ws', 1, 'key');
        if ($('ds3-msg')) $('ds3-msg').textContent = "'4321'.padStart(8,'*') → '****4321'";
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 字符串是原始值不可变，所有方法都返回新字符串。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
