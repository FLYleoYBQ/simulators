/**
 * 模块八 · 技能与 MCP (mcp) —— 动画模拟器
 * 知识点: skillArch / skillFormat / skillLoading / pluginSystem /
 *         mcpArch / mcpIntegration / mcpSecurity / bridgeSystem
 *
 * 画机制本身（做精）：
 *   - skillArch       : 三种来源(Markdown/TS/MCP) 统一编译为 Command 对象，注入注册表
 *   - skillFormat     : SKILL.md = frontmatter + 正文模板，三级参数替换逐级落地
 *   - skillLoading    : 五层来源并行加载 → 合并 → realpath 去重 → 高层级覆盖同名
 *   - pluginSystem    : 插件标准目录结构 + BuiltinPluginDefinition + 加载优先级
 *   - mcpArch         : MCP 五态连接状态机(disconnected→connecting→connected→failed→reconnecting)
 *   - mcpIntegration  : 发现→映射→注册 三阶段 + mcp__server__tool 三段命名拼装
 *   - mcpSecurity     : 配置作用域→服务器审批→工具白名单→插件去重 四层防御
 *   - bridgeSystem    : 出站单向推送 + 入站三重过滤 + 传输层 v1/v2 抽象
 * 每步用 codeHL 点亮 codes/code-8-mcp.js 对应行（行号不越界）。
 * 素材来源：claude-code-analysis-main/src/skills + plugins + services/mcp + bridge
 *           + claude-code-book 第 11、12 章。
 */
(function (S) {

/* ═══════════════════════ 001 技能系统架构 ═══════════════════════ */
S.skillArch = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🧩 技能系统架构：三种来源统一为 Command =====', 'info');
    explain('技能介于「工具」与「插件」之间：高级用户用 Markdown 零代码声明能力，开发者用 TS 注册内建技能，目标「零配置可用，有配置强大」', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:12px;font-weight:bold">🧩 skills / bundled / mcp 三种来源 → 统一编译为 Command 对象</div>
                <div style="display:flex;align-items:stretch;gap:8px">
                    <div style="flex:1.1;display:flex;flex-direction:column;gap:6px">
                        <div id="sa-src0" style="background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:7px;padding:8px;opacity:0.4;transition:all 0.5s">
                            <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">📄 skills · Markdown</div>
                            <div style="font-size:8px;color:var(--text-muted);margin-top:3px;line-height:1.5">.claude/skills/&lt;name&gt;/SKILL.md<br>启动时自动发现注册</div>
                        </div>
                        <div id="sa-src1" style="background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:7px;padding:8px;opacity:0.4;transition:all 0.5s">
                            <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">⚙️ bundled · TS 代码</div>
                            <div style="font-size:8px;color:var(--text-muted);margin-top:3px;line-height:1.5">registerBundledSkill()<br>编译进二进制(verify/debug…)</div>
                        </div>
                        <div id="sa-src2" style="background:rgba(0,0,0,0.3);border:1px dashed var(--border);border-radius:7px;padding:8px;opacity:0.4;transition:all 0.5s">
                            <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">🔌 mcp · 协议映射</div>
                            <div style="font-size:8px;color:var(--text-muted);margin-top:3px;line-height:1.5">来自 MCP Server<br>的工具能力</div>
                        </div>
                    </div>
                    <div id="sa-track" style="width:120px;position:relative;display:flex;align-items:center;justify-content:center">
                        <div style="font-size:9px;color:var(--text-muted);text-align:center">编译<br>compile<br>→</div>
                    </div>
                    <div id="sa-reg" style="flex:1;background:rgba(0,229,255,0.06);border:1px solid var(--blue);border-radius:8px;padding:9px;transition:all 0.4s">
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:6px">📦 统一 Command 注册表</div>
                        <div id="sa-cmds" style="font-size:8px;color:var(--text-muted);line-height:1.7;min-height:60px">等待编译注入…</div>
                    </div>
                </div>
                <div id="sa-status" style="margin-top:12px;padding:7px;background:rgba(0,0,0,0.2);border-radius:6px;font-size:10px;color:var(--text-muted);text-align:center">等待启动…</div>
            </div>`;
    }

    function addCmd(name, color) {
        var box = $('sa-cmds');
        if (box) {
            if (box.dataset.init !== '1') { box.innerHTML = ''; box.dataset.init = '1'; }
            var d = document.createElement('div');
            d.style.cssText = 'padding:2px 5px;border-radius:4px;margin-bottom:3px;background:rgba(255,255,255,0.04);border-left:2px solid ' + color + ';color:' + color;
            d.textContent = name;
            box.appendChild(d);
        }
    }

    State.setTimeout(function () {
        explain('① 技能定位：比「工具」更高层（声明可复用能力），比「插件」更轻量（无需打包）。三种来源最终都收敛成同一种 Command 对象', 'info');
        codeHL([1, 2]);
        if ($('sa-status')) $('sa-status').textContent = '技能 = 介于工具与插件之间的扩展层';
    }, 600);

    State.setTimeout(function () {
        explain('② LoadedFrom 标记三种来源：skills(文件系统 Markdown) / bundled(内建 TS) / mcp(协议映射)，是同一抽象的三个入口', 'info');
        codeHL([4, 8]);
        ['sa-src0', 'sa-src1', 'sa-src2'].forEach(function (id, i) {
            State.setTimeout(function () {
                var el = $(id);
                if (el) { el.style.opacity = '1'; el.style.borderStyle = 'solid'; el.style.borderColor = 'var(--purple)'; el.style.background = 'rgba(168,85,247,0.06)'; }
            }, i * 300);
        });
        if ($('sa-status')) $('sa-status').textContent = '三种来源就位：skills / bundled / mcp';
    }, 1900);

    State.setTimeout(function () {
        explain('③ Markdown 层：高级用户零代码 —— 在 ~/.claude/skills/ 放一个 SKILL.md，启动时自动发现并注册为一个可调用能力', 'info');
        codeHL([10, 11]);
        flyBall($('sa-track'), { dir: 'l2r', label: 'md', color: 'var(--blue)', dur: '1s' });
        addCmd('Command{ name:"git-status-helper", loadedFrom:"skills" }', 'var(--blue)');
        if ($('sa-src0')) $('sa-src0').style.boxShadow = '0 0 10px rgba(0,229,255,0.3)';
        if ($('sa-status')) $('sa-status').innerHTML = '📄 <span style="color:var(--blue)">Markdown 技能编译进注册表</span>';
    }, 3400);

    State.setTimeout(function () {
        explain('④ TS 层：registerBundledSkill 用代码构造 Command —— allowedTools 默认空数组、userInvocable 默认 true、getPromptForCommand 延迟生成 prompt，注入内部注册表', 'info');
        codeHL([14, 26]);
        flyBall($('sa-track'), { dir: 'l2r', label: 'ts', color: 'var(--yellow)', dur: '1s' });
        addCmd('Command{ name:"verify", source:"bundled", allowedTools:[] }', 'var(--yellow)');
        if ($('sa-src1')) $('sa-src1').style.boxShadow = '0 0 10px rgba(234,179,8,0.3)';
        if ($('sa-status')) $('sa-status').innerHTML = '⚙️ <span style="color:var(--yellow)">bundledSkills.push(command)</span> 注入注册表';
    }, 5100);

    State.setTimeout(function () {
        explain('✓ 演示完成：低门槛扩展(Markdown) + 深度内建(TS) + 协议映射(MCP) 并存，三条路径统一收敛为 Command —— 主循环只认 Command，不关心它从哪来', 'success');
        codeHL([29]);
        flyBall($('sa-track'), { dir: 'l2r', label: 'mcp', color: 'var(--green)', dur: '1s' });
        addCmd('Command{ name:"mcp__github__…", loadedFrom:"mcp" }', 'var(--green)');
        if ($('sa-reg')) { $('sa-reg').style.borderColor = 'var(--green)'; $('sa-reg').style.boxShadow = '0 0 14px rgba(34,197,94,0.3)'; }
        if ($('sa-status')) $('sa-status').innerHTML = '<span style="color:var(--green)">✓ 三种来源统一为 Command，零配置可用 + 有配置强大</span>';
        State.setRunning(mod, false);
    }, 6700);
};

/* ═══════════════════════ 002 SKILL.md frontmatter + 三级参数替换 ═══════════════════════ */
S.skillFormat = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📝 SKILL.md 格式与三级参数替换 =====', 'info');
    explain('一个 SKILL.md = YAML frontmatter(元数据) + 正文(带占位符的 prompt 模板)，调用时执行三级替换把占位符渲染成真实内容', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">📝 frontmatter 元数据 + 正文模板 → CLI参数 → 内置变量 → 内嵌Shell 三级替换</div>
                <div style="display:flex;gap:10px;align-items:stretch">
                    <div id="sf-doc" style="width:200px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:9px">
                        <div id="sf-fm" style="border:1px dashed var(--border);border-radius:5px;padding:6px;margin-bottom:6px;transition:all 0.4s">
                            <div style="font-size:9px;color:var(--text-dim);font-weight:bold">--- frontmatter ---</div>
                            <div style="font-size:8px;color:var(--text-muted);line-height:1.6;margin-top:3px">name / description<br>allowed-tools: [Bash,Read]<br>model: inherit<br>paths: ["**/*.go"]</div>
                        </div>
                        <div id="sf-body" style="border:1px dashed var(--border);border-radius:5px;padding:6px;transition:all 0.4s">
                            <div style="font-size:9px;color:var(--text-dim);font-weight:bold">正文 prompt 模板</div>
                            <div style="font-size:8px;color:var(--text-muted);line-height:1.7;margin-top:3px;font-family:var(--mono)">
                                <div id="sf-v1">分支：$1</div>
                                <div id="sf-v2">目录：\${CLAUDE_SKILL_DIR}</div>
                                <div id="sf-v3">提交：!\`git log -5\`</div>
                            </div>
                        </div>
                    </div>
                    <div style="flex:1;display:flex;flex-direction:column;gap:6px">
                        <div id="sf-l1" style="border:1px solid var(--border);border-radius:6px;padding:7px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                            <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">【第1级】CLI 参数替换</div>
                            <div style="font-size:8px;color:var(--text-muted)">substituteArguments(content, args) — $1 → 实参</div>
                        </div>
                        <div id="sf-l2" style="border:1px solid var(--border);border-radius:6px;padding:7px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                            <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">【第2级】内置变量替换</div>
                            <div style="font-size:8px;color:var(--text-muted)">CLAUDE_SKILL_DIR / CLAUDE_SESSION_ID</div>
                        </div>
                        <div id="sf-l3" style="border:1px solid var(--border);border-radius:6px;padding:7px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                            <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">【第3级】内嵌 Shell 执行</div>
                            <div style="font-size:8px;color:var(--text-muted)">!\`cmd\` → 仅受信任来源，mcp 跳过防 RCE</div>
                        </div>
                    </div>
                </div>
                <div id="sf-status" style="margin-top:10px;padding:7px;background:rgba(0,0,0,0.2);border-radius:6px;font-size:10px;color:var(--text-muted);text-align:center">等待解析…</div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① frontmatter 声明元数据：name / description(模型据此决定何时调用) / allowed-tools(工具白名单) / model:inherit / paths(条件技能，改到匹配文件自动激活)', 'info');
        codeHL([4, 14]);
        if ($('sf-fm')) { $('sf-fm').style.borderColor = 'var(--blue)'; $('sf-fm').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('sf-status')) $('sf-status').textContent = '解析 YAML frontmatter 元数据…';
    }, 600);

    State.setTimeout(function () {
        explain('② 正文是带占位符的 prompt 模板 —— 调用时不是直接拼字符串，而是按三个层级依次替换占位符', 'info');
        codeHL([16]);
        if ($('sf-body')) { $('sf-body').style.borderColor = 'var(--purple)'; $('sf-body').style.background = 'rgba(168,85,247,0.06)'; }
        if ($('sf-status')) $('sf-status').textContent = '正文模板就绪，准备三级替换…';
    }, 1900);

    State.setTimeout(function () {
        explain('③ 第1级 · CLI 参数替换：substituteArguments 把 $1 等位置参数换成用户传入的实参（如分支名 main）', 'info');
        codeHL([18, 19]);
        if ($('sf-l1')) { $('sf-l1').style.borderColor = 'var(--blue)'; $('sf-l1').style.background = 'rgba(0,229,255,0.08)'; }
        if ($('sf-v1')) { $('sf-v1').innerHTML = '分支：<span style="color:var(--green)">main</span>'; }
        flyBall($('sf-l1'), { dir: 'r2l', label: '$1', color: 'var(--blue)', dur: '0.9s' });
        if ($('sf-status')) $('sf-status').innerHTML = '✅ <span style="color:var(--blue)">$1 → main</span>';
    }, 3200);

    State.setTimeout(function () {
        explain('④ 第2级 · 内置变量替换：${CLAUDE_SKILL_DIR}(技能目录) / ${CLAUDE_SESSION_ID}(会话标识) 等运行时上下文变量', 'info');
        codeHL([21, 23]);
        if ($('sf-l2')) { $('sf-l2').style.borderColor = 'var(--yellow)'; $('sf-l2').style.background = 'rgba(234,179,8,0.08)'; }
        if ($('sf-v2')) { $('sf-v2').innerHTML = '目录：<span style="color:var(--green)">~/.claude/skills/git</span>'; }
        flyBall($('sf-l2'), { dir: 'r2l', label: 'ENV', color: 'var(--yellow)', dur: '0.9s' });
        if ($('sf-status')) $('sf-status').innerHTML = '✅ <span style="color:var(--yellow)">${CLAUDE_SKILL_DIR} → 真实路径</span>';
    }, 4500);

    State.setTimeout(function () {
        explain('⑤ 第3级 · 内嵌 Shell 执行：!`git log -5` 实际跑命令把输出注入 prompt —— 但仅限受信任来源', 'warn');
        codeHL([25, 26]);
        if ($('sf-l3')) { $('sf-l3').style.borderColor = 'var(--pink)'; $('sf-l3').style.background = 'rgba(244,114,182,0.08)'; }
        if ($('sf-v3')) { $('sf-v3').innerHTML = '提交：<span style="color:var(--green)">a1b2c3 fix…</span>'; }
        flyBall($('sf-l3'), { dir: 'r2l', label: 'sh', color: 'var(--pink)', dur: '0.9s' });
        if ($('sf-status')) $('sf-status').innerHTML = '⚠️ <span style="color:var(--pink)">内嵌 Shell：能力强但有风险</span>';
    }, 5800);

    State.setTimeout(function () {
        explain('✓ 演示完成：三级替换让 SKILL.md 既灵活又安全 —— 关键安全切断：loadedFrom === "mcp" 时跳过第3级，杜绝远程来源借内嵌 Shell 实施 RCE', 'success');
        codeHL([27]);
        if ($('sf-l3')) { $('sf-l3').style.borderColor = 'var(--red)'; $('sf-l3').innerHTML = '<div style="font-size:10px;font-weight:bold;color:var(--red)">🛡️ mcp 来源 → 跳过第3级</div><div style="font-size:8px;color:var(--text-muted)">远程不可信，杜绝 RCE</div>'; }
        if ($('sf-status')) $('sf-status').innerHTML = '<span style="color:var(--green)">✓ frontmatter + 三级替换 = 灵活与安全兼得</span>';
        State.setRunning(mod, false);
    }, 7200);
};

})(window.Simulators);

/* ═══════════════════════ 003 技能分层加载 ═══════════════════════ */
(function (S) {

S.skillLoading = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📚 技能分层加载与去重 =====', 'info');
    explain('分层加载：管理策略 → 用户 → 项目 → 额外目录 → 旧版命令，五层并行加载后合并，同名按高层级覆盖，realpath 去重防软链重复', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">📚 五层来源并行加载 → 合并 → realpath 去重 → 高层级覆盖同名</div>
                <div style="display:flex;gap:8px;align-items:flex-start">
                    <div style="width:170px;display:flex;flex-direction:column;gap:5px">
                        <div id="sl-s0" style="border:1px solid var(--border);border-radius:6px;padding:6px;background:rgba(0,0,0,0.3);opacity:0.4;transition:all 0.5s">
                            <div style="font-size:9px;font-weight:bold;color:var(--text-dim)">① policySettings 管理策略</div>
                            <div style="font-size:8px;color:var(--text-muted)">getManagedFilePath()/.claude/skills</div>
                        </div>
                        <div id="sl-s1" style="border:1px solid var(--border);border-radius:6px;padding:6px;background:rgba(0,0,0,0.3);opacity:0.4;transition:all 0.5s">
                            <div style="font-size:9px;font-weight:bold;color:var(--text-dim)">② userSettings 用户级</div>
                            <div style="font-size:8px;color:var(--text-muted)">~/.claude/skills</div>
                        </div>
                        <div id="sl-s2" style="border:1px solid var(--border);border-radius:6px;padding:6px;background:rgba(0,0,0,0.3);opacity:0.4;transition:all 0.5s">
                            <div style="font-size:9px;font-weight:bold;color:var(--text-dim)">③ projectSettings 项目级</div>
                            <div style="font-size:8px;color:var(--text-muted)">向上爬目录(多目录)</div>
                        </div>
                        <div id="sl-s3" style="border:1px solid var(--border);border-radius:6px;padding:6px;background:rgba(0,0,0,0.3);opacity:0.4;transition:all 0.5s">
                            <div style="font-size:9px;font-weight:bold;color:var(--text-dim)">④ --add-dir 额外目录</div>
                            <div style="font-size:8px;color:var(--text-muted)">additionalDirs/.claude/skills</div>
                        </div>
                        <div id="sl-s4" style="border:1px solid var(--border);border-radius:6px;padding:6px;background:rgba(0,0,0,0.3);opacity:0.4;transition:all 0.5s">
                            <div style="font-size:9px;font-weight:bold;color:var(--text-dim)">⑤ legacy 旧版命令</div>
                            <div style="font-size:8px;color:var(--text-muted)">/commands/ 兼容层</div>
                        </div>
                    </div>
                    <div id="sl-track" style="width:80px;position:relative;min-height:170px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:9px">Promise<br>.all</div>
                    <div style="flex:1;display:flex;flex-direction:column;gap:6px">
                        <div id="sl-merge" style="border:1px solid var(--blue);border-radius:8px;padding:8px;background:rgba(0,229,255,0.04);transition:all 0.4s">
                            <div style="font-size:10px;color:var(--blue);font-weight:bold;margin-bottom:4px">合并池 all[]（含重名 / 软链重复）</div>
                            <div id="sl-pool" style="font-size:8px;color:var(--text-muted);line-height:1.6;min-height:48px">等待加载…</div>
                        </div>
                        <div id="sl-final" style="border:1px solid var(--border);border-radius:8px;padding:8px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                            <div style="font-size:10px;color:var(--text-dim);font-weight:bold;margin-bottom:4px">deduplicateByRealpath 后</div>
                            <div id="sl-out" style="font-size:8px;color:var(--text-muted);line-height:1.6;min-height:36px">…</div>
                        </div>
                    </div>
                </div>
                <div id="sl-status" style="margin-top:10px;padding:7px;background:rgba(0,0,0,0.2);border-radius:6px;font-size:10px;color:var(--text-muted);text-align:center">等待启动…</div>
            </div>`;
    }

    function addPool(txt, color) {
        var p = $('sl-pool');
        if (p) {
            if (p.dataset.init !== '1') { p.innerHTML = ''; p.dataset.init = '1'; }
            var d = document.createElement('div');
            d.style.cssText = 'color:' + color;
            d.textContent = txt;
            p.appendChild(d);
        }
    }

    State.setTimeout(function () {
        explain('① 解析五个来源目录：用户级(~/.claude/skills)、策略级(getManagedFilePath)、项目级(getProjectDirsUpToHome 向上爬)，互相独立、不同目录、无共享状态', 'info');
        codeHL([4, 7]);
        ['sl-s0', 'sl-s1', 'sl-s2'].forEach(function (id) { var el = $(id); if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--text-muted)'; } });
        if ($('sl-status')) $('sl-status').textContent = '解析五层来源目录…';
    }, 600);

    State.setTimeout(function () {
        explain('② Promise.all 并行加载所有来源 —— 因为目录独立、无共享状态，可以安全并发，互不阻塞', 'info');
        codeHL([9, 21]);
        ['sl-s0', 'sl-s1', 'sl-s2', 'sl-s3', 'sl-s4'].forEach(function (id, i) {
            State.setTimeout(function () {
                var el = $(id);
                if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--purple)'; el.style.background = 'rgba(168,85,247,0.06)'; }
                flyBall($('sl-track'), { dir: 'l2r', label: '加载', color: 'var(--purple)', dur: '0.8s', top: (8 + i * 18) + '%' });
            }, i * 250);
        });
        if ($('sl-status')) $('sl-status').innerHTML = '⚡ <span style="color:var(--purple)">Promise.all 五层并行加载</span>';
    }, 1900);

    State.setTimeout(function () {
        explain('③ 合并为 all[] —— 此时含同名技能（如 deploy 在用户级和项目级都有）与软链/重叠目录导致的重复', 'warn');
        codeHL([23, 24]);
        addPool('deploy        (policy)', 'var(--text-muted)');
        addPool('deploy        (user)   ← 同名', 'var(--yellow)');
        addPool('build         (project)', 'var(--text-muted)');
        addPool('build         (软链重复)  ← 重复', 'var(--red)');
        addPool('test          (legacy)', 'var(--text-muted)');
        if ($('sl-merge')) $('sl-merge').style.boxShadow = '0 0 12px rgba(234,179,8,0.25)';
        if ($('sl-status')) $('sl-status').innerHTML = '合并池有 <span style="color:var(--yellow)">同名</span> 与 <span style="color:var(--red)">软链重复</span>';
    }, 3400);

    State.setTimeout(function () {
        explain('④ deduplicateByRealpath：按 realpath 真实路径去重（防软链/重叠目录重复加载），同名先到先得 → 高层级(策略/用户)优先覆盖', 'info');
        codeHL([25]);
        if ($('sl-out')) $('sl-out').innerHTML = '<div style="color:var(--green)">deploy   (policy 胜出，覆盖 user)</div><div style="color:var(--green)">build    (去掉软链重复，保留 1 份)</div><div style="color:var(--green)">test     (legacy)</div>';
        if ($('sl-final')) { $('sl-final').style.borderColor = 'var(--green)'; $('sl-final').style.background = 'rgba(34,197,94,0.06)'; }
        flyBall($('sl-track'), { dir: 'l2r', label: 'dedup', color: 'var(--green)', dur: '1s', top: '50%' });
        if ($('sl-status')) $('sl-status').innerHTML = '🧹 <span style="color:var(--green)">realpath 去重 + 高层级覆盖</span>';
    }, 4900);

    State.setTimeout(function () {
        explain('✓ 演示完成：与配置分层同构 —— 多来源并行加载、按真实路径去重、高优先级覆盖同名。memoize 缓存整个结果，避免每次重复扫盘', 'success');
        codeHL([3]);
        if ($('sl-merge')) $('sl-merge').style.boxShadow = 'none';
        if ($('sl-status')) $('sl-status').innerHTML = '<span style="color:var(--green)">✓ 分层加载 + realpath 去重 + memoize 缓存</span>';
        State.setRunning(mod, false);
    }, 6300);
};

})(window.Simulators);

/* ═══════════════════════ 004 插件系统 ═══════════════════════ */
(function (S) {

S.pluginSystem = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔌 插件系统：带生命周期的工具包 =====', 'info');
    explain('插件 = 把相关「工具 + 技能 + 配置」打包成可分发单元，有标准目录结构与生命周期，面向生态开发者', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">🔌 标准目录结构 + BuiltinPluginDefinition + 加载优先级</div>
                <div style="display:flex;gap:10px;align-items:stretch">
                    <div id="ps-tree" style="width:210px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:9px;font-family:var(--mono);font-size:9px;line-height:1.8;color:var(--text-muted)">
                        <div id="ps-t-root" style="color:var(--blue);font-weight:bold">my-plugin/</div>
                        <div id="ps-t-json" style="padding-left:8px;transition:all 0.4s">├ plugin.json</div>
                        <div id="ps-t-cmd" style="padding-left:8px;transition:all 0.4s">├ commands/  (slash 命令)</div>
                        <div id="ps-t-agt" style="padding-left:8px;transition:all 0.4s">├ agents/    (子智能体)</div>
                        <div id="ps-t-skl" style="padding-left:8px;transition:all 0.4s">├ skills/    (SKILL.md)</div>
                        <div id="ps-t-hook" style="padding-left:8px;transition:all 0.4s">└ hooks/hooks.json</div>
                    </div>
                    <div style="flex:1;display:flex;flex-direction:column;gap:6px">
                        <div id="ps-def" style="border:1px solid var(--border);border-radius:7px;padding:8px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                            <div style="font-size:10px;color:var(--text-dim);font-weight:bold;margin-bottom:4px">BuiltinPluginDefinition（TS）</div>
                            <div style="font-size:8px;color:var(--text-muted);line-height:1.7">name {name}@builtin · skills · hooks<br>mcpServers · isAvailable() · defaultEnabled</div>
                        </div>
                        <div id="ps-prio" style="border:1px solid var(--border);border-radius:7px;padding:8px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                            <div style="font-size:10px;color:var(--text-dim);font-weight:bold;margin-bottom:4px">加载优先级（缓存优先 + 尽力而为）</div>
                            <div style="display:flex;gap:4px;align-items:center;font-size:8px">
                                <span id="ps-p0" style="padding:2px 5px;border-radius:4px;background:rgba(255,255,255,0.05);border:1px solid var(--border)">marketplace</span>
                                <span style="color:var(--text-muted)">&gt;</span>
                                <span id="ps-p1" style="padding:2px 5px;border-radius:4px;background:rgba(255,255,255,0.05);border:1px solid var(--border)">session-only</span>
                                <span style="color:var(--text-muted)">&gt;</span>
                                <span id="ps-p2" style="padding:2px 5px;border-radius:4px;background:rgba(255,255,255,0.05);border:1px solid var(--border)">builtin</span>
                            </div>
                        </div>
                        <div id="ps-err" style="border:1px solid var(--border);border-radius:7px;padding:8px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                            <div style="font-size:10px;color:var(--text-dim);font-weight:bold">PluginLoadResult.errors</div>
                            <div style="font-size:8px;color:var(--text-muted)">单组件失败不中断整体（避免一个坏苹果毁了整桶）</div>
                        </div>
                    </div>
                </div>
                <div id="ps-status" style="margin-top:10px;padding:7px;background:rgba(0,0,0,0.2);border-radius:6px;font-size:10px;color:var(--text-muted);text-align:center">等待启动…</div>
            </div>`;
    }

    function lightTree(id, color) { var el = $(id); if (el) { el.style.color = color; el.style.background = 'rgba(255,255,255,0.04)'; el.style.borderRadius = '3px'; } }

    State.setTimeout(function () {
        explain('① 插件定位：比技能更高一级 —— 把相关工具、技能、配置打包成「带生命周期的工具包」，作为可分发单元', 'info');
        codeHL([1, 2]);
        if ($('ps-status')) $('ps-status').textContent = '插件 = 可分发的能力包';
    }, 600);

    State.setTimeout(function () {
        explain('② 标准目录结构：plugin.json(清单) + commands/(slash 命令) + agents/(子智能体) + skills/(技能) + hooks/(生命周期钩子)', 'info');
        codeHL([4, 15]);
        ['ps-t-json', 'ps-t-cmd', 'ps-t-agt', 'ps-t-skl', 'ps-t-hook'].forEach(function (id, i) {
            State.setTimeout(function () { lightTree(id, 'var(--blue)'); flyBall($('ps-tree'), { dir: 'l2r', label: '•', color: 'var(--blue)', dur: '0.6s', top: (20 + i * 14) + '%' }); }, i * 250);
        });
        if ($('ps-status')) $('ps-status').innerHTML = '📁 <span style="color:var(--blue)">标准目录结构逐项点亮</span>';
    }, 1900);

    State.setTimeout(function () {
        explain('③ 内建插件用 TS 定义 BuiltinPluginDefinition：可在 /plugin UI 启停 —— skills/hooks/mcpServers 三类能力，isAvailable() 不可用则整体隐藏，defaultEnabled 设默认启停', 'info');
        codeHL([18, 27]);
        if ($('ps-def')) { $('ps-def').style.borderColor = 'var(--purple)'; $('ps-def').style.background = 'rgba(168,85,247,0.06)'; }
        if ($('ps-status')) $('ps-status').innerHTML = '⚙️ <span style="color:var(--purple)">BuiltinPluginDefinition：可在 /plugin UI 启停</span>';
    }, 3400);

    State.setTimeout(function () {
        explain('④ 加载策略 · 缓存优先：marketplace 插件 > session-only(--plugin-dir) > builtin，同名按优先级覆盖', 'info');
        codeHL([29]);
        ['ps-p0', 'ps-p1', 'ps-p2'].forEach(function (id, i) {
            State.setTimeout(function () { var el = $(id); if (el) { el.style.borderColor = 'var(--green)'; el.style.color = 'var(--green)'; el.style.background = 'rgba(34,197,94,0.1)'; } }, i * 300);
        });
        if ($('ps-prio')) $('ps-prio').style.borderColor = 'var(--green)';
        if ($('ps-status')) $('ps-status').innerHTML = '📥 marketplace &gt; session-only &gt; builtin';
    }, 4900);

    State.setTimeout(function () {
        explain('✓ 演示完成：加载策略「尽力而为」—— 单个组件失败不中断整体，错误收集到 PluginLoadResult.errors，避免「一个坏苹果毁了整桶」', 'success');
        codeHL([30]);
        if ($('ps-err')) { $('ps-err').style.borderColor = 'var(--green)'; $('ps-err').style.background = 'rgba(34,197,94,0.06)'; }
        if ($('ps-status')) $('ps-status').innerHTML = '<span style="color:var(--green)">✓ 标准结构 + 优先级覆盖 + 尽力而为容错</span>';
        State.setRunning(mod, false);
    }, 6400);
};

})(window.Simulators);

/* ═══════════════════════ 005 MCP 架构与五态连接状态机（做精）═══════════════════════ */
(function (S) {

S.mcpArch = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔗 MCP 架构与五态连接状态机 =====', 'info');
    explain('MCP = AI 世界的「USB-C」：标准化外部工具协议，传输无关 + 安全内嵌。连接按五态状态机管理，断了能自动重连（指数退避）', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:8px;font-weight:bold">🔗 八种传输 + 五态连接状态机（仅 connected 的工具进入工具池）</div>
                <div style="font-size:9px;color:var(--text-muted);text-align:center;margin-bottom:10px">传输：stdio / sse / sse-ide / http / ws / ws-ide / sdk / claudeai-proxy</div>
                <div style="position:relative;height:170px;background:rgba(0,0,0,0.2);border-radius:8px;margin-bottom:8px">
                    <div id="st-disconnected" style="position:absolute;left:4%;top:38%;width:88px;text-align:center;padding:8px 4px;border:2px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.4);transition:all 0.4s">
                        <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">⚫ disconnected</div>
                        <div style="font-size:8px;color:var(--text-muted)">未连接</div>
                    </div>
                    <div id="st-connecting" style="position:absolute;left:30%;top:8%;width:88px;text-align:center;padding:8px 4px;border:2px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.4);transition:all 0.4s">
                        <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">🟡 connecting</div>
                        <div style="font-size:8px;color:var(--text-muted)">握手中</div>
                    </div>
                    <div id="st-connected" style="position:absolute;left:58%;top:38%;width:88px;text-align:center;padding:8px 4px;border:2px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.4);transition:all 0.4s">
                        <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">🟢 connected</div>
                        <div style="font-size:8px;color:var(--text-muted)">工具入池</div>
                    </div>
                    <div id="st-failed" style="position:absolute;left:30%;top:68%;width:88px;text-align:center;padding:8px 4px;border:2px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.4);transition:all 0.4s">
                        <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">🔴 failed</div>
                        <div style="font-size:8px;color:var(--text-muted)">连接错误</div>
                    </div>
                    <div id="st-reconnecting" style="position:absolute;left:78%;top:68%;width:96px;text-align:center;padding:8px 4px;border:2px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.4);transition:all 0.4s">
                        <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">🟠 reconnecting</div>
                        <div id="st-backoff" style="font-size:8px;color:var(--text-muted)">指数退避</div>
                    </div>
                    <div id="st-edge" style="position:absolute;left:50%;bottom:4px;transform:translateX(-50%);font-size:9px;color:var(--text-muted)">迁移：—</div>
                </div>
                <div style="display:flex;gap:8px">
                    <div id="st-pool" style="flex:1;border:1px solid var(--border);border-radius:7px;padding:7px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                        <div style="font-size:10px;color:var(--text-dim);font-weight:bold">🧰 工具池（仅 connected 可见）</div>
                        <div id="st-pool-d" style="font-size:8px;color:var(--text-muted);margin-top:3px">空</div>
                    </div>
                    <div id="st-tr" style="width:150px;border:1px solid var(--border);border-radius:7px;padding:7px;background:rgba(0,0,0,0.3)">
                        <div style="font-size:10px;color:var(--text-dim);font-weight:bold">connectToServer</div>
                        <div id="st-tr-d" style="font-size:8px;color:var(--text-muted);margin-top:3px">memoize：同配置只连一次</div>
                    </div>
                </div>
                <div id="mc-status" style="margin-top:10px;padding:7px;background:rgba(0,0,0,0.2);border-radius:6px;font-size:10px;color:var(--text-muted);text-align:center">等待连接…</div>
            </div>`;
    }

    function setState(id, color, glow, label) {
        ['st-disconnected', 'st-connecting', 'st-connected', 'st-failed', 'st-reconnecting'].forEach(function (s) {
            var el = $(s);
            if (el) { el.style.borderColor = 'var(--border)'; el.style.boxShadow = 'none'; el.style.transform = 'scale(1)'; el.firstElementChild.style.color = 'var(--text-dim)'; }
        });
        var cur = $(id);
        if (cur) { cur.style.borderColor = color; cur.style.boxShadow = '0 0 16px ' + glow; cur.style.transform = 'scale(1.12)'; cur.firstElementChild.style.color = color; }
        if ($('st-edge')) $('st-edge').innerHTML = label;
    }

    State.setTimeout(function () {
        explain('① connectToServer 用 memoize 包装：同一 server 配置只建一次连接。按 type 选传输：sse(远程HTTP长连)/ws(全双工IDE)/http/stdio(默认,本地进程)', 'info');
        codeHL([4, 16]);
        setState('st-disconnected', 'var(--text-muted)', 'rgba(150,150,150,0.3)', '初始：⚫ disconnected');
        if ($('mc-status')) $('mc-status').textContent = '初始状态：disconnected（尚未连接）';
    }, 600);

    State.setTimeout(function () {
        explain('② disconnected --connect--> connecting：选定 StdioClientTransport(command/args/env)，new Client，await client.connect(transport) 开始握手', 'info');
        codeHL([12, 19]);
        setState('st-connecting', 'var(--yellow)', 'rgba(234,179,8,0.4)', '⚫ disconnected → 🟡 connecting');
        flyBall($('st-tr'), { dir: 'r2l', label: 'connect', color: 'var(--yellow)', dur: '1s' });
        if ($('mc-status')) $('mc-status').innerHTML = '🤝 <span style="color:var(--yellow)">握手中…await client.connect()</span>';
    }, 2000);

    State.setTimeout(function () {
        explain('③ connecting --成功--> connected：连接建立，该 server 的工具进入工具池。仅 connected 状态的工具才出现在工具列表 —— 可用性是动态的', 'info');
        codeHL([18, 20]);
        setState('st-connected', 'var(--green)', 'rgba(34,197,94,0.4)', '🟡 connecting → 🟢 connected');
        if ($('st-pool')) { $('st-pool').style.borderColor = 'var(--green)'; $('st-pool').style.background = 'rgba(34,197,94,0.06)'; }
        if ($('st-pool-d')) $('st-pool-d').innerHTML = '<span style="color:var(--green)">mcp__github__create_issue · mcp__github__list_pr</span>';
        if ($('mc-status')) $('mc-status').innerHTML = '✅ <span style="color:var(--green)">connected：工具进入工具池</span>';
    }, 3500);

    State.setTimeout(function () {
        explain('④ connected --error--> failed：网络中断 / 进程崩溃 → 连接失败，对应工具立刻从工具池移除（不让模型调到一个死连接）', 'warn');
        codeHL([24, 25]);
        setState('st-failed', 'var(--red)', 'rgba(239,68,68,0.4)', '🟢 connected → 🔴 failed');
        if ($('st-pool')) { $('st-pool').style.borderColor = 'var(--red)'; $('st-pool').style.background = 'rgba(239,68,68,0.06)'; }
        if ($('st-pool-d')) $('st-pool-d').innerHTML = '<span style="color:var(--red)">工具已移除（连接断开）</span>';
        if ($('mc-status')) $('mc-status').innerHTML = '🔴 <span style="color:var(--red)">failed：工具退出工具池</span>';
    }, 5000);

    State.setTimeout(function () {
        explain('⑤ failed --retry--> reconnecting：指数退避重连 1s→2s→4s，避免风暴式重试压垮对端', 'info');
        codeHL([26, 27]);
        setState('st-reconnecting', 'var(--purple)', 'rgba(168,85,247,0.4)', '🔴 failed → 🟠 reconnecting');
        if ($('st-backoff')) $('st-backoff').innerHTML = '<span style="color:var(--purple)">退避 1s→2s→4s</span>';
        flyBall($('st-tr'), { dir: 'r2l', label: 'retry', color: 'var(--purple)', dur: '1s' });
        if ($('mc-status')) $('mc-status').innerHTML = '🟠 <span style="color:var(--purple)">reconnecting：指数退避重试</span>';
    }, 6500);

    State.setTimeout(function () {
        explain('⑥ reconnecting --成功--> connected：重连成功，闭环回到 connected，工具重新入池，对模型透明恢复', 'info');
        codeHL([28]);
        setState('st-connected', 'var(--green)', 'rgba(34,197,94,0.4)', '🟠 reconnecting → 🟢 connected（闭环）');
        if ($('st-pool')) { $('st-pool').style.borderColor = 'var(--green)'; $('st-pool').style.background = 'rgba(34,197,94,0.06)'; }
        if ($('st-pool-d')) $('st-pool-d').innerHTML = '<span style="color:var(--green)">mcp__github__* 工具已恢复</span>';
        if ($('mc-status')) $('mc-status').innerHTML = '🔄 <span style="color:var(--green)">重连成功，回到 connected</span>';
    }, 8000);

    State.setTimeout(function () {
        explain('✓ 演示完成：五态状态机 disconnected→connecting→connected→failed→reconnecting→connected 形成自愈闭环 —— 工具可用性随连接状态动态变化，断线能透明自恢复', 'success');
        codeHL([22, 23]);
        if ($('st-edge')) $('st-edge').innerHTML = '<span style="color:var(--green)">✓ 五态自愈闭环</span>';
        if ($('mc-status')) $('mc-status').innerHTML = '<span style="color:var(--green)">✓ MCP 连接状态机：动态可用性 + 指数退避自愈</span>';
        State.setRunning(mod, false);
    }, 9500);
};

})(window.Simulators);

/* ═══════════════════════ 006 MCP 工具集成（三段命名）═══════════════════════ */
(function (S) {

S.mcpIntegration = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔧 MCP 工具集成：发现→映射→注册 =====', 'info');
    explain('外部工具变内部能力三阶段：发现(tools/list) → 映射(清理+命名+注解桥接) → 注册(并入统一工具池)，对主循环完全透明', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">🔧 三阶段流水线 + mcp__server__tool 三段命名拼装</div>
                <div style="display:flex;gap:6px;align-items:stretch;margin-bottom:10px">
                    <div id="mi-p1" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px;background:rgba(0,0,0,0.3);opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">①发现 Discovery</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:3px;line-height:1.5">对 connected server<br>发 tools/list<br>取 名称/描述/Schema/hints</div>
                    </div>
                    <div style="display:flex;align-items:center;color:var(--text-muted)">→</div>
                    <div id="mi-p2" style="flex:1.2;border:1px solid var(--border);border-radius:8px;padding:8px;background:rgba(0,0,0,0.3);opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">②映射 Mapping</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:3px;line-height:1.5">Unicode 清理<br>前缀决策→拼全限定名<br>注解桥接</div>
                    </div>
                    <div style="display:flex;align-items:center;color:var(--text-muted)">→</div>
                    <div id="mi-p3" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px;background:rgba(0,0,0,0.3);opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">③注册 Registration</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:3px;line-height:1.5">合并进统一工具池<br>排序+去重(内建优先)</div>
                    </div>
                </div>
                <div style="border:1px solid var(--blue);border-radius:8px;padding:9px;background:rgba(0,229,255,0.04);margin-bottom:8px">
                    <div style="font-size:10px;color:var(--blue);font-weight:bold;margin-bottom:6px">三段式命名拼装 buildMcpToolName(serverName, toolName)</div>
                    <div style="display:flex;align-items:center;justify-content:center;gap:4px;font-family:var(--mono);font-size:12px">
                        <span id="mi-seg0" style="padding:4px 8px;border-radius:5px;background:rgba(0,0,0,0.4);border:1px solid var(--border);color:var(--text-muted);transition:all 0.4s">mcp</span>
                        <span style="color:var(--text-muted)">__</span>
                        <span id="mi-seg1" style="padding:4px 8px;border-radius:5px;background:rgba(0,0,0,0.4);border:1px solid var(--border);color:var(--text-muted);transition:all 0.4s">github</span>
                        <span style="color:var(--text-muted)">__</span>
                        <span id="mi-seg2" style="padding:4px 8px;border-radius:5px;background:rgba(0,0,0,0.4);border:1px solid var(--border);color:var(--text-muted);transition:all 0.4s">create_issue</span>
                        <span style="color:var(--text-muted)">=</span>
                        <span id="mi-full" style="padding:4px 8px;border-radius:5px;background:rgba(0,0,0,0.4);border:1px solid var(--border);color:var(--text-dim);transition:all 0.4s">?</span>
                    </div>
                </div>
                <div id="mi-status" style="padding:7px;background:rgba(0,0,0,0.2);border-radius:6px;font-size:10px;color:var(--text-muted);text-align:center">等待启动…</div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 阶段1 · 发现：对每个 connected 的 server 发 tools/list，服务器返回每个工具的 名称 / 描述 / 输入Schema / 行为注解(hints)', 'info');
        codeHL([12, 13]);
        if ($('mi-p1')) { $('mi-p1').style.opacity = '1'; $('mi-p1').style.borderColor = 'var(--blue)'; $('mi-p1').style.background = 'rgba(0,229,255,0.06)'; }
        flyBall($('mi-p1'), { dir: 'l2r', label: 'list', color: 'var(--blue)', dur: '0.9s' });
        if ($('mi-status')) $('mi-status').innerHTML = '🔍 <span style="color:var(--blue)">tools/list 发现外部工具</span>';
    }, 600);

    State.setTimeout(function () {
        explain('② 三段式命名：把服务器名当命名空间 buildMcpToolName 拼出 mcp__server__tool，避免跨 server 同名冲突（github 与 gitlab 都有 create_issue 也不撞）', 'info');
        codeHL([5, 10]);
        if ($('mi-seg0')) { $('mi-seg0').style.borderColor = 'var(--blue)'; $('mi-seg0').style.color = 'var(--blue)'; }
        State.setTimeout(function () { if ($('mi-seg1')) { $('mi-seg1').style.borderColor = 'var(--yellow)'; $('mi-seg1').style.color = 'var(--yellow)'; } }, 350);
        State.setTimeout(function () { if ($('mi-seg2')) { $('mi-seg2').style.borderColor = 'var(--pink)'; $('mi-seg2').style.color = 'var(--pink)'; } }, 700);
        State.setTimeout(function () { if ($('mi-full')) { $('mi-full').textContent = 'mcp__github__create_issue'; $('mi-full').style.borderColor = 'var(--green)'; $('mi-full').style.color = 'var(--green)'; } }, 1050);
        if ($('mi-status')) $('mi-status').innerHTML = '🏷️ <span style="color:var(--green)">三段命名 = 命名空间隔离</span>';
    }, 2000);

    State.setTimeout(function () {
        explain('③ 阶段2 · 映射：① Unicode 清理(不信任外部输入) ② 前缀决策拼全限定名 ③ 注解桥接 —— readOnlyHint→isConcurrencySafe()、destructiveHint→isDestructive()、_meta.alwaysLoad→跳过延迟加载', 'info');
        codeHL([15, 21]);
        if ($('mi-p2')) { $('mi-p2').style.opacity = '1'; $('mi-p2').style.borderColor = 'var(--purple)'; $('mi-p2').style.background = 'rgba(168,85,247,0.06)'; }
        flyBall($('mi-p2'), { dir: 'l2r', label: 'map', color: 'var(--purple)', dur: '0.9s' });
        if ($('mi-status')) $('mi-status').innerHTML = '🔀 <span style="color:var(--purple)">清理 + 命名 + 注解桥接到内部 Tool</span>';
    }, 3700);

    State.setTimeout(function () {
        explain('④ 阶段3 · 注册：assembleToolPool 合并 builtin 与 mcp 工具，按名称排序 + 按名去重（内建优先）并入统一工具池', 'info');
        codeHL([24, 28]);
        if ($('mi-p3')) { $('mi-p3').style.opacity = '1'; $('mi-p3').style.borderColor = 'var(--green)'; $('mi-p3').style.background = 'rgba(34,197,94,0.06)'; }
        flyBall($('mi-p3'), { dir: 'l2r', label: 'pool', color: 'var(--green)', dur: '0.9s' });
        if ($('mi-status')) $('mi-status').innerHTML = '📦 <span style="color:var(--green)">并入统一工具池：sort + dedup（内建优先）</span>';
    }, 5100);

    State.setTimeout(function () {
        explain('✓ 演示完成：经发现→映射→注册三步，对模型而言无论内建还是 MCP，都只是 Tool 接口的一个实例 —— 外部能力被完全透明地融入主循环', 'success');
        codeHL([29]);
        ['mi-p1', 'mi-p2', 'mi-p3'].forEach(function (id) { if ($(id)) $(id).style.boxShadow = '0 0 10px rgba(34,197,94,0.25)'; });
        if ($('mi-status')) $('mi-status').innerHTML = '<span style="color:var(--green)">✓ 外部工具 → Tool 实例，主循环零感知差异</span>';
        State.setRunning(mod, false);
    }, 6500);
};

})(window.Simulators);

/* ═══════════════════════ 007 MCP 权限与安全（多层防御）═══════════════════════ */
(function (S) {

S.mcpSecurity = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🛡️ MCP 多层安全防御 =====', 'info');
    explain('MCP 工具来自第三方、行为不可控 → 默认不信任，四道防线层层设防：配置作用域 → 服务器审批 → 工具白名单 → 插件去重', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">🛡️ Defense in Depth：四道防线层层设防（一层被绕过，其余兜底）</div>
                <div style="display:flex;align-items:center;gap:6px">
                    <div style="width:70px;text-align:center">
                        <div style="font-size:9px;color:var(--text-dim)">第三方<br>MCP 请求</div>
                        <div id="ms-in" style="font-size:18px;margin-top:4px">📦</div>
                    </div>
                    <div style="flex:1;display:flex;flex-direction:column;gap:6px">
                        <div id="ms-d1" style="border:1px solid var(--border);border-radius:7px;padding:7px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                            <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">防线① 配置作用域（7 层就近 + 硬约束）</div>
                            <div style="font-size:8px;color:var(--text-muted)">enterprise/managed 硬约束 · project/user/local 软配置 · dynamic/claudeai 临时</div>
                        </div>
                        <div id="ms-d2" style="border:1px solid var(--border);border-radius:7px;padding:7px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                            <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">防线② 服务器审批（连接前拦截·安全左移）</div>
                            <div style="font-size:8px;color:var(--text-muted)">filterMcpServersByPolicy：黑名单优先 · 白名单默认拒 · sdk 豁免</div>
                        </div>
                        <div id="ms-d3" style="border:1px solid var(--border);border-radius:7px;padding:7px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                            <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">防线③ 工具白名单（仅 IDE 类型 server）</div>
                            <div style="font-size:8px;color:var(--text-muted)">ALLOWED_IDE_TOOLS · 发现阶段就过滤，模型无从调用</div>
                        </div>
                        <div id="ms-d4" style="border:1px solid var(--border);border-radius:7px;padding:7px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                            <div style="font-size:10px;font-weight:bold;color:var(--text-dim)">防线④ 插件去重（按签名识别同一底层）</div>
                            <div style="font-size:8px;color:var(--text-muted)">stdio:JSON([cmd,...args]) / url:原始URL · 手动&gt;插件&gt;连接器</div>
                        </div>
                    </div>
                    <div style="width:60px;text-align:center">
                        <div id="ms-out" style="font-size:9px;color:var(--text-muted)">待裁决</div>
                    </div>
                </div>
                <div id="ms-status" style="margin-top:10px;padding:7px;background:rgba(0,0,0,0.2);border-radius:6px;font-size:10px;color:var(--text-muted);text-align:center">等待启动…</div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 防线① 配置作用域：7 层就近原则 + 硬约束 —— enterprise/managed 是组织/IT 级硬约束(低层级不可覆盖)，project/user/local 软配置就近优先，dynamic/claudeai 会话临时', 'info');
        codeHL([4, 8]);
        if ($('ms-d1')) { $('ms-d1').style.borderColor = 'var(--blue)'; $('ms-d1').style.background = 'rgba(0,229,255,0.06)'; }
        flyBall($('ms-d1'), { dir: 'l2r', label: 'scope', color: 'var(--blue)', dur: '0.9s' });
        if ($('ms-status')) $('ms-status').innerHTML = '🔒 <span style="color:var(--blue)">配置作用域：硬约束 + 就近原则</span>';
    }, 600);

    State.setTimeout(function () {
        explain('② 防线② 服务器审批（连接前拦截，安全左移）：sdk 同进程豁免 → 黑名单 deniedMcpServers 绝对优先 BLOCK → 白名单不匹配则默认拒绝。匹配支持 名称/命令数组/URL 通配（防换名绕过）', 'warn');
        codeHL([9, 15]);
        if ($('ms-d2')) { $('ms-d2').style.borderColor = 'var(--yellow)'; $('ms-d2').style.background = 'rgba(234,179,8,0.06)'; }
        flyBall($('ms-d2'), { dir: 'l2r', label: 'policy', color: 'var(--yellow)', dur: '0.9s' });
        if ($('ms-status')) $('ms-status').innerHTML = '🚦 <span style="color:var(--yellow)">服务器审批：黑名单优先 + 白名单默认拒</span>';
    }, 2100);

    State.setTimeout(function () {
        explain('③ 防线③ 工具白名单（仅 IDE 类型 server）：只有 ALLOWED_IDE_TOOLS(executeCode/getDiagnostics) 才放行 —— 发现阶段就过滤，不在白名单的工具根本不进注册表，模型无从调用', 'info');
        codeHL([17, 19]);
        if ($('ms-d3')) { $('ms-d3').style.borderColor = 'var(--pink)'; $('ms-d3').style.background = 'rgba(244,114,182,0.06)'; }
        flyBall($('ms-d3'), { dir: 'l2r', label: 'allow', color: 'var(--pink)', dur: '0.9s' });
        if ($('ms-status')) $('ms-status').innerHTML = '✅ <span style="color:var(--pink)">IDE 工具白名单：发现阶段即过滤</span>';
    }, 3600);

    State.setTimeout(function () {
        explain('④ 防线④ 插件去重：按签名识别「同一底层进程/URL」—— stdio→stdio:JSON([command,...args])、远程→url:原始URL(CCR 代理先解包)，优先级 手动配置 > 插件配置 > claude.ai 连接器', 'info');
        codeHL([22, 24]);
        if ($('ms-d4')) { $('ms-d4').style.borderColor = 'var(--purple)'; $('ms-d4').style.background = 'rgba(168,85,247,0.06)'; }
        flyBall($('ms-d4'), { dir: 'l2r', label: 'dedup', color: 'var(--purple)', dur: '0.9s' });
        if ($('ms-out')) { $('ms-out').innerHTML = '<span style="color:var(--green)">✓ 放行</span>'; }
        if ($('ms-status')) $('ms-status').innerHTML = '🔗 <span style="color:var(--purple)">按签名去重：同一底层只保留一份</span>';
    }, 5100);

    State.setTimeout(function () {
        explain('✓ 演示完成：四道防线针对不同威胁分别设防 —— 深度防御 Defense in Depth：一层被绕过，其余层仍然兜底。对第三方 MCP「默认不信任、层层校验」', 'success');
        codeHL([1, 2]);
        ['ms-d1', 'ms-d2', 'ms-d3', 'ms-d4'].forEach(function (id) { if ($(id)) $(id).style.boxShadow = '0 0 10px rgba(34,197,94,0.2)'; });
        if ($('ms-status')) $('ms-status').innerHTML = '<span style="color:var(--green)">✓ 四层防御兜底：默认不信任第三方 MCP</span>';
        State.setRunning(mod, false);
    }, 6600);
};

})(window.Simulators);

/* ═══════════════════════ 008 Bridge 双向通信系统 ═══════════════════════ */
(function (S) {

S.bridgeSystem = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🌉 Bridge 双向通信系统 =====', 'info');
    explain('Bridge = Agent 与外部世界(IDE / claude.ai)的「通用语言」：出站单向推送简单，入站可改 CLI 状态需三重过滤', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">🌉 出站单向推送 + 入站三重过滤 + 传输层 v1/v2 抽象</div>
                <div style="display:flex;align-items:stretch;gap:8px">
                    <div id="br-cli" style="width:90px;background:rgba(0,229,255,0.06);border:1px solid var(--blue);border-radius:8px;padding:8px;text-align:center;transition:all 0.4s">
                        <div style="font-size:11px;color:var(--blue);font-weight:bold">CLI</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:4px">Agent 主体</div>
                        <div id="br-cli-s" style="font-size:8px;color:var(--text-dim);margin-top:6px;padding:3px;background:rgba(0,0,0,0.3);border-radius:4px">空闲</div>
                    </div>
                    <div style="flex:1;display:flex;flex-direction:column;gap:8px">
                        <div id="br-out" style="border:1px solid var(--border);border-radius:6px;padding:5px;background:rgba(0,0,0,0.25);transition:all 0.4s">
                            <div style="font-size:9px;color:var(--text-dim);font-weight:bold">▼ 出站流（CLI → 外部）单向推送</div>
                            <div id="br-out-track" style="position:relative;height:20px;margin-top:3px;background:rgba(0,0,0,0.2);border-radius:10px"></div>
                            <div style="font-size:8px;color:var(--text-muted)">对话消息/工具结果/状态变更/错误诊断</div>
                        </div>
                        <div id="br-in" style="border:1px solid var(--border);border-radius:6px;padding:5px;background:rgba(0,0,0,0.25);transition:all 0.4s">
                            <div style="font-size:9px;color:var(--text-dim);font-weight:bold">▲ 入站流（外部 → CLI）三重过滤</div>
                            <div id="br-in-track" style="position:relative;height:20px;margin-top:3px;background:rgba(0,0,0,0.2);border-radius:10px"></div>
                            <div style="display:flex;gap:4px;margin-top:4px">
                                <span id="br-f1" style="flex:1;font-size:8px;text-align:center;padding:2px;border-radius:4px;background:rgba(255,255,255,0.05);border:1px solid var(--border);color:var(--text-muted)">①权限响应</span>
                                <span id="br-f2" style="flex:1;font-size:8px;text-align:center;padding:2px;border-radius:4px;background:rgba(255,255,255,0.05);border:1px solid var(--border);color:var(--text-muted)">②控制请求</span>
                                <span id="br-f3" style="flex:1;font-size:8px;text-align:center;padding:2px;border-radius:4px;background:rgba(255,255,255,0.05);border:1px solid var(--border);color:var(--text-muted)">③用户消息</span>
                            </div>
                        </div>
                    </div>
                    <div id="br-ext" style="width:90px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;transition:all 0.4s">
                        <div style="font-size:11px;color:var(--purple);font-weight:bold">IDE</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:4px">claude.ai</div>
                        <div id="br-ext-s" style="font-size:8px;color:var(--text-dim);margin-top:6px;padding:3px;background:rgba(0,0,0,0.3);border-radius:4px">外部世界</div>
                    </div>
                </div>
                <div id="br-tr" style="margin-top:8px;border:1px solid var(--border);border-radius:6px;padding:6px;background:rgba(0,0,0,0.3);transition:all 0.4s">
                    <div style="font-size:9px;color:var(--text-dim);font-weight:bold">传输层抽象 ReplBridgeTransport（策略模式）</div>
                    <div style="font-size:8px;color:var(--text-muted);margin-top:2px">v1=HybridTransport(WS读+HTTP写,遗留) · v2=SSE读+CCRClient写(序列号延续/Epoch心跳/每实例认证)</div>
                </div>
                <div id="br-status" style="margin-top:10px;padding:7px;background:rgba(0,0,0,0.2);border-radius:6px;font-size:10px;color:var(--text-muted);text-align:center">等待启动…</div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 出站流（CLI → 外部）：单向推送，简单 —— 对话消息 / 工具调用结果 / 状态变更 / 错误诊断，经传输层发给 IDE', 'info');
        codeHL([4, 6]);
        if ($('br-out')) { $('br-out').style.borderColor = 'var(--blue)'; $('br-out').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('br-cli-s')) { $('br-cli-s').textContent = '推送中'; $('br-cli-s').style.color = 'var(--blue)'; }
        flyBall($('br-out-track'), { dir: 'l2r', label: 'msg', color: 'var(--blue)', dur: '1s' });
        State.setTimeout(function () { flyBall($('br-out-track'), { dir: 'l2r', label: 'diag', color: 'var(--blue)', dur: '1s' }); }, 400);
        if ($('br-status')) $('br-status').innerHTML = '📤 <span style="color:var(--blue)">出站：单向推送给 IDE</span>';
    }, 600);

    State.setTimeout(function () {
        explain('② 入站第1重 · 权限响应：用户在 IDE 里点「允许 / 拒绝」→ routeToPermissionPipeline 接回权限管线', 'info');
        codeHL([10, 13]);
        if ($('br-in')) { $('br-in').style.borderColor = 'var(--green)'; $('br-in').style.background = 'rgba(34,197,94,0.05)'; }
        if ($('br-f1')) { $('br-f1').style.borderColor = 'var(--green)'; $('br-f1').style.color = 'var(--green)'; }
        flyBall($('br-in-track'), { dir: 'r2l', label: 'allow', color: 'var(--green)', dur: '1s' });
        if ($('br-cli-s')) { $('br-cli-s').textContent = '收权限响应'; $('br-cli-s').style.color = 'var(--green)'; }
        if ($('br-status')) $('br-status').innerHTML = '✅ <span style="color:var(--green)">入站①：权限响应回权限管线</span>';
    }, 2400);

    State.setTimeout(function () {
        explain('③ 入站第2重 · 控制请求：set_model / interrupt 等 —— 安全边界 isOutboundOnly 时，非 initialize 的控制请求一律拒绝（需本地启用 Remote Control）', 'warn');
        codeHL([14, 18]);
        if ($('br-f2')) { $('br-f2').style.borderColor = 'var(--yellow)'; $('br-f2').style.color = 'var(--yellow)'; }
        flyBall($('br-in-track'), { dir: 'r2l', label: 'ctrl', color: 'var(--yellow)', dur: '1s' });
        if ($('br-status')) $('br-status').innerHTML = '🚦 <span style="color:var(--yellow)">入站②：控制请求受 Remote Control 边界约束</span>';
    }, 3900);

    State.setTimeout(function () {
        explain('④ 入站第3重 · 用户消息：双重过滤 —— sentAsOutbound(回声过滤，丢自己发出去又弹回的) + seen.has(重投递过滤)，都不命中才 deliverToCLI', 'info');
        codeHL([19, 24]);
        if ($('br-f3')) { $('br-f3').style.borderColor = 'var(--pink)'; $('br-f3').style.color = 'var(--pink)'; }
        flyBall($('br-in-track'), { dir: 'r2l', label: 'echo', color: 'var(--red)', dur: '1s' });
        State.setTimeout(function () { flyBall($('br-in-track'), { dir: 'r2l', label: 'msg', color: 'var(--pink)', dur: '1s' }); }, 450);
        if ($('br-cli-s')) { $('br-cli-s').textContent = '收用户消息'; $('br-cli-s').style.color = 'var(--pink)'; }
        if ($('br-status')) $('br-status').innerHTML = '🔁 <span style="color:var(--pink)">入站③：回声过滤 + 重投递过滤</span>';
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ 重复检测靠 BoundedUUIDSet：环形缓冲(FIFO)，O(capacity) 内存恒定 —— 既能识别重投递，又不会无限占用内存', 'info');
        codeHL([26, 27]);
        if ($('br-in')) $('br-in').style.boxShadow = '0 0 12px rgba(244,114,182,0.25)';
        if ($('br-status')) $('br-status').innerHTML = '🧮 <span style="color:var(--pink)">BoundedUUIDSet 环形缓冲：内存恒定去重</span>';
    }, 7000);

    State.setTimeout(function () {
        explain('✓ 演示完成：Bridge 用「出站单向 + 入站三重过滤」实现安全双向通信，传输层用策略模式抽象 v1/v2(SSE 序列号延续只发增量 + Epoch 心跳 + 每实例认证多会话隔离) —— Agent 与 IDE/平台的通用语言', 'success');
        codeHL([22, 27]);
        if ($('br-tr')) { $('br-tr').style.borderColor = 'var(--green)'; $('br-tr').style.background = 'rgba(34,197,94,0.05)'; }
        if ($('br-ext-s')) { $('br-ext-s').textContent = '✓ 已打通'; $('br-ext-s').style.color = 'var(--green)'; }
        if ($('br-status')) $('br-status').innerHTML = '<span style="color:var(--green)">✓ Bridge：安全双向通信 + v1/v2 传输策略</span>';
        State.setRunning(mod, false);
    }, 8500);
};

})(window.Simulators);
