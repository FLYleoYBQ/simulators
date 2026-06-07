/**
 * 架构设计实战工作台 —— 主控（案例选择 / 阶段进度条 / 阶段推进 / 弹窗）
 */
(function () {
    const $ = id => document.getElementById(id);
    const $$ = sel => document.querySelectorAll(sel);
    const E = () => window.Engine;

    const App = {
        init() {
            this.renderCaseTabs();
            this.bindHeader();
            this.showWelcome();
        },

        // 顶部案例选择标签
        renderCaseTabs() {
            const tabs = $('case-tabs');
            tabs.innerHTML = '';
            Object.values(window.CASES).forEach(c => {
                const b = document.createElement('button');
                b.className = 'tab';
                b.dataset.case = c.id;
                b.textContent = c.icon + ' ' + c.title;
                b.onclick = () => this.selectCase(c.id);
                tabs.appendChild(b);
            });
        },

        showWelcome() {
            $('stage-bar').innerHTML = '';
            $('main-content').innerHTML = `
                <div class="welcome">
                    <h2>选择一个实战案例，开始你的架构设计之旅</h2>
                    <p>你将扮演软件架构师，对一个「模糊、含糊」的任务，按课程的方法论一步步推导：</p>
                    <div class="welcome-steps">
                        <div class="ws"><span>①</span>需求澄清<small>提问 → 功能/质量/约束</small></div>
                        <div class="ws"><span>②</span>API 设计<small>实体→URI→表示→方法</small></div>
                        <div class="ws"><span>③</span>功能架构图<small>拖服务满足功能</small></div>
                        <div class="ws"><span>④</span>非功能精化<small>叠构建块达标质量</small></div>
                    </div>
                    <div class="welcome-cases" id="welcome-cases"></div>
                </div>`;
            const wc = $('welcome-cases');
            Object.values(window.CASES).forEach(c => {
                const card = document.createElement('button');
                card.className = 'welcome-case-card';
                card.innerHTML = '<div class="wcc-icon">' + c.icon + '</div><div class="wcc-title">' + c.title + '</div><div class="wcc-brief">' + c.brief + '</div>';
                card.onclick = () => this.selectCase(c.id);
                wc.appendChild(card);
            });
        },

        selectCase(caseId) {
            E().reset(caseId);
            E().clearCoach();
            $$('.case-tabs .tab').forEach(t => t.classList.toggle('active', t.dataset.case === caseId));
            const cd = E().caseData;
            E().coach('已选择案例：<b>' + cd.title + '</b>。' + cd.brief, 'info');
            E().coach('记住：系统设计没有唯一正确答案，关键是按收集到的需求做正确取舍。', 'info');
            this.goStage(0);
        },

        // 阶段进度条
        refreshStageBar() {
            const bar = $('stage-bar');
            if (!E().caseId) { bar.innerHTML = ''; return; }
            bar.innerHTML = '';
            for (let i = 0; i < E().stageCount(); i++) {
                const step = document.createElement('div');
                let cls = 'stage-step';
                if (i === E().stage) cls += ' current';
                if (E().stageDone[i]) cls += ' done';
                step.className = cls;
                step.innerHTML = '<span class="ss-num">' + (E().stageDone[i] ? '✓' : (i + 1)) + '</span><span class="ss-name">' + E().stageName(i) + '</span>';
                step.onclick = () => {
                    if (i <= this.maxUnlocked()) this.goStage(i);
                };
                bar.appendChild(step);
                if (i < E().stageCount() - 1) {
                    const arr = document.createElement('div');
                    arr.className = 'stage-arrow';
                    arr.textContent = '→';
                    bar.appendChild(arr);
                }
            }
            const nav = document.createElement('div');
            nav.className = 'stage-nav';
            const canNext = E().canAdvance() && E().stage < E().stageCount() - 1;
            nav.innerHTML =
                '<button class="btn" id="btn-prev" ' + (E().stage === 0 ? 'disabled' : '') + '>← 上一阶段</button>' +
                '<button class="btn primary" id="btn-next" ' + (canNext ? '' : 'disabled') + '>下一阶段 →</button>';
            bar.appendChild(nav);
            $('btn-prev').onclick = () => { if (E().stage > 0) this.goStage(E().stage - 1); };
            $('btn-next').onclick = () => { if (E().canAdvance() && E().stage < E().stageCount() - 1) this.goStage(E().stage + 1); };
        },

        maxUnlocked() {
            for (let i = 0; i < E().stageCount(); i++) {
                if (!E().stageDone[i]) return i;
            }
            return E().stageCount() - 1;
        },

        goStage(idx) {
            E().stage = idx;
            E().clearTimers();
            this.refreshStageBar();
            window.Stages.render(idx, $('main-content'), E().caseData);
            E().coach('—— 进入阶段 ' + (idx + 1) + '：' + E().stageName(idx) + ' ——', 'info');
        },

        bindHeader() {
            $('btn-method').onclick = () => {
                $('method-body').innerHTML = `
                    <p>课程第 10 章反复强调的系统设计方法论，把模糊任务一路推导到完整架构：</p>
                    <ol class="method-list">
                        <li><b>① 需求澄清</b>：主动提问，收集 <b>功能需求</b>、<b>质量属性</b>（非功能需求）、<b>系统约束</b> 三类，并做关键取舍（如一致性 vs 可用性）。</li>
                        <li><b>② API 设计</b>：识别实体 → 映射 URI → 定义资源表示 → 为操作分配 HTTP 方法。注意分页等性能相关观察。</li>
                        <li><b>③ 功能架构图</b>：先忽略质量属性，用最少的服务满足全部功能需求。</li>
                        <li><b>④ 非功能精化</b>：叠加负载均衡 / 缓存 / CDN / 分片 / 复制 / 消息代理 / 多数据中心等构建块，满足可扩展性、性能、高可用、持久性。</li>
                    </ol>
                    <p class="method-note">⚠️ 系统设计没有唯一正确答案，重点是依据收集到的需求做出合理取舍。</p>`;
                $('method-modal').classList.add('show');
            };
            $('btn-help').onclick = () => $('help-modal').classList.add('show');
            $('btn-restart').onclick = () => {
                E().caseId = null;
                $$('.case-tabs .tab').forEach(t => t.classList.remove('active'));
                E().refreshScore();
                this.showWelcome();
                E().coach('已重置，请重新选择案例。', 'info');
            };
            $('clear-coach').onclick = () => E().clearCoach();
            $$('.modal .close').forEach(b => b.onclick = () => b.closest('.modal').classList.remove('show'));
            $$('.modal').forEach(m => m.onclick = (e) => { if (e.target === m) m.classList.remove('show'); });
        }
    };

    window.App = App;
    document.addEventListener('DOMContentLoaded', () => App.init());
})();
