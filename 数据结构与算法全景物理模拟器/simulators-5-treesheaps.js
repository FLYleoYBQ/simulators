/**
 * 🌳 模块五 · 栈·队列·树·堆 —— 主面板模拟器
 *
 * 对应课程章节：13（栈/表达式）、14（队列）、15（树与遍历）、16（BST）、
 * 17（AVL）、18（2-3-4 树 / 红黑树）、19（堆）。
 *
 * 设计原则：让学习者「看见数据结构本身」——
 *   - 栈：竖直方块堆叠，push 从顶部进、pop 从顶部出，标 top 指针。
 *   - 队列：横向方块序列，标 front/rear；循环队列用取模下标体现首尾相接。
 *   - 树：绝对定位「节点圆圈 + SVG 连线」，遍历时高亮当前/已访问。
 *   - 堆：完全二叉树 + 数组对照，插入上浮 / 删顶下沉高亮交换路径。
 *   - 表达式：栈方块 + 输入串逐字符高亮。
 * 状态配色语义（复用全局 DSA 语义色）：
 *   active=当前(蓝) / compare=比较(黄) / swap=交换出栈出队(粉) /
 *   visited=已访问完成(绿) / key=关键根基准(紫) / muted=失活(灰)
 *
 * 公共助手见 simulators-common.js：viz / setMetrics / spd。
 * 约定：定时器统一 State.setTimeout（禁止裸 setTimeout）；DOM 访问 if ($('xxx')) 防御；
 * 自定义 id 加 t5- 前缀；结尾必须 State.setRunning(mod, false)。
 */

var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

/* ========================== 本模块私有可视化助手（t5 前缀） ========================== */

// 统一状态配色（语义化）
var T5_STATE = {
    'default': { bg: 'rgba(0,0,0,.30)',    bd: 'var(--border)', fg: 'var(--text)' },
    active:    { bg: 'rgba(0,229,255,.18)', bd: 'var(--blue)',   fg: 'var(--blue)' },   // 当前操作
    compare:   { bg: 'rgba(234,179,8,.18)', bd: 'var(--yellow)', fg: 'var(--yellow)' }, // 正在比较
    swap:      { bg: 'rgba(236,72,153,.20)', bd: 'var(--pink)',  fg: 'var(--pink)' },   // 交换 / 出栈出队
    visited:   { bg: 'rgba(34,197,94,.18)', bd: 'var(--green)',  fg: 'var(--green)' },  // 已访问 / 完成
    key:       { bg: 'rgba(168,85,247,.22)', bd: 'var(--purple)', fg: 'var(--purple)' },// 关键 / 根 / 基准
    muted:     { bg: 'rgba(0,0,0,.18)',     bd: 'var(--border)', fg: 'var(--text-muted)' } // 失活
};

/* ---------- 栈：竖直方块堆叠 ---------- */
// 渲染一个固定容量的竖直栈（从下往上堆叠），槽位 id = prefix-slot-i（i=0 为栈底）
function t5StackHTML(prefix, capacity) {
    var rows = [];
    for (var i = capacity - 1; i >= 0; i--) {
        rows.push(
            '<div style="display:flex;align-items:center;gap:10px;justify-content:center">'
            + '<div id="' + prefix + '-tag-' + i + '" style="width:64px;text-align:right;font-family:var(--mono);font-size:11px;font-weight:bold;color:var(--blue);white-space:nowrap">&nbsp;</div>'
            + '<div id="' + prefix + '-slot-' + i + '" data-st="empty" style="width:96px;height:32px;border:2px dashed var(--border);border-radius:6px;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:15px;color:var(--text-muted);transition:all .25s">·</div>'
            + '<div style="width:34px;font-size:10px;color:var(--text-muted);font-family:var(--mono)">[' + i + ']</div>'
            + '</div>'
        );
    }
    return '<div style="display:flex;flex-direction:column;gap:5px;align-items:center">' + rows.join('') + '</div>';
}

// 设置某个栈槽位的值与状态（val 为 null 表示清空成空槽）
function t5StackSet(prefix, i, val, state) {
    var el = document.getElementById(prefix + '-slot-' + i);
    if (!el) return;
    if (val === null || val === undefined) {
        el.textContent = '·';
        el.style.border = '2px dashed var(--border)';
        el.style.background = 'transparent';
        el.style.color = 'var(--text-muted)';
        el.setAttribute('data-st', 'empty');
        return;
    }
    var c = T5_STATE[state] || T5_STATE.active;
    el.textContent = val;
    el.style.border = '2px solid ' + c.bd;
    el.style.background = c.bg;
    el.style.color = c.fg;
    el.setAttribute('data-st', state || 'active');
}

// 标注 top 指针指向的槽位（topIndex<0 表示空栈）
function t5StackMarkTop(prefix, topIndex, capacity) {
    for (var i = 0; i < capacity; i++) {
        var el = document.getElementById(prefix + '-tag-' + i);
        if (!el) continue;
        el.innerHTML = (i === topIndex) ? 'top →' : '&nbsp;';
    }
}

/* ---------- 队列：横向方块序列 ---------- */
// 渲染固定容量横向队列，单元 id = prefix-cell-i，上方指针标 id = prefix-ptr-i
function t5QueueHTML(prefix, capacity) {
    var cells = [];
    for (var i = 0; i < capacity; i++) {
        cells.push(
            '<div style="display:flex;flex-direction:column;align-items:center;gap:4px">'
            + '<div id="' + prefix + '-ptr-' + i + '" style="height:16px;font-size:10px;font-family:var(--mono);font-weight:bold;color:var(--blue);white-space:nowrap">&nbsp;</div>'
            + '<div id="' + prefix + '-cell-' + i + '" data-st="empty" style="width:46px;height:42px;border:2px dashed var(--border);border-radius:6px;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:15px;color:var(--text-muted);transition:all .25s">·</div>'
            + '<div style="font-size:9px;color:var(--text-muted);font-family:var(--mono)">' + i + '</div>'
            + '</div>'
        );
    }
    return '<div id="' + prefix + '-row" style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">' + cells.join('') + '</div>';
}

function t5QueueSet(prefix, i, val, state) {
    var el = document.getElementById(prefix + '-cell-' + i);
    if (!el) return;
    if (val === null || val === undefined) {
        el.textContent = '·';
        el.style.border = '2px dashed var(--border)';
        el.style.background = 'transparent';
        el.style.color = 'var(--text-muted)';
        el.setAttribute('data-st', 'empty');
        return;
    }
    var c = T5_STATE[state] || T5_STATE.active;
    el.textContent = val;
    el.style.border = '2px solid ' + c.bd;
    el.style.background = c.bg;
    el.style.color = c.fg;
    el.setAttribute('data-st', state || 'active');
}

// 设置某单元上方的指针标签（front / rear 等），label 传 '' 清空
function t5QueuePtr(prefix, i, label, color) {
    var el = document.getElementById(prefix + '-ptr-' + i);
    if (!el) return;
    el.innerHTML = label ? label : '&nbsp;';
    if (color) el.style.color = color;
}

function t5QueueClearPtrs(prefix, capacity) {
    for (var i = 0; i < capacity; i++) t5QueuePtr(prefix, i, '');
}

/* ---------- 树：绝对定位「节点圆圈 + SVG 连线」 ---------- */
// 给定堆式下标的节点集合 nodeMap（{下标:值}，子节点 = 2i+1 / 2i+2），算出每个节点坐标
function t5TreeLayout(nodeMap, opts) {
    opts = opts || {};
    var xGap = opts.xGap || 50;
    var yGap = opts.yGap || 62;
    var padX = opts.padX || 28;
    var padY = opts.padY || 28;
    var has = function(i) { return Object.prototype.hasOwnProperty.call(nodeMap, i); };
    function depthOf(i) { var d = 0; while (i > 0) { i = Math.floor((i - 1) / 2); d++; } return d; }
    var col = { n: 0 };
    var nodes = [];
    var posById = {};
    function inorder(i) {
        if (!has(i)) return;
        inorder(2 * i + 1);
        var d = depthOf(i);
        var x = padX + col.n * xGap;
        var y = padY + d * yGap;
        col.n++;
        posById[i] = { x: x, y: y };
        nodes.push({ idx: i, val: nodeMap[i], x: x, y: y, depth: d });
        inorder(2 * i + 2);
    }
    inorder(0);
    var edges = [];
    nodes.forEach(function(n) {
        if (posById[2 * n.idx + 1]) edges.push({ from: n.idx, to: 2 * n.idx + 1 });
        if (posById[2 * n.idx + 2]) edges.push({ from: n.idx, to: 2 * n.idx + 2 });
    });
    var maxX = 0, maxY = 0;
    nodes.forEach(function(n) { if (n.x > maxX) maxX = n.x; if (n.y > maxY) maxY = n.y; });
    return { nodes: nodes, edges: edges, posById: posById, width: maxX + padX + 24, height: maxY + padY + 24 };
}

// 根据布局生成树 HTML。opts: { states:{idx:state}, labels:{idx:'L0'}, paint:{idx:{bg,bd,fg}}, r, minWidth }
function t5TreeHTML(prefix, layout, opts) {
    opts = opts || {};
    var states = opts.states || {};
    var labels = opts.labels || {};
    var paint = opts.paint || {};
    var r = opts.r || 17;
    var W = Math.max(layout.width, opts.minWidth || 0);
    var H = layout.height + (opts.extraBottom || 0);
    var lines = layout.edges.map(function(e) {
        var a = layout.posById[e.from], b = layout.posById[e.to];
        return '<line id="' + prefix + '-edge-' + e.from + '-' + e.to + '" x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" style="stroke:var(--border);stroke-width:2;transition:stroke .3s"/>';
    }).join('');
    var svg = '<svg width="' + W + '" height="' + H + '" style="position:absolute;left:0;top:0;pointer-events:none">' + lines + '</svg>';
    var circles = layout.nodes.map(function(n) {
        var c;
        if (paint[n.idx]) c = paint[n.idx];
        else c = T5_STATE[states[n.idx] || 'default'] || T5_STATE['default'];
        var capt = '';
        if (labels[n.idx] !== undefined) {
            capt = '<div id="' + prefix + '-lbl-' + n.idx + '" style="position:absolute;left:' + (n.x - 26) + 'px;top:' + (n.y + r + 1) + 'px;width:52px;text-align:center;font-size:9px;color:var(--text-muted);font-family:var(--mono)">' + labels[n.idx] + '</div>';
        }
        return '<div id="' + prefix + '-node-' + n.idx + '" data-st="' + (states[n.idx] || 'default') + '" style="position:absolute;left:' + (n.x - r) + 'px;top:' + (n.y - r) + 'px;width:' + (2 * r) + 'px;height:' + (2 * r) + 'px;border-radius:50%;border:2px solid ' + c.bd + ';background:' + c.bg + ';color:' + c.fg + ';display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:13px;transition:all .3s;z-index:2">' + n.val + '</div>' + capt;
    }).join('');
    return '<div id="' + prefix + '-tree" style="position:relative;width:' + W + 'px;height:' + H + 'px;margin:0 auto">' + svg + circles + '</div>';
}

// 设置某节点状态色
function t5TreeSetState(prefix, idx, state) {
    var el = document.getElementById(prefix + '-node-' + idx);
    if (!el) return;
    var c = T5_STATE[state] || T5_STATE['default'];
    el.style.borderColor = c.bd;
    el.style.background = c.bg;
    el.style.color = c.fg;
    el.setAttribute('data-st', state);
}

// 直接给节点上色（红黑树等用），c = {bg,bd,fg}
function t5TreePaint(prefix, idx, c) {
    var el = document.getElementById(prefix + '-node-' + idx);
    if (!el || !c) return;
    el.style.borderColor = c.bd;
    el.style.background = c.bg;
    el.style.color = c.fg;
}

// 高亮一条边
function t5EdgeColor(prefix, from, to, color) {
    var el = document.getElementById(prefix + '-edge-' + from + '-' + to);
    if (el) el.style.stroke = color || 'var(--border)';
}

// 统一的状态条更新
function t5Status(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
}

/* ==================== 1. 栈的引入（LIFO） ==================== */
Simulators.stackIntro = function(mod) {
    const { $, explain, State } = Utils;
    const cap = 5;
    const seq = [10, 20, 30];

    explain('===== 栈的引入 =====', 'info');
    explain('栈是一种只在「栈顶」一端进出的线性表，遵循后进先出（LIFO）：最后压入的最先弹出。', 'info');
    setMetrics('0', 'top = -1', 'push/pop O(1)');

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:12px">竖直堆叠：只能从顶部 push / pop，top 指针标记栈顶</div>
            ${t5StackHTML('t5-si', cap)}
            <div id="t5-si-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">空栈 top = -1，准备依次压入...</div>
        </div>
    `);

    let top = -1;
    // 依次压入 10/20/30
    seq.forEach((v, k) => {
        State.setTimeout(() => {
            top++;
            t5StackSet('t5-si', top, v, 'active');
            t5StackMarkTop('t5-si', top, cap);
            explain(`push(${v})：放到 top 上方的新槽位 [${top}]，top 上移到 ${top}。`, 'info');
            codeHL(12);
            t5Status('t5-si-status', `push(${v}) → top = ${top}`);
            setMetrics(String(k + 1), `top = ${top}`);
        }, spd(600 + k * 800));
    });

    const afterPush = 600 + seq.length * 800;

    State.setTimeout(() => {
        explain('① 现在栈内自底向上是 10、20、30，栈顶是最后压入的 30。', 'info');
        codeHL(19);
        t5StackSet('t5-si', top, 30, 'key');
        t5Status('t5-si-status', '栈顶 = 30（最后进入的元素）');
    }, spd(afterPush + 200));

    State.setTimeout(() => {
        explain('② pop()：弹出的是栈顶 30，而不是最先进入的 10——这正是后进先出。', 'warn');
        codeHL(16);
        t5StackSet('t5-si', top, 30, 'swap');
        t5Status('t5-si-status', 'pop() 取走栈顶 30');
    }, spd(afterPush + 1200));

    State.setTimeout(() => {
        t5StackSet('t5-si', top, null);
        top--;
        t5StackMarkTop('t5-si', top, cap);
        t5StackSet('t5-si', top, 20, 'visited');
        explain('③ 弹出后 top 下移到 1，新的栈顶变为 20。push/pop/peek 都只动栈顶，均为 O(1)。', 'info');
        codeHL([15, 16]);
        t5Status('t5-si-status', `pop 后 top = ${top}，栈顶 = 20`);
        setMetrics('5', `top = ${top}`);
    }, spd(afterPush + 2200));

    State.setTimeout(() => {
        explain('✓ 栈 = 顶端进出的 LIFO 线性表；典型应用：函数调用栈、撤销(Undo)、括号匹配、表达式求值。', 'success');
        t5Status('t5-si-status', '✓ LIFO：后进先出，仅栈顶可操作');
        State.setRunning(mod, false);
    }, spd(afterPush + 3400));
};

/* ==================== 2. 栈的数组实现 ==================== */
Simulators.stackArray = function(mod) {
    const { $, explain, State } = Utils;
    const cap = 5;

    explain('===== 栈的数组实现 =====', 'info');
    explain('用定长数组 S[cap] + 整型 top（初值 -1）实现：push 是 ++top 后写入，pop 是读出后 top--。', 'info');
    setMetrics('0', 'top = -1', 'push/pop O(1)');

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">
                <span style="font-family:var(--mono);color:var(--blue)">int S[5]; int top = -1;</span>
            </div>
            <div style="display:flex;justify-content:center;gap:18px;margin-bottom:10px;font-family:var(--mono);font-size:12px">
                <span>top = <b id="t5-sa-top" style="color:var(--purple)">-1</b></span>
                <span>cap = 5</span>
            </div>
            ${t5StackHTML('t5-sa', cap)}
            <div id="t5-sa-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">演示 push 满栈、溢出判断与 pop...</div>
        </div>
    `);

    let top = -1;
    const pushVals = [5, 12, 8, 21, 30];   // 恰好压满
    pushVals.forEach((v, k) => {
        State.setTimeout(() => {
            if (top + 1 >= cap) return;
            top++;
            t5StackSet('t5-sa', top, v, top === cap - 1 ? 'compare' : 'active');
            t5StackMarkTop('t5-sa', top, cap);
            if ($('t5-sa-top')) $('t5-sa-top').textContent = top;
            explain(`push(${v})：先判断未满（top<${cap - 1}），再 top=${top}，S[${top}]=${v}。`, 'info');
            codeHL([20, 21]);
            t5Status('t5-sa-status', `S[${top}] = ${v}，top = ${top}`);
            setMetrics(String(k + 1), `top = ${top}`);
        }, spd(500 + k * 700));
    });

    const afterPush = 500 + pushVals.length * 700;

    State.setTimeout(() => {
        explain('① 栈满（top == cap-1）。此时再 push 会「上溢 overflow」，必须先判满再写入。', 'warn');
        codeHL(20);
        t5Status('t5-sa-status', '栈满！再 push 触发上溢 overflow');
        setMetrics('5', 'top = 4 (满)');
    }, spd(afterPush + 200));

    State.setTimeout(() => {
        explain('② pop()：返回 S[top]=30 给调用者，再 top-- 让槽位逻辑失效（数据可不清，靠 top 控制有效区）。', 'info');
        codeHL([24, 25]);
        t5StackSet('t5-sa', top, 30, 'swap');
        t5Status('t5-sa-status', 'pop() 返回 S[4] = 30');
    }, spd(afterPush + 1300));

    State.setTimeout(() => {
        t5StackSet('t5-sa', top, null);
        top--;
        t5StackMarkTop('t5-sa', top, cap);
        if ($('t5-sa-top')) $('t5-sa-top').textContent = top;
        explain('③ top 降到 3，逻辑栈顶变为 S[3]=21。peek() 只读 S[top] 不改 top。', 'info');
        codeHL([27, 29]);
        t5Status('t5-sa-status', `pop 后 top = ${top}，栈顶 = 21`);
        setMetrics('6', `top = ${top}`);
    }, spd(afterPush + 2400));

    State.setTimeout(() => {
        explain('✓ 数组栈：top 索引控制有效范围，push/pop/peek 全 O(1)；缺点是容量固定，需预估大小。', 'success');
        t5Status('t5-sa-status', '✓ 数组 + top 索引，操作 O(1)，容量固定');
        State.setRunning(mod, false);
    }, spd(afterPush + 3600));
};

/* ==================== 3. 栈的链表实现 ==================== */
Simulators.stackLinkedList = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 栈的链表实现 =====', 'info');
    explain('链表栈：用 top 指针（相当于 head）指向首节点。在「链表头部」push/pop，天然 O(1)，无容量限制。', 'info');
    setMetrics('0', 'top = NULL', 'push/pop O(1)');

    // 链式栈横向画：top → 节点 → 节点 → NULL（头部即栈顶）
    function render(list, hl) {
        const parts = list.map((v, i) => {
            const c = T5_STATE[(hl && hl.idx === i) ? hl.state : 'default'] || T5_STATE['default'];
            const tag = (i === 0) ? '<div style="font-size:10px;font-family:var(--mono);color:var(--purple);font-weight:bold;margin-bottom:3px">top(栈顶)</div>' : '<div style="height:16px"></div>';
            return `<div style="display:flex;align-items:center;gap:4px">
                <div style="display:flex;flex-direction:column;align-items:center">${tag}
                    <div style="display:flex;border:2px solid ${c.bd};border-radius:8px;overflow:hidden">
                        <div style="padding:8px 12px;font-family:var(--mono);font-size:15px;color:${c.fg}">${v}</div>
                        <div style="padding:8px 6px;background:rgba(0,0,0,.35);color:var(--text-dim);font-size:12px">●</div>
                    </div>
                </div>
                <div style="font-size:20px;color:var(--text-dim)">→</div>
            </div>`;
        }).join('');
        return `<div style="display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap;min-height:70px">${parts}<div style="font-family:var(--mono);color:var(--text-muted)">NULL</div></div>`;
    }

    let list = [30, 20, 10];   // 头部是栈顶 30
    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:8px">头部即栈顶：push 头插、pop 删头，无需移动其它节点</div>
            <div id="t5-sl-wrap">${render(list)}</div>
            <div id="t5-sl-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">当前栈（自顶向底）：30 → 20 → 10</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 当前链表栈：top 指向 30（栈顶），后面接 20、10，尾节点 next = NULL。', 'info');
        codeHL(9);
        if ($('t5-sl-wrap')) $('t5-sl-wrap').innerHTML = render(list, { idx: 0, state: 'key' });
        t5Status('t5-sl-status', 'top → 30 → 20 → 10 → NULL');
    }, spd(600));

    State.setTimeout(() => {
        explain('② push(40)：malloc 新节点 40，让 40->next = top（指向原栈顶 30），再 top = 40。头插 O(1)。', 'warn');
        codeHL([15, 16]);
        list = [40].concat(list);
        if ($('t5-sl-wrap')) $('t5-sl-wrap').innerHTML = render(list, { idx: 0, state: 'visited' });
        t5Status('t5-sl-status', 'push(40)：头插，新节点成为栈顶');
        setMetrics('1', '改 1 个指针');
    }, spd(1800));

    State.setTimeout(() => {
        explain('③ pop()：取出 top 的值 40，让 top = top->next（指向 30），再 free 旧节点。删头 O(1)。', 'warn');
        codeHL([22, 23]);
        if ($('t5-sl-wrap')) $('t5-sl-wrap').innerHTML = render(list, { idx: 0, state: 'swap' });
        t5Status('t5-sl-status', 'pop()：取走头节点 40');
    }, spd(3000));

    State.setTimeout(() => {
        list = list.slice(1);
        if ($('t5-sl-wrap')) $('t5-sl-wrap').innerHTML = render(list, { idx: 0, state: 'key' });
        explain('④ pop 完成，top 回到 30。链表栈靠指针扩展，元素个数只受内存限制，不会上溢。', 'info');
        codeHL(24);
        t5Status('t5-sl-status', 'pop 后 top → 30 → 20 → 10');
        setMetrics('2', '改 1 个指针');
    }, spd(4200));

    State.setTimeout(() => {
        explain('✓ 链表栈 vs 数组栈：都 O(1)；链表无需预设容量、不会上溢，代价是每个节点多存一个指针。', 'success');
        t5Status('t5-sl-status', '✓ 头部 push/pop，O(1) 且容量动态');
        State.setRunning(mod, false);
    }, spd(5400));
};

/* ==================== 4. 括号匹配 ==================== */
Simulators.parenthesisMatching = function(mod) {
    const { $, explain, State } = Utils;
    const expr = '{a+(b*[c-d])}';
    const cap = 6;

    explain('===== 括号匹配 =====', 'info');
    explain('逐字符扫描表达式：遇左括号压栈，遇右括号弹栈并检查是否与之配对。最后栈空则全部匹配。', 'info');
    setMetrics('0', 'top = -1', 'O(n)');

    const charsHtml = expr.split('').map((ch, i) =>
        `<span id="t5-pm-ch-${i}" style="display:inline-block;min-width:22px;text-align:center;padding:5px 2px;border-radius:5px;font-family:var(--mono);font-size:16px;color:var(--text)">${ch}</span>`
    ).join('');

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">输入串（逐字符高亮）</div>
            <div id="t5-pm-expr" style="text-align:center;margin-bottom:14px">${charsHtml}</div>
            <div style="display:flex;justify-content:center">${t5StackHTML('t5-pm', cap)}</div>
            <div id="t5-pm-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">从左到右扫描，处理括号...</div>
        </div>
    `);

    const pairs = { ')': '(', ']': '[', '}': '{' };
    const opens = '([{';
    let top = -1;
    let t = 0;
    const stepGap = 750;

    expr.split('').forEach((ch, i) => {
        State.setTimeout(() => {
            if (i > 0 && $(`t5-pm-ch-${i - 1}`)) { $(`t5-pm-ch-${i - 1}`).style.background = 'transparent'; }
            if ($(`t5-pm-ch-${i}`)) { $(`t5-pm-ch-${i}`).style.background = 'rgba(0,229,255,.18)'; $(`t5-pm-ch-${i}`).style.color = 'var(--blue)'; }
            if (opens.indexOf(ch) >= 0) {
                top++;
                t5StackSet('t5-pm', top, ch, 'active');
                t5StackMarkTop('t5-pm', top, cap);
                codeHL(14);
                explain(`字符 '${ch}' 是左括号 → 压栈，top = ${top}。`, 'info');
                t5Status('t5-pm-status', `push('${ch}')，top = ${top}`);
            } else if (pairs[ch]) {
                if (top >= 0) {
                    const m = (document.getElementById('t5-pm-slot-' + top) || {}).textContent;
                    const ok = m === pairs[ch];
                    t5StackSet('t5-pm', top, m, ok ? 'visited' : 'swap');
                    codeHL([16, 17]);
                    explain(`字符 '${ch}' 是右括号 → 弹出栈顶 '${m}'，${ok ? '与之配对 ✓' : '不配对 ✗'}。`, ok ? 'info' : 'warn');
                    t5Status('t5-pm-status', `pop '${m}' 配 '${ch}' → ${ok ? '匹配' : '不匹配'}`);
                    State.setTimeout(() => { t5StackSet('t5-pm', top, null); top--; t5StackMarkTop('t5-pm', top, cap); }, spd(stepGap * 0.5));
                }
            } else {
                if ($(`t5-pm-ch-${i}`)) $(`t5-pm-ch-${i}`).style.color = 'var(--text-muted)';
                t5Status('t5-pm-status', `'${ch}' 非括号，跳过`);
            }
            setMetrics(String(i + 1), `top = ${top}`);
        }, spd(600 + t++ * stepGap));
    });

    const after = 600 + expr.length * stepGap;

    State.setTimeout(() => {
        explain('① 扫描结束后检查栈：若栈空，说明每个左括号都被正确配对弹出。', 'info');
        codeHL(20);
        if (expr.length && $(`t5-pm-ch-${expr.length - 1}`)) $(`t5-pm-ch-${expr.length - 1}`).style.background = 'transparent';
        t5Status('t5-pm-status', '扫描完成，栈为空 → 全部匹配');
    }, spd(after + 200));

    State.setTimeout(() => {
        explain('② 两种失败：右括号来时栈空/顶不配对（多了右括号）；扫描完栈非空（多了左括号没闭合）。', 'info');
        codeHL([16, 17]);
        t5Status('t5-pm-status', '反例：")(" 或 "((" 都会被判为不合法');
    }, spd(after + 1300));

    State.setTimeout(() => {
        explain('✓ 括号匹配用栈一趟扫描 O(n)：左括号压栈、右括号弹栈配对，最终栈空即合法。', 'success');
        codeHL(10);
        t5Status('t5-pm-status', '✓ 表达式括号全部正确匹配');
        State.setRunning(mod, false);
    }, spd(after + 2500));
};

/* ==================== 5. 中缀转后缀 ==================== */
Simulators.infixToPostfix = function(mod) {
    const { $, explain, State } = Utils;
    const expr = 'a+b*c-d';
    const cap = 5;

    explain('===== 中缀转后缀 =====', 'info');
    explain('用「运算符栈」处理优先级：操作数直接输出；运算符要先弹出栈中优先级≥它的，再压入自己。', 'info');
    setMetrics('0', '输出 = 空', 'O(n)');

    const prec = { '+': 1, '-': 1, '*': 2, '/': 2 };
    const charsHtml = expr.split('').map((ch, i) =>
        `<span id="t5-ip-ch-${i}" style="display:inline-block;min-width:22px;text-align:center;padding:5px 2px;border-radius:5px;font-family:var(--mono);font-size:16px;color:var(--text)">${ch}</span>`
    ).join('');

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">中缀输入</div>
            <div id="t5-ip-expr" style="text-align:center;margin-bottom:12px">${charsHtml}</div>
            <div style="display:flex;gap:24px;justify-content:center;align-items:flex-start;flex-wrap:wrap">
                <div style="text-align:center"><div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">运算符栈</div>${t5StackHTML('t5-ip', cap)}</div>
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">后缀输出</div>
                    <div id="t5-ip-out" style="min-width:120px;min-height:42px;border:1px dashed var(--green);border-radius:6px;padding:10px;font-family:var(--mono);font-size:16px;color:var(--green);letter-spacing:3px">&nbsp;</div>
                </div>
            </div>
            <div id="t5-ip-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐字符扫描，操作数输出、运算符进栈...</div>
        </div>
    `);

    // 预演算法，得到分步序列
    const steps = [];
    let stack = [];
    let out = '';
    expr.split('').forEach((ch, i) => {
        if (!prec[ch]) {
            out += ch;
            steps.push({ i, ch, act: 'operand', stack: stack.slice(), out });
        } else {
            while (stack.length && prec[stack[stack.length - 1]] >= prec[ch]) {
                const op = stack.pop();
                out += op;
                steps.push({ i, ch, act: 'pop', op, stack: stack.slice(), out });
            }
            stack.push(ch);
            steps.push({ i, ch, act: 'push', stack: stack.slice(), out });
        }
    });
    while (stack.length) {
        const op = stack.pop();
        out += op;
        steps.push({ i: -1, ch: '', act: 'flush', op, stack: stack.slice(), out });
    }

    function drawStack(arr) {
        for (let s = 0; s < cap; s++) {
            if (s < arr.length) t5StackSet('t5-ip', s, arr[s], s === arr.length - 1 ? 'active' : 'default');
            else t5StackSet('t5-ip', s, null);
        }
        t5StackMarkTop('t5-ip', arr.length - 1, cap);
    }

    let prevI = -1;
    steps.forEach((s, k) => {
        State.setTimeout(() => {
            if (prevI >= 0 && $(`t5-ip-ch-${prevI}`)) $(`t5-ip-ch-${prevI}`).style.background = 'transparent';
            if (s.i >= 0 && $(`t5-ip-ch-${s.i}`)) { $(`t5-ip-ch-${s.i}`).style.background = 'rgba(0,229,255,.18)'; $(`t5-ip-ch-${s.i}`).style.color = 'var(--blue)'; prevI = s.i; }
            drawStack(s.stack);
            if ($('t5-ip-out')) $('t5-ip-out').textContent = s.out || '\u00a0';
            if (s.act === 'operand') explain(`'${s.ch}' 是操作数 → 直接追加到输出："${s.out}"。`, 'info');
            else if (s.act === 'push') explain(`'${s.ch}' 是运算符 → 压入运算符栈。`, 'info');
            else if (s.act === 'pop') explain(`栈顶 '${s.op}' 优先级 ≥ '${s.ch}'，先弹出 '${s.op}' 输出，再处理 '${s.ch}'。`, 'warn');
            else if (s.act === 'flush') explain(`输入扫描完，把栈中剩余运算符 '${s.op}' 依次弹出输出。`, 'info');
            if (s.act === 'operand') codeHL(17);
            else if (s.act === 'push') codeHL(22);
            else if (s.act === 'pop') codeHL([20, 21]);
            else if (s.act === 'flush') codeHL(25);
            t5Status('t5-ip-status', `输出 = "${s.out}"，栈 = [${s.stack.join('')}]`);
            setMetrics(String(k + 1), `输出 = ${s.out}`);
        }, spd(600 + k * 850));
    });

    const after = 600 + steps.length * 850;

    State.setTimeout(() => {
        explain('① 优先级是关键：* / 高于 + -；遇到低优先级运算符时要把已积压的高优先级先「结算」输出。', 'info');
        codeHL([8, 9]);
        t5Status('t5-ip-status', `中缀 ${expr} → 后缀 ${out}`);
    }, spd(after + 200));

    State.setTimeout(() => {
        explain(`✓ 转换完成：中缀 ${expr} 的后缀（逆波兰）为 ${out}。括号则用「左括号入栈、右括号弹到左括号」处理。`, 'success');
        codeHL(26);
        if ($('t5-ip-out')) $('t5-ip-out').style.borderStyle = 'solid';
        t5Status('t5-ip-status', `✓ 后缀表达式：${out}`);
        State.setRunning(mod, false);
    }, spd(after + 1400));
};

/* ==================== 6. 后缀表达式求值 ==================== */
Simulators.postfixEvaluation = function(mod) {
    const { $, explain, State } = Utils;
    const expr = '53+82-*';   // (5+3)*(8-2) = 48
    const cap = 5;

    explain('===== 后缀表达式求值 =====', 'info');
    explain('扫描后缀串：遇操作数压栈；遇运算符弹出栈顶两个数计算，结果再压回栈。最后栈中唯一值即答案。', 'info');
    setMetrics('0', 'top = -1', 'O(n)');

    const charsHtml = expr.split('').map((ch, i) =>
        `<span id="t5-pe-ch-${i}" style="display:inline-block;min-width:22px;text-align:center;padding:5px 2px;border-radius:5px;font-family:var(--mono);font-size:16px;color:var(--text)">${ch}</span>`
    ).join('');

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">后缀输入：${expr}（等价中缀 (5+3)*(8-2)）</div>
            <div id="t5-pe-expr" style="text-align:center;margin-bottom:12px">${charsHtml}</div>
            <div style="display:flex;justify-content:center">${t5StackHTML('t5-pe', cap)}</div>
            <div id="t5-pe-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐字符求值...</div>
        </div>
    `);

    const isOp = ch => '+-*/'.indexOf(ch) >= 0;
    const calc = (a, b, op) => op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : Math.trunc(a / b);
    // 预演
    const steps = [];
    let st = [];
    expr.split('').forEach((ch, i) => {
        if (!isOp(ch)) { st.push(Number(ch)); steps.push({ i, ch, act: 'push', stack: st.slice() }); }
        else {
            const b = st.pop(), a = st.pop();
            const r = calc(a, b, ch);
            steps.push({ i, ch, act: 'op', a, b, r, op: ch, stack: st.slice().concat([r]) });
            st.push(r);
        }
    });

    function drawStack(arr, hlTop, st2) {
        for (let s = 0; s < cap; s++) {
            if (s < arr.length) t5StackSet('t5-pe', s, arr[s], (s === arr.length - 1) ? (st2 || 'active') : 'default');
            else t5StackSet('t5-pe', s, null);
        }
        t5StackMarkTop('t5-pe', arr.length - 1, cap);
    }

    let prevI = -1;
    steps.forEach((s, k) => {
        State.setTimeout(() => {
            if (prevI >= 0 && $(`t5-pe-ch-${prevI}`)) $(`t5-pe-ch-${prevI}`).style.background = 'transparent';
            if ($(`t5-pe-ch-${s.i}`)) { $(`t5-pe-ch-${s.i}`).style.background = 'rgba(0,229,255,.18)'; $(`t5-pe-ch-${s.i}`).style.color = 'var(--blue)'; prevI = s.i; }
            if (s.act === 'push') {
                drawStack(s.stack, true, 'active');
                codeHL(10);
                explain(`'${s.ch}' 是操作数 → 压栈。`, 'info');
                t5Status('t5-pe-status', `push(${s.ch})，栈 = [${s.stack.join(', ')}]`);
            } else {
                drawStack(s.stack, true, 'visited');
                codeHL([12, 13, 22]);
                explain(`'${s.op}' 是运算符 → 弹出 ${s.a} 和 ${s.b}，算 ${s.a} ${s.op} ${s.b} = ${s.r}，结果压回栈。`, 'warn');
                t5Status('t5-pe-status', `${s.a} ${s.op} ${s.b} = ${s.r} → 压回`);
            }
            setMetrics(String(k + 1), `栈 = [${s.stack.join(', ')}]`);
        }, spd(600 + k * 850));
    });

    const after = 600 + steps.length * 850;
    const result = st.length ? st[0] : 0;

    State.setTimeout(() => {
        explain('① 注意减法/除法的操作数顺序：先弹出的是右操作数 b，后弹出的是左操作数 a，算 a op b。', 'info');
        codeHL([12, 13]);
        t5Status('t5-pe-status', '减除非交换，须保证 a op b 的顺序');
    }, spd(after + 200));

    State.setTimeout(() => {
        explain(`✓ 求值完成：栈中最终只剩一个值 ${result}，即 ${expr} 的结果。后缀求值无需括号、无需优先级判断，一趟 O(n)。`, 'success');
        codeHL(25);
        t5StackSet('t5-pe', 0, result, 'key');
        t5StackMarkTop('t5-pe', 0, cap);
        t5Status('t5-pe-status', `✓ 结果 = ${result}`);
        State.setRunning(mod, false);
    }, spd(after + 1400));
};

/* ==================== 7. 队列 ADT（FIFO） ==================== */
Simulators.queueAdt = function(mod) {
    const { $, explain, State } = Utils;
    const cap = 6;

    explain('===== 队列 ADT =====', 'info');
    explain('队列是两端操作的线性表：队尾(rear)入队 enqueue、队头(front)出队 dequeue，遵循先进先出（FIFO）。', 'info');
    setMetrics('0', 'front=rear=-1', 'O(1)');

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:8px">横向序列：左为队头(front)，右为队尾(rear)</div>
            ${t5QueueHTML('t5-qa', cap)}
            <div style="text-align:center;margin-top:10px;font-size:11px;color:var(--text-muted)">
                <span style="color:var(--green)">enqueue →</span> 从右端加入　　<span style="color:var(--pink)">→ dequeue</span> 从左端取出
            </div>
            <div id="t5-qa-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">空队，依次入队...</div>
        </div>
    `);

    let front = 0, rear = -1, count = 0;
    const ins = [10, 20, 30];
    ins.forEach((v, k) => {
        State.setTimeout(() => {
            rear++; count++;
            t5QueueSet('t5-qa', rear, v, 'active');
            t5QueueClearPtrs('t5-qa', cap);
            t5QueuePtr('t5-qa', front, 'front', 'var(--blue)');
            t5QueuePtr('t5-qa', rear, 'rear', 'var(--green)');
            explain(`enqueue(${v})：rear 后移到 ${rear}，写入队尾。`, 'info');
            codeHL(14);
            t5Status('t5-qa-status', `enqueue(${v})：front=${front}, rear=${rear}`);
            setMetrics(String(k + 1), `count = ${count}`);
        }, spd(600 + k * 750));
    });

    const afterIn = 600 + ins.length * 750;

    State.setTimeout(() => {
        explain('① 队列内顺序：10 在队头、30 在队尾。出队时一定先出最早进来的 10。', 'info');
        codeHL(7);
        t5QueueSet('t5-qa', front, 10, 'key');
        t5Status('t5-qa-status', '队头 = 10（最早进入），将最先出队');
    }, spd(afterIn + 200));

    State.setTimeout(() => {
        explain('② dequeue()：取走队头 10（不是队尾 30！），这正是先进先出。', 'warn');
        codeHL(14);
        t5QueueSet('t5-qa', front, 10, 'swap');
        t5Status('t5-qa-status', 'dequeue() 取走队头 10');
    }, spd(afterIn + 1300));

    State.setTimeout(() => {
        t5QueueSet('t5-qa', front, null);
        front++; count--;
        t5QueueClearPtrs('t5-qa', cap);
        t5QueuePtr('t5-qa', front, 'front', 'var(--blue)');
        t5QueuePtr('t5-qa', rear, 'rear', 'var(--green)');
        t5QueueSet('t5-qa', front, 20, 'visited');
        explain('③ front 后移到 1，新队头变为 20。enqueue 动 rear、dequeue 动 front，互不干扰，均 O(1)。', 'info');
        codeHL(17);
        t5Status('t5-qa-status', `dequeue 后 front=${front}, rear=${rear}`);
        setMetrics('4', `count = ${count}`);
    }, spd(afterIn + 2400));

    State.setTimeout(() => {
        explain('✓ 队列 = 两端操作的 FIFO 线性表；典型应用：消息缓冲、任务调度、BFS、打印队列。', 'success');
        t5Status('t5-qa-status', '✓ FIFO：队尾进、队头出，操作 O(1)');
        State.setRunning(mod, false);
    }, spd(afterIn + 3600));
};

/* ==================== 8. 队列的数组实现（假溢出） ==================== */
Simulators.queueArray = function(mod) {
    const { $, explain, State } = Utils;
    const cap = 5;

    explain('===== 队列的数组实现 =====', 'info');
    explain('用数组 + front/rear 两个下标实现。问题：front 一直右移后，左侧腾出的空间无法再用，造成「假溢出」。', 'info');
    setMetrics('0', 'front=0 rear=-1', 'O(1)');

    viz(`
        <div style="padding:16px">
            <div style="display:flex;justify-content:center;gap:18px;margin-bottom:10px;font-family:var(--mono);font-size:12px">
                <span>front = <b id="t5-qr-f" style="color:var(--blue)">0</b></span>
                <span>rear = <b id="t5-qr-r" style="color:var(--green)">-1</b></span>
            </div>
            ${t5QueueHTML('t5-qr', cap)}
            <div id="t5-qr-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">先填满，再演示假溢出...</div>
        </div>
    `);

    let front = 0, rear = -1;
    const setPtr = () => {
        t5QueueClearPtrs('t5-qr', cap);
        if (rear >= front && rear >= 0) { t5QueuePtr('t5-qr', front, 'front', 'var(--blue)'); t5QueuePtr('t5-qr', rear, 'rear', 'var(--green)'); }
        if ($('t5-qr-f')) $('t5-qr-f').textContent = front;
        if ($('t5-qr-r')) $('t5-qr-r').textContent = rear;
    };

    // 入队 5 个填满
    [1, 2, 3, 4, 5].forEach((v, k) => {
        State.setTimeout(() => {
            rear++;
            t5QueueSet('t5-qr', rear, v, 'active');
            setPtr();
            codeHL(16);
            explain(`enqueue(${v})：rear → ${rear}。`, 'info');
            t5Status('t5-qr-status', `enqueue(${v})，rear=${rear}`);
            setMetrics(String(k + 1), `rear=${rear}`);
        }, spd(500 + k * 550));
    });

    let t = 500 + 5 * 550;

    // 出队两个
    [0, 1].forEach((idx, k) => {
        State.setTimeout(() => {
            t5QueueSet('t5-qr', front, (idx === 0 ? 1 : 2), 'swap');
            State.setTimeout(() => {
                t5QueueSet('t5-qr', front, null);
                front++;
                setPtr();
            }, spd(250));
            explain(`dequeue()：取走队头，front → ${front + 1}。注意下标 0..${front} 的格子被「废弃」。`, 'warn');
            codeHL(20);
            t5Status('t5-qr-status', `dequeue()，front 右移`);
        }, spd(t + k * 800));
    });

    t += 2 * 800;

    State.setTimeout(() => {
        explain('① 现在 rear 已到末尾（=4），即使前面有 2 个空格子，条件 rear==cap-1 仍判定「队满」。', 'warn');
        codeHL(15);
        if ($('t5-qr-cell-0')) { t5QueueSet('t5-qr', 0, '✕', 'muted'); }
        if ($('t5-qr-cell-1')) { t5QueueSet('t5-qr', 1, '✕', 'muted'); }
        t5Status('t5-qr-status', '假溢出：左侧空着，却被判为满！');
    }, spd(t + 200));

    State.setTimeout(() => {
        explain('② 这就是「假溢出 false overflow」：空间没真的用完，只是 rear 走到了数组物理末端。', 'info');
        codeHL(22);
        t5Status('t5-qr-status', 'rear 到末端 → 浪费了 front 左侧空间');
        setMetrics('7', 'rear=4 (假满)');
    }, spd(t + 1300));

    State.setTimeout(() => {
        explain('③ 笨办法是每次出队把所有元素左移补位（O(n) 太慢）；优雅解法是让数组「首尾相接」——循环队列。', 'info');
        codeHL(23);
        t5Status('t5-qr-status', '解决方案 → 循环队列（取模复用空间）');
    }, spd(t + 2400));

    State.setTimeout(() => {
        explain('✓ 线性数组队列 enqueue/dequeue 都 O(1)，但有假溢出缺陷；用取模把它改造成循环队列即可解决。', 'success');
        t5Status('t5-qr-status', '✓ 认识假溢出，下一节用循环队列修复');
        State.setRunning(mod, false);
    }, spd(t + 3500));
};

/* ==================== 9. 循环队列 ==================== */
Simulators.circularQueue = function(mod) {
    const { $, explain, State } = Utils;
    const cap = 6;   // 圆环 6 格，留一格区分空/满，有效容量 5

    explain('===== 循环队列 =====', 'info');
    explain('把数组首尾相接成「环」：下标用取模前进 (i+1)%cap。front 左侧腾出的空间能被 rear 绕回来复用，解决假溢出。', 'info');
    setMetrics('0', 'front=rear=0', 'O(1)');

    // 圆环布局：cap 个格子沿圆周排列
    const cx = 150, cy = 130, R = 92;
    function ring(states) {
        states = states || {};
        let html = '<div style="position:relative;width:300px;height:260px;margin:0 auto">';
        for (let i = 0; i < cap; i++) {
            const ang = -Math.PI / 2 + i * 2 * Math.PI / cap;
            const x = cx + R * Math.cos(ang), y = cy + R * Math.sin(ang);
            const c = T5_STATE[(states[i] && states[i].st) || 'default'] || T5_STATE['default'];
            const val = (states[i] && states[i].v !== undefined) ? states[i].v : '·';
            html += `<div id="t5-cq-cell-${i}" style="position:absolute;left:${x - 21}px;top:${y - 21}px;width:42px;height:42px;border:2px ${val === '·' ? 'dashed' : 'solid'} ${c.bd};border-radius:8px;background:${c.bg};color:${val === '·' ? 'var(--text-muted)' : c.fg};display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:15px;transition:all .25s">${val}</div>`;
            html += `<div style="position:absolute;left:${cx + (R + 30) * Math.cos(ang) - 12}px;top:${cy + (R + 30) * Math.sin(ang) - 8}px;font-size:9px;color:var(--text-muted);font-family:var(--mono)">${i}</div>`;
            html += `<div id="t5-cq-tag-${i}" style="position:absolute;left:${cx + (R - 36) * Math.cos(ang) - 22}px;top:${cy + (R - 36) * Math.sin(ang) - 7}px;width:44px;text-align:center;font-size:9px;font-weight:bold;font-family:var(--mono);color:var(--blue)"></div>`;
        }
        html += `<div style="position:absolute;left:${cx - 26}px;top:${cy - 8}px;font-size:11px;color:var(--text-muted);font-family:var(--mono)">%${cap}</div>`;
        html += '</div>';
        return html;
    }

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:4px">环形数组：下标 (i+1) % ${cap} 前进，绕圈复用空间</div>
            <div id="t5-cq-wrap">${ring()}</div>
            <div id="t5-cq-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">演示绕圈复用...</div>
        </div>
    `);

    // 状态模型
    const data = {};   // idx -> val
    let front = 0, rear = 0;   // rear 指向「下一个可写位置」
    function redraw(hl) {
        const states = {};
        for (let i = 0; i < cap; i++) {
            if (data[i] !== undefined) states[i] = { v: data[i], st: (hl && hl.idx === i) ? hl.st : 'default' };
        }
        if (hl && hl.idx !== undefined && hl.v !== undefined && data[hl.idx] === undefined) states[hl.idx] = { v: hl.v, st: hl.st };
        if ($('t5-cq-wrap')) $('t5-cq-wrap').innerHTML = ring(states);
        // 标 front / rear
        const ft = $('t5-cq-tag-' + front); if (ft) ft.textContent = 'front';
        const rt = $('t5-cq-tag-' + rear); if (rt) rt.innerHTML = (rear === front && ft) ? 'f/rear' : 'rear';
    }

    const ops = [
        { op: 'enq', v: 10 }, { op: 'enq', v: 20 }, { op: 'enq', v: 30 },
        { op: 'deq' }, { op: 'deq' },                                   // 出队 10、20，腾出下标 0、1
        { op: 'enq', v: 40 }, { op: 'enq', v: 50 }, { op: 'enq', v: 60 }, // rear 推进到下标 5 后绕回 0
        { op: 'enq', v: 70 }                                            // 70 真正写入复用的下标 0
    ];

    ops.forEach((o, k) => {
        State.setTimeout(() => {
            if (o.op === 'enq') {
                data[rear] = o.v;
                const slot = rear;
                rear = (rear + 1) % cap;
                redraw({ idx: slot, st: 'active' });
                codeHL([12, 13]);
                explain(`enqueue(${o.v})：写入下标 ${slot}，rear = (${slot}+1) % ${cap} = ${rear}。`, 'info');
                t5Status('t5-cq-status', `enqueue(${o.v}) → slot ${slot}, rear=${rear}`);
            } else {
                const slot = front;
                const v = data[front];
                delete data[front];
                front = (front + 1) % cap;
                redraw({ idx: slot, st: 'swap', v: v });
                State.setTimeout(() => redraw(), spd(300));
                codeHL([17, 18]);
                explain(`dequeue()：取走下标 ${slot} 的 ${v}，front = (${slot}+1) % ${cap} = ${front}。该格子归还给环。`, 'warn');
                t5Status('t5-cq-status', `dequeue() → 取 ${v}, front=${front}`);
            }
            setMetrics(String(k + 1), `front=${front} rear=${rear}`);
        }, spd(600 + k * 950));
    });

    const after = 600 + ops.length * 950;

    State.setTimeout(() => {
        explain('① 看 70 的去向：之前出队 10、20 腾空了下标 0、1；rear 推进到 5 后取模绕回 0，于是 70 被写进复用的下标 0——空间循环利用。', 'info');
        codeHL([12, 13]);
        t5Status('t5-cq-status', 'rear 绕回环首，70 复用了已出队的格子');
    }, spd(after + 200));

    State.setTimeout(() => {
        explain('② 空 vs 满判别：常用「牺牲一格」法——队空 front==rear；队满 (rear+1)%cap==front。', 'info');
        codeHL([7, 8]);
        t5Status('t5-cq-status', '空: front==rear；满: (rear+1)%cap==front');
    }, spd(after + 1300));

    State.setTimeout(() => {
        explain('✓ 循环队列用取模让数组首尾相接，彻底消除假溢出，enqueue/dequeue 仍是 O(1)，是固定缓冲区的标准实现。', 'success');
        codeHL(21);
        t5Status('t5-cq-status', '✓ 取模绕圈，空间复用，O(1)');
        State.setRunning(mod, false);
    }, spd(after + 2500));
};

/* ==================== 10. 队列的链表实现 ==================== */
Simulators.queueLinkedList = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 队列的链表实现 =====', 'info');
    explain('链表队列：front 指向首节点（出队端），rear 指向尾节点（入队端）。两个指针让两端都 O(1)，且无容量限制。', 'info');
    setMetrics('0', 'front=rear=NULL', 'O(1)');

    function render(list, hl) {
        if (!list.length) return '<div style="min-height:80px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-family:var(--mono)">front = rear = NULL（空队）</div>';
        const parts = list.map((v, i) => {
            const c = T5_STATE[(hl && hl.idx === i) ? hl.st : 'default'] || T5_STATE['default'];
            let tag = '<div style="height:16px"></div>';
            if (i === 0 && i === list.length - 1) tag = '<div style="font-size:10px;font-family:var(--mono);color:var(--purple);font-weight:bold;margin-bottom:3px">front/rear</div>';
            else if (i === 0) tag = '<div style="font-size:10px;font-family:var(--mono);color:var(--blue);font-weight:bold;margin-bottom:3px">front</div>';
            else if (i === list.length - 1) tag = '<div style="font-size:10px;font-family:var(--mono);color:var(--green);font-weight:bold;margin-bottom:3px">rear</div>';
            return `<div style="display:flex;align-items:center;gap:4px">
                <div style="display:flex;flex-direction:column;align-items:center">${tag}
                    <div style="display:flex;border:2px solid ${c.bd};border-radius:8px;overflow:hidden">
                        <div style="padding:8px 12px;font-family:var(--mono);font-size:15px;color:${c.fg}">${v}</div>
                        <div style="padding:8px 6px;background:rgba(0,0,0,.35);color:var(--text-dim);font-size:12px">●</div>
                    </div>
                </div>
                <div style="font-size:20px;color:var(--text-dim)">→</div>
            </div>`;
        }).join('');
        return `<div style="display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap;min-height:80px">${parts}<div style="font-family:var(--mono);color:var(--text-muted)">NULL</div></div>`;
    }

    let list = [10, 20];
    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:8px">front 端删头出队，rear 端尾插入队</div>
            <div id="t5-ql-wrap">${render(list)}</div>
            <div id="t5-ql-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">当前队列：front=10 → 20=rear</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 初始队列 10 → 20：front 指 10（最早进），rear 指 20（最后进），尾节点 next=NULL。', 'info');
        codeHL(9);
        if ($('t5-ql-wrap')) $('t5-ql-wrap').innerHTML = render(list, { idx: 0, st: 'key' });
        t5Status('t5-ql-status', 'front → 10 → 20 ← rear');
    }, spd(600));

    State.setTimeout(() => {
        explain('② enqueue(30)：在 rear 后面挂新节点，rear->next = 新节点，再 rear = 新节点。尾插 O(1)，无需遍历。', 'warn');
        codeHL(16);
        list = list.concat([30]);
        if ($('t5-ql-wrap')) $('t5-ql-wrap').innerHTML = render(list, { idx: list.length - 1, st: 'visited' });
        t5Status('t5-ql-status', 'enqueue(30)：rear 尾插新节点');
        setMetrics('1', '改 rear 指针');
    }, spd(1800));

    State.setTimeout(() => {
        explain('③ dequeue()：取出 front 的值 10，front = front->next（指向 20），free 旧首节点。删头 O(1)。', 'warn');
        codeHL([20, 21, 22]);
        if ($('t5-ql-wrap')) $('t5-ql-wrap').innerHTML = render(list, { idx: 0, st: 'swap' });
        t5Status('t5-ql-status', 'dequeue()：取走队头 10');
    }, spd(3000));

    State.setTimeout(() => {
        list = list.slice(1);
        if ($('t5-ql-wrap')) $('t5-ql-wrap').innerHTML = render(list, { idx: 0, st: 'key' });
        explain('④ 出队完成，front 指向 20。注意：若出队后队列变空，需把 rear 也置 NULL，避免悬空指针。', 'info');
        codeHL(23);
        t5Status('t5-ql-status', 'front → 20 → 30 ← rear');
        setMetrics('2', '改 front 指针');
    }, spd(4200));

    State.setTimeout(() => {
        explain('✓ 链表队列：front/rear 双指针让两端 O(1)，动态扩展无上溢，是不定长队列的首选实现。', 'success');
        t5Status('t5-ql-status', '✓ front/rear 双指针，两端 O(1)，无容量限制');
        State.setRunning(mod, false);
    }, spd(5400));
};

/* ==================== 11. 双端队列·优先队列·双栈队列 ==================== */
Simulators.dequePriorityQueue = function(mod) {
    const { $, explain, State } = Utils;
    const cap = 6;

    explain('===== 双端队列 · 优先队列 · 双栈队列 =====', 'info');
    explain('这是队列的三个高级变体，分别突破队列的某项限制。下面逐个演示其核心特性。', 'info');
    setMetrics('0', '变体 1/3', '-');

    viz(`
        <div style="padding:14px">
            <div id="t5-dq-title" style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-weight:bold">① 双端队列 Deque：两端都能进出</div>
            <div id="t5-dq-stage" style="min-height:130px">${t5QueueHTML('t5-dq', cap)}</div>
            <div id="t5-dq-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">Deque：front 和 rear 两端均可 insert/delete</div>
        </div>
    `);

    // —— 变体①：Deque ——
    State.setTimeout(() => {
        // 中间放 3 个元素
        t5QueueSet('t5-dq', 2, 20, 'default');
        t5QueueSet('t5-dq', 3, 30, 'default');
        t5QueueSet('t5-dq', 4, 40, 'default');
        t5QueuePtr('t5-dq', 2, 'front', 'var(--blue)');
        t5QueuePtr('t5-dq', 4, 'rear', 'var(--green)');
        explain('① 双端队列 Deque：front 和 rear 两端都能插入/删除，是栈与队列的统一推广。', 'info');
        codeHL([1, 2, 3]);
        t5Status('t5-dq-status', '当前 Deque：[20, 30, 40]');
    }, spd(600));

    State.setTimeout(() => {
        t5QueueSet('t5-dq', 1, 10, 'visited');
        t5QueuePtr('t5-dq', 1, 'front', 'var(--blue)');
        t5QueuePtr('t5-dq', 2, '', '');
        explain('② 从 front 端「头部插入」10 → 队列变 [10,20,30,40]。这是普通队列做不到的。', 'warn');
        codeHL(2);
        t5Status('t5-dq-status', 'pushFront(10)：左端插入');
    }, spd(1700));

    State.setTimeout(() => {
        t5QueueSet('t5-dq', 4, 40, 'swap');
        State.setTimeout(() => {
            t5QueueSet('t5-dq', 4, null);
            t5QueuePtr('t5-dq', 4, '', '');
            t5QueuePtr('t5-dq', 3, 'rear', 'var(--green)');
        }, spd(350));
        explain('③ 从 rear 端「尾部删除」40 → [10,20,30]。Deque 限制其中一端即退化为栈或队列。', 'info');
        codeHL(3);
        t5Status('t5-dq-status', 'popBack(40)：右端删除');
    }, spd(2800));

    // —— 变体②：优先队列 ——
    State.setTimeout(() => {
        setMetrics('4', '变体 2/3', '-');
        if ($('t5-dq-title')) $('t5-dq-title').innerHTML = '② 优先队列 Priority Queue：按优先级出队';
        const items = [{ v: 'C', p: 3 }, { v: 'A', p: 1 }, { v: 'D', p: 4 }, { v: 'B', p: 2 }];
        if ($('t5-dq-stage')) {
            $('t5-dq-stage').innerHTML = `<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">` +
                items.map((it, i) => `<div id="t5-dq-pq-${i}" style="border:2px solid var(--border);border-radius:8px;padding:8px 12px;text-align:center;font-family:var(--mono)">
                    <div style="font-size:16px;color:var(--text)">${it.v}</div>
                    <div style="font-size:10px;color:var(--text-muted)">优先级 ${it.p}</div>
                </div>`).join('') + `</div>`;
        }
        explain('④ 优先队列：出队顺序不看进入先后，而看「优先级」。这里数字越小优先级越高。', 'info');
        codeHL([5, 6]);
        t5Status('t5-dq-status', '入队顺序 C,A,D,B；按优先级出队');
    }, spd(4000));

    State.setTimeout(() => {
        // 高亮优先级最高的 A（p=1）
        if ($('t5-dq-pq-1')) { const c = T5_STATE.key; const e = $('t5-dq-pq-1'); e.style.borderColor = c.bd; e.style.background = c.bg; }
        explain('⑤ 出队时扫描/调整找出优先级最高者 A（p=1）先出，然后是 B、C、D。常用「堆」高效实现。', 'warn');
        codeHL(6);
        t5Status('t5-dq-status', '出队序：A(1) → B(2) → C(3) → D(4)');
    }, spd(5200));

    // —— 变体③：双栈模拟队列 ——
    State.setTimeout(() => {
        setMetrics('6', '变体 3/3', '-');
        if ($('t5-dq-title')) $('t5-dq-title').innerHTML = '③ 双栈队列：两个栈模拟一个队列';
        if ($('t5-dq-stage')) {
            $('t5-dq-stage').innerHTML = `<div style="display:flex;gap:30px;justify-content:center;align-items:flex-end">
                <div style="text-align:center"><div style="font-size:11px;color:var(--blue);margin-bottom:4px">栈 in（入队）</div>
                    <div id="t5-dq-in" style="display:flex;flex-direction:column-reverse;gap:3px;min-height:90px;border:1px dashed var(--blue);border-radius:6px;padding:6px;width:60px"></div></div>
                <div style="font-size:22px;color:var(--text-dim);align-self:center">⇄</div>
                <div style="text-align:center"><div style="font-size:11px;color:var(--green);margin-bottom:4px">栈 out（出队）</div>
                    <div id="t5-dq-out" style="display:flex;flex-direction:column-reverse;gap:3px;min-height:90px;border:1px dashed var(--green);border-radius:6px;padding:6px;width:60px"></div></div>
            </div>`;
            ['1', '2', '3'].forEach(v => {
                const d = document.createElement('div');
                d.textContent = v;
                d.style.cssText = 'background:rgba(0,229,255,.18);border:1px solid var(--blue);border-radius:4px;padding:5px;font-family:var(--mono);text-align:center;color:var(--blue)';
                if ($('t5-dq-in')) $('t5-dq-in').appendChild(d);
            });
        }
        explain('⑥ 双栈队列：入队全压到「栈 in」。当前 in 自底向上为 1,2,3。', 'info');
        codeHL([13, 14]);
        t5Status('t5-dq-status', '入队 1,2,3 → 全压入栈 in');
    }, spd(6400));

    State.setTimeout(() => {
        // 把 in 倒进 out
        if ($('t5-dq-in')) $('t5-dq-in').innerHTML = '';
        ['3', '2', '1'].forEach(v => {
            const d = document.createElement('div');
            d.textContent = v;
            d.style.cssText = 'background:rgba(34,197,94,.18);border:1px solid var(--green);border-radius:4px;padding:5px;font-family:var(--mono);text-align:center;color:var(--green)';
            if ($('t5-dq-out')) $('t5-dq-out').appendChild(d);
        });
        explain('⑦ 要出队时，把 in 逐个弹出压入「栈 out」，顺序反转：out 顶端正好是最早进入的 1。', 'warn');
        codeHL([18, 19, 22]);
        t5Status('t5-dq-status', '倒栈：out 顶 = 1（最早入队者）→ 实现 FIFO');
    }, spd(7600));

    State.setTimeout(() => {
        explain('✓ 三大变体：Deque 两端可进出（栈+队列的统一）、优先队列按优先级出队（堆实现）、双栈倒腾模拟 FIFO。', 'success');
        t5Status('t5-dq-status', '✓ Deque / 优先队列 / 双栈队列');
        State.setRunning(mod, false);
    }, spd(8800));
};

/* ==================== 12. 树的术语与计数 ==================== */
Simulators.treeTerminology = function(mod) {
    const { $, explain, State } = Utils;
    // 用堆式下标定义一棵示例树
    const nodeMap = { 0: 'A', 1: 'B', 2: 'C', 3: 'D', 4: 'E', 6: 'F' };
    const layout = t5TreeLayout(nodeMap);

    explain('===== 树的术语与计数 =====', 'info');
    explain('树是分层的非线性结构：一个根 + 若干互不相交的子树。下面在示例树上逐个点亮术语。', 'info');
    setMetrics('6 节点', '高度 2', '层级结构');

    viz(`
        <div style="padding:14px">
            <div id="t5-tt-wrap" style="min-height:200px">${t5TreeHTML('t5-tt', layout, { minWidth: 300 })}</div>
            <div id="t5-tt-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐个讲解树的术语...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 根(root)：没有父节点的唯一顶点，这里是 A。每条边自上而下连接「父—子」。', 'info');
        codeHL(3);
        t5TreeSetState('t5-tt', 0, 'key');
        t5Status('t5-tt-status', '根 = A（整棵树的入口）');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 叶子(leaf)：没有孩子的节点（度为 0），这里是 D、E、F。内部节点则至少有一个孩子。', 'info');
        codeHL(5);
        [3, 4, 6].forEach(i => t5TreeSetState('t5-tt', i, 'visited'));
        t5Status('t5-tt-status', '叶子 = D, E, F（度为 0）');
    }, spd(1900));

    State.setTimeout(() => {
        explain('③ 度(degree)：一个节点的孩子数。B 有 2 个孩子（度 2），C 有 1 个孩子（度 1）。', 'info');
        codeHL(6);
        t5TreeSetState('t5-tt', 1, 'active');
        t5TreeSetState('t5-tt', 2, 'compare');
        t5Status('t5-tt-status', 'deg(B)=2, deg(C)=1');
    }, spd(3100));

    State.setTimeout(() => {
        explain('④ 高度/层：根在第 0 层，往下递增。本树最深到第 2 层，故高度 = 2（按边数计）。祖先/后代沿路径定义。', 'info');
        codeHL([7, 8]);
        t5EdgeColor('t5-tt', 0, 1, 'var(--blue)');
        t5EdgeColor('t5-tt', 1, 3, 'var(--blue)');
        t5Status('t5-tt-status', '高度 = 2（最长根→叶路径的边数）');
    }, spd(4300));

    State.setTimeout(() => {
        explain('⑤ 计数性质：用 n 个不同节点能构成多少种「不同形态」的二叉树？答案是卡特兰数 C(n)。', 'info');
        codeHL(1);
        if ($('t5-tt-wrap')) {
            $('t5-tt-wrap').innerHTML += `<div id="t5-tt-cat" style="margin-top:10px;font-family:var(--mono);font-size:12px;color:var(--purple);text-align:center">n=1→1　n=2→2　n=3→5　n=4→14　n=5→42　…　Cₙ = C(2n,n)/(n+1)</div>`;
        }
        t5Status('t5-tt-status', '卡特兰数：n 节点二叉树形态数');
        setMetrics('6 节点', 'C₃ = 5', '卡特兰数');
    }, spd(5500));

    State.setTimeout(() => {
        explain('✓ 术语速记：根/叶/内部节点、度、层与高度、祖先后代；计数上 n 节点二叉树形态数 = 卡特兰数 Cₙ。', 'success');
        t5Status('t5-tt-status', '✓ 掌握树的基本术语与卡特兰计数');
        State.setRunning(mod, false);
    }, spd(6700));
};

/* ==================== 13. 二叉树类型与性质 ==================== */
Simulators.binaryTreeTypes = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 二叉树类型与性质 =====', 'info');
    explain('二叉树每个节点最多 2 个孩子。按形态分为：严格(满2度)、完满、完全二叉树，下面对比展示。', 'info');
    setMetrics('类型 1/3', '-', '高度↔节点数');

    // 三种类型用三个堆式 nodeMap
    const strict = { 0: 'A', 1: 'B', 2: 'C', 3: 'D', 4: 'E' };           // 每个内部节点都有 2 个孩子
    const full = { 0: 'A', 1: 'B', 2: 'C', 3: 'D', 4: 'E', 5: 'F', 6: 'G' }; // 完满：每层都填满
    const complete = { 0: 'A', 1: 'B', 2: 'C', 3: 'D', 4: 'E', 5: 'F' };  // 完全：最后层靠左

    function show(map, color) {
        const lay = t5TreeLayout(map, { xGap: 44, yGap: 56 });
        return t5TreeHTML('t5-bt', lay, { minWidth: 260, r: 15 });
    }

    viz(`
        <div style="padding:14px">
            <div id="t5-bt-title" style="text-align:center;font-size:13px;color:var(--blue);font-weight:bold;margin-bottom:8px">① 严格(Strict)二叉树</div>
            <div id="t5-bt-wrap" style="min-height:180px">${show(strict)}</div>
            <div id="t5-bt-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">严格二叉树：每个节点要么 0 个孩子，要么 2 个</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 严格(Strict / 真二叉树)：每个节点的度只能是 0 或 2，不允许只有一个孩子。', 'info');
        codeHL(5);
        [0, 1, 2].forEach(i => t5TreeSetState('t5-bt', i, 'active'));
        [3, 4].forEach(i => t5TreeSetState('t5-bt', i, 'visited'));
        t5Status('t5-bt-status', '严格：度 ∈ {0, 2}，无单孩子节点');
    }, spd(700));

    State.setTimeout(() => {
        if ($('t5-bt-title')) $('t5-bt-title').textContent = '② 完满(Full/Perfect)二叉树';
        if ($('t5-bt-wrap')) $('t5-bt-wrap').innerHTML = show(full);
        explain('② 完满/完美：所有内部节点都有 2 孩子，且所有叶子在同一层。高度 h 时节点数 = 2^(h+1) − 1。', 'info');
        codeHL(7);
        for (let i = 0; i <= 6; i++) t5TreeSetState('t5-bt', i, i >= 3 ? 'visited' : 'key');
        t5Status('t5-bt-status', '完满：h=2 → 满 7 个节点 = 2³−1');
        setMetrics('类型 2/3', '7 节点', 'n = 2^(h+1)−1');
    }, spd(2200));

    State.setTimeout(() => {
        if ($('t5-bt-title')) $('t5-bt-title').textContent = '③ 完全(Complete)二叉树';
        if ($('t5-bt-wrap')) $('t5-bt-wrap').innerHTML = show(complete);
        explain('③ 完全：除最后一层外都填满，且最后一层节点「靠左连续」。这是堆的底层结构，适合数组存储。', 'info');
        codeHL([6, 16]);
        for (let i = 0; i <= 5; i++) t5TreeSetState('t5-bt', i, 'active');
        t5Status('t5-bt-status', '完全：上层填满，末层靠左连续 → 可数组存储');
        setMetrics('类型 3/3', '6 节点', '高度 ⌊log₂n⌋');
    }, spd(3700));

    State.setTimeout(() => {
        explain('④ 关键性质：n 个节点的二叉树，最小高度 ⌊log₂n⌋（越平衡越矮）、最大高度 n−1（退化成链）。', 'info');
        codeHL([2, 3]);
        t5Status('t5-bt-status', '高度范围：log₂n（平衡）~ n−1（退化）');
    }, spd(5200));

    State.setTimeout(() => {
        explain('✓ 严格(度0或2) ⊃ 完满(满层) ；完全(末层靠左)是堆的基础。高度与节点数互推是分析复杂度的关键。', 'success');
        t5Status('t5-bt-status', '✓ 掌握三种二叉树形态与高度-节点关系');
        State.setRunning(mod, false);
    }, spd(6400));
};

/* ==================== 14. n 叉树分析 ==================== */
Simulators.nAryTree = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== n 叉树分析 =====', 'info');
    explain('n 叉树：每个节点最多 n 个孩子。下面以 3 叉树（n=3）为例，分析其节点数与高度、以及内外指针关系。', 'info');
    setMetrics('n = 3', '-', '多叉树');

    // 手画一棵 3 叉树（不用堆式下标，自定义坐标）
    function tri(states, edges) {
        states = states || {};
        const pos = { A: [150, 30], B: [70, 110], C: [150, 110], D: [230, 110], E: [40, 185], F: [100, 185], G: [200, 185] };
        const es = [['A', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'E'], ['B', 'F'], ['D', 'G']];
        let svg = '<svg width="300" height="220" style="position:absolute;left:0;top:0;pointer-events:none">';
        es.forEach(e => {
            const a = pos[e[0]], b = pos[e[1]];
            const col = (edges && edges[e[0] + e[1]]) || 'var(--border)';
            svg += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" style="stroke:${col};stroke-width:2"/>`;
        });
        svg += '</svg>';
        let circles = '';
        Object.keys(pos).forEach(k => {
            const c = T5_STATE[states[k] || 'default'] || T5_STATE['default'];
            circles += `<div id="t5-na-${k}" style="position:absolute;left:${pos[k][0] - 16}px;top:${pos[k][1] - 16}px;width:32px;height:32px;border-radius:50%;border:2px solid ${c.bd};background:${c.bg};color:${c.fg};display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:13px;transition:all .3s;z-index:2">${k}</div>`;
        });
        return `<div style="position:relative;width:300px;height:220px;margin:0 auto">${svg}${circles}</div>`;
    }

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">3 叉树（每节点最多 3 个孩子）</div>
            <div id="t5-na-wrap">${tri()}</div>
            <div id="t5-na-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">分析 n 叉树的节点与指针...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 这棵 3 叉树有 7 个节点。每个节点用「n 个指针」指向孩子，A、B、D 用到了部分或全部 3 个槽位。', 'info');
        codeHL([10, 11, 12]);
        if ($('t5-na-wrap')) $('t5-na-wrap').innerHTML = tri({ A: 'key', B: 'active', D: 'active' });
        t5Status('t5-na-status', '7 个节点，每节点预留 3 个孩子指针');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 高度与节点数：n 叉树高度为 h（按边）时，最多有 (n^(h+1)−1)/(n−1) 个节点。n=3,h=2 → 最多 13。', 'info');
        codeHL(3);
        ['E', 'F', 'G'].forEach(k => t5TreeSetState('t5-na', k, 'visited'));
        t5Status('t5-na-status', 'n=3,h=2 满树最多 (3³−1)/2 = 13 个节点');
        setMetrics('n = 3', 'h = 2', '最多 13 节点');
    }, spd(2000));

    State.setTimeout(() => {
        explain('③ 空指针分析：T 个节点、每节点 n 个指针 → 共 nT 个指针槽，其中只有 T−1 个真的指向孩子（边数）。', 'warn');
        codeHL([3, 4]);
        t5Status('t5-na-status', '总指针 nT = 21，真实边 T−1 = 6');
    }, spd(3300));

    State.setTimeout(() => {
        explain('④ 故空指针数 = nT − (T−1) = T(n−1)+1。本例 7×(3−1)+1 = 15 个空指针，占比很高——多叉树存储较「浪费」。', 'info');
        codeHL(5);
        t5Status('t5-na-status', '空指针 = T(n−1)+1 = 15（浪费严重）');
        setMetrics('n = 3', '空指针 15', 'T(n−1)+1');
    }, spd(4600));

    State.setTimeout(() => {
        explain('✓ n 叉树：节点数与高度按等比公式估算；指针利用率低（大量空指针），这也是「孩子兄弟表示法」转二叉树的动机。', 'success');
        codeHL(15);
        t5Status('t5-na-status', '✓ n 叉树节点/高度/空指针分析完成');
        State.setRunning(mod, false);
    }, spd(5800));
};

/* ==================== 15. 二叉树的表示 ==================== */
Simulators.binaryTreeRepresentation = function(mod) {
    const { $, explain, State } = Utils;
    const nodeMap = { 0: 'A', 1: 'B', 2: 'C', 3: 'D', 4: 'E', 6: 'G' };
    const layout = t5TreeLayout(nodeMap, { xGap: 46, yGap: 56 });

    explain('===== 二叉树的表示 =====', 'info');
    explain('二叉树有两种存储：① 数组表示（用下标关系）；② 链式表示（每节点存 data + 左右指针）。', 'info');
    setMetrics('6 节点', '-', '数组 vs 链式');

    // 数组表示：下标 1 起（或 0 起），父 i 的左孩子 2i / 右孩子 2i+1（这里用 0 起：2i+1, 2i+2）
    const arrLen = 7;
    let arrCells = '';
    for (let i = 0; i < arrLen; i++) {
        const v = nodeMap[i] !== undefined ? nodeMap[i] : '∅';
        arrCells += `<div id="t5-br-arr-${i}" style="min-width:38px;text-align:center;border:1px solid var(--border);border-radius:6px;overflow:hidden">
            <div style="font-size:9px;color:var(--text-muted);background:rgba(0,0,0,.3);padding:1px">${i}</div>
            <div style="font-family:var(--mono);font-size:15px;padding:8px 4px;color:${v === '∅' ? 'var(--text-muted)' : 'var(--text)'}">${v}</div>
        </div>`;
    }

    viz(`
        <div style="padding:14px">
            <div style="display:flex;gap:24px;justify-content:center;align-items:flex-start;flex-wrap:wrap">
                <div style="text-align:center">
                    <div style="font-size:12px;color:var(--purple);margin-bottom:6px">链式表示</div>
                    <div id="t5-br-tree">${t5TreeHTML('t5-br', layout, { minWidth: 240, r: 15 })}</div>
                </div>
                <div style="text-align:center">
                    <div style="font-size:12px;color:var(--green);margin-bottom:6px">数组表示（下标 0 起，左=2i+1，右=2i+2）</div>
                    <div id="t5-br-arr" style="display:flex;gap:5px;justify-content:center">${arrCells}</div>
                </div>
            </div>
            <div id="t5-br-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">对照两种表示...</div>
        </div>
    `);

    function hlArr(i, st) { const e = $('t5-br-arr-' + i); if (!e) return; const c = T5_STATE[st]; e.style.borderColor = c.bd; e.style.background = c.bg; }

    State.setTimeout(() => {
        explain('① 数组表示：把节点按层序放进数组。根在下标 0，下标 i 的左孩子在 2i+1、右孩子在 2i+2。', 'info');
        codeHL([4, 5, 6]);
        t5TreeSetState('t5-br', 0, 'key'); hlArr(0, 'key');
        t5Status('t5-br-status', '根 A 放在 arr[0]');
    }, spd(700));

    State.setTimeout(() => {
        explain('② A(0) 的左孩子 = arr[2·0+1] = arr[1] = B，右孩子 = arr[2] = C。下标关系直接定位父子，无需指针。', 'info');
        codeHL(5);
        t5TreeSetState('t5-br', 1, 'active'); t5TreeSetState('t5-br', 2, 'active');
        hlArr(1, 'active'); hlArr(2, 'active');
        t5EdgeColor('t5-br', 0, 1, 'var(--blue)'); t5EdgeColor('t5-br', 0, 2, 'var(--blue)');
        t5Status('t5-br-status', 'left(0)=arr[1]=B, right(0)=arr[2]=C');
    }, spd(2000));

    State.setTimeout(() => {
        explain('③ C 缺左孩子 → arr[5] 空着（∅）。完全二叉树时数组紧凑无空洞；稀疏树则浪费很多空槽。', 'warn');
        codeHL(21);
        hlArr(5, 'muted');
        t5Status('t5-br-status', 'C 无左孩子 → arr[5] = ∅（稀疏树浪费空间）');
    }, spd(3300));

    State.setTimeout(() => {
        explain('④ 链式表示：每个节点是 struct{ data; *left; *right }，缺孩子就置 NULL。不浪费空间，但每节点多两个指针。', 'info');
        codeHL([9, 10, 11, 12, 13]);
        for (let i in nodeMap) t5TreeSetState('t5-br', Number(i), 'visited');
        t5Status('t5-br-status', '链式：data + left/right 指针，缺孩子记 NULL');
    }, spd(4600));

    State.setTimeout(() => {
        explain('✓ 数组表示靠下标推父子、适合完全二叉树/堆；链式表示灵活省空间、适合一般二叉树。各取所长。', 'success');
        t5Status('t5-br-status', '✓ 数组(下标关系) vs 链式(左右指针)');
        State.setRunning(mod, false);
    }, spd(5800));
};

/* ==================== 16. 二叉树遍历 ==================== */
Simulators.treeTraversal = function(mod) {
    const { $, explain, State } = Utils;
    //        A(0)
    //      /      \
    //    B(1)      C(2)
    //   /  \         \
    // D(3) E(4)      F(6)
    const nodeMap = { 0: 'A', 1: 'B', 2: 'C', 3: 'D', 4: 'E', 6: 'F' };
    const layout = t5TreeLayout(nodeMap, { xGap: 50, yGap: 60 });

    explain('===== 二叉树遍历 =====', 'info');
    explain('遍历 = 按某种顺序访问每个节点一次。前序(根左右)、中序(左根右)、后序(左右根)，再加层序(逐层用队列)。', 'info');
    setMetrics('6 节点', '前序', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div id="t5-tr-wrap" style="min-height:190px">${t5TreeHTML('t5-tr', layout, { minWidth: 280 })}</div>
            <div style="text-align:center;margin-top:6px;font-size:12px">访问序列：<span id="t5-tr-seq" style="font-family:var(--mono);color:var(--green);letter-spacing:3px"></span></div>
            <div id="t5-tr-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">先做前序遍历（根→左→右）...</div>
        </div>
    `);

    // 计算各遍历序列（节点下标序）
    const has = i => Object.prototype.hasOwnProperty.call(nodeMap, i);
    const pre = [], ino = [], post = [];
    (function preo(i) { if (!has(i)) return; pre.push(i); preo(2 * i + 1); preo(2 * i + 2); })(0);
    (function ino_(i) { if (!has(i)) return; ino_(2 * i + 1); ino.push(i); ino_(2 * i + 2); })(0);
    (function po(i) { if (!has(i)) return; po(2 * i + 1); po(2 * i + 2); post.push(i); })(0);
    // 层序：用队列
    const level = [];
    (function bfs() { const q = [0]; while (q.length) { const i = q.shift(); if (!has(i)) continue; level.push(i); q.push(2 * i + 1); q.push(2 * i + 2); } })();

    function resetTree() { for (let i in nodeMap) t5TreeSetState('t5-tr', Number(i), 'default'); }

    function playSeq(seq, startT, label, finalColor, codeLine) {
        let acc = '';
        seq.forEach((idx, k) => {
            State.setTimeout(() => {
                if (k === 0) { resetTree(); acc = ''; if ($('t5-tr-seq')) $('t5-tr-seq').textContent = ''; }
                t5TreeSetState('t5-tr', idx, 'active');
                State.setTimeout(() => t5TreeSetState('t5-tr', idx, finalColor), spd(240));
                acc += nodeMap[idx];
                if ($('t5-tr-seq')) $('t5-tr-seq').textContent = acc;
                if (codeLine !== undefined) codeHL(codeLine);
                explain(`${label}：访问节点 ${nodeMap[idx]} → 序列 "${acc}"。`, 'info');
                t5Status('t5-tr-status', `${label}：${acc}`);
                setMetrics('6 节点', label, 'O(n)');
            }, spd(startT + k * 460));
        });
        return startT + seq.length * 460;
    }

    let t = 500;
    t = playSeq(pre, t, '前序(根左右)', 'visited', 6);
    State.setTimeout(() => explain(`① 前序完成：${pre.map(i => nodeMap[i]).join('')}。规律——根最先访问。常用于复制/序列化树。`, 'info'), spd(t));
    t += 350;
    t = playSeq(ino, t, '中序(左根右)', 'key', 9);
    State.setTimeout(() => explain(`② 中序完成：${ino.map(i => nodeMap[i]).join('')}。在 BST 上中序遍历正好得到升序序列。`, 'info'), spd(t));
    t += 350;
    t = playSeq(post, t, '后序(左右根)', 'compare', 12);
    State.setTimeout(() => explain(`③ 后序完成：${post.map(i => nodeMap[i]).join('')}。根最后访问，常用于释放树/计算目录大小。`, 'info'), spd(t));
    t += 350;
    t = playSeq(level, t, '层序(BFS)', 'active', [19, 20, 21]);
    State.setTimeout(() => explain(`④ 层序完成：${level.map(i => nodeMap[i]).join('')}。用「队列」逐层访问，与前/中/后序的递归（用栈）不同。`, 'info'), spd(t));

    State.setTimeout(() => {
        explain('✓ 三种深度优先(前/中/后序)靠递归或显式栈，差别只在「访问根」的时机；层序是广度优先靠队列。均 O(n)。', 'success');
        codeHL([5, 8, 11]);
        t5Status('t5-tr-status', '✓ 前/中/后序(栈) + 层序(队列)，全 O(n)');
        State.setRunning(mod, false);
    }, spd(t + 500));
};

/* ==================== 17. 由遍历重建树 ==================== */
Simulators.treeFromTraversal = function(mod) {
    const { $, explain, State } = Utils;
    // 目标树： preorder = A B D E C F, inorder = D B E A C F
    const nodeMap = { 0: 'A', 1: 'B', 2: 'C', 3: 'D', 4: 'E', 6: 'F' };
    const fullLayout = t5TreeLayout(nodeMap, { xGap: 50, yGap: 60 });
    const pre = ['A', 'B', 'D', 'E', 'C', 'F'];
    const ino = ['D', 'B', 'E', 'A', 'C', 'F'];

    explain('===== 由遍历重建树 =====', 'info');
    explain('单一遍历无法唯一确定树，但「前序+中序」或「后序+中序」可以唯一重建。关键：前序首元素=根，中序据此分左右子树。', 'info');
    setMetrics('0', '已定 0 节点', '重建 O(n)');

    function preStr(hl) {
        return pre.map((c, i) => `<span id="t5-ft-pre-${i}" style="display:inline-block;min-width:24px;text-align:center;padding:4px 2px;border-radius:5px;font-family:var(--mono);font-size:15px;background:${hl && hl.pre === i ? 'rgba(168,85,247,.25)' : 'transparent'};color:${hl && hl.pre === i ? 'var(--purple)' : 'var(--text)'}">${c}</span>`).join('');
    }
    function inoStr(hl) {
        return ino.map((c, i) => {
            let bg = 'transparent', fg = 'var(--text)';
            if (hl && hl.root === i) { bg = 'rgba(168,85,247,.25)'; fg = 'var(--purple)'; }
            else if (hl && hl.left && i >= hl.left[0] && i <= hl.left[1]) { bg = 'rgba(0,229,255,.15)'; fg = 'var(--blue)'; }
            else if (hl && hl.right && i >= hl.right[0] && i <= hl.right[1]) { bg = 'rgba(234,179,8,.15)'; fg = 'var(--yellow)'; }
            return `<span style="display:inline-block;min-width:24px;text-align:center;padding:4px 2px;border-radius:5px;font-family:var(--mono);font-size:15px;background:${bg};color:${fg}">${c}</span>`;
        }).join('');
    }
    function mutedAll() { const s = {}; for (let i in nodeMap) s[i] = 'muted'; return s; }

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:12px;margin-bottom:4px">前序：<span id="t5-ft-pre">${preStr()}</span></div>
            <div style="text-align:center;font-size:12px;margin-bottom:10px">中序：<span id="t5-ft-ino">${inoStr()}</span></div>
            <div id="t5-ft-wrap" style="min-height:185px">${t5TreeHTML('t5-ft', fullLayout, { states: mutedAll(), minWidth: 280 })}</div>
            <div id="t5-ft-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">从前序首元素开始定根...</div>
        </div>
    `);

    const built = new Set();
    function reveal(idx, t, msg, hl, codeLine) {
        State.setTimeout(() => {
            built.add(idx);
            if ($('t5-ft-pre')) $('t5-ft-pre').innerHTML = preStr(hl);
            if ($('t5-ft-ino')) $('t5-ft-ino').innerHTML = inoStr(hl);
            built.forEach(i => t5TreeSetState('t5-ft', i, i === idx ? 'key' : 'visited'));
            if (codeLine !== undefined) codeHL(codeLine);
            explain(msg, 'info');
            t5Status('t5-ft-status', msg.replace(/。$/, ''));
            setMetrics(String(built.size), `已定 ${built.size} 节点`, '重建 O(n)');
        }, spd(t));
    }

    reveal(0, 700, '① 前序首元素 A 是整棵树的根。在中序中找到 A，它把中序分成左子树[D,B,E]和右子树[C,F]。', { pre: 0, root: 3, left: [0, 2], right: [4, 5] }, [2, 12]);
    reveal(1, 2000, '② 前序中 A 之后是 B，作为左子树的根。中序左段[D,B,E]里 B 把它分成左[D]、右[E]。', { pre: 1, root: 1, left: [0, 0], right: [2, 2] }, [12, 15]);
    reveal(3, 3300, '③ 继续：B 的左子树只剩 D（中序段[D]），D 是叶子，挂到 B 左下。', { pre: 2, root: 0, left: null, right: null }, 16);
    reveal(4, 4600, '④ B 的右子树只剩 E（中序段[E]），E 是叶子，挂到 B 右下。左子树重建完毕。', { pre: 3, root: 2, left: null, right: null }, 17);
    reveal(2, 5900, '⑤ 回到 A 的右子树[C,F]：前序中接下来的 C 是其根；中序里 C 之后是 F，故 F 在 C 的右边。', { pre: 4, root: 4, right: [5, 5] }, 17);
    reveal(6, 7200, '⑥ 最后 F 挂到 C 的右孩子。整棵树重建完成，与原树完全一致。', { pre: 5, root: 5 }, 18);

    State.setTimeout(() => {
        explain('✓ 重建要点：前序(或后序)提供「根」，中序提供「左右子树的边界」，递归即可唯一还原。注意前序+后序一般不行。', 'success');
        codeHL(20);
        for (let i in nodeMap) t5TreeSetState('t5-ft', Number(i), 'visited');
        t5Status('t5-ft-status', '✓ 前序+中序唯一重建二叉树');
        State.setRunning(mod, false);
    }, spd(8500));
};

/* ==================== 18. 树的高度与节点计数 ==================== */
Simulators.treeHeightCount = function(mod) {
    const { $, explain, State } = Utils;
    const nodeMap = { 0: 'A', 1: 'B', 2: 'C', 3: 'D', 4: 'E', 6: 'F' };
    const layout = t5TreeLayout(nodeMap, { xGap: 50, yGap: 60 });

    explain('===== 树的高度与节点计数 =====', 'info');
    explain('高度、节点数、叶子数都用「后序递归」一次算出：先递归左右子树拿到子结果，再合并当前节点。', 'info');
    setMetrics('count=0', 'height=-1', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div id="t5-hc-wrap" style="min-height:185px">${t5TreeHTML('t5-hc', layout, { labels: { 0: '', 1: '', 2: '', 3: '', 4: '', 6: '' }, minWidth: 280 })}</div>
            <div style="display:flex;gap:10px;justify-content:center;margin-top:6px;font-family:var(--mono);font-size:12px">
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:6px 12px">count = <span id="t5-hc-cnt" style="color:var(--blue)">0</span></div>
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:6px 12px">height = <span id="t5-hc-h" style="color:var(--purple)">?</span></div>
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:6px 12px">leaves = <span id="t5-hc-lf" style="color:var(--green)">0</span></div>
            </div>
            <div id="t5-hc-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">后序递归计算各节点高度...</div>
        </div>
    `);

    const has = i => Object.prototype.hasOwnProperty.call(nodeMap, i);
    // 后序计算每节点高度(以边计，叶子=0)
    const order = [];
    const height = {};
    (function po(i) {
        if (!has(i)) return -1;
        const lh = po(2 * i + 1);
        const rh = po(2 * i + 2);
        height[i] = Math.max(lh, rh) + 1;
        order.push(i);
        return height[i];
    })(0);

    let count = 0, leaves = 0;
    order.forEach((idx, k) => {
        State.setTimeout(() => {
            count++;
            const isLeaf = !has(2 * idx + 1) && !has(2 * idx + 2);
            if (isLeaf) leaves++;
            t5TreeSetState('t5-hc', idx, isLeaf ? 'visited' : 'active');
            const lbl = document.getElementById('t5-hc-lbl-' + idx);
            if (lbl) lbl.textContent = 'h=' + height[idx];
            if ($('t5-hc-cnt')) $('t5-hc-cnt').textContent = count;
            if ($('t5-hc-lf')) $('t5-hc-lf').textContent = leaves;
            codeHL(isLeaf ? [6, 17] : 9);
            explain(`后序访问 ${nodeMap[idx]}：${isLeaf ? '叶子，h=0' : `h = max(左,右)+1 = ${height[idx]}`}；count→${count}${isLeaf ? `，leaves→${leaves}` : ''}。`, 'info');
            t5Status('t5-hc-status', `节点 ${nodeMap[idx]}：h=${height[idx]}, count=${count}, leaves=${leaves}`);
            setMetrics(`count=${count}`, `h=${height[0] !== undefined && idx === 0 ? height[0] : '...'}`, 'O(n)');
        }, spd(700 + k * 800));
    });

    const after = 700 + order.length * 800;

    State.setTimeout(() => {
        t5TreeSetState('t5-hc', 0, 'key');
        if ($('t5-hc-h')) $('t5-hc-h').textContent = height[0];
        explain(`① 根 A 的高度 = ${height[0]}（最长根→叶路径的边数）。整棵树高度即根的高度。`, 'info');
        codeHL([5, 9]);
        t5Status('t5-hc-status', `树高度 = 根高度 = ${height[0]}`);
        setMetrics(`count=${count}`, `height=${height[0]}`, 'O(n)');
    }, spd(after + 200));

    State.setTimeout(() => {
        explain(`② 三个统计都在「同一趟后序遍历」里完成：count=${count}（总节点），leaves=${leaves}（叶子），height=${height[0]}。`, 'info');
        codeHL([13, 18]);
        t5Status('t5-hc-status', `count=${count}, leaves=${leaves}, height=${height[0]}`);
    }, spd(after + 1300));

    State.setTimeout(() => {
        explain('✓ 高度/计数/叶子均为后序递归 O(n)：先得子树结果再合并当前节点。这是处理树的统计问题的通用范式。', 'success');
        codeHL(20);
        t5Status('t5-hc-status', '✓ 后序递归一趟算出高度·节点数·叶子数');
        State.setRunning(mod, false);
    }, spd(after + 2500));
};

/* ==================== 19. 二叉搜索树 BST ==================== */
Simulators.bst = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 二叉搜索树 BST =====', 'info');
    explain('BST 性质：任意节点的「左子树都比它小、右子树都比它大」。这让查找/插入像二分一样逐层缩小范围。', 'info');
    setMetrics('0', '比较 0 次', '平均 O(log n)');

    // 逐步插入构建 BST：50,30,70,20,40,60
    const insertSeq = [50, 30, 70, 20, 40, 60];
    let treeMap = {};   // idx -> val
    function buildSteps() {
        // 模拟把值插入 BST，记录每步从根向下的比较路径与落点
        const steps = [];
        const nodes = {};  // idx -> val
        insertSeq.forEach(v => {
            if (Object.keys(nodes).length === 0) { nodes[0] = v; steps.push({ v, path: [0], idx: 0, map: Object.assign({}, nodes) }); return; }
            let i = 0; const path = [];
            while (true) {
                path.push(i);
                if (v < nodes[i]) { const l = 2 * i + 1; if (nodes[l] === undefined) { nodes[l] = v; i = l; break; } i = l; }
                else { const r = 2 * i + 2; if (nodes[r] === undefined) { nodes[r] = v; i = r; break; } i = r; }
            }
            steps.push({ v, path: path.slice(), idx: i, map: Object.assign({}, nodes) });
        });
        return steps;
    }
    const steps = buildSteps();

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">依次插入 50,30,70,20,40,60，沿「左小右大」下沉到空位</div>
            <div id="t5-bst-wrap" style="min-height:200px"></div>
            <div id="t5-bst-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">开始插入...</div>
        </div>
    `);

    function draw(map, hl) {
        const lay = t5TreeLayout(map, { xGap: 46, yGap: 56 });
        const states = {};
        for (let i in map) states[i] = 'default';
        if (hl) { (hl.path || []).forEach(p => states[p] = 'compare'); if (hl.idx !== undefined) states[hl.idx] = hl.state || 'active'; }
        if ($('t5-bst-wrap')) $('t5-bst-wrap').innerHTML = t5TreeHTML('t5-bst', lay, { states, minWidth: 300, r: 16 });
    }

    let cmp = 0;
    steps.forEach((s, k) => {
        State.setTimeout(() => {
            cmp += s.path.length;
            treeMap = s.map;
            draw(s.map, { path: s.path.slice(0, -1), idx: s.idx, state: 'visited' });
            const cmpDesc = s.path.length === 1 && k === 0 ? '作为根' : `比较 ${s.path.length} 次后`;
            codeHL([6, 11, 12]);
            explain(`插入 ${s.v}：从根开始，比当前小走左、比当前大走右，${cmpDesc}落到空位。`, 'info');
            t5Status('t5-bst-status', `插入 ${s.v}（${cmpDesc}）`);
            setMetrics(String(k + 1), `比较 ${cmp} 次`, '平均 O(log n)');
        }, spd(700 + k * 850));
    });

    const afterInsert = 700 + steps.length * 850;

    // 查找演示：找 60
    State.setTimeout(() => {
        explain('① 构建完成。现在查找 60：从根 50 开始，60>50 走右 → 到 70，60<70 走左 → 到 60，命中！', 'warn');
        codeHL([15, 16, 17]);
        draw(treeMap, null);
        // 高亮查找路径 50->70->60 对应下标 0->2->5
        [0, 2].forEach(i => t5TreeSetState('t5-bst', i, 'compare'));
        t5Status('t5-bst-status', '查找 60：50→(右)70→(左)60');
    }, spd(afterInsert + 200));

    State.setTimeout(() => {
        t5TreeSetState('t5-bst', 5, 'key');
        explain('② 查找只走了 1 条根到目标的路径，比较次数 ≈ 树高。平衡时树高 ≈ log₂n，故平均 O(log n)。', 'info');
        codeHL(16);
        t5Status('t5-bst-status', '命中 60，仅比较 3 次（≈树高）');
    }, spd(afterInsert + 1400));

    State.setTimeout(() => {
        explain('③ 中序遍历 BST 得到升序：20,30,40,50,60,70——这是 BST 最重要的副产品，可用于排序/范围查询。', 'info');
        codeHL(1);
        [3, 1, 4, 0, 5, 2].forEach((i, k2) => { if (treeMap[i] !== undefined) State.setTimeout(() => t5TreeSetState('t5-bst', i, 'visited'), spd(k2 * 200)); });
        t5Status('t5-bst-status', '中序遍历 → 20,30,40,50,60,70（升序）');
    }, spd(afterInsert + 2600));

    State.setTimeout(() => {
        explain('✓ BST：左<根<右，查找/插入/删除沿一条路径走，平均 O(log n)；还能从前序唯一重建、中序得有序序列。', 'success');
        codeHL(35);
        t5Status('t5-bst-status', '✓ 左小右大，三大操作平均 O(log n)');
        State.setRunning(mod, false);
    }, spd(afterInsert + 4000));
};

/* ==================== 20. BST 的缺陷 ==================== */
Simulators.bstDrawback = function(mod) {
    const { $, explain, State } = Utils;
    const seq = [10, 20, 30, 40, 50];

    explain('===== BST 的缺陷 =====', 'info');
    explain('BST 的性能依赖「树高」。若按已排序顺序插入，每个新节点都挂到右下，树退化成一条「斜链」，高度 O(n)。', 'info');
    setMetrics('0', 'height=0', '退化 O(n)');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">按升序插入 10,20,30,40,50 → 观察树形</div>
            <div id="t5-bd-wrap" style="min-height:240px"></div>
            <div id="t5-bd-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">升序插入中...</div>
        </div>
    `);

    // 升序插入 → 每个都成为前一个的右孩子：下标 0,2,6,14,30
    const idxs = [0, 2, 6, 14, 30];
    let map = {};
    seq.forEach((v, k) => {
        State.setTimeout(() => {
            map[idxs[k]] = v;
            const lay = t5TreeLayout(map, { xGap: 46, yGap: 50 });
            const states = {}; for (let i in map) states[i] = k === seq.length - 1 ? 'swap' : 'compare';
            states[idxs[k]] = 'active';
            if ($('t5-bd-wrap')) $('t5-bd-wrap').innerHTML = t5TreeHTML('t5-bd', lay, { states, minWidth: 300, r: 15 });
            codeHL([5, 12]);
            explain(`插入 ${v}：比所有已有节点都大 → 一路走右，挂到最右下，树又高一层。`, k >= 2 ? 'warn' : 'info');
            t5Status('t5-bd-status', `插入 ${v}：高度变为 ${k}`);
            setMetrics(String(k + 1), `height=${k}`, k >= 3 ? '退化 O(n)' : '');
        }, spd(700 + k * 850));
    });

    const after = 700 + seq.length * 850;

    State.setTimeout(() => {
        explain('① 结果：这棵 BST 完全退化成「右斜链表」，高度 = n−1 = 4。查找 50 要比较 5 次，和线性扫描一样慢。', 'warn');
        codeHL(13);
        for (let i in map) t5TreeSetState('t5-bd', Number(i), 'swap');
        t5Status('t5-bd-status', '退化为斜链：高度 n−1，查找 O(n)');
    }, spd(after + 200));

    State.setTimeout(() => {
        explain('② 根因：BST 不自我约束高度。最坏（有序输入）O(n)，最好（平衡）O(log n)，差距巨大且不可控。', 'info');
        codeHL([15, 21]);
        t5Status('t5-bd-status', '最坏 O(n) vs 最好 O(log n)，不可控');
    }, spd(after + 1400));

    State.setTimeout(() => {
        explain('③ 解决方向：插入/删除时自动「旋转重平衡」，把高度始终压在 O(log n)——这就是 AVL、红黑树等平衡 BST。', 'info');
        codeHL([16, 17]);
        // 展示平衡后的对照形态
        const balanced = { 0: 30, 1: 20, 2: 40, 3: 10, 6: 50 };
        const lay = t5TreeLayout(balanced, { xGap: 46, yGap: 50 });
        const states = {}; for (let i in balanced) states[i] = 'visited';
        if ($('t5-bd-wrap')) $('t5-bd-wrap').innerHTML = t5TreeHTML('t5-bd', lay, { states, minWidth: 300, r: 15 });
        t5Status('t5-bd-status', '平衡后：同样 5 个节点，高度仅 2');
        setMetrics('5', 'height=2', '平衡 O(log n)');
    }, spd(after + 2600));

    State.setTimeout(() => {
        explain('✓ 普通 BST 会因有序输入退化为 O(n)；引入自平衡机制（AVL/红黑树）把高度锁定在 O(log n) 才稳定高效。', 'success');
        t5Status('t5-bd-status', '✓ 缺陷=会退化；解药=自平衡树');
        State.setRunning(mod, false);
    }, spd(after + 3800));
};

/* ==================== 21. AVL 树 ==================== */
Simulators.avlTree = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== AVL 树 =====', 'info');
    explain('AVL 是自平衡 BST：每个节点的「平衡因子」=左高−右高，必须 ∈ {−1,0,1}。一旦失衡就用旋转修复。', 'info');
    setMetrics('0', 'BF 检查', '最坏 O(log n)');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">插入 10,20,30 触发 RR 失衡 → 左旋修复</div>
            <div id="t5-avl-wrap" style="min-height:200px"></div>
            <div id="t5-avl-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">演示 RR 情形与左旋...</div>
        </div>
    `);

    function draw(map, states, labels) {
        const lay = t5TreeLayout(map, { xGap: 50, yGap: 58 });
        if ($('t5-avl-wrap')) $('t5-avl-wrap').innerHTML = t5TreeHTML('t5-avl', lay, { states: states || {}, labels: labels || {}, minWidth: 300, r: 16, extraBottom: 14 });
    }

    State.setTimeout(() => {
        explain('① 插入 10，再插入 20（10 的右孩子）。此时 10 的平衡因子 BF = 0−1 = −1，仍合法。', 'info');
        codeHL(7);
        draw({ 0: 10, 2: 20 }, { 0: 'active', 2: 'default' }, { 0: 'BF=-1', 2: 'BF=0' });
        t5Status('t5-avl-status', '插入 10,20：BF(10)=-1，平衡');
        setMetrics('2', 'BF(10)=-1', 'OK');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 再插入 30（20 的右孩子）。现在 10 的右子树高 2、左 0，BF = −2 失衡！形态是「右-右(RR)」。', 'warn');
        codeHL(35);
        draw({ 0: 10, 2: 20, 6: 30 }, { 0: 'swap', 2: 'compare', 6: 'active' }, { 0: 'BF=-2!', 2: 'BF=-1', 6: 'BF=0' });
        t5Status('t5-avl-status', '插入 30：BF(10)=-2，RR 型失衡!');
        setMetrics('3', 'BF(10)=-2', '失衡');
    }, spd(1900));

    State.setTimeout(() => {
        explain('③ RR 失衡 → 对失衡节点 10 做「左旋(RotateLeft)」：把中间节点 20 提为新根，10 降为 20 的左孩子。', 'warn');
        codeHL([17, 18, 19, 20]);
        draw({ 0: 10, 2: 20, 6: 30 }, { 0: 'muted', 2: 'key', 6: 'muted' }, { 2: '↻ 提为根' });
        t5Status('t5-avl-status', '左旋：20 上位为根');
    }, spd(3100));

    State.setTimeout(() => {
        explain('④ 左旋完成：20 成根，左孩子 10、右孩子 30。三个节点 BF 全为 0，高度从 2 降到 1，重新平衡。', 'info');
        codeHL(23);
        draw({ 0: 20, 1: 10, 2: 30 }, { 0: 'key', 1: 'visited', 2: 'visited' }, { 0: 'BF=0', 1: 'BF=0', 2: 'BF=0' });
        t5Status('t5-avl-status', '平衡恢复：高度 2→1，全部 BF=0');
        setMetrics('4', '全 BF=0', '已平衡');
    }, spd(4300));

    State.setTimeout(() => {
        explain('⑤ 四种失衡与对应旋转：LL→右旋；RR→左旋；LR→先左旋再右旋；RL→先右旋再左旋（双旋）。', 'info');
        codeHL([36, 37, 38, 39]);
        t5Status('t5-avl-status', '四型：LL/RR 单旋，LR/RL 双旋');
    }, spd(5500));

    State.setTimeout(() => {
        explain('✓ AVL 每次插删后检查 BF，靠 O(1) 旋转把高度锁在 O(log n)，查找最坏也 O(log n)，适合查找密集场景。', 'success');
        codeHL(33);
        t5Status('t5-avl-status', '✓ 平衡因子 + 旋转，最坏 O(log n)');
        State.setRunning(mod, false);
    }, spd(6700));
};

/* ==================== 22. 2-3 树与 2-3-4 树 ==================== */
Simulators.twoThreeFourTree = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 2-3 树与 2-3-4 树 =====', 'info');
    explain('多路平衡查找树：一个节点可装多个键。2-3-4 树节点有 2/3/4 个孩子（即 1/2/3 个键），插满则「分裂上移」保持完美平衡。', 'info');
    setMetrics('0', '-', '完美平衡 O(log n)');

    // 用 HTML 盒子画多键节点
    function box(keys, color, id) {
        const cells = keys.map(k => `<div style="padding:7px 11px;border-right:1px solid ${color};font-family:var(--mono);font-size:15px;color:${color}">${k}</div>`).join('');
        return `<div ${id ? 'id="' + id + '"' : ''} style="display:inline-flex;border:2px solid ${color};border-radius:8px;overflow:hidden;background:rgba(0,0,0,.2)">${cells}</div>`;
    }

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:10px">依次插入 10,20,30,40，观察节点装填与分裂</div>
            <div id="t5-234-wrap" style="min-height:170px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:30px"></div>
            <div id="t5-234-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">插入到同一节点...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 插入 10、20：都进同一个节点（按序排列）。这是「3-节点」：含 2 个键 10|20，可挂 3 个孩子。', 'info');
        codeHL(4);
        if ($('t5-234-wrap')) $('t5-234-wrap').innerHTML = box([10, 20], 'var(--blue)');
        t5Status('t5-234-status', '节点 [10|20]：3-节点（2 键）');
        setMetrics('2', '1 个节点', '');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 再插入 30：节点变成 [10|20|30]，这是「4-节点」（3 键 4 孩子），已达上限，再插就要分裂。', 'warn');
        codeHL(5);
        if ($('t5-234-wrap')) $('t5-234-wrap').innerHTML = box([10, 20, 30], 'var(--yellow)');
        t5Status('t5-234-status', '节点 [10|20|30]：4-节点，已满');
        setMetrics('3', '4-节点(满)', '');
    }, spd(1900));

    State.setTimeout(() => {
        explain('③ 插入 40 触发分裂：满节点 [10|20|30] 的「中间键 20」上移成为父节点，左右拆成 [10] 和 [30|40]。', 'warn');
        codeHL([14, 15]);
        if ($('t5-234-wrap')) {
            $('t5-234-wrap').innerHTML = `<div>${box([20], 'var(--purple)')}</div>
                <div style="display:flex;gap:60px">${box([10], 'var(--green)')}${box([30, 40], 'var(--green)')}</div>`;
        }
        t5Status('t5-234-status', '分裂：20 上移为根，拆出 [10] 和 [30|40]');
        setMetrics('4', '分裂上移', '树长高 1 层');
    }, spd(3100));

    State.setTimeout(() => {
        explain('④ 关键：分裂时「中键向上生长」，所以 2-3-4 树永远从根部长高，全部叶子始终在同一层——完美平衡。', 'info');
        codeHL(18);
        t5Status('t5-234-status', '叶子始终同层 → 完美平衡，无需旋转');
    }, spd(4300));

    State.setTimeout(() => {
        explain('⑤ 2-3 树是其简化版（节点最多 2 键 3 孩子）。2-3-4 树是 B 树(阶=4)的特例，也是红黑树的等价模型。', 'info');
        codeHL(19);
        t5Status('t5-234-status', '2-3 树 ⊂ 2-3-4 树 ⊂ B 树；≡ 红黑树');
    }, spd(5500));

    State.setTimeout(() => {
        explain('✓ 多路平衡树用「多键节点 + 满则分裂上移」保持所有叶子同层，查找/插入稳定 O(log n)，是 B 树与红黑树的基础。', 'success');
        t5Status('t5-234-status', '✓ 多键节点 + 分裂上移 = 完美平衡');
        State.setRunning(mod, false);
    }, spd(6700));
};

/* ==================== 23. 红黑树 ==================== */
Simulators.redBlackTree = function(mod) {
    const { $, explain, State } = Utils;
    const RED = { bg: 'rgba(236,72,153,.22)', bd: 'var(--pink)', fg: 'var(--pink)' };
    const BLACK = { bg: 'rgba(0,0,0,.55)', bd: 'var(--text)', fg: 'var(--text)' };

    explain('===== 红黑树 =====', 'info');
    explain('红黑树是另一种自平衡 BST，用「红/黑着色 + 5 条规则」近似平衡。它不像 AVL 那样严格，但插删旋转更少、更实用。', 'info');
    setMetrics('0', '着色规则', 'O(log n)');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">依次插入 10,20,30，观察变色与旋转</div>
            <div id="t5-rb-wrap" style="min-height:200px"></div>
            <div id="t5-rb-legend" style="text-align:center;font-size:11px;color:var(--text-muted);margin-top:4px">
                <span style="color:var(--pink)">● 红</span>　<span style="color:var(--text)">● 黑</span>
            </div>
            <div id="t5-rb-status" style="margin-top:6px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">插入并着色...</div>
        </div>
    `);

    function draw(map, paint, labels) {
        const lay = t5TreeLayout(map, { xGap: 50, yGap: 58 });
        if ($('t5-rb-wrap')) $('t5-rb-wrap').innerHTML = t5TreeHTML('t5-rb', lay, { paint: paint || {}, labels: labels || {}, minWidth: 300, r: 16, extraBottom: 14 });
    }

    State.setTimeout(() => {
        explain('① 规则速览：根必黑；红节点的孩子必黑（无连续红）；从任一节点到其所有叶(NIL)的「黑高」相同。新插入节点先涂红。', 'info');
        codeHL([2, 3]);
        draw({ 0: 10 }, { 0: BLACK }, { 0: '根(黑)' });
        t5Status('t5-rb-status', '插入 10 作根 → 涂黑（规则2）');
        setMetrics('1', '根=黑', '');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 插入 20（红）作 10 的右孩子。父 10 是黑，没有「红-红」冲突，无需调整。', 'info');
        codeHL(8);
        draw({ 0: 10, 2: 20 }, { 0: BLACK, 2: RED }, { 0: '黑', 2: '红' });
        t5Status('t5-rb-status', '插入 20(红)：父为黑，合法');
        setMetrics('2', '无冲突', '');
    }, spd(1900));

    State.setTimeout(() => {
        explain('③ 插入 30（红）作 20 的右孩子。出现「红(20)-红(30)」连续红冲突，且叔叔是 NIL(黑) → 触发旋转+变色。', 'warn');
        codeHL([14, 15, 17]);
        draw({ 0: 10, 2: 20, 6: 30 }, { 0: BLACK, 2: RED, 6: RED }, { 0: '黑', 2: '红!', 6: '红!' });
        t5Status('t5-rb-status', '红-红冲突(20-30)，RR 型 → 旋转');
        setMetrics('3', '红红冲突', '需修复');
    }, spd(3100));

    State.setTimeout(() => {
        explain('④ 对 10 左旋（同 AVL 的 RR）：20 升为根。再重新着色：新根 20 涂黑，10 与 30 涂红。冲突消除。', 'warn');
        codeHL([15, 22]);
        draw({ 0: 20, 1: 10, 2: 30 }, { 0: BLACK, 1: RED, 2: RED }, { 0: '黑(新根)', 1: '红', 2: '红' });
        t5Status('t5-rb-status', '左旋 + 变色：20 黑根，10/30 红');
        setMetrics('4', '已修复', '黑高一致');
    }, spd(4300));

    State.setTimeout(() => {
        explain('⑤ 检查：根黑✓、无连续红✓、每条到 NIL 路径黑节点数都是 2✓。红黑约束保证最长路径 ≤ 2×最短路径。', 'info');
        codeHL(1);
        t5Status('t5-rb-status', '黑高处处相等 → 高度 ≤ 2log(n+1)');
    }, spd(5500));

    State.setTimeout(() => {
        explain('✓ 红黑树用着色规则把高度限制在 O(log n)，比 AVL 旋转更少、插删更快，被 STL map、Java TreeMap 等广泛采用。它等价于 2-3-4 树。', 'success');
        codeHL(24);
        t5Status('t5-rb-status', '✓ 着色近似平衡，O(log n)，工程首选');
        State.setRunning(mod, false);
    }, spd(6700));
};

/* ==================== 24. 堆与堆排序 ==================== */
Simulators.heap = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 堆与堆排序 =====', 'info');
    explain('堆 = 完全二叉树 + 堆序。最大堆中「每个父 ≥ 两个孩子」。它用数组存储，i 的孩子在 2i+1/2i+2。', 'info');
    setMetrics('0', '-', '插入/删顶 O(log n)');

    // 树 + 数组对照
    function render(arr, treeStates, arrStates, hl) {
        const map = {};
        arr.forEach((v, i) => map[i] = v);
        const lay = t5TreeLayout(map, { xGap: 44, yGap: 52 });
        const treeHtml = t5TreeHTML('t5-hp', lay, { states: treeStates || {}, minWidth: 300, r: 15 });
        const arrCells = arr.map((v, i) => {
            const c = T5_STATE[(arrStates && arrStates[i]) || 'default'];
            return `<div style="min-width:34px;text-align:center;border:2px solid ${c.bd};border-radius:6px;overflow:hidden;background:${c.bg}">
                <div style="font-size:9px;color:var(--text-muted);background:rgba(0,0,0,.3)">${i}</div>
                <div style="font-family:var(--mono);font-size:14px;padding:6px 3px;color:${c.fg}">${v}</div></div>`;
        }).join('');
        return `<div id="t5-hp-tree">${treeHtml}</div>
            <div style="text-align:center;font-size:11px;color:var(--text-dim);margin:6px 0 4px">数组存储（i 的孩子=2i+1, 2i+2）</div>
            <div style="display:flex;gap:5px;justify-content:center;flex-wrap:wrap">${arrCells}</div>`;
    }

    let arr = [50, 30, 40, 10, 20];   // 已是最大堆
    viz(`
        <div style="padding:14px">
            <div id="t5-hp-wrap">${render(arr)}</div>
            <div id="t5-hp-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">当前最大堆，演示插入上浮...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 初始最大堆 [50,30,40,10,20]：根 50 是最大值，每个父都 ≥ 孩子，且形状是完全二叉树（数组无空洞）。', 'info');
        codeHL([1, 2]);
        if ($('t5-hp-wrap')) $('t5-hp-wrap').innerHTML = render(arr, { 0: 'key' }, { 0: 'key' });
        t5Status('t5-hp-status', '最大堆：根=50 最大，父≥孩子');
        setMetrics('5', '根=50', '');
    }, spd(700));

    // —— 插入 60，上浮 ——
    State.setTimeout(() => {
        explain('② 插入 60：先放到数组末尾（下标 5，其父为下标 (5−1)/2 = 2，即值 40）。它比父大，违反堆序，需「上浮」。', 'warn');
        codeHL([8, 9]);
        arr = [50, 30, 40, 10, 20, 60];
        if ($('t5-hp-wrap')) $('t5-hp-wrap').innerHTML = render(arr, { 5: 'active' }, { 5: 'active' });
        t5Status('t5-hp-status', '插入 60 到末尾(下标5)，父=40(下标2)');
        setMetrics('6', '插入末尾', '');
    }, spd(1900));

    State.setTimeout(() => {
        explain('③ 上浮：60 > 父 40 → 交换（下标 5↔2）。60 升到下标 2。', 'warn');
        codeHL([10, 11]);
        arr = [50, 30, 60, 10, 20, 40];
        if ($('t5-hp-wrap')) $('t5-hp-wrap').innerHTML = render(arr, { 2: 'swap', 5: 'swap' }, { 2: 'swap', 5: 'swap' });
        t5Status('t5-hp-status', '60>40 交换 → 60 升到下标2');
    }, spd(3100));

    State.setTimeout(() => {
        explain('④ 继续上浮：60 > 父 50（下标 0）→ 再交换。60 成为新根。上浮路径长 ≤ 树高 = O(log n)。', 'warn');
        codeHL([11, 12]);
        arr = [60, 30, 50, 10, 20, 40];
        if ($('t5-hp-wrap')) $('t5-hp-wrap').innerHTML = render(arr, { 0: 'key', 2: 'visited' }, { 0: 'key', 2: 'visited' });
        t5Status('t5-hp-status', '60>50 交换 → 60 成新根，堆序恢复');
        setMetrics('6', '上浮完成', 'O(log n)');
    }, spd(4300));

    // —— 删顶（堆排序核心）——
    State.setTimeout(() => {
        explain('⑤ 删除最大值=删堆顶：把根 60 与末尾元素交换后移除 60（它就是排序输出），再让新根「下沉」修复。', 'warn');
        codeHL([16, 17]);
        arr = [40, 30, 50, 10, 20];   // 60 已取出
        if ($('t5-hp-wrap')) $('t5-hp-wrap').innerHTML = render(arr, { 0: 'swap' }, { 0: 'swap' });
        t5Status('t5-hp-status', '取出根60；末尾40换到顶，准备下沉');
    }, spd(5500));

    State.setTimeout(() => {
        explain('⑥ 下沉：根 40 < 较大孩子 50（下标 2）→ 交换。40 沉到下标 2，此时已无更大孩子，停止。堆序恢复。', 'info');
        codeHL([21, 22, 24]);
        arr = [50, 30, 40, 10, 20];
        if ($('t5-hp-wrap')) $('t5-hp-wrap').innerHTML = render(arr, { 0: 'key', 2: 'visited' }, { 0: 'key', 2: 'visited' });
        t5Status('t5-hp-status', '40 与较大孩子50交换下沉 → 新根50');
        setMetrics('5', '删顶完成', 'O(log n)');
    }, spd(6700));

    State.setTimeout(() => {
        explain('✓ 堆排序：反复「删堆顶取最大、放到数组末尾、下沉修复」，n 次删顶得到有序序列，总时间 O(n log n)、原地。', 'success');
        codeHL(29);
        t5Status('t5-hp-status', '✓ 插入上浮/删顶下沉 O(log n)，堆排序 O(n log n)');
        State.setRunning(mod, false);
    }, spd(7900));
};

/* ==================== 25. Heapify 与优先队列 ==================== */
Simulators.heapifyPriority = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== Heapify 与优先队列 =====', 'info');
    explain('把任意数组建成堆有两种办法：逐个插入 O(n log n)，或「自底向上 Heapify」只要 O(n)。下面演示后者。', 'info');
    setMetrics('0', '-', '建堆 O(n)');

    function render(arr, states) {
        const map = {};
        arr.forEach((v, i) => map[i] = v);
        const lay = t5TreeLayout(map, { xGap: 44, yGap: 52 });
        const treeHtml = t5TreeHTML('t5-hf', lay, { states: states || {}, minWidth: 300, r: 15 });
        const arrCells = arr.map((v, i) => {
            const c = T5_STATE[(states && states[i]) || 'default'];
            return `<div style="min-width:32px;text-align:center;border:2px solid ${c.bd};border-radius:6px;overflow:hidden;background:${c.bg}">
                <div style="font-size:9px;color:var(--text-muted);background:rgba(0,0,0,.3)">${i}</div>
                <div style="font-family:var(--mono);font-size:13px;padding:5px 3px;color:${c.fg}">${v}</div></div>`;
        }).join('');
        return `<div id="t5-hf-tree">${treeHtml}</div>
            <div style="display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin-top:8px">${arrCells}</div>`;
    }

    // 原始数组 [10,20,30,40,50] —— 想建最大堆
    let arr = [10, 20, 30, 40, 50];
    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">自底向上 Heapify：从最后一个「内部节点」起，逐个向下沉修复</div>
            <div id="t5-hf-wrap">${render(arr)}</div>
            <div id="t5-hf-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">定位最后一个内部节点...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 叶子本身就是合法的小堆，无需处理。最后一个内部节点 = 下标 ⌊n/2⌋−1 = ⌊5/2⌋−1 = 1（值 20）。从它倒着处理。', 'info');
        codeHL([15, 16]);
        if ($('t5-hf-wrap')) $('t5-hf-wrap').innerHTML = render(arr, { 1: 'active', 3: 'muted', 4: 'muted' });
        t5Status('t5-hf-status', '从下标1(20)开始，叶子3/4跳过');
        setMetrics('1', '内部节点1', '');
    }, spd(700));

    State.setTimeout(() => {
        explain('② Heapify 下标 1（20）：孩子是 40(下标3)、50(下标4)，较大者 50>20 → 交换。20 沉下去，子堆变合法。', 'warn');
        codeHL([7, 8, 10]);
        arr = [10, 50, 30, 40, 20];
        if ($('t5-hf-wrap')) $('t5-hf-wrap').innerHTML = render(arr, { 1: 'swap', 4: 'swap' });
        t5Status('t5-hf-status', '下标1：20↔50 交换，子堆 [50,40,20] OK');
        setMetrics('2', '修复节点1', '');
    }, spd(1900));

    State.setTimeout(() => {
        explain('③ 上移到下标 0（10，根）：孩子 50(下标1)、30(下标2)，较大者 50>10 → 交换，10 下沉到下标 1。', 'warn');
        codeHL([7, 8, 10]);
        arr = [50, 10, 30, 40, 20];
        if ($('t5-hf-wrap')) $('t5-hf-wrap').innerHTML = render(arr, { 0: 'swap', 1: 'swap' });
        t5Status('t5-hf-status', '下标0：10↔50 交换，10 沉到下标1');
    }, spd(3100));

    State.setTimeout(() => {
        explain('④ 10 继续下沉：在下标 1，孩子 40(下标3)、20(下标4)，较大 40>10 → 再交换。10 到下标 3（叶子），停止。', 'info');
        codeHL([10, 11]);
        arr = [50, 40, 30, 10, 20];
        if ($('t5-hf-wrap')) $('t5-hf-wrap').innerHTML = render(arr, { 0: 'key', 1: 'visited', 3: 'visited' });
        t5Status('t5-hf-status', '10 继续下沉到叶子 → 最大堆建成 [50,40,30,10,20]');
        setMetrics('4', '建堆完成', 'O(n)');
    }, spd(4300));

    State.setTimeout(() => {
        explain('⑤ 为何是 O(n)？越靠近底层的节点越多但下沉路径越短，加权求和收敛到 O(n)，比逐个插入 O(n log n) 更快。', 'info');
        codeHL([14, 15, 16]);
        for (let i = 0; i < arr.length; i++) t5TreeSetState('t5-hf', i, i === 0 ? 'key' : 'visited');
        t5Status('t5-hf-status', '自底向上建堆 = O(n)（优于逐个插入）');
    }, spd(5500));

    State.setTimeout(() => {
        explain('⑥ 堆作优先队列：根永远是当前最高优先级。enqueue=插入上浮、出队=删堆顶下沉，都 O(log n)，远胜数组扫描 O(n)。', 'info');
        codeHL(25);
        t5TreeSetState('t5-hf', 0, 'active');
        t5Status('t5-hf-status', '优先队列：根=最高优先级，进出 O(log n)');
    }, spd(6700));

    State.setTimeout(() => {
        explain('✓ Heapify 自底向上 O(n) 建堆；堆天然实现优先队列（插入/取最值 O(log n)），是调度、Dijkstra、Top-K 的核心结构。', 'success');
        codeHL([1, 16]);
        t5Status('t5-hf-status', '✓ O(n) 建堆 + 堆即优先队列');
        State.setRunning(mod, false);
    }, spd(7900));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
