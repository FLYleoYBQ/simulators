/**
 * 小模拟器集合（前置知识用）
 *
 * 每个前置知识对应一个函数，函数名与 data.js 中 PREREQUISITE_DATA 的 sim 字段一致。
 * 函数接收 container DOM，渲染轻量交互式动画演示（≥2 步可视化）。
 */

const MiniSimulators = {};

function miniWrap(html, actions = '') {
    return `<div class="mini-sim">${html}${actions ? `<div class="mini-actions">${actions}</div>` : ''}</div>`;
}

function miniSet(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

function miniFlash(id) {
    const el = document.getElementById(id);
    if (el) { el.style.background = 'rgba(0,229,255,.25)'; setTimeout(() => { if (el) el.style.background = ''; }, 700); }
}

// ==================== Web 基础 ====================
MiniSimulators.htmlDomTree = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">HTML 标签被浏览器解析成一棵节点树（DOM 树）。</p>
        <div class="mini-stage" style="font-family:var(--mono);font-size:12px">
            <div id="dom-html" style="padding:6px">&lt;html&gt;</div>
            <div id="dom-body" style="padding:6px;margin-left:20px">└ &lt;body&gt;</div>
            <div id="dom-h1" style="padding:6px;margin-left:40px">└ &lt;h1&gt;Hello&lt;/h1&gt;</div>
        </div>
        <div class="mini-result" id="dom-res">点「解析」看标签如何变成节点</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._domParse()">▶ 解析为 DOM</button>`);
};
MiniSimulators._domParse = function() {
    miniFlash('dom-html'); setTimeout(() => miniFlash('dom-body'), 400); setTimeout(() => miniFlash('dom-h1'), 800);
    miniSet('dom-res', '每个标签 → 一个节点，父子标签 → 父子节点');
};

MiniSimulators.cssSelector = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">CSS 选择器定位元素，再用声明块设置样式。</p>
        <div class="mini-stage">
            <div id="css-box" style="padding:14px;border-radius:8px;background:rgba(0,0,0,.3);text-align:center;transition:all .4s">.btn</div>
        </div>
        <div class="mini-result" id="css-res">.btn { color: red } 选中 .btn 并改色</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._cssApply()">▶ 应用样式</button>`);
};
MiniSimulators._cssApply = function() {
    const el = document.getElementById('css-box');
    if (el) { el.style.background = 'var(--blue)'; el.style.color = '#000'; }
    miniSet('css-res', '选择器命中元素，声明块的样式生效');
};

MiniSimulators.browserRender = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">浏览器渲染：解析 HTML/CSS → 构建树 → 布局 → 绘制。</p>
        <div class="mini-stage" style="display:flex;gap:6px;justify-content:center">
            <div id="br-0" style="padding:8px;border:1px solid var(--border);border-radius:6px;font-size:11px">HTML</div>
            <div id="br-1" style="padding:8px;border:1px solid var(--border);border-radius:6px;font-size:11px">DOM</div>
            <div id="br-2" style="padding:8px;border:1px solid var(--border);border-radius:6px;font-size:11px">布局</div>
            <div id="br-3" style="padding:8px;border:1px solid var(--border);border-radius:6px;font-size:11px">绘制</div>
        </div>
        <div class="mini-result" id="br-res">点「渲染」走一遍流程</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._brRun()">▶ 渲染</button>`);
};
MiniSimulators._brRun = function() {
    [0, 1, 2, 3].forEach(i => setTimeout(() => miniFlash('br-' + i), i * 400));
    miniSet('br-res', '解析 → 构建 DOM/CSSOM → 布局 → 绘制到屏幕');
};

MiniSimulators.httpBasic = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">客户端发请求，服务器回响应，一来一回。</p>
        <div class="mini-stage" style="display:flex;justify-content:space-between;align-items:center">
            <div>💻 客户端</div>
            <div id="http-pipe" style="flex:1;text-align:center;color:var(--blue);font-size:12px">───</div>
            <div>🖥️ 服务器</div>
        </div>
        <div class="mini-result" id="http-res">点「请求」看往返过程</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._httpGo()">▶ 发送请求</button>`);
};
MiniSimulators._httpGo = function() {
    miniSet('http-pipe', '── REQ →');
    miniSet('http-res', '① 客户端发 HTTP 请求...');
    setTimeout(() => { miniSet('http-pipe', '← RES ──'); miniSet('http-res', '② 服务器返回响应数据'); }, 900);
};

// ==================== 编程预备 ====================
MiniSimulators.variableBox = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">变量是命名盒子，存放可变的值。</p>
        <div class="mini-stage" style="text-align:center">
            <div style="font-size:11px;color:var(--text-dim)">let age</div>
            <div id="vb-box" style="display:inline-block;background:rgba(0,229,255,.2);border-radius:8px;padding:14px 24px;font-family:var(--mono);font-size:18px;color:var(--blue)">30</div>
        </div>
        <div class="mini-result" id="vb-res">点「重新赋值」改变盒子里的值</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._vbSet()">▶ age = 31</button>`);
};
MiniSimulators._vbSet = function() {
    miniSet('vb-box', '31'); miniFlash('vb-box');
    miniSet('vb-res', 'age = 31：盒子名字不变，值被更新');
};

MiniSimulators.dataTypeIntuition = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">不同种类的值：数字、字符串、布尔。</p>
        <div class="mini-stage" style="display:flex;gap:8px;justify-content:center">
            <div id="dt-0" style="padding:10px;border:1px solid var(--border);border-radius:6px;font-size:12px">23</div>
            <div id="dt-1" style="padding:10px;border:1px solid var(--border);border-radius:6px;font-size:12px">'Jonas'</div>
            <div id="dt-2" style="padding:10px;border:1px solid var(--border);border-radius:6px;font-size:12px">true</div>
        </div>
        <div class="mini-result" id="dt-res">点「检查类型」看 typeof</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._dtCheck()">▶ typeof</button>`);
};
MiniSimulators._dtCheck = function() {
    ['number', 'string', 'boolean'].forEach((t, i) => setTimeout(() => { miniFlash('dt-' + i); }, i * 400));
    miniSet('dt-res', 'typeof: number / string / boolean');
};

MiniSimulators.booleanLogicMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">真/假驱动程序走不同分支。</p>
        <div class="mini-stage" style="text-align:center">
            <div id="bl-cond" style="font-family:var(--mono);color:var(--yellow)">age >= 18 ?</div>
            <div id="bl-out" style="margin-top:10px;padding:8px;border:1px solid var(--border);border-radius:6px;opacity:.5">结果</div>
        </div>
        <div class="mini-result" id="bl-res">点「求值」看条件结果</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._blEval()">▶ 求值 (age=20)</button>`);
};
MiniSimulators._blEval = function() {
    miniSet('bl-cond', '20 >= 18 → true');
    const el = document.getElementById('bl-out');
    if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--green)'; el.textContent = '✓ 走 if 分支'; }
    miniSet('bl-res', '条件为真 → 执行 if 块');
};

MiniSimulators.functionMachine = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">函数像机器：输入 → 处理 → 输出。</p>
        <div class="mini-stage" style="display:flex;align-items:center;justify-content:space-between">
            <div id="fm-in" style="font-family:var(--mono)">5, 3</div>
            <div id="fm-box" style="padding:10px 16px;background:rgba(168,85,247,.2);border-radius:8px">add()</div>
            <div id="fm-out" style="font-family:var(--mono)">?</div>
        </div>
        <div class="mini-result" id="fm-res">点「运行」看返回值</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._fmRun()">▶ 运行</button>`);
};
MiniSimulators._fmRun = function() {
    miniFlash('fm-box');
    setTimeout(() => { miniSet('fm-out', '8'); miniSet('fm-res', 'add(5, 3) 返回 8'); }, 500);
};

MiniSimulators.loopRepeat = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">循环按条件反复执行同一段代码。</p>
        <div class="mini-stage" style="text-align:center">
            <div id="lp-count" style="font-family:var(--mono);font-size:24px;color:var(--blue)">0</div>
        </div>
        <div class="mini-result" id="lp-res">点「循环」看计数器递增</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._lpRun()">▶ for i=0..4</button>`);
};
MiniSimulators._lpRun = function() {
    let i = 0;
    const t = setInterval(() => {
        i++; miniSet('lp-count', String(i));
        if (i >= 5) { clearInterval(t); miniSet('lp-res', '循环 5 次后条件不满足，结束'); }
    }, 400);
    miniSet('lp-res', '每次迭代执行循环体并更新计数器');
};

// ==================== 浏览器运行环境 ====================
MiniSimulators.callStackMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">函数调用压栈，返回时弹栈。</p>
        <div class="mini-stage" id="cs-stack" style="display:flex;flex-direction:column-reverse;gap:4px;min-height:80px"></div>
        <div class="mini-result" id="cs-res">点「调用」看压栈过程</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._csPush()">▶ 调用 a()→b()</button>`);
};
MiniSimulators._csPush = function() {
    const box = document.getElementById('cs-stack');
    if (!box) return;
    box.innerHTML = '';
    ['main()', 'a()', 'b()'].forEach((f, i) => setTimeout(() => {
        const el = document.createElement('div');
        el.style.cssText = 'background:rgba(0,229,255,.2);border-radius:4px;padding:6px;font-family:var(--mono);font-size:12px;text-align:center';
        el.textContent = f;
        box.appendChild(el);
    }, i * 400));
    miniSet('cs-res', '调用栈：main → a → b 依次压入');
};

MiniSimulators.eventLoopMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">调用栈空时，事件循环从队列取任务执行。</p>
        <div class="mini-stage" style="display:flex;gap:10px;justify-content:space-around">
            <div id="el-stack" style="padding:8px;border:1px solid var(--blue);border-radius:6px;font-size:11px">栈：空</div>
            <div id="el-queue" style="padding:8px;border:1px solid var(--yellow);border-radius:6px;font-size:11px">队列：cb</div>
        </div>
        <div class="mini-result" id="el-res">点「循环」看任务入栈</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._elTick()">▶ 事件循环</button>`);
};
MiniSimulators._elTick = function() {
    miniSet('el-queue', '队列：空'); miniSet('el-stack', '栈：cb()'); miniFlash('el-stack');
    miniSet('el-res', '栈空 → 把队列里的回调推入栈执行');
};

MiniSimulators.consoleTool = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">用 console 与断点观察程序运行。</p>
        <div class="mini-stage" style="background:#000;border-radius:6px;padding:10px;font-family:var(--mono);font-size:12px;color:var(--green)" id="ct-out">&gt; </div>
        <div class="mini-result" id="ct-res">点「打印」看 console 输出</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._ctLog()">▶ console.log</button>`);
};
MiniSimulators._ctLog = function() {
    const el = document.getElementById('ct-out');
    if (el) el.innerHTML = '&gt; console.log("hi")<br>hi';
    miniSet('ct-res', 'console.log 把值打印到控制台，便于调试');
};

/* ==================================================================
 * 新增小模拟（46 个）——覆盖运算符/表达式、作用域与函数进阶、数据结构、
 * 引擎与内存、DOM 与事件、异步、面向对象、模块与工具链、CSS 等基石概念。
 * 与现有 12 个保持同一范式：container 防御 + miniWrap + mini-stage +
 * 交互按钮（onclick 调 MiniSimulators._xxx()）+ ≥2 步结构化可视化。
 * ================================================================== */

// ==================== 运算符与表达式 ====================
// 运算符求值：算术/比较运算符对值运算产生新值
MiniSimulators.operatorMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">运算符把若干个值组合成<b>新值</b>：算术得数字、比较得布尔。</p>
        <div class="mini-stage" style="text-align:center;font-family:var(--mono)">
            <div id="op-expr" style="font-size:16px">5 <span style="color:var(--yellow)">+</span> 3 <span style="color:var(--yellow)">*</span> 2</div>
            <div id="op-step" style="margin-top:8px;color:var(--text-dim);font-size:12px;min-height:18px">等待求值…</div>
        </div>
        <div class="mini-result" id="op-res">点「求值」看运算符按优先级产生新值</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._opEval()">▶ 求值</button>`);
};
MiniSimulators._opEval = function() {
    miniSet('op-step', '① 先算 * ：3 * 2 → 6'); miniFlash('op-expr');
    setTimeout(() => { miniSet('op-expr', '5 + 6'); miniSet('op-step', '② 再算 + ：5 + 6 → 11'); miniFlash('op-expr'); }, 800);
    setTimeout(() => { miniSet('op-expr', '11'); miniSet('op-res', '运算符按优先级逐步求值，最终得到新值 11'); }, 1600);
};

// 赋值与更新：= 把值绑定到变量名，可被重新赋值
MiniSimulators.assignmentMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>=</b> 把右边的值绑定到左边的变量名，变量可被反复更新。</p>
        <div class="mini-stage" style="text-align:center">
            <div style="font-size:11px;color:var(--text-dim)">let score</div>
            <div id="as-box" style="display:inline-block;background:rgba(0,229,255,.2);border-radius:8px;padding:12px 22px;font-family:var(--mono);font-size:18px;color:var(--blue)">0</div>
            <div id="as-step" style="margin-top:8px;color:var(--text-dim);font-size:12px;min-height:16px"></div>
        </div>
        <div class="mini-result" id="as-res">点「执行」看赋值与复合更新</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._asRun()">▶ 执行赋值序列</button>`);
};
MiniSimulators._asRun = function() {
    miniSet('as-step', 'score = 10'); miniSet('as-box', '10'); miniFlash('as-box');
    setTimeout(() => { miniSet('as-step', 'score += 5  （等价 score = score + 5）'); miniSet('as-box', '15'); miniFlash('as-box'); }, 900);
    setTimeout(() => { miniSet('as-res', '变量名不变，盒子里的值被一次次重新绑定'); }, 1700);
};

// 类型转换：显式 Number()/String() 与隐式强制转换
MiniSimulators.typeCoercionMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">类型转换分<b>显式</b>（Number/String）与<b>隐式</b>（运算时自动）。</p>
        <div class="mini-stage" style="display:flex;flex-direction:column;gap:6px;font-family:var(--mono);font-size:12px">
            <div id="tc-0" style="padding:6px;border:1px solid var(--border);border-radius:6px">Number('42')  → ?</div>
            <div id="tc-1" style="padding:6px;border:1px solid var(--border);border-radius:6px">'5' + 1       → ?</div>
            <div id="tc-2" style="padding:6px;border:1px solid var(--border);border-radius:6px">'5' - 1       → ?</div>
        </div>
        <div class="mini-result" id="tc-res">点「转换」看显式与隐式结果</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._tcRun()">▶ 转换</button>`);
};
MiniSimulators._tcRun = function() {
    setTimeout(() => { miniSet('tc-0', "Number('42')  → 42 (数字)"); miniFlash('tc-0'); }, 200);
    setTimeout(() => { miniSet('tc-1', "'5' + 1       → '51' (拼成字符串)"); miniFlash('tc-1'); }, 800);
    setTimeout(() => { miniSet('tc-2', "'5' - 1       → 4 (-强制转数字)"); miniFlash('tc-2'); }, 1400);
    setTimeout(() => miniSet('tc-res', '+ 偏向字符串拼接，- * / 偏向数字：隐式转换易踩坑'), 2000);
};

// 真值与假值：5 个假值之外皆为真值
MiniSimulators.truthyFalsyMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">条件里非布尔值会被转成真/假。<b>假值</b>只有 6 个，其余都是真值。</p>
        <div class="mini-stage" style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;font-family:var(--mono);font-size:11px" id="tf-stage">
            <span id="tf-0" style="padding:5px 8px;border:1px solid var(--border);border-radius:6px">0</span>
            <span id="tf-1" style="padding:5px 8px;border:1px solid var(--border);border-radius:6px">''</span>
            <span id="tf-2" style="padding:5px 8px;border:1px solid var(--border);border-radius:6px">null</span>
            <span id="tf-3" style="padding:5px 8px;border:1px solid var(--border);border-radius:6px">'hi'</span>
            <span id="tf-4" style="padding:5px 8px;border:1px solid var(--border);border-radius:6px">42</span>
            <span id="tf-5" style="padding:5px 8px;border:1px solid var(--border);border-radius:6px">[]</span>
        </div>
        <div class="mini-result" id="tf-res">点「判定」给真值标绿、假值标红</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._tfRun()">▶ 判定真假</button>`);
};
MiniSimulators._tfRun = function() {
    const truthy = { 'tf-0': false, 'tf-1': false, 'tf-2': false, 'tf-3': true, 'tf-4': true, 'tf-5': true };
    Object.keys(truthy).forEach((id, i) => setTimeout(() => {
        const el = document.getElementById(id);
        if (el) { el.style.borderColor = truthy[id] ? 'var(--green)' : 'var(--red,#ef4444)'; el.style.color = truthy[id] ? 'var(--green)' : 'var(--red,#ef4444)'; }
    }, i * 250));
    setTimeout(() => miniSet('tf-res', '假值：0 / "" / null / undefined / NaN / false；空数组也是真值！'), 1700);
};

// 相等比较：== 宽松转换 vs === 严格不转换
MiniSimulators.equalityMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>==</b> 比较前会转换类型，<b>===</b> 类型不同直接判不等。</p>
        <div class="mini-stage" style="display:flex;flex-direction:column;gap:6px;font-family:var(--mono);font-size:13px">
            <div id="eq-loose" style="padding:8px;border:1px solid var(--border);border-radius:6px">'5' == 5   → ?</div>
            <div id="eq-strict" style="padding:8px;border:1px solid var(--border);border-radius:6px">'5' === 5  → ?</div>
        </div>
        <div class="mini-result" id="eq-res">点「比较」看两种相等的差别</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._eqRun()">▶ 比较</button>`);
};
MiniSimulators._eqRun = function() {
    setTimeout(() => { miniSet('eq-loose', "'5' == 5   → true  ('5'先转成5)"); const e = document.getElementById('eq-loose'); if (e) e.style.borderColor = 'var(--green)'; }, 300);
    setTimeout(() => { miniSet('eq-strict', "'5' === 5  → false (string≠number)"); const e = document.getElementById('eq-strict'); if (e) e.style.borderColor = 'var(--red,#ef4444)'; }, 1000);
    setTimeout(() => miniSet('eq-res', '实战优先用 === ：避免隐式转换带来的意外'), 1600);
};

// 模板字面量：反引号 ${} 内嵌表达式、多行
MiniSimulators.templateLiteralMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">反引号字符串可用 <b>\${}</b> 内嵌表达式，并支持多行。</p>
        <div class="mini-stage" style="font-family:var(--mono);font-size:12px">
            <div id="tl-src" style="padding:8px;border:1px solid var(--border);border-radius:6px">\`Hi NAME, Y-M\`</div>
            <div id="tl-out" style="margin-top:8px;padding:8px;border:1px solid var(--blue);border-radius:6px;color:var(--blue);min-height:18px">输出 →</div>
        </div>
        <div class="mini-result" id="tl-res">name='Ann', y=2024, m=6 —— 点「插值」</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._tlRun()">▶ 插值</button>`);
};
MiniSimulators._tlRun = function() {
    miniFlash('tl-src');
    setTimeout(() => { miniSet('tl-out', '输出 → Hi Ann, 2024-6'); miniFlash('tl-out'); }, 800);
    setTimeout(() => miniSet('tl-res', '反引号里 ${} 中的表达式先求值，再拼进字符串'), 1500);
};

// 三元运算符：condition ? a : b 产生值的表达式
MiniSimulators.ternaryMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">三元 <b>条件 ? a : b</b> 是会产生值的表达式，可直接赋值。</p>
        <div class="mini-stage" style="text-align:center;font-family:var(--mono)">
            <div id="te-expr">age >= 18 ? '成人' : '未成年'</div>
            <div id="te-pick" style="margin-top:8px;display:flex;gap:8px;justify-content:center">
                <span id="te-a" style="padding:6px 10px;border:1px solid var(--border);border-radius:6px">'成人'</span>
                <span id="te-b" style="padding:6px 10px;border:1px solid var(--border);border-radius:6px">'未成年'</span>
            </div>
        </div>
        <div class="mini-result" id="te-res">age=20 —— 点「求值」看选中哪一支</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._teRun()">▶ 求值 (age=20)</button>`);
};
MiniSimulators._teRun = function() {
    miniSet('te-expr', '20 >= 18 → true'); miniFlash('te-expr');
    setTimeout(() => { const a = document.getElementById('te-a'); if (a) { a.style.borderColor = 'var(--green)'; a.style.color = 'var(--green)'; } const b = document.getElementById('te-b'); if (b) b.style.opacity = '.35'; }, 800);
    setTimeout(() => miniSet('te-res', '条件为真取第一支：整个表达式的值是 "成人"'), 1500);
};

// switch 分支：=== 匹配多个 case，注意 break
MiniSimulators.switchMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>switch</b> 用 === 逐个匹配 case，命中后执行，遇 <b>break</b> 才停。</p>
        <div class="mini-stage" style="font-family:var(--mono);font-size:12px;display:flex;flex-direction:column;gap:4px">
            <div id="sw-0" style="padding:5px 8px;border:1px solid var(--border);border-radius:6px">case 'a': …</div>
            <div id="sw-1" style="padding:5px 8px;border:1px solid var(--border);border-radius:6px">case 'b': … break</div>
            <div id="sw-2" style="padding:5px 8px;border:1px solid var(--border);border-radius:6px">default: …</div>
        </div>
        <div class="mini-result" id="sw-res">day='b' —— 点「匹配」看跳转过程</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._swRun()">▶ 匹配 (day='b')</button>`);
};
MiniSimulators._swRun = function() {
    setTimeout(() => { const e = document.getElementById('sw-0'); if (e) e.style.opacity = '.35'; miniSet('sw-res', "case 'a' 不等，跳过"); }, 300);
    setTimeout(() => { miniFlash('sw-1'); const e = document.getElementById('sw-1'); if (e) e.style.borderColor = 'var(--green)'; miniSet('sw-res', "case 'b' 命中 → 执行该块"); }, 900);
    setTimeout(() => miniSet('sw-res', "遇到 break 跳出 switch，default 不执行"), 1600);
};

// ==================== 作用域与函数进阶 ====================
// 作用域：变量的可见范围（块级/函数级）
MiniSimulators.scopeMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">变量只在它声明的<b>作用域</b>内可见，块外访问报错。</p>
        <div class="mini-stage" style="font-family:var(--mono);font-size:12px">
            <div style="padding:8px;border:1px solid var(--blue);border-radius:6px">
                外层 let a=1
                <div id="sc-inner" style="margin-top:6px;padding:8px;border:1px dashed var(--yellow);border-radius:6px">{ 块内 let b=2 }</div>
            </div>
        </div>
        <div class="mini-result" id="sc-res">点「访问」看块内外的可见性</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._scRun()">▶ 访问变量</button>`);
};
MiniSimulators._scRun = function() {
    miniFlash('sc-inner');
    setTimeout(() => miniSet('sc-res', '块内能读到 a（外层可见）'), 500);
    setTimeout(() => miniSet('sc-res', '但块外读 b → ReferenceError：b 只活在块内'), 1300);
};

// 作用域链：内层找不到变量就向外层逐级查找
MiniSimulators.scopeChainMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">读变量时<b>由内向外</b>逐层查找，直到全局，找不到才报错。</p>
        <div class="mini-stage" style="font-family:var(--mono);font-size:12px">
            <div id="scc-g" style="padding:6px;border:1px solid var(--border);border-radius:6px">全局 g=1</div>
            <div id="scc-o" style="margin-left:14px;padding:6px;border:1px solid var(--border);border-radius:6px">外层 o=2</div>
            <div id="scc-i" style="margin-left:28px;padding:6px;border:1px solid var(--border);border-radius:6px">内层 用到 g</div>
        </div>
        <div class="mini-result" id="scc-res">内层用 g —— 点「查找」看链式向外</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._sccRun()">▶ 查找 g</button>`);
};
MiniSimulators._sccRun = function() {
    miniFlash('scc-i'); miniSet('scc-res', '① 内层没有 g，向外找…');
    setTimeout(() => { miniFlash('scc-o'); miniSet('scc-res', '② 外层也没有 g，继续向外…'); }, 700);
    setTimeout(() => { const e = document.getElementById('scc-g'); if (e) e.style.borderColor = 'var(--green)'; miniFlash('scc-g'); miniSet('scc-res', '③ 全局找到 g=1，查找结束'); }, 1400);
};

// 闭包：函数记住定义时的词法环境
MiniSimulators.closureMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">内层函数<b>记住</b>了定义时外层的变量，外层返回后仍可访问。</p>
        <div class="mini-stage" style="text-align:center;font-family:var(--mono)">
            <div style="font-size:11px;color:var(--text-dim)">counter()：私有 count</div>
            <div id="cl-count" style="display:inline-block;background:rgba(168,85,247,.2);border-radius:8px;padding:12px 22px;font-size:18px;color:#a855f7">0</div>
        </div>
        <div class="mini-result" id="cl-res">点「inc」反复调用，count 被闭包保留</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._clInc()">▶ inc()</button>`);
};
MiniSimulators._clInc = function() {
    const el = document.getElementById('cl-count');
    if (el) { const n = (parseInt(el.textContent, 10) || 0) + 1; el.textContent = String(n); miniFlash('cl-count'); miniSet('cl-res', 'count = ' + n + '：每次调用都记得上次的值（闭包私有状态）'); }
};

// 回调函数：把函数作为参数传入，由别人在合适时机调用
MiniSimulators.callbackMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">把函数当参数传进去，由对方在<b>合适时机</b>回头调用它。</p>
        <div class="mini-stage" style="display:flex;align-items:center;justify-content:space-between;font-family:var(--mono);font-size:12px">
            <div id="cb-main" style="padding:8px;border:1px solid var(--border);border-radius:6px">传入 cb</div>
            <div id="cb-arrow" style="color:var(--blue)">→</div>
            <div id="cb-task" style="padding:8px;border:1px solid var(--border);border-radius:6px">doTask(cb)</div>
        </div>
        <div class="mini-result" id="cb-res">点「运行」看任务完成后回调被触发</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._cbRun()">▶ 运行</button>`);
};
MiniSimulators._cbRun = function() {
    miniFlash('cb-main'); miniSet('cb-res', '① 把 cb 传给 doTask…');
    setTimeout(() => { miniFlash('cb-task'); miniSet('cb-res', '② doTask 干完活…'); }, 700);
    setTimeout(() => { miniSet('cb-arrow', '✓'); const e = document.getElementById('cb-task'); if (e) e.style.borderColor = 'var(--green)'; miniSet('cb-res', '③ 完成时回头调用 cb() → 通知你'); }, 1400);
};

// 高阶函数：接收函数或返回函数的函数
MiniSimulators.hofMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>高阶函数</b>能接收函数或返回函数，用来定制行为。</p>
        <div class="mini-stage" style="text-align:center;font-family:var(--mono);font-size:13px">
            <div id="hof-make">makeAdder(10) → 返回一个函数</div>
            <div id="hof-use" style="margin-top:8px;color:var(--text-dim);min-height:18px"></div>
        </div>
        <div class="mini-result" id="hof-res">点「生成」看返回的函数怎么用</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._hofRun()">▶ 生成并调用</button>`);
};
MiniSimulators._hofRun = function() {
    miniFlash('hof-make'); miniSet('hof-use', '得到 add10 = x => x + 10');
    setTimeout(() => { miniSet('hof-use', 'add10(5) → 15'); miniFlash('hof-use'); }, 900);
    setTimeout(() => miniSet('hof-res', 'makeAdder 返回函数，把 10 闭包进去复用'), 1600);
};

// this 绑定：this 指向取决于谁调用
MiniSimulators.thisBindingMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>this</b> 不看定义在哪，而看<b>谁在调用</b>这个方法。</p>
        <div class="mini-stage" style="font-family:var(--mono);font-size:12px;display:flex;flex-direction:column;gap:6px">
            <div id="th-0" style="padding:6px;border:1px solid var(--border);border-radius:6px">user.greet()   → this = ?</div>
            <div id="th-1" style="padding:6px;border:1px solid var(--border);border-radius:6px">const g=user.greet; g() → this = ?</div>
        </div>
        <div class="mini-result" id="th-res">点「调用」看两种调用方式的 this</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._thRun()">▶ 调用</button>`);
};
MiniSimulators._thRun = function() {
    setTimeout(() => { miniSet('th-0', 'user.greet()   → this = user'); const e = document.getElementById('th-0'); if (e) e.style.borderColor = 'var(--green)'; }, 300);
    setTimeout(() => { miniSet('th-1', 'g()            → this = undefined'); const e = document.getElementById('th-1'); if (e) e.style.borderColor = 'var(--red,#ef4444)'; }, 1000);
    setTimeout(() => miniSet('th-res', '点号前是谁，this 就是谁；脱离对象单独调用就丢了'), 1700);
};

// 返回值：return 把函数结果带回调用处
MiniSimulators.returnValueMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>return</b> 结束函数并把结果带回调用处；没写 return 则得到 undefined。</p>
        <div class="mini-stage" style="display:flex;align-items:center;justify-content:space-between;font-family:var(--mono)">
            <div id="rv-call" style="padding:8px;border:1px solid var(--border);border-radius:6px">let r = square(4)</div>
            <div id="rv-arrow" style="color:var(--blue)">⇐</div>
            <div id="rv-fn" style="padding:8px;border:1px solid var(--border);border-radius:6px">return 4*4</div>
        </div>
        <div class="mini-result" id="rv-res">点「运行」看返回值流回 r</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._rvRun()">▶ 运行</button>`);
};
MiniSimulators._rvRun = function() {
    miniFlash('rv-fn'); miniSet('rv-res', '① 函数算出 4*4 = 16…');
    setTimeout(() => { miniSet('rv-arrow', '16'); const e = document.getElementById('rv-arrow'); if (e) e.style.color = 'var(--green)'; }, 700);
    setTimeout(() => { miniSet('rv-call', 'r = 16'); miniFlash('rv-call'); miniSet('rv-res', '② return 把 16 带回，赋给 r'); }, 1400);
};

// ==================== 数据结构基础 ====================
// 数组基础：有序集合，按下标 O(1) 取元素
MiniSimulators.arrayBasicMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">数组是<b>有序</b>集合，元素按下标排列，按下标取值是 O(1)。</p>
        <div class="mini-stage" style="display:flex;gap:4px;justify-content:center;font-family:var(--mono)">
            <div id="ab-0" style="padding:10px;border:1px solid var(--border);border-radius:6px;text-align:center">'a'<div style="font-size:10px;color:var(--text-dim)">[0]</div></div>
            <div id="ab-1" style="padding:10px;border:1px solid var(--border);border-radius:6px;text-align:center">'b'<div style="font-size:10px;color:var(--text-dim)">[1]</div></div>
            <div id="ab-2" style="padding:10px;border:1px solid var(--border);border-radius:6px;text-align:center">'c'<div style="font-size:10px;color:var(--text-dim)">[2]</div></div>
        </div>
        <div class="mini-result" id="ab-res">点「取 arr[1]」看按下标直接命中</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._abGet()">▶ arr[1]</button>`);
};
MiniSimulators._abGet = function() {
    miniSet('ab-res', '① 按下标 1 直接定位…');
    setTimeout(() => { const e = document.getElementById('ab-1'); if (e) { e.style.borderColor = 'var(--green)'; e.style.background = 'rgba(34,197,94,.12)'; } miniSet('ab-res', "② arr[1] → 'b'：无需遍历，一步到位 O(1)"); }, 700);
};

// 对象基础：键值对集合，按键存取
MiniSimulators.objectBasicMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">对象是<b>键值对</b>集合，用键（而非下标）存取数据。</p>
        <div class="mini-stage" style="font-family:var(--mono);font-size:12px;display:flex;flex-direction:column;gap:4px">
            <div id="ob-0" style="padding:6px;border:1px solid var(--border);border-radius:6px">name: 'Jonas'</div>
            <div id="ob-1" style="padding:6px;border:1px solid var(--border);border-radius:6px">age: 30</div>
        </div>
        <div class="mini-result" id="ob-res">点「读 user.age」看按键查找</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._obGet()">▶ user.age</button>`);
};
MiniSimulators._obGet = function() {
    miniSet('ob-res', '① 用键 "age" 查找…'); miniFlash('ob-0');
    setTimeout(() => { const e = document.getElementById('ob-1'); if (e) { e.style.borderColor = 'var(--green)'; e.style.background = 'rgba(34,197,94,.12)'; } miniSet('ob-res', '② user.age → 30：按键名直接取出对应值'); }, 800);
};

// 解构赋值：从数组/对象中按位置或键取值
MiniSimulators.destructureMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>解构</b>能一次从数组（按位置）或对象（按键）取出多个值。</p>
        <div class="mini-stage" style="font-family:var(--mono);font-size:12px">
            <div id="ds-src" style="padding:8px;border:1px solid var(--border);border-radius:6px">const [a, b] = [10, 20]</div>
            <div id="ds-out" style="margin-top:8px;display:flex;gap:8px;justify-content:center">
                <span id="ds-a" style="padding:6px 10px;border:1px solid var(--border);border-radius:6px">a = ?</span>
                <span id="ds-b" style="padding:6px 10px;border:1px solid var(--border);border-radius:6px">b = ?</span>
            </div>
        </div>
        <div class="mini-result" id="ds-res">点「解构」看按位置自动分配</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._dsRun()">▶ 解构</button>`);
};
MiniSimulators._dsRun = function() {
    miniFlash('ds-src');
    setTimeout(() => { miniSet('ds-a', 'a = 10'); const e = document.getElementById('ds-a'); if (e) e.style.borderColor = 'var(--green)'; }, 600);
    setTimeout(() => { miniSet('ds-b', 'b = 20'); const e = document.getElementById('ds-b'); if (e) e.style.borderColor = 'var(--green)'; }, 1100);
    setTimeout(() => miniSet('ds-res', '左边按位置接收，a←第0个、b←第1个'), 1700);
};

// 展开与剩余：... 展开元素 / 收集为数组
MiniSimulators.spreadRestMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>...</b> 在右值是<b>展开</b>（拆开元素），在参数/左值是<b>剩余</b>（收集成数组）。</p>
        <div class="mini-stage" style="font-family:var(--mono);font-size:12px;display:flex;flex-direction:column;gap:6px">
            <div id="sr-spread" style="padding:8px;border:1px solid var(--border);border-radius:6px">[...[1,2], 3] → ?</div>
            <div id="sr-rest" style="padding:8px;border:1px solid var(--border);border-radius:6px">const [h, ...t] = [1,2,3] → ?</div>
        </div>
        <div class="mini-result" id="sr-res">点「展开/收集」看两种方向</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._srRun()">▶ 展开/收集</button>`);
};
MiniSimulators._srRun = function() {
    setTimeout(() => { miniSet('sr-spread', '[...[1,2], 3] → [1, 2, 3] (展开)'); miniFlash('sr-spread'); }, 300);
    setTimeout(() => { miniSet('sr-rest', 'h=1, t=[2,3] (剩余收集成数组)'); miniFlash('sr-rest'); }, 1000);
    setTimeout(() => miniSet('sr-res', '同一个 ...：右值展开元素，左值/参数收集剩余'), 1700);
};

// 迭代遍历：for...of 逐个访问可迭代元素
MiniSimulators.iterationMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>for...of</b> 不管下标，直接逐个交出可迭代对象里的元素。</p>
        <div class="mini-stage" style="display:flex;gap:6px;justify-content:center;font-family:var(--mono)" id="it-stage">
            <div id="it-0" style="padding:10px;border:1px solid var(--border);border-radius:6px">10</div>
            <div id="it-1" style="padding:10px;border:1px solid var(--border);border-radius:6px">20</div>
            <div id="it-2" style="padding:10px;border:1px solid var(--border);border-radius:6px">30</div>
        </div>
        <div class="mini-result" id="it-res">点「遍历」看指针逐个走过元素</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._itRun()">▶ for...of</button>`);
};
MiniSimulators._itRun = function() {
    [0, 1, 2].forEach(i => setTimeout(() => {
        ['it-0', 'it-1', 'it-2'].forEach(id => { const e = document.getElementById(id); if (e) { e.style.borderColor = 'var(--border)'; e.style.background = ''; } });
        const cur = document.getElementById('it-' + i);
        if (cur) { cur.style.borderColor = 'var(--blue)'; cur.style.background = 'rgba(0,229,255,.15)'; }
        miniSet('it-res', '当前元素 = ' + (i + 1) * 10);
    }, i * 600));
    setTimeout(() => miniSet('it-res', '依次取出 10、20、30，无需手动管下标'), 1900);
};

// Set 与 Map：Set 去重集合 / Map 任意键的映射
MiniSimulators.setMapMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>Set</b> 自动去重；<b>Map</b> 可用任意类型作键的键值映射。</p>
        <div class="mini-stage" style="font-family:var(--mono);font-size:12px;display:flex;flex-direction:column;gap:6px">
            <div id="sm-set" style="padding:8px;border:1px solid var(--border);border-radius:6px">new Set([1,1,2,3]) → ?</div>
            <div id="sm-map" style="padding:8px;border:1px solid var(--border);border-radius:6px">map.set('a',1).get('a') → ?</div>
        </div>
        <div class="mini-result" id="sm-res">点「演示」看去重与映射</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._smRun()">▶ 演示</button>`);
};
MiniSimulators._smRun = function() {
    setTimeout(() => { miniSet('sm-set', 'new Set([1,1,2,3]) → {1,2,3} (去重)'); miniFlash('sm-set'); }, 300);
    setTimeout(() => { miniSet('sm-map', "map.set('a',1).get('a') → 1 (按键取)"); miniFlash('sm-map'); }, 1000);
    setTimeout(() => miniSet('sm-res', 'Set 重复值只留一个；Map 是有序的键值映射'), 1700);
};

// 数组三剑客：map 转换 / filter 筛选 / reduce 归约
MiniSimulators.mapFilterReduceMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>map</b> 一对一转换、<b>filter</b> 留下符合条件的、<b>reduce</b> 聚成一个值。</p>
        <div class="mini-stage" style="font-family:var(--mono);font-size:12px;display:flex;flex-direction:column;gap:6px">
            <div id="mfr-src" style="padding:6px;border:1px solid var(--border);border-radius:6px">[1, 2, 3, 4]</div>
            <div id="mfr-step" style="padding:6px;border:1px solid var(--blue);border-radius:6px;color:var(--blue);min-height:18px">等待…</div>
        </div>
        <div class="mini-result" id="mfr-res">点「流水线」看三步处理</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._mfrRun()">▶ 流水线</button>`);
};
MiniSimulators._mfrRun = function() {
    setTimeout(() => { miniSet('mfr-step', "map(x=>x*2) → [2, 4, 6, 8]"); miniFlash('mfr-step'); }, 300);
    setTimeout(() => { miniSet('mfr-step', "filter(x=>x>4) → [6, 8]"); miniFlash('mfr-step'); }, 1000);
    setTimeout(() => { miniSet('mfr-step', "reduce((a,b)=>a+b) → 14"); miniFlash('mfr-step'); }, 1700);
    setTimeout(() => miniSet('mfr-res', '转换 → 筛选 → 归约：组合出强大的数据处理'), 2400);
};

// 方法链：前一个方法的返回值接着调下一个
MiniSimulators.methodChainMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">每个方法返回新数组，于是能<b>点着点</b>一直链下去。</p>
        <div class="mini-stage" style="font-family:var(--mono);font-size:12px">
            <div id="mc-chain" style="padding:8px;border:1px solid var(--border);border-radius:6px">arr.filter(...).map(...).join('-')</div>
            <div id="mc-out" style="margin-top:8px;padding:8px;border:1px solid var(--blue);border-radius:6px;color:var(--blue);min-height:18px">中间结果 →</div>
        </div>
        <div class="mini-result" id="mc-res">点「执行链」看返回值如何传递</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._mcRun()">▶ 执行链</button>`);
};
MiniSimulators._mcRun = function() {
    setTimeout(() => { miniSet('mc-out', "filter → [2, 4]"); miniFlash('mc-out'); }, 300);
    setTimeout(() => { miniSet('mc-out', "map → ['2x', '4x']"); miniFlash('mc-out'); }, 1000);
    setTimeout(() => { miniSet('mc-out', "join → '2x-4x'"); miniFlash('mc-out'); }, 1700);
    setTimeout(() => miniSet('mc-res', '前一步的返回值就是后一步的输入，串成流水线'), 2400);
};

// 排序比较：sort 用比较函数返回正负决定顺序
MiniSimulators.sortCompareMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>sort</b> 靠比较函数：返回负数 a 在前、正数 b 在前。</p>
        <div class="mini-stage" style="display:flex;gap:6px;justify-content:center;font-family:var(--mono)" id="so-stage">
            <div id="so-0" style="padding:10px;border:1px solid var(--border);border-radius:6px">3</div>
            <div id="so-1" style="padding:10px;border:1px solid var(--border);border-radius:6px">1</div>
            <div id="so-2" style="padding:10px;border:1px solid var(--border);border-radius:6px">2</div>
        </div>
        <div class="mini-result" id="so-res">[3,1,2] —— 点「升序」看比较结果</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._soRun()">▶ sort((a,b)=>a-b)</button>`);
};
MiniSimulators._soRun = function() {
    miniSet('so-res', '① 比较 3 与 1：3-1=正 → 1 排前面'); miniFlash('so-0');
    setTimeout(() => miniSet('so-res', '② 比较得 2 在 3 前：继续调整…'), 800);
    setTimeout(() => {
        ['1', '2', '3'].forEach((v, i) => { const e = document.getElementById('so-' + i); if (e) { e.textContent = v; e.style.borderColor = 'var(--green)'; } });
        miniSet('so-res', '③ 结果 [1, 2, 3]：比较函数返回正负决定先后');
    }, 1500);
};

// ==================== 引擎与内存 ====================
// 提升与 TDZ：声明被提前，let/const 有暂时性死区
MiniSimulators.hoistingMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>var</b> 声明被提升且初值 undefined；<b>let/const</b> 也提升但落入暂时性死区(TDZ)。</p>
        <div class="mini-stage" style="font-family:var(--mono);font-size:12px;display:flex;flex-direction:column;gap:6px">
            <div id="ho-var" style="padding:8px;border:1px solid var(--border);border-radius:6px">读 var x（声明前）→ ?</div>
            <div id="ho-let" style="padding:8px;border:1px solid var(--border);border-radius:6px">读 let y（声明前）→ ?</div>
        </div>
        <div class="mini-result" id="ho-res">点「执行」看声明前读取的差别</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._hoRun()">▶ 执行</button>`);
};
MiniSimulators._hoRun = function() {
    setTimeout(() => { miniSet('ho-var', '读 var x（声明前）→ undefined'); const e = document.getElementById('ho-var'); if (e) e.style.borderColor = 'var(--yellow)'; }, 300);
    setTimeout(() => { miniSet('ho-let', '读 let y（声明前）→ ReferenceError(TDZ)'); const e = document.getElementById('ho-let'); if (e) e.style.borderColor = 'var(--red,#ef4444)'; }, 1000);
    setTimeout(() => miniSet('ho-res', 'var 提升给 undefined；let/const 在声明前不可访问'), 1700);
};

// 执行上下文：每段代码运行时的环境（变量+this）
MiniSimulators.executionContextMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">每次进入函数都会创建一个<b>执行上下文</b>：含它的变量环境与 this。</p>
        <div class="mini-stage" id="ec-stack" style="display:flex;flex-direction:column-reverse;gap:4px;min-height:80px"></div>
        <div class="mini-result" id="ec-res">点「进入」看上下文随调用创建/销毁</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._ecRun()">▶ 进入 outer()→inner()</button>`);
};
MiniSimulators._ecRun = function() {
    const box = document.getElementById('ec-stack');
    if (!box) return;
    box.innerHTML = '';
    [['全局 EC', '变量: -, this: window'], ['outer EC', '变量: a, this: undefined'], ['inner EC', '变量: b, this: undefined']].forEach((f, i) => setTimeout(() => {
        const el = document.createElement('div');
        el.style.cssText = 'background:rgba(168,85,247,.15);border-left:3px solid #a855f7;border-radius:0 4px 4px 0;padding:6px 8px;font-family:var(--mono);font-size:11px';
        el.innerHTML = '<b>' + f[0] + '</b> ' + f[1];
        box.appendChild(el);
        miniSet('ec-res', '创建 ' + f[0] + '：压入栈，带着自己的变量与 this');
    }, i * 600));
    setTimeout(() => miniSet('ec-res', '函数返回时其上下文出栈销毁，控制权回上一层'), 2000);
};

// 栈区与堆区：原始值存栈、对象存堆，变量持引用
MiniSimulators.memoryModelMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">原始值直接放<b>栈</b>；对象放<b>堆</b>，栈里的变量只存一个指向堆的引用。</p>
        <div class="mini-stage" style="display:flex;gap:8px">
            <div style="flex:1;text-align:center"><div style="font-size:11px;color:var(--blue);margin-bottom:4px">栈 Stack</div><div id="mm-stack" style="min-height:70px;background:rgba(0,229,255,.08);border:1px solid var(--blue);border-radius:6px;padding:6px;font-family:var(--mono);font-size:11px"></div></div>
            <div style="flex:1;text-align:center"><div style="font-size:11px;color:var(--green);margin-bottom:4px">堆 Heap</div><div id="mm-heap" style="min-height:70px;background:rgba(34,197,94,.08);border:1px solid var(--green);border-radius:6px;padding:6px;font-family:var(--mono);font-size:11px"></div></div>
        </div>
        <div class="mini-result" id="mm-res">点「分配」看原始值与对象分别落在哪</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._mmRun()">▶ 分配</button>`);
};
MiniSimulators._mmRun = function() {
    const sk = document.getElementById('mm-stack'), hp = document.getElementById('mm-heap');
    setTimeout(() => { if (sk) sk.innerHTML = '<div>n = 10</div>'; miniSet('mm-res', '① let n = 10：原始值直接存进栈'); }, 300);
    setTimeout(() => { if (hp) hp.innerHTML = '<div>@100: {x:1}</div>'; if (sk) sk.innerHTML = '<div>n = 10</div><div>obj = @100</div>'; miniSet('mm-res', '② let obj = {x:1}：对象在堆，栈里 obj 存地址 @100'); }, 1100);
    setTimeout(() => miniSet('mm-res', '复制对象变量只复制引用，两者指向同一块堆数据'), 1900);
};

// 垃圾回收：不可达对象被自动回收
MiniSimulators.gcMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">从根出发<b>不可达</b>的对象，会被垃圾回收器自动清理。</p>
        <div class="mini-stage" style="display:flex;gap:10px;align-items:center;justify-content:center;font-family:var(--mono);font-size:12px">
            <div style="padding:6px;border:1px solid var(--border);border-radius:6px">root</div>
            <div id="gc-link" style="color:var(--blue)">→</div>
            <div id="gc-obj" style="padding:10px;border:1px solid var(--green);border-radius:6px;transition:all .4s">{ data }</div>
        </div>
        <div class="mini-result" id="gc-res">点「断开引用」看对象被回收</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._gcRun()">▶ 断开引用</button>`);
};
MiniSimulators._gcRun = function() {
    miniSet('gc-link', '✕'); const l = document.getElementById('gc-link'); if (l) l.style.color = 'var(--red,#ef4444)';
    miniSet('gc-res', '① root 不再指向该对象 → 它变得不可达');
    setTimeout(() => { const o = document.getElementById('gc-obj'); if (o) { o.style.opacity = '.2'; o.textContent = '(已回收)'; } miniSet('gc-res', '② 下一轮 GC 把不可达对象的内存回收'); }, 1000);
};

// ==================== DOM 与事件 ====================
// DOM 选择：querySelector 按选择器定位元素
MiniSimulators.domSelectMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>querySelector</b> 用 CSS 选择器在 DOM 树里找到第一个匹配元素。</p>
        <div class="mini-stage" style="display:flex;gap:6px;justify-content:center;font-family:var(--mono);font-size:12px" id="qs-stage">
            <div id="qs-0" style="padding:8px;border:1px solid var(--border);border-radius:6px">div</div>
            <div id="qs-1" style="padding:8px;border:1px solid var(--border);border-radius:6px">p.note</div>
            <div id="qs-2" style="padding:8px;border:1px solid var(--border);border-radius:6px">span</div>
        </div>
        <div class="mini-result" id="qs-res">querySelector('.note') —— 点「选择」</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._qsRun()">▶ querySelector('.note')</button>`);
};
MiniSimulators._qsRun = function() {
    miniSet('qs-res', '① 从头扫描，逐个比对选择器 .note …'); miniFlash('qs-0');
    setTimeout(() => { const e = document.getElementById('qs-1'); if (e) { e.style.borderColor = 'var(--green)'; e.style.background = 'rgba(34,197,94,.12)'; } miniSet('qs-res', '② 命中 p.note：返回第一个匹配的元素'); }, 900);
};

// 事件冒泡：事件由目标向外层祖先逐级传播
MiniSimulators.eventBubbleMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">点击子元素后，事件从<b>目标</b>向外层祖先逐级<b>冒泡</b>。</p>
        <div class="mini-stage">
            <div id="bub-2" style="padding:14px;border:1px solid var(--border);border-radius:8px">div#outer
                <div id="bub-1" style="margin-top:8px;padding:12px;border:1px solid var(--border);border-radius:8px">ul#list
                    <div id="bub-0" style="margin-top:8px;padding:10px;border:1px solid var(--border);border-radius:8px;text-align:center">li (点击目标)</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="bub-res">点「触发」看事件向外冒泡</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._bubRun()">▶ 触发点击</button>`);
};
MiniSimulators._bubRun = function() {
    ['bub-0', 'bub-1', 'bub-2'].forEach((id, i) => setTimeout(() => {
        const e = document.getElementById(id);
        if (e) { e.style.borderColor = 'var(--blue)'; e.style.background = 'rgba(0,229,255,.12)'; }
        miniSet('bub-res', '冒泡到 ' + ['li (目标)', 'ul#list', 'div#outer'][i] + '：依次触发其监听器');
    }, i * 700));
    setTimeout(() => miniSet('bub-res', '事件从内层目标一路冒泡到外层祖先'), 2200);
};

// 事件委托：父元素统一监听，用 target 区分子元素
MiniSimulators.eventDelegateMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">只在<b>父元素</b>挂一个监听，靠 <b>event.target</b> 判断点了哪个子元素。</p>
        <div class="mini-stage">
            <div id="dg-parent" style="padding:12px;border:1px solid var(--yellow);border-radius:8px">ul (唯一监听器)
                <div style="display:flex;gap:6px;margin-top:8px">
                    <div id="dg-0" style="flex:1;padding:8px;border:1px solid var(--border);border-radius:6px;text-align:center">li A</div>
                    <div id="dg-1" style="flex:1;padding:8px;border:1px solid var(--border);border-radius:6px;text-align:center">li B</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="dg-res">点「点击 li B」看委托如何识别</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._dgRun()">▶ 点击 li B</button>`);
};
MiniSimulators._dgRun = function() {
    const b = document.getElementById('dg-1'); if (b) { b.style.borderColor = 'var(--blue)'; b.style.background = 'rgba(0,229,255,.12)'; }
    miniSet('dg-res', '① 点击冒泡到 ul，触发那个唯一监听器…');
    setTimeout(() => { miniFlash('dg-parent'); miniSet('dg-res', '② 用 event.target 识别出是 li B：一个监听管全部子项'); }, 900);
};

// ==================== 异步编程 ====================
// Promise 状态机：pending → fulfilled / rejected
MiniSimulators.promiseStateMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">Promise 一开始是 <b>pending</b>，最终只能定格为 <b>fulfilled</b> 或 <b>rejected</b>。</p>
        <div class="mini-stage" style="display:flex;gap:8px;justify-content:center;font-family:var(--mono);font-size:12px">
            <div id="pr-0" style="padding:10px;border:1px solid var(--yellow);border-radius:6px">pending</div>
            <div style="align-self:center;color:var(--text-dim)">→</div>
            <div id="pr-1" style="padding:10px;border:1px solid var(--border);border-radius:6px">fulfilled</div>
            <div id="pr-2" style="padding:10px;border:1px solid var(--border);border-radius:6px">rejected</div>
        </div>
        <div class="mini-result" id="pr-res">点「兑现」看状态从 pending 落定</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._prResolve()">▶ resolve</button>
       <button class="btn-mini-action" onclick="MiniSimulators._prReject()">▶ reject</button>`);
};
MiniSimulators._prSettle = function(idx, label, color) {
    ['pr-0', 'pr-1', 'pr-2'].forEach(id => { const e = document.getElementById(id); if (e) { e.style.borderColor = 'var(--border)'; e.style.background = ''; } });
    const p = document.getElementById('pr-0'); if (p) p.style.opacity = '.4';
    miniSet('pr-res', '① pending 等待异步结果…');
    setTimeout(() => { const e = document.getElementById(idx); if (e) { e.style.borderColor = color; e.style.background = 'rgba(255,255,255,.06)'; } miniSet('pr-res', '② 落定为 ' + label + '：状态一旦确定就不可再变'); }, 800);
};
MiniSimulators._prResolve = function() { MiniSimulators._prSettle('pr-1', 'fulfilled（成功）', 'var(--green)'); };
MiniSimulators._prReject = function() { MiniSimulators._prSettle('pr-2', 'rejected（失败）', 'var(--red,#ef4444)'); };

// async/await：用同步写法等待异步结果
MiniSimulators.asyncAwaitMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>await</b> 暂停 async 函数直到 Promise 落定，写起来像同步。</p>
        <div class="mini-stage" style="font-family:var(--mono);font-size:12px;display:flex;flex-direction:column;gap:4px">
            <div id="aw-0" style="padding:6px;border:1px solid var(--border);border-radius:6px">const d = await fetch(url)</div>
            <div id="aw-1" style="padding:6px;border:1px solid var(--border);border-radius:6px">const j = await d.json()</div>
            <div id="aw-2" style="padding:6px;border:1px solid var(--border);border-radius:6px">console.log(j)</div>
        </div>
        <div class="mini-result" id="aw-res">点「运行」看 await 逐行等待</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._awRun()">▶ 运行</button>`);
};
MiniSimulators._awRun = function() {
    [['aw-0', '① await 暂停，等待网络返回…'], ['aw-1', '② 拿到响应，再 await 解析 JSON…'], ['aw-2', '③ 数据就绪，按顺序打印']].forEach((s, i) => setTimeout(() => {
        const e = document.getElementById(s[0]); if (e) { e.style.borderColor = 'var(--green)'; e.style.background = 'rgba(34,197,94,.1)'; }
        miniSet('aw-res', s[1]);
    }, i * 800));
};

// AJAX 与 fetch：不刷新页面异步请求数据
MiniSimulators.ajaxFetchMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>fetch</b> 在后台异步取数据，页面不刷新就能更新局部内容。</p>
        <div class="mini-stage" style="display:flex;justify-content:space-between;align-items:center;font-family:var(--mono);font-size:12px">
            <div id="af-page" style="padding:10px;border:1px solid var(--border);border-radius:6px">页面（保持显示）</div>
            <div id="af-pipe" style="color:var(--blue)">───</div>
            <div>🖥️ API</div>
        </div>
        <div class="mini-result" id="af-res">点「fetch」看后台取数据并局部更新</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._afRun()">▶ fetch(api)</button>`);
};
MiniSimulators._afRun = function() {
    miniSet('af-pipe', '── GET →'); miniSet('af-res', '① 后台发起请求，页面不卡、不刷新…');
    setTimeout(() => { miniSet('af-pipe', '← JSON ──'); miniSet('af-res', '② 收到数据…'); }, 900);
    setTimeout(() => { const e = document.getElementById('af-page'); if (e) { e.textContent = '页面（已局部更新✓）'; e.style.borderColor = 'var(--green)'; } miniSet('af-res', '③ 用返回数据更新局部 DOM，无整页刷新'); }, 1700);
};

// 定时器：setTimeout 延时 / setInterval 周期执行
MiniSimulators.timerMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>setTimeout</b> 延时执行一次；<b>setInterval</b> 每隔一段周期执行。</p>
        <div class="mini-stage" style="display:flex;gap:10px;justify-content:center;font-family:var(--mono);font-size:12px">
            <div id="tm-once" style="padding:10px;border:1px solid var(--border);border-radius:6px">timeout: 待触发</div>
            <div id="tm-tick" style="padding:10px;border:1px solid var(--border);border-radius:6px">interval: 0</div>
        </div>
        <div class="mini-result" id="tm-res">点「启动」看一次性与周期性触发</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._tmRun()">▶ 启动</button>`);
};
MiniSimulators._tmRun = function() {
    setTimeout(() => { miniSet('tm-once', 'timeout: 触发✓（仅一次）'); const e = document.getElementById('tm-once'); if (e) e.style.borderColor = 'var(--green)'; }, 1000);
    miniSet('tm-res', 'setTimeout 1s 后触发一次；setInterval 周期累加…');
    let n = 0;
    const t = setInterval(() => { n++; miniSet('tm-tick', 'interval: ' + n); miniFlash('tm-tick'); if (n >= 4) { clearInterval(t); miniSet('tm-res', 'interval 每 0.5s 触发，clearInterval 可停止'); } }, 500);
};

// ==================== 面向对象 ====================
// 原型链：沿 __proto__ 向上查找属性方法
MiniSimulators.prototypeChainMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">对象自身没有的属性，会沿 <b>__proto__</b> 向上到原型里找。</p>
        <div class="mini-stage" style="font-family:var(--mono);font-size:12px">
            <div id="pc-0" style="padding:8px;border:1px solid var(--border);border-radius:6px">dog { name }</div>
            <div style="text-align:center;color:var(--text-dim)">↑ __proto__</div>
            <div id="pc-1" style="padding:8px;border:1px solid var(--border);border-radius:6px">Animal.prototype { eat() }</div>
            <div style="text-align:center;color:var(--text-dim)">↑ __proto__</div>
            <div id="pc-2" style="padding:8px;border:1px solid var(--border);border-radius:6px">Object.prototype</div>
        </div>
        <div class="mini-result" id="pc-res">dog.eat() —— 点「查找」看链式向上</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._pcRun()">▶ dog.eat()</button>`);
};
MiniSimulators._pcRun = function() {
    miniFlash('pc-0'); miniSet('pc-res', '① dog 自身没有 eat，沿原型向上…');
    setTimeout(() => { const e = document.getElementById('pc-1'); if (e) { e.style.borderColor = 'var(--green)'; e.style.background = 'rgba(34,197,94,.1)'; } miniSet('pc-res', '② 在 Animal.prototype 找到 eat()，调用它'); }, 900);
};

// 类与实例：类是蓝图，new 出具体对象
MiniSimulators.classMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>类</b>是蓝图，<b>new</b> 按蓝图造出一个个独立的实例对象。</p>
        <div class="mini-stage" style="display:flex;align-items:center;gap:10px;justify-content:center;font-family:var(--mono);font-size:12px">
            <div id="ci-class" style="padding:10px;border:1px dashed var(--yellow);border-radius:6px">class User {}</div>
            <div style="color:var(--blue)">new →</div>
            <div id="ci-inst" style="display:flex;gap:6px"></div>
        </div>
        <div class="mini-result" id="ci-res">点「new」按蓝图实例化对象</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._ciRun()">▶ new User()</button>`);
};
MiniSimulators._ciRun = function() {
    const box = document.getElementById('ci-inst');
    if (box) box.innerHTML = '';
    miniFlash('ci-class');
    [1, 2].forEach((n, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.style.cssText = 'padding:10px;border:1px solid var(--green);border-radius:6px;background:rgba(34,197,94,.1)';
        e.textContent = 'u' + n + ' {id:' + n + '}';
        box.appendChild(e);
        miniSet('ci-res', '② new 出实例 u' + n + '：各有独立的属性副本');
    }, 500 + i * 600));
    miniSet('ci-res', '① 类只是模板，本身不持有具体数据…');
};

// 继承：子类 extends 父类复用并扩展
MiniSimulators.inheritanceMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">子类用 <b>extends</b> 复用父类成员，再添加/覆盖自己的方法。</p>
        <div class="mini-stage" style="font-family:var(--mono);font-size:12px">
            <div id="ih-parent" style="padding:8px;border:1px solid var(--border);border-radius:6px">class Animal { move() }</div>
            <div style="text-align:center;color:var(--text-dim)">↓ extends</div>
            <div id="ih-child" style="padding:8px;border:1px solid var(--border);border-radius:6px">class Dog { bark() }</div>
        </div>
        <div class="mini-result" id="ih-res">dog.move() & dog.bark() —— 点「调用」</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._ihRun()">▶ 调用</button>`);
};
MiniSimulators._ihRun = function() {
    setTimeout(() => { const e = document.getElementById('ih-child'); if (e) e.style.borderColor = 'var(--green)'; miniSet('ih-res', '① dog.bark()：调用子类自己新增的方法'); }, 300);
    setTimeout(() => { const e = document.getElementById('ih-parent'); if (e) { e.style.borderColor = 'var(--green)'; e.style.background = 'rgba(34,197,94,.1)'; } miniSet('ih-res', '② dog.move()：从父类继承来的方法照样能用'); }, 1100);
    setTimeout(() => miniSet('ih-res', 'extends 让子类复用父类成员，避免重复代码'), 1800);
};

// 封装：用私有字段隐藏内部实现细节
MiniSimulators.encapsulationMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>#私有字段</b>对外隐藏，只能通过公开方法读写，保护内部状态。</p>
        <div class="mini-stage" style="font-family:var(--mono);font-size:12px;display:flex;flex-direction:column;gap:6px">
            <div id="en-pub" style="padding:8px;border:1px solid var(--green);border-radius:6px">acc.deposit(100) → 公开方法</div>
            <div id="en-priv" style="padding:8px;border:1px solid var(--border);border-radius:6px">acc.#balance → 外部直接访问？</div>
        </div>
        <div class="mini-result" id="en-res">点「访问」看公开与私有的区别</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._enRun()">▶ 访问</button>`);
};
MiniSimulators._enRun = function() {
    setTimeout(() => { miniFlash('en-pub'); miniSet('en-res', '① 通过公开方法 deposit 修改余额：允许且受控'); }, 300);
    setTimeout(() => { const e = document.getElementById('en-priv'); if (e) e.style.borderColor = 'var(--red,#ef4444)'; miniSet('en-priv', 'acc.#balance → SyntaxError（外部不可访问）'); miniSet('en-res', '② 直接读 #balance 报错：内部细节被封装隐藏'); }, 1100);
};

// ==================== 模块与工具链 ====================
// ES6 模块：import/export 拆分与复用代码
MiniSimulators.moduleMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">用 <b>export</b> 暴露成员，用 <b>import</b> 在别处按需引入，拆分大文件。</p>
        <div class="mini-stage" style="display:flex;align-items:center;gap:10px;justify-content:center;font-family:var(--mono);font-size:12px">
            <div id="mo-a" style="padding:10px;border:1px solid var(--border);border-radius:6px">math.js<br>export add</div>
            <div id="mo-arrow" style="color:var(--blue)">⇢</div>
            <div id="mo-b" style="padding:10px;border:1px solid var(--border);border-radius:6px">app.js<br>import { add }</div>
        </div>
        <div class="mini-result" id="mo-res">点「引入」看模块间的连接</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._moRun()">▶ import</button>`);
};
MiniSimulators._moRun = function() {
    miniFlash('mo-a'); miniSet('mo-res', '① math.js 用 export 暴露 add…');
    setTimeout(() => { miniSet('mo-arrow', '→add→'); const e = document.getElementById('mo-arrow'); if (e) e.style.color = 'var(--green)'; }, 700);
    setTimeout(() => { const e = document.getElementById('mo-b'); if (e) { e.style.borderColor = 'var(--green)'; e.style.background = 'rgba(34,197,94,.1)'; } miniSet('mo-res', '② app.js import 引入 add，复用而不重写'); }, 1400);
};

// NPM 包管理：安装并复用第三方依赖包
MiniSimulators.npmMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>npm install</b> 从仓库下载依赖到 node_modules，并记进 package.json。</p>
        <div class="mini-stage" style="display:flex;align-items:center;gap:10px;justify-content:center;font-family:var(--mono);font-size:12px">
            <div>📦 npm registry</div>
            <div id="np-pipe" style="color:var(--blue)">───</div>
            <div id="np-local" style="padding:10px;border:1px solid var(--border);border-radius:6px">node_modules<br>(空)</div>
        </div>
        <div class="mini-result" id="np-res">点「install」看依赖被拉到本地</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._npRun()">▶ npm i lodash</button>`);
};
MiniSimulators._npRun = function() {
    miniSet('np-pipe', '── ⬇ ──'); miniSet('np-res', '① 解析依赖，从 registry 下载 lodash…');
    setTimeout(() => { const e = document.getElementById('np-local'); if (e) { e.innerHTML = 'node_modules<br>lodash ✓'; e.style.borderColor = 'var(--green)'; } miniSet('np-res', '② 落地 node_modules，并写入 package.json 依赖'); }, 1000);
};

// 打包工具：把多模块合并优化成产物
MiniSimulators.bundlerMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>打包工具</b>（Webpack/Vite）顺着 import 把多个模块合并、压缩成少量产物。</p>
        <div class="mini-stage" style="display:flex;align-items:center;gap:10px;justify-content:center;font-family:var(--mono);font-size:11px">
            <div id="bu-src" style="display:flex;flex-direction:column;gap:3px">
                <div style="padding:4px 8px;border:1px solid var(--border);border-radius:4px">a.js</div>
                <div style="padding:4px 8px;border:1px solid var(--border);border-radius:4px">b.js</div>
                <div style="padding:4px 8px;border:1px solid var(--border);border-radius:4px">c.css</div>
            </div>
            <div id="bu-arrow" style="color:var(--blue)">⇒</div>
            <div id="bu-out" style="padding:10px;border:1px dashed var(--border);border-radius:6px">产物 ?</div>
        </div>
        <div class="mini-result" id="bu-res">点「打包」看多模块合并为产物</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._buRun()">▶ build</button>`);
};
MiniSimulators._buRun = function() {
    miniFlash('bu-src'); miniSet('bu-res', '① 从入口顺着 import 收集所有依赖模块…');
    setTimeout(() => { miniSet('bu-arrow', '⇒压缩⇒'); }, 700);
    setTimeout(() => { const e = document.getElementById('bu-out'); if (e) { e.innerHTML = 'bundle.js<br>(已压缩)'; e.style.borderStyle = 'solid'; e.style.borderColor = 'var(--green)'; e.style.background = 'rgba(34,197,94,.1)'; } miniSet('bu-res', '② 合并、压缩、优化成少量产物，浏览器加载更快'); }, 1400);
};

// Git 流程：工作区 → 暂存区 → 本地仓库
MiniSimulators.gitFlowMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">改动经 <b>add</b> 进暂存区，再经 <b>commit</b> 进本地仓库形成版本。</p>
        <div class="mini-stage" style="display:flex;gap:6px;justify-content:center;font-family:var(--mono);font-size:11px">
            <div id="gf-0" style="flex:1;padding:10px;border:1px solid var(--border);border-radius:6px;text-align:center">工作区<br>file.js*</div>
            <div id="gf-1" style="flex:1;padding:10px;border:1px solid var(--border);border-radius:6px;text-align:center">暂存区<br>(空)</div>
            <div id="gf-2" style="flex:1;padding:10px;border:1px solid var(--border);border-radius:6px;text-align:center">本地仓库<br>(空)</div>
        </div>
        <div class="mini-result" id="gf-res">点「add→commit」看改动逐步入库</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._gfRun()">▶ add → commit</button>`);
};
MiniSimulators._gfRun = function() {
    miniSet('gf-res', '① git add：把改动从工作区放进暂存区…');
    setTimeout(() => { const e = document.getElementById('gf-1'); if (e) { e.innerHTML = '暂存区<br>file.js ✓'; e.style.borderColor = 'var(--yellow)'; } miniFlash('gf-1'); }, 700);
    setTimeout(() => { miniSet('gf-res', '② git commit：暂存内容打包成一个版本进仓库'); const e = document.getElementById('gf-2'); if (e) { e.innerHTML = '本地仓库<br>commit a1b2'; e.style.borderColor = 'var(--green)'; e.style.background = 'rgba(34,197,94,.1)'; } miniFlash('gf-2'); }, 1500);
};

// 命令行：cd/ls/mkdir 导航与操作文件系统
MiniSimulators.commandLineMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">命令行用 <b>cd/ls/mkdir</b> 在文件系统里导航与增删，无需鼠标。</p>
        <div class="mini-stage" style="background:#000;border-radius:6px;padding:10px;font-family:var(--mono);font-size:12px;color:var(--green);min-height:70px" id="cmd-out">~ $ <span style="opacity:.5">等待输入…</span></div>
        <div class="mini-result" id="cmd-res">点「执行」依次跑几条命令</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._cmdRun()">▶ 执行命令序列</button>`);
};
MiniSimulators._cmdRun = function() {
    const lines = [
        ['~ $ mkdir app', '创建目录 app'],
        ['~ $ cd app', '进入 app 目录'],
        ['~/app $ ls', 'index.js  style.css']
    ];
    const box = document.getElementById('cmd-out');
    if (box) box.innerHTML = '';
    lines.forEach((l, i) => setTimeout(() => {
        if (box) box.innerHTML += (box.innerHTML ? '<br>' : '') + l[0];
        miniSet('cmd-res', l[1]);
    }, i * 800));
    setTimeout(() => miniSet('cmd-res', 'mkdir 建目录、cd 切换、ls 列内容：纯键盘操作文件系统'), 2500);
};

// 部署上线：把构建产物发布为可访问的网站
MiniSimulators.deployMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>部署</b>把本地构建产物上传到服务器/平台，变成公网可访问的网址。</p>
        <div class="mini-stage" style="display:flex;align-items:center;gap:8px;justify-content:center;font-family:var(--mono);font-size:11px">
            <div id="dp-local" style="padding:8px;border:1px solid var(--border);border-radius:6px">本地 dist/</div>
            <div id="dp-pipe" style="color:var(--blue)">───</div>
            <div id="dp-host" style="padding:8px;border:1px solid var(--border);border-radius:6px">托管平台</div>
            <div id="dp-arrow" style="color:var(--text-dim)">→</div>
            <div id="dp-url" style="padding:8px;border:1px solid var(--border);border-radius:6px">网址 ?</div>
        </div>
        <div class="mini-result" id="dp-res">点「部署」看产物变成线上站点</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._dpRun()">▶ deploy</button>`);
};
MiniSimulators._dpRun = function() {
    miniSet('dp-pipe', '── ⬆ ──'); miniSet('dp-res', '① 把 dist/ 产物上传到托管平台…'); miniFlash('dp-local');
    setTimeout(() => { const e = document.getElementById('dp-host'); if (e) e.style.borderColor = 'var(--yellow)'; miniFlash('dp-host'); miniSet('dp-res', '② 平台分发到 CDN…'); }, 900);
    setTimeout(() => { const e = document.getElementById('dp-url'); if (e) { e.innerHTML = 'my.site.com ✓'; e.style.borderColor = 'var(--green)'; e.style.background = 'rgba(34,197,94,.1)'; } miniSet('dp-res', '③ 上线成功：任何人都能通过网址访问'); }, 1700);
};

// ==================== CSS 进阶 ====================
// CSS 盒模型：content/padding/border/margin 四层
MiniSimulators.boxModelMini = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">每个元素是层层包裹的盒子：<b>content</b> → <b>padding</b> → <b>border</b> → <b>margin</b>。</p>
        <div class="mini-stage" style="display:flex;justify-content:center">
            <div id="bx-margin" style="padding:12px;background:rgba(168,85,247,.12);border-radius:6px;transition:all .4s">
                <div style="font-size:9px;color:#a855f7">margin</div>
                <div id="bx-border" style="padding:10px;border:2px solid var(--border);border-radius:4px;transition:all .4s">
                    <div style="font-size:9px;color:var(--text-dim)">border</div>
                    <div id="bx-padding" style="padding:12px;background:rgba(0,229,255,.1);border-radius:4px;transition:all .4s">
                        <div style="font-size:9px;color:var(--blue)">padding</div>
                        <div id="bx-content" style="padding:8px;background:rgba(34,197,94,.18);border-radius:4px;text-align:center;font-family:var(--mono);font-size:11px">content</div>
                    </div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="bx-res">点「逐层高亮」从内到外看四层</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._bxRun()">▶ 逐层高亮</button>`);
};
MiniSimulators._bxRun = function() {
    const layers = [['bx-content', 'content：实际内容区（文字/图片）'], ['bx-padding', 'padding：内容与边框间的内边距'], ['bx-border', 'border：包裹内容与内边距的边框'], ['bx-margin', 'margin：盒子与外部其他元素的外间距']];
    layers.forEach((l, i) => setTimeout(() => {
        const e = document.getElementById(l[0]);
        if (e) { const old = e.style.outline; e.style.outline = '2px solid var(--yellow)'; setTimeout(() => { if (e) e.style.outline = old; }, 700); }
        miniSet('bx-res', l[1]);
    }, i * 800));
    setTimeout(() => miniSet('bx-res', '四层从内到外决定元素的真实占位大小'), 3300);
};

/* ==================================================================
 * 前置知识小模拟标签表（key → 中文短标签）
 * 覆盖全部 58 个 key：12 个原有 + 46 个新增。
 * 与参考项目「数据结构与算法全景物理模拟器」的 PREREQ_SIM_LABELS 做法一致。
 * ================================================================== */
const PREREQ_SIM_LABELS = {
    // —— 原有 12 个 —— Web 基础 / 编程预备 / 浏览器运行环境
    htmlDomTree: 'HTML 与 DOM 树', cssSelector: 'CSS 选择器', browserRender: '浏览器渲染', httpBasic: 'HTTP 请求响应',
    variableBox: '变量盒子', dataTypeIntuition: '数据类型', booleanLogicMini: '布尔逻辑', functionMachine: '函数机器',
    loopRepeat: '循环重复', callStackMini: '调用栈', eventLoopMini: '事件循环', consoleTool: '控制台调试',
    // —— 新增 · 运算符与表达式 ——
    operatorMini: '运算符求值', assignmentMini: '赋值与更新', typeCoercionMini: '类型转换', truthyFalsyMini: '真值与假值',
    equalityMini: '相等比较', templateLiteralMini: '模板字面量', ternaryMini: '三元运算符', switchMini: 'switch 分支',
    // —— 新增 · 作用域与函数进阶 ——
    scopeMini: '作用域', scopeChainMini: '作用域链', closureMini: '闭包', callbackMini: '回调函数',
    hofMini: '高阶函数', thisBindingMini: 'this 绑定', returnValueMini: '返回值',
    // —— 新增 · 数据结构基础 ——
    arrayBasicMini: '数组基础', objectBasicMini: '对象基础', destructureMini: '解构赋值', spreadRestMini: '展开与剩余',
    iterationMini: '迭代遍历', setMapMini: 'Set 与 Map', mapFilterReduceMini: '数组三剑客', methodChainMini: '方法链',
    sortCompareMini: '排序比较',
    // —— 新增 · 引擎与内存 ——
    hoistingMini: '提升与 TDZ', executionContextMini: '执行上下文', memoryModelMini: '栈区与堆区', gcMini: '垃圾回收',
    // —— 新增 · DOM 与事件 ——
    domSelectMini: 'DOM 选择', eventBubbleMini: '事件冒泡', eventDelegateMini: '事件委托',
    // —— 新增 · 异步编程 ——
    promiseStateMini: 'Promise 状态机', asyncAwaitMini: 'async/await', ajaxFetchMini: 'AJAX 与 fetch', timerMini: '定时器',
    // —— 新增 · 面向对象 ——
    prototypeChainMini: '原型链', classMini: '类与实例', inheritanceMini: '继承', encapsulationMini: '封装',
    // —— 新增 · 模块与工具链 ——
    moduleMini: 'ES6 模块', npmMini: 'NPM 包管理', bundlerMini: '打包工具', gitFlowMini: 'Git 流程',
    commandLineMini: '命令行', deployMini: '部署上线',
    // —— 新增 · CSS 进阶 ——
    boxModelMini: 'CSS 盒模型'
};

if (typeof window !== 'undefined') window.MiniSimulators = MiniSimulators;
if (typeof window !== 'undefined') window.PREREQ_SIM_LABELS = PREREQ_SIM_LABELS;
