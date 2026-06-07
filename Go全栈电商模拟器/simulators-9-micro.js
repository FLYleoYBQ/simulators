/**
 * 模块九 · 微服务与进阶 —— 主面板模拟器
 *
 * 对应章节：第 14 章（微服务概念 / 搭建 / PDF 发票 / 邮寄 / 服务间调用）、
 *           第 15 章（validation 校验包）、第 16 章（gRPC、SOA 与展望）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染动画。
 *
 * 约定：
 *   - 所有定时器使用 State.setTimeout / State.setInterval（严禁裸 setTimeout）
 *   - 所有 DOM 访问用 if ($('xxx')) 防御
 *   - 每步用 codeHL(行号) 点亮 codes/code-9-micro.js 中对应代码行（行号已逐行核对，不越界）
 *   - flyBall 仅在「值真的从 A 传到 B」时点缀（订单 JSON 主应用→微服务、PDF 附件→邮箱）
 *   - 结尾必须 explain('✓...', 'success') + State.setRunning(mod, false)
 *
 * 内容来源（铁律：只能来自字幕）：14/001~007、15/001~003、16/001。
 */

// 公共助手 spd / viz / setMetrics / codeHL 定义在 simulators-common.js（先加载）
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M9-01 微服务概念（单体 vs 微服务） ====================
Simulators.microserviceConcept = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 微服务概念 =====', 'info');
    explain('微服务 = 只做一件事、且把它做好的小应用，不关心整体架构（类 Unix 哲学）。', 'info');
    explain('它是「面向服务架构 SOA」的一种变体：独立 main、独立端口、与主应用松耦合。', 'info');
    explain('本课就拆出一个发票微服务：每次售出就生成 PDF 发票并寄出。', 'info');
    setMetrics('0', '-', '松耦合');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:14px">🧩 单体应用 vs 拆出独立微服务</div>
            <div style="display:flex;align-items:stretch;justify-content:center;gap:14px">
                <div style="flex:1;text-align:center">
                    <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px">单体应用（主项目）</div>
                    <div id="mc-mono" style="border:1px solid var(--border);border-radius:8px;padding:10px 6px;transition:all .3s">
                        <div style="font-size:20px">🖥️</div>
                        <div style="display:flex;flex-direction:column;gap:4px;margin-top:8px">
                            <div style="font-size:11px;background:rgba(0,0,0,.3);border-radius:4px;padding:3px">商品 / 购物车</div>
                            <div style="font-size:11px;background:rgba(0,0,0,.3);border-radius:4px;padding:3px">支付 / 订单</div>
                            <div style="font-size:11px;background:rgba(0,0,0,.3);border-radius:4px;padding:3px">认证 / 后台</div>
                            <div id="mc-inv-in" style="font-size:11px;background:rgba(0,0,0,.3);border-radius:4px;padding:3px;transition:all .3s">发票（耦合在内）</div>
                        </div>
                    </div>
                </div>
                <div id="mc-pipe" class="viz-stage" style="width:70px;position:relative"></div>
                <div style="flex:1;text-align:center">
                    <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px">独立发票微服务</div>
                    <div id="mc-micro" style="border:1px dashed var(--border);border-radius:8px;padding:10px 6px;min-height:120px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;transition:all .3s">
                        <div style="font-size:20px;opacity:.3" id="mc-micro-icon">📄</div>
                        <div id="mc-micro-name" style="font-size:12px;color:var(--text-muted)">（待拆出）</div>
                        <div id="mc-micro-port" style="font-family:var(--mono);font-size:11px;color:var(--text-muted)">port ?</div>
                    </div>
                </div>
            </div>
            <div id="mc-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备对比单体与微服务...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 单体里发票逻辑和支付/订单纠缠在一起；微服务主张「一个服务只做一件事」。', 'info');
        codeHL([1, 2, 3]);
        if ($('mc-inv-in')) { $('mc-inv-in').style.background = 'rgba(236,72,153,.18)'; $('mc-inv-in').style.color = 'var(--pink)'; }
        if ($('mc-status')) $('mc-status').textContent = '发票职责从单体中识别出来';
        setMetrics('1');
    }, spd(800));

    State.setTimeout(() => {
        explain('② 新建独立 main 包：自成一体、可单独编译启动（cmd/micro/invoice/invoice.go）。', 'info');
        codeHL([4, 16]);
        if ($('mc-micro-icon')) $('mc-micro-icon').style.opacity = '1';
        if ($('mc-micro-name')) { $('mc-micro-name').textContent = '发票微服务 v1.0.0'; $('mc-micro-name').style.color = 'var(--blue)'; }
        if ($('mc-micro')) { $('mc-micro').style.borderColor = 'var(--blue)'; $('mc-micro').style.borderStyle = 'solid'; }
        flyBall($('mc-pipe'), { dir: 'l2r', label: '拆出', color: 'var(--pink)', dur: '0.9s', top: '50%' });
        if ($('mc-status')) $('mc-status').textContent = 'package main + const version：独立应用';
        setMetrics('2');
    }, spd(1800));

    State.setTimeout(() => {
        explain('③ config 比主 API 精简得多：不读环境变量、不连数据库、也没有支付密钥。', 'info');
        codeHL([19, 20, 21, 22, 23]);
        if ($('mc-status')) $('mc-status').textContent = 'config{ port, env, frontend } —— 极简配置';
        setMetrics('3');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ application 也精简：只持有日志，没有 DB（很多微服务用库，本例不用）。', 'info');
        codeHL([26, 27, 28, 29, 30, 31]);
        if ($('mc-status')) $('mc-status').textContent = 'application 只含 infoLog / errorLog';
        setMetrics('4');
    }, spd(3800));

    State.setTimeout(() => {
        explain('⑤ 独立端口默认 5000：微服务通常只在内网/防火墙后被调用，不暴露公网。', 'info');
        codeHL([37, 38]);
        if ($('mc-micro-port')) { $('mc-micro-port').textContent = 'port 5000'; $('mc-micro-port').style.color = 'var(--green)'; }
        if ($('mc-status')) $('mc-status').textContent = '独立监听 :5000（内网调用）';
        setMetrics('5');
    }, spd(4800));

    State.setTimeout(() => {
        explain('⑥ 拥有自己的 serve / ListenAndServe，与主应用完全独立地运行。', 'info');
        codeHL([59, 68]);
        if ($('mc-micro')) { $('mc-micro').style.borderColor = 'var(--green)'; $('mc-micro').style.background = 'rgba(34,197,94,.08)'; }
        if ($('mc-status')) $('mc-status').textContent = 'app.serve() → 独立进程持续监听';
        setMetrics('6');
    }, spd(5800));

    State.setTimeout(() => {
        explain('✓ 一个只做发票、独立部署、松耦合的微服务雏形成型，靠网络与主应用协作。', 'success');
        if ($('mc-status')) $('mc-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(6800));
};

// ==================== M9-02 搭建微服务并接收数据（JSON） ====================
Simulators.microserviceBuild = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 搭建微服务并接收数据 =====', 'info');
    explain('给微服务注册一个路由，最终是 POST：接收 JSON 订单 → 生成 PDF → 发邮件。', 'info');
    explain('刻意定义自己的 Order 类型、不复用 models 包，保持零外部依赖的松耦合。', 'info');
    setMetrics('0', '0', 'POST JSON');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">📥 主应用 POST JSON → 发票微服务接收解码</div>
            <div style="display:flex;align-items:stretch;justify-content:space-between;gap:8px">
                <div id="mb-caller" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px 6px;transition:all .3s">
                    <div style="font-size:20px">🖥️</div>
                    <div style="font-size:12px;color:var(--text)">主应用</div>
                    <div style="font-family:var(--mono);font-size:10px;color:var(--text-muted);margin-top:4px">{ id, email, ... }</div>
                </div>
                <div id="mb-pipe" class="viz-stage" style="flex:1;max-width:120px;position:relative"></div>
                <div id="mb-svc" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px 6px;transition:all .3s">
                    <div style="font-size:20px">📄</div>
                    <div style="font-size:12px;color:var(--text)">发票微服务 :5000</div>
                    <div id="mb-route" style="font-family:var(--mono);font-size:10px;color:var(--text-muted);margin-top:4px">route ?</div>
                </div>
            </div>
            <div style="margin-top:12px;border:1px solid var(--border);border-radius:8px;overflow:hidden">
                <div style="background:rgba(0,229,255,.10);color:var(--blue);text-align:center;padding:5px;font-size:11px;font-family:var(--mono)">解码进 var order Order</div>
                <div id="mb-fields" style="font-family:var(--mono);font-size:11px"></div>
            </div>
            <div id="mb-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备注册路由...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 路由表只注册一个端点：POST /invoice/create-and-send → app.CreateAndSendInvoice。', 'info');
        codeHL([21, 22]);
        if ($('mb-route')) { $('mb-route').textContent = 'POST /invoice/create-and-send'; $('mb-route').style.color = 'var(--blue)'; }
        if ($('mb-svc')) $('mb-svc').style.borderColor = 'var(--blue)';
        if ($('mb-status')) $('mb-status').textContent = 'mux.Post(...) 注册唯一路由';
        setMetrics('1', '1');
    }, spd(800));

    State.setTimeout(() => {
        explain('② 自定义 Order 类型：带 JSON 标签的字段，不依赖主应用 models（松耦合关键）。', 'info');
        codeHL([30, 31, 32, 33, 34, 35, 36, 37, 38]);
        if ($('mb-status')) $('mb-status').textContent = 'type Order struct { ...`json` 标签 }';
        setMetrics('2', '2');
    }, spd(1900));

    State.setTimeout(() => {
        explain('③ 主应用把订单数据序列化成 JSON，POST 给微服务（值真的从主应用传到微服务）。', 'info');
        codeHL([42]);
        if ($('mb-caller')) { $('mb-caller').style.borderColor = 'var(--pink)'; $('mb-caller').style.background = 'rgba(236,72,153,.08)'; }
        flyBall($('mb-pipe'), { dir: 'l2r', label: 'JSON', color: 'var(--pink)', dur: '1s', top: '50%' });
        if ($('mb-status')) $('mb-status').textContent = '订单 JSON 经网络发往 :5000';
        setMetrics('3', '3');
    }, spd(2900));

    const fields = [
        { k: 'id', v: '100' },
        { k: 'email', v: 'me@here.com' },
        { k: 'first_name', v: 'John' },
        { k: 'product', v: 'Widget' },
        { k: 'amount', v: '1000' }
    ];
    State.setTimeout(() => {
        explain('④ handler 先声明 var order Order，准备承接请求体里的 JSON。', 'info');
        codeHL([43, 44]);
        if ($('mb-svc')) { $('mb-svc').style.borderColor = 'var(--blue)'; $('mb-svc').style.background = 'rgba(0,229,255,.08)'; }
        if ($('mb-fields')) {
            fields.forEach((f, i) => {
                const row = document.createElement('div');
                row.className = 'data-in';
                row.id = 'mb-f-' + i;
                row.style.cssText = 'display:flex;justify-content:space-between;padding:5px 12px;border-top:1px solid var(--border)';
                row.innerHTML = '<span style="color:var(--text-muted)">' + f.k + '</span><span style="color:var(--text-dim)">…</span>';
                $('mb-fields').appendChild(row);
            });
        }
        if ($('mb-status')) $('mb-status').textContent = 'var order Order（空壳待填）';
        setMetrics('4', '4');
    }, spd(3900));

    State.setTimeout(() => {
        explain('⑤ 用复制过来的 helper：app.readJSON 把请求体解码进 order，出错则 badRequest 并 return。', 'info');
        codeHL([47, 48, 49, 50, 51]);
        fields.forEach((f, i) => {
            if ($('mb-f-' + i)) $('mb-f-' + i).innerHTML = '<span style="color:var(--text-muted)">' + f.k + '</span><span style="color:var(--green)">' + f.v + '</span>';
        });
        if ($('mb-status')) $('mb-status').textContent = 'readJSON(w, r, &order) 解码成功';
        setMetrics('5', '5');
    }, spd(4900));

    State.setTimeout(() => {
        explain('⑥ 暂时先用 writeJSON 回 201 Created + 文字消息，确认链路通（PDF/邮件后续补）。', 'info');
        codeHL([56, 60, 61, 64]);
        flyBall($('mb-pipe'), { dir: 'r2l', label: '201', color: 'var(--green)', dur: '1s', top: '50%' });
        if ($('mb-svc')) { $('mb-svc').style.borderColor = 'var(--green)'; $('mb-svc').style.background = 'rgba(34,197,94,.08)'; }
        if ($('mb-status')) $('mb-status').textContent = 'writeJSON(201, resp)：Invoice 100.pdf created...';
        setMetrics('6', '6');
    }, spd(5900));

    State.setTimeout(() => {
        explain('✓ 微服务能独立接收并解码 JSON 订单了，且不依赖主应用任何类型，完全松耦合。', 'success');
        if ($('mb-status')) $('mb-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(6900));
};

// ==================== M9-03 PDF 发票生成 ====================
Simulators.pdfInvoice = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== PDF 发票生成 =====', 'info');
    explain('用社区维护的 fork（github.com/phpdave11/gofpdf）创建 PDF。', 'info');
    explain('套路：先导入事先做好的空白发票模板，再用毫米坐标在上面写少量内容。', 'info');
    setMetrics('0', '-', 'gofpdf');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🧾 导入空白模板 → 按坐标填字 → 输出 PDF</div>
            <div style="max-width:300px;margin:0 auto;position:relative">
                <div id="pf-page" style="border:1px solid var(--border);border-radius:6px;background:rgba(255,255,255,.04);min-height:230px;padding:14px;transition:all .3s">
                    <div style="text-align:center;color:var(--text-muted);font-size:12px;border-bottom:1px solid var(--border);padding-bottom:6px;margin-bottom:10px">INVOICE 模板</div>
                    <div id="pf-bill" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);min-height:54px">Bill To:<br><span id="pf-name" style="color:var(--text-muted)">—</span><br><span id="pf-email" style="color:var(--text-muted)">—</span><br><span id="pf-date" style="color:var(--text-muted)">—</span></div>
                    <div style="display:flex;justify-content:space-between;border-top:1px dashed var(--border);margin-top:10px;padding-top:8px;font-family:var(--mono);font-size:11px">
                        <span id="pf-product" style="color:var(--text-muted)">product</span>
                        <span id="pf-qty" style="color:var(--text-muted)">qty</span>
                        <span id="pf-price" style="color:var(--text-muted)">price</span>
                    </div>
                </div>
                <div id="pf-saved" style="position:absolute;right:-6px;bottom:-6px;background:var(--green);color:#000;border-radius:6px;padding:2px 8px;font-size:11px;font-family:var(--mono);opacity:0;transition:all .3s">100.pdf ✓</div>
            </div>
            <div id="pf-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备创建 PDF...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① gofpdf.New("P","mm","Letter","")：纵向、毫米单位、Letter 纸；并设边距与自动分页。', 'info');
        codeHL([16, 17, 18]);
        if ($('pf-page')) $('pf-page').style.borderColor = 'var(--blue)';
        if ($('pf-status')) $('pf-status').textContent = 'pdf := gofpdf.New(...) + SetMargins';
        setMetrics('1');
    }, spd(800));

    State.setTimeout(() => {
        explain('② 用 gofpdi.NewImporter 导入项目根级 ./pdf-templates/invoice.pdf（必须放对位置）。', 'info');
        codeHL([21, 22]);
        if ($('pf-status')) $('pf-status').textContent = 'importer.ImportPage(...invoice.pdf, 1, /MediaBox)';
        setMetrics('2');
    }, spd(1800));

    State.setTimeout(() => {
        explain('③ AddPage 加一页，UseImportedTemplate 把空白模板铺满整页作为底图。', 'info');
        codeHL([25, 26]);
        if ($('pf-page')) $('pf-page').style.background = 'rgba(0,229,255,.05)';
        if ($('pf-status')) $('pf-status').textContent = '模板铺底：只需在上面写少量内容';
        setMetrics('3');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 用毫米坐标 SetY/SetX + Times 字体，CellFormat 写收件人姓名/邮箱/下单日期。', 'info');
        codeHL([29, 30, 31, 32, 34, 36]);
        if ($('pf-name')) { $('pf-name').textContent = 'Attention: John Smith'; $('pf-name').style.color = 'var(--green)'; }
        if ($('pf-email')) { $('pf-email').textContent = 'me@here.com'; $('pf-email').style.color = 'var(--green)'; }
        if ($('pf-date')) { $('pf-date').textContent = '2025-01-01'; $('pf-date').style.color = 'var(--green)'; }
        if ($('pf-status')) $('pf-status').textContent = 'CellFormat 写 Bill To 区域';
        setMetrics('4');
    }, spd(3800));

    State.setTimeout(() => {
        explain('⑤ 填表格：产品名、数量、单价；金额以「分」存，float32(amount)/100 转成元（$%.2f）。', 'info');
        codeHL([39, 40, 41, 42, 43, 44, 45]);
        if ($('pf-product')) { $('pf-product').textContent = 'Widget'; $('pf-product').style.color = 'var(--text)'; }
        if ($('pf-qty')) { $('pf-qty').textContent = '1'; $('pf-qty').style.color = 'var(--text)'; }
        if ($('pf-price')) { $('pf-price').textContent = '$10.00'; $('pf-price').style.color = 'var(--yellow)'; }
        if ($('pf-status')) $('pf-status').textContent = 'float32(1000)/100.0 → $10.00';
        setMetrics('5');
    }, spd(4800));

    State.setTimeout(() => {
        explain('⑥ OutputFileAndClose 写到 ./invoices/<订单号>.pdf 并自动关闭句柄（防内存泄漏）。', 'info');
        codeHL([48, 49, 53]);
        if ($('pf-saved')) $('pf-saved').style.opacity = '1';
        if ($('pf-page')) { $('pf-page').style.borderColor = 'var(--green)'; }
        if ($('pf-status')) $('pf-status').textContent = '✓ 已写出 ./invoices/100.pdf';
        setMetrics('6');
    }, spd(5800));

    State.setTimeout(() => {
        explain('⑦ 启动时 CreateDirIfNotExist 用 os.Stat + os.MkdirAll 自动建好 invoices 目录。', 'info');
        codeHL([58, 59, 60, 61]);
        if ($('pf-status')) $('pf-status').textContent = 'invoices 目录启动时自动创建';
        setMetrics('7');
    }, spd(6800));

    State.setTimeout(() => {
        explain('✓ 以模板打底、按坐标填字，生成一页 PDF 发票落盘，等待作为邮件附件寄出。', 'success');
        if ($('pf-status')) $('pf-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(7800));
};

// ==================== M9-04 服务间调用（核心时序） ====================
Simulators.serviceCall = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 服务间调用 =====', 'info');
    explain('Widget 售出后，在 PaymentSucceeded 末尾组装发票数据，HTTP 调用发票微服务。', 'info');
    explain('调用方与微服务用 net/http 通信：主应用 POST 订单 JSON，微服务生成 PDF 并邮寄。', 'info');
    setMetrics('0', '0', 'HTTP 调用');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🔁 主应用 ↔ 发票微服务 ↔ 邮箱 服务间时序</div>
            <div style="display:flex;justify-content:space-between;gap:6px;text-align:center;font-size:12px">
                <div id="sc-n0" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🖥️<br>主应用<br><span style="font-size:9px;color:var(--text-muted)">PaymentSucceeded</span></div>
                <div id="sc-n1" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">📄<br>发票微服务<br><span style="font-size:9px;color:var(--text-muted)">:5000</span></div>
                <div id="sc-n2" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">📧<br>邮箱<br><span style="font-size:9px;color:var(--text-muted)">Mailtrap</span></div>
            </div>
            <div style="display:flex;gap:6px;margin-top:8px">
                <div id="sc-pipeA" class="viz-stage" style="flex:1;height:30px;position:relative;border-bottom:1px dashed var(--border)"></div>
                <div id="sc-pipeB" class="viz-stage" style="flex:1;height:30px;position:relative;border-bottom:1px dashed var(--border)"></div>
            </div>
            <div id="sc-seq" style="display:flex;flex-direction:column;gap:4px;margin-top:10px"></div>
            <div id="sc-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备调用微服务...</div>
        </div>
    `);

    const seq = (txt, color) => {
        if (!$('sc-seq')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'background:rgba(0,0,0,.25);border-left:3px solid ' + (color || 'var(--blue)') + ';border-radius:0 6px 6px 0;padding:5px 9px;font-size:11px';
        e.textContent = txt;
        $('sc-seq').appendChild(e);
    };
    const lit = (id, color) => { if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(0,229,255,.06)'; } };

    State.setTimeout(() => {
        explain('① 调用点选在前端 PaymentSucceeded：这里已创建客户/交易/订单，凑齐了开票所需信息。', 'info');
        codeHL([24, 25]);
        lit('sc-n0', 'var(--blue)');
        if ($('sc-status')) $('sc-status').textContent = '在 PaymentSucceeded 末尾、写 session 之前';
        setMetrics('1', '1');
    }, spd(800));

    State.setTimeout(() => {
        explain('② 组装 Invoice：ID 取 SaveOrder 返回的真实订单号，产品名暂用 "Widget"，时间取 now。', 'info');
        codeHL([13, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35]);
        seq('② 组装 inv := Invoice{ ID: orderID, ... }', 'var(--blue)');
        if ($('sc-status')) $('sc-status').textContent = 'inv 从 txnData / order 取值填好';
        setMetrics('2', '2');
    }, spd(1800));

    State.setTimeout(() => {
        explain('③ callInvoiceMicro 里硬编码微服务地址（生产应改环境变量/命令行参数）。', 'info');
        codeHL([39, 41]);
        if ($('sc-status')) $('sc-status').textContent = 'url = http://localhost:5000/invoice/create-and-send';
        setMetrics('3', '3');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ json.MarshalIndent 把 Go 结构体序列化成 JSON 文本（值真的从主应用准备发出）。', 'info');
        codeHL([43, 44, 45, 46, 47]);
        if ($('sc-status')) $('sc-status').textContent = 'inv → JSON 文本（out）';
        setMetrics('4', '4');
    }, spd(3800));

    State.setTimeout(() => {
        explain('⑤ http.NewRequest 建 POST，body 用 bytes.NewBuffer(out)，设 Content-Type=application/json。', 'info');
        codeHL([49, 50, 54]);
        if ($('sc-status')) $('sc-status').textContent = 'POST 请求装好 JSON 与请求头';
        setMetrics('5', '5');
    }, spd(4800));

    State.setTimeout(() => {
        explain('⑥ client.Do(request) 真正发出调用——订单 JSON 跨服务从主应用传到微服务。', 'info');
        codeHL([57, 58, 59, 60, 61]);
        flyBall($('sc-pipeA'), { dir: 'l2r', label: 'POST JSON', color: 'var(--pink)', dur: '1s', top: '50%' });
        lit('sc-n1', 'var(--pink)');
        seq('⑥ 主应用 → 微服务：POST 订单 JSON', 'var(--pink)');
        if ($('sc-status')) $('sc-status').textContent = 'client.Do(request)：发起跨服务调用';
        setMetrics('6', '6');
    }, spd(5800));

    State.setTimeout(() => {
        explain('⑦ 微服务侧生成 PDF 后，把它作为附件邮寄：SendMail + email.AddAttachment(x)。', 'info');
        codeHL([71, 72, 74, 75, 76]);
        flyBall($('sc-pipeB'), { dir: 'l2r', label: 'PDF 附件', color: 'var(--green)', dur: '1.1s', top: '50%' });
        lit('sc-n2', 'var(--green)');
        seq('⑦ 微服务 → 邮箱：带 PDF 附件的发票邮件', 'var(--green)');
        if ($('sc-status')) $('sc-status').textContent = 'SendMail(..., attachments) 寄出发票';
        setMetrics('7', '7');
    }, spd(6800));

    State.setTimeout(() => {
        explain('⑧ defer resp.Body.Close() 防泄漏；infoLog 打印响应，主应用继续完成事务。', 'info');
        codeHL([62, 65, 66]);
        flyBall($('sc-pipeA'), { dir: 'r2l', label: '201', color: 'var(--green)', dur: '0.9s', top: '50%' });
        ['sc-n0', 'sc-n1', 'sc-n2'].forEach(id => { if ($(id)) $(id).style.borderColor = 'var(--green)'; });
        if ($('sc-status')) $('sc-status').textContent = '微服务回 201，主应用记录响应';
        setMetrics('8', '8');
    }, spd(7800));

    State.setTimeout(() => {
        explain('✓ 售出即触发：主应用 HTTP 调用发票微服务，生成 PDF 并邮寄，服务协作完成业务。', 'success');
        if ($('sc-status')) $('sc-status').textContent = '✓ 发票已生成并寄出';
        State.setRunning(mod, false);
    }, spd(8800));
};

// ==================== M9-05 数据校验包 validation ====================
Simulators.validation = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 数据校验包 validation =====', 'info');
    explain('客户端校验之外，服务端再加一道校验是好实践，做成 internal/validator 包复用。', 'info');
    explain('Validator 只有一个 Errors map，用 Check 一行表达「条件不满足就记错误」。', 'info');
    setMetrics('0', '0', 'Validator');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">✅ Validator 收集字段错误 → 422 回写前端</div>
            <div style="display:flex;gap:10px;align-items:stretch">
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px;text-align:center">待校验字段</div>
                    <div style="display:flex;flex-direction:column;gap:6px">
                        <div id="vl-f0" style="border:1px solid var(--border);border-radius:6px;padding:7px 10px;font-size:12px;display:flex;justify-content:space-between;transition:all .3s"><span>first_name</span><span id="vl-v0" style="font-family:var(--mono);color:var(--text-dim)">"J"</span></div>
                        <div id="vl-f1" style="border:1px solid var(--border);border-radius:6px;padding:7px 10px;font-size:12px;display:flex;justify-content:space-between;transition:all .3s"><span>last_name</span><span id="vl-v1" style="font-family:var(--mono);color:var(--text-dim)">"Smith"</span></div>
                    </div>
                </div>
                <div style="width:1px;background:var(--border)"></div>
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px;text-align:center">v.Errors map</div>
                    <div id="vl-errors" style="border:1px solid var(--border);border-radius:6px;min-height:80px;padding:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">{ }（空 → Valid）</div>
                </div>
            </div>
            <div id="vl-pipe" class="viz-stage" style="height:30px;position:relative;margin-top:8px"></div>
            <div id="vl-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备创建校验器...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① Validator 结构体只有一个字段：Errors，一个「字段名 → 错误信息」的 map。', 'info');
        codeHL([6, 7, 8]);
        if ($('vl-status')) $('vl-status').textContent = 'type Validator struct { Errors map[string]string }';
        setMetrics('1', '0');
    }, spd(800));

    State.setTimeout(() => {
        explain('② validator.New() 返回带空 Errors map 的实例；Valid() 判定「无错误即通过」。', 'info');
        codeHL([11, 12, 13, 14, 18, 19, 20]);
        if ($('vl-status')) $('vl-status').textContent = 'v := validator.New()，当前 Valid()=true';
        setMetrics('2', '0');
    }, spd(1800));

    State.setTimeout(() => {
        explain('③ 核心方法 Check(ok, key, message)：ok 为 false 时才调用 AddError 记一条。', 'info');
        codeHL([31, 32, 33, 34]);
        if ($('vl-status')) $('vl-status').textContent = 'Check 把「条件→报错」压成一行';
        setMetrics('3', '0');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 校验 first_name：len > 1 不满足（只有 1 个字符）→ 记错误 must be at least 2 characters。', 'warn');
        codeHL([23, 24, 25, 26]);
        if ($('vl-f0')) { $('vl-f0').style.borderColor = 'var(--pink)'; $('vl-f0').style.background = 'rgba(236,72,153,.08)'; }
        flyBall($('vl-pipe'), { dir: 'l2r', label: 'first_name', color: 'var(--pink)', dur: '0.9s', top: '50%' });
        if ($('vl-errors')) { $('vl-errors').innerHTML = '{<br>&nbsp;&nbsp;"first_name":<br>&nbsp;&nbsp;&nbsp;&nbsp;"must be at least 2 characters"<br>}'; $('vl-errors').style.color = 'var(--pink)'; $('vl-errors').style.borderColor = 'var(--pink)'; }
        if ($('vl-status')) $('vl-status').textContent = 'AddError("first_name", ...)：map 收下一条';
        setMetrics('4', '1');
    }, spd(3800));

    State.setTimeout(() => {
        explain('⑤ AddError 对同一字段已有错误则不覆盖；last_name 非空，通过、不记错误。', 'info');
        codeHL([22, 23, 24]);
        if ($('vl-f1')) { $('vl-f1').style.borderColor = 'var(--green)'; }
        if ($('vl-status')) $('vl-status').textContent = 'last_name != "" → 通过，map 不新增';
        setMetrics('5', '1');
    }, spd(4800));

    State.setTimeout(() => {
        explain('⑥ if !v.Valid() → failedValidation：打包成 422 Unprocessable Entity 的 JSON 回写前端。', 'info');
        codeHL([42, 43, 49, 55, 56, 57, 60]);
        flyBall($('vl-pipe'), { dir: 'r2l', label: '422', color: 'var(--yellow)', dur: '0.9s', top: '50%' });
        if ($('vl-status')) $('vl-status').textContent = 'writeJSON(422, { error, message, errors })';
        setMetrics('6', '1');
    }, spd(5800));

    State.setTimeout(() => {
        explain('✓ 前端拿到 errors map 后逐字段标红、显示提示；服务端校验为输入合法性兜底。', 'success');
        if ($('vl-status')) $('vl-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(6800));
};

// ==================== M9-06 gRPC、SOA 与展望 ====================
Simulators.grpcSoa = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== gRPC、SOA 与展望 =====', 'info');
    explain('回顾现状：REST+JSON 要把 Go 结构体转成文本、传输、再转回结构，多了一趟来回。', 'info');
    explain('gRPC 用二进制 protobuf 直接传，更高效；并提一句优雅关停（signals/traps）。', 'info');
    setMetrics('0', '-', 'REST vs gRPC');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">⚖️ REST/JSON 多一趟转换 vs gRPC 直传 protobuf</div>
            <div style="display:flex;flex-direction:column;gap:6px">
                <div style="font-size:11px;color:var(--text-muted)">① 现状 REST + JSON</div>
                <div style="display:flex;align-items:center;gap:6px;font-family:var(--mono);font-size:11px;flex-wrap:wrap">
                    <span style="border:1px solid var(--border);border-radius:5px;padding:4px 8px">Go 结构体</span>
                    <span id="gr-a1" style="color:var(--yellow)">→ 序列化文本 →</span>
                    <span id="gr-rest-pipe" class="viz-stage" style="position:relative;width:54px;height:22px;display:inline-block"></span>
                    <span id="gr-a2" style="color:var(--yellow)">→ 反序列化回 →</span>
                    <span style="border:1px solid var(--border);border-radius:5px;padding:4px 8px">Go 结构体</span>
                </div>
                <div id="gr-rest-note" style="font-size:11px;color:var(--text-muted);padding-left:4px">中间「Go→文本→Go」是额外开销</div>
            </div>
            <div style="height:1px;background:var(--border);margin:12px 0"></div>
            <div style="display:flex;flex-direction:column;gap:6px">
                <div style="font-size:11px;color:var(--text-muted)">② gRPC + protobuf</div>
                <div style="display:flex;align-items:center;gap:6px;font-family:var(--mono);font-size:11px;flex-wrap:wrap">
                    <span style="border:1px solid var(--border);border-radius:5px;padding:4px 8px">.proto 定义</span>
                    <span id="gr-b1" style="color:var(--text-muted)">→ 生成 stub →</span>
                    <span id="gr-grpc-pipe" class="viz-stage" style="position:relative;width:54px;height:22px;display:inline-block"></span>
                    <span id="gr-b2" style="color:var(--text-muted)">二进制直传</span>
                </div>
                <div id="gr-grpc-note" style="font-size:11px;color:var(--text-muted);padding-left:4px">强类型、跨语言（go/C++/Java/Python…）、更高效</div>
            </div>
            <div id="gr-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备对比通信方案...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 现状回顾：每次调微服务都把已是 Go 格式的数据转成 JSON 文本，发出去再转回来。', 'info');
        codeHL([3, 4, 5, 6]);
        flyBall($('gr-rest-pipe'), { dir: 'l2r', label: 'JSON', color: 'var(--yellow)', dur: '1s', top: '50%' });
        if ($('gr-rest-note')) $('gr-rest-note').style.color = 'var(--yellow)';
        if ($('gr-status')) $('gr-status').textContent = 'REST：Go → 文本 → Go，多一趟转换';
        setMetrics('1');
    }, spd(900));

    State.setTimeout(() => {
        explain('② gRPC 先用 .proto 定义 service（远程方法）与 message（跨语言数据结构）。', 'info');
        codeHL([10, 15, 16, 17]);
        if ($('gr-status')) $('gr-status').textContent = 'service InvoiceService { rpc CreateAndSend }';
        setMetrics('2');
    }, spd(1900));

    State.setTimeout(() => {
        explain('③ message 编译后生成各语言 stub；protoc 一条命令产出 Go 端代码。', 'info');
        codeHL([20, 21, 22, 23, 34]);
        if ($('gr-status')) $('gr-status').textContent = 'protoc --go_out=. --go-grpc_out=. invoice.proto';
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 服务端实现生成的接口：方法直接拿到强类型 *Order，无需手动解析 JSON。', 'info');
        codeHL([48, 49, 53, 55]);
        flyBall($('gr-grpc-pipe'), { dir: 'l2r', label: 'protobuf', color: 'var(--green)', dur: '0.9s', top: '50%' });
        if ($('gr-grpc-note')) $('gr-grpc-note').style.color = 'var(--green)';
        if ($('gr-status')) $('gr-status').textContent = 'CreateAndSend(ctx, *Order)：免去 JSON 编解码';
        setMetrics('4');
    }, spd(3900));

    State.setTimeout(() => {
        explain('⑤ 注册并启动 gRPC server：net.Listen + grpc.NewServer + RegisterXxxServer。', 'info');
        codeHL([58, 60, 61, 62, 63]);
        if ($('gr-status')) $('gr-status').textContent = 'grpcServer.Serve(lis)：二进制直传更高效';
        setMetrics('5');
    }, spd(4900));

    State.setTimeout(() => {
        explain('⑥ 进阶展望：监听 SIGTERM/SIGINT 优雅关停，等异步发邮件的 goroutine 跑完再退出。', 'info');
        codeHL([66, 67, 68, 69, 70, 71]);
        if ($('gr-status')) $('gr-status').textContent = 'signal.Notify(SIGINT/SIGTERM)：优雅关停';
        setMetrics('6');
    }, spd(5900));

    State.setTimeout(() => {
        explain('✓ REST 简单通用、gRPC 高效强类型；理解 SOA 取舍与优雅关停，是微服务进阶方向。', 'success');
        if ($('gr-status')) $('gr-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(6900));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
