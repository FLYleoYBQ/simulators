/**
 * 模块2 · 协议栈 —— 主面板模拟器
 *
 * 由单文件 simulators.js 按模块拆分而来；Simulators 容器在 simulators-common.js 定义。
 * 约定：定时器用 State.setTimeout/State.setInterval；DOM 访问用 if($(...)) 防御；
 *       结尾必须 State.setRunning(模块ID, false)。
 */

// 高亮 OSI 层
function highlightOSILayer(layerName) {
    const { $$ } = Utils;
    $$('.osi-layer').forEach(l => {
        if (l.querySelector('span')?.textContent === layerName) {
            l.style.background = 'rgba(0,229,255,0.2)';
            l.style.transform = 'translateX(8px)';
        } else {
            l.style.background = '';
            l.style.transform = '';
        }
    });
}

function clearOSIHighlight() {
    const { $$ } = Utils;
    $$('.osi-layer').forEach(l => {
        l.style.background = '';
        l.style.transform = '';
    });
}

// OSI模型
Simulators.osi = function() {
    const { explain, State } = Utils;
    const layers = [
        { name: '应用层', desc: '应用层：HTTP/FTP等协议生成原始数据' },
        { name: '表示层', desc: '表示层：数据加密、压缩、格式转换' },
        { name: '会话层', desc: '会话层：建立、管理、终止会话' },
        { name: '传输层', desc: '传输层：TCP/UDP添加端口和可靠性控制' },
        { name: '网络层', desc: '网络层：IP添加源/目的IP地址，路由' },
        { name: '数据链路层', desc: '数据链路层：MAC地址，帧封装' },
        { name: '物理层', desc: '物理层：转换为电信号传输' }
    ];
    
    explain('===== OSI七层模型数据封装演示 =====', 'info');
    
    layers.forEach((l, i) => {
        State.setTimeout(() => {
            highlightOSILayer(l.name);
            explain(`第${7-i}层 - ${l.desc}`, 'info');
            codeHL(4 + i); // 应用→物理 对应 encapsulate 第 4..10 行
        }, i * 600);
    });
    
    State.setTimeout(() => {
        clearOSIHighlight();
        explain('数据封装完成！每层添加自己的头部，逐层向下传递', 'success');
        explain('接收端逆向解封装，逐层向上传递', 'success');
        codeHL(13); // 接收端逆向解封装
        State.setRunning('proto', false);
    }, layers.length * 600 + 500);
};

// UDP
Simulators.udp = function() {
    const { $, explain, State, flyBall } = Utils;
    highlightOSILayer('传输层');
    explain('===== UDP：用户数据报协议 =====', 'info');
    codeHL(2);
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:10px;font-size:11px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">📱</div><div>客户端</div></div>
                    <div id="udp-pipe" style="flex:1;position:relative;height:40px;background:rgba(255,127,0,.05);border-radius:4px"></div>
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">🖥️</div><div>服务端</div></div>
                </div>
                <div style="margin-top:10px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:11px;line-height:1.8" id="udp-stats">
                    发送: 0 | 收到: 0 | 丢失: 0
                </div>
                <div style="margin-top:8px;padding:8px;background:rgba(255,127,0,.05);border-radius:4px;font-size:11px;color:var(--text-dim)">
                    UDP 头部仅 8 字节：源端口(2) + 目的端口(2) + 长度(2) + 校验和(2)
                </div>
            </div>
        `;
    }
    
    let sent = 0, recv = 0, lost = 0;
    const update = () => { if($('udp-stats')) $('udp-stats').textContent = `发送: ${sent} | 收到: ${recv} | 丢失: ${lost}`; };
    
    let n = 0;
    const intv = State.setInterval(() => {
        if (++n > 12) { clearInterval(intv); explain(`✓ 完成：${recv}/${sent} 收到，丢失 ${lost} 个，UDP 不重传`, 'success'); clearOSIHighlight(); State.setRunning('proto', false); return; }
        sent++;
        const willLose = Math.random() < 0.2;
        const ball = flyBall($('udp-pipe'), { dir: 'l2r', label: `D${n}`, color: 'var(--orange) || #ff7f00', dur: '1s', top: `${Math.random()*60}%` });
        if (ball) ball.style.background = '#ff7f00';
        update();
        codeHL(10); // socket.write 直接发送数据报
        State.setTimeout(() => {
            if (willLose) { lost++; explain(`数据报 D${n} 丢失！UDP 不重传 ⚠️`, 'warn'); codeHL([11,12]); }
            else { recv++; codeHL(16); }
            update();
        }, 1000);
    }, 600);
    
    State.setTimeout(() => { explain('特点1：无连接，无需握手', 'info'); codeHL(1); }, 400);
    State.setTimeout(() => { explain('特点2：头部仅 8 字节', 'info'); codeHL([4,5,6,7]); }, 1000);
    State.setTimeout(() => { explain('特点3：丢失不重传，不保证顺序', 'warn'); codeHL([11,12]); }, 1600);
    State.setTimeout(() => { explain('适用：DNS、视频直播、游戏、QUIC', 'success'); codeHL(14); }, 2400);
};

// TCP
Simulators.tcp = function() {
    const { $, explain, State, flyBall } = Utils;
    highlightOSILayer('传输层');
    explain('===== TCP：传输控制协议 =====', 'info');
    codeHL(2);
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:10px;font-size:11px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">📱</div><div>客户端</div><div id="tcp-c-state" style="font-size:9px;color:var(--text-dim);margin-top:2px">CLOSED</div></div>
                    <div id="tcp-pipe" style="flex:1;position:relative;height:50px;background:rgba(0,229,255,.05);border-radius:4px"></div>
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">🖥️</div><div>服务端</div><div id="tcp-s-state" style="font-size:9px;color:var(--text-dim);margin-top:2px">LISTEN</div></div>
                </div>
                <div style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px" id="tcp-log">准备建立连接...</div>
            </div>
        `;
    }
    
    const setStates = (c, s) => { if($('tcp-c-state')) $('tcp-c-state').textContent = c; if($('tcp-s-state')) $('tcp-s-state').textContent = s; };
    const setLog = t => { if($('tcp-log')) $('tcp-log').textContent = t; };
    
    // 三次握手
    State.setTimeout(() => {
        explain('① 客户端 → 服务端: SYN (seq=1000)', 'info');
        flyBall($('tcp-pipe'), { dir: 'l2r', label: 'SYN', color: 'var(--blue)', dur: '1s' });
        setStates('SYN_SENT', 'LISTEN');
        setLog('① SYN 包发出，客户端进入 SYN_SENT');
        codeHL(3); // send SYN
    }, 500);
    
    State.setTimeout(() => {
        explain('② 服务端 → 客户端: SYN-ACK', 'info');
        flyBall($('tcp-pipe'), { dir: 'r2l', label: 'SYN+ACK', color: 'var(--purple)', dur: '1s' });
        setStates('SYN_SENT', 'SYN_RCVD');
        setLog('② 服务端响应 SYN-ACK');
        codeHL(4); // recv SYN-ACK
    }, 2000);
    
    State.setTimeout(() => {
        explain('③ 客户端 → 服务端: ACK', 'info');
        flyBall($('tcp-pipe'), { dir: 'l2r', label: 'ACK', color: 'var(--green)', dur: '1s' });
        setStates('ESTABLISHED', 'SYN_RCVD');
        setLog('③ ACK 确认，连接即将建立');
        codeHL(5); // send ACK
    }, 3500);
    
    State.setTimeout(() => {
        setStates('ESTABLISHED', 'ESTABLISHED');
        setLog('✓ 连接已建立，可以传输数据');
        explain('✓ 三次握手完成！', 'success');
        codeHL(6); // state = ESTABLISHED
    }, 5000);
    
    // 数据传输
    State.setTimeout(() => {
        explain('开始数据传输（带序列号和ACK）', 'info');
        codeHL([9,10,11]); // tcpSend 循环分段发送
        for (let i = 1; i <= 3; i++) {
            State.setTimeout(() => {
                flyBall($('tcp-pipe'), { dir: 'l2r', label: `D${i}`, color: 'var(--blue)', dur: '0.8s' });
                codeHL(11); // send(seg)
                State.setTimeout(() => {
                    flyBall($('tcp-pipe'), { dir: 'r2l', label: `A${i}`, color: 'var(--green)', dur: '0.8s' });
                    codeHL(12); // waitAck / retransmit
                }, 800);
            }, i * 1500);
        }
    }, 6000);
    
    State.setTimeout(() => {
        explain('特性：可靠传输、有序、流量/拥塞控制', 'success');
        codeHL(16); // 收益：可靠、有序、流量/拥塞控制
        explain('成本：握手延迟、20字节头部、连接状态占内存', 'warn');
        codeHL(15); // 代价：握手延迟、头部、连接状态
        clearOSIHighlight();
        State.setRunning('proto', false);
    }, 12500);
};

// TLS
Simulators.tls = function() {
    const { $, explain, State, flyBall } = Utils;
    highlightOSILayer('表示层');
    explain('===== TLS：传输层安全协议 =====', 'info');
    codeHL(2);
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:10px;font-size:11px;margin-bottom:10px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">📱</div><div>客户端</div></div>
                    <div id="tls-pipe" style="flex:1;position:relative;height:40px;background:rgba(168,85,247,.05);border-radius:4px"></div>
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">🖥️</div><div>服务端</div></div>
                </div>
                <div style="padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:11px" id="tls-step">准备开始 TLS 握手...</div>
                <div style="margin-top:8px;padding:8px;background:rgba(168,85,247,.05);border-radius:4px;font-family:var(--mono);font-size:10px;color:var(--text-dim)">
                    🔓 明文 → 协商密钥 → 🔒 加密通道
                </div>
            </div>
        `;
    }
    
    const setStep = t => { if($('tls-step')) $('tls-step').textContent = t; };
    
    State.setTimeout(() => {
        explain('① ClientHello: 发送支持的密码套件', 'info');
        flyBall($('tls-pipe'), { dir: 'l2r', label: 'Hello', color: 'var(--blue)', dur: '1s' });
        setStep('① Client Hello: TLS版本、密码套件、随机数');
        codeHL(4); // send ClientHello
    }, 500);
    
    State.setTimeout(() => {
        explain('② ServerHello + Certificate', 'info');
        flyBall($('tls-pipe'), { dir: 'r2l', label: 'Hello+Cert', color: 'var(--purple)', dur: '1s' });
        setStep('② Server Hello + 证书 + KeyShare');
        codeHL([6,7]); // recv ServerHello + verifyCertificate
    }, 2000);
    
    State.setTimeout(() => {
        explain('③ 双方计算共享密钥', 'success');
        flyBall($('tls-pipe'), { dir: 'l2r', label: 'Finished', color: 'var(--green)', dur: '1s' });
        setStep('③ 密钥协商完成，进入加密通道');
        codeHL([9,10]); // deriveSharedKey + Finished
    }, 3500);
    
    State.setTimeout(() => {
        explain('🔒 加密通道建立，开始安全通信', 'success');
        codeHL(12); // return SecureChannel
        for (let i = 1; i <= 2; i++) {
            State.setTimeout(() => {
                flyBall($('tls-pipe'), { dir: 'l2r', label: '🔒', color: 'var(--green)', dur: '0.8s' });
                State.setTimeout(() => flyBall($('tls-pipe'), { dir: 'r2l', label: '🔒', color: 'var(--green)', dur: '0.8s' }), 800);
            }, i * 1500);
        }
        setStep('🔒 加密数据传输中（AES-256-GCM）');
    }, 5000);
    
    State.setTimeout(() => {
        explain('TLS 1.3 优化：1-RTT 握手，可重连 0-RTT', 'success');
        codeHL(14); // TLS 1.3：1-RTT/0-RTT
        clearOSIHighlight();
        State.setRunning('proto', false);
    }, 9500);
};

// HTTP/1.1
Simulators.http1 = function() {
    const { $, explain, State, flyBall } = Utils;
    highlightOSILayer('应用层');
    explain('===== HTTP/1.1：队头阻塞演示 =====', 'info');
    codeHL([1,2]);
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:10px;font-size:11px;margin-bottom:10px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">📱</div></div>
                    <div id="h1-pipe" style="flex:1;position:relative;height:40px;background:rgba(0,229,255,.05);border-radius:4px;border:1px solid rgba(255,255,255,0.05)"></div>
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">🖥️</div></div>
                </div>
                <div style="padding:8px;background:rgba(239,68,68,.05);border-left:3px solid var(--red);border-radius:4px;font-size:11px">
                    ⚠️ 单连接串行：每个请求必须等前一个响应回来
                </div>
                <div id="h1-log" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-family:var(--mono);font-size:10px;line-height:1.6;min-height:80px"></div>
            </div>
        `;
    }
    
    const log = $('h1-log');
    const reqs = ['/users', '/posts', '/css', '/img1', '/img2'];
    
    reqs.forEach((p, i) => {
        const start = i * 2000 + 500;
        State.setTimeout(() => {
            explain(`请求 ${i+1}: GET ${p}`, 'info');
            flyBall($('h1-pipe'), { dir: 'l2r', label: `R${i+1}`, color: 'var(--blue)', dur: '0.8s' });
            codeHL(7); // conn.write GET
            if (log) {
                const line = document.createElement('div');
                line.style.color = 'var(--blue)';
                line.textContent = `→ GET ${p}`;
                log.appendChild(line);
            }
        }, start);
        
        State.setTimeout(() => {
            flyBall($('h1-pipe'), { dir: 'r2l', label: `200`, color: 'var(--green)', dur: '0.8s' });
            codeHL(8); // conn.readResponse 阻塞等待
            if (log) {
                const line = document.createElement('div');
                line.style.color = 'var(--green)';
                line.textContent = `← 200 OK ${p}`;
                log.appendChild(line);
            }
        }, start + 1100);
    });
    
    State.setTimeout(() => {
        explain('⚠️ 5 个请求耗时 ≈ 10 秒（串行）', 'warn');
        codeHL(11); // 串行累加每次往返
        explain('解决方案：HTTP/2 多路复用！', 'success');
        codeHL(13); // 解决方案：HTTP/2
        clearOSIHighlight();
        State.setRunning('proto', false);
    }, reqs.length * 2000 + 1500);
};

// HTTP/2
Simulators.http2 = function() {
    const { $, explain, State, flyBall } = Utils;
    highlightOSILayer('应用层');
    explain('===== HTTP/2：多路复用 =====', 'info');
    codeHL([2,3]);
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:10px;font-size:11px;margin-bottom:10px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">📱</div></div>
                    <div style="flex:1">
                        <div id="h2-pipe-1" style="position:relative;height:18px;background:rgba(0,229,255,.05);border-radius:3px;margin-bottom:3px"></div>
                        <div id="h2-pipe-3" style="position:relative;height:18px;background:rgba(168,85,247,.05);border-radius:3px;margin-bottom:3px"></div>
                        <div id="h2-pipe-5" style="position:relative;height:18px;background:rgba(34,197,94,.05);border-radius:3px"></div>
                    </div>
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">🖥️</div></div>
                </div>
                <div style="padding:8px;background:rgba(34,197,94,.05);border-left:3px solid var(--green);border-radius:4px;font-size:11px">
                    ✓ 同一 TCP 连接，3 个 Stream 并行传输（无队头阻塞）
                </div>
                <div id="h2-log" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-family:var(--mono);font-size:10px;line-height:1.6"></div>
            </div>
        `;
    }
    
    const log = $('h2-log');
    const streams = [
        { id: 1, color: 'var(--blue)' },
        { id: 3, color: 'var(--purple)' },
        { id: 5, color: 'var(--green)' }
    ];
    
    // 几乎同时发送
    streams.forEach((s, i) => {
        State.setTimeout(() => {
            flyBall($(`h2-pipe-${s.id}`), { dir: 'l2r', label: `S${s.id}`, color: s.color, dur: '0.6s' });
            codeHL(7); // conn.sendHeaders 分配 streamId 并发
            if (log) {
                const line = document.createElement('div');
                line.style.color = s.color;
                line.textContent = `Stream ${s.id} → REQ`;
                log.appendChild(line);
            }
        }, 500 + i * 100);
    });
    
    // 几乎同时收到响应
    streams.forEach((s, i) => {
        State.setTimeout(() => {
            flyBall($(`h2-pipe-${s.id}`), { dir: 'r2l', label: `S${s.id}`, color: s.color, dur: '0.6s' });
            codeHL([10,11]); // conn.onFrame 按 streamId 归位
            if (log) {
                const line = document.createElement('div');
                line.style.color = s.color;
                line.textContent = `Stream ${s.id} ← 200 OK`;
                log.appendChild(line);
            }
        }, 1500 + i * 100);
    });
    
    State.setTimeout(() => { explain('特性：二进制分帧、多路复用、头部压缩(HPACK)', 'success'); codeHL(7); }, 500);
    State.setTimeout(() => { explain('3 个请求并行完成，耗时 ≈ 1 个请求', 'success'); codeHL([5,6]); }, 2500);
    State.setTimeout(() => { explain('⚠️ 仍基于 TCP，TCP丢包仍会阻塞所有 Stream', 'warn'); codeHL(13); }, 3500);
    State.setTimeout(() => { clearOSIHighlight(); State.setRunning('proto', false); }, 4500);
};

// HTTP/3
Simulators.http3 = function() {
    const { $, explain, State, flyBall } = Utils;
    highlightOSILayer('应用层');
    explain('===== HTTP/3：QUIC + 真·多路复用 =====', 'info');
    codeHL([2,3]);
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:10px;font-size:11px;margin-bottom:10px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">📱</div></div>
                    <div style="flex:1">
                        <div style="font-size:9px;color:var(--text-dim);margin-bottom:2px">独立 QUIC Stream（基于 UDP）</div>
                        <div id="h3-pipe-1" style="position:relative;height:18px;background:rgba(0,229,255,.05);border-radius:3px;margin-bottom:3px"></div>
                        <div id="h3-pipe-2" style="position:relative;height:18px;background:rgba(168,85,247,.05);border-radius:3px;margin-bottom:3px"></div>
                        <div id="h3-pipe-3" style="position:relative;height:18px;background:rgba(34,197,94,.05);border-radius:3px"></div>
                    </div>
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">🖥️</div></div>
                </div>
                <div style="padding:8px;background:rgba(168,85,247,.05);border-left:3px solid var(--purple);border-radius:4px;font-size:11px">
                    🚀 单 Stream 丢包不影响其他 Stream
                </div>
                <div id="h3-log" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-family:var(--mono);font-size:10px;line-height:1.6"></div>
            </div>
        `;
    }
    
    const log = $('h3-log');
    
    // 3个流并行
    [1, 2, 3].forEach(id => {
        State.setTimeout(() => {
            flyBall($(`h3-pipe-${id}`), { dir: 'l2r', label: `S${id}`, color: ['var(--blue)','var(--purple)','var(--green)'][id-1], dur: '0.6s' });
            codeHL([5,6]); // 各 Stream 独立并发
        }, 500);
    });
    
    // Stream 2 模拟丢包
    State.setTimeout(() => {
        explain('⚠️ Stream 2 数据包丢失', 'warn');
        codeHL([8,9]); // onLoss 某 Stream 丢包
        if (log) {
            const line = document.createElement('div');
            line.style.color = 'var(--red)';
            line.textContent = 'Stream 2: 丢包！';
            log.appendChild(line);
        }
    }, 1500);
    
    // Stream 1 和 3 不受影响
    [1, 3].forEach(id => {
        State.setTimeout(() => {
            flyBall($(`h3-pipe-${id}`), { dir: 'r2l', label: '200', color: 'var(--green)', dur: '0.6s' });
            codeHL(13); // 其他 Stream 照常返回 200
            if (log) {
                const line = document.createElement('div');
                line.style.color = 'var(--green)';
                line.textContent = `Stream ${id}: 200 OK（不受 Stream 2 影响！）`;
                log.appendChild(line);
            }
        }, 2200);
    });
    
    // Stream 2 重传
    State.setTimeout(() => {
        flyBall($(`h3-pipe-2`), { dir: 'l2r', label: 'S2', color: 'var(--purple)', dur: '0.6s' });
        codeHL(10); // 仅该 Stream 重传
        if (log) {
            const line = document.createElement('div');
            line.style.color = 'var(--purple)';
            line.textContent = 'Stream 2: 仅自己重传';
            log.appendChild(line);
        }
    }, 3000);
    
    State.setTimeout(() => {
        flyBall($(`h3-pipe-2`), { dir: 'r2l', label: '200', color: 'var(--green)', dur: '0.6s' });
        codeHL(13); // Stream 2 最终返回 200
        if (log) {
            const line = document.createElement('div');
            line.style.color = 'var(--green)';
            line.textContent = 'Stream 2: 200 OK';
            log.appendChild(line);
        }
    }, 3800);
    
    State.setTimeout(() => { explain('✓ HTTP/3 在传输层就独立流，丢包隔离', 'success'); codeHL([8,9,10]); }, 500);
    State.setTimeout(() => { explain('✓ 1-RTT/0-RTT 握手，连接迁移（切换网络不断开）', 'success'); codeHL([3,14]); }, 4500);
    State.setTimeout(() => { clearOSIHighlight(); State.setRunning('proto', false); }, 5500);
};

// WebSocket
Simulators.websocket = function() {
    const { $, explain, State, flyBall } = Utils;
    highlightOSILayer('应用层');
    explain('===== WebSocket：全双工通信 =====', 'info');
    codeHL(2);
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:10px;font-size:11px;margin-bottom:10px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">📱</div><div>客户端</div></div>
                    <div id="ws-pipe" style="flex:1;position:relative;height:50px;background:rgba(168,85,247,.05);border-radius:4px"></div>
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">🖥️</div><div>服务端</div></div>
                </div>
                <div id="ws-log" style="padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-family:var(--mono);font-size:10px;line-height:1.6;max-height:120px;overflow-y:auto"></div>
            </div>
        `;
    }
    
    const log = $('ws-log');
    const addLog = (txt, color) => {
        if (!log) return;
        const line = document.createElement('div');
        line.style.color = color;
        line.textContent = txt;
        log.appendChild(line);
        log.scrollTop = log.scrollHeight;
    };
    
    // 升级握手
    State.setTimeout(() => {
        explain('① HTTP Upgrade 握手', 'info');
        flyBall($('ws-pipe'), { dir: 'l2r', label: 'Upgrade', color: 'var(--blue)', dur: '0.8s' });
        addLog('→ GET /ws HTTP/1.1', 'var(--blue)');
        addLog('→ Upgrade: websocket', 'var(--blue)');
        codeHL([4,5,6]); // 发起 HTTP Upgrade 请求
    }, 500);
    
    State.setTimeout(() => {
        flyBall($('ws-pipe'), { dir: 'r2l', label: '101', color: 'var(--green)', dur: '0.8s' });
        addLog('← 101 Switching Protocols', 'var(--green)');
        explain('✓ 连接升级成功，进入 WebSocket', 'success');
        codeHL([8,9]); // 101 Switching Protocols
    }, 1700);
    
    // 模拟双向消息
    State.setTimeout(() => {
        explain('② 双方任意发送消息（全双工）', 'info');
        codeHL([12,13]); // 全双工：onmessage 消费
    }, 2800);
    
    const messages = [
        { from: 'c', text: '你好' },
        { from: 's', text: '你好，我能帮你什么？' },
        { from: 'c', text: '查询订单' },
        { from: 's', text: '正在查询...' },
        { from: 's', text: '订单 #1234' }
    ];
    messages.forEach((m, i) => {
        State.setTimeout(() => {
            const dir = m.from === 'c' ? 'l2r' : 'r2l';
            const color = m.from === 'c' ? 'var(--blue)' : 'var(--green)';
            flyBall($('ws-pipe'), { dir, label: '💬', color, dur: '0.6s' });
            addLog(`${m.from === 'c' ? '→' : '←'} ${m.text}`, color);
            codeHL(m.from === 'c' ? 14 : 15); // 客户端发 / 服务端推
        }, 3500 + i * 800);
    });
    
    State.setTimeout(() => {
        explain('适用：聊天、协作、游戏、实时通知', 'success');
        codeHL(16); // return ws
        clearOSIHighlight();
        State.setRunning('proto', false);
    }, 3500 + messages.length * 800 + 500);
};

// gRPC（增强动画）
Simulators.grpc = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== gRPC：基于HTTP/2的RPC =====', 'info');
    codeHL([1,2]);
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:10px;font-size:11px;margin-bottom:10px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">📱</div><div>客户端</div></div>
                    <div style="flex:1">
                        <div style="font-size:9px;color:var(--text-dim);margin-bottom:2px">HTTP/2 + Protobuf</div>
                        <div id="grpc-pipe" style="position:relative;height:30px;background:rgba(0,229,255,.05);border-radius:4px"></div>
                    </div>
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">🖥️</div><div>服务端</div></div>
                </div>
                <div id="grpc-mode" style="padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px;color:var(--text-dim);min-height:40px"></div>
                <div style="margin-top:8px;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;font-size:10px">
                    <div id="grpc-m1" style="padding:6px;background:rgba(0,229,255,.05);border:1px solid var(--blue);border-radius:4px;text-align:center">Unary</div>
                    <div id="grpc-m2" style="padding:6px;background:rgba(34,197,94,.05);border:1px solid var(--green);border-radius:4px;text-align:center">Server Stream</div>
                    <div id="grpc-m3" style="padding:6px;background:rgba(234,179,8,.05);border:1px solid var(--yellow);border-radius:4px;text-align:center">Client Stream</div>
                    <div id="grpc-m4" style="padding:6px;background:rgba(168,85,247,.05);border:1px solid var(--purple);border-radius:4px;text-align:center">Bidirectional</div>
                </div>
            </div>
        `;
    }
    
    const setMode = t => { if($('grpc-mode')) $('grpc-mode').textContent = t; };
    
    // Unary
    State.setTimeout(() => {
        $('grpc-m1')?.classList.add('blink');
        setMode('① Unary：1请求 → 1响应');
        explain('Unary：传统 RPC 模式', 'info');
        codeHL([3,4]); // rpc SayHello 一元
        flyBall($('grpc-pipe'), { dir: 'l2r', label: 'REQ', color: 'var(--blue)', dur: '0.7s' });
        State.setTimeout(() => flyBall($('grpc-pipe'), { dir: 'r2l', label: 'RES', color: 'var(--blue)', dur: '0.7s' }), 800);
    }, 500);
    
    // Server Streaming
    State.setTimeout(() => {
        $('grpc-m1')?.classList.remove('blink');
        $('grpc-m2')?.classList.add('blink');
        setMode('② Server Streaming：1请求 → N响应（如视频流）');
        explain('Server Streaming：服务端持续推送', 'info');
        codeHL([5,6]); // rpc ListFeed 服务端流
        flyBall($('grpc-pipe'), { dir: 'l2r', label: 'REQ', color: 'var(--green)', dur: '0.6s' });
        for (let i = 0; i < 4; i++) {
            State.setTimeout(() => flyBall($('grpc-pipe'), { dir: 'r2l', label: `R${i+1}`, color: 'var(--green)', dur: '0.6s' }), 700 + i * 400);
        }
    }, 3000);
    
    // Client Streaming
    State.setTimeout(() => {
        $('grpc-m2')?.classList.remove('blink');
        $('grpc-m3')?.classList.add('blink');
        setMode('③ Client Streaming：N请求 → 1响应（如文件上传）');
        explain('Client Streaming：客户端持续上传', 'info');
        codeHL([7,8]); // rpc Upload 客户端流
        for (let i = 0; i < 4; i++) {
            State.setTimeout(() => flyBall($('grpc-pipe'), { dir: 'l2r', label: `Q${i+1}`, color: 'var(--yellow)', dur: '0.6s' }), i * 400);
        }
        State.setTimeout(() => flyBall($('grpc-pipe'), { dir: 'r2l', label: 'OK', color: 'var(--yellow)', dur: '0.6s' }), 1800);
    }, 6500);
    
    // Bidirectional
    State.setTimeout(() => {
        $('grpc-m3')?.classList.remove('blink');
        $('grpc-m4')?.classList.add('blink');
        setMode('④ Bidirectional：双向流（如实时聊天）');
        explain('Bidirectional：双向独立流', 'info');
        codeHL([9,10]); // rpc Chat 双向流
        for (let i = 0; i < 4; i++) {
            State.setTimeout(() => flyBall($('grpc-pipe'), { dir: i%2 ? 'l2r' : 'r2l', label: '↔', color: 'var(--purple)', dur: '0.5s' }), i * 400);
        }
    }, 10000);
    
    State.setTimeout(() => {
        $('grpc-m4')?.classList.remove('blink');
        explain('✓ gRPC 4种模式 + Protobuf + HTTP/2 = 现代微服务利器', 'success');
        codeHL([12,14]); // Protobuf 编码 + 现代微服务利器
        State.setRunning('proto', false);
    }, 13000);
};

// WebRTC（增强动画）
Simulators.webrtc = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== WebRTC：浏览器 P2P 实时通信 =====', 'info');
    codeHL([1,2]);
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:8px;font-size:11px;margin-bottom:10px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">🎥</div><div>Peer A</div></div>
                    <div style="flex:1">
                        <div id="rtc-signal" style="position:relative;height:18px;background:rgba(168,85,247,.05);border-radius:3px;margin-bottom:3px">
                            <span style="position:absolute;left:6px;top:50%;transform:translateY(-50%);font-size:9px;color:var(--purple)">信令(SDP/ICE)</span>
                        </div>
                        <div id="rtc-stun" style="position:relative;height:18px;background:rgba(234,179,8,.05);border-radius:3px;margin-bottom:3px">
                            <span style="position:absolute;left:6px;top:50%;transform:translateY(-50%);font-size:9px;color:var(--yellow)">STUN(NAT穿透)</span>
                        </div>
                        <div id="rtc-media" style="position:relative;height:24px;background:rgba(34,197,94,.05);border-radius:3px">
                            <span style="position:absolute;left:6px;top:50%;transform:translateY(-50%);font-size:9px;color:var(--green)">媒体流(SRTP)</span>
                        </div>
                    </div>
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">🎥</div><div>Peer B</div></div>
                </div>
                <div id="rtc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px">准备连接...</div>
            </div>
        `;
    }
    
    const setStatus = t => { if($('rtc-status')) $('rtc-status').textContent = t; };
    
    // 阶段1：信令
    State.setTimeout(() => {
        explain('① 通过信令服务器交换 SDP（媒体能力）', 'info');
        setStatus('① 交换 SDP：协商音视频编码格式');
        codeHL([4,5,6]); // createOffer + 交换 SDP
        flyBall($('rtc-signal'), { dir: 'l2r', label: 'Offer', color: 'var(--purple)', dur: '0.7s' });
        State.setTimeout(() => flyBall($('rtc-signal'), { dir: 'r2l', label: 'Answer', color: 'var(--purple)', dur: '0.7s' }), 800);
    }, 500);
    
    // 阶段2：STUN
    State.setTimeout(() => {
        explain('② STUN: 发现自己的公网地址（NAT穿透）', 'info');
        setStatus('② STUN 收集 ICE 候选地址');
        codeHL(8); // onicecandidate 收集 ICE
        flyBall($('rtc-stun'), { dir: 'l2r', label: 'STUN', color: 'var(--yellow)', dur: '0.6s' });
        State.setTimeout(() => flyBall($('rtc-stun'), { dir: 'r2l', label: 'IP:Port', color: 'var(--yellow)', dur: '0.6s' }), 700);
    }, 2500);
    
    // 阶段3：媒体流
    State.setTimeout(() => {
        explain('③ P2P 媒体流（SRTP 加密）', 'success');
        setStatus('③ P2P 直连，传输加密音视频');
        codeHL([10,11]); // ontrack + addTrack 媒体流
        for (let i = 0; i < 6; i++) {
            State.setTimeout(() => {
                flyBall($('rtc-media'), { dir: i%2 ? 'r2l' : 'l2r', label: '🎬', color: 'var(--green)', dur: '0.5s' });
            }, i * 400);
        }
    }, 4500);
    
    State.setTimeout(() => {
        explain('降级方案：穿透失败 → TURN 中继转发', 'warn'),
        codeHL(13); // 降级：TURN 中继
        explain('✓ Zoom、Google Meet、Discord 都基于此', 'success');
        State.setRunning('proto', false);
    }, 7500);
};

// 协议属性（动画版）
Simulators.protoProperties = function() {
    const { $, explain, State } = Utils;
    explain('===== 协议5大属性 =====', 'info');
    codeHL([1,2]);
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:10px">
                    ${[
                        {n:'数据格式', d:'二进制/文本', c:'var(--blue)'},
                        {n:'传输模式', d:'消息/字节流', c:'var(--green)'},
                        {n:'寻址系统', d:'IP/DNS/URL', c:'var(--yellow)'},
                        {n:'可靠性', d:'有/无重传', c:'var(--purple)'},
                        {n:'流向', d:'单/双向', c:'var(--pink)'}
                    ].map((p, i) => `
                        <div id="pp-${i}" style="padding:10px;background:rgba(0,0,0,.3);border-radius:6px;border-top:3px solid ${p.c};text-align:center;opacity:0.4;transition:all 0.4s">
                            <div style="font-weight:bold;font-size:11px;color:${p.c}">${p.n}</div>
                            <div style="font-size:10px;color:var(--text-dim);margin-top:3px">${p.d}</div>
                        </div>
                    `).join('')}
                </div>
                <div id="pp-detail" style="padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:11px;line-height:1.6;min-height:60px"></div>
            </div>
        `;
    }
    
    const details = [
        '数据格式：JSON 易读但慢，Protobuf 紧凑高效。XML 已被淘汰',
        '传输模式：UDP 是消息边界保留；TCP 是连续字节流，需自己分割',
        '寻址：IP→机器，端口→进程，DNS→域名映射，URL→资源',
        '可靠性：TCP 自动重传，UDP 不管。是否需要看应用',
        '流向：HTTP 请求-响应（半双工），WebSocket 全双工'
    ];
    
    details.forEach((d, i) => {
        State.setTimeout(() => {
            const el = $(`pp-${i}`);
            if (el) { el.style.opacity = 1; el.classList.add('blink'); State.setTimeout(() => el.classList.remove('blink'), 1000); }
            $('pp-detail').textContent = `${i+1}. ${d}`;
            explain(d, 'info');
            codeHL(4 + i * 2); // 5大属性对应 第 4/6/8/10/12 行
        }, i * 1500 + 500);
    });
    
    State.setTimeout(() => {
        explain('✓ 选对协议 = 理解这5个维度的权衡', 'success');
        codeHL(16); // chooseProtocol 权衡选型
        State.setRunning('proto', false);
    }, details.length * 1500 + 1500);
};

// IP 协议（动画版）
Simulators.ipProtocol = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== IP 协议：路由与TTL =====', 'info');
    codeHL([1,2]);
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:6px;font-size:11px;margin-bottom:10px">
                    <div style="text-align:center;min-width:50px"><div style="font-size:20px">📱</div><div style="font-size:9px;color:var(--text-dim)">10.0.0.1</div></div>
                    <div id="ip-l1" style="flex:1;position:relative;height:20px;background:rgba(0,229,255,.05);border-radius:3px"></div>
                    <div id="ip-r1" style="text-align:center;padding:4px 8px;background:rgba(0,229,255,.1);border:1px solid var(--blue);border-radius:4px"><div style="font-size:14px">🔀</div><div style="font-size:9px">R1<br>TTL=63</div></div>
                    <div id="ip-l2" style="flex:1;position:relative;height:20px;background:rgba(0,229,255,.05);border-radius:3px"></div>
                    <div id="ip-r2" style="text-align:center;padding:4px 8px;background:rgba(0,229,255,.1);border:1px solid var(--blue);border-radius:4px"><div style="font-size:14px">🔀</div><div style="font-size:9px">R2<br>TTL=62</div></div>
                    <div id="ip-l3" style="flex:1;position:relative;height:20px;background:rgba(0,229,255,.05);border-radius:3px"></div>
                    <div id="ip-r3" style="text-align:center;padding:4px 8px;background:rgba(0,229,255,.1);border:1px solid var(--blue);border-radius:4px"><div style="font-size:14px">🔀</div><div style="font-size:9px">R3<br>TTL=61</div></div>
                    <div id="ip-l4" style="flex:1;position:relative;height:20px;background:rgba(0,229,255,.05);border-radius:3px"></div>
                    <div style="text-align:center;min-width:50px"><div style="font-size:20px">🖥️</div><div style="font-size:9px;color:var(--text-dim)">192.168.1.1</div></div>
                </div>
                <div id="ip-detail" style="padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px;font-family:var(--mono);min-height:60px"></div>
            </div>
        `;
    }
    
    const setDetail = t => { if($('ip-detail')) $('ip-detail').innerHTML = t; };
    
    State.setTimeout(() => {
        explain('IP 包从 10.0.0.1 → 192.168.1.1 出发，TTL=64', 'info');
        setDetail('IP包: src=10.0.0.1 dst=192.168.1.1 TTL=64<br>初始 TTL=64');
        codeHL([3,4,5,6]); // 构造 IP 包：src/dst/ttl
        flyBall($('ip-l1'), { dir: 'l2r', label: 'IP', color: 'var(--blue)', dur: '0.8s' });
    }, 500);
    
    [1,2,3].forEach((i) => {
        State.setTimeout(() => {
            $(`ip-r${i}`)?.classList.add('blink');
            State.setTimeout(() => $(`ip-r${i}`)?.classList.remove('blink'), 500);
            setDetail(`R${i}: 查路由表 → 转发 → TTL-1<br>TTL=${64-i}`);
            explain(`经过路由器 R${i}：TTL ${64-i+1} → ${64-i}`, 'info');
            codeHL([11,12,13]); // 路由器查表转发 TTL-1
            flyBall($(`ip-l${i+1}`), { dir: 'l2r', label: 'IP', color: 'var(--blue)', dur: '0.8s' });
        }, 1500 + i * 1500);
    });
    
    State.setTimeout(() => {
        explain('✓ 到达目的地 192.168.1.1', 'success');
        codeHL(15); // deliver 到达目的地
        explain('💡 TTL 防止数据包无限循环', 'info');
        codeHL(13); // TTL 耗尽即丢弃
        explain('💡 IPv4 32位耗尽，IPv6 128位（几乎无限）', 'info');
        codeHL(17); // IPv4/IPv6 地址空间
        State.setRunning('proto', false);
    }, 7000);
};
