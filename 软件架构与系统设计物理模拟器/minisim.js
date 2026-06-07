/**
 * 小模拟器集合（前置知识用）
 * 21个交互式动画模拟器，函数名与 data.js PREREQUISITE_DATA 的 sim 字段一致
 */

const MiniSimulators = {};

function miniWrap(html, actions = '') {
    return `<div class="mini-sim">${html}${actions ? `<div class="mini-actions">${actions}</div>` : ''}</div>`;
}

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

MiniSimulators.miniHttp = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            📡 <b>HTTP协议</b>：浏览器通过 HTTP 向服务器发送请求，服务器返回响应。最常见的方法是 GET（获取数据）和 POST（提交数据）。
        </p>
        <div class="mini-stage" style="display:flex;align-items:center;justify-content:space-between;padding:16px 20px">
            <div style="text-align:center">
                <div style="font-size:28px">🖥️</div>
                <div style="font-size:11px;color:var(--text-dim);margin-top:4px">浏览器</div>
                <div class="ms-client-status" style="font-size:10px;color:var(--text-muted);margin-top:2px">空闲</div>
            </div>
            <div class="ms-http-pipe" style="flex:1;margin:0 16px;position:relative;height:50px">
                <div style="position:absolute;top:20px;left:0;right:0;height:3px;background:rgba(255,255,255,0.08);border-radius:2px"></div>
                <div style="position:absolute;top:30px;left:0;right:0;height:3px;background:rgba(255,255,255,0.08);border-radius:2px"></div>
                <div style="position:absolute;top:8px;left:50%;transform:translateX(-50%);font-size:10px;color:var(--text-muted)">HTTP/1.1</div>
            </div>
            <div style="text-align:center">
                <div style="font-size:28px">🗄️</div>
                <div style="font-size:11px;color:var(--text-dim);margin-top:4px">服务器</div>
                <div class="ms-server-status" style="font-size:10px;color:var(--text-muted);margin-top:2px">监听中</div>
            </div>
        </div>
        <div class="mini-result">💡 点击下方按钮，观察 HTTP 请求-响应的完整过程</div>
    `, `<button class="btn-mini-action" data-run>▶ 发送 GET 请求</button>`);

    const stage = container.querySelector('.mini-stage');
    const pipe = container.querySelector('.ms-http-pipe');
    const result = container.querySelector('.mini-result');
    const clientSt = container.querySelector('.ms-client-status');
    const serverSt = container.querySelector('.ms-server-status');
    const btn = container.querySelector('[data-run]');

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        clientSt.textContent = '发送请求...';
        clientSt.style.color = 'var(--blue)';
        result.innerHTML = '⏳ 正在发送 GET /index.html ...';

        miniBall(pipe, { label: 'GET', color: 'var(--blue)', dur: '0.9s', top: '18px' });

        setTimeout(function() {
            serverSt.textContent = '处理中...';
            serverSt.style.color = 'var(--yellow)';
            result.innerHTML = '⏳ 服务器收到请求，正在处理...';

            setTimeout(function() {
                serverSt.textContent = '返回响应';
                serverSt.style.color = 'var(--green)';

                var rb = document.createElement('div');
                rb.className = 'mini-ball';
                rb.textContent = '200';
                rb.style.cssText = 'background:var(--green);color:#000;top:30px;transform:translateY(-50%);animation-direction:reverse';
                rb.style.setProperty('--dur', '0.9s');
                pipe.appendChild(rb);
                setTimeout(function() { if (rb.parentNode) rb.remove(); }, 900);

                setTimeout(function() {
                    clientSt.textContent = '收到响应 ✓';
                    clientSt.style.color = 'var(--green)';
                    serverSt.textContent = '监听中';
                    serverSt.style.color = 'var(--text-muted)';
                    result.innerHTML = '✅ <span style="color:var(--green)">200 OK</span> — 成功获取 HTML 页面<br>📦 响应头: Content-Type: text/html, Content-Length: 4521';
                    btn.disabled = false;
                }, 1000);
            }, 500);
        }, 1000);
    };
};

MiniSimulators.miniTcp = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            🤝 <b>TCP三次握手</b>：在传输数据前，客户端与服务器通过 SYN → SYN-ACK → ACK 三个步骤建立可靠连接。
        </p>
        <div class="mini-stage" style="display:flex;align-items:center;justify-content:space-between;padding:16px 20px">
            <div style="text-align:center">
                <div style="font-size:28px">💻</div>
                <div style="font-size:11px;color:var(--text-dim)">客户端</div>
                <div class="ms-tcp-c" style="font-size:10px;color:var(--text-muted);margin-top:2px">CLOSED</div>
            </div>
            <div class="ms-tcp-pipe" style="flex:1;margin:0 16px;position:relative;height:70px">
                <div style="position:absolute;top:15px;left:0;right:0;height:2px;background:rgba(255,255,255,0.06)"></div>
                <div style="position:absolute;top:33px;left:0;right:0;height:2px;background:rgba(255,255,255,0.06)"></div>
                <div style="position:absolute;top:51px;left:0;right:0;height:2px;background:rgba(255,255,255,0.06)"></div>
                <div class="ms-tcp-label1" style="position:absolute;top:3px;left:50%;transform:translateX(-50%);font-size:10px;color:var(--text-muted)">第1步</div>
                <div class="ms-tcp-label2" style="position:absolute;top:21px;left:50%;transform:translateX(-50%);font-size:10px;color:var(--text-muted)">第2步</div>
                <div class="ms-tcp-label3" style="position:absolute;top:39px;left:50%;transform:translateX(-50%);font-size:10px;color:var(--text-muted)">第3步</div>
            </div>
            <div style="text-align:center">
                <div style="font-size:28px">🗄️</div>
                <div style="font-size:11px;color:var(--text-dim)">服务器</div>
                <div class="ms-tcp-s" style="font-size:10px;color:var(--text-muted);margin-top:2px">LISTEN</div>
            </div>
        </div>
        <div class="mini-result">💡 观察三次握手如何在客户端与服务器间建立可靠连接</div>
    `, `<button class="btn-mini-action" data-run>▶ 开始握手</button>`);

    const pipe = container.querySelector('.ms-tcp-pipe');
    const result = container.querySelector('.mini-result');
    const tcpC = container.querySelector('.ms-tcp-c');
    const tcpS = container.querySelector('.ms-tcp-s');
    const label1 = container.querySelector('.ms-tcp-label1');
    const label2 = container.querySelector('.ms-tcp-label2');
    const label3 = container.querySelector('.ms-tcp-label3');
    const btn = container.querySelector('[data-run]');

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        tcpC.textContent = 'SYN_SENT'; tcpC.style.color = 'var(--blue)';
        label1.textContent = 'SYN →'; label1.style.color = 'var(--blue)';
        result.innerHTML = '① 客户端发送 SYN seq=100 ...';
        miniBall(pipe, { label: 'SYN', color: 'var(--blue)', dur: '0.7s', top: '15px' });

        setTimeout(function() {
            tcpS.textContent = 'SYN_RCVD'; tcpS.style.color = 'var(--yellow)';
            label2.textContent = '← SYN-ACK'; label2.style.color = 'var(--yellow)';
            result.innerHTML = '② 服务器返回 SYN-ACK seq=300,ack=101 ...';
            var rb = document.createElement('div');
            rb.className = 'mini-ball';
            rb.textContent = 'S-A';
            rb.style.cssText = 'background:var(--yellow);color:#000;top:33px;transform:translateY(-50%);animation-direction:reverse';
            rb.style.setProperty('--dur', '0.7s');
            pipe.appendChild(rb);
            setTimeout(function() { if (rb.parentNode) rb.remove(); }, 700);

            setTimeout(function() {
                tcpC.textContent = 'ESTABLISHED'; tcpC.style.color = 'var(--green)';
                label3.textContent = 'ACK →'; label3.style.color = 'var(--green)';
                result.innerHTML = '③ 客户端发送 ACK ack=301 ...';
                miniBall(pipe, { label: 'ACK', color: 'var(--green)', dur: '0.7s', top: '51px' });

                setTimeout(function() {
                    tcpS.textContent = 'ESTABLISHED'; tcpS.style.color = 'var(--green)';
                    result.innerHTML = '✅ <span style="color:var(--green)">三次握手完成！连接已建立</span><br>📋 SYN → SYN-ACK → ACK，双方确认了彼此的收发能力';
                    btn.disabled = false;
                }, 800);
            }, 800);
        }, 800);
    };
};

MiniSimulators.miniDns = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            🌐 <b>DNS域名解析</b>：浏览器输入域名后，DNS 将人类可读的域名翻译为机器可识别的 IP 地址。
        </p>
        <div class="mini-stage" style="display:flex;align-items:center;justify-content:space-between;padding:16px 14px">
            <div style="text-align:center;min-width:56px"><div style="font-size:24px">🌐</div><div style="font-size:10px;color:var(--text-dim)">浏览器</div></div>
            <div class="ms-dns-pipe1" style="flex:1;position:relative;height:40px;margin:0 6px">
                <div style="position:absolute;top:18px;left:0;right:0;height:2px;background:rgba(255,255,255,0.06)"></div>
            </div>
            <div style="text-align:center;min-width:56px"><div style="font-size:24px">📗</div><div style="font-size:10px;color:var(--text-dim)">DNS</div>
                <div class="ms-dns-st" style="font-size:9px;color:var(--text-muted);margin-top:2px">就绪</div>
            </div>
            <div class="ms-dns-pipe2" style="flex:1;position:relative;height:40px;margin:0 6px">
                <div style="position:absolute;top:18px;left:0;right:0;height:2px;background:rgba(255,255,255,0.06)"></div>
            </div>
            <div style="text-align:center;min-width:56px"><div style="font-size:24px">📍</div><div style="font-size:10px;color:var(--text-dim)">IP地址</div>
                <div class="ms-dns-ip" style="font-size:9px;color:var(--text-muted);font-family:var(--mono)">?.?.?.?</div>
            </div>
        </div>
        <div class="mini-result">💡 域名就像电话簿中的名字，IP 地址就像对应的电话号码</div>
    `, `<button class="btn-mini-action" data-run>▶ 解析 www.example.com</button>`);

    const pipe1 = container.querySelector('.ms-dns-pipe1');
    const pipe2 = container.querySelector('.ms-dns-pipe2');
    const result = container.querySelector('.mini-result');
    const dnsSt = container.querySelector('.ms-dns-st');
    const dnsIp = container.querySelector('.ms-dns-ip');
    const btn = container.querySelector('[data-run]');

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        result.innerHTML = '⏳ 浏览器向 DNS 服务器查询 www.example.com ...';
        miniBall(pipe1, { label: '?', color: 'var(--blue)', dur: '0.7s', top: '18px' });
        setTimeout(function() {
            dnsSt.textContent = '查找中...'; dnsSt.style.color = 'var(--yellow)';
            result.innerHTML = '⏳ DNS 服务器在记录中查找对应 IP ...';
            setTimeout(function() {
                dnsSt.textContent = '已找到 ✓'; dnsSt.style.color = 'var(--green)';
                miniBall(pipe2, { label: 'IP', color: 'var(--green)', dur: '0.7s', top: '18px' });
                setTimeout(function() {
                    dnsIp.textContent = '93.184.216.34'; dnsIp.style.color = 'var(--green)';
                    result.innerHTML = '✅ <span style="color:var(--green)">解析成功</span><br>📋 www.example.com → <span style="font-family:var(--mono);color:var(--blue)">93.184.216.34</span>';
                    btn.disabled = false;
                }, 800);
            }, 600);
        }, 800);
    };
};

MiniSimulators.miniLatency = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            ⏱️ <b>网络延迟</b>：数据包传输需要时间，物理距离越远、经过的网络节点越多，延迟越高。
        </p>
        <div class="mini-stage" style="padding:12px">
            <div style="display:flex;align-items:center;margin-bottom:12px;gap:8px">
                <div style="font-size:18px;min-width:30px;text-align:center">💻</div>
                <div style="flex:1;height:20px;background:rgba(255,255,255,0.05);border-radius:4px;position:relative;overflow:hidden">
                    <div style="position:absolute;left:4px;top:2px;font-size:9px;color:var(--text-muted);z-index:1">北京 → 上海 (1,200km)</div>
                    <div class="ms-lat-fill1" style="height:100%;width:0%;background:linear-gradient(90deg,var(--green),var(--blue));border-radius:4px;transition:width 0.5s"></div>
                </div>
                <div style="font-size:18px;min-width:30px;text-align:center">🗄️</div>
                <div class="ms-lat-ms1" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);min-width:50px">--ms</div>
            </div>
            <div style="display:flex;align-items:center;gap:8px">
                <div style="font-size:18px;min-width:30px;text-align:center">💻</div>
                <div style="flex:1;height:20px;background:rgba(255,255,255,0.05);border-radius:4px;position:relative;overflow:hidden">
                    <div style="position:absolute;left:4px;top:2px;font-size:9px;color:var(--text-muted);z-index:1">北京 → 纽约 (11,000km)</div>
                    <div class="ms-lat-fill2" style="height:100%;width:0%;background:linear-gradient(90deg,var(--yellow),var(--red));border-radius:4px;transition:width 2s"></div>
                </div>
                <div style="font-size:18px;min-width:30px;text-align:center">🗄️</div>
                <div class="ms-lat-ms2" style="font-family:var(--mono);font-size:11px;color:var(--text-muted);min-width:50px">--ms</div>
            </div>
        </div>
        <div class="mini-result">💡 距离越远，光在光纤中传播的时间越长，延迟越高</div>
    `, `<button class="btn-mini-action" data-run>▶ 测量延迟</button>`);

    const fill1 = container.querySelector('.ms-lat-fill1');
    const fill2 = container.querySelector('.ms-lat-fill2');
    const ms1 = container.querySelector('.ms-lat-ms1');
    const ms2 = container.querySelector('.ms-lat-ms2');
    const result = container.querySelector('.mini-result');
    const btn = container.querySelector('[data-run]');

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        fill1.style.width = '0%'; fill2.style.width = '0%';
        ms1.textContent = '--ms'; ms2.textContent = '--ms';
        ms1.style.color = 'var(--text-muted)'; ms2.style.color = 'var(--text-muted)';
        result.innerHTML = '⏳ 同时向两个服务器发送请求...';
        setTimeout(function() { fill1.style.width = '100%'; fill2.style.width = '30%'; }, 50);
        setTimeout(function() {
            ms1.textContent = '12ms'; ms1.style.color = 'var(--green)';
            result.innerHTML = '⏳ 近距离服务器已响应，远距离仍在传输...';
        }, 600);
        setTimeout(function() { fill2.style.width = '100%'; }, 600);
        setTimeout(function() {
            ms2.textContent = '180ms'; ms2.style.color = 'var(--red)';
            result.innerHTML = '✅ 延迟对比：<span style="color:var(--green)">上海 12ms</span> vs <span style="color:var(--red)">纽约 180ms</span><br>📋 物理距离差 9x，延迟差 15x（因为跨越多个路由节点）';
            btn.disabled = false;
        }, 2200);
    };
};

// ==================== 编程基础 ====================

MiniSimulators.miniApiConcept = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            🔌 <b>API（应用程序编程接口）</b>：API 是一个黑盒接口——你只需知道输入什么、得到什么，无需关心内部实现。
        </p>
        <div class="mini-stage" style="display:flex;align-items:center;justify-content:space-around;padding:16px">
            <div class="ms-api-input" style="text-align:center;transition:all 0.3s">
                <div style="font-size:22px">📥</div><div style="font-size:10px;color:var(--text-dim)">输入</div>
                <div style="font-size:10px;color:var(--text-muted);font-family:var(--mono);margin-top:2px">user_id=42</div>
            </div>
            <div style="font-size:16px;color:var(--text-muted)">→</div>
            <div class="ms-api-box" style="background:rgba(0,229,255,0.08);border:1px solid var(--blue);border-radius:8px;padding:12px 20px;text-align:center;transition:all 0.3s">
                <div style="font-size:22px">🔲</div>
                <div class="ms-api-label" style="font-size:11px;color:var(--blue);font-weight:bold">API 黑盒</div>
                <div style="font-size:9px;color:var(--text-muted)">内部实现对调用者透明</div>
            </div>
            <div style="font-size:16px;color:var(--text-muted)">→</div>
            <div class="ms-api-output" style="text-align:center;opacity:0.3;transition:all 0.3s">
                <div style="font-size:22px">📤</div><div style="font-size:10px;color:var(--text-dim)">输出</div>
                <div style="font-size:10px;color:var(--text-muted);font-family:var(--mono);margin-top:2px">{name,email}</div>
            </div>
        </div>
        <div class="mini-result">💡 API 让复杂系统变得简单：餐厅点菜你不需要进厨房</div>
    `, `<button class="btn-mini-action" data-run>▶ 调用 API</button>`);

    const apiBox = container.querySelector('.ms-api-box');
    const apiLabel = container.querySelector('.ms-api-label');
    const apiInput = container.querySelector('.ms-api-input');
    const apiOutput = container.querySelector('.ms-api-output');
    const result = container.querySelector('.mini-result');
    const btn = container.querySelector('[data-run]');

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        apiInput.style.color = 'var(--blue)'; apiInput.style.transform = 'scale(1.1)';
        result.innerHTML = '⏳ 传入参数 user_id=42 ...';
        setTimeout(function() {
            apiInput.style.transform = 'scale(1)';
            apiBox.style.borderColor = 'var(--yellow)'; apiBox.style.background = 'rgba(234,179,8,0.12)';
            apiLabel.textContent = '⚙️ 处理中...';
            result.innerHTML = '⏳ API 内部：查询数据库 → 权限校验 → 格式化数据 ...';
            setTimeout(function() {
                apiBox.style.borderColor = 'var(--green)'; apiBox.style.background = 'rgba(34,197,94,0.08)';
                apiLabel.textContent = '✅ 处理完成';
                apiOutput.style.opacity = '1'; apiOutput.style.color = 'var(--green)'; apiOutput.style.transform = 'scale(1.1)';
                setTimeout(function() {
                    apiOutput.style.transform = 'scale(1)';
                    apiBox.style.borderColor = 'var(--blue)'; apiBox.style.background = 'rgba(0,229,255,0.08)';
                    apiLabel.textContent = 'API 黑盒';
                    result.innerHTML = '✅ <span style="color:var(--green)">API 调用成功</span><br>📋 输入: user_id=42 → 输出: {name:"张三", email:"z@test.com"}';
                    btn.disabled = false;
                }, 700);
            }, 900);
        }, 700);
    };
};

MiniSimulators.miniJson = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            📋 <b>JSON格式</b>：JavaScript Object Notation，一种轻量级数据交换格式，由键值对组成，支持嵌套。
        </p>
        <div class="mini-stage" style="padding:12px;font-family:var(--mono);font-size:11px;line-height:1.8">
            <div class="ms-json-tree">
                <div class="ms-j-line" style="opacity:0.3;transition:all 0.3s">{</div>
                <div class="ms-j-line" style="padding-left:16px;opacity:0.3;transition:all 0.3s"><span style="color:var(--blue)">"name"</span>: <span style="color:var(--green)">"张三"</span>,</div>
                <div class="ms-j-line" style="padding-left:16px;opacity:0.3;transition:all 0.3s"><span style="color:var(--blue)">"age"</span>: <span style="color:var(--yellow)">28</span>,</div>
                <div class="ms-j-line" style="padding-left:16px;opacity:0.3;transition:all 0.3s"><span style="color:var(--blue)">"skills"</span>: [<span style="color:var(--green)">"Java"</span>, <span style="color:var(--green)">"Go"</span>],</div>
                <div class="ms-j-line" style="padding-left:16px;opacity:0.3;transition:all 0.3s"><span style="color:var(--blue)">"address"</span>: {</div>
                <div class="ms-j-line" style="padding-left:32px;opacity:0.3;transition:all 0.3s"><span style="color:var(--blue)">"city"</span>: <span style="color:var(--green)">"北京"</span>,</div>
                <div class="ms-j-line" style="padding-left:32px;opacity:0.3;transition:all 0.3s"><span style="color:var(--blue)">"zip"</span>: <span style="color:var(--green)">"100000"</span></div>
                <div class="ms-j-line" style="padding-left:16px;opacity:0.3;transition:all 0.3s">}</div>
                <div class="ms-j-line" style="opacity:0.3;transition:all 0.3s">}</div>
            </div>
        </div>
        <div class="mini-result">💡 JSON 有 6 种数据类型：字符串、数字、布尔、数组、对象、null</div>
    `, `<button class="btn-mini-action" data-run>▶ 逐行解析</button>`);

    const lines = container.querySelectorAll('.ms-j-line');
    const result = container.querySelector('.mini-result');
    const btn = container.querySelector('[data-run]');
    var labels = ['对象开始 {', '字符串键值对', '数字类型', '数组类型 []', '嵌套对象开始', '嵌套字符串', '嵌套字符串', '嵌套对象结束', '对象结束 }'];

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        lines.forEach(function(l) { l.style.opacity = '0.3'; l.style.background = 'transparent'; l.style.borderLeft = '2px solid transparent'; });
        var i = 0;
        function showNext() {
            if (i >= lines.length) {
                result.innerHTML = '✅ <span style="color:var(--green)">JSON 解析完成</span><br>📋 包含 4 个顶层字段，1 个嵌套对象，1 个数组';
                btn.disabled = false;
                return;
            }
            lines[i].style.opacity = '1'; lines[i].style.background = 'rgba(0,229,255,0.08)'; lines[i].style.borderLeft = '2px solid var(--blue)';
            if (i > 0) { lines[i-1].style.background = 'transparent'; lines[i-1].style.borderLeft = '2px solid transparent'; }
            result.innerHTML = '⏳ 第 ' + (i+1) + ' 行：' + labels[i];
            i++;
            setTimeout(showNext, 400);
        }
        showNext();
    };
};

MiniSimulators.miniSerialization = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            🔄 <b>序列化与反序列化</b>：将内存中的对象转换为可传输/存储的字节流（序列化），接收后还原为对象（反序列化）。
        </p>
        <div class="mini-stage" style="display:flex;align-items:center;justify-content:space-around;padding:14px 10px;gap:4px">
            <div class="ms-ser-obj1" style="background:rgba(0,229,255,0.1);border:1px solid var(--blue);border-radius:6px;padding:8px;font-size:10px;text-align:center;transition:all 0.3s;min-width:68px">
                <div>📦 对象</div><div style="font-family:var(--mono);color:var(--blue);margin-top:2px">{user}</div>
            </div>
            <div class="ms-ser-arrow1" style="font-size:16px;color:var(--text-muted);transition:all 0.3s">→</div>
            <div class="ms-ser-bytes" style="background:rgba(234,179,8,0.1);border:1px solid var(--yellow);border-radius:6px;padding:8px;font-size:10px;text-align:center;opacity:0.3;transition:all 0.3s;min-width:80px">
                <div>💾 字节流</div><div style="font-family:var(--mono);color:var(--yellow);margin-top:2px">01101...</div>
            </div>
            <div class="ms-ser-arrow2" style="font-size:16px;color:var(--text-muted);transition:all 0.3s">→</div>
            <div class="ms-ser-obj2" style="background:rgba(34,197,94,0.1);border:1px solid var(--green);border-radius:6px;padding:8px;font-size:10px;text-align:center;opacity:0.3;transition:all 0.3s;min-width:68px">
                <div>📦 对象</div><div style="font-family:var(--mono);color:var(--green);margin-top:2px">{user}</div>
            </div>
        </div>
        <div class="mini-result">💡 网络传输和文件存储都需要先将对象序列化为字节流</div>
    `, `<button class="btn-mini-action" data-run>▶ 序列化/反序列化</button>`);

    const obj1 = container.querySelector('.ms-ser-obj1');
    const bytes = container.querySelector('.ms-ser-bytes');
    const obj2 = container.querySelector('.ms-ser-obj2');
    const result = container.querySelector('.mini-result');
    const btn = container.querySelector('[data-run]');

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        bytes.style.opacity = '0.3'; obj2.style.opacity = '0.3';
        obj1.style.transform = 'scale(1.1)'; obj1.style.boxShadow = '0 0 12px rgba(0,229,255,0.4)';
        result.innerHTML = '⏳ 步骤 1：获取内存中的对象 {name:"张三", age:28} ...';
        setTimeout(function() {
            obj1.style.transform = 'scale(1)'; obj1.style.boxShadow = 'none';
            bytes.style.opacity = '1'; bytes.style.transform = 'scale(1.1)';
            result.innerHTML = '⏳ 步骤 2：序列化 — 对象 → JSON字节流 [7b 22 6e 61 6d 65 ...]';
            setTimeout(function() {
                bytes.style.transform = 'scale(1)';
                obj2.style.opacity = '1'; obj2.style.transform = 'scale(1.1)';
                result.innerHTML = '⏳ 步骤 3：反序列化 — 字节流 → 还原对象';
                setTimeout(function() {
                    obj2.style.transform = 'scale(1)'; obj2.style.boxShadow = '0 0 12px rgba(34,197,94,0.4)';
                    result.innerHTML = '✅ <span style="color:var(--green)">序列化-反序列化完成</span><br>📋 对象 ⇌ 字节流可逆转换，常用格式：JSON / Protobuf / XML';
                    setTimeout(function() { obj2.style.boxShadow = 'none'; btn.disabled = false; }, 500);
                }, 800);
            }, 800);
        }, 800);
    };
};

MiniSimulators.miniQueue = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            📬 <b>队列（FIFO）</b>：先进先出的数据结构——新元素从队尾入队，取元素从队首出队。
        </p>
        <div class="mini-stage" style="padding:12px">
            <div style="display:flex;align-items:center;gap:6px;justify-content:center;margin-bottom:8px">
                <div style="font-size:9px;color:var(--green)">出队 ←</div>
                <div class="ms-q-slots" style="display:flex;gap:4px"></div>
                <div style="font-size:9px;color:var(--blue)">← 入队</div>
            </div>
            <div style="text-align:center;font-size:10px;color:var(--text-muted)">队列 (最大容量: 5)</div>
        </div>
        <div class="mini-result">💡 消息队列、打印队列、任务调度都用到 FIFO 机制</div>
    `, `<button class="btn-mini-action" data-enq>📥 入队</button><button class="btn-mini-action" data-deq>📤 出队</button><button class="btn-mini-action" data-auto>▶ 自动演示</button>`);

    var queue = ['A', 'B', 'C'], nextChar = 'D';
    var slots = container.querySelector('.ms-q-slots');
    var result = container.querySelector('.mini-result');

    function renderQ() {
        slots.innerHTML = queue.length === 0 ? '<div style="color:var(--text-muted);font-size:11px;padding:8px">队列为空</div>'
            : queue.map(function(c) {
                return '<div style="width:32px;height:32px;display:flex;align-items:center;justify-content:center;background:rgba(0,229,255,0.15);border:1px solid var(--blue);border-radius:4px;font-size:13px;font-weight:bold;color:var(--blue);font-family:var(--mono)">' + c + '</div>';
            }).join('');
    }
    renderQ();

    container.querySelector('[data-enq]').onclick = function() {
        if (queue.length >= 5) { result.innerHTML = '⚠️ 队列已满，无法入队'; return; }
        queue.push(nextChar);
        result.innerHTML = '📥 入队: <span style="color:var(--blue)">' + nextChar + '</span> 加入队尾';
        nextChar = String.fromCharCode(nextChar.charCodeAt(0) + 1);
        renderQ();
    };
    container.querySelector('[data-deq]').onclick = function() {
        if (queue.length === 0) { result.innerHTML = '⚠️ 队列为空，无法出队'; return; }
        var item = queue.shift();
        result.innerHTML = '📤 出队: <span style="color:var(--green)">' + item + '</span> 从队首移出 (FIFO)';
        renderQ();
    };
    container.querySelector('[data-auto]').onclick = function() {
        var btnAuto = container.querySelector('[data-auto]');
        btnAuto.disabled = true;
        queue = ['A', 'B', 'C']; nextChar = 'D'; renderQ();
        result.innerHTML = '⏳ 初始队列: [A, B, C]';
        setTimeout(function() {
            queue.push('D'); nextChar = 'E'; renderQ(); result.innerHTML = '📥 入队 D → [A, B, C, D]';
            setTimeout(function() {
                queue.push('E'); nextChar = 'F'; renderQ(); result.innerHTML = '📥 入队 E → [A, B, C, D, E]';
                setTimeout(function() {
                    var out = queue.shift(); renderQ(); result.innerHTML = '📤 出队 ' + out + ' → [B, C, D, E]  ← 先进先出！';
                    setTimeout(function() {
                        out = queue.shift(); renderQ();
                        result.innerHTML = '✅ 出队 ' + out + ' → [C, D, E]<br>📋 FIFO: A 最先入队，也最先出队';
                        btnAuto.disabled = false;
                    }, 800);
                }, 800);
            }, 800);
        }, 800);
    };
};

// ==================== 数据库基础 ====================

MiniSimulators.miniSql = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            🔍 <b>SQL查询</b>：SELECT 选择列，FROM 指定表，WHERE 过滤行，ORDER BY 排序结果。
        </p>
        <div class="mini-stage" style="padding:10px;overflow-x:auto">
            <div style="font-family:var(--mono);font-size:10px;color:var(--yellow);margin-bottom:8px;background:rgba(234,179,8,0.08);padding:4px 8px;border-radius:4px">
                SELECT * FROM users WHERE age = 28
            </div>
            <table style="width:100%;border-collapse:collapse;font-size:11px">
                <tr style="background:rgba(0,229,255,0.08)">
                    <th style="padding:5px 8px;text-align:left;border-bottom:1px solid var(--border);color:var(--blue)">id</th>
                    <th style="padding:5px 8px;text-align:left;border-bottom:1px solid var(--border);color:var(--blue)">name</th>
                    <th style="padding:5px 8px;text-align:left;border-bottom:1px solid var(--border);color:var(--blue)">age</th>
                    <th style="padding:5px 8px;text-align:left;border-bottom:1px solid var(--border);color:var(--blue)">city</th>
                </tr>
                <tr class="ms-sql-row" data-match="1" style="transition:all 0.3s"><td style="padding:5px 8px;border-bottom:1px solid rgba(255,255,255,0.04)">1</td><td style="padding:5px 8px">张三</td><td style="padding:5px 8px">28</td><td style="padding:5px 8px">北京</td></tr>
                <tr class="ms-sql-row" data-match="0" style="transition:all 0.3s"><td style="padding:5px 8px;border-bottom:1px solid rgba(255,255,255,0.04)">2</td><td style="padding:5px 8px">李四</td><td style="padding:5px 8px">35</td><td style="padding:5px 8px">上海</td></tr>
                <tr class="ms-sql-row" data-match="1" style="transition:all 0.3s"><td style="padding:5px 8px;border-bottom:1px solid rgba(255,255,255,0.04)">3</td><td style="padding:5px 8px">王五</td><td style="padding:5px 8px">28</td><td style="padding:5px 8px">广州</td></tr>
                <tr class="ms-sql-row" data-match="0" style="transition:all 0.3s"><td style="padding:5px 8px;border-bottom:1px solid rgba(255,255,255,0.04)">4</td><td style="padding:5px 8px">赵六</td><td style="padding:5px 8px">42</td><td style="padding:5px 8px">深圳</td></tr>
                <tr class="ms-sql-row" data-match="0" style="transition:all 0.3s"><td style="padding:5px 8px">5</td><td style="padding:5px 8px">钱七</td><td style="padding:5px 8px">31</td><td style="padding:5px 8px">杭州</td></tr>
            </table>
        </div>
        <div class="mini-result">💡 SQL 是与关系型数据库交互的标准语言</div>
    `, `<button class="btn-mini-action" data-run>▶ 执行查询</button>`);

    var rows = container.querySelectorAll('.ms-sql-row');
    var result = container.querySelector('.mini-result');
    var btn = container.querySelector('[data-run]');

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        rows.forEach(function(r) { r.style.background = 'transparent'; r.style.opacity = '1'; });
        result.innerHTML = '⏳ 扫描表 users ...';
        var i = 0;
        function scanRow() {
            if (i >= rows.length) {
                result.innerHTML = '✅ <span style="color:var(--green)">查询完成</span>：返回 <span style="color:var(--blue)">2 行</span> 匹配 age=28<br>📋 张三(北京), 王五(广州)';
                btn.disabled = false; return;
            }
            rows[i].style.background = 'rgba(234,179,8,0.15)';
            if (i > 0) rows[i-1].style.background = rows[i-1].dataset.match === '1' ? 'rgba(34,197,94,0.12)' : 'transparent';
            if (rows[i].dataset.match === '0') rows[i].style.opacity = '0.4';
            result.innerHTML = rows[i].dataset.match === '1' ? '✅ 第 ' + (i+1) + ' 行匹配 WHERE age=28' : '❌ 第 ' + (i+1) + ' 行不匹配';
            i++;
            setTimeout(scanRow, 500);
        }
        scanRow();
    };
};

MiniSimulators.miniDbIndex = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            📑 <b>数据库索引</b>：索引就像书的目录——全表扫描翻遍每一页，索引查找直接跳到目标页。
        </p>
        <div class="mini-stage" style="padding:12px">
            <div style="display:flex;gap:12px">
                <div style="flex:1">
                    <div style="text-align:center;font-size:11px;color:var(--red);font-weight:bold;margin-bottom:6px">❌ 无索引（全表扫描）</div>
                    <div class="ms-idx-noscan" style="display:flex;gap:3px;flex-wrap:wrap;justify-content:center"></div>
                    <div class="ms-idx-time1" style="text-align:center;font-size:10px;color:var(--text-muted);margin-top:6px;font-family:var(--mono)">--</div>
                </div>
                <div style="width:1px;background:var(--border)"></div>
                <div style="flex:1">
                    <div style="text-align:center;font-size:11px;color:var(--green);font-weight:bold;margin-bottom:6px">✅ 有索引（B+树查找）</div>
                    <div class="ms-idx-scan" style="display:flex;gap:3px;flex-wrap:wrap;justify-content:center"></div>
                    <div class="ms-idx-time2" style="text-align:center;font-size:10px;color:var(--text-muted);margin-top:6px;font-family:var(--mono)">--</div>
                </div>
            </div>
        </div>
        <div class="mini-result">💡 索引用额外空间换取查询速度，但会减慢写入操作</div>
    `, `<button class="btn-mini-action" data-run>▶ 查找 id=7</button>`);

    var noScan = container.querySelector('.ms-idx-noscan');
    var idxScan = container.querySelector('.ms-idx-scan');
    var time1 = container.querySelector('.ms-idx-time1');
    var time2 = container.querySelector('.ms-idx-time2');
    var result = container.querySelector('.mini-result');
    var btn = container.querySelector('[data-run]');

    function renderCells(el) {
        el.innerHTML = '';
        for (var n = 1; n <= 10; n++) {
            el.innerHTML += '<div data-n="' + n + '" style="width:24px;height:24px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.05);border:1px solid var(--border);border-radius:3px;font-size:10px;font-family:var(--mono);transition:all 0.2s">' + n + '</div>';
        }
    }
    renderCells(noScan); renderCells(idxScan);

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        renderCells(noScan); renderCells(idxScan);
        time1.textContent = '--'; time2.textContent = '--'; time1.style.color = 'var(--text-muted)'; time2.style.color = 'var(--text-muted)';
        result.innerHTML = '⏳ 同时用两种方式查找 id=7 ...';
        var noCells = noScan.querySelectorAll('div');
        var idxCells = idxScan.querySelectorAll('div');
        var si = 0;
        function scanStep() {
            if (si >= noCells.length) return;
            noCells[si].style.background = si === 6 ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.15)';
            noCells[si].style.borderColor = si === 6 ? 'var(--green)' : 'var(--red)';
            if (si === 6) { time1.textContent = '7 步'; time1.style.color = 'var(--red)'; }
            si++;
            if (si <= noCells.length) setTimeout(scanStep, 250);
        }
        scanStep();
        setTimeout(function() {
            idxCells[4].style.background = 'rgba(234,179,8,0.2)'; idxCells[4].style.borderColor = 'var(--yellow)';
            setTimeout(function() {
                idxCells[4].style.background = 'rgba(255,255,255,0.05)';
                idxCells[7].style.background = 'rgba(234,179,8,0.2)'; idxCells[7].style.borderColor = 'var(--yellow)';
                setTimeout(function() {
                    idxCells[7].style.background = 'rgba(255,255,255,0.05)';
                    idxCells[6].style.background = 'rgba(34,197,94,0.3)'; idxCells[6].style.borderColor = 'var(--green)';
                    time2.textContent = '3 步'; time2.style.color = 'var(--green)';
                    result.innerHTML = '✅ <span style="color:var(--green)">对比</span>：全表扫描 <span style="color:var(--red)">7步 O(n)</span> vs 索引 <span style="color:var(--green)">3步 O(log n)</span><br>📋 100万行 → 全表100万步 vs 索引仅20步';
                    btn.disabled = false;
                }, 400);
            }, 400);
        }, 200);
    };
};

MiniSimulators.miniTransaction = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            🏦 <b>数据库事务</b>：一组操作要么全部成功，要么全部回滚——保证数据的原子性和一致性 (ACID)。
        </p>
        <div class="mini-stage" style="display:flex;align-items:center;justify-content:space-around;padding:16px">
            <div class="ms-tx-a" style="text-align:center;background:rgba(0,229,255,0.08);border:1px solid var(--blue);border-radius:8px;padding:12px 16px;transition:all 0.3s;min-width:90px">
                <div style="font-size:20px">🏦</div><div style="font-size:11px;color:var(--text-dim)">账户 A</div>
                <div class="ms-tx-a-val" style="font-size:16px;font-weight:bold;color:var(--blue);font-family:var(--mono);margin-top:4px">¥1000</div>
            </div>
            <div class="ms-tx-pipe" style="position:relative;width:80px;height:40px">
                <div style="position:absolute;top:18px;left:0;right:0;height:2px;background:rgba(255,255,255,0.08)"></div>
            </div>
            <div class="ms-tx-b" style="text-align:center;background:rgba(34,197,94,0.08);border:1px solid var(--green);border-radius:8px;padding:12px 16px;transition:all 0.3s;min-width:90px">
                <div style="font-size:20px">🏦</div><div style="font-size:11px;color:var(--text-dim)">账户 B</div>
                <div class="ms-tx-b-val" style="font-size:16px;font-weight:bold;color:var(--green);font-family:var(--mono);margin-top:4px">¥500</div>
            </div>
        </div>
        <div class="mini-result">💡 如果转账过程中断电，事务会自动回滚到转账前的状态</div>
    `, `<button class="btn-mini-action" data-ok>▶ 转账¥200（成功）</button><button class="btn-mini-action" data-fail>💥 转账¥200（失败）</button>`);

    var aVal = container.querySelector('.ms-tx-a-val'), bVal = container.querySelector('.ms-tx-b-val');
    var boxA = container.querySelector('.ms-tx-a'), boxB = container.querySelector('.ms-tx-b');
    var pipe = container.querySelector('.ms-tx-pipe');
    var result = container.querySelector('.mini-result');
    var btnOk = container.querySelector('[data-ok]'), btnFail = container.querySelector('[data-fail]');

    function reset() { aVal.textContent = '¥1000'; bVal.textContent = '¥500'; boxA.style.borderColor = 'var(--blue)'; boxB.style.borderColor = 'var(--green)'; boxA.style.boxShadow = 'none'; boxB.style.boxShadow = 'none'; }

    btnOk.onclick = function() {
        btnOk.disabled = true; btnFail.disabled = true; reset();
        result.innerHTML = '⏳ BEGIN TRANSACTION ...';
        setTimeout(function() {
            aVal.textContent = '¥800'; boxA.style.borderColor = 'var(--yellow)'; boxA.style.boxShadow = '0 0 12px rgba(234,179,8,0.4)';
            result.innerHTML = '⏳ UPDATE A SET balance = 800';
            miniBall(pipe, { label: '¥', color: 'var(--yellow)', dur: '0.6s', top: '18px' });
            setTimeout(function() {
                bVal.textContent = '¥700'; boxB.style.borderColor = 'var(--yellow)'; boxB.style.boxShadow = '0 0 12px rgba(234,179,8,0.4)';
                result.innerHTML = '⏳ UPDATE B SET balance = 700';
                setTimeout(function() {
                    boxA.style.borderColor = 'var(--green)'; boxA.style.boxShadow = 'none';
                    boxB.style.borderColor = 'var(--green)'; boxB.style.boxShadow = 'none';
                    result.innerHTML = '✅ <span style="color:var(--green)">COMMIT 成功</span><br>📋 A: ¥1000→¥800 | B: ¥500→¥700 | 总额不变: ¥1500';
                    btnOk.disabled = false; btnFail.disabled = false;
                }, 700);
            }, 700);
        }, 600);
    };

    btnFail.onclick = function() {
        btnOk.disabled = true; btnFail.disabled = true; reset();
        result.innerHTML = '⏳ BEGIN TRANSACTION ...';
        setTimeout(function() {
            aVal.textContent = '¥800'; boxA.style.borderColor = 'var(--yellow)';
            result.innerHTML = '⏳ A 扣款成功: ¥1000 → ¥800';
            setTimeout(function() {
                boxB.style.borderColor = 'var(--red)'; boxB.style.boxShadow = '0 0 12px rgba(239,68,68,0.4)';
                result.innerHTML = '💥 B 入账失败！网络超时...';
                setTimeout(function() {
                    aVal.textContent = '¥1000'; boxA.style.borderColor = 'var(--red)';
                    result.innerHTML = '⏳ ROLLBACK — 回滚: ¥800 → ¥1000';
                    setTimeout(function() {
                        boxA.style.borderColor = 'var(--blue)'; boxB.style.borderColor = 'var(--green)'; boxB.style.boxShadow = 'none';
                        result.innerHTML = '✅ <span style="color:var(--yellow)">ROLLBACK 完成</span> — 数据恢复原样<br>📋 A: ¥1000 | B: ¥500 | 原子性保证';
                        btnOk.disabled = false; btnFail.disabled = false;
                    }, 700);
                }, 700);
            }, 700);
        }, 600);
    };
};

MiniSimulators.miniHashTable = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            #️⃣ <b>哈希表</b>：通过哈希函数将 key 映射到数组桶位，实现 O(1) 平均查找时间。
        </p>
        <div class="mini-stage" style="padding:12px">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;justify-content:center">
                <div class="ms-ht-key" style="background:rgba(0,229,255,0.1);border:1px solid var(--blue);border-radius:4px;padding:4px 10px;font-size:11px;font-family:var(--mono);transition:all 0.3s">"apple"</div>
                <div style="color:var(--text-muted)">→</div>
                <div class="ms-ht-fn" style="background:rgba(168,85,247,0.1);border:1px solid var(--purple);border-radius:4px;padding:4px 10px;font-size:11px;transition:all 0.3s">hash()</div>
                <div style="color:var(--text-muted)">→</div>
                <div class="ms-ht-idx" style="font-size:11px;font-family:var(--mono);color:var(--text-muted);transition:all 0.3s">bucket ?</div>
            </div>
            <div class="ms-ht-buckets" style="display:flex;gap:4px;justify-content:center">
                <div data-b="0" style="width:40px;min-height:32px;border:1px solid var(--border);border-radius:3px;text-align:center;font-size:9px;padding:2px;transition:all 0.3s"><div style="color:var(--text-muted)">0</div></div>
                <div data-b="1" style="width:40px;min-height:32px;border:1px solid var(--border);border-radius:3px;text-align:center;font-size:9px;padding:2px"><div style="color:var(--text-muted)">1</div></div>
                <div data-b="2" style="width:40px;min-height:32px;border:1px solid var(--border);border-radius:3px;text-align:center;font-size:9px;padding:2px"><div style="color:var(--text-muted)">2</div><div style="color:var(--green)">🍊</div></div>
                <div data-b="3" style="width:40px;min-height:32px;border:1px solid var(--border);border-radius:3px;text-align:center;font-size:9px;padding:2px"><div style="color:var(--text-muted)">3</div></div>
                <div data-b="4" style="width:40px;min-height:32px;border:1px solid var(--border);border-radius:3px;text-align:center;font-size:9px;padding:2px;transition:all 0.3s"><div style="color:var(--text-muted)">4</div></div>
                <div data-b="5" style="width:40px;min-height:32px;border:1px solid var(--border);border-radius:3px;text-align:center;font-size:9px;padding:2px"><div style="color:var(--text-muted)">5</div><div style="color:var(--green)">🍇</div></div>
                <div data-b="6" style="width:40px;min-height:32px;border:1px solid var(--border);border-radius:3px;text-align:center;font-size:9px;padding:2px"><div style="color:var(--text-muted)">6</div></div>
            </div>
        </div>
        <div class="mini-result">💡 哈希表是 HashMap / Dictionary / 对象 的底层实现</div>
    `, `<button class="btn-mini-action" data-run>▶ 插入 "apple"=🍎</button>`);

    var htFn = container.querySelector('.ms-ht-fn');
    var htIdx = container.querySelector('.ms-ht-idx');
    var result = container.querySelector('.mini-result');
    var btn = container.querySelector('[data-run]');
    var buckets = container.querySelectorAll('.ms-ht-buckets > div');

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        result.innerHTML = '⏳ 步骤 1：取 key "apple" ...';
        setTimeout(function() {
            htFn.style.boxShadow = '0 0 10px rgba(168,85,247,0.4)'; htFn.style.background = 'rgba(168,85,247,0.2)';
            result.innerHTML = '⏳ 步骤 2：计算 hash("apple") = 530 % 7 = <b>4</b>';
            setTimeout(function() {
                htFn.style.boxShadow = 'none'; htFn.style.background = 'rgba(168,85,247,0.1)';
                htIdx.textContent = 'bucket 4'; htIdx.style.color = 'var(--yellow)';
                buckets[4].style.borderColor = 'var(--yellow)'; buckets[4].style.background = 'rgba(234,179,8,0.1)';
                result.innerHTML = '⏳ 步骤 3：定位 bucket[4]，写入值 ...';
                setTimeout(function() {
                    htIdx.textContent = 'bucket 4 ✓'; htIdx.style.color = 'var(--green)';
                    buckets[4].style.borderColor = 'var(--green)'; buckets[4].style.background = 'rgba(34,197,94,0.1)';
                    buckets[4].innerHTML = '<div style="color:var(--text-muted)">4</div><div style="color:var(--green)">🍎</div>';
                    result.innerHTML = '✅ <span style="color:var(--green)">插入成功</span>：hash("apple")=4 → bucket[4]=🍎<br>📋 查找 O(1)，冲突时退化为 O(n)';
                    btn.disabled = false;
                }, 700);
            }, 800);
        }, 700);
    };
};

// ==================== 分布式基础 ====================

MiniSimulators.miniClientServer = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            📱 <b>客户端-服务器模型</b>：最基础的分布式通信模式——客户端发起请求，服务器处理并返回响应。
        </p>
        <div class="mini-stage" style="display:flex;align-items:center;justify-content:space-between;padding:16px 24px">
            <div style="text-align:center"><div style="font-size:32px">📱</div><div style="font-size:11px;color:var(--text-dim)">Client</div>
                <div class="ms-cs-c" style="font-size:10px;color:var(--text-muted);margin-top:2px">就绪</div>
            </div>
            <div class="ms-cs-pipe" style="flex:1;margin:0 20px;position:relative;height:40px">
                <div style="position:absolute;top:18px;left:0;right:0;height:3px;background:rgba(255,255,255,0.06);border-radius:2px"></div>
            </div>
            <div style="text-align:center"><div style="font-size:32px">🗄️</div><div style="font-size:11px;color:var(--text-dim)">Server</div>
                <div class="ms-cs-s" style="font-size:10px;color:var(--text-muted);margin-top:2px">监听:8080</div>
            </div>
        </div>
        <div class="mini-result">💡 Web、App、游戏、数据库连接都是 C/S 模型的应用</div>
    `, `<button class="btn-mini-action" data-run>▶ 发起请求</button>`);

    var pipe = container.querySelector('.ms-cs-pipe'), cSt = container.querySelector('.ms-cs-c'), sSt = container.querySelector('.ms-cs-s');
    var result = container.querySelector('.mini-result'), btn = container.querySelector('[data-run]');

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        cSt.textContent = '发送中...'; cSt.style.color = 'var(--blue)';
        result.innerHTML = '⏳ 客户端构建请求并发送 ...';
        miniBall(pipe, { label: 'REQ', color: 'var(--blue)', dur: '0.8s', top: '16px' });
        setTimeout(function() {
            sSt.textContent = '处理中...'; sSt.style.color = 'var(--yellow)';
            result.innerHTML = '⏳ 服务器接收请求，执行业务逻辑 ...';
            setTimeout(function() {
                sSt.textContent = '返回'; sSt.style.color = 'var(--green)';
                var rb = document.createElement('div'); rb.className = 'mini-ball'; rb.textContent = 'RES';
                rb.style.cssText = 'background:var(--green);color:#000;top:22px;transform:translateY(-50%);animation-direction:reverse';
                rb.style.setProperty('--dur', '0.8s'); pipe.appendChild(rb);
                setTimeout(function() { if (rb.parentNode) rb.remove(); }, 800);
                setTimeout(function() {
                    cSt.textContent = '收到 ✓'; cSt.style.color = 'var(--green)';
                    sSt.textContent = '监听:8080'; sSt.style.color = 'var(--text-muted)';
                    result.innerHTML = '✅ <span style="color:var(--green)">请求-响应完成</span><br>📋 Client → Server → Client，一次完整的 C/S 通信';
                    btn.disabled = false;
                }, 900);
            }, 600);
        }, 900);
    };
};

MiniSimulators.miniReplication = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            📋 <b>数据复制</b>：主节点写入数据后同步到从节点，保证多副本一致性和高可用。
        </p>
        <div class="mini-stage" style="padding:14px">
            <div style="display:flex;align-items:flex-start;justify-content:center;gap:16px">
                <div class="ms-rep-primary" style="text-align:center;background:rgba(0,229,255,0.1);border:1px solid var(--blue);border-radius:8px;padding:10px 14px;transition:all 0.3s;min-width:80px">
                    <div style="font-size:20px">🟦</div><div style="font-size:10px;color:var(--blue);font-weight:bold">Primary</div>
                    <div class="ms-rep-pv" style="font-size:10px;font-family:var(--mono);color:var(--text-muted);margin-top:2px">data: --</div>
                </div>
                <div style="display:flex;flex-direction:column;gap:12px;margin-top:14px">
                    <div class="ms-rep-pipe1" style="position:relative;width:60px;height:16px"><div style="position:absolute;top:7px;left:0;right:0;height:2px;background:rgba(255,255,255,0.06)"></div></div>
                    <div class="ms-rep-pipe2" style="position:relative;width:60px;height:16px"><div style="position:absolute;top:7px;left:0;right:0;height:2px;background:rgba(255,255,255,0.06)"></div></div>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px">
                    <div class="ms-rep-r1" style="text-align:center;background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:6px;padding:6px 12px;transition:all 0.3s;min-width:80px">
                        <div style="font-size:16px">🔹</div><div style="font-size:10px;color:var(--text-dim)">Replica 1</div>
                        <div class="ms-rep-r1v" style="font-size:10px;font-family:var(--mono);color:var(--text-muted);margin-top:2px">data: --</div>
                    </div>
                    <div class="ms-rep-r2" style="text-align:center;background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:6px;padding:6px 12px;transition:all 0.3s;min-width:80px">
                        <div style="font-size:16px">🔹</div><div style="font-size:10px;color:var(--text-dim)">Replica 2</div>
                        <div class="ms-rep-r2v" style="font-size:10px;font-family:var(--mono);color:var(--text-muted);margin-top:2px">data: --</div>
                    </div>
                </div>
            </div>
        </div>
        <div class="mini-result">💡 复制提供冗余——任一节点故障不会丢数据</div>
    `, `<button class="btn-mini-action" data-run>▶ 写入 X=42</button>`);

    var pv = container.querySelector('.ms-rep-pv'), r1v = container.querySelector('.ms-rep-r1v'), r2v = container.querySelector('.ms-rep-r2v');
    var r1 = container.querySelector('.ms-rep-r1'), r2 = container.querySelector('.ms-rep-r2');
    var pipe1 = container.querySelector('.ms-rep-pipe1'), pipe2 = container.querySelector('.ms-rep-pipe2');
    var result = container.querySelector('.mini-result'), btn = container.querySelector('[data-run]');

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        pv.textContent = 'data: X=42'; pv.style.color = 'var(--blue)';
        result.innerHTML = '⏳ 数据 X=42 写入 Primary ...';
        setTimeout(function() {
            result.innerHTML = '⏳ 同步到 Replica 1 和 Replica 2 ...';
            miniBall(pipe1, { label: '→', color: 'var(--blue)', dur: '0.6s', top: '7px' });
            miniBall(pipe2, { label: '→', color: 'var(--blue)', dur: '0.8s', top: '7px' });
            setTimeout(function() {
                r1v.textContent = 'data: X=42'; r1v.style.color = 'var(--green)'; r1.style.borderColor = 'var(--green)';
                setTimeout(function() {
                    r2v.textContent = 'data: X=42'; r2v.style.color = 'var(--green)'; r2.style.borderColor = 'var(--green)';
                    result.innerHTML = '✅ <span style="color:var(--green)">复制完成</span><br>📋 3 节点均持有 X=42，任一故障不丢数据';
                    btn.disabled = false;
                }, 400);
            }, 700);
        }, 700);
    };
};

MiniSimulators.miniFailover = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            🔄 <b>故障转移</b>：主节点故障时自动切换到备用节点，保证服务不中断。
        </p>
        <div class="mini-stage" style="display:flex;align-items:center;justify-content:space-around;padding:14px">
            <div class="ms-fo-p" style="text-align:center;background:rgba(34,197,94,0.1);border:2px solid var(--green);border-radius:8px;padding:10px 14px;transition:all 0.3s;min-width:80px">
                <div class="ms-fo-pi" style="font-size:22px">🟢</div>
                <div class="ms-fo-pt" style="font-size:10px;font-weight:bold;color:var(--green)">Primary</div>
                <div class="ms-fo-ps" style="font-size:9px;color:var(--text-muted)">运行中</div>
            </div>
            <div class="ms-fo-det" style="text-align:center;transition:all 0.3s">
                <div class="ms-fo-di" style="font-size:20px">👁️</div>
                <div style="font-size:9px;color:var(--text-muted)">故障检测</div>
            </div>
            <div class="ms-fo-s" style="text-align:center;background:rgba(255,255,255,0.03);border:2px solid var(--border);border-radius:8px;padding:10px 14px;transition:all 0.3s;min-width:80px;opacity:0.5">
                <div class="ms-fo-si" style="font-size:22px">⏸️</div>
                <div class="ms-fo-st" style="font-size:10px;color:var(--text-muted)">Standby</div>
                <div class="ms-fo-ss" style="font-size:9px;color:var(--text-muted)">待命中</div>
            </div>
        </div>
        <div class="mini-result">💡 故障转移让系统在单点故障时仍能持续服务</div>
    `, `<button class="btn-mini-action" data-run>💥 模拟主节点故障</button>`);

    var p = container.querySelector('.ms-fo-p'), s = container.querySelector('.ms-fo-s');
    var det = container.querySelector('.ms-fo-det'), result = container.querySelector('.mini-result'), btn = container.querySelector('[data-run]');

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        p.style.borderColor = 'var(--red)'; p.style.background = 'rgba(239,68,68,0.15)';
        container.querySelector('.ms-fo-pi').textContent = '🔴';
        container.querySelector('.ms-fo-ps').textContent = '宕机！';
        result.innerHTML = '💥 Primary 节点发生故障！';
        setTimeout(function() {
            container.querySelector('.ms-fo-di').textContent = '🚨';
            det.style.transform = 'scale(1.2)';
            result.innerHTML = '⏳ 故障检测器发现 Primary 无响应 ...';
            setTimeout(function() {
                det.style.transform = 'scale(1)'; container.querySelector('.ms-fo-di').textContent = '👁️';
                s.style.opacity = '1'; s.style.borderColor = 'var(--yellow)'; s.style.background = 'rgba(234,179,8,0.1)';
                container.querySelector('.ms-fo-si').textContent = '⚡';
                container.querySelector('.ms-fo-ss').textContent = '提升中...';
                result.innerHTML = '⏳ 将 Standby 提升为新 Primary ...';
                setTimeout(function() {
                    s.style.borderColor = 'var(--green)'; s.style.background = 'rgba(34,197,94,0.1)';
                    container.querySelector('.ms-fo-si').textContent = '🟢';
                    container.querySelector('.ms-fo-st').textContent = 'Primary ★';
                    container.querySelector('.ms-fo-st').style.color = 'var(--green)';
                    container.querySelector('.ms-fo-ss').textContent = '运行中';
                    p.style.opacity = '0.4';
                    container.querySelector('.ms-fo-pt').textContent = '(已下线)';
                    result.innerHTML = '✅ <span style="color:var(--green)">故障转移完成</span><br>📋 Standby 已成为新 Primary，对用户几乎透明';
                    btn.disabled = false;
                }, 800);
            }, 800);
        }, 700);
    };
};

MiniSimulators.miniCache = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            ⚡ <b>缓存机制</b>：热点数据放在快速存储中，命中直接返回，未命中则回源查询。
        </p>
        <div class="mini-stage" style="padding:12px">
            <div style="display:flex;align-items:center;justify-content:space-around;gap:6px">
                <div style="text-align:center;min-width:44px"><div style="font-size:20px">📱</div><div style="font-size:9px;color:var(--text-dim)">请求</div></div>
                <div style="color:var(--text-muted)">→</div>
                <div class="ms-cache-box" style="text-align:center;background:rgba(0,229,255,0.08);border:1px solid var(--blue);border-radius:6px;padding:8px 12px;min-width:60px;transition:all 0.3s">
                    <div style="font-size:18px">⚡</div><div style="font-size:9px;color:var(--blue)">缓存</div>
                    <div class="ms-cache-st" style="font-size:9px;color:var(--text-muted)">空</div>
                </div>
                <div style="color:var(--text-muted)">→</div>
                <div class="ms-db-box" style="text-align:center;background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:6px;padding:8px 12px;min-width:60px;transition:all 0.3s">
                    <div style="font-size:18px">🗄️</div><div style="font-size:9px;color:var(--text-dim)">数据库</div>
                    <div style="font-size:9px;color:var(--text-muted)">~50ms</div>
                </div>
            </div>
        </div>
        <div class="mini-result">💡 缓存命中率越高，系统整体性能越好</div>
    `, `<button class="btn-mini-action" data-miss>🔴 缓存未命中</button><button class="btn-mini-action" data-hit>🟢 缓存命中</button>`);

    var cacheBox = container.querySelector('.ms-cache-box'), dbBox = container.querySelector('.ms-db-box');
    var cacheSt = container.querySelector('.ms-cache-st');
    var result = container.querySelector('.mini-result');
    var btnMiss = container.querySelector('[data-miss]'), btnHit = container.querySelector('[data-hit]');

    btnMiss.onclick = function() {
        btnMiss.disabled = true; btnHit.disabled = true;
        cacheBox.style.borderColor = 'var(--red)'; cacheSt.textContent = 'MISS'; cacheSt.style.color = 'var(--red)';
        result.innerHTML = '⏳ 缓存未命中！回源数据库 ...';
        setTimeout(function() {
            dbBox.style.borderColor = 'var(--yellow)'; dbBox.style.background = 'rgba(234,179,8,0.1)';
            result.innerHTML = '⏳ 数据库查询中 (~50ms)';
            setTimeout(function() {
                dbBox.style.borderColor = 'var(--green)'; dbBox.style.background = 'rgba(34,197,94,0.08)';
                cacheSt.textContent = '已缓存 ✓'; cacheSt.style.color = 'var(--green)'; cacheBox.style.borderColor = 'var(--green)';
                result.innerHTML = '✅ <span style="color:var(--yellow)">缓存未命中</span>：总耗时 ~55ms<br>📋 下次命中仅需 ~1ms';
                btnMiss.disabled = false; btnHit.disabled = false;
                dbBox.style.borderColor = 'var(--border)'; dbBox.style.background = 'rgba(255,255,255,0.03)';
            }, 900);
        }, 500);
    };

    btnHit.onclick = function() {
        btnMiss.disabled = true; btnHit.disabled = true;
        cacheSt.textContent = '已缓存 ✓'; cacheSt.style.color = 'var(--green)'; cacheBox.style.borderColor = 'var(--green)';
        cacheBox.style.boxShadow = '0 0 12px rgba(34,197,94,0.3)';
        result.innerHTML = '⚡ 缓存命中！直接返回';
        setTimeout(function() {
            cacheBox.style.boxShadow = 'none';
            result.innerHTML = '✅ <span style="color:var(--green)">缓存命中</span>：~1ms 返回<br>📋 比数据库快 50x！Redis/Memcached 常用';
            btnMiss.disabled = false; btnHit.disabled = false;
        }, 500);
    };
};

// ==================== 工程实践 ====================

MiniSimulators.miniUml = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            📊 <b>UML序列图</b>：可视化组件间的交互时序——谁发什么消息给谁，从上到下排列。
        </p>
        <div class="mini-stage" style="padding:10px;overflow-x:auto;position:relative;min-height:170px">
            <div style="display:flex;gap:0;justify-content:space-around;margin-bottom:4px">
                <div style="text-align:center;width:60px;padding:4px;background:rgba(0,229,255,0.1);border:1px solid var(--blue);border-radius:4px;font-size:10px;color:var(--blue)">👤 用户</div>
                <div style="text-align:center;width:60px;padding:4px;background:rgba(168,85,247,0.1);border:1px solid var(--purple);border-radius:4px;font-size:10px;color:var(--purple)">🖥️ 前端</div>
                <div style="text-align:center;width:60px;padding:4px;background:rgba(234,179,8,0.1);border:1px solid var(--yellow);border-radius:4px;font-size:10px;color:var(--yellow)">⚙️ 后端</div>
                <div style="text-align:center;width:60px;padding:4px;background:rgba(34,197,94,0.1);border:1px solid var(--green);border-radius:4px;font-size:10px;color:var(--green)">🗄️ DB</div>
            </div>
            <div style="display:flex;gap:0;justify-content:space-around">
                <div style="width:60px;display:flex;justify-content:center"><div style="width:1px;height:120px;background:rgba(0,229,255,0.2)"></div></div>
                <div style="width:60px;display:flex;justify-content:center"><div style="width:1px;height:120px;background:rgba(168,85,247,0.2)"></div></div>
                <div style="width:60px;display:flex;justify-content:center"><div style="width:1px;height:120px;background:rgba(234,179,8,0.2)"></div></div>
                <div style="width:60px;display:flex;justify-content:center"><div style="width:1px;height:120px;background:rgba(34,197,94,0.2)"></div></div>
            </div>
            <div class="ms-uml-msgs" style="position:absolute;top:55px;left:0;right:0;padding:0 10px"></div>
        </div>
        <div class="mini-result">💡 序列图是系统设计面试中最常用的沟通工具</div>
    `, `<button class="btn-mini-action" data-run>▶ 播放登录流程</button>`);

    var msgs = container.querySelector('.ms-uml-msgs');
    var result = container.querySelector('.mini-result');
    var btn = container.querySelector('[data-run]');
    var steps = [
        { y: 0, text: '① 用户 ──── login() ────→ 前端', color: 'var(--blue)' },
        { y: 20, text: '② 前端 ──── POST /auth ──→ 后端', color: 'var(--purple)' },
        { y: 40, text: '③ 后端 ──── SELECT user ──→ DB', color: 'var(--yellow)' },
        { y: 60, text: '④ DB ──── result ────────→ 后端', color: 'var(--green)' },
        { y: 80, text: '⑤ 后端 ──── JWT token ───→ 前端', color: 'var(--yellow)' },
        { y: 100, text: '⑥ 前端 ──── 登录成功 ────→ 用户', color: 'var(--purple)' }
    ];

    if (btn) btn.onclick = function() {
        btn.disabled = true; msgs.innerHTML = '';
        var i = 0;
        function showStep() {
            if (i >= steps.length) {
                result.innerHTML = '✅ <span style="color:var(--green)">序列图播放完毕</span><br>📋 6 步交互展示了登录请求的完整生命周期';
                btn.disabled = false; return;
            }
            var s = steps[i];
            var div = document.createElement('div');
            div.style.cssText = 'position:absolute;top:' + s.y + 'px;left:10px;right:10px;font-size:9px;font-family:var(--mono);color:' + s.color + ';opacity:0;transition:opacity 0.3s;white-space:nowrap';
            div.textContent = s.text; msgs.appendChild(div);
            requestAnimationFrame(function() { div.style.opacity = '1'; });
            result.innerHTML = '⏳ 步骤 ' + (i + 1) + '/' + steps.length;
            i++; setTimeout(showStep, 500);
        }
        showStep();
    };
};

MiniSimulators.miniSdlc = function(container) {
    if (!container) return;
    var phases = [
        { icon: '📐', name: '设计', color: 'var(--blue)' },
        { icon: '💻', name: '实现', color: 'var(--purple)' },
        { icon: '🧪', name: '测试', color: 'var(--yellow)' },
        { icon: '🚀', name: '部署', color: 'var(--green)' },
        { icon: '📊', name: '监控', color: 'var(--red)' }
    ];
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            🔄 <b>SDLC</b>：设计→实现→测试→部署→监控的持续迭代循环。
        </p>
        <div class="mini-stage" style="padding:14px">
            <div class="ms-sdlc-phases" style="display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap">
                ${phases.map(function(p, idx) {
                    return '<div class="ms-sdlc-p" style="text-align:center;background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:6px;padding:8px 10px;min-width:54px;transition:all 0.3s"><div style="font-size:18px">' + p.icon + '</div><div style="font-size:9px;color:var(--text-dim)">' + p.name + '</div></div>' + (idx < phases.length - 1 ? '<div style="font-size:12px;color:var(--text-muted)">→</div>' : '<div style="font-size:12px;color:var(--text-muted)">↻</div>');
                }).join('')}
            </div>
        </div>
        <div class="mini-result">💡 每个阶段的输出是下个阶段的输入，持续迭代</div>
    `, `<button class="btn-mini-action" data-run>▶ 播放迭代</button>`);

    var phaseEls = container.querySelectorAll('.ms-sdlc-p');
    var result = container.querySelector('.mini-result'), btn = container.querySelector('[data-run]');

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        phaseEls.forEach(function(el) { el.style.borderColor = 'var(--border)'; el.style.background = 'rgba(255,255,255,0.03)'; el.style.boxShadow = 'none'; });
        var i = 0;
        function lightPhase() {
            if (i >= phases.length) {
                phaseEls.forEach(function(el, idx) { el.style.borderColor = phases[idx].color; el.style.background = 'rgba(34,197,94,0.08)'; });
                result.innerHTML = '✅ <span style="color:var(--green)">一轮迭代完成</span> → 回到设计开始下一轮<br>📋 敏捷 Sprint 通常 1-4 周';
                btn.disabled = false; return;
            }
            if (i > 0) { phaseEls[i-1].style.boxShadow = 'none'; phaseEls[i-1].style.borderColor = phases[i-1].color; }
            phaseEls[i].style.borderColor = phases[i].color; phaseEls[i].style.background = 'rgba(0,229,255,0.15)';
            phaseEls[i].style.boxShadow = '0 0 10px rgba(0,229,255,0.2)';
            result.innerHTML = '⏳ 当前: ' + phases[i].icon + ' ' + phases[i].name;
            i++; setTimeout(lightPhase, 700);
        }
        lightPhase();
    };
};

MiniSimulators.miniMonolith = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            🏢 <b>单体架构</b>：所有功能打包在单一部署单元中。简单直接，但规模增长后难以维护。
        </p>
        <div class="mini-stage" style="padding:14px;display:flex;justify-content:center">
            <div style="border:2px solid var(--blue);border-radius:10px;padding:14px;text-align:center;min-width:220px">
                <div style="font-size:12px;font-weight:bold;color:var(--blue);margin-bottom:10px">🏢 单体应用</div>
                <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">
                    <div class="ms-mono-m" style="background:rgba(0,229,255,0.1);border:1px solid var(--blue);border-radius:4px;padding:4px 10px;font-size:10px;transition:all 0.3s">🖼️ UI层</div>
                    <div class="ms-mono-m" style="background:rgba(168,85,247,0.1);border:1px solid var(--purple);border-radius:4px;padding:4px 10px;font-size:10px;transition:all 0.3s">⚙️ 业务逻辑</div>
                    <div class="ms-mono-m" style="background:rgba(234,179,8,0.1);border:1px solid var(--yellow);border-radius:4px;padding:4px 10px;font-size:10px;transition:all 0.3s">📊 数据访问</div>
                </div>
                <div style="margin-top:8px;border-top:1px dashed var(--border);padding-top:6px">
                    <div class="ms-mono-m" style="background:rgba(34,197,94,0.1);border:1px solid var(--green);border-radius:4px;padding:4px 10px;font-size:10px;display:inline-block;transition:all 0.3s">🗄️ 数据库</div>
                </div>
            </div>
        </div>
        <div class="mini-result">💡 单体适合小团队和初期项目</div>
    `, `<button class="btn-mini-action" data-run>▶ 展示数据流</button>`);

    var modules = container.querySelectorAll('.ms-mono-m');
    var result = container.querySelector('.mini-result'), btn = container.querySelector('[data-run]');
    var labels = ['请求到达 UI 层', 'UI 调用业务逻辑层', '业务层查询数据访问层', '数据访问层操作数据库'];

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        modules.forEach(function(m) { m.style.boxShadow = 'none'; });
        var i = 0;
        function lightModule() {
            if (i >= modules.length) {
                result.innerHTML = '✅ <span style="color:var(--green)">请求处理完成</span><br>📋 所有层紧密耦合——部署简单但牵一发动全身';
                btn.disabled = false; return;
            }
            if (i > 0) modules[i-1].style.boxShadow = 'none';
            modules[i].style.boxShadow = '0 0 12px rgba(0,229,255,0.4)';
            result.innerHTML = '⏳ ' + labels[i]; i++;
            setTimeout(lightModule, 700);
        }
        lightModule();
    };
};

MiniSimulators.miniScaling = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            📈 <b>扩展</b>：垂直扩展(Scale Up)升级单机，水平扩展(Scale Out)增加机器。
        </p>
        <div class="mini-stage" style="padding:12px">
            <div style="display:flex;gap:16px">
                <div style="flex:1;text-align:center">
                    <div style="font-size:11px;color:var(--yellow);font-weight:bold;margin-bottom:8px">⬆️ 垂直扩展</div>
                    <div style="display:flex;justify-content:center;align-items:flex-end;height:60px">
                        <div class="ms-sc-vbox" style="width:40px;height:30px;background:rgba(234,179,8,0.15);border:1px solid var(--yellow);border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:14px;transition:all 0.8s">🖥️</div>
                    </div>
                    <div class="ms-sc-vt" style="font-size:9px;color:var(--text-muted);margin-top:4px">2核 4GB</div>
                </div>
                <div style="width:1px;background:var(--border)"></div>
                <div style="flex:1;text-align:center">
                    <div style="font-size:11px;color:var(--green);font-weight:bold;margin-bottom:8px">↔️ 水平扩展</div>
                    <div class="ms-sc-hori" style="display:flex;justify-content:center;align-items:center;height:60px;gap:4px">
                        <div style="width:30px;height:30px;background:rgba(34,197,94,0.15);border:1px solid var(--green);border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:12px">🖥️</div>
                    </div>
                    <div class="ms-sc-ht" style="font-size:9px;color:var(--text-muted);margin-top:4px">1 台</div>
                </div>
            </div>
        </div>
        <div class="mini-result">💡 垂直有硬件上限，水平理论无上限但架构更复杂</div>
    `, `<button class="btn-mini-action" data-vert>⬆️ 垂直扩展</button><button class="btn-mini-action" data-hori>↔️ 水平扩展</button>`);

    var vbox = container.querySelector('.ms-sc-vbox'), vt = container.querySelector('.ms-sc-vt');
    var hori = container.querySelector('.ms-sc-hori'), ht = container.querySelector('.ms-sc-ht');
    var result = container.querySelector('.mini-result');

    container.querySelector('[data-vert]').onclick = function() {
        var btn = container.querySelector('[data-vert]'); btn.disabled = true;
        vbox.style.width = '50px'; vbox.style.height = '40px'; vbox.style.fontSize = '18px'; vt.textContent = '4核 8GB';
        setTimeout(function() {
            vbox.style.width = '60px'; vbox.style.height = '50px'; vbox.style.fontSize = '22px'; vt.textContent = '16核 64GB';
            vbox.style.boxShadow = '0 0 12px rgba(234,179,8,0.3)';
            setTimeout(function() {
                vbox.style.boxShadow = 'none';
                result.innerHTML = '✅ <span style="color:var(--yellow)">垂直扩展</span>：2核→16核, 4GB→64GB<br>📋 简单无需改代码 | 有硬件天花板';
                btn.disabled = false;
            }, 600);
        }, 600);
    };

    container.querySelector('[data-hori]').onclick = function() {
        var btn = container.querySelector('[data-hori]'); btn.disabled = true;
        var box = '<div style="width:30px;height:30px;background:rgba(34,197,94,0.15);border:1px solid var(--green);border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:12px;animation:bounceIn 0.3s">🖥️</div>';
        setTimeout(function() {
            hori.innerHTML += box; ht.textContent = '2 台';
            setTimeout(function() {
                hori.innerHTML += box; ht.textContent = '3 台';
                setTimeout(function() {
                    result.innerHTML = '✅ <span style="color:var(--green)">水平扩展</span>：1台→3台<br>📋 无上限+容错 | 需要负载均衡';
                    btn.disabled = false;
                }, 600);
            }, 600);
        }, 600);
    };
};

MiniSimulators.miniIdempotent = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            🔁 <b>幂等性</b>：同一操作执行一次和多次结果完全相同。网络重试和消息去重的关键保障。
        </p>
        <div class="mini-stage" style="padding:14px">
            <div style="display:flex;align-items:center;justify-content:space-around;gap:8px">
                <div style="text-align:center;min-width:60px">
                    <div style="font-size:22px">📱</div><div style="font-size:10px;color:var(--text-dim)">客户端</div>
                    <div class="ms-idem-cnt" style="font-size:10px;font-family:var(--mono);color:var(--text-muted)">发送 0 次</div>
                </div>
                <div class="ms-idem-pipe" style="flex:1;position:relative;height:40px;max-width:100px">
                    <div style="position:absolute;top:18px;left:0;right:0;height:2px;background:rgba(255,255,255,0.06)"></div>
                </div>
                <div class="ms-idem-srv" style="text-align:center;background:rgba(0,229,255,0.08);border:1px solid var(--blue);border-radius:8px;padding:10px 14px;min-width:100px;transition:all 0.3s">
                    <div style="font-size:18px">🗄️</div><div style="font-size:10px;color:var(--blue)">服务器</div>
                    <div class="ms-idem-val" style="font-size:12px;font-weight:bold;font-family:var(--mono);color:var(--green);margin-top:2px">balance = 1000</div>
                </div>
            </div>
        </div>
        <div class="mini-result">💡 PUT/DELETE 天然幂等，POST 需要去重机制</div>
    `, `<button class="btn-mini-action" data-run>▶ 发送 3 次相同请求</button>`);

    var cnt = container.querySelector('.ms-idem-cnt'), val = container.querySelector('.ms-idem-val');
    var srv = container.querySelector('.ms-idem-srv'), pipe = container.querySelector('.ms-idem-pipe');
    var result = container.querySelector('.mini-result'), btn = container.querySelector('[data-run]');

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        var sendNum = 0;
        result.innerHTML = '⏳ 发送 PUT /balance {value: 1000} 三次 ...';
        function sendOne() {
            sendNum++;
            cnt.textContent = '发送 ' + sendNum + ' 次'; cnt.style.color = 'var(--blue)';
            miniBall(pipe, { label: 'PUT', color: sendNum === 1 ? 'var(--blue)' : 'var(--yellow)', dur: '0.5s', top: '18px' });
            setTimeout(function() {
                srv.style.boxShadow = '0 0 8px rgba(0,229,255,0.3)';
                val.textContent = 'balance = 1000';
                result.innerHTML = '⏳ 第 ' + sendNum + ' 次：balance = 1000' + (sendNum > 1 ? ' (不变 ✓)' : '');
                setTimeout(function() {
                    srv.style.boxShadow = 'none';
                    if (sendNum < 3) { sendOne(); }
                    else {
                        cnt.style.color = 'var(--green)';
                        result.innerHTML = '✅ <span style="color:var(--green)">幂等性验证通过</span><br>📋 发 3 次 PUT balance=1000，结果始终 1000<br>📋 非幂等 POST 可能创建 3 条重复记录！';
                        btn.disabled = false;
                    }
                }, 400);
            }, 600);
        }
        sendOne();
    };
};

// ==================== 架构专属概念小模拟（6个，配合架构课新增前置） ====================

// 负载均衡：请求被分发到多台后端，某台宕机后流量自动切走
MiniSimulators.miniLoadBalance = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            ⚖️ <b>负载均衡</b>：负载均衡器把进来的请求轮流分发到多台后端实例，平摊压力；某台宕机后会被摘除，流量自动转给健康节点。
        </p>
        <div class="mini-stage" style="padding:16px 18px">
            <div style="display:flex;align-items:center;justify-content:center;gap:14px">
                <div style="text-align:center"><div style="font-size:24px">👤</div><div style="font-size:10px;color:var(--text-dim)">客户端</div></div>
                <div style="font-size:18px;color:var(--blue)">→</div>
                <div style="text-align:center"><div style="font-size:24px">⚖️</div><div style="font-size:10px;color:var(--blue)">LB</div></div>
                <div style="font-size:18px;color:var(--blue)">→</div>
                <div id="lb-nodes" style="display:flex;gap:8px">
                    <div class="lb-srv" data-i="0" style="padding:8px 12px;border:1px solid var(--green);border-radius:6px;background:rgba(34,197,94,.12);text-align:center;transition:all .3s"><div style="font-size:18px">🖥️</div><div style="font-size:9px;color:var(--green)">S1</div><div class="lb-cnt" style="font-size:9px;color:var(--text-muted)">0</div></div>
                    <div class="lb-srv" data-i="1" style="padding:8px 12px;border:1px solid var(--green);border-radius:6px;background:rgba(34,197,94,.12);text-align:center;transition:all .3s"><div style="font-size:18px">🖥️</div><div style="font-size:9px;color:var(--green)">S2</div><div class="lb-cnt" style="font-size:9px;color:var(--text-muted)">0</div></div>
                    <div class="lb-srv" data-i="2" style="padding:8px 12px;border:1px solid var(--green);border-radius:6px;background:rgba(34,197,94,.12);text-align:center;transition:all .3s"><div style="font-size:18px">🖥️</div><div style="font-size:9px;color:var(--green)">S3</div><div class="lb-cnt" style="font-size:9px;color:var(--text-muted)">0</div></div>
                </div>
            </div>
        </div>
        <div class="mini-result">💡 点击「发请求」看轮询分发；点击「S2宕机」看流量自动切走</div>
    `, `<button class="btn-mini-action" data-run>▶ 发 6 个请求</button> <button class="btn-mini-action" data-kill>💥 S2 宕机</button>`);

    var result = container.querySelector('.mini-result');
    var srvs = container.querySelectorAll('.lb-srv');
    var counts = [0, 0, 0];
    var dead = [false, false, false];
    var btn = container.querySelector('[data-run]');
    var killBtn = container.querySelector('[data-kill]');

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        var sent = 0, rr = 0;
        var timer = setInterval(function() {
            if (sent >= 6) { clearInterval(timer); btn.disabled = false; result.innerHTML = '✅ 轮询分发完成：S1=' + counts[0] + ' S2=' + counts[1] + ' S3=' + counts[2] + '（宕机节点被跳过）'; return; }
            var tries = 0;
            while (dead[rr % 3] && tries < 3) { rr++; tries++; }
            var idx = rr % 3; rr++;
            if (!dead[idx]) {
                counts[idx]++;
                srvs[idx].querySelector('.lb-cnt').textContent = counts[idx];
                srvs[idx].style.boxShadow = '0 0 12px rgba(0,229,255,.6)';
                setTimeout((function(s){ return function(){ s.style.boxShadow = 'none'; }; })(srvs[idx]), 250);
                result.innerHTML = '📨 请求 ' + (sent + 1) + ' → S' + (idx + 1);
            }
            sent++;
        }, 450);
    };

    if (killBtn) killBtn.onclick = function() {
        dead[1] = true;
        srvs[1].style.borderColor = 'var(--red)';
        srvs[1].style.background = 'rgba(239,68,68,.15)';
        srvs[1].querySelector('.lb-cnt').textContent = '✗';
        srvs[1].style.opacity = '.5';
        result.innerHTML = '💥 <span style="color:var(--red)">S2 宕机</span>，健康检查将其摘除，后续请求只发往 S1/S3';
        killBtn.disabled = true;
    };
};

// 发布订阅：生产者发消息到主题，多个订阅者各自收到副本
MiniSimulators.miniPubSub = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            📣 <b>发布订阅</b>：生产者把消息发到「主题」，而不是直接发给某人；所有订阅了该主题的消费者各自收到一份副本，彼此互不知晓，实现解耦。
        </p>
        <div class="mini-stage" style="padding:16px 18px">
            <div style="display:flex;align-items:center;justify-content:space-between">
                <div style="text-align:center"><div style="font-size:24px">📤</div><div style="font-size:10px;color:var(--blue)">生产者</div></div>
                <div class="ps-pipe" style="flex:1;margin:0 10px;position:relative;height:40px">
                    <div style="position:absolute;top:50%;left:0;right:0;height:2px;background:rgba(255,255,255,.1)"></div>
                    <div style="position:absolute;top:2px;left:50%;transform:translateX(-50%);padding:2px 8px;border:1px solid var(--purple);border-radius:4px;font-size:10px;color:var(--purple);background:rgba(168,85,247,.12)">📋 主题 orders</div>
                </div>
                <div style="display:flex;flex-direction:column;gap:6px">
                    <div class="ps-sub" data-i="0" style="padding:5px 10px;border:1px solid var(--border);border-radius:5px;font-size:11px;transition:all .3s">📥 邮件服务</div>
                    <div class="ps-sub" data-i="1" style="padding:5px 10px;border:1px solid var(--border);border-radius:5px;font-size:11px;transition:all .3s">📥 库存服务</div>
                    <div class="ps-sub" data-i="2" style="padding:5px 10px;border:1px solid var(--border);border-radius:5px;font-size:11px;transition:all .3s">📥 分析服务</div>
                </div>
            </div>
        </div>
        <div class="mini-result">💡 点击「发布事件」，看一条消息如何被 3 个订阅者同时收到</div>
    `, `<button class="btn-mini-action" data-run>▶ 发布 OrderCreated 事件</button>`);

    var result = container.querySelector('.mini-result');
    var pipe = container.querySelector('.ps-pipe');
    var subs = container.querySelectorAll('.ps-sub');
    var btn = container.querySelector('[data-run]');

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        result.innerHTML = '📤 生产者发布 <b>OrderCreated</b> 到主题 orders ...';
        miniBall(pipe, { label: 'evt', color: 'var(--purple)', dur: '0.8s', top: '50%' });
        setTimeout(function() {
            result.innerHTML = '📋 主题广播中，向所有订阅者各投递一份...';
            subs.forEach(function(s, i) {
                var raw = s.textContent.replace('📥 ', '');
                setTimeout(function() {
                    s.style.borderColor = 'var(--green)';
                    s.style.background = 'rgba(34,197,94,.12)';
                    s.style.color = 'var(--green)';
                    s.innerHTML = '✅ ' + raw + ' 已处理';
                    if (i === subs.length - 1) {
                        result.innerHTML = '✅ <span style="color:var(--green)">一次发布，三方各收一份</span> — 生产者无需知道有谁在订阅，新增订阅者零改动';
                        btn.disabled = false;
                    }
                }, 300 + i * 350);
            });
        }, 800);
    };
};

// 一致性哈希：哈希环上路由 key，增删节点只迁移少量数据
MiniSimulators.miniConsistentHash = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            🔵 <b>一致性哈希</b>：把节点和 key 都哈希到一个环上，key 顺时针归属最近的节点。增删节点时，只有相邻一小段 key 需要迁移，而不是全部重新分布。
        </p>
        <div class="mini-stage" style="padding:12px 18px">
            <div style="display:flex;gap:16px;align-items:center;justify-content:center;flex-wrap:wrap">
                <div style="font-size:48px">🔵</div>
                <div style="font-size:12px;color:var(--text-dim);line-height:1.8">
                    <div>环上节点：<span class="ch-nodes" style="color:var(--blue);font-family:var(--mono)">A(0°) · B(120°) · C(240°)</span></div>
                    <div class="ch-route" style="margin-top:4px">key 路由：顺时针找到的第一个节点</div>
                </div>
            </div>
        </div>
        <div class="mini-result">💡 点击「路由 key」看归属；点击「加节点 D」看只迁移少量 key</div>
    `, `<button class="btn-mini-action" data-run>▶ 路由 4 个 key</button> <button class="btn-mini-action" data-add>➕ 加节点 D</button>`);

    var result = container.querySelector('.mini-result');
    var routeEl = container.querySelector('.ch-route');
    var nodesEl = container.querySelector('.ch-nodes');
    var btn = container.querySelector('[data-run]');
    var addBtn = container.querySelector('[data-add]');
    var hasD = false;

    function owner(angle) {
        if (hasD) {
            if (angle <= 0 || angle > 300) return 'A';
            if (angle <= 120) return 'B';
            if (angle <= 240) return 'C';
            return 'D';
        }
        if (angle <= 0 || angle > 240) return 'A';
        if (angle <= 120) return 'B';
        return 'C';
    }

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        var keys = [{ k: 'user:7', a: 60 }, { k: 'cart:9', a: 150 }, { k: 'ord:3', a: 270 }, { k: 'img:1', a: 320 }];
        var i = 0;
        var t = setInterval(function() {
            if (i >= keys.length) { clearInterval(t); btn.disabled = false; return; }
            var kk = keys[i];
            routeEl.innerHTML = 'hash(<b>' + kk.k + '</b>)=' + kk.a + '° → 顺时针归属节点 <span style="color:var(--green)">' + owner(kk.a) + '</span>';
            i++;
        }, 700);
    };

    if (addBtn) addBtn.onclick = function() {
        hasD = true;
        nodesEl.textContent = 'A(0°) · B(120°) · C(240°) · D(300°)';
        result.innerHTML = '➕ <span style="color:var(--green)">加入节点 D(300°)</span> — 只有 240°~300° 这段 key 从 A 迁到 D，其余 key 归属不变（迁移量最小化）';
        addBtn.disabled = true;
    };
};

// 数据分片：按 key 把数据水平拆到多个分片
MiniSimulators.miniSharding = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            🗂️ <b>数据分片</b>：单库存不下时，按分片键（如 user_id）把数据水平拆到多个分片，每个分片只存一部分，从而突破单机容量与吞吐上限。
        </p>
        <div class="mini-stage" style="padding:16px 18px">
            <div style="display:flex;gap:10px;justify-content:center">
                <div class="sh-box" data-i="0" style="flex:1;max-width:110px;border:1px solid var(--blue);border-radius:6px;padding:8px;text-align:center"><div style="font-size:11px;color:var(--blue)">分片0<br><small style="color:var(--text-muted)">id%3==0</small></div><div class="sh-items" style="margin-top:6px;min-height:40px;font-size:10px;color:var(--text-dim)"></div></div>
                <div class="sh-box" data-i="1" style="flex:1;max-width:110px;border:1px solid var(--purple);border-radius:6px;padding:8px;text-align:center"><div style="font-size:11px;color:var(--purple)">分片1<br><small style="color:var(--text-muted)">id%3==1</small></div><div class="sh-items" style="margin-top:6px;min-height:40px;font-size:10px;color:var(--text-dim)"></div></div>
                <div class="sh-box" data-i="2" style="flex:1;max-width:110px;border:1px solid var(--green);border-radius:6px;padding:8px;text-align:center"><div style="font-size:11px;color:var(--green)">分片2<br><small style="color:var(--text-muted)">id%3==2</small></div><div class="sh-items" style="margin-top:6px;min-height:40px;font-size:10px;color:var(--text-dim)"></div></div>
            </div>
        </div>
        <div class="mini-result">💡 点击「写入数据」，看每条记录按 id%3 落到对应分片</div>
    `, `<button class="btn-mini-action" data-run>▶ 写入 9 条记录</button>`);

    var result = container.querySelector('.mini-result');
    var boxes = container.querySelectorAll('.sh-box');
    var btn = container.querySelector('[data-run]');

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        boxes.forEach(function(b){ b.querySelector('.sh-items').innerHTML = ''; });
        var ids = [101, 102, 103, 104, 105, 106, 107, 108, 109];
        var i = 0;
        var t = setInterval(function() {
            if (i >= ids.length) { clearInterval(t); btn.disabled = false; result.innerHTML = '✅ 9 条记录按 <b>id%3</b> 均匀落到 3 个分片，单分片只承担 1/3 负载'; return; }
            var id = ids[i];
            var shard = id % 3;
            var box = boxes[shard];
            var items = box.querySelector('.sh-items');
            var tag = document.createElement('div');
            tag.textContent = '#' + id;
            tag.style.cssText = 'display:inline-block;margin:1px;padding:1px 4px;border-radius:3px;background:rgba(255,255,255,.08)';
            items.appendChild(tag);
            box.style.boxShadow = '0 0 12px rgba(0,229,255,.4)';
            setTimeout((function(bx){ return function(){ bx.style.boxShadow = 'none'; }; })(box), 250);
            result.innerHTML = '✍️ 写入 #' + id + ' → ' + id + '%3=' + shard + ' → 分片' + shard;
            i++;
        }, 420);
    };
};

// 网络分区：节点间网络中断，集群被分成互不可达的两半
MiniSimulators.miniPartition = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            🔌 <b>网络分区</b>：分布式节点之间的网络中断，集群被分隔成几组互相看不见的子群。这是 CAP 定理里那个必然会发生、必须正视的「P」。
        </p>
        <div class="mini-stage" style="padding:18px">
            <div style="display:flex;align-items:center;justify-content:center;gap:10px">
                <div style="display:flex;gap:8px">
                    <div style="text-align:center"><div style="font-size:22px">🖥️</div><div style="font-size:9px;color:var(--green)">N1</div></div>
                    <div style="text-align:center"><div style="font-size:22px">🖥️</div><div style="font-size:9px;color:var(--green)">N2</div></div>
                </div>
                <div class="pt-link" style="width:60px;text-align:center;font-size:18px;color:var(--green);transition:all .3s">🔗</div>
                <div style="display:flex;gap:8px">
                    <div style="text-align:center"><div style="font-size:22px">🖥️</div><div style="font-size:9px;color:var(--green)">N3</div></div>
                    <div style="text-align:center"><div style="font-size:22px">🖥️</div><div style="font-size:9px;color:var(--green)">N4</div></div>
                </div>
            </div>
        </div>
        <div class="mini-result">💡 点击「制造分区」，看集群裂成 {N1,N2} 与 {N3,N4} 两个互不可达的子群</div>
    `, `<button class="btn-mini-action" data-run>💥 制造网络分区</button> <button class="btn-mini-action" data-heal>🔧 恢复</button>`);

    var result = container.querySelector('.mini-result');
    var link = container.querySelector('.pt-link');
    var btn = container.querySelector('[data-run]');
    var healBtn = container.querySelector('[data-heal]');

    if (btn) btn.onclick = function() {
        link.textContent = '✂️';
        link.style.color = 'var(--red)';
        result.innerHTML = '💥 <span style="color:var(--red)">网络分区发生</span>：{N1,N2} 与 {N3,N4} 互相不可达。此时只能二选一——拒写保一致性(CP) 或 继续服务但可能不一致(AP)';
    };
    if (healBtn) healBtn.onclick = function() {
        link.textContent = '🔗';
        link.style.color = 'var(--green)';
        result.innerHTML = '🔧 网络恢复，分区愈合，各子群重新同步数据达成最终一致。';
    };
};

// 窗口聚合：把无界事件流按时间窗切段，在每段内做统计
MiniSimulators.miniWindowAgg = function(container) {
    if (!container) return;
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">
            🪟 <b>窗口聚合</b>：事件流是无穷无尽的，没法「等全部到齐再算」。于是把时间切成一段段「窗口」，在每个窗口内做统计（计数/求和/平均），到点就出一个结果。
        </p>
        <div class="mini-stage" style="padding:14px 18px">
            <div style="font-size:10px;color:var(--text-muted);margin-bottom:6px">事件流（每个●是一个事件） → 按每 3 秒一个窗口聚合</div>
            <div class="wa-stream" style="position:relative;height:34px;background:rgba(0,0,0,.25);border-radius:5px;overflow:hidden"></div>
            <div class="wa-wins" style="display:flex;gap:6px;margin-top:10px"></div>
        </div>
        <div class="mini-result">💡 点击「开始」，看事件落入窗口、窗口到点输出计数</div>
    `, `<button class="btn-mini-action" data-run>▶ 开始聚合</button>`);

    var result = container.querySelector('.mini-result');
    var stream = container.querySelector('.wa-stream');
    var wins = container.querySelector('.wa-wins');
    var btn = container.querySelector('[data-run]');

    if (btn) btn.onclick = function() {
        btn.disabled = true;
        stream.innerHTML = '';
        wins.innerHTML = '';
        var winCounts = [0, 0, 0];
        var events = [0, 0, 0, 1, 1, 2, 2, 2];
        var i = 0;
        var t = setInterval(function() {
            if (i >= events.length) {
                clearInterval(t);
                winCounts.forEach(function(c, wi) {
                    var w = document.createElement('div');
                    w.style.cssText = 'flex:1;text-align:center;padding:6px;border:1px solid var(--green);border-radius:5px;background:rgba(34,197,94,.1);font-size:11px;color:var(--green)';
                    w.innerHTML = '窗口' + wi + '<br><b>count=' + c + '</b>';
                    wins.appendChild(w);
                });
                result.innerHTML = '✅ 三个窗口各自输出聚合结果：count = ' + winCounts.join(' / ') + '（无界流被切成有界段来处理）';
                btn.disabled = false;
                return;
            }
            var wi = events[i];
            winCounts[wi]++;
            var dot = document.createElement('div');
            var colors = ['var(--blue)', 'var(--purple)', 'var(--yellow)'];
            dot.textContent = '●';
            dot.style.cssText = 'position:absolute;top:50%;transform:translateY(-50%);left:' + (8 + i * 11) + '%;color:' + colors[wi] + ';font-size:16px';
            stream.appendChild(dot);
            result.innerHTML = '📥 事件 ' + (i + 1) + ' 落入窗口' + wi;
            i++;
        }, 450);
    };
};

if (typeof window !== 'undefined') window.MiniSimulators = MiniSimulators;
