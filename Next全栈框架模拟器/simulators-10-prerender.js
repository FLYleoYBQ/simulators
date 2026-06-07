/**
 * 模块十 · Pages Router 数据获取与预渲染 —— 主面板模拟器
 *
 * 对应课程章节：13（数据获取/预渲染）、14（Events 实战）、22（复习）。
 * 核心表达手法：用「构建期 build time ↔ 请求期 request time」双区时间轴，
 *               让学习者看见数据「在何时被取」「props 如何注入页面」「HTML 何时注水」，
 *               强调 SSG（构建期一次）/ ISR（后台定时重建）/ SSR（每次请求）的时机差异。
 *
 * 约定（与 simulators-common.js / utils.js 契约一致）：
 *   - 公共助手 viz / spd / setMetrics / codeHL 已在 simulators-common.js 定义，勿重复定义
 *   - 所有延时用 Utils.State.setTimeout，且数值包 spd()
 *   - 每个函数结尾最后一个 setTimeout 调用 State.setRunning(mod, false) 释放运行锁
 *   - 配色用 CSS 变量：var(--blue/green/yellow/purple/pink/text/text-dim/text-muted/border)
 *   - 严禁把 flyBall 当主动画；用「区块点亮 + props 流注入 + HTML 注水」表达预渲染机制
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== 模块内私有视图助手（pr 前缀，避免与其他模块冲突） ====================
// 渲染「构建期 vs 请求期」双区时间轴骨架：左紫(构建期) 右蓝(请求期)，底部状态条
function prTimeline(opts) {
    opts = opts || {};
    const leftTitle = opts.leftTitle || '🏗️ 构建期 Build Time（部署前跑一次）';
    const rightTitle = opts.rightTitle || '🌐 请求期 Request Time（访客访问）';
    const leftBody = opts.leftBody || '';
    const rightBody = opts.rightBody || '';
    return `
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="display:flex;gap:12px;align-items:stretch">
                <div id="pr-build" style="flex:1;border:1px solid var(--purple);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(168,85,247,.15);color:var(--purple);text-align:center;padding:7px;font-size:12px;font-weight:bold">${leftTitle}</div>
                    <div id="pr-build-body" style="padding:10px;font-size:12px;color:var(--text-dim);min-height:170px">${leftBody}</div>
                </div>
                <div style="width:46px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:20px">⇒</div>
                <div id="pr-req" style="flex:1;border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">${rightTitle}</div>
                    <div id="pr-req-body" style="padding:10px;font-size:12px;color:var(--text-dim);min-height:170px">${rightBody}</div>
                </div>
            </div>
            <div id="pr-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`;
}

// 更新底部状态条
function prStatus(text, color) {
    const el = document.getElementById('pr-status');
    if (el) { el.innerHTML = text; el.style.color = color || 'var(--text)'; }
}

// 点亮某个区，提示当前在「构建期」还是「请求期」执行
function prGlow(zoneId, on, color) {
    const el = document.getElementById(zoneId);
    if (!el) return;
    el.style.boxShadow = on ? ('0 0 18px ' + (color || 'rgba(168,85,247,.35)')) : 'none';
}

// 生成一枚「数据/props」徽章 HTML（表达数据在流动 / 注入）
function prBadge(text, color) {
    return '<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(34,197,94,.14);'
        + 'border:1px solid ' + (color || 'var(--green)') + ';color:' + (color || 'var(--green)')
        + ';border-radius:14px;padding:3px 10px;font-family:var(--mono);font-size:11px">📦 ' + text + '</span>';
}

// ==================== M10-01 传统数据获取问题 & 预渲染原理 ====================
Simulators.prerenderConcept = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 传统数据获取问题 & 预渲染原理 =====', 'info');
    explain('纯客户端取数：先发空壳 HTML，挂载后才 fetch → 首屏空屏、SEO 抓不到数据。', 'info');
    setMetrics('0', 'CSR vs 预渲染', '首屏/SEO');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="display:flex;gap:12px;align-items:stretch">
                <div id="pc-csr" style="flex:1;border:1px solid var(--pink);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(236,72,153,.14);color:var(--pink);text-align:center;padding:7px;font-size:12px;font-weight:bold">❌ 纯客户端取数（CSR）</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px">
                        <div id="pc-csr-html" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:8px;font-size:11px;font-family:var(--mono);color:var(--text-muted)">首屏 HTML：&lt;div id="root"&gt;&lt;/div&gt;（空壳）</div>
                        <div id="pc-csr-paint" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-size:11px;color:var(--text-dim)">首屏画面：—</div>
                        <div id="pc-csr-seo" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-size:11px;color:var(--text-dim)">🕷️ 爬虫看到：—</div>
                    </div>
                </div>
                <div id="pc-ssg" style="flex:1;border:1px solid var(--green);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(34,197,94,.14);color:var(--green);text-align:center;padding:7px;font-size:12px;font-weight:bold">✅ Next 默认预渲染</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px">
                        <div id="pc-ssg-html" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:8px;font-size:11px;font-family:var(--mono);color:var(--text-muted)">首屏 HTML：—</div>
                        <div id="pc-ssg-paint" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-size:11px;color:var(--text-dim)">首屏画面：—</div>
                        <div id="pc-ssg-seo" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-size:11px;color:var(--text-dim)">🕷️ 爬虫看到：—</div>
                    </div>
                </div>
            </div>
            <div id="pr-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">对比两种取数时机…</div>
        </div>`);

    State.setTimeout(() => {
        explain('① 纯客户端组件初始 state 为空，先渲染出没有数据的空壳页面。', 'warn');
        codeHL([4, 5]);
        prGlow('pc-csr', true, 'rgba(236,72,153,.35)');
        if ($('pc-csr-paint')) { $('pc-csr-paint').innerHTML = '首屏画面：<b>Loading...</b>（空屏）'; $('pc-csr-paint').style.color = 'var(--pink)'; }
        prStatus('CSR：首屏只有空壳，posts.length === 0 → 显示 Loading', 'var(--pink)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 要等浏览器下载并执行 JS、hydration 之后，useEffect 才发 fetch 取数据。', 'warn');
        codeHL([6, 7, 8]);
        if ($('pc-csr-seo')) { $('pc-csr-seo').innerHTML = '🕷️ 爬虫看到：<b>空列表</b>（取数前就抓走了）'; $('pc-csr-seo').style.color = 'var(--pink)'; }
        prStatus('CSR：数据在挂载后才到 → 爬虫/慢网首屏都没有内容，SEO 差', 'var(--pink)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ Next 默认「预渲染」：先在服务端把数据取好，生成带数据的完整 HTML。', 'success');
        codeHL([16, 17]);
        prGlow('pc-csr', false);
        prGlow('pc-ssg', true, 'rgba(34,197,94,.35)');
        if ($('pc-ssg-html')) { $('pc-ssg-html').innerHTML = '首屏 HTML：&lt;ul&gt;&lt;li&gt;文章A&lt;/li&gt;…&lt;/ul&gt;（含数据）'; $('pc-ssg-html').style.color = 'var(--green)'; }
        prStatus('预渲染：服务端先取数 → 产出带内容的 HTML', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 浏览器与爬虫一拿到 HTML 首屏就有内容，首屏快、SEO 好。', 'success');
        codeHL([13]);
        if ($('pc-ssg-paint')) { $('pc-ssg-paint').innerHTML = '首屏画面：<b>文章列表已呈现</b> ✅'; $('pc-ssg-paint').style.color = 'var(--green)'; }
        if ($('pc-ssg-seo')) { $('pc-ssg-seo').innerHTML = '🕷️ 爬虫看到：<b>完整列表</b> ✅'; $('pc-ssg-seo').style.color = 'var(--green)'; }
        prStatus('预渲染：首屏即有内容，利于 SEO 与首屏体验', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 随后下载 JS 进行 hydration（注水）：给静态 HTML 绑定事件，变可交互页面。', 'info');
        codeHL([17]);
        if ($('pc-ssg-html')) $('pc-ssg-html').innerHTML += '<div style="margin-top:6px;color:var(--blue)">💧 hydration：' + prBadge('events attached', 'var(--blue)') + ' → 可交互</div>';
        prStatus('预渲染 = 先发带数据 HTML（快+SEO）→ 再注水变可交互', 'var(--blue)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 结论：预渲染把「取数时机」从浏览器挪到服务端，换来首屏内容与 SEO。', 'success');
        prStatus('✓ 演示完成：CSR 空屏 vs 预渲染先发数据 HTML 再 hydration', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M10-02 getStaticProps（SSG） ====================
Simulators.getStaticPropsSim = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== getStaticProps（SSG） =====', 'info');
    explain('getStaticProps 只在构建期运行：取数 → 注入 props → 生成静态 HTML。', 'info');
    setMetrics('0', '构建期一次', 'SSG');

    viz(prTimeline({
        leftTitle: '🏗️ 构建期（getStaticProps 运行）',
        rightTitle: '🌐 请求期（直接发静态 HTML）',
        leftBody: `
            <div id="gsp-run" style="background:rgba(0,0,0,.3);border-radius:6px;padding:8px;font-size:11px;font-family:var(--mono);color:var(--text-muted);margin-bottom:8px">getStaticProps()：待运行</div>
            <div id="gsp-props" style="min-height:26px;margin-bottom:8px">props：—</div>
            <div id="gsp-html" style="background:rgba(0,0,0,.25);border:1px dashed var(--border);border-radius:6px;padding:8px;font-size:11px;color:var(--text-dim)">静态 HTML：未生成</div>`,
        rightBody: `
            <div id="gsp-serve" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-size:11px;color:var(--text-dim);margin-bottom:8px">访客请求：等待构建完成…</div>
            <div id="gsp-speed" style="font-size:11px;color:var(--text-muted)">⏱️ 响应：—</div>`
    }));

    State.setTimeout(() => {
        explain('① 部署/构建时（next build），Next 发现页面导出了 getStaticProps。', 'info');
        codeHL([1]);
        prGlow('pr-build', true);
        if ($('gsp-run')) { $('gsp-run').innerHTML = 'next build：发现 getStaticProps，准备运行'; $('gsp-run').style.color = 'var(--purple)'; }
        prStatus('构建期：检测到 getStaticProps，开始预渲染该页面', 'var(--purple)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② getStaticProps 在服务端运行，向 API 取数据（这一步只发生在构建期）。', 'info');
        codeHL([14, 15, 16]);
        if ($('gsp-run')) { $('gsp-run').innerHTML = 'await fetch(.../products) → 拿到 products'; $('gsp-run').style.color = 'var(--green)'; }
        prStatus('构建期：getStaticProps 取数（运行一次，不在浏览器）', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 返回 { props } 对象，Next 把它作为 props 注入页面组件。', 'info');
        codeHL([18, 19]);
        if ($('gsp-props')) $('gsp-props').innerHTML = 'props：' + prBadge('{ products: [...] }');
        prStatus('构建期：return { props } → props 注入页面组件', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 组件用注入的 props 渲染，产出一份带数据的静态 HTML 文件。', 'info');
        codeHL([2, 3]);
        if ($('gsp-html')) { $('gsp-html').innerHTML = '静态 HTML：&lt;ul&gt;&lt;li&gt;商品…&lt;/li&gt;&lt;/ul&gt; ✅ 已生成'; $('gsp-html').style.color = 'var(--green)'; $('gsp-html').style.borderColor = 'var(--green)'; }
        prStatus('构建期：组件 + props → 生成静态 HTML（部署到 CDN）', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 请求期：每个访客都直接拿这份已生成好的静态 HTML，响应极快。', 'success');
        codeHL([23]);
        prGlow('pr-build', false);
        prGlow('pr-req', true, 'rgba(0,229,255,.35)');
        if ($('gsp-serve')) { $('gsp-serve').innerHTML = '访客请求 → 直接返回静态 HTML（无需再取数）'; $('gsp-serve').style.color = 'var(--blue)'; }
        if ($('gsp-speed')) { $('gsp-speed').innerHTML = '⏱️ 响应：极快（已是现成文件）'; $('gsp-speed').style.color = 'var(--blue)'; }
        prStatus('请求期：复用构建期产物 → 静态、可缓存、超快', 'var(--blue)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ SSG：取数发生在「构建期一次」，适合数据不常变的页面（极快 + SEO 友好）。', 'success');
        prGlow('pr-req', false);
        prStatus('✓ 演示完成：构建期取数注入 props → 静态 HTML → 请求期直发', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M10-03 服务端代码 & 文件系统 ====================
Simulators.serverSideCode = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 服务端代码 & 文件系统 =====', 'info');
    explain('getStaticProps 内的代码只在服务端跑，可读文件系统，不打包进客户端 bundle。', 'info');
    setMetrics('0', '仅服务端', '不进 bundle');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="display:flex;gap:12px;align-items:stretch">
                <div id="ssc-server" style="flex:1;border:1px solid var(--green);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(34,197,94,.14);color:var(--green);text-align:center;padding:7px;font-size:12px;font-weight:bold">🖥️ 服务端 / 构建期</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px">
                        <div id="ssc-fs" style="background:rgba(0,0,0,.3);border-radius:6px;padding:8px;font-size:11px;font-family:var(--mono);color:var(--text-muted)">📁 data/products.json</div>
                        <div id="ssc-read" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-size:11px;color:var(--text-dim)">fs.readFile：待执行</div>
                        <div id="ssc-secret" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-size:11px;color:var(--text-dim)">🔑 DB 连接 / 密钥：仅此处可见</div>
                    </div>
                </div>
                <div style="width:46px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:20px">✂️</div>
                <div id="ssc-client" style="flex:1;border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.14);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">📦 客户端 bundle（发往浏览器）</div>
                    <div id="ssc-bundle" style="padding:10px;display:flex;flex-direction:column;gap:6px;font-size:11px;color:var(--text-dim)"></div>
                </div>
            </div>
            <div id="pr-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备演示服务端代码边界…</div>
        </div>`);

    const addBundle = (text, color) => {
        if (!$('ssc-bundle')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.25);border-left:3px solid ${color};border-radius:0 6px 6px 0;padding:6px 8px;color:var(--text)`;
        e.innerHTML = text;
        $('ssc-bundle').appendChild(e);
    };

    State.setTimeout(() => {
        explain('① 顶部 import fs/path 等 Node 模块，只为服务端 getStaticProps 服务。', 'info');
        codeHL([2, 3]);
        prGlow('ssc-server', true, 'rgba(34,197,94,.35)');
        prStatus('服务端：导入 fs / path（Node 模块，浏览器没有）', 'var(--green)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② getStaticProps 在构建期/服务端运行，可直接访问本机文件系统。', 'info');
        codeHL([9, 10]);
        if ($('ssc-read')) { $('ssc-read').innerHTML = 'getStaticProps()：构建期运行'; $('ssc-read').style.color = 'var(--green)'; }
        prStatus('服务端：getStaticProps 在此执行，拥有服务端权限', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 用 fs.readFile 读取本地 products.json —— 这种代码浏览器里根本跑不了。', 'info');
        codeHL([11, 12]);
        if ($('ssc-fs')) $('ssc-fs').classList.add('node-flash');
        if ($('ssc-read')) { $('ssc-read').innerHTML = 'fs.readFile(filePath) ✅ 读到 JSON'; $('ssc-read').style.color = 'var(--green)'; }
        prStatus('服务端：直接读文件系统（也可连数据库、用私密密钥）', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 解析后通过 return { props } 把数据交给页面，数据库/密钥永不外泄。', 'info');
        codeHL([13, 15, 16, 17]);
        if ($('ssc-secret')) { $('ssc-secret').innerHTML = '🔑 DB / 密钥：留在服务端，绝不下发'; $('ssc-secret').style.color = 'var(--green)'; }
        prStatus('服务端：解析 JSON → return { props }（只传数据，不传代码）', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 打包时 Next 把 getStaticProps 代码从客户端 bundle 中剔除，只发组件 + props。', 'success');
        codeHL([1]);
        prGlow('ssc-server', false);
        prGlow('ssc-client', true, 'rgba(0,229,255,.35)');
        addBundle('✅ 页面组件代码', 'var(--blue)');
        addBundle('✅ 注入的 props（纯数据）', 'var(--green)');
        addBundle('✂️ getStaticProps / fs / 密钥：<b>已剔除</b>', 'var(--pink)');
        prStatus('客户端 bundle：只含组件 + props，服务端代码被剥离', 'var(--blue)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 边界清晰：getStaticProps = 服务端专属，安全读文件/库，浏览器看不到其代码。', 'success');
        prGlow('ssc-client', false);
        prStatus('✓ 演示完成：服务端代码可读 FS、不进 bundle、密钥安全', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M10-04 ISR 增量静态生成 ====================
Simulators.isrSim = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== ISR 增量静态生成 =====', 'info');
    explain('getStaticProps 加 revalidate 秒数：静态页 + 后台按间隔重新生成。', 'info');
    setMetrics('0', 'revalidate=10', 'ISR');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="display:flex;gap:12px;align-items:stretch">
                <div style="flex:1;border:1px solid var(--purple);border-radius:10px;overflow:hidden">
                    <div style="background:rgba(168,85,247,.14);color:var(--purple);text-align:center;padding:7px;font-size:12px;font-weight:bold">🗂️ 缓存中的静态页</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px">
                        <div id="isr-page" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;font-size:13px;font-family:var(--mono);color:var(--text);text-align:center">销量：100（v1）</div>
                        <div id="isr-age" style="font-size:11px;color:var(--text-muted);text-align:center">页面年龄：0s / revalidate 10s</div>
                        <div class="mini-progress"><div id="isr-bar" class="mini-progress-fill" style="width:0%"></div></div>
                    </div>
                </div>
                <div style="flex:1;border:1px solid var(--blue);border-radius:10px;overflow:hidden">
                    <div style="background:rgba(0,229,255,.14);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">🌐 请求 & 后台再生成</div>
                    <div id="isr-log" style="padding:10px;display:flex;flex-direction:column;gap:6px;font-size:11px"></div>
                </div>
            </div>
            <div id="pr-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备演示 ISR…</div>
        </div>`);

    const addLog = (text, color) => {
        if (!$('isr-log')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.25);border-left:3px solid ${color};border-radius:0 6px 6px 0;padding:6px 8px;color:var(--text)`;
        e.innerHTML = text;
        $('isr-log').appendChild(e);
    };

    State.setTimeout(() => {
        explain('① 构建期先生成一份静态 HTML（销量 v1=100），首批访客拿到它，极快。', 'info');
        codeHL([1, 2]);
        if ($('isr-bar')) $('isr-bar').style.width = '10%';
        addLog('🏗️ 构建期：生成 v1（销量 100）', 'var(--purple)');
        addLog('访客 A → 返回缓存 v1（快）', 'var(--blue)');
        prStatus('构建期：生成初始静态页 v1，部署上线', 'var(--purple)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② getStaticProps 返回里加 revalidate: 10，声明「最多每 10 秒重建一次」。', 'info');
        codeHL([6, 7, 9]);
        if ($('isr-bar')) $('isr-bar').style.width = '45%';
        if ($('isr-age')) $('isr-age').textContent = '页面年龄：5s / revalidate 10s';
        addLog('访客 B（第 5 秒）→ 仍返回缓存 v1（未到期）', 'var(--blue)');
        prStatus('未到 revalidate 间隔：所有请求直接复用缓存 v1', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 超过 10 秒后的「第一个请求」：Next 仍先返回旧页面（stale-while-revalidate）。', 'warn');
        codeHL([13, 14]);
        if ($('isr-bar')) $('isr-bar').style.width = '100%';
        if ($('isr-age')) { $('isr-age').textContent = '页面年龄：11s ⚠️ 已过期（触发重建）'; $('isr-age').style.color = 'var(--yellow)'; }
        addLog('访客 C（第 11 秒）→ 先拿到旧的 v1（不等待）', 'var(--yellow)');
        prStatus('已过期：先返回 stale 旧页面，保证不卡住访客', 'var(--yellow)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 与此同时，Next 在「后台」重新运行 getStaticProps 生成新页面 v2。', 'info');
        codeHL([15, 3]);
        if ($('isr-page')) $('isr-page').classList.add('cpu-flash');
        addLog('🔄 后台：重新运行 getStaticProps → 生成 v2（销量 180）', 'var(--green)');
        prStatus('后台再生成：异步重建新页面，不阻塞当前请求', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 新页面 v2 就绪后替换缓存，之后的访客即可看到最新数据。', 'success');
        codeHL([16, 18]);
        if ($('isr-page')) { $('isr-page').classList.remove('cpu-flash'); $('isr-page').innerHTML = '销量：180（v2）'; $('isr-page').style.color = 'var(--green)'; }
        if ($('isr-age')) { $('isr-age').textContent = '页面年龄：0s（已更新为 v2）'; $('isr-age').style.color = 'var(--text-muted)'; }
        if ($('isr-bar')) $('isr-bar').style.width = '5%';
        addLog('访客 D → 返回最新 v2 ✅', 'var(--green)');
        prStatus('缓存替换：后续请求看到最新 v2，再次进入下一个周期', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ ISR：兼顾静态速度与数据新鲜 —— 旧页面先顶上，后台按 revalidate 定时重建。', 'success');
        prStatus('✓ 演示完成：revalidate 秒数驱动「后台增量再生成」', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M10-05 getStaticPaths & 动态参数 ====================
Simulators.getStaticPathsSim = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== getStaticPaths & 动态参数 =====', 'info');
    explain('动态路由用 getStaticPaths 声明要预渲染的参数集合，再为每个参数生成页面。', 'info');
    setMetrics('0', 'paths 集合', '逐个生成');

    viz(prTimeline({
        leftTitle: '🏗️ 构建期（声明 paths + 逐个生成）',
        rightTitle: '🌐 请求期（按 pid 命中静态页）',
        leftBody: `
            <div id="gsp2-paths" style="background:rgba(0,0,0,.3);border-radius:6px;padding:8px;font-size:11px;font-family:var(--mono);color:var(--text-muted);margin-bottom:8px">getStaticPaths()：待声明</div>
            <div id="gsp2-grid" style="display:flex;gap:6px;flex-wrap:wrap"></div>`,
        rightBody: `
            <div id="gsp2-req" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-size:11px;color:var(--text-dim);margin-bottom:8px">请求 /products/p2 …</div>
            <div id="gsp2-hit" style="font-size:11px;color:var(--text-muted)">命中：—</div>`
    }));

    const pidList = ['p1', 'p2', 'p3'];
    if ($('gsp2-grid')) {
        $('gsp2-grid').innerHTML = pidList.map(pid =>
            `<div id="card-${pid}" style="border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-size:11px;font-family:var(--mono);color:var(--text-dim);min-width:64px;text-align:center">[${pid}]<br><span style="font-size:10px;color:var(--text-muted)">待生成</span></div>`
        ).join('');
    }

    State.setTimeout(() => {
        explain('① 文件名 [pid].js 表示动态路由，一个文件服务多个 URL（/products/任意值）。', 'info');
        codeHL([1, 2]);
        prGlow('pr-build', true);
        prStatus('动态路由：pages/products/[pid].js，pid 是动态参数', 'var(--purple)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② getStaticPaths 返回 paths 数组，声明构建期要预生成哪些 pid（p1/p2/p3）。', 'info');
        codeHL([7, 8, 9]);
        if ($('gsp2-paths')) { $('gsp2-paths').innerHTML = 'paths: [{pid:p1},{pid:p2},{pid:p3}]'; $('gsp2-paths').style.color = 'var(--purple)'; }
        pidList.forEach((pid, i) => State.setTimeout(() => { if ($('card-' + pid)) $('card-' + pid).classList.add('bounce-in'); }, i * spd(150)));
        prStatus('构建期：getStaticPaths 声明待预渲染的参数集合', 'var(--purple)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ fallback: false 表示「只生成这几个」，未列出的路径一律 404。', 'warn');
        codeHL([14]);
        prStatus('fallback: false → 未声明的 pid 直接 Not Found', 'var(--yellow)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ Next 为每个 pid 各调用一次 getStaticProps，用 context.params.pid 取参取数。', 'info');
        codeHL([19, 20, 21]);
        pidList.forEach((pid, i) => State.setTimeout(() => {
            if ($('card-' + pid)) {
                $('card-' + pid).style.borderColor = 'var(--green)';
                $('card-' + pid).innerHTML = `[${pid}]<br><span style="font-size:10px;color:var(--green)">✅ 已生成</span>`;
                $('card-' + pid).classList.add('node-flash');
            }
        }, i * spd(260)));
        prStatus('构建期：逐个 pid 调用 getStaticProps → 生成对应静态页', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 请求期：访问 /products/p2 直接命中构建期生成好的那份静态页，极快。', 'success');
        codeHL([22]);
        prGlow('pr-build', false);
        prGlow('pr-req', true, 'rgba(0,229,255,.35)');
        if ($('gsp2-hit')) { $('gsp2-hit').innerHTML = '命中：[p2] 的静态 HTML ✅'; $('gsp2-hit').style.color = 'var(--blue)'; }
        prStatus('请求期：/products/p2 命中预生成页面，无需现取数', 'var(--blue)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ getStaticPaths + getStaticProps：声明参数集合 → 为每个参数预渲染一页。', 'success');
        prGlow('pr-req', false);
        prStatus('✓ 演示完成：动态路由的构建期批量预生成', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M10-06 fallback 页面 & Not Found ====================
Simulators.fallbackSim = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== fallback 页面 & Not Found =====', 'info');
    explain('fallback: true/blocking 让未预生成的路径在请求时即时生成；notFound 返回 404。', 'info');
    setMetrics('0', 'fallback:true', '按需生成');

    viz(prTimeline({
        leftTitle: '🏗️ 构建期（只预生成热门页）',
        rightTitle: '🌐 请求期（未预生成 → 即时生成）',
        leftBody: `
            <div id="fb-pre" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"></div>
            <div id="fb-note" style="font-size:11px;color:var(--text-muted)">海量商品不可能全部预生成，只预生成热门 p1</div>`,
        rightBody: `
            <div id="fb-req" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-size:11px;color:var(--text-dim);margin-bottom:8px">请求 /products/p9（未预生成）…</div>
            <div id="fb-page" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:10px;font-size:12px;color:var(--text-muted);text-align:center">页面：—</div>`
    }));

    if ($('fb-pre')) $('fb-pre').innerHTML = '<div id="fb-p1" style="border:1px solid var(--green);border-radius:8px;padding:8px 10px;font-size:11px;font-family:var(--mono);color:var(--green);text-align:center">[p1]<br><span style="font-size:10px">✅ 已预生成</span></div>';

    State.setTimeout(() => {
        explain('① getStaticPaths 只把热门页 p1 放进 paths，其余海量页不在构建期生成。', 'info');
        codeHL([13, 15]);
        prGlow('pr-build', true);
        prStatus('构建期：paths 只含 p1（热门），其余按需处理', 'var(--purple)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 设 fallback: true，表示「未预生成的路径，首次请求时即时生成」。', 'info');
        codeHL([16]);
        prStatus('fallback: true → 允许运行期为未知路径现场生成页面', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 访客请求未预生成的 /products/p9：fallback 版本先渲染「加载中」骨架。', 'warn');
        codeHL([6, 7, 8]);
        prGlow('pr-build', false);
        prGlow('pr-req', true, 'rgba(0,229,255,.35)');
        if ($('fb-page')) { $('fb-page').innerHTML = '⏳ router.isFallback → <b>Loading product...</b>'; $('fb-page').style.color = 'var(--yellow)'; }
        prStatus('请求期：p9 未预生成 → 先显示 isFallback 骨架页', 'var(--yellow)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 后台为 p9 运行 getStaticProps 取数、生成页面，完成后填充真实内容并缓存。', 'info');
        codeHL([20, 21, 22]);
        if ($('fb-page')) { $('fb-page').innerHTML = '✅ p9 商品详情（已即时生成并缓存）'; $('fb-page').style.color = 'var(--green)'; $('fb-page').style.borderColor = 'var(--green)'; }
        if ($('fb-req')) { $('fb-req').innerHTML = '请求 /products/p9 → 即时生成成功'; $('fb-req').style.color = 'var(--green)'; }
        prStatus('请求期：getStaticProps 现场取数 → 生成 p9 页并缓存复用', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 若该 pid 数据根本不存在，返回 { notFound: true } → 展示 404 页面。', 'warn');
        codeHL([23, 24]);
        if ($('fb-page')) { $('fb-page').innerHTML = '请求 /products/x → notFound: true → <b>404</b>'; $('fb-page').style.color = 'var(--pink)'; $('fb-page').style.borderColor = 'var(--pink)'; }
        prStatus('数据不存在：return { notFound: true } → 返回 404', 'var(--pink)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ fallback 让「海量动态页」按需生成（true 显骨架 / blocking 等齐再发），缺数据则 404。', 'success');
        prGlow('pr-req', false);
        prStatus('✓ 演示完成：预生成热门 + 请求期按需生成 + notFound 兜底', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M10-07 getServerSideProps（SSR）& context ====================
Simulators.getServerSidePropsSim = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== getServerSideProps（SSR）& context =====', 'info');
    explain('getServerSideProps 在每次请求时运行取数，可用 context 拿 params/req/res。', 'info');
    setMetrics('0', '每次请求', 'SSR');

    viz(prTimeline({
        leftTitle: '🏗️ 构建期（不预生成 HTML）',
        rightTitle: '🌐 请求期（每次都运行 GSSP）',
        leftBody: `
            <div style="background:rgba(0,0,0,.25);border-radius:6px;padding:10px;font-size:11px;color:var(--text-muted);text-align:center">getServerSideProps 不在构建期跑<br>→ 此处不产出静态 HTML</div>`,
        rightBody: `
            <div id="gssp-run" style="background:rgba(0,0,0,.3);border-radius:6px;padding:8px;font-size:11px;font-family:var(--mono);color:var(--text-muted);margin-bottom:8px">等待请求…</div>
            <div id="gssp-ctx" style="font-size:11px;color:var(--text-dim);margin-bottom:8px">context：—</div>
            <div id="gssp-out" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-size:11px;color:var(--text-dim)">输出 HTML：—</div>`
    }));

    State.setTimeout(() => {
        explain('① 页面导出 getServerSideProps：声明「每次请求都在服务端取数」（不预生成）。', 'info');
        codeHL([1, 2]);
        prGlow('pr-build', false);
        prGlow('pr-req', true, 'rgba(0,229,255,.35)');
        prStatus('构建期跳过：GSSP 的页面不会被静态化', 'var(--text-dim)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 请求 1 到达：getServerSideProps 在请求期运行（这是与 getStaticProps 的关键差异）。', 'info');
        codeHL([7]);
        if ($('gssp-run')) { $('gssp-run').innerHTML = '请求 #1 → getServerSideProps() 运行'; $('gssp-run').style.color = 'var(--blue)'; }
        prStatus('请求期：每个请求都触发一次 getServerSideProps', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 通过 context 拿到本次请求信息：params（路由参数）、req/res（请求响应对象）。', 'info');
        codeHL([8]);
        if ($('gssp-ctx')) $('gssp-ctx').innerHTML = 'context：' + prBadge('{ params, req, res }', 'var(--blue)');
        prStatus('请求期：context 提供 params / req / res（请求级信息）', 'var(--blue)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 可读取 cookie/header 做鉴权或个性化，再按当前用户取数据。', 'info');
        codeHL([10, 11, 12]);
        if ($('gssp-run')) { $('gssp-run').innerHTML = 'req.cookies.userId → loadProfile(userId)'; $('gssp-run').style.color = 'var(--green)'; }
        prStatus('请求期：读 cookie/header → 取本用户专属数据', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 返回 { props } 注入页面，服务端即时渲染出「这次请求专属」的 HTML。', 'success');
        codeHL([14, 15, 16]);
        if ($('gssp-out')) { $('gssp-out').innerHTML = '输出 HTML：欢迎，Ada（请求 #1 实时生成）✅'; $('gssp-out').style.color = 'var(--green)'; }
        if ($('gssp-run')) { $('gssp-run').innerHTML += '<div style="margin-top:6px;color:var(--text-muted)">请求 #2 到达 → 再次运行 GSSP …</div>'; }
        prStatus('请求期：return { props } → 每请求实时渲染新鲜 HTML', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ SSR：取数发生在「每次请求」，适合高频变化或依赖请求上下文的数据（更慢但最新）。', 'success');
        prGlow('pr-req', false);
        prStatus('✓ 演示完成：请求期运行 GSSP + context → 实时 HTML', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M10-08 客户端数据获取 & useSWR & 结合预取 ====================
Simulators.clientSwr = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 客户端数据获取 & useSWR & 结合预取 =====', 'info');
    explain('高频/私有数据在客户端取；useSWR 提供缓存、重验证与轮询，可结合预取。', 'info');
    setMetrics('0', 'useSWR', '缓存+重验证');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="display:flex;gap:12px;align-items:stretch">
                <div style="flex:1;border:1px solid var(--purple);border-radius:10px;overflow:hidden">
                    <div style="background:rgba(168,85,247,.14);color:var(--purple);text-align:center;padding:7px;font-size:12px;font-weight:bold">🏗️ 预取（构建期 SSG）</div>
                    <div id="swr-prefetch" style="padding:10px;font-size:11px;color:var(--text-dim);min-height:60px">getStaticProps：待运行</div>
                </div>
                <div style="flex:1.3;border:1px solid var(--blue);border-radius:10px;overflow:hidden">
                    <div style="background:rgba(0,229,255,.14);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">🌐 浏览器 useSWR 缓存</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px">
                        <div id="swr-view" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;font-size:13px;font-family:var(--mono);color:var(--text);text-align:center">视图：—</div>
                        <div id="swr-cache" style="font-size:11px;color:var(--text-muted)">SWR 缓存：空</div>
                        <div id="swr-net" style="font-size:11px;color:var(--text-muted)">网络：—</div>
                    </div>
                </div>
            </div>
            <div id="pr-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备演示客户端取数…</div>
        </div>`);

    State.setTimeout(() => {
        explain('① 先用 getStaticProps 预取一份数据，作为首屏初始值（fallbackData）。', 'info');
        codeHL([20, 21, 22]);
        if ($('swr-prefetch')) { $('swr-prefetch').innerHTML = '✅ 预取 sales（v1）→ 作为 props 传入'; $('swr-prefetch').style.color = 'var(--purple)'; }
        prStatus('构建期：getStaticProps 预取数据，避免首屏空白', 'var(--purple)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② useSWR 以 fallbackData 作为初始缓存，首屏立刻有内容（无需等待请求）。', 'info');
        codeHL([8, 9, 11]);
        if ($('swr-view')) { $('swr-view').innerHTML = '销量：100（来自预取 v1）'; $('swr-view').style.color = 'var(--green)'; }
        if ($('swr-cache')) { $('swr-cache').innerHTML = 'SWR 缓存：{ sales: v1 }'; $('swr-cache').style.color = 'var(--blue)'; }
        prStatus('客户端：useSWR(key, fetcher, { fallbackData }) → 首屏即有数据', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 与此同时，SWR 用 fetcher 在后台向 /api 重新验证（revalidate）最新数据。', 'info');
        codeHL([4]);
        if ($('swr-net')) { $('swr-net').innerHTML = '网络：fetch(/api/last-sales) 重验证中…'; $('swr-net').style.color = 'var(--yellow)'; }
        if ($('swr-view')) $('swr-view').classList.add('cpu-flash');
        prStatus('客户端：SWR 后台 revalidate（先用缓存，再悄悄拉最新）', 'var(--yellow)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ refreshInterval 让 SWR 按间隔轮询，适合高频变化的私有/实时数据。', 'info');
        codeHL([11]);
        if ($('swr-net')) { $('swr-net').innerHTML = '网络：refreshInterval 5000ms 轮询中 🔄'; $('swr-net').style.color = 'var(--blue)'; }
        prStatus('客户端：refreshInterval 定时轮询，保持数据新鲜', 'var(--blue)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 新数据返回后写入缓存并触发 re-render，视图自动更新为最新值。', 'success');
        codeHL([16]);
        if ($('swr-view')) { $('swr-view').classList.remove('cpu-flash'); $('swr-view').innerHTML = '销量：180（SWR 重验证后）✅'; $('swr-view').style.color = 'var(--green)'; }
        if ($('swr-cache')) { $('swr-cache').innerHTML = 'SWR 缓存：{ sales: v2 }（已更新）'; $('swr-cache').style.color = 'var(--green)'; }
        if ($('swr-net')) { $('swr-net').innerHTML = '网络：200 OK → 缓存替换 → 视图更新'; $('swr-net').style.color = 'var(--green)'; }
        prStatus('客户端：fetch 完成 → 更新缓存 → 自动重渲染视图', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 取数分工：稳定/公开数据用预渲染，高频/私有数据用 useSWR（缓存+重验证），二者可结合。', 'success');
        prStatus('✓ 演示完成：预取首屏 + useSWR 缓存重验证轮询', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M10-09 Events 预渲染实战 ====================
Simulators.eventsPrerender = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== Events 预渲染实战 =====', 'info');
    explain('在 Events 项目里按页面特性选策略：SSG 首页、getStaticPaths 详情、SSR 筛选、客户端取数。', 'info');
    setMetrics('0', '4 种页面', '混合策略');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="display:flex;gap:10px;flex-wrap:wrap">
                <div id="ev-home" style="flex:1;min-width:150px;border:1px solid var(--border);border-radius:10px;padding:10px;transition:all .3s">
                    <div style="font-size:12px;font-weight:bold;color:var(--text);margin-bottom:6px">🏠 首页（精选活动）</div>
                    <div id="ev-home-tag" style="font-size:11px;color:var(--text-muted)">策略：待定</div>
                </div>
                <div id="ev-detail" style="flex:1;min-width:150px;border:1px solid var(--border);border-radius:10px;padding:10px;transition:all .3s">
                    <div style="font-size:12px;font-weight:bold;color:var(--text);margin-bottom:6px">📄 活动详情（动态）</div>
                    <div id="ev-detail-tag" style="font-size:11px;color:var(--text-muted)">策略：待定</div>
                </div>
                <div id="ev-all" style="flex:1;min-width:150px;border:1px solid var(--border);border-radius:10px;padding:10px;transition:all .3s">
                    <div style="font-size:12px;font-weight:bold;color:var(--text);margin-bottom:6px">🔎 全部/筛选活动</div>
                    <div id="ev-all-tag" style="font-size:11px;color:var(--text-muted)">策略：待定</div>
                </div>
                <div id="ev-client" style="flex:1;min-width:150px;border:1px solid var(--border);border-radius:10px;padding:10px;transition:all .3s">
                    <div style="font-size:12px;font-weight:bold;color:var(--text);margin-bottom:6px">💬 用户相关数据</div>
                    <div id="ev-client-tag" style="font-size:11px;color:var(--text-muted)">策略：待定</div>
                </div>
            </div>
            <div style="display:flex;gap:12px">
                <div style="flex:1;border:1px dashed var(--purple);border-radius:8px;padding:8px;text-align:center;font-size:11px;color:var(--purple)">🏗️ 构建期：SSG / getStaticPaths</div>
                <div style="flex:1;border:1px dashed var(--blue);border-radius:8px;padding:8px;text-align:center;font-size:11px;color:var(--blue)">🌐 请求期：SSR / 客户端取数</div>
            </div>
            <div id="pr-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">为每类页面选择预渲染策略…</div>
        </div>`);

    State.setTimeout(() => {
        explain('① 首页展示精选活动、数据稳定 → 用 getStaticProps（SSG），并加 revalidate 做 ISR。', 'info');
        codeHL([2, 3, 5]);
        if ($('ev-home')) $('ev-home').style.borderColor = 'var(--purple)';
        if ($('ev-home-tag')) { $('ev-home-tag').innerHTML = '策略：<b>SSG + ISR</b>（构建期，revalidate）'; $('ev-home-tag').style.color = 'var(--purple)'; }
        prStatus('首页：构建期生成静态页 + 定时再生成（速度 + 新鲜兼顾）', 'var(--purple)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 活动详情是动态路由 → getStaticPaths 预生成热门页，fallback: blocking 兜底其余。', 'info');
        codeHL([8, 9, 12]);
        if ($('ev-detail')) $('ev-detail').style.borderColor = 'var(--purple)';
        if ($('ev-detail-tag')) { $('ev-detail-tag').innerHTML = '策略：<b>getStaticPaths + fallback</b>'; $('ev-detail-tag').style.color = 'var(--purple)'; }
        prStatus('详情页：构建期预生成 + 请求期按需生成（blocking 等齐再发）', 'var(--purple)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 全部/筛选页依赖请求参数、实时性强 → 用 getServerSideProps（SSR）。', 'info');
        codeHL([15, 16, 19]);
        if ($('ev-all')) $('ev-all').style.borderColor = 'var(--blue)';
        if ($('ev-all-tag')) { $('ev-all-tag').innerHTML = '策略：<b>SSR</b>（请求期，按 params 取数）'; $('ev-all-tag').style.color = 'var(--blue)'; }
        prStatus('筛选页：请求期运行 GSSP，按 context.params 实时取数', 'var(--blue)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 用户相关/频繁变动的数据 → 客户端用 useSWR 拉取，可结合上面的预取数据。', 'info');
        codeHL([22]);
        if ($('ev-client')) $('ev-client').style.borderColor = 'var(--blue)';
        if ($('ev-client-tag')) { $('ev-client-tag').innerHTML = '策略：<b>客户端 useSWR</b>（缓存+重验证）'; $('ev-client-tag').style.color = 'var(--blue)'; }
        prStatus('用户数据：浏览器端 useSWR 取数，兼顾私有与实时', 'var(--blue)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 同一项目「混合搭配」：稳定页放构建期，请求相关页放请求期，私有数据交客户端。', 'success');
        codeHL([1]);
        ['ev-home', 'ev-detail', 'ev-all', 'ev-client'].forEach((id, i) => State.setTimeout(() => { if ($(id)) $(id).classList.add('node-flash'); }, i * spd(150)));
        prStatus('混合策略：按「数据是否稳定 / 是否依赖请求」选择预渲染方式', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ Events 实战要点：没有银弹，按页面数据特性组合 SSG / ISR / 动态预生成 / SSR / 客户端。', 'success');
        prStatus('✓ 演示完成：一个项目内综合运用多种预渲染策略', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};
