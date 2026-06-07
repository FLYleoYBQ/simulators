/**
 * 模块二 · Web 应用基础 —— 主面板模拟器
 *
 * 对应章节：第 2-3 章（GOTXT/02 环境搭建、GOTXT/03 web 应用搭建）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染动画。
 *
 * 约定：
 *   - 所有定时器使用 State.setTimeout / State.setInterval
 *   - 所有 DOM 访问用 if ($('xxx')) 防御
 *   - 每步用 codeHL(行号) 点亮 codes/code-2-webbasics.js 中对应代码行
 *   - viz 渲染结构化真实系统行为（HTTP 时序 / 路由分发 / 模板数据流 / 表单提交 / 构建流水线）
 *   - 结尾必须 explain('✓ ...', 'success') 且 State.setRunning(mod, false)
 */

// 公共助手 spd / viz / setMetrics / codeHL 定义在 simulators-common.js（先加载）
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M2-01 开发环境搭建 ====================
Simulators.devEnv = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 开发环境搭建 =====', 'info');
    explain('实战前要装齐工具链：Go、IDE、Stripe 账号、make、MariaDB、数据库客户端。', 'info');
    setMetrics('0', '0', '6 项');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:6px">🧰 工具链安装清单（逐项就绪）</div>
            <div id="de-pipe" class="viz-stage" style="height:30px;position:relative;margin-bottom:10px"></div>
            <div id="de-list" style="display:flex;flex-direction:column;gap:6px;max-width:380px;margin:0 auto"></div>
            <div id="de-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备搭建环境...</div>
        </div>
    `);

    const tools = [
        { icon: '🐹', name: 'Go 编译器', detail: 'go.dev 下载 → go version 验证', lines: [1, 2], color: 'var(--blue)' },
        { icon: '🧑‍💻', name: 'VS Code + Go 扩展', detail: '官方 Go 扩展 + Install/Update Tools + gotmpl', lines: [4, 5, 6, 7], color: 'var(--green)' },
        { icon: '💳', name: 'Stripe 免费账号', detail: 'stripe.com 注册，用于信用卡交易', lines: [9], color: 'var(--purple)' },
        { icon: '🛠️', name: 'make 构建工具', detail: 'brew/choco install make，运行 build 脚本', lines: [11, 12, 13], color: 'var(--yellow)' },
        { icon: '🗄️', name: 'MariaDB 数据库', detail: 'MySQL 直接替代品，root 无密码可连', lines: [15, 16, 17, 18, 19], color: 'var(--pink)' },
        { icon: '🔌', name: '数据库图形客户端', detail: 'macOS 用 SQLPro / Windows 用 HeidiSQL', lines: [21, 22, 23], color: 'var(--blue)' }
    ];

    if ($('de-list')) {
        $('de-list').innerHTML = tools.map((t, i) => `
            <div id="de-item-${i}" style="display:flex;align-items:center;gap:10px;border:1px solid var(--border);border-radius:8px;padding:7px 10px;opacity:.45;transition:all .3s">
                <span style="font-size:18px">${t.icon}</span>
                <div style="flex:1">
                    <div style="font-size:12px;color:var(--text)">${t.name}</div>
                    <div style="font-size:10px;color:var(--text-muted);font-family:var(--mono)">${t.detail}</div>
                </div>
                <span id="de-chk-${i}" style="font-size:14px;color:var(--text-muted)">○</span>
            </div>`).join('');
    }

    tools.forEach((t, i) => {
        State.setTimeout(() => {
            explain(`${i + 1}. 安装 ${t.name} —— ${t.detail}`, 'info');
            codeHL(t.lines);
            if ($('de-pipe')) flyBall($('de-pipe'), { dir: 'l2r', label: '⬇', color: t.color, dur: '0.7s', top: '50%' });
            if ($('de-item-' + i)) { $('de-item-' + i).style.opacity = '1'; $('de-item-' + i).style.borderColor = t.color; $('de-item-' + i).style.background = 'rgba(0,229,255,.06)'; }
            if ($('de-chk-' + i)) { $('de-chk-' + i).textContent = '✓'; $('de-chk-' + i).style.color = t.color; }
            if ($('de-status')) $('de-status').textContent = `✓ ${t.name} 已就绪`;
            setMetrics(String(i + 1), String(i + 1));
        }, spd(600 + i * 800));
    });

    State.setTimeout(() => {
        explain('✓ 六件套到位，实战环境搭建完成，可以开始写 Web 应用了。', 'success');
        if ($('de-status')) $('de-status').textContent = '✓ 环境搭建完成（6/6）';
        State.setRunning(mod, false);
    }, spd(600 + tools.length * 800 + 400));
};

// ==================== M2-02 net/http 搭建服务器 ====================
Simulators.httpServer = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== net/http 搭建服务器 =====', 'info');
    explain('main 读 flag → 装配 application → serve 构建 http.Server → ListenAndServe 监听。', 'info');
    setMetrics('0', '-', ':4000');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🖥️ Web 服务器启动与请求-响应时序</div>
            <div id="hs-boot" style="display:flex;flex-direction:column;gap:6px;max-width:380px;margin:0 auto 12px"></div>
            <div style="display:flex;align-items:center;justify-content:space-around;gap:8px">
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-muted)">浏览器</div>
                    <div id="hs-client" style="background:rgba(0,229,255,.12);border:1px solid var(--blue);border-radius:8px;padding:10px 14px;font-size:12px;color:var(--blue)">💻 Client</div>
                </div>
                <div id="hs-pipe" class="viz-stage" style="flex:1;height:42px;position:relative"></div>
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-muted)">服务器</div>
                    <div id="hs-server" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;padding:10px 14px;font-size:12px;color:var(--text-dim)">🖥️ :4000</div>
                </div>
            </div>
            <div id="hs-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备启动服务器...</div>
        </div>
    `);

    const addBoot = (id, text, color) => {
        if (!$('hs-boot')) return;
        const row = document.createElement('div');
        row.className = 'data-in';
        row.id = id;
        row.style.cssText = `background:rgba(0,0,0,.25);border-left:3px solid ${color};border-radius:0 6px 6px 0;padding:6px 10px;font-size:11px;font-family:var(--mono);color:var(--text-dim)`;
        row.textContent = text;
        $('hs-boot').appendChild(row);
    };

    State.setTimeout(() => {
        explain('① main()：用 flag 读取 -port=4000 与 -env，密钥从环境变量读取（防 ps 泄露）。', 'info');
        codeHL([46, 47, 48, 49, 50]);
        addBoot('hs-b0', '$ flag.Parse() → port=4000 env=development', 'var(--blue)');
        if ($('hs-status')) $('hs-status').textContent = 'main 解析命令行 flag，组装 config';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 装配 application：注入 config、infoLog、errorLog、version 等共享依赖。', 'info');
        codeHL([59, 60, 61, 62, 63, 64]);
        addBoot('hs-b1', 'app := &application{ config, loggers, version }', 'var(--green)');
        if ($('hs-status')) $('hs-status').textContent = 'application 持有共享依赖，供 handler 复用';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ serve() 构建 http.Server：设地址 :4000 与 Idle/Read/Write 超时，挂上路由。', 'info');
        codeHL([34, 35, 36, 37, 38, 39, 40]);
        addBoot('hs-b2', '&http.Server{ Addr:":4000", Handler:routes(), timeouts }', 'var(--yellow)');
        if ($('hs-status')) $('hs-status').textContent = '超时配置防止慢连接耗尽资源';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ ListenAndServe 阻塞监听端口，服务器进入待命状态。', 'info');
        codeHL([41, 42]);
        if ($('hs-server')) { $('hs-server').style.borderColor = 'var(--green)'; $('hs-server').style.color = 'var(--green)'; $('hs-server').classList.add('node-flash'); }
        addBoot('hs-b3', 'srv.ListenAndServe() → 监听中…', 'var(--green)');
        if ($('hs-status')) $('hs-status').textContent = '服务器已就绪，等待请求';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 浏览器发起 HTTP 请求，服务器匹配处理后返回响应。', 'info');
        codeHL([33, 36]);
        if ($('hs-pipe')) flyBall($('hs-pipe'), { dir: 'l2r', label: 'GET /', color: 'var(--blue)', dur: '0.9s', top: '40%' });
        if ($('hs-status')) $('hs-status').textContent = 'Request → 服务器';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('⑥ 服务器写回 200 响应，一次请求-响应闭环完成。', 'info');
        codeHL([42]);
        if ($('hs-pipe')) flyBall($('hs-pipe'), { dir: 'r2l', label: '200 OK', color: 'var(--green)', dur: '0.9s', top: '70%' });
        if ($('hs-client')) $('hs-client').classList.add('node-flash');
        if ($('hs-status')) $('hs-status').textContent = '← 200 OK 响应返回浏览器';
    }, spd(5700));

    State.setTimeout(() => {
        explain('✓ net/http 只需 Server + Handler + ListenAndServe，就是整个前端 web 应用的入口。', 'success');
        if ($('hs-status')) $('hs-status').textContent = '✓ 服务器演示完成';
        State.setRunning(mod, false);
    }, spd(6700));
};

// ==================== M2-03 路由与 render 渲染函数 ====================
Simulators.routing = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 路由与 render 渲染函数 =====', 'info');
    explain('chi 路由把路径分发到 handler，handler 再调用统一的 renderTemplate 渲染页面。', 'info');
    setMetrics('0', '-', '-');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🧭 路由分发 → handler → render 渲染</div>
            <div style="display:flex;align-items:stretch;justify-content:space-between;gap:6px">
                <div id="rt-req" style="flex:1;text-align:center;border:1px solid var(--blue);border-radius:8px;padding:10px 6px;font-size:11px;font-family:var(--mono);color:var(--blue);background:rgba(0,229,255,.1)">GET<br>/virtual-terminal</div>
                <div id="rt-p1" class="viz-stage" style="width:48px;position:relative"></div>
                <div id="rt-mux" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px 6px;font-size:11px;color:var(--text-dim)">chi<br>Router</div>
                <div id="rt-p2" class="viz-stage" style="width:48px;position:relative"></div>
                <div id="rt-handler" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px 6px;font-size:11px;color:var(--text-dim)">Virtual<br>Terminal</div>
                <div id="rt-p3" class="viz-stage" style="width:48px;position:relative"></div>
                <div id="rt-render" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px 6px;font-size:11px;color:var(--text-dim)">render<br>Template</div>
            </div>
            <div id="rt-out" style="margin-top:12px;text-align:center;border:1px dashed var(--border);border-radius:8px;padding:10px;font-size:12px;color:var(--text-muted)">📄 HTML 响应（待生成）</div>
            <div id="rt-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备注册路由...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① routes() 用 chi.NewRouter 建路由，注册 GET /virtual-terminal → app.VirtualTerminal。', 'info');
        codeHL([12, 13, 15, 16]);
        if ($('rt-status')) $('rt-status').textContent = 'mux.Get("/virtual-terminal", app.VirtualTerminal)';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 请求进入，chi 按路径匹配到对应路由条目。', 'info');
        codeHL([15]);
        if ($('rt-p1')) flyBall($('rt-p1'), { dir: 'l2r', label: '→', color: 'var(--blue)', dur: '0.7s', top: '50%' });
        if ($('rt-mux')) { $('rt-mux').style.borderColor = 'var(--blue)'; $('rt-mux').style.color = 'var(--blue)'; $('rt-mux').classList.add('node-flash'); }
        if ($('rt-status')) $('rt-status').textContent = '路径匹配命中 /virtual-terminal';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 分发到 VirtualTerminal handler，它持有 app（可访问 config、logger）。', 'info');
        codeHL([20, 21, 22, 23, 24]);
        if ($('rt-p2')) flyBall($('rt-p2'), { dir: 'l2r', label: 'w,r', color: 'var(--green)', dur: '0.7s', top: '50%' });
        if ($('rt-handler')) { $('rt-handler').style.borderColor = 'var(--green)'; $('rt-handler').style.color = 'var(--green)'; $('rt-handler').classList.add('node-flash'); }
        if ($('rt-status')) $('rt-status').textContent = 'handler 收到 ResponseWriter + Request';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ handler 调用统一的 renderTemplate("terminal")，渲染逻辑被抽成一个函数复用。', 'info');
        codeHL([22, 27, 28, 29]);
        if ($('rt-p3')) flyBall($('rt-p3'), { dir: 'l2r', label: 'terminal', color: 'var(--purple)', dur: '0.7s', top: '50%' });
        if ($('rt-render')) { $('rt-render').style.borderColor = 'var(--purple)'; $('rt-render').style.color = 'var(--purple)'; $('rt-render').classList.add('node-flash'); }
        if ($('rt-status')) $('rt-status').textContent = 'renderTemplate 拼出 templates/terminal.page.gohtml';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ render 先查模板缓存（生产复用 / 开发重解析），再 t.Execute 写出 HTML。', 'info');
        codeHL([34, 37, 38, 48, 49, 50]);
        if ($('rt-out')) { $('rt-out').style.borderColor = 'var(--green)'; $('rt-out').style.color = 'var(--green)'; $('rt-out').style.borderStyle = 'solid'; $('rt-out').textContent = '📄 HTML 响应已写入 ResponseWriter'; $('rt-out').classList.add('node-flash'); }
        if ($('rt-status')) $('rt-status').textContent = 't.Execute(w, td) → 页面返回浏览器';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('✓ 路由负责「分发」，render 负责「渲染」，职责分离让前端页面易扩展。', 'success');
        if ($('rt-status')) $('rt-status').textContent = '✓ 路由与渲染演示完成';
        State.setRunning(mod, false);
    }, spd(5700));
};

// ==================== M2-04 Go template 模板渲染 ====================
Simulators.templates = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== Go template 模板渲染 =====', 'info');
    explain('html/template 用 go:embed 打包模板，按 base+partials+page 解析、缓存并执行。', 'info');
    setMetrics('0', '-', '-');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🧩 模板解析与数据注入流水线</div>
            <div style="display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap">
                <div id="tp-base" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-size:11px;font-family:var(--mono);color:var(--text-dim)">base.layout<br>.gohtml</div>
                <span style="color:var(--text-muted);font-size:16px">＋</span>
                <div id="tp-page" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-size:11px;font-family:var(--mono);color:var(--text-dim)">terminal.page<br>.gohtml</div>
                <span style="color:var(--text-muted);font-size:16px">＝</span>
                <div id="tp-tmpl" style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-size:11px;font-family:var(--mono);color:var(--text-dim)">*template<br>.Template</div>
            </div>
            <div id="tp-pipe" class="viz-stage" style="height:34px;position:relative;margin:10px 0"></div>
            <div style="display:flex;align-items:center;justify-content:space-around;gap:8px">
                <div id="tp-data" style="text-align:center;border:1px solid var(--purple);border-radius:8px;padding:8px 12px;font-size:11px;color:var(--purple);background:rgba(168,85,247,.12)">templateData<br>{ API, CSSVersion }</div>
                <div id="tp-html" style="text-align:center;border:1px dashed var(--border);border-radius:8px;padding:8px 12px;font-size:11px;color:var(--text-muted)">📄 渲染后的 HTML</div>
            </div>
            <div id="tp-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备解析模板...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① go:embed 把整个 templates 目录编译进二进制，部署时只需单个可执行文件。', 'info');
        codeHL([11, 12]);
        if ($('tp-status')) $('tp-status').textContent = '//go:embed templates → embed.FS';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② parseTemplate 先把 partials 名补成 templates/xxx.partial.gohtml（本页暂无 partials）。', 'info');
        codeHL([15, 23, 24, 25]);
        if ($('tp-status')) $('tp-status').textContent = '准备 FuncMap 与 partial 文件名';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 按顺序 ParseFS：base.layout 在前、page 在后，合成一个 *template.Template。', 'info');
        codeHL([30, 31, 32, 36]);
        if ($('tp-pipe')) flyBall($('tp-pipe'), { dir: 'l2r', label: 'ParseFS', color: 'var(--blue)', dur: '0.8s', top: '50%' });
        if ($('tp-base')) { $('tp-base').style.borderColor = 'var(--blue)'; $('tp-base').style.color = 'var(--blue)'; }
        if ($('tp-page')) { $('tp-page').style.borderColor = 'var(--blue)'; $('tp-page').style.color = 'var(--blue)'; }
        if ($('tp-tmpl')) { $('tp-tmpl').style.borderColor = 'var(--green)'; $('tp-tmpl').style.color = 'var(--green)'; $('tp-tmpl').classList.add('node-flash'); }
        if ($('tp-status')) $('tp-status').textContent = 'base + page → 一个可执行模板';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 解析成功存入 templateCache，下次同一模板直接复用，免去重复解析。', 'info');
        codeHL([44, 45]);
        if ($('tp-status')) $('tp-status').textContent = 'app.templateCache[key] = t（缓存命中可复用）';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ t.Execute 把 templateData 注入模板，{{define}} 区块填充数据，生成最终 HTML。', 'info');
        codeHL([48, 49, 50, 51]);
        if ($('tp-pipe')) flyBall($('tp-pipe'), { dir: 'l2r', label: '数据', color: 'var(--purple)', dur: '0.9s', top: '50%' });
        if ($('tp-data')) $('tp-data').classList.add('node-flash');
        if ($('tp-html')) { $('tp-html').style.borderColor = 'var(--green)'; $('tp-html').style.color = 'var(--green)'; $('tp-html').style.borderStyle = 'solid'; $('tp-html').textContent = '📄 HTML 已生成'; $('tp-html').classList.add('node-flash'); }
        if ($('tp-status')) $('tp-status').textContent = 'templateData → 模板 → 动态 HTML 页面';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('✓ embed 打包 + 缓存复用 + 数据注入，是 Go 渲染动态页面的标准套路。', 'success');
        if ($('tp-status')) $('tp-status').textContent = '✓ 模板渲染演示完成';
        State.setRunning(mod, false);
    }, spd(5700));
};

// ==================== M2-05 表单处理 ====================
Simulators.forms = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 表单处理 =====', 'info');
    explain('支付表单收集金额/姓名/邮箱，卡号交给 stripe.js 直传 Stripe，永不经过自己服务器。', 'info');
    setMetrics('0', '-', '-');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🧾 虚拟终端收款表单（charge_form）</div>
            <div style="display:flex;gap:12px;align-items:flex-start">
                <div style="flex:1;border:1px solid var(--border);border-radius:8px;padding:10px;background:rgba(0,0,0,.2)">
                    <div id="fm-f0" style="margin-bottom:7px;opacity:.4;transition:all .3s"><div style="font-size:10px;color:var(--text-muted)">Amount</div><div style="border:1px solid var(--border);border-radius:5px;padding:6px;font-size:11px;font-family:var(--mono);color:var(--text-dim)">&nbsp;</div></div>
                    <div id="fm-f1" style="margin-bottom:7px;opacity:.4;transition:all .3s"><div style="font-size:10px;color:var(--text-muted)">Cardholder Name</div><div style="border:1px solid var(--border);border-radius:5px;padding:6px;font-size:11px;font-family:var(--mono);color:var(--text-dim)">&nbsp;</div></div>
                    <div id="fm-f2" style="margin-bottom:7px;opacity:.4;transition:all .3s"><div style="font-size:10px;color:var(--text-muted)">Cardholder Email</div><div style="border:1px solid var(--border);border-radius:5px;padding:6px;font-size:11px;font-family:var(--mono);color:var(--text-dim)">&nbsp;</div></div>
                    <div id="fm-f3" style="margin-bottom:7px;opacity:.4;transition:all .3s"><div style="font-size:10px;color:var(--text-muted)">Credit Card（Stripe 注入）</div><div id="fm-card" style="border:1px solid var(--border);border-radius:5px;padding:6px;font-size:11px;font-family:var(--mono);color:var(--text-dim)">#card-element</div></div>
                    <div id="fm-btn" style="text-align:center;border-radius:5px;padding:7px;font-size:11px;background:rgba(0,0,0,.3);color:var(--text-muted);opacity:.4;transition:all .3s">Charge Card</div>
                </div>
                <div style="flex:.7;text-align:center">
                    <div id="fm-stripe" style="border:1px dashed var(--border);border-radius:8px;padding:10px;font-size:11px;color:var(--text-muted)">🔒 Stripe<br>js.stripe.com</div>
                    <div id="fm-pipe" class="viz-stage" style="height:36px;position:relative;margin-top:8px"></div>
                    <div id="fm-srv" style="border:1px solid var(--border);border-radius:8px;padding:8px;font-size:11px;color:var(--text-muted);margin-top:6px">🖥️ 自己服务器<br>/payment-succeeded</div>
                </div>
            </div>
            <div id="fm-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备构建表单...</div>
        </div>
    `);

    const fillField = (i, val, lines, color) => {
        if ($('fm-f' + i)) { $('fm-f' + i).style.opacity = '1'; const box = $('fm-f' + i).querySelector('div:last-child'); if (box) { box.textContent = val; box.style.color = color; box.style.borderColor = color; } }
        codeHL(lines);
    };

    State.setTimeout(() => {
        explain('① <form method="post" action="/payment-succeeded">：novalidate + autocomplete=off 防浏览器干扰。', 'info');
        codeHL([1, 6, 7, 8, 9]);
        if ($('fm-status')) $('fm-status').textContent = '声明 charge_form，提交到 /payment-succeeded';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 文本输入：Amount，required，autocomplete 用唯一名 amount-new 抑制联想。', 'info');
        fillField(0, '100.00', [12, 13, 14, 15], 'var(--green)');
        if ($('fm-status')) $('fm-status').textContent = '填入收款金额';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 持卡人姓名与邮箱：复用相同 bootstrap 结构，各带唯一 autocomplete 名。', 'info');
        fillField(1, 'Jane Doe', [19, 20, 21, 22], 'var(--green)');
        fillField(2, 'jane@x.com', [26, 27, 28, 29], 'var(--green)');
        if ($('fm-status')) $('fm-status').textContent = '填入姓名与邮箱';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 卡号不放普通 input：留一个空 #card-element 占位，由 stripe.js 注入安全输入框。', 'info');
        codeHL([32, 33, 34, 35, 47]);
        if ($('fm-f3')) $('fm-f3').style.opacity = '1';
        if ($('fm-stripe')) { $('fm-stripe').style.borderColor = 'var(--purple)'; $('fm-stripe').style.color = 'var(--purple)'; $('fm-stripe').style.borderStyle = 'solid'; $('fm-stripe').classList.add('node-flash'); }
        if ($('fm-pipe')) flyBall($('fm-pipe'), { dir: 'r2l', label: '注入', color: 'var(--purple)', dur: '0.9s', top: '50%' });
        if ($('fm-card')) { $('fm-card').textContent = '•••• •••• •••• 4242'; $('fm-card').style.color = 'var(--purple)'; $('fm-card').style.borderColor = 'var(--purple)'; }
        if ($('fm-status')) $('fm-status').textContent = '卡号由 Stripe 直管，永不进入自己服务器';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 用链接伪装的 Charge Card 按钮 onclick=val()，先做校验再触发扣款。', 'info');
        codeHL([40, 41, 42, 43]);
        if ($('fm-btn')) { $('fm-btn').style.opacity = '1'; $('fm-btn').style.background = 'var(--blue)'; $('fm-btn').style.color = '#000'; $('fm-btn').classList.add('node-flash'); }
        if ($('fm-status')) $('fm-status').textContent = '点击 → val() 校验 → 发起扣款';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('✓ 敏感卡号走 Stripe、普通字段走自己表单：这是 PCI 合规收款表单的标准结构。', 'success');
        if ($('fm-status')) $('fm-status').textContent = '✓ 表单处理演示完成';
        State.setRunning(mod, false);
    }, spd(5700));
};

// ==================== M2-06 Makefile 构建 ====================
Simulators.makefile = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== Makefile 构建 =====', 'info');
    explain('make start 一条命令：依次编译并后台启动前端(4000)与后端 API(4001)。', 'info');
    setMetrics('0', '-', '2 个二进制');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">⚙️ make start 构建-启动流水线</div>
            <div id="mk-cmd" style="text-align:center;background:rgba(0,229,255,.12);border:1px solid var(--blue);border-radius:8px;padding:8px;font-family:var(--mono);font-size:13px;color:var(--blue);margin-bottom:10px">$ make start</div>
            <div style="display:flex;gap:10px">
                <div style="flex:1">
                    <div style="text-align:center;font-size:11px;color:var(--text-muted);margin-bottom:4px">前端 cmd/web</div>
                    <div id="mk-front" style="border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;font-size:11px;font-family:var(--mono);color:var(--text-dim)">dist/gostripe<br>:4000<br><span id="mk-front-st">○ 待编译</span></div>
                </div>
                <div style="flex:1">
                    <div style="text-align:center;font-size:11px;color:var(--text-muted);margin-bottom:4px">后端 cmd/api</div>
                    <div id="mk-back" style="border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;font-size:11px;font-family:var(--mono);color:var(--text-dim)">dist/gostripe_api<br>:4001<br><span id="mk-back-st">○ 待编译</span></div>
                </div>
            </div>
            <div id="mk-pipe" class="viz-stage" style="height:32px;position:relative;margin-top:10px"></div>
            <div id="mk-log" style="display:flex;flex-direction:column;gap:5px;max-width:400px;margin:8px auto 0"></div>
            <div id="mk-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备执行 make...</div>
        </div>
    `);

    const addLog = (text, color) => {
        if (!$('mk-log')) return;
        const row = document.createElement('div');
        row.className = 'data-in';
        row.style.cssText = `background:rgba(0,0,0,.25);border-left:3px solid ${color};border-radius:0 6px 6px 0;padding:5px 9px;font-size:11px;font-family:var(--mono);color:var(--text-dim)`;
        row.textContent = text;
        $('mk-log').appendChild(row);
    };

    State.setTimeout(() => {
        explain('① make start 目标依赖 start_front 与 start_back，串起整条启动链。', 'info');
        codeHL([22]);
        addLog('make start → start_front start_back', 'var(--blue)');
        if ($('mk-status')) $('mk-status').textContent = '解析 start 目标的依赖';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② start_front 先依赖 build_front：go build ./cmd/web → dist/gostripe。', 'info');
        codeHL([25, 12, 13, 14]);
        if ($('mk-pipe')) flyBall($('mk-pipe'), { dir: 'l2r', label: 'build', color: 'var(--yellow)', dur: '0.7s', top: '50%' });
        if ($('mk-front-st')) { $('mk-front-st').textContent = '⚙ 编译中'; $('mk-front-st').style.color = 'var(--yellow)'; }
        addLog('go build -o dist/gostripe ./cmd/web', 'var(--yellow)');
        if ($('mk-status')) $('mk-status').textContent = '编译前端二进制';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 注入 STRIPE_KEY/SECRET 环境变量，后台启动前端，监听 :4000。', 'info');
        codeHL([26, 27, 28]);
        if ($('mk-front')) { $('mk-front').style.borderColor = 'var(--green)'; }
        if ($('mk-front-st')) { $('mk-front-st').textContent = '✓ 运行 :4000'; $('mk-front-st').style.color = 'var(--green)'; }
        if ($('mk-front')) $('mk-front').classList.add('node-flash');
        addLog('env STRIPE_KEY=… ./dist/gostripe -port=4000 &', 'var(--green)');
        if ($('mk-status')) $('mk-status').textContent = '前端已在后台运行';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ start_back 依赖 build_back：go build ./cmd/api → dist/gostripe_api。', 'info');
        codeHL([31, 17, 18, 19]);
        if ($('mk-pipe')) flyBall($('mk-pipe'), { dir: 'l2r', label: 'build', color: 'var(--yellow)', dur: '0.7s', top: '50%' });
        if ($('mk-back-st')) { $('mk-back-st').textContent = '⚙ 编译中'; $('mk-back-st').style.color = 'var(--yellow)'; }
        addLog('go build -o dist/gostripe_api ./cmd/api', 'var(--yellow)');
        if ($('mk-status')) $('mk-status').textContent = '编译后端二进制';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 同样注入密钥后台启动后端 API，监听 :4001，前后端齐活。', 'info');
        codeHL([32, 33, 34]);
        if ($('mk-back')) { $('mk-back').style.borderColor = 'var(--green)'; }
        if ($('mk-back-st')) { $('mk-back-st').textContent = '✓ 运行 :4001'; $('mk-back-st').style.color = 'var(--green)'; }
        if ($('mk-back')) $('mk-back').classList.add('node-flash');
        addLog('env STRIPE_KEY=… ./dist/gostripe_api -port=4001 &', 'var(--green)');
        if ($('mk-status')) $('mk-status').textContent = '后端 API 已在后台运行';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('⑥ 另有 make stop / make clean：停进程、清产物，反复编译运行不再手敲长命令。', 'info');
        codeHL([37, 38, 39, 40, 43, 44, 45, 46]);
        if ($('mk-status')) $('mk-status').textContent = 'make stop 停进程 · make clean 清 dist';
    }, spd(5700));

    State.setTimeout(() => {
        explain('✓ Makefile 把同一份代码产出两个二进制并一键启动，是工程化的便利封装（可选但好用）。', 'success');
        if ($('mk-status')) $('mk-status').textContent = '✓ 构建流水线演示完成';
        State.setRunning(mod, false);
    }, spd(6500));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
