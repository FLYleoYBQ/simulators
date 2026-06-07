/**
 * 架构设计实战工作台 —— 四阶段渲染与交互
 *
 * 每个阶段导出一个 renderStageN(host, caseData) 函数，挂到 window.Stages。
 * 交互即时反馈（教练手记 + 计分），阶段全部要点命中后调用 Engine.markStageDone。
 * app.js 负责调度（选择阶段、渲染、推进）。
 */
(function () {
    const $ = id => document.getElementById(id);
    const E = () => window.Engine;

    // 通用：可点击选项题（单选，选完锁定，给反馈）
    // opts: [{id,label,correct,feedback}], onResolve(correctBool)
    function renderChoice(container, title, opts, onResolve, scoreGain) {
        const wrap = document.createElement('div');
        wrap.className = 'choice-block';
        wrap.innerHTML = '<div class="choice-q">' + title + '</div>';
        const row = document.createElement('div');
        row.className = 'choice-opts';
        let resolved = false;
        opts.forEach((o, i) => {
            const btn = document.createElement('button');
            btn.className = 'choice-btn';
            btn.textContent = o.label;
            btn.onclick = () => {
                if (resolved) return;
                resolved = true;
                if (o.correct) {
                    btn.classList.add('correct');
                    E().coach(o.feedback, 'ok');
                    E().addScore(scoreGain || 10);
                } else {
                    btn.classList.add('wrong');
                    E().coach(o.feedback, 'warn');
                    Array.from(row.children).forEach((c, j) => { if (opts[j].correct) c.classList.add('correct'); });
                }
                Array.from(row.children).forEach(c => c.classList.add('locked'));
                if (onResolve) onResolve(!!o.correct);
            };
            row.appendChild(btn);
        });
        wrap.appendChild(row);
        container.appendChild(wrap);
    }

    // ================= 阶段一：需求澄清 =================
    function renderStage1(host, cd) {
        const s = cd.stage1;
        let picked = [];           // 已选问题 id
        let goodPicked = 0;
        let capResolved = false;

        host.innerHTML = `
            <div class="stage-intro">${s.intro}</div>
            <div class="task-card">📌 任务：${cd.brief}</div>
            <div class="panel-grid">
                <div class="panel">
                    <h3>① 挑出该问的关键问题（需 ${s.mustPick} 个）</h3>
                    <div id="q-list" class="q-list"></div>
                </div>
                <div class="panel">
                    <h3>② 澄清后收集到的需求</h3>
                    <div id="req-collect" class="req-collect">
                        <div class="req-hint">每问对一个好问题，对应需求就会出现在这里 →</div>
                    </div>
                </div>
            </div>
            <div id="cap-zone"></div>`;

        const qList = $('q-list');
        s.questions.forEach(q => {
            const item = document.createElement('button');
            item.className = 'q-item';
            item.innerHTML = '<span class="q-mark">？</span><span>' + q.text + '</span>';
            item.onclick = () => {
                if (picked.indexOf(q.id) >= 0) return;
                picked.push(q.id);
                item.classList.add('asked');
                if (q.good) {
                    goodPicked++;
                    item.classList.add('good');
                    E().coach('好问题：' + q.why, 'ok');
                    E().addScore(8);
                    revealRequirements(goodPicked);
                    if (goodPicked >= s.mustPick) unlockCap();
                } else {
                    item.classList.add('bad');
                    E().coach('跑题了：' + q.why, 'warn');
                    E().addScore(-4);
                }
            };
            qList.appendChild(item);
        });

        function revealRequirements(n) {
            const box = $('req-collect');
            if (n === 1) box.innerHTML = '';
            const idx = n - 1;
            if (s.functional[idx]) {
                const d = document.createElement('div');
                d.className = 'req-line fn';
                d.textContent = '🔧 ' + s.functional[idx];
                box.appendChild(d);
            }
        }

        function unlockCap() {
            if (capResolved || $('cap-zone').dataset.unlocked) return;
            $('cap-zone').dataset.unlocked = '1';
            E().coach('功能需求已收集足够，现在做一个关键的质量属性取舍。', 'info');
            const box = $('req-collect');
            const qhead = document.createElement('div');
            qhead.className = 'req-sub';
            qhead.textContent = '质量属性';
            box.appendChild(qhead);
            s.quality.forEach(q => {
                const d = document.createElement('div');
                d.className = 'req-line ql';
                d.innerHTML = '<b>' + q.k + '：</b>' + q.v;
                box.appendChild(d);
            });
            s.constraints.forEach(c => {
                const d = document.createElement('div');
                d.className = 'req-line ct';
                d.textContent = '🔒 ' + c;
                box.appendChild(d);
            });
            const cap = $('cap-zone');
            cap.innerHTML = '<div class="panel cap-panel"><h3>③ 关键取舍 (CAP)</h3></div>';
            renderChoice(cap.querySelector('.cap-panel'), s.capDecision.question, s.capDecision.options, () => {
                capResolved = true;
                E().markStageDone(0);
                E().coach('✅ 阶段一完成：需求已澄清并定下关键取舍。点「下一阶段 →」继续。', 'done');
                window.App.refreshStageBar();
            }, 14);
        }
    }

    // ================= 阶段二：API 设计 =================
    function renderStage2(host, cd) {
        const s = cd.stage2;
        let solved = 0;
        const total = s.endpoints.length;
        let quizDone = false;

        host.innerHTML = `
            <div class="stage-intro">${s.intro}</div>
            <div class="panel-grid">
                <div class="panel">
                    <h3>① 实体（已识别）→ ② 映射 URI</h3>
                    <div class="entity-row">${s.entities.map(e => '<span class="entity-chip">' + e + '</span>').join('')}</div>
                    <h3 style="margin-top:14px">④ 为每个操作分配正确的 HTTP 方法</h3>
                    <div id="ep-list" class="ep-list"></div>
                </div>
                <div class="panel">
                    <h3>关键观察</h3>
                    <div id="obs-zone" class="obs-zone">
                        <div class="req-hint">先把左侧 HTTP 方法全部答对，解锁关键观察 →</div>
                    </div>
                </div>
            </div>`;

        const epList = $('ep-list');
        s.endpoints.forEach(ep => {
            const row = document.createElement('div');
            row.className = 'ep-row';
            row.innerHTML = '<span class="ep-op">' + ep.op + '</span>';
            const methods = document.createElement('div');
            methods.className = 'ep-methods';
            let done = false;
            s.methods.forEach(m => {
                const b = document.createElement('button');
                b.className = 'method-btn m-' + m.toLowerCase();
                b.textContent = m;
                b.onclick = () => {
                    if (done) return;
                    if (m === ep.correct) {
                        done = true;
                        b.classList.add('correct');
                        Array.from(methods.children).forEach(c => c.classList.add('locked'));
                        E().coach(ep.op + ' → <b>' + m + '</b>：' + ep.why, 'ok');
                        E().addScore(8);
                        solved++;
                        if (solved >= total) unlockObs();
                    } else {
                        b.classList.add('wrong');
                        let msg = ep.op + ' 用 ' + m + ' 不对。';
                        if (ep.trap) msg += ep.trap;
                        E().coach(msg, 'warn');
                        E().addScore(-3);
                    }
                };
                methods.appendChild(b);
            });
            row.appendChild(methods);
            epList.appendChild(row);
        });

        function unlockObs() {
            if (quizDone || $('obs-zone').dataset.unlocked) return;
            $('obs-zone').dataset.unlocked = '1';
            const obs = $('obs-zone');
            obs.innerHTML = '<div class="obs-title">' + s.observation.title + '</div>'
                + '<div class="obs-text">' + s.observation.text + '</div>';
            renderChoice(obs, s.observation.quiz.q, s.observation.quiz.options, () => {
                quizDone = true;
                E().markStageDone(1);
                E().coach('✅ 阶段二完成：REST API 与关键观察就位。', 'done');
                window.App.refreshStageBar();
            }, 14);
        }
    }

    // ================= 阶段三：功能架构图 =================
    function renderStage3(host, cd) {
        const s = cd.stage3;
        const needIds = s.palette.filter(p => p.need).map(p => p.id);
        let placed = [];           // 已放入画布的 id
        let insightIdx = 0;
        let insightsDone = false;

        host.innerHTML = `
            <div class="stage-intro">${s.intro}</div>
            <div class="arch-layout">
                <div class="canvas-panel">
                    <h3>🖼️ 架构画布（点组件库添加；放错可移除）</h3>
                    <div id="canvas" class="canvas"><div class="canvas-empty">点击右侧组件库，把满足功能需求的服务加进来</div></div>
                    <div id="canvas-status" class="canvas-status">已放置 0 / ${needIds.length} 个必需组件</div>
                </div>
                <div class="palette-panel">
                    <h3>🧩 组件库</h3>
                    <div id="palette" class="palette"></div>
                </div>
            </div>
            <div id="insight-zone" class="insight-zone"></div>`;

        const palette = $('palette');
        s.palette.forEach(p => {
            const card = document.createElement('button');
            card.className = 'palette-card';
            card.dataset.pid = p.id;
            card.innerHTML = '<span class="pc-icon">' + p.icon + '</span><span class="pc-name">' + p.name + '</span>';
            card.onclick = () => {
                if (placed.indexOf(p.id) >= 0) return;
                placed.push(p.id);
                addToCanvas(p);
                if (p.need) {
                    card.classList.add('used-good');
                    E().coach('放入「' + p.name + '」：' + p.why, 'ok');
                    E().addScore(8);
                } else {
                    card.classList.add('used-bad');
                    E().coach('「' + p.name + '」其实不需要：' + p.why, 'warn');
                    E().addScore(-5);
                }
                updateStatus();
            };
            palette.appendChild(card);
        });

        function addToCanvas(p) {
            const cv = $('canvas');
            const empty = cv.querySelector('.canvas-empty');
            if (empty) empty.remove();
            const node = document.createElement('div');
            node.className = 'arch-node ' + (p.need ? 'good' : 'bad');
            node.dataset.pid = p.id;
            node.innerHTML = '<span>' + p.icon + ' ' + p.name + '</span><button class="node-x">×</button>';
            node.querySelector('.node-x').onclick = () => {
                placed = placed.filter(x => x !== p.id);
                node.remove();
                const cardEl = palette.querySelector('.palette-card[data-pid="' + p.id + '"]');
                if (cardEl) cardEl.classList.remove('used-good', 'used-bad');
                if (!$('canvas').querySelector('.arch-node')) {
                    $('canvas').innerHTML = '<div class="canvas-empty">点击右侧组件库，把满足功能需求的服务加进来</div>';
                }
                updateStatus();
            };
            cv.appendChild(node);
        }

        function updateStatus() {
            const placedNeed = placed.filter(id => needIds.indexOf(id) >= 0).length;
            const placedBad = placed.filter(id => needIds.indexOf(id) < 0).length;
            const st = $('canvas-status');
            st.textContent = '已放置 ' + placedNeed + ' / ' + needIds.length + ' 个必需组件'
                + (placedBad ? '（含 ' + placedBad + ' 个多余组件，需移除）' : '');
            if (placedNeed === needIds.length && placedBad === 0) {
                st.classList.add('ok');
                unlockInsights();
            } else {
                st.classList.remove('ok');
            }
        }

        function unlockInsights() {
            if ($('insight-zone').dataset.unlocked) return;
            $('insight-zone').dataset.unlocked = '1';
            E().coach('功能组件齐全！再回答几个数据流与拆分的关键决策。', 'info');
            $('insight-zone').innerHTML = '<div class="panel"><h3>🔗 数据流与拆分决策</h3><div id="insight-list"></div></div>';
            renderNextInsight();
        }

        function renderNextInsight() {
            if (insightIdx >= s.insights.length) {
                if (!insightsDone) {
                    insightsDone = true;
                    E().markStageDone(2);
                    E().coach('✅ 阶段三完成：功能架构图已满足全部功能需求。', 'done');
                    window.App.refreshStageBar();
                }
                return;
            }
            const ins = s.insights[insightIdx];
            renderChoice($('insight-list'), ins.q, ins.options, () => {
                insightIdx++;
                renderNextInsight();
            }, 10);
        }
    }

    // ================= 阶段四：非功能精化 =================
    function renderStage4(host, cd) {
        const s = cd.stage4;
        const meters = {};         // goalId -> 当前分值
        const applied = {};        // goalId -> {measureId:true}
        let allDone = false;

        host.innerHTML = `
            <div class="stage-intro">${s.intro}</div>
            <div id="goals" class="goals"></div>`;

        const goalsBox = $('goals');
        s.goals.forEach(g => {
            meters[g.id] = g.start;
            applied[g.id] = {};
            const card = document.createElement('div');
            card.className = 'goal-card';
            card.innerHTML = `
                <div class="goal-head"><span>${g.icon} ${g.name}</span>
                    <span class="goal-target">目标 ≥ ${g.target}</span></div>
                <div class="meter"><div class="meter-fill" id="meter-${g.id}" style="width:${g.start}%"></div>
                    <span class="meter-val" id="meterval-${g.id}">${g.start}</span></div>
                <div class="measures" id="measures-${g.id}"></div>`;
            goalsBox.appendChild(card);
            const mBox = card.querySelector('#measures-' + g.id);
            g.measures.forEach(m => {
                const b = document.createElement('button');
                b.className = 'measure-btn';
                b.textContent = (m.good ? '➕ ' : '⚠️ ') + m.name;
                b.onclick = () => {
                    if (applied[g.id][m.id]) return;
                    applied[g.id][m.id] = true;
                    b.classList.add(m.good ? 'applied-good' : 'applied-bad');
                    meters[g.id] = Math.max(0, Math.min(100, meters[g.id] + m.gain));
                    updateMeter(g);
                    E().coach((m.good ? '✅ ' : '❌ ') + m.name + '：' + m.why + (m.gain >= 0 ? ' (+' + m.gain + ')' : ' (' + m.gain + ')'), m.good ? 'ok' : 'warn');
                    E().addScore(m.good ? 6 : -4);
                };
                mBox.appendChild(b);
            });
        });

        function updateMeter(g) {
            const v = meters[g.id];
            const fill = $('meter-' + g.id);
            const val = $('meterval-' + g.id);
            if (fill) {
                fill.style.width = v + '%';
                fill.className = 'meter-fill' + (v >= g.target ? ' reached' : '');
            }
            if (val) val.textContent = v;
            checkAll();
        }

        function checkAll() {
            const ok = s.goals.every(g => meters[g.id] >= g.target);
            if (ok && !allDone) {
                allDone = true;
                E().markStageDone(3);
                E().coach('🎉 全部质量目标达标！这个系统现在可扩展、高可用、高性能。本案例设计完成！', 'done');
                window.App.refreshStageBar();
            }
        }
    }

    window.Stages = {
        render(stageIdx, host, cd) {
            host.innerHTML = '';
            if (stageIdx === 0) return renderStage1(host, cd);
            if (stageIdx === 1) return renderStage2(host, cd);
            if (stageIdx === 2) return renderStage3(host, cd);
            if (stageIdx === 3) return renderStage4(host, cd);
            if (stageIdx === 4) return renderStage5(host, cd);
        }
    };

    // ================= 阶段五：全栈实现（亲手把架构搭成可运行的全栈应用） =================
    // 数据契约（由 fullstack-forum.js / fullstack-ecommerce.js 填充 cd.stage5）：
    // stage5 = {
    //   intro: string,
    //   stackChoices: [ { slot, label, options:[{id,label,correct,feedback}] } ],   // 选型
    //   layers: [ { id, name, icon, desc,
    //               tasks:[{id,label,good,why}],          // 每层要做的实现任务（含干扰项）
    //               snippet:{lang,code} } ],              // 该层代表性代码/配置片段
    //   trace: { intro, steps:[{layer,label,detail}] },    // 端到端请求贯穿动画
    //   deploy: [ {id,label,good,why} ]                    // 上线检查清单
    // }
    function renderStage5(host, cd) {
        const s = cd.stage5;
        if (!s) { host.innerHTML = '<div class="stage-intro">本案例的全栈实现内容尚未就绪。</div>'; return; }

        const stackTotal = s.stackChoices.length;
        let stackDone = 0;
        const layerBuilt = {};     // layerId -> bool（该层必做任务全部完成）
        let traceRun = false;
        let deployDone = 0;
        let finished = false;

        host.innerHTML = `
            <div class="stage-intro">${s.intro}</div>
            <div class="fs-section">
                <h3 class="fs-h">① 技术选型（为每一层选合适的技术）</h3>
                <div id="fs-stack" class="fs-stack"></div>
            </div>
            <div class="fs-section">
                <h3 class="fs-h">② 逐层实现（点亮每层的实现任务，看「全栈塔」一层层搭起来）</h3>
                <div class="fs-build">
                    <div id="fs-tower" class="fs-tower"></div>
                    <div id="fs-layers" class="fs-layers"></div>
                </div>
                <div id="fs-snippet" class="fs-snippet"><div class="req-hint">点选某层的标题，这里显示该层代表性的代码/配置片段。</div></div>
            </div>
            <div class="fs-section" id="fs-trace-sec" style="display:none">
                <h3 class="fs-h">③ 端到端联调（让一个真实请求穿过你亲手搭的每一层）</h3>
                <div class="fs-trace-intro">${s.trace.intro}</div>
                <div id="fs-trace" class="fs-trace"></div>
                <button class="btn primary" id="fs-run-btn">▶ 发起一次真实请求</button>
            </div>
            <div class="fs-section" id="fs-deploy-sec" style="display:none">
                <h3 class="fs-h">④ 上线部署（最后一公里）</h3>
                <div id="fs-deploy" class="fs-deploy"></div>
            </div>`;

        // —— ① 技术选型 ——
        const stackBox = $('fs-stack');
        s.stackChoices.forEach(sc => {
            const card = document.createElement('div');
            card.className = 'fs-stack-card';
            card.innerHTML = '<div class="fs-slot">' + sc.label + '</div>';
            const opts = document.createElement('div');
            opts.className = 'fs-stack-opts';
            let resolved = false;
            sc.options.forEach((o, oi) => {
                const b = document.createElement('button');
                b.className = 'fs-opt';
                b.textContent = o.label;
                b.onclick = () => {
                    if (resolved) return;
                    resolved = true;
                    if (o.correct) {
                        b.classList.add('correct');
                        E().coach(o.feedback, 'ok'); E().addScore(8);
                    } else {
                        b.classList.add('wrong');
                        E().coach(o.feedback, 'warn'); E().addScore(-3);
                        Array.from(opts.children).forEach((c, i) => { if (sc.options[i].correct) c.classList.add('correct'); });
                    }
                    Array.from(opts.children).forEach(c => c.classList.add('locked'));
                    stackDone++;
                    if (stackDone >= stackTotal) E().coach('选型完成，开始逐层实现你的应用。', 'info');
                };
                opts.appendChild(b);
            });
            card.appendChild(opts);
            stackBox.appendChild(card);
        });

        // —— ② 逐层实现 + 全栈塔 ——
        const tower = $('fs-tower');
        const layersBox = $('fs-layers');
        // 塔自底向上（数据层在底），所以倒序渲染塔块
        s.layers.slice().reverse().forEach(l => {
            const brick = document.createElement('div');
            brick.className = 'tower-brick';
            brick.id = 'brick-' + l.id;
            brick.innerHTML = '<span>' + l.icon + ' ' + l.name + '</span>';
            tower.appendChild(brick);
        });
        s.layers.forEach(l => {
            const card = document.createElement('div');
            card.className = 'fs-layer-card';
            card.innerHTML = '<div class="fs-layer-head">' + l.icon + ' ' + l.name + ' <small>' + l.desc + '</small></div>';
            const tasks = document.createElement('div');
            tasks.className = 'fs-tasks';
            const needIds = l.tasks.filter(t => t.good).map(t => t.id);
            const doneSet = {};
            l.tasks.forEach(t => {
                const b = document.createElement('button');
                b.className = 'fs-task';
                b.textContent = (t.good ? '🔨 ' : '⚠️ ') + t.label;
                b.onclick = () => {
                    if (doneSet[t.id]) return;
                    doneSet[t.id] = true;
                    b.classList.add(t.good ? 'task-good' : 'task-bad');
                    E().coach((t.good ? '✅ ' : '❌ ') + t.label + '：' + t.why, t.good ? 'ok' : 'warn');
                    E().addScore(t.good ? 6 : -4);
                    const goodDone = needIds.every(id => doneSet[id]);
                    if (goodDone && !layerBuilt[l.id]) {
                        layerBuilt[l.id] = true;
                        const brick = $('brick-' + l.id);
                        if (brick) brick.classList.add('built');
                        E().coach('🧱 ' + l.name + ' 层搭好了！', 'ok');
                        checkAllLayers();
                    }
                };
                tasks.appendChild(b);
            });
            card.appendChild(tasks);
            card.querySelector('.fs-layer-head').onclick = () => showSnippet(l);
            card.querySelector('.fs-layer-head').style.cursor = 'pointer';
            layersBox.appendChild(card);
        });

        function showSnippet(l) {
            const box = $('fs-snippet');
            const raw = (l.snippet && l.snippet.code) || '';
            const lang = (l.snippet && l.snippet.lang) || '';
            if (!raw) { box.innerHTML = '<div class="req-hint">该层暂无代码片段。</div>'; return; }
            const lines = raw.replace(/\r\n/g, '\n').split('\n');
            const body = lines.map((ln, i) => '<div class="cl"><span class="cl-n">' + (i + 1) + '</span><span class="cl-c">' + escapeHtml(ln || ' ') + '</span></div>').join('');
            box.innerHTML = '<div class="fs-snip-head">' + l.icon + ' ' + l.name + ' · ' + lang + '</div><div class="fs-snip-body">' + body + '</div>';
        }

        function checkAllLayers() {
            const allBuilt = s.layers.every(l => layerBuilt[l.id]);
            if (allBuilt) {
                E().coach('全部层都搭好了！现在做一次端到端联调，让真实请求穿过整座塔。', 'done');
                $('fs-trace-sec').style.display = '';
            }
        }

        // —— ③ 端到端请求贯穿 ——
        const traceBox = $('fs-trace');
        s.trace.steps.forEach((st, i) => {
            const node = document.createElement('div');
            node.className = 'trace-node';
            node.id = 'trace-' + i;
            node.innerHTML = '<span class="tn-layer">' + st.layer + '</span><span class="tn-label">' + st.label + '</span><span class="tn-detail">' + st.detail + '</span>';
            traceBox.appendChild(node);
        });
        $('fs-run-btn').onclick = () => {
            if (traceRun) return;
            traceRun = true;
            $('fs-run-btn').disabled = true;
            E().coach('🚀 请求已发出，正在穿过各层……', 'info');
            s.trace.steps.forEach((st, i) => {
                E().setTimeout(() => {
                    const n = $('trace-' + i);
                    if (n) n.classList.add('active');
                    E().coach('→ ' + st.layer + '：' + st.label, 'info');
                    if (i === s.trace.steps.length - 1) {
                        E().coach('✅ 请求成功穿过全栈各层并返回！联调通过。', 'done');
                        E().addScore(20);
                        $('fs-deploy-sec').style.display = '';
                    }
                }, 700 * (i + 1));
            });
        };

        // —— ④ 上线部署清单 ——
        const deployBox = $('fs-deploy');
        s.deploy.forEach(d => {
            const b = document.createElement('button');
            b.className = 'fs-deploy-item';
            b.textContent = (d.good ? '☑ ' : '⚠️ ') + d.label;
            let used = false;
            b.onclick = () => {
                if (used) return;
                used = true;
                b.classList.add(d.good ? 'deploy-good' : 'deploy-bad');
                E().coach((d.good ? '✅ ' : '❌ ') + d.label + '：' + d.why, d.good ? 'ok' : 'warn');
                E().addScore(d.good ? 5 : -3);
                if (d.good) deployDone++;
                const goodTotal = s.deploy.filter(x => x.good).length;
                if (deployDone >= goodTotal && !finished) {
                    finished = true;
                    E().markStageDone(4);
                    E().coach('🎉🎉 恭喜！你已亲手把这个架构从零搭成一个可运行、已上线的全栈应用——需求、API、架构、优化、实现，全流程走通了！', 'done');
                    window.App.refreshStageBar();
                }
            };
            deployBox.appendChild(b);
        });
    }

    function escapeHtml(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
})();
