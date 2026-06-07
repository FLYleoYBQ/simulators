/**
 * 🔗 模块四 · 链表 —— 主面板模拟器
 *
 * 对应课程章节：11（单链表/有序/反转/合并/环检测/循环链表/双向链表/对比/经典题）、12（应用）。
 * 设计原则：让学习者「看见数据结构本身」——链表用「方块节点（data + next 两格）+ 箭头 →」表示，
 * 节点散开排列，尾节点 next 指向 ∅（NULL）。
 *   - 插入/删除：重点是「指针重新指向」（箭头改向/改目标），新节点高亮出现、被删节点变灰移除。
 *   - 遍历/查找：用高亮的「当前指针 p」沿节点逐个移动。
 *   - 反转：箭头逐个翻转方向。
 *   - 快慢指针（找中点/找环）：用两个不同颜色的指针标记以不同速度移动。
 * 状态配色语义（复用 DSA_STATE 语义色）：
 *   active=当前(蓝) / compare=比较(黄) / target=删除目标(粉) / newnode=新增(绿) / key=关键(紫) / muted=失活(灰)
 *
 * 公共助手见 simulators-common.js：DSA_STATE / viz / setMetrics / spd
 * 约定：
 *   - 定时器统一 State.setTimeout（禁止裸 setTimeout）
 *   - DOM 访问用 if ($('xxx')) 防御，自定义 id 加 ll- 前缀
 *   - 结尾必须 State.setRunning(mod, false)
 */

var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

/* ========================== 链表可视化助手（本模块私有，ll 前缀） ========================== */

// 节点状态配色（语义化，复用 DSA_STATE 语义色）
var LL_STATE = {
    'default': { bd: 'var(--border)',  fg: 'var(--text)',       ptr: 'var(--text-dim)' },
    active:    { bd: 'var(--blue)',    fg: 'var(--blue)',       ptr: 'var(--blue)' },    // 当前指针所在
    compare:   { bd: 'var(--yellow)',  fg: 'var(--yellow)',     ptr: 'var(--yellow)' },  // 正在比较
    target:    { bd: 'var(--pink)',    fg: 'var(--pink)',       ptr: 'var(--pink)' },    // 删除目标
    newnode:   { bd: 'var(--green)',   fg: 'var(--green)',      ptr: 'var(--green)' },   // 新增/已完成
    key:       { bd: 'var(--purple)',  fg: 'var(--purple)',     ptr: 'var(--purple)' },  // 关键/基准
    muted:     { bd: 'var(--border)',  fg: 'var(--text-muted)', ptr: 'var(--text-muted)' } // 失活/已删除
};

// 渲染单个节点单元（上=指针标签 / 中=方块[data|next] / 下=下标）
function llNodeUnit(prefix, i, data, state, tag, idxLabel) {
    var c = LL_STATE[state] || LL_STATE['default'];
    var tagHtml = tag || '&nbsp;';
    var idxHtml = (idxLabel === undefined || idxLabel === null) ? '&nbsp;' : idxLabel;
    return '<div style="display:flex;flex-direction:column;align-items:center;gap:4px">'
        + '<div id="' + prefix + '-tag-' + i + '" style="height:18px;font-family:var(--mono);font-size:11px;font-weight:bold;color:var(--blue);white-space:nowrap">' + tagHtml + '</div>'
        + '<div id="' + prefix + '-node-' + i + '" data-st="' + state + '" style="display:flex;border:2px solid ' + c.bd + ';border-radius:8px;overflow:hidden;transition:all .3s">'
        + '<div id="' + prefix + '-data-' + i + '" style="padding:9px 13px;font-family:var(--mono);font-size:15px;color:' + c.fg + '">' + data + '</div>'
        + '<div id="' + prefix + '-ptr-' + i + '" style="padding:9px 7px;background:rgba(0,0,0,.35);color:' + c.ptr + ';font-family:var(--mono);font-size:13px">●</div>'
        + '</div>'
        + '<div style="height:14px;font-size:10px;color:var(--text-muted)">' + idxHtml + '</div>'
        + '</div>';
}

// 渲染一个箭头单元（与节点方块垂直对齐）
function llArrowUnit(id, color, ch) {
    return '<div style="display:flex;flex-direction:column;align-items:center;gap:4px">'
        + '<div style="height:18px"></div>'
        + '<div id="' + id + '" style="font-size:22px;color:' + (color || 'var(--text-dim)') + ';transition:all .3s">' + (ch || '→') + '</div>'
        + '<div style="height:14px"></div>'
        + '</div>';
}

// 渲染 ∅（NULL）终止单元
function llNullUnit(prefix) {
    return '<div style="display:flex;flex-direction:column;align-items:center;gap:4px">'
        + '<div style="height:18px"></div>'
        + '<div id="' + prefix + '-null" style="font-size:18px;color:var(--text-muted);font-family:var(--mono)">∅</div>'
        + '<div style="height:14px"></div>'
        + '</div>';
}

/**
 * 渲染整条线性链表 HTML 字符串。
 * @param {string} prefix    id 前缀（须含 ll-）
 * @param {Array}  items     [{data, state, tag, idx}]
 * @param {object} opts      { end:'null'|'none', showIdx:bool }
 */
function llChainHTML(prefix, items, opts) {
    opts = opts || {};
    var parts = [];
    items.forEach(function(it, i) {
        var idx = (opts.showIdx !== false) ? i : null;
        parts.push(llNodeUnit(prefix, i, it.data, it.state || 'default', it.tag, (it.idx !== undefined ? it.idx : idx)));
        if (i < items.length - 1) {
            parts.push(llArrowUnit(prefix + '-arrow-' + i, 'var(--text-dim)', '→'));
        }
    });
    if (opts.end !== 'none') {
        parts.push(llArrowUnit(prefix + '-arrow-' + (items.length - 1), 'var(--text-dim)', '→'));
        parts.push(llNullUnit(prefix));
    }
    return '<div id="' + prefix + '-chain" style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;padding:10px 4px">' + parts.join('') + '</div>';
}

// 设置某节点的状态色
function llSetState(prefix, i, state) {
    var node = document.getElementById(prefix + '-node-' + i);
    if (!node) return;
    var c = LL_STATE[state] || LL_STATE['default'];
    node.style.borderColor = c.bd;
    node.setAttribute('data-st', state);
    var data = document.getElementById(prefix + '-data-' + i);
    if (data) data.style.color = c.fg;
    var ptr = document.getElementById(prefix + '-ptr-' + i);
    if (ptr) ptr.style.color = c.ptr;
}

// 设置某节点 data 显示值
function llSetData(prefix, i, val) {
    var el = document.getElementById(prefix + '-data-' + i);
    if (el) el.textContent = val;
}

// 设置某节点上方的指针标签（head / p / slow / fast 等）
function llSetTag(prefix, i, html, color) {
    var el = document.getElementById(prefix + '-tag-' + i);
    if (!el) return;
    el.innerHTML = html || '&nbsp;';
    if (color) el.style.color = color;
}

// 清空所有节点上方标签
function llClearTags(prefix, n) {
    for (var i = 0; i < n; i++) llSetTag(prefix, i, '&nbsp;');
}

// 设置箭头颜色 / 字符（用于改向、断开、重连）
function llSetArrow(id, color, ch) {
    var el = document.getElementById(id);
    if (!el) return;
    if (color) el.style.color = color;
    if (ch !== undefined) el.textContent = ch;
}

// 设置状态条文字（统一样式的 ll-...-status）
function llStatus(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
}

/* ==================== 1. 为何需要链表 ==================== */
Simulators.whyLinkedList = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 为何需要链表 =====', 'info');
    explain('数组在内存中连续存放、大小固定；满了要扩容就得「申请更大数组 + 整体拷贝」，代价高。', 'info');
    setMetrics('0', '-', '数组 vs 链表');

    const arr = [10, 20, 30, 40];
    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--blue);margin-bottom:6px">📦 数组：连续内存，容量固定为 4，现已满</div>
            <div id="ll-why-arr" style="display:flex;gap:4px;justify-content:center">
                ${arr.map((v, i) => `<div id="ll-why-c-${i}" style="min-width:42px;text-align:center;border:1px solid var(--blue);border-radius:6px;padding:10px 6px;font-family:var(--mono)">${v}</div>`).join('')}
            </div>
            <div style="text-align:center;font-size:18px;color:var(--text-muted);margin:14px 0 8px">⬇ 想再加一个元素？</div>
            <div style="font-size:12px;color:var(--green);margin-bottom:6px">🔗 链表：节点散落在堆各处，靠 next 指针串起来，按需增长</div>
            <div id="ll-why-wrap">${llChainHTML('ll-why', [{ data: 10 }, { data: 20 }, { data: 30 }], { showIdx: false })}</div>
            <div id="ll-why-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">对比两种线性表的扩展方式...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 数组已满：想再插一个元素，原地放不下，必须重新申请更大的连续内存。', 'warn');
        codeHL([11, 12]);
        for (let i = 0; i < arr.length; i++) { const el = $(`ll-why-c-${i}`); if (el) { el.style.background = 'rgba(236,72,153,.18)'; el.style.borderColor = 'var(--pink)'; } }
        llStatus('ll-why-status', '数组满 → 扩容要拷贝全部 n 个元素，O(n)');
        setMetrics('1', '需拷贝 4 个');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 链表不要求连续：每个节点单独 malloc，只用 next 指针记录下一个节点的地址。', 'info');
        codeHL([20, 22, 23]);
        llSetState('ll-why', 0, 'active');
        llSetState('ll-why', 1, 'active');
        llSetState('ll-why', 2, 'active');
        llStatus('ll-why-status', '链表节点分散在堆中，指针把它们连成一条逻辑链');
        setMetrics('2');
    }, spd(1900));

    State.setTimeout(() => {
        explain('③ 链表插入新节点：只需新 malloc 一个节点，改一两个指针即可，无需移动旧数据。', 'info');
        codeHL([24, 25, 26]);
        if ($('ll-why-wrap')) {
            $('ll-why-wrap').innerHTML = llChainHTML('ll-why', [
                { data: 10, state: 'active' }, { data: 20, state: 'active' }, { data: 30, state: 'active' }, { data: 40, state: 'newnode', tag: '新增' }
            ], { showIdx: false });
        }
        llStatus('ll-why-status', '新增节点 40：仅改指针，旧节点原地不动');
        setMetrics('3', '改 1 个指针');
    }, spd(3100));

    State.setTimeout(() => {
        explain('✓ 数组：随机访问快但大小固定、扩容贵；链表：动态增长、插删改指针，代价是放弃随机访问。', 'success');
        llStatus('ll-why-status', '✓ 大小不定的动态表，首选链表');
        State.setRunning(mod, false);
    }, spd(4300));
};

/* ==================== 2. 链表的概念与显示 ==================== */
Simulators.linkedListBasics = function(mod) {
    const { $, explain, State } = Utils;
    const data = [7, 14, 21, 28];

    explain('===== 链表的概念与显示 =====', 'info');
    explain('链表由节点组成，每个节点 = data（数据）+ next（指向下一节点的指针）。head 指向首节点。', 'info');
    setMetrics('0', '0 个节点', 'O(n) 遍历');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">节点结构：左格 data，右格 next 指针；尾节点 next = ∅</div>
            ${llChainHTML('ll-basic', data.map(d => ({ data: d })), { showIdx: false })}
            <div id="ll-basic-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">用指针 p 从 head 开始遍历显示...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① head 指针指向首节点。遍历从 head 开始，用临时指针 p 沿 next 逐个前进。', 'info');
        codeHL([6, 25]);
        llSetTag('ll-basic', 0, 'head', 'var(--purple)');
        llSetState('ll-basic', 0, 'key');
        llStatus('ll-basic-status', 'head → 首节点（data=7）');
        setMetrics('1');
    }, spd(700));

    // 遍历显示每个节点
    data.forEach((d, i) => {
        State.setTimeout(() => {
            if (i > 0) { llSetState('ll-basic', i - 1, 'muted'); llSetTag('ll-basic', i - 1, '&nbsp;'); }
            else { llSetState('ll-basic', 0, 'active'); }
            llSetState('ll-basic', i, 'active');
            llSetTag('ll-basic', i, 'p', 'var(--blue)');
            explain(`访问节点 ${i}：输出 data = ${d}，然后 p = p->next 移到下一个。`, 'info');
            codeHL([26, 27, 28]);
            llStatus('ll-basic-status', `p 在节点 ${i}：输出 ${d}`);
            setMetrics(String(i + 1), `${i + 1} 个节点`);
        }, spd(1500 + i * 850));
    });

    const after = 1500 + data.length * 850;

    State.setTimeout(() => {
        explain('② 当 p 走到尾节点的 next（即 ∅）时，循环结束，全部元素已显示。', 'info');
        codeHL([26, 29]);
        llSetState('ll-basic', data.length - 1, 'muted');
        llSetTag('ll-basic', data.length - 1, '&nbsp;');
        if ($('ll-basic-null')) $('ll-basic-null').style.color = 'var(--green)';
        llStatus('ll-basic-status', 'p = ∅，遍历结束');
    }, spd(after + 200));

    State.setTimeout(() => {
        explain('✓ 显示链表 = 从 head 出发，沿 next 走到 ∅，逐个输出 data，时间 O(n)。递归显示同理。', 'success');
        codeHL([34, 35, 36, 37]);
        for (let i = 0; i < data.length; i++) llSetState('ll-basic', i, 'newnode');
        llStatus('ll-basic-status', '✓ 节点 + next 指针 = 链表，遍历 O(n)');
        State.setRunning(mod, false);
    }, spd(after + 1300));
};

/* ==================== 3. 计数·求和·最大值 ==================== */
Simulators.llCountSumMax = function(mod) {
    const { $, explain, State } = Utils;
    const data = [12, 5, 23, 8, 16];

    explain('===== 计数·求和·最大值 =====', 'info');
    explain('这三种聚合都靠「一趟遍历」完成：边走边更新计数器 count、累加器 sum、最大值 max。', 'info');
    setMetrics('0', 'count=0 sum=0', 'O(n)');

    viz(`
        <div style="padding:14px">
            ${llChainHTML('ll-agg', data.map(d => ({ data: d })), { showIdx: false })}
            <div style="display:flex;gap:10px;justify-content:center;margin-top:14px;font-family:var(--mono);font-size:12px">
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:8px 12px">count = <span id="ll-agg-count" style="color:var(--blue)">0</span></div>
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:8px 12px">sum = <span id="ll-agg-sum" style="color:var(--green)">0</span></div>
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:8px 12px">max = <span id="ll-agg-max" style="color:var(--purple)">-∞</span></div>
            </div>
            <div id="ll-agg-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">指针 p 从 head 出发，逐节点更新三个变量...</div>
        </div>
    `);

    let count = 0, sum = 0, max = -Infinity;
    data.forEach((d, i) => {
        State.setTimeout(() => {
            if (i > 0) llSetState('ll-agg', i - 1, 'muted');
            llSetState('ll-agg', i, 'active');
            llSetTag('ll-agg', i, 'p', 'var(--blue)');
            if (i > 0) llSetTag('ll-agg', i - 1, '&nbsp;');
            count++; sum += d;
            const isNewMax = d > max;
            if (isNewMax) { max = d; llSetState('ll-agg', i, 'key'); }
            if ($('ll-agg-count')) $('ll-agg-count').textContent = count;
            if ($('ll-agg-sum')) $('ll-agg-sum').textContent = sum;
            if ($('ll-agg-max')) $('ll-agg-max').textContent = max;
            explain(`节点 ${i}（data=${d}）：count→${count}，sum→${sum}${isNewMax ? `，刷新 max→${max}` : `，max 仍为 ${max}`}。`, 'info');
            codeHL([8, 21, 29]);
            llStatus('ll-agg-status', `处理 ${d}：count=${count}, sum=${sum}, max=${max}`);
            setMetrics(String(i + 1), `count=${count} sum=${sum}`);
        }, spd(700 + i * 900));
    });

    const after = 700 + data.length * 900;

    State.setTimeout(() => {
        explain('① 三个聚合可以共用同一趟遍历，无需扫描三遍——这是链表聚合的常见优化。', 'info');
        codeHL([6, 19, 26]);
        llSetState('ll-agg', data.length - 1, 'muted');
        llSetTag('ll-agg', data.length - 1, '&nbsp;');
        llStatus('ll-agg-status', `遍历完成：节点数 ${count}，总和 ${sum}，最大 ${max}`);
    }, spd(after + 200));

    State.setTimeout(() => {
        explain(`✓ 结果：count=${count}，sum=${sum}，max=${max}。一趟遍历搞定，时间 O(n)、空间 O(1)。`, 'success');
        codeHL([9, 22, 32]);
        const mi = data.indexOf(max);
        if (mi >= 0) llSetState('ll-agg', mi, 'key');
        llStatus('ll-agg-status', '✓ 一趟遍历完成计数·求和·最大值');
        State.setRunning(mod, false);
    }, spd(after + 1300));
};

/* ==================== 4. 链表查找及改进 ==================== */
Simulators.llSearch = function(mod) {
    const { $, explain, State } = Utils;
    const data = [9, 4, 17, 3, 25, 11];
    const key = 25;
    const targetIdx = data.indexOf(key);

    explain('===== 链表查找及改进 =====', 'info');
    explain(`链表无法二分（不能随机访问），只能从 head 线性查找 key=${key}，逐节点比较。`, 'info');
    setMetrics('0', '0 次比较', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">线性查找 key = <span style="color:var(--yellow)">${key}</span></div>
            <div id="ll-srch-wrap">${llChainHTML('ll-srch', data.map(d => ({ data: d })), { showIdx: false })}</div>
            <div id="ll-srch-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">指针 p 从 head 出发逐个比较...</div>
        </div>
    `);

    let cmp = 0;
    for (let i = 0; i <= targetIdx; i++) {
        State.setTimeout(() => {
            cmp++;
            if (i > 0) { llSetState('ll-srch', i - 1, 'muted'); llSetTag('ll-srch', i - 1, '&nbsp;'); }
            const hit = data[i] === key;
            llSetState('ll-srch', i, hit ? 'newnode' : 'compare');
            llSetTag('ll-srch', i, 'p', hit ? 'var(--green)' : 'var(--yellow)');
            explain(`比较节点 ${i}：data=${data[i]} 与 ${key} → ${hit ? '相等，命中！' : '不等，p=p->next 继续'}。`, hit ? 'success' : 'info');
            codeHL(hit ? 8 : [7, 9]);
            llStatus('ll-srch-status', hit ? `命中：节点 ${i} = ${key}` : `节点 ${i} = ${data[i]} ≠ ${key}`);
            setMetrics(String(i + 1), `${cmp} 次比较`);
        }, spd(700 + i * 850));
    }

    const after = 700 + (targetIdx + 1) * 850;

    State.setTimeout(() => {
        explain('① 改进思路（移到前端 / Move-to-Front）：命中后把该节点移到链表头部。', 'info');
        codeHL([19, 20, 21]);
        llStatus('ll-srch-status', '高频元素移到表头，加速后续查找');
    }, spd(after + 200));

    State.setTimeout(() => {
        explain('② 这样高频访问的元素会逐渐靠近 head，下次查找更快（自适应/自组织链表）。', 'info');
        codeHL([22, 23]);
        const reordered = [data[targetIdx]].concat(data.filter((_, i) => i !== targetIdx));
        if ($('ll-srch-wrap')) {
            $('ll-srch-wrap').innerHTML = llChainHTML('ll-srch', reordered.map((d, i) => ({ data: d, state: i === 0 ? 'key' : 'default' })), { showIdx: false });
            llSetTag('ll-srch', 0, 'head', 'var(--purple)');
        }
        llStatus('ll-srch-status', `命中节点 ${key} 已前移到表头`);
        setMetrics(String(targetIdx + 1), `${cmp} 次比较`);
    }, spd(after + 1300));

    State.setTimeout(() => {
        explain('✓ 链表查找本质是线性扫描 O(n)；Move-to-Front 不改善最坏情况，但能优化访问局部性。', 'success');
        codeHL([7, 11]);
        llStatus('ll-srch-status', '✓ 线性查找 O(n)，热点前移做自适应优化');
        State.setRunning(mod, false);
    }, spd(after + 2500));
};

/* ==================== 5. 链表插入 ==================== */
Simulators.llInsert = function(mod) {
    const { $, explain, State } = Utils;
    const data = [10, 20, 30, 40];
    const insPos = 2;   // 在下标 2 之前插入（即第 2 个位置）
    const insVal = 25;

    explain('===== 链表插入 =====', 'info');
    explain(`在位置 ${insPos} 插入新值 ${insVal}：核心是「让新节点 next 指向后继，再让前驱 next 指向新节点」。`, 'info');
    setMetrics('0', '-', '插入 O(1)，定位 O(n)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">在第 ${insPos} 个位置插入新节点 ${insVal}</div>
            <div id="ll-ins-wrap">${llChainHTML('ll-ins', data.map(d => ({ data: d })), {})}</div>
            <div style="text-align:center;margin-top:10px">
                <span style="font-family:var(--mono);font-size:11px;color:var(--green)">new node</span>
                <div id="ll-ins-new" style="display:inline-flex;border:2px solid var(--green);border-radius:8px;overflow:hidden;margin-left:8px;opacity:.35">
                    <div style="padding:9px 13px;font-family:var(--mono);font-size:15px;color:var(--green)">${insVal}</div>
                    <div style="padding:9px 7px;background:rgba(0,0,0,.35);color:var(--green)">●</div>
                </div>
            </div>
            <div id="ll-ins-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">先遍历定位前驱节点...</div>
        </div>
    `);

    // ① 定位前驱（走到下标 insPos-1）
    for (let i = 0; i < insPos; i++) {
        State.setTimeout(() => {
            if (i > 0) { llSetState('ll-ins', i - 1, 'muted'); llSetTag('ll-ins', i - 1, '&nbsp;'); }
            llSetState('ll-ins', i, 'active');
            llSetTag('ll-ins', i, i === insPos - 1 ? '前驱p' : 'p', 'var(--blue)');
            explain(`定位：p 前进到下标 ${i}${i === insPos - 1 ? '（这就是插入点的前驱）' : ''}。`, 'info');
            codeHL([16, 17, 18]);
            llStatus('ll-ins-status', `p 在下标 ${i}`);
            setMetrics(String(i + 1));
        }, spd(700 + i * 800));
    }

    const afterLocate = 700 + insPos * 800;

    State.setTimeout(() => {
        explain(`① malloc 新节点，写入 data=${insVal}（此时新节点的 next 还是空）。`, 'info');
        codeHL([8, 9]);
        if ($('ll-ins-new')) $('ll-ins-new').style.opacity = '1';
        llSetState('ll-ins', insPos - 1, 'key');
        llStatus('ll-ins-status', '新节点已创建，准备接线');
    }, spd(afterLocate + 300));

    State.setTimeout(() => {
        explain(`② 接线第一步：新节点->next = 前驱->next（让新节点指向原来的后继节点 ${data[insPos]}）。`, 'warn');
        codeHL(20);
        llSetState('ll-ins', insPos, 'compare');
        llStatus('ll-ins-status', `new->next 指向原后继（${data[insPos]}）`);
    }, spd(afterLocate + 1500));

    State.setTimeout(() => {
        explain(`③ 接线第二步：前驱->next = 新节点。两步顺序不能反，否则会丢失后半条链。`, 'warn');
        codeHL(21);
        const merged = data.slice(0, insPos).map(d => ({ data: d }))
            .concat([{ data: insVal, state: 'newnode', tag: '新增' }])
            .concat(data.slice(insPos).map(d => ({ data: d })));
        if ($('ll-ins-wrap')) $('ll-ins-wrap').innerHTML = llChainHTML('ll-ins', merged, {});
        // 高亮改动的两条指针
        if (document.getElementById('ll-ins-arrow-' + (insPos - 1))) llSetArrow('ll-ins-arrow-' + (insPos - 1), 'var(--green)', '→');
        if (document.getElementById('ll-ins-arrow-' + insPos)) llSetArrow('ll-ins-arrow-' + insPos, 'var(--green)', '→');
        if ($('ll-ins-new')) $('ll-ins-new').style.opacity = '.25';
        llStatus('ll-ins-status', `前驱->next 指向新节点，插入完成`);
        setMetrics(String(insPos + 1), '改 2 个指针');
    }, spd(afterLocate + 2700));

    State.setTimeout(() => {
        explain('✓ 链表插入本身只改两个指针 O(1)；耗时主要在「遍历定位前驱」O(n)。头插更是直接 O(1)。', 'success');
        codeHL([11, 12, 13]);
        llStatus('ll-ins-status', '✓ 新节点接线，无需移动其它节点');
        State.setRunning(mod, false);
    }, spd(afterLocate + 3900));
};

/* ==================== 6. 有序链表插入 ==================== */
Simulators.llInsertSorted = function(mod) {
    const { $, explain, State } = Utils;
    const data = [5, 12, 20, 33, 48];
    const insVal = 25;
    // 找插入点：第一个 > insVal 的位置
    let pos = data.findIndex(d => d > insVal);
    if (pos < 0) pos = data.length;

    explain('===== 有序链表插入 =====', 'info');
    explain(`有序链表插入 ${insVal}：从 head 边走边比，找到第一个比它大的节点，插在其前面，保持升序。`, 'info');
    setMetrics('0', '0 次比较', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">升序链表中插入 ${insVal}，保持有序</div>
            <div id="ll-sins-wrap">${llChainHTML('ll-sins', data.map(d => ({ data: d })), {})}</div>
            <div id="ll-sins-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">用 tail 记录前驱，p 探测合适位置...</div>
        </div>
    `);

    // 逐个比较，直到 p 指向第一个 > insVal 的节点
    for (let i = 0; i <= pos && i < data.length; i++) {
        State.setTimeout(() => {
            if (i > 0) { llSetState('ll-sins', i - 1, 'muted'); llSetTag('ll-sins', i - 1, '&nbsp;'); }
            const stop = data[i] > insVal;
            llSetState('ll-sins', i, stop ? 'key' : 'compare');
            llSetTag('ll-sins', i, 'p', stop ? 'var(--purple)' : 'var(--yellow)');
            explain(`比较：${insVal} 与节点 ${i}（${data[i]}）→ ${stop ? `${insVal} < ${data[i]}，就插在它前面` : `${insVal} ≥ ${data[i]}，继续向后`}。`, stop ? 'success' : 'info');
            codeHL(stop ? 13 : [13, 14, 15]);
            llStatus('ll-sins-status', stop ? `找到插入点：节点 ${i}（${data[i]}）之前` : `${insVal} ≥ ${data[i]}，前驱后移`);
            setMetrics(String(i + 1), `${i + 1} 次比较`);
        }, spd(700 + i * 850));
    }

    const cmpCount = Math.min(pos + 1, data.length);
    const after = 700 + cmpCount * 850;

    State.setTimeout(() => {
        explain(`① 在前驱与节点 ${pos < data.length ? pos : '∅'} 之间断开，准备插入新节点。`, 'warn');
        codeHL([7, 8, 9]);
        llStatus('ll-sins-status', `准备在位置 ${pos} 插入 ${insVal}`);
    }, spd(after + 200));

    State.setTimeout(() => {
        explain(`② 接线：新节点->next = 前驱->next；前驱->next = 新节点（与普通插入一致）。`, 'info');
        codeHL([21, 22]);
        const merged = data.slice(0, pos).map(d => ({ data: d }))
            .concat([{ data: insVal, state: 'newnode', tag: '新增' }])
            .concat(data.slice(pos).map(d => ({ data: d })));
        if ($('ll-sins-wrap')) $('ll-sins-wrap').innerHTML = llChainHTML('ll-sins', merged, {});
        if (document.getElementById('ll-sins-arrow-' + (pos - 1))) llSetArrow('ll-sins-arrow-' + (pos - 1), 'var(--green)');
        if (document.getElementById('ll-sins-arrow-' + pos)) llSetArrow('ll-sins-arrow-' + pos, 'var(--green)');
        llStatus('ll-sins-status', `插入完成，链表仍为升序`);
        setMetrics(String(cmpCount), '改 2 个指针');
    }, spd(after + 1400));

    State.setTimeout(() => {
        explain('✓ 有序插入 = 线性找位置 O(n) + 改指针 O(1)；插入后无需再排序，天然维持有序。', 'success');
        codeHL([17, 18, 19]);
        llStatus('ll-sins-status', '✓ 找位置 + 接指针，保持有序');
        State.setRunning(mod, false);
    }, spd(after + 2600));
};

/* ==================== 7. 链表删除 ==================== */
Simulators.llDelete = function(mod) {
    const { $, explain, State } = Utils;
    const data = [11, 22, 33, 44, 55];
    const delIdx = 2;   // 删除下标 2（值 33）

    explain('===== 链表删除 =====', 'info');
    explain(`删除节点 ${data[delIdx]}：让「前驱节点的 next」跳过目标，直接指向目标的后继，再 free 目标。`, 'info');
    setMetrics('0', '-', '删除 O(1)，定位 O(n)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">删除下标 ${delIdx} 的节点（值 ${data[delIdx]}）</div>
            <div id="ll-del-wrap">${llChainHTML('ll-del', data.map(d => ({ data: d })), {})}</div>
            <div id="ll-del-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">先遍历定位前驱与目标...</div>
        </div>
    `);

    // 定位前驱
    for (let i = 0; i < delIdx; i++) {
        State.setTimeout(() => {
            if (i > 0) { llSetState('ll-del', i - 1, 'muted'); llSetTag('ll-del', i - 1, '&nbsp;'); }
            llSetState('ll-del', i, 'active');
            llSetTag('ll-del', i, i === delIdx - 1 ? '前驱p' : 'p', 'var(--blue)');
            explain(`定位：p 前进到下标 ${i}${i === delIdx - 1 ? '（目标的前驱）' : ''}。`, 'info');
            codeHL([18, 19, 20]);
            llStatus('ll-del-status', `p 在下标 ${i}`);
            setMetrics(String(i + 1));
        }, spd(700 + i * 800));
    }

    const afterLocate = 700 + delIdx * 800;

    State.setTimeout(() => {
        explain(`① 标记目标节点（下标 ${delIdx}，值 ${data[delIdx]}）为待删除。`, 'warn');
        codeHL(22);
        llSetState('ll-del', delIdx - 1, 'key');
        llSetState('ll-del', delIdx, 'target');
        llSetTag('ll-del', delIdx, '目标', 'var(--pink)');
        llStatus('ll-del-status', `目标 = 节点 ${delIdx}（${data[delIdx]}）`);
    }, spd(afterLocate + 300));

    State.setTimeout(() => {
        explain(`② 改指针：前驱->next = 目标->next，让前驱直接指向 ${data[delIdx + 1]}，跳过目标。`, 'warn');
        codeHL(23);
        // 把前驱到目标的箭头改成指向后继（视觉：前驱箭头变绿，目标节点灰掉断开）
        if (document.getElementById('ll-del-arrow-' + (delIdx - 1))) llSetArrow('ll-del-arrow-' + (delIdx - 1), 'var(--green)', '⤵');
        llSetState('ll-del', delIdx, 'muted');
        llSetTag('ll-del', delIdx, '断开', 'var(--text-muted)');
        llStatus('ll-del-status', `前驱 next 越过目标 → 指向 ${data[delIdx + 1]}`);
    }, spd(afterLocate + 1500));

    State.setTimeout(() => {
        explain('③ free 目标节点，回收内存。重新渲染：被删节点已从链表移除。', 'info');
        codeHL([24, 25, 26]);
        const remain = data.filter((_, i) => i !== delIdx);
        if ($('ll-del-wrap')) $('ll-del-wrap').innerHTML = llChainHTML('ll-del', remain.map(d => ({ data: d })), {});
        if (document.getElementById('ll-del-arrow-' + (delIdx - 1))) llSetArrow('ll-del-arrow-' + (delIdx - 1), 'var(--green)', '→');
        llStatus('ll-del-status', `节点 ${data[delIdx]} 已删除并释放`);
        setMetrics(String(delIdx + 1), '改 1 个指针');
    }, spd(afterLocate + 2700));

    State.setTimeout(() => {
        explain('✓ 删除只改前驱一个指针 O(1)，但要先遍历找到前驱 O(n)。删头节点则直接 head=head->next。', 'success');
        codeHL([12, 13]);
        llStatus('ll-del-status', '✓ 前驱跳过目标 + free，删除完成');
        State.setRunning(mod, false);
    }, spd(afterLocate + 3900));
};

/* ==================== 8. 判断有序·去重 ==================== */
Simulators.llSortedDuplicates = function(mod) {
    const { $, explain, State } = Utils;
    const data = [3, 3, 7, 12, 12, 12, 20];

    explain('===== 判断有序·去重 =====', 'info');
    explain('对有序链表：相邻重复元素必然挨在一起。一趟遍历比较 p 与 p->next，相等就删掉后者。', 'info');
    setMetrics('0', '0 次比较', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">有序链表去重：相邻相等则删除重复节点</div>
            <div id="ll-dup-wrap">${llChainHTML('ll-dup', data.map(d => ({ data: d })), {})}</div>
            <div id="ll-dup-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">比较相邻节点 p 与 p->next...</div>
        </div>
    `);

    // 预先计算去重过程的步骤序列（基于值比较）
    const steps = [];
    let cur = data.slice();
    let p = 0;
    while (p < cur.length - 1) {
        const same = cur[p] === cur[p + 1];
        steps.push({ chain: cur.slice(), p: p, same: same });
        if (same) cur = cur.slice(0, p + 1).concat(cur.slice(p + 2));
        else p++;
    }
    steps.push({ chain: cur.slice(), p: -1, same: null, done: true });

    let cmp = 0;
    steps.forEach((s, k) => {
        State.setTimeout(() => {
            if (s.done) {
                if ($('ll-dup-wrap')) $('ll-dup-wrap').innerHTML = llChainHTML('ll-dup', s.chain.map(d => ({ data: d, state: 'newnode' })), {});
                explain(`一趟遍历结束：去重后链表为 [${s.chain.join(', ')}]。`, 'info');
                codeHL(20);
                llStatus('ll-dup-status', `去重完成：${s.chain.join(' → ')}`);
                return;
            }
            cmp++;
            if ($('ll-dup-wrap')) {
                $('ll-dup-wrap').innerHTML = llChainHTML('ll-dup', s.chain.map((d, i) => ({
                    data: d,
                    state: i === s.p ? 'active' : (i === s.p + 1 ? (s.same ? 'target' : 'compare') : 'default')
                })), {});
                llSetTag('ll-dup', s.p, 'p', 'var(--blue)');
                llSetTag('ll-dup', s.p + 1, s.same ? '重复' : 'next', s.same ? 'var(--pink)' : 'var(--yellow)');
            }
            explain(`比较 p(${s.chain[s.p]}) 与 p->next(${s.chain[s.p + 1]})：${s.same ? '相等 → 删除后一个，p 不动' : '不等 → 保留，p 前进'}。`, s.same ? 'warn' : 'info');
            codeHL(s.same ? [25, 26, 27] : [21, 22, 23]);
            llStatus('ll-dup-status', s.same ? `发现重复 ${s.chain[s.p]}，删除一个` : `${s.chain[s.p]} ≠ ${s.chain[s.p + 1]}，保留`);
            setMetrics(String(cmp), `${cmp} 次比较`);
        }, spd(700 + k * 950));
    });

    const after = 700 + steps.length * 950;

    State.setTimeout(() => {
        explain('✓ 「判断是否有序」同理：一趟遍历若发现某处 p > p->next 即非有序。去重也是一趟，O(n)。', 'success');
        codeHL([9, 10]);
        llStatus('ll-dup-status', '✓ 相邻比较一趟完成去重，O(n)');
        State.setRunning(mod, false);
    }, spd(after + 300));
};

/* ==================== 9. 链表反转 ==================== */
Simulators.llReverse = function(mod) {
    const { $, explain, State } = Utils;
    const data = [10, 20, 30, 40];

    explain('===== 链表反转 =====', 'info');
    explain('滑动指针法：三个指针 prev、cur、next 一路向后，逐个把 cur->next 翻指向 prev。', 'info');
    setMetrics('0', '0 个指针翻转', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">逐个翻转 next 指向：prev=∅, cur=head 开始</div>
            <div id="ll-rev-wrap">${llChainHTML('ll-rev', data.map(d => ({ data: d })), {})}</div>
            <div style="display:flex;gap:10px;justify-content:center;margin-top:12px;font-family:var(--mono);font-size:12px">
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:6px 12px">prev = <span id="ll-rev-prev" style="color:var(--text-muted)">∅</span></div>
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:6px 12px">cur = <span id="ll-rev-cur" style="color:var(--blue)">${data[0]}</span></div>
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:6px 12px">next = <span id="ll-rev-next" style="color:var(--yellow)">${data[1]}</span></div>
            </div>
            <div id="ll-rev-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备滑动三指针...</div>
        </div>
    `);

    data.forEach((d, i) => {
        State.setTimeout(() => {
            // 高亮当前 cur 及前驱
            for (let j = 0; j < data.length; j++) llSetState('ll-rev', j, j < i ? 'newnode' : (j === i ? 'active' : 'default'));
            llClearTags('ll-rev', data.length);
            if (i > 0) llSetTag('ll-rev', i - 1, 'prev', 'var(--green)');
            llSetTag('ll-rev', i, 'cur', 'var(--blue)');
            if (i < data.length - 1) llSetTag('ll-rev', i + 1, 'next', 'var(--yellow)');
            // 翻转 cur 与 prev 之间的箭头
            if (i > 0 && document.getElementById('ll-rev-arrow-' + (i - 1))) llSetArrow('ll-rev-arrow-' + (i - 1), 'var(--green)', '←');
            if ($('ll-rev-prev')) { $('ll-rev-prev').textContent = i === 0 ? '∅' : data[i - 1]; $('ll-rev-prev').style.color = i === 0 ? 'var(--text-muted)' : 'var(--green)'; }
            if ($('ll-rev-cur')) $('ll-rev-cur').textContent = d;
            if ($('ll-rev-next')) $('ll-rev-next').textContent = i < data.length - 1 ? data[i + 1] : '∅';
            explain(`第 ${i + 1} 步：先存 next=${i < data.length - 1 ? data[i + 1] : '∅'}，把 cur(${d})->next 指向 prev(${i === 0 ? '∅' : data[i - 1]})，再 prev=cur、cur=next。`, 'info');
            codeHL([9, 10, 11, 12]);
            llStatus('ll-rev-status', `翻转节点 ${d} 的指向 → prev(${i === 0 ? '∅' : data[i - 1]})`);
            setMetrics(String(i + 1), `${i + 1} 个指针翻转`);
        }, spd(700 + i * 1100));
    });

    const after = 700 + data.length * 1100;

    State.setTimeout(() => {
        explain('① cur 变为 ∅ 时循环结束，prev 此时指向原来的尾节点，即新的 head。', 'info');
        codeHL([8, 14]);
        const rev = data.slice().reverse();
        if ($('ll-rev-wrap')) $('ll-rev-wrap').innerHTML = llChainHTML('ll-rev', rev.map(d => ({ data: d, state: 'newnode' })), {});
        llSetTag('ll-rev', 0, 'head', 'var(--purple)');
        if ($('ll-rev-prev')) { $('ll-rev-prev').textContent = rev[0]; }
        if ($('ll-rev-cur')) { $('ll-rev-cur').textContent = '∅'; $('ll-rev-cur').style.color = 'var(--text-muted)'; }
        llStatus('ll-rev-status', `反转完成：[${rev.join(', ')}]`);
    }, spd(after + 300));

    State.setTimeout(() => {
        explain('✓ 滑动指针法一趟 O(n)、空间 O(1)。递归反转思路相同：先反转后半段，再回头改指针。', 'success');
        codeHL([18, 19, 20, 21]);
        llStatus('ll-rev-status', '✓ 三指针一趟翻转所有 next');
        State.setRunning(mod, false);
    }, spd(after + 1400));
};

/* ==================== 10. 连接与合并链表 ==================== */
Simulators.llConcatMerge = function(mod) {
    const { $, explain, State } = Utils;
    const a = [1, 4, 7];
    const b = [2, 5, 9];

    explain('===== 连接与合并链表 =====', 'info');
    explain('连接（concat）：让 A 的尾节点 next 指向 B 的头。合并（merge）：两条有序链按大小交错穿插成一条有序链。', 'info');
    setMetrics('0', '-', 'O(n+m)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--blue);margin-bottom:4px">链表 A（有序）</div>
            <div id="ll-mg-a">${llChainHTML('ll-mga', a.map(d => ({ data: d })), {})}</div>
            <div style="font-size:12px;color:var(--green);margin:8px 0 4px">链表 B（有序）</div>
            <div id="ll-mg-b">${llChainHTML('ll-mgb', b.map(d => ({ data: d })), {})}</div>
            <div style="font-size:12px;color:var(--purple);margin:12px 0 4px">合并结果 C</div>
            <div id="ll-mg-c" style="min-height:60px">${llChainHTML('ll-mgc', [], { end: 'none' })}</div>
            <div id="ll-mg-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">先看连接，再看有序合并...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 连接：A 尾节点(7) 的 next 原本指向 ∅，改为指向 B 的头(2)，两条链首尾相接。', 'info');
        codeHL([9, 10]);
        llSetState('ll-mga', a.length - 1, 'key');
        llSetState('ll-mgb', 0, 'key');
        if (document.getElementById('ll-mga-arrow-' + (a.length - 1))) llSetArrow('ll-mga-arrow-' + (a.length - 1), 'var(--green)');
        llStatus('ll-mg-status', '连接：A 尾 → B 头，得到 1 4 7 2 5 9（不保证有序）');
    }, spd(700));

    // 合并：双指针归并
    const merged = [];
    let i = 0, j = 0;
    const order = [];
    while (i < a.length && j < b.length) {
        if (a[i] <= b[j]) { order.push({ from: 'a', idx: i, val: a[i] }); i++; }
        else { order.push({ from: 'b', idx: j, val: b[j] }); j++; }
    }
    while (i < a.length) { order.push({ from: 'a', idx: i, val: a[i] }); i++; }
    while (j < b.length) { order.push({ from: 'b', idx: j, val: b[j] }); j++; }

    State.setTimeout(() => {
        explain('② 合并（归并）：i 指 A、j 指 B，每次取较小者接到结果链尾，较小者所在指针前进。', 'info');
        codeHL([16, 17, 19]);
        llStatus('ll-mg-status', '双指针比较 A[i] 与 B[j]，取小者');
    }, spd(1900));

    order.forEach((o, k) => {
        State.setTimeout(() => {
            merged.push(o.val);
            // 高亮被取的节点
            const pa = o.from === 'a' ? 'll-mga' : 'll-mgb';
            llSetState(pa, o.idx, 'compare');
            llSetTag(pa, o.idx, o.from === 'a' ? 'i' : 'j', 'var(--yellow)');
            if ($('ll-mg-c')) $('ll-mg-c').innerHTML = llChainHTML('ll-mgc', merged.map(d => ({ data: d, state: 'newnode' })), {});
            explain(`比较取小：选 ${o.from.toUpperCase()} 的 ${o.val} 接到结果链尾。`, 'info');
            codeHL(o.from === 'a' ? [20, 22] : [21, 22]);
            llStatus('ll-mg-status', `结果链：${merged.join(' → ')}`);
            setMetrics(String(k + 1), `已并 ${k + 1} 个`);
        }, spd(2600 + k * 850));
    });

    const after = 2600 + order.length * 850;

    State.setTimeout(() => {
        explain('③ 一条链走完后，把另一条剩余部分整段接到结果尾部即可（剩余已有序）。', 'info');
        codeHL(24);
        for (let x = 0; x < a.length; x++) llSetState('ll-mga', x, 'muted');
        for (let x = 0; x < b.length; x++) llSetState('ll-mgb', x, 'muted');
        llStatus('ll-mg-status', `合并完成：[${merged.join(', ')}] 仍有序`);
    }, spd(after + 200));

    State.setTimeout(() => {
        explain('✓ 连接 O(1)（已知尾指针）或 O(n)（需找尾）；有序合并扫描两链各一遍，O(n+m)。', 'success');
        codeHL([6, 15, 25]);
        llStatus('ll-mg-status', '✓ 连接靠改尾指针，合并靠双指针归并');
        State.setRunning(mod, false);
    }, spd(after + 1400));
};

/* ==================== 11. 检测链表环（Floyd 快慢指针） ==================== */
Simulators.llLoopDetection = function(mod) {
    const { $, explain, State } = Utils;
    const data = [1, 2, 3, 4, 5, 6];
    const loopBack = 2;   // 尾节点 next 指回下标 2，形成环

    explain('===== 检测链表环（Floyd 快慢指针） =====', 'info');
    explain('slow 每次走 1 步、fast 每次走 2 步。若有环，快指针会追上慢指针；若 fast 走到 ∅，则链表是线性的。', 'info');
    setMetrics('0', 'slow=0 fast=0', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">尾节点 next 指回节点 ${loopBack}（值 ${data[loopBack]}），形成环</div>
            <div id="ll-loop-wrap">${llChainHTML('ll-loop', data.map(d => ({ data: d })), { end: 'none' })}</div>
            <div id="ll-loop-back" style="text-align:center;font-size:12px;color:var(--pink);margin-top:6px">⮌ 尾节点(${data[data.length - 1]}) 的 next ⮌ 回到节点 ${loopBack}(${data[loopBack]})</div>
            <div style="display:flex;gap:14px;justify-content:center;margin-top:12px;font-family:var(--mono);font-size:12px">
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:6px 12px">🐢 slow = <span id="ll-loop-slow" style="color:var(--blue)">${data[0]}</span></div>
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:6px 12px">🐇 fast = <span id="ll-loop-fast" style="color:var(--pink)">${data[0]}</span></div>
            </div>
            <div id="ll-loop-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">两指针都从 head 出发...</div>
        </div>
    `);

    // 模拟 Floyd：next 函数（带环）
    const n = data.length;
    const nextOf = (idx) => (idx === n - 1) ? loopBack : idx + 1;

    // 生成步骤
    const steps = [];
    let slow = 0, fast = 0, met = false;
    for (let t = 0; t < 20; t++) {
        slow = nextOf(slow);
        fast = nextOf(nextOf(fast));
        steps.push({ slow, fast });
        if (slow === fast) { met = true; break; }
    }

    const renderPtrs = (slowI, fastI) => {
        for (let k = 0; k < n; k++) llSetState('ll-loop', k, 'default');
        llClearTags('ll-loop', n);
        llSetState('ll-loop', slowI, 'active');
        if (slowI === fastI) {
            llSetState('ll-loop', slowI, 'key');
            llSetTag('ll-loop', slowI, 'slow=fast', 'var(--purple)');
        } else {
            llSetTag('ll-loop', slowI, '🐢slow', 'var(--blue)');
            llSetState('ll-loop', fastI, 'target');
            llSetTag('ll-loop', fastI, '🐇fast', 'var(--pink)');
        }
        if ($('ll-loop-slow')) $('ll-loop-slow').textContent = data[slowI];
        if ($('ll-loop-fast')) $('ll-loop-fast').textContent = data[fastI];
    };

    steps.forEach((s, k) => {
        State.setTimeout(() => {
            renderPtrs(s.slow, s.fast);
            const meet = s.slow === s.fast;
            explain(`第 ${k + 1} 步：slow 走到 ${data[s.slow]}，fast 走到 ${data[s.fast]}。${meet ? '两指针相遇！' : '尚未相遇，继续'}。`, meet ? 'success' : 'info');
            codeHL(meet ? 14 : [9, 11]);
            llStatus('ll-loop-status', meet ? `slow 与 fast 在节点 ${data[s.slow]} 相遇` : `slow=${data[s.slow]}, fast=${data[s.fast]}`);
            setMetrics(String(k + 1), `slow=${data[s.slow]} fast=${data[s.fast]}`);
        }, spd(700 + k * 1000));
    });

    const after = 700 + steps.length * 1000;

    State.setTimeout(() => {
        explain(`① ${met ? '快慢指针相遇 → 链表存在环。' : '若链表线性，fast 会先到 ∅，永不相遇。'}（赛车比喻：环形赛道上快车终会套圈慢车）`, met ? 'success' : 'info');
        codeHL([13, 16]);
        llStatus('ll-loop-status', met ? '判定：存在环 ✓' : '判定：线性链表');
    }, spd(after + 200));

    State.setTimeout(() => {
        explain('✓ Floyd 判圈算法只用两个指针、O(1) 空间、O(n) 时间，是检测链表环的标准解法。', 'success');
        codeHL([7, 8]);
        llStatus('ll-loop-status', '✓ 快慢指针相遇 = 有环');
        State.setRunning(mod, false);
    }, spd(after + 1300));
};

/* ==================== 12. 循环链表 ==================== */
Simulators.circularLinkedList = function(mod) {
    const { $, explain, State } = Utils;
    const data = [100, 200, 300, 400];

    explain('===== 循环链表 =====', 'info');
    explain('循环链表：尾节点的 next 不指向 ∅，而是指回头节点，形成闭环。遍历的终止条件因此不同。', 'info');
    setMetrics('0', '0 个节点', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">尾节点 next 指回 head，首尾相连</div>
            <div id="ll-circ-wrap">${llChainHTML('ll-circ', data.map(d => ({ data: d })), { end: 'none' })}</div>
            <div id="ll-circ-loop" style="text-align:center;font-size:13px;color:var(--purple);margin-top:8px">↺ 尾节点(${data[data.length - 1]}) 的 next ↺ 指回 head(${data[0]})</div>
            <div id="ll-circ-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">展示循环链表的结构与遍历终止条件...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① head 指向首节点。与线性链表唯一的区别：尾节点 next = head，而不是 ∅。', 'info');
        codeHL([5, 29, 30]);
        llSetTag('ll-circ', 0, 'head', 'var(--purple)');
        llSetState('ll-circ', 0, 'key');
        llSetState('ll-circ', data.length - 1, 'key');
        llStatus('ll-circ-status', '尾(400)->next = head(100)，闭环');
        setMetrics('1');
    }, spd(700));

    // 遍历：用 do-while，终止条件是 p 回到 head
    data.forEach((d, i) => {
        State.setTimeout(() => {
            for (let k = 0; k < data.length; k++) llSetState('ll-circ', k, k < i ? 'muted' : 'default');
            llClearTags('ll-circ', data.length);
            llSetTag('ll-circ', 0, 'head', 'var(--purple)');
            llSetState('ll-circ', i, 'active');
            llSetTag('ll-circ', i, 'p', 'var(--blue)');
            explain(`遍历：访问节点 ${i}（${d}），p=p->next。终止条件不是 p==∅，而是「p 回到 head」。`, 'info');
            codeHL([11, 12, 13]);
            llStatus('ll-circ-status', `p 在节点 ${i}（${d}）`);
            setMetrics(String(i + 1), `${i + 1} 个节点`);
        }, spd(1500 + i * 850));
    });

    const after = 1500 + data.length * 850;

    State.setTimeout(() => {
        explain('② p 再走一步就会回到 head，此时停止——这就是 do-while(p != head) 的终止判断。', 'warn');
        codeHL(14);
        for (let k = 0; k < data.length; k++) llSetState('ll-circ', k, 'muted');
        llClearTags('ll-circ', data.length);
        llSetState('ll-circ', 0, 'key');
        llSetTag('ll-circ', 0, 'p回到head', 'var(--purple)');
        llStatus('ll-circ-status', 'p == head，遍历一圈结束');
    }, spd(after + 200));

    State.setTimeout(() => {
        explain('✓ 循环链表常用于轮转调度（如 CPU 时间片轮转）、循环缓冲。注意遍历务必防死循环。', 'success');
        codeHL([19, 28, 31]);
        for (let k = 0; k < data.length; k++) llSetState('ll-circ', k, 'newnode');
        llStatus('ll-circ-status', '✓ 首尾相连，遍历以「回到 head」为终止');
        State.setRunning(mod, false);
    }, spd(after + 1300));
};

/* ==================== 13. 双向链表 ==================== */
Simulators.doublyLinkedList = function(mod) {
    const { $, explain, State } = Utils;
    const data = [11, 22, 33, 44];

    explain('===== 双向链表 =====', 'info');
    explain('双向链表每个节点含 prev 和 next 两个指针，既能向后也能向前走。插入/删除要同时维护两个方向。', 'info');
    setMetrics('0', '-', 'O(1) 删除(已知节点)');

    // 双向节点画法：[prev | data | next]，节点间用 ⇄ 双向箭头
    const renderDll = (items) => {
        const parts = [];
        parts.push('<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><div style="height:16px"></div><div style="font-family:var(--mono);font-size:14px;color:var(--text-muted)">∅</div></div>');
        parts.push('<div style="font-size:20px;color:var(--text-dim)">⇄</div>');
        items.forEach((it, i) => {
            const c = LL_STATE[it.state || 'default'];
            parts.push('<div style="display:flex;flex-direction:column;align-items:center;gap:4px">'
                + '<div id="ll-dll-tag-' + i + '" style="height:16px;font-family:var(--mono);font-size:11px;font-weight:bold;color:var(--blue)">' + (it.tag || '&nbsp;') + '</div>'
                + '<div id="ll-dll-node-' + i + '" style="display:flex;border:2px solid ' + c.bd + ';border-radius:8px;overflow:hidden;transition:all .3s">'
                + '<div style="padding:8px 6px;background:rgba(0,0,0,.35);color:' + c.ptr + ';font-family:var(--mono);font-size:11px">p</div>'
                + '<div id="ll-dll-data-' + i + '" style="padding:8px 12px;font-family:var(--mono);font-size:15px;color:' + c.fg + '">' + it.data + '</div>'
                + '<div style="padding:8px 6px;background:rgba(0,0,0,.35);color:' + c.ptr + ';font-family:var(--mono);font-size:11px">n</div>'
                + '</div></div>');
            if (i < items.length - 1) parts.push('<div id="ll-dll-arrow-' + i + '" style="font-size:20px;color:var(--text-dim)">⇄</div>');
        });
        parts.push('<div id="ll-dll-arrow-end" style="font-size:20px;color:var(--text-dim)">⇄</div>');
        parts.push('<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><div style="height:16px"></div><div style="font-family:var(--mono);font-size:14px;color:var(--text-muted)">∅</div></div>');
        return '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;padding:10px 4px">' + parts.join('') + '</div>';
    };

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">节点结构 [prev | data | next]，头尾的 prev/next 为 ∅</div>
            <div id="ll-dll-wrap">${renderDll(data.map(d => ({ data: d })))}</div>
            <div id="ll-dll-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">演示双向遍历与删除...</div>
        </div>
    `);

    const setDllState = (i, st) => {
        const node = $('ll-dll-node-' + i);
        if (!node) return;
        const c = LL_STATE[st] || LL_STATE['default'];
        node.style.borderColor = c.bd;
        const dataCell = $('ll-dll-data-' + i);
        if (dataCell) dataCell.style.color = c.fg;
    };
    const setDllTag = (i, html, color) => { const el = $('ll-dll-tag-' + i); if (el) { el.innerHTML = html || '&nbsp;'; if (color) el.style.color = color; } };

    State.setTimeout(() => {
        explain('① 正向遍历：从 head 沿 next 走，与单链表一致。', 'info');
        codeHL([4, 11]);
        data.forEach((d, i) => State.setTimeout(() => {
            for (let k = 0; k < data.length; k++) setDllState(k, k === i ? 'active' : 'default');
            for (let k = 0; k < data.length; k++) setDllTag(k, '&nbsp;');
            setDllTag(i, 'p→', 'var(--blue)');
        }, spd(i * 500)));
        llStatus('ll-dll-status', '正向：head → 沿 next 前进');
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 反向遍历：从尾节点沿 prev 往回走——这是单链表做不到的（单链表没有 prev）。', 'info');
        codeHL([4, 30]);
        for (let s = 0; s < data.length; s++) {
            const i = data.length - 1 - s;
            State.setTimeout(() => {
                for (let k = 0; k < data.length; k++) setDllState(k, k === i ? 'key' : 'default');
                for (let k = 0; k < data.length; k++) setDllTag(k, '&nbsp;');
                setDllTag(i, '←p', 'var(--purple)');
            }, spd(s * 500));
        }
        llStatus('ll-dll-status', '反向：tail → 沿 prev 回退');
        setMetrics('2');
    }, spd(700 + data.length * 500 + 400));

    const afterTraverse = 700 + data.length * 500 + 400 + data.length * 500 + 400;

    State.setTimeout(() => {
        explain('③ 删除节点 33：改两条指针——前驱->next = 后继，后继->prev = 前驱，再 free。', 'warn');
        codeHL([19, 21, 22]);
        const di = 2;
        setDllState(di, 'target');
        setDllTag(di, '删除', 'var(--pink)');
        llStatus('ll-dll-status', '删除 33：同时修复 next 与 prev 两个方向');
    }, spd(afterTraverse + 200));

    State.setTimeout(() => {
        const remain = data.filter((_, i) => i !== 2);
        if ($('ll-dll-wrap')) $('ll-dll-wrap').innerHTML = renderDll(remain.map(d => ({ data: d, state: 'newnode' })));
        explain('删除完成：22 的 next 指向 44，44 的 prev 指向 22，双向链路保持完整。', 'info');
        codeHL([19, 21]);
        llStatus('ll-dll-status', '删除后双向链表仍连通');
        setMetrics('3', '改 2 个指针');
    }, spd(afterTraverse + 1400));

    State.setTimeout(() => {
        explain('✓ 双向链表优点：可双向遍历、已知节点即可 O(1) 删除（无需找前驱）；代价是每节点多存一个 prev 指针。', 'success');
        codeHL([17, 26]);
        llStatus('ll-dll-status', '✓ prev+next 双指针，支持双向操作');
        State.setRunning(mod, false);
    }, spd(afterTraverse + 2600));
};

/* ==================== 14. 链表对比与选型 ==================== */
Simulators.llArrayComparison = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 链表对比与选型 =====', 'info');
    explain('数组 vs 链表：随机访问、插删代价、内存布局各有取舍。再看单链表/双向/循环各自适用场景。', 'info');
    setMetrics('0', '-', '结构选型');

    const rows = [
        { op: '随机访问 A[i]', arr: 'O(1) 直接寻址', list: 'O(n) 需遍历', win: 'arr' },
        { op: '头部插入/删除', arr: 'O(n) 整体移动', list: 'O(1) 改指针', win: 'list' },
        { op: '内存分配', arr: '连续，需预估容量', list: '分散，按需 malloc', win: 'list' },
        { op: '额外空间', arr: '无额外指针', list: '每节点多存 next', win: 'arr' },
        { op: '缓存友好度', arr: '高（连续）', list: '低（分散）', win: 'arr' }
    ];

    viz(`
        <div style="padding:14px">
            <div style="display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:0;border:1px solid var(--border);border-radius:8px;overflow:hidden;font-size:12px">
                <div style="padding:8px;background:rgba(0,0,0,.3);font-weight:bold">对比项</div>
                <div style="padding:8px;background:rgba(0,229,255,.15);color:var(--blue);font-weight:bold;text-align:center">📦 数组</div>
                <div style="padding:8px;background:rgba(34,197,94,.15);color:var(--green);font-weight:bold;text-align:center">🔗 链表</div>
                ${rows.map((r, i) => `
                    <div id="ll-cmp-op-${i}" style="padding:8px;border-top:1px solid var(--border)">${r.op}</div>
                    <div id="ll-cmp-arr-${i}" style="padding:8px;border-top:1px solid var(--border);text-align:center;font-family:var(--mono);transition:all .3s">${r.arr}</div>
                    <div id="ll-cmp-list-${i}" style="padding:8px;border-top:1px solid var(--border);text-align:center;font-family:var(--mono);transition:all .3s">${r.list}</div>
                `).join('')}
            </div>
            <div id="ll-cmp-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐项对比，绿色高亮表示该项的更优方...</div>
        </div>
    `);

    rows.forEach((r, i) => {
        State.setTimeout(() => {
            const winId = r.win === 'arr' ? `ll-cmp-arr-${i}` : `ll-cmp-list-${i}`;
            const loseId = r.win === 'arr' ? `ll-cmp-list-${i}` : `ll-cmp-arr-${i}`;
            if ($(winId)) { $(winId).style.background = 'rgba(34,197,94,.18)'; $(winId).style.color = 'var(--green)'; }
            if ($(loseId)) { $(loseId).style.color = 'var(--text-muted)'; }
            if ($(`ll-cmp-op-${i}`)) $(`ll-cmp-op-${i}`).style.color = 'var(--blue)';
            explain(`${r.op}：数组「${r.arr}」 vs 链表「${r.list}」 → ${r.win === 'arr' ? '数组' : '链表'}更优。`, 'info');
            codeHL([6, 7, 5, 8, 9][i]);
            llStatus('ll-cmp-status', `${r.op}：${r.win === 'arr' ? '数组胜' : '链表胜'}`);
            setMetrics(String(i + 1));
        }, spd(700 + i * 900));
    });

    const after = 700 + rows.length * 900;

    State.setTimeout(() => {
        explain('① 链表家族：单链表（省内存）、双向链表（可反向、删除 O(1)）、循环链表（轮转）。', 'info');
        codeHL([16, 17, 18]);
        llStatus('ll-cmp-status', '单链表 / 双向 / 循环：按是否需要反向、闭环选择');
    }, spd(after + 200));

    State.setTimeout(() => {
        explain('✓ 选型原则：频繁随机访问选数组；频繁头部/中间插删、大小不定选链表；需反向遍历选双向链表。', 'success');
        codeHL([12, 13, 19, 20]);
        llStatus('ll-cmp-status', '✓ 按访问模式选数据结构');
        State.setRunning(mod, false);
    }, spd(after + 1300));
};

/* ==================== 15. 链表经典题（找中点 / 找交点） ==================== */
Simulators.llChallenges = function(mod) {
    const { $, explain, State } = Utils;
    const data = [10, 20, 30, 40, 50, 60, 70];

    explain('===== 链表经典题 =====', 'info');
    explain('经典题一：快慢指针找中间节点。slow 走 1 步、fast 走 2 步，fast 到尾时 slow 恰在中点。', 'info');
    setMetrics('0', 'slow=0 fast=0', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">快慢指针找中点（共 ${data.length} 个节点）</div>
            <div id="ll-chal-wrap">${llChainHTML('ll-chal', data.map(d => ({ data: d })), {})}</div>
            <div style="display:flex;gap:14px;justify-content:center;margin-top:12px;font-family:var(--mono);font-size:12px">
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:6px 12px">🐢 slow = <span id="ll-chal-slow" style="color:var(--blue)">${data[0]}</span></div>
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:6px 12px">🐇 fast = <span id="ll-chal-fast" style="color:var(--pink)">${data[0]}</span></div>
            </div>
            <div id="ll-chal-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">两指针都从 head 出发...</div>
        </div>
    `);

    const n = data.length;
    // 生成步骤：fast 每次 +2，slow 每次 +1，直到 fast 越界
    const steps = [];
    let slow = 0, fast = 0;
    while (fast + 2 <= n - 1 || fast + 1 <= n - 1) {
        const nf = fast + 2 <= n - 1 ? fast + 2 : n - 1;
        slow = slow + 1;
        fast = nf;
        steps.push({ slow, fast, end: fast >= n - 1 });
        if (fast >= n - 1) break;
    }

    steps.forEach((s, k) => {
        State.setTimeout(() => {
            for (let i = 0; i < n; i++) llSetState('ll-chal', i, 'default');
            llClearTags('ll-chal', n);
            llSetState('ll-chal', s.slow, 'active');
            llSetTag('ll-chal', s.slow, '🐢slow', 'var(--blue)');
            if (s.fast === s.slow) {
                llSetTag('ll-chal', s.slow, '🐢🐇', 'var(--purple)');
            } else {
                llSetState('ll-chal', s.fast, 'compare');
                llSetTag('ll-chal', s.fast, '🐇fast', 'var(--pink)');
            }
            if ($('ll-chal-slow')) $('ll-chal-slow').textContent = data[s.slow];
            if ($('ll-chal-fast')) $('ll-chal-fast').textContent = data[s.fast];
            explain(`slow 到 ${data[s.slow]}，fast 到 ${data[s.fast]}${s.end ? '（fast 已到尾部）' : ''}。`, s.end ? 'success' : 'info');
            codeHL([8, 9, 10]);
            llStatus('ll-chal-status', `slow=${data[s.slow]}, fast=${data[s.fast]}`);
            setMetrics(String(k + 1), `slow=${data[s.slow]} fast=${data[s.fast]}`);
        }, spd(700 + k * 1000));
    });

    const after = 700 + steps.length * 1000;
    const midIdx = steps.length ? steps[steps.length - 1].slow : Math.floor((n - 1) / 2);

    State.setTimeout(() => {
        explain(`① fast 到达尾部时，slow 正好停在中间节点（${data[midIdx]}）。一趟遍历即得中点。`, 'success');
        codeHL([8, 12]);
        for (let i = 0; i < n; i++) llSetState('ll-chal', i, 'muted');
        llClearTags('ll-chal', n);
        llSetState('ll-chal', midIdx, 'key');
        llSetTag('ll-chal', midIdx, '中点', 'var(--purple)');
        llStatus('ll-chal-status', `中间节点 = ${data[midIdx]}`);
    }, spd(after + 200));

    State.setTimeout(() => {
        explain('② 经典题二：找两链表交点。先算两链长度差 d，让长链先走 d 步，再两指针齐步走，相遇处即交点。', 'info');
        codeHL([23, 24, 25]);
        llStatus('ll-chal-status', '找交点：对齐长度后同步前进，相同节点即交点');
    }, spd(after + 1300));

    State.setTimeout(() => {
        explain('✓ 快慢指针是链表高频技巧：找中点、判环、找环入口、找倒数第 k 个节点都靠它，均 O(n)/O(1)。', 'success');
        codeHL([26, 27]);
        llStatus('ll-chal-status', '✓ 快慢指针解决中点/交点等经典题');
        State.setRunning(mod, false);
    }, spd(after + 2500));
};

/* ==================== 16. 链表应用：稀疏矩阵·多项式 ==================== */
Simulators.llApplications = function(mod) {
    const { $, explain, State } = Utils;
    // 多项式相加：A = 5x^2 + 4x + 2，B = 3x^2 + 1x
    const A = [{ c: 5, e: 2 }, { c: 4, e: 1 }, { c: 2, e: 0 }];
    const B = [{ c: 3, e: 2 }, { c: 1, e: 1 }];

    explain('===== 链表应用：稀疏矩阵·多项式 =====', 'info');
    explain('稀疏数据若用普通数组会浪费大量 0。链表只存「非零项」，节省空间。这里演示多项式相加。', 'info');
    setMetrics('0', '-', '只存非零项');

    const term = (t) => `${t.c}x<sup>${t.e}</sup>`;
    const polyChain = (prefix, terms) =>
        llChainHTML(prefix, terms.map(t => ({ data: `${t.c}|${t.e}` })), {});

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--blue);margin-bottom:4px">多项式 A = ${A.map(term).join(' + ')}（节点 = 系数|指数）</div>
            <div id="ll-app-a">${polyChain('ll-appa', A)}</div>
            <div style="font-size:12px;color:var(--green);margin:8px 0 4px">多项式 B = ${B.map(term).join(' + ')}</div>
            <div id="ll-app-b">${polyChain('ll-appb', B)}</div>
            <div style="font-size:12px;color:var(--purple);margin:12px 0 4px">结果 C = A + B（同指数合并系数）</div>
            <div id="ll-app-c" style="min-height:60px">${llChainHTML('ll-appc', [], { end: 'none' })}</div>
            <div id="ll-app-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">按指数从高到低比较两表当前项...</div>
        </div>
    `);

    // 多项式相加步骤（按指数降序归并）
    const result = [];
    let i = 0, j = 0;
    const ops = [];
    while (i < A.length && j < B.length) {
        if (A[i].e > B[j].e) { ops.push({ type: 'a', t: A[i] }); i++; }
        else if (A[i].e < B[j].e) { ops.push({ type: 'b', t: B[j] }); j++; }
        else { ops.push({ type: 'sum', t: { c: A[i].c + B[j].c, e: A[i].e }, ai: i, bj: j }); i++; j++; }
    }
    while (i < A.length) { ops.push({ type: 'a', t: A[i] }); i++; }
    while (j < B.length) { ops.push({ type: 'b', t: B[j] }); j++; }

    ops.forEach((o, k) => {
        State.setTimeout(() => {
            result.push(o.t);
            if (o.type === 'sum') {
                llSetState('ll-appa', o.ai, 'compare'); llSetTag('ll-appa', o.ai, 'i', 'var(--yellow)');
                llSetState('ll-appb', o.bj, 'compare'); llSetTag('ll-appb', o.bj, 'j', 'var(--yellow)');
                explain(`指数同为 ${o.t.e}：系数相加 → ${o.t.c}x^${o.t.e}，i、j 同时前进。`, 'info');
                codeHL([15, 16, 17, 18]);
            } else {
                explain(`取 ${o.type.toUpperCase()} 当前项 ${o.t.c}x^${o.t.e}（指数更高，直接接入结果）。`, 'info');
                codeHL(o.type === 'a' ? [19, 20] : [21, 22]);
            }
            if ($('ll-app-c')) $('ll-app-c').innerHTML = llChainHTML('ll-appc', result.map(t => ({ data: `${t.c}|${t.e}`, state: 'newnode' })), {});
            llStatus('ll-app-status', `结果：${result.map(term).join(' + ')}`);
            setMetrics(String(k + 1), `已合并 ${k + 1} 项`);
        }, spd(700 + k * 950));
    });

    const after = 700 + ops.length * 950;

    State.setTimeout(() => {
        explain('① 稀疏矩阵同理：每个非零元用节点 {行, 列, 值} 表示，按行/列链接，跳过所有 0。', 'info');
        codeHL([31, 32, 33]);
        for (let x = 0; x < A.length; x++) llSetState('ll-appa', x, 'muted');
        for (let x = 0; x < B.length; x++) llSetState('ll-appb', x, 'muted');
        llStatus('ll-app-status', '稀疏矩阵：只为非零元建节点 {行,列,值}');
    }, spd(after + 200));

    State.setTimeout(() => {
        explain(`✓ 结果 C = ${result.map(term).join(' + ')}。链表表示稀疏数据：空间随非零项数增长，运算靠双指针归并。`, 'success');
        codeHL([26, 27]);
        llStatus('ll-app-status', '✓ 链表只存非零项，省空间且便于运算');
        State.setRunning(mod, false);
    }, spd(after + 1400));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
