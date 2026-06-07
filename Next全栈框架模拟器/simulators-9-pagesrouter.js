/**
 * 模块九 · Pages Router 路由体系 —— 主面板模拟器
 *
 * 对应课程章节：11（Pages Router 路由基础）、12（Events 实战项目）、22（总复习中的 Pages 体系）。
 * 核心表达手法：用「pages 目录文件树 ↔ 浏览器 URL 映射 ↔ query 参数提取 ↔ _app 包裹流」
 *               表达 Pages Router 的「机制」本身 —— 关键是「文件名即路由」，
 *               与 App Router 的「文件夹 + page.js」形成对比。
 *
 * 约定（与 simulators-common.js / utils.js 契约一致）：
 *   - 公共助手 viz / spd / setMetrics / codeHL 已在 simulators-common.js 定义，勿重复定义
 *   - 所有延时用 Utils.State.setTimeout，且数值包 spd()
 *   - 每个函数结尾最后一个 setTimeout 调用 State.setRunning(mod, false) 释放运行锁
 *   - 配色用 CSS 变量：var(--blue/green/yellow/purple/pink/text/text-dim/text-muted/border)
 *   - 私有助手统一以 p9 前缀命名，避免与其它分模块文件的全局函数冲突
 *   - 严禁把 flyBall 当主动画：要画「文件→URL 映射 / query 提取 / _app 包裹」等机制
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== 模块内私有视图助手（p9 前缀，不污染其它模块） ====================
// 顶部浏览器地址栏
function p9UrlBar(id, url) {
    return `
        <div id="${id}" style="display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.35);border:1px solid var(--border);border-radius:8px;padding:7px 12px;font-family:var(--mono);font-size:13px">
            <span style="color:var(--text-muted)">🌐</span>
            <span style="color:var(--text-muted)">https://my.app</span>
            <span id="${id}-path" style="color:var(--blue)">${url}</span>
        </div>`;
}
// 设置地址栏路径文本与配色
function p9SetUrl(id, path, color) {
    const el = document.getElementById(id + '-path');
    if (el) { el.textContent = path; if (color) el.style.color = color; }
}
// 底部状态条
function p9Status(text, color) {
    const el = document.getElementById('p9-status');
    if (el) { el.innerHTML = text; el.style.color = color || 'var(--text)'; }
}
// 文件树一行（缩进 + 文件名 + 备注）
function p9Node(id, indent, label, note, color) {
    return `<div id="${id}" style="display:flex;align-items:center;gap:8px;padding:3px 6px;border-radius:4px;font-family:var(--mono);font-size:12px;transition:all .25s">
        <span style="color:var(--text-muted);white-space:pre">${'  '.repeat(indent)}</span>
        <span style="color:${color || 'var(--text-dim)'}">${label}</span>
        ${note ? `<span style="color:var(--text-muted);font-size:11px">${note}</span>` : ''}
    </div>`;
}
// 点亮文件树某节点
function p9Glow(id, color) {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.background = 'rgba(0,229,255,.10)';
    el.style.boxShadow = 'inset 3px 0 0 ' + (color || 'var(--blue)');
    const name = el.children[1];
    if (name) name.style.color = color || 'var(--blue)';
}

// ==================== M9-01 Pages 文件路由原理 & 首个页面 ====================
Simulators.pagesFileRouting = function(mod) {
    const { explain, State } = Utils;

    explain('===== Pages 文件路由原理 & 首个页面 =====', 'info');
    explain('Pages Router 的核心约定：pages 目录下「文件名即路由」，文件默认导出的组件就是页面。', 'info');
    explain('对比 App Router 的「文件夹 + page.js」：这里是文件本身就是一个路由。', 'info');
    setMetrics('0', 'pages/*.js', '文件即路由');

    viz(`
        <div style="display:flex;gap:12px;padding:8px">
            <div style="width:250px;border:1px solid var(--border);border-radius:10px;padding:10px">
                <div style="color:var(--text);font-size:12px;font-weight:bold;margin-bottom:8px">📁 pages/（约定目录）</div>
                ${p9Node('fr-f-index', 1, 'index.js', '默认导出组件', 'var(--blue)')}
                ${p9Node('fr-f-about', 1, 'about.js', '默认导出组件', 'var(--purple)')}
            </div>
            <div style="flex:1;display:flex;flex-direction:column;gap:8px">
                <div style="text-align:center;font-size:12px;color:var(--text-muted)">文件名 → URL 自动映射</div>
                <div id="fr-map" style="display:flex;flex-direction:column;gap:8px"></div>
                ${p9UrlBar('fr-url', '/')}
                <div id="fr-page" style="border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.12);color:var(--blue);padding:6px 10px;font-size:12px;font-weight:bold">📄 当前渲染的页面组件</div>
                    <div id="fr-page-body" style="padding:14px;font-size:13px;color:var(--text-muted);min-height:54px;text-align:center">等待匹配…</div>
                </div>
                <div id="p9-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
            </div>
        </div>`);

    State.setTimeout(() => {
        explain('① pages/index.js 是个特殊文件名：index 对应该层级的根路径，即首页 /。', 'info');
        codeHL([1, 3]);
        p9Glow('fr-f-index', 'var(--blue)');
        const m = document.getElementById('fr-map');
        if (m) m.innerHTML = '<div class="data-in" style="display:flex;align-items:center;gap:10px;font-family:var(--mono);font-size:12px;background:rgba(0,229,255,.08);border:1px solid var(--blue);border-radius:6px;padding:6px 10px"><span style="color:var(--blue)">pages/index.js</span><span style="color:var(--text-muted)">→</span><span style="color:var(--green)">/</span></div>';
        p9Status('约定：pages/index.js → 首页 /（无需任何配置）');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 文件默认导出（export default）的那个 React 组件，就是这个页面要渲染的内容。', 'info');
        codeHL([3, 4, 5]);
        const b = document.getElementById('fr-page-body');
        if (b) { b.innerHTML = '<b style="color:var(--green)">欢迎来到首页</b>'; b.style.color = 'var(--text)'; b.classList.add('data-in'); }
        p9Status('export default function HomePage() {…} → 渲染到 / 路径', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 再加一个文件 pages/about.js：文件名 about 直接变成 URL 段 /about，无需注册路由表。', 'info');
        codeHL([7, 8]);
        p9Glow('fr-f-about', 'var(--purple)');
        const m = document.getElementById('fr-map');
        if (m) m.innerHTML += '<div class="data-in" style="display:flex;align-items:center;gap:10px;font-family:var(--mono);font-size:12px;background:rgba(168,85,247,.08);border:1px solid var(--purple);border-radius:6px;padding:6px 10px"><span style="color:var(--purple)">pages/about.js</span><span style="color:var(--text-muted)">→</span><span style="color:var(--green)">/about</span></div>';
        p9Status('新增文件即新增路由：pages/about.js → /about', 'var(--purple)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 访问 /about：Next 按文件名匹配到 about.js，渲染它默认导出的组件。', 'info');
        codeHL([8, 9]);
        p9SetUrl('fr-url', '/about', 'var(--purple)');
        const b = document.getElementById('fr-page-body');
        if (b) { b.innerHTML = '<b style="color:var(--purple)">关于我们</b>'; b.classList.add('bounce-in'); }
        const p = document.getElementById('fr-page');
        if (p) p.style.borderColor = 'var(--purple)';
        p9Status('匹配 /about → about.js 的组件被渲染', 'var(--purple)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('✓ 关键区别：Pages Router 是「文件即路由」（index.js / about.js）；App Router 才是「文件夹 + page.js」。演示完成。', 'success');
        codeHL([12, 13, 15]);
        p9Status('✓ 文件即路由：pages/*.js 文件名直接决定 URL', 'var(--green)');
        setMetrics('5');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M9-02 嵌套路径与路由 ====================
Simulators.pagesNested = function(mod) {
    const { explain, State } = Utils;

    explain('===== 嵌套路径与路由 =====', 'info');
    explain('在 pages 下用文件夹嵌套，就能表达多级 URL：文件夹名 = 路径段。', 'info');
    explain('文件夹里的 index.js 对应该文件夹本身的路径，其它文件名各自成段。', 'info');
    setMetrics('0', 'pages/folder/*', '多级路径');

    viz(`
        <div style="display:flex;gap:12px;padding:8px">
            <div style="width:260px;border:1px solid var(--border);border-radius:10px;padding:10px">
                <div style="color:var(--text);font-size:12px;font-weight:bold;margin-bottom:8px">📁 pages/</div>
                ${p9Node('ne-f-pf', 1, 'portfolio/', '文件夹 = 路径段', 'var(--purple)')}
                ${p9Node('ne-f-idx', 2, 'index.js', '→ /portfolio', 'var(--blue)')}
                ${p9Node('ne-f-list', 2, 'list.js', '→ /portfolio/list', 'var(--green)')}
                ${p9Node('ne-f-cli', 2, 'clients.js', '→ /portfolio/clients', 'var(--yellow)')}
            </div>
            <div style="flex:1;display:flex;flex-direction:column;gap:8px">
                ${p9UrlBar('ne-url', '/')}
                <div style="text-align:center;font-size:12px;color:var(--text-muted)">文件夹层级 → URL 层级</div>
                <div id="ne-map" style="display:flex;flex-direction:column;gap:6px;min-height:54px"></div>
                <div id="p9-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
            </div>
        </div>`);

    const addMap = (file, url, color) => {
        const m = document.getElementById('ne-map');
        if (!m) return;
        const row = document.createElement('div');
        row.className = 'data-in';
        row.style.cssText = `display:flex;align-items:center;gap:10px;font-family:var(--mono);font-size:12px;background:rgba(0,0,0,.25);border-left:3px solid ${color};border-radius:0 6px 6px 0;padding:6px 10px`;
        row.innerHTML = `<span style="color:var(--text-dim)">${file}</span><span style="color:var(--text-muted)">→</span><span style="color:${color}">${url}</span>`;
        m.appendChild(row);
    };

    State.setTimeout(() => {
        explain('① 在 pages 下建一个 portfolio/ 文件夹：这个文件夹名将成为 URL 的第一段。', 'info');
        codeHL([1, 2]);
        p9Glow('ne-f-pf', 'var(--purple)');
        p9Status('pages/portfolio/ 文件夹 → URL 段 /portfolio');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 文件夹里的 index.js 对应「文件夹自身」的路径：pages/portfolio/index.js → /portfolio。', 'info');
        codeHL([2, 3]);
        p9Glow('ne-f-idx', 'var(--blue)');
        p9SetUrl('ne-url', '/portfolio', 'var(--blue)');
        addMap('pages/portfolio/index.js', '/portfolio', 'var(--blue)');
        p9Status('index.js → 文件夹根路径 /portfolio', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 同文件夹下其它文件名各自成段：list.js → /portfolio/list。', 'info');
        codeHL([7, 8]);
        p9Glow('ne-f-list', 'var(--green)');
        p9SetUrl('ne-url', '/portfolio/list', 'var(--green)');
        addMap('pages/portfolio/list.js', '/portfolio/list', 'var(--green)');
        p9Status('list.js → /portfolio/list（文件名拼到文件夹后面）', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 再加 clients.js → /portfolio/clients：嵌套越深，文件夹层级就映射成越长的 URL。', 'info');
        codeHL([13, 14, 15]);
        p9Glow('ne-f-cli', 'var(--yellow)');
        p9SetUrl('ne-url', '/portfolio/clients', 'var(--yellow)');
        addMap('pages/portfolio/clients.js', '/portfolio/clients', 'var(--yellow)');
        p9Status('clients.js → /portfolio/clients', 'var(--yellow)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('✓ 规律：文件夹层级 = URL 层级；index.js = 该层根路径，其它文件名 = 下一段。演示完成。', 'success');
        codeHL([12, 13, 14, 15]);
        p9Status('✓ 文件夹嵌套 → 多级路径，index.js 代表文件夹本身', 'var(--green)');
        setMetrics('5');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M9-03 动态路径与提取参数 ====================
Simulators.pagesDynamic = function(mod) {
    const { explain, State } = Utils;

    explain('===== 动态路径与提取参数 =====', 'info');
    explain('文件名用方括号 [id].js 就成为动态路由，能匹配该段的任意值。', 'info');
    explain('客户端用 useRouter().query.id 取参；服务端用 context.params.id 取参。', 'info');
    setMetrics('0', '[id].js', 'query.id');

    viz(`
        <div style="display:flex;gap:12px;padding:8px">
            <div style="width:240px;border:1px solid var(--border);border-radius:10px;padding:10px">
                <div style="color:var(--text);font-size:12px;font-weight:bold;margin-bottom:8px">📁 pages/portfolio/</div>
                ${p9Node('dy-f-id', 1, '[id].js', '动态文件名', 'var(--purple)')}
            </div>
            <div style="flex:1;display:flex;flex-direction:column;gap:8px">
                ${p9UrlBar('dy-url', '/portfolio/abc')}
                <div style="display:flex;align-items:center;gap:10px;justify-content:center">
                    <div id="dy-seg" style="font-family:var(--mono);font-size:13px;background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:6px 12px;color:var(--text-muted)">URL 段：abc</div>
                    <span style="font-size:18px;color:var(--text-muted)">➜</span>
                    <div id="dy-query" style="font-family:var(--mono);font-size:13px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:6px 12px;color:var(--text-muted)">router.query.id = ?</div>
                </div>
                <div id="dy-page" style="border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.12);color:var(--blue);padding:6px 10px;font-size:12px;font-weight:bold">📄 [id].js 渲染结果</div>
                    <div id="dy-page-body" style="padding:14px;font-size:13px;color:var(--text-muted);min-height:46px;text-align:center">等待取参…</div>
                </div>
                <div id="p9-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
            </div>
        </div>`);

    State.setTimeout(() => {
        explain('① 文件名加方括号 [id].js 就是动态路由：[id] 是占位符，能接住 /portfolio/任意值。', 'info');
        codeHL([1, 2]);
        p9Glow('dy-f-id', 'var(--purple)');
        p9Status('pages/portfolio/[id].js → 匹配 /portfolio/abc、/portfolio/xyz …');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 访问 /portfolio/abc：URL 里 [id] 这一段的实际值是 "abc"。', 'info');
        codeHL([6]);
        const s = document.getElementById('dy-seg');
        if (s) { s.style.color = 'var(--blue)'; s.style.borderColor = 'var(--blue)'; s.style.borderStyle = 'solid'; s.classList.add('cpu-flash'); }
        p9Status('URL 段 abc 将被绑定到占位符 [id]', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 组件里调 useRouter()，从 router.query 读出 id —— 即 router.query.id === "abc"。', 'info');
        codeHL([4, 5, 7]);
        const q = document.getElementById('dy-query');
        if (q) { q.innerHTML = 'router.query.id = <b style="color:var(--green)">"abc"</b>'; q.style.color = 'var(--text)'; q.style.borderColor = 'var(--green)'; q.classList.add('data-in'); }
        p9Status('useRouter().query.id 提取到动态段的值 "abc"', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 拿到 id 就能渲染对应详情（这里直接显示出来）。', 'info');
        codeHL([8]);
        const b = document.getElementById('dy-page-body');
        if (b) { b.innerHTML = '<b style="color:var(--green)">作品详情：abc</b>'; b.style.color = 'var(--text)'; b.classList.add('bounce-in'); }
        p9Status('页面渲染：<h1>作品详情：{itemId}</h1>', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 服务端取参方式不同：在 getServerSideProps(context) 里用 context.params.id（与 query.id 同值）。演示完成。', 'success');
        codeHL([11, 12, 13]);
        p9Status('✓ 动态路由 [id].js：客户端用 query.id，服务端用 context.params.id', 'var(--green)');
        setMetrics('5');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M9-04 嵌套动态路由 ====================
Simulators.pagesNestedDynamic = function(mod) {
    const { explain, State } = Utils;

    explain('===== 嵌套动态路由 =====', 'info');
    explain('动态文件夹 [id] 里再放一个动态文件 [clientproject].js，就能表达多个动态段。', 'info');
    explain('两个动态段会同时出现在 query 中，可一次解构取出。', 'info');
    setMetrics('0', '[id]/[x].js', '多动态段');

    viz(`
        <div style="display:flex;gap:12px;padding:8px">
            <div style="width:280px;border:1px solid var(--border);border-radius:10px;padding:10px">
                <div style="color:var(--text);font-size:12px;font-weight:bold;margin-bottom:8px">📁 pages/clients/</div>
                ${p9Node('nd-f-id', 1, '[id]/', '动态文件夹', 'var(--purple)')}
                ${p9Node('nd-f-idx', 2, 'index.js', '→ /clients/:id', 'var(--blue)')}
                ${p9Node('nd-f-proj', 2, '[clientproject].js', '→ /clients/:id/:project', 'var(--green)')}
            </div>
            <div style="flex:1;display:flex;flex-direction:column;gap:8px">
                ${p9UrlBar('nd-url', '/clients/max')}
                <div style="display:flex;gap:8px;justify-content:center" id="nd-segs"></div>
                <div id="nd-query" style="border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,0,0,.25);color:var(--text-muted);padding:6px 10px;font-size:12px;font-weight:bold">📦 router.query（多段同时存在）</div>
                    <div id="nd-query-body" style="padding:12px;font-family:var(--mono);font-size:12px;color:var(--text-muted);min-height:46px">等待匹配…</div>
                </div>
                <div id="p9-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
            </div>
        </div>`);

    State.setTimeout(() => {
        explain('① pages/clients/[id]/ 是动态文件夹，其中 index.js 对应单段动态路由 /clients/:id。', 'info');
        codeHL([1, 4, 5]);
        p9Glow('nd-f-id', 'var(--purple)');
        p9Glow('nd-f-idx', 'var(--blue)');
        const s = document.getElementById('nd-segs');
        if (s) s.innerHTML = '<span class="bounce-in" style="font-family:var(--mono);font-size:13px;background:rgba(0,229,255,.15);border:1px solid var(--blue);border-radius:6px;padding:5px 12px;color:var(--blue)">id = "max"</span>';
        const q = document.getElementById('nd-query-body');
        if (q) { q.innerHTML = '{ id: "max" }'; q.style.color = 'var(--blue)'; }
        p9Status('/clients/max → query.id = "max"（第一个动态段）', 'var(--blue)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 在 [id]/ 文件夹内再放一个动态文件 [clientproject].js，就形成两级动态段。', 'info');
        codeHL([10, 11]);
        p9Glow('nd-f-proj', 'var(--green)');
        p9Status('pages/clients/[id]/[clientproject].js → /clients/:id/:clientproject', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 访问 /clients/max/website：两段分别匹配 [id]=max 与 [clientproject]=website。', 'info');
        codeHL([12]);
        p9SetUrl('nd-url', '/clients/max/website', 'var(--green)');
        const s = document.getElementById('nd-segs');
        if (s) s.innerHTML =
            '<span class="bounce-in" style="font-family:var(--mono);font-size:13px;background:rgba(0,229,255,.15);border:1px solid var(--blue);border-radius:6px;padding:5px 12px;color:var(--blue)">id = "max"</span>' +
            '<span class="bounce-in" style="font-family:var(--mono);font-size:13px;background:rgba(34,197,94,.15);border:1px solid var(--green);border-radius:6px;padding:5px 12px;color:var(--green)">clientproject = "website"</span>';
        p9Status('两段动态值：id=max、clientproject=website', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 两个动态段会同时进入 router.query，可用解构一次取出 { id, clientproject }。', 'info');
        codeHL([13, 14]);
        const q = document.getElementById('nd-query-body');
        if (q) { q.innerHTML = '{ id: "max", clientproject: "website" }'; q.style.color = 'var(--green)'; q.parentElement.style.borderColor = 'var(--green)'; q.classList.add('data-in'); }
        p9Status('const { id, clientproject } = useRouter().query', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('✓ 嵌套动态路由：动态文件夹 [id] 套动态文件 [clientproject]，多段动态值都在 query 里。演示完成。', 'success');
        codeHL([12, 13, 14, 15]);
        p9Status('✓ [id]/[clientproject].js → 多动态段同时可取', 'var(--green)');
        setMetrics('5');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M9-05 catch-all 路由（Pages） ====================
Simulators.pagesCatchAll = function(mod) {
    const { explain, State } = Utils;

    explain('===== catch-all 路由（Pages）=====', 'info');
    explain('文件名写 [...slug].js，就能用一个文件捕获后面任意多段路径。', 'info');
    explain('被捕获的多段会打包成数组放进 router.query.slug。', 'info');
    setMetrics('0', '[...slug].js', '段数组');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            ${p9UrlBar('ca-url', '/2024/05')}
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;padding:4px">
                <span style="font-family:var(--mono);font-size:12px;color:var(--text-muted)">路径分段：</span>
                <div id="ca-segs" style="display:flex;gap:6px"></div>
            </div>
            <div style="text-align:center;font-size:18px;color:var(--text-muted)">⬇ 被 <span style="font-family:var(--mono);color:var(--blue)">pages/[...slug].js</span> 捕获</div>
            <div style="border:1px solid var(--blue);border-radius:10px;overflow:hidden">
                <div style="background:rgba(0,229,255,.12);color:var(--blue);padding:6px 10px;font-size:12px;font-weight:bold">📦 router.query.slug（段数组）</div>
                <div id="ca-arr" style="padding:12px;display:flex;gap:8px;justify-content:center;min-height:46px;align-items:center;font-family:var(--mono);color:var(--text-muted)">等待捕获…</div>
            </div>
            <div id="ca-page" style="border:1px dashed var(--border);border-radius:10px;padding:12px;font-size:13px;color:var(--text-muted);text-align:center;transition:all .3s">页面渲染结果…</div>
            <div id="p9-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`);

    const segVals = ['2024', '05'];

    State.setTimeout(() => {
        explain('① 普通动态段 [id] 只接一段；而 [...slug] 是 catch-all，能接住后面任意多段。', 'info');
        codeHL([1]);
        const box = document.getElementById('ca-segs');
        if (box) {
            box.innerHTML = segVals.map((s, i) =>
                `<span id="ca-seg-${i}" style="font-family:var(--mono);font-size:13px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:5px 10px;color:var(--text-muted);transition:all .3s">${s}</span>`
            ).join('<span style="color:var(--text-muted)">/</span>');
        }
        p9Status('/2024/05 共 2 段，由 [...slug] 统一捕获');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② [...slug] 把这些段逐一收进数组：router.query.slug = ["2024", "05"]。', 'info');
        codeHL([4, 5, 6]);
        const arr = document.getElementById('ca-arr');
        if (arr) arr.innerHTML = '';
        segVals.forEach((s, i) => {
            State.setTimeout(() => {
                const seg = document.getElementById('ca-seg-' + i);
                if (seg) { seg.style.color = 'var(--blue)'; seg.style.borderColor = 'var(--blue)'; seg.classList.add('cpu-flash'); }
                if (arr) {
                    const chip = document.createElement('span');
                    chip.className = 'bounce-in';
                    chip.style.cssText = 'font-family:var(--mono);font-size:13px;background:rgba(0,229,255,.15);border:1px solid var(--blue);border-radius:6px;padding:5px 10px;color:var(--blue)';
                    chip.textContent = '"' + s + '"';
                    arr.appendChild(chip);
                }
            }, spd(i * 350));
        });
        p9Status('逐段捕获：["2024", "05"] —— query.slug 是数组而非单值', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 注意首屏可能 slug 还未就绪（undefined），实战常先做加载判断再读数组。', 'warn');
        codeHL([7, 8]);
        const arr = document.getElementById('ca-arr');
        if (arr) { arr.style.color = 'var(--green)'; arr.parentElement.style.borderColor = 'var(--green)'; }
        p9Status('if (!slug) return <p>加载中…</p> —— 防御 undefined', 'var(--yellow)');
        setMetrics('3');
    }, spd(3300));

    State.setTimeout(() => {
        explain('④ 拿到数组就能按位置解释每一段：slug[0] 是年、slug[1] 是月。', 'info');
        codeHL([9, 10, 11]);
        const p = document.getElementById('ca-page');
        if (p) { p.innerHTML = '<b style="color:var(--green)">2024 年 05 月的活动</b>'; p.style.color = 'var(--text)'; p.style.borderColor = 'var(--green)'; p.style.borderStyle = 'solid'; p.classList.add('data-in'); }
        p9Status('year = slug[0]、month = slug[1] → 渲染对应内容', 'var(--green)');
        setMetrics('4');
    }, spd(4500));

    State.setTimeout(() => {
        explain('✓ 实战：Events 的 /events/[...slug] 就用它接住 [年, 月] 等可变筛选段；服务端用 context.params.slug 取同样数组。演示完成。', 'success');
        codeHL([14, 15]);
        p9Status('✓ catch-all [...slug].js：一个文件接任意多段，query.slug 得段数组', 'var(--green)');
        setMetrics('5');
        State.setRunning(mod, false);
    }, spd(5700));
};

// ==================== M9-06 Link 导航 & href 写法 ====================
Simulators.pagesLink = function(mod) {
    const { explain, State } = Utils;

    explain('===== Link 导航 & href 写法 =====', 'info');
    explain('用 next/link 的 <Link> 做客户端导航，保留 SPA 体验、不整页刷新。', 'info');
    explain('href 可以是字符串，也可以是 { pathname, query } 对象。', 'info');
    setMetrics('0', 'next/link', '客户端导航');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            ${p9UrlBar('lk-url', '/')}
            <div style="display:flex;gap:10px;align-items:stretch">
                <div style="flex:1;border:1px solid var(--blue);border-radius:10px;overflow:hidden">
                    <div style="background:rgba(0,229,255,.12);color:var(--blue);padding:6px 10px;font-size:12px;font-weight:bold">🔗 三种 href 写法</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px">
                        <div id="lk-a" style="border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-family:var(--mono);font-size:11px;color:var(--text-dim);transition:all .3s">&lt;Link href="/portfolio"&gt;</div>
                        <div id="lk-b" style="border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-family:var(--mono);font-size:11px;color:var(--text-dim);transition:all .3s">&lt;Link href={\`/portfolio/\${id}\`}&gt;</div>
                        <div id="lk-c" style="border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-family:var(--mono);font-size:11px;color:var(--text-dim);transition:all .3s">&lt;Link href={{ pathname, query }}&gt;</div>
                    </div>
                </div>
                <div style="width:48px;display:flex;align-items:center;justify-content:center"><div id="lk-arrow" style="font-size:20px;color:var(--text-muted);transition:all .3s">➜</div></div>
                <div id="lk-page" style="flex:1;border:1px dashed var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,0,0,.25);color:var(--text-muted);padding:6px 10px;font-size:12px;font-weight:bold">📄 目标页面（客户端切换）</div>
                    <div id="lk-page-body" style="padding:14px;font-size:13px;color:var(--text-muted);min-height:90px;display:flex;align-items:center;justify-content:center;text-align:center">点击链接后无刷新切换…</div>
                </div>
            </div>
            <div id="p9-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`);

    State.setTimeout(() => {
        explain('① 从 next/link 导入 Link；它替代 <a>，点击时由客户端拦截做无刷新跳转。', 'info');
        codeHL([1, 7]);
        p9Status('import Link from "next/link" —— 客户端导航，保留状态不整页刷新');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 写法一：href 直接写字符串路径（最常见）。点击 /portfolio 即切换。', 'info');
        codeHL([7, 8]);
        const a = document.getElementById('lk-a');
        if (a) { a.style.borderColor = 'var(--blue)'; a.style.color = 'var(--blue)'; a.classList.add('cpu-flash'); }
        p9SetUrl('lk-url', '/portfolio', 'var(--blue)');
        const b = document.getElementById('lk-page-body');
        if (b) { b.innerHTML = '<b style="color:var(--blue)">作品集 /portfolio</b>'; b.style.color = 'var(--text)'; b.classList.add('data-in'); }
        const ar = document.getElementById('lk-arrow'); if (ar) ar.style.color = 'var(--blue)';
        p9Status('href="/portfolio" → 客户端切换到 /portfolio', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 写法二：动态路径用模板字符串拼接，例如 href={`/portfolio/${id}`}。', 'info');
        codeHL([10, 11]);
        const a = document.getElementById('lk-b');
        if (a) { a.style.borderColor = 'var(--purple)'; a.style.color = 'var(--purple)'; a.classList.add('cpu-flash'); }
        p9SetUrl('lk-url', '/portfolio/abc', 'var(--purple)');
        const b = document.getElementById('lk-page-body');
        if (b) { b.innerHTML = '<b style="color:var(--purple)">作品详情 /portfolio/abc</b>'; b.classList.add('bounce-in'); }
        const ar = document.getElementById('lk-arrow'); if (ar) ar.style.color = 'var(--purple)';
        p9Status('href={`/portfolio/${id}`} → 拼出动态路径', 'var(--purple)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 写法三：href 写对象 { pathname, query }，更结构化地表达动态段与查询参数。', 'info');
        codeHL([13, 14, 15, 16]);
        const a = document.getElementById('lk-c');
        if (a) { a.style.borderColor = 'var(--green)'; a.style.color = 'var(--green)'; a.classList.add('cpu-flash'); }
        p9SetUrl('lk-url', '/clients/max', 'var(--green)');
        const b = document.getElementById('lk-page-body');
        if (b) { b.innerHTML = '<b style="color:var(--green)">客户 Max</b><br><span style="font-family:var(--mono);font-size:11px;color:var(--text-dim)">pathname:/clients/[id], query:{id:"max"}</span>'; b.classList.add('bounce-in'); }
        const ar = document.getElementById('lk-arrow'); if (ar) ar.style.color = 'var(--green)';
        p9Status('href={{ pathname:"/clients/[id]", query:{ id:"max" } }}', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('✓ Link 三种 href 写法：字符串 / 模板字符串 / { pathname, query } 对象，都走客户端无刷新导航。演示完成。', 'success');
        codeHL([17, 18, 19]);
        const p = document.getElementById('lk-page'); if (p) p.style.borderColor = 'var(--green)';
        p9Status('✓ next/link：客户端导航，href 支持字符串与对象两种写法', 'var(--green)');
        setMetrics('5');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M9-07 编程式导航 ====================
Simulators.pagesProgrammatic = function(mod) {
    const { explain, State } = Utils;

    explain('===== 编程式导航 =====', 'info');
    explain('不是点链接，而是用代码跳转：useRouter().push(目标路径)。', 'info');
    explain('常见于表单提交、登录成功等回调里，处理完逻辑再跳转。', 'info');
    setMetrics('0', 'router.push()', '代码跳转');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            ${p9UrlBar('pg-url', '/events')}
            <div style="display:flex;gap:10px;align-items:stretch">
                <div style="flex:1;border:1px solid var(--blue);border-radius:10px;overflow:hidden">
                    <div style="background:rgba(0,229,255,.12);color:var(--blue);padding:6px 10px;font-size:12px;font-weight:bold">📝 筛选表单（事件回调）</div>
                    <div style="padding:12px;display:flex;flex-direction:column;gap:8px">
                        <div style="display:flex;gap:8px">
                            <div style="flex:1;background:rgba(0,0,0,.3);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;color:var(--text-dim)">year: 2024</div>
                            <div style="flex:1;background:rgba(0,0,0,.3);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;color:var(--text-dim)">month: 05</div>
                        </div>
                        <button id="pg-btn" style="background:var(--blue);color:#000;border:none;border-radius:6px;padding:9px;font-size:13px;cursor:pointer">筛选活动（提交）</button>
                    </div>
                </div>
                <div style="width:60px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px">
                    <div id="pg-step" style="font-size:11px;color:var(--text-muted);text-align:center">待提交</div>
                    <div id="pg-arrow" style="font-size:20px;color:var(--text-muted);transition:all .3s">➜</div>
                </div>
                <div id="pg-page" style="flex:1;border:1px dashed var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,0,0,.25);color:var(--text-muted);padding:6px 10px;font-size:12px;font-weight:bold">📄 目标页面</div>
                    <div id="pg-page-body" style="padding:14px;font-size:13px;color:var(--text-muted);min-height:90px;display:flex;align-items:center;justify-content:center;text-align:center">等待 push 跳转…</div>
                </div>
            </div>
            <div id="p9-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`);

    State.setTimeout(() => {
        explain('① 在组件里拿到 router 实例：const router = useRouter()。', 'info');
        codeHL([1, 4]);
        p9Status('useRouter() 提供 push/replace/back 等编程式导航方法');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 用户点「提交」触发 handleSubmit；先 event.preventDefault() 阻止表单默认刷新。', 'info');
        codeHL([6, 7]);
        const btn = document.getElementById('pg-btn');
        if (btn) { btn.classList.add('cpu-flash'); btn.textContent = '提交中…'; }
        const st = document.getElementById('pg-step'); if (st) { st.textContent = '提交'; st.style.color = 'var(--blue)'; }
        p9Status('handleSubmit：event.preventDefault() 先拦住默认提交', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 回调里处理好数据（这里拿到 year=2024、month=05），准备目标路径。', 'info');
        codeHL([8, 9]);
        const st = document.getElementById('pg-step'); if (st) { st.textContent = '组装路径'; st.style.color = 'var(--yellow)'; }
        p9Status('在回调里组装路径：`/events/${year}/${month}`', 'var(--yellow)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 调用 router.push("/events/2024/05")：用代码主动跳转到新路径。', 'info');
        codeHL([10, 11]);
        const ar = document.getElementById('pg-arrow'); if (ar) { ar.style.color = 'var(--green)'; ar.classList.add('cpu-flash'); }
        const st = document.getElementById('pg-step'); if (st) { st.textContent = 'push()'; st.style.color = 'var(--green)'; }
        p9SetUrl('pg-url', '/events/2024/05', 'var(--green)');
        const b = document.getElementById('pg-page-body');
        if (b) { b.innerHTML = '<b style="color:var(--green)">2024 / 05 的活动列表</b>'; b.style.color = 'var(--text)'; b.classList.add('bounce-in'); }
        const p = document.getElementById('pg-page'); if (p) p.style.borderColor = 'var(--green)';
        p9Status('router.push(`/events/2024/05`) → 代码跳转完成', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('✓ push 也能传对象 { pathname, query } 携带查询参数；编程式导航适合提交后跳转等场景。演示完成。', 'success');
        codeHL([14, 15]);
        p9Status('✓ useRouter().push()：在回调里用代码跳转，可带 query', 'var(--green)');
        setMetrics('5');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M9-08 自定义 404 & _app 布局包装 ====================
Simulators.pages404App = function(mod) {
    const { explain, State } = Utils;

    explain('===== 自定义 404 & _app 布局包装 =====', 'info');
    explain('pages/404.js 提供整站统一的「未找到」页；pages/_app.js 包裹所有页面。', 'info');
    explain('_app 接收 { Component, pageProps }：Component 是当前页面，pageProps 是它的预取数据。', 'info');
    setMetrics('0', '404.js / _app.js', '全局壳');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="display:flex;gap:10px;align-items:stretch">
                <div style="width:230px;border:1px solid var(--border);border-radius:10px;padding:10px">
                    <div style="color:var(--text);font-size:12px;font-weight:bold;margin-bottom:8px">📁 pages/（特殊文件）</div>
                    ${p9Node('fa-f-app', 1, '_app.js', '包裹所有页面', 'var(--purple)')}
                    ${p9Node('fa-f-404', 1, '404.js', '自定义未找到页', 'var(--pink)')}
                    ${p9Node('fa-f-idx', 1, 'index.js', '普通页面', 'var(--blue)')}
                </div>
                <div style="flex:1;display:flex;flex-direction:column;gap:8px">
                    ${p9UrlBar('fa-url', '/index')}
                    <div id="fa-app" style="border:2px solid var(--purple);border-radius:10px;padding:10px;transition:all .3s">
                        <div style="color:var(--purple);font-size:12px;font-weight:bold;margin-bottom:8px">🧩 _app.js（Layout 包裹层）</div>
                        <div id="fa-inner" style="border:1px dashed var(--border);border-radius:8px;padding:14px;min-height:70px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:13px;color:var(--text-muted);transition:all .3s">&lt;Component {...pageProps} /&gt;</div>
                    </div>
                </div>
            </div>
            <div id="p9-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`);

    State.setTimeout(() => {
        explain('① _app.js 是所有页面的根组件：每次切换页面，Next 都把当前页面作为 Component 传进来。', 'info');
        codeHL([11, 14]);
        p9Glow('fa-f-app', 'var(--purple)');
        p9Status('_app.js 接收 { Component, pageProps } —— 整站统一入口');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② _app 用 <Layout> 包住 <Component {...pageProps} />：导航栏/页脚等全局布局只写一次。', 'info');
        codeHL([12, 17, 18, 19]);
        const inner = document.getElementById('fa-inner');
        if (inner) { inner.innerHTML = '<b style="color:var(--blue)">首页内容</b><br><span style="font-size:11px;color:var(--text-dim)">由 _app 的 Layout 包裹</span>'; inner.style.color = 'var(--text)'; inner.style.borderColor = 'var(--blue)'; inner.classList.add('data-in'); }
        p9Glow('fa-f-idx', 'var(--blue)');
        p9Status('<Layout><Component {...pageProps} /></Layout> —— 全局布局包裹每个页面', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ pageProps 是页面预取的数据（来自 getStaticProps/getServerSideProps），通过 _app 透传给页面。', 'info');
        codeHL([15]);
        p9Status('pageProps：当前页面的预取数据，原样传给 Component', 'var(--blue)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 访问一个不存在的路径 /nope：没有任何文件匹配，Next 触发 404。', 'warn');
        codeHL([1, 2]);
        p9SetUrl('fa-url', '/nope', 'var(--pink)');
        p9Glow('fa-f-404', 'var(--pink)');
        const app = document.getElementById('fa-app'); if (app) app.style.borderColor = 'var(--pink)';
        p9Status('访问 /nope：无匹配文件 → 进入 404 流程', 'var(--pink)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ pages/404.js 接管渲染自定义未找到页，并且它同样被 _app 的 Layout 包裹（导航栏仍在）。演示完成。', 'success');
        codeHL([3, 4, 5, 6]);
        const inner = document.getElementById('fa-inner');
        if (inner) { inner.innerHTML = '<div class="bounce-in"><div style="font-size:22px">🔍</div><b style="color:var(--pink)">404 - 页面不存在</b><br><span style="font-size:11px;color:var(--text-dim)">来自 pages/404.js，仍被 _app 包裹</span></div>'; inner.style.borderColor = 'var(--pink)'; }
        p9Status('✓ pages/404.js 自定义 404；_app.js 统一包裹所有页面（含 404）', 'var(--green)');
        setMetrics('5');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M9-09 Events 项目串联（页面/组件/筛选） ====================
Simulators.eventsProject = function(mod) {
    const { explain, State } = Utils;

    explain('===== Events 项目串联（页面/组件/筛选）=====', 'info');
    explain('用 Events 实战把本模块所学串起来：文件路由 + 复用组件 + 动态详情 + catch-all 筛选 + 编程式导航。', 'info');
    explain('一条主线：全部活动页 → 筛选表单提交 → push 到 catch-all 筛选页。', 'info');
    setMetrics('0', 'Events App', '综合实战');

    viz(`
        <div style="display:flex;gap:12px;padding:8px">
            <div style="width:300px;border:1px solid var(--border);border-radius:10px;padding:10px">
                <div style="color:var(--text);font-size:12px;font-weight:bold;margin-bottom:8px">📁 项目结构</div>
                ${p9Node('ev-f-idx', 1, 'pages/index.js', '首页', 'var(--text-dim)')}
                ${p9Node('ev-f-evidx', 1, 'pages/events/index.js', '全部活动', 'var(--blue)')}
                ${p9Node('ev-f-evid', 1, 'pages/events/[eventId].js', '详情(动态)', 'var(--purple)')}
                ${p9Node('ev-f-evslug', 1, 'pages/events/[...slug].js', '筛选(catch-all)', 'var(--green)')}
                ${p9Node('ev-f-list', 1, 'components/event-list.js', '复用组件', 'var(--yellow)')}
                ${p9Node('ev-f-search', 1, 'components/events-search.js', '筛选表单', 'var(--yellow)')}
            </div>
            <div style="flex:1;display:flex;flex-direction:column;gap:8px">
                ${p9UrlBar('ev-url', '/events')}
                <div id="ev-stage" style="border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div id="ev-stage-title" style="background:rgba(0,229,255,.12);color:var(--blue);padding:6px 10px;font-size:12px;font-weight:bold">📄 pages/events/index.js</div>
                    <div id="ev-stage-body" style="padding:12px;font-size:12px;color:var(--text-muted);min-height:96px">等待渲染…</div>
                </div>
                <div id="p9-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
            </div>
        </div>`);

    State.setTimeout(() => {
        explain('① 全部活动页 pages/events/index.js：取数据后交给复用组件 EventList 渲染列表。', 'info');
        codeHL([2, 11, 16, 17]);
        p9Glow('ev-f-evidx', 'var(--blue)');
        p9Glow('ev-f-list', 'var(--yellow)');
        const b = document.getElementById('ev-stage-body');
        if (b) { b.innerHTML = '<div style="margin-bottom:6px;color:var(--yellow)">🧩 &lt;EventList items={events} /&gt;</div><div style="display:flex;flex-direction:column;gap:5px">' +
            ['活动 A', '活动 B', '活动 C'].map(t => `<div class="data-in" style="background:rgba(0,0,0,.3);border-radius:6px;padding:7px 10px">📅 ${t}</div>`).join('') + '</div>'; b.style.color = 'var(--text)'; }
        p9Status('events/index.js：getAllEvents() → <EventList items={events} />', 'var(--blue)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 列表里每项用 <Link> 指向动态详情 pages/events/[eventId].js（点某活动看详情）。', 'info');
        codeHL([3, 4]);
        p9Glow('ev-f-evid', 'var(--purple)');
        p9SetUrl('ev-url', '/events/e1', 'var(--purple)');
        const t = document.getElementById('ev-stage-title'); if (t) { t.textContent = '📄 pages/events/[eventId].js'; t.style.color = 'var(--purple)'; }
        const b = document.getElementById('ev-stage-body');
        if (b) { b.innerHTML = '<b style="color:var(--purple)">活动详情</b><br><span style="font-family:var(--mono);font-size:11px;color:var(--text-dim)">router.query.eventId = "e1"</span>'; b.classList.add('data-in'); }
        const s = document.getElementById('ev-stage'); if (s) s.style.borderColor = 'var(--purple)';
        p9Status('动态详情：/events/e1 → query.eventId = "e1"', 'var(--purple)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 全部活动页还放了筛选表单组件 EventsSearch，用户选择年/月后提交。', 'info');
        codeHL([6, 18, 26, 27]);
        p9Glow('ev-f-search', 'var(--yellow)');
        p9SetUrl('ev-url', '/events', 'var(--blue)');
        const t = document.getElementById('ev-stage-title'); if (t) { t.textContent = '📄 pages/events/index.js（含筛选表单）'; t.style.color = 'var(--blue)'; }
        const b = document.getElementById('ev-stage-body');
        if (b) { b.innerHTML = '<div style="color:var(--yellow)">🔎 &lt;EventsSearch onSearch={findEventsHandler} /&gt;</div><div style="margin-top:8px;display:flex;gap:8px"><span style="background:rgba(0,0,0,.3);border-radius:6px;padding:6px 10px;font-family:var(--mono);font-size:11px">year:2024</span><span style="background:rgba(0,0,0,.3);border-radius:6px;padding:6px 10px;font-family:var(--mono);font-size:11px">month:05</span></div>'; }
        const s = document.getElementById('ev-stage'); if (s) s.style.borderColor = 'var(--blue)';
        p9Status('EventsSearch 把选中的 year/month 通过 onSearch 回调上抛', 'var(--yellow)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 提交回调 findEventsHandler 用编程式导航 router.push 跳到 catch-all 筛选页。', 'info');
        codeHL([20, 21, 22]);
        const b = document.getElementById('ev-stage-body');
        if (b) b.innerHTML += '<div class="bounce-in" style="margin-top:8px;color:var(--green)">➜ router.push(`/events/2024/05`)</div>';
        p9Status('findEventsHandler(year, month) → router.push(`/events/${year}/${month}`)', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 抵达 pages/events/[...slug].js：用 query.slug 数组取出 [年, 月]，渲染筛选结果。', 'info');
        codeHL([5]);
        p9Glow('ev-f-evslug', 'var(--green)');
        p9SetUrl('ev-url', '/events/2024/05', 'var(--green)');
        const t = document.getElementById('ev-stage-title'); if (t) { t.textContent = '📄 pages/events/[...slug].js'; t.style.color = 'var(--green)'; }
        const b = document.getElementById('ev-stage-body');
        if (b) { b.innerHTML = '<b style="color:var(--green)">2024 / 05 的筛选结果</b><br><span style="font-family:var(--mono);font-size:11px;color:var(--text-dim)">query.slug = ["2024","05"]</span><div style="margin-top:8px;display:flex;flex-direction:column;gap:5px"><div class="data-in" style="background:rgba(0,0,0,.3);border-radius:6px;padding:7px 10px">📅 该月活动 1</div><div class="data-in" style="background:rgba(0,0,0,.3);border-radius:6px;padding:7px 10px">📅 该月活动 2</div></div>'; b.style.color = 'var(--text)'; }
        const s = document.getElementById('ev-stage'); if (s) s.style.borderColor = 'var(--green)';
        p9Status('catch-all 接住筛选段：query.slug = ["2024","05"] → 渲染结果', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 一条主线串起整模块：文件路由建页面 → 组件拆分复用 → 动态详情 → 筛选表单 → 编程式导航 → catch-all 接收。演示完成。', 'success');
        codeHL([1, 2, 3, 4, 5]);
        p9Status('✓ Events 实战：页面 + 组件 + 动态/ catch-all 路由 + 编程式导航 全链路', 'var(--green)');
        setMetrics('6');
        State.setRunning(mod, false);
    }, spd(6500));
};
