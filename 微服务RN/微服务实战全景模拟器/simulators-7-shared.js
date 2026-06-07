/**
 * 模块七 · 跨服务复用与票务服务 —— 动画模拟器
 * 知识点: codeSharingNpm / ticketingService / ticketModelPermission /
 *         natsListenerClass / subjectsEventsInterface / publisherSingleton
 *
 * 画机制本身（common 模块单一来源被多服务依赖 / TDD 先写测试再变绿 /
 * 模型接口+build 与归属权限闸门 / 抽象类模板方法子类只填三处 /
 * 枚举+泛型编译期校验 / 单例跨文件共享一条连接）。
 * 每步用 codeHL 点亮 codes/code-7-shared.js 对应行（行号不越界）。
 * 素材来源：12/001 Shared Logic / 12/004 Publishing NPM /
 *   13/006 Test-First / 13/015 Ticket Model / 13/024 Permission Checking /
 *   15/002 Listener Abstract Class / 15/006 Subjects Enum / 15/012 Custom Publisher。
 */
(function (S) {

/* ═══════════════════════ 001 共享代码与私有 NPM 模块 ═══════════════════════ */
S.codeSharingNpm = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📦 共享代码与私有 NPM 模块 =====', 'info');
    explain('错误类 / 中间件 / 事件定义抽成 common 包，发布到私有 NPM org，各服务装依赖', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div id="cn-dup" style="display:flex;gap:8px;justify-content:space-between;margin-bottom:10px">
                    <div id="cn-d0" style="flex:1;text-align:center;padding:7px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:14px">🎫 auth</div><div id="cn-d0c" style="margin-top:4px;font-size:8px;color:var(--text-muted);line-height:1.5">错误类<br>中间件<br>请求校验</div></div>
                    <div id="cn-d1" style="flex:1;text-align:center;padding:7px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:14px">🎟️ tickets</div><div id="cn-d1c" style="margin-top:4px;font-size:8px;color:var(--text-muted);line-height:1.5">错误类<br>中间件<br>请求校验</div></div>
                    <div id="cn-d2" style="flex:1;text-align:center;padding:7px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:14px">🛒 orders</div><div id="cn-d2c" style="margin-top:4px;font-size:8px;color:var(--text-muted);line-height:1.5">错误类<br>中间件<br>请求校验</div></div>
                </div>
                <div id="cn-dupnote" style="text-align:center;font-size:10px;color:var(--text-muted);min-height:16px;margin-bottom:8px"></div>
                <div style="display:flex;align-items:center;justify-content:center;gap:14px">
                    <div id="cn-common" style="text-align:center;padding:12px 14px;border:2px dashed var(--border);border-radius:10px;transition:all 0.5s;opacity:0.35">
                        <div style="font-size:22px">📦</div>
                        <div style="font-size:11px;color:var(--text);font-weight:bold">@srg-tickets/common</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:3px">单一来源 · 错误类/中间件/事件定义</div>
                    </div>
                    <div id="cn-pipe" style="position:relative;width:70px;height:26px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="cn-npm" style="text-align:center;padding:12px 14px;border:1px solid var(--border);border-radius:10px;transition:all 0.5s;opacity:0.35">
                        <div style="font-size:22px">🌐</div>
                        <div style="font-size:11px;color:var(--red)">NPM organization</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:3px">私有 registry</div>
                    </div>
                </div>
                <div id="cn-install" style="margin-top:12px;display:flex;justify-content:space-around"></div>
                <div id="cn-status" style="margin-top:10px;text-align:center;font-size:11px;color:var(--text-muted);min-height:18px"></div>
            </div>`;
        var ins = $('cn-install');
        if (ins) {
            ['auth', 'tickets', 'orders'].forEach(function (name, i) {
                var d = document.createElement('div');
                d.id = 'cn-in-' + i;
                d.style.cssText = 'text-align:center;padding:6px 10px;border:1px solid var(--border);border-radius:7px;opacity:0.3;transition:all 0.5s;font-size:9px;color:var(--text-muted)';
                d.innerHTML = '⬇️ npm install<br>' + name;
                ins.appendChild(d);
            });
        }
    }

    State.setTimeout(function () {
        explain('① 痛点：auth 里写好的「错误类 + 中间件 + 请求校验」在 tickets、orders 又照抄一遍 —— 复制粘贴必漂移', 'warn');
        codeHL([2, 3]);
        ['cn-d0', 'cn-d1', 'cn-d2'].forEach(function (id) {
            if ($(id)) { $(id).style.borderColor = 'var(--red)'; $(id).style.background = 'rgba(239,68,68,0.08)'; }
        });
        if ($('cn-dupnote')) { $('cn-dupnote').textContent = '⚠️ 同一份逻辑在 3 个服务里各存一份，改一处要改三处'; $('cn-dupnote').style.color = 'var(--red)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 解法：把重复逻辑抽成一个 common 包；package.json 用 @组织名/包名 的 scoped 格式发进 organization', 'info');
        codeHL([7, 13]);
        if ($('cn-common')) { $('cn-common').style.opacity = '1'; $('cn-common').style.borderColor = 'var(--blue)'; $('cn-common').style.background = 'rgba(0,229,255,0.06)'; }
        ['cn-d0c', 'cn-d1c', 'cn-d2c'].forEach(function (id) {
            if ($(id)) { $(id).style.opacity = '0.25'; $(id).style.textDecoration = 'line-through'; }
        });
    }, 2400);

    State.setTimeout(function () {
        explain('③ common/src/index.ts 作为统一出口，集中 re-export 错误类、各中间件、事件主题枚举', 'info');
        codeHL([15, 21]);
        if ($('cn-common')) $('cn-common').style.boxShadow = '0 0 14px rgba(0,229,255,0.4)';
    }, 4200);

    State.setTimeout(function () {
        explain('④ 发布：先 git commit（NPM 要求），再 npm publish --access public 推到 organization', 'info');
        codeHL([23, 25]);
        if ($('cn-npm')) { $('cn-npm').style.opacity = '1'; $('cn-npm').style.borderColor = 'var(--green)'; }
        flyBall($('cn-pipe'), { dir: 'l2r', label: 'publish', color: 'var(--green)', dur: '1s' });
        if ($('cn-status')) { $('cn-status').textContent = '📤 npm publish --access public → 包已进入私有 registry'; $('cn-status').style.color = 'var(--green)'; }
    }, 6000);

    State.setTimeout(function () {
        explain('⑤ 各服务 npm install @srg-tickets/common 装为依赖：单一来源，下游统一拉取', 'info');
        codeHL([27, 28]);
        ['cn-in-0', 'cn-in-1', 'cn-in-2'].forEach(function (id, i) {
            State.setTimeout(function () {
                if ($(id)) { $(id).style.opacity = '1'; $(id).style.borderColor = 'var(--blue)'; $(id).style.color = 'var(--text)'; }
            }, i * 450);
        });
    }, 7800);

    State.setTimeout(function () {
        explain('⑥ 服务里 import { requireAuth, NotAuthorizedError } 直接复用 —— 改 common 一处，全集群受益', 'info');
        codeHL([29, 30]);
        ['cn-d0', 'cn-d1', 'cn-d2'].forEach(function (id) {
            if ($(id)) { $(id).style.borderColor = 'var(--green)'; $(id).style.background = 'rgba(34,197,94,0.06)'; }
        });
        if ($('cn-status')) { $('cn-status').textContent = '✓ auth / tickets / orders 共用同一份逻辑，错误格式与鉴权全集群一致'; }
    }, 9800);

    State.setTimeout(function () {
        explain('✓ 完成：common 模块成为「单一事实来源」，跨服务复用消除复制粘贴漂移，新服务搭建大幅提速', 'success');
        codeHL(5);
        State.setRunning(mod, false);
    }, 11600);
};

/* ═══════════════════════ 002 Tickets 服务与测试先行 ═══════════════════════ */
S.ticketingService = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🧪 Tickets 服务与测试先行 =====', 'info');
    explain('复用 common 搭骨架；TDD：先写 create/show/index/update 的测试，再实现让其变绿', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div id="tk-app" style="border:1px solid var(--border);border-radius:8px;padding:8px 10px;margin-bottom:10px;transition:all 0.5s">
                    <div style="font-size:11px;color:var(--blue);font-weight:bold">🎟️ Tickets 服务 · app.ts</div>
                    <div id="tk-mw" style="margin-top:5px;display:flex;gap:6px;font-size:9px;color:var(--text-muted)">
                        <span id="tk-mw0" style="padding:2px 6px;border:1px dashed var(--border);border-radius:4px;transition:all 0.4s">currentUser（来自 common）</span>
                        <span id="tk-mw1" style="padding:2px 6px;border:1px dashed var(--border);border-radius:4px;transition:all 0.4s">errorHandler（来自 common）</span>
                    </div>
                </div>
                <div style="font-size:10px;color:var(--text-muted);margin-bottom:6px">测试先行（红 → 实现 → 绿）：</div>
                <div id="tk-tests" style="display:flex;flex-direction:column;gap:5px"></div>
                <div id="tk-run" style="margin-top:10px;text-align:center;font-family:var(--mono);font-size:11px;color:var(--text-muted);min-height:18px"></div>
            </div>`;
        var box = $('tk-tests');
        var tests = ['路由存在：POST /api/tickets 不返回 404', '未登录访问 → 401 拒绝', '非法 title/price → 400', '合法输入 → 201 创建成功'];
        if (box) {
            tests.forEach(function (t, i) {
                var d = document.createElement('div');
                d.id = 'tk-t-' + i;
                d.style.cssText = 'display:flex;align-items:center;gap:8px;padding:6px 9px;border:1px solid var(--border);border-radius:6px;font-size:10px;color:var(--text-muted);transition:all 0.4s';
                d.innerHTML = '<span id="tk-i-' + i + '" style="font-size:12px">⚪</span><span>it：' + t + '</span>';
                box.appendChild(d);
            });
        }
    }

    State.setTimeout(function () {
        explain('① 复用 common：app.ts 直接 app.use(currentUser) 与 app.use(errorHandler)，骨架瞬间就绪', 'info');
        codeHL([4, 9]);
        ['tk-mw0', 'tk-mw1'].forEach(function (id) {
            if ($(id)) { $(id).style.borderStyle = 'solid'; $(id).style.borderColor = 'var(--blue)'; $(id).style.color = 'var(--text)'; }
        });
        if ($('tk-app')) $('tk-app').style.borderColor = 'var(--blue)';
    }, 600);

    State.setTimeout(function () {
        explain('② 测试先行：先为 4 个路由各写一个 it 块。此刻还没实现，先把它们全部摆出来（红/待实现）', 'warn');
        codeHL([11, 13]);
        ['tk-t-0', 'tk-t-1', 'tk-t-2', 'tk-t-3'].forEach(function (id, i) {
            if ($(id)) { $(id).style.borderColor = 'var(--red)'; }
            if ($('tk-i-' + i)) $('tk-i-' + i).textContent = '🔴';
        });
        if ($('tk-run')) { $('tk-run').textContent = '$ npm run test → 4 个测试全红（尚无实现）'; $('tk-run').style.color = 'var(--red)'; }
    }, 2400);

    var passes = [
        [[15, 18], 0, '③ 实现 create 路由让「路由存在」测试变绿：POST /api/tickets 不再返回 404'],
        [[20, 22], 1, '④ 加上 requireAuth（来自 common）让「未登录 → 401」变绿'],
        [[24, 28], 2, '⑤ 加上请求校验中间件让「非法 title/price → 400」变绿'],
        [[30, 34], 3, '⑥ 实现保存逻辑让「合法输入 → 201 创建」变绿，注入 global.signin() 伪造登录态']
    ];
    passes.forEach(function (p, i) {
        State.setTimeout(function () {
            explain(p[2], 'info');
            codeHL(p[0]);
            var id = 'tk-t-' + p[1];
            if ($(id)) { $(id).style.borderColor = 'var(--green)'; $(id).style.background = 'rgba(34,197,94,0.08)'; $(id).style.color = 'var(--text)'; }
            if ($('tk-i-' + p[1])) $('tk-i-' + p[1]).textContent = '🟢';
            if ($('tk-run')) { $('tk-run').textContent = '$ npm run test → ' + (i + 1) + ' / 4 变绿'; $('tk-run').style.color = (i === 3) ? 'var(--green)' : 'var(--yellow)'; }
        }, 4200 + i * 1500);
    });

    State.setTimeout(function () {
        explain('✓ 完成：index/show/update 同样先测后实现；复用 common + TDD 让 Tickets 服务比 auth 快得多搭好', 'success');
        codeHL([36, 37]);
        State.setRunning(mod, false);
    }, 4200 + 4 * 1500 + 400);
};

/* ═══════════════════════ 003 Ticket 模型与权限校验 ═══════════════════════ */
S.ticketModelPermission = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔐 Ticket 模型与权限校验 =====', 'info');
    explain('build 静态方法 + 三接口保证类型安全；更新先 requireAuth，再校验归属否则 401', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start">
                    <div style="background:rgba(0,0,0,0.25);border:1px solid var(--border);border-radius:9px;padding:10px">
                        <div style="font-size:11px;color:var(--purple);font-weight:bold;text-align:center;margin-bottom:8px">Ticket 模型 · 三接口 + build</div>
                        <div id="tm-if0" style="padding:5px 7px;margin-bottom:4px;border:1px solid var(--border);border-radius:5px;font-size:9px;color:var(--text-muted);transition:all 0.4s">interface TicketAttrs（构建属性）</div>
                        <div id="tm-if1" style="padding:5px 7px;margin-bottom:4px;border:1px solid var(--border);border-radius:5px;font-size:9px;color:var(--text-muted);transition:all 0.4s">interface TicketDoc（文档属性）</div>
                        <div id="tm-if2" style="padding:5px 7px;margin-bottom:4px;border:1px solid var(--border);border-radius:5px;font-size:9px;color:var(--text-muted);transition:all 0.4s">interface TicketModel（含 build）</div>
                        <div id="tm-build" style="margin-top:6px;padding:5px 7px;border:1px dashed var(--border);border-radius:5px;font-family:var(--mono);font-size:9px;color:var(--text-muted);transition:all 0.4s">Ticket.build({ title, price, userId })</div>
                    </div>
                    <div style="background:rgba(0,0,0,0.25);border:1px solid var(--border);border-radius:9px;padding:10px">
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:8px">PUT /api/tickets/:id · 双重闸门</div>
                        <div id="tm-g0" style="padding:7px;margin-bottom:6px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:10px;color:var(--text-muted);transition:all 0.4s">闸门① requireAuth：必须登录</div>
                        <div id="tm-g1" style="padding:7px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:10px;color:var(--text-muted);transition:all 0.4s">闸门② ticket.userId === currentUser.id？</div>
                        <div id="tm-result" style="margin-top:8px;text-align:center;font-size:11px;color:var(--text-muted);min-height:18px"></div>
                    </div>
                </div>
                <div style="margin-top:12px">
                    <div style="font-size:10px;color:var(--text-muted);margin-bottom:5px">测试演示：用「另一个随机用户」的 cookie 去改别人的票 →</div>
                    <div id="tm-pipe" style="position:relative;height:28px;background:rgba(0,0,0,0.25);border-radius:5px"></div>
                    <div id="tm-status" style="margin-top:6px;text-align:center;font-size:11px;color:var(--text-muted);min-height:18px"></div>
                </div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① Mongoose + TS 协作三接口：TicketAttrs(构建) / TicketDoc(文档) / TicketModel(含 build 静态方法)', 'info');
        codeHL([5, 11]);
        ['tm-if0', 'tm-if1', 'tm-if2'].forEach(function (id, i) {
            State.setTimeout(function () {
                if ($(id)) { $(id).style.borderColor = 'var(--purple)'; $(id).style.color = 'var(--text)'; $(id).style.background = 'rgba(168,85,247,0.06)'; }
            }, i * 400);
        });
    }, 600);

    State.setTimeout(function () {
        explain('② Schema 里 title/price/userId 都 required；注意大写 String/Number 是给 Mongoose 的运行时类型', 'info');
        codeHL([13, 17]);
        if ($('tm-if1')) $('tm-if1').style.boxShadow = '0 0 8px rgba(168,85,247,0.3)';
    }, 2600);

    State.setTimeout(function () {
        explain('③ build 静态方法是创建 ticket 的唯一入口：TS 校验 attrs 形状，杜绝漏字段或类型错误', 'info');
        codeHL([20, 21]);
        if ($('tm-build')) { $('tm-build').style.borderStyle = 'solid'; $('tm-build').style.borderColor = 'var(--green)'; $('tm-build').style.color = 'var(--text)'; }
    }, 4400);

    State.setTimeout(function () {
        explain('④ 更新路由第一道闸门 requireAuth：未登录直接挡下（这是 common 里的鉴权中间件）', 'info');
        codeHL([24, 25]);
        if ($('tm-g0')) { $('tm-g0').style.borderLeftColor = 'var(--blue)'; $('tm-g0').style.color = 'var(--text)'; }
    }, 6200);

    State.setTimeout(function () {
        explain('⑤ 第二道闸门：找到 ticket 后校验 ticket.userId === req.currentUser.id —— 只能改自己的票', 'warn');
        codeHL([28, 31]);
        if ($('tm-g1')) { $('tm-g1').style.borderLeftColor = 'var(--yellow)'; $('tm-g1').style.color = 'var(--text)'; }
        flyBall($('tm-pipe'), { dir: 'l2r', label: 'PUT', color: 'var(--yellow)', dur: '1s' });
        if ($('tm-status')) { $('tm-status').textContent = '不同用户：ticket.userId ≠ currentUser.id'; $('tm-status').style.color = 'var(--yellow)'; }
    }, 8000);

    State.setTimeout(function () {
        explain('　• 归属不符 → throw new NotAuthorizedError() → 序列化成 401，越权修改被拒绝', 'error');
        codeHL([31, 32]);
        if ($('tm-g1')) { $('tm-g1').style.borderLeftColor = 'var(--red)'; $('tm-g1').style.background = 'rgba(239,68,68,0.08)'; }
        flyBall($('tm-pipe'), { dir: 'r2l', label: '401', color: 'var(--red)', dur: '1s' });
        if ($('tm-result')) { $('tm-result').textContent = '🚫 401 Not Authorized'; $('tm-result').style.color = 'var(--red)'; }
        if ($('tm-status')) { $('tm-status').textContent = '✗ 越权改他人门票被拦截（测试断言拿到 401）'; $('tm-status').style.color = 'var(--red)'; }
    }, 9800);

    State.setTimeout(function () {
        explain('⑥ 反之归属相符：通过两道闸门后 ticket.set + save，成功更新并返回（200）', 'info');
        codeHL([34, 36]);
        if ($('tm-g1')) { $('tm-g1').style.borderLeftColor = 'var(--green)'; $('tm-g1').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('tm-result')) { $('tm-result').textContent = '✓ 本人 → 200 更新成功'; $('tm-result').style.color = 'var(--green)'; }
    }, 11800);

    State.setTimeout(function () {
        explain('✓ 完成：类型安全的模型 + 「先登录再校验归属」双闸门，是资源归属权限控制的标准范式', 'success');
        codeHL(37);
        State.setRunning(mod, false);
    }, 13600);
};

/* ═══════════════════════ 004 NATS Listener 抽象类 ═══════════════════════ */
S.natsListenerClass = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🎧 NATS Listener 抽象类 =====', 'info');
    explain('抽象基类固定 subscriptionOptions/ack 模板，子类只填 subject/queueGroupName/onMessage 三处', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1.1fr 0.9fr;gap:12px;align-items:start">
                    <div style="background:rgba(0,0,0,0.25);border:1px solid var(--border);border-radius:9px;padding:10px">
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:8px">abstract Listener 基类（固定模板）</div>
                        <div id="nl-fix0" style="padding:5px 7px;margin-bottom:4px;border:1px solid var(--border);border-radius:5px;font-size:9px;color:var(--text-muted);transition:all 0.4s">🔒 subscriptionOptions：deliverAll + manualAck + durable</div>
                        <div id="nl-fix1" style="padding:5px 7px;margin-bottom:4px;border:1px solid var(--border);border-radius:5px;font-size:9px;color:var(--text-muted);transition:all 0.4s">🔒 listen()：subscribe + 收到消息的固定流程</div>
                        <div id="nl-fix2" style="padding:5px 7px;border:1px solid var(--border);border-radius:5px;font-size:9px;color:var(--text-muted);transition:all 0.4s">🔒 parseMessage：string/Buffer 统一解析</div>
                        <div style="margin-top:8px;font-size:10px;color:var(--yellow);text-align:center">▽ 留三个抽象「插槽」给子类</div>
                        <div id="nl-slot0" style="margin-top:4px;padding:5px 7px;margin-bottom:4px;border:1px dashed var(--yellow);border-radius:5px;font-size:9px;color:var(--text-muted);transition:all 0.4s">abstract subject</div>
                        <div id="nl-slot1" style="padding:5px 7px;margin-bottom:4px;border:1px dashed var(--yellow);border-radius:5px;font-size:9px;color:var(--text-muted);transition:all 0.4s">abstract queueGroupName</div>
                        <div id="nl-slot2" style="padding:5px 7px;border:1px dashed var(--yellow);border-radius:5px;font-size:9px;color:var(--text-muted);transition:all 0.4s">abstract onMessage</div>
                    </div>
                    <div style="background:rgba(0,0,0,0.25);border:1px solid var(--border);border-radius:9px;padding:10px">
                        <div style="font-size:11px;color:var(--green);font-weight:bold;text-align:center;margin-bottom:8px">子类 extends Listener</div>
                        <div style="font-size:9px;color:var(--text-muted);text-align:center;margin-bottom:6px">只需填三处即得完整监听器</div>
                        <div id="nl-sub0" style="padding:5px 7px;margin-bottom:4px;border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:9px;color:var(--text-muted);opacity:0.35;transition:all 0.4s">subject = 'ticket:created'</div>
                        <div id="nl-sub1" style="padding:5px 7px;margin-bottom:4px;border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:9px;color:var(--text-muted);opacity:0.35;transition:all 0.4s">queueGroupName = 'orders-service'</div>
                        <div id="nl-sub2" style="padding:5px 7px;border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:9px;color:var(--text-muted);opacity:0.35;transition:all 0.4s">onMessage(data, msg){ …; msg.ack() }</div>
                    </div>
                </div>
                <div style="margin-top:10px">
                    <div id="nl-pipe" style="position:relative;height:26px;background:rgba(0,0,0,0.25);border-radius:5px"></div>
                    <div id="nl-status" style="margin-top:6px;text-align:center;font-size:11px;color:var(--text-muted);min-height:18px"></div>
                </div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 观察：每个监听器的 ack 模式、durable、手动确认逻辑全都一样 —— 适合沉淀成抽象基类', 'info');
        codeHL([2, 3]);
        if ($('nl-fix0')) { $('nl-fix0').style.borderColor = 'var(--blue)'; $('nl-fix0').style.color = 'var(--text)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 基类固定 subscriptionOptions：setDeliverAllAvailable + setManualAckMode(true) + setDurableName', 'info');
        codeHL([18, 26]);
        if ($('nl-fix0')) { $('nl-fix0').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('nl-fix2')) { $('nl-fix2').style.borderColor = 'var(--blue)'; $('nl-fix2').style.color = 'var(--text)'; }
    }, 2400);

    State.setTimeout(function () {
        explain('③ 模板方法 listen()：固定「subscribe → 收到消息 → parseMessage → 交给 onMessage」流程', 'info');
        codeHL([29, 42]);
        if ($('nl-fix1')) { $('nl-fix1').style.borderColor = 'var(--blue)'; $('nl-fix1').style.color = 'var(--text)'; $('nl-fix1').style.background = 'rgba(0,229,255,0.06)'; }
    }, 4200);

    State.setTimeout(function () {
        explain('④ 关键：基类把会变的部分留成三个 abstract「插槽」—— subject / queueGroupName / onMessage', 'warn');
        codeHL([7, 9]);
        ['nl-slot0', 'nl-slot1', 'nl-slot2'].forEach(function (id, i) {
            State.setTimeout(function () {
                if ($(id)) { $(id).style.color = 'var(--text)'; $(id).style.background = 'rgba(234,179,8,0.08)'; }
            }, i * 400);
        });
    }, 6000);

    State.setTimeout(function () {
        explain('⑤ 子类 extends Listener 只填这三处即可：subject + queueGroupName + onMessage（含 msg.ack）', 'info');
        codeHL([50, 53]);
        ['nl-sub0', 'nl-sub1', 'nl-sub2'].forEach(function (id, i) {
            State.setTimeout(function () {
                if ($(id)) { $(id).style.opacity = '1'; $(id).style.borderColor = 'var(--green)'; $(id).style.color = 'var(--text)'; }
                var slot = $('nl-slot' + i);
                if (slot) { slot.style.borderStyle = 'solid'; slot.style.borderColor = 'var(--green)'; slot.style.background = 'rgba(34,197,94,0.08)'; }
            }, i * 500);
        });
    }, 8000);

    State.setTimeout(function () {
        explain('⑥ 运行：new TicketCreatedListener(client).listen()，事件到达 → 基类解析 → 子类 onMessage 处理后 ack', 'info');
        codeHL([43, 47]);
        flyBall($('nl-pipe'), { dir: 'l2r', label: 'ticket:created', color: 'var(--purple)', dur: '1.1s' });
        State.setTimeout(function () {
            flyBall($('nl-pipe'), { dir: 'r2l', label: 'ack', color: 'var(--green)', dur: '1s' });
            if ($('nl-status')) { $('nl-status').textContent = '✓ 收到消息 → onMessage 处理 → msg.ack() 确认'; $('nl-status').style.color = 'var(--green)'; }
        }, 1150);
    }, 10200);

    State.setTimeout(function () {
        explain('✓ 完成：抽象类用「模板方法」消除监听器样板，新建监听器只填三处，复用与一致性双赢', 'success');
        codeHL([5, 6]);
        State.setRunning(mod, false);
    }, 12400);
};

/* ═══════════════════════ 005 Subjects 枚举与事件接口 ═══════════════════════ */
S.subjectsEventsInterface = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🏷️ Subjects 枚举与事件接口 =====', 'info');
    explain('枚举统一主题名，接口约束 subject 与 data 形状，泛型绑定让收发不一致在编译期就报错', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:0.9fr 1.1fr;gap:12px;align-items:start">
                    <div style="background:rgba(0,0,0,0.25);border:1px solid var(--border);border-radius:9px;padding:10px">
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:8px">enum Subjects（统一主题名）</div>
                        <div id="se-e0" style="padding:4px 7px;margin-bottom:4px;border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:9px;color:var(--text-muted);transition:all 0.4s">TicketCreated = 'ticket:created'</div>
                        <div id="se-e1" style="padding:4px 7px;margin-bottom:4px;border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:9px;color:var(--text-muted);transition:all 0.4s">TicketUpdated = 'ticket:updated'</div>
                        <div id="se-e2" style="padding:4px 7px;margin-bottom:4px;border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:9px;color:var(--text-muted);transition:all 0.4s">OrderCreated = 'order:created'</div>
                        <div id="se-e3" style="padding:4px 7px;border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:9px;color:var(--text-muted);transition:all 0.4s">OrderUpdated = 'order:updated'</div>
                        <div style="margin-top:6px;font-size:8px;color:var(--text-muted);text-align:center">杜绝把 'ticket:created' 拼成 'ticketcreated'</div>
                    </div>
                    <div style="background:rgba(0,0,0,0.25);border:1px solid var(--border);border-radius:9px;padding:10px">
                        <div style="font-size:11px;color:var(--purple);font-weight:bold;text-align:center;margin-bottom:8px">interface 锁死 subject + data</div>
                        <div id="se-if" style="padding:6px 8px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:9px;color:var(--text-muted);line-height:1.7;transition:all 0.4s">TicketCreatedEvent {<br>&nbsp;&nbsp;subject: Subjects.TicketCreated<br>&nbsp;&nbsp;data: { id, title, price }<br>}</div>
                        <div style="margin-top:8px;font-size:10px;color:var(--text-muted);text-align:center">泛型 T 把两端绑在一起：</div>
                        <div id="se-gen" style="margin-top:4px;padding:6px 8px;border:1px dashed var(--border);border-radius:6px;font-family:var(--mono);font-size:9px;color:var(--text-muted);transition:all 0.4s">Listener&lt;T extends Event&gt;<br>subject: T['subject']　onMessage(data: T['data'])</div>
                    </div>
                </div>
                <div style="margin-top:12px">
                    <div style="font-size:10px;color:var(--text-muted);margin-bottom:5px">编译期校验：子类写错会怎样？</div>
                    <div id="se-check0" style="padding:6px 9px;margin-bottom:5px;border:1px solid var(--border);border-radius:6px;font-size:10px;color:var(--text-muted);transition:all 0.4s">subject = Subjects.TicketCreated</div>
                    <div id="se-check1" style="padding:6px 9px;border:1px solid var(--border);border-radius:6px;font-size:10px;color:var(--text-muted);transition:all 0.4s">data.name ← 访问不存在字段</div>
                </div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① events/subjects.ts：用 enum 把所有主题字符串集中固定，引用枚举成员而非裸字符串，杜绝拼写错', 'info');
        codeHL([5, 10]);
        ['se-e0', 'se-e1', 'se-e2', 'se-e3'].forEach(function (id, i) {
            State.setTimeout(function () {
                if ($(id)) { $(id).style.borderColor = 'var(--blue)'; $(id).style.color = 'var(--text)'; $(id).style.background = 'rgba(0,229,255,0.06)'; }
            }, i * 350);
        });
    }, 600);

    State.setTimeout(function () {
        explain('② 每个事件定义接口：subject 锁死为枚举的某一个成员，data 锁死为固定形状（id/title/price）', 'info');
        codeHL([13, 20]);
        if ($('se-if')) { $('se-if').style.borderColor = 'var(--purple)'; $('se-if').style.color = 'var(--text)'; $('se-if').style.background = 'rgba(168,85,247,0.06)'; }
    }, 2800);

    State.setTimeout(function () {
        explain('③ 基类用泛型 T extends Event：subject 取 T[\'subject\']、onMessage 的 data 取 T[\'data\']，两端被绑定', 'info');
        codeHL([23, 33]);
        if ($('se-gen')) { $('se-gen').style.borderStyle = 'solid'; $('se-gen').style.borderColor = 'var(--blue)'; $('se-gen').style.color = 'var(--text)'; }
    }, 4600);

    State.setTimeout(function () {
        explain('④ 子类 Listener<TicketCreatedEvent>：subject 必须是 Subjects.TicketCreated，写别的编译报错', 'info');
        codeHL([34, 35]);
        if ($('se-check0')) { $('se-check0').style.borderColor = 'var(--green)'; $('se-check0').style.background = 'rgba(34,197,94,0.08)'; $('se-check0').style.color = 'var(--text)'; $('se-check0').textContent = '✓ subject = Subjects.TicketCreated（合法）'; }
    }, 6600);

    State.setTimeout(function () {
        explain('⑤ data 形状也受约束：访问 data.name（不存在的字段）→ TS 编译期直接报错，运行前就拦住 bug', 'warn');
        codeHL([37, 38]);
        if ($('se-check1')) { $('se-check1').style.borderColor = 'var(--red)'; $('se-check1').style.background = 'rgba(239,68,68,0.08)'; $('se-check1').style.color = 'var(--text)'; $('se-check1').textContent = '✗ data.name → 编译错误：该事件 data 无 name 字段'; }
    }, 8600);

    State.setTimeout(function () {
        explain('✓ 完成：枚举防主题拼写错 + 接口约束 data 形状 + 泛型绑定，让事件收发契约在编译期就有类型保险', 'success');
        codeHL([2, 3]);
        State.setRunning(mod, false);
    }, 10600);
};

/* ═══════════════════════ 006 Publisher 抽象类与 NATS 单例 ═══════════════════════ */
S.publisherSingleton = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📡 Publisher 抽象类与 NATS 单例 =====', 'info');
    explain('Publisher 对称封装 publish；NATS 客户端单例 natsWrapper.client 跨文件共享一条连接', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start;margin-bottom:12px">
                    <div style="background:rgba(0,0,0,0.25);border:1px solid var(--border);border-radius:9px;padding:10px">
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:6px">🎧 Listener（对称参照）</div>
                        <div style="padding:5px 7px;border:1px solid var(--border);border-radius:5px;font-size:9px;color:var(--text-muted)">abstract subject · listen() · onMessage</div>
                    </div>
                    <div style="background:rgba(0,0,0,0.25);border:1px solid var(--border);border-radius:9px;padding:10px">
                        <div style="font-size:11px;color:var(--green);font-weight:bold;text-align:center;margin-bottom:6px">📡 Publisher（对称封装）</div>
                        <div id="ps-pub0" style="padding:5px 7px;margin-bottom:4px;border:1px dashed var(--border);border-radius:5px;font-size:9px;color:var(--text-muted);transition:all 0.4s">abstract subject（子类填）</div>
                        <div id="ps-pub1" style="padding:5px 7px;border:1px solid var(--border);border-radius:5px;font-size:9px;color:var(--text-muted);transition:all 0.4s">publish(data: T['data'])（基类提供）</div>
                    </div>
                </div>
                <div style="font-size:11px;color:var(--yellow);font-weight:bold;text-align:center;margin-bottom:6px">NATS 客户端单例 · 跨文件共享一条连接</div>
                <div style="display:flex;align-items:center;gap:10px">
                    <div id="ps-wrap" style="text-align:center;padding:10px 12px;border:2px solid var(--border);border-radius:10px;transition:all 0.5s">
                        <div style="font-size:20px">🔌</div>
                        <div style="font-size:10px;color:var(--text);font-weight:bold">natsWrapper</div>
                        <div id="ps-conn" style="font-size:8px;color:var(--text-muted);margin-top:2px">未连接</div>
                    </div>
                    <div id="ps-pipe" style="position:relative;flex:1;height:26px;background:rgba(0,0,0,0.25);border-radius:5px"></div>
                    <div id="ps-nats" style="text-align:center;padding:10px 12px;border:1px solid var(--border);border-radius:10px;transition:all 0.5s">
                        <div style="font-size:20px">🛰️</div>
                        <div style="font-size:10px;color:var(--text)">NATS Server</div>
                    </div>
                </div>
                <div id="ps-files" style="margin-top:10px;display:flex;gap:8px;justify-content:space-around"></div>
                <div id="ps-status" style="margin-top:10px;text-align:center;font-size:11px;color:var(--text-muted);min-height:18px"></div>
            </div>`;
        var fb = $('ps-files');
        if (fb) {
            ['index.ts', 'tickets 路由', 'orders 路由'].forEach(function (name, i) {
                var d = document.createElement('div');
                d.id = 'ps-f-' + i;
                d.style.cssText = 'flex:1;text-align:center;padding:6px;border:1px solid var(--border);border-radius:7px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.5s';
                d.innerHTML = '📄 ' + name + '<br><span style="font-size:8px">natsWrapper.client</span>';
                fb.appendChild(d);
            });
        }
    }

    State.setTimeout(function () {
        explain('① Publisher 与 Listener 对称：同样是 abstract 类、同样留 abstract subject 给子类填', 'info');
        codeHL([4, 6]);
        if ($('ps-pub0')) { $('ps-pub0').style.borderStyle = 'solid'; $('ps-pub0').style.borderColor = 'var(--green)'; $('ps-pub0').style.color = 'var(--text)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 基类对称封装 publish(data)：data 形状受泛型 T 约束，把 data JSON.stringify 后发给 client.publish', 'info');
        codeHL([10, 18]);
        if ($('ps-pub1')) { $('ps-pub1').style.borderColor = 'var(--green)'; $('ps-pub1').style.color = 'var(--text)'; $('ps-pub1').style.background = 'rgba(34,197,94,0.06)'; }
    }, 2400);

    State.setTimeout(function () {
        explain('③ 子类 TicketCreatedPublisher 只填 subject —— publish 已由基类提供，无需重写（与 Listener 完全对称）', 'info');
        codeHL([22, 24]);
        if ($('ps-pub0')) $('ps-pub0').style.boxShadow = '0 0 8px rgba(34,197,94,0.3)';
    }, 4200);

    State.setTimeout(function () {
        explain('④ NATS 客户端单例 natsWrapper：用私有 _client + getter，连接前访问 client 直接抛错（强约束）', 'warn');
        codeHL([28, 34]);
        if ($('ps-wrap')) { $('ps-wrap').style.borderColor = 'var(--yellow)'; }
        if ($('ps-conn')) { $('ps-conn').textContent = '⚠️ 未连接时访问 client 抛错'; $('ps-conn').style.color = 'var(--yellow)'; }
    }, 6000);

    State.setTimeout(function () {
        explain('⑤ index.ts 启动时 connect 一次，建立唯一连接（整个服务只此一条，避免重复连接）', 'info');
        codeHL([36, 40]);
        if ($('ps-conn')) { $('ps-conn').textContent = '✓ 已连接（唯一实例）'; $('ps-conn').style.color = 'var(--green)'; }
        if ($('ps-wrap')) { $('ps-wrap').style.borderColor = 'var(--green)'; $('ps-wrap').style.background = 'rgba(34,197,94,0.06)'; }
        flyBall($('ps-pipe'), { dir: 'l2r', label: 'connect', color: 'var(--green)', dur: '1s' });
        if ($('ps-nats')) $('ps-nats').style.borderColor = 'var(--green)';
    }, 8000);

    State.setTimeout(function () {
        explain('⑥ 其它文件直接用 natsWrapper.client 复用这条连接 —— 单例让连接跨文件共享', 'info');
        codeHL(43);
        ['ps-f-0', 'ps-f-1', 'ps-f-2'].forEach(function (id, i) {
            State.setTimeout(function () {
                if ($(id)) { $(id).style.opacity = '1'; $(id).style.borderColor = 'var(--blue)'; $(id).style.color = 'var(--text)'; }
            }, i * 450);
        });
    }, 10000);

    State.setTimeout(function () {
        explain('⑦ 发布演示：new TicketCreatedPublisher(natsWrapper.client).publish({...}) 发出 ticket:created 事件', 'info');
        codeHL([44, 46]);
        flyBall($('ps-pipe'), { dir: 'l2r', label: 'ticket:created', color: 'var(--purple)', dur: '1.1s' });
        if ($('ps-status')) { $('ps-status').textContent = '📤 事件已发布到 NATS（经共享的那条连接）'; $('ps-status').style.color = 'var(--green)'; }
    }, 11800);

    State.setTimeout(function () {
        explain('⑧ 测试友好：jest.mock 整体替换 natsWrapper，断言 publish 被调用，无需真连 NATS', 'info');
        codeHL(47);
        if ($('ps-wrap')) { $('ps-wrap').style.borderColor = 'var(--purple)'; $('ps-wrap').style.background = 'rgba(168,85,247,0.06)'; }
        if ($('ps-conn')) { $('ps-conn').textContent = '🧪 测试中被整体 mock'; $('ps-conn').style.color = 'var(--purple)'; }
    }, 13800);

    State.setTimeout(function () {
        explain('✓ 完成：Publisher 对称封装发布 + NATS 单例共享连接，发布端补齐且连接复用、可测试', 'success');
        codeHL([1, 2]);
        State.setRunning(mod, false);
    }, 15600);
};

})(window.Simulators);
