/**
 * 模块八 · 后台管理与运营 —— 主面板模拟器
 *
 * 对应章节：第 9-13 章（销售列表 / 单笔详情 / 退款 / 取消订阅 / 分页 / 用户 CRUD / WebSocket）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染「结构化真实动画」。
 *
 * 约定：
 *   - 所有定时器使用 State.setTimeout（严禁裸 setTimeout）
 *   - 所有 DOM 访问用 if ($('xxx')) 防御
 *   - 每步用 codeHL(行号) 点亮 codes/code-8-admin.js 中对应代码行（行号已逐行核对，不越界）
 *   - 结尾必须 explain('✓...', 'success') + State.setRunning(mod, false)
 *   - flyBall 仅在「值真的从 A 传到 B」时点缀（请求/响应/广播）
 *
 * 内容来源（铁律：只能来自字幕）：09/004-008、09/012-014、10/002-003+007、
 *   11/002-003、12/001-006、13/003-013、13/015-017。
 *
 * 公共助手 spd / viz / setMetrics / codeHL 定义在 simulators-common.js（先加载）。
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M8-01 销售列表查询与表格 ====================
Simulators.salesList = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 销售列表查询与表格 =====', 'info');
    explain('销售信息分散在 orders / widgets / transactions / customers 四张表，需要 JOIN 拼到一起。', 'info');
    explain('链路：后端 JOIN 查询 → API 返回 JSON → 前端 fetch 后逐行 insertRow 渲染成 <table>。', 'info');
    setMetrics('0', '4 表', 'JOIN');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">📊 四表 JOIN → API → 前端表格</div>
            <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:8px">
                <div id="sl-t0" style="border:1px solid var(--border);border-radius:6px;padding:6px 10px;font-size:11px;font-family:var(--mono);transition:all .3s">orders o</div>
                <div id="sl-t1" style="border:1px solid var(--border);border-radius:6px;padding:6px 10px;font-size:11px;font-family:var(--mono);transition:all .3s">widgets w</div>
                <div id="sl-t2" style="border:1px solid var(--border);border-radius:6px;padding:6px 10px;font-size:11px;font-family:var(--mono);transition:all .3s">transactions t</div>
                <div id="sl-t3" style="border:1px solid var(--border);border-radius:6px;padding:6px 10px;font-size:11px;font-family:var(--mono);transition:all .3s">customers c</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;justify-content:center;font-size:12px">
                <div id="sl-db" style="border:1px solid var(--border);border-radius:8px;padding:8px 10px;transition:all .3s">🗄️ DBModel</div>
                <div id="sl-pipeA" class="viz-stage" style="flex:1;max-width:90px;height:28px;position:relative"></div>
                <div id="sl-api" style="border:1px solid var(--border);border-radius:8px;padding:8px 10px;transition:all .3s">🖥️ API</div>
                <div id="sl-pipeB" class="viz-stage" style="flex:1;max-width:90px;height:28px;position:relative"></div>
                <div id="sl-br" style="border:1px solid var(--border);border-radius:8px;padding:8px 10px;transition:all .3s">💻 浏览器</div>
            </div>
            <table style="width:100%;margin-top:12px;border-collapse:collapse;font-size:12px">
                <thead><tr style="color:var(--text-muted);border-bottom:1px solid var(--border)">
                    <th style="text-align:left;padding:5px">交易</th><th style="text-align:left;padding:5px">客户</th>
                    <th style="text-align:left;padding:5px">产品</th><th style="text-align:left;padding:5px">金额</th>
                </tr></thead>
                <tbody id="sl-tbody"></tbody>
            </table>
            <div id="sl-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备查询销售列表...</div>
        </div>
    `);

    const lit = (id, color) => { if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(0,229,255,.08)'; } };

    State.setTimeout(() => {
        explain('① 给 Order struct 加 Widget / Transaction / Customer 三个关联字段，承接 JOIN 结果。', 'info');
        codeHL([3, 11, 12, 13]);
        if ($('sl-status')) $('sl-status').textContent = 'Order 持有 Widget / Transaction / Customer';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② GetAllOrders 用三个 left join 把 4 张表拼起来，where w.is_recurring=0 只取一次性销售。', 'info');
        codeHL([17, 24, 33, 34, 35, 36]);
        ['sl-t0', 'sl-t1', 'sl-t2', 'sl-t3'].forEach((id, i) => State.setTimeout(() => lit(id, 'var(--purple)'), spd(120 * i)));
        lit('sl-db', 'var(--purple)');
        if ($('sl-status')) $('sl-status').textContent = 'left join widgets / transactions / customers';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ QueryContext 执行查询，for rows.Next 循环里逐行 Scan 进 Order，再 append 进切片。', 'info');
        codeHL([39, 46, 48, 59]);
        if ($('sl-status')) $('sl-status').textContent = 'rows.Next → Scan → append(&o)';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ AllSales 处理器调 GetAllOrders，再 writeJSON 把结果以 JSON 返回前端。', 'info');
        codeHL([65, 66, 71]);
        lit('sl-api', 'var(--blue)');
        flyBall($('sl-pipeA'), { dir: 'l2r', label: 'rows', color: 'var(--purple)', dur: '0.9s', top: '50%' });
        if ($('sl-status')) $('sl-status').textContent = 'AllSales → writeJSON(allSales)';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 路由 /api/admin/all-sales 注册在受保护区（仅管理员）；前端带 token 用 fetch 调用。', 'info');
        codeHL([75, 80, 88]);
        flyBall($('sl-pipeB'), { dir: 'r2l', label: 'JSON', color: 'var(--green)', dur: '0.9s', top: '50%' });
        lit('sl-br', 'var(--green)');
        if ($('sl-status')) $('sl-status').textContent = '前端 fetch(/api/admin/all-sales)';
        setMetrics('5');
    }, spd(4700));

    const rows = [
        { tx: 'Order 1', cust: 'Wayne, Bruce', prod: 'Widget', amt: '$10.00' },
        { tx: 'Order 2', cust: 'Kent, Clark', prod: 'Widget', amt: '$10.00' }
    ];
    State.setTimeout(() => {
        explain('⑥ data.forEach 里 tbody.insertRow + insertCell：交易号做成可点击链接，其余填客户/产品/金额。', 'info');
        codeHL([90, 91, 92, 95, 97, 100, 102]);
        if ($('sl-tbody')) {
            rows.forEach((r, i) => {
                State.setTimeout(() => {
                    if (!$('sl-tbody')) return;
                    const tr = document.createElement('tr');
                    tr.className = 'data-in';
                    tr.style.cssText = 'border-bottom:1px solid var(--border)';
                    tr.innerHTML = '<td style="padding:5px"><a style="color:var(--blue)">' + r.tx + '</a></td>'
                        + '<td style="padding:5px;color:var(--text-dim)">' + r.cust + '</td>'
                        + '<td style="padding:5px;color:var(--text-dim)">' + r.prod + '</td>'
                        + '<td style="padding:5px;color:var(--green);font-family:var(--mono)">' + r.amt + '</td>';
                    $('sl-tbody').appendChild(tr);
                }, spd(260 * i));
            });
        }
        if ($('sl-status')) $('sl-status').textContent = '逐行 insertRow → 表格渲染完成';
        setMetrics('6');
    }, spd(5700));

    State.setTimeout(() => {
        explain('✓ 四表 JOIN 一次取全销售信息 → API 返回 JSON → 前端逐行渲染表格，后台销售列表就绪。', 'success');
        if ($('sl-status')) $('sl-status').textContent = '✓ 销售列表渲染完成';
        State.setRunning(mod, false);
    }, spd(6800));
};

// ==================== M8-02 显示单个销售/订阅 ====================
Simulators.saleDetail = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 显示单个销售/订阅 =====', 'info');
    explain('点列表里的交易链接 → URL 形如 /admin/sales/3，前端从路径里取出 id 再按 id 查单笔。', 'info');
    explain('销售与订阅复用同一个 sale 模板，只用 stringMap 改标题与取消按钮地址即可区分。', 'info');
    setMetrics('0', '1 行', 'QueryRow');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🔎 取 id → 查单笔 → 回填详情页</div>
            <div id="sd-url" style="text-align:center;font-family:var(--mono);font-size:12px;color:var(--text-dim);background:rgba(0,0,0,.3);border-radius:6px;padding:6px;margin-bottom:8px">/admin/sales/<b id="sd-id" style="color:var(--yellow)">?</b></div>
            <div style="display:flex;align-items:center;gap:6px;justify-content:center;font-size:12px">
                <div id="sd-br" style="border:1px solid var(--border);border-radius:8px;padding:8px 10px;transition:all .3s">💻 浏览器</div>
                <div id="sd-pipeA" class="viz-stage" style="flex:1;max-width:80px;height:28px;position:relative"></div>
                <div id="sd-api" style="border:1px solid var(--border);border-radius:8px;padding:8px 10px;transition:all .3s">🖥️ API</div>
                <div id="sd-pipeB" class="viz-stage" style="flex:1;max-width:80px;height:28px;position:relative"></div>
                <div id="sd-db" style="border:1px solid var(--border);border-radius:8px;padding:8px 10px;transition:all .3s">🗄️ 单行</div>
            </div>
            <div style="max-width:320px;margin:12px auto 0;border:1px solid var(--border);border-radius:8px;overflow:hidden">
                <div id="sd-title" style="background:rgba(0,229,255,.12);color:var(--blue);text-align:center;padding:6px;font-size:12px">Sale</div>
                <div id="sd-rows" style="font-size:12px"></div>
                <div style="padding:8px;text-align:center;border-top:1px solid var(--border)">
                    <span id="sd-cancel" style="display:inline-block;border:1px solid var(--border);border-radius:6px;padding:4px 12px;font-size:11px;color:var(--text-muted)">Cancel →</span>
                </div>
            </div>
            <div id="sd-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备查询单笔详情...</div>
        </div>
    `);

    const lit = (id, color) => { if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(0,229,255,.08)'; } };

    State.setTimeout(() => {
        explain('① 路由 /api/admin/get-sale/{id} 带一个 id 占位符，定位到 GetSale 处理器。', 'info');
        codeHL(2);
        lit('sd-br', 'var(--blue)');
        if ($('sd-status')) $('sd-status').textContent = '路由带 {id} 占位符';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 前端 window.location.pathname.split("/").pop() 取 URL 末段当 id，再 fetch 调后端。', 'info');
        codeHL([73, 74]);
        if ($('sd-id')) $('sd-id').textContent = '3';
        flyBall($('sd-pipeA'), { dir: 'l2r', label: 'id=3', color: 'var(--blue)', dur: '0.9s', top: '50%' });
        if ($('sd-status')) $('sd-status').textContent = '取 id=3 → fetch(get-sale/3)';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ GetSale 用 chi.URLParam 取 id 并 Atoi 转 int，再调 GetOrderByID。', 'info');
        codeHL([43, 45, 46, 48]);
        lit('sd-api', 'var(--blue)');
        if ($('sd-status')) $('sd-status').textContent = 'URLParam("id") → Atoi → GetOrderByID';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ GetOrderByID 同样 JOIN，但 where o.id=?，用 QueryRowContext 只取一行直接 Scan。', 'info');
        codeHL([5, 24, 27, 28]);
        lit('sd-db', 'var(--purple)');
        flyBall($('sd-pipeB'), { dir: 'l2r', label: 'id', color: 'var(--purple)', dur: '0.8s', top: '50%' });
        if ($('sd-status')) $('sd-status').textContent = 'where o.id=? → QueryRowContext';
        setMetrics('4');
    }, spd(3700));

    const rows = [
        { k: '订单号', v: '3' },
        { k: '客户', v: 'Dick Grayson' },
        { k: '产品', v: 'Widget' },
        { k: '数量', v: '1' },
        { k: '总额', v: '$10.00' }
    ];
    State.setTimeout(() => {
        explain('⑤ JSON 回到前端，按 id 取元素后 innerHTML 回填；金额用 formatCurrency 把分换算成 $x.xx。', 'info');
        codeHL([78, 79, 81, 82, 84]);
        flyBall($('sd-pipeB'), { dir: 'r2l', label: 'order', color: 'var(--green)', dur: '0.8s', top: '50%' });
        flyBall($('sd-pipeA'), { dir: 'r2l', label: 'JSON', color: 'var(--green)', dur: '0.9s', top: '50%' });
        if ($('sd-rows')) {
            rows.forEach((r, i) => {
                State.setTimeout(() => {
                    if (!$('sd-rows')) return;
                    const e = document.createElement('div');
                    e.className = 'data-in';
                    e.style.cssText = 'display:flex;justify-content:space-between;padding:5px 12px;border-top:1px solid var(--border)';
                    e.innerHTML = '<span style="color:var(--text-muted)">' + r.k + '</span><span style="color:var(--green)">' + r.v + '</span>';
                    $('sd-rows').appendChild(e);
                }, spd(180 * i));
            });
        }
        if ($('sd-status')) $('sd-status').textContent = '回填详情页字段（formatCurrency）';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('⑥ ShowSale / ShowSubscription 复用 sale 模板：用 stringMap 切换标题与取消按钮地址。', 'info');
        codeHL([58, 60, 61, 65, 67, 68]);
        if ($('sd-title')) $('sd-title').textContent = 'Subscription';
        if ($('sd-cancel')) { $('sd-cancel').textContent = '取消订阅 →'; $('sd-cancel').style.borderColor = 'var(--pink)'; $('sd-cancel').style.color = 'var(--pink)'; }
        if ($('sd-status')) $('sd-status').textContent = 'stringMap → 同模板区分 销售 / 订阅';
        setMetrics('6');
    }, spd(6100));

    State.setTimeout(() => {
        explain('✓ 从 URL 取 id → 按主键查单行 → 回填详情；一份模板靠 stringMap 同时服务销售与订阅。', 'success');
        if ($('sd-status')) $('sd-status').textContent = '✓ 单笔详情展示完成';
        State.setRunning(mod, false);
    }, spd(7100));
};

// ==================== M8-03 退款 refund ====================
Simulators.refund = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 退款 refund =====', 'info');
    explain('退款时序：前端 → 后端 RefundCharge → cards.Refund 调 Stripe 退款 → 改库状态为 refunded。', 'info');
    explain('退款金额要换成 Stripe 要求的 int64，并带上 PaymentIntent（哪笔扣款要退）。', 'info');
    setMetrics('0', '0', 'Stripe');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">💸 浏览器 → 后端 → Stripe 退款时序</div>
            <div style="display:flex;align-items:stretch;gap:6px;justify-content:center;font-size:12px;text-align:center">
                <div id="rf-br" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">💻<br>浏览器</div>
                <div id="rf-api" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🖥️<br>RefundCharge</div>
                <div id="rf-stripe" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">💳<br>Stripe</div>
                <div id="rf-db" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🗄️<br>orders</div>
            </div>
            <div style="display:flex;gap:6px;margin-top:8px">
                <div id="rf-pipeA" class="viz-stage" style="flex:1;height:28px;position:relative;border-bottom:1px dashed var(--border)"></div>
                <div id="rf-pipeB" class="viz-stage" style="flex:1;height:28px;position:relative;border-bottom:1px dashed var(--border)"></div>
                <div id="rf-pipeC" class="viz-stage" style="flex:1;height:28px;position:relative;border-bottom:1px dashed var(--border)"></div>
            </div>
            <div style="display:flex;justify-content:center;margin-top:8px;font-family:var(--mono);font-size:12px">
                <span>订单状态 <b id="rf-state" style="color:var(--green)">cleared</b></span>
            </div>
            <div id="rf-seq" style="display:flex;flex-direction:column;gap:4px;margin-top:10px"></div>
            <div id="rf-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备发起退款...</div>
        </div>
    `);

    const lit = (id, color) => { if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(0,229,255,.06)'; } };
    const seq = (txt, color) => {
        if (!$('rf-seq')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'background:rgba(0,0,0,.25);border-left:3px solid ' + (color || 'var(--blue)') + ';border-radius:0 6px 6px 0;padding:5px 9px;font-size:11px';
        e.textContent = txt;
        $('rf-seq').appendChild(e);
    };

    State.setTimeout(() => {
        explain('① RefundCharge 处理器先 readJSON 收下前端的 JSON：订单 id、支付意图 pi、金额、货币。', 'info');
        codeHL([25, 27, 28, 29, 30, 31, 34]);
        lit('rf-br', 'var(--blue)');
        lit('rf-api', 'var(--blue)');
        flyBall($('rf-pipeA'), { dir: 'l2r', label: 'JSON', color: 'var(--blue)', dur: '0.9s', top: '50%' });
        seq('① 浏览器 → 后端：{id, pi, amount, currency}', 'var(--blue)');
        if ($('rf-status')) $('rf-status').textContent = 'readJSON → chargeToRefund';
        setMetrics('1', '1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 用配置里的私密密钥初始化 cards.Card，再调它的 Refund 方法。', 'info');
        codeHL([41, 42, 43, 48]);
        if ($('rf-status')) $('rf-status').textContent = 'cards.Card{Secret,...} → card.Refund';
        setMetrics('2', '2');
    }, spd(1800));

    State.setTimeout(() => {
        explain('③ Refund 里设置 stripe.Key，把金额转 int64，组装 RefundParams（金额 + PaymentIntent）。', 'info');
        codeHL([3, 5, 8, 11, 12, 13]);
        if ($('rf-status')) $('rf-status').textContent = 'int64(amount) + RefundParams{Amount, PaymentIntent}';
        setMetrics('3', '3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ refund.New(refundParams) 调 Stripe 真正退款；首个返回值（退款对象）忽略，只查错误。', 'info');
        codeHL([16, 17, 18]);
        lit('rf-stripe', 'var(--purple)');
        flyBall($('rf-pipeB'), { dir: 'l2r', label: 'refund', color: 'var(--purple)', dur: '0.9s', top: '50%' });
        seq('④ 后端 → Stripe：refund.New(params)', 'var(--purple)');
        if ($('rf-status')) $('rf-status').textContent = 'refund.New → Stripe 退款';
        setMetrics('4', '4');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ 退款成功后调 UpdateOrderStatus，把该订单 status_id 改成 refunded（状态 2）。', 'info');
        codeHL([55, 72, 76, 77]);
        flyBall($('rf-pipeC'), { dir: 'l2r', label: 'status=2', color: 'var(--pink)', dur: '0.9s', top: '50%' });
        lit('rf-db', 'var(--pink)');
        if ($('rf-state')) { $('rf-state').textContent = 'refunded'; $('rf-state').style.color = 'var(--pink)'; }
        seq('⑤ 后端 → 库：update orders set status_id=2', 'var(--pink)');
        if ($('rf-status')) $('rf-status').textContent = 'UpdateOrderStatus(id, 2) → refunded';
        setMetrics('5', '5');
    }, spd(5100));

    State.setTimeout(() => {
        explain('⑥ 最后 writeJSON 回 {error:false, message:"Charge refunded"}，前端隐藏退款按钮。', 'info');
        codeHL([62, 66, 67, 68]);
        flyBall($('rf-pipeA'), { dir: 'r2l', label: 'resp', color: 'var(--green)', dur: '0.9s', top: '50%' });
        lit('rf-br', 'var(--green)');
        seq('⑥ 后端 → 浏览器：Charge refunded', 'var(--green)');
        if ($('rf-status')) $('rf-status').textContent = '✓ 返回 Charge refunded';
        setMetrics('6', '6');
    }, spd(6200));

    State.setTimeout(() => {
        explain('✓ 退款全链路：后端调 Stripe 退款 → 改库状态为 refunded → 回响应，全程私钥只在后端用。', 'success');
        if ($('rf-status')) $('rf-status').textContent = '✓ 退款完成';
        State.setRunning(mod, false);
    }, spd(7200));
};

// ==================== M8-04 取消订阅 ====================
Simulators.cancelSubscription = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 取消订阅 =====', 'info');
    explain('订阅没有 PaymentIntent，不能走退款；要用保存下来的 subscription id 调 Stripe 取消。', 'info');
    explain('只设一个参数 CancelAtPeriodEnd=true：本计费周期结束后取消，不立即停服。', 'info');
    setMetrics('0', '0', 'period_end');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🔁 用 subscription id 取消订阅</div>
            <div style="display:flex;align-items:stretch;gap:6px;justify-content:center;font-size:12px;text-align:center">
                <div id="cs-br" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">💻<br>浏览器</div>
                <div id="cs-api" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🖥️<br>CancelSubscription</div>
                <div id="cs-stripe" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">💳<br>Stripe</div>
                <div id="cs-db" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🗄️<br>orders</div>
            </div>
            <div style="display:flex;gap:6px;margin-top:8px">
                <div id="cs-pipeA" class="viz-stage" style="flex:1;height:28px;position:relative;border-bottom:1px dashed var(--border)"></div>
                <div id="cs-pipeB" class="viz-stage" style="flex:1;height:28px;position:relative;border-bottom:1px dashed var(--border)"></div>
                <div id="cs-pipeC" class="viz-stage" style="flex:1;height:28px;position:relative;border-bottom:1px dashed var(--border)"></div>
            </div>
            <div style="display:flex;justify-content:center;margin-top:8px;font-family:var(--mono);font-size:12px">
                <span>订单状态 <b id="cs-state" style="color:var(--green)">cleared</b></span>
            </div>
            <div id="cs-seq" style="display:flex;flex-direction:column;gap:4px;margin-top:10px"></div>
            <div id="cs-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备取消订阅...</div>
        </div>
    `);

    const lit = (id, color) => { if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(0,229,255,.06)'; } };
    const seq = (txt, color) => {
        if (!$('cs-seq')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'background:rgba(0,0,0,.25);border-left:3px solid ' + (color || 'var(--blue)') + ';border-radius:0 6px 6px 0;padding:5px 9px;font-size:11px';
        e.textContent = txt;
        $('cs-seq').appendChild(e);
    };

    State.setTimeout(() => {
        explain('① CancelSubscription 处理器先 readJSON：订单 id、订阅标识（存在 pi 字段）、货币。', 'info');
        codeHL([21, 23, 24, 25, 26, 29]);
        lit('cs-br', 'var(--blue)');
        lit('cs-api', 'var(--blue)');
        flyBall($('cs-pipeA'), { dir: 'l2r', label: 'JSON', color: 'var(--blue)', dur: '0.9s', top: '50%' });
        seq('① 浏览器 → 后端：{id, pi(订阅id), currency}', 'var(--blue)');
        if ($('cs-status')) $('cs-status').textContent = 'readJSON → subToCancel';
        setMetrics('1', '1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 用密钥初始化 cards.Card，再调 CancelSubscription，订阅 id 存在 PaymentIntent 字段。', 'info');
        codeHL([36, 37, 38, 43]);
        if ($('cs-status')) $('cs-status').textContent = 'card.CancelSubscription(subToCancel.pi)';
        setMetrics('2', '2');
    }, spd(1800));

    State.setTimeout(() => {
        explain('③ 方法里设 stripe.Key，组装 SubscriptionParams，只设 CancelAtPeriodEnd=true。', 'info');
        codeHL([3, 5, 8, 9]);
        if ($('cs-status')) $('cs-status').textContent = 'SubscriptionParams{CancelAtPeriodEnd: true}';
        setMetrics('3', '3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ sub.Update(subID, params) 提交 Stripe 取消请求；首个返回值忽略，只查错误。', 'info');
        codeHL([12, 13, 14]);
        lit('cs-stripe', 'var(--purple)');
        flyBall($('cs-pipeB'), { dir: 'l2r', label: 'sub.Update', color: 'var(--purple)', dur: '0.9s', top: '50%' });
        seq('④ 后端 → Stripe：sub.Update(subID, params)', 'var(--purple)');
        if ($('cs-status')) $('cs-status').textContent = 'sub.Update → 本期末取消';
        setMetrics('4', '4');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ 取消成功后 UpdateOrderStatus 把订单状态改成 cancelled（状态 3，与退款的 2 不同）。', 'info');
        codeHL([49, 50]);
        flyBall($('cs-pipeC'), { dir: 'l2r', label: 'status=3', color: 'var(--pink)', dur: '0.9s', top: '50%' });
        lit('cs-db', 'var(--pink)');
        if ($('cs-state')) { $('cs-state').textContent = 'cancelled'; $('cs-state').style.color = 'var(--pink)'; }
        seq('⑤ 后端 → 库：update orders set status_id=3', 'var(--pink)');
        if ($('cs-status')) $('cs-status').textContent = 'UpdateOrderStatus(id, 3) → cancelled';
        setMetrics('5', '5');
    }, spd(5100));

    State.setTimeout(() => {
        explain('⑥ writeJSON 回 {error:false, message:"Subscription cancelled"}，并注册取消订阅路由。', 'info');
        codeHL([56, 60, 61, 62, 66]);
        flyBall($('cs-pipeA'), { dir: 'r2l', label: 'resp', color: 'var(--green)', dur: '0.9s', top: '50%' });
        lit('cs-br', 'var(--green)');
        seq('⑥ 后端 → 浏览器：Subscription cancelled', 'var(--green)');
        if ($('cs-status')) $('cs-status').textContent = '✓ 返回 Subscription cancelled';
        setMetrics('6', '6');
    }, spd(6200));

    State.setTimeout(() => {
        explain('✓ 订阅取消走 sub.Update 而非退款：本期末停续费，订单状态改 cancelled(3)，与退款 refunded(2) 区分。', 'success');
        if ($('cs-status')) $('cs-status').textContent = '✓ 取消订阅完成';
        State.setRunning(mod, false);
    }, spd(7200));
};

// ==================== M8-05 分页 pagination（LIMIT/OFFSET）====================
Simulators.pagination = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 分页 pagination（LIMIT/OFFSET）=====', 'info');
    explain('一次性取 10 万条会撑爆 context 超时与页面渲染，所以把数据切块（chunking）按页取。', 'info');
    explain('核心：offset=(当前页-1)×每页条数，SQL 用 limit ? offset ? 只取这一页。', 'info');
    setMetrics('0', '页1', 'LIMIT/OFFSET');

    // 模拟 13 条记录、每页 5 条 → 共 3 页
    const total = 13, pageSize = 5;
    const lastPage = Math.floor(total / pageSize); // 字幕：lastPage = totalRecords / pageSize
    let curPage = 1;

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">📄 LIMIT/OFFSET 分页 + 翻页条</div>
            <div style="display:flex;gap:14px;justify-content:center;font-family:var(--mono);font-size:12px;margin-bottom:8px">
                <span>总记录 <b id="pg-total" style="color:var(--text)">13</b></span>
                <span>每页 <b id="pg-size" style="color:var(--text)">5</b></span>
                <span>offset <b id="pg-offset" style="color:var(--yellow)">0</b></span>
                <span>总页数 <b id="pg-last" style="color:var(--text)">2</b></span>
            </div>
            <div id="pg-sql" style="font-family:var(--mono);font-size:11px;color:var(--text-dim);background:rgba(0,0,0,.3);border-radius:6px;padding:6px;text-align:center;margin-bottom:8px">limit ? offset ?</div>
            <div id="pg-rows" style="display:flex;flex-direction:column;gap:4px;min-height:120px"></div>
            <div id="pg-bar" style="display:flex;gap:5px;justify-content:center;margin-top:10px"></div>
            <div id="pg-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备分页查询...</div>
        </div>
    `);

    // 渲染某一页的数据行
    const renderPage = (page) => {
        if (!$('pg-rows')) return;
        const offset = (page - 1) * pageSize;
        $('pg-rows').innerHTML = '';
        for (let k = 0; k < pageSize; k++) {
            const idx = offset + k;
            if (idx >= total) break;
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = 'background:rgba(0,229,255,.06);border-left:3px solid var(--blue);border-radius:0 6px 6px 0;padding:5px 10px;font-size:12px;font-family:var(--mono);color:var(--text-dim)';
            e.textContent = 'Order #' + (idx + 1) + '  ·  $10.00';
            $('pg-rows').appendChild(e);
        }
        if ($('pg-offset')) $('pg-offset').textContent = String(offset);
    };

    // 渲染翻页条，高亮当前页
    const renderBar = (page) => {
        if (!$('pg-bar')) return;
        $('pg-bar').innerHTML = '';
        const mk = (label, p, isCur) => {
            const b = document.createElement('span');
            b.style.cssText = 'min-width:26px;text-align:center;border:1px solid ' + (isCur ? 'var(--blue)' : 'var(--border)')
                + ';border-radius:6px;padding:4px 8px;font-size:12px;font-family:var(--mono);'
                + (isCur ? 'background:rgba(0,229,255,.18);color:var(--blue);font-weight:bold' : 'color:var(--text-muted)');
            b.textContent = label;
            $('pg-bar').appendChild(b);
        };
        mk('<', page - 1, false);
        for (let p = 1; p <= lastPage + 1; p++) mk(String(p), p, p === page);
        mk('>', page + 1, false);
    };

    State.setTimeout(() => {
        explain('① GetAllOrdersPaginated 接收 pageSize、currentPage 两个参数，先算 offset=(当前页-1)×每页条数。', 'info');
        codeHL([3, 8]);
        if ($('pg-total')) $('pg-total').textContent = String(total);
        if ($('pg-size')) $('pg-size').textContent = String(pageSize);
        if ($('pg-last')) $('pg-last').textContent = String(lastPage);
        if ($('pg-status')) $('pg-status').textContent = 'offset = (1-1)×5 = 0';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 在原 JOIN 查询末尾追加 limit ? offset ?（中间不要逗号），用 pageSize、offset 填占位符。', 'info');
        codeHL([13, 27, 29]);
        if ($('pg-sql')) $('pg-sql').textContent = '... order by o.created_at desc  limit 5 offset 0';
        renderPage(1);
        renderBar(1);
        if ($('pg-status')) $('pg-status').textContent = '第 1 页：limit 5 offset 0 → 取 5 条';
        setMetrics('2');
    }, spd(1800));

    State.setTimeout(() => {
        explain('③ 再单独 select count(o.id) 查总记录数 totalRecords，前端据此算总页数。', 'info');
        codeHL([52, 53, 58, 59, 60]);
        if ($('pg-total')) { $('pg-total').style.color = 'var(--green)'; }
        if ($('pg-status')) $('pg-status').textContent = 'count(o.id) → totalRecords = 13';
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 返回 当前页数据 + lastPage(=总数/每页) + totalRecords，AllSales 处理器再回写更丰富的 JSON。', 'info');
        codeHL([66, 67, 70, 83, 90, 96, 102]);
        if ($('pg-last')) $('pg-last').style.color = 'var(--green)';
        if ($('pg-status')) $('pg-status').textContent = 'resp{current_page, page_size, last_page, total_records, orders}';
        setMetrics('4');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ 点「下一页」：offset 变成 (2-1)×5=5，重新查 → 翻到第 2 页，翻页条高亮当前页。', 'info');
        codeHL([8, 29]);
        curPage = 2;
        flyBall($('pg-rows'), { dir: 'r2l', label: 'page2', color: 'var(--blue)', dur: '0.8s', top: '8px' });
        renderPage(2);
        renderBar(2);
        if ($('pg-sql')) $('pg-sql').textContent = '... limit 5 offset 5';
        if ($('pg-status')) $('pg-status').textContent = '第 2 页：offset=5 → 取 5 条';
        setMetrics('5');
    }, spd(5100));

    State.setTimeout(() => {
        explain('⑥ 再点到第 3 页：offset=10，只剩 3 条（13-10），翻页条高亮第 3 页。', 'info');
        codeHL([8, 27]);
        curPage = 3;
        flyBall($('pg-rows'), { dir: 'r2l', label: 'page3', color: 'var(--blue)', dur: '0.8s', top: '8px' });
        renderPage(3);
        renderBar(3);
        if ($('pg-sql')) $('pg-sql').textContent = '... limit 5 offset 10';
        if ($('pg-status')) $('pg-status').textContent = '第 3 页：offset=10 → 取剩余 3 条';
        setMetrics('6');
    }, spd(6300));

    State.setTimeout(() => {
        explain('✓ LIMIT/OFFSET 把数据切块按页取，后端回总数让前端画翻页条并高亮当前页，海量订单也能流畅浏览。', 'success');
        if ($('pg-status')) $('pg-status').textContent = '✓ 分页演示完成';
        State.setRunning(mod, false);
    }, spd(7400));
};

// ==================== M8-06 用户管理 CRUD ====================
Simulators.userCrud = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 用户管理 CRUD =====', 'info');
    explain('后台账号增删改查：GetAllUsers 列表、GetOneUser 回填表单、EditUser 保存、DeleteUser 删除。', 'info');
    explain('一个 EditUser 处理器同时管「新增」和「编辑」：id>0 改，否则插；删用户还要清掉残留 token。', 'info');
    setMetrics('0', 'CRUD', 'bcrypt');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">👥 用户增删改查（CRUD）</div>
            <div style="display:flex;gap:6px;justify-content:center;margin-bottom:8px">
                <div id="uc-c" style="border:1px solid var(--border);border-radius:6px;padding:5px 10px;font-size:11px;font-family:var(--mono);transition:all .3s">C 新增</div>
                <div id="uc-r" style="border:1px solid var(--border);border-radius:6px;padding:5px 10px;font-size:11px;font-family:var(--mono);transition:all .3s">R 读取</div>
                <div id="uc-u" style="border:1px solid var(--border);border-radius:6px;padding:5px 10px;font-size:11px;font-family:var(--mono);transition:all .3s">U 编辑</div>
                <div id="uc-d" style="border:1px solid var(--border);border-radius:6px;padding:5px 10px;font-size:11px;font-family:var(--mono);transition:all .3s">D 删除</div>
            </div>
            <table style="width:100%;border-collapse:collapse;font-size:12px">
                <thead><tr style="color:var(--text-muted);border-bottom:1px solid var(--border)">
                    <th style="text-align:left;padding:5px">姓名</th><th style="text-align:left;padding:5px">邮箱</th><th style="padding:5px">操作</th>
                </tr></thead>
                <tbody id="uc-tbody"></tbody>
            </table>
            <div id="uc-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备管理用户...</div>
        </div>
    `);

    const users = [
        { id: 1, name: 'User, Admin', email: 'admin@example.com' },
        { id: 2, name: 'Nimble, Jack', email: 'jack@nimble.com' }
    ];
    const litTag = (id) => {
        ['uc-c', 'uc-r', 'uc-u', 'uc-d'].forEach(x => { if ($(x)) { $(x).style.borderColor = 'var(--border)'; $(x).style.background = 'transparent'; $(x).style.color = 'var(--text)'; } });
        if ($(id)) { $(id).style.borderColor = 'var(--blue)'; $(id).style.background = 'rgba(0,229,255,.15)'; $(id).style.color = 'var(--blue)'; }
    };
    const renderTable = () => {
        if (!$('uc-tbody')) return;
        $('uc-tbody').innerHTML = '';
        users.forEach((u) => {
            const tr = document.createElement('tr');
            tr.id = 'uc-row-' + u.id;
            tr.className = 'data-in';
            tr.style.cssText = 'border-bottom:1px solid var(--border)';
            tr.innerHTML = '<td style="padding:5px;color:var(--text-dim)">' + u.name + '</td>'
                + '<td style="padding:5px;color:var(--text-muted);font-family:var(--mono);font-size:11px">' + u.email + '</td>'
                + '<td style="padding:5px;text-align:center;color:var(--text-muted)">✎ ✕</td>';
            $('uc-tbody').appendChild(tr);
        });
    };

    State.setTimeout(() => {
        explain('① GetAllUsers 查全部用户（不取密码哈希），AllUsers 处理器 writeJSON 返回，前端渲染列表。', 'info');
        codeHL([3, 8, 19, 21, 25, 89, 94]);
        litTag('uc-r');
        renderTable();
        if ($('uc-status')) $('uc-status').textContent = 'GetAllUsers → 列表（不含密码）';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 点某个用户：GetOneUser 按 id 查单行（QueryRowContext），用来回填编辑表单。', 'info');
        codeHL([31, 36, 39, 41, 42, 97, 101]);
        litTag('uc-u');
        if ($('uc-row-1')) { $('uc-row-1').style.background = 'rgba(0,229,255,.10)'; }
        if ($('uc-status')) $('uc-status').textContent = 'GetOneUser(1) → 回填表单';
        setMetrics('2');
    }, spd(1900));

    State.setTimeout(() => {
        explain('③ 保存编辑：EditUser 处理器 readJSON 后判断 id>0 → 调 EditUser 更新基本信息。', 'info');
        codeHL([50, 54, 110, 115, 121, 123]);
        if ($('uc-row-1')) { $('uc-row-1').style.background = 'rgba(34,197,94,.10)'; }
        if (users[0]) users[0].name = 'User, Admin ✎';
        renderTable();
        if ($('uc-status')) $('uc-status').textContent = 'id>0 → EditUser(user) 更新';
        setMetrics('3');
    }, spd(3100));

    State.setTimeout(() => {
        explain('④ 若填了新密码或是新增用户：bcrypt.GenerateFromPassword 加密后再 AddUser。', 'info');
        codeHL([129, 130, 142, 143, 148]);
        litTag('uc-c');
        users.push({ id: 3, name: 'New, Robin', email: 'robin@example.com' });
        renderTable();
        if ($('uc-status')) $('uc-status').textContent = 'bcrypt 加密密码 → AddUser';
        setMetrics('4');
    }, spd(4300));

    State.setTimeout(() => {
        explain('⑤ 删除用户：DeleteUser 先 delete from users，再 delete from tokens 清掉残留令牌。', 'warn');
        codeHL([68, 72, 73, 79, 80, 163, 167]);
        litTag('uc-d');
        flyBall($('uc-tbody'), { dir: 'r2l', label: 'del', color: 'var(--pink)', dur: '0.8s', top: '8px' });
        const idx = users.findIndex(u => u.id === 2);
        if (idx >= 0) users.splice(idx, 1);
        renderTable();
        if ($('uc-status')) $('uc-status').textContent = 'delete users + delete tokens（无外键级联）';
        setMetrics('5');
    }, spd(5500));

    State.setTimeout(() => {
        explain('⑥ 四条受保护路由：all-users 列表、{id} 取单个、edit/{id} 增改、delete/{id} 删除。', 'info');
        codeHL([182, 183, 184, 185]);
        if ($('uc-status')) $('uc-status').textContent = '路由：all-users / {id} / edit / delete';
        setMetrics('6');
    }, spd(6700));

    State.setTimeout(() => {
        explain('✓ 用户 CRUD 完整闭环：列表、回填、增改（bcrypt 加密）、删除并清 token，后台账号管理就绪。', 'success');
        if ($('uc-status')) $('uc-status').textContent = '✓ 用户管理演示完成';
        State.setRunning(mod, false);
    }, spd(7800));
};

// ==================== M8-07 WebSocket 实时通信（删用户即时登出）====================
Simulators.websocket = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== WebSocket 实时通信 =====', 'info');
    explain('删用户后想「即时」把他踢下线：用 gorilla/websocket 把连接升级为双向通道，服务端广播登出。', 'info');
    explain('两个浏览器各连一条 WebSocket；管理员删 Jack → 服务端广播 → 命中 Jack 的浏览器立即 logout。', 'info');
    setMetrics('0', '2 连接', 'broadcast');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">📡 WebSocket 广播 → 被删用户即时登出</div>
            <div style="display:flex;align-items:stretch;gap:8px;justify-content:center">
                <div id="ws-admin" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px 6px;transition:all .3s">
                    <div style="font-size:20px">🧑‍💼</div><div style="font-size:11px;color:var(--text)">管理员</div>
                    <div id="ws-admin-st" style="font-size:10px;color:var(--text-muted);margin-top:4px">已连接</div>
                </div>
                <div style="flex:1.3;display:flex;flex-direction:column;align-items:center;justify-content:center">
                    <div style="font-size:11px;color:var(--text-muted)">🖥️ 服务端连接池 clients</div>
                    <div id="ws-pipe" class="viz-stage" style="width:100%;height:30px;position:relative;margin-top:4px;border-top:1px dashed var(--border);border-bottom:1px dashed var(--border)"></div>
                    <div id="ws-hub" style="font-size:10px;color:var(--text-muted);margin-top:4px">wsChan / broadcastToAll</div>
                </div>
                <div id="ws-jack" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px 6px;transition:all .3s">
                    <div style="font-size:20px">🧑</div><div style="font-size:11px;color:var(--text)">Jack（私窗）</div>
                    <div id="ws-jack-st" style="font-size:10px;color:var(--text-muted);margin-top:4px">已登录</div>
                </div>
            </div>
            <div id="ws-seq" style="display:flex;flex-direction:column;gap:4px;margin-top:10px"></div>
            <div id="ws-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备建立 WebSocket...</div>
        </div>
    `);

    const seq = (txt, color) => {
        if (!$('ws-seq')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'background:rgba(0,0,0,.25);border-left:3px solid ' + (color || 'var(--blue)') + ';border-radius:0 6px 6px 0;padding:5px 9px;font-size:11px';
        e.textContent = txt;
        $('ws-seq').appendChild(e);
    };

    State.setTimeout(() => {
        explain('① 服务端定义 upgradeConnection 升级器（把 HTTP 升级为 WebSocket），并维护 clients 连接池与 wsChan 通道。', 'info');
        codeHL([22, 23, 24, 29, 32]);
        if ($('ws-status')) $('ws-status').textContent = 'Upgrader + clients map + wsChan';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 浏览器登录后 new WebSocket("ws://.../ws")；WsEndpoint 升级连接、登记进 clients，并起 goroutine 监听。', 'info');
        codeHL([35, 36, 52, 53, 54, 117]);
        if ($('ws-admin')) { $('ws-admin').style.borderColor = 'var(--green)'; $('ws-admin').style.background = 'rgba(34,197,94,.08)'; }
        if ($('ws-jack')) { $('ws-jack').style.borderColor = 'var(--green)'; $('ws-jack').style.background = 'rgba(34,197,94,.08)'; }
        flyBall($('ws-pipe'), { dir: 'l2r', label: '连接', color: 'var(--green)', dur: '0.8s', top: '50%' });
        flyBall($('ws-pipe'), { dir: 'r2l', label: '连接', color: 'var(--green)', dur: '0.8s', top: '50%' });
        seq('② 两个浏览器各建一条 WebSocket，登记进 clients', 'var(--green)');
        if ($('ws-status')) $('ws-status').textContent = '两条连接已登记进连接池';
        setMetrics('2');
    }, spd(1800));

    State.setTimeout(() => {
        explain('③ 管理员删 Jack 成功后，用同一个 socket 发出 {action:"deleteUser", user_id} 给服务端。', 'warn');
        codeHL([140, 141, 144]);
        if ($('ws-admin-st')) { $('ws-admin-st').textContent = '删除 Jack'; $('ws-admin-st').style.color = 'var(--pink)'; }
        flyBall($('ws-pipe'), { dir: 'l2r', label: 'deleteUser', color: 'var(--pink)', dur: '0.9s', top: '50%' });
        seq('③ 管理员 → 服务端：socket.send(deleteUser, user_id=2)', 'var(--pink)');
        if ($('ws-status')) $('ws-status').textContent = 'one-user 页删除后 socket.send(deleteUser)';
        setMetrics('3');
    }, spd(3000));

    State.setTimeout(() => {
        explain('④ ListenForWS 把消息读进 wsChan；ListenToWsChannel 收到 deleteUser，拼一个 action="logout" 响应。', 'info');
        codeHL([68, 72, 73, 83, 84, 86, 88]);
        if ($('ws-hub')) $('ws-hub').style.color = 'var(--blue)';
        seq('④ 服务端：wsChan → action="logout"，带上 user_id', 'var(--blue)');
        if ($('ws-status')) $('ws-status').textContent = 'ListenToWsChannel：deleteUser → logout';
        setMetrics('4');
    }, spd(4200));

    State.setTimeout(() => {
        explain('⑤ broadcastToAll 遍历 clients，对每条连接 WriteJSON 推送 logout 响应（写失败就关连接并移除）。', 'info');
        codeHL([89, 96, 97, 98, 102, 103]);
        flyBall($('ws-pipe'), { dir: 'l2r', label: 'logout', color: 'var(--yellow)', dur: '0.8s', top: '40%' });
        flyBall($('ws-pipe'), { dir: 'r2l', label: 'logout', color: 'var(--yellow)', dur: '0.8s', top: '60%' });
        seq('⑤ 服务端 → 所有浏览器：广播 logout', 'var(--yellow)');
        if ($('ws-status')) $('ws-status').textContent = 'broadcastToAll → 每条连接 WriteJSON';
        setMetrics('5');
    }, spd(5400));

    State.setTimeout(() => {
        explain('⑥ 浏览器 onmessage 解析后 switch(action)：只有 data.user_id 等于自己时才 logout，所以只有 Jack 被踢下线。', 'info');
        codeHL([124, 125, 126, 127, 129, 130]);
        if ($('ws-jack-st')) { $('ws-jack-st').textContent = '已登出 ✓'; $('ws-jack-st').style.color = 'var(--pink)'; }
        if ($('ws-jack')) { $('ws-jack').style.borderColor = 'var(--pink)'; $('ws-jack').style.background = 'rgba(236,72,153,.10)'; }
        if ($('ws-admin-st')) { $('ws-admin-st').textContent = '保持登录'; $('ws-admin-st').style.color = 'var(--green)'; }
        seq('⑥ Jack 浏览器：user_id 命中 → logout（管理员不动）', 'var(--pink)');
        if ($('ws-status')) $('ws-status').textContent = 'if (data.user_id === 我) logout()';
        setMetrics('6');
    }, spd(6600));

    State.setTimeout(() => {
        explain('✓ WebSocket 双向通道 + 服务端广播：删用户瞬间把对应浏览器登出，比每次请求查库更即时也更省资源。', 'success');
        if ($('ws-status')) $('ws-status').textContent = '✓ 被删用户已即时登出';
        State.setRunning(mod, false);
    }, spd(7800));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
