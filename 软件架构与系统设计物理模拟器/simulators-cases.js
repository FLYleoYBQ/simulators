/**
 * simulators-cases.js
 * bigdata 模块 (3函数) + cases 模块 (4函数)
 */
(function(S) {

/* ============================================================
 *  1. S.bigData3V — 大数据3V特征
 * ============================================================ */
S.bigData3V = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📊 大数据 3V 特征 =====', 'info');
    explain('Volume(量)、Variety(多样性)、Velocity(速率) 三大维度定义大数据', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:14px;width:100%;font-family:var(--mono);font-size:11px">
                <div style="display:flex;gap:8px;margin-bottom:10px">
                    <div id="v3-volume" style="flex:1;padding:10px;background:rgba(0,0,0,0.3);border-radius:6px;border-top:3px solid var(--blue);text-align:center">
                        <div style="font-size:20px">📦</div>
                        <div style="color:var(--blue);font-weight:bold;margin:4px 0">Volume 量</div>
                        <div id="v3-vol-val" style="font-size:18px;font-weight:bold;color:var(--text-dim)">0 MB</div>
                        <div id="v3-vol-bar" style="height:6px;background:rgba(0,0,0,0.3);border-radius:3px;margin-top:6px;overflow:hidden">
                            <div id="v3-vol-fill" style="height:100%;width:0%;background:var(--blue);border-radius:3px;transition:width 0.8s"></div>
                        </div>
                    </div>
                    <div id="v3-variety" style="flex:1;padding:10px;background:rgba(0,0,0,0.3);border-radius:6px;border-top:3px solid var(--green);text-align:center">
                        <div style="font-size:20px">🎨</div>
                        <div style="color:var(--green);font-weight:bold;margin:4px 0">Variety 多样性</div>
                        <div id="v3-var-icons" style="font-size:16px;min-height:30px;display:flex;flex-wrap:wrap;justify-content:center;gap:4px"></div>
                    </div>
                    <div id="v3-velocity" style="flex:1;padding:10px;background:rgba(0,0,0,0.3);border-radius:6px;border-top:3px solid var(--yellow);text-align:center">
                        <div style="font-size:20px">⚡</div>
                        <div style="color:var(--yellow);font-weight:bold;margin:4px 0">Velocity 速率</div>
                        <div id="v3-vel-val" style="font-size:18px;font-weight:bold;color:var(--text-dim)">0 msg/s</div>
                        <div id="v3-vel-pipe" style="position:relative;height:24px;background:rgba(0,0,0,0.3);border-radius:4px;margin-top:6px;overflow:hidden"></div>
                    </div>
                </div>
                <div id="v3-scenario" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:4px;margin-bottom:8px">
                    <div style="color:var(--text-dim);font-size:10px">📍 应用场景</div>
                    <div id="v3-scene-text" style="color:var(--text-muted);margin-top:4px">准备展示...</div>
                </div>
                <div id="v3-status" style="padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;color:var(--text-muted)">准备中...</div>
            </div>`;
    }

    var volSteps = [{val:'100 MB',pct:5},{val:'10 GB',pct:25},{val:'2 TB',pct:60},{val:'500 PB',pct:100}];
    var varTypes = [
        {icon:'📄',name:'文本'},{icon:'🖼️',name:'图片'},{icon:'🎥',name:'视频'},
        {icon:'📋',name:'日志'},{icon:'🌡️',name:'传感器'},{icon:'📱',name:'社交'}
    ];
    var velSteps = [{val:'100 msg/s'},{val:'10K msg/s'},{val:'1M msg/s'},{val:'100M msg/s'}];

    explain('① Volume：数据量从MB级到PB级的指数增长', 'info');
    codeHL([8, 9]); // ① Volume 量 —— 数据「数量」

    volSteps.forEach(function(step, i) {
        State.setTimeout(function() {
            if ($('v3-vol-val')) $('v3-vol-val').textContent = step.val;
            if ($('v3-vol-fill')) $('v3-vol-fill').style.width = step.pct + '%';
            if ($('v3-status')) $('v3-status').textContent = '📦 Volume: ' + step.val;
            if (i === 3) {
                if ($('v3-vol-val')) $('v3-vol-val').style.color = 'var(--blue)';
            }
        }, 500 + i * 600);
    });

    State.setTimeout(function() {
        explain('② Variety：多种数据类型汇聚 — 结构化/半结构化/非结构化', 'info');
        codeHL([17, 18]); // ② Variety 多样性 —— 多源、可能无结构
    }, 500 + 4 * 600);

    varTypes.forEach(function(vt, i) {
        State.setTimeout(function() {
            if ($('v3-var-icons')) {
                var span = document.createElement('span');
                span.style.cssText = 'display:inline-flex;flex-direction:column;align-items:center;font-size:10px;padding:2px 4px;background:rgba(0,200,100,0.15);border-radius:3px;transition:all 0.3s';
                span.innerHTML = '<span style="font-size:16px">' + vt.icon + '</span><span style="font-size:8px">' + vt.name + '</span>';
                $('v3-var-icons').appendChild(span);
            }
            if ($('v3-status')) $('v3-status').textContent = '🎨 Variety: +' + vt.name + '数据';
        }, 500 + 4 * 600 + 200 + i * 400);
    });

    State.setTimeout(function() {
        explain('③ Velocity：数据流入速率从百级到亿级', 'info');
        codeHL([24, 25]); // ③ Velocity 速率 —— 持续高速流入
    }, 500 + 4 * 600 + 200 + 6 * 400);

    velSteps.forEach(function(vs, i) {
        State.setTimeout(function() {
            if ($('v3-vel-val')) {
                $('v3-vel-val').textContent = vs.val;
                $('v3-vel-val').style.color = i >= 2 ? 'var(--yellow)' : 'var(--text-dim)';
            }
            flyBall($('v3-vel-pipe'), {dir:'l2r',label:'数据',color:'var(--yellow)',dur: (0.8 - i * 0.15) + 's'});
            if ($('v3-status')) $('v3-status').textContent = '⚡ Velocity: ' + vs.val;
        }, 500 + 4 * 600 + 200 + 6 * 400 + 300 + i * 600);
    });

    State.setTimeout(function() {
        if ($('v3-scene-text')) {
            $('v3-scene-text').innerHTML = '🏭 IoT工厂: 10万传感器 × 1000次/秒 = <b style="color:var(--yellow)">1亿msg/s</b>，涵盖温度/振动/图像等<b style="color:var(--green)">多种类型</b>，日产<b style="color:var(--blue)">PB级</b>数据';
        }
        explain('④ 实际场景：IoT工厂同时面临3V挑战 — 海量传感器+多种数据+高频采集', 'info');
        codeHL([26, 28]); // velocity 场景：规模大/频率高 + IoT 传感器高频上报
    }, 500 + 4 * 600 + 200 + 6 * 400 + 300 + 4 * 600 + 200);

    State.setTimeout(function() {
        explain('⑤ 3V是判断是否需要大数据技术的核心标准：任一维度超出传统数据库能力即需大数据方案', 'success');
        codeHL([30, 31]); // 价值 + 三种收益形式：可视化/查询/预测
        if ($('v3-status')) {
            $('v3-status').style.color = 'var(--green)';
            $('v3-status').textContent = '✅ 3V特征演示完毕';
        }
        State.setRunning('bigdata', false);
    }, 500 + 4 * 600 + 200 + 6 * 400 + 300 + 4 * 600 + 1500);
};

/* ============================================================
 *  2. S.batchVsRealtime — 批处理 vs 实时处理
 * ============================================================ */
S.batchVsRealtime = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== ⚖️ 批处理 vs 实时处理 =====', 'info');
    explain('两种数据处理范式的延迟、吞吐、分析深度对比', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:14px;width:100%;font-family:var(--mono);font-size:11px">
                <div style="margin-bottom:10px">
                    <div style="color:var(--blue);font-weight:bold;margin-bottom:4px">🗂️ 批处理管道 (Batch)</div>
                    <div style="display:flex;align-items:center;gap:6px">
                        <div id="br-batch-buf" style="min-width:50px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;border:1px solid var(--blue)">
                            <div style="font-size:14px">📥</div>
                            <div style="font-size:9px;color:var(--blue)">累积</div>
                            <div id="br-batch-count" style="font-size:12px;color:var(--text-dim)">0</div>
                        </div>
                        <div id="br-batch-pipe" style="flex:1;position:relative;height:30px;background:rgba(0,0,0,0.25);border-radius:4px;overflow:hidden"></div>
                        <div id="br-batch-proc" style="min-width:50px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;border:1px solid var(--blue)">
                            <div style="font-size:14px">⚙️</div>
                            <div style="font-size:9px;color:var(--blue)">批量处理</div>
                        </div>
                        <div id="br-batch-out" style="min-width:50px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;border:1px solid var(--green)">
                            <div style="font-size:14px">📊</div>
                            <div style="font-size:9px;color:var(--green)">深度分析</div>
                            <div id="br-batch-result" style="font-size:9px;color:var(--text-dim)">等待</div>
                        </div>
                    </div>
                    <div id="br-batch-latency" style="margin-top:4px;font-size:10px;color:var(--text-dim)">延迟: — | 吞吐: —</div>
                </div>
                <div style="border-top:1px solid rgba(255,255,255,0.1);margin:8px 0"></div>
                <div style="margin-bottom:10px">
                    <div style="color:var(--yellow);font-weight:bold;margin-bottom:4px">⚡ 实时处理管道 (Real-time)</div>
                    <div style="display:flex;align-items:center;gap:6px">
                        <div id="br-rt-in" style="min-width:50px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;border:1px solid var(--yellow)">
                            <div style="font-size:14px">📡</div>
                            <div style="font-size:9px;color:var(--yellow)">流入</div>
                        </div>
                        <div id="br-rt-pipe" style="flex:1;position:relative;height:30px;background:rgba(0,0,0,0.25);border-radius:4px;overflow:hidden"></div>
                        <div id="br-rt-proc" style="min-width:50px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;border:1px solid var(--yellow)">
                            <div style="font-size:14px">🔄</div>
                            <div style="font-size:9px;color:var(--yellow)">即时处理</div>
                        </div>
                        <div id="br-rt-out" style="min-width:50px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;border:1px solid var(--green)">
                            <div style="font-size:14px">📈</div>
                            <div style="font-size:9px;color:var(--green)">即时更新</div>
                            <div id="br-rt-result" style="font-size:9px;color:var(--text-dim)">等待</div>
                        </div>
                    </div>
                    <div id="br-rt-latency" style="margin-top:4px;font-size:10px;color:var(--text-dim)">延迟: — | 吞吐: —</div>
                </div>
                <div id="br-compare" style="display:none;padding:8px;background:rgba(0,0,0,0.3);border-radius:4px;margin-bottom:8px"></div>
                <div id="br-status" style="padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;color:var(--text-muted)">准备中...</div>
            </div>`;
    }

    State.setTimeout(function() {
        explain('① 数据源开始产生事件，两条管道同时接收', 'info');
        codeHL([4, 5]); // 问题：原始数据实时涌入 + 两种策略
        if ($('br-status')) $('br-status').textContent = '📡 数据流开始...';
    }, 400);

    [1,2,3,4,5].forEach(function(n, i) {
        State.setTimeout(function() {
            if ($('br-batch-count')) $('br-batch-count').textContent = n;
            flyBall($('br-rt-pipe'), {dir:'l2r',label:'D' + n,color:'var(--yellow)',dur:'0.6s'});
            if ($('br-rt-result')) $('br-rt-result').textContent = '已处理:' + n;
            if ($('br-status')) $('br-status').textContent = '数据 #' + n + ' → 实时管道立即处理 | 批处理管道累积中';
        }, 800 + i * 700);
    });

    State.setTimeout(function() {
        explain('② 实时管道：每条数据到达即处理，延迟 < 100ms', 'info');
        codeHL([15, 17]); // ② 实时处理 —— 来一条算一条 + pipeline
        if ($('br-rt-latency')) {
            $('br-rt-latency').innerHTML = '延迟: <span style="color:var(--green)">~50ms</span> | 吞吐: <span style="color:var(--yellow)">中</span>';
        }
    }, 800 + 3 * 700);

    State.setTimeout(function() {
        explain('③ 批处理管道：数据累积到阈值(5条)后触发批量处理', 'info');
        codeHL([7, 10]); // ① 批处理 —— 攒一批再算 + 按固定计划/记录数成批
        if ($('br-batch-count')) $('br-batch-count').textContent = '5→触发';
        if ($('br-batch-buf')) $('br-batch-buf').style.background = 'rgba(0,100,255,0.2)';
        flyBall($('br-batch-pipe'), {dir:'l2r',label:'批量5条',color:'var(--blue)',dur:'1.5s'});
        if ($('br-status')) $('br-status').textContent = '🗂️ 批处理触发：5条数据一次性处理';
    }, 800 + 5 * 700 + 400);

    State.setTimeout(function() {
        if ($('br-batch-result')) $('br-batch-result').textContent = '✅深度分析';
        if ($('br-batch-latency')) {
            $('br-batch-latency').innerHTML = '延迟: <span style="color:var(--red)">~分钟级</span> | 吞吐: <span style="color:var(--green)">极高</span>';
        }
        explain('④ 批处理完成：延迟高(分钟级)但支持复杂JOIN/ML分析', 'info');
        codeHL([12, 13]); // 批处理 output 视图 + use_case 深度分析
    }, 800 + 5 * 700 + 2200);

    State.setTimeout(function() {
        if ($('br-compare')) {
            $('br-compare').style.display = 'block';
            $('br-compare').innerHTML = '<table style="width:100%;font-size:10px;color:var(--text-dim);border-collapse:collapse">' +
                '<tr><th style="text-align:left;padding:3px;border-bottom:1px solid rgba(255,255,255,0.1)">维度</th><th style="padding:3px;color:var(--blue);border-bottom:1px solid rgba(255,255,255,0.1)">批处理</th><th style="padding:3px;color:var(--yellow);border-bottom:1px solid rgba(255,255,255,0.1)">实时处理</th></tr>' +
                '<tr><td style="padding:3px">延迟</td><td style="padding:3px;text-align:center">分钟~小时</td><td style="padding:3px;text-align:center">毫秒~秒</td></tr>' +
                '<tr><td style="padding:3px">吞吐</td><td style="padding:3px;text-align:center">极高</td><td style="padding:3px;text-align:center">中等</td></tr>' +
                '<tr><td style="padding:3px">分析深度</td><td style="padding:3px;text-align:center">复杂(ML/JOIN)</td><td style="padding:3px;text-align:center">简单(聚合)</td></tr>' +
                '<tr><td style="padding:3px">代表</td><td style="padding:3px;text-align:center">MapReduce/Spark</td><td style="padding:3px;text-align:center">Flink/Kafka</td></tr>' +
                '</table>';
        }
        explain('⑤ 权衡：批处理适合深度分析，实时处理适合即时响应 — 两者互补', 'success');
        codeHL([21, 29]); // ③ 权衡对比决策表 + 结论
        if ($('br-status')) {
            $('br-status').style.color = 'var(--green)';
            $('br-status').textContent = '✅ 批处理 vs 实时处理对比完毕';
        }
        State.setRunning('bigdata', false);
    }, 800 + 5 * 700 + 3500);
};

/* ============================================================
 *  3. S.lambdaArchitecture — Lambda架构
 * ============================================================ */
S.lambdaArchitecture = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🏗️ Lambda 架构 =====', 'info');
    explain('批处理层(准确) + 速度层(低延迟) + 服务层(合并查询) 三层混合', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:14px;width:100%;font-family:var(--mono);font-size:11px">
                <div style="text-align:center;margin-bottom:8px">
                    <div id="la-source" style="display:inline-block;padding:6px 16px;background:rgba(0,200,100,0.2);border:1px solid var(--green);border-radius:4px">
                        <span style="font-size:14px">📡</span> <span style="color:var(--green)">数据源</span>
                    </div>
                </div>
                <div style="display:flex;gap:10px;margin-bottom:8px">
                    <div style="flex:1">
                        <div id="la-batch" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;border-left:3px solid var(--blue)">
                            <div style="color:var(--blue);font-weight:bold">🗂️ 批处理层 (Batch Layer)</div>
                            <div id="la-batch-pipe" style="position:relative;height:24px;background:rgba(0,0,0,0.3);border-radius:4px;margin:6px 0;overflow:hidden"></div>
                            <div id="la-batch-status" style="font-size:10px;color:var(--text-dim)">存储全量数据 → 定期计算精确视图</div>
                            <div id="la-batch-view" style="margin-top:4px;padding:4px;background:rgba(0,100,255,0.1);border-radius:3px;font-size:10px;color:var(--blue);display:none">📊 批视图: 完整精确</div>
                        </div>
                    </div>
                    <div style="flex:1">
                        <div id="la-speed" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;border-left:3px solid var(--yellow)">
                            <div style="color:var(--yellow);font-weight:bold">⚡ 速度层 (Speed Layer)</div>
                            <div id="la-speed-pipe" style="position:relative;height:24px;background:rgba(0,0,0,0.3);border-radius:4px;margin:6px 0;overflow:hidden"></div>
                            <div id="la-speed-status" style="font-size:10px;color:var(--text-dim)">仅处理最新数据 → 实时近似视图</div>
                            <div id="la-speed-view" style="margin-top:4px;padding:4px;background:rgba(255,200,0,0.1);border-radius:3px;font-size:10px;color:var(--yellow);display:none">📈 实时视图: 快速近似</div>
                        </div>
                    </div>
                </div>
                <div id="la-serving" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;border-left:3px solid var(--purple);margin-bottom:8px">
                    <div style="color:var(--purple);font-weight:bold">🔍 服务层 (Serving Layer)</div>
                    <div id="la-serve-pipe" style="position:relative;height:24px;background:rgba(0,0,0,0.3);border-radius:4px;margin:6px 0;overflow:hidden"></div>
                    <div id="la-serve-status" style="font-size:10px;color:var(--text-dim)">合并批视图 + 实时视图 → 响应查询</div>
                    <div id="la-serve-result" style="margin-top:4px;padding:4px;background:rgba(128,0,255,0.1);border-radius:3px;font-size:10px;color:var(--purple);display:none"></div>
                </div>
                <div id="la-status" style="padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;color:var(--text-muted)">准备中...</div>
            </div>`;
    }

    State.setTimeout(function() {
        explain('① 数据同时流入批处理层和速度层（双写）', 'info');
        codeHL([8, 11]); // 双写：同时分发到 batch_layer 与 speed_layer
        flyBall($('la-batch-pipe'), {dir:'l2r',label:'全量数据',color:'var(--blue)',dur:'1.2s'});
        flyBall($('la-speed-pipe'), {dir:'l2r',label:'最新数据',color:'var(--yellow)',dur:'0.6s'});
        if ($('la-status')) $('la-status').textContent = '📡 数据分流：批处理层 + 速度层同时接收';
    }, 500);

    State.setTimeout(function() {
        explain('② 速度层：立即处理最新数据，产生实时近似视图', 'info');
        codeHL([19, 23]); // ② 速度层 Speed Layer —— pipeline/scope/role
        if ($('la-speed-view')) $('la-speed-view').style.display = 'block';
        if ($('la-speed')) $('la-speed').style.background = 'rgba(255,200,0,0.1)';
        flyBall($('la-speed-pipe'), {dir:'l2r',label:'⚡实时',color:'var(--yellow)',dur:'0.5s'});
        if ($('la-status')) $('la-status').textContent = '⚡ 速度层产出实时视图（低延迟，近似结果）';
    }, 2000);

    State.setTimeout(function() {
        explain('③ 批处理层：定期扫描全量数据，产生完整精确视图（耗时长）', 'info');
        codeHL([13, 17]); // ① 批处理层 Batch Layer —— master_set/job/output
        if ($('la-batch-view')) $('la-batch-view').style.display = 'block';
        if ($('la-batch')) $('la-batch').style.background = 'rgba(0,100,255,0.1)';
        flyBall($('la-batch-pipe'), {dir:'l2r',label:'🗂️精确',color:'var(--blue)',dur:'1.5s'});
        if ($('la-status')) $('la-status').textContent = '🗂️ 批处理层完成精确视图（高延迟，完整结果）';
    }, 3800);

    State.setTimeout(function() {
        explain('④ 服务层：合并两层结果 — 用批视图覆盖历史 + 用实时视图补充最新', 'info');
        codeHL([25, 27]); // ③ 服务层 Serving Layer —— merge(batch, realtime)
        flyBall($('la-serve-pipe'), {dir:'l2r',label:'合并查询',color:'var(--purple)',dur:'1s'});
        if ($('la-serve-result')) {
            $('la-serve-result').style.display = 'block';
            $('la-serve-result').textContent = '✅ 查询结果 = 批视图(历史精确) ∪ 实时视图(最新近似)';
        }
        if ($('la-serving')) $('la-serving').style.background = 'rgba(128,0,255,0.1)';
        if ($('la-status')) $('la-status').textContent = '🔍 服务层合并 → 用户获得近实时+高精度的查询结果';
    }, 5600);

    State.setTimeout(function() {
        explain('⑤ Lambda核心价值：批处理保证精确性 + 速度层保证实时性 → 两全其美', 'success');
        explain('📌 典型场景：AdTech(实时竞价+离线报表)、共享出行(实时调度+历史分析)', 'info');
        codeHL([29, 32]); // 实践场景(AdTech)：三类查询分别走速度层/合并/批处理层
        if ($('la-status')) {
            $('la-status').style.color = 'var(--green)';
            $('la-status').textContent = '✅ Lambda架构演示完毕 — 精确性与实时性兼得';
        }
        State.setRunning('bigdata', false);
    }, 7500);
};

/* ============================================================
 *  4. S.forumDesign — 论坛需求与API
 * ============================================================ */
S.forumDesign = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📋 论坛系统设计 — 需求与API =====', 'info');
    explain('系统设计四步法：需求收集 → API定义 → 功能架构 → 非功能优化', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:14px;width:100%;font-family:var(--mono);font-size:11px">
                <div style="display:flex;gap:6px;margin-bottom:12px">
                    <div id="fd-step1" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;opacity:0.3;border-bottom:2px solid var(--blue)">
                        <div style="font-size:14px">📝</div>
                        <div style="color:var(--blue);font-size:10px">1.需求</div>
                    </div>
                    <div id="fd-step2" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;opacity:0.3;border-bottom:2px solid var(--green)">
                        <div style="font-size:14px">🔌</div>
                        <div style="color:var(--green);font-size:10px">2.API</div>
                    </div>
                    <div id="fd-step3" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;opacity:0.3;border-bottom:2px solid var(--yellow)">
                        <div style="font-size:14px">🏗️</div>
                        <div style="color:var(--yellow);font-size:10px">3.架构</div>
                    </div>
                    <div id="fd-step4" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;opacity:0.3;border-bottom:2px solid var(--purple)">
                        <div style="font-size:14px">🚀</div>
                        <div style="color:var(--purple);font-size:10px">4.优化</div>
                    </div>
                </div>
                <div id="fd-content" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:4px;min-height:80px;margin-bottom:8px">
                    <div style="color:var(--text-muted);text-align:center">准备展示四步法...</div>
                </div>
                <div id="fd-api-box" style="display:none;padding:8px;background:rgba(0,0,0,0.3);border-radius:4px;margin-bottom:8px"></div>
                <div id="fd-pipe" style="position:relative;height:24px;background:rgba(0,0,0,0.25);border-radius:4px;overflow:hidden;margin-bottom:8px"></div>
                <div id="fd-status" style="padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;color:var(--text-muted)">准备中...</div>
            </div>`;
    }

    State.setTimeout(function() {
        if ($('fd-step1')) $('fd-step1').style.opacity = '1';
        if ($('fd-content')) {
            $('fd-content').innerHTML = '<div style="color:var(--blue);font-weight:bold;margin-bottom:4px">📝 第一步：需求收集</div>' +
                '<div style="font-size:10px;color:var(--text-dim)">' +
                '👤 参与者：用户(发帖/评论/投票) | 管理员(审核/置顶)<br>' +
                '📋 功能需求：发布帖子、回复评论、上/下投票、帖子排名<br>' +
                '⚡ 质量属性：低延迟读取、投票最终一致性、高可用</div>';
        }
        explain('① 第一步：识别参与者和核心功能需求', 'info');
        codeHL([7, 14]); // ① 功能需求 Functional —— 发帖/评论/投票/信息流
        flyBall($('fd-pipe'), {dir:'l2r',label:'需求',color:'var(--blue)',dur:'0.8s'});
    }, 500);

    State.setTimeout(function() {
        if ($('fd-step2')) $('fd-step2').style.opacity = '1';
        if ($('fd-content')) {
            $('fd-content').innerHTML = '<div style="color:var(--green);font-weight:bold;margin-bottom:4px">🔌 第二步：API设计</div>' +
                '<div style="font-size:10px;color:var(--text-dim)">REST API 端点定义</div>';
        }
        if ($('fd-api-box')) {
            $('fd-api-box').style.display = 'block';
            $('fd-api-box').innerHTML = '<table style="width:100%;font-size:10px;color:var(--text-dim);border-collapse:collapse">' +
                '<tr><th style="text-align:left;padding:3px;color:var(--green);border-bottom:1px solid rgba(255,255,255,0.1)">方法</th><th style="text-align:left;padding:3px;color:var(--green);border-bottom:1px solid rgba(255,255,255,0.1)">端点</th><th style="text-align:left;padding:3px;color:var(--green);border-bottom:1px solid rgba(255,255,255,0.1)">描述</th></tr>' +
                '<tr id="fd-api-1" style="opacity:0;transition:opacity 0.5s"><td style="padding:3px"><span style="color:var(--green)">POST</span></td><td style="padding:3px">/posts</td><td style="padding:3px">创建帖子</td></tr>' +
                '<tr id="fd-api-2" style="opacity:0;transition:opacity 0.5s"><td style="padding:3px"><span style="color:var(--blue)">GET</span></td><td style="padding:3px">/posts?sort=hot</td><td style="padding:3px">获取帖子列表(分页)</td></tr>' +
                '<tr id="fd-api-3" style="opacity:0;transition:opacity 0.5s"><td style="padding:3px"><span style="color:var(--green)">POST</span></td><td style="padding:3px">/posts/{id}/comments</td><td style="padding:3px">发表评论</td></tr>' +
                '<tr id="fd-api-4" style="opacity:0;transition:opacity 0.5s"><td style="padding:3px"><span style="color:var(--yellow)">PUT</span></td><td style="padding:3px">/posts/{id}/votes</td><td style="padding:3px">投票(幂等)</td></tr>' +
                '</table>';
        }
        explain('② 第二步：定义REST API端点 — 资源化URL + HTTP方法', 'info');
        codeHL([24, 33]); // ③ REST API 端点定义
    }, 2000);

    ['fd-api-1','fd-api-2','fd-api-3','fd-api-4'].forEach(function(id, i) {
        State.setTimeout(function() {
            if ($(id)) $(id).style.opacity = '1';
        }, 2500 + i * 400);
    });

    State.setTimeout(function() {
        if ($('fd-step3')) $('fd-step3').style.opacity = '1';
        if ($('fd-content')) {
            $('fd-content').innerHTML = '<div style="color:var(--yellow);font-weight:bold;margin-bottom:4px">🏗️ 第三步：功能架构</div>' +
                '<div style="font-size:10px;color:var(--text-dim)">' +
                '微服务拆分：User Service | Post Service | Voting Service | Ranking Service<br>' +
                '每个服务独立数据库，通过API Gateway统一接入</div>';
        }
        explain('③ 第三步：微服务架构拆分 — 每个领域一个服务', 'info');
        codeHL(5); // 系统设计四步法：需求 → API → 功能架构 → 优化
        flyBall($('fd-pipe'), {dir:'l2r',label:'架构',color:'var(--yellow)',dur:'0.8s'});
    }, 4200);

    State.setTimeout(function() {
        if ($('fd-step4')) $('fd-step4').style.opacity = '1';
        if ($('fd-content')) {
            $('fd-content').innerHTML = '<div style="color:var(--purple);font-weight:bold;margin-bottom:4px">🚀 第四步：非功能优化</div>' +
                '<div style="font-size:10px;color:var(--text-dim)">' +
                '🌐 CDN: 静态资源缓存 | 💾 Cache: 热帖缓存 | 🔄 CQRS: 读写分离排名<br>' +
                '📊 分片: 按帖子ID分片 | 📡 异步: 投票事件异步处理排名更新</div>';
        }
        explain('④ 第四步：CDN/缓存/CQRS/分片多维优化', 'info');
        codeHL([16, 22]); // ② 非功能需求：可扩展/性能/可用/一致性权衡/持久性
        flyBall($('fd-pipe'), {dir:'l2r',label:'优化',color:'var(--purple)',dur:'0.8s'});
    }, 5800);

    State.setTimeout(function() {
        explain('⑤ 系统设计四步法：需求驱动 → API先行 → 架构落地 → 持续优化', 'success');
        codeHL([24, 34]); // REST API + 关键观察：API 分页限制返回量
        if ($('fd-status')) {
            $('fd-status').style.color = 'var(--green)';
            $('fd-status').textContent = '✅ 论坛系统设计演示完毕';
        }
        State.setRunning('cases', false);
    }, 7200);
};

/* ============================================================
 *  5. S.forumArchitecture — 论坛架构设计
 * ============================================================ */
S.forumArchitecture = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🏛️ 论坛架构设计 — 微服务全景 =====', 'info');
    explain('API Gateway → 四大微服务 + CQRS排名 + CDN/缓存/分片优化', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:14px;width:100%;font-family:var(--mono);font-size:11px">
                <div style="text-align:center;margin-bottom:6px">
                    <span style="display:inline-block;padding:4px 10px;background:rgba(0,200,100,0.15);border:1px solid var(--green);border-radius:4px;font-size:10px;color:var(--green)">🌐 CDN + 缓存层</span>
                </div>
                <div style="text-align:center;margin-bottom:8px">
                    <div id="fa-gateway" style="display:inline-block;padding:6px 20px;background:rgba(0,0,0,0.3);border:2px solid var(--blue);border-radius:6px;opacity:0.3;transition:all 0.5s">
                        <span style="font-size:14px">🚪</span> <span style="color:var(--blue);font-weight:bold">API Gateway</span>
                    </div>
                </div>
                <div id="fa-pipe-main" style="position:relative;height:24px;background:rgba(0,0,0,0.25);border-radius:4px;overflow:hidden;margin-bottom:8px"></div>
                <div style="display:flex;gap:4px;margin-bottom:8px;flex-wrap:wrap">
                    <div id="fa-user-svc" style="flex:1;min-width:80px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;border-top:2px solid var(--blue);opacity:0.3;transition:all 0.5s">
                        <div style="font-size:14px">👤</div>
                        <div style="color:var(--blue);font-size:9px;font-weight:bold">User Svc</div>
                        <div style="font-size:8px;color:var(--text-dim)">PostgreSQL</div>
                    </div>
                    <div id="fa-post-svc" style="flex:1;min-width:80px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;border-top:2px solid var(--green);opacity:0.3;transition:all 0.5s">
                        <div style="font-size:14px">📝</div>
                        <div style="color:var(--green);font-size:9px;font-weight:bold">Post Svc</div>
                        <div style="font-size:8px;color:var(--text-dim)">MongoDB</div>
                    </div>
                    <div id="fa-vote-svc" style="flex:1;min-width:80px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;border-top:2px solid var(--yellow);opacity:0.3;transition:all 0.5s">
                        <div style="font-size:14px">👍</div>
                        <div style="color:var(--yellow);font-size:9px;font-weight:bold">Vote Svc</div>
                        <div style="font-size:8px;color:var(--text-dim)">Redis</div>
                    </div>
                    <div id="fa-rank-svc" style="flex:1;min-width:80px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;border-top:2px solid var(--purple);opacity:0.3;transition:all 0.5s">
                        <div style="font-size:14px">📊</div>
                        <div style="color:var(--purple);font-size:9px;font-weight:bold">Rank Svc</div>
                        <div style="font-size:8px;color:var(--text-dim)">CQRS读模型</div>
                    </div>
                </div>
                <div id="fa-event-bus" style="padding:6px;background:rgba(255,200,0,0.1);border:1px solid rgba(255,200,0,0.3);border-radius:4px;margin-bottom:8px;text-align:center;opacity:0.3;transition:all 0.5s">
                    <span style="color:var(--yellow);font-size:10px">📨 事件总线 (Message Broker) — 投票事件 → 排名更新</span>
                </div>
                <div id="fa-flow" style="display:none;padding:8px;background:rgba(0,0,0,0.3);border-radius:4px;margin-bottom:8px"></div>
                <div id="fa-status" style="padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;color:var(--text-muted)">准备中...</div>
            </div>`;
    }

    State.setTimeout(function() {
        if ($('fa-gateway')) $('fa-gateway').style.opacity = '1';
        explain('① API Gateway 统一入口：路由/认证/限流', 'info');
        codeHL([19, 22]); // ③ 可扩展性：负载均衡 + API 网关解耦
        if ($('fa-status')) $('fa-status').textContent = '🚪 API Gateway 上线';
    }, 500);

    State.setTimeout(function() {
        ['fa-user-svc','fa-post-svc','fa-vote-svc','fa-rank-svc'].forEach(function(id) {
            if ($(id)) $(id).style.opacity = '1';
        });
        explain('② 四大微服务上线：User/Post/Vote/Rank 各自独立数据库', 'info');
        codeHL([5, 10]); // ① 微服务拆分：User/Post+Comment/Vote/Ranking
        flyBall($('fa-pipe-main'), {dir:'l2r',label:'路由',color:'var(--blue)',dur:'0.8s'});
        if ($('fa-status')) $('fa-status').textContent = '🏗️ 微服务集群就绪';
    }, 1800);

    State.setTimeout(function() {
        if ($('fa-event-bus')) $('fa-event-bus').style.opacity = '1';
        explain('③ 事件总线连接：投票事件异步推送到Ranking Service', 'info');
        codeHL(30); // 投票经消息代理异步汇总到帖子总顶/总踩字段(削峰)
        flyBall($('fa-pipe-main'), {dir:'l2r',label:'👍投票',color:'var(--yellow)',dur:'0.6s'});
        if ($('fa-status')) $('fa-status').textContent = '📨 投票事件 → 事件总线 → Ranking Service 异步更新';
    }, 3500);

    State.setTimeout(function() {
        if ($('fa-rank-svc')) $('fa-rank-svc').style.background = 'rgba(128,0,255,0.15)';
        explain('④ CQRS排名：写入投票 → 异步计算排名 → 读模型独立服务查询', 'info');
        codeHL([12, 17]); // ② 排名服务用批处理算热门(24h)，物化视图读模型
        flyBall($('fa-pipe-main'), {dir:'r2l',label:'排名结果',color:'var(--purple)',dur:'0.8s'});
    }, 5200);

    State.setTimeout(function() {
        if ($('fa-flow')) {
            $('fa-flow').style.display = 'block';
            $('fa-flow').innerHTML = '<div style="color:var(--green);font-weight:bold;font-size:10px;margin-bottom:4px">🔄 完整请求流</div>' +
                '<div style="font-size:9px;color:var(--text-dim)">' +
                '1️⃣ 用户发帖 → Gateway → Post Svc → MongoDB<br>' +
                '2️⃣ 用户投票 → Gateway → Vote Svc → Redis → Event Bus<br>' +
                '3️⃣ Event Bus → Rank Svc → 更新CQRS读模型<br>' +
                '4️⃣ 浏览排名 → Gateway → CDN缓存 / Rank Svc读模型</div>';
        }
        explain('⑤ 优化层：CDN缓存静态页 + Redis缓存热帖 + 按帖子ID分片MongoDB', 'success');
        codeHL([25, 36]); // ④ 性能(CDN/缓存/索引) + ⑤ 高可用&持久性
        if ($('fa-status')) {
            $('fa-status').style.color = 'var(--green)';
            $('fa-status').textContent = '✅ 论坛微服务架构演示完毕';
        }
        State.setRunning('cases', false);
    }, 6800);
};

/* ============================================================
 *  6. S.ecommerceDesign — 电商需求与时序图
 * ============================================================ */
S.ecommerceDesign = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🛒 电商系统设计 — 需求与时序 =====', 'info');
    explain('商家侧(商品管理) vs 买家侧(浏览/购买) — 双角色差异化需求', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:14px;width:100%;font-family:var(--mono);font-size:11px">
                <div style="display:flex;gap:8px;margin-bottom:10px">
                    <div id="ec-seller" style="flex:1;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;border-left:3px solid var(--blue)">
                        <div style="color:var(--blue);font-weight:bold">🏪 商家侧</div>
                        <div id="ec-seller-ops" style="font-size:10px;color:var(--text-dim);margin-top:4px"></div>
                    </div>
                    <div id="ec-buyer" style="flex:1;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;border-left:3px solid var(--green)">
                        <div style="color:var(--green);font-weight:bold">🛍️ 买家侧</div>
                        <div id="ec-buyer-ops" style="font-size:10px;color:var(--text-dim);margin-top:4px"></div>
                    </div>
                </div>
                <div id="ec-seq" style="display:none;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;margin-bottom:8px">
                    <div style="color:var(--yellow);font-weight:bold;margin-bottom:6px">📊 买家购买时序图</div>
                    <div id="ec-seq-steps" style="font-size:10px"></div>
                </div>
                <div id="ec-pipe" style="position:relative;height:24px;background:rgba(0,0,0,0.25);border-radius:4px;overflow:hidden;margin-bottom:8px"></div>
                <div id="ec-cap-table" style="display:none;padding:8px;background:rgba(0,0,0,0.3);border-radius:4px;margin-bottom:8px"></div>
                <div id="ec-status" style="padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;color:var(--text-muted)">准备中...</div>
            </div>`;
    }

    var sellerOps = ['📦 上架商品','✏️ 编辑价格','📊 查看销量','🏷️ 设置促销'];
    var buyerOps = ['🔍 搜索商品','🛒 加入购物车','💳 提交订单','📱 查看物流'];

    State.setTimeout(function() {
        explain('① 商家侧操作：低频写入，需要强一致性(CP)', 'info');
        codeHL([7, 11]); // ① 商家侧 Merchant —— 低频写,要求强一致(CP)
        sellerOps.forEach(function(op, i) {
            State.setTimeout(function() {
                if ($('ec-seller-ops')) {
                    $('ec-seller-ops').innerHTML += (i > 0 ? '<br>' : '') + op;
                }
            }, i * 300);
        });
        if ($('ec-status')) $('ec-status').textContent = '🏪 展示商家侧操作...';
    }, 500);

    State.setTimeout(function() {
        explain('② 买家侧操作：高频读取，需要高可用性(AP)', 'info');
        codeHL([13, 18]); // ② 买家侧 Buyer —— 高频读,要求高可用(AP)
        buyerOps.forEach(function(op, i) {
            State.setTimeout(function() {
                if ($('ec-buyer-ops')) {
                    $('ec-buyer-ops').innerHTML += (i > 0 ? '<br>' : '') + op;
                }
            }, i * 300);
        });
        flyBall($('ec-pipe'), {dir:'l2r',label:'浏览',color:'var(--green)',dur:'0.6s'});
    }, 2200);

    var seqSteps = [
        {icon:'🔍',text:'买家 → 搜索服务: 搜索商品',color:'var(--green)'},
        {icon:'🛒',text:'买家 → 购物车服务: 加入购物车',color:'var(--blue)'},
        {icon:'💳',text:'买家 → 订单服务: 提交订单',color:'var(--yellow)'},
        {icon:'💰',text:'订单服务 → 支付网关: 发起支付',color:'var(--purple)'},
        {icon:'📧',text:'支付网关 → 通知服务: 支付成功通知',color:'var(--green)'}
    ];

    State.setTimeout(function() {
        if ($('ec-seq')) $('ec-seq').style.display = 'block';
        explain('③ 买家购买时序：搜索 → 加购 → 结账 → 支付 → 通知', 'info');
        codeHL([20, 27]); // ③ 买家购买时序图(Sequence Diagram)
    }, 3800);

    seqSteps.forEach(function(step, i) {
        State.setTimeout(function() {
            if ($('ec-seq-steps')) {
                var div = document.createElement('div');
                div.style.cssText = 'padding:3px 6px;margin:3px 0;background:rgba(255,255,255,0.05);border-radius:3px;border-left:2px solid ' + step.color + ';transition:all 0.3s';
                div.textContent = step.icon + ' ' + step.text;
                $('ec-seq-steps').appendChild(div);
            }
            if (i === 2) flyBall($('ec-pipe'), {dir:'l2r',label:'💳订单',color:'var(--yellow)',dur:'0.8s'});
            if (i === 4) flyBall($('ec-pipe'), {dir:'r2l',label:'📧通知',color:'var(--green)',dur:'0.8s'});
        }, 4200 + i * 600);
    });

    State.setTimeout(function() {
        if ($('ec-cap-table')) {
            $('ec-cap-table').style.display = 'block';
            $('ec-cap-table').innerHTML = '<div style="color:var(--purple);font-weight:bold;font-size:10px;margin-bottom:4px">🔄 CP vs AP 需求差异</div>' +
                '<table style="width:100%;font-size:10px;color:var(--text-dim);border-collapse:collapse">' +
                '<tr><th style="text-align:left;padding:3px;border-bottom:1px solid rgba(255,255,255,0.1)">维度</th><th style="padding:3px;color:var(--blue);border-bottom:1px solid rgba(255,255,255,0.1)">商家侧(CP)</th><th style="padding:3px;color:var(--green);border-bottom:1px solid rgba(255,255,255,0.1)">买家侧(AP)</th></tr>' +
                '<tr><td style="padding:3px">一致性</td><td style="padding:3px;text-align:center">强一致(库存/价格)</td><td style="padding:3px;text-align:center">最终一致(搜索)</td></tr>' +
                '<tr><td style="padding:3px">可用性</td><td style="padding:3px;text-align:center">可接受短暂不可用</td><td style="padding:3px;text-align:center">必须高可用</td></tr>' +
                '<tr><td style="padding:3px">读写比</td><td style="padding:3px;text-align:center">写多(上架/改价)</td><td style="padding:3px;text-align:center">读多(浏览/搜索)</td></tr>' +
                '</table>';
        }
        explain('④ CP vs AP：商家需要强一致性保证库存价格准确，买家需要高可用保证随时可浏览', 'warn');
        codeHL([11, 18]); // 商家 quality(CP) vs 买家 quality(AP) 差异
    }, 4200 + 5 * 600 + 400);

    State.setTimeout(function() {
        explain('⑤ 电商核心洞察：同一系统内不同角色的CAP需求可能完全不同 → 需差异化架构', 'success');
        codeHL([29, 30]); // 核心洞察：商家CP vs 买家AP 相反 + 第三方外包
        if ($('ec-status')) {
            $('ec-status').style.color = 'var(--green)';
            $('ec-status').textContent = '✅ 电商需求与时序图演示完毕';
        }
        State.setRunning('cases', false);
    }, 4200 + 5 * 600 + 2500);
};

/* ============================================================
 *  7. S.ecommerceArchitecture — 电商架构设计
 * ============================================================ */
S.ecommerceArchitecture = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🏬 电商架构设计 — 微服务全景 =====', 'info');
    explain('CQRS搜索 + Event Sourcing订单 + Lambda分析 多模式融合', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:14px;width:100%;font-family:var(--mono);font-size:11px">
                <div style="text-align:center;margin-bottom:6px">
                    <div id="ea-gw" style="display:inline-block;padding:4px 14px;background:rgba(0,0,0,0.3);border:2px solid var(--blue);border-radius:4px;opacity:0.3;transition:all 0.5s">
                        🚪 <span style="color:var(--blue)">API Gateway</span>
                    </div>
                </div>
                <div id="ea-main-pipe" style="position:relative;height:22px;background:rgba(0,0,0,0.25);border-radius:4px;overflow:hidden;margin-bottom:6px"></div>
                <div style="display:flex;gap:4px;margin-bottom:6px">
                    <div id="ea-product" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;border-top:2px solid var(--green);text-align:center;opacity:0.3;transition:all 0.5s">
                        <div style="font-size:12px">📦</div>
                        <div style="color:var(--green);font-size:9px;font-weight:bold">Product Svc</div>
                        <div style="font-size:8px;color:var(--text-dim)">写模型</div>
                    </div>
                    <div id="ea-search" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;border-top:2px solid var(--blue);text-align:center;opacity:0.3;transition:all 0.5s">
                        <div style="font-size:12px">🔍</div>
                        <div style="color:var(--blue);font-size:9px;font-weight:bold">Search Svc</div>
                        <div style="font-size:8px;color:var(--text-dim)">CQRS读模型</div>
                    </div>
                    <div id="ea-order" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;border-top:2px solid var(--yellow);text-align:center;opacity:0.3;transition:all 0.5s">
                        <div style="font-size:12px">🧾</div>
                        <div style="color:var(--yellow);font-size:9px;font-weight:bold">Order Svc</div>
                        <div style="font-size:8px;color:var(--text-dim)">Event Sourcing</div>
                    </div>
                </div>
                <div style="display:flex;gap:4px;margin-bottom:6px">
                    <div id="ea-payment" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;border-top:2px solid var(--purple);text-align:center;opacity:0.3;transition:all 0.5s">
                        <div style="font-size:12px">💰</div>
                        <div style="color:var(--purple);font-size:9px;font-weight:bold">Payment Svc</div>
                    </div>
                    <div id="ea-notify" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;border-top:2px solid var(--green);text-align:center;opacity:0.3;transition:all 0.5s">
                        <div style="font-size:12px">📧</div>
                        <div style="color:var(--green);font-size:9px;font-weight:bold">Notify Svc</div>
                    </div>
                    <div id="ea-ship" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;border-top:2px solid var(--yellow);text-align:center;opacity:0.3;transition:all 0.5s">
                        <div style="font-size:12px">🚚</div>
                        <div style="color:var(--yellow);font-size:9px;font-weight:bold">Shipping Svc</div>
                    </div>
                </div>
                <div id="ea-event-bus" style="padding:4px;background:rgba(255,200,0,0.1);border:1px solid rgba(255,200,0,0.3);border-radius:4px;margin-bottom:6px;text-align:center;font-size:10px;color:var(--yellow);opacity:0.3;transition:all 0.5s">
                    📨 事件总线 — 订单事件 → Payment / Notify / Shipping
                </div>
                <div id="ea-lambda" style="padding:6px;background:rgba(128,0,255,0.1);border:1px solid rgba(128,0,255,0.3);border-radius:4px;margin-bottom:8px;opacity:0.3;transition:all 0.5s">
                    <div style="color:var(--purple);font-size:10px;font-weight:bold">🏗️ Lambda 分析层</div>
                    <div style="display:flex;gap:6px;margin-top:4px;font-size:9px">
                        <span style="color:var(--blue)">批处理: 日销售报表</span>
                        <span style="color:var(--yellow)">速度层: 实时推荐</span>
                        <span style="color:var(--green)">服务层: 商家仪表盘</span>
                    </div>
                </div>
                <div id="ea-status" style="padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;color:var(--text-muted)">准备中...</div>
            </div>`;
    }

    State.setTimeout(function() {
        if ($('ea-gw')) $('ea-gw').style.opacity = '1';
        explain('① API Gateway 统一入口，路由到各微服务', 'info');
        codeHL([5, 10]); // ① 商家侧服务 + API 网关接入
        if ($('ea-status')) $('ea-status').textContent = '🚪 Gateway 上线';
    }, 500);

    State.setTimeout(function() {
        if ($('ea-product')) $('ea-product').style.opacity = '1';
        if ($('ea-search')) $('ea-search').style.opacity = '1';
        explain('② CQRS搜索：Product Svc(写) → 事件同步 → Search Svc(读/ES索引)', 'info');
        codeHL([12, 17]); // ② CQRS 拆分搜索读路径(product_search_service)
        flyBall($('ea-main-pipe'), {dir:'l2r',label:'🔍搜索',color:'var(--blue)',dur:'0.8s'});
        if ($('ea-status')) $('ea-status').textContent = '🔍 CQRS读写分离：买家搜索走 Search Svc 读模型';
    }, 1800);

    State.setTimeout(function() {
        if ($('ea-order')) $('ea-order').style.opacity = '1';
        explain('③ Event Sourcing订单：下单事件只追加不修改，完整审计轨迹', 'info');
        codeHL([19, 25]); // ③ 结账与订单(Event Sourcing 事件溯源)
        flyBall($('ea-main-pipe'), {dir:'l2r',label:'🧾下单',color:'var(--yellow)',dur:'0.8s'});
        if ($('ea-order')) $('ea-order').style.background = 'rgba(255,200,0,0.1)';
        if ($('ea-status')) $('ea-status').textContent = '🧾 订单服务使用 Event Sourcing — 事件不可变';
    }, 3500);

    State.setTimeout(function() {
        if ($('ea-event-bus')) $('ea-event-bus').style.opacity = '1';
        ['ea-payment','ea-notify','ea-ship'].forEach(function(id) {
            if ($(id)) $(id).style.opacity = '1';
        });
        explain('④ 订单事件通过事件总线异步分发 → Payment/Notify/Shipping 并行处理', 'info');
        codeHL([22, 25]); // order_flow 异步 + recovery + notification_service
        flyBall($('ea-main-pipe'), {dir:'l2r',label:'💰支付',color:'var(--purple)',dur:'0.6s'});
        State.setTimeout(function() {
            flyBall($('ea-main-pipe'), {dir:'r2l',label:'📧通知',color:'var(--green)',dur:'0.6s'});
        }, 400);
        if ($('ea-status')) $('ea-status').textContent = '📨 事件驱动：订单完成 → 支付+通知+物流并行触发';
    }, 5200);

    State.setTimeout(function() {
        if ($('ea-lambda')) $('ea-lambda').style.opacity = '1';
        explain('⑤ Lambda分析层：批处理(日报) + 速度层(实时推荐) + 服务层(商家仪表盘)', 'info');
        codeHL([27, 30]); // ④ 商家分析(Lambda 架构)：speed_layer + batch_layer
        flyBall($('ea-main-pipe'), {dir:'l2r',label:'📊分析',color:'var(--purple)',dur:'1s'});
    }, 7000);

    State.setTimeout(function() {
        explain('⑥ 电商架构核心：CQRS优化搜索读路径 + ES保证订单可溯源 + Lambda支撑分析决策', 'success');
        codeHL([32, 36]); // ⑤ 非功能优化(最终)：负载均衡/缓存/复制/多数据中心
        if ($('ea-status')) {
            $('ea-status').style.color = 'var(--green)';
            $('ea-status').textContent = '✅ 电商微服务架构演示完毕 — CQRS + ES + Lambda 多模式融合';
        }
        State.setRunning('cases', false);
    }, 8800);
};

})(window.Simulators || (window.Simulators = {}));
