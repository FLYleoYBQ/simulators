/**
 * 前置知识小模拟器集合（Agent 架构全景模拟器）
 *
 * 每个前置概念对应一个函数，函数名与 data.js 中 PREREQUISITE_DATA 的 sim 字段一致，
 * 也与 PREREQ_SIM_LABELS 的 key 一致。
 *
 * 设计约定：
 *   - 函数签名 MiniSimulators.miniXxx = function(container) {}
 *   - 往 container.innerHTML 写入结构，所有子元素用 container.querySelector 定位
 *     （不依赖全局 id，避免多个小模拟器之间的冲突）。
 *   - 用裸 setTimeout 做几步动画（≥2 步），有结构渲染 + 视觉变化（颜色/位置/出现）。
 *   - 配色统一用 style.css 已定义的 CSS 变量：
 *     var(--blue/yellow/green/purple/pink/red/text-dim/text-muted/mono)。
 *   - 内容贴合 Agent Harness 语境（tool_use / tool_result / Fork / Hook 等）。
 */

const MiniSimulators = {};

// ==================== 公共助手 ====================

// 小模拟外壳：说明段 + 画布(.mini-stage) + 结果区(.mini-result) + 重播按钮
function ms_shell(intro, stageHtml, resultHint) {
    return `<div class="mini-sim">
        <p style="color:var(--text-dim);margin-bottom:10px;line-height:1.6">${intro}</p>
        <div class="mini-stage">${stageHtml}</div>
        <div class="mini-result">${resultHint}</div>
        <div class="mini-actions"><button class="btn-mini-action ms-replay">▶ 重播</button></div>
    </div>`;
}

// 更新结果区文字
function ms_say(container, html) {
    const el = container.querySelector('.mini-result');
    if (el) el.innerHTML = html;
}

// 重新触发节点闪烁高亮
function ms_flash(el) {
    if (!el) return;
    el.classList.remove('node-flash');
    void el.offsetWidth; // 强制重排，使动画可重复触发
    el.classList.add('node-flash');
}

// 在画布内发射一个飞行球（CSS .mini-ball 自带 dataFly 动画）
function ms_ball(stage, opts) {
    opts = opts || {};
    if (!stage) return;
    const b = document.createElement('div');
    b.className = 'mini-ball';
    b.textContent = opts.label || '•';
    b.style.background = opts.color || 'var(--blue)';
    b.style.color = opts.text || '#000';
    b.style.setProperty('--dur', opts.dur || '1s');
    b.style.top = opts.top !== undefined ? opts.top : '50%';
    stage.appendChild(b);
    setTimeout(() => b.remove(), parseFloat((opts.dur || '1s').replace('s', '')) * 1000);
    return b;
}

// 步骤调度器（裸 setTimeout 逐步执行）
function ms_run(steps, gap) {
    gap = gap || 750;
    steps.forEach((fn, i) => setTimeout(fn, i * gap));
}

// 绑定重播按钮并立即播放一次
function ms_start(container, animate) {
    const btn = container.querySelector('.ms-replay');
    if (btn) btn.onclick = () => animate();
    animate();
}

// ==================== 1. LLM 调用 ====================
MiniSimulators.miniLLMCall = function (container) {
    container.innerHTML = ms_shell(
        '向 LLM 发一段<b>提示</b>，模型推理后<b>流式</b>逐 token 吐出文本。这是 Agent 与模型交互的最小单元。',
        `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:80px">
            <div class="lc-prompt" style="flex:1;text-align:center;background:rgba(0,229,255,.12);border:1px solid var(--blue);border-radius:8px;padding:10px;font-size:11px;color:var(--blue)">📝 Prompt<br>"用一句话问候"</div>
            <div class="lc-model" style="flex:1;text-align:center;background:rgba(168,85,247,.1);border:1px solid var(--purple);border-radius:8px;padding:10px;font-size:11px;color:var(--purple)">🧠 LLM<br><span class="lc-state">待命</span></div>
            <div class="lc-out" style="flex:1;text-align:left;background:rgba(0,0,0,.3);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;color:var(--green);min-height:54px">▍</div>
        </div>`,
        '点「重播」看 提示 → 模型 → 流式输出 的全过程'
    );
    const stage = container.querySelector('.mini-stage');
    const model = container.querySelector('.lc-model');
    const stateEl = container.querySelector('.lc-state');
    const out = container.querySelector('.lc-out');
    function animate() {
        const tokens = ['你好', '，', '欢迎', '使用', ' Agent', '！'];
        stateEl.textContent = '待命';
        out.innerHTML = '▍';
        ms_run([
            () => { ms_ball(stage, { label: 'P', color: 'var(--blue)', dur: '0.9s', top: '40%' }); ms_say(container, '① 提示打包，作为请求发送给模型'); },
            () => { stateEl.textContent = '推理中…'; ms_flash(model); ms_say(container, '② 模型接收提示，开始推理'); },
            ...tokens.map((t, i) => () => {
                if (i < tokens.length - 1) {
                    out.innerHTML = tokens.slice(0, i + 1).join('') + '▍';
                    ms_say(container, `③ 流式吐出第 ${i + 1} 个 token：<b style="color:var(--green)">${t.trim()}</b>`);
                } else {
                    out.innerHTML = tokens.join('');
                    stateEl.textContent = '完成';
                    ms_say(container, '④ 输出结束。流式让用户无需等整段生成即可看到进展');
                }
            })
        ], 580);
    }
    ms_start(container, animate);
};

// ==================== 2. 工具调用 ====================
MiniSimulators.miniToolUse = function (container) {
    container.innerHTML = ms_shell(
        'LLM 不直接操作世界，而是输出 <b>tool_use</b> 指令；Harness 执行工具，把 <b>tool_result</b> 回灌给模型继续推理。',
        `<div style="display:flex;flex-direction:column;gap:8px;font-family:var(--mono);font-size:11px;min-height:80px">
            <div class="tu-llm" style="background:rgba(168,85,247,.1);border:1px solid var(--purple);border-radius:6px;padding:8px;color:var(--purple)">🧠 LLM：<span class="tu-llm-txt">思考中…</span></div>
            <div class="tu-exec" style="background:rgba(0,0,0,.3);border:1px dashed var(--text-muted);border-radius:6px;padding:8px;color:var(--text-dim)">⚙️ 执行器：<span class="tu-exec-txt">空闲</span></div>
        </div>`,
        '点「重播」看 tool_use → 执行 → tool_result 回灌 的一圈'
    );
    const stage = container.querySelector('.mini-stage');
    const llm = container.querySelector('.tu-llm');
    const llmTxt = container.querySelector('.tu-llm-txt');
    const exec = container.querySelector('.tu-exec');
    const execTxt = container.querySelector('.tu-exec-txt');
    function animate() {
        llmTxt.textContent = '思考中…';
        execTxt.textContent = '空闲';
        exec.style.borderStyle = 'dashed';
        exec.style.color = 'var(--text-dim)';
        ms_run([
            () => { llmTxt.innerHTML = 'tool_use { name:"read_file", path:"app.ts" }'; ms_flash(llm); ms_say(container, '① 模型决定调用工具，输出结构化 tool_use 指令'); },
            () => { ms_ball(stage, { label: '→', color: 'var(--yellow)', dur: '0.8s', top: '30%' }); execTxt.textContent = '执行 read_file(app.ts)…'; exec.style.color = 'var(--yellow)'; ms_say(container, '② Harness 解析指令，调用真实工具执行'); },
            () => { execTxt.innerHTML = 'tool_result：<span style="color:var(--green)">// app.ts 共 42 行</span>'; exec.style.borderStyle = 'solid'; exec.style.color = 'var(--green)'; ms_flash(exec); ms_say(container, '③ 工具产出 tool_result'); },
            () => { ms_ball(stage, { label: '←', color: 'var(--green)', dur: '0.8s', top: '60%' }); ms_say(container, '④ 结果回灌给模型，作为下一轮上下文'); },
            () => { llmTxt.innerHTML = '<span style="color:var(--green)">"文件有 42 行，下面我来…"</span>'; ms_flash(llm); ms_say(container, '⑤ 模型基于工具结果继续推理，闭环完成'); }
        ], 760);
    }
    ms_start(container, animate);
};

// ==================== 3. 异步生成器 ====================
MiniSimulators.miniAsyncGen = function (container) {
    container.innerHTML = ms_shell(
        '<b>async function*</b> 用 <b>yield</b> 逐个产出值，每次产出后<b>暂停</b>，等调用方 next() 才继续。Harness 主循环正是这种生成器。',
        `<div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);margin-bottom:8px">async function* loop() { yield ev1; yield ev2; yield ev3; }</div>
         <div style="display:flex;align-items:center;gap:10px;min-height:60px">
            <div class="ag-slots" style="display:flex;gap:6px"></div>
            <div class="ag-state" style="margin-left:auto;font-size:11px;color:var(--yellow)">⏸ 等待 next()</div>
         </div>`,
        '点「重播」看 yield 如何逐个产出、可暂停'
    );
    const slots = container.querySelector('.ag-slots');
    const stateEl = container.querySelector('.ag-state');
    const events = ['ev1', 'ev2', 'ev3'];
    function animate() {
        slots.innerHTML = events.map((e, i) =>
            `<div class="ag-s-${i}" style="text-align:center;background:rgba(255,255,255,.04);border:1px solid var(--text-muted);border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${e}</div>`
        ).join('');
        stateEl.textContent = '⏸ 等待 next()';
        stateEl.style.color = 'var(--yellow)';
        const steps = [];
        events.forEach((e, i) => {
            steps.push(() => {
                const cell = container.querySelector('.ag-s-' + i);
                if (cell) { cell.style.background = 'rgba(34,197,94,.18)'; cell.style.borderColor = 'var(--green)'; cell.style.color = 'var(--green)'; cell.classList.add('bounce-in'); }
                stateEl.textContent = '▶ 产出 ' + e;
                stateEl.style.color = 'var(--green)';
                ms_say(container, `调 next() → 执行到 <b>yield ${e}</b>，产出该值`);
            });
            steps.push(() => {
                stateEl.textContent = '⏸ 已暂停';
                stateEl.style.color = 'var(--yellow)';
                ms_say(container, `产出后<b>立即暂停</b>，函数状态被冻结，等待下一次 next()`);
            });
        });
        steps.push(() => { stateEl.textContent = '✓ done'; stateEl.style.color = 'var(--blue)'; ms_say(container, '三个事件全部产出，生成器结束（done:true）。可暂停 = 可被外部驱动'); });
        ms_run(steps, 650);
    }
    ms_start(container, animate);
};

// ==================== 4. Token 与上下文窗口 ====================
MiniSimulators.miniTokenWindow = function (container) {
    container.innerHTML = ms_shell(
        '文本会被切成 <b>token</b>，模型一次能处理的 token 数有<b>上限</b>。超过窗口的部分必须靠压缩腾出空间。',
        `<div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">把 "请 帮 我 读取 文件 并 修复 报错" 切成 token（窗口上限 = 6）：</div>
         <div class="tw-tokens" style="display:flex;flex-wrap:wrap;gap:4px;min-height:34px"></div>
         <div style="margin-top:8px;display:flex;align-items:center;gap:8px">
            <span style="font-size:10px;color:var(--text-muted)">窗口</span>
            <div style="flex:1;height:14px;background:rgba(0,0,0,.4);border-radius:7px;overflow:hidden"><div class="tw-bar" style="height:100%;width:0%;background:var(--green);transition:width .4s"></div></div>
            <span class="tw-count" style="font-family:var(--mono);font-size:11px;color:var(--green)">0/6</span>
         </div>`,
        '点「重播」看 token 填满窗口、溢出触发压缩'
    );
    const box = container.querySelector('.tw-tokens');
    const bar = container.querySelector('.tw-bar');
    const count = container.querySelector('.tw-count');
    const tokens = ['请', '帮', '我', '读取', '文件', '并', '修复', '报错'];
    const CAP = 6;
    function animate() {
        box.innerHTML = '';
        bar.style.width = '0%';
        bar.style.background = 'var(--green)';
        count.textContent = '0/6';
        count.style.color = 'var(--green)';
        ms_run(tokens.map((t, i) => () => {
            const used = i + 1;
            const over = used > CAP;
            const chip = document.createElement('span');
            chip.className = 'bounce-in';
            chip.textContent = t;
            chip.style.cssText = `border-radius:4px;padding:4px 8px;font-family:var(--mono);font-size:11px;background:${over ? 'rgba(239,68,68,.2)' : 'rgba(0,229,255,.15)'};color:${over ? 'var(--red)' : 'var(--blue)'}`;
            box.appendChild(chip);
            const shown = Math.min(used, CAP);
            bar.style.width = (shown / CAP * 100) + '%';
            if (!over) {
                count.textContent = used + '/6';
                count.style.color = used >= CAP ? 'var(--yellow)' : 'var(--green)';
                ms_say(container, `切出第 ${used} 个 token「${t}」，窗口占用 ${used}/${CAP}`);
            } else {
                bar.style.background = 'var(--red)';
                count.textContent = used + '/6 ⚠';
                count.style.color = 'var(--red)';
                ms_say(container, `第 ${used} 个 token「${t}」<b style="color:var(--red)">超出窗口上限</b>！必须先压缩历史才能塞下`);
            }
        }), 560);
    }
    ms_start(container, animate);
};

// ==================== 5. 有限状态机 ====================
MiniSimulators.miniFSM = function (container) {
    container.innerHTML = ms_shell(
        '系统在<b>有限个状态</b>间按<b>事件</b>迁移，任一时刻只处于一个状态。以 MCP 连接状态机为例。',
        `<div class="fsm-states" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-height:60px"></div>`,
        '点「重播」看状态如何按事件依次迁移'
    );
    const wrap = container.querySelector('.fsm-states');
    const flow = [
        { s: 'disconnected', ev: '', c: 'var(--text-muted)' },
        { s: 'connecting', ev: 'connect()', c: 'var(--yellow)' },
        { s: 'connected', ev: '握手成功', c: 'var(--green)' },
        { s: 'failed', ev: '链路中断', c: 'var(--red)' },
        { s: 'reconnecting', ev: '重试', c: 'var(--purple)' },
        { s: 'connected', ev: '恢复', c: 'var(--green)' }
    ];
    function animate() {
        wrap.innerHTML = flow.map((f, i) =>
            `${i ? '<span class="fsm-arr-' + i + '" style="color:var(--text-muted);opacity:.2">→</span>' : ''}<div class="fsm-n-${i}" style="text-align:center;background:rgba(255,255,255,.04);border:1px solid var(--text-muted);border-radius:6px;padding:6px 10px;font-family:var(--mono);font-size:11px;color:var(--text-muted);opacity:.35">${f.s}</div>`
        ).join('');
        ms_run(flow.map((f, i) => () => {
            container.querySelectorAll('[class^="fsm-n-"]').forEach(n => { n.style.boxShadow = 'none'; });
            const node = container.querySelector('.fsm-n-' + i);
            const arr = container.querySelector('.fsm-arr-' + i);
            if (arr) arr.style.opacity = '1';
            if (node) {
                node.style.opacity = '1';
                node.style.borderColor = f.c;
                node.style.color = f.c;
                node.style.background = 'rgba(255,255,255,.06)';
                ms_flash(node);
            }
            ms_say(container, i === 0
                ? `初始状态：<b style="color:${f.c}">${f.s}</b>`
                : `事件「${f.ev}」触发迁移 → <b style="color:${f.c}">${f.s}</b>`);
        }), 760);
    }
    ms_start(container, animate);
};

// ==================== 6. 不可变状态流转 ====================
MiniSimulators.miniImmutable = function (container) {
    container.innerHTML = ms_shell(
        '状态更新不<b>原地修改</b>，而是用 <b>(prev) => next</b> 生成全新对象<b>整体替换</b>。每个版本都可追溯，Fork/回滚才安全。',
        `<div style="display:flex;align-items:center;gap:8px;min-height:70px">
            <div class="im-prev" style="flex:1;background:rgba(100,116,139,.12);border:1px solid var(--text-muted);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;color:var(--text-dim)">prev<br>{ turn:1, msgs:3 }</div>
            <div class="im-fn" style="text-align:center;font-size:11px;color:var(--text-muted)">(prev)=&gt;next</div>
            <div class="im-next" style="flex:1;background:rgba(0,0,0,.3);border:1px dashed var(--text-muted);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">next<br>?</div>
         </div>`,
        '点「重播」看旧状态保留、新状态整体替换'
    );
    const prev = container.querySelector('.im-prev');
    const fn = container.querySelector('.im-fn');
    const next = container.querySelector('.im-next');
    function animate() {
        prev.innerHTML = 'prev<br>{ turn:1, msgs:3 }';
        prev.style.borderColor = 'var(--text-muted)';
        prev.style.color = 'var(--text-dim)';
        prev.style.opacity = '1';
        next.style.borderStyle = 'dashed';
        next.style.borderColor = 'var(--text-muted)';
        next.style.color = 'var(--text-muted)';
        next.innerHTML = 'next<br>?';
        fn.style.color = 'var(--text-muted)';
        ms_run([
            () => { fn.style.color = 'var(--blue)'; ms_flash(fn); ms_say(container, '① 调用更新函数，传入当前 prev 状态'); },
            () => { next.innerHTML = 'next<br>{ turn:<b style="color:var(--green)">2</b>, msgs:<b style="color:var(--green)">4</b> }'; next.style.borderStyle = 'solid'; next.style.borderColor = 'var(--green)'; next.style.color = 'var(--green)'; next.classList.add('bounce-in'); ms_say(container, '② 生成<b>全新对象</b> next，而不是改 prev'); },
            () => { prev.style.opacity = '.45'; prev.innerHTML = 'prev<br><span style="color:var(--text-muted)">(历史快照, 不变)</span>'; ms_flash(next); ms_say(container, '③ 引擎整体替换为 next；prev 原封保留'); },
            () => { ms_say(container, '④ 每轮一个新快照 → 状态可追溯、可回滚，推测执行失败也能丢弃 next 退回 prev'); }
        ], 820);
    }
    ms_start(container, animate);
};

// ==================== 7. 发布订阅/观察者 ====================
MiniSimulators.miniPubSub2 = function (container) {
    container.innerHTML = ms_shell(
        '发布者发出一个事件，多个<b>订阅者</b>各自独立接收并处理，彼此<b>解耦</b>——发布者根本不知道谁在听。',
        `<div style="display:flex;align-items:center;gap:14px;min-height:90px">
            <div class="pb-pub" style="text-align:center;background:rgba(0,229,255,.12);border:1px solid var(--blue);border-radius:8px;padding:10px;font-size:11px;color:var(--blue)">📢 发布者<br>emit("FileEdited")</div>
            <div style="flex:1;display:flex;flex-direction:column;gap:6px">
                <div class="pb-sub pb-s0" style="background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:6px 10px;font-size:11px;color:var(--text-muted)">🪝 订阅者A：格式化代码</div>
                <div class="pb-sub pb-s1" style="background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:6px 10px;font-size:11px;color:var(--text-muted)">🪝 订阅者B：写审计日志</div>
                <div class="pb-sub pb-s2" style="background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:6px 10px;font-size:11px;color:var(--text-muted)">🪝 订阅者C：刷新 UI</div>
            </div>
         </div>`,
        '点「重播」看一次发布、多个订阅者同时收到'
    );
    const stage = container.querySelector('.mini-stage');
    const pub = container.querySelector('.pb-pub');
    function animate() {
        container.querySelectorAll('.pb-sub').forEach(s => { s.style.borderColor = 'var(--text-muted)'; s.style.color = 'var(--text-muted)'; s.style.background = 'rgba(0,0,0,.3)'; });
        ms_run([
            () => { ms_flash(pub); ms_say(container, '① 发布者 emit 一个 "FileEdited" 事件'); },
            () => { [0, 1, 2].forEach(i => ms_ball(stage, { label: '●', color: 'var(--blue)', dur: '0.9s', top: (28 + i * 22) + '%' })); ms_say(container, '② 事件广播给所有已注册的订阅者'); },
            () => {
                ['var(--green)', 'var(--yellow)', 'var(--purple)'].forEach((c, i) => {
                    const s = container.querySelector('.pb-s' + i);
                    if (s) { s.style.borderColor = c; s.style.color = c; s.style.background = 'rgba(255,255,255,.05)'; ms_flash(s); }
                });
                ms_say(container, '③ 三个订阅者<b>各自独立</b>响应，互不影响');
            },
            () => { ms_say(container, '④ 解耦：发布者无需知道订阅者是谁、有几个——新增订阅者不用改发布方'); }
        ], 820);
    }
    ms_start(container, animate);
};

// ==================== 8. 断路器模式 ====================
MiniSimulators.miniCircuitBreaker = function (container) {
    container.innerHTML = ms_shell(
        '连续失败<b>累计到阈值（3 次）</b>即<b>跳闸</b>停止重试，避免「出错→重试→再出错」的死循环耗尽资源。以压缩失败为例。',
        `<div style="text-align:center;margin-bottom:8px">
            <span class="cb-switch" style="display:inline-block;padding:6px 16px;border-radius:20px;font-family:var(--mono);font-size:12px;background:rgba(34,197,94,.18);border:1px solid var(--green);color:var(--green)">🔌 CLOSED（正常）</span>
         </div>
         <div class="cb-attempts" style="display:flex;gap:6px;justify-content:center;min-height:40px"></div>`,
        '点「重播」看连续失败累计到阈值后跳闸'
    );
    const sw = container.querySelector('.cb-switch');
    const box = container.querySelector('.cb-attempts');
    function animate() {
        sw.textContent = '🔌 CLOSED（正常）';
        sw.style.background = 'rgba(34,197,94,.18)';
        sw.style.borderColor = 'var(--green)';
        sw.style.color = 'var(--green)';
        box.innerHTML = '';
        const seq = [{ n: 1 }, { n: 2 }, { n: 3 }];
        const steps = seq.map(a => () => {
            const chip = document.createElement('div');
            chip.className = 'bounce-in';
            chip.textContent = '✗ 失败';
            chip.style.cssText = 'border-radius:6px;padding:6px 10px;font-family:var(--mono);font-size:11px;background:rgba(239,68,68,.18);border:1px solid var(--red);color:var(--red)';
            box.appendChild(chip);
            ms_say(container, `第 ${a.n} 次压缩失败，连续失败计数 = <b style="color:var(--red)">${a.n}</b> / 3`);
        });
        steps.push(() => {
            sw.textContent = '⚡ OPEN（已跳闸）';
            sw.style.background = 'rgba(239,68,68,.2)';
            sw.style.borderColor = 'var(--red)';
            sw.style.color = 'var(--red)';
            ms_flash(sw);
            ms_say(container, '连续失败达阈值 3 → <b style="color:var(--red)">断路器跳闸</b>，停止重试并退出循环，保护系统');
        });
        ms_run(steps, 760);
    }
    ms_start(container, animate);
};

// ==================== 9. Promise.race 竞速 ====================
MiniSimulators.miniPromiseRace = function (container) {
    container.innerHTML = ms_shell(
        '多个异步任务同时起跑，<b>谁先完成就用谁</b>的结果，其余被丢弃。Bash 风险判定让「规则匹配」与「LLM 分类」赛跑取先到者。',
        `<div style="display:flex;flex-direction:column;gap:10px;min-height:80px">
            <div style="display:flex;align-items:center;gap:8px"><span style="width:90px;font-size:11px;color:var(--green)">规则匹配</span><div style="flex:1;height:14px;background:rgba(0,0,0,.4);border-radius:7px;overflow:hidden"><div class="pr-a" style="height:100%;width:0%;background:var(--green);transition:width .1s"></div></div></div>
            <div style="display:flex;align-items:center;gap:8px"><span style="width:90px;font-size:11px;color:var(--purple)">LLM 分类</span><div style="flex:1;height:14px;background:rgba(0,0,0,.4);border-radius:7px;overflow:hidden"><div class="pr-b" style="height:100%;width:0%;background:var(--purple);transition:width .1s"></div></div></div>
         </div>`,
        '点「重播」看两个任务赛跑、先到者胜出'
    );
    const a = container.querySelector('.pr-a');
    const b = container.querySelector('.pr-b');
    let timer = null;
    function animate() {
        if (timer) clearInterval(timer);
        a.style.width = '0%';
        b.style.width = '0%';
        a.style.opacity = '1';
        b.style.opacity = '1';
        let pa = 0, pb = 0, done = false;
        ms_say(container, '两路并发起跑：规则匹配走得快，LLM 分类更准但慢…');
        timer = setInterval(() => {
            if (done) return;
            pa += 6 + Math.random() * 4;   // 规则匹配更快
            pb += 2.5 + Math.random() * 2; // LLM 较慢
            a.style.width = Math.min(pa, 100) + '%';
            b.style.width = Math.min(pb, 100) + '%';
            if (pa >= 100) {
                done = true;
                clearInterval(timer);
                b.style.opacity = '.3';
                ms_say(container, '🏁 <b style="color:var(--green)">规则匹配率先完成</b>！race 立刻采用它的结果，慢的 LLM 分类被丢弃，降低延迟');
            }
        }, 90);
    }
    ms_start(container, animate);
};

// ==================== 10. 依赖注入 ====================
MiniSimulators.miniDI = function (container) {
    container.innerHTML = ms_shell(
        '把依赖从<b>外部传入</b>而非内部硬编码。生产注入真实实现，测试注入 <b>mock</b>，同一份核心逻辑无需改动。',
        `<div style="display:flex;align-items:center;gap:10px;min-height:80px">
            <div class="di-dep" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px dashed var(--text-muted);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">依赖<br>callModel: ?</div>
            <div style="font-size:18px;color:var(--blue)">→</div>
            <div class="di-core" style="flex:1.2;text-align:center;background:rgba(0,229,255,.1);border:1px solid var(--blue);border-radius:8px;padding:10px;font-size:11px;color:var(--blue)">🔧 queryLoop(deps)<br><span style="color:var(--text-dim)">核心逻辑不变</span></div>
         </div>`,
        '点「重播」看注入真实依赖、再替换为 mock'
    );
    const dep = container.querySelector('.di-dep');
    const core = container.querySelector('.di-core');
    function animate() {
        dep.innerHTML = '依赖<br>callModel: ?';
        dep.style.borderColor = 'var(--text-muted)';
        dep.style.color = 'var(--text-muted)';
        dep.style.borderStyle = 'dashed';
        ms_run([
            () => { dep.innerHTML = '依赖<br><span style="color:var(--green)">真实 Anthropic SDK</span>'; dep.style.borderStyle = 'solid'; dep.style.borderColor = 'var(--green)'; dep.style.color = 'var(--green)'; dep.classList.add('bounce-in'); ms_say(container, '① 生产环境：注入真实模型调用依赖'); },
            () => { ms_flash(core); ms_say(container, '② queryLoop 拿到 deps.callModel 跑真实推理——核心逻辑没动一行'); },
            () => { dep.classList.remove('bounce-in'); void dep.offsetWidth; dep.innerHTML = '依赖<br><span style="color:var(--purple)">mock：返回固定结果</span>'; dep.style.borderColor = 'var(--purple)'; dep.style.color = 'var(--purple)'; dep.classList.add('bounce-in'); ms_say(container, '③ 测试环境：替换成 mock 依赖，不联网、可预测'); },
            () => { ms_flash(core); ms_say(container, '④ 同一份 queryLoop 既能跑生产又能跑单测——这就是依赖注入的可测试性与多端复用'); }
        ], 820);
    }
    ms_start(container, animate);
};

// ==================== 11. 队列(FIFO) ====================
MiniSimulators.miniQueueDS = function (container) {
    container.innerHTML = ms_shell(
        '队列<b>先进先出（FIFO）</b>：从队尾入队（enqueue），从队头出队（dequeue）。用于缓冲与按序调度任务。',
        `<div style="display:flex;align-items:center;gap:6px;min-height:60px">
            <span style="font-size:10px;color:var(--green)">队头→出</span>
            <div class="qd-cells" style="flex:1;display:flex;gap:5px;justify-content:flex-start;min-height:36px"></div>
            <span style="font-size:10px;color:var(--blue)">入←队尾</span>
         </div>`,
        '点「重播」看 3 个任务入队、再按入队顺序出队'
    );
    const box = container.querySelector('.qd-cells');
    function chip(label) {
        const e = document.createElement('div');
        e.className = 'q-item-in';
        e.dataset.label = label;
        e.textContent = label;
        e.style.cssText = 'background:rgba(0,229,255,.15);border:1px solid var(--blue);border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:11px;color:var(--blue)';
        return e;
    }
    function animate() {
        box.innerHTML = '';
        const items = ['T1', 'T2', 'T3'];
        const steps = items.map((t, i) => () => {
            box.appendChild(chip(t));
            ms_say(container, `enqueue(${t})：从<b style="color:var(--blue)">队尾</b>加入，当前队列 [${items.slice(0, i + 1).join(', ')}]`);
        });
        items.forEach((t) => steps.push(() => {
            const first = box.firstChild;
            if (first) {
                first.className = 'q-item-out';
                const lbl = first.dataset.label;
                setTimeout(() => first.remove(), 300);
                ms_say(container, `dequeue() → 取出 <b style="color:var(--green)">${lbl}</b>（最早进的最先出，FIFO）`);
            }
        }));
        ms_run(steps, 700);
    }
    ms_start(container, animate);
};

// ==================== 12. Schema 校验 ====================
MiniSimulators.miniZodSchema = function (container) {
    container.innerHTML = ms_shell(
        '用 <b>Schema</b> 在运行时校验数据形状：符合契约才放行，<b>非法直接拒绝</b>。工具的 inputSchema 正是这样守门的。',
        `<div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);margin-bottom:8px">schema = { path: string(必填), lines: number(可选) }</div>
         <div class="zs-rows" style="display:flex;flex-direction:column;gap:6px;min-height:70px"></div>`,
        '点「重播」看合法数据通过、非法数据被拒'
    );
    const box = container.querySelector('.zs-rows');
    const cases = [
        { json: '{ path:"a.ts", lines:10 }', ok: true, why: '形状匹配：path 是 string、lines 是 number → 通过' },
        { json: '{ lines:10 }', ok: false, why: '缺少必填字段 path → 拒绝' },
        { json: '{ path:42 }', ok: false, why: 'path 应为 string，却给了 number → 拒绝' }
    ];
    function animate() {
        box.innerHTML = '';
        ms_run(cases.map(c => () => {
            const row = document.createElement('div');
            row.className = 'data-in';
            const col = c.ok ? 'var(--green)' : 'var(--red)';
            row.style.cssText = `display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.3);border-left:3px solid ${col};border-radius:0 6px 6px 0;padding:6px 10px;font-family:var(--mono);font-size:11px`;
            row.innerHTML = `<span style="color:${col};font-weight:bold">${c.ok ? '✓' : '✗'}</span><span style="flex:1;color:var(--text-dim)">${c.json}</span>`;
            box.appendChild(row);
            ms_say(container, `<b style="color:${col}">${c.ok ? '通过' : '拒绝'}</b>：${c.why}`);
        }), 850);
    }
    ms_start(container, animate);
};

// ==================== 13. 配置分层合并 ====================
MiniSimulators.miniConfigMerge = function (container) {
    container.innerHTML = ms_shell(
        '多来源配置按<b>优先级层层覆盖</b>：高优先级层的同名项胜出，没设置的字段则向下层「透下来」。',
        `<div class="cm-layers" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px;min-height:70px"></div>
         <div class="cm-final" style="margin-top:8px;padding:6px 10px;border-radius:6px;background:rgba(34,197,94,.12);border:1px solid var(--green);font-family:var(--mono);font-size:11px;color:var(--green);opacity:.3">生效配置：?</div>`,
        '点「重播」看高优先级层逐层覆盖出最终值'
    );
    const box = container.querySelector('.cm-layers');
    const finalEl = container.querySelector('.cm-final');
    // 从低到高优先级
    const layers = [
        { name: '默认', kv: 'model=haiku, theme=dark', prio: 1, c: 'var(--text-muted)' },
        { name: '用户', kv: 'model=sonnet', prio: 2, c: 'var(--blue)' },
        { name: '项目', kv: 'theme=light', prio: 3, c: 'var(--yellow)' },
        { name: '命令行', kv: 'model=opus', prio: 4, c: 'var(--pink)' }
    ];
    function animate() {
        box.innerHTML = layers.map((l, i) =>
            `<div class="cm-l-${i}" style="display:flex;gap:8px;align-items:center;background:rgba(0,0,0,.3);border-left:3px solid ${l.c};border-radius:0 6px 6px 0;padding:5px 10px;opacity:.35"><span style="color:${l.c};min-width:50px">${l.name}</span><span style="color:var(--text-dim)">${l.kv}</span></div>`
        ).join('');
        finalEl.textContent = '生效配置：?';
        finalEl.style.opacity = '.3';
        // 模拟合并：优先级从低到高覆盖
        const merged = {};
        const steps = layers.map((l, i) => () => {
            const node = container.querySelector('.cm-l-' + i);
            if (node) { node.style.opacity = '1'; node.style.background = 'rgba(255,255,255,.05)'; ms_flash(node); }
            l.kv.split(', ').forEach(pair => { const [k, v] = pair.split('='); merged[k] = v; });
            const view = Object.keys(merged).map(k => `${k}=${merged[k]}`).join(', ');
            ms_say(container, `叠加「${l.name}」层（优先级 ${l.prio}）：${l.kv} 覆盖同名项 → { ${view} }`);
        });
        steps.push(() => {
            const view = Object.keys(merged).map(k => `${k}=${merged[k]}`).join(', ');
            finalEl.innerHTML = '生效配置：{ ' + view + ' }';
            finalEl.style.opacity = '1';
            ms_flash(finalEl);
            ms_say(container, `最终：model 被命令行的 opus 覆盖、theme 取项目的 light——<b>高优先级胜出</b>`);
        });
        ms_run(steps, 820);
    }
    ms_start(container, animate);
};

// ==================== 14. 延迟/惰性加载 ====================
MiniSimulators.miniLazyLoad = function (container) {
    container.innerHTML = ms_shell(
        '<b>用到时才加载</b>模块或求值。启动只装必需品，其余按需 import，把启动时间压到最短。',
        `<div style="display:flex;gap:8px;min-height:80px">
            <div style="flex:1">
                <div style="font-size:10px;color:var(--green);margin-bottom:4px">启动即加载</div>
                <div class="ll-eager" style="display:flex;flex-direction:column;gap:4px"></div>
            </div>
            <div style="flex:1">
                <div style="font-size:10px;color:var(--text-muted);margin-bottom:4px">惰性（按需）</div>
                <div class="ll-lazy" style="display:flex;flex-direction:column;gap:4px"></div>
            </div>
         </div>`,
        '点「重播」看启动只加载核心、重模块用到才加载'
    );
    const eager = container.querySelector('.ll-eager');
    const lazy = container.querySelector('.ll-lazy');
    function mod(text, c, style) {
        const e = document.createElement('div');
        e.className = 'bounce-in';
        e.textContent = text;
        e.style.cssText = `border-radius:6px;padding:5px 8px;font-family:var(--mono);font-size:10px;background:rgba(0,0,0,.3);border:1px ${style || 'solid'} ${c};color:${c}`;
        return e;
    }
    function animate() {
        eager.innerHTML = '';
        lazy.innerHTML = '';
        ms_run([
            () => { eager.appendChild(mod('核心循环', 'var(--green)')); ms_say(container, '① 启动：只加载必需的核心循环'); },
            () => { eager.appendChild(mod('终端 UI', 'var(--green)')); ms_say(container, '② 启动：加载终端 UI——启动路径保持精简，65ms 即可用'); },
            () => { const ph = mod('图像处理模块（未加载）', 'var(--text-muted)', 'dashed'); ph.classList.remove('bounce-in'); lazy.appendChild(ph); ms_say(container, '③ 重模块「图像处理」先<b>不加载</b>，占位等待'); },
            () => { const ph = lazy.firstChild; if (ph) { ph.textContent = '图像处理模块 ✓'; ph.style.borderStyle = 'solid'; ph.style.borderColor = 'var(--blue)'; ph.style.color = 'var(--blue)'; ph.classList.add('bounce-in'); ms_flash(ph); } ms_say(container, '④ 直到真的要处理图片，才 await import() 动态加载——这就是惰性加载'); }
        ], 820);
    }
    ms_start(container, animate);
};

// ==================== 15. 工具并发分区 ====================
MiniSimulators.miniToolPartition = function (container) {
    container.innerHTML = ms_shell(
        '把一批工具按 <b>concurrencySafe</b> 贪心分组：连续的<b>安全</b>工具放进同一<b>并行</b>组；遇到<b>不安全</b>工具就断开，单独<b>串行</b>。',
        `<div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">待执行：read · read · <span style="color:var(--red)">write</span> · read</div>
         <div class="tp-groups" style="display:flex;flex-direction:column;gap:6px;min-height:70px"></div>`,
        '点「重播」看安全的并行、不安全的串行'
    );
    const box = container.querySelector('.tp-groups');
    const tools = [
        { n: 'read_a', safe: true }, { n: 'read_b', safe: true },
        { n: 'write_c', safe: false }, { n: 'read_d', safe: true }
    ];
    function animate() {
        box.innerHTML = '';
        // 贪心分组
        const groups = [];
        tools.forEach(t => {
            const last = groups[groups.length - 1];
            if (t.safe && last && last.safe) last.items.push(t);
            else groups.push({ safe: t.safe, items: [t] });
        });
        ms_run(groups.map((g, i) => () => {
            const row = document.createElement('div');
            row.className = 'data-in';
            const c = g.safe && g.items.length > 1 ? 'var(--green)' : (g.safe ? 'var(--blue)' : 'var(--red)');
            const mode = g.items.length > 1 ? '并行 ⇉' : (g.safe ? '单独' : '串行 →');
            row.style.cssText = `display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.3);border:1px solid ${c};border-radius:6px;padding:6px 10px;font-family:var(--mono);font-size:11px`;
            row.innerHTML = `<span style="color:${c};min-width:48px">${mode}</span>` + g.items.map(t => `<span style="background:rgba(255,255,255,.06);border-radius:4px;padding:2px 6px;color:${t.safe ? 'var(--green)' : 'var(--red)'}">${t.n}</span>`).join('');
            box.appendChild(row);
            if (g.items.length > 1) ms_say(container, `第 ${i + 1} 组：${g.items.map(t => t.n).join(' + ')} 都并发安全 → <b style="color:var(--green)">并行执行</b>`);
            else if (g.safe) ms_say(container, `第 ${i + 1} 组：${g.items[0].n} 安全，但被前面的写操作断开，单独成组`);
            else ms_say(container, `第 ${i + 1} 组：${g.items[0].n} 有副作用、并发不安全 → <b style="color:var(--red)">串行执行</b>，断开分组`);
        }), 900);
    }
    ms_start(container, animate);
};

// ==================== 16. 权限闸门 ====================
MiniSimulators.miniPermGate = function (container) {
    container.innerHTML = ms_shell(
        '工具调用依次过<b>多道闸门</b>，<b>任一拦截即止（Fail Fast）</b>，后面的闸门不再执行。这是四阶段权限管线的内核。',
        `<div class="pg-gates" style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;min-height:60px"></div>`,
        '点「重播」看请求过闸门、在某一关被拦下'
    );
    const wrap = container.querySelector('.pg-gates');
    const gates = [
        { n: 'validateInput', pass: true },
        { n: 'checkPermissions', pass: true },
        { n: 'PreToolUse钩子', pass: false },
        { n: 'canUseTool', pass: true }
    ];
    function animate() {
        wrap.innerHTML = gates.map((g, i) =>
            `${i ? '<span class="pg-arr-' + i + '" style="color:var(--text-muted);opacity:.25">→</span>' : ''}<div class="pg-g-${i}" style="text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:6px 8px;font-family:var(--mono);font-size:10px;color:var(--text-muted);opacity:.4">🚪 ${g.n}</div>`
        ).join('');
        const steps = [];
        let blocked = false;
        gates.forEach((g, i) => {
            steps.push(() => {
                if (blocked) return;
                const node = container.querySelector('.pg-g-' + i);
                const arr = container.querySelector('.pg-arr-' + i);
                if (arr) arr.style.opacity = '1';
                if (node) {
                    node.style.opacity = '1';
                    if (g.pass) {
                        node.style.borderColor = 'var(--green)'; node.style.color = 'var(--green)'; node.style.background = 'rgba(34,197,94,.1)';
                        node.innerHTML = '✓ ' + g.n;
                        ms_say(container, `闸门「${g.n}」<b style="color:var(--green)">放行</b>，进入下一关`);
                    } else {
                        node.style.borderColor = 'var(--red)'; node.style.color = 'var(--red)'; node.style.background = 'rgba(239,68,68,.15)';
                        node.innerHTML = '✗ ' + g.n;
                        blocked = true;
                        ms_say(container, `闸门「${g.n}」<b style="color:var(--red)">拦截</b>！短路返回拒绝`);
                    }
                    ms_flash(node);
                }
            });
        });
        steps.push(() => {
            const last = container.querySelector('.pg-g-3');
            if (last) { last.style.opacity = '.3'; }
            ms_say(container, '后续闸门 canUseTool <b>不再执行</b>——任一关拦下即止，纵深防御 Fail Fast');
        });
        ms_run(steps, 820);
    }
    ms_start(container, animate);
};

// ==================== 17. Fork 上下文继承 ====================
MiniSimulators.miniForkInherit = function (container) {
    container.innerHTML = ms_shell(
        '父 Agent 把<b>完整上下文字节级复制</b>给多个子任务并行跑。子任务继承同一份 renderedSystemPrompt，因而<b>命中提示缓存</b>，不重复传 token。',
        `<div style="display:flex;align-items:center;gap:14px;min-height:90px">
            <div class="fi-parent" style="text-align:center;background:rgba(0,229,255,.12);border:1px solid var(--blue);border-radius:8px;padding:10px;font-size:11px;color:var(--blue)">👑 父上下文<br><span style="font-family:var(--mono)">systemPrompt</span></div>
            <div style="font-size:18px;color:var(--text-muted)">⑂</div>
            <div style="flex:1;display:flex;flex-direction:column;gap:6px">
                <div class="fi-child fi-c0" style="background:rgba(0,0,0,.3);border:1px dashed var(--text-muted);border-radius:6px;padding:6px 10px;font-size:11px;color:var(--text-muted)">🤖 子任务1</div>
                <div class="fi-child fi-c1" style="background:rgba(0,0,0,.3);border:1px dashed var(--text-muted);border-radius:6px;padding:6px 10px;font-size:11px;color:var(--text-muted)">🤖 子任务2</div>
            </div>
         </div>`,
        '点「重播」看父上下文复制给子任务、命中缓存'
    );
    const stage = container.querySelector('.mini-stage');
    const parent = container.querySelector('.fi-parent');
    function animate() {
        [0, 1].forEach(i => { const c = container.querySelector('.fi-c' + i); if (c) { c.style.borderStyle = 'dashed'; c.style.borderColor = 'var(--text-muted)'; c.style.color = 'var(--text-muted)'; c.innerHTML = `🤖 子任务${i + 1}`; } });
        ms_run([
            () => { ms_flash(parent); ms_say(container, '① 父 Agent 持有完整上下文与已渲染的系统提示'); },
            () => { [0, 1].forEach(i => ms_ball(stage, { label: '⑂', color: 'var(--blue)', dur: '0.9s', top: (35 + i * 25) + '%' })); ms_say(container, '② Fork：把上下文<b>字节级复制</b>给每个子任务'); },
            () => {
                [0, 1].forEach(i => { const c = container.querySelector('.fi-c' + i); if (c) { c.style.borderStyle = 'solid'; c.style.borderColor = 'var(--green)'; c.style.color = 'var(--green)'; c.innerHTML = `🤖 子任务${i + 1}（继承 systemPrompt）`; ms_flash(c); } });
                ms_say(container, '③ 两个子任务继承<b>相同</b>的 systemPrompt，并行独立执行');
            },
            () => {
                [0, 1].forEach(i => { const c = container.querySelector('.fi-c' + i); if (c) c.innerHTML = `🤖 子任务${i + 1} <span style="color:var(--yellow)">⚡缓存命中</span>`; });
                ms_say(container, '④ 因前缀字节一致 → 命中 prompt cache，子任务不再重复传输大段 token，省成本省延迟');
            }
        ], 880);
    }
    ms_start(container, animate);
};

// ==================== 18. 钩子责任链 ====================
MiniSimulators.miniHookChain = function (container) {
    container.innerHTML = ms_shell(
        '同一事件挂多个钩子，按<b>优先级依次处理</b>。任一钩子返回<b>block</b> 即<b>阻断传播</b>，后面的钩子不再执行。',
        `<div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">事件：PreToolUse（即将执行 bash 命令）</div>
         <div class="hc-chain" style="display:flex;flex-direction:column;gap:6px;min-height:70px"></div>`,
        '点「重播」看钩子链依次处理、被某钩子阻断'
    );
    const box = container.querySelector('.hc-chain');
    const hooks = [
        { n: 'P10 审计日志钩子', act: 'success', txt: '记录命令，放行' },
        { n: 'P20 危险命令拦截钩子', act: 'block', txt: '检测到 rm -rf → block！' },
        { n: 'P30 自动审批钩子', act: 'skip', txt: '未执行' }
    ];
    function animate() {
        box.innerHTML = hooks.map((h, i) =>
            `<div class="hc-h-${i}" style="display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.3);border-left:3px solid var(--text-muted);border-radius:0 6px 6px 0;padding:6px 10px;font-family:var(--mono);font-size:11px;color:var(--text-muted);opacity:.4"><span style="min-width:160px">🪝 ${h.n}</span><span class="hc-r-${i}">…</span></div>`
        ).join('');
        const steps = [];
        let blocked = false;
        hooks.forEach((h, i) => {
            steps.push(() => {
                const node = container.querySelector('.hc-h-' + i);
                const r = container.querySelector('.hc-r-' + i);
                if (!node) return;
                if (h.act === 'skip' || blocked) {
                    node.style.opacity = '.3';
                    if (r) r.innerHTML = '<span style="color:var(--text-muted)">⊘ 未执行（链已阻断）</span>';
                    ms_say(container, `「${h.n}」被跳过：上游已 block，责任链终止`);
                    return;
                }
                node.style.opacity = '1';
                if (h.act === 'success') {
                    node.style.borderLeftColor = 'var(--green)'; node.style.color = 'var(--green)';
                    if (r) r.innerHTML = '<span style="color:var(--green)">✓ ' + h.txt + '</span>';
                    ms_say(container, `「${h.n}」处理：${h.txt}，传给下一个钩子`);
                } else {
                    node.style.borderLeftColor = 'var(--red)'; node.style.color = 'var(--red)';
                    if (r) r.innerHTML = '<span style="color:var(--red)">✗ ' + h.txt + '</span>';
                    blocked = true;
                    ms_say(container, `「${h.n}」返回 <b style="color:var(--red)">block</b>：阻断事件，工具不会执行`);
                }
                ms_flash(node);
            });
        });
        ms_run(steps, 880);
    }
    ms_start(container, animate);
};

// ==================== 19. 记忆分类与排除 ====================
MiniSimulators.miniMemoryClass = function (container) {
    container.innerHTML = ms_shell(
        '黄金法则：<b>只保存无法重新推导的信息</b>。能从代码/工具随时重得的（如文件行数）不存；用户偏好/项目约定这类无法重得的才进长期记忆。',
        `<div class="mc-rows" style="display:flex;flex-direction:column;gap:6px;min-height:80px"></div>`,
        '点「重播」看逐条判定：可推导的丢弃、不可推导的保存'
    );
    const box = container.querySelector('.mc-rows');
    const facts = [
        { t: '用户偏好用 pnpm 而非 npm', store: true },
        { t: 'src/app.ts 当前有 312 行', store: false },
        { t: '本项目约定提交信息用中文', store: true },
        { t: 'package.json 里 react 版本是 18.2', store: false }
    ];
    function animate() {
        box.innerHTML = '';
        ms_run(facts.map(f => () => {
            const row = document.createElement('div');
            row.className = 'data-in';
            const c = f.store ? 'var(--green)' : 'var(--text-muted)';
            row.style.cssText = `display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.3);border-left:3px solid ${c};border-radius:0 6px 6px 0;padding:6px 10px;font-size:11px`;
            row.innerHTML = `<span style="color:${c};font-weight:bold;min-width:64px">${f.store ? '💾 保存' : '🗑 丢弃'}</span><span style="flex:1;color:var(--text-dim)">${f.t}</span>`;
            box.appendChild(row);
            ms_say(container, f.store
                ? `<b style="color:var(--green)">保存</b>：「${f.t}」无法从代码重新推导，属长期记忆`
                : `<b style="color:var(--text-muted)">丢弃</b>：「${f.t}」随时能读文件/工具重得，不必占用记忆`);
        }), 820);
    }
    ms_start(container, animate);
};

// ==================== 20. 功能开关 ====================
MiniSimulators.miniFeatureFlag = function (container) {
    container.innerHTML = ms_shell(
        '用<b>开关</b>控制功能启停：开 → 功能可用并注册；关 → 功能彻底不出现。支持灰度发布、A/B 测试、紧急禁用。',
        `<div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
            <span style="font-size:11px;color:var(--text-dim)">feature("newAgentTool")</span>
            <div class="ff-switch" style="width:46px;height:24px;border-radius:12px;background:var(--text-muted);position:relative;transition:background .3s"><div class="ff-knob" style="position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .3s"></div></div>
            <span class="ff-label" style="font-family:var(--mono);font-size:11px;color:var(--text-muted)">OFF</span>
         </div>
         <div class="ff-tools" style="display:flex;gap:6px;flex-wrap:wrap;min-height:36px"></div>`,
        '点「重播」看开关 ON/OFF 如何控制功能出现与否'
    );
    const sw = container.querySelector('.ff-switch');
    const knob = container.querySelector('.ff-knob');
    const label = container.querySelector('.ff-label');
    const tools = container.querySelector('.ff-tools');
    function renderTools(on) {
        const base = [{ n: 'read_file', flag: false }, { n: 'bash', flag: false }];
        const list = on ? base.concat([{ n: 'newAgentTool', flag: true }]) : base;
        tools.innerHTML = '';
        list.forEach(t => {
            const e = document.createElement('span');
            e.className = 'bounce-in';
            const c = t.flag ? 'var(--purple)' : 'var(--blue)';
            e.textContent = t.n + (t.flag ? ' 🆕' : '');
            e.style.cssText = `border-radius:6px;padding:4px 10px;font-family:var(--mono);font-size:11px;background:rgba(255,255,255,.05);border:1px solid ${c};color:${c}`;
            tools.appendChild(e);
        });
    }
    function setSwitch(on) {
        sw.style.background = on ? 'var(--green)' : 'var(--text-muted)';
        knob.style.left = on ? '24px' : '2px';
        label.textContent = on ? 'ON' : 'OFF';
        label.style.color = on ? 'var(--green)' : 'var(--text-muted)';
    }
    function animate() {
        setSwitch(false);
        renderTools(false);
        ms_run([
            () => { ms_say(container, '① 开关 OFF：工具注册表里只有基础工具，newAgentTool 根本不存在'); },
            () => { setSwitch(true); ms_say(container, '② 打开开关 → ON（如对 5% 用户灰度放量）'); },
            () => { renderTools(true); ms_say(container, '③ <b style="color:var(--purple)">newAgentTool 出现</b>并注册进工具表，对该用户可用'); },
            () => { setSwitch(false); renderTools(false); ms_say(container, '④ 出问题时一键关回 OFF，功能立即消失——无需重新部署即可紧急禁用'); }
        ], 900);
    }
    ms_start(container, animate);
};

// ==================== 导出 ====================
if (typeof window !== 'undefined') window.MiniSimulators = MiniSimulators;
