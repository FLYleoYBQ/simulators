/**
 * 模块6 · 代理 —— 主面板模拟器
 *
 * 由单文件 simulators.js 按模块拆分而来；Simulators 容器在 simulators-common.js 定义。
 * 约定：定时器用 State.setTimeout/State.setInterval；DOM 访问用 if($(...)) 防御；
 *       结尾必须 State.setRunning(模块ID, false)。
 */

// 正向 vs 反向
Simulators.forwardReverse = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 正向代理 vs 反向代理 =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="margin-bottom:14px">
                    <div style="font-weight:bold;color:var(--blue);margin-bottom:6px;font-size:12px">⬅ 正向代理（客户端代理）</div>
                    <div style="display:flex;align-items:center;gap:6px;font-size:11px">
                        <div style="text-align:center;min-width:60px"><div style="font-size:20px">👤</div><div>客户端</div></div>
                        <div id="fwd-pipe1" style="flex:1;position:relative;height:24px;background:rgba(0,229,255,.05);border-radius:3px"></div>
                        <div id="fwd-proxy" style="padding:6px 12px;background:rgba(0,229,255,.15);border:1px solid var(--blue);border-radius:4px">代理</div>
                        <div id="fwd-pipe2" style="flex:1;position:relative;height:24px;background:rgba(0,229,255,.05);border-radius:3px"></div>
                        <div style="text-align:center;min-width:80px"><div style="font-size:20px">🌐</div><div>外部网站</div><small style="color:var(--text-dim);font-size:9px">看到代理IP</small></div>
                    </div>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:4px">应用：VPN、企业代理、爬虫 IP 池</div>
                </div>
                <div>
                    <div style="font-weight:bold;color:var(--purple);margin-bottom:6px;font-size:12px">⬅ 反向代理（服务端代理）</div>
                    <div style="display:flex;align-items:center;gap:6px;font-size:11px">
                        <div style="text-align:center;min-width:60px"><div style="font-size:20px">🌐</div><div>客户端</div><small style="color:var(--text-dim);font-size:9px">不知后端</small></div>
                        <div id="rev-pipe1" style="flex:1;position:relative;height:24px;background:rgba(168,85,247,.05);border-radius:3px"></div>
                        <div id="rev-proxy" style="padding:6px 12px;background:rgba(168,85,247,.15);border:1px solid var(--purple);border-radius:4px">代理</div>
                        <div id="rev-pipe2" style="flex:1;position:relative;height:24px;background:rgba(168,85,247,.05);border-radius:3px"></div>
                        <div style="text-align:center">
                            <div id="rev-srv-1" style="padding:3px 8px;background:rgba(34,197,94,.1);border:1px solid var(--green);border-radius:3px;margin-bottom:2px;font-size:10px">🖥️ 后端1</div>
                            <div id="rev-srv-2" style="padding:3px 8px;background:rgba(34,197,94,.1);border:1px solid var(--green);border-radius:3px;font-size:10px">🖥️ 后端2</div>
                        </div>
                    </div>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:4px">应用：Nginx、CDN、API 网关、负载均衡</div>
                </div>
            </div>
        `;
    }
    
    // 正向代理动画
    State.setTimeout(() => {
        explain('正向代理：客户端→代理→外部网站', 'info');
        codeHL([2, 3]);
        flyBall($('fwd-pipe1'), { dir: 'l2r', label: 'REQ', color: 'var(--blue)', dur: '0.8s' });
        State.setTimeout(() => $('fwd-proxy')?.classList.add('blink'), 800);
        State.setTimeout(() => {
            $('fwd-proxy')?.classList.remove('blink');
            flyBall($('fwd-pipe2'), { dir: 'l2r', label: 'REQ', color: 'var(--blue)', dur: '0.8s' });
            codeHL(5);
        }, 1100);
        State.setTimeout(() => {
            flyBall($('fwd-pipe2'), { dir: 'r2l', label: 'RES', color: 'var(--green)', dur: '0.8s' });
        }, 2000);
        State.setTimeout(() => {
            flyBall($('fwd-pipe1'), { dir: 'r2l', label: 'RES', color: 'var(--green)', dur: '0.8s' });
        }, 2900);
    }, 400);
    
    State.setTimeout(() => explain('  - 客户端知道代理存在，主动配置使用', 'info'), 1500);
    State.setTimeout(() => explain('  - 服务端只看到代理IP，不知真实客户端', 'info'), 2500);
    
    // 反向代理动画
    State.setTimeout(() => {
        explain('反向代理：客户端→代理→后端集群（负载均衡）', 'info');
        codeHL([9, 13, 14]);
        flyBall($('rev-pipe1'), { dir: 'l2r', label: 'REQ', color: 'var(--purple)', dur: '0.8s' });
        State.setTimeout(() => $('rev-proxy')?.classList.add('blink'), 800);
        State.setTimeout(() => {
            $('rev-proxy')?.classList.remove('blink');
            flyBall($('rev-pipe2'), { dir: 'l2r', label: 'REQ', color: 'var(--purple)', dur: '0.8s', top: '20%' });
            $('rev-srv-1')?.classList.add('blink');
            codeHL(10);
            State.setTimeout(() => $('rev-srv-1')?.classList.remove('blink'), 800);
        }, 1100);
        State.setTimeout(() => {
            flyBall($('rev-pipe2'), { dir: 'l2r', label: 'REQ', color: 'var(--purple)', dur: '0.8s', top: '60%' });
            $('rev-srv-2')?.classList.add('blink');
            codeHL(11);
            State.setTimeout(() => $('rev-srv-2')?.classList.remove('blink'), 800);
        }, 2200);
        State.setTimeout(() => {
            flyBall($('rev-pipe2'), { dir: 'r2l', label: 'RES', color: 'var(--green)', dur: '0.8s' });
            flyBall($('rev-pipe1'), { dir: 'r2l', label: 'RES', color: 'var(--green)', dur: '0.8s' });
            codeHL(16);
        }, 3500);
    }, 4500);
    
    State.setTimeout(() => explain('  - 客户端不知后端集群，只看到代理', 'info'), 5500);
    State.setTimeout(() => explain('  - 后端可隐藏真实IP、负载均衡、SSL终结', 'info'), 6500);
    State.setTimeout(() => { explain('✓ 关键区别：客户端是否知情', 'success'); State.setRunning('proxy', false); }, 7500);
};

// L4 vs L7
Simulators.l4l7 = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== L4 vs L7 负载均衡 =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%;font-size:11px">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">
                    <!-- L4 -->
                    <div style="padding:10px;background:rgba(0,229,255,.05);border:1px solid var(--blue);border-radius:6px">
                        <div style="font-weight:bold;color:var(--blue);text-align:center;margin-bottom:6px">L4 传输层 (LVS/F5)</div>
                        <div style="display:flex;align-items:center;gap:6px">
                            <div style="font-size:16px">📦</div>
                            <div id="l4-pipe" style="flex:1;position:relative;height:24px;background:rgba(0,0,0,.3);border-radius:3px"></div>
                            <div style="font-size:16px">🖥️</div>
                        </div>
                        <div id="l4-decision" style="margin-top:6px;font-family:var(--mono);font-size:9px;color:var(--text-dim);min-height:30px">决策依据：仅 IP+Port</div>
                    </div>
                    <!-- L7 -->
                    <div style="padding:10px;background:rgba(168,85,247,.05);border:1px solid var(--purple);border-radius:6px">
                        <div style="font-weight:bold;color:var(--purple);text-align:center;margin-bottom:6px">L7 应用层 (Nginx)</div>
                        <div style="display:flex;align-items:center;gap:6px">
                            <div style="font-size:16px">📦</div>
                            <div id="l7-pipe" style="flex:1;position:relative;height:24px;background:rgba(0,0,0,.3);border-radius:3px"></div>
                            <div style="font-size:16px">🖥️</div>
                        </div>
                        <div id="l7-decision" style="margin-top:6px;font-family:var(--mono);font-size:9px;color:var(--text-dim);min-height:30px">决策依据：URL+Header+Body</div>
                    </div>
                </div>
                <div id="l47-stats" style="padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px"></div>
            </div>
        `;
    }
    
    let l4Time = 0, l7Time = 0;
    const setStats = () => { if($('l47-stats')) $('l47-stats').textContent = `L4 处理: ${l4Time}μs/包 | L7 处理: ${l7Time}μs/包`; };
    
    const requests = [
        { url: '/api/users', target: 'API后端' },
        { url: '/static/x.css', target: '静态服务器' },
        { url: '/api/posts', target: 'API后端' },
        { url: '/img/logo.png', target: '图片CDN' }
    ];
    
    requests.forEach((r, i) => {
        State.setTimeout(() => {
            // L4: 不解析直接转发
            flyBall($('l4-pipe'), { dir: 'l2r', label: '📦', color: 'var(--blue)', dur: '0.5s' });
            l4Time = 5;
            codeHL([7, 8]);
            if ($('l4-decision')) $('l4-decision').textContent = `→ 仅看 IP:80，转发到任意后端`;
            
            // L7: 解析路由
            flyBall($('l7-pipe'), { dir: 'l2r', label: '📦', color: 'var(--purple)', dur: '1s' });
            l7Time = 100;
            codeHL([15, 16]);
            if ($('l7-decision')) $('l7-decision').textContent = `→ 解析 URL=${r.url}\n→ 路由到 ${r.target}`;
            
            setStats();
            explain(`请求 ${r.url}: L4 直接转发 vs L7 智能路由到「${r.target}」`, 'info');
        }, i * 1500 + 500);
    });
    
    State.setTimeout(() => {
        explain('L4 优势：极致性能（10x 快），适合高 QPS', 'success');
        explain('L7 优势：灵活路由、SSL终结、限流、改写', 'success');
        explain('💡 实践：L4 抗流量 + L7 精细路由', 'success');
        State.setRunning('proxy', false);
    }, requests.length * 1500 + 1500);
};

// WebSocket 代理
Simulators.wsProxying = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== WebSocket 代理 =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%;font-size:11px">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:20px">📱</div><div>客户端</div></div>
                    <div id="wsp-p1" style="flex:1;position:relative;height:30px;background:rgba(168,85,247,.05);border-radius:3px"></div>
                    <div id="wsp-proxy" style="padding:8px 14px;background:rgba(168,85,247,.1);border:1px solid var(--purple);border-radius:6px;text-align:center">
                        <div style="font-size:18px">🔀</div>
                        <div>反向代理</div>
                        <small id="wsp-mode" style="color:var(--text-dim);font-size:9px">HTTP 模式</small>
                    </div>
                    <div id="wsp-p2" style="flex:1;position:relative;height:30px;background:rgba(168,85,247,.05);border-radius:3px"></div>
                    <div style="text-align:center;min-width:60px"><div style="font-size:20px">🖥️</div><div>WS后端</div></div>
                </div>
                <div id="wsp-log" style="padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-family:var(--mono);font-size:10px;line-height:1.6;min-height:100px"></div>
            </div>
        `;
    }
    
    const log = $('wsp-log');
    const addLog = (txt, color) => {
        if (!log) return;
        const line = document.createElement('div');
        line.style.color = color;
        line.textContent = txt;
        log.appendChild(line);
        log.scrollTop = log.scrollHeight;
    };
    
    // 阶段1：Upgrade 握手
    State.setTimeout(() => {
        explain('① HTTP Upgrade 握手通过代理', 'info');
        codeHL([11, 13]);
        flyBall($('wsp-p1'), { dir: 'l2r', label: 'UP', color: 'var(--purple)', dur: '0.7s' });
        addLog('→ GET /ws HTTP/1.1', 'var(--purple)');
        addLog('→ Upgrade: websocket', 'var(--purple)');
    }, 500);
    
    State.setTimeout(() => {
        flyBall($('wsp-p2'), { dir: 'l2r', label: 'UP', color: 'var(--purple)', dur: '0.7s' });
        codeHL([12, 14]);
        addLog('代理转发 Upgrade（保留头部）', 'var(--text-dim)');
    }, 1500);
    
    State.setTimeout(() => {
        flyBall($('wsp-p2'), { dir: 'r2l', label: '101', color: 'var(--green)', dur: '0.7s' });
        flyBall($('wsp-p1'), { dir: 'r2l', label: '101', color: 'var(--green)', dur: '0.7s' });
        addLog('← 101 Switching Protocols', 'var(--green)');
        codeHL(15);
        if ($('wsp-mode')) { $('wsp-mode').textContent = 'WebSocket 隧道'; $('wsp-mode').style.color = 'var(--green)'; }
        explain('✓ 升级成功，TCP 通道变为透明 WS 隧道', 'success');
    }, 2500);
    
    // 阶段2：双向消息
    State.setTimeout(() => {
        explain('② 代理保持连接，透明转发双向消息', 'info');
        codeHL(12);
    }, 3500);
    
    [1,2,3].forEach(i => {
        State.setTimeout(() => {
            flyBall($('wsp-p1'), { dir: 'l2r', label: '💬', color: 'var(--blue)', dur: '0.5s' });
            State.setTimeout(() => flyBall($('wsp-p2'), { dir: 'l2r', label: '💬', color: 'var(--blue)', dur: '0.5s' }), 500);
            codeHL(11);
            addLog(`客户端 → 后端: 消息 ${i}`, 'var(--blue)');
        }, 4000 + i * 1200);
        
        State.setTimeout(() => {
            flyBall($('wsp-p2'), { dir: 'r2l', label: '💬', color: 'var(--green)', dur: '0.5s' });
            State.setTimeout(() => flyBall($('wsp-p1'), { dir: 'r2l', label: '💬', color: 'var(--green)', dur: '0.5s' }), 500);
            codeHL(11);
            addLog(`后端 → 客户端: 响应 ${i}`, 'var(--green)');
        }, 4600 + i * 1200);
    });
    
    State.setTimeout(() => {
        explain('💡 必须设置 Upgrade/Connection 头', 'warn');
        codeHL([14, 15]);
        explain('💡 必须调大 proxy_read_timeout（默认 60s 太短）', 'warn');
        codeHL(16);
        State.setRunning('proxy', false);
    }, 9500);
};

// ==================== 第7章：实战案例 ====================
