/**
 * 主应用模块 - 页面渲染和事件绑定（数据驱动版）
 *
 * 与模板原版的区别：
 *   不再为每个模块硬编码可视化区域，而是统一使用 #dynamic-visual 容器，
 *   由各模块的 Simulators 函数自行渲染内容。新增模块时只需改 data.js 与
 *   对应的 simulators-N.js，无需改动本文件——这是为了后期维护友好。
 */

(function() {
    const { $, $$, log, explain, State, renderPrereqContent, renderTopicsContent, tplControlPanel } = Utils;

    // 当前状态：默认取 data.js 中第一个模块、第一个知识点
    let currentMod = Object.keys(KNOWLEDGE_DATA)[0];
    let currentTopic = null;

    // 初始化
    function init() {
        renderModule(currentMod);
        bindEvents();
        log('模拟器初始化完成', 'ok');
    }

    // 渲染模块内容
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

    // 渲染控制面板（所有模块统一：动画速度 + 启停）
    function renderControlPanel() {
        return tplControlPanel(`
            <div class="ctrl-row">
                <label>动画速度</label>
                <input type="range" id="anim-speed" min="1" max="5" value="3">
                <span id="anim-speed-val">3x</span>
            </div>
        `);
    }

    // 渲染知识卡片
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
                    <div class="metric"><span class="m-label">比较/操作</span><span class="m-val" id="m-ops">--</span></div>
                    <div class="metric"><span class="m-label">复杂度</span><span class="m-val" id="m-complexity">--</span></div>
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

    // 各语言关键字表（Go 为主，前端代码用 JS，数据库用 SQL）
    const KW_TABLE = {
        go: ['func','var','const','type','struct','interface','map','chan','go','defer','return',
            'if','else','for','range','switch','case','break','continue','default','select','fallthrough',
            'package','import','nil','true','false','make','new','append','len','cap','copy','delete',
            'error','string','int','int64','int32','float64','float32','bool','byte','rune','uint','uint64',
            'context','range','panic','recover','goto'],
        js: ['var','let','const','function','return','if','else','for','while','do','switch','case',
            'break','continue','default','new','delete','typeof','instanceof','this','class','extends',
            'super','import','export','from','async','await','try','catch','finally','throw','yield',
            'null','undefined','true','false','void','in','of'],
        sql: ['SELECT','FROM','WHERE','INSERT','INTO','VALUES','UPDATE','SET','DELETE','CREATE','TABLE',
            'ALTER','DROP','PRIMARY','KEY','FOREIGN','REFERENCES','NOT','NULL','DEFAULT','AUTO_INCREMENT',
            'INT','VARCHAR','TEXT','DATETIME','TIMESTAMP','DECIMAL','JOIN','LEFT','RIGHT','INNER','ON',
            'AND','OR','ORDER','BY','GROUP','LIMIT','OFFSET','AS','COUNT','INDEX','UNIQUE','DATABASE','USE']
    };

    // 轻量多语言语法高亮：在已转义文本上包裹 span（按单行处理，便于逐行高亮）
    function highlightCode(escaped, lang) {
        const stash = [];
        const stick = (html) => { stash.push(html); return `\u0000${stash.length - 1}\u0000`; };
        const L = (lang || 'go').toLowerCase();

        let s = escaped;
        // 注释：Go/JS 用 //，SQL 用 --
        if (L === 'sql') {
            s = s.replace(/--[^\n]*/g, m => stick(`<span class="c-cmt">${m}</span>`));
        } else {
            s = s.replace(/\/\/[^\n]*/g, m => stick(`<span class="c-cmt">${m}</span>`));
        }
        // 字符串与字符字面量（含转义后的引号、反引号原生字符串）
        s = s.replace(/&quot;[^&]*?&quot;|&#39;.*?&#39;|`[^`]*`|"[^"]*"|'[^']*'/g, m => stick(`<span class="c-str">${m}</span>`));

        // 关键字（SQL 不分大小写，其余区分）
        const kw = KW_TABLE[L] || KW_TABLE.go;
        if (L === 'sql') {
            const kwUpper = kw.map(k => k.toUpperCase());
            s = s.replace(/\b([A-Za-z_]\w*)\b/g, (m) => kwUpper.indexOf(m.toUpperCase()) >= 0 ? `<span class="c-kw">${m}</span>` : m);
        } else {
            s = s.replace(/\b([A-Za-z_]\w*)\b/g, (m) => kw.indexOf(m) >= 0 ? `<span class="c-kw">${m}</span>` : m);
        }
        // 数字
        s = s.replace(/\b(\d+\.?\d*)\b/g, '<span class="c-num">$1</span>');

        s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => stash[Number(i)]);
        return s;
    }

    // 当前代码原文（供复制，避免复制到行号/高亮标签）
    let currentRawCode = '';

    // 渲染代码面板（从 window.CODE_DATA 取该知识点代码，逐行渲染以支持联动高亮）
    // CODE_DATA 值可为字符串（默认 Go），或 { lang, code } 对象（lang: go|js|sql|html）
    function renderCodePanel(mod, topic) {
        const topicData = KNOWLEDGE_DATA[mod]?.topics[topic];
        const name = topicData ? topicData.name : '';
        let entry = (window.CODE_DATA && window.CODE_DATA[mod] && window.CODE_DATA[mod][topic]) || '';
        let lang = 'go', raw = '';
        if (entry && typeof entry === 'object') {
            lang = (entry.lang || 'go').toLowerCase();
            raw = entry.code || '';
        } else {
            raw = entry || '';
        }
        currentRawCode = raw;
        const langLabel = { go: 'Go', js: 'JavaScript', sql: 'SQL', html: 'HTML' }[lang] || 'Go';
        if (!raw) {
            return `
                <div class="code-head">
                    <span class="code-title">📄 参考代码 · ${name}</span>
                </div>
                <div class="code-empty">该知识点的参考代码待补充。</div>`;
        }
        // 逐行渲染：每行一个 div，行号从 1 开始；动画用 codeHL([行号]) 点亮对应行
        const lines = raw.replace(/\r\n/g, '\n').split('\n');
        const body = lines.map((line, i) => {
            const n = i + 1;
            const html = highlightCode(escapeHtml(line), lang) || '&nbsp;';
            return `<div class="code-line" id="cl-${n}"><span class="ln">${n}</span><span class="lc">${html}</span></div>`;
        }).join('');
        return `
            <div class="code-head">
                <span class="code-title">📄 参考代码 · ${name} <small>${langLabel}</small></span>
                <button class="btn-sm code-copy" id="code-copy-btn">📋 复制</button>
            </div>
            <div class="code-body" id="code-content">${body}</div>`;
    }

    // 绑定复制按钮（复制存好的原始代码，不含行号/高亮标签）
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

    // 剪贴板降级方案（file:// 下 clipboard API 可能不可用）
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

    // 绑定全局事件
    function bindEvents() {
        // 模块标签切换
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

        // 弹窗按钮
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

        // 知识图谱
        $('btn-map')?.addEventListener('click', () => {
            openKnowledgeMap('story');
        });

        // 知识图谱 tab 切换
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

        // 全局点击关闭气泡
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.glossary-popup') && !e.target.closest('.tech') && !e.target.closest('.arch-node') && !e.target.closest('.seq-tag')) {
                document.querySelectorAll('.glossary-popup').forEach(p => p.remove());
            }
        });

        // 关闭弹窗
        $$('.modal .close').forEach(btn => {
            btn.addEventListener('click', () => {
                btn.closest('.modal').classList.remove('show');
            });
        });

        // 清空按钮
        $('clear-exp')?.addEventListener('click', () => { $('exp-log').innerHTML = ''; });
        $('clear-term')?.addEventListener('click', () => { $('term-body').innerHTML = ''; });

        // 动画速度滑块
        document.addEventListener('input', (e) => {
            if (e.target && e.target.id === 'anim-speed') {
                $('anim-speed-val').textContent = e.target.value + 'x';
                window.__animSpeed = parseInt(e.target.value);
            }
        });
    }

    // 绑定知识点选择事件
    function bindTopicEvents() {
        $$('.topic-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                $$('.topic-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentTopic = btn.dataset.topic;

                // 重置可视化区域与运行状态
                State.setRunning(currentMod, false);
                State.clearAll();
                if ($('dynamic-visual')) {
                    $('dynamic-visual').innerHTML = '选择知识点并点击「启动模拟」';
                }

                // 更新知识卡片
                const cards = renderKnowledgeCards(currentMod, currentTopic);
                $$('.knowledge-cards')[0].innerHTML = cards;

                // 更新代码面板
                if ($('code-panel')) {
                    $('code-panel').innerHTML = renderCodePanel(currentMod, currentTopic);
                    bindCopyCode();
                }

                log(`选择知识点: ${KNOWLEDGE_DATA[currentMod]?.topics[currentTopic]?.name || currentTopic}`, 'sys');
            });
        });
    }

    // 绑定知识总览弹窗中的点击事件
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

    // 绑定前置知识小模拟器按钮事件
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

    // 绑定模拟器启动/重置事件
    function bindSimulatorEvents(mod) {
        const btnStart = $('btn-start');
        const btnReset = $('btn-reset');

        btnStart?.addEventListener('click', () => {
            if (State.isRunning(mod)) return;
            State.setRunning(mod, true);
            State.clearAll();
            if (window.codeHLClear) window.codeHLClear();   // 清除上一次的代码高亮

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

    // 启动
    document.addEventListener('DOMContentLoaded', init);

    // ==================== 知识图谱 / 关键词气泡（与模板一致） ====================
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
