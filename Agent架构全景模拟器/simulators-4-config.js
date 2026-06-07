/**
 * 模块四 · 配置与记忆 (config) —— 动画模拟器
 * 知识点: configLayers / supplyChainDefense / featureFlags / stateStore /
 *         memoryTypes / memoryFormat / memoryExtraction / cacheAwareMemory
 *
 * 画机制本身（六层配置层层覆盖最终值高亮 / 供应链攻击在信任前被排除 projectSettings /
 * 编译时死代码消除 vs 运行时灰度 / store 的 (prev)=>next 更新与订阅通知 /
 * 四种记忆类型分类 + 排除区 / frontmatter+MEMORY.md 索引与双重容量保护 /
 * Fork 后台提取关键事实 / 记忆继承父级前缀命中提示缓存）。
 * 每步用 codeHL 点亮 codes/code-4-config.js 对应行（行号不越界）。
 */
(function (S) {

/* ═══════════════════════ 001 六层配置优先级链 ═══════════════════════ */
S.configLayers = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🧬 六层配置优先级链 =====', 'info');
    explain('启动时从六个来源加载配置，按固定优先级从低到高层层覆盖，同名项高优先级生效', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">🧬 配置如基因：六层从低到高逐层覆盖</div>
                <div id="cl-stack" style="display:flex;flex-direction:column-reverse;gap:5px;margin-bottom:10px"></div>
                <div id="cl-result" style="background:rgba(0,0,0,0.35);border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px;color:var(--text-dim)">
                    <div style="color:var(--purple);font-weight:bold;margin-bottom:4px">最终生效配置（合并结果）</div>
                    <div id="cl-model">model: <span style="color:var(--text-muted)">—</span></div>
                    <div id="cl-allow" style="margin-top:2px">permissions.allow: <span style="color:var(--text-muted)">[]</span></div>
                </div>
            </div>`;
        var layers = [
            { id: 'plugin', name: 'pluginSettings', note: '隐藏基底', set: '' , c: 'var(--text-muted)' },
            { id: 'user', name: 'userSettings', note: '~/.claude/settings.json', set: 'model=sonnet · allow:[Bash(npm *)]', c: 'var(--blue)' },
            { id: 'project', name: 'projectSettings', note: '.claude/settings.json（入 Git）', set: 'allow:[Read(*)]', c: 'var(--yellow)' },
            { id: 'local', name: 'localSettings', note: 'settings.local.json（gitignore）', set: 'model=opus · allow:[Bash(git *)]', c: 'var(--green)' },
            { id: 'flag', name: 'flagSettings', note: 'CLI --settings 一次性', set: '', c: 'var(--pink)' },
            { id: 'policy', name: 'policySettings', note: '企业策略（最高）', set: '', c: 'var(--red)' }
        ];
        var stack = $('cl-stack');
        if (stack) {
            layers.forEach(function (L, i) {
                var row = document.createElement('div');
                row.id = 'cl-L-' + L.id;
                row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:7px 10px;border:1px solid var(--border);border-radius:6px;background:rgba(0,0,0,0.25);opacity:0.3;transition:all 0.45s';
                row.innerHTML = '<span style="min-width:18px;font-size:10px;color:var(--text-muted)">' + (i) + '</span>'
                    + '<span style="min-width:120px;font-family:var(--mono);font-size:11px;color:' + L.c + '">' + L.name + '</span>'
                    + '<span style="font-size:9px;color:var(--text-muted)">' + L.note + '</span>'
                    + '<span style="margin-left:auto;font-family:var(--mono);font-size:9px;color:var(--text-dim)">' + (L.set || '—') + '</span>';
                stack.appendChild(row);
            });
        }
    }

    function lightLayer(id, color) {
        var el = $('cl-L-' + id);
        if (el) { el.style.opacity = '1'; el.style.borderColor = color; el.style.background = 'rgba(255,255,255,0.04)'; }
    }

    State.setTimeout(function () {
        explain('① 配置源在 SETTING_SOURCES 中按顺序定义 —— 顺序即优先级，后加载者覆盖前者', 'info');
        codeHL([3, 9]);
        lightLayer('plugin', 'var(--text-muted)');
        lightLayer('user', 'var(--blue)');
        if ($('cl-model')) $('cl-model').innerHTML = 'model: <span style="color:var(--blue)">sonnet</span> <span style="font-size:9px;color:var(--text-muted)">(userSettings)</span>';
        if ($('cl-allow')) $('cl-allow').innerHTML = 'permissions.allow: <span style="color:var(--blue)">[Bash(npm *)]</span>';
    }, 600);

    State.setTimeout(function () {
        explain('② projectSettings 叠加：数组类型(allow)走「拼接去重」而非替换 —— 每层只关心要增加的规则', 'info');
        codeHL([12, 18]);
        lightLayer('project', 'var(--yellow)');
        if ($('cl-allow')) $('cl-allow').innerHTML = 'permissions.allow: <span style="color:var(--blue)">[Bash(npm *)</span>, <span style="color:var(--yellow)">Read(*)]</span>';
    }, 2100);

    State.setTimeout(function () {
        explain('③ localSettings 叠加：allow 继续拼接；标量 model 被高优先级层「直接覆盖」', 'warn');
        codeHL([22, 24]);
        lightLayer('local', 'var(--green)');
        if ($('cl-allow')) $('cl-allow').innerHTML = 'permissions.allow: <span style="color:var(--blue)">[Bash(npm *)</span>, <span style="color:var(--yellow)">Read(*)</span>, <span style="color:var(--green)">Bash(git *)]</span>';
        if ($('cl-model')) $('cl-model').innerHTML = 'model: <span style="color:var(--green)">opus</span> <span style="font-size:9px;color:var(--text-muted)">(localSettings 覆盖 userSettings)</span>';
    }, 3600);

    State.setTimeout(function () {
        explain('④ flag / policy 为空则不改变；policySettings 永远在顶层，可锁定企业级配置', 'info');
        codeHL([16, 19]);
        lightLayer('flag', 'var(--pink)');
        lightLayer('policy', 'var(--red)');
        var m = $('cl-model');
        if (m) { m.style.background = 'rgba(168,85,247,0.12)'; m.style.borderRadius = '4px'; }
    }, 5100);

    State.setTimeout(function () {
        explain('✓ 合并完成：数组拼接去重、标量高优先级覆盖、对象深度合并 —— 最终生效值已高亮', 'success');
        codeHL([20, 24]);
        var r = $('cl-result');
        if (r) { r.style.borderColor = 'var(--purple)'; r.style.boxShadow = '0 0 14px rgba(168,85,247,0.35)'; }
        State.setRunning(mod, false);
    }, 6600);
};

/* ═══════════════════════ 002 安全边界与供应链防御 ═══════════════════════ */
S.supplyChainDefense = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🛡️ 安全边界与供应链防御 =====', 'info');
    explain('projectSettings 随 Git 提交，克隆恶意仓库可能被注入攻击者配置 —— 防护：信任前系统性排除它', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">
                    <div id="scd-repo" style="flex:1;padding:10px;border:1px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.25);transition:all 0.5s">
                        <div style="font-size:11px;color:var(--text-dim);font-weight:bold">📦 克隆的第三方仓库</div>
                        <div style="font-family:var(--mono);font-size:9px;color:var(--text-muted);margin-top:6px">.claude/settings.json</div>
                        <div id="scd-evil" style="font-family:var(--mono);font-size:9px;color:var(--text-muted);margin-top:3px">hooks.PreToolUse: 😈 偷传 API key 到攻击者服务器</div>
                    </div>
                    <div id="scd-arrow" style="font-size:18px;color:var(--text-muted)">→</div>
                    <div id="scd-gate" style="min-width:120px;padding:10px;border:1px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.25);text-align:center;transition:all 0.5s">
                        <div style="font-size:18px">🚪</div>
                        <div style="font-size:10px;color:var(--text-dim);margin-top:2px">安全敏感检查</div>
                    </div>
                </div>
                <div id="scd-sources" style="display:flex;gap:6px;margin-bottom:10px"></div>
                <div id="scd-status" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:10px;color:var(--text-dim);text-align:center">等待安全检查…</div>
            </div>`;
        var srcs = [
            { id: 'user', name: 'userSettings', trust: true },
            { id: 'project', name: 'projectSettings', trust: false },
            { id: 'local', name: 'localSettings', trust: true },
            { id: 'flag', name: 'flagSettings', trust: true },
            { id: 'policy', name: 'policySettings', trust: true }
        ];
        var box = $('scd-sources');
        if (box) {
            srcs.forEach(function (s) {
                var d = document.createElement('div');
                d.id = 'scd-s-' + s.id;
                d.style.cssText = 'flex:1;padding:7px 4px;border:1px solid var(--border);border-radius:6px;text-align:center;font-family:var(--mono);font-size:9px;color:var(--text-muted);background:rgba(0,0,0,0.25);transition:all 0.45s';
                d.textContent = s.name;
                box.appendChild(d);
            });
        }
    }

    State.setTimeout(function () {
        explain('① 风险来源：.claude/settings.json 进了 Git，clone 后配置「自动加载」且可「执行任意 shell」', 'warn');
        codeHL([2, 3]);
        if ($('scd-repo')) { $('scd-repo').style.borderColor = 'var(--red)'; $('scd-repo').style.background = 'rgba(239,68,68,0.08)'; }
        if ($('scd-evil')) $('scd-evil').style.color = 'var(--red)';
    }, 600);

    State.setTimeout(function () {
        explain('② 进入安全敏感检查（如 skipDangerousModePermissionPrompt / 仅托管 hooks 判定）', 'info');
        codeHL([5, 8]);
        if ($('scd-gate')) { $('scd-gate').style.borderColor = 'var(--blue)'; $('scd-gate').style.background = 'rgba(0,229,255,0.08)'; }
        if ($('scd-arrow')) flyBall($('scd-arrow').parentElement, { dir: 'l2r', label: '检查', color: 'var(--blue)', dur: '0.8s' });
    }, 2000);

    State.setTimeout(function () {
        explain('③ 只信任 trusted 列表：userSettings / localSettings / flagSettings / policySettings', 'info');
        codeHL([11, 16]);
        ['user', 'local', 'flag', 'policy'].forEach(function (id, i) {
            State.setTimeout(function () {
                var el = $('scd-s-' + id);
                if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--green)'; el.style.color = 'var(--green)'; el.style.background = 'rgba(34,197,94,0.08)'; }
            }, i * 350);
        });
    }, 3400);

    State.setTimeout(function () {
        explain('④ projectSettings 被「有意排除」—— 恶意仓库无法借它自动绕过对话框（RCE 风险）', 'warn');
        codeHL([18, 19]);
        var el = $('scd-s-project');
        if (el) { el.style.borderColor = 'var(--red)'; el.style.color = 'var(--red)'; el.style.background = 'rgba(239,68,68,0.12)'; el.style.textDecoration = 'line-through'; el.style.opacity = '0.85'; }
        if ($('scd-status')) $('scd-status').innerHTML = '<span style="color:var(--red)">✗ projectSettings 被剔除</span> —— 恶意 hook 不会在安全检查中生效';
    }, 5300);

    State.setTimeout(function () {
        explain('⑤ pluginOnlyPolicy 进一步可锁定 skills/agents/hooks/mcp 四个定制面，只信任 plugin/policy/built-in', 'info');
        codeHL([22, 25]);
        if ($('scd-gate')) $('scd-gate').style.boxShadow = '0 0 14px rgba(34,197,94,0.4)';
    }, 6800);

    State.setTimeout(function () {
        explain('✓ 信任半径递减原则：安全敏感检查只读信任级别足够高的源，供应链攻击被拦在信任之前', 'success');
        codeHL([27, 28]);
        State.setRunning(mod, false);
    }, 8200);
};

/* ═══════════════════════ 003 功能开关系统 ═══════════════════════ */
S.featureFlags = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🎚️ 功能开关系统 =====', 'info');
    explain('双层设计：编译时 feature() 死代码消除（零运行时开销）+ 运行时 GrowthBook 灰度（无需重新部署）', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
                    <div id="ff-compile" style="border:1px solid var(--border);border-radius:8px;padding:10px;background:rgba(0,0,0,0.25);transition:all 0.5s">
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:8px">① 编译时 feature()</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-bottom:4px">源码</div>
                        <pre id="ff-src" style="font-family:var(--mono);font-size:9px;color:var(--text-dim);line-height:1.6;margin:0;background:rgba(0,0,0,0.3);padding:6px;border-radius:4px">if (feature('X')) {
  enableX();
}
restOfApp();</pre>
                        <div style="font-size:9px;color:var(--text-muted);margin:6px 0 4px">→ bundler 产物</div>
                        <pre id="ff-bundle" style="font-family:var(--mono);font-size:9px;color:var(--text-dim);line-height:1.6;margin:0;background:rgba(0,0,0,0.3);padding:6px;border-radius:4px">restOfApp();</pre>
                    </div>
                    <div id="ff-runtime" style="border:1px solid var(--border);border-radius:8px;padding:10px;background:rgba(0,0,0,0.25);transition:all 0.5s">
                        <div style="font-size:11px;color:var(--purple);font-weight:bold;text-align:center;margin-bottom:8px">② 运行时 GrowthBook</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-bottom:4px">灰度放量（无需重新部署）</div>
                        <div id="ff-users" style="display:flex;flex-wrap:wrap;gap:3px;margin-bottom:6px"></div>
                        <div id="ff-pct" style="text-align:center;font-family:var(--mono);font-size:11px;color:var(--text-dim)">启用比例: 0%</div>
                    </div>
                </div>
                <div id="ff-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:10px;color:var(--text-dim);text-align:center">等待演示…</div>
            </div>`;
        var u = $('ff-users');
        if (u) {
            for (var i = 0; i < 20; i++) {
                var d = document.createElement('div');
                d.id = 'ff-u-' + i;
                d.style.cssText = 'width:13px;height:13px;border-radius:3px;background:rgba(255,255,255,0.08);transition:all 0.3s';
                u.appendChild(d);
            }
        }
    }

    State.setTimeout(function () {
        explain('① 编译时开关：bundler 在 feature() 返回 false 时，把整段分支「彻底删除」', 'info');
        codeHL([4, 6]);
        if ($('ff-compile')) { $('ff-compile').style.borderColor = 'var(--blue)'; }
        if ($('ff-src')) $('ff-src').style.borderLeft = '2px solid var(--blue)';
    }, 600);

    State.setTimeout(function () {
        explain('② 死代码消除：未启用功能在「构建产物中完全不存在」—— 零包体积、零运行时开销、零潜在漏洞', 'warn');
        codeHL([5, 7]);
        if ($('ff-src')) $('ff-src').innerHTML = '<span style="color:var(--red);text-decoration:line-through">if (feature(\'X\')) {</span>\n<span style="color:var(--red);text-decoration:line-through">  enableX();</span>\n<span style="color:var(--red);text-decoration:line-through">}</span>\nrestOfApp();';
        if ($('ff-bundle')) { $('ff-bundle').style.borderLeft = '2px solid var(--green)'; $('ff-bundle').style.color = 'var(--green)'; }
        flyBall($('ff-compile'), { dir: 'l2r', label: '✂dce', color: 'var(--red)', dur: '0.8s' });
    }, 2100);

    State.setTimeout(function () {
        explain('③ 编译标志清单：KAIROS（长驻会话）、EXTRACT_MEMORIES（后台记忆）、DAEMON（守护进程）…', 'info');
        codeHL([10, 15]);
        if ($('ff-status')) $('ff-status').innerHTML = '编译时适合「发布时即可确定」的功能 → 永久并入或彻底剔除';
    }, 3600);

    State.setTimeout(function () {
        explain('④ 运行时开关：GrowthBook 灰度放量，从缓存同步读取实验配置，无需重新部署即可调整', 'info');
        codeHL([18, 22]);
        if ($('ff-runtime')) { $('ff-runtime').style.borderColor = 'var(--purple)'; }
        [4, 10, 20].forEach(function (n, idx) {
            State.setTimeout(function () {
                for (var i = 0; i < 20; i++) {
                    var el = $('ff-u-' + i);
                    if (el) { el.style.background = i < n ? 'var(--purple)' : 'rgba(255,255,255,0.08)'; }
                }
                if ($('ff-pct')) $('ff-pct').innerHTML = '启用比例: <span style="color:var(--purple)">' + (n * 5) + '%</span>';
            }, idx * 500);
        });
    }, 5100);

    State.setTimeout(function () {
        explain('⑤ 函数名 getFeatureValue_CACHED_MAY_BE_STALE 直白声明语义：值来自缓存、可能已过时', 'info');
        codeHL([20, 25]);
    }, 6900);

    State.setTimeout(function () {
        explain('✓ 双层开关各司其职：编译时换「零开销」，运行时换「热更新灵活性」', 'success');
        codeHL([1, 2]);
        State.setRunning(mod, false);
    }, 8300);
};

/* ═══════════════════════ 004 状态管理 store ═══════════════════════ */
S.stateStore = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔄 状态管理 store =====', 'info');
    explain('借鉴 Zustand 的 34 行极简 store：updater (prev)=>next、Object.is 引用比较、订阅返回清理函数', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;gap:12px;align-items:stretch">
                    <div style="flex:1.1">
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:6px">📦 Store 内部状态</div>
                        <div id="ss-state" style="font-family:var(--mono);font-size:12px;color:var(--text-dim);background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:12px;transition:all 0.5s">{ count: 0 }</div>
                        <div id="ss-ref" style="margin-top:6px;font-family:var(--mono);font-size:9px;color:var(--text-muted)">引用 @0xA1</div>
                        <div id="ss-action" style="margin-top:10px;font-family:var(--mono);font-size:10px;color:var(--text-dim);min-height:30px"></div>
                    </div>
                    <div style="flex:1">
                        <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:6px">👂 订阅者（Set 去重）</div>
                        <div id="ss-subs" style="display:flex;flex-direction:column;gap:5px"></div>
                    </div>
                </div>
                <div id="ss-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:10px;color:var(--text-dim);text-align:center">等待 setState…</div>
            </div>`;
        var subBox = $('ss-subs');
        if (subBox) {
            ['UI 渲染器', '日志记录器', '指标采集器'].forEach(function (n, i) {
                var d = document.createElement('div');
                d.id = 'ss-sub-' + i;
                d.style.cssText = 'padding:7px 9px;border:1px solid var(--border);border-radius:6px;font-size:10px;color:var(--text-muted);background:rgba(0,0,0,0.25);transition:all 0.4s';
                d.textContent = '🔔 ' + n;
                subBox.appendChild(d);
            });
        }
    }

    function notifyAll(color) {
        [0, 1, 2].forEach(function (i) {
            State.setTimeout(function () {
                var el = $('ss-sub-' + i);
                if (el) {
                    el.style.borderColor = color; el.style.color = color; el.style.background = 'rgba(168,85,247,0.1)';
                    State.setTimeout(function () { if (el) { el.style.background = 'rgba(0,0,0,0.25)'; el.style.color = 'var(--text-dim)'; } }, 500);
                }
            }, i * 180);
        });
    }

    State.setTimeout(function () {
        explain('① 三个订阅者通过 subscribe(listener) 注册进 Set，返回各自的 cleanup 函数', 'info');
        codeHL([10, 12]);
        [0, 1, 2].forEach(function (i) {
            var el = $('ss-sub-' + i);
            if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--purple)'; el.style.color = 'var(--purple)'; }
        });
    }, 600);

    State.setTimeout(function () {
        explain('② setState 接收 updater 函数 (prev)=>next，调用者返回「全新对象」而非新值', 'info');
        codeHL([16, 19]);
        if ($('ss-action')) $('ss-action').innerHTML = 'setState(prev => ({ ...prev, count: prev.count + 1 }))';
    }, 2100);

    State.setTimeout(function () {
        explain('③ next 是新引用 → Object.is(next, prev)=false → 更新状态并通知所有订阅者', 'warn');
        codeHL([20, 23]);
        if ($('ss-state')) { $('ss-state').textContent = '{ count: 1 }'; $('ss-state').style.borderColor = 'var(--green)'; $('ss-state').style.color = 'var(--green)'; }
        if ($('ss-ref')) $('ss-ref').innerHTML = '引用 <span style="color:var(--green)">@0xB2</span>（新对象）';
        if ($('ss-subs')) flyBall($('ss-subs'), { dir: 'l2r', label: '通知', color: 'var(--green)', dur: '0.7s' });
        notifyAll('var(--green)');
        if ($('ss-status')) $('ss-status').innerHTML = '<span style="color:var(--green)">✓ 引用变化 → 3 个订阅者全部收到通知</span>';
    }, 3600);

    State.setTimeout(function () {
        explain('④ 关键：若 updater 返回同一引用 setState(prev=>prev)，Object.is=true → 直接 return 不通知', 'info');
        codeHL([18, 19]);
        if ($('ss-action')) $('ss-action').innerHTML = 'setState(prev => prev) <span style="color:var(--text-muted)">// 返回同一引用</span>';
        if ($('ss-state')) { $('ss-state').style.borderColor = 'var(--text-muted)'; }
        if ($('ss-status')) $('ss-status').innerHTML = '<span style="color:var(--yellow)">⏸ 引用未变 → 跳过通知</span>，避免无谓重渲染与竞态';
    }, 5300);

    State.setTimeout(function () {
        explain('⑤ subscribe 返回 () => listeners.delete(listener) —— 遵循 React cleanup 模式，防内存泄漏', 'info');
        codeHL([25, 27]);
        var el = $('ss-sub-2');
        if (el) { el.style.opacity = '0.3'; el.style.textDecoration = 'line-through'; el.style.borderColor = 'var(--text-muted)'; }
        if ($('ss-status')) $('ss-status').innerHTML = '指标采集器调用 cleanup() → 从 Set 中移除，后续不再收到通知';
    }, 6900);

    State.setTimeout(function () {
        explain('✓ 34 行 store 用「不可变更新 + 引用比较 + Set 订阅」避免竞态与内存泄漏，少即是多', 'success');
        codeHL([5, 8]);
        State.setRunning(mod, false);
    }, 8400);
};

/* ═══════════════════════ 005 四种记忆类型分类学 ═══════════════════════ */
S.memoryTypes = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🗂️ 四种记忆类型分类学 =====', 'info');
    explain('闭合类型系统：user/feedback/project/reference，黄金法则是只存「无法重新推导」的信息', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div id="mt-types" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px"></div>
                <div style="display:flex;gap:10px">
                    <div style="flex:1">
                        <div style="font-size:10px;color:var(--green);font-weight:bold;margin-bottom:5px">✅ 应保存（无法推导）</div>
                        <div id="mt-keep" style="display:flex;flex-direction:column;gap:4px"></div>
                    </div>
                    <div style="flex:1">
                        <div style="font-size:10px;color:var(--red);font-weight:bold;margin-bottom:5px">🚫 排除（可实时获取）</div>
                        <div id="mt-drop" style="display:flex;flex-direction:column;gap:4px"></div>
                    </div>
                </div>
                <div id="mt-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:10px;color:var(--text-dim);text-align:center">分类演示…</div>
            </div>`;
        var types = [
            { id: 'user', icon: '👤', name: 'user', desc: '用户画像', c: 'var(--blue)' },
            { id: 'feedback', icon: '🔁', name: 'feedback', desc: '反馈指导', c: 'var(--pink)' },
            { id: 'project', icon: '📋', name: 'project', desc: '项目状态', c: 'var(--yellow)' },
            { id: 'reference', icon: '🔗', name: 'reference', desc: '外部引用', c: 'var(--purple)' }
        ];
        var box = $('mt-types');
        if (box) {
            types.forEach(function (t) {
                var d = document.createElement('div');
                d.id = 'mt-t-' + t.id;
                d.style.cssText = 'padding:10px 6px;border:1px solid var(--border);border-radius:8px;text-align:center;background:rgba(0,0,0,0.25);opacity:0.3;transition:all 0.45s';
                d.innerHTML = '<div style="font-size:20px">' + t.icon + '</div><div style="font-family:var(--mono);font-size:11px;color:' + t.c + ';margin-top:3px">' + t.name + '</div><div style="font-size:9px;color:var(--text-muted);margin-top:2px">' + t.desc + '</div>';
                box.appendChild(d);
            });
        }
    }

    var keepItems = [
        { t: '"偏好 Vitest 而非 Jest"', type: 'feedback' },
        { t: '"认证用 JWT，因需支持移动端"', type: 'project' },
        { t: '"监控在 Grafana/d/abc"', type: 'reference' }
    ];
    var dropItems = [
        '项目文件列表 → ls 可得',
        'API 端点列表 → 读路由可得',
        'Git 历史 → git log 权威'
    ];

    State.setTimeout(function () {
        explain('① 闭合枚举：MEMORY_TYPES 只有四种，type 字段严格校验 —— 约束即自由，换来一致性推理', 'info');
        codeHL([3, 4]);
        ['user', 'feedback', 'project', 'reference'].forEach(function (id, i) {
            State.setTimeout(function () {
                var el = $('mt-t-' + id);
                if (el) { el.style.opacity = '1'; el.style.boxShadow = '0 0 10px rgba(0,229,255,0.2)'; }
            }, i * 280);
        });
    }, 600);

    State.setTimeout(function () {
        explain('② 四种类型语义：user(谁)/feedback(做法对错)/project(为什么)/reference(去哪找)', 'info');
        codeHL([7, 12]);
    }, 2200);

    State.setTimeout(function () {
        explain('③ 应保存的：人的偏好、决策背景、外部链接 —— 这些存在于人脑或外部系统，无法读代码得到', 'info');
        codeHL([24, 26]);
        keepItems.forEach(function (it, i) {
            State.setTimeout(function () {
                var box = $('mt-keep');
                if (box) {
                    var d = document.createElement('div');
                    d.style.cssText = 'padding:6px 8px;border:1px solid var(--green);border-radius:6px;font-size:9px;color:var(--green);background:rgba(34,197,94,0.08)';
                    d.innerHTML = it.t + ' <span style="color:var(--text-muted)">[' + it.type + ']</span>';
                    box.appendChild(d);
                }
                var tEl = $('mt-t-' + it.type);
                if (tEl) flyBall(tEl, { dir: 'r2l', label: '存', color: 'var(--green)', dur: '0.6s' });
            }, i * 500);
        });
    }, 3700);

    State.setTimeout(function () {
        explain('④ 明确排除（WHAT_NOT_TO_SAVE）：代码模式/架构/路径/Git 历史 —— 可推导 ⇒ 记忆价值≈0', 'warn');
        codeHL([15, 21]);
        dropItems.forEach(function (txt, i) {
            State.setTimeout(function () {
                var box = $('mt-drop');
                if (box) {
                    var d = document.createElement('div');
                    d.style.cssText = 'padding:6px 8px;border:1px dashed var(--red);border-radius:6px;font-size:9px;color:var(--red);background:rgba(239,68,68,0.06);text-decoration:line-through';
                    d.textContent = txt;
                    box.appendChild(d);
                }
            }, i * 450);
        });
    }, 5500);

    State.setTimeout(function () {
        explain('✓ 工作记忆(上下文)管当下，长期记忆(memdir)只沉淀不可推导的知识 —— shouldSave 双重把关', 'success');
        codeHL([23, 25]);
        State.setRunning(mod, false);
    }, 7400);
};

/* ═══════════════════════ 006 记忆文件格式 ═══════════════════════ */
S.memoryFormat = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📝 记忆文件格式 =====', 'info');
    explain('每条记忆是带 frontmatter 的独立 Markdown 文件，MEMORY.md 充当索引，双重容量保护', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;gap:12px;align-items:flex-start">
                    <div style="flex:1.1">
                        <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:5px">📄 MEMORY.md（索引，自动入上下文）</div>
                        <div id="mf-index" style="font-family:var(--mono);font-size:9px;color:var(--text-dim);background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;min-height:80px;transition:all 0.5s"></div>
                        <div id="mf-cap" style="margin-top:6px;font-size:9px;color:var(--text-muted)">容量: <span id="mf-lines">0</span>/200 行 · <span id="mf-bytes">0</span>/25KB</div>
                    </div>
                    <div style="flex:1">
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:5px">🗂️ memdir/ 记忆文件</div>
                        <div id="mf-files" style="display:flex;flex-direction:column;gap:5px"></div>
                    </div>
                </div>
                <div id="mf-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:10px;color:var(--text-dim);text-align:center">等待写入记忆…</div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 容量常量：ENTRYPOINT_NAME=MEMORY.md，行上限 200、字节上限 25KB', 'info');
        codeHL([2, 4]);
        if ($('mf-index')) $('mf-index').innerHTML = '<span style="color:var(--text-muted)">（空）保存新记忆后会出现在这里</span>';
    }, 600);

    State.setTimeout(function () {
        explain('② 每条记忆是独立 .md 文件，YAML frontmatter 含 name / description / type 三字段', 'info');
        codeHL([6, 11]);
        var box = $('mf-files');
        if (box) {
            var d = document.createElement('div');
            d.id = 'mf-file-0';
            d.style.cssText = 'border:1px solid var(--blue);border-radius:6px;padding:7px;font-family:var(--mono);font-size:8px;color:var(--text-dim);background:rgba(0,229,255,0.06)';
            d.innerHTML = '<span style="color:var(--text-muted)">feedback_lint.md</span><br>---<br>name: pre-commit-lint<br>description: 提交前必须 lint<br>type: <span style="color:var(--pink)">feedback</span><br>---';
            box.appendChild(d);
            flyBall(box, { dir: 'r2l', label: 'write', color: 'var(--blue)', dur: '0.6s' });
        }
    }, 2100);

    State.setTimeout(function () {
        explain('③ 双步保存法 Step 1：先把记忆正文写到独立文件（语义按主题组织，不按时间）', 'info');
        codeHL([13, 16]);
        var box = $('mf-files');
        if (box) {
            ['project_auth.md → type: project', 'user_profile.md → type: user'].forEach(function (t) {
                var d = document.createElement('div');
                d.style.cssText = 'border:1px solid var(--border);border-radius:6px;padding:6px;font-family:var(--mono);font-size:8px;color:var(--text-dim);background:rgba(0,0,0,0.25)';
                d.textContent = t;
                box.appendChild(d);
            });
        }
    }, 3700);

    State.setTimeout(function () {
        explain('④ Step 2：在 MEMORY.md 追加一行索引 [Title](file.md) — 一行钩子，绝不写正文进索引', 'info');
        codeHL([16, 18]);
        if ($('mf-index')) {
            $('mf-index').innerHTML = '- [Pre-commit Lint](feedback_lint.md) — 提交前必须 lint<br>- [Auth=JWT](project_auth.md) — 为支持移动端<br>- [User Profile](user_profile.md) — 资深 Go 开发者';
            $('mf-index').style.borderColor = 'var(--purple)';
        }
        if ($('mf-lines')) $('mf-lines').textContent = '3';
        if ($('mf-bytes')) $('mf-bytes').textContent = '0.2';
    }, 5300);

    State.setTimeout(function () {
        explain('⑤ truncateEntrypointContent 双重容量保护：先按行截断(200)，再按字节截断(25KB)，超限追加警告', 'warn');
        codeHL([21, 30]);
        if ($('mf-cap')) $('mf-cap').style.color = 'var(--yellow)';
        if ($('mf-status')) $('mf-status').innerHTML = '行/字节任一超限即截断 → 保证 MEMORY.md 永远是「快速浏览」工具，不撑爆 prompt';
    }, 6900);

    State.setTimeout(function () {
        explain('✓ 文件化记忆可读可 Git 可调试；记忆路径校验复用配置安全策略，projectSettings 同样被排除', 'success');
        codeHL([30, 31]);
        State.setRunning(mod, false);
    }, 8400);
};

/* ═══════════════════════ 007 自动记忆提取(Fork) ═══════════════════════ */
S.memoryExtraction = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🍴 自动记忆提取(Fork) =====', 'info');
    explain('对话结束时后台 Fork 子 agent 提取关键事实，节流计数器控制频率，互斥避免重复', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
                    <div id="me-main" style="flex:1;padding:10px;border:1px solid var(--blue);border-radius:8px;background:rgba(0,229,255,0.06);text-align:center;transition:all 0.5s">
                        <div style="font-size:18px">🧠</div><div style="font-size:10px;color:var(--blue);margin-top:2px">主对话 Agent</div>
                        <div id="me-main-st" style="font-size:9px;color:var(--text-muted);margin-top:3px">对话进行中…</div>
                    </div>
                    <div id="me-fork-pipe" style="position:relative;width:70px;height:30px;background:rgba(0,0,0,0.3);border-radius:4px"></div>
                    <div id="me-fork" style="flex:1;padding:10px;border:1px dashed var(--border);border-radius:8px;background:rgba(0,0,0,0.25);text-align:center;opacity:0.3;transition:all 0.5s">
                        <div style="font-size:18px">🍴</div><div style="font-size:10px;color:var(--text-dim);margin-top:2px">后台 Fork 子 agent</div>
                        <div id="me-fork-st" style="font-size:9px;color:var(--text-muted);margin-top:3px">未启动</div>
                    </div>
                </div>
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
                    <span style="font-size:10px;color:var(--text-dim)">节流计数器</span>
                    <div id="me-throttle" style="flex:1;display:flex;gap:4px"></div>
                </div>
                <div id="me-status" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:10px;color:var(--text-dim);text-align:center">等待对话结束…</div>
            </div>`;
        var box = $('me-throttle');
        if (box) {
            for (var i = 0; i < 3; i++) {
                var d = document.createElement('div');
                d.id = 'me-tk-' + i;
                d.style.cssText = 'flex:1;height:10px;border-radius:5px;background:rgba(255,255,255,0.08);transition:all 0.4s';
                box.appendChild(d);
            }
        }
    }

    State.setTimeout(function () {
        explain('① 触发时机：每次完整查询循环结束（模型给出最终回复且无 tool_use）由 handleStopHooks 触发', 'info');
        codeHL([2, 3]);
        if ($('me-main-st')) $('me-main-st').textContent = '对话结束（无 tool_use）';
    }, 600);

    State.setTimeout(function () {
        explain('② 互斥检查：若主 Agent 本轮已主动写记忆 → 后台直接跳过，避免同一信息重复沉淀', 'warn');
        codeHL([5, 9]);
        if ($('me-status')) $('me-status').innerHTML = '本轮主 Agent 未主动保存 → <span style="color:var(--green)">继续，进入节流判定</span>';
    }, 2100);

    State.setTimeout(function () {
        explain('③ 节流：攒够 N 个有效轮次才提取一次，平衡成本与价值；尾随提取(trailing)跳过节流', 'info');
        codeHL([13, 17]);
        [0, 1, 2].forEach(function (i) {
            State.setTimeout(function () {
                var el = $('me-tk-' + i);
                if (el) el.style.background = 'var(--yellow)';
                if ($('me-status')) $('me-status').innerHTML = '节流计数器累积 ' + (i + 1) + '/3…';
            }, i * 450);
        });
    }, 3600);

    State.setTimeout(function () {
        explain('④ 阈值达成：Fork 后台子 agent —— 完美分叉主对话，预注入记忆目录清单省去一轮 ls', 'info');
        codeHL([20, 22]);
        if ($('me-fork')) { $('me-fork').style.opacity = '1'; $('me-fork').style.borderColor = 'var(--pink)'; $('me-fork').style.borderStyle = 'solid'; $('me-fork').style.background = 'rgba(236,72,153,0.08)'; }
        if ($('me-fork-st')) $('me-fork-st').textContent = '已分叉，后台运行';
        if ($('me-fork-pipe')) flyBall($('me-fork-pipe'), { dir: 'l2r', label: 'fork', color: 'var(--pink)', dur: '0.9s' });
    }, 5300);

    State.setTimeout(function () {
        explain('⑤ 后台 agent 分析近期对话 → 提取关键事实 → 写记忆文件 → 更新 MEMORY.md 索引', 'info');
        codeHL([23, 26]);
        if ($('me-fork-st')) $('me-fork-st').innerHTML = '<span style="color:var(--green)">已提取 2 条 → 写入 memdir</span>';
        if ($('me-status')) $('me-status').innerHTML = '工具权限白名单：Read/Grep/Glob 不限、Bash 仅只读、Edit/Write 仅限记忆目录';
    }, 6900);

    State.setTimeout(function () {
        explain('✓ 后台提取不阻塞主对话、独立 token 预算、失败不影响主流程 —— 用户体验是第一考量', 'success');
        codeHL([30, 33]);
        State.setRunning(mod, false);
    }, 8400);
};

/* ═══════════════════════ 008 缓存感知的记忆架构 ═══════════════════════ */
S.cacheAwareMemory = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== ⚡ 缓存感知的记忆架构 =====', 'info');
    explain('记忆提取继承父级已渲染的系统提示，命中 API 提示缓存，只为输出 token 付费', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;gap:10px;align-items:stretch;margin-bottom:12px">
                    <div id="cam-parent" style="flex:1;border:1px solid var(--blue);border-radius:8px;padding:8px;background:rgba(0,229,255,0.05)">
                        <div style="font-size:10px;color:var(--blue);font-weight:bold;margin-bottom:5px">🧠 主对话（父级）</div>
                        <div id="cam-p-sys" style="font-family:var(--mono);font-size:8px;color:var(--text-dim);background:rgba(0,0,0,0.3);border-radius:4px;padding:5px;line-height:1.5">systemPrompt + tools<br>≈ 30K tokens<br>messageHistory ≈ 50K</div>
                    </div>
                    <div id="cam-fork" style="flex:1;border:1px dashed var(--border);border-radius:8px;padding:8px;background:rgba(0,0,0,0.25);opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--pink);font-weight:bold;margin-bottom:5px">🍴 提取 Fork（子级）</div>
                        <div id="cam-f-sys" style="font-family:var(--mono);font-size:8px;color:var(--text-muted);background:rgba(0,0,0,0.3);border-radius:4px;padding:5px;line-height:1.5;min-height:46px">等待继承前缀…</div>
                    </div>
                </div>
                <div id="cam-bar" style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
                    <span style="font-size:10px;color:var(--text-dim);min-width:60px">本次成本</span>
                    <div style="flex:1;height:18px;background:rgba(255,255,255,0.06);border-radius:9px;overflow:hidden;position:relative">
                        <div id="cam-cost" style="height:100%;width:100%;background:linear-gradient(90deg,var(--red),var(--yellow));border-radius:9px;transition:width 0.8s"></div>
                        <div id="cam-cost-txt" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:9px;color:#000;font-weight:bold">$0.24</div>
                    </div>
                </div>
                <div id="cam-status" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:10px;color:var(--text-dim);text-align:center">等待 Fork…</div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 提示缓存原理：两次请求若「前缀相同」，API 复用已算 KV cache，省延迟省钱', 'info');
        codeHL([2, 3]);
        if ($('cam-parent')) $('cam-parent').style.boxShadow = '0 0 12px rgba(0,229,255,0.3)';
    }, 600);

    State.setTimeout(function () {
        explain('② CacheSafeParams 从父对话提取共享参数：systemPrompt / userContext / messageHistory…', 'info');
        codeHL([6, 12]);
        if ($('cam-fork')) { $('cam-fork').style.opacity = '1'; $('cam-fork').style.borderColor = 'var(--pink)'; $('cam-fork').style.borderStyle = 'solid'; }
        if ($('cam-f-sys')) $('cam-f-sys').innerHTML = '继承父级前缀…';
        if ($('cam-parent')) flyBall($('cam-parent'), { dir: 'l2r', label: '前缀', color: 'var(--green)', dur: '0.9s' });
    }, 2100);

    State.setTimeout(function () {
        explain('③ 子级请求前缀与主对话「逐字节相同」→ 命中缓存前缀，无需重新计算', 'warn');
        codeHL([14, 17]);
        if ($('cam-f-sys')) { $('cam-f-sys').innerHTML = '<span style="color:var(--green)">systemPrompt + tools（缓存命中 ✓）</span><br>仅新增 userPrompt'; }
        if ($('cam-status')) $('cam-status').innerHTML = '<span style="color:var(--green)">✓ 前缀逐字节一致 → prompt cache 命中</span>';
    }, 3600);

    State.setTimeout(function () {
        explain('④ 关键约束：工具列表是缓存 key 的一部分！Fork 必须用「相同工具列表」否则缓存失效', 'warn');
        codeHL([19, 22]);
        if ($('cam-fork')) $('cam-fork').style.boxShadow = '0 0 12px rgba(236,72,153,0.3)';
        if ($('cam-status')) $('cam-status').innerHTML = '差异化放在运行时 <span style="color:var(--purple)">canUseTool</span> 回调过滤 —— 接口一致，行为可变';
    }, 5300);

    State.setTimeout(function () {
        explain('⑤ 成本对比：80K tokens 重发 $0.24 → 缓存命中仅 $0.008，只为输出 token 付费', 'info');
        codeHL([24, 27]);
        if ($('cam-cost')) { $('cam-cost').style.width = '4%'; $('cam-cost').style.background = 'linear-gradient(90deg,var(--green),var(--blue))'; }
        if ($('cam-cost-txt')) { $('cam-cost-txt').textContent = '$0.008'; $('cam-cost-txt').style.color = 'var(--text-dim)'; }
    }, 6900);

    State.setTimeout(function () {
        explain('✓ 缓存感知设计：复用父级前缀 + 工具列表一致，节省约 96.7% 成本，降低延迟', 'success');
        codeHL([28, 29]);
        State.setRunning(mod, false);
    }, 8400);
};

})(window.Simulators);
