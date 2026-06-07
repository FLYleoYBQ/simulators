/**
 * 模块二 · 事件驱动架构 —— 动画模拟器
 * 知识点: asyncEventSolution / eventBus / emitReceive /
 *         queryService / moderationFlow / eventSync
 *
 * 画事件流动机制本身：服务 emit → event bus 接收 → 广播给所有订阅者（含发出者自己）。
 * 每步用 codeHL 点亮 codes/code-2-events.js 对应行（行号不越界）。
 * 素材忠实取材自第 02 章字幕（018/020/022/025/026/033/040/042）。
 */
(function (S) {

    // ───────── 公共可视化助手（在 hub-spoke 舞台上画事件流动） ─────────

    // 在舞台里造一个「事件令牌」，可沿 left/top 过渡移动（代表一条 event 在网络中流动）
    function spawnToken(host, x, y, label, color) {
        if (!host) return null;
        const t = Utils.create('div');
        t.className = 'evt-token';
        t.textContent = label;
        t.style.cssText =
            'position:absolute;left:' + x + 'px;top:' + y + 'px;' +
            'transform:translate(-50%,-50%);padding:2px 7px;border-radius:11px;' +
            'font-size:9px;font-weight:bold;color:#001018;background:' + color + ';' +
            'box-shadow:0 0 10px ' + color + ';white-space:nowrap;z-index:6;' +
            'transition:left 0.55s ease-in-out,top 0.55s ease-in-out,opacity 0.4s';
        host.appendChild(t);
        return t;
    }
    function moveToken(t, x, y) { if (t) { t.style.left = x + 'px'; t.style.top = y + 'px'; } }
    function fadeToken(t) { if (t) { t.style.opacity = '0'; } }

    // 点亮 / 熄灭一个节点盒子
    function litNode(el, color) {
        if (!el) return;
        el.style.borderColor = color;
        el.style.background = 'rgba(255,255,255,0.06)';
        el.style.boxShadow = '0 0 14px ' + color;
    }
    function dimNode(el) {
        if (!el) return;
        el.style.boxShadow = 'none';
        el.style.background = 'rgba(0,0,0,0.3)';
    }

    // 一个标准 hub-spoke 舞台：中间 Event Bus，四角四个服务
    // 各节点中心坐标（供令牌流动使用）
    const HUB = {
        bus: [260, 148], posts: [66, 53], comments: [454, 53],
        query: [66, 267], moderation: [454, 267]
    };
    function hubStageHTML(opts) {
        opts = opts || {};
        const showMod = opts.moderation;
        return '' +
            '<div style="padding:10px;width:100%">' +
            '<div style="text-align:center;font-size:12px;color:var(--blue);font-weight:bold;margin-bottom:6px">' + (opts.title || 'Event Bus 广播机制') + '</div>' +
            '<div id="eb-stage" style="position:relative;width:520px;height:300px;margin:0 auto">' +
            // 连线（spoke）—— 用细线表示 bus 与各服务的双向通道
            '<div id="wire-posts" style="position:absolute;left:66px;top:53px;width:194px;height:95px;border-right:1px dashed var(--border);border-bottom:1px dashed var(--border);border-bottom-right-radius:8px;opacity:0.5;transition:all 0.4s"></div>' +
            '<div id="wire-comments" style="position:absolute;left:260px;top:53px;width:194px;height:95px;border-left:1px dashed var(--border);border-bottom:1px dashed var(--border);border-bottom-left-radius:8px;opacity:0.5;transition:all 0.4s"></div>' +
            '<div id="wire-query" style="position:absolute;left:66px;top:148px;width:194px;height:119px;border-right:1px dashed var(--border);border-top:1px dashed var(--border);border-top-right-radius:8px;opacity:0.5;transition:all 0.4s"></div>' +
            '<div id="wire-moderation" style="position:absolute;left:260px;top:148px;width:194px;height:119px;border-left:1px dashed var(--border);border-top:1px dashed var(--border);border-top-left-radius:8px;opacity:' + (showMod ? '0.5' : '0.12') + ';transition:all 0.4s"></div>' +
            // Event Bus 中心
            '<div id="eb-bus" style="position:absolute;left:200px;top:123px;width:120px;height:50px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid var(--purple);border-radius:10px;background:rgba(168,85,247,0.1);transition:all 0.4s"><div style="font-size:13px">📡</div><div style="font-size:10px;color:var(--purple);font-weight:bold">Event Bus</div><div style="font-size:8px;color:var(--text-muted)">:4005</div></div>' +
            // 四个服务节点
            '<div id="eb-posts" style="position:absolute;left:20px;top:30px;width:92px;text-align:center;padding:6px;border:1px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.3);transition:all 0.4s"><div style="font-size:13px">📝</div><div style="font-size:10px;color:var(--text)">Posts</div><div style="font-size:8px;color:var(--text-muted)">:4000</div></div>' +
            '<div id="eb-comments" style="position:absolute;left:408px;top:30px;width:92px;text-align:center;padding:6px;border:1px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.3);transition:all 0.4s"><div style="font-size:13px">💬</div><div style="font-size:10px;color:var(--text)">Comments</div><div style="font-size:8px;color:var(--text-muted)">:4001</div></div>' +
            '<div id="eb-query" style="position:absolute;left:20px;top:244px;width:92px;text-align:center;padding:6px;border:1px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.3);transition:all 0.4s"><div style="font-size:13px">🔎</div><div style="font-size:10px;color:var(--text)">Query</div><div style="font-size:8px;color:var(--text-muted)">:4002</div></div>' +
            '<div id="eb-moderation" style="position:absolute;left:408px;top:244px;width:92px;text-align:center;padding:6px;border:1px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.3);opacity:' + (showMod ? '1' : '0.3') + ';transition:all 0.4s"><div style="font-size:13px">🛡️</div><div style="font-size:10px;color:var(--text)">Moderation</div><div style="font-size:8px;color:var(--text-muted)">:4003</div></div>' +
            '</div>' +
            '<div id="eb-status" style="margin-top:6px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>' +
            '</div>';
    }

    // 广播：从 bus 中心向多个订阅者同时发令牌（核心：一进多出）
    function broadcast(stage, State, targets, label, color, onEachLit, delayBase) {
        const [bx, by] = HUB.bus;
        targets.forEach(function (key, i) {
            State.setTimeout(function () {
                const tk = spawnToken(stage, bx, by, label, color);
                State.setTimeout(function () {
                    const c = HUB[key];
                    moveToken(tk, c[0], c[1]);
                }, 30);
                State.setTimeout(function () {
                    litNode(Utils.$('eb-' + key), color);
                    fadeToken(tk);
                    if (onEachLit) onEachLit(key);
                }, 620);
            }, (delayBase || 0) + i * 120);
        });
    }

/* ═══════════════════════ 001 异步事件方案 ═══════════════════════ */
S.asyncEventSolution = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 📡 异步事件方案 =====', 'info');
    explain('服务不再互相直接询问，改成往 Event Bus 广播事件，订阅者各取所需 —— 从根上解耦', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:10px;width:100%">
                <div style="display:grid;grid-template-columns:1.25fr 1fr;gap:12px;align-items:start">
                    <div>
                        <div style="text-align:center;font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:6px">同步直连 → 异步事件广播</div>
                        <div id="ae-stage" style="position:relative;width:300px;height:280px;margin:0 auto">
                            <div id="ae-arrow1" style="position:absolute;left:70px;top:58px;width:120px;height:2px;background:var(--border);transition:all 0.5s"></div>
                            <div id="ae-arrow2" style="position:absolute;left:70px;top:62px;width:120px;height:2px;background:var(--border);transition:all 0.5s"></div>
                            <div id="ae-bus" style="position:absolute;left:100px;top:120px;width:100px;height:44px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid var(--border);border-radius:10px;background:rgba(0,0,0,0.3);opacity:0.3;transition:all 0.5s"><div style="font-size:12px">📡</div><div style="font-size:9px;color:var(--purple);font-weight:bold">Event Bus</div></div>
                            <div id="ae-posts" style="position:absolute;left:18px;top:30px;width:84px;text-align:center;padding:5px;border:1px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.3);transition:all 0.5s"><div style="font-size:12px">📝</div><div style="font-size:9px;color:var(--text)">Posts</div></div>
                            <div id="ae-comments" style="position:absolute;left:198px;top:30px;width:84px;text-align:center;padding:5px;border:1px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.3);transition:all 0.5s"><div style="font-size:12px">💬</div><div style="font-size:9px;color:var(--text)">Comments</div></div>
                            <div id="ae-query" style="position:absolute;left:108px;top:232px;width:84px;text-align:center;padding:5px;border:1px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.3);opacity:0.3;transition:all 0.5s"><div style="font-size:12px">🔎</div><div style="font-size:9px;color:var(--text)">Query</div></div>
                        </div>
                    </div>
                    <div style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px">
                        <div style="font-size:11px;color:var(--green);font-weight:bold;margin-bottom:6px">Query 物化视图（页面形状）</div>
                        <div id="ae-view" style="font-family:var(--mono);font-size:10px;color:var(--text-dim);min-height:200px">posts = {}</div>
                    </div>
                </div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 旧·同步直连：前端要渲染页面，得分别问 Posts、Comments，服务越多请求与依赖越爆炸', 'warn');
        codeHL([4, 6]);
        if ($('ae-arrow1')) { $('ae-arrow1').style.background = 'var(--red)'; }
        if ($('ae-arrow2')) { $('ae-arrow2').style.background = 'var(--red)'; }
        if ($('ae-posts')) litNode($('ae-posts'), 'var(--red)');
        if ($('ae-comments')) litNode($('ae-comments'), 'var(--red)');
    }, 600);

    State.setTimeout(function () {
        explain('② 新思路：引入 event broker（Event Bus）。服务把「发生了什么」广播出去，不再互相直接调用', 'info');
        codeHL([8, 10]);
        if ($('ae-arrow1')) { $('ae-arrow1').style.opacity = '0'; }
        if ($('ae-arrow2')) { $('ae-arrow2').style.opacity = '0'; }
        if ($('ae-bus')) { $('ae-bus').style.opacity = '1'; litNode($('ae-bus'), 'var(--purple)'); }
        if ($('ae-query')) { $('ae-query').style.opacity = '1'; }
        if ($('ae-posts')) { dimNode($('ae-posts')); $('ae-posts').style.borderColor = 'var(--border)'; }
        if ($('ae-comments')) { dimNode($('ae-comments')); $('ae-comments').style.borderColor = 'var(--border)'; }
    }, 2200);

    State.setTimeout(function () {
        explain('③ Posts 创建帖子 → emit 一个 PostCreated 事件丢给 Event Bus', 'info');
        codeHL([12, 16]);
        const stage = $('ae-stage');
        if (stage) {
            const tk = spawnToken(stage, 60, 47, 'PostCreated', 'var(--blue)');
            State.setTimeout(function () { moveToken(tk, 150, 142); }, 40);
            State.setTimeout(function () { fadeToken(tk); litNode($('ae-bus'), 'var(--blue)'); }, 640);
        }
        if ($('ae-posts')) litNode($('ae-posts'), 'var(--blue)');
    }, 3800);

    State.setTimeout(function () {
        explain('④ Event Bus 把这条事件广播给所有订阅者（这里 Query 关心它）', 'info');
        codeHL([18, 19]);
        const stage = $('ae-stage');
        if (stage) {
            const tk = spawnToken(stage, 150, 142, 'PostCreated', 'var(--blue)');
            State.setTimeout(function () { moveToken(tk, 150, 247); }, 40);
            State.setTimeout(function () { fadeToken(tk); litNode($('ae-query'), 'var(--blue)'); }, 640);
        }
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ Query 订阅事件，把帖子组装成「页面需要的形状」，comments 先给空数组', 'info');
        codeHL([21, 29]);
        if ($('ae-view')) {
            $('ae-view').innerHTML =
                'posts = {<br>&nbsp;&nbsp;<span style="color:var(--blue)">"ba1jp5"</span>: {<br>' +
                '&nbsp;&nbsp;&nbsp;&nbsp;id: "ba1jp5",<br>' +
                '&nbsp;&nbsp;&nbsp;&nbsp;title: "new post",<br>' +
                '&nbsp;&nbsp;&nbsp;&nbsp;<span style="color:var(--yellow)">comments: []</span><br>' +
                '&nbsp;&nbsp;}<br>}';
        }
    }, 7000);

    State.setTimeout(function () {
        explain('⑥ 之后某人评论 → Comments emit CommentCreated → 经 Bus → Query 找到 postId 把评论塞进数组', 'info');
        codeHL([31, 36]);
        const stage = $('ae-stage');
        if (stage) {
            const tk = spawnToken(stage, 240, 47, 'CommentCreated', 'var(--green)');
            if ($('ae-comments')) litNode($('ae-comments'), 'var(--green)');
            State.setTimeout(function () { moveToken(tk, 150, 142); }, 40);
            State.setTimeout(function () {
                moveToken(tk, 150, 247);
                litNode($('ae-bus'), 'var(--green)');
            }, 640);
            State.setTimeout(function () {
                fadeToken(tk);
                litNode($('ae-query'), 'var(--green)');
                if ($('ae-view')) {
                    $('ae-view').innerHTML =
                        'posts = {<br>&nbsp;&nbsp;<span style="color:var(--blue)">"ba1jp5"</span>: {<br>' +
                        '&nbsp;&nbsp;&nbsp;&nbsp;id: "ba1jp5",<br>' +
                        '&nbsp;&nbsp;&nbsp;&nbsp;title: "new post",<br>' +
                        '&nbsp;&nbsp;&nbsp;&nbsp;<span style="color:var(--green)">comments: [<br>' +
                        '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{ id:"tj56", content:"a comment" }<br>' +
                        '&nbsp;&nbsp;&nbsp;&nbsp;]</span><br>' +
                        '&nbsp;&nbsp;}<br>}';
                }
            }, 1240);
        }
    }, 8600);

    State.setTimeout(function () {
        explain('✓ 优点：Query 不依赖任何服务、别人宕机它照常工作、前端一次请求拿全部数据；代价：数据重复 + 理解成本高', 'success');
        codeHL([38, 40]);
        if ($('ae-view')) $('ae-view').style.borderLeft = '2px solid var(--green)';
        State.setRunning(mod, false);
    }, 10600);
};


/* ═══════════════════════ 002 手写 Event Bus ═══════════════════════ */
S.eventBus = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 📡 手写 Event Bus =====', 'info');
    explain('极简 Express 当广播站：收到 POST /events 就原样转发给所有服务（含发出者自己）', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = hubStageHTML({ title: 'Event Bus · 收一份 → 群发所有服务', moderation: false });
    }

    function spawn(label, color) { return spawnToken($('eb-stage'), HUB.posts[0], HUB.posts[1], label, color); }

    State.setTimeout(function () {
        explain('① Event Bus 本质就是个普通 Express 应用：引入 express / body-parser / axios', 'info');
        codeHL([4, 9]);
        litNode($('eb-bus'), 'var(--purple)');
        if ($('eb-status')) $('eb-status').textContent = '一个监听 :4005 的极简 Express 应用';
    }, 600);

    State.setTimeout(function () {
        explain('② Posts 服务把一条事件 POST 给 /events —— bus 把请求体当作 event（结构任意）', 'info');
        codeHL([12, 13]);
        litNode($('eb-posts'), 'var(--blue)');
        const tk = spawn('event', 'var(--blue)');
        State.setTimeout(function () { moveToken(tk, HUB.bus[0], HUB.bus[1]); }, 40);
        State.setTimeout(function () { fadeToken(tk); litNode($('eb-bus'), 'var(--blue)'); }, 640);
    }, 2200);

    State.setTimeout(function () {
        explain('③ 核心：bus 把这条事件原样转发给所有服务 —— 一进多出的广播（axios.post 到每个 /events）', 'info');
        codeHL([15, 17]);
        broadcast($('eb-stage'), State, ['posts', 'comments', 'query'], 'event', 'var(--blue)', function (key) {
            if ($('eb-status')) $('eb-status').textContent = '已转发给 ' + key;
        }, 0);
    }, 3800);

    State.setTimeout(function () {
        explain('④ 注意「连发出者自己」：原本 emit 事件的 Posts 服务也会收到这条事件的副本', 'warn');
        codeHL(15);
        if ($('eb-posts')) $('eb-posts').style.borderColor = 'var(--yellow)';
        if ($('eb-status')) $('eb-status').textContent = '⚠️ Posts 自己也收到了广播回来的同一事件';
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ 转发完 res.send({status:"OK"}) 告诉发出者收到了；app.listen(4005) 启动', 'info');
        codeHL([19, 23]);
        if ($('eb-status')) $('eb-status').textContent = 'res.send({ status: "OK" })';
    }, 7000);

    State.setTimeout(function () {
        explain('✓ 隐患：这里假设三个 POST 都成功，没有失败处理 —— 服务宕机就会漏事件（后面专门解决）', 'success');
        codeHL([26, 28]);
        if ($('eb-status')) { $('eb-status').textContent = '本质：收一份事件 → 回声给所有服务'; $('eb-status').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 8600);
};

/* ═══════════════════════ 003 emit 与 receive 事件 ═══════════════════════ */
S.emitReceive = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 📤 emit 与 receive 事件 =====', 'info');
    explain('发布端创建资源后 emit 事件 POST 给 bus；接收端开 /events 路由 receive，含发出者自己', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = hubStageHTML({ title: 'emit（发布端） + receive（接收端）两端', moderation: false }) +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;max-width:520px;margin:8px auto 0">' +
            '<div id="er-emit" style="border:1px solid var(--border);border-radius:6px;padding:6px;font-size:9px;color:var(--text-dim)"><b style="color:var(--blue)">emit 端</b><div id="er-emit-body" style="font-family:var(--mono);margin-top:3px;min-height:30px">等待创建资源…</div></div>' +
            '<div id="er-recv" style="border:1px solid var(--border);border-radius:6px;padding:6px;font-size:9px;color:var(--text-dim)"><b style="color:var(--green)">receive 端</b><div id="er-recv-body" style="font-family:var(--mono);margin-top:3px;min-height:30px">/events 待命…</div></div>' +
            '</div>';
    }

    State.setTimeout(function () {
        explain('① 发布端 Posts：app.post("/posts") 创建帖子，先存进自己的数据 posts[id]', 'info');
        codeHL([4, 8]);
        litNode($('eb-posts'), 'var(--blue)');
        if ($('er-emit-body')) $('er-emit-body').innerHTML = 'posts[id] = { id, title }';
    }, 600);

    State.setTimeout(function () {
        explain('② 业务动作后 emit：await axios.post(bus/events, { type:"PostCreated", data })', 'info');
        codeHL([10, 14]);
        if ($('er-emit-body')) $('er-emit-body').innerHTML = 'emit → { type:"PostCreated", data }';
        const tk = spawnToken($('eb-stage'), HUB.posts[0], HUB.posts[1], 'PostCreated', 'var(--blue)');
        State.setTimeout(function () { moveToken(tk, HUB.bus[0], HUB.bus[1]); }, 40);
        State.setTimeout(function () { fadeToken(tk); litNode($('eb-bus'), 'var(--blue)'); }, 640);
    }, 2200);

    State.setTimeout(function () {
        explain('③ 接收端：任意服务开 app.post("/events")，解构 { type, data } 按类型决定是否处理', 'info');
        codeHL([19, 22]);
        if ($('er-recv-body')) $('er-recv-body').innerHTML = 'const { type, data } = req.body';
    }, 3800);

    State.setTimeout(function () {
        explain('④ Bus 把 PostCreated 广播给所有服务的 /events —— 关键：连发出者 Posts 自己也收到', 'warn');
        codeHL([26, 27]);
        broadcast($('eb-stage'), State, ['posts', 'comments', 'query'], 'PostCreated', 'var(--blue)', function (key) {
            if ($('eb-status')) $('eb-status').textContent = key + ' 收到 PostCreated';
        }, 0);
        if ($('eb-posts')) $('eb-posts').style.borderColor = 'var(--yellow)';
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ 每个接收端 console.log("Received Event", type) 后 res.send({}) 回应 bus', 'info');
        codeHL([21, 23]);
        if ($('er-recv-body')) $('er-recv-body').innerHTML = 'Received Event PostCreated → res.send({})';
    }, 7200);

    State.setTimeout(function () {
        explain('✓ 两端闭环：发布端 emit、接收端 receive，同一份事件被广播回所有服务（包括它自己）', 'success');
        codeHL([15, 16]);
        if ($('er-emit')) $('er-emit').style.borderColor = 'var(--blue)';
        if ($('er-recv')) $('er-recv').style.borderColor = 'var(--green)';
        State.setRunning(mod, false);
    }, 8800);
};

/* ═══════════════════════ 004 Query 物化视图服务 ═══════════════════════ */
S.queryService = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🔎 Query 物化视图服务 =====', 'info');
    explain('Query 订阅所有事件，预先把帖子+评论拼成「页面形状」，前端查一次即可拿全部数据', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:10px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start">
                    <div>
                        <div style="text-align:center;font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:6px">事件汇入 Query</div>
                        <div id="qs-stage" style="position:relative;width:250px;height:240px;margin:0 auto">
                            <div id="qs-posts" style="position:absolute;left:10px;top:20px;width:90px;text-align:center;padding:5px;border:1px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.3);transition:all 0.4s"><div style="font-size:12px">📝</div><div style="font-size:9px;color:var(--text)">Posts</div></div>
                            <div id="qs-comments" style="position:absolute;left:150px;top:20px;width:90px;text-align:center;padding:5px;border:1px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.3);transition:all 0.4s"><div style="font-size:12px">💬</div><div style="font-size:9px;color:var(--text)">Comments</div></div>
                            <div id="qs-bus" style="position:absolute;left:75px;top:100px;width:100px;height:36px;display:flex;align-items:center;justify-content:center;border:1px solid var(--purple);border-radius:8px;background:rgba(168,85,247,0.1);font-size:9px;color:var(--purple)">📡 Event Bus</div>
                            <div id="qs-query" style="position:absolute;left:55px;top:185px;width:140px;text-align:center;padding:6px;border:1px solid var(--green);border-radius:8px;background:rgba(34,197,94,0.08);transition:all 0.4s"><div style="font-size:12px">🔎</div><div style="font-size:9px;color:var(--text)">Query :4002</div></div>
                        </div>
                        <div id="qs-front" style="text-align:center;margin-top:4px;font-size:10px;color:var(--text-muted);min-height:16px"></div>
                    </div>
                    <div style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px">
                        <div style="font-size:11px;color:var(--green);font-weight:bold;margin-bottom:6px">物化视图 posts（已拼好）</div>
                        <div id="qs-view" style="font-family:var(--mono);font-size:10px;color:var(--text-dim);min-height:170px">posts = {}</div>
                    </div>
                </div>
            </div>`;
    }

    function toQuery(label, color, fromId) {
        const s = $('qs-stage'); if (!s) return;
        const from = fromId === 'comments' ? [195, 35] : [55, 35];
        const tk = spawnToken(s, from[0], from[1], label, color);
        State.setTimeout(function () { moveToken(tk, 125, 118); }, 40);
        State.setTimeout(function () { moveToken(tk, 125, 203); litNode($('qs-bus'), color); }, 600);
        State.setTimeout(function () { fadeToken(tk); litNode($('qs-query'), color); }, 1160);
    }

    State.setTimeout(function () {
        explain('① Query 维护一份物化视图 posts：把帖子与其评论拼成「页面需要的形状」', 'info');
        codeHL([4, 4]);
        if ($('qs-view')) $('qs-view').innerHTML = 'posts = {}  <span style="color:var(--text-muted)">// 空视图</span>';
    }, 600);

    State.setTimeout(function () {
        explain('② 一个端点 app.post("/events") 接收所有事件，按 type 更新视图', 'info');
        codeHL([7, 8]);
        litNode($('qs-query'), 'var(--green)');
    }, 2000);

    State.setTimeout(function () {
        explain('③ 收到 PostCreated：建一个新帖子条目，comments 先给空数组', 'info');
        codeHL([10, 13]);
        litNode($('qs-posts'), 'var(--blue)');
        toQuery('PostCreated', 'var(--blue)', 'posts');
        State.setTimeout(function () {
            if ($('qs-view')) $('qs-view').innerHTML =
                'posts = {<br>&nbsp;&nbsp;"ba1jp5": {<br>&nbsp;&nbsp;&nbsp;&nbsp;id, title,<br>&nbsp;&nbsp;&nbsp;&nbsp;<span style="color:var(--yellow)">comments: []</span><br>&nbsp;&nbsp;}<br>}';
        }, 1200);
    }, 3400);

    State.setTimeout(function () {
        explain('④ 收到 CommentCreated：用 postId 找到所属帖子，把评论 push 进它的 comments 数组', 'info');
        codeHL([15, 19]);
        litNode($('qs-comments'), 'var(--green)');
        toQuery('CommentCreated', 'var(--green)', 'comments');
        State.setTimeout(function () {
            if ($('qs-view')) $('qs-view').innerHTML =
                'posts = {<br>&nbsp;&nbsp;"ba1jp5": {<br>&nbsp;&nbsp;&nbsp;&nbsp;id, title,<br>&nbsp;&nbsp;&nbsp;&nbsp;<span style="color:var(--green)">comments: [<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{ id:"tj56", content }<br>&nbsp;&nbsp;&nbsp;&nbsp;]</span><br>&nbsp;&nbsp;}<br>}';
        }, 1200);
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ 另一个端点 app.get("/posts")：前端只需 GET 一次，就拿到全部帖子+评论', 'info');
        codeHL([23, 26]);
        if ($('qs-front')) { $('qs-front').textContent = '🖥️ 前端 GET /posts —— 一次请求，全部数据'; $('qs-front').style.color = 'var(--blue)'; }
        if ($('qs-view')) $('qs-view').style.borderLeft = '2px solid var(--green)';
    }, 7400);

    State.setTimeout(function () {
        explain('✓ Query 不 emit 事件、不依赖任何服务，故别人宕机它照常工作，且读取极快', 'success');
        codeHL([28, 30]);
        State.setRunning(mod, false);
    }, 9000);
};

/* ═══════════════════════ 005 Moderation 审核与资源更新 ═══════════════════════ */
S.moderationFlow = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🛡️ Moderation 审核与资源更新 =====', 'info');
    explain('评论先 pending → Moderation 审核发 CommentModerated → Comments 更新状态再发 CommentUpdated', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = hubStageHTML({ title: '事件链：created → moderated → updated', moderation: true }) +
            '<div style="text-align:center;margin-top:6px;font-size:10px;color:var(--text-dim)">评论状态：<span id="mf-status" style="font-family:var(--mono);color:var(--yellow)">pending</span></div>';
    }

    State.setTimeout(function () {
        explain('① Comments 创建评论时，状态先置为 pending（待审核），并 emit CommentCreated', 'info');
        codeHL([4, 9]);
        litNode($('eb-comments'), 'var(--yellow)');
        if ($('mf-status')) { $('mf-status').textContent = 'pending'; $('mf-status').style.color = 'var(--yellow)'; }
        const tk = spawnToken($('eb-stage'), HUB.comments[0], HUB.comments[1], 'CommentCreated', 'var(--yellow)');
        State.setTimeout(function () { moveToken(tk, HUB.bus[0], HUB.bus[1]); }, 40);
        State.setTimeout(function () { fadeToken(tk); litNode($('eb-bus'), 'var(--yellow)'); }, 640);
    }, 600);

    State.setTimeout(function () {
        explain('② Bus 把 CommentCreated 广播出去 —— Moderation 服务订阅了它', 'info');
        codeHL([12, 13]);
        broadcast($('eb-stage'), State, ['moderation', 'query'], 'CommentCreated', 'var(--yellow)', null, 0);
    }, 2400);

    State.setTimeout(function () {
        explain('③ Moderation 审核内容：决定 approved / rejected（这里演示通过审核）', 'info');
        codeHL([14, 16]);
        litNode($('eb-moderation'), 'var(--purple)');
        if ($('eb-status')) $('eb-status').textContent = 'Moderation 审核中… → approved';
    }, 4200);

    State.setTimeout(function () {
        explain('④ 审核完成 → Moderation emit 一条新事件 CommentModerated（事件触发事件）', 'info');
        codeHL([18, 21]);
        const tk = spawnToken($('eb-stage'), HUB.moderation[0], HUB.moderation[1], 'CommentModerated', 'var(--purple)');
        State.setTimeout(function () { moveToken(tk, HUB.bus[0], HUB.bus[1]); }, 40);
        State.setTimeout(function () { fadeToken(tk); litNode($('eb-bus'), 'var(--purple)'); }, 640);
    }, 5800);

    State.setTimeout(function () {
        explain('⑤ Comments 订阅 CommentModerated：把评论 pending 改成 approved/rejected', 'info');
        codeHL([26, 30]);
        broadcast($('eb-stage'), State, ['comments'], 'CommentModerated', 'var(--purple)', null, 0);
        State.setTimeout(function () {
            if ($('mf-status')) { $('mf-status').textContent = 'approved'; $('mf-status').style.color = 'var(--green)'; }
        }, 700);
    }, 7400);

    State.setTimeout(function () {
        explain('⑥ Comments 更新状态后再 emit CommentUpdated → 广播给 Query 同步最新状态', 'info');
        codeHL([31, 35]);
        const tk = spawnToken($('eb-stage'), HUB.comments[0], HUB.comments[1], 'CommentUpdated', 'var(--green)');
        State.setTimeout(function () { moveToken(tk, HUB.bus[0], HUB.bus[1]); }, 40);
        State.setTimeout(function () {
            fadeToken(tk);
            broadcast($('eb-stage'), State, ['query'], 'CommentUpdated', 'var(--green)', null, 0);
        }, 640);
    }, 9200);

    State.setTimeout(function () {
        explain('✓ 事件链闭环：CommentCreated → CommentModerated → CommentUpdated，事件驱动资源状态流转', 'success');
        codeHL([23, 25]);
        if ($('eb-status')) { $('eb-status').textContent = '一个事件触发下一个事件 = 事件链'; $('eb-status').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 11200);
};

/* ═══════════════════════ 006 丢失事件与事件同步 ═══════════════════════ */
S.eventSync = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🔁 丢失事件与事件同步 =====', 'info');
    explain('服务宕机漏事件 → 重启后向 Event Bus 请求历史事件全量重放，达成最终一致', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:10px;width:100%">
                <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:12px;align-items:start">
                    <div>
                        <div style="text-align:center;font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:6px">Bus 存档事件 → Query 重放补齐</div>
                        <div id="es-stage" style="position:relative;width:280px;height:230px;margin:0 auto">
                            <div id="es-posts" style="position:absolute;left:15px;top:15px;width:90px;text-align:center;padding:5px;border:1px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.3);transition:all 0.4s"><div style="font-size:12px">📝</div><div style="font-size:9px;color:var(--text)">Posts</div></div>
                            <div id="es-bus" style="position:absolute;left:85px;top:95px;width:110px;height:40px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid var(--purple);border-radius:8px;background:rgba(168,85,247,0.1);font-size:9px;color:var(--purple)"><div>📡 Event Bus</div><div id="es-busmsg" style="font-size:8px;color:var(--text-muted)">events=[]</div></div>
                            <div id="es-query" style="position:absolute;left:70px;top:180px;width:140px;text-align:center;padding:6px;border:1px dashed var(--red);border-radius:8px;background:rgba(0,0,0,0.3);opacity:0.5;transition:all 0.4s"><div style="font-size:12px">🔎</div><div style="font-size:9px;color:var(--text)">Query（未上线）</div></div>
                        </div>
                    </div>
                    <div style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px">
                        <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:6px">Bus 事件存档 events[]</div>
                        <div id="es-log" style="font-family:var(--mono);font-size:10px;color:var(--text-dim);min-height:150px"></div>
                    </div>
                </div>
            </div>`;
    }

    let stored = 0;
    function archive(name) {
        stored++;
        if ($('es-busmsg')) $('es-busmsg').textContent = 'events[' + stored + ']';
        const log = $('es-log');
        if (log) {
            const row = Utils.create('div');
            row.textContent = '[' + stored + '] ' + name;
            row.style.cssText = 'padding:2px 0;color:var(--text-dim)';
            log.appendChild(row);
        }
    }

    State.setTimeout(function () {
        explain('① 异步的代价：Query 服务此刻还没上线，期间发生的事件它全错过了', 'warn');
        codeHL([5, 5]);
        if ($('es-query')) $('es-query').style.borderColor = 'var(--red)';
    }, 600);

    State.setTimeout(function () {
        explain('② 关键改动：Event Bus 在转发前先把每个事件 push 进 events 数组「存档」', 'info');
        codeHL([7, 11]);
        litNode($('es-bus'), 'var(--purple)');
        ['PostCreated #1', 'CommentCreated #2', 'PostCreated #3'].forEach(function (name, i) {
            State.setTimeout(function () {
                const tk = spawnToken($('es-stage'), 60, 30, name.split(' ')[0], 'var(--blue)');
                litNode($('es-posts'), 'var(--blue)');
                State.setTimeout(function () { moveToken(tk, 140, 113); }, 40);
                State.setTimeout(function () { fadeToken(tk); litNode($('es-bus'), 'var(--blue)'); archive(name); }, 600);
            }, i * 900);
        });
    }, 2200);

    State.setTimeout(function () {
        explain('③ Bus 新增端点 app.get("/events")：把历史上发生过的所有事件全部吐出来', 'info');
        codeHL([14, 16]);
        if ($('es-busmsg')) $('es-busmsg').textContent = 'GET /events';
    }, 5600);

    State.setTimeout(function () {
        explain('④ Query 终于上线：app.listen 后立刻 await axios.get(bus/events) 请求全部历史事件', 'info');
        codeHL([19, 22]);
        if ($('es-query')) { $('es-query').style.opacity = '1'; $('es-query').style.borderStyle = 'solid'; litNode($('es-query'), 'var(--green)'); }
        const tk = spawnToken($('es-stage'), 140, 113, 'replay', 'var(--purple)');
        State.setTimeout(function () { moveToken(tk, 140, 198); }, 40);
        State.setTimeout(function () { fadeToken(tk); }, 620);
    }, 7000);

    State.setTimeout(function () {
        explain('⑤ 逐条 for...of 重放：用同一个 handleEvent 处理，无需写任何额外代码', 'info');
        codeHL([23, 26]);
        const log = $('es-log');
        ['↺ 重放 PostCreated #1', '↺ 重放 CommentCreated #2', '↺ 重放 PostCreated #3'].forEach(function (t, i) {
            State.setTimeout(function () {
                if (log) {
                    const row = Utils.create('div');
                    row.textContent = t;
                    row.style.cssText = 'padding:2px 0;color:var(--green)';
                    log.appendChild(row);
                    log.scrollTop = log.scrollHeight;
                }
            }, i * 700);
        });
    }, 8800);

    State.setTimeout(function () {
        explain('⑥ 同理解决「服务宕机漏事件」：重启后带上最后收到的事件，向 bus 要「这之后的全部」补齐', 'info');
        codeHL([30, 31]);
        if ($('es-query')) $('es-query').innerHTML = '<div style="font-size:12px">🔎</div><div style="font-size:9px;color:var(--green)">Query 已追平</div>';
    }, 11200);

    State.setTimeout(function () {
        explain('✓ 既补「很久后才上线」也补「宕机漏收」—— 这就是最终一致性（生产请用 NATS 等成熟方案）', 'success');
        codeHL([33, 34]);
        litNode($('es-query'), 'var(--green)');
        State.setRunning(mod, false);
    }, 12800);
};

})(window.Simulators);
