/**
 * 模块十三 · 全栈实战体验（从零到上线）—— 主面板模拟器
 *
 * 教学目标：让学习者感受「我运用所学，从零到上线开发一个完整全栈应用」的完整体验。
 *           10 个知识点是一条贯穿的开发流水线：
 *           规划 → 初始化 → 路由 → 组件 → 数据库 → 读 → 写 → 认证 → 打磨 → 部署。
 *
 * 核心表达手法：每个函数顶部都画一条「全栈开发进度条（10 步）」，高亮当前是第几步，
 *               强化「一条流水线走到底」的体验；每个知识点再用与其语义贴合的
 *               「管线 / 流程 / 时序 / 清单」动画展开（而不是装饰性小球）。
 *
 * 约定（与 simulators-common.js / utils.js 契约一致）：
 *   - 公共助手 viz / spd / setMetrics / codeHL 已在 simulators-common.js 定义，勿重复定义
 *   - 所有延时用 Utils.State.setTimeout，且数值包 spd()
 *   - 每个函数结尾最后一个 setTimeout 调用 State.setRunning(mod, false) 释放运行锁
 *   - 配色用 CSS 变量：var(--blue/green/yellow/purple/pink/text/text-dim/text-muted/border)
 *   - codeHL 行号与 codes/code-13-fullstack.js 中对应知识点代码的物理行号一一对应
 *   - 模块私有助手统一用 fs 前缀，避免与其他模块的全局函数重名
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== 模块私有助手（fs 前缀，避免与其他模块冲突） ====================

// 10 步流水线名称（与教学目标一致）
var FS_STEPS = ['规划', '初始化', '路由', '组件', '数据库', '读取', '写入', '认证', '打磨', '部署'];

// 顶部「全栈开发进度条 10 步」：done(已完成) / cur(当前高亮) / todo(待办)
function fsProgress(active) {
    var pills = FS_STEPS.map(function (name, i) {
        var n = i + 1;
        var done = n < active;
        var cur = n === active;
        var bg = cur ? 'var(--green)' : (done ? 'rgba(34,197,94,.18)' : 'rgba(0,0,0,.3)');
        var fg = cur ? '#04110a' : (done ? 'var(--green)' : 'var(--text-muted)');
        var bd = cur ? 'var(--green)' : (done ? 'var(--green)' : 'var(--border)');
        var weight = cur ? 'bold' : 'normal';
        return '<div style="flex:1;min-width:0;text-align:center;background:' + bg + ';color:' + fg
            + ';border:1px solid ' + bd + ';border-radius:6px;padding:5px 2px;font-size:10px;font-weight:' + weight
            + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + n + '·' + name + '</div>';
    }).join('');
    return '<div style="display:flex;gap:3px;align-items:stretch">' + pills + '</div>';
}

// 统一外壳：顶部进度条 + 自定义主体 + 底部状态条
function fsFrame(active, bodyHtml) {
    return `
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            ${fsProgress(active)}
            ${bodyHtml}
            <div id="fs-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`;
}

// 更新底部状态条
function fsStatus(text, color) {
    var el = document.getElementById('fs-status');
    if (el) { el.innerHTML = text; el.style.color = color || 'var(--text)'; }
}

// 点亮 / 熄灭某个区块的发光描边
function fsGlow(id, on, color) {
    var el = document.getElementById(id);
    if (!el) return;
    el.style.boxShadow = on ? ('0 0 16px ' + (color || 'rgba(34,197,94,.35)')) : 'none';
}

// 生成一枚徽章 HTML（表达产物 / 数据流动）
function fsBadge(text, color) {
    color = color || 'var(--green)';
    return '<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(34,197,94,.14);'
        + 'border:1px solid ' + color + ';color:' + color
        + ';border-radius:14px;padding:2px 9px;font-family:var(--mono);font-size:11px">' + text + '</span>';
}

// ==================== M13-01 ① 需求规划与技术选型 ====================
Simulators.fsPlan = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ① 需求规划与技术选型 =====', 'info');
    explain('动手写代码前先想清全局：要做什么应用、有哪些页面、数据长什么样、用什么技术。', 'info');
    setMetrics('0', '规划', '第 1/10 步');

    const card = (id, t) => `<div id="${id}" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:10px;transition:all .3s">
        <div style="font-size:12px;color:var(--text);font-weight:bold;margin-bottom:4px">${t}</div>
        <div id="${id}-s" style="font-size:11px;color:var(--text-muted)">待规划…</div></div>`;

    viz(fsFrame(1, `
        <div style="display:flex;gap:8px">
            ${card('fp-c1', '① 需求')}
            ${card('fp-c2', '② 页面草图')}
            ${card('fp-c3', '③ 数据模型')}
            ${card('fp-c4', '④ 技术选型')}
        </div>
        <div id="fp-detail" style="background:rgba(0,0,0,.25);border:1px dashed var(--border);border-radius:8px;padding:12px;min-height:120px;font-size:12px;color:var(--text-dim);font-family:var(--mono);white-space:pre-wrap">点击运行，沿规划流水线逐项推进…</div>`));

    const lightCard = (id, status) => {
        if ($(id)) { $(id).style.borderColor = 'var(--green)'; $(id).style.background = 'rgba(34,197,94,.08)'; }
        if ($(id + '-s')) { $(id + '-s').innerHTML = status; $(id + '-s').style.color = 'var(--green)'; }
    };
    const detail = (text, color) => { if ($('fp-detail')) { $('fp-detail').textContent = text; $('fp-detail').style.color = color || 'var(--text-dim)'; } };

    State.setTimeout(() => {
        explain('① 先用一句话写清「做什么」：访客浏览菜谱，登录后可发布自己的菜谱。', 'info');
        codeHL([1, 2]);
        lightCard('fp-c1', '✓ 美食分享 App');
        detail('需求：一句话说清产品\n  · 访客：浏览精选 / 全部菜谱、看详情\n  · 登录用户：发布自己的菜谱', 'var(--green)');
        fsStatus('规划第 1 步：明确产品要解决什么问题', 'var(--green)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 画页面草图，它直接决定路由结构：首页 / 列表 / 详情 / 发布。', 'info');
        codeHL([5, 6, 7, 8]);
        lightCard('fp-c2', '✓ 4 个页面');
        detail('页面草图（→ 路由结构）：\n  /              首页（精选）\n  /meals         全部菜谱\n  /meals/[slug]  详情（动态）\n  /meals/share   发布（需登录）', 'var(--green)');
        fsStatus('规划第 2 步：页面草图 → 之后的路由骨架', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 设计数据模型，它决定数据库的表 / 集合结构。', 'info');
        codeHL([11, 12]);
        lightCard('fp-c3', '✓ meals / users');
        detail('数据模型（→ 数据库表）：\n  meals(id, slug, title, image,\n        summary, instructions, creator)\n  users(id, email, password)', 'var(--green)');
        fsStatus('规划第 3 步：数据模型 → 之后的建表结构', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 做技术选型决策：路由用 App Router，渲染按页面特性选 SSG/SSR。', 'info');
        codeHL([15, 16, 17]);
        lightCard('fp-c4', '✓ App Router + SQLite');
        detail('技术选型决策树：\n  路由   → App Router（Server Components 默认）\n  渲染   → 列表/详情 SSG，个性化页 SSR\n  数据库 → SQLite 起步（零配置）', 'var(--green)');
        fsStatus('规划第 4 步：选型——路由 / 渲染 / 数据库', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 继续定下「怎么写数据」和「怎么上线」：Server Actions + Vercel。', 'info');
        codeHL([18, 19]);
        detail('技术选型决策树（续）：\n  写数据 → Server Actions（表单直连服务端）\n  部署   → 推 Git → Vercel 自动构建上线', 'var(--green)');
        fsStatus('规划第 5 步：选型——写数据方式 / 部署方式', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 规划落定为一份 projectPlan，后面 9 步都照这张蓝图建造。', 'success');
        codeHL([20]);
        detail('蓝图就绪：\n  projectPlan = { name: "NextFoods",\n                  router: "app", db: "sqlite" }\n\n→ 进入第 2 步：初始化项目', 'var(--green)');
        fsStatus('✓ 第 1/10 步完成：需求与技术蓝图确定，可以动手了', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M13-02 ② 初始化项目与目录结构 ====================
Simulators.fsInit = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ② 初始化项目与目录结构 =====', 'info');
    explain('用 create-next-app 一条命令起项目，再规划可生长的 app/ components/ lib/ 目录。', 'info');
    setMetrics('0', '初始化', '第 2/10 步');

    viz(fsFrame(2, `
        <div style="display:flex;gap:8px;align-items:stretch">
            <div id="fi-termbox" style="flex:1;border:1px solid var(--purple);border-radius:8px;overflow:hidden;transition:all .3s">
                <div style="background:rgba(168,85,247,.15);color:var(--purple);text-align:center;padding:6px;font-size:12px;font-weight:bold">⌨️ 终端</div>
                <div id="fi-term" style="padding:10px;font-size:11px;font-family:var(--mono);color:var(--text-dim);min-height:170px;white-space:pre-wrap">$ _</div>
            </div>
            <div style="width:40px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:18px">⇒</div>
            <div id="fi-treebox" style="flex:1;border:1px solid var(--blue);border-radius:8px;overflow:hidden;transition:all .3s">
                <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:6px;font-size:12px;font-weight:bold">📂 项目目录（逐节点生成）</div>
                <div id="fi-tree" style="padding:10px;font-size:11px;font-family:var(--mono);color:var(--text-dim);min-height:170px"></div>
            </div>
        </div>`));

    const term = (text, color) => { if ($('fi-term')) { $('fi-term').textContent = text; $('fi-term').style.color = color || 'var(--text-dim)'; } };
    const addNode = (text, color) => {
        if (!$('fi-tree')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'padding:2px 0;color:' + (color || 'var(--text)');
        e.innerHTML = text;
        $('fi-tree').appendChild(e);
    };

    State.setTimeout(() => {
        explain('① 一条命令 npx create-next-app 起项目，交互式选好 App Router / ESLint。', 'info');
        codeHL([1, 2]);
        fsGlow('fi-termbox', true, 'rgba(168,85,247,.35)');
        term('$ npx create-next-app@latest nextfoods\n✔ App Router? … Yes\n✔ ESLint? … Yes\n创建项目中…', 'var(--purple)');
        fsStatus('初始化第 1 步：脚手架一键生成标准项目', 'var(--purple)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 进入项目并启动开发服务器，浏览器打开 localhost:3000 即可热更新。', 'info');
        codeHL([4, 5, 6]);
        term('$ cd nextfoods\n$ npm run dev\n▲ Next.js — ready on http://localhost:3000', 'var(--green)');
        fsStatus('初始化第 2 步：npm run dev 启动热更新开发环境', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 规划 app/ 目录：App Router 下每个文件夹即一段路由，含保留文件名。', 'info');
        codeHL([10, 11, 12, 13, 14]);
        fsGlow('fi-termbox', false);
        fsGlow('fi-treebox', true, 'rgba(0,229,255,.35)');
        addNode('nextfoods/', 'var(--blue)');
        addNode('├─ <b>app/</b> <span style="color:var(--text-muted)">— 路由根（保留文件名约定）</span>', 'var(--green)');
        addNode('│  ├─ layout.js <span style="color:var(--text-muted)">根布局</span>', 'var(--text-dim)');
        addNode('│  ├─ page.js <span style="color:var(--text-muted)">首页 /</span>', 'var(--text-dim)');
        addNode('│  └─ globals.css <span style="color:var(--text-muted)">全局样式</span>', 'var(--text-dim)');
        fsStatus('初始化第 3 步：app/ 是路由与页面的家', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 再建 components/ 放可复用 UI，lib/ 放数据访问与工具函数。', 'info');
        codeHL([15, 16]);
        addNode('├─ <b>components/</b> <span style="color:var(--text-muted)">可复用 UI 组件</span>', 'var(--green)');
        addNode('├─ <b>lib/</b> <span style="color:var(--text-muted)">数据访问 / 工具函数</span>', 'var(--green)');
        addNode('├─ public/ <span style="color:var(--text-muted)">静态资源</span>', 'var(--text-dim)');
        fsStatus('初始化第 4 步：components/ 与 lib/ 让项目可生长', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 最后是配置文件 next.config.mjs，整套骨架成型，可以往里长功能了。', 'info');
        codeHL([17]);
        addNode('└─ next.config.mjs <span style="color:var(--text-muted)">Next 配置</span>', 'var(--text-dim)');
        fsStatus('初始化第 5 步：骨架成型，配好全局布局与样式', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 一条命令 + 三个核心目录，搭好「可生长的骨架」，进入第 3 步搭路由。', 'success');
        codeHL([9]);
        fsGlow('fi-treebox', false);
        fsStatus('✓ 第 2/10 步完成：项目初始化、目录结构就位', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M13-03 ③ 搭建页面与路由骨架 ====================
Simulators.fsRouting = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ③ 搭建页面与路由骨架 =====', 'info');
    explain('用文件路由建出首页/列表/详情，用 layout 共享导航，用 Link 串起整站导航流。', 'info');
    setMetrics('0', '路由', '第 3/10 步');

    const fileRow = (id, file) => `<div id="${id}" style="border:1px solid var(--border);border-radius:6px;padding:6px 8px;font-size:11px;font-family:var(--mono);color:var(--text-dim);transition:all .3s">${file}</div>`;

    viz(fsFrame(3, `
        <div style="display:flex;gap:8px;align-items:stretch">
            <div style="flex:1;border:1px solid var(--purple);border-radius:8px;overflow:hidden">
                <div style="background:rgba(168,85,247,.15);color:var(--purple);text-align:center;padding:6px;font-size:12px;font-weight:bold">📁 文件路由树</div>
                <div style="padding:10px;display:flex;flex-direction:column;gap:6px">
                    ${fileRow('fr-f0', 'app/layout.js  (共享布局)')}
                    ${fileRow('fr-f1', 'app/page.js')}
                    ${fileRow('fr-f2', 'app/meals/page.js')}
                    ${fileRow('fr-f3', 'app/meals/[slug]/page.js')}
                    ${fileRow('fr-f4', 'app/meals/share/page.js')}
                </div>
            </div>
            <div style="width:40px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:18px">→</div>
            <div style="flex:1;border:1px solid var(--blue);border-radius:8px;overflow:hidden">
                <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:6px;font-size:12px;font-weight:bold">🌐 URL & 导航流</div>
                <div style="padding:10px;display:flex;flex-direction:column;gap:8px">
                    <div id="fr-url" style="background:rgba(0,0,0,.3);border-radius:6px;padding:8px;font-size:11px;font-family:var(--mono);color:var(--text-muted)">浏览器地址栏：—</div>
                    <div id="fr-nav" style="display:flex;gap:6px;flex-wrap:wrap;min-height:30px"></div>
                </div>
            </div>
        </div>`));

    const lightFile = (id, color) => {
        if ($(id)) { $(id).style.borderColor = color || 'var(--green)'; $(id).style.color = color || 'var(--green)'; $(id).style.background = 'rgba(34,197,94,.08)'; }
    };
    const setUrl = (text, color) => { if ($('fr-url')) { $('fr-url').innerHTML = '浏览器地址栏：<b>' + text + '</b>'; $('fr-url').style.color = color || 'var(--blue)'; } };
    const addLink = (label) => {
        if (!$('fr-nav')) return;
        const e = document.createElement('span');
        e.className = 'data-in';
        e.style.cssText = 'background:rgba(0,229,255,.12);border:1px solid var(--blue);color:var(--blue);border-radius:14px;padding:3px 10px;font-size:11px;font-family:var(--mono)';
        e.innerHTML = '🔗 ' + label;
        $('fr-nav').appendChild(e);
    };

    State.setTimeout(() => {
        explain('① 先写 app/layout.js 根布局，把导航放进去——它在所有页面间保持不变。', 'info');
        codeHL([1, 3, 4]);
        lightFile('fr-f0', 'var(--purple)');
        setUrl('（布局包裹所有页面）', 'var(--purple)');
        fsStatus('路由第 1 步：layout.js 共享布局，导航跨页不重渲染', 'var(--purple)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② layout 用 <MainHeader /> 渲染导航，用 {children} 作为各页面内容插槽。', 'info');
        codeHL([8, 9, 10]);
        fsStatus('路由第 2 步：MainHeader 导航 + children 内容插槽', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 文件即路由：app/page.js → 首页 /，app/meals/page.js → /meals 列表。', 'info');
        codeHL([16, 17]);
        lightFile('fr-f1'); setUrl('/', 'var(--green)'); addLink('首页');
        State.setTimeout(() => { lightFile('fr-f2'); setUrl('/meals', 'var(--green)'); addLink('全部菜谱'); }, spd(400));
        fsStatus('路由第 3 步：文件路径直接映射成 URL', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ [slug] 动态段一份文件服务无数详情页；share 段对应发布页。', 'info');
        codeHL([17, 18]);
        lightFile('fr-f3'); setUrl('/meals/:slug（动态详情）', 'var(--green)');
        State.setTimeout(() => { lightFile('fr-f4'); setUrl('/meals/share', 'var(--green)'); addLink('发布菜谱'); }, spd(400));
        fsStatus('路由第 4 步：[slug] 动态路由 + share 发布页', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 用 next/link 的 <Link> 串起导航：客户端跳转、不整页刷新。', 'info');
        codeHL([21, 25, 26, 27]);
        fsStatus('路由第 5 步：<Link> 把页面串成顺滑的导航流', 'var(--blue)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 页面与路由骨架走通了：先把所有页面跑起来，再往里填组件与数据。', 'success');
        setUrl('整站导航走通 ✅', 'var(--green)');
        fsStatus('✓ 第 3/10 步完成：路由骨架成型，导航流串联', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M13-04 ④ 拆分组件与界面 ====================
Simulators.fsComponents = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ④ 拆分组件与界面 =====', 'info');
    explain('把页面拆成可复用组件，分清 Server / Client Component 边界，用 CSS Modules 隔离样式。', 'info');
    setMetrics('0', '组件', '第 4/10 步');

    const node = (id, label, sub) => `<div id="${id}" style="border:1px solid var(--border);border-radius:8px;padding:8px 10px;text-align:center;transition:all .3s">
        <div style="font-size:11px;font-family:var(--mono);color:var(--text)">${label}</div>
        <div id="${id}-b" style="font-size:10px;color:var(--text-muted);margin-top:2px">${sub || ''}</div></div>`;

    viz(fsFrame(4, `
        <div style="display:flex;flex-direction:column;gap:10px;align-items:center">
            ${node('fc-page', 'MealsPage 页面', '一整块界面')}
            <div style="color:var(--text-muted);font-size:16px">拆 ↓ 分</div>
            <div style="display:flex;gap:10px;width:100%;justify-content:center">
                ${node('fc-grid', '&lt;MealsGrid /&gt;', '列表容器')}
                ${node('fc-item', '&lt;MealItem /&gt;', '单个卡片')}
                ${node('fc-nav', '&lt;NavLink /&gt;', '导航项')}
            </div>
            <div id="fc-boundary" style="width:100%;background:rgba(0,0,0,.25);border:1px dashed var(--border);border-radius:8px;padding:10px;font-size:11px;color:var(--text-dim);text-align:center">Server / Client 边界：待标注</div>
        </div>`));

    const mark = (id, color, badge) => {
        if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(255,255,255,.03)'; }
        if ($(id + '-b')) { $(id + '-b').innerHTML = badge; $(id + '-b').style.color = color; }
    };

    State.setTimeout(() => {
        explain('① 一个页面别写成一大坨：MealsPage 先作为 Server Component 承载取数。', 'info');
        codeHL([1, 5, 6]);
        mark('fc-page', 'var(--green)', '🟢 Server Component');
        fsStatus('组件第 1 步：页面是组合的起点（默认 Server Component）', 'var(--green)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 把列表区抽成 <MealsGrid />，专注「怎么排布一组卡片」。', 'info');
        codeHL([2, 7]);
        mark('fc-grid', 'var(--green)', '🟢 Server');
        fsStatus('组件第 2 步：MealsGrid 负责列表布局，可复用', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 再把单个卡片抽成 <MealItem />，一处定义、列表里反复使用。', 'info');
        codeHL([11, 18, 19]);
        mark('fc-item', 'var(--green)', '🟢 Server');
        fsStatus('组件第 3 步：MealItem 单卡片，map 渲染多份', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 关键边界：用到 usePathname 等浏览器 hook 的 NavLink 必须是 Client Component。', 'warn');
        codeHL([26, 27, 28, 31]);
        mark('fc-nav', 'var(--blue)', "🔵 'use client'");
        if ($('fc-boundary')) { $('fc-boundary').innerHTML = "边界规则：默认 Server Component；需要交互 / 浏览器 hook / 事件时，顶部加 <b style='color:var(--blue)'>'use client'</b>"; $('fc-boundary').style.color = 'var(--text)'; $('fc-boundary').style.borderColor = 'var(--blue)'; }
        fsStatus('组件第 4 步：交互组件标 use client，划清渲染边界', 'var(--blue)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 样式用 CSS Modules：classes.grid 编译成唯一类名，组件间样式互不污染。', 'info');
        codeHL([12, 15]);
        fsStatus('组件第 5 步：CSS Modules 让样式局部隔离', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 界面拆成清爽的组件树，边界清晰、样式隔离，进入第 5 步接数据库。', 'success');
        codeHL([10, 23]);
        fsStatus('✓ 第 4/10 步完成：组件树 + Server/Client 边界 + 样式隔离', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M13-05 ⑤ 接入数据库 ====================
Simulators.fsDatabase = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ⑤ 接入数据库 =====', 'info');
    explain('选型 → 连接 → 建表 → 写数据访问层，让应用拥有真实、可持久化的数据。', 'info');
    setMetrics('0', '数据库', '第 5/10 步');

    const stage = (id, label) => `<div id="${id}" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;transition:all .3s">
        <div style="font-size:11px;color:var(--text);font-weight:bold">${label}</div>
        <div id="${id}-s" style="font-size:10px;color:var(--text-muted);margin-top:3px">待执行</div></div>`;

    viz(fsFrame(5, `
        <div style="display:flex;gap:6px;align-items:center">
            ${stage('fd-s1', '①选型')}
            <span style="color:var(--text-muted)">→</span>
            ${stage('fd-s2', '②连接')}
            <span style="color:var(--text-muted)">→</span>
            ${stage('fd-s3', '③建表')}
            <span style="color:var(--text-muted)">→</span>
            ${stage('fd-s4', '④访问层')}
        </div>
        <div id="fd-table" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;padding:10px;min-height:110px;font-size:11px;font-family:var(--mono);color:var(--text-dim);white-space:pre-wrap">数据库：未连接</div>`));

    const done = (id, status, color) => {
        color = color || 'var(--green)';
        if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(34,197,94,.08)'; }
        if ($(id + '-s')) { $(id + '-s').innerHTML = status; $(id + '-s').style.color = color; }
    };
    const tbl = (text, color) => { if ($('fd-table')) { $('fd-table').textContent = text; $('fd-table').style.color = color || 'var(--text-dim)'; } };

    State.setTimeout(() => {
        explain('① 选型：起步用 better-sqlite3（零配置、随项目走的 SQLite 文件库）。', 'info');
        codeHL([1, 2]);
        done('fd-s1', '✓ SQLite', 'var(--purple)');
        tbl('选型：better-sqlite3\n  · 一个 meals.db 文件即数据库\n  · 零配置、随仓库走，适合起步', 'var(--purple)');
        fsStatus('数据库第 1 步：选 SQLite，安装 better-sqlite3', 'var(--purple)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 连接：sql(\'meals.db\') 打开（或自动创建）数据库文件，拿到 db 句柄。', 'info');
        codeHL([5, 6]);
        done('fd-s2', '✓ 已连接');
        tbl("连接：const db = sql('meals.db')\n  → 拿到数据库句柄 db，准备执行 SQL", 'var(--green)');
        fsStatus('数据库第 2 步：打开 meals.db，得到 db 句柄', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 建表：按第 1 步规划的数据模型，CREATE TABLE meals 定义字段与约束。', 'info');
        codeHL([8, 9, 10, 11]);
        done('fd-s3', '✓ meals 表');
        tbl('建表：CREATE TABLE meals (\n  id INTEGER PRIMARY KEY,\n  slug TEXT UNIQUE, title TEXT,\n  image, summary, instructions,\n  creator, creator_email )', 'var(--green)');
        fsStatus('数据库第 3 步：建 meals 表，字段对应数据模型', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 数据访问层 lib/meals.js：页面只调用 getMeals/getMeal，不让 SQL 散落各处。', 'info');
        codeHL([22, 23, 25, 26]);
        done('fd-s4', '✓ lib/meals.js');
        tbl('访问层 lib/meals.js：\n  getMeals()  → SELECT * FROM meals\n  getMeal(slug) → SELECT … WHERE slug=?', 'var(--green)');
        fsStatus('数据库第 4 步：封装数据访问层，集中管理查询', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 安全要点：用 ? 占位的参数化查询，杜绝 SQL 注入。', 'warn');
        codeHL([31]);
        tbl('安全：getMeal(slug)\n  db.prepare("… WHERE slug = ?").get(slug)\n  → 参数化查询，防 SQL 注入 ✅', 'var(--green)');
        fsStatus('数据库第 5 步：参数化查询，安全防注入', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 应用有了真实数据库与干净的数据访问层，进入第 6 步把数据读出来渲染。', 'success');
        codeHL([21]);
        fsStatus('✓ 第 5/10 步完成：数据库连接 + 建表 + 数据访问层', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M13-06 ⑥ 读取并渲染数据 ====================
Simulators.fsRead = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ⑥ 读取并渲染数据 =====', 'info');
    explain('在 Server Component 中取数渲染，用 loading / Suspense 优雅处理加载态。', 'info');
    setMetrics('0', '读取', '第 6/10 步');

    const lane = (id, label) => `<div id="${id}" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;transition:all .3s">
        <div style="font-size:11px;color:var(--text)">${label}</div></div>`;

    viz(fsFrame(6, `
        <div style="display:flex;gap:5px;align-items:center">
            ${lane('fread-1', '🌐 请求 /meals')}
            <span style="color:var(--text-muted)">→</span>
            ${lane('fread-2', '🖥️ 服务端取数')}
            <span style="color:var(--text-muted)">→</span>
            ${lane('fread-3', '🧱 渲染 HTML')}
            <span style="color:var(--text-muted)">→</span>
            ${lane('fread-4', '🖼️ 浏览器显示')}
        </div>
        <div id="fread-screen" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;padding:12px;min-height:120px">
            <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px">📱 页面画面</div>
            <div id="fread-paint" style="font-size:13px;color:var(--text-dim)">等待请求…</div>
        </div>`));

    const lite = (id, color) => { if ($(id)) { $(id).style.borderColor = color || 'var(--blue)'; $(id).style.background = 'rgba(0,229,255,.08)'; } };
    const paint = (html, color) => { if ($('fread-paint')) { $('fread-paint').innerHTML = html; $('fread-paint').style.color = color || 'var(--text-dim)'; } };

    State.setTimeout(() => {
        explain('① 访客请求 /meals，触发对应的 MealsPage Server Component。', 'info');
        codeHL([12, 13]);
        lite('fread-1', 'var(--blue)');
        paint('⏳ 正在请求 /meals …', 'var(--blue)');
        fsStatus('读取第 1 步：请求命中 MealsPage（服务端组件）', 'var(--blue)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② Server Component 可直接 await getMeals() 取数——不必写 useEffect / fetch。', 'info');
        codeHL([2, 3, 6, 7]);
        lite('fread-2', 'var(--green)');
        paint('🖥️ 服务端 await getMeals() 查询数据库中…', 'var(--green)');
        fsStatus('读取第 2 步：服务端直接 await 取数（调用第 5 步的访问层）', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 取数较慢时，外层 <Suspense> 先显示 fallback，避免整页卡白。', 'warn');
        codeHL([16, 17, 18]);
        paint('⏳ Suspense fallback：<b>正在加载菜谱…</b>（骨架先顶上）', 'var(--yellow)');
        fsStatus('读取第 3 步：Suspense / loading.js 处理加载态', 'var(--yellow)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 数据就绪，组件把 meals 交给 <MealsGrid /> 在服务端渲染成 HTML。', 'info');
        codeHL([8, 19, 20]);
        lite('fread-3', 'var(--green)');
        paint('🧱 服务端渲染：&lt;MealsGrid meals={…} /&gt; → 完整 HTML', 'var(--green)');
        fsStatus('读取第 4 步：数据注入组件，服务端生成带内容 HTML', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 浏览器收到的首屏就含菜谱列表：首屏快、对 SEO 友好。', 'success');
        codeHL([24, 25]);
        lite('fread-4', 'var(--green)');
        paint('🖼️ 首屏即呈现：<br>🍜 番茄牛肉面　🥗 凯撒沙拉　🍰 提拉米苏 ✅', 'var(--green)');
        fsStatus('读取第 5 步：首屏直出内容，体验与 SEO 双赢', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 数据读取并渲染到页面：读这条路打通，进入第 7 步让用户能写入数据。', 'success');
        codeHL([1]);
        fsStatus('✓ 第 6/10 步完成：服务端取数 → 渲染 → 加载态处理', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M13-07 ⑦ 表单写入与数据变更 ====================
Simulators.fsWrite = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ⑦ 表单写入与数据变更 =====', 'info');
    explain('表单提交 → 服务端校验 → 写库 → revalidate 刷新缓存，让用户能创建内容。', 'info');
    setMetrics('0', '写入', '第 7/10 步');

    const lane = (id, label) => `<div id="${id}" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:7px;text-align:center;transition:all .3s">
        <div style="font-size:11px;color:var(--text)">${label}</div></div>`;

    viz(fsFrame(7, `
        <div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap">
            ${lane('fw-1', '📝 表单提交')}
            <span style="color:var(--text-muted)">→</span>
            ${lane('fw-2', '🔎 服务端校验')}
            <span style="color:var(--text-muted)">→</span>
            ${lane('fw-3', '💾 写入数据库')}
            <span style="color:var(--text-muted)">→</span>
            ${lane('fw-4', '🔄 revalidate')}
            <span style="color:var(--text-muted)">→</span>
            ${lane('fw-5', '↩️ 跳转列表')}
        </div>
        <div id="fw-log" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;padding:10px;min-height:120px;display:flex;flex-direction:column;gap:6px"></div>`));

    const lite = (id, color) => { if ($(id)) { $(id).style.borderColor = color || 'var(--green)'; $(id).style.background = 'rgba(34,197,94,.08)'; } };
    const log = (text, color) => {
        if (!$('fw-log')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'border-left:3px solid ' + (color || 'var(--green)') + ';border-radius:0 6px 6px 0;background:rgba(0,0,0,.25);padding:6px 8px;font-size:11px;color:var(--text)';
        e.innerHTML = text;
        $('fw-log').appendChild(e);
    };

    State.setTimeout(() => {
        explain('① 表单的 action 直接绑定 Server Action shareMeal，提交即在服务端运行。', 'info');
        codeHL([1, 5, 9]);
        lite('fw-1', 'var(--blue)');
        log('📝 用户填写表单 → 点击「发布菜谱」', 'var(--blue)');
        log('action={shareMeal} → 提交直达服务端（无需手写 API）', 'var(--blue)');
        fsStatus('写入第 1 步：表单 action 绑定 Server Action', 'var(--blue)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② Server Action 顶部 \'use server\'，从 formData 取出各字段。', 'info');
        codeHL([15, 16, 22, 23, 24, 25]);
        lite('fw-2', 'var(--green)');
        log("'use server' → 从 formData.get('title') 等取出字段", 'var(--green)');
        fsStatus('写入第 2 步：Server Action 取出表单字段', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 先在服务端校验输入——绝不信任客户端，缺字段直接抛错拦下。', 'warn');
        codeHL([27, 28, 29]);
        log('🔎 服务端校验：title / instructions 非空？', 'var(--yellow)');
        log('✓ 校验通过（不合法则 throw，拦在写库之前）', 'var(--yellow)');
        fsStatus('写入第 3 步：服务端校验，绝不信任客户端输入', 'var(--yellow)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 校验通过后 await saveMeal(meal) 把新菜谱写入数据库。', 'info');
        codeHL([31]);
        lite('fw-3', 'var(--green)');
        log('💾 saveMeal(meal) → INSERT INTO meals … ✅ 已入库', 'var(--green)');
        fsStatus('写入第 4 步：saveMeal 把数据写进数据库', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ revalidatePath(\'/meals\') 让列表页缓存失效，下次访问就能看到新菜谱。', 'info');
        codeHL([32]);
        lite('fw-4', 'var(--green)');
        log("🔄 revalidatePath('/meals') → 列表缓存失效，刷新数据", 'var(--green)');
        fsStatus('写入第 5 步：revalidate 刷新缓存，新数据立即可见', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 最后 redirect 跳回列表页，写入闭环完成；进入第 8 步加用户认证。', 'success');
        codeHL([33]);
        lite('fw-5', 'var(--green)');
        log("↩️ redirect('/meals') → 跳回列表，看到刚发布的菜谱 🎉", 'var(--green)');
        fsStatus('✓ 第 7/10 步完成：提交→校验→写库→revalidate→跳转', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M13-08 ⑧ 加入用户认证 ====================
Simulators.fsAuth = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ⑧ 加入用户认证 =====', 'info');
    explain('注册/登录 → 密码哈希 → session + cookie → 守卫保护，区分访客与登录用户。', 'info');
    setMetrics('0', '认证', '第 8/10 步');

    viz(fsFrame(8, `
        <div style="display:flex;flex-direction:column;gap:8px">
            <div id="fa-flow" style="display:flex;gap:4px;align-items:center;flex-wrap:wrap">
                <div id="fa-1" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:7px;text-align:center;font-size:11px;color:var(--text);transition:all .3s">🔑 注册/登录</div>
                <span style="color:var(--text-muted)">→</span>
                <div id="fa-2" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:7px;text-align:center;font-size:11px;color:var(--text);transition:all .3s">🧂 密码哈希</div>
                <span style="color:var(--text-muted)">→</span>
                <div id="fa-3" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:7px;text-align:center;font-size:11px;color:var(--text);transition:all .3s">🍪 session+cookie</div>
                <span style="color:var(--text-muted)">→</span>
                <div id="fa-4" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:7px;text-align:center;font-size:11px;color:var(--text);transition:all .3s">🛡️ 守卫保护</div>
            </div>
            <div id="fa-detail" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;padding:10px;min-height:110px;font-size:11px;font-family:var(--mono);color:var(--text-dim);white-space:pre-wrap">认证状态：访客（未登录）</div>
        </div>`));

    const lite = (id, color) => { if ($(id)) { $(id).style.borderColor = color || 'var(--green)'; $(id).style.background = 'rgba(34,197,94,.08)'; $(id).style.color = color || 'var(--green)'; } };
    const det = (text, color) => { if ($('fa-detail')) { $('fa-detail').textContent = text; $('fa-detail').style.color = color || 'var(--text-dim)'; } };

    State.setTimeout(() => {
        explain('① 注册时绝不存明文：先把密码用 argon2 哈希，再连同邮箱入库。', 'warn');
        codeHL([2, 7, 8]);
        lite('fa-1', 'var(--blue)'); lite('fa-2', 'var(--purple)');
        det('注册 registerUser(email, password)\n  passwordHash = await hash(password)\n  → 数据库只存哈希，永不保存明文 🔒', 'var(--purple)');
        fsStatus('认证第 1 步：密码哈希后入库（@node-rs/argon2）', 'var(--purple)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 登录时取出库里的哈希，用 verify 与输入比对，成功才放行。', 'info');
        codeHL([15, 16, 17, 18]);
        lite('fa-1', 'var(--green)');
        det('登录 loginUser(email, password)\n  user = getUserByEmail(email)\n  verify(user.password, password) ?\n  → 失败则抛「邮箱或密码错误」', 'var(--green)');
        fsStatus('认证第 2 步：verify 校验哈希，成功才登录', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 校验通过后创建 session，并把 sessionId 写进 HttpOnly cookie。', 'info');
        codeHL([24, 25, 26]);
        lite('fa-3', 'var(--green)');
        det("会话 startSession(userId)\n  session = createSession(userId)\n  cookies().set('session', id,\n    { httpOnly: true, secure: true })", 'var(--green)');
        fsStatus('认证第 3 步：建 session，写 HttpOnly cookie', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ HttpOnly + secure：JS 读不到、只走 HTTPS，防 XSS 窃取会话。', 'warn');
        codeHL([26]);
        det('安全细节：\n  httpOnly → 前端 JS 无法读取该 cookie\n  secure   → 仅经 HTTPS 传输\n  → 有效抵御 XSS 窃取会话', 'var(--yellow)');
        fsStatus('认证第 4 步：cookie 安全标志，抵御 XSS', 'var(--yellow)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 守卫 requireUser：受保护页面 / 动作先校验会话，未登录就拦截。', 'info');
        codeHL([30, 31, 32, 33, 34]);
        lite('fa-4', 'var(--green)');
        det("守卫 requireUser()\n  sessionId = cookies().get('session')\n  user = validateSession(sessionId)\n  if (!user) throw '请先登录'\n  → 发布页等受保护资源被守住", 'var(--green)');
        fsStatus('认证第 5 步：requireUser 守卫受保护资源', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 区分访客与登录用户的闭环建成，进入第 9 步打磨体验。', 'success');
        codeHL([1, 3]);
        det('认证状态：✅ 已登录用户\n  · 访客只能浏览\n  · 登录用户才能发布菜谱', 'var(--green)');
        fsStatus('✓ 第 8/10 步完成：注册/登录/哈希/会话/守卫', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M13-09 ⑨ 优化与打磨 ====================
Simulators.fsPolish = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ⑨ 优化与打磨 =====', 'info');
    explain('图片优化 + metadata SEO + error/404 边界 + 全局通知，从「能用」到「好用」。', 'info');
    setMetrics('0', '打磨', '第 9/10 步');

    const item = (id, label) => `<div id="${id}" style="display:flex;align-items:center;gap:10px;border:1px solid var(--border);border-radius:8px;padding:9px 12px;transition:all .3s">
        <div id="${id}-box" style="width:20px;height:20px;border:2px solid var(--text-muted);border-radius:5px;flex-shrink:0;text-align:center;line-height:18px;font-size:13px;color:var(--text-muted)"></div>
        <div style="font-size:12px;color:var(--text)">${label}</div></div>`;

    viz(fsFrame(9, `
        <div style="display:flex;flex-direction:column;gap:8px">
            ${item('fpo-1', '🖼️ next/image 图片优化（压缩 + 懒加载 + 尺寸裁剪）')}
            ${item('fpo-2', '🔍 metadata 做 SEO（title / description）')}
            ${item('fpo-3', '🧯 error.js 全局错误边界（出错可重试）')}
            ${item('fpo-4', '🚫 not-found.js 404 边界（找不到资源）')}
            ${item('fpo-5', '🔔 通知 Context 给用户即时反馈')}
        </div>`));

    const check = (id, color) => {
        color = color || 'var(--green)';
        const box = $(id + '-box');
        if (box) { box.style.borderColor = color; box.style.color = color; box.innerHTML = '✓'; }
        if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(34,197,94,.06)'; }
    };

    State.setTimeout(() => {
        explain('① 用 next/image 替换 <img>：自动压缩、懒加载、按需裁剪尺寸，省流量提速。', 'info');
        codeHL([1, 2, 3, 4]);
        check('fpo-1');
        fsStatus('打磨第 1 步：next/image 优化所有图片 ✓', 'var(--green)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 导出 metadata 配好 title / description，提升搜索与分享时的展示。', 'info');
        codeHL([7, 8, 9, 10]);
        check('fpo-2');
        fsStatus('打磨第 2 步：metadata 做 SEO ✓', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 加 app/error.js 全局错误边界（Client Component），出错给重试按钮而非白屏。', 'warn');
        codeHL([13, 14, 15, 20]);
        check('fpo-3', 'var(--yellow)');
        fsStatus('打磨第 3 步：error.js 错误边界，出错可恢复 ✓', 'var(--yellow)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 加 app/not-found.js：访问不存在的页面 / 菜谱时给友好的 404。', 'info');
        codeHL([24, 25, 26]);
        check('fpo-4');
        fsStatus('打磨第 4 步：not-found.js 404 边界 ✓', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 用通知 Context 包裹根布局：发布成功 / 失败时弹 toast 反馈。', 'info');
        codeHL([29, 30]);
        check('fpo-5');
        fsStatus('打磨第 5 步：全局通知反馈 ✓', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 打磨清单全部打勾，应用从「能用」升级到「好用」，进入最后一步部署上线。', 'success');
        fsStatus('✓ 第 9/10 步完成：图片 / SEO / 错误边界 / 通知 全部就绪', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M13-10 ⑩ 构建与部署上线 ====================
Simulators.fsDeploy = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ⑩ 构建与部署上线 =====', 'info');
    explain('本地 build → 配环境变量 → 推 Git → Vercel 自动构建 → CDN 上线，完成从零到上线的闭环。', 'info');
    setMetrics('0', '部署', '第 10/10 步');

    const stage = (id, label) => `<div id="${id}" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;transition:all .3s">
        <div style="font-size:11px;color:var(--text);font-weight:bold">${label}</div>
        <div id="${id}-s" style="font-size:10px;color:var(--text-muted);margin-top:3px">待执行</div></div>`;

    viz(fsFrame(10, `
        <div style="display:flex;gap:5px;align-items:center">
            ${stage('fdep-1', '🛠️ 本地 build')}
            <span style="color:var(--text-muted)">→</span>
            ${stage('fdep-2', '🔑 环境变量')}
            <span style="color:var(--text-muted)">→</span>
            ${stage('fdep-3', '⬆️ git push')}
            <span style="color:var(--text-muted)">→</span>
            ${stage('fdep-4', '▲ Vercel 构建')}
            <span style="color:var(--text-muted)">→</span>
            ${stage('fdep-5', '🌍 CDN 上线')}
        </div>
        <div id="fdep-screen" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;padding:14px;min-height:120px;text-align:center;display:flex;flex-direction:column;justify-content:center;gap:8px">
            <div id="fdep-big" style="font-size:14px;color:var(--text-dim)">准备发布 NextFoods…</div>
            <div id="fdep-sub" style="font-size:11px;color:var(--text-muted)"></div>
        </div>`));

    const done = (id, status, color) => {
        color = color || 'var(--green)';
        if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(34,197,94,.08)'; }
        if ($(id + '-s')) { $(id + '-s').innerHTML = status; $(id + '-s').style.color = color; }
    };
    const screen = (big, sub, color) => {
        if ($('fdep-big')) { $('fdep-big').innerHTML = big; $('fdep-big').style.color = color || 'var(--text-dim)'; }
        if ($('fdep-sub')) $('fdep-sub').innerHTML = sub || '';
    };

    State.setTimeout(() => {
        explain('① 上线前先本地跑 production build，提前发现错误、检查产物体积。', 'info');
        codeHL([1, 2, 3]);
        done('fdep-1', '✓ build 通过', 'var(--purple)');
        screen('🛠️ npm run build', '生成 .next 优化产物；npm start 本地以生产模式预览', 'var(--purple)');
        fsStatus('部署第 1 步：本地 production build 检查', 'var(--purple)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 用环境变量管理密钥：.env.local 不进 Git，只暴露必要的公开变量。', 'warn');
        codeHL([6, 7, 8, 9]);
        done('fdep-2', '✓ env 就绪', 'var(--yellow)');
        screen('🔑 配置环境变量', 'AUTH_SECRET / DATABASE_URL 放 .env.local（加入 .gitignore，绝不提交）', 'var(--yellow)');
        fsStatus('部署第 2 步：环境变量管理密钥，勿提交仓库', 'var(--yellow)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 把代码推到 Git 仓库——这是触发自动部署的开关。', 'info');
        codeHL([17, 18, 19, 20]);
        done('fdep-3', '✓ pushed');
        screen('⬆️ git push origin main', 'git add → commit → push，代码进入远程仓库', 'var(--green)');
        fsStatus('部署第 3 步：推 Git，连接 Vercel 后自动触发', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ Vercel 监听到 push，自动拉取代码、安装依赖、运行 build。', 'info');
        codeHL([20]);
        done('fdep-4', '✓ 构建成功');
        screen('▲ Vercel 自动构建中…', 'install → build → 产出部署包，每次 push 自动重跑', 'var(--blue)');
        fsStatus('部署第 4 步：Vercel 自动构建（CI/CD）', 'var(--blue)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 构建产物分发到全球 CDN，应用获得可访问的生产域名。', 'success');
        codeHL([13, 14, 15]);
        done('fdep-5', '✓ live');
        screen('🌍 分发到全球 CDN', '生产域名：https://nextfoods.vercel.app', 'var(--green)');
        fsStatus('部署第 5 步：CDN 分发，全球可访问', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('🎉 从规划到上线 10 步全部走完——你刚刚体验了一次完整的全栈开发！', 'success');
        codeHL([22, 23]);
        screen('🎉 应用正式上线！', '✅ 从零到上线 10 步闭环完成 · https://nextfoods.vercel.app', 'var(--green)');
        fsStatus('✓ 第 10/10 步完成：build → push → Vercel → CDN 🎉 上线', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};
