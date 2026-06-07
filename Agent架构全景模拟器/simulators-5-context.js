/**
 * 模块五 · 上下文管理 (context) —— 动画模拟器
 * 知识点: contextWindow / fourLevelCompaction / compactionPrompt / tokenBudget / circuitBreaker
 *
 * 画机制本身：
 *   - contextWindow：总窗口被「系统提示/工具定义/输出预留」逐段扣减，露出有效窗口；token 占用条增长逼近天花板
 *   - fourLevelCompaction：token 仪表逼近上限，依次触发 Snip→MicroCompact→Collapse→AutoCompact，占用条逐级回落（做最精）
 *   - compactionPrompt：双阶段 <analysis>/<summary> 结构化输出，9 章节约束，analysis 丢弃只留 summary
 *   - tokenBudget：多档阈值（警告/错误/自动压缩/阻塞）随 token 指针上移逐一点亮
 *   - circuitBreaker：consecutiveFailures 0→1→2→3 累加，达 3 跳闸 OPEN 退出循环
 * 每步用 codeHL 点亮 codes/code-5-context.js 对应行（行号不越界）。
 * 素材来源：claude-code-analysis-main/src/utils/context.ts、services/compact/{autoCompact,microCompact,prompt}.ts、书 07 章。
 */
(function (S) {

/* ═══════════════════════ 001 上下文窗口约束 ═══════════════════════ */
S.contextWindow = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🪟 上下文窗口约束 =====', 'info');
    explain('每轮对话都要把完整历史（系统提示+工具定义+对话+工具结果）打包重发给模型。历史只增不减，迟早撞上窗口天花板', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">🪟 有效窗口 = 总窗口 − 系统提示 − 工具定义 − 输出预留</div>
                <div style="font-size:10px;color:var(--text-dim);margin-bottom:4px">模型总上下文窗口（200,000 token）</div>
                <div id="cw-bar" style="display:flex;height:46px;border-radius:8px;overflow:hidden;border:1px solid var(--border);margin-bottom:12px;background:rgba(0,0,0,0.3)">
                    <div id="cw-sys" style="width:0%;background:rgba(168,85,247,0.5);display:flex;align-items:center;justify-content:center;font-size:9px;color:#fff;transition:width 0.7s;overflow:hidden"></div>
                    <div id="cw-tool" style="width:0%;background:rgba(234,179,8,0.5);display:flex;align-items:center;justify-content:center;font-size:9px;color:#fff;transition:width 0.7s;overflow:hidden"></div>
                    <div id="cw-out" style="width:0%;background:rgba(239,68,68,0.5);display:flex;align-items:center;justify-content:center;font-size:9px;color:#fff;transition:width 0.7s;overflow:hidden"></div>
                    <div id="cw-eff" style="width:100%;background:rgba(34,197,94,0.18);display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--green);transition:width 0.7s">有效窗口</div>
                </div>
                <div style="font-size:10px;color:var(--text-dim);margin-bottom:4px">对话历史 token 占用（每轮重发，只增不减）</div>
                <div id="cw-track" style="height:24px;background:rgba(255,255,255,0.05);border-radius:12px;overflow:hidden;position:relative;margin-bottom:10px">
                    <div id="cw-used" style="height:100%;width:5%;background:linear-gradient(90deg,var(--blue),var(--green));border-radius:12px;transition:width 0.8s"></div>
                    <div id="cw-ceiling" style="position:absolute;top:0;bottom:0;left:92%;width:2px;background:var(--red)"></div>
                </div>
                <div id="cw-status" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center;font-family:var(--mono)">总窗口 200,000 token —— 看似很大...</div>
            </div>`;
    }

    // ① 总窗口
    State.setTimeout(function () {
        explain('① 模型总上下文窗口默认 200,000 token（MODEL_CONTEXT_WINDOW_DEFAULT）。但这块「白板」并不能全部用来写对话', 'info');
        codeHL([6, 7]);
        if ($('cw-status')) $('cw-status').textContent = 'MODEL_CONTEXT_WINDOW_DEFAULT = 200,000';
    }, 600);

    // ② 扣系统提示
    State.setTimeout(function () {
        explain('② 先扣掉「系统提示」：Agent 的人格、规则、CLAUDE.md 等固定开销，约 3,000 token，每轮都在', 'info');
        codeHL([2, 3]);
        if ($('cw-sys')) { $('cw-sys').style.width = '8%'; $('cw-sys').textContent = '系统提示'; }
        if ($('cw-eff')) $('cw-eff').style.width = '92%';
        if ($('cw-status')) $('cw-status').innerHTML = '− 系统提示 ≈ 3,000 <span style="color:var(--purple)">（固定开销）</span>';
    }, 1700);

    // ③ 扣工具定义
    State.setTimeout(function () {
        explain('③ 再扣「工具定义」：所有可用工具的 JSON Schema 声明（Bash/Read/Edit...），约 10,000 token，也是每轮重发', 'info');
        codeHL([3, 4]);
        if ($('cw-tool')) { $('cw-tool').style.width = '12%'; $('cw-tool').textContent = '工具定义'; }
        if ($('cw-eff')) $('cw-eff').style.width = '80%';
        if ($('cw-status')) $('cw-status').innerHTML = '− 工具定义 ≈ 10,000 <span style="color:var(--yellow)">（工具 Schema）</span>';
    }, 2900);

    // ④ 扣输出预留
    State.setTimeout(function () {
        explain('④ 关键一步：扣「输出预留」min(模型最大输出, 20,000)。因为 AutoCompact 生成摘要本身要耗输出 token，不留就会陷入「压缩悖论」', 'warn');
        codeHL([9, 21]);
        if ($('cw-out')) { $('cw-out').style.width = '10%'; $('cw-out').textContent = '输出预留'; }
        if ($('cw-eff')) { $('cw-eff').style.width = '70%'; $('cw-eff').textContent = '有效窗口 183,616'; }
        if ($('cw-status')) $('cw-status').innerHTML = '− 输出预留 = min(16384, 20000) = <span style="color:var(--red)">16,384</span>';
    }, 4100);

    // ⑤ 计算结果
    State.setTimeout(function () {
        explain('⑤ 有效窗口 = 200,000 − 16,384 = 183,616 token，这才是真正能承载对话历史的空间', 'info');
        codeHL([24, 26]);
        if ($('cw-eff')) { $('cw-eff').style.background = 'rgba(34,197,94,0.3)'; $('cw-eff').style.boxShadow = '0 0 14px rgba(34,197,94,0.4)'; }
        if ($('cw-status')) $('cw-status').innerHTML = '有效窗口 = 200000 − 16384 = <span style="color:var(--green)">183,616 token</span>';
    }, 5300);

    // ⑥ token 占用条增长逼近天花板
    State.setTimeout(function () {
        explain('⑥ 随对话推进，历史只增不减地填满有效窗口 —— 逼近红线天花板，这就是必须做压缩的根本原因', 'warn');
        codeHL([2, 4]);
        if ($('cw-used')) { $('cw-used').style.width = '90%'; $('cw-used').style.background = 'linear-gradient(90deg,var(--yellow),var(--red))'; }
        flyBall($('cw-track'), { dir: 'l2r', label: '历史++', color: 'var(--red)', dur: '1s' });
        if ($('cw-status')) $('cw-status').innerHTML = '⚠️ 历史占用逼近天花板 → <span style="color:var(--red)">必须压缩兜底</span>';
    }, 6500);

    State.setTimeout(function () {
        explain('✓ 演示完成：有效窗口是被多项固定开销蚕食后的剩余空间，且会被只增不减的历史撑满 —— 压缩机制是长会话的生命线', 'success');
        codeHL([12, 21]);
        State.setRunning(mod, false);
    }, 8000);
};


/* ═══════════════════════ 002 四级渐进压缩 ═══════════════════════ */
S.fourLevelCompaction = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🪜 四级渐进压缩 =====', 'info');
    explain('token 逼近上限时分级应对：Snip→MicroCompact→Collapse→AutoCompact，成本从低到高，只有前一级不够才激活下一级', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:6px;font-weight:bold">🪜 token 仪表逼近上限 → 逐级压缩回落</div>
                <div style="display:flex;justify-content:space-between;font-size:9px;color:var(--text-muted);margin-bottom:2px"><span>占用率</span><span id="flc-pct">5%</span></div>
                <div id="flc-track" style="height:28px;background:rgba(255,255,255,0.05);border-radius:14px;overflow:hidden;position:relative;margin-bottom:4px">
                    <div id="flc-bar" style="height:100%;width:5%;background:linear-gradient(90deg,var(--blue),var(--green));border-radius:14px;transition:width 0.7s"></div>
                    <div style="position:absolute;top:0;bottom:0;left:95%;width:2px;background:var(--red)"></div>
                </div>
                <div id="flc-stage-line" style="text-align:center;font-size:10px;color:var(--text-muted);font-family:var(--mono);margin-bottom:12px">安全区（≤85%）</div>
                <div id="flc-levels" style="display:flex;gap:5px;margin-bottom:10px">
                    <div id="flc-l1" style="flex:1;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;opacity:0.45;transition:all 0.4s">
                        <div style="font-size:16px">✂️</div><div style="font-size:10px;color:var(--text-dim);font-weight:bold;margin-top:3px">L1 Snip</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:2px">裁剪旧结果</div>
                        <div style="font-size:8px;color:var(--green);margin-top:2px">无 LLM · ≈0</div>
                    </div>
                    <div id="flc-l2" style="flex:1;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;opacity:0.45;transition:all 0.4s">
                        <div style="font-size:16px">🧹</div><div style="font-size:10px;color:var(--text-dim);font-weight:bold;margin-top:3px">L2 MicroCompact</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:2px">时间触发清理</div>
                        <div style="font-size:8px;color:var(--green);margin-top:2px">无 LLM · 极低</div>
                    </div>
                    <div id="flc-l3" style="flex:1;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;opacity:0.45;transition:all 0.4s">
                        <div style="font-size:16px">🗂️</div><div style="font-size:10px;color:var(--text-dim);font-weight:bold;margin-top:3px">L3 Collapse</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:2px">主动重构</div>
                        <div style="font-size:8px;color:var(--yellow);margin-top:2px">部分 LLM · 中</div>
                    </div>
                    <div id="flc-l4" style="flex:1;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;opacity:0.45;transition:all 0.4s">
                        <div style="font-size:16px">📝</div><div style="font-size:10px;color:var(--text-dim);font-weight:bold;margin-top:3px">L4 AutoCompact</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:2px">全量摘要</div>
                        <div style="font-size:8px;color:var(--red);margin-top:2px">完整 LLM · 高</div>
                    </div>
                </div>
                <div id="flc-status" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center;font-family:var(--mono)">对话进行中，token 缓慢累积...</div>
            </div>`;
    }

    function setBar(pct, color) {
        if ($('flc-bar')) { $('flc-bar').style.width = pct + '%'; if (color) $('flc-bar').style.background = color; }
        if ($('flc-pct')) $('flc-pct').textContent = pct + '%';
    }
    function fireLevel(i, color) {
        var el = $('flc-l' + i);
        if (el) { el.style.opacity = '1'; el.style.borderColor = color; el.style.background = 'rgba(255,255,255,0.05)'; el.style.boxShadow = '0 0 12px ' + color; el.style.transform = 'translateY(-4px)'; }
    }
    function restLevel(i) { var el = $('flc-l' + i); if (el) el.style.transform = 'translateY(0)'; }

    // 爬升至警告
    State.setTimeout(function () {
        explain('① token 占用率爬升越过 85% 进入警告区。系统不会暴力截断，而是从最廉价的手段开始逐级应对', 'info');
        codeHL([1, 2]);
        setBar(86, 'linear-gradient(90deg,var(--yellow),var(--blue))');
        if ($('flc-stage-line')) { $('flc-stage-line').textContent = '⚠️ 警告区（85%-90%）'; $('flc-stage-line').style.color = 'var(--yellow)'; }
        if ($('flc-status')) $('flc-status').textContent = '占用 86% → 触发第一级压缩';
    }, 600);

    // L1 Snip
    State.setTimeout(function () {
        explain('② Level 1 · Snip（裁剪）：把旧工具结果替换成 [Old tool result content cleared] 标记，不调 LLM、成本≈0，仅释放 token 不破坏消息链', 'info');
        codeHL([4, 8]);
        fireLevel(1, 'var(--green)');
        setBar(80);
        if ($('flc-stage-line')) { $('flc-stage-line').textContent = '✂️ Snip 裁剪旧工具结果 → 回落到 80%'; $('flc-stage-line').style.color = 'var(--green)'; }
        if ($('flc-status')) $('flc-status').innerHTML = '✂️ Snip：标记清除旧结果 → <span style="color:var(--green)">86% → 80%</span>';
    }, 1900);

    // 再爬升 → L2 MicroCompact
    State.setTimeout(function () {
        explain('③ 对话继续、又冲到 90%。此时距上次助手消息已超时，服务端缓存过期 → Level 2 · MicroCompact 时间触发，保留最近 N 个、其余清成标记', 'info');
        codeHL([10, 16]);
        restLevel(1);
        fireLevel(2, 'var(--blue)');
        setBar(78);
        if ($('flc-stage-line')) { $('flc-stage-line').textContent = '🧹 MicroCompact 清理过期工具结果 → 回落到 78%'; $('flc-stage-line').style.color = 'var(--blue)'; }
        if ($('flc-status')) $('flc-status').innerHTML = '🧹 MicroCompact：缓存过期主动清理 → <span style="color:var(--blue)">90% → 78%</span>';
    }, 3300);

    // 再爬升 → L3 Collapse
    State.setTimeout(function () {
        explain('④ 仍然顶到 93%。Level 3 · Collapse（折叠）：90% 起主动 commit 重构、95% 阻止新 spawn，从「被动压缩」转为「主动重构」，保留更多原始细节', 'warn');
        codeHL([18, 20]);
        restLevel(2);
        fireLevel(3, 'var(--yellow)');
        setBar(70, 'linear-gradient(90deg,var(--blue),var(--yellow))');
        if ($('flc-stage-line')) { $('flc-stage-line').textContent = '🗂️ Collapse 选择性重构消息组 → 回落到 70%'; $('flc-stage-line').style.color = 'var(--yellow)'; }
        if ($('flc-status')) $('flc-status').innerHTML = '🗂️ Collapse：主动重构（90% commit / 95% 阻 spawn）→ <span style="color:var(--yellow)">93% → 70%</span>';
    }, 4700);

    // 最后顶到 95% → L4 AutoCompact
    State.setTimeout(function () {
        explain('⑤ 最后冲到 95%、前三级都救不回来 → Level 4 · AutoCompact（全量摘要）：调 LLM 把整段对话压成一条摘要，最贵的终极兜底，占用断崖式回落', 'error');
        codeHL([22, 28]);
        restLevel(3);
        fireLevel(4, 'var(--red)');
        setBar(35, 'linear-gradient(90deg,var(--green),var(--purple))');
        flyBall($('flc-track'), { dir: 'r2l', label: '摘要', color: 'var(--purple)', dur: '1s' });
        if ($('flc-stage-line')) { $('flc-stage-line').textContent = '📝 AutoCompact 全量摘要重写 → 断崖回落到 35%'; $('flc-stage-line').style.color = 'var(--purple)'; }
        if ($('flc-status')) $('flc-status').innerHTML = '📝 AutoCompact：LLM 全量摘要 → <span style="color:var(--purple)">95% → 35%</span>';
    }, 6100);

    State.setTimeout(function () {
        explain('✓ 演示完成：四级阶梯像衣物收纳 —— 先收不穿的(Snip)、压换季的(MicroCompact)、真空封存大件(Collapse)、最后全面整理(AutoCompact)。能用便宜的就绝不用贵的', 'success');
        codeHL([1, 2]);
        State.setRunning(mod, false);
    }, 7800);
};


/* ═══════════════════════ 003 压缩提示工程 ═══════════════════════ */
S.compactionPrompt = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📝 压缩提示工程 =====', 'info');
    explain('压缩质量取决于提示设计：双阶段 <analysis>/<summary> 输出 + 9 章节结构化约束，保证摘要不丢关键决策、约定与未完成任务', 'info');

    var sections = [
        '1. Primary Request 用户请求与意图',
        '2. Key Technical Concepts 关键技术概念',
        '3. Files and Code Sections 文件与代码',
        '4. Errors and fixes 错误与修复',
        '5. Problem Solving 问题求解',
        '6. All user messages 全部用户消息',
        '7. Pending Tasks 待办任务',
        '8. Current Work 当前工作',
        '9. Optional Next Step 下一步'
    ];

    if ($('dynamic-visual')) {
        var secHtml = sections.map(function (s, i) {
            return `<div id="cp-sec-${i}" style="padding:4px 6px;background:rgba(255,255,255,0.03);border-left:2px solid var(--border);border-radius:0 4px 4px 0;font-size:9px;color:var(--text-muted);transition:all 0.35s">${s}</div>`;
        }).join('');
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div id="cp-preamble" style="background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:8px;padding:8px;margin-bottom:10px;transition:all 0.4s">
                    <div style="font-size:10px;color:var(--text-muted);font-family:var(--mono)">🚫 NO_TOOLS_PREAMBLE：仅文本回复，禁止任何工具调用（受限 forked agent，最多 1 轮）</div>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">
                    <div id="cp-analysis" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:4px">&lt;analysis&gt; 思维草稿本</div>
                        <div style="font-size:9px;color:var(--text-muted);line-height:1.6">逐条梳理对话<br>识别关键决策<br>检查覆盖完整性</div>
                        <div id="cp-analysis-tag" style="font-size:9px;color:var(--text-muted);margin-top:6px">状态：待生成</div>
                    </div>
                    <div id="cp-summary" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--green);font-weight:bold;margin-bottom:4px">&lt;summary&gt; 正式摘要</div>
                        <div style="font-size:9px;color:var(--text-muted);line-height:1.6">结构化 9 章节<br>保留进新上下文</div>
                        <div id="cp-summary-tag" style="font-size:9px;color:var(--text-muted);margin-top:6px">状态：待生成</div>
                    </div>
                </div>
                <div id="cp-sections" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;margin-bottom:10px">${secHtml}</div>
                <div id="cp-status" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center;font-family:var(--mono)">等待压缩提示构建...</div>
            </div>`;
    }

    // ① NO_TOOLS_PREAMBLE
    State.setTimeout(function () {
        explain('① 提示开头是强硬的防工具调用前导：压缩跑在受限 forked agent（maxTurns=1），一次被拒的工具调用会让唯一一轮空转、输出为空', 'info');
        codeHL([4, 7]);
        if ($('cp-preamble')) { $('cp-preamble').style.borderColor = 'var(--red)'; $('cp-preamble').style.background = 'rgba(239,68,68,0.06)'; $('cp-preamble').style.borderStyle = 'solid'; }
        if ($('cp-status')) $('cp-status').textContent = 'NO_TOOLS_PREAMBLE：TEXT ONLY，工具调用一律拒绝';
    }, 600);

    // ② 双阶段结构
    State.setTimeout(function () {
        explain('② 要求模型输出两个 XML 块：<analysis> 是思维草稿本（组织思路），<summary> 是正式摘要 —— 思考是过程、摘要是结果', 'info');
        codeHL([9, 11]);
        if ($('cp-analysis')) { $('cp-analysis').style.borderColor = 'var(--purple)'; $('cp-analysis').style.boxShadow = '0 0 12px rgba(168,85,247,0.25)'; }
        if ($('cp-summary')) { $('cp-summary').style.borderColor = 'var(--green)'; $('cp-summary').style.boxShadow = '0 0 12px rgba(34,197,94,0.25)'; }
        if ($('cp-analysis-tag')) { $('cp-analysis-tag').textContent = '状态：思考中...'; $('cp-analysis-tag').style.color = 'var(--purple)'; }
        if ($('cp-summary-tag')) { $('cp-summary-tag').textContent = '状态：等待摘要'; $('cp-summary-tag').style.color = 'var(--text-muted)'; }
        if ($('cp-status')) $('cp-status').textContent = '模型输出 = <analysis> + <summary>';
    }, 1900);

    // ③ 9 章节逐一点亮
    State.setTimeout(function () {
        explain('③ <summary> 必须覆盖结构化 9 章节：从「用户请求/关键决策/文件改动」到「待办任务/当前工作/下一步」，确保不丢关键信息', 'info');
        codeHL([13, 22]);
        sections.forEach(function (s, i) {
            State.setTimeout(function () {
                var el = $('cp-sec-' + i);
                if (el) { el.style.borderLeftColor = 'var(--green)'; el.style.color = 'var(--text-dim)'; el.style.background = 'rgba(34,197,94,0.06)'; }
            }, i * 160);
        });
        if ($('cp-summary-tag')) { $('cp-summary-tag').textContent = '状态：填充 9 章节'; $('cp-summary-tag').style.color = 'var(--green)'; }
        if ($('cp-status')) $('cp-status').textContent = 'summary 9 章节：决策 / 约定 / 未完成任务全覆盖';
    }, 3200);

    // ④ 后处理：analysis 丢弃，summary 保留
    State.setTimeout(function () {
        explain('④ formatCompactSummary 后处理：丢弃 <analysis>（思考不计费、不进上下文），仅提取 <summary> 进入新会话 —— 双阶段完美解决「思考占位 vs 信息完整」的矛盾', 'info');
        codeHL([24, 28]);
        if ($('cp-analysis')) { $('cp-analysis').style.opacity = '0.3'; $('cp-analysis').style.borderColor = 'var(--red)'; $('cp-analysis').style.background = 'rgba(239,68,68,0.05)'; }
        if ($('cp-analysis-tag')) { $('cp-analysis-tag').textContent = '✗ 丢弃（省 token）'; $('cp-analysis-tag').style.color = 'var(--red)'; }
        if ($('cp-summary')) { $('cp-summary').style.background = 'rgba(34,197,94,0.12)'; $('cp-summary').style.boxShadow = '0 0 16px rgba(34,197,94,0.4)'; }
        if ($('cp-summary-tag')) { $('cp-summary-tag').textContent = '✓ 保留进新上下文'; $('cp-summary-tag').style.color = 'var(--green)'; }
        if ($('cp-summary')) flyBall($('cp-summary'), { dir: 'l2r', label: '✓', color: 'var(--green)', dur: '0.8s' });
        if ($('cp-status')) $('cp-status').innerHTML = 'strip(analysis) + extract(summary) → <span style="color:var(--green)">仅摘要进上下文</span>';
    }, 5300);

    State.setTimeout(function () {
        explain('✓ 演示完成：压缩提示就像给速记员的指令 —— 明确「记什么、不记什么、什么格式」。双阶段 + 9 章节约束让摘要既精炼又不丢关键状态', 'success');
        codeHL([1, 2]);
        State.setRunning(mod, false);
    }, 7000);
};


/* ═══════════════════════ 004 令牌预算追踪 ═══════════════════════ */
S.tokenBudget = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📊 令牌预算追踪 =====', 'info');
    explain('不止被动触发压缩，还主动追踪预算：calculateTokenWarningState 设多档阈值，token 逼近时逐档预警并触发对应级别压缩', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">📊 多档阈值预警（token 指针上行逐档触发）</div>
                <div style="display:flex;gap:12px;align-items:stretch">
                    <div style="flex:1.4;position:relative">
                        <div id="tb-track" style="height:200px;background:rgba(255,255,255,0.04);border-radius:10px;position:relative;overflow:hidden;border:1px solid var(--border)">
                            <div id="tb-zone-block" style="position:absolute;left:0;right:0;top:0;height:5%;background:rgba(239,68,68,0.18)"></div>
                            <div id="tb-zone-auto" style="position:absolute;left:0;right:0;top:5%;height:5%;background:rgba(239,68,68,0.10)"></div>
                            <div id="tb-zone-warn" style="position:absolute;left:0;right:0;top:10%;height:5%;background:rgba(234,179,8,0.10)"></div>
                            <div id="tb-fill" style="position:absolute;left:0;right:0;bottom:0;height:5%;background:linear-gradient(0deg,var(--blue),var(--green));transition:height 0.8s"></div>
                            <div id="tb-line-block" style="position:absolute;left:0;right:0;top:5%;height:2px;background:var(--red)"></div>
                            <div id="tb-line-auto" style="position:absolute;left:0;right:0;top:10%;height:2px;background:#ff8c00"></div>
                            <div id="tb-line-warn" style="position:absolute;left:0;right:0;top:15%;height:2px;background:var(--yellow)"></div>
                        </div>
                    </div>
                    <div style="flex:1;display:flex;flex-direction:column;gap:6px;justify-content:center">
                        <div id="tb-f-warn" style="padding:6px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-muted);transition:all 0.4s">🟡 isAboveWarningThreshold<br><span style="font-size:8px">阈值−20,000（85%）</span></div>
                        <div id="tb-f-auto" style="padding:6px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-muted);transition:all 0.4s">🟠 isAboveAutoCompactThreshold<br><span style="font-size:8px">阈值−13,000（90%）</span></div>
                        <div id="tb-f-block" style="padding:6px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-muted);transition:all 0.4s">🔴 isAtBlockingLimit<br><span style="font-size:8px">有效窗口−3,000（95%）</span></div>
                        <div id="tb-pct" style="padding:6px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--green);text-align:center;font-family:var(--mono)">percentLeft = 95%</div>
                    </div>
                </div>
                <div id="tb-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center;font-family:var(--mono)">token 用量低，安全区运行...</div>
            </div>`;
    }

    function setFill(h) { if ($('tb-fill')) $('tb-fill').style.height = h + '%'; }

    // ① 常量与分档
    State.setTimeout(function () {
        explain('① 预算靠一组缓冲常量分档：AUTOCOMPACT 13k、WARNING/ERROR 20k、MANUAL 3k。它们把有效窗口切成安全/警告/压缩/阻塞四个区间', 'info');
        codeHL([4, 7]);
        if ($('tb-status')) $('tb-status').textContent = '常量分档：13k / 20k / 20k / 3k 缓冲';
    }, 600);

    // ② 安全区
    State.setTimeout(function () {
        explain('② 用量在 85% 以下：percentLeft 充足，所有标志为 false，正常工作无需干预', 'info');
        codeHL([9, 13]);
        setFill(70);
        if ($('tb-pct')) { $('tb-pct').textContent = 'percentLeft = 30%'; $('tb-pct').style.color = 'var(--green)'; }
        if ($('tb-status')) $('tb-status').innerHTML = '<span style="color:var(--green)">安全区</span>：tokenUsage 70%，无预警';
    }, 1700);

    // ③ 越过警告线
    State.setTimeout(function () {
        explain('③ 越过警告线（阈值−20,000）：isAboveWarningThreshold 为 true → UI 黄色提醒，给用户留出反应时间', 'warn');
        codeHL([15, 21]);
        setFill(86);
        if ($('tb-f-warn')) { $('tb-f-warn').style.borderColor = 'var(--yellow)'; $('tb-f-warn').style.background = 'rgba(234,179,8,0.12)'; $('tb-f-warn').style.color = 'var(--yellow)'; }
        if ($('tb-pct')) { $('tb-pct').textContent = 'percentLeft = 14%'; $('tb-pct').style.color = 'var(--yellow)'; }
        if ($('tb-status')) $('tb-status').innerHTML = '🟡 <span style="color:var(--yellow)">警告区</span>：isAboveWarningThreshold = true';
    }, 2900);

    // ④ 越过自动压缩线
    State.setTimeout(function () {
        explain('④ 再越过自动压缩阈值（阈值−13,000）：isAboveAutoCompactThreshold 为 true → 主动触发对应级别压缩，不等撞墙', 'warn');
        codeHL([22, 23]);
        setFill(91);
        if ($('tb-f-auto')) { $('tb-f-auto').style.borderColor = '#ff8c00'; $('tb-f-auto').style.background = 'rgba(255,140,0,0.14)'; $('tb-f-auto').style.color = '#ff8c00'; }
        if ($('tb-pct')) { $('tb-pct').textContent = 'percentLeft = 5%'; $('tb-pct').style.color = '#ff8c00'; }
        flyBall($('tb-status'), { dir: 'l2r', label: '压缩', color: '#ff8c00', dur: '0.8s' });
        if ($('tb-status')) $('tb-status').innerHTML = '🟠 <span style="color:#ff8c00">压缩区</span>：isAboveAutoCompactThreshold = true → 触发压缩';
    }, 4100);

    // ⑤ 越过阻塞线
    State.setTimeout(function () {
        explain('⑤ 最高档阻塞线（有效窗口−3,000）：isAtBlockingLimit 为 true → 拒绝新请求，逼迫先压缩，守住最后底线', 'error');
        codeHL([17, 24]);
        setFill(96);
        if ($('tb-f-block')) { $('tb-f-block').style.borderColor = 'var(--red)'; $('tb-f-block').style.background = 'rgba(239,68,68,0.16)'; $('tb-f-block').style.color = 'var(--red)'; }
        if ($('tb-pct')) { $('tb-pct').textContent = 'percentLeft = 0%'; $('tb-pct').style.color = 'var(--red)'; }
        if ($('tb-status')) $('tb-status').innerHTML = '🔴 <span style="color:var(--red)">阻塞区</span>：isAtBlockingLimit = true → 拒绝新请求';
    }, 5300);

    State.setTimeout(function () {
        explain('✓ 演示完成：多档阈值把「快满了」拆成黄→橙→红三级信号，配合 percentLeft 提示用户主动 /compact，主动压缩永远优于被动撞墙', 'success');
        codeHL([28]);
        State.setRunning(mod, false);
    }, 6800);
};


/* ═══════════════════════ 005 压缩断路器 ═══════════════════════ */
S.circuitBreaker = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== ⚡ 压缩断路器 =====', 'info');
    explain('压缩可能反复失败。autoCompactTracking.consecutiveFailures 累加连续失败次数，达阈值 3 即跳闸退出，避免「出错→重试→再出错」死循环', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">⚡ consecutiveFailures 累加到 3 跳闸</div>
                <div style="display:flex;gap:12px;align-items:center;margin-bottom:12px">
                    <div id="cb-breaker" style="flex:1;background:rgba(0,0,0,0.3);border:2px solid var(--green);border-radius:10px;padding:14px;text-align:center;transition:all 0.5s">
                        <div style="font-size:26px">🔌</div>
                        <div id="cb-state" style="font-size:13px;color:var(--green);font-weight:bold;margin-top:6px;font-family:var(--mono)">CLOSED</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">正常工作 · 允许压缩</div>
                    </div>
                    <div style="flex:1.2">
                        <div style="font-size:10px;color:var(--text-dim);margin-bottom:4px">consecutiveFailures / 阈值 3</div>
                        <div id="cb-dots" style="display:flex;gap:8px;margin-bottom:8px">
                            <div id="cb-d0" style="flex:1;height:26px;background:rgba(255,255,255,0.05);border:1px solid var(--border);border-radius:6px;transition:all 0.4s"></div>
                            <div id="cb-d1" style="flex:1;height:26px;background:rgba(255,255,255,0.05);border:1px solid var(--border);border-radius:6px;transition:all 0.4s"></div>
                            <div id="cb-d2" style="flex:1;height:26px;background:rgba(255,255,255,0.05);border:1px solid var(--border);border-radius:6px;transition:all 0.4s"></div>
                        </div>
                        <div id="cb-counter" style="font-size:20px;color:var(--green);text-align:center;font-family:var(--mono);font-weight:bold">0</div>
                    </div>
                </div>
                <div id="cb-status" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center;font-family:var(--mono)">断路器初始 CLOSED，计数器 = 0</div>
            </div>`;
    }

    function setCounter(n, color) {
        if ($('cb-counter')) { $('cb-counter').textContent = String(n); $('cb-counter').style.color = color; }
        for (var i = 0; i < 3; i++) {
            var d = $('cb-d' + i);
            if (d) { if (i < n) { d.style.background = color; d.style.borderColor = color; } else { d.style.background = 'rgba(255,255,255,0.05)'; d.style.borderColor = 'var(--border)'; } }
        }
    }

    // ① 初始 CLOSED
    State.setTimeout(function () {
        explain('① 断路器初始为 CLOSED（闭合）：consecutiveFailures = 0，每轮检查若未达阈值就正常尝试压缩。阈值 MAX_CONSECUTIVE_AUTOCOMPACT_FAILURES = 3', 'info');
        codeHL([6]);
        if ($('cb-status')) $('cb-status').textContent = 'CLOSED · consecutiveFailures = 0';
    }, 600);

    // ② 压缩成功 → 计数清零
    State.setTimeout(function () {
        explain('② 一次压缩成功：返回 consecutiveFailures = 0，计数器清零。成功永远复位，这保证偶发失败不会累积', 'info');
        codeHL([16, 19]);
        setCounter(0, 'var(--green)');
        flyBall($('cb-status'), { dir: 'l2r', label: '✓', color: 'var(--green)', dur: '0.7s' });
        if ($('cb-status')) $('cb-status').innerHTML = '✓ compactConversation 成功 → <span style="color:var(--green)">consecutiveFailures = 0</span>';
    }, 1700);

    // ③ 第 1 次失败
    State.setTimeout(function () {
        explain('③ 压缩失败（如 prompt_too_long）：catch 分支把计数 +1 → 1，向上层 tracking 传递。但 1 < 3，下一轮仍会尝试', 'warn');
        codeHL([20, 23]);
        setCounter(1, 'var(--yellow)');
        if ($('cb-status')) $('cb-status').innerHTML = '✗ 失败 1 次 → consecutiveFailures = <span style="color:var(--yellow)">1</span>（仍 < 3）';
    }, 3000);

    // ④ 第 2 次失败
    State.setTimeout(function () {
        explain('④ 再次失败：计数 +1 → 2。注意失败不会复位，只有成功才清零 —— 连续性是断路器的核心', 'warn');
        codeHL([20, 23]);
        setCounter(2, '#ff8c00');
        if ($('cb-status')) $('cb-status').innerHTML = '✗ 连续失败 2 次 → consecutiveFailures = <span style="color:#ff8c00">2</span>（仍 < 3）';
    }, 4200);

    // ⑤ 第 3 次失败 → 跳闸 OPEN
    State.setTimeout(function () {
        explain('⑤ 第 3 次失败：计数达到 3 = 阈值 → 断路器跳闸 OPEN！下一轮入口处直接 return {wasCompacted:false}，不再发起注定失败的压缩', 'error');
        codeHL([11, 13]);
        setCounter(3, 'var(--red)');
        if ($('cb-breaker')) { $('cb-breaker').style.borderColor = 'var(--red)'; $('cb-breaker').style.background = 'rgba(239,68,68,0.1)'; $('cb-breaker').style.boxShadow = '0 0 18px rgba(239,68,68,0.4)'; }
        if ($('cb-state')) { $('cb-state').textContent = 'OPEN'; $('cb-state').style.color = 'var(--red)'; }
        if ($('cb-status')) $('cb-status').innerHTML = '⚡ <span style="color:var(--red)">跳闸 OPEN</span>：consecutiveFailures = 3 ≥ MAX → 熔断';
    }, 5400);

    // ⑥ 后续轮次被熔断跳过
    State.setTimeout(function () {
        explain('⑥ 此后每一轮：入口熔断检查命中，压缩请求被直接跳过 —— 真实数据：引入前 1,279 个会话曾连续失败 50+ 次（最高 3,272），每天浪费约 250K 次 API 调用', 'info');
        codeHL([9, 13]);
        flyBall($('cb-status'), { dir: 'l2r', label: 'skip', color: 'var(--red)', dur: '0.8s' });
        if ($('cb-status')) $('cb-status').innerHTML = '⛔ 后续轮次入口即 return → <span style="color:var(--red)">跳过压缩，退出死循环</span>';
    }, 6700);

    State.setTimeout(function () {
        explain('✓ 演示完成：断路器用一个计数器把「无限徒劳重试」变成「失败 3 次即止损」—— 成功清零、失败累加、达阈跳闸，是防雪崩的经典模式', 'success');
        codeHL([1, 2]);
        State.setRunning(mod, false);
    }, 8200);
};

})(window.Simulators);
