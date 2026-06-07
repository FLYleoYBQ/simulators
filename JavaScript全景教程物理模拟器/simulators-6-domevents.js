/**
 * 模块六 · DOM 操作与事件 —— 主面板模拟器
 *
 * 对应章节：第 07 章（DOM 入门 · Guess My Number / Modal）+ 第 13 章（Bankist Website）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染动画。
 *
 * 契约：State.setTimeout 串联 ≥3 步、explain ≥4 条、每步 codeHL 点亮对应代码行、
 *       收尾 State.setRunning('domevents', false)，DOM 访问前防御，专属 id 用 de6- 前缀。
 *       事件传播 / 委托 / 遍历用公共助手 domTree + domState 演示沿父子节点传播。
 *
 * 公共助手 spd/viz/setMetrics/domTree/domState/memCells/arrayCells/codeHL 见 simulators-common.js。
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M6-01 什么是 DOM 与 DOM 操作 ====================
Simulators.whatIsDom = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 什么是 DOM 与 DOM 操作 =====', 'info');
    explain('DOM 是 HTML 的对象化树形表示，浏览器加载页面时自动构建。', 'info');
    explain('document 是这棵树的入口对象，位于最顶端。', 'info');
    setMetrics('0', '-', 'DOM 树');

    viz(`<div style="padding:14px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:10px">浏览器为 HTML 构建的 DOM 树</div>
        ${domTree('de6', [
            { tag: 'document', depth: 0 },
            { tag: 'html', depth: 1 },
            { tag: 'head', depth: 2 },
            { tag: 'body', depth: 2 },
            { tag: 'section', id: 'section--1', depth: 3 },
            { tag: 'p', depth: 4 }
        ])}
        <div id="de6-out" style="margin-top:12px;padding:10px;background:#000;border-radius:6px;font-family:var(--mono);font-size:12px;color:var(--green);min-height:20px">控制台：</div>
    </div>`);

    State.setTimeout(() => {
        explain('① document 是入口对象，由它开始访问整棵 DOM 树。', 'info');
        codeHL(3); domState('de6', 0, 'key');
    }, spd(600));
    State.setTimeout(() => {
        explain('② document.querySelector 沿树查找元素，读取其 textContent。', 'info');
        codeHL(6); domState('de6', 4, 'current'); domState('de6', 5, 'current');
        if ($('de6-out')) $('de6-out').textContent = "控制台：Start guessing...";
        setMetrics('1', '1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ HTML 里的每个元素、文本、注释都会成为树上的一个节点。', 'info');
        codeHL([1, 2]); for (let i = 0; i < 6; i++) domState('de6', i, 'done');
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ DOM 并非 JS 语言本身，而是浏览器实现的 Web API。', 'info');
        codeHL([9, 10, 11]);
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 通过 DOM，JS 才能读写页面内容、样式与结构。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-02 选择与操作元素 ====================
Simulators.selectingManipulating = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 选择与操作元素 =====', 'info');
    explain('querySelector 选元素；textContent 读写普通文本，value 读写输入框。', 'info');
    setMetrics('0', '-', '选择/读写');

    viz(`<div style="padding:18px">
        ${memCells('de6s', [
            { name: '.message', value: 'Start guessing', kind: 'text' },
            { name: '.number', value: '?', kind: 'text' },
            { name: '.guess', value: '(空)', kind: 'value' }
        ])}
        <div id="de6-msg" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">读取与写入演示</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 读取内容：querySelector(\'.message\').textContent。', 'info');
        codeHL(3); memState('de6s', 0, 'current');
        if ($('de6-msg')) $('de6-msg').textContent = "读取 → 'Start guessing'";
    }, spd(600));
    State.setTimeout(() => {
        explain('② 写入内容：用 = 把 textContent 赋为新值。', 'info');
        codeHL(6); memValue('de6s', 0, '🎉 Correct!'); memState('de6s', 0, 'change');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 普通元素（.number/.score）同样用 textContent 写入数字。', 'info');
        codeHL([9, 10]); memValue('de6s', 1, '13'); memState('de6s', 1, 'change');
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 输入框 <input> 特殊：要用 value 读写它的值。', 'info');
        codeHL([13, 14]); memValue('de6s', 2, '23'); memState('de6s', 2, 'done');
        if ($('de6-msg')) $('de6-msg').textContent = "input.value = 23";
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 记牢：文本用 textContent，输入框用 value。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-03 处理点击事件 ====================
Simulators.handlingClick = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 处理点击事件 =====', 'info');
    explain('addEventListener(\'click\', fn)：点击元素时执行回调（事件处理器）。', 'info');
    setMetrics('0', '-', '点击事件');

    viz(`<div style="padding:18px;text-align:center">
        <div id="de6-btn" style="display:inline-block;padding:12px 26px;border:2px solid var(--blue);border-radius:8px;font-family:var(--mono);font-size:14px;color:var(--blue);transition:all .25s">Check 按钮</div>
        <div style="margin-top:18px;color:var(--text-dim);font-size:12px">↓ 点击触发回调</div>
        <div id="de6-out" style="margin-top:12px;padding:12px;background:#000;border-radius:6px;font-family:var(--mono);font-size:13px;color:var(--green);min-height:22px">控制台：</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 先选中事件发生的元素：.check 按钮。', 'info');
        codeHL(5); if ($('de6-btn')) $('de6-btn').style.background = 'rgba(0,229,255,.15)';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 用户点击 → JS 引擎调用回调函数。', 'info');
        codeHL(5);
        if ($('de6-btn')) { $('de6-btn').style.borderColor = 'var(--green)'; $('de6-btn').style.color = 'var(--green)'; $('de6-btn').textContent = '✓ 已点击'; }
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 回调里读取输入框值并转数字：界面取值通常是字符串。', 'info');
        codeHL([7, 8]);
        if ($('de6-out')) $('de6-out').textContent = "控制台：5 'number'";
        setMetrics('1', '1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 第一个场景：没有输入时给出提示。', 'info');
        codeHL([11, 12]);
        if ($('de6-out')) $('de6-out').innerHTML = "控制台：5 'number'<br>⛔️ No number!";
        setMetrics('2', '2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 注意：我们只「传入」函数，不调用它；事件发生时引擎才调用。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-04 操作 CSS 样式 ====================
Simulators.manipulatingCss = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 操作 CSS 样式 =====', 'info');
    explain('element.style.属性名 设置内联样式；属性名用驼峰式，值为带单位的字符串。', 'info');
    setMetrics('0', '-', '样式');

    viz(`<div style="padding:18px">
        <div id="de6-stage" style="border:1px solid var(--border);border-radius:8px;padding:20px;text-align:center;transition:all .35s;background:rgba(0,0,0,.2)">
            <div id="de6-num" style="display:inline-block;padding:10px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:20px;width:80px;transition:all .35s">13</div>
        </div>
        <div id="de6-css" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">style 属性</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 选中 body，设置 backgroundColor（注意驼峰命名）。', 'info');
        codeHL(6); if ($('de6-stage')) $('de6-stage').style.background = 'rgba(96,179,71,.35)';
        if ($('de6-css')) $('de6-css').textContent = "body.style.backgroundColor = '#60b347'";
    }, spd(600));
    State.setTimeout(() => {
        explain('② 设置 .number 的 width，值必须是带单位的字符串。', 'info');
        codeHL(9); if ($('de6-num')) $('de6-num').style.width = '160px';
        if ($('de6-css')) $('de6-css').textContent = ".number.style.width = '30rem'";
        setMetrics('1', '2');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 这些都作为「内联样式」写到元素的 style 属性上。', 'info');
        codeHL([11, 12]); if ($('de6-num')) { $('de6-num').style.borderColor = 'var(--green)'; $('de6-num').style.color = 'var(--green)'; }
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 读回内联样式：style.backgroundColor 能取到刚设的值。', 'info');
        codeHL(13);
        if ($('de6-css')) $('de6-css').textContent = "读取 → 'rgb(96, 179, 71)'";
        setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ style 只能读到内联样式；类里的样式需用 getComputedStyle。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-05 处理键盘事件 ====================
Simulators.handlingKeypress = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 处理键盘事件 =====', 'info');
    explain('键盘是全局事件，监听在 document 上；用 e.key 判断按了哪个键。', 'info');
    setMetrics('0', '-', '键盘事件');

    viz(`<div style="padding:18px">
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
            ${['Q', 'Enter', 'Space', 'Escape'].map((k, i) => `<div id="de6-key-${i}" style="padding:10px 14px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:12px;transition:all .25s">${k}</div>`).join('')}
        </div>
        <div id="de6-out" style="margin-top:16px;padding:12px;background:#000;border-radius:6px;font-family:var(--mono);font-size:13px;color:var(--green);text-align:center;min-height:22px">控制台：</div>
    </div>`);

    State.setTimeout(() => {
        explain('① keydown 监听在 document，任意键都会触发回调。', 'info');
        codeHL(4); for (let i = 0; i < 4; i++) if ($('de6-key-' + i)) $('de6-key-' + i).style.borderColor = 'var(--blue)';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 事件对象 e 携带信息，e.key 是被按下的键名。', 'info');
        codeHL(6);
        if ($('de6-key-1')) { $('de6-key-1').style.background = 'rgba(0,229,255,.18)'; }
        if ($('de6-out')) $('de6-out').textContent = "控制台：e.key = 'Enter'";
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 用 if 判断是否按了 Escape 键。', 'info');
        codeHL(9);
        if ($('de6-key-3')) { $('de6-key-3').style.background = 'rgba(168,85,247,.22)'; $('de6-key-3').style.borderColor = 'var(--purple)'; }
        if ($('de6-out')) $('de6-out').textContent = "控制台：e.key = 'Escape' ✓";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 再判断弹窗可见（不含 hidden 类）才调用 closeModal()。', 'info');
        codeHL([11, 12]);
        if ($('de6-out')) $('de6-out').innerHTML = "控制台：e.key = 'Escape' ✓<br>closeModal()";
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ keydown/keypress/keyup 三种，最常用 keydown。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-06 DOM 的真正工作原理 ====================
Simulators.howDomWorks = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== DOM 的真正工作原理 =====', 'info');
    explain('DOM API 内部按节点类型组织，靠「继承」共享方法与属性。', 'info');
    explain('EventTarget 是最顶层类型，是 Node 与 Window 的父类。', 'info');
    setMetrics('0', '-', '继承链');

    viz(`<div style="padding:14px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:10px">DOM 节点类型继承链（子类型继承父类型的方法）</div>
        ${domTree('de6', [
            { tag: 'EventTarget', depth: 0 },
            { tag: 'Node', depth: 1 },
            { tag: 'Element', depth: 2 },
            { tag: 'HTMLElement', depth: 3 },
            { tag: 'HTMLButtonElement', depth: 4 }
        ])}
        <div id="de6-out" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">addEventListener 来自哪里？</div>
    </div>`);

    State.setTimeout(() => {
        explain('① EventTarget 定义了 addEventListener 方法。', 'info');
        codeHL([1, 2]); domState('de6', 0, 'key');
        if ($('de6-out')) $('de6-out').textContent = "EventTarget.addEventListener(...)";
    }, spd(600));
    State.setTimeout(() => {
        explain('② Node、Element 逐级继承，得到父类型的全部能力。', 'info');
        codeHL([3, 4, 5, 6]); domState('de6', 1, 'current'); domState('de6', 2, 'current');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 具体如 HTMLButtonElement 处于链末端，继承一切。', 'info');
        codeHL([7, 8]); domState('de6', 3, 'change'); domState('de6', 4, 'change');
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 因继承，任意节点（甚至 document/window）都能 addEventListener。', 'info');
        codeHL([11, 12, 13]); for (let i = 0; i < 5; i++) domState('de6', i, 'done');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 这套继承机制让 DOM API 在所有元素上表现一致。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-07 选择、创建与删除元素 ====================
Simulators.selectCreateDelete = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 选择、创建与删除元素 =====', 'info');
    explain('createElement 创建、prepend/append 插入、remove 删除。', 'info');
    setMetrics('0', '-', '增删元素');

    viz(`<div style="padding:14px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:8px">header 内的子节点（动态增删）</div>
        ${domTree('de6', [
            { tag: 'header', id: 'header', depth: 0 },
            { tag: 'h1', depth: 1 },
            { tag: 'div', id: 'cookie', depth: 1 }
        ])}
        <div id="de6-out" style="margin-top:10px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">操作演示</div>
    </div>`);

    State.setTimeout(() => {
        explain('① querySelector/getElementById 等选中已有元素。', 'info');
        codeHL([2, 3, 4, 5]); domState('de6', 0, 'current'); domState('de6', 1, 'current');
    }, spd(600));
    State.setTimeout(() => {
        explain('② createElement 创建元素，此时它还不在 DOM 中。', 'info');
        codeHL([8, 9, 10]); domState('de6', 2, 'compare');
        if ($('de6-out')) $('de6-out').textContent = "createElement('div') 内存中待插入";
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ prepend 作为首个子元素、append 作为末个子元素插入。', 'info');
        codeHL([13, 14]); domState('de6', 2, 'change');
        if ($('de6-out')) $('de6-out').textContent = "header.append(message) 已插入";
        setMetrics('2', '2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 点击按钮调用 message.remove() 删除该元素。', 'info');
        codeHL([17, 18, 19]); domState('de6', 2, 'idle');
        if ($('de6-out')) $('de6-out').textContent = "message.remove() 已删除";
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 元素是唯一的：再次 append 只会「移动」而非复制。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-08 样式、属性与类 ====================
Simulators.stylesAttributesClasses = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 样式、属性与类 =====', 'info');
    explain('三组工具：style/getComputedStyle、getAttribute/setAttribute/dataset、classList。', 'info');
    setMetrics('0', '-', '样式/属性/类');

    viz(`<div style="padding:16px;display:flex;flex-direction:column;gap:10px">
        <div id="de6-style" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .25s">① 样式 style.backgroundColor</div>
        <div id="de6-attr" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .25s">② 属性 getAttribute / dataset</div>
        <div id="de6-class" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .25s">③ 类 classList.add/remove/toggle</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 样式：设置内联样式，getComputedStyle 读最终样式。', 'info');
        codeHL([2, 3, 4]); if ($('de6-style')) { $('de6-style').style.background = 'rgba(0,229,255,.15)'; $('de6-style').style.borderColor = 'var(--blue)'; }
    }, spd(600));
    State.setTimeout(() => {
        explain('② CSS 变量用 documentElement.style.setProperty 改。', 'info');
        codeHL([5, 6]); setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 属性：getAttribute 取相对 URL，dataset 读 data-* 属性。', 'info');
        codeHL([9, 10, 11, 12]); if ($('de6-attr')) { $('de6-attr').style.background = 'rgba(168,85,247,.18)'; $('de6-attr').style.borderColor = 'var(--purple)'; }
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 类：classList 的 add/remove/toggle/contains 四件套。', 'info');
        codeHL([15, 16]); if ($('de6-class')) { $('de6-class').style.background = 'rgba(34,197,94,.18)'; $('de6-class').style.borderColor = 'var(--green)'; }
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 优先用 classList 操作类，别用 className（会覆盖全部）。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-09 平滑滚动 ====================
Simulators.smoothScrolling = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 平滑滚动 =====', 'info');
    explain('旧法：getBoundingClientRect + window.scrollTo；新法：scrollIntoView。', 'info');
    setMetrics('0', '-', '平滑滚动');

    viz(`<div style="padding:14px">
        <div style="position:relative;height:200px;border:1px solid var(--border);border-radius:8px;overflow:hidden;background:rgba(0,0,0,.2)">
            <div id="de6-btn" style="position:absolute;top:8px;left:50%;transform:translateX(-50%);padding:6px 14px;border:1px solid var(--blue);border-radius:6px;font-size:11px;color:var(--blue)">btn--scroll-to</div>
            <div id="de6-view" style="position:absolute;top:8px;left:8px;right:8px;height:60px;border:2px dashed var(--yellow);border-radius:6px;transition:all .9s;display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--yellow)">视口 viewport</div>
            <div id="de6-sec" style="position:absolute;top:130px;left:8px;right:8px;height:50px;border:1px solid var(--green);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--green)">section--1</div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① 点击按钮，先取目标区块坐标 getBoundingClientRect。', 'info');
        codeHL([4, 5]); if ($('de6-btn')) $('de6-btn').style.background = 'rgba(0,229,255,.18)';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 坐标相对视口，需加 pageYOffset 换算成相对页面的绝对位置。', 'info');
        codeHL([8, 9, 10, 11]); setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ window.scrollTo({top,behavior:\'smooth\'}) 平滑滚动。', 'info');
        codeHL([7, 12]); if ($('de6-view')) $('de6-view').style.top = '125px';
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 现代法：section1.scrollIntoView({behavior:\'smooth\'}) 一行搞定。', 'info');
        codeHL(15); if ($('de6-sec')) { $('de6-sec').style.borderColor = 'var(--blue)'; $('de6-sec').style.color = 'var(--blue)'; }
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 现代浏览器优先用 scrollIntoView，无需手算坐标。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-10 事件类型与事件处理器 ====================
Simulators.eventTypesHandlers = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 事件类型与事件处理器 =====', 'info');
    explain('三种绑定：addEventListener、on-属性、HTML 属性；前者最优。', 'info');
    setMetrics('0', '-', '事件绑定');

    viz(`<div style="padding:16px;display:flex;flex-direction:column;gap:10px">
        <div id="de6-m1" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .25s">addEventListener('mouseenter', fn)</div>
        <div id="de6-m2" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .25s">h1.onmouseenter = fn（旧式）</div>
        <div id="de6-m3" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .25s">removeEventListener 解绑</div>
    </div>`);

    State.setTimeout(() => {
        explain('① addEventListener 是推荐方式，可绑定具名函数。', 'info');
        codeHL([4, 5, 9]); if ($('de6-m1')) { $('de6-m1').style.background = 'rgba(34,197,94,.18)'; $('de6-m1').style.borderColor = 'var(--green)'; }
    }, spd(600));
    State.setTimeout(() => {
        explain('② mouseenter 类似 CSS hover，鼠标进入元素时触发。', 'info');
        codeHL([4, 5, 6, 7]); setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ on-属性是旧式写法，重复赋值会互相覆盖。', 'warn');
        codeHL([12, 13, 14]); if ($('de6-m2')) { $('de6-m2').style.background = 'rgba(234,179,8,.15)'; $('de6-m2').style.borderColor = 'var(--yellow)'; }
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ removeEventListener 解绑：实现「只监听一次」等模式。', 'info');
        codeHL([7, 17]); if ($('de6-m3')) { $('de6-m3').style.background = 'rgba(0,229,255,.15)'; $('de6-m3').style.borderColor = 'var(--blue)'; }
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ addEventListener 可加多个监听、可解绑，故最常用。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-11 事件传播：冒泡与捕获 ====================
Simulators.eventPropagation = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 事件传播：冒泡与捕获 =====', 'info');
    explain('事件经历三阶段：捕获（自上而下）→ 目标 → 冒泡（自下而上）。', 'info');
    explain('用 DOM 树演示点击 nav__link 后事件如何沿父节点逐级传播。', 'info');
    setMetrics('0', '-', '事件流');

    viz(`<div style="padding:14px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:8px">点击发生在 nav__link，事件沿树传播</div>
        ${domTree('de6', [
            { tag: 'document', depth: 0 },
            { tag: 'nav', id: 'nav', depth: 1 },
            { tag: 'ul', id: 'nav__links', depth: 2 },
            { tag: 'a', id: 'nav__link', depth: 3 }
        ])}
        <div id="de6-phase" style="margin-top:10px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">阶段：—</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 捕获阶段：事件从 document 向下走到目标（默认不监听）。', 'info');
        codeHL([1, 2]); domState('de6', 0, 'compare'); domState('de6', 1, 'compare'); domState('de6', 2, 'compare');
        if ($('de6-phase')) $('de6-phase').textContent = "阶段：① 捕获 ↓";
    }, spd(700));
    State.setTimeout(() => {
        explain('② 目标阶段：到达真正被点击的 nav__link（e.target）。', 'info');
        codeHL([6, 7, 8]); for (let i = 0; i < 3; i++) domState('de6', i, 'default');
        domState('de6', 3, 'key');
        if ($('de6-phase')) $('de6-phase').textContent = "阶段：② 目标 e.target = a";
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 冒泡阶段：事件向上回到 ul，父处理器也被触发。', 'info');
        codeHL([9, 10, 11]); domState('de6', 3, 'done'); domState('de6', 2, 'current');
        if ($('de6-phase')) $('de6-phase').textContent = "阶段：③ 冒泡 ↑ 到 ul";
        setMetrics('2');
    }, spd(3300));
    State.setTimeout(() => {
        explain('④ 继续冒泡到 nav：三个元素都拿到同一个事件。', 'info');
        codeHL([12, 13, 14]); domState('de6', 2, 'done'); domState('de6', 1, 'current');
        if ($('de6-phase')) $('de6-phase').textContent = "阶段：③ 冒泡 ↑ 到 nav";
        setMetrics('3');
    }, spd(4600));
    State.setTimeout(() => {
        explain('✓ e.stopPropagation() 可阻止冒泡；e.currentTarget 即 this。', 'success');
        domState('de6', 1, 'done');
        State.setRunning(mod, false);
    }, spd(5900));
};

// ==================== M6-12 事件委托：实现页面导航 ====================
Simulators.eventDelegation = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 事件委托：实现页面导航 =====', 'info');
    explain('在共同父元素监听，借冒泡 + e.target 判断点击来源。', 'info');
    explain('只需 1 个处理器，还能处理动态新增的元素。', 'info');
    setMetrics('0', '-', '事件委托');

    viz(`<div style="padding:14px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:8px">监听器放在 nav__links（父），三个链接共用</div>
        ${domTree('de6', [
            { tag: 'ul', id: 'nav__links', depth: 0 },
            { tag: 'a', id: 'link-1', depth: 1 },
            { tag: 'a', id: 'link-2', depth: 1 },
            { tag: 'a', id: 'link-3', depth: 1 }
        ])}
        <div id="de6-out" style="margin-top:10px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">演示</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 把唯一的监听器加在共同父元素 nav__links 上。', 'info');
        codeHL(4); domState('de6', 0, 'key');
        if ($('de6-out')) $('de6-out').textContent = "父元素监听 click";
    }, spd(600));
    State.setTimeout(() => {
        explain('② 点击 link-2，事件冒泡到父元素被捕获。', 'info');
        codeHL([4, 5]); domState('de6', 2, 'current');
        if ($('de6-out')) $('de6-out').textContent = "e.target = link-2";
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 匹配策略：检查 e.target 是否含 nav__link 类。', 'info');
        codeHL([7, 8]); domState('de6', 2, 'change');
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 读 href 当选择器，scrollIntoView 平滑滚动到对应区块。', 'info');
        codeHL([9, 10, 11]); domState('de6', 2, 'done');
        if ($('de6-out')) $('de6-out').textContent = "querySelector('#section--2').scrollIntoView()";
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 委托比给每个元素绑定处理器更高效、更易维护。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-13 DOM 遍历 ====================
Simulators.domTraversing = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== DOM 遍历 =====', 'info');
    explain('以某元素为基准，向下/向上/横向选择相对元素。', 'info');
    setMetrics('0', '-', 'DOM 遍历');

    viz(`<div style="padding:14px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:8px">以 h1 为基准遍历 DOM</div>
        ${domTree('de6', [
            { tag: 'header', id: 'header', depth: 0 },
            { tag: 'div', id: 'header__title', depth: 1 },
            { tag: 'h1', id: 'h1', depth: 2 },
            { tag: 'span', id: 'highlight', depth: 3 },
            { tag: 'h4', id: 'sibling', depth: 2 }
        ])}
        <div id="de6-dir" style="margin-top:10px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">方向：—</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 基准元素 h1。', 'info');
        codeHL(1); domState('de6', 2, 'key');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 向下：querySelectorAll/children 找后代或直接子元素。', 'info');
        codeHL([4, 5, 6, 7, 8]); domState('de6', 3, 'current');
        if ($('de6-dir')) $('de6-dir').textContent = "向下 ↓ h1.children → span";
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 向上：parentElement / closest 找祖先（任意远）。', 'info');
        codeHL([11, 12]); domState('de6', 1, 'change'); domState('de6', 0, 'change');
        if ($('de6-dir')) $('de6-dir').textContent = "向上 ↑ h1.closest('.header')";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 横向：previous/nextElementSibling 找兄弟。', 'info');
        codeHL([15, 16, 17, 18]); domState('de6', 4, 'compare');
        if ($('de6-dir')) $('de6-dir').textContent = "横向 → h1.nextElementSibling → h4";
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ closest 是 querySelector 的「反向」：向上找最近匹配祖先。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-14 构建标签页组件 ====================
Simulators.buildingTabs = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 构建标签页组件 =====', 'info');
    explain('事件委托 + 切换激活类，实现点击标签切换内容区。', 'info');
    setMetrics('0', '-', '标签页');

    viz(`<div style="padding:16px">
        <div style="display:flex;gap:8px;justify-content:center;margin-bottom:12px">
            ${[1, 2, 3].map(n => `<div id="de6-tab-${n}" style="padding:8px 16px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:12px;transition:all .25s">Tab ${n}</div>`).join('')}
        </div>
        <div id="de6-content" style="padding:18px;border:1px dashed var(--border);border-radius:8px;text-align:center;font-size:12px;color:var(--text-dim);min-height:40px">内容区 content--1</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 监听器加在父容器 tabsContainer（事件委托）。', 'info');
        codeHL([5, 6]);
        for (const n of [1, 2, 3]) if ($('de6-tab-' + n)) $('de6-tab-' + n).style.borderColor = 'var(--blue)';
    }, spd(600));
    State.setTimeout(() => {
        explain('② closest 找到被点的标签按钮（即便点中里面的 span）。', 'info');
        codeHL([7, 8]); if ($('de6-tab-2')) $('de6-tab-2').style.background = 'rgba(0,229,255,.18)';
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 守卫语句：点空白处 clicked 为 null 直接返回。', 'info');
        codeHL([10, 11]); setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 先清所有激活类，再给被点标签加 active。', 'info');
        codeHL([13, 14, 15, 16]);
        for (const n of [1, 2, 3]) if ($('de6-tab-' + n)) { $('de6-tab-' + n).style.background = 'transparent'; $('de6-tab-' + n).style.transform = ''; }
        if ($('de6-tab-2')) { $('de6-tab-2').style.background = 'rgba(34,197,94,.2)'; $('de6-tab-2').style.borderColor = 'var(--green)'; $('de6-tab-2').style.transform = 'translateY(-4px)'; }
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('⑤ 用 data-tab 找到对应内容区并激活显示。', 'info');
        codeHL([19, 20, 21]);
        if ($('de6-content')) { $('de6-content').textContent = '内容区 content--2'; $('de6-content').style.borderColor = 'var(--green)'; $('de6-content').style.color = 'var(--green)'; }
    }, spd(5000));
    State.setTimeout(() => {
        explain('✓ 组件的核心思路：按需增删类来控制显隐与样式。', 'success');
        State.setRunning(mod, false);
    }, spd(6100));
};

// ==================== M6-15 向事件处理器传参 ====================
Simulators.passingArgsHandlers = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 向事件处理器传参 =====', 'info');
    explain('处理器只能有一个真实参数(event)，用 bind 把额外数据存进 this。', 'info');
    setMetrics('0', '-', 'bind 传参');

    viz(`<div style="padding:16px">
        <div style="display:flex;gap:10px;justify-content:center;margin-bottom:14px">
            ${['Link', 'Link', 'Link', 'Logo'].map((t, i) => `<div id="de6-nl-${i}" style="padding:8px 14px;border:1px solid var(--border);border-radius:6px;font-size:12px;transition:all .35s">${t}</div>`).join('')}
        </div>
        <div id="de6-out" style="padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">this = 透明度参数</div>
    </div>`);

    State.setTimeout(() => {
        explain('① handleHover 用 this 取代固定的透明度数值。', 'info');
        codeHL([4, 5]); if ($('de6-nl-1')) { $('de6-nl-1').style.borderColor = 'var(--blue)'; $('de6-nl-1').style.background = 'rgba(0,229,255,.15)'; }
    }, spd(600));
    State.setTimeout(() => {
        explain('② 函数里改其余兄弟链接与 logo 的 opacity = this。', 'info');
        codeHL([6, 7, 8, 9, 10, 11]); setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ bind(0.5) 返回新函数，并把 this 绑成 0.5（即「参数」）。', 'info');
        codeHL(16);
        for (const i of [0, 2, 3]) if ($('de6-nl-' + i)) $('de6-nl-' + i).style.opacity = '0.4';
        if ($('de6-out')) $('de6-out').textContent = "mouseover → this = 0.5";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ mouseout 用 bind(1) 还原透明度。', 'info');
        codeHL(17);
        for (const i of [0, 1, 2, 3]) if ($('de6-nl-' + i)) $('de6-nl-' + i).style.opacity = '1';
        if ($('de6-out')) $('de6-out').textContent = "mouseout → this = 1";
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 想传多个值时，可让 this 绑定一个数组或对象。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-16 实现粘性导航：scroll 事件 ====================
Simulators.stickyNavScroll = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 实现粘性导航：scroll 事件 =====', 'info');
    explain('监听 window scroll，滚动超过阈值就给 nav 加 sticky 类。', 'info');
    setMetrics('0', '-', 'scroll 事件');

    viz(`<div style="padding:14px">
        <div style="position:relative;height:200px;border:1px solid var(--border);border-radius:8px;overflow:hidden;background:rgba(0,0,0,.2)">
            <div id="de6-nav" style="position:absolute;top:8px;left:8px;right:8px;height:32px;border:1px solid var(--border);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:11px;transition:all .4s">nav</div>
            <div id="de6-sec" style="position:absolute;top:90px;left:8px;right:8px;height:90px;border:1px dashed var(--green);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--green);transition:all .8s">section--1</div>
        </div>
        <div id="de6-out" style="margin-top:10px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">scrollY = 0</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 先记下第一区块距顶的初始坐标 initialCoords.top。', 'info');
        codeHL([5, 6]); if ($('de6-out')) $('de6-out').textContent = "initialCoords.top = 90";
    }, spd(600));
    State.setTimeout(() => {
        explain('② 监听 window 的 scroll 事件（每次滚动都频繁触发）。', 'info');
        codeHL(9); if ($('de6-sec')) $('de6-sec').style.top = '40px';
        if ($('de6-out')) $('de6-out').textContent = "scrollY = 60（< 90）";
        setMetrics('1', '5');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 当 scrollY 超过阈值，给 nav 添加 sticky 类。', 'info');
        codeHL([11, 12]); if ($('de6-sec')) $('de6-sec').style.top = '0px';
        if ($('de6-nav')) { $('de6-nav').style.background = 'rgba(0,229,255,.2)'; $('de6-nav').style.borderColor = 'var(--blue)'; $('de6-nav').textContent = 'nav (sticky)'; }
        if ($('de6-out')) $('de6-out').textContent = "scrollY = 120（> 90）→ add sticky";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 滚回阈值以内则移除 sticky 类。', 'info');
        codeHL([13, 14]); if ($('de6-nav')) { $('de6-nav').style.background = 'transparent'; $('de6-nav').style.borderColor = 'var(--border)'; $('de6-nav').textContent = 'nav'; }
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ scroll 事件触发极频繁，性能差，下一节用更优方案替代。', 'warn');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-17 Intersection Observer API ====================
Simulators.intersectionObserver = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Intersection Observer API =====', 'info');
    explain('异步观察目标与视口（root）的交叉，比 scroll 事件高效得多。', 'info');
    setMetrics('0', '-', 'Observer');

    viz(`<div style="padding:14px">
        <div style="position:relative;height:200px;border:2px dashed var(--yellow);border-radius:8px;overflow:hidden;background:rgba(0,0,0,.2)">
            <div style="position:absolute;top:4px;left:6px;font-size:10px;color:var(--yellow)">root = 视口</div>
            <div id="de6-header" style="position:absolute;top:8px;left:8px;right:8px;height:80px;border:1px solid var(--purple);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--purple);transition:all .8s">header（被观察目标）</div>
            <div id="de6-nav" style="position:absolute;top:8px;left:8px;right:8px;height:30px;border:1px solid var(--border);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:11px;opacity:0;transition:all .4s">nav (sticky)</div>
        </div>
        <div id="de6-out" style="margin-top:10px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">isIntersecting：—</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 回调里解构取 entry，根据 isIntersecting 决定加/去类。', 'info');
        codeHL([5, 6, 7]); if ($('de6-out')) $('de6-out').textContent = "stickyNav(entries) 回调";
    }, spd(600));
    State.setTimeout(() => {
        explain('② new IntersectionObserver(回调, 选项) 创建观察器。', 'info');
        codeHL([12, 13]); setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 选项：root=null 视口、threshold=0、rootMargin 提前触发。', 'info');
        codeHL([14, 15, 16]); setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ observe(header)：header 滚出视口时显示 sticky 导航。', 'info');
        codeHL(18); if ($('de6-header')) $('de6-header').style.top = '-90px';
        if ($('de6-nav')) $('de6-nav').style.opacity = '1';
        if ($('de6-out')) $('de6-out').textContent = "isIntersecting = false → add sticky";
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ Observer 异步、按需回调，性能远优于 scroll 事件。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-18 滚动显现元素 ====================
Simulators.revealOnScroll = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 滚动显现元素 =====', 'info');
    explain('用 Observer 在区块进入视口时移除隐藏类，触发淡入上滑。', 'info');
    setMetrics('0', '-', '滚动显现');

    viz(`<div style="padding:16px;display:flex;flex-direction:column;gap:10px">
        ${[1, 2, 3].map(n => `<div id="de6-sec-${n}" style="border:1px solid var(--border);border-radius:8px;padding:14px;text-align:center;font-size:12px;opacity:0.25;transform:translateY(10px);transition:all .6s">section ${n}（hidden）</div>`).join('')}
    </div>`);

    State.setTimeout(() => {
        explain('① 用一个 sectionObserver 观察全部区块，并先加隐藏类。', 'info');
        codeHL([16, 17, 18, 19]);
        for (const n of [1, 2, 3]) if ($('de6-sec-' + n)) $('de6-sec-' + n).style.borderColor = 'var(--purple)';
    }, spd(600));
    State.setTimeout(() => {
        explain('② section 1 进入视口 15%，回调被触发。', 'info');
        codeHL([11, 12, 13]);
        if ($('de6-sec-1')) { $('de6-sec-1').style.opacity = '1'; $('de6-sec-1').style.transform = 'translateY(0)'; $('de6-sec-1').style.borderColor = 'var(--green)'; $('de6-sec-1').textContent = 'section 1 ✓ 显现'; }
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 守卫：未相交直接 return；相交则移除 section--hidden。', 'info');
        codeHL([4, 5, 6]);
        if ($('de6-sec-2')) { $('de6-sec-2').style.opacity = '1'; $('de6-sec-2').style.transform = 'translateY(0)'; $('de6-sec-2').style.borderColor = 'var(--green)'; $('de6-sec-2').textContent = 'section 2 ✓ 显现'; }
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 显现后 unobserve 停止观察，省性能。', 'info');
        codeHL(7);
        if ($('de6-sec-3')) { $('de6-sec-3').style.opacity = '1'; $('de6-sec-3').style.transform = 'translateY(0)'; $('de6-sec-3').style.borderColor = 'var(--green)'; $('de6-sec-3').textContent = 'section 3 ✓ 显现'; }
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 动画来自 CSS，JS 只负责在合适时机增删类。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-19 图片懒加载 ====================
Simulators.lazyLoadingImages = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 图片懒加载 =====', 'info');
    explain('先显示低清模糊占位，进入视口时换高清 src 并去模糊。', 'info');
    setMetrics('0', '-', '懒加载');

    viz(`<div style="padding:16px">
        <div id="de6-img" style="border:1px solid var(--border);border-radius:8px;height:120px;display:flex;align-items:center;justify-content:center;font-size:13px;color:var(--text-dim);filter:blur(4px);transition:all .6s;background:rgba(0,0,0,.25)">低清占位（blur）</div>
        <div id="de6-out" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">src = img-low.jpg</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 只选带 data-src 的图片（高清地址藏在 data-src）。', 'info');
        codeHL(2); if ($('de6-img')) $('de6-img').style.borderColor = 'var(--blue)';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 提前 200px（rootMargin）触发，用户几乎无感。', 'info');
        codeHL([18, 19, 20, 21]); setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 进入视口：把 data-src 换到 src，高清图后台异步加载。', 'info');
        codeHL([8, 9]);
        if ($('de6-out')) $('de6-out').textContent = "src = img-high.jpg（加载中…）";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 监听 load 事件，加载完成后才去掉模糊类。', 'info');
        codeHL([10, 11, 12]);
        if ($('de6-img')) { $('de6-img').style.filter = 'blur(0)'; $('de6-img').style.borderColor = 'var(--green)'; $('de6-img').style.color = 'var(--green)'; $('de6-img').textContent = '高清图 ✓ 已加载'; }
        if ($('de6-out')) $('de6-out').textContent = "load 事件 → remove lazy-img";
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 懒加载显著提升首屏性能，对弱网用户尤为重要。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-20 构建滑块组件 ====================
Simulators.buildingSlider = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 构建滑块组件 =====', 'info');
    explain('用 transform: translateX 把幻灯片横向排布，切换时整体位移。', 'info');
    setMetrics('0', '-', '滑块');

    viz(`<div style="padding:16px">
        <div style="position:relative;height:90px;border:1px solid var(--border);border-radius:8px;overflow:hidden;background:rgba(0,0,0,.2)">
            <div id="de6-track" style="position:absolute;top:0;left:0;height:100%;display:flex;transition:transform .6s">
                ${[0, 1, 2].map(i => `<div style="min-width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:14px;color:var(--blue);border-right:1px solid var(--border)">slide ${i}</div>`).join('')}
            </div>
        </div>
        <div style="display:flex;gap:8px;justify-content:center;margin-top:10px">
            ${[0, 1, 2].map(i => `<div id="de6-dot-${i}" style="width:12px;height:12px;border-radius:50%;border:1px solid var(--border);transition:all .25s"></div>`).join('')}
        </div>
    </div>`);

    const go = function(cur) {
        if ($('de6-track')) $('de6-track').style.transform = `translateX(-${cur * 100}%)`;
        for (const i of [0, 1, 2]) if ($('de6-dot-' + i)) $('de6-dot-' + i).style.background = (i === cur ? 'var(--blue)' : 'transparent');
    };

    State.setTimeout(() => {
        explain('① goToSlide(0)：translateX 把幻灯片排成 0%/100%/200%。', 'info');
        codeHL([8, 9, 10, 11, 12, 13]); go(0); if ($('de6-dot-0')) $('de6-dot-0').style.borderColor = 'var(--blue)';
    }, spd(600));
    State.setTimeout(() => {
        explain('② nextSlide：curSlide+1，到末尾则循环回 0。', 'info');
        codeHL([15, 16, 17, 18]); go(1);
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 继续 next 到最后一张。', 'info');
        codeHL([24, 25]); go(2);
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ prevSlide / 方向键也能切换，到首张则跳到末张。', 'info');
        codeHL([19, 20, 21, 22, 27, 28, 29]); go(0);
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 滑块的关键就是动态改写每张幻灯片的 translateX 百分比。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-21 生命周期 DOM 事件 ====================
Simulators.lifecycleDomEvents = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 生命周期 DOM 事件 =====', 'info');
    explain('页面从加载到离开会依次触发三个关键事件。', 'info');
    setMetrics('0', '-', '生命周期');

    viz(`<div style="padding:16px;display:flex;flex-direction:column;gap:10px">
        <div id="de6-e1" style="border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;transition:all .3s">① DOMContentLoaded（HTML 解析完）</div>
        <div id="de6-e2" style="border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;transition:all .3s">② load（含图片等资源全部就绪）</div>
        <div id="de6-e3" style="border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;transition:all .3s">③ beforeunload（用户即将离开）</div>
    </div>`);

    State.setTimeout(() => {
        explain('① DOMContentLoaded：HTML 解析完、DOM 树建好即触发（不等图片）。', 'info');
        codeHL([3, 4, 5]); if ($('de6-e1')) { $('de6-e1').style.background = 'rgba(0,229,255,.15)'; $('de6-e1').style.borderColor = 'var(--blue)'; }
    }, spd(600));
    State.setTimeout(() => {
        explain('② 脚本放 body 末尾或用 defer 时，无需包裹此事件。', 'info');
        codeHL(4); setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ load：整页含图片、CSS 全部加载完后由 window 触发。', 'info');
        codeHL([9, 10, 11]); if ($('de6-e2')) { $('de6-e2').style.background = 'rgba(34,197,94,.18)'; $('de6-e2').style.borderColor = 'var(--green)'; }
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ beforeunload：离开前触发，设 returnValue 弹出确认。', 'info');
        codeHL([14, 15, 16]); if ($('de6-e3')) { $('de6-e3').style.background = 'rgba(234,179,8,.15)'; $('de6-e3').style.borderColor = 'var(--yellow)'; }
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ beforeunload 较打扰，仅在可能丢失数据时使用。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M6-22 高效脚本加载：defer 与 async ====================
Simulators.deferAsync = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 高效脚本加载：defer 与 async =====', 'info');
    explain('async 下载完即执行不保序；defer 下载后等解析完按序执行。', 'info');
    setMetrics('0', '-', '脚本加载');

    viz(`<div style="padding:16px;display:flex;flex-direction:column;gap:12px">
        <div><div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">① 头部无属性（最差）</div>
            <div id="de6-l1" style="display:flex;gap:4px"><span style="flex:2;background:var(--blue);border-radius:3px;height:14px"></span><span style="flex:1;background:var(--pink);border-radius:3px;height:14px"></span><span style="flex:2;background:var(--blue);border-radius:3px;height:14px"></span></div></div>
        <div><div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">③ async（并行下载，立即执行打断解析）</div>
            <div id="de6-l2" style="display:flex;gap:4px"><span style="flex:3;background:var(--blue);border-radius:3px;height:14px"></span><span style="flex:1;background:var(--pink);border-radius:3px;height:14px"></span></div></div>
        <div><div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">④ defer（并行下载，解析完按序执行，推荐）</div>
            <div id="de6-l3" style="display:flex;gap:4px"><span style="flex:4;background:var(--green);border-radius:3px;height:14px"></span><span style="flex:1;background:var(--pink);border-radius:3px;height:14px"></span></div></div>
    </div>`);

    State.setTimeout(() => {
        explain('① 头部无属性：解析停下来下载并执行脚本，最差，勿用。', 'warn');
        codeHL([1, 2]);
    }, spd(600));
    State.setTimeout(() => {
        explain('② 传统做法：脚本放 body 末尾，解析完才遇到它。', 'info');
        codeHL([4, 5]); setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ async：并行下载，下载完立即执行（打断解析），不保序。', 'info');
        codeHL([7, 8, 9]); if ($('de6-l2')) $('de6-l2').style.opacity = '1';
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ defer：并行下载，解析完按声明顺序执行，不打断解析。', 'success');
        codeHL([11, 12, 13]); if ($('de6-l3')) $('de6-l3').style.outline = '2px solid var(--green)';
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 自己的脚本与有依赖的库用 defer；无依赖第三方用 async。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
