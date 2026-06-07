/**
 * 模块1 · 通信模式 —— 主面板模拟器
 *
 * 由单文件 simulators.js 按模块拆分而来；Simulators 容器在 simulators-common.js 定义。
 * 约定：定时器用 State.setTimeout/State.setInterval；DOM 访问用 if($(...)) 防御；
 *       结尾必须 State.setRunning(模块ID, false)。
 */

// 请求-响应
Simulators.requestResponse = function(latency) {
    const { $, explain, createPacket, State } = Utils;
    explain('请求-响应模式开始：客户端准备发送请求', 'info');
    codeHL([4,5,6,7,8]);
    if ($('client-status')) { $('client-status').textContent = '发送中...'; $('client-status').style.color = 'var(--blue)'; }
    
    const req = createPacket('req', 'REQ');
    $('pipe-req')?.appendChild(req);
    explain('客户端发送请求包，包含请求头和请求体', 'info');
    codeHL(10);
    
    State.setTimeout(() => {
        req.remove();
        if ($('server-status')) { $('server-status').textContent = '处理中...'; $('server-status').style.color = 'var(--yellow)'; }
        explain('服务端收到请求，开始解析和处理', 'info');
        codeHL([12,13]);
        
        State.setTimeout(() => {
            explain('服务端处理完成，准备发送响应', 'success');
            codeHL(16);
            const res = createPacket('res', 'RES');
            $('pipe-res')?.appendChild(res);
            
            State.setTimeout(() => {
                res.remove();
                if ($('client-status')) { $('client-status').textContent = '完成'; $('client-status').style.color = 'var(--green)'; }
                if ($('server-status')) { $('server-status').textContent = '完成'; $('server-status').style.color = 'var(--green)'; }
                explain(`请求-响应完成，总耗时约 ${latency * 2}ms（双向网络延迟）`, 'success');
                codeHL(18);
                State.setRunning('comm', false);
            }, latency * 5);
        }, 500);
    }, latency * 5);
};

// 同步与异步
Simulators.syncAsync = function(latency) {
    const { $, explain, createPacket, State } = Utils;
    explain('===== 第一阶段：同步调用 =====', 'info');
    explain('同步：客户端发送请求 #1', 'info');
    codeHL(4);
    
    const req1 = createPacket('req', 'S1', 'var(--yellow)');
    $('pipe-req')?.appendChild(req1);
    
    State.setTimeout(() => {
        req1.remove();
        explain('同步：客户端阻塞等待，无法做其他事...', 'warn');
        codeHL(5);
        
        State.setTimeout(() => {
            const res1 = createPacket('res', 'R1', 'var(--yellow)');
            $('pipe-res')?.appendChild(res1);
            explain('同步：收到响应 #1，才能发起请求 #2', 'info');
            codeHL(6);
            
            State.setTimeout(() => {
                res1.remove();
                explain('===== 第二阶段：异步调用 =====', 'info');
                explain('异步：客户端连续发起 3 个请求，无需等待', 'success');
                codeHL([10,11]);
                
                [1, 2, 3].forEach((i, idx) => {
                    State.setTimeout(() => {
                        const req = createPacket('req', `A${i}`, 'var(--blue)');
                        $('pipe-req')?.appendChild(req);
                        explain(`异步：发起请求 #${i}（不阻塞）`, 'info');
                        codeHL(11);
                        
                        State.setTimeout(() => {
                            req.remove();
                            const res = createPacket('res', `A${i}`, 'var(--green)');
                            $('pipe-res')?.appendChild(res);
                            explain(`异步：回调收到响应 #${i}`, 'success');
                            codeHL([13,14]);
                            State.setTimeout(() => res.remove(), 800);
                        }, 1000 + Math.random() * 500);
                    }, idx * 200);
                });
                
                State.setTimeout(() => {
                    explain('异步完成！吞吐量大幅提升', 'success');
                    State.setRunning('comm', false);
                }, 3000);
            }, 600);
        }, 1000);
    }, 800);
};

// 推送
Simulators.push = function(latency, freq) {
    const { $, explain, createPacket, State } = Utils;
    explain('推送模式：服务端主动推送数据给客户端', 'info');
    explain('需要先建立长连接（如WebSocket）', 'info');
    codeHL([2,3,4,5]);
    
    let count = 0;
    const interval = State.setInterval(() => {
        if (++count > 5) { clearInterval(interval); State.setRunning('comm', false); return; }
        const p = createPacket('res', `D${count}`, 'var(--green)');
        $('pipe-res')?.appendChild(p);
        explain(`推送消息 #${count}：服务端主动发送数据`, 'success');
        codeHL([6,7,8]);
        State.setTimeout(() => p.remove(), 1000);
    }, 1000 / freq);
};

// 轮询
Simulators.polling = function(latency, freq) {
    const { $, explain, createPacket, State } = Utils;
    explain('轮询模式：客户端定时发送请求检查更新', 'info');
    explain(`轮询间隔：${Math.round(1000/freq)}ms，高频轮询会浪费带宽`, 'warn');
    codeHL(2);
    
    let count = 0;
    const interval = State.setInterval(() => {
        if (++count > 8) { clearInterval(interval); State.setRunning('comm', false); return; }
        const req = createPacket('req', '?', 'var(--text-dim)');
        $('pipe-req')?.appendChild(req);
        explain(`轮询 #${count}：有新消息吗？`, 'info');
        codeHL(3);
        
        State.setTimeout(() => {
            req.remove();
            const hasMsg = count === 5;
            const res = createPacket('res', hasMsg ? 'MSG!' : '空', hasMsg ? 'var(--green)' : 'var(--text-dim)');
            $('pipe-res')?.appendChild(res);
            explain(hasMsg ? '收到新消息！' : '无新消息（浪费一次请求）', hasMsg ? 'success' : 'warn');
            codeHL(hasMsg ? [4,5] : 7);
            State.setTimeout(() => res.remove(), 800);
        }, 600);
    }, 1000 / freq);
};

// 长轮询
Simulators.longPolling = function() {
    const { $, explain, createPacket, State } = Utils;
    explain('长轮询：请求保持连接直到有消息或超时', 'info');
    codeHL(2);
    
    const req = createPacket('req', 'WAIT', 'var(--yellow)');
    $('pipe-req')?.appendChild(req);
    explain('客户端发送请求，服务端暂不响应，等待消息产生...', 'info');
    codeHL(3);
    
    State.setTimeout(() => {
        explain('服务端有消息产生！（等待了2.5秒）', 'success');
        req.remove();
        const res = createPacket('res', 'MSG', 'var(--green)');
        $('pipe-res')?.appendChild(res);
        explain('返回消息，连接关闭。比普通轮询更高效。', 'success');
        codeHL(4);
        State.setTimeout(() => { res.remove(); State.setRunning('comm', false); }, 1000);
    }, 2500);
};

// SSE
Simulators.sse = function(latency, freq) {
    const { $, explain, createPacket, State } = Utils;
    explain('SSE（Server-Sent Events）：服务端单向推送事件流', 'info');
    explain('基于HTTP，客户端建立EventSource连接', 'info');
    codeHL([2,3]);
    
    let count = 0;
    const interval = State.setInterval(() => {
        if (++count > 5) { clearInterval(interval); State.setRunning('comm', false); return; }
        const e = createPacket('res', `E${count}`, 'var(--purple)');
        $('pipe-res')?.appendChild(e);
        explain(`SSE事件 #${count}：data: { message: "更新${count}" }`, 'success');
        codeHL([9,10]);
        State.setTimeout(() => e.remove(), 800);
    }, 1000 / freq);
};

// 发布订阅
Simulators.pubsub = function() {
    const { $, explain, createPacket, State } = Utils;
    explain('发布订阅模式：通过消息代理解耦发布者和订阅者', 'info');
    codeHL(2);
    
    const pub = createPacket('req', 'PUB', 'var(--pink)');
    $('pipe-req')?.appendChild(pub);
    explain('发布者 → 消息代理：发布消息到 topic "updates"', 'info');
    codeHL(2);
    
    State.setTimeout(() => {
        pub.remove();
        explain('消息代理存储消息，查找订阅者...', 'info');
        codeHL([4,5]);
        let sub = 0;
        const interval = State.setInterval(() => {
            if (++sub > 3) { clearInterval(interval); State.setRunning('comm', false); return; }
            const s = createPacket('res', `S${sub}`, 'var(--blue)');
            $('pipe-res')?.appendChild(s);
            explain(`消息代理 → 订阅者${sub}：推送消息`, 'success');
            codeHL([6,7,8]);
            State.setTimeout(() => s.remove(), 500);
        }, 400);
    }, 800);
};

// ==================== 协议栈模拟器 ====================

// 多路复用/解复用 动画版
Simulators.multiplexingDemo = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 多路复用 vs 解复用 =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:6px;font-size:11px;margin-bottom:10px">
                    <div>
                        <div style="font-size:9px;color:var(--text-dim);margin-bottom:3px">3 个数据流</div>
                        <div style="display:flex;flex-direction:column;gap:3px">
                            <div id="mp-s1" style="padding:5px 8px;background:rgba(0,229,255,.15);border-radius:3px">Stream A</div>
                            <div id="mp-s2" style="padding:5px 8px;background:rgba(34,197,94,.15);border-radius:3px">Stream B</div>
                            <div id="mp-s3" style="padding:5px 8px;background:rgba(168,85,247,.15);border-radius:3px">Stream C</div>
                        </div>
                    </div>
                    <div id="mp-mux" style="font-size:14px;color:var(--yellow);text-align:center">MUX<br>→</div>
                    <div style="flex:1">
                        <div style="font-size:9px;color:var(--text-dim);margin-bottom:3px">单一连接</div>
                        <div id="mp-pipe" style="position:relative;height:60px;background:rgba(234,179,8,.08);border:1px solid var(--yellow);border-radius:6px"></div>
                    </div>
                    <div id="mp-demux" style="font-size:14px;color:var(--green);text-align:center">DEMUX<br>→</div>
                    <div>
                        <div style="font-size:9px;color:var(--text-dim);margin-bottom:3px">还原</div>
                        <div style="display:flex;flex-direction:column;gap:3px">
                            <div id="mp-r1" style="padding:5px 8px;background:rgba(0,229,255,.05);border-radius:3px;opacity:0.4">Stream A</div>
                            <div id="mp-r2" style="padding:5px 8px;background:rgba(34,197,94,.05);border-radius:3px;opacity:0.4">Stream B</div>
                            <div id="mp-r3" style="padding:5px 8px;background:rgba(168,85,247,.05);border-radius:3px;opacity:0.4">Stream C</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    State.setTimeout(() => explain('多路复用：3个流通过同一条连接传输', 'info'), 500);
    
    const colors = ['var(--blue)', 'var(--green)', 'var(--purple)'];
    let recv = [0, 0, 0];
    
    for (let i = 0; i < 9; i++) {
        State.setTimeout(() => {
            const s = i % 3;
            $(`mp-s${s+1}`)?.classList.add('blink');
            State.setTimeout(() => $(`mp-s${s+1}`)?.classList.remove('blink'), 300);
            flyBall($('mp-pipe'), { dir: 'l2r', label: ['A','B','C'][s], color: colors[s], dur: '1.2s', top: `${s * 33 + 5}%` });
            codeHL([3,4]);
            
            State.setTimeout(() => {
                recv[s]++;
                $(`mp-r${s+1}`).style.opacity = '1';
                $(`mp-r${s+1}`)?.classList.add('blink');
                State.setTimeout(() => $(`mp-r${s+1}`)?.classList.remove('blink'), 300);
                codeHL([8,9]);
            }, 1200);
        }, 1000 + i * 300);
    }
    
    State.setTimeout(() => explain('优点：减少连接开销、避免队头阻塞', 'success'), 1500);
    State.setTimeout(() => explain('应用：HTTP/2 流复用、QUIC、TCP 端口', 'info'), 3500);
    State.setTimeout(() => explain('反向应用：连接池（多请求复用一组连接）', 'info'), 5000);
    State.setTimeout(() => { explain('✓ 演示完成', 'success'); State.setRunning('comm', false); }, 7000);
};

// ==================== 安全模拟器 ====================
