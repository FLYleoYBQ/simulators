/**
 * simulators-stream.js
 * 流处理模块 (stream) — 5 个模拟函数
 */
(function(S) {

/* ============================================================
 *  1. S.tumblingWindow — 翻滚窗口
 * ============================================================ */
S.tumblingWindow = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🪟 翻滚窗口 (Tumbling Window) =====', 'info');
    explain('将时间轴切分为固定大小、不重叠的窗口，每个事件恰好属于一个窗口', 'info');
    explain('📌 场景：传感器每10秒计算平均温度', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:14px;width:100%;font-family:var(--mono);font-size:11px">
                <div style="margin-bottom:8px;color:var(--text-dim)">⏱️ 时间线 — 传感器温度事件流</div>
                <div id="tw-timeline" style="position:relative;height:60px;background:rgba(0,0,0,0.25);border-radius:6px;overflow:hidden">
                    <div id="tw-events" style="position:absolute;top:0;left:0;width:100%;height:100%"></div>
                </div>
                <div style="display:flex;gap:8px;margin-top:10px">
                    <div id="tw-win0" style="flex:1;padding:8px;background:rgba(0,0,0,0.3);border-radius:4px;border-left:3px solid var(--blue)">
                        <div style="color:var(--blue);font-weight:bold">窗口 1 [0-10s]</div>
                        <div id="tw-w0-events" style="margin-top:4px;min-height:20px;color:var(--text-dim)">等待事件...</div>
                        <div id="tw-w0-result" style="margin-top:4px;color:var(--green);display:none"></div>
                    </div>
                    <div id="tw-win1" style="flex:1;padding:8px;background:rgba(0,0,0,0.3);border-radius:4px;border-left:3px solid var(--purple)">
                        <div style="color:var(--purple);font-weight:bold">窗口 2 [10-20s]</div>
                        <div id="tw-w1-events" style="margin-top:4px;min-height:20px;color:var(--text-dim)">等待事件...</div>
                        <div id="tw-w1-result" style="margin-top:4px;color:var(--green);display:none"></div>
                    </div>
                    <div id="tw-win2" style="flex:1;padding:8px;background:rgba(0,0,0,0.3);border-radius:4px;border-left:3px solid var(--yellow)">
                        <div style="color:var(--yellow);font-weight:bold">窗口 3 [20-30s]</div>
                        <div id="tw-w2-events" style="margin-top:4px;min-height:20px;color:var(--text-dim)">等待事件...</div>
                        <div id="tw-w2-result" style="margin-top:4px;color:var(--green);display:none"></div>
                    </div>
                </div>
                <div id="tw-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;color:var(--text-muted)">准备发射事件...</div>
            </div>`;
    }

    var events = [
        {t:1,v:22},{t:3,v:24},{t:5,v:21},{t:8,v:25},
        {t:11,v:28},{t:14,v:30},{t:17,v:27},
        {t:21,v:19},{t:24,v:20},{t:28,v:22}
    ];
    var winColors = ['var(--blue)','var(--purple)','var(--yellow)'];

    events.forEach(function(ev, i) {
        State.setTimeout(function() {
            var winIdx = ev.t < 10 ? 0 : (ev.t < 20 ? 1 : 2);
            var pct = (ev.t / 30 * 100).toFixed(1);
            if ($('tw-events')) {
                var dot = document.createElement('div');
                dot.style.cssText = 'position:absolute;width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:9px;color:#000;font-weight:bold;transition:all 0.4s;top:20px;left:' + pct + '%;transform:translateX(-50%);background:' + winColors[winIdx];
                dot.textContent = ev.v + '°';
                $('tw-events').appendChild(dot);
            }
            var evListId = 'tw-w' + winIdx + '-events';
            if ($(evListId)) {
                var cur = $(evListId).textContent;
                $(evListId).textContent = (cur === '等待事件...' ? '' : cur + ', ') + ev.v + '°C';
            }
            if ($('tw-status')) $('tw-status').textContent = '📡 t=' + ev.t + 's → 温度 ' + ev.v + '°C → 分配到窗口 ' + (winIdx + 1);
            if (i === 0) { explain('① 事件开始到达，按时间戳分配到对应窗口', 'info'); codeHL([10, 12]); }
        }, 500 + i * 600);
    });

    State.setTimeout(function() {
        explain('② 窗口1关闭 → 聚合计算平均温度', 'info');
        codeHL([15, 16]);
        if ($('tw-w0-result')) {
            $('tw-w0-result').style.display = 'block';
            $('tw-w0-result').textContent = '✅ AVG = ' + ((22+24+21+25)/4).toFixed(1) + '°C';
        }
        if ($('tw-win0')) $('tw-win0').style.background = 'rgba(0,100,255,0.15)';
        flyBall($('tw-timeline'), {dir:'l2r',label:'聚合',color:'var(--green)',dur:'1s'});
    }, 500 + 4 * 600 + 500);

    State.setTimeout(function() {
        explain('③ 窗口2关闭 → 独立聚合，窗口间不重叠', 'info');
        codeHL([19, 21]);
        if ($('tw-w1-result')) {
            $('tw-w1-result').style.display = 'block';
            $('tw-w1-result').textContent = '✅ AVG = ' + ((28+30+27)/3).toFixed(1) + '°C';
        }
        if ($('tw-win1')) $('tw-win1').style.background = 'rgba(128,0,255,0.15)';
        flyBall($('tw-timeline'), {dir:'l2r',label:'聚合',color:'var(--purple)',dur:'1s'});
    }, 500 + 7 * 600 + 800);

    State.setTimeout(function() {
        explain('④ 窗口3关闭 → 所有窗口独立计算完毕', 'info');
        codeHL(17);
        if ($('tw-w2-result')) {
            $('tw-w2-result').style.display = 'block';
            $('tw-w2-result').textContent = '✅ AVG = ' + ((19+20+22)/3).toFixed(1) + '°C';
        }
        if ($('tw-win2')) $('tw-win2').style.background = 'rgba(255,200,0,0.15)';
    }, 500 + 10 * 600 + 300);

    State.setTimeout(function() {
        explain('⑤ 翻滚窗口核心：固定大小 + 不重叠 + 每个事件只属于一个窗口', 'success');
        codeHL([22, 23]);
        if ($('tw-status')) {
            $('tw-status').style.color = 'var(--green)';
            $('tw-status').textContent = '✅ 三个窗口均已关闭并输出聚合结果';
        }
        State.setRunning('stream', false);
    }, 500 + 10 * 600 + 1500);
};

/* ============================================================
 *  2. S.hoppingWindow — 跳跃窗口
 * ============================================================ */
S.hoppingWindow = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔄 跳跃窗口 (Hopping Window) =====', 'info');
    explain('窗口大小固定，但步进间隔 < 窗口大小，导致窗口重叠', 'info');
    explain('📌 场景：股票1分钟均价，每10秒更新一次', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:14px;width:100%;font-family:var(--mono);font-size:11px">
                <div style="margin-bottom:6px;color:var(--text-dim)">📈 股票价格事件流 — 窗口=30s，步进=10s</div>
                <div id="hw-timeline" style="position:relative;height:40px;background:rgba(0,0,0,0.25);border-radius:6px;overflow:hidden;margin-bottom:6px"></div>
                <div style="position:relative;margin-bottom:10px">
                    <div style="display:flex;flex-direction:column;gap:4px" id="hw-windows">
                        <div id="hw-bar0" style="height:22px;border-radius:3px;background:rgba(0,100,255,0.25);border:1px solid var(--blue);display:flex;align-items:center;padding:0 6px;font-size:10px;color:var(--blue);width:50%;opacity:0.3">Win A [0-30s]</div>
                        <div id="hw-bar1" style="height:22px;border-radius:3px;background:rgba(128,0,255,0.25);border:1px solid var(--purple);display:flex;align-items:center;padding:0 6px;font-size:10px;color:var(--purple);width:50%;margin-left:16.7%;opacity:0.3">Win B [10-40s]</div>
                        <div id="hw-bar2" style="height:22px;border-radius:3px;background:rgba(255,200,0,0.25);border:1px solid var(--yellow);display:flex;align-items:center;padding:0 6px;font-size:10px;color:var(--yellow);width:50%;margin-left:33.3%;opacity:0.3">Win C [20-50s]</div>
                    </div>
                </div>
                <div style="display:flex;gap:6px">
                    <div id="hw-infoA" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;border-left:3px solid var(--blue)">
                        <div style="color:var(--blue)">窗口A</div><div id="hw-evA" style="color:var(--text-dim);font-size:10px">—</div>
                    </div>
                    <div id="hw-infoB" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;border-left:3px solid var(--purple)">
                        <div style="color:var(--purple)">窗口B</div><div id="hw-evB" style="color:var(--text-dim);font-size:10px">—</div>
                    </div>
                    <div id="hw-infoC" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;border-left:3px solid var(--yellow)">
                        <div style="color:var(--yellow)">窗口C</div><div id="hw-evC" style="color:var(--text-dim);font-size:10px">—</div>
                    </div>
                </div>
                <div id="hw-status" style="margin-top:8px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;color:var(--text-muted)">准备中...</div>
            </div>`;
    }

    var prices = [
        {t:2,p:100.5},{t:8,p:101.2},{t:12,p:102.0},{t:18,p:99.8},
        {t:22,p:103.5},{t:25,p:104.0},{t:32,p:101.0},{t:38,p:105.2}
    ];
    var winDefs = [{s:0,e:30,id:'A',color:'var(--blue)'},{s:10,e:40,id:'B',color:'var(--purple)'},{s:20,e:50,id:'C',color:'var(--yellow)'}];

    prices.forEach(function(ev, i) {
        State.setTimeout(function() {
            var pct = (ev.t / 50 * 100).toFixed(1);
            if ($('hw-timeline')) {
                var dot = document.createElement('div');
                dot.style.cssText = 'position:absolute;top:10px;width:18px;height:18px;border-radius:50%;background:var(--green);display:flex;align-items:center;justify-content:center;font-size:8px;color:#000;font-weight:bold;left:' + pct + '%;transform:translateX(-50%);transition:all 0.3s';
                dot.textContent = '$';
                $('hw-timeline').appendChild(dot);
            }
            var belongs = [];
            winDefs.forEach(function(w) {
                if (ev.t >= w.s && ev.t < w.e) {
                    belongs.push(w.id);
                    var elId = 'hw-ev' + w.id;
                    if ($(elId)) {
                        var cur = $(elId).textContent;
                        $(elId).textContent = (cur === '—' ? '' : cur + ', ') + '$' + ev.p;
                    }
                }
            });
            if ($('hw-status')) $('hw-status').textContent = '📊 t=' + ev.t + 's $' + ev.p + ' → 属于窗口 ' + belongs.join(', ');
            if (i === 0) { explain('① 事件到达，检查它属于哪些重叠窗口', 'info'); codeHL([14, 18]); }
            if (i === 2) { explain('② 注意：t=12s 的价格同时属于窗口A和窗口B（重叠区间）', 'warn'); codeHL(5); }
        }, 400 + i * 700);
    });

    State.setTimeout(function() {
        if ($('hw-bar0')) $('hw-bar0').style.opacity = '1';
        explain('③ 窗口A关闭 [0-30s]：包含6个价格数据点', 'info');
        codeHL([20, 21]);
        flyBall($('hw-timeline'), {dir:'l2r',label:'AVG-A',color:'var(--blue)',dur:'0.8s'});
    }, 400 + 5 * 700 + 300);

    State.setTimeout(function() {
        if ($('hw-bar1')) $('hw-bar1').style.opacity = '1';
        explain('④ 窗口B关闭 [10-40s]：与A共享部分数据，结果更新更频繁', 'info');
        codeHL([10, 11]);
        flyBall($('hw-timeline'), {dir:'l2r',label:'AVG-B',color:'var(--purple)',dur:'0.8s'});
    }, 400 + 7 * 700 + 200);

    State.setTimeout(function() {
        if ($('hw-bar2')) $('hw-bar2').style.opacity = '1';
        explain('⑤ 窗口C关闭 [20-50s]：三个窗口覆盖完成', 'info');
        codeHL(24);
        flyBall($('hw-timeline'), {dir:'l2r',label:'AVG-C',color:'var(--yellow)',dur:'0.8s'});
    }, 400 + 8 * 700 + 400);

    State.setTimeout(function() {
        explain('⑥ 跳跃窗口核心：步进(10s) < 窗口(30s) → 窗口重叠 → 同一事件可属于多个窗口 → 结果更新频率由步进决定', 'success');
        codeHL([26, 27]);
        if ($('hw-status')) {
            $('hw-status').style.color = 'var(--green)';
            $('hw-status').textContent = '✅ 跳跃窗口演示完毕 — 重叠带来更平滑的趋势';
        }
        State.setRunning('stream', false);
    }, 400 + 8 * 700 + 2000);
};

/* ============================================================
 *  3. S.slidingWindow — 滑动窗口
 * ============================================================ */
S.slidingWindow = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔍 滑动窗口 (Sliding Window) =====', 'info');
    explain('每个事件到达时都启动一个新窗口，窗口对齐到事件而非固定时间点', 'info');
    explain('📌 场景：欺诈检测 — 1分钟内 > 5次交易 → 告警', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:14px;width:100%;font-family:var(--mono);font-size:11px">
                <div style="margin-bottom:6px;color:var(--text-dim)">🏦 信用卡交易流 — 滑动窗口(60s)</div>
                <div id="sw-timeline" style="position:relative;height:50px;background:rgba(0,0,0,0.25);border-radius:6px;overflow:hidden;margin-bottom:8px">
                    <div style="position:absolute;bottom:2px;left:4px;font-size:9px;color:var(--text-dim)">0s</div>
                    <div style="position:absolute;bottom:2px;right:4px;font-size:9px;color:var(--text-dim)">120s</div>
                </div>
                <div id="sw-windows" style="display:flex;flex-direction:column;gap:3px;margin-bottom:8px;max-height:100px;overflow-y:auto"></div>
                <div style="display:flex;gap:8px">
                    <div id="sw-counter" style="flex:1;padding:8px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center">
                        <div style="color:var(--text-dim)">窗口内交易数</div>
                        <div id="sw-count-val" style="font-size:24px;font-weight:bold;color:var(--green)">0</div>
                    </div>
                    <div id="sw-alert-box" style="flex:1;padding:8px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center">
                        <div style="color:var(--text-dim)">告警状态</div>
                        <div id="sw-alert-val" style="font-size:24px">🟢</div>
                    </div>
                </div>
                <div id="sw-compare" style="margin-top:8px;padding:6px;background:rgba(255,50,50,0.1);border:1px solid rgba(255,50,50,0.3);border-radius:4px;display:none">
                    <div style="color:var(--red);font-weight:bold">⚠️ 翻滚窗口盲区对比</div>
                    <div id="sw-compare-text" style="color:var(--text-dim);font-size:10px;margin-top:4px"></div>
                </div>
                <div id="sw-status" style="margin-top:8px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;color:var(--text-muted)">等待交易...</div>
            </div>`;
    }

    var txns = [
        {t:25,amt:50},{t:30,amt:120},{t:45,amt:80},{t:55,amt:200},
        {t:62,amt:150},{t:68,amt:90},{t:72,amt:300},{t:75,amt:45}
    ];

    txns.forEach(function(tx, i) {
        State.setTimeout(function() {
            var pct = (tx.t / 120 * 100).toFixed(1);
            if ($('sw-timeline')) {
                var dot = document.createElement('div');
                dot.style.cssText = 'position:absolute;top:12px;width:22px;height:22px;border-radius:50%;background:var(--blue);display:flex;align-items:center;justify-content:center;font-size:8px;color:#fff;font-weight:bold;left:' + pct + '%;transform:translateX(-50%);transition:all 0.3s;z-index:2';
                dot.textContent = '$' + tx.amt;
                $('sw-timeline').appendChild(dot);
            }
            if ($('sw-windows')) {
                var winStart = tx.t;
                var winEnd = tx.t + 60;
                var leftPct = (winStart / 120 * 100).toFixed(1);
                var widthPct = Math.min(60 / 120 * 100, 100 - parseFloat(leftPct)).toFixed(1);
                var bar = document.createElement('div');
                bar.style.cssText = 'height:14px;border-radius:2px;background:rgba(0,100,255,0.15);border:1px solid rgba(0,100,255,0.4);font-size:9px;color:var(--blue);display:flex;align-items:center;padding:0 4px;margin-left:' + leftPct + '%;width:' + widthPct + '%';
                bar.textContent = 'W' + (i + 1) + ' [' + winStart + '-' + winEnd + 's]';
                $('sw-windows').appendChild(bar);
            }
            var inWin = txns.filter(function(x, j) { return j <= i && tx.t - x.t < 60; }).length;
            if ($('sw-count-val')) {
                $('sw-count-val').textContent = inWin;
                $('sw-count-val').style.color = inWin > 5 ? 'var(--red)' : 'var(--green)';
            }
            if (inWin > 5 && $('sw-alert-val')) {
                $('sw-alert-val').textContent = '🔴 告警!';
                $('sw-alert-val').style.color = 'var(--red)';
            }
            if ($('sw-status')) $('sw-status').textContent = '💳 t=' + tx.t + 's 交易 $' + tx.amt + ' → 当前窗口内 ' + inWin + ' 笔';
            if (i === 0) { explain('① 每笔交易到达时，启动一个以它为起点的60s窗口', 'info'); codeHL([8, 9]); }
        }, 500 + i * 800);
    });

    State.setTimeout(function() {
        explain('② 交易密集期：t=55-75s 出现大量交易，滑动窗口逐笔检测', 'warn');
        codeHL([11, 13]);
        flyBall($('sw-timeline'), {dir:'l2r',label:'检测',color:'var(--yellow)',dur:'1s'});
    }, 500 + 4 * 800 + 300);

    State.setTimeout(function() {
        explain('③ 🚨 告警触发！60s内交易数 > 5，欺诈检测命中', 'error');
        codeHL([17, 19]);
        flyBall($('sw-timeline'), {dir:'l2r',label:'🚨告警',color:'var(--red)',dur:'1.2s'});
        if ($('sw-alert-box')) $('sw-alert-box').style.background = 'rgba(255,50,50,0.2)';
    }, 500 + 7 * 800 + 300);

    State.setTimeout(function() {
        if ($('sw-compare')) {
            $('sw-compare').style.display = 'block';
            if ($('sw-compare-text')) {
                $('sw-compare-text').textContent = '翻滚窗口 [0-60s] 有4笔, [60-120s] 有4笔 → 均不超阈值 → 漏检！滑动窗口捕获了跨边界的连续异常';
            }
        }
        explain('④ 对比翻滚窗口：固定边界导致跨边界异常被割裂，无法检测', 'warn');
        codeHL(22);
    }, 500 + 8 * 800 + 200);

    State.setTimeout(function() {
        explain('⑤ 滑动窗口核心：事件驱动窗口创建 → 不错过任何跨边界模式 → 适合实时安全检测', 'success');
        codeHL([24, 25]);
        if ($('sw-status')) {
            $('sw-status').style.color = 'var(--green)';
            $('sw-status').textContent = '✅ 滑动窗口演示完毕 — 事件密集时窗口多，稀疏时窗口少';
        }
        State.setRunning('stream', false);
    }, 500 + 8 * 800 + 2000);
};

/* ============================================================
 *  4. S.sessionWindow — 会话窗口
 * ============================================================ */
S.sessionWindow = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🎓 会话窗口 (Session Window) =====', 'info');
    explain('窗口大小动态伸缩，基于持续活动；不活跃超时则关闭窗口', 'info');
    explain('📌 场景：在线学习平台 — 追踪每个用户的学习会话', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:14px;width:100%;font-family:var(--mono);font-size:11px">
                <div style="margin-bottom:6px;color:var(--text-dim)">👥 Per-Key 会话追踪 — 超时间隔 = 5s</div>
                <div style="margin-bottom:12px">
                    <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">
                        <span style="color:var(--blue);font-weight:bold;min-width:60px">👤 用户A</span>
                        <div id="sess-a-line" style="flex:1;position:relative;height:36px;background:rgba(0,0,0,0.25);border-radius:4px;overflow:hidden"></div>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px">
                        <span style="color:var(--purple);font-weight:bold;min-width:60px">👤 用户B</span>
                        <div id="sess-b-line" style="flex:1;position:relative;height:36px;background:rgba(0,0,0,0.25);border-radius:4px;overflow:hidden"></div>
                    </div>
                </div>
                <div style="display:flex;gap:8px;margin-bottom:8px">
                    <div style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;border-left:3px solid var(--blue)">
                        <div style="color:var(--blue)">用户A 会话</div>
                        <div id="sess-a-info" style="color:var(--text-dim);font-size:10px;margin-top:4px">等待活动...</div>
                    </div>
                    <div style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;border-left:3px solid var(--purple)">
                        <div style="color:var(--purple)">用户B 会话</div>
                        <div id="sess-b-info" style="color:var(--text-dim);font-size:10px;margin-top:4px">等待活动...</div>
                    </div>
                </div>
                <div id="sess-summary" style="display:none;padding:8px;background:rgba(0,200,100,0.1);border:1px solid rgba(0,200,100,0.3);border-radius:4px;margin-bottom:8px"></div>
                <div id="sess-status" style="padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;color:var(--text-muted)">等待用户活动...</div>
            </div>`;
    }

    var actionsA = [
        {t:1,act:'📖打开课程'},{t:3,act:'▶️播放视频'},{t:6,act:'📝做笔记'},
        {t:15,act:'📖打开课程2'},{t:18,act:'✅完成测验'}
    ];
    var actionsB = [
        {t:2,act:'📖浏览课程'},{t:5,act:'▶️播放视频'},{t:8,act:'⏸️暂停'},
        {t:10,act:'▶️继续播放'},{t:13,act:'📝做笔记'}
    ];
    var totalTime = 22;

    actionsA.forEach(function(ev, i) {
        State.setTimeout(function() {
            var pct = (ev.t / totalTime * 100).toFixed(1);
            if ($('sess-a-line')) {
                var dot = document.createElement('div');
                dot.style.cssText = 'position:absolute;top:6px;width:24px;height:24px;border-radius:50%;background:var(--blue);display:flex;align-items:center;justify-content:center;font-size:10px;left:' + pct + '%;transform:translateX(-50%);transition:all 0.3s;z-index:2';
                dot.textContent = ev.act.charAt(0) + ev.act.charAt(1);
                $('sess-a-line').appendChild(dot);
            }
            if ($('sess-a-info')) {
                $('sess-a-info').textContent = 't=' + ev.t + 's ' + ev.act;
            }
            if (i === 0) { explain('① 用户A开始活动，会话窗口打开并随活动扩展', 'info'); codeHL([9, 14]); }
        }, 400 + i * 900);
    });

    actionsB.forEach(function(ev, i) {
        State.setTimeout(function() {
            var pct = (ev.t / totalTime * 100).toFixed(1);
            if ($('sess-b-line')) {
                var dot = document.createElement('div');
                dot.style.cssText = 'position:absolute;top:6px;width:24px;height:24px;border-radius:50%;background:var(--purple);display:flex;align-items:center;justify-content:center;font-size:10px;left:' + pct + '%;transform:translateX(-50%);transition:all 0.3s;z-index:2';
                dot.textContent = ev.act.charAt(0) + ev.act.charAt(1);
                $('sess-b-line').appendChild(dot);
            }
            if ($('sess-b-info')) {
                $('sess-b-info').textContent = 't=' + ev.t + 's ' + ev.act;
            }
        }, 600 + i * 900);
    });

    State.setTimeout(function() {
        explain('② 用户A在t=6s后不活跃，超时间隔5s → 会话1在t=11s关闭', 'info');
        codeHL([18, 22]);
        if ($('sess-a-line')) {
            var bar = document.createElement('div');
            bar.style.cssText = 'position:absolute;top:14px;height:8px;border-radius:3px;background:rgba(0,100,255,0.35);left:' + (1/totalTime*100).toFixed(1) + '%;width:' + ((6-1)/totalTime*100).toFixed(1) + '%';
            $('sess-a-line').appendChild(bar);
        }
        flyBall($('sess-a-line'), {dir:'l2r',label:'会话1关闭',color:'var(--blue)',dur:'1s'});
    }, 400 + 3 * 900 + 500);

    State.setTimeout(function() {
        explain('③ 用户B持续活跃 → 会话窗口持续扩展，不关闭', 'info');
        codeHL([15, 16]);
        if ($('sess-b-line')) {
            var bar = document.createElement('div');
            bar.style.cssText = 'position:absolute;top:14px;height:8px;border-radius:3px;background:rgba(128,0,255,0.35);left:' + (2/totalTime*100).toFixed(1) + '%;width:' + ((13-2)/totalTime*100).toFixed(1) + '%';
            $('sess-b-line').appendChild(bar);
        }
        flyBall($('sess-b-line'), {dir:'l2r',label:'持续扩展',color:'var(--purple)',dur:'1.2s'});
    }, 600 + 4 * 900 + 400);

    State.setTimeout(function() {
        explain('④ 用户A在t=15s再次活跃 → 启动全新的会话2（独立窗口）', 'info');
        codeHL([11, 12]);
        if ($('sess-a-line')) {
            var bar = document.createElement('div');
            bar.style.cssText = 'position:absolute;top:14px;height:8px;border-radius:3px;background:rgba(0,150,255,0.35);left:' + (15/totalTime*100).toFixed(1) + '%;width:' + ((18-15)/totalTime*100).toFixed(1) + '%';
            $('sess-a-line').appendChild(bar);
        }
    }, 400 + 4 * 900 + 200);

    State.setTimeout(function() {
        if ($('sess-summary')) {
            $('sess-summary').style.display = 'block';
            $('sess-summary').innerHTML = '<div style="color:var(--green);font-weight:bold">📊 会话摘要</div>' +
                '<div style="font-size:10px;color:var(--text-dim);margin-top:4px">' +
                '用户A 会话1: [1-6s] 时长5s, 3个活动 | 会话2: [15-18s] 时长3s, 2个活动<br>' +
                '用户B 会话1: [2-13s] 时长11s, 5个活动 — 持续活跃导致窗口更长</div>';
        }
        explain('⑤ 会话窗口核心：Per-Key独立 + 活跃时扩展 + 超时关闭 → 自适应用户行为', 'success');
        codeHL([26, 27]);
        if ($('sess-status')) {
            $('sess-status').style.color = 'var(--green)';
            $('sess-status').textContent = '✅ 会话窗口演示完毕 — 每个用户独立的动态窗口';
        }
        State.setRunning('stream', false);
    }, 600 + 5 * 900 + 1800);
};

/* ============================================================
 *  5. S.streamTime — 时间语义与迟到事件
 * ============================================================ */
S.streamTime = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== ⏰ 时间语义与迟到事件 =====', 'info');
    explain('事件时间(Event Time) vs 到达时间(Processing Time)：网络延迟导致乱序', 'info');
    explain('📌 三种迟到策略：丢弃 / 宽限期 / 水位线', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:14px;width:100%;font-family:var(--mono);font-size:11px">
                <div style="margin-bottom:8px">
                    <div style="color:var(--text-dim);margin-bottom:4px">📡 事件时间轴 (Event Time)</div>
                    <div id="st-event-line" style="position:relative;height:36px;background:rgba(0,0,0,0.25);border-radius:4px;overflow:hidden">
                        <div style="position:absolute;bottom:2px;left:4px;font-size:9px;color:var(--text-dim)">t=0</div>
                        <div style="position:absolute;bottom:2px;right:4px;font-size:9px;color:var(--text-dim)">t=60s</div>
                    </div>
                </div>
                <div style="margin-bottom:8px">
                    <div style="color:var(--text-dim);margin-bottom:4px">🖥️ 到达时间轴 (Processing Time)</div>
                    <div id="st-proc-line" style="position:relative;height:36px;background:rgba(0,0,0,0.25);border-radius:4px;overflow:hidden">
                        <div style="position:absolute;bottom:2px;left:4px;font-size:9px;color:var(--text-dim)">t=0</div>
                        <div style="position:absolute;bottom:2px;right:4px;font-size:9px;color:var(--text-dim)">t=60s</div>
                    </div>
                </div>
                <div id="st-watermark" style="margin-bottom:8px;padding:6px;background:rgba(0,100,255,0.1);border:1px solid rgba(0,100,255,0.3);border-radius:4px;display:none">
                    <span style="color:var(--blue)">🌊 水位线位置：</span><span id="st-wm-val" style="color:var(--blue)">—</span>
                </div>
                <div style="display:flex;gap:6px;margin-bottom:8px">
                    <div id="st-s1" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center">
                        <div style="font-size:16px">❌</div>
                        <div style="color:var(--red);font-size:10px">策略1: 丢弃</div>
                        <div id="st-s1-count" style="color:var(--text-dim);font-size:10px">丢弃: 0</div>
                    </div>
                    <div id="st-s2" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center">
                        <div style="font-size:16px">⏳</div>
                        <div style="color:var(--yellow);font-size:10px">策略2: 宽限期</div>
                        <div id="st-s2-count" style="color:var(--text-dim);font-size:10px">恢复: 0</div>
                    </div>
                    <div id="st-s3" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center">
                        <div style="font-size:16px">🌊</div>
                        <div style="color:var(--blue);font-size:10px">策略3: 水位线</div>
                        <div id="st-s3-count" style="color:var(--text-dim);font-size:10px">处理: 0</div>
                    </div>
                </div>
                <div id="st-status" style="padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;color:var(--text-muted)">准备发送事件...</div>
            </div>`;
    }

    var events = [
        {evT:5, procT:6, label:'E1'},
        {evT:10,procT:12,label:'E2'},
        {evT:15,procT:16,label:'E3'},
        {evT:8, procT:22,label:'E4迟到'},
        {evT:25,procT:26,label:'E5'},
        {evT:30,procT:32,label:'E6'},
        {evT:20,procT:38,label:'E7迟到'},
        {evT:40,procT:42,label:'E8'}
    ];
    var dropped = 0, graced = 0, waterlined = 0;

    events.forEach(function(ev, i) {
        State.setTimeout(function() {
            var evPct = (ev.evT / 60 * 100).toFixed(1);
            var procPct = (ev.procT / 60 * 100).toFixed(1);
            var isLate = ev.procT - ev.evT > 10;
            var dotColor = isLate ? 'var(--red)' : 'var(--green)';

            if ($('st-event-line')) {
                var dot = document.createElement('div');
                dot.style.cssText = 'position:absolute;top:8px;width:20px;height:20px;border-radius:50%;background:' + dotColor + ';display:flex;align-items:center;justify-content:center;font-size:7px;color:#000;font-weight:bold;left:' + evPct + '%;transform:translateX(-50%);transition:all 0.3s;z-index:2';
                dot.textContent = ev.label.substring(0, 2);
                $('st-event-line').appendChild(dot);
            }
            if ($('st-proc-line')) {
                var dot2 = document.createElement('div');
                dot2.style.cssText = 'position:absolute;top:8px;width:20px;height:20px;border-radius:50%;background:' + dotColor + ';display:flex;align-items:center;justify-content:center;font-size:7px;color:#000;font-weight:bold;left:' + procPct + '%;transform:translateX(-50%);transition:all 0.3s;z-index:2';
                dot2.textContent = ev.label.substring(0, 2);
                $('st-proc-line').appendChild(dot2);
            }

            if (isLate) {
                dropped++;
                graced++;
                waterlined++;
                if ($('st-s1-count')) $('st-s1-count').textContent = '丢弃: ' + dropped;
                if ($('st-s2-count')) $('st-s2-count').textContent = '恢复: ' + graced;
                if ($('st-s3-count')) $('st-s3-count').textContent = '处理: ' + waterlined;
            }

            if ($('st-status')) $('st-status').textContent = ev.label + ' | 事件时间=' + ev.evT + 's 到达时间=' + ev.procT + 's' + (isLate ? ' 🚨迟到!' : ' ✓准时');

            if (i === 0) { explain('① 事件按到达时间顺序到来，但事件时间戳可能乱序', 'info'); codeHL([3, 6]); }
            if (i === 3) { explain('② 🚨 E4 迟到！事件时间=8s 但在 t=22s 才到达（延迟14s）', 'error'); codeHL([15, 16]); }
        }, 500 + i * 900);
    });

    State.setTimeout(function() {
        if ($('st-watermark')) {
            $('st-watermark').style.display = 'block';
            if ($('st-wm-val')) $('st-wm-val').textContent = 't=20s（允许迟到 ≤ 水位线位置的事件重新处理）';
        }
        explain('③ 水位线推进：标记"到此为止的事件应该都到齐了"的边界', 'info');
        codeHL([21, 26]);
        flyBall($('st-proc-line'), {dir:'l2r',label:'🌊水位线',color:'var(--blue)',dur:'1.5s'});
    }, 500 + 4 * 900 + 400);

    State.setTimeout(function() {
        explain('④ 三种迟到策略对比：', 'warn');
        codeHL([14, 17]);
        explain('   ❌ 丢弃：简单但丢数据 | ⏳ 宽限期：延长窗口等待 | 🌊 水位线：动态跟踪进度', 'info');
        if ($('st-s1')) $('st-s1').style.background = 'rgba(255,50,50,0.15)';
        if ($('st-s2')) $('st-s2').style.background = 'rgba(255,200,0,0.15)';
        if ($('st-s3')) $('st-s3').style.background = 'rgba(0,100,255,0.15)';
        flyBall($('st-event-line'), {dir:'r2l',label:'迟到E7',color:'var(--red)',dur:'1s'});
    }, 500 + 7 * 900 + 300);

    State.setTimeout(function() {
        explain('⑤ 时间语义核心：事件时间保证确定性结果 + 水位线平衡完整性与延迟', 'success');
        codeHL(27);
        if ($('st-status')) {
            $('st-status').style.color = 'var(--green)';
            $('st-status').textContent = '✅ 时间语义演示完毕 — 乱序是分布式系统的常态';
        }
        State.setRunning('stream', false);
    }, 500 + 8 * 900 + 1800);
};

})(window.Simulators || (window.Simulators = {}));
