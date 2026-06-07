/**
 * 模块十二 · CI/CD 与生产部署 —— 动画模拟器
 * 知识点: githubActionsTest / selectiveParallelTest / hostedClusterDeploy /
 *         prodVsDevManifest / domainGoLive
 *
 * 画机制本身（PR 创建触发 CI 跑测试的红绿门禁 / paths 选择性触发 + 多 workflow 并行 /
 * 合并到 master 触发构建推镜像并滚动部署 / dev 与 prod 清单差异 + 手动 Secret + 装 Ingress /
 * DNS 解析到集群 LoadBalancer 上线）。
 * 每步用 codeHL 点亮 codes/code-12-cicd.js 对应行（行号不越界）。
 * 素材来源：23 Development Workflow / Creating a GitHub Action /
 *           Running Tests on PR Creation / Running Tests in Parallel /
 *           Selective Test Execution / Building an Image in an Action /
 *           Applying Kubernetes Manifests / Prod vs Dev Manifest Files /
 *           Configuring the Domain Name。
 */
(function (S) {

/* ═══════════════════════ 001 GitHub Actions 跑测试 ═══════════════════════ */
S.githubActionsTest = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🤖 GitHub Actions 跑测试 =====', 'info');
    explain('创建/更新 PR 触发工作流：checkout → 装依赖 → 跑该服务测试；红绿门禁决定能否合并', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                    <div id="ga-local" style="text-align:center;padding:8px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:20px">💻</div><div style="font-size:9px;color:var(--text)">本地分支 dev</div><div style="font-size:8px;color:var(--text-muted)">非 master</div></div>
                    <div id="ga-pipe0" style="position:relative;flex:1;height:24px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="ga-gh" style="text-align:center;padding:8px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:20px">🐙</div><div style="font-size:9px;color:var(--text)">GitHub PR</div><div style="font-size:8px;color:var(--text-muted)">→ master</div></div>
                    <div id="ga-pipe1" style="position:relative;flex:1;height:24px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="ga-runner" style="text-align:center;padding:8px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:20px">⚙️</div><div style="font-size:9px;color:var(--text)">Action Runner</div><div style="font-size:8px;color:var(--text-muted)">ubuntu-latest</div></div>
                </div>
                <div style="margin-top:12px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">
                    <div id="ga-s0" style="padding:7px 6px;border:1px solid var(--border);border-radius:7px;text-align:center;opacity:0.35;transition:all 0.4s"><div style="font-size:10px;color:var(--text)">① checkout</div><div style="font-size:8px;color:var(--text-muted)">取出仓库代码</div></div>
                    <div id="ga-s1" style="padding:7px 6px;border:1px solid var(--border);border-radius:7px;text-align:center;opacity:0.35;transition:all 0.4s"><div style="font-size:10px;color:var(--text)">② npm install</div><div style="font-size:8px;color:var(--text-muted)">装 auth 依赖</div></div>
                    <div id="ga-s2" style="padding:7px 6px;border:1px solid var(--border);border-radius:7px;text-align:center;opacity:0.35;transition:all 0.4s"><div style="font-size:10px;color:var(--text)">③ test:ci</div><div style="font-size:8px;color:var(--text-muted)">跑该服务测试</div></div>
                </div>
                <div id="ga-gate" style="margin-top:12px;padding:10px;border:1px dashed var(--border);border-radius:8px;text-align:center;transition:all 0.5s">
                    <div style="font-size:10px;color:var(--text-muted)">PR 合并门禁</div>
                    <div id="ga-gate-txt" style="margin-top:4px;font-size:12px;color:var(--text-dim)">⏳ 等待检查…</div>
                </div>
                <div id="ga-flow" style="margin-top:8px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 把改动提交到非 master 分支并 push；在 GitHub 手动创建 PR：把该分支合并进 master', 'info');
        codeHL([4, 6]);
        if ($('ga-local')) $('ga-local').style.borderColor = 'var(--blue)';
        flyBall($('ga-pipe0'), { dir: 'l2r', label: 'push', color: 'var(--blue)', dur: '0.9s' });
        State.setTimeout(function () {
            if ($('ga-gh')) { $('ga-gh').style.borderColor = 'var(--purple)'; $('ga-gh').style.background = 'rgba(168,85,247,0.06)'; }
            if ($('ga-flow')) $('ga-flow').textContent = 'dev 分支 push 到 GitHub → 手动开 PR（dev → master）';
        }, 900);
    }, 600);

    State.setTimeout(function () {
        explain('② on: pull_request —— 创建/更新/重开 PR 这个 GitHub 事件触发工作流，拉起 ubuntu 容器', 'info');
        codeHL([6, 7]);
        if ($('ga-gh')) { $('ga-gh').style.boxShadow = '0 0 12px rgba(168,85,247,0.4)'; }
        flyBall($('ga-pipe1'), { dir: 'l2r', label: 'trigger', color: 'var(--purple)', dur: '0.9s' });
        State.setTimeout(function () {
            if ($('ga-runner')) { $('ga-runner').style.borderColor = 'var(--yellow)'; $('ga-runner').style.background = 'rgba(234,179,8,0.06)'; }
            if ($('ga-flow')) { $('ga-flow').textContent = '⚙️ Runner 启动：runs-on ubuntu-latest'; $('ga-flow').style.color = 'var(--yellow)'; }
        }, 900);
    }, 2600);

    var steps = [
        ['ga-s0', [12, 13], '③ steps 第一步 uses actions/checkout@v2：把仓库代码取进容器'],
        ['ga-s1', 14, '④ 第二步 run：cd auth && npm install —— 装该服务依赖'],
        ['ga-s2', 14, '⑤ 同一 run 续跑 npm run test:ci —— 跑 auth 测试（test:ci 而非 test，避免 watch 挂住）']
    ];
    steps.forEach(function (st, i) {
        State.setTimeout(function () {
            var el = $(st[0]);
            if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--yellow)'; el.style.background = 'rgba(234,179,8,0.08)'; }
            explain(st[2], 'info');
            codeHL(st[1]);
        }, 4400 + i * 1300);
    });

    State.setTimeout(function () {
        explain('⑥ 测试全过：三步绿灯，PR 显示「All checks have passed」→ 门禁放行，可安全合并', 'success');
        codeHL([20, 21]);
        ['ga-s0', 'ga-s1', 'ga-s2'].forEach(function (id) {
            if ($(id)) { $(id).style.borderColor = 'var(--green)'; $(id).style.background = 'rgba(34,197,94,0.1)'; }
        });
        if ($('ga-gate')) { $('ga-gate').style.borderColor = 'var(--green)'; $('ga-gate').style.borderStyle = 'solid'; $('ga-gate').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('ga-gate-txt')) { $('ga-gate-txt').innerHTML = '✅ All checks have passed · 可合并'; $('ga-gate-txt').style.color = 'var(--green)'; }
    }, 4400 + 3 * 1300);

    State.setTimeout(function () {
        explain('⑦ 反例：若某条测试 fail → 整体套件失败，PR 标红「some checks failed」→ 门禁阻止合并', 'error');
        codeHL([22, 23]);
        if ($('ga-s2')) { $('ga-s2').style.borderColor = 'var(--red)'; $('ga-s2').style.background = 'rgba(239,68,68,0.12)'; }
        if ($('ga-gate')) { $('ga-gate').style.borderColor = 'var(--red)'; $('ga-gate').style.background = 'rgba(239,68,68,0.08)'; }
        if ($('ga-gate-txt')) { $('ga-gate-txt').innerHTML = '🚫 some checks failed · 合并被阻止，先修好再推'; $('ga-gate-txt').style.color = 'var(--red)'; }
        if ($('ga-flow')) { $('ga-flow').textContent = '红绿门禁：只有测试全绿才让进 master，坏代码进不了主干'; $('ga-flow').style.color = 'var(--text-muted)'; }
    }, 4400 + 4 * 1300);

    State.setTimeout(function () {
        explain('✓ 持续集成成型：每个 PR 都自动跑测试，红绿门禁守住主干 —— master 上的代码始终通过测试', 'success');
        codeHL([16, 17]);
        State.setRunning(mod, false);
    }, 4400 + 5 * 1300 + 200);
};

/* ═══════════════════════ 002 并行与选择性测试 ═══════════════════════ */
S.selectiveParallelTest = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== ⚡ 并行与选择性测试 =====', 'info');
    explain('每服务一个独立 workflow：用 paths 只在该服务目录改动时触发（选择性），多 workflow 并行跑', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;margin-bottom:8px">
                    <span id="sp-pr" style="display:inline-block;padding:6px 12px;border:1px solid var(--border);border-radius:8px;font-size:11px;color:var(--text);transition:all 0.5s">🐙 一个 PR（改了哪些文件？）</span>
                    <div id="sp-diff" style="margin-top:6px;font-family:var(--mono);font-size:9px;color:var(--text-muted);min-height:14px"></div>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px">
                    <div id="sp-auth" style="padding:8px 5px;border:1px solid var(--border);border-radius:8px;text-align:center;transition:all 0.5s"><div style="font-size:10px;color:var(--text)">tests-auth</div><div style="font-size:8px;color:var(--text-muted)">paths: auth/**</div><div id="sp-auth-st" style="margin-top:4px;font-size:9px;color:var(--text-dim)">待判定</div></div>
                    <div id="sp-orders" style="padding:8px 5px;border:1px solid var(--border);border-radius:8px;text-align:center;transition:all 0.5s"><div style="font-size:10px;color:var(--text)">tests-orders</div><div style="font-size:8px;color:var(--text-muted)">paths: orders/**</div><div id="sp-orders-st" style="margin-top:4px;font-size:9px;color:var(--text-dim)">待判定</div></div>
                    <div id="sp-tickets" style="padding:8px 5px;border:1px solid var(--border);border-radius:8px;text-align:center;transition:all 0.5s"><div style="font-size:10px;color:var(--text)">tests-tickets</div><div style="font-size:8px;color:var(--text-muted)">paths: tickets/**</div><div id="sp-tickets-st" style="margin-top:4px;font-size:9px;color:var(--text-dim)">待判定</div></div>
                    <div id="sp-payments" style="padding:8px 5px;border:1px solid var(--border);border-radius:8px;text-align:center;transition:all 0.5s"><div style="font-size:10px;color:var(--text)">tests-payments</div><div style="font-size:8px;color:var(--text-muted)">paths: payments/**</div><div id="sp-payments-st" style="margin-top:4px;font-size:9px;color:var(--text-dim)">待判定</div></div>
                </div>
                <div id="sp-lane" style="margin-top:12px;display:flex;flex-direction:column;gap:5px"></div>
                <div id="sp-note" style="margin-top:8px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 在一个仓库放多个服务（monorepo），每个服务各写一个独立 workflow 文件', 'info');
        codeHL([4, 5]);
        if ($('sp-note')) $('sp-note').textContent = 'tests-auth / tests-orders / tests-tickets / tests-payments 四个工作流';
    }, 600);

    State.setTimeout(function () {
        explain('② 关键配置 on.pull_request.paths：仅当 auth 目录任意文件变化才触发本工作流（选择性触发）', 'info');
        codeHL([8, 10]);
        ['sp-auth', 'sp-orders', 'sp-tickets', 'sp-payments'].forEach(function (id) {
            if ($(id)) $(id).style.borderColor = 'var(--blue)';
        });
    }, 2200);

    State.setTimeout(function () {
        explain('③ 来一个 PR：它只改了 auth 与 orders 目录的文件。GitHub 看整个 PR 的改动决定跑哪些', 'info');
        codeHL([9, 10]);
        if ($('sp-pr')) { $('sp-pr').style.borderColor = 'var(--purple)'; $('sp-pr').style.background = 'rgba(168,85,247,0.06)'; }
        if ($('sp-diff')) { $('sp-diff').textContent = '改动文件：auth/src/index.ts  +  orders/src/index.ts'; $('sp-diff').style.color = 'var(--purple)'; }
    }, 3800);

    State.setTimeout(function () {
        explain('④ paths 命中：auth/orders 工作流触发；tickets/payments 没改动 → 整段不跑（省掉无谓测试）', 'info');
        codeHL([16, 18]);
        if ($('sp-auth')) { $('sp-auth').style.borderColor = 'var(--green)'; $('sp-auth').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('sp-auth-st')) { $('sp-auth-st').textContent = '✓ 触发'; $('sp-auth-st').style.color = 'var(--green)'; }
        if ($('sp-orders')) { $('sp-orders').style.borderColor = 'var(--green)'; $('sp-orders').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('sp-orders-st')) { $('sp-orders-st').textContent = '✓ 触发'; $('sp-orders-st').style.color = 'var(--green)'; }
        ['sp-tickets', 'sp-payments'].forEach(function (id) {
            if ($(id)) { $(id).style.opacity = '0.4'; $(id).style.borderStyle = 'dashed'; }
        });
        if ($('sp-tickets-st')) { $('sp-tickets-st').textContent = '— 跳过'; }
        if ($('sp-payments-st')) { $('sp-payments-st').textContent = '— 跳过'; }
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ 两个工作流互不依赖 → 同一 PR 事件同时触发并行执行（而非排队串行）', 'info');
        codeHL([20, 22]);
        var lane = $('sp-lane');
        if (lane) {
            [['auth', 'var(--blue)'], ['orders', 'var(--purple)']].forEach(function (p) {
                var row = document.createElement('div');
                row.style.cssText = 'display:flex;align-items:center;gap:8px';
                row.innerHTML = '<span style="width:64px;font-size:9px;color:' + p[1] + '">' + p[0] + '</span>' +
                    '<div id="sp-bar-' + p[0] + '" style="flex:1;height:12px;background:rgba(255,255,255,0.05);border-radius:6px;overflow:hidden"><div style="height:100%;width:0%;background:' + p[1] + ';transition:width 1.2s"></div></div>';
                lane.appendChild(row);
            });
            State.setTimeout(function () {
                ['auth', 'orders'].forEach(function (n) {
                    var bar = $('sp-bar-' + n);
                    if (bar && bar.firstElementChild) bar.firstElementChild.style.width = '100%';
                });
            }, 100);
        }
    }, 7000);

    State.setTimeout(function () {
        explain('⑥ 对比：一个 workflow 里堆多条 run = 串行（auth 跑完才 orders…），总时长累加', 'warn');
        codeHL([24, 25]);
        if ($('sp-note')) { $('sp-note').innerHTML = '串行：耗时累加（数分钟）　|　并行：两条同时跑，几乎同时完成 ✓'; $('sp-note').style.color = 'var(--text-muted)'; }
    }, 9000);

    State.setTimeout(function () {
        explain('✓ CI 提效：paths 选择性触发省掉无关测试，多 workflow 并行缩短反馈时间', 'success');
        codeHL([26, 27]);
        State.setRunning(mod, false);
    }, 10600);
};

/* ═══════════════════════ 003 托管集群与镜像部署 ═══════════════════════ */
S.hostedClusterDeploy = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🚀 托管集群与镜像部署 =====', 'info');
    explain('PR 合并进 master = 向 master 一次 push → 触发部署：构建镜像 → 推仓库 → 滚动重启拉新镜像', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                    <div id="hc-master" style="text-align:center;padding:8px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:20px">🌿</div><div style="font-size:9px;color:var(--text)">master</div><div style="font-size:8px;color:var(--text-muted)">PR 合并=push</div></div>
                    <div id="hc-pipe0" style="position:relative;flex:1;height:24px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="hc-runner" style="text-align:center;padding:8px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s"><div style="font-size:20px">⚙️</div><div style="font-size:9px;color:var(--text)">deploy-auth</div><div style="font-size:8px;color:var(--text-muted)">Action Runner</div></div>
                </div>
                <div style="margin-top:12px;display:grid;grid-template-columns:1fr 1fr;gap:8px">
                    <div id="hc-build" style="padding:8px 6px;border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.4;transition:all 0.4s"><div style="font-size:16px">🔨</div><div style="font-size:10px;color:var(--text)">docker build</div><div style="font-size:8px;color:var(--text-muted);font-family:var(--mono)">stephengrider/auth</div></div>
                    <div id="hc-hub" style="padding:8px 6px;border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.4;transition:all 0.4s"><div style="font-size:16px">🐳</div><div style="font-size:10px;color:var(--text)">Docker Hub</div><div style="font-size:8px;color:var(--text-muted)">镜像仓库</div></div>
                </div>
                <div id="hc-cluster" style="margin-top:12px;padding:10px;border:1px dashed var(--border);border-radius:8px;transition:all 0.5s">
                    <div style="font-size:10px;color:var(--text-muted)">☸️ 托管集群 · Deployment auth-depl</div>
                    <div style="margin-top:8px;display:flex;gap:6px;justify-content:center">
                        <div id="hc-pod0" style="padding:6px 8px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-dim);font-family:var(--mono);transition:all 0.5s">Pod v1</div>
                        <div id="hc-pod1" style="padding:6px 8px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-dim);font-family:var(--mono);transition:all 0.5s">Pod v1</div>
                        <div id="hc-pod2" style="padding:6px 8px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-dim);font-family:var(--mono);transition:all 0.5s">Pod v1</div>
                    </div>
                </div>
                <div id="hc-flow" style="margin-top:8px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① on push + branches master + paths auth/**：把 PR 合并进 master 实质是一次 push，命中 auth 触发 deploy-auth', 'info');
        codeHL([6, 10]);
        if ($('hc-master')) { $('hc-master').style.borderColor = 'var(--purple)'; $('hc-master').style.background = 'rgba(168,85,247,0.06)'; }
        flyBall($('hc-pipe0'), { dir: 'l2r', label: 'push', color: 'var(--purple)', dur: '0.9s' });
        State.setTimeout(function () {
            if ($('hc-runner')) { $('hc-runner').style.borderColor = 'var(--yellow)'; $('hc-runner').style.background = 'rgba(234,179,8,0.06)'; }
            if ($('hc-flow')) { $('hc-flow').textContent = '⚙️ Runner 启动 deploy-auth 工作流'; $('hc-flow').style.color = 'var(--yellow)'; }
        }, 900);
    }, 600);

    State.setTimeout(function () {
        explain('② checkout 后 docker build -t stephengrider/auth . —— 在 Runner 里把 auth 服务打成新镜像', 'info');
        codeHL([15, 16]);
        if ($('hc-build')) { $('hc-build').style.opacity = '1'; $('hc-build').style.borderColor = 'var(--blue)'; $('hc-build').style.background = 'rgba(59,130,246,0.08)'; }
    }, 2400);

    State.setTimeout(function () {
        explain('③ docker login（密钥从加密 Secret 注入 env，不写进脚本）→ docker push 把镜像推上 Docker Hub', 'info');
        codeHL([17, 21]);
        flyBall($('hc-pipe0'), { dir: 'l2r', label: 'push img', color: 'var(--blue)', dur: '0.9s' });
        if ($('hc-hub')) { $('hc-hub').style.opacity = '1'; $('hc-hub').style.borderColor = 'var(--green)'; $('hc-hub').style.background = 'rgba(34,197,94,0.08)'; }
        if ($('hc-flow')) { $('hc-flow').textContent = '新镜像 stephengrider/auth 已推送到镜像仓库'; $('hc-flow').style.color = 'var(--green)'; }
    }, 4000);

    State.setTimeout(function () {
        explain('④ 用 doctl 装好 CLI 并 kubeconfig save，让 Runner 连上 DigitalOcean 托管的生产集群', 'info');
        codeHL([22, 25]);
        if ($('hc-cluster')) { $('hc-cluster').style.borderColor = 'var(--blue)'; $('hc-cluster').style.borderStyle = 'solid'; }
    }, 5600);

    State.setTimeout(function () {
        explain('⑤ kubectl rollout restart deployment auth-depl —— 逐个用新镜像替换旧 Pod（滚动更新，零停机）', 'info');
        codeHL([26]);
        ['hc-pod0', 'hc-pod1', 'hc-pod2'].forEach(function (id, i) {
            State.setTimeout(function () {
                var el = $(id);
                if (el) { el.textContent = 'Pod v2'; el.style.borderColor = 'var(--green)'; el.style.background = 'rgba(34,197,94,0.12)'; el.style.color = 'var(--green)'; }
            }, 400 + i * 500);
        });
        if ($('hc-flow')) { $('hc-flow').textContent = '滚动重启：v1 → v2 一个一个换，期间始终有 Pod 在服务'; $('hc-flow').style.color = 'var(--text-muted)'; }
    }, 7200);

    State.setTimeout(function () {
        explain('✓ 持续部署链路打通：合并 master → 构建镜像 → 推仓库 → rollout restart 拉新镜像，新代码自动上线', 'success');
        codeHL([28, 30]);
        if ($('hc-cluster')) { $('hc-cluster').style.borderColor = 'var(--green)'; $('hc-cluster').style.background = 'rgba(34,197,94,0.06)'; }
        State.setRunning(mod, false);
    }, 9400);
};

/* ═══════════════════════ 004 Prod/Dev 清单与 Secret ═══════════════════════ */
S.prodVsDevManifest = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🗂️ Prod / Dev 清单差异 =====', 'info');
    explain('通用清单放 k8s/，dev 与 prod 各有专属目录；Ingress host 不同，生产 Secret 手动建、新集群单独装 Ingress', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div id="pv-common" style="padding:8px;border:1px solid var(--border);border-radius:8px;text-align:center;margin-bottom:10px;transition:all 0.5s"><div style="font-size:10px;color:var(--text)">📁 infra/k8s/（通用清单 · dev 与 prod 都 apply）</div><div style="font-size:8px;color:var(--text-muted);font-family:var(--mono)">各 Deployment / Service</div></div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
                    <div id="pv-dev" style="padding:8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--text);text-align:center;font-weight:bold">💻 DEV</div>
                        <div id="pv-dev1" style="margin-top:6px;font-size:9px;color:var(--text-dim);min-height:14px">集群：本地</div>
                        <div id="pv-dev2" style="margin-top:4px;font-size:9px;color:var(--text-dim);min-height:14px">部署：Skaffold 热同步</div>
                        <div id="pv-dev3" style="margin-top:4px;font-size:9px;color:var(--text-dim);min-height:14px">目录：k8s + k8s-dev</div>
                        <div id="pv-dev4" style="margin-top:4px;font-size:9px;color:var(--text-dim);font-family:var(--mono);min-height:14px">host: ticketing.dev</div>
                    </div>
                    <div id="pv-prod" style="padding:8px;border:1px solid var(--border);border-radius:8px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--text);text-align:center;font-weight:bold">☁️ PROD</div>
                        <div id="pv-prod1" style="margin-top:6px;font-size:9px;color:var(--text-dim);min-height:14px">集群：云托管</div>
                        <div id="pv-prod2" style="margin-top:4px;font-size:9px;color:var(--text-dim);min-height:14px">部署：deploy Action apply</div>
                        <div id="pv-prod3" style="margin-top:4px;font-size:9px;color:var(--text-dim);min-height:14px">目录：k8s + k8s-prod</div>
                        <div id="pv-prod4" style="margin-top:4px;font-size:9px;color:var(--text-dim);font-family:var(--mono);min-height:14px">host: 真实域名</div>
                    </div>
                </div>
                <div id="pv-secret" style="margin-top:10px;padding:8px;border:1px dashed var(--border);border-radius:8px;opacity:0.4;transition:all 0.5s"><div style="font-size:9px;color:var(--text);font-family:var(--mono)">kubectl create secret generic jwt-secret …</div><div style="font-size:8px;color:var(--text-muted)">生产密钥手动建，不进镜像/代码/清单</div></div>
                <div id="pv-ingress" style="margin-top:8px;padding:8px;border:1px dashed var(--border);border-radius:8px;opacity:0.4;transition:all 0.5s"><div style="font-size:9px;color:var(--text)">新生产集群是空的 → 单独装一次 Ingress-Nginx 控制器</div></div>
                <div id="pv-note" style="margin-top:8px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 清单按目录拆：k8s/ 通用，k8s-dev/ 仅开发，k8s-prod/ 仅生产 —— 差异集中在各自目录', 'info');
        codeHL([4, 7]);
        if ($('pv-common')) { $('pv-common').style.borderColor = 'var(--purple)'; $('pv-common').style.background = 'rgba(168,85,247,0.06)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② dev：Skaffold 本地热同步，manifests 带上 k8s/*.yaml + k8s-dev/*.yaml（含开发用 ingress）', 'info');
        codeHL([9, 15]);
        if ($('pv-dev')) { $('pv-dev').style.borderColor = 'var(--blue)'; $('pv-dev').style.background = 'rgba(59,130,246,0.06)'; }
        ['pv-dev1', 'pv-dev2', 'pv-dev3'].forEach(function (id) { if ($(id)) $(id).style.color = 'var(--blue)'; });
    }, 2200);

    State.setTimeout(function () {
        explain('③ prod：部署 Action 同时 apply infra/k8s 与 infra/k8s-prod（去掉开发专用、用生产 ingress）', 'info');
        codeHL([17, 20]);
        if ($('pv-prod')) { $('pv-prod').style.borderColor = 'var(--green)'; $('pv-prod').style.background = 'rgba(34,197,94,0.06)'; }
        ['pv-prod1', 'pv-prod2', 'pv-prod3'].forEach(function (id) { if ($(id)) $(id).style.color = 'var(--green)'; });
    }, 3800);

    State.setTimeout(function () {
        explain('④ 核心差异在 Ingress host：dev 用 ticketing.dev，prod 用真实域名 —— 同结构不同 host', 'warn');
        codeHL([6, 7]);
        if ($('pv-dev4')) { $('pv-dev4').style.color = 'var(--yellow)'; }
        if ($('pv-prod4')) { $('pv-prod4').style.color = 'var(--yellow)'; }
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ 生产密钥不进镜像/代码/清单：用 kubectl 手动在生产集群里建 Secret，Deployment 经 secretKeyRef 注入', 'info');
        codeHL([22, 24]);
        if ($('pv-secret')) { $('pv-secret').style.opacity = '1'; $('pv-secret').style.borderColor = 'var(--pink)'; $('pv-secret').style.borderStyle = 'solid'; $('pv-secret').style.background = 'rgba(236,72,153,0.06)'; }
    }, 7000);

    State.setTimeout(function () {
        explain('⑥ 新建的生产集群是空的、没有 Ingress 控制器 → 需单独 apply 一次 Ingress-Nginx', 'info');
        codeHL([26, 27]);
        if ($('pv-ingress')) { $('pv-ingress').style.opacity = '1'; $('pv-ingress').style.borderColor = 'var(--blue)'; $('pv-ingress').style.borderStyle = 'solid'; }
    }, 8600);

    State.setTimeout(function () {
        explain('✓ 一套通用清单 + 两个环境专属目录：dev/prod 共享主体、各自覆盖 host 与密钥，互不污染', 'success');
        codeHL([4, 7]);
        if ($('pv-note')) { $('pv-note').textContent = '通用 k8s/ 复用；k8s-dev / k8s-prod 只装各自差异 ✓'; $('pv-note').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 10200);
};

/* ═══════════════════════ 005 域名配置与上线 ═══════════════════════ */
S.domainGoLive = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🌐 域名配置与上线 =====', 'info');
    explain('买域名 → DNS 解析指向集群 LoadBalancer 公网 IP → Ingress 配真实 host → 公网用户访问域名走通票务系统', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:4px">
                    <div id="dg-user" style="flex:1;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:8px;opacity:0.4;transition:all 0.5s"><div style="font-size:18px">👤</div><div style="font-size:9px;color:var(--text)">公网用户</div></div>
                    <div id="dg-p0" style="position:relative;width:20px;height:20px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="dg-dns" style="flex:1;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:8px;opacity:0.4;transition:all 0.5s"><div style="font-size:18px">📇</div><div style="font-size:9px;color:var(--text)">DNS</div><div style="font-size:7px;color:var(--text-muted)">A @ → IP</div></div>
                    <div id="dg-p1" style="position:relative;width:20px;height:20px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="dg-lb" style="flex:1;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:8px;opacity:0.4;transition:all 0.5s"><div style="font-size:18px">⚖️</div><div style="font-size:9px;color:var(--text)">LoadBalancer</div><div style="font-size:7px;color:var(--text-muted)">集群入口 IP</div></div>
                    <div id="dg-p2" style="position:relative;width:20px;height:20px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="dg-ing" style="flex:1;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:8px;opacity:0.4;transition:all 0.5s"><div style="font-size:18px">🚦</div><div style="font-size:9px;color:var(--text)">Ingress</div><div style="font-size:7px;color:var(--text-muted)">按 host/path</div></div>
                    <div id="dg-p3" style="position:relative;width:20px;height:20px;background:rgba(0,0,0,0.25);border-radius:4px"></div>
                    <div id="dg-svc" style="flex:1;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:8px;opacity:0.4;transition:all 0.5s"><div style="font-size:18px">🎟️</div><div style="font-size:9px;color:var(--text)">各服务</div><div style="font-size:7px;color:var(--text-muted)">auth-srv…</div></div>
                </div>
                <div id="dg-host" style="margin-top:12px;padding:8px;border:1px dashed var(--border);border-radius:8px;text-align:center;font-family:var(--mono);font-size:10px;color:var(--text-dim);transition:all 0.5s">host: ticketing.dev</div>
                <div id="dg-flow" style="margin-top:8px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 在域名商买域名，把 Name Servers 改成云厂商的 Custom DNS（ns1/ns2/ns3.digitalocean.com）', 'info');
        codeHL([4, 5]);
        if ($('dg-user')) { $('dg-user').style.opacity = '1'; $('dg-user').style.borderColor = 'var(--blue)'; }
        if ($('dg-flow')) { $('dg-flow').textContent = '域名托管权交给云厂商 DNS'; $('dg-flow').style.color = 'var(--blue)'; }
    }, 600);

    State.setTimeout(function () {
        explain('② 云控制台加解析记录：A @ → 集群 LoadBalancer 公网 IP；CNAME www → @（www 也进同一入口）', 'info');
        codeHL([7, 10]);
        if ($('dg-dns')) { $('dg-dns').style.opacity = '1'; $('dg-dns').style.borderColor = 'var(--purple)'; $('dg-dns').style.background = 'rgba(168,85,247,0.06)'; }
        if ($('dg-lb')) { $('dg-lb').style.opacity = '1'; $('dg-lb').style.borderColor = 'var(--purple)'; }
        flyBall($('dg-p1'), { dir: 'l2r', label: 'A→IP', color: 'var(--purple)', dur: '0.9s' });
    }, 2200);

    State.setTimeout(function () {
        explain('③ 改生产 Ingress 的 host：由 ticketing.dev 换成真实域名 www.ticketing-app.xyz', 'info');
        codeHL([19, 21]);
        if ($('dg-ing')) { $('dg-ing').style.opacity = '1'; $('dg-ing').style.borderColor = 'var(--blue)'; }
        if ($('dg-host')) { $('dg-host').textContent = 'host: www.ticketing-app.xyz'; $('dg-host').style.color = 'var(--green)'; $('dg-host').style.borderColor = 'var(--green)'; $('dg-host').style.borderStyle = 'solid'; }
    }, 3800);

    State.setTimeout(function () {
        explain('④ Ingress 按 host + path 把流量分发给后端服务：/api/users 命中 auth-srv:3000', 'info');
        codeHL([24, 27]);
        if ($('dg-svc')) { $('dg-svc').style.opacity = '1'; $('dg-svc').style.borderColor = 'var(--blue)'; }
        flyBall($('dg-p3'), { dir: 'l2r', label: '/api/users', color: 'var(--blue)', dur: '0.9s' });
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ 提 PR 合并 master → deploy-manifests apply 生产清单 → 等 DNS 生效（约 10~15 分钟）', 'info');
        codeHL([29, 30]);
        if ($('dg-flow')) { $('dg-flow').textContent = '清单已 apply，等待 DNS 全球生效…'; $('dg-flow').style.color = 'var(--yellow)'; }
    }, 7000);

    State.setTimeout(function () {
        explain('✓ 全链路点亮：用户 → DNS 解析到 LoadBalancer IP → Ingress 按 host/path 分发 → 各服务，正式上线', 'success');
        codeHL([31]);
        ['dg-user', 'dg-dns', 'dg-lb', 'dg-ing', 'dg-svc'].forEach(function (id) {
            if ($(id)) { $(id).style.borderColor = 'var(--green)'; $(id).style.background = 'rgba(34,197,94,0.08)'; $(id).style.opacity = '1'; }
        });
        if ($('dg-flow')) { $('dg-flow').textContent = '🎉 浏览器访问真实域名 → 整个票务系统走通'; $('dg-flow').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 8600);
};

})(window.Simulators);
