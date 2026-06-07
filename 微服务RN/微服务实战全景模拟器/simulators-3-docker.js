/**
 * 模块三 · Docker 容器化 —— 动画模拟器
 * 知识点: whyDocker / whatIsContainer / containerLifecycle /
 *         dockerfile / buildCache / dockerizingServices
 *
 * 画机制本身（环境一致性 / namespace+cgroup 隔离 / 容器生命周期状态机 /
 * 镜像分层叠加 / 缓存命中与失效 / 多服务镜像构建推送）。
 * 每步用 codeHL 点亮 codes/code-3-docker.js 对应行（行号不越界）。
 * 素材来源：Section 24 Docker 附录（002/009/014/025/028/032）+ Section 03/006。
 */
(function (S) {

/* ═══════════════════════ 001 为什么需要 Docker ═══════════════════════ */
S.whyDocker = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🐳 为什么需要 Docker =====', 'info');
    explain('「在我机器上能跑」的环境差异是部署噩梦；Docker 把代码+运行时+依赖打包成镜像保证一致', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start">
                    <div id="wd-old" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:12px;transition:all 0.5s">
                        <div style="font-size:12px;color:var(--text-dim);font-weight:bold;text-align:center;margin-bottom:8px">手动安装 · 死循环</div>
                        <div id="wd-loop" style="display:flex;flex-direction:column;gap:6px">
                            <div id="wd-l0" style="padding:6px 8px;border:1px solid var(--border);border-radius:6px;font-size:10px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">① 照文档敲安装命令</div>
                            <div id="wd-l1" style="padding:6px 8px;border:1px solid var(--border);border-radius:6px;font-size:10px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">② 报错：缺某个程序 ❌</div>
                            <div id="wd-l2" style="padding:6px 8px;border:1px solid var(--border);border-radius:6px;font-size:10px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">③ Google 排查 → 补依赖 → 重试</div>
                            <div id="wd-l3" style="padding:6px 8px;border:1px solid var(--border);border-radius:6px;font-size:10px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">④ 换台机器 → 又冒新错 🔁</div>
                        </div>
                        <div id="wd-old-note" style="margin-top:8px;font-size:9px;color:var(--text-muted);text-align:center;min-height:14px"></div>
                    </div>
                    <div id="wd-new" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:10px;padding:12px;transition:all 0.5s">
                        <div style="font-size:12px;color:var(--blue);font-weight:bold;text-align:center;margin-bottom:8px">Docker · 一条命令</div>
                        <div id="wd-image" style="margin:0 auto;width:120px;border:1px dashed var(--text-muted);border-radius:8px;padding:6px;transition:all 0.5s">
                            <div style="font-size:9px;color:var(--text-dim);text-align:center;margin-bottom:4px">镜像 image</div>
                            <div id="wd-p0" style="font-size:8px;color:var(--text-muted);padding:2px 4px;border-radius:3px;margin:2px 0;background:rgba(255,255,255,0.04);opacity:0.3;transition:all 0.4s">📦 代码</div>
                            <div id="wd-p1" style="font-size:8px;color:var(--text-muted);padding:2px 4px;border-radius:3px;margin:2px 0;background:rgba(255,255,255,0.04);opacity:0.3;transition:all 0.4s">⚙️ 运行时</div>
                            <div id="wd-p2" style="font-size:8px;color:var(--text-muted);padding:2px 4px;border-radius:3px;margin:2px 0;background:rgba(255,255,255,0.04);opacity:0.3;transition:all 0.4s">🧩 依赖</div>
                            <div id="wd-p3" style="font-size:8px;color:var(--text-muted);padding:2px 4px;border-radius:3px;margin:2px 0;background:rgba(255,255,255,0.04);opacity:0.3;transition:all 0.4s">🗄️ 系统库</div>
                        </div>
                        <div id="wd-ship" style="position:relative;height:22px;margin:6px 0"></div>
                        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px">
                            <div id="wd-m0" style="text-align:center;padding:5px 2px;border:1px solid var(--border);border-radius:6px;font-size:8px;color:var(--text-muted);transition:all 0.4s">💻 笔记本</div>
                            <div id="wd-m1" style="text-align:center;padding:5px 2px;border:1px solid var(--border);border-radius:6px;font-size:8px;color:var(--text-muted);transition:all 0.4s">🖥️ Web 服务器</div>
                            <div id="wd-m2" style="text-align:center;padding:5px 2px;border:1px solid var(--border);border-radius:6px;font-size:8px;color:var(--text-muted);transition:all 0.4s">☁️ 云平台</div>
                        </div>
                        <div id="wd-new-note" style="margin-top:8px;font-size:9px;color:var(--text-muted);text-align:center;min-height:14px"></div>
                    </div>
                </div>
            </div>`;
    }

    var loop = ['wd-l0', 'wd-l1', 'wd-l2', 'wd-l3'];
    loop.forEach(function (id, i) {
        State.setTimeout(function () {
            var el = $(id);
            if (el) { el.style.opacity = '1'; el.style.borderColor = i === 1 ? 'var(--red)' : 'var(--yellow)'; el.style.color = 'var(--text)'; el.style.background = i === 1 ? 'rgba(239,68,68,0.08)' : 'rgba(234,179,8,0.06)'; }
        }, 500 + i * 550);
    });

    State.setTimeout(function () {
        explain('① 痛点：手动装软件常陷入「报错→排查→重试」的死循环，换台机器又冒新错', 'warn');
        codeHL([4, 9]);
        if ($('wd-old')) $('wd-old').style.borderColor = 'var(--red)';
        if ($('wd-old-note')) { $('wd-old-note').textContent = '⚠️「在我机器上能跑」≠ 在你机器上也能跑'; $('wd-old-note').style.color = 'var(--red)'; }
    }, 500 + 4 * 550);

    State.setTimeout(function () {
        explain('② Docker 把整个运行环境打包成镜像：代码 + 运行时 + 依赖 + 系统库，一个文件全包', 'info');
        codeHL([14, 16]);
        if ($('wd-new')) $('wd-new').style.borderColor = 'var(--blue)';
        ['wd-p0', 'wd-p1', 'wd-p2', 'wd-p3'].forEach(function (id, i) {
            State.setTimeout(function () {
                var el = $(id);
                if (el) { el.style.opacity = '1'; el.style.color = 'var(--text)'; el.style.background = 'rgba(0,229,255,0.08)'; }
            }, i * 350);
        });
        if ($('wd-image')) $('wd-image').style.borderColor = 'var(--blue)';
    }, 3300);

    State.setTimeout(function () {
        explain('③ 一条命令直接跑：docker run -it redis，短暂停顿后实例瞬间就绪', 'info');
        codeHL(12);
        ['wd-m0', 'wd-m1', 'wd-m2'].forEach(function (id, i) {
            State.setTimeout(function () {
                if ($('wd-ship')) flyBall($('wd-ship'), { dir: 'l2r', label: '📦', color: 'var(--green)', dur: '0.7s' });
                State.setTimeout(function () {
                    var el = $(id);
                    if (el) { el.style.borderColor = 'var(--green)'; el.style.color = 'var(--green)'; el.style.background = 'rgba(34,197,94,0.1)'; el.textContent = el.textContent + ' ✓'; }
                }, 650);
            }, i * 600);
        });
    }, 5400);

    State.setTimeout(function () {
        explain('④ 任何装了 Docker 的机器，运行环境字节级一致 → 不必每台重复折腾安装与依赖', 'info');
        codeHL([15, 17]);
        if ($('wd-new-note')) { $('wd-new-note').textContent = '✅ 笔记本 / 服务器 / 云平台 → 同一镜像，处处一致'; $('wd-new-note').style.color = 'var(--green)'; }
    }, 7600);

    State.setTimeout(function () {
        explain('✓ 这就是 Docker 的核心价值：用「打包整个环境」一招解决多机多环境的部署一致性难题', 'success');
        codeHL([11, 12]);
        State.setRunning(mod, false);
    }, 9000);
};

/* ═══════════════════════ 002 镜像与容器的本质 ═══════════════════════ */
S.whatIsContainer = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📦 镜像与容器的本质 =====', 'info');
    explain('容器靠 namespace 隔离进程视图 + cgroup 限制资源；容器不是虚拟机，只是被「关进单间」的进程', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:flex;justify-content:space-around;margin-bottom:8px">
                    <div id="wc-prog0" style="text-align:center;padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:10px;color:var(--text-dim);transition:all 0.4s"><div style="font-size:18px">🌐</div>Chrome<br><span style="font-size:8px;color:var(--text-muted)">需 Python2</span></div>
                    <div id="wc-prog1" style="text-align:center;padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:10px;color:var(--text-dim);transition:all 0.4s"><div style="font-size:18px">🟢</div>Node.js<br><span style="font-size:8px;color:var(--text-muted)">需 Python3</span></div>
                </div>
                <div id="wc-sc" style="text-align:center;font-size:9px;color:var(--text-muted);min-height:14px">↓ system call（系统调用） ↓</div>
                <div id="wc-kernel" style="margin:6px auto;width:80%;text-align:center;padding:8px;border:1px dashed var(--text-muted);border-radius:8px;font-size:11px;color:var(--text-dim);transition:all 0.5s">🧠 内核 kernel · 程序与硬件之间的中间层</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px">
                    <div id="wc-ns0" style="border:1px solid var(--border);border-radius:8px;padding:8px;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--purple);font-weight:bold;text-align:center">namespace A</div>
                        <div style="font-size:8px;color:var(--text-muted);text-align:center;margin-top:4px">🗄️ 硬盘段：Python2</div>
                        <div id="wc-cg0" style="margin-top:6px;height:6px;background:rgba(255,255,255,0.06);border-radius:3px;overflow:hidden"><div id="wc-cgbar0" style="height:100%;width:0%;background:var(--green);transition:width 0.6s"></div></div>
                        <div style="font-size:7px;color:var(--text-muted);text-align:center;margin-top:2px">cgroup 限额：CPU/内存</div>
                    </div>
                    <div id="wc-ns1" style="border:1px solid var(--border);border-radius:8px;padding:8px;opacity:0.4;transition:all 0.5s">
                        <div style="font-size:10px;color:var(--purple);font-weight:bold;text-align:center">namespace B</div>
                        <div style="font-size:8px;color:var(--text-muted);text-align:center;margin-top:4px">🗄️ 硬盘段：Python3</div>
                        <div id="wc-cg1" style="margin-top:6px;height:6px;background:rgba(255,255,255,0.06);border-radius:3px;overflow:hidden"><div id="wc-cgbar1" style="height:100%;width:0%;background:var(--green);transition:width 0.6s"></div></div>
                        <div style="font-size:7px;color:var(--text-muted);text-align:center;margin-top:2px">cgroup 限额：CPU/内存</div>
                    </div>
                </div>
                <div id="wc-conc" style="margin-top:10px;text-align:center;font-size:10px;color:var(--text-muted);min-height:28px"></div>
            </div>`;
    }

    State.setTimeout(function () {
        explain('① 程序不直接碰硬件：Chrome/Node 通过 system call 请求内核 kernel 代为读写硬盘/CPU/内存', 'info');
        codeHL([4, 6]);
        if ($('wc-kernel')) $('wc-kernel').style.borderColor = 'var(--blue)';
        if ($('wc-prog0')) $('wc-prog0').style.borderColor = 'var(--blue)';
        if ($('wc-prog1')) $('wc-prog1').style.borderColor = 'var(--blue)';
    }, 600);

    State.setTimeout(function () {
        explain('② 难题：Chrome 要 Python2、Node 要 Python3，但同机不能并存两份 → 怎么办？', 'warn');
        codeHL(8);
        if ($('wc-sc')) $('wc-sc').style.color = 'var(--yellow)';
    }, 2200);

    State.setTimeout(function () {
        explain('③ namespace（命名空间）：按进程隔离资源视图，给各自划一段硬盘，内核按来源进程定向', 'info');
        codeHL([9, 13]);
        if ($('wc-ns0')) { $('wc-ns0').style.opacity = '1'; $('wc-ns0').style.borderColor = 'var(--purple)'; }
        if ($('wc-ns1')) { $('wc-ns1').style.opacity = '1'; $('wc-ns1').style.borderColor = 'var(--purple)'; }
        if ($('wc-prog0')) flyBall($('wc-prog0'), { dir: 'l2r', label: 'sc', color: 'var(--purple)', dur: '0.8s' });
    }, 3600);

    State.setTimeout(function () {
        explain('④ cgroup（控制组）：限制每个进程能用多少内存/CPU/磁盘IO/网络带宽', 'info');
        codeHL([15, 16]);
        if ($('wc-cgbar0')) $('wc-cgbar0').style.width = '65%';
        if ($('wc-cgbar1')) $('wc-cgbar1').style.width = '50%';
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ 容器 = 一个(组)进程 + namespace 隔离 + cgroup 限额。它没有自己的内核，不是虚拟机', 'info');
        codeHL([18, 20]);
        if ($('wc-conc')) { $('wc-conc').innerHTML = '🔒 容器 = 运行的进程 + 专属资源段（被「关进单间」）<br>比虚拟机轻得多 —— 共用宿主内核，无需虚拟整套 OS'; $('wc-conc').style.color = 'var(--green)'; }
        if ($('wc-ns0')) $('wc-ns0').style.boxShadow = '0 0 12px rgba(168,85,247,0.4)';
        if ($('wc-ns1')) $('wc-ns1').style.boxShadow = '0 0 12px rgba(168,85,247,0.4)';
    }, 7000);

    State.setTimeout(function () {
        explain('✓ 镜像 = 文件系统快照 + 启动命令；划资源段 → 放入快照 → 执行启动命令 → 容器进程诞生', 'success');
        codeHL([22, 23]);
        State.setRunning(mod, false);
    }, 8800);
};

/* ═══════════════════════ 003 容器生命周期与常用命令 ═══════════════════════ */
S.containerLifecycle = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ♻️ 容器生命周期与常用命令 =====', 'info');
    explain('run = create + start；进程退出即停止；ps/logs/exec/stop/rm 贯穿整条状态机', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:12px;color:var(--blue);font-weight:bold;margin-bottom:14px">容器生命周期状态机</div>
                <div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">
                    <div id="cl-st-created" style="padding:10px 12px;border:1px solid var(--border);border-radius:8px;text-align:center;font-size:11px;color:var(--text-muted);transition:all 0.5s">Created<br><span style="font-size:8px">已创建</span></div>
                    <div id="cl-ar0" style="font-size:9px;color:var(--text-muted);transition:all 0.4s">─start→</div>
                    <div id="cl-st-running" style="padding:10px 12px;border:1px solid var(--border);border-radius:8px;text-align:center;font-size:11px;color:var(--text-muted);transition:all 0.5s">Running<br><span style="font-size:8px">运行中</span></div>
                    <div id="cl-ar1" style="font-size:9px;color:var(--text-muted);transition:all 0.4s">─退出/stop→</div>
                    <div id="cl-st-exited" style="padding:10px 12px;border:1px solid var(--border);border-radius:8px;text-align:center;font-size:11px;color:var(--text-muted);transition:all 0.5s">Exited<br><span style="font-size:8px">已停止</span></div>
                    <div id="cl-ar2" style="font-size:9px;color:var(--text-muted);transition:all 0.4s">─rm→</div>
                    <div id="cl-st-removed" style="padding:10px 12px;border:1px solid var(--border);border-radius:8px;text-align:center;font-size:11px;color:var(--text-muted);transition:all 0.5s">Removed<br><span style="font-size:8px">已删除</span></div>
                </div>
                <div style="text-align:center;font-size:9px;color:var(--text-muted);margin-top:6px" id="cl-runeq">docker run = docker create + docker start</div>
                <div id="cl-cmds" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:14px">
                    <div id="cl-c-ps" style="padding:6px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">docker ps · 看运行中</div>
                    <div id="cl-c-logs" style="padding:6px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">docker logs · 取日志</div>
                    <div id="cl-c-exec" style="padding:6px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">docker exec · 进容器</div>
                    <div id="cl-c-stop" style="padding:6px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">docker stop · 停止</div>
                    <div id="cl-c-rm" style="padding:6px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">docker rm · 删除</div>
                    <div id="cl-c-psall" style="padding:6px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">docker ps --all · 看全部</div>
                </div>
                <div id="cl-note" style="margin-top:10px;text-align:center;font-size:10px;color:var(--text-muted);min-height:14px"></div>
            </div>`;
    }

    function lite(id, color) { var el = $(id); if (el) { el.style.borderColor = color; el.style.color = 'var(--text)'; el.style.background = 'rgba(255,255,255,0.05)'; } }
    function litCmd(id, color) { var el = $(id); if (el) { el.style.opacity = '1'; el.style.borderColor = color; el.style.color = 'var(--text)'; el.style.background = 'rgba(255,255,255,0.05)'; } }

    State.setTimeout(function () {
        explain('① docker run 其实 = docker create（备好文件系统快照）+ docker start（执行启动命令）', 'info');
        codeHL([4, 7]);
        lite('cl-st-created', 'var(--yellow)');
        if ($('cl-runeq')) $('cl-runeq').style.color = 'var(--yellow)';
    }, 600);

    State.setTimeout(function () {
        explain('② start 执行启动命令 → 容器进入 Running；start -a 会附着并打印容器输出', 'info');
        codeHL([5, 6]);
        if ($('cl-ar0')) $('cl-ar0').style.color = 'var(--green)';
        lite('cl-st-running', 'var(--green)');
    }, 2200);

    State.setTimeout(function () {
        explain('③ 运行中可观测/排错：ps 看运行中、logs 取输出、exec 进容器内执行命令', 'info');
        codeHL([16, 19]);
        litCmd('cl-c-ps', 'var(--blue)');
        litCmd('cl-c-logs', 'var(--blue)');
        litCmd('cl-c-exec', 'var(--blue)');
    }, 3800);

    State.setTimeout(function () {
        explain('④ 关键：容器主进程一旦退出（或 docker stop 发 SIGTERM）→ 容器停止进入 Exited', 'warn');
        codeHL([10, 13]);
        if ($('cl-ar1')) $('cl-ar1').style.color = 'var(--red)';
        lite('cl-st-exited', 'var(--red)');
        litCmd('cl-c-stop', 'var(--red)');
        litCmd('cl-c-psall', 'var(--text-dim)');
        if ($('cl-note')) { $('cl-note').textContent = 'docker ps 看不到已退出的；docker ps --all 才看得到启动过的所有容器'; $('cl-note').style.color = 'var(--yellow)'; }
    }, 5400);

    State.setTimeout(function () {
        explain('⑤ 收尾：docker rm 删除已停止的容器 → Removed，资源回收完成', 'info');
        codeHL([20, 21]);
        if ($('cl-ar2')) $('cl-ar2').style.color = 'var(--purple)';
        lite('cl-st-removed', 'var(--purple)');
        litCmd('cl-c-rm', 'var(--purple)');
    }, 7000);

    State.setTimeout(function () {
        explain('✓ 完整生命周期：Created→Running→Exited→Removed，run 默认打印输出、start 默认不打印', 'success');
        codeHL([22]);
        ['cl-st-created', 'cl-st-running', 'cl-st-exited', 'cl-st-removed'].forEach(function (id) { if ($(id)) $(id).style.boxShadow = '0 0 10px rgba(0,229,255,0.25)'; });
        State.setRunning(mod, false);
    }, 8600);
};

/* ═══════════════════════ 004 Dockerfile 与镜像分层 ═══════════════════════ */
S.dockerfile = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== 📝 Dockerfile 与镜像分层 =====', 'info');
    explain('FROM/RUN/CMD 每条指令生成一只读层，层层只读叠加成最终镜像', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:end">
                    <div>
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:6px">Dockerfile 指令</div>
                        <div id="df-i0" style="font-family:var(--mono);font-size:10px;padding:6px 8px;border:1px solid var(--border);border-radius:6px;margin-bottom:5px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">FROM alpine</div>
                        <div id="df-i1" style="font-family:var(--mono);font-size:10px;padding:6px 8px;border:1px solid var(--border);border-radius:6px;margin-bottom:5px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">RUN apk add --update redis</div>
                        <div id="df-i2" style="font-family:var(--mono);font-size:10px;padding:6px 8px;border:1px solid var(--border);border-radius:6px;margin-bottom:5px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">CMD ["redis-server"]</div>
                        <div id="df-build" style="font-family:var(--mono);font-size:10px;padding:6px 8px;border:1px dashed var(--text-muted);border-radius:6px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">$ docker build .</div>
                    </div>
                    <div>
                        <div style="font-size:11px;color:var(--green);font-weight:bold;margin-bottom:6px">镜像分层（自底向上叠加）</div>
                        <div id="df-stack" style="display:flex;flex-direction:column-reverse;gap:3px;min-height:120px;justify-content:flex-start">
                            <div id="df-l0" style="padding:8px;border:1px solid var(--border);border-radius:6px 6px 0 0;font-size:9px;color:var(--text-muted);text-align:center;opacity:0;transform:translateY(10px);transition:all 0.5s">层0 · 基础文件系统 (alpine)</div>
                            <div id="df-l1" style="padding:8px;border:1px solid var(--border);font-size:9px;color:var(--text-muted);text-align:center;opacity:0;transform:translateY(10px);transition:all 0.5s">层1 · + redis（只读）</div>
                            <div id="df-l2" style="padding:8px;border:1px solid var(--border);font-size:9px;color:var(--text-muted);text-align:center;opacity:0;transform:translateY(10px);transition:all 0.5s">层2 · 启动命令 redis-server</div>
                            <div id="df-lw" style="padding:8px;border:1px dashed var(--text-muted);border-radius:0 0 6px 6px;font-size:9px;color:var(--text-muted);text-align:center;opacity:0;transform:translateY(10px);transition:all 0.5s">↑ 运行成容器时再盖一层可写层</div>
                        </div>
                    </div>
                </div>
                <div id="df-note" style="margin-top:10px;text-align:center;font-size:10px;color:var(--text-muted);min-height:14px"></div>
            </div>`;
    }

    function litInst(id) { var el = $(id); if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--blue)'; el.style.color = 'var(--text)'; el.style.background = 'rgba(0,229,255,0.06)'; } }
    function pushLayer(id, color) { var el = $(id); if (el) { el.style.opacity = '1'; el.style.transform = 'translateY(0)'; el.style.borderColor = color; el.style.color = 'var(--text)'; el.style.background = 'rgba(34,197,94,0.07)'; } }

    State.setTimeout(function () {
        explain('① 每行 = 指令(instruction) + 参数(argument)。FROM 指定基础镜像 → 生成最底层「层0」', 'info');
        codeHL([4, 5]);
        litInst('df-i0');
        pushLayer('df-l0', 'var(--purple)');
    }, 700);

    State.setTimeout(function () {
        explain('② RUN 在构建时执行命令（装 redis），在上一层之上叠加一只读层「层1」', 'info');
        codeHL([6, 11]);
        litInst('df-i1');
        pushLayer('df-l1', 'var(--green)');
    }, 2400);

    State.setTimeout(function () {
        explain('③ CMD 记录容器启动命令，再叠一层「层2」→ 得到最终镜像', 'info');
        codeHL([7, 12]);
        litInst('df-i2');
        pushLayer('df-l2', 'var(--blue)');
    }, 4100);

    State.setTimeout(function () {
        explain('④ 分层模型：层层只读叠加 = 最终镜像；容器运行时会在最上面再盖一层可写层', 'info');
        codeHL([14, 18]);
        pushLayer('df-lw', 'var(--yellow)');
        if ($('df-note')) { $('df-note').textContent = '只读层可在多个镜像/容器间共享复用 → 省空间、省下载'; $('df-note').style.color = 'var(--green)'; }
    }, 5800);

    State.setTimeout(function () {
        explain('✓ docker build 把 Dockerfile 交给 Docker server 逐行解释执行，末尾输出最终镜像 ID', 'success');
        codeHL([20, 21]);
        if ($('df-build')) { $('df-build').style.opacity = '1'; $('df-build').style.borderColor = 'var(--blue)'; $('df-build').style.color = 'var(--blue)'; }
        State.setRunning(mod, false);
    }, 7500);
};

/* ═══════════════════════ 005 构建缓存与层优化 ═══════════════════════ */
S.buildCache = function (mod) {
    const { $, explain, State } = Utils;

    explain('===== ⚡ 构建缓存与层优化 =====', 'info');
    explain('某层及其之前没变就复用缓存；把 COPY package.json + RUN npm install 放前、源码 COPY 放后', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
                    <div id="bc-bad" style="border:1px solid var(--border);border-radius:10px;padding:10px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--red);font-weight:bold;text-align:center;margin-bottom:8px">❌ 源码先 COPY</div>
                        <div id="bc-b0" style="font-family:var(--mono);font-size:9px;padding:5px 6px;border-left:3px solid var(--border);margin-bottom:3px;color:var(--text-muted);transition:all 0.4s">FROM node:alpine</div>
                        <div id="bc-b1" style="font-family:var(--mono);font-size:9px;padding:5px 6px;border-left:3px solid var(--border);margin-bottom:3px;color:var(--text-muted);transition:all 0.4s">WORKDIR /app</div>
                        <div id="bc-b2" style="font-family:var(--mono);font-size:9px;padding:5px 6px;border-left:3px solid var(--border);margin-bottom:3px;color:var(--text-muted);transition:all 0.4s">COPY ./ ./</div>
                        <div id="bc-b3" style="font-family:var(--mono);font-size:9px;padding:5px 6px;border-left:3px solid var(--border);margin-bottom:3px;color:var(--text-muted);transition:all 0.4s">RUN npm install</div>
                        <div id="bc-b4" style="font-family:var(--mono);font-size:9px;padding:5px 6px;border-left:3px solid var(--border);color:var(--text-muted);transition:all 0.4s">CMD npm start</div>
                        <div id="bc-bad-note" style="margin-top:8px;font-size:9px;color:var(--text-muted);text-align:center;min-height:14px"></div>
                    </div>
                    <div id="bc-good" style="border:1px solid var(--border);border-radius:10px;padding:10px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--green);font-weight:bold;text-align:center;margin-bottom:8px">✅ 依赖先装、源码后 COPY</div>
                        <div id="bc-g0" style="font-family:var(--mono);font-size:9px;padding:5px 6px;border-left:3px solid var(--border);margin-bottom:3px;color:var(--text-muted);transition:all 0.4s">FROM node:alpine</div>
                        <div id="bc-g1" style="font-family:var(--mono);font-size:9px;padding:5px 6px;border-left:3px solid var(--border);margin-bottom:3px;color:var(--text-muted);transition:all 0.4s">WORKDIR /app</div>
                        <div id="bc-g2" style="font-family:var(--mono);font-size:9px;padding:5px 6px;border-left:3px solid var(--border);margin-bottom:3px;color:var(--text-muted);transition:all 0.4s">COPY package.json ./</div>
                        <div id="bc-g3" style="font-family:var(--mono);font-size:9px;padding:5px 6px;border-left:3px solid var(--border);margin-bottom:3px;color:var(--text-muted);transition:all 0.4s">RUN npm install</div>
                        <div id="bc-g4" style="font-family:var(--mono);font-size:9px;padding:5px 6px;border-left:3px solid var(--border);margin-bottom:3px;color:var(--text-muted);transition:all 0.4s">COPY ./ ./</div>
                        <div id="bc-g5" style="font-family:var(--mono);font-size:9px;padding:5px 6px;border-left:3px solid var(--border);color:var(--text-muted);transition:all 0.4s">CMD npm start</div>
                        <div id="bc-good-note" style="margin-top:8px;font-size:9px;color:var(--text-muted);text-align:center;min-height:14px"></div>
                    </div>
                </div>
                <div id="bc-scene" style="margin-top:10px;text-align:center;font-size:11px;color:var(--yellow);min-height:16px"></div>
            </div>`;
    }

    function mark(id, kind) {
        var el = $(id);
        if (!el) return;
        if (kind === 'cache') { el.style.borderLeftColor = 'var(--green)'; el.style.color = 'var(--green)'; el.style.background = 'rgba(34,197,94,0.08)'; el.textContent = el.textContent.replace(/\s+\[.*$/, '') + '  [CACHED]'; }
        else if (kind === 'rebuild') { el.style.borderLeftColor = 'var(--red)'; el.style.color = 'var(--red)'; el.style.background = 'rgba(239,68,68,0.08)'; el.textContent = el.textContent.replace(/\s+\[.*$/, '') + '  [重建]'; }
        else { el.style.borderLeftColor = 'var(--border)'; el.style.color = 'var(--text-muted)'; el.style.background = 'transparent'; }
    }

    State.setTimeout(function () {
        explain('① 缓存规则：某层及其之前都没变 → 复用缓存(using cache)；一旦变了 → 它及其后全部重建', 'info');
        codeHL(4);
        if ($('bc-scene')) $('bc-scene').textContent = '🎬 场景：只改了一行源码，重新 docker build';
    }, 700);

    State.setTimeout(function () {
        explain('② 反例：源码先 COPY（第8行）。改一行代码 → 这层失效，连带 RUN npm install 被迫重装', 'warn');
        codeHL([6, 11]);
        if ($('bc-bad')) $('bc-bad').style.borderColor = 'var(--red)';
        mark('bc-b0', 'cache'); mark('bc-b1', 'cache');
        State.setTimeout(function () { mark('bc-b2', 'rebuild'); }, 400);
        State.setTimeout(function () { mark('bc-b3', 'rebuild'); }, 800);
        State.setTimeout(function () { mark('bc-b4', 'rebuild'); if ($('bc-bad-note')) { $('bc-bad-note').textContent = '😱 改代码 = 重装依赖（慢）'; $('bc-bad-note').style.color = 'var(--red)'; } }, 1200);
    }, 2200);

    State.setTimeout(function () {
        explain('③ 正解：先 COPY package.json + RUN npm install（第16-17行），源码 COPY 放后', 'info');
        codeHL([13, 18]);
        if ($('bc-good')) $('bc-good').style.borderColor = 'var(--green)';
    }, 5000);

    State.setTimeout(function () {
        explain('④ 同样只改源码：package.json 没变 → 前4层全部命中缓存，仅 COPY 源码这层起重建', 'info');
        codeHL([16, 19]);
        mark('bc-g0', 'cache');
        State.setTimeout(function () { mark('bc-g1', 'cache'); }, 250);
        State.setTimeout(function () { mark('bc-g2', 'cache'); }, 500);
        State.setTimeout(function () { mark('bc-g3', 'cache'); }, 750);
        State.setTimeout(function () { mark('bc-g4', 'rebuild'); }, 1050);
        State.setTimeout(function () { mark('bc-g5', 'rebuild'); if ($('bc-good-note')) { $('bc-good-note').textContent = '🚀 依赖命中缓存，重建飞快'; $('bc-good-note').style.color = 'var(--green)'; } }, 1350);
    }, 6600);

    State.setTimeout(function () {
        explain('✓ 经验：可能变动的指令尽量往 Dockerfile 下方放，最大化命中构建缓存', 'success');
        codeHL([21, 22]);
        State.setRunning(mod, false);
    }, 9000);
};

/* ═══════════════════════ 006 给各服务容器化 ═══════════════════════ */
S.dockerizingServices = function (mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🚢 给各服务容器化 =====', 'info');
    explain('给各服务各写 Dockerfile，docker build -t 打标签，再 push 到镜像仓库供 K8s 拉取', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start">
                    <div>
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:6px">posts/Dockerfile（缓存友好顺序）</div>
                        <div id="ds-d0" style="font-family:var(--mono);font-size:9px;padding:4px 6px;border:1px solid var(--border);border-radius:4px;margin-bottom:3px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">FROM node:alpine</div>
                        <div id="ds-d1" style="font-family:var(--mono);font-size:9px;padding:4px 6px;border:1px solid var(--border);border-radius:4px;margin-bottom:3px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">WORKDIR /app</div>
                        <div id="ds-d2" style="font-family:var(--mono);font-size:9px;padding:4px 6px;border:1px solid var(--border);border-radius:4px;margin-bottom:3px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">COPY package.json ./</div>
                        <div id="ds-d3" style="font-family:var(--mono);font-size:9px;padding:4px 6px;border:1px solid var(--border);border-radius:4px;margin-bottom:3px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">RUN npm install</div>
                        <div id="ds-d4" style="font-family:var(--mono);font-size:9px;padding:4px 6px;border:1px solid var(--border);border-radius:4px;margin-bottom:3px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">COPY ./ ./</div>
                        <div id="ds-d5" style="font-family:var(--mono);font-size:9px;padding:4px 6px;border:1px solid var(--border);border-radius:4px;margin-bottom:3px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">CMD ["npm","start"]</div>
                        <div id="ds-di" style="font-family:var(--mono);font-size:9px;padding:4px 6px;border:1px dashed var(--text-muted);border-radius:4px;color:var(--text-muted);opacity:0.4;transition:all 0.4s">.dockerignore: node_modules</div>
                    </div>
                    <div>
                        <div style="font-size:11px;color:var(--green);font-weight:bold;margin-bottom:6px">每个服务 → 镜像 → 仓库</div>
                        <div id="ds-svcs" style="display:flex;flex-direction:column;gap:6px">
                            <div id="ds-s0" style="display:flex;align-items:center;gap:6px;padding:6px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-muted);transition:all 0.4s"><span style="flex:1">📮 posts</span><span id="ds-s0t" style="font-size:8px;color:var(--text-muted)">未构建</span></div>
                            <div id="ds-s1" style="display:flex;align-items:center;gap:6px;padding:6px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-muted);transition:all 0.4s"><span style="flex:1">💬 comments</span><span id="ds-s1t" style="font-size:8px;color:var(--text-muted)">未构建</span></div>
                            <div id="ds-s2" style="display:flex;align-items:center;gap:6px;padding:6px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-muted);transition:all 0.4s"><span style="flex:1">🔎 query</span><span id="ds-s2t" style="font-size:8px;color:var(--text-muted)">未构建</span></div>
                            <div id="ds-s3" style="display:flex;align-items:center;gap:6px;padding:6px;border:1px solid var(--border);border-radius:6px;font-size:9px;color:var(--text-muted);transition:all 0.4s"><span style="flex:1">🛡️ moderation</span><span id="ds-s3t" style="font-size:8px;color:var(--text-muted)">未构建</span></div>
                        </div>
                        <div id="ds-ship" style="position:relative;height:20px;margin-top:6px"></div>
                        <div id="ds-registry" style="margin-top:4px;text-align:center;padding:8px;border:1px dashed var(--text-muted);border-radius:8px;font-size:10px;color:var(--text-muted);transition:all 0.5s">🗃️ 镜像仓库 Docker Hub</div>
                    </div>
                </div>
                <div id="ds-note" style="margin-top:10px;text-align:center;font-size:10px;color:var(--text-muted);min-height:14px"></div>
            </div>`;
    }

    var lines = ['ds-d0', 'ds-d1', 'ds-d2', 'ds-d3', 'ds-d4', 'ds-d5'];
    State.setTimeout(function () {
        explain('① 给每个服务各写一个 Dockerfile：FROM node:alpine → WORKDIR → 先拷依赖清单装依赖 → 再拷源码 → CMD', 'info');
        codeHL([4, 10]);
        lines.forEach(function (id, i) {
            State.setTimeout(function () {
                var el = $(id);
                if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--blue)'; el.style.color = 'var(--text)'; el.style.background = 'rgba(0,229,255,0.06)'; }
            }, i * 250);
        });
    }, 600);

    State.setTimeout(function () {
        explain('② 加 .dockerignore 排除 node_modules：别把本机依赖拷进镜像，构建时会自行安装', 'info');
        codeHL([12, 13]);
        if ($('ds-di')) { $('ds-di').style.opacity = '1'; $('ds-di').style.borderColor = 'var(--yellow)'; $('ds-di').style.color = 'var(--yellow)'; }
    }, 2600);

    var svcTags = [['ds-s0', 'ds-s0t'], ['ds-s1', 'ds-s1t'], ['ds-s2', 'ds-s2t'], ['ds-s3', 'ds-s3t']];
    var svcNames = ['posts', 'comments', 'query', 'moderation'];
    State.setTimeout(function () {
        explain('③ 逐个构建并打标签：docker build -t yourname/服务名 .（-t = tag 标签）', 'info');
        codeHL([15, 18]);
        svcTags.forEach(function (pair, i) {
            State.setTimeout(function () {
                var el = $(pair[0]); var t = $(pair[1]);
                if (el) { el.style.borderColor = 'var(--green)'; el.style.color = 'var(--text)'; el.style.background = 'rgba(34,197,94,0.06)'; }
                if (t) { t.textContent = '✓ yourname/' + svcNames[i]; t.style.color = 'var(--green)'; }
            }, i * 500);
        });
    }, 4200);

    State.setTimeout(function () {
        explain('④ push 到镜像仓库（如 Docker Hub），供 Kubernetes 拉取部署', 'info');
        codeHL([19, 21]);
        svcTags.forEach(function (pair, i) {
            State.setTimeout(function () {
                if ($('ds-ship')) flyBall($('ds-ship'), { dir: 'l2r', label: '📦', color: 'var(--purple)', dur: '0.6s' });
            }, i * 350);
        });
        State.setTimeout(function () {
            if ($('ds-registry')) { $('ds-registry').style.borderColor = 'var(--purple)'; $('ds-registry').style.color = 'var(--purple)'; $('ds-registry').textContent = '🗃️ 镜像仓库 Docker Hub · 已收 4 个镜像'; }
        }, 1500);
    }, 6400);

    State.setTimeout(function () {
        explain('✓ 至此每个微服务都成了可移植镜像 → 下一模块交给 Kubernetes 编排', 'success');
        codeHL([22]);
        if ($('ds-note')) { $('ds-note').textContent = 'posts / comments / query / moderation —— 各自独立镜像，独立构建、独立部署'; $('ds-note').style.color = 'var(--green)'; }
        State.setRunning(mod, false);
    }, 8800);
};

})(window.Simulators);
