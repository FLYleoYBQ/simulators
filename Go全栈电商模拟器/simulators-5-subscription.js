/**
 * 模块五 · 订阅与周期扣费 —— 主面板模拟器
 *
 * 对应章节：第 5 章（Stripe Plan / 订阅前端 JS / 创建 customer 并订阅 / 保存订阅交易 / Bronze 收据页）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染动画。
 *
 * 约定：
 *   - 所有定时器使用 State.setTimeout / State.setInterval
 *   - 所有 DOM 访问用 if ($('xxx')) 防御
 *   - 每步用 codeHL(行号) 点亮 codes/code-5-subscription.js 中对应代码行（行号已逐行核对，不越界）
 *   - 结尾必须 explain('✓...', 'success') + State.setRunning(mod, false)
 *
 * 内容来源（铁律：只能来自字幕）：05/002、05/005-006、05/008-009、05/010-011、05/012。
 */

// 公共助手 spd / viz / setMetrics / codeHL 定义在 simulators-common.js（先加载）
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M5-01 Stripe Plan 与订阅机制 ====================
Simulators.stripePlan = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== Stripe Plan 与订阅机制 =====', 'info');
    explain('卖订阅前，要先在 Stripe 后台 Dashboard 建一个 Plan：选标准定价、$20 CAD、按月循环计费。', 'info');
    explain('保存后会拿到一个 Price ID（price_…），这才是订阅要用的 plan id，务必记下来。', 'info');
    explain('关键区别：一次性付款只创建一次 PaymentIntent 付一次款；订阅则让 Stripe 之后每月自动开票扣费。', 'info');
    setMetrics('0', '-', 'Plan/Price');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:12px">🗂️ 后台建 Plan → 区分一次性付款 vs 订阅</div>
            <div style="max-width:340px;margin:0 auto;border:1px solid var(--border);border-radius:8px;overflow:hidden">
                <div style="background:rgba(0,229,255,.12);color:var(--blue);text-align:center;padding:6px;font-size:12px;font-family:var(--mono)">Bronze Widget Plan</div>
                <div id="sp-fields"></div>
            </div>
            <div style="display:flex;gap:10px;justify-content:center;margin-top:14px">
                <div id="sp-once" style="flex:1;max-width:160px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;color:var(--text-dim);transition:all .3s">💳 一次性付款<br><small>PaymentIntent ×1</small></div>
                <div id="sp-sub" style="flex:1;max-width:160px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;color:var(--text-dim);transition:all .3s">🔁 订阅<br><small>每月自动扣费</small></div>
            </div>
            <div id="sp-pipe" class="viz-stage" style="height:30px;position:relative;margin-top:10px"></div>
            <div id="sp-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备在后台创建 Plan...</div>
        </div>
    `);

    const fields = [
        { k: '名称', v: 'Bronze Widget Plan', line: 12 },
        { k: '定价', v: '标准定价 $20 CAD', line: 13 },
        { k: '计费', v: '每月循环 recurring', line: 15 },
        { k: 'Price ID', v: 'price_xxx', line: 14 }
    ];
    fields.forEach((f, i) => {
        State.setTimeout(() => {
            explain(`填写 Plan 字段：${f.k} = ${f.v}`, 'info');
            codeHL(f.line);
            if ($('sp-fields')) {
                const row = document.createElement('div');
                row.className = 'data-in';
                row.id = 'sp-f-' + i;
                row.style.cssText = 'display:flex;justify-content:space-between;padding:8px 12px;border-top:1px solid var(--border);font-family:var(--mono);font-size:12px';
                row.innerHTML = `<span style="color:var(--text-muted)">${f.k}</span><span style="color:var(--green)">${f.v}</span>`;
                $('sp-fields').appendChild(row);
            }
            if ($('sp-status')) $('sp-status').textContent = `设置 ${f.k}`;
            setMetrics(String(i + 1));
        }, spd(600 + i * 750));
    });

    const base = 600 + fields.length * 750;

    State.setTimeout(() => {
        explain('① 一次性付款：只创建一次 PaymentIntent，付一次款，状态走到 succeeded 即结束。', 'info');
        codeHL([20, 21]);
        if ($('sp-once')) { $('sp-once').style.borderColor = 'var(--blue)'; $('sp-once').style.background = 'rgba(0,229,255,.08)'; $('sp-once').style.color = 'var(--blue)'; }
        flyBall($('sp-pipe'), { dir: 'l2r', label: '×1', color: 'var(--blue)', dur: '0.8s', top: '50%' });
        if ($('sp-status')) $('sp-status').textContent = '一次性：PaymentIntent 付一次款即结束';
    }, spd(base + 300));

    State.setTimeout(() => {
        explain('② 订阅：创建 Customer → 订阅到 Plan，之后 Stripe 每月自动开票扣费。', 'info');
        codeHL([22]);
        if ($('sp-sub')) { $('sp-sub').style.borderColor = 'var(--green)'; $('sp-sub').style.background = 'rgba(34,197,94,.08)'; $('sp-sub').style.color = 'var(--green)'; }
        flyBall($('sp-pipe'), { dir: 'l2r', label: '/月', color: 'var(--green)', dur: '0.8s', top: '50%' });
        if ($('sp-status')) $('sp-status').textContent = '订阅：Stripe 每月自动循环扣费';
    }, spd(base + 1200));

    State.setTimeout(() => {
        explain('③ 注意坑：订阅要存的是 price_ 开头的 Price ID，不是 product_ 开头的 ID（课程特意演示过）。', 'warn');
        codeHL([23, 24]);
        if ($('sp-f-3')) $('sp-f-3').innerHTML = '<span style="color:var(--text-muted)">Price ID</span><span style="color:var(--yellow)">price_… ✓（非 product_）</span>';
        if ($('sp-status')) $('sp-status').textContent = 'widget.PlanID 必须存 price_… 这个 ID';
    }, spd(base + 2100));

    State.setTimeout(() => {
        explain('✓ 后台先建好按月循环的 Plan 并记下 Price ID，订阅机制 = 创建客户 + 订阅计划 + 周期自动扣费。', 'success');
        if ($('sp-status')) $('sp-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(base + 3000));
};

// ==================== M5-02 订阅前端 JavaScript ====================
Simulators.subscribeJs = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 订阅前端 JavaScript =====', 'info');
    explain('订阅页与买一次页共用 stripe.js / Elements，但收款方式不同：这里要先创建 PaymentMethod。', 'info');
    explain('val() 先用 Bootstrap checkValidity 校验表单，再隐藏按钮、转圈，防止重复提交。', 'info');
    explain('核心差异：买一次页只取 PaymentIntent；订阅页改调 stripe.createPaymentMethod 拿到支付方式。', 'info');
    setMetrics('0', '-', 'PaymentMethod');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">💳 前端：建 PaymentMethod → 组 payload → POST 后端</div>
            <div style="display:flex;gap:6px;text-align:center;font-size:12px">
                <div id="sj-card" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">📋<br>表单校验</div>
                <div id="sj-pm" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">💳<br>PaymentMethod</div>
                <div id="sj-back" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🖥️<br>后端 API</div>
            </div>
            <div id="sj-pipe" class="viz-stage" style="height:30px;position:relative;margin-top:8px;border-bottom:1px dashed var(--border)"></div>
            <div style="max-width:340px;margin:10px auto 0;border:1px solid var(--border);border-radius:8px;overflow:hidden">
                <div style="background:rgba(0,229,255,.1);color:var(--blue);text-align:center;padding:5px;font-size:11px;font-family:var(--mono)">payload（发往后端的 JSON）</div>
                <div id="sj-payload" style="font-family:var(--mono);font-size:11px"></div>
            </div>
            <div id="sj-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备发起订阅...</div>
        </div>
    `);

    const lit = (id, color) => { if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(0,229,255,.06)'; $(id).style.color = color; } };
    const addRow = (k, v, color) => {
        if (!$('sj-payload')) return;
        const row = document.createElement('div');
        row.className = 'data-in';
        row.style.cssText = 'display:flex;justify-content:space-between;padding:5px 10px;border-top:1px solid var(--border)';
        row.innerHTML = `<span style="color:var(--text-muted)">${k}</span><span style="color:${color || 'var(--green)'}">${v}</span>`;
        $('sj-payload').appendChild(row);
    };

    State.setTimeout(() => {
        explain('① 用「可发布密钥」初始化 stripe，并声明 card / stripe（与买一次页一致）。', 'info');
        codeHL([2, 3, 4]);
        if ($('sj-status')) $('sj-status').textContent = 'stripe = Stripe(publishable_key)';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 点「订阅」触发 val()：checkValidity 校验，通过则 hidePayButton 隐藏按钮 + 转圈。', 'info');
        codeHL([7, 8, 9, 15, 16]);
        lit('sj-card', 'var(--blue)');
        if ($('sj-status')) $('sj-status').textContent = '表单校验通过 → 隐藏按钮防重复提交';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 关键：stripe.createPaymentMethod({type:"card", card, billing_details}) 创建支付方式。', 'info');
        codeHL([18, 19, 20, 21, 22, 23, 24, 25]);
        lit('sj-pm', 'var(--purple)');
        flyBall($('sj-pipe'), { dir: 'l2r', label: 'card', color: 'var(--purple)', dur: '0.9s', top: '50%' });
        if ($('sj-status')) $('sj-status').textContent = 'createPaymentMethod → 拿到 paymentMethod';
        setMetrics('3');
    }, spd(2700));

    const payloadRows = [
        { k: 'plan', v: 'price_…', color: 'var(--yellow)' },
        { k: 'payment_method', v: 'pm_…' },
        { k: 'email / last_four', v: 'jack@… / 4242' },
        { k: 'first/last_name', v: 'Jack / Jones' }
    ];
    State.setTimeout(() => {
        explain('④ then(handler)：在回调里组装 payload，带上 plan、payment_method、卡信息、姓名、金额。', 'info');
        codeHL([29, 34, 35, 36, 43, 44, 45]);
        payloadRows.forEach(r => addRow(r.k, r.v, r.color));
        if ($('sj-status')) $('sj-status').textContent = '组装 payload（含 plan + payment_method）';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ fetch POST 到 /api/create-customer-and-subscribe-to-plan，把订阅请求交给后端。', 'info');
        codeHL([48, 49, 54, 58, 59, 60]);
        lit('sj-back', 'var(--green)');
        flyBall($('sj-pipe'), { dir: 'l2r', label: 'POST', color: 'var(--green)', dur: '0.9s', top: '50%' });
        if ($('sj-status')) $('sj-status').textContent = 'POST JSON → 后端创建客户并订阅';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('⑥ 成功回调：showCardSuccess、把收据信息写进 sessionStorage，再 location.href 跳收据页。', 'info');
        codeHL([61, 62, 63, 65, 66, 67, 68, 69]);
        ['sj-card', 'sj-pm', 'sj-back'].forEach(id => { if ($(id)) $(id).style.borderColor = 'var(--green)'; });
        flyBall($('sj-pipe'), { dir: 'r2l', label: 'ok', color: 'var(--green)', dur: '0.9s', top: '50%' });
        if ($('sj-status')) $('sj-status').textContent = '存 session → 跳转 /receipt/bronze';
        setMetrics('6');
    }, spd(5700));

    State.setTimeout(() => {
        explain('✓ 订阅前端 = 校验表单 → createPaymentMethod → 组 payload POST 后端 → 跳收据页，比一次性付款多了「先建支付方式」这步。', 'success');
        if ($('sj-status')) $('sj-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(6700));
};

// ==================== M5-03 创建 customer 并订阅（核心：前后端时序） ====================
Simulators.createSubscribe = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 创建 customer 并订阅 =====', 'info');
    explain('订阅与一次性付款最大的不同：要先在 Stripe 后端创建 Customer，再把它订阅到 Plan。', 'info');
    explain('cards 包加两个方法：CreateCustomer（customer.New）与 SubscribeToPlan（sub.New）。', 'info');
    explain('注意：CreateCustomer 创建的是 Stripe 后端的客户对象，不是存进本地数据库。', 'info');
    explain('分工：前端给来 PaymentMethod，后端用私钥构造参数调 customer.New / sub.New。', 'info');
    setMetrics('0', '0', 'customer→sub');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🔁 前端 ↔ 后端 cards 包 ↔ Stripe 三方时序</div>
            <div style="display:flex;justify-content:space-between;gap:6px;text-align:center;font-size:12px">
                <div id="cs-n0" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">💻<br>前端</div>
                <div id="cs-n1" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🖥️<br>cards 包</div>
                <div id="cs-n2" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">💳<br>Stripe</div>
            </div>
            <div style="display:flex;gap:6px;margin-top:8px">
                <div id="cs-pipeA" class="viz-stage" style="flex:1;height:30px;position:relative;border-bottom:1px dashed var(--border)"></div>
                <div id="cs-pipeB" class="viz-stage" style="flex:1;height:30px;position:relative;border-bottom:1px dashed var(--border)"></div>
            </div>
            <div style="display:flex;gap:16px;justify-content:center;margin-top:8px;font-family:var(--mono);font-size:12px">
                <span>customer <b id="cs-cust" style="color:var(--text-muted)">—</b></span>
                <span>subscription <b id="cs-sub" style="color:var(--text-muted)">—</b></span>
            </div>
            <div id="cs-seq" style="display:flex;flex-direction:column;gap:4px;margin-top:10px"></div>
            <div id="cs-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备创建客户...</div>
        </div>
    `);

    const seq = (txt, color) => {
        if (!$('cs-seq')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'background:rgba(0,0,0,.25);border-left:3px solid ' + (color || 'var(--blue)') + ';border-radius:0 6px 6px 0;padding:5px 9px;font-size:11px';
        e.textContent = txt;
        $('cs-seq').appendChild(e);
    };
    const lit = (id, color) => { if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(0,229,255,.06)'; } };

    State.setTimeout(() => {
        explain('① 前端把 PaymentMethod(pm_…) 与 email POST 到后端，发起订阅请求。', 'info');
        codeHL([3, 4, 5, 6, 7]);
        lit('cs-n0', 'var(--blue)');
        flyBall($('cs-pipeA'), { dir: 'l2r', label: 'pm', color: 'var(--blue)', dur: '0.9s', top: '50%' });
        seq('① 前端 → cards：{ payment_method, email }', 'var(--blue)');
        if ($('cs-status')) $('cs-status').textContent = '前端把支付方式交给后端';
        setMetrics('1', '1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② CreateCustomer 用私钥设 stripe.Key，再构造 CustomerParams（带 PaymentMethod / Email / 默认支付方式）。', 'info');
        codeHL([10, 11, 12, 13, 14, 15, 16, 17, 18]);
        lit('cs-n1', 'var(--blue)');
        if ($('cs-status')) $('cs-status').textContent = '构造 CustomerParams + InvoiceSettings';
        setMetrics('2', '2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ customer.New(customerParams) 在 Stripe 后端创建客户；出错则用 cardErrorMessage 转可读消息。', 'info');
        codeHL([20, 21, 22, 23, 24, 25, 26, 28]);
        lit('cs-n2', 'var(--purple)');
        flyBall($('cs-pipeB'), { dir: 'l2r', label: 'customer.New', color: 'var(--purple)', dur: '1s', top: '50%' });
        if ($('cs-cust')) { $('cs-cust').textContent = 'cus_…'; $('cs-cust').style.color = 'var(--green)'; }
        seq('③ cards → Stripe：customer.New → cus_…', 'var(--purple)');
        if ($('cs-status')) $('cs-status').textContent = '✓ Stripe 后端客户已创建（cus_…）';
        setMetrics('3', '3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ SubscribeToPlan 取 cust.ID，组装订阅项 items（Plan=price_…）与 SubscriptionParams。', 'info');
        codeHL([32, 33, 34, 35, 36, 38, 39, 40, 41]);
        seq('④ cards：items = [{Plan: price_…}]，绑定 Customer', 'var(--blue)');
        if ($('cs-status')) $('cs-status').textContent = '构造 SubscriptionParams（customer + items）';
        setMetrics('4', '4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 附加元数据(last_four/card_type) 并 AddExpand 展开 latest_invoice.payment_intent，便于周期开票。', 'info');
        codeHL([42, 43, 44, 45, 46]);
        if ($('cs-status')) $('cs-status').textContent = 'AddMetadata + AddExpand(payment_intent)';
        setMetrics('5', '5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('⑥ sub.New(params) 真正订阅成功，返回完整 subscription（含订阅 ID），Stripe 之后按月扣费。', 'info');
        codeHL([48, 49, 50, 51, 52]);
        flyBall($('cs-pipeB'), { dir: 'l2r', label: 'sub.New', color: 'var(--green)', dur: '1s', top: '50%' });
        flyBall($('cs-pipeB'), { dir: 'r2l', label: 'sub_…', color: 'var(--green)', dur: '1s', top: '50%' });
        if ($('cs-sub')) { $('cs-sub').textContent = 'sub_…'; $('cs-sub').style.color = 'var(--green)'; }
        ['cs-n0', 'cs-n1', 'cs-n2'].forEach(id => { if ($(id)) $(id).style.borderColor = 'var(--green)'; });
        seq('⑥ cards → Stripe：sub.New → 订阅成功 sub_…', 'var(--green)');
        if ($('cs-status')) $('cs-status').textContent = '✓ 客户已订阅到 Plan（sub_…）';
        setMetrics('6', '6');
    }, spd(5700));

    State.setTimeout(() => {
        explain('✓ 订阅两步走：customer.New 建客户 → sub.New 订阅计划；这正是订阅区别于一次性 PaymentIntent 的核心。', 'success');
        if ($('cs-status')) $('cs-status').textContent = '✓ 创建客户并订阅完成';
        State.setRunning(mod, false);
    }, spd(6700));
};

// ==================== M5-04 保存订阅与交易信息 ====================
Simulators.saveSubscription = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 保存订阅与交易信息 =====', 'info');
    explain('订阅成功后还要把信息存到本地库：用 okay 标志逐步把关，全部成功才落库。', 'info');
    explain('SubscribeToPlan 改成返回完整 *stripe.Subscription，这样能拿到订阅 ID 备用。', 'info');
    explain('要存三类数据：customer（客户）、transaction（交易）、order（订单，关联三者）。', 'info');
    setMetrics('0', '-', 'okay 把关');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">💾 okay 逐步把关 → 三表落库</div>
            <div style="display:flex;gap:8px;justify-content:center;align-items:center;margin-bottom:6px">
                <span style="font-family:var(--mono);font-size:12px">okay = <b id="ss-okay" style="color:var(--green)">true</b></span>
            </div>
            <div id="ss-pipe" class="viz-stage" style="height:30px;position:relative;margin-bottom:8px"></div>
            <div id="ss-rows" style="max-width:360px;margin:0 auto;display:flex;flex-direction:column;gap:6px"></div>
            <div id="ss-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备保存数据...</div>
        </div>
    `);

    const steps = [
        { id: 'ss-r0', label: 'CreateCustomer', desc: '创建 Stripe 客户，失败则 okay=false', line: [35, 36, 37, 38, 39], icon: '👤' },
        { id: 'ss-r1', label: 'SubscribeToPlan → *Subscription', desc: '订阅并拿回完整 subscription（含 ID）', line: [43, 44, 45, 46, 47, 48], icon: '🔁' },
        { id: 'ss-r2', label: 'SaveCustomer（本地）', desc: '本课假定每笔订阅都是新客户', line: [53, 54, 55], icon: '🗃️' },
        { id: 'ss-r3', label: 'SaveTransaction（本地）', desc: '存金额/卡后四位/有效期；订阅无即时银行返回码', line: [62, 63, 64, 65, 66, 67, 68, 69, 71], icon: '💳' },
        { id: 'ss-r4', label: 'SaveOrder（本地）', desc: '关联 widget + transaction + customer', line: [78, 79, 80, 81, 82, 83, 84, 88], icon: '📦' }
    ];
    if ($('ss-rows')) {
        $('ss-rows').innerHTML = steps.map(s => `
            <div id="${s.id}" style="display:flex;justify-content:space-between;align-items:center;border:1px solid var(--border);border-radius:6px;padding:8px 12px;font-size:12px;transition:all .3s">
                <span>${s.icon} ${s.label}</span><span id="${s.id}-st" style="color:var(--text-muted);font-family:var(--mono)">待执行</span>
            </div>`).join('');
    }

    steps.forEach((s, i) => {
        State.setTimeout(() => {
            explain(`${i + 1}. ${s.label}：${s.desc}`, 'info');
            codeHL(s.line);
            if ($(s.id)) { $(s.id).style.borderColor = 'var(--green)'; $(s.id).style.background = 'rgba(34,197,94,.08)'; }
            if ($(s.id + '-st')) { $(s.id + '-st').textContent = '✓ 完成'; $(s.id + '-st').style.color = 'var(--green)'; }
            flyBall($('ss-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--green)', dur: '0.7s', top: '50%' });
            if ($('ss-status')) $('ss-status').textContent = s.label + ' 成功';
            setMetrics(String(i + 1));
        }, spd(700 + i * 900));
    });

    const base = 700 + steps.length * 900;

    State.setTimeout(() => {
        explain('① 只有 CreateCustomer 与 SubscribeToPlan 都成功，okay 才仍为 true，进入 if okay 落库分支。', 'info');
        codeHL([30, 52]);
        if ($('ss-status')) $('ss-status').textContent = 'if okay { … 三表落库 … }';
    }, spd(base + 200));

    State.setTimeout(() => {
        explain('② 把交易消息 txnMsg 与订阅 ID 一起放进 jsonResponse 回写前端（subscription != nil 时带 ID）。', 'info');
        codeHL([95, 96, 97, 98, 100, 101, 103, 104, 105]);
        if ($('ss-status')) $('ss-status').textContent = 'resp.ID = subscription.ID → 回写前端';
    }, spd(base + 1100));

    State.setTimeout(() => {
        explain('✓ 用 okay 串起来：建客户→订阅→存客户/交易/订单，全部成功才落库，订单里关联了 subscription 信息。', 'success');
        if ($('ss-status')) $('ss-status').textContent = '✓ 订阅与交易信息已保存';
        State.setRunning(mod, false);
    }, spd(base + 2000));
};

// ==================== M5-05 订阅收据页 ====================
Simulators.subscriptionReceipt = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 订阅收据页 =====', 'info');
    explain('订阅页只想展示一个收据，不再与后端交互，所以用一个巧办法跨页传数据。', 'info');
    explain('做法：前端把收据信息存进 sessionStorage，再 location.href 跳到 /receipt/bronze。', 'info');
    explain('收据页是纯展示路由：后端 handler 渲染空模板，数据由 JS 从 session 回填后清空。', 'info');
    setMetrics('0', '-', 'sessionStorage');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🧾 session 暂存 → 跳转 → 回填 → 清空</div>
            <div style="display:flex;gap:6px;text-align:center;font-size:12px;align-items:stretch">
                <div id="sr-n0" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">💻<br>订阅页</div>
                <div id="sr-n1" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">📦<br>session</div>
                <div id="sr-n2" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🧾<br>收据页</div>
            </div>
            <div id="sr-pipe" class="viz-stage" style="height:30px;position:relative;margin-top:8px;border-bottom:1px dashed var(--border)"></div>
            <div style="max-width:320px;margin:10px auto 0;border:1px solid var(--border);border-radius:8px;overflow:hidden">
                <div style="background:rgba(34,197,94,.12);color:var(--green);text-align:center;padding:6px;font-size:12px">Bronze Plan 收据 ✓</div>
                <div id="sr-rows" style="font-family:var(--mono);font-size:12px"></div>
            </div>
            <div id="sr-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备生成收据...</div>
        </div>
    `);

    const lit = (id, color) => { if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(0,229,255,.06)'; } };
    const rows = [
        { k: 'first_name', v: 'Jerry' },
        { k: 'last_name', v: 'Jones' },
        { k: 'amount', v: '$20.00' },
        { k: 'last_four', v: '4242' }
    ];
    if ($('sr-rows')) {
        $('sr-rows').innerHTML = rows.map((r, i) => `
            <div id="sr-r-${i}" style="display:flex;justify-content:space-between;padding:6px 12px;border-top:1px solid var(--border)">
                <span style="color:var(--text-muted)">${r.k}</span><span id="sr-v-${i}" style="color:var(--text-dim)">…</span>
            </div>`).join('');
    }

    State.setTimeout(() => {
        explain('① 订阅成功后，前端用 sessionStorage 暂存 first_name/last_name/amount/last_four。', 'info');
        codeHL([5, 6, 7, 8, 9]);
        lit('sr-n0', 'var(--blue)');
        rows.forEach((r, i) => {
            State.setTimeout(() => {
                if ($('sr-pipe')) flyBall($('sr-pipe'), { dir: 'l2r', label: r.k.split('_')[0], color: 'var(--blue)', dur: '0.6s', top: '50%' });
            }, spd(i * 200));
        });
        if ($('sr-status')) $('sr-status').textContent = 'sessionStorage 存入 4 个值';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② amount 用模板函数 formatCurrency 先格式化成 $20.00 再存，跨页也能正确显示。', 'info');
        codeHL([8, 10]);
        lit('sr-n1', 'var(--yellow)');
        if ($('sr-status')) $('sr-status').textContent = 'amount = "{{formatCurrency $widget.Price}}"';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ location.href = "/receipt/bronze" 跳转；前端路由把它指向 app.BronzePlanReceipt。', 'info');
        codeHL([10, 12, 13]);
        flyBall($('sr-pipe'), { dir: 'l2r', label: '跳转', color: 'var(--green)', dur: '0.9s', top: '50%' });
        if ($('sr-status')) $('sr-status').textContent = 'mux.Get("/receipt/bronze", BronzePlanReceipt)';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 后端 BronzePlanReceipt 只渲染 receipt-plan 模板，模板数据留空（数据全在 session）。', 'info');
        codeHL([15, 16, 17, 18, 19, 20, 21]);
        lit('sr-n2', 'var(--green)');
        if ($('sr-status')) $('sr-status').textContent = 'renderTemplate("receipt-plan", &templateData{})';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 收据页 JS 检查 session 有值，则把 4 个 span 用 innerHTML 回填，最后 sessionStorage.clear()。', 'info');
        codeHL([23, 24, 25, 28, 29, 30, 31, 32, 33]);
        flyBall($('sr-pipe'), { dir: 'r2l', label: '回填', color: 'var(--green)', dur: '0.9s', top: '50%' });
        rows.forEach((r, i) => {
            if ($('sr-v-' + i)) { $('sr-v-' + i).textContent = r.v; $('sr-v-' + i).style.color = 'var(--green)'; }
        });
        ['sr-n0', 'sr-n1', 'sr-n2'].forEach(id => { if ($(id)) $(id).style.borderColor = 'var(--green)'; });
        if ($('sr-status')) $('sr-status').textContent = 'span 回填完成 → session 清空，不留残留';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('✓ 订阅收据靠 sessionStorage 跨页传值：存→跳→渲染空模板→回填→清空，纯前端展示不再访问后端。', 'success');
        if ($('sr-status')) $('sr-status').textContent = '✓ Bronze Plan 收据已展示';
        State.setRunning(mod, false);
    }, spd(5600));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
