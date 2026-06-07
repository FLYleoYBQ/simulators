/**
 * 模块5 · 执行模式 —— 主面板模拟器
 *
 * 由单文件 simulators.js 按模块拆分而来；Simulators 容器在 simulators-common.js 定义。
 * 约定：定时器用 State.setTimeout/State.setInterval；DOM 访问用 if($(...)) 防御；
 *       结尾必须 State.setRunning(模块ID, false)。
 */

// 进程/线程与CPU
Simulators.processThreadCpu = function() {
    const { $, explain, State } = Utils;
    explain('===== 进程/线程 与 CPU 时间片 =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:16px;width:100%">
                <div style="margin-bottom:12px;font-size:12px;color:var(--text-dim)">CPU时间片轮转（4核CPU）</div>
                <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:16px">
                    ${[1,2,3,4].map(i => `
                        <div style="padding:10px;background:rgba(0,229,255,.1);border:1px solid var(--blue);border-radius:6px;text-align:center">
                            <div style="font-size:11px;color:var(--text-dim)">CPU ${i}</div>
                            <div id="cpu-${i}" style="font-size:13px;font-family:var(--mono);margin-top:4px;color:var(--green)">空闲</div>
                        </div>
                    `).join('')}
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;font-size:11px">
                    ${['进程A','进程B','线程1','线程2','线程3','线程4','进程C','线程5'].map((p,i) => `
                        <div id="task-${i}" style="padding:4px 8px;background:rgba(168,85,247,.15);border-radius:4px">${p}</div>
                    `).join('')}
                </div>
            </div>
        `;
    }
    
    State.setTimeout(() => { explain('CPU 时间片：每个进程/线程获得几毫秒 CPU 时间', 'info'); codeHL(1); }, 400);
    State.setTimeout(() => { explain('上下文切换开销：进程 ~3-10μs，线程 ~1-3μs', 'info'); codeHL([2, 7]); }, 1000);
    
    // 模拟时间片轮转
    let round = 0;
    const tasks = ['进程A', '进程B', '线程1', '线程2', '线程3', '线程4', '进程C', '线程5'];
    const interval = State.setInterval(() => {
        if (++round > 6) {
            clearInterval(interval);
            explain('✓ 即使有 8 个任务，4核CPU只能并行4个', 'success'); codeHL([10, 11]);
            explain('其他任务排队等待，造成阻塞和延迟', 'warn'); codeHL(15);
            State.setRunning('exec', false);
            return;
        }
        for (let i = 1; i <= 4; i++) {
            const t = tasks[(round + i) % tasks.length];
            const el = $(`cpu-${i}`);
            if (el) { el.textContent = t; el.style.color = 'var(--yellow)'; }
        }
        explain(`轮次${round}：CPU 切换任务，每次开销 1-10μs`, 'info'); codeHL(14);
    }, 700);
};

// 接受连接
Simulators.acceptConn = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 内核如何接受连接 =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px">
                    <div style="text-align:center"><div style="font-size:24px">📥</div><div>客户端</div></div>
                    <div id="ch-net" style="flex:1;position:relative;height:30px;background:rgba(0,229,255,.05);border-radius:4px"></div>
                    <div style="padding:8px;background:rgba(234,179,8,.1);border:1px solid var(--yellow);border-radius:6px;text-align:center;min-width:90px">
                        <div>SYN 队列</div>
                        <div id="syn-queue" style="margin-top:6px;font-family:var(--mono);font-size:10px;min-height:16px">空</div>
                    </div>
                    <div id="ch-promote" style="position:relative;width:40px;height:30px;background:rgba(255,255,255,.03);border-radius:4px"></div>
                    <div style="padding:8px;background:rgba(34,197,94,.1);border:1px solid var(--green);border-radius:6px;text-align:center;min-width:90px">
                        <div>Accept 队列</div>
                        <div id="acc-queue" style="margin-top:6px;font-family:var(--mono);font-size:10px;min-height:16px">空</div>
                    </div>
                    <div id="ch-app" style="position:relative;width:40px;height:30px;background:rgba(255,255,255,.03);border-radius:4px"></div>
                    <div style="text-align:center"><div style="font-size:24px">🖥️</div><div>accept()</div></div>
                </div>
                <div style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px;color:var(--text-dim)" id="acc-tip">
                    准备开始...
                </div>
            </div>
        `;
    }
    
    const synQueue = $('syn-queue');
    const accQueue = $('acc-queue');
    const tip = $('acc-tip');
    let synList = [], accList = [];
    
    // 阶段1：3个连接进入SYN队列
    [1,2,3].forEach((c, i) => {
        State.setTimeout(() => {
            flyBall($('ch-net'), { dir: 'l2r', label: `c${c}`, color: 'var(--blue)', dur: '0.8s' });
            State.setTimeout(() => {
                synList.push(`c${c}`);
                synQueue.textContent = `[${synList.join(',')}]`;
                synQueue.classList.add('q-item-in');
                explain(`连接 c${c} 完成 SYN 包，加入 SYN 队列（半连接）`, 'info'); codeHL([6, 7]);
                if (tip) tip.textContent = `c${c}: SYN_RECV 状态，等待 ACK`;
            }, 800);
        }, i * 1000);
    });
    
    // 阶段2：移到Accept队列
    State.setTimeout(() => {
        explain('3次握手完成，连接从 SYN队列 移到 Accept队列', 'success'); codeHL([8, 9]);
        if (tip) tip.textContent = '握手完成，提升到 Accept 队列';
        synList.forEach((c, i) => {
            State.setTimeout(() => {
                flyBall($('ch-promote'), { dir: 'l2r', label: c, color: 'var(--yellow)', dur: '0.6s' });
                State.setTimeout(() => {
                    accList.push(c);
                    accQueue.textContent = `[${accList.join(',')}]`;
                }, 600);
            }, i * 400);
        });
        State.setTimeout(() => {
            synList = [];
            synQueue.textContent = '空';
        }, 1500);
    }, 4000);
    
    // 阶段3：accept() 取走
    State.setTimeout(() => {
        explain('应用调用 accept() 从队列取出连接', 'info'); codeHL([12, 13]);
        if (tip) tip.textContent = '应用层 accept() 消费连接';
        accList.forEach((c, i) => {
            State.setTimeout(() => {
                flyBall($('ch-app'), { dir: 'l2r', label: c, color: 'var(--green)', dur: '0.6s' });
                State.setTimeout(() => {
                    accList.shift();
                    accQueue.textContent = accList.length ? `[${accList.join(',')}]` : '空';
                }, 600);
            }, i * 600);
        });
    }, 7000);
    
    State.setTimeout(() => {
        explain('⚠️ 队列满 → 新连接被拒绝（backlog 参数控制队列大小）', 'warn'); codeHL([4, 16]);
        explain('✓ 这就是 backlog 参数和 SYN 洪水攻击的原理', 'success'); codeHL([15, 16]);
        State.setRunning('exec', false);
    }, 10000);
};

// Socket 读写
Simulators.socketRW = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== Socket 读写：缓冲区机制 =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:8px;font-size:11px">
                    <div style="text-align:center;min-width:80px">
                        <div style="font-size:24px">📱</div>
                        <div style="margin-top:4px">应用层</div>
                        <div style="margin-top:4px;padding:4px 8px;background:rgba(168,85,247,.15);border-radius:4px;font-size:10px">send/recv</div>
                    </div>
                    <div id="rw-app2kernel" style="flex:1;position:relative;height:30px;background:rgba(0,229,255,.05);border-radius:4px"></div>
                    <div style="text-align:center;min-width:140px">
                        <div style="font-weight:bold;color:var(--blue)">内核缓冲区</div>
                        <div style="margin:6px 0;padding:6px 8px;background:rgba(0,229,255,.08);border:1px solid var(--blue);border-radius:4px">
                            📤 SO_SNDBUF
                            <div id="snd-buf" style="height:6px;background:#222;border-radius:2px;margin-top:4px"><div id="snd-fill" style="height:100%;width:10%;background:var(--blue);border-radius:2px;transition:width .3s"></div></div>
                        </div>
                        <div style="margin:6px 0;padding:6px 8px;background:rgba(34,197,94,.08);border:1px solid var(--green);border-radius:4px">
                            📥 SO_RCVBUF
                            <div id="rcv-buf" style="height:6px;background:#222;border-radius:2px;margin-top:4px"><div id="rcv-fill" style="height:100%;width:30%;background:var(--green);border-radius:2px;transition:width .3s"></div></div>
                        </div>
                    </div>
                    <div id="rw-kernel2net" style="flex:1;position:relative;height:30px;background:rgba(34,197,94,.05);border-radius:4px"></div>
                    <div style="text-align:center;min-width:80px">
                        <div style="font-size:24px">🌐</div>
                        <div style="margin-top:4px">网卡</div>
                    </div>
                </div>
                <div style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px" id="rw-status">准备发送数据...</div>
            </div>
        `;
    }
    
    // 阶段1：send() 把数据放入发送缓冲区
    State.setTimeout(() => {
        explain('阶段1：应用调用 send()，数据拷贝到发送缓冲区', 'info'); codeHL([3, 4]);
        flyBall($('rw-app2kernel'), { dir: 'l2r', label: '📦', color: 'var(--purple)', dur: '0.8s' });
        State.setTimeout(() => {
            $('snd-fill').style.width = '50%';
            if ($('rw-status')) $('rw-status').textContent = '✓ 数据已进入发送缓冲区，send() 立即返回';
        }, 800);
    }, 400);
    
    // 阶段2：内核异步发送
    State.setTimeout(() => {
        explain('阶段2：内核按 TCP 协议异步将缓冲区数据发出', 'info'); codeHL([5, 6]);
        flyBall($('rw-kernel2net'), { dir: 'l2r', label: '⚡', color: 'var(--blue)', dur: '0.8s' });
        State.setTimeout(() => {
            $('snd-fill').style.width = '10%';
            if ($('rw-status')) $('rw-status').textContent = '✓ 内核已将数据通过网卡发出';
        }, 800);
    }, 1800);
    
    // 阶段3：对端响应进入接收缓冲区
    State.setTimeout(() => {
        explain('阶段3：对端响应到达，进入接收缓冲区', 'info'); codeHL([7, 8]);
        flyBall($('rw-kernel2net'), { dir: 'r2l', label: '📩', color: 'var(--green)', dur: '0.8s' });
        State.setTimeout(() => {
            $('rcv-fill').style.width = '70%';
            if ($('rw-status')) $('rw-status').textContent = '✓ 接收缓冲区有数据，可以 recv()';
        }, 800);
    }, 3200);
    
    // 阶段4：recv() 从缓冲区读取
    State.setTimeout(() => {
        explain('阶段4：应用调用 recv()，从接收缓冲区拷贝数据', 'info'); codeHL([9, 10]);
        flyBall($('rw-app2kernel'), { dir: 'r2l', label: '📤', color: 'var(--green)', dur: '0.8s' });
        State.setTimeout(() => {
            $('rcv-fill').style.width = '20%';
            if ($('rw-status')) $('rw-status').textContent = '✓ 数据已交给应用层处理';
        }, 800);
    }, 4600);
    
    State.setTimeout(() => {
        explain('💡 send/recv 不直接传数据，只是与内核缓冲区交互', 'success'); codeHL(1);
        explain('💡 缓冲区满 → send 阻塞或 EAGAIN；缓冲区空 → recv 阻塞', 'warn'); codeHL([11, 12]);
        State.setRunning('exec', false);
    }, 6200);
};

// LAR 角色
Simulators.larRoles = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== Listener / Acceptor / Reader 三角色 =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%;font-size:11px">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px">
                    <div style="text-align:center;min-width:50px"><div style="font-size:20px">📥</div><div>新连接</div></div>
                    <div id="lar-p1" style="flex:1;position:relative;height:24px;background:rgba(0,229,255,.05);border-radius:3px"></div>
                    <div id="lar-listen" style="padding:8px 14px;background:rgba(0,229,255,.1);border:2px solid var(--blue);border-radius:6px;text-align:center;min-width:90px">
                        <div style="font-size:18px">👂</div>
                        <div>Listener</div>
                        <small style="color:var(--text-dim);font-size:9px">listen()</small>
                    </div>
                    <div id="lar-p2" style="position:relative;width:50px;height:24px;background:rgba(168,85,247,.05);border-radius:3px"></div>
                    <div id="lar-accept" style="padding:8px 14px;background:rgba(168,85,247,.1);border:2px solid var(--purple);border-radius:6px;text-align:center;min-width:90px">
                        <div style="font-size:18px">🤝</div>
                        <div>Acceptor</div>
                        <small style="color:var(--text-dim);font-size:9px">accept()</small>
                    </div>
                    <div id="lar-p3" style="position:relative;width:50px;height:24px;background:rgba(34,197,94,.05);border-radius:3px"></div>
                    <div id="lar-read" style="padding:8px 14px;background:rgba(34,197,94,.1);border:2px solid var(--green);border-radius:6px;text-align:center;min-width:90px">
                        <div style="font-size:18px">📖</div>
                        <div>Reader</div>
                        <small style="color:var(--text-dim);font-size:9px">read()</small>
                    </div>
                </div>
                <div id="lar-status" style="padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:11px;line-height:1.6"></div>
            </div>
        `;
    }
    
    const setStatus = t => { if($('lar-status')) $('lar-status').innerHTML = t; };
    
    let n = 0;
    const intv = State.setInterval(() => {
        if (++n > 6) {
            clearInterval(intv);
            setStatus('✓ 三个角色协同工作，可由同一线程或不同线程承担');
            explain('✓ 不同角色分工方式 = 不同的服务器架构', 'success'); codeHL(11);
            State.setRunning('exec', false);
            return;
        }
        explain(`连接 c${n} 进入处理流程`, 'info');
        flyBall($('lar-p1'), { dir: 'l2r', label: `c${n}`, color: 'var(--blue)', dur: '0.7s' });
        State.setTimeout(() => {
            $('lar-listen')?.classList.add('blink');
            setStatus('① Listener: 监听端口，连接就绪事件触发'); codeHL([3, 4]);
            State.setTimeout(() => {
                $('lar-listen')?.classList.remove('blink');
                flyBall($('lar-p2'), { dir: 'l2r', label: `c${n}`, color: 'var(--purple)', dur: '0.5s' });
            }, 500);
        }, 700);
        State.setTimeout(() => {
            $('lar-accept')?.classList.add('blink');
            setStatus('② Acceptor: accept() 取出连接，分配 fd'); codeHL(6);
            State.setTimeout(() => {
                $('lar-accept')?.classList.remove('blink');
                flyBall($('lar-p3'), { dir: 'l2r', label: `c${n}`, color: 'var(--green)', dur: '0.5s' });
            }, 500);
        }, 1500);
        State.setTimeout(() => {
            $('lar-read')?.classList.add('blink');
            setStatus('③ Reader: read() 读取数据，处理业务'); codeHL([9, 10]);
            State.setTimeout(() => $('lar-read')?.classList.remove('blink'), 500);
        }, 2300);
    }, 3000);
};

// 单监听多Reader
Simulators.singleListenerMultiReader = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 单 Listener / 多 Reader 模型 (Memcached) =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%;font-size:11px">
                <div style="display:flex;align-items:center;gap:8px">
                    <div style="text-align:center;min-width:50px"><div style="font-size:20px">📥</div><div>客户端</div></div>
                    <div id="slmr-p1" style="flex:1;position:relative;height:30px;background:rgba(0,229,255,.05);border-radius:3px"></div>
                    <div id="slmr-master" style="padding:10px 14px;background:rgba(0,229,255,.1);border:2px solid var(--blue);border-radius:6px;text-align:center">
                        <div style="font-size:18px">👂🤝</div>
                        <div>主线程</div>
                        <small style="color:var(--text-dim);font-size:9px">accept()</small>
                    </div>
                    <div id="slmr-disp" style="position:relative;width:60px;height:80px;background:rgba(168,85,247,.05);border-radius:3px"></div>
                    <div style="display:flex;flex-direction:column;gap:4px">
                        ${[1,2,3,4].map(i => `
                            <div id="slmr-r${i}" style="padding:6px 12px;background:rgba(34,197,94,.1);border:1px solid var(--green);border-radius:4px;text-align:center;font-size:10px;min-width:70px">
                                Reader ${i}<br><span id="slmr-r${i}-cnt" style="color:var(--text-dim);font-size:9px">连接: 0</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div id="slmr-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px"></div>
            </div>
        `;
    }
    
    const counts = [0,0,0,0];
    const setStatus = t => { if($('slmr-status')) $('slmr-status').textContent = t; };
    
    let n = 0;
    const intv = State.setInterval(() => {
        if (++n > 16) {
            clearInterval(intv);
            setStatus(`✓ 主线程 accept 后分发给 Reader 池：[${counts.join(', ')}]`);
            explain('✓ 经典 Reactor 主从模式', 'success'); codeHL(16);
            State.setRunning('exec', false);
            return;
        }
        flyBall($('slmr-p1'), { dir: 'l2r', label: `c${n}`, color: 'var(--blue)', dur: '0.6s' });
        State.setTimeout(() => {
            $('slmr-master')?.classList.add('blink');
            State.setTimeout(() => $('slmr-master')?.classList.remove('blink'), 300);
            // 分发到 reader（轮询）
            const target = (n - 1) % 4;
            flyBall($('slmr-disp'), { dir: 'l2r', label: `c${n}`, color: 'var(--purple)', dur: '0.5s', top: `${target * 22 + 5}%` });
            State.setTimeout(() => {
                counts[target]++;
                $(`slmr-r${target+1}-cnt`).textContent = `连接: ${counts[target]}`;
                $(`slmr-r${target+1}`)?.classList.add('blink');
                State.setTimeout(() => $(`slmr-r${target+1}`)?.classList.remove('blink'), 300);
                setStatus(`连接 c${n}: 主线程 accept → Reader ${target+1} 处理`); codeHL([5, 6]);
            }, 500);
        }, 600);
    }, 600);
    
    State.setTimeout(() => { explain('主线程：专门负责 accept()', 'info'); codeHL([3, 4]); }, 500);
    State.setTimeout(() => { explain('Reader 池：每个 Reader 处理多个连接', 'info'); codeHL([9, 10]); }, 1500);
    State.setTimeout(() => { explain('优势：可利用多核，I/O 并行', 'success'); codeHL([12, 13]); }, 2500);
};

// 消息负载均衡
Simulators.msgLoadBalancing = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 消息负载均衡执行模式 =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%;font-size:11px">
                <div style="display:flex;align-items:center;gap:10px">
                    <div style="text-align:center;min-width:60px">
                        <div style="font-size:24px">📖</div>
                        <div>Reader</div>
                    </div>
                    <div id="mlb-pipe1" style="flex:1;position:relative;height:30px;background:rgba(0,0,0,0.3);border-radius:4px"></div>
                    <div style="padding:8px 12px;background:rgba(234,179,8,0.1);border:1px solid var(--yellow);border-radius:6px;text-align:center">
                        <div style="font-size:18px">📦</div>
                        <div>共享队列</div>
                        <small id="mlb-q-count" style="color:var(--yellow);font-size:9px">0 待处理</small>
                    </div>
                    <div id="mlb-pipe2" style="flex:1;position:relative;height:60px;background:rgba(0,0,0,0.3);border-radius:4px"></div>
                    <div style="display:flex;flex-direction:column;gap:4px">
                        ${[1,2,3,4].map(i => `
                            <div id="mlb-w${i}" style="padding:5px 10px;background:rgba(34,197,94,0.1);border:1px solid var(--green);border-radius:4px;text-align:center;font-size:10px">
                                Worker ${i}<br><span id="mlb-w${i}-cnt" style="color:var(--text-dim);font-size:9px">0</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }
    
    let queue = 0;
    const counts = [0,0,0,0];
    
    // 生产者：reader 不断产消息
    let n = 0;
    const producer = State.setInterval(() => {
        if (++n > 16) { clearInterval(producer); return; }
        flyBall($('mlb-pipe1'), { color: 'var(--blue)', label: `m${n}`, dur: '0.7s' });
        State.setTimeout(() => {
            queue++;
            if ($('mlb-q-count')) $('mlb-q-count').textContent = `${queue} 待处理`;
            codeHL([6, 7]);
        }, 700);
    }, 500);
    
    // 消费者：worker 竞争消费
    const consumer = State.setInterval(() => {
        if (queue <= 0) {
            if (n >= 16) clearInterval(consumer);
            return;
        }
        const w = Math.floor(Math.random() * 4);
        queue--;
        counts[w]++;
        if ($('mlb-q-count')) $('mlb-q-count').textContent = `${queue} 待处理`;
        flyBall($('mlb-pipe2'), { color: 'var(--green)', label: 'm', dur: '0.5s', top: `${w * 22 + 5}%` });
        State.setTimeout(() => {
            $(`mlb-w${w+1}-cnt`).textContent = counts[w];
            $(`mlb-w${w+1}`)?.classList.add('blink');
            State.setTimeout(() => $(`mlb-w${w+1}`)?.classList.remove('blink'), 300);
            explain(`Worker ${w+1} 消费消息（已处理 ${counts[w]}）`, 'success'); codeHL([13, 14, 15]);
        }, 500);
    }, 600);
    
    State.setTimeout(() => { explain('Reader 把消息丢入共享队列', 'info'); codeHL([5, 6]); }, 400);
    State.setTimeout(() => { explain('Worker 池竞争消费消息（互斥锁）', 'info'); codeHL([11, 12]); }, 1500);
    State.setTimeout(() => {
        explain('✓ 解耦读取与处理，扩展性好', 'success'); codeHL([1, 2]);
        explain('应用：RabbitMQ、Kafka 消费者组', 'info'); codeHL(18);
        State.setRunning('exec', false);
    }, 12000);
};

// Socket Sharding
Simulators.socketSharding = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== Socket Sharding (SO_REUSEPORT) =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%;font-size:11px">
                <div style="display:flex;align-items:center;gap:10px">
                    <div style="text-align:center">
                        <div style="padding:10px;background:rgba(168,85,247,0.1);border:1px solid var(--purple);border-radius:6px">
                            <div style="font-size:18px">🌐</div>
                            <div>客户端</div>
                            <small style="color:var(--text-dim);font-size:9px">→ :80</small>
                        </div>
                    </div>
                    <div id="ss-pipe" style="flex:1;position:relative;height:80px;background:rgba(0,0,0,0.2);border-radius:6px"></div>
                    <div style="display:flex;flex-direction:column;gap:6px">
                        ${[1,2,3].map(i => `
                            <div id="ss-p${i}" style="padding:8px 14px;background:rgba(34,197,94,0.1);border:1px solid var(--green);border-radius:6px;font-size:11px;display:flex;align-items:center;gap:6px">
                                <div style="font-size:16px">⚙️</div>
                                <div>
                                    <div>进程 ${i}</div>
                                    <div style="font-size:10px;color:var(--text-dim)">已处理: <span id="ss-cnt-${i}">0</span></div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div style="margin-top:10px;padding:8px;background:rgba(34,197,94,0.05);border-radius:4px;font-size:11px;color:var(--green)">
                    ✓ 内核根据连接 4 元组哈希直接分配到某个进程，避免惊群
                </div>
            </div>
        `;
    }
    
    const counts = [0, 0, 0];
    
    let n = 0;
    const interval = State.setInterval(() => {
        if (++n > 18) {
            clearInterval(interval);
            explain(`✓ 共分发 ${n-1} 个连接，分布：[${counts.join(', ')}]`, 'success'); codeHL([9, 10]);
            State.setRunning('exec', false);
            return;
        }
        const target = Math.floor(Math.random() * 3);
        flyBall($('ss-pipe'), { dir: 'l2r', label: `c${n}`, color: 'var(--blue)', dur: '0.8s', top: `${target * 33 + 5}%` });
        State.setTimeout(() => {
            counts[target]++;
            $(`ss-cnt-${target+1}`).textContent = counts[target];
            $(`ss-p${target+1}`)?.classList.add('blink');
            State.setTimeout(() => $(`ss-p${target+1}`)?.classList.remove('blink'), 300);
            codeHL([7, 8]);
        }, 800);
    }, 500);
    
    State.setTimeout(() => { explain('SO_REUSEPORT：多进程绑定同一端口', 'info'); codeHL([2, 3, 4]); }, 400);
    State.setTimeout(() => { explain('内核负责负载均衡，按4元组哈希（无锁）', 'success'); codeHL(7); }, 1000);
    State.setTimeout(() => { explain('Linux 3.9+ 支持，Nginx 1.9.1+ 默认开启', 'info'); codeHL(12); }, 1600);
};

// 多 Acceptor（惊群演示）
Simulators.multiAcceptor = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 多 Acceptor + 惊群效应 =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%;font-size:11px">
                <div style="display:flex;align-items:center;gap:10px">
                    <div style="text-align:center;min-width:50px"><div style="font-size:20px">📥</div><div>新连接</div></div>
                    <div id="ma-p1" style="flex:1;position:relative;height:30px;background:rgba(0,229,255,.05);border-radius:3px"></div>
                    <div style="padding:8px 12px;background:rgba(234,179,8,.1);border:1px solid var(--yellow);border-radius:6px;text-align:center">
                        <div style="font-size:18px">📡</div>
                        <div>共享 Socket</div>
                    </div>
                    <div id="ma-pipes" style="position:relative;width:80px;height:80px;background:rgba(0,0,0,0.2);border-radius:4px"></div>
                    <div style="display:flex;flex-direction:column;gap:4px">
                        ${[1,2,3].map(i => `
                            <div id="ma-t${i}" style="padding:6px 12px;background:rgba(0,229,255,.1);border:1px solid var(--blue);border-radius:4px;text-align:center;font-size:10px">
                                Acceptor ${i}<br><span id="ma-t${i}-state" style="font-size:9px;color:var(--text-dim)">accept...</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div id="ma-status" style="margin-top:10px;padding:8px;background:rgba(239,68,68,.05);border-left:3px solid var(--red);border-radius:4px;font-size:11px"></div>
            </div>
        `;
    }
    
    const setStatus = t => { if($('ma-status')) $('ma-status').textContent = t; };
    
    let n = 0;
    const intv = State.setInterval(() => {
        if (++n > 4) {
            clearInterval(intv);
            setStatus('⚠️ 惊群：连接到来时所有 Acceptor 都被唤醒，但只有1个能 accept 成功');
            explain('Linux 已优化：accept_mutex 让只唤醒一个', 'info'); codeHL(13);
            explain('现代方案：用 SO_REUSEPORT（下一节）', 'success'); codeHL(14);
            State.setRunning('exec', false);
            return;
        }
        explain(`连接 c${n} 到达共享 socket`, 'info'); codeHL([2, 3]);
        flyBall($('ma-p1'), { dir: 'l2r', label: `c${n}`, color: 'var(--blue)', dur: '0.7s' });
        
        State.setTimeout(() => {
            // 所有线程被唤醒
            [1,2,3].forEach(i => {
                $(`ma-t${i}`)?.classList.add('blink');
                $(`ma-t${i}-state`).textContent = '被唤醒!';
                $(`ma-t${i}-state`).style.color = 'var(--red)';
            });
            setStatus(`⚠️ 连接 c${n}: 3 个 Acceptor 全部被唤醒（惊群）`); codeHL([7, 8]);
            
            // 只有一个成功
            State.setTimeout(() => {
                const winner = Math.floor(Math.random() * 3) + 1;
                [1,2,3].forEach(i => {
                    $(`ma-t${i}`)?.classList.remove('blink');
                    if (i === winner) {
                        $(`ma-t${i}-state`).textContent = `✓ 抢到 c${n}`;
                        $(`ma-t${i}-state`).style.color = 'var(--green)';
                    } else {
                        $(`ma-t${i}-state`).textContent = '✗ 白醒';
                        $(`ma-t${i}-state`).style.color = 'var(--red)';
                    }
                });
                setStatus(`Acceptor ${winner} 抢到 c${n}，其他 2 个白白浪费 CPU`); codeHL([9, 10]);
            }, 800);
        }, 700);
    }, 2500);
};

// 幂等性
Simulators.idempotency = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 幂等性 =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%;font-size:11px">
                <!-- 非幂等场景 -->
                <div style="margin-bottom:12px">
                    <div style="font-weight:bold;color:var(--red);margin-bottom:6px">❌ 非幂等：重试导致重复扣款</div>
                    <div style="display:flex;align-items:center;gap:8px">
                        <div style="text-align:center;min-width:60px"><div style="font-size:18px">📱</div><div>客户端</div></div>
                        <div id="idem-p1" style="flex:1;position:relative;height:24px;background:rgba(239,68,68,.05);border-radius:3px"></div>
                        <div style="text-align:center;min-width:80px;padding:4px 8px;background:rgba(0,0,0,.3);border-radius:4px">
                            <div>💰 余额</div>
                            <div id="idem-bal-1" style="color:var(--green);font-family:var(--mono)">¥1000</div>
                        </div>
                    </div>
                </div>
                <!-- 幂等场景 -->
                <div>
                    <div style="font-weight:bold;color:var(--green);margin-bottom:6px">✓ 幂等：使用 idempotency-key</div>
                    <div style="display:flex;align-items:center;gap:8px">
                        <div style="text-align:center;min-width:60px"><div style="font-size:18px">📱</div><div>客户端</div></div>
                        <div id="idem-p2" style="flex:1;position:relative;height:24px;background:rgba(34,197,94,.05);border-radius:3px"></div>
                        <div style="text-align:center;min-width:80px;padding:4px 8px;background:rgba(0,0,0,.3);border-radius:4px">
                            <div>💰 余额</div>
                            <div id="idem-bal-2" style="color:var(--green);font-family:var(--mono)">¥1000</div>
                        </div>
                    </div>
                </div>
                <div id="idem-log" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-family:var(--mono);font-size:10px;line-height:1.6;min-height:80px"></div>
            </div>
        `;
    }
    
    const log = $('idem-log');
    const addLog = (txt, color) => {
        if (!log) return;
        const line = document.createElement('div');
        line.style.color = color;
        line.textContent = txt;
        log.appendChild(line);
    };
    
    // 场景1：非幂等
    State.setTimeout(() => {
        explain('场景1：扣款 ¥100 但网络抖动重试', 'info'); codeHL([2, 3]);
        flyBall($('idem-p1'), { dir: 'l2r', label: '-100', color: 'var(--red)', dur: '0.7s' });
        addLog('→ POST /pay {amount: 100}', 'var(--red)');
    }, 500);
    
    State.setTimeout(() => {
        $('idem-bal-1').textContent = '¥900';
        addLog('  服务器扣款，余额 ¥900', 'var(--text-dim)');
        addLog('  响应丢失（网络抖动）', 'var(--yellow)');
        codeHL([4, 5]);
    }, 1500);
    
    State.setTimeout(() => {
        addLog('客户端重试...', 'var(--yellow)');
        flyBall($('idem-p1'), { dir: 'l2r', label: '-100', color: 'var(--red)', dur: '0.7s' });
        addLog('→ POST /pay {amount: 100}（重试）', 'var(--red)');
        codeHL(5);
    }, 2500);
    
    State.setTimeout(() => {
        $('idem-bal-1').textContent = '¥800';
        addLog('  ⚠️ 又扣了 ¥100，余额 ¥800', 'var(--red)');
        explain('⚠️ 重试导致重复扣款！', 'error'); codeHL(6);
    }, 3500);
    
    // 场景2：幂等
    State.setTimeout(() => {
        explain('场景2：使用 idempotency-key 防重', 'info'); codeHL([7, 8]);
        flyBall($('idem-p2'), { dir: 'l2r', label: 'KEY', color: 'var(--green)', dur: '0.7s' });
        addLog('→ POST /pay {amount: 100, key: "abc123"}', 'var(--green)');
    }, 5000);
    
    State.setTimeout(() => {
        $('idem-bal-2').textContent = '¥900';
        addLog('  扣款成功，记录 key=abc123，余额 ¥900', 'var(--text-dim)');
        addLog('  响应丢失', 'var(--yellow)');
        codeHL([10, 11]);
    }, 6000);
    
    State.setTimeout(() => {
        addLog('客户端重试（同 key）...', 'var(--yellow)');
        flyBall($('idem-p2'), { dir: 'l2r', label: 'KEY', color: 'var(--green)', dur: '0.7s' });
        addLog('→ POST /pay {amount: 100, key: "abc123"}', 'var(--green)');
        codeHL(9);
    }, 7000);
    
    State.setTimeout(() => {
        addLog('  ✓ 检测到 key 已处理，直接返回原结果', 'var(--green)');
        addLog('  余额仍为 ¥900', 'var(--green)');
        explain('✓ 幂等性保护，避免重复处理', 'success'); codeHL([12, 13]);
        State.setRunning('exec', false);
    }, 8000);
};

// Nagle 算法
Simulators.nagle = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== Nagle 算法 =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%;font-size:11px">
                <!-- 开启 Nagle -->
                <div style="margin-bottom:12px">
                    <div style="font-weight:bold;color:var(--blue);margin-bottom:6px">开启 Nagle（默认）：合并小包</div>
                    <div style="display:flex;align-items:center;gap:8px">
                        <div style="text-align:center;min-width:60px"><div style="font-size:18px">📱</div></div>
                        <div id="ng-buf-1" style="padding:6px;background:rgba(0,0,0,.3);border-radius:4px;min-width:80px;text-align:center;font-family:var(--mono);font-size:10px">缓冲区</div>
                        <div id="ng-p1" style="flex:1;position:relative;height:24px;background:rgba(0,229,255,.05);border-radius:3px"></div>
                        <div style="text-align:center;min-width:60px"><div style="font-size:18px">🖥️</div></div>
                    </div>
                </div>
                <!-- 关闭 Nagle -->
                <div>
                    <div style="font-weight:bold;color:var(--purple);margin-bottom:6px">关闭 Nagle (TCP_NODELAY)：立即发送</div>
                    <div style="display:flex;align-items:center;gap:8px">
                        <div style="text-align:center;min-width:60px"><div style="font-size:18px">📱</div></div>
                        <div id="ng-buf-2" style="padding:6px;background:rgba(0,0,0,.3);border-radius:4px;min-width:80px;text-align:center;font-family:var(--mono);font-size:10px">直发</div>
                        <div id="ng-p2" style="flex:1;position:relative;height:24px;background:rgba(168,85,247,.05);border-radius:3px"></div>
                        <div style="text-align:center;min-width:60px"><div style="font-size:18px">🖥️</div></div>
                    </div>
                </div>
                <div id="ng-stats" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px;line-height:1.6">
                    Nagle: 0 包 | NoDelay: 0 包
                </div>
            </div>
        `;
    }
    
    let nagleCount = 0, nodelayCount = 0;
    const updateStats = () => { 
        if($('ng-stats')) $('ng-stats').textContent = `Nagle: ${nagleCount} 大包 | NoDelay: ${nodelayCount} 小包`; 
    };
    
    // 演示 Nagle：每个字符进缓冲区，500ms 后合并发送
    State.setTimeout(() => {
        explain('应用连续 send "H","e","l","l","o"', 'info'); codeHL([2, 3, 4]);
        ['H','e','l','l','o'].forEach((c, i) => {
            State.setTimeout(() => {
                if ($('ng-buf-1')) $('ng-buf-1').textContent = `[${'Hello'.substring(0,i+1)}]`;
                $('ng-buf-1')?.classList.add('blink');
                State.setTimeout(() => $('ng-buf-1')?.classList.remove('blink'), 300);
                
                // NoDelay: 立即发送
                flyBall($('ng-p2'), { dir: 'l2r', label: c, color: 'var(--purple)', dur: '0.6s' });
                nodelayCount++;
                updateStats();
            }, i * 200);
        });
    }, 500);
    
    // Nagle: 等待累积后一次发送
    State.setTimeout(() => {
        flyBall($('ng-p1'), { dir: 'l2r', label: 'Hello', color: 'var(--blue)', dur: '0.8s' });
        if ($('ng-buf-1')) $('ng-buf-1').textContent = '已发送';
        nagleCount++;
        updateStats();
        explain('Nagle: 累积小包合并为 1 个大包发送', 'success'); codeHL([6, 7]);
    }, 2000);
    
    State.setTimeout(() => { explain('NoDelay: 5 个小包，更高带宽开销但低延迟', 'info'); codeHL([9, 10, 11]); }, 3000);
    State.setTimeout(() => { explain('Nagle: 1 个大包，节省带宽但增加 ~200ms 延迟', 'warn'); codeHL(8); }, 4000);
    State.setTimeout(() => { explain('💡 SSH/游戏需 TCP_NODELAY=1', 'success'); codeHL(12); }, 5000);
    State.setTimeout(() => { explain('✓ HTTP 等批量传输保持默认 Nagle 即可', 'success'); codeHL(13); State.setRunning('exec', false); }, 6000);
};

// 单线程模型
Simulators.singleThread = function() {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 单线程模型 (Node.js / Redis) =====', 'info');
    
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;margin-bottom:12px">
                    <div style="display:inline-block;padding:12px 20px;background:rgba(0,229,255,.1);border:2px solid var(--blue);border-radius:8px">
                        <div style="font-size:24px" id="el-loop">🔄</div>
                        <div style="font-weight:bold">事件循环（单线程）</div>
                    </div>
                </div>
                <div style="display:flex;gap:8px;align-items:center;font-size:11px">
                    <div style="min-width:90px">
                        <div style="text-align:center;color:var(--text-dim);margin-bottom:4px">事件队列</div>
                        <div id="event-queue" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;min-height:100px;display:flex;flex-direction:column;gap:4px"></div>
                    </div>
                    <div id="el-pipe" style="flex:1;position:relative;height:30px;background:rgba(0,229,255,.05);border-radius:4px"></div>
                    <div style="min-width:90px;text-align:center">
                        <div style="color:var(--text-dim);margin-bottom:4px">处理器</div>
                        <div id="el-cpu" style="padding:14px;background:rgba(168,85,247,.1);border:1px solid var(--purple);border-radius:6px;font-size:18px">⚙️</div>
                    </div>
                </div>
                <div style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:4px;font-size:11px;font-family:var(--mono);color:var(--text-dim)">
                    while(true) { events = epoll_wait(); for (e in events) handle(e); }
                </div>
            </div>
        `;
    }
    
    const events = ['connect', 'read', 'write', 'connect', 'timer', 'read', 'connect', 'read'];
    const queue = $('event-queue');
    
    // 事件不断进入队列
    events.forEach((e, i) => {
        State.setTimeout(() => {
            const item = document.createElement('div');
            item.className = 'q-item-in';
            item.style.cssText = 'padding:3px 8px;background:rgba(255,255,255,.05);border-radius:3px;font-size:10px;font-family:var(--mono)';
            item.textContent = `${i+1}: ${e}`;
            queue.appendChild(item);
            
            // 每秒处理一个
            State.setTimeout(() => {
                if (item.parentNode) {
                    flyBall($('el-pipe'), { dir: 'l2r', label: e[0].toUpperCase(), color: 'var(--blue)', dur: '0.6s' });
                    State.setTimeout(() => {
                        item.classList.remove('q-item-in');
                        item.classList.add('q-item-out');
                        if ($('el-cpu')) {
                            $('el-cpu').classList.add('blink');
                            State.setTimeout(() => $('el-cpu')?.classList.remove('blink'), 400);
                        }
                        codeHL([7, 8, 9, 10]);
                        State.setTimeout(() => item.remove(), 300);
                    }, 600);
                }
            }, 600);
        }, i * 700);
    });
    
    State.setTimeout(() => { explain('单线程在事件循环中依次处理所有 I/O 事件', 'info'); codeHL([3, 4]); }, 400);
    State.setTimeout(() => { explain('优点：无锁、无竞争、代码简单', 'success'); codeHL(14); }, 1500);
    State.setTimeout(() => { explain('优点：基于 epoll 可处理 10k+ 并发连接', 'success'); codeHL(15); }, 2500);
    State.setTimeout(() => { explain('⚠️ 单个慢任务会阻塞整个事件循环', 'warn'); codeHL(12); }, 4500);
    State.setTimeout(() => { explain('应用：Node.js（+libuv）、Redis、Nginx Worker', 'info'); codeHL(16); }, 6000);
    State.setTimeout(() => { explain('✓ 适合 I/O 密集、CPU 简单的场景', 'success'); codeHL([1, 2]); State.setRunning('exec', false); }, events.length * 700 + 1500);
};



// ==================== 第6章：代理 ====================
