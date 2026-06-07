/**
 * 模块四 · Kubernetes 编排 —— 动画模拟器
 * 知识点: whyK8s / k8sTerminology / podSim / deploymentSim /
 *         serviceTypes / clusterIpCommunication / ingressNginx / skaffoldSim
 *
 * 画机制本身：期望状态持续调和（reconcile）/ 对象层级 / 调度器分 Pod /
 * 自愈 + 滚动更新逐个替换 / 四类 Service 访问路径 / Service 名 + DNS 解析 /
 * Ingress 按 path 分发 / Skaffold 监听→重建/同步→应用 的开发循环。
 * 每步用 codeHL 点亮 codes/code-4-k8s.js 对应行（行号不越界）。
 * 素材忠实取材自课程 04 模块字幕。
 */
(function (S) {

    /* ═══════════════════════ 001 为什么需要 Kubernetes ═══════════════════════ */
    S.whyK8s = function (mod) {
        const { $, explain, State } = Utils;

        explain('===== ☸️ 为什么需要 Kubernetes =====', 'info');
        explain('手动 docker run 管几十个容器是灾难；K8s 让你只声明「期望状态」，由它持续调和', 'info');

        if ($('dynamic-visual')) {
            $('dynamic-visual').innerHTML = `
                <div style="padding:12px;width:100%">
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start">
                        <div id="wk-old" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:12px;transition:all 0.5s">
                            <div style="font-size:12px;color:var(--text-dim);font-weight:bold;text-align:center;margin-bottom:8px">手动管理（docker run）</div>
                            <div id="wk-old-grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">
                                <div class="wk-c" id="wk-c0" style="text-align:center;padding:8px 2px;border:1px solid var(--border);border-radius:6px;font-size:14px;transition:all 0.4s">📦</div>
                                <div class="wk-c" id="wk-c1" style="text-align:center;padding:8px 2px;border:1px solid var(--border);border-radius:6px;font-size:14px;transition:all 0.4s">📦</div>
                                <div class="wk-c" id="wk-c2" style="text-align:center;padding:8px 2px;border:1px solid var(--border);border-radius:6px;font-size:14px;transition:all 0.4s">📦</div>
                                <div class="wk-c" id="wk-c3" style="text-align:center;padding:8px 2px;border:1px solid var(--border);border-radius:6px;font-size:14px;transition:all 0.4s">📦</div>
                            </div>
                            <div id="wk-old-status" style="margin-top:8px;font-size:9px;color:var(--text-muted);text-align:center;min-height:28px">需要人工逐个照看…</div>
                        </div>
                        <div id="wk-new" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:12px;transition:all 0.5s">
                            <div style="font-size:12px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:8px">K8s 声明式（reconcile）</div>
                            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                                <div id="wk-desired" style="text-align:center;padding:6px 8px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-dim)">期望<br><b style="color:var(--blue);font-size:13px">3</b></div>
                                <div id="wk-loop" style="font-size:18px;color:var(--text-muted);transition:all 0.4s">🔄</div>
                                <div id="wk-actual" style="text-align:center;padding:6px 8px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-dim)">实际<br><b id="wk-actual-n" style="color:var(--green);font-size:13px">3</b></div>
                            </div>
                            <div id="wk-new-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px">
                                <div class="wk-p" id="wk-p0" style="text-align:center;padding:8px 2px;border:1px solid var(--green);border-radius:6px;font-size:14px;background:rgba(34,197,94,0.08);transition:all 0.4s">🟢</div>
                                <div class="wk-p" id="wk-p1" style="text-align:center;padding:8px 2px;border:1px solid var(--green);border-radius:6px;font-size:14px;background:rgba(34,197,94,0.08);transition:all 0.4s">🟢</div>
                                <div class="wk-p" id="wk-p2" style="text-align:center;padding:8px 2px;border:1px solid var(--green);border-radius:6px;font-size:14px;background:rgba(34,197,94,0.08);transition:all 0.4s">🟢</div>
                            </div>
                            <div id="wk-new-status" style="margin-top:8px;font-size:9px;color:var(--text-muted);text-align:center;min-height:28px">实际 == 期望，集群稳定</div>
                        </div>
                    </div>
                </div>`;
        }

        State.setTimeout(function () {
            explain('① 旧办法：手动 docker run 一个个启动几十个容器，全靠人脑记住谁在跑、跑在哪', 'info');
            codeHL([5, 7]);
            if ($('wk-old')) $('wk-old').style.borderColor = 'var(--yellow)';
        }, 600);

        State.setTimeout(function () {
            explain('② 灾难发生：某个容器崩了 —— 手动模式下没人自动发现，它就一直躺平，服务受损', 'warn');
            codeHL([8, 10]);
            var c = $('wk-c2');
            if (c) { c.textContent = '💥'; c.style.borderColor = 'var(--red)'; c.style.background = 'rgba(239,68,68,0.12)'; }
            if ($('wk-old-status')) { $('wk-old-status').textContent = '⚠️ 容器崩溃无人重启 / 扩容靠手敲 / IP 多变联网全靠人工记'; $('wk-old-status').style.color = 'var(--red)'; }
        }, 2200);

        State.setTimeout(function () {
            explain('③ 新办法：你只声明「期望状态」——我要 3 个 posts 副本，不写「一步步怎么做」', 'info');
            codeHL([12, 16]);
            if ($('wk-new')) $('wk-new').style.borderColor = 'var(--blue)';
            if ($('wk-desired')) $('wk-desired').style.borderColor = 'var(--blue)';
        }, 3900);

        State.setTimeout(function () {
            explain('④ K8s 控制循环 reconcile(期望, 实际) 永不停歇：先看到实际==期望，集群稳定', 'info');
            codeHL([18, 19]);
            if ($('wk-loop')) $('wk-loop').style.color = 'var(--blue)';
        }, 5600);

        State.setTimeout(function () {
            explain('⑤ 同样有 Pod 崩溃，但这次实际(2) < 期望(3)，调和循环立刻察觉到偏差', 'warn');
            codeHL([19, 20]);
            var p = $('wk-p2');
            if (p) { p.textContent = '💥'; p.style.borderColor = 'var(--red)'; p.style.background = 'rgba(239,68,68,0.12)'; }
            if ($('wk-actual-n')) $('wk-actual-n').textContent = '2';
            if ($('wk-new-status')) { $('wk-new-status').textContent = '检测到偏差：实际 2 < 期望 3 → 准备自愈'; $('wk-new-status').style.color = 'var(--yellow)'; }
        }, 7300);

        State.setTimeout(function () {
            explain('⑥ 自愈：K8s 自动新建一个 Pod，把实际重新拉回到期望的 3 个，无需人工介入', 'success');
            codeHL([21, 22]);
            var p = $('wk-p2');
            if (p) { p.textContent = '🟢'; p.style.borderColor = 'var(--green)'; p.style.background = 'rgba(34,197,94,0.08)'; }
            if ($('wk-actual-n')) { $('wk-actual-n').textContent = '3'; }
            if ($('wk-loop')) $('wk-loop').style.color = 'var(--green)';
            if ($('wk-new-status')) { $('wk-new-status').textContent = '✓ 已自动重建，实际 == 期望，持续维持'; $('wk-new-status').style.color = 'var(--green)'; }
        }, 9000);

        State.setTimeout(function () {
            explain('✓ 一句话：你声明目标，K8s 负责达成并持续维持（自愈 / 扩缩 / 调度都自动化）', 'success');
            codeHL([1, 2]);
            State.setRunning(mod, false);
        }, 10800);
    };

    /* ═══════════════════════ 002 核心术语与配置文件 ═══════════════════════ */
    S.k8sTerminology = function (mod) {
        const { $, explain, State } = Utils;

        explain('===== 📖 K8s 核心术语与配置文件 =====', 'info');
        explain('Cluster ⊃ Node ⊃ Pod，外加 Deployment（管副本）/ Service（管网络），全用 YAML 声明', 'info');

        if ($('dynamic-visual')) {
            $('dynamic-visual').innerHTML = `
                <div style="padding:12px;width:100%">
                    <div style="display:grid;grid-template-columns:1.25fr 1fr;gap:14px;align-items:start">
                        <div id="kt-cluster" style="border:1px solid var(--border);border-radius:10px;padding:10px;transition:all 0.5s">
                            <div style="font-size:11px;color:var(--text-dim);font-weight:bold;margin-bottom:6px">🌐 Cluster · 一组 Node + Master</div>
                            <div id="kt-node" style="border:1px dashed var(--border);border-radius:8px;padding:10px;transition:all 0.5s">
                                <div style="font-size:10px;color:var(--text-dim);margin-bottom:6px">🖥️ Node · 一台虚拟机（本地默认 1 个）</div>
                                <div style="display:flex;gap:8px">
                                    <div id="kt-pod0" style="flex:1;border:1px solid var(--border);border-radius:6px;padding:8px;text-align:center;transition:all 0.4s">
                                        <div style="font-size:9px;color:var(--text-muted)">Pod（最小单元）</div>
                                        <div style="font-size:18px">📦</div>
                                        <div style="font-size:8px;color:var(--text-muted)">container</div>
                                    </div>
                                    <div id="kt-pod1" style="flex:1;border:1px solid var(--border);border-radius:6px;padding:8px;text-align:center;transition:all 0.4s">
                                        <div style="font-size:9px;color:var(--text-muted)">Pod（最小单元）</div>
                                        <div style="font-size:18px">📦</div>
                                        <div style="font-size:8px;color:var(--text-muted)">container</div>
                                    </div>
                                </div>
                            </div>
                            <div style="display:flex;gap:8px;margin-top:8px">
                                <div id="kt-depl" style="flex:1;border:1px solid var(--border);border-radius:6px;padding:6px;text-align:center;font-size:9px;color:var(--text-muted);transition:all 0.4s">📋 Deployment<br>管一组相同 Pod</div>
                                <div id="kt-svc" style="flex:1;border:1px solid var(--border);border-radius:6px;padding:6px;text-align:center;font-size:9px;color:var(--text-muted);transition:all 0.4s">🔌 Service<br>好记 URL 找 Pod</div>
                            </div>
                        </div>
                        <div style="border:1px solid var(--border);border-radius:10px;padding:10px;background:rgba(0,0,0,0.25)">
                            <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:6px">📄 一切皆 YAML 声明式</div>
                            <pre id="kt-yaml" style="font-family:var(--mono);font-size:10px;color:var(--text-dim);line-height:1.6;margin:0">apiVersion: v1
kind: <span id="kt-kind" style="color:var(--text-muted)">Pod</span>
metadata:
  name: posts
spec:
  containers:
    - name: posts
      image: ...</pre>
                            <div id="kt-yaml-note" style="margin-top:8px;font-size:9px;color:var(--text-muted);min-height:14px">kind 决定你要创建哪种对象</div>
                        </div>
                    </div>
                </div>`;
        }

        State.setTimeout(function () {
            explain('① Cluster（集群）：一组 Node 加一个 Master，是运行我们代码的全部基础设施', 'info');
            codeHL([4, 4]);
            if ($('kt-cluster')) { $('kt-cluster').style.borderColor = 'var(--blue)'; $('kt-cluster').style.background = 'rgba(0,229,255,0.05)'; }
        }, 600);

        State.setTimeout(function () {
            explain('② Node（节点）：一台虚拟机，运行我们丢给集群的容器；本地默认 1 个，上线可成百上千', 'info');
            codeHL([5, 6]);
            if ($('kt-node')) { $('kt-node').style.borderColor = 'var(--green)'; $('kt-node').style.background = 'rgba(34,197,94,0.05)'; }
        }, 2200);

        State.setTimeout(function () {
            explain('③ Pod（最小部署单元）：包裹一个（或紧密相关的几个）容器；本课中 Pod 与容器近似 1:1', 'info');
            codeHL([7, 8]);
            ['kt-pod0', 'kt-pod1'].forEach(function (id) {
                var el = $(id);
                if (el) { el.style.borderColor = 'var(--yellow)'; el.style.background = 'rgba(234,179,8,0.08)'; }
            });
        }, 3800);

        State.setTimeout(function () {
            explain('④ Deployment 监控一组相同 Pod（崩了自动重建）；Service 提供好记 URL 让别人找到 Pod', 'info');
            codeHL([10, 14]);
            if ($('kt-depl')) { $('kt-depl').style.borderColor = 'var(--purple)'; $('kt-depl').style.color = 'var(--text)'; }
            if ($('kt-svc')) { $('kt-svc').style.borderColor = 'var(--pink)'; $('kt-svc').style.color = 'var(--text)'; }
        }, 5400);

        State.setTimeout(function () {
            explain('⑤ 所有对象都用 YAML 声明式描述：kind 指定对象类型，kubectl apply 把声明喂给集群', 'info');
            codeHL([16, 24]);
            if ($('kt-kind')) { $('kt-kind').style.color = 'var(--blue)'; }
            if ($('kt-yaml-note')) { $('kt-yaml-note').textContent = '把 kind 改成 Deployment / Service 即可声明其他对象'; $('kt-yaml-note').style.color = 'var(--text-dim)'; }
        }, 7000);

        State.setTimeout(function () {
            explain('✓ 术语地基铺好：Cluster→Node→Pod 的层级，Deployment 管副本、Service 管网络，全靠 YAML', 'success');
            codeHL([25, 25]);
            State.setRunning(mod, false);
        }, 8800);
    };

    /* ═══════════════════════ 003 Pod 与调度 ═══════════════════════ */
    S.podSim = function (mod) {
        const { $, explain, State } = Utils;

        explain('===== 📦 Pod 与调度 =====', 'info');
        explain('写一份 Pod YAML 声明要跑哪个镜像 → kubectl apply → 调度器挑一台 Node 把它跑起来', 'info');

        if ($('dynamic-visual')) {
            $('dynamic-visual').innerHTML = `
                <div style="padding:12px;width:100%">
                    <div style="display:flex;align-items:center;gap:12px">
                        <div id="ps-yaml" style="flex:0 0 150px;border:1px solid var(--border);border-radius:8px;padding:8px;background:rgba(0,0,0,0.25);transition:all 0.4s">
                            <div style="font-size:9px;color:var(--text-dim);margin-bottom:4px">posts.yaml</div>
                            <pre style="font-family:var(--mono);font-size:9px;color:var(--text-dim);line-height:1.5;margin:0">kind: Pod
metadata:
  name: posts
spec:
  containers:
  - image:
    posts:0.0.1</pre>
                        </div>
                        <div id="ps-apply" style="flex:0 0 70px;text-align:center;font-size:9px;color:var(--text-muted);transition:all 0.4s">
                            <div style="font-size:16px">➡️</div>
                            kubectl<br>apply -f
                        </div>
                        <div id="ps-sched" style="flex:0 0 80px;text-align:center;padding:8px 4px;border:1px dashed var(--text-muted);border-radius:8px;font-size:9px;color:var(--text-muted);transition:all 0.4s">
                            🧭 Scheduler<br>挑选 Node
                        </div>
                        <div style="flex:1">
                            <div style="font-size:10px;color:var(--text-dim);margin-bottom:6px;text-align:center">Cluster · 可用 Node</div>
                            <div style="display:flex;gap:8px">
                                <div class="ps-node" id="ps-node0" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;min-height:64px;transition:all 0.4s"><div style="font-size:9px;color:var(--text-muted)">Node A</div><div style="font-size:16px">🖥️</div><div id="ps-slot0" style="font-size:9px;color:var(--text-muted);min-height:14px"></div></div>
                                <div class="ps-node" id="ps-node1" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px;text-align:center;min-height:64px;transition:all 0.4s"><div style="font-size:9px;color:var(--text-muted)">Node B</div><div style="font-size:16px">🖥️</div><div id="ps-slot1" style="font-size:9px;color:var(--text-muted);min-height:14px"></div></div>
                            </div>
                        </div>
                    </div>
                    <div id="ps-status" style="margin-top:12px;text-align:center;font-family:var(--mono);font-size:10px;color:var(--text-muted);min-height:16px"></div>
                </div>`;
        }

        State.setTimeout(function () {
            explain('① 先重建镜像并打版本标签（posts:0.0.1），这样配置里能精确引用这一份镜像', 'info');
            codeHL([4, 5]);
            if ($('ps-status')) $('ps-status').textContent = '$ docker build -t stephengrider/posts:0.0.1 .';
        }, 600);

        State.setTimeout(function () {
            explain('② 写 Pod 配置：kind: Pod、metadata.name、spec.containers 里声明镜像', 'info');
            codeHL([8, 15]);
            if ($('ps-yaml')) { $('ps-yaml').style.borderColor = 'var(--blue)'; $('ps-yaml').style.background = 'rgba(0,229,255,0.06)'; }
        }, 2200);

        State.setTimeout(function () {
            explain('③ kubectl apply -f posts.yaml：把声明喂给集群，请求创建一个 Pod 对象', 'info');
            codeHL([17, 18]);
            if ($('ps-apply')) $('ps-apply').style.color = 'var(--blue)';
            if ($('ps-status')) $('ps-status').textContent = '$ kubectl apply -f posts.yaml  ->  pod/posts created';
        }, 3800);

        State.setTimeout(function () {
            explain('④ 调度器 Scheduler 介入：在所有可用 Node 里挑一台合适的，把这个 Pod 放上去', 'info');
            codeHL([19, 19]);
            if ($('ps-sched')) { $('ps-sched').style.borderColor = 'var(--purple)'; $('ps-sched').style.color = 'var(--purple)'; }
            if ($('ps-node0')) $('ps-node0').style.borderColor = 'var(--purple)';
            if ($('ps-node1')) $('ps-node1').style.borderColor = 'var(--purple)';
        }, 5400);

        State.setTimeout(function () {
            explain('　 调度结果：选中 Node A，Pod 被放置到它上面', 'info');
            codeHL([19, 19]);
            if ($('ps-node0')) { $('ps-node0').style.borderColor = 'var(--green)'; $('ps-node0').style.background = 'rgba(34,197,94,0.08)'; }
            if ($('ps-slot0')) { $('ps-slot0').textContent = '📦 posts'; }
            if ($('ps-node1')) $('ps-node1').style.borderColor = 'var(--border)';
        }, 7000);

        State.setTimeout(function () {
            explain('⑤ kubectl get pods 查看：posts 状态 Running，1/1 就绪 —— Pod 已在 Node 上跑起来', 'success');
            codeHL([21, 24]);
            if ($('ps-status')) { $('ps-status').textContent = 'NAME    READY   STATUS    RESTARTS   AGE\nposts   1/1     Running   0          50s'; $('ps-status').style.color = 'var(--green)'; }
        }, 8600);

        State.setTimeout(function () {
            explain('✓ Pod 是 K8s 调度的最小单位：你声明镜像，调度器负责挑 Node 把它运行起来', 'success');
            codeHL([1, 2]);
            State.setRunning(mod, false);
        }, 10400);
    };

    /* ═══════════════════════ 004 Deployment 与滚动更新 ═══════════════════════ */
    S.deploymentSim = function (mod) {
        const { $, explain, State } = Utils;

        explain('===== 📋 Deployment 与滚动更新 =====', 'info');
        explain('声明 replicas: 3 持续维持；Pod 挂了自愈重建；改镜像时逐个替换旧 Pod，零停机', 'info');

        if ($('dynamic-visual')) {
            $('dynamic-visual').innerHTML = `
                <div style="padding:12px;width:100%">
                    <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:10px">
                        <div id="dp-ctrl" style="border:1px solid var(--border);border-radius:8px;padding:6px 10px;font-size:10px;color:var(--text-dim);transition:all 0.4s">📋 Deployment <b style="color:var(--blue)">posts-depl</b> · replicas: <b id="dp-rep" style="color:var(--blue)">3</b></div>
                    </div>
                    <div id="dp-pods" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">
                        <div class="dp-pod" id="dp-p0" style="border:1px solid var(--green);border-radius:8px;padding:10px;text-align:center;background:rgba(34,197,94,0.08);transition:all 0.4s"><div style="font-size:20px">🟢</div><div style="font-size:9px;color:var(--text-muted)">Pod · <span class="dp-v">v1</span></div></div>
                        <div class="dp-pod" id="dp-p1" style="border:1px solid var(--green);border-radius:8px;padding:10px;text-align:center;background:rgba(34,197,94,0.08);transition:all 0.4s"><div style="font-size:20px">🟢</div><div style="font-size:9px;color:var(--text-muted)">Pod · <span class="dp-v">v1</span></div></div>
                        <div class="dp-pod" id="dp-p2" style="border:1px solid var(--green);border-radius:8px;padding:10px;text-align:center;background:rgba(34,197,94,0.08);transition:all 0.4s"><div style="font-size:20px">🟢</div><div style="font-size:9px;color:var(--text-muted)">Pod · <span class="dp-v">v1</span></div></div>
                    </div>
                    <div id="dp-status" style="margin-top:12px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px">期望 3 个 v1 副本，全部 Running</div>
                </div>`;
        }

        State.setTimeout(function () {
            explain('① 不直接管 Pod，而是写 Deployment 声明「我要 3 个相同副本」（replicas: 3）', 'info');
            codeHL([4, 9]);
            if ($('dp-ctrl')) { $('dp-ctrl').style.borderColor = 'var(--blue)'; $('dp-ctrl').style.background = 'rgba(0,229,255,0.06)'; }
        }, 600);

        State.setTimeout(function () {
            explain('② 模板 template 定义每个副本长什么样（标签 + 容器镜像），Deployment 据此造 Pod', 'info');
            codeHL([13, 20]);
            ['dp-p0', 'dp-p1', 'dp-p2'].forEach(function (id) { var el = $(id); if (el) el.style.boxShadow = '0 0 10px rgba(34,197,94,0.3)'; });
        }, 2200);

        State.setTimeout(function () {
            explain('③ 职责一 · 自愈：某个 Pod 突然崩溃消失，副本数掉到 2，不再满足期望', 'warn');
            codeHL([22, 22]);
            var p = $('dp-p1');
            if (p) { p.innerHTML = '<div style="font-size:20px">💥</div><div style="font-size:9px;color:var(--red)">Pod 崩溃</div>'; p.style.borderColor = 'var(--red)'; p.style.background = 'rgba(239,68,68,0.12)'; p.style.boxShadow = 'none'; }
            if ($('dp-status')) { $('dp-status').textContent = '检测到 1 个 Pod 崩溃：当前 2 / 期望 3'; $('dp-status').style.color = 'var(--yellow)'; }
        }, 3900);

        State.setTimeout(function () {
            explain('　 Deployment 立刻重建一个新 Pod，把副本数拉回 3 —— 全自动，无需人工', 'success');
            codeHL([22, 22]);
            var p = $('dp-p1');
            if (p) { p.innerHTML = '<div style="font-size:20px">🟢</div><div style="font-size:9px;color:var(--text-muted)">Pod · <span class="dp-v">v1</span></div>'; p.style.borderColor = 'var(--green)'; p.style.background = 'rgba(34,197,94,0.08)'; }
            if ($('dp-status')) { $('dp-status').textContent = '✓ 已自愈重建，恢复到 3 / 3'; $('dp-status').style.color = 'var(--green)'; }
        }, 5600);

        State.setTimeout(function () {
            explain('④ 职责二 · 滚动更新：改镜像版本到 v2 后 kubectl apply，开始逐个替换（零停机）', 'info');
            codeHL([23, 25]);
            if ($('dp-status')) { $('dp-status').textContent = 'kubectl apply -> deployment configured，开始滚动更新 v1 → v2'; $('dp-status').style.color = 'var(--blue)'; }
        }, 7300);

        // 滚动更新：逐个替换 v1 -> v2
        ['dp-p0', 'dp-p1', 'dp-p2'].forEach(function (id, i) {
            State.setTimeout(function () {
                var p = $(id);
                if (p) { p.innerHTML = '<div style="font-size:20px">🔵</div><div style="font-size:9px;color:var(--blue)">Pod · v2</div>'; p.style.borderColor = 'var(--blue)'; p.style.background = 'rgba(0,229,255,0.08)'; }
                explain('　 替换第 ' + (i + 1) + ' / 3 个：新 v2 Pod 起来后，对应旧 v1 Pod 退场（其余仍在服务）', 'info');
                codeHL([24, 24]);
                if ($('dp-status')) $('dp-status').textContent = '滚动更新中：已切换 ' + (i + 1) + ' / 3 个到 v2，服务全程不中断';
            }, 8400 + i * 1100);
        });

        State.setTimeout(function () {
            explain('✓ Deployment 是「Pod 管理者」：声明副本数持续维持 + 滚动更新逐个替换，保证零停机', 'success');
            codeHL([26, 26]);
            if ($('dp-status')) { $('dp-status').textContent = '✓ 全部 3 个副本已更新到 v2，零停机完成'; $('dp-status').style.color = 'var(--green)'; }
            State.setRunning(mod, false);
        }, 8400 + 3 * 1100 + 400);
    };

    /* ═══════════════════════ 005 Service 四种类型 ═══════════════════════ */
    S.serviceTypes = function (mod) {
        const { $, explain, State } = Utils;

        explain('===== 🔌 Service 四种类型 =====', 'info');
        explain('Pod IP 多变，Service 提供稳定入口：ClusterIP / NodePort / LoadBalancer / ExternalName', 'info');

        if ($('dynamic-visual')) {
            $('dynamic-visual').innerHTML = `
                <div style="padding:12px;width:100%">
                    <div style="display:flex;flex-direction:column;gap:9px">
                        <div id="st-0" style="display:flex;align-items:center;gap:8px;padding:8px;border:1px solid var(--border);border-radius:8px;opacity:0.35;transition:all 0.5s">
                            <div style="flex:0 0 96px;font-size:11px;color:var(--text)">① ClusterIP</div>
                            <div style="flex:1;font-size:9px;color:var(--text-muted)">访问路径：Pod → <b style="color:var(--blue)">ClusterIP</b> → 目标 Pod（仅集群内，服务间通信）</div>
                        </div>
                        <div id="st-1" style="display:flex;align-items:center;gap:8px;padding:8px;border:1px solid var(--border);border-radius:8px;opacity:0.35;transition:all 0.5s">
                            <div style="flex:0 0 96px;font-size:11px;color:var(--text)">② NodePort</div>
                            <div style="flex:1;font-size:9px;color:var(--text-muted)">访问路径：外部浏览器 → <b style="color:var(--yellow)">NodeIP:NodePort</b> → Pod（一般仅开发用）</div>
                        </div>
                        <div id="st-2" style="display:flex;align-items:center;gap:8px;padding:8px;border:1px solid var(--border);border-radius:8px;opacity:0.35;transition:all 0.5s">
                            <div style="flex:0 0 96px;font-size:11px;color:var(--text)">③ LoadBalancer</div>
                            <div style="flex:1;font-size:9px;color:var(--text-muted)">访问路径：外部 → <b style="color:var(--green)">云 LoadBalancer</b> → Pod（生产对外正确方式）</div>
                        </div>
                        <div id="st-3" style="display:flex;align-items:center;gap:8px;padding:8px;border:1px solid var(--border);border-radius:8px;opacity:0.35;transition:all 0.5s">
                            <div style="flex:0 0 96px;font-size:11px;color:var(--text)">④ ExternalName</div>
                            <div style="flex:1;font-size:9px;color:var(--text-muted)">把 Service 映射到外部域名（高级、少用，仅需知道存在）</div>
                        </div>
                    </div>
                    <div id="st-note" style="margin-top:10px;text-align:center;font-size:10px;color:var(--text-muted);min-height:14px">Pod 重建后 IP 会变，Service 提供稳定访问入口</div>
                </div>`;
        }

        var lit = ['var(--blue)', 'var(--yellow)', 'var(--green)', 'var(--purple)'];
        var data = [
            [5, 9, '① ClusterIP：集群内虚拟 IP，只把 Pod 暴露给集群内其他 Pod —— 用于服务间通信'],
            [11, 13, '② NodePort：在每个 Node 上开一个端口把 Pod 暴露给集群外，通常只在开发时一次性测试用'],
            [15, 17, '③ LoadBalancer：让集群向云厂商申请负载均衡器把外部流量引入 Pod —— 生产对外的正确方式'],
            [19, 20, '④ ExternalName：把 Service 映射到外部域名，是很高级的边角场景，知道有这回事即可']
        ];
        data.forEach(function (d, i) {
            State.setTimeout(function () {
                var el = $('st-' + i);
                if (el) { el.style.opacity = '1'; el.style.borderColor = lit[i]; el.style.background = 'rgba(255,255,255,0.04)'; }
                explain(d[2], 'info');
                codeHL([d[0], d[1]]);
            }, 600 + i * 1500);
        });

        State.setTimeout(function () {
            explain('💡 实战中天天用的其实就两种：ClusterIP（内部通信）+ LoadBalancer（对外暴露）', 'info');
            codeHL([22, 22]);
            if ($('st-0')) $('st-0').style.boxShadow = '0 0 12px rgba(0,229,255,0.35)';
            if ($('st-2')) $('st-2').style.boxShadow = '0 0 12px rgba(34,197,94,0.35)';
            if ($('st-note')) { $('st-note').textContent = '✓ 重点掌握 ClusterIP 与 LoadBalancer，NodePort 偶尔用，ExternalName 知道即可'; $('st-note').style.color = 'var(--text-dim)'; }
        }, 600 + 4 * 1500);

        State.setTimeout(function () {
            explain('✓ Service 为多变的 Pod IP 提供稳定入口，四种类型对应四条不同的访问路径', 'success');
            codeHL([1, 3]);
            State.setRunning(mod, false);
        }, 600 + 4 * 1500 + 1500);
    };

    /* ═══════════════════════ 006 ClusterIP 服务间通信 ═══════════════════════ */
    S.clusterIpCommunication = function (mod) {
        const { $, explain, State } = Utils;

        explain('===== 🔗 ClusterIP 服务间通信 =====', 'info');
        explain('Pod IP 随机不可知，不能直连；改用 Service 名（http://event-bus-srv:4005）+ K8s DNS 解析', 'info');

        if ($('dynamic-visual')) {
            $('dynamic-visual').innerHTML = `
                <div style="padding:12px;width:100%">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                        <div id="ci-posts" style="flex:0 0 92px;text-align:center;padding:10px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.4s"><div style="font-size:18px">📦</div><div style="font-size:10px;color:var(--text)">posts</div><div style="font-size:8px;color:var(--text-muted)">IP=随机</div></div>
                        <div id="ci-svc-eb" style="flex:1;text-align:center;padding:8px;border:1px dashed var(--text-muted);border-radius:8px;font-size:9px;color:var(--text-muted);transition:all 0.4s">🔌 ClusterIP<br><b>event-bus-srv</b></div>
                        <div id="ci-eb" style="flex:0 0 92px;text-align:center;padding:10px 6px;border:1px solid var(--border);border-radius:8px;transition:all 0.4s"><div style="font-size:18px">📦</div><div style="font-size:10px;color:var(--text)">event-bus</div><div style="font-size:8px;color:var(--text-muted)">IP=随机</div></div>
                    </div>
                    <div id="ci-direct" style="margin-top:10px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
                    <div id="ci-dns" style="margin-top:6px;padding:8px;border:1px solid var(--border);border-radius:8px;background:rgba(0,0,0,0.25);font-family:var(--mono);font-size:10px;color:var(--text-muted);min-height:18px;transition:all 0.4s">K8s DNS：等待解析…</div>
                </div>`;
        }

        State.setTimeout(function () {
            explain('① 场景：posts 要把事件发给 event-bus；但每个 Pod 拿到的是随机 IP，事先无法得知', 'info');
            codeHL([3, 3]);
            if ($('ci-posts')) $('ci-posts').style.borderColor = 'var(--blue)';
            if ($('ci-eb')) $('ci-eb').style.borderColor = 'var(--blue)';
        }, 600);

        State.setTimeout(function () {
            explain('② 所以不能让两个 Pod 直连 —— IP 不可知、重建还会变，硬编码 IP 必然失效', 'warn');
            codeHL([3, 3]);
            if ($('ci-direct')) { $('ci-direct').textContent = '✗ posts ──✗──> event-bus（直连不可行：IP 随机且多变）'; $('ci-direct').style.color = 'var(--red)'; }
        }, 2200);

        State.setTimeout(function () {
            explain('③ 给 event-bus Pod 建一个 ClusterIP Service，名字 event-bus-srv 就是它稳定的主机名', 'info');
            codeHL([6, 14]);
            if ($('ci-svc-eb')) { $('ci-svc-eb').style.borderColor = 'var(--green)'; $('ci-svc-eb').style.color = 'var(--green)'; }
        }, 3800);

        State.setTimeout(function () {
            explain('④ 代码里把硬编码 IP 改成 Service 名：axios.post(http://event-bus-srv:4005/events)', 'info');
            codeHL([16, 17]);
            if ($('ci-direct')) { $('ci-direct').textContent = "posts → http://event-bus-srv:4005/events"; $('ci-direct').style.color = 'var(--blue)'; }
            if ($('ci-posts')) { $('ci-posts').style.borderColor = 'var(--green)'; $('ci-posts').style.background = 'rgba(34,197,94,0.06)'; }
        }, 5400);

        State.setTimeout(function () {
            explain('⑤ K8s 内置 DNS 把 Service 名 event-bus-srv 解析到它的 ClusterIP，再转发到背后真正的 Pod', 'success');
            codeHL([21, 22]);
            if ($('ci-dns')) { $('ci-dns').textContent = 'K8s DNS: event-bus-srv  ->  ClusterIP 10.96.x.x  ->  event-bus Pod ✓'; $('ci-dns').style.color = 'var(--green)'; $('ci-dns').style.borderColor = 'var(--green)'; }
            if ($('ci-eb')) { $('ci-eb').style.borderColor = 'var(--green)'; $('ci-eb').style.background = 'rgba(34,197,94,0.06)'; }
        }, 7000);

        State.setTimeout(function () {
            explain('✓ 名字稳定、IP 随便变：服务间通信一律走 ClusterIP Service + DNS，不再依赖具体 IP', 'success');
            codeHL([1, 2]);
            State.setRunning(mod, false);
        }, 8800);
    };

    /* ═══════════════════════ 007 Ingress-Nginx 路由 ═══════════════════════ */
    S.ingressNginx = function (mod) {
        const { $, explain, State } = Utils;

        explain('===== 🚪 Ingress-Nginx 路由 =====', 'info');
        explain('一个统一入口，Ingress 控制器按请求 path 分发：/posts → posts-srv、/api/comments → comments-srv', 'info');

        if ($('dynamic-visual')) {
            $('dynamic-visual').innerHTML = `
                <div style="padding:12px;width:100%">
                    <div style="display:flex;align-items:center;gap:8px">
                        <div style="flex:0 0 80px;text-align:center">
                            <div id="in-req0" style="padding:5px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-dim);margin-bottom:6px;transition:all 0.4s">GET /posts</div>
                            <div id="in-req1" style="padding:5px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-dim);transition:all 0.4s">GET /api/comments</div>
                        </div>
                        <div id="in-lb" style="flex:0 0 76px;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);transition:all 0.4s">☁️ LoadBalancer<br>引流入集群</div>
                        <div id="in-ctrl" style="flex:0 0 96px;text-align:center;padding:8px 4px;border:1px dashed var(--text-muted);border-radius:8px;font-size:9px;color:var(--text-muted);transition:all 0.4s">🚪 Ingress-Nginx<br>按 path 路由</div>
                        <div style="flex:1;display:flex;flex-direction:column;gap:8px">
                            <div id="in-posts" style="display:flex;align-items:center;gap:6px;padding:8px;border:1px solid var(--border);border-radius:8px;transition:all 0.4s"><span style="font-size:9px;color:var(--blue);font-family:var(--mono)">/posts</span><span style="font-size:9px;color:var(--text-muted)">→ posts-srv → 📦 posts</span></div>
                            <div id="in-comments" style="display:flex;align-items:center;gap:6px;padding:8px;border:1px solid var(--border);border-radius:8px;transition:all 0.4s"><span style="font-size:9px;color:var(--pink);font-family:var(--mono)">/api/comments</span><span style="font-size:9px;color:var(--text-muted)">→ comments-srv → 📦 comments</span></div>
                        </div>
                    </div>
                    <div id="in-status" style="margin-top:12px;text-align:center;font-size:10px;color:var(--text-muted);min-height:16px"></div>
                </div>`;
        }

        State.setTimeout(function () {
            explain('① 与其给每个服务都开 NodePort，不如用一个统一入口：LoadBalancer 先把外部流量引入集群', 'info');
            codeHL([3, 3]);
            if ($('in-lb')) { $('in-lb').style.borderColor = 'var(--green)'; $('in-lb').style.color = 'var(--green)'; }
        }, 600);

        State.setTimeout(function () {
            explain('② Ingress 是带「路由规则」的控制器：声明 rules.http.paths，按 path 决定转给哪个 Service', 'info');
            codeHL([5, 14]);
            if ($('in-ctrl')) { $('in-ctrl').style.borderColor = 'var(--purple)'; $('in-ctrl').style.color = 'var(--purple)'; }
        }, 2200);

        State.setTimeout(function () {
            explain('③ 规则一：path /posts → 转发到 posts-srv（posts 的 ClusterIP Service）→ posts Pod', 'info');
            codeHL([15, 20]);
            if ($('in-req0')) { $('in-req0').style.borderColor = 'var(--blue)'; $('in-req0').style.color = 'var(--blue)'; }
            if ($('in-posts')) { $('in-posts').style.borderColor = 'var(--blue)'; $('in-posts').style.background = 'rgba(0,229,255,0.08)'; }
            if ($('in-status')) { $('in-status').textContent = 'GET /posts  →  Ingress 匹配 /posts  →  posts-srv'; $('in-status').style.color = 'var(--blue)'; }
        }, 3800);

        State.setTimeout(function () {
            explain('④ 规则二：path /api/comments → 转发到 comments-srv → comments Pod，互不干扰', 'info');
            codeHL([21, 26]);
            if ($('in-req1')) { $('in-req1').style.borderColor = 'var(--pink)'; $('in-req1').style.color = 'var(--pink)'; }
            if ($('in-comments')) { $('in-comments').style.borderColor = 'var(--pink)'; $('in-comments').style.background = 'rgba(236,72,153,0.08)'; }
            if ($('in-status')) { $('in-status').textContent = 'GET /api/comments  →  Ingress 匹配 /api/comments  →  comments-srv'; $('in-status').style.color = 'var(--pink)'; }
        }, 5400);

        State.setTimeout(function () {
            explain('⑤ 前端无需关心后端拓扑：只管请求路径，Ingress 像七层路由器把请求送到对的服务', 'info');
            codeHL([27, 27]);
            if ($('in-status')) { $('in-status').textContent = '✓ 一个入口按 URL path 分流，前端不必编码各服务地址'; $('in-status').style.color = 'var(--green)'; }
        }, 7000);

        State.setTimeout(function () {
            explain('✓ Ingress-Nginx = LoadBalancer 引流 + 按 path 路由分发，统一对外暴露多个服务', 'success');
            codeHL([1, 2]);
            State.setRunning(mod, false);
        }, 8800);
    };

    /* ═══════════════════════ 008 Skaffold 开发工作流 ═══════════════════════ */
    S.skaffoldSim = function (mod) {
        const { $, explain, State } = Utils;

        explain('===== 🔁 Skaffold 开发工作流 =====', 'info');
        explain('监听源码变化 → 自动同步文件 / 重建镜像 → 更新 Pod，改代码即生效，告别手动 build/apply', 'info');

        if ($('dynamic-visual')) {
            $('dynamic-visual').innerHTML = `
                <div style="padding:12px;width:100%">
                    <div style="text-align:center;font-size:11px;color:var(--text-dim);margin-bottom:6px">手动流程的痛苦 vs <b style="color:var(--blue)">skaffold dev</b> 自动循环</div>
                    <div id="sk-manual" style="text-align:center;font-size:9px;color:var(--text-muted);margin-bottom:10px;transition:all 0.4s">手动：改码 → docker build → push → kubectl 命令（每改一行都要全跑一遍）</div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:4px">
                        <div class="sk-s" id="sk-s0" style="flex:1;text-align:center;padding:8px 2px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">✏️ 改源码</div>
                        <div style="color:var(--text-muted)">→</div>
                        <div class="sk-s" id="sk-s1" style="flex:1;text-align:center;padding:8px 2px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">👀 监听到变化</div>
                        <div style="color:var(--text-muted)">→</div>
                        <div class="sk-s" id="sk-s2" style="flex:1;text-align:center;padding:8px 2px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">📥 sync 同步 /<br>🔨 重建镜像</div>
                        <div style="color:var(--text-muted)">→</div>
                        <div class="sk-s" id="sk-s3" style="flex:1;text-align:center;padding:8px 2px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">📦 更新 Pod</div>
                        <div style="color:var(--text-muted)">→</div>
                        <div class="sk-s" id="sk-s4" style="flex:1;text-align:center;padding:8px 2px;border:1px solid var(--border);border-radius:8px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">✅ 集群即生效</div>
                    </div>
                    <div style="text-align:center;margin-top:8px;font-size:16px;color:var(--text-muted)"><span id="sk-loop">🔄</span></div>
                    <div id="sk-status" style="margin-top:4px;text-align:center;font-family:var(--mono);font-size:10px;color:var(--text-muted);min-height:16px"></div>
                </div>`;
        }

        State.setTimeout(function () {
            explain('① 痛点：手动改一行代码就要 build → push → kubectl，开发体验极差', 'warn');
            codeHL([3, 3]);
            if ($('sk-manual')) { $('sk-manual').style.color = 'var(--red)'; }
        }, 600);

        State.setTimeout(function () {
            explain('② skaffold.yaml 声明清单与构建产物：启动时自动 apply manifests，退出时自动清理', 'info');
            codeHL([7, 10]);
            if ($('sk-status')) $('sk-status').textContent = '$ skaffold dev  （读取 skaffold.yaml，自动 apply ./infra/k8s/*.yaml）';
        }, 2200);

        State.setTimeout(function () {
            explain('③ artifacts.sync 声明同步规则：src/**/*.js 变化时直接把文件拷进运行中的 Pod', 'info');
            codeHL([14, 20]);
            if ($('sk-manual')) { $('sk-manual').textContent = 'Skaffold：声明一次 sync 规则，之后改码全自动，无需手动命令'; $('sk-manual').style.color = 'var(--text-dim)'; }
        }, 3800);

        // 自动循环：逐步点亮 5 个阶段
        var steps = [
            ['sk-s0', 22, '④ 你保存源码改动…'],
            ['sk-s1', 22, '　 Skaffold 监听到文件变化（skaffold dev 在后台盯着）'],
            ['sk-s2', 23, '　 命中 sync 规则 → 直接同步文件进 Pod（秒级）；否则自动重建镜像'],
            ['sk-s3', 24, '　 更新运行中的 Pod / Deployment，无需你敲任何 kubectl'],
            ['sk-s4', 23, '　 集群里立刻看到效果，体验几乎和不用 K8s 一样快']
        ];
        steps.forEach(function (s, i) {
            State.setTimeout(function () {
                var el = $(s[0]);
                if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--blue)'; el.style.color = 'var(--text)'; el.style.background = 'rgba(0,229,255,0.06)'; }
                explain(s[2], 'info');
                codeHL([s[1], s[1]]);
                if ($('sk-status')) $('sk-status').textContent = '自动循环：阶段 ' + (i + 1) + ' / 5';
            }, 5400 + i * 1000);
        });

        State.setTimeout(function () {
            explain('⑤ 这是一个持续循环：每次保存都自动跑完「监听→同步/重建→更新」，专注写代码即可', 'info');
            codeHL([22, 25]);
            if ($('sk-loop')) $('sk-loop').style.color = 'var(--green)';
            if ($('sk-status')) { $('sk-status').textContent = '✓ 改代码 → 自动生效，循环往复（Ctrl+C 退出自动清理对象）'; $('sk-status').style.color = 'var(--green)'; }
        }, 5400 + 5 * 1000);

        State.setTimeout(function () {
            explain('✓ Skaffold 把开发循环自动化：改代码即生效，开发体验回到「就像没用 K8s」', 'success');
            codeHL([1, 2]);
            State.setRunning(mod, false);
        }, 5400 + 5 * 1000 + 1500);
    };

})(window.Simulators);
