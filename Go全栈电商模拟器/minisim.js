/**
 * 小模拟器集合（前置知识用）—— Go 全栈电商实战
 *
 * 每个前置知识对应一个函数，函数名与 data.js 中 PREREQUISITE_DATA 的 sim 字段一致：
 *   开发环境：goInstall / ideSetupGo / stripeAccount / mariadbSetup
 *   Go 预备：goSyntax / structMethod / errPattern / goInterfacePre
 *   Web/支付：httpCycle / jsonApi / clientSecret / bcryptPre
 *
 * 函数接收 container DOM，渲染交互式动画演示（点击按钮触发分步动画）。
 * minisim 内允许使用裸 setTimeout（check.py 对本文件放行），保持简洁。
 */

const MiniSimulators = {};

function miniWrap(html, actions = '') {
    return `<div class="mini-sim">${html}${actions ? `<div class="mini-actions">${actions}</div>` : ''}</div>`;
}

function miniBall(container, opts = {}) {
    if (!container) return;
    const b = document.createElement('div');
    b.className = 'mini-ball';
    b.textContent = opts.label || '•';
    b.style.background = opts.color || 'var(--blue)';
    b.style.color = opts.text || '#000';
    b.style.setProperty('--dur', opts.dur || '1s');
    b.style.top = opts.top !== undefined ? opts.top : '50%';
    b.style.transform = 'translateY(-50%)';
    container.appendChild(b);
    setTimeout(() => b.remove(), parseFloat((opts.dur || '1s').replace('s', '')) * 1000);
    return b;
}

function miniSet(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

function miniHtml(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
}

// ==================== 安装 Go ====================
MiniSimulators.goInstall = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">安装 Go SDK 后，<b>go</b> 命令就绪，用 <b>go version</b> 验证、用 <b>go mod</b> 管理依赖。</p>
        <div class="mini-stage" id="gi-stage">
            <div id="gi-steps" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="gi-result">点「安装」看 Go 工具链就位过程</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._giRun()">▶ 安装并验证</button>`);
};
MiniSimulators._giRun = function() {
    const steps = [
        { t: '下载 go.dev 安装包并安装', c: 'var(--blue)' },
        { t: '$ go version → go1.2x 已就绪', c: 'var(--green)' },
        { t: '$ go mod init myapp → 生成 go.mod', c: 'var(--green)' }
    ];
    const box = document.getElementById('gi-steps');
    if (box) box.innerHTML = '';
    steps.forEach((s, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${s.c};border-radius:0 4px 4px 0;padding:6px 10px;color:${s.c}`;
        e.textContent = s.t;
        box.appendChild(e);
        miniSet('gi-result', s.t);
    }, i * 700));
};

// ==================== IDE 配置 ====================
MiniSimulators.ideSetupGo = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">用 VS Code / GoLand 写 Go，装上 Go 插件获得补全、跳转；模板扩展给 .gohtml 高亮。</p>
        <div class="mini-stage" id="ide-stage">
            <div id="ide-list" style="display:flex;flex-direction:column;gap:5px"></div>
        </div>
        <div class="mini-result" id="ide-result">点「列出」查看推荐配置</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._ideList()">▶ 列出配置</button>`);
};
MiniSimulators._ideList = function() {
    const items = [
        { n: 'VS Code + Go 插件', d: '免费、轻量，补全/调试齐全', c: 'var(--blue)' },
        { n: 'GoLand', d: 'JetBrains 专业 Go IDE', c: 'var(--purple)' },
        { n: 'gopls', d: 'Go 官方语言服务器（智能提示）', c: 'var(--green)' },
        { n: 'gohtml 模板扩展', d: '给 Go 模板语法高亮', c: 'var(--yellow)' }
    ];
    const box = document.getElementById('ide-list');
    if (box) box.innerHTML = '';
    items.forEach((it, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${it.c};border-radius:0 4px 4px 0;padding:6px 10px;font-size:11px`;
        e.innerHTML = `<b style="color:${it.c}">${it.n}</b> — ${it.d}`;
        box.appendChild(e);
        miniSet('ide-result', `${it.n}：${it.d}`);
    }, i * 500));
};

// ==================== Stripe 账号 ====================
MiniSimulators.stripeAccount = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">注册免费 Stripe 账号，在测试模式拿一对密钥：<b>可发布密钥 pk_</b> 与 <b>私密密钥 sk_</b>。</p>
        <div class="mini-stage" id="sa-stage">
            <div style="display:flex;flex-direction:column;gap:8px">
                <div id="sa-pk" style="border:1px solid var(--border);border-radius:6px;padding:8px 10px;font-family:var(--mono);font-size:12px;color:var(--text-muted)">pk_test_… <span style="color:var(--text-dim)">（前端用）</span></div>
                <div id="sa-sk" style="border:1px solid var(--border);border-radius:6px;padding:8px 10px;font-family:var(--mono);font-size:12px;color:var(--text-muted)">sk_test_… <span style="color:var(--text-dim)">（后端用）</span></div>
            </div>
        </div>
        <div class="mini-result" id="sa-result">点「拿密钥」看测试密钥分工</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._saGet()">▶ 拿测试密钥</button>`);
};
MiniSimulators._saGet = function() {
    setTimeout(() => {
        const pk = document.getElementById('sa-pk');
        if (pk) { pk.style.borderColor = 'var(--blue)'; pk.style.color = 'var(--blue)'; pk.classList.add('node-flash'); }
        miniSet('sa-result', '可发布密钥 pk_ → 安全下发前端，用于初始化 stripe.js');
    }, 300);
    setTimeout(() => {
        const sk = document.getElementById('sa-sk');
        if (sk) { sk.style.borderColor = 'var(--pink)'; sk.style.color = 'var(--pink)'; sk.classList.add('node-flash'); }
        miniSet('sa-result', '私密密钥 sk_ → 只留后端，绝不下发浏览器');
    }, 1100);
};

// ==================== MariaDB 与 make ====================
MiniSimulators.mariadbSetup = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">装 MariaDB 做数据库、装可视化客户端管表，再装 <b>make</b> 用 Makefile 一键编译运行。</p>
        <div class="mini-stage" id="mb-stage">
            <div id="mb-list" style="display:flex;flex-direction:column;gap:5px"></div>
        </div>
        <div class="mini-result" id="mb-result">点「准备」看后端环境就位</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._mbRun()">▶ 准备环境</button>`);
};
MiniSimulators._mbRun = function() {
    const items = [
        { n: 'MariaDB', d: '开源关系型数据库，存 widgets/orders…', c: 'var(--green)' },
        { n: '数据库客户端', d: 'TablePlus / Beekeeper 等可视化管表', c: 'var(--blue)' },
        { n: 'make', d: '执行 Makefile 目标：build / start / stop', c: 'var(--yellow)' }
    ];
    const box = document.getElementById('mb-list');
    if (box) box.innerHTML = '';
    items.forEach((it, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${it.c};border-radius:0 4px 4px 0;padding:6px 10px;font-size:11px`;
        e.innerHTML = `<b style="color:${it.c}">${it.n}</b> — ${it.d}`;
        box.appendChild(e);
        miniSet('mb-result', `${it.n}：${it.d}`);
    }, i * 600));
};

// ==================== Go 基本语法 ====================
MiniSimulators.goSyntax = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">Go 是强类型语言：<b>:=</b> 短声明自动推导类型，行尾分号可省，未用变量会报错。</p>
        <div class="mini-stage" id="gs-stage">
            <div id="gs-code" style="font-family:var(--mono);font-size:12px;line-height:1.9">
                <div id="gs-l1">name := "Widget"</div>
                <div id="gs-l2">price := 1000</div>
                <div id="gs-l3">var inStock bool</div>
            </div>
            <div id="gs-types" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--yellow)">推导类型：—</div>
        </div>
        <div class="mini-result" id="gs-result">点「推导」看 := 如何自动定类型</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._gsRun()">▶ 类型推导</button>`);
};
MiniSimulators._gsRun = function() {
    const lines = [
        { id: 'gs-l1', t: 'name → string（由 "Widget" 推导）' },
        { id: 'gs-l2', t: 'price → int（由 1000 推导）' },
        { id: 'gs-l3', t: 'inStock → bool，零值 false' }
    ];
    ['gs-l1', 'gs-l2', 'gs-l3'].forEach(id => { const e = document.getElementById(id); if (e) e.style.background = 'transparent'; });
    lines.forEach((ln, i) => setTimeout(() => {
        const e = document.getElementById(ln.id);
        if (e) { e.style.background = 'rgba(0,229,255,.2)'; }
        miniSet('gs-types', '推导类型：' + ln.t);
        miniSet('gs-result', ln.t);
    }, i * 800));
};

// ==================== 结构体与方法 ====================
MiniSimulators.structMethod = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">struct 把字段打包成类型；方法用<b>接收者</b> (app *application) 绑定到类型上。</p>
        <div class="mini-stage" id="sm-stage">
            <div id="sm-box" style="border:1px solid var(--purple);border-radius:8px;padding:10px">
                <div style="color:var(--purple);font-size:12px;text-align:center;margin-bottom:6px">type Widget struct</div>
                <div id="sm-fields" style="font-family:var(--mono);font-size:11px;color:var(--text-dim)">Name string，Price int</div>
            </div>
            <div id="sm-method" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">方法：等待绑定…</div>
        </div>
        <div class="mini-result" id="sm-result">点「绑定方法」看接收者如何挂方法</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._smBind()">▶ 绑定方法</button>`);
};
MiniSimulators._smBind = function() {
    setTimeout(() => {
        const b = document.getElementById('sm-box'); if (b) b.classList.add('node-flash');
        miniSet('sm-result', 'struct Widget：Name、Price 两个字段打包成一个类型');
    }, 300);
    setTimeout(() => {
        miniHtml('sm-method', '方法：<b style="color:var(--green)">func (w Widget) Display() string</b>');
        miniSet('sm-result', '(w Widget) 是接收者：Display 方法挂到了 Widget 上');
    }, 1100);
};

// ==================== 错误处理惯例 ====================
MiniSimulators.errPattern = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">Go 函数惯用 <b>(value, error)</b> 双返回；调用后立刻 <b>if err != nil</b> 检查。</p>
        <div class="mini-stage" id="ep-stage">
            <div style="font-family:var(--mono);font-size:12px;color:var(--text-dim);text-align:center;margin-bottom:8px">w, err := app.DB.GetWidget(1)</div>
            <div id="ep-branch" style="display:flex;gap:8px"></div>
        </div>
        <div class="mini-result" id="ep-result">点「检查」看错误分流</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._epRun()">▶ if err != nil</button>`);
};
MiniSimulators._epRun = function() {
    const box = document.getElementById('ep-branch');
    if (box) box.innerHTML = '';
    const branches = [
        { t: 'err != nil → 处理错误并 return', c: 'var(--pink)' },
        { t: 'err == nil → 继续用 w（widget）', c: 'var(--green)' }
    ];
    branches.forEach((br, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px solid ${br.c};border-radius:6px;padding:8px;font-size:11px;color:${br.c}`;
        e.textContent = br.t;
        box.appendChild(e);
        miniSet('ep-result', br.t);
    }, i * 800));
};

// ==================== 接口 ====================
MiniSimulators.goInterfacePre = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">接口是方法集合，类型只要实现了这些方法就<b>隐式满足</b>该接口，无需声明。</p>
        <div class="mini-stage" id="gip-stage">
            <div style="text-align:center;font-family:var(--mono);font-size:12px;color:var(--blue);margin-bottom:8px">type Notifier interface { Send() error }</div>
            <div id="gip-impls" style="display:flex;gap:8px;justify-content:center"></div>
        </div>
        <div class="mini-result" id="gip-result">点「实现」看谁满足了接口</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._gipRun()">▶ 隐式实现</button>`);
};
MiniSimulators._gipRun = function() {
    const impls = [{ t: 'EmailSender', c: 'var(--green)' }, { t: 'SMSSender', c: 'var(--blue)' }];
    const box = document.getElementById('gip-impls');
    if (box) box.innerHTML = '';
    impls.forEach((im, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'bounce-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border:1px solid ${im.c};border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:11px;color:${im.c}`;
        e.textContent = im.t + ".Send()";
        box.appendChild(e);
        miniSet('gip-result', `${im.t} 实现了 Send() → 自动满足 Notifier 接口`);
    }, i * 700));
};

// ==================== HTTP 请求-响应 ====================
MiniSimulators.httpCycle = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">Web 的基本循环：客户端发<b>请求</b>，服务端处理后回<b>响应</b>。</p>
        <div class="mini-stage" id="hc-stage">
            <div style="display:flex;justify-content:space-between;align-items:center;height:70px">
                <div id="hc-client" style="text-align:center;font-size:12px">💻<br>浏览器</div>
                <div id="hc-pipe" style="flex:1;height:30px;position:relative;margin:0 10px;border-bottom:1px dashed var(--border)"></div>
                <div id="hc-server" style="text-align:center;font-size:12px">🖥️<br>服务端</div>
            </div>
        </div>
        <div class="mini-result" id="hc-result">点「发请求」看一次完整往返</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._hcRun()">▶ 请求-响应</button>`);
};
MiniSimulators._hcRun = function() {
    setTimeout(() => {
        miniBall(document.getElementById('hc-pipe'), { label: 'GET', color: 'var(--blue)', dur: '0.9s', top: '50%' });
        miniSet('hc-result', '① 浏览器 → 服务端：GET /widget/1 请求');
    }, 300);
    setTimeout(() => {
        miniBall(document.getElementById('hc-pipe'), { label: '200', color: 'var(--green)', dur: '0.9s', top: '50%' });
        miniSet('hc-result', '② 服务端 → 浏览器：200 OK + HTML 响应');
    }, 1400);
};

// ==================== JSON API ====================
MiniSimulators.jsonApi = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">前后端用 <b>JSON</b> 交换数据：前端发 JSON 请求体，后端回 JSON 响应。</p>
        <div class="mini-stage" id="ja-stage">
            <div id="ja-json" style="font-family:var(--mono);font-size:11px;color:var(--text-dim);background:rgba(0,0,0,.4);border-radius:6px;padding:10px;min-height:54px">等待请求…</div>
        </div>
        <div class="mini-result" id="ja-result">点「调用」看 JSON 往返</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._jaRun()">▶ 调用 API</button>`);
};
MiniSimulators._jaRun = function() {
    setTimeout(() => {
        miniHtml('ja-json', '<span style="color:var(--blue)">→ 请求体</span><br>{ "amount": "1000", "currency": "cad" }');
        miniSet('ja-result', '① 前端 POST JSON：金额 + 货币');
    }, 300);
    setTimeout(() => {
        miniHtml('ja-json', '<span style="color:var(--green)">← 响应体</span><br>{ "error": false, "client_secret": "pi_…_secret" }');
        miniSet('ja-result', '② 后端回 JSON：error + client_secret');
    }, 1300);
};

// ==================== client_secret ====================
MiniSimulators.clientSecret = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>client_secret</b> 是 Stripe 为本次支付下发的临时凭证，前端用它确认扣款。</p>
        <div class="mini-stage" id="cs-stage">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;text-align:center">
                <div id="cs-be" style="flex:1">🖥️<br>后端(私钥)</div>
                <div id="cs-pipe" style="flex:1.2;height:30px;position:relative;margin:0 8px;border-bottom:1px dashed var(--border)"></div>
                <div id="cs-fe" style="flex:1">💻<br>前端</div>
                <div id="cs-pipe2" style="flex:1.2;height:30px;position:relative;margin:0 8px;border-bottom:1px dashed var(--border)"></div>
                <div id="cs-stripe" style="flex:1">💳<br>Stripe</div>
            </div>
        </div>
        <div class="mini-result" id="cs-result">点「演示」看 client_secret 的用法</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._csRun()">▶ 用凭证扣款</button>`);
};
MiniSimulators._csRun = function() {
    setTimeout(() => {
        miniBall(document.getElementById('cs-pipe'), { label: 'secret', color: 'var(--green)', dur: '0.9s', top: '50%' });
        miniSet('cs-result', '① 后端创建 PaymentIntent，把 client_secret 回给前端');
    }, 300);
    setTimeout(() => {
        miniBall(document.getElementById('cs-pipe2'), { label: '确认', color: 'var(--blue)', dur: '0.9s', top: '50%' });
        miniSet('cs-result', '② 前端用 client_secret + 卡 confirmCardPayment 扣款');
    }, 1300);
};

// ==================== bcrypt 哈希 ====================
MiniSimulators.bcryptPre = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>bcrypt</b> 是单向加盐哈希：只能正向算、不能反推明文，用来安全存储密码。</p>
        <div class="mini-stage" id="bc-stage">
            <div style="display:flex;align-items:center;justify-content:space-around;gap:8px;height:70px">
                <div id="bc-pw" style="background:rgba(0,229,255,.15);border-radius:8px;padding:10px 14px;font-family:var(--mono);font-size:13px;color:var(--blue)">"secret"</div>
                <div id="bc-arrow" style="font-size:18px;color:var(--text-muted)">→ 🧂 →</div>
                <div id="bc-hash" style="background:rgba(0,0,0,.3);border-radius:8px;padding:10px 14px;font-family:var(--mono);font-size:12px;color:var(--text-muted)">?</div>
            </div>
        </div>
        <div class="mini-result" id="bc-result">点「哈希」看密码如何安全存储</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._bcRun()">▶ 加盐哈希</button>
       <button class="btn-mini-action" onclick="MiniSimulators._bcCheck()">▶ 登录比对</button>`);
};
MiniSimulators._bcRun = function() {
    const h = document.getElementById('bc-hash');
    if (h) { h.textContent = '$2a$12$N9qo…'; h.style.color = 'var(--green)'; h.classList.add('node-flash'); }
    miniSet('bc-result', 'GenerateFromPassword 加盐哈希 → 库里只存这串，反推不出 "secret"');
};
MiniSimulators._bcCheck = function() {
    miniSet('bc-result', 'CompareHashAndPassword：用库里哈希的盐重算明文再比对，匹配即放行');
    const p = document.getElementById('bc-pw'); if (p) p.classList.add('node-flash');
};



/* ============================================================
 * 前置知识·模块速览小模拟（59 个，覆盖全部正课知识点）
 * 由 _pre_a/_pre_b/_pre_c 合并而来，函数名与 data.js 的 sim 字段一致。
 * ============================================================ */
/* ============================================================
 * 前置知识补充小模拟（Go 全栈电商模拟器）
 * 每个函数挂在全局 MiniSimulators 上，container 内渲染交互式小动画。
 * 唯一前缀 pa1- ~ pa23-，避免元素 id 冲突。
 * ============================================================ */

/* ========== 模块一 Go 基础 ========== */

// 变量、类型与零值
MiniSimulators.preGoVarType = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：Go 用 <b>var name type</b> 显式声明，或用 <b>:=</b> 短声明让编译器推断类型；只声明不赋值时，变量自动取该类型的「零值」。<br><b>有什么用</b>：零值机制让 int 取 0、string 取 ""、bool 取 false、指针/接口取 nil，省去手动初始化，电商里 cart 数量、订单状态等字段天然有安全默认值。</p>
        <div class="mini-stage" id="pa1-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.8">
                <div>var qty int        <span style="color:var(--text-muted)">// 零值 0</span></div>
                <div>var name string    <span style="color:var(--text-muted)">// 零值 ""</span></div>
                <div>var paid bool      <span style="color:var(--text-muted)">// 零值 false</span></div>
                <div>price := 19.99     <span style="color:var(--text-muted)">// := 推断为 float64</span></div>
            </div>
            <div id="pa1-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa1-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preGoVarType步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preGoVarType步骤 = function() {
    const steps = [
        { t: 'var qty int → 未赋值，取零值 0', c: 'var(--blue)' },
        { t: 'var name string → 取零值 ""（空串）', c: 'var(--blue)' },
        { t: 'var paid bool → 取零值 false', c: 'var(--yellow)' },
        { t: 'price := 19.99 → := 推断为 float64', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa1-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa1-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

// 函数与多返回值
MiniSimulators.preGoFunc = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：Go 函数能一次返回多个值，最惯用的形式是同时返回 <b>(结果, error)</b>，把业务数据与可能的错误一起交回调用方。<br><b>有什么用</b>：查数据库、解析金额、调用 Stripe 都遵循 <b>data, err := xxx()</b> 模式，调用方先看 err 再用 data，错误无处可藏。</p>
        <div class="mini-stage" id="pa2-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.8">
                <div>func GetWidget(id int) (Widget, error) {</div>
                <div>&nbsp;&nbsp;...</div>
                <div>&nbsp;&nbsp;return w, nil</div>
                <div>}</div>
                <div>w, err := GetWidget(1)</div>
            </div>
            <div id="pa2-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa2-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preGoFunc步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preGoFunc步骤 = function() {
    const steps = [
        { t: '调用 GetWidget(1)，进入函数体', c: 'var(--blue)' },
        { t: '查询成功 → return widget, nil', c: 'var(--green)' },
        { t: '接收两个值：w 拿到数据，err == nil', c: 'var(--green)' },
        { t: '若查询失败 → return Widget{}, err', c: 'var(--pink)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa2-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa2-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

// 结构体 struct
MiniSimulators.preGoStruct = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：struct 把多个字段打包成一个自定义类型，是 Go 描述数据的核心方式。<br><b>有什么用</b>：电商里 Widget（商品）、Order（订单）、User（用户）都是 struct，字段对应数据库列，承载整套数据模型。</p>
        <div class="mini-stage" id="pa3-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.7;border:1px solid var(--border);border-radius:6px;padding:8px">
                <div style="color:var(--purple)">type Widget struct {</div>
                <div>&nbsp;&nbsp;ID&nbsp;&nbsp;&nbsp;&nbsp;int</div>
                <div>&nbsp;&nbsp;Name&nbsp;&nbsp;string</div>
                <div>&nbsp;&nbsp;Price int</div>
                <div style="color:var(--purple)">}</div>
            </div>
            <div id="pa3-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa3-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preGoStruct步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preGoStruct步骤 = function() {
    const steps = [
        { t: '定义 type Widget struct{...}', c: 'var(--purple)' },
        { t: 'w := Widget{ID:1, Name:"相机", Price:1000}', c: 'var(--blue)' },
        { t: '访问字段 w.Name → "相机"', c: 'var(--green)' },
        { t: '一个 struct = 一行数据模型', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa3-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa3-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

// 切片 slice
MiniSimulators.preGoSlice = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：slice 是基于底层数组的动态序列，长度可变，用 <b>append</b> 追加元素自动增长。<br><b>有什么用</b>：数据库查出的一批商品、一组订单都用 <b>[]Widget</b> 这样的切片承载，遍历后渲染到页面。</p>
        <div class="mini-stage" id="pa4-stage">
            <div id="pa4-arr" style="display:flex;gap:4px;font-family:var(--mono);font-size:11px">
                <span style="border:1px solid var(--border);padding:4px 8px;border-radius:4px">w0</span>
                <span style="border:1px solid var(--border);padding:4px 8px;border-radius:4px">w1</span>
            </div>
            <div id="pa4-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa4-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preGoSlice步骤()">▶ append 演示</button></div>
    </div>`;
};
MiniSimulators._preGoSlice步骤 = function() {
    const steps = [
        { t: 'widgets := []Widget{w0, w1}，len=2', c: 'var(--blue)', n: 2 },
        { t: 'append(widgets, w2) → 追加一个', c: 'var(--green)', n: 3 },
        { t: 'append(widgets, w3) → 容量不够则扩容', c: 'var(--yellow)', n: 4 },
        { t: 'for range widgets 遍历渲染列表', c: 'var(--green)', n: 4 }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa4-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa4-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const arr = document.getElementById('pa4-arr');
        if (arr) {
            arr.innerHTML = '';
            for (let k = 0; k < s.n; k++) {
                const cell = document.createElement('span');
                cell.textContent = 'w' + k;
                cell.style.cssText = 'border:1px solid var(--border);padding:4px 8px;border-radius:4px;color:' + s.c;
                arr.appendChild(cell);
            }
        }
    }, i * 700));
};

// map 映射
MiniSimulators.preGoMap = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：map 是键值对集合，按 key 平均 O(1) 查找，用 <b>map[string]any</b> 这类写法声明。<br><b>有什么用</b>：传给模板的数据包、JSON 解码后的对象、配置项都常用 map 装载，按字段名取值非常方便。</p>
        <div class="mini-stage" id="pa5-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.7;border:1px solid var(--border);border-radius:6px;padding:8px">
                <div>data := map[string]any{</div>
                <div>&nbsp;&nbsp;"widget": w,</div>
                <div>&nbsp;&nbsp;"total":&nbsp; 1999,</div>
                <div>}</div>
            </div>
            <div id="pa5-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa5-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preGoMap步骤()">▶ 查找演示</button></div>
    </div>`;
};
MiniSimulators._preGoMap步骤 = function() {
    const steps = [
        { t: '声明 data := map[string]any{...}', c: 'var(--blue)' },
        { t: 'data["widget"] → 直接命中对应值', c: 'var(--green)' },
        { t: 'v, ok := data["x"] → ok 判断键是否存在', c: 'var(--yellow)' },
        { t: '查找近似 O(1)，模板/JSON 都靠它', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa5-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa5-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

// 指针
MiniSimulators.preGoPointer = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：指针保存变量的内存地址，<b>&</b> 取地址、<b>*</b> 解引用；指针接收者的方法能直接改原值。<br><b>有什么用</b>：handler 都挂在 <b>*application</b> 指针接收者上，共享同一份配置与连接池，修改即生效不复制副本。</p>
        <div class="mini-stage" id="pa6-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.8">
                <div>x := 10</div>
                <div>p := &amp;x        <span style="color:var(--text-muted)">// p 指向 x</span></div>
                <div>*p = 20        <span style="color:var(--text-muted)">// 改回 x</span></div>
            </div>
            <div id="pa6-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa6-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preGoPointer步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preGoPointer步骤 = function() {
    const steps = [
        { t: 'x := 10，x 的值为 10', c: 'var(--blue)' },
        { t: 'p := &x，p 保存 x 的地址', c: 'var(--purple)' },
        { t: '*p = 20，通过指针解引用写回', c: 'var(--yellow)' },
        { t: 'x 变为 20 → 指针改的是原值', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa6-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa6-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

// 接口
MiniSimulators.preGoInterface = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：接口是一组方法签名的集合；任何类型只要实现了这些方法，就「隐式」满足该接口，无需显式声明。<br><b>有什么用</b>：用接口抽象「能发邮件的东西」「能存数据的东西」，业务依赖接口而非具体实现，方便替换与测试，解耦各层。</p>
        <div class="mini-stage" id="pa7-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.7;border:1px solid var(--border);border-radius:6px;padding:8px">
                <div style="color:var(--purple)">type Mailer interface {</div>
                <div>&nbsp;&nbsp;Send(to, body string) error</div>
                <div style="color:var(--purple)">}</div>
            </div>
            <div id="pa7-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa7-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preGoInterface步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preGoInterface步骤 = function() {
    const steps = [
        { t: '定义接口 Mailer{ Send(...) error }', c: 'var(--purple)' },
        { t: 'SMTPMailer 实现了 Send 方法', c: 'var(--blue)' },
        { t: '它「隐式」满足 Mailer，无需 implements', c: 'var(--green)' },
        { t: '业务持有 Mailer，可换成 MockMailer 测试', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa7-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa7-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

// 方法
MiniSimulators.preGoMethod = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：方法是带「接收者」的函数，写成 <b>func (接收者 类型) 方法名()</b>，把行为绑定到类型上。<br><b>有什么用</b>：本项目把所有 HTTP handler 写成 <b>func (app *application) Home(w, r)</b>，让 handler 通过 app 共享数据库、模板缓存、配置。</p>
        <div class="mini-stage" id="pa8-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.8">
                <div>func (app *application) Home(</div>
                <div>&nbsp;&nbsp;w http.ResponseWriter,</div>
                <div>&nbsp;&nbsp;r *http.Request) {...}</div>
            </div>
            <div id="pa8-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa8-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preGoMethod步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preGoMethod步骤 = function() {
    const steps = [
        { t: '接收者 (app *application) 绑定方法', c: 'var(--purple)' },
        { t: 'Home 方法挂在 application 上', c: 'var(--blue)' },
        { t: '方法内可用 app.DB、app.templateCache', c: 'var(--green)' },
        { t: '路由把 app.Home 注册为 handler', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa8-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa8-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

// 错误处理
MiniSimulators.preGoError = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：Go 没有 try/catch，错误是普通返回值，靠 <b>if err != nil</b> 显式检查后立即处理。<br><b>有什么用</b>：每次查库、解析、调支付后都先判 err，出错就记录日志并向前端返回错误，保证失败不被静默吞掉。</p>
        <div class="mini-stage" id="pa9-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.8">
                <div>w, err := GetWidget(id)</div>
                <div style="color:var(--pink)">if err != nil {</div>
                <div>&nbsp;&nbsp;app.errorLog.Println(err)</div>
                <div>&nbsp;&nbsp;return</div>
                <div style="color:var(--pink)">}</div>
            </div>
            <div id="pa9-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa9-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preGoError步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preGoError步骤 = function() {
    const steps = [
        { t: '调用返回 (w, err) 两个值', c: 'var(--blue)' },
        { t: 'if err != nil → 进入错误分支', c: 'var(--pink)' },
        { t: '记录日志并 return，不再往下走', c: 'var(--yellow)' },
        { t: 'err == nil 时才安全使用 w', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa9-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa9-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

// goroutine 与 channel
MiniSimulators.preGoConcurrency = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：<b>go f()</b> 启动一个轻量协程并发执行，<b>channel</b> 在协程之间安全传递数据，用 <b>&lt;-</b> 收发。<br><b>有什么用</b>：后台异步发邮件、WebSocket 实时推送都基于 goroutine + channel，互不阻塞地处理并发连接。</p>
        <div class="mini-stage" id="pa10-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.8">
                <div>ch := make(chan string)</div>
                <div style="color:var(--purple)">go func(){ ch &lt;- "done" }()</div>
                <div>msg := &lt;-ch</div>
            </div>
            <div id="pa10-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa10-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preGoConcurrency步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preGoConcurrency步骤 = function() {
    const steps = [
        { t: 'make(chan string) 建立通道', c: 'var(--blue)' },
        { t: 'go func(){...} 启动并发协程', c: 'var(--purple)' },
        { t: '协程把 "done" 写入 ch', c: 'var(--yellow)' },
        { t: 'msg := <-ch 接收，主协程继续', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa10-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa10-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

// 包与 go mod
MiniSimulators.preGoModule = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：<b>package</b> 把相关代码组织成包，<b>go mod</b> 管理项目依赖，生成 <b>go.mod</b>（依赖清单）与 <b>go.sum</b>（校验和）。<br><b>有什么用</b>：用 go mod init 建模块、go get 拉取 stripe 等第三方库，团队拿到代码 go build 即可复现一致的依赖。</p>
        <div class="mini-stage" id="pa11-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.8">
                <div>$ go mod init myapp</div>
                <div>$ go get github.com/stripe/stripe-go</div>
                <div style="color:var(--text-muted)">→ go.mod / go.sum</div>
            </div>
            <div id="pa11-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa11-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preGoModule步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preGoModule步骤 = function() {
    const steps = [
        { t: 'go mod init myapp → 生成 go.mod', c: 'var(--blue)' },
        { t: 'go get stripe-go → 写入依赖与版本', c: 'var(--purple)' },
        { t: 'go.sum 记录校验和，防止被篡改', c: 'var(--yellow)' },
        { t: 'go build 按 go.mod 复现依赖', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa11-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa11-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

/* ========== 模块二 Web 基础 ========== */

// 开发环境搭建
MiniSimulators.preDevEnv = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：开发前先把工具链就位——Go SDK、IDE（VS Code/GoLand）、Stripe 测试账号、make 命令、MariaDB 数据库。<br><b>有什么用</b>：环境齐了才能编译运行、连库、调支付，是动手写电商项目的第一步前置准备。</p>
        <div class="mini-stage" id="pa12-stage">
            <div id="pa12-list" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px">
                <div>☐ Go SDK</div>
                <div>☐ IDE</div>
                <div>☐ Stripe 账号</div>
                <div>☐ make</div>
                <div>☐ MariaDB</div>
            </div>
            <div id="pa12-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa12-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preDevEnv步骤()">▶ 逐项就位</button></div>
    </div>`;
};
MiniSimulators._preDevEnv步骤 = function() {
    const items = ['Go SDK', 'IDE', 'Stripe 账号', 'make', 'MariaDB'];
    const steps = [
        { t: 'Go SDK 安装完成 ✓', c: 'var(--green)', n: 1 },
        { t: 'IDE 配置好 Go 插件 ✓', c: 'var(--green)', n: 2 },
        { t: 'Stripe 测试账号就绪 ✓', c: 'var(--green)', n: 3 },
        { t: 'make 命令可用 ✓', c: 'var(--green)', n: 4 },
        { t: 'MariaDB 启动，环境全就位 ✓', c: 'var(--blue)', n: 5 }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa12-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa12-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const list = document.getElementById('pa12-list');
        if (list) {
            list.innerHTML = '';
            for (let k = 0; k < items.length; k++) {
                const row = document.createElement('div');
                const done = k < s.n;
                row.textContent = (done ? '☑ ' : '☐ ') + items[k];
                row.style.color = done ? 'var(--green)' : 'var(--text-muted)';
                list.appendChild(row);
            }
        }
    }, i * 700));
};

// net/http 服务器
MiniSimulators.preHttpServer = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：Go 标准库 <b>net/http</b> 内置 HTTP 服务器，用 <b>HandleFunc</b> 绑定路径到处理函数，再用 <b>ListenAndServe</b> 监听端口。<br><b>有什么用</b>：几行代码就能起一个最简 Web 服务，是整个电商后端的运行基座，无需额外重型框架。</p>
        <div class="mini-stage" id="pa13-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.8">
                <div>http.HandleFunc("/", Home)</div>
                <div>http.ListenAndServe(":4000", nil)</div>
            </div>
            <div id="pa13-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa13-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preHttpServer步骤()">▶ 启动并请求</button></div>
    </div>`;
};
MiniSimulators._preHttpServer步骤 = function() {
    const steps = [
        { t: 'HandleFunc("/", Home) 注册处理函数', c: 'var(--blue)' },
        { t: 'ListenAndServe(":4000") 开始监听', c: 'var(--purple)' },
        { t: '浏览器 GET / → 命中 Home', c: 'var(--yellow)' },
        { t: 'Home 写回响应，200 OK', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa13-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa13-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

// 路由与 render
MiniSimulators.preRouting = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：用 <b>chi</b> 路由器把不同 URL 路径注册到各自的 handler，并抽出一个统一的 <b>render</b> 函数负责渲染页面。<br><b>有什么用</b>：路径分发清晰、中间件可叠加，render 把模板渲染逻辑集中一处，handler 只管准备数据。</p>
        <div class="mini-stage" id="pa14-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.8">
                <div>mux.Get("/", app.Home)</div>
                <div>mux.Get("/widget/{id}", app.Show)</div>
                <div style="color:var(--text-muted)">handler 内调用 app.render(...)</div>
            </div>
            <div id="pa14-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa14-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preRouting步骤()">▶ 路由演示</button></div>
    </div>`;
};
MiniSimulators._preRouting步骤 = function() {
    const steps = [
        { t: 'chi 注册 GET / → app.Home', c: 'var(--blue)' },
        { t: '请求 /widget/3 → 匹配 app.Show', c: 'var(--purple)' },
        { t: 'handler 准备好数据 data', c: 'var(--yellow)' },
        { t: 'app.render(w, "show", data) 统一渲染', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa14-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa14-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

// Go template
MiniSimulators.preTemplates = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：标准库 <b>html/template</b> 渲染 <b>.gohtml</b> 模板，用 base 基础模板做布局，子模板填内容，并把解析结果缓存进 templateCache。<br><b>有什么用</b>：自动 HTML 转义防 XSS，base+缓存让页面复用统一布局且无需每次重新解析，渲染更快更安全。</p>
        <div class="mini-stage" id="pa15-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.8">
                <div>{{define "base"}} ... {{end}}</div>
                <div>{{template "content" .}}</div>
                <div style="color:var(--text-muted)">→ templateCache["home.gohtml"]</div>
            </div>
            <div id="pa15-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa15-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preTemplates步骤()">▶ 渲染演示</button></div>
    </div>`;
};
MiniSimulators._preTemplates步骤 = function() {
    const steps = [
        { t: '解析 base 布局 + 子模板', c: 'var(--blue)' },
        { t: '存入 templateCache，避免重复解析', c: 'var(--purple)' },
        { t: 'render 传入 data，执行模板', c: 'var(--yellow)' },
        { t: '自动转义输出 HTML，安全返回', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa15-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa15-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

// 表单处理
MiniSimulators.preForms = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：前端用表单收集用户输入，但敏感的卡号等不直接交给自家表单，而是交给 <b>stripe.js</b> 托管的安全输入框处理。<br><b>有什么用</b>：普通字段（姓名、邮箱）走自家表单提交，卡号则被 Stripe 隔离，自家服务器拿不到原始卡号，降低合规与泄露风险。</p>
        <div class="mini-stage" id="pa16-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.8">
                <div>&lt;input name="email"&gt;   <span style="color:var(--text-muted)">// 自家表单</span></div>
                <div>&lt;div id="card-element"&gt; <span style="color:var(--text-muted)">// stripe.js 托管</span></div>
            </div>
            <div id="pa16-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa16-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preForms步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preForms步骤 = function() {
    const steps = [
        { t: '用户填写 email 等普通字段', c: 'var(--blue)' },
        { t: '卡号输入框由 stripe.js 接管', c: 'var(--purple)' },
        { t: '提交时 email 走自家表单', c: 'var(--yellow)' },
        { t: '卡号只发往 Stripe，不过自家服务器', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa16-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa16-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

// Makefile
MiniSimulators.preMakefile = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：Makefile 把常用命令封装成 <b>build</b>/<b>start</b>/<b>stop</b> 等目标，一条 <b>make start</b> 就能编译并运行。<br><b>有什么用</b>：免去记忆冗长的 go build 参数，团队用同一套命令编译、启动、停止服务，开发流程一致省心。</p>
        <div class="mini-stage" id="pa17-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.8">
                <div>build:</div>
                <div>&nbsp;&nbsp;go build -o app ./cmd/web</div>
                <div>start: build</div>
                <div>&nbsp;&nbsp;./app</div>
            </div>
            <div id="pa17-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa17-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preMakefile步骤()">▶ make start</button></div>
    </div>`;
};
MiniSimulators._preMakefile步骤 = function() {
    const steps = [
        { t: '$ make start', c: 'var(--blue)' },
        { t: '依赖 build → go build -o app', c: 'var(--purple)' },
        { t: '编译产物生成 ./app', c: 'var(--yellow)' },
        { t: '运行 ./app，服务启动', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa17-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa17-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

/* ========== 模块三 Stripe 支付 ========== */

// Stripe 架构与密钥
MiniSimulators.preStripeArch = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：Stripe 用两把密钥——<b>公钥</b>放前端用于初始化收款，<b>私钥</b>留后端用于创建支付意图；卡号全程由 Stripe 托管。<br><b>有什么用</b>：卡号不流经自家服务器，敏感数据交给 Stripe，大幅降低 PCI 合规负担与泄露风险。</p>
        <div class="mini-stage" id="pa18-stage">
            <div style="display:flex;gap:6px;align-items:center;font-family:var(--mono);font-size:11px;flex-wrap:wrap">
                <span style="border:1px solid var(--border);padding:4px 8px;border-radius:4px;color:var(--blue)">前端 公钥 pk_</span>
                <span style="color:var(--text-muted)">↔</span>
                <span style="border:1px solid var(--border);padding:4px 8px;border-radius:4px;color:var(--pink)">后端 私钥 sk_</span>
                <span style="color:var(--text-muted)">↔</span>
                <span style="border:1px solid var(--border);padding:4px 8px;border-radius:4px;color:var(--purple)">Stripe</span>
            </div>
            <div id="pa18-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa18-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preStripeArch步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preStripeArch步骤 = function() {
    const steps = [
        { t: '前端用公钥 pk_ 初始化 Stripe', c: 'var(--blue)' },
        { t: '后端用私钥 sk_ 创建支付意图', c: 'var(--pink)' },
        { t: '卡号直接发往 Stripe 托管', c: 'var(--purple)' },
        { t: '自家服务器从不接触原始卡号', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa18-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa18-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

// stripe.js 集成
MiniSimulators.preStripeJs = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：引入 <b>stripe.js</b> 后用 <b>Elements</b> 创建一个安全的卡号输入框（card element），挂载到页面指定 div，前端直连 Stripe。<br><b>有什么用</b>：卡号框是 Stripe 的安全 iframe，自家页面无法读取其中内容，既好看又合规地收集支付信息。</p>
        <div class="mini-stage" id="pa19-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.8">
                <div>const stripe = Stripe(pk_...)</div>
                <div>const card = elements.create("card")</div>
                <div>card.mount("#card-element")</div>
            </div>
            <div id="pa19-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa19-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preStripeJs步骤()">▶ 挂载演示</button></div>
    </div>`;
};
MiniSimulators._preStripeJs步骤 = function() {
    const steps = [
        { t: 'Stripe(pk_...) 用公钥初始化', c: 'var(--blue)' },
        { t: 'elements.create("card") 建卡号框', c: 'var(--purple)' },
        { t: 'card.mount("#card-element") 挂到页面', c: 'var(--yellow)' },
        { t: '安全 iframe 就绪，可输入卡号', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa19-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa19-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

// 客户端校验
MiniSimulators.preClientValidation = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：提交支付前在浏览器先做校验，并在提交瞬间禁用支付按钮、显示处理中，防止用户重复点击。<br><b>有什么用</b>：拦住明显错误的输入、避免同一笔订单被重复扣款，提升体验也减少后端无效请求。</p>
        <div class="mini-stage" id="pa20-stage">
            <button id="pa20-btn" style="padding:6px 14px;border-radius:6px;border:1px solid var(--border);background:var(--blue);color:#000;font-size:12px">支付</button>
            <div id="pa20-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa20-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preClientValidation步骤()">▶ 提交演示</button></div>
    </div>`;
};
MiniSimulators._preClientValidation步骤 = function() {
    const steps = [
        { t: '点击支付，先做表单校验', c: 'var(--blue)', label: '支付', disabled: false },
        { t: '校验通过 → 禁用按钮防重复', c: 'var(--yellow)', label: '处理中…', disabled: true },
        { t: '提交到后端创建支付意图', c: 'var(--purple)', label: '处理中…', disabled: true },
        { t: '完成后恢复或跳转收据页', c: 'var(--green)', label: '已提交', disabled: true }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa20-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa20-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const btn = document.getElementById('pa20-btn');
        if (btn) {
            btn.textContent = s.label;
            btn.style.opacity = s.disabled ? '0.5' : '1';
            btn.style.background = s.disabled ? 'var(--text-muted)' : 'var(--blue)';
        }
    }, i * 700));
};

// PaymentIntent 时序
MiniSimulators.prePaymentIntent = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：支付的核心时序——前端建卡 → 后端用私钥创建 <b>PaymentIntent</b> → 返回 <b>client_secret</b> → 前端用它 <b>confirmCardPayment</b> 完成扣款。<br><b>有什么用</b>：client_secret 把这笔支付绑定到具体订单与金额，确认环节在前端直连 Stripe 完成，安全可追踪。</p>
        <div class="mini-stage" id="pa21-stage">
            <div id="pa21-flow" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px">
                <div>1. 前端建卡 element</div>
                <div>2. 后端 CreatePaymentIntent</div>
                <div>3. 返回 client_secret</div>
                <div>4. confirmCardPayment</div>
            </div>
            <div id="pa21-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa21-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._prePaymentIntent步骤()">▶ 时序演示</button></div>
    </div>`;
};
MiniSimulators._prePaymentIntent步骤 = function() {
    const steps = [
        { t: '① 前端建好卡号 element', c: 'var(--blue)', idx: 0 },
        { t: '② 后端用私钥创建 PaymentIntent', c: 'var(--pink)', idx: 1 },
        { t: '③ 返回 client_secret 给前端', c: 'var(--yellow)', idx: 2 },
        { t: '④ confirmCardPayment 完成扣款', c: 'var(--green)', idx: 3 }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa21-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa21-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const flow = document.getElementById('pa21-flow');
        if (flow && flow.children && flow.children[s.idx]) {
            const line = flow.children[s.idx];
            line.style.color = s.c;
            line.style.fontWeight = 'bold';
        }
    }, i * 700));
};

// 收据生成
MiniSimulators.preReceipt = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：支付成功后渲染一个收据页，展示订单关键信息——卡的后四位、支付金额、订单号等。<br><b>有什么用</b>：给用户即时的成功反馈与凭据，只显示卡后四位既够辨识又不泄露完整卡号。</p>
        <div class="mini-stage" id="pa22-stage">
            <div id="pa22-receipt" style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.8;border:1px solid var(--border);border-radius:6px;padding:8px">
                <div>收据</div>
                <div>卡号：**** ****</div>
                <div>金额：--</div>
                <div>状态：--</div>
            </div>
            <div id="pa22-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa22-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preReceipt步骤()">▶ 生成收据</button></div>
    </div>`;
};
MiniSimulators._preReceipt步骤 = function() {
    const lines = [
        '<div>收据</div><div>卡号：**** ****</div><div>金额：--</div><div>状态：处理中…</div>',
        '<div>收据</div><div>卡号：**** 4242</div><div>金额：--</div><div>状态：处理中…</div>',
        '<div>收据</div><div>卡号：**** 4242</div><div>金额：¥19.99</div><div>状态：处理中…</div>',
        '<div>收据</div><div>卡号：**** 4242</div><div>金额：¥19.99</div><div>状态：支付成功 ✓</div>'
    ];
    const steps = [
        { t: '支付成功，开始渲染收据', c: 'var(--yellow)' },
        { t: '填入卡后四位 **** 4242', c: 'var(--blue)' },
        { t: '填入金额 ¥19.99', c: 'var(--blue)' },
        { t: '状态置为支付成功 ✓', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa22-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa22-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const rec = document.getElementById('pa22-receipt');
        if (rec && lines[i]) { rec.innerHTML = lines[i]; rec.style.color = s.c; }
    }, i * 700));
};

// formatCurrency
MiniSimulators.preFormatCurrency = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：金额在系统里以「分」存为整数（如 1999），<b>formatCurrency</b> 把它转成可读金额字符串；关键是先 <b>float32(n)/float32(100)</b> 再相除，避免整数除法丢小数。<br><b>有什么用</b>：保证页面显示的价格精确到分，不会因整除把 1999 算成 19 而丢掉 .99。</p>
        <div class="mini-stage" id="pa23-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text);line-height:1.8">
                <div>n := 1999  <span style="color:var(--text-muted)">// 分</span></div>
                <div>r := float32(n) / float32(100)</div>
                <div>fmt.Sprintf("%.2f", r)</div>
            </div>
            <div id="pa23-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pa23-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preFormatCurrency步骤()">▶ 转换演示</button></div>
    </div>`;
};
MiniSimulators._preFormatCurrency步骤 = function() {
    const steps = [
        { t: '输入 n = 1999（以分计）', c: 'var(--blue)' },
        { t: '先转 float32(n) 与 float32(100)', c: 'var(--purple)' },
        { t: '相除得 19.99（不丢小数）', c: 'var(--yellow)' },
        { t: 'Sprintf("%.2f") → "19.99"', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pa23-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pa23-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

/**
 * 前置知识补充小模拟器 —— Go 全栈电商实战（模块四 数据库 / 模块五 订阅 / 模块六 认证授权）
 *
 * 每个函数挂在全局 MiniSimulators 上，接收 container DOM，
 * 渲染交互式小动画演示；点击「演示」按钮触发对应 _步骤 函数分步动画。
 * 所有 DOM 访问均做 if(...) 防御，元素 id 使用唯一短前缀 pb1- ~ pb18-。
 */

// ==================== 模块四 数据库 ====================

// 连接数据库（database/sql 连 MariaDB）
MiniSimulators.preDbConnect = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：用标准库 database/sql 搭配 go-sql-driver/mysql 驱动连接 MariaDB。<br><b>有什么用</b>：sql.Open 只是准备好连接池（懒连接），真正建立网络连接要靠 db.Ping() 来验证。</p>
        <div class="mini-stage" id="pb1-stage">
            <div style="display:flex;flex-direction:column;gap:6px;font-family:var(--mono);font-size:11px">
                <div style="color:var(--blue)">db, err := sql.Open("mysql", dsn)</div>
                <div style="color:var(--text-dim)">// dsn = "user:pass@tcp(127.0.0.1:3306)/ecom"</div>
                <div style="color:var(--green)">err = db.Ping()</div>
            </div>
            <div id="pb1-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb1-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preDbConnect步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preDbConnect步骤 = function() {
    const steps = [
        { t: 'sql.Open 解析 DSN，准备连接池（此刻还没真连数据库）', c: 'var(--blue)' },
        { t: 'db.SetMaxOpenConns / SetConnMaxLifetime 配置连接池参数', c: 'var(--purple)' },
        { t: 'db.Ping() 真正拨号 MariaDB，校验网络与账号', c: 'var(--yellow)' },
        { t: 'Ping 成功 → 连接池就绪，可执行查询', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb1-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb1-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

// 数据模型 models
MiniSimulators.preModels = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：models 包里每张数据库表对应一个 Go struct（如 Widget、Order、Customer），字段映射列。<br><b>有什么用</b>：DBModel 持有 *sql.DB 连接池，Models 聚合所有模型，方便业务层统一调用数据库方法。</p>
        <div class="mini-stage" id="pb2-stage">
            <div style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px">
                <div id="pb2-r1" style="color:var(--text-dim)">type DBModel struct { DB *sql.DB }</div>
                <div id="pb2-r2" style="color:var(--text-dim)">type Widget struct { ID int; Name string; Price int }</div>
                <div id="pb2-r3" style="color:var(--text-dim)">type Models struct { DB DBModel }</div>
            </div>
            <div id="pb2-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb2-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preModels步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preModels步骤 = function() {
    const steps = [
        { t: 'DBModel 包住连接池 *sql.DB，所有查询都挂它上面', c: 'var(--blue)', id: 'pb2-r1' },
        { t: 'Widget struct 一字段一列，对应 widgets 表', c: 'var(--green)', id: 'pb2-r2' },
        { t: 'Models 聚合各模型，NewModels(db) 注入连接池', c: 'var(--purple)', id: 'pb2-r3' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb2-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb2-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const row = document.getElementById(s.id); if (row) row.style.color = s.c;
    }, i * 700));
};

// CRUD 与 context
MiniSimulators.preCrudContext = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：在 DBModel 上写 CRUD 方法，每次查询用 context.WithTimeout 控制超时，SQL 用 ? 占位符传参。<br><b>有什么用</b>：超时避免查询卡死拖垮服务；? 占位符让驱动做参数化绑定，天然防 SQL 注入。</p>
        <div class="mini-stage" id="pb3-stage">
            <div style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px">
                <div style="color:var(--blue)">ctx, cancel := context.WithTimeout(ctx, 3*time.Second)</div>
                <div style="color:var(--text-dim)">defer cancel()</div>
                <div style="color:var(--green)">row := m.DB.QueryRowContext(ctx, "...WHERE id = ?", id)</div>
            </div>
            <div id="pb3-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb3-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preCrudContext步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preCrudContext步骤 = function() {
    const steps = [
        { t: 'WithTimeout 给本次查询设 3 秒上限，defer cancel 释放', c: 'var(--blue)' },
        { t: 'QueryRowContext 把 ctx 传进去，超时自动取消查询', c: 'var(--purple)' },
        { t: 'SQL 里写 ? 占位，id 作为参数单独传，驱动做绑定', c: 'var(--yellow)' },
        { t: '即使 id 含恶意字符串也只当数据，注入无效', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb3-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb3-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
    }, i * 700));
};

// 插入交易与订单
MiniSimulators.preInsertTxnOrder = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：用 ExecContext 执行 INSERT 写入 transactions / orders 表，再用 LastInsertId 取回自增主键。<br><b>有什么用</b>：拿到新行的 ID 才能把后续记录（如订单）关联到这条交易，形成数据链。</p>
        <div class="mini-stage" id="pb4-stage">
            <div style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px">
                <div style="color:var(--blue)">result, err := m.DB.ExecContext(ctx, stmt, ...)</div>
                <div style="color:var(--green)">id, err := result.LastInsertId()</div>
                <div id="pb4-id" style="color:var(--text-dim)">new id = ?</div>
            </div>
            <div id="pb4-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb4-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preInsertTxnOrder步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preInsertTxnOrder步骤 = function() {
    const steps = [
        { t: 'ExecContext 执行 INSERT INTO transactions(...) 写入交易', c: 'var(--blue)', id: 'new id = ?' },
        { t: 'result.LastInsertId() 取回数据库生成的自增主键', c: 'var(--purple)', id: 'new id = 17' },
        { t: '把这个 id 当作 transaction_id 存进 orders 表', c: 'var(--green)', id: 'orders.transaction_id = 17' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb4-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb4-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const idEl = document.getElementById('pb4-id'); if (idEl) { idEl.textContent = s.id; idEl.style.color = s.c; }
    }, i * 700));
};

// 保存客户并串联
MiniSimulators.preSaveCustomer = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：一次下单要按顺序落库三张表——先 customer，再 transaction，最后 order。<br><b>有什么用</b>：前一步返回的自增 ID 作为下一步的外键，把客户、交易、订单串成完整链路。</p>
        <div class="mini-stage" id="pb5-stage">
            <div style="display:flex;align-items:center;gap:6px;font-family:var(--mono);font-size:11px">
                <div id="pb5-c" style="padding:4px 8px;border:1px solid var(--border);border-radius:4px;color:var(--text-dim)">customer</div>
                <span style="color:var(--text-muted)">→</span>
                <div id="pb5-t" style="padding:4px 8px;border:1px solid var(--border);border-radius:4px;color:var(--text-dim)">transaction</div>
                <span style="color:var(--text-muted)">→</span>
                <div id="pb5-o" style="padding:4px 8px;border:1px solid var(--border);border-radius:4px;color:var(--text-dim)">order</div>
            </div>
            <div id="pb5-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb5-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preSaveCustomer步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preSaveCustomer步骤 = function() {
    const steps = [
        { t: '① SaveCustomer 写入客户，返回 customer_id', c: 'var(--blue)', id: 'pb5-c' },
        { t: '② SaveTransaction 写入交易，带上 customer_id，返回 txn_id', c: 'var(--purple)', id: 'pb5-t' },
        { t: '③ SaveOrder 写入订单，引用 customer_id 与 txn_id', c: 'var(--green)', id: 'pb5-o' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb5-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb5-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const node = document.getElementById(s.id); if (node) { node.style.color = s.c; node.style.borderColor = s.c; }
    }, i * 700));
};

// ==================== 模块五 订阅 ====================

// Stripe Plan 订阅
MiniSimulators.preStripePlan = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：Stripe 的 Plan（价格方案）描述按月/按年循环计费的产品，如「金牌会员每月 $20」。<br><b>有什么用</b>：订阅会按周期自动续费扣款，区别于一次性卖 widget 的单次付款。</p>
        <div class="mini-stage" id="pb6-stage">
            <div style="display:flex;flex-direction:column;gap:6px;font-family:var(--mono);font-size:11px">
                <div style="color:var(--blue)">一次性付款：买一个 widget，扣一次 $10</div>
                <div style="color:var(--purple)">订阅 Plan：金牌会员 $20 / 月，自动续费</div>
                <div id="pb6-cycle" style="color:var(--text-dim)">计费周期：—</div>
            </div>
            <div id="pb6-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb6-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preStripePlan步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preStripePlan步骤 = function() {
    const steps = [
        { t: '第 1 月：订阅生效，扣 $20', c: 'var(--blue)', id: '第 1 月：已扣 $20' },
        { t: '第 2 月：周期到期，Stripe 自动续费 $20', c: 'var(--purple)', id: '第 2 月：自动续费 $20' },
        { t: '第 3 月：继续自动扣费，直到用户取消订阅', c: 'var(--green)', id: '第 3 月：自动续费 $20' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb6-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb6-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const c = document.getElementById('pb6-cycle'); if (c) { c.textContent = '计费周期：' + s.id; c.style.color = s.c; }
    }, i * 700));
};

// 订阅前端 JS
MiniSimulators.preSubscribeJs = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：订阅页前端用 Stripe.js 先把卡号封装成 PaymentMethod，再把 pm_id 发给后端。<br><b>有什么用</b>：敏感卡信息只走 Stripe，前端拿到的是安全的 PaymentMethod，后端凭它创建订阅。</p>
        <div class="mini-stage" id="pb7-stage">
            <div style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px">
                <div style="color:var(--blue)">stripe.createPaymentMethod({card})</div>
                <div id="pb7-pm" style="color:var(--text-dim)">→ pm_id = —</div>
                <div style="color:var(--green)">POST /create-customer-and-subscribe { pm_id }</div>
            </div>
            <div id="pb7-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb7-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preSubscribeJs步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preSubscribeJs步骤 = function() {
    const steps = [
        { t: '用户填卡 → Stripe.js 调 createPaymentMethod', c: 'var(--blue)', id: '→ pm_id = (生成中...)' },
        { t: 'Stripe 返回 PaymentMethod，得到安全的 pm_id', c: 'var(--purple)', id: '→ pm_id = pm_1A2b3C' },
        { t: '前端只把 pm_id POST 给后端，卡号不落地', c: 'var(--green)', id: '→ pm_id = pm_1A2b3C' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb7-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb7-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const pm = document.getElementById('pb7-pm'); if (pm) { pm.textContent = s.id; pm.style.color = s.c; }
    }, i * 700));
};

// 创建客户并订阅
MiniSimulators.preCreateSubscribe = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：后端拿 pm_id 先在 Stripe 建 Customer，再把该 Customer 订阅到指定 Plan。<br><b>有什么用</b>：Stripe Customer 绑定了支付方式，订阅就能按 Plan 周期自动向这位客户扣费。</p>
        <div class="mini-stage" id="pb8-stage">
            <div style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px">
                <div id="pb8-s1" style="color:var(--text-dim)">① CreateCustomer(pm_id) → cus_xxx</div>
                <div id="pb8-s2" style="color:var(--text-dim)">② SubscribeToPlan(cus, plan_id)</div>
                <div id="pb8-s3" style="color:var(--text-dim)">③ → subscription sub_xxx active</div>
            </div>
            <div id="pb8-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb8-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preCreateSubscribe步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preCreateSubscribe步骤 = function() {
    const steps = [
        { t: '用 pm_id 创建 Stripe Customer，绑定支付方式', c: 'var(--blue)', id: 'pb8-s1' },
        { t: '把 Customer 订阅到 Plan（指定 price/plan id）', c: 'var(--purple)', id: 'pb8-s2' },
        { t: '订阅创建成功，状态 active，返回 subscription id', c: 'var(--green)', id: 'pb8-s3' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb8-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb8-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const node = document.getElementById(s.id); if (node) node.style.color = s.c;
    }, i * 700));
};

// 保存订阅信息
MiniSimulators.preSaveSubscription = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：订阅成功后把数据落库——customer、一笔订阅 transaction、一条 order，并存下 subscription id。<br><b>有什么用</b>：本地数据库留有订阅记录，便于后续在后台查询、对账与管理会员。</p>
        <div class="mini-stage" id="pb9-stage">
            <div style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px">
                <div id="pb9-c" style="color:var(--text-dim)">customers ← 客户信息</div>
                <div id="pb9-t" style="color:var(--text-dim)">transactions ← 订阅交易（amount, currency）</div>
                <div id="pb9-o" style="color:var(--text-dim)">orders ← 订单 + subscription_id</div>
            </div>
            <div id="pb9-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb9-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preSaveSubscription步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preSaveSubscription步骤 = function() {
    const steps = [
        { t: '保存 customer，得到 customer_id', c: 'var(--blue)', id: 'pb9-c' },
        { t: '保存订阅 transaction，记录金额与币种', c: 'var(--purple)', id: 'pb9-t' },
        { t: '保存 order，把 Stripe subscription_id 一并落库', c: 'var(--green)', id: 'pb9-o' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb9-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb9-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const node = document.getElementById(s.id); if (node) node.style.color = s.c;
    }, i * 700));
};

// 订阅收据页
MiniSimulators.preSubscriptionReceipt = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：订阅完成后渲染一个会员订阅确认页（receipt），展示方案、金额与客户信息。<br><b>有什么用</b>：给用户明确的成功反馈，确认会员已开通，并避免刷新重复提交。</p>
        <div class="mini-stage" id="pb10-stage">
            <div style="border:1px solid var(--border);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px">
                <div id="pb10-title" style="color:var(--text-dim)">— 订阅确认 —</div>
                <div id="pb10-plan" style="color:var(--text-dim)">方案：—</div>
                <div id="pb10-cus" style="color:var(--text-dim)">客户：—</div>
            </div>
            <div id="pb10-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb10-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preSubscriptionReceipt步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preSubscriptionReceipt步骤 = function() {
    const steps = [
        { t: '渲染标题：会员订阅成功', c: 'var(--blue)', el: 'pb10-title', txt: '✓ 会员订阅成功' },
        { t: '填入方案：金牌会员 $20 / 月', c: 'var(--purple)', el: 'pb10-plan', txt: '方案：金牌会员 $20 / 月' },
        { t: '填入客户：John（john@example.com）', c: 'var(--green)', el: 'pb10-cus', txt: '客户：John (john@example.com)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb10-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb10-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const el = document.getElementById(s.el); if (el) { el.textContent = s.txt; el.style.color = s.c; }
    }, i * 700));
};

// ==================== 模块六 认证授权 ====================

// 登录流程
MiniSimulators.preLoginFlow = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：前端把邮箱密码打包成 JSON，POST 到 /authenticate 接口。<br><b>有什么用</b>：后端校验后返回 JSON，前端根据 error 字段分流——成功跳转，失败提示。</p>
        <div class="mini-stage" id="pb11-stage">
            <div style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px">
                <div style="color:var(--blue)">POST /authenticate { email, password }</div>
                <div id="pb11-resp" style="color:var(--text-dim)">← 等待响应...</div>
                <div id="pb11-branch" style="color:var(--text-dim)">分支：—</div>
            </div>
            <div id="pb11-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb11-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preLoginFlow步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preLoginFlow步骤 = function() {
    const steps = [
        { t: '前端 fetch POST /authenticate，body 是 JSON', c: 'var(--blue)', resp: '← 等待响应...', branch: '分支：—' },
        { t: '后端返回 { error: false, data: {...} }', c: 'var(--purple)', resp: '← { error: false }', branch: '分支：判断中' },
        { t: 'error 为 false → 保存 token，跳转受保护页面', c: 'var(--green)', resp: '← { error: false }', branch: '分支：登录成功 ✓' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb11-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb11-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const resp = document.getElementById('pb11-resp'); if (resp) { resp.textContent = s.resp; resp.style.color = s.c; }
        const br = document.getElementById('pb11-branch'); if (br) { br.textContent = s.branch; br.style.color = s.c; }
    }, i * 700));
};

// writeJSON helper
MiniSimulators.preWriteJson = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：后端封装一组辅助函数——readJSON 解请求、writeJSON 写响应、badRequest/invalidCredentials 返回标准错误。<br><b>有什么用</b>：统一 JSON 响应格式与错误处理，每个 handler 少写重复代码，前端解析也一致。</p>
        <div class="mini-stage" id="pb12-stage">
            <div style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px">
                <div id="pb12-r1" style="color:var(--text-dim)">readJSON(w, r, &payload)</div>
                <div id="pb12-r2" style="color:var(--text-dim)">writeJSON(w, 200, resp)</div>
                <div id="pb12-r3" style="color:var(--text-dim)">invalidCredentials(w)</div>
            </div>
            <div id="pb12-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb12-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preWriteJson步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preWriteJson步骤 = function() {
    const steps = [
        { t: 'readJSON 把请求体解码进 struct，限制大小', c: 'var(--blue)', id: 'pb12-r1' },
        { t: 'writeJSON 设置 header、状态码，编码 JSON 返回', c: 'var(--purple)', id: 'pb12-r2' },
        { t: 'badRequest / invalidCredentials 复用 writeJSON 返回标准错误', c: 'var(--green)', id: 'pb12-r3' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb12-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb12-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const node = document.getElementById(s.id); if (node) node.style.color = s.c;
    }, i * 700));
};

// 密码校验
MiniSimulators.prePasswordMatch = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：用 bcrypt.CompareHashAndPassword 把数据库里存的哈希与用户输入的明文比对。<br><b>有什么用</b>：数据库永远不存明文密码，bcrypt 内含盐，比对在常量时间内完成，安全可靠。</p>
        <div class="mini-stage" id="pb13-stage">
            <div style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px">
                <div style="color:var(--text-dim)">DB hash: $2a$12$abc...xyz</div>
                <div style="color:var(--blue)">输入明文: secret123</div>
                <div id="pb13-cmp" style="color:var(--text-dim)">CompareHashAndPassword → ?</div>
            </div>
            <div id="pb13-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb13-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._prePasswordMatch步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._prePasswordMatch步骤 = function() {
    const steps = [
        { t: '取出数据库存储的 bcrypt 哈希', c: 'var(--blue)', id: 'CompareHashAndPassword → ?' },
        { t: 'bcrypt 用哈希里的盐重新计算明文', c: 'var(--purple)', id: 'CompareHashAndPassword → 比对中' },
        { t: '匹配返回 nil → 密码正确，放行登录', c: 'var(--green)', id: 'CompareHashAndPassword → nil ✓ 通过' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb13-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb13-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const cmp = document.getElementById('pb13-cmp'); if (cmp) { cmp.textContent = s.id; cmp.style.color = s.c; }
    }, i * 700));
};

// token 生成校验
MiniSimulators.preTokenGen = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：生成 token——随机字节经 base32 得明文，再 sha256 得哈希，并带过期时间。<br><b>有什么用</b>：明文回给前端，哈希存数据库；即使库泄露也拿不到可用的明文 token。</p>
        <div class="mini-stage" id="pb14-stage">
            <div style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px">
                <div id="pb14-s1" style="color:var(--text-dim)">① rand 16 bytes</div>
                <div id="pb14-s2" style="color:var(--text-dim)">② base32 → 明文 plainText</div>
                <div id="pb14-s3" style="color:var(--text-dim)">③ sha256(plainText) → hash + expiry</div>
            </div>
            <div id="pb14-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb14-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preTokenGen步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preTokenGen步骤 = function() {
    const steps = [
        { t: '读取 16 个加密随机字节作为种子', c: 'var(--blue)', id: 'pb14-s1' },
        { t: 'base32 编码成可读明文 plainText（回前端用）', c: 'var(--purple)', id: 'pb14-s2' },
        { t: 'sha256 哈希明文，连同 expiry 一起存库', c: 'var(--green)', id: 'pb14-s3' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb14-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb14-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const node = document.getElementById(s.id); if (node) node.style.color = s.c;
    }, i * 700));
};

// token 存储
MiniSimulators.preTokenStore = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：token 一分为二存放——哈希写进数据库 tokens 表，明文交给浏览器 localStorage。<br><b>有什么用</b>：后续请求带明文，后端再哈希后与库里比对；两端各存一半，更安全。</p>
        <div class="mini-stage" id="pb15-stage">
            <div style="display:flex;align-items:center;gap:8px;font-family:var(--mono);font-size:11px">
                <div id="pb15-db" style="padding:6px 8px;border:1px solid var(--border);border-radius:4px;color:var(--text-dim)">数据库<br>hash</div>
                <span style="color:var(--text-muted)">⟷ 比对</span>
                <div id="pb15-ls" style="padding:6px 8px;border:1px solid var(--border);border-radius:4px;color:var(--text-dim)">localStorage<br>明文</div>
            </div>
            <div id="pb15-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb15-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preTokenStore步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preTokenStore步骤 = function() {
    const steps = [
        { t: '后端把 token 哈希 INSERT 进 tokens 表', c: 'var(--blue)', id: 'pb15-db' },
        { t: '前端把 token 明文写入 localStorage 保存', c: 'var(--purple)', id: 'pb15-ls' },
        { t: '请求时带明文，后端哈希后与库比对验证', c: 'var(--green)', id: 'pb15-db' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb15-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb15-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const node = document.getElementById(s.id); if (node) { node.style.color = s.c; node.style.borderColor = s.c; }
    }, i * 700));
};

// 中间件保护路由
MiniSimulators.preAuthMiddleware = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：写一个认证中间件，从请求头 Authorization: Bearer &lt;token&gt; 取出 token 校验。<br><b>有什么用</b>：包在受保护路由外层，token 有效才调用真正的 handler，无效直接 401。</p>
        <div class="mini-stage" id="pb16-stage">
            <div style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px">
                <div style="color:var(--blue)">Authorization: Bearer abc123...</div>
                <div id="pb16-check" style="color:var(--text-dim)">中间件：取 token → 校验</div>
                <div id="pb16-pass" style="color:var(--text-dim)">结果：—</div>
            </div>
            <div id="pb16-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb16-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preAuthMiddleware步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preAuthMiddleware步骤 = function() {
    const steps = [
        { t: '从 Authorization 头切出 Bearer 后的 token', c: 'var(--blue)', check: '中间件：取 token = abc123', pass: '结果：—' },
        { t: 'GetUserForToken：哈希后查库，验过期时间', c: 'var(--purple)', check: '中间件：查库校验中', pass: '结果：判断中' },
        { t: 'token 有效 → next.ServeHTTP 放行到 handler', c: 'var(--green)', check: '中间件：校验通过', pass: '结果：放行 ✓' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb16-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb16-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const ck = document.getElementById('pb16-check'); if (ck) { ck.textContent = s.check; ck.style.color = s.c; }
        const ps = document.getElementById('pb16-pass'); if (ps) { ps.textContent = s.pass; ps.style.color = s.c; }
    }, i * 700));
};

// 前端守卫与登出
MiniSimulators.preFrontendAuth = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：前端用本地 session/token 判断 userID 是否存在，决定页面是否可见；登出时清掉 token。<br><b>有什么用</b>：未登录访问受保护页直接跳登录；登出清除凭证，防止他人继续使用。</p>
        <div class="mini-stage" id="pb17-stage">
            <div style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px">
                <div id="pb17-state" style="color:var(--text-dim)">状态：未知</div>
                <div id="pb17-guard" style="color:var(--text-dim)">守卫：—</div>
            </div>
            <div id="pb17-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb17-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preFrontendAuth步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preFrontendAuth步骤 = function() {
    const steps = [
        { t: '检查 token / userID 是否存在', c: 'var(--blue)', state: '状态：已登录（userID=7）', guard: '守卫：放行页面' },
        { t: '已登录 → 显示受保护内容', c: 'var(--purple)', state: '状态：已登录（userID=7）', guard: '守卫：渲染会员页' },
        { t: '点登出 → 清除 token，userID 失效', c: 'var(--green)', state: '状态：已登出', guard: '守卫：跳转登录页' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb17-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb17-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const st = document.getElementById('pb17-state'); if (st) { st.textContent = s.state; st.style.color = s.c; }
        const gd = document.getElementById('pb17-guard'); if (gd) { gd.textContent = s.guard; gd.style.color = s.c; }
    }, i * 700));
};

// 会话 session 存库
MiniSimulators.preSessionStore = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：用 scs 会话库把 session 数据存进数据库（如 MariaDB），而不是只放内存。<br><b>有什么用</b>：服务器重启或多实例部署时，登录状态不丢失，会话随库持久化。</p>
        <div class="mini-stage" id="pb18-stage">
            <div style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px">
                <div style="color:var(--blue)">session.Store = mysqlstore（scs）</div>
                <div id="pb18-server" style="color:var(--text-dim)">服务器：运行中</div>
                <div id="pb18-login" style="color:var(--text-dim)">登录态：—</div>
            </div>
            <div id="pb18-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:8px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pb18-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preSessionStore步骤()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preSessionStore步骤 = function() {
    const steps = [
        { t: '用户登录 → session 写入数据库 sessions 表', c: 'var(--blue)', server: '服务器：运行中', login: '登录态：已登录' },
        { t: '服务器重启（内存清空）', c: 'var(--yellow)', server: '服务器：重启中...', login: '登录态：读取库中' },
        { t: '重启后从库恢复 session → 仍然保持登录', c: 'var(--green)', server: '服务器：已恢复', login: '登录态：依旧已登录 ✓' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pb18-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pb18-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const sv = document.getElementById('pb18-server'); if (sv) { sv.textContent = s.server; sv.style.color = s.c; }
        const lg = document.getElementById('pb18-login'); if (lg) { lg.textContent = s.login; lg.style.color = s.c; }
    }, i * 700));
};

/* ==================== 模块七 邮件与安全 ==================== */

// SMTP 发邮件
MiniSimulators.preSmtpMail = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：用 Go 的 SMTP 客户端连接邮件服务器，把订单确认、密码重置等邮件发出去。<br><b>有什么用</b>：开发阶段把邮件发到 Mailtrap 沙箱收件箱，不会真发到客户邮箱，方便安全地测试邮件内容。</p>
        <div class="mini-stage" id="pc1-stage">
            <div style="display:flex;align-items:center;justify-content:space-between;font-family:var(--mono);font-size:11px;color:var(--text-dim)">
                <div id="pc1-app" style="border:1px solid var(--border);border-radius:6px;padding:8px 10px">Go 应用<br>SMTP Client</div>
                <div id="pc1-arrow" style="color:var(--text-muted)">─ 邮件 →</div>
                <div id="pc1-box" style="border:1px solid var(--border);border-radius:6px;padding:8px 10px">Mailtrap<br>沙箱收件箱</div>
            </div>
            <div id="pc1-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc1-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preSmtpMailStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preSmtpMailStep = function() {
    const steps = [
        { t: '1) 拼装邮件：From / To / 主题 / HTML 正文', c: 'var(--blue)' },
        { t: '2) 拨号连接 Mailtrap：host:port + 账号密码认证', c: 'var(--yellow)' },
        { t: '3) SMTP 投递邮件正文与附件', c: 'var(--purple)' },
        { t: '4) 沙箱收到邮件，可在网页预览，未发给真实客户', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc1-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc1-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const arrow = document.getElementById('pc1-arrow'); if (arrow) arrow.style.color = s.c;
    }, i * 700));
};

// 签名链接
MiniSimulators.preUrlSigner = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：用 goalone（signer）库给 URL 加一段签名后缀，相当于给链接盖防伪章。<br><b>有什么用</b>：密码重置链接发出去后，服务端校验签名就能判断 URL 有没有被人篡改，篡改过的链接直接拒绝。</p>
        <div class="mini-stage" id="pc2-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.8">
                <div id="pc2-url">原始：/reset?email=tom@x.com</div>
                <div id="pc2-sig" style="color:var(--text-muted)">签名：/reset?email=tom@x.com&amp;hash=...</div>
            </div>
            <div id="pc2-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc2-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preUrlSignerStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preUrlSignerStep = function() {
    const steps = [
        { t: '1) 服务端用密钥对 URL 计算签名 hash，拼到链接尾部', c: 'var(--blue)' },
        { t: '2) 把带签名的完整链接放进重置邮件发给用户', c: 'var(--yellow)' },
        { t: '3) 用户点开，服务端用同一密钥重新校验签名', c: 'var(--purple)' },
        { t: '4) 签名一致 → 放行；被改过 → 校验失败拒绝', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc2-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc2-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const sig = document.getElementById('pc2-sig'); if (sig && i === 0) sig.style.color = 'var(--blue)';
    }, i * 700));
};

// 密码重置流程
MiniSimulators.prePasswordReset = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：忘记密码的完整闭环——用户请求重置、收到带签名链接的邮件、打开重置页、提交新密码。<br><b>有什么用</b>：让用户在不知道旧密码的情况下安全地设新密码，最终用 bcrypt 重新哈希后写库。</p>
        <div class="mini-stage" id="pc3-stage">
            <div style="display:flex;gap:6px;font-family:var(--mono);font-size:10px;color:var(--text-dim);flex-wrap:wrap">
                <span id="pc3-s0" style="border:1px solid var(--border);border-radius:4px;padding:4px 6px">①请求</span>
                <span id="pc3-s1" style="border:1px solid var(--border);border-radius:4px;padding:4px 6px">②发邮件</span>
                <span id="pc3-s2" style="border:1px solid var(--border);border-radius:4px;padding:4px 6px">③打开重置页</span>
                <span id="pc3-s3" style="border:1px solid var(--border);border-radius:4px;padding:4px 6px">④更新密码</span>
            </div>
            <div id="pc3-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc3-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._prePasswordResetStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._prePasswordResetStep = function() {
    const steps = [
        { t: '1) 用户在「忘记密码」页填邮箱并提交请求', c: 'var(--blue)', id: 'pc3-s0' },
        { t: '2) 服务端生成签名链接，发重置邮件到邮箱', c: 'var(--yellow)', id: 'pc3-s1' },
        { t: '3) 用户点链接，校验签名通过后打开重置页', c: 'var(--purple)', id: 'pc3-s2' },
        { t: '4) 提交新密码 → bcrypt 哈希后更新到 users 表', c: 'var(--green)', id: 'pc3-s3' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc3-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc3-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const node = document.getElementById(s.id); if (node) { node.style.borderColor = s.c; node.style.color = s.c; }
    }, i * 700));
};

// 重置链接过期
MiniSimulators.preResetExpiry = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：给签名重置链接附带一个有效期（例如 60 分钟），过期的链接服务端一律拒绝。<br><b>有什么用</b>：就算重置邮件被人翻到，超时后链接也失效，缩小被盗用的时间窗口，提升安全性。</p>
        <div class="mini-stage" id="pc4-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.8">
                <div>有效期：<b id="pc4-exp" style="color:var(--green)">60 分钟</b></div>
                <div>已过去：<b id="pc4-elapsed" style="color:var(--text-muted)">0 分钟</b></div>
            </div>
            <div id="pc4-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc4-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preResetExpiryStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preResetExpiryStep = function() {
    const steps = [
        { t: '1) 签名时写入时间戳，规定有效期 60 分钟', c: 'var(--blue)', e: '0 分钟', ok: true },
        { t: '2) 第 10 分钟点开：未过期，校验通过放行', c: 'var(--green)', e: '10 分钟', ok: true },
        { t: '3) 第 75 分钟点开：已超过 60 分钟有效期', c: 'var(--yellow)', e: '75 分钟', ok: false },
        { t: '4) 服务端判定过期 → 拒绝，提示重新申请', c: 'var(--pink)', e: '75 分钟', ok: false }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc4-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc4-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const el = document.getElementById('pc4-elapsed'); if (el) { el.textContent = s.e; el.style.color = s.c; }
        const exp = document.getElementById('pc4-exp'); if (exp) exp.style.color = s.ok ? 'var(--green)' : 'var(--pink)';
    }, i * 700));
};

// 加密包 AES
MiniSimulators.preEncryption = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：用 Go crypto/aes 对邮件里携带的 email 等敏感字段做 AES 对称加解密。<br><b>有什么用</b>：重置链接里不直接暴露明文邮箱，把 email 加密后再传，服务端解密还原，锁定这次重置请求的真实身份。</p>
        <div class="mini-stage" id="pc5-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.8">
                <div>明文：<b id="pc5-plain" style="color:var(--text)">tom@x.com</b></div>
                <div>密文：<b id="pc5-cipher" style="color:var(--text-muted)">────</b></div>
            </div>
            <div id="pc5-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc5-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preEncryptionStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preEncryptionStep = function() {
    const steps = [
        { t: '1) 准备明文 email 与服务端密钥 key', c: 'var(--blue)', cipher: '────' },
        { t: '2) AES 加密 → 得到不可读密文，放进链接', c: 'var(--purple)', cipher: '9f3a:7c1e:bb20' },
        { t: '3) 用户点链接，服务端用同一 key 解密', c: 'var(--yellow)', cipher: '9f3a:7c1e:bb20' },
        { t: '4) 解出 tom@x.com，锁定该重置请求归属', c: 'var(--green)', cipher: 'tom@x.com（已还原）' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc5-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc5-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const c = document.getElementById('pc5-cipher'); if (c) { c.textContent = s.cipher; c.style.color = s.c; }
    }, i * 700));
};

/* ==================== 模块八 后台运营 ==================== */

// 销售列表
MiniSimulators.preSalesList = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：后台「所有销售」页，用一条 JOIN 查询把 orders、widgets、transactions、customers 四张表拼成完整销售记录。<br><b>有什么用</b>：API 把拼好的数据返回前端，渲染成销售列表表格，运营一眼看到谁买了什么、金额和状态。</p>
        <div class="mini-stage" id="pc6-stage">
            <div style="display:flex;gap:5px;flex-wrap:wrap;font-family:var(--mono);font-size:10px;color:var(--text-dim)">
                <span id="pc6-t0" style="border:1px solid var(--border);border-radius:4px;padding:3px 6px">orders</span>
                <span id="pc6-t1" style="border:1px solid var(--border);border-radius:4px;padding:3px 6px">widgets</span>
                <span id="pc6-t2" style="border:1px solid var(--border);border-radius:4px;padding:3px 6px">transactions</span>
                <span id="pc6-t3" style="border:1px solid var(--border);border-radius:4px;padding:3px 6px">customers</span>
            </div>
            <div id="pc6-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc6-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preSalesListStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preSalesListStep = function() {
    const steps = [
        { t: '1) SELECT ... FROM orders JOIN 其余三表', c: 'var(--blue)', ids: ['pc6-t0'] },
        { t: '2) JOIN widgets 取商品名，JOIN customers 取买家', c: 'var(--yellow)', ids: ['pc6-t1', 'pc6-t3'] },
        { t: '3) JOIN transactions 取金额与支付状态', c: 'var(--purple)', ids: ['pc6-t2'] },
        { t: '4) API 返回 JSON，前端渲染成销售列表表格', c: 'var(--green)', ids: ['pc6-t0', 'pc6-t1', 'pc6-t2', 'pc6-t3'] }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc6-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc6-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        s.ids.forEach(id => { const n = document.getElementById(id); if (n) { n.style.borderColor = s.c; n.style.color = s.c; } });
    }, i * 700));
};

// 单笔详情
MiniSimulators.preSaleDetail = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：点列表某一行，按 id 查询这一笔的完整详情，并在详情页展示。<br><b>有什么用</b>：销售（一次性购买）与订阅复用同一个详情模板，靠一个 stringMap 把不同状态码翻译成中文文案，区分两种业务。</p>
        <div class="mini-stage" id="pc7-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.8">
                <div>请求：GET /admin/sale/<b id="pc7-id" style="color:var(--blue)">42</b></div>
                <div>类型：<b id="pc7-type" style="color:var(--text-muted)">?</b></div>
            </div>
            <div id="pc7-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc7-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preSaleDetailStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preSaleDetailStep = function() {
    const steps = [
        { t: '1) 前端带 id=42 请求单笔详情接口', c: 'var(--blue)', type: '查询中...' },
        { t: '2) 后端按 id 查出这一笔订单记录', c: 'var(--yellow)', type: '已取到记录' },
        { t: '3) stringMap 翻译状态码：sale → 一次性销售', c: 'var(--purple)', type: '一次性销售' },
        { t: '4) 复用同一详情模板渲染，订阅走同一套逻辑', c: 'var(--green)', type: '一次性销售（模板复用）' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc7-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc7-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const ty = document.getElementById('pc7-type'); if (ty) { ty.textContent = s.type; ty.style.color = s.c; }
    }, i * 700));
};

// 退款
MiniSimulators.preRefund = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：后台详情页点「退款」，调用 cards.Refund 把这笔 Stripe 收款原路退回。<br><b>有什么用</b>：退款成功后再调 UpdateOrderStatus 把订单状态改成 refunded（状态码 2），账实一致，列表里显示已退款。</p>
        <div class="mini-stage" id="pc8-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.8">
                <div>订单状态：<b id="pc8-status" style="color:var(--green)">已支付 (1)</b></div>
                <div>Stripe：<b id="pc8-stripe" style="color:var(--text-muted)">待操作</b></div>
            </div>
            <div id="pc8-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc8-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preRefundStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preRefundStep = function() {
    const steps = [
        { t: '1) 运营在详情页点「退款」按钮', c: 'var(--blue)', stripe: '待操作', status: '已支付 (1)' },
        { t: '2) cards.Refund 调 Stripe，按金额原路退回', c: 'var(--yellow)', stripe: '退款处理中', status: '已支付 (1)' },
        { t: '3) Stripe 返回退款成功', c: 'var(--purple)', stripe: '退款成功', status: '已支付 (1)' },
        { t: '4) UpdateOrderStatus 改状态 → refunded (2)', c: 'var(--pink)', stripe: '退款成功', status: '已退款 (2)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc8-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc8-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const st = document.getElementById('pc8-stripe'); if (st) { st.textContent = s.stripe; st.style.color = s.c; }
        const stu = document.getElementById('pc8-status'); if (stu) { stu.textContent = s.status; stu.style.color = (i === 3) ? 'var(--pink)' : 'var(--green)'; }
    }, i * 700));
};

// 取消订阅
MiniSimulators.preCancelSub = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：后台对订阅型订单点「取消订阅」，用 sub.Update 配合 CancelAtPeriodEnd=true 设为本期末取消。<br><b>有什么用</b>：客户已付的当期照常用到期末，不立即断服，到期后自动停；同时把订单状态改成 cancelled（状态码 3）。</p>
        <div class="mini-stage" id="pc9-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.8">
                <div>订阅状态：<b id="pc9-status" style="color:var(--green)">生效中 (1)</b></div>
                <div>本期末取消：<b id="pc9-flag" style="color:var(--text-muted)">false</b></div>
            </div>
            <div id="pc9-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc9-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preCancelSubStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preCancelSubStep = function() {
    const steps = [
        { t: '1) 运营点「取消订阅」', c: 'var(--blue)', flag: 'false', status: '生效中 (1)' },
        { t: '2) sub.Update 设 CancelAtPeriodEnd=true', c: 'var(--yellow)', flag: 'true', status: '生效中 (1)' },
        { t: '3) 当期不断服，到期末自动停止续费', c: 'var(--purple)', flag: 'true', status: '生效中 (1)' },
        { t: '4) UpdateOrderStatus 改状态 → cancelled (3)', c: 'var(--pink)', flag: 'true', status: '已取消 (3)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc9-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc9-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const fl = document.getElementById('pc9-flag'); if (fl) { fl.textContent = s.flag; fl.style.color = s.c; }
        const stu = document.getElementById('pc9-status'); if (stu) { stu.textContent = s.status; stu.style.color = (i === 3) ? 'var(--pink)' : 'var(--green)'; }
    }, i * 700));
};

// 分页
MiniSimulators.prePagination = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：用 SQL 的 limit ? offset ? 把大列表切成一页页，offset=(页码-1)×每页条数。<br><b>有什么用</b>：销售列表上千条也只查当前页，前端翻页条高亮当前页，性能好、体验顺。</p>
        <div class="mini-stage" id="pc10-stage">
            <div style="display:flex;gap:6px;font-family:var(--mono);font-size:11px;color:var(--text-dim)">
                <span id="pc10-p1" style="border:1px solid var(--border);border-radius:4px;padding:4px 9px">1</span>
                <span id="pc10-p2" style="border:1px solid var(--border);border-radius:4px;padding:4px 9px">2</span>
                <span id="pc10-p3" style="border:1px solid var(--border);border-radius:4px;padding:4px 9px">3</span>
            </div>
            <div id="pc10-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc10-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._prePaginationStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._prePaginationStep = function() {
    const steps = [
        { t: '1) 每页 10 条，第 1 页：limit 10 offset 0', c: 'var(--blue)', active: 'pc10-p1' },
        { t: '2) 点第 2 页：offset=(2-1)×10=10 → limit 10 offset 10', c: 'var(--yellow)', active: 'pc10-p2' },
        { t: '3) 点第 3 页：offset=(3-1)×10=20 → limit 10 offset 20', c: 'var(--purple)', active: 'pc10-p3' },
        { t: '4) 翻页条高亮当前页，只查这一页数据', c: 'var(--green)', active: 'pc10-p3' }
    ];
    const ids = ['pc10-p1', 'pc10-p2', 'pc10-p3'];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc10-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc10-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        ids.forEach(id => { const n = document.getElementById(id); if (n) { n.style.borderColor = 'var(--border)'; n.style.color = 'var(--text-dim)'; } });
        const a = document.getElementById(s.active); if (a) { a.style.borderColor = s.c; a.style.color = s.c; }
    }, i * 700));
};

// 用户管理
MiniSimulators.preUserCrud = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：后台管理员的用户 CRUD：GetAllUsers 列表、GetOneUser 查单个、EditUser 增改、DeleteUser 删除。<br><b>有什么用</b>：管理员维护后台账号；删用户时还要清掉该用户残留的登录 token，防止已删账号还能拿旧令牌访问。</p>
        <div class="mini-stage" id="pc11-stage">
            <div style="display:flex;gap:5px;flex-wrap:wrap;font-family:var(--mono);font-size:10px;color:var(--text-dim)">
                <span id="pc11-c0" style="border:1px solid var(--border);border-radius:4px;padding:3px 6px">GetAllUsers</span>
                <span id="pc11-c1" style="border:1px solid var(--border);border-radius:4px;padding:3px 6px">GetOneUser</span>
                <span id="pc11-c2" style="border:1px solid var(--border);border-radius:4px;padding:3px 6px">EditUser</span>
                <span id="pc11-c3" style="border:1px solid var(--border);border-radius:4px;padding:3px 6px">DeleteUser</span>
            </div>
            <div id="pc11-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc11-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preUserCrudStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preUserCrudStep = function() {
    const steps = [
        { t: '1) GetAllUsers：拉取用户列表渲染表格', c: 'var(--blue)', id: 'pc11-c0' },
        { t: '2) GetOneUser：点某行按 id 查单个用户', c: 'var(--yellow)', id: 'pc11-c1' },
        { t: '3) EditUser：新增或修改后写回 users 表', c: 'var(--purple)', id: 'pc11-c2' },
        { t: '4) DeleteUser：删用户，并清掉残留登录 token', c: 'var(--pink)', id: 'pc11-c3' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc11-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc11-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const n = document.getElementById(s.id); if (n) { n.style.borderColor = s.c; n.style.color = s.c; }
    }, i * 700));
};

// WebSocket 实时
MiniSimulators.preWebsocket = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：用 gorilla/websocket 在服务端维护连接池，对所有在线浏览器广播消息。<br><b>有什么用</b>：管理员删除某用户时，服务端立刻向连接池广播，命中的那个浏览器收到即时登出，不用等下次刷新。</p>
        <div class="mini-stage" id="pc12-stage">
            <div style="display:flex;gap:6px;font-family:var(--mono);font-size:11px;color:var(--text-dim)">
                <span id="pc12-u0" style="border:1px solid var(--border);border-radius:4px;padding:4px 8px">浏览器A</span>
                <span id="pc12-u1" style="border:1px solid var(--border);border-radius:4px;padding:4px 8px">浏览器B</span>
                <span id="pc12-u2" style="border:1px solid var(--border);border-radius:4px;padding:4px 8px">浏览器C</span>
            </div>
            <div id="pc12-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc12-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preWebsocketStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preWebsocketStep = function() {
    const steps = [
        { t: '1) 三个浏览器都建立 WebSocket，进连接池', c: 'var(--blue)', ids: ['pc12-u0', 'pc12-u1', 'pc12-u2'], col: 'var(--green)' },
        { t: '2) 管理员删除浏览器B 对应的用户', c: 'var(--yellow)', ids: ['pc12-u1'], col: 'var(--yellow)' },
        { t: '3) 服务端向连接池广播 logout 消息', c: 'var(--purple)', ids: ['pc12-u0', 'pc12-u1', 'pc12-u2'], col: 'var(--purple)' },
        { t: '4) 命中的浏览器B 即时登出，A、C 不受影响', c: 'var(--pink)', ids: ['pc12-u1'], col: 'var(--pink)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc12-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc12-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        s.ids.forEach(id => { const n = document.getElementById(id); if (n) { n.style.borderColor = s.col; n.style.color = s.col; } });
    }, i * 700));
};

/* ==================== 模块九 微服务进阶 ==================== */

// 微服务概念
MiniSimulators.preMicroConcept = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：把一个大单体应用拆成多个能独立部署、通过网络互相通信的小服务，每个服务只管一块职责。<br><b>有什么用</b>：发票生成等功能可以独立开发、部署、扩容，一个服务挂了不至于拖垮整个电商系统。</p>
        <div class="mini-stage" id="pc13-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.8">
                <div id="pc13-mono">单体：<b style="color:var(--yellow)">[登录 | 支付 | 发票 | 邮件]</b> 一个进程</div>
                <div id="pc13-micro" style="color:var(--text-muted)">微服务：登录 ┆ 支付 ┆ 发票 ┆ 邮件（各自独立）</div>
            </div>
            <div id="pc13-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc13-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preMicroConceptStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preMicroConceptStep = function() {
    const steps = [
        { t: '1) 起点：所有功能挤在一个单体进程里', c: 'var(--yellow)' },
        { t: '2) 按职责切分：登录 / 支付 / 发票 / 邮件', c: 'var(--blue)' },
        { t: '3) 每个服务独立部署、独立扩容', c: 'var(--purple)' },
        { t: '4) 服务之间通过网络（HTTP/gRPC）通信', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc13-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc13-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const mi = document.getElementById('pc13-micro'); if (mi && i >= 1) mi.style.color = s.c;
    }, i * 700));
};

// 搭建微服务
MiniSimulators.preMicroBuild = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：建一个独立的 Go 程序，有自己的 main 入口和独立端口，对外暴露 HTTP 端点。<br><b>有什么用</b>：发票微服务监听比如 :5000，接收主应用 POST 过来的 JSON 发票数据，与主电商应用完全分开运行。</p>
        <div class="mini-stage" id="pc14-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.8">
                <div>入口：<b id="pc14-main" style="color:var(--text-muted)">func main()</b></div>
                <div>端口：<b id="pc14-port" style="color:var(--text-muted)">:5000</b></div>
                <div>端点：<b id="pc14-ep" style="color:var(--text-muted)">POST /invoice</b></div>
            </div>
            <div id="pc14-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc14-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preMicroBuildStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preMicroBuildStep = function() {
    const steps = [
        { t: '1) 独立项目，写自己的 func main 入口', c: 'var(--blue)', id: 'pc14-main' },
        { t: '2) 监听独立端口 :5000，不和主应用抢端口', c: 'var(--yellow)', id: 'pc14-port' },
        { t: '3) 注册 HTTP 端点 POST /invoice', c: 'var(--purple)', id: 'pc14-ep' },
        { t: '4) 端点接收 JSON 发票数据并解析', c: 'var(--green)', id: 'pc14-ep' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc14-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc14-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const n = document.getElementById(s.id); if (n) n.style.color = s.c;
    }, i * 700));
};

// PDF 发票
MiniSimulators.prePdfInvoice = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：发票微服务收到订单数据后，用 Go 的 PDF 库（如 fpdf）按模板生成一份 PDF 发票文件。<br><b>有什么用</b>：把订单号、商品、金额排版进 PDF，落地成可下载、可邮寄的正式凭证。</p>
        <div class="mini-stage" id="pc15-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.8">
                <div>输入：<b id="pc15-json" style="color:var(--blue)">{order, items, total}</b></div>
                <div>输出：<b id="pc15-pdf" style="color:var(--text-muted)">invoice.pdf（未生成）</b></div>
            </div>
            <div id="pc15-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc15-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._prePdfInvoiceStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._prePdfInvoiceStep = function() {
    const steps = [
        { t: '1) 收到订单 JSON：订单号、商品明细、总额', c: 'var(--blue)', pdf: 'invoice.pdf（未生成）' },
        { t: '2) 用 PDF 库新建文档，写入表头与抬头', c: 'var(--yellow)', pdf: '排版中...' },
        { t: '3) 逐行排版商品明细与金额合计', c: 'var(--purple)', pdf: '排版中...' },
        { t: '4) 输出 invoice.pdf，可下载可邮寄', c: 'var(--green)', pdf: 'invoice.pdf（已生成）' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc15-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc15-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const p = document.getElementById('pc15-pdf'); if (p) { p.textContent = s.pdf; p.style.color = s.c; }
    }, i * 700));
};

// 服务间调用
MiniSimulators.preServiceCall = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：主电商应用在 Widget 售出后，用 HTTP 客户端调用发票微服务的端点。<br><b>有什么用</b>：主应用把订单数据 POST 给发票服务，让它生成 PDF 发票并邮寄给客户，主应用不必自己干这活。</p>
        <div class="mini-stage" id="pc16-stage">
            <div style="display:flex;align-items:center;justify-content:space-between;font-family:var(--mono);font-size:11px;color:var(--text-dim)">
                <div id="pc16-main" style="border:1px solid var(--border);border-radius:6px;padding:8px 10px">主应用<br>Widget 售出</div>
                <div id="pc16-arrow" style="color:var(--text-muted)">─ POST JSON →</div>
                <div id="pc16-svc" style="border:1px solid var(--border);border-radius:6px;padding:8px 10px">发票<br>微服务</div>
            </div>
            <div id="pc16-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc16-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preServiceCallStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preServiceCallStep = function() {
    const steps = [
        { t: '1) 主应用完成 Widget 售出，拿到订单数据', c: 'var(--blue)' },
        { t: '2) HTTP 客户端 POST 订单 JSON 给发票微服务', c: 'var(--yellow)' },
        { t: '3) 发票服务生成 PDF 并邮寄给客户', c: 'var(--purple)' },
        { t: '4) 返回结果，主应用继续后续流程', c: 'var(--green)' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc16-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc16-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const a = document.getElementById('pc16-arrow'); if (a) a.style.color = s.c;
        const svc = document.getElementById('pc16-svc'); if (svc && i >= 2) { svc.style.borderColor = s.c; svc.style.color = s.c; }
    }, i * 700));
};

// 数据校验
MiniSimulators.preValidation = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：一个 Validator 工具，逐字段检查请求数据，把所有错误收集进一个 map。<br><b>有什么用</b>：API 后端在处理前先校验请求合法性（必填、格式等），一次性把字段错误返回前端，不合法就拒绝入库。</p>
        <div class="mini-stage" id="pc17-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.8">
                <div>email：<b id="pc17-email" style="color:var(--text-muted)">待校验</b></div>
                <div>amount：<b id="pc17-amount" style="color:var(--text-muted)">待校验</b></div>
                <div>errors：<b id="pc17-errs" style="color:var(--text-muted)">{}</b></div>
            </div>
            <div id="pc17-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc17-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preValidationStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preValidationStep = function() {
    const steps = [
        { t: '1) 新建 Validator，准备逐字段检查', c: 'var(--blue)', email: '待校验', amount: '待校验', errs: '{}' },
        { t: '2) 校验 email：为空 → 记一条错误', c: 'var(--pink)', email: '✗ 不能为空', amount: '待校验', errs: '{email}' },
        { t: '3) 校验 amount：≤0 → 再记一条错误', c: 'var(--pink)', email: '✗ 不能为空', amount: '✗ 必须>0', errs: '{email, amount}' },
        { t: '4) Valid() 为 false → API 返回错误集合，拒绝入库', c: 'var(--yellow)', email: '✗ 不能为空', amount: '✗ 必须>0', errs: '{email, amount}' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc17-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc17-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const em = document.getElementById('pc17-email'); if (em) { em.textContent = s.email; em.style.color = s.email.indexOf('✗') === 0 ? 'var(--pink)' : 'var(--text-muted)'; }
        const am = document.getElementById('pc17-amount'); if (am) { am.textContent = s.amount; am.style.color = s.amount.indexOf('✗') === 0 ? 'var(--pink)' : 'var(--text-muted)'; }
        const er = document.getElementById('pc17-errs'); if (er) { er.textContent = s.errs; er.style.color = s.c; }
    }, i * 700));
};

// gRPC 与 SOA
MiniSimulators.preGrpcSoa = function(container) {
    container.innerHTML = `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px"><b>是什么</b>：gRPC 基于 protobuf 做服务间通信，比文本 JSON 的 REST 更紧凑高效；SOA 是把系统组织成一组可复用服务的架构思想。<br><b>有什么用</b>：服务多、调用频繁时，用 gRPC 降低传输开销，用 SOA 思路把发票、邮件等拆成边界清晰、可复用的服务。</p>
        <div class="mini-stage" id="pc18-stage">
            <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.8">
                <div>REST：<b id="pc18-rest" style="color:var(--text-muted)">JSON 文本，较臃肿</b></div>
                <div>gRPC：<b id="pc18-grpc" style="color:var(--text-muted)">protobuf 二进制，更紧凑</b></div>
            </div>
            <div id="pc18-out" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:10px">点下方按钮演示</div>
        </div>
        <div class="mini-result" id="pc18-result">点「演示」开始</div>
        <div class="mini-actions"><button class="btn-mini-action" onclick="MiniSimulators._preGrpcSoaStep()">▶ 演示</button></div>
    </div>`;
};
MiniSimulators._preGrpcSoaStep = function() {
    const steps = [
        { t: '1) REST 用 JSON 文本传输，可读但体积偏大', c: 'var(--yellow)', target: 'pc18-rest' },
        { t: '2) gRPC 用 protobuf 定义接口，编译出强类型代码', c: 'var(--blue)', target: 'pc18-grpc' },
        { t: '3) 二进制编码更紧凑，调用更高效', c: 'var(--purple)', target: 'pc18-grpc' },
        { t: '4) SOA 思想：把系统组织成一组可复用的服务', c: 'var(--green)', target: 'pc18-grpc' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const r = document.getElementById('pc18-result'); if (r) r.textContent = s.t;
        const o = document.getElementById('pc18-out'); if (o) { o.textContent = s.t; o.style.color = s.c; }
        const n = document.getElementById(s.target); if (n) n.style.color = s.c;
    }, i * 700));
};

if (typeof window !== 'undefined') window.MiniSimulators = MiniSimulators;
