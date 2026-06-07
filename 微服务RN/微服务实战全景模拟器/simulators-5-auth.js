/**
 * 模块五 · 票务架构与 Auth 服务 —— 动画模拟器
 * 知识点: ticketingOverview / resourceServiceDesign / authServiceSetup /
 *         errorHandlingMiddleware / mongooseUserModel / passwordHashing /
 *         jwtCookieSession / k8sSecrets / currentUserMiddleware
 *
 * 画机制本身（五服务各带独立DB+NATS协作 / 资源→事件收发设计 /
 * Express服务经Deployment+ClusterIP+Ingress接入 / 错误统一序列化流程 /
 * Mongoose三接口+build类型安全 / pre-save钩子自动哈希 /
 * JWT各服务独立验签 / Secret注入Pod环境变量 / 中间件解析JWT挂req）。
 * 每步用 codeHL 点亮 codes/code-5-auth.js 对应行（行号不越界）。
 * 素材来源：05/001 Big Ticket Items / 05/003 Resource Types /
 *   05/005 Events and Architecture Design /
 *   07/009 Error Handling Middleware / 08/004 TS+Mongoose /
 *   08/014 Password Hashing / 09/005 Cookies vs JWT /
 *   09/012 K8s Secrets / 09/024 Current User Middleware。
 */
(function (S) {

/* ═══════════════════════ 001 票务系统架构总览 ═══════════════════════ */
S.ticketingOverview = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🎫 票务系统架构总览 =====', 'info');
    explain('仿 StubHub 的二手票平台：按职责拆 5 个服务，各带独立 MongoDB，靠 NATS 事件协作', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;margin-bottom:8px">
                    <span style="display:inline-block;padding:6px 12px;border:1px solid var(--border);border-radius:8px;font-size:11px;color:var(--text)">🌐 Next.js 客户端（SSR）</span>
                </div>
                <div id="to-bus" style="text-align:center;margin:8px 0;padding:6px;border:1px dashed var(--text-muted);border-radius:8px;font-size:11px;color:var(--text-muted);transition:all 0.5s">📡 NATS Streaming · 事件总线（接收并回声给所有服务）</div>
                <div id="to-grid" style="display:grid;grid-template-columns:repeat(5,1fr);gap:7px;margin-top:8px">
                    <div id="to-s0" style="text-align:center;padding:8px 3px;border:1px solid var(--border);border-radius:8px;opacity:0.3;transition:all 0.45s"><div style="font-size:18px">🔑</div><div style="font-size:10px;color:var(--text)">auth</div><div id="to-db0" style="font-size:13px;margin-top:3px">🗄️</div><div style="font-size:7px;color:var(--text-muted)">Mongo</div></div>
                    <div id="to-s1" style="text-align:center;padding:8px 3px;border:1px solid var(--border);border-radius:8px;opacity:0.3;transition:all 0.45s"><div style="font-size:18px">🎟️</div><div style="font-size:10px;color:var(--text)">tickets</div><div id="to-db1" style="font-size:13px;margin-top:3px">🗄️</div><div style="font-size:7px;color:var(--text-muted)">Mongo</div></div>
                    <div id="to-s2" style="text-align:center;padding:8px 3px;border:1px solid var(--border);border-radius:8px;opacity:0.3;transition:all 0.45s"><div style="font-size:18px">🛒</div><div style="font-size:10px;color:var(--text)">orders</div><div id="to-db2" style="font-size:13px;margin-top:3px">🗄️</div><div style="font-size:7px;color:var(--text-muted)">Mongo</div></div>
                    <div id="to-s3" style="text-align:center;padding:8px 3px;border:1px solid var(--border);border-radius:8px;opacity:0.3;transition:all 0.45s"><div style="font-size:18px">⏳</div><div style="font-size:10px;color:var(--text)">expiration</div><div id="to-db3" style="font-size:13px;margin-top:3px">🔴</div><div style="font-size:7px;color:var(--text-muted)">Redis</div></div>
                    <div id="to-s4" style="text-align:center;padding:8px 3px;border:1px solid var(--border);border-radius:8px;opacity:0.3;transition:all 0.45s"><div style="font-size:18px">💳</div><div style="font-size:10px;color:var(--text)">payments</div><div id="to-db4" style="font-size:13px;margin-top:3px">🗄️</div><div style="font-size:7px;color:var(--text-muted)">Mongo</div></div>
                </div>
                <div id="to-pipes" style="display:grid;grid-template-columns:repeat(5,1fr);gap:7px;margin-top:4px"></div>
                <div id="to-note" style="margin-top:10px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
        var pipes = $('to-pipes');
        if (pipes) {
            for (var i = 0; i < 5; i++) {
                var d = document.createElement('div');
                d.id = 'to-pipe' + i;
                d.style.cssText = 'position:relative;height:20px';
                pipes.appendChild(d);
            }
        }
    }

    State.setTimeout(function () {
        explain('① 整个 ticketing 项目：用户挂售门票、他人下单购买、到点支付、超时自动取消', 'info');
        codeHL([1, 2]);
        if ($('to-note')) $('to-note').textContent = '一个二手票交易平台，按业务职责切成多个独立服务';
    }, 600);

    var srv = [
        ['to-s0', 'to-db0', 8, '🔑 auth：管用户注册/登录/当前用户，独立 MongoDB', 'var(--blue)'],
        ['to-s1', 'to-db1', 9, '🎟️ tickets：管挂售的门票，独立 MongoDB', 'var(--purple)'],
        ['to-s2', 'to-db2', 10, '🛒 orders：管购买意图（下单），独立 MongoDB', 'var(--green)'],
        ['to-s3', 'to-db3', 11, '⏳ expiration：管订单超时计时，唯一一个用 Redis', 'var(--yellow)'],
        ['to-s4', 'to-db4', 12, '💳 payments：对接 Stripe 收款，独立 MongoDB', 'var(--pink)']
    ];
    srv.forEach(function (s, i) {
        State.setTimeout(function () {
            var el = $(s[0]);
            if (el) { el.style.opacity = '1'; el.style.borderColor = s[4]; el.style.background = 'rgba(255,255,255,0.05)'; }
            explain('　• ' + s[3], 'info');
            codeHL(s[2]);
        }, 1800 + i * 700);
    });

    State.setTimeout(function () {
        explain('② 铁律：每个服务独占自己的数据库，谁都不能直接访问别家的库', 'warn');
        codeHL([14, 15]);
        ['to-db0', 'to-db1', 'to-db2', 'to-db3', 'to-db4'].forEach(function (id) {
            if ($(id)) $(id).style.textShadow = '0 0 10px var(--green)';
        });
        if ($('to-note')) { $('to-note').textContent = '🔒 数据隔离：服务间不做同步直连，只通过事件协作'; $('to-note').style.color = 'var(--green)'; }
    }, 1800 + 5 * 700 + 200);

    State.setTimeout(function () {
        explain('③ 协作方式：各服务把事件发给 NATS Streaming，NATS 再回声给所有其它服务', 'info');
        codeHL([17, 18]);
        if ($('to-bus')) { $('to-bus').style.borderColor = 'var(--blue)'; $('to-bus').style.color = 'var(--text)'; $('to-bus').style.background = 'rgba(0,229,255,0.06)'; }
        ['to-pipe0', 'to-pipe1', 'to-pipe2', 'to-pipe3', 'to-pipe4'].forEach(function (id, i) {
            State.setTimeout(function () { flyBall($(id), { dir: 'r2l', label: '📢', color: 'var(--blue)', dur: '0.8s' }); }, i * 180);
        });
    }, 1800 + 5 * 700 + 1800);

    State.setTimeout(function () {
        explain('④ 注意：此 NATS 是事件总线，和网络里的 NAT(地址转换) 只是重名，毫无关系', 'info');
        codeHL(19);
        if ($('to-note')) { $('to-note').textContent = '📡 NATS ≠ 网络 NAT；它就是上一代手写 Event Bus 的生产级替代'; $('to-note').style.color = 'var(--text-muted)'; }
    }, 1800 + 5 * 700 + 3200);

    State.setTimeout(function () {
        explain('✓ 全景成型：5 服务 + 独立库 + NATS 事件 + common 共享库，这是后半程大项目的骨架', 'success');
        codeHL([21, 22]);
        State.setRunning(mod, false);
    }, 1800 + 5 * 700 + 4600);
};

/* ═══════════════════════ 002 Resource 与 Service 设计 ═══════════════════════ */
S.resourceServiceDesign = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🧩 Resource 与 Service 设计 =====', 'info');
    explain('设计方法论：先列资源类型定服务边界，再规划每个服务发哪些/听哪些事件', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:0.85fr 1.15fr;gap:12px;align-items:start">
                    <div style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px">
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:8px">第一步 · 资源类型</div>
                        <div id="rsd-r0" style="padding:5px 7px;margin-bottom:5px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:9px;color:var(--text-dim);opacity:0.4;transition:all 0.4s">User { email, password }</div>
                        <div id="rsd-r1" style="padding:5px 7px;margin-bottom:5px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:9px;color:var(--text-dim);opacity:0.4;transition:all 0.4s">Ticket { title, price, userId }</div>
                        <div id="rsd-r2" style="padding:5px 7px;margin-bottom:5px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:9px;color:var(--text-dim);opacity:0.4;transition:all 0.4s">Order { status, ticketId, expiresAt }</div>
                        <div id="rsd-r3" style="padding:5px 7px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:9px;color:var(--text-dim);opacity:0.4;transition:all 0.4s">Charge { orderId, amount, stripeId }</div>
                    </div>
                    <div style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px">
                        <div style="font-size:11px;color:var(--purple);font-weight:bold;text-align:center;margin-bottom:8px">第二步 · 事件收发清单</div>
                        <div id="rsd-e0" style="padding:5px 7px;margin-bottom:5px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s"><b style="color:var(--blue)">auth</b> 发 UserCreated/Updated</div>
                        <div id="rsd-e1" style="padding:5px 7px;margin-bottom:5px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s"><b style="color:var(--purple)">tickets</b> 发 TicketCreated · 听 OrderCreated(锁票)</div>
                        <div id="rsd-e2" style="padding:5px 7px;margin-bottom:5px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s"><b style="color:var(--green)">orders</b> 发 OrderCreated · 听 TicketCreated/ExpirationComplete</div>
                        <div id="rsd-e3" style="padding:5px 7px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s"><b style="color:var(--yellow)">expiration</b> 发 ExpirationComplete · 听 OrderCreated</div>
                    </div>
                </div>
                <div id="rsd-flow" style="position:relative;height:24px;margin-top:10px;background:rgba(0,0,0,0.2);border-radius:4px"></div>
                <div id="rsd-note" style="margin-top:8px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    var res = [
        ['rsd-r0', 4, '① User：只存 email、password —— 用户资源归 auth 服务'],
        ['rsd-r1', 5, '② Ticket：title/price/userId/orderId —— 一张待买卖的门票'],
        ['rsd-r2', 6, '③ Order：userId/status/ticketId/expiresAt —— 购买意图（含过期时间）'],
        ['rsd-r3', 7, '④ Charge：orderId/status/amount/stripeId —— 一次扣款记录']
    ];
    res.forEach(function (r, i) {
        State.setTimeout(function () {
            var el = $(r[0]);
            if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--blue)'; el.style.color = 'var(--text)'; }
            explain(r[2], 'info');
            codeHL(r[1]);
        }, 600 + i * 800);
    });

    State.setTimeout(function () {
        explain('⑤ 第二步：为每个服务规划事件收发 —— 这份「事件清单」才是微服务架构设计的核心产物', 'info');
        codeHL([10, 11]);
        if ($('rsd-note')) $('rsd-note').textContent = '每个资源对应一个服务，每个服务都要想清：我发什么事件、我听什么事件';
    }, 600 + 4 * 800 + 200);

    var evts = [
        ['rsd-e0', [11, 12], '　• auth 发 UserCreated / UserUpdated（别人想知道用户变化就听它）'],
        ['rsd-e1', [13, 15], '　• tickets 发 TicketCreated，听 OrderCreated 来锁票、OrderCancelled 来解锁'],
        ['rsd-e2', [16, 19], '　• orders 发 OrderCreated/Cancelled，听 TicketCreated 存本地副本、听 ExpirationComplete 取消'],
        ['rsd-e3', [20, 22], '　• expiration 发 ExpirationComplete，听 OrderCreated 安排到点取消']
    ];
    evts.forEach(function (e, i) {
        State.setTimeout(function () {
            var el = $(e[0]);
            if (el) { el.style.opacity = '1'; el.style.borderLeftColor = 'var(--purple)'; el.style.color = 'var(--text)'; }
            explain(e[2], 'info');
            codeHL(e[1]);
            flyBall($('rsd-flow'), { dir: 'l2r', label: '事件', color: 'var(--purple)', dur: '0.9s' });
        }, 600 + 4 * 800 + 1400 + i * 1000);
    });

    State.setTimeout(function () {
        explain('⑥ 设计要点：事件属性名/类型必须钉死 —— 否则一个服务发 username、另一个读 name 就出 bug', 'warn');
        codeHL([25, 27]);
        if ($('rsd-note')) { $('rsd-note').textContent = '⚠️ 拼写/类型对不上是异步架构最常见的隐患，后续用 TS 接口在编译期堵住'; $('rsd-note').style.color = 'var(--yellow)'; }
    }, 600 + 4 * 800 + 1400 + 4 * 1000 + 200);

    State.setTimeout(function () {
        explain('✓ 设计完成：资源 → 服务边界 → 事件收发清单，先想清楚再写代码，这是大项目的地基', 'success');
        codeHL([24, 26]);
        State.setRunning(mod, false);
    }, 600 + 4 * 800 + 1400 + 4 * 1000 + 1600);
};

/* ═══════════════════════ 003 Auth 服务与 K8s 接入 ═══════════════════════ */
S.authServiceSetup = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔑 Auth 服务与 K8s 接入 =====', 'info');
    explain('用 Express+TypeScript 写第一个真实服务，再用三份 K8s 清单让它在集群跑起来并经 Ingress 暴露', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:8px;justify-content:center">
                    <div style="text-align:center"><div style="font-size:22px">🌐</div><div style="font-size:9px;color:var(--text-muted)">浏览器</div></div>
                    <div id="ass-pipe0" style="position:relative;width:70px;height:24px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="ass-ingress" style="text-align:center;padding:8px 6px;border:1px dashed var(--text-muted);border-radius:8px;transition:all 0.5s"><div style="font-size:18px">🚪</div><div style="font-size:9px;color:var(--text-muted)">Ingress</div><div id="ass-path" style="font-size:8px;color:var(--text-muted);font-family:var(--mono)">/api/users</div></div>
                    <div id="ass-pipe1" style="position:relative;width:60px;height:24px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="ass-svc" style="text-align:center;padding:8px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s;opacity:0.4"><div style="font-size:18px">🔌</div><div style="font-size:9px;color:var(--text)">ClusterIP</div><div style="font-size:8px;color:var(--text-muted)">auth-srv</div></div>
                </div>
                <div style="display:flex;justify-content:center;margin-top:6px">
                    <div style="font-size:16px;color:var(--text-muted)">↓</div>
                </div>
                <div id="ass-deploy" style="margin:0 auto;max-width:260px;text-align:center;padding:8px;border:1px solid var(--border);border-radius:10px;transition:all 0.5s;opacity:0.4">
                    <div style="font-size:10px;color:var(--text);font-weight:bold">📦 Deployment</div>
                    <div id="ass-pod" style="margin-top:6px;display:inline-block;padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);transition:all 0.4s">🟦 Pod · Express+TS（:3000）</div>
                </div>
                <div id="ass-skaffold" style="margin-top:10px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① Auth 服务本体：Express + TypeScript，app.use(json()) 解析请求体，监听 3000', 'info');
        codeHL([1, 6]);
        if ($('ass-pod')) { $('ass-pod').style.borderColor = 'var(--blue)'; $('ass-pod').style.color = 'var(--text)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 先放一个探活路由 GET /api/users/currentuser，确认服务能跑起来', 'info');
        codeHL([8, 13]);
        if ($('ass-pod')) $('ass-pod').style.background = 'rgba(0,229,255,0.08)';
    }, 2200);

    State.setTimeout(function () {
        explain('③ K8s 清单①：Deployment 声明期望副本，把 user/auth 镜像跑成 Pod', 'info');
        codeHL([15, 18]);
        if ($('ass-deploy')) { $('ass-deploy').style.opacity = '1'; $('ass-deploy').style.borderColor = 'var(--green)'; }
    }, 3800);

    State.setTimeout(function () {
        explain('④ K8s 清单②：ClusterIP Service 给多变的 Pod 一个稳定的集群内入口（selector app=auth）', 'info');
        codeHL([20, 23]);
        if ($('ass-svc')) { $('ass-svc').style.opacity = '1'; $('ass-svc').style.borderColor = 'var(--purple)'; $('ass-svc').style.background = 'rgba(168,85,247,0.08)'; }
        flyBall($('ass-pipe1'), { dir: 'l2r', label: '→', color: 'var(--purple)', dur: '0.8s' });
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ K8s 清单③：Ingress 按 path 路由 —— /api/users/?(.*) 打到 auth-srv:3000', 'info');
        codeHL([25, 28]);
        if ($('ass-ingress')) { $('ass-ingress').style.borderColor = 'var(--blue)'; $('ass-ingress').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('ass-path')) $('ass-path').style.color = 'var(--blue)';
        flyBall($('ass-pipe0'), { dir: 'l2r', label: 'GET', color: 'var(--blue)', dur: '0.8s' });
    }, 7000);

    State.setTimeout(function () {
        explain('⑥ 浏览器请求 /api/users → Ingress → ClusterIP → Pod，链路打通', 'info');
        codeHL([26, 27]);
        flyBall($('ass-pipe0'), { dir: 'l2r', label: '→', color: 'var(--blue)', dur: '0.7s' });
        State.setTimeout(function () {
            flyBall($('ass-pipe1'), { dir: 'l2r', label: '→', color: 'var(--green)', dur: '0.7s' });
            if ($('ass-pod')) $('ass-pod').style.boxShadow = '0 0 12px var(--green)';
        }, 500);
    }, 8600);

    State.setTimeout(function () {
        explain('✓ 第一个服务接入完成：Skaffold 监听源码变化自动同步进 Pod，本地改代码即生效', 'success');
        codeHL(28);
        if ($('ass-skaffold')) { $('ass-skaffold').textContent = '🔁 Skaffold：保存代码 → 自动同步/重建 → 集群里立刻看到效果'; $('ass-skaffold').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 10200);
};

/* ═══════════════════════ 004 统一错误处理中间件 ═══════════════════════ */
S.errorHandlingMiddleware = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🧯 统一错误处理中间件 =====', 'info');
    explain('各种错误继承抽象基类，经四参数错误中间件统一序列化成 { errors:[{message,field}] }', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:flex-start;gap:8px">
                    <div style="flex:1">
                        <div style="font-size:10px;color:var(--text-muted);text-align:center;margin-bottom:5px">路由里 throw 的各种错误</div>
                        <div id="ehm-e0" style="padding:6px 8px;margin-bottom:5px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-dim);opacity:0.4;transition:all 0.4s">RequestValidationError (400)</div>
                        <div id="ehm-e1" style="padding:6px 8px;margin-bottom:5px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-dim);opacity:0.4;transition:all 0.4s">NotFoundError (404)</div>
                        <div id="ehm-e2" style="padding:6px 8px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-dim);opacity:0.4;transition:all 0.4s">未知 Error（兜底）</div>
                    </div>
                    <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:30px;padding-top:24px">
                        <div id="ehm-arrow" style="font-size:18px;color:var(--text-muted)">➜</div>
                    </div>
                    <div id="ehm-mw" style="flex:0.9;text-align:center;padding:12px 6px;border:1px solid var(--border);border-radius:10px;transition:all 0.5s">
                        <div style="font-size:20px">🧯</div>
                        <div style="font-size:10px;color:var(--text);font-weight:bold">errorHandler</div>
                        <div style="font-size:8px;color:var(--text-muted);font-family:var(--mono)">(err,req,res,next)</div>
                        <div id="ehm-check" style="margin-top:6px;font-size:8px;color:var(--text-muted);min-height:12px"></div>
                    </div>
                    <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:30px;padding-top:24px">
                        <div style="font-size:18px;color:var(--text-muted)">➜</div>
                    </div>
                    <div style="flex:1">
                        <div style="font-size:10px;color:var(--text-muted);text-align:center;margin-bottom:5px">前端永远拿到同一结构</div>
                        <div id="ehm-out" style="padding:8px;border:1px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:9px;color:var(--text-dim);min-height:60px;transition:all 0.4s">{ errors: [ … ] }</div>
                    </div>
                </div>
                <div id="ehm-note" style="margin-top:12px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 痛点：30 种错误格式各异，前端要逐个适配 → 目标是「无论什么错都返回同一种结构」', 'warn');
        codeHL([1, 2]);
        if ($('ehm-note')) $('ehm-note').textContent = '不让 React 去应付数组/字符串/对象等五花八门的错误格式';
    }, 600);

    State.setTimeout(function () {
        explain('② 抽象错误基类 CustomError：约定 statusCode 与抽象方法 serializeErrors()', 'info');
        codeHL([4, 13]);
        if ($('ehm-mw')) $('ehm-mw').style.borderColor = 'var(--blue)';
    }, 2000);

    State.setTimeout(function () {
        explain('③ 各种具体错误继承它，自己实现 serializeErrors()，把内部信息转成统一形状', 'info');
        codeHL([16, 26]);
        ['ehm-e0', 'ehm-e1'].forEach(function (id, i) {
            State.setTimeout(function () {
                var el = $(id);
                if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--purple)'; el.style.color = 'var(--text)'; }
            }, i * 400);
        });
    }, 3600);

    State.setTimeout(function () {
        explain('④ 错误中间件必须是「四参数」函数 (err,req,res,next)，Express 才认它作错误处理器', 'info');
        codeHL([29, 33]);
        if ($('ehm-mw')) { $('ehm-mw').style.borderColor = 'var(--green)'; $('ehm-mw').style.background = 'rgba(34,197,94,0.06)'; }
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ 是 CustomError：用它的状态码 + serializeErrors() 结果作响应', 'info');
        codeHL([34, 37]);
        if ($('ehm-check')) { $('ehm-check').textContent = 'instanceof CustomError ?'; $('ehm-check').style.color = 'var(--green)'; }
        flyBall($('ehm-arrow').parentElement, { dir: 'l2r', label: '↯', color: 'var(--purple)', dur: '0.8s' });
        if ($('ehm-out')) { $('ehm-out').textContent = '{ errors: [ { message, field } ] }'; $('ehm-out').style.borderColor = 'var(--green)'; $('ehm-out').style.color = 'var(--text)'; }
    }, 7000);

    State.setTimeout(function () {
        explain('⑥ 不是已知错误也兜底包成同一结构 → 任何路由 throw 错误都被 Express 自动捕获丢给它', 'info');
        codeHL([38, 40]);
        if ($('ehm-e2')) { $('ehm-e2').style.opacity = '1'; $('ehm-e2').style.borderColor = 'var(--yellow)'; $('ehm-e2').style.color = 'var(--text)'; }
        if ($('ehm-out')) $('ehm-out').style.boxShadow = '0 0 12px var(--green)';
    }, 8800);

    State.setTimeout(function () {
        explain('✓ 完成：app.use(errorHandler) 挂在所有路由之后，前端永远只解析一种 { errors:[...] }', 'success');
        codeHL([42, 43]);
        if ($('ehm-note')) { $('ehm-note').textContent = '✓ 一致的错误响应：这正是后续抽进 common 共享库的核心代码'; $('ehm-note').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 10600);
};

/* ═══════════════════════ 005 Mongoose 模型与 TS 集成 ═══════════════════════ */
S.mongooseUserModel = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🧬 Mongoose 模型与 TS 集成 =====', 'info');
    explain('用三个接口分别描述「构建/文档/模型」属性，加 statics.build 获得类型安全的创建', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">
                    <div id="mum-i0" style="padding:8px;border:1px solid var(--border);border-radius:8px;opacity:0.4;transition:all 0.45s"><div style="font-size:10px;color:var(--blue);font-weight:bold">① UserAttrs · 构建属性</div><div style="font-size:8px;color:var(--text-muted);margin-top:3px">创建时该传什么：email, password</div></div>
                    <div id="mum-i1" style="padding:8px;border:1px solid var(--border);border-radius:8px;opacity:0.4;transition:all 0.45s"><div style="font-size:10px;color:var(--purple);font-weight:bold">② UserDoc · 文档属性</div><div style="font-size:8px;color:var(--text-muted);margin-top:3px">一个文档真有什么（含 createdAt 等）</div></div>
                    <div id="mum-i2" style="grid-column:1 / span 2;padding:8px;border:1px solid var(--border);border-radius:8px;opacity:0.4;transition:all 0.45s"><div style="font-size:10px;color:var(--green);font-weight:bold">③ UserModel · 模型属性</div><div style="font-size:8px;color:var(--text-muted);margin-top:3px">整个集合的能力：build(attrs) 静态方法</div></div>
                </div>
                <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-top:6px">
                    <div id="mum-call" style="padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:10px;color:var(--text-dim);transition:all 0.4s">User.build({...})</div>
                    <div style="font-size:16px;color:var(--text-muted)">→</div>
                    <div id="mum-result" style="padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:10px;color:var(--text-muted);transition:all 0.4s;min-width:90px;text-align:center">?</div>
                </div>
                <div id="mum-note" style="margin-top:12px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 两大难点：new User({...}) 时 TS 不知该传什么（写错 hard 也不报错）；存库后文档多出 createdAt 等', 'warn');
        codeHL([4, 6]);
        if ($('mum-note')) $('mum-note').textContent = '⚠️ Mongoose 默认不告诉 TS 构造器参数，且传入属性 ≠ 文档最终属性';
    }, 600);

    State.setTimeout(function () {
        explain('② 接口① UserAttrs：创建一个 User 必须传入的字段（email、password）', 'info');
        codeHL([9, 12]);
        if ($('mum-i0')) { $('mum-i0').style.opacity = '1'; $('mum-i0').style.borderColor = 'var(--blue)'; $('mum-i0').style.background = 'rgba(0,229,255,0.06)'; }
    }, 2400);

    State.setTimeout(function () {
        explain('③ 接口② UserDoc：一个文档实例真正拥有的属性（继承 mongoose.Document，可能更多）', 'info');
        codeHL([15, 18]);
        if ($('mum-i1')) { $('mum-i1').style.opacity = '1'; $('mum-i1').style.borderColor = 'var(--purple)'; $('mum-i1').style.background = 'rgba(168,85,247,0.06)'; }
    }, 4000);

    State.setTimeout(function () {
        explain('④ 接口③ UserModel：给整个集合（Model）加一个类型安全的 build 静态方法', 'info');
        codeHL([21, 23]);
        if ($('mum-i2')) { $('mum-i2').style.opacity = '1'; $('mum-i2').style.borderColor = 'var(--green)'; $('mum-i2').style.background = 'rgba(34,197,94,0.06)'; }
    }, 5600);

    State.setTimeout(function () {
        explain('⑤ 把 build 挂到 schema.statics，再用三接口做泛型参数得到完全类型安全的 Model', 'info');
        codeHL([30, 36]);
        if ($('mum-call')) { $('mum-call').style.borderColor = 'var(--green)'; $('mum-call').style.color = 'var(--text)'; }
    }, 7200);

    State.setTimeout(function () {
        explain('⑥ 今后一律 User.build(...)：传对了得到 UserDoc，写错 hard 编译期就报错', 'info');
        codeHL([39, 41]);
        if ($('mum-result')) { $('mum-result').textContent = '✓ UserDoc'; $('mum-result').style.borderColor = 'var(--green)'; $('mum-result').style.color = 'var(--green)'; }
        if ($('mum-note')) { $('mum-note').textContent = 'User.build({email, hard:"pw"}) → ✗ 编译报错，拼写错在写代码时就暴露'; $('mum-note').style.color = 'var(--green)'; }
    }, 8800);

    State.setTimeout(function () {
        explain('✓ 完成：三接口 + statics.build 让 Mongoose 与 TypeScript 协作，创建用户既规范又类型安全', 'success');
        codeHL([35, 36]);
        State.setRunning(mod, false);
    }, 10400);
};

/* ═══════════════════════ 006 密码哈希与 Pre-Save 钩子 ═══════════════════════ */
S.passwordHashing = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔐 密码哈希与 Pre-Save 钩子 =====', 'info');
    explain('scrypt 加盐哈希存「哈希.盐」；pre(save) 钩子在保存前自动哈希；登录靠重新哈希比对', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="font-size:11px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:8px">注册：pre('save') 钩子自动哈希</div>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                    <div id="ph-plain" style="text-align:center;padding:8px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.4s"><div style="font-size:9px;color:var(--text-muted)">明文密码</div><div style="font-family:var(--mono);font-size:11px;color:var(--text)">"pw123"</div></div>
                    <div id="ph-pipe0" style="position:relative;flex:1;height:24px;background:rgba(0,0,0,0.2);border-radius:4px"></div>
                    <div id="ph-hook" style="text-align:center;padding:8px 6px;border:1px dashed var(--text-muted);border-radius:8px;transition:all 0.5s"><div style="font-size:16px">🪝</div><div style="font-size:8px;color:var(--text-muted)">pre('save')</div></div>
                    <div id="ph-pipe1" style="position:relative;flex:1;height:24px;background:rgba(0,0,0,0.2);border-radius:4px"></div>
                    <div id="ph-db" style="text-align:center;padding:8px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.4s"><div style="font-size:9px;color:var(--text-muted)">存入 MongoDB</div><div id="ph-stored" style="font-family:var(--mono);font-size:9px;color:var(--text-dim)">…</div></div>
                </div>
                <div id="ph-salt" style="margin-top:8px;text-align:center;font-family:var(--mono);font-size:9px;color:var(--text-muted);min-height:14px"></div>
                <div style="font-size:11px;color:var(--purple);font-weight:bold;text-align:center;margin:12px 0 6px">登录：重新哈希再比对（不是解密）</div>
                <div style="display:flex;align-items:center;justify-content:center;gap:8px">
                    <div id="ph-supplied" style="text-align:center;padding:6px;border:1px solid var(--border);border-radius:7px;font-size:9px;color:var(--text-muted)">输入密码</div>
                    <div style="font-size:14px;color:var(--text-muted)">+ 同一盐 →</div>
                    <div id="ph-cmp" style="text-align:center;padding:6px;border:1px solid var(--border);border-radius:7px;font-size:9px;color:var(--text-muted)">比较哈希</div>
                    <div id="ph-verdict" style="text-align:center;padding:6px 10px;border:1px solid var(--border);border-radius:7px;font-size:11px;color:var(--text-muted);min-width:50px">?</div>
                </div>
                <div id="ph-note" style="margin-top:10px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 把哈希逻辑单独抽成 Password 类（toHash/compare 两个静态方法），保持 user model 干净', 'info');
        codeHL([2, 7]);
        if ($('ph-plain')) $('ph-plain').style.borderColor = 'var(--blue)';
    }, 600);

    State.setTimeout(function () {
        explain('② toHash：先 randomBytes 生成随机盐，再用 scrypt 把「密码+盐」哈希成 buffer', 'info');
        codeHL([9, 12]);
        flyBall($('ph-pipe0'), { dir: 'l2r', label: 'pw', color: 'var(--blue)', dur: '0.9s' });
        if ($('ph-salt')) { $('ph-salt').textContent = 'salt = randomBytes(8) → "a3f9…"'; $('ph-salt').style.color = 'var(--yellow)'; }
    }, 2200);

    State.setTimeout(function () {
        explain('③ 返回「哈希.盐」拼接串：盐和哈希一起存，登录时才能用同一个盐重算', 'info');
        codeHL(13);
        if ($('ph-hook')) { $('ph-hook').style.borderColor = 'var(--green)'; $('ph-hook').style.background = 'rgba(34,197,94,0.06)'; }
        flyBall($('ph-pipe1'), { dir: 'l2r', label: '🔒', color: 'var(--green)', dur: '0.9s' });
        State.setTimeout(function () {
            if ($('ph-stored')) { $('ph-stored').textContent = '"9c2e…f1.a3f9…"'; $('ph-stored').style.color = 'var(--green)'; }
            if ($('ph-db')) $('ph-db').style.borderColor = 'var(--green)';
        }, 700);
    }, 3800);

    State.setTimeout(function () {
        explain('④ pre(save) 钩子：保存前自动哈希；只有密码被改过(isModified)才哈希，避免把已哈希值重复哈希', 'info');
        codeHL([26, 33]);
        if ($('ph-hook')) $('ph-hook').style.boxShadow = '0 0 12px var(--green)';
        if ($('ph-note')) $('ph-note').textContent = '注册/改密时钩子自动触发，业务代码完全不用手动调哈希';
    }, 5800);

    State.setTimeout(function () {
        explain('⑤ 登录比对 compare：拆出存储的「哈希.盐」，用同一个盐把输入密码重新哈希', 'info');
        codeHL([17, 20]);
        if ($('ph-supplied')) { $('ph-supplied').style.borderColor = 'var(--purple)'; $('ph-supplied').style.color = 'var(--text)'; }
        if ($('ph-cmp')) { $('ph-cmp').style.borderColor = 'var(--purple)'; $('ph-cmp').style.color = 'var(--text)'; }
    }, 7600);

    State.setTimeout(function () {
        explain('⑥ 两个哈希相等才放行 —— 全程不解密（哈希本就不可逆），这才是安全的密码校验', 'info');
        codeHL([21, 22]);
        if ($('ph-verdict')) { $('ph-verdict').textContent = '✓ 匹配'; $('ph-verdict').style.borderColor = 'var(--green)'; $('ph-verdict').style.color = 'var(--green)'; }
        if ($('ph-note')) { $('ph-note').textContent = '✓ 绝不存明文、绝不解密：比对的是哈希结果，不匹配则抛 Invalid credentials'; $('ph-note').style.color = 'var(--green)'; }
    }, 9200);

    State.setTimeout(function () {
        explain('✓ 完成：scrypt 加盐 + pre-save 自动哈希 + 登录重算比对，密码安全三件套齐了', 'success');
        codeHL([35, 36]);
        State.setRunning(mod, false);
    }, 10800);
};

/* ═══════════════════════ 007 JWT 与 Cookie 会话 ═══════════════════════ */
S.jwtCookieSession = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🎟️ JWT 与 Cookie 会话 =====', 'info');
    explain('Cookie 是传输机制、JWT 是认证载荷；JWT 存 cookie，各服务用同一密钥独立验签', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">
                    <div id="jcs-cookie" style="padding:8px;border:1px solid var(--border);border-radius:8px;opacity:0.5;transition:all 0.45s"><div style="font-size:10px;color:var(--yellow);font-weight:bold">🍪 Cookie = 传输机制</div><div style="font-size:8px;color:var(--text-muted);margin-top:3px">浏览器自动存、自动随同源请求带上，可装任意数据</div></div>
                    <div id="jcs-jwt" style="padding:8px;border:1px solid var(--border);border-radius:8px;opacity:0.5;transition:all 0.45s"><div style="font-size:10px;color:var(--blue);font-weight:bold">🎫 JWT = 认证载荷</div><div style="font-size:8px;color:var(--text-muted);margin-top:3px">自包含用户信息，可被独立解码/验签</div></div>
                </div>
                <div style="display:flex;align-items:center;gap:6px;justify-content:center">
                    <div style="text-align:center"><div style="font-size:20px">🌐</div><div style="font-size:8px;color:var(--text-muted)">浏览器</div><div id="jcs-store" style="font-size:7px;color:var(--text-muted);font-family:var(--mono);margin-top:2px;min-height:10px"></div></div>
                    <div id="jcs-pipe" style="position:relative;flex:1;height:26px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div style="display:flex;flex-direction:column;gap:5px">
                        <div id="jcs-sv0" style="text-align:center;padding:5px 8px;border:1px solid var(--border);border-radius:7px;font-size:9px;color:var(--text-muted);transition:all 0.4s">🔑 auth</div>
                        <div id="jcs-sv1" style="text-align:center;padding:5px 8px;border:1px solid var(--border);border-radius:7px;font-size:9px;color:var(--text-muted);transition:all 0.4s">🎟️ tickets</div>
                        <div id="jcs-sv2" style="text-align:center;padding:5px 8px;border:1px solid var(--border);border-radius:7px;font-size:9px;color:var(--text-muted);transition:all 0.4s">🛒 orders</div>
                    </div>
                </div>
                <div id="jcs-note" style="margin-top:10px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 关键认知：Cookie 与 JWT 不是一回事，别画等号！', 'warn');
        codeHL([1, 2]);
        if ($('jcs-note')) $('jcs-note').textContent = '混为一谈是常见误区，先把二者职责分清';
    }, 600);

    State.setTimeout(function () {
        explain('② Cookie 只是传输机制：浏览器自动存、自动随同源请求带上，能装任意数据（不限于认证）', 'info');
        codeHL([3, 4]);
        if ($('jcs-cookie')) { $('jcs-cookie').style.opacity = '1'; $('jcs-cookie').style.borderColor = 'var(--yellow)'; $('jcs-cookie').style.background = 'rgba(234,179,8,0.06)'; }
    }, 2200);

    State.setTimeout(function () {
        explain('③ JWT 是认证载荷：用户信息签进令牌，自包含、可被独立解码与验签', 'info');
        codeHL(5);
        if ($('jcs-jwt')) { $('jcs-jwt').style.opacity = '1'; $('jcs-jwt').style.borderColor = 'var(--blue)'; $('jcs-jwt').style.background = 'rgba(0,229,255,0.06)'; }
    }, 3800);

    State.setTimeout(function () {
        explain('④ 微服务选型：JWT 存进 Cookie —— 自包含免共享会话存储，各服务用同一密钥独立验证', 'info');
        codeHL([7, 11]);
        if ($('jcs-note')) $('jcs-note').textContent = '集中式会话存储是瓶颈，JWT 让每个服务都能就地验证';
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ 登录成功：jwt.sign(payload, JWT_KEY) 生成令牌，塞进 req.session，写入 cookie 由浏览器保存', 'info');
        codeHL([16, 21]);
        flyBall($('jcs-pipe'), { dir: 'r2l', label: 'JWT', color: 'var(--blue)', dur: '0.9s' });
        State.setTimeout(function () {
            if ($('jcs-store')) { $('jcs-store').textContent = '🍪 jwt=ey…'; $('jcs-store').style.color = 'var(--green)'; }
        }, 700);
    }, 7000);

    State.setTimeout(function () {
        explain('⑥ 后续请求浏览器自动带 cookie，任意服务本地 jwt.verify 即可确认「是谁/是否登录」，无需调 auth', 'info');
        codeHL([23, 26]);
        ['jcs-sv0', 'jcs-sv1', 'jcs-sv2'].forEach(function (id, i) {
            State.setTimeout(function () {
                flyBall($('jcs-pipe'), { dir: 'l2r', label: '🍪', color: 'var(--green)', dur: '0.7s' });
                var el = $(id);
                if (el) { el.style.borderColor = 'var(--green)'; el.style.color = 'var(--text)'; el.style.background = 'rgba(34,197,94,0.06)'; }
            }, i * 500);
        });
    }, 8800);

    State.setTimeout(function () {
        explain('✓ 完成：JWT 存 cookie，各服务独立验签去中心化，配合 Next.js SSR 也能透传 —— 微服务认证基石', 'success');
        codeHL([12, 13]);
        if ($('jcs-note')) { $('jcs-note').textContent = '✓ 去中心化认证：三个服务各自验签都通过，无需共享会话'; $('jcs-note').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 10800);
};

/* ═══════════════════════ 008 K8s Secret 管理密钥 ═══════════════════════ */
S.k8sSecrets = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔒 K8s Secret 管理密钥 =====', 'info');
    explain('密钥绝不进代码/镜像：kubectl 建 Secret，env.valueFrom.secretKeyRef 注入 Pod，process.env 读取', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:8px">
                    <div id="ks-cmd" style="text-align:center;padding:8px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:16px">⌨️</div><div style="font-size:8px;color:var(--text-muted)">kubectl create</div></div>
                    <div id="ks-pipe0" style="position:relative;flex:1;height:24px;background:rgba(0,0,0,0.2);border-radius:4px"></div>
                    <div id="ks-secret" style="text-align:center;padding:8px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:18px">🔐</div><div style="font-size:9px;color:var(--text)">Secret 对象</div><div id="ks-kv" style="font-size:7px;color:var(--text-muted);font-family:var(--mono);min-height:10px">jwt-secret</div></div>
                </div>
                <div style="display:flex;justify-content:center;margin:6px 0"><div style="font-size:16px;color:var(--text-muted)">↓ 注入</div></div>
                <div id="ks-node" style="border:1px solid var(--border);border-radius:10px;padding:10px;transition:all 0.5s">
                    <div style="font-size:10px;color:var(--text-muted);text-align:center;margin-bottom:6px">Kubernetes Node</div>
                    <div id="ks-pod" style="margin:0 auto;max-width:300px;border:1px solid var(--border);border-radius:8px;padding:8px;transition:all 0.5s">
                        <div style="font-size:9px;color:var(--text-muted);text-align:center">🟦 Pod → 容器</div>
                        <div id="ks-env" style="margin-top:6px;text-align:center;padding:5px;border:1px dashed var(--text-muted);border-radius:6px;font-family:var(--mono);font-size:9px;color:var(--text-dim);transition:all 0.4s">env: JWT_KEY = ?</div>
                        <div id="ks-app" style="margin-top:6px;text-align:center;padding:5px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:9px;color:var(--text-dim);transition:all 0.4s">node: process.env.JWT_KEY</div>
                    </div>
                </div>
                <div id="ks-note" style="margin-top:10px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 问题：JWT 签名密钥要给所有服务共享，但绝不能写进代码或镜像（会泄露）', 'warn');
        codeHL([1, 2]);
        if ($('ks-note')) $('ks-note').textContent = '硬编码密钥 = 任何能看到镜像/仓库的人都拿到了密钥';
    }, 600);

    State.setTimeout(function () {
        explain('② kubectl create secret generic：把密钥以键值对存进集群里的 Secret 对象', 'info');
        codeHL([4, 6]);
        if ($('ks-cmd')) { $('ks-cmd').style.borderColor = 'var(--blue)'; $('ks-cmd').style.background = 'rgba(0,229,255,0.06)'; }
        flyBall($('ks-pipe0'), { dir: 'l2r', label: '🔑', color: 'var(--blue)', dur: '0.9s' });
        State.setTimeout(function () {
            if ($('ks-secret')) { $('ks-secret').style.borderColor = 'var(--purple)'; $('ks-secret').style.background = 'rgba(168,85,247,0.06)'; }
            if ($('ks-kv')) { $('ks-kv').textContent = 'JWT_KEY=asdf'; $('ks-kv').style.color = 'var(--purple)'; }
        }, 700);
    }, 2200);

    State.setTimeout(function () {
        explain('③ 密钥只存在集群里，不进 Git、不进镜像 —— 这就把「存」和「用」彻底分开了', 'info');
        codeHL([6, 6]);
        if ($('ks-node')) $('ks-node').style.borderColor = 'var(--border)';
    }, 4000);

    State.setTimeout(function () {
        explain('④ Deployment 里用 env.valueFrom.secretKeyRef，把 Secret 的某个键注入容器环境变量', 'info');
        codeHL([8, 17]);
        if ($('ks-pod')) $('ks-pod').style.borderColor = 'var(--blue)';
        flyBall($('ks-node'), { dir: 'l2r', label: '🔐', color: 'var(--purple)', dur: '1s' });
        State.setTimeout(function () {
            if ($('ks-env')) { $('ks-env').textContent = 'env: JWT_KEY = asdf'; $('ks-env').style.borderColor = 'var(--green)'; $('ks-env').style.color = 'var(--green)'; }
        }, 800);
    }, 5600);

    State.setTimeout(function () {
        explain('⑤ 容器启动后密钥就在它的环境变量里，Node 代码只从 process.env.JWT_KEY 读，镜像里不留痕迹', 'info');
        codeHL([19, 21]);
        if ($('ks-app')) { $('ks-app').style.borderColor = 'var(--green)'; $('ks-app').style.color = 'var(--text)'; }
        flyBall($('ks-pod'), { dir: 'l2r', label: '→', color: 'var(--green)', dur: '0.7s' });
    }, 7600);

    State.setTimeout(function () {
        explain('⑥ 启动时做一次防呆检查：没配 Secret 直接 throw 退出，提前暴露配置缺失而非运行时才崩', 'info');
        codeHL([23, 26]);
        if ($('ks-app')) $('ks-app').style.boxShadow = '0 0 12px var(--green)';
        if ($('ks-note')) { $('ks-note').textContent = 'if(!process.env.JWT_KEY) throw —— 配置缺失立刻报错'; $('ks-note').style.color = 'var(--yellow)'; }
    }, 9200);

    State.setTimeout(function () {
        explain('✓ 完成：一处创建、安全注入，所有需要它的服务都拿到同一个密钥，代码与镜像零密钥残留', 'success');
        codeHL(27);
        if ($('ks-note')) { $('ks-note').textContent = '✓ 与上一节呼应：各服务用这同一个 JWT_KEY 独立验签'; $('ks-note').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 10800);
};

/* ═══════════════════════ 009 当前用户中间件与路由保护 ═══════════════════════ */
S.currentUserMiddleware = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 👤 当前用户中间件与路由保护 =====', 'info');
    explain('currentUser 解析 cookie JWT 挂 req；requireAuth 拦未登录；declare global 扩展 Request 类型', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:5px">
                    <div style="text-align:center;min-width:46px"><div style="font-size:18px">🌐</div><div style="font-size:8px;color:var(--text-muted)">请求</div><div id="cum-cookie" style="font-size:7px;font-family:var(--mono);color:var(--text-muted);min-height:10px">🍪jwt</div></div>
                    <div id="cum-p0" style="position:relative;flex:1;height:22px;background:rgba(0,0,0,0.2);border-radius:4px"></div>
                    <div id="cum-mw0" style="text-align:center;padding:7px 5px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:14px">👤</div><div style="font-size:8px;color:var(--text)">currentUser</div></div>
                    <div id="cum-p1" style="position:relative;flex:0.7;height:22px;background:rgba(0,0,0,0.2);border-radius:4px"></div>
                    <div id="cum-mw1" style="text-align:center;padding:7px 5px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:14px">🛡️</div><div style="font-size:8px;color:var(--text)">requireAuth</div></div>
                    <div id="cum-p2" style="position:relative;flex:0.7;height:22px;background:rgba(0,0,0,0.2);border-radius:4px"></div>
                    <div id="cum-route" style="text-align:center;padding:7px 5px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:14px">🎯</div><div style="font-size:8px;color:var(--text)">受保护路由</div></div>
                </div>
                <div id="cum-req" style="margin-top:10px;text-align:center;font-family:var(--mono);font-size:10px;color:var(--text-dim);min-height:16px">req.currentUser = undefined</div>
                <div id="cum-decl" style="margin-top:8px;text-align:center;padding:6px;border:1px dashed var(--text-muted);border-radius:7px;font-size:9px;color:var(--text-muted);transition:all 0.4s">declare global → Express.Request 加 currentUser?</div>
                <div id="cum-note" style="margin-top:10px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 两个中间件几乎每个服务都要：一个识别当前用户，一个拦截未登录请求，趁热先写好', 'info');
        codeHL([1, 4]);
        if ($('cum-note')) $('cum-note').textContent = 'currentUser 负责「你是谁」，requireAuth 负责「没登录就别进」';
    }, 600);

    State.setTimeout(function () {
        explain('② 先扩展 Express 的 Request 类型：declare global 让 req.currentUser 合法（TS 默认不许随意加属性）', 'info');
        codeHL([7, 14]);
        if ($('cum-decl')) { $('cum-decl').style.borderColor = 'var(--blue)'; $('cum-decl').style.color = 'var(--text)'; }
    }, 2200);

    State.setTimeout(function () {
        explain('③ currentUser 中间件：没有 session 或没有 jwt → 直接 next() 放行，视为未登录（不报错）', 'info');
        codeHL([18, 22]);
        if ($('cum-mw0')) { $('cum-mw0').style.borderColor = 'var(--blue)'; $('cum-mw0').style.background = 'rgba(0,229,255,0.06)'; }
        flyBall($('cum-p0'), { dir: 'l2r', label: '🍪', color: 'var(--blue)', dur: '0.9s' });
    }, 3800);

    State.setTimeout(function () {
        explain('④ 有 jwt 则 jwt.verify 解码，把 payload 挂到 req.currentUser；解码失败也不抛错继续当未登录', 'info');
        codeHL([23, 31]);
        State.setTimeout(function () {
            if ($('cum-req')) { $('cum-req').textContent = 'req.currentUser = { id, email }'; $('cum-req').style.color = 'var(--green)'; }
        }, 600);
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ 无论成败都 next()：currentUser 只负责「能识别就挂上」，判定权交给下一个中间件', 'info');
        codeHL([32, 33]);
        flyBall($('cum-p1'), { dir: 'l2r', label: 'req', color: 'var(--green)', dur: '0.8s' });
        if ($('cum-mw1')) { $('cum-mw1').style.borderColor = 'var(--purple)'; $('cum-mw1').style.background = 'rgba(168,85,247,0.06)'; }
    }, 7000);

    State.setTimeout(function () {
        explain('⑥ requireAuth：检查 req.currentUser，没有就 throw NotAuthorizedError（被错误中间件统一序列化成 401）', 'info');
        codeHL([36, 42]);
        if ($('cum-note')) $('cum-note').textContent = '✓ 已登录：放行进受保护路由；✗ 未登录：401，与错误中间件联动';
    }, 8800);

    State.setTimeout(function () {
        explain('　• 已登录 → 通过 requireAuth → 进入受保护路由（如 GET /api/orders）', 'success');
        codeHL([44, 47]);
        flyBall($('cum-p2'), { dir: 'l2r', label: '✓', color: 'var(--green)', dur: '0.8s' });
        if ($('cum-route')) { $('cum-route').style.borderColor = 'var(--green)'; $('cum-route').style.background = 'rgba(34,197,94,0.08)'; $('cum-route').style.boxShadow = '0 0 12px var(--green)'; }
    }, 10400);

    State.setTimeout(function () {
        explain('✓ 完成：currentUser + requireAuth 串联 + Request 类型扩展，登录态识别与路由保护两件套就位', 'success');
        codeHL([45, 46]);
        State.setRunning(mod, false);
    }, 12000);
};

})(window.Simulators);
