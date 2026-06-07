/**
 * 模块三 · 权限管线 (permission) —— 动画模拟器
 * 知识点: fourStagePipeline / permissionContext / permissionModes / bashClassifier
 *
 * 画机制本身：
 *   - fourStagePipeline：工具调用依次过四道闸门，任一拦截即短路止步（闸门开/合）
 *   - permissionContext：ResolveOnce 单程机票 claim() 一次性占用
 *   - permissionModes：五种模式从严到宽谱系排布与逐一高亮
 *   - bashClassifier：规则前缀匹配 与 LLM 分类器 Promise.race 赛跑取先到者
 * 每步用 codeHL 点亮 codes/code-3-permission.js 对应行（行号不越界）。
 * 素材来源：claude-code-analysis-main/src/utils/permissions + analysis/02 + 书 04 章。
 */
(function (S) {

/* ═══════════════════════ 001 四阶段权限管线 ═══════════════════════ */
S.fourStagePipeline = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🚪 四阶段权限管线 =====', 'info');
    explain('每个工具调用执行前要过四道闸门：validateInput → checkPermissions → PreToolUse 钩子 → canUseTool，任一阶段定局即短路（Fail Fast 纵深防御）', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:6px;font-weight:bold">🛡️ 工具调用 → 四道安全闸门</div>
                <div id="fsp-req" style="text-align:center;font-family:var(--mono);font-size:11px;color:var(--yellow);margin-bottom:10px">📦 工具调用：Bash(npm test)</div>
                <div id="fsp-gates" style="display:flex;align-items:stretch;gap:4px;margin-bottom:12px">
                    <div id="fsp-g0" style="flex:1;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;transition:all 0.4s">
                        <div style="font-size:18px">🚧</div><div style="font-size:10px;color:var(--text-dim);margin-top:3px;font-weight:bold">① validateInput</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">Zod 输入校验</div>
                        <div id="fsp-g0s" style="font-size:9px;color:var(--text-muted);margin-top:4px">待检</div>
                    </div>
                    <div style="display:flex;align-items:center;color:var(--text-muted);font-size:12px">▶</div>
                    <div id="fsp-g1" style="flex:1;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;transition:all 0.4s">
                        <div style="font-size:18px">🚧</div><div style="font-size:10px;color:var(--text-dim);margin-top:3px;font-weight:bold">② checkPermissions</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">上下文评估</div>
                        <div id="fsp-g1s" style="font-size:9px;color:var(--text-muted);margin-top:4px">待检</div>
                    </div>
                    <div style="display:flex;align-items:center;color:var(--text-muted);font-size:12px">▶</div>
                    <div id="fsp-g2" style="flex:1;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;transition:all 0.4s">
                        <div style="font-size:18px">🚧</div><div style="font-size:10px;color:var(--text-dim);margin-top:3px;font-weight:bold">③ PreToolUse 钩子</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">deny/ask 规则</div>
                        <div id="fsp-g2s" style="font-size:9px;color:var(--text-muted);margin-top:4px">待检</div>
                    </div>
                    <div style="display:flex;align-items:center;color:var(--text-muted);font-size:12px">▶</div>
                    <div id="fsp-g3" style="flex:1;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;transition:all 0.4s">
                        <div style="font-size:18px">🚧</div><div style="font-size:10px;color:var(--text-dim);margin-top:3px;font-weight:bold">④ canUseTool</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">终局放行/确认</div>
                        <div id="fsp-g3s" style="font-size:9px;color:var(--text-muted);margin-top:4px">待检</div>
                    </div>
                </div>
                <div id="fsp-ball-track" style="position:relative;height:24px;background:rgba(0,0,0,0.25);border-radius:12px;margin-bottom:8px"></div>
                <div id="fsp-status" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center;font-family:var(--mono)">准备让工具调用进入管线...</div>
            </div>`;
    }

    function openGate(i, color, label) {
        var g = $('fsp-g' + i), s = $('fsp-g' + i + 's');
        if (g) { g.style.borderColor = color; g.style.background = 'rgba(34,197,94,0.08)'; g.style.boxShadow = '0 0 12px rgba(34,197,94,0.25)'; }
        if (s) { s.textContent = label; s.style.color = color; }
    }
    function shutGate(i, color, label) {
        var g = $('fsp-g' + i), s = $('fsp-g' + i + 's');
        if (g) { g.style.borderColor = color; g.style.background = 'rgba(239,68,68,0.12)'; g.style.boxShadow = '0 0 14px rgba(239,68,68,0.4)'; }
        if (s) { s.textContent = label; s.style.color = color; }
    }
    function dimGate(i) {
        var g = $('fsp-g' + i), s = $('fsp-g' + i + 's');
        if (g) { g.style.opacity = '0.35'; g.style.borderColor = 'var(--border)'; }
        if (s) { s.textContent = '已短路'; s.style.color = 'var(--text-muted)'; }
    }

    // ① validateInput
    State.setTimeout(function () {
        explain('① validateInput：先用 Zod Schema 校验输入合法性。校验失败不是「权限不足」而是「数据不合法」，会优雅降级为 ask 而非崩溃', 'info');
        codeHL([20, 21]);
        openGate(0, 'var(--green)', '✓ 校验通过');
        flyBall($('fsp-ball-track'), { dir: 'l2r', label: '调用', color: 'var(--blue)', dur: '1s' });
        if ($('fsp-status')) $('fsp-status').textContent = '① Zod 校验通过 → 数据合法，进入下一闸门';
    }, 600);

    // ② checkPermissions
    State.setTimeout(function () {
        explain('② checkPermissions：工具自身做精细的上下文评估（如 Bash 解析子命令、检查路径），返回 allow / deny / ask / passthrough', 'info');
        codeHL([18, 22]);
        openGate(1, 'var(--green)', '✓ passthrough');
        flyBall($('fsp-ball-track'), { dir: 'l2r', label: '调用', color: 'var(--blue)', dur: '1s' });
        if ($('fsp-status')) $('fsp-status').textContent = '② checkPermissions → passthrough（无意见，交后续阶段）';
    }, 1700);

    // ③ PreToolUse 钩子 / 规则匹配
    State.setTimeout(function () {
        explain('③ PreToolUse 钩子与规则匹配：按 deny > ask > allow 铁律检查七来源规则。本例无 deny、命中 allow 规则 Bash(npm:*) 直接放行', 'info');
        codeHL([6, 15]);
        openGate(2, 'var(--green)', '✓ allow 命中');
        flyBall($('fsp-ball-track'), { dir: 'l2r', label: '调用', color: 'var(--blue)', dur: '1s' });
        if ($('fsp-status')) $('fsp-status').textContent = '③ allow 规则命中 → 放行，无需用户确认';
    }, 2800);

    // ④ canUseTool 终局
    State.setTimeout(function () {
        explain('④ canUseTool：终局决定。四闸门全部放行，工具获准执行', 'info');
        codeHL([34, 38]);
        openGate(3, 'var(--green)', '✓ 放行执行');
        flyBall($('fsp-ball-track'), { dir: 'l2r', label: '✓', color: 'var(--green)', dur: '1s' });
        if ($('fsp-status')) { $('fsp-status').innerHTML = '✅ 四道闸门全部通过 → <span style="color:var(--green)">npm test 获准执行</span>'; }
    }, 3900);

    // 第二次演示：危险命令在第①道闸门 deny 短路
    State.setTimeout(function () {
        explain('🔁 换一个危险命令 Bash(rm -rf /)，看「任一闸门拦截即短路」如何工作', 'warn');
        if ($('fsp-req')) { $('fsp-req').textContent = '📦 工具调用：Bash(rm -rf /)'; $('fsp-req').style.color = 'var(--red)'; }
        // 重置闸门为待检
        [0, 1, 2, 3].forEach(function (i) {
            var g = $('fsp-g' + i), s = $('fsp-g' + i + 's');
            if (g) { g.style.opacity = '1'; g.style.borderColor = 'var(--border)'; g.style.background = 'rgba(0,0,0,0.3)'; g.style.boxShadow = 'none'; }
            if (s) { s.textContent = '待检'; s.style.color = 'var(--text-muted)'; }
        });
        if ($('fsp-status')) $('fsp-status').textContent = '危险命令进入管线...';
        codeHL([6, 9]);
    }, 5200);

    State.setTimeout(function () {
        explain('🛑 deny 规则 Bash(rm -rf *) 在闸门①命中 → 立即返回 deny，后续三道闸门完全不执行（Fail Fast 短路）', 'error');
        codeHL([7, 9]);
        shutGate(0, 'var(--red)', '✗ deny 拦截');
        flyBall($('fsp-ball-track'), { dir: 'l2r', label: '✗', color: 'var(--red)', dur: '0.7s' });
        State.setTimeout(function () { dimGate(1); }, 250);
        State.setTimeout(function () { dimGate(2); }, 450);
        State.setTimeout(function () { dimGate(3); }, 650);
        if ($('fsp-status')) $('fsp-status').innerHTML = '🛑 闸门① deny 短路 → <span style="color:var(--red)">rm -rf / 被拒绝，永不执行</span>';
    }, 6100);

    State.setTimeout(function () {
        explain('✓ 演示完成：四阶段管线是纵深防御 —— 没有单一「银弹」检查点，每一层都能独立短路，前一阶段定局后一阶段就不再跑', 'success');
        codeHL([3, 5]);
        State.setRunning(mod, false);
    }, 7600);
};


/* ═══════════════════════ 002 PermissionContext 与 ResolveOnce ═══════════════════════ */
S.permissionContext = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🎫 PermissionContext 与 ResolveOnce =====', 'info');
    explain('权限上下文是不可变快照，承载模式/规则/历史决策；ResolveOnce 像「单程机票」，claim() 兑换一次后他人无法再用，实现无锁的一次性授权', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">
                    <div id="pc-ctx" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;transition:all 0.4s">
                        <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:6px">🔒 ToolPermissionContext（不可变快照）</div>
                        <div style="font-family:var(--mono);font-size:9px;color:var(--text-dim);line-height:1.7">
                            <div id="pc-f0">readonly mode</div>
                            <div id="pc-f1">readonly alwaysAllowRules</div>
                            <div id="pc-f2">readonly alwaysDenyRules</div>
                            <div id="pc-f3">readonly alwaysAskRules</div>
                        </div>
                    </div>
                    <div id="pc-src" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;transition:all 0.4s">
                        <div style="font-size:11px;color:var(--yellow);font-weight:bold;margin-bottom:6px">⚖️ 决策来源（信任等级）</div>
                        <div style="font-family:var(--mono);font-size:9px;line-height:1.7">
                            <div id="pc-s0" style="color:var(--text-dim)">hook　　 最高（管理员意图）</div>
                            <div id="pc-s1" style="color:var(--text-dim)">user　　 居中（操作者选择）</div>
                            <div id="pc-s2" style="color:var(--text-dim)">classifier 最低（AI 判断）</div>
                        </div>
                    </div>
                </div>
                <div style="text-align:center;font-size:12px;color:var(--blue);font-weight:bold;margin-bottom:8px">🎫 ResolveOnce 单程机票 —— 多方竞争 claim()</div>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
                    <div id="pc-user" style="flex:1;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;transition:all 0.5s">
                        <div style="font-size:20px">🧑</div><div style="font-size:10px;color:var(--text-dim);margin-top:3px">用户点击「允许」</div>
                        <div id="pc-user-s" style="font-size:9px;color:var(--text-muted);margin-top:4px">等待中</div>
                    </div>
                    <div id="pc-ticket" style="min-width:96px;background:rgba(168,85,247,0.08);border:2px dashed var(--purple);border-radius:8px;padding:10px;text-align:center;transition:all 0.5s">
                        <div style="font-size:22px">🎫</div><div id="pc-ticket-s" style="font-size:9px;color:var(--purple);margin-top:4px;font-weight:bold">未兑换</div>
                    </div>
                    <div id="pc-clf" style="flex:1;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;transition:all 0.5s">
                        <div style="font-size:20px">🤖</div><div style="font-size:10px;color:var(--text-dim);margin-top:3px">分类器自动批准</div>
                        <div id="pc-clf-s" style="font-size:9px;color:var(--text-muted);margin-top:4px">等待中</div>
                    </div>
                </div>
                <div id="pc-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center;font-family:var(--mono)">claimed = false　delivered = false</div>
            </div>`;
    }

    // ① 不可变上下文
    State.setTimeout(function () {
        explain('① 上下文所有字段均为 readonly：每次权限更新产生新对象而非原地修改，确保并发下多工具读取的是确定性快照', 'info');
        codeHL([5, 11]);
        if ($('pc-ctx')) { $('pc-ctx').style.borderColor = 'var(--purple)'; $('pc-ctx').style.boxShadow = '0 0 12px rgba(168,85,247,0.25)'; }
        ['pc-f0', 'pc-f1', 'pc-f2', 'pc-f3'].forEach(function (id) { if ($(id)) $(id).style.color = 'var(--purple)'; });
    }, 600);

    // ② 决策三来源
    State.setTimeout(function () {
        explain('② 决策有三个来源，信任等级 hook > user > classifier：Hook 由管理员编写最可信，分类器是 AI 判断可能出错最低', 'info');
        codeHL([13, 17]);
        if ($('pc-src')) { $('pc-src').style.borderColor = 'var(--yellow)'; $('pc-src').style.boxShadow = '0 0 12px rgba(234,179,8,0.22)'; }
        if ($('pc-s0')) $('pc-s0').style.color = 'var(--green)';
        if ($('pc-s1')) $('pc-s1').style.color = 'var(--yellow)';
        if ($('pc-s2')) $('pc-s2').style.color = 'var(--red)';
    }, 1900);

    // ③ ResolveOnce 上场
    State.setTimeout(function () {
        explain('③ 进入 ask 状态：用户点击与分类器自动审批同时启动，都想 resolve 同一个权限请求 —— 竞争条件出现了', 'warn');
        codeHL([20, 23]);
        if ($('pc-user-s')) { $('pc-user-s').textContent = '思考中...'; $('pc-user-s').style.color = 'var(--blue)'; }
        if ($('pc-clf-s')) { $('pc-clf-s').textContent = '分析中...'; $('pc-clf-s').style.color = 'var(--blue)'; }
        if ($('pc-status')) $('pc-status').textContent = 'claimed = false　两个异步参与者赛跑中...';
    }, 3200);

    // ④ 分类器先 claim 成功
    State.setTimeout(function () {
        explain('④ 分类器先返回，调用 claim()：原子 check-and-mark，claimed 由 false 翻 true → 返回 true，抢到单程机票，独占决策权', 'info');
        codeHL([33, 36]);
        if ($('pc-clf')) { $('pc-clf').style.borderColor = 'var(--green)'; $('pc-clf').style.background = 'rgba(34,197,94,0.1)'; $('pc-clf').style.boxShadow = '0 0 14px rgba(34,197,94,0.35)'; }
        if ($('pc-clf-s')) { $('pc-clf-s').textContent = '✓ claim() = true'; $('pc-clf-s').style.color = 'var(--green)'; }
        if ($('pc-ticket')) { $('pc-ticket').style.borderStyle = 'solid'; $('pc-ticket').style.borderColor = 'var(--green)'; $('pc-ticket').style.background = 'rgba(34,197,94,0.12)'; }
        if ($('pc-ticket-s')) { $('pc-ticket-s').textContent = '已兑换 ✓'; $('pc-ticket-s').style.color = 'var(--green)'; }
        if ($('pc-status')) $('pc-status').innerHTML = 'claimed = <span style="color:var(--green)">true</span>　delivered = <span style="color:var(--green)">true</span>　🤖 分类器胜出';
    }, 4500);

    // ⑤ 用户后到 claim 失败
    State.setTimeout(function () {
        explain('⑤ 用户随后点击，也调用 claim()：但 claimed 已是 true → 返回 false，机票已被兑换，这次点击被安全丢弃，绝不会二次决策', 'info');
        codeHL([34]);
        if ($('pc-user')) { $('pc-user').style.borderColor = 'var(--red)'; $('pc-user').style.background = 'rgba(239,68,68,0.08)'; $('pc-user').style.opacity = '0.6'; }
        if ($('pc-user-s')) { $('pc-user-s').textContent = '✗ claim() = false'; $('pc-user-s').style.color = 'var(--red)'; }
        if ($('pc-status')) $('pc-status').innerHTML = '🧑 用户 claim() → <span style="color:var(--red)">false</span>（机票已被占用，安全丢弃）';
    }, 5900);

    State.setTimeout(function () {
        explain('✓ 演示完成：ResolveOnce 用一个 claimed 标志实现无锁互斥 —— 在 JS 单线程模型下保证「先到先得、只有一个决策者」，避免锁开销', 'success');
        codeHL([24, 29]);
        State.setRunning(mod, false);
    }, 7300);
};


/* ═══════════════════════ 003 五种权限模式谱系 ═══════════════════════ */
S.permissionModes = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🎚️ 五种权限模式谱系 =====', 'info');
    explain('从最严（default 逐次确认）到最宽（bypassPermissions 全放行）构成一条谱系；内部模式 auto/bubble 不对外暴露（信息隐藏）', 'info');

    var modes = [
        { id: 'default', icon: '🔒', name: 'default',           desc: '逐次确认，每次调用都问', color: 'var(--red)',    glow: 'rgba(239,68,68,0.3)',  hl: [5, 6],   ex: '① default（最严）：除 allow 规则放行的工具外，每次工具调用都需用户确认。最安全但最繁琐，适合日常交互式开发' },
        { id: 'plan',    icon: '📖', name: 'plan',              desc: '只读为主，写入被 deny',  color: 'var(--yellow)', glow: 'rgba(234,179,8,0.3)',  hl: [7, 8],   ex: '② plan：写入类工具(Edit/Write)返回 deny，只读类(Read/Grep/Glob)放行。「先理解后行动」，适合代码审查与架构分析' },
        { id: 'accept',  icon: '✏️', name: 'acceptEdits',       desc: '自动批准编辑，命令仍问', color: 'var(--purple)', glow: 'rgba(168,85,247,0.3)', hl: [9, 10],  ex: '③ acceptEdits：自动批准文件编辑，Bash 命令仍需确认。轻度自动化，减少编辑确认打扰' },
        { id: 'auto',    icon: '🤖', name: 'auto',              desc: 'AI 分类器自动审批',      color: 'var(--blue)',   glow: 'rgba(0,229,255,0.3)',  hl: [11, 12], ex: '④ auto：用 YOLO 分类器替代人工审批，「AI 监督 AI」。带 acceptEdits 快速路径、安全工具白名单、连续拒绝熔断三层优化' },
        { id: 'bypass',  icon: '⚡', name: 'bypassPermissions', desc: '除 deny 外全放行',       color: 'var(--green)',  glow: 'rgba(34,197,94,0.3)',  hl: [13, 14], ex: '⑤ bypassPermissions（最宽）：除 deny 规则与 safetyCheck 外全部自动放行。适合 CI/CD、容器隔离环境' }
    ];

    if ($('dynamic-visual')) {
        var cards = modes.map(function (m, i) {
            return `<div id="pm-${m.id}" style="flex:1;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;opacity:0.45;transition:all 0.45s">
                <div style="font-size:20px">${m.icon}</div>
                <div style="font-size:10px;color:var(--text-dim);margin-top:4px;font-weight:bold;font-family:var(--mono)">${m.name}</div>
                <div style="font-size:8px;color:var(--text-muted);margin-top:3px">${m.desc}</div>
                <div id="pm-${m.id}-tag" style="font-size:8px;color:var(--text-muted);margin-top:4px">　</div>
            </div>` + (i < modes.length - 1 ? '<div style="display:flex;align-items:center;color:var(--text-muted);font-size:11px">→</div>' : '');
        }).join('');
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;justify-content:space-between;font-size:10px;margin-bottom:6px">
                    <span style="color:var(--red)">◀ 严格（安全优先）</span>
                    <span style="color:var(--green)">宽松（效率优先）▶</span>
                </div>
                <div id="pm-bar" style="height:6px;border-radius:3px;background:linear-gradient(90deg,var(--red),var(--yellow),var(--purple),var(--blue),var(--green));margin-bottom:12px;opacity:0.7"></div>
                <div id="pm-spectrum" style="display:flex;align-items:stretch;gap:3px;margin-bottom:12px">${cards}</div>
                <div id="pm-bubble" style="background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:8px;padding:10px;text-align:center;opacity:0.4;transition:all 0.5s">
                    <span style="font-size:14px">🫧</span>
                    <span style="font-size:10px;color:var(--text-muted);font-family:var(--mono)">bubble（内部模式 · 不对外暴露）</span>
                    <div id="pm-bubble-s" style="font-size:8px;color:var(--text-muted);margin-top:3px">子智能体权限冒泡回主体，边界不超过主体</div>
                </div>
            </div>`;
    }

    // 逐一高亮五种模式
    modes.forEach(function (m, i) {
        State.setTimeout(function () {
            explain(m.ex, m.id === 'bypass' ? 'warn' : 'info');
            codeHL(m.hl);
            var el = $('pm-' + m.id), tag = $('pm-' + m.id + '-tag');
            if (el) { el.style.opacity = '1'; el.style.borderColor = m.color; el.style.background = 'rgba(255,255,255,0.04)'; el.style.boxShadow = '0 0 12px ' + m.glow; el.style.transform = 'translateY(-4px)'; }
            // 退回上一张的浮起
            if (i > 0) { var prev = $('pm-' + modes[i - 1].id); if (prev) prev.style.transform = 'translateY(0)'; }
            if (tag) { tag.textContent = (i === 0 ? '最严' : (m.id === 'bypass' ? '最宽' : '↔')); tag.style.color = m.color; }
        }, 600 + i * 1300);
    });

    // 内部模式 bubble + isExternal 信息隐藏
    State.setTimeout(function () {
        explain('🫧 bubble 是内部模式：主 Agent 生成子智能体时，子智能体权限「冒泡」回主体上下文，确保不会获得超出主体的权限', 'info');
        codeHL([23, 27]);
        var prev = $('pm-' + modes[modes.length - 1].id); if (prev) prev.style.transform = 'translateY(0)';
        if ($('pm-bubble')) { $('pm-bubble').style.opacity = '1'; $('pm-bubble').style.borderColor = 'var(--purple)'; $('pm-bubble').style.borderStyle = 'solid'; }
        if ($('pm-bubble-s')) $('pm-bubble-s').style.color = 'var(--text-dim)';
    }, 600 + modes.length * 1300);

    State.setTimeout(function () {
        explain('🔐 isExternalPermissionMode 守门：非 ant 用户永远看不到 auto/bubble —— 内外有别的类型设计是「信息隐藏」原则的体现', 'info');
        codeHL([17, 20]);
        if ($('pm-auto')) $('pm-auto').style.boxShadow = '0 0 10px rgba(168,85,247,0.3)';
    }, 600 + (modes.length + 1) * 1300);

    State.setTimeout(function () {
        explain('✓ 演示完成：五模式谱系覆盖从交互开发到自动化的完整场景；企业可组合「allow 规则 + auto 模式 + Hook 自动审批」减少打扰', 'success');
        codeHL([1, 2]);
        State.setRunning(mod, false);
    }, 600 + (modes.length + 2) * 1300);
};


/* ═══════════════════════ 004 Bash 规则匹配与推测分类器 ═══════════════════════ */
S.bashClassifier = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🏁 Bash 规则匹配与推测分类器 =====', 'info');
    explain('Bash 命令先按规则前缀快速匹配 allow/deny；命中不了时，推测性分类器用 Promise.race 让「LLM 分类」与「2 秒定时器」赛跑，谁先出结果用谁', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div id="bc-cmd" style="text-align:center;font-family:var(--mono);font-size:12px;color:var(--yellow);margin-bottom:10px">$ npm test</div>
                <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:6px">① 规则匹配谱系（从宽到窄）</div>
                <div id="bc-rules" style="display:flex;gap:6px;margin-bottom:12px">
                    <div id="bc-r-prefix" style="flex:1;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;padding:8px;text-align:center;transition:all 0.4s">
                        <div style="font-size:10px;color:var(--text-dim);font-weight:bold">前缀 :*</div>
                        <div style="font-family:var(--mono);font-size:9px;color:var(--text-muted);margin-top:3px">Bash(npm:*)</div>
                    </div>
                    <div id="bc-r-wild" style="flex:1;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;padding:8px;text-align:center;transition:all 0.4s">
                        <div style="font-size:10px;color:var(--text-dim);font-weight:bold">通配符 *</div>
                        <div style="font-family:var(--mono);font-size:9px;color:var(--text-muted);margin-top:3px">Bash(git commit *)</div>
                    </div>
                    <div id="bc-r-exact" style="flex:1;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;padding:8px;text-align:center;transition:all 0.4s">
                        <div style="font-size:10px;color:var(--text-dim);font-weight:bold">精确</div>
                        <div style="font-family:var(--mono);font-size:9px;color:var(--text-muted);margin-top:3px">Bash(npm test)</div>
                    </div>
                </div>
                <div style="font-size:11px;color:var(--pink);font-weight:bold;margin-bottom:6px">② Promise.race 赛跑（命中不了规则时）</div>
                <div style="margin-bottom:6px">
                    <div style="display:flex;justify-content:space-between;font-size:9px;color:var(--text-dim);margin-bottom:2px"><span>🤖 LLM 分类器</span><span id="bc-clf-t">—</span></div>
                    <div style="height:16px;background:rgba(0,0,0,0.3);border-radius:8px;overflow:hidden"><div id="bc-clf-bar" style="height:100%;width:0%;background:linear-gradient(90deg,var(--pink),var(--blue));transition:width 0.4s"></div></div>
                </div>
                <div style="margin-bottom:10px">
                    <div style="display:flex;justify-content:space-between;font-size:9px;color:var(--text-dim);margin-bottom:2px"><span>⏱️ 2 秒超时定时器</span><span id="bc-to-t">2.0s</span></div>
                    <div style="height:16px;background:rgba(0,0,0,0.3);border-radius:8px;overflow:hidden"><div id="bc-to-bar" style="height:100%;width:0%;background:var(--text-muted);transition:width 0.4s"></div></div>
                </div>
                <div id="bc-status" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center;font-family:var(--mono)">等待命令进入判定...</div>
            </div>`;
    }

    // ① 规则解析顺序
    State.setTimeout(function () {
        explain('① 解析规则的优先级是「从宽到窄」：先查 :* 前缀语法，再查通配符 *，最后回退到精确匹配', 'info');
        codeHL([6, 10]);
        if ($('bc-r-prefix')) { $('bc-r-prefix').style.borderColor = 'var(--blue)'; $('bc-r-prefix').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('bc-status')) $('bc-status').textContent = 'parseShellPermissionRule：先试前缀 :*';
    }, 600);

    // ② 前缀命中，规则匹配直接放行（快路径）
    State.setTimeout(function () {
        explain('② 命令 npm test 命中前缀规则 Bash(npm:*) → 规则匹配瞬间完成，直接放行，根本不需要启动分类器（最省）', 'info');
        codeHL([7, 9]);
        if ($('bc-r-prefix')) { $('bc-r-prefix').style.borderColor = 'var(--green)'; $('bc-r-prefix').style.background = 'rgba(34,197,94,0.12)'; $('bc-r-prefix').style.boxShadow = '0 0 12px rgba(34,197,94,0.3)'; }
        if ($('bc-status')) $('bc-status').innerHTML = '✅ 前缀 Bash(npm:*) 命中 → <span style="color:var(--green)">规则匹配直接放行（无需赛跑）</span>';
    }, 1800);

    // ③ 换无规则命令，启动赛跑
    State.setTimeout(function () {
        explain('③ 换命令 curl https://api.example.com，没有任何规则命中 → 进入 ask，此时启动「投机性分类器检查」与 2 秒定时器赛跑', 'warn');
        codeHL([17, 21]);
        if ($('bc-cmd')) { $('bc-cmd').textContent = '$ curl https://api.example.com'; $('bc-cmd').style.color = 'var(--red)'; }
        if ($('bc-r-prefix')) { $('bc-r-prefix').style.borderColor = 'var(--border)'; $('bc-r-prefix').style.background = 'rgba(0,0,0,0.3)'; $('bc-r-prefix').style.boxShadow = 'none'; }
        if ($('bc-status')) $('bc-status').textContent = 'Promise.race([classify, timeout(2000)]) 启动...';
        // 两条进度条同时推进
        var clf = 0, to = 0;
        var iv = State.setInterval(function () {
            clf += 22; to += 12;
            if ($('bc-clf-bar')) $('bc-clf-bar').style.width = Math.min(clf, 100) + '%';
            if ($('bc-to-bar')) $('bc-to-bar').style.width = Math.min(to, 100) + '%';
            if ($('bc-clf-t')) $('bc-clf-t').textContent = (clf / 100 * 2).toFixed(1) + 's';
            if (clf >= 100) { clearInterval(iv); }
        }, 200);
    }, 3100);

    // ④ 分类器先到（高置信），赢得 race
    State.setTimeout(function () {
        explain('④ 分类器在 ~1.1 秒内返回「高置信度匹配」→ 抢先于 2 秒定时器到达，Promise.race 取它的结果，自动放行', 'info');
        codeHL([23, 28]);
        if ($('bc-clf-bar')) { $('bc-clf-bar').style.width = '100%'; $('bc-clf-bar').style.background = 'var(--green)'; }
        if ($('bc-clf-t')) { $('bc-clf-t').textContent = '✓ 1.1s'; }
        if ($('bc-status')) $('bc-status').innerHTML = '🏁 分类器先到（high）→ <span style="color:var(--green)">自动放行，用户无感</span>';
        flyBall($('bc-status'), { dir: 'l2r', label: '✓', color: 'var(--green)', dur: '0.8s' });
    }, 5100);

    // ⑤ 反例：分类器低置信/超时 → 回退用户
    State.setTimeout(function () {
        explain('⑤ 反例：若分类器超过 2 秒未给出高置信结果，定时器先到 → race 返回 {matches:false}，回退到交互式提示让用户手动确认（尽力而为）', 'info');
        codeHL([30]);
        if ($('bc-to-bar')) { $('bc-to-bar').style.width = '100%'; $('bc-to-bar').style.background = 'var(--yellow)'; }
        if ($('bc-to-t')) $('bc-to-t').textContent = '✓ 2.0s';
        if ($('bc-clf-bar')) { $('bc-clf-bar').style.width = '60%'; $('bc-clf-bar').style.background = 'var(--text-muted)'; }
        if ($('bc-status')) $('bc-status').innerHTML = '⏱️ 定时器先到 → <span style="color:var(--yellow)">回退用户确认</span>（2s 是延迟与体验的甜蜜点）';
    }, 6700);

    State.setTimeout(function () {
        explain('✓ 演示完成：规则前缀匹配保证精度与零延迟，Promise.race 让分类器「尽力而为」不阻塞体验，二者兼顾精细与快速', 'success');
        codeHL([1, 3]);
        State.setRunning(mod, false);
    }, 8200);
};

})(window.Simulators);
