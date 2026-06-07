/**
 * 模块三 · Stripe 支付集成 —— 主面板模拟器
 *
 * 对应章节：第 3 章（虚拟终端 / stripe.js / PaymentIntent / 收据）与第 4 章（formatCurrency）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染动画。
 *
 * 约定：
 *   - 所有定时器使用 State.setTimeout / State.setInterval
 *   - 所有 DOM 访问用 if ($('xxx')) 防御
 *   - 每步用 codeHL(行号) 点亮 codes/code-3-stripe.js 中对应代码行（行号已逐行核对，不越界）
 *   - 结尾必须 explain('✓...', 'success') + State.setRunning(mod, false)
 *
 * 内容来源（铁律：只能来自字幕）：03/007、03/008、03/009-014、03/015、03/016、04/009、04/028。
 */

// 公共助手 spd / viz / setMetrics / codeHL 定义在 simulators-common.js（先加载）
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M3-01 Stripe 架构与密钥 ====================
Simulators.stripeArch = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== Stripe 架构与密钥 =====', 'info');
    explain('Stripe 用两把密钥分权：可发布密钥 pk_（前端用）与私密密钥 sk_（后端用）。', 'info');
    explain('关键合规点：敏感卡号永远不经过你自己的服务器，而是浏览器直连 Stripe。', 'info');
    setMetrics('0', '-', 'PCI 合规');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:14px">🔐 三方架构：密钥分权 + 卡号直连 Stripe</div>
            <div style="display:flex;align-items:stretch;justify-content:space-between;gap:8px">
                <div id="ar-browser" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 6px;transition:all .3s">
                    <div style="font-size:22px">💻</div>
                    <div style="font-size:12px;color:var(--text)">浏览器 / 前端</div>
                    <div id="ar-pk" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">pk_ ?</div>
                </div>
                <div id="ar-back" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 6px;transition:all .3s">
                    <div style="font-size:22px">🖥️</div>
                    <div style="font-size:12px;color:var(--text)">你的后端</div>
                    <div id="ar-sk" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">sk_ ?</div>
                </div>
                <div id="ar-stripe" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 6px;transition:all .3s">
                    <div style="font-size:22px">💳</div>
                    <div style="font-size:12px;color:var(--text)">Stripe</div>
                    <div style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">金库</div>
                </div>
            </div>
            <div id="ar-pipe" class="viz-stage" style="height:34px;position:relative;margin-top:10px"></div>
            <div id="ar-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备演示密钥分权...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 定义 Card 配置类型，持有 Secret（私钥）、Key（公钥）、Currency（货币）。', 'info');
        codeHL([4, 5, 6, 7]);
        if ($('ar-status')) $('ar-status').textContent = 'type Card struct { Secret, Key, Currency }';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② config 在应用启动时从环境变量（Makefile 注入）读取两把密钥：sk_ 与 pk_。', 'info');
        codeHL([11, 12, 13, 14]);
        if ($('ar-sk')) { $('ar-sk').textContent = 'sk_test_…'; $('ar-sk').style.color = 'var(--pink)'; }
        if ($('ar-back')) { $('ar-back').style.borderColor = 'var(--pink)'; $('ar-back').style.background = 'rgba(236,72,153,.08)'; }
        if ($('ar-status')) $('ar-status').textContent = '私密密钥 sk_ 只留在后端';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ addDefaultData 只把「可发布密钥 pk_」通过模板下发给前端页面。', 'info');
        codeHL([20, 21, 22]);
        flyBall($('ar-pipe'), { dir: 'l2r', label: 'pk_', color: 'var(--blue)', dur: '0.9s', top: '50%' });
        if ($('ar-pk')) { $('ar-pk').textContent = 'pk_test_…'; $('ar-pk').style.color = 'var(--blue)'; }
        if ($('ar-browser')) { $('ar-browser').style.borderColor = 'var(--blue)'; $('ar-browser').style.background = 'rgba(0,229,255,.08)'; }
        if ($('ar-status')) $('ar-status').textContent = '公钥 pk_ 下发前端，私钥永不下发';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ API 地址也一并通过模板数据下发；私钥则始终留在后端不外泄。', 'info');
        codeHL([23, 24, 25]);
        if ($('ar-stripe')) { $('ar-stripe').style.borderColor = 'var(--green)'; $('ar-stripe').style.background = 'rgba(34,197,94,.08)'; }
        flyBall($('ar-pipe'), { dir: 'l2r', label: '卡号', color: 'var(--green)', dur: '1.1s', top: '50%' });
        if ($('ar-status')) $('ar-status').textContent = '浏览器持 pk_ → 卡号直连 Stripe（跳过后端）';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('✓ 密钥分权 + 卡号直连 Stripe，敏感数据不落自己服务器，这是 PCI 合规支付架构的根基。', 'success');
        if ($('ar-status')) $('ar-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(4600));
};

// ==================== M3-02 stripe.js 前端集成 ====================
Simulators.stripeJs = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== stripe.js 前端集成 =====', 'info');
    explain('引入 stripe.js 后，用 Elements 挂载一个安全的卡号输入框，前端直连 Stripe。', 'info');
    explain('卡号 iframe 由 Stripe 托管，宿主页面读不到原始卡号，从源头规避泄露。', 'info');
    setMetrics('0', '-', 'Elements');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:12px">💳 用 Stripe Elements 挂载安全卡号框</div>
            <div style="max-width:360px;margin:0 auto;border:1px solid var(--border);border-radius:8px;overflow:hidden">
                <div style="background:rgba(0,229,255,.12);color:var(--blue);text-align:center;padding:6px;font-size:12px;font-family:var(--mono)">虚拟终端表单</div>
                <div style="padding:14px">
                    <div id="sj-card" style="border:1px dashed var(--border);border-radius:6px;padding:12px;font-family:var(--mono);font-size:13px;color:var(--text-dim);text-align:center;transition:all .3s">#card-element（占位）</div>
                    <div id="sj-err" style="margin-top:8px;min-height:16px;font-size:11px;color:var(--pink);text-align:center"></div>
                </div>
            </div>
            <div id="sj-pipe" class="viz-stage" style="height:34px;position:relative;margin-top:8px"></div>
            <div id="sj-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备初始化 stripe.js...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 模板底部用 <script src="…js.stripe.com/v3/"> 引入 stripe.js，并声明 card、stripe 变量。', 'info');
        codeHL([1, 2, 3]);
        if ($('sj-status')) $('sj-status').textContent = '引入 stripe.js，声明 let card / let stripe';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 用「可发布密钥」初始化 Stripe：stripe = Stripe(publishable_key)。', 'info');
        codeHL([5, 6]);
        flyBall($('sj-pipe'), { dir: 'l2r', label: 'pk_', color: 'var(--blue)', dur: '0.8s', top: '50%' });
        if ($('sj-status')) $('sj-status').textContent = 'Stripe 实例就绪（用公钥 pk_）';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 创建 stripe.elements()，并定义匹配 Bootstrap 的样式（fontSize / lineHeight）。', 'info');
        codeHL([9, 10, 11, 12, 13, 14]);
        if ($('sj-status')) $('sj-status').textContent = '创建 Elements，自定义 Stripe 风格样式';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ elements.create("card", {style, hidePostalCode}) 创建卡号框，再 card.mount("#card-element")。', 'info');
        codeHL([19, 20, 21, 22, 23]);
        if ($('sj-card')) { $('sj-card').textContent = '4242 4242 4242 4242  12/29  ···'; $('sj-card').style.borderColor = 'var(--green)'; $('sj-card').style.borderStyle = 'solid'; $('sj-card').style.color = 'var(--green)'; $('sj-card').classList.add('node-flash'); }
        if ($('sj-status')) $('sj-status').textContent = '卡号框已挂载到 #card-element';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 监听 change 事件：输入时实时显示 Stripe 返回的卡号校验错误（event.error.message）。', 'info');
        codeHL([26, 27, 28, 29, 30]);
        if ($('sj-err')) $('sj-err').textContent = 'Your card number is invalid.';
        if ($('sj-status')) $('sj-status').textContent = '边输边校验：实时回显错误信息';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('✓ stripe.js + Elements 让卡号输入安全又即时校验，是采集银行卡信息的标准做法。', 'success');
        if ($('sj-err')) { $('sj-err').textContent = ''; }
        if ($('sj-status')) $('sj-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M3-03 客户端校验 ====================
Simulators.clientValidation = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 客户端校验 =====', 'info');
    explain('点击「支付」前用 JavaScript 校验金额、持卡人、邮箱三个字段是否填写正确。', 'info');
    explain('校验通过后隐藏按钮、显示转圈，防止用户重复点击导致重复扣款。', 'info');
    setMetrics('0', '-', 'checkValidity');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:12px">📝 提交前校验 + 防重复提交</div>
            <div style="max-width:340px;margin:0 auto;display:flex;flex-direction:column;gap:8px">
                <div id="cv-f0" style="border:1px solid var(--border);border-radius:6px;padding:8px 10px;font-size:12px;display:flex;justify-content:space-between;transition:all .3s"><span>金额 amount</span><span id="cv-v0" style="color:var(--text-muted)">—</span></div>
                <div id="cv-f1" style="border:1px solid var(--border);border-radius:6px;padding:8px 10px;font-size:12px;display:flex;justify-content:space-between;transition:all .3s"><span>持卡人 cardholder</span><span id="cv-v1" style="color:var(--text-muted)">—</span></div>
                <div id="cv-f2" style="border:1px solid var(--border);border-radius:6px;padding:8px 10px;font-size:12px;display:flex;justify-content:space-between;transition:all .3s"><span>邮箱 email</span><span id="cv-v2" style="color:var(--text-muted)">—</span></div>
            </div>
            <div style="text-align:center;margin-top:12px">
                <span id="cv-btn" style="display:inline-block;background:var(--blue);color:#000;border-radius:6px;padding:8px 18px;font-size:13px;transition:all .3s">💳 支付</span>
                <span id="cv-spin" style="display:none;color:var(--yellow);font-size:13px">⏳ 处理中…</span>
            </div>
            <div id="cv-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备校验表单...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 先拿到几个 DOM 引用：消息区 card-messages、支付按钮 pay-button、转圈 processing-payment。', 'info');
        codeHL([2, 3, 4]);
        if ($('cv-status')) $('cv-status').textContent = '获取 DOM 引用（消息 / 按钮 / 转圈）';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② val() 中用 Bootstrap 的 form.checkValidity() 校验三个字段。', 'info');
        codeHL([18, 19, 21]);
        if ($('cv-status')) $('cv-status').textContent = 'form.checkValidity() 检查表单';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 若校验失败：preventDefault + stopPropagation，加 was-validated 标红并 return。', 'warn');
        codeHL([22, 23, 24, 25]);
        ['cv-f0', 'cv-f1', 'cv-f2'].forEach(id => { if ($(id)) $(id).style.borderColor = 'var(--pink)'; });
        if ($('cv-status')) $('cv-status').textContent = '空字段 → 标红并阻止提交';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 填好金额/姓名/邮箱后再校验：通过，加 was-validated 给出绿色反馈。', 'info');
        codeHL(27);
        const vals = [['cv-v0', '10.50'], ['cv-v1', 'Jack'], ['cv-v2', 'jack@jones.com']];
        vals.forEach(([id, v]) => { if ($(id)) { $(id).textContent = v; $(id).style.color = 'var(--green)'; } });
        ['cv-f0', 'cv-f1', 'cv-f2'].forEach(id => { if ($(id)) $(id).style.borderColor = 'var(--green)'; });
        if ($('cv-status')) $('cv-status').textContent = '✓ 校验通过（was-validated）';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 通过后调用 hidePayButton()：隐藏按钮、显示转圈，避免重复提交重复扣款。', 'info');
        codeHL([7, 8, 9, 30]);
        if ($('cv-btn')) $('cv-btn').style.display = 'none';
        if ($('cv-spin')) $('cv-spin').style.display = 'inline-block';
        if ($('cv-status')) $('cv-status').textContent = '隐藏支付按钮 → 显示转圈，准备调后端';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('✓ 客户端校验 + 防重复提交，既提升体验又避免重复扣款，再交给后端创建 PaymentIntent。', 'success');
        if ($('cv-status')) $('cv-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M3-04 PaymentIntent 前后端时序（核心） ====================
Simulators.paymentIntent = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== PaymentIntent 前后端时序 =====', 'info');
    explain('核心流程：前端建卡 → 调后端创建 PaymentIntent → 拿 client_secret → confirmCardPayment 完成扣款。', 'info');
    explain('PaymentIntent 是 Stripe 一次性收款的核心对象，会在交易生命周期里不断改变状态。', 'info');
    explain('注意分工：创建 PaymentIntent 用「私钥」在后端做；真正扣款用「公钥 + client_secret」在前端做。', 'info');
    setMetrics('0', '0', 'client_secret');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🔁 浏览器 ↔ 后端 API ↔ Stripe 三方时序</div>
            <div style="display:flex;justify-content:space-between;gap:6px;text-align:center;font-size:12px">
                <div id="pi-n0" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">💻<br>浏览器</div>
                <div id="pi-n1" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🖥️<br>后端 API</div>
                <div id="pi-n2" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">💳<br>Stripe</div>
            </div>
            <div style="display:flex;gap:6px;margin-top:8px">
                <div id="pi-pipeA" class="viz-stage" style="flex:1;height:30px;position:relative;border-bottom:1px dashed var(--border)"></div>
                <div id="pi-pipeB" class="viz-stage" style="flex:1;height:30px;position:relative;border-bottom:1px dashed var(--border)"></div>
            </div>
            <div style="display:flex;gap:16px;justify-content:center;margin-top:8px;font-family:var(--mono);font-size:12px">
                <span>状态 <b id="pi-state" style="color:var(--yellow)">requires_payment_method</b></span>
            </div>
            <div id="pi-seq" style="display:flex;flex-direction:column;gap:4px;margin-top:10px"></div>
            <div id="pi-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备发起收款...</div>
        </div>
    `);

    const seq = (txt, color) => {
        if (!$('pi-seq')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'background:rgba(0,0,0,.25);border-left:3px solid ' + (color || 'var(--blue)') + ';border-radius:0 6px 6px 0;padding:5px 9px;font-size:11px';
        e.textContent = txt;
        $('pi-seq').appendChild(e);
    };
    const lit = (id, color) => { if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(0,229,255,.06)'; } };

    // ① 前端 POST 金额到后端
    State.setTimeout(() => {
        explain('① 前端校验通过后 fetch POST {amount, currency} 到后端 /api/payment-intent。', 'info');
        codeHL([13, 14, 15]);
        lit('pi-n0', 'var(--blue)');
        flyBall($('pi-pipeA'), { dir: 'l2r', label: 'POST', color: 'var(--blue)', dur: '0.9s', top: '50%' });
        seq('① 浏览器 → 后端：{amount:"1050", currency:"cad"}', 'var(--blue)');
        if ($('pi-status')) $('pi-status').textContent = '前端发起请求（金额以字符串传）';
        setMetrics('1', '1');
    }, spd(700));

    // ② 后端解码请求体
    State.setTimeout(() => {
        explain('② 后端 handler 用 json.NewDecoder 解码请求体到 stripePayload。', 'info');
        codeHL([26, 28, 29]);
        lit('pi-n1', 'var(--blue)');
        if ($('pi-status')) $('pi-status').textContent = '后端解码 JSON → payload';
        setMetrics('2', '2');
    }, spd(1700));

    // ③ 金额转整数 + 构造 Card(私钥)
    State.setTimeout(() => {
        explain('③ strconv.Atoi 把金额转为整数（单位分），再用私密密钥构造 Card。', 'info');
        codeHL([35, 36, 38, 39]);
        if ($('pi-status')) $('pi-status').textContent = 'amount→int；Card{Secret: sk_…}';
        setMetrics('3', '3');
    }, spd(2700));

    // ④ 后端用私钥调 Stripe 创建 PaymentIntent
    State.setTimeout(() => {
        explain('④ card.Charge → CreatePaymentIntent：用私钥 + PaymentIntentParams 调 paymentintent.New。', 'info');
        codeHL([45, 65, 67, 68, 72]);
        lit('pi-n2', 'var(--purple)');
        flyBall($('pi-pipeB'), { dir: 'l2r', label: 'sk_', color: 'var(--purple)', dur: '0.9s', top: '50%' });
        seq('④ 后端 → Stripe：用私钥创建 PaymentIntent', 'var(--purple)');
        if ($('pi-status')) $('pi-status').textContent = 'paymentintent.New(params) 创建意图';
        setMetrics('4', '4');
    }, spd(3700));

    // ⑤ Stripe 返回 client_secret，后端回写前端
    State.setTimeout(() => {
        explain('⑤ Stripe 返回 PaymentIntent（含 client_secret），后端 MarshalIndent 回写前端。', 'info');
        codeHL([54, 55, 56, 57]);
        flyBall($('pi-pipeB'), { dir: 'r2l', label: 'secret', color: 'var(--green)', dur: '0.9s', top: '50%' });
        flyBall($('pi-pipeA'), { dir: 'r2l', label: 'JSON', color: 'var(--green)', dur: '0.9s', top: '50%' });
        seq('⑤ Stripe → 后端 → 浏览器：client_secret', 'var(--green)');
        if ($('pi-status')) $('pi-status').textContent = '前端拿到 client_secret（关键凭据）';
        setMetrics('5', '5');
    }, spd(4700));

    // ⑥ 前端 confirmCardPayment 完成扣款
    State.setTimeout(() => {
        explain('⑥ 前端用 client_secret + 卡 confirmCardPayment 完成扣款，状态变为 succeeded（别名 Charge 封装）。', 'info');
        codeHL([60, 61, 62]);
        flyBall($('pi-pipeB'), { dir: 'l2r', label: '扣款', color: 'var(--green)', dur: '1s', top: '50%' });
        if ($('pi-state')) { $('pi-state').textContent = 'succeeded'; $('pi-state').style.color = 'var(--green)'; }
        ['pi-n0', 'pi-n1', 'pi-n2'].forEach(id => { if ($(id)) $(id).style.borderColor = 'var(--green)'; });
        seq('⑥ 浏览器 → Stripe：confirmCardPayment → status=succeeded', 'var(--green)');
        if ($('pi-status')) $('pi-status').textContent = '✓ 扣款成功，PaymentIntent 状态=succeeded';
        setMetrics('6', '6');
    }, spd(5700));

    State.setTimeout(() => {
        explain('✓ 全流程：建卡 → 后端用私钥创建意图 → 前端用 client_secret 确认扣款，卡号始终不过自己服务器。', 'success');
        if ($('pi-status')) $('pi-status').textContent = '✓ 一次性收款完成';
        State.setRunning(mod, false);
    }, spd(6700));
};

// ==================== M3-05 收据生成 ====================
Simulators.receipt = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 收据生成 =====', 'info');
    explain('扣款成功后，表单 POST 到 /payment-succeeded，后端把交易信息渲染成收据页。', 'info');
    explain('前端早已把 payment_intent、payment_method、金额、货币写进隐藏字段，随表单一起提交。', 'info');
    setMetrics('0', '-', 'receipt');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🧾 PaymentSucceeded handler → 收据页</div>
            <div id="rc-pipe" class="viz-stage" style="height:30px;position:relative;margin-bottom:8px"></div>
            <div style="max-width:340px;margin:0 auto;border:1px solid var(--border);border-radius:8px;overflow:hidden">
                <div style="background:rgba(34,197,94,.12);color:var(--green);text-align:center;padding:6px;font-size:12px">Payment Succeeded ✓</div>
                <div id="rc-rows" style="font-family:var(--mono);font-size:12px"></div>
            </div>
            <div id="rc-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备生成收据...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① /payment-succeeded 是 POST，handler 先 r.ParseForm() 解析表单。', 'info');
        codeHL([6, 8]);
        flyBall($('rc-pipe'), { dir: 'l2r', label: 'POST', color: 'var(--blue)', dur: '0.8s', top: '50%' });
        if ($('rc-status')) $('rc-status').textContent = 'ParseForm 解析提交的表单';
        setMetrics('1');
    }, spd(700));

    const rows = [
        { k: '持卡人', v: 'Jack Jones', line: 15 },
        { k: '邮箱', v: 'jack@jones.com', line: 16 },
        { k: 'PaymentIntent', v: 'pi_3N…(ID)', line: 17 },
        { k: '支付方式', v: 'card', line: 18 },
        { k: '金额(分)', v: '2456', line: 19 },
        { k: '货币', v: 'cad', line: 20 }
    ];
    State.setTimeout(() => {
        explain('② 用 r.Form.Get 读取隐藏字段里回填的交易信息（持卡人/邮箱/意图/方式/金额/货币）。', 'info');
        codeHL([15, 16, 17, 18, 19, 20]);
        if ($('rc-rows')) {
            rows.forEach((r, i) => {
                const row = document.createElement('div');
                row.className = 'data-in';
                row.id = 'rc-r-' + i;
                row.style.cssText = 'display:flex;justify-content:space-between;padding:6px 12px;border-top:1px solid var(--border)';
                row.innerHTML = '<span style="color:var(--text-muted)">' + r.k + '</span><span style="color:var(--text-dim)">…</span>';
                $('rc-rows').appendChild(row);
            });
        }
        if ($('rc-status')) $('rc-status').textContent = 'r.Form.Get 读取 6 个隐藏字段';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 把这些字段塞进 map[string]interface{}，作为模板数据 data。', 'info');
        codeHL([23, 24, 25, 26, 27, 28, 29]);
        rows.forEach((r, i) => {
            if ($('rc-r-' + i)) $('rc-r-' + i).innerHTML = '<span style="color:var(--text-muted)">' + r.k + '</span><span style="color:var(--green)">' + r.v + '</span>';
        });
        if ($('rc-status')) $('rc-status').textContent = 'data := make(map[string]interface{})';
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ renderTemplate(w, r, "succeeded", &templateData{Data: data}) 渲染收据模板。', 'info');
        codeHL([32, 33, 34]);
        flyBall($('rc-pipe'), { dir: 'r2l', label: '收据', color: 'var(--green)', dur: '0.9s', top: '50%' });
        if ($('rc-status')) $('rc-status').textContent = '渲染 succeeded 模板 → 返回收据页';
        setMetrics('4');
    }, spd(3900));

    State.setTimeout(() => {
        explain('✓ 收据把交易凭证展示给客户；真实收据只显示卡后四位、金额、银行返回码等安全信息。', 'success');
        if ($('rc-status')) $('rc-status').textContent = '✓ 收据已生成';
        State.setRunning(mod, false);
    }, spd(4800));
};

// ==================== M3-06 formatCurrency 模板函数 ====================
Simulators.formatCurrency = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== formatCurrency 模板函数 =====', 'info');
    explain('Stripe 金额以「分」为单位（1000 = $10.00），用整数避免浮点误差。', 'info');
    explain('自定义模板函数把分换算成带货币符号的金额字符串，注册进 template.FuncMap 给模板调用。', 'info');
    setMetrics('0', '-', 'FuncMap');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:12px">💲 分 → 金额字符串</div>
            <div style="display:flex;align-items:center;justify-content:space-around;gap:8px">
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-muted)">入参 n (分)</div>
                    <div id="fc-in" style="background:rgba(0,229,255,.15);border:1px solid var(--blue);border-radius:8px;padding:12px 18px;font-family:var(--mono);font-size:18px;color:var(--blue)">1000</div>
                </div>
                <div id="fc-pipe" class="viz-stage" style="flex:1;max-width:130px;height:36px;position:relative"></div>
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-muted)">返回 string</div>
                    <div id="fc-out" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;padding:12px 18px;font-family:var(--mono);font-size:18px;color:var(--text-dim)">?</div>
                </div>
            </div>
            <div id="fc-calc" style="margin-top:14px;text-align:center;font-family:var(--mono);font-size:13px;color:var(--text-dim)"></div>
            <div id="fc-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备注册模板函数...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 把 formatCurrency 注册进 template.FuncMap，模板里才能调用。', 'info');
        codeHL([9, 10]);
        if ($('fc-status')) $('fc-status').textContent = 'FuncMap{ "formatCurrency": formatCurrency }';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 函数签名 formatCurrency(n int) string：传入分，返回金额字符串。', 'info');
        codeHL(15);
        if ($('fc-status')) $('fc-status').textContent = 'func formatCurrency(n int) string';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 关键运算顺序：必须 float32(n) / float32(100)，不能写成 float32(n / 100)（第 28 课修正）。', 'warn');
        codeHL([16, 17, 18]);
        flyBall($('fc-pipe'), { dir: 'l2r', label: '÷100', color: 'var(--yellow)', dur: '0.8s', top: '50%' });
        if ($('fc-calc')) $('fc-calc').innerHTML = 'f = float32(1000) / float32(100) = <b style="color:var(--green)">10.00</b>';
        if ($('fc-status')) $('fc-status').textContent = '先转 float 再相除，保住小数';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ fmt.Sprintf("$%.2f", f) 格式化成两位小数、带美元符号的字符串。', 'info');
        codeHL(19);
        if ($('fc-out')) { $('fc-out').textContent = '$10.00'; $('fc-out').style.color = 'var(--green)'; $('fc-out').style.borderColor = 'var(--green)'; $('fc-out').classList.add('node-flash'); }
        if ($('fc-status')) $('fc-status').textContent = 'Sprintf("$%.2f", f) → "$10.00"';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 模板里 {{formatCurrency .Widget.Price}} 即可把 1000 显示为 $10.00。', 'info');
        codeHL(22);
        if ($('fc-status')) $('fc-status').textContent = '模板调用：{{formatCurrency .Widget.Price}}';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('✓ 整数存分、模板函数格式化展示，既避免浮点误差又让价格正确显示，是金额处理的惯用法。', 'success');
        if ($('fc-status')) $('fc-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(5600));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
