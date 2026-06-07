/**
 * 模块7 · 架构 —— 主面板模拟器
 *
 * 由单文件 simulators.js 按模块拆分而来；Simulators 容器在 simulators-common.js 定义。
 * 约定：定时器用 State.setTimeout/State.setInterval；DOM 访问用 if($(...)) 防御；
 *       结尾必须 State.setRunning(模块ID, false)。
 */

// 无状态
Simulators.stateless = function(concurrency) {
    const { explain, State, $, flyBall } = Utils;
    explain(`===== 无状态架构 =====`, 'info');
    codeHL(1); // 无状态架构：会话存外部
    
    const target = $('arch-visual') || $('dynamic-visual');
    if (target) {
        target.innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:10px;font-size:11px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">👥</div><div>客户端</div></div>
                    <div id="ss-pipe1" style="flex:1;position:relative;height:40px;background:rgba(0,229,255,.05);border-radius:4px"></div>
                    <div style="display:flex;flex-direction:column;gap:4px">
                        <div id="ss-srv-1" style="padding:6px 12px;background:rgba(34,197,94,.1);border:1px solid var(--green);border-radius:4px;font-size:11px;text-align:center">🖥️ 实例1</div>
                        <div id="ss-srv-2" style="padding:6px 12px;background:rgba(34,197,94,.1);border:1px solid var(--green);border-radius:4px;font-size:11px;text-align:center">🖥️ 实例2</div>
                        <div id="ss-srv-3" style="padding:6px 12px;background:rgba(34,197,94,.1);border:1px solid var(--green);border-radius:4px;font-size:11px;text-align:center">🖥️ 实例3</div>
                    </div>
                    <div id="ss-pipe2" style="flex:1;position:relative;height:40px;background:rgba(168,85,247,.05);border-radius:4px"></div>
                    <div style="text-align:center;min-width:80px"><div style="font-size:24px">💾</div><div>外部存储</div><small style="color:var(--text-dim);font-size:9px">Redis/DB</small></div>
                </div>
                <div id="ss-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px">每个请求独立处理...</div>
            </div>
        `;
    }
    
    const setStatus = t => { if($('ss-status')) $('ss-status').textContent = t; };
    let counts = [0, 0, 0];
    
    let i = 0;
    const total = Math.min(concurrency, 15);
    const interval = State.setInterval(() => {
        if (++i > total) {
            clearInterval(interval);
            setStatus(`✓ 处理完 ${total} 请求，无状态保留，可任意扩展`);
            codeHL([14, 15]); // ⑤ 实例可任意增减
            explain('优势：易水平扩展、易故障恢复、负载均衡简单', 'success');
            State.setRunning('arch', false);
            return;
        }
        const target = Math.floor(Math.random() * 3);
        counts[target]++;
        codeHL([5, 6]); // ② 负载均衡转发到任意实例
        flyBall($('ss-pipe1'), { dir: 'l2r', label: `R${i}`, color: 'var(--blue)', dur: '0.7s', top: `${target * 30 + 5}%` });
        State.setTimeout(() => {
            $(`ss-srv-${target+1}`)?.classList.add('blink');
            State.setTimeout(() => $(`ss-srv-${target+1}`)?.classList.remove('blink'), 300);
            // 服务实例从外部存储取数据
            codeHL([7, 8]); // ③ 从外部存储读会话/数据
            flyBall($('ss-pipe2'), { dir: 'l2r', label: '?', color: 'var(--purple)', dur: '0.5s', top: `${target * 30 + 5}%` });
        }, 700);
        setStatus(`请求 ${i} → 实例${target+1}（无会话），从外部存储读数据`);
    }, 700);
    
    State.setTimeout(() => { codeHL([3, 4]); explain('每个请求独立处理，会话存储在外部', 'info'); }, 500);
    State.setTimeout(() => { codeHL([11, 12]); explain('任意实例都能处理任意请求', 'success'); }, 2000);
};

// 有状态
Simulators.stateful = function(concurrency) {
    const { explain, State, $, flyBall } = Utils;
    explain(`===== 有状态架构 =====`, 'info');
    codeHL([1, 2]); // 有状态架构：会话存本机内存
    
    const target = $('arch-visual') || $('dynamic-visual');
    if (target) {
        target.innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:10px;font-size:11px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">👥</div><div>客户端</div></div>
                    <div id="sf-pipe" style="flex:1;position:relative;height:60px;background:rgba(168,85,247,.05);border-radius:4px"></div>
                    <div style="display:flex;flex-direction:column;gap:6px;min-width:140px">
                        <div id="sf-srv-1" style="padding:8px;background:rgba(168,85,247,.1);border:1px solid var(--purple);border-radius:4px;font-size:10px;text-align:center">
                            🖥️ 实例1<br>
                            <small id="sf-s1-mem" style="color:var(--yellow);font-size:9px">会话: -</small>
                        </div>
                        <div id="sf-srv-2" style="padding:8px;background:rgba(168,85,247,.1);border:1px solid var(--purple);border-radius:4px;font-size:10px;text-align:center">
                            🖥️ 实例2<br>
                            <small id="sf-s2-mem" style="color:var(--yellow);font-size:9px">会话: -</small>
                        </div>
                    </div>
                </div>
                <div id="sf-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px"></div>
            </div>
        `;
    }
    
    const setStatus = t => { if($('sf-status')) $('sf-status').textContent = t; };
    const sessions = [new Set(), new Set()];
    
    let i = 0;
    const totalReq = Math.min(concurrency, 12);
    const intv = State.setInterval(() => {
        if (++i > totalReq) {
            clearInterval(intv);
            setStatus(`✓ 共 ${sessions[0].size + sessions[1].size} 个会话被缓存`);
            explain('优势：本地缓存命中快、低延迟', 'success');
            codeHL(16); // ⑤ 崩溃丢失会话
            explain('劣势：扩展难、需会话粘性、故障恢复复杂', 'warn');
            State.setRunning('arch', false);
            return;
        }
        // 用户ID决定路由（模拟会话粘性）
        const userId = Math.floor(Math.random() * 6) + 1;
        const target = userId % 2;
        const isHit = sessions[target].has(userId);
        sessions[target].add(userId);
        
        codeHL([4, 5, 6]); // ① 取会话标识 ② 会话粘性路由
        flyBall($('sf-pipe'), { dir: 'l2r', label: `U${userId}`, color: isHit ? 'var(--green)' : 'var(--yellow)', dur: '0.8s', top: `${target * 50 + 10}%` });
        State.setTimeout(() => {
            $(`sf-srv-${target+1}`)?.classList.add('blink');
            $(`sf-s${target+1}-mem`).textContent = `会话: ${sessions[target].size}个`;
            codeHL(isHit ? [7, 8, 9] : [11, 12, 13]); // ③ 命中返回 / ④ 未命中创建并缓存
            State.setTimeout(() => $(`sf-srv-${target+1}`)?.classList.remove('blink'), 300);
        }, 800);
        
        setStatus(isHit ? `用户 U${userId} → 实例${target+1} ✓ 缓存命中` : `用户 U${userId} → 实例${target+1} 创建新会话`);
        explain(isHit ? `U${userId}: 命中本地会话` : `U${userId}: 创建新会话`, isHit ? 'success' : 'warn');
    }, 800);
};

// Sidecar
Simulators.sidecar = function() {
    const { explain, State, $, flyBall } = Utils;
    explain('===== Sidecar 模式 =====', 'info');
    
    const target = $('arch-visual') || $('dynamic-visual');
    if (target) {
        target.innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:10px;font-size:11px;margin-bottom:10px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:20px">📱</div><div>外部</div></div>
                    <div id="sc-pipe-in" style="flex:1;position:relative;height:30px;background:rgba(0,229,255,.05);border-radius:4px"></div>
                    <div id="sc-pod" style="border:2px dashed var(--text-dim);border-radius:8px;padding:10px;display:flex;gap:6px;align-items:center">
                        <div id="sc-app" style="padding:8px 12px;background:rgba(0,229,255,.1);border:1px solid var(--blue);border-radius:4px;text-align:center;font-size:11px">
                            <div style="font-size:18px">🖥️</div>
                            <div>主应用</div>
                        </div>
                        <div id="sc-mid" style="position:relative;width:30px;height:20px;background:rgba(255,255,255,.03);border-radius:3px"></div>
                        <div id="sc-side" style="padding:8px 12px;background:rgba(168,85,247,.1);border:1px solid var(--purple);border-radius:4px;text-align:center;font-size:11px">
                            <div style="font-size:18px">🚗</div>
                            <div>Sidecar</div>
                        </div>
                    </div>
                </div>
                <div id="sc-log" style="padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-family:var(--mono);font-size:10px;line-height:1.6;min-height:80px"></div>
            </div>
        `;
    }
    
    const log = $('sc-log');
    const addLog = (txt, color) => {
        if (!log) return;
        const line = document.createElement('div');
        line.style.color = color;
        line.textContent = txt;
        log.appendChild(line);
    };
    
    State.setTimeout(() => {
        explain('① 外部请求到达 Pod，先经过 Sidecar', 'info');
        codeHL(7); // 边车代理接收入站请求
        flyBall($('sc-pipe-in'), { dir: 'l2r', label: 'REQ', color: 'var(--blue)', dur: '0.8s' });
    }, 500);
    
    State.setTimeout(() => {
        $('sc-side')?.classList.add('blink');
        State.setTimeout(() => $('sc-side')?.classList.remove('blink'), 600);
        codeHL([8, 9, 10]); // ① mTLS 认证 / 注入追踪ID / 记录日志
        addLog('[Sidecar] 接收请求', 'var(--purple)');
        addLog('[Sidecar] mTLS认证 ✓', 'var(--purple)');
        addLog('[Sidecar] 添加追踪ID: trace-abc123', 'var(--purple)');
        addLog('[Sidecar] 记录访问日志', 'var(--purple)');
    }, 1500);
    
    State.setTimeout(() => {
        explain('② Sidecar 转发给主应用', 'info');
        codeHL(11); // ② 转发给主应用
        flyBall($('sc-mid'), { dir: 'r2l', label: 'REQ', color: 'var(--blue)', dur: '0.5s' });
    }, 3000);
    
    State.setTimeout(() => {
        $('sc-app')?.classList.add('blink');
        State.setTimeout(() => $('sc-app')?.classList.remove('blink'), 600);
        codeHL([3, 4]); // 主应用只写纯业务逻辑
        addLog('[App] 处理业务逻辑', 'var(--blue)');
        addLog('[App] 查询数据库', 'var(--blue)');
    }, 3700);
    
    State.setTimeout(() => {
        explain('③ 响应回流，Sidecar 添加监控指标', 'info');
        codeHL(12); // ③ 出站记录指标
        flyBall($('sc-mid'), { dir: 'l2r', label: 'RES', color: 'var(--green)', dur: '0.5s' });
    }, 5000);
    
    State.setTimeout(() => {
        codeHL([12, 13]); // 记录指标并返回响应
        addLog('[Sidecar] 记录指标: latency=42ms', 'var(--green)');
        addLog('[Sidecar] 返回响应', 'var(--green)');
        flyBall($('sc-pipe-in'), { dir: 'r2l', label: 'RES', color: 'var(--green)', dur: '0.8s' });
    }, 5700);
    
    State.setTimeout(() => {
        codeHL([2, 5]); // 主应用专注业务，边车处理基础设施
        explain('✓ 主应用专注业务逻辑，Sidecar处理基础设施', 'success');
        explain('应用：Istio Envoy、Linkerd、Dapr', 'success');
        State.setRunning('arch', false);
    }, 7500);
};

// 进程线程
Simulators.processThread = function() {
    const { explain, State, $, flyBall } = Utils;
    explain('===== 进程 vs 线程 vs 事件循环 =====', 'info');
    
    const target = $('arch-visual') || $('dynamic-visual');
    if (target) {
        target.innerHTML = `
            <div style="padding:12px;width:100%;font-size:11px">
                <!-- 进程模型 -->
                <div style="margin-bottom:14px">
                    <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
                        <span style="font-weight:bold;color:var(--blue);min-width:80px">进程模型</span>
                        <small style="color:var(--text-dim)">Nginx Master+Workers</small>
                    </div>
                    <div style="display:flex;gap:6px">
                        ${[1,2,3].map(i => `
                            <div id="pt-p${i}" style="padding:6px 10px;background:rgba(0,229,255,.08);border:1px solid var(--blue);border-radius:4px;text-align:center;flex:1">
                                <div>P${i}</div>
                                <small style="color:var(--green);font-size:9px">独立内存</small>
                                <div id="pt-p${i}-load" style="height:4px;background:#222;border-radius:2px;margin-top:3px"><div style="height:100%;width:0%;background:var(--blue);transition:width .3s"></div></div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <!-- 线程模型 -->
                <div style="margin-bottom:14px">
                    <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
                        <span style="font-weight:bold;color:var(--purple);min-width:80px">线程模型</span>
                        <small style="color:var(--text-dim)">Apache Worker / Java</small>
                    </div>
                    <div style="border:1px dashed var(--purple);padding:6px;border-radius:4px;display:flex;gap:4px;flex-wrap:wrap">
                        ${[1,2,3,4,5,6].map(i => `
                            <div id="pt-t${i}" style="padding:4px 8px;background:rgba(168,85,247,.08);border:1px solid var(--purple);border-radius:3px;font-size:10px">T${i}</div>
                        `).join('')}
                        <small style="color:var(--yellow);font-size:9px;align-self:center">↑ 共享内存</small>
                    </div>
                </div>
                <!-- 事件循环 -->
                <div>
                    <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
                        <span style="font-weight:bold;color:var(--green);min-width:80px">事件循环</span>
                        <small style="color:var(--text-dim)">Node.js / Redis</small>
                    </div>
                    <div style="display:flex;align-items:center;gap:8px">
                        <div id="pt-loop" style="padding:8px 14px;background:rgba(34,197,94,.08);border:1px solid var(--green);border-radius:4px;text-align:center">
                            <span class="spin" style="display:inline-block">🔄</span> 单线程
                        </div>
                        <div id="pt-events" style="flex:1;position:relative;height:24px;background:rgba(34,197,94,.05);border-radius:3px"></div>
                    </div>
                </div>
            </div>
        `;
    }
    
    // 进程动画
    State.setTimeout(() => {
        explain('进程模型：每个进程独立内存，崩溃隔离', 'info');
        codeHL([3, 4, 5]); // 进程模型：fork 各自独立内存
        [1,2,3].forEach((i) => {
            State.setTimeout(() => {
                $(`pt-p${i}`)?.classList.add('blink');
                const fill = $(`pt-p${i}-load`)?.firstElementChild;
                if (fill) fill.style.width = `${30 + Math.random() * 50}%`;
                State.setTimeout(() => $(`pt-p${i}`)?.classList.remove('blink'), 400);
            }, i * 400);
        });
    }, 500);
    
    // 线程动画
    State.setTimeout(() => {
        explain('线程模型：共享内存，切换快，需要锁', 'info');
        codeHL([7, 8, 9, 10, 11, 12]); // 线程模型：共享内存加锁
        [1,2,3,4,5,6].forEach((i) => {
            State.setTimeout(() => {
                $(`pt-t${i}`)?.classList.add('blink');
                State.setTimeout(() => $(`pt-t${i}`)?.classList.remove('blink'), 300);
            }, i * 200);
        });
    }, 3000);
    
    // 事件循环
    State.setTimeout(() => {
        explain('事件循环：单线程+非阻塞I/O，无锁高并发', 'info');
        codeHL([15, 16, 17, 18]); // 事件循环：单线程非阻塞
        let n = 0;
        const intv = State.setInterval(() => {
            if (++n > 8) { clearInterval(intv); return; }
            flyBall($('pt-events'), { dir: 'l2r', label: 'E', color: 'var(--green)', dur: '0.6s' });
        }, 300);
    }, 5500);
    
    State.setTimeout(() => {
        explain('✓ 没有最好，只有最适合的模型', 'success');
        State.setRunning('arch', false);
    }, 9500);
};

// ==================== 负载均衡模拟器 ====================
