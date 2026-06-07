/**
 * 模块一 · React 基础（复习）—— 主面板模拟器
 *
 * 对应课程章节：第 2 章（React 复习课，Maximilian 范畴）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染「机制动画」。
 *
 * 约定（与算法范例一致）：
 *   - 所有定时器使用 Utils.State.setTimeout，禁止裸 setTimeout。
 *   - 所有延时数值必须包 spd()。
 *   - 所有 DOM 访问用 if ($('xxx')) 防御。
 *   - 每步 explain + 改 DOM + codeHL（行号落在 codes/code-1-react.js 对应代码真实行内）。
 *   - 结尾最后一个 setTimeout 内调用 State.setRunning(mod, false)。
 *   - 画「机制」而非装饰小球：SPA 只换内容区 / state 变触发重渲染 / props 父→子 /
 *     Context 跨层供给 / 列表 map 成多节点 / useEffect 挂载后副作用时序。
 *
 * 公共助手 spd / viz / setMetrics / codeHL 定义在 simulators-common.js（先加载）。
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== 1. React 是什么 & SPA 原理 ====================
Simulators.reactWhat = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== React 是什么 & SPA 原理 =====', 'info');
    explain('React 是「声明式」UI 库：你描述 UI 长什么样，React 负责更新真实 DOM。', 'info');
    setMetrics('0', '首屏', '-');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:10px">
            <div style="border:1px solid var(--border);border-radius:10px;overflow:hidden">
                <div style="display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.35);padding:8px 12px">
                    <span style="color:var(--red)">●</span><span style="color:var(--yellow)">●</span><span style="color:var(--green)">●</span>
                    <div id="rw-url" style="flex:1;margin-left:8px;background:var(--bg);border:1px solid var(--border);border-radius:6px;padding:4px 10px;font-family:var(--mono);font-size:12px;color:var(--text-dim)">https://app.dev/</div>
                    <div id="rw-spinner" style="font-size:12px;color:var(--text-muted)">●</div>
                </div>
                <div style="display:flex;min-height:120px">
                    <div style="width:120px;border-right:1px solid var(--border);padding:10px;display:flex;flex-direction:column;gap:6px">
                        <div id="rw-nav-home" class="rw-nav" style="background:rgba(0,229,255,.15);color:var(--blue);border-radius:6px;padding:6px;font-size:12px;text-align:center;cursor:default">🏠 Home</div>
                        <div id="rw-nav-about" class="rw-nav" style="background:rgba(0,0,0,.3);color:var(--text-dim);border-radius:6px;padding:6px;font-size:12px;text-align:center">ℹ️ About</div>
                    </div>
                    <div id="rw-root" style="flex:1;padding:14px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:6px">
                        <div style="font-size:10px;color:var(--text-muted);font-family:var(--mono)">&lt;div id="root"&gt;（React 接管的唯一挂载点）</div>
                        <div id="rw-view" style="font-size:18px;color:var(--text);transition:all .3s">⚛️ Home 页面</div>
                    </div>
                </div>
            </div>
            <div id="rw-diff" style="display:none;gap:10px">
                <div style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">旧虚拟 DOM</div>
                    <div id="rw-old" style="font-family:var(--mono);font-size:12px;color:var(--text)">&lt;h1&gt;Home 页面&lt;/h1&gt;</div>
                </div>
                <div style="display:flex;align-items:center;color:var(--purple);font-size:18px">⇄</div>
                <div style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">新虚拟 DOM</div>
                    <div id="rw-new" style="font-family:var(--mono);font-size:12px;color:var(--text)">&lt;h1&gt;About 页面&lt;/h1&gt;</div>
                </div>
            </div>
            <div id="rw-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备：浏览器首次加载页面...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 首屏：浏览器一次性下载 HTML + JS，React 用 createRoot 把 App 渲染进 #root。', 'info');
        codeHL([10, 11]);
        if ($('rw-root')) $('rw-root').classList.add('cpu-flash');
        if ($('rw-status')) $('rw-status').textContent = '首屏加载完成：React 已接管 #root 的渲染';
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 组件就是返回 JSX 的函数 —— App() 返回当前视图的「描述」，而非直接操作 DOM。', 'info');
        codeHL([5, 6, 7]);
        if ($('rw-status')) $('rw-status').textContent = '组件 App() 返回 JSX，描述「UI 应该长什么样」';
        setMetrics('2');
    }, spd(1500));

    State.setTimeout(() => {
        explain('③ 点击 About：SPA 不向服务器要新 HTML、不整页刷新，只在客户端切换 #root 的内容。', 'success');
        codeHL([5, 6, 7]);
        if ($('rw-nav-home')) { $('rw-nav-home').style.background = 'rgba(0,0,0,.3)'; $('rw-nav-home').style.color = 'var(--text-dim)'; }
        if ($('rw-nav-about')) { $('rw-nav-about').style.background = 'rgba(0,229,255,.15)'; $('rw-nav-about').style.color = 'var(--blue)'; }
        if ($('rw-url')) $('rw-url').textContent = 'https://app.dev/about';
        if ($('rw-view')) { $('rw-view').textContent = 'ℹ️ About 页面'; $('rw-view').classList.add('bounce-in'); }
        if ($('rw-status')) $('rw-status').textContent = 'URL 变了，但页面没有白屏刷新 —— 这就是 SPA';
        setMetrics('3', '切换');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ React 用「虚拟 DOM」对比新旧描述的差异（diff），只更新真正变化的真实 DOM 节点。', 'info');
        codeHL([13, 14]);
        if ($('rw-diff')) $('rw-diff').style.display = 'flex';
        if ($('rw-new')) $('rw-new').style.color = 'var(--pink)';
        if ($('rw-status')) $('rw-status').textContent = 'diff：只有 <h1> 文本变了，就只补这一处，不重建整棵树';
        setMetrics('4', 'diff');
    }, spd(4000));

    State.setTimeout(() => {
        explain('✓ 小结：React = 声明式 + 虚拟 DOM 差异更新；SPA = 客户端切视图，不整页刷新。', 'success');
        if ($('rw-status')) $('rw-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(5400));
};

// ==================== 2. 创建项目 & 工程结构 ====================
Simulators.reactProject = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 创建项目 & 工程结构 =====', 'info');
    explain('用脚手架（Vite）一条命令生成标准工程，再看入口如何把根组件挂上页面。', 'info');
    setMetrics('0', '脚手架', '-');

    viz(`
        <div style="display:grid;grid-template-columns:1.1fr 1fr;gap:14px;padding:10px">
            <div style="border:1px solid var(--border);border-radius:10px;overflow:hidden">
                <div style="background:rgba(0,0,0,.4);padding:6px 10px;font-size:11px;color:var(--text-dim);font-family:var(--mono)">⌨ 终端</div>
                <div id="rp-term" style="padding:10px;font-family:var(--mono);font-size:11px;color:var(--green);min-height:70px;line-height:1.8"></div>
                <div style="background:rgba(0,0,0,.25);padding:6px 10px;font-size:11px;color:var(--text-dim);font-family:var(--mono)">📁 工程结构</div>
                <div id="rp-tree" style="padding:10px;font-family:var(--mono);font-size:11px;line-height:1.9;color:var(--text-muted)">
                    <div id="rp-f-html">📄 index.html</div>
                    <div id="rp-f-pkg">📄 package.json</div>
                    <div id="rp-f-src">📁 src/</div>
                    <div id="rp-f-main" style="padding-left:16px">📄 main.jsx</div>
                    <div id="rp-f-app" style="padding-left:16px">📄 App.jsx</div>
                </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px">
                <div style="font-size:11px;color:var(--text-dim)">挂载链路（入口 → 根组件 → 页面）</div>
                <div id="rp-chain-main" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;transition:all .3s">📄 main.jsx<br><small style="color:var(--text-muted)">createRoot(#root).render(&lt;App/&gt;)</small></div>
                <div style="text-align:center;color:var(--purple)">↓</div>
                <div id="rp-chain-app" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;transition:all .3s">⚛️ &lt;App /&gt; 根组件</div>
                <div style="text-align:center;color:var(--purple)">↓</div>
                <div id="rp-chain-dom" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;transition:all .3s">🌐 &lt;div id="root"&gt;（index.html）</div>
            </div>
        </div>
        <div id="rp-status" style="margin:0 10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备执行脚手架命令...</div>
    `);

    State.setTimeout(() => {
        explain('① 脚手架命令：create vite 生成模板，install 装依赖，dev 启动开发服务器。', 'info');
        codeHL([1, 2, 3]);
        if ($('rp-term')) $('rp-term').innerHTML = '$ npm create vite@latest my-app -- --template react';
        if ($('rp-status')) $('rp-status').textContent = '运行脚手架，生成项目骨架...';
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 生成的工程结构：唯一 index.html、package.json（依赖/脚本）、src 源码目录。', 'info');
        codeHL([6, 7, 8, 9]);
        ['rp-f-html', 'rp-f-pkg', 'rp-f-src'].forEach((id, i) => State.setTimeout(() => {
            if ($(id)) { $(id).style.color = 'var(--text)'; $(id).classList.add('data-in'); }
        }, i * spd(180)));
        if ($('rp-term')) $('rp-term').innerHTML += '<br>✓ 模板已生成';
        if ($('rp-status')) $('rp-status').textContent = 'index.html 里只有一个 <div id="root">，是 React 的挂载点';
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ src 下的两个核心文件：main.jsx（入口）与 App.jsx（根组件）。', 'info');
        codeHL([10, 11]);
        ['rp-f-main', 'rp-f-app'].forEach((id, i) => State.setTimeout(() => {
            if ($(id)) { $(id).style.color = 'var(--blue)'; $(id).classList.add('data-in'); }
        }, i * spd(180)));
        if ($('rp-status')) $('rp-status').textContent = 'main.jsx 是程序入口，App.jsx 是组件树的根';
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 入口 main.jsx：import 根组件与样式，createRoot 拿到 #root 节点。', 'info');
        codeHL([14, 15, 16, 17]);
        if ($('rp-chain-main')) { $('rp-chain-main').style.borderColor = 'var(--blue)'; $('rp-chain-main').style.background = 'rgba(0,229,255,.12)'; }
        if ($('rp-status')) $('rp-status').textContent = 'main.jsx 把各模块 import 进来，准备挂载';
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ render(<App/>)：把根组件渲染进 #root，整棵组件树就此长出来。', 'success');
        codeHL([19, 20, 21, 22, 23]);
        if ($('rp-chain-app')) { $('rp-chain-app').style.borderColor = 'var(--purple)'; $('rp-chain-app').style.background = 'rgba(168,85,247,.12)'; }
        if ($('rp-chain-dom')) { $('rp-chain-dom').style.borderColor = 'var(--green)'; $('rp-chain-dom').style.background = 'rgba(34,197,94,.12)'; }
        if ($('rp-term')) $('rp-term').innerHTML += '<br>$ npm run dev → http://localhost:5173';
        if ($('rp-status')) $('rp-status').textContent = '✓ App 已挂载到页面，开发服务器运行中';
        setMetrics('5', '运行中');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 小结：脚手架给你标准结构；main.jsx 是唯一入口，把 App 挂到 #root。', 'success');
        State.setRunning(mod, false);
    }, spd(6600));
};

// ==================== 3. 组件与 JSX、动态值 ====================
Simulators.componentsJsx = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 组件与 JSX、动态值 =====', 'info');
    explain('组件是返回 JSX 的函数；JSX 用 {} 嵌入动态值，最终编译为 createElement 调用。', 'info');
    setMetrics('0', 'JSX', '-');

    viz(`
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:10px">
            <div style="border:1px solid var(--blue);border-radius:10px;padding:12px">
                <div style="font-size:12px;color:var(--blue);margin-bottom:10px">📝 组件函数（含 JSX 模板）</div>
                <div style="font-family:var(--mono);font-size:12px;line-height:2;color:var(--text)">
                    <div id="cj-var1" style="transition:all .3s">const <span style="color:var(--yellow)">userName</span> = 'Max'</div>
                    <div id="cj-var2" style="transition:all .3s">const <span style="color:var(--yellow)">hour</span> = 9</div>
                    <div style="margin-top:8px;color:var(--text-dim)">return (</div>
                    <div id="cj-j1" style="padding-left:14px;transition:all .3s">&lt;h2&gt;你好，<span style="color:var(--pink)">{userName}</span>！&lt;/h2&gt;</div>
                    <div id="cj-j2" style="padding-left:14px;transition:all .3s">&lt;p&gt;现在是 <span style="color:var(--pink)">{hour}</span> 点&lt;/p&gt;</div>
                    <div id="cj-j3" style="padding-left:14px;transition:all .3s">&lt;p&gt;<span style="color:var(--pink)">{hour&lt;12?'上午好':'下午好'}</span>&lt;/p&gt;</div>
                    <div style="color:var(--text-dim)">)</div>
                </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:10px">
                <div style="border:1px solid var(--purple);border-radius:10px;padding:12px">
                    <div style="font-size:12px;color:var(--purple);margin-bottom:8px">⚙ 编译为 createElement</div>
                    <div id="cj-compile" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);min-height:40px;line-height:1.8">等待编译...</div>
                </div>
                <div style="border:1px solid var(--green);border-radius:10px;padding:12px">
                    <div style="font-size:12px;color:var(--green);margin-bottom:8px">🖥️ 渲染结果</div>
                    <div id="cj-render" style="min-height:70px;display:flex;flex-direction:column;gap:6px;justify-content:center"></div>
                </div>
            </div>
        </div>
        <div id="cj-status" style="margin:0 10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备渲染组件...</div>
    `);

    State.setTimeout(() => {
        explain('① 组件是首字母大写、返回 JSX 的函数；函数体里先准备普通 JS 变量。', 'info');
        codeHL([1, 2, 3, 4]);
        if ($('cj-var1')) $('cj-var1').classList.add('cpu-flash');
        if ($('cj-var2')) $('cj-var2').classList.add('cpu-flash');
        if ($('cj-status')) $('cj-status').textContent = 'userName = "Max"，hour = 9（组件作用域内的普通变量）';
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② JSX 看起来像 HTML，实际是 JS 表达式；用 {} 把动态值插进标签里。', 'info');
        codeHL([6, 7, 8, 9]);
        if ($('cj-j1')) { $('cj-j1').style.background = 'rgba(236,72,153,.12)'; }
        if ($('cj-j2')) { $('cj-j2').style.background = 'rgba(236,72,153,.12)'; }
        if ($('cj-status')) $('cj-status').textContent = '{} 内可放任意 JS 表达式：变量、运算、三元判断';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ {} 求值：userName→"Max"，hour→9，hour<12 三元→"上午好"。', 'info');
        codeHL([10, 11, 12]);
        if ($('cj-j3')) { $('cj-j3').style.background = 'rgba(236,72,153,.12)'; }
        if ($('cj-status')) $('cj-status').textContent = '动态值被求值后填入 JSX 模板对应位置';
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ JSX 被编译器转成 React.createElement(...) 调用，生成「元素描述」对象。', 'info');
        codeHL([17, 18]);
        if ($('cj-compile')) $('cj-compile').innerHTML = "React.createElement('h2', null, '你好，Max！')<br>React.createElement('p', null, '现在是 9 点')";
        if ($('cj-status')) $('cj-status').textContent = 'JSX 只是 createElement 的语法糖';
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ React 据此渲染真实 DOM —— 动态值已落到页面上。', 'success');
        codeHL([19]);
        if ($('cj-render')) $('cj-render').innerHTML = '<div style="font-size:16px;color:var(--text)">你好，Max！</div><div style="color:var(--text-dim)">现在是 9 点</div><div style="color:var(--text-dim)">上午好</div>';
        if ($('cj-status')) $('cj-status').textContent = '✓ 组件渲染完成（动态值已生效）';
        setMetrics('5', '完成');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 小结：组件=返回 JSX 的函数；{} 嵌动态值；JSX→createElement→真实 DOM。', 'success');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== 4. props 与组件复用 ====================
Simulators.propsReuse = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== props 与组件复用 =====', 'info');
    explain('父组件把数据通过属性（props）传给子组件；同一组件配不同 props 即可多处复用。', 'info');
    setMetrics('0', '父→子', '-');

    viz(`
        <div style="display:flex;flex-direction:column;gap:14px;padding:10px">
            <div id="pr-parent" style="border:1px solid var(--purple);border-radius:10px;padding:12px;transition:all .3s">
                <div style="font-size:12px;color:var(--purple);margin-bottom:10px">📦（父）App —— 数据源</div>
                <div style="display:flex;gap:12px;justify-content:center">
                    <div id="pr-data-1" style="background:rgba(168,85,247,.12);border:1px dashed var(--purple);border-radius:8px;padding:8px 12px;font-family:var(--mono);font-size:12px">name="Max" role="讲师"</div>
                    <div id="pr-data-2" style="background:rgba(168,85,247,.12);border:1px dashed var(--purple);border-radius:8px;padding:8px 12px;font-family:var(--mono);font-size:12px">name="Lin" role="学员"</div>
                </div>
            </div>
            <div style="display:flex;justify-content:space-around;color:var(--blue);font-size:13px">
                <span id="pr-flow-1" style="opacity:.25;transition:all .3s">⬇ props 下传</span>
                <span id="pr-flow-2" style="opacity:.25;transition:all .3s">⬇ props 下传</span>
            </div>
            <div style="display:flex;gap:14px;justify-content:center">
                <div id="pr-child-1" style="flex:1;max-width:200px;border:1px solid var(--border);border-radius:10px;padding:12px;transition:all .3s">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">&lt;UserCard /&gt; 实例 1</div>
                    <div style="font-size:15px;color:var(--text-muted)" id="pr-c1-name">{props.name}</div>
                    <div style="font-size:12px;color:var(--text-muted)" id="pr-c1-role">{props.role}</div>
                </div>
                <div id="pr-child-2" style="flex:1;max-width:200px;border:1px solid var(--border);border-radius:10px;padding:12px;transition:all .3s">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">&lt;UserCard /&gt; 实例 2</div>
                    <div style="font-size:15px;color:var(--text-muted)" id="pr-c2-name">{props.name}</div>
                    <div style="font-size:12px;color:var(--text-muted)" id="pr-c2-role">{props.role}</div>
                </div>
            </div>
            <div id="pr-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备：父组件持有两份数据...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 子组件 UserCard 用 props 形参接收外部数据，再渲染到 JSX 里。', 'info');
        codeHL([2, 3, 4, 5, 6]);
        if ($('pr-status')) $('pr-status').textContent = 'UserCard(props)：读取 props.name / props.role';
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 父组件 App 在 JSX 里同一个组件写两次，分别传入不同属性值。', 'info');
        codeHL([17, 18, 19, 20, 21]);
        if ($('pr-parent')) $('pr-parent').classList.add('cpu-flash');
        if ($('pr-data-1')) $('pr-data-1').style.background = 'rgba(168,85,247,.25)';
        if ($('pr-data-2')) $('pr-data-2').style.background = 'rgba(168,85,247,.25)';
        if ($('pr-status')) $('pr-status').textContent = '<UserCard name="Max" .../> 与 <UserCard name="Lin" .../>';
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 数据单向流动：从父往子下传第一份 props（Max / 讲师）。', 'info');
        codeHL([19]);
        if ($('pr-flow-1')) $('pr-flow-1').style.opacity = '1';
        if ($('pr-child-1')) { $('pr-child-1').style.borderColor = 'var(--blue)'; $('pr-child-1').style.background = 'rgba(0,229,255,.08)'; }
        if ($('pr-c1-name')) { $('pr-c1-name').textContent = 'Max'; $('pr-c1-name').style.color = 'var(--text)'; }
        if ($('pr-c1-role')) { $('pr-c1-role').textContent = '讲师'; $('pr-c1-role').style.color = 'var(--text-dim)'; }
        if ($('pr-status')) $('pr-status').textContent = '实例 1 收到 props：name=Max, role=讲师';
        setMetrics('3');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 同一个组件收到第二份 props（Lin / 学员），渲染出不同内容 —— 这就是复用。', 'success');
        codeHL([20]);
        if ($('pr-flow-2')) $('pr-flow-2').style.opacity = '1';
        if ($('pr-child-2')) { $('pr-child-2').style.borderColor = 'var(--green)'; $('pr-child-2').style.background = 'rgba(34,197,94,.08)'; }
        if ($('pr-c2-name')) { $('pr-c2-name').textContent = 'Lin'; $('pr-c2-name').style.color = 'var(--text)'; }
        if ($('pr-c2-role')) { $('pr-c2-role').textContent = '学员'; $('pr-c2-role').style.color = 'var(--text-dim)'; }
        if ($('pr-status')) $('pr-status').textContent = '实例 2 收到 props：name=Lin, role=学员';
        setMetrics('4');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ props 是只读的：子组件不能改它，数据流是「自上而下」的单向流。', 'warn');
        codeHL([11, 12, 13]);
        if ($('pr-status')) $('pr-status').textContent = 'props 只读：子组件渲染它，但不修改它';
        setMetrics('5');
    }, spd(5200));

    State.setTimeout(() => {
        explain('✓ 小结：props 让组件可配置、可复用；数据单向自父流向子。', 'success');
        State.setRunning(mod, false);
    }, spd(6400));
};

// ==================== 5. CSS Modules 样式作用域 ====================
Simulators.cssModulesReact = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== CSS Modules 样式作用域 =====', 'info');
    explain('*.module.css 让类名局部作用域化：编译期改写成唯一类名，避免全局冲突。', 'info');
    setMetrics('0', '作用域', '-');

    viz(`
        <div style="display:flex;flex-direction:column;gap:14px;padding:10px">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
                <div style="border:1px solid var(--yellow);border-radius:10px;padding:12px">
                    <div style="font-size:12px;color:var(--yellow);margin-bottom:8px">📄 Button.module.css</div>
                    <div id="cm-css" style="font-family:var(--mono);font-size:12px;color:var(--text);line-height:1.9">.button { ... }</div>
                </div>
                <div style="border:1px solid var(--blue);border-radius:10px;padding:12px">
                    <div style="font-size:12px;color:var(--blue);margin-bottom:8px">📄 Button.jsx</div>
                    <div id="cm-jsx" style="font-family:var(--mono);font-size:12px;color:var(--text);line-height:1.9">
                        import styles from './Button.module.css'<br>
                        &lt;button className={<span style="color:var(--pink)">styles.button</span>}&gt;
                    </div>
                </div>
            </div>
            <div style="text-align:center;color:var(--purple);font-size:13px">⚙ 编译时：本地类名 → 唯一类名</div>
            <div style="display:flex;gap:14px;justify-content:center">
                <div id="cm-out-1" style="flex:1;max-width:220px;border:1px solid var(--border);border-radius:10px;padding:12px;text-align:center;transition:all .3s">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">Button 组件</div>
                    <div id="cm-cls-1" style="font-family:var(--mono);font-size:11px;color:var(--text-muted)">class="?"</div>
                </div>
                <div id="cm-out-2" style="flex:1;max-width:220px;border:1px solid var(--border);border-radius:10px;padding:12px;text-align:center;transition:all .3s">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">另一个组件（也写 .button）</div>
                    <div id="cm-cls-2" style="font-family:var(--mono);font-size:11px;color:var(--text-muted)">class="?"</div>
                </div>
            </div>
            <div id="cm-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备：两个组件都写了 .button...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 文件名以 .module.css 结尾即开启「局部作用域」模式。', 'info');
        codeHL([1, 2, 3, 4, 5, 6]);
        if ($('cm-css')) $('cm-css').innerHTML = '.button {<br>&nbsp;&nbsp;padding: 8px 16px;<br>&nbsp;&nbsp;background: #00e5ff;<br>}';
        if ($('cm-status')) $('cm-status').textContent = 'Button.module.css 里定义了类 .button';
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 在 JSX 里把它当对象 import 进来，用 styles.button 引用类名。', 'info');
        codeHL([8, 9]);
        if ($('cm-jsx')) $('cm-jsx').classList.add('cpu-flash');
        if ($('cm-status')) $('cm-status').textContent = 'import styles → className={styles.button}';
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 编译期：构建工具把 .button 改写成「文件名+哈希」的唯一类名。', 'info');
        codeHL([11, 12]);
        if ($('cm-out-1')) { $('cm-out-1').style.borderColor = 'var(--green)'; $('cm-out-1').style.background = 'rgba(34,197,94,.08)'; }
        if ($('cm-cls-1')) { $('cm-cls-1').innerHTML = 'class="Button_button__a1b2"'; $('cm-cls-1').style.color = 'var(--green)'; }
        if ($('cm-status')) $('cm-status').textContent = 'styles.button → "Button_button__a1b2"（唯一）';
        setMetrics('3');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 另一个组件即使也写 .button，会被改写成不同的唯一类名，互不冲突。', 'success');
        codeHL([15, 16]);
        if ($('cm-out-2')) { $('cm-out-2').style.borderColor = 'var(--blue)'; $('cm-out-2').style.background = 'rgba(0,229,255,.08)'; }
        if ($('cm-cls-2')) { $('cm-cls-2').innerHTML = 'class="Card_button__9f7e"'; $('cm-cls-2').style.color = 'var(--blue)'; }
        if ($('cm-status')) $('cm-status').textContent = '两个 .button 互相隔离 —— 全局不再打架';
        setMetrics('4');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ 这就是「样式作用域隔离」：每个组件的样式只作用于自己。', 'info');
        codeHL([17, 18, 19]);
        if ($('cm-status')) $('cm-status').textContent = '组件级样式隔离，告别命名冲突';
        setMetrics('5');
    }, spd(5200));

    State.setTimeout(() => {
        explain('✓ 小结：.module.css + styles.xxx → 编译为唯一类名，实现组件级样式作用域。', 'success');
        State.setRunning(mod, false);
    }, spd(6400));
};

// ==================== 6. 事件处理 ====================
Simulators.eventsReact = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 事件处理 =====', 'info');
    explain('用 onClick 等合成事件绑定函数；关键：传「函数引用」，不要传调用结果。', 'info');
    setMetrics('0', '事件', '-');

    viz(`
        <div style="display:flex;flex-direction:column;gap:14px;padding:10px">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
                <div id="ev-wrong" style="border:1px solid var(--border);border-radius:10px;padding:12px;transition:all .3s">
                    <div style="font-size:12px;color:var(--red);margin-bottom:8px">✗ 错误：onClick={handleClick()}</div>
                    <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.8">渲染时立即执行了函数，<br>把「返回值」当成了处理器</div>
                </div>
                <div id="ev-right" style="border:1px solid var(--border);border-radius:10px;padding:12px;transition:all .3s">
                    <div style="font-size:12px;color:var(--green);margin-bottom:8px">✓ 正确：onClick={handleClick}</div>
                    <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.8">传函数引用，<br>等到点击时 React 才调用它</div>
                </div>
            </div>
            <div style="border:1px solid var(--blue);border-radius:10px;padding:16px;text-align:center">
                <div style="font-size:11px;color:var(--text-dim);margin-bottom:10px">交互区（点击触发事件流）</div>
                <div id="ev-btn" style="display:inline-block;background:var(--blue);color:#000;border-radius:8px;padding:10px 22px;font-size:14px;cursor:default;transition:all .2s">点我 🖱️</div>
                <div id="ev-log" style="margin-top:14px;min-height:24px;font-family:var(--mono);font-size:12px;color:var(--text-muted)">console 输出：（等待点击）</div>
            </div>
            <div id="ev-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备：理解事件绑定...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 事件处理函数 handleClick 定义在组件内部，可访问组件作用域。', 'info');
        codeHL([2, 3, 4, 5]);
        if ($('ev-status')) $('ev-status').textContent = 'function handleClick() { console.log("被点击") }';
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 易错点：onClick={handleClick()} 会在「渲染时」立刻执行，而不是点击时。', 'warn');
        codeHL([7]);
        if ($('ev-wrong')) { $('ev-wrong').style.borderColor = 'var(--red)'; $('ev-wrong').style.background = 'rgba(239,68,68,.08)'; }
        if ($('ev-status')) $('ev-status').textContent = '加了括号 = 立即调用，传给 onClick 的是返回值（错）';
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 正确写法：onClick={handleClick} 传函数引用，React 在事件发生时才调用。', 'success');
        codeHL([8, 9, 10]);
        if ($('ev-right')) { $('ev-right').style.borderColor = 'var(--green)'; $('ev-right').style.background = 'rgba(34,197,94,.08)'; }
        if ($('ev-status')) $('ev-status').textContent = '不加括号 = 传引用，等用户点击再触发';
        setMetrics('3');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 用户点击 → React 派发合成事件 → 调用 handleClick → 输出日志。', 'info');
        codeHL([10]);
        if ($('ev-btn')) { $('ev-btn').classList.add('cpu-flash'); $('ev-btn').style.transform = 'scale(.94)'; }
        if ($('ev-log')) { $('ev-log').textContent = 'console 输出：按钮被点击'; $('ev-log').style.color = 'var(--green)'; }
        if ($('ev-status')) $('ev-status').textContent = '点击触发：合成事件 → handleClick 执行';
        setMetrics('4', '触发');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ 需要传参或拿事件对象 e 时，用箭头函数包一层：onClick={() => fn(arg)}。', 'info');
        codeHL([12, 13, 15, 16]);
        if ($('ev-btn')) $('ev-btn').style.transform = 'scale(1)';
        if ($('ev-log')) $('ev-log').textContent = 'onChange={(e) => log(e.target.value)} —— 拿到输入值';
        if ($('ev-status')) $('ev-status').textContent = '箭头函数包一层：既能传参，又保持「引用」语义';
        setMetrics('5');
    }, spd(5200));

    State.setTimeout(() => {
        explain('✓ 小结：onClick 传函数引用（别加括号）；要传参用箭头函数包裹。', 'success');
        State.setRunning(mod, false);
    }, spd(6400));
};

// ==================== 7. state 与 useState ====================
Simulators.stateUseState = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== state 与 useState =====', 'info');
    explain('useState 给组件一块「可变状态」；调用 setState 会触发组件重新渲染。', 'info');
    setMetrics('0', 'state', '-');

    viz(`
        <div style="display:flex;flex-direction:column;gap:14px;padding:10px">
            <div style="display:flex;gap:14px">
                <div style="flex:1;border:1px solid var(--purple);border-radius:10px;padding:12px;text-align:center">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:8px">📦 state（React 保管）</div>
                    <div id="su-state" style="font-family:var(--mono);font-size:30px;color:var(--purple);transition:all .3s">0</div>
                    <div style="font-size:10px;color:var(--text-muted);margin-top:4px">count</div>
                </div>
                <div style="flex:1.4;display:flex;flex-direction:column;justify-content:center;gap:6px">
                    <div id="su-flow-1" style="font-size:12px;color:var(--text-dim);transition:all .3s">① setCount(count + 1) 写入新值</div>
                    <div id="su-flow-2" style="font-size:12px;color:var(--text-dim);transition:all .3s">② React 标记组件「需要更新」</div>
                    <div id="su-flow-3" style="font-size:12px;color:var(--text-dim);transition:all .3s">③ 重新调用组件函数（重渲染）</div>
                    <div id="su-flow-4" style="font-size:12px;color:var(--text-dim);transition:all .3s">④ 用新 state 产出新 UI</div>
                </div>
            </div>
            <div style="border:1px solid var(--blue);border-radius:10px;padding:16px;text-align:center">
                <div style="font-size:11px;color:var(--text-dim);margin-bottom:10px">渲染结果（DOM）</div>
                <div id="su-btn" style="display:inline-block;background:var(--blue);color:#000;border-radius:8px;padding:10px 22px;font-size:14px;cursor:default">点击次数：<span id="su-view">0</span></div>
                <div id="su-render-count" style="margin-top:10px;font-size:11px;color:var(--text-muted)">组件渲染次数：1</div>
            </div>
            <div id="su-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备：count 初始为 0...</div>
        </div>
    `);

    let renders = 1;

    State.setTimeout(() => {
        explain('① useState(0) 返回 [当前值, 更新函数]，给组件配一块初始值为 0 的状态。', 'info');
        codeHL([1, 5]);
        if ($('su-status')) $('su-status').textContent = 'const [count, setCount] = useState(0)';
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 点击按钮 → 调用 setCount(count + 1)，把新值（1）交给 React。', 'info');
        codeHL([7, 8, 9]);
        if ($('su-flow-1')) { $('su-flow-1').style.color = 'var(--blue)'; $('su-flow-1').style.fontWeight = 'bold'; }
        if ($('su-state')) { $('su-state').textContent = '1'; $('su-state').classList.add('cpu-flash'); }
        if ($('su-status')) $('su-status').textContent = 'setCount(0 + 1)：把新 state 写给 React';
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 关键机制：state 改变会触发组件「重新渲染」—— React 再跑一遍组件函数。', 'success');
        codeHL([8]);
        if ($('su-flow-2')) { $('su-flow-2').style.color = 'var(--purple)'; $('su-flow-2').style.fontWeight = 'bold'; }
        if ($('su-flow-3')) { $('su-flow-3').style.color = 'var(--purple)'; $('su-flow-3').style.fontWeight = 'bold'; }
        renders++;
        if ($('su-render-count')) $('su-render-count').textContent = '组件渲染次数：' + renders;
        if ($('su-status')) $('su-status').textContent = 'state 变 → 重新渲染（组件函数被再次调用）';
        setMetrics('3', '重渲染');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 重渲染时 count 已是新值 1，UI 同步更新为「点击次数：1」。', 'info');
        codeHL([19]);
        if ($('su-flow-4')) { $('su-flow-4').style.color = 'var(--green)'; $('su-flow-4').style.fontWeight = 'bold'; }
        if ($('su-view')) $('su-view').textContent = '1';
        if ($('su-btn')) $('su-btn').classList.add('cpu-flash');
        if ($('su-status')) $('su-status').textContent = '新一帧：count=1，DOM 文本随之更新';
        setMetrics('4');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ 依赖先前状态时用「函数式更新」setCount(prev => prev + 1)，避免批处理丢更新。', 'warn');
        codeHL([12, 13, 14, 15]);
        if ($('su-state')) $('su-state').textContent = '3';
        if ($('su-view')) $('su-view').textContent = '3';
        renders++;
        if ($('su-render-count')) $('su-render-count').textContent = '组件渲染次数：' + renders;
        if ($('su-status')) $('su-status').textContent = '连续两次 prev=>prev+1 → 正确得到 +2';
        setMetrics('5');
    }, spd(5200));

    State.setTimeout(() => {
        explain('✓ 小结：useState 持有可变状态；setState 触发重渲染；连续更新用函数式写法。', 'success');
        State.setRunning(mod, false);
    }, spd(6400));
};

// ==================== 8. 状态提升 & children prop ====================
Simulators.liftingChildren = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 状态提升 & children prop =====', 'info');
    explain('把共享 state 上提到公共父组件；children prop 让组件包裹任意内容。', 'info');
    setMetrics('0', '提升', '-');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:10px">
            <div id="lc-parent" style="border:2px solid var(--purple);border-radius:10px;padding:12px;transition:all .3s">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                    <span style="font-size:12px;color:var(--purple)">📦 Parent（公共父）</span>
                    <span style="font-family:var(--mono);font-size:12px;color:var(--purple)">state value = "<span id="lc-state">　</span>"</span>
                </div>
                <div id="lc-card" style="border:1px dashed var(--green);border-radius:8px;padding:10px">
                    <div style="font-size:10px;color:var(--green);margin-bottom:8px">📥 &lt;Card&gt;（children prop 包裹下面两个）</div>
                    <div style="display:flex;gap:12px">
                        <div id="lc-input" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:10px;transition:all .3s">
                            <div style="font-size:10px;color:var(--text-dim);margin-bottom:6px">&lt;SearchInput&gt;（兄弟 A）</div>
                            <div style="background:var(--bg);border:1px solid var(--border);border-radius:6px;padding:6px;font-family:var(--mono);font-size:12px;color:var(--text)" id="lc-typed">| 输入...</div>
                        </div>
                        <div id="lc-result" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:10px;transition:all .3s">
                            <div style="font-size:10px;color:var(--text-dim);margin-bottom:6px">&lt;Result&gt;（兄弟 B）</div>
                            <div style="font-size:13px;color:var(--text-muted)" id="lc-shown">关键词：（无）</div>
                        </div>
                    </div>
                </div>
            </div>
            <div id="lc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备：两个兄弟组件想共享数据...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 问题：SearchInput 与 Result 是兄弟，彼此看不到对方的 state。', 'warn');
        codeHL([4, 5]);
        if ($('lc-status')) $('lc-status').textContent = '兄弟之间不能直接传数据，需要一个公共上级';
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 状态提升：把共享 state 放到最近的公共父组件 Parent 里。', 'info');
        codeHL([4, 5, 6]);
        if ($('lc-parent')) $('lc-parent').classList.add('cpu-flash');
        if ($('lc-state')) $('lc-state').textContent = '　';
        if ($('lc-status')) $('lc-status').textContent = 'Parent 用 useState 持有 value（共享数据源）';
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ children prop：Card 用 {children} 渲染标签之间的任意内容（这里是两兄弟）。', 'info');
        codeHL([16, 17, 18]);
        if ($('lc-card')) { $('lc-card').style.background = 'rgba(34,197,94,.08)'; }
        if ($('lc-status')) $('lc-status').textContent = '<Card>...</Card> 之间的内容 = props.children';
        setMetrics('3');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 用户在 SearchInput 输入 → 通过 onChange 把值「上报」给 Parent 的 setValue。', 'info');
        codeHL([8, 9, 21, 22, 23]);
        if ($('lc-input')) { $('lc-input').style.borderColor = 'var(--blue)'; $('lc-input').style.background = 'rgba(0,229,255,.08)'; }
        if ($('lc-typed')) { $('lc-typed').textContent = 'react'; $('lc-typed').style.color = 'var(--blue)'; }
        if ($('lc-state')) { $('lc-state').textContent = 'react'; }
        if ($('lc-status')) $('lc-status').textContent = '子→父上报：onChange(setValue) 更新 Parent 的 state';
        setMetrics('4', '上报');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ Parent 的 state 变了，再把新值「下发」给兄弟 Result，两兄弟数据同步。', 'success');
        codeHL([8, 9, 10]);
        if ($('lc-result')) { $('lc-result').style.borderColor = 'var(--green)'; $('lc-result').style.background = 'rgba(34,197,94,.08)'; }
        if ($('lc-shown')) { $('lc-shown').textContent = '关键词：react'; $('lc-shown').style.color = 'var(--text)'; }
        if ($('lc-status')) $('lc-status').textContent = '父→子下发：兄弟 B 拿到 keyword=react，完成共享';
        setMetrics('5');
    }, spd(5200));

    State.setTimeout(() => {
        explain('✓ 小结：共享 state 上提到公共父（上报+下发）；children prop 构建包装组件。', 'success');
        State.setRunning(mod, false);
    }, spd(6400));
};

// ==================== 9. 条件渲染 & 列表渲染 ====================
Simulators.conditionalList = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 条件渲染 & 列表渲染 =====', 'info');
    explain('用三元/&& 按条件渲染；用 map 把数组映射成一组带 key 的元素。', 'info');
    setMetrics('0', '渲染', '-');

    const todos = [
        { id: 1, text: '学 JSX' },
        { id: 2, text: '练 useState' },
        { id: 3, text: '写 useEffect' }
    ];

    viz(`
        <div style="display:grid;grid-template-columns:1fr 1.1fr;gap:14px;padding:10px">
            <div style="border:1px solid var(--yellow);border-radius:10px;padding:12px">
                <div style="font-size:12px;color:var(--yellow);margin-bottom:8px">🔀 条件渲染（按状态选分支）</div>
                <div id="cl-cond" style="display:flex;flex-direction:column;gap:8px">
                    <div id="cl-loading" style="border:1px solid var(--border);border-radius:6px;padding:8px;font-size:12px;color:var(--text-dim);transition:all .3s">isLoading ? &lt;p&gt;加载中...&lt;/p&gt;</div>
                    <div id="cl-empty" style="border:1px solid var(--border);border-radius:6px;padding:8px;font-size:12px;color:var(--text-dim);transition:all .3s">todos.length===0 &amp;&amp; &lt;p&gt;暂无&lt;/p&gt;</div>
                    <div id="cl-ternary" style="border:1px solid var(--border);border-radius:6px;padding:8px;font-size:12px;color:var(--text-dim);transition:all .3s">length&gt;0 ? '有任务' : '空闲'</div>
                </div>
            </div>
            <div style="border:1px solid var(--blue);border-radius:10px;padding:12px">
                <div style="font-size:12px;color:var(--blue);margin-bottom:8px">📋 列表渲染（数组 → 多个节点）</div>
                <div style="display:flex;align-items:center;gap:8px">
                    <div id="cl-arr" style="font-family:var(--mono);font-size:11px;color:var(--text-dim);min-width:80px">[3 项]</div>
                    <div style="color:var(--purple);font-size:13px">— map() →</div>
                    <ul id="cl-ul" style="flex:1;list-style:none;display:flex;flex-direction:column;gap:5px;margin:0;padding:0"></ul>
                </div>
            </div>
        </div>
        <div id="cl-status" style="margin:0 10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备：根据数据决定渲染什么...</div>
    `);

    State.setTimeout(() => {
        explain('① 条件渲染①：if + 提前 return —— isLoading 为真时直接返回加载提示。', 'info');
        codeHL([2, 3, 4, 5]);
        if ($('cl-loading')) { $('cl-loading').style.borderColor = 'var(--yellow)'; $('cl-loading').style.color = 'var(--yellow)'; }
        if ($('cl-status')) $('cl-status').textContent = 'if (isLoading) return <p>加载中...</p>';
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 条件渲染②：&& 短路 —— 左边为真才渲染右边（列表为空才显示「暂无」）。', 'info');
        codeHL([9, 10]);
        if ($('cl-loading')) { $('cl-loading').style.borderColor = 'var(--text-muted)'; $('cl-loading').style.color = 'var(--text-muted)'; $('cl-loading').style.opacity = '.5'; }
        if ($('cl-empty')) { $('cl-empty').style.borderColor = 'var(--yellow)'; $('cl-empty').style.color = 'var(--yellow)'; }
        if ($('cl-status')) $('cl-status').textContent = '{todos.length === 0 && <p>暂无</p>} —— 有数据则跳过';
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 条件渲染③：三元表达式 —— 在两个分支间二选一显示。', 'info');
        codeHL([12, 13]);
        if ($('cl-empty')) { $('cl-empty').style.opacity = '.5'; $('cl-empty').style.color = 'var(--text-muted)'; $('cl-empty').style.borderColor = 'var(--text-muted)'; }
        if ($('cl-ternary')) { $('cl-ternary').style.borderColor = 'var(--green)'; $('cl-ternary').style.color = 'var(--green)'; $('cl-ternary').innerHTML = "length>0 ? '有任务' ✓"; }
        if ($('cl-status')) $('cl-status').textContent = '有 3 项 → 三元结果为「有任务」';
        setMetrics('3');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 列表渲染：todos.map(todo => <li>...) 把数组每一项映射成一个 DOM 节点。', 'success');
        codeHL([15, 16, 17, 18, 19]);
        if ($('cl-ul')) {
            todos.forEach((t, i) => State.setTimeout(() => {
                if (!$('cl-ul')) return;
                const li = document.createElement('li');
                li.className = 'data-in';
                li.style.cssText = 'background:rgba(0,229,255,.1);border-left:3px solid var(--blue);border-radius:0 6px 6px 0;padding:6px 10px;font-size:12px;color:var(--text)';
                li.innerHTML = '<span style="color:var(--text-muted);font-family:var(--mono);font-size:10px">key=' + t.id + '</span> ' + t.text;
                $('cl-ul').appendChild(li);
            }, i * spd(350)));
        }
        if ($('cl-status')) $('cl-status').textContent = '一个数组项 → 一个 <li>，三项变三个节点';
        setMetrics('4', 'map');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ 每项必须给唯一 key（如 todo.id），帮助 React diff 时精准复用/移动节点。', 'warn');
        codeHL([17]);
        if ($('cl-status')) $('cl-status').textContent = 'key 不是给你看的，是给 React 做高效 diff 用的';
        setMetrics('5');
    }, spd(5400));

    State.setTimeout(() => {
        explain('✓ 小结：条件渲染用 if/&&/三元；列表用 map 生成节点并加 key。', 'success');
        State.setRunning(mod, false);
    }, spd(6600));
};

// ==================== 10. 表单提交与受控输入 ====================
Simulators.formsReact = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 表单提交与受控输入 =====', 'info');
    explain('受控组件让 state 成为输入框的「唯一数据源」；提交时 preventDefault 阻止刷新。', 'info');
    setMetrics('0', '受控', '-');

    viz(`
        <div style="display:flex;flex-direction:column;gap:14px;padding:10px">
            <div style="display:flex;gap:14px;align-items:stretch">
                <div style="flex:1;border:1px solid var(--blue);border-radius:10px;padding:14px;text-align:center">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:10px">🖥️ &lt;input&gt;（视图）</div>
                    <div id="fm-input" style="background:var(--bg);border:1px solid var(--border);border-radius:6px;padding:10px;font-family:var(--mono);font-size:13px;color:var(--text);transition:all .2s">|</div>
                    <div style="margin-top:8px;font-size:10px;color:var(--text-muted)">value = {email}</div>
                </div>
                <div style="display:flex;flex-direction:column;justify-content:center;align-items:center;gap:6px;min-width:90px">
                    <div id="fm-down" style="font-size:11px;color:var(--text-dim);transition:all .3s">value ↓</div>
                    <div style="color:var(--purple);font-size:18px">⇅</div>
                    <div id="fm-up" style="font-size:11px;color:var(--text-dim);transition:all .3s">↑ onChange</div>
                </div>
                <div style="flex:1;border:1px solid var(--purple);border-radius:10px;padding:14px;text-align:center">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:10px">📦 state（数据源）</div>
                    <div id="fm-state" style="font-family:var(--mono);font-size:16px;color:var(--purple);transition:all .3s">""</div>
                    <div style="margin-top:8px;font-size:10px;color:var(--text-muted)">const [email, setEmail]</div>
                </div>
            </div>
            <div style="border:1px solid var(--border);border-radius:10px;padding:12px;text-align:center">
                <div id="fm-submit-btn" style="display:inline-block;background:var(--green);color:#000;border-radius:8px;padding:8px 20px;font-size:13px;cursor:default">提交 ⏎</div>
                <div id="fm-result" style="margin-top:10px;font-size:12px;color:var(--text-muted)">提交结果：（未提交）</div>
            </div>
            <div id="fm-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备：受控输入闭环...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 用 state 作为输入框的「唯一数据源」：const [email, setEmail] = useState("")。', 'info');
        codeHL([1, 5]);
        if ($('fm-status')) $('fm-status').textContent = 'email 初始为空字符串，是输入框的真值来源';
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 输入框 value={email} 绑定 state —— 显示什么完全由 state 决定（受控）。', 'info');
        codeHL([15, 16, 17]);
        if ($('fm-down')) { $('fm-down').style.color = 'var(--blue)'; $('fm-down').style.fontWeight = 'bold'; }
        if ($('fm-input')) $('fm-input').classList.add('cpu-flash');
        if ($('fm-status')) $('fm-status').textContent = 'value={email}：state → 输入框（单向显示）';
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 用户敲键 → onChange 触发 setEmail(e.target.value)，把新值写回 state。', 'info');
        codeHL([17]);
        if ($('fm-up')) { $('fm-up').style.color = 'var(--green)'; $('fm-up').style.fontWeight = 'bold'; }
        if ($('fm-input')) { $('fm-input').textContent = 'a@b.com'; }
        if ($('fm-state')) { $('fm-state').textContent = '"a@b.com"'; $('fm-state').classList.add('cpu-flash'); }
        if ($('fm-status')) $('fm-status').textContent = 'onChange → setEmail("a@b.com") → state 更新 → 回填输入框';
        setMetrics('3', '闭环');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 提交时 e.preventDefault() 阻止表单默认行为（整页刷新跳转）。', 'warn');
        codeHL([7, 8]);
        if ($('fm-submit-btn')) $('fm-submit-btn').classList.add('cpu-flash');
        if ($('fm-status')) $('fm-status').textContent = 'preventDefault()：拦下浏览器的默认提交刷新';
        setMetrics('4');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ 阻止默认后，在 JS 里直接拿 state 里的值做处理（提交/校验/请求）。', 'success');
        codeHL([9]);
        if ($('fm-result')) { $('fm-result').textContent = '提交结果：{ email: "a@b.com" }'; $('fm-result').style.color = 'var(--green)'; }
        if ($('fm-status')) $('fm-status').textContent = '✓ 直接用 state 的 email 提交，无需读 DOM';
        setMetrics('5', '提交');
    }, spd(5200));

    State.setTimeout(() => {
        explain('✓ 小结：受控输入 = value 绑 state + onChange 写回；提交先 preventDefault。', 'success');
        State.setRunning(mod, false);
    }, spd(6400));
};

// ==================== 11. HTTP 请求 + useEffect + 加载态 ====================
Simulators.effectFetch = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== HTTP 请求 + useEffect + 加载态 =====', 'info');
    explain('useEffect 在「挂载后」执行副作用；用 loading/error 状态管理请求生命周期。', 'info');
    setMetrics('0', '挂载', '-');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:10px">
            <div style="display:flex;gap:10px;align-items:stretch">
                <div style="flex:1;display:flex;flex-direction:column;gap:6px">
                    <div style="font-size:11px;color:var(--text-dim);text-align:center">⏱ 时序（自上而下）</div>
                    <div id="ef-t1" style="border:1px solid var(--border);border-radius:6px;padding:7px;font-size:11px;color:var(--text-dim);transition:all .3s">① 组件首次渲染（挂载）</div>
                    <div id="ef-t2" style="border:1px solid var(--border);border-radius:6px;padding:7px;font-size:11px;color:var(--text-dim);transition:all .3s">② 渲染后 useEffect 执行</div>
                    <div id="ef-t3" style="border:1px solid var(--border);border-radius:6px;padding:7px;font-size:11px;color:var(--text-dim);transition:all .3s">③ fetch 发请求（等待）</div>
                    <div id="ef-t4" style="border:1px solid var(--border);border-radius:6px;padding:7px;font-size:11px;color:var(--text-dim);transition:all .3s">④ 响应到达，写入 state</div>
                    <div id="ef-t5" style="border:1px solid var(--border);border-radius:6px;padding:7px;font-size:11px;color:var(--text-dim);transition:all .3s">⑤ state 变 → 重渲染出数据</div>
                </div>
                <div style="flex:1;display:flex;flex-direction:column;gap:8px">
                    <div style="display:flex;gap:6px">
                        <div id="ef-s-load" style="flex:1;border:1px solid var(--border);border-radius:6px;padding:6px;text-align:center;font-size:11px;color:var(--text-dim)">isLoading<br><b id="ef-load-v">false</b></div>
                        <div id="ef-s-err" style="flex:1;border:1px solid var(--border);border-radius:6px;padding:6px;text-align:center;font-size:11px;color:var(--text-dim)">error<br><b id="ef-err-v">null</b></div>
                    </div>
                    <div style="flex:1;border:1px solid var(--green);border-radius:8px;padding:10px">
                        <div style="font-size:11px;color:var(--green);margin-bottom:6px">🖥️ 渲染区</div>
                        <div id="ef-view" style="min-height:80px;display:flex;align-items:center;justify-content:center;font-size:13px;color:var(--text-muted)">（空）</div>
                    </div>
                </div>
            </div>
            <div id="ef-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备：组件即将挂载...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 组件首次渲染（挂载）：此时 users=[]、isLoading=false，渲染区先是空的。', 'info');
        codeHL([4, 5, 6]);
        if ($('ef-t1')) { $('ef-t1').style.borderColor = 'var(--blue)'; $('ef-t1').style.color = 'var(--blue)'; }
        if ($('ef-status')) $('ef-status').textContent = '组件挂载，初始 state 就位';
        setMetrics('1', '挂载');
    }, spd(500));

    State.setTimeout(() => {
        explain('② useEffect(fn, []) 的副作用在「渲染完成后」才执行；空依赖 = 只跑一次。', 'info');
        codeHL([8, 9]);
        if ($('ef-t2')) { $('ef-t2').style.borderColor = 'var(--purple)'; $('ef-t2').style.color = 'var(--purple)'; }
        if ($('ef-status')) $('ef-status').textContent = '挂载后触发 effect（不阻塞首次渲染）';
        setMetrics('2', 'effect');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 进入加载态 setIsLoading(true)，再 await fetch 发起请求并等待响应。', 'info');
        codeHL([11, 12, 13]);
        if ($('ef-t3')) { $('ef-t3').style.borderColor = 'var(--yellow)'; $('ef-t3').style.color = 'var(--yellow)'; }
        if ($('ef-s-load')) { $('ef-s-load').style.borderColor = 'var(--yellow)'; }
        if ($('ef-load-v')) { $('ef-load-v').textContent = 'true'; $('ef-load-v').style.color = 'var(--yellow)'; }
        if ($('ef-view')) { $('ef-view').innerHTML = '<span style="color:var(--yellow)">⏳ 加载中...</span>'; }
        if ($('ef-status')) $('ef-status').textContent = 'isLoading=true → 渲染区显示「加载中...」';
        setMetrics('3', '请求中');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 响应成功：setUsers 写入数据；finally 里 setIsLoading(false) 收尾退出加载态。', 'success');
        codeHL([14, 15, 20, 21]);
        if ($('ef-t4')) { $('ef-t4').style.borderColor = 'var(--green)'; $('ef-t4').style.color = 'var(--green)'; }
        if ($('ef-load-v')) { $('ef-load-v').textContent = 'false'; $('ef-load-v').style.color = 'var(--text-dim)'; }
        if ($('ef-s-load')) { $('ef-s-load').style.borderColor = 'var(--border)'; }
        if ($('ef-status')) $('ef-status').textContent = '数据写入 users，isLoading 回到 false';
        setMetrics('4', '成功');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ state 变化触发重渲染：用拿到的 users.map 渲染出列表。', 'info');
        codeHL([27]);
        if ($('ef-t5')) { $('ef-t5').style.borderColor = 'var(--green)'; $('ef-t5').style.color = 'var(--green)'; }
        if ($('ef-view')) { $('ef-view').innerHTML = '<div style="text-align:left;color:var(--text)">• Max<br>• Lin<br>• Lee</div>'; }
        if ($('ef-status')) $('ef-status').textContent = '✓ 重渲染输出用户列表';
        setMetrics('5', '完成');
    }, spd(5200));

    State.setTimeout(() => {
        explain('⑥ 出错分支：catch 里 setError 记录错误，渲染区改显错误提示（与加载态互斥）。', 'warn');
        codeHL([16, 17, 26]);
        if ($('ef-err-v')) { $('ef-err-v').textContent = '(若失败)'; }
        if ($('ef-status')) $('ef-status').textContent = 'loading / error / data 三态覆盖请求全生命周期';
        setMetrics('6');
    }, spd(6400));

    State.setTimeout(() => {
        explain('✓ 小结：useEffect 挂载后取数；loading/error/data 三态管理请求生命周期。', 'success');
        State.setRunning(mod, false);
    }, spd(7600));
};

// ==================== 12. React Router 路由与导航 ====================
Simulators.reactRouter = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== React Router 路由与导航 =====', 'info');
    explain('react-router 在「客户端」按路径渲染组件：换的是内容区，不向服务器要新页面。', 'info');
    setMetrics('0', '/', '-');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:10px">
            <div style="display:flex;gap:12px">
                <div style="flex:1;border:1px solid var(--purple);border-radius:10px;padding:10px">
                    <div style="font-size:11px;color:var(--purple);margin-bottom:8px">🗺️ 路由表（path → element）</div>
                    <div style="font-family:var(--mono);font-size:11px;line-height:1.9">
                        <div id="rr-r0" style="padding:3px 6px;border-radius:4px;transition:all .3s">/ → RootLayout</div>
                        <div id="rr-r1" style="padding:3px 6px 3px 18px;border-radius:4px;transition:all .3s">index → Home</div>
                        <div id="rr-r2" style="padding:3px 6px 3px 18px;border-radius:4px;transition:all .3s">events → Events</div>
                        <div id="rr-r3" style="padding:3px 6px 3px 18px;border-radius:4px;transition:all .3s">events/:id → Detail</div>
                    </div>
                </div>
                <div style="flex:1;border:1px solid var(--border);border-radius:10px;overflow:hidden">
                    <div style="background:rgba(0,0,0,.35);padding:6px 10px;display:flex;align-items:center;gap:8px">
                        <span style="color:var(--text-muted);font-size:11px">URL</span>
                        <div id="rr-url" style="flex:1;background:var(--bg);border:1px solid var(--border);border-radius:4px;padding:3px 8px;font-family:var(--mono);font-size:11px;color:var(--text-dim)">/</div>
                    </div>
                    <div style="padding:8px;border-bottom:1px solid var(--border);font-size:11px;color:var(--text-dim)">RootLayout（布局，常驻）</div>
                    <div id="rr-outlet" style="padding:16px;min-height:70px;display:flex;align-items:center;justify-content:center;font-size:14px;color:var(--text);transition:all .3s">🏠 Home</div>
                </div>
            </div>
            <div id="rr-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备：浏览器停在首页 /</div>
        </div>
    `);

    const sel = (id) => { if ($(id)) { $(id).style.background = 'rgba(0,229,255,.15)'; $(id).style.color = 'var(--blue)'; } };
    const unsel = (id) => { if ($(id)) { $(id).style.background = 'transparent'; $(id).style.color = 'var(--text)'; } };

    State.setTimeout(() => {
        explain('① 定义路由表：把每个 path 映射到要渲染的组件，支持嵌套与动态段 :id。', 'info');
        codeHL([3, 4, 5, 6]);
        sel('rr-r0'); sel('rr-r1');
        if ($('rr-status')) $('rr-status').textContent = 'createBrowserRouter([...]) 描述「路径→组件」';
        setMetrics('1', '/');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 布局路由 RootLayout 包裹子路由：它常驻，只有内部的 Outlet 内容随路径变化。', 'info');
        codeHL([7, 8, 9]);
        if ($('rr-status')) $('rr-status').textContent = '匹配 / → 渲染 RootLayout，index 子路由渲染 Home';
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 声明式导航：点 <Link to="/events"> 在客户端切换，不整页刷新。', 'success');
        codeHL([21, 22, 23]);
        unsel('rr-r1'); sel('rr-r2');
        if ($('rr-url')) $('rr-url').textContent = '/events';
        if ($('rr-outlet')) { $('rr-outlet').innerHTML = '📋 Events 列表'; $('rr-outlet').classList.add('bounce-in'); }
        if ($('rr-status')) $('rr-status').textContent = 'URL→/events，只换 Outlet 内容，布局不动';
        setMetrics('3', '/events');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 动态路由 events/:id：URL 里的 id 段是参数，匹配同一个 Detail 组件。', 'info');
        codeHL([10, 11]);
        unsel('rr-r2'); sel('rr-r3');
        if ($('rr-url')) $('rr-url').textContent = '/events/42';
        if ($('rr-outlet')) { $('rr-outlet').innerHTML = '📄 Event Detail（id=42）'; $('rr-outlet').classList.add('bounce-in'); }
        if ($('rr-status')) $('rr-status').textContent = ':id 捕获为路由参数（如 useParams().id = "42"）';
        setMetrics('4', '/events/42');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ 编程式导航：在事件回调里用 useNavigate() 返回的 navigate("/...") 主动跳转。', 'info');
        codeHL([27, 28, 29]);
        unsel('rr-r3'); sel('rr-r2');
        if ($('rr-url')) $('rr-url').textContent = '/events';
        if ($('rr-outlet')) { $('rr-outlet').innerHTML = '📋 Events 列表'; }
        if ($('rr-status')) $('rr-status').textContent = 'navigate("/events")：代码主动触发跳转（如提交后）';
        setMetrics('5', '/events');
    }, spd(5200));

    State.setTimeout(() => {
        explain('✓ 小结：客户端路由按 path 渲染组件；Link 声明式、navigate 编程式，皆不整页刷新。', 'success');
        State.setRunning(mod, false);
    }, spd(6400));
};

// ==================== 13. React Context ====================
Simulators.reactContext = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== React Context =====', 'info');
    explain('Context 跨层级共享状态：Provider 在顶层供给，后代直接消费，跳过中间层透传。', 'info');
    setMetrics('0', '供给', '-');

    viz(`
        <div style="display:flex;gap:16px;padding:10px">
            <div style="flex:1.3;display:flex;flex-direction:column;gap:0;align-items:center">
                <div id="rx-provider" style="width:100%;border:2px solid var(--purple);border-radius:10px 10px 0 0;padding:10px;text-align:center;transition:all .3s">
                    <div style="font-size:12px;color:var(--purple)">🟣 ThemeContext.Provider value="dark"</div>
                </div>
                <div id="rx-app" style="width:90%;border:1px solid var(--border);border-top:none;padding:10px;text-align:center;font-size:12px;color:var(--text-dim);transition:all .3s">App</div>
                <div id="rx-page" style="width:78%;border:1px solid var(--border);border-top:none;padding:10px;text-align:center;font-size:12px;color:var(--text-dim);transition:all .3s">Page（中间层·不关心 theme）</div>
                <div id="rx-toolbar" style="width:66%;border:1px solid var(--border);border-top:none;padding:10px;text-align:center;font-size:12px;color:var(--text-dim);transition:all .3s">Toolbar（中间层）</div>
                <div id="rx-consumer" style="width:54%;border:1px solid var(--green);border-top:none;border-radius:0 0 10px 10px;padding:10px;text-align:center;font-size:12px;color:var(--text);transition:all .3s">🟢 Button：useContext → "<span id="rx-val">?</span>"</div>
            </div>
            <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:10px">
                <div style="border:1px solid var(--red);border-radius:8px;padding:10px">
                    <div style="font-size:11px;color:var(--red);margin-bottom:6px">✗ 不用 Context（props 透传）</div>
                    <div style="font-size:11px;color:var(--text-dim)">App→Page→Toolbar→Button 每层都得手动传 theme（prop drilling）</div>
                </div>
                <div style="border:1px solid var(--green);border-radius:8px;padding:10px">
                    <div style="font-size:11px;color:var(--green);margin-bottom:6px">✓ 用 Context（跨层供给）</div>
                    <div id="rx-skip" style="font-size:11px;color:var(--text-dim)">Provider 顶层给值，Button 直接拿，中间层免传</div>
                </div>
            </div>
        </div>
        <div id="rx-status" style="margin:0 10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备：深层组件想用顶层的 theme...</div>
    `);

    State.setTimeout(() => {
        explain('① 痛点：若用 props，theme 要 App→Page→Toolbar→Button 一层层透传（prop drilling）。', 'warn');
        codeHL([4]);
        ['rx-app', 'rx-page', 'rx-toolbar'].forEach((id) => { if ($(id)) $(id).style.borderColor = 'var(--red)'; });
        if ($('rx-status')) $('rx-status').textContent = '中间层根本不关心 theme，却被迫帮忙传递';
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 用 createContext 建一个 Context 对象，作为跨层共享的「通道」。', 'info');
        codeHL([1, 3, 4]);
        ['rx-app', 'rx-page', 'rx-toolbar'].forEach((id) => { if ($(id)) $(id).style.borderColor = 'var(--border)'; });
        if ($('rx-status')) $('rx-status').textContent = 'const ThemeContext = createContext("light")';
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ Provider 在顶层「提供」值 value="dark"，其下所有层级都能读到。', 'info');
        codeHL([6, 7, 8, 9, 10, 11, 12]);
        if ($('rx-provider')) { $('rx-provider').style.background = 'rgba(168,85,247,.18)'; $('rx-provider').classList.add('cpu-flash'); }
        if ($('rx-status')) $('rx-status').textContent = '<ThemeContext.Provider value="dark"> 包住整棵子树';
        setMetrics('3', '供给');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 中间层 Page、Toolbar 完全不碰 theme，也不用接力传递 —— 直接跳过。', 'info');
        codeHL([16, 17, 18]);
        if ($('rx-page')) { $('rx-page').style.opacity = '.45'; }
        if ($('rx-toolbar')) { $('rx-toolbar').style.opacity = '.45'; }
        if ($('rx-skip')) { $('rx-skip').style.color = 'var(--green)'; }
        if ($('rx-status')) $('rx-status').textContent = '中间层「透明」：Context 越过它们直达后代';
        setMetrics('4', '跳过');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ 深层后代 Button 用 useContext(ThemeContext) 直接「消费」到 "dark"。', 'success');
        codeHL([20, 21, 22, 23]);
        if ($('rx-consumer')) { $('rx-consumer').style.background = 'rgba(34,197,94,.15)'; $('rx-consumer').classList.add('bounce-in'); }
        if ($('rx-val')) { $('rx-val').textContent = 'dark'; $('rx-val').style.color = 'var(--green)'; }
        if ($('rx-status')) $('rx-status').textContent = '✓ useContext 直取顶层值，无需任何 props 透传';
        setMetrics('5', '消费');
    }, spd(5200));

    State.setTimeout(() => {
        explain('✓ 小结：Context = Provider 供给 + useContext 消费，跳过中间层，治 prop drilling。', 'success');
        State.setRunning(mod, false);
    }, spd(6400));
};
