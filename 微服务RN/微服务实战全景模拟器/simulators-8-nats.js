/**
 * 模块八 · NATS Streaming —— 动画模拟器
 * 知识点: natsOverview / publishListen / queueGroups /
 *         manualAckDurable / concurrencyIssues
 *
 * 画机制本身（旧 Event Bus 群发所有人 vs NATS 按 channel 选择性投递 /
 * publish→subject→subscription 收发链 / queue group 组内只投一个 /
 * manual ack 成功删除·未 ack 超时重投 / 多副本并发+重投致事件乱序破坏一致性）。
 * 每步用 codeHL 点亮 codes/code-8-nats.js 对应行（行号不越界）。
 * 素材忠实取材自第 14 章字幕（005/008/010/013/014/017/022/023）。
 */
(function (S) {

/* ═══════════════════════ 001 NATS Streaming 概览 ═══════════════════════ */
S.natsOverview = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 📡 NATS Streaming 概览 =====', 'info');
    explain('左：手写 Event Bus 把一条事件群发所有人；右：NATS 按 channel 选择性投递并存储重放', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start">
                    <div id="no-old" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:12px;transition:all 0.5s">
                        <div style="font-size:12px;color:var(--text-dim);font-weight:bold;text-align:center;margin-bottom:8px">旧 · 自定义 Event Bus</div>
                        <div style="text-align:center;font-size:9px;color:var(--text-muted);margin-bottom:6px">Express + Axios 群发「每个」服务</div>
                        <div style="display:flex;align-items:center;justify-content:center;gap:6px">
                            <div id="no-emit" style="text-align:center;padding:6px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text)">📝 Ticket<br>emit</div>
                            <div style="font-size:14px;color:var(--text-muted)">→</div>
                            <div id="no-bus" style="text-align:center;padding:6px;border:1px dashed var(--text-muted);border-radius:6px;font-size:9px;color:var(--text-dim)">📮 Bus</div>
                        </div>
                        <div id="no-fanout" style="display:flex;gap:5px;margin-top:8px">
                            <div id="no-f0" style="flex:1;text-align:center;padding:5px 2px;border:1px solid var(--border);border-radius:5px;font-size:8px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">Order</div>
                            <div id="no-f1" style="flex:1;text-align:center;padding:5px 2px;border:1px solid var(--border);border-radius:5px;font-size:8px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">Payment</div>
                            <div id="no-f2" style="flex:1;text-align:center;padding:5px 2px;border:1px solid var(--border);border-radius:5px;font-size:8px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">↩️ 自己</div>
                        </div>
                        <div id="no-old-note" style="margin-top:8px;font-size:9px;color:var(--text-muted);text-align:center;min-height:14px"></div>
                    </div>
                    <div id="no-new" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:12px;transition:all 0.5s">
                        <div style="font-size:12px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:8px">新 · NATS Streaming</div>
                        <div style="text-align:center;font-size:9px;color:var(--text-muted);margin-bottom:6px">node-nats-streaming 客户端 · 按 channel 投递</div>
                        <div id="no-ch" style="padding:6px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-dim);text-align:center;transition:all 0.4s">channel: <span style="color:var(--yellow)">ticket:created</span></div>
                        <div style="display:flex;gap:5px;margin-top:8px">
                            <div id="no-s0" style="flex:1;text-align:center;padding:5px 2px;border:1px solid var(--border);border-radius:5px;font-size:8px;color:var(--text-muted);opacity:0.5;transition:all 0.4s">Order<br><span style="font-size:7px">已订阅</span></div>
                            <div id="no-s1" style="flex:1;text-align:center;padding:5px 2px;border:1px solid var(--border);border-radius:5px;font-size:8px;color:var(--text-muted);opacity:0.5;transition:all 0.4s">Payment<br><span style="font-size:7px">未订阅</span></div>
                        </div>
                        <div id="no-store" style="margin-top:8px;padding:6px;border:1px dashed var(--border);border-radius:6px;font-size:8px;color:var(--text-muted);transition:all 0.4s">🗄️ 事件存储（内存/文件/DB）：支持历史重放</div>
                        <div id="no-new-note" style="margin-top:6px;font-size:9px;color:var(--text-muted);text-align:center;min-height:14px"></div>
                    </div>
                </div>
                <div id="no-impact" style="margin-top:12px;text-align:center;font-size:11px;color:var(--text-muted);min-height:18px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 旧 Event Bus：服务 axios POST 给 Bus，它再 axios 群发给「每一个」服务，连发出者自己都收到一份（无用）', 'info');
        codeHL([4, 6]);
        if ($('no-old')) $('no-old').style.borderColor = 'var(--yellow)';
        ['no-f0', 'no-f1', 'no-f2'].forEach(function (id, i) {
            State.setTimeout(function () {
                var el = $(id);
                if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--yellow)'; el.style.color = 'var(--text)'; }
            }, i * 400);
        });
        if ($('no-old-note')) { $('no-old-note').textContent = '⚠️ 一条事件 → 撒给所有人'; $('no-old-note').style.color = 'var(--yellow)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② NATS 改用客户端库 node-nats-streaming：publish 必须指定一个具体 channel(subject)，只有订阅该 channel 的服务才收到', 'info');
        codeHL([9, 13]);
        if ($('no-new')) $('no-new').style.borderColor = 'var(--blue)';
        if ($('no-ch')) { $('no-ch').style.borderColor = 'var(--blue)'; $('no-ch').style.background = 'rgba(0,229,255,0.06)'; }
    }, 2400);

    State.setTimeout(function () {
        explain('③ 演示：ticket:created 只投给「已订阅」的 Order；没订阅的 Payment 收不到 —— 不再群发', 'info');
        codeHL([12, 13]);
        if ($('no-s0')) { $('no-s0').style.opacity = '1'; $('no-s0').style.borderColor = 'var(--green)'; $('no-s0').style.background = 'rgba(34,197,94,0.1)'; $('no-s0').style.color = 'var(--text)'; }
        if ($('no-s1')) { $('no-s1').style.borderColor = 'var(--red)'; $('no-s1').style.background = 'rgba(239,68,68,0.08)'; }
    }, 4200);

    State.setTimeout(function () {
        explain('④ 事件存储：发过的事件默认存内存，也可持久化到 flat file / MySQL / Postgres，新服务上线或宕机重启可重放补齐', 'info');
        codeHL([15, 18]);
        if ($('no-store')) { $('no-store').style.borderColor = 'var(--purple)'; $('no-store').style.background = 'rgba(168,85,247,0.08)'; $('no-store').style.color = 'var(--text)'; }
        if ($('no-new-note')) { $('no-new-note').textContent = '✓ 选择性投递 + 可重放'; $('no-new-note').style.color = 'var(--green)'; }
    }, 6000);

    State.setTimeout(function () {
        explain('⑤ 部署形态：NATS Streaming 用一个 Deployment 跑在 K8s 集群里，各服务作为客户端连接（cluster-id 要对上）', 'info');
        codeHL([20, 32]);
        if ($('no-impact')) { $('no-impact').innerHTML = '🟡 旧：一条事件群发所有人　|　🔵 新：按 channel 订阅投递 + 事件存储重放'; }
    }, 7800);

    State.setTimeout(function () {
        explain('✓ 结论：NATS Streaming 用「频道订阅 + 事件持久化」取代玩具级群发总线，是生产级事件总线', 'success');
        codeHL([1, 2]);
        State.setRunning(mod, false);
    }, 9600);
};

/* ═══════════════════════ 002 发布与监听事件 ═══════════════════════ */
S.publishListen = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 📤 发布与监听事件 =====', 'info');
    explain('publisher 用 stan.publish(subject,data) 发；listener 用 subscribe + subscription.on(message) 收', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                    <div id="pl-pub" style="text-align:center;padding:10px 8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s;min-width:78px"><div style="font-size:20px">📤</div><div style="font-size:10px;color:var(--text)">Publisher</div><div style="font-size:8px;color:var(--text-muted)">stan</div></div>
                    <div id="pl-pipe0" style="position:relative;flex:1;height:30px"></div>
                    <div id="pl-srv" style="text-align:center;padding:10px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s;min-width:96px"><div style="font-size:18px">📡</div><div style="font-size:9px;color:var(--text)">NATS Streaming</div><div id="pl-ch" style="margin-top:4px;font-size:8px;color:var(--text-muted);border:1px solid var(--border);border-radius:4px;padding:2px 3px;transition:all 0.4s">channel: ticket:created</div></div>
                    <div id="pl-pipe1" style="position:relative;flex:1;height:30px"></div>
                    <div id="pl-lis" style="text-align:center;padding:10px 8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s;min-width:78px"><div style="font-size:20px">📥</div><div style="font-size:10px;color:var(--text)">Listener</div><div style="font-size:8px;color:var(--text-muted)">subscription</div></div>
                </div>
                <div id="pl-flow" style="margin-top:14px;text-align:center;font-size:10px;color:var(--text-muted);min-height:18px"></div>
                <div id="pl-data" style="margin-top:8px;text-align:center;font-family:var(--mono);font-size:10px;color:var(--text-dim);min-height:16px"></div>
                <div id="pl-recv" style="margin-top:8px;text-align:center;font-family:var(--mono);font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    // 事件令牌沿管道流动 —— 表征「一条 event 在发布链中流动」的机制本身
    function flowToken(pipe, label, color, toRight) {
        if (!pipe) return;
        var t = document.createElement('div');
        t.textContent = label;
        t.style.cssText = 'position:absolute;top:50%;transform:translateY(-50%);' +
            (toRight ? 'left:0' : 'right:0') + ';padding:2px 7px;border-radius:10px;font-size:9px;' +
            'font-weight:bold;color:#001018;background:' + color + ';white-space:nowrap;' +
            'box-shadow:0 0 8px ' + color + ';transition:all 1s ease-in-out';
        pipe.appendChild(t);
        State.setTimeout(function () { t.style[toRight ? 'left' : 'right'] = 'calc(100% - 36px)'; }, 50);
        State.setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 1300);
    }

    State.setTimeout(function () {
        explain('① node-nats-streaming 是回调/事件风格：connect(clusterId, clientId, {url}) 连上后监听 connect 事件', 'info');
        codeHL([7, 9]);
        if ($('pl-pub')) { $('pl-pub').style.borderColor = 'var(--blue)'; $('pl-pub').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('pl-srv')) $('pl-srv').style.borderColor = 'var(--blue)';
    }, 600);

    State.setTimeout(function () {
        explain('② gotcha：NATS 只能发字符串，要分享的对象必须先 JSON.stringify（id/title/price）', 'info');
        codeHL([12, 15]);
        if ($('pl-data')) { $('pl-data').textContent = 'data = JSON.stringify({ id, title:"concert", price:20 })'; $('pl-data').style.color = 'var(--text)'; }
    }, 2200);

    State.setTimeout(function () {
        explain('③ stan.publish(subject, data, cb)：第一参数是 subject 频道名 ticket:created，事件流向 NATS', 'info');
        codeHL([17, 21]);
        flowToken($('pl-pipe0'), 'ticket:created', 'var(--blue)', true);
        if ($('pl-ch')) { $('pl-ch').style.borderColor = 'var(--yellow)'; $('pl-ch').style.color = 'var(--yellow)'; }
        if ($('pl-flow')) $('pl-flow').textContent = 'Publisher → NATS：publish 到 channel「ticket:created」';
    }, 3800);

    State.setTimeout(function () {
        explain('④ NATS 把该事件投给「订阅了此 channel」的 listener（若此刻无人订阅，事件就发进虚空无人接收）', 'info');
        codeHL([27, 29]);
        flowToken($('pl-pipe1'), 'message', 'var(--green)', true);
        if ($('pl-lis')) { $('pl-lis').style.borderColor = 'var(--green)'; $('pl-lis').style.background = 'rgba(34,197,94,0.06)'; }
        if ($('pl-flow')) { $('pl-flow').textContent = 'NATS → Listener：投递给订阅该 channel 的订阅者'; }
    }, 5600);

    State.setTimeout(function () {
        explain('⑤ listener 先 subscribe(subject) 建 subscription，再监听其 message 事件，回调里 msg.getData() 取数据处理', 'info');
        codeHL([31, 33]);
        if ($('pl-recv')) { $('pl-recv').textContent = "subscription.on('message', msg => JSON.parse(msg.getData()))"; $('pl-recv').style.color = 'var(--green)'; }
    }, 7400);

    State.setTimeout(function () {
        explain('✓ 收发链打通：本地开发用 kubectl port-forward 把集群内 NATS 暴露到 localhost:4222 即可连', 'success');
        codeHL([8, 8]);
        if ($('pl-flow')) { $('pl-flow').textContent = '✓ publish → subject → subscription 一条链路跑通'; $('pl-flow').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 9200);
};

/* ═══════════════════════ 003 Queue Group 负载均衡 ═══════════════════════ */
S.queueGroups = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ⚖️ Queue Group 负载均衡 =====', 'info');
    explain('同种服务多副本加入同一 queue group，每条事件组内只投一个；不同 group 各收一份', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:flex-start;gap:10px">
                    <div id="qg-pub" style="text-align:center;padding:10px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s;min-width:70px"><div style="font-size:18px">📤</div><div style="font-size:9px;color:var(--text)">Publisher</div><div id="qg-cnt" style="margin-top:4px;font-family:var(--mono);font-size:14px;color:var(--blue);font-weight:bold">0</div><div style="font-size:7px;color:var(--text-muted)">已发事件</div></div>
                    <div id="qg-pipe" style="position:relative;flex:1;min-height:150px">
                        <div style="text-align:center;font-size:9px;color:var(--text-muted);margin-bottom:4px">channel: ticket:created</div>
                        <div id="qg-grp" style="border:1px dashed var(--border);border-radius:8px;padding:8px;transition:all 0.5s">
                            <div style="font-size:8px;color:var(--text-dim);text-align:center;margin-bottom:6px">queue group「orders-service-queue-group」</div>
                            <div style="display:flex;gap:8px;justify-content:center">
                                <div id="qg-a" style="flex:1;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:6px;transition:all 0.3s"><div style="font-size:9px;color:var(--text)">Order #A</div><div id="qg-a-n" style="margin-top:3px;font-family:var(--mono);font-size:12px;color:var(--text-dim)">0</div></div>
                                <div id="qg-b" style="flex:1;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:6px;transition:all 0.3s"><div style="font-size:9px;color:var(--text)">Order #B</div><div id="qg-b-n" style="margin-top:3px;font-family:var(--mono);font-size:12px;color:var(--text-dim)">0</div></div>
                            </div>
                        </div>
                        <div id="qg-solo" style="margin-top:8px;text-align:center;padding:6px;border:1px solid var(--border);border-radius:6px;opacity:0.4;transition:all 0.5s"><span style="font-size:9px;color:var(--text)">Payment（裸订阅，不在组）</span> <span id="qg-solo-n" style="font-family:var(--mono);font-size:11px;color:var(--text-dim)">0</span></div>
                    </div>
                </div>
                <div id="qg-flow" style="margin-top:12px;text-align:center;font-size:10px;color:var(--text-muted);min-height:18px"></div>
                <div id="qg-concl" style="margin-top:6px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    var sent = 0, na = 0, nb = 0, nsolo = 0;
    function flash(el, color) {
        if (!el) return;
        el.style.borderColor = color;
        el.style.background = 'rgba(255,255,255,0.08)';
        el.style.boxShadow = '0 0 12px ' + color;
        State.setTimeout(function () { if (el) { el.style.boxShadow = 'none'; el.style.background = 'transparent'; } }, 500);
    }

    State.setTimeout(function () {
        explain('① 问题：同一 Order 服务跑 2 副本，若都裸订阅同一 channel，一条事件会被两副本「各收一次」→ 重复处理', 'warn');
        codeHL([2, 4]);
        if ($('qg-grp')) $('qg-grp').style.borderColor = 'var(--red)';
    }, 600);

    State.setTimeout(function () {
        explain('② 解决：让两副本 subscribe 时传入「相同的」第二参数 queue group 名（组内成员字符串必须完全一致）', 'info');
        codeHL([14, 18]);
        if ($('qg-grp')) { $('qg-grp').style.borderColor = 'var(--blue)'; $('qg-grp').style.background = 'rgba(0,229,255,0.04)'; }
        if ($('qg-a')) $('qg-a').style.borderColor = 'var(--blue)';
        if ($('qg-b')) $('qg-b').style.borderColor = 'var(--blue)';
    }, 2200);

    State.setTimeout(function () {
        explain('③ 连发 4 条事件：NATS 对组内只挑「一个」成员投递，在 A/B 间轮询/随机均衡 —— 看计数此消彼长', 'info');
        codeHL([5, 6]);
    }, 3800);

    // 连发 4 条：组内只投一个，A/B 交替（机制：组内负载均衡，不重复）
    [0, 1, 2, 3].forEach(function (i) {
        State.setTimeout(function () {
            sent++;
            if ($('qg-cnt')) $('qg-cnt').textContent = sent;
            var toA = (i % 2 === 0);
            if (toA) { na++; if ($('qg-a-n')) $('qg-a-n').textContent = na; flash($('qg-a'), 'var(--green)'); }
            else { nb++; if ($('qg-b-n')) $('qg-b-n').textContent = nb; flash($('qg-b'), 'var(--green)'); }
            // 不在组的 Payment 仍各收一份完整副本
            nsolo++; if ($('qg-solo-n')) $('qg-solo-n').textContent = nsolo;
            if ($('qg-flow')) $('qg-flow').textContent = '事件 #' + sent + ' → 组内只投给 Order #' + (toA ? 'A' : 'B') + '（Payment 另收一份）';
        }, 4400 + i * 1100);
    });

    State.setTimeout(function () {
        explain('④ 关键对比：A+B 收到数之和 = 发出数（组内不重复）；而组外 Payment 裸订阅，每条都收 → 与发出数相等', 'info');
        codeHL([26, 27]);
        if ($('qg-solo')) { $('qg-solo').style.opacity = '1'; $('qg-solo').style.borderColor = 'var(--purple)'; $('qg-solo').style.background = 'rgba(168,85,247,0.06)'; }
    }, 4400 + 4 * 1100);

    State.setTimeout(function () {
        explain('✓ 结论：queue group 让多副本不把同一事件处理两次、三次、四次（负载均衡 + 防重复）；不同 group 各收一份', 'success');
        codeHL([7, 9]);
        if ($('qg-concl')) { $('qg-concl').innerHTML = '🟢 组内：A(' + na + ') + B(' + nb + ') = ' + sent + ' 条（不重复）　🟣 组外 Payment：' + nsolo + ' 条（全收）'; $('qg-concl').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 4400 + 4 * 1100 + 1600);
};

/* ═══════════════════════ 004 Manual Ack 与持久订阅 ═══════════════════════ */
S.manualAckDurable = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ✅ Manual Ack 与持久订阅 =====', 'info');
    explain('处理成功才 msg.ack()；未 ack 超时 NATS 重投（至少一次）；durable 让重启从断点续收', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                    <div id="ma-srv" style="text-align:center;padding:10px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s;min-width:92px"><div style="font-size:18px">📡</div><div style="font-size:9px;color:var(--text)">NATS</div><div style="font-size:7px;color:var(--text-muted)">事件存储</div></div>
                    <div id="ma-pipe" style="position:relative;flex:1;height:32px"></div>
                    <div id="ma-lis" style="text-align:center;padding:10px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s;min-width:92px"><div style="font-size:18px">📥</div><div style="font-size:9px;color:var(--text)">Listener</div><div id="ma-state" style="font-size:7px;color:var(--text-muted)">处理中</div></div>
                </div>
                <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-top:12px">
                    <div style="font-size:9px;color:var(--text-muted)">未确认计时</div>
                    <div id="ma-timer-bar" style="width:160px;height:8px;background:rgba(255,255,255,0.06);border-radius:4px;overflow:hidden"><div id="ma-timer" style="height:100%;width:0%;background:var(--yellow);transition:width 0.4s"></div></div>
                    <div id="ma-timer-txt" style="font-family:var(--mono);font-size:9px;color:var(--text-muted)">0s / 30s</div>
                </div>
                <div id="ma-flow" style="margin-top:12px;text-align:center;font-size:10px;color:var(--text-muted);min-height:18px"></div>
                <div id="ma-dur" style="margin-top:8px;padding:8px;border:1px dashed var(--border);border-radius:8px;transition:all 0.5s">
                    <div style="font-size:9px;color:var(--text-dim);text-align:center">durable「orders-service」进度记录</div>
                    <div id="ma-dur-row" style="margin-top:6px;display:flex;gap:6px;justify-content:center"></div>
                </div>
            </div>`;
        var row = $('ma-dur-row');
        if (row) {
            for (var k = 1; k <= 4; k++) {
                var d = document.createElement('div');
                d.id = 'ma-seq-' + k;
                d.style.cssText = 'width:34px;text-align:center;padding:4px 0;border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:9px;color:var(--text-muted);transition:all 0.4s';
                d.textContent = '#' + k;
                row.appendChild(d);
            }
        }
    }

    function flowToken(label, color, toRight) {
        var pipe = $('ma-pipe');
        if (!pipe) return;
        var t = document.createElement('div');
        t.textContent = label;
        t.style.cssText = 'position:absolute;top:50%;transform:translateY(-50%);' +
            (toRight ? 'left:0' : 'right:0') + ';padding:2px 7px;border-radius:10px;font-size:9px;' +
            'font-weight:bold;color:#001018;background:' + color + ';white-space:nowrap;' +
            'box-shadow:0 0 8px ' + color + ';transition:all 0.9s ease-in-out';
        pipe.appendChild(t);
        State.setTimeout(function () { t.style[toRight ? 'left' : 'right'] = 'calc(100% - 40px)'; }, 50);
        State.setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 1200);
    }

    State.setTimeout(function () {
        explain('① 默认行为：事件一到达 subscription 就自动标记「已处理」；处理中报错则该事件永久丢失，没有第二次机会', 'warn');
        codeHL([31, 31]);
        if ($('ma-srv')) $('ma-srv').style.borderColor = 'var(--red)';
    }, 600);

    State.setTimeout(function () {
        explain('② 改用 manual ack：setManualAckMode(true) 关闭自动确认，由我们处理成功后才手动 msg.ack()', 'info');
        codeHL([8, 10]);
        if ($('ma-srv')) $('ma-srv').style.borderColor = 'var(--blue)';
        if ($('ma-lis')) $('ma-lis').style.borderColor = 'var(--blue)';
    }, 2200);

    State.setTimeout(function () {
        explain('③ NATS 投递事件 #1，listener 处理时数据库宕机失败 → 不调用 ack', 'warn');
        codeHL([19, 26]);
        flowToken('event #1', 'var(--blue)', true);
        if ($('ma-seq-1')) { $('ma-seq-1').style.borderColor = 'var(--yellow)'; $('ma-seq-1').style.color = 'var(--yellow)'; }
        State.setTimeout(function () {
            if ($('ma-state')) { $('ma-state').textContent = '❌ 处理失败'; $('ma-state').style.color = 'var(--red)'; }
            if ($('ma-lis')) { $('ma-lis').style.borderColor = 'var(--red)'; $('ma-lis').style.background = 'rgba(239,68,68,0.08)'; }
            if ($('ma-flow')) { $('ma-flow').textContent = 'event #1 处理失败 → 不 ack，NATS 开始计时等待'; $('ma-flow').style.color = 'var(--red)'; }
        }, 950);
    }, 3800);

    // 未 ack：30 秒计时条逐步推进（机制：超时未确认就重投）
    [25, 55, 85].forEach(function (pct, i) {
        State.setTimeout(function () {
            if ($('ma-timer')) $('ma-timer').style.width = pct + '%';
            if ($('ma-timer-txt')) $('ma-timer-txt').textContent = Math.round(pct * 0.3) + 's / 30s';
        }, 5200 + i * 500);
    });

    State.setTimeout(function () {
        explain('④ 约 30 秒未收到 ack，NATS 判定处理失败 → 自动把 event #1「重投」给组内另一成员（至少一次投递）', 'warn');
        codeHL([26, 28]);
        if ($('ma-timer')) { $('ma-timer').style.width = '100%'; $('ma-timer').style.background = 'var(--red)'; }
        if ($('ma-timer-txt')) $('ma-timer-txt').textContent = '30s 超时!';
        flowToken('重投 #1', 'var(--red)', false);
        if ($('ma-flow')) { $('ma-flow').textContent = '⏱️ 超时 → NATS 重新投递 event #1，再给一次处理机会'; $('ma-flow').style.color = 'var(--yellow)'; }
    }, 7000);

    State.setTimeout(function () {
        explain('⑤ 重投后处理成功 → 调用 msg.ack()，NATS 收到确认才认定这条搞定，从待投递中删除', 'info');
        codeHL([23, 24]);
        flowToken('ack #1', 'var(--green)', false);
        if ($('ma-state')) { $('ma-state').textContent = '✓ 已 ack'; $('ma-state').style.color = 'var(--green)'; }
        if ($('ma-lis')) { $('ma-lis').style.borderColor = 'var(--green)'; $('ma-lis').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('ma-seq-1')) { $('ma-seq-1').style.borderColor = 'var(--green)'; $('ma-seq-1').style.background = 'rgba(34,197,94,0.12)'; $('ma-seq-1').textContent = '✓1'; $('ma-seq-1').style.color = 'var(--green)'; }
    }, 8800);

    State.setTimeout(function () {
        explain('⑥ durable subscription：setDurableName 给订阅一个 ID，NATS 记住「该订阅已处理到哪条」，服务重启后从断点续收 #2#3#4', 'info');
        codeHL([10, 10]);
        if ($('ma-dur')) { $('ma-dur').style.borderColor = 'var(--purple)'; $('ma-dur').style.background = 'rgba(168,85,247,0.06)'; }
        ['ma-seq-2', 'ma-seq-3', 'ma-seq-4'].forEach(function (id, i) {
            State.setTimeout(function () {
                var el = $(id);
                if (el) { el.style.borderColor = 'var(--purple)'; el.style.color = 'var(--purple)'; }
            }, i * 350);
        });
        if ($('ma-flow')) { $('ma-flow').textContent = 'durable「orders-service」记住进度 → 重启从 #2 续收，不漏不重'; $('ma-flow').style.color = 'var(--purple)'; }
    }, 10600);

    State.setTimeout(function () {
        explain('✓ 结论：manual ack 保证「至少一次」投递、不因失败丢事件；durable + deliverAllAvailable + queueGroup 三者配合实现可靠续收', 'success');
        codeHL([32, 33]);
        State.setRunning(mod, false);
    }, 12400);
};

/* ═══════════════════════ 005 并发与乱序问题 ═══════════════════════ */
S.concurrencyIssues = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🌀 并发与乱序问题 =====', 'info');
    explain('多副本并发 + 失败重投 → 事件乱序到达（如先 update 后 create），NATS 不保证顺序', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:10px;color:var(--text-muted);margin-bottom:8px">银行 account-service · 硬规则：余额任何时刻不得 &lt; 0</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
                    <div id="ci-ideal" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--green);font-weight:bold;text-align:center;margin-bottom:6px">✓ 理想顺序</div>
                        <div id="ci-i0" style="padding:4px 7px;margin-bottom:4px;border-left:3px solid var(--border);font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">deposit 70 → 余额 70</div>
                        <div id="ci-i1" style="padding:4px 7px;margin-bottom:4px;border-left:3px solid var(--border);font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">deposit 40 → 余额 110</div>
                        <div id="ci-i2" style="padding:4px 7px;border-left:3px solid var(--border);font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">withdraw 100 → 余额 10</div>
                        <div id="ci-ibal" style="margin-top:8px;text-align:center;font-family:var(--mono);font-size:14px;color:var(--text-dim)">余额 0</div>
                    </div>
                    <div id="ci-bad" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--red);font-weight:bold;text-align:center;margin-bottom:6px">❌ 乱序到达</div>
                        <div id="ci-b0" style="padding:4px 7px;margin-bottom:4px;border-left:3px solid var(--border);font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">deposit 70 投副本A，处理失败不 ack</div>
                        <div id="ci-b1" style="padding:4px 7px;margin-bottom:4px;border-left:3px solid var(--border);font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">30s 重投窗口内…</div>
                        <div id="ci-b2" style="padding:4px 7px;border-left:3px solid var(--border);font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">withdraw 100 被副本B先处理</div>
                        <div id="ci-bbal" style="margin-top:8px;text-align:center;font-family:var(--mono);font-size:14px;color:var(--text-dim)">余额 0</div>
                    </div>
                </div>
                <div id="ci-flow" style="margin-top:12px;text-align:center;font-size:10px;color:var(--text-muted);min-height:18px"></div>
                <div id="ci-sol" style="margin-top:8px;padding:8px;border:1px dashed var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);text-align:center;transition:all 0.5s;min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 设定：account-service 跑 2 副本同组，监听 deposit/withdraw 改账户余额，余额绝不能 < 0', 'info');
        codeHL([4, 6]);
        if ($('ci-ideal')) $('ci-ideal').style.borderColor = 'var(--green)';
    }, 600);

    State.setTimeout(function () {
        explain('② 理想顺序：70 → 110 → 取 100 → 余 10，全程 ≥ 0，一切正常', 'info');
        codeHL([8, 11]);
        ['ci-i0', 'ci-i1', 'ci-i2'].forEach(function (id, i) {
            State.setTimeout(function () {
                var el = $(id);
                if (el) { el.style.opacity = '1'; el.style.borderLeftColor = 'var(--green)'; el.style.color = 'var(--text)'; }
                if ($('ci-ibal')) $('ci-ibal').textContent = '余额 ' + [70, 110, 10][i];
                if (i === 2 && $('ci-ibal')) $('ci-ibal').style.color = 'var(--green)';
            }, i * 600);
        });
    }, 2200);

    State.setTimeout(function () {
        explain('③ 失败场景一：deposit 70 投副本A，A 处理失败（文件锁/校验拒绝/连接断）→ 不 ack，要等 30 秒才重投', 'warn');
        codeHL([13, 14]);
        if ($('ci-bad')) $('ci-bad').style.borderColor = 'var(--red)';
        if ($('ci-b0')) { $('ci-b0').style.opacity = '1'; $('ci-b0').style.borderLeftColor = 'var(--red)'; $('ci-b0').style.color = 'var(--text)'; }
        if ($('ci-b1')) { $('ci-b1').style.opacity = '1'; $('ci-b1').style.borderLeftColor = 'var(--yellow)'; $('ci-b1').style.color = 'var(--text)'; }
    }, 4400);

    State.setTimeout(function () {
        explain('④ 这 30 秒里 publisher 已发出后续事件，withdraw 100 落在「还没加上 70」的余额上 → 余额 -60，业务崩溃', 'error');
        codeHL([15, 16]);
        if ($('ci-b2')) { $('ci-b2').style.opacity = '1'; $('ci-b2').style.borderLeftColor = 'var(--red)'; $('ci-b2').style.color = 'var(--text)'; }
        if ($('ci-bbal')) { $('ci-bbal').textContent = '余额 -60 ❌'; $('ci-bbal').style.color = 'var(--red)'; }
        if ($('ci-bad')) $('ci-bad').style.background = 'rgba(239,68,68,0.06)';
        if ($('ci-flow')) { $('ci-flow').textContent = '⚠️ 事件乱序到达：withdraw 跑到 deposit 前面执行'; $('ci-flow').style.color = 'var(--red)'; }
    }, 6200);

    State.setTimeout(function () {
        explain('⑤ 还有更多翻车姿势：副本快慢不均、副本假死仍被投递、同一事件被处理两次 —— 几乎必然发生', 'warn');
        codeHL([18, 28]);
        if ($('ci-flow')) { $('ci-flow').textContent = '副本快慢不均 / 假死继续派单 / 同事件处理两次…都会乱序'; $('ci-flow').style.color = 'var(--yellow)'; }
    }, 8000);

    State.setTimeout(function () {
        explain('⑥ 根因：NATS（及任何 event bus）都不保证投递顺序，换个总线也一样，问题出在「多副本并发 + 重投」这一异步本质', 'warn');
        codeHL([30, 31]);
        if ($('ci-sol')) { $('ci-sol').textContent = '换总线无用 → 顺序问题是异步通信的固有属性'; $('ci-sol').style.color = 'var(--yellow)'; $('ci-sol').style.borderColor = 'var(--yellow)'; }
    }, 9800);

    State.setTimeout(function () {
        explain('✓ 解法不在总线、在应用层：给记录加 version，监听器只处理「正好下一个版本」的事件，否则不 ack 等重投 → 引出下一模块 OCC', 'success');
        codeHL([32, 34]);
        if ($('ci-sol')) { $('ci-sol').textContent = '✓ 应用层用 version 号判断事件先后 → 乐观并发控制 OCC'; $('ci-sol').style.color = 'var(--green)'; $('ci-sol').style.borderColor = 'var(--green)'; $('ci-sol').style.background = 'rgba(34,197,94,0.06)'; }
        State.setRunning(mod, false);
    }, 11600);
};

})(window.Simulators);
