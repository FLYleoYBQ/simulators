/**
 * 模块十一 · API Routes 与数据库 —— 主面板模拟器
 *
 * 对应课程章节：16（API Routes）、17（MongoDB）、22（复习）。
 * 核心表达手法：
 *   - API 路由：用「浏览器 fetch → /api 端点 → handler(req,res) 处理 → json 响应」的请求往返时序，
 *               让学习者看见请求如何打到 pages/api 文件、服务端如何按 method 分支并回 json。
 *   - MongoDB：用「API 路由内 connect → db/collection → insertOne / find → close」的数据库交互流水线，
 *               强调连接只在服务端发生、用完要关闭、写读各自的状态码与错误处理。
 *
 * 约定（与 simulators-common.js / utils.js 契约一致）：
 *   - 公共助手 viz / spd / setMetrics / codeHL 已在 simulators-common.js 定义，勿重复定义
 *   - 所有延时用 Utils.State.setTimeout，且数值包 spd()
 *   - 每个函数结尾最后一个 setTimeout 调用 State.setRunning(mod, false) 释放运行锁
 *   - 配色用 CSS 变量：var(--blue/green/yellow/purple/pink/text/text-dim/text-muted/border)
 *   - 严禁把 flyBall 当主动画；用「请求往返 + 数据库流水线」结构化动画表达后端机制
 *   - 模块内私有助手统一用 ad 前缀（apidb），避免与其他模块全局函数重名
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== 模块内私有视图助手（ad 前缀） ====================
// 更新底部状态条（各 sim 复用同一个 id：同一时刻只有一个 sim 运行，viz 每次重置 DOM）
function adStatus(text, color) {
    const el = document.getElementById('ad-status');
    if (el) { el.innerHTML = text; el.style.color = color || 'var(--text)'; }
}

// 点亮 / 熄灭某个区块，提示当前正在执行的环节
function adGlow(id, on, color) {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.boxShadow = on ? ('0 0 18px ' + (color || 'rgba(0,229,255,.35)')) : 'none';
    el.style.borderColor = on ? (color || 'var(--blue)') : 'var(--border)';
}

// 生成一枚「数据/载荷」徽章（表达 req.body / json 在请求往返中流动）
function adBadge(text, color) {
    return '<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(34,197,94,.14);'
        + 'border:1px solid ' + (color || 'var(--green)') + ';color:' + (color || 'var(--green)')
        + ';border-radius:14px;padding:3px 10px;font-family:var(--mono);font-size:11px">📦 ' + text + '</span>';
}

// 底部状态条 HTML（统一外观）
function adStatusBar(initText) {
    return '<div id="ad-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">'
        + (initText || '准备就绪…') + '</div>';
}

// ==================== M11-01 API Routes 概念 ====================
Simulators.apiConcept = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== API Routes 概念 =====', 'info');
    explain('pages/api 下的文件会成为后端 API 端点，函数接收 (req, res)，与前端同处一个项目。', 'info');
    setMetrics('0', 'pages/api → 端点', '前后端同项目');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:8px">
            <div style="display:flex;gap:10px;align-items:stretch">
                <div id="ac-file" style="flex:1;border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(168,85,247,.15);color:var(--purple);text-align:center;padding:7px;font-size:12px;font-weight:bold">📁 项目结构</div>
                    <div style="padding:10px;font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.9">
                        pages/<br>
                        ├─ index.js <span style="color:var(--text-muted)">（前端页面）</span><br>
                        └─ api/<br>
                        &nbsp;&nbsp;&nbsp;└─ <span id="ac-fname" style="color:var(--purple)">feedback.js</span>
                    </div>
                </div>
                <div style="width:40px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:18px">⇒</div>
                <div id="ac-endpoint" style="flex:1;border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">🌐 自动生成的后端端点</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px">
                        <div id="ac-url" style="background:rgba(0,0,0,.3);border-radius:6px;padding:8px;font-size:12px;font-family:var(--mono);color:var(--text-muted)">URL：—</div>
                        <div id="ac-handler" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-size:11px;color:var(--text-dim)">handler(req, res)：待运行</div>
                        <div id="ac-resp" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-size:11px;color:var(--text-dim)">响应：—</div>
                    </div>
                </div>
            </div>
            <div id="ac-note" style="padding:8px;border:1px dashed var(--border);border-radius:6px;font-size:11px;color:var(--text-muted)">🔒 仅服务端运行：这段代码不会进入客户端 bundle</div>
            ${adStatusBar('观察 pages/api 文件如何变成后端端点…')}
        </div>`);

    State.setTimeout(() => {
        explain('① 把文件放进 pages/api，Next 就按文件路径自动生成对应的后端端点。', 'info');
        codeHL([1, 2]);
        adGlow('ac-file', true, 'rgba(168,85,247,.35)');
        if ($('ac-url')) { $('ac-url').innerHTML = 'URL：<b>/api/feedback</b>'; $('ac-url').style.color = 'var(--blue)'; }
        adStatus('pages/api/feedback.js → 端点 /api/feedback（路径即路由）', 'var(--purple)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 文件默认导出一个 handler(req, res) 函数，它就是处理请求的服务端逻辑。', 'info');
        codeHL(3);
        adGlow('ac-file', false);
        adGlow('ac-endpoint', true, 'rgba(0,229,255,.35)');
        if ($('ac-handler')) { $('ac-handler').innerHTML = 'handler(req, res)：收到请求，开始处理'; $('ac-handler').style.color = 'var(--blue)'; }
        adStatus('handler 接收 req（请求信息）与 res（用来回响应）', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 按 req.method 分支：POST 处理写入，用 res.status(201).json() 返回创建结果。', 'success');
        codeHL([6, 8]);
        if ($('ac-resp')) { $('ac-resp').innerHTML = '响应：201 ' + adBadge('{ message: "已创建" }'); $('ac-resp').style.color = 'var(--green)'; }
        adStatus('POST 分支 → res.status(201).json({...})', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 其他方法（如 GET）走 else 分支，用 res.status(200).json() 返回数据。', 'info');
        codeHL([9, 11]);
        if ($('ac-resp')) $('ac-resp').innerHTML = '响应：200 ' + adBadge('{ message: "GET 响应" }', 'var(--blue)');
        adStatus('GET 分支 → res.status(200).json({...})', 'var(--blue)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 关键：这段代码只在服务端运行，前后端同处一个项目，无需另起 Express 服务器。', 'success');
        codeHL([15, 16]);
        adGlow('ac-endpoint', false);
        if ($('ac-note')) { $('ac-note').style.borderColor = 'var(--green)'; $('ac-note').style.color = 'var(--green)'; $('ac-note').innerHTML = '🔒 仅服务端运行 ✅ 不进客户端 bundle，可安全访问数据库/密钥'; }
        adStatus('结论：pages/api 文件 = 同项目内的后端端点（服务端专属）', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 演示完成：文件路径 → 端点 URL → handler(req,res) → 按 method 回 json。', 'success');
        adStatus('✓ API Routes 概念：在 Next 内直接写后端', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M11-02 编写 API 路由 & 解析请求 ====================
Simulators.apiWriteParse = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 编写 API 路由 & 解析请求 =====', 'info');
    explain('按 req.method 分支处理，从 req.body 解析数据，用 res.status().json() 返回。', 'info');
    setMetrics('0', 'method 分支', 'req.body → res.json');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:8px">
            <div style="display:flex;gap:10px;align-items:stretch">
                <div id="wp-req" style="flex:1;border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(236,72,153,.14);color:var(--pink);text-align:center;padding:7px;font-size:12px;font-weight:bold">📨 进来的请求 req</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px">
                        <div id="wp-method" style="background:rgba(0,0,0,.3);border-radius:6px;padding:8px;font-size:12px;font-family:var(--mono);color:var(--text-muted)">req.method：POST</div>
                        <div id="wp-body" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-size:11px;font-family:var(--mono);color:var(--text-dim)">req.body：{ email, text }</div>
                    </div>
                </div>
                <div style="width:40px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:18px">→</div>
                <div id="wp-proc" style="flex:1.2;border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">⚙️ handler 处理</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px">
                        <div id="wp-branch" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-size:11px;color:var(--text-dim)">分支：—</div>
                        <div id="wp-build" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-size:11px;color:var(--text-dim)">组装记录：—</div>
                        <div id="wp-resp" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px;font-size:11px;color:var(--text-dim)">res：—</div>
                    </div>
                </div>
            </div>
            ${adStatusBar('演示：按 method 分支 → 解析 body → 返回 json…')}
        </div>`);

    State.setTimeout(() => {
        explain('① 先看 req.method，决定走哪条处理分支（这里是 POST 写入）。', 'info');
        codeHL(3);
        adGlow('wp-req', true, 'rgba(236,72,153,.35)');
        if ($('wp-branch')) { $('wp-branch').innerHTML = '分支：req.method === "POST" ✓'; $('wp-branch').style.color = 'var(--blue)'; }
        adStatus('if (req.method === "POST") → 进入写入分支', 'var(--blue)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 从 req.body 里取出前端提交的字段（email、text）。', 'info');
        codeHL([5, 6]);
        adGlow('wp-req', false);
        adGlow('wp-proc', true, 'rgba(0,229,255,.35)');
        if ($('wp-body')) $('wp-body').style.color = 'var(--green)';
        adStatus('const email = req.body.email; const text = req.body.text;', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 组装一条新记录对象（实际项目里这一步之后会写入数据库）。', 'info');
        codeHL([9, 13]);
        if ($('wp-build')) { $('wp-build').innerHTML = '组装：' + adBadge('{ id, email, text }'); $('wp-build').style.color = 'var(--green)'; }
        adStatus('newFeedback = { id, email, text }（待入库）', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 用 res.status(201).json() 返回创建成功的结果给前端。', 'success');
        codeHL(16);
        if ($('wp-resp')) { $('wp-resp').innerHTML = 'res：201 ' + adBadge('{ message, feedback }'); $('wp-resp').style.color = 'var(--green)'; }
        adStatus('res.status(201).json({ message, feedback })', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 若是 GET 等其他方法，则走 else 分支返回数据列表（200）。', 'info');
        codeHL([17, 19]);
        if ($('wp-method')) { $('wp-method').innerHTML = 'req.method：GET（示例切换）'; $('wp-method').style.color = 'var(--blue)'; }
        if ($('wp-resp')) $('wp-resp').innerHTML = 'res：200 ' + adBadge('{ feedbacks: [] }', 'var(--blue)');
        adStatus('else → res.status(200).json({ feedbacks })', 'var(--blue)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 模式固定：读 req.method → 解析 req.body → res.status().json() 回响应。', 'success');
        adGlow('wp-proc', false);
        adStatus('✓ 演示完成：method 分支 + body 解析 + 状态码 json 返回', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M11-03 发送请求到 API 路由 ====================
Simulators.apiSend = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 发送请求到 API 路由 =====', 'info');
    explain('前端用 fetch 向 /api/xxx 发 POST/GET，再处理响应与错误。', 'info');
    setMetrics('0', '请求往返', 'fetch → /api');

    viz(`
        <div style="display:flex;flex-direction:column;gap:14px;padding:8px">
            <div style="display:flex;gap:8px;align-items:stretch">
                <div id="as-client" style="flex:1;border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">🖥️ 浏览器（前端组件）</div>
                    <div id="as-client-body" style="padding:10px;font-size:11px;color:var(--text-dim);min-height:70px">等待用户触发提交…</div>
                </div>
                <div style="width:140px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px">
                    <div id="as-arrow-up" style="font-size:11px;color:var(--text-muted);font-family:var(--mono)">POST →</div>
                    <div id="as-wire" style="width:100%;height:4px;background:rgba(255,255,255,.08);border-radius:3px"></div>
                    <div id="as-arrow-down" style="font-size:11px;color:var(--text-muted);font-family:var(--mono)">← json</div>
                </div>
                <div id="as-server" style="flex:1;border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(34,197,94,.14);color:var(--green);text-align:center;padding:7px;font-size:12px;font-weight:bold">🗄️ /api/feedback 端点</div>
                    <div id="as-server-body" style="padding:10px;font-size:11px;color:var(--text-dim);min-height:70px">空闲，等待请求…</div>
                </div>
            </div>
            ${adStatusBar('演示一次完整的请求往返…')}
        </div>`);

    State.setTimeout(() => {
        explain('① 前端调用 fetch("/api/feedback")，带上 method、body 与 Content-Type 头。', 'info');
        codeHL([4, 7]);
        adGlow('as-client', true, 'rgba(0,229,255,.35)');
        if ($('as-client-body')) $('as-client-body').innerHTML = 'fetch("/api/feedback", {<br>&nbsp;method:"POST",<br>&nbsp;body: ' + adBadge('JSON.stringify({email,text})', 'var(--blue)') + '<br>})';
        adStatus('前端发起请求：携带 JSON 请求体', 'var(--blue)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 请求经网络打到服务端 /api 端点，handler 开始处理。', 'info');
        if ($('as-wire')) $('as-wire').style.background = 'linear-gradient(90deg,var(--blue),var(--green))';
        if ($('as-arrow-up')) $('as-arrow-up').style.color = 'var(--blue)';
        adGlow('as-client', false);
        adGlow('as-server', true, 'rgba(34,197,94,.35)');
        if ($('as-server-body')) $('as-server-body').innerHTML = '收到 POST → 解析 req.body → 处理 → 准备响应';
        adStatus('请求到达 /api/feedback，服务端处理中…', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 服务端回 json，前端 await 拿到 response，先判断 response.ok。', 'info');
        codeHL([10, 12]);
        if ($('as-wire')) $('as-wire').style.background = 'linear-gradient(90deg,var(--green),var(--blue))';
        if ($('as-arrow-down')) $('as-arrow-down').style.color = 'var(--green)';
        adGlow('as-server', false);
        adGlow('as-client', true, 'rgba(0,229,255,.35)');
        if ($('as-client-body')) $('as-client-body').innerHTML = '收到响应 → if (!response.ok) throw Error<br>状态 201 ✓';
        adStatus('前端检查 response.ok：非 2xx 则抛错', 'var(--blue)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 用 await response.json() 解析返回数据，拿到后端的 message。', 'success');
        codeHL([15, 16]);
        if ($('as-client-body')) $('as-client-body').innerHTML += '<div style="margin-top:6px;color:var(--green)">const data = await res.json() ✅</div>';
        adStatus('解析 json → data.message → 返回给调用方', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 整个请求包在 try/catch 里：网络错误或抛出的 Error 会进入 catch 处理。', 'warn');
        codeHL([18, 19]);
        if ($('as-server-body')) $('as-server-body').innerHTML = '若失败：返回非 2xx 或断网 → 前端 catch 捕获';
        adStatus('try/catch：统一处理失败（断网/非 2xx）', 'var(--yellow)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 请求往返闭环：fetch 发出 → 端点处理 → 回 json → 解析 + 错误兜底。', 'success');
        adGlow('as-client', false);
        adStatus('✓ 演示完成：前端 fetch /api 的完整往返与错误处理', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M11-04 用 API 路由取数 & 预渲染页面 ====================
Simulators.apiPrerender = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 用 API 路由取数 & 预渲染页面 =====', 'info');
    explain('页面可在客户端调 API 取数；但 getStaticProps 内应直接写取数逻辑，而非 fetch 自身 API。', 'info');
    setMetrics('0', '两种取数方式', 'API × 预渲染');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:8px">
            <div style="display:flex;gap:12px;align-items:stretch">
                <div id="ap-client" style="flex:1;border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">方式一 · 客户端调 API</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px;font-size:11px;color:var(--text-dim)">
                        <div id="ap-c1" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px">浏览器挂载后 fetch("/api/...")</div>
                        <div id="ap-c2" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px">适合：高频 / 私有数据</div>
                    </div>
                </div>
                <div id="ap-server" style="flex:1;border:1px solid var(--purple);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(168,85,247,.15);color:var(--purple);text-align:center;padding:7px;font-size:12px;font-weight:bold">方式二 · getStaticProps 内取数</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px;font-size:11px;color:var(--text-dim)">
                        <div id="ap-s1" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px">❌ 不要 fetch 自己的 /api（构建期取不到）</div>
                        <div id="ap-s2" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px">✅ 直接复用数据库查询逻辑</div>
                        <div id="ap-s3" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px">props：—</div>
                    </div>
                </div>
            </div>
            ${adStatusBar('对比两种「API + 取数」的方式…')}
        </div>`);

    State.setTimeout(() => {
        explain('① 方式一：页面在浏览器端（如 useEffect/SWR）调用自己的 API 取数据。', 'info');
        codeHL([4, 6]);
        adGlow('ap-client', true, 'rgba(0,229,255,.35)');
        if ($('ap-c1')) $('ap-c1').style.color = 'var(--blue)';
        adStatus('客户端取数：组件挂载后向 /api 发请求（高频/私有数据）', 'var(--blue)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 方式二要点：getStaticProps 在构建期跑，此时 fetch 自己的 /api 是取不到的。', 'warn');
        codeHL([9, 11]);
        adGlow('ap-client', false);
        adGlow('ap-server', true, 'rgba(168,85,247,.35)');
        if ($('ap-s1')) { $('ap-s1').style.color = 'var(--pink)'; $('ap-s1').style.borderLeft = '3px solid var(--pink)'; }
        adStatus('构建期没有运行中的服务器可被 fetch → 别调自身 API', 'var(--yellow)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 正确做法：在 getStaticProps 内「直接写」数据库查询逻辑（连接 → 查询 → 关闭）。', 'success');
        codeHL([12, 15]);
        if ($('ap-s2')) { $('ap-s2').style.color = 'var(--green)'; $('ap-s2').style.borderLeft = '3px solid var(--green)'; }
        adStatus('connect → collection.find().toArray() → close（构建期执行）', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 把查询结果整理成 props 返回，并加 revalidate 让其增量更新（ISR）。', 'info');
        codeHL([17, 22]);
        if ($('ap-s3')) { $('ap-s3').innerHTML = 'props：' + adBadge('{ products }') + ' + revalidate:60'; $('ap-s3').style.color = 'var(--green)'; }
        adStatus('return { props:{ products }, revalidate:60 }', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 结论：客户端取数走 API 端点；预渲染取数则在 getStaticProps 内直连数据源。', 'success');
        adGlow('ap-server', false);
        adStatus('✓ 演示完成：区分「客户端调 API」与「预渲染直连数据源」', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M11-05 动态 API 路由 & 文件组织 ====================
Simulators.apiDynamic = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 动态 API 路由 & 文件组织 =====', 'info');
    explain('pages/api/[pid].js 定义动态 API，用 req.query 取参；可按资源分目录组织端点。', 'info');
    setMetrics('0', '[pid] 动态段', 'req.query');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:8px">
            <div style="display:flex;gap:10px;align-items:stretch">
                <div id="dy-url" style="flex:1;border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">🌐 请求 URL</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px;font-size:11px;color:var(--text-dim)">
                        <div style="font-family:var(--mono);font-size:13px;color:var(--text)">/api/products/<span id="dy-id" style="color:var(--yellow);font-weight:bold">123</span></div>
                        <div id="dy-match" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px">匹配文件：—</div>
                        <div id="dy-query" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px">req.query：—</div>
                    </div>
                </div>
                <div style="width:40px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:18px">→</div>
                <div id="dy-handler" style="flex:1.1;border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(34,197,94,.14);color:var(--green);text-align:center;padding:7px;font-size:12px;font-weight:bold">⚙️ [pid].js handler</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:6px;font-size:11px;color:var(--text-dim)">
                        <div id="dy-get" style="background:rgba(0,0,0,.25);border-radius:6px;padding:7px">GET：—</div>
                        <div id="dy-patch" style="background:rgba(0,0,0,.25);border-radius:6px;padding:7px">PATCH：—</div>
                        <div id="dy-delete" style="background:rgba(0,0,0,.25);border-radius:6px;padding:7px">DELETE：—</div>
                    </div>
                </div>
            </div>
            <div id="dy-tree" style="border:1px dashed var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px;color:var(--text-muted);line-height:1.9"></div>
            ${adStatusBar('演示动态段如何映射到 req.query…')}
        </div>`);

    State.setTimeout(() => {
        explain('① 文件名用方括号 [pid].js 声明动态段，能匹配 /api/products/任意值。', 'info');
        codeHL(1);
        adGlow('dy-url', true, 'rgba(0,229,255,.35)');
        if ($('dy-match')) { $('dy-match').innerHTML = '匹配文件：<b>pages/api/products/[pid].js</b>'; $('dy-match').style.color = 'var(--blue)'; }
        adStatus('[pid].js 捕获路径里的动态段', 'var(--blue)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 在 handler 内用 req.query.pid 取出 URL 中的动态值（这里是 "123"）。', 'info');
        codeHL([3, 4]);
        adGlow('dy-url', false);
        adGlow('dy-handler', true, 'rgba(34,197,94,.35)');
        if ($('dy-query')) { $('dy-query').innerHTML = 'req.query：' + adBadge('{ pid: "123" }'); $('dy-query').style.color = 'var(--green)'; }
        adStatus('const productId = req.query.pid → "123"', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 同一端点按 method 提供不同操作：GET 查询该资源并返回 200。', 'info');
        codeHL([6, 9]);
        if ($('dy-get')) { $('dy-get').innerHTML = 'GET：查询 id=123 → 200 ' + adBadge('{ product }'); $('dy-get').style.color = 'var(--green)'; }
        adStatus('GET /api/products/123 → 返回单个资源', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ PATCH 更新、DELETE 删除该资源，构成 RESTful 风格的单资源端点。', 'info');
        codeHL([10, 14]);
        if ($('dy-patch')) { $('dy-patch').innerHTML = 'PATCH：更新 id=123 → 200 updated'; $('dy-patch').style.color = 'var(--blue)'; }
        if ($('dy-delete')) { $('dy-delete').innerHTML = 'DELETE：删除 id=123 → 200 deleted'; $('dy-delete').style.color = 'var(--pink)'; }
        adStatus('同一 [pid] 端点：GET / PATCH / DELETE 按 method 分流', 'var(--blue)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 按资源分目录组织端点：index.js 管列表/创建，[pid].js 管单资源。', 'success');
        codeHL([18, 20]);
        adGlow('dy-handler', false);
        if ($('dy-tree')) $('dy-tree').innerHTML = 'pages/api/products/<br>├─ index.js&nbsp;&nbsp;→ /api/products <span style="color:var(--text-muted)">（列表 / 创建）</span><br>└─ [pid].js&nbsp;&nbsp;→ /api/products/123 <span style="color:var(--text-muted)">（单资源增删改查）</span>';
        adStatus('RESTful 文件组织：index.js（集合）+ [pid].js（单资源）', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 演示完成：动态段 → req.query 取参 → 按 method 操作 → 目录化组织端点。', 'success');
        adStatus('✓ 动态 API 路由 & RESTful 文件组织', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M11-06 MongoDB 连接与查询 ====================
Simulators.mongodbConnect = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== MongoDB 连接与查询 =====', 'info');
    explain('用 MongoClient 在 API 路由内连接数据库，取 collection 执行查询，用完关闭连接。', 'info');
    setMetrics('0', 'connect→query→close', 'MongoDB');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:8px">
            <div id="mc-api" style="border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">🗄️ API 路由内（服务端）· 数据库交互流水线</div>
                <div style="padding:12px;display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap">
                    <div id="mc-step-1" style="flex:1;min-width:120px;border:1px solid var(--border);border-radius:8px;padding:9px;text-align:center;font-size:11px;color:var(--text-dim);transition:all .3s">① connect<br><span style="font-size:10px;color:var(--text-muted)">建立连接</span></div>
                    <div style="color:var(--text-muted)">→</div>
                    <div id="mc-step-2" style="flex:1;min-width:120px;border:1px solid var(--border);border-radius:8px;padding:9px;text-align:center;font-size:11px;color:var(--text-dim);transition:all .3s">② db / collection<br><span style="font-size:10px;color:var(--text-muted)">选库选集合</span></div>
                    <div style="color:var(--text-muted)">→</div>
                    <div id="mc-step-3" style="flex:1;min-width:120px;border:1px solid var(--border);border-radius:8px;padding:9px;text-align:center;font-size:11px;color:var(--text-dim);transition:all .3s">③ find().toArray()<br><span style="font-size:10px;color:var(--text-muted)">查询</span></div>
                    <div style="color:var(--text-muted)">→</div>
                    <div id="mc-step-4" style="flex:1;min-width:120px;border:1px solid var(--border);border-radius:8px;padding:9px;text-align:center;font-size:11px;color:var(--text-dim);transition:all .3s">④ close<br><span style="font-size:10px;color:var(--text-muted)">关闭连接</span></div>
                </div>
            </div>
            <div id="mc-db" style="border:1px solid var(--green);border-radius:10px;padding:10px;display:flex;align-items:center;gap:10px;transition:all .3s">
                <div style="font-size:22px">🍃</div>
                <div style="flex:1">
                    <div style="font-size:12px;color:var(--green);font-weight:bold">MongoDB（Atlas 云 / 本地）</div>
                    <div id="mc-db-state" style="font-size:11px;color:var(--text-muted)">连接状态：未连接</div>
                </div>
                <div id="mc-db-docs" style="font-size:11px;color:var(--text-dim);font-family:var(--mono)">collection: emails</div>
            </div>
            ${adStatusBar('演示一次完整的数据库交互…')}
        </div>`);

    const mcLight = (id, color) => {
        const el = $(id);
        if (el) { el.style.borderColor = color; el.style.color = color; el.style.background = 'rgba(255,255,255,.04)'; }
    };

    State.setTimeout(() => {
        explain('① 顶部 import { MongoClient }，用连接字符串建立到 MongoDB 的连接。', 'info');
        codeHL([2, 7]);
        adGlow('mc-api', true, 'rgba(0,229,255,.35)');
        mcLight('mc-step-1', 'var(--blue)');
        if ($('mc-db-state')) { $('mc-db-state').innerHTML = '连接状态：握手中…'; $('mc-db-state').style.color = 'var(--yellow)'; }
        adStatus('await MongoClient.connect(连接字符串) → 建立连接', 'var(--blue)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 连接成功后 client.db() 选数据库，再 .collection("emails") 选集合。', 'info');
        codeHL([11, 12]);
        mcLight('mc-step-2', 'var(--purple)');
        if ($('mc-db-state')) { $('mc-db-state').innerHTML = '连接状态：已连接 ✅'; $('mc-db-state').style.color = 'var(--green)'; }
        if ($('mc-db')) $('mc-db').style.boxShadow = '0 0 18px rgba(34,197,94,.3)';
        adStatus('const db = client.db(); db.collection("emails")', 'var(--purple)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 执行 find().toArray()：把集合里的文档读成一个数组返回。', 'success');
        codeHL(15);
        mcLight('mc-step-3', 'var(--green)');
        if ($('mc-db-docs')) { $('mc-db-docs').innerHTML = '→ ' + adBadge('[ {...}, {...} ]'); }
        adStatus('const documents = await collection.find().toArray()', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 用完务必 client.close() 关闭连接，避免连接泄漏。', 'warn');
        codeHL(18);
        mcLight('mc-step-4', 'var(--pink)');
        if ($('mc-db-state')) { $('mc-db-state').innerHTML = '连接状态：已关闭'; $('mc-db-state').style.color = 'var(--text-muted)'; }
        if ($('mc-db')) $('mc-db').style.boxShadow = 'none';
        adStatus('client.close() → 释放数据库连接资源', 'var(--yellow)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 最后用 res.status(200).json() 把查到的文档作为响应返回前端。', 'info');
        codeHL(20);
        adGlow('mc-api', false);
        adStatus('res.status(200).json({ emails: documents })', 'var(--blue)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 流水线固定：connect → db/collection → find → close → 返回 json。', 'success');
        adStatus('✓ 演示完成：API 路由内的 MongoDB 连接与查询', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M11-07 插入/读取数据 & 错误处理 ====================
Simulators.mongodbCrud = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 插入/读取数据 & 错误处理 =====', 'info');
    explain('用 insertOne 写入、find().toArray() 读取，并对连接与操作做 try/catch + 状态码。', 'info');
    setMetrics('0', 'insertOne / find', 'try/catch');

    viz(`
        <div style="display:flex;flex-direction:column;gap:12px;padding:8px">
            <div style="display:flex;gap:10px;align-items:stretch">
                <div id="cr-conn" style="flex:1;border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(168,85,247,.15);color:var(--purple);text-align:center;padding:7px;font-size:12px;font-weight:bold">🔌 连接（try/catch）</div>
                    <div id="cr-conn-body" style="padding:10px;font-size:11px;color:var(--text-dim);min-height:50px">await MongoClient.connect(...)</div>
                </div>
                <div id="cr-op" style="flex:1.3;border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(34,197,94,.14);color:var(--green);text-align:center;padding:7px;font-size:12px;font-weight:bold">📝 写入 / 读取操作</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px;font-size:11px;color:var(--text-dim)">
                        <div id="cr-write" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px">POST：insertOne(doc) → —</div>
                        <div id="cr-read" style="background:rgba(0,0,0,.25);border-radius:6px;padding:8px">GET：find().toArray() → —</div>
                    </div>
                </div>
            </div>
            <div id="cr-resp" style="border:1px dashed var(--border);border-radius:8px;padding:10px;font-size:11px;color:var(--text-muted);font-family:var(--mono)">响应状态码：—</div>
            ${adStatusBar('演示增/查 + 健壮的错误处理…')}
        </div>`);

    State.setTimeout(() => {
        explain('① 连接放进 try/catch：一旦连不上，立即 res.status(500) 并 return，不再往下走。', 'warn');
        codeHL([6, 11]);
        adGlow('cr-conn', true, 'rgba(168,85,247,.35)');
        if ($('cr-conn-body')) { $('cr-conn-body').innerHTML = 'try { connect } catch → 500 + return ✅'; $('cr-conn-body').style.color = 'var(--purple)'; }
        if ($('cr-resp')) { $('cr-resp').innerHTML = '连接失败分支：res.status(500).json({ message:"连接数据库失败" })'; $('cr-resp').style.color = 'var(--yellow)'; }
        adStatus('连接失败要尽早拦截：500 + return（防止后续崩溃）', 'var(--yellow)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② POST 写入：组装文档后用 insertOne(doc) 插入一条记录。', 'success');
        codeHL([16, 17]);
        adGlow('cr-conn', false);
        adGlow('cr-op', true, 'rgba(34,197,94,.35)');
        if ($('cr-write')) { $('cr-write').innerHTML = 'POST：insertOne(' + adBadge('{ email, text }') + ') ✅'; $('cr-write').style.color = 'var(--green)'; }
        adStatus('db.collection("feedback").insertOne(newDoc)', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 写入也包 try/catch：插入失败则关闭连接、返回 500，避免连接悬挂。', 'warn');
        codeHL([19, 24]);
        if ($('cr-write')) $('cr-write').innerHTML += '<div style="margin-top:4px;color:var(--text-muted)">失败 → close() + 500 + return</div>';
        adStatus('插入失败：client.close() → res.status(500) → return', 'var(--yellow)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 成功则返回 201 与新文档；GET 读取分支用 find().toArray() 取全部数据。', 'success');
        codeHL([26, 31]);
        if ($('cr-write')) $('cr-write').innerHTML = 'POST 成功：201 ' + adBadge('{ message, feedback }');
        if ($('cr-read')) { $('cr-read').innerHTML = 'GET：find().toArray() → 200 ' + adBadge('{ feedbacks }', 'var(--blue)'); $('cr-read').style.color = 'var(--blue)'; }
        if ($('cr-resp')) { $('cr-resp').innerHTML = '成功响应：POST 201 / GET 200'; $('cr-resp').style.color = 'var(--green)'; }
        adStatus('写入成功 201；读取成功 200（各自的状态码语义）', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 无论走哪条分支，结束前都要 client.close() 关闭连接。', 'info');
        codeHL([36, 37]);
        adGlow('cr-op', false);
        adStatus('最后统一 client.close()：每条路径都释放连接', 'var(--blue)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 健壮性要点：连接/操作各自 try/catch、对应状态码、所有分支都关闭连接。', 'success');
        adStatus('✓ 演示完成：insertOne / find + 错误处理 + 状态码', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};
