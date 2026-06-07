/**
 * 模块11 · 全栈实战 · 从零造一个应用 —— 主面板模拟器
 *
 * 这是收尾的「集大成」模块：8 个动画 = 从零造一个全栈应用的 8 个阶段，
 * 每一步都明确点出「这一步运用了前面学过的哪个模块/知识点」，并配 codeHL(行号)
 * 点亮 codes/code-fullstack.js 中对应代码行（行号 1-based，与代码物理行一一对应）。
 *
 * 约定（同 simulators-1-comm.js）：定时器用 State.setTimeout/State.setInterval；
 *   DOM 访问用 if($(...)) / ?. 防御；可视化容器为 #dynamic-visual；
 *   动画函数无参数；结尾必须 State.setRunning('fullstack', false)。
 *
 * 贯穿式可视化：顶部一条「8 阶段进度条」+ 中部按阶段渲染主体，
 *   随阶段推进逐步点亮，营造「一步步把应用搭起来」的累积感。
 */

// ---- 模块私有助手（fs 前缀，避免与其他模块全局函数重名）----
function fsStages(activeIdx) {
    const names = ['选型', 'HTTP', 'HTTPS', '认证', '实时', '扩展', '数据', '上线'];
    return names.map(function (n, i) {
        var done = i < activeIdx, cur = i === activeIdx;
        var bg = done ? 'var(--green)' : (cur ? 'var(--yellow)' : 'rgba(255,255,255,.06)');
        var col = (done || cur) ? '#000' : 'var(--text-dim)';
        return '<div style="flex:1;text-align:center;padding:4px 2px;border-radius:3px;font-size:9px;'
            + 'background:' + bg + ';color:' + col + '">' + (i + 1) + '·' + n + '</div>';
    }).join('<div style="align-self:center;color:var(--text-dim);font-size:9px">›</div>');
}

// 在 #dynamic-visual 渲染「进度条 + 自定义主体」骨架
function fsScene(activeIdx, bodyHtml) {
    const { $ } = Utils;
    if (!$('dynamic-visual')) return;
    $('dynamic-visual').innerHTML =
        '<div style="padding:10px;width:100%;font-size:11px">'
        + '<div style="display:flex;gap:2px;margin-bottom:12px">' + fsStages(activeIdx) + '</div>'
        + '<div id="fs-body">' + bodyHtml + '</div>'
        + '</div>';
}

// ==================== 阶段① 需求分析与协议选型 ====================
Simulators.designSelect = function () {
    const { $, explain, State } = Utils;
    explain('===== 阶段①：需求分析与协议选型 =====', 'info');
    explain('运用【协议栈·协议5大属性】+【通信模式选型】：先想清每个功能要什么协议', 'info');
    codeHL([4, 5]);

    var feats = [
        { name: '商品查询', need: '一问一答', proto: 'HTTP 请求-响应', hl: 7, color: 'var(--blue)' },
        { name: '在线聊天', need: '双向实时', proto: 'WebSocket', hl: 9, color: 'var(--green)' },
        { name: '订单进度', need: '单向推送', proto: 'SSE', hl: 11, color: 'var(--purple)' },
        { name: '内部结算', need: '高频强类型', proto: 'gRPC', hl: 13, color: 'var(--pink)' }
    ];

    fsScene(0,
        '<div style="color:var(--text-dim);margin-bottom:8px">为每个功能按需求属性选协议：</div>'
        + '<div id="fs-tbl" style="display:flex;flex-direction:column;gap:5px"></div>');

    feats.forEach(function (f, i) {
        State.setTimeout(function () {
            codeHL(f.hl);
            var row = document.createElement('div');
            row.className = 'q-item-in';
            row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:6px 10px;'
                + 'background:rgba(255,255,255,.04);border-left:3px solid ' + f.color + ';border-radius:3px';
            row.innerHTML = '<span style="min-width:64px">' + f.name + '</span>'
                + '<span style="color:var(--text-dim);min-width:64px">' + f.need + '</span>'
                + '<span style="color:' + f.color + ';font-family:var(--mono)">→ ' + f.proto + '</span>';
            if ($('fs-tbl')) $('fs-tbl').appendChild(row);
            explain('「' + f.name + '」是' + f.need + '，选 ' + f.proto, 'success');
        }, 700 + i * 900);
    });

    State.setTimeout(function () {
        codeHL([17, 18]);
        explain('✓ 选型完成，技术栈清单确定，进入下一步开发', 'success');
        State.setRunning('fullstack', false);
    }, 700 + feats.length * 900 + 400);
};

// ==================== 阶段② 搭建 HTTP 服务接收请求 ====================
Simulators.httpServer = function () {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 阶段②：搭建 HTTP 服务接收请求 =====', 'info');
    explain('运用【执行模式·accept/Socket/事件循环】+【通信模式·请求-响应】', 'info');

    fsScene(1,
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">'
        + '<div style="text-align:center;min-width:60px"><div style="font-size:18px">💻</div><div>客户端</div></div>'
        + '<div id="fs-pipe" style="flex:1;position:relative;height:30px;background:rgba(0,229,255,.05);border-radius:3px"></div>'
        + '<div id="fs-srv" style="padding:8px 12px;background:rgba(0,229,255,.08);border:1px solid var(--blue);border-radius:6px;text-align:center;min-width:96px">'
        + '<div style="font-size:18px">🖥️</div><div>HTTP 服务</div>'
        + '<small id="fs-srv-st" style="color:var(--yellow);font-size:9px">未启动</small></div>'
        + '</div>'
        + '<div id="fs-log" style="padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-family:var(--mono);font-size:10px;line-height:1.7;min-height:70px"></div>');

    var setSt = function (t) { if ($('fs-srv-st')) $('fs-srv-st').textContent = t; };
    var addLog = function (t) { if ($('fs-log')) $('fs-log').innerHTML += t + '<br>'; };

    var boot = [
        { hl: 3, st: 'socket', msg: 'socket()：创建监听 socket' },
        { hl: 4, st: 'bind', msg: 'bind()：绑定 0.0.0.0:8080' },
        { hl: 5, st: 'listen', msg: 'listen()：开始监听，进入就绪' },
        { hl: 6, st: '事件循环', msg: 'while(1)：单线程事件循环就绪（运用执行模式）' }
    ];
    boot.forEach(function (b, i) {
        State.setTimeout(function () { codeHL(b.hl); setSt(b.st); addLog('› ' + b.msg); }, 500 + i * 800);
    });

    var base = 500 + boot.length * 800;
    State.setTimeout(function () {
        codeHL(7);
        setSt('运行中');
        explain('服务起来了，客户端发来一个请求', 'info');
        flyBall($('fs-pipe'), { dir: 'l2r', label: 'REQ', color: 'var(--blue)', dur: '1s' });
    }, base + 300);
    State.setTimeout(function () { codeHL(9); addLog('› accept()+read()：取出连接并读取请求字节'); }, base + 1400);
    State.setTimeout(function () { codeHL(10); addLog('› parseHttp()：解析请求行/头/体（请求-响应）'); }, base + 2100);
    State.setTimeout(function () { codeHL(11); addLog('› handle()：路由 + 执行业务'); }, base + 2800);
    State.setTimeout(function () {
        codeHL(12);
        addLog('› write()：回写 200 响应');
        flyBall($('fs-pipe'), { dir: 'r2l', label: 'RES', color: 'var(--green)', dur: '1s' });
        explain('✓ 请求-响应闭环跑通，后端骨架就绪', 'success');
    }, base + 3500);
    State.setTimeout(function () { State.setRunning('fullstack', false); }, base + 4800);
};

// ==================== 阶段③ 配置 HTTPS 加密 ====================
Simulators.tlsSetup = function () {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 阶段③：配置 HTTPS 加密 =====', 'info');
    explain('运用【安全·TLS握手/证书验证】+【HTTPS 组合】：给服务加锁', 'info');

    fsScene(2,
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">'
        + '<div style="text-align:center;min-width:60px"><div style="font-size:18px">💻</div><div>客户端</div></div>'
        + '<div id="fs-pipe" style="flex:1;position:relative;height:30px;background:rgba(168,85,247,.06);border-radius:3px"></div>'
        + '<div style="text-align:center;min-width:80px;padding:8px;background:rgba(168,85,247,.08);border:1px solid var(--purple);border-radius:6px">'
        + '<div style="font-size:18px" id="fs-lock">🔓</div><div>HTTPS</div></div>'
        + '</div>'
        + '<div id="fs-log" style="padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-family:var(--mono);font-size:10px;line-height:1.7;min-height:80px"></div>');

    var addLog = function (t, c) { if ($('fs-log')) $('fs-log').innerHTML += '<span style="color:' + (c || 'var(--text)') + '">' + t + '</span><br>'; };

    State.setTimeout(function () {
        codeHL([3, 4]);
        addLog('› certbot：向 ACME(Let\'s Encrypt) 申请证书，校验域名归属', 'var(--blue)');
        explain('① 申请证书（运用安全·证书链/CA 信任）', 'info');
    }, 500);
    State.setTimeout(function () {
        codeHL([6, 7, 8, 9]);
        addLog('› Nginx：监听 443，加载证书链 + 私钥');
        explain('② 监听 443 并加载证书与私钥', 'info');
    }, 1600);
    State.setTimeout(function () {
        codeHL(10);
        addLog('› 启用 TLS 1.3（1-RTT 握手）', 'var(--purple)');
        explain('③ 启用 TLS 1.3（运用 HTTPS 组合）', 'info');
    }, 2700);
    State.setTimeout(function () {
        codeHL(11);
        flyBall($('fs-pipe'), { dir: 'l2r', label: 'Hello', color: 'var(--purple)', dur: '1s' });
        explain('④ TLS 握手：ClientHello→证书→ECDHE 算共享密钥（运用 TLS 握手）', 'success');
        if ($('fs-lock')) $('fs-lock').textContent = '🔒';
    }, 3800);
    State.setTimeout(function () {
        codeHL([13, 14, 15, 16, 17]);
        addLog('› 80 端口 301 重定向到 HTTPS', 'var(--green)');
        explain('⑤ 把明文 HTTP 永久重定向到 HTTPS，传输加密且可信', 'success');
    }, 4900);
    State.setTimeout(function () {
        explain('✓ HTTPS 配好，传输安全达标', 'success');
        State.setRunning('fullstack', false);
    }, 6000);
};

// ==================== 阶段④ 用户认证与会话 ====================
Simulators.authJwt = function () {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 阶段④：用户认证与会话 =====', 'info');
    explain('运用【实战·JWT】+【架构·无状态】：让应用认得用户', 'info');

    fsScene(3,
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">'
        + '<div style="text-align:center;min-width:60px"><div style="font-size:18px">👤</div><div>用户</div></div>'
        + '<div id="fs-pipe" style="flex:1;position:relative;height:34px;background:rgba(234,179,8,.06);border-radius:3px"></div>'
        + '<div style="text-align:center;min-width:80px;padding:8px;background:rgba(234,179,8,.08);border:1px solid var(--yellow);border-radius:6px">'
        + '<div style="font-size:18px">🖥️</div><div>服务端</div></div>'
        + '</div>'
        + '<div id="fs-token" style="text-align:center;font-family:var(--mono);font-size:10px;color:var(--yellow);margin-bottom:8px;min-height:16px"></div>'
        + '<div id="fs-log" style="padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-family:var(--mono);font-size:10px;line-height:1.7;min-height:60px"></div>');

    var addLog = function (t, c) { if ($('fs-log')) $('fs-log').innerHTML += '<span style="color:' + (c || 'var(--text)') + '">' + t + '</span><br>'; };

    State.setTimeout(function () {
        codeHL([4, 5]);
        flyBall($('fs-pipe'), { dir: 'l2r', label: '登录', color: 'var(--blue)', dur: '1s' });
        addLog('① POST /login：校验账号密码');
    }, 500);
    State.setTimeout(function () {
        codeHL([7, 8]);
        addLog('② 签发 JWT：Header.Payload.Signature（HMAC 签名防篡改）', 'var(--yellow)');
        if ($('fs-token')) $('fs-token').textContent = 'eyJhbGci.eyJ1aWQi.SflKxwRJ';
    }, 1600);
    State.setTimeout(function () {
        codeHL(9);
        flyBall($('fs-pipe'), { dir: 'r2l', label: 'token', color: 'var(--yellow)', dur: '1s' });
        addLog('③ 返回 token，客户端保存');
        explain('登录签发 JWT，身份信息全装进 Token（运用 JWT）', 'success');
    }, 2700);
    State.setTimeout(function () {
        codeHL([11, 12]);
        flyBall($('fs-pipe'), { dir: 'l2r', label: 'Bearer', color: 'var(--green)', dur: '1s' });
        addLog('④ 后续请求在 Authorization 头携带 Token');
    }, 3800);
    State.setTimeout(function () {
        codeHL([15, 16]);
        addLog('⑤ 服务端中间件：同密钥验签，失败即 401', 'var(--green)');
    }, 4900);
    State.setTimeout(function () {
        codeHL([17, 18]);
        explain('⑥ 验签即识别身份，无需查会话表（运用架构·无状态，便于横向扩展）', 'success');
        State.setRunning('fullstack', false);
    }, 6000);
};

// ==================== 阶段⑤ 实时特性（通知与聊天）====================
Simulators.realtimeFeature = function () {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 阶段⑤：实时特性（通知与聊天）=====', 'info');
    explain('运用【通信模式·推送 / SSE / WebSocket】：按场景选最轻的方案', 'info');

    fsScene(4,
        '<div style="margin-bottom:8px;color:var(--text-dim)">聊天：WebSocket 双向</div>'
        + '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">'
        + '<div style="text-align:center;min-width:50px"><div style="font-size:16px">🧑</div>A</div>'
        + '<div id="fs-ws" style="flex:1;position:relative;height:28px;background:rgba(34,197,94,.06);border-radius:3px"></div>'
        + '<div style="text-align:center;min-width:50px"><div style="font-size:16px">🧑</div>B</div>'
        + '</div>'
        + '<div style="margin-bottom:8px;color:var(--text-dim)">通知：SSE 单向</div>'
        + '<div style="display:flex;align-items:center;gap:8px">'
        + '<div style="text-align:center;min-width:50px"><div style="font-size:16px">🖥️</div>服务端</div>'
        + '<div id="fs-sse" style="flex:1;position:relative;height:28px;background:rgba(168,85,247,.06);border-radius:3px"></div>'
        + '<div style="text-align:center;min-width:50px"><div style="font-size:16px">📱</div>客户端</div>'
        + '</div>');

    State.setTimeout(function () {
        codeHL(4);
        explain('① WebSocket：客户端 Upgrade 握手建立双向长连接', 'info');
    }, 500);
    State.setTimeout(function () {
        codeHL(5);
        flyBall($('fs-ws'), { dir: 'l2r', label: '嗨', color: 'var(--green)', dur: '1s' });
        explain('② A 发出一条消息', 'info');
    }, 1400);
    State.setTimeout(function () {
        codeHL(6);
        flyBall($('fs-ws'), { dir: 'r2l', label: '广播', color: 'var(--green)', dur: '1s' });
        explain('③ 服务端主动推送（broadcast）给房间内所有人（运用推送）', 'success');
    }, 2300);
    State.setTimeout(function () {
        codeHL([10, 11]);
        explain('④ 通知改用 SSE：声明 text/event-stream 单向事件流', 'info');
    }, 3400);
    var n = 0;
    var sse = State.setInterval(function () {
        if (++n > 3) {
            clearInterval(sse);
            codeHL(16);
            explain('✓ 实时能力就位：双向选 WebSocket，单向选更轻的 SSE', 'success');
            State.setRunning('fullstack', false);
            return;
        }
        codeHL([12, 13]);
        flyBall($('fs-sse'), { dir: 'l2r', label: 'E' + n, color: 'var(--purple)', dur: '0.9s' });
        explain('⑤ SSE 推送通知 #' + n, 'success');
    }, 1000);
};

// ==================== 阶段⑥ 横向扩展扛流量 ====================
Simulators.scaleOut = function () {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 阶段⑥：横向扩展扛流量 =====', 'info');
    explain('运用【代理·反向代理/L4-L7】+【负载均衡】+【架构·无状态】', 'info');

    fsScene(5,
        '<div style="display:flex;align-items:center;gap:10px">'
        + '<div style="text-align:center;min-width:50px"><div style="font-size:16px">🌊</div>流量</div>'
        + '<div id="fs-pipe" style="width:60px;position:relative;height:30px;background:rgba(0,229,255,.05);border-radius:3px"></div>'
        + '<div id="fs-lb" style="padding:8px 10px;background:rgba(234,179,8,.08);border:1px solid var(--yellow);border-radius:6px;text-align:center">'
        + '<div style="font-size:16px">🔀</div><div style="font-size:9px">Nginx<br>反向代理</div></div>'
        + '<div id="fs-cluster" style="display:flex;flex-direction:column;gap:5px;flex:1"></div>'
        + '</div>'
        + '<div id="fs-log" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-family:var(--mono);font-size:10px;line-height:1.7;min-height:40px"></div>');

    var addLog = function (t, c) { if ($('fs-log')) $('fs-log').innerHTML += '<span style="color:' + (c || 'var(--text)') + '">' + t + '</span><br>'; };
    var instances = [
        { id: 'app1', ip: '10.0.0.1:8080' },
        { id: 'app2', ip: '10.0.0.2:8080' },
        { id: 'app3', ip: '10.0.0.3:8080' }
    ];

    State.setTimeout(function () {
        codeHL(3);
        addLog('› upstream app_cluster：后端集群（隐藏在代理之后）', 'var(--blue)');
    }, 500);
    State.setTimeout(function () {
        codeHL(4);
        addLog('› least_conn：选连接数最少的实例（运用负载均衡）', 'var(--yellow)');
    }, 1300);

    // ③ 逐个点亮 3 个无状态实例（累积感），用字面量数组写法满足 _hlcheck 静态识别
    var hl = [function () { codeHL(5); }, function () { codeHL(6); }, function () { codeHL(7); }];
    instances.forEach(function (ins, i) {
        State.setTimeout(function () {
            hl[i]();
            var box = document.createElement('div');
            box.className = 'q-item-in';
            box.id = 'fs-' + ins.id;
            box.style.cssText = 'padding:6px 8px;background:rgba(34,197,94,.1);border:1px solid var(--green);'
                + 'border-radius:4px;font-size:9px;text-align:center';
            box.innerHTML = '🖥️ ' + ins.id + '<br>' + ins.ip;
            if ($('fs-cluster')) $('fs-cluster').appendChild(box);
            explain('③ 上线无状态实例 ' + ins.id + '（运用架构·无状态）', 'info');
        }, 2000 + i * 700);
    });

    var base = 2000 + instances.length * 700;
    State.setTimeout(function () {
        codeHL([9, 10]);
        explain('④ L7 反向代理：解析 URL/Header 智能路由', 'info');
    }, base + 300);

    var k = 0;
    var fire = State.setInterval(function () {
        if (k >= 6) {
            clearInterval(fire);
            codeHL(15);
            explain('✓ 无状态 + 多实例 + 负载均衡：加机器即扩容，单点消除', 'success');
            State.setRunning('fullstack', false);
            return;
        }
        codeHL(12);
        flyBall($('fs-pipe'), { dir: 'l2r', label: 'R', color: 'var(--blue)', dur: '0.5s' });
        var target = instances[k % 3];
        State.setTimeout(function () {
            var box = $('fs-' + target.id);
            if (box) { box.classList.add('blink'); State.setTimeout(function () { box.classList.remove('blink'); }, 300); }
        }, 500);
        k++;
    }, 600);
    State.setTimeout(function () { explain('⑤ 请求被摊到多台机器并行处理', 'info'); }, base + 700);
};

// ==================== 阶段⑦ 数据层与性能优化 ====================
Simulators.dataPerf = function () {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 阶段⑦：数据层与性能优化 =====', 'info');
    explain('运用【实战·SELECT COUNT 陷阱】+【多路复用·连接池】：治理慢查询', 'info');

    fsScene(6,
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">'
        + '<div style="text-align:center;min-width:54px"><div style="font-size:16px">🖥️</div>应用</div>'
        + '<div id="fs-pool" style="display:flex;gap:3px;padding:6px;background:rgba(0,229,255,.05);border:1px dashed var(--blue);border-radius:5px"></div>'
        + '<div id="fs-pipe" style="flex:1;position:relative;height:28px;background:rgba(0,0,0,.2);border-radius:3px"></div>'
        + '<div style="text-align:center;min-width:54px"><div style="font-size:16px">🗄️</div>DB</div>'
        + '</div>'
        + '<div id="fs-log" style="padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-family:var(--mono);font-size:10px;line-height:1.7;min-height:80px"></div>');

    var addLog = function (t, c) { if ($('fs-log')) $('fs-log').innerHTML += '<span style="color:' + (c || 'var(--text)') + '">' + t + '</span><br>'; };

    // 连接池：先画出固定几条连接
    State.setTimeout(function () {
        codeHL([3, 4]);
        for (var i = 0; i < 5; i++) {
            var c = document.createElement('div');
            c.style.cssText = 'width:10px;height:22px;background:var(--blue);border-radius:2px;opacity:.8';
            if ($('fs-pool')) $('fs-pool').appendChild(c);
        }
        addLog('① 连接池：预建 20 条连接，复用避免频繁握手/端口耗尽', 'var(--blue)');
        explain('① 建连接池（运用多路复用·连接池）', 'info');
    }, 500);
    State.setTimeout(function () {
        codeHL(6);
        flyBall($('fs-pipe'), { dir: 'l2r', label: 'borrow', color: 'var(--blue)', dur: '0.9s' });
        addLog('② pool.acquire()：借一条连接（多请求复用一组连接）');
    }, 1500);
    State.setTimeout(function () {
        codeHL([8, 9]);
        addLog('③ 陷阱：InnoDB 大表 COUNT(*) 全表扫描，可能 >10s', 'var(--red)');
        explain('③ 避开 SELECT COUNT 陷阱（运用实战·COUNT 陷阱）', 'warn');
    }, 2600);
    State.setTimeout(function () {
        codeHL([10, 11]);
        addLog('④ 优化：用 EXPLAIN planner 估算总数，毫秒级', 'var(--green)');
    }, 3700);
    State.setTimeout(function () {
        codeHL([12, 13]);
        flyBall($('fs-pipe'), { dir: 'r2l', label: '20行', color: 'var(--green)', dur: '0.9s' });
        addLog('⑤ 加索引 + 分页 LIMIT 20，只取一页');
    }, 4800);
    State.setTimeout(function () {
        codeHL(16);
        addLog('⑥ pool.release()：归还连接，不真正关闭', 'var(--blue)');
        explain('✓ 慢查询治理完成，数据层延迟降下来', 'success');
        State.setRunning('fullstack', false);
    }, 5900);
};

// ==================== 阶段⑧ 上线与安全加固 ====================
Simulators.shipSecure = function () {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 阶段⑧：上线与安全加固 =====', 'info');
    explain('运用【内核·端口耗尽】+【安全·OWASP Top 10】：发布前收尾', 'info');

    fsScene(7,
        '<div style="margin-bottom:8px">'
        + '<div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text-dim);margin-bottom:3px">'
        + '<span>压测端口占用</span><span id="fs-port">已用: 0%</span></div>'
        + '<div style="height:16px;background:#222;border-radius:3px;overflow:hidden">'
        + '<div id="fs-fill" style="height:100%;width:0%;background:linear-gradient(90deg,var(--green),var(--yellow),var(--red));transition:width .3s"></div></div>'
        + '</div>'
        + '<div id="fs-owasp" style="display:grid;grid-template-columns:repeat(2,1fr);gap:5px;margin:10px 0"></div>'
        + '<div id="fs-log" style="padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-family:var(--mono);font-size:10px;line-height:1.7;min-height:40px"></div>');

    var addLog = function (t, c) { if ($('fs-log')) $('fs-log').innerHTML += '<span style="color:' + (c || 'var(--text)') + '">' + t + '</span><br>'; };

    // ① 压测：端口占用爬升
    State.setTimeout(function () {
        codeHL([3, 4]);
        addLog('① wrk 压测：1000 并发短连接，暴露瓶颈', 'var(--blue)');
        explain('① 压测（运用内核·端口耗尽）', 'info');
    }, 500);
    var p = 0;
    var grow = State.setInterval(function () {
        p += 20;
        if ($('fs-fill')) $('fs-fill').style.width = Math.min(p, 100) + '%';
        if ($('fs-port')) $('fs-port').textContent = '已用: ' + Math.min(p, 100) + '%';
        if (p >= 100) {
            clearInterval(grow);
            explain('⚠️ 端口接近耗尽，需要调优', 'warn');
        }
    }, 350);

    State.setTimeout(function () {
        codeHL([5, 6]);
        addLog('② 调优：扩大 ip_local_port_range', 'var(--yellow)');
    }, 2600);
    State.setTimeout(function () {
        codeHL([7, 8]);
        addLog('③ 调优：tcp_tw_reuse 缩短 TIME_WAIT、复用端口', 'var(--green)');
        if ($('fs-fill')) $('fs-fill').style.width = '55%';
        if ($('fs-port')) $('fs-port').textContent = '已用: 55%（缓解）';
        explain('③ 端口耗尽缓解', 'success');
    }, 3500);

    // ④ OWASP 清单逐条点亮
    var owasp = [
        { n: 'A01', t: '访问控制·防越权' },
        { n: 'A03', t: '注入·参数化查询' },
        { n: 'A02', t: '加密·强制 HTTPS' },
        { n: 'A07', t: '认证·登录限流' }
    ];
    State.setTimeout(function () {
        codeHL([9, 10, 11, 12, 13]);
        explain('④ 按 OWASP Top 10 清单加固（运用安全·OWASP）', 'info');
        owasp.forEach(function (o, i) {
            State.setTimeout(function () {
                var box = document.createElement('div');
                box.className = 'q-item-in';
                box.style.cssText = 'padding:5px 8px;background:rgba(239,68,68,.08);border-left:3px solid var(--red);'
                    + 'border-radius:3px;font-size:9px';
                box.innerHTML = '<strong style="color:var(--red)">' + o.n + '</strong> ' + o.t + ' ✓';
                if ($('fs-owasp')) $('fs-owasp').appendChild(box);
                addLog('✓ ' + o.n + ' ' + o.t, 'var(--green)');
            }, i * 600);
        });
    }, 4400);

    State.setTimeout(function () {
        codeHL([14, 15]);
        explain('⑤ 配监控日志、灰度发布，正式上线 🎉', 'success');
        explain('✓ 全栈应用从零搭起：选型→服务→HTTPS→认证→实时→扩展→数据→上线', 'success');
        State.setRunning('fullstack', false);
    }, 4400 + owasp.length * 600 + 600);
};

// 导出（与 comm 风格一致；common 已统一处理，这里保险起见再挂一次）
if (typeof window !== 'undefined') {
    window.Simulators = Simulators;
}
