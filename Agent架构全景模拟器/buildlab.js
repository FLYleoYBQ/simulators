/**
 * 🏗️ 建造工坊 (BuildLab) —— 全屏「亲手建造一套 Agent Harness」连贯流水线动画
 *
 * 定位：用九阶段连贯流水线，演示从「该不该上 Harness」到「组装通电 + 可观测」的
 *       完整建造过程。中央是一台「逐步被组装的 Harness 机器」（主视觉），每进入一个
 *       阶段就给机器装上对应部件并点亮，已装部件保持点亮（体现逐步建造成型）；
 *       右侧代码面板复用项目统一的 codeHL 机制逐行高亮联动。
 *
 * 关键约束（全部遵守）：
 *   - 复用全局 codeHL / codeHLClear（来自 simulators-common.js），不自实现高亮。
 *   - 动画一律走 Utils.State.setTimeout（禁止裸 setTimeout），用 Utils.State 管理运行态。
 *   - 代码面板渲染成项目统一结构：.code-body > .code-line#cl-N > .ln + .lc。
 *   - 所有 DOM 访问防御（if (el) {...}），以适配 mock DOM 验收。
 *   - 配色用 CSS 变量：--blue 当前 / --yellow 警告 / --purple 关键 / --green 完成 /
 *     --red 拦截 / --text-dim、--border 常态。
 *
 * 对外接口：window.BuildLab、window.openBuildLab。
 */
(function () {
    'use strict';

    /* ───────────────────────── 颜色常量 ───────────────────────── */
    var COLOR = {
        blue:   'var(--blue)',      // 当前 / 进行中
        yellow: 'var(--yellow)',    // 比较 / 警告
        purple: 'var(--purple)',    // 关键
        green:  'var(--green)',     // 完成
        red:    'var(--red)',       // 拦截 / 危险
        pink:   'var(--pink)',      // 激活强调
        dim:    'var(--text-dim)',  // 常态
        muted:  'var(--text-muted)',
        border: 'var(--border)',
        text:   'var(--text)'
    };

    /* ───────────────────────── 阶段元数据（顺序与 key 已冻结） ───────────────────────── */
    // partKey: 该阶段在中央机器上对应的核心部件键（select/assemble/observability 为非核心部件阶段）
    var STAGES = [
        { key: 'select',        title: '⓪ 选型决策',   part: '决定该不该上 Harness',      icon: '🧭', partKey: null,         color: COLOR.purple },
        { key: 'loop',          title: '① 对话循环',   part: '心脏 · while(true) 环形主循环', icon: '🫀', partKey: 'loop',       color: COLOR.blue },
        { key: 'tools',         title: '② 工具系统',   part: '双手 · 工具调用',            icon: '🤲', partKey: 'tools',      color: COLOR.blue },
        { key: 'permission',    title: '③ 权限管线',   part: '护栏 · 四阶段闸门',          icon: '🛡️', partKey: 'permission', color: COLOR.yellow },
        { key: 'context',       title: '④ 上下文管理', part: '工作记忆 · token 占用条',    icon: '🧠', partKey: 'context',    color: COLOR.blue },
        { key: 'memory',        title: '⑤ 记忆系统',   part: '长期记忆 · 档案柜',          icon: '🗄️', partKey: 'memory',     color: COLOR.blue },
        { key: 'hooks',         title: '⑥ 钩子系统',   part: '扩展点 · 插孔',              icon: '🔌', partKey: 'hooks',      color: COLOR.blue },
        { key: 'assemble',      title: '⑦ 组装通电',   part: '六部件接线 · 跑通任务',      icon: '⚡', partKey: null,         color: COLOR.green },
        { key: 'observability', title: '⑧ 可观测性',   part: '仪表盘 · 四层逐层亮起',      icon: '📊', partKey: null,         color: COLOR.green }
    ];

    // 各阶段代码片段总行数（codeHL 行号严格 ≤ 此值，1-based）
    var LINES = {
        select: 16, loop: 25, tools: 22, permission: 22, context: 29,
        memory: 24, hooks: 29, assemble: 25, observability: 18
    };

    // 中央机器的六个核心部件（按建造顺序）
    var CORE_PARTS = [
        { pk: 'loop',       icon: '🫀', label: '对话循环' },
        { pk: 'tools',      icon: '🤲', label: '工具系统' },
        { pk: 'permission', icon: '🛡️', label: '权限护栏' },
        { pk: 'context',    icon: '🧠', label: '上下文' },
        { pk: 'memory',     icon: '🗄️', label: '记忆系统' },
        { pk: 'hooks',      icon: '🔌', label: '钩子系统' }
    ];

    /* ───────────────────────── 模块内部状态 ───────────────────────── */
    var state = {
        current: 'select',   // 当前阶段 key
        playing: false,      // 是否处于自动连播
        installed: {}        // 已装好的部件集合（key -> true）
    };

    /* ───────────────────────── 基础工具（全部防御式） ───────────────────────── */
    function byId(id) {
        return (typeof document !== 'undefined') ? document.getElementById(id) : null;
    }
    function U() {
        return (typeof window !== 'undefined') ? window.Utils : null;
    }
    function stageOf(key) {
        for (var i = 0; i < STAGES.length; i++) { if (STAGES[i].key === key) return STAGES[i]; }
        return null;
    }
    function indexOf(key) {
        for (var i = 0; i < STAGES.length; i++) { if (STAGES[i].key === key) return i; }
        return -1;
    }
    function escapeHtml(s) {
        return String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    // 定时器：必须走 Utils.State.setTimeout（禁止裸 setTimeout）
    function later(fn, ms) {
        var u = U();
        if (u && u.State && u.State.setTimeout) return u.State.setTimeout(fn, ms);
        return null;
    }
    function clearTimers() {
        var u = U();
        if (u && u.State && u.State.clearAll) u.State.clearAll();
    }
    function setRunning(v) {
        var u = U();
        if (u && u.State && u.State.setRunning) u.State.setRunning('buildlab', v);
    }

    // 代码联动高亮（复用全局 codeHL / codeHLClear）
    function hl(lines) {
        if (typeof window !== 'undefined' && typeof window.codeHL === 'function') window.codeHL(lines);
    }
    function hlClear() {
        if (typeof window !== 'undefined' && typeof window.codeHLClear === 'function') window.codeHLClear();
    }

    // 阶段说明：同时写入本视图 #bl-explain 与项目说明区（Utils.explain）
    function say(text, type) {
        var box = byId('bl-explain');
        if (box && typeof document !== 'undefined') {
            var item = document.createElement('div');
            item.className = 'bl-exp-item ' + (type || 'info');
            item.style.cssText = 'padding:4px 8px;margin:3px 0;border-left:3px solid ' +
                expColor(type) + ';font-size:12px;line-height:1.5;color:var(--text);' +
                'background:rgba(255,255,255,0.02);border-radius:0 4px 4px 0';
            item.textContent = text;
            box.appendChild(item);
            box.scrollTop = box.scrollHeight;
        }
        var u = U();
        if (u && u.explain) u.explain(text, type || 'info');
    }
    function expColor(type) {
        if (type === 'success') return COLOR.green;
        if (type === 'warn') return COLOR.yellow;
        if (type === 'danger') return COLOR.red;
        return COLOR.blue;
    }
    function clearExplain() {
        var box = byId('bl-explain');
        if (box) box.innerHTML = '';
    }

    // 给元素批量设置内联样式（防御式）
    function css(id, obj) {
        var e = byId(id);
        if (!e) return;
        for (var k in obj) { if (Object.prototype.hasOwnProperty.call(obj, k)) e.style[k] = obj[k]; }
    }
    // 点亮一个元素（进行中/激活）
    function activate(id, color) {
        css(id, { opacity: '1', borderColor: color, color: COLOR.text, boxShadow: '0 0 12px ' + color });
    }
    // 标记完成（绿色常亮）
    function complete(id) {
        css(id, { opacity: '1', borderColor: COLOR.green, color: COLOR.text, boxShadow: '0 0 10px ' + COLOR.green });
    }
    // 标记拦截/危险（红色）
    function blockEl(id) {
        css(id, { opacity: '1', borderColor: COLOR.red, color: COLOR.text, boxShadow: '0 0 12px ' + COLOR.red });
    }

    /* ═══════════════════════════════════════════════════════════════════
     *  HTML 构建：骨架 / 时间轴 / 中央机器 / 阶段工作区 / 代码面板
     * ═══════════════════════════════════════════════════════════════════ */

    // 时间轴：9 个节点，可点击切换，当前高亮
    function timelineHTML(activeKey) {
        var nodes = STAGES.map(function (s) {
            var on = s.key === activeKey;
            var done = !!state.installed[s.key];
            var bc = on ? COLOR.blue : (done ? COLOR.green : COLOR.border);
            var col = on ? COLOR.blue : (done ? COLOR.green : COLOR.dim);
            var bg = on ? 'rgba(0,229,255,0.10)' : 'transparent';
            return '<button class="bl-tl-node" data-stage="' + s.key + '" ' +
                'style="flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;' +
                'min-width:84px;padding:6px 8px;border:1px solid ' + bc + ';border-radius:8px;' +
                'background:' + bg + ';color:' + col + ';cursor:pointer;font-size:11px;transition:all .25s">' +
                '<span style="font-size:16px">' + s.icon + '</span>' +
                '<span style="white-space:nowrap;font-weight:bold">' + escapeHtml(s.title) + '</span>' +
                '</button>';
        }).join('<span style="flex:0 0 auto;color:var(--text-muted);align-self:center">→</span>');
        return '<div id="bl-timeline" style="display:flex;align-items:stretch;gap:4px;overflow-x:auto;' +
            'padding:8px;background:rgba(0,0,0,0.25);border:1px solid var(--border);border-radius:10px">' +
            nodes + '</div>';
    }

    // 中央机器底盘：六个核心部件徽章（已装亮、当前在装、未装暗）
    function chassisHTML(currentKey) {
        var st = stageOf(currentKey);
        var curPart = st ? st.partKey : null;
        var badges = CORE_PARTS.map(function (p) {
            var lit = !!state.installed[p.pk];
            var working = (curPart === p.pk) && !lit;
            var bc = lit ? COLOR.green : (working ? COLOR.blue : COLOR.border);
            var op = lit ? '1' : (working ? '0.75' : '0.35');
            var col = lit ? COLOR.text : (working ? COLOR.blue : COLOR.muted);
            var glow = lit ? '0 0 10px ' + COLOR.green : 'none';
            var dash = working ? 'dashed' : 'solid';
            return '<div id="bl-part-' + p.pk + '" style="flex:1 1 0;min-width:90px;text-align:center;' +
                'padding:10px 6px;border:1.5px ' + dash + ' ' + bc + ';border-radius:10px;opacity:' + op + ';' +
                'color:' + col + ';box-shadow:' + glow + ';transition:all .45s;background:rgba(0,0,0,0.2)">' +
                '<div style="font-size:22px;line-height:1">' + p.icon + '</div>' +
                '<div style="font-size:11px;margin-top:4px;font-weight:bold">' + p.label + '</div>' +
                '<div id="bl-part-' + p.pk + '-tag" style="font-size:9px;margin-top:2px;color:' +
                (lit ? COLOR.green : COLOR.muted) + '">' + (lit ? '已装 ✓' : (working ? '安装中…' : '未装')) + '</div>' +
                '</div>';
        }).join('');
        return '<div id="bl-machine" style="border:1px solid var(--border);border-radius:12px;padding:12px;' +
            'background:linear-gradient(180deg,rgba(168,85,247,0.05),rgba(0,0,0,0.25))">' +
            '<div style="font-size:12px;color:var(--purple);font-weight:bold;text-align:center;margin-bottom:8px">' +
            '🏗️ Agent Harness 机器 · 逐步建造成型</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:nowrap">' + badges + '</div>' +
            '</div>';
    }

    // 阶段工作区：每个阶段画「机制本身」
    function workspaceHTML(key) {
        var head = function (txt, color) {
            return '<div style="font-size:12px;font-weight:bold;color:' + (color || COLOR.blue) +
                ';text-align:center;margin-bottom:10px">' + txt + '</div>';
        };
        var boxStyle = function (id) {
            return 'id="' + id + '" style="opacity:0.4;transition:all .4s;border:1px solid var(--border);' +
                'border-radius:8px;padding:8px 10px;font-size:11px;color:var(--text-muted);text-align:center"';
        };
        var inner = '';

        if (key === 'select') {
            inner = head('🧭 选型决策树 · 该不该上 Harness？', COLOR.purple) +
                '<div style="display:flex;flex-direction:column;gap:8px;max-width:520px;margin:0 auto">' +
                '<div ' + boxStyle('bl-q1') + '>① 任务需要<b>多轮自主决策</b>吗？（非一问一答）</div>' +
                '<div ' + boxStyle('bl-q2') + '>② 需要<b>调用工具改变环境</b>（读写文件 / 执行命令）吗？</div>' +
                '<div ' + boxStyle('bl-q3') + '>③ 单次 prompt + 函数调用能否搞定？能 → 不必上 Harness</div>' +
                '<div ' + boxStyle('bl-q4') + '>④ 权衡：建造与维护成本 vs 自动化收益</div>' +
                '<div id="bl-verdict" style="opacity:0.4;transition:all .5s;border:1.5px dashed var(--border);' +
                'border-radius:8px;padding:10px;font-size:13px;font-weight:bold;text-align:center;color:var(--text-muted)">' +
                '结论：待评估</div>' +
                '</div>';
        } else if (key === 'loop') {
            inner = head('🫀 对话循环 · while(true) 环形主循环转一圈', COLOR.blue) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-r0') + '>建请求<br>messages</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-r1') + '>调模型<br>callModel</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-r2') + '>抽取<br>tool_use</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-r3') + '>执行<br>tool.execute</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-r4') + '>回灌<br>tool_result</div>' +
                '</div>' +
                '<div id="bl-loopback" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;' +
                'font-size:11px;color:var(--text-muted)">↺ continue：状态整体替换后回到顶部</div>';
        } else if (key === 'tools') {
            inner = head('🤲 工具系统 · buildTool 工厂装上「双手」', COLOR.blue) +
                '<div style="display:flex;gap:12px;justify-content:center;align-items:stretch">' +
                '<div style="flex:0 0 230px;border:1px solid var(--border);border-radius:10px;padding:10px;background:rgba(0,0,0,0.2)">' +
                '<div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:6px">buildTool({…})</div>' +
                '<div ' + boxStyle('bl-tf-name') + '>name: "read_file"</div>' +
                '<div ' + boxStyle('bl-tf-desc') + ' >description（模型据此选工具）</div>' +
                '<div ' + boxStyle('bl-tf-schema') + ' >inputSchema: Zod 校验</div>' +
                '<div ' + boxStyle('bl-tf-exec') + ' >execute() 真正执行</div>' +
                '</div>' +
                '<div style="flex:0 0 auto;align-self:center;color:var(--text-muted)">→ 注册 →</div>' +
                '<div id="bl-registry" style="flex:0 0 130px;align-self:center;opacity:0.4;transition:all .4s;' +
                'border:1.5px dashed var(--border);border-radius:10px;padding:14px 8px;text-align:center;font-size:11px;color:var(--text-muted)">🗂️ toolRegistry<br>循环按 name 查找</div>' +
                '</div>';
        } else if (key === 'permission') {
            inner = head('🛡️ 权限管线 · 四道闸门依次校验（任一拒绝即短路）', COLOR.yellow) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap">' +
                '<div id="bl-pkt" style="opacity:0.5;transition:all .4s;border:1px solid var(--blue);border-radius:50%;width:46px;height:46px;display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--blue)">请求</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-gate1') + '>闸门①<br>模式门</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-gate2') + '>闸门②<br>规则门</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-gate3') + '>闸门③<br>工具自检</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-gate4') + '>闸门④<br>用户确认</div>' +
                '</div>' +
                '<div id="bl-perm-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;font-size:11px;color:var(--text-muted)">checkToolPermission：allow / deny / ask</div>';
        } else if (key === 'context') {
            inner = head('🧠 上下文管理 · token 占用条逼近阈值触发压缩回落', COLOR.blue) +
                '<div style="max-width:480px;margin:0 auto">' +
                '<div style="position:relative;height:34px;background:rgba(0,0,0,0.35);border:1px solid var(--border);border-radius:8px;overflow:hidden">' +
                '<div id="bl-barfill" style="position:absolute;left:0;top:0;bottom:0;width:25%;background:var(--green);transition:width .8s ease,background .4s;border-radius:8px 0 0 8px"></div>' +
                '<div style="position:absolute;left:70%;top:0;bottom:0;width:0;border-left:2px dashed var(--yellow)"></div>' +
                '<div style="position:absolute;left:90%;top:0;bottom:0;width:0;border-left:2px dashed var(--red)"></div>' +
                '<div id="bl-barlabel" style="position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;font-size:11px;font-family:var(--mono);color:var(--text)">25% token</div>' +
                '</div>' +
                '<div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text-muted);margin-top:4px"><span>0</span><span style="color:var(--yellow)">70% snip</span><span style="color:var(--red)">90% summary</span></div>' +
                '<div id="bl-ctx-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;font-size:11px;color:var(--text-muted)">ContextManager 跟踪占用</div>' +
                '</div>';
        } else if (key === 'memory') {
            inner = head('🗄️ 记忆系统 · 长期记忆档案柜（提取 → 存档 → 检索注入）', COLOR.blue) +
                '<div style="display:flex;gap:12px;justify-content:center;align-items:center;flex-wrap:wrap">' +
                '<div id="bl-fact" style="opacity:0.4;transition:all .5s;flex:0 0 130px;border:1px solid var(--border);border-radius:8px;padding:8px;font-size:11px;color:var(--text-muted);text-align:center">💬 对话事实<br>extractAndStore</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div style="flex:0 0 200px;border:1px solid var(--border);border-radius:10px;padding:10px;background:rgba(0,0,0,0.2)">' +
                '<div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:6px;text-align:center">🗄️ MemoryStore 档案柜</div>' +
                '<div ' + boxStyle('bl-dr1') + ' >抽屉① 用户偏好</div>' +
                '<div ' + boxStyle('bl-dr2') + ' >抽屉② 项目事实</div>' +
                '<div ' + boxStyle('bl-dr3') + ' >抽屉③ 历史决策</div>' +
                '</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div id="bl-inject" style="opacity:0.4;transition:all .5s;flex:0 0 130px;border:1px solid var(--border);border-radius:8px;padding:8px;font-size:11px;color:var(--text-muted);text-align:center">↩️ 注入上下文<br>getRelevantMemories</div>' +
                '</div>';
        } else if (key === 'hooks') {
            inner = head('🔌 钩子系统 · 事件 + matcher 过滤 + spawn 超时 + 阻塞短路', COLOR.blue) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div id="bl-evt" style="opacity:0.5;transition:all .4s;border:1px solid var(--blue);border-radius:8px;padding:8px;font-size:11px;color:var(--blue);text-align:center">事件触发<br>PreToolUse</div>' +
                '<span style="color:var(--text-muted)">→ matcher →</span>' +
                '<div style="display:flex;flex-direction:column;gap:6px">' +
                '<div ' + boxStyle('bl-jack1') + '>插孔① 格式化钩子</div>' +
                '<div ' + boxStyle('bl-jack2') + '>插孔② 审计日志钩子</div>' +
                '<div ' + boxStyle('bl-jack3') + '>插孔③ 拦截校验钩子</div>' +
                '</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div id="bl-hook-out" style="opacity:0.4;transition:all .4s;border:1px solid var(--border);border-radius:8px;padding:8px;font-size:11px;color:var(--text-muted);text-align:center">spawn 子进程<br>10s 超时</div>' +
                '</div>';
        } else if (key === 'assemble') {
            inner = head('⚡ 组装通电 · 六部件按数据流接线，跑通一次完整任务', COLOR.green) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:3px;flex-wrap:wrap;font-size:10px">' +
                '<div id="bl-seg0" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">👤 用户请求</div>' +
                '<span id="bl-arr0" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-seg1" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">🫀 循环</div>' +
                '<span id="bl-arr1" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-seg2" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">🛡️ 护栏</div>' +
                '<span id="bl-arr2" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-seg3" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">🤲 双手</div>' +
                '<span id="bl-arr3" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-seg4" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">🧠🗄️ 上下文/记忆</div>' +
                '<span id="bl-arr4" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-seg5" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">🔌 钩子</div>' +
                '<span id="bl-arr5" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-seg6" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">✅ 结果</div>' +
                '</div>' +
                '<div id="bl-assemble-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;font-size:11px;color:var(--text-muted)">端到端数据流：等待通电…</div>';
        } else if (key === 'observability') {
            inner = head('📊 可观测性 · 仪表盘四层逐层亮起', COLOR.green) +
                '<div style="display:flex;flex-direction:column-reverse;gap:6px;max-width:460px;margin:0 auto">' +
                '<div ' + boxStyle('bl-l1') + ' >第①层 结构化日志（JSON logs）</div>' +
                '<div ' + boxStyle('bl-l2') + ' >第②层 聚合指标（metrics / usage）</div>' +
                '<div ' + boxStyle('bl-l3') + ' >第③层 分布式追踪（trace span）</div>' +
                '<div ' + boxStyle('bl-l4') + ' >第④层 异常检测 / 告警（alerting）</div>' +
                '</div>';
        }

        return '<div id="bl-work" style="margin-top:14px;border:1px solid var(--border);border-radius:12px;' +
            'padding:14px;background:rgba(0,0,0,0.2);min-height:160px">' + inner + '</div>';
    }

    // 中央舞台内容（机器底盘 + 阶段工作区）
    function stageHTML(key) {
        return chassisHTML(key) + workspaceHTML(key);
    }

    // 代码面板 .code-body（逐行 .code-line#cl-N），复用 codeHL 机制
    function codeBodyHTML(key) {
        var total = LINES[key] || 1;
        var raw = '', lang = 'TypeScript';
        var data = (typeof window !== 'undefined' && window.CODE_DATA_BUILDLAB) ? window.CODE_DATA_BUILDLAB[key] : null;
        if (data && typeof data === 'object') { raw = data.code || ''; lang = data.lang || lang; }
        else if (typeof data === 'string') { raw = data; }

        var lines;
        if (raw && raw.length) {
            lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
        } else {
            // 兜底：按该阶段约定行数生成占位行，保证 cl-1..cl-N 存在且 codeHL 不越界
            lines = [];
            for (var i = 1; i <= total; i++) {
                lines.push('// ' + key + ' · 代码第 ' + i + ' 行（接入 window.CODE_DATA_BUILDLAB 后显示真实源码）');
            }
        }
        var body = lines.map(function (line, idx) {
            var n = idx + 1;
            var lc = escapeHtml(line);
            if (lc === '') lc = '&nbsp;';
            return '<div class="code-line" id="cl-' + n + '"><span class="ln">' + n +
                '</span><span class="lc">' + lc + '</span></div>';
        }).join('');
        var st = stageOf(key);
        var title = st ? (st.icon + ' ' + st.title) : key;
        return '<div class="code-head" style="display:flex;justify-content:space-between;align-items:center;' +
            'padding:6px 10px;border-bottom:1px solid var(--border)">' +
            '<span class="code-title" style="font-size:12px;color:var(--text)">📄 建造代码 · ' + escapeHtml(title) +
            ' <small style="color:var(--text-dim)">' + escapeHtml(lang) + '</small></span></div>' +
            '<div class="code-body" id="bl-code-body" style="max-height:460px;overflow:auto;padding:6px 0">' + body + '</div>';
    }

    /* ═══════════════════════════════════════════════════════════════════
     *  对外渲染：renderShell / render
     * ═══════════════════════════════════════════════════════════════════ */

    // 整体骨架：时间轴 + （中央舞台 | 代码面板）+ 说明 + 控制条
    function renderShell() {
        return '' +
            '<div id="bl-root" style="display:flex;flex-direction:column;gap:12px;width:100%;color:var(--text)">' +
                timelineHTML(state.current) +
                '<div style="display:grid;grid-template-columns:1.35fr 1fr;gap:12px;align-items:start">' +
                    '<div id="bl-stage" style="min-height:340px;border:1px solid var(--border);border-radius:12px;' +
                        'padding:12px;background:rgba(0,0,0,0.15)">' + stageHTML(state.current) + '</div>' +
                    '<div id="bl-code" style="border:1px solid var(--border);border-radius:12px;overflow:hidden;' +
                        'background:rgba(0,0,0,0.25)">' + codeBodyHTML(state.current) + '</div>' +
                '</div>' +
                '<div id="bl-explain" style="max-height:140px;overflow:auto;border:1px solid var(--border);' +
                    'border-radius:10px;padding:8px 10px;background:rgba(0,0,0,0.2)"></div>' +
                '<div id="bl-controls" style="display:flex;gap:8px;align-items:center;justify-content:center;' +
                    'padding:8px;border:1px solid var(--border);border-radius:10px;background:rgba(0,0,0,0.2)">' +
                    '<button id="bl-prev" class="btn">⏮ 上一阶段</button>' +
                    '<button id="bl-play" class="btn primary">▶ 自动连播</button>' +
                    '<button id="bl-next" class="btn">下一阶段 ⏭</button>' +
                    '<button id="bl-reset" class="btn">🔄 重置</button>' +
                '</div>' +
            '</div>';
    }

    // 返回某阶段完整 HTML（含中央舞台 + 该阶段代码面板 .code-body）
    function render(stageKey) {
        var key = stageOf(stageKey) ? stageKey : state.current;
        return '' +
            '<div id="bl-stage" style="min-height:340px;border:1px solid var(--border);border-radius:12px;' +
                'padding:12px;background:rgba(0,0,0,0.15)">' + stageHTML(key) + '</div>' +
            '<div id="bl-code" style="border:1px solid var(--border);border-radius:12px;overflow:hidden;' +
                'background:rgba(0,0,0,0.25)">' + codeBodyHTML(key) + '</div>';
    }

    // 把某阶段的舞台与代码面板填进已有的骨架容器
    function paintStage(key) {
        var stage = byId('bl-stage');
        if (stage) stage.innerHTML = stageHTML(key);
        var code = byId('bl-code');
        if (code) code.innerHTML = codeBodyHTML(key);
        // 刷新时间轴高亮
        var tl = byId('bl-timeline');
        if (tl) tl.outerHTML; // 占位（避免某些静态分析告警）
        refreshTimeline();
    }

    // 重画时间轴节点状态（当前/已完成）
    function refreshTimeline() {
        for (var i = 0; i < STAGES.length; i++) {
            var s = STAGES[i];
            var node = nodeBtn(s.key);
            if (!node) continue;
            var on = s.key === state.current;
            var done = !!state.installed[s.key];
            node.style.borderColor = on ? COLOR.blue : (done ? COLOR.green : COLOR.border);
            node.style.color = on ? COLOR.blue : (done ? COLOR.green : COLOR.dim);
            node.style.background = on ? 'rgba(0,229,255,0.10)' : 'transparent';
        }
    }
    function nodeBtn(key) {
        if (typeof document === 'undefined' || !document.querySelector) return null;
        return document.querySelector('.bl-tl-node[data-stage="' + key + '"]');
    }

    /* ═══════════════════════════════════════════════════════════════════
     *  九阶段建造动画（每个 ≥4 步，配 codeHL，行号 ≤ LINES[key]）
     *  约定：playStage(key, onDone) 播完该阶段动画后调用 onDone（用于自动连播衔接）
     * ═══════════════════════════════════════════════════════════════════ */

    // 把核心部件标记为已装好（机器上对应徽章绿色常亮）
    function markInstalled(pk) {
        if (!pk) return;
        state.installed[pk] = true;
        complete('bl-part-' + pk);
        css('bl-part-' + pk, { border: '1.5px solid ' + COLOR.green });
        var tag = byId('bl-part-' + pk + '-tag');
        if (tag) { tag.textContent = '已装 ✓'; tag.style.color = COLOR.green; }
    }

    var PLAYERS = {
        // ⓪ 选型决策：决策树四问 + 结论
        select: function (done) {
            say('===== 🧭 ⓪ 选型决策 · 决定该不该上 Harness =====', 'info');
            later(function () { say('① 先看任务是否需要多轮自主决策（而非一问一答）', 'info'); hl([1, 3]); activate('bl-q1', COLOR.purple); }, 400);
            later(function () { say('② 再看是否需要调用工具改变环境（读写文件 / 执行命令）', 'info'); hl([4, 7]); activate('bl-q2', COLOR.purple); }, 1500);
            later(function () { say('③ 反问：单次 prompt + 函数调用能搞定吗？能则不必上 Harness', 'warn'); hl([8, 11]); activate('bl-q3', COLOR.yellow); }, 2600);
            later(function () { say('④ 权衡建造/维护成本 vs 自动化收益', 'info'); hl([12, 14]); activate('bl-q4', COLOR.blue); }, 3700);
            later(function () {
                say('✓ 结论：任务多轮 + 需操作环境 → 值得上 Harness，开始建造', 'success');
                hl([15, 16]);
                css('bl-verdict', { opacity: '1', border: '1.5px solid ' + COLOR.green, color: COLOR.green, boxShadow: '0 0 12px ' + COLOR.green });
                var v = byId('bl-verdict'); if (v) v.textContent = '结论：✅ 值得上 Harness —— 开始逐步建造';
                state.installed.select = true;
                refreshTimeline();
                if (done) done();
            }, 4900);
        },

        // ① 对话循环：环形主循环转一圈 + 装上「心脏」
        loop: function (done) {
            say('===== 🫀 ① 对话循环 · 给机器装上「心脏」=====', 'info');
            later(function () { say('① 建请求：把对话历史 messages 作为本轮输入', 'info'); hl([1, 4]); activate('bl-r0', COLOR.blue); }, 400);
            later(function () { say('② while(true) 内流式调模型 callModel', 'info'); hl([5, 9]); activate('bl-r1', COLOR.blue); }, 1500);
            later(function () { say('③ 从回复里抽取 type==="tool_use" 的块', 'info'); hl([10, 13]); activate('bl-r2', COLOR.yellow); }, 2600);
            later(function () { say('④ 执行工具 tool.execute，拿到结果', 'info'); hl([14, 18]); activate('bl-r3', COLOR.pink); }, 3700);
            later(function () { say('⑤ 回灌 tool_result 作为下一轮输入', 'info'); hl([19, 22]); activate('bl-r4', COLOR.green); }, 4800);
            later(function () {
                say('⑥ continue：状态整体替换后回到顶部 —— 环形主循环转完一圈', 'info');
                hl([23, 25]);
                css('bl-loopback', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                // 让一圈节点依次闪烁，体现"环"
                ['bl-r0', 'bl-r1', 'bl-r2', 'bl-r3', 'bl-r4'].forEach(function (id, i) {
                    later(function () { css(id, { boxShadow: '0 0 14px ' + COLOR.blue }); later(function () { css(id, { boxShadow: 'none' }); }, 280); }, i * 200);
                });
            }, 5900);
            later(function () {
                say('✓ 心脏装好：AsyncGenerator + while(true) 构成 Agent 心跳', 'success');
                hl([5, 9]);
                markInstalled('loop');
                if (done) done();
            }, 7400);
        },

        // ② 工具系统：buildTool 工厂 + 注册，装上「双手」
        tools: function (done) {
            say('===== 🤲 ② 工具系统 · 给机器装上「双手」=====', 'info');
            later(function () { say('① 用 buildTool 工厂定义工具，先起 name: "read_file"', 'info'); hl([1, 4]); activate('bl-tf-name', COLOR.purple); }, 400);
            later(function () { say('② 写 description —— 模型据此判断何时该用这个工具', 'info'); hl([5, 9]); activate('bl-tf-desc', COLOR.blue); }, 1500);
            later(function () { say('③ 用 Zod 定义 inputSchema，对模型给的参数做校验（fail-closed）', 'info'); hl([10, 14]); activate('bl-tf-schema', COLOR.yellow); }, 2600);
            later(function () { say('④ 实现 execute()：真正读文件并返回结果', 'info'); hl([15, 18]); activate('bl-tf-exec', COLOR.pink); }, 3700);
            later(function () { say('⑤ 注册进 toolRegistry，循环按 name 查找调用', 'info'); hl([19, 22]); activate('bl-registry', COLOR.green); }, 4800);
            later(function () {
                say('✓ 双手装好：循环现在能调用真实工具改变环境', 'success');
                hl([15, 18]);
                markInstalled('tools');
                if (done) done();
            }, 6200);
        },

        // ③ 权限管线：四道闸门依次亮/拦截，装上「护栏」
        permission: function (done) {
            say('===== 🛡️ ③ 权限管线 · 给机器装上「护栏」=====', 'info');
            later(function () { say('请求进入 checkToolPermission 四阶段闸门', 'info'); hl([1, 3]); activate('bl-pkt', COLOR.blue); }, 400);
            later(function () { say('① 闸门①模式门：plan 模式下写操作直接拒', 'info'); hl([4, 7]); complete('bl-gate1'); }, 1400);
            later(function () { say('② 闸门②规则门：匹配 allow/deny 规则列表', 'info'); hl([8, 11]); complete('bl-gate2'); }, 2400);
            later(function () { say('③ 闸门③工具自检：isReadOnly / isConcurrencySafe', 'info'); hl([12, 15]); complete('bl-gate3'); }, 3400);
            later(function () {
                say('④ 闸门④用户确认：危险写操作命中 → ask，拦下等待批准', 'warn');
                hl([16, 19]);
                blockEl('bl-gate4');
                activate('bl-pkt', COLOR.red);
                var p = byId('bl-pkt'); if (p) p.textContent = '拦截';
            }, 4400);
            later(function () {
                say('✓ 护栏装好：任一闸门拒绝即短路，返回 allow / deny / ask', 'success');
                hl([20, 22]);
                css('bl-perm-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                markInstalled('permission');
                if (done) done();
            }, 5800);
        },

        // ④ 上下文管理：token 占用条逼近阈值触发压缩回落，装上「工作记忆」
        context: function (done) {
            say('===== 🧠 ④ 上下文管理 · 给机器装上「工作记忆」=====', 'info');
            function setBar(pct, color, label) {
                css('bl-barfill', { width: pct + '%', background: color });
                var l = byId('bl-barlabel'); if (l) l.textContent = label;
            }
            later(function () { say('① ContextManager 跟踪每轮 token 占用', 'info'); hl([1, 5]); css('bl-ctx-note', { opacity: '1', color: COLOR.blue, borderColor: COLOR.blue }); setBar(35, COLOR.green, '35% token'); }, 500);
            later(function () { say('② 对话变长，占用持续上涨…', 'info'); hl([6, 11]); setBar(62, COLOR.green, '62% token'); }, 1700);
            later(function () { say('③ 越过 70% → 触发 microCompact / snip：剪裁旧的大块工具输出', 'warn'); hl([12, 17]); setBar(74, COLOR.yellow, '74% → snip 剪裁'); }, 2900);
            later(function () { say('④ 继续逼近 90% → 触发 autoCompact / summary：摘要压缩历史', 'danger'); hl([18, 23]); setBar(91, COLOR.red, '91% → summary 压缩'); }, 4100);
            later(function () {
                say('⑤ 压缩完成：占用回落到安全区，腾出工作记忆空间', 'success');
                hl([24, 29]);
                setBar(40, COLOR.green, '40% token（已回落）');
                markInstalled('context');
                if (done) done();
            }, 5500);
        },

        // ⑤ 记忆系统：提取→存档→检索注入，装上「长期记忆档案柜」
        memory: function (done) {
            say('===== 🗄️ ⑤ 记忆系统 · 给机器装上「长期记忆档案柜」=====', 'info');
            later(function () { say('① 从对话里 extractAndStore 抽取值得长期保留的事实', 'info'); hl([1, 5]); activate('bl-fact', COLOR.blue); }, 500);
            later(function () { say('② 分类归档：用户偏好 → 抽屉①', 'info'); hl([6, 10]); complete('bl-dr1'); }, 1600);
            later(function () { say('③ 项目事实 → 抽屉②；历史决策 → 抽屉③', 'info'); hl([11, 16]); complete('bl-dr2'); later(function () { complete('bl-dr3'); }, 350); }, 2700);
            later(function () { say('④ 新一轮任务：getRelevantMemories 按相关度检索', 'info'); hl([17, 21]); activate('bl-inject', COLOR.purple); }, 3900);
            later(function () {
                say('✓ 档案柜装好：相关记忆注入上下文，跨会话不再失忆', 'success');
                hl([22, 24]);
                complete('bl-inject');
                markInstalled('memory');
                if (done) done();
            }, 5200);
        },

        // ⑥ 钩子系统：事件 + matcher + spawn 超时 + 阻塞短路，装上「扩展点插孔」
        hooks: function (done) {
            say('===== 🔌 ⑥ 钩子系统 · 给机器装上「扩展点插孔」=====', 'info');
            later(function () { say('① 事件触发：PreToolUse 在工具执行前广播', 'info'); hl([1, 5]); activate('bl-evt', COLOR.blue); }, 500);
            later(function () { say('② matcher 过滤：只有命中匹配规则的钩子才被唤醒', 'info'); hl([6, 11]); complete('bl-jack1'); }, 1600);
            later(function () { say('③ 多个插孔按序执行：格式化、审计日志…', 'info'); hl([12, 17]); complete('bl-jack2'); }, 2700);
            later(function () { say('④ spawn 子进程执行钩子命令，10s 超时保护', 'info'); hl([18, 23]); activate('bl-hook-out', COLOR.purple); }, 3800);
            later(function () {
                say('⑤ 拦截校验钩子返回非零 → 阻塞短路，工具不执行', 'warn');
                hl([24, 29]);
                blockEl('bl-jack3');
            }, 4900);
            later(function () {
                say('✓ 插孔装好：不改核心即可在关键事件点注入自定义行为', 'success');
                hl([1, 5]);
                markInstalled('hooks');
                if (done) done();
            }, 6300);
        },

        // ⑦ 组装通电：六部件接线 + 跑通一次完整任务数据流
        assemble: function (done) {
            say('===== ⚡ ⑦ 组装通电 · 六部件接线，跑通一次完整任务 =====', 'info');
            // 先确保六个核心部件都显示为已装
            CORE_PARTS.forEach(function (p) { markInstalled(p.pk); });
            var segs = ['bl-seg0', 'bl-seg1', 'bl-seg2', 'bl-seg3', 'bl-seg4', 'bl-seg5', 'bl-seg6'];
            function lightSeg(i, color) {
                css(segs[i], { opacity: '1', borderColor: color, color: COLOR.text, boxShadow: '0 0 10px ' + color });
                if (i > 0) css('bl-arr' + (i - 1), { color: color });
            }
            later(function () { say('① 用户请求进入系统', 'info'); hl([1, 4]); lightSeg(0, COLOR.blue); }, 500);
            later(function () { say('② 心脏对话循环接管，调模型决定调用工具', 'info'); hl([5, 8]); lightSeg(1, COLOR.blue); }, 1500);
            later(function () { say('③ 经过权限护栏校验通过', 'info'); hl([9, 12]); lightSeg(2, COLOR.yellow); }, 2500);
            later(function () { say('④ 双手执行工具，改变环境', 'info'); hl([13, 16]); lightSeg(3, COLOR.pink); }, 3500);
            later(function () { say('⑤ 上下文/记忆更新并按需压缩与注入', 'info'); hl([17, 20]); lightSeg(4, COLOR.purple); }, 4500);
            later(function () { say('⑥ 钩子在关键节点触发扩展行为', 'info'); hl([21, 23]); lightSeg(5, COLOR.blue); }, 5500);
            later(function () {
                say('✓ 通电成功：六部件协同，端到端跑通一次完整任务', 'success');
                hl([24, 25]);
                lightSeg(6, COLOR.green);
                css('bl-assemble-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                var n = byId('bl-assemble-note'); if (n) n.textContent = '端到端数据流：✅ 已通电，任务闭环完成';
                state.installed.assemble = true;
                refreshTimeline();
                if (done) done();
            }, 6700);
        },

        // ⑧ 可观测性：仪表盘四层逐层亮起
        observability: function (done) {
            say('===== 📊 ⑧ 可观测性 · 仪表盘四层逐层亮起 =====', 'info');
            later(function () { say('① 第一层 结构化日志：每个动作落 JSON log', 'info'); hl([1, 4]); complete('bl-l1'); }, 500);
            later(function () { say('② 第二层 聚合指标：token、延迟、工具调用次数', 'info'); hl([5, 9]); complete('bl-l2'); }, 1600);
            later(function () { say('③ 第三层 分布式追踪：用 span 串起一次任务全链路', 'info'); hl([10, 13]); complete('bl-l3'); }, 2700);
            later(function () { say('④ 第四层 异常检测 / 告警：偏离基线即报警', 'warn'); hl([14, 17]); complete('bl-l4'); }, 3800);
            later(function () {
                say('✓ 全部点亮：Harness 从能跑到「可观测、可运维」，建造完成 🎉', 'success');
                hl([18, 18]);
                state.installed.observability = true;
                refreshTimeline();
                if (done) done();
            }, 5000);
        }
    };

    // 播放某阶段动画；playFromCurrent 决定播完是否自动衔接下一阶段
    function playStage(key, playNext) {
        var player = PLAYERS[key];
        if (!player) { if (playNext) advanceOrStop(); return; }
        player(function () {
            if (state.playing && playNext) {
                later(function () { advanceOrStop(); }, 900);
            } else if (!playNext) {
                // 单阶段模式：到此停下
                setRunning(false);
            }
        });
    }

    // 自动连播：前进到下一阶段并继续播；到最后一阶段则停下
    function advanceOrStop() {
        var idx = indexOf(state.current);
        if (idx < 0) idx = 0;
        if (idx >= STAGES.length - 1) {
            // 已是最后一阶段
            state.playing = false;
            setRunning(false);
            updatePlayBtn();
            say('🎉 九阶段建造流水线全部完成：一套 Agent Harness 已亲手搭成', 'success');
            return;
        }
        var nextKey = STAGES[idx + 1].key;
        state.current = nextKey;
        clearTimers();
        hlClear();
        paintStage(nextKey);
        playStage(nextKey, true);
    }

    function updatePlayBtn() {
        var btn = byId('bl-play');
        if (btn) btn.textContent = state.playing ? '⏸ 暂停连播' : '▶ 自动连播';
    }

    /* ═══════════════════════════════════════════════════════════════════
     *  对外控制：goToStage / play / pause / reset / current
     * ═══════════════════════════════════════════════════════════════════ */

    // 切到某阶段：渲染该阶段、清旧定时器、播放建造动画、codeHL 联动
    function goToStage(stageKey) {
        if (!stageOf(stageKey)) return;
        clearTimers();
        hlClear();
        setRunning(true);
        state.current = stageKey;
        paintStage(stageKey);
        // 单阶段切换：不自动连播（除非当前正处于 play 模式）
        playStage(stageKey, state.playing);
    }

    // 从当前阶段起自动连播到最后一阶段
    function play() {
        state.playing = true;
        updatePlayBtn();
        clearTimers();
        hlClear();
        setRunning(true);
        paintStage(state.current);
        playStage(state.current, true);
    }

    // 暂停自动连播
    function pause() {
        state.playing = false;
        setRunning(false);
        clearTimers();
        updatePlayBtn();
        say('⏸ 已暂停自动连播', 'warn');
    }

    // 回到第 0 阶段、清空、清定时器
    function reset() {
        state.playing = false;
        state.current = STAGES[0].key;
        state.installed = {};
        clearTimers();
        hlClear();
        setRunning(false);
        clearExplain();
        // 重画整个骨架（时间轴节点状态、机器、舞台、代码）
        var root = byId('bl-root');
        if (root) root.outerHTML = renderShell();
        bindControls();
        updatePlayBtn();
        say('🔄 已重置到 ⓪ 选型决策', 'info');
    }

    function current() {
        return state.current;
    }

    /* ───────────────────────── 事件绑定 ───────────────────────── */
    function bindControls() {
        var prev = byId('bl-prev');
        if (prev) prev.onclick = function () {
            state.playing = false; updatePlayBtn();
            var idx = indexOf(state.current);
            if (idx > 0) goToStage(STAGES[idx - 1].key);
        };
        var next = byId('bl-next');
        if (next) next.onclick = function () {
            state.playing = false; updatePlayBtn();
            var idx = indexOf(state.current);
            if (idx < STAGES.length - 1) goToStage(STAGES[idx + 1].key);
        };
        var playBtn = byId('bl-play');
        if (playBtn) playBtn.onclick = function () {
            if (state.playing) { pause(); } else { play(); }
        };
        var resetBtn = byId('bl-reset');
        if (resetBtn) resetBtn.onclick = function () { reset(); };

        // 时间轴节点点击切换
        if (typeof document !== 'undefined' && document.querySelectorAll) {
            var nodes = document.querySelectorAll('.bl-tl-node');
            for (var i = 0; i < nodes.length; i++) {
                (function (node) {
                    node.onclick = function () {
                        state.playing = false; updatePlayBtn();
                        var k = node.getAttribute('data-stage');
                        if (k) goToStage(k);
                    };
                })(nodes[i]);
            }
        }
    }

    /* ───────────────────────── 打开入口 ───────────────────────── */
    // 接线方可能把骨架塞进 #buildlab-modal 的 modal-body；这里提供一个便捷打开：
    // 找到容器 → 注入 renderShell → 绑定控制 → 渲染首阶段（不自动播放）
    function openBuildLab() {
        var host = byId('buildlab-body') || byId('buildlab-modal') || byId('bl-host');
        // 若宿主是 modal，尝试找到其 modal-body
        if (host && host.id === 'buildlab-modal' && host.querySelector) {
            var mb = host.querySelector('.modal-body');
            if (mb) host = mb;
        }
        if (host) {
            host.innerHTML = renderShell();
            bindControls();
        }
        // 显示 modal（若存在）
        var modal = byId('buildlab-modal');
        if (modal && modal.classList) modal.classList.add('show');
        // 渲染首阶段静态视图（不自动连播）
        state.playing = false;
        state.current = STAGES[0].key;
        state.installed = {};
        refreshTimeline();
        return state.current;
    }

    /* ───────────────────────── 导出 ───────────────────────── */
    if (typeof window !== 'undefined') {
        window.BuildLab = {
            stages: STAGES,
            lineCounts: LINES,
            renderShell: renderShell,
            render: render,
            goToStage: goToStage,
            bindControls: bindControls,
            play: play,
            pause: pause,
            reset: reset,
            current: current
        };
        window.openBuildLab = openBuildLab;
    }
})();
