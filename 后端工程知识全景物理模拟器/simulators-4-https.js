/**
 * 模块4 · HTTPS 组合 —— 主面板模拟器
 *
 * 由单文件 simulators.js 按模块拆分而来；Simulators 容器在 simulators-common.js 定义。
 * 约定：定时器用 State.setTimeout/State.setInterval；DOM 访问用 if($(...)) 防御；
 *       结尾必须 State.setRunning(模块ID, false)。
 */

// 通用：渲染 HTTPS 时序图（带动画通道）
function renderHttpsTimeline(steps) {
    const { $ } = Utils;
    if (!$('dynamic-visual')) return;
    $('dynamic-visual').innerHTML = `
        <div style="padding:12px;width:100%">
            <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:12px;color:var(--text-dim)">
                <span>💻 客户端</span><span style="color:var(--blue)">RTT 时序动画</span><span>🖥️ 服务端</span>
            </div>
            <div id="https-channels" style="background:rgba(0,0,0,.3);border-radius:6px;padding:8px;min-height:240px;position:relative"></div>
            <div id="https-step-list" style="margin-top:8px;display:flex;flex-direction:column;gap:3px"></div>
            <div id="https-summary" style="margin-top:10px;padding:8px;background:rgba(0,229,255,.05);border-radius:4px;font-size:12px;color:var(--text-dim);min-height:24px"></div>
        </div>
    `;
    
    // 创建步骤通道
    const channels = $('https-channels');
    const stepList = $('https-step-list');
    steps.forEach((s, i) => {
        const ch = Utils.createTimelineChannel(`Step ${i+1}`, s.color);
        ch.id = `https-ch-${i}`;
        channels.appendChild(ch);
        
        const item = document.createElement('div');
        item.id = `https-step-${i}`;
        item.style.cssText = 'display:flex;align-items:center;gap:8px;padding:4px 8px;background:rgba(0,0,0,.2);border-radius:3px;font-size:11px;opacity:0.4;transition:all .3s';
        item.innerHTML = `<span style="color:${s.color};font-family:var(--mono);min-width:20px">${i+1}.</span><span>${s.label}</span>`;
        stepList.appendChild(item);
    });
}

// 在指定步骤通道发飞行球
function fireHttpsStep(i, dir, label, color) {
    const { $ } = Utils;
    const ch = $(`https-ch-${i}`);
    const item = $(`https-step-${i}`);
    if (item) {
        item.style.opacity = '1';
        item.style.background = `${color}15`.replace('var(--', 'rgba(').replace(')', ',0.1)') || 'rgba(0,229,255,0.1)';
        item.classList.add('step-highlight');
    }
    if (ch) {
        Utils.flyBall(ch, { dir, label, color, dur: '1s' });
    }
}

function setHttpsSummary(text, color = 'var(--green)') {
    const { $ } = Utils;
    if ($('https-summary')) {
        $('https-summary').textContent = text;
        $('https-summary').style.color = color;
    }
}

// HTTPS over TCP + TLS 1.2
Simulators.httpsTls12 = function() {
    const { explain, State } = Utils;
    explain('===== HTTPS over TCP + TLS 1.2 =====', 'info');
    
    const steps = [
        { label: '① TCP SYN →', color: 'var(--blue)', dir: 'l2r' },
        { label: '② ← SYN-ACK', color: 'var(--blue)', dir: 'r2l' },
        { label: '③ ACK → (TCP 完成)', color: 'var(--blue)', dir: 'l2r' },
        { label: '④ ClientHello →', color: 'var(--purple)', dir: 'l2r' },
        { label: '⑤ ← ServerHello + Cert', color: 'var(--purple)', dir: 'r2l' },
        { label: '⑥ ClientKeyExchange →', color: 'var(--purple)', dir: 'l2r' },
        { label: '⑦ ← Finished (TLS 完成)', color: 'var(--purple)', dir: 'r2l' },
        { label: '⑧ 🔒 数据 →', color: 'var(--green)', dir: 'l2r' }
    ];
    renderHttpsTimeline(steps);
    // 每步点亮 codes/code-https.js → tls12-tcp 的物理行（字面量，便于静态校验）
    const hl = [
        () => codeHL(3), () => codeHL(4), () => codeHL(5), () => codeHL(6),
        () => codeHL([7, 8]), () => codeHL([9, 10]), () => codeHL(11), () => codeHL(12)
    ];
    
    steps.forEach((s, i) => State.setTimeout(() => {
        fireHttpsStep(i, s.dir, s.label.substring(0, 6), s.color);
        explain(`${s.label}`, 'info');
        hl[i]();
    }, i * 1100));
    
    State.setTimeout(() => {
        setHttpsSummary('总耗时：TCP 1-RTT + TLS 2-RTT = 3-RTT 才能传数据', 'var(--yellow)');
        explain('⚠️ 总共需要 3-RTT，延迟较高', 'warn');
        State.setRunning('https', false);
    }, steps.length * 1100 + 200);
};

// HTTPS over TCP + TLS 1.3
Simulators.httpsTls13 = function() {
    const { explain, State } = Utils;
    explain('===== HTTPS over TCP + TLS 1.3 =====', 'info');
    
    const steps = [
        { label: '① TCP SYN →', color: 'var(--blue)', dir: 'l2r' },
        { label: '② ← SYN-ACK', color: 'var(--blue)', dir: 'r2l' },
        { label: '③ ACK + ClientHello →', color: 'var(--purple)', dir: 'l2r' },
        { label: '④ ← ServerHello + Cert + Finished', color: 'var(--purple)', dir: 'r2l' },
        { label: '⑤ 🔒 Finished + 数据 →', color: 'var(--green)', dir: 'l2r' }
    ];
    renderHttpsTimeline(steps);
    // 每步点亮 codes/code-https.js → tls13-tcp 的物理行（字面量，便于静态校验）
    const hl = [
        () => codeHL(3), () => codeHL(4), () => codeHL([5, 6, 7]),
        () => codeHL([9, 10, 11]), () => codeHL([13, 14])
    ];
    
    steps.forEach((s, i) => State.setTimeout(() => {
        fireHttpsStep(i, s.dir, s.label.substring(0, 6), s.color);
        explain(`${s.label}`, 'info');
        hl[i]();
    }, i * 1100));
    
    State.setTimeout(() => {
        setHttpsSummary('总耗时：TCP 1-RTT + TLS 1-RTT = 2-RTT', 'var(--green)');
        explain('✓ TLS 1.3 比 TLS 1.2 节省 1-RTT', 'success');
        State.setRunning('https', false);
    }, steps.length * 1100 + 200);
};

// HTTPS over QUIC
Simulators.httpsQuic = function() {
    const { explain, State } = Utils;
    explain('===== HTTPS over QUIC (HTTP/3) =====', 'info');
    
    const steps = [
        { label: '① Initial Packet →', color: 'var(--purple)', dir: 'l2r' },
        { label: '② ← Initial + Handshake', color: 'var(--purple)', dir: 'r2l' },
        { label: '③ 🔒 1-RTT 数据 →', color: 'var(--green)', dir: 'l2r' }
    ];
    renderHttpsTimeline(steps);
    // 每步点亮 codes/code-https.js → https-quic 的物理行（字面量，便于静态校验）
    const hl = [
        () => codeHL([3, 4, 5]), () => codeHL([7, 8, 9]), () => codeHL([11, 12])
    ];
    
    steps.forEach((s, i) => State.setTimeout(() => {
        fireHttpsStep(i, s.dir, s.label.substring(0, 6), s.color);
        explain(`${s.label}`, 'info');
        hl[i]();
    }, i * 1100));
    
    State.setTimeout(() => {
        setHttpsSummary('总耗时：仅 1-RTT 完成连接+加密+握手', 'var(--green)');
        explain('✓ QUIC 在传输层就集成了 TLS 1.3', 'success');
        State.setRunning('https', false);
    }, steps.length * 1100 + 200);
};

// TFO + TLS 1.3
Simulators.tfoTls13 = function() {
    const { explain, State } = Utils;
    explain('===== TCP Fast Open + TLS 1.3 =====', 'info');
    
    const steps = [
        { label: '① SYN + Cookie + ClientHello →', color: 'var(--blue)', dir: 'l2r' },
        { label: '② ← SYN-ACK + ServerHello+Cert', color: 'var(--purple)', dir: 'r2l' },
        { label: '③ 🔒 ACK + 数据 →', color: 'var(--green)', dir: 'l2r' }
    ];
    renderHttpsTimeline(steps);
    // 每步点亮 codes/code-https.js → tfo-tls13 的物理行（字面量，便于静态校验）
    const hl = [
        () => codeHL([4, 5, 6]), () => codeHL([9, 10, 11]), () => codeHL([13, 14])
    ];
    
    steps.forEach((s, i) => State.setTimeout(() => {
        fireHttpsStep(i, s.dir, s.label.substring(0, 6), s.color);
        explain(`${s.label}`, 'info');
        hl[i]();
    }, i * 1100));
    
    State.setTimeout(() => {
        setHttpsSummary('总耗时：1-RTT，但需要之前访问过获取 Cookie', 'var(--green)');
        explain('TFO 让 SYN 包就能携带数据', 'info');
        State.setRunning('https', false);
    }, steps.length * 1100 + 200);
};

// TLS 1.3 + 0-RTT
Simulators.tls130rtt = function() {
    const { explain, State } = Utils;
    explain('===== TLS 1.3 + 0-RTT =====', 'info');
    
    const steps = [
        { label: '① TCP SYN →', color: 'var(--blue)', dir: 'l2r' },
        { label: '② ← SYN-ACK', color: 'var(--blue)', dir: 'r2l' },
        { label: '③ ACK + ClientHello + 0-RTT 数据 →', color: 'var(--green)', dir: 'l2r' },
        { label: '④ ← ServerHello + 响应', color: 'var(--green)', dir: 'r2l' }
    ];
    renderHttpsTimeline(steps);
    // 每步点亮 codes/code-https.js → tls13-0rtt 的物理行（字面量，便于静态校验）
    const hl = [
        () => codeHL(4), () => codeHL(5), () => codeHL([6, 7, 8, 9]), () => codeHL([11, 12, 13])
    ];
    
    steps.forEach((s, i) => State.setTimeout(() => {
        fireHttpsStep(i, s.dir, s.label.substring(0, 6), s.color);
        explain(`${s.label}`, 'info');
        hl[i]();
    }, i * 1100));
    
    State.setTimeout(() => {
        setHttpsSummary('总耗时：1-RTT，需要之前的 PSK（会话票据）', 'var(--green)');
        explain('⚠️ 0-RTT 数据有重放攻击风险', 'warn');
        State.setRunning('https', false);
    }, steps.length * 1100 + 200);
};

// QUIC + 0-RTT
Simulators.quic0rtt = function() {
    const { explain, State } = Utils;
    explain('===== QUIC + 0-RTT =====', 'info');
    
    const steps = [
        { label: '① Initial + 0-RTT 数据 →', color: 'var(--green)', dir: 'l2r' },
        { label: '② ← Handshake + 响应', color: 'var(--green)', dir: 'r2l' }
    ];
    renderHttpsTimeline(steps);
    // 每步点亮 codes/code-https.js → quic-0rtt 的物理行（字面量，便于静态校验）
    const hl = [
        () => codeHL([4, 5, 6, 7]), () => codeHL([9, 10, 11, 12])
    ];
    
    steps.forEach((s, i) => State.setTimeout(() => {
        fireHttpsStep(i, s.dir, s.label.substring(0, 6), s.color);
        explain(`${s.label}`, 'info');
        hl[i]();
    }, i * 1300));
    
    State.setTimeout(() => {
        setHttpsSummary('总耗时：0-RTT！数据与握手同时发送', 'var(--green)');
        explain('✓ QUIC 的杀手锏：极致首字节时间', 'success');
        State.setRunning('https', false);
    }, steps.length * 1300 + 200);
};

// 导出
if (typeof window !== 'undefined') {
    window.Simulators = Simulators;
}


// ==================== 第5章：后端执行模式 ====================
