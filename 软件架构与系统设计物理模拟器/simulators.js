/**
 * 主面板模拟器集合 - 架构基础模块 (intro)
 *
 * 函数名与 data.js 中 simulate 字段严格一致。
 */

const Simulators = {};

// ==================== 001: 软件架构定义 ====================

Simulators.archDefinition = function () {
    const { $, explain, State, flyBall, pulseElement } = Utils;

    explain('===== 🏗️ 软件架构定义 =====', 'info');
    explain('软件架构是系统结构的高层描述，包含组件及其通信方式。', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:16px;width:100%">
                <div style="font-size:11px;color:var(--text-dim);margin-bottom:12px;text-align:center">软件开发四阶段 — 架构是设计的输出、实现的输入</div>
                <div style="display:flex;align-items:center;gap:6px;justify-content:center;flex-wrap:wrap">
                    <div id="phase-design" style="text-align:center;padding:14px 18px;background:rgba(0,229,255,0.08);border:1px solid var(--border);border-radius:8px;min-width:100px;transition:all 0.4s">
                        <div style="font-size:26px">📐</div>
                        <div style="font-size:12px;margin-top:4px;color:var(--text)">设计</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">Design</div>
                    </div>
                    <div id="pipe-d2i" style="position:relative;width:80px;height:30px;background:rgba(0,0,0,0.3);border-radius:4px;flex-shrink:0">
                        <span style="position:absolute;top:-14px;left:50%;transform:translateX(-50%);font-size:9px;color:var(--text-muted)">架构文档 →</span>
                    </div>
                    <div id="phase-impl" style="text-align:center;padding:14px 18px;background:rgba(168,85,247,0.08);border:1px solid var(--border);border-radius:8px;min-width:100px;transition:all 0.4s">
                        <div style="font-size:26px">💻</div>
                        <div style="font-size:12px;margin-top:4px;color:var(--text)">实现</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">Implement</div>
                    </div>
                    <div style="font-size:16px;color:var(--text-muted)">→</div>
                    <div id="phase-test" style="text-align:center;padding:14px 18px;background:rgba(234,179,8,0.08);border:1px solid var(--border);border-radius:8px;min-width:100px;transition:all 0.4s">
                        <div style="font-size:26px">🧪</div>
                        <div style="font-size:12px;margin-top:4px;color:var(--text)">测试</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">Test</div>
                    </div>
                    <div style="font-size:16px;color:var(--text-muted)">→</div>
                    <div id="phase-deploy" style="text-align:center;padding:14px 18px;background:rgba(34,197,94,0.08);border:1px solid var(--border);border-radius:8px;min-width:100px;transition:all 0.4s">
                        <div style="font-size:26px">🚀</div>
                        <div style="font-size:12px;margin-top:4px;color:var(--text)">部署</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">Deploy</div>
                    </div>
                </div>
                <div style="margin-top:16px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap" id="arch-components">
                    <div id="comp-a" style="padding:8px 14px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;font-size:11px;transition:all 0.4s">
                        <span style="font-size:16px">📦</span> 组件A (认证)
                    </div>
                    <div id="comp-link" style="display:flex;align-items:center;color:var(--text-muted);font-size:10px;position:relative;width:60px;height:24px;background:rgba(0,0,0,0.2);border-radius:4px;justify-content:center">
                        <span>⇄ 通信</span>
                    </div>
                    <div id="comp-b" style="padding:8px 14px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;font-size:11px;transition:all 0.4s">
                        <span style="font-size:16px">📦</span> 组件B (订单)
                    </div>
                    <div id="comp-link2" style="display:flex;align-items:center;color:var(--text-muted);font-size:10px;position:relative;width:60px;height:24px;background:rgba(0,0,0,0.2);border-radius:4px;justify-content:center">
                        <span>⇄ 通信</span>
                    </div>
                    <div id="comp-c" style="padding:8px 14px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;font-size:11px;transition:all 0.4s">
                        <span style="font-size:16px">📦</span> 组件C (存储)
                    </div>
                </div>
                <div id="arch-status" style="margin-top:14px;padding:8px 12px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center">
                    ⏳ 准备演示四阶段流程...
                </div>
            </div>`;
    }

    State.setTimeout(() => {
        explain('① 【设计阶段】架构师产出系统结构蓝图，定义组件及接口。', 'info');
        codeHL(19); // phases: - design 设计阶段
        if ($('phase-design')) {
            $('phase-design').style.border = '2px solid var(--blue)';
            $('phase-design').style.boxShadow = '0 0 20px rgba(0,229,255,0.4)';
        }
        if ($('arch-status')) $('arch-status').textContent = '📐 设计阶段：架构师正在定义系统结构...';
    }, 600);

    State.setTimeout(() => {
        explain('② 架构文档（设计的输出）传递到实现团队（实现的输入）。', 'info');
        codeHL(17); // # 软件开发四阶段：架构是「设计」的输出、「实现」的输入
        flyBall($('pipe-d2i'), { dir: 'l2r', label: '📄', color: 'var(--blue)', dur: '1.2s', textColor: '#fff' });
        if ($('arch-status')) $('arch-status').textContent = '📄 架构文档正在传递给开发团队...';
    }, 2200);

    State.setTimeout(() => {
        if ($('phase-design')) { $('phase-design').style.border = '1px solid var(--border)'; $('phase-design').style.boxShadow = 'none'; }
        if ($('phase-impl')) { $('phase-impl').style.border = '2px solid var(--purple)'; $('phase-impl').style.boxShadow = '0 0 20px rgba(168,85,247,0.4)'; }
        explain('③ 【实现阶段】开发者依据架构文档编写代码，组件间通过约定接口通信。', 'info');
        codeHL(20); // - implement 实现：依据架构文档编写代码
        if ($('arch-status')) $('arch-status').textContent = '💻 实现阶段：按架构蓝图编写代码中...';
    }, 3800);

    State.setTimeout(() => {
        explain('④ 组件之间建立通信连接——架构定义了组件（黑盒元素）如何彼此交互。', 'info');
        codeHL([12, 13]); // components 黑盒元素 / communicate 约定接口通信
        if ($('comp-a')) { $('comp-a').style.borderColor = 'var(--blue)'; $('comp-a').style.boxShadow = '0 0 12px rgba(0,229,255,0.3)'; }
        if ($('comp-b')) { $('comp-b').style.borderColor = 'var(--purple)'; $('comp-b').style.boxShadow = '0 0 12px rgba(168,85,247,0.3)'; }
        if ($('comp-c')) { $('comp-c').style.borderColor = 'var(--green)'; $('comp-c').style.boxShadow = '0 0 12px rgba(34,197,94,0.3)'; }
        flyBall($('comp-link'), { dir: 'l2r', label: '⚡', color: 'var(--yellow)', dur: '0.8s', textColor: '#000' });
        flyBall($('comp-link2'), { dir: 'l2r', label: '⚡', color: 'var(--yellow)', dur: '0.8s', textColor: '#000' });
    }, 5200);

    State.setTimeout(() => {
        if ($('phase-impl')) { $('phase-impl').style.border = '1px solid var(--border)'; $('phase-impl').style.boxShadow = 'none'; }
        if ($('phase-test')) { $('phase-test').style.border = '2px solid var(--yellow)'; $('phase-test').style.boxShadow = '0 0 20px rgba(234,179,8,0.4)'; }
        explain('⑤ 测试阶段验证架构决策的正确性，部署阶段将系统交付到生产环境。', 'info');
        codeHL([21, 22]); // - test 测试验证 / - deploy 部署上线
        if ($('arch-status')) $('arch-status').textContent = '🧪 测试阶段 → 验证架构设计...';
    }, 6800);

    State.setTimeout(() => {
        if ($('phase-test')) { $('phase-test').style.border = '1px solid var(--border)'; $('phase-test').style.boxShadow = 'none'; }
        if ($('phase-deploy')) { $('phase-deploy').style.border = '2px solid var(--green)'; $('phase-deploy').style.boxShadow = '0 0 20px rgba(34,197,94,0.4)'; }
        if ($('arch-status')) $('arch-status').textContent = '🚀 部署阶段 → 系统上线！';
    }, 8000);

    State.setTimeout(() => {
        explain('✅ 总结：软件架构 = 组件 + 通信，贯穿设计→实现→测试→部署全过程。', 'success');
        codeHL(9); // definition: 高层描述 = 组件 + 通信
        if ($('arch-status')) $('arch-status').innerHTML = '✅ <span style="color:var(--green)">架构定义演示完成</span> — 架构是连接设计与实现的桥梁';
        State.setRunning('intro', false);
    }, 9500);
};

// ==================== 002: 架构驱动因素 ====================

Simulators.archDrivers = function () {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🎯 架构驱动因素 =====', 'info');
    explain('三大架构驱动因素：功能需求、质量属性、系统约束，共同驱动架构决策。', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:16px;width:100%">
                <div style="font-size:11px;color:var(--text-dim);margin-bottom:14px;text-align:center">三大驱动因素 → 汇聚到架构决策中心</div>
                <div style="display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap">
                    <div style="display:flex;flex-direction:column;gap:10px;align-items:flex-end">
                        <div id="drv-func" style="padding:10px 16px;background:rgba(0,229,255,0.08);border:1px solid var(--border);border-radius:8px;font-size:12px;text-align:center;min-width:130px;transition:all 0.4s">
                            <div style="font-size:22px">📋</div>
                            <div style="margin-top:4px;color:var(--blue)">功能需求</div>
                            <div style="font-size:9px;color:var(--text-muted)">用户要系统做什么</div>
                        </div>
                        <div id="drv-quality" style="padding:10px 16px;background:rgba(168,85,247,0.08);border:1px solid var(--border);border-radius:8px;font-size:12px;text-align:center;min-width:130px;transition:all 0.4s">
                            <div style="font-size:22px">⚡</div>
                            <div style="margin-top:4px;color:var(--purple)">质量属性</div>
                            <div style="font-size:9px;color:var(--text-muted)">系统要多快多好</div>
                        </div>
                        <div id="drv-constraint" style="padding:10px 16px;background:rgba(234,179,8,0.08);border:1px solid var(--border);border-radius:8px;font-size:12px;text-align:center;min-width:130px;transition:all 0.4s">
                            <div style="font-size:22px">🔒</div>
                            <div style="margin-top:4px;color:var(--yellow)">系统约束</div>
                            <div style="font-size:9px;color:var(--text-muted)">不可变更的边界</div>
                        </div>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:10px;align-items:center">
                        <div id="pipe-f" style="position:relative;width:80px;height:26px;background:rgba(0,0,0,0.3);border-radius:4px"></div>
                        <div id="pipe-q" style="position:relative;width:80px;height:26px;background:rgba(0,0,0,0.3);border-radius:4px"></div>
                        <div id="pipe-c" style="position:relative;width:80px;height:26px;background:rgba(0,0,0,0.3);border-radius:4px"></div>
                    </div>
                    <div id="decision-center" style="padding:20px;background:rgba(0,0,0,0.4);border:2px solid var(--border);border-radius:50%;width:130px;height:130px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;transition:all 0.6s">
                        <div style="font-size:28px">🧠</div>
                        <div style="font-size:12px;color:var(--text);margin-top:4px">架构决策</div>
                        <div style="font-size:9px;color:var(--text-muted)">Decision</div>
                    </div>
                </div>
                <div id="drv-consequence" style="margin-top:16px;padding:10px 14px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center;transition:all 0.4s">
                    ⏳ 准备演示驱动因素汇聚过程...
                </div>
            </div>`;
    }

    State.setTimeout(() => {
        explain('① 功能需求是最直观的驱动因素——用户想让系统完成的具体功能。', 'info');
        codeHL([11, 12]); // functional: 黑盒函数 输入->输出
        if ($('drv-func')) { $('drv-func').style.borderColor = 'var(--blue)'; $('drv-func').style.boxShadow = '0 0 16px rgba(0,229,255,0.4)'; }
        flyBall($('pipe-f'), { dir: 'l2r', label: '📋', color: 'var(--blue)', dur: '1s', textColor: '#fff' });
        if ($('drv-consequence')) $('drv-consequence').textContent = '📋 功能需求：用户登录、搜索商品、下单支付...';
    }, 800);

    State.setTimeout(() => {
        explain('② 质量属性定义系统的非功能性指标：性能、可用性、安全性等。', 'info');
        codeHL([16, 17]); // quality: examples 可扩展性/可用性/安全性...
        if ($('drv-func')) { $('drv-func').style.boxShadow = 'none'; }
        if ($('drv-quality')) { $('drv-quality').style.borderColor = 'var(--purple)'; $('drv-quality').style.boxShadow = '0 0 16px rgba(168,85,247,0.4)'; }
        flyBall($('pipe-q'), { dir: 'l2r', label: '⚡', color: 'var(--purple)', dur: '1s', textColor: '#fff' });
        if ($('drv-consequence')) $('drv-consequence').textContent = '⚡ 质量属性：响应时间<200ms、可用性≥99.9%...';
    }, 2600);

    State.setTimeout(() => {
        explain('③ 系统约束是不可协商的限制——技术栈、预算、法规合规等。', 'info');
        codeHL([21, 22]); // constraints: examples 截止期/预算/工程师
        if ($('drv-quality')) { $('drv-quality').style.boxShadow = 'none'; }
        if ($('drv-constraint')) { $('drv-constraint').style.borderColor = 'var(--yellow)'; $('drv-constraint').style.boxShadow = '0 0 16px rgba(234,179,8,0.4)'; }
        flyBall($('pipe-c'), { dir: 'l2r', label: '🔒', color: 'var(--yellow)', dur: '1s', textColor: '#000' });
        if ($('drv-consequence')) $('drv-consequence').textContent = '🔒 系统约束：必须用Java、预算≤$50K、遵守GDPR...';
    }, 4400);

    State.setTimeout(() => {
        explain('④ 三大因素汇聚后，架构决策中心综合权衡并做出最终架构选择。', 'info');
        codeHL([9, 25]); // drivers 三者合称架构驱动因素，驱动出唯一方案
        if ($('drv-constraint')) { $('drv-constraint').style.boxShadow = 'none'; }
        if ($('decision-center')) {
            $('decision-center').style.borderColor = 'var(--green)';
            $('decision-center').style.boxShadow = '0 0 30px rgba(34,197,94,0.5)';
            $('decision-center').style.background = 'rgba(34,197,94,0.15)';
        }
        if ($('drv-consequence')) $('drv-consequence').innerHTML = '🧠 <span style="color:var(--green)">架构决策中心已激活</span> — 综合权衡三大因素...';
    }, 6000);

    State.setTimeout(() => {
        explain('⚠️ 若需求不完整或错误，将导致：时间浪费、大规模重构、成本超支。', 'warn');
        codeHL(7); // 风险：大型项目耗时数月、需采购、签合同，无法事后返工
        if ($('drv-consequence')) {
            $('drv-consequence').style.borderLeft = '3px solid var(--red)';
            $('drv-consequence').innerHTML = `
                <div style="color:var(--red);font-weight:bold;margin-bottom:4px">⚠️ 错误需求的代价</div>
                <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap">
                    <span>⏰ 时间浪费</span>
                    <span>🔄 大规模重构</span>
                    <span>💸 成本超支</span>
                    <span>📉 团队士气下降</span>
                </div>`;
        }
    }, 7800);

    State.setTimeout(() => {
        explain('✅ 总结：功能需求+质量属性+系统约束 三位一体驱动架构决策，缺一不可。', 'success');
        codeHL([10, 15, 20]); // 三类驱动因素：功能/质量/约束
        State.setRunning('intro', false);
    }, 9500);
};

// ==================== 003: 功能需求收集 ====================

Simulators.featureRequirements = function () {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📋 功能需求收集 =====', 'info');
    explain('通过三步法系统化捕获功能需求：识别参与者 → 用例场景 → 事件交互流。', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:16px;width:100%">
                <div style="font-size:11px;color:var(--text-dim);margin-bottom:10px;text-align:center">功能需求收集三步法</div>
                <div style="display:flex;gap:12px;margin-bottom:14px;justify-content:center;flex-wrap:wrap">
                    <div id="step-actors" style="flex:1;min-width:120px;padding:10px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--blue);font-weight:bold">STEP 1</div>
                        <div style="font-size:20px;margin:6px 0">👥</div>
                        <div style="font-size:11px;color:var(--text)">识别参与者</div>
                    </div>
                    <div id="step-usecase" style="flex:1;min-width:120px;padding:10px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--purple);font-weight:bold">STEP 2</div>
                        <div style="font-size:20px;margin:6px 0">📑</div>
                        <div style="font-size:11px;color:var(--text)">用例场景</div>
                    </div>
                    <div id="step-sequence" style="flex:1;min-width:120px;padding:10px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--green);font-weight:bold">STEP 3</div>
                        <div style="font-size:20px;margin:6px 0">🔀</div>
                        <div style="font-size:11px;color:var(--text)">事件交互流</div>
                    </div>
                </div>
                <div id="seq-diagram-area" style="background:rgba(0,0,0,0.3);border-radius:8px;padding:12px;min-height:140px;transition:all 0.4s">
                    <div style="text-align:center;color:var(--text-muted);font-size:11px;padding:40px 0">
                        ⏳ 等待演示开始...
                    </div>
                </div>
            </div>`;
    }

    State.setTimeout(() => {
        explain('① 识别参与者（Actors）：谁会与系统交互？', 'info');
        codeHL([10, 11]); // STEP 1 识别所有参与者 / 用户 (Actors)
        if ($('step-actors')) {
            $('step-actors').style.opacity = '1';
            $('step-actors').style.borderColor = 'var(--blue)';
            $('step-actors').style.boxShadow = '0 0 16px rgba(0,229,255,0.3)';
        }
        if ($('seq-diagram-area')) {
            $('seq-diagram-area').innerHTML = `
                <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap">
                    <div style="text-align:center;padding:10px 16px;background:rgba(0,229,255,0.1);border:1px solid var(--blue);border-radius:8px;animation:bounceIn 0.4s ease-out">
                        <div style="font-size:24px">👤</div>
                        <div style="font-size:11px;color:var(--blue);margin-top:4px">用户</div>
                    </div>
                    <div style="text-align:center;padding:10px 16px;background:rgba(168,85,247,0.1);border:1px solid var(--purple);border-radius:8px;animation:bounceIn 0.4s ease-out 0.1s both">
                        <div style="font-size:24px">👨‍💼</div>
                        <div style="font-size:11px;color:var(--purple);margin-top:4px">管理员</div>
                    </div>
                    <div style="text-align:center;padding:10px 16px;background:rgba(234,179,8,0.1);border:1px solid var(--yellow);border-radius:8px;animation:bounceIn 0.4s ease-out 0.2s both">
                        <div style="font-size:24px">🤖</div>
                        <div style="font-size:11px;color:var(--yellow);margin-top:4px">外部API</div>
                    </div>
                </div>`;
        }
    }, 800);

    State.setTimeout(() => {
        explain('② 为每个参与者定义用例场景：登录、搜索、下单、支付等。', 'info');
        codeHL([15, 16]); // STEP 2 枚举每个参与者的用例 / 场景
        if ($('step-actors')) { $('step-actors').style.boxShadow = 'none'; }
        if ($('step-usecase')) {
            $('step-usecase').style.opacity = '1';
            $('step-usecase').style.borderColor = 'var(--purple)';
            $('step-usecase').style.boxShadow = '0 0 16px rgba(168,85,247,0.3)';
        }
        if ($('seq-diagram-area')) {
            $('seq-diagram-area').innerHTML = `
                <div style="text-align:center;font-size:10px;color:var(--text-muted);margin-bottom:8px">用户角色的用例场景</div>
                <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
                    <div style="padding:8px 14px;background:rgba(0,229,255,0.08);border:1px dashed var(--blue);border-radius:20px;font-size:11px;color:var(--text);animation:bounceIn 0.3s ease-out">🔑 用户登录</div>
                    <div style="padding:8px 14px;background:rgba(168,85,247,0.08);border:1px dashed var(--purple);border-radius:20px;font-size:11px;color:var(--text);animation:bounceIn 0.3s ease-out 0.1s both">🔍 搜索商品</div>
                    <div style="padding:8px 14px;background:rgba(234,179,8,0.08);border:1px dashed var(--yellow);border-radius:20px;font-size:11px;color:var(--text);animation:bounceIn 0.3s ease-out 0.2s both">🛒 添加到购物车</div>
                    <div style="padding:8px 14px;background:rgba(34,197,94,0.08);border:1px dashed var(--green);border-radius:20px;font-size:11px;color:var(--text);animation:bounceIn 0.3s ease-out 0.3s both">💳 结算支付</div>
                </div>`;
        }
    }, 2800);

    State.setTimeout(() => {
        explain('③ 为关键用例绘制序列图，展示参与者与系统组件的交互顺序。', 'info');
        codeHL([20, 21]); // STEP 3 把每个用例展开成事件交互流 (flow)
        if ($('step-usecase')) { $('step-usecase').style.boxShadow = 'none'; }
        if ($('step-sequence')) {
            $('step-sequence').style.opacity = '1';
            $('step-sequence').style.borderColor = 'var(--green)';
            $('step-sequence').style.boxShadow = '0 0 16px rgba(34,197,94,0.3)';
        }
        if ($('seq-diagram-area')) {
            $('seq-diagram-area').innerHTML = `
                <div style="font-size:10px;color:var(--text-muted);text-align:center;margin-bottom:8px">序列图 — 用户登录流程</div>
                <div style="display:flex;justify-content:space-around;margin-bottom:8px">
                    <div style="text-align:center;padding:4px 12px;background:rgba(0,229,255,0.15);border-radius:4px;font-size:10px;color:var(--blue)">👤 用户</div>
                    <div style="text-align:center;padding:4px 12px;background:rgba(168,85,247,0.15);border-radius:4px;font-size:10px;color:var(--purple)">🖥️ 系统</div>
                    <div style="text-align:center;padding:4px 12px;background:rgba(34,197,94,0.15);border-radius:4px;font-size:10px;color:var(--green)">🗄️ 数据库</div>
                </div>
                <div id="seq-lines" style="position:relative">
                    <div id="seq-l1" style="display:flex;align-items:center;gap:6px;padding:4px 8px;font-size:10px;opacity:0;transition:all 0.4s">
                        <span style="color:var(--blue);min-width:50px;text-align:right">用户</span>
                        <span style="flex:1;height:2px;background:var(--blue);position:relative">
                            <span style="position:absolute;top:-12px;left:50%;transform:translateX(-50%);white-space:nowrap;color:var(--text-dim)">1. 发送凭据</span>
                        </span>
                        <span style="color:var(--purple);min-width:50px">系统</span>
                    </div>
                    <div id="seq-l2" style="display:flex;align-items:center;gap:6px;padding:4px 8px;font-size:10px;opacity:0;transition:all 0.4s">
                        <span style="min-width:50px"></span>
                        <span style="color:var(--purple);min-width:50px;text-align:right">系统</span>
                        <span style="flex:1;height:2px;background:var(--purple);position:relative">
                            <span style="position:absolute;top:-12px;left:50%;transform:translateX(-50%);white-space:nowrap;color:var(--text-dim)">2. 查询用户</span>
                        </span>
                        <span style="color:var(--green);min-width:50px">数据库</span>
                    </div>
                    <div id="seq-l3" style="display:flex;align-items:center;gap:6px;padding:4px 8px;font-size:10px;opacity:0;transition:all 0.4s">
                        <span style="min-width:50px"></span>
                        <span style="color:var(--green);min-width:50px;text-align:right">数据库</span>
                        <span style="flex:1;height:2px;background:var(--green);position:relative">
                            <span style="position:absolute;top:-12px;left:50%;transform:translateX(-50%);white-space:nowrap;color:var(--text-dim)">3. 返回结果</span>
                        </span>
                        <span style="color:var(--purple);min-width:50px">系统</span>
                    </div>
                    <div id="seq-l4" style="display:flex;align-items:center;gap:6px;padding:4px 8px;font-size:10px;opacity:0;transition:all 0.4s">
                        <span style="color:var(--purple);min-width:50px;text-align:right">系统</span>
                        <span style="flex:1;height:2px;background:var(--yellow);position:relative">
                            <span style="position:absolute;top:-12px;left:50%;transform:translateX(-50%);white-space:nowrap;color:var(--text-dim)">4. 返回JWT令牌</span>
                        </span>
                        <span style="color:var(--blue);min-width:50px">用户</span>
                    </div>
                </div>`;
        }
    }, 4800);

    State.setTimeout(() => { if ($('seq-l1')) $('seq-l1').style.opacity = '1'; }, 5400);
    State.setTimeout(() => { if ($('seq-l2')) $('seq-l2').style.opacity = '1'; }, 6000);
    State.setTimeout(() => {
        if ($('seq-l3')) $('seq-l3').style.opacity = '1';
        explain('④ 序列图清晰展示了消息的时序流向：用户→系统→数据库→系统→用户。', 'info');
        codeHL([23, 24]); // tool: 序列图 (UML) + rule 时序规则
    }, 6600);
    State.setTimeout(() => { if ($('seq-l4')) $('seq-l4').style.opacity = '1'; }, 7200);

    State.setTimeout(() => {
        if ($('step-sequence')) { $('step-sequence').style.boxShadow = 'none'; }
        explain('✅ 三步法完成：参与者(Who) → 用例(What) → 序列图(How)，系统化捕获功能需求。', 'success');
        codeHL([11, 16, 21]); // 三步：actors / use_cases / flow
        State.setRunning('intro', false);
    }, 8600);
};

// ==================== 004: 质量属性需求 ====================

Simulators.qualityAttributeReqs = function () {
    const { $, explain, State, flyBall } = Utils;

    explain('===== ⚡ 质量属性需求 =====', 'info');
    explain('质量属性必须可量化、可测量，且相互之间存在权衡取舍关系。', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:16px;width:100%">
                <div style="font-size:11px;color:var(--text-dim);margin-bottom:12px;text-align:center">质量属性仪表盘 — 不可能全部拉满</div>
                <div id="qa-dashboard" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">
                    <div class="qa-gauge" id="qa-perf" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;transition:all 0.4s">
                        <div style="font-size:18px">🚀</div>
                        <div style="font-size:11px;color:var(--text);margin:4px 0">性能</div>
                        <div style="height:8px;background:rgba(255,255,255,0.1);border-radius:4px;overflow:hidden">
                            <div id="bar-perf" style="height:100%;width:50%;background:var(--blue);transition:width 1s;border-radius:4px"></div>
                        </div>
                        <div id="val-perf" style="font-size:10px;color:var(--blue);margin-top:4px;font-family:var(--mono)">50%</div>
                    </div>
                    <div class="qa-gauge" id="qa-scale" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;transition:all 0.4s">
                        <div style="font-size:18px">📈</div>
                        <div style="font-size:11px;color:var(--text);margin:4px 0">可扩展性</div>
                        <div style="height:8px;background:rgba(255,255,255,0.1);border-radius:4px;overflow:hidden">
                            <div id="bar-scale" style="height:100%;width:50%;background:var(--purple);transition:width 1s;border-radius:4px"></div>
                        </div>
                        <div id="val-scale" style="font-size:10px;color:var(--purple);margin-top:4px;font-family:var(--mono)">50%</div>
                    </div>
                    <div class="qa-gauge" id="qa-sec" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;transition:all 0.4s">
                        <div style="font-size:18px">🔐</div>
                        <div style="font-size:11px;color:var(--text);margin:4px 0">安全性</div>
                        <div style="height:8px;background:rgba(255,255,255,0.1);border-radius:4px;overflow:hidden">
                            <div id="bar-sec" style="height:100%;width:50%;background:var(--green);transition:width 1s;border-radius:4px"></div>
                        </div>
                        <div id="val-sec" style="font-size:10px;color:var(--green);margin-top:4px;font-family:var(--mono)">50%</div>
                    </div>
                    <div class="qa-gauge" id="qa-avail" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;transition:all 0.4s">
                        <div style="font-size:18px">🟢</div>
                        <div style="font-size:11px;color:var(--text);margin:4px 0">可用性</div>
                        <div style="height:8px;background:rgba(255,255,255,0.1);border-radius:4px;overflow:hidden">
                            <div id="bar-avail" style="height:100%;width:50%;background:var(--yellow);transition:width 1s;border-radius:4px"></div>
                        </div>
                        <div id="val-avail" style="font-size:10px;color:var(--yellow);margin-top:4px;font-family:var(--mono)">50%</div>
                    </div>
                    <div class="qa-gauge" id="qa-maintain" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;transition:all 0.4s">
                        <div style="font-size:18px">🔧</div>
                        <div style="font-size:11px;color:var(--text);margin:4px 0">可维护性</div>
                        <div style="height:8px;background:rgba(255,255,255,0.1);border-radius:4px;overflow:hidden">
                            <div id="bar-maintain" style="height:100%;width:50%;background:var(--pink);transition:width 1s;border-radius:4px"></div>
                        </div>
                        <div id="val-maintain" style="font-size:10px;color:var(--pink);margin-top:4px;font-family:var(--mono)">50%</div>
                    </div>
                    <div class="qa-gauge" id="qa-test" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;transition:all 0.4s">
                        <div style="font-size:18px">🧪</div>
                        <div style="font-size:11px;color:var(--text);margin:4px 0">可测试性</div>
                        <div style="height:8px;background:rgba(255,255,255,0.1);border-radius:4px;overflow:hidden">
                            <div id="bar-test" style="height:100%;width:50%;background:var(--red);transition:width 1s;border-radius:4px"></div>
                        </div>
                        <div id="val-test" style="font-size:10px;color:var(--red);margin-top:4px;font-family:var(--mono)">50%</div>
                    </div>
                </div>
                <div id="qa-seesaw" style="margin-top:14px;background:rgba(0,0,0,0.3);border-radius:8px;padding:10px;text-align:center;font-size:11px;color:var(--text-dim);transition:all 0.4s">
                    ⏳ 准备展示质量属性权衡...
                </div>
            </div>`;
    }

    function setBar(id, val) { if ($(id)) $(id).style.width = val + '%'; }
    function setVal(id, val) { if ($(id)) $(id).textContent = val + '%'; }

    State.setTimeout(() => {
        explain('① 每个质量属性都有初始基准值，团队需要根据业务优先级调整。', 'info');
        codeHL(9); // attributes: 性能/可扩展性/可用性/安全性...
        if ($('qa-seesaw')) $('qa-seesaw').textContent = '📊 初始状态：所有质量属性均为 50% 基准线';
    }, 700);

    State.setTimeout(() => {
        explain('② 业务要求：将性能提升到 90%（响应时间 < 100ms）。', 'info');
        codeHL(12); // performance: 点击搜索后 100ms 内返回（质量度量）
        setBar('bar-perf', 90); setVal('val-perf', 90);
        if ($('qa-perf')) { $('qa-perf').style.borderColor = 'var(--blue)'; $('qa-perf').style.boxShadow = '0 0 12px rgba(0,229,255,0.3)'; }
        if ($('qa-seesaw')) $('qa-seesaw').innerHTML = '🚀 性能 ↑↑ 90% — <span style="color:var(--yellow)">但代价是什么？</span>';
    }, 2200);

    State.setTimeout(() => {
        explain('③ 权衡取舍：性能优化（跳过加密、减少验证）导致安全性下降到 30%。', 'warn');
        codeHL([20, 21]); // tradeoffs_required: 登录「快」vs「安全」相互拉扯
        setBar('bar-sec', 30); setVal('val-sec', 30);
        if ($('qa-sec')) { $('qa-sec').style.borderColor = 'var(--red)'; $('qa-sec').style.boxShadow = '0 0 12px rgba(239,68,68,0.3)'; }
        if ($('qa-seesaw')) {
            $('qa-seesaw').innerHTML = `
                <div style="display:flex;align-items:center;justify-content:center;gap:12px">
                    <span style="color:var(--blue)">🚀 性能 90%</span>
                    <span style="font-size:16px">⚖️</span>
                    <span style="color:var(--red)">🔐 安全性 30%</span>
                </div>
                <div style="color:var(--yellow);margin-top:4px">跷跷板效应：一方上升，另一方下降</div>`;
        }
    }, 3800);

    State.setTimeout(() => {
        explain('④ 追求高可用性(99.99%)也会增加复杂度，降低可维护性。不可能全部最大化！', 'info');
        codeHL([13, 14]); // availability 99.9% / deployability 每周两发
        setBar('bar-avail', 95); setVal('val-avail', 95);
        setBar('bar-maintain', 35); setVal('val-maintain', 35);
        setBar('bar-scale', 80); setVal('val-scale', 80);
        setBar('bar-test', 40); setVal('val-test', 40);
        if ($('qa-avail')) { $('qa-avail').style.borderColor = 'var(--yellow)'; }
        if ($('qa-maintain')) { $('qa-maintain').style.borderColor = 'var(--red)'; }
    }, 5400);

    State.setTimeout(() => {
        explain('⑤ 架构师的核心任务：在利益相关者之间找到最优的质量属性平衡点。', 'info');
        codeHL([17, 18]); // considerations: 可度量可测试是首要考量
        setBar('bar-perf', 75); setVal('val-perf', 75);
        setBar('bar-sec', 70); setVal('val-sec', 70);
        setBar('bar-avail', 80); setVal('val-avail', 80);
        setBar('bar-maintain', 65); setVal('val-maintain', 65);
        setBar('bar-scale', 70); setVal('val-scale', 70);
        setBar('bar-test', 60); setVal('val-test', 60);
        ['qa-perf','qa-sec','qa-avail','qa-maintain'].forEach(function(id) {
            if ($(id)) { $(id).style.borderColor = 'var(--border)'; $(id).style.boxShadow = 'none'; }
        });
        if ($('qa-seesaw')) {
            $('qa-seesaw').innerHTML = '<span style="color:var(--green)">✅ 最优平衡点已达成</span> — 每个属性都在可接受范围内';
            $('qa-seesaw').style.borderLeft = '3px solid var(--green)';
        }
    }, 7200);

    State.setTimeout(() => {
        explain('✅ 总结：质量属性需可量化、有权衡，架构师需在冲突中找到最优解。', 'success');
        codeHL([19, 22, 25]); // 三大考量：可度量/权衡/可行性
        State.setRunning('intro', false);
    }, 9000);
};

// ==================== 005: 系统约束 ====================

Simulators.systemConstraints = function () {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔒 系统约束 =====', 'info');
    explain('技术/商业/法律三类约束限制架构自由度，收窄可选方案空间。', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:16px;width:100%">
                <div style="font-size:11px;color:var(--text-dim);margin-bottom:12px;text-align:center">三面约束墙收窄架构可选空间</div>
                <div style="position:relative;height:260px">
                    <div id="wall-tech" style="position:absolute;left:0;top:0;bottom:0;width:30px;background:linear-gradient(180deg,rgba(0,229,255,0.2),rgba(0,229,255,0.05));border-right:2px solid var(--blue);border-radius:4px 0 0 4px;display:flex;align-items:center;justify-content:center;transition:all 1s ease-in-out;z-index:2">
                        <span style="writing-mode:vertical-lr;font-size:10px;color:var(--blue);letter-spacing:2px">🔧 技术约束</span>
                    </div>
                    <div id="wall-biz" style="position:absolute;right:0;top:0;bottom:0;width:30px;background:linear-gradient(180deg,rgba(234,179,8,0.2),rgba(234,179,8,0.05));border-left:2px solid var(--yellow);border-radius:0 4px 4px 0;display:flex;align-items:center;justify-content:center;transition:all 1s ease-in-out;z-index:2">
                        <span style="writing-mode:vertical-lr;font-size:10px;color:var(--yellow);letter-spacing:2px">💰 商业约束</span>
                    </div>
                    <div id="wall-law" style="position:absolute;left:30px;right:30px;bottom:0;height:30px;background:linear-gradient(90deg,rgba(239,68,68,0.2),rgba(239,68,68,0.05));border-top:2px solid var(--red);border-radius:0 0 4px 4px;display:flex;align-items:center;justify-content:center;transition:all 1s ease-in-out;z-index:2">
                        <span style="font-size:10px;color:var(--red);letter-spacing:2px">⚖️ 法律约束</span>
                    </div>
                    <div id="arch-space" style="position:absolute;left:30px;right:30px;top:0;bottom:30px;background:rgba(34,197,94,0.05);border:1px dashed var(--green);border-radius:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;transition:all 1s ease-in-out;overflow:hidden">
                        <div style="font-size:28px">🏗️</div>
                        <div style="font-size:13px;color:var(--green)">架构可选空间</div>
                        <div id="space-label" style="font-size:10px;color:var(--text-muted)">当前空间：100%</div>
                        <div id="constraint-tags" style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center;margin-top:4px"></div>
                    </div>
                </div>
            </div>`;
    }

    State.setTimeout(() => {
        explain('① 技术约束：现有技术栈(Java/.NET)、团队技能、已有基础设施限制技术选型。', 'info');
        codeHL([9, 10]); // technical: 锁定云厂商/硬件、指定编程语言...
        if ($('wall-tech')) { $('wall-tech').style.width = '80px'; }
        if ($('arch-space')) { $('arch-space').style.left = '80px'; }
        if ($('space-label')) $('space-label').textContent = '当前空间：75%';
        if ($('constraint-tags')) {
            $('constraint-tags').innerHTML = `
                <span style="padding:2px 8px;background:rgba(0,229,255,0.15);border-radius:10px;font-size:9px;color:var(--blue)">Java 技术栈</span>
                <span style="padding:2px 8px;background:rgba(0,229,255,0.15);border-radius:10px;font-size:9px;color:var(--blue)">Linux 服务器</span>`;
        }
    }, 1000);

    State.setTimeout(() => {
        explain('② 商业约束：预算上限$50K、6个月交付期限、5人开发团队。', 'info');
        codeHL([15, 16]); // business: 有限预算/截止期/小团队/第三方
        if ($('wall-biz')) { $('wall-biz').style.width = '80px'; }
        if ($('arch-space')) { $('arch-space').style.right = '80px'; }
        if ($('space-label')) $('space-label').textContent = '当前空间：50%';
        if ($('constraint-tags')) {
            $('constraint-tags').innerHTML += `
                <span style="padding:2px 8px;background:rgba(234,179,8,0.15);border-radius:10px;font-size:9px;color:var(--yellow)">预算 $50K</span>
                <span style="padding:2px 8px;background:rgba(234,179,8,0.15);border-radius:10px;font-size:9px;color:var(--yellow)">6月交付</span>`;
        }
    }, 3000);

    State.setTimeout(() => {
        explain('③ 法律约束：GDPR数据保护、HIPAA医疗合规、PCI-DSS支付标准。', 'info');
        codeHL([20, 21]); // legal: HIPAA / GDPR / PCI-DSS
        if ($('wall-law')) { $('wall-law').style.height = '70px'; }
        if ($('arch-space')) { $('arch-space').style.bottom = '70px'; }
        if ($('space-label')) $('space-label').textContent = '当前空间：30%';
        if ($('constraint-tags')) {
            $('constraint-tags').innerHTML += `
                <span style="padding:2px 8px;background:rgba(239,68,68,0.15);border-radius:10px;font-size:9px;color:var(--red)">GDPR</span>
                <span style="padding:2px 8px;background:rgba(239,68,68,0.15);border-radius:10px;font-size:9px;color:var(--red)">HIPAA</span>
                <span style="padding:2px 8px;background:rgba(239,68,68,0.15);border-radius:10px;font-size:9px;color:var(--red)">PCI-DSS</span>`;
        }
    }, 5000);

    State.setTimeout(() => {
        explain('④ 约束进一步收紧——可选方案从"无限可能"变成"有限选项"。', 'warn');
        codeHL(4); // 约束 = 替我们做好的决策，收窄了设计自由度
        if ($('wall-tech')) $('wall-tech').style.width = '110px';
        if ($('wall-biz')) $('wall-biz').style.width = '110px';
        if ($('wall-law')) $('wall-law').style.height = '90px';
        if ($('arch-space')) {
            $('arch-space').style.left = '110px';
            $('arch-space').style.right = '110px';
            $('arch-space').style.bottom = '90px';
        }
        if ($('space-label')) $('space-label').textContent = '当前空间：15%';
        if ($('arch-space')) {
            flyBall($('arch-space'), { dir: 'l2r', label: '⚠', color: 'var(--red)', dur: '1.2s', textColor: '#fff', top: '30%' });
        }
    }, 7000);

    State.setTimeout(() => {
        explain('⑤ 重要区分：真约束（外部强加，如法规）vs 自加约束（内部惯性，可谈判放松）。', 'info');
        codeHL(26); // 区分真约束 vs 自加约束（可谈判）
        if ($('wall-tech')) $('wall-tech').style.width = '80px';
        if ($('arch-space')) { $('arch-space').style.left = '80px'; }
        if ($('space-label')) $('space-label').textContent = '约束优化后：25%';
    }, 9000);

    State.setTimeout(() => {
        explain('✅ 总结：三类约束收窄架构空间，需区分真约束 vs 自加约束，在约束内找最优解。', 'success');
        codeHL([9, 15, 20]); // 三类约束：技术 / 商业 / 法律
        State.setRunning('intro', false);
    }, 10800);
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
