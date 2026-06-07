/**
 * 模块十 · 实战工作台 (workbench) —— 动画模拟器
 * 知识点: buildStep1Loop / buildStep2Tools / buildStep3Permission /
 *         buildStep4Context / buildStep5Memory / buildStep6Hooks /
 *         buildAssemble / buildSelection / buildObservability
 *
 * 定位：基于书第 15 章六步路线图，做成「从零亲手搭建 Agent Harness」的演练台。
 * 每个函数都画机制本身——让学习者看见每一步怎么搭起来、六块组件怎么拼成整体：
 *   Step1 用 AsyncGenerator+while(true) 搭对话循环（环形主循环 + 状态整体替换）
 *   Step2 buildTool 工厂 + TOOL_DEFAULTS(fail-closed) + Zod，定义 read_file 工具
 *   Step3 checkToolPermission 四阶段短路管线（任一阶段拒绝即止）
 *   Step4 ContextManager + 多级压缩(snip>70% / summary>90%)，token 条回落
 *   Step5 MemoryStore extractAndStore / getRelevantMemories（提取→存储→注入）
 *   Step6 HookRunner 事件+matcher 过滤、spawn 进程 10s 超时、阻塞短路
 *   组装  六块按数据流接线，端到端跑通一次任务（做最精）
 *   选型  三维决策树 + Bun/Node/Python 运行时权衡矩阵
 *   可观测 四层（结构化日志→聚合指标→分布式追踪→异常检测）
 *
 * 每步 codeHL 点亮 codes/code-10-workbench.js 对应行（行号不越界）。
 * DOM 全部 if ($('xxx')) 防御；配色用 CSS 变量；禁用裸 setTimeout（一律 State.setTimeout）。
 */
(function (S) {

/* ═══════════════════════ 001 Step1 搭对话循环 ═══════════════════════ */
S.buildStep1Loop = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🫀 Step1 搭对话循环（Harness 的心脏）=====', 'info');
    explain('用 AsyncGenerator + while(true) 实现最小对话循环：调模型→收 tool_use→执行→回灌→状态替换', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:12px;color:var(--blue);font-weight:bold;margin-bottom:8px">agentLoop · 异步生成器环形主循环</div>
                <div style="display:grid;grid-template-columns:1fr 1.2fr;gap:12px">
                    <div id="bl-types" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--purple);font-weight:bold;margin-bottom:6px">① 类型定义 LoopState</div>
                        <div style="font-family:var(--mono);font-size:9px;color:var(--text-dim);line-height:1.7">
                            <div>messages: Message[]</div>
                            <div>turnCount: number</div>
                            <div>abortController</div>
                        </div>
                    </div>
                    <div style="position:relative;width:100%;height:200px">
                        <div id="bl-s0" style="position:absolute;left:62px;top:0;width:96px;text-align:center;padding:6px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">② 流式调模型<br>callModel</div>
                        <div id="bl-s1" style="position:absolute;left:150px;top:78px;width:96px;text-align:center;padding:6px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">③ 收集<br>tool_use 块</div>
                        <div id="bl-s2" style="position:absolute;left:62px;top:152px;width:96px;text-align:center;padding:6px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">④ 执行工具<br>tool.execute</div>
                        <div id="bl-s3" style="position:absolute;left:-26px;top:78px;width:96px;text-align:center;padding:6px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">⑤ 回灌结果<br>tool_result</div>
                        <div id="bl-core" style="position:absolute;left:74px;top:80px;width:72px;height:44px;display:flex;align-items:center;justify-content:center;border:1px dashed var(--text-muted);border-radius:8px;font-size:9px;color:var(--text-muted);text-align:center">while<br>(true)</div>
                    </div>
                </div>
                <div id="bl-state" style="margin-top:6px;padding:6px;background:rgba(0,0,0,0.3);border-radius:6px;font-family:var(--mono);font-size:10px;color:var(--text-dim);min-height:18px;text-align:center">⑥ 状态整体替换：state = newState（不可变更新 + turnCount+1）</div>
                <div id="bl-term" style="margin-top:6px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 先定义核心类型 LoopState：消息列表 messages、轮次 turnCount、中止源 abortController', 'info');
        codeHL([2, 6]);
        if ($('bl-types')) { $('bl-types').style.opacity = '1'; $('bl-types').style.borderColor = 'var(--purple)'; $('bl-types').style.background = 'rgba(168,85,247,0.08)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 进入 while(true)：先解构出当前状态快照，再流式调用 deps.callModel 逐块接收并 yield', 'info');
        codeHL([8, 17]);
        if ($('bl-s0')) { $('bl-s0').style.opacity = '1'; $('bl-s0').style.borderColor = 'var(--blue)'; $('bl-s0').style.color = 'var(--text)'; $('bl-s0').style.background = 'rgba(0,229,255,0.08)'; }
        if ($('bl-core')) $('bl-core').style.borderColor = 'var(--blue)';
        if ($('bl-s0')) flyBall($('bl-s0'), { dir: 'l2r', label: '调', color: 'var(--blue)', dur: '0.8s' });
    }, 1900);

    State.setTimeout(function () {
        explain('③ 从流里收集 assistant 块，凡 type==="tool_use" 的塞进 toolUseBlocks，准备执行', 'info');
        codeHL([15, 16]);
        if ($('bl-s1')) { $('bl-s1').style.opacity = '1'; $('bl-s1').style.borderColor = 'var(--yellow)'; $('bl-s1').style.color = 'var(--text)'; $('bl-s1').style.background = 'rgba(234,179,8,0.08)'; }
    }, 3200);

    State.setTimeout(function () {
        explain('④ 执行工具：按 name 找到 tool 调用 execute，把返回值包成 tool_result（无 tool_use 则 return completed 结束）', 'info');
        codeHL([24, 30]);
        if ($('bl-s2')) { $('bl-s2').style.opacity = '1'; $('bl-s2').style.borderColor = 'var(--pink)'; $('bl-s2').style.color = 'var(--text)'; $('bl-s2').style.background = 'rgba(236,72,153,0.08)'; }
        if ($('bl-core')) $('bl-core').style.borderColor = 'var(--pink)';
    }, 4500);

    State.setTimeout(function () {
        explain('⑤ 回灌：把 toolResults 作为下一轮模型输入，yield tool_results 给消费端实时渲染', 'info');
        codeHL([28, 29]);
        if ($('bl-s3')) { $('bl-s3').style.opacity = '1'; $('bl-s3').style.borderColor = 'var(--green)'; $('bl-s3').style.color = 'var(--text)'; $('bl-s3').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('bl-s3')) flyBall($('bl-s3'), { dir: 'r2l', label: '果', color: 'var(--green)', dur: '0.8s' });
    }, 5800);

    State.setTimeout(function () {
        explain('⑥ 状态整体替换（不可变更新）：state = {...state, messages:[...], turnCount+1} 后 continue 回到顶部', 'info');
        codeHL([32, 34]);
        if ($('bl-state')) { $('bl-state').style.color = 'var(--green)'; $('bl-state').style.borderLeft = '3px solid var(--green)'; }
        ['bl-s0', 'bl-s1', 'bl-s2', 'bl-s3'].forEach(function (id, i) {
            State.setTimeout(function () {
                var el = $(id);
                if (el) { el.style.boxShadow = '0 0 12px var(--blue)'; }
                State.setTimeout(function () { if (el) el.style.boxShadow = 'none'; }, 300);
            }, i * 220);
        });
    }, 7100);

    State.setTimeout(function () {
        explain('🛑 终止条件：当模型给出纯文本回复（toolUseBlocks 为空）→ yield complete; return { reason:"completed" }', 'warn');
        codeHL([18, 21]);
        if ($('bl-s1')) { $('bl-s1').style.borderColor = 'var(--red)'; $('bl-s1').style.background = 'rgba(239,68,68,0.1)'; }
        if ($('bl-term')) $('bl-term').innerHTML = '🛑 无 tool_use → 退出循环（最小循环还需补 maxTurns / 中止 / 重试 / usage 追踪）';
    }, 8600);

    State.setTimeout(function () {
        explain('✓ Step1 完成：AsyncGenerator + while(true) + continue 构成 Agent 心跳，状态整体替换易调试可恢复', 'success');
        codeHL([7, 9]);
        State.setRunning(mod, false);
    }, 10000);
};

})(window.Simulators);

/* ═══════════════════════ 002 Step2 搭工具系统 ═══════════════════════ */
(function (S) {
S.buildStep2Tools = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🛠️ Step2 搭工具系统（Harness 的双手）=====', 'info');
    explain('buildTool 工厂 + TOOL_DEFAULTS(fail-closed) + Zod schema，新工具只声明特有部分', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start">
                    <div style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px">
                        <div style="font-size:10px;color:var(--red);font-weight:bold;margin-bottom:6px">TOOL_DEFAULTS · fail-closed（假设最危险）</div>
                        <div id="bt-defaults" style="display:flex;flex-direction:column;gap:5px">
                            <div id="bt-d0" style="display:flex;justify-content:space-between;padding:4px 6px;border:1px solid var(--border);border-radius:5px;font-size:9px;color:var(--text-muted);transition:all 0.4s"><span>isReadOnly</span><span style="font-family:var(--mono)">false ⛔</span></div>
                            <div id="bt-d1" style="display:flex;justify-content:space-between;padding:4px 6px;border:1px solid var(--border);border-radius:5px;font-size:9px;color:var(--text-muted);transition:all 0.4s"><span>isConcurrencySafe</span><span style="font-family:var(--mono)">false ⛔</span></div>
                            <div id="bt-d2" style="display:flex;justify-content:space-between;padding:4px 6px;border:1px solid var(--border);border-radius:5px;font-size:9px;color:var(--text-muted);transition:all 0.4s"><span>isDestructive</span><span style="font-family:var(--mono)">false</span></div>
                            <div id="bt-d3" style="display:flex;justify-content:space-between;padding:4px 6px;border:1px solid var(--border);border-radius:5px;font-size:9px;color:var(--text-muted);transition:all 0.4s"><span>checkPermissions</span><span style="font-family:var(--mono)">allow</span></div>
                        </div>
                        <div style="margin-top:8px;font-size:9px;color:var(--text-muted);text-align:center">assume not safe · assume writes</div>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:8px">
                        <div id="bt-factory" style="text-align:center;padding:8px;border:1px dashed var(--text-muted);border-radius:8px;font-size:11px;color:var(--text-muted);transition:all 0.5s">⚙️ buildTool(def) = DEFAULTS + def</div>
                        <div id="bt-tool" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;opacity:0.35;transition:all 0.6s">
                            <div style="font-size:10px;color:var(--green);font-weight:bold;margin-bottom:6px">📄 read_file 工具（成品）</div>
                            <div id="bt-fields" style="font-family:var(--mono);font-size:9px;line-height:1.7;color:var(--text-dim)">
                                <div id="bt-f-name">name: "read_file"</div>
                                <div id="bt-f-schema">inputSchema: z.object({ path, offset?, limit? })</div>
                                <div id="bt-f-ro">isReadOnly: () =&gt; <span style="color:var(--text-muted)">?</span></div>
                                <div id="bt-f-cs">isConcurrencySafe: () =&gt; <span style="color:var(--text-muted)">?</span></div>
                                <div id="bt-f-exec">execute: fs.readFile(path)</div>
                            </div>
                        </div>
                    </div>
                </div>
                <div id="bt-note" style="margin-top:8px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 先定 Tool 协议：name/description/inputSchema/execute + 四个安全标记 + checkPermissions', 'info');
        codeHL([3, 12]);
        if ($('bt-tool')) { $('bt-tool').style.opacity = '0.55'; }
    }, 600);

    State.setTimeout(function () {
        explain('② TOOL_DEFAULTS 采用 fail-closed：isReadOnly/isConcurrencySafe 默认 false —— 没声明就当最危险', 'warn');
        codeHL([14, 20]);
        ['bt-d0', 'bt-d1', 'bt-d2', 'bt-d3'].forEach(function (id, i) {
            State.setTimeout(function () {
                var el = $(id);
                if (el) { el.style.borderColor = 'var(--red)'; el.style.background = 'rgba(239,68,68,0.07)'; el.style.color = 'var(--text)'; }
            }, i * 250);
        });
    }, 1900);

    State.setTimeout(function () {
        explain('③ buildTool 工厂：默认值打底，再用 def 覆盖 —— 新工具只需写自己特有的部分，通用行为自动补齐', 'info');
        codeHL([22, 24]);
        if ($('bt-factory')) { $('bt-factory').style.borderColor = 'var(--blue)'; $('bt-factory').style.color = 'var(--blue)'; $('bt-factory').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('bt-factory')) flyBall($('bt-factory'), { dir: 'l2r', label: 'def', color: 'var(--blue)', dur: '0.8s' });
    }, 3300);

    State.setTimeout(function () {
        explain('④ 定义 read_file：用 Zod 声明 inputSchema（path 必填，offset/limit 可选）——schema 即发给模型的文档', 'info');
        codeHL([25, 35]);
        if ($('bt-tool')) { $('bt-tool').style.opacity = '1'; $('bt-tool').style.borderColor = 'var(--green)'; $('bt-tool').style.background = 'rgba(34,197,94,0.05)'; }
        if ($('bt-f-schema')) $('bt-f-schema').style.color = 'var(--yellow)';
    }, 4700);

    State.setTimeout(function () {
        explain('⑤ read_file 显式覆盖默认值：声明 isReadOnly=true、isConcurrencySafe=true —— 从「不安全」升级为「安全」', 'info');
        codeHL([36, 37]);
        if ($('bt-f-ro')) $('bt-f-ro').innerHTML = 'isReadOnly: () =&gt; <span style="color:var(--green)">true ✓</span>';
        if ($('bt-f-cs')) $('bt-f-cs').innerHTML = 'isConcurrencySafe: () =&gt; <span style="color:var(--green)">true ✓</span>';
        if ($('bt-d0')) { $('bt-d0').style.borderColor = 'var(--green)'; $('bt-d0').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('bt-d1')) { $('bt-d1').style.borderColor = 'var(--green)'; $('bt-d1').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('bt-note')) $('bt-note').textContent = '渐进式声明安全：先 fail-closed 运行，确认行为正确后再逐步加安全标记';
    }, 6100);

    State.setTimeout(function () {
        explain('⑥ execute 才是工具真正的「手」：动态 import fs，按 path 读文件返回内容', 'info');
        codeHL([38, 41]);
        if ($('bt-f-exec')) $('bt-f-exec').style.color = 'var(--pink)';
        if ($('bt-tool')) $('bt-tool').style.boxShadow = '0 0 14px rgba(34,197,94,0.4)';
    }, 7500);

    State.setTimeout(function () {
        explain('✓ Step2 完成：buildTool 把「单一真相源」落地——验证/权限/文档都从同一 schema 派生，fail-closed 保安全', 'success');
        codeHL([1, 2]);
        State.setRunning(mod, false);
    }, 8900);
};
})(window.Simulators);

/* ═══════════════════════ 003 Step3 搭权限管线 ═══════════════════════ */
(function (S) {
S.buildStep3Permission = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🛡️ Step3 搭权限管线（Harness 的护栏）=====', 'info');
    explain('checkToolPermission 四阶段短路：validateInput→checkPermissions→规则匹配→交互确认', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:12px;color:var(--blue);font-weight:bold;margin-bottom:10px">checkToolPermission · 四道闸门串联（任一拒绝即止 · Fail Fast）</div>
                <div id="bp-pipe" style="display:flex;align-items:stretch;gap:6px">
                    <div style="display:flex;flex-direction:column;justify-content:center;text-align:center;min-width:48px"><div style="font-size:20px">🧰</div><div style="font-size:9px;color:var(--text-muted)">工具调用</div></div>
                    <div id="bp-g0" style="flex:1;padding:8px 6px;border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.4;transition:all 0.45s">
                        <div style="font-size:10px;color:var(--text-muted)">阶段1</div>
                        <div style="font-size:10px;color:var(--text);margin-top:2px">validateInput</div>
                        <div style="font-size:8px;color:var(--text-muted)">输入校验</div>
                        <div id="bp-x0" style="font-size:9px;color:var(--red);margin-top:3px;min-height:11px"></div>
                    </div>
                    <div id="bp-g1" style="flex:1;padding:8px 6px;border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.4;transition:all 0.45s">
                        <div style="font-size:10px;color:var(--text-muted)">阶段2</div>
                        <div style="font-size:10px;color:var(--text);margin-top:2px">checkPermissions</div>
                        <div style="font-size:8px;color:var(--text-muted)">工具权限</div>
                        <div id="bp-x1" style="font-size:9px;color:var(--red);margin-top:3px;min-height:11px"></div>
                    </div>
                    <div id="bp-g2" style="flex:1;padding:8px 6px;border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.4;transition:all 0.45s">
                        <div style="font-size:10px;color:var(--text-muted)">阶段3</div>
                        <div style="font-size:10px;color:var(--text);margin-top:2px">规则匹配</div>
                        <div style="font-size:8px;color:var(--text-muted)">allow/deny/unknown</div>
                        <div id="bp-x2" style="font-size:9px;color:var(--red);margin-top:3px;min-height:11px"></div>
                    </div>
                    <div id="bp-g3" style="flex:1;padding:8px 6px;border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.4;transition:all 0.45s">
                        <div style="font-size:10px;color:var(--text-muted)">阶段4</div>
                        <div style="font-size:10px;color:var(--text);margin-top:2px">交互确认</div>
                        <div style="font-size:8px;color:var(--text-muted)">promptUser</div>
                        <div id="bp-x3" style="font-size:9px;color:var(--red);margin-top:3px;min-height:11px"></div>
                    </div>
                    <div id="bp-exec" style="display:flex;flex-direction:column;justify-content:center;text-align:center;min-width:48px;opacity:0.4;transition:all 0.45s"><div style="font-size:20px">✅</div><div style="font-size:9px;color:var(--text-muted)">执行</div></div>
                </div>
                <div id="bp-log" style="margin-top:10px;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-family:var(--mono);font-size:10px;color:var(--text-dim);min-height:54px;line-height:1.7"></div>
            </div>`;
    }

    function pass(id) { var el = $(id); if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--green)'; el.style.background = 'rgba(34,197,94,0.07)'; } }

    State.setTimeout(function () {
        explain('① 阶段1 validateInput：先校验工具入参是否合法，不合法立刻 return 拒绝（短路返回，最便宜）', 'info');
        codeHL([6, 10]);
        pass('bp-g0');
        if ($('bp-pipe')) flyBall($('bp-pipe'), { dir: 'l2r', label: 'req', color: 'var(--blue)', dur: '0.7s' });
        if ($('bp-log')) $('bp-log').innerHTML = '→ checkToolPermission(write_file, { path })<br><span style="color:var(--green)">阶段1 ✓ 输入合法，进入阶段2</span>';
    }, 600);

    State.setTimeout(function () {
        explain('② 阶段2 checkPermissions：工具自身的权限检查；未通过 return 拒绝，不再往下走', 'info');
        codeHL([12, 15]);
        pass('bp-g1');
        if ($('bp-log')) $('bp-log').innerHTML += '<br><span style="color:var(--green)">阶段2 ✓ 工具权限通过，进入阶段3</span>';
    }, 2000);

    State.setTimeout(function () {
        explain('③ 阶段3 规则匹配：匹配用户配置规则 allow/deny/unknown；命中 allow/deny 直接定论，unknown 才继续', 'info');
        codeHL([16, 21]);
        pass('bp-g2');
        if ($('bp-log')) $('bp-log').innerHTML += '<br><span style="color:var(--yellow)">阶段3 规则 = unknown → 进入阶段4 询问用户</span>';
    }, 3400);

    State.setTimeout(function () {
        explain('④ 阶段4 交互确认：仅交互模式弹窗 promptUser；同意放行，拒绝则止（非交互且无规则 → Fail Fast 拒绝）', 'info');
        codeHL([22, 27]);
        pass('bp-g3');
        if ($('bp-log')) $('bp-log').innerHTML += '<br><span style="color:var(--green)">阶段4 ✓ 用户确认 → { allowed: true }</span>';
    }, 4800);

    State.setTimeout(function () {
        explain('✅ 四道闸门全过 → 工具放行执行', 'info');
        codeHL([23, 24]);
        if ($('bp-exec')) { $('bp-exec').style.opacity = '1'; $('bp-exec').style.transform = 'scale(1.15)'; }
        if ($('bp-pipe')) flyBall($('bp-pipe'), { dir: 'l2r', label: 'go', color: 'var(--green)', dur: '0.9s' });
    }, 6200);

    State.setTimeout(function () {
        explain('🛑 反例演示：若阶段2 工具权限拒绝，则在第2闸门短路 —— 阶段3/4 根本不执行（Fail Fast 省成本）', 'warn');
        codeHL([13, 15]);
        if ($('bp-g1')) { $('bp-g1').style.borderColor = 'var(--red)'; $('bp-g1').style.background = 'rgba(239,68,68,0.12)'; }
        if ($('bp-x1')) $('bp-x1').textContent = '✗ 拒绝→短路';
        ['bp-g2', 'bp-g3', 'bp-exec'].forEach(function (id) { var el = $(id); if (el) { el.style.opacity = '0.25'; el.style.borderColor = 'var(--border)'; el.style.background = 'transparent'; } });
        if ($('bp-log')) $('bp-log').innerHTML = '→ 假设阶段2 拒绝：<br><span style="color:var(--red)">return { allowed:false } —— 不浪费时间检查规则/弹窗</span>';
    }, 7600);

    State.setTimeout(function () {
        explain('✓ Step3 完成：权限是内嵌进核心管线的一条短路管线，每阶段都是一层筛子，越早拦截越省成本', 'success');
        codeHL([1, 3]);
        State.setRunning(mod, false);
    }, 9200);
};
})(window.Simulators);

/* ═══════════════════════ 004 Step4 搭上下文管理 ═══════════════════════ */
(function (S) {
S.buildStep4Context = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🪟 Step4 搭上下文管理（Harness 的工作记忆）=====', 'info');
    explain('ContextManager + 多级 CompressionStrategy：snip(>70%) → summary(>90%)，shouldTrigger 判定 + compress 执行', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:12px;color:var(--blue);font-weight:bold;margin-bottom:8px">ContextManager · 按 token 占用逐级尝试压缩策略</div>
                <div style="position:relative;height:30px;background:rgba(255,255,255,0.05);border-radius:6px;overflow:hidden;margin-bottom:4px">
                    <div id="bc-bar" style="height:100%;width:20%;background:linear-gradient(90deg,var(--green),var(--blue));border-radius:6px;transition:width 0.9s"></div>
                    <div style="position:absolute;top:0;left:70%;width:2px;height:100%;background:var(--yellow)"></div>
                    <div style="position:absolute;top:0;left:90%;width:2px;height:100%;background:var(--red)"></div>
                    <div id="bc-pct" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:10px;color:var(--text);font-family:var(--mono)">20% tokens</div>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:8px;color:var(--text-muted);margin-bottom:10px"><span>0</span><span style="color:var(--yellow)">70% snip 触发</span><span style="color:var(--red)">90% summary 触发</span><span>limit</span></div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
                    <div id="bc-snip" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--yellow);font-weight:bold;margin-bottom:4px">策略1 · snip 历史裁剪</div>
                        <div style="font-size:9px;color:var(--text-muted);line-height:1.6">shouldTrigger: count &gt; limit*0.7<br>compress: 留系统消息 + 最近 20 条<br>节省 20-40% · 信息损失高</div>
                    </div>
                    <div id="bc-sum" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--red);font-weight:bold;margin-bottom:4px">策略2 · summary 摘要</div>
                        <div style="font-size:9px;color:var(--text-muted);line-height:1.6">shouldTrigger: count &gt; limit*0.9<br>compress: LLM 生成对话摘要<br>节省 70-90% · 信息损失低(有损)</div>
                    </div>
                </div>
                <div id="bc-log" style="margin-top:10px;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-family:var(--mono);font-size:10px;color:var(--text-dim);min-height:36px;line-height:1.7"></div>
            </div>`;
    }

    function setBar(pct, label, color) {
        if ($('bc-bar')) { $('bc-bar').style.width = pct + '%'; if (color) $('bc-bar').style.background = color; }
        if ($('bc-pct')) $('bc-pct').textContent = label;
    }

    State.setTimeout(function () {
        explain('① 定义 CompressionStrategy 接口：每个策略有 shouldTrigger（何时触发）+ compress（如何压缩），可插拔', 'info');
        codeHL([2, 6]);
        if ($('bc-log')) $('bc-log').innerHTML = 'ContextManager.strategies = [ snip, summary ]，按顺序逐级尝试';
    }, 600);

    State.setTimeout(function () {
        explain('② 对话进行中 token 持续增长…… 当前 55%，两条阈值线都未越过，无需压缩（wasCompressed:false）', 'info');
        codeHL([26, 35]);
        setBar(55, '55% tokens', null);
        if ($('bc-log')) $('bc-log').innerHTML = '<span style="color:var(--green)">55% &lt; 70% → 无策略触发，原样返回</span>';
    }, 2000);

    State.setTimeout(function () {
        explain('③ token 涨到 78% → 越过 70% 红线，snip 策略 shouldTrigger 命中：保留系统消息 + 最近 20 条', 'warn');
        codeHL([7, 14]);
        setBar(78, '78% → snip!', 'linear-gradient(90deg,var(--green),var(--yellow))');
        if ($('bc-snip')) { $('bc-snip').style.opacity = '1'; $('bc-snip').style.borderColor = 'var(--yellow)'; $('bc-snip').style.background = 'rgba(234,179,8,0.08)'; }
        if ($('bc-log')) $('bc-log').innerHTML = '<span style="color:var(--yellow)">78% &gt; 70% → snip.compress() 裁剪历史</span>';
    }, 3400);

    State.setTimeout(function () {
        explain('④ snip 压缩后 token 条回落到 45% —— 廉价释放空间，但丢弃了较早的完整工具结果', 'info');
        codeHL([10, 13]);
        setBar(45, '45% (snip 后)', 'linear-gradient(90deg,var(--green),var(--blue))');
        if ($('bc-log')) $('bc-log').innerHTML = '<span style="color:var(--green)">snip 后 78% → 45%，节省约 33% · continue 继续对话</span>';
    }, 4800);

    State.setTimeout(function () {
        explain('⑤ 长对话继续累积，token 冲到 93% → 越过 90% 红线，snip 已不够，升级触发 summary 摘要压缩', 'warn');
        codeHL([16, 24]);
        setBar(93, '93% → summary!', 'linear-gradient(90deg,var(--yellow),var(--red))');
        if ($('bc-sum')) { $('bc-sum').style.opacity = '1'; $('bc-sum').style.borderColor = 'var(--red)'; $('bc-sum').style.background = 'rgba(239,68,68,0.08)'; }
        if ($('bc-log')) $('bc-log').innerHTML = '<span style="color:var(--red)">93% &gt; 90% → summary.compress() 用 LLM 生成摘要</span>';
    }, 6200);

    State.setTimeout(function () {
        explain('⑥ summary 压缩后 token 大幅回落到 25%：只留系统消息 + 一条摘要，节省 70-90%，保语义、损原始措辞', 'info');
        codeHL([21, 23]);
        setBar(25, '25% (summary 后)', 'linear-gradient(90deg,var(--green),var(--blue))');
        if ($('bc-log')) $('bc-log').innerHTML = '<span style="color:var(--green)">summary 后 93% → 25%，[摘要] 替代长历史 · 信息损失是相对的</span>';
    }, 7600);

    State.setTimeout(function () {
        explain('✓ Step4 完成：可插拔的多级压缩按 token 占用逐级尝试——廉价 snip 先上，逼近上限才动有损 summary', 'success');
        codeHL([1, 4]);
        State.setRunning(mod, false);
    }, 9000);
};
})(window.Simulators);

/* ═══════════════════════ 005 Step5 搭记忆系统 ═══════════════════════ */
(function (S) {
S.buildStep5Memory = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 💾 Step5 搭记忆系统（Harness 的长期记忆）=====', 'info');
    explain('MemoryStore：extractAndStore 提取关键事实，getRelevantMemories 按相关性排序选择性注入', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 0.9fr 1fr;gap:8px;align-items:start">
                    <div style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px">
                        <div style="font-size:10px;color:var(--blue);font-weight:bold;margin-bottom:6px">① 最近对话（取最后4条）</div>
                        <div id="bm-conv" style="display:flex;flex-direction:column;gap:4px;font-size:8px"></div>
                    </div>
                    <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding-top:18px">
                        <div id="bm-extract" style="text-align:center;padding:6px 8px;border:1px dashed var(--text-muted);border-radius:8px;font-size:9px;color:var(--text-muted);transition:all 0.5s">extractKeyFacts<br>提取高价值事实</div>
                        <div style="font-size:14px;color:var(--text-muted)">⬇</div>
                        <div id="bm-inject" style="text-align:center;padding:6px 8px;border:1px dashed var(--text-muted);border-radius:8px;font-size:9px;color:var(--text-muted);transition:all 0.5s">getRelevant<br>按相关性注入</div>
                    </div>
                    <div style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px">
                        <div style="font-size:10px;color:var(--purple);font-weight:bold;margin-bottom:6px">② MemoryStore（relevance 排序）</div>
                        <div id="bm-store" style="display:flex;flex-direction:column;gap:4px;font-size:8px"></div>
                    </div>
                </div>
                <div id="bm-inj" style="margin-top:10px;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:10px;color:var(--text-dim);min-height:30px"></div>
            </div>`;
        var conv = $('bm-conv');
        if (conv) {
            [['user', '我喜欢用 Jest 而不是 Vitest', 'var(--blue)'],
             ['assistant', '好的，已记下测试框架偏好', 'var(--purple)'],
             ['user', '顺便看下今天天气怎样', 'var(--text-muted)'],
             ['assistant', '这个项目用 camelCase 命名', 'var(--purple)']].forEach(function (m, i) {
                var d = document.createElement('div');
                d.id = 'bm-c' + i;
                d.style.cssText = 'padding:4px 6px;border-radius:5px;background:rgba(255,255,255,0.04);color:' + m[2] + ';transition:all 0.4s';
                d.textContent = m[0] + ': ' + m[1];
                conv.appendChild(d);
            });
        }
    }

    var memories = [
        ['测试框架=Jest', 0.9, 'bm-m0', 'var(--green)'],
        ['命名规范=camelCase', 0.8, 'bm-m1', 'var(--green)'],
        ['临时:今天天气', 0.15, 'bm-m2', 'var(--red)']
    ];

    State.setTimeout(function () {
        explain('① extractAndStore：只看最近 4 条交换（slice(-4)），从里面提取「无法重新推导」的高价值事实', 'info');
        codeHL([8, 11]);
        if ($('bm-extract')) { $('bm-extract').style.borderColor = 'var(--blue)'; $('bm-extract').style.color = 'var(--blue)'; $('bm-extract').style.background = 'rgba(0,229,255,0.06)'; }
        ['bm-c0', 'bm-c3'].forEach(function (id) { var el = $(id); if (el) { el.style.background = 'rgba(0,229,255,0.12)'; el.style.outline = '1px solid var(--blue)'; } });
    }, 600);

    State.setTimeout(function () {
        explain('② 高价值事实（偏好/项目约定/重要决策）存入 store，带 source/timestamp/relevance', 'info');
        codeHL([12, 18]);
        var store = $('bm-store');
        memories.slice(0, 2).forEach(function (m, i) {
            State.setTimeout(function () {
                if (store && !$(m[2])) {
                    var d = document.createElement('div');
                    d.id = m[2];
                    d.style.cssText = 'display:flex;justify-content:space-between;padding:4px 6px;border-radius:5px;border:1px solid var(--green);background:rgba(34,197,94,0.08);color:var(--text)';
                    d.innerHTML = '<span>' + m[0] + '</span><span style="font-family:var(--mono);color:var(--green)">' + m[1] + '</span>';
                    store.appendChild(d);
                }
                if ($('bm-extract')) flyBall($('bm-extract'), { dir: 'l2r', label: '存', color: 'var(--green)', dur: '0.7s' });
            }, i * 500);
        });
    }, 2000);

    State.setTimeout(function () {
        explain('③ 排除低价值记忆：临时调试/中间步骤/可重得的信息（如「今天天气」relevance=0.15）不进长期记忆', 'warn');
        codeHL([12, 14]);
        var store = $('bm-store');
        var m = memories[2];
        if (store && !$(m[2])) {
            var d = document.createElement('div');
            d.id = m[2];
            d.style.cssText = 'display:flex;justify-content:space-between;padding:4px 6px;border-radius:5px;border:1px dashed var(--red);background:rgba(239,68,68,0.06);color:var(--text-muted);opacity:0.6;text-decoration:line-through';
            d.innerHTML = '<span>' + m[0] + '</span><span style="font-family:var(--mono);color:var(--red)">' + m[1] + '</span>';
            store.appendChild(d);
        }
        if ($('bm-c2')) { $('bm-c2').style.opacity = '0.4'; $('bm-c2').style.textDecoration = 'line-through'; }
    }, 3600);

    State.setTimeout(function () {
        explain('④ getRelevantMemories：filter(relevance>0.3) 过滤低相关 → sort 按相关性降序 → slice(0,5) 取最相关 N 条', 'info');
        codeHL([24, 29]);
        if ($('bm-inject')) { $('bm-inject').style.borderColor = 'var(--purple)'; $('bm-inject').style.color = 'var(--purple)'; $('bm-inject').style.background = 'rgba(168,85,247,0.06)'; }
        if ($('bm-m2')) { $('bm-m2').style.display = 'none'; }
        if ($('bm-m0')) $('bm-m0').style.boxShadow = '0 0 10px var(--green)';
        if ($('bm-m1')) $('bm-m1').style.boxShadow = '0 0 10px var(--green)';
    }, 5000);

    State.setTimeout(function () {
        explain('⑤ 选择性注入：只把最相关的记忆片段拼进下一轮上下文，避免全量注入浪费 token、稀释关键信息', 'info');
        codeHL([24, 28]);
        if ($('bm-inj')) $('bm-inj').innerHTML = '<span style="color:var(--green)">注入上下文：</span> [记忆] 测试框架=Jest(0.9)、命名规范=camelCase(0.8) —— 天气已被排除';
        if ($('bm-inject')) flyBall($('bm-inject'), { dir: 'r2l', label: '注', color: 'var(--purple)', dur: '0.8s' });
    }, 6400);

    State.setTimeout(function () {
        explain('✓ Step5 完成：记忆系统回答三问——提取什么(高价值事实)、存多久(衰减)、何时注入(按相关性选择性注入)', 'success');
        codeHL([30, 31]);
        State.setRunning(mod, false);
    }, 7800);
};
})(window.Simulators);

/* ═══════════════════════ 006 Step6 搭钩子系统 ═══════════════════════ */
(function (S) {
S.buildStep6Hooks = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🪝 Step6 搭钩子系统（Harness 的扩展点）=====', 'info');
    explain('HookRunner：按 event+matcher 过滤 → spawn 独立进程(10s超时) → 阻塞型结果短路', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:8px">runHooks('pre_tool_use', input, 'write_file')</div>
                <div style="display:grid;grid-template-columns:1fr 1.15fr;gap:10px">
                    <div style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px">
                        <div style="font-size:10px;color:var(--yellow);font-weight:bold;margin-bottom:6px">① 注册的钩子（按 event+matcher 过滤）</div>
                        <div id="bh-list" style="display:flex;flex-direction:column;gap:5px;font-size:9px"></div>
                    </div>
                    <div style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:8px">
                        <div style="font-size:10px;color:var(--pink);font-weight:bold;margin-bottom:6px">② 独立进程执行（spawn · 10s 超时）</div>
                        <div id="bh-proc" style="display:flex;flex-direction:column;gap:6px;font-size:9px;color:var(--text-dim)"></div>
                    </div>
                </div>
                <div id="bh-log" style="margin-top:10px;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-family:var(--mono);font-size:10px;color:var(--text-dim);min-height:34px;line-height:1.7"></div>
            </div>`;
        var list = $('bh-list');
        if (list) {
            [['h0', 'session_start', '*', 'echo start', false],
             ['h1', 'pre_tool_use', 'write_file', 'lint-check.sh', true],
             ['h2', 'pre_tool_use', 'write_file', 'audit-log.sh', false],
             ['h3', 'post_tool_use', 'read_file', 'notify.sh', false]].forEach(function (h) {
                var d = document.createElement('div');
                d.id = 'bh-' + h[0];
                d.style.cssText = 'padding:5px 6px;border:1px solid var(--border);border-radius:5px;background:rgba(255,255,255,0.03);color:var(--text-muted);transition:all 0.4s';
                d.innerHTML = '<span style="font-family:var(--mono)">' + h[1] + '</span> · matcher=' + h[2] + (h[4] ? ' <span style="color:var(--red)">[blocking]</span>' : '');
                list.appendChild(d);
            });
        }
    }

    State.setTimeout(function () {
        explain('① 先按 event 过滤：当前事件 pre_tool_use —— session_start / post_tool_use 钩子直接出局', 'info');
        codeHL([12, 18]);
        ['bh-h0', 'bh-h3'].forEach(function (id) { var el = $(id); if (el) { el.style.opacity = '0.25'; el.style.textDecoration = 'line-through'; } });
        if ($('bh-log')) $('bh-log').innerHTML = '过滤 event=pre_tool_use → 排除 session_start / post_tool_use';
    }, 600);

    State.setTimeout(function () {
        explain('② 再按 matcher 过滤：matcher 需匹配工具名 write_file —— h1(lint) 与 h2(audit) 命中', 'info');
        codeHL([14, 16]);
        ['bh-h1', 'bh-h2'].forEach(function (id) { var el = $(id); if (el) { el.style.borderColor = 'var(--yellow)'; el.style.background = 'rgba(234,179,8,0.08)'; el.style.color = 'var(--text)'; } });
        if ($('bh-log')) $('bh-log').innerHTML = '<span style="color:var(--yellow)">matcher 命中 write_file → [lint-check, audit-log] 待执行</span>';
    }, 2000);

    State.setTimeout(function () {
        explain('③ spawn 独立进程执行 h1(lint-check)：与主进程隔离，HOOK_INPUT 经环境变量传入，10s 超时保护', 'info');
        codeHL([28, 38]);
        var proc = $('bh-proc');
        if (proc) {
            var d = document.createElement('div');
            d.id = 'bh-p1';
            d.style.cssText = 'padding:6px;border:1px solid var(--pink);border-radius:5px;background:rgba(236,72,153,0.06);color:var(--text)';
            d.innerHTML = '🔧 spawn lint-check.sh … <span id="bh-p1r" style="color:var(--text-muted)">running</span>';
            proc.appendChild(d);
        }
        if ($('bh-p1')) flyBall($('bh-p1'), { dir: 'l2r', label: 'spawn', color: 'var(--pink)', dur: '0.8s' });
    }, 3400);

    State.setTimeout(function () {
        explain('④ h1 退出码=2 → outcome:"blocking"（约定：exit 2 表示拦截）→ break，h2(audit) 被短路不再执行', 'warn');
        codeHL([20, 23]);
        if ($('bh-p1r')) { $('bh-p1r').textContent = 'exit 2 → blocking ✋'; $('bh-p1r').style.color = 'var(--red)'; }
        if ($('bh-h1')) { $('bh-h1').style.borderColor = 'var(--red)'; $('bh-h1').style.background = 'rgba(239,68,68,0.12)'; }
        if ($('bh-h2')) { $('bh-h2').style.opacity = '0.3'; $('bh-h2').style.textDecoration = 'line-through'; }
        if ($('bh-log')) $('bh-log').innerHTML = '<span style="color:var(--red)">h1 阻塞 → break 短路，audit-log 不执行；本次工具调用被拦截</span>';
    }, 5000);

    State.setTimeout(function () {
        explain('⑤ 钩子是「建议者」非「命令者」：超时(>10s)视为 error 而非阻塞，慢钩子不会卡死整个对话循环', 'info');
        codeHL([34, 40]);
        if ($('bh-proc')) {
            var d = document.createElement('div');
            d.style.cssText = 'padding:6px;border:1px dashed var(--text-muted);border-radius:5px;color:var(--text-muted)';
            d.innerHTML = '⏱️ timeout: 10000ms → 超时记 error，不阻塞主循环';
            $('bh-proc').appendChild(d);
        }
    }, 6400);

    State.setTimeout(function () {
        explain('✓ Step6 完成：HookRunner 在二十多个生命周期节点安全接入扩展——事件过滤、进程隔离、超时保护、阻塞短路', 'success');
        codeHL([8, 11]);
        State.setRunning(mod, false);
    }, 7800);
};
})(window.Simulators);

/* ═══════════════════════ 007 组装最小可运行 Harness（做最精）═══════════════════════ */
(function (S) {
S.buildAssemble = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🏗️ 组装最小可运行 Harness（六块拼成整体）=====', 'info');
    explain('按数据流接线：用户输入→循环→PreHook→权限→工具→PostHook→结果回灌，上下文/记忆挂在循环上，端到端跑通一次任务', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:10px;width:100%">
                <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px">
                    <div id="ba-loop" style="grid-column:1/2;padding:8px;border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.45;transition:all 0.45s"><div style="font-size:16px">🫀</div><div style="font-size:9px;color:var(--text-muted);margin-top:2px">Step1 对话循环</div></div>
                    <div id="ba-tools" style="padding:8px;border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.45;transition:all 0.45s"><div style="font-size:16px">🛠️</div><div style="font-size:9px;color:var(--text-muted);margin-top:2px">Step2 工具系统</div></div>
                    <div id="ba-perm" style="padding:8px;border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.45;transition:all 0.45s"><div style="font-size:16px">🛡️</div><div style="font-size:9px;color:var(--text-muted);margin-top:2px">Step3 权限管线</div></div>
                    <div id="ba-ctx" style="padding:8px;border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.45;transition:all 0.45s"><div style="font-size:16px">🪟</div><div style="font-size:9px;color:var(--text-muted);margin-top:2px">Step4 上下文</div></div>
                    <div id="ba-mem" style="padding:8px;border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.45;transition:all 0.45s"><div style="font-size:16px">💾</div><div style="font-size:9px;color:var(--text-muted);margin-top:2px">Step5 记忆</div></div>
                    <div id="ba-hook" style="padding:8px;border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.45;transition:all 0.45s"><div style="font-size:16px">🪝</div><div style="font-size:9px;color:var(--text-muted);margin-top:2px">Step6 钩子</div></div>
                </div>
                <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px">
                    <div style="text-align:center;min-width:46px"><div style="font-size:18px">👤</div><div style="font-size:8px;color:var(--text-muted)">用户输入</div></div>
                    <div id="ba-flow" style="flex:1;position:relative;height:26px;background:rgba(0,0,0,0.3);border-radius:5px"></div>
                    <div style="text-align:center;min-width:46px"><div style="font-size:18px">✅</div><div style="font-size:8px;color:var(--text-muted)">任务完成</div></div>
                </div>
                <div id="ba-log" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-family:var(--mono);font-size:9px;color:var(--text-dim);min-height:118px;line-height:1.7"></div>
            </div>`;
    }

    function lit(id, color) { var el = $(id); if (el) { el.style.opacity = '1'; el.style.borderColor = color; el.style.background = 'rgba(255,255,255,0.05)'; el.style.color = 'var(--text)'; } }
    function addLog(html) { if ($('ba-log')) $('ba-log').innerHTML += html + '<br>'; }

    State.setTimeout(function () {
        explain('① 初始化六块组件实例：tools / PermissionContext / ContextManager / MemoryStore / HookRunner', 'info');
        codeHL([3, 8]);
        lit('ba-tools', 'var(--blue)'); lit('ba-perm', 'var(--blue)'); lit('ba-ctx', 'var(--blue)'); lit('ba-mem', 'var(--blue)'); lit('ba-hook', 'var(--blue)');
        if ($('ba-log')) $('ba-log').innerHTML = '<span style="color:var(--blue)">▶ 任务：读取 config.json 并回答里面的端口号</span><br>';
        addLog('init: tools=[read_file] perm ctx memory hooks 就绪');
    }, 600);

    State.setTimeout(function () {
        explain('② SessionStart 钩子 + 注入相关记忆，组装初始 messages = [系统提示, 相关记忆, 用户输入]', 'info');
        codeHL([10, 13]);
        lit('ba-hook', 'var(--green)'); lit('ba-mem', 'var(--green)');
        if ($('ba-flow')) flyBall($('ba-flow'), { dir: 'l2r', label: 'in', color: 'var(--blue)', dur: '0.8s' });
        addLog('<span style="color:var(--green)">hooks.session_start ✓ · 注入记忆: 项目根=./</span>');
    }, 2000);

    State.setTimeout(function () {
        explain('③ 进入对话循环：流式调模型 → 模型请求 tool_use: read_file({path:"config.json"})', 'info');
        codeHL([15, 16]);
        lit('ba-loop', 'var(--blue)');
        if ($('ba-loop')) $('ba-loop').style.boxShadow = '0 0 12px var(--blue)';
        addLog('loop turn#1: 模型 → tool_use read_file({path:"config.json"})');
    }, 3400);

    State.setTimeout(function () {
        explain('④ PreToolUse 钩子放行 → 权限管线四阶段校验 → read_file 只读 + 规则 allow，通过', 'info');
        codeHL([19, 23]);
        lit('ba-hook', 'var(--yellow)'); lit('ba-perm', 'var(--green)');
        if ($('ba-perm')) $('ba-perm').style.boxShadow = '0 0 12px var(--green)';
        addLog('hooks.pre_tool_use ✓ → checkToolPermission ✓ (read_file 只读 allow)');
    }, 4800);

    State.setTimeout(function () {
        explain('⑤ 执行工具 read_file → 返回文件内容；PostToolUse 钩子处理结果', 'info');
        codeHL([24, 27]);
        lit('ba-tools', 'var(--pink)');
        if ($('ba-tools')) $('ba-tools').style.boxShadow = '0 0 12px var(--pink)';
        if ($('ba-flow')) flyBall($('ba-flow'), { dir: 'l2r', label: 'exec', color: 'var(--pink)', dur: '0.7s' });
        addLog('<span style="color:var(--pink)">execute → { "port": 8080 } · hooks.post_tool_use ✓</span>');
    }, 6200);

    State.setTimeout(function () {
        explain('⑥ 结果回灌循环 + 上下文管理检查 token 占用（未超限不压缩），进入 turn#2', 'info');
        codeHL([28, 31]);
        lit('ba-ctx', 'var(--yellow)');
        addLog('回灌 tool_result → ctx.manageContext: 32% < 70% 不压缩 → turn#2');
    }, 7600);

    State.setTimeout(function () {
        explain('⑦ turn#2 模型给出纯文本回复（无 tool_use）→ 循环 return completed，任务结束', 'info');
        codeHL([15, 18]);
        if ($('ba-loop')) $('ba-loop').style.boxShadow = '0 0 12px var(--green)';
        addLog('loop turn#2: 模型 → "config.json 里端口号是 8080" (无 tool_use → completed)');
    }, 9000);

    State.setTimeout(function () {
        explain('⑧ 收尾：extractAndStore 提取本次记忆 + SessionEnd 钩子，一次任务端到端跑通', 'info');
        codeHL([32, 36]);
        lit('ba-mem', 'var(--purple)');
        if ($('ba-flow')) flyBall($('ba-flow'), { dir: 'l2r', label: 'done', color: 'var(--green)', dur: '0.9s' });
        addLog('<span style="color:var(--green)">memory.extractAndStore ✓ · hooks.session_end ✓ · ✅ 任务完成</span>');
    }, 10400);

    State.setTimeout(function () {
        explain('✓ 组装完成：六块按数据流接线协同工作——循环驱动、权限护栏、工具执行、上下文/记忆挂载、钩子在工具前后插入', 'success');
        codeHL([1, 2]);
        ['ba-loop', 'ba-tools', 'ba-perm', 'ba-ctx', 'ba-mem', 'ba-hook'].forEach(function (id) { var el = $(id); if (el) { el.style.borderColor = 'var(--green)'; el.style.background = 'rgba(34,197,94,0.08)'; } });
        State.setRunning(mod, false);
    }, 11800);
};
})(window.Simulators);

/* ═══════════════════════ 008 选型决策与运行时选择 ═══════════════════════ */
(function (S) {
S.buildSelection = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🧭 选型决策与运行时选择 =====', 'info');
    explain('三维决策树：是否多轮自主循环 → 是否副作用 → 是否需成本/安全；再看 Bun/Node/Python 权衡矩阵', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:10px;width:100%">
                <div style="display:grid;grid-template-columns:1.1fr 1fr;gap:10px;align-items:start">
                    <div>
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:6px">三维决策树</div>
                        <div style="display:flex;flex-direction:column;gap:6px">
                            <div id="bs-q0" style="padding:7px;border:1px solid var(--border);border-radius:8px;font-size:10px;color:var(--text-muted);transition:all 0.4s">Q1 需要多轮自主循环吗？<span style="font-size:8px">(观察→思考→行动→再观察)</span></div>
                            <div id="bs-q1" style="padding:7px;border:1px solid var(--border);border-radius:8px;font-size:10px;color:var(--text-muted);transition:all 0.4s">Q2 涉及副作用操作吗？<span style="font-size:8px">(文件/命令/网络)</span></div>
                            <div id="bs-q2" style="padding:7px;border:1px solid var(--border);border-radius:8px;font-size:10px;color:var(--text-muted);transition:all 0.4s">Q3 需要成本控制和安全吗？</div>
                        </div>
                        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin-top:8px">
                            <div id="bs-r0" style="padding:6px;border:1px solid var(--border);border-radius:6px;text-align:center;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">Simple API<br><span style="font-size:8px">翻译/摘要/分类</span></div>
                            <div id="bs-r1" style="padding:6px;border:1px solid var(--border);border-radius:6px;text-align:center;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">Function Calling<br><span style="font-size:8px">单轮工具调用</span></div>
                            <div id="bs-r2" style="padding:6px;border:1px solid var(--border);border-radius:6px;text-align:center;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">Agent Harness<br><span style="font-size:8px">完整架构</span></div>
                        </div>
                    </div>
                    <div>
                        <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:6px">运行时权衡矩阵</div>
                        <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr 1fr;gap:2px;font-size:8px">
                            <div style="padding:3px;color:var(--text-muted)">维度</div>
                            <div id="bs-cBun" style="padding:3px;text-align:center;color:var(--text-muted);transition:all 0.4s">Bun</div>
                            <div id="bs-cNode" style="padding:3px;text-align:center;color:var(--text-muted);transition:all 0.4s">Node</div>
                            <div id="bs-cPy" style="padding:3px;text-align:center;color:var(--text-muted);transition:all 0.4s">Python</div>
                            <div style="padding:3px;color:var(--text-dim);border-top:1px solid var(--border)">启动速度</div><div style="padding:3px;text-align:center;color:var(--green);border-top:1px solid var(--border)">极快</div><div style="padding:3px;text-align:center;color:var(--text-dim);border-top:1px solid var(--border)">中等</div><div style="padding:3px;text-align:center;color:var(--text-dim);border-top:1px solid var(--border)">慢</div>
                            <div style="padding:3px;color:var(--text-dim)">TS 原生</div><div style="padding:3px;text-align:center;color:var(--green)">是</div><div style="padding:3px;text-align:center;color:var(--text-dim)">需编译</div><div style="padding:3px;text-align:center;color:var(--text-dim)">否</div>
                            <div style="padding:3px;color:var(--text-dim)">包生态</div><div style="padding:3px;text-align:center;color:var(--text-dim)">中等</div><div style="padding:3px;text-align:center;color:var(--green)">极高</div><div style="padding:3px;text-align:center;color:var(--green)">极高</div>
                            <div style="padding:3px;color:var(--text-dim)">特性开关</div><div style="padding:3px;text-align:center;color:var(--green)">内置</div><div style="padding:3px;text-align:center;color:var(--text-dim)">需工具</div><div style="padding:3px;text-align:center;color:var(--text-dim)">需工具</div>
                            <div style="padding:3px;color:var(--text-dim)">类型安全</div><div style="padding:3px;text-align:center;color:var(--green)">强</div><div style="padding:3px;text-align:center;color:var(--green)">强</div><div style="padding:3px;text-align:center;color:var(--red)">弱</div>
                        </div>
                    </div>
                </div>
                <div id="bs-log" style="margin-top:10px;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:10px;color:var(--text-dim);min-height:30px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① Q1 是否多轮自主循环？若只是「输入→输出」一次转换（翻译/摘要/分类）→ 直接用 Simple API', 'info');
        codeHL([3, 5]);
        if ($('bs-q0')) { $('bs-q0').style.borderColor = 'var(--blue)'; $('bs-q0').style.color = 'var(--text)'; $('bs-q0').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('bs-r0')) { $('bs-r0').style.opacity = '1'; $('bs-r0').style.borderColor = 'var(--text-muted)'; }
        if ($('bs-log')) $('bs-log').innerHTML = 'Q1=否 → <span style="color:var(--text)">Simple API（无需循环）</span>';
    }, 600);

    State.setTimeout(function () {
        explain('② Q1=是，进 Q2 是否涉及副作用（文件/命令/网络）？若否，仍可用 Simple API', 'info');
        codeHL([6, 7]);
        if ($('bs-q1')) { $('bs-q1').style.borderColor = 'var(--blue)'; $('bs-q1').style.color = 'var(--text)'; $('bs-q1').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('bs-q0')) flyBall($('bs-q0'), { dir: 'l2r', label: '是', color: 'var(--green)', dur: '0.7s' });
    }, 2000);

    State.setTimeout(function () {
        explain('③ Q2=是，进 Q3 是否需要成本控制和安全？若否 → Function Calling（单轮工具调用即可）', 'info');
        codeHL([8, 9]);
        if ($('bs-q2')) { $('bs-q2').style.borderColor = 'var(--blue)'; $('bs-q2').style.color = 'var(--text)'; $('bs-q2').style.background = 'rgba(0,229,255,0.06)'; }
        if ($('bs-r1')) { $('bs-r1').style.opacity = '1'; $('bs-r1').style.borderColor = 'var(--yellow)'; $('bs-r1').style.color = 'var(--text)'; }
        if ($('bs-log')) $('bs-log').innerHTML = 'Q3=否 → <span style="color:var(--yellow)">Function Calling（单轮工具调用）</span>';
    }, 3400);

    State.setTimeout(function () {
        explain('④ 三维全是 → Agent Harness：需要「观察→思考→行动→再观察」循环 + 副作用 + 成本/安全控制', 'info');
        codeHL([10, 12]);
        if ($('bs-r2')) { $('bs-r2').style.opacity = '1'; $('bs-r2').style.borderColor = 'var(--green)'; $('bs-r2').style.background = 'rgba(34,197,94,0.08)'; $('bs-r2').style.color = 'var(--text)'; $('bs-r2').style.boxShadow = '0 0 12px var(--green)'; }
        if ($('bs-log')) $('bs-log').innerHTML = '<span style="color:var(--green)">Q1∧Q2∧Q3 = 是 → Agent Harness（代码开发/运维自动化）</span>';
    }, 4800);

    State.setTimeout(function () {
        explain('⑤ 经验法则：只做转换用简单 API；需要循环才上 Harness —— 别用大炮打蚊子，也别用玩具循环扛生产', 'info');
        codeHL([13, 14]);
        if ($('bs-r2')) flyBall($('bs-r2'), { dir: 'l2r', label: 'harness', color: 'var(--green)', dur: '0.8s' });
    }, 6200);

    State.setTimeout(function () {
        explain('⑥ 运行时选型：CLI 工具优先 Bun（冷启动约 Node 的 1/3、原生跑 .ts、内置特性开关）', 'info');
        codeHL([18, 22]);
        if ($('bs-cBun')) { $('bs-cBun').style.color = 'var(--green)'; $('bs-cBun').style.fontWeight = 'bold'; }
    }, 7600);

    State.setTimeout(function () {
        explain('⑦ 已有 Node 基建的服务端用 Node.js（包生态最成熟）；数据科学/ML 用 Python（但类型安全弱）', 'info');
        codeHL([24, 27]);
        if ($('bs-cNode')) { $('bs-cNode').style.color = 'var(--blue)'; $('bs-cNode').style.fontWeight = 'bold'; }
        if ($('bs-cPy')) { $('bs-cPy').style.color = 'var(--purple)'; $('bs-cPy').style.fontWeight = 'bold'; }
    }, 9000);

    State.setTimeout(function () {
        explain('✓ 选型完成：三维决策树定架构、权衡矩阵定运行时——用正确的工具解决正确的问题', 'success');
        codeHL([1, 2]);
        State.setRunning(mod, false);
    }, 10400);
};
})(window.Simulators);

/* ═══════════════════════ 009 可观测性四层 ═══════════════════════ */
(function (S) {
S.buildObservability = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔭 可观测性四层（生产级 Harness 的监控体系）=====', 'info');
    explain('结构化日志 → 聚合指标(P50/P95/P99) → 分布式追踪(query_chain_id) → 异常检测，投入由低到高逐级加码', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:10px;width:100%">
                <div id="bo-layers" style="display:flex;flex-direction:column;gap:7px">
                    <div id="bo-l0" style="padding:8px;border:1px solid var(--border);border-radius:8px;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--green);font-weight:bold">第一层 · 结构化日志 <span style="color:var(--text-muted);font-weight:normal">投入低 / 收益高</span></div>
                        <div id="bo-l0d" style="font-size:9px;color:var(--text-muted);margin-top:3px">每个工具调用/每轮循环输出 JSON Lines</div>
                    </div>
                    <div id="bo-l1" style="padding:8px;border:1px solid var(--border);border-radius:8px;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--blue);font-weight:bold">第二层 · 聚合指标 <span style="color:var(--text-muted);font-weight:normal">投入中 / 收益中</span></div>
                        <div id="bo-l1d" style="font-size:9px;color:var(--text-muted);margin-top:3px">延迟 P50/P95/P99、token 消耗率、错误率、行为指标</div>
                    </div>
                    <div id="bo-l2" style="padding:8px;border:1px solid var(--border);border-radius:8px;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--purple);font-weight:bold">第三层 · 分布式追踪 <span style="color:var(--text-muted);font-weight:normal">投入高 / 收益高</span></div>
                        <div id="bo-l2d" style="font-size:9px;color:var(--text-muted);margin-top:3px">用 query_chain_id 串联一次请求触发的全部子 Agent</div>
                    </div>
                    <div id="bo-l3" style="padding:8px;border:1px solid var(--border);border-radius:8px;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--red);font-weight:bold">第四层 · 异常检测 <span style="color:var(--text-muted);font-weight:normal">投入高 / 收益渐进</span></div>
                        <div id="bo-l3d" style="font-size:9px;color:var(--text-muted);margin-top:3px">建立正常基线，自动识别异常模式并告警</div>
                    </div>
                </div>
                <div id="bo-stage" style="margin-top:10px;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-family:var(--mono);font-size:9px;color:var(--text-dim);min-height:64px;line-height:1.6"></div>
            </div>`;
    }

    function lit(id, color) { var el = $(id); if (el) { el.style.opacity = '1'; el.style.borderColor = color; el.style.background = 'rgba(255,255,255,0.04)'; el.style.boxShadow = '0 0 10px ' + color; } }

    State.setTimeout(function () {
        explain('① 第一层 结构化日志：在关键路径埋点，每个工具调用输出 {tool, duration_ms, output_size, cache_hit, query_chain_id, turn_number}', 'info');
        codeHL([3, 12]);
        lit('bo-l0', 'var(--green)');
        if ($('bo-stage')) $('bo-stage').innerHTML = '{ "event":"tool_execution", "tool":"read_file", "duration_ms":45,<br>&nbsp;&nbsp;"output_size":15234, "cache_hit":true, "query_chain_id":"abc123", "turn_number":5 }';
        if ($('bo-l0')) flyBall($('bo-l0'), { dir: 'l2r', label: 'log', color: 'var(--green)', dur: '0.7s' });
    }, 600);

    State.setTimeout(function () {
        explain('② 第二层 聚合指标：从日志提取——延迟分布 P50/P95/P99、token 消耗趋势、按类型分的错误率、平均每轮工具调用数', 'info');
        codeHL([14, 18]);
        lit('bo-l1', 'var(--blue)');
        if ($('bo-stage')) $('bo-stage').innerHTML = '聚合：模型调用 P50=320ms P95=890ms P99=1.4s<br>错误率: 模型 0.3% / 工具 1.1% / 权限拒绝 0.5% · 平均 2.4 工具/轮';
    }, 2400);

    State.setTimeout(function () {
        explain('③ 第三层 分布式追踪：多 Agent 场景下，用唯一 query_chain_id 把一次请求触发的全部子 Agent 串成一条链', 'info');
        codeHL([19, 22]);
        lit('bo-l2', 'var(--purple)');
        if ($('bo-stage')) $('bo-stage').innerHTML = 'trace abc123: 主Agent → 子Agent#1(grep) → 子Agent#2(分析)<br>OpenTelemetry: trace_id / span_id，链路可视化';
        if ($('bo-l2')) flyBall($('bo-l2'), { dir: 'l2r', label: 'trace', color: 'var(--purple)', dur: '0.9s' });
    }, 4200);

    State.setTimeout(function () {
        explain('④ 第四层 异常检测：基于正常基线自动告警——单轮工具调用数突增/token 骤升/错误率上升', 'warn');
        codeHL([23, 25]);
        lit('bo-l3', 'var(--red)');
        if ($('bo-stage')) $('bo-stage').innerHTML = '<span style="color:var(--red)">⚠ 告警: 单轮工具调用数 2.4 → 38（突增）→ Agent 疑似陷入死循环</span><br><span style="color:var(--red)">⚠ token 消耗骤升 → 工具可能返回了意外的大量数据</span>';
    }, 6000);

    State.setTimeout(function () {
        explain('⑤ 四层逐级投入：先打日志（性价比最高），再聚合指标，再分布式追踪，最后建异常检测', 'info');
        codeHL([1, 2]);
        ['bo-l0', 'bo-l1', 'bo-l2', 'bo-l3'].forEach(function (id, i) {
            State.setTimeout(function () { var el = $(id); if (el) { el.style.transform = 'scale(1.02)'; State.setTimeout(function () { if (el) el.style.transform = 'scale(1)'; }, 250); } }, i * 200);
        });
    }, 7600);

    State.setTimeout(function () {
        explain('✓ 可观测性完成：没有可观测性的 Agent 是黑箱——四层为调试、优化与合规提供基础', 'success');
        codeHL([13, 14]);
        State.setRunning(mod, false);
    }, 9000);
};
})(window.Simulators);
