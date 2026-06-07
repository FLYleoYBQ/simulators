/**
 * 主应用模块 - 页面渲染和事件绑定（数据驱动版）
 *
 * 与算法范例一致的数据驱动结构：统一 #dynamic-visual 容器，由各模块的
 * Simulators 函数自行渲染内容。新增模块只需改 data.js 与对应 simulators-N.js。
 *
 * 本项目差异：语法高亮换成 highlightJs（JS/JSX/TS 关键字 + JSX 标签），
 * 取代算法项目的 highlightCpp。
 */

(function() {
    const { $, $$, log, explain, State, renderPrereqContent, renderTopicsContent, tplControlPanel } = Utils;

    let currentMod = Object.keys(KNOWLEDGE_DATA)[0];
    let currentTopic = null;

    function init() {
        renderModule(currentMod);
        bindEvents();
        log('模拟器初始化完成', 'ok');
    }

    function renderModule(mod) {
        const main = $('main-content');
        const modData = KNOWLEDGE_DATA[mod];
        if (!modData) return;

        const firstTopic = Object.keys(modData.topics)[0];
        currentTopic = firstTopic;

        const html = `
            <div class="module-header">
                <h2>${modData.title}</h2>
            </div>
            <div class="topic-selector">
                ${Object.entries(modData.topics).map(([k, t]) => `
                    <div class="topic-btn ${k === firstTopic ? 'active' : ''}" data-topic="${k}">
                        <span class="num">${t.num}</span>
                        <span class="name">${t.name}</span>
                    </div>
                `).join('')}
            </div>
            <div class="sim-layout">
                <div class="visual-area">
                    <div class="visual-box">
                        <div id="dynamic-visual" class="viz-stage" style="min-height:300px;display:flex;align-items:center;justify-content:center;color:var(--text-muted)">
                            选择知识点并点击「启动模拟」
                        </div>
                    </div>
                </div>
                ${renderControlPanel()}
            </div>
            <div class="code-panel" id="code-panel">
                ${renderCodePanel(mod, firstTopic)}
            </div>
            <div class="knowledge-cards">
                ${renderKnowledgeCards(mod, firstTopic)}
            </div>`;

        main.innerHTML = html;
        bindTopicEvents();
        bindSimulatorEvents(mod);
        bindCopyCode();
    }

    function renderControlPanel() {
        return tplControlPanel(`
            <div class="ctrl-row">
                <label>动画速度</label>
                <input type="range" id="anim-speed" min="1" max="5" value="3">
                <span id="anim-speed-val">3x</span>
            </div>
        `);
    }

    function renderKnowledgeCards(mod, topic) {
        const topicData = KNOWLEDGE_DATA[mod]?.topics[topic];
        if (!topicData) return '';

        return `
            <div class="card">
                <h4>💡 核心概念</h4>
                <p>${topicData.concept}</p>
            </div>
            <div class="card">
                <h4>📊 运行指标</h4>
                <div class="metrics-row">
                    <div class="metric"><span class="m-label">步骤</span><span class="m-val" id="m-steps">--</span></div>
                    <div class="metric"><span class="m-label">阶段/操作</span><span class="m-val" id="m-ops">--</span></div>
                    <div class="metric"><span class="m-label">位置</span><span class="m-val" id="m-complexity">--</span></div>
                </div>
            </div>
            <div class="card">
                <h4>🎯 适用场景</h4>
                <p>${topicData.scenario}</p>
            </div>`;
    }

    // HTML 转义（防止代码里的尖括号被当成标签）
    function escapeHtml(s) {
        return String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    /**
     * 轻量 JS/JSX/TS 语法高亮：在已转义文本上包裹 span（按单行处理，便于逐行高亮）。
     * 取代算法项目的 highlightCpp，适配 Next.js 课程的 JavaScript / JSX / TypeScript 代码。
     * 处理：注释、字符串/模板串、关键字、React/Next API、JSX 标签名、数字。
     */
    function highlightJs(escaped) {
        const stash = [];
        const stick = (html) => { stash.push(html); return `\u0000${stash.length - 1}\u0000`; };

        let s = escaped;
        // 行注释（到行尾）
        s = s.replace(/\/\/[^\n]*/g, m => stick(`<span class="c-cmt">${m}</span>`));
        // 字符串与模板字面量（转义后引号可能是 &quot; / &#39;，也兼容原始引号与反引号）
        s = s.replace(/&quot;[^&]*?&quot;|&#39;[^&]*?&#39;|"[^"]*"|'[^']*'|`[^`]*`/g, m => stick(`<span class="c-str">${m}</span>`));

        // JSX 标签名：&lt;Tag 或 &lt;/Tag —— 把标签名标蓝
        s = s.replace(/(&lt;\/?)([A-Za-z][\w.]*)/g, (_, lt, tag) => `${lt}<span class="c-tag">${tag}</span>`);

        // 关键字（JS/TS）
        const kw = ['function','const','let','var','return','import','export','default','from','as',
            'async','await','class','extends','super','new','this','typeof','instanceof','in','of',
            'if','else','for','while','do','switch','case','break','continue','try','catch','finally',
            'throw','yield','delete','void','null','undefined','true','false','interface','type',
            'enum','implements','public','private','protected','readonly','static','namespace','declare'];
        // React / Next 高频 API（标成另一种色）
        const api = ['useState','useEffect','useContext','useReducer','useRef','useMemo','useCallback',
            'useFormStatus','useFormState','useActionState','useOptimistic','useRouter','useSWR',
            'getStaticProps','getStaticPaths','getServerSideProps','generateMetadata','generateStaticParams',
            'revalidatePath','revalidateTag','notFound','redirect','cookies','headers','Suspense',
            'createContext','createPortal','fetch','NextResponse','NextRequest','Image','Link','Head'];
        s = s.replace(/\b([A-Za-z_$][\w$]*)\b/g, (m) => {
            if (kw.indexOf(m) >= 0) return `<span class="c-kw">${m}</span>`;
            if (api.indexOf(m) >= 0) return `<span class="c-api">${m}</span>`;
            return m;
        });
        // 数字
        s = s.replace(/\b(\d+\.?\d*)\b/g, '<span class="c-num">$1</span>');

        s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => stash[Number(i)]);
        return s;
    }

    let currentRawCode = '';

    // 渲染代码面板（从 window.CODE_DATA 取该知识点代码，逐行渲染以支持联动高亮）
    function renderCodePanel(mod, topic) {
        const topicData = KNOWLEDGE_DATA[mod]?.topics[topic];
        const name = topicData ? topicData.name : '';
        const raw = (window.CODE_DATA && window.CODE_DATA[mod] && window.CODE_DATA[mod][topic]) || '';
        currentRawCode = raw;
        if (!raw) {
            return `
                <div class="code-head">
                    <span class="code-title">📄 参考代码 · ${name}</span>
                </div>
                <div class="code-empty">该知识点的参考代码待补充。</div>`;
        }
        const lines = raw.replace(/\r\n/g, '\n').split('\n');
        const body = lines.map((line, i) => {
            const n = i + 1;
            const html = highlightJs(escapeHtml(line)) || '&nbsp;';
            return `<div class="code-line" id="cl-${n}"><span class="ln">${n}</span><span class="lc">${html}</span></div>`;
        }).join('');
        return `
            <div class="code-head">
                <span class="code-title">📄 参考代码 · ${name} <small>JS / JSX / TS</small></span>
                <button class="btn-sm code-copy" id="code-copy-btn">📋 复制</button>
            </div>
            <div class="code-body" id="code-content">${body}</div>`;
    }

    function bindCopyCode() {
        const btn = $('code-copy-btn');
        if (!btn) return;
        btn.addEventListener('click', () => {
            const text = currentRawCode;
            if (!text) return;
            const done = () => { btn.textContent = '✓ 已复制'; setTimeout(() => { btn.textContent = '📋 复制'; }, 1500); };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
            } else {
                fallbackCopy(text, done);
            }
        });
    }

    function fallbackCopy(text, done) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { /* 忽略 */ }
        document.body.removeChild(ta);
    }

    function bindEvents() {
        $$('.tab').forEach(tab => {
            tab.addEventListener('click', () => {
                $$('.tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                currentMod = tab.dataset.mod;
                State.setRunning(currentMod, false);
                State.clearAll();
                renderModule(currentMod);
                log(`切换模块: ${KNOWLEDGE_DATA[currentMod]?.title || currentMod}`, 'sys');
            });
        });

        $('btn-prereq')?.addEventListener('click', () => {
            $('prereq-content').innerHTML = renderPrereqContent();
            $('prereq-modal').classList.add('show');
            bindMiniSimEvents();
        });

        $('btn-topics')?.addEventListener('click', () => {
            $('topics-content').innerHTML = renderTopicsContent();
            $('topics-modal').classList.add('show');
            bindTopicsModalEvents();
        });

        $('btn-help')?.addEventListener('click', () => {
            $('help-modal').classList.add('show');
        });

        $('btn-map')?.addEventListener('click', () => {
            openKnowledgeMap('story');
        });

        $$('.map-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const t = tab.dataset.tab;
                if (!t) return;
                $$('.map-tab').forEach(x => x.classList.remove('active'));
                tab.classList.add('active');
                $('map-content').innerHTML = window.KnowledgeMap?.render(t) || '';
                bindGlossaryEvents();
            });
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.glossary-popup') && !e.target.closest('.tech') && !e.target.closest('.arch-node') && !e.target.closest('.seq-tag')) {
                document.querySelectorAll('.glossary-popup').forEach(p => p.remove());
            }
        });

        $$('.modal .close').forEach(btn => {
            btn.addEventListener('click', () => {
                btn.closest('.modal').classList.remove('show');
            });
        });

        $('clear-exp')?.addEventListener('click', () => { $('exp-log').innerHTML = ''; });
        $('clear-term')?.addEventListener('click', () => { $('term-body').innerHTML = ''; });

        document.addEventListener('input', (e) => {
            if (e.target && e.target.id === 'anim-speed') {
                $('anim-speed-val').textContent = e.target.value + 'x';
                window.__animSpeed = parseInt(e.target.value);
            }
        });
    }

    function bindTopicEvents() {
        $$('.topic-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                $$('.topic-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentTopic = btn.dataset.topic;

                State.setRunning(currentMod, false);
                State.clearAll();
                if ($('dynamic-visual')) {
                    $('dynamic-visual').innerHTML = '选择知识点并点击「启动模拟」';
                }

                const cards = renderKnowledgeCards(currentMod, currentTopic);
                $$('.knowledge-cards')[0].innerHTML = cards;

                if ($('code-panel')) {
                    $('code-panel').innerHTML = renderCodePanel(currentMod, currentTopic);
                    bindCopyCode();
                }

                log(`选择知识点: ${KNOWLEDGE_DATA[currentMod]?.topics[currentTopic]?.name || currentTopic}`, 'sys');
            });
        });
    }

    function bindTopicsModalEvents() {
        $$('.topic-item').forEach(item => {
            item.addEventListener('click', () => {
                const mod = item.dataset.mod;
                const topic = item.dataset.topic;
                $('topics-modal').classList.remove('show');

                $$('.tab').forEach(t => t.classList.remove('active'));
                $$(`.tab[data-mod="${mod}"]`)[0]?.classList.add('active');
                currentMod = mod;
                renderModule(mod);

                setTimeout(() => {
                    $$(`.topic-btn[data-topic="${topic}"]`)[0]?.click();
                }, 100);
            });
        });
    }

    function bindMiniSimEvents() {
        $$('.prereq-item button[data-sim]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const simKey = btn.dataset.sim;
                const item = btn.closest('.prereq-item');
                const name = item.querySelector('.kw-name')?.textContent || '小模拟器';

                const fn = window.MiniSimulators?.[simKey];
                if (!fn) {
                    log(`小模拟函数缺失: ${simKey}`, 'err');
                    return;
                }

                $('mini-sim-title').textContent = `🔬 ${name} - 小模拟器`;
                fn($('mini-sim-content'));

                const head = $('mini-sim-modal').querySelector('.modal-head');
                if (head && !head.querySelector('.btn-back')) {
                    const backBtn = document.createElement('button');
                    backBtn.className = 'btn btn-back';
                    backBtn.style.cssText = 'margin-right:8px;font-size:12px;padding:4px 10px';
                    backBtn.textContent = '← 返回前置知识';
                    backBtn.onclick = () => {
                        $('mini-sim-modal').classList.remove('show');
                        $('prereq-content').innerHTML = renderPrereqContent();
                        $('prereq-modal').classList.add('show');
                        bindMiniSimEvents();
                    };
                    head.insertBefore(backBtn, head.querySelector('.close'));
                }

                $('mini-sim-modal').classList.add('show');
                $('prereq-modal').classList.remove('show');
            });
        });
    }

    function bindSimulatorEvents(mod) {
        const btnStart = $('btn-start');
        const btnReset = $('btn-reset');

        btnStart?.addEventListener('click', () => {
            if (State.isRunning(mod)) return;
            State.setRunning(mod, true);
            State.clearAll();
            if (window.codeHLClear) window.codeHLClear();

            const topicData = KNOWLEDGE_DATA[mod]?.topics[currentTopic];
            if (!topicData) { State.setRunning(mod, false); return; }

            log(`启动模拟: ${topicData.name}`, 'sys');
            explain(`===== 开始模拟: ${topicData.name} =====`, 'info');

            const simFn = Simulators[topicData.simulate];
            if (simFn) {
                try {
                    simFn(mod);
                } catch (err) {
                    explain(`⚠️ 模拟运行出错: ${err.message}`, 'error');
                    log(`模拟异常: ${err.message}`, 'err');
                    State.setRunning(mod, false);
                }
            } else {
                explain(`⚠️ 此知识点的模拟器尚未实现：${topicData.simulate}`, 'warn');
                log(`模拟函数缺失: ${topicData.simulate}`, 'err');
                State.setRunning(mod, false);
            }
        });

        btnReset?.addEventListener('click', () => {
            State.setRunning(mod, false);
            State.clearAll();
            renderModule(mod);
            log('重置模拟器', 'sys');
        });
    }

    document.addEventListener('DOMContentLoaded', init);

    // ==================== 知识图谱 / 关键词气泡 ====================
    window.openKnowledgeMap = function(tab) {
        $('map-content').innerHTML = window.KnowledgeMap?.render(tab) || '';
        $$('.map-tab').forEach(x => x.classList.toggle('active', x.dataset.tab === tab));
        $('map-modal').classList.add('show');
        bindGlossaryEvents();
    };

    function bindGlossaryEvents() {
        const glossary = window.KnowledgeMap?.glossary || {};
        $$('.tech, .arch-node, .seq-tag').forEach(el => {
            const text = el.textContent.trim();
            const entry = glossary[text];
            if (entry) {
                el.classList.add('has-info');
                el.title = `点击查看：${entry.name}`;
            }
            el.onclick = (e) => {
                e.stopPropagation();
                showGlossaryPopup(e.currentTarget, text);
            };
        });
    }

    function showGlossaryPopup(target, term) {
        document.querySelectorAll('.glossary-popup').forEach(p => p.remove());

        const entry = window.KnowledgeMap?.glossary?.[term];
        const popup = document.createElement('div');
        popup.className = 'glossary-popup';
        if (!entry) {
            popup.innerHTML = `
                <div class="pop-head">
                    <span class="pop-name">${term}</span>
                    <button class="pop-close">×</button>
                </div>
                <div class="pop-desc" style="color:var(--text-dim);font-style:italic">
                    暂无详细说明，可在「前置知识」或「知识总览」中查找相关条目。
                </div>`;
        } else {
            popup.innerHTML = `
                <div class="pop-head">
                    <span class="pop-name">${entry.name}</span>
                    <button class="pop-close">×</button>
                </div>
                <div class="pop-desc">${entry.desc}</div>
                ${entry.detail ? `<div class="pop-detail">${entry.detail}</div>` : ''}
                ${entry.usage ? `<div class="pop-usage">${entry.usage}</div>` : ''}`;
        }
        positionPopup(popup, target);
    }

    function positionPopup(popup, target) {
        document.body.appendChild(popup);
        const rect = target.getBoundingClientRect();
        const popRect = popup.getBoundingClientRect();
        const margin = 8;

        let top = rect.bottom + margin;
        let left = rect.left;

        if (left + popRect.width > window.innerWidth - margin) {
            left = window.innerWidth - popRect.width - margin;
        }
        if (left < margin) left = margin;

        if (top + popRect.height > window.innerHeight - margin) {
            top = rect.top - popRect.height - margin;
        }
        if (top < margin) top = margin;

        popup.style.top = top + 'px';
        popup.style.left = left + 'px';

        popup.querySelector('.pop-close').onclick = () => popup.remove();
    }
})();
