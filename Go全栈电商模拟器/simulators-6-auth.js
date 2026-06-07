/**
 * 模块六 · 认证与授权 —— 主面板模拟器
 *
 * 对应章节：第 6 章（登录页 / writeJSON / bcrypt / token / 中间件）与第 7 章（前端会话 / scs 存库）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染动画。
 *
 * 约定：
 *   - 所有定时器使用 State.setTimeout（严禁裸 setTimeout）
 *   - 所有 DOM 访问用 if ($('xxx')) 防御
 *   - 每步用 codeHL(行号) 点亮 codes/code-6-auth.js 中对应代码行（行号已逐行核对，不越界）
 *   - 结尾必须 explain('✓...', 'success') + State.setRunning(mod, false)
 *
 * 内容来源（铁律：只能来自字幕）：06/002-024、07/001-004。
 */

// 公共助手 spd / viz / setMetrics / codeHL 定义在 simulators-common.js（先加载）
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M6-01 登录流程（前端→后端认证） ====================
Simulators.loginFlow = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 登录流程 =====', 'info');
    explain('登录页 val() 先做表单校验，再把邮箱+密码以 JSON POST 到后端 /api/authenticate。', 'info');
    explain('后端验证通过后回 JSON，前端据 data.error 决定提示成功还是失败。', 'info');
    setMetrics('0', '-', 'fetch');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:12px">🔑 浏览器登录页 ↔ 后端认证接口</div>
            <div style="display:flex;align-items:stretch;justify-content:space-between;gap:10px">
                <div id="lf-front" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 6px;transition:all .3s">
                    <div style="font-size:22px">💻</div>
                    <div style="font-size:12px;color:var(--text)">登录页 login.page</div>
                    <div id="lf-form" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">email / password</div>
                </div>
                <div id="lf-pipe" class="viz-stage" style="flex:1;max-width:130px;height:60px;position:relative;align-self:center"></div>
                <div id="lf-back" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 6px;transition:all .3s">
                    <div style="font-size:22px">🖥️</div>
                    <div style="font-size:12px;color:var(--text)">后端 /api/authenticate</div>
                    <div id="lf-resp" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">JSON ?</div>
                </div>
            </div>
            <div id="lf-msg" style="margin-top:12px;min-height:18px;text-align:center;font-size:12px"></div>
            <div id="lf-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备提交登录表单...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① val() 先用 form.checkValidity() 做 HTML5 校验，未通过则标红并阻止提交。', 'info');
        codeHL([15, 16, 17, 22, 23]);
        if ($('lf-front')) { $('lf-front').style.borderColor = 'var(--blue)'; $('lf-front').style.background = 'rgba(0,229,255,.06)'; }
        if ($('lf-status')) $('lf-status').textContent = '表单校验通过（was-validated）';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 组装请求体：从两个输入框取 email 与 password。', 'info');
        codeHL([26, 27, 28]);
        if ($('lf-form')) { $('lf-form').textContent = '{ email, password }'; $('lf-form').style.color = 'var(--blue)'; }
        if ($('lf-status')) $('lf-status').textContent = 'payload = { email, password }';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ fetch POST {{.API}}/api/authenticate，请求头声明 Content-Type: application/json。', 'info');
        codeHL([30, 31, 32, 33, 37]);
        flyBall($('lf-pipe'), { dir: 'l2r', label: 'POST', color: 'var(--blue)', dur: '0.9s', top: '50%' });
        if ($('lf-back')) { $('lf-back').style.borderColor = 'var(--blue)'; $('lf-back').style.background = 'rgba(0,229,255,.06)'; }
        if ($('lf-status')) $('lf-status').textContent = 'fetch POST → 后端认证接口';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 后端校验完成，返回 JSON：含 error / message / authentication_token。', 'info');
        codeHL([38, 39, 40]);
        flyBall($('lf-pipe'), { dir: 'r2l', label: 'JSON', color: 'var(--green)', dur: '0.9s', top: '50%' });
        if ($('lf-resp')) { $('lf-resp').textContent = '{ error:false, token }'; $('lf-resp').style.color = 'var(--green)'; }
        if ($('lf-back')) { $('lf-back').style.borderColor = 'var(--green)'; }
        if ($('lf-status')) $('lf-status').textContent = 'response.json() 解析后端响应';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 据 data.error 分流：false → 存 token、提示成功；true → showError 显示错误信息。', 'success');
        codeHL([41, 45, 46, 48]);
        if ($('lf-msg')) { $('lf-msg').innerHTML = '<span style="color:var(--green)">✓ 登录成功！</span>'; }
        if ($('lf-front')) { $('lf-front').style.borderColor = 'var(--green)'; }
        if ($('lf-status')) $('lf-status').textContent = 'data.error === false → showSuccess';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('✓ 登录流程：前端校验 → JSON POST → 后端认证 → 据响应给出反馈，是前后端认证的起点。', 'success');
        if ($('lf-status')) $('lf-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M6-02 writeJSON 与错误 helper ====================
Simulators.writeJson = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== writeJSON 与错误 helper =====', 'info');
    explain('认证要反复读写 JSON，于是抽出 readJSON / writeJSON / badRequest / invalidCredentials 四个 helper。', 'info');
    explain('读：readJSON 限 1MB 并只允许单个 JSON 值；写：writeJSON 统一设头、写状态码、输出 JSON。', 'info');
    setMetrics('0', '-', 'helpers');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:12px">🧰 统一 API 响应的四个 helper</div>
            <div style="display:flex;flex-direction:column;gap:8px;max-width:420px;margin:0 auto">
                <div id="wj-h0" style="border:1px solid var(--border);border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:12px;display:flex;justify-content:space-between;transition:all .3s"><span>readJSON</span><span id="wj-s0" style="color:var(--text-muted)">读请求体</span></div>
                <div id="wj-h1" style="border:1px solid var(--border);border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:12px;display:flex;justify-content:space-between;transition:all .3s"><span>writeJSON</span><span id="wj-s1" style="color:var(--text-muted)">写响应</span></div>
                <div id="wj-h2" style="border:1px solid var(--border);border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:12px;display:flex;justify-content:space-between;transition:all .3s"><span>badRequest</span><span id="wj-s2" style="color:var(--text-muted)">400 错误</span></div>
                <div id="wj-h3" style="border:1px solid var(--border);border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:12px;display:flex;justify-content:space-between;transition:all .3s"><span>invalidCredentials</span><span id="wj-s3" style="color:var(--text-muted)">401 无效凭证</span></div>
            </div>
            <div id="wj-pipe" class="viz-stage" style="height:30px;position:relative;margin-top:10px"></div>
            <div id="wj-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备讲解 helper...</div>
        </div>
    `);

    const lit = (id, color) => { if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(0,229,255,.06)'; } };

    State.setTimeout(() => {
        explain('① readJSON 先用 MaxBytesReader 限制请求体不超过 1MB，挡掉恶意超大请求体。', 'info');
        codeHL([12, 13, 14, 15]);
        lit('wj-h0', 'var(--blue)');
        if ($('wj-s0')) { $('wj-s0').textContent = '限 1MB'; $('wj-s0').style.color = 'var(--blue)'; }
        if ($('wj-status')) $('wj-status').textContent = 'MaxBytesReader 限制 1MB';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 解码到 data 后再解码一次，若不是 EOF 说明有多个 JSON 值，返回错误。', 'info');
        codeHL([18, 19, 24, 25, 26, 27]);
        if ($('wj-s0')) { $('wj-s0').textContent = '✓ 单个 JSON'; $('wj-s0').style.color = 'var(--green)'; }
        if ($('wj-h0')) $('wj-h0').style.borderColor = 'var(--green)';
        if ($('wj-status')) $('wj-status').textContent = '只允许请求体含单个 JSON 值';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ writeJSON：MarshalIndent 生成 JSON，可选写入额外响应头，再设 Content-Type。', 'info');
        codeHL([34, 35, 41, 42, 48]);
        lit('wj-h1', 'var(--blue)');
        if ($('wj-status')) $('wj-status').textContent = 'MarshalIndent + 可选 headers';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ writeJSON 末尾 WriteHeader(status) 写状态码，再 w.Write(out) 输出 JSON。', 'info');
        codeHL([49, 50, 51]);
        flyBall($('wj-pipe'), { dir: 'l2r', label: 'JSON', color: 'var(--green)', dur: '0.8s', top: '50%' });
        if ($('wj-s1')) { $('wj-s1').textContent = '✓ 写出'; $('wj-s1').style.color = 'var(--green)'; }
        if ($('wj-h1')) $('wj-h1').style.borderColor = 'var(--green)';
        if ($('wj-status')) $('wj-status').textContent = 'WriteHeader + Write(out)';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ badRequest 复用 writeJSON 回 400；payload 带 error=true 与具体 message。', 'warn');
        codeHL([55, 60, 61, 62]);
        lit('wj-h2', 'var(--yellow)');
        if ($('wj-s2')) { $('wj-s2').textContent = '400 + message'; $('wj-s2').style.color = 'var(--yellow)'; }
        if ($('wj-h2')) $('wj-h2').style.borderColor = 'var(--yellow)';
        if ($('wj-status')) $('wj-status').textContent = 'badRequest → 400 StatusBadRequest';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('⑥ invalidCredentials 回 401，统一文案「invalid authentication credentials」，不泄露细节。', 'warn');
        codeHL([66, 71, 72, 73]);
        lit('wj-h3', 'var(--pink)');
        if ($('wj-s3')) { $('wj-s3').textContent = '401 无效凭证'; $('wj-s3').style.color = 'var(--pink)'; }
        if ($('wj-h3')) $('wj-h3').style.borderColor = 'var(--pink)';
        if ($('wj-status')) $('wj-status').textContent = 'invalidCredentials → 401 Unauthorized';
        setMetrics('6');
    }, spd(5700));

    State.setTimeout(() => {
        explain('✓ 四个 helper 把读写 JSON 与错误响应统一封装，让后续每个认证 handler 都简洁一致。', 'success');
        if ($('wj-status')) $('wj-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(6600));
};

// ==================== M6-03 密码校验 passwordMatches（bcrypt） ====================
Simulators.passwordMatch = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 密码校验 passwordMatches =====', 'info');
    explain('bcrypt.CompareHashAndPassword 用库里哈希的盐对明文重新哈希，再比对，匹配才放行。', 'info');
    explain('密码不匹配返回 (false, nil)（业务上的“密码错”），其它错误返回 (false, err)。', 'info');
    setMetrics('0', '-', 'bcrypt');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:12px">🔒 bcrypt 比对：库里哈希 vs 表单明文</div>
            <div style="display:flex;align-items:center;justify-content:space-around;gap:8px">
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-muted)">库里哈希 hash</div>
                    <div id="pm-hash" style="background:rgba(168,85,247,.15);border:1px solid var(--purple);border-radius:8px;padding:10px 14px;font-family:var(--mono);font-size:12px;color:var(--purple)">$2a$12$…</div>
                </div>
                <div id="pm-pipe" class="viz-stage" style="flex:1;max-width:120px;height:40px;position:relative"></div>
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-muted)">表单明文 password</div>
                    <div id="pm-pw" style="background:rgba(0,229,255,.12);border:1px solid var(--blue);border-radius:8px;padding:10px 14px;font-family:var(--mono);font-size:12px;color:var(--blue)">password</div>
                </div>
            </div>
            <div id="pm-result" style="margin-top:14px;text-align:center;font-family:var(--mono);font-size:14px;color:var(--text-dim)">等待比对…</div>
            <div id="pm-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备校验密码...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① CreateAuthToken 先 readJSON 读入邮箱密码，再按邮箱查用户。', 'info');
        codeHL([38, 45]);
        if ($('pm-status')) $('pm-status').textContent = 'readJSON → GetUserByEmail';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 查到用户后调用 passwordMatches(user.Password, userInput.Password)。', 'info');
        codeHL([52]);
        if ($('pm-status')) $('pm-status').textContent = 'app.passwordMatches(hash, 明文)';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 核心：bcrypt.CompareHashAndPassword 把两者都转成 []byte 再比对。', 'info');
        codeHL(14);
        flyBall($('pm-pipe'), { dir: 'r2l', label: 'hash', color: 'var(--purple)', dur: '0.8s', top: '50%' });
        if ($('pm-status')) $('pm-status').textContent = 'CompareHashAndPassword([]byte, []byte)';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 用 switch 区分错误：ErrMismatchedHashAndPassword → (false, nil)，是正常的“密码错”。', 'warn');
        codeHL([17, 18, 19, 20]);
        if ($('pm-status')) $('pm-status').textContent = '密码错 → (false, nil)';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 其它错误走 default → (false, err)；无错误则 (true, nil) 表示匹配成功。', 'success');
        codeHL([22, 23, 27]);
        if ($('pm-result')) { $('pm-result').innerHTML = '<span style="color:var(--green)">✓ 匹配成功 → (true, nil)</span>'; }
        if ($('pm-hash')) $('pm-hash').style.borderColor = 'var(--green)';
        if ($('pm-pw')) $('pm-pw').style.borderColor = 'var(--green)';
        if ($('pm-status')) $('pm-status').textContent = '匹配成功 → return true, nil';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('⑥ handler 里若 err 或 !validPassword，统一回 invalidCredentials，不暴露是邮箱错还是密码错。', 'info');
        codeHL([53, 54, 58, 59]);
        if ($('pm-status')) $('pm-status').textContent = '失败统一回 invalidCredentials（401）';
        setMetrics('6');
    }, spd(5700));

    State.setTimeout(() => {
        explain('✓ bcrypt 比对配合统一的无效凭证响应，既安全又不向攻击者泄露具体失败原因。', 'success');
        if ($('pm-status')) $('pm-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(6600));
};

// ==================== M6-04 token 生成与校验 ====================
Simulators.tokenGenVerify = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== token 生成与校验 =====', 'info');
    explain('GenerateToken：16 随机字节 → base32 明文 → sha256 哈希 + 过期时间，明文回前端、哈希存库。', 'info');
    explain('校验时拿明文重算哈希去库里比对：明文像“钥匙”，哈希像“锁”，锁不出库。', 'info');
    setMetrics('0', '-', 'sha256');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:12px">🎟️ token = 随机字节 → base32 明文 → sha256 哈希</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11px;text-align:center">
                <div id="tk-n0" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🎲<br>16 随机字节</div>
                <div id="tk-a0" style="color:var(--text-muted)">→</div>
                <div id="tk-n1" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🔤<br>base32 明文</div>
                <div id="tk-a1" style="color:var(--text-muted)">→</div>
                <div id="tk-n2" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">#️⃣<br>sha256 哈希</div>
            </div>
            <div style="display:flex;gap:16px;justify-content:center;margin-top:12px;font-family:var(--mono);font-size:12px">
                <span>明文(回前端) <b id="tk-plain" style="color:var(--text-muted)">?</b></span>
                <span>哈希(存库) <b id="tk-hash" style="color:var(--text-muted)">?</b></span>
            </div>
            <div id="tk-pipe" class="viz-stage" style="height:30px;position:relative;margin-top:10px"></div>
            <div id="tk-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备生成 token...</div>
        </div>
    `);

    const lit = (id, color) => { if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(0,229,255,.06)'; } };

    State.setTimeout(() => {
        explain('① Token 类型：PlainText 回前端，Hash/UserID/Scope 不回（json:"-"），Expiry 回前端。', 'info');
        codeHL([15, 16, 17, 18, 19, 20]);
        if ($('tk-status')) $('tk-status').textContent = 'type Token struct { ... }';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② GenerateToken 先填 UserID、Expiry（time.Now().Add(ttl)）、Scope。', 'info');
        codeHL([24, 26, 27, 28, 29]);
        if ($('tk-status')) $('tk-status').textContent = 'token := &Token{ UserID, Expiry, Scope }';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 用 crypto/rand 生成 16 个随机字节（不能用 math/rand，不够安全）。', 'warn');
        codeHL([33, 34]);
        lit('tk-n0', 'var(--purple)');
        flyBall($('tk-pipe'), { dir: 'l2r', label: '16B', color: 'var(--purple)', dur: '0.8s', top: '50%' });
        if ($('tk-status')) $('tk-status').textContent = 'rand.Read(randomBytes) —— crypto/rand';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 随机字节编码成无填充 base32，得到 26 字符的明文 token（回给前端）。', 'info');
        codeHL([40]);
        lit('tk-n1', 'var(--blue)');
        if ($('tk-plain')) { $('tk-plain').textContent = 'GA2K…(26)'; $('tk-plain').style.color = 'var(--blue)'; }
        if ($('tk-status')) $('tk-status').textContent = 'base32 NoPadding → 明文(26 字符)';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 对明文取 sha256，hash[:] 存进 token.Hash —— 这是入库的部分。', 'info');
        codeHL([43, 44]);
        lit('tk-n2', 'var(--green)');
        flyBall($('tk-pipe'), { dir: 'l2r', label: 'sha256', color: 'var(--green)', dur: '0.8s', top: '50%' });
        if ($('tk-hash')) { $('tk-hash').textContent = 'e3b0…(32B)'; $('tk-hash').style.color = 'var(--green)'; }
        if ($('tk-status')) $('tk-status').textContent = 'sha256.Sum256 → token.Hash';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('⑥ issueToken 用 24h TTL + ScopeAuthentication 生成 token，放进 authentication_token 回前端。', 'info');
        codeHL([52, 62, 65, 66, 68]);
        flyBall($('tk-pipe'), { dir: 'r2l', label: '明文', color: 'var(--blue)', dur: '0.9s', top: '50%' });
        if ($('tk-status')) $('tk-status').textContent = 'writeJSON 回 authentication_token';
        setMetrics('6');
    }, spd(5700));

    State.setTimeout(() => {
        explain('✓ 校验时拿前端送回的明文重算 sha256，与库里哈希比对；明文不入库，哈希不出库，双向安全。', 'success');
        if ($('tk-status')) $('tk-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(6600));
};

// ==================== M6-05 token 存储（DB + localStorage） ====================
Simulators.tokenStore = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== token 存储（DB + localStorage） =====', 'info');
    explain('后端 InsertToken 把「哈希」存进数据库（先删旧 token）；前端把「明文」存进 localStorage。', 'info');
    explain('分工：库里哈希用于校验真伪，浏览器明文用于每次请求携带 Bearer。', 'info');
    setMetrics('0', '-', 'store');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:12px">💾 哈希入库 + 明文进浏览器</div>
            <div style="display:flex;justify-content:space-between;gap:10px">
                <div id="ts-db" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:10px;transition:all .3s">
                    <div style="text-align:center;font-size:12px;color:var(--green)">🗄️ tokens 表（后端）</div>
                    <div id="ts-rows" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted);min-height:48px"></div>
                </div>
                <div id="ts-pipe" class="viz-stage" style="width:60px;position:relative"></div>
                <div id="ts-ls" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:10px;transition:all .3s">
                    <div style="text-align:center;font-size:12px;color:var(--blue)">💻 localStorage（前端）</div>
                    <div id="ts-lsrows" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted);min-height:48px"></div>
                </div>
            </div>
            <div id="ts-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备保存 token...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① InsertToken 先删除该用户已有 token（一人一 token，旧的不留）。', 'warn');
        codeHL([15, 16]);
        if ($('ts-db')) { $('ts-db').style.borderColor = 'var(--yellow)'; }
        if ($('ts-rows')) $('ts-rows').innerHTML = '<span style="color:var(--yellow)">delete where user_id=?</span>';
        if ($('ts-status')) $('ts-status').textContent = 'delete from tokens where user_id = ?';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 再插入新行：user_id、name、email、token_hash —— 注意存的是哈希，不是明文。', 'info');
        codeHL([22, 23, 24, 25]);
        if ($('ts-status')) $('ts-status').textContent = 'insert into tokens (..., token_hash, ...)';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ ExecContext 执行写入，token.Hash 落库（明文绝不入库）。', 'info');
        codeHL([26, 30]);
        flyBall($('ts-pipe'), { dir: 'r2l', label: 'hash', color: 'var(--green)', dur: '0.8s', top: '50%' });
        if ($('ts-db')) { $('ts-db').style.borderColor = 'var(--green)'; $('ts-db').style.background = 'rgba(34,197,94,.06)'; }
        if ($('ts-rows')) $('ts-rows').innerHTML = '<div>user_id: 1</div><div>email: admin@…</div><div style="color:var(--green)">token_hash: e3b0…</div>';
        if ($('ts-status')) $('ts-status').textContent = '哈希已入库（token_hash 列）';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 前端登录成功分支：把明文 token 存进 localStorage（key 为 token）。', 'info');
        codeHL([43, 44, 45]);
        flyBall($('ts-pipe'), { dir: 'l2r', label: '明文', color: 'var(--blue)', dur: '0.8s', top: '50%' });
        if ($('ts-ls')) { $('ts-ls').style.borderColor = 'var(--blue)'; $('ts-ls').style.background = 'rgba(0,229,255,.06)'; }
        if ($('ts-lsrows')) $('ts-lsrows').innerHTML = '<div style="color:var(--blue)">token: GA2K…</div>';
        if ($('ts-status')) $('ts-status').textContent = 'localStorage.setItem("token", 明文)';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 过期时间也一并存进 localStorage，前端可据此判断登录态是否过期。', 'info');
        codeHL([46, 47]);
        if ($('ts-lsrows')) $('ts-lsrows').innerHTML = '<div style="color:var(--blue)">token: GA2K…</div><div style="color:var(--blue)">token_expiry: +24h</div>';
        if ($('ts-status')) $('ts-status').textContent = 'localStorage.setItem("token_expiry", expiry)';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('✓ 哈希存库（校验真伪）+ 明文存浏览器（携带 Bearer），两端各司其职，构成无状态 API 鉴权基础。', 'success');
        if ($('ts-status')) $('ts-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M6-06 中间件保护路由 ====================
Simulators.authMiddleware = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 中间件保护路由 =====', 'info');
    explain('auth 中间件夹在请求与受保护 handler 之间：先 authenticateToken，校验通过才放行。', 'info');
    explain('mux.Route("/api/admin") + mux.Use(app.auth) 把一组路由统一保护起来。', 'info');
    setMetrics('0', '0', 'middleware');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🛡️ 请求 → auth 中间件拦截 → 受保护 handler</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;text-align:center;font-size:12px">
                <div id="mw-req" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">📨<br>请求<br><span style="font-family:var(--mono);font-size:10px;color:var(--text-muted)">Bearer ?</span></div>
                <div id="mw-p0" class="viz-stage" style="flex:0.6;height:30px;position:relative"></div>
                <div id="mw-mid" style="flex:1.2;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🛡️<br>auth 中间件<br><span style="font-family:var(--mono);font-size:10px;color:var(--text-muted)">authenticateToken</span></div>
                <div id="mw-p1" class="viz-stage" style="flex:0.6;height:30px;position:relative"></div>
                <div id="mw-h" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🔐<br>受保护<br>handler</div>
            </div>
            <div id="mw-seq" style="display:flex;flex-direction:column;gap:4px;margin-top:12px"></div>
            <div id="mw-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备演示拦截...</div>
        </div>
    `);

    const seq = (txt, color) => {
        if (!$('mw-seq')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'background:rgba(0,0,0,.25);border-left:3px solid ' + (color || 'var(--blue)') + ';border-radius:0 6px 6px 0;padding:5px 9px;font-size:11px';
        e.textContent = txt;
        $('mw-seq').appendChild(e);
    };
    const lit = (id, color) => { if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(0,229,255,.06)'; } };

    State.setTimeout(() => {
        explain('① 路由分组：mux.Route("/api/admin") 内 mux.Use(app.auth)，组内 handler 全被保护。', 'info');
        codeHL([57, 58, 59, 60]);
        if ($('mw-status')) $('mw-status').textContent = 'mux.Route + mux.Use(app.auth)';
        setMetrics('1', '1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 请求到来，先进入 auth 中间件，而非直接到 handler。', 'info');
        codeHL([40, 41]);
        lit('mw-req', 'var(--blue)');
        flyBall($('mw-p0'), { dir: 'l2r', label: 'req', color: 'var(--blue)', dur: '0.8s', top: '50%' });
        lit('mw-mid', 'var(--blue)');
        seq('① 请求 → auth 中间件（先拦下）', 'var(--blue)');
        if ($('mw-status')) $('mw-status').textContent = 'auth(next) 包住受保护 handler';
        setMetrics('2', '2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 中间件调用 authenticateToken：取 Authorization 头，必须是 "Bearer <token>"。', 'info');
        codeHL([13, 14, 19, 20]);
        if ($('mw-req')) { const s = $('mw-req').querySelector('span'); if (s) { s.textContent = 'Bearer GA2K…'; s.style.color = 'var(--blue)'; } }
        seq('② 取 Authorization 头，拆 "Bearer <token>"', 'var(--blue)');
        if ($('mw-status')) $('mw-status').textContent = 'strings.Split → 校验 Bearer + 段数';
        setMetrics('3', '3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 校验明文长度必须为 26，再拿明文去库里查对应用户（按哈希匹配）。', 'info');
        codeHL([25, 26, 31]);
        seq('③ 长度=26 校验 → GetUserForToken', 'var(--purple)');
        if ($('mw-status')) $('mw-status').textContent = 'len(token)==26 → DB 查用户';
        setMetrics('4', '4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 校验失败：中间件直接 invalidCredentials 回 401 并中断，请求到不了 handler。', 'warn');
        codeHL([43, 44, 45, 46]);
        if ($('mw-mid')) { $('mw-mid').style.borderColor = 'var(--pink)'; $('mw-mid').style.background = 'rgba(236,72,153,.08)'; }
        seq('④ 若无效 → 401 中断（handler 不执行）', 'var(--pink)');
        if ($('mw-status')) $('mw-status').textContent = '失败分支：invalidCredentials + return';
        setMetrics('5', '5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('⑥ 校验通过：next.ServeHTTP 放行，请求才真正进入受保护 handler。', 'success');
        codeHL([48, 49]);
        if ($('mw-mid')) { $('mw-mid').style.borderColor = 'var(--green)'; $('mw-mid').style.background = 'rgba(34,197,94,.06)'; }
        flyBall($('mw-p1'), { dir: 'l2r', label: 'pass', color: 'var(--green)', dur: '0.8s', top: '50%' });
        lit('mw-h', 'var(--green)');
        if ($('mw-h')) $('mw-h').style.background = 'rgba(34,197,94,.06)';
        seq('⑤ 有效 → next.ServeHTTP → handler 执行', 'var(--green)');
        if ($('mw-status')) $('mw-status').textContent = 'next.ServeHTTP(w, r) 放行';
        setMetrics('6', '6');
    }, spd(5700));

    State.setTimeout(() => {
        explain('✓ 中间件把鉴权从每个 handler 里抽出来集中处理：一处 Use，整组路由都被保护。', 'success');
        if ($('mw-status')) $('mw-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(6600));
};

// ==================== M6-07 前端认证中间件与登出 ====================
Simulators.frontendAuth = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 前端认证中间件与登出 =====', 'info');
    explain('多页应用前端也用中间件：检查 session 里有没有 userID，没有就重定向到 /login。', 'info');
    explain('登录把 userID 放进 session；登出 Destroy + RenewToken，并清 localStorage 里的明文 token。', 'info');
    setMetrics('0', '-', 'session');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🚦 前端路由守卫：看 session 有无 userID</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;text-align:center;font-size:12px">
                <div id="fa-req" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🌐<br>访问 /admin</div>
                <div id="fa-p0" class="viz-stage" style="flex:0.5;height:30px;position:relative"></div>
                <div id="fa-mid" style="flex:1.2;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🚦<br>Auth 中间件<br><span style="font-family:var(--mono);font-size:10px;color:var(--text-muted)">Session.Exists?</span></div>
                <div id="fa-p1" class="viz-stage" style="flex:0.5;height:30px;position:relative"></div>
                <div id="fa-dst" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">❓<br>页面 / 登录页</div>
            </div>
            <div id="fa-seq" style="display:flex;flex-direction:column;gap:4px;margin-top:12px"></div>
            <div id="fa-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备演示路由守卫...</div>
        </div>
    `);

    const seq = (txt, color) => {
        if (!$('fa-seq')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'background:rgba(0,0,0,.25);border-left:3px solid ' + (color || 'var(--blue)') + ';border-radius:0 6px 6px 0;padding:5px 9px;font-size:11px';
        e.textContent = txt;
        $('fa-seq').appendChild(e);
    };

    State.setTimeout(() => {
        explain('① 路由把 /admin 分组并 mux.Use(app.Auth)，组内页面（如虚拟终端）受保护。', 'info');
        codeHL([22, 23, 24, 25]);
        if ($('fa-status')) $('fa-status').textContent = 'mux.Route("/admin") + Use(app.Auth)';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 未登录访问 /admin：Auth 中间件检查 Session.Exists(ctx, "userID")。', 'warn');
        codeHL([10]);
        if ($('fa-req')) { $('fa-req').style.borderColor = 'var(--blue)'; $('fa-req').style.background = 'rgba(0,229,255,.06)'; }
        flyBall($('fa-p0'), { dir: 'l2r', label: 'GET', color: 'var(--blue)', dur: '0.7s', top: '50%' });
        if ($('fa-mid')) { $('fa-mid').style.borderColor = 'var(--yellow)'; }
        seq('① 访问 /admin → 查 session 是否有 userID', 'var(--yellow)');
        if ($('fa-status')) $('fa-status').textContent = 'app.Session.Exists(ctx, "userID")';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ session 里没有 userID → 重定向到 /login（TemporaryRedirect）并 return。', 'warn');
        codeHL([11, 12]);
        flyBall($('fa-p1'), { dir: 'r2l', label: '302', color: 'var(--pink)', dur: '0.8s', top: '50%' });
        if ($('fa-dst')) { $('fa-dst').innerHTML = '🔒<br>跳回登录页'; $('fa-dst').style.borderColor = 'var(--pink)'; $('fa-dst').style.background = 'rgba(236,72,153,.08)'; }
        seq('② 无 userID → http.Redirect("/login")', 'var(--pink)');
        if ($('fa-status')) $('fa-status').textContent = '未登录 → 重定向 /login';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 登录成功的 PostLoginPage：先 RenewToken，校验后 Session.Put 写入 userID。', 'success');
        codeHL([33, 39, 45]);
        if ($('fa-mid')) { $('fa-mid').style.borderColor = 'var(--green)'; $('fa-mid').style.background = 'rgba(34,197,94,.06)'; }
        seq('③ 登录成功 → Session.Put(ctx, "userID", id)', 'var(--green)');
        if ($('fa-status')) $('fa-status').textContent = 'Session.Put 写入 userID';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 这时再访问 /admin：Exists 为真 → next.ServeHTTP 放行进页面。', 'success');
        codeHL([14, 15]);
        flyBall($('fa-p1'), { dir: 'l2r', label: 'pass', color: 'var(--green)', dur: '0.8s', top: '50%' });
        if ($('fa-dst')) { $('fa-dst').innerHTML = '✅<br>进入页面'; $('fa-dst').style.borderColor = 'var(--green)'; }
        seq('④ 已登录 → 放行进受保护页面', 'var(--green)');
        if ($('fa-status')) $('fa-status').textContent = 'next.ServeHTTP 放行';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('⑥ 登出：后端 Session.Destroy + RenewToken；前端 logout() 清 localStorage 再跳 /logout。', 'info');
        codeHL([52, 53, 60, 61, 63]);
        if ($('fa-dst')) { $('fa-dst').innerHTML = '🚪<br>登出回登录页'; $('fa-dst').style.borderColor = 'var(--yellow)'; $('fa-dst').style.background = 'rgba(234,179,8,.08)'; }
        seq('⑤ 登出 → Destroy 会话 + 清 localStorage', 'var(--yellow)');
        if ($('fa-status')) $('fa-status').textContent = 'Session.Destroy + removeItem("token")';
        setMetrics('6');
    }, spd(5700));

    State.setTimeout(() => {
        explain('✓ 前端中间件按 session 判断登录态，登录写入、登出清除，双端 token 与会话同步管理。', 'success');
        if ($('fa-status')) $('fa-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(6600));
};

// ==================== M6-08 会话 session 存库（scs） ====================
Simulators.sessionStore = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 会话 session 存库（scs） =====', 'info');
    explain('默认 scs 会话存内存 Cookie，应用一重启就丢；换成 mysqlstore 存数据库，重启也不丢登录态。', 'info');
    explain('关键就一行：session.Store = mysqlstore.New(conn)，把存储从内存换成 sessions 表。', 'info');
    setMetrics('0', '-', 'scs');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:12px">🗃️ scs 会话存储：内存 Cookie → 数据库表</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                <div id="ss-mgr" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 6px;transition:all .3s">
                    <div style="font-size:22px">🧩</div>
                    <div style="font-size:12px;color:var(--text)">scs 会话管理器</div>
                    <div id="ss-store" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">Store = 内存</div>
                </div>
                <div id="ss-pipe" class="viz-stage" style="flex:0.7;max-width:90px;height:40px;position:relative"></div>
                <div id="ss-db" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 6px;transition:all .3s">
                    <div style="font-size:22px">🗄️</div>
                    <div style="font-size:12px;color:var(--text)">sessions 表</div>
                    <div id="ss-dbrow" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">（空）</div>
                </div>
            </div>
            <div id="ss-restart" style="margin-top:12px;text-align:center;font-size:12px;color:var(--text-dim)"></div>
            <div id="ss-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备配置会话存储...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① scs.New() 创建会话管理器，配置 Lifetime、Cookie.Persist/SameSite/Secure。', 'info');
        codeHL([18, 19, 20, 21, 22]);
        if ($('ss-mgr')) { $('ss-mgr').style.borderColor = 'var(--blue)'; $('ss-mgr').style.background = 'rgba(0,229,255,.06)'; }
        if ($('ss-status')) $('ss-status').textContent = 'session = scs.New() + 配置 Cookie';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 先用 soda 生成 create_sessions_table 迁移，建出 token/data/expiry 三列的 sessions 表。', 'info');
        codeHL([49, 50, 51, 52]);
        if ($('ss-db')) { $('ss-db').style.borderColor = 'var(--purple)'; }
        if ($('ss-dbrow')) { $('ss-dbrow').textContent = 'token/data/expiry'; $('ss-dbrow').style.color = 'var(--purple)'; }
        if ($('ss-status')) $('ss-status').textContent = '迁移建表 sessions(token, data, expiry)';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 关键一行：session.Store = mysqlstore.New(conn)，把存储换成数据库（复用同一连接池 conn）。', 'success');
        codeHL([33]);
        flyBall($('ss-pipe'), { dir: 'l2r', label: 'Store', color: 'var(--green)', dur: '0.9s', top: '50%' });
        if ($('ss-store')) { $('ss-store').textContent = 'Store = mysqlstore'; $('ss-store').style.color = 'var(--green)'; }
        if ($('ss-mgr')) { $('ss-mgr').style.borderColor = 'var(--green)'; }
        if ($('ss-db')) { $('ss-db').style.borderColor = 'var(--green)'; $('ss-db').style.background = 'rgba(34,197,94,.06)'; }
        if ($('ss-status')) $('ss-status').textContent = 'session.Store = mysqlstore.New(conn)';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 路由经 session.LoadAndSave 中间件包裹，每次请求自动从库读会话、响应后写回库。', 'info');
        codeHL([40, 41, 42, 43]);
        if ($('ss-dbrow')) { $('ss-dbrow').textContent = '1 行会话数据'; $('ss-dbrow').style.color = 'var(--green)'; }
        if ($('ss-status')) $('ss-status').textContent = 'Handler: session.LoadAndSave(routes)';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 现在 make stop / make start 重启应用，会话仍在库里，登录态不丢——开发体验顺畅多了。', 'success');
        codeHL([35, 36, 37]);
        if ($('ss-restart')) { $('ss-restart').innerHTML = '🔄 应用重启后：<b style="color:var(--green)">会话仍在，登录态保持</b>'; }
        if ($('ss-status')) $('ss-status').textContent = '重启不丢会话（持久化到数据库）';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('✓ 用 mysqlstore 把 session 存进数据库，跨重启保持登录，是服务端会话持久化的标准做法。', 'success');
        if ($('ss-status')) $('ss-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(5600));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
