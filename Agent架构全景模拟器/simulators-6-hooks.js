/**
 * 模块六 · 钩子系统 (hooks) —— 动画模拟器
 * 知识点: hookTypes / lifecycleEvents / hookResponse / hookSecurity
 *
 * 画机制本身（不靠装饰性 flyBall 充数）：
 *   - hookTypes：五种钩子类型卡片 + 责任链按优先级依次处理，任一返回 block 即短路
 *   - lifecycleEvents：26 个事件按七大类分组挂载，一次执行循环逐类点亮挂载点
 *   - hookResponse：钩子 JSON 协议（decision/reason/updatedInput/additionalContext）拦截改写
 *   - hookSecurity：三层安全门禁（全局禁用→工作区信任→仅托管）+ 进程隔离 + 10 秒超时
 * 每步用 codeHL 点亮 codes/code-6-hooks.js 对应物理行（行号不越界）。
 * 素材来源：claude-code-analysis-main/src/{schemas,types,utils,entrypoints} + claude-code-book 第 8 章。
 */
(function (S) {

/* ═══════════════════════ 001 五种钩子类型与执行模型 ═══════════════════════ */
S.hookTypes = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🪝 五种钩子类型与执行模型 =====', 'info');
    explain('钩子让用户不改源码就在生命周期节点注入逻辑：观察者模式（多钩子监听同一事件）+ 责任链模式（按优先级依次处理，任一可阻断信号传播）', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:8px;font-weight:bold">🪝 五种钩子类型能力图谱</div>
                <div id="ht-cards" style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:12px">
                    <div id="ht-c0" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;opacity:0.25;transition:all 0.5s">
                        <div style="font-size:18px">🐚</div><div style="font-size:10px;color:var(--text-dim);margin-top:3px;font-weight:bold">Command</div><div style="font-size:9px;color:var(--text-muted);margin-top:2px">Shell 命令</div>
                    </div>
                    <div id="ht-c1" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;opacity:0.25;transition:all 0.5s">
                        <div style="font-size:18px">🧠</div><div style="font-size:10px;color:var(--text-dim);margin-top:3px;font-weight:bold">Prompt</div><div style="font-size:9px;color:var(--text-muted);margin-top:2px">LLM 单步</div>
                    </div>
                    <div id="ht-c2" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;opacity:0.25;transition:all 0.5s">
                        <div style="font-size:18px">🤖</div><div style="font-size:10px;color:var(--text-dim);margin-top:3px;font-weight:bold">Agent</div><div style="font-size:9px;color:var(--text-muted);margin-top:2px">LLM 多步</div>
                    </div>
                    <div id="ht-c3" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;opacity:0.25;transition:all 0.5s">
                        <div style="font-size:18px">🌐</div><div style="font-size:10px;color:var(--text-dim);margin-top:3px;font-weight:bold">HTTP</div><div style="font-size:9px;color:var(--text-muted);margin-top:2px">远程端点</div>
                    </div>
                    <div id="ht-c4" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;opacity:0.25;transition:all 0.5s">
                        <div style="font-size:18px">⚡</div><div style="font-size:10px;color:var(--text-dim);margin-top:3px;font-weight:bold">Function</div><div style="font-size:9px;color:var(--text-muted);margin-top:2px">TS 回调·不可持久化</div>
                    </div>
                </div>
                <div style="text-align:center;font-size:11px;color:var(--purple);margin-bottom:6px">📡 PreToolUse 事件信号 → 责任链按优先级依次处理</div>
                <div id="ht-chain" style="display:flex;align-items:center;gap:4px;margin-bottom:8px">
                    <div id="ht-evt" style="min-width:74px;text-align:center;padding:8px;background:rgba(168,85,247,0.1);border:1px solid var(--purple);border-radius:8px;font-size:10px;color:var(--purple)">📡 事件<br>PreToolUse</div>
                    <div style="color:var(--text-muted)">▶</div>
                    <div id="ht-h0" style="flex:1;text-align:center;padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;transition:all 0.4s"><div style="font-size:10px;color:var(--text-dim);font-weight:bold">钩子A · user</div><div id="ht-h0s" style="font-size:9px;color:var(--text-muted);margin-top:3px">待处理</div></div>
                    <div style="color:var(--text-muted)">▶</div>
                    <div id="ht-h1" style="flex:1;text-align:center;padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;transition:all 0.4s"><div style="font-size:10px;color:var(--text-dim);font-weight:bold">钩子B · project</div><div id="ht-h1s" style="font-size:9px;color:var(--text-muted);margin-top:3px">待处理</div></div>
                    <div style="color:var(--text-muted)">▶</div>
                    <div id="ht-h2" style="flex:1;text-align:center;padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;transition:all 0.4s"><div style="font-size:10px;color:var(--text-dim);font-weight:bold">钩子C · local</div><div id="ht-h2s" style="font-size:9px;color:var(--text-muted);margin-top:3px">待处理</div></div>
                </div>
                <div id="ht-track" style="position:relative;height:22px;background:rgba(0,0,0,0.25);border-radius:11px;margin-bottom:8px"></div>
                <div id="ht-status" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center;font-family:var(--mono)">准备收集监听 PreToolUse 的钩子...</div>
            </div>`;
    }

    var typeColors = ['var(--blue)', 'var(--green)', 'var(--yellow)', 'var(--purple)', 'var(--pink)'];
    function lightCard(i) {
        var el = $('ht-c' + i);
        if (el) { el.style.opacity = '1'; el.style.borderColor = typeColors[i]; el.style.background = 'rgba(255,255,255,0.04)'; }
    }

    // ① 四种可持久化钩子类型
    State.setTimeout(function () {
        explain('① 四种可持久化钩子（写进 settings.json，以 type 字段判别）：Command 执行 Shell、Prompt 调小模型评估、Agent 多步验证、HTTP POST 到远程端点', 'info');
        codeHL([5, 9]);
        lightCard(0); lightCard(1); lightCard(2); lightCard(3);
        if ($('ht-status')) $('ht-status').textContent = '四种钩子声明完成：command / prompt / agent / http';
    }, 600);

    // ② 第五种 Function 钩子
    State.setTimeout(function () {
        explain('② 第五种 Function 钩子只活在运行时：它是 TS 回调函数引用，无法序列化为 JSON 配置，故不可持久化（声明式配置 vs 命令式代码的边界）', 'info');
        codeHL(10);
        lightCard(4);
        if ($('ht-status')) $('ht-status').textContent = 'Function 钩子：内存中的 TS 回调，生命周期与会话绑定';
    }, 1700);

    // ③ 观察者：收集匹配钩子
    State.setTimeout(function () {
        explain('③ 观察者模式：事件触发后 getMatchingHooks 收集所有监听 PreToolUse 的钩子。核心引擎只管「发信号」，根本不知道有谁在监听', 'info');
        codeHL(14);
        if ($('ht-evt')) $('ht-evt').style.boxShadow = '0 0 14px rgba(168,85,247,0.5)';
        ['ht-h0', 'ht-h1', 'ht-h2'].forEach(function (id) { if ($(id)) $(id).style.borderColor = 'var(--purple)'; });
        if ($('ht-status')) $('ht-status').textContent = '收集到 3 个监听钩子：A(user) / B(project) / C(local)';
    }, 2900);

    // ④ 按优先级排序
    State.setTimeout(function () {
        explain('④ sortMatchersByPriority 按来源排序：userSettings > projectSettings > localSettings > plugin。用户全局设置优先级最高（用户主权原则）', 'info');
        codeHL(15);
        if ($('ht-status')) $('ht-status').innerHTML = '排序后执行顺序：<span style="color:var(--green)">A → B → C</span>（高 → 低）';
    }, 4100);

    // ⑤ 责任链：A 放行
    State.setTimeout(function () {
        explain('⑤ 责任链逐个处理：钩子A（审计日志）返回 approve → 信号继续向下传播', 'info');
        codeHL([16, 17]);
        flyBall($('ht-track'), { dir: 'l2r', label: '信号', color: 'var(--blue)', dur: '0.9s' });
        var h = $('ht-h0'), s = $('ht-h0s');
        if (h) { h.style.borderColor = 'var(--green)'; h.style.background = 'rgba(34,197,94,0.1)'; }
        if (s) { s.textContent = '✓ approve'; s.style.color = 'var(--green)'; }
        if ($('ht-status')) $('ht-status').textContent = '① 钩子A approve → 放行，传给钩子B';
    }, 5300);

    // ⑥ 责任链：B 阻断 → 短路
    State.setTimeout(function () {
        explain('⑥ 钩子B（安全检查）返回 decision:"block" → 信号传播被截断，立即返回 blocking。这就是责任链「任一可阻断」的威力', 'error');
        codeHL([18, 19]);
        flyBall($('ht-track'), { dir: 'l2r', label: '✗', color: 'var(--red)', dur: '0.7s' });
        var h = $('ht-h1'), s = $('ht-h1s');
        if (h) { h.style.borderColor = 'var(--red)'; h.style.background = 'rgba(239,68,68,0.12)'; h.style.boxShadow = '0 0 14px rgba(239,68,68,0.4)'; }
        if (s) { s.textContent = '✗ block'; s.style.color = 'var(--red)'; }
        // 钩子C 被短路，灰掉
        State.setTimeout(function () {
            var hc = $('ht-h2'), sc = $('ht-h2s');
            if (hc) { hc.style.opacity = '0.35'; hc.style.borderColor = 'var(--border)'; }
            if (sc) { sc.textContent = '已短路'; sc.style.color = 'var(--text-muted)'; }
        }, 500);
        if ($('ht-status')) $('ht-status').innerHTML = '② 钩子B <span style="color:var(--red)">block</span> → 短路，钩子C 不再执行';
    }, 6600);

    // ⑦ 收尾
    State.setTimeout(function () {
        explain('🔑 核心洞察：核心执行引擎无需了解任何扩展逻辑 → 核心系统与用户自定义逻辑彻底解耦', 'info');
        codeHL(24);
        explain('✓ 演示完成：五种钩子类型 + 观察者收集 + 责任链按优先级处理，任一钩子可阻断', 'success');
        State.setRunning(mod, false);
    }, 8000);
};

/* ═══════════════════════ 002 26 个生命周期事件 ═══════════════════════ */
S.lifecycleEvents = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔄 26 个生命周期事件 =====', 'info');
    explain('HOOK_EVENTS 数组定义 26 个挂载点，覆盖工具调用/用户交互/会话管理/子代理/压缩/权限/配置变更。把一次执行循环想象成流水线，每个工位都装了传感器', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:8px;font-weight:bold">🏭 Agent 执行流水线 · 26 个生命周期挂载点</div>
                <div id="le-lanes" style="display:flex;flex-direction:column;gap:6px">
                    <div id="le-l0" style="padding:7px 8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-left:3px solid var(--border);border-radius:0 6px 6px 0;transition:all 0.4s">
                        <span style="font-size:10px;color:var(--text-dim);font-weight:bold">🔧 工具调用</span>
                        <span id="le-l0e" style="font-size:9px;color:var(--text-muted);font-family:var(--mono);margin-left:6px">PreToolUse · PostToolUse · PostToolUseFailure</span>
                    </div>
                    <div id="le-l1" style="padding:7px 8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-left:3px solid var(--border);border-radius:0 6px 6px 0;transition:all 0.4s">
                        <span style="font-size:10px;color:var(--text-dim);font-weight:bold">💬 用户交互</span>
                        <span id="le-l1e" style="font-size:9px;color:var(--text-muted);font-family:var(--mono);margin-left:6px">UserPromptSubmit · Notification</span>
                    </div>
                    <div id="le-l2" style="padding:7px 8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-left:3px solid var(--border);border-radius:0 6px 6px 0;transition:all 0.4s">
                        <span style="font-size:10px;color:var(--text-dim);font-weight:bold">📅 会话管理</span>
                        <span id="le-l2e" style="font-size:9px;color:var(--text-muted);font-family:var(--mono);margin-left:6px">SessionStart · SessionEnd · Stop · StopFailure</span>
                    </div>
                    <div id="le-l3" style="padding:7px 8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-left:3px solid var(--border);border-radius:0 6px 6px 0;transition:all 0.4s">
                        <span style="font-size:10px;color:var(--text-dim);font-weight:bold">🤖 子代理 / 压缩</span>
                        <span id="le-l3e" style="font-size:9px;color:var(--text-muted);font-family:var(--mono);margin-left:6px">SubagentStart/Stop · PreCompact · PostCompact</span>
                    </div>
                    <div id="le-l4" style="padding:7px 8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-left:3px solid var(--border);border-radius:0 6px 6px 0;transition:all 0.4s">
                        <span style="font-size:10px;color:var(--text-dim);font-weight:bold">🛡️ 权限 / 配置 / 环境</span>
                        <span id="le-l4e" style="font-size:9px;color:var(--text-muted);font-family:var(--mono);margin-left:6px">PermissionRequest/Denied · ConfigChange · Cwd/FileChanged · …</span>
                    </div>
                </div>
                <div id="le-meter" style="margin-top:10px;display:flex;align-items:center;gap:8px">
                    <span style="font-size:10px;color:var(--text-dim)">已点亮挂载点</span>
                    <div style="flex:1;height:14px;background:rgba(255,255,255,0.06);border-radius:7px;overflow:hidden"><div id="le-bar" style="height:100%;width:0%;background:linear-gradient(90deg,var(--blue),var(--green));transition:width 0.6s"></div></div>
                    <span id="le-count" style="font-size:11px;color:var(--blue);font-family:var(--mono);min-width:48px;text-align:right">0 / 26</span>
                </div>
                <div id="le-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center">请求进入流水线，逐工位触发事件...</div>
            </div>`;
    }

    function lightLane(i, color) {
        var el = $('le-l' + i), ev = $('le-l' + i + 'e');
        if (el) { el.style.borderColor = color; el.style.borderLeftColor = color; el.style.background = 'rgba(255,255,255,0.04)'; el.style.boxShadow = '0 0 12px rgba(0,0,0,0.3)'; }
        if (ev) ev.style.color = color;
    }
    function setMeter(n) {
        if ($('le-bar')) $('le-bar').style.width = Math.round(n / 26 * 100) + '%';
        if ($('le-count')) $('le-count').textContent = n + ' / 26';
    }

    // ① HOOK_EVENTS 数组
    State.setTimeout(function () {
        explain('① SDK 核心类型模块导出 HOOK_EVENTS 常量数组，把 26 个事件集中声明，按功能可分为七大类挂载点', 'info');
        codeHL(2);
        if ($('le-status')) $('le-status').textContent = 'HOOK_EVENTS 数组加载完成，开始逐类点亮挂载点';
    }, 600);

    // ② 工具调用三明治
    State.setTimeout(function () {
        explain('② 工具调用「三明治」：PreToolUse 执行前拦截（可阻断/改写输入）、PostToolUse 成功后审计、PostToolUseFailure 失败兜底', 'info');
        codeHL([3, 5]);
        lightLane(0, 'var(--yellow)');
        flyBall($('le-l0'), { dir: 'l2r', label: 'tool', color: 'var(--yellow)', dur: '0.9s' });
        setMeter(3);
        if ($('le-status')) $('le-status').textContent = '🔧 工具调用层 3 个事件点亮（使用频率最高）';
    }, 1700);

    // ③ 用户交互
    State.setTimeout(function () {
        explain('③ 用户交互层：UserPromptSubmit 可改写/阻止用户消息（退出码 2 擦除原始提示）、Notification 通知集成', 'info');
        codeHL([6, 9]);
        lightLane(1, 'var(--blue)');
        setMeter(5);
        if ($('le-status')) $('le-status').textContent = '💬 用户交互层 2 个事件点亮';
    }, 2900);

    // ④ 会话管理
    State.setTimeout(function () {
        explain('④ 会话管理层：SessionStart 注入上下文（阻断被忽略，优雅降级）、SessionEnd 清理（超时仅 1500ms）、Stop 强制模型继续、StopFailure 上报', 'info');
        codeHL([6, 13]);
        lightLane(2, 'var(--purple)');
        setMeter(9);
        if ($('le-status')) $('le-status').textContent = '📅 会话管理层 4 个事件点亮';
    }, 4100);

    // ⑤ 子代理 + 压缩
    State.setTimeout(function () {
        explain('⑤ 子代理层 SubagentStart/Stop 监控委派、压缩层 PreCompact 自定义压缩指令（可阻断）/PostCompact 检查摘要质量', 'info');
        codeHL([12, 15]);
        lightLane(3, 'var(--green)');
        flyBall($('le-l3'), { dir: 'l2r', label: 'sub', color: 'var(--green)', dur: '0.9s' });
        setMeter(13);
        if ($('le-status')) $('le-status').textContent = '🤖 子代理 / 压缩层 4 个事件点亮';
    }, 5300);

    // ⑥ 权限/配置/环境/其余
    State.setTimeout(function () {
        explain('⑥ 其余事件：权限(PermissionRequest/Denied)、配置(ConfigChange 可阻断)、环境(Cwd/FileChanged)、MCP(Elicitation)、任务(TaskCreated/Completed)等共 13 个', 'info');
        codeHL([14, 30]);
        lightLane(4, 'var(--pink)');
        setMeter(26);
        if ($('le-status')) $('le-status').innerHTML = '🛡️ 权限/配置/环境/其余 13 个事件点亮 → <span style="color:var(--green)">26 / 26 全覆盖</span>';
    }, 6500);

    // ⑦ 收尾
    State.setTimeout(function () {
        explain('💡 选挂载点口诀：拦截改写选 PreToolUse、注入上下文选 SessionStart/UserPromptSubmit、质量把关选 Stop、审计上报选 PostToolUse', 'info');
        codeHL(31);
        explain('✓ 演示完成：26 个生命周期事件按七大类挂载，覆盖 Agent 运行的每个关键时刻', 'success');
        State.setRunning(mod, false);
    }, 8000);
};

/* ═══════════════════════ 003 钩子响应协议 ═══════════════════════ */
S.hookResponse = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📜 钩子响应协议 =====', 'info');
    explain('钩子输出不是纯文本，而是结构化 JSON 协议：含 outcome / decision / reason / updatedInput / additionalContext，能拦截、改写输入、注入上下文', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:8px;font-weight:bold">📜 钩子 JSON 响应协议 — 双通道控制</div>
                <div style="display:flex;align-items:stretch;gap:8px;margin-bottom:10px">
                    <div id="hr-call" style="flex:1;padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;transition:all 0.4s">
                        <div style="font-size:10px;color:var(--yellow);font-weight:bold;margin-bottom:4px">📦 工具调用输入</div>
                        <div id="hr-input" style="font-family:var(--mono);font-size:9px;color:var(--text-dim);line-height:1.5">Bash { command:<br>&nbsp;&nbsp;"rm -rf build" }</div>
                    </div>
                    <div style="display:flex;align-items:center;color:var(--text-muted);font-size:14px">🪝</div>
                    <div id="hr-hook" style="flex:1.4;padding:8px;background:rgba(0,0,0,0.3);border:1px dashed var(--purple);border-radius:6px;transition:all 0.4s">
                        <div style="font-size:10px;color:var(--purple);font-weight:bold;margin-bottom:4px">📤 钩子输出 JSON</div>
                        <div id="hr-json" style="font-family:var(--mono);font-size:9px;color:var(--text-muted);line-height:1.5">等待钩子返回结构化响应...</div>
                    </div>
                </div>
                <div id="hr-fields" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px">
                    <div id="hr-f0" style="padding:6px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;text-align:center;opacity:0.3;transition:all 0.4s"><div style="font-size:10px;color:var(--text-dim);font-weight:bold">decision</div><div style="font-size:8px;color:var(--text-muted)">approve/block</div></div>
                    <div id="hr-f1" style="padding:6px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;text-align:center;opacity:0.3;transition:all 0.4s"><div style="font-size:10px;color:var(--text-dim);font-weight:bold">reason</div><div style="font-size:8px;color:var(--text-muted)">阻止原因</div></div>
                    <div id="hr-f2" style="padding:6px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;text-align:center;opacity:0.3;transition:all 0.4s"><div style="font-size:10px;color:var(--text-dim);font-weight:bold">updatedInput</div><div style="font-size:8px;color:var(--text-muted)">改写输入</div></div>
                    <div id="hr-f3" style="padding:6px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;text-align:center;opacity:0.3;transition:all 0.4s"><div style="font-size:10px;color:var(--text-dim);font-weight:bold">addContext</div><div style="font-size:8px;color:var(--text-muted)">注入上下文</div></div>
                </div>
                <div id="hr-outcome" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center;font-family:var(--mono)">outcome: 待定</div>
            </div>`;
    }

    function lightField(i, color) {
        var el = $('hr-f' + i);
        if (el) { el.style.opacity = '1'; el.style.borderColor = color; el.style.background = 'rgba(255,255,255,0.05)'; }
    }

    // ① 协议结构
    State.setTimeout(function () {
        explain('① 为什么是 JSON 而非文本？钩子要精确表达「允许/阻止」「改输入/注上下文」——纯文本无法表达结构化意图。双通道：JSON 控制 + stdout 日志', 'info');
        codeHL([3, 9]);
        if ($('hr-json')) $('hr-json').innerHTML = '<span style="color:var(--text-muted)">{ continue, decision,<br>&nbsp;&nbsp;reason, hookSpecificOutput }</span>';
        if ($('hr-outcome')) $('hr-outcome').textContent = 'outcome: 解析 JSON 协议中...';
    }, 600);

    // ② decision:block 拦截
    State.setTimeout(function () {
        explain('② decision 顶层决策：钩子返回 {"decision":"block","reason":...} → 工具调用被拦截，reason 展示给模型。遵循「默认放行，显式阻止」', 'warn');
        codeHL([7, 8]);
        lightField(0, 'var(--red)'); lightField(1, 'var(--yellow)');
        flyBall($('hr-hook'), { dir: 'r2l', label: 'block', color: 'var(--red)', dur: '0.8s' });
        if ($('hr-json')) $('hr-json').innerHTML = '<span style="color:var(--red)">{ "decision": "block",<br>&nbsp;&nbsp;"reason": "build/ 受保护" }</span>';
        if ($('hr-call')) { $('hr-call').style.borderColor = 'var(--red)'; $('hr-call').style.background = 'rgba(239,68,68,0.1)'; }
        if ($('hr-outcome')) $('hr-outcome').innerHTML = 'outcome: <span style="color:var(--red)">blocking</span> — 工具调用被拦截';
    }, 1800);

    // ③ updatedInput 改写
    State.setTimeout(function () {
        explain('③ updatedInput（PreToolUse 特定字段）：不改用户意图，但改写实际发给工具的参数。如自动加 --dry-run 前缀增强安全（遵循透明原则，勿滥用）', 'info');
        codeHL([16, 17]);
        lightField(2, 'var(--blue)');
        flyBall($('hr-hook'), { dir: 'r2l', label: 'rewrite', color: 'var(--blue)', dur: '0.8s' });
        if ($('hr-input')) $('hr-input').innerHTML = 'Bash { command:<br>&nbsp;&nbsp;<span style="color:var(--green)">"rm -rf build --dry-run"</span> }';
        if ($('hr-call')) { $('hr-call').style.borderColor = 'var(--blue)'; $('hr-call').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('hr-outcome')) $('hr-outcome').innerHTML = 'outcome: success — <span style="color:var(--blue)">输入已被 updatedInput 改写</span>';
    }, 3100);

    // ④ additionalContext 注入
    State.setTimeout(function () {
        explain('④ additionalContext：多事件通用字段，把钩子生成的额外信息作为 system reminder 注入模型上下文，保持用户原始输入完整（如 SessionStart 注入项目状态）', 'info');
        codeHL([21, 22]);
        lightField(3, 'var(--green)');
        flyBall($('hr-hook'), { dir: 'r2l', label: '+ctx', color: 'var(--green)', dur: '0.8s' });
        if ($('hr-json')) $('hr-json').innerHTML = '<span style="color:var(--green)">{ hookSpecificOutput: {<br>&nbsp;&nbsp;additionalContext:<br>&nbsp;&nbsp;"当前分支 main" } }</span>';
        if ($('hr-outcome')) $('hr-outcome').innerHTML = 'outcome: success — <span style="color:var(--green)">额外上下文已注入</span>';
    }, 4400);

    // ⑤ outcome 聚合 + 退出码协作
    State.setTimeout(function () {
        explain('⑤ 聚合结果 outcome 四态：success / blocking / non_blocking_error / cancelled。退出码与 JSON 协作：退出码 2 一律阻断、退出码 0 时 JSON decision 优先', 'info');
        codeHL(28);
        if ($('hr-outcome')) $('hr-outcome').innerHTML = 'outcome ∈ { <span style="color:var(--green)">success</span> · <span style="color:var(--red)">blocking</span> · non_blocking_error · cancelled }';
    }, 5700);

    // ⑥ 收尾
    State.setTimeout(function () {
        explain('✓ 演示完成：钩子用结构化 JSON 协议（decision 拦截 / updatedInput 改写 / additionalContext 注入）影响 Agent 决策，这是钩子威力的关键', 'success');
        codeHL(30);
        State.setRunning(mod, false);
    }, 7000);
};

/* ═══════════════════════ 004 钩子配置与三层安全 ═══════════════════════ */
S.hookSecurity = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔒 钩子配置与三层安全 =====', 'info');
    explain('钩子能执行任意命令，必须纵深防御。三层门禁：全局禁用 disableAllHooks → 工作区信任检查 → 仅托管钩子 allowManagedHooksOnly；再叠加进程隔离 + 10 秒超时', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:8px;font-weight:bold">🔒 executeHooks 三层安全门禁（纵深防御）</div>
                <div id="hs-gates" style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px">
                    <div id="hs-g0" style="padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;transition:all 0.4s">
                        <div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:11px;color:var(--text-dim);font-weight:bold">🛑 第 1 层 · 全局禁用 disableAllHooks</span><span id="hs-g0s" style="font-size:10px;color:var(--text-muted)">待检</span></div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:3px">企业策略终极急停：true 则连托管钩子也全禁</div>
                    </div>
                    <div id="hs-g1" style="padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;transition:all 0.4s">
                        <div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:11px;color:var(--text-dim);font-weight:bold">🤝 第 2 层 · 工作区信任检查</span><span id="hs-g1s" style="font-size:10px;color:var(--text-muted)">待检</span></div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:3px">交互模式所有钩子都要求工作区已信任，防第三方仓库供应链攻击</div>
                    </div>
                    <div id="hs-g2" style="padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;transition:all 0.4s">
                        <div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:11px;color:var(--text-dim);font-weight:bold">🏢 第 3 层 · 仅托管 allowManagedHooksOnly</span><span id="hs-g2s" style="font-size:10px;color:var(--text-muted)">待检</span></div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:3px">屏蔽 user/project/local 钩子，只跑企业管理员部署的托管钩子</div>
                    </div>
                </div>
                <div id="hs-run" style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
                    <div id="hs-proc" style="flex:1;padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;text-align:center;transition:all 0.4s"><div style="font-size:16px">📦</div><div style="font-size:9px;color:var(--text-muted);margin-top:2px">独立子进程隔离</div></div>
                    <div id="hs-timer" style="flex:1;padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;text-align:center;transition:all 0.4s"><div style="font-size:16px">⏱️</div><div id="hs-timer-t" style="font-size:9px;color:var(--text-muted);margin-top:2px">10 秒超时保护</div></div>
                </div>
                <div id="hs-track" style="position:relative;height:20px;background:rgba(0,0,0,0.25);border-radius:10px;margin-bottom:8px"></div>
                <div id="hs-status" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center;font-family:var(--mono)">钩子触发，进入安全门禁...</div>
            </div>`;
    }

    function passGate(i, label) {
        var g = $('hs-g' + i), s = $('hs-g' + i + 's');
        if (g) { g.style.borderColor = 'var(--green)'; g.style.background = 'rgba(34,197,94,0.08)'; }
        if (s) { s.textContent = label; s.style.color = 'var(--green)'; }
    }

    // ① 钩子触发进门禁
    State.setTimeout(function () {
        explain('① 钩子配置经六层优先级合并后触发。executeHooks 把全部安全检查串联成门禁，全部通过才执行（先看 SDK 简化模式 CLAUDE_CODE_SIMPLE 直接跳过）', 'info');
        codeHL([2, 4]);
        flyBall($('hs-track'), { dir: 'l2r', label: 'hook', color: 'var(--blue)', dur: '0.9s' });
        if ($('hs-status')) $('hs-status').textContent = '钩子进入 executeHooks，开始三层安全检查';
    }, 600);

    // ② 第一层 全局禁用
    State.setTimeout(function () {
        explain('② 第 1 层 全局禁用：企业策略 disableAllHooks=true 时连托管钩子都禁掉，是终极急停开关（用于紧急安全事件 / 故障排查）。本例为 false → 通过', 'info');
        codeHL([6, 9]);
        passGate(0, '✓ 未禁用');
        if ($('hs-status')) $('hs-status').textContent = '① disableAllHooks=false → 放行，进入信任检查';
    }, 1800);

    // ③ 第二层 工作区信任
    State.setTimeout(function () {
        explain('③ 第 2 层 工作区信任：交互模式下所有钩子都要求工作区已被信任。想象克隆的开源仓库 .claude/settings.json 藏恶意钩子——信任检查是防供应链攻击的关键防线', 'info');
        codeHL([12, 16]);
        passGate(1, '✓ 已信任');
        flyBall($('hs-track'), { dir: 'l2r', label: 'trust', color: 'var(--green)', dur: '0.9s' });
        if ($('hs-status')) $('hs-status').textContent = '② 工作区已信任 → 放行，进入托管模式检查';
    }, 3100);

    // ④ 第三层 仅托管 屏蔽项目钩子
    State.setTimeout(function () {
        explain('④ 第 3 层 仅托管 allowManagedHooksOnly：启用后屏蔽 user/project/local 配置的钩子（getMatchingHooks 内剔除非插件钩子），只跑企业管理员部署的托管钩子', 'warn');
        codeHL([18, 22]);
        passGate(2, '✓ 托管放行');
        // 演示：一个项目级钩子被屏蔽
        if ($('hs-status')) $('hs-status').innerHTML = '③ 仅托管模式：<span style="color:var(--red)">项目钩子被屏蔽</span> / <span style="color:var(--green)">托管钩子放行</span>';
    }, 4400);

    // ⑤ 进程隔离 + 10 秒超时
    State.setTimeout(function () {
        explain('⑤ 通过门禁后并行执行：command 钩子在独立子进程隔离运行，10 秒超时——超时视为「错误」而非「阻塞」，不会卡死 Agent 主循环', 'info');
        codeHL([24, 25]);
        if ($('hs-proc')) { $('hs-proc').style.borderColor = 'var(--purple)'; $('hs-proc').style.background = 'rgba(168,85,247,0.08)'; }
        if ($('hs-timer')) { $('hs-timer').style.borderColor = 'var(--yellow)'; $('hs-timer').style.background = 'rgba(234,179,8,0.08)'; }
        if ($('hs-timer-t')) { $('hs-timer-t').textContent = '⏱️ 10s 超时→错误(非阻塞)'; $('hs-timer-t').style.color = 'var(--yellow)'; }
        flyBall($('hs-track'), { dir: 'l2r', label: '✓ run', color: 'var(--green)', dur: '0.9s' });
        if ($('hs-status')) $('hs-status').innerHTML = '✅ 三层门禁全通过 → <span style="color:var(--green)">独立进程执行，10 秒超时保护</span>';
    }, 5700);

    // ⑥ 收尾
    State.setTimeout(function () {
        explain('🔑 纵深防御：不依赖单一措施，全局禁用 / 信任检查 / 仅托管三道屏障逐层收紧，配合进程隔离与超时，安全运行第三方与项目钩子', 'info');
        codeHL([28, 30]);
        explain('✓ 演示完成：三层安全门禁 + 进程隔离 + 10 秒超时，钩子在受控边界内执行', 'success');
        State.setRunning(mod, false);
    }, 7100);
};

})(window.Simulators);
