/**
 * 模块七 · 邮件与安全 —— 主面板模拟器
 *
 * 对应章节：第 8 章（密码重置 / 发邮件 Mailtrap / urlsigner 签名链接 / 链接过期 / encryption AES 加解密）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染结构化动画。
 *
 * 约定：
 *   - 所有定时器使用 State.setTimeout（严禁裸 setTimeout）
 *   - 所有 DOM 访问用 if ($('xxx')) 防御
 *   - 每步用 codeHL(行号) 点亮 codes/code-7-mailsec.js 中对应代码行（行号已逐行核对，不越界）
 *   - flyBall 仅在「一个值真的从 A 传到 B」时点缀（如邮件从服务端发到 Mailtrap）
 *   - 结尾必须 explain('✓...', 'success') + State.setRunning(mod, false)
 *
 * 内容来源（铁律：只能来自字幕）：08/002-003、08/006-007、08/008-010、08/011、08/012-013。
 */

// 公共助手 spd / viz / setMetrics / codeHL 定义在 simulators-common.js（先加载）
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M7-01 SMTP 发送邮件 / Mailtrap ====================
Simulators.smtpMail = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== SMTP 发送邮件 / Mailtrap =====', 'info');
    explain('密码重置邮件由后端 SendMail 发出：先渲染 HTML+纯文本两份模板，再交给 SMTP 服务器投递。', 'info');
    explain('开发期用 Mailtrap.io 充当 SMTP 服务器，把邮件「截留」在测试收件箱，不会真正发到用户邮箱。', 'info');
    setMetrics('0', '-', 'SMTP');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:14px">📧 SendMail：渲染双模板 → SMTP 投递到 Mailtrap</div>
            <div style="display:flex;align-items:stretch;justify-content:space-between;gap:8px">
                <div id="sm-app" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 6px;transition:all .3s">
                    <div style="font-size:22px">🖥️</div>
                    <div style="font-size:12px;color:var(--text)">后端 SendMail</div>
                    <div id="sm-tpl" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">模板 ?</div>
                </div>
                <div id="sm-smtp" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 6px;transition:all .3s">
                    <div style="font-size:22px">📮</div>
                    <div style="font-size:12px;color:var(--text)">SMTP 服务器</div>
                    <div id="sm-cfg" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">host:port ?</div>
                </div>
                <div id="sm-trap" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 6px;transition:all .3s">
                    <div style="font-size:22px">📥</div>
                    <div style="font-size:12px;color:var(--text)">Mailtrap 收件箱</div>
                    <div id="sm-inbox" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">空</div>
                </div>
            </div>
            <div id="sm-pipe" class="viz-stage" style="height:34px;position:relative;margin-top:10px"></div>
            <div style="display:flex;gap:8px;margin-top:8px">
                <div id="sm-html" style="flex:1;border:1px dashed var(--border);border-radius:6px;padding:6px 8px;font-family:var(--mono);font-size:11px;color:var(--text-dim);text-align:center;transition:all .3s">HTML 版正文：?</div>
                <div id="sm-plain" style="flex:1;border:1px dashed var(--border);border-radius:6px;padding:6px 8px;font-family:var(--mono);font-size:11px;color:var(--text-dim);text-align:center;transition:all .3s">纯文本版正文：?</div>
            </div>
            <div id="sm-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备发送密码重置邮件...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 用 go:embed 把 templates 目录打包进二进制，发信时直接从内嵌文件系统读取模板。', 'info');
        codeHL([14, 15]);
        if ($('sm-app')) { $('sm-app').style.borderColor = 'var(--blue)'; $('sm-app').style.background = 'rgba(0,229,255,.08)'; }
        if ($('sm-tpl')) { $('sm-tpl').textContent = 'embed.FS'; $('sm-tpl').style.color = 'var(--blue)'; }
        if ($('sm-status')) $('sm-status').textContent = 'go:embed templates → emailTemplateFS';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 渲染 HTML 版：ParseFS 解析 templates/xxx.html.html，ExecuteTemplate 把 data（重置链接）填入 body 块。', 'info');
        codeHL([19, 20, 21, 27, 28, 29, 33]);
        if ($('sm-html')) { $('sm-html').textContent = 'HTML 版正文：<a>重置链接</a>'; $('sm-html').style.borderColor = 'var(--green)'; $('sm-html').style.color = 'var(--green)'; }
        if ($('sm-status')) $('sm-status').textContent = 'ExecuteTemplate → formattedMessage（HTML 版）';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 同样套路渲染纯文本版 templates/xxx.plain.html，得到 plainMessage 作为备选正文。', 'info');
        codeHL([35, 36, 37, 46]);
        if ($('sm-plain')) { $('sm-plain').textContent = '纯文本版正文：点此重置'; $('sm-plain').style.borderColor = 'var(--green)'; $('sm-plain').style.color = 'var(--green)'; }
        if ($('sm-status')) $('sm-status').textContent = 'ExecuteTemplate → plainMessage（纯文本版）';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 配置 Mailtrap 的 SMTP 服务器：host=smtp.mailtrap.io、port、username、password、加密方式。', 'info');
        codeHL([48, 49, 50, 51, 52, 53, 54]);
        if ($('sm-smtp')) { $('sm-smtp').style.borderColor = 'var(--yellow)'; $('sm-smtp').style.background = 'rgba(234,179,8,.08)'; }
        if ($('sm-cfg')) { $('sm-cfg').textContent = 'smtp.mailtrap.io:2525'; $('sm-cfg').style.color = 'var(--yellow)'; }
        if ($('sm-status')) $('sm-status').textContent = '填好主机/端口/账号/密码（来自 Mailtrap 凭据）';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ server.Connect() 真正向 SMTP 服务器建立连接，拿到 smtpClient。', 'info');
        codeHL([59, 60]);
        flyBall($('sm-pipe'), { dir: 'l2r', label: 'TCP', color: 'var(--yellow)', dur: '0.8s', top: '50%' });
        if ($('sm-status')) $('sm-status').textContent = 'Connect 建立 SMTP 连接';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('⑥ NewMSG 组装邮件：SetFrom/AddTo/SetSubject，再挂 HTML 正文 + 纯文本备选。', 'info');
        codeHL([66, 67, 68, 69, 70]);
        if ($('sm-status')) $('sm-status').textContent = '组装一封含 HTML + 纯文本的邮件';
        setMetrics('6');
    }, spd(5700));

    State.setTimeout(() => {
        explain('⑦ email.Send(smtpClient) 把邮件真正投递出去 —— 这封邮件从后端飞到 Mailtrap 被截留。', 'info');
        codeHL([72, 73, 78]);
        flyBall($('sm-pipe'), { dir: 'l2r', label: '✉', color: 'var(--green)', dur: '1.1s', top: '50%' });
        if ($('sm-smtp')) { $('sm-smtp').style.borderColor = 'var(--green)'; }
        if ($('sm-trap')) { $('sm-trap').style.borderColor = 'var(--green)'; $('sm-trap').style.background = 'rgba(34,197,94,.08)'; }
        if ($('sm-inbox')) { $('sm-inbox').textContent = '1 封新邮件'; $('sm-inbox').style.color = 'var(--green)'; }
        if ($('sm-status')) $('sm-status').textContent = '✓ Send 成功，Mailtrap 收到这封邮件';
        setMetrics('7');
    }, spd(6700));

    State.setTimeout(() => {
        explain('✓ 双模板渲染 + SMTP 投递：开发期邮件被 Mailtrap 截留，便于查看，永不打扰真实用户。', 'success');
        if ($('sm-status')) $('sm-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(7700));
};

// ==================== M7-02 签名链接 urlsigner（goalone） ====================
Simulators.urlSigner = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 签名链接 urlsigner（goalone） =====', 'info');
    explain('不在数据库存一次性 token，而是给 URL 本身追加一段签名 hash，让链接「防篡改」。', 'info');
    explain('用 bwmarrin/go-alone 包：同一把密钥 Sign 生成签名、Unsign 校验签名，改一个字符就失效。', 'info');
    setMetrics('0', '-', 'Sign/Unsign');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:12px">🔏 给 URL 追加签名 hash → 防篡改链接</div>
            <div style="display:flex;align-items:center;gap:8px;justify-content:center">
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-muted)">密钥 Secret</div>
                    <div id="us-key" style="background:rgba(168,85,247,.15);border:1px solid var(--purple);border-radius:8px;padding:8px 12px;font-family:var(--mono);font-size:12px;color:var(--purple)">secretkey []byte</div>
                </div>
            </div>
            <div id="us-pipe" class="viz-stage" style="height:34px;position:relative;margin-top:10px"></div>
            <div style="margin-top:6px">
                <div style="font-size:11px;color:var(--text-muted);margin-bottom:4px">原始 URL</div>
                <div id="us-raw" style="border:1px solid var(--border);border-radius:6px;padding:8px 10px;font-family:var(--mono);font-size:12px;color:var(--text-dim);word-break:break-all;transition:all .3s">/reset-password?email=admin@example.com</div>
            </div>
            <div style="margin-top:10px">
                <div style="font-size:11px;color:var(--text-muted);margin-bottom:4px">签名后 URL（末尾 &hash=...）</div>
                <div id="us-signed" style="border:1px solid var(--border);border-radius:6px;padding:8px 10px;font-family:var(--mono);font-size:12px;color:var(--text-muted);word-break:break-all;transition:all .3s">?</div>
            </div>
            <div style="margin-top:10px;text-align:center">
                <span id="us-verify" style="display:inline-block;border-radius:6px;padding:6px 16px;font-size:12px;background:rgba(0,0,0,.3);color:var(--text-dim)">VerifyToken：待校验</span>
            </div>
            <div id="us-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备签名链接...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① Signer 结构体只持有一把密钥 Secret（必须是 []byte），用它签名与校验。', 'info');
        codeHL([12, 13, 14, 15]);
        if ($('us-key')) $('us-key').classList.add('node-flash');
        if ($('us-status')) $('us-status').textContent = 'type Signer struct { Secret []byte }';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② GenerateTokenFromString：用密钥 + Timestamp 模式创建签名器 crypt（带时间戳才能后续判过期）。', 'info');
        codeHL([18, 21, 22]);
        if ($('us-status')) $('us-status').textContent = 'crypt := goalone.New(Secret, Timestamp)';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 判断 URL 里是否已含 ?：含则用 &hash= 拼接，否则用 ?hash= 拼接（兼容已有查询参数）。', 'info');
        codeHL([24, 25, 26, 27, 28, 29]);
        if ($('us-raw')) { $('us-raw').style.borderColor = 'var(--blue)'; $('us-raw').style.color = 'var(--text)'; }
        if ($('us-status')) $('us-status').textContent = 'URL 已带 ? → 用 &hash= 续接';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ crypt.Sign 用密钥对 URL 算出签名字节 —— 这段 hash 由密钥派生，挂到 URL 末尾。', 'info');
        codeHL([31, 32, 33, 35]);
        flyBall($('us-pipe'), { dir: 'l2r', label: 'hash', color: 'var(--purple)', dur: '1s', top: '50%' });
        if ($('us-signed')) { $('us-signed').textContent = '/reset-password?email=admin@example.com&hash=hZ9aQ…(签名)'; $('us-signed').style.borderColor = 'var(--green)'; $('us-signed').style.color = 'var(--green)'; }
        if ($('us-status')) $('us-status').textContent = 'Sign → 末尾追加 &hash=（防篡改签名）';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ VerifyToken：用同一把密钥 Unsign 校验。签名一致返回 true → 这是我们签发的合法链接。', 'info');
        codeHL([39, 40, 42, 43, 48]);
        if ($('us-verify')) { $('us-verify').textContent = '✓ VerifyToken：valid（合法）'; $('us-verify').style.background = 'rgba(34,197,94,.15)'; $('us-verify').style.color = 'var(--green)'; }
        if ($('us-status')) $('us-status').textContent = 'Unsign 成功 → 返回 true';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('⑥ 若有人把 email 改成别人的：签名对不上，Unsign 返回 error → false，链接立刻失效。', 'warn');
        codeHL([43, 44, 45, 46]);
        if ($('us-signed')) { $('us-signed').textContent = '/reset-password?email=trevor@example.com&hash=hZ9aQ…(旧签名)'; $('us-signed').style.borderColor = 'var(--pink)'; $('us-signed').style.color = 'var(--pink)'; }
        if ($('us-verify')) { $('us-verify').textContent = '✗ VerifyToken：invalid（被篡改）'; $('us-verify').style.background = 'rgba(236,72,153,.15)'; $('us-verify').style.color = 'var(--pink)'; }
        if ($('us-status')) $('us-status').textContent = '改一个字符 → Unsign 失败 → false';
        setMetrics('6');
    }, spd(5700));

    State.setTimeout(() => {
        explain('✓ 签名链接靠密码学防篡改：发邮件前只查一次邮箱，之后无需数据库即可验证链接真伪。', 'success');
        if ($('us-status')) $('us-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(6700));
};

// ==================== M7-03 密码重置流程（完整闭环） ====================
Simulators.passwordReset = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 密码重置流程（完整闭环） =====', 'info');
    explain('闭环四段：用户请求 → 后端发签名邮件 → 用户打开重置页填新密码 → 后端 bcrypt 更新密码哈希。', 'info');
    explain('数据库永远只存 bcrypt 哈希，绝不存明文密码，所以「找回」其实是「重设」。', 'info');
    setMetrics('0', '0', 'bcrypt');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🔁 用户 ↔ 后端 ↔ 邮箱 ↔ 数据库 完整闭环</div>
            <div style="display:flex;justify-content:space-between;gap:6px;text-align:center;font-size:12px">
                <div id="pr-user" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🙍<br>用户</div>
                <div id="pr-back" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🖥️<br>后端 API</div>
                <div id="pr-mail" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">📥<br>邮箱</div>
                <div id="pr-db" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🗄️<br>数据库</div>
            </div>
            <div style="display:flex;gap:6px;margin-top:8px">
                <div id="pr-pipeA" class="viz-stage" style="flex:1;height:30px;position:relative;border-bottom:1px dashed var(--border)"></div>
                <div id="pr-pipeB" class="viz-stage" style="flex:1;height:30px;position:relative;border-bottom:1px dashed var(--border)"></div>
                <div id="pr-pipeC" class="viz-stage" style="flex:1;height:30px;position:relative;border-bottom:1px dashed var(--border)"></div>
            </div>
            <div style="display:flex;gap:16px;justify-content:center;margin-top:8px;font-family:var(--mono);font-size:12px">
                <span>库中密码 <b id="pr-pw" style="color:var(--yellow)">$2a$12$旧哈希…</b></span>
            </div>
            <div id="pr-seq" style="display:flex;flex-direction:column;gap:4px;margin-top:10px"></div>
            <div id="pr-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备发起密码重置...</div>
        </div>
    `);

    const seq = (txt, color) => {
        if (!$('pr-seq')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'background:rgba(0,0,0,.25);border-left:3px solid ' + (color || 'var(--blue)') + ';border-radius:0 6px 6px 0;padding:5px 9px;font-size:11px';
        e.textContent = txt;
        $('pr-seq').appendChild(e);
    };
    const lit = (id, color) => { if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(0,229,255,.06)'; } };

    State.setTimeout(() => {
        explain('① 用户在「忘记密码」页填邮箱并提交，前端 POST 到后端 SendPasswordResetEmail，readJSON 读出 email。', 'info');
        codeHL([4, 5, 6, 9]);
        lit('pr-user', 'var(--blue)');
        flyBall($('pr-pipeA'), { dir: 'l2r', label: 'email', color: 'var(--blue)', dur: '0.9s', top: '50%' });
        seq('① 用户 → 后端：{email:"admin@example.com"}', 'var(--blue)');
        if ($('pr-status')) $('pr-status').textContent = '前端提交邮箱，后端 readJSON';
        setMetrics('1', '1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 后端先 GetUserByEmail 确认邮箱真实存在，否则回「无匹配邮箱」（避免给陌生地址发信）。', 'info');
        codeHL([14, 15, 16]);
        lit('pr-back', 'var(--blue)');
        if ($('pr-status')) $('pr-status').textContent = 'GetUserByEmail 校验邮箱存在';
        setMetrics('2', '2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 拼出 /reset-password?email=... 链接，再用密钥 GenerateTokenFromString 签名成防篡改链接。', 'info');
        codeHL([27, 28, 30, 31, 32]);
        seq('③ 后端：拼链接 + 签名 → signedLink', 'var(--purple)');
        if ($('pr-status')) $('pr-status').textContent = '生成签名链接 signedLink';
        setMetrics('3', '3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ SendMail 把含签名链接的邮件发出 —— 邮件从后端飞到用户邮箱（开发期落到 Mailtrap）。', 'info');
        codeHL([34, 35, 36, 37]);
        flyBall($('pr-pipeB'), { dir: 'l2r', label: '✉链接', color: 'var(--green)', dur: '1.1s', top: '50%' });
        lit('pr-mail', 'var(--green)');
        seq('④ 后端 → 邮箱：发送含 signedLink 的邮件', 'var(--green)');
        if ($('pr-status')) $('pr-status').textContent = 'SendMail 投递重置邮件';
        setMetrics('4', '4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 用户在邮箱点开链接 → 进入重置页填写新密码，提交后前端 POST 到后端 ResetPassword，readJSON 读出邮箱+新密码。', 'info');
        codeHL([53, 54, 55, 59]);
        flyBall($('pr-pipeB'), { dir: 'r2l', label: '点击', color: 'var(--blue)', dur: '0.9s', top: '50%' });
        flyBall($('pr-pipeA'), { dir: 'l2r', label: '新密码', color: 'var(--blue)', dur: '0.9s', top: '50%' });
        lit('pr-user', 'var(--blue)');
        seq('⑤ 用户 → 后端：{email, password:"新密码"}', 'var(--blue)');
        if ($('pr-status')) $('pr-status').textContent = '用户点链接 → 填新密码 → ResetPassword';
        setMetrics('5', '5');
    }, spd(4900));

    State.setTimeout(() => {
        explain('⑥ 后端按邮箱 GetUserByEmail 取出用户，拿到 user.ID（更新密码要用主键定位）。', 'info');
        codeHL([64, 65]);
        lit('pr-back', 'var(--blue)');
        if ($('pr-status')) $('pr-status').textContent = 'GetUserByEmail → user.ID';
        setMetrics('6', '6');
    }, spd(5900));

    State.setTimeout(() => {
        explain('⑦ bcrypt.GenerateFromPassword 把新明文密码哈希化（cost=12）—— 库里只存这串哈希。', 'info');
        codeHL([71, 72]);
        seq('⑦ 后端：bcrypt(新密码, 12) → newHash', 'var(--purple)');
        if ($('pr-status')) $('pr-status').textContent = 'bcrypt 生成新密码哈希';
        setMetrics('7', '7');
    }, spd(6900));

    State.setTimeout(() => {
        explain('⑧ UpdatePasswordForUser：用 update ... where id=? 把该用户的 password 列写成新哈希。', 'info');
        codeHL([78, 79, 94, 99, 100]);
        flyBall($('pr-pipeC'), { dir: 'l2r', label: 'newHash', color: 'var(--green)', dur: '1s', top: '50%' });
        lit('pr-db', 'var(--green)');
        if ($('pr-pw')) { $('pr-pw').textContent = '$2a$12$新哈希…'; $('pr-pw').style.color = 'var(--green)'; }
        seq('⑧ 后端 → 数据库：update users set password=newHash', 'var(--green)');
        if ($('pr-status')) $('pr-status').textContent = '写库：password 列更新为新哈希';
        setMetrics('8', '8');
    }, spd(7900));

    State.setTimeout(() => {
        explain('⑨ 回写 JSON「密码已修改」，前端提示成功后跳转登录页 —— 用户用新密码即可登录。', 'info');
        codeHL([88, 89, 90]);
        flyBall($('pr-pipeC'), { dir: 'r2l', label: 'ok', color: 'var(--green)', dur: '0.8s', top: '50%' });
        flyBall($('pr-pipeA'), { dir: 'r2l', label: '成功', color: 'var(--green)', dur: '0.9s', top: '50%' });
        ['pr-user', 'pr-back', 'pr-mail', 'pr-db'].forEach(id => { if ($(id)) $(id).style.borderColor = 'var(--green)'; });
        seq('⑨ 后端 → 用户：密码已修改 → 跳转登录', 'var(--green)');
        if ($('pr-status')) $('pr-status').textContent = '✓ 密码已修改，跳转登录页';
        setMetrics('9', '9');
    }, spd(8900));

    State.setTimeout(() => {
        explain('✓ 完整闭环：签名邮件确保链接安全，bcrypt 确保只存哈希，用户全程不必知道旧密码即可安全重设。', 'success');
        if ($('pr-status')) $('pr-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(9900));
};

// ==================== M7-04 重置链接过期控制 ====================
Simulators.resetExpiry = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 重置链接过期控制 =====', 'info');
    explain('安全实践：密码重置链接只在 60 分钟内有效。ShowResetPassword 展示重置页前要过两道关卡。', 'info');
    explain('第一关 VerifyToken 验签防篡改，第二关 Expired 判过期 —— 都通过才渲染重置表单。', 'info');
    setMetrics('0', '-', 'Expired 60min');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:12px">⏱️ 两道关卡：验签 → 验过期 → 渲染重置页</div>
            <div style="border:1px solid var(--border);border-radius:6px;padding:8px 10px;font-family:var(--mono);font-size:11px;color:var(--text-dim);word-break:break-all">
                testURL = 前端地址 + /reset-password?email=…&hash=…
            </div>
            <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-top:14px">
                <div id="re-gate1" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px 6px;transition:all .3s">
                    <div style="font-size:18px">🔏</div>
                    <div style="font-size:12px;color:var(--text)">关卡① 验签</div>
                    <div id="re-g1" style="margin-top:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">VerifyToken ?</div>
                </div>
                <div style="color:var(--text-muted)">→</div>
                <div id="re-gate2" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px 6px;transition:all .3s">
                    <div style="font-size:18px">⏱️</div>
                    <div style="font-size:12px;color:var(--text)">关卡② 验过期</div>
                    <div id="re-g2" style="margin-top:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">Expired ?</div>
                </div>
                <div style="color:var(--text-muted)">→</div>
                <div id="re-gate3" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px 6px;transition:all .3s">
                    <div style="font-size:18px">📝</div>
                    <div style="font-size:12px;color:var(--text)">渲染重置页</div>
                    <div id="re-g3" style="margin-top:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">等待</div>
                </div>
            </div>
            <div style="margin-top:14px;display:flex;align-items:center;gap:10px;justify-content:center;font-family:var(--mono);font-size:12px">
                <span>签发时刻 <b id="re-t0" style="color:var(--text-dim)">10:00</b></span>
                <span style="color:var(--text-muted)">·</span>
                <span>当前时刻 <b id="re-now" style="color:var(--yellow)">10:00</b></span>
                <span style="color:var(--text-muted)">·</span>
                <span>已过 <b id="re-diff" style="color:var(--green)">0 分钟</b></span>
            </div>
            <div id="re-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备校验链接...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① ShowResetPassword 先取当前访问的完整 URL（含 email、hash 查询参数）。', 'info');
        codeHL([4, 6]);
        if ($('re-status')) $('re-status').textContent = 'theURL := r.RequestURI';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 拼成与签名时一致的 testURL = 前端地址 + 路径，并用同一把密钥构造 signer（密钥须前后端一致）。', 'info');
        codeHL([8, 9, 11, 12]);
        if ($('re-status')) $('re-status').textContent = 'testURL = frontend + theURL；构造 signer';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 第一关：VerifyToken 验签。签名一致 → valid=true，链接未被篡改，放行到下一关。', 'info');
        codeHL([14, 15, 16, 17, 18, 19]);
        if ($('re-gate1')) { $('re-gate1').style.borderColor = 'var(--green)'; $('re-gate1').style.background = 'rgba(34,197,94,.08)'; }
        if ($('re-g1')) { $('re-g1').textContent = 'valid = true ✓'; $('re-g1').style.color = 'var(--green)'; }
        if ($('re-status')) $('re-status').textContent = '验签通过 → 进入第二关';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 第二关：Expired(testURL, 60)。它内部 Parse 取出签名里的生成时间戳，算 time.Since。', 'info');
        codeHL([21, 22, 23]);
        if ($('re-now')) $('re-now').textContent = '10:30';
        if ($('re-diff')) { $('re-diff').textContent = '30 分钟'; $('re-diff').style.color = 'var(--green)'; }
        if ($('re-status')) $('re-status').textContent = 'Expired 内部：Parse 时间戳 → time.Since';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 30 分钟 < 60 分钟 → 未过期，Expired 返回 false，不进入 if 块，第二关放行。', 'info');
        codeHL([23, 24, 25, 26]);
        if ($('re-gate2')) { $('re-gate2').style.borderColor = 'var(--green)'; $('re-gate2').style.background = 'rgba(34,197,94,.08)'; }
        if ($('re-g2')) { $('re-g2').textContent = 'expired = false ✓'; $('re-g2').style.color = 'var(--green)'; }
        if ($('re-status')) $('re-status').textContent = '30 < 60 → 未过期，放行';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('⑥ 两关都过：取出 email，渲染重置表单页（这里把 email 加密后再交给模板，见下一知识点）。', 'info');
        codeHL([29, 30, 31, 39, 40, 41]);
        if ($('re-gate3')) { $('re-gate3').style.borderColor = 'var(--green)'; $('re-gate3').style.background = 'rgba(34,197,94,.08)'; }
        if ($('re-g3')) { $('re-g3').textContent = '渲染表单 ✓'; $('re-g3').style.color = 'var(--green)'; }
        if ($('re-status')) $('re-status').textContent = '两关通过 → renderTemplate 重置页';
        setMetrics('6');
    }, spd(5700));

    State.setTimeout(() => {
        explain('⑦ 反例：若已过 61 分钟，time.Since > 60min → Expired 返回 true，打印「链接已过期」并 return。', 'warn');
        codeHL([22, 23, 24, 25, 26]);
        if ($('re-now')) $('re-now').textContent = '11:01';
        if ($('re-diff')) { $('re-diff').textContent = '61 分钟'; $('re-diff').style.color = 'var(--pink)'; }
        if ($('re-gate2')) { $('re-gate2').style.borderColor = 'var(--pink)'; $('re-gate2').style.background = 'rgba(236,72,153,.08)'; }
        if ($('re-g2')) { $('re-g2').textContent = 'expired = true ✗'; $('re-g2').style.color = 'var(--pink)'; }
        if ($('re-gate3')) { $('re-gate3').style.borderColor = 'var(--border)'; $('re-gate3').style.background = 'transparent'; }
        if ($('re-g3')) { $('re-g3').textContent = '拒绝渲染'; $('re-g3').style.color = 'var(--text-muted)'; }
        if ($('re-status')) $('re-status').textContent = '61 > 60 → 链接已过期，return';
        setMetrics('7');
    }, spd(6700));

    State.setTimeout(() => {
        explain('✓ 验签 + 过期双关卡：链接既防篡改又有时效，60 分钟后自动作废，把重置窗口压到最小。', 'success');
        if ($('re-status')) $('re-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(7700));
};

// ==================== M7-05 加密包 encryption（AES） ====================
Simulators.encryption = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 加密包 encryption（AES） =====', 'info');
    explain('安全漏洞：重置页源码里若直接放明文 email，恶意用户改成别人邮箱就能改别人密码。', 'warn');
    explain('对策：前端渲染时把 email 用 AES 加密成密文放进页面，后端收到再用同一把密钥解密。', 'info');
    setMetrics('0', '-', 'AES-CFB');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:12px">🔐 AES-CFB 对称加解密：明文 ⇄ base64 密文</div>
            <div style="display:flex;align-items:center;justify-content:center;gap:8px">
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-muted)">明文 email</div>
                    <div id="en-plain" style="background:rgba(0,229,255,.12);border:1px solid var(--blue);border-radius:8px;padding:8px 12px;font-family:var(--mono);font-size:12px;color:var(--blue)">admin@example.com</div>
                </div>
                <div id="en-pipe1" class="viz-stage" style="flex:1;max-width:90px;height:34px;position:relative"></div>
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-muted)">base64 密文（放进网页）</div>
                    <div id="en-cipher" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;padding:8px 12px;font-family:var(--mono);font-size:12px;color:var(--text-dim);max-width:170px;word-break:break-all">?</div>
                </div>
            </div>
            <div style="text-align:center;margin:6px 0;color:var(--text-muted);font-size:11px">▼ 后端收到 payload，用同一把 32 字节密钥解密 ▼</div>
            <div style="display:flex;align-items:center;justify-content:center;gap:8px">
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-muted)">还原明文 email</div>
                    <div id="en-back" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;padding:8px 12px;font-family:var(--mono);font-size:12px;color:var(--text-dim)">?</div>
                </div>
                <div id="en-pipe2" class="viz-stage" style="flex:1;max-width:90px;height:34px;position:relative"></div>
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-muted)">密钥 Key（32字节）</div>
                    <div id="en-key" style="background:rgba(168,85,247,.15);border:1px solid var(--purple);border-radius:8px;padding:8px 12px;font-family:var(--mono);font-size:12px;color:var(--purple)">secretkey×32</div>
                </div>
            </div>
            <div id="en-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备加密 email...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① Encryption 结构体持有一把密钥 Key；AES 要求它必须正好 32 字节（256 位）。', 'info');
        codeHL([14, 15, 16]);
        if ($('en-key')) $('en-key').classList.add('node-flash');
        if ($('en-status')) $('en-status').textContent = 'type Encryption struct { Key []byte }（32字节）';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② Encrypt：先把明文 email 转成 []byte，再用 aes.NewCipher(Key) 创建 AES 加密块。', 'info');
        codeHL([19, 21, 24]);
        if ($('en-status')) $('en-status').textContent = 'plainText := []byte(email)；aes.NewCipher(Key)';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 申请密文缓冲 = BlockSize（留给 IV）+ 明文长度，再用安全随机数 rand 填充 IV（每次都不同）。', 'info');
        codeHL([30, 33, 34]);
        if ($('en-status')) $('en-status').textContent = 'make([]byte, BlockSize+len)；rand 填 IV';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ NewCFBEncrypter 建流，XORKeyStream 把明文异或进 IV 之后的区段 → 得到原始密文字节。', 'info');
        codeHL([39, 40]);
        if ($('en-pipe1')) flyBall($('en-pipe1'), { dir: 'l2r', label: 'XOR', color: 'var(--pink)', dur: '0.9s', top: '50%' });
        if ($('en-status')) $('en-status').textContent = 'CFB 流加密：XORKeyStream';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ 字节流不能直接放网页，用 base64.URLEncoding 转成安全字符串 → 这串密文嵌进重置页。', 'info');
        codeHL([43]);
        if ($('en-cipher')) { $('en-cipher').textContent = 'k8Jd2-aQ9fLm…(base64)'; $('en-cipher').style.borderColor = 'var(--green)'; $('en-cipher').style.color = 'var(--green)'; }
        if ($('en-status')) $('en-status').textContent = 'base64.URLEncoding → 网页安全字符串';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('⑥ 用户提交后，密文随 payload 飞到后端。Decrypt 先 base64 解码，再用同一把密钥 NewCipher。', 'info');
        codeHL([47, 49, 52]);
        if ($('en-pipe2')) flyBall($('en-pipe2'), { dir: 'r2l', label: '密文', color: 'var(--blue)', dur: '1s', top: '50%' });
        if ($('en-status')) $('en-status').textContent = '后端：base64 解码 → aes.NewCipher(Key)';
        setMetrics('6');
    }, spd(5700));

    State.setTimeout(() => {
        explain('⑦ 切出头部 IV 与真正密文，NewCFBDecrypter + XORKeyStream 把密文异或回明文 email。', 'info');
        codeHL([63, 64, 67, 68, 70]);
        if ($('en-back')) { $('en-back').textContent = 'admin@example.com'; $('en-back').style.borderColor = 'var(--green)'; $('en-back').style.color = 'var(--green)'; $('en-back').classList.add('node-flash'); }
        if ($('en-status')) $('en-status').textContent = 'CFB 解密 → 还原 admin@example.com';
        setMetrics('7');
    }, spd(6700));

    State.setTimeout(() => {
        explain('⑧ 后端拿解密后的真实 email 去查用户、改密码。攻击者看到的是密文，猜不出别人的加密 email。', 'info');
        codeHL([70]);
        if ($('en-status')) $('en-status').textContent = '✓ 用真实 email 查库改密码，漏洞堵住';
        setMetrics('8');
    }, spd(7700));

    State.setTimeout(() => {
        explain('✓ 对称加密的 email 在前端不可篡改、后端可还原；这对加解密函数也可复用到任何敏感字段。', 'success');
        if ($('en-status')) $('en-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(8700));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
