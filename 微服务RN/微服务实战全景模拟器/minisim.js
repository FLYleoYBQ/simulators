/**
 * 前置知识小模拟器集合（微服务实战全景模拟器）
 *
 * 每个前置概念对应一个函数，函数名与 data.js 中 PREREQUISITE_DATA 的 sim 字段一致，
 * 也与 PREREQ_SIM_LABELS 的 key 一致（共 27 个）。
 *
 * 设计约定：
 *   - 函数签名 MiniSimulators.miniXxx = function(container) {}
 *   - 往 container.innerHTML 写入结构，子元素用 container.querySelector 定位（不依赖全局 id）。
 *   - 用裸 setTimeout 做几步动画（≥2 步），有结构渲染 + 视觉变化（颜色/位置/出现）。
 *   - 配色统一用 style.css 的 CSS 变量：var(--blue/yellow/green/purple/pink/red/text-dim/text-muted/mono)。
 *   - 内容贴合微服务语境（service / event / pod / NATS / OCC / Bull / JWT 等）。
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
    void el.offsetWidth;
    el.classList.add('node-flash');
}

// 在画布内发射一个飞行球（CSS .mini-ball 自带动画）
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
    gap = gap || 800;
    steps.forEach((fn, i) => setTimeout(fn, i * gap));
}

// 绑定重播按钮并立即播放一次
function ms_start(container, animate) {
    const btn = container.querySelector('.ms-replay');
    if (btn) btn.onclick = () => animate();
    animate();
}

// 通用：一个带标题的方块节点
function ms_box(label, color, sub) {
    return `<div style="text-align:center;padding:8px 10px;border:1px solid ${color || 'var(--border)'};border-radius:8px;font-size:11px;color:${color || 'var(--text-dim)'};background:rgba(255,255,255,0.03);transition:all .4s">
        ${label}${sub ? `<div style="font-size:8px;color:var(--text-muted);margin-top:2px">${sub}</div>` : ''}
    </div>`;
}
// ==================== 1. 同步 vs 异步通信 ====================
MiniSimulators.miniSyncVsAsync = function (container) {
    container.innerHTML = ms_shell(
        '<b>同步</b>：服务 A 直接调用 B 并<b>阻塞等待</b>响应——B 慢 / 挂了 A 就卡死（强耦合）。<b>异步</b>：A 发个事件就走，B 自己<b>异步处理</b>——彼此解耦。',
        `<div style="display:flex;gap:10px;min-height:96px">
            <div style="flex:1;display:flex;flex-direction:column;gap:6px">
                <div style="font-size:10px;color:var(--red);text-align:center">同步（阻塞等待）</div>
                <div style="display:flex;align-items:center;gap:6px">
                    <div class="sv-a1" style="flex:1;text-align:center;background:rgba(0,229,255,.12);border:1px solid var(--blue);border-radius:6px;padding:6px;font-size:11px;color:var(--blue)">服务 A<br><span class="sv-a1s" style="color:var(--text-muted);font-size:9px">就绪</span></div>
                    <div class="sv-b1" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:6px;font-size:11px;color:var(--text-muted)">服务 B</div>
                </div>
            </div>
            <div style="flex:1;display:flex;flex-direction:column;gap:6px">
                <div style="font-size:10px;color:var(--green);text-align:center">异步（发完即走）</div>
                <div style="display:flex;align-items:center;gap:6px">
                    <div class="sv-a2" style="flex:1;text-align:center;background:rgba(0,229,255,.12);border:1px solid var(--blue);border-radius:6px;padding:6px;font-size:11px;color:var(--blue)">服务 A<br><span class="sv-a2s" style="color:var(--text-muted);font-size:9px">就绪</span></div>
                    <div class="sv-b2" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:6px;font-size:11px;color:var(--text-muted)">服务 B</div>
                </div>
            </div>
         </div>`,
        '点「重播」对比：同步阻塞耦合 vs 异步解耦'
    );
    const stage = container.querySelector('.mini-stage');
    const a1 = container.querySelector('.sv-a1'), a1s = container.querySelector('.sv-a1s'), b1 = container.querySelector('.sv-b1');
    const a2 = container.querySelector('.sv-a2'), a2s = container.querySelector('.sv-a2s'), b2 = container.querySelector('.sv-b2');
    function animate() {
        a1s.textContent = '就绪'; a1s.style.color = 'var(--text-muted)';
        b1.style.borderColor = 'var(--text-muted)'; b1.style.color = 'var(--text-muted)'; b1.style.background = 'rgba(0,0,0,.3)';
        a2s.textContent = '就绪'; a2s.style.color = 'var(--text-muted)';
        b2.style.borderColor = 'var(--text-muted)'; b2.style.color = 'var(--text-muted)'; b2.style.background = 'rgba(0,0,0,.3)';
        ms_run([
            () => { ms_ball(stage, { label: '→', color: 'var(--red)', dur: '0.8s', top: '25%' }); a1s.textContent = '⏳ 阻塞等待…'; a1s.style.color = 'var(--red)'; ms_flash(a1); ms_say(container, '① 同步：A 直接 HTTP 调 B，然后<b style="color:var(--red)">卡住等响应</b>，期间什么都干不了'); },
            () => { b1.style.borderColor = 'var(--yellow)'; b1.style.color = 'var(--yellow)'; b1.style.background = 'rgba(234,179,8,.12)'; b1.textContent = '服务 B 处理中…'; ms_flash(b1); ms_say(container, '② B 还在慢慢处理，A 只能干等——B 一挂 A 就跟着挂（强耦合）'); },
            () => { ms_ball(stage, { label: '←', color: 'var(--green)', dur: '0.8s', top: '25%' }); a1s.textContent = '✓ 拿到响应'; a1s.style.color = 'var(--green)'; b1.style.borderColor = 'var(--green)'; b1.style.color = 'var(--green)'; b1.textContent = '服务 B ✓'; ms_say(container, '③ B 终于返回，A 才解除阻塞。链路越长越脆'); },
            () => { ms_ball(stage, { label: 'ev', color: 'var(--green)', dur: '0.7s', top: '75%' }); a2s.textContent = '✓ 已发事件，继续干别的'; a2s.style.color = 'var(--green)'; ms_flash(a2); ms_say(container, '④ 异步：A 发出一个事件<b>立刻返回</b>，不等 B'); },
            () => { b2.style.borderColor = 'var(--green)'; b2.style.color = 'var(--green)'; b2.style.background = 'rgba(34,197,94,.12)'; b2.textContent = '服务 B 自行异步处理'; ms_flash(b2); ms_say(container, '⑤ B 在自己节奏里处理事件。A、B <b style="color:var(--green)">解耦</b>：谁慢谁挂都不互相拖累'); }
        ], 820);
    }
    ms_start(container, animate);
};

// ==================== 2. 发布订阅模式 ====================
MiniSimulators.miniPubSub = function (container) {
    container.innerHTML = ms_shell(
        '发布者把消息发到<b>主题（topic）</b>，所有订阅该主题的服务<b>各自独立收到</b>一份——发布者根本不知道谁在听，新增订阅者无需改发布方。',
        `<div style="display:flex;align-items:center;gap:14px;min-height:96px">
            <div class="ps-pub" style="text-align:center;background:rgba(0,229,255,.12);border:1px solid var(--blue);border-radius:8px;padding:10px;font-size:11px;color:var(--blue)">📢 Publisher<br>publish("OrderCreated")</div>
            <div style="flex:1;display:flex;flex-direction:column;gap:6px">
                <div class="ps-s ps-s0" style="background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:6px 10px;font-size:11px;color:var(--text-muted)">📦 payments 服务</div>
                <div class="ps-s ps-s1" style="background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:6px 10px;font-size:11px;color:var(--text-muted)">⏰ expiration 服务</div>
                <div class="ps-s ps-s2" style="background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:6px 10px;font-size:11px;color:var(--text-muted)">🎫 tickets 服务</div>
            </div>
         </div>`,
        '点「重播」看一次发布、多个订阅者同时收到'
    );
    const stage = container.querySelector('.mini-stage');
    const pub = container.querySelector('.ps-pub');
    function animate() {
        container.querySelectorAll('.ps-s').forEach(s => { s.style.borderColor = 'var(--text-muted)'; s.style.color = 'var(--text-muted)'; s.style.background = 'rgba(0,0,0,.3)'; });
        ms_run([
            () => { ms_flash(pub); ms_say(container, '① 发布者向主题 <b>"OrderCreated"</b> publish 一条事件'); },
            () => { [0, 1, 2].forEach(i => ms_ball(stage, { label: '●', color: 'var(--blue)', dur: '0.9s', top: (26 + i * 22) + '%' })); ms_say(container, '② 消息被分发到该主题的<b>每一个</b>订阅者'); },
            () => {
                ['var(--green)', 'var(--yellow)', 'var(--purple)'].forEach((c, i) => {
                    const s = container.querySelector('.ps-s' + i);
                    if (s) { s.style.borderColor = c; s.style.color = c; s.style.background = 'rgba(255,255,255,.05)'; ms_flash(s); }
                });
                ms_say(container, '③ 三个订阅者各收到<b>独立的一份</b>，各做各的事');
            },
            () => { ms_say(container, '④ 解耦：发布者不知道也不关心有几个订阅者——新增一个订阅者不用改发布方一行代码'); }
        ], 840);
    }
    ms_start(container, animate);
};

// ==================== 3. 事件总线 ====================
MiniSimulators.miniEventBus = function (container) {
    container.innerHTML = ms_shell(
        '中心的<b>广播站</b>：任意服务把事件 POST 给总线，总线再把它<b>原样转发</b>给所有其它服务。是「谁发都行、谁听都收」的最小实现。',
        `<div style="position:relative;min-height:120px">
            <div class="eb-src" style="position:absolute;left:0;top:42%;width:78px;text-align:center;background:rgba(0,229,255,.12);border:1px solid var(--blue);border-radius:6px;padding:6px;font-size:10px;color:var(--blue)">posts 服务<br>emit</div>
            <div class="eb-bus" style="position:absolute;left:50%;top:38%;transform:translateX(-50%);text-align:center;background:rgba(168,85,247,.12);border:1px solid var(--purple);border-radius:8px;padding:8px 12px;font-size:11px;color:var(--purple)">🚌 Event Bus<br><span class="eb-state" style="font-size:9px;color:var(--text-muted)">待命</span></div>
            <div style="position:absolute;right:0;top:6%;display:flex;flex-direction:column;gap:6px;width:88px">
                <div class="eb-d eb-d0" style="text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:5px;font-size:10px;color:var(--text-muted)">comments</div>
                <div class="eb-d eb-d1" style="text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:5px;font-size:10px;color:var(--text-muted)">query</div>
                <div class="eb-d eb-d2" style="text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:5px;font-size:10px;color:var(--text-muted)">moderation</div>
            </div>
         </div>`,
        '点「重播」看事件进总线、再被群发给所有服务'
    );
    const stage = container.querySelector('.mini-stage');
    const bus = container.querySelector('.eb-bus');
    const state = container.querySelector('.eb-state');
    function animate() {
        state.textContent = '待命'; state.style.color = 'var(--text-muted)';
        container.querySelectorAll('.eb-d').forEach(d => { d.style.borderColor = 'var(--text-muted)'; d.style.color = 'var(--text-muted)'; d.style.background = 'rgba(0,0,0,.3)'; });
        ms_run([
            () => { ms_ball(stage, { label: '→', color: 'var(--blue)', dur: '0.8s', top: '46%' }); ms_say(container, '① posts 服务把 "PostCreated" 事件 POST 给事件总线'); },
            () => { state.textContent = '收到事件'; state.style.color = 'var(--purple)'; ms_flash(bus); ms_say(container, '② 总线收下事件，准备转发给所有已登记的服务'); },
            () => { [10, 34, 58].forEach((t) => ms_ball(stage, { label: '●', color: 'var(--purple)', dur: '0.9s', top: t + '%' })); state.textContent = '广播中…'; ms_say(container, '③ 总线把<b>同一份</b>事件群发出去（POST /events）'); },
            () => {
                ['var(--green)', 'var(--yellow)', 'var(--pink)'].forEach((c, i) => { const d = container.querySelector('.eb-d' + i); if (d) { d.style.borderColor = c; d.style.color = c; d.style.background = 'rgba(255,255,255,.05)'; ms_flash(d); } });
                state.textContent = '✓ 已转发'; state.style.color = 'var(--green)';
                ms_say(container, '④ 三个服务都收到。总线只做一件事：<b>收到就群发</b>，事件如何流动一目了然');
            }
        ], 840);
    }
    ms_start(container, animate);
};
// ==================== 4. 负载均衡 ====================
MiniSimulators.miniLoadBalance = function (container) {
    container.innerHTML = ms_shell(
        '负载均衡器把进来的请求<b>轮流分发</b>到多个后端实例（轮询 Round-Robin），让每个实例分担一部分流量，避免单点过载。',
        `<div style="display:flex;align-items:center;gap:14px;min-height:100px">
            <div class="lb-lb" style="text-align:center;background:rgba(0,229,255,.12);border:1px solid var(--blue);border-radius:8px;padding:10px;font-size:11px;color:var(--blue)">⚖️ LoadBalancer<br><span class="lb-next" style="font-size:9px;color:var(--text-muted)">下一个 → #1</span></div>
            <div style="flex:1;display:flex;flex-direction:column;gap:6px">
                <div class="lb-i lb-i0" style="display:flex;justify-content:space-between;background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:6px 10px;font-size:11px;color:var(--text-muted)"><span>🖥 实例 #1</span><span class="lb-c0">0</span></div>
                <div class="lb-i lb-i1" style="display:flex;justify-content:space-between;background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:6px 10px;font-size:11px;color:var(--text-muted)"><span>🖥 实例 #2</span><span class="lb-c1">0</span></div>
                <div class="lb-i lb-i2" style="display:flex;justify-content:space-between;background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:6px 10px;font-size:11px;color:var(--text-muted)"><span>🖥 实例 #3</span><span class="lb-c2">0</span></div>
            </div>
         </div>`,
        '点「重播」看请求轮流分到 3 个实例'
    );
    const stage = container.querySelector('.mini-stage');
    const nextEl = container.querySelector('.lb-next');
    const counts = [0, 0, 0];
    function animate() {
        counts[0] = counts[1] = counts[2] = 0;
        [0, 1, 2].forEach(i => { const c = container.querySelector('.lb-c' + i); if (c) c.textContent = '0'; const box = container.querySelector('.lb-i' + i); if (box) { box.style.borderColor = 'var(--text-muted)'; box.style.color = 'var(--text-muted)'; box.style.background = 'rgba(0,0,0,.3)'; } });
        nextEl.textContent = '下一个 → #1';
        const order = [0, 1, 2, 0, 1, 2];
        const colors = ['var(--green)', 'var(--yellow)', 'var(--purple)'];
        ms_run(order.map((idx, step) => () => {
            ms_ball(stage, { label: 'R' + (step + 1), color: colors[idx], dur: '0.8s', top: (24 + idx * 24) + '%' });
            counts[idx]++;
            const c = container.querySelector('.lb-c' + idx);
            const box = container.querySelector('.lb-i' + idx);
            if (c) c.textContent = counts[idx];
            if (box) { box.style.borderColor = colors[idx]; box.style.color = colors[idx]; box.style.background = 'rgba(255,255,255,.05)'; ms_flash(box); }
            const nxt = (idx + 1) % 3;
            nextEl.textContent = '下一个 → #' + (nxt + 1);
            ms_say(container, `请求 R${step + 1} 按轮询分给 <b style="color:${colors[idx]}">实例 #${idx + 1}</b>，指针后移。三个实例负载均匀（${counts.join(' / ')}）`);
        }), 720);
    }
    ms_start(container, animate);
};

// ==================== 5. 容器与隔离 ====================
MiniSimulators.miniContainer = function (container) {
    container.innerHTML = ms_shell(
        '容器靠操作系统的 <b>namespace</b>（把进程关进互不可见的「单间」）+ <b>cgroup</b>（限制它能用多少 CPU/内存）实现隔离，共享同一内核，比虚拟机轻得多。',
        `<div style="display:flex;gap:8px;min-height:110px">
            <div class="ct-box ct-b0" style="flex:1;background:rgba(0,0,0,.3);border:1px dashed var(--text-muted);border-radius:8px;padding:8px;font-size:10px;color:var(--text-muted)">📦 容器 A<br><span style="font-family:var(--mono)">posts 进程</span><div class="ct-cg0" style="margin-top:6px;height:8px;background:rgba(255,255,255,.08);border-radius:4px;overflow:hidden"><div style="height:100%;width:0%;background:var(--green);transition:width .5s"></div></div></div>
            <div class="ct-box ct-b1" style="flex:1;background:rgba(0,0,0,.3);border:1px dashed var(--text-muted);border-radius:8px;padding:8px;font-size:10px;color:var(--text-muted)">📦 容器 B<br><span style="font-family:var(--mono)">comments 进程</span><div class="ct-cg1" style="margin-top:6px;height:8px;background:rgba(255,255,255,.08);border-radius:4px;overflow:hidden"><div style="height:100%;width:0%;background:var(--blue);transition:width .5s"></div></div></div>
            <div style="display:flex;align-items:flex-end"><div style="writing-mode:vertical-rl;font-size:9px;color:var(--text-muted)">共享同一内核</div></div>
         </div>`,
        '点「重播」看 namespace 隔离 + cgroup 限资源'
    );
    const b0 = container.querySelector('.ct-b0'), b1 = container.querySelector('.ct-b1');
    const cg0 = container.querySelector('.ct-cg0 div'), cg1 = container.querySelector('.ct-cg1 div');
    function animate() {
        b0.style.borderStyle = 'dashed'; b0.style.borderColor = 'var(--text-muted)'; b0.style.color = 'var(--text-muted)';
        b1.style.borderStyle = 'dashed'; b1.style.borderColor = 'var(--text-muted)'; b1.style.color = 'var(--text-muted)';
        cg0.style.width = '0%'; cg1.style.width = '0%';
        ms_run([
            () => { b0.style.borderStyle = 'solid'; b0.style.borderColor = 'var(--green)'; b0.style.color = 'var(--green)'; ms_flash(b0); ms_say(container, '① namespace 把 posts 进程关进容器 A 的「单间」——它看不到容器 B 的进程、网络、文件系统'); },
            () => { b1.style.borderStyle = 'solid'; b1.style.borderColor = 'var(--blue)'; b1.style.color = 'var(--blue)'; ms_flash(b1); ms_say(container, '② comments 进程在容器 B 同样被隔离，两者互不可见，仿佛独占整台机器'); },
            () => { cg0.style.width = '45%'; cg1.style.width = '30%'; ms_say(container, '③ cgroup 给每个容器划定资源配额（CPU / 内存上限），谁也别想吃光宿主机'); },
            () => { ms_say(container, '④ 隔离的进程 + 限定的资源 = 容器。它共享宿主内核，无需各带一套 OS，所以比虚拟机轻、启动快'); }
        ], 860);
    }
    ms_start(container, animate);
};

// ==================== 6. 镜像分层 ====================
MiniSimulators.miniImageLayer = function (container) {
    container.innerHTML = ms_shell(
        '镜像由多个<b>只读层</b>自下而上叠加。构建按层<b>缓存</b>：某层及其之前没变就直接复用；只有改动那层及其上层需要重建。',
        `<div style="display:flex;flex-direction:column-reverse;gap:4px;min-height:120px;justify-content:flex-end"></div>`,
        '点「重播」看改源码后：下层命中缓存、只重建上层'
    );
    const box = container.querySelector('.mini-stage > div');
    const layers = [
        { n: 'FROM node:18', d: '基础镜像' },
        { n: 'COPY package.json', d: '依赖清单' },
        { n: 'RUN npm install', d: '安装依赖（重）' },
        { n: 'COPY . .', d: '拷贝源码' },
        { n: 'CMD npm start', d: '启动命令' }
    ];
    function row(l, i) {
        return `<div class="il-l il-l${i}" style="display:flex;justify-content:space-between;background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:6px 10px;font-family:var(--mono);font-size:10px;color:var(--text-muted)"><span>层${i + 1} · ${l.n}</span><span class="il-s${i}" style="font-size:9px">—</span></div>`;
    }
    function animate() {
        box.innerHTML = layers.map(row).join('');
        const cacheHit = [true, true, true, false, false];
        ms_run(layers.map((l, i) => () => {
            const node = container.querySelector('.il-l' + i);
            const s = container.querySelector('.il-s' + i);
            if (cacheHit[i]) {
                node.style.borderColor = 'var(--green)'; node.style.color = 'var(--green)'; node.style.background = 'rgba(34,197,94,.08)';
                if (s) { s.textContent = '✓ 缓存命中'; s.style.color = 'var(--green)'; }
                ms_say(container, `层${i + 1}「${l.n}」输入没变 → <b style="color:var(--green)">命中缓存</b>，秒过`);
            } else {
                node.style.borderColor = 'var(--yellow)'; node.style.color = 'var(--yellow)'; node.style.background = 'rgba(234,179,8,.1)';
                if (s) { s.textContent = '⟳ 重建'; s.style.color = 'var(--yellow)'; }
                ms_say(container, `层${i + 1}「${l.n}」：源码变了，从这层起<b style="color:var(--yellow)">必须重建</b>，上面的层也跟着重建`);
            }
            ms_flash(node);
        }).concat([() => ms_say(container, '✅ 把不常变的 RUN npm install 放在 COPY . . 之前，改代码时依赖层命中缓存，重建只需几秒')]), 760);
    }
    ms_start(container, animate);
};

// ==================== 7. 期望状态调和 ====================
MiniSimulators.miniDesiredState = function (container) {
    container.innerHTML = ms_shell(
        '你只<b>声明期望</b>（replicas: 3），控制器持续对比<b>实际 vs 期望</b>：发现一个 Pod 挂了，就自动补一个，把系统<b>拉回</b>期望状态（自愈）。',
        `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-family:var(--mono);font-size:11px">
            <span style="color:var(--blue)">期望 replicas = 3</span>
            <span class="ds-actual" style="color:var(--green)">实际 = 3</span>
         </div>
         <div class="ds-pods" style="display:flex;gap:8px;justify-content:center;min-height:64px;align-items:center"></div>`,
        '点「重播」看一个 Pod 挂掉、控制器自动补回'
    );
    const actualEl = container.querySelector('.ds-actual');
    const box = container.querySelector('.ds-pods');
    function pod(i, state) {
        const c = state === 'down' ? 'var(--red)' : 'var(--green)';
        return `<div class="ds-p ds-p${i}" style="text-align:center;width:62px;background:rgba(255,255,255,.04);border:1px solid ${c};border-radius:8px;padding:8px;font-size:10px;color:${c}">🟢 Pod${i + 1}<br><span class="ds-ps${i}" style="font-size:8px">Running</span></div>`;
    }
    function animate() {
        box.innerHTML = [0, 1, 2].map(i => pod(i, 'up')).join('');
        actualEl.textContent = '实际 = 3'; actualEl.style.color = 'var(--green)';
        ms_run([
            () => { ms_say(container, '① 声明期望：Deployment 要求始终有 <b>3</b> 个 Pod 副本在跑'); },
            () => {
                const p = container.querySelector('.ds-p1');
                if (p) { p.style.borderColor = 'var(--red)'; p.style.color = 'var(--red)'; p.innerHTML = '💥 Pod2<br><span style="font-size:8px">Crashed</span>'; ms_flash(p); }
                actualEl.textContent = '实际 = 2 ⚠'; actualEl.style.color = 'var(--red)';
                ms_say(container, '② Pod2 崩溃！控制器检测到 <b style="color:var(--red)">实际(2) < 期望(3)</b>，状态不一致');
            },
            () => { const p = container.querySelector('.ds-p1'); if (p) { p.style.opacity = '.2'; } ms_say(container, '③ 控制器开始调和：销毁挂掉的 Pod，调度一个新副本…'); },
            () => {
                const p = container.querySelector('.ds-p1');
                if (p) { p.style.opacity = '1'; p.style.borderColor = 'var(--green)'; p.style.color = 'var(--green)'; p.innerHTML = '🟢 Pod2\'<br><span style="font-size:8px">Running</span>'; p.classList.add('bounce-in'); ms_flash(p); }
                actualEl.textContent = '实际 = 3'; actualEl.style.color = 'var(--green)';
                ms_say(container, '④ 新 Pod 起来，实际重新 = 期望(3)。这就是声明式 + 调和循环带来的<b style="color:var(--green)">自愈</b>');
            }
        ], 880);
    }
    ms_start(container, animate);
};
// ==================== 8. 虚拟 IP / 服务发现 ====================
MiniSimulators.miniVirtualIP = function (container) {
    container.innerHTML = ms_shell(
        '后端 Pod 的 IP 随重建不断变化。<b>Service</b> 提供一个<b>固定名字</b>（如 posts-srv），DNS 把它解析到当前<b>健康的</b> Pod IP——调用方永远只认名字。',
        `<div style="display:flex;align-items:center;gap:12px;min-height:104px">
            <div class="vip-caller" style="text-align:center;background:rgba(0,229,255,.12);border:1px solid var(--blue);border-radius:8px;padding:8px;font-size:10px;color:var(--blue)">调用方<br><span style="font-family:var(--mono)">http://posts-srv</span></div>
            <div class="vip-svc" style="text-align:center;background:rgba(168,85,247,.12);border:1px solid var(--purple);border-radius:8px;padding:8px;font-size:10px;color:var(--purple)">🧭 Service<br><span class="vip-dns" style="font-size:9px;color:var(--text-muted)">DNS → ?</span></div>
            <div style="flex:1;display:flex;flex-direction:column;gap:6px">
                <div class="vip-p vip-p0" style="display:flex;justify-content:space-between;background:rgba(0,0,0,.3);border:1px solid var(--green);border-radius:6px;padding:5px 8px;font-family:var(--mono);font-size:10px;color:var(--green)"><span>Pod A</span><span class="vip-ip0">10.0.0.5</span></div>
                <div class="vip-p vip-p1" style="display:flex;justify-content:space-between;background:rgba(0,0,0,.3);border:1px solid var(--green);border-radius:6px;padding:5px 8px;font-family:var(--mono);font-size:10px;color:var(--green)"><span>Pod B</span><span class="vip-ip1">10.0.0.6</span></div>
            </div>
         </div>`,
        '点「重播」看 Pod IP 变了，名字却不变、自动解析到健康 Pod'
    );
    const stage = container.querySelector('.mini-stage');
    const dns = container.querySelector('.vip-dns');
    const p0 = container.querySelector('.vip-p0'), p1 = container.querySelector('.vip-p1');
    function animate() {
        dns.textContent = 'DNS → ?'; dns.style.color = 'var(--text-muted)';
        p0.style.borderColor = 'var(--green)'; p0.style.color = 'var(--green)'; p0.querySelector('span:last-child').textContent = '10.0.0.5';
        p1.style.borderColor = 'var(--green)'; p1.style.color = 'var(--green)';
        ms_run([
            () => { ms_ball(stage, { label: '→', color: 'var(--blue)', dur: '0.8s', top: '40%' }); dns.textContent = 'DNS → 10.0.0.5'; dns.style.color = 'var(--green)'; ms_flash(container.querySelector('.vip-svc')); ms_say(container, '① 调用方只写固定名字 posts-srv，Service 经 DNS 解析到健康的 Pod A (10.0.0.5)'); },
            () => { p0.style.borderColor = 'var(--red)'; p0.style.color = 'var(--red)'; p0.querySelector('span:last-child').textContent = '✗ 已销毁'; ms_flash(p0); ms_say(container, '② Pod A 被重建/销毁，它的 IP <b style="color:var(--red)">作废</b>了——若硬编码 IP，调用方此刻就崩了'); },
            () => { dns.textContent = 'DNS → 10.0.0.6'; ms_flash(container.querySelector('.vip-svc')); ms_say(container, '③ Service 自动把名字重新解析到仍健康的 Pod B (10.0.0.6)'); },
            () => { ms_ball(stage, { label: '→', color: 'var(--blue)', dur: '0.8s', top: '60%' }); ms_flash(p1); ms_say(container, '④ 调用方那行 http://posts-srv <b style="color:var(--green)">一字没改</b>，请求顺利打到 Pod B。这就是稳定虚拟入口 + 服务发现'); }
        ], 880);
    }
    ms_start(container, animate);
};

// ==================== 9. 中间件管线 ====================
MiniSimulators.miniMiddleware = function (container) {
    container.innerHTML = ms_shell(
        '请求依次穿过一串<b>中间件</b>，每个可以处理 / 改写请求再 <b>next()</b> 放行；任一中间件也可<b>直接拦截</b>，后面的不再执行。',
        `<div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">POST /api/tickets（无登录态）</div>
         <div class="mw-chain" style="display:flex;flex-direction:column;gap:6px;min-height:80px"></div>`,
        '点「重播」看请求逐层穿过、在某层被拦截'
    );
    const box = container.querySelector('.mw-chain');
    const chain = [
        { n: 'cors()', act: 'pass', txt: '设置跨域头 → next()' },
        { n: 'json()', act: 'pass', txt: '解析请求体 → next()' },
        { n: 'requireAuth', act: 'block', txt: '未登录 → 抛 401，拦截！' },
        { n: '路由处理器', act: 'skip', txt: '未执行' }
    ];
    function animate() {
        box.innerHTML = chain.map((m, i) =>
            `<div class="mw-m mw-m${i}" style="display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.3);border-left:3px solid var(--text-muted);border-radius:0 6px 6px 0;padding:6px 10px;font-family:var(--mono);font-size:11px;color:var(--text-muted);opacity:.4"><span style="min-width:104px">⚙️ ${m.n}</span><span class="mw-r${i}">…</span></div>`
        ).join('');
        let blocked = false;
        ms_run(chain.map((m, i) => () => {
            const node = container.querySelector('.mw-m' + i);
            const r = container.querySelector('.mw-r' + i);
            if (!node) return;
            if (m.act === 'skip' || blocked) {
                node.style.opacity = '.3';
                if (r) r.innerHTML = '<span style="color:var(--text-muted)">⊘ 未执行（已被拦截）</span>';
                ms_say(container, `「${m.n}」被跳过：上游已拦截，管线提前结束`);
                return;
            }
            node.style.opacity = '1';
            if (m.act === 'pass') {
                node.style.borderLeftColor = 'var(--green)'; node.style.color = 'var(--green)';
                if (r) r.innerHTML = '<span style="color:var(--green)">✓ ' + m.txt + '</span>';
                ms_say(container, `「${m.n}」处理后调用 next()，把请求<b style="color:var(--green)">传给下一个</b>中间件`);
            } else {
                node.style.borderLeftColor = 'var(--red)'; node.style.color = 'var(--red)';
                if (r) r.innerHTML = '<span style="color:var(--red)">✗ ' + m.txt + '</span>';
                blocked = true;
                ms_say(container, `「${m.n}」<b style="color:var(--red)">拦截</b>：不调 next()，直接返回 401，请求到此为止`);
            }
            ms_flash(node);
        }), 880);
    }
    ms_start(container, animate);
};

// ==================== 10. TypeScript 类型检查 ====================
MiniSimulators.miniTypeCheck = function (container) {
    container.innerHTML = ms_shell(
        '用 <b>interface</b> 约束数据形状，TypeScript 在<b>编译期</b>就检查赋值是否合规：结构不符的代码直接<b>标红报错</b>，根本编译不过，bug 提前到运行前暴露。',
        `<div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);margin-bottom:8px">interface Ticket { title: string; price: number }</div>
         <div class="tc-rows" style="display:flex;flex-direction:column;gap:6px;min-height:78px"></div>`,
        '点「重播」看合法赋值通过、非法赋值编译期标红'
    );
    const box = container.querySelector('.tc-rows');
    const cases = [
        { code: 'const a: Ticket = { title:"VIP", price:99 }', ok: true, why: '字段与类型都匹配 → 编译通过' },
        { code: 'const b: Ticket = { title:"GA" }', ok: false, why: '缺少必填字段 price → 编译期报错' },
        { code: 'const c: Ticket = { title:"GA", price:"99" }', ok: false, why: 'price 应为 number，给了 string → 标红' }
    ];
    function animate() {
        box.innerHTML = '';
        ms_run(cases.map(c => () => {
            const row = document.createElement('div');
            row.className = 'data-in';
            const col = c.ok ? 'var(--green)' : 'var(--red)';
            row.style.cssText = `display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.3);border-left:3px solid ${col};border-radius:0 6px 6px 0;padding:6px 10px;font-family:var(--mono);font-size:10px`;
            row.innerHTML = `<span style="color:${col};font-weight:bold">${c.ok ? '✓' : '✗'}</span><span style="flex:1;color:${c.ok ? 'var(--text-dim)' : 'var(--red)'};${c.ok ? '' : 'text-decoration:wavy underline'}">${c.code}</span>`;
            box.appendChild(row);
            ms_say(container, `<b style="color:${col}">${c.ok ? '编译通过' : '编译报错'}</b>：${c.why}`);
        }).concat([() => ms_say(container, '✅ 类型检查把「结构不符」这类错误挡在编译期——上线前就发现，而非线上才崩')]), 900);
    }
    ms_start(container, animate);
};

// ==================== 11. 抽象类与继承 ====================
MiniSimulators.miniAbstractClass = function (container) {
    container.innerHTML = ms_shell(
        '抽象基类 <b>Listener</b> 固定通用流程（订阅、手动 ack），把变化点留成<b>抽象方法</b>（subject / onMessage）。子类只需实现这几处——这就是<b>模板方法</b>，消除样板代码。',
        `<div style="display:flex;gap:10px;min-height:104px">
            <div class="ac-base" style="flex:1;background:rgba(168,85,247,.1);border:1px solid var(--purple);border-radius:8px;padding:8px;font-family:var(--mono);font-size:10px;color:var(--purple)">abstract Listener<br><span style="color:var(--text-dim)">✓ subscribe()</span><br><span style="color:var(--text-dim)">✓ ack()</span><br><span class="ac-abs0" style="color:var(--text-muted)">◻ abstract subject</span><br><span class="ac-abs1" style="color:var(--text-muted)">◻ abstract onMessage()</span></div>
            <div style="display:flex;align-items:center;color:var(--text-muted)">▼ extends</div>
            <div class="ac-sub" style="flex:1;background:rgba(0,0,0,.3);border:1px dashed var(--text-muted);border-radius:8px;padding:8px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">class OrderCreatedListener<br><span class="ac-impl0" style="opacity:.3">subject = 'order:created'</span><br><span class="ac-impl1" style="opacity:.3">onMessage(d){ … }</span></div>
         </div>`,
        '点「重播」看子类只实现抽象方法、复用基类流程'
    );
    const base = container.querySelector('.ac-base');
    const sub = container.querySelector('.ac-sub');
    function animate() {
        sub.style.borderStyle = 'dashed'; sub.style.borderColor = 'var(--text-muted)'; sub.style.color = 'var(--text-muted)';
        container.querySelectorAll('.ac-impl0,.ac-impl1').forEach(e => e.style.opacity = '.3');
        container.querySelector('.ac-abs0').style.color = 'var(--text-muted)';
        container.querySelector('.ac-abs1').style.color = 'var(--text-muted)';
        ms_run([
            () => { ms_flash(base); ms_say(container, '① 基类 Listener 已写好通用流程：subscribe / 手动 ack 等，对所有监听器都一样'); },
            () => { container.querySelector('.ac-abs0').style.color = 'var(--yellow)'; container.querySelector('.ac-abs1').style.color = 'var(--yellow)'; ms_say(container, '② 基类把会变化的两处留成<b style="color:var(--yellow)">抽象方法</b>：subject 和 onMessage，强制子类实现'); },
            () => { sub.style.borderStyle = 'solid'; sub.style.borderColor = 'var(--green)'; sub.style.color = 'var(--green)'; container.querySelector('.ac-impl0').style.opacity = '1'; ms_flash(sub); ms_say(container, '③ 子类 OrderCreatedListener 只填 subject = "order:created"'); },
            () => { container.querySelector('.ac-impl1').style.opacity = '1'; ms_say(container, '④ 再实现 onMessage 写自己的业务。订阅、ack 全<b style="color:var(--green)">复用基类</b>——新建监听器只写这几行，告别复制粘贴'); }
        ], 880);
    }
    ms_start(container, animate);
};
// ==================== 12. 内存数据库测试 ====================
MiniSimulators.miniInMemoryDB = function (container) {
    container.innerHTML = ms_shell(
        '测试用<b>内存版数据库</b>，配 Jest 的 <b>beforeEach</b> 钩子：每条用例跑之前先<b>清空所有集合</b>，让每个测试都从干净状态开始，<b>互不污染</b>。',
        `<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
            <span style="font-size:10px;color:var(--text-muted)">内存 collection</span>
            <div class="db-cells" style="flex:1;display:flex;gap:5px;min-height:30px;align-items:center"></div>
         </div>
         <div class="db-tests" style="display:flex;flex-direction:column;gap:5px;min-height:60px"></div>`,
        '点「重播」看每条用例前清库、用例间互不污染'
    );
    const cells = container.querySelector('.db-cells');
    const tests = container.querySelector('.db-tests');
    function setDocs(arr, color) {
        cells.innerHTML = arr.length ? arr.map(d => `<span class="bounce-in" style="background:rgba(0,229,255,.15);border:1px solid ${color || 'var(--blue)'};border-radius:4px;padding:3px 8px;font-family:var(--mono);font-size:10px;color:${color || 'var(--blue)'}">${d}</span>`).join('') : '<span style="color:var(--text-muted);font-size:10px">（空）</span>';
    }
    function testRow(name) {
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.3);border-left:3px solid var(--text-muted);border-radius:0 6px 6px 0;padding:5px 10px;font-family:var(--mono);font-size:10px;color:var(--text-dim)';
        e.innerHTML = `<span class="dt-tag" style="color:var(--text-muted)">…</span><span>${name}</span>`;
        tests.appendChild(e);
        return e;
    }
    function animate() {
        cells.innerHTML = ''; tests.innerHTML = '';
        setDocs([]);
        ms_run([
            () => { setDocs([]); ms_say(container, '① beforeEach 触发：清空所有集合 → collection 为空'); },
            () => { const r = testRow('test A：注册用户 → 应 201'); r.querySelector('.dt-tag').innerHTML = '▶'; setDocs(['user:alice'], 'var(--green)'); ms_say(container, '② 用例 A 插入 user:alice 并断言。它只看到自己造的数据'); },
            () => { const r = tests.children[0]; if (r) { r.style.borderLeftColor = 'var(--green)'; r.querySelector('.dt-tag').innerHTML = '<span style="color:var(--green)">✓</span>'; } ms_say(container, '③ 用例 A 通过。若不清库，它留下的 alice 会污染下一条用例'); },
            () => { setDocs([]); ms_say(container, '④ beforeEach 再次触发：清空集合，alice 被清掉 → 又是干净状态'); },
            () => { const r = testRow('test B：重复邮箱 → 应 400'); r.querySelector('.dt-tag').innerHTML = '▶'; setDocs(['user:bob'], 'var(--yellow)'); ms_say(container, '⑤ 用例 B 在<b style="color:var(--green)">空库</b>上独立运行，完全看不到 alice'); },
            () => { const r = tests.children[1]; if (r) { r.style.borderLeftColor = 'var(--green)'; r.querySelector('.dt-tag').innerHTML = '<span style="color:var(--green)">✓</span>'; } ms_say(container, '⑥ 每条用例隔离、可重复、顺序无关——内存库 + beforeEach 清空是关键'); }
        ], 820);
    }
    ms_start(container, animate);
};

// ==================== 13. JWT 令牌 ====================
MiniSimulators.miniJWT = function (container) {
    container.innerHTML = ms_shell(
        'JWT 由 <b>header.payload.signature</b> 三段组成（用 . 分隔）。它<b>自包含</b>用户信息，各服务<b>用同一密钥独立验签</b>，无需共享会话存储。',
        `<div class="jwt-token" style="display:flex;gap:4px;font-family:var(--mono);font-size:10px;margin-bottom:10px;flex-wrap:wrap">
            <span class="jwt-h" style="background:rgba(0,229,255,.15);border:1px solid var(--blue);border-radius:4px;padding:3px 6px;color:var(--blue);opacity:.3">header</span>
            <span style="color:var(--text-muted)">.</span>
            <span class="jwt-p" style="background:rgba(168,85,247,.15);border:1px solid var(--purple);border-radius:4px;padding:3px 6px;color:var(--purple);opacity:.3">payload</span>
            <span style="color:var(--text-muted)">.</span>
            <span class="jwt-s" style="background:rgba(34,197,94,.15);border:1px solid var(--green);border-radius:4px;padding:3px 6px;color:var(--green);opacity:.3">signature</span>
         </div>
         <div style="display:flex;gap:6px;min-height:40px">
            <div class="jwt-svc jwt-v0" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:5px;font-size:10px;color:var(--text-muted)">auth 服务<br><span style="font-size:8px">签发</span></div>
            <div class="jwt-svc jwt-v1" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:5px;font-size:10px;color:var(--text-muted)">orders 服务<br><span style="font-size:8px">验签</span></div>
            <div class="jwt-svc jwt-v2" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:5px;font-size:10px;color:var(--text-muted)">tickets 服务<br><span style="font-size:8px">验签</span></div>
         </div>`,
        '点「重播」看三段拼成令牌、各服务独立验签'
    );
    const h = container.querySelector('.jwt-h'), p = container.querySelector('.jwt-p'), s = container.querySelector('.jwt-s');
    function animate() {
        [h, p, s].forEach(e => e.style.opacity = '.3');
        container.querySelectorAll('.jwt-svc').forEach(v => { v.style.borderColor = 'var(--text-muted)'; v.style.color = 'var(--text-muted)'; v.style.background = 'rgba(0,0,0,.3)'; });
        ms_run([
            () => { h.style.opacity = '1'; h.classList.add('bounce-in'); ms_flash(h); ms_say(container, '① <b style="color:var(--blue)">header</b>：声明算法与类型（如 alg:HS256）'); },
            () => { p.style.opacity = '1'; p.classList.remove('bounce-in'); void p.offsetWidth; p.classList.add('bounce-in'); ms_flash(p); ms_say(container, '② <b style="color:var(--purple)">payload</b>：装着用户信息（id、email），令牌自包含'); },
            () => { s.style.opacity = '1'; s.classList.add('bounce-in'); ms_flash(s); const v0 = container.querySelector('.jwt-v0'); if (v0) { v0.style.borderColor = 'var(--green)'; v0.style.color = 'var(--green)'; } ms_say(container, '③ auth 服务用密钥对前两段签名生成 <b style="color:var(--green)">signature</b>，三段拼成 JWT'); },
            () => {
                [1, 2].forEach(i => { const v = container.querySelector('.jwt-v' + i); if (v) { v.style.borderColor = 'var(--green)'; v.style.color = 'var(--green)'; v.style.background = 'rgba(34,197,94,.08)'; ms_flash(v); } });
                ms_say(container, '④ orders、tickets 服务拿<b>同一密钥</b>各自验签：签名对得上就信任 payload——<b style="color:var(--green)">无需查任何共享会话库</b>');
            }
        ], 860);
    }
    ms_start(container, animate);
};

// ==================== 14. 哈希与比对 ====================
MiniSimulators.miniHashCompare = function (container) {
    container.innerHTML = ms_shell(
        '密码绝不存明文：注册时把明文<b>单向哈希</b>后存哈希值（<b>不可逆</b>）。登录时把输入<b>再哈希一次</b>，与存储的哈希<b>比对</b>，相等即通过。',
        `<div style="display:flex;flex-direction:column;gap:8px;min-height:104px">
            <div style="display:flex;align-items:center;gap:8px">
                <span style="width:54px;font-size:10px;color:var(--text-muted)">注册</span>
                <span class="hc-plain" style="background:rgba(234,179,8,.12);border:1px solid var(--yellow);border-radius:6px;padding:4px 8px;font-family:var(--mono);font-size:10px;color:var(--yellow)">"pa55w0rd"</span>
                <span style="color:var(--text-muted)">— hash → </span>
                <span class="hc-stored" style="background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:4px 8px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">存：?</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px">
                <span style="width:54px;font-size:10px;color:var(--text-muted)">登录</span>
                <span class="hc-input" style="background:rgba(0,229,255,.12);border:1px solid var(--blue);border-radius:6px;padding:4px 8px;font-family:var(--mono);font-size:10px;color:var(--blue)">输入…</span>
                <span style="color:var(--text-muted)">— hash → </span>
                <span class="hc-recompute" style="background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:4px 8px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">?</span>
            </div>
            <div class="hc-cmp" style="text-align:center;font-size:11px;color:var(--text-muted);padding-top:4px">比对结果：…</div>
         </div>`,
        '点「重播」看存哈希、登录再哈希比对（明文从不出现）'
    );
    const stored = container.querySelector('.hc-stored');
    const input = container.querySelector('.hc-input');
    const recompute = container.querySelector('.hc-recompute');
    const cmp = container.querySelector('.hc-cmp');
    const HASH = 'a3f9c1…7b2e';
    function animate() {
        stored.textContent = '存：?'; stored.style.borderColor = 'var(--text-muted)'; stored.style.color = 'var(--text-muted)';
        input.textContent = '输入…'; recompute.textContent = '?'; recompute.style.borderColor = 'var(--text-muted)'; recompute.style.color = 'var(--text-muted)';
        cmp.textContent = '比对结果：…'; cmp.style.color = 'var(--text-muted)';
        ms_run([
            () => { stored.textContent = '存：' + HASH; stored.style.borderColor = 'var(--green)'; stored.style.color = 'var(--green)'; ms_flash(stored); ms_say(container, '① 注册：明文经单向哈希得 <b>' + HASH + '</b>，数据库<b style="color:var(--green)">只存这个</b>，明文丢弃且无法还原'); },
            () => { input.textContent = '"pa55w0rd"'; ms_flash(input); ms_say(container, '② 登录：用户提交密码。系统<b>不解密</b>存储值（也解不了），而是把输入也哈希一遍'); },
            () => { recompute.textContent = HASH; recompute.style.borderColor = 'var(--blue)'; recompute.style.color = 'var(--blue)'; ms_flash(recompute); ms_say(container, '③ 输入哈希后得到 <b>' + HASH + '</b>，准备与存储的哈希比对'); },
            () => { cmp.innerHTML = '比对结果：<b style="color:var(--green)">两个哈希相等 → 密码正确 ✓</b>'; cmp.style.color = 'var(--green)'; ms_say(container, '④ 哈希相等即验证通过。全程明文不落库、不可逆——即使库泄露也拿不到原始密码'); }
        ], 880);
    }
    ms_start(container, animate);
};

// ==================== 15. 乐观并发控制 ====================
MiniSimulators.miniOCC = function (container) {
    container.innerHTML = ms_shell(
        '记录带 <b>version</b> 字段。两个请求同时改它：更新时校验「我以为的 version」是否仍匹配，<b>匹配者成功并 version+1</b>，另一个因 version 已变而<b>失败、需重试</b>。',
        `<div class="occ-rec" style="text-align:center;background:rgba(168,85,247,.1);border:1px solid var(--purple);border-radius:8px;padding:8px;font-family:var(--mono);font-size:11px;color:var(--purple);margin-bottom:10px">📄 ticket#1 { price:10, <b class="occ-v">version:0</b> }</div>
         <div style="display:flex;gap:8px;min-height:64px">
            <div class="occ-r occ-r0" style="flex:1;background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:6px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">请求 A<br>expect v=0<br><span class="occ-s0" style="font-size:9px">…</span></div>
            <div class="occ-r occ-r1" style="flex:1;background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:6px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">请求 B<br>expect v=0<br><span class="occ-s1" style="font-size:9px">…</span></div>
         </div>`,
        '点「重播」看版本匹配者成功、另一个失败重试'
    );
    const vEl = container.querySelector('.occ-v');
    const r0 = container.querySelector('.occ-r0'), r1 = container.querySelector('.occ-r1');
    const s0 = container.querySelector('.occ-s0'), s1 = container.querySelector('.occ-s1');
    function animate() {
        vEl.textContent = 'version:0';
        [r0, r1].forEach(r => { r.style.borderColor = 'var(--text-muted)'; r.style.color = 'var(--text-muted)'; r.style.background = 'rgba(0,0,0,.3)'; });
        s0.textContent = '…'; s1.textContent = '…';
        ms_run([
            () => { ms_flash(r0); ms_flash(r1); ms_say(container, '① 请求 A、B 几乎同时读到 ticket#1，都看到 <b>version=0</b>，各自要改价格'); },
            () => { r0.style.borderColor = 'var(--green)'; r0.style.color = 'var(--green)'; r0.style.background = 'rgba(34,197,94,.08)'; vEl.textContent = 'version:1'; s0.innerHTML = '<span style="color:var(--green)">✓ 提交成功</span>'; ms_flash(container.querySelector('.occ-rec')); ms_say(container, '② A 先到：带的 version=0 与库中一致 → <b style="color:var(--green)">更新成功</b>，库里 version 自增为 1'); },
            () => { r1.style.borderColor = 'var(--red)'; r1.style.color = 'var(--red)'; r1.style.background = 'rgba(239,68,68,.1)'; s1.innerHTML = '<span style="color:var(--red)">✗ 版本冲突</span>'; ms_flash(r1); ms_say(container, '③ B 随后到：它带的 version=0，但库里已是 1 → <b style="color:var(--red)">不匹配，更新被拒</b>，避免覆盖 A 的修改'); },
            () => { s1.innerHTML = '<span style="color:var(--yellow)">↻ 重读 v=1 后重试</span>'; r1.style.borderColor = 'var(--yellow)'; r1.style.color = 'var(--yellow)'; ms_say(container, '④ B 重新读到最新 version=1，基于新数据重试。两并发写只有一个成功——这就是乐观并发控制'); }
        ], 900);
    }
    ms_start(container, animate);
};
// ==================== 16. 确认与重投 ====================
MiniSimulators.miniAckRedeliver = function (container) {
    container.innerHTML = ms_shell(
        '消息处理成功才发 <b>ack</b> 确认；若超时仍未 ack（如消费者崩了），消息队列会<b>自动重投</b>这条消息，保证「至少一次」投递，不丢事件。',
        `<div style="display:flex;align-items:center;gap:12px;min-height:96px">
            <div class="ar-q" style="text-align:center;background:rgba(168,85,247,.1);border:1px solid var(--purple);border-radius:8px;padding:8px;font-size:10px;color:var(--purple)">📨 NATS 队列<br><span class="ar-qs" style="font-size:9px;color:var(--text-muted)">持有 msg#7</span></div>
            <div class="ar-link" style="flex:1;text-align:center;font-size:10px;color:var(--text-muted)">— 投递 →</div>
            <div class="ar-worker" style="text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:8px;padding:8px;font-size:10px;color:var(--text-muted)">👷 消费者<br><span class="ar-ws" style="font-size:9px">空闲</span></div>
         </div>`,
        '点「重播」看首次处理失败未 ack → 超时重投 → 成功 ack'
    );
    const stage = container.querySelector('.mini-stage');
    const qs = container.querySelector('.ar-qs');
    const worker = container.querySelector('.ar-worker');
    const ws = container.querySelector('.ar-ws');
    function animate() {
        qs.textContent = '持有 msg#7'; qs.style.color = 'var(--text-muted)';
        worker.style.borderColor = 'var(--text-muted)'; worker.style.color = 'var(--text-muted)'; worker.style.background = 'rgba(0,0,0,.3)';
        ws.textContent = '空闲';
        ms_run([
            () => { ms_ball(stage, { label: '7', color: 'var(--purple)', dur: '0.8s', top: '45%' }); qs.textContent = '已投递，等 ack…'; qs.style.color = 'var(--yellow)'; ws.textContent = '处理中…'; worker.style.borderColor = 'var(--yellow)'; worker.style.color = 'var(--yellow)'; ms_flash(worker); ms_say(container, '① 队列把 msg#7 投给消费者，并<b>保留副本</b>，等待 ack'); },
            () => { worker.style.borderColor = 'var(--red)'; worker.style.color = 'var(--red)'; worker.style.background = 'rgba(239,68,68,.1)'; ws.textContent = '💥 崩溃，未 ack'; ms_flash(worker); ms_say(container, '② 消费者处理途中崩溃，<b style="color:var(--red)">没发出 ack</b>——但消息没丢，副本还在队列里'); },
            () => { qs.textContent = '⏰ ack 超时！'; qs.style.color = 'var(--red)'; ms_flash(container.querySelector('.ar-q')); ms_say(container, '③ 等待超时仍没等到 ack，队列判定投递失败，准备<b style="color:var(--yellow)">重投</b>'); },
            () => { ms_ball(stage, { label: '7', color: 'var(--yellow)', dur: '0.8s', top: '55%' }); worker.style.borderColor = 'var(--yellow)'; worker.style.color = 'var(--yellow)'; worker.style.background = 'rgba(234,179,8,.08)'; ws.textContent = '重新处理中…'; qs.textContent = '重投 msg#7'; ms_say(container, '④ 队列把 msg#7 重投给（恢复的/另一个）消费者，再处理一次'); },
            () => { worker.style.borderColor = 'var(--green)'; worker.style.color = 'var(--green)'; worker.style.background = 'rgba(34,197,94,.08)'; ws.textContent = '✓ 完成并 ack'; ms_ball(stage, { label: '✓', color: 'var(--green)', dur: '0.8s', top: '45%' }); qs.textContent = '收到 ack，移除'; qs.style.color = 'var(--green)'; ms_say(container, '⑤ 这次处理成功并发出 <b style="color:var(--green)">ack</b>，队列才删除消息。至少一次投递，绝不静默丢事件'); }
        ], 880);
    }
    ms_start(container, animate);
};

// ==================== 17. 延时队列 ====================
MiniSimulators.miniDelayQueue = function (container) {
    container.innerHTML = ms_shell(
        'job 带 <b>delay</b> 入队，队列<b>保管</b>到指定时间才让它「成熟」出队给 worker 处理。比裸 setTimeout 可靠（重启不丢），用于订单超时取消等场景。',
        `<div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">
            <span>⏱ 时钟</span><span class="dq-clock" style="color:var(--blue)">t = 0s</span>
         </div>
         <div class="dq-jobs" style="display:flex;flex-direction:column;gap:5px;min-height:70px"></div>
         <div class="dq-worker" style="margin-top:6px;text-align:center;font-family:var(--mono);font-size:10px;color:var(--text-muted)">👷 worker：空闲</div>`,
        '点「重播」看时钟推进、job 到点才成熟出队'
    );
    const clock = container.querySelector('.dq-clock');
    const box = container.querySelector('.dq-jobs');
    const workerEl = container.querySelector('.dq-worker');
    const jobs = [
        { n: 'cancelOrder#A', delay: 1 },
        { n: 'cancelOrder#B', delay: 3 }
    ];
    function animate() {
        box.innerHTML = jobs.map((j, i) =>
            `<div class="dq-j dq-j${i}" style="display:flex;justify-content:space-between;background:rgba(0,0,0,.3);border:1px solid var(--text-muted);border-radius:6px;padding:6px 10px;font-family:var(--mono);font-size:10px;color:var(--text-muted)"><span>📦 ${j.n}</span><span class="dq-js${i}">delay ${j.delay}s · 等待</span></div>`
        ).join('');
        clock.textContent = 't = 0s'; workerEl.textContent = '👷 worker：空闲'; workerEl.style.color = 'var(--text-muted)';
        const ticks = [0, 1, 2, 3];
        ms_run(ticks.map(t => () => {
            clock.textContent = 't = ' + t + 's';
            jobs.forEach((j, i) => {
                const node = container.querySelector('.dq-j' + i);
                const s = container.querySelector('.dq-js' + i);
                if (!node) return;
                if (t >= j.delay && !node.dataset.done) {
                    node.dataset.done = '1';
                    node.style.borderColor = 'var(--green)'; node.style.color = 'var(--green)'; node.style.background = 'rgba(34,197,94,.08)';
                    if (s) s.textContent = '✓ 成熟出队';
                    ms_flash(node);
                    workerEl.innerHTML = '👷 worker：处理 <b style="color:var(--green)">' + j.n + '</b>';
                    workerEl.style.color = 'var(--green)';
                }
            });
            if (t === 0) ms_say(container, '① 两个 job 带不同 delay 入队（1s / 3s），此刻都<b>未成熟</b>，worker 取不到');
            else ms_say(container, `时钟到 <b>${t}s</b>：delay ≤ ${t}s 的 job 成熟出队、交给 worker；其余继续被队列保管`);
        }).concat([() => ms_say(container, '② 全程由队列按时间精确放行，且 job 持久化——服务重启也不会像 setTimeout 那样丢失定时')]), 900);
    }
    ms_start(container, animate);
};

// ==================== 18. 有限状态机 ====================
MiniSimulators.miniFSM = function (container) {
    container.innerHTML = ms_shell(
        '订单在<b>有限个状态</b>间按<b>事件</b>迁移，任一时刻只处于<b>一个</b>状态。从 created 出发，按事件走向 cancelled 或 complete，非法迁移被拒绝。',
        `<div class="fsm-states" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-height:64px"></div>`,
        '点「重播」看订单状态按事件依次迁移'
    );
    const wrap = container.querySelector('.fsm-states');
    const flow = [
        { s: 'created', ev: '', c: 'var(--blue)' },
        { s: 'awaiting:payment', ev: '锁票成功', c: 'var(--yellow)' },
        { s: 'complete', ev: 'payment:success', c: 'var(--green)' }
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
                ? `初始状态：<b style="color:${f.c}">${f.s}</b>（订单刚创建，已锁票）`
                : `事件「${f.ev}」触发迁移 → <b style="color:${f.c}">${f.s}</b>`);
        }).concat([() => ms_say(container, '✅ 状态机让流转清晰可控：只有定义好的事件能触发迁移，比如已 complete 的订单不会再被 cancel')]), 880);
    }
    ms_start(container, animate);
};

// ==================== 导出 ====================
if (typeof window !== 'undefined') { window.MiniSimulators = MiniSimulators; }
