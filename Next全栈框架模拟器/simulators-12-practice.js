/**
 * 模块十二 · 其余实战要点 —— 主面板模拟器
 *
 * 对应课程章节：15（Head/_app/_document/Image）、18（Context 通知）、19（Portals/Markdown/表单）、20（部署）。
 * 核心表达手法（均为「框架运行机制」结构化动画，严禁用装饰性小球当主动画）：
 *   - Context 通知：Provider 供给 → 任意组件 useContext().show → 统一渲染 → 自动消失
 *   - Portals：组件在 React 树里是子节点，真实 DOM 却「跳跃」挂到 body 下 overlay 根
 *   - Markdown 博客：读 .md 文件 → 解析 front-matter + 正文 → react-markdown 渲染 JSX 流水线
 *   - 部署：本地代码 → git push → Vercel 构建 → CDN 分发 管线
 *
 * 约定（与 simulators-common.js / utils.js 契约一致）：
 *   - 公共助手 viz / spd / setMetrics / codeHL 已在 simulators-common.js 定义，勿重复定义
 *   - 所有延时用 Utils.State.setTimeout，且数值包 spd()
 *   - 每个函数结尾最后一个 setTimeout 调用 State.setRunning(mod, false) 释放运行锁
 *   - 配色用 CSS 变量：var(--blue/green/yellow/purple/pink/text/text-dim/text-muted/border)
 *   - 模块内私有助手统一用 pa 前缀（practice），避免与其他模块全局函数重名
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== 模块内私有视图助手（pa 前缀） ====================
// 更新底部状态条
function paStatus(text, color) {
    const el = document.getElementById('pa-status');
    if (el) { el.innerHTML = text; el.style.color = color || 'var(--text)'; }
}

// 点亮 / 熄灭某个区块
function paGlow(id, on, color) {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.boxShadow = on ? ('0 0 18px ' + (color || 'rgba(0,229,255,.35)')) : 'none';
    el.style.borderColor = on ? (color || 'var(--blue)') : 'var(--border)';
}

// 数据/载荷徽章
function paBadge(text, color) {
    return '<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(34,197,94,.14);'
        + 'border:1px solid ' + (color || 'var(--green)') + ';color:' + (color || 'var(--green)')
        + ';border-radius:14px;padding:3px 10px;font-family:var(--mono);font-size:11px">' + text + '</span>';
}

// 底部状态条 HTML
function paStatusBar(initText) {
    return '<div id="pa-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">'
        + (initText || '准备就绪…') + '</div>';
}

// ==================== M12-01 head 元数据（Pages）& 动态 & 合并 ====================
Simulators.headMetadata = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== head 元数据（Pages）& 动态 & 合并 =====', 'info');
    explain('Pages Router 用 next/head 的 <Head> 设置 title/meta，可动态拼接，多层 Head 后者合并覆盖前者。', 'info');
    setMetrics('0', '<Head> 注入', '合并覆盖');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:8px">
            <div style="display:flex;gap:10px;align-items:stretch">
                <div id="hm-page" style="flex:1.2;border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">📄 页面组件（含 &lt;Head&gt;）</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px;font-size:11px;color:var(--text-dim)">
                        <div id="hm-app" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-family:var(--mono)">_app.js &lt;Head&gt;：默认 title「Next App」</div>
                        <div id="hm-dyn" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-family:var(--mono)">页面 &lt;Head&gt;：title = {event.title}</div>
                    </div>
                </div>
                <div style="width:36px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:18px">⇒</div>
                <div id="hm-head" style="flex:1;border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(34,197,94,.14);color:var(--green);text-align:center;padding:7px;font-size:12px;font-weight:bold">🏷️ 最终 &lt;head&gt;</div>
                    <div id="hm-out" style="padding:10px;font-size:11px;color:var(--text-dim);font-family:var(--mono);min-height:80px;line-height:1.8">&lt;head&gt; 待生成…</div>
                </div>
            </div>
            ${paStatusBar('演示 Head 的注入、动态拼接与合并覆盖…')}
        </div>`);

    State.setTimeout(() => {
        explain('① 页面里从 next/head 引入 <Head>，把要设置的标签写在其中。', 'info');
        codeHL([2, 8]);
        paGlow('hm-page', true, 'rgba(0,229,255,.35)');
        if ($('hm-out')) { $('hm-out').innerHTML = '&lt;head&gt;<br>&nbsp;（解析 &lt;Head&gt; 中的标签…）<br>&lt;/head&gt;'; }
        paStatus('import Head from "next/head" → 在组件里写 <Head>', 'var(--blue)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② title/meta 可用插值动态拼接，比如把 event.title 拼进标题。', 'info');
        codeHL([10, 11]);
        if ($('hm-dyn')) $('hm-dyn').style.color = 'var(--green)';
        if ($('hm-out')) { $('hm-out').innerHTML = '&lt;head&gt;<br>&nbsp;&lt;title&gt;' + paBadge('NextConf 2024', 'var(--green)') + '&lt;/title&gt;<br>&nbsp;&lt;meta name="description" ...&gt;<br>&lt;/head&gt;'; }
        paStatus('动态：<title>{event.title}</title> 随数据变化', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ _app.js 里也可放一层 <Head> 设全站默认（如默认 title、viewport）。', 'info');
        codeHL(18);
        if ($('hm-app')) $('hm-app').style.color = 'var(--purple)';
        paStatus('多层 <Head>：_app（默认） + 页面（具体）同时存在', 'var(--purple)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 多层 Head 会「合并」：同名标签由内层（页面）覆盖外层（_app）默认值。', 'success');
        codeHL([19, 20]);
        paGlow('hm-page', false);
        paGlow('hm-head', true, 'rgba(34,197,94,.35)');
        if ($('hm-app')) $('hm-app').innerHTML = '_app.js &lt;Head&gt;：默认 title「Next App」<span style="color:var(--pink)">（被覆盖）</span>';
        if ($('hm-out')) { $('hm-out').innerHTML = '&lt;head&gt;<br>&nbsp;&lt;title&gt;' + paBadge('NextConf 2024', 'var(--green)') + '&lt;/title&gt; <span style="color:var(--green)">← 以页面为准</span><br>&nbsp;&lt;meta name="description" ...&gt;<br>&lt;/head&gt;'; }
        paStatus('合并规则：同名标签「后者（页面）覆盖前者（_app）」', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 最终输出到 HTML 的 <head>，利于这一旧体系（Pages Router）的 SEO。', 'info');
        codeHL([8, 12]);
        paStatus('最终 <head> 含动态 title + meta → 旧体系 SEO 元数据', 'var(--blue)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 要点：next/head 注入元数据、可动态拼接、多层 Head 同名后者覆盖前者。', 'success');
        paGlow('hm-head', false);
        paStatus('✓ 演示完成：Head 注入 / 动态 / 合并覆盖', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M12-02 _app.js 与 _document.js ====================
Simulators.appDocument = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== _app.js 与 _document.js =====', 'info');
    explain('_app.js 是所有页面的根组件（全局布局/状态）；_document.js 定制 html/body 等服务端文档结构。', 'info');
    setMetrics('0', '_app / _document', '根组件 / 文档壳');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:8px">
            <div id="ad2-doc" style="border:1px solid var(--purple);border-radius:10px;overflow:hidden;transition:all .3s">
                <div style="background:rgba(168,85,247,.15);color:var(--purple);text-align:center;padding:7px;font-size:12px;font-weight:bold">📄 _document.js · 服务端文档外壳（仅渲染一次）</div>
                <div style="padding:10px;font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.9">
                    &lt;Html lang="zh"&gt;<br>
                    &nbsp;&nbsp;&lt;Head /&gt;<br>
                    &nbsp;&nbsp;&lt;body&gt;<br>
                    &nbsp;&nbsp;&nbsp;&nbsp;<span id="ad2-overlay" style="color:var(--text-muted)">&lt;div id="overlays"&gt;&lt;/div&gt;</span><br>
                    &nbsp;&nbsp;&nbsp;&nbsp;<span id="ad2-main" style="color:var(--blue)">&lt;Main /&gt;</span> &lt;NextScript /&gt;<br>
                    &nbsp;&nbsp;&lt;/body&gt;<br>
                    &lt;/Html&gt;
                </div>
            </div>
            <div id="ad2-app" style="border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">⚛️ _app.js · 所有页面的根组件</div>
                <div style="padding:10px;display:flex;align-items:center;gap:8px;font-size:11px;color:var(--text-dim);flex-wrap:wrap">
                    <div id="ad2-layout" style="border:1px solid var(--border);border-radius:6px;padding:7px">&lt;Layout&gt;</div>
                    <span style="color:var(--text-muted)">包裹</span>
                    <div id="ad2-page" style="border:1px solid var(--border);border-radius:6px;padding:7px">&lt;Component {...pageProps} /&gt;</div>
                </div>
            </div>
            ${paStatusBar('演示根组件与文档外壳的分工…')}
        </div>`);

    State.setTimeout(() => {
        explain('① _app.js 接收 { Component, pageProps }：Component 是当前被访问的页面。', 'info');
        codeHL([5, 6]);
        paGlow('ad2-app', true, 'rgba(0,229,255,.35)');
        if ($('ad2-page')) { $('ad2-page').style.borderColor = 'var(--blue)'; $('ad2-page').style.color = 'var(--blue)'; }
        paStatus('每次切页，Component 换成对应页面，pageProps 是其数据', 'var(--blue)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 在 _app 里用 <Layout> 包裹 <Component>，实现所有页面共享的布局/全局状态。', 'success');
        codeHL([8, 10]);
        if ($('ad2-layout')) { $('ad2-layout').style.borderColor = 'var(--green)'; $('ad2-layout').style.color = 'var(--green)'; }
        paStatus('<Layout><Component/></Layout>：全站布局 + Provider 挂这里', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ _document.js 定制服务端输出的 html/body 结构，整站只在服务端渲染一次。', 'info');
        codeHL([16, 20]);
        paGlow('ad2-app', false);
        paGlow('ad2-doc', true, 'rgba(168,85,247,.35)');
        paStatus('_document.js：定制 <Html>/<body>，不放业务逻辑', 'var(--purple)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ <Main /> 是 _app 渲染结果的插入点；<NextScript /> 注入 Next 运行所需脚本。', 'info');
        codeHL([24, 26]);
        if ($('ad2-main')) $('ad2-main').style.color = 'var(--green)';
        paStatus('<Main /> ← _app 输出落点；<NextScript /> ← 框架脚本', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 常在 body 里加 <div id="overlays"> 作为 Portals 的挂载根（下一节用）。', 'info');
        codeHL(23);
        if ($('ad2-overlay')) { $('ad2-overlay').style.color = 'var(--yellow)'; }
        paStatus('body 内加 overlay 根 → 给 React Portals 用', 'var(--yellow)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 分工：_app = 页面根组件（全局壳/状态）；_document = 服务端 html/body 文档壳。', 'success');
        paGlow('ad2-doc', false);
        paStatus('✓ 演示完成：_app 根组件 vs _document 文档外壳', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M12-03 Next Image（Pages 体系） ====================
Simulators.pagesNextImage = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== Next Image（Pages 体系） =====', 'info');
    explain('Pages Router 同样用 next/image 优化图片，需配置 width/height，远程图片按文档配域名。', 'info');
    setMetrics('0', '<Image> 优化', 'width/height');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:8px">
            <div style="display:flex;gap:10px;align-items:stretch">
                <div id="ni-raw" style="flex:1;border:1px solid var(--pink);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(236,72,153,.14);color:var(--pink);text-align:center;padding:7px;font-size:12px;font-weight:bold">❌ 普通 &lt;img&gt;</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:6px;font-size:11px;color:var(--text-dim)">
                        <div>原图体积大（如 2.4 MB / png）</div>
                        <div>无懒加载，首屏全下载</div>
                        <div>易布局抖动（CLS）</div>
                    </div>
                </div>
                <div style="width:36px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:18px">⇒</div>
                <div id="ni-opt" style="flex:1;border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(34,197,94,.14);color:var(--green);text-align:center;padding:7px;font-size:12px;font-weight:bold">✅ next/image &lt;Image&gt;</div>
                    <div id="ni-opt-body" style="padding:10px;display:flex;flex-direction:column;gap:6px;font-size:11px;color:var(--text-dim)">等待优化…</div>
                </div>
            </div>
            <div id="ni-remote" style="border:1px dashed var(--border);border-radius:8px;padding:10px;font-size:11px;color:var(--text-muted);font-family:var(--mono)">远程图片：—</div>
            ${paStatusBar('对比普通 img 与 next/image…')}
        </div>`);

    const niAdd = (text, color) => {
        if (!$('ni-opt-body')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'background:rgba(0,0,0,.25);border-left:3px solid ' + color + ';border-radius:0 6px 6px 0;padding:6px 8px;color:' + color;
        e.innerHTML = text;
        $('ni-opt-body').appendChild(e);
    };

    State.setTimeout(() => {
        explain('① 从 next/image 引入 <Image>，用它替换普通 <img>。', 'info');
        codeHL(2);
        paGlow('ni-raw', true, 'rgba(236,72,153,.35)');
        paStatus('import Image from "next/image"', 'var(--pink)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② Pages 体系需显式给出 width/height，用于预留空间、避免布局抖动。', 'success');
        codeHL([9, 10]);
        paGlow('ni-raw', false);
        paGlow('ni-opt', true, 'rgba(34,197,94,.35)');
        niAdd('width={250} height={160} → 预留尺寸，杜绝 CLS', 'var(--green)');
        paStatus('显式 width/height：稳定布局 + 计算优化尺寸', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ <Image> 自动懒加载、按设备生成合适尺寸、转 WebP 等现代格式。', 'info');
        codeHL([6, 7]);
        niAdd('懒加载 + 响应式尺寸 + WebP → 体积大幅下降', 'var(--green)');
        paStatus('自动优化：懒加载、按需尺寸、现代格式', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 本地图片放 public 目录，src 用「/文件名」即可引用。', 'info');
        codeHL(7);
        niAdd('src={"/" + image} → public 下的本地图片', 'var(--blue)');
        paStatus('public 目录图片：src="/logo.png"', 'var(--blue)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 远程图片需在 next.config.js 的 images.domains 里声明允许的域名。', 'warn');
        codeHL([15, 19]);
        if ($('ni-remote')) { $('ni-remote').innerHTML = 'next.config.js → images: { domains: ["res.cloudinary.com"] }'; $('ni-remote').style.color = 'var(--yellow)'; $('ni-remote').style.borderColor = 'var(--yellow)'; }
        paStatus('远程图片：必须在 next.config 声明 domains 白名单', 'var(--yellow)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 要点：用 <Image> 替 <img>、给 width/height、远程图配域名 → 旧体系图片优化。', 'success');
        paGlow('ni-opt', false);
        paStatus('✓ 演示完成：Pages 体系的 next/image 用法', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M12-04 React Context 通知系统 ====================
Simulators.contextNotification = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== React Context 通知系统 =====', 'info');
    explain('用 Context 提供全局通知状态与 show/hide 方法，任意组件触发，统一渲染并自动消失。', 'info');
    setMetrics('0', 'Provider → show', '统一渲染');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:8px">
            <div id="cn-provider" style="border:2px dashed var(--purple);border-radius:12px;padding:12px;transition:all .3s">
                <div style="color:var(--purple);font-size:12px;font-weight:bold;margin-bottom:10px">🌳 NotificationContextProvider（包在 _app 顶层，供给全局）</div>
                <div style="display:flex;gap:10px;align-items:stretch;flex-wrap:wrap">
                    <div id="cn-store" style="flex:1;min-width:150px;border:1px solid var(--border);border-radius:8px;padding:9px;font-size:11px;color:var(--text-dim)">
                        <div style="color:var(--purple);font-weight:bold">store（状态）</div>
                        <div id="cn-state" style="font-family:var(--mono);margin-top:4px">notification: null</div>
                    </div>
                    <div id="cn-comp" style="flex:1;min-width:150px;border:1px solid var(--border);border-radius:8px;padding:9px;font-size:11px;color:var(--text-dim)">
                        <div style="color:var(--blue);font-weight:bold">任意组件（如 ContactForm）</div>
                        <div id="cn-call" style="font-family:var(--mono);margin-top:4px">useContext(...).showNotification()</div>
                    </div>
                    <div id="cn-render" style="flex:1;min-width:150px;border:1px solid var(--border);border-radius:8px;padding:9px;font-size:11px;color:var(--text-dim)">
                        <div style="color:var(--green);font-weight:bold">统一渲染处（Layout）</div>
                        <div id="cn-toast" style="margin-top:4px;min-height:20px">（无通知）</div>
                    </div>
                </div>
            </div>
            ${paStatusBar('演示通知的供给→触发→渲染→消失闭环…')}
        </div>`);

    State.setTimeout(() => {
        explain('① createContext 定义通知上下文的默认形状：notification + show/hide 方法。', 'info');
        codeHL([3, 8]);
        paGlow('cn-provider', true, 'rgba(168,85,247,.35)');
        paStatus('createContext({ notification, showNotification, hideNotification })', 'var(--purple)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② Provider 用 useState 持有通知状态，并把 context 供给给所有后代组件。', 'info');
        codeHL([11, 37]);
        if ($('cn-store')) { $('cn-store').style.borderColor = 'var(--purple)'; }
        paStatus('Provider value={context} → 整棵子树都能消费', 'var(--purple)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 任意深处的组件用 useContext 拿到 showNotification，提交时触发通知。', 'success');
        codeHL([23, 25]);
        paGlow('cn-provider', false);
        paGlow('cn-comp', true, 'rgba(0,229,255,.35)');
        if ($('cn-call')) { $('cn-call').innerHTML = 'showNotification(' + paBadge('{title:"成功",status:"success"}', 'var(--blue)') + ')'; }
        if ($('cn-state')) { $('cn-state').innerHTML = 'notification: { 成功, success }'; $('cn-state').style.color = 'var(--green)'; }
        paStatus('组件调用 showNotification → 更新 Provider 的 state', 'var(--blue)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ state 一变，统一渲染处（如 Layout 里）就显示这条通知，无需各组件自己画。', 'success');
        codeHL([32, 36]);
        paGlow('cn-comp', false);
        paGlow('cn-render', true, 'rgba(34,197,94,.35)');
        if ($('cn-toast')) { $('cn-toast').innerHTML = '<div style="background:rgba(34,197,94,.18);border:1px solid var(--green);color:var(--green);border-radius:6px;padding:6px 8px">✅ 成功：消息已发送！</div>'; }
        paStatus('统一渲染：一处消费 notification → 显示 Toast', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ useEffect 监听通知：非 pending 状态 3 秒后自动 setActiveNotification(null) 消失。', 'info');
        codeHL([14, 19]);
        if ($('cn-state')) { $('cn-state').innerHTML = 'notification: null（3 秒后自动清空）'; $('cn-state').style.color = 'var(--text-muted)'; }
        if ($('cn-toast')) { $('cn-toast').innerHTML = '<span style="color:var(--text-muted)">（通知已自动消失）</span>'; }
        paStatus('useEffect + setTimeout：成功/错误通知 3 秒自动隐藏', 'var(--blue)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 闭环：Provider 供给 → 任意组件 show → 统一渲染 → 定时自动消失。', 'success');
        paGlow('cn-render', false);
        paStatus('✓ 演示完成：Context 全局通知系统', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M12-05 React Portals ====================
Simulators.reactPortals = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== React Portals =====', 'info');
    explain('createPortal 把组件渲染到 DOM 树的其他节点（如 body 下 overlay 根），脱离父级层叠上下文。', 'info');
    setMetrics('0', 'createPortal', 'DOM 跳跃');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:8px">
            <div style="display:flex;gap:10px;align-items:stretch">
                <div id="rp-tree" style="flex:1;border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">⚛️ React 组件树（逻辑父子）</div>
                    <div style="padding:10px;font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:2">
                        &lt;Layout&gt;<br>
                        &nbsp;&nbsp;&lt;main style="overflow:hidden;z-index:1"&gt;<br>
                        &nbsp;&nbsp;&nbsp;&nbsp;&lt;ContactForm&gt;<br>
                        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span id="rp-comp" style="color:var(--text-muted)">&lt;Notification /&gt;</span><br>
                        &nbsp;&nbsp;&nbsp;&nbsp;&lt;/ContactForm&gt;<br>
                        &nbsp;&nbsp;&lt;/main&gt;<br>
                        &lt;/Layout&gt;
                    </div>
                </div>
                <div id="rp-jump" style="width:60px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--text-muted);font-size:11px;gap:4px">
                    <div style="font-size:22px">↷</div>
                    <div id="rp-jump-lbl">portal</div>
                </div>
                <div id="rp-dom" style="flex:1;border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(34,197,94,.14);color:var(--green);text-align:center;padding:7px;font-size:12px;font-weight:bold">🌐 真实 DOM（body 下）</div>
                    <div style="padding:10px;font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:2">
                        &lt;body&gt;<br>
                        &nbsp;&nbsp;<span id="rp-overlay" style="color:var(--text-muted)">&lt;div id="notifications"&gt;&lt;/div&gt;</span><br>
                        &nbsp;&nbsp;&lt;div id="__next"&gt;…页面…&lt;/div&gt;<br>
                        &lt;/body&gt;
                    </div>
                </div>
            </div>
            ${paStatusBar('演示组件在 React 树与真实 DOM 中的位置差异…')}
        </div>`);

    State.setTimeout(() => {
        explain('① Notification 在 React 树里是 ContactForm 的子组件，照常拿 props / context。', 'info');
        codeHL([4, 10]);
        paGlow('rp-tree', true, 'rgba(0,229,255,.35)');
        if ($('rp-comp')) { $('rp-comp').style.color = 'var(--blue)'; }
        paStatus('逻辑上：<Notification> 是子组件（能用父级 props/context）', 'var(--blue)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 但若按常规渲染，它会卡在父级 main 的 overflow/z-index 层叠上下文里。', 'warn');
        codeHL([6, 9]);
        paStatus('问题：父级 overflow:hidden / z-index 会困住浮层', 'var(--yellow)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 用 ReactDOM.createPortal(jsx, 目标节点) 指定真实 DOM 的挂载目标。', 'success');
        codeHL([13, 16]);
        if ($('rp-jump')) $('rp-jump').style.color = 'var(--green)';
        if ($('rp-jump-lbl')) $('rp-jump-lbl').textContent = 'createPortal';
        paStatus('createPortal(content, document.getElementById("notifications"))', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 真实 DOM 里，节点「跳跃」挂到 body 下的 #notifications，脱离父级层叠限制。', 'success');
        codeHL(15);
        paGlow('rp-tree', false);
        paGlow('rp-dom', true, 'rgba(34,197,94,.35)');
        if ($('rp-comp')) { $('rp-comp').innerHTML = '&lt;Notification /&gt; <span style="color:var(--pink)">（DOM 已移走）</span>'; $('rp-comp').style.color = 'var(--pink)'; }
        if ($('rp-overlay')) { $('rp-overlay').innerHTML = '&lt;div id="notifications"&gt;<span style="color:var(--green)">✅ Notification</span>&lt;/div&gt;'; $('rp-overlay').style.color = 'var(--green)'; }
        paStatus('DOM 跳跃：渲染到 body 下 overlay 根，不受父级裁剪', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 目标节点 #notifications 通常写在 _document.js 的 <body> 里，提前备好。', 'info');
        codeHL([14, 15]);
        paStatus('挂载根 #notifications 来自 _document.js 的 <body>', 'var(--blue)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ Portals：逻辑上仍是子组件（可用 props/context），真实 DOM 却挂到 body 下浮层根。', 'success');
        paGlow('rp-dom', false);
        paStatus('✓ 演示完成：createPortal 的 DOM 跳跃机制', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M12-06 Markdown 数据源博客 ====================
Simulators.markdownBlog = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== Markdown 数据源博客 =====', 'info');
    explain('读取本地 .md 文件，解析 front-matter 与正文，用 react-markdown 渲染为 JSX。', 'info');
    setMetrics('0', '.md → JSX', '流水线');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:8px">
            <div style="display:flex;align-items:stretch;gap:6px;flex-wrap:wrap">
                <div id="mb-file" style="flex:1;min-width:150px;border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(168,85,247,.15);color:var(--purple);text-align:center;padding:6px;font-size:11px;font-weight:bold">① 本地 posts/my-post.md</div>
                    <div style="padding:8px;font-family:var(--mono);font-size:10px;color:var(--text-dim);line-height:1.7">
                        ---<br>title: 你好<br>image: a.png<br>---<br># 标题<br>正文 **加粗**
                    </div>
                </div>
                <div style="display:flex;align-items:center;color:var(--text-muted)">→</div>
                <div id="mb-parse" style="flex:1;min-width:150px;border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(234,179,8,.14);color:var(--yellow);text-align:center;padding:6px;font-size:11px;font-weight:bold">② gray-matter 解析</div>
                    <div id="mb-parse-body" style="padding:8px;font-size:10px;color:var(--text-dim);line-height:1.7;min-height:60px">待解析…</div>
                </div>
                <div style="display:flex;align-items:center;color:var(--text-muted)">→</div>
                <div id="mb-render" style="flex:1;min-width:150px;border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(34,197,94,.14);color:var(--green);text-align:center;padding:6px;font-size:11px;font-weight:bold">③ react-markdown → JSX</div>
                    <div id="mb-render-body" style="padding:8px;font-size:11px;color:var(--text-dim);min-height:60px">待渲染…</div>
                </div>
            </div>
            ${paStatusBar('演示 Markdown 内容博客的处理流水线…')}
        </div>`);

    State.setTimeout(() => {
        explain('① 在服务端用 fs.readFileSync 读取 posts 目录下的 .md 文件内容。', 'info');
        codeHL([2, 11]);
        paGlow('mb-file', true, 'rgba(168,85,247,.35)');
        paStatus('fs.readFileSync(posts/xxx.md) → 拿到原始文本（仅服务端）', 'var(--purple)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 用 gray-matter 把文件拆成两部分：元数据 data 与正文 content。', 'success');
        codeHL(14);
        paGlow('mb-file', false);
        paGlow('mb-parse', true, 'rgba(234,179,8,.35)');
        if ($('mb-parse-body')) { $('mb-parse-body').innerHTML = 'data: ' + paBadge('{ title, image }', 'var(--yellow)') + '<br>content: "# 标题 正文 **加粗**"'; }
        paStatus('matter(fileContent) → { data, content }', 'var(--yellow)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ front-matter（data）提供 title/image 等元信息，正文（content）是 Markdown 字符串。', 'info');
        codeHL(16);
        if ($('mb-parse-body')) $('mb-parse-body').innerHTML += '<div style="margin-top:4px;color:var(--green)">→ { slug, ...data, content }</div>';
        paStatus('返回 { slug, title, image, content } 供页面使用', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 页面里用 react-markdown 把正文 content 渲染成真正的 JSX 元素。', 'success');
        codeHL([19, 26]);
        paGlow('mb-parse', false);
        paGlow('mb-render', true, 'rgba(34,197,94,.35)');
        if ($('mb-render-body')) { $('mb-render-body').innerHTML = '<div style="font-weight:bold;font-size:13px;color:var(--text)">标题</div><div>正文 <b style="color:var(--green)">加粗</b></div>'; }
        paStatus('<ReactMarkdown>{post.content}</ReactMarkdown> → JSX', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 可定制渲染器支持图片与代码高亮，整套常配合 getStaticProps 预渲染成静态页。', 'info');
        codeHL([23, 27]);
        paStatus('react-markdown 可定制 img/code → 配 SSG 生成静态博客', 'var(--blue)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 流水线：读 .md → gray-matter 解析 front-matter+正文 → react-markdown 渲染 JSX。', 'success');
        paGlow('mb-render', false);
        paStatus('✓ 演示完成：文件型 Markdown 博客数据流水线', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M12-07 联系表单 + API + MongoDB + 通知 ====================
Simulators.contactForm = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 联系表单 + API + MongoDB + 通知 =====', 'info');
    explain('前端表单提交到 contact API，写入 MongoDB，并用通知 Context 反馈发送状态。', 'info');
    setMetrics('0', '全栈闭环', 'form→API→DB→通知');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="display:flex;align-items:stretch;gap:6px;flex-wrap:wrap">
                <div id="cf-form" style="flex:1;min-width:120px;border:1px solid var(--border);border-radius:10px;padding:9px;font-size:11px;color:var(--text-dim);transition:all .3s">
                    <div style="color:var(--blue);font-weight:bold">📝 ContactForm</div>
                    <div style="margin-top:4px">submit → fetch("/api/contact")</div>
                </div>
                <div style="display:flex;align-items:center;color:var(--text-muted)">→</div>
                <div id="cf-api" style="flex:1;min-width:120px;border:1px solid var(--border);border-radius:10px;padding:9px;font-size:11px;color:var(--text-dim);transition:all .3s">
                    <div style="color:var(--green);font-weight:bold">🗄️ /api/contact</div>
                    <div style="margin-top:4px">insertOne(req.body)</div>
                </div>
                <div style="display:flex;align-items:center;color:var(--text-muted)">→</div>
                <div id="cf-db" style="flex:1;min-width:120px;border:1px solid var(--border);border-radius:10px;padding:9px;font-size:11px;color:var(--text-dim);transition:all .3s">
                    <div style="color:var(--purple);font-weight:bold">🍃 MongoDB</div>
                    <div id="cf-db-state" style="margin-top:4px">messages：—</div>
                </div>
            </div>
            <div id="cf-notify" style="border:1px dashed var(--border);border-radius:8px;padding:10px;font-size:12px;color:var(--text-muted);text-align:center;transition:all .3s">🔔 通知：待发送</div>
            ${paStatusBar('演示一次表单提交的全栈闭环…')}
        </div>`);

    State.setTimeout(() => {
        explain('① 用户提交表单，先用通知 Context 弹一条「发送中（pending）」反馈。', 'info');
        codeHL([9, 10]);
        paGlow('cf-form', true, 'rgba(0,229,255,.35)');
        if ($('cf-notify')) { $('cf-notify').innerHTML = '🔔 <span style="color:var(--blue)">发送中…（pending，不自动消失）</span>'; $('cf-notify').style.borderColor = 'var(--blue)'; }
        paStatus('showNotification({ status:"pending" }) → 立即反馈用户', 'var(--blue)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 前端 fetch 把 { email, name, message } POST 到 /api/contact 端点。', 'info');
        codeHL([12, 16]);
        paGlow('cf-form', false);
        paGlow('cf-api', true, 'rgba(34,197,94,.35)');
        paStatus('fetch("/api/contact", { method:"POST", body })', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 服务端 API 连接 MongoDB，用 insertOne 把这条留言写入 messages 集合。', 'success');
        codeHL([30, 33]);
        paGlow('cf-api', false);
        paGlow('cf-db', true, 'rgba(168,85,247,.35)');
        if ($('cf-db-state')) { $('cf-db-state').innerHTML = 'messages：+1 ' + paBadge('{ email,name,message }'); $('cf-db-state').style.color = 'var(--green)'; }
        paStatus('insertOne(req.body) → 留言入库 → 返回 201', 'var(--purple)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 前端拿到成功响应，用通知 Context 切换为「成功（success）」反馈。', 'success');
        codeHL([17, 18]);
        paGlow('cf-db', false);
        if ($('cf-notify')) { $('cf-notify').innerHTML = '🔔 <span style="color:var(--green)">✅ 成功：消息已发送！</span>'; $('cf-notify').style.borderColor = 'var(--green)'; }
        paStatus('response.ok → showNotification({ status:"success" })', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 若 fetch 抛错或返回非 2xx，进入 catch，用「错误（error）」通知告知用户。', 'warn');
        codeHL([19, 20]);
        if ($('cf-notify')) { $('cf-notify').innerHTML = '🔔 <span style="color:var(--pink)">❌ 错误：发送失败（catch 分支）</span>'; $('cf-notify').style.borderColor = 'var(--pink)'; }
        paStatus('catch → showNotification({ status:"error" })', 'var(--yellow)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 全栈闭环：表单 → API → MongoDB 写入 → 通知反馈 pending/success/error。', 'success');
        paStatus('✓ 演示完成：联系表单的前后端 + 数据库 + 通知闭环', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M12-08 部署：构建优化 & 环境变量 ====================
Simulators.deployOptimize = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 部署：构建优化 & 环境变量 =====', 'info');
    explain('部署前检查优化代码，用 next.config 与环境变量分环境配置，跑 production build 减小体积。', 'info');
    setMetrics('0', '上线前优化', 'env / build');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:8px">
            <div id="do-env" style="border:1px solid var(--purple);border-radius:10px;overflow:hidden;transition:all .3s">
                <div style="background:rgba(168,85,247,.15);color:var(--purple);text-align:center;padding:7px;font-size:12px;font-weight:bold">⚙️ next.config.js · 分环境的环境变量</div>
                <div style="padding:10px;display:flex;gap:10px;flex-wrap:wrap">
                    <div id="do-dev" style="flex:1;min-width:140px;border:1px solid var(--border);border-radius:8px;padding:9px;font-size:11px;color:var(--text-dim)">
                        <div style="color:var(--blue);font-weight:bold">开发阶段</div>
                        <div style="font-family:var(--mono);margin-top:4px">mongodb_uri → dev 库</div>
                    </div>
                    <div id="do-prod" style="flex:1;min-width:140px;border:1px solid var(--border);border-radius:8px;padding:9px;font-size:11px;color:var(--text-dim)">
                        <div style="color:var(--green);font-weight:bold">生产阶段</div>
                        <div style="font-family:var(--mono);margin-top:4px">mongodb_uri → prod 库</div>
                    </div>
                </div>
            </div>
            <div id="do-build" style="border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                <div style="background:rgba(34,197,94,.14);color:var(--green);text-align:center;padding:7px;font-size:12px;font-weight:bold">📦 next build · 生产构建</div>
                <div id="do-build-body" style="padding:10px;display:flex;flex-direction:column;gap:6px;font-size:11px;color:var(--text-dim)">待开始…</div>
            </div>
            ${paStatusBar('演示上线前的优化与分环境配置…')}
        </div>`);

    const doAdd = (text, color) => {
        if (!$('do-build-body')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'background:rgba(0,0,0,.25);border-left:3px solid ' + color + ';border-radius:0 6px 6px 0;padding:6px 8px;color:' + color;
        e.innerHTML = text;
        $('do-build-body').appendChild(e);
    };

    State.setTimeout(() => {
        explain('① next.config.js 导出一个接收 phase 的函数，按阶段返回不同配置。', 'info');
        codeHL([2, 4]);
        paGlow('do-env', true, 'rgba(168,85,247,.35)');
        paStatus('module.exports = (phase) => { ... }（按阶段分流）', 'var(--purple)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 开发阶段（PHASE_DEVELOPMENT_SERVER）用开发库的连接串等变量。', 'info');
        codeHL([6, 11]);
        if ($('do-dev')) { $('do-dev').style.borderColor = 'var(--blue)'; }
        paStatus('开发阶段：env.mongodb_uri → 指向 dev 数据库', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 其他（生产）阶段返回生产库等正式变量，做到环境隔离。', 'success');
        codeHL([13, 18]);
        if ($('do-prod')) { $('do-prod').style.borderColor = 'var(--green)'; }
        paStatus('生产阶段：env.mongodb_uri → 指向 prod 数据库', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 上线前清理：移除多余 console.log 与 dev 依赖，密钥统一走环境变量。', 'warn');
        codeHL([21, 23]);
        paGlow('do-env', false);
        paGlow('do-build', true, 'rgba(34,197,94,.35)');
        doAdd('🧹 清理 console.log / 仅开发用的依赖', 'var(--yellow)');
        doAdd('🔑 密钥改用环境变量，不写死在代码里', 'var(--yellow)');
        paStatus('检查清单：清理调试代码 + 环境变量管理密钥', 'var(--yellow)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 跑 next build 生成优化过的生产版本，再用 next start 本地预览确认。', 'success');
        codeHL([23, 24]);
        doAdd('📦 next build → 体积更小、已优化的产物', 'var(--green)');
        doAdd('👀 next start → 本地预览生产版本', 'var(--green)');
        paStatus('next build（优化产物）→ next start（预览）', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 上线前：分环境变量 + 清理调试代码 + 生产构建 + 本地预览确认。', 'success');
        paGlow('do-build', false);
        paStatus('✓ 演示完成：构建优化与环境变量配置', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M12-09 部署到 Vercel & export & 密钥安全 ====================
Simulators.deployVercel = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 部署到 Vercel & export & 密钥安全 =====', 'info');
    explain('推 Git 由 Vercel 自动构建部署；纯静态可用 export 导出；密钥经环境变量管理，勿提交仓库。', 'info');
    setMetrics('0', 'git→Vercel→CDN', '密钥安全');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:8px">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap">
                <div id="dv-1" style="flex:1;min-width:110px;border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;font-size:11px;color:var(--text-dim);transition:all .3s">💻 本地代码<br><span style="font-size:10px;color:var(--text-muted)">commit</span></div>
                <div style="color:var(--text-muted)">→</div>
                <div id="dv-2" style="flex:1;min-width:110px;border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;font-size:11px;color:var(--text-dim);transition:all .3s">🐙 git push<br><span style="font-size:10px;color:var(--text-muted)">GitHub</span></div>
                <div style="color:var(--text-muted)">→</div>
                <div id="dv-3" style="flex:1;min-width:110px;border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;font-size:11px;color:var(--text-dim);transition:all .3s">▲ Vercel 构建<br><span style="font-size:10px;color:var(--text-muted)">CI/CD</span></div>
                <div style="color:var(--text-muted)">→</div>
                <div id="dv-4" style="flex:1;min-width:110px;border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;font-size:11px;color:var(--text-dim);transition:all .3s">🌍 CDN 分发<br><span style="font-size:10px;color:var(--text-muted)">全球边缘</span></div>
            </div>
            <div id="dv-secret" style="border:1px dashed var(--border);border-radius:8px;padding:10px;font-size:11px;color:var(--text-muted);font-family:var(--mono)">🔑 密钥：—</div>
            <div id="dv-export" style="border:1px dashed var(--border);border-radius:8px;padding:10px;font-size:11px;color:var(--text-muted);font-family:var(--mono)">🧊 export：—</div>
            ${paStatusBar('演示「推 Git → Vercel 自动部署」管线…')}
        </div>`);

    const dvLight = (id, color) => {
        const el = $(id);
        if (el) { el.style.borderColor = color; el.style.color = color; el.style.background = 'rgba(255,255,255,.04)'; }
    };

    State.setTimeout(() => {
        explain('① 本地把改动 commit，再 git push 到 GitHub / GitLab 仓库。', 'info');
        codeHL([2, 5]);
        dvLight('dv-1', 'var(--blue)');
        dvLight('dv-2', 'var(--blue)');
        paStatus('git add → commit → push（代码进仓库）', 'var(--blue)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 在 Vercel 导入该仓库后，每次 push 都会自动触发一次构建（CI/CD）。', 'success');
        codeHL([6, 7]);
        dvLight('dv-3', 'var(--purple)');
        paStatus('Vercel 监听仓库：push → 自动 next build', 'var(--purple)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 构建产物自动分发到全球 CDN 边缘节点，访客就近访问、速度快。', 'success');
        dvLight('dv-4', 'var(--green)');
        paStatus('构建完成 → 分发到全球 CDN → 上线', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 密钥在 Vercel 的 Environment Variables 里配置，绝不把真实密钥提交进 git。', 'warn');
        codeHL([8, 9]);
        if ($('dv-secret')) { $('dv-secret').innerHTML = '🔑 服务端读 process.env（私密）；浏览器变量须 NEXT_PUBLIC_ 前缀；.env.local 加入 .gitignore'; $('dv-secret').style.color = 'var(--yellow)'; $('dv-secret').style.borderColor = 'var(--yellow)'; }
        paStatus('密钥安全：环境变量管理 + 不提交仓库 + NEXT_PUBLIC_ 前缀', 'var(--yellow)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 若是无 SSR/API 的纯静态站点，可用 next export 导出 out/ 目录静态文件。', 'info');
        codeHL([12, 17]);
        if ($('dv-export')) { $('dv-export').innerHTML = '🧊 next export → out/（纯静态 HTML，无服务端能力）'; $('dv-export').style.color = 'var(--blue)'; $('dv-export').style.borderColor = 'var(--blue)'; }
        paStatus('纯静态：next export → out/（不含 SSR / API 路由）', 'var(--blue)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 管线：本地 → git push → Vercel 构建 → CDN 分发；密钥走环境变量、绝不入库。', 'success');
        paStatus('✓ 演示完成：Vercel 自动部署 + export + 密钥安全', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};
