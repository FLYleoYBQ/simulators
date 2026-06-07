/**
 * 模块九 · 工程实践 (engineering) —— 动画模拟器
 * 知识点: queryEngine / streamingExecutor / startupOptimization /
 *         costTracking / cacheStrategy / planMode / workflowSchedule
 *
 * 画机制本身（做精）：
 *   - queryEngine：一个会话一个 QueryEngine 实例，封装六大状态；REPL 与 SDK
 *                  共用 submitMessage 主循环，状态跨 turn 持久（状态机迁移）
 *   - streamingExecutor：工具流到即执行，按并发安全分组 —— 只读批并行、
 *                  副作用批串行独占，结果按序缓冲输出（分组 + 闸门）
 *   - startupOptimization：并行预取 + 延迟加载 + 惰性求值，把启动 160ms→65ms
 *                  （甘特条赛跑回落）
 *   - costTracking：输入/输出/缓存读/缓存写 分别计价，实时累计会话成本
 *                  （四路计价条 + 预算条）
 *   - cacheStrategy：提示缓存五维度键，三维度榨取命中率，命中 -90%（前缀对齐）
 *   - planMode：只读探索 ↔ 可写执行 两阶段，含断路器恢复（权限模式切换）
 *   - workflowSchedule：工作流串多步骤；cron 定时触发 + 文件锁 + Jitter 防惊群
 * 每步用 codeHL 点亮 codes/code-9-engineering.js 对应行（行号不越界）。
 * 素材来源：claude-code-analysis-main/src/{QueryEngine,query,cost-tracker,tasks,Task}.ts
 *           + src/services/tools/toolOrchestration.ts + src/utils/modelCost.ts
 *           + claude-code-book 第 13、14 章。
 */
(function (S) {

/* ═══════════════════════ 001 QueryEngine 生命周期 ═══════════════════════ */
S.queryEngine = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🧬 QueryEngine：查询生命周期管理者 =====', 'info');
    explain('一个会话对应一个 QueryEngine 实例，封装消息历史/文件缓存/用量统计/权限拒绝等核心状态，REPL 与无头 SDK 共用同一条经验证的查询路径', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">🧬 一核心、多入口 —— submitMessage 串起整个生命周期</div>
                <div style="display:flex;gap:8px;margin-bottom:10px">
                    <div id="qe-repl" style="flex:1;text-align:center;padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;transition:all 0.4s">
                        <div style="font-size:16px">💻</div><div style="font-size:10px;color:var(--text-dim)">交互式 REPL</div>
                    </div>
                    <div id="qe-sdk" style="flex:1;text-align:center;padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;transition:all 0.4s">
                        <div style="font-size:16px">🤖</div><div style="font-size:10px;color:var(--text-dim)">无头 SDK</div>
                    </div>
                </div>
                <div id="qe-core" style="background:rgba(0,229,255,0.05);border:1px solid var(--blue);border-radius:8px;padding:10px;transition:all 0.4s">
                    <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:8px;text-align:center">📦 QueryEngine 实例（单一所有权）</div>
                    <div id="qe-fields" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">
                        <div id="qe-f0" style="font-size:9px;padding:5px;background:rgba(0,0,0,0.3);border-radius:4px;color:var(--text-muted);transition:all 0.4s">messages 消息历史</div>
                        <div id="qe-f1" style="font-size:9px;padding:5px;background:rgba(0,0,0,0.3);border-radius:4px;color:var(--text-muted);transition:all 0.4s">fileCache 文件缓存</div>
                        <div id="qe-f2" style="font-size:9px;padding:5px;background:rgba(0,0,0,0.3);border-radius:4px;color:var(--text-muted);transition:all 0.4s">usage 用量统计</div>
                        <div id="qe-f3" style="font-size:9px;padding:5px;background:rgba(0,0,0,0.3);border-radius:4px;color:var(--text-muted);transition:all 0.4s">denials 权限拒绝</div>
                        <div id="qe-f4" style="font-size:9px;padding:5px;background:rgba(0,0,0,0.3);border-radius:4px;color:var(--text-muted);transition:all 0.4s">abortCtrl 中止控制</div>
                        <div id="qe-f5" style="font-size:9px;padding:5px;background:rgba(0,0,0,0.3);border-radius:4px;color:var(--text-muted);transition:all 0.4s">skills 已发现技能</div>
                    </div>
                </div>
                <div id="qe-turns" style="margin-top:10px;display:flex;gap:6px;align-items:center">
                    <div style="font-size:9px;color:var(--text-dim);min-width:60px">turn 序列</div>
                    <div id="qe-t1" style="flex:1;text-align:center;padding:5px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;font-size:9px;color:var(--text-muted);transition:all 0.4s">turn①</div>
                    <div style="color:var(--text-muted)">→</div>
                    <div id="qe-t2" style="flex:1;text-align:center;padding:5px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;font-size:9px;color:var(--text-muted);transition:all 0.4s">turn②</div>
                    <div style="color:var(--text-muted)">→</div>
                    <div id="qe-t3" style="flex:1;text-align:center;padding:5px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;font-size:9px;color:var(--text-muted);transition:all 0.4s">turn③</div>
                </div>
                <div id="qe-status" style="margin-top:10px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;font-size:10px;color:var(--text-muted);text-align:center">等待实例化...</div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 实例化：REPL 与 SDK 两种入口都构造同一个 QueryEngine —— 状态封装为实例属性，新增状态只需改构造函数，不破坏现有接口', 'info');
        codeHL([3, 11]);
        if ($('qe-repl')) { $('qe-repl').style.borderColor = 'var(--blue)'; $('qe-repl').style.background = 'rgba(0,229,255,0.08)'; }
        if ($('qe-sdk')) { $('qe-sdk').style.borderColor = 'var(--blue)'; $('qe-sdk').style.background = 'rgba(0,229,255,0.08)'; }
        if ($('qe-status')) { $('qe-status').textContent = 'new QueryEngine(config) —— 单一所有权边界已建立'; $('qe-status').style.color = 'var(--blue)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 构造函数初始化六大状态字段：消息历史、文件缓存、用量、权限拒绝、中止控制、已发现技能 —— 销毁实例即销毁状态，避免全局状态内存泄漏', 'info');
        codeHL([13, 19]);
        ['qe-f0', 'qe-f1', 'qe-f2', 'qe-f3', 'qe-f4', 'qe-f5'].forEach(function (id, i) {
            State.setTimeout(function () {
                if ($(id)) { $(id).style.color = 'var(--purple)'; $(id).style.background = 'rgba(168,85,247,0.1)'; $(id).style.borderLeft = '2px solid var(--purple)'; }
            }, i * 180);
        });
    }, 2000);

    State.setTimeout(function () {
        explain('③ submitMessage 是 AsyncGenerator：每次用户发消息启动一个新 turn，先构建系统提示并发出 init 消息，再进入核心 query() 主循环', 'info');
        codeHL([22, 25]);
        if ($('qe-core')) $('qe-core').style.boxShadow = '0 0 16px rgba(0,229,255,0.35)';
        if ($('qe-t1')) { $('qe-t1').style.borderColor = 'var(--yellow)'; $('qe-t1').style.color = 'var(--yellow)'; $('qe-t1').style.background = 'rgba(234,179,8,0.12)'; }
        if ($('qe-status')) { $('qe-status').textContent = "submitMessage('重构 auth') → yield init → query loop"; $('qe-status').style.color = 'var(--yellow)'; }
        if ($('qe-repl')) flyBall($('qe-repl'), { dir: 'l2r', label: 'msg', color: 'var(--blue)', dur: '0.9s' });
    }, 4200);

    State.setTimeout(function () {
        explain('④ 主循环流式逐条产出消息：assistant 文本归一化输出，stream_event 实时累计 usage —— 调用者无需等待整段完成即可消费', 'info');
        codeHL([28, 31]);
        if ($('qe-f2')) { $('qe-f2').style.color = 'var(--green)'; $('qe-f2').style.background = 'rgba(34,197,94,0.12)'; $('qe-f2').textContent = 'usage ↑累计中'; }
        if ($('qe-status')) { $('qe-status').textContent = 'for await (message of query(...)) —— 流式产出'; $('qe-status').style.color = 'var(--green)'; }
    }, 6000);

    State.setTimeout(function () {
        explain('⑤ 状态跨 turn 持久：turn① 结束后消息历史/缓存/用量原样保留，turn②③ 在同一实例上接续推进 —— 这正是「类封装状态」的价值', 'info');
        codeHL([14, 15]);
        if ($('qe-t1')) { $('qe-t1').style.borderColor = 'var(--green)'; $('qe-t1').style.color = 'var(--green)'; $('qe-t1').style.background = 'rgba(34,197,94,0.12)'; $('qe-t1').textContent = 'turn①✓'; }
        if ($('qe-t2')) { $('qe-t2').style.borderColor = 'var(--yellow)'; $('qe-t2').style.color = 'var(--yellow)'; $('qe-t2').style.background = 'rgba(234,179,8,0.12)'; }
        if ($('qe-t3')) { $('qe-t3').style.borderColor = 'var(--blue)'; $('qe-t3').style.color = 'var(--blue)'; }
    }, 7600);

    State.setTimeout(function () {
        explain('✓ 演示完成：QueryEngine 用「单一所有权 + AsyncGenerator」把分散的查询逻辑收拢为一个有状态实例，让交互式与无头两条路径共享同一套经验证代码', 'success');
        codeHL(33);
        if ($('qe-status')) { $('qe-status').innerHTML = "<span style='color:var(--green)'>yield result —— total_cost_usd + usage 汇总完成</span>"; }
        if ($('qe-core')) { $('qe-core').style.borderColor = 'var(--green)'; $('qe-core').style.boxShadow = '0 0 16px rgba(34,197,94,0.3)'; }
        State.setRunning(mod, false);
    }, 9200);
};

/* ═══════════════════════ 002 StreamingToolExecutor 并发控制 ═══════════════════════ */
S.streamingExecutor = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🚰 StreamingToolExecutor：流到即执行 =====', 'info');
    explain('工具调用一边从模型流式到达、一边被调度执行：按并发安全性分组，只读工具并行、有副作用工具串行独占，结果按序缓冲输出', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">🚰 模型流式吐出 tool_use → 分组 → 并行/串行调度</div>
                <div id="se-stream" style="display:flex;gap:6px;justify-content:center;margin-bottom:10px">
                    <div id="se-q0" style="padding:5px 8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;font-size:9px;color:var(--text-muted);transition:all 0.4s">Read A</div>
                    <div id="se-q1" style="padding:5px 8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;font-size:9px;color:var(--text-muted);transition:all 0.4s">Grep B</div>
                    <div id="se-q2" style="padding:5px 8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;font-size:9px;color:var(--text-muted);transition:all 0.4s">Bash C</div>
                    <div id="se-q3" style="padding:5px 8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;font-size:9px;color:var(--text-muted);transition:all 0.4s">Read D</div>
                </div>
                <div id="se-pipe" style="position:relative;height:24px;background:rgba(0,0,0,0.25);border-radius:12px;margin-bottom:10px"></div>
                <div id="se-batches" style="display:flex;flex-direction:column;gap:6px">
                    <div id="se-b0" style="padding:8px;background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:6px;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--green);font-weight:bold">批① 只读并发安全 → 并行</div>
                        <div id="se-b0-items" style="font-size:9px;color:var(--text-muted);margin-top:4px">Read A · Grep B（同时跑）</div>
                    </div>
                    <div id="se-b1" style="padding:8px;background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:6px;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--red);font-weight:bold">批② Bash 有副作用 → 串行独占</div>
                        <div id="se-b1-items" style="font-size:9px;color:var(--text-muted);margin-top:4px">Bash C（独占执行，其他必须等）</div>
                    </div>
                    <div id="se-b2" style="padding:8px;background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:6px;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--green);font-weight:bold">批③ 只读 → 并行</div>
                        <div id="se-b2-items" style="font-size:9px;color:var(--text-muted);margin-top:4px">Read D</div>
                    </div>
                </div>
                <div id="se-status" style="margin-top:10px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;font-size:10px;color:var(--text-muted);text-align:center">等待工具流到达...</div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 模型流式吐出 4 个 tool_use：Read A、Grep B、Bash C、Read D —— runTools 不等全部到齐，流到一个就交给 partitionToolCalls 分组', 'info');
        codeHL([3, 4]);
        ['se-q0', 'se-q1', 'se-q2', 'se-q3'].forEach(function (id, i) {
            State.setTimeout(function () {
                if ($(id)) { $(id).style.color = 'var(--blue)'; $(id).style.borderColor = 'var(--blue)'; }
                if ($('se-pipe')) flyBall($('se-pipe'), { dir: 'l2r', label: '•', color: 'var(--blue)', dur: '0.7s' });
            }, i * 250);
        });
        if ($('se-status')) { $('se-status').textContent = '流式到达：Read A → Grep B → Bash C → Read D'; $('se-status').style.color = 'var(--blue)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② partitionToolCalls 分组：相邻的并发安全工具合并成一批，遇到非安全工具就另起一批 —— [Read A, Grep B] | [Bash C] | [Read D]', 'info');
        codeHL([20, 30]);
        if ($('se-q0')) $('se-q0').style.background = 'rgba(34,197,94,0.15)';
        if ($('se-q1')) $('se-q1').style.background = 'rgba(34,197,94,0.15)';
        if ($('se-q2')) $('se-q2').style.background = 'rgba(239,68,68,0.15)';
        if ($('se-q3')) $('se-q3').style.background = 'rgba(34,197,94,0.15)';
        if ($('se-status')) { $('se-status').textContent = 'isConcurrencySafe 判定 → 切成 3 批'; $('se-status').style.color = 'var(--yellow)'; }
    }, 2200);

    State.setTimeout(function () {
        explain('③ 批① 只读批 runToolsConcurrently：Read A 与 Grep B 同时并行执行（纯读取、无副作用），并发上限默认 10', 'info');
        codeHL([8, 10]);
        if ($('se-b0')) { $('se-b0').style.opacity = '1'; $('se-b0').style.borderStyle = 'solid'; $('se-b0').style.borderColor = 'var(--green)'; $('se-b0').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('se-b0-items')) $('se-b0-items').innerHTML = '<span style="color:var(--green)">Read A ✓ ∥ Grep B ✓（并行完成）</span>';
        if ($('se-status')) { $('se-status').textContent = '批① 并行：2 个只读工具同时跑'; $('se-status').style.color = 'var(--green)'; }
    }, 3800);

    State.setTimeout(function () {
        explain('④ 批② Bash C runToolsSerially：有副作用工具必须串行独占，其他任何工具都不能与之并行 —— 宁可多等一秒也不冒险并发冲突（fail-closed）', 'warn');
        codeHL([11, 14]);
        if ($('se-b1')) { $('se-b1').style.opacity = '1'; $('se-b1').style.borderStyle = 'solid'; $('se-b1').style.borderColor = 'var(--red)'; $('se-b1').style.background = 'rgba(239,68,68,0.08)'; }
        if ($('se-b1-items')) $('se-b1-items').innerHTML = '<span style="color:var(--red)">🔒 Bash C 独占执行中，批③ 在门外等待</span>';
        if ($('se-status')) { $('se-status').textContent = '批② 串行：Bash 独占，闸门关闭'; $('se-status').style.color = 'var(--red)'; }
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ Bash C 完成后闸门重开，批③ Read D 并行执行；结果按「添加顺序」缓冲输出，保证模型看到的工具结果顺序与调用一致', 'info');
        codeHL([6, 7]);
        if ($('se-b2')) { $('se-b2').style.opacity = '1'; $('se-b2').style.borderStyle = 'solid'; $('se-b2').style.borderColor = 'var(--green)'; $('se-b2').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('se-b2-items')) $('se-b2-items').innerHTML = '<span style="color:var(--green)">Read D ✓</span>';
        if ($('se-status')) { $('se-status').textContent = '批③ 并行：闸门重开'; $('se-status').style.color = 'var(--green)'; }
    }, 7000);

    State.setTimeout(function () {
        explain('✓ 演示完成：StreamingToolExecutor 在「延迟」与「一致性」之间取得务实平衡 —— 只读并行榨取吞吐，副作用串行守住安全，Bash 失败还会经 siblingAbortController 级联取消兄弟', 'success');
        codeHL(33);
        if ($('se-status')) { $('se-status').innerHTML = "<span style='color:var(--green)'>3 批调度完成，结果按序回灌模型</span>"; }
        State.setRunning(mod, false);
    }, 8600);
};

/* ═══════════════════════ 003 启动性能优化 ═══════════════════════ */
S.startupOptimization = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ⚡ 启动性能优化：160ms → 65ms =====', 'info');
    explain('CLI 工具的启动延迟是用户第一印象。系统用「并行预取 + 延迟加载 + 惰性求值」让 I/O 与 import 链赛跑，把启动时间压到用户感知不到的水平', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">⚡ 串行 160ms vs 并行预取 65ms</div>
                <div style="font-size:9px;color:var(--text-dim);margin-bottom:4px">😴 优化前（串行）—— 一件接一件</div>
                <div id="su-serial" style="display:flex;flex-direction:column;gap:4px;margin-bottom:12px">
                    <div class="su-srow" style="display:flex;align-items:center;gap:6px"><div style="font-size:9px;color:var(--text-muted);min-width:90px">import 链 65ms</div><div id="su-s0" style="height:14px;width:0;background:var(--blue);border-radius:3px;transition:width 0.6s"></div></div>
                    <div class="su-srow" style="display:flex;align-items:center;gap:6px"><div style="font-size:9px;color:var(--text-muted);min-width:90px">MDM 读取 30ms</div><div id="su-s1" style="height:14px;width:0;background:var(--yellow);border-radius:3px;transition:width 0.6s"></div></div>
                    <div class="su-srow" style="display:flex;align-items:center;gap:6px"><div style="font-size:9px;color:var(--text-muted);min-width:90px">Keychain① 32ms</div><div id="su-s2" style="height:14px;width:0;background:var(--purple);border-radius:3px;transition:width 0.6s"></div></div>
                    <div class="su-srow" style="display:flex;align-items:center;gap:6px"><div style="font-size:9px;color:var(--text-muted);min-width:90px">Keychain② 33ms</div><div id="su-s3" style="height:14px;width:0;background:var(--pink);border-radius:3px;transition:width 0.6s"></div></div>
                    <div id="su-stotal" style="font-size:10px;color:var(--red);text-align:right">总计 ...</div>
                </div>
                <div style="font-size:9px;color:var(--text-dim);margin-bottom:4px">🚀 优化后（并行预取）—— 与 import 链赛跑</div>
                <div id="su-parallel" style="display:flex;flex-direction:column;gap:4px">
                    <div class="su-prow" style="display:flex;align-items:center;gap:6px"><div style="font-size:9px;color:var(--text-muted);min-width:90px">import 链 65ms</div><div id="su-p0" style="height:14px;width:0;background:var(--blue);border-radius:3px;transition:width 0.6s"></div></div>
                    <div class="su-prow" style="display:flex;align-items:center;gap:6px"><div style="font-size:9px;color:var(--text-muted);min-width:90px">MDM 30ms</div><div id="su-p1" style="height:14px;width:0;background:var(--yellow);border-radius:3px;transition:width 0.6s"></div></div>
                    <div class="su-prow" style="display:flex;align-items:center;gap:6px"><div style="font-size:9px;color:var(--text-muted);min-width:90px">Keychain① 32ms</div><div id="su-p2" style="height:14px;width:0;background:var(--purple);border-radius:3px;transition:width 0.6s"></div></div>
                    <div class="su-prow" style="display:flex;align-items:center;gap:6px"><div style="font-size:9px;color:var(--text-muted);min-width:90px">Keychain② 33ms</div><div id="su-p3" style="height:14px;width:0;background:var(--pink);border-radius:3px;transition:width 0.6s"></div></div>
                    <div id="su-ptotal" style="font-size:10px;color:var(--green);text-align:right">总计 ...</div>
                </div>
                <div id="su-tech" style="margin-top:10px;display:grid;grid-template-columns:repeat(3,1fr);gap:6px">
                    <div id="su-t0" style="font-size:9px;padding:5px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;color:var(--text-muted);transition:all 0.4s">并行预取</div>
                    <div id="su-t1" style="font-size:9px;padding:5px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;color:var(--text-muted);transition:all 0.4s">延迟加载</div>
                    <div id="su-t2" style="font-size:9px;padding:5px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;color:var(--text-muted);transition:all 0.4s">惰性求值</div>
                </div>
                <div id="su-status" style="margin-top:10px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;font-size:10px;color:var(--text-muted);text-align:center">等待性能探针...</div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 性能探针最先执行：headlessProfilerCheckpoint 给每个启动阶段打时间戳，先量化才能优化 —— 关注 P95 而非平均值', 'info');
        codeHL([4, 5]);
        if ($('su-status')) { $('su-status').textContent = "checkpoint('startup_begin') —— 启动计时开始"; $('su-status').style.color = 'var(--blue)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 看优化前（串行）：import 链跑完才依次读 MDM、Keychain① ②，四段首尾相接 —— 65+30+32+33 = 160ms，用户能感知到「笨重」', 'warn');
        codeHL([8, 9]);
        if ($('su-s0')) $('su-s0').style.width = '130px';
        State.setTimeout(function () { if ($('su-s1')) $('su-s1').style.width = '60px'; }, 350);
        State.setTimeout(function () { if ($('su-s2')) $('su-s2').style.width = '64px'; }, 650);
        State.setTimeout(function () { if ($('su-s3')) $('su-s3').style.width = '66px'; if ($('su-stotal')) $('su-stotal').textContent = '总计 160ms ❌'; }, 950);
        if ($('su-status')) { $('su-status').textContent = '串行：65 + 30 + 32 + 33 = 160ms'; $('su-status').style.color = 'var(--red)'; }
    }, 2000);

    State.setTimeout(function () {
        explain('③ 并行预取：在模块评估最早阶段就 spawn 子进程读 MDM 与 Keychain，让它们与 65ms 的 import 链并行跑 —— 利用 CPU 等 I/O 的空闲时间', 'info');
        codeHL([11, 13]);
        if ($('su-p0')) $('su-p0').style.width = '130px';
        if ($('su-p1')) $('su-p1').style.width = '60px';
        if ($('su-p2')) $('su-p2').style.width = '64px';
        if ($('su-p3')) $('su-p3').style.width = '66px';
        if ($('su-t0')) { $('su-t0').style.color = 'var(--green)'; $('su-t0').style.borderColor = 'var(--green)'; $('su-t0').style.background = 'rgba(34,197,94,0.1)'; }
        if ($('su-ptotal')) $('su-ptotal').textContent = '总计 max(65,30,32,33) = 65ms ✓';
        if ($('su-status')) { $('su-status').textContent = '并行：max(65,30,32,33) = 65ms ↓59%'; $('su-status').style.color = 'var(--green)'; }
    }, 4400);

    State.setTimeout(function () {
        explain('④ 延迟加载 + 条件导入：MessageSelector 拉入 React/ink，首次用时才 require；特性开关关闭的模块被 Bundler 整树剔除（死代码消除）', 'info');
        codeHL([15, 20]);
        if ($('su-t1')) { $('su-t1').style.color = 'var(--green)'; $('su-t1').style.borderColor = 'var(--green)'; $('su-t1').style.background = 'rgba(34,197,94,0.1)'; }
    }, 6000);

    State.setTimeout(function () {
        explain('⑤ 惰性 Schema：六十多个工具的 inputSchema 用 lazySchema，首次访问才构建 Zod —— 否则启动时全量构建要多花 6-18ms（一次触发、永久替换）', 'info');
        codeHL([22, 23]);
        if ($('su-t2')) { $('su-t2').style.color = 'var(--green)'; $('su-t2').style.borderColor = 'var(--green)'; $('su-t2').style.background = 'rgba(34,197,94,0.1)'; }
    }, 7600);

    State.setTimeout(function () {
        explain('✓ 演示完成：启动优化方法论 = 识别关键路径 → 非关键路径并行化 → 非必要模块延迟化 → 死代码消除。Claude Code 据此把启动从 160ms 压到 65ms，省下近 60%', 'success');
        codeHL([26, 28]);
        if ($('su-status')) { $('su-status').innerHTML = "<span style='color:var(--green)'>await 预取结果 ≈ 0ms，子进程早已完成</span>"; }
        State.setRunning(mod, false);
    }, 9200);
};

/* ═══════════════════════ 004 令牌成本追踪 ═══════════════════════ */
S.costTracking = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 💰 令牌成本追踪：四路分别计价 =====', 'info');
    explain('成本计算引擎按输入/输出/缓存读/缓存写四类 token 分别计价，实时累计会话成本，支持 maxBudgetUsd 预算上限的分级告警', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">💰 四类 token 分别折算 → 求和 → 累计会话成本</div>
                <div id="ct-rates" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px">
                    <div id="ct-r0" style="padding:6px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;transition:all 0.4s"><div style="font-size:9px;color:var(--text-dim)">输入</div><div style="font-size:11px;color:var(--blue);font-weight:bold">$3</div><div style="font-size:8px;color:var(--text-muted)">/Mtok</div></div>
                    <div id="ct-r1" style="padding:6px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;transition:all 0.4s"><div style="font-size:9px;color:var(--text-dim)">输出</div><div style="font-size:11px;color:var(--red);font-weight:bold">$15</div><div style="font-size:8px;color:var(--text-muted)">/Mtok ×5</div></div>
                    <div id="ct-r2" style="padding:6px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;transition:all 0.4s"><div style="font-size:9px;color:var(--text-dim)">缓存写</div><div style="font-size:11px;color:var(--yellow);font-weight:bold">$3.75</div><div style="font-size:8px;color:var(--text-muted)">+25%</div></div>
                    <div id="ct-r3" style="padding:6px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;transition:all 0.4s"><div style="font-size:9px;color:var(--text-dim)">缓存读</div><div style="font-size:11px;color:var(--green);font-weight:bold">$0.30</div><div style="font-size:8px;color:var(--text-muted)">-90%</div></div>
                </div>
                <div id="ct-calc" style="background:rgba(0,0,0,0.3);border-radius:6px;padding:8px;font-family:var(--mono);font-size:10px;color:var(--text-muted);min-height:60px;margin-bottom:10px">等待 usage 到达...</div>
                <div style="font-size:9px;color:var(--text-dim);margin-bottom:4px">📊 会话累计成本 vs 预算上限 maxBudgetUsd = $2.00</div>
                <div id="ct-budget" style="position:relative;height:22px;background:rgba(255,255,255,0.05);border-radius:11px;overflow:hidden">
                    <div id="ct-bar" style="height:100%;width:0%;background:linear-gradient(90deg,var(--green),var(--yellow));border-radius:11px;transition:width 0.6s"></div>
                    <div id="ct-bpct" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:9px;color:var(--text)">$0.00</div>
                </div>
                <div id="ct-status" style="margin-top:10px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;font-size:10px;color:var(--text-muted);text-align:center">等待成本引擎...</div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 价目表 COST_TIER_3_15（Sonnet）：输入 $3、输出 $15（约输入 5 倍）、缓存写 $3.75（+25%）、缓存读 $0.3（-90%），四类 token 价格天差地别', 'info');
        codeHL([5, 11]);
        ['ct-r0', 'ct-r1', 'ct-r2', 'ct-r3'].forEach(function (id, i) {
            State.setTimeout(function () { if ($(id)) $(id).style.borderColor = 'var(--blue)'; }, i * 200);
        });
        if ($('ct-status')) { $('ct-status').textContent = '加载价目表：输入/输出/缓存读/缓存写'; $('ct-status').style.color = 'var(--blue)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② tokensToUSDCost：四类 token 各自除以百万、乘单价，再求和 = 单次请求成本。注意缓存读单价只有输入的 1/10，这是省钱的关键', 'info');
        codeHL([14, 22]);
        if ($('ct-calc')) $('ct-calc').innerHTML = '本轮 usage:<br>input 20K · output 1.8K · cacheRead 15K · cacheWrite 5K';
        if ($('ct-status')) { $('ct-status').textContent = 'tokensToUSDCost(costs, usage)'; $('ct-status').style.color = 'var(--yellow)'; }
    }, 2400);

    State.setTimeout(function () {
        explain('③ 逐项折算：20K×$3 + 1.8K×$15 + 15K×$0.3 + 5K×$3.75（均 /1e6）= 0.06+0.027+0.0045+0.01875 ≈ $0.11 —— 缓存读那一项几乎可忽略', 'info');
        codeHL([16, 19]);
        if ($('ct-calc')) $('ct-calc').innerHTML =
            'input  : 20000/1e6 × $3    = <span style="color:var(--blue)">$0.0600</span><br>' +
            'output : 1800/1e6  × $15   = <span style="color:var(--red)">$0.0270</span><br>' +
            'cacheRd: 15000/1e6 × $0.30 = <span style="color:var(--green)">$0.0045</span><br>' +
            'cacheWr: 5000/1e6  × $3.75 = <span style="color:var(--yellow)">$0.0188</span><br>' +
            '<span style="color:var(--text)">合计 ≈ $0.1103</span>';
        if ($('ct-status')) { $('ct-status').textContent = '四路折算求和 = 单次成本 $0.11'; $('ct-status').style.color = 'var(--green)'; }
    }, 4200);

    State.setTimeout(function () {
        explain('④ addToTotalSessionCost：把单次成本实时累加到会话总量。updateUsage 用 > 0 守卫（而非 || 0），防止缓存命中时真实值被 0 覆盖（单调递增保证）', 'info');
        codeHL([25, 29]);
        if ($('ct-bar')) $('ct-bar').style.width = '28%';
        if ($('ct-bpct')) $('ct-bpct').textContent = '$0.55 / $2.00';
        if ($('ct-status')) { $('ct-status').textContent = '累计 4 轮：$0.55（27.5% 预算）'; $('ct-status').style.color = 'var(--green)'; }
    }, 6000);

    State.setTimeout(function () {
        explain('⑤ 预算告警：累计成本越过阈值分级提醒 —— <50% 静默、80% 建议压缩上下文、95% 限制新工具、≥100% 硬停对话循环。工具返回的大文件常是 token 黑洞', 'warn');
        codeHL([30, 30]);
        if ($('ct-bar')) { $('ct-bar').style.width = '88%'; $('ct-bar').style.background = 'linear-gradient(90deg,var(--yellow),var(--red))'; }
        if ($('ct-bpct')) $('ct-bpct').textContent = '$1.76 / $2.00 ⚠️';
        if ($('ct-status')) { $('ct-status').textContent = '88% 预算 → 明确警告：建议压缩上下文'; $('ct-status').style.color = 'var(--red)'; }
    }, 7800);

    State.setTimeout(function () {
        explain('✓ 演示完成：成本引擎把四类 token 分别计价、实时累计，配合预算上限做分级控制。分层追踪（按轮次/工具/类型/缓存命中率）才能定位成本热点', 'success');
        codeHL([2, 2]);
        if ($('ct-status')) { $('ct-status').innerHTML = "<span style='color:var(--green)'>会话成本可观测、可控、可预算</span>"; }
        State.setRunning(mod, false);
    }, 9400);
};

/* ═══════════════════════ 005 缓存优化策略 ═══════════════════════ */
S.cacheStrategy = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🗄️ 缓存优化策略：三维度榨取命中率 =====', 'info');
    explain('提示缓存键由五个维度构成，全部字节级匹配才命中。系统从系统提示稳定性、子智能体继承、消息历史不可变三个维度最大化命中率，命中即省 90% 读取成本', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:8px;font-weight:bold">🗄️ 缓存键五维度 —— 任一变化即缓存断裂</div>
                <div id="cs-dims" style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-bottom:12px">
                    <div id="cs-d0" style="padding:6px 3px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:5px;font-size:8px;color:var(--text-muted);transition:all 0.4s">①系统提示</div>
                    <div id="cs-d1" style="padding:6px 3px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:5px;font-size:8px;color:var(--text-muted);transition:all 0.4s">②工具集</div>
                    <div id="cs-d2" style="padding:6px 3px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:5px;font-size:8px;color:var(--text-muted);transition:all 0.4s">③模型</div>
                    <div id="cs-d3" style="padding:6px 3px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:5px;font-size:8px;color:var(--text-muted);transition:all 0.4s">④消息前缀</div>
                    <div id="cs-d4" style="padding:6px 3px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:5px;font-size:8px;color:var(--text-muted);transition:all 0.4s">⑤thinking</div>
                </div>
                <div style="font-size:9px;color:var(--text-dim);margin-bottom:4px">字节级前缀对齐（父请求 vs Fork 请求）</div>
                <div id="cs-prefix" style="display:flex;flex-direction:column;gap:5px;margin-bottom:10px">
                    <div style="display:flex;gap:3px;align-items:center"><span style="font-size:8px;color:var(--text-muted);min-width:42px">父请求</span><div id="cs-pa0" style="flex:1;height:16px;background:rgba(168,85,247,0.15);border:1px solid var(--purple);border-radius:3px;font-size:8px;text-align:center;line-height:16px;color:var(--text-dim);transition:all 0.4s">sys</div><div id="cs-pa1" style="flex:1;height:16px;background:rgba(168,85,247,0.15);border:1px solid var(--purple);border-radius:3px;font-size:8px;text-align:center;line-height:16px;color:var(--text-dim)">tools</div><div id="cs-pa2" style="flex:1;height:16px;background:rgba(168,85,247,0.15);border:1px solid var(--purple);border-radius:3px;font-size:8px;text-align:center;line-height:16px;color:var(--text-dim)">msg1·2·3</div></div>
                    <div style="display:flex;gap:3px;align-items:center"><span style="font-size:8px;color:var(--text-muted);min-width:42px">Fork</span><div id="cs-fk0" style="flex:1;height:16px;background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:3px;font-size:8px;text-align:center;line-height:16px;color:var(--text-dim);transition:all 0.4s">sys</div><div id="cs-fk1" style="flex:1;height:16px;background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:3px;font-size:8px;text-align:center;line-height:16px;color:var(--text-dim)">tools</div><div id="cs-fk2" style="flex:1;height:16px;background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:3px;font-size:8px;text-align:center;line-height:16px;color:var(--text-dim)">msg1·2·fork</div></div>
                </div>
                <div id="cs-econ" style="display:flex;gap:8px;margin-bottom:6px">
                    <div style="flex:1;padding:6px;background:rgba(239,68,68,0.08);border:1px solid var(--red);border-radius:5px;text-align:center"><div style="font-size:9px;color:var(--text-dim)">无缓存 200K 输入</div><div style="font-size:13px;color:var(--red);font-weight:bold">$0.60</div></div>
                    <div id="cs-hit" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:5px;text-align:center;transition:all 0.5s"><div style="font-size:9px;color:var(--text-dim)">命中率 80%</div><div id="cs-hitval" style="font-size:13px;color:var(--text-muted);font-weight:bold">...</div></div>
                </div>
                <div id="cs-status" style="margin-top:8px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;font-size:10px;color:var(--text-muted);text-align:center">等待缓存键计算...</div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 缓存键 = 5 维度：系统提示 + 工具集 + 模型 + 消息前缀 + thinking config。CacheSafeParams 封装前四维，全部字节匹配才命中', 'info');
        codeHL([3, 9]);
        ['cs-d0', 'cs-d1', 'cs-d2', 'cs-d3', 'cs-d4'].forEach(function (id, i) {
            State.setTimeout(function () { if ($(id)) { $(id).style.borderColor = 'var(--blue)'; $(id).style.color = 'var(--blue)'; } }, i * 160);
        });
        if ($('cs-status')) { $('cs-status').textContent = 'CacheSafeParams —— 5 维度缓存键'; $('cs-status').style.color = 'var(--blue)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 维度一：系统提示稳定性 —— 禁止注入时间戳，工具列表排序后注入，保证 system prompt 字节稳定（它在前缀最开头，一变全断）', 'info');
        codeHL([12, 15]);
        if ($('cs-d0')) { $('cs-d0').style.borderColor = 'var(--green)'; $('cs-d0').style.background = 'rgba(34,197,94,0.12)'; }
        if ($('cs-status')) { $('cs-status').textContent = '维度一：system prompt 字节稳定'; $('cs-status').style.color = 'var(--green)'; }
    }, 2200);

    State.setTimeout(function () {
        explain('③ 维度二：子智能体继承 —— Fork 把父消息前缀原样拼接（buildForkedMessages），与父请求共享完全相同的 sys/tools/msg 前缀，命中父缓存', 'info');
        codeHL([18, 20]);
        if ($('cs-fk0')) { $('cs-fk0').style.borderStyle = 'solid'; $('cs-fk0').style.borderColor = 'var(--green)'; $('cs-fk0').style.background = 'rgba(34,197,94,0.15)'; $('cs-fk0').style.color = 'var(--green)'; }
        if ($('cs-fk1')) { $('cs-fk1').style.borderStyle = 'solid'; $('cs-fk1').style.borderColor = 'var(--green)'; $('cs-fk1').style.background = 'rgba(34,197,94,0.15)'; $('cs-fk1').style.color = 'var(--green)'; }
        if ($('cs-fk2')) flyBall($('cs-fk2'), { dir: 'r2l', label: '继承', color: 'var(--purple)', dur: '1s' });
        if ($('cs-d3')) { $('cs-d3').style.borderColor = 'var(--green)'; $('cs-d3').style.background = 'rgba(34,197,94,0.12)'; }
        if ($('cs-status')) { $('cs-status').textContent = '维度二：Fork 继承父前缀，前缀对齐'; $('cs-status').style.color = 'var(--green)'; }
    }, 3800);

    State.setTimeout(function () {
        explain('④ 维度三：消息历史不可变 —— 只追加不修改（append-only），附件不穿插进对话之间，保住缓存前缀连续。前两段 sys/tools 字节一致 → 缓存命中！', 'info');
        codeHL([23, 23]);
        if ($('cs-fk2')) { $('cs-fk2').style.borderColor = 'var(--green)'; }
        if ($('cs-status')) { $('cs-status').innerHTML = "<span style='color:var(--green)'>前缀 [sys][tools][msg] 完全匹配 → 命中 -90%</span>"; }
    }, 5600);

    State.setTimeout(function () {
        explain('⑤ 经济账（Sonnet）：200K 输入若无缓存 = $0.60；命中率 80% 时 = 0.60×0.2 + 0.60×0.8×0.1 = $0.168，省 72%。大型项目可省数百美元/天', 'info');
        codeHL([25, 27]);
        if ($('cs-hit')) { $('cs-hit').style.borderColor = 'var(--green)'; $('cs-hit').style.background = 'rgba(34,197,94,0.1)'; }
        if ($('cs-hitval')) { $('cs-hitval').textContent = '$0.168'; $('cs-hitval').style.color = 'var(--green)'; }
        if ($('cs-status')) { $('cs-status').textContent = '命中率 80% → $0.60 降到 $0.168 ↓72%'; $('cs-status').style.color = 'var(--green)'; }
    }, 7200);

    State.setTimeout(function () {
        explain('✓ 演示完成：缓存优化要的是「字节级一致性」而非逻辑等价。监控基线 —— 整体命中率 > 70%、Fork 命中率 > 85%，命中率突降往往是 system prompt 频繁变化', 'success');
        codeHL([2, 2]);
        if ($('cs-status')) { $('cs-status').innerHTML = "<span style='color:var(--green)'>三维度协同，最大化 prompt cache 命中面积</span>"; }
        State.setRunning(mod, false);
    }, 8800);
};

/* ═══════════════════════ 006 Plan 模式与计划验证 ═══════════════════════ */
S.planMode = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 📐 Plan 模式：先想后做 =====', 'info');
    explain('Plan 模式把 Agent 行为分为只读探索（规划）与可写执行（实施）两阶段。规划阶段不产生任何副作用，纠正方向性错误的代价几乎为零，配验证智能体审查计划', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">📐 只读探索 → 审批 → 可写执行 → 独立验证</div>
                <div id="pm-modes" style="display:flex;gap:8px;align-items:stretch;margin-bottom:10px">
                    <div id="pm-plan" style="flex:1;padding:10px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;transition:all 0.5s">
                        <div style="font-size:11px;font-weight:bold;color:var(--text-dim)">🔍 Plan 模式（只读）</div>
                        <div id="pm-plan-tools" style="font-size:9px;color:var(--text-muted);margin-top:6px;line-height:1.6">允许：Read · Grep · Glob<br>禁止：Edit · Write · Bash</div>
                    </div>
                    <div id="pm-gate" style="width:60px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:9px;color:var(--text-muted)">
                        <div id="pm-gate-icon" style="font-size:20px">🔒</div><div id="pm-gate-txt">待审批</div>
                    </div>
                    <div id="pm-exec" style="flex:1;padding:10px;background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:8px;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:11px;font-weight:bold;color:var(--text-dim)">✏️ Execute 模式（可写）</div>
                        <div id="pm-exec-tools" style="font-size:9px;color:var(--text-muted);margin-top:6px;line-height:1.6">恢复原模式后<br>Edit · Write · Bash 解禁</div>
                    </div>
                </div>
                <div id="pm-steps" style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:10px">
                    <div id="pm-s0" style="font-size:8px;padding:5px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;color:var(--text-muted);transition:all 0.4s">1 探索理解</div>
                    <div id="pm-s1" style="font-size:8px;padding:5px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;color:var(--text-muted);transition:all 0.4s">2 识别模式</div>
                    <div id="pm-s2" style="font-size:8px;padding:5px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;color:var(--text-muted);transition:all 0.4s">3 比较权衡</div>
                    <div id="pm-s3" style="font-size:8px;padding:5px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;color:var(--text-muted);transition:all 0.4s">4 澄清提问</div>
                    <div id="pm-s4" style="font-size:8px;padding:5px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;color:var(--text-muted);transition:all 0.4s">5 设计策略</div>
                    <div id="pm-s5" style="font-size:8px;padding:5px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;color:var(--text-muted);transition:all 0.4s">6 呈现计划</div>
                </div>
                <div id="pm-status" style="padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;font-size:10px;color:var(--text-muted);text-align:center">等待进入 Plan 模式...</div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 进入 Plan 模式：先校验「子 Agent 禁止进入」（否则会阻塞父 Agent 在用户看不见的审批上），保存当前模式到 prePlanMode，再切换为 plan 权限', 'info');
        codeHL([4, 9]);
        if ($('pm-plan')) { $('pm-plan').style.borderColor = 'var(--blue)'; $('pm-plan').style.background = 'rgba(0,229,255,0.08)'; $('pm-plan').style.boxShadow = '0 0 14px rgba(0,229,255,0.3)'; }
        if ($('pm-plan-tools')) $('pm-plan-tools').innerHTML = '允许：<span style="color:var(--green)">Read · Grep · Glob</span><br>禁止：<span style="color:var(--red)">Edit · Write · Bash</span>';
        if ($('pm-status')) { $('pm-status').textContent = "enterPlanMode：prePlanMode='default' → mode='plan'"; $('pm-status').style.color = 'var(--blue)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 只读探索：Plan 模式只能用 Read/Grep/Glob 收集信息，严禁写或改任何文件 —— 像建筑师先画图纸，改图纸比拆墙便宜得多', 'info');
        codeHL([12, 16]);
        ['pm-s0', 'pm-s1', 'pm-s2'].forEach(function (id, i) {
            State.setTimeout(function () { if ($(id)) { $(id).style.color = 'var(--blue)'; $(id).style.borderColor = 'var(--blue)'; $(id).style.background = 'rgba(0,229,255,0.1)'; } }, i * 250);
        });
        if ($('pm-status')) { $('pm-status').textContent = 'Plan 6 步发散阶段：探索 → 识别 → 比较'; $('pm-status').style.color = 'var(--blue)'; }
    }, 2200);

    State.setTimeout(function () {
        explain('③ 收敛到方案：澄清疑问（AskUserQuestion）→ 设计具体实施策略 → 用 ExitPlanMode 呈现计划。这是「理解→发现→比较→澄清→设计→呈现」的认知模型', 'info');
        codeHL([17, 18]);
        ['pm-s3', 'pm-s4', 'pm-s5'].forEach(function (id, i) {
            State.setTimeout(function () { if ($(id)) { $(id).style.color = 'var(--yellow)'; $(id).style.borderColor = 'var(--yellow)'; $(id).style.background = 'rgba(234,179,8,0.1)'; } }, i * 250);
        });
        if ($('pm-status')) { $('pm-status').textContent = 'Plan 6 步收敛阶段：澄清 → 设计 → 呈现'; $('pm-status').style.color = 'var(--yellow)'; }
    }, 4000);

    State.setTimeout(function () {
        explain('④ 退出 Plan 模式 + 断路器防御：读回 prePlanMode 恢复原模式，但若原模式是 auto 而 auto gate 已关（断路器触发），则回退到 default，防止绕过新激活的安全限制', 'warn');
        codeHL([19, 24]);
        if ($('pm-gate-icon')) $('pm-gate-icon').textContent = '🔓';
        if ($('pm-gate-txt')) { $('pm-gate-txt').textContent = '已审批'; $('pm-gate-txt').style.color = 'var(--green)'; }
        if ($('pm-exec')) { $('pm-exec').style.opacity = '1'; $('pm-exec').style.borderStyle = 'solid'; $('pm-exec').style.borderColor = 'var(--green)'; $('pm-exec').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('pm-plan')) $('pm-plan').style.boxShadow = 'none';
        if ($('pm-status')) { $('pm-status').textContent = 'exitPlanMode：恢复模式（auto 关则回退 default）'; $('pm-status').style.color = 'var(--green)'; }
    }, 5800);

    State.setTimeout(function () {
        explain('⑤ 计划验证：registerPlanVerificationHook 必须在 context clear 之后注册（否则被清掉），由独立验证智能体持计划快照对照实施结果 —— 像 code review 的「另一个工程师」', 'info');
        codeHL([26, 27]);
        if ($('pm-exec-tools')) $('pm-exec-tools').innerHTML = '<span style="color:var(--green)">Edit · Write · Bash 解禁</span><br>独立验证 Agent 审查计划';
        if ($('pm-status')) { $('pm-status').textContent = '验证 Agent：合规项 / 偏差项 / 遗漏项'; $('pm-status').style.color = 'var(--green)'; }
    }, 7600);

    State.setTimeout(function () {
        explain('✓ 演示完成：Plan 模式用权限模式切换实现「只读探索 ↔ 可写执行」分离，解决「过早行动」。计划文件三层恢复（直接读/快照/消息历史）确保不丢失，teammate 走 mailbox 审批', 'success');
        codeHL([2, 2]);
        if ($('pm-status')) { $('pm-status').innerHTML = "<span style='color:var(--green)'>Plan-Execute-Verify 循环闭环</span>"; }
        State.setRunning(mod, false);
    }, 9400);
};

/* ═══════════════════════ 007 工作流与调度系统 ═══════════════════════ */
S.workflowSchedule = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== ⏰ 工作流与调度系统 =====', 'info');
    explain('WorkflowTool 把多步骤编排成可复用流程；ScheduleCronTool 用 cron 表达式本地定时触发，配文件锁防重复、Jitter 防惊群；SleepTool 支持后台任务与主动模式', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">⏰ 任务类型装配 → cron 定时调度 → 三大防护</div>
                <div style="font-size:9px;color:var(--text-dim);margin-bottom:4px">📋 按特性开关装配任务类型</div>
                <div id="ws-tasks" style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:10px">
                    <div id="ws-t0" style="font-size:8px;padding:5px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;color:var(--text-muted);transition:all 0.4s">local_bash</div>
                    <div id="ws-t1" style="font-size:8px;padding:5px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;color:var(--text-muted);transition:all 0.4s">local_agent</div>
                    <div id="ws-t2" style="font-size:8px;padding:5px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;color:var(--text-muted);transition:all 0.4s">remote_agent</div>
                    <div id="ws-t3" style="font-size:8px;padding:5px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;color:var(--text-muted);transition:all 0.4s">workflow🚩</div>
                    <div id="ws-t4" style="font-size:8px;padding:5px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;color:var(--text-muted);transition:all 0.4s">monitor🚩</div>
                    <div id="ws-t5" style="font-size:8px;padding:5px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;color:var(--text-muted);transition:all 0.4s">dream</div>
                </div>
                <div id="ws-cron" style="background:rgba(0,0,0,0.3);border-radius:6px;padding:8px;margin-bottom:10px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">scheduled_tasks.json 等待写入...</div>
                <div style="font-size:9px;color:var(--text-dim);margin-bottom:4px">🛡️ CronScheduler 三大防护</div>
                <div id="ws-guards" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">
                    <div id="ws-g0" style="padding:6px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:5px;font-size:8px;color:var(--text-muted);transition:all 0.4s">🔒 文件锁<br>防重复触发</div>
                    <div id="ws-g1" style="padding:6px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:5px;font-size:8px;color:var(--text-muted);transition:all 0.4s">🎲 Jitter<br>防惊群</div>
                    <div id="ws-g2" style="padding:6px;text-align:center;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:5px;font-size:8px;color:var(--text-muted);transition:all 0.4s">🔔 错过检测<br>补报过期</div>
                </div>
                <div id="ws-status" style="margin-top:10px;padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;font-size:10px;color:var(--text-muted);text-align:center">等待任务装配...</div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① getAllTasks 装配任务类型：本地 shell/agent、远程 agent、dream 始终在列；WorkflowTool 受 WORKFLOW_SCRIPTS 门控、MonitorMcp 受 MONITOR_TOOL 门控（🚩）', 'info');
        codeHL([5, 8]);
        ['ws-t0', 'ws-t1', 'ws-t2', 'ws-t5'].forEach(function (id, i) {
            State.setTimeout(function () { if ($(id)) { $(id).style.color = 'var(--green)'; $(id).style.borderColor = 'var(--green)'; $(id).style.background = 'rgba(34,197,94,0.1)'; } }, i * 180);
        });
        if ($('ws-status')) { $('ws-status').textContent = '6 种 TaskType，4 种始终可用'; $('ws-status').style.color = 'var(--blue)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 特性开关门控：feature(WORKFLOW_SCRIPTS) 才推入 LocalWorkflowTask，feature(MONITOR_TOOL) 才推入 MonitorMcpTask —— 工作流把多步骤编排成可复用流程', 'info');
        codeHL([11, 16]);
        if ($('ws-t3')) { $('ws-t3').style.color = 'var(--yellow)'; $('ws-t3').style.borderColor = 'var(--yellow)'; $('ws-t3').style.background = 'rgba(234,179,8,0.1)'; }
        if ($('ws-t4')) { $('ws-t4').style.color = 'var(--yellow)'; $('ws-t4').style.borderColor = 'var(--yellow)'; $('ws-t4').style.background = 'rgba(234,179,8,0.1)'; }
        if ($('ws-status')) { $('ws-status').textContent = '特性开关装配：WorkflowTool + MonitorMcp'; $('ws-status').style.color = 'var(--yellow)'; }
    }, 2400);

    State.setTimeout(function () {
        explain('③ ScheduleCronTool 写入 .claude/scheduled_tasks.json：cron 表达式 "0 * * * *" 每小时触发。recurring=true 重复触发、7 天自动过期；one-shot 触发一次即删', 'info');
        codeHL([19, 21]);
        if ($('ws-cron')) $('ws-cron').innerHTML = '{ id:"a1b2c3d4",<br>&nbsp;&nbsp;cron:"0 * * * *",<br>&nbsp;&nbsp;prompt:"check deploy status",<br>&nbsp;&nbsp;recurring:<span style="color:var(--green)">true</span>, durable:true }';
        if ($('ws-status')) { $('ws-status').textContent = '定时任务持久化到磁盘'; $('ws-status').style.color = 'var(--green)'; }
    }, 4200);

    State.setTimeout(function () {
        explain('④ CronScheduler 三大防护：① 文件锁确保多个 Claude 会话不重复触发同一 on-disk 任务（owner 崩溃则接管）；② Jitter 给触发加确定性延迟，把整点峰值打散（≤15min）', 'info');
        codeHL([24, 28]);
        if ($('ws-g0')) { $('ws-g0').style.color = 'var(--green)'; $('ws-g0').style.borderColor = 'var(--green)'; $('ws-g0').style.background = 'rgba(34,197,94,0.1)'; }
        if ($('ws-g1')) { $('ws-g1').style.color = 'var(--green)'; $('ws-g1').style.borderColor = 'var(--green)'; $('ws-g1').style.background = 'rgba(34,197,94,0.1)'; }
        if ($('ws-cron')) flyBall($('ws-cron'), { dir: 'l2r', label: 'tick', color: 'var(--blue)', dur: '1s' });
        if ($('ws-status')) { $('ws-status').textContent = '文件锁防重复 + Jitter 防惊群效应'; $('ws-status').style.color = 'var(--green)'; }
    }, 6000);

    State.setTimeout(function () {
        explain('⑤ ③ 错过检测：启动时补报已过期任务。SleepTool 让 Agent 后台暂停等待（轮询部署/限速适配）期间不耗 token；RemoteTriggerTool 由 CI/监控远程触发 run', 'info');
        codeHL([28, 29]);
        if ($('ws-g2')) { $('ws-g2').style.color = 'var(--green)'; $('ws-g2').style.borderColor = 'var(--green)'; $('ws-g2').style.background = 'rgba(34,197,94,0.1)'; }
        if ($('ws-status')) { $('ws-status').textContent = '错过检测 + SleepTool + RemoteTrigger'; $('ws-status').style.color = 'var(--green)'; }
    }, 7800);

    State.setTimeout(function () {
        explain('✓ 演示完成：工作流串多步骤、调度系统用 cron 定时驱动，三大防护让分布式定时健壮可靠。「触发→规划→执行」是 Agent 驱动自动化的核心范式（CI 失败→Plan→修复）', 'success');
        codeHL([2, 2]);
        if ($('ws-status')) { $('ws-status').innerHTML = "<span style='color:var(--green)'>时间驱动 + 多步骤自动化闭环</span>"; }
        State.setRunning(mod, false);
    }, 9400);
};

})(window.Simulators);
