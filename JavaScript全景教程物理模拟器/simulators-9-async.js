/**
 * 模块九 · 异步编程（回调·Promise·async/await·AJAX）—— 主面板模拟器
 *
 * 对应章节：第 16 章（TXT/16）。每个函数接收 mod（模块ID，用于释放运行锁），
 * 在 #dynamic-visual 内渲染结构化动画。
 *
 * 契约：≥2 条开场 explain + viz 结构化 + State.setTimeout 串 ≥3 步（每步 explain 且
 *       codeHL 点亮对应代码行）+ 收尾 State.setRunning(mod, false)，explain ≥4 条，
 *       DOM 访问前 if($('id')) 防御，专属 id 用 as9- 前缀。
 *
 * 重点动画：event-loop / event-loop-practice 用 eventLoopViz 四区联动；
 *           promises-fetch / consuming / chaining / handling-rejections / building-promise
 *           用 promiseState 演示 pending→fulfilled/rejected；
 *           async-await 用 callStack 演示 await 暂停恢复。
 *
 * 公共助手 spd/viz/setMetrics/eventLoopViz/elPush/elPop/elClearZone/promiseState/
 * promiseSettle/callStack/stackPush/stackPop/codeHL 定义在 simulators-common.js。
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M9-01 异步 JS、AJAX 与 API ====================
Simulators.asyncAjaxApi = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 异步 JS、AJAX 与 API =====', 'info');
    explain('同步代码逐行阻塞；异步代码注册回调后不阻塞主线程，延后执行。', 'info');
    setMetrics('0', '-', '同步 vs 异步');

    viz(`<div style="padding:16px;display:flex;flex-direction:column;gap:14px">
        <div style="border:1px solid var(--blue);border-radius:8px;padding:10px">
            <div style="font-size:11px;color:var(--blue);margin-bottom:6px">🧵 主线程（同步，逐行阻塞）</div>
            <div id="as9-main" style="font-family:var(--mono);font-size:12px;color:var(--text-dim)">等待执行...</div>
        </div>
        <div style="border:1px solid var(--purple);border-radius:8px;padding:10px">
            <div style="font-size:11px;color:var(--purple);margin-bottom:6px">🌐 后台 Web API（异步，不阻塞）</div>
            <div id="as9-bg" style="font-family:var(--mono);font-size:12px;color:var(--text-dim)">空闲</div>
        </div>
        <div id="as9-out" style="background:#000;border-radius:8px;padding:10px;min-height:34px;font-family:var(--mono);font-size:12px;color:var(--green)">输出：</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 同步代码逐行执行：选元素、设置文本。', 'info');
        codeHL([2, 3]);
        if ($('as9-main')) $('as9-main').innerHTML = "p.textContent = 'My name is Jonas!'";
    }, spd(600));
    State.setTimeout(() => {
        explain('② alert 是阻塞的同步代码，不点掉就卡住后续。', 'warn');
        codeHL(4);
        if ($('as9-main')) { $('as9-main').innerHTML = "alert('Text set!') —— 阻塞中"; $('as9-main').style.color = 'var(--yellow)'; }
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ setTimeout 把计时交给后台，主线程不等它，继续往下。', 'info');
        codeHL([7, 9, 10]);
        if ($('as9-bg')) { $('as9-bg').innerHTML = '⏲ 5 秒定时器在后台计时...'; $('as9-bg').style.color = 'var(--purple)'; }
        if ($('as9-main')) { $('as9-main').innerHTML = "p.style.color = 'red'（立即继续）"; $('as9-main').style.color = 'var(--green)'; }
        setMetrics('1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 设置 img.src 也是异步：图片后台加载，load 后回调才触发。', 'info');
        codeHL([14, 15, 16]);
        if ($('as9-bg')) $('as9-bg').innerHTML = '🖼 图片后台加载 → load 事件 → 回调';
        if ($('as9-out')) $('as9-out').innerHTML = '输出：<br>(同步部分先完成) → 5 秒后定时器回调 → 图片 fadeIn';
        setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 异步让耗时任务在后台运行，页面不卡顿。AJAX 是最典型的异步用例。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M9-02 第一个 AJAX 调用：XMLHttpRequest ====================
Simulators.firstAjaxXhr = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 第一个 AJAX 调用：XMLHttpRequest =====', 'info');
    explain('老式 AJAX：open 配置 → send 发送 → load 事件里解析响应。', 'info');
    setMetrics('0', '-', 'XHR');

    viz(`<div style="padding:16px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
            <div id="as9-client" style="flex:1;border:1px solid var(--blue);border-radius:8px;padding:12px;text-align:center">
                <div style="color:var(--blue);font-size:12px">💻 客户端</div>
                <div id="as9-cstate" style="font-family:var(--mono);font-size:11px;margin-top:6px;color:var(--text-dim)">就绪</div>
            </div>
            <div id="as9-arrow" style="font-family:var(--mono);font-size:12px;color:var(--text-muted)">⟶</div>
            <div id="as9-server" style="flex:1;border:1px solid var(--purple);border-radius:8px;padding:12px;text-align:center">
                <div style="color:var(--purple);font-size:12px">🗄 REST Countries API</div>
                <div id="as9-sstate" style="font-family:var(--mono);font-size:11px;margin-top:6px;color:var(--text-dim)">等待请求</div>
            </div>
        </div>
        <div id="as9-resp" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;min-height:32px">响应：</div>
    </div>`);

    State.setTimeout(() => {
        explain('① new XMLHttpRequest + open(GET, URL) 配置请求。', 'info');
        codeHL([2, 4]);
        if ($('as9-cstate')) { $('as9-cstate').textContent = 'open(GET, url)'; $('as9-cstate').style.color = 'var(--blue)'; }
    }, spd(600));
    State.setTimeout(() => {
        explain('② send() 把请求发往服务器，非阻塞，主代码继续运行。', 'info');
        codeHL(6);
        if ($('as9-arrow')) { $('as9-arrow').textContent = '⟶📨⟶'; $('as9-arrow').style.color = 'var(--blue)'; }
        if ($('as9-sstate')) { $('as9-sstate').textContent = '处理中...'; $('as9-sstate').style.color = 'var(--yellow)'; }
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 数据到达触发 load 事件，回调里 JSON.parse(responseText)。', 'info');
        codeHL([9, 11, 12]);
        if ($('as9-arrow')) { $('as9-arrow').textContent = '⟵📦⟵'; $('as9-arrow').style.color = 'var(--green)'; }
        if ($('as9-sstate')) { $('as9-sstate').textContent = '200 OK'; $('as9-sstate').style.color = 'var(--green)'; }
        if ($('as9-resp')) $('as9-resp').textContent = "响应：[{ name: 'Portugal', capital: 'Lisbon' }]";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 封装成 getCountryData 函数，多次调用会并行发起多个请求。', 'info');
        codeHL([16, 17, 18, 19]);
        if ($('as9-cstate')) { $('as9-cstate').textContent = '可复用：getCountryData()'; }
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ XHR 用事件+回调处理异步，是 Promise 出现前的老办法。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M9-03 Web 工作原理：请求与响应 ====================
Simulators.howWebWorks = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Web 工作原理：请求与响应 =====', 'info');
    explain('DNS 解析 → TCP/IP 建连 → HTTP 请求 → 服务器响应。', 'info');
    setMetrics('0', '-', 'HTTP');

    const steps = ['① DNS 解析域名→IP', '② TCP/IP 三次握手建连', '③ 发送 HTTP 请求报文', '④ 服务器查库处理', '⑤ 返回 HTTP 响应报文', '⑥ 浏览器重组数据给 JS'];
    viz(`<div style="padding:16px">
        <div style="display:flex;flex-direction:column;gap:7px">
            ${steps.map((s, i) => `<div id="as9-st-${i}" style="padding:8px 12px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:12px;color:var(--text-dim);transition:all .25s">${s}</div>`).join('')}
        </div>
        <div id="as9-pkt" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">报文内容</div>
    </div>`);

    const light = (i) => { if ($('as9-st-' + i)) { $('as9-st-' + i).style.background = 'rgba(0,229,255,.15)'; $('as9-st-' + i).style.borderColor = 'var(--blue)'; $('as9-st-' + i).style.color = 'var(--blue)'; } };

    State.setTimeout(() => {
        explain('① 先把域名 restcountries.com 解析成服务器 IP 地址。', 'info');
        codeHL([2, 3, 4]); light(0); light(1);
        if ($('as9-pkt')) $('as9-pkt').textContent = 'restcountries.com → 104.27.x.x';
    }, spd(600));
    State.setTimeout(() => {
        explain('② TCP/IP 建立连接后，构造并发送 HTTP 请求报文（请求行+头）。', 'info');
        codeHL([5, 6]); light(2);
        if ($('as9-pkt')) { $('as9-pkt').textContent = 'GET /v2/name/portugal HTTP/1.1  Host: ...'; $('as9-pkt').style.color = 'var(--blue)'; }
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 服务器从数据库取数据，组装 HTTP 响应报文（状态行+头+body）。', 'info');
        codeHL([7, 8, 9, 10]); light(3); light(4);
        if ($('as9-pkt')) { $('as9-pkt').textContent = 'HTTP/1.1 200 OK   body: [{ name: "Portugal" }]'; $('as9-pkt').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 数据可能分多个 TCP 包传回，浏览器重组后交给 JS 使用。', 'info');
        codeHL([12, 13]); light(5);
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 这一整套请求-响应都在后台异步进行，不阻塞页面。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M9-04 回调地狱 ====================
Simulators.callbackHell = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 回调地狱 =====', 'info');
    explain('异步任务必须按顺序时，回调里再套回调，形成三角形金字塔。', 'info');
    setMetrics('0', '-', '嵌套回调');

    viz(`<div style="padding:16px">
        <div id="as9-l0" style="border-left:3px solid var(--blue);padding:8px 12px;margin-left:0;font-family:var(--mono);font-size:12px;color:var(--text-dim);transition:all .25s">request.addEventListener('load', () => {</div>
        <div id="as9-l1" style="border-left:3px solid var(--purple);padding:8px 12px;margin-left:24px;margin-top:6px;font-family:var(--mono);font-size:12px;color:var(--text-dim);transition:all .25s">  request2.addEventListener('load', () => {</div>
        <div id="as9-l2" style="border-left:3px solid var(--pink);padding:8px 12px;margin-left:48px;margin-top:6px;font-family:var(--mono);font-size:12px;color:var(--text-dim);transition:all .25s">    request3.addEventListener('load', () => {</div>
        <div id="as9-l3" style="border-left:3px solid var(--yellow);padding:8px 12px;margin-left:72px;margin-top:6px;font-family:var(--mono);font-size:12px;color:var(--text-dim);transition:all .25s">      ... 💀 callback hell</div>
    </div>`);

    const light = (id, col) => { if ($(id)) { $(id).style.background = 'rgba(255,255,255,.05)'; $(id).style.color = col; } };

    State.setTimeout(() => {
        explain('① 第一个 AJAX 请求 Portugal，load 回调里渲染国家。', 'info');
        codeHL([2, 3, 4, 5]); light('as9-l0', 'var(--blue)');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 第二个请求依赖第一个的 borders 数据，只能嵌在回调里。', 'info');
        codeHL([9, 10, 11]); light('as9-l1', 'var(--purple)');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 回调里再嵌回调处理第二个响应，缩进越来越深。', 'info');
        codeHL([12, 13, 14]); light('as9-l2', 'var(--pink)');
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 若要邻国的邻国…嵌套 10 层就是回调地狱：难读、难维护、易出 bug。', 'warn');
        codeHL([15, 16]); light('as9-l3', 'var(--yellow)');
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ ES6 的 Promise 正是为了让我们逃离回调地狱。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M9-05 Promise 与 Fetch API ====================
Simulators.promisesFetch = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Promise 与 Fetch API =====', 'info');
    explain('Promise 是异步结果的占位容器；fetch 调用立即返回一个 Promise。', 'info');
    setMetrics('0', '-', 'Promise 生命周期');

    viz(`<div style="padding:8px">
        ${promiseState('as9')}
        <div id="as9-note" style="margin-top:8px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">fetch(url) → Promise</div>
    </div>`);

    State.setTimeout(() => {
        explain('① fetch(url) 立即返回一个 Promise，此刻还是 pending（进行中）。', 'info');
        codeHL([2, 3]);
        if ($('as9-note')) $('as9-note').textContent = 'request = fetch(url) → Promise { <pending> }';
    }, spd(600));
    State.setTimeout(() => {
        explain('② Promise 生命周期：pending → settled（fulfilled 成功 / rejected 失败）。', 'info');
        codeHL([5, 6, 7]);
        if ($('as9-note')) { $('as9-note').textContent = 'pending —— 后台请求进行中...'; $('as9-note').style.color = 'var(--yellow)'; }
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 一个 Promise 只会 settle 一次，状态此后不可再改变。', 'info');
        codeHL(8);
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 数据到达，Promise 变为 fulfilled，then 回调拿到 Response。', 'success');
        codeHL([12, 13]);
        promiseSettle('as9', 'fulfilled');
        if ($('as9-note')) { $('as9-note').textContent = 'fulfilled ✓ → response 可用'; $('as9-note').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ fetch 是现代 AJAX 方式，返回 Promise，告别事件+回调。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M9-06 消费 Promise ====================
Simulators.consumingPromises = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 消费 Promise =====', 'info');
    explain('用 then 注册成功回调；response.json() 又返回新 Promise，需再 then。', 'info');
    setMetrics('0', '-', 'then 链');

    viz(`<div style="padding:8px">
        ${promiseState('as9')}
        <div style="margin-top:8px;display:flex;flex-direction:column;gap:6px">
            <div id="as9-s1" style="padding:8px 12px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:12px;color:var(--text-dim);transition:all .25s">fetch(url)</div>
            <div id="as9-s2" style="padding:8px 12px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:12px;color:var(--text-dim);transition:all .25s">.then(res => res.json())</div>
            <div id="as9-s3" style="padding:8px 12px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:12px;color:var(--text-dim);transition:all .25s">.then(data => renderCountry(data[0]))</div>
        </div>
    </div>`);

    const hl = (id) => { if ($(id)) { $(id).style.background = 'rgba(0,229,255,.12)'; $(id).style.borderColor = 'var(--blue)'; $(id).style.color = 'var(--blue)'; } };

    State.setTimeout(() => {
        explain('① fetch 返回 pending Promise，调用 then 注册成功回调。', 'info');
        codeHL([3, 4, 5]); hl('as9-s1');
    }, spd(600));
    State.setTimeout(() => {
        explain('② Promise fulfilled，第一个 then 拿到 response 对象。', 'info');
        codeHL([6, 7, 8]); promiseSettle('as9', 'fulfilled'); hl('as9-s2');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ response.json() 本身也是异步，return 它得到新 Promise。', 'info');
        codeHL([7, 8]);
        if ($('as9-s2')) $('as9-s2').style.color = 'var(--purple)';
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 第二个 then 拿到解析后的 data，渲染国家。', 'success');
        codeHL([9, 10, 11, 12]); hl('as9-s3');
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ then 链让异步结果像流水线一样依次处理，远比嵌套回调清晰。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M9-07 链接 Promise ====================
Simulators.chainingPromises = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 链接 Promise =====', 'info');
    explain('在 then 里 return 新 Promise，扁平串联两个顺序 AJAX 调用。', 'info');
    setMetrics('0', '-', '扁平链');

    viz(`<div style="padding:8px">
        ${promiseState('as9')}
        <div style="margin-top:8px;display:flex;flex-direction:column;gap:6px">
            <div id="as9-s1" style="padding:7px 12px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:11px;color:var(--text-dim);transition:all .25s">fetch(国家1) .then(res=>res.json())</div>
            <div id="as9-s2" style="padding:7px 12px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:11px;color:var(--text-dim);transition:all .25s">.then(data => return fetch(邻国))</div>
            <div id="as9-s3" style="padding:7px 12px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:11px;color:var(--text-dim);transition:all .25s">.then(res=>res.json())</div>
            <div id="as9-s4" style="padding:7px 12px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:11px;color:var(--text-dim);transition:all .25s">.then(data => renderCountry(data,'neighbour'))</div>
        </div>
    </div>`);

    const hl = (id, col) => { if ($(id)) { $(id).style.background = 'rgba(0,229,255,.1)'; $(id).style.borderColor = (col || 'var(--blue)'); $(id).style.color = (col || 'var(--blue)'); } };

    State.setTimeout(() => {
        explain('① 第一个 fetch 取国家1数据，then 里渲染它。', 'info');
        codeHL([3, 4, 5, 6]); hl('as9-s1');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 关键：在 then 里 return 新的 fetch(邻国)，而不是嵌套它。', 'info');
        codeHL([7, 8, 9, 10]); hl('as9-s2', 'var(--purple)'); promiseSettle('as9', 'fulfilled');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 返回的 Promise 让链继续，下一个 then 解析邻国响应。', 'info');
        codeHL(11); hl('as9-s3');
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 最后一个 then 渲染邻国。这就是扁平的 Promise 链，不再有金字塔。', 'success');
        codeHL([12, 13]); hl('as9-s4', 'var(--green)');
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 常见错误：把 then 套在 fetch 内部，那样又回到了回调地狱。', 'warn');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M9-08 处理被拒绝的 Promise ====================
Simulators.handlingRejections = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 处理被拒绝的 Promise =====', 'info');
    explain('catch 捕获链中任意错误，finally 无论成败都执行。', 'info');
    setMetrics('0', '-', 'catch/finally');

    viz(`<div style="padding:8px">
        ${promiseState('as9')}
        <div style="margin-top:8px;display:flex;flex-direction:column;gap:6px">
            <div id="as9-s1" style="padding:8px 12px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:11px;color:var(--text-dim);transition:all .25s">fetch().then().then(renderCountry)</div>
            <div id="as9-s2" style="padding:8px 12px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:11px;color:var(--text-dim);transition:all .25s">.catch(err => renderError(err))</div>
            <div id="as9-s3" style="padding:8px 12px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:11px;color:var(--text-dim);transition:all .25s">.finally(() => 关闭加载动画)</div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① 正常链：fetch → json → renderCountry。', 'info');
        codeHL([3, 4, 5]);
        if ($('as9-s1')) { $('as9-s1').style.borderColor = 'var(--blue)'; $('as9-s1').style.color = 'var(--blue)'; }
    }, spd(600));
    State.setTimeout(() => {
        explain('② 用户掉线时 fetch 的 Promise 被拒绝（rejected）。', 'warn');
        codeHL([6, 7]); promiseSettle('as9', 'rejected');
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 错误沿链向下传播，被链末尾的 catch 统一捕获并显示给用户。', 'info');
        codeHL([8, 9, 10, 11]);
        if ($('as9-s2')) { $('as9-s2').style.borderColor = 'var(--pink)'; $('as9-s2').style.color = 'var(--pink)'; $('as9-s2').style.background = 'rgba(236,72,153,.12)'; }
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ finally 无论 fulfilled 还是 rejected 都执行，适合关加载动画。', 'info');
        codeHL([13, 14, 15]);
        if ($('as9-s3')) { $('as9-s3').style.borderColor = 'var(--green)'; $('as9-s3').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 永远别留下未处理的拒绝：用 catch 收尾，必要时配 finally。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M9-09 手动抛出错误 ====================
Simulators.throwingErrors = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 手动抛出错误 =====', 'info');
    explain('fetch 遇 404 不会自动拒绝，需检查 response.ok 并 throw 触发 catch。', 'info');
    setMetrics('0', '-', 'throw');

    viz(`<div style="padding:8px">
        ${promiseState('as9')}
        <div style="margin-top:8px;display:flex;flex-direction:column;gap:6px">
            <div id="as9-ok" style="padding:9px 12px;border:1px solid var(--yellow);border-radius:6px;font-family:var(--mono);font-size:12px;color:var(--yellow);text-align:center">response.ok ? </div>
            <div id="as9-throw" style="padding:9px 12px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:11px;color:var(--text-dim);text-align:center;transition:all .25s">if (!ok) throw new Error('国家未找到')</div>
            <div id="as9-catch" style="padding:9px 12px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:11px;color:var(--text-dim);text-align:center;transition:all .25s">.catch(err => renderError(err.message))</div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① 封装 getJSON：fetch 后检查 response.ok。', 'info');
        codeHL([2, 3, 4]);
        if ($('as9-ok')) $('as9-ok').textContent = 'fetch 完成，检查 response.ok';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 404 时 ok 为 false，但 fetch 仍然 fulfilled（这是坑）。', 'warn');
        codeHL([5, 6]);
        if ($('as9-ok')) { $('as9-ok').textContent = 'response.ok = false（404）'; $('as9-ok').style.color = 'var(--pink)'; $('as9-ok').style.borderColor = 'var(--pink)'; }
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 于是手动 throw new Error，让这个 Promise 立即拒绝。', 'info');
        codeHL([6, 7]); promiseSettle('as9', 'rejected');
        if ($('as9-throw')) { $('as9-throw').style.borderColor = 'var(--pink)'; $('as9-throw').style.color = 'var(--pink)'; $('as9-throw').style.background = 'rgba(236,72,153,.12)'; }
        setMetrics('1');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 没有邻国时同样 throw；错误一路传播到 catch 处理。', 'info');
        codeHL([16, 17, 18, 19]);
        if ($('as9-catch')) { $('as9-catch').style.borderColor = 'var(--green)'; $('as9-catch').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ throw 会终止当前回调并拒绝 Promise，是制造可读错误的关键技巧。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M9-10 事件循环 ====================
Simulators.eventLoop = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 事件循环 =====', 'info');
    explain('单线程下，事件循环协调调用栈、Web API、微任务队列与宏任务队列。', 'info');
    setMetrics('0', '-', '事件循环');

    viz(`<div style="padding:6px">
        ${eventLoopViz('as9')}
        <div id="as9-elout" style="margin-top:8px;background:#000;border-radius:8px;padding:10px;min-height:30px;font-family:var(--mono);font-size:12px;color:var(--green)">输出顺序：</div>
    </div>`);

    let out = [];
    const log = (s) => { out.push(s); if ($('as9-elout')) $('as9-elout').innerHTML = '输出顺序：<br>' + out.join('<br>'); };

    State.setTimeout(() => {
        explain('① 同步代码 console.log("Test start") 进调用栈，立即执行。', 'info');
        codeHL(3); elPush('as9', 'stack', "log('Test start')", 'rgba(0,229,255,.5)');
    }, spd(700));
    State.setTimeout(() => { elPop('as9', 'stack'); log('Test start'); }, spd(1300));
    State.setTimeout(() => {
        explain('② 0ms 定时器交给 Web API 后台计时，主线程不等它。', 'info');
        codeHL([5, 6]); elPush('as9', 'webapi', '⏲ timer 0ms', 'rgba(168,85,247,.6)');
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ Promise.resolve().then 的回调进【微任务队列】；定时器到点进【宏任务队列】。', 'info');
        codeHL([8, 9]);
        elPop('as9', 'webapi');
        elPush('as9', 'micro', '⚡ promise.then', 'rgba(236,72,153,.7)');
        elPush('as9', 'macro', '⏲ timer cb', 'rgba(234,179,8,.7)');
        setMetrics('2');
    }, spd(3000));
    State.setTimeout(() => {
        explain('④ 同步的 console.log("Test end") 也直接执行完，调用栈即将清空。', 'info');
        codeHL(11); elPush('as9', 'stack', "log('Test end')", 'rgba(0,229,255,.5)');
    }, spd(4000));
    State.setTimeout(() => { elPop('as9', 'stack'); log('Test end'); }, spd(4600));
    State.setTimeout(() => {
        explain('⑤ 调用栈空：事件循环【优先】清空微任务队列，先执行 promise 回调。', 'info');
        codeHL([13, 14]); elPop('as9', 'micro'); log('Resolved promise 1');
        setMetrics('3');
    }, spd(5400));
    State.setTimeout(() => {
        explain('⑥ 微任务清空后，才取宏任务（定时器回调）执行。', 'info');
        codeHL(14); elPop('as9', 'macro'); log('0 sec timer');
    }, spd(6400));
    State.setTimeout(() => {
        explain('✓ 顺序：同步 → 微任务 → 宏任务。微任务优先于宏任务，这是核心规则。', 'success');
        State.setRunning(mod, false);
    }, spd(7400));
};

// ==================== M9-11 事件循环实战 ====================
Simulators.eventLoopPractice = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 事件循环实战 =====', 'info');
    explain('耗时的微任务会拖延宏任务，证明定时器的延时不是保证。', 'info');
    setMetrics('0', '-', '微任务优先');

    viz(`<div style="padding:6px">
        ${eventLoopViz('as9')}
        <div id="as9-elout" style="margin-top:8px;background:#000;border-radius:8px;padding:10px;min-height:30px;font-family:var(--mono);font-size:12px;color:var(--green)">输出顺序：</div>
    </div>`);

    let out = [];
    const log = (s) => { out.push(s); if ($('as9-elout')) $('as9-elout').innerHTML = '输出顺序：<br>' + out.join('<br>'); };

    State.setTimeout(() => {
        explain('① 两条同步 log 先执行：Test start、Test end。', 'info');
        codeHL([2, 13]);
        elPush('as9', 'stack', '同步代码', 'rgba(0,229,255,.5)');
    }, spd(700));
    State.setTimeout(() => { elPop('as9', 'stack'); log('Test start'); log('Test end'); }, spd(1400));
    State.setTimeout(() => {
        explain('② 0ms 定时器进宏任务队列；两个 Promise.then 进微任务队列。', 'info');
        codeHL([3, 5, 8]);
        elPush('as9', 'macro', '⏲ 0 sec timer', 'rgba(234,179,8,.7)');
        elPush('as9', 'micro', '⚡ promise 1', 'rgba(236,72,153,.7)');
        elPush('as9', 'micro', '⚡ promise 2(耗时)', 'rgba(236,72,153,.7)');
        setMetrics('1');
    }, spd(2300));
    State.setTimeout(() => {
        explain('③ 调用栈空，先执行微任务 promise 1。', 'info');
        codeHL(4); elPop('as9', 'micro'); log('Resolved promise 1');
        setMetrics('2');
    }, spd(3300));
    State.setTimeout(() => {
        explain('④ promise 2 的回调里有耗时大循环，长时间占用主线程。', 'warn');
        codeHL([7, 8, 9, 10]);
        elPush('as9', 'stack', 'for(1e9) 耗时...', 'rgba(234,179,8,.6)');
    }, spd(4300));
    State.setTimeout(() => {
        explain('⑤ 耗时循环结束才打印 promise 2，此时宏任务仍在排队。', 'info');
        codeHL(9); elPop('as9', 'stack'); elPop('as9', 'micro'); log('Resolved promise 2');
        setMetrics('3');
    }, spd(5400));
    State.setTimeout(() => {
        explain('⑥ 微任务全清空后，0 秒定时器才终于执行——远晚于 0 秒。', 'info');
        codeHL([14, 15]); elPop('as9', 'macro'); log('0 sec timer ⏰');
    }, spd(6400));
    State.setTimeout(() => {
        explain('✓ 结论：定时器延时只是「最早」，不是精确保证；微任务会插队。', 'success');
        State.setRunning(mod, false);
    }, spd(7400));
};

// ==================== M9-12 构建一个简单的 Promise ====================
Simulators.buildingPromise = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 构建一个简单的 Promise =====', 'info');
    explain('new Promise(executor) 里用 resolve/reject 自己敲定 Promise 状态。', 'info');
    setMetrics('0', '-', 'new Promise');

    viz(`<div style="padding:8px">
        ${promiseState('as9')}
        <div id="as9-exec" style="margin-top:8px;padding:10px;border:1px solid var(--purple);border-radius:6px;font-family:var(--mono);font-size:12px;color:var(--text-dim)">executor(resolve, reject) { ... }</div>
        <div id="as9-result" style="margin-top:8px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center;min-height:30px">抽奖结果</div>
    </div>`);

    State.setTimeout(() => {
        explain('① new Promise 时，executor 函数立即执行（这里模拟抽奖开奖）。', 'info');
        codeHL([2, 3, 4]);
        if ($('as9-exec')) { $('as9-exec').style.color = 'var(--purple)'; $('as9-exec').style.background = 'rgba(168,85,247,.1)'; }
        if ($('as9-result')) $('as9-result').textContent = '🔮 彩票开奖中...（2 秒后出结果）';
    }, spd(700));
    State.setTimeout(() => {
        explain('② executor 收到 resolve 与 reject 两个函数，用来敲定 Promise。', 'info');
        codeHL([5, 6]);
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 命中条件时调用 resolve(值)：把 Promise 标记为 fulfilled。', 'success');
        codeHL([7, 8]); promiseSettle('as9', 'fulfilled');
        if ($('as9-result')) { $('as9-result').textContent = "resolve('You WIN 💰')"; $('as9-result').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(3000));
    State.setTimeout(() => {
        explain('④ 否则 reject(error)：标记为 rejected。消费时用 then / catch 接住。', 'info');
        codeHL([9, 10, 16, 17, 18]);
        setMetrics('3');
    }, spd(4100));
    State.setTimeout(() => {
        explain('⑤ promise 化 setTimeout：wait(s) 返回 Promise，链式等待不再回调地狱。', 'info');
        codeHL([21, 22, 23]);
    }, spd(5200));
    State.setTimeout(() => {
        explain('✓ 大多数时候我们只消费 Promise，构建主要用于包装老式回调 API。', 'success');
        State.setRunning(mod, false);
    }, spd(6300));
};

// ==================== M9-13 Promise 化 Geolocation API ====================
Simulators.promisifying = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Promise 化 Geolocation API =====', 'info');
    explain('把基于回调的 getCurrentPosition 包装成返回 Promise 的函数。', 'info');
    setMetrics('0', '-', 'promisify');

    viz(`<div style="padding:14px">
        <div style="display:flex;align-items:center;gap:10px;justify-content:center">
            <div id="as9-old" style="flex:1;border:1px solid var(--yellow);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px;color:var(--yellow)">
                <div style="margin-bottom:4px">旧：回调式</div>
                getCurrentPosition(success, error)
            </div>
            <div id="as9-conv" style="font-size:18px;color:var(--purple)">⟶</div>
            <div id="as9-new" style="flex:1;border:1px solid var(--green);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px;color:var(--text-dim)">
                <div style="margin-bottom:4px">新：Promise 式</div>
                getPosition().then(pos => ...)
            </div>
        </div>
        <div id="as9-chain" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:11px;min-height:30px">链式调用</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 旧 API：getCurrentPosition(成功回调, 失败回调)，典型回调风格。', 'info');
        codeHL([2, 3, 4]);
        if ($('as9-old')) $('as9-old').style.background = 'rgba(234,179,8,.1)';
    }, spd(700));
    State.setTimeout(() => {
        explain('② 在函数里 return new Promise，executor 收到 resolve / reject。', 'info');
        codeHL([3, 4, 5]);
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 巧用：resolve、reject 本身就是成功/失败回调，直接传进去即可。', 'info');
        codeHL([5, 6, 7]);
        if ($('as9-new')) { $('as9-new').style.color = 'var(--green)'; $('as9-new').style.background = 'rgba(34,197,94,.1)'; }
        if ($('as9-conv')) $('as9-conv').style.color = 'var(--green)';
        setMetrics('2');
    }, spd(3000));
    State.setTimeout(() => {
        explain('④ 现在能像 fetch 一样链式消费：getPosition().then(...).then(...)。', 'success');
        codeHL([12, 13, 14, 15, 16]);
        if ($('as9-chain')) { $('as9-chain').textContent = 'getPosition() → 坐标 → fetch 逆地理编码 → 国家'; $('as9-chain').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4100));
    State.setTimeout(() => {
        explain('⑤ 出错时 reject 自动触发，链末尾 catch 统一处理。', 'info');
        codeHL([17, 18, 19]);
    }, spd(5200));
    State.setTimeout(() => {
        explain('✓ promisify 把任何回调式异步 API 改造成扁平的 Promise 链。', 'success');
        State.setRunning(mod, false);
    }, spd(6300));
};

// ==================== M9-14 用 async/await 消费 Promise ====================
Simulators.asyncAwait = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 用 async/await 消费 Promise =====', 'info');
    explain('async 函数里 await 暂停等待 Promise，恢复后写法像同步代码。', 'info');
    setMetrics('0', '-', 'async/await');

    viz(`<div style="padding:10px">
        ${callStack('as9', ['main()'])}
        <div id="as9-await" style="margin-top:12px;padding:10px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:12px;color:var(--text-dim);text-align:center;transition:all .25s">await 状态</div>
    </div>`);

    State.setTimeout(() => {
        explain('① async 函数被调用，压入调用栈开始执行。', 'info');
        codeHL([2, 3]); stackPush('as9', 'whereAmI()', 'var(--purple)');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 遇到 await fetch：函数在此【暂停】，自身移出栈，主线程继续跑别的。', 'info');
        codeHL([4]); stackPop('as9');
        if ($('as9-await')) { $('as9-await').textContent = '⏸ await fetch —— 函数暂停，不阻塞主线程'; $('as9-await').style.color = 'var(--yellow)'; $('as9-await').style.borderColor = 'var(--yellow)'; }
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 证据：调用后那行 console.log("2") 会先于函数内部打印。', 'info');
        codeHL([13, 14, 15]);
        setMetrics('2');
    }, spd(3000));
    State.setTimeout(() => {
        explain('④ Promise fulfilled，函数【恢复】，重新压栈，await 取出 response。', 'success');
        codeHL([4, 5]); stackPush('as9', 'whereAmI()(恢复)', 'var(--green)');
        if ($('as9-await')) { $('as9-await').textContent = '▶ 恢复：res = await 结果'; $('as9-await').style.color = 'var(--green)'; $('as9-await').style.borderColor = 'var(--green)'; }
        setMetrics('3');
    }, spd(4100));
    State.setTimeout(() => {
        explain('⑤ 再 await res.json() 取数据，直接赋值给变量，渲染国家。', 'info');
        codeHL([6, 7, 8]); stackPop('as9');
    }, spd(5200));
    State.setTimeout(() => {
        explain('✓ async/await 只是 then 的语法糖，让异步代码读起来像同步。', 'success');
        State.setRunning(mod, false);
    }, spd(6300));
};

// ==================== M9-15 try...catch 错误处理 ====================
Simulators.tryCatch = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== try...catch 错误处理 =====', 'info');
    explain('async/await 不能用 .catch，改用 try...catch 包裹 await 捕获错误。', 'info');
    setMetrics('0', '-', 'try/catch');

    viz(`<div style="padding:14px">
        <div id="as9-try" style="border:1px solid var(--blue);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;color:var(--text-dim);transition:all .25s">
            <div style="color:var(--blue);margin-bottom:6px">try {</div>
            <div style="padding-left:14px">await fetch(...)<br>if(!res.ok) throw new Error(...)<br>renderCountry(data[0])</div>
            <div style="color:var(--blue)">}</div>
        </div>
        <div id="as9-catch" style="margin-top:10px;border:1px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;color:var(--text-dim);transition:all .25s">
            catch (err) { renderError(err.message) }
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① 把可能出错的 await 都放进 try 块，正常时顺序执行。', 'info');
        codeHL([3, 4, 5]);
        if ($('as9-try')) $('as9-try').style.background = 'rgba(0,229,255,.08)';
    }, spd(700));
    State.setTimeout(() => {
        explain('② 若 fetch 失败（掉线）或我们手动 throw，try 块立即跳出。', 'warn');
        codeHL([5, 6]);
        if ($('as9-try')) { $('as9-try').style.borderColor = 'var(--pink)'; $('as9-try').style.background = 'rgba(236,72,153,.08)'; }
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 控制流跳到 catch，err 参数携带错误对象。', 'info');
        codeHL([8, 9, 10]);
        if ($('as9-catch')) { $('as9-catch').style.borderColor = 'var(--pink)'; $('as9-catch').style.color = 'var(--pink)'; $('as9-catch').style.background = 'rgba(236,72,153,.1)'; }
        setMetrics('2');
    }, spd(3000));
    State.setTimeout(() => {
        explain('④ 在 catch 里 console.error + renderError 给用户友好提示。', 'info');
        codeHL([11, 12, 13]);
        setMetrics('3');
    }, spd(4100));
    State.setTimeout(() => {
        explain('✓ try...catch 是同步老语法，但完美捕获 async 函数里的异步错误。', 'success');
        State.setRunning(mod, false);
    }, spd(5200));
};

// ==================== M9-16 从异步函数返回值 ====================
Simulators.returningAsync = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 从异步函数返回值 =====', 'info');
    explain('async 函数总返回 Promise，return 的值是其 fulfilled 值，需 then/await 取出。', 'info');
    setMetrics('0', '-', '返回 Promise');

    viz(`<div style="padding:8px">
        ${promiseState('as9')}
        <div id="as9-ret" style="margin-top:8px;padding:10px;border:1px solid var(--purple);border-radius:6px;font-family:var(--mono);font-size:12px;color:var(--text-dim);text-align:center">async whereAmI() { return '你在 X' }</div>
        <div id="as9-get" style="margin-top:8px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:11px;min-height:28px">取返回值</div>
    </div>`);

    State.setTimeout(() => {
        explain('① async 函数里 return 一个字符串值。', 'info');
        codeHL([2, 6, 7]);
        if ($('as9-ret')) $('as9-ret').style.background = 'rgba(168,85,247,.1)';
    }, spd(700));
    State.setTimeout(() => {
        explain('② 直接 const x = whereAmI() 得到的不是字符串，而是一个 Promise。', 'warn');
        codeHL([3, 4, 5]);
        if ($('as9-get')) { $('as9-get').textContent = 'const x = whereAmI() → Promise（不是字符串！）'; $('as9-get').style.color = 'var(--yellow)'; }
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ return 的值成为该 Promise 的 fulfilled 值，函数完成后才可用。', 'info');
        codeHL([7, 8, 9]); promiseSettle('as9', 'fulfilled');
        setMetrics('2');
    }, spd(3000));
    State.setTimeout(() => {
        explain('④ 取值方式一：whereAmI().then(city => ...)。', 'info');
        codeHL([15, 16]);
        if ($('as9-get')) { $('as9-get').textContent = "whereAmI().then(city => console.log(city))"; $('as9-get').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4100));
    State.setTimeout(() => {
        explain('⑤ 方式二：在另一个 async 函数（IIFE）里 await；出错记得 throw 重抛。', 'info');
        codeHL([18, 19, 20, 21, 22, 23, 24, 25]);
    }, spd(5200));
    State.setTimeout(() => {
        explain('✓ 牢记：async 函数永远返回 Promise，外部要 then 或 await 才能拿到值。', 'success');
        State.setRunning(mod, false);
    }, spd(6300));
};

// ==================== M9-17 并行运行 Promise ====================
Simulators.runningPromisesParallel = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 并行运行 Promise =====', 'info');
    explain('Promise.all 同时发起多个互不依赖的请求，节省总等待时间。', 'info');
    setMetrics('0', '-', 'Promise.all');

    viz(`<div style="padding:14px">
        <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">串行（慢）：依次等待</div>
        <div style="display:flex;gap:4px;margin-bottom:14px">
            <div id="as9-seq0" style="height:18px;width:70px;background:rgba(234,179,8,.3);border-radius:4px;transition:all .3s"></div>
            <div id="as9-seq1" style="height:18px;width:70px;background:rgba(0,0,0,.3);border-radius:4px;transition:all .3s"></div>
            <div id="as9-seq2" style="height:18px;width:70px;background:rgba(0,0,0,.3);border-radius:4px;transition:all .3s"></div>
        </div>
        <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">并行（快）：同时发起</div>
        <div style="display:flex;flex-direction:column;gap:5px">
            <div id="as9-par0" style="height:18px;width:70px;background:rgba(0,0,0,.3);border-radius:4px;transition:all .3s"></div>
            <div id="as9-par1" style="height:18px;width:70px;background:rgba(0,0,0,.3);border-radius:4px;transition:all .3s"></div>
            <div id="as9-par2" style="height:18px;width:70px;background:rgba(0,0,0,.3);border-radius:4px;transition:all .3s"></div>
        </div>
        <div id="as9-pres" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:11px;text-align:center">结果</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 若用 3 个 await 串行：第二个必须等第一个完成，浪费时间。', 'warn');
        codeHL([4, 5, 6]);
        if ($('as9-seq0')) $('as9-seq0').style.background = 'rgba(234,179,8,.7)';
    }, spd(700));
    State.setTimeout(() => {
        codeHL([4, 5, 6]);
        if ($('as9-seq1')) $('as9-seq1').style.background = 'rgba(234,179,8,.7)';
        explain('   串行：请求一个接一个排队，总耗时 = 三者之和。', 'info');
        setMetrics('1');
    }, spd(1500));
    State.setTimeout(() => {
        if ($('as9-seq2')) $('as9-seq2').style.background = 'rgba(234,179,8,.7)';
    }, spd(2100));
    State.setTimeout(() => {
        explain('② Promise.all([...]) 接收 Promise 数组，同时发起全部请求。', 'info');
        codeHL([7, 8, 9, 10, 11]);
        if ($('as9-par0')) $('as9-par0').style.background = 'rgba(34,197,94,.7)';
        if ($('as9-par1')) $('as9-par1').style.background = 'rgba(34,197,94,.7)';
        if ($('as9-par2')) $('as9-par2').style.background = 'rgba(34,197,94,.7)';
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('③ 全部 fulfilled 后，Promise.all 返回按顺序排列的结果数组。', 'success');
        codeHL([12, 13, 14]);
        if ($('as9-pres')) { $('as9-pres').textContent = "data.map(d => d[0].capital) → ['Lisbon','Ottawa','Dodoma']"; $('as9-pres').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('④ 注意：任一 Promise 拒绝，整个 Promise.all 立即短路拒绝。', 'warn');
        codeHL([15, 16]);
    }, spd(5000));
    State.setTimeout(() => {
        explain('✓ 多个互不依赖的异步操作，务必用 Promise.all 并行，用户会感谢你。', 'success');
        State.setRunning(mod, false);
    }, spd(6000));
};

// ==================== M9-18 其他 Promise 组合器 ====================
Simulators.promiseCombinators = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 其他 Promise 组合器 =====', 'info');
    explain('race 取最快、allSettled 全部结果、any 首个成功。', 'info');
    setMetrics('0', '-', 'race/allSettled/any');

    viz(`<div style="padding:14px;display:flex;flex-direction:column;gap:10px">
        <div id="as9-race" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px;color:var(--text-dim);transition:all .25s">
            <span style="color:var(--blue)">Promise.race</span> — 第一个 settle 的胜出（含拒绝）
        </div>
        <div id="as9-all" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px;color:var(--text-dim);transition:all .25s">
            <span style="color:var(--pink)">Promise.allSettled</span> — 返回全部结果，永不短路
        </div>
        <div id="as9-any" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px;color:var(--text-dim);transition:all .25s">
            <span style="color:var(--green)">Promise.any</span> — 第一个 fulfilled，忽略拒绝
        </div>
    </div>`);

    const hl = (id) => { if ($(id)) { $(id).style.background = 'rgba(255,255,255,.06)'; $(id).style.borderColor = 'var(--blue)'; } };

    State.setTimeout(() => {
        explain('① Promise.race：谁先 settle 用谁，无论成功失败。常用于超时控制。', 'info');
        codeHL([2, 3, 4, 5, 6, 7]); hl('as9-race');
    }, spd(700));
    State.setTimeout(() => {
        explain('   配合一个超时 reject 的 Promise 赛跑，可防止请求永远挂起。', 'info');
        codeHL([6, 7]);
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('② Promise.allSettled：等全部敲定，返回每个的 status 与结果，永不短路。', 'info');
        codeHL([9, 10, 11, 12, 13]); hl('as9-all');
        if ($('as9-all')) $('as9-all').style.borderColor = 'var(--pink)';
        setMetrics('2');
    }, spd(3000));
    State.setTimeout(() => {
        explain('③ 对比 Promise.all：all 一旦有拒绝就短路；allSettled 收集全部。', 'info');
        codeHL([13]);
        setMetrics('3');
    }, spd(4100));
    State.setTimeout(() => {
        explain('④ Promise.any：返回第一个 fulfilled，忽略被拒绝的（全拒绝才报错）。', 'success');
        codeHL([16, 17, 18, 19, 20, 21]); hl('as9-any');
        if ($('as9-any')) $('as9-any').style.borderColor = 'var(--green)';
    }, spd(5200));
    State.setTimeout(() => {
        explain('✓ 四大组合器：all 全部并行、race 最快、allSettled 全收、any 首个成功。', 'success');
        State.setRunning(mod, false);
    }, spd(6300));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
