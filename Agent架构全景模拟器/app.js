/**
 * 主应用模块 - 数据驱动，通用渲染
 */

(function() {
    const { $, $$, log, explain, State, renderPrereqContent, renderTopicsContent, tplControlPanel } = Utils;

    let currentMod = null;
    let currentTopic = null;

    function init() {
        const firstMod = Object.keys(KNOWLEDGE_DATA)[0];
        currentMod = firstMod;
        renderModule(firstMod);
        bindEvents();
        log('模拟器初始化完成', 'ok');
    }

    function renderModule(mod) {
        const main = $('main-content');
        const modData = KNOWLEDGE_DATA[mod];
        if (!modData) return;

        const firstTopic = Object.keys(modData.topics)[0];
        currentTopic = firstTopic;

        let html = `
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
                        <div id="dynamic-visual" style="min-height:280px;display:flex;align-items:center;justify-content:center;color:var(--text-muted)">
                            选择知识点并点击"启动模拟"
                        </div>
                    </div>
                    ${tplControlPanel(`
                        <div class="ctrl-row">
                            <label>动画速度</label>
                            <input type="range" id="anim-speed" min="1" max="5" value="3">
                            <span id="anim-speed-val">3x</span>
                        </div>
                    `)}
                </div>
            </div>
            <div class="code-panel" id="code-panel">
                ${renderCodePanel(mod, firstTopic)}
            </div>
            <div class="source-panel" id="source-panel">
                ${renderSourcePanel(mod, firstTopic)}
            </div>
            <div class="knowledge-cards">
                ${renderKnowledgeCards(mod, firstTopic)}
            </div>`;

        main.innerHTML = html;
        bindTopicEvents();
        bindSimulatorEvents(mod);
        bindCopyCode();
        bindSourcePanel();
        bindPrereqSimEvents();
        $('anim-speed')?.addEventListener('input', e => {
            if ($('anim-speed-val')) $('anim-speed-val').textContent = e.target.value + 'x';
            window.__animSpeed = parseInt(e.target.value);
        });
    }

    function renderKnowledgeCards(mod, topic) {
        const topicData = KNOWLEDGE_DATA[mod]?.topics[topic];
        if (!topicData) return '';

        // 前置小模拟按钮：引用 minisim.js 中的概念小模拟，点击在弹窗里播放
        let prereqSimsHtml = '';
        const sims = topicData.prereqSims;
        if (Array.isArray(sims) && sims.length) {
            const labels = window.PREREQ_SIM_LABELS || {};
            const btns = sims.map(s => {
                const label = labels[s] || s;
                return `<button class="prereq-sim-btn" data-sim="${s}" data-label="${label}">🔬 ${label}</button>`;
            }).join('');
            prereqSimsHtml = `<div class="prereq-sim-row">${btns}</div>`;
        }

        return `
            <div class="card card-prereq">
                <h4>📚 前置知识</h4>
                <p>${topicData.prereq || '无特殊前置，可直接学习本知识点。'}</p>
                ${prereqSimsHtml}
            </div>
            <div class="card">
                <h4>💡 核心概念</h4>
                <p>${topicData.concept}</p>
            </div>
            <div class="card">
                <h4>📊 运行指标</h4>
                <div class="metrics-row">
                    <div class="metric"><span class="m-label">延迟</span><span class="m-val" id="m-latency">--</span></div>
                    <div class="metric"><span class="m-label">请求次数</span><span class="m-val" id="m-requests">--</span></div>
                    <div class="metric"><span class="m-label">资源消耗</span><span class="m-val" id="m-resource">--</span></div>
                </div>
            </div>
            <div class="card">
                <h4>🎯 适用场景</h4>
                <p>${topicData.scenario}</p>
            </div>`;
    }

    // ==================== 参考面板（配置/伪代码/决策清单 + 联动高亮） ====================

    // HTML 转义（防止内容里的尖括号被当成标签）
    function escapeHtml(s) {
        return String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    // 通用高亮：适配配置片段 / 伪代码 / 架构决策清单（在已转义文本上逐行包 span）
    function highlightGeneric(escaped) {
        const stash = [];
        const stick = (html) => { stash.push(html); return `\u0000${stash.length - 1}\u0000`; };

        let s = escaped;
        // 行注释：# 或 // 到行尾（配置文件与伪代码通用）
        s = s.replace(/(#|\/\/)[^\n]*/g, m => stick(`<span class="c-cmt">${m}</span>`));
        // 字符串字面量（含被转义的引号）
        s = s.replace(/&quot;[^&\n]*?&quot;|&#39;[^&\n]*?&#39;|"[^"\n]*"|'[^'\n]*'/g, m => stick(`<span class="c-str">${m}</span>`));

        // 通用配置/伪代码/架构关键字 + TypeScript/Agent 专属关键字
        const kw = [
            // TypeScript / JS 关键字
            'if','else','for','while','do','return','function','class','interface','type',
            'const','let','var','async','await','yield','new','extends','implements','import',
            'export','from','default','public','private','protected','readonly','static',
            'enum','namespace','abstract','try','catch','finally','throw','switch','case',
            'break','continue','typeof','instanceof','in','of','as','void','never','unknown',
            'true','false','null','undefined','this','super','get','set',
            // Agent Harness 核心概念
            'Tool','Hook','MCP','Fork','Coordinator','Worker','Agent','Harness','Skill','Plugin',
            'buildTool','AsyncGenerator','QueryEngine','QueryDeps','State','Continue','Terminal',
            'Zod','Bun','Ink','React','Commander','Schema','validateInput','checkPermissions',
            'canUseTool','isReadOnly','isConcurrencySafe','isDestructive','isEnabled','execute',
            'call','description','inputSchema','name','PreToolUse','PostToolUse','SessionStart',
            'AutoCompact','MicroCompact','Snip','Collapse','token','context','compaction',
            // HTTP / REST 动词
            'GET','POST','PUT','DELETE','PATCH','HEAD','OPTIONS',
            // 配置 / 数据流概念
            'service','event','topic','queue','producer','consumer','cache','TTL','stdin','stdout',
            'allow','deny','ask','bypass','plan','permission','matcher','timeout','spawn','signal'
        ];
        s = s.replace(/\b([A-Za-z_]\w*)\b/g, (m) => kw.indexOf(m) >= 0 ? `<span class="c-kw">${m}</span>` : m);
        // 数字（含百分比/小数）
        s = s.replace(/\b(\d+\.?\d*)\b/g, '<span class="c-num">$1</span>');

        s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => stash[Number(i)]);
        return s;
    }

    // 当前参考内容原文（供复制，避免复制到行号/高亮标签）
    let currentRawCode = '';

    // 渲染参考面板（从 window.CODE_DATA 取该知识点内容，逐行渲染以支持联动高亮）
    function renderCodePanel(mod, topic) {
        const topicData = KNOWLEDGE_DATA[mod]?.topics[topic];
        const name = topicData ? topicData.name : '';
        const entry = (window.CODE_DATA && window.CODE_DATA[mod] && window.CODE_DATA[mod][topic]) || '';
        // 兼容两种格式：纯字符串，或 { lang, code }
        let raw = '', lang = '配置/伪代码';
        if (entry && typeof entry === 'object') {
            raw = entry.code || '';
            lang = entry.lang || lang;
        } else {
            raw = entry || '';
        }
        currentRawCode = raw;
        if (!raw) {
            return `
                <div class="code-head">
                    <span class="code-title">📄 参考面板 · ${name}</span>
                </div>
                <div class="code-empty">该知识点的配置/伪代码/决策清单待补充。</div>`;
        }
        // 逐行渲染：每行一个 div，行号从 1 开始；动画用 codeHL([行号]) 点亮对应行
        const lines = raw.replace(/\r\n/g, '\n').split('\n');
        const body = lines.map((line, i) => {
            const n = i + 1;
            const html = highlightGeneric(escapeHtml(line)) || '&nbsp;';
            return `<div class="code-line" id="cl-${n}"><span class="ln">${n}</span><span class="lc">${html}</span></div>`;
        }).join('');
        return `
            <div class="code-head">
                <span class="code-title">📄 参考面板 · ${name} <small>${lang}</small></span>
                <button class="btn-sm code-copy" id="code-copy-btn">📋 复制</button>
            </div>
            <div class="code-body" id="code-content">${body}</div>`;
    }

    // 绑定复制按钮（复制原始内容，不含行号/高亮标签）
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

    // ==================== 源码透视面板（知识点 ↔ 真实源码文件/符号/段落） ====================

    // 当前展开的源码片段缓存（供复制）
    let currentSourceSnippets = {};

    // HTML 转义（源码段落用）
    function escSrc(s) {
        return String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    // 渲染源码透视面板：列出本知识点对应的真实源码文件、关键符号、职责，可展开看真实源码段落
    function renderSourcePanel(mod, topic) {
        const topicData = KNOWLEDGE_DATA[mod]?.topics[topic];
        const name = topicData ? topicData.name : '';
        const entry = (window.SOURCE_MAP && window.SOURCE_MAP[mod] && window.SOURCE_MAP[mod][topic]) || null;
        currentSourceSnippets = {};

        if (!entry || !Array.isArray(entry.files) || entry.files.length === 0) {
            return `
                <div class="src-head">
                    <span class="src-title">🔬 源码透视 · ${name}</span>
                </div>
                <div class="src-empty">该知识点的源码映射待补充。</div>`;
        }

        const repo = (window.SOURCE_MAP && window.SOURCE_MAP.__repo) || 'claude-code-analysis-main/src';
        const filesHtml = entry.files.map((f, i) => {
            const symbols = Array.isArray(f.symbols) ? f.symbols : [];
            const symHtml = symbols.length
                ? `<div class="src-symbols">${symbols.map(s => `<span class="src-sym">${escSrc(s)}</span>`).join('')}</div>`
                : '';
            // 真实源码段落（可选）：有则提供「展开/折叠」+复制
            let snippetHtml = '';
            if (f.snippet && f.snippet.trim()) {
                currentSourceSnippets[i] = f.snippet;
                const lines = f.snippet.replace(/\r\n/g, '\n').split('\n');
                const body = lines.map((line) => `<div class="src-code-line">${highlightGeneric(escapeHtml(line)) || '&nbsp;'}</div>`).join('');
                snippetHtml = `
                    <div class="src-snippet" id="src-snippet-${i}" style="display:none">
                        <div class="src-snippet-head">
                            <span>${escSrc(f.loc || '真实源码段落')}</span>
                            <button class="btn-sm src-copy" data-idx="${i}">📋 复制</button>
                        </div>
                        <div class="src-snippet-body">${body}</div>
                    </div>`;
            }
            const toggle = snippetHtml
                ? `<button class="src-toggle" data-idx="${i}">▸ 查看源码段落</button>`
                : '';
            return `
                <div class="src-file">
                    <div class="src-file-head">
                        <span class="src-path">📄 ${escSrc(f.path)}</span>
                        ${f.line ? `<span class="src-lineno">${escSrc(f.line)}</span>` : ''}
                    </div>
                    ${f.role ? `<div class="src-role">${escSrc(f.role)}</div>` : ''}
                    ${symHtml}
                    ${toggle}
                    ${snippetHtml}
                </div>`;
        }).join('');

        const note = entry.note ? `<div class="src-note">💡 ${escSrc(entry.note)}</div>` : '';

        return `
            <div class="src-head">
                <span class="src-title">🔬 源码透视 · ${name} <small>对应 ${entry.files.length} 个真实源码文件</small></span>
                <span class="src-repo">${escSrc(repo)}</span>
            </div>
            <div class="src-body">
                ${note}
                ${filesHtml}
            </div>`;
    }

    // 绑定源码透视面板的展开/折叠与复制
    function bindSourcePanel() {
        $$('.src-toggle').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = btn.dataset.idx;
                const panel = $('src-snippet-' + idx);
                if (!panel) return;
                const open = panel.style.display !== 'none';
                panel.style.display = open ? 'none' : 'block';
                btn.textContent = open ? '▸ 查看源码段落' : '▾ 收起源码段落';
                btn.classList.toggle('open', !open);
            });
        });
        $$('.src-copy').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = btn.dataset.idx;
                const text = currentSourceSnippets[idx];
                if (!text) return;
                const done = () => { btn.textContent = '✓ 已复制'; setTimeout(() => { btn.textContent = '📋 复制'; }, 1500); };
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
                } else {
                    fallbackCopy(text, done);
                }
            });
        });
    }

    // 绑定详情区「前置知识」卡片中的概念小模拟按钮（复用 mini-sim 弹窗）
    function bindPrereqSimEvents() {
        $$('.prereq-sim-btn[data-sim]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const simKey = btn.dataset.sim;
                const name = btn.dataset.label || simKey;
                const fn = window.MiniSimulators?.[simKey];
                if (!fn) {
                    log(`小模拟函数缺失: ${simKey}`, 'err');
                    return;
                }
                $('mini-sim-title').textContent = `🔬 ${name} - 小模拟器`;
                fn($('mini-sim-content'));
                // 详情区进来的小模拟，关闭即可，无需「返回前置知识」按钮
                const head = $('mini-sim-modal').querySelector('.modal-head');
                const back = head && head.querySelector('.btn-back');
                if (back) back.remove();
                $('mini-sim-modal').classList.add('show');
            });
        });
    }

    function bindEvents() {
        $$('.tab').forEach(tab => {
            tab.addEventListener('click', () => {
                $$('.tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                currentMod = tab.dataset.mod;
                State.setRunning(currentMod, false);
                State.clearAll();
                if (window.codeHLClear) window.codeHLClear();
                renderModule(currentMod);
                log(`切换模块: ${currentMod}`, 'sys');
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

        $('btn-buildlab')?.addEventListener('click', () => {
            const content = $('buildlab-content');
            if (content && window.BuildLab?.renderShell) {
                content.innerHTML = window.BuildLab.renderShell();
            }
            // 绑定建造工坊控制按钮（上一步/下一步/连播/重置/时间轴节点）事件
            if (window.BuildLab?.bindControls) {
                window.BuildLab.bindControls();
            }
            const stages = window.BuildLab?.stages;
            if (window.BuildLab?.goToStage && Array.isArray(stages) && stages.length) {
                window.BuildLab.goToStage(stages[0].key);
            }
            $('buildlab-modal')?.classList.add('show');
            log('打开建造工坊', 'sys');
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
            if (!e.target.closest('.glossary-popup') && !e.target.closest('.tech') && !e.target.closest('.arch-node')) {
                document.querySelectorAll('.glossary-popup').forEach(p => p.remove());
            }
        });

        $$('.modal .close').forEach(btn => {
            btn.addEventListener('click', () => {
                const modal = btn.closest('.modal');
                // 关闭建造工坊时同时停掉自动连播，避免后台计时器继续运行
                if (modal && modal.id === 'buildlab-modal' && window.BuildLab?.pause) {
                    window.BuildLab.pause();
                }
                modal.classList.remove('show');
            });
        });

        $('clear-exp')?.addEventListener('click', () => { $('exp-log').innerHTML = ''; });
        $('clear-term')?.addEventListener('click', () => { $('term-body').innerHTML = ''; });
    }

    function bindTopicEvents() {
        $$('.topic-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                $$('.topic-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentTopic = btn.dataset.topic;

                // 重置可视化区域与运行状态、清除代码高亮
                State.setRunning(currentMod, false);
                State.clearAll();
                if (window.codeHLClear) window.codeHLClear();
                if ($('dynamic-visual')) {
                    $('dynamic-visual').innerHTML = '选择知识点并点击"启动模拟"';
                }

                // 更新知识卡片
                const cards = renderKnowledgeCards(currentMod, currentTopic);
                const cardsContainer = document.querySelector('.knowledge-cards');
                if (cardsContainer) cardsContainer.innerHTML = cards;
                bindPrereqSimEvents();

                // 更新参考面板
                if ($('code-panel')) {
                    $('code-panel').innerHTML = renderCodePanel(currentMod, currentTopic);
                    bindCopyCode();
                }

                // 更新源码透视面板
                if ($('source-panel')) {
                    $('source-panel').innerHTML = renderSourcePanel(currentMod, currentTopic);
                    bindSourcePanel();
                }

                log(`选择知识点: ${currentTopic}`, 'sys');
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
                document.querySelector(`.tab[data-mod="${mod}"]`)?.classList.add('active');
                currentMod = mod;
                renderModule(mod);
                setTimeout(() => {
                    document.querySelector(`.topic-btn[data-topic="${topic}"]`)?.click();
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
            if (window.codeHLClear) window.codeHLClear();
            renderModule(mod);
            log('重置模拟器', 'sys');
        });
    }

    document.addEventListener('DOMContentLoaded', init);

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
        if (!entry) {
            const popup = document.createElement('div');
            popup.className = 'glossary-popup';
            popup.innerHTML = `
                <div class="pop-head">
                    <span class="pop-name">${term}</span>
                    <button class="pop-close">×</button>
                </div>
                <div class="pop-desc" style="color:var(--text-dim);font-style:italic">
                    暂无详细说明，可在「前置知识」或「知识总览」中查找相关条目。
                </div>
            `;
            positionPopup(popup, target);
            return;
        }

        const popup = document.createElement('div');
        popup.className = 'glossary-popup';
        popup.innerHTML = `
            <div class="pop-head">
                <span class="pop-name">${entry.name}</span>
                <button class="pop-close">×</button>
            </div>
            <div class="pop-desc">${entry.desc}</div>
            ${entry.detail ? `<div class="pop-detail">${entry.detail}</div>` : ''}
            ${entry.usage ? `<div class="pop-usage">${entry.usage}</div>` : ''}
        `;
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
