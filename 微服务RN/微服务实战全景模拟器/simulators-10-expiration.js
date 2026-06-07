/**
 * 模块十 · 过期服务与延时队列 —— 动画模拟器
 * 知识点: expirationService / bullRedisQueue / delayedJob / expirationEventChain
 *
 * 画机制本身（OrderCreated 入 → 四选项择 Bull → 到点发 ExpirationComplete /
 * job 入 Redis、worker 持续取 job 处理 / job 带 delay 入队，Redis 倒计时到点出队 /
 * 过期事件触发 Orders→Tickets 的跨服务取消事件链）。
 * 每步用 codeHL 点亮 codes/code-10-expiration.js 对应行（行号不越界）。
 * 素材来源：001 The Expiration Service / 002 Expiration Options /
 *           008 What's Bull All About / 009 Creating a Queue /
 *           012 Delaying Job Processing / 014 Publishing an Event on Job Processing /
 *           016 Emitting the Order Cancelled Event。
 */
(function (S) {

/* ═══════════════════════ 001 Expiration 服务与选型 ═══════════════════════ */
S.expirationService = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== ⏳ Expiration 服务与选型 =====', 'info');
    explain('单一职责：监听 OrderCreated → 等到 expiresAt → 发 ExpirationComplete；计时方案四选一', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                    <div id="es-orders" style="text-align:center;padding:10px 8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:22px">🛒</div><div style="font-size:10px;color:var(--text)">Orders</div></div>
                    <div id="es-pipe0" style="position:relative;flex:1;height:26px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="es-exp" style="text-align:center;padding:10px 8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:22px">⏳</div><div style="font-size:10px;color:var(--text)">Expiration</div><div style="font-size:8px;color:var(--text-muted)">Listener + Publisher</div></div>
                    <div id="es-pipe1" style="position:relative;flex:1;height:26px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="es-back" style="text-align:center;padding:10px 8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:22px">🛒</div><div style="font-size:10px;color:var(--text)">Orders</div></div>
                </div>
                <div id="es-flow" style="margin-top:12px;text-align:center;font-size:10px;color:var(--text-muted);min-height:18px"></div>
                <div style="margin-top:10px;font-size:10px;color:var(--text-dim);font-weight:bold;text-align:center">计时方案 · 四选一</div>
                <div id="es-opts" style="margin-top:6px;display:grid;grid-template-columns:1fr 1fr;gap:6px">
                    <div id="es-o0" style="padding:7px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">① setTimeout：定时器存内存，重启即丢</div>
                    <div id="es-o1" style="padding:7px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">② 不 ack 靠 NATS 重投轮询：与告警指标纠缠</div>
                    <div id="es-o2" style="padding:7px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">③ event bus 延迟投递：NATS 不支持</div>
                    <div id="es-o3" style="padding:7px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">④ Bull + Redis 延时队列：持久化不丢 ✓</div>
                </div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① Expiration 服务的唯一职责：监听 OrderCreated 事件，没有路由、没有 Express server，本质就是「Listener + Publisher」', 'info');
        codeHL([4, 5]);
        if ($('es-exp')) { $('es-exp').style.borderColor = 'var(--blue)'; $('es-exp').style.background = 'rgba(0,229,255,0.06)'; }
        flyBall($('es-pipe0'), { dir: 'l2r', label: 'OrderCreated', color: 'var(--blue)', dur: '1s' });
        if ($('es-flow')) $('es-flow').textContent = 'Orders → Expiration：OrderCreated（带 expiresAt 时间锚点）';
    }, 600);

    State.setTimeout(function () {
        explain('② 关键边界：它「不」负责真正取消订单，只负责「到点提醒」；要不要取消由 Orders 自己判断（用户可能已付款）', 'warn');
        codeHL([6, 7]);
        if ($('es-orders')) $('es-orders').style.borderColor = 'var(--purple)';
        if ($('es-flow')) { $('es-flow').textContent = '⏳ Expiration 只管「计时」，取消决策权留给 Orders'; $('es-flow').style.color = 'var(--yellow)'; }
    }, 2400);

    State.setTimeout(function () {
        explain('③ 难点是「如何让那 15 分钟（实为等 expiresAt 时刻）可靠地流逝」，有四个选项 ——', 'info');
        codeHL([9, 10]);
    }, 4200);

    // 三个被否决的选项依次标红
    var bad = [
        ['es-o0', [10, 11], '　• 选项①：setTimeout 把定时器存在内存里，服务一重启所有定时器全丢 → 永远不会再发 ExpirationComplete'],
        ['es-o1', [12, 13], '　• 选项②：不 ack 靠 NATS 每 5 秒重投轮询 → 把「重投次数」既当业务又当告警指标，后期排查极混乱'],
        ['es-o2', [14, 15], '　• 选项③：让 event bus 自身延迟投递（scheduled message）→ NATS Streaming 根本不支持，作废']
    ];
    bad.forEach(function (b, i) {
        State.setTimeout(function () {
            var el = $(b[0]);
            if (el) { el.style.opacity = '1'; el.style.borderLeftColor = 'var(--red)'; el.style.color = 'var(--text)'; }
            explain(b[2], 'error');
            codeHL(b[1]);
        }, 5800 + i * 1500);
    });

    State.setTimeout(function () {
        explain('④ 选项④（本项目采用）：用 Bull + Redis 延时队列 —— job 持久化在 Redis，服务重启也不丢，到点由 Redis 通知 worker', 'success');
        codeHL([16, 17]);
        var el = $('es-o3');
        if (el) { el.style.opacity = '1'; el.style.borderLeftColor = 'var(--green)'; el.style.color = 'var(--text)'; el.style.background = 'rgba(34,197,94,0.08)'; }
        if ($('es-exp')) $('es-exp').style.borderColor = 'var(--green)';
    }, 5800 + 3 * 1500);

    State.setTimeout(function () {
        explain('⑤ onMessage 里：算出 delay = expiresAt - now，把 orderId 作为 job 入队，再 ack 这条 NATS 事件', 'info');
        codeHL([30, 34]);
        flyBall($('es-pipe1'), { dir: 'l2r', label: 'ExpirationComplete', color: 'var(--green)', dur: '1.1s' });
        if ($('es-back')) { $('es-back').style.borderColor = 'var(--green)'; $('es-back').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('es-flow')) { $('es-flow').textContent = '✓ 到点后 Expiration → Orders：ExpirationComplete'; $('es-flow').style.color = 'var(--green)'; }
    }, 5800 + 4 * 1500);

    State.setTimeout(function () {
        explain('✓ 结论：过期服务结构极简（一听一发），可靠性的关键全压在「用持久化延时队列代替内存定时器」这一选型上', 'success');
        codeHL([36, 38]);
        State.setRunning(mod, false);
    }, 5800 + 5 * 1500 + 400);
};

/* ═══════════════════════ 002 Bull + Redis 队列原理 ═══════════════════════ */
S.bullRedisQueue = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📦 Bull + Redis 队列原理 =====', 'info');
    explain('job 是描述任务的 JS 对象存进 Redis；worker 持续取 job 处理；Bull 在两端都用', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="font-size:10px;color:var(--text-muted);text-align:center;margin-bottom:8px">经典用法（背景示例）：把耗 CPU 的视频转码丢给 worker 异步处理</div>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                    <div id="bq-web" style="text-align:center;padding:9px 7px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:20px">🌐</div><div style="font-size:9px;color:var(--text)">Web 服务器</div><div style="font-size:8px;color:var(--text-muted)">建 job</div></div>
                    <div id="bq-pipe0" style="position:relative;flex:1;height:26px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="bq-redis" style="text-align:center;padding:9px 7px;border:1px solid var(--border);border-radius:8px;min-width:120px;transition:all 0.5s">
                        <div style="font-size:20px">🗄️</div><div style="font-size:9px;color:var(--text)">Redis · job 列表</div>
                        <div id="bq-jobs" style="margin-top:5px;min-height:34px;border:1px dashed var(--border);border-radius:5px;padding:3px;display:flex;flex-direction:column;gap:2px"></div>
                    </div>
                    <div id="bq-pipe1" style="position:relative;flex:1;height:26px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="bq-worker" style="text-align:center;padding:9px 7px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:20px">⚙️</div><div style="font-size:9px;color:var(--text)">Worker</div><div style="font-size:8px;color:var(--text-muted)">取 job 处理</div></div>
                </div>
                <div id="bq-flow" style="margin-top:12px;text-align:center;font-size:10px;color:var(--text-muted);min-height:18px"></div>
                <div id="bq-self" style="margin-top:10px;padding:8px;border:1px solid var(--border);border-radius:8px;opacity:0.4;transition:all 0.5s;font-size:10px;color:var(--text-muted);text-align:center">本项目：Expiration 服务没有独立 worker —— web 端与 worker 端合并成同一进程，只借 Bull 的「延时 + 持久化」</div>
            </div>`;
    }

    function addJob(label) {
        var box = $('bq-jobs');
        if (!box) return null;
        var d = document.createElement('div');
        d.style.cssText = 'padding:2px 5px;border:1px solid var(--purple);border-radius:4px;font-family:var(--mono);font-size:8px;color:var(--text);background:rgba(168,85,247,0.12)';
        d.textContent = label;
        box.appendChild(d);
        return d;
    }

    State.setTimeout(function () {
        explain('① job 是一个普通 JS 对象，描述「要对某样东西做的一段处理」；Web 服务器不在自己进程里硬扛，而是把 job 丢出去', 'info');
        codeHL([4, 5]);
        if ($('bq-web')) { $('bq-web').style.borderColor = 'var(--blue)'; $('bq-web').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('bq-flow')) $('bq-flow').textContent = 'Web 收到「MP4 → MKV」请求，封装成一个 job';
    }, 600);

    State.setTimeout(function () {
        explain('② Redis 是内存数据库，专门保管这一串 job；Web 把 job 入队 = 写进 Redis 的 job 列表', 'info');
        codeHL([6, 6]);
        if ($('bq-redis')) $('bq-redis').style.borderColor = 'var(--purple)';
        flyBall($('bq-pipe0'), { dir: 'l2r', label: 'job', color: 'var(--purple)', dur: '0.9s' });
        State.setTimeout(function () {
            addJob('{ type:"transcode", file:"a.mp4" }');
            if ($('bq-flow')) { $('bq-flow').textContent = 'job 已存入 Redis 列表（持久保管，等待被取）'; }
        }, 700);
    }, 2200);

    State.setTimeout(function () {
        explain('③ worker 持续轮询 Redis：一旦有 job 出现就取出处理（转码），处理完回报 Redis「已完成」', 'info');
        codeHL([7, 8]);
        if ($('bq-worker')) { $('bq-worker').style.borderColor = 'var(--green)'; $('bq-worker').style.background = 'rgba(34,197,94,0.06)'; }
        flyBall($('bq-pipe1'), { dir: 'l2r', label: 'pull', color: 'var(--green)', dur: '0.9s' });
        State.setTimeout(function () {
            var box = $('bq-jobs');
            if (box && box.lastChild) box.lastChild.style.opacity = '0.25';
            flyBall($('bq-pipe1'), { dir: 'r2l', label: '✓done', color: 'var(--green)', dur: '0.9s' });
            if ($('bq-flow')) { $('bq-flow').textContent = '✓ worker 取出 job → 处理 → 回报完成'; $('bq-flow').style.color = 'var(--green)'; }
        }, 1000);
    }, 4000);

    State.setTimeout(function () {
        explain('④ 术语：queue 是 Bull 的主抽象（一串待处理消息）；new Queue(名, {redis:{host}}) 指定 channel 名并连上 Redis', 'info');
        codeHL([27, 30]);
        if ($('bq-redis')) $('bq-redis').style.boxShadow = '0 0 12px rgba(168,85,247,0.4)';
    }, 6200);

    State.setTimeout(function () {
        explain('⑤ 与 NATS 的区别：Bull 面向「少量一次性小任务 + 延时」，不适合海量跨服务消息 —— 跨服务事件仍交给 NATS', 'warn');
        codeHL([16, 19]);
        if ($('bq-self')) { $('bq-self').style.opacity = '1'; $('bq-self').style.borderColor = 'var(--yellow)'; }
    }, 8000);

    State.setTimeout(function () {
        explain('✓ 本项目特殊点：Expiration 没有独立 worker，web 与 worker 合一进程，只为拿 Bull 的「延时投递 + job 持久化」两样能力', 'success');
        codeHL([22, 24]);
        if ($('bq-self')) { $('bq-self').style.borderColor = 'var(--green)'; $('bq-self').style.background = 'rgba(34,197,94,0.06)'; }
        State.setRunning(mod, false);
    }, 9800);
};

/* ═══════════════════════ 003 事件入队与延时处理 ═══════════════════════ */
S.delayedJob = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== ⏲️ 事件入队与延时处理 =====', 'info');
    explain('收 OrderCreated → 算 delay = expiresAt - now → job 带 delay 入队 → Redis 计时到点 worker 才取出', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:8px">
                    <div id="dj-listener" style="text-align:center;padding:9px 7px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:20px">👂</div><div style="font-size:9px;color:var(--text)">OrderCreated<br>Listener</div></div>
                    <div id="dj-pipe" style="position:relative;flex:1;height:26px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="dj-redis" style="text-align:center;padding:9px 10px;border:1px solid var(--border);border-radius:8px;min-width:150px;transition:all 0.5s">
                        <div style="font-size:20px">🗄️</div><div style="font-size:9px;color:var(--text)">Redis · 延时保管</div>
                        <div id="dj-job" style="margin-top:5px;padding:4px;border:1px dashed var(--border);border-radius:5px;font-family:var(--mono);font-size:8px;color:var(--text-muted);min-height:16px">（暂无 job）</div>
                        <div style="margin-top:5px;height:8px;background:rgba(255,255,255,0.06);border-radius:4px;overflow:hidden"><div id="dj-bar" style="height:100%;width:0%;background:linear-gradient(90deg,var(--yellow),var(--green));transition:width 0.25s"></div></div>
                        <div id="dj-clock" style="margin-top:3px;font-family:var(--mono);font-size:9px;color:var(--yellow)">delay 倒计时…</div>
                    </div>
                    <div id="dj-pipe2" style="position:relative;flex:1;height:26px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="dj-worker" style="text-align:center;padding:9px 7px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:20px">⚙️</div><div style="font-size:9px;color:var(--text)">process<br>worker</div></div>
                </div>
                <div id="dj-calc" style="margin-top:12px;text-align:center;font-family:var(--mono);font-size:10px;color:var(--text-dim);min-height:16px"></div>
                <div id="dj-flow" style="margin-top:6px;text-align:center;font-size:10px;color:var(--text-muted);min-height:18px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 用 interface Payload 描述 job 里要塞什么 —— 本项目只需 orderId；再用泛型 new Queue<Payload> 绑定队列获得类型校验', 'info');
        codeHL([8, 13]);
        if ($('dj-listener')) { $('dj-listener').style.borderColor = 'var(--blue)'; $('dj-listener').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('dj-redis')) $('dj-redis').style.borderColor = 'var(--purple)';
    }, 600);

    State.setTimeout(function () {
        explain('② 入队侧：用 expiresAt 与当前时刻算出还剩多少毫秒 —— delay = new Date(expiresAt).getTime() - new Date().getTime()', 'info');
        codeHL([28, 29]);
        if ($('dj-calc')) { $('dj-calc').textContent = 'delay = expiresAt(未来) − now = 60000 ms（课程把 15 分钟调成 1 分钟便于测试）'; $('dj-calc').style.color = 'var(--yellow)'; }
        if ($('dj-flow')) $('dj-flow').textContent = '等的不是「15 分钟」，而是「expiresAt 这个时刻从将来变成过去」';
    }, 2400);

    State.setTimeout(function () {
        explain('③ add(数据, 选项)：把 { orderId } 作为 job 入队，第二参数 delay 让它延时；Redis 替我们保管这个 job', 'info');
        codeHL([33, 36]);
        flyBall($('dj-pipe'), { dir: 'l2r', label: 'job+delay', color: 'var(--purple)', dur: '1s' });
        State.setTimeout(function () {
            if ($('dj-job')) { $('dj-job').textContent = '{ orderId:"a1b2" }  delay=60000'; $('dj-job').style.color = 'var(--text)'; }
            if ($('dj-flow')) $('dj-flow').textContent = 'job 入 Redis：到点前 worker 完全收不到它（无需空等）';
        }, 800);
    }, 4200);

    // Redis 倒计时：进度条由 0% 走到 100%，到点出队
    State.setTimeout(function () {
        explain('④ Redis 计时中：delay 未到，worker 一直拿不到这个 job —— 这正是「持久化延时」的核心', 'info');
        codeHL([14, 15]);
        var pct = 0;
        function tick() {
            pct += 10;
            if ($('dj-bar')) $('dj-bar').style.width = pct + '%';
            if ($('dj-clock')) $('dj-clock').textContent = 'delay 倒计时… ' + (60000 - pct * 600) + ' ms';
            if (pct < 100) {
                State.setTimeout(tick, 220);
            } else {
                if ($('dj-clock')) { $('dj-clock').textContent = '⏰ delay 到期！'; $('dj-clock').style.color = 'var(--green)'; }
            }
        }
        tick();
    }, 6200);

    State.setTimeout(function () {
        explain('⑤ delay 到期：Redis 把 job 投回，expirationQueue.process 取出处理 —— job.data.orderId 拿到要过期的订单 id', 'success');
        codeHL([18, 21]);
        flyBall($('dj-pipe2'), { dir: 'l2r', label: '到点出队', color: 'var(--green)', dur: '1s' });
        if ($('dj-worker')) { $('dj-worker').style.borderColor = 'var(--green)'; $('dj-worker').style.background = 'rgba(34,197,94,0.08)'; }
        State.setTimeout(function () {
            if ($('dj-job')) { $('dj-job').textContent = '（job 已被取出处理）'; $('dj-job').style.color = 'var(--text-muted)'; }
            if ($('dj-flow')) { $('dj-flow').textContent = '✓ worker 处理 job：console.log("该过期订单了：", job.data.orderId)'; $('dj-flow').style.color = 'var(--green)'; }
        }, 900);
    }, 6200 + 11 * 220 + 400);

    State.setTimeout(function () {
        explain('✓ 完成：事件被转成「定时触发的延时任务」——计时交给 Redis，服务无需一直空等，到点才被唤醒', 'success');
        codeHL([1, 2]);
        State.setRunning(mod, false);
    }, 6200 + 11 * 220 + 2200);
};

/* ═══════════════════════ 004 过期完成事件链 ═══════════════════════ */
S.expirationEventChain = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔗 过期完成事件链 =====', 'info');
    explain('job 到期 → ExpirationComplete → Orders 置 Cancelled + OrderCancelled → Tickets 解除预留', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:stretch;justify-content:space-between;gap:5px">
                    <div id="ec-exp" style="flex:1;text-align:center;padding:9px 5px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:20px">⏳</div><div style="font-size:9px;color:var(--text)">Expiration</div><div style="font-size:8px;color:var(--text-muted)">job 到期</div></div>
                    <div id="ec-p0" style="position:relative;width:54px;align-self:center;height:26px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="ec-orders" style="flex:1;text-align:center;padding:9px 5px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:20px">🛒</div><div style="font-size:9px;color:var(--text)">Orders</div><div id="ec-ostatus" style="font-size:8px;color:var(--yellow);font-family:var(--mono)">Created</div></div>
                    <div id="ec-p1" style="position:relative;width:54px;align-self:center;height:26px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="ec-tickets" style="flex:1;text-align:center;padding:9px 5px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:20px">🎫</div><div style="font-size:9px;color:var(--text)">Tickets</div><div id="ec-tstatus" style="font-size:8px;color:var(--red);font-family:var(--mono)">已预留</div></div>
                </div>
                <div id="ec-flow" style="margin-top:12px;text-align:center;font-size:10px;color:var(--text-muted);min-height:18px"></div>
                <div id="ec-chain" style="margin-top:10px;display:flex;flex-direction:column;gap:5px">
                    <div id="ec-c0" style="padding:6px 8px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:10px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">① Expiration：process 里 publish ExpirationComplete（带 orderId）</div>
                    <div id="ec-c1" style="padding:6px 8px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:10px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">② Orders：已 Complete 则拒绝取消；否则置 Cancelled + 发 OrderCancelled</div>
                    <div id="ec-c2" style="padding:6px 8px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:10px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">③ Tickets：orderId 置空，isReserved() 视为未预留，票重新可售</div>
                </div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 链路起点：Expiration 的 process 里 new ExpirationCompletePublisher(...).publish({ orderId })，事件只需带 orderId', 'info');
        codeHL([5, 8]);
        if ($('ec-exp')) { $('ec-exp').style.borderColor = 'var(--blue)'; $('ec-exp').style.background = 'rgba(0,229,255,0.06)'; }
        flyBall($('ec-p0'), { dir: 'l2r', label: 'ExpirationComplete', color: 'var(--blue)', dur: '1.1s' });
        if ($('ec-c0')) { $('ec-c0').style.opacity = '1'; $('ec-c0').style.borderLeftColor = 'var(--blue)'; $('ec-c0').style.color = 'var(--text)'; }
        if ($('ec-flow')) $('ec-flow').textContent = 'Expiration → Orders：ExpirationComplete';
    }, 600);

    State.setTimeout(function () {
        explain('② Orders 监听后先查订单：if (order.status === Complete) return msg.ack() —— 已付款订单「拒绝」被过期取消（收口竞态）', 'warn');
        codeHL([17, 18]);
        if ($('ec-orders')) $('ec-orders').style.borderColor = 'var(--purple)';
        if ($('ec-flow')) { $('ec-flow').textContent = '⚖️ Orders 决策：已 Complete → 不取消；否则继续 →'; $('ec-flow').style.color = 'var(--yellow)'; }
    }, 2400);

    State.setTimeout(function () {
        explain('③ 本例订单仍是 Created：order.set({ status: Cancelled }) 并 save —— 订单状态翻转为已取消', 'info');
        codeHL([20, 21]);
        if ($('ec-ostatus')) { $('ec-ostatus').textContent = 'Cancelled'; $('ec-ostatus').style.color = 'var(--red)'; }
        if ($('ec-orders')) { $('ec-orders').style.borderColor = 'var(--red)'; $('ec-orders').style.background = 'rgba(239,68,68,0.08)'; }
        if ($('ec-c1')) { $('ec-c1').style.opacity = '1'; $('ec-c1').style.borderLeftColor = 'var(--purple)'; $('ec-c1').style.color = 'var(--text)'; }
    }, 4200);

    State.setTimeout(function () {
        explain('④ Orders 紧接着 publish OrderCancelled（带 id / version / ticket.id）——version 供乐观并发，ticket.id 让票务知道是哪张票', 'info');
        codeHL([24, 28]);
        flyBall($('ec-p1'), { dir: 'l2r', label: 'OrderCancelled', color: 'var(--red)', dur: '1.1s' });
        if ($('ec-flow')) { $('ec-flow').textContent = 'Orders → Tickets：OrderCancelled'; $('ec-flow').style.color = 'var(--text-muted)'; }
    }, 6000);

    State.setTimeout(function () {
        explain('⑤ Tickets 监听后 ticket.set({ orderId: undefined }) 解除预留：isReserved() 不再命中 → 这张票重新可被他人购买', 'success');
        codeHL([38, 39]);
        if ($('ec-tickets')) { $('ec-tickets').style.borderColor = 'var(--green)'; $('ec-tickets').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('ec-tstatus')) { $('ec-tstatus').textContent = '可售'; $('ec-tstatus').style.color = 'var(--green)'; }
        if ($('ec-c2')) { $('ec-c2').style.opacity = '1'; $('ec-c2').style.borderLeftColor = 'var(--green)'; $('ec-c2').style.color = 'var(--text)'; }
        if ($('ec-flow')) { $('ec-flow').textContent = '✓ 票解除预留并发 TicketUpdated，重新可售'; $('ec-flow').style.color = 'var(--green)'; }
    }, 7800);

    State.setTimeout(function () {
        explain('✓ 完整链路：job 到期 → ExpirationComplete → Orders 置 Cancelled + OrderCancelled → Tickets 解除预留，多服务靠事件协同取消', 'success');
        codeHL([47, 48]);
        ['ec-exp', 'ec-orders', 'ec-tickets'].forEach(function (id) { if ($(id)) $(id).style.boxShadow = '0 0 10px rgba(0,229,255,0.25)'; });
        State.setRunning(mod, false);
    }, 9600);
};

})(window.Simulators);
