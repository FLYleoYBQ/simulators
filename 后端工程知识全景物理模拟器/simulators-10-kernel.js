/**
 * 模块10 · 内核与安全 —— 主面板模拟器
 *
 * 由单文件 simulators.js 按模块拆分而来；Simulators 容器在 simulators-common.js 定义。
 * 约定：定时器用 State.setTimeout/State.setInterval；DOM 访问用 if($(...)) 防御；
 *       结尾必须 State.setRunning(模块ID, false)。
 */

// 内核连接管理
Simulators.kernelConn = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 内核如何管理 TCP 连接 =====', 'info');
    codeHL([3,4,5]);
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%;font-size:11px">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:18px">📥</div><div>新连接</div></div>
                    <div id="kc-pipe" style="flex:1;position:relative;height:30px;background:rgba(0,229,255,.05);border-radius:3px"></div>
                    <div style="padding:8px 12px;background:rgba(0,229,255,.1);border:1px solid var(--blue);border-radius:6px;text-align:center;min-width:80px">
                        <div style="font-size:18px">🐧</div>
                        <div>内核</div>
                        <small id="kc-mem" style="color:var(--yellow);font-size:9px">内存: 0 KB</small>
                    </div>
                </div>
                <div id="kc-grid" style="display:grid;grid-template-columns:repeat(8,1fr);gap:3px;padding:8px;background:rgba(0,0,0,.3);border-radius:4px;min-height:60px"></div>
                <div id="kc-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-family:var(--mono);font-size:10px;line-height:1.6"></div>
            </div>
        `;
    }
    
    const grid = $('kc-grid');
    let count = 0;
    const setStatus = t => { if($('kc-status')) $('kc-status').innerHTML = t; };
    
    setStatus(`struct sock {<br>  4元组 + 状态机 + 序列号 + 缓冲区 ≈ <strong>5-10 KB</strong> 每连接<br>}`);
    codeHL([7,8,9,10,11,12,13]);
    
    let n = 0;
    const intv = State.setInterval(() => {
        if (++n > 32) {
            clearInterval(intv);
            explain(`✓ 32 个连接占用约 ${count*5} KB`, 'success');
            codeHL([16,17]);
            explain('💡 100万连接 ≈ 5-10 GB 内存', 'warn');
            explain('💡 这就是 C10K → C10M 的难度', 'warn');
            State.setRunning('kernel', false);
            return;
        }
        flyBall($('kc-pipe'), { dir: 'l2r', label: '+', color: 'var(--blue)', dur: '0.4s' });
        State.setTimeout(() => {
            const cell = document.createElement('div');
            cell.className = 'q-item-in';
            cell.style.cssText = 'aspect-ratio:1;background:var(--blue);border-radius:2px;display:flex;align-items:center;justify-content:center;font-size:8px;color:#000;font-weight:bold';
            cell.textContent = n;
            grid.appendChild(cell);
            count++;
            if ($('kc-mem')) $('kc-mem').textContent = `内存: ${count * 5} KB`;
            codeHL(15);
        }, 400);
    }, 200);
};

// TCP 端口耗尽
Simulators.portExhaustion = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== TCP 端口耗尽 =====', 'info');
    codeHL([3,4,5,6,7,8]);
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%;font-size:11px">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
                    <div style="text-align:center;min-width:80px;padding:8px;background:rgba(0,229,255,.1);border:1px solid var(--blue);border-radius:6px">
                        <div style="font-size:18px">📱</div>
                        <div>客户端</div>
                        <div id="pe-port" style="font-family:var(--mono);font-size:9px;color:var(--blue);margin-top:2px">端口: 32768</div>
                    </div>
                    <div id="pe-pipe" style="flex:1;position:relative;height:30px;background:rgba(0,229,255,.05);border-radius:3px"></div>
                    <div style="text-align:center;min-width:80px;padding:8px;background:rgba(34,197,94,.1);border:1px solid var(--green);border-radius:6px">
                        <div style="font-size:18px">🖥️</div>
                        <div>服务端</div>
                        <div style="font-family:var(--mono);font-size:9px;color:var(--green);margin-top:2px">:80</div>
                    </div>
                </div>
                <div style="margin-bottom:10px">
                    <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text-dim);margin-bottom:3px">
                        <span>客户端端口范围: 32768-60999 (约 28K)</span>
                        <span id="pe-used">已用: 0</span>
                    </div>
                    <div style="height:18px;background:#222;border-radius:3px;overflow:hidden">
                        <div id="pe-fill" style="height:100%;width:0%;background:linear-gradient(90deg,var(--green),var(--yellow),var(--red));transition:width .2s"></div>
                    </div>
                </div>
                <div id="pe-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px;font-family:var(--mono)"></div>
            </div>
        `;
    }
    
    const setStatus = t => { if($('pe-status')) $('pe-status').textContent = t; };
    
    let used = 0;
    let port = 32768;
    let n = 0;
    const total = 28; // 简化为 28 单位 = 28K
    const intv = State.setInterval(() => {
        if (++n > total + 3) {
            clearInterval(intv);
            explain('💡 调大端口范围、缩短 TIME_WAIT、连接池', 'success');
            codeHL([18,19]);
            State.setRunning('kernel', false);
            return;
        }
        if (n <= total) {
            used++;
            port++;
            $('pe-fill').style.width = `${(used/total)*100}%`;
            $('pe-used').textContent = `已用: ${(used*1000).toLocaleString()}`;
            $('pe-port').textContent = `端口: ${port}`;
            flyBall($('pe-pipe'), { dir: 'l2r', label: 'C', color: 'var(--blue)', dur: '0.3s' });
            setStatus(`连接 #${n}: src_port=${port} → 占用 1 个端口`);
            codeHL([10,11]);
        } else {
            // 耗尽后失败
            $('pe-fill').style.background = 'var(--red)';
            flyBall($('pe-pipe'), { dir: 'l2r', label: '✗', color: 'var(--red)', dur: '0.5s' });
            setStatus(`⚠️ Cannot assign requested address (端口耗尽)`);
            explain('⚠️ 端口耗尽！新连接无法建立', 'error');
            codeHL([12,13,14]);
        }
    }, 200);
    
    State.setTimeout(() => explain('客户端发起短连接，每个连接占用一个源端口', 'info'), 500);
};

// OWASP
Simulators.owasp = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== OWASP Top 10 安全风险 =====', 'info');
    
    const items = [
        { n: 'A01', name: '失效的访问控制', d: '未授权访问其他用户资源', demo: '修改 URL 参数访问他人订单' },
        { n: 'A02', name: '加密失败', d: '敏感数据明文传输/存储', demo: 'HTTP 明文传输密码' },
        { n: 'A03', name: '注入', d: 'SQL/NoSQL/命令注入', demo: "' OR '1'='1" },
        { n: 'A04', name: '不安全设计', d: '威胁建模缺失', demo: '未限制密码重置频率' },
        { n: 'A05', name: '配置错误', d: '默认密码、调试模式开启', demo: 'admin:admin' },
        { n: 'A06', name: '漏洞组件', d: '使用过时依赖库', demo: 'log4j 漏洞' },
        { n: 'A07', name: '认证失败', d: '弱密码、暴力破解', demo: '无登录次数限制' },
        { n: 'A08', name: '完整性失败', d: '未签名的代码/数据', demo: 'CDN 注入恶意脚本' },
        { n: 'A09', name: '日志监控不足', d: '无法及时发现入侵', demo: '攻击数月才被发现' },
        { n: 'A10', name: 'SSRF', d: '服务端请求伪造', demo: '通过应用访问内网' }
    ];
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%;font-size:11px">
                <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-bottom:10px">
                    ${items.map((it, i) => `
                        <div id="ow-${i}" style="padding:8px 10px;background:rgba(239,68,68,.05);border-left:3px solid var(--red);border-radius:3px;opacity:0.4;transition:all 0.3s">
                            <strong style="color:var(--red);font-size:11px">${it.n}: ${it.name}</strong>
                            <div style="color:var(--text-dim);font-size:10px;margin-top:2px">${it.d}</div>
                        </div>
                    `).join('')}
                </div>
                <div id="ow-detail" style="padding:10px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px;min-height:40px;line-height:1.6"></div>
            </div>
        `;
    }
    
    items.forEach((it, i) => {
        State.setTimeout(() => {
            const hl = [
                () => codeHL(2), () => codeHL(3), () => codeHL(4), () => codeHL(5), () => codeHL(6),
                () => codeHL(7), () => codeHL(8), () => codeHL(9), () => codeHL(10), () => codeHL(11)
            ];
            hl[i]();
            const el = $(`ow-${i}`);
            if (el) {
                el.style.opacity = '1';
                el.classList.add('blink');
                State.setTimeout(() => el.classList.remove('blink'), 500);
            }
            $('ow-detail').innerHTML = `<strong style="color:var(--red)">${it.n} - ${it.name}</strong><br>例：<span style="color:var(--yellow);font-family:var(--mono)">${it.demo}</span>`;
            explain(`${it.n}: ${it.name}`, 'info');
        }, i * 1200 + 500);
    });
    
    State.setTimeout(() => {
        explain('✓ 安全是每个开发者的责任', 'success');
        State.setRunning('kernel', false);
    }, items.length * 1200 + 1000);
};

// 导出
if (typeof window !== 'undefined') {
    window.Simulators = Simulators;
}
