/**
 * 主应用模块 - 页面渲染和事件绑定
 */

(function() {
    const { $, $$, log, explain, State, renderPrereqContent, renderTopicsContent, tplNetworkCanvas, tplControlPanel } = Utils;
    
    // 当前状态
    let currentMod = 'comm';
    let currentTopic = 'request-response';

    // ==================== 参考代码面板 ====================

    // HTML 转义（防止代码里的尖括号被当成标签）
    function escapeHtml(s) {
        return String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    // 轻量多语言语法高亮：后端面板内容混合 C / JS / nginx / 配置 / 伪代码，
    // 故关键字表取各语言通用集；在已转义文本上逐行包裹 span，便于逐行联动高亮。
    function highlightCode(escaped) {
        const stash = [];
        const stick = (html) => { stash.push(html); return `\u0000${stash.length - 1}\u0000`; };

        let s = escaped;
        // 行注释：// 与 #（nginx/shell/伪代码常用）
        s = s.replace(/\/\/[^\n]*/g, m => stick(`<span class="c-cmt">${m}</span>`));
        s = s.replace(/#[^\n]*/g, m => stick(`<span class="c-cmt">${m}</span>`));
        // 字符串与字符字面量（含被转义的引号）
        s = s.replace(/&quot;[^&]*?&quot;|&#39;.*?&#39;|"[^"]*"|'[^']*'|`[^`]*`/g, m => stick(`<span class="c-str">${m}</span>`));

        // 多语言通用关键字（C / JS / 配置 / 伪代码）
        const kw = [
            // C / 系统调用 / 类型
            'int','char','float','double','void','bool','long','short','unsigned','signed',
            'struct','union','enum','typedef','const','static','sizeof','NULL','nullptr',
            'socket','bind','listen','accept','send','recv','read','write','epoll','select','poll',
            // 控制流（C/JS 通用）
            'return','if','else','for','while','do','switch','case','break','continue','default','goto',
            // JS / 通用
            'function','var','let','class','new','delete','this','async','await','yield',
            'true','false','null','undefined','typeof','instanceof','try','catch','finally','throw',
            'import','export','from','require','module',
            // nginx / 配置 / 协议常用词
            'server','location','upstream','proxy_pass','worker_processes','events',
            'http','https','GET','POST','PUT','DELETE','HEAD','SYN','ACK','FIN','RST'
        ];
        s = s.replace(/\b([A-Za-z_]\w*)\b/g, (m) => kw.indexOf(m) >= 0 ? `<span class="c-kw">${m}</span>` : m);
        // 数字
        s = s.replace(/\b(\d+\.?\d*)\b/g, '<span class="c-num">$1</span>');

        s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => stash[Number(i)]);
        return s;
    }

    // 当前代码原文（供复制，避免复制到行号/高亮标签）
    let currentRawCode = '';

    // 渲染代码面板（从 window.CODE_DATA 取该知识点代码/配置，逐行渲染以支持联动高亮）
    function renderCodePanel(mod, topic) {
        const topicData = KNOWLEDGE_DATA[mod]?.topics[topic];
        const name = topicData ? topicData.name : '';
        const raw = (window.CODE_DATA && window.CODE_DATA[mod] && window.CODE_DATA[mod][topic]) || '';
        currentRawCode = raw;
        if (!raw) {
            return `
                <div class="code-head">
                    <span class="code-title">📄 参考代码 / 配置 · ${name}</span>
                </div>
                <div class="code-empty">该知识点的参考代码 / 配置待补充。</div>`;
        }
        // 逐行渲染：每行一个 div，行号从 1 开始；动画用 codeHL([行号]) 点亮对应行
        const lines = raw.replace(/\r\n/g, '\n').split('\n');
        const body = lines.map((line, i) => {
            const n = i + 1;
            const html = highlightCode(escapeHtml(line)) || '&nbsp;';
            return `<div class="code-line" id="cl-${n}"><span class="ln">${n}</span><span class="lc">${html}</span></div>`;
        }).join('');
        return `
            <div class="code-head">
                <span class="code-title">📄 参考代码 / 配置 · ${name}</span>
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

    // 初始化
    function init() {
        renderModule('comm');
        bindEvents();
        log('模拟器初始化完成', 'ok');
    }
    
    // 渲染模块内容
    function renderModule(mod) {
        const main = $('main-content');
        const modData = KNOWLEDGE_DATA[mod];
        if (!modData) return;
        
        // 获取第一个知识点作为默认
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
                    ${renderVisualArea(mod)}
                    ${renderControlPanel(mod)}
                </div>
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
    
    // 渲染可视化区域
    function renderVisualArea(mod) {
        if (mod === 'comm') {
            return `<div class="visual-box">${tplNetworkCanvas()}</div>`;
        }
        if (mod === 'proto') {
            return `<div class="visual-box">
                <div class="osi-stack" id="osi-stack">
                    <div class="osi-layer"><span>应用层</span><small>HTTP/WebSocket</small></div>
                    <div class="osi-layer"><span>表示层</span><small>SSL/TLS</small></div>
                    <div class="osi-layer"><span>会话层</span><small>会话管理</small></div>
                    <div class="osi-layer" style="border-left-color:var(--green)"><span>传输层</span><small>TCP/UDP</small></div>
                    <div class="osi-layer" style="border-left-color:var(--yellow)"><span>网络层</span><small>IP</small></div>
                    <div class="osi-layer"><span>数据链路层</span><small>Ethernet</small></div>
                    <div class="osi-layer"><span>物理层</span><small>物理介质</small></div>
                </div>
            </div>`;
        }
        if (mod === 'sec') {
            return `<div class="visual-box">
                <div id="dynamic-visual">
                    <div class="tls-flow">
                        <div class="tls-side">
                            <div style="font-size:32px">💻</div>
                            <div>客户端</div>
                            <div id="tls-client-state" style="color:var(--text-muted);font-size:12px">未连接</div>
                        </div>
                        <div class="tls-steps">
                            <div class="tls-step" data-step="1"><span class="arrow">→</span><span class="name">Client Hello</span></div>
                            <div class="tls-step" data-step="2"><span class="arrow">←</span><span class="name">Server Hello + Cert</span></div>
                            <div class="tls-step" data-step="3"><span class="arrow">→</span><span class="name">Key Exchange</span></div>
                            <div class="tls-step" data-step="4"><span class="arrow">↔</span><span class="name">Encrypted Data</span></div>
                        </div>
                        <div class="tls-side">
                            <div style="font-size:32px">🖥️</div>
                            <div>服务端</div>
                            <div id="tls-server-state" style="color:var(--text-muted);font-size:12px">未连接</div>
                        </div>
                    </div>
                    <div class="encryption-demo" style="margin-top:20px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px">
                        <div class="enc-title" style="color:var(--purple);font-size:13px;margin-bottom:8px">🔐 加密演示</div>
                        <div style="font-family:var(--mono);font-size:12px">
                            <div>明文: Hello World</div>
                            <div>密文: <span id="enc-cipher">------------</span></div>
                        </div>
                    </div>
                </div>
            </div>`;
        }
        if (mod === 'arch') {
            return `<div class="visual-box">
                <div class="arch-diagram" id="arch-visual" style="min-height:150px;display:flex;align-items:center;justify-content:center;color:var(--text-muted)">
                    选择架构模式查看可视化
                </div>
            </div>`;
        }
        if (mod === 'lb') {
            return `<div class="visual-box">
                <div class="lb-flow">
                    <div><div style="font-size:24px">👥</div><div style="font-size:11px;color:var(--text-dim)">客户端</div></div>
                    <div style="font-size:20px">→</div>
                    <div style="background:rgba(0,229,255,.1);border:1px solid var(--blue);border-radius:8px;padding:8px 16px;text-align:center">
                        <div style="font-size:20px">⚖️</div>
                        <div style="font-size:11px">负载均衡</div>
                        <div id="lb-algo-name" style="font-size:10px;color:var(--blue)">轮询</div>
                    </div>
                    <div style="font-size:20px">→</div>
                    <div class="lb-servers">
                        ${[1,2,3].map(i => `
                            <div class="lb-srv" id="lb-srv-${i}">
                                <div style="font-size:20px">🖥️</div>
                                <div style="font-size:11px">Server ${i}</div>
                                <div class="srv-bar"><div class="srv-fill"></div></div>
                                <div class="srv-load">0%</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>`;
        }
        // 通用动态可视化区域（HTTPS、执行模式、代理、案例、内核、全栈实战）
        if (['https', 'exec', 'proxy', 'cases', 'kernel', 'fullstack'].includes(mod)) {
            return `<div class="visual-box">
                <div id="dynamic-visual" style="min-height:280px;display:flex;align-items:center;justify-content:center;color:var(--text-muted)">
                    选择知识点并点击"启动模拟"
                </div>
            </div>`;
        }
        return '<div class="visual-box"></div>';
    }
    
    // 渲染控制面板
    function renderControlPanel(mod) {
        if (mod === 'comm') {
            return tplControlPanel(`
                <div class="ctrl-row">
                    <label>网络延迟</label>
                    <input type="range" id="latency-slider" min="20" max="500" value="100">
                    <span id="latency-val">100ms</span>
                </div>
                <div class="ctrl-row">
                    <label>消息频率</label>
                    <input type="range" id="freq-slider" min="1" max="10" value="2">
                    <span id="freq-val">2/秒</span>
                </div>
            `);
        }
        if (mod === 'proto') {
            return tplControlPanel(`
                <div class="ctrl-row">
                    <label>模拟场景</label>
                    <select id="proto-scene">
                        <option value="connection">连接建立</option>
                        <option value="transfer">数据传输</option>
                    </select>
                </div>
            `);
        }
        if (mod === 'sec') {
            return tplControlPanel(`
                <div class="ctrl-row">
                    <label>TLS版本</label>
                    <select id="tls-version">
                        <option value="tls13">TLS 1.3 (推荐)</option>
                        <option value="tls12">TLS 1.2</option>
                    </select>
                </div>
            `);
        }
        if (mod === 'arch') {
            return tplControlPanel(`
                <div class="ctrl-row">
                    <label>并发数</label>
                    <input type="range" id="concurrency-slider" min="5" max="100" value="20">
                    <span id="concurrency-val">20</span>
                </div>
            `);
        }
        if (mod === 'lb') {
            return tplControlPanel(`
                <div class="ctrl-row">
                    <label>请求速率</label>
                    <input type="range" id="lb-rate-slider" min="1" max="20" value="5">
                    <span id="lb-rate-val">5/秒</span>
                </div>
            `);
        }
        // 通用控制面板（HTTPS、执行模式、代理、案例、内核、全栈实战）
        if (['https', 'exec', 'proxy', 'cases', 'kernel', 'fullstack'].includes(mod)) {
            return tplControlPanel(`
                <div class="ctrl-row">
                    <label>动画速度</label>
                    <input type="range" id="anim-speed" min="1" max="5" value="3">
                    <span id="anim-speed-val">3x</span>
                </div>
            `);
        }
        return tplControlPanel();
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
                <h4>📊 性能指标</h4>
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
    
    // 绑定事件
    function bindEvents() {
        // 模块标签切换
        $$('.tab').forEach(tab => {
            tab.addEventListener('click', () => {
                $$('.tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                currentMod = tab.dataset.mod;
                renderModule(currentMod);
                log(`切换模块: ${currentMod}`, 'sys');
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
            if (!e.target.closest('.glossary-popup') && !e.target.closest('.tech') && !e.target.closest('.arch-node')) {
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
        
        // 滑块值更新
        $('latency-slider')?.addEventListener('input', e => $('latency-val').textContent = e.target.value + 'ms');
        $('freq-slider')?.addEventListener('input', e => $('freq-val').textContent = e.target.value + '/秒');
        $('concurrency-slider')?.addEventListener('input', e => $('concurrency-val').textContent = e.target.value);
        $('lb-rate-slider')?.addEventListener('input', e => $('lb-rate-val').textContent = e.target.value + '/秒');
        $('anim-speed')?.addEventListener('input', e => $('anim-speed-val').textContent = e.target.value + 'x');
    }
    
    // 绑定知识点选择事件
    function bindTopicEvents() {
        $$('.topic-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                $$('.topic-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentTopic = btn.dataset.topic;
                
                // 更新知识卡片
                const cards = renderKnowledgeCards(currentMod, currentTopic);
                $$('.knowledge-cards')[0].innerHTML = cards;
                
                // 更新代码面板 + 清除上一知识点的代码高亮
                if ($('code-panel')) {
                    $('code-panel').innerHTML = renderCodePanel(currentMod, currentTopic);
                    bindCopyCode();
                }
                if (window.codeHLClear) window.codeHLClear();
                
                log(`选择知识点: ${currentTopic}`, 'sys');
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
                
                // 切换到对应模块
                $$('.tab').forEach(t => t.classList.remove('active'));
                $$(`.tab[data-mod="${mod}"]`)[0]?.classList.add('active');
                currentMod = mod;
                renderModule(mod);
                
                // 选中新知识点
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
                
                // 找到对应的小模拟函数
                const fn = window.MiniSimulators?.[simKey];
                if (!fn) {
                    log(`小模拟函数缺失: ${simKey}`, 'err');
                    return;
                }
                
                // 打开小模拟弹窗
                $('mini-sim-title').textContent = `🔬 ${name} - 小模拟器`;
                fn($('mini-sim-content'));
                
                // 添加返回按钮（避免重复添加）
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
    
    // 绑定模拟器事件
    function bindSimulatorEvents(mod) {
        const btnStart = $('btn-start');
        const btnReset = $('btn-reset');
        
        btnStart?.addEventListener('click', () => {
            if (State.isRunning(mod)) return;
            State.setRunning(mod, true);
            State.clearAll();
            if (window.codeHLClear) window.codeHLClear();   // 清除上一次的代码高亮
            
            const topicData = KNOWLEDGE_DATA[mod]?.topics[currentTopic];
            if (!topicData) return;
            
            log(`启动模拟: ${topicData.name}`, 'sys');
            explain(`===== 开始模拟: ${topicData.name} =====`, 'info');
            
            // 获取参数
            const latency = parseInt($('latency-slider')?.value || 100);
            const freq = parseInt($('freq-slider')?.value || 2);
            const concurrency = parseInt($('concurrency-slider')?.value || 20);
            const lbRate = parseInt($('lb-rate-slider')?.value || 5);
            
            // 调用对应模拟器
            const simFn = Simulators[topicData.simulate];
            if (simFn) {
                if (mod === 'comm') simFn(latency, freq);
                else if (mod === 'arch') simFn(concurrency);
                else if (mod === 'lb') simFn(lbRate);
                else simFn();
            } else {
                explain(`⚠️ 此知识点的模拟器尚未实现：${topicData.simulate}`, 'warn');
                log(`模拟函数缺失: ${topicData.simulate}`, 'err');
                State.setRunning(mod, false);
            }
            
            // 更新算法名称显示
            if (mod === 'lb' && $('lb-algo-name')) {
                $('lb-algo-name').textContent = topicData.name;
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
    
    // 公开方法
    window.openKnowledgeMap = function(tab) {
        $('map-content').innerHTML = window.KnowledgeMap?.render(tab) || '';
        $$('.map-tab').forEach(x => x.classList.toggle('active', x.dataset.tab === tab));
        $('map-modal').classList.add('show');
        bindGlossaryEvents();
    };
    
    // 绑定关键词点击显示气泡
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
        // 先移除已有气泡
        document.querySelectorAll('.glossary-popup').forEach(p => p.remove());
        
        const entry = window.KnowledgeMap?.glossary?.[term];
        if (!entry) {
            // 没有词条时显示简单提示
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
        
        // 默认放在目标下方
        let top = rect.bottom + margin;
        let left = rect.left;
        
        // 如果右边超出视口，向左调整
        if (left + popRect.width > window.innerWidth - margin) {
            left = window.innerWidth - popRect.width - margin;
        }
        if (left < margin) left = margin;
        
        // 如果下方超出视口，放到上方
        if (top + popRect.height > window.innerHeight - margin) {
            top = rect.top - popRect.height - margin;
        }
        if (top < margin) top = margin;
        
        popup.style.top = top + 'px';
        popup.style.left = left + 'px';
        
        // 关闭按钮
        popup.querySelector('.pop-close').onclick = () => popup.remove();
    }
})();
