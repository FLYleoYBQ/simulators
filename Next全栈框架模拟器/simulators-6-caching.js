/**
 * 模块六 · Next.js 缓存机制 —— 主面板模拟器（重点动画模块）
 *
 * 对应课程章节：07（四种缓存类型 / 请求记忆化 / 数据缓存 / 全路由缓存 / 按需失效）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染动画。
 *
 * 设计主线：用「缓存盒子 + HIT/MISS 状态高亮 + 请求流箭头 + 时间轴」表达缓存「机制」，
 *           而非装饰性飞行小球。直观呈现 Next.js 缓存标准：
 *           Request Memoization（请求记忆化）、Data Cache（数据缓存）、
 *           Full Route Cache（全路由缓存）、Router Cache（路由器缓存），
 *           以及 fetch 的 cache/next.revalidate/tags、React cache()、
 *           revalidatePath / revalidateTag。
 *
 * 约定：
 *   - 所有定时器使用 State.setTimeout（禁止裸 setTimeout）
 *   - 所有 DOM 访问用 if ($('xxx')) 防御
 *   - 每步配 explain + 改 DOM + codeHL，结尾 State.setRunning(mod, false)
 *   - 配色统一用 CSS 变量：var(--blue/green/yellow/purple/pink/text/text-dim/text-muted/border)
 */

// 公共助手 spd / viz / setMetrics / codeHL / pendingSim 定义在 simulators-common.js（先加载）
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

/* ---------- 模块私有：缓存盒子 / 状态徽章 / 状态条 / 请求流箭头 助手 ---------- */

// 缓存状态语义配色（与 DSA 配色风格一致，语义化、全模块统一）
var CACHE_STATE = {
    idle:    { bg: 'rgba(0,0,0,.30)',     fg: 'var(--text-muted)', bd: 'var(--border)' }, // 待命
    check:   { bg: 'rgba(168,85,247,.18)', fg: 'var(--purple)',    bd: 'var(--purple)' }, // 正在查缓存
    hit:     { bg: 'rgba(34,197,94,.18)',  fg: 'var(--green)',     bd: 'var(--green)' },  // 命中
    miss:    { bg: 'rgba(234,179,8,.18)',  fg: 'var(--yellow)',    bd: 'var(--yellow)' }, // 未命中
    store:   { bg: 'rgba(0,229,255,.18)',  fg: 'var(--blue)',      bd: 'var(--blue)' },   // 写入缓存
    stale:   { bg: 'rgba(236,72,153,.20)', fg: 'var(--pink)',      bd: 'var(--pink)' }    // 失效/过期
};

// 渲染一个缓存盒子 -> HTML 字符串。内部含一个状态徽章 #{id}-badge。
// id：盒子元素 id；title：标题；sub：副标题（作用域/说明）；accent：标题强调色。
function cacheBox(id, title, sub, accent) {
    return '<div id="' + id + '" style="flex:1;min-width:120px;display:flex;flex-direction:column;'
        + 'border:1px solid var(--border);border-radius:8px;overflow:hidden;transition:all .3s">'
        + '<div style="background:rgba(0,0,0,.25);color:' + (accent || 'var(--text)')
        + ';text-align:center;padding:6px;font-size:12px;font-weight:bold">' + title + '</div>'
        + '<div style="font-size:10px;color:var(--text-muted);text-align:center;padding:3px 4px;min-height:26px">' + sub + '</div>'
        + '<div style="text-align:center;padding:6px">'
        + '<span id="' + id + '-badge" style="display:inline-block;border:1px solid var(--border);'
        + 'border-radius:10px;padding:2px 10px;font-size:11px;font-family:var(--mono);'
        + 'background:rgba(0,0,0,.3);color:var(--text-muted)">待命</span>'
        + '</div></div>';
}

// 设置某个缓存盒子的状态徽章（state 取 CACHE_STATE 的键），并联动盒子边框色。
function cacheBadge(boxId, state, label) {
    var c = CACHE_STATE[state] || CACHE_STATE.idle;
    var badge = document.getElementById(boxId + '-badge');
    if (badge) {
        badge.textContent = label;
        badge.style.background = c.bg;
        badge.style.color = c.fg;
        badge.style.borderColor = c.bd;
    }
    var box = document.getElementById(boxId);
    if (box) box.style.borderColor = c.bd;
}

// 更新底部状态条（每个 viz 都包含一个 #cache-status）。
function cacheStatus(text) {
    var el = document.getElementById('cache-status');
    if (el) el.textContent = text;
}

// 让一个「请求流箭头」元素点亮（改成强调色），表达请求流向。
function flowOn(id, color) {
    var el = document.getElementById(id);
    if (el) { el.style.color = color || 'var(--blue)'; el.classList.add('node-flash'); }
}

// ==================== 1. 四种缓存类型总览 ====================
Simulators.cacheOverview = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== Next.js 四种缓存类型总览 =====', 'info');
    explain('一次请求会依次穿过四层缓存，任意一层命中（HIT）即可提前返回、省去后续工作。', 'info');
    setMetrics('0', '4 层', 'HIT/MISS');

    // 按「请求处理阶段」从上到下分层：客户端路由器缓存 → 服务端三层 → 数据源
    viz(`
        <div style="padding:10px">
            <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:8px">请求自上而下穿过四层缓存（命中即短路返回）</div>
            <div style="display:flex;flex-direction:column;gap:7px">
                <div style="display:flex;align-items:center;gap:8px">
                    <div style="width:64px;font-size:10px;color:var(--blue);text-align:right">客户端</div>
                    ${cacheBox('ov-l1', '④ 路由器缓存 Router Cache', '浏览器内存 · 加速客户端导航', 'var(--blue)')}
                </div>
                <div id="ov-arr1" style="text-align:center;color:var(--text-muted);font-size:14px">↓ 未命中则请求服务端 ↓</div>
                <div style="display:flex;align-items:center;gap:8px">
                    <div style="width:64px;font-size:10px;color:var(--purple);text-align:right">服务端</div>
                    ${cacheBox('ov-l2', '③ 全路由缓存 Full Route Cache', '缓存整页 HTML + RSC Payload', 'var(--purple)')}
                </div>
                <div id="ov-arr2" style="text-align:center;color:var(--text-muted);font-size:14px">↓ 需重新渲染则取数 ↓</div>
                <div style="display:flex;align-items:center;gap:8px">
                    <div style="width:64px;font-size:10px;color:var(--purple);text-align:right">服务端</div>
                    ${cacheBox('ov-l3', '② 数据缓存 Data Cache', 'fetch 结果跨请求持久复用', 'var(--purple)')}
                </div>
                <div id="ov-arr3" style="text-align:center;color:var(--text-muted);font-size:14px">↓ 渲染内重复请求去重 ↓</div>
                <div style="display:flex;align-items:center;gap:8px">
                    <div style="width:64px;font-size:10px;color:var(--purple);text-align:right">服务端</div>
                    ${cacheBox('ov-l4', '① 请求记忆化 Request Memoization', '单次渲染内相同请求去重', 'var(--purple)')}
                </div>
                <div id="ov-arr4" style="text-align:center;color:var(--text-muted);font-size:14px">↓ 全部未命中才真正访问 ↓</div>
                <div style="display:flex;align-items:center;gap:8px">
                    <div style="width:64px;font-size:10px;color:var(--green);text-align:right">数据源</div>
                    <div id="ov-src" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;font-size:12px;color:var(--text-dim);transition:all .3s">🗄️ 数据库 / 外部 API（最慢、最耗资源）</div>
                </div>
            </div>
            <div id="cache-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备开始…</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 浏览器发起导航：先查「路由器缓存」（客户端内存中的 RSC Payload）。', 'info');
        codeHL([17, 18]);
        cacheBadge('ov-l1', 'check', '查询中…');
        cacheStatus('客户端：先查路由器缓存（最靠近用户、最快）');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 客户端未命中 → 请求进入服务端，先查「全路由缓存」（整页 HTML/RSC）。', 'info');
        codeHL([13, 14, 15]);
        cacheBadge('ov-l1', 'miss', 'MISS');
        flowOn('ov-arr1', 'var(--blue)');
        cacheBadge('ov-l2', 'check', '查询中…');
        cacheStatus('服务端：客户端未命中，改查全路由缓存');
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 若需重新渲染页面，渲染中的 fetch 会先查「数据缓存」（跨请求持久）。', 'info');
        codeHL([9, 10, 11]);
        cacheBadge('ov-l2', 'miss', 'MISS');
        flowOn('ov-arr2', 'var(--purple)');
        cacheBadge('ov-l3', 'check', '查询中…');
        cacheStatus('服务端：页面需重渲染 → 查数据缓存');
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 同一次渲染内对相同请求，先经「请求记忆化」去重，避免重复发出。', 'info');
        codeHL([4, 5, 6, 7]);
        cacheBadge('ov-l3', 'miss', 'MISS');
        flowOn('ov-arr3', 'var(--purple)');
        cacheBadge('ov-l4', 'check', '去重中…');
        cacheStatus('服务端：渲染内重复请求由请求记忆化去重');
        setMetrics('4');
    }, spd(3800));

    State.setTimeout(() => {
        explain('⑤ 四层全部未命中，才真正访问数据源（最慢的一步终于发生）。', 'warn');
        cacheBadge('ov-l4', 'miss', 'MISS');
        flowOn('ov-arr4', 'var(--green)');
        if ($('ov-src')) {
            $('ov-src').style.borderColor = 'var(--green)';
            $('ov-src').style.color = 'var(--green)';
            $('ov-src').classList.add('bounce-in');
        }
        cacheStatus('数据源：全部未命中 → 真正查询（开销最大）');
        setMetrics('5');
    }, spd(4900));

    State.setTimeout(() => {
        explain('✓ 记住分层：前三层（记忆化/数据缓存/全路由缓存）在服务端，路由器缓存在客户端。', 'success');
        cacheStatus('✓ 演示完成：四层缓存，HIT 即短路、MISS 才下沉');
        State.setRunning(mod, false);
    }, spd(6000));
};

// ==================== 2. 请求记忆化 Request Memoization ====================
Simulators.requestMemo = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 请求记忆化 Request Memoization =====', 'info');
    explain('同一次渲染中，相同配置的 fetch 只真正发出一次，其余调用复用结果（去重）。', 'info');
    setMetrics('0', '调用 0 / 真发 0', '单次渲染');

    // 左：单次渲染中的多个组件；中：记忆化表；右：数据源
    viz(`
        <div style="padding:10px">
            <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px">单次渲染：3 个组件都请求 getUser(1)，底层只真正请求一次</div>
            <div style="display:flex;gap:10px;align-items:stretch;min-height:210px">
                <div style="flex:1.1;display:flex;flex-direction:column;border:1px solid var(--purple);border-radius:8px;overflow:hidden">
                    <div style="background:rgba(168,85,247,.16);color:var(--purple);text-align:center;padding:6px;font-size:12px">🖥️ 一次服务器渲染</div>
                    <div id="rm-calls" style="flex:1;padding:8px;display:flex;flex-direction:column;gap:6px"></div>
                </div>
                <div style="width:150px;display:flex;flex-direction:column;border:1px solid var(--blue);border-radius:8px;overflow:hidden">
                    <div style="background:rgba(0,229,255,.14);color:var(--blue);text-align:center;padding:6px;font-size:12px">🧠 记忆化表</div>
                    <div id="rm-memo" style="flex:1;padding:8px;font-size:11px;font-family:var(--mono);color:var(--text-dim);display:flex;flex-direction:column;gap:6px;justify-content:center;text-align:center">（空）</div>
                </div>
                <div style="width:110px;display:flex;flex-direction:column;border:1px solid var(--border);border-radius:8px;overflow:hidden">
                    <div style="background:rgba(34,197,94,.14);color:var(--green);text-align:center;padding:6px;font-size:12px">🗄️ 数据源</div>
                    <div id="rm-net" style="flex:1;padding:8px;font-size:11px;color:var(--text-muted);display:flex;align-items:center;justify-content:center;text-align:center">等待请求</div>
                </div>
            </div>
            <div id="cache-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备开始…</div>
        </div>
    `);

    // 往渲染区追加一次「组件调用」卡片
    const addCall = (who, badge, color) => {
        if (!$('rm-calls')) return;
        const el = document.createElement('div');
        el.className = 'data-in';
        el.style.cssText = 'background:rgba(0,0,0,.28);border-left:3px solid ' + color
            + ';border-radius:0 6px 6px 0;padding:7px 9px;font-size:11px;color:var(--text);font-family:var(--mono);display:flex;justify-content:space-between;align-items:center';
        el.innerHTML = '<span>' + who + ' → getUser(1)</span><span style="color:' + color + '">' + badge + '</span>';
        $('rm-calls').appendChild(el);
    };

    State.setTimeout(() => {
        explain('① 渲染开始。Layout 第一个调用 getUser(1)：记忆化表里没有这个 key（MISS）。', 'info');
        codeHL([11, 12, 13]);
        addCall('Layout', 'MISS → 真正请求', 'var(--yellow)');
        cacheStatus('调用 #1：记忆化表无记录 → 需真正请求');
        setMetrics('1', '调用 1 / 真发 0');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 真正向数据源发出唯一一次请求，并把结果以「URL+选项」为 key 存入记忆化表。', 'info');
        codeHL([5, 6, 7]);
        if ($('rm-net')) { $('rm-net').textContent = '✓ 收到 1 次请求'; $('rm-net').style.color = 'var(--green)'; }
        if ($('rm-memo')) {
            $('rm-memo').innerHTML = '<div class="bounce-in" style="background:rgba(34,197,94,.18);border:1px solid var(--green);border-radius:6px;padding:6px;color:var(--green)">/users/1<br>→ {id:1,…}</div>';
        }
        cacheStatus('数据源：仅此一次真正请求，结果写入记忆化表');
        setMetrics('2', '调用 1 / 真发 1');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ Page 也调用 getUser(1)：相同 key 命中记忆化表（HIT），直接返回、不再发请求。', 'success');
        codeHL(13);
        addCall('Page', 'HIT 复用', 'var(--green)');
        cacheStatus('调用 #2：命中记忆化 → 复用结果，不发请求');
        setMetrics('3', '调用 2 / 真发 1');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ Sidebar 第三次调用 getUser(1)：同样 HIT。三次调用，数据源只被打扰一次。', 'success');
        addCall('Sidebar', 'HIT 复用', 'var(--green)');
        cacheStatus('调用 #3：再次命中 → 3 次调用仅 1 次真实请求');
        setMetrics('4', '调用 3 / 真发 1');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ 对「非 fetch」的自定义数据源（如数据库），用 React 的 cache() 函数实现同样的去重。', 'info');
        codeHL([17, 18]);
        if ($('rm-memo')) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = 'background:rgba(0,229,255,.14);border:1px solid var(--blue);border-radius:6px;padding:6px;color:var(--blue)';
            e.innerHTML = 'cache(db查询)<br>同参去重';
            $('rm-memo').appendChild(e);
        }
        cacheStatus('自定义数据源：用 React cache() 手动记忆化');
        setMetrics('5', '调用 3 / 真发 1');
    }, spd(5100));

    State.setTimeout(() => {
        explain('✓ 记忆化只存活于「单次渲染」，渲染结束即丢弃，不跨请求——这是它与数据缓存的关键区别。', 'success');
        codeHL(23);
        cacheStatus('✓ 演示完成：渲染内去重，渲染结束即清空');
        State.setRunning(mod, false);
    }, spd(6200));
};

// ==================== 3. 数据缓存 Data Cache & 设置 ====================
Simulators.dataCache = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 数据缓存 Data Cache & 设置 =====', 'info');
    explain('与记忆化不同，数据缓存「跨请求」持久保存 fetch 结果，目标是尽量不再访问数据源。', 'info');
    setMetrics('0', '3 次请求', 'force-cache');

    // 时间轴：三次先后到来的请求 + 一个持久的数据缓存盒子 + 数据源
    viz(`
        <div style="padding:10px">
            <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px">数据缓存跨请求持久：force-cache 命中、no-store 绕过、revalidate 定时过期</div>
            <div style="display:flex;gap:10px;align-items:stretch">
                <div style="flex:1;display:flex;flex-direction:column;gap:6px">
                    <div style="font-size:11px;color:var(--text-muted);text-align:center">⏱️ 请求时间轴（先后到来）</div>
                    <div id="dc-req1" style="border:1px solid var(--border);border-radius:6px;padding:8px;font-size:11px;font-family:var(--mono);color:var(--text-dim);transition:all .3s">请求 R1 · force-cache</div>
                    <div id="dc-req2" style="border:1px solid var(--border);border-radius:6px;padding:8px;font-size:11px;font-family:var(--mono);color:var(--text-dim);transition:all .3s">请求 R2 · force-cache</div>
                    <div id="dc-req3" style="border:1px solid var(--border);border-radius:6px;padding:8px;font-size:11px;font-family:var(--mono);color:var(--text-dim);transition:all .3s">请求 R3 · no-store</div>
                </div>
                <div style="width:160px;display:flex;flex-direction:column;gap:6px">
                    ${cacheBox('dc-cache', '💾 数据缓存 Data Cache', '跨请求持久 · 直到被重新验证', 'var(--blue)')}
                </div>
                <div style="width:120px;display:flex;flex-direction:column;border:1px solid var(--border);border-radius:8px;overflow:hidden">
                    <div style="background:rgba(34,197,94,.14);color:var(--green);text-align:center;padding:6px;font-size:12px">🗄️ 数据源</div>
                    <div id="dc-src" style="flex:1;padding:8px;font-size:11px;color:var(--text-muted);display:flex;align-items:center;justify-content:center;text-align:center">命中数据源 0 次</div>
                </div>
            </div>
            <div id="cache-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备开始…</div>
        </div>
    `);

    let srcHits = 0;
    const bumpSrc = () => { srcHits++; if ($('dc-src')) { $('dc-src').textContent = '命中数据源 ' + srcHits + ' 次'; $('dc-src').style.color = 'var(--green)'; } };
    const markReq = (id, text, color) => { if ($(id)) { $(id).textContent = text; $(id).style.borderColor = color; $(id).style.color = color; } };

    State.setTimeout(() => {
        explain('① 请求 R1 用 cache:\'force-cache\' 取数据：缓存为空（MISS），真正访问数据源。', 'info');
        codeHL([4, 5, 6]);
        cacheBadge('dc-cache', 'miss', 'MISS');
        markReq('dc-req1', 'R1 · MISS → 访问数据源', 'var(--yellow)');
        bumpSrc();
        cacheStatus('R1：force-cache 但缓存为空 → 访问数据源');
        setMetrics('1', 'R1', 'MISS');
    }, spd(500));

    State.setTimeout(() => {
        explain('② R1 拿到结果后写入数据缓存；该缓存「跨请求」存在，下次别的请求也能用。', 'info');
        codeHL([4, 5, 6]);
        cacheBadge('dc-cache', 'store', '已写入');
        markReq('dc-req1', 'R1 · 结果写入数据缓存', 'var(--blue)');
        cacheStatus('R1：结果写入数据缓存（持久保存）');
        setMetrics('2', 'R1', 'STORE');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 稍后到来的请求 R2（相同 force-cache 请求）直接命中数据缓存（HIT），不再访问数据源。', 'success');
        codeHL([4, 5, 6]);
        cacheBadge('dc-cache', 'hit', 'HIT');
        markReq('dc-req2', 'R2 · HIT → 复用缓存', 'var(--green)');
        cacheStatus('R2：命中数据缓存 → 数据源访问次数不变');
        setMetrics('3', 'R2', 'HIT');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 请求 R3 用 cache:\'no-store\'：明确「不缓存」，绕过数据缓存，每次都重新取最新数据。', 'warn');
        codeHL([9, 10, 11]);
        markReq('dc-req3', 'R3 · no-store → 绕过缓存', 'var(--pink)');
        bumpSrc();
        cacheStatus('R3：no-store 绕过数据缓存，直达数据源（最新）');
        setMetrics('4', 'R3', 'no-store');
    }, spd(3800));

    State.setTimeout(() => {
        explain('⑤ 若想兼顾速度与新鲜，用 next:{revalidate:N}：缓存最多有效 N 秒，过期后下次请求后台刷新。', 'info');
        codeHL([14, 15, 16]);
        cacheBadge('dc-cache', 'stale', 'N 秒后过期');
        cacheStatus('时间重验：revalidate 到期 → 标记过期，下次请求刷新');
        setMetrics('5', 'ISR', 'revalidate:N');
    }, spd(4900));

    State.setTimeout(() => {
        explain('✓ 数据缓存四种控制：force-cache（命中复用）、no-store（不缓存）、revalidate（定时）、tags（打标签便于失效）。', 'success');
        codeHL([19, 20, 21]);
        cacheStatus('✓ 演示完成：cache / no-store / revalidate / tags');
        State.setRunning(mod, false);
    }, spd(6000));
};

// ==================== 4. 全路由缓存 Full Route Cache ====================
Simulators.fullRouteCache = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 全路由缓存 Full Route Cache =====', 'info');
    explain('数据缓存存「数据」，全路由缓存更进一步：把整页的 HTML 与 RSC Payload 一起缓存。', 'info');
    setMetrics('0', 'build', '静态渲染');

    // 上：构建期静态渲染并缓存整页；中：两条生产请求命中；下：动态渲染会跳过
    viz(`
        <div style="padding:10px">
            <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px">构建期静态渲染整页 → 缓存 → 生产请求直接命中（动态渲染则跳过）</div>
            <div style="display:flex;gap:10px;align-items:stretch;min-height:120px">
                <div style="flex:1;display:flex;flex-direction:column;border:1px solid var(--purple);border-radius:8px;overflow:hidden">
                    <div style="background:rgba(168,85,247,.16);color:var(--purple);text-align:center;padding:6px;font-size:12px">🏗️ 构建期 next build</div>
                    <div id="fr-build" style="flex:1;padding:8px;display:flex;flex-direction:column;gap:6px;font-size:11px;font-family:var(--mono);color:var(--text-dim);justify-content:center"></div>
                </div>
                <div style="width:170px;display:flex;flex-direction:column;gap:6px">
                    ${cacheBox('fr-cache', '🗂️ 全路由缓存', '整页 HTML + RSC Payload', 'var(--blue)')}
                </div>
                <div style="flex:1;display:flex;flex-direction:column;border:1px solid var(--blue);border-radius:8px;overflow:hidden">
                    <div style="background:rgba(0,229,255,.14);color:var(--blue);text-align:center;padding:6px;font-size:12px">🌐 生产期请求</div>
                    <div id="fr-prod" style="flex:1;padding:8px;display:flex;flex-direction:column;gap:6px;font-size:11px;color:var(--text-dim);justify-content:center"></div>
                </div>
            </div>
            <div id="cache-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备开始…</div>
        </div>
    `);

    const addLine = (host, html, color) => {
        if (!$(host)) return;
        const el = document.createElement('div');
        el.className = 'data-in';
        el.style.cssText = 'border-left:3px solid ' + color + ';border-radius:0 6px 6px 0;padding:6px 8px;background:rgba(0,0,0,.25)';
        el.innerHTML = html;
        $(host).appendChild(el);
    };

    State.setTimeout(() => {
        explain('① 构建时，BlogPage 只用「可缓存的数据」、没有动态 API → 被判定为「静态渲染」。', 'info');
        codeHL([1, 2, 3]);
        addLine('fr-build', 'BlogPage：fetch 命中数据缓存<br><span style="color:var(--text-muted)">无 cookies/headers/no-store</span>', 'var(--purple)');
        cacheStatus('构建期：判定 BlogPage 可静态渲染');
        setMetrics('1', 'build', '静态');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 构建期就把这一页完整渲染成 HTML 与 RSC Payload，并整体存入全路由缓存。', 'info');
        codeHL([4, 5, 6]);
        addLine('fr-build', '渲染整页 → HTML + RSC Payload', 'var(--green)');
        cacheBadge('fr-cache', 'store', '已缓存整页');
        cacheStatus('构建期：整页产物写入全路由缓存');
        setMetrics('2', 'build', 'STORE');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 生产环境第一个用户访问 /blog：直接命中缓存的 HTML，无需在服务器重新渲染。', 'success');
        codeHL([7, 8]);
        cacheBadge('fr-cache', 'hit', 'HIT');
        addLine('fr-prod', '用户 A：GET /blog → HIT<br><span style="color:var(--green)">直接吐缓存 HTML（极快）</span>', 'var(--green)');
        cacheStatus('生产期：用户 A 命中全路由缓存（不重渲染）');
        setMetrics('3', 'req A', 'HIT');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 用户 B 再访问 /blog：同样命中、复用同一份产物。静态页因此「极速且省算力」。', 'success');
        codeHL([9, 10, 11]);
        addLine('fr-prod', '用户 B：GET /blog → HIT<br><span style="color:var(--green)">复用同一份缓存产物</span>', 'var(--green)');
        cacheStatus('生产期：用户 B 再次命中，复用整页产物');
        setMetrics('4', 'req B', 'HIT');
    }, spd(3900));

    State.setTimeout(() => {
        explain('⑤ 若页面用了 cookies()/headers()/no-store，或声明 dynamic=\'force-dynamic\'，则转为「动态渲染」，跳过全路由缓存、每次请求重新生成。', 'warn');
        codeHL([18, 19, 20, 21]);
        cacheBadge('fr-cache', 'stale', '动态则跳过');
        addLine('fr-prod', '若为动态渲染：<br><span style="color:var(--pink)">跳过缓存 · 每次请求重新渲染</span>', 'var(--pink)');
        cacheStatus('对比：动态渲染路由不进全路由缓存');
        setMetrics('5', 'dynamic', 'SKIP');
    }, spd(5000));

    State.setTimeout(() => {
        explain('✓ 全路由缓存只服务「静态渲染」的路由；它在「相关数据缓存被重新验证」时随之失效、重新生成。', 'success');
        cacheStatus('✓ 演示完成：静态整页命中，动态路由跳过');
        State.setRunning(mod, false);
    }, spd(6100));
};

// ==================== 5. 按需失效 revalidatePath / revalidateTag ====================
Simulators.onDemand = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 按需失效 revalidatePath / revalidateTag =====', 'info');
    explain('数据变更后，用 revalidatePath / revalidateTag 精准清掉相关缓存，下次请求重新生成。', 'info');
    setMetrics('0', 'mutate', 'invalidate');

    // 左：Server Action 变更数据；中：被失效的缓存（路径/标签）；右：下次请求重生成
    viz(`
        <div style="padding:10px">
            <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px">写数据 → 标记相关缓存过期 → 下一次请求重新获取并重渲染</div>
            <div style="display:flex;gap:10px;align-items:stretch;min-height:150px">
                <div style="flex:1;display:flex;flex-direction:column;border:1px solid var(--purple);border-radius:8px;overflow:hidden">
                    <div style="background:rgba(168,85,247,.16);color:var(--purple);text-align:center;padding:6px;font-size:12px">📨 Server Action</div>
                    <div id="od-action" style="flex:1;padding:8px;display:flex;flex-direction:column;gap:6px;font-size:11px;font-family:var(--mono);color:var(--text-dim);justify-content:center"></div>
                </div>
                <div style="flex:1.1;display:flex;flex-direction:column;gap:6px">
                    ${cacheBox('od-path', '/blog 全路由缓存', 'revalidatePath 目标', 'var(--blue)')}
                    ${cacheBox('od-tag', "tag: 'posts' 数据缓存", 'revalidateTag 目标', 'var(--blue)')}
                </div>
                <div style="flex:1;display:flex;flex-direction:column;border:1px solid var(--green);border-radius:8px;overflow:hidden">
                    <div style="background:rgba(34,197,94,.14);color:var(--green);text-align:center;padding:6px;font-size:12px">🔁 下一次请求</div>
                    <div id="od-next" style="flex:1;padding:8px;display:flex;flex-direction:column;gap:6px;font-size:11px;color:var(--text-dim);justify-content:center"></div>
                </div>
            </div>
            <div id="cache-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备开始…</div>
        </div>
    `);

    const addLine = (host, html, color) => {
        if (!$(host)) return;
        const el = document.createElement('div');
        el.className = 'data-in';
        el.style.cssText = 'border-left:3px solid ' + color + ';border-radius:0 6px 6px 0;padding:6px 8px;background:rgba(0,0,0,.25)';
        el.innerHTML = html;
        $(host).appendChild(el);
    };

    State.setTimeout(() => {
        explain('① 初始状态：/blog 的全路由缓存与 tag:\'posts\' 的数据缓存都处于「命中」状态。', 'info');
        codeHL([1, 2, 3]);
        cacheBadge('od-path', 'hit', 'HIT（旧）');
        cacheBadge('od-tag', 'hit', 'HIT（旧）');
        cacheStatus('初始：两份缓存都有效，服务的是旧数据');
        setMetrics('1', 'init', 'HIT');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 用户在 Server Action 里新增了一篇文章，数据源已经变化（缓存却还是旧的）。', 'info');
        codeHL([6, 7]);
        addLine('od-action', "addPost()：db.post.create()<br><span style='color:var(--green)'>✓ 新文章已写入数据库</span>", 'var(--green)');
        cacheStatus('变更：数据源已更新，但缓存仍是旧内容');
        setMetrics('2', 'mutate', 'STALE?');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 调用 revalidatePath(\'/blog\')：把该路径的全路由缓存（及其数据缓存）标记为过期。', 'warn');
        codeHL([9, 10]);
        addLine('od-action', "revalidatePath('/blog')", 'var(--pink)');
        cacheBadge('od-path', 'stale', '已失效');
        cacheStatus('失效：/blog 全路由缓存被标记过期');
        setMetrics('3', 'revalidatePath', 'STALE');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 调用 revalidateTag(\'posts\')：清除所有带该 tag 的 fetch 数据缓存（精准、跨页生效）。', 'warn');
        codeHL([12, 13, 14]);
        addLine('od-action', "revalidateTag('posts')", 'var(--pink)');
        cacheBadge('od-tag', 'stale', '已失效');
        cacheStatus('失效：tag=posts 的数据缓存被清除');
        setMetrics('4', 'revalidateTag', 'STALE');
    }, spd(3800));

    State.setTimeout(() => {
        explain('⑤ 失效不会立刻重建，而是「下一次请求」到来时才重新取数、重渲染，并把新结果写回缓存。', 'success');
        codeHL([16, 17]);
        cacheBadge('od-path', 'store', '重生成');
        cacheBadge('od-tag', 'store', '重写入');
        addLine('od-next', 'GET /blog：缓存已过期<br><span style="color:var(--green)">→ 重新取数 + 重渲染 + 写回缓存</span>', 'var(--green)');
        cacheStatus('下次请求：重新生成并写回缓存（显示新文章）');
        setMetrics('5', 'next req', 'REGEN');
    }, spd(4900));

    State.setTimeout(() => {
        explain('✓ 按需失效：revalidatePath 按路径、revalidateTag 按标签精准失效；也可在 Route Handler（如 webhook）中触发。', 'success');
        codeHL([20, 21, 22, 23]);
        cacheStatus('✓ 演示完成：按需失效 → 下次请求重生成');
        State.setRunning(mod, false);
    }, spd(6000));
};
