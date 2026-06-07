/**
 * 小模拟器集合（前置知识）
 * 每个函数接收一个容器DOM，渲染交互式动画演示
 */

const MiniSimulators = {};

// 工具：在容器内创建标准结构
function miniWrap(html, actions = '') {
    return `<div class="mini-sim">${html}${actions ? `<div class="mini-actions">${actions}</div>` : ''}</div>`;
}

// 工具：发飞行球
function miniBall(container, opts = {}) {
    if (!container) return;
    const b = document.createElement('div');
    b.className = 'mini-ball';
    b.textContent = opts.label || '•';
    b.style.background = opts.color || 'var(--blue)';
    b.style.color = opts.text || '#000';
    b.style.setProperty('--dur', opts.dur || '1s');
    if (opts.top !== undefined) b.style.top = opts.top;
    else b.style.top = '50%';
    b.style.transform = 'translateY(-50%)';
    container.appendChild(b);
    setTimeout(() => b.remove(), parseFloat((opts.dur || '1s').replace('s', '')) * 1000);
    return b;
}


// ==================== 网络基础 ====================

// OSI 模型
MiniSimulators.osi = function(c) {
    const layers = [
        { n: '7. 应用层', d: 'HTTP/FTP/DNS - 直接为应用进程服务', color: '#00e5ff', emoji: '📱' },
        { n: '6. 表示层', d: 'SSL/TLS - 数据加密、压缩', color: '#a855f7', emoji: '🔒' },
        { n: '5. 会话层', d: '建立、管理会话', color: '#ec4899', emoji: '🤝' },
        { n: '4. 传输层', d: 'TCP/UDP - 端到端通信', color: '#22c55e', emoji: '🚛' },
        { n: '3. 网络层', d: 'IP - 路由选择、寻址', color: '#eab308', emoji: '🛣️' },
        { n: '2. 数据链路层', d: 'MAC - 帧封装', color: '#f97316', emoji: '🔗' },
        { n: '1. 物理层', d: '电信号、光信号、无线电', color: '#ef4444', emoji: '⚡' }
    ];
    
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">数据封装演示：从应用层向下传递</p>
        <div class="mini-stage" style="padding:8px">
            <div id="osi-layers" style="display:flex;flex-direction:column;gap:3px">
                ${layers.map((l, i) => `
                    <div id="osi-l-${i}" style="display:flex;align-items:center;gap:8px;padding:6px 10px;background:rgba(0,0,0,0.3);border-radius:4px;border-left:3px solid ${l.color};opacity:0.4;transition:all 0.3s">
                        <span style="font-size:16px">${l.emoji}</span>
                        <span style="font-weight:bold;color:${l.color};min-width:80px;font-size:11px">${l.n}</span>
                        <span style="font-size:11px;color:var(--text-dim);flex:1">${l.d}</span>
                        <span id="osi-l-${i}-pkt" style="font-family:var(--mono);font-size:10px;color:var(--text-muted);min-width:80px;text-align:right">- bytes</span>
                    </div>
                `).join('')}
            </div>
        </div>
        <div class="mini-result" id="osi-result">点击「封装」开始演示</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._osiAnim()">▶ 封装演示</button>`);
};

MiniSimulators._osiAnim = function() {
    const sizes = [50, 50, 50, 70, 90, 104, 104]; // 每层累加 header 大小
    const headers = ['HTTP头', '+TLS', '+会话', '+TCP头(20B)', '+IP头(20B)', '+以太网头(14B)', '电信号'];
    sizes.forEach((s, i) => {
        setTimeout(() => {
            const el = document.getElementById(`osi-l-${i}`);
            if (el) {
                el.style.opacity = '1';
                el.classList.add('blink');
                setTimeout(() => el.classList.remove('blink'), 400);
            }
            const pkt = document.getElementById(`osi-l-${i}-pkt`);
            if (pkt) pkt.textContent = `${s} bytes ${headers[i]}`;
            const r = document.getElementById('osi-result');
            if (r) r.textContent = `第${7-i}层封装：${headers[i]} → 总大小 ${s} bytes`;
        }, i * 600);
    });
};

// 数据包
MiniSimulators.packet = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">数据包逐层封装可视化</p>
        <div class="mini-stage" id="pkt-stage">
            <div id="pkt-data" style="display:flex;align-items:center;justify-content:center;gap:0;font-family:var(--mono);font-size:11px;flex-wrap:wrap"></div>
        </div>
        <div class="mini-result" id="pkt-result">点击「封装」逐层添加头部</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._packetAnim()">▶ 封装</button>
        <button class="btn-mini-action" onclick="MiniSimulators._packetReset()">↺ 重置</button>`);
};

MiniSimulators._packetReset = function() {
    const stage = document.getElementById('pkt-data');
    if (stage) stage.innerHTML = '<span style="padding:6px 10px;background:rgba(255,215,0,0.2);border-radius:4px;color:#ffd700">数据 "Hi"</span>';
    document.getElementById('pkt-result').textContent = '当前: 应用数据';
};

MiniSimulators._packetAnim = function() {
    MiniSimulators._packetReset();
    const layers = [
        { color: '#22c55e', label: 'TCP头\n[port|seq]', desc: '+TCP头：源/目的端口、序列号' },
        { color: '#00e5ff', label: 'IP头\n[srcIP|dstIP]', desc: '+IP头：源/目的IP地址、TTL' },
        { color: '#a855f7', label: 'MAC头\n[srcMac|dstMac]', desc: '+以太网头：源/目的MAC地址' }
    ];
    layers.forEach((l, i) => {
        setTimeout(() => {
            const stage = document.getElementById('pkt-data');
            if (!stage) return;
            const head = document.createElement('span');
            head.className = 'type-in';
            head.style.cssText = `padding:6px 10px;background:${l.color}33;border-left:3px solid ${l.color};border-radius:4px;color:${l.color};white-space:pre;font-size:10px`;
            head.textContent = l.label;
            stage.insertBefore(head, stage.firstChild);
            const r = document.getElementById('pkt-result');
            if (r) r.textContent = l.desc;
        }, i * 800 + 400);
    });
};

// 端口
MiniSimulators.port = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">端口扫描演示（点击端口查看用途）</p>
        <div class="mini-stage" id="port-stage">
            <div style="display:grid;grid-template-columns:repeat(8,1fr);gap:4px;font-family:var(--mono);font-size:10px" id="port-grid"></div>
        </div>
        <div class="mini-result" id="port-result">悬停或扫描查看端口分类</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._portScan()">▶ 扫描</button>`);
    
    const ports = [
        { p: 21, n: 'FTP', t: 'sys' }, { p: 22, n: 'SSH', t: 'sys' }, { p: 25, n: 'SMTP', t: 'sys' },
        { p: 53, n: 'DNS', t: 'sys' }, { p: 80, n: 'HTTP', t: 'sys' }, { p: 443, n: 'HTTPS', t: 'sys' },
        { p: 3306, n: 'MySQL', t: 'reg' }, { p: 5432, n: 'Postgres', t: 'reg' },
        { p: 6379, n: 'Redis', t: 'reg' }, { p: 27017, n: 'MongoDB', t: 'reg' },
        { p: 8080, n: 'HTTP-Alt', t: 'reg' }, { p: 9092, n: 'Kafka', t: 'reg' },
        { p: 50000, n: '动态', t: 'dyn' }, { p: 51234, n: '动态', t: 'dyn' },
        { p: 60000, n: '动态', t: 'dyn' }, { p: 65000, n: '动态', t: 'dyn' }
    ];
    const grid = document.getElementById('port-grid');
    if (grid) {
        ports.forEach((p, i) => {
            const colors = { sys: '#ef4444', reg: '#eab308', dyn: '#22c55e' };
            const cell = document.createElement('div');
            cell.id = `port-${i}`;
            cell.style.cssText = `padding:6px 4px;background:rgba(0,0,0,0.3);border:1px solid ${colors[p.t]};border-radius:3px;text-align:center;cursor:pointer;transition:all 0.2s`;
            cell.innerHTML = `<div style="color:${colors[p.t]};font-weight:bold">${p.p}</div><div style="font-size:9px;color:var(--text-dim)">${p.n}</div>`;
            cell.onclick = () => {
                const tn = { sys: '0-1023 系统/知名端口', reg: '1024-49151 注册端口', dyn: '49152-65535 动态/临时' };
                document.getElementById('port-result').textContent = `${p.p} (${p.n}): ${tn[p.t]}`;
            };
            grid.appendChild(cell);
        });
    }
};

MiniSimulators._portScan = function() {
    document.querySelectorAll('#port-grid > div').forEach((el, i) => {
        setTimeout(() => {
            el.classList.add('blink');
            setTimeout(() => el.classList.remove('blink'), 300);
        }, i * 100);
    });
    setTimeout(() => {
        document.getElementById('port-result').textContent = '✓ 扫描完成。红=知名(0-1023) 黄=注册(1024-49151) 绿=动态(49152+)';
    }, ports?.length * 100 + 500 || 2000);
};

// IP 地址
MiniSimulators.ip = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">IPv4 地址结构（点击位查看二进制）</p>
        <div class="mini-stage">
            <div id="ip-display" style="font-family:var(--mono);font-size:18px;text-align:center;color:var(--blue);margin-bottom:8px">
                <span class="ip-octet" data-i="0">192</span>.<span class="ip-octet" data-i="1">168</span>.<span class="ip-octet" data-i="2">1</span>.<span class="ip-octet" data-i="3">100</span>
            </div>
            <div id="ip-binary" style="font-family:var(--mono);font-size:11px;text-align:center;color:var(--green);margin-bottom:8px">
                11000000.10101000.00000001.01100100
            </div>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:10px;font-size:10px">
                <div style="padding:6px;background:rgba(34,197,94,0.1);border-radius:3px;border-left:2px solid var(--green)">
                    <strong>私有地址：</strong>10.x / 172.16-31.x / 192.168.x
                </div>
                <div style="padding:6px;background:rgba(168,85,247,0.1);border-radius:3px;border-left:2px solid var(--purple)">
                    <strong>回环：</strong>127.0.0.1（localhost）
                </div>
                <div style="padding:6px;background:rgba(234,179,8,0.1);border-radius:3px;border-left:2px solid var(--yellow)">
                    <strong>广播：</strong>255.255.255.255
                </div>
                <div style="padding:6px;background:rgba(239,68,68,0.1);border-radius:3px;border-left:2px solid var(--red)">
                    <strong>组播：</strong>224.0.0.0 - 239.255.255.255
                </div>
            </div>
        </div>
        <div class="mini-result" id="ip-result">IPv4: 32位（约43亿地址，已耗尽）→ IPv6: 128位</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._ipRandom()">🎲 随机IP</button>
        <button class="btn-mini-action" onclick="MiniSimulators._ipShowV6()">显示IPv6</button>`);
};

MiniSimulators._ipRandom = function() {
    const octets = [
        Math.floor(Math.random() * 224 + 1),
        Math.floor(Math.random() * 256),
        Math.floor(Math.random() * 256),
        Math.floor(Math.random() * 256)
    ];
    const display = document.getElementById('ip-display');
    if (display) {
        display.innerHTML = octets.map(o => `<span style="display:inline-block;animation:typeIn 0.3s">${o}</span>`).join('.');
    }
    const bin = document.getElementById('ip-binary');
    if (bin) {
        bin.textContent = octets.map(o => o.toString(2).padStart(8, '0')).join('.');
    }
    const result = document.getElementById('ip-result');
    if (result) {
        let kind = '公网地址';
        if (octets[0] === 10) kind = '私有 A 类 (10.x)';
        else if (octets[0] === 192 && octets[1] === 168) kind = '私有 C 类 (192.168.x)';
        else if (octets[0] === 127) kind = '回环地址';
        else if (octets[0] >= 224) kind = '组播地址';
        result.textContent = `${octets.join('.')} → ${kind}`;
    }
};

MiniSimulators._ipShowV6 = function() {
    const display = document.getElementById('ip-display');
    if (display) {
        display.innerHTML = `<span style="font-size:14px;color:var(--purple)">2001:0db8:85a3:0000:0000:8a2e:0370:7334</span>`;
    }
    const bin = document.getElementById('ip-binary');
    if (bin) bin.textContent = '128 位（共 8 组，每组 16 位）';
    document.getElementById('ip-result').textContent = 'IPv6: 3.4×10³⁸ 地址，几乎无限';
};

// MAC 地址
MiniSimulators.mac = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">MAC 地址：网卡硬件地址（48位/6字节）</p>
        <div class="mini-stage">
            <div id="mac-display" style="font-family:var(--mono);font-size:20px;text-align:center;color:var(--purple);margin:10px 0">
                <span style="background:rgba(168,85,247,0.2);padding:4px 6px;border-radius:3px">AA:BB:CC</span>
                <span style="color:var(--text-dim)">:</span>
                <span style="background:rgba(0,229,255,0.2);padding:4px 6px;border-radius:3px">DD:EE:FF</span>
            </div>
            <div style="display:flex;gap:6px;font-size:11px">
                <div style="flex:1;padding:8px;background:rgba(168,85,247,0.05);border-left:3px solid var(--purple);border-radius:3px">
                    <strong>OUI（前24位）</strong><br>
                    厂商标识，由 IEEE 分配
                </div>
                <div style="flex:1;padding:8px;background:rgba(0,229,255,0.05);border-left:3px solid var(--blue);border-radius:3px">
                    <strong>NIC（后24位）</strong><br>
                    厂商内部网卡序号
                </div>
            </div>
        </div>
        <div class="mini-result" id="mac-result">MAC 地址全球唯一，烧录在网卡 ROM 中</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._macRandom()">🎲 随机MAC</button>`);
};

MiniSimulators._macRandom = function() {
    const hex = () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase();
    const oui = `${hex()}:${hex()}:${hex()}`;
    const nic = `${hex()}:${hex()}:${hex()}`;
    document.getElementById('mac-display').innerHTML = `
        <span style="background:rgba(168,85,247,0.2);padding:4px 6px;border-radius:3px;animation:typeIn 0.3s">${oui}</span>
        <span style="color:var(--text-dim)">:</span>
        <span style="background:rgba(0,229,255,0.2);padding:4px 6px;border-radius:3px;animation:typeIn 0.3s">${nic}</span>
    `;
    document.getElementById('mac-result').textContent = `OUI=${oui}（厂商）NIC=${nic}（序号）`;
};

// 子网掩码
MiniSimulators.subnet = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">子网掩码：划分网络号和主机号</p>
        <div class="mini-stage">
            <div style="font-family:var(--mono);font-size:13px;line-height:2;text-align:center">
                <div>IP &nbsp;&nbsp;&nbsp;: <span style="color:var(--blue)">192.168.1.</span><span style="color:var(--green)">100</span></div>
                <div>掩码 : <span style="color:var(--blue)">255.255.255.</span><span style="color:var(--green)">0</span> (/24)</div>
                <div style="border-top:1px dashed var(--text-muted);padding-top:6px">
                    网络号: <span style="color:var(--blue)">192.168.1.0</span> | 主机号: <span style="color:var(--green)">100</span>
                </div>
            </div>
            <div style="margin-top:14px">
                <label style="font-size:11px;color:var(--text-dim)">前缀长度: <span id="cidr-val">/24</span></label>
                <input type="range" id="cidr-slider" min="8" max="30" value="24" style="width:100%;accent-color:var(--blue)">
            </div>
            <div style="margin-top:8px;font-family:var(--mono);font-size:11px;text-align:center" id="cidr-info">
                可用主机数: <span style="color:var(--green)">254</span>
            </div>
        </div>
        <div class="mini-result" id="subnet-result">前缀越短，主机数越多（但路由表越大）</div>
    `);
    
    const slider = document.getElementById('cidr-slider');
    if (slider) {
        slider.oninput = (e) => {
            const cidr = parseInt(e.target.value);
            document.getElementById('cidr-val').textContent = `/${cidr}`;
            const hostBits = 32 - cidr;
            const hosts = Math.pow(2, hostBits) - 2;
            document.getElementById('cidr-info').innerHTML = `可用主机数: <span style="color:var(--green)">${hosts.toLocaleString()}</span>`;
            document.getElementById('subnet-result').textContent = `/${cidr}: ${hostBits}位主机，可分配 ${hosts.toLocaleString()} 台设备`;
        };
    }
};

// 网关
MiniSimulators.gateway = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">网关：连接不同网络的设备</p>
        <div class="mini-stage" style="min-height:120px">
            <div style="display:flex;align-items:center;justify-content:space-around;font-size:11px">
                <div style="text-align:center">
                    <div style="font-size:24px">🏠</div>
                    <div>家庭网络</div>
                    <small style="color:var(--text-dim)">192.168.1.x</small>
                </div>
                <div id="gw-pipe1" style="flex:1;position:relative;height:24px;background:rgba(0,0,0,0.3);border-radius:3px;margin:0 8px"></div>
                <div id="gw-router" style="text-align:center;padding:8px 12px;background:rgba(168,85,247,0.1);border:1px solid var(--purple);border-radius:6px">
                    <div style="font-size:24px">🔀</div>
                    <div>网关/路由器</div>
                    <small style="color:var(--text-dim)">NAT</small>
                </div>
                <div id="gw-pipe2" style="flex:1;position:relative;height:24px;background:rgba(0,0,0,0.3);border-radius:3px;margin:0 8px"></div>
                <div style="text-align:center">
                    <div style="font-size:24px">🌐</div>
                    <div>互联网</div>
                    <small style="color:var(--text-dim)">公网</small>
                </div>
            </div>
        </div>
        <div class="mini-result" id="gw-result">网关负责跨网络转发，并通过 NAT 实现地址转换</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._gwSend()">▶ 发送数据包</button>`);
};

MiniSimulators._gwSend = function() {
    miniBall(document.getElementById('gw-pipe1'), { color: 'var(--blue)', label: '私网', dur: '1s' });
    setTimeout(() => {
        document.getElementById('gw-router')?.classList.add('blink');
        document.getElementById('gw-result').textContent = 'NAT 转换：192.168.1.100:5555 → 公网IP:7891';
    }, 1000);
    setTimeout(() => {
        document.getElementById('gw-router')?.classList.remove('blink');
        miniBall(document.getElementById('gw-pipe2'), { color: 'var(--green)', label: '公网', dur: '1s' });
    }, 1500);
    setTimeout(() => {
        document.getElementById('gw-result').textContent = '✓ 数据包通过网关从私网到达公网';
    }, 2700);
};

// DNS 解析
MiniSimulators.dns = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">DNS 解析过程：递归 + 迭代查询</p>
        <div class="mini-stage" style="min-height:140px">
            <div style="display:flex;flex-direction:column;gap:6px;font-size:11px">
                <div id="dns-1" style="display:flex;align-items:center;gap:8px;padding:5px 10px;background:rgba(0,0,0,0.3);border-radius:3px;border-left:2px solid var(--blue);opacity:0.4">
                    <span style="font-size:14px">📱</span>
                    <span>客户端 → 本地 DNS：example.com 的 IP？</span>
                </div>
                <div id="dns-2" style="display:flex;align-items:center;gap:8px;padding:5px 10px;background:rgba(0,0,0,0.3);border-radius:3px;border-left:2px solid var(--purple);opacity:0.4">
                    <span style="font-size:14px">🔍</span>
                    <span>本地 DNS → 根服务器：.com 谁管？</span>
                </div>
                <div id="dns-3" style="display:flex;align-items:center;gap:8px;padding:5px 10px;background:rgba(0,0,0,0.3);border-radius:3px;border-left:2px solid var(--purple);opacity:0.4">
                    <span style="font-size:14px">🔍</span>
                    <span>本地 DNS → .com 服务器：example.com 谁管？</span>
                </div>
                <div id="dns-4" style="display:flex;align-items:center;gap:8px;padding:5px 10px;background:rgba(0,0,0,0.3);border-radius:3px;border-left:2px solid var(--green);opacity:0.4">
                    <span style="font-size:14px">🎯</span>
                    <span>本地 DNS → 权威服务器：得到 IP=93.184.216.34</span>
                </div>
                <div id="dns-5" style="display:flex;align-items:center;gap:8px;padding:5px 10px;background:rgba(0,0,0,0.3);border-radius:3px;border-left:2px solid var(--green);opacity:0.4">
                    <span style="font-size:14px">✓</span>
                    <span>本地 DNS → 客户端：93.184.216.34（缓存 TTL 秒）</span>
                </div>
            </div>
        </div>
        <div class="mini-result" id="dns-result">点击「查询」开始演示</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._dnsQuery()">▶ 查询 example.com</button>`);
};

MiniSimulators._dnsQuery = function() {
    [1,2,3,4,5].forEach(i => {
        setTimeout(() => {
            const el = document.getElementById(`dns-${i}`);
            if (el) {
                el.style.opacity = '1';
                el.classList.add('blink');
                setTimeout(() => el.classList.remove('blink'), 400);
            }
        }, i * 700);
    });
    setTimeout(() => {
        document.getElementById('dns-result').textContent = '✓ 查询完成！结果会缓存避免重复查询';
    }, 5000);
};

// CDN
MiniSimulators.cdn = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">CDN：内容分发网络（就近访问）</p>
        <div class="mini-stage" style="min-height:140px">
            <div style="display:flex;align-items:center;justify-content:space-around;font-size:11px">
                <div style="text-align:center">
                    <div style="font-size:20px">🌏</div>
                    <div id="cdn-user1" style="margin-top:4px">用户(亚)</div>
                </div>
                <div id="cdn-pipe1" style="position:relative;width:60px;height:24px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                <div id="cdn-edge-asia" style="text-align:center;padding:6px 10px;background:rgba(34,197,94,0.1);border:1px solid var(--green);border-radius:6px">
                    <div style="font-size:18px">🏢</div>
                    <div style="font-size:10px">CDN-亚洲</div>
                </div>
                <div id="cdn-pipe2" style="position:relative;width:80px;height:24px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                <div id="cdn-origin" style="text-align:center;padding:6px 10px;background:rgba(168,85,247,0.1);border:1px solid var(--purple);border-radius:6px">
                    <div style="font-size:18px">🖥️</div>
                    <div style="font-size:10px">源站(美)</div>
                </div>
            </div>
            <div style="margin-top:12px;display:flex;gap:6px;font-size:11px">
                <div style="flex:1;padding:6px;background:rgba(34,197,94,0.05);border-radius:3px;border-left:2px solid var(--green)">
                    <strong>命中</strong>：直接从边缘节点返回
                </div>
                <div style="flex:1;padding:6px;background:rgba(234,179,8,0.05);border-radius:3px;border-left:2px solid var(--yellow)">
                    <strong>未命中</strong>：回源拉取后缓存
                </div>
            </div>
        </div>
        <div class="mini-result" id="cdn-result">点击下方按钮模拟两种场景</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._cdnHit()">✓ 缓存命中</button>
        <button class="btn-mini-action" onclick="MiniSimulators._cdnMiss()">✗ 缓存未命中</button>`);
};

MiniSimulators._cdnHit = function() {
    miniBall(document.getElementById('cdn-pipe1'), { color: 'var(--green)', label: 'GET', dur: '0.6s' });
    setTimeout(() => {
        document.getElementById('cdn-edge-asia')?.classList.add('blink');
        miniBall(document.getElementById('cdn-pipe1'), { color: 'var(--green)', label: 'OK', dur: '0.6s' });
        document.getElementById('cdn-result').textContent = '✓ 缓存命中：~10ms 返回（亚洲用户访问亚洲CDN）';
    }, 700);
};

MiniSimulators._cdnMiss = function() {
    miniBall(document.getElementById('cdn-pipe1'), { color: 'var(--yellow)', label: 'GET', dur: '0.6s' });
    setTimeout(() => {
        document.getElementById('cdn-edge-asia')?.classList.add('blink');
        miniBall(document.getElementById('cdn-pipe2'), { color: 'var(--yellow)', label: '回源', dur: '1s' });
        document.getElementById('cdn-result').textContent = '⏳ 未命中：回源拉取（亚→美 ~200ms）';
    }, 700);
    setTimeout(() => {
        miniBall(document.getElementById('cdn-pipe2'), { color: 'var(--green)', label: 'data', dur: '1s' });
    }, 1900);
    setTimeout(() => {
        miniBall(document.getElementById('cdn-pipe1'), { color: 'var(--green)', label: 'OK', dur: '0.6s' });
        document.getElementById('cdn-edge-asia')?.classList.remove('blink');
        document.getElementById('cdn-result').textContent = '✓ 已缓存到边缘节点，下次访问命中';
    }, 3000);
};

// 多路复用（增强动画）
MiniSimulators.multiplex = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">多路复用：3 个数据流共享一个连接</p>
        <div class="mini-stage" style="min-height:140px">
            <div style="display:flex;align-items:center;gap:6px;font-size:10px">
                <div style="display:flex;flex-direction:column;gap:4px">
                    <div id="mp-s1" style="padding:4px 8px;background:rgba(0,229,255,0.15);border-radius:3px">Stream A</div>
                    <div id="mp-s2" style="padding:4px 8px;background:rgba(34,197,94,0.15);border-radius:3px">Stream B</div>
                    <div id="mp-s3" style="padding:4px 8px;background:rgba(168,85,247,0.15);border-radius:3px">Stream C</div>
                </div>
                <div style="font-size:14px;color:var(--yellow)">→</div>
                <div style="flex:1">
                    <div style="font-size:9px;color:var(--text-dim);margin-bottom:2px">单一连接</div>
                    <div id="mp-pipe" style="position:relative;height:80px;background:rgba(234,179,8,0.05);border:1px solid var(--yellow);border-radius:4px"></div>
                </div>
                <div style="font-size:14px;color:var(--green)">→</div>
                <div style="display:flex;flex-direction:column;gap:4px">
                    <div id="mp-r1" style="padding:4px 8px;background:rgba(0,229,255,0.05);border-radius:3px;opacity:0.4">A: <span id="mp-c1">0</span></div>
                    <div id="mp-r2" style="padding:4px 8px;background:rgba(34,197,94,0.05);border-radius:3px;opacity:0.4">B: <span id="mp-c2">0</span></div>
                    <div id="mp-r3" style="padding:4px 8px;background:rgba(168,85,247,0.05);border-radius:3px;opacity:0.4">C: <span id="mp-c3">0</span></div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="mp-result">应用：HTTP/2 流复用、QUIC、TCP 端口</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._mpDemo()">▶ 演示</button>`);
};

MiniSimulators._mpDemo = function() {
    const colors = ['var(--blue)', 'var(--green)', 'var(--purple)'];
    const labels = ['A', 'B', 'C'];
    let counts = [0, 0, 0];
    
    for (let i = 0; i < 12; i++) {
        setTimeout(() => {
            const s = i % 3;
            const sEl = document.getElementById(`mp-s${s+1}`);
            sEl?.classList.add('blink');
            setTimeout(() => sEl?.classList.remove('blink'), 200);
            
            miniBall(document.getElementById('mp-pipe'), {
                color: colors[s], label: labels[s], dur: '1.5s',
                top: `${s * 30 + 10}%`
            });
            
            setTimeout(() => {
                counts[s]++;
                const rEl = document.getElementById(`mp-r${s+1}`);
                rEl.style.opacity = '1';
                rEl.classList.add('blink');
                document.getElementById(`mp-c${s+1}`).textContent = counts[s];
                setTimeout(() => rEl?.classList.remove('blink'), 200);
            }, 1500);
        }, i * 300);
    }
    
    setTimeout(() => {
        document.getElementById('mp-result').textContent = '✓ 三个流并行传输，无队头阻塞';
    }, 12 * 300 + 1500);
};

// RTT
MiniSimulators.rtt = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">RTT 测量：往返时间</p>
        <div class="mini-stage">
            <div style="display:flex;align-items:center;gap:8px;font-size:11px">
                <div style="text-align:center;min-width:50px"><div style="font-size:20px">📱</div><div>客户端</div></div>
                <div id="rtt-pipe" style="flex:1;position:relative;height:30px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                <div style="text-align:center;min-width:50px"><div style="font-size:20px">🖥️</div><div>服务端</div></div>
            </div>
            <div style="margin-top:10px;display:grid;grid-template-columns:repeat(2,1fr);gap:6px;font-size:11px;font-family:var(--mono)">
                <div style="padding:6px;background:rgba(0,0,0,0.3);border-radius:3px">
                    本地: <span style="color:var(--green)" id="rtt-local">--</span> ms
                </div>
                <div style="padding:6px;background:rgba(0,0,0,0.3);border-radius:3px">
                    同城: <span style="color:var(--yellow)" id="rtt-city">--</span> ms
                </div>
                <div style="padding:6px;background:rgba(0,0,0,0.3);border-radius:3px">
                    跨国: <span style="color:var(--orange)" id="rtt-intl">--</span> ms
                </div>
                <div style="padding:6px;background:rgba(0,0,0,0.3);border-radius:3px">
                    卫星: <span style="color:var(--red)" id="rtt-sat">--</span> ms
                </div>
            </div>
        </div>
        <div class="mini-result" id="rtt-result">点击发起 ping 测试不同延迟场景</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._rttPing('local')">本地</button>
        <button class="btn-mini-action" onclick="MiniSimulators._rttPing('city')">同城</button>
        <button class="btn-mini-action" onclick="MiniSimulators._rttPing('intl')">跨国</button>
        <button class="btn-mini-action" onclick="MiniSimulators._rttPing('sat')">卫星</button>`);
};

MiniSimulators._rttPing = function(type) {
    const speeds = { local: { dur: 0.2, val: 0.5 }, city: { dur: 0.6, val: 8 }, intl: { dur: 1.5, val: 180 }, sat: { dur: 3, val: 600 } };
    const s = speeds[type];
    miniBall(document.getElementById('rtt-pipe'), { color: 'var(--blue)', label: 'PING', dur: `${s.dur/2}s` });
    setTimeout(() => {
        miniBall(document.getElementById('rtt-pipe'), { color: 'var(--green)', label: 'PONG', dur: `${s.dur/2}s` });
    }, s.dur * 500);
    setTimeout(() => {
        document.getElementById(`rtt-${type}`).textContent = s.val.toFixed(2);
        document.getElementById('rtt-result').textContent = `${type}: RTT = ${s.val.toFixed(2)}ms（典型值）`;
    }, s.dur * 1000);
};

// HTTP 状态码
MiniSimulators.httpStatus = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">HTTP 状态码 5 大类</p>
        <div class="mini-stage">
            <div style="display:flex;align-items:center;gap:8px;font-size:11px;margin-bottom:10px">
                <div style="text-align:center"><div style="font-size:20px">📱</div><div style="font-size:10px">客户端</div></div>
                <div id="hs-pipe" style="flex:1;position:relative;height:30px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                <div style="text-align:center"><div style="font-size:20px">🖥️</div><div style="font-size:10px">服务端</div></div>
            </div>
            <div id="hs-display" style="font-family:var(--mono);font-size:14px;text-align:center;padding:10px;background:rgba(0,0,0,0.3);border-radius:4px;min-height:50px"></div>
        </div>
        <div class="mini-result" id="hs-result">点击查看不同状态码</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._hsShow('1xx')">1xx</button>
        <button class="btn-mini-action" onclick="MiniSimulators._hsShow('2xx')">2xx</button>
        <button class="btn-mini-action" onclick="MiniSimulators._hsShow('3xx')">3xx</button>
        <button class="btn-mini-action" onclick="MiniSimulators._hsShow('4xx')">4xx</button>
        <button class="btn-mini-action" onclick="MiniSimulators._hsShow('5xx')">5xx</button>`);
};

MiniSimulators._hsShow = function(type) {
    const codes = {
        '1xx': { color: 'var(--blue)', list: [
            { c: '100', n: 'Continue', d: '继续发送请求' },
            { c: '101', n: 'Switching Protocols', d: 'WebSocket 升级' }
        ], desc: '信息性响应（很少使用）' },
        '2xx': { color: 'var(--green)', list: [
            { c: '200', n: 'OK', d: '请求成功' },
            { c: '201', n: 'Created', d: '资源已创建' },
            { c: '204', n: 'No Content', d: '成功但无内容' }
        ], desc: '成功响应' },
        '3xx': { color: 'var(--yellow)', list: [
            { c: '301', n: 'Moved Permanently', d: '永久重定向' },
            { c: '302', n: 'Found', d: '临时重定向' },
            { c: '304', n: 'Not Modified', d: '使用缓存' }
        ], desc: '重定向' },
        '4xx': { color: 'var(--orange)', list: [
            { c: '400', n: 'Bad Request', d: '请求格式错误' },
            { c: '401', n: 'Unauthorized', d: '未认证' },
            { c: '403', n: 'Forbidden', d: '无权限' },
            { c: '404', n: 'Not Found', d: '资源不存在' },
            { c: '429', n: 'Too Many Requests', d: '限流' }
        ], desc: '客户端错误' },
        '5xx': { color: 'var(--red)', list: [
            { c: '500', n: 'Internal Server Error', d: '服务端异常' },
            { c: '502', n: 'Bad Gateway', d: '网关错误' },
            { c: '503', n: 'Service Unavailable', d: '服务不可用' },
            { c: '504', n: 'Gateway Timeout', d: '网关超时' }
        ], desc: '服务端错误' }
    };
    
    const data = codes[type];
    miniBall(document.getElementById('hs-pipe'), { color: data.color, label: type[0], dur: '0.6s' });
    setTimeout(() => {
        miniBall(document.getElementById('hs-pipe'), { color: data.color, label: type, dur: '0.6s' });
    }, 700);
    setTimeout(() => {
        const display = document.getElementById('hs-display');
        if (display) {
            display.innerHTML = data.list.map(c => `
                <div class="type-in" style="display:flex;justify-content:space-between;padding:3px 0;color:${data.color}">
                    <span style="font-weight:bold">${c.c} ${c.n}</span>
                    <span style="color:var(--text-dim);font-size:11px">${c.d}</span>
                </div>
            `).join('');
        }
        document.getElementById('hs-result').textContent = `${type}: ${data.desc}`;
    }, 1400);
};

// ==================== 传输协议 ====================

// TCP（增强）
MiniSimulators.tcp = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">TCP 三次握手 + 数据传输</p>
        <div class="mini-stage">
            <div style="display:flex;align-items:center;gap:8px;font-size:11px;margin-bottom:8px">
                <div style="text-align:center;min-width:50px">
                    <div style="font-size:20px">📱</div>
                    <div id="tcp-c-state" style="font-size:9px;color:var(--text-dim)">CLOSED</div>
                </div>
                <div id="tcp-pipe" style="flex:1;position:relative;height:50px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                <div style="text-align:center;min-width:50px">
                    <div style="font-size:20px">🖥️</div>
                    <div id="tcp-s-state" style="font-size:9px;color:var(--text-dim)">LISTEN</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="tcp-result">点击「握手」开始</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._tcpAnim()">▶ 完整握手</button>`);
};

MiniSimulators._tcpAnim = function() {
    const setC = s => { const e = document.getElementById('tcp-c-state'); if (e) { e.textContent = s; e.style.color = 'var(--blue)'; } };
    const setS = s => { const e = document.getElementById('tcp-s-state'); if (e) { e.textContent = s; e.style.color = 'var(--purple)'; } };
    
    setTimeout(() => {
        miniBall(document.getElementById('tcp-pipe'), { color: 'var(--blue)', label: 'SYN', dur: '0.8s' });
        setC('SYN_SENT');
        document.getElementById('tcp-result').textContent = '① SYN seq=1000';
    }, 200);
    setTimeout(() => {
        miniBall(document.getElementById('tcp-pipe'), { color: 'var(--purple)', label: 'S+A', dur: '0.8s', top: '40%' });
        setS('SYN_RCVD');
        document.getElementById('tcp-result').textContent = '② SYN-ACK seq=3000, ack=1001';
    }, 1100);
    setTimeout(() => {
        miniBall(document.getElementById('tcp-pipe'), { color: 'var(--green)', label: 'ACK', dur: '0.8s' });
        setC('ESTABLISHED');
        document.getElementById('tcp-result').textContent = '③ ACK ack=3001 - 连接已建立';
    }, 2000);
    setTimeout(() => {
        setS('ESTABLISHED');
        // 传输数据
        for (let i = 1; i <= 3; i++) {
            setTimeout(() => {
                miniBall(document.getElementById('tcp-pipe'), { color: 'var(--yellow)', label: `D${i}`, dur: '0.6s' });
                setTimeout(() => miniBall(document.getElementById('tcp-pipe'), { color: 'var(--green)', label: 'A', dur: '0.6s' }), 700);
            }, i * 1500);
        }
        document.getElementById('tcp-result').textContent = '✓ 双方进入 ESTABLISHED，开始可靠传输';
    }, 2900);
};

// UDP（增强）
MiniSimulators.udp = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">UDP 无连接传输（含丢包模拟）</p>
        <div class="mini-stage">
            <div style="display:flex;align-items:center;gap:8px;font-size:11px;margin-bottom:8px">
                <div style="text-align:center;min-width:50px"><div style="font-size:20px">📱</div></div>
                <div id="udp-pipe" style="flex:1;position:relative;height:50px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                <div style="text-align:center;min-width:50px"><div style="font-size:20px">🖥️</div></div>
            </div>
            <div style="display:flex;gap:6px;font-size:11px;font-family:var(--mono)">
                <div style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:3px;text-align:center">
                    发送: <span style="color:var(--blue)" id="udp-sent">0</span>
                </div>
                <div style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:3px;text-align:center">
                    收到: <span style="color:var(--green)" id="udp-recv">0</span>
                </div>
                <div style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:3px;text-align:center">
                    丢失: <span style="color:var(--red)" id="udp-lost">0</span>
                </div>
            </div>
        </div>
        <div class="mini-result" id="udp-result">UDP 头仅 8 字节，不保证送达</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._udpSend()">▶ 发送 10 个数据报</button>`);
};

MiniSimulators._udpSend = function() {
    let sent = 0, recv = 0, lost = 0;
    for (let i = 1; i <= 10; i++) {
        setTimeout(() => {
            sent++;
            document.getElementById('udp-sent').textContent = sent;
            const willLose = Math.random() < 0.25;
            const ball = miniBall(document.getElementById('udp-pipe'), {
                color: willLose ? 'var(--red)' : 'var(--blue)',
                label: `${i}`, dur: '1s',
                top: `${20 + Math.random() * 40}%`
            });
            if (willLose && ball) {
                setTimeout(() => { ball.style.opacity = 0; }, 500);
            }
            setTimeout(() => {
                if (willLose) {
                    lost++;
                    document.getElementById('udp-lost').textContent = lost;
                } else {
                    recv++;
                    document.getElementById('udp-recv').textContent = recv;
                }
            }, 1000);
        }, i * 400);
    }
    setTimeout(() => {
        document.getElementById('udp-result').textContent = `完成：${recv}/${sent} 收到，${lost} 丢失（UDP 不重传）`;
    }, 11 * 400 + 1100);
};

// 三次握手（已用 tcp）
MiniSimulators.handshake = MiniSimulators.tcp;

// 四次挥手
MiniSimulators.wave = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">TCP 四次挥手：断开连接</p>
        <div class="mini-stage">
            <div style="display:flex;align-items:center;gap:8px;font-size:11px">
                <div style="text-align:center;min-width:50px">
                    <div style="font-size:20px">📱</div>
                    <div id="wv-c-state" style="font-size:9px;color:var(--text-dim)">ESTABLISHED</div>
                </div>
                <div id="wv-pipe" style="flex:1;position:relative;height:60px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                <div style="text-align:center;min-width:50px">
                    <div style="font-size:20px">🖥️</div>
                    <div id="wv-s-state" style="font-size:9px;color:var(--text-dim)">ESTABLISHED</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="wv-result">点击「断开」开始</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._waveAnim()">▶ 断开连接</button>`);
};

MiniSimulators._waveAnim = function() {
    const setC = s => { const e = document.getElementById('wv-c-state'); if (e) { e.textContent = s; e.style.color = 'var(--blue)'; } };
    const setS = s => { const e = document.getElementById('wv-s-state'); if (e) { e.textContent = s; e.style.color = 'var(--purple)'; } };
    
    setTimeout(() => {
        miniBall(document.getElementById('wv-pipe'), { color: 'var(--red)', label: 'FIN', dur: '0.8s' });
        setC('FIN_WAIT_1');
        document.getElementById('wv-result').textContent = '① 客户端 → FIN（我要关）';
    }, 200);
    setTimeout(() => {
        miniBall(document.getElementById('wv-pipe'), { color: 'var(--green)', label: 'ACK', dur: '0.8s' });
        setC('FIN_WAIT_2'); setS('CLOSE_WAIT');
        document.getElementById('wv-result').textContent = '② 服务端 → ACK（收到，但我还有数据）';
    }, 1100);
    setTimeout(() => {
        miniBall(document.getElementById('wv-pipe'), { color: 'var(--red)', label: 'FIN', dur: '0.8s' });
        setS('LAST_ACK');
        document.getElementById('wv-result').textContent = '③ 服务端 → FIN（我也关了）';
    }, 2500);
    setTimeout(() => {
        miniBall(document.getElementById('wv-pipe'), { color: 'var(--green)', label: 'ACK', dur: '0.8s' });
        setC('TIME_WAIT');
        document.getElementById('wv-result').textContent = '④ 客户端 → ACK，进入 TIME_WAIT (2MSL)';
    }, 3400);
    setTimeout(() => {
        setC('CLOSED'); setS('CLOSED');
        document.getElementById('wv-result').textContent = '✓ 连接已完全关闭';
    }, 4400);
};

// 流量控制
MiniSimulators.flow = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">流量控制：滑动窗口</p>
        <div class="mini-stage">
            <div style="display:flex;align-items:center;gap:8px;font-size:11px;margin-bottom:8px">
                <div style="text-align:center"><div style="font-size:18px">📱</div><div>发送方</div></div>
                <div id="flow-pipe" style="flex:1;position:relative;height:30px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                <div style="text-align:center"><div style="font-size:18px">🖥️</div><div>接收方</div></div>
            </div>
            <div style="margin-top:10px">
                <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-dim)">
                    <span>窗口大小</span>
                    <span><span id="flow-window">10</span> KB</span>
                </div>
                <div class="mini-progress" style="height:20px;margin-top:4px">
                    <div id="flow-bar" style="height:100%;width:100%;background:linear-gradient(90deg,var(--green),var(--blue));transition:width 0.5s"></div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="flow-result">接收方告知发送方自己的窗口大小</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._flowSlow()">📉 接收方变慢</button>
        <button class="btn-mini-action" onclick="MiniSimulators._flowReset()">↺ 重置</button>`);
};

MiniSimulators._flowSlow = function() {
    let n = 10;
    const intv = setInterval(() => {
        n -= 2;
        if (n <= 0) { clearInterval(intv); document.getElementById('flow-result').textContent = '⚠️ 窗口为 0，发送方暂停发送'; return; }
        document.getElementById('flow-window').textContent = n;
        document.getElementById('flow-bar').style.width = `${n * 10}%`;
        miniBall(document.getElementById('flow-pipe'), { color: 'var(--yellow)', label: `W=${n}`, dur: '0.5s' });
        document.getElementById('flow-result').textContent = `窗口缩小到 ${n} KB`;
    }, 700);
};

MiniSimulators._flowReset = function() {
    document.getElementById('flow-window').textContent = '10';
    document.getElementById('flow-bar').style.width = '100%';
    document.getElementById('flow-result').textContent = '窗口已恢复 10 KB';
};

// 拥塞控制
MiniSimulators.congestion = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">TCP 拥塞控制：慢启动 → 拥塞避免</p>
        <div class="mini-stage" style="padding:8px">
            <canvas id="cong-canvas" width="500" height="180" style="width:100%;background:rgba(0,0,0,0.3);border-radius:4px"></canvas>
        </div>
        <div class="mini-result" id="cong-result">cwnd: 拥塞窗口 / ssthresh: 慢启动阈值</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._congDraw()">▶ 演示</button>`);
};

MiniSimulators._congDraw = function() {
    const canvas = document.getElementById('cong-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 500, 180);
    
    // 坐标轴
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, 160); ctx.lineTo(490, 160); // X轴
    ctx.moveTo(20, 10); ctx.lineTo(20, 160); // Y轴
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px monospace';
    ctx.fillText('时间', 460, 175);
    ctx.fillText('cwnd', 5, 12);
    
    // 计算曲线点
    let cwnd = 1;
    let ssthresh = 16;
    const points = [];
    for (let t = 0; t < 50; t++) {
        if (t === 22) { // 模拟丢包
            ssthresh = cwnd / 2;
            cwnd = 1;
        } else if (cwnd < ssthresh) {
            cwnd *= 1.5; // 慢启动
        } else {
            cwnd += 0.5; // 拥塞避免
        }
        points.push({ x: 20 + t * 9, y: 160 - cwnd * 5 });
    }
    
    // 绘制
    let i = 0;
    const draw = () => {
        if (i >= points.length) {
            document.getElementById('cong-result').textContent = '✓ 慢启动指数增长 → 阈值后线性 → 丢包减半';
            return;
        }
        if (i > 0) {
            ctx.strokeStyle = i === 22 ? '#ef4444' : '#00e5ff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(points[i-1].x, points[i-1].y);
            ctx.lineTo(points[i].x, points[i].y);
            ctx.stroke();
        }
        if (i === 22) {
            ctx.fillStyle = '#ef4444';
            ctx.fillText('丢包!', points[22].x - 10, points[22].y - 8);
        }
        i++;
        requestAnimationFrame(draw);
    };
    draw();
};

// 滑动窗口
MiniSimulators.slidingWindow = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">TCP 滑动窗口：批量发送</p>
        <div class="mini-stage">
            <div id="sw-segs" style="display:flex;gap:3px;font-family:var(--mono);font-size:10px;flex-wrap:wrap"></div>
        </div>
        <div class="mini-result" id="sw-result">窗口内的段可并发发送，无需逐个等 ACK</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._swAnim()">▶ 演示</button>`);
    
    // 初始化段
    const segs = document.getElementById('sw-segs');
    for (let i = 1; i <= 12; i++) {
        const seg = document.createElement('div');
        seg.id = `sw-seg-${i}`;
        seg.style.cssText = 'padding:4px 6px;background:rgba(255,255,255,0.05);border:1px solid var(--text-muted);border-radius:3px;min-width:30px;text-align:center;transition:all 0.3s';
        seg.textContent = i;
        segs.appendChild(seg);
    }
};

MiniSimulators._swAnim = function() {
    let start = 1, windowSize = 4;
    const moveWindow = () => {
        if (start > 12) { document.getElementById('sw-result').textContent = '✓ 所有段确认完毕'; return; }
        // 高亮窗口内的段
        for (let i = 1; i <= 12; i++) {
            const seg = document.getElementById(`sw-seg-${i}`);
            if (!seg) continue;
            if (i < start) {
                seg.style.background = 'rgba(34,197,94,0.2)';
                seg.style.borderColor = 'var(--green)';
            } else if (i >= start && i < start + windowSize) {
                seg.style.background = 'rgba(0,229,255,0.2)';
                seg.style.borderColor = 'var(--blue)';
                seg.classList.add('blink');
                setTimeout(() => seg.classList.remove('blink'), 400);
            } else {
                seg.style.background = 'rgba(255,255,255,0.05)';
                seg.style.borderColor = 'var(--text-muted)';
            }
        }
        document.getElementById('sw-result').textContent = `窗口 [${start}, ${start+windowSize-1}] 并发发送中...`;
        setTimeout(() => {
            start += windowSize;
            moveWindow();
        }, 1200);
    };
    moveWindow();
};

// Keep-Alive
MiniSimulators.keepalive = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">Keep-Alive：复用 TCP 连接</p>
        <div class="mini-stage" style="min-height:140px">
            <div style="display:flex;gap:6px;font-size:11px">
                <div style="flex:1">
                    <div style="font-weight:bold;color:var(--red);text-align:center;margin-bottom:6px">无 Keep-Alive</div>
                    <div id="ka-no" style="background:rgba(0,0,0,0.3);border-radius:4px;padding:8px;font-family:var(--mono);font-size:10px;line-height:1.5;min-height:80px"></div>
                </div>
                <div style="flex:1">
                    <div style="font-weight:bold;color:var(--green);text-align:center;margin-bottom:6px">开启 Keep-Alive</div>
                    <div id="ka-yes" style="background:rgba(0,0,0,0.3);border-radius:4px;padding:8px;font-family:var(--mono);font-size:10px;line-height:1.5;min-height:80px"></div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="ka-result">同样 3 次请求，比较握手/挥手次数</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._kaAnim()">▶ 演示</button>`);
};

MiniSimulators._kaAnim = function() {
    document.getElementById('ka-no').innerHTML = '';
    document.getElementById('ka-yes').innerHTML = '';
    
    // 无 Keep-Alive：每次都建立连接
    const noKaSteps = [];
    for (let i = 1; i <= 3; i++) {
        noKaSteps.push({ t: `Req ${i}: TCP握手`, c: 'var(--blue)' });
        noKaSteps.push({ t: `Req ${i}: 数据`, c: 'var(--yellow)' });
        noKaSteps.push({ t: `Req ${i}: TCP挥手`, c: 'var(--red)' });
    }
    
    // 开启 Keep-Alive：只握手一次
    const kaSteps = [
        { t: '一次 TCP握手', c: 'var(--blue)' },
        { t: 'Req 1: 数据', c: 'var(--yellow)' },
        { t: 'Req 2: 数据', c: 'var(--yellow)' },
        { t: 'Req 3: 数据', c: 'var(--yellow)' },
        { t: 'Req 4: 数据', c: 'var(--yellow)' },
        { t: '空闲超时挥手', c: 'var(--red)' }
    ];
    
    noKaSteps.forEach((s, i) => {
        setTimeout(() => {
            const el = document.createElement('div');
            el.className = 'type-in';
            el.style.color = s.c;
            el.textContent = `${i+1}. ${s.t}`;
            document.getElementById('ka-no').appendChild(el);
        }, i * 500);
    });
    
    kaSteps.forEach((s, i) => {
        setTimeout(() => {
            const el = document.createElement('div');
            el.className = 'type-in';
            el.style.color = s.c;
            el.textContent = `${i+1}. ${s.t}`;
            document.getElementById('ka-yes').appendChild(el);
        }, i * 500);
    });
    
    setTimeout(() => {
        document.getElementById('ka-result').textContent = '✓ Keep-Alive 节省了 6 次握手/挥手开销！';
    }, Math.max(noKaSteps.length, kaSteps.length) * 500 + 500);
};

// TIME_WAIT
MiniSimulators.timeWait = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">TIME_WAIT：连接关闭后的等待状态</p>
        <div class="mini-stage">
            <div style="font-family:var(--mono);font-size:11px;line-height:1.8">
                <div>主动关闭方进入 <span style="color:var(--yellow)">TIME_WAIT</span></div>
                <div>等待 <span style="color:var(--blue)">2 × MSL</span> (默认 60s) 才完全释放</div>
            </div>
            <div style="margin-top:10px">
                <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text-dim)">
                    <span>剩余时间</span>
                    <span><span id="tw-time">60</span> 秒</span>
                </div>
                <div class="mini-progress" style="height:14px;margin-top:4px">
                    <div id="tw-bar" style="height:100%;width:100%;background:linear-gradient(90deg,var(--yellow),var(--red));transition:width 1s linear"></div>
                </div>
            </div>
            <div style="margin-top:10px;font-size:11px;line-height:1.6">
                <div style="color:var(--text-dim)">为什么需要等？</div>
                <div>• 等待网络中残留的旧报文消失</div>
                <div>• 保证最后一个 ACK 能送达</div>
            </div>
        </div>
        <div class="mini-result" id="tw-result">高并发短连接会累积大量 TIME_WAIT</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._twStart()">▶ 模拟等待</button>`);
};

MiniSimulators._twStart = function() {
    let t = 60;
    const intv = setInterval(() => {
        t -= 1;
        document.getElementById('tw-time').textContent = t;
        document.getElementById('tw-bar').style.width = `${t/60*100}%`;
        if (t <= 0) {
            clearInterval(intv);
            document.getElementById('tw-result').textContent = '✓ 连接已完全释放（演示加速30倍）';
        }
    }, 50);
};


// ==================== 安全 ====================

// 对称加密
MiniSimulators.symmetric = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">对称加密：加解密同一密钥</p>
        <div class="mini-stage">
            <div style="display:flex;align-items:center;gap:8px;font-size:11px">
                <div style="text-align:center;flex:1">
                    <div style="font-size:18px">📄</div>
                    <input id="sym-input" value="Hello World" style="width:100%;padding:4px;background:rgba(0,0,0,0.3);border:1px solid var(--border-color);color:var(--text);border-radius:3px;font-size:11px;text-align:center;font-family:var(--mono)">
                </div>
                <div style="text-align:center">
                    <div style="font-size:14px;color:var(--yellow)">🔑</div>
                    <div style="font-size:9px;color:var(--text-dim);font-family:var(--mono)" id="sym-key">SECRET</div>
                </div>
                <div id="sym-pipe" style="position:relative;width:60px;height:30px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                <div style="text-align:center;flex:1">
                    <div style="font-size:18px">🔒</div>
                    <div id="sym-cipher" style="padding:4px;background:rgba(0,0,0,0.3);border-radius:3px;font-size:11px;font-family:var(--mono);min-height:22px;color:var(--green);word-break:break-all">--</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="sym-result">点击「加密」用密钥变换数据</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._symEnc()">🔒 加密</button>
        <button class="btn-mini-action" onclick="MiniSimulators._symDec()">🔓 解密</button>`);
};

MiniSimulators._symEnc = function() {
    const text = document.getElementById('sym-input').value || 'Hello';
    miniBall(document.getElementById('sym-pipe'), { color: 'var(--blue)', label: 'enc', dur: '0.6s' });
    setTimeout(() => {
        // 简易"加密"：异或+base64
        const enc = btoa(text.split('').map(c => String.fromCharCode(c.charCodeAt(0) ^ 7)).join(''));
        document.getElementById('sym-cipher').textContent = enc;
        document.getElementById('sym-result').textContent = `明文 "${text}" → 密文 "${enc}"（AES-256-GCM）`;
    }, 600);
};

MiniSimulators._symDec = function() {
    const enc = document.getElementById('sym-cipher').textContent;
    if (enc === '--') return;
    miniBall(document.getElementById('sym-pipe'), { color: 'var(--green)', label: 'dec', dur: '0.6s' });
    setTimeout(() => {
        try {
            const dec = atob(enc).split('').map(c => String.fromCharCode(c.charCodeAt(0) ^ 7)).join('');
            document.getElementById('sym-result').textContent = `密文 "${enc}" → 明文 "${dec}"（同一密钥）`;
        } catch(e) {
            document.getElementById('sym-result').textContent = '解密失败';
        }
    }, 600);
};

// 非对称加密
MiniSimulators.asymmetric = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">非对称加密：公钥加密，私钥解密</p>
        <div class="mini-stage">
            <div style="display:flex;align-items:center;gap:8px;font-size:11px">
                <div style="text-align:center"><div style="font-size:18px">📱</div><div>Alice</div></div>
                <div id="asym-pipe" style="flex:1;position:relative;height:40px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                <div style="text-align:center"><div style="font-size:18px">🖥️</div><div>Bob</div></div>
            </div>
            <div style="margin-top:10px;display:flex;gap:6px;font-size:10px;font-family:var(--mono)">
                <div id="asym-pub" style="flex:1;padding:6px;background:rgba(0,229,255,0.1);border-radius:3px;text-align:center;border:1px solid var(--blue)">🔓 Bob公钥<br>(公开)</div>
                <div id="asym-prv" style="flex:1;padding:6px;background:rgba(239,68,68,0.1);border-radius:3px;text-align:center;border:1px solid var(--red)">🔐 Bob私钥<br>(保密)</div>
            </div>
            <div id="asym-data" style="margin-top:6px;padding:6px;background:rgba(0,0,0,0.3);border-radius:3px;font-family:var(--mono);font-size:10px;min-height:30px;text-align:center"></div>
        </div>
        <div class="mini-result" id="asym-result">Alice 用 Bob 的公钥加密，Bob 用自己的私钥解密</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._asymSend()">▶ Alice 发送加密消息</button>`);
};

MiniSimulators._asymSend = function() {
    document.getElementById('asym-result').textContent = '① Alice 用 Bob 的公钥加密 "Hi Bob!"';
    document.getElementById('asym-pub')?.classList.add('blink');
    miniBall(document.getElementById('asym-pipe'), { color: 'var(--blue)', label: '🔒', dur: '1s' });
    setTimeout(() => {
        document.getElementById('asym-pub')?.classList.remove('blink');
        document.getElementById('asym-data').innerHTML = '<span style="color:var(--green)">A8F3B...C2D1</span>（密文）';
        document.getElementById('asym-result').textContent = '② Bob 用自己的私钥解密';
    }, 1000);
    setTimeout(() => {
        document.getElementById('asym-prv')?.classList.add('blink');
        miniBall(document.getElementById('asym-pipe'), { color: 'var(--green)', label: '🔓', dur: '1s' });
    }, 2000);
    setTimeout(() => {
        document.getElementById('asym-prv')?.classList.remove('blink');
        document.getElementById('asym-data').innerHTML = '<span style="color:var(--blue)">"Hi Bob!"</span>（明文）';
        document.getElementById('asym-result').textContent = '✓ Bob 成功解密。即使中间人截获密文也无法解密';
    }, 3000);
};

// 哈希
MiniSimulators.hash = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">哈希算法：单向压缩函数</p>
        <div class="mini-stage">
            <input id="hash-input" value="Hello" style="width:100%;padding:6px;background:rgba(0,0,0,0.3);border:1px solid var(--border-color);color:var(--text);border-radius:3px;font-size:11px;font-family:var(--mono);margin-bottom:10px" placeholder="输入任意文本">
            <div id="hash-pipe" style="position:relative;height:30px;background:rgba(0,0,0,0.3);border-radius:3px;margin-bottom:8px"></div>
            <div style="font-family:var(--mono);font-size:10px;line-height:1.6">
                <div>MD5    (128位): <span id="hash-md5" style="color:var(--blue);word-break:break-all">--</span></div>
                <div>SHA-1  (160位): <span id="hash-sha1" style="color:var(--purple);word-break:break-all">--</span></div>
                <div>SHA-256(256位): <span id="hash-sha256" style="color:var(--green);word-break:break-all">--</span></div>
            </div>
        </div>
        <div class="mini-result" id="hash-result">哈希特性：固定长度、单向、雪崩效应</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._hashCompute()">▶ 计算哈希</button>`);
    
    document.getElementById('hash-input').oninput = MiniSimulators._hashCompute;
};

MiniSimulators._hashCompute = function() {
    const text = document.getElementById('hash-input').value;
    miniBall(document.getElementById('hash-pipe'), { color: 'var(--yellow)', label: '#', dur: '0.5s' });
    setTimeout(() => {
        // 简易演示哈希（不是真实算法）
        const fake = (input, len) => {
            let h = 0;
            for (let i = 0; i < input.length; i++) h = ((h << 5) - h + input.charCodeAt(i)) | 0;
            const hex = Math.abs(h).toString(16);
            return Array.from({length: len/4}, (_, i) => 
                ((h * (i+1) + input.length * 7) >>> 0).toString(16).padStart(4, '0')
            ).join('').substring(0, len/4);
        };
        document.getElementById('hash-md5').textContent = fake(text, 32);
        document.getElementById('hash-sha1').textContent = fake(text + 'sha1', 40);
        document.getElementById('hash-sha256').textContent = fake(text + 'sha256', 64);
        document.getElementById('hash-result').textContent = `输入"${text}"→ 输出固定长度。改一个字符 → 完全不同（雪崩效应）`;
    }, 500);
};

// HMAC
MiniSimulators.hmac = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">HMAC：带密钥的哈希消息认证码</p>
        <div class="mini-stage">
            <div style="font-family:var(--mono);font-size:11px;line-height:2">
                <div>消息: <input id="hmac-msg" value="Hello" style="background:rgba(0,0,0,0.3);border:1px solid var(--border-color);color:var(--text);padding:2px 6px;border-radius:3px;font-family:var(--mono)"></div>
                <div>密钥: <input id="hmac-key" value="secret" style="background:rgba(0,0,0,0.3);border:1px solid var(--border-color);color:var(--text);padding:2px 6px;border-radius:3px;font-family:var(--mono)"></div>
                <div>计算: HMAC-SHA256(消息, 密钥)</div>
                <div id="hmac-out" style="background:rgba(0,0,0,0.3);padding:6px;border-radius:3px;color:var(--green);word-break:break-all;min-height:20px">点击计算</div>
            </div>
        </div>
        <div class="mini-result" id="hmac-result">HMAC 用于消息完整性验证（防篡改、防伪造）</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._hmacCompute()">▶ 计算 HMAC</button>`);
};

MiniSimulators._hmacCompute = function() {
    const msg = document.getElementById('hmac-msg').value;
    const key = document.getElementById('hmac-key').value;
    // 简易演示
    let h = 0;
    const combined = key + msg + key;
    for (let i = 0; i < combined.length; i++) h = ((h << 5) - h + combined.charCodeAt(i)) | 0;
    const hex = Array.from({length: 16}, (_, i) => 
        ((h * (i+1) + msg.length * 7) >>> 0).toString(16).padStart(4, '0')
    ).join('').substring(0, 64);
    document.getElementById('hmac-out').textContent = hex;
    document.getElementById('hmac-result').textContent = `✓ HMAC = ${hex.substring(0,16)}... 接收方用相同密钥验证`;
};

// 数字证书
MiniSimulators.cert = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">证书链验证：从域名证书追溯到根 CA</p>
        <div class="mini-stage">
            <div style="display:flex;align-items:center;justify-content:space-around;font-size:11px">
                <div id="cert-1" style="text-align:center;padding:8px;background:rgba(0,229,255,0.1);border:1px solid var(--blue);border-radius:6px;flex:1;margin:0 4px;opacity:0.4">
                    <div style="font-size:18px">📜</div>
                    <div>example.com</div>
                    <div style="font-size:9px;color:var(--text-dim)">域名证书</div>
                </div>
                <div style="font-size:14px;color:var(--yellow)">↑</div>
                <div id="cert-2" style="text-align:center;padding:8px;background:rgba(168,85,247,0.1);border:1px solid var(--purple);border-radius:6px;flex:1;margin:0 4px;opacity:0.4">
                    <div style="font-size:18px">📜</div>
                    <div>Let's Encrypt</div>
                    <div style="font-size:9px;color:var(--text-dim)">中间 CA</div>
                </div>
                <div style="font-size:14px;color:var(--yellow)">↑</div>
                <div id="cert-3" style="text-align:center;padding:8px;background:rgba(34,197,94,0.1);border:1px solid var(--green);border-radius:6px;flex:1;margin:0 4px;opacity:0.4">
                    <div style="font-size:18px">📜</div>
                    <div>ISRG Root</div>
                    <div style="font-size:9px;color:var(--text-dim)">根 CA（内置）</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="cert-result">点击「验证」追溯证书链</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._certVerify()">▶ 验证证书链</button>`);
};

MiniSimulators._certVerify = function() {
    [1,2,3].forEach((i) => {
        setTimeout(() => {
            const el = document.getElementById(`cert-${i}`);
            if (el) {
                el.style.opacity = '1';
                el.classList.add('blink');
                setTimeout(() => el.classList.remove('blink'), 400);
            }
            const msgs = [
                '① 检查 example.com 证书的签发者',
                '② 验证 Let\'s Encrypt 证书的签发者',
                '③ 追溯到操作系统/浏览器内置的根 CA ✓'
            ];
            document.getElementById('cert-result').textContent = msgs[i-1];
        }, i * 800);
    });
    setTimeout(() => {
        document.getElementById('cert-result').textContent = '✓ 证书链验证完成，服务器身份可信';
    }, 3000);
};

// 前向保密
MiniSimulators.pfs = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">前向保密 (PFS)：每次会话使用临时密钥</p>
        <div class="mini-stage">
            <div style="display:flex;flex-direction:column;gap:6px;font-size:11px">
                <div id="pfs-s1" style="display:flex;align-items:center;gap:8px;padding:6px 10px;background:rgba(0,0,0,0.3);border-radius:3px;border-left:2px solid var(--blue)">
                    <span>🔑 会话 1: 临时密钥 K1</span>
                    <div id="pfs-s1-pipe" style="flex:1;position:relative;height:18px;background:rgba(255,255,255,0.05);border-radius:2px"></div>
                </div>
                <div id="pfs-s2" style="display:flex;align-items:center;gap:8px;padding:6px 10px;background:rgba(0,0,0,0.3);border-radius:3px;border-left:2px solid var(--purple)">
                    <span>🔑 会话 2: 临时密钥 K2</span>
                    <div id="pfs-s2-pipe" style="flex:1;position:relative;height:18px;background:rgba(255,255,255,0.05);border-radius:2px"></div>
                </div>
                <div id="pfs-s3" style="display:flex;align-items:center;gap:8px;padding:6px 10px;background:rgba(0,0,0,0.3);border-radius:3px;border-left:2px solid var(--green)">
                    <span>🔑 会话 3: 临时密钥 K3</span>
                    <div id="pfs-s3-pipe" style="flex:1;position:relative;height:18px;background:rgba(255,255,255,0.05);border-radius:2px"></div>
                </div>
                <div style="margin-top:6px;padding:6px;background:rgba(239,68,68,0.05);border-left:2px solid var(--red);border-radius:3px;font-size:10px">
                    ⚠️ 即使长期私钥泄露，K1/K2/K3 已销毁 → 历史通信仍安全
                </div>
            </div>
        </div>
        <div class="mini-result" id="pfs-result">TLS 1.3 强制使用 PFS（仅 ECDHE）</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._pfsAnim()">▶ 演示</button>`);
};

MiniSimulators._pfsAnim = function() {
    [1,2,3].forEach(i => {
        setTimeout(() => {
            for (let j = 0; j < 3; j++) {
                setTimeout(() => {
                    miniBall(document.getElementById(`pfs-s${i}-pipe`), {
                        color: ['var(--blue)','var(--purple)','var(--green)'][i-1],
                        label: 'm', dur: '0.8s'
                    });
                }, j * 250);
            }
            document.getElementById('pfs-result').textContent = `会话 ${i}：用临时密钥 K${i} 加密通信，结束后 K${i} 销毁`;
        }, (i-1) * 1500);
    });
    setTimeout(() => {
        document.getElementById('pfs-result').textContent = '✓ 三次会话独立密钥，即使将来泄露主私钥也安全';
    }, 5000);
};

// CSRF
MiniSimulators.csrf = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">CSRF：跨站请求伪造</p>
        <div class="mini-stage" style="min-height:140px">
            <div style="display:flex;flex-direction:column;gap:6px;font-size:11px">
                <div id="csrf-1" style="padding:6px 10px;background:rgba(0,0,0,0.3);border-left:3px solid var(--green);border-radius:3px;opacity:0.4">
                    <strong>① 用户登录银行 bank.com</strong> → 获得 cookie
                </div>
                <div id="csrf-2" style="padding:6px 10px;background:rgba(0,0,0,0.3);border-left:3px solid var(--yellow);border-radius:3px;opacity:0.4">
                    <strong>② 用户访问恶意网站 evil.com</strong>
                </div>
                <div id="csrf-3" style="padding:6px 10px;background:rgba(0,0,0,0.3);border-left:3px solid var(--red);border-radius:3px;opacity:0.4">
                    <strong>③ evil.com 包含 &lt;img src="bank.com/transfer?to=hacker"&gt;</strong>
                </div>
                <div id="csrf-4" style="padding:6px 10px;background:rgba(0,0,0,0.3);border-left:3px solid var(--red);border-radius:3px;opacity:0.4">
                    <strong>④ 浏览器自动带上 bank.com 的 cookie 发起请求</strong>
                </div>
                <div id="csrf-5" style="padding:6px 10px;background:rgba(34,197,94,0.05);border-left:3px solid var(--green);border-radius:3px;opacity:0.4">
                    <strong>防御：</strong>SameSite Cookie / CSRF Token / Referer 检查
                </div>
            </div>
        </div>
        <div class="mini-result" id="csrf-result">点击「演示」看完整攻击流程</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._csrfAnim()">▶ 演示攻击</button>`);
};

MiniSimulators._csrfAnim = function() {
    [1,2,3,4,5].forEach((i) => {
        setTimeout(() => {
            const el = document.getElementById(`csrf-${i}`);
            if (el) {
                el.style.opacity = '1';
                el.classList.add('blink');
                setTimeout(() => el.classList.remove('blink'), 400);
            }
            const msgs = [
                '① 用户登录，浏览器保存 bank.com 的 cookie',
                '② 用户被诱骗访问 evil.com',
                '③ evil.com 偷偷向 bank.com 发起请求',
                '④ 浏览器自动带 cookie，bank.com 以为是用户操作！',
                '⑤ 防御：禁止跨站自动带 cookie / 验证 token'
            ];
            document.getElementById('csrf-result').textContent = msgs[i-1];
        }, i * 900);
    });
};

// XSS
MiniSimulators.xss = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">XSS：跨站脚本攻击</p>
        <div class="mini-stage">
            <div style="font-size:11px;margin-bottom:8px">用户提交评论：</div>
            <input id="xss-input" value='<script>alert("XSS")</script>' style="width:100%;padding:6px;background:rgba(0,0,0,0.3);border:1px solid var(--red);color:var(--red);border-radius:3px;font-family:var(--mono);font-size:11px">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px;font-size:11px">
                <div>
                    <div style="color:var(--red);margin-bottom:4px">❌ 不防御</div>
                    <div id="xss-bad" style="padding:8px;background:rgba(239,68,68,0.05);border-radius:3px;min-height:40px;font-family:var(--mono);font-size:10px"></div>
                </div>
                <div>
                    <div style="color:var(--green);margin-bottom:4px">✓ 转义后</div>
                    <div id="xss-good" style="padding:8px;background:rgba(34,197,94,0.05);border-radius:3px;min-height:40px;font-family:var(--mono);font-size:10px"></div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="xss-result">点击查看渲染结果</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._xssRender()">▶ 渲染评论</button>`);
};

MiniSimulators._xssRender = function() {
    const input = document.getElementById('xss-input').value;
    const bad = document.getElementById('xss-bad');
    const good = document.getElementById('xss-good');
    
    // 不安全：直接渲染（用文本展示，不真的执行）
    bad.innerHTML = `<span style="color:var(--red)">${input.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>`;
    bad.innerHTML += `<br><span style="color:var(--red);font-weight:bold">⚠️ 浏览器执行: alert("XSS")</span>`;
    
    // 安全：转义
    const escaped = input.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    good.innerHTML = escaped;
    good.innerHTML += '<br><span style="color:var(--green)">✓ 作为纯文本显示，不执行</span>';
    
    document.getElementById('xss-result').textContent = '✓ 输出前必须转义 HTML 特殊字符';
};

// SQL 注入
MiniSimulators.sqlInjection = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">SQL 注入：构造恶意输入</p>
        <div class="mini-stage">
            <div style="font-size:11px;margin-bottom:6px">用户名输入：</div>
            <input id="sql-input" value="admin' OR '1'='1" style="width:100%;padding:6px;background:rgba(0,0,0,0.3);border:1px solid var(--red);color:var(--text);border-radius:3px;font-family:var(--mono);font-size:11px">
            <div style="margin-top:10px;font-family:var(--mono);font-size:10px;line-height:1.6">
                <div style="color:var(--red);margin-bottom:4px">❌ 拼接 SQL（危险）：</div>
                <div id="sql-bad" style="padding:6px;background:rgba(239,68,68,0.1);border-radius:3px;color:var(--red);word-break:break-all"></div>
                <div style="color:var(--green);margin-top:6px;margin-bottom:4px">✓ 参数化查询（安全）：</div>
                <div id="sql-good" style="padding:6px;background:rgba(34,197,94,0.1);border-radius:3px;color:var(--green);word-break:break-all"></div>
            </div>
        </div>
        <div class="mini-result" id="sql-result">绝不拼接 SQL，使用参数化查询/预处理语句</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._sqlAnim()">▶ 对比</button>`);
};

MiniSimulators._sqlAnim = function() {
    const input = document.getElementById('sql-input').value;
    document.getElementById('sql-bad').textContent = `SELECT * FROM users WHERE name='${input}'`;
    document.getElementById('sql-good').textContent = `SELECT * FROM users WHERE name=? -- 参数: "${input}"`;
    document.getElementById('sql-result').textContent = `❌ 拼接版本会被绕过登录！✓ 参数化版本输入仅作为字符串`;
};

// ==================== 系统概念 ====================

// 进程
MiniSimulators.process = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">进程：独立内存空间</p>
        <div class="mini-stage">
            <div style="display:flex;gap:8px;justify-content:center">
                ${[1,2,3].map(i => `
                    <div id="proc-${i}" style="border:1px solid var(--blue);border-radius:6px;padding:10px;text-align:center;flex:1">
                        <div style="font-size:18px">📦</div>
                        <div style="font-size:11px">进程 ${i}</div>
                        <div style="font-size:9px;color:var(--text-dim);font-family:var(--mono)">PID: ${1000+i}</div>
                        <div style="margin-top:6px;height:20px;background:rgba(0,0,0,0.3);border-radius:2px;display:flex;align-items:center;justify-content:center;font-size:9px;color:var(--green)">独立内存</div>
                    </div>
                `).join('')}
            </div>
        </div>
        <div class="mini-result" id="proc-result">点击「崩溃测试」查看隔离性</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._procCrash()">💥 进程2崩溃</button>
        <button class="btn-mini-action" onclick="MiniSimulators._procReset()">↺ 恢复</button>`);
};

MiniSimulators._procCrash = function() {
    const p = document.getElementById('proc-2');
    if (p) {
        p.style.borderColor = 'var(--red)';
        p.style.opacity = '0.3';
        p.innerHTML = `<div style="font-size:18px">💥</div><div style="font-size:11px;color:var(--red)">CRASHED</div>`;
    }
    document.getElementById('proc-result').textContent = '✓ 进程2崩溃，但进程1和3不受影响（内存隔离）';
};

MiniSimulators._procReset = function() {
    [1,2,3].forEach(i => {
        const p = document.getElementById(`proc-${i}`);
        if (p) {
            p.style.borderColor = 'var(--blue)';
            p.style.opacity = '1';
            p.innerHTML = `
                <div style="font-size:18px">📦</div>
                <div style="font-size:11px">进程 ${i}</div>
                <div style="font-size:9px;color:var(--text-dim);font-family:var(--mono)">PID: ${1000+i}</div>
                <div style="margin-top:6px;height:20px;background:rgba(0,0,0,0.3);border-radius:2px;display:flex;align-items:center;justify-content:center;font-size:9px;color:var(--green)">独立内存</div>
            `;
        }
    });
    document.getElementById('proc-result').textContent = '已恢复';
};

// 线程
MiniSimulators.thread = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">线程：进程内的执行单元（共享内存）</p>
        <div class="mini-stage">
            <div style="border:2px solid var(--purple);border-radius:8px;padding:14px;background:rgba(168,85,247,0.05)">
                <div style="text-align:center;margin-bottom:8px;color:var(--purple);font-size:11px">同一进程（共享内存空间）</div>
                <div style="display:flex;flex-wrap:wrap;gap:5px;justify-content:center">
                    ${[1,2,3,4,5,6].map(i => `
                        <div id="th-${i}" style="border:1px solid var(--purple);border-radius:3px;padding:5px 10px;font-size:10px;background:rgba(0,0,0,0.3);transition:all 0.3s">
                            🧵 T${i}
                        </div>
                    `).join('')}
                </div>
                <div style="margin-top:10px;padding:6px;background:rgba(234,179,8,0.1);border-radius:3px;text-align:center;font-size:10px">
                    <span id="shared-mem" style="color:var(--yellow)">共享变量 counter = 0</span>
                </div>
            </div>
        </div>
        <div class="mini-result" id="th-result">点击「并发增加」演示竞争条件</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._thRace()">▶ 并发 +1</button>
        <button class="btn-mini-action" onclick="MiniSimulators._thReset()">↺ 重置</button>`);
};

MiniSimulators._thRace = function() {
    let count = 0;
    const expected = 6;
    [1,2,3,4,5,6].forEach((i) => {
        setTimeout(() => {
            const th = document.getElementById(`th-${i}`);
            if (th) {
                th.classList.add('blink');
                setTimeout(() => th.classList.remove('blink'), 300);
            }
            // 模拟竞争：50% 概率丢失更新
            if (Math.random() > 0.4) count++;
            document.getElementById('shared-mem').textContent = `共享变量 counter = ${count}`;
        }, i * 300);
    });
    setTimeout(() => {
        document.getElementById('th-result').textContent = `预期+${expected}, 实际+${count}（${count < expected ? '⚠️ 竞争丢失！需要锁' : '✓ 偶然正确'}）`;
    }, 6 * 300 + 200);
};

MiniSimulators._thReset = function() {
    document.getElementById('shared-mem').textContent = '共享变量 counter = 0';
    document.getElementById('th-result').textContent = '已重置';
};

// Socket
MiniSimulators.socket = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">Socket 系统调用流程</p>
        <div class="mini-stage">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:11px">
                <div>
                    <div style="color:var(--blue);font-weight:bold;margin-bottom:4px">服务端</div>
                    <div id="sock-srv" style="font-family:var(--mono);font-size:10px;line-height:1.8;background:rgba(0,0,0,0.3);padding:8px;border-radius:4px;min-height:160px"></div>
                </div>
                <div>
                    <div style="color:var(--green);font-weight:bold;margin-bottom:4px">客户端</div>
                    <div id="sock-cli" style="font-family:var(--mono);font-size:10px;line-height:1.8;background:rgba(0,0,0,0.3);padding:8px;border-radius:4px;min-height:160px"></div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="sock-result">点击「演示」看 socket 调用顺序</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._sockAnim()">▶ 演示</button>`);
};

MiniSimulators._sockAnim = function() {
    document.getElementById('sock-srv').innerHTML = '';
    document.getElementById('sock-cli').innerHTML = '';
    const srv = ['socket()', 'bind(:80)', 'listen()', 'accept()', 'recv()', 'send()', 'close()'];
    const cli = ['', '', '', 'socket()', 'connect()', 'send()', 'recv()'];
    
    srv.forEach((s, i) => {
        setTimeout(() => {
            if (s) {
                const el = document.createElement('div');
                el.className = 'type-in';
                el.style.color = 'var(--blue)';
                el.textContent = `→ ${s}`;
                document.getElementById('sock-srv').appendChild(el);
            }
            if (cli[i]) {
                const el = document.createElement('div');
                el.className = 'type-in';
                el.style.color = 'var(--green)';
                el.textContent = `→ ${cli[i]}`;
                document.getElementById('sock-cli').appendChild(el);
            }
        }, i * 700);
    });
    
    setTimeout(() => {
        document.getElementById('sock-result').textContent = '✓ Socket = 文件描述符 + 内核中的连接状态';
    }, srv.length * 700);
};

// 文件描述符
MiniSimulators.fd = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">文件描述符：进程的资源索引</p>
        <div class="mini-stage">
            <div style="font-family:var(--mono);font-size:10px">
                <div id="fd-table" style="background:rgba(0,0,0,0.3);padding:8px;border-radius:4px;line-height:1.6;min-height:160px"></div>
            </div>
            <div style="margin-top:8px;font-size:10px;color:var(--text-dim)">
                ulimit -n 默认 1024，高并发服务需调高至 65535+
            </div>
        </div>
        <div class="mini-result" id="fd-result">点击「打开」分配 fd</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._fdOpen('file')">📄 open file</button>
        <button class="btn-mini-action" onclick="MiniSimulators._fdOpen('socket')">🔌 socket</button>
        <button class="btn-mini-action" onclick="MiniSimulators._fdReset()">↺ 重置</button>`);
    MiniSimulators._fdReset();
};

MiniSimulators._fdNext = 3;
MiniSimulators._fdReset = function() {
    MiniSimulators._fdNext = 3;
    document.getElementById('fd-table').innerHTML = `
        <div style="color:var(--text-dim)">fd 0 → stdin</div>
        <div style="color:var(--text-dim)">fd 1 → stdout</div>
        <div style="color:var(--text-dim)">fd 2 → stderr</div>
    `;
    document.getElementById('fd-result').textContent = '默认分配 0/1/2 三个 fd';
};

MiniSimulators._fdOpen = function(type) {
    const colors = { file: 'var(--blue)', socket: 'var(--green)' };
    const labels = { file: '/var/log/app.log', socket: 'TCP socket :8080' };
    const el = document.createElement('div');
    el.className = 'type-in';
    el.style.color = colors[type];
    el.textContent = `fd ${MiniSimulators._fdNext} → ${labels[type]}`;
    document.getElementById('fd-table').appendChild(el);
    document.getElementById('fd-result').textContent = `✓ 分配 fd=${MiniSimulators._fdNext} 给 ${type}`;
    MiniSimulators._fdNext++;
};

// 上下文切换
MiniSimulators.context = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">上下文切换：CPU 切换执行任务</p>
        <div class="mini-stage">
            <div style="text-align:center;margin-bottom:10px">
                <div style="display:inline-block;padding:10px 20px;background:rgba(0,229,255,0.1);border:2px solid var(--blue);border-radius:8px">
                    <div style="font-size:24px">⚙️</div>
                    <div style="font-size:11px">CPU</div>
                    <div id="ctx-running" style="margin-top:4px;font-family:var(--mono);font-size:11px;color:var(--green)">空闲</div>
                </div>
            </div>
            <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap">
                ${['T1','T2','T3','T4'].map((t, i) => `
                    <div id="ctx-t${i}" style="padding:6px 12px;background:rgba(0,0,0,0.3);border:1px solid var(--purple);border-radius:4px;font-size:11px;font-family:var(--mono)">${t}</div>
                `).join('')}
            </div>
            <div style="margin-top:8px;text-align:center;font-size:10px;color:var(--text-dim)">
                切换次数: <span id="ctx-count" style="color:var(--yellow)">0</span> | 
                总开销: <span id="ctx-cost" style="color:var(--red)">0 μs</span>
            </div>
        </div>
        <div class="mini-result" id="ctx-result">点击「调度」看时间片轮转</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._ctxRun()">▶ 时间片轮转</button>`);
};

MiniSimulators._ctxRun = function() {
    let count = 0;
    let cost = 0;
    for (let i = 0; i < 12; i++) {
        setTimeout(() => {
            const idx = i % 4;
            // 上一个变灰
            if (i > 0) {
                const prev = document.getElementById(`ctx-t${(i-1) % 4}`);
                if (prev) prev.style.background = 'rgba(0,0,0,0.3)';
            }
            // 当前任务高亮
            const cur = document.getElementById(`ctx-t${idx}`);
            if (cur) {
                cur.style.background = 'rgba(34,197,94,0.2)';
                cur.classList.add('blink');
                setTimeout(() => cur.classList.remove('blink'), 300);
            }
            document.getElementById('ctx-running').textContent = `运行 T${idx+1}`;
            count++;
            cost += 3; // 每次切换 ~3μs
            document.getElementById('ctx-count').textContent = count;
            document.getElementById('ctx-cost').textContent = `${cost} μs`;
        }, i * 600);
    }
    setTimeout(() => {
        document.getElementById('ctx-result').textContent = `✓ 12 次切换共 36 μs，频繁切换会显著消耗 CPU`;
    }, 12 * 600 + 200);
};

// 阻塞/非阻塞 I/O
MiniSimulators.blockingIO = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">阻塞 vs 非阻塞 I/O</p>
        <div class="mini-stage">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                <div style="padding:10px;background:rgba(239,68,68,0.05);border:1px solid var(--red);border-radius:6px">
                    <div style="text-align:center;color:var(--red);font-weight:bold;margin-bottom:6px">阻塞 I/O</div>
                    <div id="bio-blocking" style="font-family:var(--mono);font-size:10px;line-height:1.6;min-height:90px"></div>
                </div>
                <div style="padding:10px;background:rgba(34,197,94,0.05);border:1px solid var(--green);border-radius:6px">
                    <div style="text-align:center;color:var(--green);font-weight:bold;margin-bottom:6px">非阻塞 I/O</div>
                    <div id="bio-nonblocking" style="font-family:var(--mono);font-size:10px;line-height:1.6;min-height:90px"></div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="bio-result">同样读取数据，比较阻塞行为</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._bioAnim()">▶ 对比</button>`);
};

MiniSimulators._bioAnim = function() {
    document.getElementById('bio-blocking').innerHTML = '';
    document.getElementById('bio-nonblocking').innerHTML = '';
    
    const blocking = [
        { t: 'read() ⏳ ...', c: 'var(--yellow)' },
        { t: '   等待数据', c: 'var(--text-dim)' },
        { t: '   等待数据', c: 'var(--text-dim)' },
        { t: '   等待数据', c: 'var(--text-dim)' },
        { t: '✓ 数据到达', c: 'var(--green)' },
        { t: '处理...', c: 'var(--blue)' }
    ];
    
    const nonblocking = [
        { t: 'read() → EAGAIN', c: 'var(--yellow)' },
        { t: '处理其他任务', c: 'var(--green)' },
        { t: 'read() → EAGAIN', c: 'var(--yellow)' },
        { t: 'epoll_wait() 通知', c: 'var(--blue)' },
        { t: '✓ 数据到达', c: 'var(--green)' },
        { t: '处理...', c: 'var(--blue)' }
    ];
    
    blocking.forEach((s, i) => {
        setTimeout(() => {
            const el = document.createElement('div');
            el.className = 'type-in';
            el.style.color = s.c;
            el.textContent = s.t;
            document.getElementById('bio-blocking').appendChild(el);
        }, i * 600);
    });
    
    nonblocking.forEach((s, i) => {
        setTimeout(() => {
            const el = document.createElement('div');
            el.className = 'type-in';
            el.style.color = s.c;
            el.textContent = s.t;
            document.getElementById('bio-nonblocking').appendChild(el);
        }, i * 600);
    });
    
    setTimeout(() => {
        document.getElementById('bio-result').textContent = '✓ 非阻塞 I/O 让线程不闲置，可处理更多任务';
    }, 6 * 600 + 200);
};

// epoll
MiniSimulators.epoll = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">epoll：Linux 高性能事件通知</p>
        <div class="mini-stage">
            <div style="display:flex;align-items:center;gap:8px;font-size:11px;margin-bottom:8px">
                <div style="text-align:center"><div style="font-size:18px">🐧</div><div>epoll</div></div>
                <div style="flex:1;display:grid;grid-template-columns:repeat(8,1fr);gap:3px" id="epoll-fds"></div>
                <div id="epoll-event" style="text-align:center;padding:6px 10px;background:rgba(234,179,8,0.1);border:1px solid var(--yellow);border-radius:4px;font-size:10px">
                    ready: <span id="epoll-ready">0</span>
                </div>
            </div>
        </div>
        <div class="mini-result" id="epoll-result">监听 32 个 fd，仅返回有事件的（O(1)）</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._epollEvents()">▶ 触发事件</button>`);
    
    // 初始化 fds
    const fds = document.getElementById('epoll-fds');
    for (let i = 0; i < 32; i++) {
        const cell = document.createElement('div');
        cell.id = `ep-fd-${i}`;
        cell.style.cssText = 'aspect-ratio:1;background:rgba(255,255,255,0.05);border-radius:2px;display:flex;align-items:center;justify-content:center;font-size:8px;color:var(--text-dim);font-family:var(--mono)';
        cell.textContent = i;
        fds.appendChild(cell);
    }
};

MiniSimulators._epollEvents = function() {
    let ready = 0;
    // 随机激活 5 个 fd
    const targets = [];
    while (targets.length < 5) {
        const idx = Math.floor(Math.random() * 32);
        if (!targets.includes(idx)) targets.push(idx);
    }
    
    targets.forEach((idx, i) => {
        setTimeout(() => {
            const cell = document.getElementById(`ep-fd-${idx}`);
            if (cell) {
                cell.style.background = 'var(--green)';
                cell.style.color = '#000';
                cell.classList.add('blink');
                setTimeout(() => cell.classList.remove('blink'), 400);
            }
            ready++;
            document.getElementById('epoll-ready').textContent = ready;
        }, i * 400);
    });
    
    setTimeout(() => {
        document.getElementById('epoll-result').textContent = `✓ epoll_wait() 直接返回 5 个就绪 fd（select/poll 需扫描全部）`;
    }, targets.length * 400 + 200);
};

// 零拷贝
MiniSimulators.zeroCopy = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">零拷贝：避免内核态-用户态数据拷贝</p>
        <div class="mini-stage">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:10px">
                <div style="padding:8px;background:rgba(239,68,68,0.05);border:1px solid var(--red);border-radius:4px">
                    <div style="color:var(--red);font-weight:bold;text-align:center;margin-bottom:6px">传统读写（4次拷贝）</div>
                    <div id="zc-trad" style="font-family:var(--mono);line-height:1.8;min-height:120px"></div>
                </div>
                <div style="padding:8px;background:rgba(34,197,94,0.05);border:1px solid var(--green);border-radius:4px">
                    <div style="color:var(--green);font-weight:bold;text-align:center;margin-bottom:6px">sendfile（零拷贝）</div>
                    <div id="zc-zero" style="font-family:var(--mono);line-height:1.8;min-height:120px"></div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="zc-result">点击「演示」对比拷贝次数</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._zcAnim()">▶ 演示</button>`);
};

MiniSimulators._zcAnim = function() {
    document.getElementById('zc-trad').innerHTML = '';
    document.getElementById('zc-zero').innerHTML = '';
    
    const trad = [
        '① 磁盘 → 内核缓冲', '② 内核 → 用户空间',
        '③ 用户 → 内核 socket', '④ 内核 → 网卡', '总计 4 次拷贝'
    ];
    const zero = [
        '① 磁盘 → 内核缓冲', '② 内核 → 网卡', '总计 2 次拷贝',
        '', '✓ 节省 50% CPU'
    ];
    
    trad.forEach((s, i) => {
        setTimeout(() => {
            const el = document.createElement('div');
            el.className = 'type-in';
            el.style.color = i === 4 ? 'var(--red)' : 'var(--text)';
            el.textContent = s;
            document.getElementById('zc-trad').appendChild(el);
        }, i * 500);
    });
    
    zero.forEach((s, i) => {
        setTimeout(() => {
            if (!s) return;
            const el = document.createElement('div');
            el.className = 'type-in';
            el.style.color = (i === 2 || i === 4) ? 'var(--green)' : 'var(--text)';
            el.textContent = s;
            document.getElementById('zc-zero').appendChild(el);
        }, i * 500);
    });
    
    setTimeout(() => {
        document.getElementById('zc-result').textContent = '✓ 应用：Kafka、Nginx 静态文件服务（sendfile/splice）';
    }, 5 * 500 + 200);
};

// 内存映射 mmap
MiniSimulators.mmap = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">mmap：将文件映射到进程地址空间</p>
        <div class="mini-stage">
            <div style="display:flex;align-items:center;gap:8px;font-size:11px">
                <div style="text-align:center;flex:1;padding:10px;background:rgba(0,229,255,0.1);border:1px solid var(--blue);border-radius:6px">
                    <div style="font-size:18px">📁</div>
                    <div>磁盘文件</div>
                    <div style="font-size:9px;color:var(--text-dim)">data.bin</div>
                </div>
                <div id="mmap-pipe" style="position:relative;width:50px;height:30px;background:rgba(168,85,247,0.05);border-radius:3px"></div>
                <div style="text-align:center;flex:1;padding:10px;background:rgba(34,197,94,0.1);border:1px solid var(--green);border-radius:6px">
                    <div style="font-size:18px">🧠</div>
                    <div>进程内存</div>
                    <div style="font-size:9px;color:var(--text-dim)">虚拟地址 0x...</div>
                </div>
            </div>
            <div style="margin-top:10px;font-family:var(--mono);font-size:10px;line-height:1.6">
                <div>void* p = mmap(NULL, size, PROT_READ, MAP_PRIVATE, fd, 0);</div>
                <div style="color:var(--green)">// 像访问内存一样访问文件，按需加载</div>
                <div>data = p[1024]; // 触发缺页中断 → 加载该页</div>
            </div>
        </div>
        <div class="mini-result" id="mmap-result">应用：大文件读取、共享内存、动态库加载</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._mmapMap()">▶ 映射并访问</button>`);
};

MiniSimulators._mmapMap = function() {
    miniBall(document.getElementById('mmap-pipe'), { color: 'var(--purple)', label: 'map', dur: '0.8s' });
    setTimeout(() => {
        document.getElementById('mmap-result').textContent = '✓ 文件已映射到内存，按需加载页（懒加载）';
    }, 800);
    setTimeout(() => {
        miniBall(document.getElementById('mmap-pipe'), { color: 'var(--blue)', label: 'page', dur: '0.6s' });
        document.getElementById('mmap-result').textContent = '访问 p[1024] → 缺页中断 → 加载该页 → 返回数据';
    }, 1500);
};

// IPC 进程间通信
MiniSimulators.ipc = function(c) {
    c.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">IPC：进程间通信的多种方式</p>
        <div class="mini-stage">
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;font-size:11px">
                <div id="ipc-pipe" style="padding:8px;background:rgba(0,229,255,0.05);border:1px solid var(--blue);border-radius:4px;cursor:pointer">
                    <div style="font-size:16px;text-align:center">🔄</div>
                    <div style="text-align:center;font-weight:bold">管道 (Pipe)</div>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:2px">单向流，父子进程间</div>
                </div>
                <div id="ipc-shm" style="padding:8px;background:rgba(168,85,247,0.05);border:1px solid var(--purple);border-radius:4px;cursor:pointer">
                    <div style="font-size:16px;text-align:center">💾</div>
                    <div style="text-align:center;font-weight:bold">共享内存</div>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:2px">最快，需同步机制</div>
                </div>
                <div id="ipc-mq" style="padding:8px;background:rgba(234,179,8,0.05);border:1px solid var(--yellow);border-radius:4px;cursor:pointer">
                    <div style="font-size:16px;text-align:center">📬</div>
                    <div style="text-align:center;font-weight:bold">消息队列</div>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:2px">异步消息传递</div>
                </div>
                <div id="ipc-sock" style="padding:8px;background:rgba(34,197,94,0.05);border:1px solid var(--green);border-radius:4px;cursor:pointer">
                    <div style="font-size:16px;text-align:center">🔌</div>
                    <div style="text-align:center;font-weight:bold">Unix Socket</div>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:2px">本地高效双向</div>
                </div>
            </div>
        </div>
        <div class="mini-result" id="ipc-result">点击不同方式查看说明</div>
    `);
    
    const info = {
        'ipc-pipe': '管道：fork() 后父子进程通过 pipe() 通信。Shell 的 | 即匿名管道',
        'ipc-shm': '共享内存：shmget/mmap，多进程映射同一物理内存，需要锁/信号量',
        'ipc-mq': '消息队列：mq_send/mq_receive，结构化消息异步收发',
        'ipc-sock': 'Unix Domain Socket：本地 socket，比 TCP 更快（无协议栈开销）'
    };
    
    Object.keys(info).forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.onclick = () => {
                el.classList.add('blink');
                setTimeout(() => el.classList.remove('blink'), 400);
                document.getElementById('ipc-result').textContent = info[id];
            };
        }
    });
};

// 导出
if (typeof window !== 'undefined') window.MiniSimulators = MiniSimulators;
