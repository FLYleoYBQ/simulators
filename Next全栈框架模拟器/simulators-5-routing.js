/**
 * 模块五 · 高级路由 —— 主面板模拟器（重点动画模块）
 *
 * 对应课程章节：04（高级路由：notFound、并行/拦截/catch-all 路由、error、路由组、Route Handlers、中间件）。
 * 核心表达手法：用「文件树 ↔ URL 匹配 ↔ 插槽分区 ↔ 请求拦截流程」表达路由「机制」本身，
 *               让学习者看见 App Router 如何凭「文件夹约定」决定渲染什么、在哪渲染。
 *
 * 约定（与 simulators-common.js / utils.js 契约一致）：
 *   - 公共助手 viz / spd / setMetrics / codeHL 已在 simulators-common.js 定义，勿重复定义
 *   - 所有延时用 Utils.State.setTimeout，且数值包 spd()
 *   - 每个函数结尾最后一个 setTimeout 调用 State.setRunning(mod, false) 释放运行锁
 *   - 配色用 CSS 变量：var(--blue/green/yellow/purple/pink/text/text-dim/text-muted/border)
 *   - 私有助手统一以 r5 前缀命名，避免与其它分模块文件的全局函数冲突
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== 模块内私有视图助手（r5 前缀，不污染其它模块） ====================
// 顶部 URL 地址栏：展示当前浏览器地址
function r5UrlBar(id, url) {
    return `
        <div id="${id}" style="display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.35);border:1px solid var(--border);border-radius:8px;padding:7px 12px;font-family:var(--mono);font-size:13px">
            <span style="color:var(--text-muted)">🌐</span>
            <span style="color:var(--text-muted)">https://app.dev</span>
            <span id="${id}-path" style="color:var(--blue)">${url}</span>
        </div>`;
}
// 设置 URL 路径文本与配色
function r5SetUrl(id, path, color) {
    const el = document.getElementById(id + '-path');
    if (el) { el.textContent = path; if (color) el.style.color = color; }
}
// 底部状态条
function r5Status(text, color) {
    const el = document.getElementById('r5-status');
    if (el) { el.innerHTML = text; el.style.color = color || 'var(--text)'; }
}
// 一个文件树节点行（缩进 + 文件名 + 备注）
function r5Node(id, indent, label, note, color) {
    return `<div id="${id}" style="display:flex;align-items:center;gap:8px;padding:3px 6px;border-radius:4px;font-family:var(--mono);font-size:12px;transition:all .25s">
        <span style="color:var(--text-muted);white-space:pre">${'  '.repeat(indent)}</span>
        <span style="color:${color || 'var(--text-dim)'}">${label}</span>
        ${note ? `<span style="color:var(--text-muted);font-size:11px">${note}</span>` : ''}
    </div>`;
}
// 点亮文件树某节点
function r5Glow(id, color) {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.background = 'rgba(0,229,255,.10)';
    el.style.boxShadow = 'inset 3px 0 0 ' + (color || 'var(--blue)');
    const name = el.children[1];
    if (name) name.style.color = color || 'var(--blue)';
}

// ==================== M5-01 Not Found 错误与页面 ====================
Simulators.notfoundPage = function(mod) {
    const { explain, State } = Utils;

    explain('===== Not Found 错误与页面 =====', 'info');
    explain('页面里调用 notFound() 会中断渲染，并冒泡到最近的 not-found.js 兜底显示。', 'info');
    setMetrics('0', 'notFound()', '404');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            ${r5UrlBar('nf-url', '/news/not-exist')}
            <div style="display:flex;gap:10px;align-items:stretch">
                <div id="nf-page" style="flex:1;border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">📄 [slug]/page.js</div>
                    <div style="padding:10px;font-size:12px;color:var(--text-dim);min-height:120px">
                        <div id="nf-fetch" style="font-family:var(--mono);font-size:11px;margin-bottom:8px">await getNewsItem(slug)</div>
                        <div id="nf-result" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">结果：等待查询…</div>
                        <div id="nf-call" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">notFound() 待触发</div>
                    </div>
                </div>
                <div style="width:54px;display:flex;align-items:center;justify-content:center">
                    <div id="nf-arrow" style="font-size:22px;color:var(--text-muted);transition:all .3s">⤵</div>
                </div>
                <div id="nf-nf" style="flex:1;border:1px dashed var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,0,0,.25);color:var(--text-muted);text-align:center;padding:7px;font-size:12px;font-weight:bold">🚧 [slug]/not-found.js</div>
                    <div id="nf-ui" style="padding:10px;font-size:12px;color:var(--text-muted);min-height:120px;display:flex;align-items:center;justify-content:center;text-align:center">尚未触发，保持空闲</div>
                </div>
            </div>
            <div id="r5-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`);

    State.setTimeout(() => {
        explain('① 用户访问 /news/not-exist，页面组件开始执行：先用 slug 去查这条新闻。', 'info');
        codeHL([5, 6]);
        r5Status('页面渲染：const news = await getNewsItem(params.slug)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 查询返回 null —— 数据库里没有这条新闻，资源确实不存在。', 'warn');
        codeHL(7);
        const r = document.getElementById('nf-result');
        if (r) { r.innerHTML = '结果：<b style="color:var(--yellow)">null</b>（未找到）'; r.style.color = 'var(--yellow)'; }
        r5Status('数据缺失：getNewsItem 返回 null，命中 if (!news) 分支', 'var(--yellow)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 调用 notFound()：它会抛出一个特殊错误（NEXT_NOT_FOUND），立即中断当前渲染。', 'info');
        codeHL(8);
        const c = document.getElementById('nf-call');
        if (c) { c.innerHTML = '⚡ notFound() 已调用 → 抛出 NEXT_NOT_FOUND'; c.style.color = 'var(--pink)'; }
        const p = document.getElementById('nf-page');
        if (p) { p.style.borderColor = 'var(--pink)'; p.classList.add('blink'); }
        r5Status('notFound() 抛出特殊错误，正常渲染被打断', 'var(--pink)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 错误向上冒泡，被同层（或最近上层）的 not-found.js 捕获并接管渲染。', 'info');
        codeHL([13, 14]);
        const p = document.getElementById('nf-page');
        if (p) p.classList.remove('blink');
        const a = document.getElementById('nf-arrow');
        if (a) { a.textContent = '➜'; a.style.color = 'var(--green)'; a.classList.add('cpu-flash'); }
        const nf = document.getElementById('nf-nf');
        if (nf) { nf.style.borderStyle = 'solid'; nf.style.borderColor = 'var(--green)'; }
        r5Status('冒泡：交给最近的 not-found.js 处理', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ not-found.js 渲染自定义 404 界面（可在不同层级定制不同提示）。演示完成。', 'success');
        codeHL([16, 17, 18]);
        const ui = document.getElementById('nf-ui');
        if (ui) { ui.innerHTML = '<div class="bounce-in"><div style="font-size:26px">🔍</div><b style="color:var(--green)">未找到</b><br><span style="font-size:11px">抱歉，找不到对应的新闻</span></div>'; ui.style.color = 'var(--text)'; }
        r5Status('✓ not-found.js 接管：展示友好的「未找到」页面', 'var(--green)');
        setMetrics('5');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M5-02 并行路由 parallel routes ====================
Simulators.parallelRoutes = function(mod) {
    const { explain, State } = Utils;

    explain('===== 并行路由 parallel routes =====', 'info');
    explain('用 @slot 命名插槽，在同一个布局里「并行」渲染多个独立区域，各自有自己的加载/错误态。', 'info');
    setMetrics('0', '@slot', '并行');

    viz(`
        <div style="display:flex;gap:10px;padding:8px">
            <div style="width:230px;border:1px solid var(--border);border-radius:10px;padding:10px">
                <div style="color:var(--text);font-size:12px;font-weight:bold;margin-bottom:8px">📁 app/dashboard/</div>
                ${r5Node('pr-f-page', 1, 'page.js', '→ children', 'var(--text-dim)')}
                ${r5Node('pr-f-team', 1, '@team/', '命名插槽', 'var(--purple)')}
                ${r5Node('pr-f-teamload', 2, 'loading.js', '独立加载态', 'var(--text-muted)')}
                ${r5Node('pr-f-teamerr', 2, 'error.js', '独立错误态', 'var(--text-muted)')}
                ${r5Node('pr-f-ana', 1, '@analytics/', '命名插槽', 'var(--pink)')}
                ${r5Node('pr-f-anadef', 2, 'default.js', '回退', 'var(--text-muted)')}
            </div>
            <div style="flex:1;display:flex;flex-direction:column;gap:8px">
                <div style="border:1px solid var(--blue);border-radius:10px;overflow:hidden">
                    <div style="background:rgba(0,229,255,.12);color:var(--blue);padding:6px 10px;font-size:12px;font-weight:bold">🧩 layout.js（同时容纳三个区域）</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px">
                        <div id="pr-children" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;color:var(--text-muted);transition:all .3s">children（主页面）：待渲染…</div>
                        <div style="display:flex;gap:8px">
                            <div id="pr-team" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;color:var(--text-muted);min-height:62px;transition:all .3s">@team：待渲染…</div>
                            <div id="pr-ana" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;color:var(--text-muted);min-height:62px;transition:all .3s">@analytics：待渲染…</div>
                        </div>
                    </div>
                </div>
                <div id="r5-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
            </div>
        </div>`);

    State.setTimeout(() => {
        explain('① 约定：dashboard 下以 @ 开头的文件夹（@team、@analytics）就是「命名插槽」，不影响 URL。', 'info');
        codeHL([13, 14, 15]);
        r5Glow('pr-f-team', 'var(--purple)');
        r5Glow('pr-f-ana', 'var(--pink)');
        r5Status('@team / @analytics 是命名插槽：URL 仍是 /dashboard');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 布局组件把每个插槽作为「具名 prop」接收：children + team + analytics。', 'info');
        codeHL(2);
        r5Status('layout({ children, team, analytics }) —— 一个布局并排接住多个区域', 'var(--purple)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 三个区域「并行」各自渲染、互不阻塞：主页面先就绪。', 'info');
        codeHL([5, 6, 7]);
        const c = document.getElementById('pr-children');
        if (c) { c.innerHTML = '✅ children：仪表盘首页内容'; c.style.color = 'var(--green)'; c.style.borderColor = 'var(--green)'; c.classList.add('data-in'); }
        r5Status('并行渲染中：主页面 children 已就绪，两个插槽仍在各自加载', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 关键：每个插槽有独立的 loading/error。@team 加载完成，@analytics 单独报错只影响自己。', 'warn');
        codeHL([16, 17]);
        r5Glow('pr-f-teamload', 'var(--purple)');
        r5Glow('pr-f-teamerr', 'var(--pink)');
        const t = document.getElementById('pr-team');
        if (t) { t.innerHTML = '✅ @team：团队成员列表'; t.style.color = 'var(--green)'; t.style.borderColor = 'var(--green)'; t.classList.add('data-in'); }
        const a = document.getElementById('pr-ana');
        if (a) { a.innerHTML = '⚠️ @analytics：error.js<br><span style="font-size:11px">该区出错，仅本区降级</span>'; a.style.color = 'var(--yellow)'; a.style.borderColor = 'var(--yellow)'; }
        r5Status('独立态：@team 成功、@analytics 失败互不牵连（各有 loading/error）', 'var(--yellow)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 若某插槽在当前路由无匹配，则回退到它的 default.js，保证布局完整。演示完成。', 'success');
        codeHL(19);
        r5Glow('pr-f-anadef', 'var(--green)');
        const a = document.getElementById('pr-ana');
        if (a) { a.innerHTML = '↩️ @analytics：default.js 回退内容'; a.style.color = 'var(--text)'; a.style.borderColor = 'var(--border)'; }
        r5Status('✓ 并行路由：同一布局并排渲染多个独立区域，各自有 loading / error / default', 'var(--green)');
        setMetrics('5');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M5-03 catch-all 路由 & 多段处理 ====================
Simulators.catchAll = function(mod) {
    const { explain, State } = Utils;

    explain('===== catch-all 路由 & 多段处理 =====', 'info');
    explain('[...slug] 捕获 URL 里任意多段路径，并把它们打包成 params.slug 段数组。', 'info');
    setMetrics('0', '[...slug]', '段数组');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            ${r5UrlBar('ca-url', '/docs/a/b/c')}
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;padding:6px">
                <span style="font-family:var(--mono);font-size:12px;color:var(--text-muted)">路径分段：</span>
                <div id="ca-segs" style="display:flex;gap:6px"></div>
            </div>
            <div style="text-align:center;font-size:20px;color:var(--text-muted)">⬇ 被 <span style="font-family:var(--mono);color:var(--blue)">app/docs/[...slug]/page.js</span> 捕获</div>
            <div style="border:1px solid var(--blue);border-radius:10px;overflow:hidden">
                <div style="background:rgba(0,229,255,.12);color:var(--blue);padding:6px 10px;font-size:12px;font-weight:bold">📦 params.slug（段数组）</div>
                <div id="ca-arr" style="padding:12px;display:flex;gap:8px;justify-content:center;min-height:46px;align-items:center;font-family:var(--mono);color:var(--text-muted)">等待捕获…</div>
            </div>
            <div id="ca-compare" style="border:1px solid var(--border);border-radius:10px;padding:10px;font-size:12px;color:var(--text-dim);display:flex;flex-direction:column;gap:6px"></div>
            <div id="r5-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`);

    const segVals = ['a', 'b', 'c'];

    State.setTimeout(() => {
        explain('① 普通动态段 [id] 只能接一段；而 [...slug] 是 catch-all，能接住后面任意多段。', 'info');
        codeHL(1);
        const box = document.getElementById('ca-segs');
        if (box) {
            box.innerHTML = segVals.map((s, i) =>
                `<span id="ca-seg-${i}" style="font-family:var(--mono);font-size:13px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:5px 10px;color:var(--text-muted);transition:all .3s">${s}</span>`
            ).join('<span style="color:var(--text-muted)">/</span>');
        }
        r5Status('/docs/a/b/c 共有 3 段，要由 [...slug] 统一捕获');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② [...slug] 把这 3 段逐一收进数组：params.slug = ["a", "b", "c"]。', 'info');
        codeHL([3, 4]);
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
        r5Status('逐段捕获：["a", "b", "c"] —— params 拿到的是数组而非单值', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 页面用 params.slug 即可遍历每一段（如文档侧边目录、面包屑导航）。', 'info');
        codeHL([7, 9]);
        const arr = document.getElementById('ca-arr');
        if (arr) { arr.style.color = 'var(--green)'; arr.style.borderColor = 'var(--green)'; }
        r5Status('页面渲染：segments.length = 3，map 遍历每一段', 'var(--green)');
        setMetrics('3');
    }, spd(3300));

    State.setTimeout(() => {
        explain('④ 区别两种写法：[...slug] 必须至少一段（/docs 不匹配）；[[...slug]] 连空路径也匹配。', 'warn');
        codeHL([16, 17]);
        const cmp = document.getElementById('ca-compare');
        if (cmp) {
            cmp.innerHTML =
                '<div><b style="color:var(--blue)">[...slug]</b> 必选：访问 <span style="font-family:var(--mono)">/docs</span> → <span style="color:var(--yellow)">不匹配（404）</span></div>' +
                '<div><b style="color:var(--purple)">[[...slug]]</b> 可选：访问 <span style="font-family:var(--mono)">/docs</span> → <span style="color:var(--green)">匹配，params.slug = undefined</span></div>';
        }
        r5Status('[...slug] vs [[...slug]]：后者多一对方括号，可兼容「零段」根路径', 'var(--yellow)');
        setMetrics('4');
    }, spd(4500));

    State.setTimeout(() => {
        explain('⑤ 实战：课程的事件筛选 /events/[...slug] 就用它接住 [年, 月] 等可变筛选段。演示完成。', 'success');
        codeHL(18);
        r5SetUrl('ca-url', '/events/2024/06', 'var(--green)');
        r5Status('✓ catch-all：一个 [...slug] 接住任意多段，params.slug 得到段数组', 'var(--green)');
        setMetrics('5');
        State.setRunning(mod, false);
    }, spd(5700));
};

// ==================== M5-04 路由相关错误 & error 页 ====================
Simulators.routeError = function(mod) {
    const { explain, State } = Utils;

    explain('===== 路由相关错误 & error 页 =====', 'info');
    explain('渲染期抛出的错误会冒泡到最近的 error.js（Client Component），它提供 error 与 reset 重试。', 'info');
    setMetrics('0', 'error.js', '重试');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="display:flex;gap:10px;align-items:stretch">
                <div id="re-page" style="flex:1;border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">📄 [slug]/page.js（Server Component）</div>
                    <div style="padding:10px;font-size:12px;color:var(--text-dim);min-height:120px">
                        <div id="re-fetch" style="font-family:var(--mono);font-size:11px;margin-bottom:8px">const data = await fetchNews(slug)</div>
                        <div id="re-throw" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">渲染中…</div>
                    </div>
                </div>
                <div style="width:54px;display:flex;align-items:center;justify-content:center">
                    <div id="re-arrow" style="font-size:22px;color:var(--text-muted);transition:all .3s">⤴</div>
                </div>
                <div id="re-boundary" style="flex:1;border:1px dashed var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,0,0,.25);color:var(--text-muted);text-align:center;padding:7px;font-size:12px;font-weight:bold">🛡️ [slug]/error.js（'use client'）</div>
                    <div id="re-ui" style="padding:10px;font-size:12px;color:var(--text-muted);min-height:120px;display:flex;align-items:center;justify-content:center;text-align:center">空闲：等待捕获错误</div>
                </div>
            </div>
            <div id="r5-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`);

    State.setTimeout(() => {
        explain('① 页面正常渲染：取数据准备生成新闻详情。', 'info');
        codeHL([16, 17]);
        r5Status('渲染中：页面组件执行 await fetchNews(params.slug)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 渲染期出错：数据损坏，代码 throw new Error(...)，当前页面无法继续渲染。', 'error');
        codeHL([18, 19]);
        const t = document.getElementById('re-throw');
        if (t) { t.innerHTML = '💥 throw new Error("数据损坏，无法渲染")'; t.style.color = 'var(--pink)'; }
        const p = document.getElementById('re-page');
        if (p) { p.style.borderColor = 'var(--pink)'; p.classList.add('blink'); }
        r5Status('渲染抛错：page.js 内 throw new Error()', 'var(--pink)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 错误向上冒泡，被同层最近的 error.js 捕获 —— 它必须是 Client Component（顶部 \'use client\'）。', 'info');
        codeHL([1, 2]);
        const p = document.getElementById('re-page');
        if (p) p.classList.remove('blink');
        const a = document.getElementById('re-arrow');
        if (a) { a.textContent = '➜'; a.style.color = 'var(--yellow)'; a.classList.add('cpu-flash'); }
        const b = document.getElementById('re-boundary');
        if (b) { b.style.borderStyle = 'solid'; b.style.borderColor = 'var(--yellow)'; }
        r5Status('冒泡：交给最近的 error.js 错误边界（Client Component）', 'var(--yellow)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ error.js 收到 error 与 reset 两个 props，渲染降级 UI 并展示「重试」按钮。', 'info');
        codeHL([4, 8]);
        const ui = document.getElementById('re-ui');
        if (ui) { ui.innerHTML = '<div class="bounce-in"><div style="font-size:24px">⚠️</div><b style="color:var(--yellow)">出错了</b><br><span style="font-size:11px">数据损坏，无法渲染</span><br><button style="margin-top:8px;background:var(--blue);color:#000;border:none;border-radius:6px;padding:6px 14px;font-size:12px">重试 reset()</button></div>'; ui.style.color = 'var(--text)'; }
        r5Status('error.js 接管：显示 error.message + 一个 reset 按钮', 'var(--yellow)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 用户点 reset()：错误边界尝试重新渲染该段；若数据恢复正常即可回到正常页面。演示完成。', 'success');
        codeHL(10);
        const a = document.getElementById('re-arrow');
        if (a) { a.textContent = '↺'; a.style.color = 'var(--green)'; a.classList.add('cpu-flash'); }
        const t = document.getElementById('re-throw');
        if (t) { t.innerHTML = '✅ 重新渲染成功：新闻详情已显示'; t.style.color = 'var(--green)'; }
        const p = document.getElementById('re-page');
        if (p) p.style.borderColor = 'var(--green)';
        r5Status('✓ reset() 重试：错误边界重渲该段，恢复正常显示', 'var(--green)');
        setMetrics('5');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M5-05 动态路由内嵌套路由 ====================
Simulators.nestedDynamic = function(mod) {
    const { explain, State } = Utils;

    explain('===== 动态路由内嵌套路由 =====', 'info');
    explain('在 [slug] 动态段「内部」继续建子路由文件夹，子页面同样能拿到父级的动态参数。', 'info');
    setMetrics('0', '[slug]/子路由', '嵌套');

    viz(`
        <div style="display:flex;gap:10px;padding:8px">
            <div style="width:240px;border:1px solid var(--border);border-radius:10px;padding:10px">
                <div style="color:var(--text);font-size:12px;font-weight:bold;margin-bottom:8px">📁 app/news/</div>
                ${r5Node('nd-f-slug', 1, '[slug]/', '动态段', 'var(--purple)')}
                ${r5Node('nd-f-page', 2, 'page.js', '→ /news/abc', 'var(--text-dim)')}
                ${r5Node('nd-f-img', 2, 'image/', '子路由文件夹', 'var(--blue)')}
                ${r5Node('nd-f-imgpage', 3, 'page.js', '→ /news/abc/image', 'var(--text-dim)')}
            </div>
            <div style="flex:1;display:flex;flex-direction:column;gap:8px">
                ${r5UrlBar('nd-url', '/news/abc')}
                <div id="nd-detail" style="border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.12);color:var(--blue);padding:6px 10px;font-size:12px;font-weight:bold">📄 [slug]/page.js</div>
                    <div id="nd-detail-body" style="padding:10px;font-size:12px;color:var(--text-muted);min-height:64px">等待渲染…</div>
                </div>
                <div id="nd-child" style="border:1px dashed var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,0,0,.25);color:var(--text-muted);padding:6px 10px;font-size:12px;font-weight:bold">📄 [slug]/image/page.js（子页面）</div>
                    <div id="nd-child-body" style="padding:10px;font-size:12px;color:var(--text-muted);min-height:64px">尚未进入</div>
                </div>
                <div id="r5-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
            </div>
        </div>`);

    State.setTimeout(() => {
        explain('① 文件结构：[slug] 是动态段，它内部还能再建子文件夹（image/），形成更深的嵌套路由。', 'info');
        codeHL([1, 2, 3]);
        r5Glow('nd-f-slug', 'var(--purple)');
        r5Glow('nd-f-img', 'var(--blue)');
        r5Status('[slug]/ 内再建 image/ → /news/[slug]/image 这样的嵌套路径');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 访问 /news/abc：父级 [slug]/page.js 渲染新闻详情，params.slug = "abc"。', 'info');
        codeHL(8);
        r5Glow('nd-f-page', 'var(--blue)');
        const d = document.getElementById('nd-detail-body');
        if (d) { d.innerHTML = '✅ 新闻详情<br><span style="font-family:var(--mono);font-size:11px">params.slug = "abc"</span>'; d.style.color = 'var(--green)'; d.classList.add('data-in'); }
        r5Status('父页面渲染：/news/abc → params.slug = "abc"', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 父页面里用 <Link> 指向子路由 /news/abc/image（路径里带着同一个 slug）。', 'info');
        codeHL(13);
        const d = document.getElementById('nd-detail-body');
        if (d) d.innerHTML += '<br><span style="color:var(--blue)">🔗 Link → /news/abc/image</span>';
        r5Status('父页面提供 Link href={`/news/${slug}/image`} 进入子页面', 'var(--blue)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 进入子路由：URL 变为 /news/abc/image，由 [slug]/image/page.js 负责渲染。', 'info');
        codeHL([18, 19]);
        r5SetUrl('nd-url', '/news/abc/image', 'var(--blue)');
        r5Glow('nd-f-imgpage', 'var(--blue)');
        const c = document.getElementById('nd-child');
        if (c) { c.style.borderStyle = 'solid'; c.style.borderColor = 'var(--blue)'; }
        r5Status('进入子路由：/news/abc/image → image/page.js 渲染', 'var(--blue)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 关键：子页面同样能读到父动态段 params.slug（仍是 "abc"），子路由继承父参数。演示完成。', 'success');
        codeHL(21);
        const cb = document.getElementById('nd-child-body');
        if (cb) { cb.innerHTML = '✅ 大图页<br><span style="font-family:var(--mono);font-size:11px">params.slug 仍 = "abc" → /images/abc.jpg</span>'; cb.style.color = 'var(--green)'; cb.classList.add('data-in'); }
        r5Status('✓ 嵌套：子页面继承父动态段 params.slug，可拼出对应资源路径', 'var(--green)');
        setMetrics('5');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M5-06 拦截路由 intercepting routes ====================
Simulators.intercepting = function(mod) {
    const { explain, State } = Utils;

    explain('===== 拦截路由 intercepting routes =====', 'info');
    explain('用 (.)、(..) 约定拦截客户端导航：在当前上下文（如模态框）显示目标页；直接访问 URL 仍是完整页。', 'info');
    setMetrics('0', '(..)photo', '拦截');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            ${r5UrlBar('ic-url', '/feed')}
            <div style="display:flex;gap:10px;align-items:stretch">
                <div style="flex:1;position:relative;border:1px solid var(--blue);border-radius:10px;overflow:hidden;min-height:150px">
                    <div style="background:rgba(0,229,255,.12);color:var(--blue);padding:6px 10px;font-size:12px;font-weight:bold">🖼️ app/feed/page.js（图片列表）</div>
                    <div style="padding:10px;display:flex;gap:8px">
                        <div id="ic-thumb" style="width:64px;height:64px;border-radius:8px;background:rgba(0,229,255,.18);border:1px solid var(--blue);display:flex;align-items:center;justify-content:center;font-size:24px;cursor:pointer">🌄</div>
                        <div style="width:64px;height:64px;border-radius:8px;background:rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;font-size:24px">🏞️</div>
                        <div style="width:64px;height:64px;border-radius:8px;background:rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;font-size:24px">🌅</div>
                    </div>
                    <div id="ic-modal" style="display:none;position:absolute;inset:0;background:rgba(0,0,0,.72);align-items:center;justify-content:center;flex-direction:column;gap:8px"></div>
                </div>
                <div id="ic-full" style="flex:1;border:1px dashed var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,0,0,.25);color:var(--text-muted);padding:6px 10px;font-size:12px;font-weight:bold">📄 app/photo/[id]/page.js（完整页）</div>
                    <div id="ic-full-body" style="padding:10px;font-size:12px;color:var(--text-muted);min-height:104px;display:flex;align-items:center;justify-content:center;text-align:center">直接访问 / 刷新该 URL 时显示完整页</div>
                </div>
            </div>
            <div id="r5-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`);

    State.setTimeout(() => {
        explain('① 准备两套页面：列表页 /feed，以及图片详情 /photo/[id]（直接访问会看到完整页）。', 'info');
        codeHL([8, 9]);
        r5Status('结构：/feed 列表 + /photo/1 完整详情页 已就绪');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 约定符匹配「拦截的层级」：(.)同级、(..)上一级、(..)(..)上两级、(...)从 app 根。', 'info');
        codeHL([1, 2, 3]);
        r5Status('在 feed 内放 (..)photo/[id]/page.js → 表示「从 feed 拦截上一级的 /photo」', 'var(--purple)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 用户在 /feed 内「点击」缩略图做客户端导航 → 命中拦截文件 (..)photo/[id]。', 'info');
        codeHL(10);
        const th = document.getElementById('ic-thumb');
        if (th) th.classList.add('cpu-flash');
        r5SetUrl('ic-url', '/photo/1', 'var(--pink)');
        r5Status('客户端导航：点击缩略图 → URL 变 /photo/1，但被 (..)photo 拦截', 'var(--pink)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 拦截生效：不整页跳转，而是在 /feed 上方弹出「模态框」预览图片（保留列表上下文）。', 'success');
        codeHL([15, 18, 19]);
        const m = document.getElementById('ic-modal');
        if (m) {
            m.style.display = 'flex';
            m.classList.add('bounce-in');
            m.innerHTML = '<div style="font-size:40px">🌄</div><div style="color:#fff;font-size:12px">Modal 预览 /photo/1</div><div style="color:var(--text-muted);font-size:11px">列表仍在背后</div>';
        }
        r5Status('拦截渲染：(..)photo 在当前页弹出 Modal，背景仍是 /feed 列表', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 但若「直接访问 / 刷新」/photo/1，绕过拦截，由 photo/[id]/page.js 渲染完整页。演示完成。', 'info');
        codeHL(16);
        const m = document.getElementById('ic-modal');
        if (m) { m.style.display = 'none'; m.innerHTML = ''; }
        const f = document.getElementById('ic-full');
        if (f) { f.style.borderStyle = 'solid'; f.style.borderColor = 'var(--green)'; }
        const fb = document.getElementById('ic-full-body');
        if (fb) { fb.innerHTML = '<div class="bounce-in"><div style="font-size:30px">🌄</div><b style="color:var(--green)">完整图片详情页</b><br><span style="font-size:11px">刷新 /photo/1 直达此页（无拦截）</span></div>'; fb.style.color = 'var(--text)'; }
        r5Status('✓ 同一 URL 两种呈现：导航进来=模态拦截，直接访问=完整页', 'var(--green)');
        setMetrics('5');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M5-07 路由组 route groups ====================
Simulators.routeGroups = function(mod) {
    const { explain, State } = Utils;

    explain('===== 路由组 route groups =====', 'info');
    explain('用 (folder) 把路由分组、共享布局，括号包裹的名字「不会」出现在 URL 路径里。', 'info');
    setMetrics('0', '(group)', 'URL 不含');

    viz(`
        <div style="display:flex;gap:10px;padding:8px">
            <div style="width:260px;border:1px solid var(--border);border-radius:10px;padding:10px">
                <div style="color:var(--text);font-size:12px;font-weight:bold;margin-bottom:8px">📁 app/</div>
                ${r5Node('rg-f-mk', 1, '(marketing)/', '路由组', 'var(--purple)')}
                ${r5Node('rg-f-mklayout', 2, 'layout.js', '营销区布局', 'var(--text-muted)')}
                ${r5Node('rg-f-about', 2, 'about/page.js', '', 'var(--text-dim)')}
                ${r5Node('rg-f-blog', 2, 'blog/page.js', '', 'var(--text-dim)')}
                ${r5Node('rg-f-shop', 1, '(shop)/', '路由组', 'var(--pink)')}
                ${r5Node('rg-f-shoplayout', 2, 'layout.js', '商城区布局', 'var(--text-muted)')}
                ${r5Node('rg-f-cart', 2, 'cart/page.js', '', 'var(--text-dim)')}
            </div>
            <div style="flex:1;display:flex;flex-direction:column;gap:8px">
                <div style="font-size:12px;color:var(--text-dim)">文件路径 → 实际 URL（括号组名被剥离）：</div>
                <div id="rg-map" style="display:flex;flex-direction:column;gap:8px"></div>
                <div id="r5-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text);margin-top:auto">准备就绪…</div>
            </div>
        </div>`);

    const addMap = (filePath, url, color, ok) => {
        const box = document.getElementById('rg-map');
        if (!box) return;
        const row = document.createElement('div');
        row.className = 'data-in';
        row.style.cssText = 'display:flex;align-items:center;gap:10px;background:rgba(0,0,0,.25);border-radius:8px;padding:8px 10px;font-family:var(--mono);font-size:12px';
        row.innerHTML = `<span style="color:${color}">${filePath}</span>
            <span style="color:var(--text-muted)">→</span>
            <span style="color:${ok ? 'var(--green)' : 'var(--text-muted)'};font-weight:bold">${url}</span>`;
        box.appendChild(row);
    };

    State.setTimeout(() => {
        explain('① (marketing) 与 (shop) 都是「路由组」：括号包住的文件夹名，仅用于组织代码。', 'info');
        codeHL([3, 4, 5]);
        r5Glow('rg-f-mk', 'var(--purple)');
        r5Glow('rg-f-shop', 'var(--pink)');
        r5Status('(marketing) / (shop)：分组文件夹，名字带括号');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 关键：组名不进入 URL —— (marketing)/about/page.js 的地址是 /about，没有 marketing。', 'success');
        codeHL(4);
        r5Glow('rg-f-about', 'var(--purple)');
        addMap('app/(marketing)/about', '/about', 'var(--purple)', true);
        addMap('app/(marketing)/blog', '/blog', 'var(--purple)', true);
        r5Status('URL 剥离括号组：/about、/blog（看不到 marketing）', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 同一个组可共享一份 layout.js：组内 about、blog 都套用营销区布局。', 'info');
        codeHL([9, 10]);
        r5Glow('rg-f-mklayout', 'var(--purple)');
        r5Status('(marketing)/layout.js 只包裹本组页面，实现分组共享布局', 'var(--purple)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 另一组 (shop) 用自己的 layout，URL 同样不含 shop：cart/page.js → /cart。', 'info');
        codeHL([6, 7]);
        r5Glow('rg-f-shoplayout', 'var(--pink)');
        r5Glow('rg-f-cart', 'var(--pink)');
        addMap('app/(shop)/cart', '/cart', 'var(--pink)', true);
        r5Status('(shop) 组：套商城布局，URL 是 /cart（不含 shop）', 'var(--pink)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 总结：路由组 = 只组织布局、不影响路径，让你按区域分组又保持 URL 干净。演示完成。', 'success');
        codeHL([20, 21]);
        r5Status('✓ 路由组：(group) 仅用于分组 / 共享布局，URL 路径完全不受影响', 'var(--green)');
        setMetrics('5');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M5-08 Route Handlers（API）& 中间件 ====================
Simulators.handlersMiddleware = function(mod) {
    const { explain, State } = Utils;

    explain('===== Route Handlers（API）& 中间件 =====', 'info');
    explain('route.js 用 GET/POST 等方法名导出构建 API；middleware.js 在请求到达路由「之前」先一步拦截。', 'info');
    setMetrics('0', 'route.js', '请求流');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="display:flex;align-items:stretch;gap:8px">
                <div id="hm-req" style="width:120px;border:1px solid var(--blue);border-radius:10px;padding:10px;font-size:12px;color:var(--text-dim);display:flex;flex-direction:column;gap:4px;justify-content:center;transition:all .3s">
                    <div style="color:var(--blue);font-weight:bold">📨 请求进入</div>
                    <div id="hm-req-detail" style="font-family:var(--mono);font-size:11px">GET /dashboard</div>
                </div>
                <div style="display:flex;align-items:center;color:var(--text-muted);font-size:18px">➜</div>
                <div id="hm-mw" style="flex:1;border:1px solid var(--yellow);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(234,179,8,.14);color:var(--yellow);padding:6px 10px;font-size:12px;font-weight:bold">🛡️ middleware.js（路由前拦截）</div>
                    <div id="hm-mw-body" style="padding:10px;font-size:12px;color:var(--text-muted);min-height:74px">等待请求…</div>
                </div>
                <div style="display:flex;align-items:center;color:var(--text-muted);font-size:18px">➜</div>
                <div id="hm-route" style="flex:1;border:1px dashed var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,0,0,.25);color:var(--text-muted);padding:6px 10px;font-size:12px;font-weight:bold">📄 app/api/.../route.js</div>
                    <div id="hm-route-body" style="padding:10px;font-size:12px;color:var(--text-muted);min-height:74px">未到达</div>
                </div>
            </div>
            <div id="hm-resp" style="border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-family:var(--mono);font-size:12px;color:var(--text-muted)">响应：待生成…</div>
            <div id="r5-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`);

    State.setTimeout(() => {
        explain('① Route Handler：在 route.js 里用 HTTP 方法名导出函数（GET）即构建一个 API 端点。', 'info');
        codeHL([4, 5, 6]);
        const r = document.getElementById('hm-route-body');
        if (r) { r.innerHTML = 'export async function GET(request)<br><span style="font-size:11px">→ 查询数据返回 JSON</span>'; r.style.color = 'var(--text-dim)'; }
        r5Status('route.js：export GET / POST 各对应一个 HTTP 方法');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 同一个 route.js 还能导出 POST 等：用 NextResponse.json(...) 返回数据/状态码。', 'info');
        codeHL([9, 11, 12]);
        const r = document.getElementById('hm-route-body');
        if (r) r.innerHTML += '<br><span style="color:var(--green)">+ POST → NextResponse.json(created, 201)</span>';
        r5Status('一个 route.js 可同时承载 GET / POST / PUT / DELETE…', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 现在来一个请求 GET /dashboard。它会「先」经过根目录的 middleware.js，再谈路由。', 'info');
        codeHL([18, 20]);
        const rq = document.getElementById('hm-req');
        if (rq) rq.classList.add('cpu-flash');
        const mw = document.getElementById('hm-mw-body');
        if (mw) { mw.innerHTML = '⚙️ 运行：检查 cookies.get("token")'; mw.style.color = 'var(--yellow)'; }
        r5Status('请求先到 middleware：在到达路由前读取 token 判断权限', 'var(--yellow)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 未登录（无 token）且访问受保护的 /dashboard：中间件直接重定向到 /login，请求不再下发。', 'warn');
        codeHL([21, 22]);
        const mw = document.getElementById('hm-mw-body');
        if (mw) { mw.innerHTML = '🚫 无 token + /dashboard<br>→ NextResponse.redirect("/login")'; mw.style.color = 'var(--pink)'; }
        const mwBox = document.getElementById('hm-mw');
        if (mwBox) mwBox.style.borderColor = 'var(--pink)';
        const resp = document.getElementById('hm-resp');
        if (resp) { resp.innerHTML = '响应：302 重定向 → /login（route.js 根本没执行）'; resp.style.color = 'var(--pink)'; }
        r5Status('拦截重定向：中间件在路由前就把未登录用户挡下并改道 /login', 'var(--pink)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 若已登录，中间件 return NextResponse.next() 放行，请求才真正到达 route.js 返回数据。演示完成。', 'success');
        codeHL(24);
        const rqd = document.getElementById('hm-req-detail');
        if (rqd) rqd.innerHTML = 'GET /api/posts<br><span style="color:var(--green)">(已登录)</span>';
        const mw = document.getElementById('hm-mw-body');
        if (mw) { mw.innerHTML = '✅ 有 token → NextResponse.next() 放行'; mw.style.color = 'var(--green)'; }
        const mwBox = document.getElementById('hm-mw');
        if (mwBox) mwBox.style.borderColor = 'var(--green)';
        const rt = document.getElementById('hm-route');
        if (rt) { rt.style.borderStyle = 'solid'; rt.style.borderColor = 'var(--green)'; }
        const resp = document.getElementById('hm-resp');
        if (resp) { resp.innerHTML = '响应：200 OK + JSON（route.js 的 GET 正常返回）'; resp.style.color = 'var(--green)'; }
        r5Status('✓ 放行：middleware.next() 后到达 route.js，GET 返回 JSON。matcher 控制中间件作用范围', 'var(--green)');
        setMetrics('5');
        State.setRunning(mod, false);
    }, spd(5300));
};
