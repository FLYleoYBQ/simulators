/**
 * 模块八 · 面向对象（原型·类·继承） —— 主面板模拟器
 *
 * 对应章节：第 14 章（OOP：概念、JS 中的 OOP、构造函数与 new、原型、原型继承与
 * 原型链、内置原型、ES6 类、getter/setter、静态方法、Object.create、三种类继承、
 * 私有字段封装、链式方法、类总结）。
 *
 * 契约：每个函数 ≥2 条开场 explain + viz() 结构化可视化 + State.setTimeout 串 ≥3 步
 *       （每步 explain 且 codeHL 点亮对应代码行）+ 收尾 State.setRunning(mod, false)，
 *       explain ≥4 条，DOM 访问前防御，专属 id 用 op8- 前缀。
 *
 * 重点：原型/原型链/继承用 protoChain 演示沿 __proto__ 逐级向上查找（命中层高亮 done）；
 *       构造函数用 callStack/memCells 演示 new 的四步；私有字段演示 # 外部访问报错。
 * 公共助手 spd/viz/setMetrics/memCells/callStack/protoChain/codeHL 见 simulators-common.js。
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M8-01 什么是面向对象编程 ====================
Simulators.whatIsOop = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 什么是面向对象编程 =====', 'info');
    explain('OOP 用「类」作蓝图批量创建对象实例；四大支柱：抽象/封装/继承/多态。', 'info');
    setMetrics('0', '-', 'OOP 思想');

    viz(`<div style="padding:18px">
        <div style="display:flex;gap:18px;align-items:center;justify-content:center">
            <div id="op8-class" style="border:2px dashed var(--purple);border-radius:10px;padding:14px;min-width:150px;text-align:center;transition:all .3s">
                <div style="color:var(--purple);font-size:13px;margin-bottom:6px">📐 class User（蓝图）</div>
                <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim)">属性 + 方法</div>
            </div>
            <div style="color:var(--text-dim);font-size:20px">→ new →</div>
            <div id="op8-inst" style="border:1px solid var(--border);border-radius:10px;padding:14px;min-width:150px;text-align:center;opacity:.4;transition:all .3s">
                <div style="color:var(--green);font-size:13px;margin-bottom:6px">🏠 user（实例）</div>
                <div id="op8-inst-data" style="font-family:var(--mono);font-size:11px;color:var(--text-dim)">等待创建...</div>
            </div>
        </div>
        <div id="op8-pillars" style="display:flex;gap:8px;justify-content:center;margin-top:18px"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① 类是抽象计划：把数据（属性）与行为（方法）打包进一个蓝图。', 'info');
        codeHL([3, 4, 5]);
        if ($('op8-class')) $('op8-class').style.background = 'rgba(168,85,247,.15)';
    }, spd(600));
    State.setTimeout(() => {
        explain('② login / sendMessage 是行为（方法），描述对象能做什么。', 'info');
        codeHL([9, 12]);
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 用 new 从类创建实例（instantiation），实例才有真实数据。', 'info');
        codeHL(16);
        if ($('op8-inst')) { $('op8-inst').style.opacity = '1'; $('op8-inst').style.borderColor = 'var(--green)'; }
        if ($('op8-inst-data')) { $('op8-inst-data').textContent = "username: 'jonas'"; $('op8-inst-data').style.color = 'var(--green)'; }
        setMetrics('1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 四大支柱：抽象（隐藏细节）、封装、继承、多态。', 'info');
        codeHL(18);
        if ($('op8-pillars')) {
            ['抽象', '封装', '继承', '多态'].forEach(p => {
                const e = document.createElement('div');
                e.style.cssText = 'border:1px solid var(--blue);border-radius:6px;padding:6px 12px;font-size:12px;color:var(--blue)';
                e.textContent = p;
                $('op8-pillars').appendChild(e);
            });
        }
        setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ OOP 用对象组织代码，避免「面条式代码」，便于维护与扩展。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M8-02 JS 中的 OOP（原型） ====================
Simulators.oopInJs = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== JS 中的 OOP（原型） =====', 'info');
    explain('JS 用原型实现 OOP：对象通过原型链委托访问方法，如 map 来自 Array.prototype。', 'info');
    setMetrics('0', '-', '原型委托');

    viz(`<div style="padding:14px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:10px">num.map() 为何可用？沿原型链委托查找</div>
        ${protoChain('op8', ['num = [1,2,3,4]', 'Array.prototype（含 map）', 'Object.prototype', 'null'])}
        <div id="op8-out" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">等待调用 num.map(...)</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 创建数组 num——它本身并没有 map 方法。', 'info');
        codeHL(3); protoState('op8', 0, 'current');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 调用 num.map()，JS 在 num 自身找不到 map，沿 __proto__ 向上找。', 'info');
        codeHL(6); protoState('op8', 0, 'compare');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 在 Array.prototype 上找到了 map——这就是原型继承（委托）。', 'info');
        codeHL(10); protoState('op8', 0, 'default'); protoState('op8', 1, 'done');
        if ($('op8-out')) { $('op8-out').textContent = 'num.map(v=>v*2) → [2, 4, 6, 8]'; $('op8-out').style.color = 'var(--green)'; }
        setMetrics('1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 实现 OOP 有三种方式：构造函数 / ES6 类 / Object.create。', 'info');
        codeHL(13); setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 对象把行为「委托」给原型，这是 JS 面向对象的核心机制。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M8-03 构造函数与 new 运算符 ====================
Simulators.constructorFunctions = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 构造函数与 new 运算符 =====', 'info');
    explain('new 调用构造函数时执行四步：建空对象→绑定 this→连接原型→返回对象。', 'info');
    setMetrics('0', '-', 'new 四步');

    viz(`<div style="padding:14px">
        <div style="display:flex;gap:16px">
            <div style="flex:1">
                ${callStack('op8')}
            </div>
            <div style="flex:1.2">
                <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px;text-align:center">新对象 this</div>
                ${memCells('op8', [{ name: 'firstName', value: '?' }, { name: 'birthYear', value: '?' }])}
            </div>
        </div>
        <div id="op8-step" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">new Person('Jonas', 1991)</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 第一步：new 立即创建一个新的空对象 {}。', 'info');
        codeHL(14); stackPush('op8', 'new Person()', 'var(--blue)');
        if ($('op8-step')) $('op8-step').textContent = '① 创建空对象 {}';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 第二步：函数被调用，this 指向这个新空对象。', 'info');
        codeHL([3, 4]); stackPush('op8', 'Person 执行上下文 (this={})', 'var(--green)');
        if ($('op8-step')) $('op8-step').textContent = '② this = 新空对象';
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 函数体在 this 上设置实例属性 firstName / birthYear。', 'info');
        codeHL([5, 6]);
        memValue('op8', 0, "'Jonas'"); memState('op8', 0, 'change');
        memValue('op8', 1, '1991'); memState('op8', 1, 'change');
        setMetrics('1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 第三步连接原型、第四步自动返回该对象，存入 jonas。', 'info');
        codeHL([12, 13]); stackPop('op8');
        memState('op8', 0, 'done'); memState('op8', 1, 'done');
        if ($('op8-step')) { $('op8-step').textContent = '④ 返回对象 → jonas（instanceof Person 为 true）'; $('op8-step').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 箭头函数没有自己的 this，不能作构造函数；约定构造函数首字母大写。', 'success');
        codeHL(16); stackPop('op8');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M8-04 原型 ====================
Simulators.prototypes = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 原型 =====', 'info');
    explain('方法挂到构造函数的 prototype 上，所有实例共享同一份，避免重复拷贝。', 'info');
    setMetrics('0', '-', '方法共享');

    viz(`<div style="padding:14px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:10px">jonas 沿 __proto__ 找到共享的 calcAge</div>
        ${protoChain('op8', ['jonas {firstName, birthYear}', 'Person.prototype（含 calcAge）', 'Object.prototype', 'null'])}
        <div id="op8-out" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① 把 calcAge 挂到 Person.prototype 上，而不是每个实例自身。', 'info');
        codeHL([8, 9, 10]); protoState('op8', 1, 'key');
    }, spd(600));
    State.setTimeout(() => {
        explain('② jonas.calcAge()：自身没有 calcAge，沿 __proto__ 向上查找。', 'info');
        codeHL(13); protoState('op8', 0, 'compare');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 在 Person.prototype 命中 calcAge，jonas.__proto__ === Person.prototype。', 'info');
        codeHL(14); protoState('op8', 0, 'default'); protoState('op8', 1, 'done');
        if ($('op8-out')) { $('op8-out').textContent = 'calcAge() → 46（共享方法，仅一份拷贝）'; $('op8-out').style.color = 'var(--green)'; }
        setMetrics('1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 原型上也能放共享属性 species；hasOwnProperty 区分自身/继承属性。', 'info');
        codeHL([17, 18, 19]);
        if ($('op8-out')) $('op8-out').textContent = "hasOwnProperty('species') → false（来自原型）";
        setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 原型让上千个实例共用一份方法，是 JS 高性能 OOP 的关键。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M8-05 原型继承与原型链 ====================
Simulators.prototypalInheritance = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 原型继承与原型链 =====', 'info');
    explain('实例 __proto__ 指向构造函数 prototype；找不到属性就沿链逐级向上查找。', 'info');
    setMetrics('0', '-', '原型链查找');

    viz(`<div style="padding:14px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:10px">jonas.hasOwnProperty(...) 的查找路径</div>
        ${protoChain('op8', ['jonas', 'Person.prototype（calcAge）', 'Object.prototype（hasOwnProperty）', 'null'])}
        <div id="op8-out" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① jonas.calcAge()：自身找不到，进入第一层 __proto__。', 'info');
        codeHL(13); protoState('op8', 0, 'compare');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 在 Person.prototype 命中 calcAge（第一层原型）。', 'info');
        codeHL([6, 7, 8]); protoState('op8', 0, 'default'); protoState('op8', 1, 'done');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ jonas → Person.prototype → Object.prototype → null：链的全貌。', 'info');
        codeHL([16, 17, 18]);
        protoState('op8', 1, 'default'); protoState('op8', 2, 'current'); protoState('op8', 3, 'idle');
        if ($('op8-out')) $('op8-out').textContent = '__proto__.__proto__.__proto__ === null';
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ Person.prototype.constructor 指回 Person 自身。', 'info');
        codeHL(19); protoState('op8', 2, 'default'); protoState('op8', 1, 'key');
        if ($('op8-out')) { $('op8-out').textContent = 'prototype.constructor === Person → true'; $('op8-out').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 原型链类似作用域链，但查找的是对象的属性与方法。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M8-06 内置对象的原型继承 ====================
Simulators.prototypalInheritanceBuiltins = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 内置对象的原型继承 =====', 'info');
    explain('数组等内置对象同样走原型链，方法来自 Array.prototype；可（谨慎）扩展原型。', 'info');
    setMetrics('0', '-', '内置原型');

    viz(`<div style="padding:14px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:10px">arr 的原型链：内置方法都来自原型</div>
        ${protoChain('op8', ['arr = [3,6,6,5,...]', 'Array.prototype（filter/map/unique）', 'Object.prototype', 'null'])}
        <div id="op8-out" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① 字面量 [..] 等价于 new Array(..)，arr.__proto__ === Array.prototype。', 'info');
        codeHL([2, 5]); protoState('op8', 0, 'current');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 所有数组方法（filter/map...）都定义在 Array.prototype 上。', 'info');
        codeHL(6); protoState('op8', 0, 'default'); protoState('op8', 1, 'done');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 可给 Array.prototype 添加 unique，所有数组都会继承它。', 'warn');
        codeHL([9, 10, 11]); protoState('op8', 1, 'key');
        if ($('op8-out')) $('op8-out').textContent = 'arr.unique() → [3, 6, 5, 9]';
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ DOM 元素、函数本质都是对象，原型链可深达 6~7 层。', 'info');
        codeHL([15, 16]); protoState('op8', 1, 'default'); protoState('op8', 2, 'current');
        if ($('op8-out')) { $('op8-out').textContent = 'h1 → HTMLHeadingElement → ... → EventTarget → Object'; $('op8-out').style.color = 'var(--blue)'; }
        setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('⚠️ 扩展内置原型在团队/库中是坏习惯：可能与未来标准方法冲突。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M8-07 ES6 类 ====================
Simulators.es6Classes = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== ES6 类 =====', 'info');
    explain('class 是构造函数 + 原型的语法糖：方法自动挂到 prototype 上。', 'info');
    setMetrics('0', '-', '类语法糖');

    viz(`<div style="padding:14px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:10px">类的方法自动进入 PersonCl.prototype</div>
        ${protoChain('op8', ['jessica {fullName, birthYear}', 'PersonCl.prototype（calcAge/greet）', 'Object.prototype', 'null'])}
        <div id="op8-out" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① constructor 里设置实例属性（与构造函数中的 this 赋值一致）。', 'info');
        codeHL([3, 4, 5]); protoState('op8', 0, 'current');
    }, spd(600));
    State.setTimeout(() => {
        explain('② calcAge / greet 写在类体里，自动挂到 PersonCl.prototype。', 'info');
        codeHL([9, 12]); protoState('op8', 1, 'key');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ new PersonCl(...) 创建实例；jessica.__proto__ === PersonCl.prototype。', 'info');
        codeHL([17, 19]); protoState('op8', 0, 'default'); protoState('op8', 1, 'done');
        if ($('op8-out')) { $('op8-out').textContent = 'jessica.calcAge() → 41（方法在原型上）'; $('op8-out').style.color = 'var(--green)'; }
        setMetrics('1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 三个要点：类不提升、是一等公民、类体始终严格模式执行。', 'info');
        codeHL(20); setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 类只是更漂亮的写法，背后仍是原型继承，务必先理解原型。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M8-08 setter 与 getter ====================
Simulators.settersGetters = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== setter 与 getter =====', 'info');
    explain('用 get/set 把方法当属性访问，可做计算与数据校验。', 'info');
    setMetrics('0', '-', '存取器');

    viz(`<div style="padding:18px">
        ${memCells('op8', [{ name: '_fullName', value: '?', kind: 'set 校验后' }, { name: 'age (get)', value: '?', kind: '计算属性' }])}
        <div id="op8-out" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">观察 getter / setter</div>
    </div>`);

    State.setTimeout(() => {
        explain('① getter：get age() 让我们像读属性一样得到计算值。', 'info');
        codeHL([8, 9, 10]); memState('op8', 1, 'current');
    }, spd(600));
    State.setTimeout(() => {
        explain('② new 时给 fullName 赋值，触发 setter 做校验（必须含空格）。', 'info');
        codeHL([3, 13, 14]); memState('op8', 0, 'compare');
        if ($('op8-out')) $('op8-out').textContent = "set fullName('Jessica Davis') → 含空格 ✓";
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 与已有属性同名时约定存到 _fullName，再用 getter 读回。', 'info');
        codeHL([14, 17, 18]); memValue('op8', 0, "'Jessica Davis'"); memState('op8', 0, 'change');
        setMetrics('1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 读取时像属性一样：jessica.age、jessica.fullName。', 'info');
        codeHL([23, 24]); memValue('op8', 1, '41'); memState('op8', 1, 'done'); memState('op8', 0, 'done');
        if ($('op8-out')) { $('op8-out').textContent = 'jessica.age → 41 ; jessica.fullName → Jessica Davis'; $('op8-out').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 存取器在创建对象时做校验非常有用，外观上仍是普通属性。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M8-09 静态方法 ====================
Simulators.staticMethods = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 静态方法 =====', 'info');
    explain('static 方法挂在类/构造函数本身，而非实例原型，如 Array.from。', 'info');
    setMetrics('0', '-', '静态方法');

    viz(`<div style="padding:18px">
        <div style="display:flex;gap:16px;justify-content:center">
            <div id="op8-ctor" style="flex:1;border:2px solid var(--purple);border-radius:10px;padding:14px;text-align:center;transition:all .3s">
                <div style="color:var(--purple);font-size:13px;margin-bottom:6px">Person / PersonCl（类本身）</div>
                <div id="op8-ctor-m" style="font-family:var(--mono);font-size:11px;color:var(--text-dim)">hey()？</div>
            </div>
            <div id="op8-inst" style="flex:1;border:1px solid var(--border);border-radius:10px;padding:14px;text-align:center;transition:all .3s">
                <div style="color:var(--green);font-size:13px;margin-bottom:6px">jonas（实例）</div>
                <div id="op8-inst-m" style="font-family:var(--mono);font-size:11px;color:var(--text-dim)">hey()？</div>
            </div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① 把 hey 直接挂到构造函数 Person 上，成为静态方法。', 'info');
        codeHL([8, 9, 10]);
        if ($('op8-ctor')) $('op8-ctor').style.background = 'rgba(168,85,247,.15)';
        if ($('op8-ctor-m')) { $('op8-ctor-m').textContent = 'Person.hey() ✓'; $('op8-ctor-m').style.color = 'var(--green)'; }
    }, spd(600));
    State.setTimeout(() => {
        explain('② 实例无法调用静态方法：jonas.hey() 报错（不在其原型上）。', 'warn');
        codeHL([11, 12]);
        if ($('op8-inst')) $('op8-inst').style.borderColor = 'var(--pink)';
        if ($('op8-inst-m')) { $('op8-inst-m').textContent = 'jonas.hey() ❌ 不是函数'; $('op8-inst-m').style.color = 'var(--pink)'; }
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 类里用 static 关键字声明静态方法，更简洁。', 'info');
        codeHL([17, 18, 19]);
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 调用 PersonCl.hey()；this 指向整个类。内置 Array.from 同理。', 'info');
        codeHL(21);
        if ($('op8-ctor-m')) $('op8-ctor-m').textContent = 'PersonCl.hey() ✓ / Array.from()';
        setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 静态方法常作与类相关的工具/辅助函数，不需要实例数据。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M8-10 Object.create ====================
Simulators.objectCreate = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Object.create =====', 'info');
    explain('Object.create 直接指定原型创建对象，无需构造函数/prototype/new。', 'info');
    setMetrics('0', '-', '纯原型继承');

    viz(`<div style="padding:14px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:10px">手动把 steven 的原型设为 PersonProto</div>
        ${protoChain('op8', ['steven {name, birthYear}', 'PersonProto（calcAge/init）', 'Object.prototype', 'null'])}
        <div id="op8-out" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① 先准备一个普通对象 PersonProto，放上要共享的方法。', 'info');
        codeHL([2, 3, 4, 5]); protoState('op8', 1, 'key');
    }, spd(600));
    State.setTimeout(() => {
        explain('② Object.create(PersonProto) 返回新对象，其原型就是 PersonProto。', 'info');
        codeHL(14); protoState('op8', 0, 'current');
        if ($('op8-out')) $('op8-out').textContent = 'steven.__proto__ === PersonProto → true';
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 手动赋属性后即可委托调用 steven.calcAge()。', 'info');
        codeHL([15, 16, 17]); protoState('op8', 0, 'default'); protoState('op8', 1, 'done');
        if ($('op8-out')) { $('op8-out').textContent = 'steven.calcAge() → 35（沿原型找到）'; $('op8-out').style.color = 'var(--green)'; }
        setMetrics('1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 更优雅：写个 init 方法编程式初始化（非构造函数，无 new）。', 'info');
        codeHL([20, 21, 22]); setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ Object.create 最直白地链接原型，是后续类间继承的基石。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M8-11 类间继承：构造函数方式 ====================
Simulators.inheritanceConstructor = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 类间继承：构造函数方式 =====', 'info');
    explain('用 Parent.call(this) 借用父构造 + Object.create 串联两层 prototype。', 'info');
    setMetrics('0', '-', 'ES5 继承');

    viz(`<div style="padding:14px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:10px">mike 沿链查找 calcAge（在父原型上）</div>
        ${protoChain('op8', ['mike {firstName, course}', 'Student.prototype（introduce）', 'Person.prototype（calcAge）', 'Object.prototype'])}
        <div id="op8-out" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① Student 里用 Person.call(this, ...) 借用父构造，复用属性赋值。', 'info');
        codeHL([11, 12, 13]); protoState('op8', 0, 'current');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 关键：Student.prototype = Object.create(Person.prototype) 串联两层。', 'info');
        codeHL([17, 18]); protoState('op8', 1, 'key'); protoState('op8', 2, 'key');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 在子原型上加 introduce（必须在 Object.create 之后，否则被覆盖）。', 'info');
        codeHL([20, 21, 22]); protoState('op8', 1, 'done');
        if ($('op8-out')) $('op8-out').textContent = 'mike.introduce() → 子原型命中';
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ mike.calcAge()：子原型没有，再向上到 Person.prototype 命中。', 'info');
        codeHL(26); protoState('op8', 1, 'default'); protoState('op8', 2, 'done');
        if ($('op8-out')) { $('op8-out').textContent = 'mike.calcAge() → 17（继承自父类，instanceof Person）'; $('op8-out').style.color = 'var(--green)'; }
        setMetrics('1');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 别忘了修正 Student.prototype.constructor 指回 Student。', 'success');
        codeHL(18); setMetrics('2');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M8-12 类间继承：ES6 类方式 ====================
Simulators.inheritanceEs6 = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 类间继承：ES6 类方式 =====', 'info');
    explain('extends 自动建立原型链，super 调用父类构造与方法，必须最先调用。', 'info');
    setMetrics('0', '-', '现代继承');

    viz(`<div style="padding:14px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:10px">extends 自动串联原型链；多态重写 calcAge</div>
        ${protoChain('op8', ['martha {fullName, course}', 'StudentCl.prototype（introduce/calcAge*）', 'PersonCl.prototype（calcAge）', 'Object.prototype'])}
        <div id="op8-out" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① class StudentCl extends PersonCl：一行就自动建立原型链。', 'info');
        codeHL(13); protoState('op8', 1, 'key'); protoState('op8', 2, 'key');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 构造里 super(...) 必须最先调用，它负责创建子类的 this。', 'info');
        codeHL([14, 15, 16, 17]); protoState('op8', 0, 'current');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 多态：子类重写同名 calcAge，会遮蔽（覆盖）父类的版本。', 'info');
        codeHL([22, 23, 24]); protoState('op8', 1, 'done');
        if ($('op8-out')) $('op8-out').textContent = "martha.calcAge() → 子类版本优先命中";
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ martha.introduce() 在子原型命中；若无重写则用父类 calcAge。', 'info');
        codeHL([28, 29, 30]); protoState('op8', 0, 'default'); protoState('op8', 1, 'default'); protoState('op8', 2, 'done');
        if ($('op8-out')) { $('op8-out').textContent = 'introduce 子原型命中；未重写则查到 PersonCl.prototype'; $('op8-out').style.color = 'var(--green)'; }
        setMetrics('1');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ extends + super 是现代 JS 最常用的继承写法，简洁清晰。', 'success');
        setMetrics('2');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M8-13 类间继承：Object.create 方式 ====================
Simulators.inheritanceObjectCreate = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 类间继承：Object.create 方式 =====', 'info');
    explain('手动用 Object.create 在链中插入一层，把对象逐级链接起来。', 'info');
    setMetrics('0', '-', '继承本质');

    viz(`<div style="padding:14px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:10px">jay → StudentProto → PersonProto → Object.prototype</div>
        ${protoChain('op8', ['jay {firstName, course}', 'StudentProto（init/introduce）', 'PersonProto（calcAge/init）', 'Object.prototype'])}
        <div id="op8-out" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center"></div>
    </div>`);

    State.setTimeout(() => {
        explain('① StudentProto = Object.create(PersonProto)：在中间插入一层原型。', 'info');
        codeHL(13); protoState('op8', 1, 'key'); protoState('op8', 2, 'key');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 子级 init 用 PersonProto.init.call(this,...) 复用父级初始化。', 'info');
        codeHL([14, 15, 16]); protoState('op8', 1, 'current');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ jay = Object.create(StudentProto)，再用 init 设置属性。', 'info');
        codeHL([23, 24]); protoState('op8', 0, 'current'); protoState('op8', 1, 'default');
        if ($('op8-out')) $('op8-out').textContent = 'jay.introduce() → StudentProto 命中';
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ jay.calcAge()：逐级向上到 PersonProto 命中。', 'info');
        codeHL([25, 26]); protoState('op8', 0, 'default'); protoState('op8', 1, 'done'); protoState('op8', 2, 'done');
        if ($('op8-out')) { $('op8-out').textContent = 'jay.calcAge() → 27（沿链找到 PersonProto）'; $('op8-out').style.color = 'var(--green)'; }
        setMetrics('1');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 没有构造函数、prototype、new——只是对象互相链接，最纯粹。', 'success');
        setMetrics('2');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M8-14 封装：私有类字段与方法 ====================
Simulators.encapsulationPrivate = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 封装：私有类字段与方法 =====', 'info');
    explain('# 前缀声明真正私有的字段/方法，外部访问会直接报错（数据保护）。', 'info');
    setMetrics('0', '-', '数据封装');

    viz(`<div style="padding:18px">
        ${memCells('op8', [
            { name: 'owner', value: "'Jonas'", kind: '公有' },
            { name: '#movements', value: '[]', kind: '私有' },
            { name: '#pin', value: '1111', kind: '私有' }
        ])}
        <div id="op8-out" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">外部访问私有字段会怎样？</div>
    </div>`);

    State.setTimeout(() => {
        explain('① locale 是公有字段；#movements / #pin 是私有字段（# 前缀）。', 'info');
        codeHL([3, 4, 5]); memState('op8', 1, 'key'); memState('op8', 2, 'key');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 公有方法 deposit/getMovements 构成对外的公共接口（API）。', 'info');
        codeHL([14, 15]); memState('op8', 0, 'current');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ #approveLoan 是私有方法，仅类内部 requestLoan 可调用。', 'info');
        codeHL([18, 19, 20]); memState('op8', 2, 'change');
        if ($('op8-out')) $('op8-out').textContent = 'requestLoan 内部调用 #approveLoan ✓';
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 外部 acc1.#movements 直接抛错：私有字段只能在类内访问。', 'warn');
        codeHL(26); memState('op8', 1, 'change');
        if ($('op8-out')) { $('op8-out').textContent = "acc1.#movements ❌ 报错：私有字段只能在所属类中访问"; $('op8-out').style.color = 'var(--pink)'; }
        setMetrics('1');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 只暴露小巧的公共接口、隐藏内部状态，可避免外部误改导致的 bug。', 'success');
        codeHL(27); memState('op8', 1, 'done'); setMetrics('2');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M8-15 链式方法 ====================
Simulators.chainingMethods = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 链式方法 =====', 'info');
    explain('方法末尾 return this，即可像数组方法那样连续链式调用。', 'info');
    setMetrics('0', '-', '流式 API');

    viz(`<div style="padding:18px">
        <div id="op8-chain" style="text-align:center;font-family:var(--mono);font-size:13px;color:var(--blue);margin-bottom:14px">acc1.deposit(300).withdraw(100).deposit(50).withdraw(40)</div>
        ${arrayCells('op8m', ['?', '?', '?', '?'], { showIndex: false })}
        <div id="op8-out" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">每个方法返回 this → acc1</div>
    </div>`);

    State.setTimeout(() => {
        explain('① deposit 末尾 return this，返回账户对象自身。', 'info');
        codeHL([6, 7, 8]); cellState('op8m', 0, 'current'); cellValue('op8m', 0, '300');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 上一步返回 acc1，于是能继续 .withdraw(100)（同样 return this）。', 'info');
        codeHL([10, 11, 12]); cellState('op8m', 0, 'done'); cellState('op8m', 1, 'current'); cellValue('op8m', 1, '-100');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 链条继续：.deposit(50).withdraw(40)，每步都得到 acc1。', 'info');
        codeHL(21); cellState('op8m', 1, 'done');
        cellState('op8m', 2, 'change'); cellValue('op8m', 2, '50');
        cellState('op8m', 3, 'change'); cellValue('op8m', 3, '-40');
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ getMovements 返回数组而非 this，所以它不可链（只能放末尾）。', 'info');
        codeHL([14, 15]); cellState('op8m', 2, 'done'); cellState('op8m', 3, 'done');
        if ($('op8-out')) { $('op8-out').textContent = 'getMovements() → [300, -100, 50, -40]'; $('op8-out').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 链式调用让设置类方法连成流式 API，常见于各类库的设计。', 'success');
        codeHL(22);
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M8-16 ES6 类总结 ====================
Simulators.es6ClassesSummary = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== ES6 类总结 =====', 'info');
    explain('汇总类的字段、方法、继承、封装、存取器、静态等全部要点。', 'info');
    setMetrics('0', '-', 'OOP 复习');

    viz(`<div style="padding:14px">
        <div style="display:flex;flex-direction:column;gap:7px">
            <div id="op8-f0" style="padding:7px 12px;border:1px solid var(--border);border-radius:6px;font-size:12px;transition:all .25s">① extends + super：继承（自动串原型链）</div>
            <div id="op8-f1" style="padding:7px 12px;border:1px solid var(--border);border-radius:6px;font-size:12px;transition:all .25s">② 公有字段 / 私有字段(#) / 静态字段(static)</div>
            <div id="op8-f2" style="padding:7px 12px;border:1px solid var(--border);border-radius:6px;font-size:12px;transition:all .25s">③ 公有方法 / 私有方法(#) / 静态方法(static)</div>
            <div id="op8-f3" style="padding:7px 12px;border:1px solid var(--border);border-radius:6px;font-size:12px;transition:all .25s">④ getter / setter（_ 命名约定）</div>
        </div>
        <div id="op8-out" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">类的特性全景</div>
    </div>`);

    State.setTimeout(() => {
        explain('① extends 建立继承，constructor 里 super 必须最先调用。', 'info');
        codeHL([2, 7, 8]);
        if ($('op8-f0')) { $('op8-f0').style.background = 'rgba(168,85,247,.18)'; $('op8-f0').style.borderColor = 'var(--purple)'; }
    }, spd(600));
    State.setTimeout(() => {
        explain('② 字段三类：公有字段、私有字段 #、静态公有字段 static。', 'info');
        codeHL([3, 4, 5]);
        if ($('op8-f1')) { $('op8-f1').style.background = 'rgba(0,229,255,.15)'; $('op8-f1').style.borderColor = 'var(--blue)'; }
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 方法三类：公有方法、私有方法 #、静态方法 static（仅类可用）。', 'info');
        codeHL([12, 15, 20]);
        if ($('op8-f2')) { $('op8-f2').style.background = 'rgba(34,197,94,.15)'; $('op8-f2').style.borderColor = 'var(--green)'; }
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 存取器 get/set：把方法当属性用，同名属性约定加 _ 前缀。', 'info');
        codeHL([17, 18]);
        if ($('op8-f3')) { $('op8-f3').style.background = 'rgba(234,179,8,.15)'; $('op8-f3').style.borderColor = 'var(--yellow)'; }
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 牢记：类是构造函数语法糖、不提升、是一等公民、类体严格模式执行。', 'success');
        codeHL(24);
        State.setRunning(mod, false);
    }, spd(5000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
