/**
 * 🔀 模块六 · 排序·哈希·图 —— 主面板模拟器
 *
 * 对应课程章节：20（排序：冒泡/插入/选择/快排/归并/计数桶基数/希尔）、
 * 21（哈希：链地址法/线性·二次探测/哈希函数）、22（图：表示/BFS/DFS/并查集）。
 *
 * 设计原则：让学习者「看见数据结构本身」——
 *   - 排序：柱状图（柱高=值），比较标黄、交换标粉、已就位标绿、基准标紫，逐步可见。
 *   - 哈希表：桶数组；链地址法在桶后挂链表，开放地址法高亮探测路径。
 *   - 图：节点圆圈 + SVG 连线；BFS 用队列逐层点亮、DFS 用栈一路深入再回溯。
 *   - 并查集：森林（父指针）+ 数组对照，union 合并连通分量、find 找根。
 * 状态配色语义（复用全局 DSA 语义色）：
 *   active=当前(蓝) / compare=比较(黄) / swap=交换(粉) /
 *   sorted/visited=完成(绿) / pivot/key=基准关键(紫) / muted=失活(灰)
 *
 * 公共助手见 simulators-common.js：
 *   barChart / barState / barValue / arrayCells / cellState / cellValue /
 *   viz / setMetrics / spd / DSA_STATE
 * 约定：定时器统一 State.setTimeout（禁止裸 setTimeout，嵌套回调也不行）；
 * DOM 访问用 if ($('xxx')) 防御；自定义 id 一律加 g6- 前缀；
 * 结尾必须 State.setRunning(mod, false)。
 */

var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

/* ========================== 本模块私有可视化助手（g6 前缀） ========================== */

// 统一状态配色（语义化，与全局 DSA_STATE 对齐）
var G6_STATE = {
    'default': { bg: 'rgba(0,0,0,.30)',     bd: 'var(--border)',  fg: 'var(--text)' },
    active:    { bg: 'rgba(0,229,255,.18)', bd: 'var(--blue)',    fg: 'var(--blue)' },   // 当前操作
    compare:   { bg: 'rgba(234,179,8,.18)', bd: 'var(--yellow)',  fg: 'var(--yellow)' }, // 正在比较
    swap:      { bg: 'rgba(236,72,153,.20)', bd: 'var(--pink)',   fg: 'var(--pink)' },   // 交换 / 冲突
    visited:   { bg: 'rgba(34,197,94,.18)', bd: 'var(--green)',   fg: 'var(--green)' },  // 已访问 / 完成
    key:       { bg: 'rgba(168,85,247,.22)', bd: 'var(--purple)', fg: 'var(--purple)' }, // 关键 / 根 / 基准
    muted:     { bg: 'rgba(0,0,0,.18)',     bd: 'var(--border)',  fg: 'var(--text-muted)' } // 失活
};

/* ---------- 图：节点圆圈 + SVG 连线（绝对定位） ---------- */
// nodes: { id: {x, y, label} }；edges: [{a, b}]（无向图按一条画）
// 节点 id = prefix-node-ID，边 id = prefix-edge-A-B
function g6GraphHTML(prefix, nodes, edges, opts) {
    opts = opts || {};
    var W = opts.width || 480, H = opts.height || 290;
    var r = opts.r || 18;
    var lines = edges.map(function(e) {
        var a = nodes[e.a], b = nodes[e.b];
        return '<line id="' + prefix + '-edge-' + e.a + '-' + e.b + '" x1="' + a.x + '" y1="' + a.y
            + '" x2="' + b.x + '" y2="' + b.y + '" style="stroke:var(--border);stroke-width:2.5;transition:stroke .3s"/>';
    }).join('');
    var svg = '<svg width="' + W + '" height="' + H + '" style="position:absolute;left:0;top:0;pointer-events:none">' + lines + '</svg>';
    var circles = Object.keys(nodes).map(function(id) {
        var n = nodes[id];
        var c = G6_STATE['default'];
        return '<div id="' + prefix + '-node-' + id + '" data-st="default" style="position:absolute;left:' + (n.x - r)
            + 'px;top:' + (n.y - r) + 'px;width:' + (2 * r) + 'px;height:' + (2 * r)
            + 'px;border-radius:50%;border:2px solid ' + c.bd + ';background:' + c.bg + ';color:' + c.fg
            + ';display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:14px;transition:all .3s;z-index:2">'
            + (n.label !== undefined ? n.label : id) + '</div>';
    }).join('');
    return '<div id="' + prefix + '-graph" style="position:relative;width:' + W + 'px;height:' + H + 'px;margin:0 auto">' + svg + circles + '</div>';
}

// 设置图节点状态色
function g6NodeState(prefix, id, state) {
    var el = document.getElementById(prefix + '-node-' + id);
    if (!el) return;
    var c = G6_STATE[state] || G6_STATE['default'];
    el.style.borderColor = c.bd;
    el.style.background = c.bg;
    el.style.color = c.fg;
    el.setAttribute('data-st', state);
}

// 高亮一条边（无向图边按 a-b / b-a 都尝试）
function g6EdgeColor(prefix, a, b, color, width) {
    var el = document.getElementById(prefix + '-edge-' + a + '-' + b)
        || document.getElementById(prefix + '-edge-' + b + '-' + a);
    if (!el) return;
    el.style.stroke = color || 'var(--border)';
    if (width) el.style.strokeWidth = width;
}

/* ---------- 哈希表：竖直桶数组 ---------- */
// 渲染 size 个桶，每个桶右侧是内容区。桶头 id = prefix-bkt-i，内容 id = prefix-cell-i
function g6BucketsHTML(prefix, size, opts) {
    opts = opts || {};
    var rows = [];
    for (var i = 0; i < size; i++) {
        rows.push(
            '<div style="display:flex;align-items:center;gap:8px;margin-bottom:5px">'
            + '<div id="' + prefix + '-bkt-' + i + '" style="width:34px;height:34px;flex:none;border:2px solid var(--border);border-radius:6px;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:13px;color:var(--text-dim);background:rgba(0,0,0,.25);transition:all .25s">' + i + '</div>'
            + '<div style="color:var(--text-muted);font-size:14px">→</div>'
            + '<div id="' + prefix + '-cell-' + i + '" style="flex:1;min-height:34px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:2px 4px;border-radius:6px;border:1px dashed var(--border);transition:all .25s"></div>'
            + '</div>'
        );
    }
    return '<div id="' + prefix + '-buckets" style="max-width:460px;margin:0 auto">' + rows.join('') + '</div>';
}

// 高亮某个桶头（哈希函数算出的下标）
function g6BucketState(prefix, i, state) {
    var el = document.getElementById(prefix + '-bkt-' + i);
    if (!el) return;
    var c = G6_STATE[state] || G6_STATE['default'];
    el.style.borderColor = c.bd;
    el.style.background = c.bg;
    el.style.color = c.fg;
}

// 在桶 i 的内容区追加一个键节点（链地址法用），返回节点 id
function g6BucketAppend(prefix, i, key, state) {
    var cell = document.getElementById(prefix + '-cell-' + i);
    if (!cell) return;
    var c = G6_STATE[state || 'visited'];
    if (cell.children && cell.children.length > 0) {
        var arrow = document.createElement('span');
        arrow.style.cssText = 'color:var(--text-muted);font-size:12px';
        arrow.textContent = '→';
        cell.appendChild(arrow);
    }
    var node = document.createElement('span');
    node.style.cssText = 'min-width:26px;text-align:center;padding:3px 7px;border-radius:5px;font-family:var(--mono);font-size:13px;border:2px solid '
        + c.bd + ';background:' + c.bg + ';color:' + c.fg;
    node.textContent = key;
    cell.appendChild(node);
    return node;
}

// 在开放地址法的「线性表槽位」里写入或高亮（cell 内只放一个值）
function g6SlotSet(prefix, i, val, state) {
    var cell = document.getElementById(prefix + '-cell-' + i);
    if (!cell) return;
    var c = G6_STATE[state || 'visited'];
    cell.style.borderStyle = 'solid';
    cell.style.borderColor = c.bd;
    cell.style.background = c.bg;
    cell.innerHTML = '<span style="font-family:var(--mono);font-size:14px;color:' + c.fg + ';padding:0 6px">' + val + '</span>';
}

// 统一状态条更新
function g6Status(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
}

if (typeof window !== 'undefined') window.Simulators = Simulators;

/* ==================== 1. 排序的分析标准 ==================== */
Simulators.sortCriteria = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 排序的分析标准 =====', 'info');
    explain('评价一个排序算法主要看 5 个维度：比较次数、交换/移动次数、时间复杂度、稳定性、是否原地。', 'info');
    setMetrics('0', '5 个维度', '逐项对比');

    const rows = [
        { name: '冒泡排序', cmp: 'O(n²)', best: 'O(n)', stable: '稳定', place: '原地', adapt: '自适应' },
        { name: '插入排序', cmp: 'O(n²)', best: 'O(n)', stable: '稳定', place: '原地', adapt: '自适应' },
        { name: '选择排序', cmp: 'O(n²)', best: 'O(n²)', stable: '不稳定', place: '原地', adapt: '否' },
        { name: '快速排序', cmp: 'O(nlogn)', best: 'O(nlogn)', stable: '不稳定', place: '原地', adapt: '否' },
        { name: '归并排序', cmp: 'O(nlogn)', best: 'O(nlogn)', stable: '稳定', place: '非原地', adapt: '否' }
    ];
    const head = ['算法', '平均比较', '最好情况', '稳定性', '空间', '自适应'];
    const headHtml = head.map(h => `<th style="padding:6px 8px;border-bottom:1px solid var(--border);color:var(--blue);font-size:11px;text-align:left">${h}</th>`).join('');
    const bodyHtml = rows.map((r, i) =>
        `<tr id="g6-sc-row-${i}" style="transition:all .3s">
            <td style="padding:6px 8px;font-size:12px;color:var(--text)">${r.name}</td>
            <td style="padding:6px 8px;font-family:var(--mono);font-size:11px;color:var(--text-dim)">${r.cmp}</td>
            <td style="padding:6px 8px;font-family:var(--mono);font-size:11px;color:var(--text-dim)">${r.best}</td>
            <td id="g6-sc-st-${i}" style="padding:6px 8px;font-size:11px;color:var(--text-dim)">${r.stable}</td>
            <td style="padding:6px 8px;font-size:11px;color:var(--text-dim)">${r.place}</td>
            <td style="padding:6px 8px;font-size:11px;color:var(--text-dim)">${r.adapt}</td>
        </tr>`
    ).join('');

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:10px">五个评价维度对照表（逐行点亮 + 稳定性小演示）</div>
            <table style="width:100%;border-collapse:collapse;margin-bottom:14px"><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>
            <div style="text-align:center;font-size:11px;color:var(--text-dim);margin-bottom:6px">稳定性演示：两个 5（5ₐ、5ᵦ）排序后相对次序是否保持</div>
            <div id="g6-sc-stable" style="display:flex;gap:6px;justify-content:center"></div>
            <div id="g6-sc-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐项分析评价维度...</div>
        </div>
    `);

    const tips = [
        '① 比较次数：两元素谁大谁小，要比多少次？冒泡/插入近有序时可降到 O(n)。',
        '② 交换/移动次数：选择排序比较多但只交换 n 次，适合「交换代价高」的场景。',
        '③ 时间复杂度：O(n²) 的简单排序 vs O(n log n) 的快排/归并，规模大时差距巨大。',
        '④ 稳定性：相等元素排序后相对次序是否不变。归并稳定、快排/选择不稳定。',
        '⑤ 是否原地：只用 O(1) 额外空间叫原地；归并要额外数组，非原地。'
    ];
    tips.forEach((t, i) => {
        State.setTimeout(() => {
            if ($(`g6-sc-row-${i}`)) {
                $(`g6-sc-row-${i}`).style.background = 'rgba(0,229,255,.10)';
                $(`g6-sc-row-${i}`).style.boxShadow = 'inset 3px 0 0 var(--blue)';
            }
            explain(t, 'info');
            codeHL([2, 3, 8, 4, 5][i]);
            g6Status('g6-sc-status', tips[i].slice(2));
            setMetrics(String(i + 1), `${i + 1}/5 维度`);
        }, spd(500 + i * 850));
    });

    const afterTips = 500 + tips.length * 850;

    // 稳定性小演示：[5a, 3, 5b] -> 稳定排序后 5a 仍在 5b 前
    State.setTimeout(() => {
        if ($('g6-sc-stable')) {
            $('g6-sc-stable').innerHTML = ['5ₐ', '3', '5ᵦ'].map((v, k) =>
                `<div id="g6-sc-sb-${k}" style="min-width:38px;text-align:center;padding:8px;border:2px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:14px;color:var(--text);transition:all .3s">${v}</div>`
            ).join('');
        }
        explain('稳定性演示：输入 [5ₐ, 3, 5ᵦ]，两个 5 携带不同附加信息（角标 a/b）。', 'info');
        codeHL(22);
        g6Status('g6-sc-status', '输入：5ₐ、3、5ᵦ —— 观察排序后两个 5 的先后');
    }, spd(afterTips + 200));

    State.setTimeout(() => {
        // 稳定排序结果 [3, 5a, 5b]
        if ($('g6-sc-stable')) {
            $('g6-sc-stable').innerHTML = ['3', '5ₐ', '5ᵦ'].map((v, k) => {
                const hl = (v === '5ₐ' || v === '5ᵦ');
                const c = hl ? G6_STATE.visited : G6_STATE.muted;
                return `<div style="min-width:38px;text-align:center;padding:8px;border:2px solid ${c.bd};border-radius:6px;font-family:var(--mono);font-size:14px;color:${c.fg};background:${c.bg}">${v}</div>`;
            }).join('');
        }
        explain('稳定排序结果 [3, 5ₐ, 5ᵦ]：5ₐ 仍在 5ᵦ 前面，原始相对次序被保持 → 稳定。', 'info');
        codeHL(25);
        g6Status('g6-sc-status', '稳定：5ₐ 仍在 5ᵦ 前；不稳定算法可能颠倒成 5ᵦ、5ₐ');
    }, spd(afterTips + 1400));

    State.setTimeout(() => {
        explain('✓ 没有「最好的排序」：要按数据规模、是否近有序、稳定性需求、内存限制综合权衡选择。', 'success');
        codeHL([23, 24, 25]);
        g6Status('g6-sc-status', '✓ 五维度综合权衡，按场景选算法');
        State.setRunning(mod, false);
    }, spd(afterTips + 2600));
};

/* ==================== 2. 冒泡排序 ==================== */
Simulators.bubbleSort = function(mod) {
    const { $, explain, State } = Utils;
    const arr = [5, 2, 8, 1, 9, 3];
    const n = arr.length;

    explain('===== 冒泡排序 =====', 'info');
    explain('相邻两两比较，逆序就交换；每趟把当前最大的元素「冒泡」到末尾。可加标志位提前结束。', 'info');
    setMetrics('0', '比较 0 / 交换 0', 'O(n²) 稳定');

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:10px">柱高=值：<span style="color:var(--yellow)">黄</span>=比较 <span style="color:var(--pink)">粉</span>=交换 <span style="color:var(--green)">绿</span>=已就位</div>
            ${barChart('g6-bs', arr)}
            <div id="g6-bs-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">从第一趟开始，相邻比较...</div>
        </div>
    `);

    // 预演冒泡，记录每一步
    const steps = [];
    const w = arr.slice();
    let cmps = 0, swaps = 0;
    for (let i = 0; i < n - 1; i++) {
        let swapped = false;
        for (let j = 0; j < n - 1 - i; j++) {
            cmps++;
            steps.push({ type: 'cmp', j: j, k: j + 1, sortedFrom: n - i, cmps: cmps, swaps: swaps });
            if (w[j] > w[j + 1]) {
                const t = w[j]; w[j] = w[j + 1]; w[j + 1] = t;
                swaps++; swapped = true;
                steps.push({ type: 'swap', j: j, k: j + 1, arr: w.slice(), sortedFrom: n - i, cmps: cmps, swaps: swaps });
            }
        }
        steps.push({ type: 'placed', idx: n - 1 - i, sortedFrom: n - 1 - i, cmps: cmps, swaps: swaps });
        if (!swapped) { steps.push({ type: 'early', sortedFrom: 0, cmps: cmps, swaps: swaps }); break; }
    }

    let prev = null;
    steps.forEach((s, idx) => {
        State.setTimeout(() => {
            // 复位上一组比较色（保留已就位的绿色）
            if (prev) {
                [prev.j, prev.k].forEach(p => {
                    if (p !== undefined && p < (prev.sortedFrom)) barState('g6-bs', p, 'default');
                });
            }
            for (let p = (s.sortedFrom !== undefined ? s.sortedFrom : n); p < n; p++) barState('g6-bs', p, 'sorted');

            if (s.type === 'cmp') {
                barState('g6-bs', s.j, 'compare');
                barState('g6-bs', s.k, 'compare');
                explain(`比较 a[${s.j}] 与 a[${s.k}]：判断是否逆序。`, 'info');
                codeHL(9);
                g6Status('g6-bs-status', `比较位置 ${s.j} / ${s.k}（比较 ${s.cmps} 次）`);
                prev = s;
            } else if (s.type === 'swap') {
                barState('g6-bs', s.j, 'swap');
                barState('g6-bs', s.k, 'swap');
                barValue('g6-bs', s.j, s.arr[s.j]);
                barValue('g6-bs', s.k, s.arr[s.k]);
                explain(`逆序 → 交换 a[${s.j}] 和 a[${s.k}]，较大的往右挪。`, 'warn');
                codeHL([10, 11]);
                g6Status('g6-bs-status', `交换 ${s.j} ↔ ${s.k}（交换 ${s.swaps} 次）`);
                prev = s;
            } else if (s.type === 'placed') {
                barState('g6-bs', s.idx, 'sorted');
                explain(`本趟结束：位置 ${s.idx} 已是该范围最大值，就位（绿色）。`, 'info');
                codeHL(8);
                g6Status('g6-bs-status', `位置 ${s.idx} 已就位`);
                prev = null;
            } else if (s.type === 'early') {
                explain('本趟一次交换都没发生 → 已经有序，标志位让算法提前结束。', 'info');
                codeHL(14);
            }
            setMetrics(String(idx + 1), `比较 ${s.cmps} / 交换 ${s.swaps}`);
        }, spd(450 + idx * 360));
    });

    const after = 450 + steps.length * 360;

    State.setTimeout(() => {
        for (let i = 0; i < n; i++) barState('g6-bs', i, 'sorted');
        explain(`✓ 冒泡排序完成：共比较 ${cmps} 次、交换 ${swaps} 次。最好情况（已有序）只需一趟 O(n)。`, 'success');
        codeHL([5, 6]);
        g6Status('g6-bs-status', '✓ 全部就位，序列已升序');
        setMetrics(String(steps.length), `比较 ${cmps} / 交换 ${swaps}`, 'O(n²) 稳定');
        State.setRunning(mod, false);
    }, spd(after + 200));
};

/* ==================== 3. 插入排序 ==================== */
Simulators.insertionSort = function(mod) {
    const { $, explain, State } = Utils;
    const arr = [6, 3, 8, 2, 7, 4];
    const n = arr.length;

    explain('===== 插入排序 =====', 'info');
    explain('把数组分成「已排序区」和「未排序区」。每次取未排序的第一个，向左找位置插入到已排序区。', 'info');
    setMetrics('0', '比较 0 / 移动 0', 'O(n²) 稳定');

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:10px"><span style="color:var(--green)">绿</span>=已排序区 <span style="color:var(--purple)">紫</span>=待插入 key <span style="color:var(--yellow)">黄</span>=比较</div>
            ${barChart('g6-is', arr)}
            <div id="g6-is-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">已排序区先只含第一个元素...</div>
        </div>
    `);

    // 预演插入排序
    const steps = [];
    const w = arr.slice();
    let cmps = 0, moves = 0;
    steps.push({ type: 'mark', sorted: 0 });
    for (let i = 1; i < n; i++) {
        const key = w[i];
        steps.push({ type: 'pick', i: i, key: key, sorted: i });
        let j = i - 1;
        while (j >= 0 && w[j] > key) {
            cmps++; moves++;
            steps.push({ type: 'shift', from: j, to: j + 1, val: w[j], key: key, cmps: cmps, moves: moves });
            w[j + 1] = w[j];
            j--;
        }
        if (j >= 0) { cmps++; }
        w[j + 1] = key;
        steps.push({ type: 'place', pos: j + 1, key: key, arr: w.slice(), sorted: i + 1, cmps: cmps, moves: moves });
    }

    steps.forEach((s, idx) => {
        State.setTimeout(() => {
            if (s.type === 'mark') {
                barState('g6-is', 0, 'sorted');
                explain('① 第一个元素自成「已排序区」，从第二个元素开始往里插。', 'info');
                codeHL(6);
                g6Status('g6-is-status', '已排序区：[0]');
            } else if (s.type === 'pick') {
                barState('g6-is', s.i, 'pivot');
                explain(`取出 key = a[${s.i}] = ${s.key}，准备在左侧已排序区找插入点。`, 'info');
                codeHL([7, 8]);
                g6Status('g6-is-status', `待插入 key = ${s.key}`);
            } else if (s.type === 'shift') {
                barState('g6-is', s.from, 'compare');
                explain(`a[${s.from}] = ${s.val} > key=${s.key} → 把它右移到位置 ${s.to}，给 key 腾空。`, 'warn');
                barValue('g6-is', s.to, s.val);
                codeHL([10, 11, 12]);
                g6Status('g6-is-status', `${s.val} 右移（比较 ${s.cmps} / 移动 ${s.moves}）`);
            } else if (s.type === 'place') {
                barValue('g6-is', s.pos, s.key);
                for (let p = 0; p < s.sorted; p++) barState('g6-is', p, 'sorted');
                explain(`找到位置：key=${s.key} 插入到下标 ${s.pos}，已排序区扩大到前 ${s.sorted} 个。`, 'info');
                codeHL(14);
                g6Status('g6-is-status', `已排序区：前 ${s.sorted} 个`);
            }
            setMetrics(String(idx + 1), `比较 ${cmps} / 移动 ${moves}`);
        }, spd(450 + idx * 430));
    });

    const after = 450 + steps.length * 430;

    State.setTimeout(() => {
        for (let i = 0; i < n; i++) barState('g6-is', i, 'sorted');
        explain(`✓ 插入排序完成：比较 ${cmps} 次、移动 ${moves} 次。数据近乎有序时移动很少，接近 O(n)。`, 'success');
        codeHL([5, 6]);
        g6Status('g6-is-status', '✓ 整个数组成为已排序区');
        setMetrics(String(steps.length), `比较 ${cmps} / 移动 ${moves}`, 'O(n²) 稳定');
        State.setRunning(mod, false);
    }, spd(after + 200));
};

/* ==================== 4. 选择排序 ==================== */
Simulators.selectionSort = function(mod) {
    const { $, explain, State } = Utils;
    const arr = [7, 4, 9, 2, 6, 1];
    const n = arr.length;

    explain('===== 选择排序 =====', 'info');
    explain('每趟在未排序区里「选」出最小值，与未排序区第一个交换。比较多，但每趟最多 1 次交换。', 'info');
    setMetrics('0', '比较 0 / 交换 0', 'O(n²) 不稳定');

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:10px"><span style="color:var(--purple)">紫</span>=当前最小 <span style="color:var(--yellow)">黄</span>=比较 <span style="color:var(--pink)">粉</span>=交换 <span style="color:var(--green)">绿</span>=已就位</div>
            ${barChart('g6-ss', arr)}
            <div id="g6-ss-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">从位置 0 开始选最小...</div>
        </div>
    `);

    // 预演选择排序
    const steps = [];
    const w = arr.slice();
    let cmps = 0, swaps = 0;
    for (let i = 0; i < n - 1; i++) {
        let min = i;
        steps.push({ type: 'start', i: i, min: i });
        for (let j = i + 1; j < n; j++) {
            cmps++;
            steps.push({ type: 'cmp', i: i, j: j, min: min, cmps: cmps });
            if (w[j] < w[min]) { min = j; steps.push({ type: 'newmin', i: i, min: min, cmps: cmps }); }
        }
        if (min !== i) { const t = w[i]; w[i] = w[min]; w[min] = t; swaps++; }
        steps.push({ type: 'place', i: i, min: min, arr: w.slice(), cmps: cmps, swaps: swaps });
    }

    let prevJ = null;
    steps.forEach((s, idx) => {
        State.setTimeout(() => {
            // 已就位区先涂绿
            for (let p = 0; p < (s.i !== undefined ? s.i : 0); p++) barState('g6-ss', p, 'sorted');
            if (s.type === 'start') {
                barState('g6-ss', s.i, 'pivot');
                explain(`第 ${s.i + 1} 趟：假设位置 ${s.i} 是未排序区最小，向右扫描验证。`, 'info');
                codeHL([6, 7]);
                g6Status('g6-ss-status', `当前最小暂定 a[${s.i}]`);
                prevJ = null;
            } else if (s.type === 'cmp') {
                if (prevJ !== null && prevJ !== s.min && prevJ > s.i) barState('g6-ss', prevJ, 'default');
                barState('g6-ss', s.j, 'compare');
                explain(`比较 a[${s.j}] 与当前最小 a[${s.min}]。`, 'info');
                codeHL([8, 9]);
                g6Status('g6-ss-status', `比较位置 ${s.j}（比较 ${s.cmps} 次）`);
                prevJ = s.j;
            } else if (s.type === 'newmin') {
                barState('g6-ss', s.min, 'pivot');
                explain(`发现更小值 → 最小位置更新为 ${s.min}（紫色标记）。`, 'warn');
                codeHL(9);
                g6Status('g6-ss-status', `最小更新为 a[${s.min}]`);
            } else if (s.type === 'place') {
                for (let p = s.i; p < n; p++) barState('g6-ss', p, 'default');
                if (s.min !== s.i) {
                    barState('g6-ss', s.i, 'swap');
                    barState('g6-ss', s.min, 'swap');
                    barValue('g6-ss', s.i, s.arr[s.i]);
                    barValue('g6-ss', s.min, s.arr[s.min]);
                    explain(`把最小值与位置 ${s.i} 交换，位置 ${s.i} 就位（绿色）。`, 'warn');
                    codeHL([10, 11]);
                } else {
                    explain(`位置 ${s.i} 本就是最小，无需交换，直接就位。`, 'info');
                    codeHL(10);
                }
                barState('g6-ss', s.i, 'sorted');
                for (let p = 0; p <= s.i; p++) barState('g6-ss', p, 'sorted');
                g6Status('g6-ss-status', `位置 ${s.i} 就位（交换 ${s.swaps} 次）`);
                prevJ = null;
            }
            setMetrics(String(idx + 1), `比较 ${cmps} / 交换 ${swaps}`);
        }, spd(420 + idx * 320));
    });

    const after = 420 + steps.length * 320;

    State.setTimeout(() => {
        for (let i = 0; i < n; i++) barState('g6-ss', i, 'sorted');
        explain(`✓ 选择排序完成：比较 ${cmps} 次但只交换 ${swaps} 次。交换代价高时它有优势，但不稳定。`, 'success');
        codeHL([5, 6]);
        g6Status('g6-ss-status', '✓ 全部就位');
        setMetrics(String(steps.length), `比较 ${cmps} / 交换 ${swaps}`, 'O(n²) 不稳定');
        State.setRunning(mod, false);
    }, spd(after + 200));
};

/* ==================== 5. 快速排序 ==================== */
Simulators.quickSort = function(mod) {
    const { $, explain, State } = Utils;
    const arr = [50, 30, 10, 90, 80, 20, 40, 70, 60];
    const n = arr.length;

    explain('===== 快速排序 =====', 'info');
    explain('选第一个元素为基准 pivot（紫）；i 从左找比 pivot 大的、j 从右找比 pivot 小的并交换；i、j 相遇后把 pivot 换到分界处，再对左右两段递归。', 'info');
    setMetrics('0', '比较 0 / 交换 0', '平均 O(nlogn)');

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:10px"><span style="color:var(--purple)">紫</span>=pivot <span style="color:var(--yellow)">黄</span>=i/j 扫描 <span style="color:var(--pink)">粉</span>=交换 <span style="color:var(--green)">绿</span>=已就位</div>
            ${barChart('g6-qs', arr)}
            <div id="g6-qs-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">选基准、分区...</div>
        </div>
    `);

    // 预演快排（Hoare 风格分区，pivot 取段首），记录步骤
    const steps = [];
    const w = arr.slice();
    let cmps = 0, swaps = 0;
    function partition(lo, hi) {
        const pivot = w[lo];
        steps.push({ type: 'pivot', lo, hi, pivot });
        let i = lo, j = hi + 1;
        while (true) {
            do { i++; cmps++; } while (i <= hi && w[i] <= pivot);
            do { j--; cmps++; } while (w[j] > pivot);
            steps.push({ type: 'scan', lo, hi, i: Math.min(i, hi), j, pivot });
            if (i < j) {
                const t = w[i]; w[i] = w[j]; w[j] = t; swaps++;
                steps.push({ type: 'swap', i, j, arr: w.slice(), lo, hi, pivot });
            } else break;
        }
        const t = w[lo]; w[lo] = w[j]; w[j] = t; swaps++;
        steps.push({ type: 'fix', lo, j, arr: w.slice(), pivot });
        return j;
    }
    function quick(lo, hi) {
        if (lo >= hi) { if (lo === hi) steps.push({ type: 'single', idx: lo }); return; }
        const p = partition(lo, hi);
        quick(lo, p - 1);
        quick(p + 1, hi);
    }
    quick(0, n - 1);

    const sorted = {}; // 已确定位置
    steps.forEach((s, idx) => {
        State.setTimeout(() => {
            if (s.type === 'pivot') {
                for (let p = 0; p < n; p++) if (!sorted[p]) barState('g6-qs', p, (p >= s.lo && p <= s.hi) ? 'default' : 'muted');
                barState('g6-qs', s.lo, 'pivot');
                explain(`分区 [${s.lo}..${s.hi}]：选 a[${s.lo}]=${s.pivot} 为基准 pivot（紫）。`, 'info');
                codeHL(5);
                g6Status('g6-qs-status', `pivot = ${s.pivot}，范围 [${s.lo}, ${s.hi}]`);
            } else if (s.type === 'scan') {
                if (s.i <= s.hi && !sorted[s.i]) barState('g6-qs', s.i, 'compare');
                if (s.j >= s.lo && !sorted[s.j]) barState('g6-qs', s.j, 'compare');
                explain(`i 向右找 > ${s.pivot} 的（停在 ${s.i}），j 向左找 ≤ ${s.pivot} 的（停在 ${s.j}）。`, 'info');
                codeHL([7, 8]);
                g6Status('g6-qs-status', `i=${s.i}, j=${s.j}（比较 ${cmps} 次）`);
            } else if (s.type === 'swap') {
                barState('g6-qs', s.i, 'swap');
                barState('g6-qs', s.j, 'swap');
                barValue('g6-qs', s.i, s.arr[s.i]);
                barValue('g6-qs', s.j, s.arr[s.j]);
                explain(`i<j：交换 a[${s.i}] 和 a[${s.j}]，让小的归左、大的归右。`, 'warn');
                codeHL([9, 10]);
                g6Status('g6-qs-status', `交换位置 ${s.i} ↔ ${s.j}`);
            } else if (s.type === 'fix') {
                barValue('g6-qs', s.lo, s.arr[s.lo]);
                barValue('g6-qs', s.j, s.arr[s.j]);
                barState('g6-qs', s.j, 'sorted');
                sorted[s.j] = true;
                explain(`i≥j：把 pivot 换到分界位置 ${s.j}，此处 ${s.pivot} 已最终就位（绿）。左小右大。`, 'warn');
                codeHL([13, 14]);
                g6Status('g6-qs-status', `pivot ${s.pivot} 就位于下标 ${s.j}`);
            } else if (s.type === 'single') {
                barState('g6-qs', s.idx, 'sorted');
                sorted[s.idx] = true;
                explain(`子段只剩 1 个元素 a[${s.idx}]，天然有序，直接就位。`, 'info');
                codeHL(20);
            }
            setMetrics(String(idx + 1), `比较 ${cmps} / 交换 ${swaps}`);
        }, spd(420 + idx * 340));
    });

    const after = 420 + steps.length * 340;

    State.setTimeout(() => {
        for (let i = 0; i < n; i++) barState('g6-qs', i, 'sorted');
        explain(`✓ 快速排序完成：比较 ${cmps} 次、交换 ${swaps} 次。平均 O(n log n)；基准选得差（如已有序取首元素）会退化到 O(n²)。`, 'success');
        codeHL([19, 22, 23]);
        g6Status('g6-qs-status', '✓ 递归分区结束，全部就位');
        setMetrics(String(steps.length), `比较 ${cmps} / 交换 ${swaps}`, '平均 O(nlogn)');
        State.setRunning(mod, false);
    }, spd(after + 200));
};

/* ==================== 6. 归并排序 ==================== */
Simulators.mergeSort = function(mod) {
    const { $, explain, State } = Utils;
    const arr = [38, 27, 43, 3, 9, 82, 10, 1];
    const n = arr.length;

    explain('===== 归并排序 =====', 'info');
    explain('分治：把数组不断对半拆到单个元素，再两两「合并」成有序段。合并时比较两段头部，小的先进结果。', 'info');
    setMetrics('0', '比较 0 / 写回 0', '稳定 O(nlogn)');

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:10px">上排=原数组（合并写回处标绿）；下方文字显示分治拆分与合并过程</div>
            ${barChart('g6-ms', arr)}
            <div id="g6-ms-merge" style="margin-top:12px;min-height:40px;display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap"></div>
            <div id="g6-ms-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">自顶向下拆分...</div>
        </div>
    `);

    // 预演归并（迭代式自底向上，便于可视化「段」），记录步骤
    const steps = [];
    const w = arr.slice();
    let cmps = 0, writes = 0;
    for (let width = 1; width < n; width *= 2) {
        steps.push({ type: 'level', width });
        for (let lo = 0; lo < n; lo += 2 * width) {
            const mid = Math.min(lo + width, n);
            const hi = Math.min(lo + 2 * width, n);
            if (mid >= hi) continue;
            steps.push({ type: 'mergeStart', lo, mid, hi, left: w.slice(lo, mid), right: w.slice(mid, hi) });
            const merged = [];
            let a = lo, b = mid;
            while (a < mid && b < hi) {
                cmps++;
                if (w[a] <= w[b]) merged.push(w[a++]); else merged.push(w[b++]);
            }
            while (a < mid) merged.push(w[a++]);
            while (b < hi) merged.push(w[b++]);
            for (let k = 0; k < merged.length; k++) { w[lo + k] = merged[k]; writes++; }
            steps.push({ type: 'mergeDone', lo, hi, merged: merged.slice(), arr: w.slice(), cmps, writes });
        }
    }

    steps.forEach((s, idx) => {
        State.setTimeout(() => {
            if (s.type === 'level') {
                for (let p = 0; p < n; p++) barState('g6-ms', p, 'default');
                explain(`──段宽 = ${s.width}──：把相邻的两个「宽度 ${s.width} 的有序段」两两合并成宽度 ${s.width * 2} 的段。`, 'info');
                codeHL([19, 20, 21]);
                g6Status('g6-ms-status', `当前层：合并宽度 ${s.width} 的段`);
                if ($('g6-ms-merge')) $('g6-ms-merge').innerHTML = '';
            } else if (s.type === 'mergeStart') {
                for (let p = s.lo; p < s.mid; p++) barState('g6-ms', p, 'compare');
                for (let p = s.mid; p < s.hi; p++) barState('g6-ms', p, 'pivot');
                explain(`合并左段 [${s.left.join(',')}] 与右段 [${s.right.join(',')}]：比较两段头部，小者先取。`, 'info');
                codeHL([7, 8]);
                if ($('g6-ms-merge')) {
                    $('g6-ms-merge').innerHTML = '<span style="font-size:11px;color:var(--yellow)">左 [' + s.left.join(', ')
                        + ']</span><span style="color:var(--text-muted)">+</span><span style="font-size:11px;color:var(--purple)">右 ['
                        + s.right.join(', ') + ']</span>';
                }
                g6Status('g6-ms-status', `合并 [${s.lo}..${s.hi - 1}]`);
            } else if (s.type === 'mergeDone') {
                for (let k = 0; k < s.merged.length; k++) {
                    barValue('g6-ms', s.lo + k, s.arr[s.lo + k]);
                    barState('g6-ms', s.lo + k, 'sorted');
                }
                explain(`合并结果 [${s.merged.join(', ')}] 写回原数组下标 ${s.lo}..${s.hi - 1}（绿色=该段已有序）。`, 'warn');
                codeHL(11);
                if ($('g6-ms-merge')) {
                    $('g6-ms-merge').innerHTML = '<span style="font-size:12px;color:var(--green)">→ 有序段 [' + s.merged.join(', ') + ']</span>';
                }
                g6Status('g6-ms-status', `写回 [${s.lo}..${s.hi - 1}]（比较 ${s.cmps} / 写回 ${s.writes}）`);
                setMetrics(String(idx + 1), `比较 ${s.cmps} / 写回 ${s.writes}`);
            }
        }, spd(550 + idx * 620));
    });

    const after = 550 + steps.length * 620;

    State.setTimeout(() => {
        for (let i = 0; i < n; i++) barState('g6-ms', i, 'sorted');
        explain(`✓ 归并排序完成：比较 ${cmps} 次、写回 ${writes} 次。始终 O(n log n) 且稳定，代价是需要 O(n) 额外数组（非原地）。`, 'success');
        codeHL([16, 17, 18, 19, 20, 21]);
        g6Status('g6-ms-status', '✓ 全部合并为一个有序段');
        setMetrics(String(steps.length), `比较 ${cmps} / 写回 ${writes}`, '稳定 O(nlogn)');
        State.setRunning(mod, false);
    }, spd(after + 200));
};

/* ==================== 7. 计数·桶·基数排序 ==================== */
Simulators.countBucketRadix = function(mod) {
    const { $, explain, State } = Utils;
    const arr = [2, 5, 3, 0, 2, 3, 0, 3];
    const K = 6; // 值域 0..5
    const n = arr.length;

    explain('===== 计数·桶·基数排序 =====', 'info');
    explain('非比较排序：不靠两两比较，而是用「键」直接定位。计数排序统计每个值出现次数，再按值还原，O(n+k)。', 'info');
    setMetrics('0', '值域 0..5', 'O(n+k)');

    const inputHtml = arr.map((v, i) => `<div id="g6-cb-in-${i}" style="min-width:30px;text-align:center;padding:6px;border:2px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:14px;color:var(--text);transition:all .25s">${v}</div>`).join('');
    const countHtml = Array.from({ length: K }, (_, k) =>
        `<div style="display:flex;flex-direction:column;align-items:center;gap:3px">
            <div style="font-size:10px;color:var(--text-muted)">值${k}</div>
            <div id="g6-cb-cnt-${k}" style="width:34px;height:34px;border:2px solid var(--border);border-radius:6px;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:14px;color:var(--text-dim);background:rgba(0,0,0,.25);transition:all .25s">0</div>
        </div>`
    ).join('');
    const outHtml = arr.map((v, i) => `<div id="g6-cb-out-${i}" style="min-width:30px;text-align:center;padding:6px;border:2px dashed var(--border);border-radius:6px;font-family:var(--mono);font-size:14px;color:var(--text-muted);transition:all .25s">·</div>`).join('');

    viz(`
        <div style="padding:16px">
            <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">输入数组</div>
            <div style="display:flex;gap:5px;justify-content:center;margin-bottom:12px">${inputHtml}</div>
            <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">计数数组 count[0..5]（统计每个值出现次数）</div>
            <div style="display:flex;gap:8px;justify-content:center;margin-bottom:12px">${countHtml}</div>
            <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">输出（按值从小到大还原）</div>
            <div style="display:flex;gap:5px;justify-content:center">${outHtml}</div>
            <div id="g6-cb-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">第一步：扫描输入，逐个计数...</div>
        </div>
    `);

    // 预演
    const count = new Array(K).fill(0);
    const steps = [];
    arr.forEach((v, i) => {
        count[v]++;
        steps.push({ type: 'count', i, v, cnt: count[v] });
    });
    // 还原输出
    let outPos = 0;
    const outArr = new Array(n);
    const place = [];
    const cWork = count.slice();
    for (let v = 0; v < K; v++) {
        for (let c = 0; c < cWork[v]; c++) { outArr[outPos] = v; place.push({ pos: outPos, v }); outPos++; }
    }

    steps.forEach((s, idx) => {
        State.setTimeout(() => {
            if (idx > 0 && $(`g6-cb-in-${steps[idx - 1].i}`)) {
                $(`g6-cb-in-${steps[idx - 1].i}`).style.borderColor = 'var(--green)';
                $(`g6-cb-in-${steps[idx - 1].i}`).style.color = 'var(--green)';
            }
            if ($(`g6-cb-in-${s.i}`)) { $(`g6-cb-in-${s.i}`).style.borderColor = 'var(--blue)'; $(`g6-cb-in-${s.i}`).style.color = 'var(--blue)'; }
            g6BucketStateLocal(s.v);
            if ($(`g6-cb-cnt-${s.v}`)) $(`g6-cb-cnt-${s.v}`).textContent = s.cnt;
            explain(`读到 a[${s.i}] = ${s.v} → count[${s.v}] 加到 ${s.cnt}。`, 'info');
            codeHL(12);
            g6Status('g6-cb-status', `统计 a[${s.i}]=${s.v}（count[${s.v}]=${s.cnt}）`);
            setMetrics(String(idx + 1), `已计数 ${idx + 1}/${n}`);
        }, spd(360 + idx * 300));
    });

    function g6BucketStateLocal(v) {
        for (let k = 0; k < K; k++) {
            const el = $(`g6-cb-cnt-${k}`);
            if (!el) continue;
            if (k === v) { el.style.borderColor = 'var(--blue)'; el.style.color = 'var(--blue)'; el.style.background = 'rgba(0,229,255,.18)'; }
            else { el.style.borderColor = 'var(--border)'; el.style.background = 'rgba(0,0,0,.25)'; }
        }
    }

    const afterCount = 360 + steps.length * 300;

    State.setTimeout(() => {
        for (let k = 0; k < K; k++) { if ($(`g6-cb-cnt-${k}`)) { $(`g6-cb-cnt-${k}`).style.borderColor = 'var(--purple)'; $(`g6-cb-cnt-${k}`).style.color = 'var(--purple)'; $(`g6-cb-cnt-${k}`).style.background = 'rgba(168,85,247,.18)'; } }
        explain(`计数完成：count = [${count.join(', ')}]。例如值 3 出现 ${count[3]} 次、值 0 出现 ${count[0]} 次。`, 'info');
        codeHL([10, 11, 12]);
        g6Status('g6-cb-status', `count = [${count.join(', ')}]，开始按值还原`);
    }, spd(afterCount + 200));

    // 还原阶段
    place.forEach((p, k) => {
        State.setTimeout(() => {
            if ($(`g6-cb-out-${p.pos}`)) {
                const c = G6_STATE.visited;
                $(`g6-cb-out-${p.pos}`).textContent = p.v;
                $(`g6-cb-out-${p.pos}`).style.borderStyle = 'solid';
                $(`g6-cb-out-${p.pos}`).style.borderColor = c.bd;
                $(`g6-cb-out-${p.pos}`).style.background = c.bg;
                $(`g6-cb-out-${p.pos}`).style.color = c.fg;
            }
            if ($(`g6-cb-cnt-${p.v}`)) { $(`g6-cb-cnt-${p.v}`).style.borderColor = 'var(--green)'; $(`g6-cb-cnt-${p.v}`).style.color = 'var(--green)'; $(`g6-cb-cnt-${p.v}`).style.background = 'rgba(34,197,94,.18)'; }
            explain(`按值顺序写出：把 ${p.v} 放到输出位置 ${p.pos}（count[${p.v}] 个 ${p.v} 依次落位）。`, 'info');
            codeHL([15, 16]);
            g6Status('g6-cb-status', `输出位置 ${p.pos} = ${p.v}`);
            setMetrics(String(steps.length + k + 1), `已还原 ${k + 1}/${n}`);
        }, spd(afterCount + 600 + k * 320));
    });

    const afterPlace = afterCount + 600 + place.length * 320;

    State.setTimeout(() => {
        explain('桶排序是计数排序的推广：把值分到若干「桶」里，桶内再排序后顺序收集。', 'info');
        codeHL([19, 20]);
        g6Status('g6-cb-status', `结果：[${outArr.join(', ')}]`);
    }, spd(afterPlace + 200));

    State.setTimeout(() => {
        explain('基数排序：对多位整数按「个位→十位→百位」依次用计数/桶排序，每一位稳定排序，逐位逼近全局有序。', 'info');
        codeHL([22, 23]);
        g6Status('g6-cb-status', '基数排序 = 多趟按位的桶排序');
    }, spd(afterPlace + 1400));

    State.setTimeout(() => {
        explain('✓ 非比较排序 O(n+k)：值域 k 不大时比 O(n log n) 更快；代价是需要额外计数/桶空间，且依赖键的范围。', 'success');
        g6Status('g6-cb-status', '✓ 计数排序完成，输出有序');
        setMetrics(String(steps.length + place.length), `O(n+k)`, 'O(n+k)');
        State.setRunning(mod, false);
    }, spd(afterPlace + 2600));
};

/* ==================== 8. 希尔排序 ==================== */
Simulators.shellSort = function(mod) {
    const { $, explain, State } = Utils;
    const arr = [62, 17, 99, 28, 8, 45, 31, 73];
    const n = arr.length;

    explain('===== 希尔排序 =====', 'info');
    explain('插入排序的改进：先按较大间隔 gap 把元素分组做插入排序，再逐步缩小 gap 到 1。大间隔让元素能「跨越式」快速归位。', 'info');
    setMetrics('0', 'gap = ?', '约 O(n^1.3)');

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:10px">同一个 gap 内的元素是「一组」：<span style="color:var(--yellow)">黄</span>=比较 <span style="color:var(--pink)">粉</span>=组内交换/插入</div>
            ${barChart('g6-sh', arr)}
            <div id="g6-sh-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">从 gap = n/2 开始分组...</div>
        </div>
    `);

    // 预演希尔排序（gap = n/2, n/4, ... 1）
    const steps = [];
    const w = arr.slice();
    let cmps = 0, moves = 0;
    for (let gap = Math.floor(n / 2); gap >= 1; gap = Math.floor(gap / 2)) {
        steps.push({ type: 'gap', gap });
        for (let i = gap; i < n; i++) {
            const key = w[i];
            let j = i;
            steps.push({ type: 'pick', i, gap, key });
            while (j >= gap && w[j - gap] > key) {
                cmps++; moves++;
                steps.push({ type: 'shift', from: j - gap, to: j, val: w[j - gap], key, gap, cmps, moves });
                w[j] = w[j - gap];
                j -= gap;
            }
            if (j >= gap) cmps++;
            w[j] = key;
            steps.push({ type: 'place', pos: j, key, arr: w.slice(), gap, cmps, moves });
        }
    }

    steps.forEach((s, idx) => {
        State.setTimeout(() => {
            if (s.type === 'gap') {
                for (let p = 0; p < n; p++) barState('g6-sh', p, 'default');
                explain(`── gap = ${s.gap} ──：把下标差为 ${s.gap} 的元素视为同一组，对每组做插入排序。`, 'info');
                codeHL(6);
                g6Status('g6-sh-status', `当前间隔 gap = ${s.gap}`);
                setMetrics(String(idx + 1), `gap = ${s.gap}`);
            } else if (s.type === 'pick') {
                barState('g6-sh', s.i, 'pivot');
                explain(`取组内元素 key = a[${s.i}] = ${s.key}，与组内左侧（隔 ${s.gap}）比较插入。`, 'info');
                codeHL([7, 8, 9]);
                g6Status('g6-sh-status', `gap=${s.gap}，待插入 ${s.key}`);
            } else if (s.type === 'shift') {
                barState('g6-sh', s.from, 'compare');
                barState('g6-sh', s.to, 'swap');
                barValue('g6-sh', s.to, s.val);
                explain(`组内 a[${s.from}]=${s.val} > key=${s.key} → 右移 ${s.gap} 格到位置 ${s.to}。`, 'warn');
                codeHL([11, 12, 13]);
                g6Status('g6-sh-status', `跨 ${s.gap} 右移（比较 ${s.cmps} / 移动 ${s.moves}）`);
            } else if (s.type === 'place') {
                barValue('g6-sh', s.pos, s.key);
                barState('g6-sh', s.pos, 'visited');
                explain(`key=${s.key} 落到位置 ${s.pos}，该组局部有序。`, 'info');
                codeHL(15);
                g6Status('g6-sh-status', `插入到下标 ${s.pos}`);
            }
        }, spd(380 + idx * 300));
    });

    const after = 380 + steps.length * 300;

    State.setTimeout(() => {
        for (let i = 0; i < n; i++) barState('g6-sh', i, 'sorted');
        explain(`✓ 希尔排序完成：比较 ${cmps} 次、移动 ${moves} 次。gap=1 时就是普通插入排序，但此时数组已大致有序，移动很少，整体快于直接插入排序。`, 'success');
        codeHL([5, 6]);
        g6Status('g6-sh-status', '✓ gap 收缩到 1，完成排序');
        setMetrics(String(steps.length), `比较 ${cmps} / 移动 ${moves}`, '约 O(n^1.3)');
        State.setRunning(mod, false);
    }, spd(after + 200));
};

/* ==================== 9. 哈希与链地址法 ==================== */
Simulators.hashingChaining = function(mod) {
    const { $, explain, State } = Utils;
    const SIZE = 7;
    const keys = [50, 700, 76, 85, 92, 73, 101];

    explain('===== 哈希与链地址法 =====', 'info');
    explain('哈希表用哈希函数 h(key) 把键直接映射到桶下标，理想是 O(1) 存取。多个键映射到同一桶叫「冲突」，链地址法在该桶后挂一条链表。', 'info');
    setMetrics('0', `h(k)=k%${SIZE}`, '平均 O(1)');

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">哈希函数 <span style="font-family:var(--mono);color:var(--blue)">h(key) = key % ${SIZE}</span> —— 桶下标高亮，冲突挂到链表尾</div>
            <div style="text-align:center;font-size:11px;color:var(--text-dim);margin-bottom:10px">待插入键：${keys.join(', ')}</div>
            ${g6BucketsHTML('g6-hc', SIZE)}
            <div id="g6-hc-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐个插入键...</div>
        </div>
    `);

    const bucketCount = new Array(SIZE).fill(0);
    keys.forEach((key, k) => {
        const idx = key % SIZE;
        State.setTimeout(() => {
            // 复位上一个高亮
            for (let b = 0; b < SIZE; b++) g6BucketState('g6-hc', b, 'default');
            g6BucketState('g6-hc', idx, 'active');
            const collide = bucketCount[idx] > 0;
            bucketCount[idx]++;
            g6BucketAppend('g6-hc', idx, key, collide ? 'swap' : 'visited');
            if (collide) {
                explain(`插入 ${key}：h(${key}) = ${key} % ${SIZE} = ${idx}，但桶 ${idx} 已有元素 → 冲突！挂到该桶链表尾部（粉色）。`, 'warn');
                codeHL([19, 22, 23]);
                g6Status('g6-hc-status', `${key} → 桶 ${idx}（冲突，挂链表）`);
            } else {
                explain(`插入 ${key}：h(${key}) = ${key} % ${SIZE} = ${idx}，桶 ${idx} 为空，直接放入。`, 'info');
                codeHL([18, 19, 23]);
                g6Status('g6-hc-status', `${key} → 桶 ${idx}（空桶，直接放）`);
            }
            setMetrics(String(k + 1), `已插入 ${k + 1}/${keys.length}`);
        }, spd(500 + k * 900));
    });

    const after = 500 + keys.length * 900;

    State.setTimeout(() => {
        const idx = 85 % SIZE;
        for (let b = 0; b < SIZE; b++) g6BucketState('g6-hc', b, 'default');
        g6BucketState('g6-hc', idx, 'key');
        explain(`查找 key=85：先算 h(85)=${idx}，只在桶 ${idx} 这一条链表里顺序比对，不必扫描全表。`, 'info');
        codeHL([27, 28, 29, 30, 31]);
        g6Status('g6-hc-status', `查找 85 → 直接定位桶 ${idx} 的链表`);
    }, spd(after + 200));

    State.setTimeout(() => {
        explain('链地址法优点：装载因子可大于 1，删除简单（链表删点）；缺点：要额外指针、链太长时退化为 O(n)。', 'info');
        codeHL([7, 8, 9, 10]);
        g6Status('g6-hc-status', '装载因子 α = 元素数 / 桶数，决定平均链长');
    }, spd(after + 1400));

    State.setTimeout(() => {
        explain('✓ 哈希 + 链地址法：好的哈希函数让键均匀散布到各桶，平均查找/插入接近 O(1)。', 'success');
        codeHL([13, 14, 15]);
        g6Status('g6-hc-status', '✓ 链地址法处理冲突，平均 O(1)');
        State.setRunning(mod, false);
    }, spd(after + 2600));
};

/* ==================== 10. 开放地址法 ==================== */
Simulators.openAddressing = function(mod) {
    const { $, explain, State } = Utils;
    const SIZE = 10;
    const keys = [26, 30, 36, 35, 46];

    explain('===== 开放地址法 =====', 'info');
    explain('不挂链表，所有元素都存在表内。冲突时按探测序列找下一个空槽：线性探测 (h+i)%m。高亮探测走过的路径。', 'info');
    setMetrics('0', `h(k)=k%${SIZE}`, '线性探测');

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">哈希表（开放地址，线性探测）<span style="font-family:var(--mono);color:var(--blue)">h(k)=k%${SIZE}，冲突试 (h+1),(h+2)...</span></div>
            <div style="text-align:center;font-size:11px;color:var(--text-dim);margin-bottom:10px">待插入键：${keys.join(', ')}</div>
            ${g6BucketsHTML('g6-oa', SIZE)}
            <div id="g6-oa-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐个插入键，冲突时线性探测...</div>
        </div>
    `);

    const table = new Array(SIZE).fill(null);

    // 预演探测序列
    const plan = keys.map(key => {
        const home = key % SIZE;
        let i = 0, pos = home;
        const probes = [];
        while (table[pos] !== null) { probes.push(pos); i++; pos = (home + i) % SIZE; }
        probes.push(pos);
        table[pos] = key;
        return { key, home, probes, final: pos };
    });

    let t = 0;
    const stepGap = 700;
    plan.forEach((p, k) => {
        // 起始：定位 home
        State.setTimeout(() => {
            for (let b = 0; b < SIZE; b++) g6BucketState('g6-oa', b, table2State(b));
            g6BucketState('g6-oa', p.home, 'active');
            explain(`插入 ${p.key}：h(${p.key}) = ${p.key} % ${SIZE} = ${p.home}，先看槽 ${p.home}。`, 'info');
            codeHL([12, 13, 14]);
            g6Status('g6-oa-status', `${p.key} 起始探测槽 ${p.home}`);
        }, spd(500 + (t++) * stepGap));

        // 探测路径（除最后一个落点之外的都是冲突）
        p.probes.forEach((pos, pi) => {
            State.setTimeout(() => {
                if (pi < p.probes.length - 1) {
                    g6BucketState('g6-oa', pos, 'swap');
                    explain(`槽 ${pos} 已被占用 → 线性探测下一个：(h + ${pi + 1}) % ${SIZE} = ${p.probes[pi + 1]}。`, 'warn');
                    codeHL([13, 14, 15]);
                    g6Status('g6-oa-status', `${p.key}：槽 ${pos} 冲突，右移探测`);
                } else {
                    g6SlotSet('g6-oa', pos, p.key, 'visited');
                    g6BucketState('g6-oa', pos, 'visited');
                    explain(`槽 ${pos} 为空 → 落位！${p.key} 存入下标 ${pos}（探测 ${p.probes.length} 次）。`, 'info');
                    codeHL(15);
                    g6Status('g6-oa-status', `${p.key} → 槽 ${pos}`);
                    occupied[pos] = p.key;
                }
            }, spd(500 + (t++) * stepGap));
        });

        State.setTimeout(() => {
            setMetrics(String(k + 1), `已插入 ${k + 1}/${keys.length}`);
        }, spd(500 + t * stepGap));
    });

    const occupied = {};
    function table2State(b) { return occupied[b] !== undefined ? 'visited' : 'default'; }

    const after = 500 + (t + 1) * stepGap;

    State.setTimeout(() => {
        explain('二次探测用 (h + i²) % m、双重哈希用 (h1 + i·h2(k)) % m，都为了减少线性探测的「聚集 clustering」现象。', 'info');
        codeHL([21, 22, 23, 24]);
        g6Status('g6-oa-status', '二次探测 / 双重哈希：缓解聚集');
    }, spd(after + 200));

    State.setTimeout(() => {
        explain('开放地址法装载因子必须 < 1（表满就插不进）；删除要用「墓碑」标记，否则会截断后续键的探测链。', 'info');
        codeHL([30, 31, 32, 33, 34, 35]);
        g6Status('g6-oa-status', '注意：α<1，删除需墓碑标记');
    }, spd(after + 1400));

    State.setTimeout(() => {
        explain('✓ 开放地址法：所有数据在表内、无需指针、缓存友好；代价是冲突探测与聚集，需控制装载因子。', 'success');
        codeHL([11, 12, 13, 14, 15]);
        g6Status('g6-oa-status', '✓ 线性探测插入完成');
        State.setRunning(mod, false);
    }, spd(after + 2600));
};

/* ==================== 11. 哈希函数设计 ==================== */
Simulators.hashFunctions = function(mod) {
    const { $, explain, State } = Utils;
    const SIZE = 10;
    const keys = [123, 456, 789, 1234, 5678];

    explain('===== 哈希函数设计 =====', 'info');
    explain('好的哈希函数应：计算快、把键尽量均匀地散布到所有桶（减少冲突）。常见方法：除留余数法、折叠法、平方取中法。', 'info');
    setMetrics('0', `表大小 ${SIZE}`, '均匀分散');

    const methodHtml = ['除留余数法', '折叠法', '平方取中法'].map((m, i) =>
        `<div id="g6-hf-m-${i}" style="padding:6px 10px;border:1px solid var(--border);border-radius:6px;font-size:11px;color:var(--text-dim);transition:all .3s">${m}</div>`
    ).join('');

    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:8px;justify-content:center;margin-bottom:12px">${methodHtml}</div>
            <div id="g6-hf-formula" style="text-align:center;font-family:var(--mono);font-size:13px;color:var(--blue);min-height:20px;margin-bottom:10px">选择哈希方法...</div>
            <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">键 → 桶下标映射</div>
            ${g6BucketsHTML('g6-hf', SIZE)}
            <div id="g6-hf-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">演示除留余数法...</div>
        </div>
    `);

    // 除留余数法演示
    State.setTimeout(() => {
        if ($('g6-hf-m-0')) { $('g6-hf-m-0').style.borderColor = 'var(--blue)'; $('g6-hf-m-0').style.color = 'var(--blue)'; $('g6-hf-m-0').style.background = 'rgba(0,229,255,.12)'; }
        if ($('g6-hf-formula')) $('g6-hf-formula').textContent = 'h(key) = key % m（m 取质数效果好）';
        explain('① 除留余数法 h(k)=k%m：最常用。m 最好取质数（如 10 改 7、13），能让余数分布更均匀、减少规律性冲突。', 'info');
        codeHL([6, 7, 8, 9]);
        g6Status('g6-hf-status', '除留余数：h(k) = k % 10');
    }, spd(600));

    keys.forEach((key, k) => {
        State.setTimeout(() => {
            const idx = key % SIZE;
            for (let b = 0; b < SIZE; b++) g6BucketState('g6-hf', b, 'default');
            g6BucketState('g6-hf', idx, 'active');
            g6BucketAppend('g6-hf', idx, key, 'visited');
            explain(`映射 ${key}：${key} % ${SIZE} = ${idx} → 落桶 ${idx}（末位数字决定，因为 %10）。`, 'info');
            codeHL(8);
            g6Status('g6-hf-status', `${key} → 桶 ${idx}`);
            setMetrics(String(k + 1), `已映射 ${k + 1}/${keys.length}`);
        }, spd(1500 + k * 750));
    });

    const after = 1500 + keys.length * 750;

    State.setTimeout(() => {
        if ($('g6-hf-m-1')) { $('g6-hf-m-1').style.borderColor = 'var(--purple)'; $('g6-hf-m-1').style.color = 'var(--purple)'; $('g6-hf-m-1').style.background = 'rgba(168,85,247,.12)'; }
        if ($('g6-hf-formula')) $('g6-hf-formula').textContent = '折叠法：1234 → 12 + 34 = 46 → 46 % 10 = 6';
        explain('② 折叠法：把长键按位数分段相加，再取模。例 1234 拆成 12|34，相加 46，再 %10 得 6，让所有位都参与运算。', 'info');
        codeHL([18, 19, 20, 21, 22, 23, 24]);
        g6Status('g6-hf-status', '折叠法：分段求和再取模');
    }, spd(after + 200));

    State.setTimeout(() => {
        if ($('g6-hf-m-2')) { $('g6-hf-m-2').style.borderColor = 'var(--green)'; $('g6-hf-m-2').style.color = 'var(--green)'; $('g6-hf-m-2').style.background = 'rgba(34,197,94,.12)'; }
        if ($('g6-hf-formula')) $('g6-hf-formula').textContent = '平方取中：123² = 15129 → 取中间 12 → % 10';
        explain('③ 平方取中法：先平方再取中间几位。中间位受所有原位影响，分布更均匀。', 'info');
        codeHL([12, 13, 14]);
        g6Status('g6-hf-status', '平方取中：取平方的中间位');
    }, spd(after + 1400));

    State.setTimeout(() => {
        explain('✓ 哈希函数三原则：① 计算高效；② 均匀分散减少冲突；③ 充分利用键的所有位。除留余数法用质数 m 是首选。', 'success');
        codeHL([28, 29, 30, 31]);
        g6Status('g6-hf-status', '✓ 均匀分散是好哈希函数的核心');
        State.setRunning(mod, false);
    }, spd(after + 2600));
};

/* ==================== 12. 图的表示 ==================== */
Simulators.graphRepresentation = function(mod) {
    const { $, explain, State } = Utils;
    // 无向图：4 个顶点
    const nodes = { 1: { x: 110, y: 60 }, 2: { x: 360, y: 60 }, 3: { x: 110, y: 220 }, 4: { x: 360, y: 220 } };
    const edges = [{ a: 1, b: 2 }, { a: 1, b: 3 }, { a: 2, b: 3 }, { a: 3, b: 4 }];
    const V = [1, 2, 3, 4];

    explain('===== 图的表示 =====', 'info');
    explain('图 G=(V,E) 由顶点集和边集组成。两种存储法：邻接矩阵（V×V 的 0/1 表）和邻接表（每个顶点挂一条邻居链表）。', 'info');
    setMetrics('4 顶点', '4 条边', '矩阵/表');

    // 邻接矩阵 HTML
    let matHtml = '<table style="border-collapse:collapse;margin:0 auto;font-family:var(--mono);font-size:12px"><tr><td style="width:26px"></td>';
    V.forEach(v => { matHtml += `<td style="width:26px;text-align:center;color:var(--blue)">${v}</td>`; });
    matHtml += '</tr>';
    V.forEach(r => {
        matHtml += `<tr><td style="text-align:center;color:var(--blue)">${r}</td>`;
        V.forEach(c => { matHtml += `<td id="g6-gr-m-${r}-${c}" style="width:26px;height:26px;text-align:center;border:1px solid var(--border);color:var(--text-muted);transition:all .3s">0</td>`; });
        matHtml += '</tr>';
    });
    matHtml += '</table>';

    // 邻接表 HTML
    let listHtml = V.map(v => `<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px"><div style="width:24px;height:24px;border:2px solid var(--blue);border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:12px;color:var(--blue)">${v}</div><span style="color:var(--text-muted)">→</span><div id="g6-gr-l-${v}" style="flex:1;font-family:var(--mono);font-size:12px;color:var(--text-dim)"></div></div>`).join('');

    viz(`
        <div style="padding:14px">
            <div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center;align-items:flex-start">
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">无向图（节点+边）</div>
                    ${g6GraphHTML('g6-gr', nodes, edges, { width: 460, height: 280, r: 18 })}
                </div>
                <div style="display:flex;flex-direction:column;gap:14px">
                    <div><div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">① 邻接矩阵 A[i][j]</div>${matHtml}</div>
                    <div><div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">② 邻接表</div>${listHtml}</div>
                </div>
            </div>
            <div id="g6-gr-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐条边填入矩阵与邻接表...</div>
        </div>
    `);

    const adj = {}; V.forEach(v => adj[v] = []);

    edges.forEach((e, k) => {
        State.setTimeout(() => {
            g6NodeState('g6-gr', e.a, 'active');
            g6NodeState('g6-gr', e.b, 'active');
            g6EdgeColor('g6-gr', e.a, e.b, 'var(--blue)', 3.5);
            // 无向图：对称填 1
            [[e.a, e.b], [e.b, e.a]].forEach(pr => {
                if ($(`g6-gr-m-${pr[0]}-${pr[1]}`)) {
                    $(`g6-gr-m-${pr[0]}-${pr[1]}`).textContent = '1';
                    $(`g6-gr-m-${pr[0]}-${pr[1]}`).style.color = 'var(--green)';
                    $(`g6-gr-m-${pr[0]}-${pr[1]}`).style.background = 'rgba(34,197,94,.18)';
                }
            });
            adj[e.a].push(e.b); adj[e.b].push(e.a);
            if ($(`g6-gr-l-${e.a}`)) $(`g6-gr-l-${e.a}`).textContent = adj[e.a].join(' → ');
            if ($(`g6-gr-l-${e.b}`)) $(`g6-gr-l-${e.b}`).textContent = adj[e.b].join(' → ');
            explain(`边 (${e.a}, ${e.b})：无向图对称，矩阵 A[${e.a}][${e.b}]=A[${e.b}][${e.a}]=1；邻接表里两个顶点互相加入对方链表。`, 'info');
            codeHL([10, 11, 25, 28]);
            g6Status('g6-gr-status', `加入边 (${e.a}, ${e.b})`);
            setMetrics('4 顶点', `${k + 1}/4 边`);
        }, spd(600 + k * 1000));
    });

    const after = 600 + edges.length * 1000;

    State.setTimeout(() => {
        V.forEach(v => g6NodeState('g6-gr', v, 'default'));
        explain('邻接矩阵：判断两点是否相邻 O(1)，但占 O(V²) 空间，稀疏图很浪费。', 'info');
        codeHL([5, 6, 7]);
        g6Status('g6-gr-status', '邻接矩阵 O(V²) 空间，查边 O(1)');
    }, spd(after + 200));

    State.setTimeout(() => {
        explain('邻接表：空间 O(V+E)，适合稀疏图；遍历某点的邻居很快，但判断两点是否相邻要扫链表。', 'info');
        codeHL([14, 15, 16, 17, 18, 19, 20]);
        g6Status('g6-gr-status', '邻接表 O(V+E) 空间，省稀疏图内存');
    }, spd(after + 1400));

    State.setTimeout(() => {
        explain('✓ 稠密图用邻接矩阵、稀疏图用邻接表；有向图矩阵不对称（A[i][j] 表示 i→j），无向图对称。', 'success');
        codeHL([9, 10, 11, 22]);
        g6Status('g6-gr-status', '✓ 两种表示各有适用场景');
        State.setRunning(mod, false);
    }, spd(after + 2600));
};

/* ==================== 13. 广度优先搜索 BFS ==================== */
Simulators.bfs = function(mod) {
    const { $, explain, State } = Utils;
    // 课程经典 7 顶点图
    const nodes = {
        1: { x: 240, y: 40 }, 2: { x: 110, y: 120 }, 3: { x: 240, y: 120 },
        4: { x: 370, y: 120 }, 5: { x: 300, y: 210 }, 6: { x: 230, y: 280 }, 7: { x: 370, y: 280 }
    };
    const edges = [
        { a: 1, b: 2 }, { a: 1, b: 3 }, { a: 1, b: 4 }, { a: 2, b: 3 },
        { a: 3, b: 4 }, { a: 3, b: 5 }, { a: 4, b: 5 }, { a: 5, b: 6 }, { a: 5, b: 7 }
    ];
    const adj = { 1: [2, 3, 4], 2: [1, 3], 3: [1, 2, 4, 5], 4: [1, 3, 5], 5: [3, 4, 6, 7], 6: [5], 7: [5] };

    explain('===== 广度优先搜索 BFS =====', 'info');
    explain('BFS 类似树的层序遍历，用「队列」：访问起点入队；不断出队一个顶点，把它所有未访问邻居访问后入队。逐层向外扩展。', 'info');
    setMetrics('0', '队列 []', 'O(V+E)');

    viz(`
        <div style="padding:14px">
            ${g6GraphHTML('g6-bfs', nodes, edges, { width: 480, height: 320, r: 17 })}
            <div style="display:flex;gap:16px;justify-content:center;margin-top:6px;flex-wrap:wrap">
                <div style="text-align:center"><div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">队列（先进先出）</div><div id="g6-bfs-queue" style="min-width:160px;min-height:34px;border:1px dashed var(--blue);border-radius:6px;display:flex;gap:5px;align-items:center;justify-content:center;padding:4px;font-family:var(--mono)"></div></div>
                <div style="text-align:center"><div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">访问序列</div><div id="g6-bfs-order" style="min-width:160px;min-height:34px;border:1px dashed var(--green);border-radius:6px;display:flex;align-items:center;justify-content:center;padding:4px;font-family:var(--mono);color:var(--green)"></div></div>
            </div>
            <div id="g6-bfs-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">从顶点 1 出发...</div>
        </div>
    `);

    // 预演 BFS，记录步骤
    const steps = [];
    const visited = {};
    const queue = [];
    const order = [];
    visited[1] = true; queue.push(1);
    steps.push({ type: 'enqueue', v: 1, from: null, queue: queue.slice(), order: order.slice() });
    while (queue.length) {
        const u = queue.shift();
        order.push(u);
        steps.push({ type: 'dequeue', v: u, queue: queue.slice(), order: order.slice() });
        adj[u].forEach(w => {
            if (!visited[w]) {
                visited[w] = true; queue.push(w);
                steps.push({ type: 'enqueue', v: w, from: u, queue: queue.slice(), order: order.slice() });
            }
        });
    }

    function drawQueue(q) {
        if (!$('g6-bfs-queue')) return;
        $('g6-bfs-queue').innerHTML = q.length
            ? q.map(v => `<span style="min-width:24px;text-align:center;padding:4px 6px;border:2px solid var(--blue);border-radius:5px;color:var(--blue)">${v}</span>`).join('')
            : '<span style="color:var(--text-muted)">空</span>';
    }
    function drawOrder(o) { if ($('g6-bfs-order')) $('g6-bfs-order').textContent = o.length ? o.join(' → ') : '—'; }

    steps.forEach((s, idx) => {
        State.setTimeout(() => {
            if (s.type === 'enqueue') {
                g6NodeState('g6-bfs', s.v, 'active');
                if (s.from) g6EdgeColor('g6-bfs', s.from, s.v, 'var(--blue)', 3.5);
                explain(s.from === null
                    ? `起点 ${s.v}：标记已访问并入队。`
                    : `访问 ${s.from} 的邻居 ${s.v}：标记已访问，入队等待之后探索。`, 'info');
                codeHL(s.from === null ? [14, 15] : [20, 21, 22]);
                g6Status('g6-bfs-status', `${s.v} 入队`);
            } else if (s.type === 'dequeue') {
                g6NodeState('g6-bfs', s.v, 'visited');
                explain(`出队 ${s.v} → 开始「探索」它：检查所有邻居 [${adj[s.v].join(', ')}]，未访问的入队。`, 'warn');
                codeHL([16, 17, 18, 19]);
                g6Status('g6-bfs-status', `出队 ${s.v}，探索其邻居`);
            }
            drawQueue(s.queue);
            drawOrder(s.order);
            setMetrics(String(idx + 1), `队列长 ${s.queue.length}`);
        }, spd(550 + idx * 620));
    });

    const after = 550 + steps.length * 620;

    State.setTimeout(() => {
        for (let v = 1; v <= 7; v++) g6NodeState('g6-bfs', v, 'visited');
        explain(`✓ BFS 完成，访问序列 ${order.join(' → ')}。队列保证「先发现的先探索」，因此是按层扩展，可求无权图最短路（层数=最短边数）。`, 'success');
        codeHL([13, 14, 15, 16]);
        g6Status('g6-bfs-status', `✓ BFS 序列：${order.join(' → ')}`);
        setMetrics(String(steps.length), '队列 []', 'O(V+E)');
        State.setRunning(mod, false);
    }, spd(after + 200));
};

/* ==================== 14. 深度优先搜索 DFS ==================== */
Simulators.dfs = function(mod) {
    const { $, explain, State } = Utils;
    const nodes = {
        1: { x: 240, y: 40 }, 2: { x: 110, y: 120 }, 3: { x: 240, y: 120 },
        4: { x: 370, y: 120 }, 5: { x: 300, y: 210 }, 6: { x: 230, y: 280 }, 7: { x: 370, y: 280 }
    };
    const edges = [
        { a: 1, b: 2 }, { a: 1, b: 3 }, { a: 1, b: 4 }, { a: 2, b: 3 },
        { a: 3, b: 4 }, { a: 3, b: 5 }, { a: 4, b: 5 }, { a: 5, b: 6 }, { a: 5, b: 7 }
    ];
    const adj = { 1: [2, 3, 4], 2: [1, 3], 3: [1, 2, 4, 5], 4: [1, 3, 5], 5: [3, 4, 6, 7], 6: [5], 7: [5] };

    explain('===== 深度优先搜索 DFS =====', 'info');
    explain('DFS 类似树的先序遍历，用「栈」（或递归）：到一个顶点就一路深入它的某个未访问邻居；走到死路再回溯（弹栈）换别的分支。', 'info');
    setMetrics('0', '栈 []', 'O(V+E)');

    viz(`
        <div style="padding:14px">
            ${g6GraphHTML('g6-dfs', nodes, edges, { width: 480, height: 320, r: 17 })}
            <div style="display:flex;gap:16px;justify-content:center;margin-top:6px;flex-wrap:wrap">
                <div style="text-align:center"><div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">栈（后进先出）</div><div id="g6-dfs-stack" style="min-width:140px;min-height:34px;border:1px dashed var(--purple);border-radius:6px;display:flex;gap:5px;align-items:center;justify-content:center;padding:4px;font-family:var(--mono)"></div></div>
                <div style="text-align:center"><div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">访问序列</div><div id="g6-dfs-order" style="min-width:160px;min-height:34px;border:1px dashed var(--green);border-radius:6px;display:flex;align-items:center;justify-content:center;padding:4px;font-family:var(--mono);color:var(--green)"></div></div>
            </div>
            <div id="g6-dfs-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">从顶点 1 出发，一路深入...</div>
        </div>
    `);

    // 预演 DFS（递归模拟，显式栈表示调用路径），记录步骤
    const steps = [];
    const visited = {};
    const stack = [];
    const order = [];
    function dfs(u, from) {
        visited[u] = true;
        order.push(u);
        stack.push(u);
        steps.push({ type: 'visit', v: u, from: from, stack: stack.slice(), order: order.slice() });
        adj[u].forEach(w => {
            if (!visited[w]) dfs(w, u);
        });
        steps.push({ type: 'backtrack', v: u, stack: stack.slice(), order: order.slice() });
        stack.pop();
    }
    dfs(1, null);

    function drawStack(st) {
        if (!$('g6-dfs-stack')) return;
        $('g6-dfs-stack').innerHTML = st.length
            ? st.map((v, i) => `<span style="min-width:24px;text-align:center;padding:4px 6px;border:2px solid ${i === st.length - 1 ? 'var(--blue)' : 'var(--purple)'};border-radius:5px;color:${i === st.length - 1 ? 'var(--blue)' : 'var(--purple)'}">${v}</span>`).join('')
            : '<span style="color:var(--text-muted)">空</span>';
    }
    function drawOrder(o) { if ($('g6-dfs-order')) $('g6-dfs-order').textContent = o.length ? o.join(' → ') : '—'; }

    steps.forEach((s, idx) => {
        State.setTimeout(() => {
            if (s.type === 'visit') {
                g6NodeState('g6-dfs', s.v, 'active');
                if (s.from) g6EdgeColor('g6-dfs', s.from, s.v, 'var(--blue)', 3.5);
                explain(s.from === null
                    ? `起点 ${s.v}：访问并压栈，开始深入。`
                    : `从 ${s.from} 深入到未访问邻居 ${s.v}：访问并压栈（暂停 ${s.from} 的探索）。`, 'info');
                codeHL([9, 10, 11]);
                g6Status('g6-dfs-status', `深入访问 ${s.v}，压栈`);
            } else if (s.type === 'backtrack') {
                g6NodeState('g6-dfs', s.v, 'visited');
                explain(`${s.v} 的邻居都访问过了 → 完全探索完毕，弹栈回溯到上一个顶点继续。`, 'warn');
                codeHL([11, 12, 13]);
                g6Status('g6-dfs-status', `${s.v} 探索完毕，回溯（弹栈）`);
            }
            drawStack(s.stack);
            drawOrder(s.order);
            setMetrics(String(idx + 1), `栈深 ${s.stack.length}`);
        }, spd(550 + idx * 560));
    });

    const after = 550 + steps.length * 560;

    State.setTimeout(() => {
        for (let v = 1; v <= 7; v++) g6NodeState('g6-dfs', v, 'visited');
        explain(`✓ DFS 完成，访问序列 ${order.join(' → ')}。栈（或递归）记住回溯路径。DFS 用于连通性判断、环检测、拓扑排序等。`, 'success');
        codeHL([8, 9, 10, 11, 12, 13]);
        g6Status('g6-dfs-status', `✓ DFS 序列：${order.join(' → ')}`);
        setMetrics(String(steps.length), '栈 []', 'O(V+E)');
        State.setRunning(mod, false);
    }, spd(after + 200));
};

/* ==================== 15. 不相交子集（并查集） ==================== */
Simulators.disjointSet = function(mod) {
    const { $, explain, State } = Utils;
    const N = 7;

    explain('===== 不相交子集（并查集） =====', 'info');
    explain('并查集用数组表示：parent[i] 存父节点；根节点存负数（绝对值=该集合元素个数）。两操作：find 沿父指针找根、union 合并两集合（小树并到大树）。', 'info');
    setMetrics(`${N} 个单元素集`, 'parent[]', 'find/union 近 O(1)');

    // parent 数组：初始全 -1（各自成集，size=1）
    const parent = new Array(N + 1).fill(-1);

    function arrHtml() {
        let s = '<div style="display:flex;gap:5px;justify-content:center;flex-wrap:wrap">';
        for (let i = 1; i <= N; i++) {
            s += `<div style="display:flex;flex-direction:column;align-items:center">
                <div style="font-size:9px;color:var(--text-muted)">[${i}]</div>
                <div id="g6-ds-arr-${i}" style="min-width:34px;text-align:center;padding:6px;border:2px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:13px;color:var(--text);transition:all .25s">${parent[i]}</div>
            </div>`;
        }
        s += '</div>';
        return s;
    }

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:11px;color:var(--text-dim);margin-bottom:6px">parent 数组（负数=根，|值|=集合大小；正数=指向父节点）</div>
            <div id="g6-ds-arr">${arrHtml()}</div>
            <div style="text-align:center;font-size:11px;color:var(--text-dim);margin:14px 0 6px">连通分量（同色=同一集合，箭头指向父/根）</div>
            <div id="g6-ds-forest" style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap;min-height:60px;font-family:var(--mono)"></div>
            <div id="g6-ds-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">初始：7 个独立集合，每个 parent = -1...</div>
        </div>
    `);

    function find(x) { while (parent[x] >= 0) x = parent[x]; return x; }

    function drawForest(hl) {
        if (!$('g6-ds-forest')) return;
        // 按根分组
        const groups = {};
        for (let i = 1; i <= N; i++) { const r = find(i); (groups[r] = groups[r] || []).push(i); }
        const palette = ['var(--blue)', 'var(--green)', 'var(--purple)', 'var(--yellow)', 'var(--pink)', 'var(--blue)', 'var(--green)'];
        let ci = 0;
        $('g6-ds-forest').innerHTML = Object.keys(groups).map(r => {
            const color = (hl && hl.indexOf(parseInt(r)) >= 0) ? 'var(--pink)' : palette[ci++ % palette.length];
            const members = groups[r].map(m => {
                const isRoot = (m === parseInt(r));
                return `<span style="padding:3px 7px;border:2px solid ${color};border-radius:5px;color:${color};${isRoot ? 'font-weight:bold;background:rgba(255,255,255,.05)' : ''}">${m}${isRoot ? '*' : ''}</span>`;
            }).join('<span style="color:var(--text-muted)">·</span>');
            return `<div style="display:flex;flex-direction:column;align-items:center;gap:3px"><div style="display:flex;gap:3px;align-items:center">${members}</div><span style="font-size:9px;color:var(--text-muted)">根 ${r}（${groups[r].length} 个）</span></div>`;
        }).join('');
    }

    function refreshArr(hl) {
        for (let i = 1; i <= N; i++) {
            if (!$(`g6-ds-arr-${i}`)) continue;
            $(`g6-ds-arr-${i}`).textContent = parent[i];
            const isRoot = parent[i] < 0;
            const c = (hl && hl.indexOf(i) >= 0) ? G6_STATE.swap : (isRoot ? G6_STATE.key : G6_STATE.default);
            $(`g6-ds-arr-${i}`).style.borderColor = c.bd;
            $(`g6-ds-arr-${i}`).style.color = c.fg;
            $(`g6-ds-arr-${i}`).style.background = c.bg;
        }
    }

    State.setTimeout(() => { drawForest(); refreshArr(); explain('① 初始每个元素自成一集，parent 全为 -1（负数表示根，绝对值 1 表示集合里 1 个元素）。', 'info'); codeHL([8, 9, 10]); g6Status('g6-ds-status', '7 个独立集合'); }, spd(500));

    // 一系列 union 操作（加权合并：小并大）
    const unions = [[1, 2], [3, 4], [5, 6], [1, 3], [5, 1]];
    let t = 0;
    unions.forEach((pair, k) => {
        State.setTimeout(() => {
            const ru = find(pair[0]), rv = find(pair[1]);
            refreshArr([pair[0], pair[1]]);
            explain(`union(${pair[0]}, ${pair[1]})：先 find 各自的根 → 根 ${ru}、根 ${rv}。`, 'info');
            codeHL([20, 21]);
            g6Status('g6-ds-status', `union(${pair[0]}, ${pair[1]})：根 ${ru} vs 根 ${rv}`);
        }, spd(1400 + (t++) * 1300));

        State.setTimeout(() => {
            const ru = find(pair[0]), rv = find(pair[1]);
            if (ru === rv) {
                explain(`根相同（都是 ${ru}）→ 已在同一集合，再连会成环。这正是并查集用于「环检测」的原理。`, 'warn');
                codeHL(22);
                g6Status('g6-ds-status', `${pair[0]} 与 ${pair[1]} 已连通（连则成环）`);
            } else {
                // 加权合并：把元素少的并到元素多的根下
                let big = ru, small = rv;
                if (parent[ru] > parent[rv]) { big = rv; small = ru; } // parent 越负元素越多
                parent[big] += parent[small];  // 累加大小
                parent[small] = big;            // small 根指向 big 根
                refreshArr([small, big]);
                explain(`根不同 → 加权合并：把元素少的根 ${small} 挂到元素多的根 ${big} 下，parent[${big}] 累加为 ${parent[big]}（共 ${-parent[big]} 个元素）。`, 'warn');
                codeHL([23, 24, 25]);
                g6Status('g6-ds-status', `合并：根 ${small} → 根 ${big}`);
            }
            drawForest([find(pair[0])]);
            setMetrics(`${countSets()} 个集合`, `union ${k + 1}/${unions.length}`);
        }, spd(1400 + (t++) * 1300));
    });

    function countSets() { let c = 0; for (let i = 1; i <= N; i++) if (parent[i] < 0) c++; return c; }

    const after = 1400 + t * 1300;

    State.setTimeout(() => {
        drawForest();
        refreshArr();
        explain(`find 演示：求 find(6) 时，从 6 沿 parent 指针一路上溯，直到遇到负数（根）才停，返回根编号。`, 'info');
        codeHL([13, 14, 15, 16]);
        g6Status('g6-ds-status', 'find(x)：沿父指针上溯到根');
    }, spd(after + 200));

    State.setTimeout(() => {
        explain(`✓ 并查集：union 合并连通分量、find 查根判连通。加权合并（小并大）控制树高，配合「路径压缩」可达近 O(1)。Kruskal 最小生成树即靠它做环检测。`, 'success');
        codeHL([20, 21, 22, 23, 24, 25]);
        g6Status('g6-ds-status', `✓ 当前共 ${countSets()} 个连通分量`);
        setMetrics(`${countSets()} 个集合`, 'parent[]', 'find/union 近 O(1)');
        State.setRunning(mod, false);
    }, spd(after + 1400));
};
