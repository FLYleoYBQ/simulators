/**
 * 小模拟器集合（前置知识用）
 *
 * 每个前置知识对应一个函数，函数名与 data.js 中 PREREQUISITE_DATA 的 sim 字段一致。
 * 函数接收 container DOM，渲染交互式动画演示。
 */

const MiniSimulators = {};

function miniWrap(html, actions = '') {
    return `<div class="mini-sim">${html}${actions ? `<div class="mini-actions">${actions}</div>` : ''}</div>`;
}

function miniBall(container, opts = {}) {
    if (!container) return;
    const b = document.createElement('div');
    b.className = 'mini-ball';
    b.textContent = opts.label || '•';
    b.style.background = opts.color || 'var(--blue)';
    b.style.color = opts.text || '#000';
    b.style.setProperty('--dur', opts.dur || '1s');
    b.style.top = opts.top !== undefined ? opts.top : '50%';
    b.style.transform = 'translateY(-50%)';
    container.appendChild(b);
    setTimeout(() => b.remove(), parseFloat((opts.dur || '1s').replace('s', '')) * 1000);
    return b;
}

function miniSet(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

// ==================== 指针 ====================
MiniSimulators.pointer = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">指针保存的是另一个变量的<b>地址</b>。* 解引用取值，&amp; 取地址。</p>
        <div class="mini-stage" id="ptr-stage">
            <div style="display:flex;justify-content:space-around;align-items:center;height:80px">
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-dim)">变量 x</div>
                    <div id="ptr-x" style="background:rgba(0,229,255,.2);border-radius:6px;padding:10px 16px;font-family:var(--mono);color:var(--blue)">10</div>
                    <div style="font-size:10px;color:var(--text-muted)">@2000</div>
                </div>
                <div style="font-size:20px;color:var(--green)" id="ptr-arrow">→</div>
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-dim)">指针 p</div>
                    <div id="ptr-p" style="background:rgba(168,85,247,.2);border-radius:6px;padding:10px 16px;font-family:var(--mono);color:var(--purple)">2000</div>
                    <div style="font-size:10px;color:var(--text-muted)">p = &amp;x</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="ptr-result">点「解引用」看 *p 如何读到 x 的值</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._ptrDeref()">▶ *p 解引用</button>
       <button class="btn-mini-action" onclick="MiniSimulators._ptrWrite()">▶ *p = 99 修改</button>`);
};
MiniSimulators._ptrDeref = function() {
    miniBall(document.getElementById('ptr-stage'), { label: 'p', color: 'var(--purple)', dur: '0.8s', top: '40%' });
    miniSet('ptr-result', '*p 顺着地址 2000 找到 x，读出值 = 10');
    const x = document.getElementById('ptr-x'); if (x) x.classList.add('node-flash');
};
MiniSimulators._ptrWrite = function() {
    miniSet('ptr-x', '99');
    miniSet('ptr-result', '*p = 99 直接通过指针改写了 x，现在 x = 99');
    const x = document.getElementById('ptr-x'); if (x) x.classList.add('node-flash');
};

// ==================== 结构体 ====================
MiniSimulators.structure = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">结构体把多个<b>不同类型</b>的字段打包成一个整体，连续存放。</p>
        <div class="mini-stage" id="st-stage">
            <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">struct Student { int id; char grade; float gpa; }</div>
            <div id="st-fields" style="display:flex;gap:4px"></div>
        </div>
        <div class="mini-result" id="st-result">点「填充」逐字段写入内存</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._stFill()">▶ 填充字段</button>`);
};
MiniSimulators._stFill = function() {
    const fields = [
        { n: 'id', v: '101', sz: '4B', c: 'var(--blue)' },
        { n: 'grade', v: 'A', sz: '1B', c: 'var(--yellow)' },
        { n: 'gpa', v: '3.8', sz: '4B', c: 'var(--green)' }
    ];
    const box = document.getElementById('st-fields');
    if (box) box.innerHTML = '';
    fields.forEach((f, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'bounce-in';
        e.style.cssText = `flex:1;text-align:center;background:rgba(0,0,0,.3);border-top:3px solid ${f.c};border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px`;
        e.innerHTML = `${f.n}<br><b style="color:${f.c}">${f.v}</b><br><small style="color:var(--text-muted)">${f.sz}</small>`;
        box.appendChild(e);
        miniSet('st-result', `写入 ${f.n} = ${f.v}（占 ${f.sz}），整个结构连续存放`);
    }, i * 600));
};

// ==================== 引用 ====================
MiniSimulators.reference = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">C++ 引用是变量的<b>别名</b>，操作引用就是操作原变量。</p>
        <div class="mini-stage" id="ref-stage">
            <div style="display:flex;justify-content:center;align-items:center;gap:20px;height:80px">
                <div id="ref-box" style="background:rgba(0,229,255,.2);border-radius:8px;padding:16px 24px;font-family:var(--mono);font-size:18px;color:var(--blue)">a = 5</div>
                <div style="text-align:center;font-size:11px;color:var(--text-dim)">int&amp; r = a;<br>r 和 a 是同一块内存</div>
            </div>
        </div>
        <div class="mini-result" id="ref-result">点「改 r」看 a 同步变化</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._refChange()">▶ r = 8</button>`);
};
MiniSimulators._refChange = function() {
    miniSet('ref-box', 'a = 8');
    const b = document.getElementById('ref-box'); if (b) b.classList.add('node-flash');
    miniSet('ref-result', '改 r 即改 a：引用没有自己的内存，就是 a 的别名');
};

// ==================== 数组 ====================
MiniSimulators.arrayBasic = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">数组连续存放，下标 i 直接定位：地址 = 基址 + i × 元素大小。</p>
        <div class="mini-stage" id="arr-stage">
            <div style="display:flex;gap:3px" id="arr-cells">
                ${[5, 8, 2, 9, 4].map((v, i) => `<div id="arr-c-${i}" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border-radius:4px;padding:10px 0;font-family:var(--mono)"><div style="font-size:9px;color:var(--text-muted)">[${i}]</div>${v}</div>`).join('')}
            </div>
        </div>
        <div class="mini-result" id="arr-result">点「访问 a[3]」看 O(1) 随机访问</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._arrAccess()">▶ 访问 a[3]</button>`);
};
MiniSimulators._arrAccess = function() {
    const c = document.getElementById('arr-c-3');
    if (c) { c.style.background = 'rgba(0,229,255,.3)'; c.classList.add('node-flash'); }
    miniBall(document.getElementById('arr-stage'), { label: '3', color: 'var(--blue)', dur: '0.6s', top: '50%' });
    miniSet('arr-result', 'a[3]：地址 = 基址 + 3×4，一步算出，O(1) 访问，值 = 9');
};

// ==================== 参数传递 ====================
MiniSimulators.paramPass = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">三种传参：传值（拷贝）、传地址（指针）、传引用（别名）。</p>
        <div class="mini-stage" id="pp-stage">
            <div id="pp-rows" style="display:flex;flex-direction:column;gap:6px;font-size:11px"></div>
        </div>
        <div class="mini-result" id="pp-result">点「对比」看三种方式能否改到原值</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._ppCompare()">▶ 对比三种</button>`);
};
MiniSimulators._ppCompare = function() {
    const rows = [
        { n: '传值 (int x)', r: '拷贝副本，改不到原值', c: 'var(--red)' },
        { n: '传地址 (int* x)', r: '通过指针可改原值', c: 'var(--green)' },
        { n: '传引用 (int& x)', r: '别名，可直接改原值', c: 'var(--green)' }
    ];
    const box = document.getElementById('pp-rows');
    if (box) box.innerHTML = '';
    rows.forEach((row, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${row.c};border-radius:0 4px 4px 0;padding:6px 10px;font-family:var(--mono)`;
        e.innerHTML = `<b>${row.n}</b> — <span style="color:${row.c}">${row.r}</span>`;
        box.appendChild(e);
        miniSet('pp-result', `${row.n}：${row.r}`);
    }, i * 700));
};

// ==================== 类与构造函数 ====================
MiniSimulators.cppClass = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">类把数据和操作封装在一起，构造函数在创建对象时自动初始化。</p>
        <div class="mini-stage" id="cls-stage">
            <div id="cls-box" style="border:1px solid var(--purple);border-radius:8px;padding:10px">
                <div style="color:var(--purple);font-size:12px;text-align:center;margin-bottom:6px">class Rectangle</div>
                <div id="cls-fields" style="font-family:var(--mono);font-size:11px;color:var(--text-dim)">length = ?，width = ?</div>
            </div>
        </div>
        <div class="mini-result" id="cls-result">点「new」调用构造函数</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._clsNew()">▶ new Rectangle(4,3)</button>
       <button class="btn-mini-action" onclick="MiniSimulators._clsArea()">▶ area()</button>`);
};
MiniSimulators._clsNew = function() {
    miniSet('cls-fields', 'length = 4，width = 3');
    const b = document.getElementById('cls-box'); if (b) b.classList.add('node-flash');
    miniSet('cls-result', '构造函数 Rectangle(4,3) 自动给成员赋初值');
};
MiniSimulators._clsArea = function() {
    miniSet('cls-result', '调用成员函数 area() = length × width = 4 × 3 = 12');
    miniBall(document.getElementById('cls-stage'), { label: '12', color: 'var(--purple)', dur: '0.7s', top: '50%' });
};

// ==================== 模板类 ====================
MiniSimulators.templateClass = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">模板用类型参数 T 写一份通用代码，编译期为每种类型生成具体版本。</p>
        <div class="mini-stage" id="tpl-stage">
            <div style="text-align:center;font-family:var(--mono);font-size:12px;color:var(--blue);margin-bottom:8px">template&lt;class T&gt; class Stack { T data[100]; }</div>
            <div id="tpl-insts" style="display:flex;gap:8px;justify-content:center"></div>
        </div>
        <div class="mini-result" id="tpl-result">点「实例化」生成不同类型的栈</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._tplInst()">▶ 实例化</button>`);
};
MiniSimulators._tplInst = function() {
    const types = [{ t: 'int', c: 'var(--blue)' }, { t: 'float', c: 'var(--green)' }, { t: 'char', c: 'var(--yellow)' }];
    const box = document.getElementById('tpl-insts');
    if (box) box.innerHTML = '';
    types.forEach((ty, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'bounce-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border:1px solid ${ty.c};border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:11px;color:${ty.c}`;
        e.textContent = `Stack<${ty.t}>`;
        box.appendChild(e);
        miniSet('tpl-result', `编译器生成 Stack<${ty.t}>：一份模板，多种类型复用`);
    }, i * 600));
};

// ==================== 大 O 记号 ====================
MiniSimulators.bigO = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">大 O 描述最坏情况下运行量随 n 增长的<b>上界</b>，忽略系数与低阶项。</p>
        <div class="mini-stage" id="bigo-stage">
            <div id="bigo-bars" style="display:flex;flex-direction:column;gap:6px"></div>
        </div>
        <div class="mini-result" id="bigo-result">点「演示」看 3n²+5n+2 为何是 O(n²)</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._bigoShow()">▶ 取最高阶</button>`);
};
MiniSimulators._bigoShow = function() {
    const terms = [
        { t: '3n²', w: '100%', c: 'var(--pink)', keep: true },
        { t: '5n', w: '30%', c: 'var(--yellow)', keep: false },
        { t: '2', w: '8%', c: 'var(--text-muted)', keep: false }
    ];
    const box = document.getElementById('bigo-bars');
    if (box) box.innerHTML = '';
    terms.forEach((tm, i) => setTimeout(() => {
        if (!box) return;
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;gap:8px';
        row.innerHTML = `<span style="width:40px;font-family:var(--mono);font-size:11px;color:${tm.c}">${tm.t}</span>
            <div style="flex:1;height:16px;background:rgba(0,0,0,.3);border-radius:4px;overflow:hidden"><div class="grow-bar" style="height:100%;width:${tm.w};background:${tm.c}"></div></div>
            <span style="font-size:10px;color:${tm.keep ? 'var(--green)' : 'var(--text-muted)'}">${tm.keep ? '保留' : '舍弃'}</span>`;
        box.appendChild(row);
        miniSet('bigo-result', tm.keep ? `n 很大时 ${tm.t} 占主导 → O(n²)` : `${tm.t} 相对很小，忽略`);
    }, i * 700));
};

// ==================== 渐进比较 ====================
MiniSimulators.asymptotic = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">n 足够大时，函数增长速度的高低排序是固定的。</p>
        <div class="mini-stage" id="asy-stage">
            <div id="asy-line" style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="asy-result">点「排序」从慢到快排列增长阶</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._asySort()">▶ 增长排序</button>`);
};
MiniSimulators._asySort = function() {
    const order = [
        { o: 'O(1)', c: 'var(--green)' }, { o: '<', c: 'var(--text-muted)' },
        { o: 'O(log n)', c: 'var(--blue)' }, { o: '<', c: 'var(--text-muted)' },
        { o: 'O(n)', c: 'var(--yellow)' }, { o: '<', c: 'var(--text-muted)' },
        { o: 'O(n log n)', c: 'var(--purple)' }, { o: '<', c: 'var(--text-muted)' },
        { o: 'O(n²)', c: 'var(--pink)' }, { o: '<', c: 'var(--text-muted)' },
        { o: 'O(2ⁿ)', c: 'var(--red)' }
    ];
    const box = document.getElementById('asy-line');
    if (box) box.innerHTML = '';
    order.forEach((it, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('span');
        e.className = 'bounce-in';
        e.style.cssText = it.o === '<' ? 'color:var(--text-muted)' : `background:rgba(0,0,0,.3);border-radius:4px;padding:4px 8px;color:${it.c}`;
        e.textContent = it.o;
        box.appendChild(e);
        if (it.o !== '<') miniSet('asy-result', `${it.o} 加入排序，越靠右增长越快`);
    }, i * 350));
};

// ==================== 在线编译器 ====================
MiniSimulators.onlineCompiler = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">无需安装，浏览器里直接写、编译、运行 C/C++ 代码。</p>
        <div class="mini-stage" id="oc-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--green);background:rgba(0,0,0,.4);border-radius:6px;padding:10px">
                #include &lt;stdio.h&gt;<br>int main(){ printf("Hello DS!"); }
            </div>
            <div id="oc-out" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text-dim)">输出区：等待运行...</div>
        </div>
        <div class="mini-result" id="oc-result">点「运行」看在线编译流程</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._ocRun()">▶ 编译并运行</button>`);
};
MiniSimulators._ocRun = function() {
    const steps = ['① 上传源码到服务器', '② 服务器 gcc 编译', '③ 运行可执行文件', '④ 返回输出: Hello DS!'];
    steps.forEach((s, i) => setTimeout(() => {
        miniBall(document.getElementById('oc-stage'), { label: String(i + 1), color: 'var(--blue)', dur: '0.6s', top: '30%' });
        miniSet('oc-result', s);
        if (i === steps.length - 1) miniSet('oc-out', '输出区：Hello DS!');
    }, i * 600));
};

// ==================== IDE 安装 ====================
MiniSimulators.ideSetup = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">本地开发可选多种 IDE，按平台挑一个即可。</p>
        <div class="mini-stage" id="ide-stage">
            <div id="ide-list" style="display:flex;flex-direction:column;gap:5px"></div>
        </div>
        <div class="mini-result" id="ide-result">点「列出」查看常用 IDE</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._ideList()">▶ 列出 IDE</button>`);
};
MiniSimulators._ideList = function() {
    const ides = [
        { n: 'Dev-C++', d: '轻量，适合初学者（Windows）', c: 'var(--green)' },
        { n: 'CodeBlocks', d: '跨平台、开源', c: 'var(--blue)' },
        { n: 'Visual Studio', d: '功能强大（Windows）', c: 'var(--purple)' },
        { n: 'Xcode', d: 'macOS 官方 IDE', c: 'var(--yellow)' }
    ];
    const box = document.getElementById('ide-list');
    if (box) box.innerHTML = '';
    ides.forEach((it, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${it.c};border-radius:0 4px 4px 0;padding:6px 10px;font-size:11px`;
        e.innerHTML = `<b style="color:${it.c}">${it.n}</b> — ${it.d}`;
        box.appendChild(e);
        miniSet('ide-result', `${it.n}：${it.d}`);
    }, i * 500));
};

// ==================== 调试技巧 ====================
MiniSimulators.debugging = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">调试器让你逐行执行、查看变量、定位 bug。</p>
        <div class="mini-stage" id="dbg-stage">
            <div id="dbg-code" style="font-family:var(--mono);font-size:11px;line-height:1.8">
                <div id="dbg-l1">int x = 5;</div>
                <div id="dbg-l2">int y = x * 2;</div>
                <div id="dbg-l3">printf("%d", y);</div>
            </div>
            <div id="dbg-vars" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--yellow)">变量监视：—</div>
        </div>
        <div class="mini-result" id="dbg-result">点「单步」逐行执行并观察变量</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._dbgStep()">▶ 单步执行</button>`);
};
MiniSimulators._dbgStep = function() {
    const lines = [
        { id: 'dbg-l1', v: 'x = 5', r: '执行第1行：给 x 赋值 5' },
        { id: 'dbg-l2', v: 'x = 5, y = 10', r: '执行第2行：y = x*2 = 10' },
        { id: 'dbg-l3', v: 'x = 5, y = 10 → 输出 10', r: '执行第3行：打印 y = 10' }
    ];
    ['dbg-l1', 'dbg-l2', 'dbg-l3'].forEach(id => { const e = document.getElementById(id); if (e) e.style.background = 'transparent'; });
    lines.forEach((ln, i) => setTimeout(() => {
        const e = document.getElementById(ln.id);
        if (e) { e.style.background = 'rgba(0,229,255,.2)'; }
        miniSet('dbg-vars', '变量监视：' + ln.v);
        miniSet('dbg-result', ln.r);
    }, i * 800));
};

if (typeof window !== 'undefined') window.MiniSimulators = MiniSimulators;


/* ==================================================================
 * 概念小模拟库（前置知识卡片用）——覆盖全 7 模块知识点的基石概念
 * 知识点在 data.js 用 prereqSims: ["key", ...] 引用这里的函数。
 * 标签表 PREREQ_SIM_LABELS：key -> 按钮中文名。
 * ================================================================== */
var PREREQ_SIM_LABELS = {
    // —— 已有（复用）——
    pointer: '指针', structure: '结构体', reference: 'C++引用', arrayBasic: '数组',
    paramPass: '参数传递', cppClass: '类与构造', templateClass: '模板类',
    bigO: '大O记号', asymptotic: '渐进比较', onlineCompiler: '在线编译器',
    ideSetup: 'IDE安装', debugging: '调试技巧',
    // —— 新增 · 基础/递归 ——
    memoryLayout: '栈区与堆区', recursionCall: '递归调用栈', memoization: '记忆化',
    divideConquerMini: '分治思想',
    // —— 新增 · 线性结构 ——
    binarySearchMini: '二分查找', linkedNode: '链表节点', stackLifo: '栈(LIFO)',
    queueFifo: '队列(FIFO)', modCircular: '取模回绕',
    // —— 新增 · 树与堆 ——
    binaryTreeMini: '二叉树', bstProperty: 'BST有序性', treeTraversalMini: '遍历顺序',
    heapProperty: '堆序性质', rotationMini: '树旋转',
    // —— 新增 · 排序/哈希/图 ——
    sortSwap: '比较与交换', hashMap: '哈希映射', graphEdge: '顶点与边',
    bfsQueue: 'BFS逐层', dfsStack: 'DFS深入',
    // —— 新增 · 策略 ——
    greedyChoice: '贪心选择', dpTable: 'DP填表', backtrackMini: '回溯试错',
    disjointSetMini: '并查集'
};
if (typeof window !== 'undefined') window.PREREQ_SIM_LABELS = PREREQ_SIM_LABELS;

// ==================== 栈区与堆区 ====================
MiniSimulators.memoryLayout = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">主存分三区：<b>栈区</b>放局部变量(自动回收)，<b>堆区</b>放 malloc 的动态数据(手动 free)。</p>
        <div class="mini-stage" id="mem-stage">
            <div style="display:flex;gap:8px">
                <div style="flex:1;text-align:center"><div style="font-size:11px;color:var(--blue);margin-bottom:4px">栈区 Stack</div><div id="mem-stack" style="min-height:70px;background:rgba(0,229,255,.08);border:1px solid var(--blue);border-radius:6px;padding:6px;font-family:var(--mono);font-size:11px"></div></div>
                <div style="flex:1;text-align:center"><div style="font-size:11px;color:var(--green);margin-bottom:4px">堆区 Heap</div><div id="mem-heap" style="min-height:70px;background:rgba(34,197,94,.08);border:1px solid var(--green);border-radius:6px;padding:6px;font-family:var(--mono);font-size:11px"></div></div>
            </div>
        </div>
        <div class="mini-result" id="mem-result">点「分配」看局部变量与 malloc 分别落在哪</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._memAlloc()">▶ 分配</button>
       <button class="btn-mini-action" onclick="MiniSimulators._memFree()">▶ 函数返回/free</button>`);
};
MiniSimulators._memAlloc = function() {
    const sk = document.getElementById('mem-stack'), hp = document.getElementById('mem-heap');
    if (sk) sk.innerHTML = '<div class="data-in">int a = 5;</div><div class="data-in">int* p;</div>';
    if (hp) hp.innerHTML = '<div class="bounce-in">[100]→malloc(40)</div>';
    miniSet('mem-result', 'a、p 这种局部变量进栈区；malloc 申请的 40 字节在堆区，p 存它的地址');
};
MiniSimulators._memFree = function() {
    const sk = document.getElementById('mem-stack'), hp = document.getElementById('mem-heap');
    if (sk) sk.innerHTML = '<div style="color:var(--text-muted)">(已自动回收)</div>';
    if (hp) hp.innerHTML = '<div style="color:var(--text-muted)">(需手动 free，否则泄漏)</div>';
    miniSet('mem-result', '函数返回时栈区自动清空；堆区不会自动回收，忘记 free 就内存泄漏');
};

// ==================== 递归调用栈 ====================
MiniSimulators.recursionCall = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">每次递归调用压入一帧，到达基准后逐层返回(弹出)。以 fact(3) 为例。</p>
        <div class="mini-stage" id="rec-stage">
            <div id="rec-frames" style="display:flex;flex-direction:column-reverse;gap:3px;min-height:90px"></div>
        </div>
        <div class="mini-result" id="rec-result">点「展开」逐层压栈，点「返回」逐层弹栈</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._recDown()">▶ 下行展开</button>
       <button class="btn-mini-action" onclick="MiniSimulators._recUp()">▶ 上行返回</button>`);
};
MiniSimulators._recDown = function() {
    const frames = ['fact(3): 3*fact(2)', 'fact(2): 2*fact(1)', 'fact(1): 1*fact(0)', 'fact(0)=1 ← 基准'];
    const box = document.getElementById('rec-frames');
    if (box) box.innerHTML = '';
    frames.forEach((f, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'background:rgba(0,229,255,.12);border-left:3px solid var(--blue);border-radius:0 4px 4px 0;padding:5px 8px;font-family:var(--mono);font-size:11px';
        e.textContent = f;
        box.appendChild(e);
        miniSet('rec-result', '压入 ' + f + (i === 3 ? '：到达基准，停止下行' : ''));
    }, i * 600));
};
MiniSimulators._recUp = function() {
    const rets = ['fact(0)=1', 'fact(1)=1*1=1', 'fact(2)=2*1=2', 'fact(3)=3*2=6'];
    rets.forEach((r, i) => setTimeout(() => {
        const box = document.getElementById('rec-frames');
        if (box && box.lastChild) box.removeChild(box.lastChild);
        miniSet('rec-result', '返回 ' + r + '：弹出该帧，结果带回上一层');
    }, i * 700));
};

// ==================== 记忆化 ====================
MiniSimulators.memoization = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">把算过的子问题存进缓存表，再遇到直接取，避免重复计算。以斐波那契为例。</p>
        <div class="mini-stage" id="memo-stage">
            <div id="memo-cache" style="display:flex;gap:4px;flex-wrap:wrap;font-family:var(--mono);font-size:11px;min-height:40px"></div>
        </div>
        <div class="mini-result" id="memo-result">点「计算」看缓存如何省掉重复递归</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._memoRun()">▶ 计算 fib(5)</button>`);
};
MiniSimulators._memoRun = function() {
    const steps = [
        { k: 'fib(0)=0', hit: false }, { k: 'fib(1)=1', hit: false },
        { k: 'fib(2)=1', hit: false }, { k: 'fib(3)=2', hit: false },
        { k: 'fib(2) 命中缓存', hit: true }, { k: 'fib(4)=3', hit: false },
        { k: 'fib(3) 命中缓存', hit: true }, { k: 'fib(5)=5', hit: false }
    ];
    const box = document.getElementById('memo-cache');
    if (box) box.innerHTML = '';
    steps.forEach((s, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('span');
        e.className = 'bounce-in';
        e.style.cssText = `border-radius:4px;padding:4px 8px;background:${s.hit ? 'rgba(34,197,94,.2)' : 'rgba(0,0,0,.3)'};color:${s.hit ? 'var(--green)' : 'var(--text)'}`;
        e.textContent = s.k;
        box.appendChild(e);
        miniSet('memo-result', s.hit ? s.k + '：直接取用，不再展开递归（这就是提速关键）' : '计算并缓存 ' + s.k);
    }, i * 600));
};

// ==================== 分治思想 ====================
MiniSimulators.divideConquerMini = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">分治三步：把大问题<b>分解</b>成同构小问题、递归<b>求解</b>、再<b>合并</b>结果。</p>
        <div class="mini-stage" id="dc-stage">
            <div id="dc-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="dc-result">点「演示」看 [8,3,5,1] 如何分而治之</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._dcRun()">▶ 分解→合并</button>`);
};
MiniSimulators._dcRun = function() {
    const rows = [
        { t: '[8,3,5,1]', c: 'var(--blue)', r: '分解：拆成两半' },
        { t: '[8,3]  [5,1]', c: 'var(--yellow)', r: '继续分解到最小' },
        { t: '[8][3] [5][1]', c: 'var(--text-muted)', r: '单元素天然有序' },
        { t: '[3,8]  [1,5]', c: 'var(--purple)', r: '合并：两两有序归并' },
        { t: '[1,3,5,8]', c: 'var(--green)', r: '合并完成，整体有序' }
    ];
    const box = document.getElementById('dc-rows');
    if (box) box.innerHTML = '';
    rows.forEach((row, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `text-align:center;background:rgba(0,0,0,.3);border:1px solid ${row.c};border-radius:6px;padding:6px;color:${row.c}`;
        e.textContent = row.t;
        box.appendChild(e);
        miniSet('dc-result', row.r);
    }, i * 700));
};

// ==================== 二分查找 ====================
MiniSimulators.binarySearchMini = function(container) {
    const arr = [1, 3, 5, 7, 9, 11, 13];
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">有序数组里查 11：每次比较中间元素 mid，按大小砍掉一半区间，O(log n)。</p>
        <div class="mini-stage" id="bs-stage">
            <div style="display:flex;gap:3px" id="bs-cells">
                ${arr.map((v, i) => `<div id="bs-c-${i}" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border-radius:4px;padding:10px 0;font-family:var(--mono);transition:all .3s"><div style="font-size:9px;color:var(--text-muted)">[${i}]</div>${v}</div>`).join('')}
            </div>
        </div>
        <div class="mini-result" id="bs-result">点「查找」看 low/mid/high 如何折半逼近 11</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._bsRun()">▶ 查找 11</button>`);
};
MiniSimulators._bsRun = function() {
    const arr = [1, 3, 5, 7, 9, 11, 13];
    const steps = [
        { low: 0, high: 6, mid: 3, r: 'low=0 high=6，mid=3 值=7 < 11，目标在右半，low 移到 4' },
        { low: 4, high: 6, mid: 5, r: 'low=4 high=6，mid=5 值=11 = 11，命中！下标 5' }
    ];
    arr.forEach((v, i) => {
        const c = document.getElementById('bs-c-' + i);
        if (c) c.style.background = 'rgba(0,0,0,.3)';
    });
    steps.forEach((s, k) => setTimeout(() => {
        arr.forEach((v, i) => {
            const c = document.getElementById('bs-c-' + i);
            if (!c) return;
            if (i < s.low || i > s.high) c.style.background = 'rgba(255,255,255,.03)';
            else if (i === s.mid) c.style.background = 'rgba(234,179,8,.35)';
            else c.style.background = 'rgba(0,229,255,.12)';
        });
        const m = document.getElementById('bs-c-' + s.mid);
        if (m) m.classList.add('node-flash');
        miniSet('bs-result', s.r);
    }, k * 900));
};

// ==================== 链表节点 ====================
MiniSimulators.linkedNode = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">链表节点 = 数据 + next 指针。指针把分散的节点串成一条链，靠 next 找到下一个。</p>
        <div class="mini-stage" id="ln-stage">
            <div id="ln-row" style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;min-height:60px"></div>
        </div>
        <div class="mini-result" id="ln-result">点「串联」把 head 和 A B C 用 next 连起来</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._lnLink()">▶ 串联节点</button>`);
};
MiniSimulators._lnLink = function() {
    const nodes = [
        { d: 'head', c: 'var(--yellow)', data: false },
        { d: 'A', c: 'var(--blue)', data: true },
        { d: 'B', c: 'var(--blue)', data: true },
        { d: 'C', c: 'var(--blue)', data: true },
        { d: 'NULL', c: 'var(--text-muted)', data: false }
    ];
    const box = document.getElementById('ln-row');
    if (box) box.innerHTML = '';
    nodes.forEach((n, i) => {
        setTimeout(() => {
            if (!box) return;
            if (i > 0) {
                const arr = document.createElement('span');
                arr.className = 'bounce-in';
                arr.style.cssText = 'color:var(--green);font-size:18px';
                arr.textContent = '→';
                box.appendChild(arr);
            }
            const e = document.createElement('div');
            e.className = 'bounce-in';
            if (n.data) {
                e.style.cssText = `display:flex;border:1px solid ${n.c};border-radius:6px;overflow:hidden;font-family:var(--mono);font-size:12px`;
                e.innerHTML = `<span style="padding:8px 10px;color:${n.c};border-right:1px solid ${n.c}">${n.d}</span><span style="padding:8px 8px;color:var(--text-dim)">next</span>`;
            } else {
                e.style.cssText = `padding:8px 12px;border:1px dashed ${n.c};border-radius:6px;font-family:var(--mono);font-size:12px;color:${n.c}`;
                e.textContent = n.d;
            }
            box.appendChild(e);
            miniSet('ln-result', i === 0 ? 'head 指针指向链表第一个节点' : (n.d === 'NULL' ? 'C.next = NULL 表示链表到此结束' : '节点 ' + n.d + ' 通过 next 接到链上'));
        }, i * 650);
    });
};

// ==================== 栈 LIFO ====================
MiniSimulators.stackLifo = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">栈像一摞盘子：只能从<b>顶部</b>进出。后进先出 LIFO，最后压入的最先弹出。</p>
        <div class="mini-stage" id="sk-stage">
            <div style="display:flex;flex-direction:column-reverse;align-items:center;gap:3px;min-height:120px;justify-content:flex-start" id="sk-box"></div>
            <div style="text-align:center;font-size:10px;color:var(--text-muted);margin-top:4px">↑ 栈顶 top（进出口）</div>
        </div>
        <div class="mini-result" id="sk-result">点「push」从顶压入，点「pop」从顶弹出</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._skPush()">▶ push 3 个</button>
       <button class="btn-mini-action" onclick="MiniSimulators._skPop()">▶ pop 顶部</button>`);
};
MiniSimulators._skMake = function(v) {
    const e = document.createElement('div');
    e.className = 'bounce-in sk-item';
    e.style.cssText = 'width:90px;text-align:center;background:rgba(168,85,247,.2);border:1px solid var(--purple);border-radius:6px;padding:8px;font-family:var(--mono);color:var(--purple)';
    e.textContent = v;
    return e;
};
MiniSimulators._skPush = function() {
    const box = document.getElementById('sk-box');
    if (box) box.innerHTML = '';
    const vals = ['10', '20', '30'];
    vals.forEach((v, i) => setTimeout(() => {
        if (!box) return;
        box.appendChild(MiniSimulators._skMake(v));
        miniSet('sk-result', 'push(' + v + ')：从栈顶压入，' + v + ' 现在在最上面');
    }, i * 600));
};
MiniSimulators._skPop = function() {
    const box = document.getElementById('sk-box');
    if (!box || !box.lastElementChild) { miniSet('sk-result', '栈空了，先 push 几个再 pop'); return; }
    const top = box.lastElementChild;
    const v = top.textContent;
    top.style.transition = 'all .4s';
    top.style.opacity = '0';
    top.style.transform = 'translateY(-20px)';
    setTimeout(() => { if (top.parentNode) top.parentNode.removeChild(top); }, 380);
    miniSet('sk-result', 'pop()：弹出栈顶 ' + v + '（最后进的最先出，这就是 LIFO）');
};

// ==================== 队列 FIFO ====================
MiniSimulators.queueFifo = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">队列像排队：队尾进、队头出。先进先出 FIFO，先来的先被处理。</p>
        <div class="mini-stage" id="qf-stage">
            <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text-muted);margin-bottom:4px"><span>← 队头 front（出口）</span><span>队尾 rear（入口） →</span></div>
            <div style="display:flex;align-items:center;gap:4px;min-height:50px" id="qf-box"></div>
        </div>
        <div class="mini-result" id="qf-result">点「enqueue」从队尾进，点「dequeue」从队头出</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._qfEnq()">▶ enqueue 3 个</button>
       <button class="btn-mini-action" onclick="MiniSimulators._qfDeq()">▶ dequeue 队头</button>`);
};
MiniSimulators._qfEnq = function() {
    const box = document.getElementById('qf-box');
    if (box) box.innerHTML = '';
    const vals = ['A', 'B', 'C'];
    vals.forEach((v, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'bounce-in';
        e.style.cssText = 'min-width:44px;text-align:center;background:rgba(0,229,255,.18);border:1px solid var(--blue);border-radius:6px;padding:10px;font-family:var(--mono);color:var(--blue)';
        e.textContent = v;
        box.appendChild(e);
        miniSet('qf-result', 'enqueue(' + v + ')：从队尾加入，排在最后面');
    }, i * 600));
};
MiniSimulators._qfDeq = function() {
    const box = document.getElementById('qf-box');
    if (!box || !box.firstElementChild) { miniSet('qf-result', '队列空了，先 enqueue 几个再 dequeue'); return; }
    const front = box.firstElementChild;
    const v = front.textContent;
    front.style.transition = 'all .4s';
    front.style.opacity = '0';
    front.style.transform = 'translateX(-20px)';
    setTimeout(() => { if (front.parentNode) front.parentNode.removeChild(front); }, 380);
    miniSet('qf-result', 'dequeue()：从队头取出 ' + v + '（最先进的最先出，这就是 FIFO）');
};

// ==================== 取模回绕 ====================
MiniSimulators.modCircular = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">环形下标用取模实现：i = (i + 1) % 6，走到 5 之后回到 0，永远在 0~5 之间循环。</p>
        <div class="mini-stage" id="mc-stage">
            <div style="display:flex;gap:4px;justify-content:center" id="mc-cells">
                ${[0, 1, 2, 3, 4, 5].map(i => `<div id="mc-c-${i}" style="width:40px;height:40px;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.3);border-radius:8px;font-family:var(--mono);transition:all .3s">${i}</div>`).join('')}
            </div>
            <div style="text-align:center;font-size:11px;color:var(--text-dim);margin-top:8px" id="mc-formula">i = 0</div>
        </div>
        <div class="mini-result" id="mc-result">点「前进」看下标如何 +1 取模回绕</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._mcStep()">▶ 前进一圈</button>`);
};
MiniSimulators._mcStep = function() {
    const seq = [0, 1, 2, 3, 4, 5, 0, 1];
    seq.forEach((cur, k) => setTimeout(() => {
        for (let i = 0; i < 6; i++) {
            const c = document.getElementById('mc-c-' + i);
            if (c) { c.style.background = 'rgba(0,0,0,.3)'; c.style.color = 'var(--text)'; }
        }
        const c = document.getElementById('mc-c-' + cur);
        if (c) { c.style.background = 'rgba(34,197,94,.3)'; c.style.color = 'var(--green)'; c.classList.add('node-flash'); }
        const prev = k === 0 ? 0 : seq[k - 1];
        miniSet('mc-formula', '(' + prev + ' + 1) % 6 = ' + cur);
        miniSet('mc-result', (k > 0 && prev === 5) ? '关键：5 + 1 = 6，6 % 6 = 0，下标回绕到开头！' : '前进到下标 ' + cur);
    }, k * 650));
};

// ==================== 二叉树 ====================
MiniSimulators.binaryTreeMini = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">二叉树：每个节点<b>最多两个孩子</b>（左孩子、右孩子）。顶端是根，末端无孩子的是叶。</p>
        <div class="mini-stage" id="bt-stage">
            <div style="position:relative;height:130px" id="bt-box">
                <svg width="100%" height="130" style="position:absolute;top:0;left:0">
                    <line x1="50%" y1="28" x2="28%" y2="92" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="50%" y1="28" x2="72%" y2="92" stroke="var(--text-muted)" stroke-width="2"/>
                </svg>
                <div id="bt-n-root" style="position:absolute;left:50%;top:6px;transform:translateX(-50%);width:38px;height:38px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">1</div>
                <div id="bt-n-l" style="position:absolute;left:28%;top:70px;transform:translateX(-50%);width:38px;height:38px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">2</div>
                <div id="bt-n-r" style="position:absolute;left:72%;top:70px;transform:translateX(-50%);width:38px;height:38px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">3</div>
            </div>
        </div>
        <div class="mini-result" id="bt-result">点「认识结构」逐个高亮根、孩子、叶</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._btShow()">▶ 认识结构</button>`);
};
MiniSimulators._btShow = function() {
    const steps = [
        { id: 'bt-n-root', c: 'var(--yellow)', r: '根 root（第 0 层）：整棵树的入口，没有父节点' },
        { id: 'bt-n-l', c: 'var(--blue)', r: '左孩子（第 1 层）：根节点 1 的左子节点 2' },
        { id: 'bt-n-r', c: 'var(--blue)', r: '右孩子（第 1 层）：根节点 1 的右子节点 3' },
        { id: 'leaf', c: 'var(--green)', r: '节点 2、3 都没有孩子，是叶子节点 leaf' }
    ];
    steps.forEach((s, k) => setTimeout(() => {
        if (k === 0) {
            ['bt-n-root', 'bt-n-l', 'bt-n-r'].forEach(id => {
                const e = document.getElementById(id);
                if (e) { e.style.borderColor = 'var(--text-muted)'; e.style.color = 'var(--text)'; }
            });
        }
        if (s.id === 'leaf') {
            ['bt-n-l', 'bt-n-r'].forEach(id => {
                const e = document.getElementById(id);
                if (e) { e.style.borderColor = s.c; e.style.color = s.c; e.classList.add('node-flash'); }
            });
        } else {
            const e = document.getElementById(s.id);
            if (e) { e.style.borderColor = s.c; e.style.color = s.c; e.classList.add('node-flash'); }
        }
        miniSet('bt-result', s.r);
    }, k * 850));
};

// ==================== BST 有序性 ====================
MiniSimulators.bstProperty = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">二叉搜索树 BST：任意节点都满足<b>左子树 &lt; 根 &lt; 右子树</b>。中序遍历必得升序序列。</p>
        <div class="mini-stage" id="bst-stage">
            <div style="position:relative;height:140px" id="bst-box">
                <svg width="100%" height="140" style="position:absolute;top:0;left:0">
                    <line x1="50%" y1="26" x2="26%" y2="68" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="50%" y1="26" x2="76%" y2="68" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="26%" y1="68" x2="14%" y2="112" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="26%" y1="68" x2="40%" y2="112" stroke="var(--text-muted)" stroke-width="2"/>
                </svg>
                <div id="bst-n5" style="position:absolute;left:50%;top:6px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--purple);font-family:var(--mono);color:var(--purple)">5</div>
                <div id="bst-n3" style="position:absolute;left:26%;top:48px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--blue);font-family:var(--mono);color:var(--blue)">3</div>
                <div id="bst-n8" style="position:absolute;left:76%;top:48px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--blue);font-family:var(--mono);color:var(--blue)">8</div>
                <div id="bst-n1" style="position:absolute;left:14%;top:92px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--green);font-family:var(--mono);color:var(--green)">1</div>
                <div id="bst-n4" style="position:absolute;left:40%;top:92px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--green);font-family:var(--mono);color:var(--green)">4</div>
            </div>
            <div style="text-align:center;font-family:var(--mono);font-size:13px;color:var(--text-dim);margin-top:4px" id="bst-seq">中序序列：?</div>
        </div>
        <div class="mini-result" id="bst-result">点「中序遍历」按 左→根→右 收集，得到升序</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._bstInorder()">▶ 中序遍历</button>`);
};
MiniSimulators._bstInorder = function() {
    const order = [
        { id: 'bst-n1', v: 1 }, { id: 'bst-n3', v: 3 },
        { id: 'bst-n4', v: 4 }, { id: 'bst-n5', v: 5 }, { id: 'bst-n8', v: 8 }
    ];
    const got = [];
    order.forEach((o, k) => setTimeout(() => {
        const e = document.getElementById(o.id);
        if (e) { e.classList.add('node-flash'); e.style.background = 'rgba(234,179,8,.3)'; }
        got.push(o.v);
        miniSet('bst-seq', '中序序列：' + got.join(' < '));
        miniSet('bst-result', k === order.length - 1 ? '中序遍历(左→根→右)结果天然升序：BST 的核心性质' : '访问 ' + o.v + '（始终先走完更小的左子树）');
    }, k * 700));
};

// ==================== 遍历顺序 ====================
MiniSimulators.treeTraversalMini = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">同一棵树，三种深度优先遍历的区别只在「根」何时被访问：前序根在前、中序根在中、后序根在后。</p>
        <div class="mini-stage" id="tt-stage">
            <div style="position:relative;height:140px" id="tt-box">
                <svg width="100%" height="140" style="position:absolute;top:0;left:0">
                    <line x1="50%" y1="26" x2="28%" y2="68" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="50%" y1="26" x2="72%" y2="68" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="28%" y1="68" x2="16%" y2="112" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="28%" y1="68" x2="40%" y2="112" stroke="var(--text-muted)" stroke-width="2"/>
                </svg>
                <div id="tt-n1" style="position:absolute;left:50%;top:6px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">1</div>
                <div id="tt-n2" style="position:absolute;left:28%;top:48px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">2</div>
                <div id="tt-n3" style="position:absolute;left:72%;top:48px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">3</div>
                <div id="tt-n4" style="position:absolute;left:16%;top:92px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">4</div>
                <div id="tt-n5" style="position:absolute;left:40%;top:92px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">5</div>
            </div>
            <div style="text-align:center;font-family:var(--mono);font-size:13px;color:var(--text-dim);margin-top:4px" id="tt-seq">访问序列：?</div>
        </div>
        <div class="mini-result" id="tt-result">分别点三个按钮，对比根节点出现的位置</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._ttPre()">▶ 前序 根左右</button>
       <button class="btn-mini-action" onclick="MiniSimulators._ttIn()">▶ 中序 左根右</button>
       <button class="btn-mini-action" onclick="MiniSimulators._ttPost()">▶ 后序 左右根</button>`);
};
MiniSimulators._ttPlay = function(seq, name) {
    ['tt-n1', 'tt-n2', 'tt-n3', 'tt-n4', 'tt-n5'].forEach(id => {
        const e = document.getElementById(id);
        if (e) { e.style.borderColor = 'var(--text-muted)'; e.style.color = 'var(--text)'; e.style.background = 'rgba(0,0,0,.4)'; }
    });
    const got = [];
    seq.forEach((v, k) => setTimeout(() => {
        const e = document.getElementById('tt-n' + v);
        if (e) { e.style.borderColor = 'var(--blue)'; e.style.color = 'var(--blue)'; e.style.background = 'rgba(0,229,255,.2)'; e.classList.add('node-flash'); }
        got.push(v);
        miniSet('tt-seq', name + '：' + got.join(' → '));
        miniSet('tt-result', '当前访问节点 ' + v);
    }, k * 600));
};
MiniSimulators._ttPre = function() { MiniSimulators._ttPlay([1, 2, 4, 5, 3], '前序(根左右)'); };
MiniSimulators._ttIn = function() { MiniSimulators._ttPlay([4, 2, 5, 1, 3], '中序(左根右)'); };
MiniSimulators._ttPost = function() { MiniSimulators._ttPlay([4, 5, 2, 3, 1], '后序(左右根)'); };

// ==================== 堆序性质 ====================
MiniSimulators.heapProperty = function(container) {
    const arr = [9, 7, 8, 3, 5, 6];
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">大顶堆：每个父节点都 ≥ 它的孩子。用数组存完全二叉树，下标 i 的孩子在 2i+1 与 2i+2。</p>
        <div class="mini-stage" id="hp-stage">
            <div style="position:relative;height:130px" id="hp-box">
                <svg width="100%" height="130" style="position:absolute;top:0;left:0">
                    <line x1="50%" y1="24" x2="26%" y2="64" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="50%" y1="24" x2="74%" y2="64" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="26%" y1="64" x2="14%" y2="104" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="26%" y1="64" x2="38%" y2="104" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="74%" y1="64" x2="62%" y2="104" stroke="var(--text-muted)" stroke-width="2"/>
                </svg>
                <div id="hp-t0" style="position:absolute;left:50%;top:4px;transform:translateX(-50%);width:34px;height:34px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">9</div>
                <div id="hp-t1" style="position:absolute;left:26%;top:44px;transform:translateX(-50%);width:34px;height:34px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">7</div>
                <div id="hp-t2" style="position:absolute;left:74%;top:44px;transform:translateX(-50%);width:34px;height:34px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">8</div>
                <div id="hp-t3" style="position:absolute;left:14%;top:84px;transform:translateX(-50%);width:34px;height:34px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">3</div>
                <div id="hp-t4" style="position:absolute;left:38%;top:84px;transform:translateX(-50%);width:34px;height:34px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">5</div>
                <div id="hp-t5" style="position:absolute;left:62%;top:84px;transform:translateX(-50%);width:34px;height:34px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">6</div>
            </div>
            <div style="display:flex;gap:3px;justify-content:center" id="hp-arr">
                ${arr.map((v, i) => `<div id="hp-a-${i}" style="width:36px;text-align:center;background:rgba(0,0,0,.3);border-radius:4px;padding:6px 0;font-family:var(--mono);transition:all .3s"><div style="font-size:9px;color:var(--text-muted)">[${i}]</div>${v}</div>`).join('')}
            </div>
        </div>
        <div class="mini-result" id="hp-result">点「验证」高亮父子，核对父 ≥ 孩子与下标公式</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._hpCheck()">▶ 验证父子关系</button>`);
};
MiniSimulators._hpCheck = function() {
    const checks = [
        { p: 0, kids: [1, 2], r: 'i=0 的孩子在 2·0+1=1 和 2·0+2=2：父 9 ≥ 孩子 7、8 ✓' },
        { p: 1, kids: [3, 4], r: 'i=1 的孩子在 2·1+1=3 和 2·1+2=4：父 7 ≥ 孩子 3、5 ✓' },
        { p: 2, kids: [5], r: 'i=2 的孩子在 2·2+1=5：父 8 ≥ 孩子 6 ✓（满足大顶堆）' }
    ];
    checks.forEach((c, k) => setTimeout(() => {
        for (let i = 0; i < 6; i++) {
            const t = document.getElementById('hp-t' + i), a = document.getElementById('hp-a-' + i);
            if (t) { t.style.borderColor = 'var(--text-muted)'; t.style.color = 'var(--text)'; }
            if (a) a.style.background = 'rgba(0,0,0,.3)';
        }
        const pt = document.getElementById('hp-t' + c.p), pa = document.getElementById('hp-a-' + c.p);
        if (pt) { pt.style.borderColor = 'var(--yellow)'; pt.style.color = 'var(--yellow)'; pt.classList.add('node-flash'); }
        if (pa) pa.style.background = 'rgba(234,179,8,.3)';
        c.kids.forEach(i => {
            const kt = document.getElementById('hp-t' + i), ka = document.getElementById('hp-a-' + i);
            if (kt) { kt.style.borderColor = 'var(--blue)'; kt.style.color = 'var(--blue)'; }
            if (ka) ka.style.background = 'rgba(0,229,255,.2)';
        });
        miniSet('hp-result', c.r);
    }, k * 1000));
};

// ==================== 树旋转 ====================
MiniSimulators.rotationMini = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">三个节点连成斜线就失衡（高度 3）。一次右旋让中间节点上位当根，左右各挂一个，恢复平衡（高度 2）。</p>
        <div class="mini-stage" id="rot-stage">
            <div id="rot-box" style="position:relative;height:140px"></div>
        </div>
        <div class="mini-result" id="rot-result">点「失衡状态」看斜线链，再点「右旋平衡」看中间节点上位</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._rotBefore()">▶ 失衡状态</button>
       <button class="btn-mini-action" onclick="MiniSimulators._rotAfter()">▶ 右旋平衡</button>`);
};
MiniSimulators._rotNode = function(v, left, top, color) {
    const e = document.createElement('div');
    e.className = 'bounce-in';
    e.style.cssText = `position:absolute;left:${left};top:${top};transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid ${color};color:${color};font-family:var(--mono)`;
    e.textContent = v;
    return e;
};
MiniSimulators._rotLine = function(x1, y1, x2, y2) {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--text-muted)" stroke-width="2"/>`;
};
MiniSimulators._rotBefore = function() {
    const box = document.getElementById('rot-box');
    if (!box) return;
    box.innerHTML = `<svg width="100%" height="140" style="position:absolute;top:0;left:0">
        ${MiniSimulators._rotLine('70%', '24', '50%', '68')}
        ${MiniSimulators._rotLine('50%', '68', '30%', '112')}
    </svg>`;
    box.appendChild(MiniSimulators._rotNode('3', '70%', '6px', 'var(--red)'));
    box.appendChild(MiniSimulators._rotNode('2', '50%', '50px', 'var(--yellow)'));
    box.appendChild(MiniSimulators._rotNode('1', '30%', '94px', 'var(--blue)'));
    miniSet('rot-result', '失衡：3→2→1 连成一条左斜线，根 3 的左边过高，高度 3 不平衡');
};
MiniSimulators._rotAfter = function() {
    const box = document.getElementById('rot-box');
    if (!box) return;
    box.innerHTML = `<svg width="100%" height="140" style="position:absolute;top:0;left:0">
        ${MiniSimulators._rotLine('50%', '24', '28%', '68')}
        ${MiniSimulators._rotLine('50%', '24', '72%', '68')}
    </svg>`;
    box.appendChild(MiniSimulators._rotNode('2', '50%', '6px', 'var(--yellow)'));
    box.appendChild(MiniSimulators._rotNode('1', '28%', '50px', 'var(--blue)'));
    box.appendChild(MiniSimulators._rotNode('3', '72%', '50px', 'var(--red)'));
    miniSet('rot-result', '右旋后：中间的 2 上位成根，1 当左孩子、3 当右孩子，高度降为 2，恢复平衡');
};

// ==================== 比较与交换 ====================
MiniSimulators.sortSwap = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">排序最基本的原子操作：比较相邻两个数，若<b>左 &gt; 右</b>就交换，让大的往后走。</p>
        <div class="mini-stage" id="ss-stage">
            <div style="display:flex;justify-content:center;align-items:center;gap:14px;height:80px">
                <div id="ss-l" style="width:54px;height:54px;display:flex;align-items:center;justify-content:center;background:rgba(0,229,255,.2);border:2px solid var(--blue);border-radius:8px;font-family:var(--mono);font-size:22px;color:var(--blue);transition:all .4s">5</div>
                <div id="ss-op" style="font-size:20px;color:var(--text-dim)">?</div>
                <div id="ss-r" style="width:54px;height:54px;display:flex;align-items:center;justify-content:center;background:rgba(168,85,247,.2);border:2px solid var(--purple);border-radius:8px;font-family:var(--mono);font-size:22px;color:var(--purple);transition:all .4s">2</div>
            </div>
        </div>
        <div class="mini-result" id="ss-result">点「比较并交换」看左>右时如何交换位置</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._ssDo()">▶ 比较并交换</button>
       <button class="btn-mini-action" onclick="MiniSimulators._ssNext()">▶ 换一组</button>`);
    MiniSimulators._ssPairs = [[5, 2], [3, 7]];
    MiniSimulators._ssIdx = 0;
};
MiniSimulators._ssDo = function() {
    const lEl = document.getElementById('ss-l'), rEl = document.getElementById('ss-r'), op = document.getElementById('ss-op');
    if (!lEl || !rEl) return;
    const l = parseInt(lEl.textContent, 10), r = parseInt(rEl.textContent, 10);
    if (op) op.textContent = l > r ? '>' : '≤';
    if (l > r) {
        setTimeout(() => {
            lEl.textContent = String(r);
            rEl.textContent = String(l);
            lEl.classList.add('node-flash');
            rEl.classList.add('node-flash');
            miniSet('ss-result', `比较 ${l} > ${r} 成立 → 交换！现在变成 [${r}, ${l}]，小的在前`);
        }, 350);
        miniSet('ss-result', `比较 ${l} 与 ${r}：${l} > ${r}，需要交换…`);
    } else {
        lEl.classList.add('node-flash');
        rEl.classList.add('node-flash');
        miniSet('ss-result', `比较 ${l} 与 ${r}：${l} ≤ ${r}，本来就有序，不用交换`);
    }
};
MiniSimulators._ssNext = function() {
    MiniSimulators._ssIdx = (MiniSimulators._ssIdx + 1) % MiniSimulators._ssPairs.length;
    const pair = MiniSimulators._ssPairs[MiniSimulators._ssIdx];
    const lEl = document.getElementById('ss-l'), rEl = document.getElementById('ss-r'), op = document.getElementById('ss-op');
    if (lEl) lEl.textContent = String(pair[0]);
    if (rEl) rEl.textContent = String(pair[1]);
    if (op) op.textContent = '?';
    miniSet('ss-result', `换了一组 [${pair[0]}, ${pair[1]}]，再点「比较并交换」试试`);
};

// ==================== 哈希映射 ====================
MiniSimulators.hashMap = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">哈希表用哈希函数 <b>h(k) = k % 7</b> 把 key 直接算成桶下标，O(1) 定位。算到同一桶就<b>冲突</b>，用链地址法挂一起。</p>
        <div class="mini-stage" id="hm-stage">
            <div style="display:flex;gap:3px;justify-content:center" id="hm-buckets">
                ${[0, 1, 2, 3, 4, 5, 6].map(i => `<div style="flex:1;text-align:center"><div style="font-size:9px;color:var(--text-muted)">桶[${i}]</div><div id="hm-b-${i}" style="min-height:60px;background:rgba(0,0,0,.3);border-radius:4px;padding:4px;font-family:var(--mono);font-size:11px;display:flex;flex-direction:column;gap:3px"></div></div>`).join('')}
            </div>
        </div>
        <div class="mini-result" id="hm-result">点「插入」依次放入 key，看哈希定位与冲突链</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._hmInsert()">▶ 插入 3 个 key</button>`);
};
MiniSimulators._hmInsert = function() {
    const keys = [
        { k: 10, r: 'h(10)=10%7=3 → 放进桶[3]' },
        { k: 22, r: 'h(22)=22%7=1 → 放进桶[1]' },
        { k: 17, r: 'h(17)=17%7=3 → 又是桶[3]！与 10 冲突，链在后面' }
    ];
    for (let i = 0; i < 7; i++) { const b = document.getElementById('hm-b-' + i); if (b) b.innerHTML = ''; }
    keys.forEach((item, i) => setTimeout(() => {
        const idx = item.k % 7;
        const b = document.getElementById('hm-b-' + idx);
        if (b) {
            const e = document.createElement('div');
            e.className = 'bounce-in';
            const collide = b.children.length > 0;
            e.style.cssText = `background:${collide ? 'rgba(244,63,94,.25)' : 'rgba(0,229,255,.2)'};border:1px solid ${collide ? 'var(--red)' : 'var(--blue)'};border-radius:4px;padding:3px 0;color:${collide ? 'var(--red)' : 'var(--blue)'}`;
            e.textContent = item.k;
            b.appendChild(e);
            b.classList.add('node-flash');
        }
        miniSet('hm-result', item.r);
    }, i * 900));
};

// ==================== 顶点与边 ====================
MiniSimulators.graphEdge = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">图 = <b>顶点集 V</b> + <b>边集 E</b>。边连接两个顶点表示它们有关系（这里是无向图，边没有方向）。</p>
        <div class="mini-stage" id="ge-stage">
            <div style="position:relative;height:140px" id="ge-box">
                <svg width="100%" height="140" style="position:absolute;top:0;left:0" id="ge-svg"></svg>
                <div id="ge-A" style="position:absolute;left:50%;top:6px;transform:translateX(-50%);width:40px;height:40px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--blue);font-family:var(--mono);color:var(--blue)">A</div>
                <div id="ge-B" style="position:absolute;left:18%;top:90px;transform:translateX(-50%);width:40px;height:40px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--green);font-family:var(--mono);color:var(--green)">B</div>
                <div id="ge-C" style="position:absolute;left:82%;top:90px;transform:translateX(-50%);width:40px;height:40px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--yellow);font-family:var(--mono);color:var(--yellow)">C</div>
            </div>
        </div>
        <div class="mini-result" id="ge-result">点「加边」逐条把顶点连起来，组成一张图</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._geAdd()">▶ 逐条加边</button>`);
};
MiniSimulators._geAdd = function() {
    const edges = [
        { x1: '50%', y1: '26', x2: '18%', y2: '110', r: '加边 (A, B)：A 和 B 之间有了连接' },
        { x1: '50%', y1: '26', x2: '82%', y2: '110', r: '加边 (A, C)：A 同时连到 C' },
        { x1: '18%', y1: '110', x2: '82%', y2: '110', r: '加边 (B, C)：三个顶点两两相连，构成一张完整图' }
    ];
    const svg = document.getElementById('ge-svg');
    if (svg) svg.innerHTML = '';
    edges.forEach((ed, i) => setTimeout(() => {
        if (!svg) return;
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', ed.x1); line.setAttribute('y1', ed.y1);
        line.setAttribute('x2', ed.x2); line.setAttribute('y2', ed.y2);
        line.setAttribute('stroke', 'var(--purple)');
        line.setAttribute('stroke-width', '3');
        svg.appendChild(line);
        miniSet('ge-result', ed.r);
    }, i * 800));
};

// ==================== BFS 逐层 ====================
MiniSimulators.bfsQueue = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">BFS 用<b>队列</b>一圈一圈向外扩散：先访问起点，再访问它的全部邻居（第1层），再下一层…像水波纹。</p>
        <div class="mini-stage" id="bq-stage">
            <div style="position:relative;height:150px" id="bq-box">
                <svg width="100%" height="150" style="position:absolute;top:0;left:0">
                    <line x1="50%" y1="24" x2="28%" y2="74" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="50%" y1="24" x2="72%" y2="74" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="28%" y1="74" x2="28%" y2="124" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="72%" y1="74" x2="72%" y2="124" stroke="var(--text-muted)" stroke-width="2"/>
                </svg>
                <div id="bq-A" style="position:absolute;left:50%;top:6px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">A</div>
                <div id="bq-B" style="position:absolute;left:28%;top:56px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">B</div>
                <div id="bq-C" style="position:absolute;left:72%;top:56px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">C</div>
                <div id="bq-D" style="position:absolute;left:28%;top:106px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">D</div>
                <div id="bq-E" style="position:absolute;left:72%;top:106px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">E</div>
            </div>
            <div style="text-align:center;font-family:var(--mono);font-size:12px;color:var(--text-dim);margin-top:4px" id="bq-queue">队列：[A]</div>
        </div>
        <div class="mini-result" id="bq-result">点「逐层 BFS」看队列出队 → 邻居入队，一层层扩散</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._bqRun()">▶ 逐层 BFS</button>`);
};
MiniSimulators._bqRun = function() {
    const steps = [
        { node: 'A', color: 'var(--yellow)', queue: '[B, C]', r: '第0层：出队 A 访问，把邻居 B、C 入队 → 队列 [B, C]' },
        { node: 'B', color: 'var(--blue)', queue: '[C, D]', r: '第1层：出队 B 访问，邻居 D 入队 → 队列 [C, D]' },
        { node: 'C', color: 'var(--blue)', queue: '[D, E]', r: '第1层：出队 C 访问，邻居 E 入队 → 队列 [D, E]' },
        { node: 'D', color: 'var(--green)', queue: '[E]', r: '第2层：出队 D 访问 → 队列 [E]' },
        { node: 'E', color: 'var(--green)', queue: '[]', r: '第2层：出队 E 访问 → 队列空，BFS 完成（一圈圈向外扩散）' }
    ];
    ['A', 'B', 'C', 'D', 'E'].forEach(n => {
        const e = document.getElementById('bq-' + n);
        if (e) { e.style.borderColor = 'var(--text-muted)'; e.style.color = 'var(--text)'; e.style.background = 'rgba(0,0,0,.4)'; }
    });
    miniSet('bq-queue', '队列：[A]');
    steps.forEach((s, k) => setTimeout(() => {
        const e = document.getElementById('bq-' + s.node);
        if (e) { e.style.borderColor = s.color; e.style.color = s.color; e.style.background = 'rgba(255,255,255,.06)'; e.classList.add('node-flash'); }
        miniSet('bq-queue', '队列：' + s.queue);
        miniSet('bq-result', s.r);
    }, k * 950));
};

// ==================== DFS 深入 ====================
MiniSimulators.dfsStack = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">DFS 沿一条路<b>一直走到底</b>，走不动了再<b>回溯</b>换分支。和 BFS 的逐层扩散正好相反。</p>
        <div class="mini-stage" id="df-stage">
            <div style="position:relative;height:150px" id="df-box">
                <svg width="100%" height="150" style="position:absolute;top:0;left:0">
                    <line x1="50%" y1="24" x2="28%" y2="74" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="50%" y1="24" x2="72%" y2="74" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="28%" y1="74" x2="28%" y2="124" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="72%" y1="74" x2="72%" y2="124" stroke="var(--text-muted)" stroke-width="2"/>
                </svg>
                <div id="df-A" style="position:absolute;left:50%;top:6px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">A</div>
                <div id="df-B" style="position:absolute;left:28%;top:56px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">B</div>
                <div id="df-C" style="position:absolute;left:72%;top:56px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">C</div>
                <div id="df-D" style="position:absolute;left:28%;top:106px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">D</div>
                <div id="df-E" style="position:absolute;left:72%;top:106px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">E</div>
            </div>
            <div style="text-align:center;font-family:var(--mono);font-size:12px;color:var(--text-dim);margin-top:4px" id="df-stackv">栈：[ ]</div>
        </div>
        <div class="mini-result" id="df-result">点「深入 DFS」看一条道走到黑，再回溯换路</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._dfRun()">▶ 深入 DFS</button>`);
};
MiniSimulators._dfRun = function() {
    const steps = [
        { node: 'A', mode: 'visit', stack: '[A]', r: '从起点 A 出发，压栈并访问' },
        { node: 'B', mode: 'visit', stack: '[A, B]', r: '沿一条边深入到 B，继续往深处走' },
        { node: 'D', mode: 'visit', stack: '[A, B, D]', r: 'D 已经走到底（没有未访问邻居）——一条道走到黑' },
        { node: 'D', mode: 'back', stack: '[A, B]', r: '回溯：D 弹栈，退回上一层 B' },
        { node: 'B', mode: 'back', stack: '[A]', r: '回溯：B 也没别的路，弹栈退回 A' },
        { node: 'C', mode: 'visit', stack: '[A, C]', r: '回到 A，换另一条边深入到 C' },
        { node: 'E', mode: 'visit', stack: '[A, C, E]', r: '再深入到 E，又一路到底，DFS 完成' }
    ];
    ['A', 'B', 'C', 'D', 'E'].forEach(n => {
        const e = document.getElementById('df-' + n);
        if (e) { e.style.borderColor = 'var(--text-muted)'; e.style.color = 'var(--text)'; e.style.background = 'rgba(0,0,0,.4)'; }
    });
    miniSet('df-stackv', '栈：[ ]');
    steps.forEach((s, k) => setTimeout(() => {
        const e = document.getElementById('df-' + s.node);
        if (e) {
            if (s.mode === 'visit') {
                e.style.borderColor = 'var(--blue)'; e.style.color = 'var(--blue)'; e.style.background = 'rgba(0,229,255,.2)'; e.classList.add('node-flash');
            } else {
                e.style.borderColor = 'var(--text-muted)'; e.style.color = 'var(--text-muted)'; e.style.background = 'rgba(255,255,255,.02)';
            }
        }
        miniSet('df-stackv', '栈：' + s.stack);
        miniSet('df-result', s.r);
    }, k * 950));
};

// ==================== 贪心选择 ====================
MiniSimulators.greedyChoice = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">贪心找零：要凑出 <b>36</b>，面额 [20,10,5,1]。每步都选<b>不超过剩余额的最大面额</b>，局部最优一步步累加。</p>
        <div class="mini-stage" id="gc-stage">
            <div style="text-align:center;font-family:var(--mono);font-size:14px;margin-bottom:8px">剩余待凑：<b id="gc-remain" style="color:var(--yellow)">36</b></div>
            <div id="gc-picks" style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;min-height:40px"></div>
        </div>
        <div class="mini-result" id="gc-result">点「贪心找零」每步挑最大可用面额</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._gcRun()">▶ 贪心找零</button>`);
};
MiniSimulators._gcRun = function() {
    const coins = [20, 10, 5, 1];
    let remain = 36;
    const picks = [];
    while (remain > 0) {
        const c = coins.find(v => v <= remain);
        picks.push({ coin: c, before: remain, after: remain - c });
        remain -= c;
    }
    const box = document.getElementById('gc-picks');
    if (box) box.innerHTML = '';
    miniSet('gc-remain', '36');
    picks.forEach((p, i) => setTimeout(() => {
        if (box) {
            const e = document.createElement('div');
            e.className = 'bounce-in';
            e.style.cssText = 'width:46px;height:46px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(34,197,94,.2);border:2px solid var(--green);font-family:var(--mono);color:var(--green)';
            e.textContent = p.coin;
            box.appendChild(e);
        }
        miniSet('gc-remain', String(p.after));
        miniSet('gc-result', p.after === 0
            ? `选 ${p.coin}（≤ ${p.before} 的最大面额），剩 0 → 凑齐！共用 ${picks.length} 枚：20+10+5+1=36`
            : `剩 ${p.before}，选最大可用面额 ${p.coin}，还差 ${p.after}`);
    }, i * 950));
};

// ==================== DP 填表 ====================
MiniSimulators.dpTable = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">动态规划自底向上<b>填表</b>。斐波那契递推式 <b>dp[i] = dp[i-1] + dp[i-2]</b>，每格只算一次，避免重复递归。</p>
        <div class="mini-stage" id="dp-stage">
            <div style="display:flex;gap:3px;justify-content:center" id="dp-cells">
                ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<div style="text-align:center"><div style="font-size:9px;color:var(--text-muted)">dp[${i}]</div><div id="dp-c-${i}" style="width:34px;height:34px;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.3);border-radius:4px;font-family:var(--mono);transition:all .3s">·</div></div>`).join('')}
            </div>
        </div>
        <div class="mini-result" id="dp-result">点「填表」从 dp[0] 自底向上逐格推</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._dpRun()">▶ 填表</button>`);
};
MiniSimulators._dpRun = function() {
    const dp = [0, 1];
    for (let i = 2; i < 8; i++) dp[i] = dp[i - 1] + dp[i - 2];
    for (let i = 0; i < 8; i++) { const c = document.getElementById('dp-c-' + i); if (c) { c.textContent = '·'; c.style.background = 'rgba(0,0,0,.3)'; c.style.color = 'var(--text)'; } }
    dp.forEach((v, i) => setTimeout(() => {
        const c = document.getElementById('dp-c-' + i);
        if (c) { c.textContent = String(v); c.style.background = 'rgba(168,85,247,.25)'; c.style.color = 'var(--purple)'; c.classList.add('node-flash'); }
        if (i < 2) {
            miniSet('dp-result', `初始基准：dp[${i}] = ${v}（直接给定，不用递推）`);
        } else {
            miniSet('dp-result', `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${dp[i - 1]} + ${dp[i - 2]} = ${v}（查表即得，不重算）`);
        }
    }, i * 750));
};

// ==================== 回溯试错 ====================
MiniSimulators.backtrackMini = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">回溯 = 沿一个分支往下<b>试</b>，遇到违反约束的死路(✗)就<b>剪枝回退</b>，换下一个分支，直到找到解(✓)。</p>
        <div class="mini-stage" id="bk-stage">
            <div style="position:relative;height:150px" id="bk-box">
                <svg width="100%" height="150" style="position:absolute;top:0;left:0">
                    <line x1="50%" y1="24" x2="28%" y2="74" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="50%" y1="24" x2="72%" y2="74" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="28%" y1="74" x2="28%" y2="124" stroke="var(--text-muted)" stroke-width="2"/>
                    <line x1="72%" y1="74" x2="72%" y2="124" stroke="var(--text-muted)" stroke-width="2"/>
                </svg>
                <div id="bk-root" style="position:absolute;left:50%;top:6px;transform:translateX(-50%);width:38px;height:38px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono);font-size:11px">开始</div>
                <div id="bk-n1" style="position:absolute;left:28%;top:56px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">①</div>
                <div id="bk-n2" style="position:absolute;left:72%;top:56px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">②</div>
                <div id="bk-x" style="position:absolute;left:28%;top:106px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">✗</div>
                <div id="bk-ok" style="position:absolute;left:72%;top:106px;transform:translateX(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono)">✓</div>
            </div>
        </div>
        <div class="mini-result" id="bk-result">点「回溯求解」看试错 → 剪枝回退 → 换分支</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._bkRun()">▶ 回溯求解</button>`);
};
MiniSimulators._bkRun = function() {
    const steps = [
        { id: 'bk-root', color: 'var(--yellow)', r: '从根出发，先尝试第一个分支 ①' },
        { id: 'bk-n1', color: 'var(--blue)', r: '沿分支 ① 往下走' },
        { id: 'bk-x', color: 'var(--red)', r: '走到 ✗：违反约束，此路不通（死路）' },
        { id: 'bk-n1', color: 'var(--text-muted)', r: '剪枝回退：撤销分支 ① 的选择，退回根' },
        { id: 'bk-n2', color: 'var(--blue)', r: '改试分支 ②' },
        { id: 'bk-ok', color: 'var(--green)', r: '走到 ✓：满足约束，找到解！（试错+剪枝回退）' }
    ];
    ['bk-root', 'bk-n1', 'bk-n2', 'bk-x', 'bk-ok'].forEach(id => {
        const e = document.getElementById(id);
        if (e) { e.style.borderColor = 'var(--text-muted)'; e.style.color = 'var(--text)'; e.style.background = 'rgba(0,0,0,.4)'; }
    });
    steps.forEach((s, k) => setTimeout(() => {
        const e = document.getElementById(s.id);
        if (e) {
            e.style.borderColor = s.color; e.style.color = s.color;
            e.style.background = s.color === 'var(--text-muted)' ? 'rgba(255,255,255,.02)' : 'rgba(255,255,255,.06)';
            if (s.color !== 'var(--text-muted)') e.classList.add('node-flash');
        }
        if (s.id === 'bk-n1' && s.color === 'var(--text-muted)') {
            const x = document.getElementById('bk-x');
            if (x) { x.style.borderColor = 'var(--text-muted)'; x.style.color = 'var(--text-muted)'; x.style.background = 'rgba(255,255,255,.02)'; }
        }
        miniSet('bk-result', s.r);
    }, k * 950));
};

// ==================== 并查集 ====================
MiniSimulators.disjointSetMini = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">并查集管理分组：<b>union</b> 合并两组，<b>find</b> 查代表元。靠「代表元是否相同」O(α) 判断两元素是否同组，用于连通性、环检测。</p>
        <div class="mini-stage" id="ds-stage">
            <div style="display:flex;gap:6px;justify-content:center" id="ds-cells">
                ${['A', 'B', 'C', 'D', 'E'].map((n, i) => `<div style="text-align:center"><div id="ds-c-${i}" style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);border:2px solid var(--text-muted);font-family:var(--mono);font-size:16px;transition:all .3s">${n}</div><div id="ds-r-${i}" style="font-size:9px;color:var(--text-muted);margin-top:2px">代表:${n}</div></div>`).join('')}
            </div>
        </div>
        <div class="mini-result" id="ds-result">点「union」依次合并，点「find」查两元素是否同组</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._dsUnion()">▶ union 合并</button>
       <button class="btn-mini-action" onclick="MiniSimulators._dsFind()">▶ find 查同组</button>`);
    MiniSimulators._dsParent = [0, 1, 2, 3, 4];
    MiniSimulators._dsUnionSteps = [[0, 1], [2, 3], [1, 2]];
    MiniSimulators._dsUnionIdx = 0;
    MiniSimulators._dsFindIdx = 0;
};
MiniSimulators._dsNames = ['A', 'B', 'C', 'D', 'E'];
MiniSimulators._dsColors = ['var(--blue)', 'var(--green)', 'var(--yellow)', 'var(--purple)', 'var(--pink)'];
MiniSimulators._dsFindRoot = function(x) {
    const p = MiniSimulators._dsParent;
    while (p[x] !== x) x = p[x];
    return x;
};
MiniSimulators._dsRender = function() {
    for (let i = 0; i < 5; i++) {
        const root = MiniSimulators._dsFindRoot(i);
        const color = MiniSimulators._dsColors[root];
        const c = document.getElementById('ds-c-' + i), r = document.getElementById('ds-r-' + i);
        if (c) { c.style.borderColor = color; c.style.color = color; }
        if (r) r.textContent = '代表:' + MiniSimulators._dsNames[root];
    }
};
MiniSimulators._dsUnion = function() {
    const steps = MiniSimulators._dsUnionSteps;
    if (MiniSimulators._dsUnionIdx >= steps.length) {
        miniSet('ds-result', '已经全部合并完：A、B、C、D 同组，E 仍独立。可点 find 验证');
        return;
    }
    const pair = steps[MiniSimulators._dsUnionIdx++];
    const a = pair[0], b = pair[1];
    const ra = MiniSimulators._dsFindRoot(a), rb = MiniSimulators._dsFindRoot(b);
    const keep = Math.min(ra, rb), drop = Math.max(ra, rb);
    MiniSimulators._dsParent[drop] = keep;
    MiniSimulators._dsRender();
    const ca = document.getElementById('ds-c-' + a), cb = document.getElementById('ds-c-' + b);
    if (ca) ca.classList.add('node-flash');
    if (cb) cb.classList.add('node-flash');
    miniSet('ds-result', `union(${MiniSimulators._dsNames[a]}, ${MiniSimulators._dsNames[b]})：两组合并，代表元统一为 ${MiniSimulators._dsNames[keep]}（同色即同组）`);
};
MiniSimulators._dsFind = function() {
    const queries = [[0, 3], [0, 4]];
    const pair = queries[MiniSimulators._dsFindIdx % queries.length];
    const a = pair[0], b = pair[1];
    MiniSimulators._dsFindIdx++;
    const ra = MiniSimulators._dsFindRoot(a), rb = MiniSimulators._dsFindRoot(b);
    const na = MiniSimulators._dsNames[a], nb = MiniSimulators._dsNames[b];
    [a, b].forEach(i => { const c = document.getElementById('ds-c-' + i); if (c) c.classList.add('node-flash'); });
    if (ra === rb) {
        miniSet('ds-result', `find(${na})=${MiniSimulators._dsNames[ra]}，find(${nb})=${MiniSimulators._dsNames[rb]} 相同 → ${na} 与 ${nb} 同组 ✓`);
    } else {
        miniSet('ds-result', `find(${na})=${MiniSimulators._dsNames[ra]}，find(${nb})=${MiniSimulators._dsNames[rb]} 不同 → ${na} 与 ${nb} 不同组 ✗（先 union 才会合并）`);
    }
};
