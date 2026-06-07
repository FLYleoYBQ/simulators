/**
 * 模块一 · 微服务通信基础 —— 动画模拟器
 * 知识点: monolithVsMicro / serviceSplit / syncCommunication /
 *         corsErrors / requestMinimization
 *
 * 画机制本身（单体一坨 vs 多服务各带独立DB / 双 Express 服务拆分 /
 * A 直连 B 的耦合崩溃 / 同源策略拦截→CORS 放行 / N+1 请求爆炸）。
 * 每步用 codeHL 点亮 codes/code-1-comm.js 对应行（行号不越界）。
 * 素材来源：02 App Overview / Posts Service Creation / Handling CORS /
 *           Request Minimization / An Async Solution。
 */
(function (S) {

/* ═══════════════════════ 001 单体 vs 微服务 ═══════════════════════ */
S.monolithVsMicro = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🏗️ 单体 vs 微服务 =====', 'info');
    explain('左：单体把一切耦合进一个进程一个库；右：微服务按资源拆开，各带独立数据', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start">
                    <div id="mm-mono" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:12px;transition:all 0.5s">
                        <div style="font-size:12px;color:var(--text-dim);font-weight:bold;text-align:center;margin-bottom:8px">单体 Monolith · 一个进程</div>
                        <div id="mm-box" style="border:1px solid var(--border);border-radius:8px;padding:10px;transition:all 0.5s">
                            <div id="mm-p" style="padding:5px;margin-bottom:4px;border:1px solid var(--border);border-radius:5px;font-size:10px;color:var(--text);transition:all 0.4s">📝 路由 /posts</div>
                            <div id="mm-c" style="padding:5px;margin-bottom:4px;border:1px solid var(--border);border-radius:5px;font-size:10px;color:var(--text);transition:all 0.4s">💬 路由 /comments</div>
                            <div id="mm-db" style="padding:5px;border:1px solid var(--border);border-radius:5px;font-size:10px;color:var(--text-dim);text-align:center;transition:all 0.4s">🗄️ 单一数据库（同库）</div>
                        </div>
                        <div id="mm-mono-note" style="margin-top:8px;font-size:9px;color:var(--text-muted);text-align:center;min-height:14px">聚合简单：GET /posts?comments=true</div>
                    </div>
                    <div id="mm-micro" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:12px;transition:all 0.5s">
                        <div style="font-size:12px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:8px">微服务 Microservices · 按资源拆</div>
                        <div style="display:flex;gap:8px">
                            <div id="mm-sp" style="flex:1;padding:7px;border:1px solid var(--border);border-radius:7px;text-align:center;opacity:0.3;transition:all 0.5s">
                                <div style="font-size:10px;color:var(--text)">📝 Posts</div>
                                <div style="font-size:8px;color:var(--text-muted)">:4000</div>
                                <div style="margin-top:4px;font-size:14px">🗄️</div>
                                <div style="font-size:8px;color:var(--text-muted)">独立库</div>
                            </div>
                            <div id="mm-sc" style="flex:1;padding:7px;border:1px solid var(--border);border-radius:7px;text-align:center;opacity:0.3;transition:all 0.5s">
                                <div style="font-size:10px;color:var(--text)">💬 Comments</div>
                                <div style="font-size:8px;color:var(--text-muted)">:4001</div>
                                <div style="margin-top:4px;font-size:14px">🗄️</div>
                                <div style="font-size:8px;color:var(--text-muted)">独立库</div>
                            </div>
                        </div>
                        <div id="mm-micro-note" style="margin-top:8px;font-size:9px;color:var(--text-muted);text-align:center;min-height:14px">各管一块，互不访问对方数据库</div>
                    </div>
                </div>
                <div id="mm-impact" style="margin-top:12px;text-align:center;font-size:11px;color:var(--text-muted);min-height:18px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 单体：posts、comments、数据库全塞进同一个进程，所有功能耦合在一起', 'info');
        codeHL([5, 8]);
        if ($('mm-mono')) $('mm-mono').style.borderColor = 'var(--yellow)';
        if ($('mm-box')) $('mm-box').style.borderColor = 'var(--yellow)';
    }, 600);

    State.setTimeout(function () {
        explain('② 单体的好处：跨资源聚合极简单，GET /posts?comments=true 一次查询就拿到「帖子内嵌评论」', 'info');
        codeHL([9, 10]);
        if ($('mm-mono-note')) { $('mm-mono-note').textContent = '✓ 聚合一步到位：单库 JOIN 即可'; $('mm-mono-note').style.color = 'var(--green)'; }
    }, 2200);

    State.setTimeout(function () {
        explain('③ 微服务铁律：每一种唯一资源 (resource) 各建一个独立 service，拥有独立代码库与数据', 'info');
        codeHL([13, 14]);
        ['mm-sp', 'mm-sc'].forEach(function (id, i) {
            State.setTimeout(function () {
                var el = $(id);
                if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--blue)'; el.style.background = 'rgba(0,229,255,0.06)'; }
            }, i * 500);
        });
        if ($('mm-micro')) $('mm-micro').style.borderColor = 'var(--blue)';
    }, 3800);

    State.setTimeout(function () {
        explain('④ Posts 监听 4000、Comments 监听 4001，各自独立的数据库互不直接访问', 'info');
        codeHL([15, 16]);
        if ($('mm-micro-note')) { $('mm-micro-note').textContent = '✓ 可独立开发 / 部署 / 扩容，故障隔离'; $('mm-micro-note').style.color = 'var(--green)'; }
    }, 5600);

    State.setTimeout(function () {
        explain('⑤ 改动影响范围对比：现在改 comments 逻辑会发生什么？', 'warn');
        codeHL([22, 23]);
        // 单体：改一处整块变红（整体重部署）
        if ($('mm-c')) { $('mm-c').style.borderColor = 'var(--red)'; $('mm-c').style.background = 'rgba(239,68,68,0.12)'; }
        ['mm-box', 'mm-p', 'mm-db'].forEach(function (id) {
            if ($(id)) { $(id).style.borderColor = 'var(--red)'; }
        });
        if ($('mm-mono')) { $('mm-mono').style.borderColor = 'var(--red)'; $('mm-mono').style.background = 'rgba(239,68,68,0.05)'; }
        // 微服务：只有 Comments 变化，Posts 不受影响
        if ($('mm-sc')) { $('mm-sc').style.borderColor = 'var(--pink)'; $('mm-sc').style.background = 'rgba(236,72,153,0.12)'; }
    }, 7200);

    State.setTimeout(function () {
        explain('　• 单体：动 comments → 整个 App 重新部署 + 整体回归测试（红：全部受影响）', 'error');
        if ($('mm-impact')) { $('mm-impact').innerHTML = '🟥 单体：整块重部署　|　🟪 微服务：只重部署 Comments，Posts 照常运行'; }
    }, 8800);

    State.setTimeout(function () {
        explain('✓ 结论：微服务用「拆分 + 独立数据」换取故障隔离与独立部署，代价是跨资源聚合变难（后续解决）', 'success');
        codeHL([18, 19]);
        State.setRunning(mod, false);
    }, 10400);
};

/* ═══════════════════════ 002 服务拆分（Posts / Comments） ═══════════════════════ */
S.serviceSplit = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== ✂️ 服务拆分：Posts / Comments =====', 'info');
    explain('用博客 demo 落地：两个独立 Express 应用，各监听端口、各持有自己的内存数据', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
                    <div id="ss-posts" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:12px;transition:all 0.5s">
                        <div style="font-size:12px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:6px">📝 Posts Service</div>
                        <div style="text-align:center;font-size:9px;color:var(--text-muted);margin-bottom:8px">独立 Express 应用 · 端口 <span id="ss-port" style="color:var(--text-dim)">----</span></div>
                        <div id="ss-r0" style="padding:5px 8px;margin-bottom:4px;border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:10px;color:var(--text-dim);opacity:0.4;transition:all 0.4s">GET /posts</div>
                        <div id="ss-r1" style="padding:5px 8px;border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:10px;color:var(--text-dim);opacity:0.4;transition:all 0.4s">POST /posts</div>
                        <div style="margin-top:8px;font-size:9px;color:var(--text-muted)">内存仓库 const posts = {}</div>
                        <div id="ss-store" style="margin-top:4px;min-height:40px;border:1px dashed var(--border);border-radius:5px;padding:4px;font-family:var(--mono);font-size:9px;color:var(--text-dim)"></div>
                    </div>
                    <div id="ss-comments" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:12px;transition:all 0.5s">
                        <div style="font-size:12px;color:var(--purple);font-weight:bold;text-align:center;margin-bottom:6px">💬 Comments Service</div>
                        <div style="text-align:center;font-size:9px;color:var(--text-muted);margin-bottom:8px">独立 Express 应用 · 端口 4001</div>
                        <div style="padding:5px 8px;margin-bottom:4px;border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:10px;color:var(--text-dim)">GET /posts/:id/comments</div>
                        <div style="padding:5px 8px;border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:10px;color:var(--text-dim)">POST /posts/:id/comments</div>
                        <div style="margin-top:8px;font-size:9px;color:var(--text-muted)">独立内存数据 commentsByPostId</div>
                        <div style="margin-top:8px;font-size:9px;color:var(--text-muted);text-align:center">🔒 与 Posts 互不共享数据</div>
                    </div>
                </div>
                <div id="ss-pipe" style="position:relative;height:24px;margin-top:10px"></div>
                <div id="ss-status" style="margin-top:4px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① Posts Service 是一个独立 Express 应用：require express、crypto.randomBytes、body-parser', 'info');
        codeHL([3, 5]);
        if ($('ss-posts')) $('ss-posts').style.borderColor = 'var(--blue)';
    }, 600);

    State.setTimeout(function () {
        explain('② 创建 app 并 app.use(body-parser.json()) 解析 JSON 请求体', 'info');
        codeHL([7, 8]);
        if ($('ss-store')) $('ss-store').textContent = '{}  ← 内存仓库已就绪';
    }, 2000);

    State.setTimeout(function () {
        explain('③ 内存仓库 const posts = {}：本服务独占的数据，重启即丢（玩具项目可接受）', 'info');
        codeHL(10);
        if ($('ss-r0')) { $('ss-r0').style.opacity = '1'; $('ss-r0').style.borderColor = 'var(--blue)'; $('ss-r0').style.color = 'var(--text)'; }
    }, 3400);

    State.setTimeout(function () {
        explain('④ GET /posts 列出本服务所有帖子；POST /posts 用 randomBytes(4) 生成 id 后存进内存', 'info');
        codeHL([16, 21]);
        if ($('ss-r1')) { $('ss-r1').style.opacity = '1'; $('ss-r1').style.borderColor = 'var(--blue)'; $('ss-r1').style.color = 'var(--text)'; }
    }, 4800);

    State.setTimeout(function () {
        explain('⑤ 演示一次 POST /posts：body 带 title，服务端生成 id 存仓库，返回 201', 'info');
        codeHL([17, 20]);
        flyBall($('ss-pipe'), { dir: 'l2r', label: 'POST', color: 'var(--blue)', dur: '1s' });
        State.setTimeout(function () {
            if ($('ss-store')) $('ss-store').innerHTML = '{ "9f2a3c": { id:"9f2a3c", title:"my post" } }';
            if ($('ss-status')) { $('ss-status').textContent = '✓ 201 Created · 帖子已存入 Posts 的内存仓库'; $('ss-status').style.color = 'var(--green)'; }
        }, 700);
    }, 6200);

    State.setTimeout(function () {
        explain('⑥ app.listen(4000)：Posts 监听 4000；Comments 是另一个 Express 应用监听 4001', 'info');
        codeHL([23, 25]);
        if ($('ss-port')) { $('ss-port').textContent = '4000'; $('ss-port').style.color = 'var(--blue)'; }
        if ($('ss-comments')) $('ss-comments').style.borderColor = 'var(--purple)';
    }, 8000);

    State.setTimeout(function () {
        explain('✓ 拆分完成：两个服务各跑各的端口、各管各的内存数据 —— 这就是「每个服务独立拥有数据」铁律', 'success');
        codeHL([27, 28]);
        State.setRunning(mod, false);
    }, 9600);
};

/* ═══════════════════════ 003 同步通信与直连耦合 ═══════════════════════ */
S.syncCommunication = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔗 同步通信与直连耦合 =====', 'info');
    explain('Posts Service 直接 HTTP 调 Comments Service 要数据：直观，但产生强依赖', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                    <div style="text-align:center"><div style="font-size:24px">💻</div><div style="font-size:9px;color:var(--text-muted)">浏览器</div></div>
                    <div id="sc-pipe0" style="position:relative;flex:1;height:26px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="sc-a" style="text-align:center;padding:10px 8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:22px">📝</div><div style="font-size:10px;color:var(--text)">Posts (A)</div><div style="font-size:8px;color:var(--text-muted)">:4000</div></div>
                    <div id="sc-pipe1" style="position:relative;flex:1;height:26px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="sc-b" style="text-align:center;padding:10px 8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:22px">💬</div><div style="font-size:10px;color:var(--text)">Comments (B)</div><div style="font-size:8px;color:var(--text-muted)">:4001</div></div>
                </div>
                <div id="sc-flow" style="margin-top:14px;font-size:10px;color:var(--text-muted);min-height:18px;text-align:center"></div>
                <div id="sc-cost" style="margin-top:10px;display:flex;flex-direction:column;gap:5px">
                    <div id="sc-c0" style="padding:6px 8px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:10px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">① 强依赖：B 挂了，A 的请求也 fail</div>
                    <div id="sc-c1" style="padding:6px 8px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:10px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">② 多一次往返：B 变慢，整体响应被拖慢</div>
                    <div id="sc-c2" style="padding:6px 8px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:10px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">③ 依赖蔓延：B 又调 C、D… 形成请求「网」</div>
                </div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 浏览器请求 GET /posts，Posts(A) 想返回「帖子+评论」，但评论数据在 Comments(B) 手里', 'info');
        codeHL(5);
        if ($('sc-a')) { $('sc-a').style.borderColor = 'var(--blue)'; $('sc-a').style.background = 'rgba(0,229,255,0.06)'; }
        flyBall($('sc-pipe0'), { dir: 'l2r', label: 'GET', color: 'var(--blue)', dur: '0.9s' });
        if ($('sc-flow')) $('sc-flow').textContent = '浏览器 → A：GET /posts';
    }, 600);

    State.setTimeout(function () {
        explain('② 同步直连：A 遍历每个帖子，直接 await axios.get 调 B 要评论（A 主动发 HTTP 请求给 B）', 'info');
        codeHL([10, 12]);
        if ($('sc-b')) { $('sc-b').style.borderColor = 'var(--purple)'; $('sc-b').style.background = 'rgba(168,85,247,0.06)'; }
        flyBall($('sc-pipe1'), { dir: 'l2r', label: 'GET', color: 'var(--purple)', dur: '0.9s' });
        if ($('sc-flow')) $('sc-flow').textContent = 'A → B：GET /posts/:id/comments（服务间直连）';
    }, 2200);

    State.setTimeout(function () {
        explain('③ B 回复评论，A 把评论拼进帖子再整包返回浏览器 —— 概念上很直观', 'info');
        codeHL([13, 16]);
        flyBall($('sc-pipe1'), { dir: 'r2l', label: '✓', color: 'var(--green)', dur: '0.9s' });
        State.setTimeout(function () {
            flyBall($('sc-pipe0'), { dir: 'r2l', label: '✓', color: 'var(--green)', dur: '0.9s' });
            if ($('sc-flow')) { $('sc-flow').textContent = '✓ A 组装「帖子+评论」整包返回浏览器'; $('sc-flow').style.color = 'var(--green)'; }
        }, 950);
    }, 3800);

    State.setTimeout(function () {
        explain('④ 现在的痛点：直连让 A 强依赖 B。模拟 B 突然宕机 ——', 'warn');
        codeHL([19, 20]);
        if ($('sc-b')) { $('sc-b').style.borderColor = 'var(--red)'; $('sc-b').style.background = 'rgba(239,68,68,0.15)'; $('sc-b').style.opacity = '0.5'; }
        if ($('sc-c0')) { $('sc-c0').style.opacity = '1'; $('sc-c0').style.borderLeftColor = 'var(--red)'; $('sc-c0').style.color = 'var(--text)'; }
    }, 5800);

    State.setTimeout(function () {
        explain('　• A → B 的请求 fail，连带 A 自己的请求也 fail：既看不到评论，连帖子都返回不了', 'error');
        codeHL(21);
        flyBall($('sc-pipe1'), { dir: 'l2r', label: '✗', color: 'var(--red)', dur: '0.9s' });
        State.setTimeout(function () {
            if ($('sc-a')) { $('sc-a').style.borderColor = 'var(--red)'; $('sc-a').style.background = 'rgba(239,68,68,0.1)'; }
            flyBall($('sc-pipe0'), { dir: 'r2l', label: '500', color: 'var(--red)', dur: '0.9s' });
            if ($('sc-flow')) { $('sc-flow').textContent = '✗ B 挂 → A 挂 → 浏览器拿到 500（耦合崩溃）'; $('sc-flow').style.color = 'var(--red)'; }
        }, 950);
    }, 7400);

    State.setTimeout(function () {
        explain('⑤ 另外两个代价：往返叠加延迟、依赖随服务增多急剧蔓延成「请求网」', 'warn');
        codeHL([22, 23]);
        if ($('sc-c1')) { $('sc-c1').style.opacity = '1'; $('sc-c1').style.borderLeftColor = 'var(--yellow)'; $('sc-c1').style.color = 'var(--text)'; }
        if ($('sc-c2')) { $('sc-c2').style.opacity = '1'; $('sc-c2').style.borderLeftColor = 'var(--yellow)'; $('sc-c2').style.color = 'var(--text)'; }
    }, 9400);

    State.setTimeout(function () {
        explain('✓ 结论：同步直连实现简单，但强依赖让系统脆弱，依赖链越长越危险 —— 这是异步事件方案要解决的', 'success');
        codeHL([1, 2]);
        State.setRunning(mod, false);
    }, 11000);
};

/* ═══════════════════════ 004 CORS 跨域处理 ═══════════════════════ */
S.corsErrors = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🛡️ CORS 跨域处理 =====', 'info');
    explain('浏览器同源策略拦截跨源请求 → 后端用 cors 中间件返回响应头放行', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                    <div style="text-align:center"><div style="font-size:24px">🌐</div><div style="font-size:10px;color:var(--text)">React 前端</div><div style="font-size:8px;color:var(--text-muted)">localhost:3000</div></div>
                    <div id="co-pipe" style="position:relative;flex:1;height:30px;background:rgba(0,0,0,0.25);border-radius:4px;margin:0 6px"></div>
                    <div id="co-gate" style="text-align:center;padding:6px 4px;border:1px dashed var(--text-muted);border-radius:8px;transition:all 0.5s"><div style="font-size:20px">🚧</div><div style="font-size:8px;color:var(--text-muted)">同源策略</div></div>
                    <div id="co-pipe2" style="position:relative;flex:1;height:30px;background:rgba(0,0,0,0.25);border-radius:4px;margin:0 6px"></div>
                    <div id="co-srv" style="text-align:center;padding:10px 8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:22px">📝</div><div style="font-size:10px;color:var(--text)">Posts API</div><div style="font-size:8px;color:var(--text-muted)">localhost:4000</div></div>
                </div>
                <div id="co-flow" style="margin-top:14px;text-align:center;font-size:10px;color:var(--text-muted);min-height:18px"></div>
                <div id="co-header" style="margin-top:8px;text-align:center;font-family:var(--mono);font-size:10px;color:var(--text-dim);min-height:16px"></div>
                <div id="co-note" style="margin-top:8px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 前端在 localhost:3000，向 localhost:4000 的 Posts API 发请求 —— 端口不同 = 不同源', 'info');
        codeHL([2, 4]);
        if ($('co-srv')) $('co-srv').style.borderColor = 'var(--blue)';
        flyBall($('co-pipe'), { dir: 'l2r', label: 'POST', color: 'var(--blue)', dur: '0.9s' });
        if ($('co-flow')) $('co-flow').textContent = '3000 → 4000：POST /posts（跨源请求）';
    }, 600);

    State.setTimeout(function () {
        explain('② 同源策略 (Same-Origin Policy) 拦截：浏览器自动阻止该跨源请求发出', 'warn');
        codeHL(4);
        if ($('co-gate')) { $('co-gate').style.borderColor = 'var(--red)'; $('co-gate').style.background = 'rgba(239,68,68,0.12)'; }
        flyBall($('co-pipe'), { dir: 'l2r', label: '✗', color: 'var(--red)', dur: '0.7s' });
        if ($('co-flow')) { $('co-flow').textContent = '🚧 CORS 拦截 → 请求被浏览器挡下'; $('co-flow').style.color = 'var(--red)'; }
    }, 2400);

    State.setTimeout(function () {
        explain('③ 关键认知：浏览器侧无解 —— 改 React 代码或加配置都没用，必须由「被请求的服务器」放行', 'warn');
        codeHL([6, 7]);
        if ($('co-note')) { $('co-note').textContent = '⚠️ 不能在前端解决，必须改服务端'; $('co-note').style.color = 'var(--yellow)'; }
    }, 4200);

    State.setTimeout(function () {
        explain('④ 服务端解决：npm install cors（posts 与 comments 两个服务都装），再 app.use(cors())', 'info');
        codeHL([9, 10]);
        if ($('co-srv')) { $('co-srv').style.borderColor = 'var(--green)'; $('co-srv').style.background = 'rgba(34,197,94,0.08)'; }
    }, 6000);

    State.setTimeout(function () {
        explain('⑤ cors 作为中间件挂上，给响应加 Access-Control-Allow-Origin 头', 'info');
        codeHL(15);
        if ($('co-header')) { $('co-header').textContent = 'Access-Control-Allow-Origin: *'; $('co-header').style.color = 'var(--green)'; }
        if ($('co-gate')) { $('co-gate').style.borderColor = 'var(--green)'; $('co-gate').style.background = 'rgba(34,197,94,0.1)'; }
    }, 7800);

    State.setTimeout(function () {
        explain('⑥ 放行后再发请求：浏览器校验响应头通过 → 拿到 201，帖子创建成功', 'info');
        codeHL([18, 20]);
        flyBall($('co-pipe'), { dir: 'l2r', label: 'POST', color: 'var(--blue)', dur: '0.8s' });
        State.setTimeout(function () {
            flyBall($('co-pipe2'), { dir: 'l2r', label: 'POST', color: 'var(--blue)', dur: '0.8s' });
        }, 400);
        State.setTimeout(function () {
            flyBall($('co-pipe2'), { dir: 'r2l', label: '201', color: 'var(--green)', dur: '0.8s' });
            flyBall($('co-pipe'), { dir: 'r2l', label: '201', color: 'var(--green)', dur: '0.8s' });
            if ($('co-flow')) { $('co-flow').textContent = '✓ 201 Created · 跨域请求成功通过'; $('co-flow').style.color = 'var(--green)'; }
        }, 1200);
    }, 9600);

    State.setTimeout(function () {
        explain('✓ 完成：CORS 报错只能在服务端用 cors 中间件加响应头解决；新增服务从一开始就挂 cors 避免再踩坑', 'success');
        codeHL(21);
        State.setRunning(mod, false);
    }, 12000);
};

/* ═══════════════════════ 005 请求最小化的困境 ═══════════════════════ */
S.requestMinimization = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📉 请求最小化的困境 =====', 'info');
    explain('渲染一页要向多服务串行发多个请求；服务越多，请求数与依赖爆炸式增长', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:flex-start;gap:10px">
                    <div style="text-align:center;min-width:70px"><div style="font-size:24px">💻</div><div style="font-size:9px;color:var(--text-muted)">前端</div>
                        <div style="margin-top:8px;font-size:9px;color:var(--text-muted)">请求计数</div>
                        <div id="rm-count" style="font-family:var(--mono);font-size:22px;color:var(--blue);font-weight:bold">0</div>
                    </div>
                    <div style="flex:1">
                        <div id="rm-step" style="font-size:10px;color:var(--text-muted);min-height:16px;margin-bottom:6px"></div>
                        <div id="rm-reqs" style="display:flex;flex-direction:column;gap:4px"></div>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:6px;min-width:84px">
                        <div id="rm-posts" style="text-align:center;padding:6px;border:1px solid var(--border);border-radius:7px"><div style="font-size:16px">📝</div><div style="font-size:9px;color:var(--text)">Posts</div></div>
                        <div id="rm-comments" style="text-align:center;padding:6px;border:1px solid var(--border);border-radius:7px"><div style="font-size:16px">💬</div><div style="font-size:9px;color:var(--text)">Comments</div></div>
                    </div>
                </div>
                <div id="rm-cmp" style="margin-top:12px;display:grid;grid-template-columns:1fr 1fr;gap:10px">
                    <div id="rm-syncbox" style="padding:8px;border:1px solid var(--border);border-radius:8px;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--yellow);font-weight:bold;text-align:center">方案 A · 同步直连</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:4px">Posts 替前端聚合 → 引入依赖、整体挂、延迟叠加</div>
                    </div>
                    <div id="rm-asyncbox" style="padding:8px;border:1px solid var(--border);border-radius:8px;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--green);font-weight:bold;text-align:center">方案 B · 异步事件 + Query</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:4px">各服务 emit 事件，Query 预拼数据 → 前端只查 1 次</div>
                    </div>
                </div>
            </div>`;
    }

    var count = 0;
    function bump() { count++; if ($('rm-count')) $('rm-count').textContent = count; }
    function addReq(text, color) {
        var box = $('rm-reqs');
        if (!box) return;
        var d = document.createElement('div');
        d.style.cssText = 'padding:4px 7px;border:1px solid ' + color + ';border-radius:5px;font-family:var(--mono);font-size:9px;color:var(--text);background:rgba(255,255,255,0.03)';
        d.textContent = text;
        box.appendChild(d);
    }

    State.setTimeout(function () {
        explain('① 第 1 步：前端拿所有帖子 GET :4000/posts → 返回 [post1, post2, post3]', 'info');
        codeHL([4, 5]);
        if ($('rm-posts')) { $('rm-posts').style.borderColor = 'var(--blue)'; $('rm-posts').style.background = 'rgba(0,229,255,0.06)'; }
        addReq('GET :4000/posts  → [p1, p2, p3]', 'var(--blue)');
        bump();
        if ($('rm-step')) $('rm-step').textContent = '1 次请求拿到 3 个帖子…但评论还没有';
    }, 600);

    State.setTimeout(function () {
        explain('② 第 2~N 步：每个帖子都要再发一次请求拿评论 —— 经典的 N+1 问题', 'warn');
        codeHL([7, 10]);
        if ($('rm-comments')) { $('rm-comments').style.borderColor = 'var(--purple)'; $('rm-comments').style.background = 'rgba(168,85,247,0.06)'; }
        ['post1', 'post2', 'post3'].forEach(function (p, i) {
            State.setTimeout(function () {
                addReq('GET :4001/posts/' + p + '/comments', 'var(--purple)');
                bump();
                flyBall($('rm-comments'), { dir: 'l2r', label: '?', color: 'var(--purple)', dur: '0.6s' });
            }, i * 600);
        });
    }, 2200);

    State.setTimeout(function () {
        explain('③ 3 个帖子 = 1 + 3 = 4 次请求；帖子越多、服务越多，请求数线性甚至爆炸式增长', 'error');
        codeHL(11);
        if ($('rm-count')) { $('rm-count').style.color = 'var(--red)'; }
        if ($('rm-step')) { $('rm-step').textContent = '⚠️ 共 4 次请求！N 个帖子 = N+1 次，极其低效'; $('rm-step').style.color = 'var(--red)'; }
    }, 4600);

    State.setTimeout(function () {
        explain('④ 目标：把这一切压成「一次请求」就拿到全部帖子 + 评论', 'info');
        codeHL(13);
        if ($('rm-step')) { $('rm-step').textContent = '🎯 目标：1 次请求拿到帖子 + 全部评论'; $('rm-step').style.color = 'var(--blue)'; }
    }, 6200);

    State.setTimeout(function () {
        explain('⑤ 方案 A 同步直连：让 Posts 替前端聚合 → 但引入服务间依赖、整体挂、延迟叠加，服务变多即失控', 'warn');
        codeHL([15, 17]);
        if ($('rm-syncbox')) { $('rm-syncbox').style.opacity = '1'; $('rm-syncbox').style.borderColor = 'var(--yellow)'; }
    }, 7800);

    State.setTimeout(function () {
        explain('⑥ 方案 B 异步事件：各服务 emit 事件，Query 物化视图服务预拼好数据，前端只查 Query 一次且互不依赖', 'info');
        codeHL([19, 21]);
        if ($('rm-asyncbox')) { $('rm-asyncbox').style.opacity = '1'; $('rm-asyncbox').style.borderColor = 'var(--green)'; $('rm-asyncbox').style.background = 'rgba(34,197,94,0.06)'; }
    }, 9400);

    State.setTimeout(function () {
        explain('✓ 完成：同步直连扩展时请求数与依赖爆炸，正是这个根因催生了下一模块「事件驱动架构」', 'success');
        codeHL(22);
        State.setRunning(mod, false);
    }, 11000);
};

})(window.Simulators);
