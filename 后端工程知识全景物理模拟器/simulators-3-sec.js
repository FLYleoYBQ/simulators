/**
 * 模块3 · 安全 —— 主面板模拟器
 *
 * 由单文件 simulators.js 按模块拆分而来；Simulators 容器在 simulators-common.js 定义。
 * 约定：定时器用 State.setTimeout/State.setInterval；DOM 访问用 if($(...)) 防御；
 *       结尾必须 State.setRunning(模块ID, false)。
 */

// TLS握手
Simulators.tlsHandshake = function() {
    const { $, $$, explain, State } = Utils;
    const steps = $$('.tls-step');
    
    explain('===== TLS 1.3 握手开始 =====', 'info');
    if ($('tls-client-state')) { $('tls-client-state').textContent = '握手中'; $('tls-client-state').style.color = 'var(--blue)'; }
    if ($('tls-server-state')) { $('tls-server-state').textContent = '等待中'; $('tls-server-state').style.color = 'var(--text-dim)'; }
    
    steps.forEach(s => s.classList.remove('active'));
    
    steps[0]?.classList.add('active');
    explain('1. Client Hello：发送支持的加密套件、随机数、密钥材料(KeyShare)', 'info');
    codeHL([3,4,5,6,7,8,9]);
    
    State.setTimeout(() => {
        steps[0]?.classList.remove('active');
        steps[1]?.classList.add('active');
        if ($('tls-server-state')) { $('tls-server-state').textContent = '发送证书'; $('tls-server-state').style.color = 'var(--yellow)'; }
        explain('2. Server Hello + Certificate：选择加密套件、发送证书、KeyShare', 'info');
        codeHL([10,11]);
        
        State.setTimeout(() => {
            steps[1]?.classList.remove('active');
            steps[2]?.classList.add('active');
            explain('3. Key Exchange：双方使用ECDHE计算共享密钥', 'info');
            codeHL([12,13]);
            
            State.setTimeout(() => {
                steps[2]?.classList.remove('active');
                steps[3]?.classList.add('active');
                if ($('tls-client-state')) { $('tls-client-state').textContent = '已加密'; $('tls-client-state').style.color = 'var(--green)'; }
                if ($('tls-server-state')) { $('tls-server-state').textContent = '已加密'; $('tls-server-state').style.color = 'var(--green)'; }
                explain('4. 进入加密通信阶段', 'success');
                codeHL([14,15,16]);
                
                const enc = Array.from({length: 32}, () => '0123456789abcdef'[Math.floor(Math.random()*16)]).join('');
                if ($('enc-cipher')) $('enc-cipher').textContent = enc;
                explain('✓ TLS 1.3 仅需 1-RTT 完成握手', 'success');
                codeHL(16);
                State.setRunning('sec', false);
            }, 700);
        }, 700);
    }, 700);
};

// 证书验证
Simulators.certificate = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 数字证书验证流程 =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:10px;font-size:11px;margin-bottom:10px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">📱</div><div>客户端</div></div>
                    <div id="cert-pipe" style="flex:1;position:relative;height:40px;background:rgba(168,85,247,.05);border-radius:4px"></div>
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">🖥️</div><div>服务端</div></div>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;font-size:11px;margin-bottom:10px">
                    <div id="cert-srv" style="padding:8px;background:rgba(34,197,94,.05);border:1px solid var(--green);border-radius:4px;text-align:center;opacity:0.5">
                        <div>📜 服务端证书</div>
                        <small style="color:var(--text-dim);font-size:9px">example.com</small>
                    </div>
                    <div id="cert-int" style="padding:8px;background:rgba(234,179,8,.05);border:1px solid var(--yellow);border-radius:4px;text-align:center;opacity:0.5">
                        <div>📜 中间 CA</div>
                        <small style="color:var(--text-dim);font-size:9px">Let's Encrypt</small>
                    </div>
                    <div id="cert-root" style="padding:8px;background:rgba(168,85,247,.05);border:1px solid var(--purple);border-radius:4px;text-align:center;opacity:0.5">
                        <div>📜 根 CA</div>
                        <small style="color:var(--text-dim);font-size:9px">浏览器内置</small>
                    </div>
                </div>
                <div id="cert-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px">准备验证...</div>
            </div>
        `;
    }
    
    const setStatus = t => { if($('cert-status')) $('cert-status').textContent = t; };
    
    // 各步骤对应 code-sec.js 物理行号（字面量调用，便于静态校验）
    const hl = [
        () => codeHL([2,3]),
        () => codeHL([4,5]),
        () => codeHL([6,7]),
        () => codeHL([8,9]),
        () => codeHL([10,11]),
        () => codeHL([12,13])
    ];
    
    const steps = [
        { t: '① 服务端发送证书链', target: ['cert-srv', 'cert-int', 'cert-root'], log: '服务端发送证书链', dir: 'r2l' },
        { t: '② 检查证书有效期', target: ['cert-srv'], log: '检查证书是否过期' },
        { t: '③ 验证服务端证书签名（用中间CA公钥）', target: ['cert-srv', 'cert-int'], log: '中间CA验证服务端证书' },
        { t: '④ 验证中间CA证书签名（用根CA公钥）', target: ['cert-int', 'cert-root'], log: '根CA验证中间CA' },
        { t: '⑤ 检查域名是否匹配', target: ['cert-srv'], log: '域名匹配检查' },
        { t: '⑥ 检查吊销状态（OCSP）', target: ['cert-srv'], log: 'OCSP 状态查询' }
    ];
    
    steps.forEach((s, i) => {
        State.setTimeout(() => {
            explain(s.t, 'info');
            setStatus(s.t);
            hl[i]();
            s.target.forEach(id => {
                const el = $(id);
                if (el) { el.style.opacity = '1'; el.classList.add('blink'); }
                State.setTimeout(() => el?.classList.remove('blink'), 600);
            });
            if (s.dir === 'r2l') flyBall($('cert-pipe'), { dir: 'r2l', label: '📜', color: 'var(--purple)', dur: '1s' });
        }, 500 + i * 1500);
    });
    
    State.setTimeout(() => {
        explain('✓ 证书验证通过，服务器身份可信', 'success');
        setStatus('✓ 验证完成 - 安全连接已建立');
        codeHL([14,15]);
        State.setRunning('sec', false);
    }, 500 + steps.length * 1500);
};

// 加密通信
Simulators.encryption = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 对称加密 vs 非对称加密 =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:10px;font-size:11px;margin-bottom:10px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">📱</div></div>
                    <div id="enc-pipe" style="flex:1;position:relative;height:30px;background:rgba(0,229,255,.05);border-radius:4px"></div>
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">🖥️</div></div>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                    <div style="padding:10px;background:rgba(0,229,255,.05);border:1px solid var(--blue);border-radius:6px">
                        <div style="font-weight:bold;color:var(--blue);margin-bottom:6px">🔑 对称加密</div>
                        <div id="enc-sym" style="font-family:var(--mono);font-size:10px;color:var(--text-dim);min-height:60px"></div>
                    </div>
                    <div style="padding:10px;background:rgba(168,85,247,.05);border:1px solid var(--purple);border-radius:6px">
                        <div style="font-weight:bold;color:var(--purple);margin-bottom:6px">🔓🔐 非对称加密</div>
                        <div id="enc-asym" style="font-family:var(--mono);font-size:10px;color:var(--text-dim);min-height:60px"></div>
                    </div>
                </div>
            </div>
        `;
    }
    
    // 对称加密演示
    State.setTimeout(() => {
        explain('对称加密：加解密用同一密钥', 'info');
        if ($('enc-sym')) $('enc-sym').innerHTML = '明文: "Hello World"';
        flyBall($('enc-pipe'), { dir: 'l2r', label: '🔒', color: 'var(--blue)', dur: '0.8s' });
        codeHL([2,3]);
    }, 500);
    
    State.setTimeout(() => {
        const enc = Array.from({length: 24}, () => '0123456789abcdef'[Math.floor(Math.random()*16)]).join('');
        if ($('enc-sym')) $('enc-sym').innerHTML += `<br>密文: ${enc.substring(0, 16)}...<br><span style="color:var(--green)">✓ AES-256-GCM</span>`;
        explain('优点：速度快(GB/s级)；缺点：密钥分发难', 'info');
        codeHL([4,5]);
    }, 1500);
    
    // 非对称加密演示
    State.setTimeout(() => {
        explain('非对称加密：公钥加密，私钥解密', 'info');
        if ($('enc-asym')) $('enc-asym').innerHTML = '🔓 公钥加密 "session_key"';
        flyBall($('enc-pipe'), { dir: 'l2r', label: '🔓', color: 'var(--purple)', dur: '0.8s' });
        codeHL([6,7,8]);
    }, 3000);
    
    State.setTimeout(() => {
        const enc = Array.from({length: 24}, () => '0123456789abcdef'[Math.floor(Math.random()*16)]).join('');
        if ($('enc-asym')) $('enc-asym').innerHTML += `<br>密文: ${enc.substring(0, 16)}...<br>🔐 私钥解密<br><span style="color:var(--green)">✓ RSA-2048</span>`;
        explain('优点：解决密钥分发；缺点：速度慢(MB/s级)', 'info');
        codeHL(9);
    }, 4000);
    
    State.setTimeout(() => {
        explain('💡 实际方案：混合加密', 'success');
        explain('  非对称交换会话密钥 → 对称加密传数据', 'success');
        codeHL([10,11,12,13,14,15]);
        State.setRunning('sec', false);
    }, 5500);
};

// ==================== 架构模拟器 ====================
