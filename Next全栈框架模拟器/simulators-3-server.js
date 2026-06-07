/**
 * 模块三 · Server Components 与数据获取 —— 主面板模拟器（重点动画模块）
 *
 * 对应课程章节：03（RSC/文件路由/loading/error）、05（数据获取/数据库/Suspense）、04（边界）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染动画。
 *
 * 设计主线：用「服务端 Server | 客户端 Client」双区分栏 + 时序流 + 代码联动高亮，
 *           直观表达 App Router 数据获取标准（RSC 默认、'use client'、async/await、
 *           loading.js、<Suspense> 流式、error.js / not-found.js 边界兜底）。
 *
 * 约定：
 *   - 所有定时器使用 State.setTimeout（禁止裸 setTimeout）
 *   - 所有 DOM 访问用 if ($('xxx')) 防御
 *   - 每步配 explain + 改 DOM + codeHL，结尾 State.setRunning(mod, false)
 *   - 配色统一用 CSS 变量：var(--blue/green/yellow/purple/pink/text/text-dim/text-muted/border)
 */

// 公共助手 spd / viz / setMetrics / codeHL / pendingSim 定义在 simulators-common.js（先加载）
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

/* ---------- 模块私有：双区分栏外壳生成器（服务端 | 网络 | 客户端） ---------- */
// 返回结构化 HTML 字符串：左=服务端，中=网络通道，右=客户端，底部=状态条。
// 各区域留出可填充的占位容器，供每一步 explain 时往里塞内容/改样式。
function svrShell(opts) {
    opts = opts || {};
    const title = opts.title || '';
    const serverHint = opts.serverHint || '服务端运行环境（Node）';
    const clientHint = opts.clientHint || '浏览器（用户设备）';
    return `
        <div style="padding:10px">
            <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px">${title}</div>
            <div style="display:flex;gap:10px;align-items:stretch;min-height:210px">
                <!-- 服务端区 -->
                <div style="flex:1;display:flex;flex-direction:column;border:1px solid var(--purple);border-radius:8px;overflow:hidden">
                    <div style="background:rgba(168,85,247,.16);color:var(--purple);text-align:center;padding:6px;font-size:12px">🖥️ 服务端 Server</div>
                    <div style="font-size:10px;color:var(--text-muted);text-align:center;padding:2px">${serverHint}</div>
                    <div id="svr-server" style="flex:1;padding:8px;display:flex;flex-direction:column;gap:6px"></div>
                </div>
                <!-- 网络通道 -->
                <div style="width:96px;display:flex;flex-direction:column;align-items:center;justify-content:center">
                    <div style="font-size:10px;color:var(--text-muted);margin-bottom:4px">网络</div>
                    <div id="svr-net" class="viz-stage" style="position:relative;width:100%;height:120px;border-left:1px dashed var(--border);border-right:1px dashed var(--border)"></div>
                    <div id="svr-net-label" style="font-size:10px;color:var(--text-dim);margin-top:4px;text-align:center;min-height:24px"></div>
                </div>
                <!-- 客户端区 -->
                <div style="flex:1;display:flex;flex-direction:column;border:1px solid var(--blue);border-radius:8px;overflow:hidden">
                    <div style="background:rgba(0,229,255,.14);color:var(--blue);text-align:center;padding:6px;font-size:12px">💻 客户端 Client</div>
                    <div style="font-size:10px;color:var(--text-muted);text-align:center;padding:2px">${clientHint}</div>
                    <div id="svr-client" style="flex:1;padding:8px;display:flex;flex-direction:column;gap:6px"></div>
                </div>
            </div>
            <div id="svr-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备开始…</div>
        </div>`;
}

// 往某一区追加一张「卡片」，带进入动画。zone: 'svr-server' | 'svr-client'
function svrCard(zone, html, color, anim) {
    const host = document.getElementById(zone);
    if (!host) return null;
    const el = document.createElement('div');
    el.className = anim || 'data-in';
    el.style.cssText = 'background:rgba(0,0,0,.28);border-left:3px solid ' + (color || 'var(--blue)')
        + ';border-radius:0 6px 6px 0;padding:7px 9px;font-size:11px;color:var(--text);line-height:1.5;font-family:var(--mono)';
    el.innerHTML = html;
    host.appendChild(el);
    return el;
}

// 更新底部状态条
function svrStatus(text) {
    const el = document.getElementById('svr-status');
    if (el) el.textContent = text;
}

// 更新网络通道下方标签
function svrNetLabel(text) {
    const el = document.getElementById('svr-net-label');
    if (el) el.textContent = text;
}

// ==================== 1. RSC 与文件路由原理 ====================
Simulators.rscConcept = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== RSC 与文件路由原理 =====', 'info');
    explain('App Router 中，组件「默认」就是 React Server Component（RSC）。', 'info');
    setMetrics('0', 'GET /', 'RSC');

    viz(svrShell({
        title: '请求 / → app/page.js 在服务端渲染成 HTML 再下发',
        serverHint: 'app/page.js 运行处',
        clientHint: '只收到 HTML'
    }));

    State.setTimeout(() => {
        explain('① 浏览器请求 URL "/"，文件路由把它映射到 app/page.js。', 'info');
        codeHL([1, 2]);
        svrCard('svr-client', '浏览器：<br>GET /', 'var(--blue)');
        svrNetLabel('请求 →');
        if ($('svr-net')) flyBall($('svr-net'), { dir: 'r2l', label: 'GET', color: 'var(--blue)', dur: '0.8s', top: '30%' });
        svrStatus('文件路由：/ ⇒ app/page.js');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 该组件没有 \'use client\'，所以是 Server Component，只在服务端运行。', 'info');
        codeHL(5);
        svrCard('svr-server', 'HomePage()<br><span style="color:var(--purple)">async Server Component</span>', 'var(--purple)');
        svrStatus('服务端：实例化 async Server Component');
        setMetrics('2');
    }, spd(1500));

    State.setTimeout(() => {
        explain('③ 服务端执行组件逻辑（可读环境变量/连库/读文件），生成 JSX。', 'info');
        codeHL([6, 7]);
        svrCard('svr-server', '执行逻辑 → 得到 now<br>构造 JSX 树', 'var(--purple)');
        svrStatus('服务端：运行组件、准备 JSX');
        setMetrics('3');
    }, spd(2600));

    State.setTimeout(() => {
        explain('④ JSX 在服务端被渲染成「现成的 HTML 字符串」。', 'info');
        codeHL([10, 16]);
        svrCard('svr-server', '渲染为 HTML：<br>&lt;main&gt;&lt;h1&gt;首页&lt;/h1&gt;…&lt;/main&gt;', 'var(--green)');
        svrStatus('服务端：JSX → HTML 字符串');
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ HTML 下发到浏览器，且「不携带组件 JS」，bundle 更小。', 'success');
        codeHL([18, 19]);
        svrNetLabel('← HTML');
        if ($('svr-net')) flyBall($('svr-net'), { dir: 'l2r', label: 'HTML', color: 'var(--green)', dur: '0.9s', top: '60%' });
        svrCard('svr-client', '收到 HTML：直接显示<br><span style="color:var(--text-muted)">无组件 JS</span>', 'var(--green)');
        svrStatus('客户端：直接显示 HTML（首屏快、利于 SEO）');
        setMetrics('5');
    }, spd(4900));

    State.setTimeout(() => {
        explain('✓ RSC 核心：服务端渲染成 HTML 再下发，组件代码不进客户端 bundle。', 'success');
        svrStatus('✓ 演示完成：默认 Server Component');
        State.setRunning(mod, false);
    }, spd(6100));
};

// ==================== 2. Server vs Client Components 何时用谁 ====================
Simulators.serverVsClient = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== Server vs Client Components 何时用谁 =====', 'info');
    explain('默认 Server Component；需要交互/状态/浏览器 API 时才用 \'use client\'。', 'info');
    setMetrics('0', '边界', 'RSC+CC');

    viz(svrShell({
        title: 'PostPage（服务端取数） + LikeButton（客户端注水）',
        serverHint: '默认 Server Component',
        clientHint: "'use client' 才能交互"
    }));

    State.setTimeout(() => {
        explain('① PostPage 没有指令，默认是 Server Component，能取数但不能用 useState。', 'info');
        codeHL([1, 4]);
        svrCard('svr-server', 'PostPage()<br><span style="color:var(--purple)">Server Component</span>', 'var(--purple)');
        svrStatus('服务端：PostPage 默认在服务端');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 它在服务端 await 取文章数据，渲染标题与正文（静态部分）。', 'info');
        codeHL([5, 8]);
        svrCard('svr-server', 'await getPost()<br>渲染 &lt;h1&gt;/&lt;p&gt;（静态壳）', 'var(--green)');
        svrStatus('服务端：取数 + 渲染静态内容');
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 需要点击交互的 LikeButton 顶部声明 \'use client\'，划出客户端边界。', 'warn');
        codeHL([18, 19]);
        svrCard('svr-server', '遇到 &lt;LikeButton/&gt;<br><span style="color:var(--blue)">客户端边界占位</span>', 'var(--blue)');
        svrStatus("边界：'use client' 标记的组件下发到客户端");
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 服务端把「静态 HTML + 客户端组件的 JS」一起下发。', 'info');
        codeHL([11, 12]);
        svrNetLabel('← HTML + JS');
        if ($('svr-net')) {
            flyBall($('svr-net'), { dir: 'l2r', label: 'HTML', color: 'var(--green)', dur: '0.9s', top: '35%' });
            flyBall($('svr-net'), { dir: 'l2r', label: 'JS', color: 'var(--blue)', dur: '0.9s', top: '65%' });
        }
        svrCard('svr-client', '收到静态 HTML<br>+ LikeButton 的 JS', 'var(--green)');
        svrStatus('客户端：HTML 先显示，等待注水');
        setMetrics('4');
    }, spd(3900));

    State.setTimeout(() => {
        explain('⑤ 浏览器对 LikeButton 注水（hydration），useState/onClick 生效，可点击。', 'success');
        codeHL([22, 23]);
        svrCard('svr-client', '💧 注水 LikeButton<br>👍 可点击（useState）', 'var(--pink)', 'bounce-in');
        svrStatus('客户端：交互组件注水完成');
        setMetrics('5');
    }, spd(5100));

    State.setTimeout(() => {
        explain('✓ 原则：默认服务端，把交互边界尽量「下推到叶子」，客户端 JS 越少越好。', 'success');
        svrStatus('✓ 演示完成：Server 默认 + Client 叶子');
        State.setRunning(mod, false);
    }, spd(6300));
};

// ==================== 3. 服务端数据获取（直连数据源） ====================
Simulators.serverFetch = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 服务端数据获取（直连数据源） =====', 'info');
    explain('async Server Component 可在渲染前直接 await 数据库/API。', 'info');
    setMetrics('0', 'await', '1 次往返');

    viz(svrShell({
        title: 'UsersPage：服务端直接 await 数据库，再渲染下发',
        serverHint: 'async 组件 + 数据库',
        clientHint: '无需二次请求'
    }));

    State.setTimeout(() => {
        explain('① UsersPage 本身是 async 函数，可在渲染前 await 数据。', 'info');
        codeHL(5);
        svrCard('svr-server', 'UsersPage()<br><span style="color:var(--purple)">async Server Component</span>', 'var(--purple)');
        svrCard('svr-server', '🗄️ 数据库 users 表', 'var(--yellow)');
        svrStatus('服务端：组件可直接 await 取数');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 直接在组件里查询数据库；凭证只在服务端，不会暴露给浏览器。', 'info');
        codeHL(7);
        svrCard('svr-server', "await sql\`SELECT id,name FROM users\`<br><span style=\"color:var(--text-muted)\">服务端内部查询，无公网请求</span>", 'var(--blue)');
        svrStatus('服务端：执行 SQL 查询（内部直连）');
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 数据库把结果返回给服务端组件（这一步发生在服务端内部）。', 'info');
        codeHL([8, 10]);
        svrCard('svr-server', '← rows: [{1,Max},{2,Lin}]', 'var(--green)');
        svrStatus('服务端：拿到查询结果');
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 数据就绪后直接 map 渲染成列表 HTML。', 'info');
        codeHL([15, 18]);
        svrCard('svr-server', '渲染 &lt;ul&gt;<br>&lt;li&gt;Max&lt;/li&gt;&lt;li&gt;Lin&lt;/li&gt;', 'var(--green)');
        svrStatus('服务端：数据 → 列表 HTML');
        setMetrics('4');
    }, spd(3800));

    State.setTimeout(() => {
        explain('⑤ 带数据的 HTML 一次性下发；客户端无需 loading、无二次请求。', 'success');
        codeHL([16, 17]);
        svrNetLabel('← 带数据 HTML');
        if ($('svr-net')) flyBall($('svr-net'), { dir: 'l2r', label: '📄', color: 'var(--green)', dur: '0.9s', top: '50%' });
        svrCard('svr-client', '直接显示用户列表<br><span style="color:var(--text-muted)">无 loading 闪烁</span>', 'var(--green)');
        svrStatus('客户端：首屏即完整数据');
        setMetrics('5');
    }, spd(4900));

    State.setTimeout(() => {
        explain('✓ 服务端取数：数据在服务端取好再渲染，省去客户端额外往返。', 'success');
        svrStatus('✓ 演示完成：服务端直连数据源');
        State.setRunning(mod, false);
    }, spd(6100));
};

// ==================== 4. 客户端数据获取 ====================
Simulators.clientFetch = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 客户端数据获取 =====', 'info');
    explain("'use client' 组件用 useEffect + fetch 在浏览器里取数，伴随加载态。", 'info');
    setMetrics('0', 'fetch', '浏览器');

    viz(svrShell({
        title: 'LiveComments：组件挂载后在浏览器发请求取数',
        serverHint: '只提供 API 端点',
        clientHint: "'use client' + useEffect"
    }));

    State.setTimeout(() => {
        explain('① 组件顶部 \'use client\'，才能使用 useState / useEffect。', 'info');
        codeHL(1);
        svrCard('svr-client', "LiveComments()<br><span style=\"color:var(--blue)\">'use client'</span>", 'var(--blue)');
        svrCard('svr-server', '🛣️ /api/comments 端点', 'var(--purple)');
        svrStatus('客户端：声明为 Client Component');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 首次渲染：comments 为空、isLoading=true，先显示加载态。', 'info');
        codeHL([5, 6]);
        svrCard('svr-client', 'state: comments=[]<br>isLoading=true → 「评论加载中...」', 'var(--yellow)');
        svrStatus('客户端：渲染 loading 占位');
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 组件挂载后 useEffect 触发，向 API 发起 fetch 请求。', 'info');
        codeHL([10, 13]);
        svrNetLabel('请求 →');
        if ($('svr-net')) flyBall($('svr-net'), { dir: 'r2l', label: 'GET', color: 'var(--blue)', dur: '0.9s', top: '35%' });
        svrCard('svr-server', '收到 GET /api/comments?post=…<br>查询并返回 JSON', 'var(--purple)');
        svrStatus('网络：浏览器 → 服务端 API（此时仍在 loading）');
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 响应回到浏览器，setComments 写入数据并触发重渲染。', 'info');
        codeHL([14, 15]);
        svrNetLabel('← JSON');
        if ($('svr-net')) flyBall($('svr-net'), { dir: 'l2r', label: 'JSON', color: 'var(--green)', dur: '0.9s', top: '65%' });
        svrCard('svr-client', 'setComments(data)<br>setIsLoading(false)', 'var(--green)');
        svrStatus('客户端：收到 JSON，更新 state');
        setMetrics('4');
    }, spd(3900));

    State.setTimeout(() => {
        explain('⑤ isLoading=false，渲染真正的评论列表。', 'success');
        codeHL([19, 20]);
        svrCard('svr-client', '渲染评论列表<br>&lt;li&gt;…&lt;/li&gt;', 'var(--green)', 'bounce-in');
        svrStatus('客户端：显示评论（取数发生在浏览器）');
        setMetrics('5');
    }, spd(5100));

    State.setTimeout(() => {
        explain('✓ 客户端取数：请求在浏览器发生、必有加载态；适合交互/实时数据。', 'success');
        svrStatus('✓ 演示完成：客户端 useEffect + fetch');
        State.setRunning(mod, false);
    }, spd(6300));
};

// ==================== 5. SQLite/数据库集成 & 整库迁移 ====================
Simulators.dbIntegration = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== SQLite/数据库集成 & 整库迁移 =====', 'info');
    explain('用 better-sqlite3 在服务端连库，把硬编码数据迁移进数据库直接查询。', 'info');
    setMetrics('0', 'migrate', 'SQLite');

    viz(svrShell({
        title: '硬编码数据 → SQLite，Server Component 直接查库',
        serverHint: 'better-sqlite3 + data.db',
        clientHint: '收到渲染好的页面'
    }));

    State.setTimeout(() => {
        explain('① 在服务端用 better-sqlite3 打开（或创建）本地 data.db 文件。', 'info');
        codeHL([2, 3]);
        svrCard('svr-server', "import sql from 'better-sqlite3'<br>db = sql('data.db')  📁", 'var(--purple)');
        svrStatus('服务端：连接本地 SQLite 数据库');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 迁移第一步：用 CREATE TABLE 建表（meals 表）。', 'info');
        codeHL([7, 14]);
        svrCard('svr-server', 'CREATE TABLE IF NOT EXISTS meals<br>(id, title, slug UNIQUE) 🗄️', 'var(--yellow)');
        svrStatus('迁移：建表结构');
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 迁移第二步：把原本硬编码的数据灌入数据库（一次性 seed）。', 'info');
        svrCard('svr-server', '硬编码数组 ➜ INSERT 进 meals<br><span style="color:var(--text-muted)">数据从代码迁到数据库</span>', 'var(--green)');
        svrStatus('迁移：seed 硬编码数据入库');
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 封装查询函数 getMeals()，只在服务端运行。', 'info');
        codeHL([17, 19]);
        svrCard('svr-server', "getMeals():<br>db.prepare('SELECT * FROM meals').all()", 'var(--blue)');
        svrStatus('服务端：封装数据库查询');
        setMetrics('4');
    }, spd(3800));

    State.setTimeout(() => {
        explain('⑤ Server Component 里直接调用 getMeals()，无需中间 API 层。', 'success');
        codeHL([22, 24]);
        svrCard('svr-server', 'MealsPage: const meals = getMeals()<br>→ 渲染 &lt;MealsGrid/&gt;', 'var(--green)');
        svrCard('svr-client', '收到渲染好的美食页面', 'var(--green)', 'bounce-in');
        svrStatus('客户端：直接得到数据库驱动的页面');
        setMetrics('5');
    }, spd(4900));

    State.setTimeout(() => {
        explain('✓ 全栈持久化：服务端直连数据库读写，组件层直接查询，省去额外接口。', 'success');
        svrStatus('✓ 演示完成：SQLite 集成 + 整库迁移');
        State.setRunning(mod, false);
    }, spd(6100));
};

// ==================== 6. loading.js 加载态 ====================
Simulators.loadingUi = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== loading.js 加载态 =====', 'info');
    explain('loading.js 与 page.js 同级，数据加载期间自动作为后备 UI 显示。', 'info');
    setMetrics('0', 'Suspense', '占位');

    viz(svrShell({
        title: 'page 在服务端 await 慢数据，loading.js 先顶上',
        serverHint: 'page.js await 慢数据',
        clientHint: '先看到 loading 占位'
    }));

    State.setTimeout(() => {
        explain('① MealsPage 开始 await 一个较慢的数据查询。', 'info');
        codeHL(16);
        svrCard('svr-server', 'MealsPage: await getSlowMeals()<br><span style="color:var(--yellow)">⏳ 数据未就绪…</span>', 'var(--yellow)');
        svrStatus('服务端：页面数据仍在加载');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② Next 基于 Suspense：await 期间自动把同级 loading.js 作为后备 UI。', 'info');
        codeHL([4, 9]);
        svrCard('svr-server', 'loading.js → 后备 UI<br>「正在抓取美食数据…」', 'var(--blue)');
        svrStatus('服务端：选用 loading.js 作为 fallback');
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ loading 占位先流式发给浏览器，用户立刻看到反馈（不空屏）。', 'info');
        codeHL([5, 8]);
        svrNetLabel('← loading UI');
        if ($('svr-net')) flyBall($('svr-net'), { dir: 'l2r', label: '⏳', color: 'var(--blue)', dur: '0.9s', top: '35%' });
        svrCard('svr-client', '显示：正在抓取美食数据… 🌀<br><span style="color:var(--text-muted)">占位先到</span>', 'var(--blue)', 'bounce-in');
        svrStatus('客户端：先显示 loading 占位');
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 服务端的慢数据终于就绪，page 渲染出真正内容。', 'info');
        codeHL(17);
        svrCard('svr-server', '✓ getSlowMeals 返回<br>渲染 &lt;MealsGrid/&gt;', 'var(--green)');
        svrStatus('服务端：数据就绪，渲染页面');
        setMetrics('4');
    }, spd(3800));

    State.setTimeout(() => {
        explain('⑤ Next 用真正的页面内容替换掉 loading 占位。', 'success');
        codeHL([18, 19]);
        svrNetLabel('← 页面内容');
        if ($('svr-net')) flyBall($('svr-net'), { dir: 'l2r', label: '📄', color: 'var(--green)', dur: '0.9s', top: '65%' });
        svrCard('svr-client', '🌀 占位被替换为美食网格<br>MealsGrid', 'var(--green)', 'bounce-in');
        svrStatus('客户端：loading → 真实内容');
        setMetrics('5');
    }, spd(4900));

    State.setTimeout(() => {
        explain('✓ loading.js：页面级加载占位，零手写状态、基于 Suspense 自动切换。', 'success');
        svrStatus('✓ 演示完成：loading.js 加载态');
        State.setRunning(mod, false);
    }, spd(6100));
};

// ==================== 7. Suspense 与流式响应 ====================
Simulators.suspenseStream = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== Suspense 与流式响应 =====', 'info');
    explain('<Suspense> 让外壳先流式发出，慢组件就绪后再补流对应片段。', 'info');
    setMetrics('0', 'stream', '分块');

    viz(svrShell({
        title: 'Dashboard：外壳先流出，SalesReport 就绪后补流',
        serverHint: '外壳快 + 慢组件',
        clientHint: '分块逐步显示'
    }));

    State.setTimeout(() => {
        explain('① 页面外壳（标题等）可立刻渲染，不依赖慢数据。', 'info');
        codeHL([6, 9]);
        svrCard('svr-server', 'DashboardPage 外壳<br>&lt;h1&gt;仪表盘&lt;/h1&gt; ✓', 'var(--green)');
        svrStatus('服务端：外壳已就绪');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 慢组件 SalesReport 被 <Suspense> 包裹，先用 fallback 占位。', 'info');
        codeHL([12, 14]);
        svrCard('svr-server', '&lt;Suspense fallback=…&gt;<br>包裹 &lt;SalesReport/&gt;（慢）', 'var(--purple)');
        svrStatus('服务端：慢组件用 Suspense 边界隔离');
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 第一段流：外壳 + fallback 立刻发给浏览器，整页不被阻塞。', 'info');
        svrNetLabel('← 块①外壳');
        if ($('svr-net')) flyBall($('svr-net'), { dir: 'l2r', label: '①', color: 'var(--green)', dur: '0.9s', top: '30%' });
        svrCard('svr-client', '标题先显示<br>「销售数据加载中…」(fallback)', 'var(--blue)', 'bounce-in');
        svrStatus('客户端：先看到外壳 + 占位（流式块①）');
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 服务端继续 await 慢组件的数据（连接保持，边算边流）。', 'info');
        codeHL([19, 20]);
        svrCard('svr-server', 'SalesReport: await getSalesSlow()<br><span style="color:var(--yellow)">⏳ 计算中…</span>', 'var(--yellow)');
        svrStatus('服务端：慢组件数据计算中');
        setMetrics('4');
    }, spd(3800));

    State.setTimeout(() => {
        explain('⑤ 慢组件就绪：把它的 HTML 作为「后续分块」补流，替换掉占位。', 'success');
        codeHL([21, 22]);
        svrNetLabel('← 块②图表');
        if ($('svr-net')) flyBall($('svr-net'), { dir: 'l2r', label: '②', color: 'var(--pink)', dur: '0.9s', top: '70%' });
        svrCard('svr-client', 'fallback 被替换为 &lt;Chart/&gt; 📊<br><span style="color:var(--text-muted)">流式补片</span>', 'var(--pink)', 'bounce-in');
        svrStatus('客户端：补流块② → 替换占位');
        setMetrics('5');
    }, spd(4900));

    State.setTimeout(() => {
        explain('✓ Suspense 流式：外壳先到、慢片段后补，细粒度加载、不阻塞整页。', 'success');
        svrStatus('✓ 演示完成：Suspense 与流式响应');
        State.setRunning(mod, false);
    }, spd(6100));
};

// ==================== 8. 错误处理 error & not-found ====================
Simulators.errorNotfound = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 错误处理 error & not-found =====', 'info');
    explain('notFound() 由 not-found.js 兜底；渲染抛错冒泡到 error.js 边界。', 'info');
    setMetrics('0', '边界', '兜底');

    viz(svrShell({
        title: '两条兜底路径：notFound() → not-found.js / 抛错 → error.js',
        serverHint: 'page 抛出 / notFound()',
        clientHint: '看到兜底界面'
    }));

    State.setTimeout(() => {
        explain('① MealPage 按 slug 取资源，准备渲染详情。', 'info');
        codeHL([4, 5]);
        svrCard('svr-server', 'MealPage: await getMeal(slug)', 'var(--purple)');
        svrStatus('服务端：尝试取资源');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 路径 A —— 资源不存在：调用 notFound() 中断渲染。', 'warn');
        codeHL([6, 7]);
        svrCard('svr-server', 'if (!meal) notFound()<br><span style="color:var(--yellow)">抛出 NEXT_NOT_FOUND</span>', 'var(--yellow)');
        svrStatus('服务端：触发 notFound()');
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 最近的 not-found.js 接住，向客户端返回 404 兜底界面。', 'info');
        codeHL([24, 25]);
        svrCard('svr-client', 'not-found.js<br>「未找到对应的美食。」', 'var(--blue)', 'bounce-in');
        svrStatus('客户端：显示 not-found.js（404）');
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 路径 B —— 渲染期抛出异常：错误向上「冒泡」到最近的 error.js。', 'error');
        codeHL([13, 15]);
        svrCard('svr-server', '渲染抛错 ✗<br><span style="color:var(--red)">冒泡到 error 边界 ↑</span>', 'var(--red)');
        svrStatus('服务端：异常冒泡到 error.js 边界');
        setMetrics('4');
    }, spd(3800));

    State.setTimeout(() => {
        explain('⑤ error.js（客户端组件）显示后备界面，并用 reset 提供重试。', 'success');
        codeHL([19, 20]);
        svrCard('svr-client', "error.js（'use client'）<br>「出错了！」+ 「重试」按钮(reset)", 'var(--pink)', 'bounce-in');
        svrStatus('客户端：error.js 兜底 + reset 重试');
        setMetrics('5');
    }, spd(4900));

    State.setTimeout(() => {
        explain('✓ 两层兜底：notFound()→not-found.js 显 404；抛错→error.js 显后备并可重试。', 'success');
        svrStatus('✓ 演示完成：error & not-found 边界');
        State.setRunning(mod, false);
    }, spd(6100));
};
