/**
 * 模块八 · 认证 —— 主面板模拟器
 *
 * 对应课程章节：09（认证基础 / Lucia）、21（next-auth 实战）。
 * 核心表达手法：用「浏览器 ←cookie→ 服务端 ←→ 数据库」三栏时序，
 *               让学习者看见「登录发凭证 → 请求带凭证 → 服务端校验」的认证机制，
 *               并用 cookie 徽章、会话表、守卫拦截流来表达各知识点。
 *
 * 约定（与 simulators-common.js / utils.js 契约一致）：
 *   - 公共助手 viz / spd / setMetrics / codeHL 已在 simulators-common.js 定义，勿重复定义
 *   - 所有延时用 Utils.State.setTimeout，且数值包 spd()
 *   - 每个函数结尾最后一个 setTimeout 调用 State.setRunning(mod, false) 释放运行锁
 *   - 配色用 CSS 变量：var(--blue/green/yellow/purple/pink/red/text/text-dim/text-muted/border)
 *   - 严禁把 flyBall 当主动画，只在「凭证真的从一端流向另一端」时点缀使用
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== 模块内私有视图助手（不污染全局，仅本文件复用） ====================
// 渲染「浏览器 / 服务端 / 数据库」三栏骨架：左蓝(浏览器) 中绿(服务端) 右紫(数据库)，两条往返通道
function authStage(opts) {
    opts = opts || {};
    const browserTitle = opts.browserTitle || '🌐 浏览器 Browser';
    const serverTitle = opts.serverTitle || '🖥️ 服务端 Server';
    const dbTitle = opts.dbTitle || '🗄️ 数据库 DB';
    const browserBody = opts.browserBody || '';
    const serverBody = opts.serverBody || '';
    const dbBody = opts.dbBody || '';
    return `
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="display:flex;gap:8px;align-items:stretch">
                <div id="br-zone" style="flex:1;border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">${browserTitle}</div>
                    <div id="br-body" style="padding:10px;font-size:12px;color:var(--text-dim);min-height:150px">${browserBody}</div>
                </div>
                <div style="width:78px;display:flex;flex-direction:column;justify-content:center;gap:14px">
                    <div id="chan-bs" class="viz-stage" style="min-height:26px;display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--text-muted)">请求 →</div>
                    <div id="chan-sb" class="viz-stage" style="min-height:26px;display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--text-muted)">← 响应</div>
                </div>
                <div id="sv-zone" style="flex:1;border:1px solid var(--green);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(34,197,94,.15);color:var(--green);text-align:center;padding:7px;font-size:12px;font-weight:bold">${serverTitle}</div>
                    <div id="sv-body" style="padding:10px;font-size:12px;color:var(--text-dim);min-height:150px">${serverBody}</div>
                </div>
                <div style="width:64px;display:flex;align-items:center;justify-content:center">
                    <div id="chan-sd" class="viz-stage" style="min-height:26px;width:100%;display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--text-muted)">查/写</div>
                </div>
                <div id="db-zone" style="flex:1;border:1px solid var(--purple);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(168,85,247,.15);color:var(--purple);text-align:center;padding:7px;font-size:12px;font-weight:bold">${dbTitle}</div>
                    <div id="db-body" style="padding:10px;font-size:12px;color:var(--text-dim);min-height:150px">${dbBody}</div>
                </div>
            </div>
            <div id="auth-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`;
}

// 更新底部状态条
function authStatus(text, color) {
    const el = document.getElementById('auth-status');
    if (el) { el.innerHTML = text; el.style.color = color || 'var(--text)'; }
}

// 在某通道里放一颗飞行球（凭证 / 数据真的在流动时才用）
function authFly(channelId, label, color, dir) {
    const { flyBall } = Utils;
    const ch = document.getElementById(channelId);
    if (ch) flyBall(ch, { dir: dir || 'l2r', label: label || '•', color: color || 'var(--blue)', dur: '0.9s', top: '50%' });
}

// 高亮某个区，让人看清当前在哪边执行
function authGlow(zoneId, on, color) {
    const el = document.getElementById(zoneId);
    if (!el) return;
    el.style.boxShadow = on ? ('0 0 18px ' + (color || 'rgba(0,229,255,.35)')) : 'none';
}

// 生成一枚 cookie 徽章 HTML（用于表达浏览器持有的凭证）
function cookieBadge(text, color) {
    return '<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(234,179,8,.15);'
        + 'border:1px solid ' + (color || 'var(--yellow)') + ';color:' + (color || 'var(--yellow)')
        + ';border-radius:14px;padding:3px 10px;font-family:var(--mono);font-size:11px">🍪 ' + text + '</span>';
}

// ==================== M8-01 认证原理（React/Next） ====================
Simulators.authTheory = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 认证原理（React/Next） =====', 'info');
    explain('认证 = 登录后服务端发放凭证，后续请求带凭证证明身份，服务端逐次校验。', 'info');
    setMetrics('0', '凭证', '会话制');

    viz(authStage({
        browserTitle: '🌐 浏览器（用户）',
        serverTitle: '🖥️ 服务端（发证 / 验证）',
        dbTitle: '🗄️ 数据库（用户 / 会话）',
        browserBody: `
            <div style="font-size:11px;color:var(--text-muted);margin-bottom:8px">登录表单</div>
            <div style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:7px;font-size:11px;font-family:var(--mono)">email: a@b.com<br>password: ••••••••</div>
            <div id="at-cookie" style="margin-top:12px;min-height:26px">尚无凭证</div>`,
        serverBody: `<div id="at-srv" style="font-size:12px;color:var(--text-dim)">等待登录请求…</div>`,
        dbBody: `<div id="at-db" style="font-size:11px;font-family:var(--mono);color:var(--text-muted)">users: [a@b.com]<br>sessions: 空</div>`
    }));

    State.setTimeout(() => {
        explain('① 第一步：用户在浏览器提交邮箱 + 密码，作为登录凭据发往服务端。', 'info');
        codeHL([2]);
        authFly('chan-bs', '🔑', 'var(--blue)', 'l2r');
        authGlow('br-zone', true);
        authStatus('浏览器 → 服务端：提交 email + password 登录');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 服务端查库找到用户，校验密码（与哈希比对）通过，确认身份属实。', 'info');
        codeHL([8, 9, 13]);
        authGlow('br-zone', false);
        authGlow('sv-zone', true, 'rgba(34,197,94,.35)');
        authFly('chan-sd', '🔍', 'var(--purple)', 'l2r');
        if ($('at-srv')) { $('at-srv').innerHTML = '✅ 用户存在<br>✅ 密码校验通过'; $('at-srv').style.color = 'var(--green)'; }
        authStatus('服务端：查库校验密码 → 身份属实', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 核心：服务端创建会话记录，并把 sessionId 装进 HttpOnly cookie 下发。', 'info');
        codeHL([14, 15]);
        if ($('at-db')) { $('at-db').innerHTML = 'users: [a@b.com]<br>sessions: [s_9f3 → a@b.com]'; $('at-db').style.color = 'var(--purple)'; }
        authFly('chan-sb', '🍪', 'var(--yellow)', 'r2l');
        if ($('at-cookie')) $('at-cookie').innerHTML = cookieBadge('auth_session=s_9f3');
        authStatus('服务端 → 浏览器：发放凭证（sessionId 写入 cookie）', 'var(--yellow)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 之后每次请求，浏览器自动带上该 cookie；服务端读取并校验会话确认是谁。', 'info');
        codeHL([19, 20, 21]);
        authGlow('sv-zone', false);
        authGlow('br-zone', true);
        authFly('chan-bs', '🍪', 'var(--yellow)', 'l2r');
        if ($('at-srv')) { $('at-srv').innerHTML = '收到请求 + cookie<br>validateSession(s_9f3) ✅'; $('at-srv').style.color = 'var(--blue)'; }
        authStatus('浏览器 → 服务端：后续请求自动携带 cookie 证明身份', 'var(--blue)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 校验通过即「已认证」，返回受保护内容；无凭证或失效则视为游客。', 'success');
        codeHL([22]);
        authGlow('br-zone', false);
        if ($('at-srv')) { $('at-srv').innerHTML = '✅ 已认证：return user<br>（无凭证 → 游客）'; $('at-srv').style.color = 'var(--green)'; }
        authStatus('✓ 一次完整认证：发证 → 持证 → 验证', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 认证三段式：登录发凭证、请求带凭证、服务端验凭证，贯穿后续所有知识点。', 'success');
        authStatus('✓ 演示完成：理解凭证(session/token)的发放与校验闭环', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M8-02 用户注册：提取与校验输入 ====================
Simulators.signupValidate = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 用户注册：提取与校验输入 =====', 'info');
    explain('从表单提取邮箱密码，做服务端格式与长度校验，通过才进入存储。', 'info');
    setMetrics('0', '校验', '服务端');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="display:flex;gap:10px;align-items:stretch">
                <div style="flex:1;border:1px solid var(--blue);border-radius:10px;overflow:hidden">
                    <div style="background:rgba(0,229,255,.12);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">📝 注册表单（提取输入）</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px">
                        <div id="sg-email" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px;font-size:12px;font-family:var(--mono)">email: "abc"</div>
                        <div id="sg-pwd" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px;font-size:12px;font-family:var(--mono)">password: "123"</div>
                    </div>
                </div>
                <div style="flex:1;border:1px solid var(--green);border-radius:10px;overflow:hidden">
                    <div style="background:rgba(34,197,94,.12);color:var(--green);text-align:center;padding:7px;font-size:12px;font-weight:bold">🛡️ 服务端校验</div>
                    <div id="sg-checks" style="padding:10px;display:flex;flex-direction:column;gap:6px;font-size:12px"></div>
                </div>
            </div>
            <div id="auth-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备校验…</div>
        </div>`);

    const addCheck = (text, color) => {
        if (!$('sg-checks')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.25);border-left:3px solid ${color};border-radius:0 6px 6px 0;padding:6px 8px;font-size:11px;color:var(--text)`;
        e.innerHTML = text;
        $('sg-checks').appendChild(e);
    };

    State.setTimeout(() => {
        explain('① 提交后在服务端用 formData.get 提取 email 与 password。', 'info');
        codeHL([5, 6]);
        authStatus('服务端：const email = formData.get(\'email\') …');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 校验邮箱格式：缺少 @ 视为非法（演示用 "abc" 即不合法）。', 'warn');
        codeHL([10, 11]);
        if ($('sg-email')) { $('sg-email').style.borderColor = 'var(--red)'; $('sg-email').classList.add('blink'); }
        addCheck('✗ email "abc" 缺少 @ → 不合法', 'var(--red)');
        authStatus('校验邮箱：!email.includes(\'@\') → 记录错误', 'var(--red)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 校验密码长度：少于 8 位拒绝（演示用 "123" 太短）。', 'warn');
        codeHL([13, 14]);
        if ($('sg-pwd')) { $('sg-pwd').style.borderColor = 'var(--red)'; $('sg-pwd').classList.add('blink'); }
        addCheck('✗ password "123" 长度 < 8 → 太短', 'var(--red)');
        authStatus('校验密码：password.length < 8 → 记录错误', 'var(--red)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 有错误就回传 errors，前端回显并保留输入；绝不只信任前端校验。', 'info');
        codeHL([18, 19]);
        if ($('sg-email')) $('sg-email').classList.remove('blink');
        if ($('sg-pwd')) $('sg-pwd').classList.remove('blink');
        addCheck('↩ return { errors } → 前端回显错误', 'var(--yellow)');
        authStatus('校验未通过：把 errors 回传组件，停在注册页', 'var(--yellow)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 修正为合法输入后校验全过，才放行进入「哈希密码并存储」。', 'success');
        codeHL([22, 23]);
        if ($('sg-email')) { $('sg-email').innerHTML = 'email: "a@b.com" ✅'; $('sg-email').style.borderColor = 'var(--green)'; }
        if ($('sg-pwd')) { $('sg-pwd').innerHTML = 'password: "Str0ngPwd!" ✅'; $('sg-pwd').style.borderColor = 'var(--green)'; }
        addCheck('✓ 全部通过 → createUser(email, password)', 'var(--green)');
        authStatus('✓ 校验通过：进入下一步存储流程', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 注册第一关是「服务端校验」：格式 + 长度双卡口，是安全存储的前提。', 'success');
        authStatus('✓ 演示完成：提取 → 校验 → 放行/回显', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M8-03 密码哈希 & 正确存储 & 去重 ====================
Simulators.passwordHash = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 密码哈希 & 正确存储 & 去重 =====', 'info');
    explain('绝不存明文！用 bcrypt 加盐哈希；入库前先查邮箱唯一，避免重复注册。', 'warn');
    setMetrics('0', 'bcrypt', '不可逆');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="border:1px solid var(--purple);border-radius:10px;overflow:hidden">
                <div style="background:rgba(168,85,247,.12);color:var(--purple);padding:7px 10px;font-size:12px;font-weight:bold">① 邮箱唯一性检查（去重）</div>
                <div id="ph-unique" style="padding:10px;font-size:12px;color:var(--text-dim);font-family:var(--mono)">db.user.findUnique({ email }) …</div>
            </div>
            <div style="border:1px solid var(--pink);border-radius:10px;overflow:hidden">
                <div style="background:rgba(236,72,153,.12);color:var(--pink);padding:7px 10px;font-size:12px;font-weight:bold">② 密码：明文 → bcrypt 加盐哈希</div>
                <div style="padding:10px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12px">
                    <span id="ph-plain" style="font-family:var(--mono);background:rgba(239,68,68,.12);border:1px solid var(--red);padding:6px 10px;border-radius:6px;color:var(--text)">明文 "Str0ngPwd!"</span>
                    <span id="ph-salt" style="color:var(--pink);opacity:.4">+ salt → bcrypt(cost=12) →</span>
                    <span id="ph-hash" style="font-family:var(--mono);background:rgba(0,0,0,.3);padding:6px 10px;border-radius:6px;color:var(--text-muted);word-break:break-all">…</span>
                </div>
            </div>
            <div style="border:1px solid var(--green);border-radius:10px;overflow:hidden">
                <div style="background:rgba(34,197,94,.12);color:var(--green);padding:7px 10px;font-size:12px;font-weight:bold">③ 入库：只存哈希，绝不存明文</div>
                <div id="ph-db" style="padding:10px;font-size:11px;font-family:var(--mono);color:var(--text-muted)">db.user：空</div>
            </div>
            <div id="auth-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`);

    State.setTimeout(() => {
        explain('① 入库前先查邮箱是否已存在，确保唯一，避免同邮箱重复注册。', 'info');
        codeHL([7, 8]);
        if ($('ph-unique')) { $('ph-unique').innerHTML = '🔍 findUnique({ email: "a@b.com" }) → null（未注册）'; $('ph-unique').style.color = 'var(--green)'; }
        authStatus('去重检查：邮箱未被占用，可继续注册', 'var(--green)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 若邮箱已存在则直接抛错拒绝（演示：换成已注册邮箱的情况）。', 'warn');
        codeHL([9]);
        if ($('ph-unique')) { $('ph-unique').innerHTML = '⚠️ 若已存在 → throw "该邮箱已被注册"（拒绝）'; $('ph-unique').style.color = 'var(--yellow)'; }
        authStatus('去重保护：已注册邮箱会被拒绝，避免重复账号', 'var(--yellow)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 安全红线：绝不存明文！用 bcrypt 给密码加盐后做单向哈希。', 'warn');
        codeHL([12, 13]);
        if ($('ph-plain')) $('ph-plain').classList.add('blink');
        if ($('ph-salt')) { $('ph-salt').style.opacity = '1'; $('ph-salt').classList.add('cpu-flash'); }
        authStatus('哈希：bcrypt.hash(password, 12) —— 加盐 + 单向不可逆', 'var(--pink)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 得到形如 $2a$12$… 的哈希串；含盐，同一密码每次结果都不同。', 'info');
        codeHL([13]);
        if ($('ph-plain')) $('ph-plain').classList.remove('blink');
        if ($('ph-hash')) { $('ph-hash').innerHTML = '$2a$12$N9qo8uLO...Wq'; $('ph-hash').style.color = 'var(--green)'; $('ph-hash').classList.add('bounce-in'); }
        authStatus('哈希完成：明文不可由哈希反推，泄库也难破解', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 只把哈希值写入数据库，password 字段永远见不到明文。', 'success');
        codeHL([16, 17]);
        if ($('ph-db')) { $('ph-db').innerHTML = 'db.user：<br>{ email:"a@b.com", password:"$2a$12$N9qo8u..." }'; $('ph-db').style.color = 'var(--green)'; }
        authStatus('入库：data.password = hash（绝不是明文）', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 登录时用 bcrypt.compare(明文, 哈希) 比对，无需也无法解密哈希。', 'success');
        codeHL([23, 24]);
        authStatus('✓ 演示完成：去重 + 加盐哈希 + 只存哈希', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M8-04 Lucia 实例 & next-auth 选型 ====================
Simulators.authPackage = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== Lucia 实例 & next-auth 选型 =====', 'info');
    explain('用成熟库管认证：App Router 用 Lucia 建实例，Pages Router 用 next-auth 配 Credentials。', 'info');
    setMetrics('0', '选型', '两套体系');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="display:flex;gap:12px;align-items:stretch">
                <div id="ap-lucia" style="flex:1;border:1px solid var(--border);border-radius:10px;padding:12px;transition:all .3s">
                    <div style="color:var(--blue);font-size:13px;font-weight:bold;margin-bottom:10px">🅰️ App Router · Lucia</div>
                    <div id="ap-lucia-steps" style="display:flex;flex-direction:column;gap:6px"></div>
                </div>
                <div id="ap-nextauth" style="flex:1;border:1px solid var(--border);border-radius:10px;padding:12px;transition:all .3s">
                    <div style="color:var(--purple);font-size:13px;font-weight:bold;margin-bottom:10px">🅿️ Pages Router · next-auth</div>
                    <div id="ap-na-steps" style="display:flex;flex-direction:column;gap:6px"></div>
                </div>
            </div>
            <div id="auth-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备选型…</div>
        </div>`);

    const addStep = (boxId, text, color) => {
        if (!$(boxId)) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.25);border-left:3px solid ${color};border-radius:0 6px 6px 0;padding:6px 8px;font-size:11px;color:var(--text)`;
        e.innerHTML = text;
        $(boxId).appendChild(e);
    };

    State.setTimeout(() => {
        explain('① 别自己造认证轮子：用成熟库统一管理 user/session、cookie 与安全细节。', 'info');
        codeHL([1]);
        authStatus('选型原则：认证易出安全漏洞，优先用经过审计的成熟库');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② App Router 选 Lucia：new Lucia(adapter, {...}) 创建实例，绑定数据库适配器。', 'info');
        codeHL([6, 7]);
        if ($('ap-lucia')) $('ap-lucia').style.borderColor = 'var(--blue)';
        addStep('ap-lucia-steps', '① <b>new Lucia(adapter, {...})</b> 建实例', 'var(--blue)');
        authGlow('ap-lucia', true);
        authStatus('Lucia：用 adapter 连接 user/session 表，框架无关、控制力强', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ Lucia 实例里配置 sessionCookie（过期策略、secure），以及用户属性映射。', 'info');
        codeHL([8, 9, 10, 11]);
        addStep('ap-lucia-steps', '② 配 <b>sessionCookie</b> + getUserAttributes', 'var(--blue)');
        authStatus('Lucia：集中配置 cookie 安全属性与用户字段暴露', 'var(--blue)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ Pages Router 选 next-auth：在 [...nextauth].js 配 CredentialsProvider。', 'info');
        codeHL([16, 17, 20, 21]);
        authGlow('ap-lucia', false);
        if ($('ap-nextauth')) $('ap-nextauth').style.borderColor = 'var(--purple)';
        addStep('ap-na-steps', '① <b>NextAuth({ providers:[...] })</b>', 'var(--purple)');
        addStep('ap-na-steps', '② <b>CredentialsProvider</b>（邮箱密码登录）', 'var(--purple)');
        authGlow('ap-nextauth', true, 'rgba(168,85,247,.35)');
        authStatus('next-auth：声明式配置 Provider，封装会话与回调', 'var(--purple)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ authorize 里校验账号密码，返回 user 即登录成功、返回 null 即失败。', 'info');
        codeHL([22, 23, 24]);
        addStep('ap-na-steps', '③ <b>authorize()</b> 校验 → 返回 user / null', 'var(--purple)');
        authStatus('next-auth：authorize 决定凭证是否有效', 'var(--purple)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 选型结论：App Router→Lucia（实例化、可控）；Pages Router→next-auth（开箱即用）。', 'success');
        codeHL([28]);
        authGlow('ap-nextauth', false);
        authStatus('✓ 演示完成：按路由体系选择认证库', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M8-05 session 与 cookie 配置 ====================
Simulators.sessionCookie = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== session 与 cookie 配置 =====', 'info');
    explain('登录成功 → 建 session 记录 → 把 sessionId 写入 HttpOnly cookie 下发浏览器。', 'info');
    setMetrics('0', 'HttpOnly', '会话制');

    viz(authStage({
        browserTitle: '🌐 浏览器（接收 cookie）',
        serverTitle: '🖥️ 服务端（建会话 / 写 cookie）',
        dbTitle: '🗄️ sessions 表',
        browserBody: `<div id="sc-cookie" style="min-height:26px;color:var(--text-muted);font-size:12px">尚无 cookie</div>`,
        serverBody: `<div id="sc-srv" style="font-size:12px;color:var(--text-dim)">登录已通过，准备建会话…</div>`,
        dbBody: `<div id="sc-db" style="font-size:11px;font-family:var(--mono);color:var(--text-muted)">sessions：空</div>`
    }));

    State.setTimeout(() => {
        explain('① 登录校验通过后，调用 lucia.createSession(userId) 在库里建一条会话记录。', 'info');
        codeHL([5, 7]);
        authGlow('sv-zone', true, 'rgba(34,197,94,.35)');
        authFly('chan-sd', '✎', 'var(--purple)', 'l2r');
        if ($('sc-db')) { $('sc-db').innerHTML = 'sessions：<br>{ id:"s_9f3", userId:1, expiresAt:… }'; $('sc-db').style.color = 'var(--purple)'; }
        if ($('sc-srv')) { $('sc-srv').innerHTML = '✅ createSession → s_9f3'; $('sc-srv').style.color = 'var(--green)'; }
        authStatus('服务端：在 sessions 表创建会话记录，得到 sessionId', 'var(--green)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 由 sessionId 生成 session cookie：含名称、值与一组安全属性。', 'info');
        codeHL([10]);
        if ($('sc-srv')) { $('sc-srv').innerHTML = '✅ createSessionCookie(s_9f3)<br>name=auth_session value=s_9f3'; $('sc-srv').style.color = 'var(--green)'; }
        authStatus('服务端：createSessionCookie 把 sessionId 包装成 cookie', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 关键属性 HttpOnly：让前端 JS 读不到 cookie，防止 XSS 窃取凭证。', 'warn');
        codeHL([13, 14, 15]);
        if ($('sc-srv')) { $('sc-srv').innerHTML = 'attributes:<br>{ httpOnly, secure, sameSite, path, maxAge }'; $('sc-srv').style.color = 'var(--yellow)'; }
        authStatus('安全属性：HttpOnly + Secure + SameSite 共同保护凭证', 'var(--yellow)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 用 cookies().set(name, value, attributes) 把 cookie 写进响应。', 'info');
        codeHL([13, 16]);
        authGlow('sv-zone', false);
        authFly('chan-sb', '🍪', 'var(--yellow)', 'r2l');
        authStatus('服务端 → 浏览器：Set-Cookie 随响应下发', 'var(--yellow)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 浏览器收下并保存 cookie，此后同站请求会自动携带它。', 'success');
        codeHL([12]);
        authGlow('br-zone', true);
        if ($('sc-cookie')) $('sc-cookie').innerHTML = cookieBadge('auth_session=s_9f3') + '<div style="font-size:10px;color:var(--text-muted);margin-top:6px">🔒 HttpOnly（JS 不可读）</div>';
        authStatus('✓ 浏览器持有 HttpOnly cookie，登录态建立', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ session+cookie：服务端存会话、浏览器存 sessionId，二者配对维持登录态。', 'success');
        authGlow('br-zone', false);
        authStatus('✓ 演示完成：建 session → 写 HttpOnly cookie → 下发', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M8-06 验证会话 & 管理会话 ====================
Simulators.verifySession = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 验证会话 & 管理会话 =====', 'info');
    explain('每次请求读 cookie 取 sessionId，查库校验有效性，并按需刷新或清除 cookie。', 'info');
    setMetrics('0', 'validate', '每请求');

    viz(authStage({
        browserTitle: '🌐 浏览器（带 cookie 请求）',
        serverTitle: '🖥️ validateRequest()',
        dbTitle: '🗄️ sessions 表',
        browserBody: `<div id="vs-cookie" style="min-height:26px">${cookieBadge('auth_session=s_9f3')}</div>`,
        serverBody: `<div id="vs-srv" style="font-size:12px;color:var(--text-dim)">等待请求…</div>`,
        dbBody: `<div id="vs-db" style="font-size:11px;font-family:var(--mono);color:var(--text-muted)">sessions：<br>{ s_9f3 → user1, 未过期 }</div>`
    }));

    State.setTimeout(() => {
        explain('① 任何请求到来，先从 cookie 里读出 sessionId（没有就直接当游客）。', 'info');
        codeHL([8, 9]);
        authGlow('br-zone', true);
        authFly('chan-bs', '🍪', 'var(--yellow)', 'l2r');
        if ($('vs-srv')) { $('vs-srv').innerHTML = '读取 cookie → sessionId = s_9f3'; $('vs-srv').style.color = 'var(--blue)'; }
        authStatus('服务端：cookies().get(sessionCookieName)?.value', 'var(--blue)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 无 sessionId 直接返回 { user:null }，视为未登录游客。', 'info');
        codeHL([10, 11]);
        if ($('vs-srv')) { $('vs-srv').innerHTML = '若无 sessionId → return { user:null }'; $('vs-srv').style.color = 'var(--text-dim)'; }
        authStatus('无凭证分支：当作游客处理', 'var(--text-dim)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 有 sessionId 则查库 validateSession：确认会话存在且未过期。', 'info');
        codeHL([15]);
        authGlow('br-zone', false);
        authGlow('sv-zone', true, 'rgba(34,197,94,.35)');
        authFly('chan-sd', '🔍', 'var(--purple)', 'l2r');
        if ($('vs-srv')) { $('vs-srv').innerHTML = 'validateSession(s_9f3)<br>✅ 有效 → user1'; $('vs-srv').style.color = 'var(--green)'; }
        authStatus('服务端：查库校验会话 → 有效，取出 user', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 会话被刷新(fresh)时，重新下发 cookie 延长有效期（滚动续期）。', 'info');
        codeHL([18, 19, 20]);
        authFly('chan-sb', '🍪', 'var(--yellow)', 'r2l');
        if ($('vs-cookie')) $('vs-cookie').innerHTML = cookieBadge('auth_session=s_9f3（已续期）', 'var(--green)');
        authStatus('管理会话：session.fresh → 重新 set cookie 续期', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 若会话失效则下发空白 cookie 清除登录态；前端用 SessionProvider 读当前用户。', 'warn');
        codeHL([22, 23, 24]);
        authGlow('sv-zone', false);
        if ($('vs-db')) { $('vs-db').innerHTML = 'sessions：<br>{ s_9f3 → 已过期/删除 }'; $('vs-db').style.color = 'var(--red)'; }
        if ($('vs-cookie')) $('vs-cookie').innerHTML = cookieBadge('auth_session=（空白）', 'var(--red)');
        authStatus('失效分支：createBlankSessionCookie 清除浏览器凭证', 'var(--red)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 验证会话是认证的「每请求关卡」：取证 → 查库 → 续期/清除 → 返回 user。', 'success');
        codeHL([25]);
        authStatus('✓ 演示完成：validateRequest 统一校验与维护会话', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M8-07 路由保护（客户端/服务端守卫） ====================
Simulators.routeProtect = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 路由保护（客户端/服务端守卫） =====', 'info');
    explain('服务端守卫渲染前校验并重定向；客户端守卫在组件内检查 session 再跳转。', 'info');
    setMetrics('0', '守卫', '重定向');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="display:flex;gap:12px;align-items:stretch">
                <div id="rp-server" style="flex:1;border:1px solid var(--green);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(34,197,94,.12);color:var(--green);text-align:center;padding:7px;font-size:12px;font-weight:bold">🖥️ 服务端守卫（渲染前）</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px;font-size:11px">
                        <div id="rp-s1" style="background:rgba(0,0,0,.3);border-radius:6px;padding:7px;color:var(--text-dim)">请求 /dashboard</div>
                        <div id="rp-s2" style="background:rgba(0,0,0,.3);border-radius:6px;padding:7px;color:var(--text-dim)">validateRequest() 校验</div>
                        <div id="rp-s3" style="background:rgba(0,0,0,.3);border-radius:6px;padding:7px;color:var(--text-dim)">未登录 → redirect('/login')</div>
                    </div>
                </div>
                <div id="rp-client" style="flex:1;border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.12);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">💻 客户端守卫（组件内）</div>
                    <div style="padding:10px;display:flex;flex-direction:column;gap:8px;font-size:11px">
                        <div id="rp-c1" style="background:rgba(0,0,0,.3);border-radius:6px;padding:7px;color:var(--text-dim)">组件挂载，useSession()</div>
                        <div id="rp-c2" style="background:rgba(0,0,0,.3);border-radius:6px;padding:7px;color:var(--text-dim)">status==='loading' → 显示加载</div>
                        <div id="rp-c3" style="background:rgba(0,0,0,.3);border-radius:6px;padding:7px;color:var(--text-dim)">无 session → router.push('/login')</div>
                    </div>
                </div>
            </div>
            <div id="auth-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备演示两类守卫…</div>
        </div>`);

    const mark = (id, color, text) => {
        if (!$(id)) return;
        $(id).style.color = color;
        $(id).style.borderLeft = '3px solid ' + color;
        if (text) $(id).innerHTML = text;
        $(id).classList.add('data-in');
    };

    State.setTimeout(() => {
        explain('① 服务端守卫在 Server Component 内、渲染「之前」执行校验。', 'info');
        codeHL([6, 7]);
        authGlow('rp-server', true, 'rgba(34,197,94,.35)');
        mark('rp-s1', 'var(--green)');
        authStatus('服务端：请求 /dashboard，进入页面组件先跑校验', 'var(--green)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 校验未通过直接 redirect，未登录用户根本看不到页面内容（更安全）。', 'success');
        codeHL([8, 9, 10]);
        mark('rp-s2', 'var(--green)');
        mark('rp-s3', 'var(--pink)', '🚫 未登录 → redirect(\'/login\')（渲染前拦截）');
        authStatus('服务端守卫优点：渲染前重定向，不泄露任何受保护内容', 'var(--pink)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 客户端守卫在 Client Component 内用 useSession 读取会话状态。', 'info');
        codeHL([17, 22]);
        authGlow('rp-server', false);
        authGlow('rp-client', true);
        mark('rp-c1', 'var(--blue)');
        authStatus('客户端：组件挂载后才能拿到 session（先到达组件）', 'var(--blue)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 加载中先显示占位；这就是客户端守卫的代价——页面会先渲染再判断。', 'warn');
        codeHL([24]);
        mark('rp-c2', 'var(--yellow)');
        authStatus('客户端：status==="loading" 期间显示加载占位', 'var(--yellow)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 无 session 时用 router.push 跳转登录页（跳转发生在客户端）。', 'info');
        codeHL([25, 26, 27]);
        mark('rp-c3', 'var(--pink)', '🚫 无 session → router.push(\'/login\')');
        authGlow('rp-client', false);
        authStatus('客户端守卫：组件内检查后再跳转，适合纯前端交互保护', 'var(--pink)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 优先服务端守卫（渲染前拦截、不泄露）；客户端守卫用于补充交互态保护。', 'success');
        authStatus('✓ 演示完成：服务端 redirect vs 客户端 router.push', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M8-08 登录 / 登出 ====================
Simulators.loginLogout = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 登录 / 登出 =====', 'info');
    explain('登录：校验凭证→建会话→下发 cookie；登出：销毁 session→清空 cookie。', 'info');
    setMetrics('0', '建/销', '会话');

    viz(authStage({
        browserTitle: '🌐 浏览器',
        serverTitle: '🖥️ Server Action（login / logout）',
        dbTitle: '🗄️ sessions 表',
        browserBody: `<div id="ll-cookie" style="min-height:26px;color:var(--text-muted);font-size:12px">未登录，无 cookie</div>`,
        serverBody: `<div id="ll-srv" style="font-size:12px;color:var(--text-dim)">等待操作…</div>`,
        dbBody: `<div id="ll-db" style="font-size:11px;font-family:var(--mono);color:var(--text-muted)">sessions：空</div>`
    }));

    State.setTimeout(() => {
        explain('① 登录：用户提交邮箱密码，Server Action 调 verifyUser 校验凭证。', 'info');
        codeHL([8, 9, 10]);
        authGlow('br-zone', true);
        authFly('chan-bs', '🔑', 'var(--blue)', 'l2r');
        if ($('ll-srv')) { $('ll-srv').innerHTML = 'login(): verifyUser(email, pwd)<br>✅ 凭证有效'; $('ll-srv').style.color = 'var(--green)'; }
        authStatus('登录：校验邮箱 + 密码（密码走 bcrypt.compare）', 'var(--green)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 校验失败返回错误；本演示校验通过，进入建会话步骤。', 'info');
        codeHL([11, 12]);
        if ($('ll-srv')) { $('ll-srv').innerHTML = '若失败 → return { error }<br>本例通过，继续建会话'; $('ll-srv').style.color = 'var(--blue)'; }
        authStatus('登录：凭证错误会被拒绝并回显，避免泄露具体原因', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 建会话 + 下发 cookie，浏览器获得登录凭证，登录闭环完成。', 'success');
        codeHL([14, 15, 16]);
        authGlow('br-zone', false);
        authGlow('sv-zone', true, 'rgba(34,197,94,.35)');
        if ($('ll-db')) { $('ll-db').innerHTML = 'sessions：<br>{ s_9f3 → user1 }'; $('ll-db').style.color = 'var(--purple)'; }
        authFly('chan-sb', '🍪', 'var(--yellow)', 'r2l');
        if ($('ll-cookie')) $('ll-cookie').innerHTML = cookieBadge('auth_session=s_9f3', 'var(--green)') + '<div style="font-size:10px;color:var(--green);margin-top:6px">✅ 已登录</div>';
        authStatus('登录成功：createSession + set cookie → 已登录', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 登出：先 validateRequest 拿到当前 session，再 invalidateSession 销毁它。', 'info');
        codeHL([22, 23, 24]);
        authGlow('sv-zone', true, 'rgba(236,72,153,.35)');
        if ($('ll-db')) { $('ll-db').innerHTML = 'sessions：<br>{ s_9f3 → 已删除 }'; $('ll-db').style.color = 'var(--red)'; }
        if ($('ll-srv')) { $('ll-srv').innerHTML = 'logout(): invalidateSession(s_9f3)<br>🗑️ 服务端会话已销毁'; $('ll-srv').style.color = 'var(--red)'; }
        authStatus('登出：销毁服务端 session 记录（凭证作废）', 'var(--red)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 再下发空白 cookie 覆盖浏览器原 cookie，彻底清除登录态。', 'success');
        codeHL([25, 26]);
        authGlow('sv-zone', false);
        authFly('chan-sb', '🧹', 'var(--red)', 'r2l');
        if ($('ll-cookie')) $('ll-cookie').innerHTML = cookieBadge('auth_session=（空白）', 'var(--red)') + '<div style="font-size:10px;color:var(--text-muted);margin-top:6px">已登出</div>';
        authStatus('登出：createBlankSessionCookie 清除浏览器 cookie', 'var(--red)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 登录建会话+发 cookie，登出销会话+清 cookie，两端状态始终配对一致。', 'success');
        codeHL([27]);
        authStatus('✓ 演示完成：登录 / 登出完整闭环', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M8-09 保护 API 路由 & 改密码 ====================
Simulators.protectApiChangepw = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 保护 API 路由 & 改密码 =====', 'info');
    explain('API 内先校验 session 再处理；改密码须校验旧密码、哈希新密码后更新。', 'info');
    setMetrics('0', '401/200', '守卫');

    viz(authStage({
        browserTitle: '🌐 客户端（POST /api/account）',
        serverTitle: '🖥️ API 路由（守卫 + 改密码）',
        dbTitle: '🗄️ db.user',
        browserBody: `<div id="pa-cookie" style="min-height:26px">${cookieBadge('auth_session=s_9f3')}</div>
            <div style="margin-top:10px;font-size:11px;font-family:var(--mono);color:var(--text-muted)">body: { oldPassword, newPassword }</div>`,
        serverBody: `<div id="pa-srv" style="font-size:12px;color:var(--text-dim)">等待请求…</div>`,
        dbBody: `<div id="pa-db" style="font-size:11px;font-family:var(--mono);color:var(--text-muted)">user1.password:<br>$2a$12$OLD...</div>`
    }));

    State.setTimeout(() => {
        explain('① 第一道关：API 路由开头先 validateRequest 校验 session。', 'info');
        codeHL([8, 9]);
        authGlow('br-zone', true);
        authFly('chan-bs', '🍪', 'var(--yellow)', 'l2r');
        if ($('pa-srv')) { $('pa-srv').innerHTML = 'validateRequest() → 取当前 user'; $('pa-srv').style.color = 'var(--blue)'; }
        authStatus('API 守卫：处理任何业务前，先确认调用者已登录', 'var(--blue)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 未登录直接返回 401，绝不执行后续逻辑（防止越权操作）。', 'warn');
        codeHL([10, 11]);
        if ($('pa-srv')) { $('pa-srv').innerHTML = '若无 user → return 401 未授权<br>（本例已登录，放行）'; $('pa-srv').style.color = 'var(--yellow)'; }
        authStatus('API 守卫：!user → 401，挡住未授权请求', 'var(--yellow)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 改密码第一步：取出旧密码，用 bcrypt.compare 与库里哈希比对。', 'info');
        codeHL([15, 16, 17]);
        authGlow('br-zone', false);
        authGlow('sv-zone', true, 'rgba(34,197,94,.35)');
        authFly('chan-sd', '🔍', 'var(--purple)', 'l2r');
        if ($('pa-srv')) { $('pa-srv').innerHTML = 'bcrypt.compare(oldPassword, hash)<br>✅ 旧密码正确'; $('pa-srv').style.color = 'var(--green)'; }
        authStatus('改密码：必须先验证旧密码，防止他人冒改', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 旧密码不对就返回 400 拒绝；正确才继续。', 'warn');
        codeHL([18, 19]);
        if ($('pa-srv')) { $('pa-srv').innerHTML = '若旧密码错 → return 400<br>本例正确，继续改密'; $('pa-srv').style.color = 'var(--blue)'; }
        authStatus('改密码：旧密码校验失败直接 400 拒绝', 'var(--blue)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 把新密码 bcrypt 加盐哈希后更新（依旧绝不存明文），返回 200。', 'success');
        codeHL([22, 23, 24]);
        authFly('chan-sd', '✎', 'var(--purple)', 'l2r');
        if ($('pa-db')) { $('pa-db').innerHTML = 'user1.password:<br>$2a$12$NEW...（已更新）'; $('pa-db').style.color = 'var(--green)'; }
        authGlow('sv-zone', false);
        authFly('chan-sb', '✓', 'var(--green)', 'r2l');
        if ($('pa-srv')) { $('pa-srv').innerHTML = 'bcrypt.hash(newPassword,12) → update<br>✅ return 200'; $('pa-srv').style.color = 'var(--green)'; }
        authStatus('改密码：新密码哈希后更新，返回成功', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 保护 API = 先 session 守卫再处理；改密码 = 验旧 + 哈希新，安全实践贯穿始终。', 'success');
        authStatus('✓ 演示完成：API 守卫 + 旧密码校验 + 新密码哈希', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};
