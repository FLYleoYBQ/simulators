/**
 * 模块九 · 订单服务与乐观并发 (orders) —— 动画模拟器
 * 知识点: ordersServiceSetup / orderStatusEnum / mongooseRefs /
 *         orderExpirationTime / optimisticConcurrency / eventVersioning
 *
 * 画机制本身（Orders 同步直连 tickets 的耦合 vs 监听事件维护本地副本 /
 * OrderStatus 四态状态机迁移 / ref+populate 与 $in 预留查询防超卖 /
 * expiresAt 算 15 分钟并发 OrderCreated 时间锚点 /
 * update-if-current 版本号冲突两并发只一个成功 /
 * 事件带 version、监听器按 version-1 衔接、乱序不 ack 重投按序收敛）。
 * 每步用 codeHL 点亮 codes/code-9-orders.js 对应行（行号不越界）。
 * 素材忠实取材自第 17 / 19 章字幕（001/006/010/011/014/016/013/020/032）。
 */
(function (S) {

/* ═══════════════════════ 001 Orders 服务与服务耦合 ═══════════════════════ */
S.ordersServiceSetup = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🧾 Orders 服务与服务耦合 =====', 'info');
    explain('左：下单时同步直连 Tickets 服务（耦合）；右：监听 ticket 事件在本地维护副本，下单只读自己的库', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:10px;color:var(--text-muted);margin-bottom:8px">Orders 服务：下单需知道「票价」与「票是否可订」</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start">
                    <div id="os-bad" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:12px;transition:all 0.5s">
                        <div style="font-size:12px;color:var(--text-dim);font-weight:bold;text-align:center;margin-bottom:8px">❌ 反例 · 同步直连</div>
                        <div style="display:flex;align-items:center;justify-content:center;gap:6px">
                            <div id="os-o1" style="text-align:center;padding:8px 6px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text);transition:all 0.4s">🧾 Orders</div>
                            <div id="os-arrow1" style="font-size:14px;color:var(--text-muted);transition:all 0.4s">─HTTP→</div>
                            <div id="os-t1" style="text-align:center;padding:8px 6px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text);transition:all 0.4s">🎟️ Tickets</div>
                        </div>
                        <div id="os-bad-note" style="margin-top:10px;font-size:9px;color:var(--text-muted);text-align:center;min-height:28px"></div>
                    </div>
                    <div id="os-good" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:12px;transition:all 0.5s">
                        <div style="font-size:12px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:8px">✅ 正解 · 本地副本</div>
                        <div style="display:flex;align-items:center;justify-content:center;gap:5px">
                            <div id="os-src" style="text-align:center;padding:6px 5px;border:1px solid var(--border);border-radius:6px;font-size:8px;color:var(--text-dim);transition:all 0.4s">🎟️ 票数据源</div>
                            <div id="os-evt" style="font-size:10px;color:var(--text-muted);transition:all 0.4s">─event→</div>
                            <div id="os-o2" style="text-align:center;padding:6px 5px;border:1px solid var(--border);border-radius:6px;font-size:8px;color:var(--text);transition:all 0.4s">🧾 Orders</div>
                        </div>
                        <div id="os-copy" style="margin-top:8px;padding:6px;border:1px dashed var(--border);border-radius:6px;font-size:8px;color:var(--text-muted);transition:all 0.4s">
                            <div style="text-align:center;color:var(--text-dim)">Orders 本地 tickets 副本</div>
                            <div id="os-copy-fields" style="text-align:center;margin-top:3px;font-family:var(--mono);color:var(--text-muted)">title · price · version</div>
                        </div>
                        <div id="os-good-note" style="margin-top:8px;font-size:9px;color:var(--text-muted);text-align:center;min-height:14px"></div>
                    </div>
                </div>
                <div id="os-stream" style="margin-top:12px;padding:8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s">
                    <div style="text-align:center;font-size:9px;color:var(--text-dim);margin-bottom:6px">事件流维护副本</div>
                    <div style="display:flex;gap:6px;justify-content:center">
                        <div id="os-e0" style="flex:1;text-align:center;padding:5px 3px;border:1px solid var(--border);border-radius:5px;font-size:8px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">ticket:created<br>→ 插入副本</div>
                        <div id="os-e1" style="flex:1;text-align:center;padding:5px 3px;border:1px solid var(--border);border-radius:5px;font-size:8px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">ticket:updated<br>→ 更新 title/price</div>
                    </div>
                </div>
                <div id="os-impact" style="margin-top:10px;text-align:center;font-size:11px;color:var(--text-muted);min-height:18px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① Orders 服务管下单/更新/支付：一条 Order 要存 userId、status、expiresAt 以及它锁定的 ticket', 'info');
        codeHL([1, 3]);
        if ($('os-o1')) { $('os-o1').style.borderColor = 'var(--blue)'; $('os-o1').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('os-o2')) { $('os-o2').style.borderColor = 'var(--blue)'; $('os-o2').style.background = 'rgba(0,229,255,0.06)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② ❌ 反例：下单时 axios 同步去问 Tickets 服务要票价 —— Tickets 挂了下单也挂，Tickets 改库结构 Orders 被迫改', 'warn');
        codeHL([5, 8]);
        if ($('os-bad')) $('os-bad').style.borderColor = 'var(--red)';
        if ($('os-arrow1')) { $('os-arrow1').style.color = 'var(--red)'; }
        if ($('os-t1')) { $('os-t1').style.borderColor = 'var(--red)'; $('os-t1').style.background = 'rgba(239,68,68,0.08)'; }
        if ($('os-bad-note')) { $('os-bad-note').innerHTML = '⚠️ 强耦合：Orders 假设了「谁提供票、用什么库」<br>下游故障 / 改造都会拖垮 Orders'; $('os-bad-note').style.color = 'var(--red)'; }
    }, 2200);

    State.setTimeout(function () {
        explain('③ ✅ 正解：Orders 库里单独建一个 tickets 集合，只复制下单时用得到的字段 title / price / version', 'info');
        codeHL([10, 12]);
        if ($('os-good')) $('os-good').style.borderColor = 'var(--blue)';
        if ($('os-copy')) { $('os-copy').style.borderColor = 'var(--blue)'; $('os-copy').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('os-copy-fields')) $('os-copy-fields').style.color = 'var(--text)';
    }, 4000);

    State.setTimeout(function () {
        explain('④ 本地副本 ticketSchema：title / price 必填，version 留给 update-if-current 插件追踪（见乐观并发一节）', 'info');
        codeHL([15, 19]);
        if ($('os-src')) { $('os-src').style.borderColor = 'var(--purple)'; }
        if ($('os-good-note')) { $('os-good-note').textContent = '下单只读自己库里的 ticket 副本，零跨服务调用'; $('os-good-note').style.color = 'var(--text)'; }
    }, 5800);

    State.setTimeout(function () {
        explain('⑤ 副本靠监听事件被动维护：ticket:created 在本地插入一条；ticket:updated 找到副本更新 title/price', 'info');
        codeHL([21, 25]);
        if ($('os-stream')) { $('os-stream').style.borderColor = 'var(--blue)'; }
        if ($('os-evt')) { $('os-evt').style.color = 'var(--green)'; }
        ['os-e0', 'os-e1'].forEach(function (id, i) {
            State.setTimeout(function () {
                var el = $(id);
                if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--green)'; el.style.background = 'rgba(34,197,94,0.08)'; el.style.color = 'var(--text)'; }
            }, i * 450);
        });
    }, 7600);

    State.setTimeout(function () {
        explain('⑥ 关键认知：Orders 只关心「有人发出了这些事件」，不关心是不是叫 tickets 的服务发的 —— 发事件方可改造甚至消失', 'info');
        codeHL([27, 29]);
        if ($('os-good')) $('os-good').style.background = 'rgba(0,229,255,0.04)';
        if ($('os-impact')) { $('os-impact').innerHTML = '🔴 同步直连 = 强耦合　|　🔵 监听事件维护本地副本 = 彻底解耦'; }
    }, 9400);

    State.setTimeout(function () {
        explain('✓ 结论：用「本地数据副本 + 事件订阅」解除服务间同步依赖，下单只读自己的库，服务可独立演化', 'success');
        codeHL([10, 12]);
        if ($('os-impact')) { $('os-impact').innerHTML = '✓ 只要事件还在发，Orders 就照常工作'; $('os-impact').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 11200);
};

/* ═══════════════════════ 002 OrderStatus 状态枚举 ═══════════════════════ */
S.orderStatusEnum = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🔁 OrderStatus 状态枚举 =====', 'info');
    explain('订单一生只在四态之一：Created / Cancelled / AwaitingPayment / Complete，构成清晰状态机', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="position:relative;min-height:170px">
                    <div id="se-created" style="position:absolute;left:38%;top:6px;width:24%;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:8px;font-size:10px;color:var(--text-muted);transition:all 0.5s">Created<br><span style="font-size:7px;color:var(--text-muted)">'created'</span></div>
                    <div id="se-cancelled" style="position:absolute;left:4%;top:118px;width:30%;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:8px;font-size:10px;color:var(--text-muted);transition:all 0.5s">Cancelled<br><span style="font-size:7px;color:var(--text-muted)">'cancelled'</span></div>
                    <div id="se-awaiting" style="position:absolute;left:66%;top:64px;width:30%;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:8px;font-size:10px;color:var(--text-muted);transition:all 0.5s">AwaitingPayment<br><span style="font-size:7px;color:var(--text-muted)">'awaiting:payment'</span></div>
                    <div id="se-complete" style="position:absolute;left:66%;top:128px;width:30%;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:8px;font-size:10px;color:var(--text-muted);transition:all 0.5s">Complete<br><span style="font-size:7px;color:var(--text-muted)">'complete'</span></div>
                    <div id="se-t-cancel" style="position:absolute;left:14%;top:70px;font-size:8px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">↙ 锁票失败/取消/过期</div>
                    <div id="se-t-await" style="position:absolute;left:58%;top:40px;font-size:8px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">锁票成功 ↘</div>
                    <div id="se-t-complete" style="position:absolute;left:78%;top:108px;font-size:8px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">付款成功 ↓</div>
                </div>
                <div id="se-flow" style="margin-top:6px;text-align:center;font-size:10px;color:var(--text-muted);min-height:18px"></div>
                <div id="se-schema" style="margin-top:8px;padding:8px;border:1px dashed var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);transition:all 0.5s">
                    <div style="text-align:center;color:var(--text-dim)">Mongoose schema 落地约束</div>
                    <div id="se-schema-body" style="text-align:center;margin-top:4px;font-family:var(--mono);color:var(--text-muted);min-height:14px"></div>
                </div>
            </div>`;
    }

    function lightNode(id, color) {
        var el = $(id);
        if (el) { el.style.borderColor = color; el.style.color = 'var(--text)'; el.style.background = 'rgba(255,255,255,0.05)'; el.style.boxShadow = '0 0 12px ' + color; }
    }
    function lightEdge(id, color) {
        var el = $(id);
        if (el) { el.style.opacity = '1'; el.style.color = color; }
    }

    State.setTimeout(function () {
        explain('① OrderStatus 枚举放在 common 共享模块，各服务统一引用，禁止满天飞的魔法字符串', 'info');
        codeHL([1, 2]);
    }, 600);

    State.setTimeout(function () {
        explain('② Created：订单已创建，但它要买的票尚未确认锁定（此刻可能存在竞态）—— 状态机起点', 'info');
        codeHL([3, 5]);
        lightNode('se-created', 'var(--blue)');
        if ($('se-flow')) { $('se-flow').textContent = '起点：新订单默认进入 Created'; $('se-flow').style.color = 'var(--blue)'; }
    }, 2200);

    State.setTimeout(function () {
        explain('③ Cancelled 是 catch-all：① 锁票失败 ② 用户主动取消 ③ 15 分钟未付款过期，三种情况都收口到这里', 'warn');
        codeHL([7, 11]);
        lightEdge('se-t-cancel', 'var(--red)');
        lightNode('se-cancelled', 'var(--red)');
        if ($('se-flow')) { $('se-flow').textContent = 'Created ──(锁票失败 / 用户取消 / 过期)──▶ Cancelled'; $('se-flow').style.color = 'var(--red)'; }
    }, 4000);

    State.setTimeout(function () {
        explain('④ 另一条路：锁票成功 → AwaitingPayment（已锁定票，正在等待用户付款）', 'info');
        codeHL([13, 14]);
        lightEdge('se-t-await', 'var(--yellow)');
        lightNode('se-awaiting', 'var(--yellow)');
        if ($('se-flow')) { $('se-flow').textContent = 'Created ──(锁票成功，等待付款)──▶ AwaitingPayment'; $('se-flow').style.color = 'var(--yellow)'; }
    }, 5800);

    State.setTimeout(function () {
        explain('⑤ 付款成功 → Complete：订单已锁票且用户付款成功，全流程完成', 'info');
        codeHL([16, 17]);
        lightEdge('se-t-complete', 'var(--green)');
        lightNode('se-complete', 'var(--green)');
        if ($('se-flow')) { $('se-flow').textContent = 'AwaitingPayment ──(付款成功)──▶ Complete'; $('se-flow').style.color = 'var(--green)'; }
    }, 7600);

    State.setTimeout(function () {
        explain('⑥ 状态机全貌：Created 分叉到 Cancelled 或 AwaitingPayment，AwaitingPayment 再到 Complete', 'info');
        codeHL([20, 23]);
        if ($('se-flow')) { $('se-flow').innerHTML = 'Created → {Cancelled | AwaitingPayment → Complete}'; $('se-flow').style.color = 'var(--purple)'; }
    }, 9400);

    State.setTimeout(function () {
        explain('⑦ 在 Mongoose schema 上落地约束：enum 只允许枚举内取值，default 让新订单默认 Created', 'info');
        codeHL([26, 33]);
        if ($('se-schema')) { $('se-schema').style.borderColor = 'var(--purple)'; $('se-schema').style.background = 'rgba(168,85,247,0.06)'; }
        if ($('se-schema-body')) { $('se-schema-body').textContent = "enum: Object.values(OrderStatus), default: Created"; $('se-schema-body').style.color = 'var(--text)'; }
    }, 11200);

    State.setTimeout(function () {
        explain('✓ 结论：用枚举 + schema enum 把订单生命周期固化成状态机，TS 类型与数据库约束双重收口 status', 'success');
        codeHL([3, 5]);
        if ($('se-flow')) { $('se-flow').textContent = '✓ 四态状态机：取值合法、流转清晰、各服务统一'; $('se-flow').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 13000);
};

/* ═══════════════════════ 003 Mongoose Refs 与预留查询 ═══════════════════════ */
S.mongooseRefs = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🎟️ Mongoose Refs 与预留查询 =====', 'info');
    explain('Order 用 ref 关联 Ticket；下单前用 $in 查这张票是否已被未取消订单占用，防一票多卖', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:10px">
                    <div id="mr-order" style="text-align:center;padding:6px 8px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text);transition:all 0.4s">Order.ticket</div>
                    <div id="mr-ref" style="font-size:9px;color:var(--text-muted);transition:all 0.4s">─ref→</div>
                    <div id="mr-ticket" style="text-align:center;padding:6px 8px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text);transition:all 0.4s">🎟️ Ticket#42<br><span style="font-size:7px;color:var(--text-muted)">concert · $20</span></div>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start">
                    <div id="mr-ua" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--text-dim);font-weight:bold;text-align:center;margin-bottom:6px">👤 用户 A（先到）</div>
                        <div id="mr-a-step" style="font-size:9px;color:var(--text-muted);text-align:center;min-height:30px">点击下单同一张 Ticket#42…</div>
                        <div id="mr-a-result" style="margin-top:6px;text-align:center;font-size:11px;font-weight:bold;color:var(--text-muted);min-height:16px"></div>
                    </div>
                    <div id="mr-ub" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--text-dim);font-weight:bold;text-align:center;margin-bottom:6px">👤 用户 B（后到）</div>
                        <div id="mr-b-step" style="font-size:9px;color:var(--text-muted);text-align:center;min-height:30px">同时也想下单 Ticket#42…</div>
                        <div id="mr-b-result" style="margin-top:6px;text-align:center;font-size:11px;font-weight:bold;color:var(--text-muted);min-height:16px"></div>
                    </div>
                </div>
                <div id="mr-query" style="margin-top:10px;padding:8px;border:1px dashed var(--border);border-radius:8px;font-family:var(--mono);font-size:9px;color:var(--text-muted);text-align:center;transition:all 0.5s;min-height:16px">$in: [Created, AwaitingPayment, Complete] —— 落在其一即视为占用</div>
                <div id="mr-concl" style="margin-top:8px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① Order schema 里 ticket 字段是一个指向 Ticket 文档的 ref（ObjectId 引用本地 tickets 集合）', 'info');
        codeHL([5, 13]);
        if ($('mr-order')) { $('mr-order').style.borderColor = 'var(--blue)'; $('mr-order').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('mr-ref')) $('mr-ref').style.color = 'var(--blue)';
        if ($('mr-ticket')) { $('mr-ticket').style.borderColor = 'var(--blue)'; $('mr-ticket').style.background = 'rgba(0,229,255,0.06)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 下单路由先按 ticketId 把要买的票从本地副本查出来；查不到直接 NotFoundError', 'info');
        codeHL([15, 17]);
        if ($('mr-a-step')) { $('mr-a-step').textContent = 'A: findById(Ticket#42) ✓ 找到票'; $('mr-a-step').style.color = 'var(--text)'; }
    }, 2200);

    State.setTimeout(function () {
        explain('③ 核心校验：用 $in 查这张票是否已存在「未取消」订单（Created / AwaitingPayment / Complete 都算占用）', 'info');
        codeHL([19, 31]);
        if ($('mr-query')) { $('mr-query').style.borderColor = 'var(--yellow)'; $('mr-query').style.color = 'var(--text)'; }
    }, 4000);

    State.setTimeout(function () {
        explain('④ 用户 A 先到：此刻无任何活跃订单占用 Ticket#42 → existingOrder 为空 → 允许下单，写入 Created', 'info');
        codeHL([22, 31]);
        if ($('mr-ua')) { $('mr-ua').style.borderColor = 'var(--green)'; $('mr-ua').style.background = 'rgba(34,197,94,0.06)'; }
        if ($('mr-a-step')) $('mr-a-step').textContent = 'A: $in 查询 → 无占用';
        if ($('mr-a-result')) { $('mr-a-result').textContent = '✅ 下单成功（Created）'; $('mr-a-result').style.color = 'var(--green)'; }
        if ($('mr-ticket')) { $('mr-ticket').style.borderColor = 'var(--green)'; $('mr-ticket').innerHTML = '🎟️ Ticket#42<br><span style="font-size:7px;color:var(--green)">已被 A 锁定</span>'; }
    }, 5800);

    State.setTimeout(function () {
        explain('⑤ 用户 B 后到：同一 $in 查询此刻命中 A 的 Created 订单 → existingOrder 存在 → 抛 BadRequest 拒绝', 'warn');
        codeHL([33, 36]);
        if ($('mr-ub')) { $('mr-ub').style.borderColor = 'var(--red)'; $('mr-ub').style.background = 'rgba(239,68,68,0.06)'; }
        if ($('mr-b-step')) { $('mr-b-step').textContent = 'B: $in 查询 → 命中 A 的活跃订单'; $('mr-b-step').style.color = 'var(--text)'; }
        if ($('mr-b-result')) { $('mr-b-result').textContent = '⛔ Ticket is already reserved'; $('mr-b-result').style.color = 'var(--red)'; }
    }, 7600);

    State.setTimeout(function () {
        explain('⑥ 读取订单时 .populate("ticket") 把 ref 自动展开，直接拿到 order.ticket.price / .title', 'info');
        codeHL([38, 39]);
        if ($('mr-ref')) { $('mr-ref').textContent = '─populate→'; $('mr-ref').style.color = 'var(--purple)'; }
        if ($('mr-concl')) { $('mr-concl').innerHTML = '🟢 A 成功　⛔ B 被拒 —— 同一张票永不被两个活跃订单占用'; }
    }, 9400);

    State.setTimeout(function () {
        explain('✓ 结论：ref+populate 建立关联，$in 活跃状态查询在写入前把关，从根上杜绝超卖（一票多卖）', 'success');
        codeHL([19, 31]);
        if ($('mr-concl')) $('mr-concl').style.color = 'var(--green)';
        State.setRunning(mod, false);
    }, 11200);
};

/* ═══════════════════════ 004 订单过期时间与发布事件 ═══════════════════════ */
S.orderExpirationTime = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ⏰ 订单过期时间与发布事件 =====', 'info');
    explain('以此刻 +15 分钟算出 expiresAt 存入订单，并发布 OrderCreated 事件（data 带 expiresAt 时间锚点）', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div id="oe-const" style="text-align:center;padding:6px;border:1px dashed var(--border);border-radius:6px;font-family:var(--mono);font-size:9px;color:var(--text-muted);transition:all 0.5s">EXPIRATION_WINDOW_SECONDS = 15 * 60</div>
                <div style="margin-top:14px;position:relative;height:64px">
                    <div style="position:absolute;left:2%;right:2%;top:30px;height:3px;background:rgba(255,255,255,0.12);border-radius:2px"></div>
                    <div id="oe-bar" style="position:absolute;left:2%;top:30px;height:3px;width:0%;background:var(--blue);border-radius:2px;transition:width 1s ease-in-out"></div>
                    <div id="oe-now" style="position:absolute;left:2%;top:2px;text-align:center;transform:translateX(-30%)"><div style="font-size:8px;color:var(--blue)">now ⌚</div><div style="width:10px;height:10px;border-radius:50%;background:var(--blue);margin:2px auto"></div></div>
                    <div id="oe-exp" style="position:absolute;left:88%;top:2px;text-align:center;opacity:0.35;transition:all 0.5s"><div style="font-size:8px;color:var(--yellow)">+15min</div><div style="width:10px;height:10px;border-radius:50%;background:var(--yellow);margin:2px auto"></div><div id="oe-exp-lbl" style="font-size:7px;color:var(--text-muted)">expiresAt</div></div>
                </div>
                <div id="oe-order" style="margin-top:6px;padding:8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s">
                    <div style="text-align:center;font-size:9px;color:var(--text-dim)">Order.build()</div>
                    <div id="oe-order-body" style="text-align:center;margin-top:4px;font-family:var(--mono);font-size:9px;color:var(--text-muted);min-height:14px">userId · status:Created · expiresAt · ticket</div>
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:12px">
                    <div id="oe-pub" style="text-align:center;padding:8px 6px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text);transition:all 0.5s;min-width:88px">📤 OrderCreated<br>Publisher</div>
                    <div id="oe-pipe" style="position:relative;flex:1;height:30px"></div>
                    <div id="oe-exp-srv" style="text-align:center;padding:8px 6px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text);transition:all 0.5s;min-width:88px">⏳ expiration<br>服务</div>
                </div>
                <div id="oe-data" style="margin-top:10px;text-align:center;font-family:var(--mono);font-size:9px;color:var(--text-muted);min-height:16px"></div>
                <div id="oe-flow" style="margin-top:6px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    function flowToken(label, color) {
        var pipe = $('oe-pipe');
        if (!pipe) return;
        var t = document.createElement('div');
        t.textContent = label;
        t.style.cssText = 'position:absolute;top:50%;transform:translateY(-50%);left:0;' +
            'padding:2px 7px;border-radius:10px;font-size:9px;font-weight:bold;color:#001018;' +
            'background:' + color + ';white-space:nowrap;box-shadow:0 0 8px ' + color + ';transition:all 1s ease-in-out';
        pipe.appendChild(t);
        State.setTimeout(function () { t.style.left = 'calc(100% - 40px)'; }, 50);
        State.setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 1300);
    }

    State.setTimeout(function () {
        explain('① 把「支付时限」抽成显眼常量 EXPIRATION_WINDOW_SECONDS = 15*60，而非埋进代码深处（也可改环境变量）', 'info');
        codeHL([3, 4]);
        if ($('oe-const')) { $('oe-const').style.borderColor = 'var(--blue)'; $('oe-const').style.color = 'var(--text)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 以「此刻」new Date() 为基准，setSeconds(+15 分钟) 向后推算出过期时间点 expiration', 'info');
        codeHL([6, 8]);
        if ($('oe-bar')) $('oe-bar').style.width = '86%';
        if ($('oe-exp')) $('oe-exp').style.opacity = '1';
        if ($('oe-exp-lbl')) $('oe-exp-lbl').style.color = 'var(--yellow)';
        if ($('oe-flow')) { $('oe-flow').textContent = 'now ──── +15 分钟 ────▶ expiresAt'; $('oe-flow').style.color = 'var(--blue)'; }
    }, 2200);

    State.setTimeout(function () {
        explain('③ 构建并保存订单：status 默认 Created，expiresAt 即上面算出的过期时间，再 await order.save()', 'info');
        codeHL([10, 17]);
        if ($('oe-order')) { $('oe-order').style.borderColor = 'var(--purple)'; $('oe-order').style.background = 'rgba(168,85,247,0.06)'; }
        if ($('oe-order-body')) { $('oe-order-body').textContent = 'expiresAt = now + 15min  ✓ saved'; $('oe-order-body').style.color = 'var(--text)'; }
    }, 4000);

    State.setTimeout(function () {
        explain('④ 创建后发布 OrderCreated 事件，由过期服务（expiration）监听它，按时间点安排「到点取消」', 'info');
        codeHL([19, 21]);
        if ($('oe-pub')) { $('oe-pub').style.borderColor = 'var(--blue)'; $('oe-pub').style.background = 'rgba(0,229,255,0.06)'; }
        flowToken('OrderCreated', 'var(--blue)');
        if ($('oe-flow')) { $('oe-flow').textContent = 'Publisher → expiration：广播 OrderCreated'; $('oe-flow').style.color = 'var(--blue)'; }
    }, 5800);

    State.setTimeout(function () {
        explain('⑤ ★ 关键：data 里带上 expiresAt（toISOString 序列化）作为时间锚点，过期服务据此计算延时', 'info');
        codeHL([22, 31]);
        if ($('oe-exp-srv')) { $('oe-exp-srv').style.borderColor = 'var(--green)'; $('oe-exp-srv').style.background = 'rgba(34,197,94,0.06)'; }
        if ($('oe-data')) { $('oe-data').textContent = "data = { id, version, status, userId, expiresAt: '…Z', ticket }"; $('oe-data').style.color = 'var(--text)'; }
        if ($('oe-flow')) { $('oe-flow').textContent = '⏳ expiration 收到 expiresAt → 安排到点取消'; $('oe-flow').style.color = 'var(--green)'; }
    }, 7600);

    State.setTimeout(function () {
        explain('⑥ 最后返回 201 与订单本体给客户端，下单流程闭环', 'info');
        codeHL([33, 34]);
        if ($('oe-order-body')) { $('oe-order-body').textContent = 'res.status(201).send(order)'; $('oe-order-body').style.color = 'var(--green)'; }
    }, 9400);

    State.setTimeout(function () {
        explain('✓ 结论：过期时限抽成常量、以此刻推算 expiresAt 存库，并把它作为事件时间锚点广播出去，延时取消有据可依', 'success');
        codeHL([3, 4]);
        if ($('oe-flow')) { $('oe-flow').textContent = '✓ expiresAt 既存订单、又随事件传播'; $('oe-flow').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 11200);
};

/* ═══════════════════════ 005 乐观并发控制 OCC ═══════════════════════ */
S.optimisticConcurrency = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🔢 乐观并发控制 OCC =====', 'info');
    explain('mongoose-update-if-current：更新条件带 {id, version}，两个并发更新只有一个命中成功', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 1.1fr 1fr;gap:10px;align-items:center">
                    <div id="oc-a" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--text-dim);font-weight:bold;text-align:center;margin-bottom:4px">请求 A</div>
                        <div id="oc-a-cond" style="text-align:center;font-family:var(--mono);font-size:8px;color:var(--text-muted)">{ _id, version: 1 }</div>
                        <div id="oc-a-result" style="margin-top:6px;text-align:center;font-size:10px;font-weight:bold;color:var(--text-muted);min-height:16px"></div>
                    </div>
                    <div id="oc-db" style="background:rgba(0,0,0,0.35);border:1px solid var(--border);border-radius:10px;padding:10px;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--text-dim);font-weight:bold;text-align:center;margin-bottom:4px">🎟️ Ticket 记录</div>
                        <div id="oc-db-ver" style="text-align:center;font-family:var(--mono);font-size:18px;font-weight:bold;color:var(--blue)">version: 1</div>
                        <div id="oc-db-note" style="text-align:center;font-size:8px;color:var(--text-muted);min-height:12px">初始 version = 1</div>
                    </div>
                    <div id="oc-b" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--text-dim);font-weight:bold;text-align:center;margin-bottom:4px">请求 B</div>
                        <div id="oc-b-cond" style="text-align:center;font-family:var(--mono);font-size:8px;color:var(--text-muted)">{ _id, version: 1 }</div>
                        <div id="oc-b-result" style="margin-top:6px;text-align:center;font-size:10px;font-weight:bold;color:var(--text-muted);min-height:16px"></div>
                    </div>
                </div>
                <div id="oc-update" style="margin-top:12px;padding:8px;border:1px dashed var(--border);border-radius:8px;font-family:var(--mono);font-size:9px;color:var(--text-muted);text-align:center;transition:all 0.5s;min-height:16px">updateOne({ _id, version: 1 }, { $set:{...}, $inc:{ version: 1 } })</div>
                <div id="oc-concl" style="margin-top:8px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 在 schema 上挂 updateIfCurrentPlugin，并把默认的 __v 重命名为更直观的 version', 'info');
        codeHL([2, 6]);
        if ($('oc-db')) $('oc-db').style.borderColor = 'var(--blue)';
    }, 600);

    State.setTimeout(function () {
        explain('② 用法照旧：findById 取出 version=1 的记录 → set 改字段 → save，version 由插件自动维护', 'info');
        codeHL([8, 11]);
        if ($('oc-db-note')) { $('oc-db-note').textContent = '两个请求都读到了 version = 1'; $('oc-db-note').style.color = 'var(--text)'; }
        if ($('oc-a')) $('oc-a').style.borderColor = 'var(--yellow)';
        if ($('oc-b')) $('oc-b').style.borderColor = 'var(--yellow)';
    }, 2200);

    State.setTimeout(function () {
        explain('③ save 时 Mongoose 发出的更新等价于：条件带上「当前 version」，命中才改且 version+1', 'info');
        codeHL([12, 16]);
        if ($('oc-update')) { $('oc-update').style.borderColor = 'var(--purple)'; $('oc-update').style.color = 'var(--text)'; }
    }, 4000);

    State.setTimeout(function () {
        explain('④ 命中（库里确实是 version 1）→ 更新成功 version→2；不命中（已是别的版本）→ 0 条匹配 → 抛错', 'info');
        codeHL([18, 19]);
        if ($('oc-db-note')) $('oc-db-note').textContent = '谁先到，谁命中 version=1';
    }, 5800);

    State.setTimeout(function () {
        explain('⑤ 请求 A 先到：{ _id, version: 1 } 命中 → 改成功，记录 version 自增为 2', 'info');
        codeHL([21, 22]);
        if ($('oc-a')) { $('oc-a').style.borderColor = 'var(--green)'; $('oc-a').style.background = 'rgba(34,197,94,0.06)'; }
        if ($('oc-a-result')) { $('oc-a-result').textContent = '✅ 命中 → 成功'; $('oc-a-result').style.color = 'var(--green)'; }
        if ($('oc-db-ver')) { $('oc-db-ver').textContent = 'version: 2'; $('oc-db-ver').style.color = 'var(--green)'; }
        if ($('oc-db-note')) { $('oc-db-note').textContent = 'A 已把 version 推进到 2'; $('oc-db-note').style.color = 'var(--green)'; }
    }, 7600);

    State.setTimeout(function () {
        explain('⑥ 请求 B 随后到：仍拿 { _id, version: 1 } 去更新，但库里已是 2 → 0 条匹配 → 失败，需重试', 'warn');
        codeHL([23, 24]);
        if ($('oc-b')) { $('oc-b').style.borderColor = 'var(--red)'; $('oc-b').style.background = 'rgba(239,68,68,0.06)'; }
        if ($('oc-b-cond')) $('oc-b-cond').style.color = 'var(--red)';
        if ($('oc-b-result')) { $('oc-b-result').textContent = '❌ 无匹配 → 失败/重试'; $('oc-b-result').style.color = 'var(--red)'; }
        if ($('oc-concl')) { $('oc-concl').textContent = '两个并发更新只有一个成功，杜绝「后写覆盖先写」'; }
    }, 9400);

    State.setTimeout(function () {
        explain('✓ 结论：版本号匹配把并发/乱序更新挡下，该策略不限 MongoDB、对多数库通用；只针对更新，插入默认 version 0', 'success');
        codeHL([25, 25]);
        if ($('oc-concl')) $('oc-concl').style.color = 'var(--green)';
        State.setRunning(mod, false);
    }, 11200);
};

/* ═══════════════════════ 006 事件版本与乱序处理 ═══════════════════════ */
S.eventVersioning = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🧩 事件版本与乱序处理 =====', 'info');
    explain('事件带 version，监听器只处理「version 恰好衔接（查 version-1 命中）」的；超前的不 ack 等重投', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:10px">
                    <div style="font-size:9px;color:var(--text-muted)">本地库版本</div>
                    <div id="ev-db" style="text-align:center;padding:6px 12px;border:1px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:16px;font-weight:bold;color:var(--blue);transition:all 0.5s">v1</div>
                    <div style="font-size:8px;color:var(--text-muted)">监听器只认 version-1 命中</div>
                </div>
                <div style="display:flex;gap:8px;justify-content:center;margin-bottom:6px">
                    <div id="ev-v2" style="flex:1;text-align:center;padding:6px 4px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-muted);opacity:0.5;transition:all 0.4s">事件 v2<br><span style="font-size:7px">需库=1</span></div>
                    <div id="ev-v3" style="flex:1;text-align:center;padding:6px 4px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-muted);opacity:0.5;transition:all 0.4s">事件 v3<br><span style="font-size:7px">需库=2</span></div>
                </div>
                <div id="ev-stage" style="padding:8px;border:1px dashed var(--border);border-radius:8px;transition:all 0.5s">
                    <div style="text-align:center;font-size:9px;color:var(--text-dim)">乱序到达处理过程</div>
                    <div id="ev-log" style="margin-top:6px;font-family:var(--mono);font-size:9px;color:var(--text-muted);min-height:60px;line-height:1.7"></div>
                </div>
                <div id="ev-concl" style="margin-top:8px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    function logLine(text, color) {
        var box = $('ev-log');
        if (!box) return;
        var d = document.createElement('div');
        d.textContent = text;
        d.style.color = color || 'var(--text-muted)';
        box.appendChild(d);
    }

    State.setTimeout(function () {
        explain('① 每个事件的 data 里都带 version：四类事件统一加 version: number，作为排序依据', 'info');
        codeHL([1, 2]);
        if ($('ev-db')) $('ev-db').style.borderColor = 'var(--blue)';
    }, 600);

    State.setTimeout(function () {
        explain('② 监听器 onMessage 里只认「正好是当前版本下一个」的事件：要求库里 version 恰好等于 事件 version - 1', 'info');
        codeHL([7, 12]);
        if ($('ev-v2')) $('ev-v2').style.opacity = '1';
        if ($('ev-v3')) $('ev-v3').style.opacity = '1';
    }, 2200);

    State.setTimeout(function () {
        explain('③ 找不到匹配的前一版本 → 中间漏了事件（乱序到达）→ 不调用 msg.ack()，NATS 约 5 秒后重投', 'warn');
        codeHL([14, 19]);
    }, 4000);

    State.setTimeout(function () {
        explain('④ 乱序开始：库 version=1，v2 和 v3 都已发出，但 v3 抢先到达', 'warn');
        codeHL([30, 31]);
        if ($('ev-v3')) { $('ev-v3').style.borderColor = 'var(--yellow)'; $('ev-v3').style.background = 'rgba(245,200,66,0.08)'; $('ev-v3').style.color = 'var(--text)'; }
        logLine('v3 先到：找 version=2 的记录 → 没有', 'var(--red)');
        logLine('→ 不 ack，等 NATS 重投', 'var(--yellow)');
    }, 5800);

    State.setTimeout(function () {
        explain('⑤ 随后 v2 到达：找 version=1 的记录 → 命中 → 按序应用更新，save 后库 → 2', 'info');
        codeHL([21, 26]);
        if ($('ev-v2')) { $('ev-v2').style.borderColor = 'var(--green)'; $('ev-v2').style.background = 'rgba(34,197,94,0.1)'; $('ev-v2').style.color = 'var(--text)'; }
        if ($('ev-db')) { $('ev-db').textContent = 'v2'; $('ev-db').style.color = 'var(--green)'; $('ev-db').style.borderColor = 'var(--green)'; }
        logLine('v2 到达：找 version=1 → 命中 → 应用，库 → 2 ✓', 'var(--green)');
    }, 7600);

    State.setTimeout(function () {
        explain('⑥ v3 被重投：这次找 version=2 的记录 → 命中 → 应用，save 后库 → 3，最终按序收敛', 'info');
        codeHL([32, 33]);
        if ($('ev-v3')) { $('ev-v3').style.borderColor = 'var(--green)'; $('ev-v3').style.background = 'rgba(34,197,94,0.1)'; }
        if ($('ev-db')) { $('ev-db').textContent = 'v3'; $('ev-db').style.color = 'var(--green)'; }
        logLine('v3 重投：找 version=2 → 命中 → 应用，库 → 3 ✓', 'var(--green)');
        if ($('ev-stage')) { $('ev-stage').style.borderColor = 'var(--green)'; $('ev-stage').style.background = 'rgba(34,197,94,0.04)'; }
    }, 9400);

    State.setTimeout(function () {
        explain('✓ 结论：版本号衔接 + 超前不 ack 靠重投延后，把乱序事件重新拉回正确顺序，接收端最终一致', 'success');
        codeHL([4, 8]);
        if ($('ev-concl')) { $('ev-concl').innerHTML = '✓ 乱序 v3→v2 到达，按 version 衔接最终收敛到 v3'; $('ev-concl').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 11200);
};

})(window.Simulators);
