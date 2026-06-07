/**
 * 模拟器集合 — API设计 + 构建块
 * api 模块 (3): apiDesignPrinciples / rpcMechanism / restApiFlow
 * blocks 模块 (4): loadBalancing / messageBroker / apiGateway / cdnDelivery
 */
(function(S) {

/* ═══════════════════════ api 模块 ═══════════════════════ */

S.apiDesignPrinciples = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🎯 API设计最佳实践 =====', 'info');
    explain('五大核心原则：封装、幂等性、分页、异步操作、版本管理', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:12px;font-weight:bold">📐 API设计五大原则</div>
                <div id="api-cards" style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:14px">
                    <div id="api-c0" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;opacity:0.2;transition:all 0.5s">
                        <div style="font-size:20px">📦</div><div style="font-size:10px;color:var(--text-dim);margin-top:4px">封装</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">隐藏内部实现</div>
                    </div>
                    <div id="api-c1" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;opacity:0.2;transition:all 0.5s">
                        <div style="font-size:20px">🔄</div><div style="font-size:10px;color:var(--text-dim);margin-top:4px">幂等性</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">多次调用=一次</div>
                    </div>
                    <div id="api-c2" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;opacity:0.2;transition:all 0.5s">
                        <div style="font-size:20px">📄</div><div style="font-size:10px;color:var(--text-dim);margin-top:4px">分页</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">大数据集分段</div>
                    </div>
                    <div id="api-c3" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;opacity:0.2;transition:all 0.5s">
                        <div style="font-size:20px">⏳</div><div style="font-size:10px;color:var(--text-dim);margin-top:4px">异步操作</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">长任务非阻塞</div>
                    </div>
                    <div id="api-c4" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;opacity:0.2;transition:all 0.5s">
                        <div style="font-size:20px">🏷️</div><div style="font-size:10px;color:var(--text-dim);margin-top:4px">版本管理</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">v1/v2共存</div>
                    </div>
                </div>
                <div id="api-demo" style="background:rgba(0,0,0,0.3);border-radius:8px;padding:10px;min-height:120px">
                    <div style="font-size:11px;color:var(--text-dim);text-align:center">等待原则卡片翻开...</div>
                </div>
            </div>`;
    }

    var colors = ['var(--blue)','var(--green)','var(--yellow)','var(--purple)','var(--red)'];

    function flipCard(i) {
        var el = $('api-c' + i);
        if (el) {
            el.style.opacity = '1';
            el.style.borderColor = colors[i];
            el.style.background = 'rgba(0,229,255,0.05)';
        }
    }

    // ═══════ 原则1: 封装 ═══════
    State.setTimeout(function() {
        flipCard(0);
        explain('① 📦 封装原则：API应隐藏实现细节，只暴露必要接口，内部重构不影响调用方', 'info');
        codeHL([10, 11]);
    }, 500);

    State.setTimeout(function() {
        explain('📦 封装演示：调用方只看到接口，看不到内部实现细节', 'warn');
        codeHL(11);
        if ($('api-demo')) {
            $('api-demo').innerHTML = `
                <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:8px">📦 封装演示 — 隐藏实现细节</div>
                <div style="display:flex;gap:10px;align-items:stretch">
                    <div style="flex:1;padding:8px;background:rgba(0,229,255,0.05);border:1px solid var(--blue);border-radius:6px">
                        <div style="font-size:10px;color:var(--blue);font-weight:bold;margin-bottom:6px">📱 调用方看到的</div>
                        <div style="font-family:var(--mono);font-size:10px;color:var(--green);line-height:1.6">
                            <div>POST /api/payments</div>
                            <div style="color:var(--text-dim)">{ amount: 100, to: "Bob" }</div>
                            <div style="margin-top:4px">→ 200 { status: "done" }</div>
                        </div>
                        <div style="margin-top:6px;font-size:9px;color:var(--text-muted)">✅ 简单、稳定、不需要知道内部逻辑</div>
                    </div>
                    <div style="display:flex;align-items:center;font-size:16px;color:var(--text-muted)">🔒</div>
                    <div id="api-enc-inner" style="flex:1.5;padding:8px;background:rgba(0,0,0,0.4);border:1px dashed var(--border);border-radius:6px;opacity:0.3;transition:all 0.8s">
                        <div style="font-size:10px;color:var(--red);font-weight:bold;margin-bottom:6px">🔧 内部实现（调用方看不见）</div>
                        <div style="font-family:var(--mono);font-size:9px;color:var(--text-dim);line-height:1.5">
                            <div>① 验证余额 → checkBalance()</div>
                            <div>② 风控审核 → riskCheck()</div>
                            <div>③ 扣减余额 → debit(from)</div>
                            <div>④ 增加余额 → credit(to)</div>
                            <div>⑤ 写入日志 → auditLog()</div>
                            <div>⑥ 发送通知 → notify()</div>
                        </div>
                        <div id="api-enc-refactor" style="margin-top:6px;font-size:9px;color:var(--yellow);display:none">⚡ 内部从MySQL换成PostgreSQL — 调用方无感知！</div>
                    </div>
                </div>`;
        }
    }, 1200);

    State.setTimeout(function() {
        if ($('api-enc-inner')) { $('api-enc-inner').style.opacity = '1'; $('api-enc-inner').style.borderColor = 'var(--red)'; }
        explain('🔧 内部实现包含6个步骤，但调用方只需要一次 POST 请求', 'info');
        codeHL(12);
    }, 2200);

    State.setTimeout(function() {
        if ($('api-enc-refactor')) $('api-enc-refactor').style.display = 'block';
        explain('✅ 封装的威力：内部数据库从MySQL换成PostgreSQL，API接口零改动，调用方完全无感', 'success');
        codeHL(13);
    }, 3500);

    // ═══════ 原则2: 幂等性 ═══════
    State.setTimeout(function() {
        flipCard(1);
        explain('② 🔄 幂等性：相同请求执行多次，效果与执行一次完全相同（如PUT更新）', 'info');
        codeHL([14, 16]);
    }, 4800);

    State.setTimeout(function() {
        explain('🔄 幂等性演示：发送3次相同的 PUT /users/1 请求...', 'warn');
        if ($('api-demo')) {
            $('api-demo').innerHTML = `
                <div style="font-size:11px;color:var(--green);font-weight:bold;margin-bottom:8px">🔄 幂等性演示 — PUT /users/1 {name:"Alice"}</div>
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
                    <div style="text-align:center;min-width:50px"><div style="font-size:18px">📱</div><div style="font-size:9px;color:var(--text-dim)">客户端</div></div>
                    <div id="api-idem-pipe" style="flex:1;position:relative;height:30px;background:rgba(0,0,0,0.3);border-radius:4px"></div>
                    <div style="text-align:center;min-width:50px"><div style="font-size:18px">🖥️</div><div style="font-size:9px;color:var(--text-dim)">服务端</div></div>
                </div>
                <div id="api-idem-log" style="font-family:var(--mono);font-size:10px;color:var(--text-dim);line-height:1.6"></div>
                <div id="api-idem-db" style="margin-top:6px;padding:6px;background:rgba(34,197,94,0.1);border-radius:4px;font-size:10px;color:var(--green);font-family:var(--mono)">DB状态: users[1] = {name: "原始值"}</div>`;
        }
    }, 5500);

    State.setTimeout(function() {
        flyBall($('api-idem-pipe'), { dir: 'l2r', label: 'PUT', color: 'var(--blue)', dur: '0.8s' });
        if ($('api-idem-log')) $('api-idem-log').innerHTML += '<div>→ 第1次 PUT /users/1 {name:"Alice"} ... 200 OK</div>';
        if ($('api-idem-db')) $('api-idem-db').textContent = 'DB状态: users[1] = {name: "Alice"} ✅';
    }, 6300);

    State.setTimeout(function() {
        flyBall($('api-idem-pipe'), { dir: 'l2r', label: 'PUT', color: 'var(--yellow)', dur: '0.8s' });
        if ($('api-idem-log')) $('api-idem-log').innerHTML += '<div>→ 第2次 PUT /users/1 {name:"Alice"} ... 200 OK（结果不变）</div>';
        if ($('api-idem-db')) $('api-idem-db').textContent = 'DB状态: users[1] = {name: "Alice"} ✅ (未改变)';
    }, 7300);

    State.setTimeout(function() {
        flyBall($('api-idem-pipe'), { dir: 'l2r', label: 'PUT', color: 'var(--green)', dur: '0.8s' });
        if ($('api-idem-log')) $('api-idem-log').innerHTML += '<div>→ 第3次 PUT /users/1 {name:"Alice"} ... 200 OK（结果仍不变）</div>';
        explain('✅ 三次请求结果完全一致 — 这就是幂等性：PUT/DELETE天然幂等，POST不幂等需通过请求ID去重', 'success');
        codeHL(17);
    }, 8300);

    // ═══════ 原则3: 分页 ═══════
    State.setTimeout(function() {
        flipCard(2);
        explain('③ 📄 分页：大数据集通过 offset/limit 或 cursor 分段返回，避免一次传输过多数据', 'info');
        codeHL([18, 20]);
    }, 9600);

    State.setTimeout(function() {
        explain('📄 分页演示：1000条数据，每页20条，共50页', 'warn');
        if ($('api-demo')) {
            $('api-demo').innerHTML = `
                <div style="font-size:11px;color:var(--yellow);font-weight:bold;margin-bottom:8px">📄 分页演示 — GET /users?page=N&size=20</div>
                <div id="api-page-grid" style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px"></div>
                <div id="api-page-resp" style="padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;font-family:var(--mono);font-size:10px;color:var(--text-dim)">等待请求...</div>
                <div style="margin-top:6px;display:flex;gap:8px;font-size:9px">
                    <div style="padding:4px 8px;background:rgba(239,68,68,0.1);border:1px solid var(--red);border-radius:4px;color:var(--red)">❌ 无分页: GET /users → 返回全部1000条 (500KB)</div>
                    <div style="padding:4px 8px;background:rgba(34,197,94,0.1);border:1px solid var(--green);border-radius:4px;color:var(--green)">✅ 分页: GET /users?page=1&size=20 → 20条 (10KB)</div>
                </div>`;
        }
        var grid = $('api-page-grid');
        if (grid) {
            for (var p = 1; p <= 10; p++) {
                var d = document.createElement('div');
                d.id = 'api-pg-' + p;
                d.style.cssText = 'padding:4px 8px;background:rgba(255,255,255,0.05);border:1px solid var(--border);border-radius:4px;font-size:10px;color:var(--text-muted);transition:all 0.3s';
                d.textContent = '第' + p + '页';
                grid.appendChild(d);
            }
        }
    }, 10300);

    State.setTimeout(function() {
        for (var i = 1; i <= 3; i++) {
            (function(idx) {
                State.setTimeout(function() {
                    var pg = $('api-pg-' + idx);
                    if (pg) { pg.style.borderColor = 'var(--yellow)'; pg.style.color = 'var(--yellow)'; pg.style.background = 'rgba(234,179,8,0.15)'; }
                    if ($('api-page-resp')) $('api-page-resp').innerHTML = '{ "page": ' + idx + ', "size": 20, "total": 1000, "data": [...20条记录...], "next": "/users?page=' + (idx+1) + '" }';
                }, (idx - 1) * 500);
            })(i);
        }
        explain('✅ 分页避免一次返回全部1000条记录，降低带宽50倍、内存和解析压力', 'success');
        codeHL(20);
    }, 11200);

    // ═══════ 原则4: 异步操作 ═══════
    State.setTimeout(function() {
        flipCard(3);
        explain('④ ⏳ 异步操作：耗时任务立即返回 202 Accepted + 轮询地址，客户端不阻塞等待', 'info');
        codeHL([21, 23]);
    }, 12800);

    State.setTimeout(function() {
        explain('⏳ 异步演示：生成报表需要60秒，不能让客户端干等', 'warn');
        if ($('api-demo')) {
            $('api-demo').innerHTML = `
                <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:8px">⏳ 异步操作演示 — POST /reports/generate</div>
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
                    <div style="text-align:center;min-width:50px"><div style="font-size:18px">📱</div><div style="font-size:9px;color:var(--text-dim)">客户端</div></div>
                    <div id="api-async-pipe" style="flex:1;position:relative;height:30px;background:rgba(0,0,0,0.3);border-radius:4px"></div>
                    <div style="text-align:center;min-width:50px"><div style="font-size:18px">🖥️</div><div style="font-size:9px;color:var(--text-dim)">服务端</div></div>
                </div>
                <div id="api-async-log" style="font-family:var(--mono);font-size:10px;color:var(--text-dim);line-height:1.8"></div>
                <div id="api-async-progress" style="margin-top:6px;height:18px;background:rgba(255,255,255,0.05);border-radius:9px;overflow:hidden;position:relative">
                    <div id="api-async-bar" style="height:100%;width:0%;background:linear-gradient(90deg,var(--purple),var(--blue));border-radius:9px;transition:width 0.5s"></div>
                    <div id="api-async-pct" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:9px;color:var(--text-dim)">报表生成进度</div>
                </div>`;
        }
    }, 13500);

    State.setTimeout(function() {
        flyBall($('api-async-pipe'), { dir: 'l2r', label: 'POST', color: 'var(--purple)', dur: '0.8s' });
        if ($('api-async-log')) $('api-async-log').innerHTML = '<div>→ POST /reports/generate {type:"annual"}</div>';
    }, 14300);

    State.setTimeout(function() {
        flyBall($('api-async-pipe'), { dir: 'r2l', label: '202', color: 'var(--yellow)', dur: '0.6s' });
        if ($('api-async-log')) $('api-async-log').innerHTML += '<div style="color:var(--yellow)">← 202 Accepted { taskId: "rpt-42", poll: "/reports/status/rpt-42" }</div>';
        explain('📤 服务端立即返回 202（已接受），客户端不阻塞，可以做其他事', 'info');
        if ($('api-async-bar')) $('api-async-bar').style.width = '10%';
        if ($('api-async-pct')) $('api-async-pct').textContent = '10%';
    }, 15300);

    State.setTimeout(function() {
        flyBall($('api-async-pipe'), { dir: 'l2r', label: 'POLL', color: 'var(--blue)', dur: '0.5s' });
        if ($('api-async-log')) $('api-async-log').innerHTML += '<div>→ GET /reports/status/rpt-42</div>';
        State.setTimeout(function() {
            flyBall($('api-async-pipe'), { dir: 'r2l', label: '200', color: 'var(--blue)', dur: '0.5s' });
            if ($('api-async-log')) $('api-async-log').innerHTML += '<div>← 200 { status: "processing", progress: 40% }</div>';
            if ($('api-async-bar')) $('api-async-bar').style.width = '40%';
            if ($('api-async-pct')) $('api-async-pct').textContent = '40%';
        }, 500);
    }, 16500);

    State.setTimeout(function() {
        flyBall($('api-async-pipe'), { dir: 'l2r', label: 'POLL', color: 'var(--blue)', dur: '0.5s' });
        State.setTimeout(function() {
            flyBall($('api-async-pipe'), { dir: 'r2l', label: '200', color: 'var(--green)', dur: '0.5s' });
            if ($('api-async-log')) $('api-async-log').innerHTML += '<div style="color:var(--green)">← 200 { status: "done", url: "/reports/download/rpt-42" } ✅</div>';
            if ($('api-async-bar')) $('api-async-bar').style.width = '100%';
            if ($('api-async-pct')) $('api-async-pct').textContent = '100% ✅';
            if ($('api-async-bar')) $('api-async-bar').style.background = 'linear-gradient(90deg,var(--green),var(--blue))';
        }, 500);
        explain('✅ 异步模式：提交→202立即返回→轮询进度→完成后下载。客户端永远不会因长任务卡死', 'success');
    }, 18000);

    // ═══════ 原则5: 版本管理 ═══════
    State.setTimeout(function() {
        flipCard(4);
        explain('⑤ 🏷️ 版本管理：通过 /v1/ /v2/ 前缀或 Header 实现多版本共存，保障向后兼容', 'info');
        codeHL([24, 26]);
    }, 19800);

    State.setTimeout(function() {
        explain('🏷️ 版本演示：v1返回基础字段，v2新增扩展字段，两版本同时在线', 'warn');
        if ($('api-demo')) {
            $('api-demo').innerHTML = `
                <div style="font-size:11px;color:var(--red);font-weight:bold;margin-bottom:8px">🏷️ 版本管理演示 — /v1/ 与 /v2/ 共存</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:8px">
                    <div id="api-ver-v1" style="padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--text-muted);font-weight:bold;margin-bottom:4px">📟 v1 (旧版客户端使用)</div>
                        <div style="font-family:var(--mono);font-size:9px;color:var(--text-dim);line-height:1.5">
                            <div>GET /v1/users/1</div>
                            <div style="margin-top:4px">→ { id: 1, name: "Alice" }</div>
                        </div>
                    </div>
                    <div id="api-ver-v2" style="padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--text-muted);font-weight:bold;margin-bottom:4px">🆕 v2 (新版客户端使用)</div>
                        <div style="font-family:var(--mono);font-size:9px;color:var(--text-dim);line-height:1.5">
                            <div>GET /v2/users/1</div>
                            <div style="margin-top:4px">→ { id: 1, name: "Alice",</div>
                            <div>&nbsp;&nbsp;email: "a@x.com",</div>
                            <div>&nbsp;&nbsp;avatar: "..." }</div>
                        </div>
                    </div>
                </div>
                <div id="api-ver-clients" style="display:flex;gap:8px;font-size:9px">
                    <div id="api-ver-old" style="flex:1;padding:6px;background:rgba(234,179,8,0.05);border:1px solid var(--border);border-radius:4px;text-align:center;color:var(--text-muted);transition:all 0.5s">📱 旧版 App v3.0 → 调用 /v1/</div>
                    <div id="api-ver-new" style="flex:1;padding:6px;background:rgba(34,197,94,0.05);border:1px solid var(--border);border-radius:4px;text-align:center;color:var(--text-muted);transition:all 0.5s">📱 新版 App v4.0 → 调用 /v2/</div>
                </div>
                <div id="api-ver-status" style="margin-top:6px;font-size:9px;color:var(--text-muted);text-align:center"></div>`;
        }
    }, 20500);

    State.setTimeout(function() {
        if ($('api-ver-v1')) { $('api-ver-v1').style.borderColor = 'var(--yellow)'; $('api-ver-v1').style.background = 'rgba(234,179,8,0.08)'; }
        if ($('api-ver-old')) { $('api-ver-old').style.borderColor = 'var(--yellow)'; $('api-ver-old').style.color = 'var(--yellow)'; }
        explain('📟 旧版客户端继续使用 /v1/ — 接口不变，功能正常', 'info');
    }, 21500);

    State.setTimeout(function() {
        if ($('api-ver-v2')) { $('api-ver-v2').style.borderColor = 'var(--green)'; $('api-ver-v2').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('api-ver-new')) { $('api-ver-new').style.borderColor = 'var(--green)'; $('api-ver-new').style.color = 'var(--green)'; }
        explain('🆕 新版客户端使用 /v2/ — 获得email和avatar等新字段', 'info');
    }, 22500);

    State.setTimeout(function() {
        if ($('api-ver-status')) $('api-ver-status').innerHTML = '✅ 两个版本同时运行 → 旧客户端不被强制升级 → 渐进式迁移 → 最终废弃v1';
        explain('🏷️ 版本策略：URL路径版本(/v1/) 最直观 | Header版本(Accept: v2) 更RESTful', 'info');
    }, 23500);

    State.setTimeout(function() {
        explain('✅ API设计五大原则全部演示完成：', 'success');
        explain('📦 封装 → 隐藏实现，内部重构零影响', 'success');
        explain('🔄 幂等 → 重试安全，PUT/DELETE天然幂等', 'success');
        explain('📄 分页 → 降低带宽50倍，cursor优于offset', 'success');
        explain('⏳ 异步 → 202+轮询，长任务不阻塞', 'success');
        explain('🏷️ 版本 → v1/v2共存，渐进式迁移', 'success');
        State.setRunning('api', false);
    }, 25000);
};


S.rpcMechanism = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📡 RPC 远程过程调用 =====', 'info');
    explain('RPC让远程调用看起来像本地函数调用，通过IDL定义接口、自动生成Stub代码', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:12px;font-weight:bold">📡 RPC 调用链路</div>
                <div style="display:flex;align-items:center;gap:6px;font-size:10px;margin-bottom:12px">
                    <div id="rpc-client" style="text-align:center;min-width:65px;padding:8px;background:rgba(0,229,255,0.08);border:1px solid var(--blue);border-radius:8px;transition:all 0.4s">
                        <div style="font-size:20px">💻</div><div style="color:var(--blue)">客户端代码</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">result = getUser(1)</div>
                    </div>
                    <div style="color:var(--text-muted)">→</div>
                    <div id="rpc-cstub" style="text-align:center;min-width:65px;padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;transition:all 0.4s">
                        <div style="font-size:20px">📋</div><div style="color:var(--text-dim)">Client Stub</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">序列化参数</div>
                    </div>
                    <div id="rpc-net" style="flex:1;position:relative;height:40px;background:rgba(0,0,0,0.3);border-radius:4px;min-width:80px">
                        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:9px;color:var(--text-muted)">🌐 网络传输</div>
                    </div>
                    <div id="rpc-sstub" style="text-align:center;min-width:65px;padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;transition:all 0.4s">
                        <div style="font-size:20px">📋</div><div style="color:var(--text-dim)">Server Stub</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">反序列化</div>
                    </div>
                    <div style="color:var(--text-muted)">→</div>
                    <div id="rpc-server" style="text-align:center;min-width:65px;padding:8px;background:rgba(168,85,247,0.08);border:1px solid var(--purple);border-radius:8px;transition:all 0.4s">
                        <div style="font-size:20px">🖥️</div><div style="color:var(--purple)">服务端实现</div>
                        <div style="font-size:9px;color:var(--text-muted);margin-top:2px">getUserImpl()</div>
                    </div>
                </div>
                <div id="rpc-idl" style="background:rgba(0,0,0,0.3);border-radius:8px;padding:10px;margin-bottom:10px">
                    <div style="font-size:11px;color:var(--yellow);font-weight:bold;margin-bottom:6px">📝 IDL 接口定义</div>
                    <div style="font-family:var(--mono);font-size:10px;color:var(--text-dim);line-height:1.6">等待演示开始...</div>
                </div>
                <div id="rpc-status" style="padding:6px;background:rgba(0,0,0,0.2);border-radius:4px;font-size:10px;color:var(--text-dim);text-align:center">准备中...</div>
            </div>`;
    }

    State.setTimeout(function() {
        explain('① 📝 IDL定义接口：使用Protocol Buffers / Thrift定义服务接口和数据结构', 'info');
        codeHL([4, 12]);
        if ($('rpc-idl')) {
            $('rpc-idl').innerHTML = `
                <div style="font-size:11px;color:var(--yellow);font-weight:bold;margin-bottom:6px">📝 IDL 接口定义 (Protocol Buffers)</div>
                <pre style="font-family:var(--mono);font-size:10px;color:var(--green);line-height:1.6;margin:0">service UserService {
  rpc GetUser(UserRequest) returns (UserResponse);
}
message UserRequest  { int32 id = 1; }
message UserResponse { string name = 1; int32 age = 2; }</pre>`;
        }
        if ($('rpc-status')) $('rpc-status').textContent = '📝 IDL定义完成，准备生成Stub代码...';
    }, 600);

    State.setTimeout(function() {
        explain('② ⚙️ 代码生成：IDL编译器自动生成客户端和服务端的Stub代码', 'info');
        codeHL([14, 16]);
        if ($('rpc-cstub')) { $('rpc-cstub').style.borderColor = 'var(--green)'; $('rpc-cstub').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('rpc-sstub')) { $('rpc-sstub').style.borderColor = 'var(--green)'; $('rpc-sstub').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('rpc-status')) $('rpc-status').innerHTML = '⚙️ <span style="color:var(--green)">protoc --generate → client_stub.py + server_stub.py</span>';
    }, 2000);

    State.setTimeout(function() {
        explain('③ 📤 客户端调用：代码调用 getUser(1)，Client Stub 将参数序列化为二进制', 'info');
        codeHL([19, 20]);
        if ($('rpc-client')) $('rpc-client').style.boxShadow = '0 0 15px rgba(0,229,255,0.4)';
        if ($('rpc-cstub')) $('rpc-cstub').style.boxShadow = '0 0 15px rgba(34,197,94,0.4)';
        if ($('rpc-status')) $('rpc-status').textContent = '📤 序列化: getUser(1) → \\x08\\x01 (二进制)';
    }, 3500);

    State.setTimeout(function() {
        explain('④ 🌐 网络传输：序列化后的数据通过TCP/HTTP2发送到服务端', 'warn');
        codeHL(21);
        flyBall($('rpc-net'), { dir: 'l2r', label: 'REQ', color: 'var(--blue)', dur: '1s' });
        if ($('rpc-status')) $('rpc-status').textContent = '🌐 通过 HTTP/2 传输二进制数据...';
    }, 5000);

    State.setTimeout(function() {
        explain('⑤ 📥 服务端处理：Server Stub 反序列化参数，调用实际的 getUserImpl() 方法', 'info');
        codeHL(22);
        if ($('rpc-sstub')) $('rpc-sstub').style.boxShadow = '0 0 15px rgba(34,197,94,0.4)';
        if ($('rpc-server')) $('rpc-server').style.boxShadow = '0 0 15px rgba(168,85,247,0.4)';
        if ($('rpc-status')) $('rpc-status').textContent = '📥 反序列化 → getUserImpl(id=1) 执行中...';
    }, 6500);

    State.setTimeout(function() {
        explain('⑥ 📤 返回结果：响应沿原路径返回，Client Stub 反序列化为本地对象', 'info');
        codeHL(23);
        flyBall($('rpc-net'), { dir: 'r2l', label: 'RES', color: 'var(--green)', dur: '1s' });
        if ($('rpc-status')) $('rpc-status').innerHTML = '📤 返回: {name: "Alice", age: 25} → <span style="color:var(--green)">客户端收到本地对象</span>';
    }, 8000);

    State.setTimeout(function() {
        if ($('rpc-client')) $('rpc-client').style.boxShadow = '0 0 20px rgba(34,197,94,0.5)';
        explain('🔑 关键洞察：开发者写 result = getUser(1) 就像调用本地函数，Stub代码隐藏了所有网络细节', 'warn');
        codeHL([18, 19]);
        explain('✅ RPC演示完成：IDL定义 → 自动生成Stub → 序列化 → 网络传输 → 反序列化 → 返回结果', 'success');
        State.setRunning('api', false);
    }, 9800);
};

S.restApiFlow = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🌐 REST API 架构风格 =====', 'info');
    explain('REST以资源为中心，通过HTTP方法操作资源，每个请求独立无状态', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:12px;font-weight:bold">🌐 REST API — 资源与方法</div>
                <div id="rest-uri" style="background:rgba(0,0,0,0.3);border-radius:8px;padding:10px;margin-bottom:10px">
                    <div style="font-size:11px;color:var(--yellow);font-weight:bold;margin-bottom:6px">📂 资源URI层级</div>
                    <div style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:10px">
                        <div id="rest-u0" style="padding:6px 8px;background:rgba(255,255,255,0.03);border-left:3px solid var(--border);border-radius:0 4px 4px 0;color:var(--text-muted);transition:all 0.4s">/users — 用户集合</div>
                        <div id="rest-u1" style="padding:6px 8px;margin-left:16px;background:rgba(255,255,255,0.03);border-left:3px solid var(--border);border-radius:0 4px 4px 0;color:var(--text-muted);transition:all 0.4s">/users/{id} — 单个用户</div>
                        <div id="rest-u2" style="padding:6px 8px;margin-left:32px;background:rgba(255,255,255,0.03);border-left:3px solid var(--border);border-radius:0 4px 4px 0;color:var(--text-muted);transition:all 0.4s">/users/{id}/posts — 用户的帖子</div>
                    </div>
                </div>
                <div id="rest-methods" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px">
                    <div id="rest-get" style="padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;text-align:center;transition:all 0.4s">
                        <div style="font-size:12px;font-weight:bold;color:var(--text-muted)">GET</div><div style="font-size:9px;color:var(--text-muted)">读取</div>
                    </div>
                    <div id="rest-post" style="padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;text-align:center;transition:all 0.4s">
                        <div style="font-size:12px;font-weight:bold;color:var(--text-muted)">POST</div><div style="font-size:9px;color:var(--text-muted)">创建</div>
                    </div>
                    <div id="rest-put" style="padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;text-align:center;transition:all 0.4s">
                        <div style="font-size:12px;font-weight:bold;color:var(--text-muted)">PUT</div><div style="font-size:9px;color:var(--text-muted)">更新</div>
                    </div>
                    <div id="rest-del" style="padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;text-align:center;transition:all 0.4s">
                        <div style="font-size:12px;font-weight:bold;color:var(--text-muted)">DELETE</div><div style="font-size:9px;color:var(--text-muted)">删除</div>
                    </div>
                </div>
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
                    <div style="text-align:center;min-width:45px"><div style="font-size:18px">📱</div><div style="font-size:9px;color:var(--text-dim)">Client</div></div>
                    <div id="rest-pipe" style="flex:1;position:relative;height:30px;background:rgba(0,0,0,0.3);border-radius:4px"></div>
                    <div style="text-align:center;min-width:45px"><div style="font-size:18px">🖥️</div><div style="font-size:9px;color:var(--text-dim)">Server</div></div>
                </div>
                <div id="rest-log" style="padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;font-family:var(--mono);font-size:10px;color:var(--text-dim);line-height:1.6;max-height:80px;overflow-y:auto">等待请求...</div>
            </div>`;
    }

    State.setTimeout(function() {
        explain('① 📂 资源URI层级：REST将一切视为资源，URI是资源的唯一地址', 'info');
        codeHL([11, 15]);
        if ($('rest-u0')) { $('rest-u0').style.borderLeftColor = 'var(--blue)'; $('rest-u0').style.color = 'var(--blue)'; }
        State.setTimeout(function() {
            if ($('rest-u1')) { $('rest-u1').style.borderLeftColor = 'var(--green)'; $('rest-u1').style.color = 'var(--green)'; }
        }, 400);
        State.setTimeout(function() {
            if ($('rest-u2')) { $('rest-u2').style.borderLeftColor = 'var(--yellow)'; $('rest-u2').style.color = 'var(--yellow)'; }
        }, 800);
    }, 500);

    State.setTimeout(function() {
        explain('② 📗 GET /users — 获取用户列表（安全、幂等、可缓存）', 'info');
        codeHL(18);
        if ($('rest-get')) { $('rest-get').style.borderColor = 'var(--green)'; $('rest-get').style.background = 'rgba(34,197,94,0.1)'; $('rest-get').querySelector('div').style.color = 'var(--green)'; }
        flyBall($('rest-pipe'), { dir: 'l2r', label: 'GET', color: 'var(--green)', dur: '0.8s' });
        if ($('rest-log')) $('rest-log').innerHTML = '<div>→ GET /users → 200 [{id:1,name:"Alice"},{id:2,name:"Bob"}]</div>';
    }, 2500);

    State.setTimeout(function() {
        explain('③ 📙 POST /users — 创建新用户（非幂等，每次创建新资源）', 'warn');
        codeHL(19);
        if ($('rest-post')) { $('rest-post').style.borderColor = 'var(--yellow)'; $('rest-post').style.background = 'rgba(234,179,8,0.1)'; $('rest-post').querySelector('div').style.color = 'var(--yellow)'; }
        flyBall($('rest-pipe'), { dir: 'l2r', label: 'POST', color: 'var(--yellow)', dur: '0.8s' });
        if ($('rest-log')) $('rest-log').innerHTML += '<div>→ POST /users {name:"Charlie"} → 201 Created {id:3}</div>';
    }, 4200);

    State.setTimeout(function() {
        explain('④ 📘 PUT /users/3 — 完整更新用户信息（幂等）', 'info');
        codeHL(20);
        if ($('rest-put')) { $('rest-put').style.borderColor = 'var(--blue)'; $('rest-put').style.background = 'rgba(0,229,255,0.1)'; $('rest-put').querySelector('div').style.color = 'var(--blue)'; }
        flyBall($('rest-pipe'), { dir: 'l2r', label: 'PUT', color: 'var(--blue)', dur: '0.8s' });
        if ($('rest-log')) $('rest-log').innerHTML += '<div>→ PUT /users/3 {name:"Charlie",age:25} → 200 OK</div>';
    }, 5800);

    State.setTimeout(function() {
        explain('⑤ 📕 DELETE /users/3 — 删除资源（幂等，删已删资源返回404）', 'error');
        codeHL(21);
        if ($('rest-del')) { $('rest-del').style.borderColor = 'var(--red)'; $('rest-del').style.background = 'rgba(239,68,68,0.1)'; $('rest-del').querySelector('div').style.color = 'var(--red)'; }
        flyBall($('rest-pipe'), { dir: 'l2r', label: 'DEL', color: 'var(--red)', dur: '0.8s' });
        if ($('rest-log')) $('rest-log').innerHTML += '<div>→ DELETE /users/3 → 204 No Content</div>';
    }, 7400);

    State.setTimeout(function() {
        explain('⑥ 🔓 无状态特性：每个请求包含所有必要信息，服务端不保存会话状态', 'warn');
        codeHL([24, 25]);
        flyBall($('rest-pipe'), { dir: 'l2r', label: 'GET', color: 'var(--green)', dur: '0.6s', top: '20%' });
        flyBall($('rest-pipe'), { dir: 'l2r', label: 'GET', color: 'var(--green)', dur: '0.8s', top: '70%' });
        if ($('rest-log')) $('rest-log').innerHTML += '<div style="color:var(--green)">→ 两个独立请求并行发送，互不影响（无状态）</div>';
    }, 9000);

    State.setTimeout(function() {
        explain('✅ REST核心：资源URI标识 + HTTP方法操作 + 无状态通信 + 统一接口', 'success');
        codeHL([23, 26]);
        State.setRunning('api', false);
    }, 10800);
};

/* ═══════════════════════ blocks 模块 ═══════════════════════ */

S.loadBalancing = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== ⚖️ DNS与负载均衡 =====', 'info');
    explain('负载均衡器在多台服务器间分配流量，提高吞吐量和可用性', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:12px;font-weight:bold">⚖️ 负载均衡 — Round Robin</div>
                <div style="display:flex;align-items:center;gap:10px;font-size:10px;margin-bottom:14px">
                    <div id="lb-client" style="text-align:center;min-width:60px;padding:8px;background:rgba(0,229,255,0.08);border:1px solid var(--blue);border-radius:8px">
                        <div style="font-size:22px">👥</div><div style="color:var(--blue)">客户端</div>
                    </div>
                    <div id="lb-pipe1" style="flex:1;position:relative;height:30px;background:rgba(0,0,0,0.3);border-radius:4px;min-width:50px">
                        <div style="position:absolute;top:-12px;left:50%;transform:translateX(-50%);font-size:9px;color:var(--text-muted)">请求</div>
                    </div>
                    <div id="lb-node" style="text-align:center;min-width:70px;padding:10px;background:rgba(234,179,8,0.08);border:2px solid var(--yellow);border-radius:10px;transition:all 0.4s">
                        <div style="font-size:22px">⚖️</div><div style="color:var(--yellow);font-weight:bold">LB</div>
                        <div style="font-size:9px;color:var(--text-muted)">负载均衡器</div>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:6px">
                        <div style="display:flex;align-items:center;gap:4px">
                            <div id="lb-pipe-s0" style="width:60px;position:relative;height:20px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                            <div id="lb-s0" style="padding:6px 10px;background:rgba(34,197,94,0.08);border:1px solid var(--green);border-radius:6px;transition:all 0.4s">
                                <span style="font-size:14px">🖥️</span><span style="font-size:9px;color:var(--green)"> S1</span>
                                <div style="height:3px;background:rgba(255,255,255,0.1);border-radius:2px;margin-top:3px;overflow:hidden"><div id="lb-s0-fill" style="height:100%;width:0%;background:var(--green);transition:width 0.3s"></div></div>
                            </div>
                        </div>
                        <div style="display:flex;align-items:center;gap:4px">
                            <div id="lb-pipe-s1" style="width:60px;position:relative;height:20px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                            <div id="lb-s1" style="padding:6px 10px;background:rgba(0,229,255,0.08);border:1px solid var(--blue);border-radius:6px;transition:all 0.4s">
                                <span style="font-size:14px">🖥️</span><span style="font-size:9px;color:var(--blue)"> S2</span>
                                <div style="height:3px;background:rgba(255,255,255,0.1);border-radius:2px;margin-top:3px;overflow:hidden"><div id="lb-s1-fill" style="height:100%;width:0%;background:var(--blue);transition:width 0.3s"></div></div>
                            </div>
                        </div>
                        <div style="display:flex;align-items:center;gap:4px">
                            <div id="lb-pipe-s2" style="width:60px;position:relative;height:20px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                            <div id="lb-s2" style="padding:6px 10px;background:rgba(168,85,247,0.08);border:1px solid var(--purple);border-radius:6px;transition:all 0.4s">
                                <span style="font-size:14px">🖥️</span><span style="font-size:9px;color:var(--purple)"> S3</span>
                                <div style="height:3px;background:rgba(255,255,255,0.1);border-radius:2px;margin-top:3px;overflow:hidden"><div id="lb-s2-fill" style="height:100%;width:0%;background:var(--purple);transition:width 0.3s"></div></div>
                            </div>
                        </div>
                    </div>
                </div>
                <div id="lb-gslb" style="background:rgba(0,0,0,0.3);border-radius:8px;padding:10px;display:none"></div>
                <div id="lb-status" style="padding:6px;background:rgba(0,0,0,0.2);border-radius:4px;font-size:10px;color:var(--text-dim);text-align:center">准备分发请求...</div>
            </div>`;
    }

    var srvColors = ['var(--green)', 'var(--blue)', 'var(--purple)'];
    var srvPipes = ['lb-pipe-s0', 'lb-pipe-s1', 'lb-pipe-s2'];
    var srvFills = ['lb-s0-fill', 'lb-s1-fill', 'lb-s2-fill'];
    var loads = [0, 0, 0];

    function dispatchReq(idx, reqNum) {
        flyBall($('lb-pipe1'), { dir: 'l2r', label: 'R' + reqNum, color: 'var(--yellow)', dur: '0.6s' });
        State.setTimeout(function() {
            if ($('lb-node')) $('lb-node').style.boxShadow = '0 0 15px rgba(234,179,8,0.5)';
            State.setTimeout(function() {
                if ($('lb-node')) $('lb-node').style.boxShadow = 'none';
            }, 300);
            flyBall($(srvPipes[idx]), { dir: 'l2r', label: 'R' + reqNum, color: srvColors[idx], dur: '0.5s' });
            loads[idx] += 33;
            if ($(srvFills[idx])) $(srvFills[idx]).style.width = Math.min(loads[idx], 100) + '%';
        }, 600);
    }

    State.setTimeout(function() {
        explain('① 请求 #1 到达LB → Round Robin → 分发到 S1', 'info');
        dispatchReq(0, 1);
        codeHL([4, 8]);
        if ($('lb-status')) $('lb-status').textContent = '⚖️ Round Robin: 请求#1 → S1';
    }, 600);

    State.setTimeout(function() {
        explain('② 请求 #2 到达LB → Round Robin → 分发到 S2', 'info');
        dispatchReq(1, 2);
        codeHL(7);
        if ($('lb-status')) $('lb-status').textContent = '⚖️ Round Robin: 请求#2 → S2';
    }, 2000);

    State.setTimeout(function() {
        explain('③ 请求 #3 到达LB → Round Robin → 分发到 S3', 'info');
        dispatchReq(2, 3);
        codeHL([9, 11]);
        if ($('lb-status')) $('lb-status').textContent = '⚖️ Round Robin: 请求#3 → S3';
    }, 3400);

    State.setTimeout(function() {
        explain('④ 请求 #4 到达LB → 回到 S1（循环分配）', 'info');
        dispatchReq(0, 4);
        codeHL([14, 18]);
        if ($('lb-status')) $('lb-status').textContent = '⚖️ Round Robin: 请求#4 → S1（循环回到起点）';
    }, 4800);

    State.setTimeout(function() {
        explain('🌍 GSLB（全球负载均衡）：基于地理位置将用户路由到最近的数据中心', 'warn');
        codeHL([24, 25]);
        if ($('lb-gslb')) {
            $('lb-gslb').style.display = 'block';
            $('lb-gslb').innerHTML = `
                <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:6px">🌍 GSLB — 全球负载均衡</div>
                <div style="display:flex;justify-content:space-around;font-size:10px">
                    <div style="text-align:center;padding:8px;background:rgba(0,229,255,0.05);border-radius:6px;border:1px solid var(--blue)">
                        <div style="font-size:16px">🇺🇸</div><div style="color:var(--blue)">北美 DC</div>
                        <div style="color:var(--text-muted)">延迟 20ms</div>
                    </div>
                    <div style="text-align:center;padding:8px;background:rgba(34,197,94,0.05);border-radius:6px;border:1px solid var(--green)">
                        <div style="font-size:16px">🇪🇺</div><div style="color:var(--green)">欧洲 DC</div>
                        <div style="color:var(--text-muted)">延迟 80ms</div>
                    </div>
                    <div style="text-align:center;padding:8px;background:rgba(168,85,247,0.05);border-radius:6px;border:1px solid var(--purple)">
                        <div style="font-size:16px">🇨🇳</div><div style="color:var(--purple)">亚太 DC</div>
                        <div style="color:var(--text-muted)">延迟 150ms</div>
                    </div>
                </div>
                <div style="text-align:center;margin-top:6px;font-size:9px;color:var(--text-muted)">用户自动路由到最近的数据中心</div>`;
        }
    }, 6500);

    State.setTimeout(function() {
        explain('✅ 负载均衡核心：Round Robin均匀分配 + GSLB就近路由 + 健康检查自动剔除故障节点', 'success');
        codeHL([12, 26]);
        State.setRunning('blocks', false);
    }, 8500);
};

S.messageBroker = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📨 消息代理 =====', 'info');
    explain('消息代理通过队列解耦生产者和消费者，实现异步通信和流量削峰', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:12px;font-weight:bold">📨 消息代理 — 队列与Pub/Sub</div>
                <div style="display:flex;align-items:center;gap:8px;font-size:10px;margin-bottom:14px">
                    <div id="mb-producer" style="text-align:center;min-width:60px;padding:8px;background:rgba(0,229,255,0.08);border:1px solid var(--blue);border-radius:8px">
                        <div style="font-size:20px">🏭</div><div style="color:var(--blue)">生产者</div>
                    </div>
                    <div id="mb-pipe-in" style="flex:1;position:relative;height:24px;background:rgba(0,0,0,0.3);border-radius:4px;min-width:40px"></div>
                    <div id="mb-queue" style="text-align:center;min-width:90px;padding:10px;background:rgba(234,179,8,0.08);border:2px solid var(--yellow);border-radius:10px">
                        <div style="font-size:18px">📬</div><div style="color:var(--yellow);font-weight:bold;font-size:11px">消息队列</div>
                        <div id="mb-q-items" style="display:flex;gap:2px;justify-content:center;margin-top:4px;min-height:14px"></div>
                    </div>
                    <div id="mb-pipe-out" style="flex:1;position:relative;height:24px;background:rgba(0,0,0,0.3);border-radius:4px;min-width:40px"></div>
                    <div id="mb-consumer" style="text-align:center;min-width:60px;padding:8px;background:rgba(34,197,94,0.08);border:1px solid var(--green);border-radius:8px">
                        <div style="font-size:20px">⚙️</div><div style="color:var(--green)">消费者</div>
                    </div>
                </div>
                <div id="mb-pubsub" style="background:rgba(0,0,0,0.3);border-radius:8px;padding:10px;display:none"></div>
                <div id="mb-status" style="padding:6px;background:rgba(0,0,0,0.2);border-radius:4px;font-size:10px;color:var(--text-dim);text-align:center;margin-top:8px">准备中...</div>
            </div>`;
    }

    var queueItems = [];

    function addToQueue(label) {
        queueItems.push(label);
        renderQueue();
    }

    function removeFromQueue() {
        if (queueItems.length > 0) queueItems.shift();
        renderQueue();
    }

    function renderQueue() {
        var container = $('mb-q-items');
        if (!container) return;
        container.innerHTML = '';
        queueItems.forEach(function(item) {
            var d = document.createElement('span');
            d.style.cssText = 'display:inline-block;padding:1px 4px;background:var(--yellow);color:#000;border-radius:2px;font-size:8px;font-weight:bold';
            d.textContent = item;
            container.appendChild(d);
        });
    }

    State.setTimeout(function() {
        explain('① 📤 生产者发送消息 M1 到队列', 'info');
        flyBall($('mb-pipe-in'), { dir: 'l2r', label: 'M1', color: 'var(--blue)', dur: '0.7s' });
        State.setTimeout(function() { addToQueue('M1'); }, 700);
        codeHL([4, 8]);
        if ($('mb-status')) $('mb-status').textContent = '📤 生产者发送 M1 → 消息入队';
    }, 600);

    State.setTimeout(function() {
        explain('② 📤 生产者连续发送 M2、M3（快速生产）', 'info');
        flyBall($('mb-pipe-in'), { dir: 'l2r', label: 'M2', color: 'var(--blue)', dur: '0.6s' });
        State.setTimeout(function() {
            addToQueue('M2');
            flyBall($('mb-pipe-in'), { dir: 'l2r', label: 'M3', color: 'var(--blue)', dur: '0.6s' });
            State.setTimeout(function() { addToQueue('M3'); }, 600);
        }, 600);
        if ($('mb-status')) $('mb-status').textContent = '📤 生产者快速投递 M2, M3 — 队列缓冲';
    }, 2000);

    State.setTimeout(function() {
        explain('③ 📥 消费者按自己的节奏从队列拉取 M1', 'info');
        removeFromQueue();
        flyBall($('mb-pipe-out'), { dir: 'l2r', label: 'M1', color: 'var(--green)', dur: '0.7s' });
        codeHL([15, 19]);
        if ($('mb-status')) $('mb-status').textContent = '📥 消费者拉取 M1 → 处理中...';
    }, 4000);

    State.setTimeout(function() {
        explain('④ ⏳ 异步解耦：生产者发完就走，不等消费者处理完', 'warn');
        codeHL([7, 8]);
        flyBall($('mb-pipe-in'), { dir: 'l2r', label: 'M4', color: 'var(--blue)', dur: '0.5s' });
        State.setTimeout(function() { addToQueue('M4'); }, 500);
        removeFromQueue();
        flyBall($('mb-pipe-out'), { dir: 'l2r', label: 'M2', color: 'var(--green)', dur: '0.7s' });
        if ($('mb-status')) $('mb-status').innerHTML = '⏳ 生产者继续发送M4 <span style="color:var(--yellow)">||</span> 消费者处理M2 — 完全异步';
    }, 5500);

    State.setTimeout(function() {
        explain('⑤ 🔀 流量削峰：突发流量被队列缓冲，消费者按能力消费', 'info');
        codeHL([11, 12]);
        for (var i = 5; i <= 8; i++) {
            (function(idx) {
                State.setTimeout(function() {
                    flyBall($('mb-pipe-in'), { dir: 'l2r', label: 'M' + idx, color: 'var(--purple)', dur: '0.4s' });
                    State.setTimeout(function() { addToQueue('M' + idx); }, 400);
                }, (idx - 5) * 200);
            })(i);
        }
        if ($('mb-status')) $('mb-status').textContent = '🔀 突发4条消息 → 全部入队缓冲，消费者不会崩溃';
    }, 7200);

    State.setTimeout(function() {
        explain('📢 Pub/Sub 模式：一条消息广播给所有订阅者', 'warn');
        codeHL([22, 26]);
        if ($('mb-pubsub')) {
            $('mb-pubsub').style.display = 'block';
            $('mb-pubsub').innerHTML = `
                <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:6px">📢 Pub/Sub — 发布/订阅模式</div>
                <div style="display:flex;align-items:center;gap:8px;font-size:10px">
                    <div style="text-align:center;padding:6px;background:rgba(0,229,255,0.05);border:1px solid var(--blue);border-radius:6px">
                        <div style="font-size:14px">📢</div><div style="color:var(--blue);font-size:9px">发布者</div>
                    </div>
                    <div style="color:var(--text-muted)">→ Topic →</div>
                    <div style="display:flex;flex-direction:column;gap:4px">
                        <div style="padding:4px 8px;background:rgba(34,197,94,0.08);border:1px solid var(--green);border-radius:4px;font-size:9px;color:var(--green)">📧 邮件服务 (订阅者1)</div>
                        <div style="padding:4px 8px;background:rgba(234,179,8,0.08);border:1px solid var(--yellow);border-radius:4px;font-size:9px;color:var(--yellow)">📊 分析服务 (订阅者2)</div>
                        <div style="padding:4px 8px;background:rgba(168,85,247,0.08);border:1px solid var(--purple);border-radius:4px;font-size:9px;color:var(--purple)">📱 推送服务 (订阅者3)</div>
                    </div>
                </div>`;
        }
    }, 9000);

    State.setTimeout(function() {
        explain('✅ 消息代理核心价值：解耦(生产者消费者独立) + 缓冲(削峰填谷) + 异步(非阻塞) + 广播(Pub/Sub)', 'success');
        codeHL([28, 29]);
        State.setRunning('blocks', false);
    }, 11000);
};

S.apiGateway = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🚪 API 网关 =====', 'info');
    explain('API网关是客户端与微服务之间的统一入口，提供路由、安全、聚合等能力', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:12px;font-weight:bold">🚪 API 网关架构</div>
                <div style="display:flex;align-items:center;gap:6px;font-size:10px">
                    <div style="display:flex;flex-direction:column;gap:6px;min-width:55px">
                        <div id="gw-mobile" style="text-align:center;padding:6px;background:rgba(0,229,255,0.05);border:1px solid var(--blue);border-radius:6px;transition:all 0.4s">
                            <div style="font-size:16px">📱</div><div style="font-size:9px;color:var(--blue)">移动端</div>
                        </div>
                        <div id="gw-web" style="text-align:center;padding:6px;background:rgba(34,197,94,0.05);border:1px solid var(--green);border-radius:6px;transition:all 0.4s">
                            <div style="font-size:16px">🖥️</div><div style="font-size:9px;color:var(--green)">Web端</div>
                        </div>
                    </div>
                    <div id="gw-pipe-in" style="flex:1;position:relative;height:50px;background:rgba(0,0,0,0.3);border-radius:4px;min-width:40px">
                        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:8px;color:var(--text-muted)">HTTPS</div>
                    </div>
                    <div id="gw-gateway" style="text-align:center;min-width:80px;padding:10px;background:linear-gradient(135deg,rgba(0,229,255,0.08),rgba(168,85,247,0.08));border:2px solid var(--purple);border-radius:10px;transition:all 0.4s">
                        <div style="font-size:20px">🚪</div>
                        <div style="color:var(--purple);font-weight:bold;font-size:11px">API Gateway</div>
                        <div id="gw-funcs" style="margin-top:4px;font-size:8px;color:var(--text-muted)">鉴权 | 路由 | 限流</div>
                    </div>
                    <div id="gw-pipe-out" style="flex:1;position:relative;height:50px;background:rgba(0,0,0,0.3);border-radius:4px;min-width:40px"></div>
                    <div style="display:flex;flex-direction:column;gap:4px;min-width:65px">
                        <div id="gw-svc1" style="padding:5px 8px;background:rgba(34,197,94,0.05);border:1px solid var(--green);border-radius:5px;text-align:center;transition:all 0.4s">
                            <span style="font-size:12px">👤</span><span style="font-size:9px;color:var(--green)"> 用户服务</span>
                        </div>
                        <div id="gw-svc2" style="padding:5px 8px;background:rgba(234,179,8,0.05);border:1px solid var(--yellow);border-radius:5px;text-align:center;transition:all 0.4s">
                            <span style="font-size:12px">📦</span><span style="font-size:9px;color:var(--yellow)"> 商品服务</span>
                        </div>
                        <div id="gw-svc3" style="padding:5px 8px;background:rgba(239,68,68,0.05);border:1px solid var(--red);border-radius:5px;text-align:center;transition:all 0.4s">
                            <span style="font-size:12px">🛒</span><span style="font-size:9px;color:var(--red)"> 订单服务</span>
                        </div>
                    </div>
                </div>
                <div id="gw-features" style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:10px">
                    <div id="gw-f0" style="padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;font-size:9px;color:var(--text-muted);border:1px solid transparent;transition:all 0.4s">🔒 SSL终止</div>
                    <div id="gw-f1" style="padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;font-size:9px;color:var(--text-muted);border:1px solid transparent;transition:all 0.4s">🔑 身份鉴权</div>
                    <div id="gw-f2" style="padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;font-size:9px;color:var(--text-muted);border:1px solid transparent;transition:all 0.4s">⏱️ 速率限制</div>
                    <div id="gw-f3" style="padding:6px;background:rgba(0,0,0,0.3);border-radius:4px;text-align:center;font-size:9px;color:var(--text-muted);border:1px solid transparent;transition:all 0.4s">🔄 协议转换</div>
                </div>
                <div id="gw-status" style="margin-top:8px;padding:6px;background:rgba(0,0,0,0.2);border-radius:4px;font-size:10px;color:var(--text-dim);text-align:center">准备中...</div>
            </div>`;
    }

    State.setTimeout(function() {
        explain('① 📱 移动端发起请求: GET /api/home (需要用户信息+推荐商品+最近订单)', 'info');
        if ($('gw-mobile')) $('gw-mobile').style.boxShadow = '0 0 12px rgba(0,229,255,0.4)';
        codeHL([13, 20]);
        flyBall($('gw-pipe-in'), { dir: 'l2r', label: 'REQ', color: 'var(--blue)', dur: '0.8s' });
        if ($('gw-status')) $('gw-status').textContent = '📱 移动端请求 → HTTPS → 到达网关';
    }, 600);

    State.setTimeout(function() {
        explain('② 🔒 SSL终止：网关解密HTTPS，内部微服务使用HTTP明文通信', 'info');
        if ($('gw-f0')) { $('gw-f0').style.borderColor = 'var(--green)'; $('gw-f0').style.color = 'var(--green)'; }
        codeHL(6);
        if ($('gw-gateway')) $('gw-gateway').style.boxShadow = '0 0 15px rgba(168,85,247,0.4)';
        if ($('gw-status')) $('gw-status').textContent = '🔒 SSL终止 → HTTPS解密为HTTP';
    }, 2000);

    State.setTimeout(function() {
        explain('③ 🔑 身份鉴权：验证JWT Token，检查权限', 'info');
        if ($('gw-f1')) { $('gw-f1').style.borderColor = 'var(--yellow)'; $('gw-f1').style.color = 'var(--yellow)'; }
        codeHL([7, 8]);
        if ($('gw-status')) $('gw-status').textContent = '🔑 验证 Bearer Token → 用户ID=1001 ✓';
    }, 3200);

    State.setTimeout(function() {
        explain('④ ⏱️ 速率限制：检查请求频率，防止滥用(100次/分钟)', 'warn');
        if ($('gw-f2')) { $('gw-f2').style.borderColor = 'var(--blue)'; $('gw-f2').style.color = 'var(--blue)'; }
        codeHL(9);
        if ($('gw-status')) $('gw-status').textContent = '⏱️ 频率检查: 当前 23/100 → 允许通过';
    }, 4200);

    State.setTimeout(function() {
        explain('⑤ 🔀 路由分发：网关将请求拆分为3个内部调用，分发到不同微服务', 'info');
        codeHL([12, 19]);
        flyBall($('gw-pipe-out'), { dir: 'l2r', label: '👤', color: 'var(--green)', dur: '0.6s', top: '15%' });
        flyBall($('gw-pipe-out'), { dir: 'l2r', label: '📦', color: 'var(--yellow)', dur: '0.7s', top: '50%' });
        flyBall($('gw-pipe-out'), { dir: 'l2r', label: '🛒', color: 'var(--red)', dur: '0.8s', top: '85%' });
        State.setTimeout(function() {
            if ($('gw-svc1')) $('gw-svc1').style.boxShadow = '0 0 10px rgba(34,197,94,0.4)';
            if ($('gw-svc2')) $('gw-svc2').style.boxShadow = '0 0 10px rgba(234,179,8,0.4)';
            if ($('gw-svc3')) $('gw-svc3').style.boxShadow = '0 0 10px rgba(239,68,68,0.4)';
        }, 800);
        if ($('gw-status')) $('gw-status').textContent = '🔀 请求拆分 → 用户服务 + 商品服务 + 订单服务 (并行)';
    }, 5500);

    State.setTimeout(function() {
        explain('⑥ 🔗 聚合响应：网关等待所有微服务响应，合并为单一结果返回客户端', 'info');
        codeHL([15, 19]);
        flyBall($('gw-pipe-out'), { dir: 'r2l', label: 'R1', color: 'var(--green)', dur: '0.5s', top: '15%' });
        flyBall($('gw-pipe-out'), { dir: 'r2l', label: 'R2', color: 'var(--yellow)', dur: '0.6s', top: '50%' });
        flyBall($('gw-pipe-out'), { dir: 'r2l', label: 'R3', color: 'var(--red)', dur: '0.7s', top: '85%' });
        if ($('gw-status')) $('gw-status').textContent = '🔗 聚合: {user: ..., products: ..., orders: ...}';
    }, 7200);

    State.setTimeout(function() {
        if ($('gw-f3')) { $('gw-f3').style.borderColor = 'var(--purple)'; $('gw-f3').style.color = 'var(--purple)'; }
        flyBall($('gw-pipe-in'), { dir: 'r2l', label: 'RES', color: 'var(--green)', dur: '0.8s' });
        if ($('gw-status')) $('gw-status').innerHTML = '✅ 聚合响应返回客户端 — <span style="color:var(--green)">一次请求获取所有数据</span>';
    }, 8800);

    State.setTimeout(function() {
        explain('🔄 协议转换：外部REST → 内部gRPC，网关负责协议适配', 'warn');
        codeHL([27, 28]);
        explain('✅ API网关价值：统一入口 + SSL卸载 + 鉴权 + 限流 + 路由 + 聚合 + 协议转换', 'success');
        State.setRunning('blocks', false);
    }, 10500);
};

S.cdnDelivery = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🌍 CDN 内容分发网络 =====', 'info');
    explain('CDN通过全球边缘服务器缓存内容，让用户就近获取数据，降低延迟', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:12px;font-weight:bold">🌍 CDN — 内容分发网络</div>
                <div style="display:flex;align-items:center;gap:6px;font-size:10px;margin-bottom:12px">
                    <div id="cdn-user" style="text-align:center;min-width:55px;padding:8px;background:rgba(0,229,255,0.05);border:1px solid var(--blue);border-radius:8px">
                        <div style="font-size:18px">👤</div><div style="color:var(--blue)">用户</div>
                        <div style="font-size:8px;color:var(--text-muted)">北京</div>
                    </div>
                    <div id="cdn-pipe1" style="flex:1;position:relative;height:28px;background:rgba(0,0,0,0.3);border-radius:4px;min-width:40px">
                        <div style="position:absolute;top:-12px;left:50%;transform:translateX(-50%);font-size:8px;color:var(--text-muted)">50ms</div>
                    </div>
                    <div id="cdn-edge" style="text-align:center;min-width:70px;padding:8px;background:rgba(34,197,94,0.05);border:2px solid var(--green);border-radius:10px;transition:all 0.5s">
                        <div style="font-size:18px">📡</div><div style="color:var(--green);font-weight:bold;font-size:11px">边缘节点</div>
                        <div id="cdn-cache-status" style="font-size:8px;color:var(--text-muted);margin-top:2px">缓存: 空</div>
                    </div>
                    <div id="cdn-pipe2" style="flex:1;position:relative;height:28px;background:rgba(0,0,0,0.3);border-radius:4px;min-width:40px">
                        <div style="position:absolute;top:-12px;left:50%;transform:translateX(-50%);font-size:8px;color:var(--text-muted)">200ms</div>
                    </div>
                    <div id="cdn-origin" style="text-align:center;min-width:60px;padding:8px;background:rgba(168,85,247,0.05);border:1px solid var(--purple);border-radius:8px">
                        <div style="font-size:18px">🏢</div><div style="color:var(--purple)">源服务器</div>
                        <div style="font-size:8px;color:var(--text-muted)">美国</div>
                    </div>
                </div>
                <div id="cdn-pop" style="background:rgba(0,0,0,0.3);border-radius:8px;padding:10px;margin-bottom:8px;display:none"></div>
                <div id="cdn-strategy" style="background:rgba(0,0,0,0.3);border-radius:8px;padding:10px;display:none"></div>
                <div id="cdn-status" style="margin-top:8px;padding:6px;background:rgba(0,0,0,0.2);border-radius:4px;font-size:10px;color:var(--text-dim);text-align:center">准备模拟首次请求...</div>
            </div>`;
    }

    State.setTimeout(function() {
        explain('① 🔍 首次请求：用户请求 style.css → 边缘节点缓存未命中 (Cache Miss)', 'warn');
        flyBall($('cdn-pipe1'), { dir: 'l2r', label: 'REQ', color: 'var(--blue)', dur: '0.6s' });
        codeHL([5, 6]);
        if ($('cdn-edge')) $('cdn-edge').style.borderColor = 'var(--red)';
        if ($('cdn-cache-status')) $('cdn-cache-status').innerHTML = '缓存: <span style="color:var(--red)">MISS ✗</span>';
        if ($('cdn-status')) $('cdn-status').textContent = '🔍 Cache Miss! 边缘节点无缓存，需回源...';
    }, 600);

    State.setTimeout(function() {
        explain('② 🌐 回源拉取：边缘节点向源服务器请求资源（延迟200ms）', 'info');
        flyBall($('cdn-pipe2'), { dir: 'l2r', label: 'REQ', color: 'var(--yellow)', dur: '1s' });
        codeHL(7);
        if ($('cdn-status')) $('cdn-status').textContent = '🌐 回源拉取: 边缘节点 → 源服务器 (200ms延迟)';
    }, 1800);

    State.setTimeout(function() {
        flyBall($('cdn-pipe2'), { dir: 'r2l', label: 'CSS', color: 'var(--purple)', dur: '1s' });
        if ($('cdn-status')) $('cdn-status').textContent = '📥 源站返回 style.css (45KB) → 边缘节点缓存';
    }, 3200);

    State.setTimeout(function() {
        explain('③ 💾 缓存存储：边缘节点缓存资源，返回给用户（总延迟 ~250ms）', 'info');
        if ($('cdn-edge')) { $('cdn-edge').style.borderColor = 'var(--green)'; $('cdn-edge').style.boxShadow = '0 0 12px rgba(34,197,94,0.4)'; }
        codeHL(8);
        if ($('cdn-cache-status')) $('cdn-cache-status').innerHTML = '缓存: <span style="color:var(--green)">style.css ✓</span>';
        flyBall($('cdn-pipe1'), { dir: 'r2l', label: 'CSS', color: 'var(--green)', dur: '0.6s' });
        if ($('cdn-status')) $('cdn-status').innerHTML = '💾 首次总延迟: <span style="color:var(--red)">~250ms</span> (50ms + 200ms)';
    }, 4800);

    State.setTimeout(function() {
        explain('④ ⚡ 第二次请求：缓存命中 (Cache Hit)！直接从边缘节点返回', 'success');
        flyBall($('cdn-pipe1'), { dir: 'l2r', label: 'REQ', color: 'var(--blue)', dur: '0.4s' });
        codeHL(9);
        State.setTimeout(function() {
            if ($('cdn-edge')) $('cdn-edge').style.boxShadow = '0 0 20px rgba(34,197,94,0.6)';
            if ($('cdn-cache-status')) $('cdn-cache-status').innerHTML = '缓存: <span style="color:var(--green)">HIT ✓ ⚡</span>';
            flyBall($('cdn-pipe1'), { dir: 'r2l', label: 'CSS', color: 'var(--green)', dur: '0.3s' });
        }, 400);
        if ($('cdn-status')) $('cdn-status').innerHTML = '⚡ Cache Hit! 延迟: <span style="color:var(--green)">~50ms</span> (无需回源) — 速度提升5倍';
    }, 6500);

    State.setTimeout(function() {
        explain('⑤ 🌍 全球PoP分布：多个边缘节点覆盖不同地域用户', 'info');
        codeHL(3);
        if ($('cdn-pop')) {
            $('cdn-pop').style.display = 'block';
            $('cdn-pop').innerHTML = `
                <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:6px">🌍 全球 PoP (Point of Presence) 分布</div>
                <div style="display:flex;justify-content:space-around;font-size:9px">
                    <div style="text-align:center;padding:6px;background:rgba(0,229,255,0.05);border-radius:4px;border:1px solid var(--blue)">
                        <div style="font-size:14px">🇨🇳</div><div style="color:var(--blue)">北京PoP</div><div style="color:var(--green)">50ms</div>
                    </div>
                    <div style="text-align:center;padding:6px;background:rgba(34,197,94,0.05);border-radius:4px;border:1px solid var(--green)">
                        <div style="font-size:14px">🇯🇵</div><div style="color:var(--green)">东京PoP</div><div style="color:var(--green)">30ms</div>
                    </div>
                    <div style="text-align:center;padding:6px;background:rgba(234,179,8,0.05);border-radius:4px;border:1px solid var(--yellow)">
                        <div style="font-size:14px">🇩🇪</div><div style="color:var(--yellow)">法兰克福PoP</div><div style="color:var(--yellow)">120ms</div>
                    </div>
                    <div style="text-align:center;padding:6px;background:rgba(168,85,247,0.05);border-radius:4px;border:1px solid var(--purple)">
                        <div style="font-size:14px">🇺🇸</div><div style="color:var(--purple)">纽约PoP</div><div style="color:var(--yellow)">180ms</div>
                    </div>
                </div>`;
        }
    }, 8500);

    State.setTimeout(function() {
        explain('⑥ 🔄 Pull vs Push 缓存策略对比', 'warn');
        codeHL([11, 14]);
        if ($('cdn-strategy')) {
            $('cdn-strategy').style.display = 'block';
            $('cdn-strategy').innerHTML = `
                <div style="font-size:11px;color:var(--yellow);font-weight:bold;margin-bottom:6px">🔄 缓存策略对比</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:10px">
                    <div style="padding:8px;background:rgba(0,229,255,0.05);border:1px solid var(--blue);border-radius:6px">
                        <div style="color:var(--blue);font-weight:bold;margin-bottom:4px">📥 Pull (拉取)</div>
                        <div style="color:var(--text-dim);line-height:1.5">首次请求时回源拉取并缓存<br>适合：通用网站、博客、电商</div>
                    </div>
                    <div style="padding:8px;background:rgba(34,197,94,0.05);border:1px solid var(--green);border-radius:6px">
                        <div style="color:var(--green);font-weight:bold;margin-bottom:4px">📤 Push (推送)</div>
                        <div style="color:var(--text-dim);line-height:1.5">源站主动推送到边缘节点<br>适合：直播、大型发布、固定资源</div>
                    </div>
                </div>`;
        }
    }, 10200);

    State.setTimeout(function() {
        explain('✅ CDN核心：边缘缓存就近服务 + Pull/Push策略 + 全球PoP覆盖 → 延迟从250ms降至50ms', 'success');
        codeHL([16, 22]);
        State.setRunning('blocks', false);
    }, 12000);
};

})(window.Simulators || (window.Simulators = {}));
