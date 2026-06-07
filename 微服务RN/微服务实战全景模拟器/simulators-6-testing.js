/**
 * 模块六 · 测试体系 —— 动画模拟器
 * 知识点: testingArchitecture / appRefactor / testEnvironment /
 *         requestValidationTest / authTestHelper
 *
 * 画机制本身（测试范围四层级与 E2E 被划掉 / app 与 index 拆分使纯 app 可测 /
 * Jest 生命周期钩子在内存 Mongo 上 beforeEach 清库隔离 /
 * supertest 打路由的请求-断言流 / signin helper 抓 Set-Cookie 注入伪造登录态）。
 * 每步用 codeHL 点亮 codes/code-6-testing.js 对应行（行号不越界）。
 * 素材来源：10 模块 001 Scope of Testing / 003 Testing Architecture /
 *           004 Index to App Refactor / 008 Test Environment Setup /
 *           011 Testing Invalid Input / 019 Easy Auth Solution /
 *           021 Auth Helper Function。
 */
(function (S) {

/* ═══════════════════════ 001 测试目标与架构 ═══════════════════════ */
S.testingArchitecture = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🧪 测试目标与架构 =====', 'info');
    explain('微服务测试的核心问题：每个测试的「范围 (scope)」该划多大？', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="font-size:11px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:10px">测试范围四层级（由小到大）—— 越往下越接近真实，但越脆弱难写</div>
                <div style="display:flex;flex-direction:column;gap:6px">
                    <div id="ta-l0" style="padding:8px 10px;border:1px solid var(--border);border-left:3px solid var(--border);border-radius:7px;background:rgba(255,255,255,0.03);opacity:0.35;transition:all 0.5s"><span style="font-size:11px;color:var(--text)">① 单段代码隔离</span><span style="font-size:9px;color:var(--text-muted);margin-left:8px">例：单独测 requireAuth 中间件（单元测试）</span></div>
                    <div id="ta-l1" style="padding:8px 10px;border:1px solid var(--border);border-left:3px solid var(--border);border-radius:7px;background:rgba(255,255,255,0.03);opacity:0.35;transition:all 0.5s"><span style="font-size:11px;color:var(--text)">② 多段代码协作</span><span style="font-size:9px;color:var(--text-muted);margin-left:8px">例：请求穿过若干中间件再到路由处理器</span></div>
                    <div id="ta-l2" style="padding:8px 10px;border:1px solid var(--border);border-left:3px solid var(--border);border-radius:7px;background:rgba(255,255,255,0.03);opacity:0.35;transition:all 0.5s"><span style="font-size:11px;color:var(--text)">③ 多组件协作</span><span style="font-size:9px;color:var(--text-muted);margin-left:8px">例：本服务与 MongoDB / event bus 如何交互</span></div>
                    <div id="ta-l3" style="padding:8px 10px;border:1px solid var(--border);border-left:3px solid var(--border);border-radius:7px;background:rgba(255,255,255,0.03);opacity:0.35;transition:all 0.5s"><span style="font-size:11px;color:var(--text)">④ 多服务协作 (E2E)</span><span style="font-size:9px;color:var(--text-muted);margin-left:8px">例：同时起 orders + tickets，一个发事件另一个收</span></div>
                </div>
                <div id="ta-verdict" style="margin-top:10px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
                <div id="ta-stack" style="margin-top:10px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
                    <div id="ta-s0" style="text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:7px;opacity:0.3;transition:all 0.5s"><div style="font-size:16px">🃏</div><div style="font-size:10px;color:var(--text)">Jest</div><div style="font-size:8px;color:var(--text-muted)">测试运行器</div></div>
                    <div id="ta-s1" style="text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:7px;opacity:0.3;transition:all 0.5s"><div style="font-size:16px">📮</div><div style="font-size:10px;color:var(--text)">supertest</div><div style="font-size:8px;color:var(--text-muted)">发假请求</div></div>
                    <div id="ta-s2" style="text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:7px;opacity:0.3;transition:all 0.5s"><div style="font-size:16px">🗄️</div><div style="font-size:10px;color:var(--text)">内存 MongoDB</div><div style="font-size:8px;color:var(--text-muted)">无需装 Mongo</div></div>
                </div>
                <div id="ta-flow" style="margin-top:8px;text-align:center;font-family:var(--mono);font-size:9px;color:var(--text-muted);min-height:14px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 同一个测试里能测的东西范围很广，先认清四个层级：范围越大越接近真实，但越难搭建', 'info');
        codeHL([1, 2]);
        if ($('ta-l0')) { $('ta-l0').style.opacity = '1'; $('ta-l0').style.borderLeftColor = 'var(--green)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 第①层：单段代码隔离 —— 单独测一个 requireAuth 中间件，是最传统的单元测试', 'info');
        codeHL(5);
        if ($('ta-l1')) { $('ta-l1').style.opacity = '1'; $('ta-l1').style.borderLeftColor = 'var(--green)'; }
    }, 2000);

    State.setTimeout(function () {
        explain('③ 第②③层：多段代码 / 多组件协作 —— 请求穿过多中间件，或本服务与 MongoDB、event bus 交互', 'info');
        codeHL([6, 7]);
        if ($('ta-l2')) { $('ta-l2').style.opacity = '1'; $('ta-l2').style.borderLeftColor = 'var(--yellow)'; }
        if ($('ta-l3')) { $('ta-l3').style.opacity = '1'; $('ta-l3').style.borderLeftColor = 'var(--yellow)'; }
    }, 3400);

    State.setTimeout(function () {
        explain('④ 第④层端到端 (E2E)：同时起多个服务测协作 —— 要起测试用 K8s 集群、发请求、断言结果，脆弱又慢', 'warn');
        codeHL([8, 10]);
        if ($('ta-l3')) { $('ta-l3').style.borderLeftColor = 'var(--red)'; $('ta-l3').style.background = 'rgba(239,68,68,0.08)'; $('ta-l3').style.textDecoration = 'line-through'; $('ta-l3').style.opacity = '0.55'; }
    }, 5000);

    State.setTimeout(function () {
        explain('⑤ 课程取舍：不写跨服务 E2E，只在「服务内」隔离测试，聚焦目标①：发请求 → 断言响应 / 断言写入 MongoDB', 'info');
        codeHL([11, 13]);
        if ($('ta-verdict')) { $('ta-verdict').innerHTML = '🚫 划掉第④层 E2E　✅ 聚焦服务内隔离测试（目标①）'; $('ta-verdict').style.color = 'var(--green)'; }
        ['ta-l0', 'ta-l1'].forEach(function (id) { if ($(id)) $(id).style.boxShadow = '0 0 10px rgba(34,197,94,0.25)'; });
    }, 6600);

    State.setTimeout(function () {
        explain('⑥ 选定工具栈，全部在内存里快跑：Jest 跑测试、supertest 发假请求、mongodb-memory-server 当内存库', 'info');
        codeHL([19, 22]);
        ['ta-s0', 'ta-s1', 'ta-s2'].forEach(function (id, i) {
            State.setTimeout(function () {
                var el = $(id);
                if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--blue)'; el.style.background = 'rgba(0,229,255,0.06)'; }
            }, i * 450);
        });
    }, 8200);

    State.setTimeout(function () {
        explain('✓ 一次测试流程定型：起内存 Mongo → 起 Express app → supertest 发请求 → 断言。下一步先做可测试性重构', 'success');
        codeHL(24);
        if ($('ta-flow')) { $('ta-flow').textContent = '起内存 Mongo → 起 Express app → supertest 请求 → 断言'; $('ta-flow').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 10000);
};

/* ═══════════════════════ 002 app 与 index 分离重构 ═══════════════════════ */
S.appRefactor = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== ✂️ app 与 index 分离重构 =====', 'info');
    explain('supertest 要拿到纯 app 变量；把「配置 app」与「启动监听」拆开，才能可测', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div id="ar-before" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px;transition:all 0.5s">
                    <div style="font-size:11px;color:var(--text-dim);font-weight:bold;text-align:center;margin-bottom:6px">❌ 重构前 index.ts · 配置与启动混在一起</div>
                    <div id="ar-mix" style="font-family:var(--mono);font-size:9px;color:var(--text-dim);line-height:1.7;border:1px dashed var(--border);border-radius:6px;padding:6px">const app = express(); app.use(...)<br>app.listen(<span id="ar-port" style="color:var(--text)">3000</span>)  ← 写死端口，没法被测试 import</div>
                </div>
                <div id="ar-split-note" style="text-align:center;font-size:14px;color:var(--text-muted);margin:6px 0">⬇️ 拆分</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
                    <div id="ar-app" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:6px">app.ts · 只配置</div>
                        <div id="ar-a0" style="font-family:var(--mono);font-size:9px;color:var(--text-dim);padding:3px 5px;border-radius:4px;transition:all 0.4s">const app = express()</div>
                        <div id="ar-a1" style="font-family:var(--mono);font-size:9px;color:var(--text-dim);padding:3px 5px;border-radius:4px;transition:all 0.4s">app.use(中间件 / 路由)</div>
                        <div id="ar-a2" style="font-family:var(--mono);font-size:9px;color:var(--text-dim);padding:3px 5px;border-radius:4px;transition:all 0.4s">export { app }  // 不 listen</div>
                        <div style="margin-top:6px;font-size:8px;color:var(--text-muted);text-align:center">🚫 绝不监听端口</div>
                    </div>
                    <div id="ar-index" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--purple);font-weight:bold;text-align:center;margin-bottom:6px">index.ts · 只启动</div>
                        <div id="ar-i0" style="font-family:var(--mono);font-size:9px;color:var(--text-dim);padding:3px 5px;border-radius:4px;transition:all 0.4s">import { app } from './app'</div>
                        <div id="ar-i1" style="font-family:var(--mono);font-size:9px;color:var(--text-dim);padding:3px 5px;border-radius:4px;transition:all 0.4s">await mongoose.connect(...)</div>
                        <div id="ar-i2" style="font-family:var(--mono);font-size:9px;color:var(--text-dim);padding:3px 5px;border-radius:4px;transition:all 0.4s">app.listen(3000)</div>
                        <div style="margin-top:6px;font-size:8px;color:var(--text-muted);text-align:center">🚀 仅生产 / 开发用</div>
                    </div>
                </div>
                <div style="margin-top:10px;display:flex;align-items:center;justify-content:space-between;gap:8px">
                    <div id="ar-test" style="text-align:center;padding:8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:18px">🧪</div><div style="font-size:9px;color:var(--text)">test 文件</div><div style="font-size:8px;color:var(--text-muted)">import { app }</div></div>
                    <div id="ar-pipe" style="position:relative;flex:1;height:26px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="ar-pure" style="text-align:center;padding:8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:18px">📦</div><div style="font-size:9px;color:var(--text)">纯 app</div><div style="font-size:8px;color:var(--text-muted)">未监听端口</div></div>
                </div>
                <div id="ar-status" style="margin-top:8px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 痛点：supertest 必须拿到 express app 变量；但 app 与「启动监听」混在一起，测试没法干净 import', 'warn');
        codeHL([1, 2]);
        if ($('ar-before')) $('ar-before').style.borderColor = 'var(--yellow)';
    }, 600);

    State.setTimeout(function () {
        explain('② 重构前 index.ts：创建 app + 中间件 + 立刻 app.listen(3000)。写死 3000 → 多服务同机跑测试会端口冲突', 'error');
        codeHL([4, 5]);
        if ($('ar-before')) { $('ar-before').style.borderColor = 'var(--red)'; $('ar-before').style.background = 'rgba(239,68,68,0.06)'; }
        if ($('ar-port')) { $('ar-port').style.color = 'var(--red)'; }
        if ($('ar-mix')) $('ar-mix').style.borderColor = 'var(--red)';
    }, 2200);

    State.setTimeout(function () {
        explain('③ app.ts —— 只「配置」app：express() + app.use 挂中间件/路由，绝不 listen 任何端口', 'info');
        codeHL([15, 19]);
        if ($('ar-app')) $('ar-app').style.borderColor = 'var(--blue)';
        ['ar-a0', 'ar-a1'].forEach(function (id) { if ($(id)) { $(id).style.background = 'rgba(0,229,255,0.08)'; $(id).style.color = 'var(--text)'; } });
    }, 3800);

    State.setTimeout(function () {
        explain('④ 末尾 export { app } 导出纯 app（命名导出必须带花括号），供测试安全使用', 'info');
        codeHL(21);
        if ($('ar-a2')) { $('ar-a2').style.background = 'rgba(0,229,255,0.12)'; $('ar-a2').style.color = 'var(--blue)'; }
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ index.ts —— 只负责「启动」：import { app } 后 mongoose.connect + 真正 app.listen(3000)，仅生产/开发跑', 'info');
        codeHL([27, 31]);
        if ($('ar-index')) $('ar-index').style.borderColor = 'var(--purple)';
        ['ar-i0', 'ar-i1', 'ar-i2'].forEach(function (id) { if ($(id)) { $(id).style.background = 'rgba(168,85,247,0.08)'; $(id).style.color = 'var(--text)'; } });
    }, 7000);

    State.setTimeout(function () {
        explain('⑥ 测试只 import { app } 交给 supertest；app 未监听时 supertest 自动占用「临时端口」→ 多服务同机并行测不冲突', 'info');
        codeHL([33, 34]);
        if ($('ar-test')) { $('ar-test').style.borderColor = 'var(--green)'; $('ar-test').style.background = 'rgba(34,197,94,0.06)'; }
        flyBall($('ar-pipe'), { dir: 'l2r', label: 'import', color: 'var(--green)', dur: '1s' });
        State.setTimeout(function () {
            if ($('ar-pure')) { $('ar-pure').style.borderColor = 'var(--green)'; $('ar-pure').style.background = 'rgba(34,197,94,0.06)'; }
            if ($('ar-status')) { $('ar-status').textContent = '✓ supertest 在临时端口(ephemeral port)起 app，多服务并行测试不再撞 3000'; $('ar-status').style.color = 'var(--green)'; }
        }, 1000);
    }, 8600);

    State.setTimeout(function () {
        explain('✓ 重构完成：app.ts 只配置、index.ts 只启动 —— 可测试性到手，还为后续多服务复用打基础', 'success');
        codeHL([7, 23]);
        State.setRunning(mod, false);
    }, 10800);
};

/* ═══════════════════════ 003 Jest + 内存 MongoDB 环境 ═══════════════════════ */
S.testEnvironment = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 🗄️ Jest + 内存 MongoDB 环境 =====', 'info');
    explain('生命周期钩子：beforeAll 连内存 Mongo / beforeEach 清空集合 / afterAll 关闭', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1.15fr 0.85fr;gap:12px;align-items:start">
                    <div>
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:6px">Jest 生命周期时间线</div>
                        <div style="display:flex;flex-direction:column;gap:5px">
                            <div id="te-before-all" style="padding:7px 9px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:10px;color:var(--text-muted);transition:all 0.4s">beforeAll · 起内存 Mongo + Mongoose 连接</div>
                            <div id="te-t1" style="padding:6px 9px;margin-left:14px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:9px;color:var(--text-muted);transition:all 0.4s">beforeEach 清库 → 测试 1 写数据</div>
                            <div id="te-t2" style="padding:6px 9px;margin-left:14px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:9px;color:var(--text-muted);transition:all 0.4s">beforeEach 清库 → 测试 2 写数据</div>
                            <div id="te-after-all" style="padding:7px 9px;border-left:3px solid var(--border);background:rgba(255,255,255,0.03);font-size:10px;color:var(--text-muted);transition:all 0.4s">afterAll · 停内存 Mongo + 断开连接</div>
                        </div>
                    </div>
                    <div>
                        <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:6px;text-align:center">内存 MongoDB</div>
                        <div id="te-db" style="border:1px solid var(--border);border-radius:10px;padding:8px;min-height:120px;transition:all 0.5s">
                            <div style="font-size:8px;color:var(--text-muted);text-align:center;margin-bottom:4px">collection: users</div>
                            <div id="te-docs" style="display:flex;flex-direction:column;gap:3px;min-height:70px"></div>
                            <div id="te-dbstate" style="margin-top:4px;text-align:center;font-size:9px;color:var(--text-muted);min-height:12px"></div>
                        </div>
                    </div>
                </div>
                <div id="te-hint" style="margin-top:10px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    function addDoc(label, color) {
        var box = $('te-docs');
        if (!box) return;
        var d = document.createElement('div');
        d.style.cssText = 'padding:3px 6px;border:1px solid ' + color + ';border-radius:4px;font-family:var(--mono);font-size:8px;color:var(--text);background:rgba(255,255,255,0.04)';
        d.textContent = label;
        box.appendChild(d);
    }
    function clearDocs() { if ($('te-docs')) $('te-docs').innerHTML = ''; }

    State.setTimeout(function () {
        explain('① package.json 给 Jest 配置：preset 让它看懂 TypeScript、testEnvironment=node、setupFilesAfterEnv 指向 setup 文件', 'info');
        codeHL([2, 6]);
        if ($('te-hint')) $('te-hint').textContent = 'Jest 启动后先执行 src/test/setup.ts 里的生命周期钩子';
    }, 600);

    State.setTimeout(function () {
        explain('② beforeAll：所有测试开始前，new MongoMemoryServer() 起一份内存 Mongo，拿 URI 后 mongoose.connect 连上', 'info');
        codeHL([17, 24]);
        if ($('te-before-all')) { $('te-before-all').style.borderLeftColor = 'var(--blue)'; $('te-before-all').style.color = 'var(--text)'; }
        if ($('te-db')) { $('te-db').style.borderColor = 'var(--purple)'; }
        if ($('te-dbstate')) { $('te-dbstate').textContent = '✓ 内存库已连接（空）'; $('te-dbstate').style.color = 'var(--green)'; }
    }, 2200);

    State.setTimeout(function () {
        explain('③ 测试 1 跑起来：beforeEach 先清库（此时为空），测试往 users 写入一条数据', 'info');
        codeHL(16);
        if ($('te-t1')) { $('te-t1').style.borderLeftColor = 'var(--green)'; $('te-t1').style.color = 'var(--text)'; }
        addDoc('{ email: "a@test.com" }', 'var(--green)');
        if ($('te-dbstate')) { $('te-dbstate').textContent = '测试 1 写入 1 条'; $('te-dbstate').style.color = 'var(--text-muted)'; }
    }, 3800);

    State.setTimeout(function () {
        explain('④ beforeEach：每个测试前 mongoose.connection.db.collections() 取所有集合，逐个 deleteMany({}) 清空 → 测试间互不污染', 'info');
        codeHL([27, 32]);
        if ($('te-t2')) { $('te-t2').style.borderLeftColor = 'var(--yellow)'; $('te-t2').style.color = 'var(--text)'; }
        if ($('te-db')) { $('te-db').style.borderColor = 'var(--yellow)'; $('te-db').style.background = 'rgba(234,179,8,0.06)'; }
        clearDocs();
        if ($('te-dbstate')) { $('te-dbstate').textContent = '🧹 beforeEach 已清空所有集合'; $('te-dbstate').style.color = 'var(--yellow)'; }
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ 测试 2 从干净状态开始：上一条数据已被清掉，它写自己的数据，互不干扰（隔离）', 'info');
        codeHL([26, 27]);
        if ($('te-db')) { $('te-db').style.borderColor = 'var(--purple)'; $('te-db').style.background = 'transparent'; }
        addDoc('{ email: "b@test.com" }', 'var(--blue)');
        if ($('te-dbstate')) { $('te-dbstate').textContent = '测试 2 在干净库里写入 1 条'; $('te-dbstate').style.color = 'var(--text-muted)'; }
    }, 7000);

    State.setTimeout(function () {
        explain('⑥ afterAll：全部测试跑完，mongo.stop() 停掉内存 Mongo，mongoose.connection.close() 断开连接，干净收尾', 'info');
        codeHL([35, 38]);
        if ($('te-after-all')) { $('te-after-all').style.borderLeftColor = 'var(--red)'; $('te-after-all').style.color = 'var(--text)'; }
        if ($('te-db')) { $('te-db').style.borderColor = 'var(--border)'; $('te-db').style.opacity = '0.4'; }
        clearDocs();
        if ($('te-dbstate')) { $('te-dbstate').textContent = '⏹️ 已停止并断开'; $('te-dbstate').style.color = 'var(--red)'; }
    }, 8600);

    State.setTimeout(function () {
        explain('✓ 环境就位：内存 Mongo 免安装、首次启动稍慢但之后飞快；beforeEach 清库保证每条测试都从干净状态开始', 'success');
        codeHL([9, 14]);
        if ($('te-hint')) { $('te-hint').textContent = '✓ 快速 + 隔离：测试之间永不互相污染数据'; $('te-hint').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 10200);
};

/* ═══════════════════════ 004 请求校验测试 ═══════════════════════ */
S.requestValidationTest = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📮 请求校验测试 =====', 'info');
    explain('supertest 向 /api/users/signup 发各种输入，断言状态码：非法→400，合法→201', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                    <div id="rv-test" style="text-align:center;padding:8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:18px">🧪</div><div style="font-size:9px;color:var(--text)">supertest</div></div>
                    <div id="rv-pipe0" style="position:relative;flex:1;height:24px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="rv-mw" style="text-align:center;padding:8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:18px">🛂</div><div style="font-size:9px;color:var(--text)">校验中间件</div><div style="font-size:8px;color:var(--text-muted)">express-validator</div></div>
                    <div id="rv-pipe1" style="position:relative;flex:1;height:24px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="rv-route" style="text-align:center;padding:8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:18px">🎯</div><div style="font-size:9px;color:var(--text)">signup 路由</div></div>
                </div>
                <div id="rv-cur" style="margin-top:10px;text-align:center;font-family:var(--mono);font-size:10px;color:var(--text-dim);min-height:16px"></div>
                <div style="margin-top:8px;font-size:10px;color:var(--blue);font-weight:bold">测试用例清单（输入 → 期望状态码）</div>
                <div id="rv-cases" style="margin-top:6px;display:flex;flex-direction:column;gap:5px">
                    <div id="rv-c0" style="display:flex;justify-content:space-between;align-items:center;padding:6px 9px;border:1px solid var(--border);border-radius:6px;opacity:0.35;transition:all 0.4s"><span style="font-family:var(--mono);font-size:9px;color:var(--text)">{ email:test@test.com, password:password }</span><span class="rv-badge" style="font-size:9px;color:var(--text-muted)">期望 201</span></div>
                    <div id="rv-c1" style="display:flex;justify-content:space-between;align-items:center;padding:6px 9px;border:1px solid var(--border);border-radius:6px;opacity:0.35;transition:all 0.4s"><span style="font-family:var(--mono);font-size:9px;color:var(--text)">{ email:not-an-email, password:password }</span><span class="rv-badge" style="font-size:9px;color:var(--text-muted)">期望 400</span></div>
                    <div id="rv-c2" style="display:flex;justify-content:space-between;align-items:center;padding:6px 9px;border:1px solid var(--border);border-radius:6px;opacity:0.35;transition:all 0.4s"><span style="font-family:var(--mono);font-size:9px;color:var(--text)">{ email:test@test.com, password:'p' }</span><span class="rv-badge" style="font-size:9px;color:var(--text-muted)">期望 400</span></div>
                    <div id="rv-c3" style="display:flex;justify-content:space-between;align-items:center;padding:6px 9px;border:1px solid var(--border);border-radius:6px;opacity:0.35;transition:all 0.4s"><span style="font-family:var(--mono);font-size:9px;color:var(--text)">{} 缺 email 与 password（发两条）</span><span class="rv-badge" style="font-size:9px;color:var(--text-muted)">期望 400</span></div>
                </div>
            </div>`;
    }

    function settle(caseId, code, pass) {
        var el = $(caseId);
        if (!el) return;
        var color = pass ? 'var(--green)' : 'var(--red)';
        el.style.opacity = '1';
        el.style.borderColor = color;
        el.style.background = pass ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)';
        var badge = el.querySelector('.rv-badge');
        if (badge) { badge.textContent = '✓ ' + code + ' 通过'; badge.style.color = color; }
    }

    State.setTimeout(function () {
        explain('① 准备：import request from "supertest" 与 import { app }，supertest 直接拿纯 app 发请求，无需真实网络', 'info');
        codeHL([3, 4]);
        if ($('rv-test')) $('rv-test').style.borderColor = 'var(--blue)';
    }, 600);

    State.setTimeout(function () {
        explain('② 用例一：合法 email + password 注册，请求穿过校验中间件到达 signup 路由，期望返回 201 Created', 'info');
        codeHL([6, 10]);
        if ($('rv-cur')) $('rv-cur').textContent = 'POST /api/users/signup  { test@test.com / password }';
        flyBall($('rv-pipe0'), { dir: 'l2r', label: 'POST', color: 'var(--blue)', dur: '0.8s' });
        if ($('rv-mw')) $('rv-mw').style.borderColor = 'var(--green)';
        State.setTimeout(function () {
            flyBall($('rv-pipe1'), { dir: 'l2r', label: '✓', color: 'var(--green)', dur: '0.8s' });
            if ($('rv-route')) $('rv-route').style.borderColor = 'var(--green)';
            settle('rv-c0', 201, true);
        }, 850);
    }, 2000);

    State.setTimeout(function () {
        explain('③ 用例二：非法邮箱 not-an-email，express-validator 在中间件层就拦下，请求到不了路由，期望 400', 'warn');
        codeHL([13, 17]);
        if ($('rv-cur')) $('rv-cur').textContent = 'POST /api/users/signup  { not-an-email / password }';
        flyBall($('rv-pipe0'), { dir: 'l2r', label: 'POST', color: 'var(--blue)', dur: '0.8s' });
        State.setTimeout(function () {
            if ($('rv-mw')) { $('rv-mw').style.borderColor = 'var(--red)'; $('rv-mw').style.background = 'rgba(239,68,68,0.1)'; }
            flyBall($('rv-pipe0'), { dir: 'r2l', label: '400', color: 'var(--red)', dur: '0.8s' });
            settle('rv-c1', 400, true);
        }, 850);
    }, 4000);

    State.setTimeout(function () {
        explain('④ 用例三：密码过短（长度 <4），同样被校验中间件拦下，期望 400', 'warn');
        codeHL([20, 24]);
        if ($('rv-cur')) $('rv-cur').textContent = 'POST /api/users/signup  { test@test.com / "p" }';
        flyBall($('rv-pipe0'), { dir: 'l2r', label: 'POST', color: 'var(--blue)', dur: '0.8s' });
        State.setTimeout(function () {
            flyBall($('rv-pipe0'), { dir: 'r2l', label: '400', color: 'var(--red)', dur: '0.8s' });
            settle('rv-c2', 400, true);
        }, 850);
    }, 6000);

    State.setTimeout(function () {
        explain('⑤ 用例四：缺 email 与 password —— 一个测试里用 await 串发两条请求，各自都期望 400', 'info');
        codeHL([27, 36]);
        if ($('rv-cur')) $('rv-cur').textContent = 'await 请求1(缺password) → await 请求2(缺email)';
        flyBall($('rv-pipe0'), { dir: 'l2r', label: 'req1', color: 'var(--blue)', dur: '0.7s' });
        State.setTimeout(function () {
            flyBall($('rv-pipe0'), { dir: 'r2l', label: '400', color: 'var(--red)', dur: '0.7s' });
        }, 750);
        State.setTimeout(function () {
            flyBall($('rv-pipe0'), { dir: 'l2r', label: 'req2', color: 'var(--blue)', dur: '0.7s' });
        }, 1500);
        State.setTimeout(function () {
            flyBall($('rv-pipe0'), { dir: 'r2l', label: '400', color: 'var(--red)', dur: '0.7s' });
            settle('rv-c3', 400, true);
        }, 2250);
    }, 8000);

    State.setTimeout(function () {
        explain('✓ 四条用例全绿：supertest + .expect(状态码) 极简地驱动验证了 express-validator 的校验规则是否生效', 'success');
        codeHL(37);
        if ($('rv-cur')) { $('rv-cur').textContent = '✓ 4 tests passed'; $('rv-cur').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 11000);
};

/* ═══════════════════════ 005 认证 Helper 与 Cookie 难题 ═══════════════════════ */
S.authTestHelper = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🍪 认证 Helper 与 Cookie 难题 =====', 'info');
    explain('受保护路由测试需「已登录态」：写 global signin 抓 Set-Cookie 返回，各测试注入伪造登录', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div id="at-problem" style="text-align:center;font-size:10px;color:var(--text-muted);min-height:16px;margin-bottom:8px"></div>
                <div style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px">
                    <div style="font-size:11px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:8px">global.signin() · 封装登录拿 cookie</div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:5px">
                        <div id="at-helper" style="text-align:center;padding:7px;border:1px solid var(--border);border-radius:7px;transition:all 0.5s"><div style="font-size:16px">🔧</div><div style="font-size:8px;color:var(--text)">signin</div></div>
                        <div id="at-pipe0" style="position:relative;flex:1;height:22px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                        <div id="at-signup" style="text-align:center;padding:7px;border:1px solid var(--border);border-radius:7px;transition:all 0.5s"><div style="font-size:16px">🎯</div><div style="font-size:8px;color:var(--text)">signup 路由</div></div>
                    </div>
                    <div id="at-cookie" style="margin-top:8px;text-align:center;font-family:var(--mono);font-size:9px;color:var(--text-muted);min-height:14px;opacity:0;transition:all 0.5s">🍪 Set-Cookie: session=eyJqd3Qi...</div>
                </div>
                <div style="text-align:center;font-size:13px;color:var(--text-muted);margin:6px 0">⬇️ 返回 cookie 供各测试注入</div>
                <div style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:10px">
                    <div style="font-size:11px;color:var(--purple);font-weight:bold;text-align:center;margin-bottom:8px">受保护路由测试 · 注入 cookie 伪造登录态</div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:5px">
                        <div id="at-case" style="text-align:center;padding:7px;border:1px solid var(--border);border-radius:7px;transition:all 0.5s"><div style="font-size:16px">🧪</div><div style="font-size:8px;color:var(--text)">test</div></div>
                        <div id="at-pipe1" style="position:relative;flex:1;height:22px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                        <div id="at-guard" style="text-align:center;padding:7px;border:1px dashed var(--text-muted);border-radius:7px;transition:all 0.5s"><div style="font-size:16px">🚧</div><div style="font-size:8px;color:var(--text-muted)">requireAuth</div></div>
                        <div id="at-pipe2" style="position:relative;flex:1;height:22px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                        <div id="at-prot" style="text-align:center;padding:7px;border:1px solid var(--border);border-radius:7px;transition:all 0.5s"><div style="font-size:16px">🔒</div><div style="font-size:8px;color:var(--text)">受保护路由</div></div>
                    </div>
                    <div id="at-result" style="margin-top:8px;text-align:center;font-size:10px;color:var(--text-muted);min-height:14px"></div>
                </div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 难题：受保护路由要求「已登录」才能访问；测试里每次都手写注册再抓 cookie，重复又啰嗦', 'warn');
        codeHL([1, 2]);
        if ($('at-problem')) { $('at-problem').textContent = '⚠️ 每个受保护路由测试都得先登录 —— 不能每次都手写一遍'; $('at-problem').style.color = 'var(--yellow)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 笨办法（019）：测试里先 POST signup 拿 response.get("Set-Cookie")，再 .set("Cookie", cookie) 注入下一个请求', 'info');
        codeHL([5, 9]);
        if ($('at-problem')) { $('at-problem').textContent = '笨办法可行，但每个测试文件都复制一遍 → 升级为全局 helper'; $('at-problem').style.color = 'var(--text-muted)'; }
    }, 2200);

    State.setTimeout(function () {
        explain('③ 好办法（021）：把登录封装成 global.signin，放进 setup.ts，全局可用、免去各文件重复 import', 'info');
        codeHL([11, 13]);
        if ($('at-helper')) { $('at-helper').style.borderColor = 'var(--blue)'; $('at-helper').style.background = 'rgba(0,229,255,0.06)'; }
    }, 3800);

    State.setTimeout(function () {
        explain('④ 先用 declare global 给 TypeScript 声明：global 上有个 signin()，返回 Promise<string[]>（cookie 是字符串数组）', 'info');
        codeHL([16, 22]);
        if ($('at-helper')) $('at-helper').style.boxShadow = '0 0 10px rgba(0,229,255,0.3)';
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ signin 实现：await request(app).post("/api/users/signup") 注册，从响应抓 Set-Cookie 并 return 出去', 'info');
        codeHL([24, 32]);
        flyBall($('at-pipe0'), { dir: 'l2r', label: 'signup', color: 'var(--blue)', dur: '0.9s' });
        if ($('at-signup')) $('at-signup').style.borderColor = 'var(--blue)';
        State.setTimeout(function () {
            flyBall($('at-pipe0'), { dir: 'r2l', label: '201', color: 'var(--green)', dur: '0.9s' });
            if ($('at-cookie')) { $('at-cookie').style.opacity = '1'; $('at-cookie').style.color = 'var(--green)'; }
        }, 950);
    }, 7000);

    State.setTimeout(function () {
        explain('⑥ 各测试一行调用：const cookie = await signin()，再 .set("Cookie", cookie) 打受保护路由 → 过 requireAuth', 'info');
        codeHL([35, 37]);
        if ($('at-case')) { $('at-case').style.borderColor = 'var(--purple)'; $('at-case').style.background = 'rgba(168,85,247,0.06)'; }
        flyBall($('at-pipe1'), { dir: 'l2r', label: '🍪req', color: 'var(--purple)', dur: '0.9s' });
        State.setTimeout(function () {
            if ($('at-guard')) { $('at-guard').style.borderColor = 'var(--green)'; $('at-guard').style.background = 'rgba(34,197,94,0.08)'; }
            flyBall($('at-pipe2'), { dir: 'l2r', label: '✓', color: 'var(--green)', dur: '0.9s' });
            if ($('at-prot')) { $('at-prot').style.borderColor = 'var(--green)'; $('at-prot').style.background = 'rgba(34,197,94,0.06)'; }
            if ($('at-result')) { $('at-result').textContent = '✓ cookie 携带 JWT → requireAuth 放行 → 受保护路由返回 200'; $('at-result').style.color = 'var(--green)'; }
        }, 950);
    }, 9000);

    State.setTimeout(function () {
        explain('✓ 完成：signin helper 把「伪造登录态」压成一行，后续每个服务复制即用，受保护路由测试不再痛苦', 'success');
        codeHL([24, 33]);
        State.setRunning(mod, false);
    }, 11200);
};

})(window.Simulators);
