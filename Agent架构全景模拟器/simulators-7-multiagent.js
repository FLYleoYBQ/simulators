/**
 * 模块七 · 子智能体与协调 (multiagent) —— 动画模拟器
 * 知识点: agentTool / builtinAgents / forkMode / agentIsolation /
 *         coordinatorArch / workerAllocation / coordinatorVsFork
 *
 * 画机制本身（做精）：
 *   - agentTool：父 Agent 派子 Agent，子任务独立跑完，结果摘要回灌父级
 *   - builtinAgents：四种内置 Agent（探索/规划/执行/验证）分两层逐项点亮
 *   - forkMode：父上下文「字节级复制」给多个并行子 agent，继承 renderedSystemPrompt
 *               命中 prompt cache（token 条对比），含递归 Fork 深度防护（做最精）
 *   - agentIsolation：全局禁止列表 + 三层过滤裁剪子 Agent 工具
 *   - coordinatorArch：协调器只编排不执行，双重门控派发 Worker 并行领任务回报
 *   - workerAllocation：Worker 工具集 + 四种寻址 + mailbox/Scratchpad 协作空间
 *   - coordinatorVsFork：Fork(同质并行) vs Coordinator(异质编排) + 故障恢复
 * 每步用 codeHL 点亮 codes/code-7-multiagent.js 对应行（行号不越界）。
 * 素材来源：claude-code-analysis-main/src/tools/AgentTool + src/coordinator
 *           + src/constants/tools.ts + claude-code-book 第 9、10 章。
 */
(function (S) {

/* ═══════════════════════ 001 AgentTool 架构 ═══════════════════════ */
S.agentTool = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🧩 AgentTool 架构：Agent 调用 Agent =====', 'info');
    explain('AgentTool 实现递归组合：主 Agent 把子任务委派给专门的子 Agent，子任务独立跑完，结果摘要回灌父级', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:12px;font-weight:bold">🧩 父 Agent 派发子任务 → 子 Agent 独立执行 → 摘要回灌</div>
                <div style="display:flex;align-items:stretch;gap:8px">
                    <div id="at-parent" style="flex:1;background:rgba(0,229,255,0.06);border:1px solid var(--blue);border-radius:8px;padding:10px;transition:all 0.4s">
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:6px">🧠 父 Agent（主循环）</div>
                        <div style="font-size:9px;color:var(--text-muted);line-height:1.6">遇到复杂任务<br>「重构 auth 模块」</div>
                        <div id="at-parent-state" style="margin-top:8px;font-size:9px;color:var(--text-dim);padding:4px 6px;background:rgba(0,0,0,0.3);border-radius:4px">空闲</div>
                    </div>
                    <div id="at-pipe" style="width:130px;position:relative;display:flex;flex-direction:column;justify-content:center">
                        <div id="at-track" style="position:relative;height:26px;background:rgba(0,0,0,0.25);border-radius:13px;margin-bottom:6px"></div>
                        <div style="text-align:center;font-size:8px;color:var(--text-muted)">AgentTool.call()</div>
                        <div id="at-track2" style="position:relative;height:26px;background:rgba(0,0,0,0.25);border-radius:13px;margin-top:6px"></div>
                    </div>
                    <div id="at-child" style="flex:1;background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:8px;padding:10px;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:6px">🤖 子 Agent（独立会话）</div>
                        <div id="at-child-tools" style="font-size:9px;color:var(--text-muted);line-height:1.6">等待派发...</div>
                        <div id="at-child-state" style="margin-top:8px;font-size:9px;color:var(--text-dim);padding:4px 6px;background:rgba(0,0,0,0.3);border-radius:4px">未创建</div>
                    </div>
                </div>
                <div id="at-summary" style="margin-top:12px;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:10px;color:var(--text-muted);min-height:20px;text-align:center">等待子任务结果摘要回灌...</div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 父 Agent 遇到一个复杂多步任务，调用 AgentTool：传入 description（3-5 词摘要）+ prompt（完整子任务）+ 可选 subagent_type', 'info');
        codeHL([5, 10]);
        if ($('at-parent-state')) { $('at-parent-state').textContent = '调用 AgentTool({prompt:"重构 auth"})'; $('at-parent-state').style.color = 'var(--blue)'; }
        flyBall($('at-track'), { dir: 'l2r', label: 'task', color: 'var(--blue)', dur: '1s' });
    }, 600);

    State.setTimeout(function () {
        explain('② 路由解析子智能体类型（默认 general-purpose）→ 组装专属工具池 → 分配独立 agentId，子 Agent 即将诞生', 'info');
        codeHL([13, 16]);
        if ($('at-child')) { $('at-child').style.opacity = '1'; $('at-child').style.borderStyle = 'solid'; $('at-child').style.borderColor = 'var(--purple)'; $('at-child').style.background = 'rgba(168,85,247,0.06)'; }
        if ($('at-child-tools')) $('at-child-tools').innerHTML = '工具池：Read · Edit · Bash · Grep';
        if ($('at-child-state')) { $('at-child-state').textContent = 'agentId 已分配'; $('at-child-state').style.color = 'var(--purple)'; }
    }, 2000);

    State.setTimeout(function () {
        explain('③ 子 Agent 复用同一套 query() 主循环，独立跑完整个生命周期：自己读文件、改代码、调工具，与父级互不干扰', 'info');
        codeHL([18, 22]);
        if ($('at-child-state')) { $('at-child-state').textContent = '🔄 运行中：tool_use ×5'; $('at-child-state').style.color = 'var(--yellow)'; }
        if ($('at-parent-state')) { $('at-parent-state').textContent = '等待子 Agent 回报'; $('at-parent-state').style.color = 'var(--text-muted)'; }
        if ($('at-child')) $('at-child').style.boxShadow = '0 0 14px rgba(168,85,247,0.35)';
    }, 3400);

    State.setTimeout(function () {
        explain('④ finalizeAgentTool：子 Agent 跑完后，只取最后一条 assistant 文本作为「摘要」回传 —— 子级的工具噪声不污染父上下文', 'info');
        codeHL([27, 31]);
        if ($('at-child-state')) { $('at-child-state').textContent = '✓ 完成'; $('at-child-state').style.color = 'var(--green)'; }
        if ($('at-child')) { $('at-child').style.borderColor = 'var(--green)'; $('at-child').style.boxShadow = 'none'; }
        flyBall($('at-track2'), { dir: 'r2l', label: '摘要', color: 'var(--green)', dur: '1s' });
    }, 4900);

    State.setTimeout(function () {
        if ($('at-summary')) $('at-summary').innerHTML = '<span style="color:var(--green)">📨 回灌父级：「已重构 auth 模块，提取 validateSession()，3 处调用点已更新，commit a1b2c3」</span>';
        if ($('at-parent')) { $('at-parent').style.borderColor = 'var(--green)'; $('at-parent').style.boxShadow = '0 0 14px rgba(34,197,94,0.3)'; }
        if ($('at-parent-state')) { $('at-parent-state').textContent = '收到摘要，继续编排'; $('at-parent-state').style.color = 'var(--green)'; }
        explain('✓ 演示完成：AgentTool 是多智能体能力的基础 —— 父级「调用另一个 Agent」实现递归组合，子任务结果以摘要形式带回，复杂任务被层层分解', 'success');
        codeHL([1, 2]);
        State.setRunning(mod, false);
    }, 6300);
};

/* ═══════════════════════ 002 四种内置 Agent ═══════════════════════ */
S.builtinAgents = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🎭 四种内置 Agent =====', 'info');
    explain('getBuiltInAgents 返回环境可用智能体，覆盖软件工程四种工作模式：探索、规划、执行、验证，各为特定领域专家', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:4px;font-weight:bold">🎭 探索 → 规划 → 执行 → 验证：覆盖工程工作流</div>
                <div style="text-align:center;font-size:9px;color:var(--text-muted);margin-bottom:12px">上层只读（侦查/规划），下层读写（执行/验证）</div>
                <div style="font-size:9px;color:var(--text-dim);margin-bottom:4px">🔒 只读层</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
                    <div id="ba-explore" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:9px;opacity:0.3;transition:all 0.5s">
                        <div style="font-size:11px;font-weight:bold;color:var(--text-dim)">🔍 Explore 探索</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:4px;line-height:1.5">高速只读搜索 · haiku 模型<br>omitClaudeMd 省 token · 禁 Edit/Write</div>
                    </div>
                    <div id="ba-plan" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:9px;opacity:0.3;transition:all 0.5s">
                        <div style="font-size:11px;font-weight:bold;color:var(--text-dim)">📐 Plan 规划</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:4px;line-height:1.5">软件架构师 · 复用 Explore 工具集<br>输出「关键文件」清单收尾</div>
                    </div>
                </div>
                <div style="font-size:9px;color:var(--text-dim);margin-bottom:4px">✏️ 读写层</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                    <div id="ba-general" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:9px;opacity:0.3;transition:all 0.5s">
                        <div style="font-size:11px;font-weight:bold;color:var(--text-dim)">⚙️ General 执行</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:4px;line-height:1.5">万能选手 · tools:['*'] 全工具<br>默认信任、边界后移</div>
                    </div>
                    <div id="ba-verify" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:9px;opacity:0.3;transition:all 0.5s">
                        <div style="font-size:11px;font-weight:bold;color:var(--text-dim)">🛡️ Verification 验证</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:4px;line-height:1.5">对抗性验证 · color:red · 后台运行<br>专挖代码最后 20% 的坑</div>
                    </div>
                </div>
                <div id="ba-status" style="margin-top:12px;padding:7px;background:rgba(0,0,0,0.2);border-radius:6px;font-size:10px;color:var(--text-muted);text-align:center">等待逐项点亮…</div>
            </div>`;
    }

    function light(id, color, glow) {
        var el = $(id);
        if (el) { el.style.opacity = '1'; el.style.borderColor = color; el.style.background = 'rgba(255,255,255,0.04)'; el.style.boxShadow = '0 0 12px ' + glow; el.style.transform = 'translateY(-3px)'; }
    }

    State.setTimeout(function () {
        explain('① getBuiltInAgents() 返回当前环境可用的内置智能体列表（受 feature gate 与 Coordinator 模式影响动态调整）', 'info');
        codeHL([4, 8]);
        if ($('ba-status')) $('ba-status').textContent = 'getBuiltInAgents() 组装列表…';
    }, 600);

    State.setTimeout(function () {
        explain('② 🔍 Explore：高速只读搜索专家 —— 用 haiku 模型降成本、omitClaudeMd 省 token，工具层物理禁掉 Edit/Write（双重只读锁）', 'info');
        codeHL([25]);
        light('ba-explore', 'var(--blue)', 'rgba(0,229,255,0.3)');
        if ($('ba-status')) $('ba-status').innerHTML = '已点亮 <span style="color:var(--blue)">1/4</span>　探索：负责侦查代码';
    }, 1900);

    State.setTimeout(function () {
        explain('③ 📐 Plan：软件架构师与规划专家 —— 复用 Explore 的只读工具集，但角色不同，输出结构化实施计划并以「关键文件」清单结尾', 'info');
        codeHL([26]);
        light('ba-plan', 'var(--green)', 'rgba(34,197,94,0.3)');
        if ($('ba-status')) $('ba-status').innerHTML = '已点亮 <span style="color:var(--green)">2/4</span>　规划：制定实施方案';
    }, 3200);

    State.setTimeout(function () {
        explain('④ ⚙️ General Purpose：最灵活的执行者 —— tools:[\'*\'] 拥有全部工具，「默认信任、边界后移」，依赖全局安全层兜底', 'info');
        codeHL([27]);
        light('ba-general', 'var(--yellow)', 'rgba(234,179,8,0.3)');
        if ($('ba-status')) $('ba-status').innerHTML = '已点亮 <span style="color:var(--yellow)">3/4</span>　执行：动手改代码';
    }, 4500);

    State.setTimeout(function () {
        explain('⑤ 🛡️ Verification：对抗性「红队」验证 —— 目标是尽可能「破坏」被验证代码而非确认它能跑，红色 UI、始终后台运行、禁改项目文件', 'info');
        codeHL([17, 19]);
        light('ba-verify', 'var(--red)', 'rgba(239,68,68,0.3)');
        if ($('ba-status')) $('ba-status').innerHTML = '已点亮 <span style="color:var(--red)">4/4</span>　验证：专挖最后 20%';
    }, 5800);

    State.setTimeout(function () {
        explain('✓ 演示完成：四种内置 Agent 各司其职，组合覆盖软件工程最常见的工作流 —— 侦查(Explore)→规划(Plan)→执行(General)→验证(Verification)', 'success');
        codeHL([24, 28]);
        if ($('ba-status')) $('ba-status').innerHTML = '<span style="color:var(--green)">✓ 四种工作模式构成完整工程闭环</span>';
        State.setRunning(mod, false);
    }, 7100);
};

})(window.Simulators);

/* ═══════════════════════ 003 Fork 缓存安全并行（做最精）═══════════════════════ */
(function (S) {

S.forkMode = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🍴 Fork 缓存安全并行 =====', 'info');
    explain('主 Agent 把同一时刻完整上下文「字节级复制」给多个并行子任务，子 Agent 继承 renderedSystemPrompt 命中 prompt cache，含递归 Fork 深度防护', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">🍴 父上下文字节级复制 → 3 个并行 Fork 共享缓存前缀</div>
                <div style="display:flex;gap:10px;align-items:flex-start">
                    <div id="fk-parent" style="width:150px;background:rgba(0,229,255,0.06);border:1px solid var(--blue);border-radius:8px;padding:9px;transition:all 0.4s">
                        <div style="font-size:10px;color:var(--blue);font-weight:bold;margin-bottom:6px">🧠 父 Agent 上下文</div>
                        <div style="font-size:8px;color:var(--text-muted);line-height:1.7">
                            <div id="fk-p0" style="padding:2px 4px;border-radius:3px;transition:all 0.4s">renderedSystemPrompt</div>
                            <div id="fk-p1" style="padding:2px 4px;border-radius:3px;transition:all 0.4s">tools 定义（useExactTools）</div>
                            <div id="fk-p2" style="padding:2px 4px;border-radius:3px;transition:all 0.4s">model: inherit</div>
                            <div id="fk-p3" style="padding:2px 4px;border-radius:3px;transition:all 0.4s">历史 messages 前缀</div>
                            <div id="fk-p4" style="padding:2px 4px;border-radius:3px;transition:all 0.4s">assistant(tool_use ×3)</div>
                        </div>
                    </div>
                    <div id="fk-track" style="flex:1;position:relative;min-height:140px;background:rgba(0,0,0,0.2);border-radius:8px"></div>
                    <div style="width:160px;display:flex;flex-direction:column;gap:6px">
                        <div id="fk-c0" style="background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:6px;padding:6px;opacity:0.35;transition:all 0.5s">
                            <div style="font-size:9px;color:var(--purple);font-weight:bold">Fork#1 「db」</div>
                            <div id="fk-c0-d" style="font-size:8px;color:var(--text-muted)">directive: 查数据库 schema</div>
                        </div>
                        <div id="fk-c1" style="background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:6px;padding:6px;opacity:0.35;transition:all 0.5s">
                            <div style="font-size:9px;color:var(--purple);font-weight:bold">Fork#2 「api」</div>
                            <div id="fk-c1-d" style="font-size:8px;color:var(--text-muted)">directive: 查 REST 端点</div>
                        </div>
                        <div id="fk-c2" style="background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:6px;padding:6px;opacity:0.35;transition:all 0.5s">
                            <div style="font-size:9px;color:var(--purple);font-weight:bold">Fork#3 「deps」</div>
                            <div id="fk-c2-d" style="font-size:8px;color:var(--text-muted)">directive: 查依赖关系</div>
                        </div>
                    </div>
                </div>
                <div style="margin-top:12px;display:flex;gap:10px">
                    <div style="flex:1">
                        <div style="font-size:9px;color:var(--text-dim);margin-bottom:4px">❌ 传统子 Agent（每个独立传全量 token）</div>
                        <div style="height:18px;background:rgba(0,0,0,0.3);border-radius:9px;overflow:hidden;position:relative">
                            <div id="fk-bar-no" style="height:100%;width:0%;background:var(--red);transition:width 0.8s"></div>
                            <div id="fk-bar-no-t" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:8px;color:var(--text-dim)"></div>
                        </div>
                    </div>
                    <div style="flex:1">
                        <div style="font-size:9px;color:var(--text-dim);margin-bottom:4px">✅ Fork（共享缓存前缀，仅指令是新 token）</div>
                        <div style="height:18px;background:rgba(0,0,0,0.3);border-radius:9px;overflow:hidden;position:relative">
                            <div id="fk-bar-yes" style="height:100%;width:0%;background:var(--green);transition:width 0.8s"></div>
                            <div id="fk-bar-yes-t" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:8px;color:var(--text-dim)"></div>
                        </div>
                    </div>
                </div>
                <div id="fk-status" style="margin-top:10px;padding:7px;background:rgba(0,0,0,0.2);border-radius:6px;font-size:10px;color:var(--text-muted);text-align:center">等待 Fork…</div>
            </div>`;
    }

    function flyTo(topPct, label, color) {
        var t = $('fk-track');
        if (t) flyBall(t, { dir: 'l2r', label: label, color: color, dur: '1s', top: topPct });
    }

    State.setTimeout(function () {
        explain('① 触发条件：省略 subagent_type 且 Fork 实验开启 → 触发隐式 Fork。FORK_AGENT 用 tools:[\'*\']+useExactTools 直接拿父工具池，model:inherit 同模型', 'info');
        codeHL([5, 11]);
        ['fk-p0', 'fk-p1', 'fk-p2', 'fk-p3', 'fk-p4'].forEach(function (id) { if ($(id)) { $(id).style.background = 'rgba(0,229,255,0.12)'; $(id).style.color = 'var(--blue)'; } });
        if ($('fk-status')) $('fk-status').textContent = '父上下文五维度就绪，准备字节级复制…';
    }, 600);

    State.setTimeout(function () {
        explain('② 字节级继承的关键：getSystemPrompt 被弃用，改直接传父级「已渲染的 systemPrompt 字节」。重建可能因 GrowthBook 冷热状态偏离一个字符就 bust 缓存', 'warn');
        codeHL([10]);
        if ($('fk-p0')) { $('fk-p0').style.background = 'rgba(168,85,247,0.2)'; $('fk-p0').style.color = 'var(--purple)'; }
        if ($('fk-status')) $('fk-status').innerHTML = '🔑 字节级继承 renderedSystemPrompt —— <span style="color:var(--purple)">不是语义级，是字节级</span>';
    }, 1900);

    State.setTimeout(function () {
        explain('③ buildForkedMessages：保留完整父 assistant 消息（全部 tool_use），为每个 tool_use 配「统一占位符」结果 "Fork started — processing in background"', 'info');
        codeHL([14, 22]);
        if ($('fk-p4')) { $('fk-p4').style.background = 'rgba(234,179,8,0.2)'; $('fk-p4').style.color = 'var(--yellow)'; }
        if ($('fk-status')) $('fk-status').textContent = '所有 Fork 共享占位符结果 → 前缀字节完全一致';
    }, 3200);

    State.setTimeout(function () {
        explain('④ 字节级复制三个并行 Fork：前缀 [...历史, assistant(全部tool_use), user(占位结果...)] 完全相同，只有最后的 directive 文本不同 → 最大化缓存命中面积', 'info');
        codeHL([24, 28]);
        flyTo('15%', 'copy', 'var(--purple)');
        State.setTimeout(function () { flyTo('48%', 'copy', 'var(--purple)'); }, 250);
        State.setTimeout(function () { flyTo('80%', 'copy', 'var(--purple)'); }, 500);
        ['fk-c0', 'fk-c1', 'fk-c2'].forEach(function (id) {
            if ($(id)) { $(id).style.opacity = '1'; $(id).style.borderStyle = 'solid'; $(id).style.borderColor = 'var(--purple)'; $(id).style.background = 'rgba(168,85,247,0.06)'; }
        });
        if ($('fk-status')) $('fk-status').innerHTML = '3 个 Fork 并行启动：<span style="color:var(--purple)">前缀字节一致，只有 directive 不同</span>';
    }, 4500);

    State.setTimeout(function () {
        explain('⑤ 缓存效率对比：传统子 Agent 每个独立传全量（如 3×62000=186000 token）；Fork 仅各自 directive 是新 token（3×200），其余命中缓存 → 省约 66%', 'info');
        codeHL([2]);
        if ($('fk-bar-no')) $('fk-bar-no').style.width = '100%';
        if ($('fk-bar-no-t')) $('fk-bar-no-t').textContent = '186,000 token';
        if ($('fk-bar-yes')) $('fk-bar-yes').style.width = '34%';
        if ($('fk-bar-yes-t')) $('fk-bar-yes-t').textContent = '62,600 token（省 66%）';
        if ($('fk-status')) $('fk-status').innerHTML = '💰 <span style="color:var(--green)">命中 prompt cache，大规模并行时节省 60%+ token</span>';
    }, 6000);

    State.setTimeout(function () {
        explain('⑥ 递归 Fork 防护：Fork 子保留 Agent 工具以维持缓存一致，因此必须防止递归。双重检测：querySource 标记（主防线，不受压缩影响）+ 消息扫描 fork 边界标签（后备）', 'warn');
        codeHL([31, 35]);
        if ($('fk-c0')) { $('fk-c0').style.borderColor = 'var(--red)'; }
        if ($('fk-c0-d')) { $('fk-c0-d').innerHTML = '<span style="color:var(--red)">🛑 想再 Fork → isInForkChild 拦截</span>'; }
        if ($('fk-status')) $('fk-status').innerHTML = '🛡️ <span style="color:var(--red)">Fork 子进程禁止再 Fork —— 防资源爆炸与缓存失效</span>';
    }, 7500);

    State.setTimeout(function () {
        ['fk-c0', 'fk-c1', 'fk-c2'].forEach(function (id) { if ($(id)) $(id).style.borderColor = 'var(--green)'; });
        if ($('fk-c0-d')) $('fk-c0-d').innerHTML = '✓ 完成研究，后台回报';
        explain('✓ 演示完成：Fork 是「同一上下文分叉出多个并行分身」的轻量模式 —— 字节级继承命中缓存避免重复传 token，递归深度防护避免失控，适合独立的并行调查/搜索', 'success');
        codeHL([1, 2]);
        State.setRunning(mod, false);
    }, 9000);
};

})(window.Simulators);

/* ═══════════════════════ 004 子智能体工具隔离 ═══════════════════════ */
(function (S) {

S.agentIsolation = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔒 子智能体工具隔离 =====', 'info');
    explain('全局禁止列表确保子 Agent 不能再递归创建 Agent 等危险操作，工具集按 Agent 类型裁剪，防止失控', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">🔒 filterToolsForAgent：三层过滤裁剪子 Agent 能力边界</div>
                <div style="display:flex;align-items:center;gap:8px">
                    <div style="width:90px;text-align:center">
                        <div style="font-size:10px;color:var(--text-dim);margin-bottom:4px">候选工具池</div>
                        <div id="iso-pool" style="display:flex;flex-direction:column;gap:3px"></div>
                    </div>
                    <div style="flex:1;display:flex;flex-direction:column;gap:6px">
                        <div id="iso-l1" style="border:1px solid var(--border);border-radius:6px;padding:7px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                            <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">闸门① MCP 工具 → 始终放行</div>
                            <div style="font-size:8px;color:var(--text-muted)">mcp__* 由用户显式授权，行为交给 MCP 权限系统</div>
                        </div>
                        <div id="iso-l2" style="border:1px solid var(--border);border-radius:6px;padding:7px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                            <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">闸门② 全局禁止列表 → 一律排除</div>
                            <div style="font-size:8px;color:var(--text-muted)">Agent / TaskOutput / ExitPlanMode / AskUserQuestion / TaskStop</div>
                        </div>
                        <div id="iso-l3" style="border:1px solid var(--border);border-radius:6px;padding:7px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                            <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">闸门③ 异步 Agent → 白名单过滤</div>
                            <div style="font-size:8px;color:var(--text-muted)">仅 Read/Edit/Write/Bash/Grep/Glob/WebSearch… 放行</div>
                        </div>
                    </div>
                    <div style="width:90px;text-align:center">
                        <div style="font-size:10px;color:var(--green);margin-bottom:4px">子 Agent 工具</div>
                        <div id="iso-out" style="display:flex;flex-direction:column;gap:3px"></div>
                    </div>
                </div>
                <div id="iso-status" style="margin-top:10px;padding:7px;background:rgba(0,0,0,0.2);border-radius:6px;font-size:10px;color:var(--text-muted);text-align:center">等待过滤…</div>
            </div>`;
        var pool = [
            { id: 'Agent', danger: true }, { id: 'mcp__db', mcp: true }, { id: 'Read' },
            { id: 'Edit' }, { id: 'TaskStop', danger: true }, { id: 'Grep' }, { id: 'AskUser', danger: true }
        ];
        var poolEl = $('iso-pool');
        if (poolEl) {
            pool.forEach(function (t) {
                var d = document.createElement('div');
                d.id = 'iso-t-' + t.id;
                d.style.cssText = 'font-size:8px;padding:3px 4px;border-radius:4px;background:rgba(255,255,255,0.05);border:1px solid var(--border);color:var(--text-muted);transition:all 0.5s';
                d.textContent = t.id;
                poolEl.appendChild(d);
            });
        }
    }

    function addOut(id, color) {
        var out = $('iso-out');
        if (out) {
            var d = document.createElement('div');
            d.style.cssText = 'font-size:8px;padding:3px 4px;border-radius:4px;background:rgba(34,197,94,0.12);border:1px solid ' + color + ';color:' + color;
            d.textContent = id;
            out.appendChild(d);
        }
    }

    State.setTimeout(function () {
        explain('① ALL_AGENT_DISALLOWED_TOOLS 全局禁止列表：所有子 Agent 都不能用 —— 含 Agent（防递归嵌套）、TaskOutput、ExitPlanMode、AskUserQuestion、TaskStop', 'info');
        codeHL([4, 11]);
        if ($('iso-l2')) { $('iso-l2').style.borderColor = 'var(--red)'; $('iso-l2').style.background = 'rgba(239,68,68,0.08)'; }
        if ($('iso-status')) $('iso-status').textContent = '加载全局禁止列表…关键是禁掉 Agent 工具防递归';
    }, 600);

    State.setTimeout(function () {
        explain('② 闸门①：MCP 工具（mcp__ 前缀）对所有子 Agent 始终可用 —— 它们由用户显式配置授权，安全控制交给 MCP 权限系统，不在此处裁剪', 'info');
        codeHL([20]);
        if ($('iso-l1')) { $('iso-l1').style.borderColor = 'var(--green)'; $('iso-l1').style.background = 'rgba(34,197,94,0.08)'; }
        var m = $('iso-t-mcp__db'); if (m) { m.style.borderColor = 'var(--green)'; m.style.color = 'var(--green)'; }
        flyBall($('iso-l1'), { dir: 'l2r', label: 'mcp', color: 'var(--green)', dur: '0.9s' });
        addOut('mcp__db', 'var(--green)');
        if ($('iso-status')) $('iso-status').innerHTML = '✅ <span style="color:var(--green)">mcp__db 放行</span>（MCP 始终可用）';
    }, 2000);

    State.setTimeout(function () {
        explain('③ 闸门②：Agent / TaskStop / AskUser 命中全局禁止列表 → 一律排除。子 Agent 想再创建 Agent？被物理拦截，从根上杜绝无限递归', 'warn');
        codeHL([21]);
        ['Agent', 'TaskStop', 'AskUser'].forEach(function (id) {
            var t = $('iso-t-' + id); if (t) { t.style.borderColor = 'var(--red)'; t.style.color = 'var(--red)'; t.style.textDecoration = 'line-through'; t.style.opacity = '0.5'; }
        });
        if ($('iso-status')) $('iso-status').innerHTML = '🛑 <span style="color:var(--red)">Agent / TaskStop / AskUser 被全局禁止列表裁掉</span>';
    }, 3400);

    State.setTimeout(function () {
        explain('④ 闸门③：异步（后台）Agent 工具集进一步收窄到白名单 ASYNC_AGENT_ALLOWED_TOOLS —— Read/Edit/Write/Bash/Grep/Glob 等核心工具放行', 'info');
        codeHL([22, 27]);
        if ($('iso-l3')) { $('iso-l3').style.borderColor = 'var(--yellow)'; $('iso-l3').style.background = 'rgba(234,179,8,0.08)'; }
        ['Read', 'Edit', 'Grep'].forEach(function (id, i) {
            State.setTimeout(function () {
                var t = $('iso-t-' + id); if (t) { t.style.borderColor = 'var(--green)'; t.style.color = 'var(--green)'; }
                flyBall($('iso-l3'), { dir: 'l2r', label: id, color: 'var(--green)', dur: '0.8s' });
                addOut(id, 'var(--green)');
            }, i * 400);
        });
        if ($('iso-status')) $('iso-status').innerHTML = '✅ <span style="color:var(--green)">Read / Edit / Grep 通过白名单</span>';
    }, 4800);

    State.setTimeout(function () {
        explain('✓ 演示完成：三层过滤（MCP 放行 → 全局禁止排除 → 异步白名单）层层设防 —— 确保子 Agent 不会递归、不会越权、不会在后台模式阻塞用户，划定清晰能力边界', 'success');
        codeHL([18, 19]);
        if ($('iso-status')) $('iso-status').innerHTML = '<span style="color:var(--green)">✓ 子 Agent 能力边界已裁定，防止失控</span>';
        State.setRunning(mod, false);
    }, 6800);
};

})(window.Simulators);

/* ═══════════════════════ 005 Coordinator 协调器架构 ═══════════════════════ */
(function (S) {

S.coordinatorArch = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🎯 Coordinator 协调器架构 =====', 'info');
    explain('coordinatorMode：协调器「只编排不执行」，通过双重门控派发任务给多个 Worker，Worker 并行领任务、回报', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">🎯 双重门控 → 协调器派发 → Worker 并行执行 → task-notification 回报</div>
                <div id="co-gate" style="display:flex;gap:8px;justify-content:center;margin-bottom:12px">
                    <div id="co-g1" style="flex:1;max-width:200px;border:1px solid var(--border);border-radius:6px;padding:7px;background:rgba(0,0,0,0.3);text-align:center;transition:all 0.4s">
                        <div style="font-size:10px;color:var(--text-dim);font-weight:bold">门控① 编译期 feature gate</div>
                        <div id="co-g1-s" style="font-size:9px;color:var(--text-muted);margin-top:3px">COORDINATOR_MODE?</div>
                    </div>
                    <div style="display:flex;align-items:center;color:var(--text-muted)">+</div>
                    <div id="co-g2" style="flex:1;max-width:200px;border:1px solid var(--border);border-radius:6px;padding:7px;background:rgba(0,0,0,0.3);text-align:center;transition:all 0.4s">
                        <div style="font-size:10px;color:var(--text-dim);font-weight:bold">门控② 运行期环境变量</div>
                        <div id="co-g2-s" style="font-size:9px;color:var(--text-muted);margin-top:3px">CLAUDE_CODE_COORDINATOR_MODE</div>
                    </div>
                </div>
                <div style="display:flex;flex-direction:column;align-items:center">
                    <div id="co-coord" style="width:260px;background:rgba(239,68,68,0.06);border:1px solid var(--red);border-radius:8px;padding:9px;text-align:center;transition:all 0.4s">
                        <div style="font-size:11px;color:var(--red);font-weight:bold">🎯 Coordinator 协调器</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:3px">只有 4 个编排工具：Agent / TaskStop / SendMessage / 结构化输出</div>
                        <div style="font-size:8px;color:var(--text-dim);margin-top:2px">❌ 没有 Read/Write/Edit/Bash —— 不直接干活</div>
                    </div>
                    <div id="co-fan" style="position:relative;height:34px;width:100%"></div>
                    <div style="display:flex;gap:8px;justify-content:center;width:100%">
                        <div id="co-w0" style="flex:1;max-width:130px;background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:6px;padding:7px;opacity:0.4;transition:all 0.5s">
                            <div style="font-size:9px;color:var(--blue);font-weight:bold">👷 Worker A · 研究</div>
                            <div id="co-w0-s" style="font-size:8px;color:var(--text-muted);margin-top:2px">待命</div>
                        </div>
                        <div id="co-w1" style="flex:1;max-width:130px;background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:6px;padding:7px;opacity:0.4;transition:all 0.5s">
                            <div style="font-size:9px;color:var(--green);font-weight:bold">👷 Worker B · 实施</div>
                            <div id="co-w1-s" style="font-size:8px;color:var(--text-muted);margin-top:2px">待命</div>
                        </div>
                        <div id="co-w2" style="flex:1;max-width:130px;background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:6px;padding:7px;opacity:0.4;transition:all 0.5s">
                            <div style="font-size:9px;color:var(--yellow);font-weight:bold">👷 Worker C · 验证</div>
                            <div id="co-w2-s" style="font-size:8px;color:var(--text-muted);margin-top:2px">待命</div>
                        </div>
                    </div>
                </div>
                <div id="co-status" style="margin-top:10px;padding:7px;background:rgba(0,0,0,0.2);border-radius:6px;font-size:10px;color:var(--text-muted);text-align:center">等待门控判定…</div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 双重门控：isCoordinatorMode 先查编译期 feature gate（不需要此功能的部署可完全排除代码），再查运行期环境变量 CLAUDE_CODE_COORDINATOR_MODE，两者皆真才激活', 'info');
        codeHL([4, 9]);
        if ($('co-g1')) { $('co-g1').style.borderColor = 'var(--green)'; $('co-g1').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('co-g1-s')) { $('co-g1-s').innerHTML = '✓ 编译期含此功能'; $('co-g1-s').style.color = 'var(--green)'; }
        if ($('co-status')) $('co-status').textContent = '门控①通过：编译期 feature gate 开启';
    }, 600);

    State.setTimeout(function () {
        explain('② 门控②：运行期环境变量显式启用 → Coordinator 模式正式激活。「编译时排除 + 运行时显式启用」既灵活又符合最小权限原则', 'info');
        codeHL([5, 6]);
        if ($('co-g2')) { $('co-g2').style.borderColor = 'var(--green)'; $('co-g2').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('co-g2-s')) { $('co-g2-s').innerHTML = '✓ =1 运行期启用'; $('co-g2-s').style.color = 'var(--green)'; }
        if ($('co-coord')) $('co-coord').style.boxShadow = '0 0 16px rgba(239,68,68,0.4)';
        if ($('co-status')) $('co-status').innerHTML = '🎯 <span style="color:var(--red)">Coordinator 模式激活</span>';
    }, 2000);

    State.setTimeout(function () {
        explain('③ 协调器「只编排不执行」：只有 Agent（派 Worker）/ TaskStop（停 Worker）/ SendMessage（发消息）/ 结构化输出 四个工具，没有任何执行工具，必须通过 Worker 间接完成所有实际工作', 'warn');
        codeHL([13, 19]);
        if ($('co-status')) $('co-status').innerHTML = '🚫 协调器无 Read/Write/Edit/Bash —— <span style="color:var(--red)">只调度，不动手</span>';
    }, 3400);

    State.setTimeout(function () {
        explain('④ fan out：协调器在一次消息中并行派发多个独立 Worker（Research 阶段只读任务自由并行）—— 这是它的「超能力」', 'info');
        codeHL([20, 23]);
        ['co-w0', 'co-w1', 'co-w2'].forEach(function (id, i) {
            State.setTimeout(function () {
                if ($(id)) { $(id).style.opacity = '1'; $(id).style.borderStyle = 'solid'; }
                if ($('co-fan')) flyBall($('co-fan'), { dir: 'l2r', label: '派任务', color: 'var(--purple)', dur: '0.8s', top: (20 + i * 25) + '%' });
                if ($(id + '-s')) { $(id + '-s').textContent = '🔄 领任务执行中'; $(id + '-s').style.color = 'var(--yellow)'; }
            }, i * 350);
        });
        if ($('co-w0')) $('co-w0').style.borderColor = 'var(--blue)';
        if ($('co-w1')) $('co-w1').style.borderColor = 'var(--green)';
        if ($('co-w2')) $('co-w2').style.borderColor = 'var(--yellow)';
        if ($('co-status')) $('co-status').innerHTML = '📤 协调器并行 fan out 三个 Worker';
    }, 4800);

    State.setTimeout(function () {
        explain('⑤ Worker 完成后，结果以 <task-notification> XML 包在 user 角色消息里回流。协调器靠识别该标签区分「真用户消息」与「Worker 回报」—— Worker 结果是内部信号，不是对话方', 'info');
        codeHL([24, 30]);
        ['co-w0', 'co-w1', 'co-w2'].forEach(function (id, i) {
            State.setTimeout(function () {
                if ($(id)) { $(id).style.borderColor = 'var(--green)'; $(id).style.background = 'rgba(34,197,94,0.08)'; }
                if ($(id + '-s')) { $(id + '-s').textContent = '✓ task-notification 回报'; $(id + '-s').style.color = 'var(--green)'; }
                if ($('co-fan')) flyBall($('co-fan'), { dir: 'r2l', label: '✓', color: 'var(--green)', dur: '0.8s', top: (20 + i * 25) + '%' });
            }, i * 350);
        });
        if ($('co-status')) $('co-status').innerHTML = '📨 三个 Worker 用 <task-notification> 回报协调器';
    }, 6400);

    State.setTimeout(function () {
        explain('✓ 演示完成：Coordinator 是「有中心的编排」—— 协调器拆解任务、派发 Worker、综合结果，自己不干活。四阶段工作流 Research(并行)→Synthesis(协调器消化)→Implementation→Verification', 'success');
        codeHL([1, 2]);
        if ($('co-status')) $('co-status').innerHTML = '<span style="color:var(--green)">✓ 协调者-工作者架构：编排与执行彻底分离</span>';
        State.setRunning(mod, false);
    }, 8000);
};

})(window.Simulators);

/* ═══════════════════════ 006 工作器工具分配与寻址 ═══════════════════════ */
(function (S) {

S.workerAllocation = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📬 工作器工具分配与寻址 =====', 'info');
    explain('INTERNAL_WORKER_TOOLS 定义 Worker 可用工具；四种寻址方式；mailbox 团队协作；Scratchpad 协作空间共享中间产物', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">📬 Worker 工具集 + 四种寻址 + Scratchpad 共享空间</div>
                <div style="display:flex;gap:8px;margin-bottom:10px">
                    <div id="wa-simple" style="flex:1;border:1px solid var(--border);border-radius:6px;padding:7px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                        <div style="font-size:10px;color:var(--text-dim);font-weight:bold">Simple 模式（资源受限）</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:3px">仅 Bash · Read · Edit 三个工具</div>
                    </div>
                    <div id="wa-full" style="flex:1;border:1px solid var(--border);border-radius:6px;padding:7px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                        <div style="font-size:10px;color:var(--text-dim);font-weight:bold">Full 模式（本地开发）</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:3px">全白名单（排除 4 个协调器内部工具）+ MCP + Skill</div>
                    </div>
                </div>
                <div style="font-size:10px;color:var(--text-dim);margin-bottom:4px">📍 SendMessage 四种寻址方式</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px">
                    <div id="wa-a0" style="border:1px solid var(--border);border-radius:6px;padding:6px;background:rgba(0,0,0,0.3);font-size:9px;color:var(--text-muted);transition:all 0.4s">① 点对点 <code>to:"researcher"</code> → 单个 Worker</div>
                    <div id="wa-a1" style="border:1px solid var(--border);border-radius:6px;padding:6px;background:rgba(0,0,0,0.3);font-size:9px;color:var(--text-muted);transition:all 0.4s">② 广播 <code>to:"*"</code> → 全体 Worker（慎用）</div>
                    <div id="wa-a2" style="border:1px solid var(--border);border-radius:6px;padding:6px;background:rgba(0,0,0,0.3);font-size:9px;color:var(--text-muted);transition:all 0.4s">③ 跨进程 <code>to:"uds:/x.sock"</code> → 同机另一 CLI</div>
                    <div id="wa-a3" style="border:1px solid var(--border);border-radius:6px;padding:6px;background:rgba(0,0,0,0.3);font-size:9px;color:var(--text-muted);transition:all 0.4s">④ 跨会话 <code>to:"bridge:.."</code> → 远程机器</div>
                </div>
                <div style="display:flex;gap:8px;align-items:stretch">
                    <div id="wa-wA" style="flex:1;background:rgba(0,229,255,0.06);border:1px solid var(--blue);border-radius:6px;padding:7px;text-align:center">
                        <div style="font-size:9px;color:var(--blue);font-weight:bold">👷 Worker A</div>
                        <div id="wa-wA-s" style="font-size:8px;color:var(--text-muted);margin-top:2px">研究 API</div>
                    </div>
                    <div id="wa-scratch" style="flex:1.4;background:rgba(234,179,8,0.06);border:1px dashed var(--yellow);border-radius:6px;padding:7px;text-align:center;transition:all 0.4s">
                        <div style="font-size:9px;color:var(--yellow);font-weight:bold">📁 Scratchpad 协作空间</div>
                        <div id="wa-scratch-f" style="font-size:8px;color:var(--text-muted);margin-top:2px;line-height:1.5">（免权限提示的跨 Worker 共享目录）</div>
                    </div>
                    <div id="wa-wB" style="flex:1;background:rgba(34,197,94,0.06);border:1px solid var(--green);border-radius:6px;padding:7px;text-align:center">
                        <div style="font-size:9px;color:var(--green);font-weight:bold">👷 Worker B</div>
                        <div id="wa-wB-s" style="font-size:8px;color:var(--text-muted);margin-top:2px">待命</div>
                    </div>
                </div>
                <div id="wa-status" style="margin-top:10px;padding:7px;background:rgba(0,0,0,0.2);border-radius:6px;font-size:10px;color:var(--text-muted);text-align:center">等待分配…</div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① INTERNAL_WORKER_TOOLS：定义 Worker「不该看到」的协调器专属工具（TeamCreate/TeamDelete/SendMessage/结构化输出）—— 划清「管理权 vs 执行权」边界', 'info');
        codeHL([4, 8]);
        if ($('wa-status')) $('wa-status').textContent = '内部工具集：协调器专属，Worker 看不到';
    }, 600);

    State.setTimeout(function () {
        explain('② 按模式分配工具：Simple 模式只给 Bash/Read/Edit（CI/资源受限）；Full 模式给全白名单（排除内部工具）+ MCP + Skill（本地开发/复杂重构）', 'info');
        codeHL([11, 17]);
        if ($('wa-simple')) { $('wa-simple').style.borderColor = 'var(--blue)'; $('wa-simple').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('wa-full')) { $('wa-full').style.borderColor = 'var(--green)'; $('wa-full').style.background = 'rgba(34,197,94,0.06)'; }
        if ($('wa-status')) $('wa-status').innerHTML = 'Simple(3 工具) vs Full(全白名单) —— <span style="color:var(--green)">按环境裁剪</span>';
    }, 2000);

    State.setTimeout(function () {
        explain('③ Worker 工具池独立组装，默认 acceptEdits 权限（自动接受编辑）—— 工作者是执行者，不该被权限问题阻碍，否则多智能体协作优势全失', 'info');
        codeHL([18, 22]);
        if ($('wa-scratch')) { $('wa-scratch').style.borderStyle = 'solid'; $('wa-scratch').style.boxShadow = '0 0 12px rgba(234,179,8,0.3)'; }
        if ($('wa-scratch-f')) $('wa-scratch-f').innerHTML = '/tmp/.../{sessionId}/scratchpad/<br><span style="color:var(--yellow)">免权限提示，会话隔离</span>';
        if ($('wa-status')) $('wa-status').textContent = 'Scratchpad：跨 Worker 持久共享中间产物';
    }, 3400);

    State.setTimeout(function () {
        explain('④ 四种寻址：点对点 to:"name" / 广播 to:"*"（线性开销慎用）/ 跨进程 to:"uds:socket"（同机另一 CLI）/ 跨会话 to:"bridge:session"（远程机器）', 'info');
        codeHL([26, 30]);
        ['wa-a0', 'wa-a1', 'wa-a2', 'wa-a3'].forEach(function (id, i) {
            State.setTimeout(function () {
                var colors = ['var(--blue)', 'var(--purple)', 'var(--yellow)', 'var(--pink)'];
                if ($(id)) { $(id).style.borderColor = colors[i]; $(id).style.background = 'rgba(255,255,255,0.04)'; $(id).style.color = colors[i]; }
            }, i * 300);
        });
        if ($('wa-status')) $('wa-status').innerHTML = '📍 四种寻址覆盖：单点 / 全体 / 跨进程 / 跨机器';
    }, 4800);

    State.setTimeout(function () {
        explain('⑤ Scratchpad 协作演示：Worker A 把 API 分析写入 scratchpad，Worker B 读取它继续实施 —— 消息是瞬时的（消费即消失），Scratchpad 是持久的（可反复读、增量构建）', 'info');
        codeHL([19, 22]);
        if ($('wa-wA-s')) { $('wa-wA-s').innerHTML = '✍️ 写入 api-analysis.md'; $('wa-wA-s').style.color = 'var(--blue)'; }
        if ($('wa-scratch')) flyBall($('wa-scratch'), { dir: 'l2r', label: '写', color: 'var(--blue)', dur: '0.9s' });
        if ($('wa-scratch-f')) $('wa-scratch-f').innerHTML = '📄 api-analysis.md<br>📄 db-schema.md';
        State.setTimeout(function () {
            if ($('wa-scratch')) flyBall($('wa-scratch'), { dir: 'l2r', label: '读', color: 'var(--green)', dur: '0.9s' });
            if ($('wa-wB-s')) { $('wa-wB-s').innerHTML = '📖 读规格 → 实施'; $('wa-wB-s').style.color = 'var(--green)'; }
        }, 1000);
        if ($('wa-status')) $('wa-status').innerHTML = '📁 <span style="color:var(--yellow)">A 写 Scratchpad → B 读取继续</span>（mailbox 带锁防并发写冲突）';
    }, 6200);

    State.setTimeout(function () {
        explain('✓ 演示完成：Worker 有按模式裁剪的专属工具集，通过四种寻址互相通信，用 mailbox 收发消息、用 Scratchpad 共享持久中间产物 —— 弥补 Worker 之间无法直接通信的限制', 'success');
        codeHL([1, 2]);
        if ($('wa-status')) $('wa-status').innerHTML = '<span style="color:var(--green)">✓ 工具分配 + 寻址 + 协作空间 = 多 Worker 协作基础设施</span>';
        State.setRunning(mod, false);
    }, 8000);
};

})(window.Simulators);

/* ═══════════════════════ 007 Coordinator vs Fork 对比 ═══════════════════════ */
(function (S) {

S.coordinatorVsFork = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== ⚖️ Coordinator vs Fork 对比 =====', 'info');
    explain('Fork 适合同质并行(同上下文分叉)，Coordinator 适合异质编排(中央调度长流程)，含工作者失败与部分完成的故障恢复策略', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:6px;font-weight:bold">⚖️ 两种并行策略对比 + 故障恢复</div>
                <div id="cvf-mutex" style="text-align:center;font-size:9px;color:var(--text-muted);margin-bottom:10px;padding:5px;border:1px dashed var(--border);border-radius:6px;transition:all 0.4s">互斥关系：Coordinator 激活时 Fork 被自动禁用（协调器已有自己的委派模型）</div>
                <div style="display:flex;gap:8px;margin-bottom:10px">
                    <div id="cvf-fork" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:9px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                        <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:5px">🍴 Fork 模式</div>
                        <div style="font-size:8px;color:var(--text-muted);line-height:1.7">
                            <div id="cvf-f0">架构：去中心化对等并行</div>
                            <div id="cvf-f1">上下文：继承完整父上下文</div>
                            <div id="cvf-f2">通信：无直接通信、各自独立</div>
                            <div id="cvf-f3">缓存：字节级共享、命中缓存</div>
                            <div id="cvf-f4">适用：独立并行调查/搜索</div>
                        </div>
                        <div style="font-size:8px;color:var(--text-dim);margin-top:5px">🛡️ 心智模型：侦察队（多个独立侦察兵）</div>
                    </div>
                    <div id="cvf-coord" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:9px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                        <div style="font-size:11px;color:var(--red);font-weight:bold;margin-bottom:5px">🎯 Coordinator 模式</div>
                        <div style="font-size:8px;color:var(--text-muted);line-height:1.7">
                            <div id="cvf-c0">架构：中心化协调者-工作者</div>
                            <div id="cvf-c1">上下文：Worker 只看到分配的任务</div>
                            <div id="cvf-c2">通信：协调器中转 + Scratchpad 共享</div>
                            <div id="cvf-c3">缓存：不共享缓存前缀</div>
                            <div id="cvf-c4">适用：需协调的多步骤长流程</div>
                        </div>
                        <div style="font-size:8px;color:var(--text-dim);margin-top:5px">🏗️ 心智模型：建筑工地（项目经理+工人）</div>
                    </div>
                </div>
                <div style="font-size:10px;color:var(--text-dim);margin-bottom:4px">🚑 Worker 故障恢复（依据 task-notification status）</div>
                <div id="cvf-recover" style="display:flex;gap:6px">
                    <div id="cvf-r0" style="flex:1;border:1px solid var(--border);border-radius:6px;padding:6px;background:rgba(0,0,0,0.3);font-size:9px;color:var(--text-muted);text-align:center;transition:all 0.4s">可重试<br><span style="font-size:8px">测试失败 → 带错误上下文继续</span></div>
                    <div id="cvf-r1" style="flex:1;border:1px solid var(--border);border-radius:6px;padding:6px;background:rgba(0,0,0,0.3);font-size:9px;color:var(--text-muted);text-align:center;transition:all 0.4s">需调整<br><span style="font-size:8px">部分完成 → 用 80% 写规格</span></div>
                    <div id="cvf-r2" style="flex:1;border:1px solid var(--border);border-radius:6px;padding:6px;background:rgba(0,0,0,0.3);font-size:9px;color:var(--text-muted);text-align:center;transition:all 0.4s">致命错误<br><span style="font-size:8px">标记整个任务失败</span></div>
                </div>
                <div id="cvf-status" style="margin-top:10px;padding:7px;background:rgba(0,0,0,0.2);border-radius:6px;font-size:10px;color:var(--text-muted);text-align:center">等待对比…</div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 模式互斥：isForkSubagentEnabled 里若 isCoordinatorMode() 为真则直接返回 false —— 两种模式不能同时使用，Coordinator 已有自己的委派模型', 'info');
        codeHL([5, 11]);
        if ($('cvf-mutex')) { $('cvf-mutex').style.borderColor = 'var(--red)'; $('cvf-mutex').style.background = 'rgba(239,68,68,0.06)'; $('cvf-mutex').style.color = 'var(--red)'; }
        if ($('cvf-status')) $('cvf-status').textContent = '两模式互斥：同时满足条件时 Coordinator 优先';
    }, 600);

    State.setTimeout(function () {
        explain('② 🍴 Fork：去中心化对等并行 —— 所有子 agent 继承完整父上下文、字节级共享缓存、无直接通信，适合「同一上下文分叉出多个独立分身」做并行调查/搜索', 'info');
        codeHL([13, 19]);
        if ($('cvf-fork')) { $('cvf-fork').style.borderColor = 'var(--purple)'; $('cvf-fork').style.background = 'rgba(168,85,247,0.06)'; $('cvf-fork').style.boxShadow = '0 0 12px rgba(168,85,247,0.25)'; }
        ['cvf-f0', 'cvf-f1', 'cvf-f2', 'cvf-f3', 'cvf-f4'].forEach(function (id) { if ($(id)) $(id).style.color = 'var(--purple)'; });
        if ($('cvf-status')) $('cvf-status').innerHTML = '🍴 <span style="color:var(--purple)">Fork：侦察队模型，同质并行省缓存</span>';
    }, 2000);

    State.setTimeout(function () {
        explain('③ 🎯 Coordinator：中心化协调者-工作者 —— Worker 只看到分配任务、靠协调器中转 + Scratchpad 共享、不共享缓存，适合「中央调度异质长流程」', 'info');
        codeHL([14, 18]);
        if ($('cvf-coord')) { $('cvf-coord').style.borderColor = 'var(--red)'; $('cvf-coord').style.background = 'rgba(239,68,68,0.06)'; $('cvf-coord').style.boxShadow = '0 0 12px rgba(239,68,68,0.25)'; }
        ['cvf-c0', 'cvf-c1', 'cvf-c2', 'cvf-c3', 'cvf-c4'].forEach(function (id) { if ($(id)) $(id).style.color = 'var(--red)'; });
        if ($('cvf-status')) $('cvf-status').innerHTML = '🎯 <span style="color:var(--red)">Coordinator：建筑工地模型，异质编排可控</span>';
    }, 3400);

    State.setTimeout(function () {
        explain('④ 故障恢复（依据 <task-notification> 的 status 字段）—— 可重试：带完整错误上下文继续同一 Worker；需调整：用已完成的 80% 写规格并标注待补充区域', 'info');
        codeHL([23, 26]);
        if ($('cvf-r0')) { $('cvf-r0').style.borderColor = 'var(--green)'; $('cvf-r0').style.color = 'var(--green)'; }
        if ($('cvf-r1')) { $('cvf-r1').style.borderColor = 'var(--yellow)'; $('cvf-r1').style.color = 'var(--yellow)'; }
        flyBall($('cvf-recover'), { dir: 'l2r', label: 'retry', color: 'var(--green)', dur: '1s' });
        if ($('cvf-status')) $('cvf-status').innerHTML = '🚑 充分利用已完成工作，不等完美信息（置信度标注 HIGH/MEDIUM/LOW）';
    }, 4800);

    State.setTimeout(function () {
        explain('⑤ 致命错误：无法恢复时标记整个任务失败上报用户。协调器靠 status 字段 + Scratchpad 部分结果 + 重新分配能力，优雅处理 Worker 失败与部分完成', 'warn');
        codeHL([27, 29]);
        if ($('cvf-r2')) { $('cvf-r2').style.borderColor = 'var(--red)'; $('cvf-r2').style.color = 'var(--red)'; }
        if ($('cvf-status')) $('cvf-status').innerHTML = '🛑 <span style="color:var(--red)">致命错误 → 标记失败上报</span>；多智能体中失败是常态而非例外';
    }, 6200);

    State.setTimeout(function () {
        explain('✓ 演示完成：选型决策 —— 独立的并行调查/搜索且想省缓存选 Fork；需要协调多步骤、Worker 间要共享知识的长流程选 Coordinator。二者互斥，故障恢复是 Coordinator 内置能力', 'success');
        codeHL([1, 2]);
        if ($('cvf-status')) $('cvf-status').innerHTML = '<span style="color:var(--green)">✓ Fork=同质并行省缓存　Coordinator=异质编排带恢复</span>';
        State.setRunning(mod, false);
    }, 7800);
};

})(window.Simulators);
