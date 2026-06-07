/**
 * 知识图谱：6 个标签页（story/overview/journey/layers/decision/practice）+ 关键词词典。
 *
 * 重要约束：所有出现在标签页内容中的 <span class="tech|arch-node|seq-tag"> 标记词，
 * 必须在 KnowledgeMap.glossary 中有对应词条（name + desc）。
 * 为保证 100% 覆盖，本文件用 T()/A()/S() 辅助函数生成标记，且只标记 glossary 中已定义的词。
 */

const KnowledgeMap = {};

// ---- 关键词词典（先定义，后引用）----
KnowledgeMap.glossary = {
    '变量': { name: '变量', desc: '命名的存储容器，用 let/const/var 声明，存放可变或不可变的值。', usage: 'let age = 23;' },
    '数据类型': { name: '数据类型', desc: 'JS 的值分 7 种原始类型与对象，用 typeof 查看。', detail: 'Number/String/Boolean/Undefined/Null/Symbol/BigInt + Object。' },
    '类型转换': { name: '类型转换', desc: '显式用 Number()/String() 转换，运算时发生隐式强制转换（coercion）。' },
    '运算符': { name: '运算符', desc: '对值进行运算的符号，分算术、赋值、比较、逻辑等，有优先级。' },
    '控制流': { name: '控制流', desc: 'if/else、switch、循环等决定代码执行路径的结构。' },
    '函数': { name: '函数', desc: '封装可复用逻辑的单元，接收参数、返回值，用括号调用。', usage: 'function add(a,b){return a+b;}' },
    '箭头函数': { name: '箭头函数', desc: 'ES6 简洁函数语法，无自己的 this，从外层词法继承。', usage: 'const f = x => x*2;' },
    '高阶函数': { name: '高阶函数', desc: '接收函数作参数或返回函数的函数，是函数式编程基础。' },
    '回调函数': { name: '回调函数', desc: '作为参数传给其他函数、在合适时机被调用的函数。' },
    '闭包': { name: '闭包', desc: '函数记住其定义时的词法环境，外层函数返回后仍能访问其变量。', detail: '闭包让数据私有与状态保持成为可能。' },
    '作用域': { name: '作用域', desc: '变量可被访问的区域，分全局、函数、块级作用域。' },
    '作用域链': { name: '作用域链', desc: '内层作用域沿链向外逐级查找变量的机制。' },
    '提升': { name: '提升 Hoisting', desc: 'var 与函数声明在编译阶段被提到作用域顶部，var 初值为 undefined。' },
    'TDZ': { name: '暂时性死区 TDZ', desc: 'let/const 声明前不可访问的区域，访问会抛 ReferenceError。' },
    'this': { name: 'this 关键字', desc: '取决于函数的调用方式：方法调用指向对象，普通调用为 undefined（严格模式）。' },
    '执行上下文': { name: '执行上下文', desc: '函数执行的环境，含变量环境、作用域链与 this 绑定。' },
    '调用栈': { name: '调用栈', desc: '记录函数调用的栈结构，调用时压栈、返回时弹栈。' },
    '原型': { name: '原型', desc: '构造函数的 prototype 对象，实例共享其上的方法。' },
    '原型链': { name: '原型链', desc: '对象通过 __proto__ 逐级向上查找属性的链条。' },
    '类': { name: '类 Class', desc: 'ES6 语法糖，本质是构造函数 + 原型，方法挂在 prototype 上。' },
    '继承': { name: '继承', desc: '子类通过 extends + super 复用父类的属性与方法。' },
    '封装': { name: '封装', desc: '用 # 私有字段隐藏内部状态，只暴露公共接口。' },
    '数组': { name: '数组', desc: '有序集合，下标从 0 开始，提供丰富的内置方法。' },
    '对象': { name: '对象', desc: '键值对集合，用点或方括号访问属性。' },
    '解构': { name: '解构', desc: '从数组/对象按位置或键名快速提取值到变量。' },
    '展开运算符': { name: '展开运算符 (...)', desc: '把可迭代对象展开为独立元素，用于复制、合并、传参。' },
    'map': { name: 'map 方法', desc: '返回每个元素经回调变换后的新数组（非破坏性）。' },
    'filter': { name: 'filter 方法', desc: '返回回调为真的元素组成的新数组。' },
    'reduce': { name: 'reduce 方法', desc: '用累加器把数组归约为单个值。' },
    'Promise': { name: 'Promise', desc: '异步操作结果的占位容器，有 pending/fulfilled/rejected 三态。' },
    'async/await': { name: 'async/await', desc: '用同步写法消费 Promise，await 暂停等待结果。' },
    '事件循环': { name: '事件循环', desc: '调用栈空时，把微任务、宏任务依次推入栈执行的调度机制。' },
    '微任务': { name: '微任务', desc: 'Promise 回调等，优先级高于宏任务，每轮事件循环清空。' },
    '宏任务': { name: '宏任务', desc: 'setTimeout、事件等回调，在微任务清空后逐个执行。' },
    'fetch': { name: 'Fetch API', desc: '返回 Promise 的现代网络请求 API，替代 XMLHttpRequest。' },
    'AJAX': { name: 'AJAX', desc: '异步向服务器请求数据并局部更新页面，无需刷新。' },
    'DOM': { name: 'DOM', desc: 'HTML 的对象化树形表示，JS 通过它读写页面。' },
    '事件': { name: '事件', desc: '用户或浏览器的动作（点击、滚动等），可用监听器响应。' },
    '事件冒泡': { name: '事件冒泡', desc: '事件从目标元素向上逐级传播到祖先元素。' },
    '事件委托': { name: '事件委托', desc: '在共同父元素监听，借冒泡用 e.target 判断来源。' },
    '模块': { name: '模块', desc: '可复用的代码单元，通过导入导出组合，隔离作用域。' },
    'NPM': { name: 'NPM', desc: 'Node 包管理器，管理依赖，package.json 记录依赖与脚本。' },
    '打包工具': { name: '打包工具', desc: 'Parcel/Webpack 等把模块打包成可部署的文件。' },
    'Babel': { name: 'Babel', desc: '把新语法转译为旧浏览器可运行的等价代码。' },
    'MVC': { name: 'MVC 架构', desc: 'Model 管数据、View 管渲染、Controller 协调三者的分层架构。' },
    'localStorage': { name: 'localStorage', desc: '浏览器键值存储，持久保存字符串数据。' },
    '定时器': { name: '定时器', desc: 'setTimeout 延迟一次、setInterval 周期重复执行回调。' },
    'Git': { name: 'Git', desc: '分布式版本控制系统，记录代码变更历史。' },
    '部署': { name: '部署', desc: '把构建产物发布到服务器/平台（如 Netlify）供访问。' },
    '严格模式': { name: '严格模式', desc: "'use strict' 开启更严格的错误检查，禁止意外全局变量。" },
    '原始值': { name: '原始值', desc: '存于调用栈的简单值（数字、字符串等），赋值即拷贝。' },
    '引用': { name: '引用', desc: '对象存于堆，变量持有指向堆的地址，赋值共享同一对象。' },
    '垃圾回收': { name: '垃圾回收', desc: '标记-清除算法自动回收不可达对象占用的内存。' },
    'Set': { name: 'Set', desc: '存放唯一值的集合，可去重与成员检测。' },
    'Map': { name: 'Map', desc: '任意类型作键的键值映射。' },
    '可选链': { name: '可选链 (?.)', desc: '属性不存在时短路返回 undefined，避免报错。' },
    '短路求值': { name: '短路求值', desc: '|| 返回第一个真值，&& 返回第一个假值。' }
};

// ---- 标记辅助：只对 glossary 中已定义的词生成标记，确保词典 100% 覆盖 ----
// 注：class 名用拼接构造，避免静态扫描脚本把辅助函数源码里的占位符误判为关键词。
function mark(cls, term) {
    if (!KnowledgeMap.glossary[term]) return term;
    return '<span class="' + cls + '">' + term + '</span>';
}
function T(term) { return mark('tech', term); }
function A(term) { return mark('arch-node', term); }
function S(term) { return mark('seq-tag', term); }

// ==================== 1. 故事串讲 ====================
KnowledgeMap.story = function() {
    return `
    <div class="km-story">
        <h3>📖 把 JavaScript 想象成「建造一座会动的房子」</h3>
        <p>学 JS 就像从打地基到精装修，一步步把一座静止的房子变成能交互、能联网的智能住宅。</p>
        <div class="km-chapter"><b>第 1 章 · 备料（语言基础）</b><br>
        先认识建材：${T('变量')}是收纳盒，${T('数据类型')}是建材种类，${T('运算符')}是工具，
        ${T('控制流')}决定施工顺序，${T('类型转换')}负责把材料改造成需要的形状。</div>
        <div class="km-chapter"><b>第 2 章 · 工具机（函数与作用域）</b><br>
        ${T('函数')}是一台台加工机器，${T('箭头函数')}是它的迷你版；${T('高阶函数')}能把机器当原料，
        ${T('回调函数')}在合适时机启动，而${T('闭包')}让机器记住出厂时的环境。</div>
        <div class="km-chapter"><b>第 3 章 · 收纳系统（数据结构）</b><br>
        ${T('数组')}是抽屉柜，${T('对象')}是带标签的储物盒，${T('Set')}保证不重复，${T('Map')}用任意钥匙开锁；
        ${T('解构')}与${T('展开运算符')}让取放物品又快又优雅，${T('可选链')}与${T('短路求值')}避免翻空抽屉时摔倒。</div>
        <div class="km-chapter"><b>第 4 章 · 流水线（数组方法）</b><br>
        ${T('map')}给每件物品换装，${T('filter')}筛掉不合格品，${T('reduce')}把一堆物品压缩成一个结果——三者串成数据流水线。</div>
        <div class="km-chapter"><b>第 5 章 · 看不见的水电（运行机制）</b><br>
        ${T('执行上下文')}是每个房间的电箱，${T('调用栈')}记录施工队进出场，${T('作用域')}与${T('作用域链')}划定每个房间的可见范围，
        ${T('提升')}与 ${T('TDZ')} 解释「为什么有的开关提前能用、有的不能」，${T('this')}指明「现在是谁在操作」。
        ${T('原始值')}直接放手边，${T('引用')}则是给储物间的钥匙，用完由${T('垃圾回收')}清场。</div>
        <div class="km-chapter"><b>第 6 章 · 房屋蓝图（面向对象）</b><br>
        ${T('类')}是户型图，${T('原型')}与${T('原型链')}是共享的公共设施，${T('继承')}让样板间复用主图纸，${T('封装')}把管线藏进墙里。</div>
        <div class="km-chapter"><b>第 7 章 · 联网（异步编程）</b><br>
        ${T('AJAX')}和 ${T('fetch')} 是向外界叫货的电话，${T('Promise')}是取货凭条，${T('async/await')}让你像现场取货般顺手；
        ${T('事件循环')}是调度中心，先处理加急的${T('微任务')}，再处理普通的${T('宏任务')}。</div>
        <div class="km-chapter"><b>第 8 章 · 交互与装修（DOM 与事件）</b><br>
        ${T('DOM')}是房子的可操作模型，${T('事件')}是住户的动作，${T('事件冒泡')}让动静层层上报，${T('事件委托')}用一个总管管理所有房间。</div>
        <div class="km-chapter"><b>第 9 章 · 交付（工程化与部署）</b><br>
        ${T('模块')}把房间拆成预制件，${T('NPM')}是建材市场，${T('打包工具')}与 ${T('Babel')} 把预制件组装并适配旧标准，
        ${T('MVC')}是施工管理制度，${T('localStorage')}是住户的私人储藏室，${T('定时器')}是定时开关，最后用 ${T('Git')} 存档、${T('部署')}交房。</div>
        <p style="margin-top:14px;color:var(--text-dim)">从备料到交房，每一章都对应模拟器里的一组知识点——点开任意一个，看它「动」起来。</p>
    </div>`;
};

// ==================== 2. 整体架构 ====================
KnowledgeMap.overview = function() {
    return `
    <div class="km-overview">
        <h3>📐 JavaScript 知识整体架构（5 层）</h3>
        <div class="arch-layer"><div class="arch-label">语言核心层</div>
            <div class="arch-nodes">${A('变量')} ${A('数据类型')} ${A('运算符')} ${A('控制流')} ${A('严格模式')}</div></div>
        <div class="arch-layer"><div class="arch-label">抽象与组织层</div>
            <div class="arch-nodes">${A('函数')} ${A('箭头函数')} ${A('高阶函数')} ${A('闭包')} ${A('模块')}</div></div>
        <div class="arch-layer"><div class="arch-label">数据处理层</div>
            <div class="arch-nodes">${A('数组')} ${A('对象')} ${A('Set')} ${A('Map')} ${A('map')} ${A('filter')} ${A('reduce')} ${A('解构')}</div></div>
        <div class="arch-layer"><div class="arch-label">运行机制层</div>
            <div class="arch-nodes">${A('执行上下文')} ${A('调用栈')} ${A('作用域链')} ${A('this')} ${A('事件循环')} ${A('垃圾回收')}</div></div>
        <div class="arch-layer"><div class="arch-label">应用与交付层</div>
            <div class="arch-nodes">${A('DOM')} ${A('事件')} ${A('Promise')} ${A('async/await')} ${A('类')} ${A('MVC')} ${A('NPM')} ${A('部署')}</div></div>
        <p style="margin-top:12px;color:var(--text-dim)">底层是语言核心，越往上越贴近真实应用；每层都建立在下层之上。</p>
    </div>`;
};

// ==================== 3. 学习路线 ====================
KnowledgeMap.journey = function() {
    return `
    <div class="km-journey">
        <h3>⏱️ 推荐学习路线（10 步）</h3>
        <div class="journey-step">${S('变量')} → 掌握值、变量、${S('数据类型')}与${S('运算符')}，能写顺序逻辑。</div>
        <div class="journey-step">${S('控制流')} → 用 if/else、switch、循环写出有判断和重复的程序。</div>
        <div class="journey-step">${S('函数')} → 学会封装与复用，理解${S('箭头函数')}与参数传递。</div>
        <div class="journey-step">${S('数组')} → 掌握${S('对象')}、${S('解构')}、${S('展开运算符')}等现代语法。</div>
        <div class="journey-step">${S('map')} → 用 ${S('filter')}、${S('reduce')} 做函数式数据处理。</div>
        <div class="journey-step">${S('DOM')} → 操作页面、绑定${S('事件')}，理解${S('事件委托')}。</div>
        <div class="journey-step">${S('执行上下文')} → 吃透${S('调用栈')}、${S('作用域链')}、${S('闭包')}、${S('this')}。</div>
        <div class="journey-step">${S('类')} → 学习${S('原型')}、${S('原型链')}、${S('继承')}、${S('封装')}。</div>
        <div class="journey-step">${S('Promise')} → 用 ${S('async/await')} 与 ${S('fetch')} 写异步，理解${S('事件循环')}。</div>
        <div class="journey-step">${S('模块')} → 用 ${S('NPM')}、${S('打包工具')}、${S('Git')} 完成${S('部署')}交付。</div>
    </div>`;
};

// ==================== 4. 分层对照 ====================
KnowledgeMap.layers = function() {
    return `
    <div class="km-layers">
        <h3>📚 关键概念对照表</h3>
        <table class="km-table">
            <tr><th>概念</th><th>区别要点</th></tr>
            <tr><td>let / const / var</td><td>${T('变量')}：const 不可重新赋值，var 函数级且会${T('提升')}。</td></tr>
            <tr><td>== vs ===</td><td>=== 不做${T('类型转换')}；== 会强制转换，优先用 ===。</td></tr>
            <tr><td>函数声明 vs 表达式</td><td>声明会${T('提升')}可先用后定义；表达式不提升。</td></tr>
            <tr><td>${T('原始值')} vs ${T('引用')}</td><td>原始值赋值即拷贝；对象赋值共享同一${T('引用')}。</td></tr>
            <tr><td>${T('微任务')} vs ${T('宏任务')}</td><td>${T('事件循环')}先清空微任务（Promise），再执行宏任务（timer）。</td></tr>
        </table>
        <h3 style="margin-top:16px">📚 同类方法对照表</h3>
        <table class="km-table">
            <tr><th>方法</th><th>作用</th></tr>
            <tr><td>${T('map')}</td><td>变换每个元素，返回等长新数组。</td></tr>
            <tr><td>${T('filter')}</td><td>筛选满足条件的元素。</td></tr>
            <tr><td>${T('reduce')}</td><td>归约为单个值。</td></tr>
        </table>
    </div>`;
};

// ==================== 5. 选型决策 ====================
KnowledgeMap.decision = function() {
    return `
    <div class="km-decision">
        <h3>🧭 常见选型决策</h3>
        <div class="decision-tree">
            <b>声明变量？</b><br>
            ├─ 不需要改 → 用 const（${T('变量')}默认选择）<br>
            ├─ 需要重新赋值 → 用 let<br>
            └─ 避免使用 var（函数级 + ${T('提升')}易出 bug）
        </div>
        <div class="decision-tree">
            <b>选哪个数组方法？</b><br>
            ├─ 变换每项 → ${T('map')}<br>
            ├─ 筛选 → ${T('filter')}<br>
            ├─ 汇总成一个值 → ${T('reduce')}<br>
            └─ 查找单个 → find
        </div>
        <div class="decision-tree">
            <b>选哪种数据结构？</b><br>
            ├─ 有序列表 → ${T('数组')}<br>
            ├─ 唯一值集合 → ${T('Set')}<br>
            ├─ 键值（字符串键） → ${T('对象')}<br>
            └─ 键值（任意键） → ${T('Map')}
        </div>
        <div class="decision-tree">
            <b>怎么写异步？</b><br>
            ├─ 现代首选 → ${T('async/await')} + ${T('fetch')}<br>
            ├─ 链式处理 → ${T('Promise')}.then<br>
            └─ 避免嵌套回调（回调地狱）
        </div>
    </div>`;
};

// ==================== 6. 实战清单 ====================
KnowledgeMap.practice = function() {
    return `
    <div class="km-practice">
        <h3>💼 实战检查清单</h3>
        <div class="practice-card"><b>① 写基础逻辑</b><br>用 ${T('变量')}、${T('控制流')}、${T('函数')} 实现猜数字、Pig Game 等小游戏。</div>
        <div class="practice-card"><b>② 处理数据</b><br>用 ${T('map')}/${T('filter')}/${T('reduce')} 与 ${T('解构')} 完成 Bankist 的账户与交易计算。</div>
        <div class="practice-card"><b>③ 操作页面</b><br>用 ${T('DOM')}、${T('事件')}、${T('事件委托')} 构建标签页、滑块、粘性导航。</div>
        <div class="practice-card"><b>④ 写面向对象</b><br>用 ${T('类')}、${T('继承')}、${T('封装')} 管理 Mapty 的锻炼数据。</div>
        <div class="practice-card"><b>⑤ 联网取数</b><br>用 ${T('async/await')} + ${T('fetch')} 从 API 加载 Forkify 菜谱并处理错误。</div>
        <div class="practice-card"><b>⑥ 工程化交付</b><br>用 ${T('模块')}、${T('NPM')}、${T('打包工具')}、${T('Git')} 完成 ${T('MVC')} 架构与${T('部署')}上线。</div>
    </div>`;
};

KnowledgeMap.render = function(tab) {
    const fn = KnowledgeMap[tab];
    return typeof fn === 'function' ? fn() : '<p>未知标签页</p>';
};

if (typeof window !== 'undefined') window.KnowledgeMap = KnowledgeMap;
