/**
 * 模块9 · 实战案例 —— 主面板模拟器
 *
 * 由单文件 simulators.js 按模块拆分而来；Simulators 容器在 simulators-common.js 定义。
 * 约定：定时器用 State.setTimeout/State.setInterval；DOM 访问用 if($(...)) 防御；
 *       结尾必须 State.setRunning(模块ID, false)。
 */

// ChatGPT 的 SSE
Simulators.chatgptSse = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== ChatGPT 的 SSE 流式输出 =====', 'info');
    codeHL([3,4,5,6]);
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;font-size:11px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">📱</div><div>客户端</div></div>
                    <div id="sse-pipe" style="flex:1;position:relative;height:30px;background:rgba(168,85,247,.05);border-radius:4px"></div>
                    <div style="text-align:center;min-width:60px"><div style="font-size:24px">🤖</div><div>ChatGPT</div></div>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                    <div style="padding:10px;background:rgba(0,0,0,.3);border-radius:6px">
                        <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">📤 服务端推送（每个token一个事件）</div>
                        <div id="sse-events" style="font-family:var(--mono);font-size:10px;line-height:1.6;max-height:120px;overflow-y:auto"></div>
                    </div>
                    <div style="padding:10px;background:rgba(34,197,94,.05);border:1px dashed var(--green);border-radius:6px">
                        <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">📺 客户端实时显示</div>
                        <div id="chat-output" style="font-family:var(--mono);font-size:13px;line-height:1.5;min-height:80px;color:var(--green)"></div>
                    </div>
                </div>
            </div>
        `;
    }
    
    explain('用户问"你好"，ChatGPT 模型逐token生成回答', 'info');
    
    const tokens = ['你', '好', '！', ' 我', '是', ' Chat', 'GPT', '，', '很', '高兴', '为你', '服务', '。'];
    const eventLog = $('sse-events');
    const out = $('chat-output');
    
    tokens.forEach((t, i) => {
        State.setTimeout(() => {
            // 飞行球动画
            flyBall($('sse-pipe'), { dir: 'r2l', label: 'E', color: 'var(--purple)', dur: '0.5s' });
            codeHL(7);
            
            // 服务端事件日志
            State.setTimeout(() => {
                if (eventLog) {
                    const line = document.createElement('div');
                    line.className = 'data-in';
                    line.style.color = 'var(--blue)';
                    line.textContent = `data: {"token":"${t}"}`;
                    eventLog.appendChild(line);
                    eventLog.scrollTop = eventLog.scrollHeight;
                }
                codeHL(8);
                // 客户端打字机效果
                if (out) out.textContent += t;
                codeHL([12,13,14]);
            }, 500);
        }, 800 + i * 400);
    });
    
    State.setTimeout(() => {
        if (eventLog) {
            const done = document.createElement('div');
            done.style.color = 'var(--green)';
            done.textContent = 'data: [DONE]';
            eventLog.appendChild(done);
        }
        codeHL(10);
        explain('每生成一个 token，立即推送一个 SSE 事件', 'info');
        explain('客户端实时渲染，给用户"打字机"效果', 'success');
    }, 800 + tokens.length * 400);
    
    State.setTimeout(() => explain('为什么用 SSE 而不是 WebSocket？', 'warn'), 800 + tokens.length * 400 + 1500);
    State.setTimeout(() => explain('  - SSE 单向就够了，更轻量', 'info'), 800 + tokens.length * 400 + 2500);
    State.setTimeout(() => explain('  - 自带断线重连（Last-Event-ID）', 'info'), 800 + tokens.length * 400 + 3500);
    State.setTimeout(() => explain('  - 基于 HTTP，对代理/CDN 友好', 'info'), 800 + tokens.length * 400 + 4500);
    State.setTimeout(() => { explain('✓ 选对协议比用最新的更重要', 'success'); State.setRunning('cases', false); }, 800 + tokens.length * 400 + 5500);
};

// 请求的完整旅程
Simulators.requestJourney = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 请求的完整旅程 =====', 'info');
    
    const stages = [
        { n: '①', name: 'URL 解析', t: '浏览器解析 https://example.com/path', from: '浏览器', to: '内部', color: 'var(--blue)' },
        { n: '②', name: 'DNS 查询', t: '查询 example.com 的 IP（缓存→递归查询）', from: '客户端', to: 'DNS服务器', color: 'var(--blue)' },
        { n: '③', name: 'TCP 握手', t: '与 IP 建立 TCP 连接（3-way）', from: '客户端', to: '服务器IP', color: 'var(--green)' },
        { n: '④', name: 'TLS 握手', t: '协商加密参数，验证证书', from: '客户端', to: '服务器IP', color: 'var(--purple)' },
        { n: '⑤', name: 'HTTP 请求', t: '发送 GET /path HTTP/2', from: '客户端', to: '服务器', color: 'var(--yellow)' },
        { n: '⑥', name: 'CDN 处理', t: 'CDN 节点查缓存或回源', from: 'CDN边缘', to: 'CDN', color: 'var(--yellow)' },
        { n: '⑦', name: '反向代理', t: 'Nginx 路由到后端集群', from: 'Nginx', to: '应用集群', color: 'var(--pink)' },
        { n: '⑧', name: '应用处理', t: '后端业务逻辑、查询数据库', from: '应用', to: '数据库', color: 'var(--pink)' },
        { n: '⑨', name: '响应返回', t: '数据流回客户端，浏览器渲染', from: '客户端', to: '渲染', color: 'var(--green)' }
    ];
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%;font-size:11px">
                <div id="rj-pipe" style="position:relative;height:30px;background:rgba(0,229,255,.05);border-radius:4px;margin-bottom:10px"></div>
                <div id="rj-flow" style="display:flex;flex-direction:column;gap:3px">
                    ${stages.map((s, i) => `
                        <div id="rj-${i}" style="display:flex;align-items:center;gap:8px;padding:5px 10px;background:rgba(0,0,0,.2);border-radius:3px;border-left:3px solid ${s.color};opacity:0.4;transition:all 0.3s">
                            <span style="font-weight:bold;color:${s.color};min-width:80px;font-size:11px">${s.n} ${s.name}</span>
                            <span style="font-size:10px;color:var(--text-dim);flex:1">${s.t}</span>
                            <span id="rj-${i}-time" style="font-family:var(--mono);font-size:9px;color:var(--text-muted);min-width:60px;text-align:right">- ms</span>
                        </div>
                    `).join('')}
                </div>
                <div id="rj-total" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px;text-align:center;font-family:var(--mono)">
                    总耗时: <span id="rj-total-ms" style="color:var(--green)">0</span> ms
                </div>
            </div>
        `;
    }
    
    let total = 0;
    const stageTimes = [10, 50, 100, 80, 30, 20, 5, 150, 50];
    const hl = [
        () => codeHL(3), () => codeHL(4), () => codeHL(5),
        () => codeHL(6), () => codeHL(7), () => codeHL(8),
        () => codeHL(9), () => codeHL(10), () => codeHL(11)
    ];
    
    stages.forEach((s, i) => {
        State.setTimeout(() => {
            const el = $(`rj-${i}`);
            if (el) {
                el.style.opacity = '1';
                el.style.background = `${s.color.replace('var(--','rgba(').replace(')','/0.1)')}`;
                el.classList.add('blink');
                State.setTimeout(() => el?.classList.remove('blink'), 600);
            }
            flyBall($('rj-pipe'), { dir: 'l2r', label: s.n, color: s.color, dur: '0.7s' });
            hl[i]();
            total += stageTimes[i];
            $(`rj-${i}-time`).textContent = `${stageTimes[i]} ms`;
            $('rj-total-ms').textContent = total;
            explain(`${s.n} ${s.name}: ${s.t} (~${stageTimes[i]}ms)`, 'info');
        }, i * 1000 + 500);
    });
    
    State.setTimeout(() => {
        explain('✓ 一次请求 ~500ms，每一步都可能成为瓶颈', 'success');
        explain('优化重点：DNS缓存、长连接、CDN、HTTP/2、缓存、SQL索引', 'success');
        State.setRunning('cases', false);
    }, stages.length * 1000 + 1000);
};

// JWT
Simulators.jwt = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== JSON Web Token (JWT) =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%;font-size:11px">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
                    <div style="text-align:center;min-width:60px"><div style="font-size:20px">📱</div><div>客户端</div></div>
                    <div id="jwt-pipe" style="flex:1;position:relative;height:30px;background:rgba(168,85,247,.05);border-radius:3px"></div>
                    <div style="text-align:center;min-width:60px"><div style="font-size:20px">🖥️</div><div>服务端</div></div>
                </div>
                <div style="font-family:var(--mono);font-size:10px;line-height:1.6;margin-bottom:8px">
                    <div id="jwt-token" style="padding:6px;background:rgba(0,0,0,.3);border-radius:3px;word-break:break-all;min-height:40px">Token: 待生成...</div>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:8px">
                    <div id="jwt-h" style="padding:6px;background:rgba(0,229,255,.05);border:1px solid var(--blue);border-radius:3px;text-align:center;opacity:0.4">
                        <div style="font-size:10px;color:var(--blue);font-weight:bold">Header</div>
                        <div id="jwt-h-content" style="font-family:var(--mono);font-size:9px;color:var(--text-dim);min-height:30px"></div>
                    </div>
                    <div id="jwt-p" style="padding:6px;background:rgba(168,85,247,.05);border:1px solid var(--purple);border-radius:3px;text-align:center;opacity:0.4">
                        <div style="font-size:10px;color:var(--purple);font-weight:bold">Payload</div>
                        <div id="jwt-p-content" style="font-family:var(--mono);font-size:9px;color:var(--text-dim);min-height:30px"></div>
                    </div>
                    <div id="jwt-s" style="padding:6px;background:rgba(34,197,94,.05);border:1px solid var(--green);border-radius:3px;text-align:center;opacity:0.4">
                        <div style="font-size:10px;color:var(--green);font-weight:bold">Signature</div>
                        <div id="jwt-s-content" style="font-family:var(--mono);font-size:9px;color:var(--text-dim);min-height:30px"></div>
                    </div>
                </div>
                <div id="jwt-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px"></div>
            </div>
        `;
    }
    
    const setStatus = t => { if($('jwt-status')) $('jwt-status').textContent = t; };
    
    // 1. 生成 Header
    State.setTimeout(() => {
        $('jwt-h').style.opacity = '1';
        $('jwt-h')?.classList.add('blink');
        $('jwt-h-content').textContent = '{"alg":"HS256","typ":"JWT"}';
        explain('① 构建 Header：声明算法 HS256', 'info');
        codeHL(3);
        setStatus('① Header: 加密算法声明');
        State.setTimeout(() => $('jwt-h')?.classList.remove('blink'), 600);
    }, 500);
    
    // 2. 生成 Payload
    State.setTimeout(() => {
        $('jwt-p').style.opacity = '1';
        $('jwt-p')?.classList.add('blink');
        $('jwt-p-content').textContent = '{"user_id":123,"exp":...}';
        explain('② 构建 Payload：用户信息+过期时间', 'info');
        codeHL(4);
        setStatus('② Payload: 用户身份信息（不加密！）');
        State.setTimeout(() => $('jwt-p')?.classList.remove('blink'), 600);
    }, 1700);
    
    // 3. 签名
    State.setTimeout(() => {
        $('jwt-s').style.opacity = '1';
        $('jwt-s')?.classList.add('blink');
        $('jwt-s-content').textContent = 'HMAC(h.p, secret)';
        explain('③ 用密钥对 Header.Payload 签名', 'info');
        codeHL(6);
        setStatus('③ Signature: 服务端用密钥签名，防篡改');
        State.setTimeout(() => $('jwt-s')?.classList.remove('blink'), 600);
    }, 2900);
    
    // 4. 拼接 Token
    State.setTimeout(() => {
        if ($('jwt-token')) $('jwt-token').textContent = 'eyJhbGc...eyJ1c2VyX2lk...HMAChash';
        flyBall($('jwt-pipe'), { dir: 'r2l', label: 'JWT', color: 'var(--green)', dur: '0.8s' });
        codeHL(7);
        explain('④ 服务端发送 Token 给客户端', 'success');
    }, 4200);
    
    // 5. 客户端带 Token 请求
    State.setTimeout(() => {
        flyBall($('jwt-pipe'), { dir: 'l2r', label: 'JWT', color: 'var(--blue)', dur: '0.8s' });
        codeHL(9);
        explain('⑤ 客户端在后续请求中带上 Token', 'info');
        setStatus('⑤ Authorization: Bearer eyJ...');
    }, 5500);
    
    // 6. 服务端验签
    State.setTimeout(() => {
        codeHL([11,12,13]);
        explain('⑥ 服务端用同一密钥验签 → 信任请求', 'success');
        setStatus('✓ 无需查询数据库，验签通过即可识别用户');
        explain('💡 优点：无状态、跨服务、自包含', 'success');
        explain('💡 缺点：无法主动撤销、Payload不加密', 'warn');
        State.setRunning('cases', false);
    }, 6800);
};

// SELECT COUNT 性能
Simulators.selectCount = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== SELECT COUNT(*) 性能陷阱 =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%;font-size:11px">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">
                    <!-- MyISAM -->
                    <div style="padding:10px;background:rgba(34,197,94,.05);border:1px solid var(--green);border-radius:6px">
                        <div style="font-weight:bold;color:var(--green);text-align:center;margin-bottom:6px">MyISAM</div>
                        <div style="font-family:var(--mono);font-size:10px;line-height:1.6">
                            <div>SELECT COUNT(*)</div>
                            <div id="myi-action" style="color:var(--text-dim)">→ 直接读元数据</div>
                            <div>表元数据存储行数</div>
                        </div>
                        <div id="myi-progress" style="height:16px;background:#222;border-radius:3px;margin-top:6px;position:relative;overflow:hidden">
                            <div id="myi-bar" style="height:100%;width:0%;background:var(--green);transition:width .3s"></div>
                            <span style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:9px;color:#fff" id="myi-time">--</span>
                        </div>
                    </div>
                    <!-- InnoDB -->
                    <div style="padding:10px;background:rgba(239,68,68,.05);border:1px solid var(--red);border-radius:6px">
                        <div style="font-weight:bold;color:var(--red);text-align:center;margin-bottom:6px">InnoDB（默认）</div>
                        <div style="font-family:var(--mono);font-size:10px;line-height:1.6">
                            <div>SELECT COUNT(*)</div>
                            <div id="inn-action" style="color:var(--text-dim)">→ 全表扫描</div>
                            <div>MVCC 需检查可见性</div>
                        </div>
                        <div id="inn-progress" style="height:16px;background:#222;border-radius:3px;margin-top:6px;position:relative;overflow:hidden">
                            <div id="inn-bar" style="height:100%;width:0%;background:var(--red);transition:width .1s"></div>
                            <span style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:9px;color:#fff" id="inn-time">--</span>
                        </div>
                    </div>
                </div>
                <div id="cnt-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px;line-height:1.6"></div>
            </div>
        `;
    }
    
    const setStatus = t => { if($('cnt-status')) $('cnt-status').innerHTML = t; };
    
    // MyISAM: 瞬间完成
    State.setTimeout(() => {
        explain('查询 1000 万行的表 SELECT COUNT(*)', 'info');
        codeHL([2,3]);
        $('myi-bar').style.width = '100%';
        $('myi-time').textContent = '0.001s';
        $('myi-action').textContent = '✓ O(1) 元数据查询';
        $('myi-action').style.color = 'var(--green)';
    }, 500);
    
    // InnoDB: 渐进式增长
    State.setTimeout(() => {
        $('inn-action').textContent = '⏳ 开始全表扫描...';
        $('inn-action').style.color = 'var(--red)';
        codeHL([4,5]);
        let progress = 0;
        const intv = State.setInterval(() => {
            progress += 2;
            $('inn-bar').style.width = progress + '%';
            $('inn-time').textContent = `${(progress * 0.1).toFixed(1)}s`;
            if (progress >= 100) {
                clearInterval(intv);
                $('inn-action').textContent = '✗ 10秒+ 才完成';
            }
        }, 100);
    }, 1500);
    
    State.setTimeout(() => {
        codeHL(6);
        setStatus('💡 InnoDB 慢的原因：MVCC 让不同事务看到不同版本，必须扫描每行判断可见性');
        explain('💡 1000 万行 → 全表扫描可能 10秒+', 'error');
    }, 4000);
    
    State.setTimeout(() => {
        codeHL([8,10,11]);
        setStatus(`<strong>优化方案：</strong><br>
            1. Redis 缓存计数<br>
            2. 触发器维护 count 表<br>
            3. 估算（SHOW TABLE STATUS）<br>
            4. 只 COUNT 索引列：COUNT(id)`);
        explain('✓ 大表慎用 COUNT(*)', 'success');
        State.setRunning('cases', false);
    }, 6500);
};
