/**
 * 模块一 · 范式与心跳 —— 动画模拟器
 * 知识点: paradigmShift / harnessVsWrapper / fivePrinciples / techStack /
 *         mainLoop / turnLifecycle / queryDeps / stateTransition
 *
 * 画机制本身（范式转变 / 挑战逐项亮起 / 原则连线 / 技术栈逐行 /
 * while 环形主循环 / Turn 时序 / 依赖注入切换 / 不可变状态整体替换）。
 * 每步用 codeHL 点亮 codes/code-1-paradigm.js 对应行（行号不越界）。
 */
(function (S) {

/* ═══════════════════════ 001 智能体编程新范式 ═══════════════════════ */
S.paradigmShift = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🧠 智能体编程新范式 =====', 'info');
    explain('LLM 从「只会说话的对话伙伴」演进为「编排工具的推理引擎」', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
                    <div id="ps-old" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:12px;transition:all 0.5s">
                        <div style="font-size:12px;color:var(--text-dim);font-weight:bold;text-align:center;margin-bottom:8px">旧范式 · 对话伙伴（封闭盒子）</div>
                        <div style="display:flex;align-items:center;justify-content:center;gap:10px">
                            <div style="text-align:center"><div style="font-size:22px">👤</div><div style="font-size:9px;color:var(--text-muted)">人类</div></div>
                            <div id="ps-old-pipe" style="position:relative;width:60px;height:26px;background:rgba(0,0,0,0.3);border-radius:4px"></div>
                            <div id="ps-llm-old" style="text-align:center;padding:8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:22px">🧠</div><div style="font-size:9px;color:var(--text-muted)">LLM</div></div>
                        </div>
                        <div id="ps-old-out" style="margin-top:8px;font-family:var(--mono);font-size:10px;color:var(--text-dim);text-align:center;min-height:16px">仅输出纯文本…</div>
                        <div style="margin-top:6px;font-size:9px;color:var(--text-muted);text-align:center">🔒 不能读文件 / 跑命令 / 操作 Git</div>
                    </div>
                    <div id="ps-new" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:12px;transition:all 0.5s">
                        <div style="font-size:12px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:8px">新范式 · 推理引擎（编排器）</div>
                        <div style="text-align:center"><div id="ps-llm-new" style="display:inline-block;padding:8px 14px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><span style="font-size:22px">🧠</span><div style="font-size:9px;color:var(--text-muted)">推理引擎</div></div></div>
                        <div id="ps-tools" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px">
                            <div id="ps-t0" style="text-align:center;padding:6px 2px;border:1px solid var(--border);border-radius:6px;opacity:0.25;transition:all 0.4s"><div style="font-size:16px">📄</div><div style="font-size:8px;color:var(--text-muted)">文件</div></div>
                            <div id="ps-t1" style="text-align:center;padding:6px 2px;border:1px solid var(--border);border-radius:6px;opacity:0.25;transition:all 0.4s"><div style="font-size:16px">🔀</div><div style="font-size:8px;color:var(--text-muted)">Git</div></div>
                            <div id="ps-t2" style="text-align:center;padding:6px 2px;border:1px solid var(--border);border-radius:6px;opacity:0.25;transition:all 0.4s"><div style="font-size:16px">⌨️</div><div style="font-size:8px;color:var(--text-muted)">终端</div></div>
                            <div id="ps-t3" style="text-align:center;padding:6px 2px;border:1px solid var(--border);border-radius:6px;opacity:0.25;transition:all 0.4s"><div style="font-size:16px">🔍</div><div style="font-size:8px;color:var(--text-muted)">搜索</div></div>
                        </div>
                        <div id="ps-new-status" style="margin-top:8px;font-size:9px;color:var(--text-muted);text-align:center;min-height:14px"></div>
                    </div>
                </div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 旧范式：人类提问 → LLM 生成一段文本 → 等待下一问，整个交互同步、单轮、纯文本', 'info');
        codeHL([4, 8]);
        if ($('ps-old')) { $('ps-old').style.borderColor = 'var(--yellow)'; }
        flyBall($('ps-old-pipe'), { dir: 'l2r', label: '问', color: 'var(--yellow)', dur: '0.8s' });
        if ($('ps-old-out')) $('ps-old-out').textContent = '"这是一段建议代码…"';
    }, 600);

    State.setTimeout(function () {
        explain('② 核心局限：LLM 只能「说话」，每次与外部世界交互都要人类当「胶水」手动搬运 → 低效易错', 'warn');
        codeHL([10, 11]);
        if ($('ps-llm-old')) { $('ps-llm-old').style.borderColor = 'var(--red)'; $('ps-llm-old').style.background = 'rgba(239,68,68,0.08)'; }
    }, 2000);

    State.setTimeout(function () {
        explain('③ 范式转移：当 LLM 开始「决定调用什么工具、传什么参数、如何处理结果」，它成为任务编排器', 'info');
        codeHL([13, 15]);
        if ($('ps-new')) { $('ps-new').style.borderColor = 'var(--blue)'; }
        if ($('ps-llm-new')) { $('ps-llm-new').style.borderColor = 'var(--blue)'; $('ps-llm-new').style.background = 'rgba(0,229,255,0.08)'; }
    }, 3600);

    State.setTimeout(function () {
        explain('④ 工具调用 = LLM 与真实世界的握手：接上文件/Git/终端/搜索，封闭系统变开放系统', 'info');
        codeHL([16, 18]);
        ['ps-t0', 'ps-t1', 'ps-t2', 'ps-t3'].forEach(function (id, i) {
            State.setTimeout(function () {
                var el = $(id);
                if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--green)'; el.style.background = 'rgba(34,197,94,0.08)'; }
                if ($('ps-new-status')) $('ps-new-status').textContent = '🤝 已连上 ' + (i + 1) + ' / 4 类工具';
            }, i * 450);
        });
    }, 5200);

    State.setTimeout(function () {
        explain('⑤ 编排闭环：reason → tool_use → execute → 结果回灌 context，直到给出纯文本回复才结束', 'info');
        codeHL([17, 20]);
        if ($('ps-llm-new')) $('ps-llm-new').style.boxShadow = '0 0 18px rgba(0,229,255,0.5)';
    }, 7400);

    State.setTimeout(function () {
        explain('✓ 范式转移完成：LLM 从「被动文本生成器」变为「主动任务编排器」，催生 Agent Harness 运行时', 'success');
        codeHL([23, 24]);
        State.setRunning(mod, false);
    }, 8800);
};

/* ═══════════════════════ 002 Harness vs 简单封装 ═══════════════════════ */
S.harnessVsWrapper = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ⚙️ Harness vs 简单封装 =====', 'info');
    explain('左：玩具级 while 循环（假设一切理想）；右：Harness 直面六大工程挑战', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:0.85fr 1.15fr;gap:14px;align-items:start">
                    <div id="hw-naive" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:12px;transition:all 0.5s">
                        <div style="font-size:12px;color:var(--text-dim);font-weight:bold;text-align:center;margin-bottom:8px">朴素封装（玩具级）</div>
                        <pre style="font-family:var(--mono);font-size:10px;color:var(--text-dim);line-height:1.7;margin:0">while (true) {
  callAPI()        <span style="color:var(--text-muted)">// 假设永不超时</span>
  parseResponse()  <span style="color:var(--text-muted)">// 假设格式永对</span>
  executeTool()    <span style="color:var(--text-muted)">// 假设都安全</span>
}</pre>
                        <div id="hw-naive-warn" style="margin-top:8px;font-size:9px;color:var(--text-muted);text-align:center;min-height:14px">隐含假设：窗口无限…</div>
                    </div>
                    <div style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:12px">
                        <div style="font-size:12px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:8px">Agent Harness · 六大工程挑战</div>
                        <div id="hw-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
                            <div id="hw-c0" style="padding:7px;border:1px solid var(--border);border-radius:6px;opacity:0.25;transition:all 0.45s"><div style="font-size:11px">🌊 流式输出</div><div style="font-size:8px;color:var(--text-muted)">增量渲染/可中断/背压</div></div>
                            <div id="hw-c1" style="padding:7px;border:1px solid var(--border);border-radius:6px;opacity:0.25;transition:all 0.45s"><div style="font-size:11px">🛡️ 权限管控</div><div style="font-size:8px;color:var(--text-muted)">rm -rf 必拦/分层判定</div></div>
                            <div id="hw-c2" style="padding:7px;border:1px solid var(--border);border-radius:6px;opacity:0.25;transition:all 0.45s"><div style="font-size:11px">🪟 上下文管理</div><div style="font-size:8px;color:var(--text-muted)">分级压缩不丢关键</div></div>
                            <div id="hw-c3" style="padding:7px;border:1px solid var(--border);border-radius:6px;opacity:0.25;transition:all 0.45s"><div style="font-size:11px">🔧 错误恢复</div><div style="font-size:8px;color:var(--text-muted)">超时/截断有策略</div></div>
                            <div id="hw-c4" style="padding:7px;border:1px solid var(--border);border-radius:6px;opacity:0.25;transition:all 0.45s"><div style="font-size:11px">💾 状态持久化</div><div style="font-size:8px;color:var(--text-muted)">中断恢复/不可变</div></div>
                            <div id="hw-c5" style="padding:7px;border:1px solid var(--border);border-radius:6px;opacity:0.25;transition:all 0.45s"><div style="font-size:11px">🧩 可扩展性</div><div style="font-size:8px;color:var(--text-muted)">第三方工具/MCP</div></div>
                        </div>
                        <div id="hw-count" style="margin-top:8px;height:8px;background:rgba(255,255,255,0.05);border-radius:4px;overflow:hidden"><div id="hw-bar" style="height:100%;width:0%;background:linear-gradient(90deg,var(--blue),var(--purple));transition:width 0.4s"></div></div>
                    </div>
                </div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 朴素封装就是一个 while 循环：调 API → 解析 → 执行工具，简单但脆弱', 'info');
        codeHL([5, 9]);
        if ($('hw-naive')) $('hw-naive').style.borderColor = 'var(--yellow)';
    }, 600);

    State.setTimeout(function () {
        explain('② 它隐含四个假设：不超时 / 格式永对 / 窗口无限 / 操作都安全 —— 生产环境逐个被打破', 'warn');
        codeHL(12);
        if ($('hw-naive')) { $('hw-naive').style.borderColor = 'var(--red)'; $('hw-naive').style.background = 'rgba(239,68,68,0.06)'; }
        if ($('hw-naive-warn')) { $('hw-naive-warn').textContent = '⚠️ 每个假设都会在真实世界被打破'; $('hw-naive-warn').style.color = 'var(--red)'; }
    }, 2000);

    State.setTimeout(function () {
        explain('③ Harness 直面六大工程挑战，逐个亮起对比 —— 这才是工业级 Agent 的基础设施', 'info');
        codeHL([14, 15]);
    }, 3500);

    var challenges = [
        ['hw-c0', 16, '🌊 流式输出：增量渲染思考过程，可中断、可背压'],
        ['hw-c1', 17, '🛡️ 权限管控：rm -rf / 必须拦截，分层判定风险'],
        ['hw-c2', 18, '🪟 上下文管理：窗口填满时分级压缩，不丢关键信息'],
        ['hw-c3', 19, '🔧 错误恢复：超时/格式错/截断都有恢复策略，不死循环'],
        ['hw-c4', 20, '💾 状态持久化：中断可恢复、子智能体共享、不可变更新'],
        ['hw-c5', 21, '🧩 可扩展性：第三方安全注册工具，支持 MCP 外部协议']
    ];
    challenges.forEach(function (c, i) {
        State.setTimeout(function () {
            var el = $(c[0]);
            if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--blue)'; el.style.background = 'rgba(0,229,255,0.06)'; }
            explain('　• ' + c[2], 'info');
            codeHL(c[1]);
            if ($('hw-bar')) $('hw-bar').style.width = ((i + 1) / 6 * 100) + '%';
        }, 4600 + i * 700);
    });

    State.setTimeout(function () {
        explain('✓ 结论：Harness 是围绕 LLM 的运行时框架，把文本生成器升级为可安全可靠交互的自主智能体', 'success');
        codeHL([23, 24]);
        State.setRunning(mod, false);
    }, 9600);
};

/* ═══════════════════════ 003 五大设计原则 ═══════════════════════ */
S.fivePrinciples = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🧭 五大设计原则 =====', 'info');
    explain('异步流式优先 / 安全边界内嵌 / 缓存感知 / 渐进扩展 / 不可变状态', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:12px;color:var(--blue);font-weight:bold;margin-bottom:12px">五原则相互支撑，贯穿全系统的「红线」</div>
                <div style="display:flex;flex-direction:column;gap:9px">
                    <div id="fp-0" style="display:flex;align-items:center;gap:10px;padding:9px;border:1px solid var(--border);border-radius:8px;opacity:0.3;transition:all 0.5s"><div style="font-size:20px">🌊</div><div><div style="font-size:12px;color:var(--text)">① 异步流式优先 (Async Generator First)</div><div style="font-size:9px;color:var(--text-muted)">流式输出 + 可取消 + 类型安全，回调/Promise/事件都做不全</div></div></div>
                    <div id="fp-1" style="display:flex;align-items:center;gap:10px;padding:9px;border:1px solid var(--border);border-radius:8px;opacity:0.3;transition:all 0.5s"><div style="font-size:20px">🛡️</div><div><div style="font-size:12px;color:var(--text)">② 安全边界内嵌 (Security at the Perimeter)</div><div style="font-size:9px;color:var(--text-muted)">权限内嵌核心管线，纵深防御四道闸门可独立短路</div></div></div>
                    <div id="fp-2" style="display:flex;align-items:center;gap:10px;padding:9px;border:1px solid var(--border);border-radius:8px;opacity:0.3;transition:all 0.5s"><div style="font-size:20px">⚡</div><div><div style="font-size:12px;color:var(--text)">③ 缓存感知设计 (Cache-Aware)</div><div style="font-size:9px;color:var(--text-muted)">系统提示字节稳定 + 子级继承 + 消息只追加 → 命中 prompt cache</div></div></div>
                    <div id="fp-3" style="display:flex;align-items:center;gap:10px;padding:9px;border:1px solid var(--border);border-radius:8px;opacity:0.3;transition:all 0.5s"><div style="font-size:20px">🧩</div><div><div style="font-size:12px;color:var(--text)">④ 渐进式能力扩展 (Progressive Capability)</div><div style="font-size:9px;color:var(--text-muted)">Tool → Skill → Plugin → MCP，各层贡献者各取所需</div></div></div>
                    <div id="fp-4" style="display:flex;align-items:center;gap:10px;padding:9px;border:1px solid var(--border);border-radius:8px;opacity:0.3;transition:all 0.5s"><div style="font-size:20px">🔒</div><div><div style="font-size:12px;color:var(--text)">⑤ 不可变状态流转 (Immutable State Flow)</div><div style="font-size:9px;color:var(--text-muted)">(prev)=>next + 引用相等 + 整体替换 → 可追溯、回滚安全</div></div></div>
                </div>
                <div id="fp-link" style="margin-top:10px;font-size:10px;color:var(--text-muted);text-align:center;min-height:14px"></div>
            </div>`;
    }

    var lit = ['var(--blue)', 'var(--green)', 'var(--yellow)', 'var(--purple)', 'var(--pink)'];
    var data = [
        [5, '① 异步流式优先：对话循环建立在 AsyncGenerator 之上，是唯一同时满足流式/可取消/类型安全的方案'],
        [9, '② 安全边界内嵌：权限不是附加层，而是内嵌进核心管线，纵深防御每层可独立短路'],
        [13, '③ 缓存感知：系统提示字节稳定、子智能体继承、消息只追加，最大化命中 prompt cache 降本'],
        [17, '④ 渐进式扩展：Tool→Skill→Plugin→MCP 四级，能力边界可在运行时动态扩展'],
        [21, '⑤ 不可变状态：整体替换 + 引用相等检查，状态可追溯、Fork/推测执行回滚安全']
    ];
    data.forEach(function (d, i) {
        State.setTimeout(function () {
            var el = $('fp-' + i);
            if (el) { el.style.opacity = '1'; el.style.borderColor = lit[i]; el.style.background = 'rgba(255,255,255,0.04)'; }
            explain(d[1], 'info');
            codeHL(d[0]);
        }, 600 + i * 1300);
    });

    State.setTimeout(function () {
        explain('🔗 五原则相互支撑：①→②③，⑤→④②，②→③，组成架构决策网络', 'info');
        codeHL(24);
        if ($('fp-link')) $('fp-link').textContent = '①→②③　⑤→④②　②→③　（每个「为什么这样设计」几乎都追溯到其中一条）';
        ['fp-0', 'fp-1', 'fp-2', 'fp-3', 'fp-4'].forEach(function (id) { if ($(id)) $(id).style.boxShadow = '0 0 10px rgba(0,229,255,0.2)'; });
    }, 600 + 5 * 1300);

    State.setTimeout(function () {
        explain('✓ 五大原则演示完成：它们是贯穿全书子系统设计的红线', 'success');
        codeHL([1, 3]);
        State.setRunning(mod, false);
    }, 600 + 6 * 1300 + 400);
};

/* ═══════════════════════ 004 技术栈选型 ═══════════════════════ */
S.techStack = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🧰 技术栈选型 =====', 'info');
    explain('用正确的工具解决正确的问题：Bun / React+Ink / Commander / Zod / Anthropic SDK', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:90px 1fr 1.2fr;gap:6px;font-size:11px">
                    <div style="color:var(--blue);font-weight:bold;padding:4px">组件</div>
                    <div style="color:var(--blue);font-weight:bold;padding:4px">选择 / 考量</div>
                    <div style="color:var(--blue);font-weight:bold;padding:4px">为何不选替代方案</div>
                    <div id="ts-r0a" style="padding:6px;border-top:1px solid var(--border);color:var(--text-muted);transition:all 0.4s">运行时</div>
                    <div id="ts-r0b" style="padding:6px;border-top:1px solid var(--border);color:var(--text-muted);transition:all 0.4s">Bun · 原生TS/快启动/原生fetch</div>
                    <div id="ts-r0c" style="padding:6px;border-top:1px solid var(--border);color:var(--text-muted);font-size:9px;transition:all 0.4s">✗ Node 需编译；✗ Deno 生态不足</div>
                    <div id="ts-r1a" style="padding:6px;border-top:1px solid var(--border);color:var(--text-muted);transition:all 0.4s">终端UI</div>
                    <div id="ts-r1b" style="padding:6px;border-top:1px solid var(--border);color:var(--text-muted);transition:all 0.4s">React+Ink · 组件化/声明式</div>
                    <div id="ts-r1c" style="padding:6px;border-top:1px solid var(--border);color:var(--text-muted);font-size:9px;transition:all 0.4s">✗ blessed 太底层；✗ console.log 难布局</div>
                    <div id="ts-r2a" style="padding:6px;border-top:1px solid var(--border);color:var(--text-muted);transition:all 0.4s">CLI框架</div>
                    <div id="ts-r2b" style="padding:6px;border-top:1px solid var(--border);color:var(--text-muted);transition:all 0.4s">Commander · 参数/子命令</div>
                    <div id="ts-r2c" style="padding:6px;border-top:1px solid var(--border);color:var(--text-muted);font-size:9px;transition:all 0.4s">✗ yargs 更重；✗ oclif 面向大型</div>
                    <div id="ts-r3a" style="padding:6px;border-top:1px solid var(--border);color:var(--text-muted);transition:all 0.4s">Schema</div>
                    <div id="ts-r3b" style="padding:6px;border-top:1px solid var(--border);color:var(--text-muted);transition:all 0.4s">Zod v4 · 运行时类型/生成JSON Schema</div>
                    <div id="ts-r3c" style="padding:6px;border-top:1px solid var(--border);color:var(--text-muted);font-size:9px;transition:all 0.4s">✗ Joi 无类型推导；✗ io-ts 陡峭</div>
                    <div id="ts-r4a" style="padding:6px;border-top:1px solid var(--border);color:var(--text-muted);transition:all 0.4s">LLM SDK</div>
                    <div id="ts-r4b" style="padding:6px;border-top:1px solid var(--border);color:var(--text-muted);transition:all 0.4s">@anthropic-ai/sdk · 流式/重试</div>
                    <div id="ts-r4c" style="padding:6px;border-top:1px solid var(--border);color:var(--text-muted);font-size:9px;transition:all 0.4s">✗ 裸 fetch 缺类型与重试</div>
                </div>
                <div id="ts-note" style="margin-top:10px;font-size:10px;color:var(--text-muted);text-align:center;min-height:14px"></div>
            </div>`;
    }

    var rows = [
        [6, '① 运行时 Bun：原生 TypeScript、更快启动、原生 fetch —— Node 需编译步骤，Deno 生态不足'],
        [8, '② 终端 UI React+Ink：组件化、声明式渲染，进度条/权限弹窗都是 React 组件，终端 UI 不比 Web 低一等'],
        [10, '③ CLI 框架 Commander：成熟的参数解析与子命令 —— yargs 更重，oclif 面向大型 CLI'],
        [12, '④ Schema Zod v4：运行时校验 LLM 不可预测的参数，同一 Schema 即文档发给模型'],
        [14, '⑤ LLM SDK @anthropic-ai/sdk：官方流式响应 + 重试逻辑，裸 fetch 缺类型安全']
    ];
    rows.forEach(function (r, i) {
        State.setTimeout(function () {
            ['ts-r' + i + 'a', 'ts-r' + i + 'b', 'ts-r' + i + 'c'].forEach(function (id) {
                var el = $(id);
                if (el) { el.style.color = 'var(--text)'; el.style.background = 'rgba(0,229,255,0.06)'; }
            });
            if ($('ts-r' + i + 'a')) $('ts-r' + i + 'a').style.color = 'var(--blue)';
            explain(r[1], 'info');
            codeHL(r[0]);
        }, 600 + i * 1300);
    });

    State.setTimeout(function () {
        explain('💡 关键洞察：Zod 让「类型定义即文档」，模型据此知道每个参数的含义和约束', 'info');
        codeHL([17, 18]);
        if ($('ts-note')) $('ts-note').textContent = '用正确的工具解决正确的问题 —— 每一项选型都有明确的「为什么不选其他」';
    }, 600 + 5 * 1300);

    State.setTimeout(function () {
        explain('✓ 技术栈演示完成：五项选型共同构成 Agent Harness 的运行时底座', 'success');
        codeHL([1, 2]);
        State.setRunning(mod, false);
    }, 600 + 6 * 1300 + 200);
};

/* ═══════════════════════ 005 while(true) 异步生成器主循环 ═══════════════════════ */
S.mainLoop = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🫀 while(true) 异步生成器主循环 =====', 'info');
    explain('Agent 的心脏：建请求→流式调LLM→抽tool_use→过权限→执行→回灌→判定继续/终止', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%;position:relative;min-height:300px">
                <div style="text-align:center;font-size:12px;color:var(--blue);font-weight:bold;margin-bottom:6px">queryLoop · while(true) 环形主循环</div>
                <div style="position:relative;width:280px;height:240px;margin:0 auto">
                    <div id="ml-s0" style="position:absolute;left:95px;top:0;width:90px;text-align:center;padding:6px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">① 建请求<br>组装上下文</div>
                    <div id="ml-s1" style="position:absolute;left:188px;top:42px;width:90px;text-align:center;padding:6px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">② 流式调LLM<br>callModel</div>
                    <div id="ml-s2" style="position:absolute;left:188px;top:138px;width:90px;text-align:center;padding:6px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">③ 抽 tool_use</div>
                    <div id="ml-s3" style="position:absolute;left:95px;top:180px;width:90px;text-align:center;padding:6px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">④ 过权限<br>⑤ 执行工具</div>
                    <div id="ml-s4" style="position:absolute;left:2px;top:138px;width:90px;text-align:center;padding:6px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">⑥ 回灌结果</div>
                    <div id="ml-s5" style="position:absolute;left:2px;top:42px;width:90px;text-align:center;padding:6px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">⑦ 判定<br>继续/终止</div>
                    <div id="ml-core" style="position:absolute;left:108px;top:96px;width:64px;height:48px;display:flex;align-items:center;justify-content:center;border:1px dashed var(--text-muted);border-radius:8px;font-size:9px;color:var(--text-muted);text-align:center">while<br>(true)</div>
                </div>
                <div id="ml-term" style="margin-top:6px;text-align:center;font-size:10px;color:var(--text-muted);min-height:28px"></div>
            </div>`;
    }

    var steps = [
        ['ml-s0', [8, 13], '① 建请求：解构当前 state，发出 stream_request_start，组装系统提示+历史+工具定义', 'var(--blue)'],
        ['ml-s1', [16, 17], '② 流式调 LLM：deps.callModel(...) 返回异步生成器，逐 token 流式接收并 yield 给 UI', 'var(--purple)'],
        ['ml-s2', [18, 20], '③ 抽 tool_use：从流中收集 tool_use 块，标记 needsFollowUp；无工具则 return completed 终止', 'var(--yellow)'],
        ['ml-s3', [24, 25], '④⑤ 过权限并执行：runTools 内 canUseTool 校验，按并发安全分组并行/串行执行', 'var(--pink)'],
        ['ml-s4', [26, 29], '⑥ 回灌结果：tool_result 追加进消息列表，作为下一轮 API 的输入', 'var(--green)'],
        ['ml-s5', [31, 33], '⑦ 判定：构造新 state（transition: next_turn）后 continue 回到顶部，转下一圈', 'var(--blue)']
    ];

    steps.forEach(function (s, i) {
        State.setTimeout(function () {
            var el = $(s[0]);
            if (el) { el.style.opacity = '1'; el.style.borderColor = s[3]; el.style.color = 'var(--text)'; el.style.background = 'rgba(255,255,255,0.05)'; }
            if ($('ml-core')) $('ml-core').style.borderColor = s[3];
            explain(s[2], 'info');
            codeHL(s[1]);
        }, 600 + i * 1200);
    });

    // 第二圈：环形跑动，演示「一圈圈转」
    State.setTimeout(function () {
        explain('🔁 模型又请求了工具 → 不终止，状态整体替换后继续转第二圈（Agent 自主推进任务）', 'info');
        codeHL(33);
        steps.forEach(function (s, i) {
            State.setTimeout(function () {
                var el = $(s[0]);
                if (el) { el.style.boxShadow = '0 0 12px ' + s[3]; }
                State.setTimeout(function () { if (el) el.style.boxShadow = 'none'; }, 320);
            }, i * 200);
        });
    }, 600 + 6 * 1200);

    State.setTimeout(function () {
        explain('🛑 终止条件高亮：当模型给出纯文本回复（无 tool_use）→ return { reason: "completed" }', 'warn');
        codeHL([21, 22]);
        if ($('ml-s2')) { $('ml-s2').style.borderColor = 'var(--red)'; $('ml-s2').style.background = 'rgba(239,68,68,0.1)'; }
        if ($('ml-term')) $('ml-term').innerHTML = '🛑 无 tool_use → 退出循环；其余 9 种终止原因见「Turn 生命周期」';
    }, 600 + 6 * 1200 + 1400);

    State.setTimeout(function () {
        explain('✓ 主循环演示完成：AsyncGenerator + while(true) + continue 驱动 Agent 一圈圈自主推进', 'success');
        codeHL([3, 5]);
        State.setRunning(mod, false);
    }, 600 + 6 * 1200 + 2800);
};

/* ═══════════════════════ 006 一个完整 Turn 的生命周期 ═══════════════════════ */
S.turnLifecycle = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ⏱️ 一个完整 Turn 的生命周期 =====', 'info');
    explain('预处理管线→构建请求→流式响应→解析tool_use→执行→注入结果，并枚举十种终止原因', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:12px">
                    <div>
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:6px">五阶段时序（含七步预处理管线）</div>
                        <div id="tl-stages" style="display:flex;flex-direction:column;gap:5px">
                            <div id="tl-p0" style="padding:6px 8px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:10px;color:var(--text-muted);transition:all 0.4s">阶段一 · 状态初始化（快照解构）</div>
                            <div id="tl-p1" style="padding:6px 8px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:10px;color:var(--text-muted);transition:all 0.4s">阶段二 · 预处理管线 ①预算→②Snip→③Micro→④Collapse→⑤组装→⑥Auto→⑦阻断</div>
                            <div id="tl-p2" style="padding:6px 8px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:10px;color:var(--text-muted);transition:all 0.4s">阶段三 · API 调用（流式接收，文本+tool_use 可混合）</div>
                            <div id="tl-p3" style="padding:6px 8px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:10px;color:var(--text-muted);transition:all 0.4s">阶段四 · 工具调用解析 + 执行</div>
                            <div id="tl-p4" style="padding:6px 8px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:10px;color:var(--text-muted);transition:all 0.4s">阶段五 · 结果回填 + 附件注入 → continue</div>
                        </div>
                        <div id="tl-pipe" style="margin-top:8px;display:flex;gap:3px"></div>
                    </div>
                    <div>
                        <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:6px">十种终止原因</div>
                        <div id="tl-terms" style="display:grid;grid-template-columns:1fr;gap:3px;font-size:9px"></div>
                    </div>
                </div>
            </div>`;
        var pipe = $('tl-pipe');
        if (pipe) {
            ['预算', 'Snip', 'Micro', 'Collapse', '组装', 'Auto', '阻断'].forEach(function (t, i) {
                var d = document.createElement('div');
                d.id = 'tl-pp-' + i;
                d.style.cssText = 'flex:1;text-align:center;padding:4px 1px;border:1px solid var(--border);border-radius:4px;font-size:8px;color:var(--text-muted);opacity:0.35;transition:all 0.3s';
                d.textContent = t;
                pipe.appendChild(d);
            });
        }
        var terms = $('tl-terms');
        var tlist = ['completed ✓正常', 'aborted_streaming 用户中断', 'aborted_tools 工具期中断', 'max_turns 超轮次', 'blocking_limit token硬限', 'prompt_too_long 压缩用尽', 'model_error API异常', 'stop_hook_prevented', 'hook_stopped', 'image_error 图片错误'];
        if (terms) {
            tlist.forEach(function (t, i) {
                var d = document.createElement('div');
                d.id = 'tl-tm-' + i;
                d.style.cssText = 'padding:3px 6px;border:1px solid var(--border);border-radius:4px;color:var(--text-muted);opacity:0.4;transition:all 0.3s';
                d.textContent = t;
                terms.appendChild(d);
            });
        }
    }

    State.setTimeout(function () {
        explain('① 阶段一：从 state 一次性解构所需字段（快照语义），读写有明确分界线', 'info');
        codeHL([4, 5]);
        if ($('tl-p0')) { $('tl-p0').style.borderLeftColor = 'var(--blue)'; $('tl-p0').style.color = 'var(--text)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 阶段二：七步预处理压缩管线，从轻量到重量逐步激活（先 Snip 裁剪，最后才 Auto 全量摘要）', 'info');
        codeHL([7, 14]);
        if ($('tl-p1')) { $('tl-p1').style.borderLeftColor = 'var(--yellow)'; $('tl-p1').style.color = 'var(--text)'; }
        for (var i = 0; i < 7; i++) {
            (function (idx) {
                State.setTimeout(function () {
                    var el = $('tl-pp-' + idx);
                    if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--yellow)'; el.style.background = 'rgba(234,179,8,0.1)'; }
                    codeHL(8 + idx);
                }, idx * 300);
            })(i);
        }
    }, 2000);

    State.setTimeout(function () {
        explain('③ 阶段三：API 流式调用，模型可在一个响应里「边说边做」（文本块 + tool_use 块混合）', 'info');
        codeHL([16, 17]);
        if ($('tl-p2')) { $('tl-p2').style.borderLeftColor = 'var(--purple)'; $('tl-p2').style.color = 'var(--text)'; }
    }, 4400);

    State.setTimeout(function () {
        explain('④ 阶段四：检测 tool_use。无工具 → completed；有工具 → 权限+并发分区执行', 'info');
        codeHL([19, 21]);
        if ($('tl-p3')) { $('tl-p3').style.borderLeftColor = 'var(--pink)'; $('tl-p3').style.color = 'var(--text)'; }
    }, 5800);

    State.setTimeout(function () {
        explain('⑤ 阶段五：结果回填 + 附件注入（CLAUDE.md/文件变更），continue 回到阶段一开下一轮', 'info');
        codeHL(23);
        if ($('tl-p4')) { $('tl-p4').style.borderLeftColor = 'var(--green)'; $('tl-p4').style.color = 'var(--text)'; }
    }, 7000);

    State.setTimeout(function () {
        explain('⑥ 终止原因细分十种：正常1 + 用户中断2 + 异常7，细粒度终止是可观测性的基础', 'warn');
        codeHL([25, 28]);
        for (var i = 0; i < 10; i++) {
            (function (idx) {
                State.setTimeout(function () {
                    var el = $('tl-tm-' + idx);
                    var color = idx === 0 ? 'var(--green)' : (idx <= 2 ? 'var(--yellow)' : 'var(--red)');
                    if (el) { el.style.opacity = '1'; el.style.borderColor = color; el.style.color = color; }
                }, idx * 180);
            })(i);
        }
    }, 8200);

    State.setTimeout(function () {
        explain('✓ Turn 生命周期演示完成：一轮 = 预处理→请求→流式→解析→执行→注入，十种出口', 'success');
        codeHL([1, 2]);
        State.setRunning(mod, false);
    }, 10600);
};

/* ═══════════════════════ 007 QueryDeps 依赖注入 ═══════════════════════ */
S.queryDeps = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔌 QueryDeps 依赖注入 =====', 'info');
    explain('核心循环不变，注入真实 I/O（生产）或 mock I/O（测试）两套依赖切换', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:stretch;gap:12px">
                    <div id="qd-prod" style="flex:1;padding:10px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--text-dim);font-weight:bold;text-align:center;margin-bottom:6px">🏭 生产依赖 productionDeps</div>
                        <div style="font-family:var(--mono);font-size:9px;color:var(--text-muted);line-height:1.7">
                            <div id="qd-p-callModel">callModel: 真实 API</div>
                            <div id="qd-p-micro">microcompact: 真实压缩</div>
                            <div id="qd-p-auto">autocompact: 真实压缩</div>
                            <div id="qd-p-uuid">uuid: randomUUID()</div>
                        </div>
                    </div>
                    <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px">
                        <div id="qd-core" style="width:88px;text-align:center;padding:12px 6px;border:2px solid var(--blue);border-radius:10px;background:rgba(0,229,255,0.06)">
                            <div style="font-size:22px">🫀</div><div style="font-size:9px;color:var(--blue)">query()<br>核心循环</div><div style="font-size:8px;color:var(--text-muted);margin-top:2px">环境无关</div>
                        </div>
                        <div id="qd-inject" style="font-size:9px;color:var(--text-muted)">注入 ↑</div>
                    </div>
                    <div id="qd-mock" style="flex:1;padding:10px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--text-dim);font-weight:bold;text-align:center;margin-bottom:6px">🧪 测试依赖 mock</div>
                        <div style="font-family:var(--mono);font-size:9px;color:var(--text-muted);line-height:1.7">
                            <div id="qd-m-callModel">callModel: fakeModel</div>
                            <div id="qd-m-micro">microcompact: noop</div>
                            <div id="qd-m-auto">autocompact: noop</div>
                            <div id="qd-m-uuid">uuid: () => 'fixed'</div>
                        </div>
                    </div>
                </div>
                <div id="qd-status" style="margin-top:10px;text-align:center;font-size:10px;color:var(--text-muted);min-height:14px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① QueryDeps 把循环里「与外部世界交互」的边界点收拢成 4 个依赖接口', 'info');
        codeHL([6, 13]);
        if ($('qd-core')) $('qd-core').style.boxShadow = '0 0 14px rgba(0,229,255,0.4)';
    }, 600);

    State.setTimeout(function () {
        explain('② 生产环境：注入真实 I/O —— callModel 真实 API、真实压缩、真随机 UUID', 'info');
        codeHL([17, 22]);
        if ($('qd-prod')) { $('qd-prod').style.borderColor = 'var(--green)'; $('qd-prod').style.background = 'rgba(34,197,94,0.06)'; }
        ['qd-p-callModel', 'qd-p-micro', 'qd-p-auto', 'qd-p-uuid'].forEach(function (id) { if ($(id)) $(id).style.color = 'var(--green)'; });
        flyBall($('dynamic-visual'), { dir: 'l2r', label: 'I/O', color: 'var(--green)', dur: '1s' });
        if ($('qd-status')) $('qd-status').textContent = '🏭 当前注入：生产依赖 → 跑在 CLI / IDE / SDK / Server';
    }, 2200);

    State.setTimeout(function () {
        explain('③ deps = params.deps ?? productionDeps()：未提供则用生产默认值', 'info');
        codeHL(27);
        if ($('qd-inject')) $('qd-inject').textContent = '注入 = params.deps ?? productionDeps()';
    }, 3800);

    State.setTimeout(function () {
        explain('④ 测试 / 多端：传入 mock 依赖，无需 spyOn-per-module —— 核心循环逻辑一字不改', 'warn');
        codeHL([30, 31]);
        if ($('qd-prod')) { $('qd-prod').style.borderColor = 'var(--border)'; $('qd-prod').style.background = 'transparent'; $('qd-prod').style.opacity = '0.4'; }
        ['qd-p-callModel', 'qd-p-micro', 'qd-p-auto', 'qd-p-uuid'].forEach(function (id) { if ($(id)) $(id).style.color = 'var(--text-muted)'; });
        if ($('qd-mock')) { $('qd-mock').style.borderColor = 'var(--purple)'; $('qd-mock').style.background = 'rgba(168,85,247,0.08)'; }
        ['qd-m-callModel', 'qd-m-micro', 'qd-m-auto', 'qd-m-uuid'].forEach(function (id) { if ($(id)) $(id).style.color = 'var(--purple)'; });
        flyBall($('dynamic-visual'), { dir: 'r2l', label: 'mock', color: 'var(--purple)', dur: '1s' });
        if ($('qd-status')) $('qd-status').textContent = '🧪 切换为 mock 依赖 → 不访问 API 即可验证状态转换逻辑';
    }, 5000);

    State.setTimeout(function () {
        explain('✓ 依赖注入演示完成：一套核心逻辑环境无关、可测试、CLI/IDE/SDK/Server 多端复用', 'success');
        codeHL([1, 2]);
        if ($('qd-core')) $('qd-core').style.boxShadow = '0 0 18px rgba(0,229,255,0.5)';
        State.setRunning(mod, false);
    }, 6800);
};

/* ═══════════════════════ 008 State 状态转换模型 ═══════════════════════ */
S.stateTransition = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔄 State 状态转换模型 =====', 'info');
    explain('不可变 State 在每个 continue 站点整体替换；Continue 态继续循环 / Terminal 态终止', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:12px">
                    <div id="st-old" style="width:120px;padding:8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s">
                        <div style="font-size:9px;color:var(--text-dim);text-align:center;margin-bottom:4px">State (turn=1)</div>
                        <div style="font-family:var(--mono);font-size:8px;color:var(--text-muted);line-height:1.6">messages:[…]<br>turnCount:1<br>transition:undef</div>
                    </div>
                    <div id="st-arrow" style="font-size:20px;color:var(--text-muted)">⟶</div>
                    <div id="st-new" style="width:120px;padding:8px;border:1px solid var(--border);border-radius:8px;opacity:0.3;transition:all 0.5s">
                        <div style="font-size:9px;color:var(--text-dim);text-align:center;margin-bottom:4px">新 State (turn=2)</div>
                        <div style="font-family:var(--mono);font-size:8px;color:var(--text-muted);line-height:1.6">messages:[…+结果]<br>turnCount:2<br>transition:next_turn</div>
                    </div>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
                    <div id="st-cont" style="padding:8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--green);font-weight:bold;text-align:center;margin-bottom:5px">Continue 态 → 继续循环</div>
                        <div id="st-paths" style="display:flex;flex-direction:column;gap:3px;font-size:8px"></div>
                    </div>
                    <div id="st-term" style="padding:8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--red);font-weight:bold;text-align:center;margin-bottom:5px">Terminal 态 → 终止返回</div>
                        <div style="font-family:var(--mono);font-size:8px;color:var(--text-muted);line-height:1.8">return { reason:<br>&nbsp;'completed' |<br>&nbsp;'blocking_limit' |<br>&nbsp;'max_turns' | … }</div>
                    </div>
                </div>
            </div>`;
        var paths = $('st-paths');
        var plist = ['next_turn', 'max_output_tokens_recovery', 'max_output_tokens_escalate', 'reactive_compact_retry', 'collapse_drain_retry', 'stop_hook_blocking', 'token_budget_continuation'];
        if (paths) {
            plist.forEach(function (p, i) {
                var d = document.createElement('div');
                d.id = 'st-pp-' + i;
                d.style.cssText = 'padding:2px 5px;border-radius:3px;background:rgba(255,255,255,0.03);color:var(--text-muted);opacity:0.4;transition:all 0.3s;font-family:var(--mono)';
                d.textContent = (i + 1) + '. ' + p;
                paths.appendChild(d);
            });
        }
    }

    State.setTimeout(function () {
        explain('① 跨迭代状态封装在不可变 State 对象中：messages / toolUseContext / turnCount / transition', 'info');
        codeHL([5, 11]);
        if ($('st-old')) { $('st-old').style.borderColor = 'var(--blue)'; $('st-old').style.background = 'rgba(0,229,255,0.06)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 状态分两类信号：Continue（携 reason 继续）/ Terminal（携 reason 终止）', 'info');
        codeHL([15, 16]);
        if ($('st-cont')) $('st-cont').style.borderColor = 'var(--green)';
        if ($('st-term')) $('st-term').style.borderColor = 'var(--red)';
    }, 2000);

    State.setTimeout(function () {
        explain('③ 关键：每个 continue 站点「整体替换」为全新 State 对象，而非逐字段修改', 'info');
        codeHL([19, 24]);
        if ($('st-new')) { $('st-new').style.opacity = '1'; $('st-new').style.borderColor = 'var(--green)'; $('st-new').style.background = 'rgba(34,197,94,0.06)'; }
        if ($('st-arrow')) { $('st-arrow').style.color = 'var(--green)'; $('st-arrow').textContent = '⟹'; }
        flyBall($('dynamic-visual'), { dir: 'l2r', label: 'replace', color: 'var(--green)', dur: '1s' });
        if ($('st-old')) { $('st-old').style.opacity = '0.45'; $('st-old').style.borderColor = 'var(--text-muted)'; }
    }, 3600);

    State.setTimeout(function () {
        explain('④ transition 字段记录「我是怎么来到这里的」，让恢复逻辑可追溯、不重复执行同一路径', 'info');
        codeHL([26, 27]);
        if ($('st-cont')) $('st-cont').style.background = 'rgba(34,197,94,0.06)';
    }, 5200);

    State.setTimeout(function () {
        explain('⑤ 七条 Continue 恢复路径各自构造独立 State，互不冲突', 'info');
        codeHL([30, 33]);
        for (var i = 0; i < 7; i++) {
            (function (idx) {
                State.setTimeout(function () {
                    var el = $('st-pp-' + idx);
                    if (el) { el.style.opacity = '1'; el.style.color = 'var(--green)'; el.style.background = 'rgba(34,197,94,0.08)'; }
                }, idx * 220);
            })(i);
        }
    }, 6600);

    State.setTimeout(function () {
        explain('⑥ Terminal 态：return { reason } 结束生成器并交还调用方，循环到此为止', 'warn');
        codeHL(34);
        if ($('st-term')) { $('st-term').style.background = 'rgba(239,68,68,0.08)'; $('st-term').style.boxShadow = '0 0 12px rgba(239,68,68,0.3)'; }
    }, 8400);

    State.setTimeout(function () {
        explain('✓ 状态模型演示完成：不可变 + 整体替换 + transition 追溯，可回滚、Fork 安全', 'success');
        codeHL([1, 2]);
        State.setRunning(mod, false);
    }, 9800);
};

})(window.Simulators);
