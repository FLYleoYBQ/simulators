/**
 * 小模拟器集合（前置知识用）
 *
 * 每个前置知识对应一个函数，函数名与 data.js 中 PREREQUISITE_DATA 的 sim 字段一致。
 * 函数接收 container DOM，往其 innerHTML 渲染交互式动画演示。
 *
 * 公开函数（37 个），函数名与 PREREQUISITE_DATA 的 sim 字段一一对应：
 *   JS 核心：jsArrow / jsAsync / jsPromise / jsDestructure / jsModule /
 *            jsArray / jsTemplate / jsOptional
 *   React 预备：preComponent / preProps / preState / preEffect /
 *               preEvent / preRender / preContext / preHookRules
 *   Web 基础：preHttp / preFetch / preCsrSsr / preCookie / preJson /
 *             preForm / preUrl
 *   服务端与数据：preNode / preFs / preDb / preEnv / preHash / preCache /
 *                 preClientServer
 *   工程与工具：preTs / preCli / preGit / preBuild / prePath / preSeo / preImage
 * 下划线前缀的方法为交互回调，不属于公开小模拟器清单。
 */

const MiniSimulators = {};

// 工具：标准容器（说明 + 舞台 + 结果 + 操作按钮）
function miniWrap(html, actions = '') {
    return `<div class="mini-sim">${html}${actions ? `<div class="mini-actions">${actions}</div>` : ''}</div>`;
}

// 工具：发一颗飞行球，用于表现数据在容器内流动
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

// 工具：设置指定元素的文本
function miniSet(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

// ==================== JavaScript 基础组 ====================

// 箭头函数：对比 function 与 () => {} 的 this 行为
MiniSimulators.jsArrow = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">箭头函数 <b>() =&gt; {}</b> 写法更短，且不绑定自己的 <b>this</b>，而是<b>继承</b>外层作用域的 this。</p>
        <div class="mini-stage" id="arrow-stage">
            <div style="display:flex;flex-direction:column;gap:8px;font-family:var(--mono);font-size:11px">
                <div id="arrow-fn" style="background:rgba(239,68,68,.12);border-left:3px solid var(--red);border-radius:0 6px 6px 0;padding:8px 10px;color:var(--text-dim)">
                    <div style="color:var(--red)">普通函数</div>btn.onclick = function(){ this = ? }
                </div>
                <div id="arrow-ar" style="background:rgba(34,197,94,.12);border-left:3px solid var(--green);border-radius:0 6px 6px 0;padding:8px 10px;color:var(--text-dim)">
                    <div style="color:var(--green)">箭头函数</div>btn.onclick = () =&gt; { this = ? }
                </div>
            </div>
        </div>
        <div class="mini-result" id="arrow-result">点「对比 this」看两种写法里 this 各指向谁</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._arrowCompare()">▶ 对比 this</button>
       <button class="btn-mini-action" onclick="MiniSimulators._arrowShort()">▶ 简写过程</button>`);
};
MiniSimulators._arrowCompare = function() {
    const fn = document.getElementById('arrow-fn');
    const ar = document.getElementById('arrow-ar');
    if (fn) { fn.classList.add('node-flash'); fn.innerHTML = '<div style="color:var(--red)">普通函数</div>this = button（自己重新绑定，常出错）'; }
    setTimeout(() => {
        if (ar) { ar.classList.add('node-flash'); ar.innerHTML = '<div style="color:var(--green)">箭头函数</div>this = 外层组件（继承定义处的 this）'; }
        miniSet('arrow-result', '关键差异：普通函数的 this 由调用方式决定；箭头函数没有自己的 this，沿用外层，React 回调里更安全。');
    }, 500);
};
MiniSimulators._arrowShort = function() {
    const steps = [
        'function add(a, b) { return a + b; }',
        '(a, b) => { return a + b; }',
        '(a, b) => a + b'
    ];
    const ar = document.getElementById('arrow-ar');
    steps.forEach((s, i) => setTimeout(() => {
        if (ar) { ar.classList.add('type-in'); ar.innerHTML = `<div style="color:var(--green)">第 ${i + 1} 步</div>${s}`; setTimeout(() => ar.classList.remove('type-in'), 300); }
        miniSet('arrow-result', i === steps.length - 1 ? '单表达式可省略 {} 和 return，得到最简箭头写法。' : '逐步简化：去掉 function 关键字 / 省略大括号与 return……');
    }, i * 700));
};

// async/await：模拟 await 等待 Promise 由 pending 变为 fulfilled
MiniSimulators.jsAsync = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>async/await</b> 让异步代码像同步一样顺序书写：await 处暂停，等 Promise <b>resolve</b> 后再继续。</p>
        <div class="mini-stage" id="async-stage">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
                <span style="font-size:11px;color:var(--text-dim)">Promise 状态：</span>
                <span id="async-status" style="font-family:var(--mono);font-size:12px;color:var(--yellow);background:rgba(234,179,8,.15);padding:3px 10px;border-radius:4px">pending</span>
            </div>
            <div id="async-lines" style="font-family:var(--mono);font-size:11px;display:flex;flex-direction:column;gap:4px"></div>
        </div>
        <div class="mini-result" id="async-result">点「执行 await」看时序：发起 → 暂停等待 → 拿到结果继续</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._asyncRun()">▶ 执行 await</button>`);
};
MiniSimulators._asyncRun = function() {
    miniSet('async-status', 'pending');
    const status = document.getElementById('async-status');
    if (status) { status.style.color = 'var(--yellow)'; status.style.background = 'rgba(234,179,8,.15)'; }
    const box = document.getElementById('async-lines');
    if (box) box.innerHTML = '';
    const lines = [
        { t: 'const data = await fetchUser()', c: 'var(--blue)', tip: '① 发起请求，函数在此暂停（不阻塞主线程）' },
        { t: '⏳ 等待 Promise……', c: 'var(--yellow)', tip: '② Promise 处于 pending，await 挂起后续代码' },
        { t: '✓ resolve({ name:"Leo" })', c: 'var(--green)', tip: '③ Promise fulfilled，await 拿到结果' },
        { t: 'console.log(data.name)', c: 'var(--text)', tip: '④ 恢复执行，得到 data = { name:"Leo" }' }
    ];
    lines.forEach((ln, i) => setTimeout(() => {
        if (box) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${ln.c};border-radius:0 4px 4px 0;padding:5px 8px;color:${ln.c}`;
            e.textContent = ln.t;
            box.appendChild(e);
        }
        if (i === 2 && status) { status.textContent = 'fulfilled'; status.style.color = 'var(--green)'; status.style.background = 'rgba(34,197,94,.15)'; status.classList.add('node-flash'); }
        miniSet('async-result', ln.tip);
    }, i * 800));
};

// 解构与展开：从对象/数组提取值到独立变量
MiniSimulators.jsDestructure = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>解构</b>按结构把值提取成变量：{a,b}=obj、[x,...rest]=arr；<b>展开</b> ...spread 把元素摊开。</p>
        <div class="mini-stage" id="de-stage">
            <div style="display:flex;flex-direction:column;gap:10px">
                <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim)">源：const user = { name:"Leo", age:25, city:"上海" }</div>
                <div id="de-vars" style="display:flex;gap:8px;flex-wrap:wrap"></div>
            </div>
        </div>
        <div class="mini-result" id="de-result">点「对象解构」或「数组解构」看值如何被提取</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._deObject()">▶ 对象解构</button>
       <button class="btn-mini-action" onclick="MiniSimulators._deArray()">▶ 数组解构 + rest</button>`);
};
MiniSimulators._deObject = function() {
    const box = document.getElementById('de-vars');
    if (box) box.innerHTML = '';
    miniSet('de-result', 'const { name, age } = user —— 按 key 名提取');
    const vars = [
        { k: 'name', v: '"Leo"', c: 'var(--blue)' },
        { k: 'age', v: '25', c: 'var(--green)' }
    ];
    vars.forEach((v, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'bounce-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border:1px solid ${v.c};border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:11px;color:${v.c}`;
        e.innerHTML = `${v.k} = <b>${v.v}</b>`;
        box.appendChild(e);
        miniBall(document.getElementById('de-stage'), { label: v.k[0], color: v.c, dur: '0.6s', top: '30%' });
        miniSet('de-result', `提取出变量 ${v.k} = ${v.v}（来自 user.${v.k}）`);
    }, i * 700));
};
MiniSimulators._deArray = function() {
    const box = document.getElementById('de-vars');
    if (box) box.innerHTML = '';
    miniSet('de-result', 'const [first, ...rest] = [10, 20, 30] —— 按位置提取，剩余收进 rest');
    const vars = [
        { k: 'first', v: '10', c: 'var(--purple)' },
        { k: 'rest', v: '[20, 30]', c: 'var(--pink)' }
    ];
    vars.forEach((v, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'bounce-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border:1px solid ${v.c};border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:11px;color:${v.c}`;
        e.innerHTML = `${v.k} = <b>${v.v}</b>`;
        box.appendChild(e);
        miniSet('de-result', i === 0 ? 'first 取到第 1 个元素 10' : 'rest 用 ... 收集剩下的元素 [20, 30]');
    }, i * 700));
};

// ES 模块：export 暴露 → import 引入的连线
MiniSimulators.jsModule = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>ES 模块</b>用 export 暴露成员，用 import 在别处引入，把代码拆成可复用的文件。</p>
        <div class="mini-stage" id="mod-stage">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;height:110px">
                <div style="flex:1;text-align:center">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">utils.js</div>
                    <div id="mod-export" style="background:rgba(34,197,94,.12);border:1px solid var(--green);border-radius:8px;padding:10px;font-family:var(--mono);font-size:10px;color:var(--green)">export function sum(){}</div>
                </div>
                <div id="mod-arrow" style="font-size:22px;color:var(--text-muted)">┄┄</div>
                <div style="flex:1;text-align:center">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">app.js</div>
                    <div id="mod-import" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">import { ? } from './utils'</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="mod-result">点「连接模块」看 export 的成员如何被 import 引入</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._modLink()">▶ 连接模块</button>`);
};
MiniSimulators._modLink = function() {
    const exp = document.getElementById('mod-export');
    if (exp) exp.classList.add('node-flash');
    miniSet('mod-result', '① utils.js 用 export 把 sum 标记为对外可见');
    setTimeout(() => {
        miniBall(document.getElementById('mod-stage'), { label: '⇢', color: 'var(--blue)', dur: '0.9s', top: '50%' });
        const ar = document.getElementById('mod-arrow');
        if (ar) { ar.textContent = '──▶'; ar.style.color = 'var(--blue)'; }
        miniSet('mod-result', '② sum 顺着模块依赖被传到 app.js');
    }, 700);
    setTimeout(() => {
        const imp = document.getElementById('mod-import');
        if (imp) { imp.style.color = 'var(--blue)'; imp.style.borderColor = 'var(--blue)'; imp.style.borderStyle = 'solid'; imp.textContent = "import { sum } from './utils'"; imp.classList.add('node-flash'); }
        miniSet('mod-result', '③ app.js 用 import { sum } 引入并调用，模块复用完成。');
    }, 1600);
};

// ==================== React 预备组 ====================

// 组件与 JSX：把 JSX 渲染成真实 DOM 元素
MiniSimulators.preComponent = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>组件</b>是返回 <b>JSX</b> 的函数。React 把 JSX 转成真实 DOM 节点显示到页面。</p>
        <div class="mini-stage" id="cmp-stage">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">组件返回的 JSX</div>
                    <div id="cmp-jsx" style="background:rgba(0,0,0,.4);border-radius:6px;padding:10px;font-family:var(--mono);font-size:11px;color:var(--yellow)">function Hello(){<br>&nbsp;&nbsp;return &lt;h2&gt;你好，世界&lt;/h2&gt;<br>}</div>
                </div>
                <div id="cmp-arrow" style="font-size:20px;color:var(--text-muted)">⇒</div>
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">渲染出的 DOM</div>
                    <div id="cmp-dom" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:10px;min-height:42px;color:var(--text-muted);font-size:11px">等待渲染……</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="cmp-result">点「渲染」把 JSX 转成页面上的真实元素</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._cmpRender()">▶ 渲染 JSX</button>`);
};
MiniSimulators._cmpRender = function() {
    const jsx = document.getElementById('cmp-jsx');
    if (jsx) jsx.classList.add('node-flash');
    miniSet('cmp-result', '① 调用组件函数 Hello()，得到一段 JSX 描述');
    setTimeout(() => {
        miniBall(document.getElementById('cmp-stage'), { label: 'JSX', color: 'var(--yellow)', dur: '0.9s', top: '50%' });
        const ar = document.getElementById('cmp-arrow');
        if (ar) { ar.textContent = '──▶'; ar.style.color = 'var(--blue)'; }
        miniSet('cmp-result', '② React 把 JSX 编译成 createElement 调用，构建虚拟节点');
    }, 600);
    setTimeout(() => {
        const dom = document.getElementById('cmp-dom');
        if (dom) { dom.innerHTML = '<h2 style="margin:0;color:var(--blue);font-size:16px">你好，世界</h2>'; dom.style.borderStyle = 'solid'; dom.style.borderColor = 'var(--blue)'; dom.classList.add('bounce-in'); }
        miniSet('cmp-result', '③ 虚拟节点挂载为真实 <h2> DOM，显示在页面上。');
    }, 1400);
};

// props：父组件把数据单向传给子组件
MiniSimulators.preProps = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>props</b> 是父组件传给子组件的数据，方向<b>单向</b>（父 → 子），子组件只读不可改。</p>
        <div class="mini-stage" id="props-stage">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;height:110px">
                <div style="flex:1;text-align:center">
                    <div id="props-parent" style="background:rgba(168,85,247,.12);border:1px solid var(--purple);border-radius:8px;padding:12px;font-family:var(--mono);font-size:11px;color:var(--purple)">
                        &lt;Parent&gt;<br><span id="props-val" style="color:var(--blue)">name="Leo"</span>
                    </div>
                </div>
                <div id="props-arrow" style="font-size:20px;color:var(--text-muted)">┄┄</div>
                <div style="flex:1;text-align:center">
                    <div id="props-child" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">
                        &lt;Child /&gt;<br><span id="props-recv">props.name = ?</span>
                    </div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="props-result">点「传递 prop」看 name 值如何从父流向子</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._propsFlow()">▶ 传递 prop</button>`);
};
MiniSimulators._propsFlow = function() {
    const parent = document.getElementById('props-parent');
    if (parent) parent.classList.add('node-flash');
    miniSet('props-result', '① 父组件 <Child name="Leo" /> 把 name 作为 prop 写在标签上');
    setTimeout(() => {
        miniBall(document.getElementById('props-stage'), { label: 'L', color: 'var(--blue)', dur: '1s', top: '50%' });
        const ar = document.getElementById('props-arrow');
        if (ar) { ar.textContent = '──▶'; ar.style.color = 'var(--blue)'; }
        miniSet('props-result', '② name 的值沿单向数据流传向子组件');
    }, 600);
    setTimeout(() => {
        const child = document.getElementById('props-child');
        const recv = document.getElementById('props-recv');
        if (recv) recv.textContent = 'props.name = "Leo"';
        if (child) { child.style.borderStyle = 'solid'; child.style.borderColor = 'var(--green)'; child.style.color = 'var(--green)'; child.classList.add('node-flash'); }
        miniSet('props-result', '③ 子组件通过 props.name 读到 "Leo"（只读，不能反向修改父）。');
    }, 1500);
};

// useState：setState → 值变化 → 触发重渲染（计数器）
MiniSimulators.preState = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>useState</b> 提供组件内可变状态，调用 <b>setState</b> 改值会自动触发组件<b>重渲染</b>。</p>
        <div class="mini-stage" id="state-stage">
            <div style="text-align:center">
                <div style="font-size:11px;color:var(--text-dim)">const [count, setCount] = useState(0)</div>
                <div id="state-count" style="font-size:40px;font-family:var(--mono);color:var(--blue);margin:8px 0">0</div>
                <div style="font-size:11px;color:var(--text-dim)">重渲染次数：<span id="state-renders" style="color:var(--purple)">1</span></div>
            </div>
        </div>
        <div class="mini-result" id="state-result">点「setCount(+1)」看状态变化如何驱动重渲染</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._stateInc()">▶ setCount(count + 1)</button>
       <button class="btn-mini-action" onclick="MiniSimulators._stateReset()">▶ 重置</button>`);
};
MiniSimulators._stateCount = 0;
MiniSimulators._stateRenders = 1;
MiniSimulators._stateInc = function() {
    MiniSimulators._stateCount += 1;
    MiniSimulators._stateRenders += 1;
    miniSet('state-result', '① setCount 把 count 改为新值（不直接改变量，而是请求更新）');
    setTimeout(() => {
        miniSet('state-count', String(MiniSimulators._stateCount));
        const c = document.getElementById('state-count');
        if (c) c.classList.add('node-flash');
        setTimeout(() => { if (c) c.classList.remove('node-flash'); }, 600);
        miniSet('state-renders', String(MiniSimulators._stateRenders));
        const r = document.getElementById('state-renders');
        if (r) r.classList.add('type-in');
        miniSet('state-result', `② 状态变了 → React 重新执行组件函数 → 第 ${MiniSimulators._stateRenders} 次渲染，界面显示 ${MiniSimulators._stateCount}。`);
    }, 350);
};
MiniSimulators._stateReset = function() {
    MiniSimulators._stateCount = 0;
    MiniSimulators._stateRenders = 1;
    miniSet('state-count', '0');
    miniSet('state-renders', '1');
    miniSet('state-result', '已重置：count = 0，渲染次数回到 1。');
};

// useEffect：组件挂载后触发副作用（如数据获取）
MiniSimulators.preEffect = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>useEffect</b> 在组件<b>渲染完成后</b>执行副作用（数据获取、订阅等），不阻塞首屏渲染。</p>
        <div class="mini-stage" id="eff-stage">
            <div id="eff-steps" style="display:flex;flex-direction:column;gap:6px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="eff-result">点「挂载组件」看渲染 → effect → 数据回填的顺序</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._effMount()">▶ 挂载组件</button>`);
};
MiniSimulators._effMount = function() {
    const box = document.getElementById('eff-steps');
    if (box) box.innerHTML = '';
    const steps = [
        { t: '① 组件首次渲染（显示 loading…）', c: 'var(--blue)' },
        { t: '② 渲染完成 → 触发 useEffect(() => {}, [])', c: 'var(--purple)' },
        { t: '③ effect 内发起 fetch 数据', c: 'var(--yellow)' },
        { t: '④ 数据返回 → setState → 重渲染显示内容', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        if (box) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${s.c};border-radius:0 4px 4px 0;padding:6px 9px;color:${s.c}`;
            e.textContent = s.t;
            box.appendChild(e);
        }
        if (i === 1) miniBall(document.getElementById('eff-stage'), { label: 'fx', color: 'var(--purple)', dur: '0.7s', top: '40%' });
        miniSet('eff-result', s.t.replace(/^[①②③④]\s*/, '') + '。');
    }, i * 800));
};

// ==================== Web 与工具组 ====================

// HTTP 请求-响应模型：发请求 → 收响应（含 method/status）
MiniSimulators.preHttp = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>HTTP</b> 是请求-响应模型：客户端带 <b>method</b> 发请求，服务器回带 <b>status</b> 的响应。</p>
        <div class="mini-stage" id="http-stage">
            <div style="display:flex;justify-content:space-between;align-items:center;height:90px">
                <div style="text-align:center">
                    <div style="font-size:24px">💻</div>
                    <div style="font-size:11px;color:var(--text-dim)">客户端</div>
                </div>
                <div style="flex:1;position:relative;height:60px" id="http-wire">
                    <div id="http-req" style="position:absolute;top:8px;left:0;font-family:var(--mono);font-size:10px;color:var(--blue);opacity:.4">GET /api/users</div>
                    <div id="http-res" style="position:absolute;bottom:8px;right:0;font-family:var(--mono);font-size:10px;color:var(--green);opacity:.4">200 OK</div>
                </div>
                <div style="text-align:center">
                    <div style="font-size:24px">🖥️</div>
                    <div style="font-size:11px;color:var(--text-dim)">服务器</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="http-result">点「GET」或「POST」看一轮请求-响应往返</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._httpSend('GET')">▶ GET 请求</button>
       <button class="btn-mini-action" onclick="MiniSimulators._httpSend('POST')">▶ POST 请求</button>`);
};
MiniSimulators._httpSend = function(method) {
    const req = document.getElementById('http-req');
    const res = document.getElementById('http-res');
    const path = method === 'GET' ? 'GET /api/users' : 'POST /api/users';
    const status = method === 'GET' ? '200 OK' : '201 Created';
    if (req) { req.textContent = path; req.style.opacity = '1'; req.classList.add('type-in'); }
    if (res) res.style.opacity = '.3';
    miniSet('http-result', `① 客户端发起 ${path}（method=${method}），请求飞向服务器`);
    miniBall(document.getElementById('http-wire'), { label: '▶', color: 'var(--blue)', dur: '1s', top: '14px' });
    setTimeout(() => {
        if (res) { res.textContent = status; res.style.opacity = '1'; res.classList.add('type-in'); }
        miniBall(document.getElementById('http-wire'), { label: '◀', color: 'var(--green)', dur: '1s', top: '46px' });
        miniSet('http-result', `② 服务器处理后返回响应 status=${status}，一轮请求-响应完成。`);
    }, 1100);
};

// CSR vs SSR：对比客户端渲染（空壳后填充）与服务端渲染（直接带内容）
MiniSimulators.preCsrSsr = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>CSR</b>：先收到空壳 HTML，再由 JS 拉数据填充；<b>SSR</b>：服务器直接吐出带内容的 HTML。</p>
        <div class="mini-stage" id="cs-stage">
            <div style="display:flex;gap:10px">
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--pink);text-align:center;margin-bottom:4px">CSR 客户端渲染</div>
                    <div id="cs-csr" style="background:rgba(0,0,0,.3);border:1px solid var(--pink);border-radius:6px;padding:8px;min-height:70px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">等待……</div>
                </div>
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--green);text-align:center;margin-bottom:4px">SSR 服务端渲染</div>
                    <div id="cs-ssr" style="background:rgba(0,0,0,.3);border:1px solid var(--green);border-radius:6px;padding:8px;min-height:70px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">等待……</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="cs-result">点「对比加载」看两条线首屏内容到达的时机差异</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._csRun()">▶ 对比加载</button>`);
};
MiniSimulators._csRun = function() {
    const csr = document.getElementById('cs-csr');
    const ssr = document.getElementById('cs-ssr');
    if (csr) csr.innerHTML = '<span style="color:var(--text-muted)">等待……</span>';
    if (ssr) ssr.innerHTML = '<span style="color:var(--text-muted)">等待……</span>';
    const csrSteps = [
        '① 收到空壳 <div id="root"></div>',
        '② 下载并执行 JS bundle',
        '③ JS 发请求拉数据',
        '④ 填充内容（首屏较慢）'
    ];
    const ssrSteps = [
        '① 服务器先渲染好页面',
        '② 直接返回带内容的 HTML',
        '③ 首屏立即可见（更快）',
        '④ 再 hydrate 绑定交互'
    ];
    csrSteps.forEach((s, i) => setTimeout(() => {
        if (csr) { csr.innerHTML = `<span style="color:var(--pink)" class="data-in">${s}</span>`; }
        miniSet('cs-result', `CSR：${s.replace(/^[①②③④]\s*/, '')}`);
    }, i * 900));
    ssrSteps.forEach((s, i) => setTimeout(() => {
        if (ssr) { ssr.innerHTML = `<span style="color:var(--green)" class="data-in">${s}</span>`; }
        if (i === 2) miniSet('cs-result', 'SSR 第 3 步首屏已可见，而此时 CSR 还在下载 JS —— 这就是 SSR 首屏更快的原因。');
    }, i * 600));
};

// Node 与 npm：演示 npm install 拉包 / node 运行 JS
MiniSimulators.preNode = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>Node.js</b> 让 JS 跑在服务端；<b>npm</b> 是包管理器，install 拉取依赖到 node_modules。</p>
        <div class="mini-stage" id="node-stage">
            <div id="node-term" style="background:#050709;border-radius:6px;padding:10px;font-family:var(--mono);font-size:11px;min-height:80px;color:var(--green)">$ <span id="node-cursor" style="color:var(--text-muted)">_</span></div>
        </div>
        <div class="mini-result" id="node-result">点「npm install」拉包，或「node 运行」执行脚本</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._nodeInstall()">▶ npm install</button>
       <button class="btn-mini-action" onclick="MiniSimulators._nodeRun()">▶ node app.js</button>`);
};
MiniSimulators._nodeInstall = function() {
    const term = document.getElementById('node-term');
    if (term) term.innerHTML = '$ npm install react';
    const lines = [
        '$ npm install react',
        '⠋ 解析依赖树……',
        '⬇ 从 registry 下载 react 包',
        '📁 写入 node_modules/',
        '✓ added 1 package in 1.2s'
    ];
    lines.forEach((ln, i) => setTimeout(() => {
        if (term) {
            const color = ln.startsWith('✓') ? 'var(--green)' : ln.startsWith('$') ? 'var(--blue)' : 'var(--text-dim)';
            term.innerHTML += `<div class="data-in" style="color:${color}">${ln}</div>`;
        }
        if (i === 2) miniBall(document.getElementById('node-stage'), { label: '⬇', color: 'var(--blue)', dur: '0.8s', top: '40%' });
        miniSet('node-result', i === lines.length - 1 ? 'npm 把 react 及其依赖装进 node_modules，项目即可 import 使用。' : `npm install：${ln.replace(/^[$⠋⬇📁✓]\s*/, '')}`);
    }, i * 700));
};
MiniSimulators._nodeRun = function() {
    const term = document.getElementById('node-term');
    if (term) term.innerHTML = '$ node app.js';
    const lines = [
        '$ node app.js',
        '⚙ Node 启动 V8 引擎解析 JS',
        '▶ 执行 console.log("Hello Node")',
        'Hello Node',
        '✓ 进程退出 code 0'
    ];
    lines.forEach((ln, i) => setTimeout(() => {
        if (term) {
            const color = ln === 'Hello Node' ? 'var(--yellow)' : ln.startsWith('✓') ? 'var(--green)' : ln.startsWith('$') ? 'var(--blue)' : 'var(--text-dim)';
            term.innerHTML += `<div class="data-in" style="color:${color}">${ln}</div>`;
        }
        miniSet('node-result', i === lines.length - 1 ? 'node 用 V8 引擎在服务端直接运行 JS 文件，无需浏览器。' : `node 运行：${ln.replace(/^[$⚙▶✓]\s*/, '')}`);
    }, i * 700));
};

// ==================== JavaScript 核心组（新增） ====================

// Promise 三态：pending → fulfilled / rejected
MiniSimulators.jsPromise = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>Promise</b> 表示一个未来的结果，状态从 <b>pending</b> 出发，最终只会变成 <b>fulfilled</b> 或 <b>rejected</b> 之一，且不可逆。</p>
        <div class="mini-stage" id="prom-stage">
            <div style="display:flex;justify-content:space-around;align-items:center;height:90px">
                <div id="prom-pending" style="text-align:center;background:rgba(234,179,8,.15);border:1px solid var(--yellow);border-radius:8px;padding:10px 14px;font-family:var(--mono);font-size:11px;color:var(--yellow)">⏳ pending<br><span style="font-size:9px;color:var(--text-muted)">等待中</span></div>
                <div id="prom-arrow" style="font-size:20px;color:var(--text-muted)">┄┄</div>
                <div style="display:flex;flex-direction:column;gap:6px">
                    <div id="prom-ok" style="text-align:center;background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:6px 12px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">✓ fulfilled</div>
                    <div id="prom-err" style="text-align:center;background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:6px 12px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">✗ rejected</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="prom-result">点「resolve」或「reject」看 pending 落定到哪个终态</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._promSettle('ok')">▶ resolve 成功</button>
       <button class="btn-mini-action" onclick="MiniSimulators._promSettle('err')">▶ reject 失败</button>
       <button class="btn-mini-action" onclick="MiniSimulators._promReset()">▶ 重置</button>`);
};
MiniSimulators._promReset = function() {
    const pend = document.getElementById('prom-pending');
    const ok = document.getElementById('prom-ok');
    const err = document.getElementById('prom-err');
    const ar = document.getElementById('prom-arrow');
    if (pend) { pend.style.opacity = '1'; }
    if (ar) { ar.textContent = '┄┄'; ar.style.color = 'var(--text-muted)'; }
    [ok, err].forEach(e => { if (e) { e.style.borderStyle = 'dashed'; e.style.color = 'var(--text-muted)'; e.style.background = 'rgba(0,0,0,.3)'; } });
    miniSet('prom-result', '已重置：Promise 回到 pending 等待态。');
};
MiniSimulators._promSettle = function(type) {
    const pend = document.getElementById('prom-pending');
    const ar = document.getElementById('prom-arrow');
    const target = document.getElementById(type === 'ok' ? 'prom-ok' : 'prom-err');
    const color = type === 'ok' ? 'var(--green)' : 'var(--red)';
    miniSet('prom-result', '① Promise 仍是 pending，异步任务正在进行……');
    if (ar) { ar.textContent = '──▶'; ar.style.color = color; }
    miniBall(document.getElementById('prom-stage'), { label: type === 'ok' ? '✓' : '✗', color: color, dur: '0.9s', top: '45%' });
    setTimeout(() => {
        if (pend) pend.style.opacity = '.35';
        if (target) { target.style.borderStyle = 'solid'; target.style.borderColor = color; target.style.color = color; target.style.background = type === 'ok' ? 'rgba(34,197,94,.15)' : 'rgba(239,68,68,.15)'; target.classList.add('node-flash'); }
        miniSet('prom-result', type === 'ok'
            ? '② resolve(value) 触发：状态变为 fulfilled，.then 拿到结果，状态从此锁定不再改变。'
            : '② reject(error) 触发：状态变为 rejected，.catch 捕获错误，状态从此锁定不再改变。');
    }, 900);
};

// 数组方法：map / filter / reduce 对 [1,2,3,4] 的链式变换
MiniSimulators.jsArray = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>map</b> 一对一变换、<b>filter</b> 按条件筛选、<b>reduce</b> 聚合成单值。它们都不改原数组，返回新结果。</p>
        <div class="mini-stage" id="arr-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);margin-bottom:6px">源数组：[1, 2, 3, 4]</div>
            <div id="arr-row" style="display:flex;gap:8px;align-items:center;min-height:42px;flex-wrap:wrap"></div>
        </div>
        <div class="mini-result" id="arr-result">点三种方法看 [1,2,3,4] 如何被变换</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._arrMap()">▶ map(x=&gt;x*2)</button>
       <button class="btn-mini-action" onclick="MiniSimulators._arrFilter()">▶ filter(x=&gt;x%2===0)</button>
       <button class="btn-mini-action" onclick="MiniSimulators._arrReduce()">▶ reduce((a,b)=&gt;a+b)</button>`);
};
MiniSimulators._arrChip = function(box, val, color) {
    const e = document.createElement('div');
    e.className = 'bounce-in';
    e.style.cssText = `background:rgba(0,0,0,.3);border:1px solid ${color};border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:12px;color:${color}`;
    e.textContent = val;
    box.appendChild(e);
};
MiniSimulators._arrMap = function() {
    const box = document.getElementById('arr-row');
    if (!box) return;
    box.innerHTML = '';
    miniSet('arr-result', 'map：把每个元素 x 映射为 x*2，长度不变，得到 [2,4,6,8]');
    [2, 4, 6, 8].forEach((v, i) => setTimeout(() => MiniSimulators._arrChip(box, String(v), 'var(--blue)'), i * 300));
};
MiniSimulators._arrFilter = function() {
    const box = document.getElementById('arr-row');
    if (!box) return;
    box.innerHTML = '';
    miniSet('arr-result', 'filter：只保留满足 x%2===0 的元素，得到 [2,4]');
    [2, 4].forEach((v, i) => setTimeout(() => MiniSimulators._arrChip(box, String(v), 'var(--green)'), i * 350));
};
MiniSimulators._arrReduce = function() {
    const box = document.getElementById('arr-row');
    if (!box) return;
    box.innerHTML = '';
    const steps = ['1', '1+2=3', '3+3=6', '6+4=10'];
    steps.forEach((s, i) => setTimeout(() => {
        box.innerHTML = '';
        MiniSimulators._arrChip(box, s, 'var(--purple)');
        miniSet('arr-result', i === steps.length - 1 ? 'reduce：累加器从 0 逐个吃掉元素，最终聚合成单值 10。' : `reduce 累加进行中：${s}`);
    }, i * 600));
};

// 模板字符串：用 ${} 把变量/表达式内插进字符串
MiniSimulators.jsTemplate = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>模板字符串</b>用反引号包裹，<b>\${expr}</b> 处会把表达式求值后内插进字符串，支持换行与拼接。</p>
        <div class="mini-stage" id="tmpl-stage">
            <div style="font-family:var(--mono);font-size:12px;line-height:1.9">
                <div style="color:var(--text-dim)">const name = <span style="color:var(--blue)">"Leo"</span>, n = <span style="color:var(--green)">3</span></div>
                <div id="tmpl-src" style="color:var(--yellow)">\`你好 \${name}，你有 \${n*2} 条消息\`</div>
                <div style="color:var(--text-dim);margin-top:8px">↓ 求值内插</div>
                <div id="tmpl-out" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:8px 10px;min-height:30px;color:var(--text-muted)">点下方按钮查看结果</div>
            </div>
        </div>
        <div class="mini-result" id="tmpl-result">点「内插求值」看 \${} 占位被替换成实际值</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._tmplRun()">▶ 内插求值</button>`);
};
MiniSimulators._tmplRun = function() {
    const src = document.getElementById('tmpl-src');
    if (src) src.classList.add('node-flash');
    miniSet('tmpl-result', '① 引擎找到字符串里的两个 ${} 占位');
    setTimeout(() => {
        miniBall(document.getElementById('tmpl-stage'), { label: '$', color: 'var(--yellow)', dur: '0.8s', top: '35%' });
        miniSet('tmpl-result', '② 分别求值：${name} → "Leo"，${n*2} → 6');
    }, 600);
    setTimeout(() => {
        const out = document.getElementById('tmpl-out');
        if (out) { out.innerHTML = '<span style="color:var(--green)">你好 Leo，你有 6 条消息</span>'; out.style.borderStyle = 'solid'; out.style.borderColor = 'var(--green)'; out.classList.add('bounce-in'); }
        miniSet('tmpl-result', '③ 占位被替换为实际值，拼成最终字符串「你好 Leo，你有 6 条消息」。');
    }, 1300);
};

// 可选链 ?. 与空值合并 ??：安全取值与默认值
MiniSimulators.jsOptional = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>?.</b> 在中途为 null/undefined 时短路返回 undefined（不报错）；<b>??</b> 仅当左侧为 null/undefined 时取右侧默认值。</p>
        <div class="mini-stage" id="opt-stage">
            <div style="font-family:var(--mono);font-size:11px;line-height:1.9">
                <div style="color:var(--text-dim)">const user = { profile: null }</div>
                <div id="opt-expr" style="color:var(--blue)">user?.profile?.city ?? "未知"</div>
                <div id="opt-trace" style="margin-top:6px;display:flex;flex-direction:column;gap:4px"></div>
            </div>
        </div>
        <div class="mini-result" id="opt-result">点「安全取值」看 ?. 如何短路、?? 如何兜底</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._optRun()">▶ 安全取值</button>`);
};
MiniSimulators._optRun = function() {
    const box = document.getElementById('opt-trace');
    if (box) box.innerHTML = '';
    const steps = [
        { t: 'user?.  → user 存在，继续', c: 'var(--green)' },
        { t: 'profile?.  → profile 为 null，?. 短路', c: 'var(--yellow)' },
        { t: '整条 ?. 结果 = undefined（未抛错）', c: 'var(--blue)' },
        { t: 'undefined ?? "未知"  → 取默认值 "未知"', c: 'var(--purple)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        if (box) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${s.c};border-radius:0 4px 4px 0;padding:5px 8px;color:${s.c}`;
            e.textContent = s.t;
            box.appendChild(e);
        }
        miniSet('opt-result', i === steps.length - 1 ? '最终结果 "未知"：?. 让中途为空时安全短路，?? 再补上默认值，避免崩溃。' : s.t);
    }, i * 800));
};

// ==================== React 预备组（新增） ====================

// 事件处理：onClick 绑定函数引用，点击触发回调
MiniSimulators.preEvent = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>事件处理</b>：给元素的 <b>onClick</b> 传一个函数引用（不是调用），用户交互时 React 调用它来响应。</p>
        <div class="mini-stage" id="evt-stage">
            <div style="text-align:center">
                <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);margin-bottom:10px">&lt;button onClick={handleClick}&gt;点我&lt;/button&gt;</div>
                <button id="evt-btn" onclick="MiniSimulators._evtClick()" style="background:rgba(0,229,255,.15);border:1px solid var(--blue);color:var(--blue);border-radius:8px;padding:10px 20px;font-size:13px;cursor:pointer">🖱️ 点我</button>
                <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);margin-top:10px">已触发 handleClick：<span id="evt-count" style="color:var(--green)">0</span> 次</div>
            </div>
        </div>
        <div class="mini-result" id="evt-result">点上方按钮触发事件回调，看计数变化</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._evtClick()">▶ 模拟点击</button>
       <button class="btn-mini-action" onclick="MiniSimulators._evtReset()">▶ 重置</button>`);
};
MiniSimulators._evtCount = 0;
MiniSimulators._evtClick = function() {
    MiniSimulators._evtCount += 1;
    const btn = document.getElementById('evt-btn');
    if (btn) { btn.classList.add('node-flash'); setTimeout(() => btn.classList.remove('node-flash'), 600); }
    miniBall(document.getElementById('evt-stage'), { label: '⚡', color: 'var(--yellow)', dur: '0.7s', top: '50%' });
    miniSet('evt-count', String(MiniSimulators._evtCount));
    miniSet('evt-result', `① 点击事件冒泡到 React → ② React 调用绑定的 handleClick → ③ 计数变为 ${MiniSimulators._evtCount}。`);
};
MiniSimulators._evtReset = function() {
    MiniSimulators._evtCount = 0;
    miniSet('evt-count', '0');
    miniSet('evt-result', '已重置：计数归 0，等待下一次点击。');
};

// 条件渲染（&&）与列表渲染（map + key）
MiniSimulators.preRender = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>条件渲染</b>用 <b>{cond &amp;&amp; <i>JSX</i>}</b> 决定显隐；<b>列表渲染</b>用 <b>arr.map()</b> 批量生成元素，并为每项加唯一 <b>key</b>。</p>
        <div class="mini-stage" id="ren-stage">
            <div style="display:flex;gap:10px">
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--purple);text-align:center;margin-bottom:4px">条件 &amp;&amp;</div>
                    <div id="ren-cond" style="background:rgba(0,0,0,.3);border:1px solid var(--purple);border-radius:6px;padding:8px;min-height:50px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">isLogin = false</div>
                </div>
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--blue);text-align:center;margin-bottom:4px">列表 map</div>
                    <div id="ren-list" style="background:rgba(0,0,0,.3);border:1px solid var(--blue);border-radius:6px;padding:8px;min-height:50px;display:flex;flex-direction:column;gap:4px"></div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="ren-result">点「切换条件」看显隐，点「渲染列表」看 map+key</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._renToggle()">▶ 切换 isLogin</button>
       <button class="btn-mini-action" onclick="MiniSimulators._renList()">▶ 渲染列表</button>`);
};
MiniSimulators._renLogin = false;
MiniSimulators._renToggle = function() {
    MiniSimulators._renLogin = !MiniSimulators._renLogin;
    const box = document.getElementById('ren-cond');
    if (box) {
        box.classList.add('node-flash');
        setTimeout(() => box.classList.remove('node-flash'), 600);
        if (MiniSimulators._renLogin) {
            box.innerHTML = 'isLogin = true<br><span style="color:var(--green)" class="bounce-in">✓ 显示「欢迎回来」</span>';
        } else {
            box.innerHTML = 'isLogin = false<br><span style="color:var(--text-muted)">{false &amp;&amp; ...} → 什么都不渲染</span>';
        }
    }
    miniSet('ren-result', MiniSimulators._renLogin
        ? '条件为 true：{isLogin && <Welcome/>} 渲染出欢迎语。'
        : '条件为 false：&& 左侧为假，整个表达式短路，不渲染任何内容。');
};
MiniSimulators._renList = function() {
    const box = document.getElementById('ren-list');
    if (!box) return;
    box.innerHTML = '';
    miniSet('ren-result', 'items.map(item => <li key={item.id}>…</li>)：逐项生成元素');
    const items = [{ id: 1, t: '🍎 苹果' }, { id: 2, t: '🍌 香蕉' }, { id: 3, t: '🍇 葡萄' }];
    items.forEach((it, i) => setTimeout(() => {
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'background:rgba(0,229,255,.1);border-radius:4px;padding:4px 8px;font-family:var(--mono);font-size:10px;color:var(--blue)';
        e.innerHTML = `<span style="color:var(--text-muted)">key=${it.id}</span> ${it.t}`;
        box.appendChild(e);
        miniSet('ren-result', i === items.length - 1 ? '每项都带唯一 key，React 据此高效定位增删改，避免重排错乱。' : `渲染第 ${i + 1} 项（key=${it.id}）`);
    }, i * 500));
};

// Context：跨层级供给状态，中间层无需透传
MiniSimulators.preContext = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>Context</b> 在顶层 <b>Provider</b> 提供值，深层组件用 <b>useContext</b> 直接取用，<b>跳过</b>中间层逐级透传 props。</p>
        <div class="mini-stage" id="ctx-stage">
            <div style="display:flex;flex-direction:column;align-items:center;gap:4px">
                <div id="ctx-provider" style="background:rgba(168,85,247,.15);border:1px solid var(--purple);border-radius:6px;padding:6px 14px;font-family:var(--mono);font-size:10px;color:var(--purple)">Provider value="🌙 dark"</div>
                <div style="color:var(--text-muted)">│</div>
                <div id="ctx-mid" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:6px 14px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">中间层（无需接收/转发）</div>
                <div style="color:var(--text-muted)">│</div>
                <div id="ctx-consumer" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:6px 14px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">深层组件 useContext = ?</div>
            </div>
        </div>
        <div class="mini-result" id="ctx-result">点「供给」看值如何越过中间层直达深层组件</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._ctxRun()">▶ 供给 Context</button>`);
};
MiniSimulators._ctxRun = function() {
    const prov = document.getElementById('ctx-provider');
    const mid = document.getElementById('ctx-mid');
    const cons = document.getElementById('ctx-consumer');
    if (prov) prov.classList.add('node-flash');
    miniSet('ctx-result', '① 顶层 Provider 提供 value="🌙 dark"');
    setTimeout(() => {
        if (mid) mid.style.opacity = '.4';
        miniBall(document.getElementById('ctx-stage'), { label: '⤓', color: 'var(--purple)', dur: '1.1s', top: '50%' });
        miniSet('ctx-result', '② 值不经过中间层 props，直接沿 Context 通道下行（中间层被跳过）');
    }, 700);
    setTimeout(() => {
        if (cons) { cons.style.borderStyle = 'solid'; cons.style.borderColor = 'var(--green)'; cons.style.color = 'var(--green)'; cons.textContent = '深层组件 useContext = "🌙 dark"'; cons.classList.add('bounce-in'); }
        miniSet('ctx-result', '③ 深层组件 useContext 直接拿到 "🌙 dark"，省去逐层透传 props 的麻烦。');
    }, 1700);
};

// Hooks 规则：只能在组件顶层调用，演示放进条件里的错误
MiniSimulators.preHookRules = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>Hooks 规则</b>：只能在组件函数<b>顶层</b>调用，不能放进 if / 循环里。否则每次渲染的调用顺序会错乱，React 报错。</p>
        <div class="mini-stage" id="hr-stage">
            <div style="display:flex;flex-direction:column;gap:8px;font-family:var(--mono);font-size:10px">
                <div id="hr-good" style="background:rgba(34,197,94,.1);border-left:3px solid var(--green);border-radius:0 6px 6px 0;padding:8px;color:var(--text-dim)">
                    <div style="color:var(--green)">✓ 正确：顶层调用</div>const [n, setN] = useState(0)
                </div>
                <div id="hr-bad" style="background:rgba(239,68,68,.1);border-left:3px solid var(--red);border-radius:0 6px 6px 0;padding:8px;color:var(--text-dim)">
                    <div style="color:var(--red)">✗ 错误：放进条件里</div>if (cond) { const [n] = useState(0) }
                </div>
            </div>
        </div>
        <div class="mini-result" id="hr-result">点「检验」看两种写法的渲染结果</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._hrCheck('good')">▶ 检验正确写法</button>
       <button class="btn-mini-action" onclick="MiniSimulators._hrCheck('bad')">▶ 检验错误写法</button>`);
};
MiniSimulators._hrCheck = function(type) {
    const good = document.getElementById('hr-good');
    const bad = document.getElementById('hr-bad');
    if (type === 'good') {
        if (good) { good.classList.add('node-flash'); setTimeout(() => good.classList.remove('node-flash'), 600); }
        miniBall(document.getElementById('hr-stage'), { label: '✓', color: 'var(--green)', dur: '0.8s', top: '30%' });
        miniSet('hr-result', '顶层调用：每次渲染 Hooks 调用顺序一致，React 能稳定对应每个状态，运行正常。');
    } else {
        if (bad) { bad.classList.add('node-flash'); setTimeout(() => bad.classList.remove('node-flash'), 600); if (bad.style) bad.style.background = 'rgba(239,68,68,.25)'; }
        miniBall(document.getElementById('hr-stage'), { label: '✗', color: 'var(--red)', dur: '0.8s', top: '70%' });
        miniSet('hr-result', '⚠ 报错：React Hook "useState" is called conditionally —— 条件分支让调用顺序时有时无，违反 Hooks 规则。');
    }
};

// ==================== Web 基础组（新增） ====================

// fetch API：fetch → Response → .json() 链式
MiniSimulators.preFetch = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>fetch(url)</b> 返回 Promise&lt;Response&gt;；先拿到 <b>Response</b>（含状态/头），再调 <b>.json()</b>（也是 Promise）解析出数据。</p>
        <div class="mini-stage" id="fet-stage">
            <div id="fet-steps" style="display:flex;flex-direction:column;gap:6px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="fet-result">点「发起 fetch」看 fetch → Response → json 的链式过程</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._fetRun()">▶ 发起 fetch</button>`);
};
MiniSimulators._fetRun = function() {
    const box = document.getElementById('fet-steps');
    if (box) box.innerHTML = '';
    const steps = [
        { t: 'const res = await fetch("/api/user")', c: 'var(--blue)', tip: '① 发起请求，返回一个 Promise<Response>' },
        { t: '← Response { status: 200, ok: true }', c: 'var(--green)', tip: '② Promise resolve，拿到 Response 对象（此时还没有 body 数据）' },
        { t: 'const data = await res.json()', c: 'var(--yellow)', tip: '③ 调 .json() 读取并解析响应体，它本身也返回 Promise' },
        { t: '→ { name: "Leo", age: 25 }', c: 'var(--purple)', tip: '④ 解析完成，得到可用的 JS 对象 data' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        if (box) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${s.c};border-radius:0 4px 4px 0;padding:6px 9px;color:${s.c}`;
            e.textContent = s.t;
            box.appendChild(e);
        }
        if (i === 0 || i === 2) miniBall(document.getElementById('fet-stage'), { label: '⇢', color: s.c, dur: '0.7s', top: '40%' });
        miniSet('fet-result', s.tip);
    }, i * 850));
};

// Cookie 与会话：登录 Set-Cookie，后续请求自动携带
MiniSimulators.preCookie = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>Cookie</b>：登录成功时服务器用 <b>Set-Cookie</b> 下发会话标识，浏览器存好，之后<b>每次请求自动携带</b>，服务器据此识别登录态。</p>
        <div class="mini-stage" id="ck-stage">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                <div style="text-align:center"><div style="font-size:22px">🌐</div><div style="font-size:10px;color:var(--text-dim)">浏览器</div><div id="ck-jar" style="margin-top:4px;font-family:var(--mono);font-size:9px;color:var(--text-muted);min-height:14px">cookie：空</div></div>
                <div style="flex:1;text-align:center" id="ck-wire"><div id="ck-msg" style="font-family:var(--mono);font-size:9px;color:var(--text-muted);min-height:14px">———</div></div>
                <div style="text-align:center"><div style="font-size:22px">🖥️</div><div style="font-size:10px;color:var(--text-dim)">服务器</div></div>
            </div>
        </div>
        <div class="mini-result" id="ck-result">先「登录」拿 Cookie，再「访问个人页」看自动携带</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._ckLogin()">▶ 登录</button>
       <button class="btn-mini-action" onclick="MiniSimulators._ckVisit()">▶ 访问个人页</button>`);
};
MiniSimulators._ckHasSession = false;
MiniSimulators._ckLogin = function() {
    miniSet('ck-msg', 'POST /login ▶');
    miniBall(document.getElementById('ck-wire'), { label: '▶', color: 'var(--blue)', dur: '0.8s', top: '50%' });
    miniSet('ck-result', '① 提交账号密码 POST /login');
    setTimeout(() => {
        miniSet('ck-msg', '◀ Set-Cookie: sid=abc123');
        miniBall(document.getElementById('ck-wire'), { label: '🍪', color: 'var(--green)', dur: '0.8s', top: '50%' });
        miniSet('ck-result', '② 验证通过，服务器响应头带 Set-Cookie: sid=abc123');
    }, 900);
    setTimeout(() => {
        MiniSimulators._ckHasSession = true;
        const jar = document.getElementById('ck-jar');
        if (jar) { jar.textContent = 'cookie：sid=abc123'; jar.style.color = 'var(--green)'; jar.classList.add('node-flash'); }
        miniSet('ck-result', '③ 浏览器把 sid=abc123 存进 cookie 罐，会话建立。');
    }, 1800);
};
MiniSimulators._ckVisit = function() {
    if (!MiniSimulators._ckHasSession) {
        miniSet('ck-msg', 'GET /profile ▶（无 cookie）');
        miniSet('ck-result', '⚠ 尚未登录：请求没带 cookie，服务器返回 401，请先点「登录」。');
        miniBall(document.getElementById('ck-wire'), { label: '✗', color: 'var(--red)', dur: '0.8s', top: '50%' });
        return;
    }
    miniSet('ck-msg', 'GET /profile  Cookie: sid=abc123 ▶');
    miniBall(document.getElementById('ck-wire'), { label: '🍪', color: 'var(--blue)', dur: '0.8s', top: '50%' });
    miniSet('ck-result', '① 访问 /profile，浏览器自动在请求头附上 Cookie: sid=abc123');
    setTimeout(() => {
        miniSet('ck-msg', '◀ 200 你好，Leo');
        miniBall(document.getElementById('ck-wire'), { label: '◀', color: 'var(--green)', dur: '0.8s', top: '50%' });
        miniSet('ck-result', '② 服务器凭 sid 认出是已登录的 Leo，返回个人数据（无需重新登录）。');
    }, 900);
};

// JSON：对象 ↔ 字符串 互转（stringify / parse）
MiniSimulators.preJson = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>JSON</b> 是文本格式的数据交换标准。<b>stringify</b> 把 JS 对象转成字符串（便于传输/存储），<b>parse</b> 再转回对象。</p>
        <div class="mini-stage" id="json-stage">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
                <div style="flex:1">
                    <div style="font-size:10px;color:var(--blue);text-align:center;margin-bottom:4px">JS 对象</div>
                    <div id="json-obj" style="background:rgba(0,229,255,.1);border:1px solid var(--blue);border-radius:6px;padding:8px;font-family:var(--mono);font-size:10px;color:var(--blue)">{ id: 1, ok: true }</div>
                </div>
                <div id="json-arrow" style="font-size:18px;color:var(--text-muted)">⇄</div>
                <div style="flex:1">
                    <div style="font-size:10px;color:var(--green);text-align:center;margin-bottom:4px">JSON 字符串</div>
                    <div id="json-str" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:8px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">"……"</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="json-result">点「stringify」对象转字符串，点「parse」字符串转对象</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._jsonStringify()">▶ JSON.stringify</button>
       <button class="btn-mini-action" onclick="MiniSimulators._jsonParse()">▶ JSON.parse</button>`);
};
MiniSimulators._jsonStringify = function() {
    const ar = document.getElementById('json-arrow');
    const str = document.getElementById('json-str');
    if (ar) { ar.textContent = '──▶'; ar.style.color = 'var(--green)'; }
    miniBall(document.getElementById('json-stage'), { label: '{}', color: 'var(--green)', dur: '0.8s', top: '50%' });
    miniSet('json-result', 'JSON.stringify(obj)：把对象序列化成文本，键名加双引号');
    setTimeout(() => {
        if (str) { str.textContent = '{"id":1,"ok":true}'; str.style.borderStyle = 'solid'; str.style.borderColor = 'var(--green)'; str.style.color = 'var(--green)'; str.classList.add('bounce-in'); }
        miniSet('json-result', '得到字符串 {"id":1,"ok":true} —— 可经网络传输或存进 localStorage。');
    }, 800);
};
MiniSimulators._jsonParse = function() {
    const ar = document.getElementById('json-arrow');
    const obj = document.getElementById('json-obj');
    if (ar) { ar.textContent = '◀──'; ar.style.color = 'var(--blue)'; }
    miniBall(document.getElementById('json-stage'), { label: '""', color: 'var(--blue)', dur: '0.8s', top: '50%' });
    miniSet('json-result', 'JSON.parse(str)：把文本反序列化回可操作的 JS 对象');
    setTimeout(() => {
        if (obj) { obj.classList.add('node-flash'); obj.textContent = '{ id: 1, ok: true }  ← 可读 obj.id'; }
        miniSet('json-result', '解析回对象后即可像 obj.id、obj.ok 一样直接访问属性。');
    }, 800);
};

// 表单与 FormData：收集输入字段
MiniSimulators.preForm = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>表单</b>用 name 标记字段，提交时 <b>FormData</b> 按 name 自动收集所有输入值，打包成可提交的键值集合。</p>
        <div class="mini-stage" id="form-stage">
            <div style="display:flex;flex-direction:column;gap:6px;max-width:240px;margin:0 auto">
                <input id="form-user" placeholder="username" value="leo" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;padding:6px 8px;color:var(--text);font-family:var(--mono);font-size:11px">
                <input id="form-email" placeholder="email" value="leo@x.com" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;padding:6px 8px;color:var(--text);font-family:var(--mono);font-size:11px">
                <div id="form-out" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:5px;padding:6px 8px;min-height:34px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">FormData：尚未收集</div>
            </div>
        </div>
        <div class="mini-result" id="form-result">改输入框后点「收集」看 FormData 抓取字段</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._formCollect()">▶ 收集 FormData</button>`);
};
MiniSimulators._formCollect = function() {
    const u = document.getElementById('form-user');
    const m = document.getElementById('form-email');
    const out = document.getElementById('form-out');
    const uv = u ? u.value : '';
    const mv = m ? m.value : '';
    miniSet('form-result', '① 提交触发，new FormData(form) 按 name 遍历所有字段');
    miniBall(document.getElementById('form-stage'), { label: '⛃', color: 'var(--blue)', dur: '0.8s', top: '40%' });
    setTimeout(() => {
        if (out) {
            out.innerHTML = `<span style="color:var(--green)">username = ${uv}</span><br><span style="color:var(--green)">email = ${mv}</span>`;
            out.style.borderStyle = 'solid'; out.style.borderColor = 'var(--green)'; out.classList.add('bounce-in');
        }
        miniSet('form-result', `② FormData 收齐 { username: "${uv}", email: "${mv}" }，可直接作为 fetch 的 body 提交。`);
    }, 800);
};

// URL 与查询参数：拆解路径与 ?k=v
MiniSimulators.preUrl = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>URL</b> 由协议、域名、<b>路径</b>和 <b>查询串</b> 组成。查询串 <b>?k=v&amp;k2=v2</b> 用来传参，用 URLSearchParams 解析。</p>
        <div class="mini-stage" id="url-stage">
            <div style="font-family:var(--mono);font-size:11px;text-align:center;margin-bottom:10px;word-break:break-all">
                https://shop.com<span style="color:var(--blue)">/search</span><span style="color:var(--yellow)">?q=phone&amp;page=2</span>
            </div>
            <div id="url-parts" style="display:flex;flex-direction:column;gap:4px"></div>
        </div>
        <div class="mini-result" id="url-result">点「拆解」把 URL 切成路径与查询参数</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._urlParse()">▶ 拆解 URL</button>`);
};
MiniSimulators._urlParse = function() {
    const box = document.getElementById('url-parts');
    if (box) box.innerHTML = '';
    const parts = [
        { t: 'pathname = /search', c: 'var(--blue)' },
        { t: 'searchParams.get("q") = "phone"', c: 'var(--yellow)' },
        { t: 'searchParams.get("page") = "2"', c: 'var(--green)' }
    ];
    parts.forEach((p, i) => setTimeout(() => {
        if (box) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${p.c};border-radius:0 4px 4px 0;padding:5px 8px;font-family:var(--mono);font-size:10px;color:${p.c}`;
            e.textContent = p.t;
            box.appendChild(e);
        }
        miniSet('url-result', i === parts.length - 1 ? '路径定位资源，查询参数 q/page 携带搜索词与页码，服务端据此返回对应结果。' : `解析出 ${p.t}`);
    }, i * 600));
};

// ==================== 服务端与数据组（新增） ====================

// 文件系统：fs 读写本地文件
MiniSimulators.preFs = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>fs 模块</b>让服务端代码读写磁盘文件：<b>writeFile</b> 把数据落盘，<b>readFile</b> 再把内容读回内存。</p>
        <div class="mini-stage" id="fs-stage">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
                <div style="flex:1;text-align:center">
                    <div style="font-size:10px;color:var(--text-dim);margin-bottom:4px">内存变量</div>
                    <div id="fs-mem" style="background:rgba(0,229,255,.1);border:1px solid var(--blue);border-radius:6px;padding:8px;font-family:var(--mono);font-size:10px;color:var(--blue)">data = "Hello"</div>
                </div>
                <div id="fs-arrow" style="font-size:18px;color:var(--text-muted)">⇄</div>
                <div style="flex:1;text-align:center">
                    <div style="font-size:10px;color:var(--text-dim);margin-bottom:4px">📄 data.txt</div>
                    <div id="fs-file" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:8px;min-height:30px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">（空文件）</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="fs-result">点「写入」把变量存进文件，点「读取」再读回来</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._fsWrite()">▶ writeFile</button>
       <button class="btn-mini-action" onclick="MiniSimulators._fsRead()">▶ readFile</button>`);
};
MiniSimulators._fsWrite = function() {
    const ar = document.getElementById('fs-arrow');
    const file = document.getElementById('fs-file');
    if (ar) { ar.textContent = '──▶'; ar.style.color = 'var(--green)'; }
    miniBall(document.getElementById('fs-stage'), { label: '✎', color: 'var(--green)', dur: '0.8s', top: '50%' });
    miniSet('fs-result', '① fs.writeFile("data.txt", data)：把内存里的 "Hello" 写到磁盘');
    setTimeout(() => {
        if (file) { file.textContent = '"Hello"'; file.style.borderStyle = 'solid'; file.style.borderColor = 'var(--green)'; file.style.color = 'var(--green)'; file.classList.add('bounce-in'); }
        miniSet('fs-result', '② 文件 data.txt 现在持久保存了 "Hello"，进程退出后仍在磁盘上。');
    }, 800);
};
MiniSimulators._fsRead = function() {
    const ar = document.getElementById('fs-arrow');
    const mem = document.getElementById('fs-mem');
    const file = document.getElementById('fs-file');
    if (file && file.textContent.indexOf('Hello') === -1) {
        miniSet('fs-result', '⚠ 文件还是空的：请先点「writeFile」写入内容再读取。');
        return;
    }
    if (ar) { ar.textContent = '◀──'; ar.style.color = 'var(--blue)'; }
    miniBall(document.getElementById('fs-stage'), { label: '📖', color: 'var(--blue)', dur: '0.8s', top: '50%' });
    miniSet('fs-result', '① const data = fs.readFile("data.txt")：把文件内容读进内存');
    setTimeout(() => {
        if (mem) { mem.textContent = 'data = "Hello"  ✓ 读取成功'; mem.classList.add('node-flash'); }
        miniSet('fs-result', '② 读回的 "Hello" 重新成为可用的变量，完成一次磁盘 → 内存的往返。');
    }, 800);
};

// 数据库与 SQL：INSERT 写一行 / SELECT 读一行
MiniSimulators.preDb = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>数据库</b>把数据存进<b>表</b>（行=记录，列=字段）。<b>INSERT</b> 新增一行，<b>SELECT</b> 按条件查询读回行。</p>
        <div class="mini-stage" id="db-stage">
            <table style="width:100%;border-collapse:collapse;font-family:var(--mono);font-size:10px">
                <thead><tr style="color:var(--purple)"><th style="border:1px solid var(--border);padding:4px">id</th><th style="border:1px solid var(--border);padding:4px">name</th><th style="border:1px solid var(--border);padding:4px">age</th></tr></thead>
                <tbody id="db-body"><tr><td colspan="3" style="border:1px solid var(--border);padding:6px;text-align:center;color:var(--text-muted)">空表 users</td></tr></tbody>
            </table>
        </div>
        <div class="mini-result" id="db-result">点「INSERT」写入一行，点「SELECT」查询读回</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._dbInsert()">▶ INSERT</button>
       <button class="btn-mini-action" onclick="MiniSimulators._dbSelect()">▶ SELECT</button>`);
};
MiniSimulators._dbInserted = false;
MiniSimulators._dbInsert = function() {
    const body = document.getElementById('db-body');
    miniSet('db-result', "INSERT INTO users (name, age) VALUES ('Leo', 25)");
    miniBall(document.getElementById('db-stage'), { label: '＋', color: 'var(--green)', dur: '0.8s', top: '60%' });
    setTimeout(() => {
        MiniSimulators._dbInserted = true;
        if (body) { body.innerHTML = '<tr class="data-in" style="color:var(--green)"><td style="border:1px solid var(--border);padding:4px;text-align:center">1</td><td style="border:1px solid var(--border);padding:4px;text-align:center">Leo</td><td style="border:1px solid var(--border);padding:4px;text-align:center">25</td></tr>'; }
        miniSet('db-result', '✓ 一行新记录写入 users 表：id 自增为 1，数据持久保存。');
    }, 800);
};
MiniSimulators._dbSelect = function() {
    if (!MiniSimulators._dbInserted) {
        miniSet('db-result', '⚠ 表里还没数据：请先点「INSERT」写入一行再查询。');
        return;
    }
    const body = document.getElementById('db-body');
    miniSet('db-result', "SELECT * FROM users WHERE id = 1");
    miniBall(document.getElementById('db-stage'), { label: '🔍', color: 'var(--blue)', dur: '0.8s', top: '60%' });
    setTimeout(() => {
        const row = body ? body.querySelector('tr') : null;
        if (row) { row.classList.add('node-flash'); }
        miniSet('db-result', '✓ 查询命中并返回该行：{ id: 1, name: "Leo", age: 25 }。');
    }, 800);
};

// 环境变量：.env 读取，区分公开与私密
MiniSimulators.preEnv = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>环境变量</b>把配置从代码里抽到 <b>.env</b>。私密变量只留服务端，公开变量（NEXT_PUBLIC_ 前缀）才会打进客户端。</p>
        <div class="mini-stage" id="env-stage">
            <div style="font-family:var(--mono);font-size:10px;margin-bottom:8px;color:var(--text-dim)">.env 文件：<br>DB_PASSWORD=secret123<br>NEXT_PUBLIC_API=https://api.x.com</div>
            <div id="env-out" style="display:flex;flex-direction:column;gap:4px"></div>
        </div>
        <div class="mini-result" id="env-result">点「读取」看两个变量分别去往哪一端</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._envRun()">▶ 读取环境变量</button>`);
};
MiniSimulators._envRun = function() {
    const box = document.getElementById('env-out');
    if (box) box.innerHTML = '';
    const rows = [
        { t: '🔒 DB_PASSWORD → 仅服务端可读（不外泄）', c: 'var(--red)' },
        { t: '🌍 NEXT_PUBLIC_API → 可注入客户端 bundle', c: 'var(--green)' }
    ];
    rows.forEach((r, i) => setTimeout(() => {
        if (box) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 8px;font-family:var(--mono);font-size:10px;color:${r.c}`;
            e.textContent = r.t;
            box.appendChild(e);
        }
        miniSet('env-result', i === rows.length - 1 ? '关键区别：没有 NEXT_PUBLIC_ 前缀的密钥绝不进浏览器，避免泄露；公开变量才能被前端使用。' : r.t);
    }, i * 800));
};

// 密码哈希：明文 → 不可逆哈希，相同输入同哈希，验证比对
MiniSimulators.preHash = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>哈希</b>把密码单向转成乱码存库：<b>不可逆</b>（算不回明文），相同输入得相同哈希。登录时哈希后<b>比对</b>，从不存明文。</p>
        <div class="mini-stage" id="hash-stage">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                <div style="text-align:center"><div style="font-size:10px;color:var(--text-dim)">明文</div><div id="hash-plain" style="font-family:var(--mono);font-size:12px;color:var(--yellow)">123456</div></div>
                <div id="hash-arrow" style="font-size:16px;color:var(--text-muted)">→ hash →</div>
                <div style="text-align:center"><div style="font-size:10px;color:var(--text-dim)">入库哈希</div><div id="hash-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted)">？？？</div></div>
            </div>
        </div>
        <div class="mini-result" id="hash-result">点「哈希」生成乱码，点「登录验证」比对一致性</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._hashRun()">▶ 哈希存储</button>
       <button class="btn-mini-action" onclick="MiniSimulators._hashVerify()">▶ 登录验证</button>`);
};
MiniSimulators._hashStored = false;
MiniSimulators._hashRun = function() {
    const out = document.getElementById('hash-out');
    miniBall(document.getElementById('hash-stage'), { label: '#', color: 'var(--purple)', dur: '0.8s', top: '50%' });
    miniSet('hash-result', '① hash("123456") 单向计算（加盐），结果无法逆推回明文');
    setTimeout(() => {
        MiniSimulators._hashStored = true;
        if (out) { out.textContent = '$2b$a1f9c3…'; out.style.color = 'var(--green)'; out.classList.add('bounce-in'); }
        miniSet('hash-result', '② 数据库只存哈希 $2b$a1f9c3…，即使被脱库也拿不到原始密码。');
    }, 800);
};
MiniSimulators._hashVerify = function() {
    if (!MiniSimulators._hashStored) {
        miniSet('hash-result', '⚠ 还没存哈希：请先点「哈希存储」。');
        return;
    }
    miniSet('hash-result', '① 登录再次输入 123456 → 用相同算法哈希');
    miniBall(document.getElementById('hash-stage'), { label: '=', color: 'var(--blue)', dur: '0.8s', top: '50%' });
    setTimeout(() => {
        const out = document.getElementById('hash-out');
        if (out) out.classList.add('node-flash');
        miniSet('hash-result', '② 相同输入得到相同哈希 $2b$a1f9c3… → 与库中一致 → 验证通过（全程不还原明文）。');
    }, 800);
};

// 缓存：首次未命中 → 存缓存 → 再次命中 → 失效重取
MiniSimulators.preCache = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>缓存</b>把昂贵操作的结果暂存起来复用：首次 <b>miss</b> 要查源并写缓存，之后 <b>hit</b> 直接返回，<b>失效</b>后重新获取。</p>
        <div class="mini-stage" id="cache-stage">
            <div style="display:flex;align-items:center;justify-content:space-around;height:60px">
                <div style="text-align:center"><div style="font-size:20px">🗄️</div><div style="font-size:10px;color:var(--text-dim)">缓存</div><div id="cache-box" style="font-family:var(--mono);font-size:9px;color:var(--text-muted)">空</div></div>
                <div style="text-align:center"><div style="font-size:20px">🛢️</div><div style="font-size:10px;color:var(--text-dim)">数据源</div></div>
            </div>
        </div>
        <div class="mini-result" id="cache-result">依次点：首次请求 → 再次请求 → 失效，看命中变化</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._cacheReq()">▶ 请求数据</button>
       <button class="btn-mini-action" onclick="MiniSimulators._cacheInvalidate()">▶ 使缓存失效</button>`);
};
MiniSimulators._cacheFilled = false;
MiniSimulators._cacheReq = function() {
    const box = document.getElementById('cache-box');
    if (!MiniSimulators._cacheFilled) {
        miniSet('cache-result', '① 缓存 MISS（未命中）→ 回源到数据库查询（较慢）');
        miniBall(document.getElementById('cache-stage'), { label: '↻', color: 'var(--yellow)', dur: '0.9s', top: '40%' });
        setTimeout(() => {
            MiniSimulators._cacheFilled = true;
            if (box) { box.textContent = 'user=Leo'; box.style.color = 'var(--green)'; box.classList.add('bounce-in'); }
            miniSet('cache-result', '② 查到结果后写入缓存，下次就能直接复用。');
        }, 900);
    } else {
        miniSet('cache-result', '✓ 缓存 HIT（命中）→ 直接从缓存返回 user=Leo，无需查数据库，极快。');
        if (box) box.classList.add('node-flash');
        miniBall(document.getElementById('cache-stage'), { label: '⚡', color: 'var(--green)', dur: '0.6s', top: '40%' });
    }
};
MiniSimulators._cacheInvalidate = function() {
    MiniSimulators._cacheFilled = false;
    const box = document.getElementById('cache-box');
    if (box) { box.textContent = '空'; box.style.color = 'var(--text-muted)'; }
    miniSet('cache-result', '缓存已失效（如数据更新或 TTL 到期）→ 下次请求会再次 MISS 并重新回源获取。');
};

// 客户端 vs 服务端代码：同段代码两端能力差异
MiniSimulators.preClientServer = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">同一段代码跑在<b>哪一端</b>能力不同：服务端能连数据库、读密钥；客户端能用 <b>window</b>/DOM，但碰不到数据库。</p>
        <div class="mini-stage" id="cs2-stage">
            <div style="display:flex;gap:10px">
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--green);text-align:center;margin-bottom:4px">🖥️ 服务端</div>
                    <div id="cs2-server" style="background:rgba(0,0,0,.3);border:1px solid var(--green);border-radius:6px;padding:8px;min-height:60px;font-family:var(--mono);font-size:9px;color:var(--text-muted)"></div>
                </div>
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--blue);text-align:center;margin-bottom:4px">🌐 客户端</div>
                    <div id="cs2-client" style="background:rgba(0,0,0,.3);border:1px solid var(--blue);border-radius:6px;padding:8px;min-height:60px;font-family:var(--mono);font-size:9px;color:var(--text-muted)"></div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="cs2-result">点「运行同段代码」看两端各自能做什么、不能做什么</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._cs2Run()">▶ 运行同段代码</button>`);
};
MiniSimulators._cs2Run = function() {
    const server = document.getElementById('cs2-server');
    const client = document.getElementById('cs2-client');
    if (server) server.innerHTML = '';
    if (client) client.innerHTML = '';
    const serverLines = [
        { t: '✓ db.query() 连数据库', c: 'var(--green)' },
        { t: '✓ 读 process.env 密钥', c: 'var(--green)' },
        { t: '✗ window 未定义', c: 'var(--red)' }
    ];
    const clientLines = [
        { t: '✗ 无法连数据库', c: 'var(--red)' },
        { t: '✗ 读不到私密密钥', c: 'var(--red)' },
        { t: '✓ window/document/点击', c: 'var(--blue)' }
    ];
    serverLines.forEach((l, i) => setTimeout(() => {
        if (server) { const e = document.createElement('div'); e.className = 'data-in'; e.style.color = l.c; e.textContent = l.t; server.appendChild(e); }
    }, i * 500));
    clientLines.forEach((l, i) => setTimeout(() => {
        if (client) { const e = document.createElement('div'); e.className = 'data-in'; e.style.color = l.c; e.textContent = l.t; client.appendChild(e); }
        if (i === clientLines.length - 1) miniSet('cs2-result', '结论：服务端可访问数据库与密钥但无 window；客户端有 window/DOM 但碰不到数据库。Next.js 据此决定代码在哪运行。');
    }, i * 500));
    miniSet('cs2-result', '同一份代码，运行环境不同 → 可用的 API 不同……');
};

// ==================== 工程与工具组（新增） ====================

// TypeScript：给变量加类型，传错类型编译期标红
MiniSimulators.preTs = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>TypeScript</b> 给变量/参数标注类型，在<b>编译期</b>就检查出类型不匹配，错误提前暴露而非线上崩溃。</p>
        <div class="mini-stage" id="ts-stage">
            <div style="font-family:var(--mono);font-size:11px;line-height:1.9">
                <div style="color:var(--text-dim)">function greet(name<span style="color:var(--purple)">: string</span>) {}</div>
                <div id="ts-call" style="color:var(--text)">greet(<span id="ts-arg">?</span>)</div>
                <div id="ts-msg" style="margin-top:6px;min-height:18px;font-size:10px;color:var(--text-muted)">点下方按钮传入实参看类型检查</div>
            </div>
        </div>
        <div class="mini-result" id="ts-result">分别传字符串与数字，看编译器的反应</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._tsCheck('ok')">▶ 传 "Leo"（正确）</button>
       <button class="btn-mini-action" onclick="MiniSimulators._tsCheck('bad')">▶ 传 123（类型错）</button>`);
};
MiniSimulators._tsCheck = function(type) {
    const arg = document.getElementById('ts-arg');
    const msg = document.getElementById('ts-msg');
    const call = document.getElementById('ts-call');
    if (type === 'ok') {
        if (arg) { arg.textContent = '"Leo"'; arg.style.color = 'var(--green)'; }
        if (call) { call.style.textDecoration = 'none'; call.classList.add('node-flash'); setTimeout(() => call.classList.remove('node-flash'), 600); }
        if (msg) { msg.textContent = '✓ 类型匹配（string），编译通过。'; msg.style.color = 'var(--green)'; }
        miniSet('ts-result', '实参 "Leo" 是 string，符合参数类型注解，编译器放行。');
    } else {
        if (arg) { arg.textContent = '123'; arg.style.color = 'var(--red)'; }
        if (call) { call.style.textDecoration = 'underline wavy var(--red)'; }
        if (msg) { msg.textContent = '✗ TS2345: 类型 number 不可赋给参数类型 string'; msg.style.color = 'var(--red)'; }
        miniBall(document.getElementById('ts-stage'), { label: '✗', color: 'var(--red)', dur: '0.7s', top: '45%' });
        miniSet('ts-result', '实参 123 是 number，与 string 不符，编译期就标红报错，代码无法构建。');
    }
};

// CLI 与脚手架：npx create-next-app 生成项目
MiniSimulators.preCli = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>脚手架</b>用一条命令生成项目骨架：<b>npx create-next-app</b> 自动建好目录、配置与依赖，省去手工搭建。</p>
        <div class="mini-stage" id="cli-stage">
            <div id="cli-term" style="background:#050709;border-radius:6px;padding:10px;font-family:var(--mono);font-size:11px;min-height:90px;color:var(--green)">$ <span style="color:var(--text-muted)">_</span></div>
        </div>
        <div class="mini-result" id="cli-result">点「运行脚手架」看项目结构被一键生成</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._cliRun()">▶ npx create-next-app</button>`);
};
MiniSimulators._cliRun = function() {
    const term = document.getElementById('cli-term');
    if (term) term.innerHTML = '$ npx create-next-app@latest my-app';
    const lines = [
        { t: '✔ 创建目录 my-app/', c: 'var(--text-dim)' },
        { t: '✔ 生成 app/  public/  package.json', c: 'var(--text-dim)' },
        { t: '⬇ 安装依赖 next react react-dom', c: 'var(--blue)' },
        { t: '✓ Success! 已就绪，cd my-app && npm run dev', c: 'var(--green)' }
    ];
    lines.forEach((ln, i) => setTimeout(() => {
        if (term) term.innerHTML += `<div class="data-in" style="color:${ln.c}">${ln.t}</div>`;
        if (i === 2) miniBall(document.getElementById('cli-stage'), { label: '⬇', color: 'var(--blue)', dur: '0.8s', top: '50%' });
        miniSet('cli-result', i === lines.length - 1 ? '一条命令完成建目录、写配置、装依赖，项目骨架即刻可运行。' : `脚手架：${ln.t.replace(/^[✔⬇✓]\s*/, '')}`);
    }, i * 700));
};

// Git 与部署：add → commit → push 触发部署
MiniSimulators.preGit = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>Git</b> 三步保存版本：<b>add</b> 暂存改动 → <b>commit</b> 记录快照 → <b>push</b> 推到远端；平台监听到 push 后<b>自动部署</b>。</p>
        <div class="mini-stage" id="git-stage">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-family:var(--mono);font-size:9px;text-align:center">
                <div id="git-s1" style="flex:1;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:6px;color:var(--text-muted)">工作区<br>改动</div>
                <div style="color:var(--text-muted)">▶</div>
                <div id="git-s2" style="flex:1;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:6px;color:var(--text-muted)">暂存区</div>
                <div style="color:var(--text-muted)">▶</div>
                <div id="git-s3" style="flex:1;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:6px;color:var(--text-muted)">本地仓库</div>
                <div style="color:var(--text-muted)">▶</div>
                <div id="git-s4" style="flex:1;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:6px;color:var(--text-muted)">远端<br>+部署</div>
            </div>
        </div>
        <div class="mini-result" id="git-result">点「执行流程」看 add → commit → push → 部署</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._gitRun()">▶ 执行流程</button>`);
};
MiniSimulators._gitRun = function() {
    const steps = [
        { id: 'git-s1', c: 'var(--yellow)', cmd: 'git add .', tip: '① git add：把工作区改动放入暂存区' },
        { id: 'git-s2', c: 'var(--blue)', cmd: 'git commit -m "feat"', tip: '② git commit：把暂存内容记录成一个版本快照' },
        { id: 'git-s3', c: 'var(--purple)', cmd: 'git push', tip: '③ git push：把本地提交推送到远端仓库' },
        { id: 'git-s4', c: 'var(--green)', cmd: '🚀 deploy', tip: '④ 平台检测到 push，自动构建并部署上线。' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const el = document.getElementById(s.id);
        if (el) { el.style.borderColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.4)'; el.classList.add('node-flash'); }
        miniBall(document.getElementById('git-stage'), { label: '●', color: s.c, dur: '0.6s', top: '50%' });
        miniSet('git-result', s.tip);
    }, i * 800));
};

// 构建与打包：源码 build 成优化产物
MiniSimulators.preBuild = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>构建</b>把多份源码经编译、打包、压缩、Tree-Shaking，产出体积更小、浏览器直接可跑的<b>优化产物</b>。</p>
        <div class="mini-stage" id="build-stage">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
                <div style="flex:1;text-align:center">
                    <div style="font-size:10px;color:var(--text-dim);margin-bottom:4px">源码 src/</div>
                    <div id="build-src" style="background:rgba(0,229,255,.1);border:1px solid var(--blue);border-radius:6px;padding:8px;font-family:var(--mono);font-size:9px;color:var(--blue)">.tsx .ts .css<br>多文件 · 未压缩</div>
                </div>
                <div id="build-arrow" style="font-size:18px;color:var(--text-muted)">⚙</div>
                <div style="flex:1;text-align:center">
                    <div style="font-size:10px;color:var(--text-dim);margin-bottom:4px">产物 .next/</div>
                    <div id="build-out" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:8px;min-height:36px;font-family:var(--mono);font-size:9px;color:var(--text-muted)">等待构建……</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="build-result">点「npm run build」看源码变成优化产物</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._buildRun()">▶ npm run build</button>`);
};
MiniSimulators._buildRun = function() {
    const ar = document.getElementById('build-arrow');
    const out = document.getElementById('build-out');
    if (ar) { ar.textContent = '⚙▶'; ar.style.color = 'var(--yellow)'; }
    const phases = ['① 编译 TS/JSX → JS', '② 打包合并模块', '③ 压缩 + Tree-Shaking 去除无用代码'];
    phases.forEach((p, i) => setTimeout(() => {
        miniBall(document.getElementById('build-stage'), { label: '⚙', color: 'var(--yellow)', dur: '0.6s', top: '50%' });
        miniSet('build-result', p);
    }, i * 700));
    setTimeout(() => {
        if (out) { out.innerHTML = '<span style="color:var(--green)">bundle.min.js<br>单文件 · 已压缩 ✓</span>'; out.style.borderStyle = 'solid'; out.style.borderColor = 'var(--green)'; out.classList.add('bounce-in'); }
        if (ar) ar.style.color = 'var(--green)';
        miniSet('build-result', '④ 构建完成：产出体积更小、可直接部署运行的优化产物。');
    }, 2100);
};

// 模块解析与路径：相对路径 ../ 与别名 @/
MiniSimulators.prePath = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>相对路径</b> ../ 按当前文件层级逐级回退易出错；<b>别名</b> @/ 固定指向项目根，移动文件也不用改路径。</p>
        <div class="mini-stage" id="path-stage">
            <div style="font-family:var(--mono);font-size:10px;line-height:1.8">
                <div style="color:var(--text-dim)">当前文件：app/dashboard/page.tsx</div>
                <div style="color:var(--text-dim)">目标：components/Button.tsx</div>
                <div id="path-out" style="margin-top:6px;display:flex;flex-direction:column;gap:4px"></div>
            </div>
        </div>
        <div class="mini-result" id="path-result">点两种写法，看解析到的最终目标是否一致</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._pathRel()">▶ 相对路径 ../</button>
       <button class="btn-mini-action" onclick="MiniSimulators._pathAlias()">▶ 别名 @/</button>`);
};
MiniSimulators._pathPush = function(text, color) {
    const box = document.getElementById('path-out');
    if (!box) return;
    const e = document.createElement('div');
    e.className = 'data-in';
    e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${color};border-radius:0 4px 4px 0;padding:5px 8px;color:${color}`;
    e.textContent = text;
    box.appendChild(e);
};
MiniSimulators._pathRel = function() {
    const box = document.getElementById('path-out');
    if (box) box.innerHTML = '';
    miniSet('path-result', "import Button from '../../components/Button'");
    const steps = [
        { t: '../ 回退到 app/', c: 'var(--yellow)' },
        { t: '../ 再回退到项目根', c: 'var(--yellow)' },
        { t: '→ components/Button.tsx ✓（但层级一变就要改）', c: 'var(--blue)' }
    ];
    steps.forEach((s, i) => setTimeout(() => { MiniSimulators._pathPush(s.t, s.c); miniSet('path-result', s.t); }, i * 600));
};
MiniSimulators._pathAlias = function() {
    const box = document.getElementById('path-out');
    if (box) box.innerHTML = '';
    miniSet('path-result', "import Button from '@/components/Button'");
    const steps = [
        { t: '@/ 直接锚定项目根目录', c: 'var(--green)' },
        { t: '→ components/Button.tsx ✓（移动文件也无需改）', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => { MiniSimulators._pathPush(s.t, s.c); miniSet('path-result', i === steps.length - 1 ? '两种写法解析到同一目标，但别名 @/ 不随文件移动而失效，更稳健。' : s.t); }, i * 600));
};

// SEO 与元数据：title/meta 影响搜索与分享卡片
MiniSimulators.preSeo = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>SEO 元数据</b>：&lt;title&gt; 与 &lt;meta&gt; 决定搜索结果标题摘要、社交分享卡片的展示，影响点击率。</p>
        <div class="mini-stage" id="seo-stage">
            <div style="font-family:var(--mono);font-size:9px;color:var(--text-dim);margin-bottom:8px">&lt;title&gt;我的小店&lt;/title&gt;<br>&lt;meta name="description" content="精选好物，包邮速达"&gt;</div>
            <div id="seo-card" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:8px;min-height:50px">
                <div style="font-size:10px;color:var(--text-muted)">搜索结果预览：点击「应用」生成</div>
            </div>
        </div>
        <div class="mini-result" id="seo-result">点「应用元数据」看搜索/分享卡片如何呈现</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._seoRun()">▶ 应用元数据</button>`);
};
MiniSimulators._seoRun = function() {
    const card = document.getElementById('seo-card');
    miniBall(document.getElementById('seo-stage'), { label: '🔎', color: 'var(--blue)', dur: '0.8s', top: '40%' });
    miniSet('seo-result', '① 爬虫读取 <title> 与 <meta description>');
    setTimeout(() => {
        if (card) {
            card.innerHTML = '<div class="bounce-in"><div style="color:var(--blue);font-size:12px">我的小店</div><div style="color:var(--green);font-size:9px">https://shop.example.com</div><div style="color:var(--text-dim);font-size:10px">精选好物，包邮速达</div></div>';
            card.style.borderStyle = 'solid'; card.style.borderColor = 'var(--blue)';
        }
        miniSet('seo-result', '② 标题、链接、描述组成搜索结果与分享卡片，写得好就更吸引点击。');
    }, 800);
};

// 图片优化：大图 → 懒加载 + 响应式尺寸 + 压缩
MiniSimulators.preImage = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>图片优化</b>：超大原图经<b>压缩格式</b>（WebP）、<b>响应式尺寸</b>（按屏幕给图）、<b>懒加载</b>（进视口才下载）三招大幅提速。</p>
        <div class="mini-stage" id="img-stage">
            <div style="text-align:center">
                <div id="img-size" style="font-family:var(--mono);font-size:14px;color:var(--red)">2.4 MB · JPG · 4000px</div>
                <div id="img-steps" style="margin-top:8px;display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:10px"></div>
            </div>
        </div>
        <div class="mini-result" id="img-result">点「优化」看体积如何一步步降下来</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._imgRun()">▶ 优化图片</button>`);
};
MiniSimulators._imgRun = function() {
    const box = document.getElementById('img-steps');
    const size = document.getElementById('img-size');
    if (box) box.innerHTML = '';
    const steps = [
        { t: '① 转 WebP 压缩格式', size: '0.8 MB · WebP · 4000px', c: 'var(--yellow)' },
        { t: '② 按设备生成响应式尺寸', size: '0.2 MB · WebP · 800px', c: 'var(--blue)' },
        { t: '③ 懒加载：进视口才下载', size: '首屏外暂不加载', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        if (box) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = `border-left:3px solid ${s.c};border-radius:0 4px 4px 0;padding:4px 8px;background:rgba(0,0,0,.3);color:${s.c}`;
            e.textContent = s.t;
            box.appendChild(e);
        }
        if (size) { size.textContent = s.size; size.style.color = s.c; size.classList.add('node-flash'); setTimeout(() => size.classList.remove('node-flash'), 500); }
        miniSet('img-result', i === steps.length - 1 ? '三招叠加：2.4MB 大图变成按需加载的小图，首屏更快、流量更省、布局不抖动。' : s.t);
    }, i * 850));
};

// ==================== 框架核心概念组（新增 11 个） ====================

// 嵌套布局：Layout 外壳包裹页面，导航切换只换 children，外壳不重渲染
MiniSimulators.preLayout = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>嵌套布局</b>：Layout 组件把共享外壳（导航 / 页脚）包在外层，页面内容作为 <b>children</b> 嵌入。切换路由时<b>外壳保持不变</b>，只替换 children 区域。</p>
        <div class="mini-stage" id="lay-stage">
            <div style="border:1px solid var(--purple);border-radius:8px;overflow:hidden">
                <div id="lay-shell" style="background:rgba(168,85,247,.12);padding:6px 10px;font-family:var(--mono);font-size:10px;color:var(--purple);border-bottom:1px solid var(--purple)">▦ Layout 外壳（导航栏） · 累计渲染 <span id="lay-shellcount" style="color:var(--blue)">1</span> 次</div>
                <div id="lay-children" style="padding:14px 10px;min-height:54px;font-family:var(--mono);font-size:12px;color:var(--text)">{children} → 等待导航……</div>
            </div>
        </div>
        <div class="mini-result" id="lay-result">点导航切换页面，观察外壳是否会重新渲染</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._layNav('首页','var(--blue)')">▶ 导航 /home</button>
       <button class="btn-mini-action" onclick="MiniSimulators._layNav('关于','var(--green)')">▶ 导航 /about</button>`);
};
MiniSimulators._layNav = function(name, color) {
    const child = document.getElementById('lay-children');
    if (child) {
        child.classList.remove('data-in'); void child.offsetWidth;
        child.innerHTML = `<span class="data-in" style="color:${color}">{children} → 渲染 &lt;${name}页面 /&gt; 的内容</span>`;
    }
    miniBall(document.getElementById('lay-stage'), { label: '⇄', color: color, dur: '0.7s', top: '72%' });
    miniSet('lay-result', `导航到「${name}」：只有 children 区域被替换，Layout 外壳仍只渲染了 1 次（跨页面共享、不重渲染）。`);
};

// Suspense 与流式：外壳与 fallback 先到，数据就绪后补流替换占位
MiniSimulators.preSuspense = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>Suspense</b> 让慢组件先用 <b>fallback</b> 占位：服务器立即发出外壳，数据就绪后再以<b>流</b>的形式把真实内容补发并替换占位。</p>
        <div class="mini-stage" id="susp-stage">
            <div style="display:flex;flex-direction:column;gap:6px">
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;color:var(--text-dim)">✓ 外壳：导航 + 标题（立即到达）</div>
                <div id="susp-slot" style="background:rgba(234,179,8,.12);border:1px dashed var(--yellow);border-radius:6px;padding:10px;font-family:var(--mono);font-size:11px;color:var(--yellow);min-height:40px">⏳ &lt;Suspense fallback={骨架屏}&gt; 占位中……</div>
            </div>
        </div>
        <div class="mini-result" id="susp-result">点「开始流式渲染」看占位如何被真实内容替换</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._suspRun()">▶ 开始流式渲染</button>`);
};
MiniSimulators._suspRun = function() {
    const slot = document.getElementById('susp-slot');
    if (slot) { slot.style.borderStyle = 'dashed'; slot.style.borderColor = 'var(--yellow)'; slot.style.color = 'var(--yellow)'; slot.style.background = 'rgba(234,179,8,.12)'; slot.innerHTML = '⏳ &lt;Suspense fallback={骨架屏}&gt; 占位中……'; }
    miniSet('susp-result', '① 外壳与 fallback 占位先到达，首屏立即可见（不必等数据）');
    setTimeout(() => {
        miniBall(document.getElementById('susp-stage'), { label: '≈', color: 'var(--green)', dur: '0.9s', top: '72%' });
        miniSet('susp-result', '② 服务端数据就绪，通过流（streaming）把真实片段补发给浏览器');
    }, 900);
    setTimeout(() => {
        if (slot) { slot.style.borderStyle = 'solid'; slot.style.borderColor = 'var(--green)'; slot.style.color = 'var(--green)'; slot.style.background = 'rgba(34,197,94,.12)'; slot.innerHTML = '<span class="bounce-in">✓ 真实内容：商品列表（共 12 项）已就位</span>'; }
        miniSet('susp-result', '③ 流到达，React 用真实内容替换占位 —— 用户先看到外壳，再渐进看到内容。');
    }, 1800);
};

// 预渲染与 hydration：服务端带数据 HTML → 下载 JS → 注水变可交互
MiniSimulators.prePrerender = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>预渲染 + hydration</b>：服务端先生成带数据的 HTML（首屏<b>可见</b>但还不能点），浏览器下载 JS 后做 <b>hydration 注水</b>，给静态 DOM 绑定事件，变得<b>可交互</b>。</p>
        <div class="mini-stage" id="prer-stage">
            <div style="text-align:center">
                <button id="prer-btn" disabled style="background:rgba(255,255,255,.06);border:1px solid var(--border);border-radius:6px;padding:8px 16px;font-family:var(--mono);font-size:12px;color:var(--text-muted);cursor:not-allowed">👍 点赞（<span id="prer-likes">0</span>）</button>
                <div id="prer-phase" style="margin-top:8px;font-family:var(--mono);font-size:10px;color:var(--text-dim)">阶段：未开始</div>
            </div>
        </div>
        <div class="mini-result" id="prer-result">先「加载页面」走完 预渲染 → 注水，再尝试点赞</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._prerRun()">▶ 加载页面</button>
       <button class="btn-mini-action" onclick="MiniSimulators._prerLike()">▶ 尝试点赞</button>`);
};
MiniSimulators._prerHydrated = false;
MiniSimulators._prerLikes = 0;
MiniSimulators._prerRun = function() {
    MiniSimulators._prerHydrated = false;
    MiniSimulators._prerLikes = 0;
    miniSet('prer-likes', '0');
    const btn = document.getElementById('prer-btn');
    if (btn) { btn.disabled = true; btn.style.cursor = 'not-allowed'; btn.style.color = 'var(--text-muted)'; btn.style.borderColor = 'var(--border)'; }
    miniSet('prer-phase', '阶段：未开始');
    const phases = [
        { p: '① 服务端生成带数据 HTML', tip: '服务器把数据填进 HTML 直接返回，首屏内容可见' },
        { p: '② 浏览器显示静态 HTML（不可点）', tip: '此时按钮已显示，但还没有 JS，点了没反应' },
        { p: '③ 下载并执行 JS bundle', tip: '浏览器拉取 React 运行时与组件代码' },
        { p: '④ hydration 注水：绑定事件', tip: 'React 把事件挂到已有 DOM 上，页面变可交互' }
    ];
    phases.forEach((s, i) => setTimeout(() => {
        miniSet('prer-phase', '阶段：' + s.p);
        const ph = document.getElementById('prer-phase');
        if (ph) { ph.classList.add('type-in'); setTimeout(() => ph.classList.remove('type-in'), 300); }
        if (i === 3) {
            MiniSimulators._prerHydrated = true;
            const b = document.getElementById('prer-btn');
            if (b) { b.disabled = false; b.style.cursor = 'pointer'; b.style.color = 'var(--green)'; b.style.borderColor = 'var(--green)'; b.classList.add('node-flash'); }
        }
        miniSet('prer-result', s.tip + '。');
    }, i * 850));
};
MiniSimulators._prerLike = function() {
    if (!MiniSimulators._prerHydrated) {
        const btn = document.getElementById('prer-btn');
        if (btn) { btn.classList.add('node-flash'); setTimeout(() => btn.classList.remove('node-flash'), 400); }
        miniSet('prer-result', '点击无反应：页面还没 hydration，按钮只是静态 HTML（先点「加载页面」走完注水）。');
        return;
    }
    MiniSimulators._prerLikes += 1;
    miniSet('prer-likes', String(MiniSimulators._prerLikes));
    const c = document.getElementById('prer-likes');
    if (c) { c.classList.add('node-flash'); setTimeout(() => c.classList.remove('node-flash'), 400); }
    miniSet('prer-result', `注水完成后按钮可交互：点赞数 +1 = ${MiniSimulators._prerLikes}。`);
};

// 路由与路径匹配：静态段 / [id] 动态段 / [...slug] catch-all
MiniSimulators.preRouteMatch = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>路由匹配</b>：URL 按段去匹配文件路由。<b>静态段</b>精确匹配；<b>[id]</b> 动态段匹配任意一段并捕获参数；<b>[...slug]</b> catch-all 匹配剩余的多段。</p>
        <div class="mini-stage" id="rm-stage">
            <div style="font-family:var(--mono);font-size:10px;line-height:1.7;color:var(--text-dim)">
                文件路由：
                <div id="rm-r1">📄 /blog/page.tsx</div>
                <div id="rm-r2">📄 /blog/[id]/page.tsx</div>
                <div id="rm-r3">📄 /shop/[...slug]/page.tsx</div>
            </div>
            <div id="rm-out" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text)">点下方 URL 看命中哪条路由</div>
        </div>
        <div class="mini-result" id="rm-result">三种 URL 对应三种匹配方式</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._rmMatch('/blog')">▶ /blog</button>
       <button class="btn-mini-action" onclick="MiniSimulators._rmMatch('/blog/42')">▶ /blog/42</button>
       <button class="btn-mini-action" onclick="MiniSimulators._rmMatch('/shop/a/b/c')">▶ /shop/a/b/c</button>`);
};
MiniSimulators._rmMatch = function(url) {
    ['rm-r1', 'rm-r2', 'rm-r3'].forEach(id => { const e = document.getElementById(id); if (e) e.style.color = 'var(--text-dim)'; });
    let hit, target, detail;
    if (url === '/blog') { hit = 'rm-r1'; target = '/blog/page.tsx'; detail = '静态段精确匹配，无参数'; }
    else if (url === '/blog/42') { hit = 'rm-r2'; target = '/blog/[id]/page.tsx'; detail = '[id] 动态段捕获 params.id = "42"'; }
    else { hit = 'rm-r3'; target = '/shop/[...slug]/page.tsx'; detail = '[...slug] catch-all 捕获 params.slug = ["a","b","c"]'; }
    const e = document.getElementById(hit);
    if (e) { e.style.color = 'var(--green)'; e.classList.add('node-flash'); setTimeout(() => e.classList.remove('node-flash'), 600); }
    const out = document.getElementById('rm-out');
    if (out) out.innerHTML = `<span class="data-in" style="color:var(--green)">${url} ⟶ ${target}</span>`;
    miniSet('rm-result', `${url} 命中 ${target}：${detail}。`);
};

// 中间件与请求拦截：到达页面前可放行 / 重定向 / 改写
MiniSimulators.preMiddleware = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>中间件</b>在请求<b>到达页面前</b>统一拦截。它可以 <b>放行</b>（next）、<b>重定向</b>（redirect）到别处，或<b>改写</b>（rewrite）到另一路由。</p>
        <div class="mini-stage" id="mw-stage">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-family:var(--mono);font-size:10px">
                <div style="text-align:center;color:var(--text-dim)">🌐<br>请求</div>
                <div style="font-size:16px;color:var(--text-muted)">▶</div>
                <div id="mw-gate" style="text-align:center;background:rgba(234,179,8,.12);border:1px solid var(--yellow);border-radius:8px;padding:8px 10px;color:var(--yellow)">🛡️ middleware</div>
                <div style="font-size:16px;color:var(--text-muted)">▶</div>
                <div id="mw-dest" style="text-align:center;background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:8px;padding:8px 10px;color:var(--text-muted)">页面</div>
            </div>
        </div>
        <div class="mini-result" id="mw-result">点三种处理，看中间件如何决定请求去向</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._mwRun('next')">▶ 放行</button>
       <button class="btn-mini-action" onclick="MiniSimulators._mwRun('redirect')">▶ 重定向</button>
       <button class="btn-mini-action" onclick="MiniSimulators._mwRun('rewrite')">▶ 改写</button>`);
};
MiniSimulators._mwRun = function(mode) {
    const gate = document.getElementById('mw-gate');
    const dest = document.getElementById('mw-dest');
    if (gate) { gate.classList.add('node-flash'); setTimeout(() => gate.classList.remove('node-flash'), 500); }
    miniBall(document.getElementById('mw-stage'), { label: '▶', color: 'var(--blue)', dur: '0.7s', top: '50%' });
    const map = {
        next: { color: 'var(--green)', text: '→ /dashboard 页面', tip: '放行：return NextResponse.next()，请求原样进入目标页面' },
        redirect: { color: 'var(--pink)', text: '↪ 跳转到 /login', tip: '重定向：未登录时 redirect 到 /login，浏览器地址栏改变' },
        rewrite: { color: 'var(--purple)', text: '⇄ 内部改写到 /zh/home', tip: '改写：URL 不变，但内部渲染另一路由（如按地区改写）' }
    };
    const m = map[mode];
    setTimeout(() => {
        if (dest) { dest.style.borderStyle = 'solid'; dest.style.borderColor = m.color; dest.style.color = m.color; dest.innerHTML = `<span class="data-in">${m.text}</span>`; }
        miniSet('mw-result', m.tip + '。');
    }, 500);
};

// 认证与会话：登录发凭证 → 请求携带 → 服务端校验身份的闭环
MiniSimulators.preAuthFlow = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>认证与会话</b>闭环：登录成功后服务端<b>下发凭证</b>（token / session），之后每次请求<b>携带凭证</b>，服务端<b>校验身份</b>后才返回受保护数据。</p>
        <div class="mini-stage" id="auth2-stage">
            <div id="auth2-steps" style="display:flex;flex-direction:column;gap:6px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="auth2-result">点「走一遍登录」看凭证如何串起整个闭环</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._auth2Run()">▶ 走一遍登录</button>`);
};
MiniSimulators._auth2Run = function() {
    const box = document.getElementById('auth2-steps');
    if (box) box.innerHTML = '';
    const steps = [
        { t: '① 登录：POST /login { 账号, 密码 }', c: 'var(--blue)' },
        { t: '② 服务端校验通过 → 下发凭证 token', c: 'var(--green)' },
        { t: '③ 浏览器保存凭证（Cookie / 存储）', c: 'var(--purple)' },
        { t: '④ 请求受保护页：携带 token 一起发', c: 'var(--blue)' },
        { t: '⑤ 服务端校验 token → 确认身份 → 放行', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        if (box) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${s.c};border-radius:0 4px 4px 0;padding:6px 9px;color:${s.c}`;
            e.textContent = s.t;
            box.appendChild(e);
        }
        if (i === 1 || i === 3) miniBall(document.getElementById('auth2-stage'), { label: '🔑', color: 'var(--yellow)', dur: '0.7s', top: '50%' });
        miniSet('auth2-result', i === steps.length - 1 ? '闭环完成：凭证把「一次登录」延续成「后续请求都被信任」，无需每次重输密码。' : s.t.replace(/^[①②③④⑤]\s*/, '') + '。');
    }, i * 800));
};

// 乐观更新：未完成先更新 UI，成功保留 / 失败回滚
MiniSimulators.preOptimistic = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>乐观更新</b>：点击后<b>不等服务器</b>就先更新 UI（假设会成功），界面立刻有反馈。服务器<b>成功则保留</b>，<b>失败则回滚</b>到原值。</p>
        <div class="mini-stage" id="opt2-stage">
            <div style="text-align:center">
                <div id="opt2-heart" style="font-size:30px">🤍</div>
                <div style="font-family:var(--mono);font-size:12px;color:var(--text)">点赞数：<span id="opt2-count" style="color:var(--pink)">10</span></div>
                <div id="opt2-status" style="margin-top:6px;font-family:var(--mono);font-size:10px;color:var(--text-dim)">待操作</div>
            </div>
        </div>
        <div class="mini-result" id="opt2-result">分别试「成功」与「失败」，看乐观 UI 的不同结局</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._opt2Run(true)">▶ 点赞（服务器成功）</button>
       <button class="btn-mini-action" onclick="MiniSimulators._opt2Run(false)">▶ 点赞（服务器失败）</button>`);
};
MiniSimulators._opt2Run = function(success) {
    miniSet('opt2-count', '10');
    const heart = document.getElementById('opt2-heart');
    const status = document.getElementById('opt2-status');
    if (heart) { heart.textContent = '❤️'; heart.classList.add('bounce-in'); setTimeout(() => heart.classList.remove('bounce-in'), 400); }
    miniSet('opt2-count', '11');
    if (status) { status.textContent = '⏳ 乐观更新：UI 已 +1，请求发送中……'; status.style.color = 'var(--yellow)'; }
    miniSet('opt2-result', '① 不等服务器响应，先把红心点亮、计数 +1，用户立即看到反馈。');
    setTimeout(() => {
        if (success) {
            if (status) { status.textContent = '✓ 服务器确认成功，保留 11'; status.style.color = 'var(--green)'; }
            miniSet('opt2-result', '② 服务器返回成功 → 乐观结果被确认，计数保持 11。');
        } else {
            if (heart) heart.textContent = '🤍';
            miniSet('opt2-count', '10');
            if (status) { status.textContent = '✗ 服务器失败，回滚到 10'; status.style.color = 'var(--red)'; }
            const c = document.getElementById('opt2-count');
            if (c) { c.classList.add('node-flash'); setTimeout(() => c.classList.remove('node-flash'), 500); }
            miniSet('opt2-result', '② 服务器返回失败 → 撤销乐观更新，红心与计数回滚到原来的 10。');
        }
    }, 1200);
};

// 路由器缓存：客户端缓存已访问路由，再次导航直接命中更快
MiniSimulators.preRouterCache = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>路由器缓存</b>：客户端把已访问过的路由结果<b>缓存</b>在内存。再次导航到同一路由时<b>直接命中缓存</b>，无需重新请求，切换近乎瞬间完成。</p>
        <div class="mini-stage" id="rc-stage">
            <div id="rc-log" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:10px;min-height:60px"></div>
            <div style="margin-top:6px;font-family:var(--mono);font-size:10px;color:var(--text-dim)">缓存中的路由：<span id="rc-cache" style="color:var(--purple)">（空）</span></div>
        </div>
        <div class="mini-result" id="rc-result">连点同一路由两次，对比首次与再次的快慢</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._rcVisit('/about')">▶ 导航 /about</button>
       <button class="btn-mini-action" onclick="MiniSimulators._rcVisit('/posts')">▶ 导航 /posts</button>
       <button class="btn-mini-action" onclick="MiniSimulators._rcReset()">▶ 清空缓存</button>`);
};
MiniSimulators._rcCache = [];
MiniSimulators._rcVisit = function(route) {
    const log = document.getElementById('rc-log');
    const cached = MiniSimulators._rcCache.includes(route);
    const e = document.createElement('div');
    e.className = 'data-in';
    if (cached) {
        e.style.cssText = 'border-left:3px solid var(--green);border-radius:0 4px 4px 0;padding:5px 8px;background:rgba(34,197,94,.12);color:var(--green)';
        e.textContent = `${route} ⚡ 命中缓存（~5ms，瞬间显示）`;
        miniSet('rc-result', `再次导航 ${route}：直接命中路由器缓存，无网络请求，几乎瞬间完成。`);
    } else {
        e.style.cssText = 'border-left:3px solid var(--yellow);border-radius:0 4px 4px 0;padding:5px 8px;background:rgba(234,179,8,.12);color:var(--yellow)';
        e.textContent = `${route} ⏳ 未缓存，请求服务器（~600ms）→ 写入缓存`;
        MiniSimulators._rcCache.push(route);
        miniBall(document.getElementById('rc-stage'), { label: '⬇', color: 'var(--yellow)', dur: '0.8s', top: '30%' });
        miniSet('rc-result', `首次导航 ${route}：需向服务器请求，结果存入缓存供下次复用。`);
    }
    if (log) log.appendChild(e);
    miniSet('rc-cache', MiniSimulators._rcCache.length ? MiniSimulators._rcCache.join(' , ') : '（空）');
};
MiniSimulators._rcReset = function() {
    MiniSimulators._rcCache = [];
    const log = document.getElementById('rc-log');
    if (log) log.innerHTML = '';
    miniSet('rc-cache', '（空）');
    miniSet('rc-result', '缓存已清空：下次导航任何路由都会重新请求服务器。');
};

// DOM 树与 Portal：组件在 A 处声明，真实 DOM 渲染到 overlay 根
MiniSimulators.preDomPortal = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>Portal</b> 让组件在 React 树里仍属于父组件，但真实 DOM 被渲染到<b>另一个节点</b>（如 body 下的 overlay 根）。这样弹窗能<b>脱离父级</b>的 overflow / z-index 层叠限制。</p>
        <div class="mini-stage" id="portal-stage">
            <div style="display:flex;gap:10px">
                <div style="flex:1">
                    <div style="font-size:10px;color:var(--text-dim);margin-bottom:3px">父容器 #card（overflow:hidden）</div>
                    <div id="portal-parent" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:10px;min-height:60px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">&lt;Modal /&gt; 组件在此声明</div>
                </div>
                <div style="flex:1">
                    <div style="font-size:10px;color:var(--text-dim);margin-bottom:3px">body &gt; #overlay-root</div>
                    <div id="portal-root" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:10px;min-height:60px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">空</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="portal-result">点「打开弹窗」看真实 DOM 渲染到哪个节点</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._portalRun()">▶ 用 Portal 打开弹窗</button>
       <button class="btn-mini-action" onclick="MiniSimulators._portalReset()">▶ 关闭</button>`);
};
MiniSimulators._portalRun = function() {
    const root = document.getElementById('portal-root');
    const parent = document.getElementById('portal-parent');
    if (parent) { parent.classList.add('node-flash'); setTimeout(() => parent.classList.remove('node-flash'), 500); }
    miniBall(document.getElementById('portal-stage'), { label: '⇲', color: 'var(--purple)', dur: '0.9s', top: '50%' });
    miniSet('portal-result', '① <Modal /> 在父组件 #card 里声明（React 树父子关系不变）');
    setTimeout(() => {
        if (root) { root.style.borderStyle = 'solid'; root.style.borderColor = 'var(--purple)'; root.style.color = 'var(--purple)'; root.innerHTML = '<span class="bounce-in">✓ 弹窗真实 DOM 挂这里<br>（脱离父级 overflow / z-index）</span>'; }
        miniSet('portal-result', '② createPortal 把真实 DOM 渲染进 #overlay-root —— 弹窗不再被父容器裁剪或压住。');
    }, 900);
};
MiniSimulators._portalReset = function() {
    const root = document.getElementById('portal-root');
    if (root) { root.style.borderStyle = 'dashed'; root.style.borderColor = 'var(--border)'; root.style.color = 'var(--text-muted)'; root.innerHTML = '空'; }
    miniSet('portal-result', '弹窗已关闭，overlay 根恢复为空。');
};

// Markdown 与内容解析：front-matter + 正文 解析渲染成页面
MiniSimulators.preMarkdown = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>Markdown 解析</b>：.md 顶部的 <b>front-matter</b>（--- 之间的元数据）被解析成对象，正文里 <b># 标题</b> 转 &lt;h1&gt;、<b>**粗体**</b> 转 &lt;b&gt;，渲染成页面。</p>
        <div class="mini-stage" id="md-stage">
            <div style="display:flex;gap:10px">
                <div style="flex:1">
                    <div style="font-size:10px;color:var(--text-dim);margin-bottom:3px">post.md 源文件</div>
                    <pre id="md-src" style="margin:0;background:#050709;border-radius:6px;padding:8px;font-family:var(--mono);font-size:9px;color:var(--text-dim);white-space:pre-wrap">---
title: 你好
---
# 标题
这是 **粗体** 文本</pre>
                </div>
                <div style="flex:1">
                    <div style="font-size:10px;color:var(--text-dim);margin-bottom:3px">渲染出的页面</div>
                    <div id="md-out" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:8px;min-height:60px;font-size:11px;color:var(--text-muted)">等待解析……</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="md-result">点「解析渲染」看 Markdown 如何变成页面 HTML</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._mdRun()">▶ 解析渲染</button>`);
};
MiniSimulators._mdRun = function() {
    const out = document.getElementById('md-out');
    if (out) { out.innerHTML = ''; out.style.borderStyle = 'dashed'; out.style.borderColor = 'var(--border)'; }
    miniSet('md-result', '① 提取 front-matter：{ title: "你好" } 作为页面元数据');
    setTimeout(() => {
        if (out) out.innerHTML = '<div class="data-in" style="font-size:9px;color:var(--green)">meta = { title: "你好" }</div>';
        miniBall(document.getElementById('md-stage'), { label: 'md', color: 'var(--blue)', dur: '0.8s', top: '50%' });
    }, 200);
    setTimeout(() => {
        if (out) out.innerHTML += '<h1 class="bounce-in" style="margin:6px 0 2px;font-size:15px;color:var(--blue)">标题</h1>';
        miniSet('md-result', '② 正文 # 标题 → 转成 <h1>标题</h1>');
    }, 1000);
    setTimeout(() => {
        if (out) { out.innerHTML += '<div class="data-in" style="color:var(--text)">这是 <b style="color:var(--yellow)">粗体</b> 文本</div>'; out.style.borderStyle = 'solid'; out.style.borderColor = 'var(--green)'; }
        miniSet('md-result', '③ **粗体** → 转成 <b>粗体</b>，整篇 Markdown 渲染为页面 HTML。');
    }, 1800);
};

// NoSQL 文档数据库：集合存 JSON 文档，对比 SQL 表的固定结构
MiniSimulators.preNoSql = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>NoSQL 文档库</b>（如 MongoDB）用 <b>集合 collection</b> 存一个个 <b>JSON 文档</b>，各文档字段可不同（弹性结构）；而 <b>SQL 表</b>要求每行列结构<b>固定</b>。</p>
        <div class="mini-stage" id="nosql-stage">
            <div style="display:flex;gap:10px">
                <div style="flex:1">
                    <div style="font-size:10px;color:var(--green);text-align:center;margin-bottom:3px">SQL 表 users（固定列）</div>
                    <div id="nosql-sql" style="background:rgba(0,0,0,.3);border:1px solid var(--green);border-radius:6px;padding:6px;font-family:var(--mono);font-size:9px;color:var(--text-muted);min-height:64px">id | name | age<br>—————————<br>等待插入……</div>
                </div>
                <div style="flex:1">
                    <div style="font-size:10px;color:var(--yellow);text-align:center;margin-bottom:3px">Mongo 集合 users（文档）</div>
                    <div id="nosql-doc" style="background:rgba(0,0,0,.3);border:1px solid var(--yellow);border-radius:6px;padding:6px;font-family:var(--mono);font-size:9px;color:var(--text-muted);min-height:64px">等待插入……</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="nosql-result">点「插入两条」看文档库如何容纳结构不同的数据</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._nosqlRun()">▶ 插入两条数据</button>`);
};
MiniSimulators._nosqlRun = function() {
    const sql = document.getElementById('nosql-sql');
    const doc = document.getElementById('nosql-doc');
    if (sql) sql.innerHTML = 'id | name | age<br>—————————';
    if (doc) doc.innerHTML = '';
    miniSet('nosql-result', '① 插入第 1 条：两边都正常存下 { name, age }');
    setTimeout(() => {
        if (sql) sql.innerHTML += '<div class="data-in" style="color:var(--green)">1 | Leo | 25</div>';
        if (doc) doc.innerHTML += '<div class="data-in" style="color:var(--yellow)">{ _id:1, name:"Leo", age:25 }</div>';
        miniBall(document.getElementById('nosql-stage'), { label: '＋', color: 'var(--blue)', dur: '0.7s', top: '50%' });
    }, 300);
    setTimeout(() => {
        miniSet('nosql-result', '② 插入第 2 条：多了 hobbies 字段 —— SQL 表需先改表结构，文档库直接存。');
    }, 1100);
    setTimeout(() => {
        if (sql) sql.innerHTML += '<div class="data-in" style="color:var(--red)">2 | Mia | ?  ✗ 多出的 hobbies 列放不下</div>';
        if (doc) doc.innerHTML += '<div class="data-in" style="color:var(--yellow)">{ _id:2, name:"Mia", hobbies:["JS"] } ✓</div>';
        miniSet('nosql-result', '对比：SQL 列结构固定，加字段要先改表；NoSQL 文档各自带不同字段，天然弹性。');
    }, 1400);
};

// 导出到全局，供 app.js 渲染前置知识小模拟器
if (typeof window !== 'undefined') window.MiniSimulators = MiniSimulators;
