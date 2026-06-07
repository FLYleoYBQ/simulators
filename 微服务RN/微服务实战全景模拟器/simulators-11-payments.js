/**
 * 模块十一 · 支付服务与 Stripe (payments) —— 动画模拟器
 * 知识点: paymentsServiceSetup / stripeCharge /
 *         paymentValidation / paymentCompleteEvent
 *
 * 画机制本身（Payments 按需复制订单字段维护本地精简副本 /
 * Stripe 卡号换 token 全程不过自家服务器 / 扣款前三道闸门逐道放行或拦截 /
 * 扣款成功事件链置订单 Complete + 过期竞态守卫放过已完成订单）。
 * 每步用 codeHL 点亮 codes/code-11-payments.js 对应行（行号不越界）。
 * 素材忠实取材自第 21 章字幕（001/004/012/013/014/027/029）。
 */
(function (S) {

/* ═══════════════════════ 001 Payments 服务与字段复制 ═══════════════════════ */
S.paymentsServiceSetup = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 💳 Payments 服务与字段复制 =====', 'info');
    explain('付款要校验订单，但绝不直连 Orders 服务 —— 监听事件在本地只复制「用得上」的字段', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 44px 1fr;gap:8px;align-items:center">
                    <div id="ps-evt" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:6px">📨 OrderCreated 事件</div>
                        <div style="font-size:8px;color:var(--text-muted);text-align:center;margin-bottom:6px">Orders 服务发出的完整载荷</div>
                        <div id="ps-fid"   style="padding:3px 6px;margin-bottom:3px;border-left:3px solid var(--border);font-family:var(--mono);font-size:9px;color:var(--text-dim);transition:all 0.4s">id: "ord_91"</div>
                        <div id="ps-fst"   style="padding:3px 6px;margin-bottom:3px;border-left:3px solid var(--border);font-family:var(--mono);font-size:9px;color:var(--text-dim);transition:all 0.4s">status: "created"</div>
                        <div id="ps-fusr"  style="padding:3px 6px;margin-bottom:3px;border-left:3px solid var(--border);font-family:var(--mono);font-size:9px;color:var(--text-dim);transition:all 0.4s">userId: "u_7"</div>
                        <div id="ps-ftk"   style="padding:3px 6px;margin-bottom:3px;border-left:3px solid var(--border);font-family:var(--mono);font-size:9px;color:var(--text-dim);transition:all 0.4s">ticket: { id, title, price:20 }</div>
                        <div id="ps-fexp"  style="padding:3px 6px;margin-bottom:3px;border-left:3px solid var(--border);font-family:var(--mono);font-size:9px;color:var(--text-dim);transition:all 0.4s">expiresAt: "...15min"</div>
                        <div id="ps-fver"  style="padding:3px 6px;border-left:3px solid var(--border);font-family:var(--mono);font-size:9px;color:var(--text-dim);transition:all 0.4s">version: 0</div>
                    </div>
                    <div id="ps-filter" style="text-align:center;transition:all 0.5s">
                        <div style="font-size:18px;color:var(--text-muted)">⛂</div>
                        <div style="font-size:7px;color:var(--text-muted)">字段筛选</div>
                        <div style="font-size:16px;color:var(--text-muted)">→</div>
                    </div>
                    <div id="ps-local" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--green);font-weight:bold;text-align:center;margin-bottom:6px">🗃️ 本地精简 Order</div>
                        <div style="font-size:8px;color:var(--text-muted);text-align:center;margin-bottom:6px">Payments 自有 orders 集合</div>
                        <div id="ps-lid"  style="padding:3px 6px;margin-bottom:3px;border-left:3px solid var(--border);font-family:var(--mono);font-size:9px;color:var(--text-muted);opacity:0.35;transition:all 0.4s">_id ← 事件 id</div>
                        <div id="ps-lst"  style="padding:3px 6px;margin-bottom:3px;border-left:3px solid var(--border);font-family:var(--mono);font-size:9px;color:var(--text-muted);opacity:0.35;transition:all 0.4s">status</div>
                        <div id="ps-lusr" style="padding:3px 6px;margin-bottom:3px;border-left:3px solid var(--border);font-family:var(--mono);font-size:9px;color:var(--text-muted);opacity:0.35;transition:all 0.4s">userId</div>
                        <div id="ps-lprc" style="padding:3px 6px;margin-bottom:3px;border-left:3px solid var(--border);font-family:var(--mono);font-size:9px;color:var(--text-muted);opacity:0.35;transition:all 0.4s">price ← ticket.price</div>
                        <div id="ps-lver" style="padding:3px 6px;border-left:3px solid var(--border);font-family:var(--mono);font-size:9px;color:var(--text-muted);opacity:0.35;transition:all 0.4s">version</div>
                    </div>
                </div>
                <div id="ps-flow" style="margin-top:12px;text-align:center;font-size:10px;color:var(--text-muted);min-height:18px"></div>
                <div id="ps-concl" style="margin-top:6px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 铁律：Payments 校验订单时绝不同步直连 Orders 服务，而是监听事件、在本地维护一份订单副本', 'info');
        codeHL([1, 2]);
        if ($('ps-evt')) $('ps-evt').style.borderColor = 'var(--blue)';
    }, 600);

    State.setTimeout(function () {
        explain('② 先决定「复制哪些字段」：只留支付真正用得上的 id / status / userId / price / version', 'info');
        codeHL([6, 8]);
        if ($('ps-local')) $('ps-local').style.borderColor = 'var(--green)';
        if ($('ps-filter')) $('ps-filter').style.color = 'var(--yellow)';
    }, 2400);

    State.setTimeout(function () {
        explain('③ OrderCreated 到达：携带完整载荷（含 ticket 详情、expiresAt），但我们不会照单全收', 'info');
        codeHL([26, 28]);
        ['ps-fid', 'ps-fst', 'ps-fusr', 'ps-ftk', 'ps-fexp', 'ps-fver'].forEach(function (id) {
            var el = $(id);
            if (el) { el.style.borderLeftColor = 'var(--blue)'; el.style.color = 'var(--text)'; }
        });
        if ($('ps-flow')) $('ps-flow').textContent = '事件完整载荷抵达 Payments 的 OrderCreatedListener';
    }, 4200);

    State.setTimeout(function () {
        explain('④ 字段筛选：复制 id/status/userId/version，price 只取 ticket.price；丢弃 ticket.id/title 与 expiresAt（过期归 Expiration/Orders 管）', 'info');
        codeHL([29, 31]);
        // 被复制的字段 → 本地点亮为绿色
        [['ps-fid', 'ps-lid'], ['ps-fst', 'ps-lst'], ['ps-fusr', 'ps-lusr'], ['ps-fver', 'ps-lver']].forEach(function (pair, i) {
            State.setTimeout(function () {
                var src = $(pair[0]), dst = $(pair[1]);
                if (src) src.style.borderLeftColor = 'var(--green)';
                if (dst) { dst.style.opacity = '1'; dst.style.borderLeftColor = 'var(--green)'; dst.style.color = 'var(--text)'; }
            }, i * 320);
        });
        // ticket.price → 本地 price
        State.setTimeout(function () {
            if ($('ps-ftk')) $('ps-ftk').style.borderLeftColor = 'var(--green)';
            if ($('ps-lprc')) { $('ps-lprc').style.opacity = '1'; $('ps-lprc').style.borderLeftColor = 'var(--green)'; $('ps-lprc').style.color = 'var(--text)'; }
        }, 4 * 320);
        // expiresAt → 被丢弃（红色删除线）
        State.setTimeout(function () {
            if ($('ps-fexp')) { $('ps-fexp').style.borderLeftColor = 'var(--red)'; $('ps-fexp').style.color = 'var(--red)'; $('ps-fexp').style.textDecoration = 'line-through'; $('ps-fexp').style.opacity = '0.55'; }
            if ($('ps-ftk')) { $('ps-ftk').innerHTML = 'ticket: { <span style="color:var(--red);text-decoration:line-through">id,title</span>, price:20 }'; }
            if ($('ps-flow')) { $('ps-flow').textContent = '✓ 只搬走 id/status/userId/price/version，ticket 详情与 expiresAt 丢弃'; $('ps-flow').style.color = 'var(--green)'; }
        }, 5 * 320);
    }, 6000);

    State.setTimeout(function () {
        explain('⑤ Order.build 保存进本地集合，_id 直接采用事件携带的 id 跨服务对齐，存完 msg.ack() 确认消费', 'info');
        codeHL([33, 34]);
        if ($('ps-local')) $('ps-local').style.background = 'rgba(34,197,94,0.06)';
    }, 8200);

    State.setTimeout(function () {
        explain('⑥ 监听 OrderCancelled：按 id 找到本地副本，把 status 置为 Cancelled —— 之后必须拒绝对它的任何付款', 'warn');
        codeHL([40, 43]);
        if ($('ps-lst')) { $('ps-lst').textContent = 'status: "cancelled"'; $('ps-lst').style.borderLeftColor = 'var(--red)'; $('ps-lst').style.color = 'var(--red)'; }
        if ($('ps-flow')) { $('ps-flow').textContent = 'OrderCancelled 到达 → 本地副本 status 改为 Cancelled'; $('ps-flow').style.color = 'var(--red)'; }
    }, 10000);

    State.setTimeout(function () {
        explain('✓ 结论：本地副本保持精简（只含支付所需字段），靠事件保持与 Orders 最终一致，校验时查本地、零同步耦合', 'success');
        codeHL([15, 15]);
        if ($('ps-concl')) { $('ps-concl').innerHTML = '🟢 复制 id/status/userId/price/version　🔴 丢弃 ticket 详情 / expiresAt'; $('ps-concl').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 11800);
};

/* ═══════════════════════ 002 Stripe 收款流程 ═══════════════════════ */
S.stripeCharge = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🔐 Stripe 收款流程 =====', 'info');
    explain('真实卡号永不经过自家服务器：前端把卡号换成一次性 token，后端只拿 token 扣款', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:stretch;justify-content:space-between;gap:8px">
                    <div id="sc-browser" style="flex:1;text-align:center;padding:10px 6px;border:1px solid var(--border);border-radius:10px;transition:all 0.5s">
                        <div style="font-size:20px">🌐</div>
                        <div style="font-size:10px;color:var(--text)">浏览器</div>
                        <div style="font-size:8px;color:var(--text-muted)">Stripe.js 收银台</div>
                        <div id="sc-card" style="margin-top:6px;font-family:var(--mono);font-size:8px;color:var(--text-dim);border:1px dashed var(--border);border-radius:5px;padding:3px;transition:all 0.4s">💳 4242 4242 …</div>
                    </div>
                    <div id="sc-backend" style="flex:1;text-align:center;padding:10px 6px;border:1px solid var(--border);border-radius:10px;transition:all 0.5s">
                        <div style="font-size:20px">🖥️</div>
                        <div style="font-size:10px;color:var(--text)">自家后端</div>
                        <div style="font-size:8px;color:var(--text-muted)">Payments 服务</div>
                        <div id="sc-seen" style="margin-top:6px;font-family:var(--mono);font-size:8px;color:var(--text-muted);border:1px dashed var(--border);border-radius:5px;padding:3px;transition:all 0.4s">所见: —</div>
                    </div>
                    <div id="sc-stripe" style="flex:1;text-align:center;padding:10px 6px;border:1px solid var(--border);border-radius:10px;transition:all 0.5s">
                        <div style="font-size:20px">💠</div>
                        <div style="font-size:10px;color:var(--text)">Stripe API</div>
                        <div style="font-size:8px;color:var(--text-muted)">PCI 合规由它扛</div>
                        <div id="sc-vault" style="margin-top:6px;font-family:var(--mono);font-size:8px;color:var(--text-muted);border:1px dashed var(--border);border-radius:5px;padding:3px;transition:all 0.4s">🔒 卡号保险库</div>
                    </div>
                </div>
                <div style="margin-top:10px">
                    <div id="sc-path1" style="position:relative;height:26px;border-radius:5px;background:rgba(255,255,255,0.04);transition:all 0.5s"></div>
                    <div style="text-align:center;font-size:8px;color:var(--text-muted);margin:2px 0 8px">路径①：浏览器 ↔ Stripe（卡号只在这里流动）</div>
                    <div id="sc-path2" style="position:relative;height:26px;border-radius:5px;background:rgba(255,255,255,0.04);transition:all 0.5s"></div>
                    <div style="text-align:center;font-size:8px;color:var(--text-muted);margin-top:2px">路径②：浏览器 → 后端 → Stripe（只传 token）</div>
                </div>
                <div id="sc-flow" style="margin-top:10px;text-align:center;font-size:10px;color:var(--text-muted);min-height:18px"></div>
                <div id="sc-concl" style="margin-top:6px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    function token(pipeId, label, color, toRight) {
        var pipe = $(pipeId);
        if (!pipe) return;
        var t = document.createElement('div');
        t.textContent = label;
        t.style.cssText = 'position:absolute;top:50%;transform:translateY(-50%);' +
            (toRight ? 'left:0' : 'right:0') + ';padding:2px 7px;border-radius:10px;font-size:9px;' +
            'font-weight:bold;color:#001018;background:' + color + ';white-space:nowrap;' +
            'box-shadow:0 0 8px ' + color + ';transition:all 1s ease-in-out';
        pipe.appendChild(t);
        State.setTimeout(function () { t.style[toRight ? 'left' : 'right'] = 'calc(100% - 60px)'; }, 50);
        State.setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 1300);
    }

    State.setTimeout(function () {
        explain('① 用户看到票价与「Buy Now」，点击后 Stripe.js 弹出收银台 modal，用户在里面填姓名 + 卡号', 'info');
        codeHL([4, 6]);
        if ($('sc-browser')) { $('sc-browser').style.borderColor = 'var(--blue)'; $('sc-browser').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('sc-card')) { $('sc-card').style.borderColor = 'var(--yellow)'; $('sc-card').style.color = 'var(--yellow)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 关键：modal 由 Stripe.js 托管，这一步我们的代码完全碰不到真实卡号', 'warn');
        codeHL([7, 9]);
        if ($('sc-path1')) $('sc-path1').style.background = 'rgba(0,229,255,0.07)';
        token('sc-path1', '💳 真实卡号', 'var(--yellow)', true);
        if ($('sc-flow')) $('sc-flow').textContent = '浏览器把卡号直接发给 Stripe（不经过自家后端）';
    }, 2400);

    State.setTimeout(function () {
        explain('③ Stripe 收到卡号，存进自己的保险库，换回一个一次性 token（预授权、尚未扣款）', 'info');
        codeHL([10, 12]);
        token('sc-path1', '🎫 token', 'var(--green)', false);
        if ($('sc-stripe')) { $('sc-stripe').style.borderColor = 'var(--green)'; $('sc-stripe').style.background = 'rgba(34,197,94,0.06)'; }
        if ($('sc-vault')) { $('sc-vault').style.borderColor = 'var(--green)'; $('sc-vault').style.color = 'var(--green)'; }
    }, 4200);

    State.setTimeout(function () {
        explain('④ 我们的 JS 只拿到 token，再把 token + orderId POST 给后端 —— 卡号始终留在路径①', 'info');
        codeHL([13, 18]);
        if ($('sc-path2')) $('sc-path2').style.background = 'rgba(168,85,247,0.07)';
        token('sc-path2', '🎫 token + orderId', 'var(--purple)', true);
        if ($('sc-backend')) $('sc-backend').style.borderColor = 'var(--purple)';
        if ($('sc-seen')) { $('sc-seen').textContent = '所见: 🎫 token'; $('sc-seen').style.borderColor = 'var(--purple)'; $('sc-seen').style.color = 'var(--purple)'; }
    }, 6000);

    State.setTimeout(function () {
        explain('⑤ 后端只收到 token，用私钥客户端调 stripe.charges.create({ source: token, amount })，source 是 token 而非卡号', 'info');
        codeHL([27, 31]);
        token('sc-path2', 'charge(source=token)', 'var(--blue)', true);
        if ($('sc-flow')) { $('sc-flow').textContent = '后端 → Stripe：用 token 发起真正扣款（amount 以「分」计，$20→2000）'; $('sc-flow').style.color = 'var(--blue)'; }
    }, 7800);

    State.setTimeout(function () {
        explain('⑥ Stripe 用 token 找回卡号完成扣款，返回成功 → 后端 201 回包，全程后端零接触卡号', 'success');
        codeHL([32, 33]);
        token('sc-path2', '✓ 201 success', 'var(--green)', false);
        if ($('sc-backend')) $('sc-backend').style.background = 'rgba(34,197,94,0.06)';
    }, 9600);

    State.setTimeout(function () {
        explain('✓ 结论：卡号只在「浏览器 ↔ Stripe」之间流动，自家服务器从不接触 → 免去 PCI 合规重担', 'success');
        codeHL([34, 35]);
        if ($('sc-seen')) $('sc-seen').textContent = '所见: 全程仅 🎫 token';
        if ($('sc-concl')) { $('sc-concl').innerHTML = '🟡 卡号止步于路径①　🟣 自家服务器只见 token　🔒 PCI 合规交给 Stripe'; $('sc-concl').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 11400);
};

/* ═══════════════════════ 003 支付前的订单校验 ═══════════════════════ */
S.paymentValidation = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🚦 支付前的订单校验 =====', 'info');
    explain('真正 charge 之前请求要穿过三道闸门：存在 / 属本人 / 未取消，任一不过直接拒绝、绝不扣款', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                    <div id="pv-req" style="text-align:center;padding:8px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s;min-width:64px">
                        <div style="font-size:16px">📨</div><div style="font-size:9px;color:var(--text)">请求</div>
                        <div style="font-size:7px;color:var(--text-muted)">token+orderId</div>
                    </div>
                    <div id="pv-g1" style="flex:1;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s">
                        <div style="font-size:9px;color:var(--text)">闸门①</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:2px">订单存在?</div>
                        <div style="font-size:7px;color:var(--text-muted)">否→404</div>
                        <div id="pv-g1s" style="font-size:11px;margin-top:3px;min-height:14px"></div>
                    </div>
                    <div id="pv-g2" style="flex:1;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s">
                        <div style="font-size:9px;color:var(--text)">闸门②</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:2px">属当前用户?</div>
                        <div style="font-size:7px;color:var(--text-muted)">否→401</div>
                        <div id="pv-g2s" style="font-size:11px;margin-top:3px;min-height:14px"></div>
                    </div>
                    <div id="pv-g3" style="flex:1;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s">
                        <div style="font-size:9px;color:var(--text)">闸门③</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:2px">未被取消?</div>
                        <div style="font-size:7px;color:var(--text-muted)">取消→400</div>
                        <div id="pv-g3s" style="font-size:11px;margin-top:3px;min-height:14px"></div>
                    </div>
                    <div id="pv-charge" style="text-align:center;padding:8px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s;min-width:64px">
                        <div style="font-size:16px">💠</div><div style="font-size:9px;color:var(--text)">charge</div>
                        <div style="font-size:7px;color:var(--text-muted)">Stripe 扣款</div>
                    </div>
                </div>
                <div id="pv-flow" style="margin-top:14px;text-align:center;font-size:10px;color:var(--text-muted);min-height:18px"></div>
                <div id="pv-bad" style="margin-top:8px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
                <div id="pv-concl" style="margin-top:6px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    function pass(gateId, stateId) {
        var g = $(gateId), s = $(stateId);
        if (g) { g.style.borderColor = 'var(--green)'; g.style.background = 'rgba(34,197,94,0.08)'; }
        if (s) { s.textContent = '✓'; s.style.color = 'var(--green)'; }
    }
    function block(gateId, stateId) {
        var g = $(gateId), s = $(stateId);
        if (g) { g.style.borderColor = 'var(--red)'; g.style.background = 'rgba(239,68,68,0.1)'; g.style.boxShadow = '0 0 12px var(--red)'; }
        if (s) { s.textContent = '✗'; s.style.color = 'var(--red)'; }
    }

    State.setTimeout(function () {
        explain('① 路由先过中间件：requireAuth 挡掉未登录，body 校验 token/orderId 非空，validateRequest 兜底', 'info');
        codeHL([6, 13]);
        if ($('pv-req')) { $('pv-req').style.borderColor = 'var(--blue)'; $('pv-req').style.background = 'rgba(0,229,255,0.06)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 闸门①：Order.findById(orderId) 查本地副本，订单不存在则 throw NotFoundError(404)', 'info');
        codeHL([17, 20]);
        pass('pv-g1', 'pv-g1s');
        if ($('pv-flow')) $('pv-flow').textContent = '合法请求过闸门①：订单存在 ✓';
    }, 2200);

    State.setTimeout(function () {
        explain('③ 闸门②：order.userId !== currentUser.id 则 throw NotAuthorizedError(401)，防止替别人的订单付款', 'info');
        codeHL([22, 25]);
        pass('pv-g2', 'pv-g2s');
        if ($('pv-flow')) $('pv-flow').textContent = '合法请求过闸门②：订单属于当前用户 ✓';
    }, 4000);

    State.setTimeout(function () {
        explain('④ 闸门③：order.status === Cancelled 则 throw BadRequestError(400)，已取消的订单不可再付款', 'info');
        codeHL([27, 30]);
        pass('pv-g3', 'pv-g3s');
        if ($('pv-flow')) $('pv-flow').textContent = '合法请求过闸门③：订单未被取消 ✓';
    }, 5800);

    State.setTimeout(function () {
        explain('⑤ 三道闸门全过 —— 才轮到真正向 Stripe 发起 charges.create 扣款', 'success');
        codeHL([32, 37]);
        if ($('pv-charge')) { $('pv-charge').style.borderColor = 'var(--green)'; $('pv-charge').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('pv-flow')) { $('pv-flow').textContent = '✓ 三关全过 → stripe.charges.create 扣款'; $('pv-flow').style.color = 'var(--green)'; }
    }, 7600);

    State.setTimeout(function () {
        explain('⑥ 反例：另一用户拿别人的 orderId 来付款 —— 过了闸门①，却被闸门②（属本人?）当场拦下，返回 401，绝不扣款', 'warn');
        codeHL([22, 25]);
        // 重置闸门②③ 展示拦截
        if ($('pv-g2s')) $('pv-g2s').textContent = '';
        if ($('pv-g3s')) $('pv-g3s').textContent = '';
        if ($('pv-g3')) { $('pv-g3').style.borderColor = 'var(--border)'; $('pv-g3').style.background = 'transparent'; }
        if ($('pv-charge')) { $('pv-charge').style.borderColor = 'var(--border)'; $('pv-charge').style.background = 'transparent'; }
        block('pv-g2', 'pv-g2s');
        if ($('pv-bad')) { $('pv-bad').innerHTML = '🔴 非法请求：userId 不匹配 → 在闸门② 被拦下，返回 401，请求到不了 charge'; $('pv-bad').style.color = 'var(--red)'; }
    }, 9400);

    State.setTimeout(function () {
        explain('✓ 结论：扣款是最后一步，前置三关任一失败即抛错中断，钱不会被错扣 —— 校验中间件务必挂上，否则形同虚设', 'success');
        codeHL([1, 2]);
        if ($('pv-concl')) { $('pv-concl').innerHTML = '🟢 存在 → 属本人 → 未取消 → charge　🔴 任一不过即拒绝、零扣款'; $('pv-concl').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 11200);
};

/* ═══════════════════════ 004 订单完成事件与竞态收口 ═══════════════════════ */
S.paymentCompleteEvent = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🏁 订单完成事件与竞态收口 =====', 'info');
    explain('扣款成功→存 Payment→emit PaymentCreated→Orders 置 Complete；过期监听加守卫：已完成订单不再被取消', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="font-size:10px;color:var(--text-muted);text-align:center;margin-bottom:8px">事件链（左→右）</div>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:4px">
                    <div id="pc-charge" style="flex:1;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:15px">💠</div><div style="font-size:8px;color:var(--text)">扣款成功</div></div>
                    <div style="font-size:13px;color:var(--text-muted)">→</div>
                    <div id="pc-save" style="flex:1;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:15px">🧾</div><div style="font-size:8px;color:var(--text)">存 Payment</div><div style="font-size:7px;color:var(--text-muted)">orderId+stripeId</div></div>
                    <div style="font-size:13px;color:var(--text-muted)">→</div>
                    <div id="pc-emit" style="flex:1;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:15px">📤</div><div style="font-size:8px;color:var(--text)">PaymentCreated</div></div>
                    <div style="font-size:13px;color:var(--text-muted)">→</div>
                    <div id="pc-orders" style="flex:1;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:15px">📥</div><div style="font-size:8px;color:var(--text)">Orders 监听</div></div>
                </div>
                <div id="pc-order" style="margin-top:12px;text-align:center;padding:8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s">
                    <span style="font-size:9px;color:var(--text-muted)">订单 ord_91 状态：</span>
                    <span id="pc-status" style="font-family:var(--mono);font-size:12px;color:var(--yellow);font-weight:bold">AwaitingPayment</span>
                </div>
                <div style="margin-top:12px;font-size:10px;color:var(--text-muted);text-align:center">竞态：付款 vs 过期取消</div>
                <div style="display:flex;align-items:stretch;gap:8px;margin-top:6px">
                    <div id="pc-exp" style="flex:1;text-align:center;padding:8px 4px;border:1px dashed var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:14px">⏰</div><div style="font-size:8px;color:var(--text)">ExpirationComplete 到点</div></div>
                    <div id="pc-guard" style="flex:1;text-align:center;padding:8px 4px;border:1px dashed var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:14px">🛡️</div><div style="font-size:8px;color:var(--text)">守卫：已 Complete?</div><div id="pc-guards" style="font-size:8px;color:var(--text-muted);margin-top:2px;min-height:12px"></div></div>
                </div>
                <div id="pc-flow" style="margin-top:12px;text-align:center;font-size:10px;color:var(--text-muted);min-height:18px"></div>
                <div id="pc-concl" style="margin-top:6px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    function lit(id, color) {
        var el = $(id);
        if (el) { el.style.borderColor = color; el.style.background = 'rgba(255,255,255,0.06)'; }
    }

    State.setTimeout(function () {
        explain('① 扣款成功（charges.create 返回）是事件链起点：此时订单还停在 AwaitingPayment', 'info');
        codeHL([4, 6]);
        lit('pc-charge', 'var(--blue)');
    }, 600);

    State.setTimeout(function () {
        explain('② 存一条 Payment 记录：关联 orderId 与 Stripe 的 charge id（stripeId 预留给未来退款/对账）', 'info');
        codeHL([8, 10]);
        lit('pc-save', 'var(--blue)');
        if ($('pc-flow')) $('pc-flow').textContent = 'Payment.build({ orderId, stripeId: charge.id }) 已保存';
    }, 2200);

    State.setTimeout(function () {
        explain('③ 发布 PaymentCreated 事件，告诉全世界「这笔订单付过钱了」，回包 201 带 payment.id', 'info');
        codeHL([12, 18]);
        lit('pc-emit', 'var(--purple)');
        if ($('pc-flow')) $('pc-flow').textContent = 'PaymentCreatedPublisher.publish({ id, orderId, stripeId })';
    }, 4000);

    State.setTimeout(function () {
        explain('④ Orders 服务监听 PaymentCreated：按 orderId 找订单，set status = Complete 并保存、ack', 'success');
        codeHL([21, 29]);
        lit('pc-orders', 'var(--green)');
        if ($('pc-status')) { $('pc-status').textContent = 'Complete'; $('pc-status').style.color = 'var(--green)'; }
        if ($('pc-order')) { $('pc-order').style.borderColor = 'var(--green)'; $('pc-order').style.background = 'rgba(34,197,94,0.06)'; }
        if ($('pc-flow')) { $('pc-flow').textContent = '✓ 订单 ord_91 置为 Complete'; $('pc-flow').style.color = 'var(--green)'; }
    }, 5800);

    State.setTimeout(function () {
        explain('⑤ 竞态隐患：Expiration 到点仍会发 ExpirationComplete，Orders 据此取消订单 —— 但这单已付款，不该取消', 'warn');
        codeHL([33, 38]);
        lit('pc-exp', 'var(--yellow)');
        if ($('pc-flow')) { $('pc-flow').textContent = '⏰ ExpirationComplete 到达 Orders 的过期监听'; $('pc-flow').style.color = 'var(--yellow)'; }
    }, 7600);

    State.setTimeout(function () {
        explain('⑥ 修复守卫：过期监听里先判 status === Complete，是则直接 return msg.ack()，放过已完成订单、不取消', 'info');
        codeHL([42, 45]);
        if ($('pc-guard')) { $('pc-guard').style.borderColor = 'var(--purple)'; $('pc-guard').style.background = 'rgba(168,85,247,0.08)'; }
        if ($('pc-guards')) { $('pc-guards').textContent = '是 → ack 放过'; $('pc-guards').style.color = 'var(--purple)'; }
        if ($('pc-status')) { $('pc-status').textContent = 'Complete（守住）'; }
        if ($('pc-flow')) { $('pc-flow').textContent = '🛡️ 已 Complete → 守卫拦下取消逻辑，状态保持 Complete'; $('pc-flow').style.color = 'var(--purple)'; }
    }, 9400);

    State.setTimeout(function () {
        explain('✓ 结论：事件链让「付款」在 Payments/Orders 间最终一致；竞态守卫确保到点事件不会误杀已付款订单', 'success');
        codeHL([46, 47]);
        if ($('pc-concl')) { $('pc-concl').innerHTML = '🟢 扣款→存→emit→Complete　🟣 过期到点遇 Complete 直接放过'; $('pc-concl').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 11200);
};

})(window.Simulators);
