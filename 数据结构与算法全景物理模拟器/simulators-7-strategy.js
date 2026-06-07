/**
 * 🧠 模块七 · 算法分析与策略 —— 主面板模拟器
 *
 * 对应课程章节：23（递推关系）、24（渐进记号 / 最好最坏）、25（分治）、
 * 26（贪心：分数背包 / MST / Dijkstra / 最优合并）、27（动态规划：0-1 背包 /
 * 矩阵链 / LCS / 最大子段和）、28（回溯：N 皇后 / 排列 / 迷宫数独）。
 *
 * 设计原则：让学习者「看见算法过程本身」（不使用装饰性飞行小球）：
 *   - 递推/复杂度：递归展开树 + 每层代价累加 + 公式分步推导 + 增长曲线条。
 *   - 分治：问题拆分树（分 → 治 → 合）。
 *   - 贪心：排序后逐个选取（分数背包按单位价值 / MST 按边权 / Dijkstra 距离松弛表）。
 *   - 动态规划：二维/一维 DP 表格逐格填入，高亮转移来源（上方 / 左方 / 对角）。
 *   - 回溯：网格 / 棋盘（N 皇后、迷宫、数独），尝试 → 冲突标红回退 → 成功标绿。
 * 状态配色语义：active=当前(蓝) / compare=比较(黄) / src=转移来源(紫) /
 *   select=选中装入(绿) / back=回退冲突(红) / done=完成(绿) / mute=失活(灰)。
 *
 * 公共助手见 simulators-common.js：viz / setMetrics / spd / arrayCells / cellState。
 * 约定：定时器统一经 State.setTimeout（禁止裸 setTimeout）；DOM 访问 if ($('xxx')) 防御；
 * 自定义 id 加 s7- 前缀；每个函数结尾必有 State.setRunning(mod, false)。
 */

var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

/* ========================= 本模块私有可视化助手（s7 前缀） ========================= */

// 统一状态配色（语义化）
var S7_STATE = {
    'default': { bg: 'rgba(0,0,0,.30)',     bd: 'var(--border)', fg: 'var(--text)' },
    active:    { bg: 'rgba(0,229,255,.18)', bd: 'var(--blue)',   fg: 'var(--blue)' },   // 当前操作
    compare:   { bg: 'rgba(234,179,8,.18)', bd: 'var(--yellow)', fg: 'var(--yellow)' }, // 正在比较
    src:       { bg: 'rgba(168,85,247,.22)', bd: 'var(--purple)', fg: 'var(--purple)' },// 转移来源 / 关键
    select:    { bg: 'rgba(34,197,94,.18)', bd: 'var(--green)',  fg: 'var(--green)' },  // 选中 / 装入 / 通过
    back:      { bg: 'rgba(239,68,68,.20)', bd: 'var(--red)',    fg: 'var(--red)' },    // 回退 / 冲突 / 剪枝
    done:      { bg: 'rgba(34,197,94,.28)', bd: 'var(--green)',  fg: 'var(--green)' },  // 完成
    mute:      { bg: 'rgba(0,0,0,.16)',     bd: 'var(--border)', fg: 'var(--text-muted)' } // 失活
};

// 统一状态条更新
function s7Status(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
}

// 顺序动画调度器：链式 add(间隔ms, fn)，最后 run() 统一用 State.setTimeout 排程。
// 间隔为「相对上一帧的毫秒数」，会经 spd() 按速度滑块换算。
function s7Timeline() {
    var items = [];
    var t = 0;
    return {
        add: function(gap, fn) { t += (gap || 0); items.push([t, fn]); return this; },
        run: function() {
            items.forEach(function(p) { Utils.State.setTimeout(p[1], spd(p[0])); });
        }
    };
}

/* ---------- DP 表格：带行/列表头的二维网格 ---------- */
// opts: { rows, cols, rowLabels[], colLabels[], corner, cellW, cellH }
// 单元 id = prefix-c-r-c；表头单元不参与状态着色。
function s7GridHTML(prefix, opts) {
    opts = opts || {};
    var rows = opts.rows, cols = opts.cols;
    var rowLabels = opts.rowLabels || [];
    var colLabels = opts.colLabels || [];
    var cw = opts.cellW || 40, ch = opts.cellH || 32;
    var headStyle = 'width:' + cw + 'px;height:' + ch + 'px;display:flex;align-items:center;justify-content:center;'
        + 'font-family:var(--mono);font-size:11px;color:var(--text-dim)';
    var html = '<table style="border-collapse:separate;border-spacing:4px;margin:0 auto"><tbody>';
    if (colLabels.length) {
        html += '<tr><td style="' + headStyle + '">' + (opts.corner || '') + '</td>';
        for (var c = 0; c < cols; c++) {
            html += '<td style="' + headStyle + ';color:var(--purple)">' + (colLabels[c] !== undefined ? colLabels[c] : c) + '</td>';
        }
        html += '</tr>';
    }
    for (var r = 0; r < rows; r++) {
        html += '<tr>';
        if (rowLabels.length) html += '<td style="' + headStyle + ';color:var(--purple)">' + (rowLabels[r] !== undefined ? rowLabels[r] : r) + '</td>';
        for (var cc = 0; cc < cols; cc++) {
            html += '<td id="' + prefix + '-c-' + r + '-' + cc + '" data-st="default" '
                + 'style="width:' + cw + 'px;height:' + ch + 'px;text-align:center;border:1px solid var(--border);'
                + 'border-radius:5px;background:rgba(0,0,0,.30);color:var(--text);font-family:var(--mono);'
                + 'font-size:13px;vertical-align:middle;transition:all .25s">' + (opts.fill !== undefined ? opts.fill : '') + '</td>';
        }
        html += '</tr>';
    }
    html += '</tbody></table>';
    return html;
}

function s7GridSet(prefix, r, c, val, state) {
    var el = document.getElementById(prefix + '-c-' + r + '-' + c);
    if (!el) return;
    if (val !== undefined && val !== null) el.textContent = val;
    if (state) {
        var s = S7_STATE[state] || S7_STATE['default'];
        el.style.background = s.bg;
        el.style.borderColor = s.bd;
        el.style.color = s.fg;
        el.setAttribute('data-st', state);
    }
}

function s7GridState(prefix, r, c, state) {
    var el = document.getElementById(prefix + '-c-' + r + '-' + c);
    if (!el) return;
    var s = S7_STATE[state] || S7_STATE['default'];
    el.style.background = s.bg;
    el.style.borderColor = s.bd;
    el.style.color = s.fg;
    el.setAttribute('data-st', state);
}

/* ---------- 节点-连线网络：递归树 / 分治树 / 状态空间树 / 加权图 ---------- */
// nodes: { id: { x, y, label, r?, box?, bw?, bh? } }；edges: [{ a, b, w? }]
// 圆形节点 id = prefix-node-id；边 id = prefix-e-a-b；边权标签 id = prefix-ew-a-b
function s7NetHTML(prefix, nodes, edges, opts) {
    opts = opts || {};
    var W = opts.width || 460, H = opts.height || 300, r = opts.r || 18;
    var lines = edges.map(function(e) {
        var a = nodes[e.a], b = nodes[e.b];
        return '<line id="' + prefix + '-e-' + e.a + '-' + e.b + '" x1="' + a.x + '" y1="' + a.y
            + '" x2="' + b.x + '" y2="' + b.y + '" style="stroke:var(--border);stroke-width:2.5;transition:all .3s"/>';
    }).join('');
    var svg = '<svg width="' + W + '" height="' + H + '" style="position:absolute;left:0;top:0;pointer-events:none">' + lines + '</svg>';
    var wlabels = edges.filter(function(e) { return e.w !== undefined; }).map(function(e) {
        var a = nodes[e.a], b = nodes[e.b];
        var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        return '<div id="' + prefix + '-ew-' + e.a + '-' + e.b + '" style="position:absolute;left:' + (mx - 13) + 'px;top:'
            + (my - 9) + 'px;min-width:26px;text-align:center;font-family:var(--mono);font-size:11px;color:var(--text-dim);'
            + 'background:rgba(5,7,9,.88);border-radius:3px;z-index:3;transition:color .3s">' + e.w + '</div>';
    }).join('');
    var nodesHtml = Object.keys(nodes).map(function(id) {
        var n = nodes[id];
        var c = S7_STATE['default'];
        if (n.box) {
            var bw = n.bw || 56, bh = n.bh || 28;
            return '<div id="' + prefix + '-node-' + id + '" data-st="default" style="position:absolute;left:' + (n.x - bw / 2)
                + 'px;top:' + (n.y - bh / 2) + 'px;min-width:' + bw + 'px;height:' + bh + 'px;padding:0 6px;border-radius:6px;border:2px solid '
                + c.bd + ';background:' + c.bg + ';color:' + c.fg + ';display:flex;align-items:center;justify-content:center;'
                + 'font-family:var(--mono);font-size:12px;white-space:nowrap;transition:all .3s;z-index:2">'
                + (n.label !== undefined ? n.label : id) + '</div>';
        }
        var rr = n.r || r;
        return '<div id="' + prefix + '-node-' + id + '" data-st="default" style="position:absolute;left:' + (n.x - rr)
            + 'px;top:' + (n.y - rr) + 'px;width:' + (2 * rr) + 'px;height:' + (2 * rr) + 'px;border-radius:50%;border:2px solid '
            + c.bd + ';background:' + c.bg + ';color:' + c.fg + ';display:flex;align-items:center;justify-content:center;'
            + 'font-family:var(--mono);font-size:12px;text-align:center;line-height:1.05;transition:all .3s;z-index:2">'
            + (n.label !== undefined ? n.label : id) + '</div>';
    }).join('');
    return '<div id="' + prefix + '-net" style="position:relative;width:' + W + 'px;height:' + H + 'px;margin:0 auto">'
        + svg + wlabels + nodesHtml + '</div>';
}

function s7NodeState(prefix, id, state) {
    var el = document.getElementById(prefix + '-node-' + id);
    if (!el) return;
    var c = S7_STATE[state] || S7_STATE['default'];
    el.style.borderColor = c.bd;
    el.style.background = c.bg;
    el.style.color = c.fg;
    el.setAttribute('data-st', state);
}

function s7NodeLabel(prefix, id, label) {
    var el = document.getElementById(prefix + '-node-' + id);
    if (el) el.textContent = label;
}

function s7EdgeColor(prefix, a, b, color, width) {
    var el = document.getElementById(prefix + '-e-' + a + '-' + b) || document.getElementById(prefix + '-e-' + b + '-' + a);
    if (el) {
        el.style.stroke = color || 'var(--border)';
        if (width) el.style.strokeWidth = width;
    }
    var w = document.getElementById(prefix + '-ew-' + a + '-' + b) || document.getElementById(prefix + '-ew-' + b + '-' + a);
    if (w && color) w.style.color = color;
}

/* ---------- 棋盘 / 迷宫 / 数独：方格网格 ---------- */
// 方格 id = prefix-sq-r-c；(r+c) 奇偶产生棋盘色
function s7BoardHTML(prefix, rows, cols, opts) {
    opts = opts || {};
    var sz = opts.cell || 44;
    var html = '<div style="display:inline-block;border:2px solid var(--border);border-radius:6px;overflow:hidden">';
    for (var r = 0; r < rows; r++) {
        html += '<div style="display:flex">';
        for (var c = 0; c < cols; c++) {
            var light = (r + c) % 2 === 0;
            html += '<div id="' + prefix + '-sq-' + r + '-' + c + '" data-st="default" data-light="' + (light ? 1 : 0) + '" '
                + 'style="width:' + sz + 'px;height:' + sz + 'px;display:flex;align-items:center;justify-content:center;'
                + 'font-family:var(--mono);font-size:' + Math.round(sz * 0.5) + 'px;color:var(--text);'
                + 'background:' + (light ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.28)') + ';transition:all .25s">'
                + (opts.fill || '') + '</div>';
        }
        html += '</div>';
    }
    html += '</div>';
    return html;
}

function s7BoardSet(prefix, r, c, content, state) {
    var el = document.getElementById(prefix + '-sq-' + r + '-' + c);
    if (!el) return;
    if (content !== undefined && content !== null) el.textContent = content;
    if (state === 'wall') {
        el.style.background = 'var(--text-muted)';
        el.style.color = 'var(--bg)';
        el.setAttribute('data-st', 'wall');
        return;
    }
    if (state && state !== 'default') {
        var s = S7_STATE[state] || S7_STATE['default'];
        el.style.background = s.bg;
        el.style.color = s.fg;
        el.style.boxShadow = 'inset 0 0 0 2px ' + s.bd;
        el.setAttribute('data-st', state);
    } else if (state === 'default') {
        var light = el.getAttribute('data-light') === '1';
        el.style.background = light ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.28)';
        el.style.color = 'var(--text)';
        el.style.boxShadow = 'none';
        el.setAttribute('data-st', 'default');
    }
}

/* ---------- 横向数值条（增长曲线 / 代价对比） ---------- */
// 在容器内追加一条带标签的横向条；返回 HTML 字符串
function s7BarRow(label, value, maxValue, color, valText) {
    var pct = Math.max(2, Math.round(value / (maxValue || 1) * 100));
    return '<div style="display:flex;align-items:center;gap:8px;margin:4px 0">'
        + '<span style="width:96px;text-align:right;font-family:var(--mono);font-size:11px;color:var(--text-dim)">' + label + '</span>'
        + '<div style="flex:1;background:rgba(0,0,0,.3);border-radius:4px;height:18px;overflow:hidden">'
        + '<div style="width:' + pct + '%;height:100%;background:' + (color || 'var(--blue)') + ';border-radius:4px;transition:width .4s"></div></div>'
        + '<span style="width:64px;font-family:var(--mono);font-size:11px;color:' + (color || 'var(--blue)') + '">' + (valText !== undefined ? valText : value) + '</span>'
        + '</div>';
}


/* ==================== 1. 递推关系（recurrenceIntro） ==================== */
Simulators.recurrenceIntro = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 递推关系 =====', 'info');
    explain('递归算法的运行时间用递推方程 T(n) 描述：一次调用的代价 = 本层自身代价 + 子调用的 T(更小规模)。', 'info');
    explain('以「求和 sum(n)=n+sum(n-1)」为例：本层做 1 次加法，再递归 sum(n-1)，故 T(n)=T(n-1)+1，T(0)=1。', 'info');
    setMetrics('0', 'T(n)=T(n-1)+1', '待展开');

    // 递归展开树：竖直一列，每层调用一个盒子，右侧标注本层代价
    const N = 4;
    const nodes = {};
    for (let k = 0; k <= N; k++) {
        nodes['L' + k] = { x: 150, y: 36 + k * 50, box: true, bw: 120, label: 'T(' + (N - k) + ')' };
    }
    const edges = [];
    for (let k = 0; k < N; k++) edges.push({ a: 'L' + k, b: 'L' + (k + 1) });

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:8px">递归调用链逐层展开（每层固定代价 1）</div>
            <div style="display:flex;gap:18px;justify-content:center;align-items:flex-start;flex-wrap:wrap">
                ${s7NetHTML('s7-ri', nodes, edges, { width: 300, height: 36 + N * 50 + 30 })}
                <div style="min-width:210px">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">每层代价累加</div>
                    <div id="s7-ri-cost" style="font-family:var(--mono);font-size:13px;line-height:1.9;color:var(--text)"></div>
                </div>
            </div>
            <div id="s7-ri-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">展开递归调用...</div>
        </div>
    `);

    const tl = s7Timeline();
    let acc = 0;
    for (let k = 0; k <= N; k++) {
        tl.add(700, () => {
            s7NodeState('s7-ri', 'L' + k, k === N ? 'src' : 'active');
            if (k > 0) s7EdgeColor('s7-ri', 'L' + (k - 1), 'L' + k, 'var(--blue)', 3);
            acc += 1;
            if ($('s7-ri-cost')) {
                $('s7-ri-cost').innerHTML += `<div>第 ${k} 层 T(${N - k})：代价 +1 → 累计 ${acc}</div>`;
            }
            const last = (k === N) ? '（到达基例 T(0)，停止递归）' : '';
            explain(`展开第 ${k} 层：T(${N - k}) 自身花 1，剩下交给 T(${N - k - 1 < 0 ? 0 : N - k - 1})。${last}`, k === N ? 'warn' : 'info');
            codeHL(k === N ? 8 : [5, 6]);
            s7Status('s7-ri-status', `已展开 ${k + 1} 层，代价累计 = ${acc}`);
            setMetrics(String(k + 1), 'T(n)=T(n-1)+1');
        });
    }
    tl.add(900, () => {
        for (let k = 0; k <= N; k++) s7NodeState('s7-ri', 'L' + k, 'done');
        explain(`合计 n+1 层、每层代价 1，所以 T(n)=n+1=O(n)。递推关系把「调用层数 × 每层代价」量化成复杂度。`, 'info');
        codeHL([11, 12]);
        s7Status('s7-ri-status', 'T(n) = 层数(n+1) × 每层代价(1) = O(n)');
        setMetrics(String(N + 2), 'T(n)=n+1', 'O(n)');
    });
    tl.add(800, () => {
        explain('✓ 递推关系是分析递归复杂度的统一语言：先写出 T(n) 方程，再用展开/代入/主定理求闭式。', 'success');
        codeHL(13);
        s7Status('s7-ri-status', '✓ T(n)=T(n-1)+1 ⇒ O(n)');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 2. 递减型递推求解（recurrenceDecreasing） ==================== */
Simulators.recurrenceDecreasing = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 递减型递推求解 =====', 'info');
    explain('递减型 T(n)=T(n-1)+f(n)：每次规模 -1。用「反复代入展开」求和即可得到闭式。', 'info');
    explain('本例取 T(n)=T(n-1)+n（如选择排序的比较次数），逐步代入展开。', 'info');
    setMetrics('0', 'T(n)=T(n-1)+n', '待求');

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:10px">反复代入：把 T(n-1) 换成 T(n-2)+(n-1)，依此类推</div>
            <div id="s7-rd-steps" style="max-width:520px;margin:0 auto;font-family:var(--mono);font-size:13px;line-height:2;color:var(--text)"></div>
            <div id="s7-rd-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐步展开...</div>
        </div>
    `);

    const lines = [
        { t: 'T(n) = T(n-1) + n', s: 'active', e: '起点：第 n 层代价为 n。' },
        { t: 'T(n) = [T(n-2) + (n-1)] + n', s: 'active', e: '代入 T(n-1)=T(n-2)+(n-1)。' },
        { t: 'T(n) = T(n-3) + (n-2) + (n-1) + n', s: 'active', e: '再代入一层，代价不断累加。' },
        { t: 'T(n) = T(0) + 1 + 2 + … + n', s: 'src', e: '展开到基例 T(0)，得到 1..n 的等差和。' },
        { t: 'T(n) = n(n+1)/2 = Θ(n²)', s: 'done', e: '等差求和闭式 ⇒ Θ(n²)。' }
    ];
    const tl = s7Timeline();
    lines.forEach((ln, i) => {
        tl.add(950, () => {
            if ($('s7-rd-steps')) {
                const c = S7_STATE[ln.s] || S7_STATE['default'];
                const div = document.createElement('div');
                div.className = 'data-in';
                div.style.cssText = 'padding:6px 10px;border-left:3px solid ' + c.bd + ';background:' + c.bg + ';color:' + c.fg + ';border-radius:0 6px 6px 0;margin:4px 0';
                div.textContent = `(${i + 1}) ${ln.t}`;
                $('s7-rd-steps').appendChild(div);
            }
            explain(ln.e, ln.s === 'done' ? 'info' : 'info');
            codeHL([3, 4, 5, 7, 8][i]);
            s7Status('s7-rd-status', ln.t);
            setMetrics(String(i + 1), 'T(n)=T(n-1)+n');
        });
    });
    tl.add(900, () => {
        explain('规律：T(n)=T(n-1)+1 ⇒ Θ(n)（线性查找/求和）；T(n)=T(n-1)+n ⇒ Θ(n²)（选择/插入排序最坏）。', 'info');
        codeHL([12, 13]);
        s7Status('s7-rd-status', 'T(n)=T(n-1)+n ⇒ Θ(n²)');
        setMetrics(String(lines.length + 1), 'Θ(n²)', 'Θ(n²)');
    });
    tl.add(800, () => {
        explain('✓ 递减型用「展开成求和」最直观：+1 求和得 n，+n 求和得 n²。', 'success');
        codeHL([7, 8]);
        s7Status('s7-rd-status', '✓ 递减型递推：展开为级数再求和');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 3. 递减型主定理（masterDecreasing） ==================== */
Simulators.masterDecreasing = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 递减型主定理 =====', 'info');
    explain('递减型主定理处理 T(n)=a·T(n-b)+f(n)，其中 f(n)=Θ(n^k)。按 a 的取值一眼定阶：', 'info');
    explain('① a<1：T=Θ(f(n))；② a=1：T=Θ(n·f(n))；③ a>1：T=Θ(f(n)·aⁿ/ᵇ)（指数级）。', 'info');
    setMetrics('0', 'T=aT(n-b)+f', '套公式');

    // 三个案例，公式分步代入
    const cases = [
        { rec: 'T(n)=T(n-1)+1', a: 1, b: 1, fk: 'Θ(1)', rule: '② a=1', res: 'Θ(n·1)=Θ(n)', note: '线性查找' },
        { rec: 'T(n)=T(n-1)+n', a: 1, b: 1, fk: 'Θ(n)', rule: '② a=1', res: 'Θ(n·n)=Θ(n²)', note: '插入排序最坏' },
        { rec: 'T(n)=2T(n-1)+1', a: 2, b: 1, fk: 'Θ(1)', rule: '③ a>1', res: 'Θ(2ⁿ)', note: '汉诺塔' }
    ];

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">
                公式：T(n)=a·T(n-b)+f(n)，f(n)=Θ(n^k)
            </div>
            <div style="display:flex;justify-content:center;gap:18px;font-family:var(--mono);font-size:12px;margin-bottom:10px;flex-wrap:wrap">
                <span>a&lt;1 → Θ(f(n))</span><span>a=1 → Θ(n·f(n))</span><span>a&gt;1 → Θ(f·a^(n/b))</span>
            </div>
            <div id="s7-md-cases" style="max-width:560px;margin:0 auto;display:flex;flex-direction:column;gap:8px"></div>
            <div id="s7-md-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐个套用主定理...</div>
        </div>
    `);

    const tl = s7Timeline();
    cases.forEach((cs, i) => {
        tl.add(1000, () => {
            if ($('s7-md-cases')) {
                const div = document.createElement('div');
                div.className = 'data-in';
                div.id = 's7-md-case-' + i;
                div.style.cssText = 'padding:8px 12px;border-left:3px solid var(--blue);background:rgba(0,229,255,.08);border-radius:0 6px 6px 0;font-size:12px';
                div.innerHTML = `<span style="font-family:var(--mono);color:var(--blue)">${cs.rec}</span>
                    <span style="color:var(--text-dim)"> → a=${cs.a}, b=${cs.b}, f=${cs.fk} → 命中${cs.rule} → </span>
                    <b style="color:var(--green);font-family:var(--mono)">${cs.res}</b>
                    <span style="color:var(--text-muted)"> （${cs.note}）</span>`;
                $('s7-md-cases').appendChild(div);
            }
            explain(`案例 ${i + 1}：${cs.rec}，识别 a=${cs.a}、f=${cs.fk}，命中规则${cs.rule}，得 ${cs.res}（${cs.note}）。`, 'info');
            codeHL([4, 4, 5][i]);
            s7Status('s7-md-status', `${cs.rec} ⇒ ${cs.res}`);
            setMetrics(String(i + 1), `a=${cs.a}`);
        });
    });
    tl.add(900, () => {
        if ($('s7-md-case-2')) {
            $('s7-md-case-2').style.borderLeftColor = 'var(--red)';
            $('s7-md-case-2').style.background = 'rgba(239,68,68,.12)';
        }
        explain('关键洞察：只要 a>1（每层调用次数翻倍），无论 f(n) 多小都会被指数 aⁿ 主导——这正是朴素汉诺塔/朴素斐波那契慢的根源。', 'warn');
        codeHL([5, 10]);
        s7Status('s7-md-status', 'a>1 ⇒ 指数级，必须用 DP 优化');
    });
    tl.add(800, () => {
        explain('✓ 递减型主定理：先认出 a、b、f(n)=Θ(n^k)，再按 a 与 1 的大小直接套阶，无需展开求和。', 'success');
        codeHL([1, 2]);
        s7Status('s7-md-status', '✓ 按 a 与 1 比较即可一眼定阶');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 4. 分治型递推求解（recurrenceDividing） ==================== */
Simulators.recurrenceDividing = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 分治型递推求解 =====', 'info');
    explain('分治型 T(n)=a·T(n/b)+f(n)：每次把规模缩小为 1/b。用「递归树」看每层总代价随深度怎么变化。', 'info');
    explain('本例取归并排序 T(n)=2T(n/2)+n：每层都把 n 个元素合并一遍。', 'info');
    setMetrics('0', 'T(n)=2T(n/2)+n', '画递归树');

    // 递归树：3 层（n / n/2 / n/4），每层标本层总代价
    const nodes = {
        r: { x: 230, y: 40, box: true, bw: 64, label: 'n' },
        a: { x: 130, y: 130, box: true, bw: 64, label: 'n/2' },
        b: { x: 330, y: 130, box: true, bw: 64, label: 'n/2' },
        a1: { x: 70, y: 220, box: true, bw: 52, label: 'n/4' },
        a2: { x: 190, y: 220, box: true, bw: 52, label: 'n/4' },
        b1: { x: 290, y: 220, box: true, bw: 52, label: 'n/4' },
        b2: { x: 400, y: 220, box: true, bw: 52, label: 'n/4' }
    };
    const edges = [
        { a: 'r', b: 'a' }, { a: 'r', b: 'b' },
        { a: 'a', b: 'a1' }, { a: 'a', b: 'a2' }, { a: 'b', b: 'b1' }, { a: 'b', b: 'b2' }
    ];

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">归并排序递归树：节点规模逐层减半，子问题数翻倍</div>
            <div style="display:flex;gap:14px;justify-content:center;align-items:flex-start;flex-wrap:wrap">
                ${s7NetHTML('s7-rv', nodes, edges, { width: 470, height: 260 })}
                <div style="min-width:180px">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">每层总代价</div>
                    <div id="s7-rv-levels" style="font-family:var(--mono);font-size:12px;line-height:1.9"></div>
                </div>
            </div>
            <div id="s7-rv-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐层统计代价...</div>
        </div>
    `);

    const layers = [
        { ids: ['r'], txt: '第 0 层：1 个规模 n 的合并 = n', total: 'n' },
        { ids: ['a', 'b'], txt: '第 1 层：2 个 n/2 的合并 = 2·(n/2) = n', total: 'n' },
        { ids: ['a1', 'a2', 'b1', 'b2'], txt: '第 2 层：4 个 n/4 的合并 = 4·(n/4) = n', total: 'n' }
    ];
    const tl = s7Timeline();
    layers.forEach((L, i) => {
        tl.add(950, () => {
            L.ids.forEach(id => s7NodeState('s7-rv', id, 'active'));
            edges.forEach(e => { if (L.ids.indexOf(e.b) >= 0) s7EdgeColor('s7-rv', e.a, e.b, 'var(--blue)', 3); });
            if ($('s7-rv-levels')) $('s7-rv-levels').innerHTML += `<div style="color:var(--blue)">${L.txt}</div>`;
            explain(L.txt + '。每层总代价都是 n。', 'info');
            codeHL([3, 4, 5][i]);
            s7Status('s7-rv-status', `第 ${i} 层总代价 = ${L.total}`);
            setMetrics(String(i + 1), '每层 = n');
        });
    });
    tl.add(950, () => {
        Object.keys(nodes).forEach(id => s7NodeState('s7-rv', id, 'done'));
        if ($('s7-rv-levels')) $('s7-rv-levels').innerHTML += `<div style="color:var(--green);margin-top:6px">共 log₂n 层 × n = n·log₂n</div>`;
        explain('树高 = log₂n（每次减半到 1）。每层代价都是 n，所以总代价 = n × log₂n。', 'info');
        codeHL([6, 7]);
        s7Status('s7-rv-status', 'T(n) = 层数(log₂n) × 每层(n) = Θ(n log n)');
        setMetrics(String(layers.length + 1), 'Θ(n log n)', 'Θ(n log n)');
    });
    tl.add(800, () => {
        explain('✓ 分治型用递归树最直观：层数=log_b n，再看每层代价之和。T(n)=2T(n/2)+n ⇒ Θ(n log n)。', 'success');
        codeHL([7, 9]);
        s7Status('s7-rv-status', '✓ 归并排序 T(n)=2T(n/2)+n ⇒ Θ(n log n)');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 5. 分治型主定理（masterDividing） ==================== */
Simulators.masterDividing = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 分治型主定理 =====', 'info');
    explain('分治主定理：T(n)=a·T(n/b)+f(n)。比较「分裂代价 n^(log_b a)」与「合并代价 f(n)」谁主导。', 'info');
    explain('三种情形：f 较小→Θ(n^log_b a)；同阶→乘 log n；f 较大→Θ(f(n))。', 'info');
    setMetrics('0', 'T=aT(n/b)+f', 'n^(log_b a) vs f');

    const cases = [
        { rec: 'T(n)=2T(n/2)+n', a: 2, b: 2, crit: 'n^(log₂2)=n¹', f: 'n', cmp: 'f 与 n¹ 同阶', res: 'Θ(n log n)', note: '归并排序' },
        { rec: 'T(n)=2T(n/2)+1', a: 2, b: 2, crit: 'n^(log₂2)=n¹', f: '1', cmp: 'f 比 n¹ 小', res: 'Θ(n)', note: '二叉树遍历' },
        { rec: 'T(n)=T(n/2)+1', a: 1, b: 2, crit: 'n^(log₂1)=n⁰=1', f: '1', cmp: 'f 与 1 同阶', res: 'Θ(log n)', note: '二分查找' },
        { rec: 'T(n)=4T(n/2)+n', a: 4, b: 2, crit: 'n^(log₂4)=n²', f: 'n', cmp: 'f 比 n² 小', res: 'Θ(n²)', note: '朴素矩阵乘' }
    ];

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:8px">
                临界量 <span style="font-family:var(--mono);color:var(--purple)">n^(log_b a)</span> 与合并代价 <span style="font-family:var(--mono);color:var(--yellow)">f(n)</span> 比较
            </div>
            <div id="s7-mv-cases" style="max-width:580px;margin:0 auto;display:flex;flex-direction:column;gap:7px"></div>
            <div id="s7-mv-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐个定阶...</div>
        </div>
    `);

    const tl = s7Timeline();
    cases.forEach((cs, i) => {
        tl.add(1050, () => {
            if ($('s7-mv-cases')) {
                const div = document.createElement('div');
                div.className = 'data-in';
                div.style.cssText = 'padding:8px 12px;border-left:3px solid var(--purple);background:rgba(168,85,247,.10);border-radius:0 6px 6px 0;font-size:12px';
                div.innerHTML = `<span style="font-family:var(--mono);color:var(--blue)">${cs.rec}</span><br>
                    <span style="color:var(--text-dim)">临界 ${cs.crit}，f=${cs.f}，${cs.cmp} → </span>
                    <b style="color:var(--green);font-family:var(--mono)">${cs.res}</b>
                    <span style="color:var(--text-muted)"> （${cs.note}）</span>`;
                $('s7-mv-cases').appendChild(div);
            }
            explain(`${cs.rec}：a=${cs.a},b=${cs.b} → 临界量 ${cs.crit}；合并 f=${cs.f}，${cs.cmp}，故 T=${cs.res}（${cs.note}）。`, 'info');
            codeHL([4, 3, 4, 3][i]);
            s7Status('s7-mv-status', `${cs.rec} ⇒ ${cs.res}`);
            setMetrics(String(i + 1), `临界 ${cs.crit}`);
        });
    });
    tl.add(900, () => {
        explain('要点：先算 log_b a 得到临界多项式次数，再和 f(n) 的次数比大小——大的那个主导，相等则多乘一个 log n。', 'info');
        codeHL([2, 4]);
        s7Status('s7-mv-status', '比较 n^(log_b a) 与 f(n) 的阶');
    });
    tl.add(800, () => {
        explain('✓ 分治主定理把分治复杂度变成「比次数」的填空题：归并 n log n、二分 log n、朴素矩阵乘 n²。', 'success');
        codeHL([6, 7]);
        s7Status('s7-mv-status', '✓ 一眼定阶：比较临界量与合并代价');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 6. 渐进记号（asymptoticNotation） ==================== */
Simulators.asymptoticNotation = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 渐进记号 =====', 'info');
    explain('渐进记号描述 n→∞ 时运行时间的增长趋势：O 是上界（不超过）、Ω 是下界（不低于）、Θ 是紧界（夹在中间）。', 'info');
    setMetrics('n', '增长对比', 'O / Ω / Θ');

    // 用横向增长条对比常见复杂度在不同 n 下的增长
    const funcs = [
        { name: '1', f: n => 1, color: 'var(--green)' },
        { name: 'log n', f: n => Math.log2(n), color: 'var(--blue)' },
        { name: 'n', f: n => n, color: 'var(--yellow)' },
        { name: 'n log n', f: n => n * Math.log2(n), color: 'var(--purple)' },
        { name: 'n²', f: n => n * n, color: 'var(--pink)' },
        { name: '2ⁿ', f: n => Math.pow(2, n), color: 'var(--red)' }
    ];

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">
                常见增长阶对比（条长 = 相对运算量，对数刻度）
            </div>
            <div style="text-align:center;font-size:12px;margin-bottom:10px">输入规模 n = <b id="s7-an-n" style="color:var(--blue);font-family:var(--mono)">4</b></div>
            <div id="s7-an-bars" style="max-width:520px;margin:0 auto"></div>
            <div id="s7-an-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">观察增长速度差异...</div>
        </div>
    `);

    const ns = [4, 8, 16, 32];
    const tl = s7Timeline();
    ns.forEach((n, i) => {
        tl.add(1000, () => {
            if ($('s7-an-n')) $('s7-an-n').textContent = n;
            const vals = funcs.map(fn => Math.log2(fn.f(n) + 1)); // 对数刻度避免 2^n 爆条
            const max = Math.max.apply(null, vals);
            if ($('s7-an-bars')) {
                $('s7-an-bars').innerHTML = funcs.map((fn, k) =>
                    s7BarRow(fn.name, vals[k], max, fn.color, Math.round(fn.f(n)))
                ).join('');
            }
            explain(`n=${n}：常数/对数几乎不动；n² 与 2ⁿ 迅速拉开——2ⁿ 在 n=${n} 已是 ${Math.round(funcs[5].f(n))}。`, i === ns.length - 1 ? 'warn' : 'info');
            codeHL(9);
            s7Status('s7-an-status', `n=${n}：2ⁿ=${Math.round(funcs[5].f(n))}，n²=${n * n}，n log n=${Math.round(n * Math.log2(n))}`);
            setMetrics(String(n), '6 种阶对比');
        });
    });
    tl.add(950, () => {
        explain('三种记号的角色：O(g) 给「最坏不超过」的承诺；Ω(g) 给「至少要这么多」的下限；Θ(g) 表示上下界同阶、增长被夹紧。', 'info');
        codeHL([2, 3, 4]);
        s7Status('s7-an-status', 'O=上界 ｜ Ω=下界 ｜ Θ=紧界');
    });
    tl.add(800, () => {
        explain('✓ 例：插入排序是 O(n²) 且 Ω(n)（已有序时），不能写 Θ；归并排序恒为 Θ(n log n)。记号要选得「贴」。', 'success');
        codeHL([10, 12]);
        s7Status('s7-an-status', '✓ 用 O/Ω/Θ 严谨刻画增长阶');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 7. 最好与最坏情况分析（bestWorstCase） ==================== */
Simulators.bestWorstCase = function(mod) {
    const { $, explain, State } = Utils;
    const target = 7;

    explain('===== 最好与最坏情况分析 =====', 'info');
    explain('同一算法在不同输入下耗时不同。以线性查找 find(7) 为例：目标位置决定比较次数。', 'info');
    explain('最好情况：目标在第 1 个位置，1 次命中 → O(1)；最坏情况：目标在末尾或不存在 → n 次 → O(n)。', 'info');
    setMetrics('0', '比较次数', '最好/最坏');

    const best = [7, 3, 9, 1, 5, 8, 2, 4];   // 目标在开头
    const worst = [3, 9, 1, 5, 8, 2, 4, 7];  // 目标在末尾

    viz(`
        <div style="padding:14px">
            <div style="margin-bottom:14px">
                <div style="font-size:12px;color:var(--green);margin-bottom:6px">最好情况：find(${target}) — 目标在最前</div>
                ${arrayCells('s7-bw-best', best)}
            </div>
            <div>
                <div style="font-size:12px;color:var(--red);margin-bottom:6px">最坏情况：find(${target}) — 目标在最后</div>
                ${arrayCells('s7-bw-worst', worst)}
            </div>
            <div id="s7-bw-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">对比两种输入的扫描过程...</div>
        </div>
    `);

    const tl = s7Timeline();
    // 最好情况：第 1 格命中
    tl.add(700, () => {
        cellState('s7-bw-best', 0, 'compare');
        explain('最好：比较第 1 个元素 = 7，立即命中。比较次数 = 1。', 'info');
        codeHL(8);
        s7Status('s7-bw-status', '最好情况：1 次比较即命中 → O(1)');
        setMetrics('1', '最好 = 1 次');
    });
    tl.add(600, () => {
        cellState('s7-bw-best', 0, 'select');
    });
    // 最坏情况：逐格扫描到末尾
    worst.forEach((v, i) => {
        tl.add(550, () => {
            if (i > 0) cellState('s7-bw-worst', i - 1, 'mute');
            cellState('s7-bw-worst', i, v === target ? 'select' : 'compare');
            explain(`最坏：比较第 ${i + 1} 个元素 = ${v}${v === target ? '，命中！' : '，不是目标，继续'}。`, v === target ? 'info' : 'warn');
            codeHL(v === target ? 5 : [4, 5]);
            s7Status('s7-bw-status', `最坏情况：已比较 ${i + 1} 次` + (v === target ? '（命中）' : ''));
            setMetrics(String(i + 1), `最坏 = ${i + 1} 次`);
        });
    });
    tl.add(800, () => {
        explain('平均情况：目标等概率出现在任意位置，期望比较 (1+2+…+n)/n=(n+1)/2 次，仍是 Θ(n)。', 'info');
        codeHL([9, 10]);
        s7Status('s7-bw-status', `最好 O(1) ｜ 平均 (n+1)/2 ｜ 最坏 O(n)=${worst.length} 次`);
    });
    tl.add(800, () => {
        explain('✓ 完整评估算法要给出最好/平均/最坏三档；工程上常以「最坏情况」做保证，以「平均情况」估期望性能。', 'success');
        codeHL(11);
        s7Status('s7-bw-status', '✓ 同一算法：最好 O(1)、最坏 O(n)');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 8. 分治法（divideConquer） ==================== */
Simulators.divideConquer = function(mod) {
    const { $, explain, State } = Utils;
    const arr = [38, 27, 43, 3];

    explain('===== 分治法 =====', 'info');
    explain('分治三步：① 分解（把问题拆成同构子问题）② 解决（递归处理子问题）③ 合并（把子解拼成原解）。', 'info');
    explain(`以归并排序 [${arr.join(', ')}] 为例：不断对半拆分到单元素，再两两有序合并。`, 'info');
    setMetrics('0', '分→治→合', '问题拆分树');

    // 问题拆分树：3 层
    const nodes = {
        r: { x: 220, y: 36, box: true, bw: 110, label: '38 27 43 3' },
        l: { x: 120, y: 118, box: true, bw: 66, label: '38 27' },
        rr: { x: 320, y: 118, box: true, bw: 66, label: '43 3' },
        ll: { x: 70, y: 198, box: true, bw: 40, label: '38' },
        lr: { x: 170, y: 198, box: true, bw: 40, label: '27' },
        rl: { x: 270, y: 198, box: true, bw: 40, label: '43' },
        rrn: { x: 370, y: 198, box: true, bw: 40, label: '3' }
    };
    const edges = [
        { a: 'r', b: 'l' }, { a: 'r', b: 'rr' },
        { a: 'l', b: 'll' }, { a: 'l', b: 'lr' }, { a: 'rr', b: 'rl' }, { a: 'rr', b: 'rrn' }
    ];

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">问题拆分树：向下「分」，向上「合」</div>
            ${s7NetHTML('s7-dc', nodes, edges, { width: 440, height: 240 })}
            <div id="s7-dc-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">开始分解...</div>
        </div>
    `);

    const tl = s7Timeline();
    // 分解阶段（自顶向下，蓝）
    [['r'], ['l', 'rr'], ['ll', 'lr', 'rl', 'rrn']].forEach((ids, lvl) => {
        tl.add(800, () => {
            ids.forEach(id => s7NodeState('s7-dc', id, 'active'));
            edges.forEach(e => { if (ids.indexOf(e.b) >= 0) s7EdgeColor('s7-dc', e.a, e.b, 'var(--blue)', 3); });
            explain(`【分】第 ${lvl} 层拆分：把每个子数组对半分，直到长度为 1（天然有序）。`, 'info');
            codeHL([15, 16]);
            s7Status('s7-dc-status', `分解到第 ${lvl} 层`);
            setMetrics(String(lvl + 1), '分解中');
        });
    });
    // 合并阶段（自底向上，绿），更新标签为有序结果
    const mergeSteps = [
        { ids: ['ll', 'lr'], parent: 'l', label: '27 38' },
        { ids: ['rl', 'rrn'], parent: 'rr', label: '3 43' },
        { ids: ['l', 'rr'], parent: 'r', label: '3 27 38 43' }
    ];
    mergeSteps.forEach((m, i) => {
        tl.add(950, () => {
            m.ids.forEach(id => s7NodeState('s7-dc', id, 'src'));
            s7NodeState('s7-dc', m.parent, 'select');
            s7NodeLabel('s7-dc', m.parent, m.label);
            m.ids.forEach(id => s7EdgeColor('s7-dc', m.parent, id, 'var(--green)', 3));
            explain(`【合】把 [${m.ids.map(id => nodes[id].label).join('] 和 [')}] 有序合并 → [${m.label}]。`, 'info');
            codeHL([9, 10]);
            s7Status('s7-dc-status', `合并 → ${m.label}`);
            setMetrics(String(4 + i), '合并中');
        });
    });
    tl.add(850, () => {
        s7NodeState('s7-dc', 'r', 'done');
        explain('✓ 分治法 = 递归地「分→治→合」。归并/快排/二分查找/Strassen 矩阵乘都属此类，复杂度由主定理求解。', 'success');
        codeHL([17, 18, 19]);
        s7Status('s7-dc-status', '✓ 排序完成：3 27 38 43');
        setMetrics('7', '完成', 'O(n log n)');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 9. 贪心法与分数背包（greedyKnapsack） ==================== */
Simulators.greedyKnapsack = function(mod) {
    const { $, explain, State } = Utils;
    const cap = 15;
    // 物品：价值/重量，先算单位价值再排序
    let items = [
        { name: 'A', v: 24, w: 12 },
        { name: 'B', v: 25, w: 10 },
        { name: 'C', v: 18, w: 6 },
        { name: 'D', v: 20, w: 8 }
    ];
    items.forEach(it => it.r = it.v / it.w);
    items.sort((a, b) => b.r - a.r); // 按单位价值降序

    explain('===== 贪心法与分数背包 =====', 'info');
    explain('贪心法每步都选「当前看起来最优」的选择，不回头。分数背包允许切割物品，可用贪心得到最优解。', 'info');
    explain(`策略：算每件物品单位价值 v/w，从高到低装入；最后一件装不下就按比例切割填满背包（容量 ${cap}）。`, 'info');
    setMetrics('0', `容量 ${cap}`, '按 v/w 贪心');

    const rowHtml = items.map((it, i) =>
        `<tr id="s7-gk-row-${i}">
            <td style="padding:5px 10px;font-family:var(--mono)">${it.name}</td>
            <td style="padding:5px 10px;text-align:right">${it.v}</td>
            <td style="padding:5px 10px;text-align:right">${it.w}</td>
            <td style="padding:5px 10px;text-align:right;color:var(--yellow)">${it.r.toFixed(2)}</td>
            <td id="s7-gk-take-${i}" style="padding:5px 10px;text-align:center;color:var(--text-muted)">—</td>
        </tr>`
    ).join('');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:8px">已按单位价值 v/w 降序排列，逐个装入</div>
            <table style="margin:0 auto;border-collapse:collapse;font-size:12px">
                <thead><tr style="color:var(--text-dim);border-bottom:1px solid var(--border)">
                    <th style="padding:5px 10px">物品</th><th style="padding:5px 10px">价值</th><th style="padding:5px 10px">重量</th><th style="padding:5px 10px">v/w</th><th style="padding:5px 10px">装入</th>
                </tr></thead><tbody>${rowHtml}</tbody>
            </table>
            <div style="margin-top:12px;text-align:center">
                <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">背包占用</div>
                <div style="width:300px;height:26px;margin:0 auto;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;overflow:hidden">
                    <div id="s7-gk-fill" style="width:0%;height:100%;background:linear-gradient(90deg,var(--green),var(--blue));transition:width .5s"></div>
                </div>
                <div id="s7-gk-meter" style="font-family:var(--mono);font-size:12px;margin-top:4px;color:var(--blue)">0 / ${cap}</div>
            </div>
            <div id="s7-gk-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">按单位价值依次装入...</div>
        </div>
    `);

    const tl = s7Timeline();
    let used = 0, profit = 0, done = false;
    items.forEach((it, i) => {
        tl.add(1000, () => {
            if (done) {
                if ($('s7-gk-take-' + i)) { $('s7-gk-take-' + i).textContent = '0（已满）'; $('s7-gk-take-' + i).style.color = 'var(--text-muted)'; }
                if ($('s7-gk-row-' + i)) $('s7-gk-row-' + i).style.opacity = '.45';
                explain(`物品 ${it.name}：背包已满，跳过。`, 'warn');
                codeHL(14);
                return;
            }
            if ($('s7-gk-row-' + i)) $('s7-gk-row-' + i).style.background = 'rgba(0,229,255,.10)';
            if (used + it.w <= cap) {
                used += it.w; profit += it.v;
                if ($('s7-gk-take-' + i)) { $('s7-gk-take-' + i).textContent = '✔ 整件'; $('s7-gk-take-' + i).style.color = 'var(--green)'; }
                explain(`装入 ${it.name}（整件）：重量 +${it.w}，价值 +${it.v}。当前占用 ${used}/${cap}，累计价值 ${profit}。`, 'info');
                codeHL([15, 16, 17]);
            } else {
                const remain = cap - used;
                const frac = remain / it.w;
                const gain = +(it.v * frac).toFixed(2);
                profit += gain; used = cap; done = true;
                if ($('s7-gk-take-' + i)) { $('s7-gk-take-' + i).textContent = (frac * 100).toFixed(0) + '%'; $('s7-gk-take-' + i).style.color = 'var(--yellow)'; }
                explain(`装入 ${it.name}（切割 ${(frac * 100).toFixed(0)}%）：只剩 ${remain} 空间，按比例取价值 +${gain}。背包恰好填满。`, 'warn');
                codeHL([18, 19, 20]);
            }
            if ($('s7-gk-fill')) $('s7-gk-fill').style.width = Math.round(used / cap * 100) + '%';
            if ($('s7-gk-meter')) $('s7-gk-meter').textContent = `${used} / ${cap}`;
            s7Status('s7-gk-status', `占用 ${used}/${cap}，累计价值 ${profit.toFixed(2)}`);
            setMetrics(String(i + 1), `价值 ${profit.toFixed(2)}`);
        });
    });
    tl.add(900, () => {
        explain(`✓ 分数背包贪心最优：总价值 = ${profit.toFixed(2)}。关键是「单位价值最高优先」+「可切割」。注意 0/1 背包不可切割，贪心会失效，必须用 DP。`, 'success');
        codeHL(23);
        s7Status('s7-gk-status', `✓ 分数背包最优价值 = ${profit.toFixed(2)}`);
        setMetrics(String(items.length + 1), `价值 ${profit.toFixed(2)}`, 'O(n log n)');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 10. 最小生成树（mst，Kruskal） ==================== */
Simulators.mst = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 最小生成树（Kruskal） =====', 'info');
    explain('MST：用最小总权连通所有顶点且不成环。Kruskal 贪心：把所有边按权升序排，逐条尝试，不构成环就选。', 'info');
    explain('用并查集判环：两端点若已在同一集合，加这条边就会成环 → 丢弃。', 'info');
    setMetrics('0', '已选 0 条边', 'Kruskal 贪心');

    // 5 个顶点的图
    const nodes = {
        0: { x: 90, y: 60, label: '0' }, 1: { x: 360, y: 60, label: '1' },
        2: { x: 60, y: 220, label: '2' }, 3: { x: 230, y: 250, label: '3' }, 4: { x: 390, y: 220, label: '4' }
    };
    const edges = [
        { a: 0, b: 1, w: 6 }, { a: 0, b: 2, w: 1 }, { a: 0, b: 3, w: 5 },
        { a: 1, b: 3, w: 8 }, { a: 1, b: 4, w: 3 }, { a: 2, b: 3, w: 4 },
        { a: 3, b: 4, w: 2 }
    ];
    const sorted = edges.slice().sort((x, y) => x.w - y.w);

    viz(`
        <div style="padding:10px">
            <div style="display:flex;gap:14px;justify-content:center;align-items:flex-start;flex-wrap:wrap">
                ${s7NetHTML('s7-mst', nodes, edges, { width: 450, height: 300 })}
                <div style="min-width:170px">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">边按权升序（贪心顺序）</div>
                    <div id="s7-mst-list" style="font-family:var(--mono);font-size:12px;line-height:1.9"></div>
                </div>
            </div>
            <div id="s7-mst-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">按边权从小到大选边...</div>
        </div>
    `);

    // 并查集
    const parent = [0, 1, 2, 3, 4];
    const find = x => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };

    const tl = s7Timeline();
    tl.add(700, () => {
        if ($('s7-mst-list')) {
            $('s7-mst-list').innerHTML = sorted.map((e, i) =>
                `<div id="s7-mst-li-${i}" style="color:var(--text-dim)">${e.a}-${e.b}（${e.w}）</div>`).join('');
        }
        explain(`边按权排序：${sorted.map(e => `${e.a}-${e.b}(${e.w})`).join(', ')}。从最小权 ${sorted[0].w} 开始。`, 'info');
        codeHL([13, 14, 15]);
        s7Status('s7-mst-status', '边已排序，开始贪心选边');
    });

    let total = 0, picked = 0;
    sorted.forEach((e, i) => {
        tl.add(950, () => {
            s7EdgeColor('s7-mst', e.a, e.b, 'var(--yellow)', 4);
            if ($('s7-mst-li-' + i)) $('s7-mst-li-' + i).style.color = 'var(--yellow)';
            const ra = find(e.a), rb = find(e.b);
            if (ra !== rb) {
                parent[ra] = rb; total += e.w; picked++;
                s7EdgeColor('s7-mst', e.a, e.b, 'var(--green)', 5);
                s7NodeState('s7-mst', e.a, 'select');
                s7NodeState('s7-mst', e.b, 'select');
                if ($('s7-mst-li-' + i)) $('s7-mst-li-' + i).style.color = 'var(--green)';
                explain(`选边 ${e.a}-${e.b}（权 ${e.w}）：两端不同集合，加入不成环 ✔。已选 ${picked} 条，权和 ${total}。`, 'info');
                codeHL([19, 20, 21, 22]);
                s7Status('s7-mst-status', `选 ${e.a}-${e.b}(${e.w})，权和=${total}`);
            } else {
                s7EdgeColor('s7-mst', e.a, e.b, 'var(--red)', 2);
                if ($('s7-mst-li-' + i)) { $('s7-mst-li-' + i).style.color = 'var(--red)'; $('s7-mst-li-' + i).style.textDecoration = 'line-through'; }
                explain(`边 ${e.a}-${e.b}（权 ${e.w}）：两端已在同一集合，加入会成环 ✘，丢弃。`, 'warn');
                codeHL([18, 19]);
                s7Status('s7-mst-status', `丢弃 ${e.a}-${e.b}(${e.w})：会成环`);
            }
            setMetrics(String(i + 1), `已选 ${picked} 条`);
        });
    });
    tl.add(900, () => {
        Object.keys(nodes).forEach(id => s7NodeState('s7-mst', id, 'done'));
        explain(`✓ MST 完成：选 ${picked} 条边（=顶点数-1），最小总权 = ${total}。Kruskal 贪心 + 并查集判环，O(E log E)。`, 'success');
        codeHL(25);
        s7Status('s7-mst-status', `✓ 最小生成树总权 = ${total}`);
        setMetrics(String(sorted.length + 1), `总权 ${total}`, 'O(E log E)');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 11. Dijkstra 最短路（dijkstra） ==================== */
Simulators.dijkstra = function(mod) {
    const { $, explain, State } = Utils;
    const INF = Infinity;

    explain('===== Dijkstra 最短路 =====', 'info');
    explain('单源最短路（非负权）。贪心：每轮从「未确定」顶点中选距离最小者确定，再用它松弛邻居的距离。', 'info');
    explain('松弛：若 dist[u]+w(u,v) < dist[v]，就更新 dist[v]。源点 0 距离 0，其余 ∞。', 'info');
    setMetrics('0', 'dist[0]=0', '贪心松弛');

    const nodes = {
        0: { x: 70, y: 150, label: '0' }, 1: { x: 200, y: 60, label: '1' },
        2: { x: 200, y: 240, label: '2' }, 3: { x: 340, y: 110, label: '3' }, 4: { x: 400, y: 230, label: '4' }
    };
    const edges = [
        { a: 0, b: 1, w: 4 }, { a: 0, b: 2, w: 1 }, { a: 2, b: 1, w: 2 },
        { a: 1, b: 3, w: 1 }, { a: 2, b: 3, w: 5 }, { a: 3, b: 4, w: 3 }, { a: 2, b: 4, w: 8 }
    ];
    // 邻接（有向，从 a 到 b；这里当无向用）
    const adj = {};
    Object.keys(nodes).forEach(k => adj[k] = []);
    edges.forEach(e => { adj[e.a].push({ to: e.b, w: e.w }); adj[e.b].push({ to: e.a, w: e.w }); });

    const V = 5;
    const distRow = (d, done, cur) => {
        let cells = '';
        for (let i = 0; i < V; i++) {
            const st = i === cur ? 'active' : done[i] ? 'select' : 'default';
            const c = S7_STATE[st];
            cells += `<td id="s7-dij-d-${i}" style="border:1px solid var(--border);border-radius:5px;width:46px;height:30px;text-align:center;font-family:var(--mono);font-size:13px;background:${c.bg};color:${c.fg};transition:all .25s">${d[i] === INF ? '∞' : d[i]}</td>`;
        }
        return cells;
    };

    viz(`
        <div style="padding:10px">
            <div style="display:flex;gap:14px;justify-content:center;align-items:flex-start;flex-wrap:wrap">
                ${s7NetHTML('s7-dij', nodes, edges, { width: 460, height: 300 })}
                <div style="min-width:150px">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">距离表 dist[]</div>
                    <table style="border-collapse:separate;border-spacing:3px">
                        <tr>${[0, 1, 2, 3, 4].map(i => `<td style="font-size:10px;color:var(--purple);font-family:var(--mono);text-align:center">v${i}</td>`).join('')}</tr>
                        <tr id="s7-dij-row"></tr>
                    </table>
                </div>
            </div>
            <div id="s7-dij-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">初始化距离表...</div>
        </div>
    `);

    const dist = [0, INF, INF, INF, INF];
    const done = [false, false, false, false, false];
    const redraw = (cur) => { if ($('s7-dij-row')) $('s7-dij-row').innerHTML = distRow(dist, done, cur); };

    const tl = s7Timeline();
    tl.add(600, () => {
        redraw(-1);
        s7NodeState('s7-dij', 0, 'src');
        explain('初始化：dist[0]=0（源点），其余顶点 = ∞（暂不可达）。', 'info');
        codeHL([12, 13]);
        s7Status('s7-dij-status', 'dist = [0, ∞, ∞, ∞, ∞]');
    });

    // 主循环：每轮选最小未确定点
    for (let iter = 0; iter < V; iter++) {
        tl.add(1050, () => {
            // 选未确定中 dist 最小
            let u = -1, best = INF;
            for (let i = 0; i < V; i++) if (!done[i] && dist[i] < best) { best = dist[i]; u = i; }
            if (u === -1) { return; }
            done[u] = true;
            redraw(u);
            s7NodeState('s7-dij', u, 'select');
            explain(`第 ${iter + 1} 轮：未确定点中 dist 最小的是 v${u}（=${dist[u]}），确定它的最短距离。`, 'info');
            codeHL([15, 17]);
            // 松弛邻居
            let relaxed = [];
            adj[u].forEach(ed => {
                if (!done[ed.to] && dist[u] + ed.w < dist[ed.to]) {
                    dist[ed.to] = dist[u] + ed.w;
                    relaxed.push(`v${ed.to}=${dist[ed.to]}`);
                    s7EdgeColor('s7-dij', u, ed.to, 'var(--blue)', 4);
                    s7NodeState('s7-dij', ed.to, 'active');
                }
            });
            redraw(u);
            if (relaxed.length) { explain(`  用 v${u} 松弛邻居：更新 ${relaxed.join('、')}。`, 'warn'); codeHL([19, 20, 21]); }
            s7Status('s7-dij-status', `确定 v${u}=${dist[u]}` + (relaxed.length ? `，松弛 ${relaxed.join('、')}` : ''));
            setMetrics(String(iter + 1), `确定 v${u}`);
        });
    }
    tl.add(950, () => {
        for (let i = 0; i < V; i++) s7NodeState('s7-dij', i, 'done');
        explain(`✓ 从源点 0 到各点最短距离：[${dist.join(', ')}]。Dijkstra 每轮贪心选最近点并松弛，朴素实现 O(V²)，堆优化 O(E log V)。`, 'success');
        codeHL(24);
        s7Status('s7-dij-status', `✓ 最短距离 dist = [${dist.join(', ')}]`);
        setMetrics(String(V + 1), '全部确定', 'O(V²)');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 12. 最优合并模式（optimalMerge / 霍夫曼思想） ==================== */
Simulators.optimalMerge = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 最优合并模式 =====', 'info');
    explain('给定若干已排序文件，两两合并代价 = 两文件长度之和。如何安排合并顺序使总代价最小？', 'info');
    explain('贪心（霍夫曼思想）：每次取「当前最小的两个」合并，结果放回，重复到只剩一个。', 'info');
    setMetrics('0', '总代价 0', '每次合并最小两个');

    let files = [20, 30, 10, 5, 30];

    const renderHeap = (arr, hl) => {
        return arr.map((v, i) => {
            const st = hl && hl.indexOf(i) >= 0 ? 'src' : 'default';
            const c = S7_STATE[st];
            return `<div style="min-width:42px;text-align:center;padding:8px 6px;border:2px solid ${c.bd};border-radius:6px;background:${c.bg};color:${c.fg};font-family:var(--mono);font-size:14px;transition:all .25s">${v}</div>`;
        }).join('');
    };

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:8px">小顶堆：每次弹出两个最小文件合并</div>
            <div id="s7-om-heap" style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;min-height:48px"></div>
            <div style="text-align:center;margin-top:14px">
                <div style="font-size:11px;color:var(--text-dim)">累计合并代价</div>
                <div id="s7-om-cost" style="font-family:var(--mono);font-size:22px;color:var(--green)">0</div>
            </div>
            <div id="s7-om-log" style="margin-top:8px;max-width:420px;margin-left:auto;margin-right:auto;font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.7"></div>
            <div id="s7-om-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">每次取两个最小...</div>
        </div>
    `);

    const tl = s7Timeline();
    tl.add(600, () => {
        if ($('s7-om-heap')) $('s7-om-heap').innerHTML = renderHeap(files);
        explain(`初始文件长度：[${files.join(', ')}]。先放入小顶堆。`, 'info');
        codeHL(4);
        s7Status('s7-om-status', `待合并：[${files.join(', ')}]`);
    });

    let total = 0, round = 0;
    const steps = files.length - 1;
    for (let s = 0; s < steps; s++) {
        // 高亮两个最小
        tl.add(950, () => {
            files.sort((a, b) => a - b);
            if ($('s7-om-heap')) $('s7-om-heap').innerHTML = renderHeap(files, [0, 1]);
            explain(`第 ${round + 1} 次：取出最小两个 ${files[0]} 和 ${files[1]}。`, 'info');
            codeHL([7, 8, 11, 12]);
            s7Status('s7-om-status', `选最小两个：${files[0]} + ${files[1]}`);
        });
        // 合并
        tl.add(750, () => {
            const a = files.shift(), b = files.shift();
            const merged = a + b;
            total += merged; round++;
            files.push(merged);
            files.sort((x, y) => x - y);
            if ($('s7-om-heap')) $('s7-om-heap').innerHTML = renderHeap(files, [files.indexOf(merged)]);
            if ($('s7-om-cost')) $('s7-om-cost').textContent = total;
            if ($('s7-om-log')) $('s7-om-log').innerHTML += `<div>合并 ${a}+${b}=${merged}，本次代价 ${merged}，累计 ${total}</div>`;
            explain(`合并得 ${merged}，本次代价 +${merged}，放回堆。累计总代价 ${total}。`, 'warn');
            codeHL([14, 15, 16]);
            s7Status('s7-om-status', `合并 ${a}+${b}=${merged}，累计代价 ${total}`);
            setMetrics(String(round), `代价 ${total}`);
        });
    }
    tl.add(900, () => {
        if ($('s7-om-heap')) $('s7-om-heap').innerHTML = renderHeap(files, [0]);
        explain(`✓ 最优合并完成，最小总代价 = ${total}。先合并小文件能让小代价被反复累加得更少（与霍夫曼编码同理）。`, 'success');
        codeHL(18);
        s7Status('s7-om-status', `✓ 最优合并最小总代价 = ${total}`);
        setMetrics(String(round + 1), `总代价 ${total}`, 'O(n log n)');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 13. 动态规划入门（dpIntro / 斐波那契填表） ==================== */
Simulators.dpIntro = function(mod) {
    const { $, explain, State } = Utils;
    const N = 7;

    explain('===== 动态规划入门 =====', 'info');
    explain('DP 适用于「重叠子问题 + 最优子结构」。以斐波那契 F(n)=F(n-1)+F(n-2) 为例：朴素递归会重复计算同一子问题。', 'info');
    explain('DP 思路：自底向上「填表」，每个子问题只算一次，结果存表供后续直接查。', 'info');
    setMetrics('0', '填 dp[] 表', '重叠子问题');

    // 上半：重叠子问题树（朴素递归 F(5) 中 F(3)/F(2) 重复）
    const tnodes = {
        n5: { x: 200, y: 30, box: true, bw: 44, label: 'F5' },
        n4: { x: 110, y: 95, box: true, bw: 44, label: 'F4' },
        n3a: { x: 290, y: 95, box: true, bw: 44, label: 'F3' },
        n3b: { x: 50, y: 160, box: true, bw: 44, label: 'F3' },
        n2a: { x: 160, y: 160, box: true, bw: 44, label: 'F2' },
        n2b: { x: 250, y: 160, box: true, bw: 44, label: 'F2' },
        n2c: { x: 350, y: 160, box: true, bw: 44, label: 'F2' }
    };
    const tedges = [
        { a: 'n5', b: 'n4' }, { a: 'n5', b: 'n3a' },
        { a: 'n4', b: 'n3b' }, { a: 'n4', b: 'n2a' },
        { a: 'n3a', b: 'n2b' }, { a: 'n3a', b: 'n2c' }
    ];

    viz(`
        <div style="padding:10px">
            <div style="font-size:12px;color:var(--text-dim);text-align:center;margin-bottom:4px">① 朴素递归：F3、F2 被重复计算（重叠子问题）</div>
            ${s7NetHTML('s7-dp', tnodes, tedges, { width: 420, height: 195 })}
            <div style="font-size:12px;color:var(--text-dim);text-align:center;margin:10px 0 4px">② DP 填表：自底向上，每格只算一次</div>
            ${s7GridHTML('s7-dpt', { rows: 1, cols: N + 1, colLabels: Array.from({ length: N + 1 }, (_, i) => 'F' + i), corner: 'dp' })}
            <div id="s7-dp-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">先看重叠，再看填表...</div>
        </div>
    `);

    const tl = s7Timeline();
    // 高亮重复的 F3 / F2
    tl.add(800, () => {
        ['n3a', 'n3b'].forEach(id => s7NodeState('s7-dp', id, 'back'));
        explain('看朴素递归树：F3 出现 2 次、F2 出现 3 次——同一子问题被反复重算，导致 O(2ⁿ) 爆炸。', 'warn');
        codeHL([1, 2]);
        s7Status('s7-dp-status', 'F3 算了 2 次、F2 算了 3 次（重叠）');
    });
    tl.add(800, () => {
        ['n2a', 'n2b', 'n2c'].forEach(id => s7NodeState('s7-dp', id, 'back'));
        explain('解决办法：把每个 F(k) 的结果存进 dp 表，需要时直接查表，不再递归重算。', 'info');
        codeHL(5);
        s7Status('s7-dp-status', '把结果存表 → 每个子问题只算一次');
    });
    // 填表
    const dp = [0, 1];
    tl.add(700, () => {
        s7GridSet('s7-dpt', 0, 0, 0, 'select');
        s7GridSet('s7-dpt', 0, 1, 1, 'select');
        explain('基例：dp[0]=0，dp[1]=1。', 'info');
        codeHL(6);
        s7Status('s7-dp-status', 'dp[0]=0, dp[1]=1（基例）');
    });
    for (let k = 2; k <= N; k++) {
        tl.add(750, () => {
            s7GridState('s7-dpt', 0, k - 1, 'src');
            s7GridState('s7-dpt', 0, k - 2, 'src');
            dp[k] = dp[k - 1] + dp[k - 2];
            s7GridSet('s7-dpt', 0, k, dp[k], 'active');
            explain(`dp[${k}] = dp[${k - 1}] + dp[${k - 2}] = ${dp[k - 1]} + ${dp[k - 2]} = ${dp[k]}（来源：前两格）。`, 'info');
            codeHL([7, 8]);
            s7Status('s7-dp-status', `dp[${k}] = ${dp[k - 1]}+${dp[k - 2]} = ${dp[k]}`);
            setMetrics(String(k), `dp[${k}]=${dp[k]}`);
            State.setTimeout(() => { s7GridState('s7-dpt', 0, k - 1, 'select'); s7GridState('s7-dpt', 0, k - 2, 'select'); s7GridState('s7-dpt', 0, k, 'select'); }, spd(350));
        });
    }
    tl.add(850, () => {
        explain(`✓ DP 把指数级 O(2ⁿ) 降到线性 O(n)：F(${N})=${dp[N]}。这就是「记忆化/填表」消除重叠子问题的威力。`, 'success');
        codeHL([9, 11]);
        s7Status('s7-dp-status', `✓ F(${N}) = ${dp[N]}，复杂度 O(n)`);
        setMetrics(String(N + 1), `F(${N})=${dp[N]}`, 'O(n)');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 14. 0/1 背包（knapsack01 / DP 填表） ==================== */
Simulators.knapsack01 = function(mod) {
    const { $, explain, State } = Utils;
    // 课程经典示例：4 个物品，容量 5
    const wt = [0, 2, 3, 4, 5];   // 1..4 物品重量（0 占位）
    const val = [0, 3, 4, 5, 6];  // 1..4 物品价值
    const W = 5, n = 4;

    explain('===== 0/1 背包（DP 填表） =====', 'info');
    explain('每件物品「要或不要」（0/1），不可切割，贪心会失效，须用 DP。dp[i][w] = 前 i 件物品、容量 w 的最大价值。', 'info');
    explain('转移：放不下(wt[i]>w) 则 dp[i][w]=dp[i-1][w]（上方）；否则取 max(不拿=上方, 拿=dp[i-1][w-wt[i]]+val[i])。', 'info');
    setMetrics('0', 'dp[i][w]', `n=${n}, W=${W}`);

    const colLabels = Array.from({ length: W + 1 }, (_, w) => w);
    const rowLabels = ['∅', '物1(w2,v3)', '物2(w3,v4)', '物3(w4,v5)', '物4(w5,v6)'];

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:8px">行=考虑前 i 件物品，列=容量 w；逐格填最大价值</div>
            ${s7GridHTML('s7-ks', { rows: n + 1, cols: W + 1, rowLabels: rowLabels, colLabels: colLabels, corner: 'i\\w', cellW: 42, cellH: 30 })}
            <div id="s7-ks-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">初始化第 0 行/列为 0...</div>
        </div>
    `);

    const dp = [];
    for (let i = 0; i <= n; i++) dp.push(new Array(W + 1).fill(0));

    const tl = s7Timeline();
    tl.add(700, () => {
        for (let w = 0; w <= W; w++) s7GridSet('s7-ks', 0, w, 0, 'select');
        for (let i = 0; i <= n; i++) s7GridSet('s7-ks', i, 0, 0, 'select');
        explain('边界：没有物品(i=0) 或容量为 0(w=0) 时最大价值都是 0，填满第 0 行与第 0 列。', 'info');
        codeHL(5);
        s7Status('s7-ks-status', '第 0 行、第 0 列 = 0');
    });

    for (let i = 1; i <= n; i++) {
        for (let w = 1; w <= W; w++) {
            tl.add(620, () => {
                s7GridState('s7-ks', i, w, 'active');
                s7GridState('s7-ks', i - 1, w, 'src'); // 上方=不拿
                let take = false, fromLeftDiag = false;
                if (wt[i] > w) {
                    dp[i][w] = dp[i - 1][w];
                    explain(`dp[${i}][${w}]：物${i}(重${wt[i]})放不下容量 ${w}，只能不拿 = 上方 dp[${i - 1}][${w}]=${dp[i][w]}。`, 'info');
                    codeHL(8);
                } else {
                    const notTake = dp[i - 1][w];
                    const takeVal = dp[i - 1][w - wt[i]] + val[i];
                    s7GridState('s7-ks', i - 1, w - wt[i], 'compare'); // 对角来源
                    if (takeVal > notTake) { dp[i][w] = takeVal; take = true; fromLeftDiag = true; }
                    else dp[i][w] = notTake;
                    explain(`dp[${i}][${w}] = max(不拿 ${notTake}, 拿物${i} ${val[i]}+dp[${i - 1}][${w - wt[i]}]=${takeVal}) = ${dp[i][w]}${take ? '（选择拿）' : '（选择不拿）'}。`, take ? 'warn' : 'info');
                    codeHL([10, 11]);
                }
                s7GridSet('s7-ks', i, w, dp[i][w], 'active');
                s7Status('s7-ks-status', `dp[${i}][${w}] = ${dp[i][w]}`);
                setMetrics(`${(i - 1) * W + w}`, `dp[${i}][${w}]=${dp[i][w]}`);
                State.setTimeout(() => {
                    s7GridState('s7-ks', i - 1, w, dp[i - 1][w] === undefined ? 'default' : 'select');
                    if (!fromLeftDiag && wt[i] <= w) s7GridState('s7-ks', i - 1, w - wt[i], 'select');
                    else if (wt[i] <= w) s7GridState('s7-ks', i - 1, w - wt[i], 'select');
                }, spd(330));
            });
        }
    }
    tl.add(800, () => {
        // 高亮最终答案
        s7GridState('s7-ks', n, W, 'done');
        explain(`✓ 答案在右下角 dp[${n}][${W}] = ${dp[n][W]}（容量 ${W} 内最大价值）。DP 表 (n+1)×(W+1)，复杂度 O(nW)。`, 'success');
        codeHL([15, 18]);
        s7Status('s7-ks-status', `✓ 0/1 背包最大价值 = ${dp[n][W]}`);
        setMetrics(String(n * W + 1), `最大价值 ${dp[n][W]}`, 'O(nW)');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 15. 矩阵链乘法（matrixChain / 区间 DP） ==================== */
Simulators.matrixChain = function(mod) {
    const { $, explain, State } = Utils;
    // 维度：A1(2x3) A2(3x4) A3(4x2) A4(2x5) → p=[2,3,4,2,5]
    const p = [2, 3, 4, 2, 5];
    const n = p.length - 1; // 矩阵个数 4

    explain('===== 矩阵链乘法（区间 DP） =====', 'info');
    explain('矩阵连乘 A1·A2·…·An，加括号方式不同，标量乘法次数差别巨大。求最优加括号使乘法次数最少。', 'info');
    explain(`维度 p=[${p.join(',')}]（Ai 是 p[i-1]×p[i]）。m[i][j]=计算 Ai..Aj 的最小乘法次数；按区间长度从小到大填表。`, 'info');
    setMetrics('0', 'm[i][j]', '区间 DP');

    // 表格 n×n（用 1..n），只填上三角
    const labels = Array.from({ length: n }, (_, i) => 'A' + (i + 1));
    viz(`
        <div style="padding:12px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:8px">m[i][j]：相乘 Ai..Aj 的最少标量乘法次数（按区间长度递增填）</div>
            ${s7GridHTML('s7-mc', { rows: n, cols: n, rowLabels: labels, colLabels: labels, corner: 'i\\j', cellW: 56, cellH: 34, fill: '' })}
            <div id="s7-mc-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">对角线 = 0（单个矩阵无需相乘）...</div>
        </div>
    `);

    // m[i][j] 用 1..n 下标，存到二维数组 (1-based)
    const m = [];
    for (let i = 0; i <= n; i++) m.push(new Array(n + 1).fill(0));

    const tl = s7Timeline();
    tl.add(700, () => {
        for (let i = 1; i <= n; i++) s7GridSet('s7-mc', i - 1, i - 1, '0', 'select');
        // 下三角灰掉
        for (let i = 1; i <= n; i++) for (let j = 1; j < i; j++) s7GridState('s7-mc', i - 1, j - 1, 'mute');
        explain('对角线 m[i][i]=0：单个矩阵不需要乘法。下三角不用（i>j 无意义）。', 'info');
        codeHL(5);
        s7Status('s7-mc-status', '对角线置 0，按区间长度 L=2,3,4 逐步填');
    });

    // 按链长 L 从 2 到 n
    for (let L = 2; L <= n; L++) {
        for (let i = 1; i <= n - L + 1; i++) {
            const j = i + L - 1;
            tl.add(900, () => {
                s7GridState('s7-mc', i - 1, j - 1, 'active');
                let best = Infinity, bestK = -1;
                for (let k = i; k < j; k++) {
                    const cost = m[i][k] + m[k + 1][j] + p[i - 1] * p[k] * p[j];
                    if (cost < best) { best = cost; bestK = k; }
                }
                m[i][j] = best;
                s7GridSet('s7-mc', i - 1, j - 1, best, 'active');
                explain(`m[${i}][${j}]（${labels[i - 1]}..${labels[j - 1]}）：试所有分割点 k，最优在 k=${bestK} → 最少 ${best} 次乘法。`, 'info');
                codeHL([10, 11, 12, 13]);
                s7Status('s7-mc-status', `m[${i}][${j}] = ${best}（最优分割 k=${bestK}）`);
                setMetrics(`L=${L}`, `m[${i}][${j}]=${best}`);
                State.setTimeout(() => s7GridState('s7-mc', i - 1, j - 1, 'select'), spd(450));
            });
        }
    }
    tl.add(850, () => {
        s7GridState('s7-mc', 0, n - 1, 'done');
        explain(`✓ 最优解在 m[1][${n}] = ${m[1][n]} 次标量乘法（右上角）。区间 DP 按长度递增填表，复杂度 O(n³)。`, 'success');
        codeHL([17, 19]);
        s7Status('s7-mc-status', `✓ 最少乘法次数 = ${m[1][n]}`);
        setMetrics('done', `最优 ${m[1][n]}`, 'O(n³)');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 16. 最长公共子序列 LCS（lcs / DP 填表） ==================== */
Simulators.lcs = function(mod) {
    const { $, explain, State } = Utils;
    const X = 'ACE', Y = 'ABCD';   // 课程示例
    const m = X.length, n = Y.length;

    explain('===== 最长公共子序列 LCS（DP 填表） =====', 'info');
    explain(`求两序列 X="${X}"、Y="${Y}" 的最长公共子序列（可不连续但保持相对顺序）。`, 'info');
    explain('转移：若 X[i]==Y[j]，dp[i][j]=dp[i-1][j-1]+1（左上对角+1）；否则 = max(上方, 左方)。', 'info');
    setMetrics('0', 'dp[i][j]', 'LCS');

    const colLabels = ['∅'].concat(Y.split(''));
    const rowLabels = ['∅'].concat(X.split(''));

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:8px">行=X 的字符，列=Y 的字符；匹配走对角+1，否则取上/左较大者</div>
            ${s7GridHTML('s7-lcs', { rows: m + 1, cols: n + 1, rowLabels: rowLabels, colLabels: colLabels, corner: 'X\\Y', cellW: 44, cellH: 32 })}
            <div id="s7-lcs-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">第 0 行/列 = 0...</div>
        </div>
    `);

    const dp = [];
    for (let i = 0; i <= m; i++) dp.push(new Array(n + 1).fill(0));

    const tl = s7Timeline();
    tl.add(700, () => {
        for (let j = 0; j <= n; j++) s7GridSet('s7-lcs', 0, j, 0, 'select');
        for (let i = 0; i <= m; i++) s7GridSet('s7-lcs', i, 0, 0, 'select');
        explain('边界：任一序列为空时 LCS 长度为 0，填满第 0 行与第 0 列。', 'info');
        codeHL([6, 7]);
        s7Status('s7-lcs-status', '第 0 行、第 0 列 = 0');
    });

    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            tl.add(700, () => {
                s7GridState('s7-lcs', i, j, 'active');
                const match = X[i - 1] === Y[j - 1];
                if (match) {
                    s7GridState('s7-lcs', i - 1, j - 1, 'compare'); // 对角来源
                    dp[i][j] = dp[i - 1][j - 1] + 1;
                    explain(`dp[${i}][${j}]：X[${i}]='${X[i - 1]}' == Y[${j}]='${Y[j - 1]}' 匹配 → 左上对角 ${dp[i - 1][j - 1]}+1 = ${dp[i][j]}。`, 'warn');
                    codeHL([10, 11]);
                } else {
                    s7GridState('s7-lcs', i - 1, j, 'src');   // 上方
                    s7GridState('s7-lcs', i, j - 1, 'src');   // 左方
                    dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
                    explain(`dp[${i}][${j}]：'${X[i - 1]}'≠'${Y[j - 1]}' → max(上 ${dp[i - 1][j]}, 左 ${dp[i][j - 1]}) = ${dp[i][j]}。`, 'info');
                    codeHL([12, 13, 14]);
                }
                s7GridSet('s7-lcs', i, j, dp[i][j], 'active');
                s7Status('s7-lcs-status', `dp[${i}][${j}] = ${dp[i][j]}`);
                setMetrics(`${(i - 1) * n + j}`, `dp[${i}][${j}]=${dp[i][j]}`);
                State.setTimeout(() => {
                    s7GridState('s7-lcs', i, j, 'select');
                    if (match) s7GridState('s7-lcs', i - 1, j - 1, 'select');
                    else { s7GridState('s7-lcs', i - 1, j, 'select'); s7GridState('s7-lcs', i, j - 1, 'select'); }
                }, spd(380));
            });
        }
    }
    tl.add(800, () => {
        s7GridState('s7-lcs', m, n, 'done');
        explain(`✓ 右下角 dp[${m}][${n}] = ${dp[m][n]} 即 LCS 长度（"${X}" 与 "${Y}" 的 LCS 是 "AC"，长度 2）。复杂度 O(mn)。`, 'success');
        codeHL([17, 18]);
        s7Status('s7-lcs-status', `✓ LCS 长度 = ${dp[m][n]}`);
        setMetrics(String(m * n + 1), `LCS=${dp[m][n]}`, 'O(mn)');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 17. 最大子段和（maxSubarray / Kadane） ==================== */
Simulators.maxSubarray = function(mod) {
    const { $, explain, State } = Utils;
    const a = [-2, 1, -3, 4, -1, 2, 1, -5, 4];

    explain('===== 最大子段和（Kadane） =====', 'info');
    explain('在数组中找一段连续子数组使其和最大。Kadane 是一维 DP：dp[i]=以 a[i] 结尾的最大子段和。', 'info');
    explain('转移：dp[i] = max(a[i], dp[i-1]+a[i])——要么单独起新段，要么接在前段后面。答案 = max(dp[])。', 'info');
    setMetrics('0', 'dp[i]', 'Kadane O(n)');

    const colLabels = a.map((_, i) => i);
    viz(`
        <div style="padding:12px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">原数组 a[]</div>
            ${arrayCells('s7-ms-a', a)}
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin:12px 0 6px">dp[i] = 以 a[i] 结尾的最大子段和</div>
            ${s7GridHTML('s7-ms', { rows: 1, cols: a.length, colLabels: colLabels, corner: 'dp' })}
            <div id="s7-ms-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">从左到右滚动计算...</div>
        </div>
    `);

    const dp = new Array(a.length).fill(0);
    let best = -Infinity, bestEnd = 0, bestStart = 0, curStart = 0;

    const tl = s7Timeline();
    tl.add(700, () => {
        dp[0] = a[0]; best = a[0]; bestEnd = 0; bestStart = 0;
        cellState('s7-ms-a', 0, 'active');
        s7GridSet('s7-ms', 0, 0, dp[0], 'active');
        explain(`dp[0] = a[0] = ${a[0]}（第一个元素只能自成一段）。`, 'info');
        codeHL([3, 4]);
        s7Status('s7-ms-status', `dp[0] = ${dp[0]}，当前最大 = ${best}`);
    });

    for (let i = 1; i < a.length; i++) {
        tl.add(720, () => {
            cellState('s7-ms-a', i, 'active');
            s7GridState('s7-ms', 0, i - 1, 'src');
            const extend = dp[i - 1] + a[i];
            if (a[i] > extend) { dp[i] = a[i]; curStart = i; }
            else dp[i] = extend;
            s7GridSet('s7-ms', 0, i, dp[i], 'active');
            const choice = a[i] > extend ? `新起一段 = ${a[i]}` : `接前段 = dp[${i - 1}]+a[${i}] = ${dp[i - 1]}+${a[i]} = ${extend}`;
            explain(`dp[${i}] = max(a[${i}]=${a[i]}, dp[${i - 1}]+a[${i}]=${extend}) = ${dp[i]}（${choice}）。`, 'info');
            codeHL(7);
            if (dp[i] > best) {
                best = dp[i]; bestEnd = i; bestStart = curStart;
                s7Status('s7-ms-status', `dp[${i}]=${dp[i]}，刷新最大 = ${best}（区间 [${bestStart}..${bestEnd}]）`);
                explain(`  → 刷新全局最大子段和 = ${best}，区间 [${bestStart}..${bestEnd}]。`, 'warn');
                codeHL(8);
            } else {
                s7Status('s7-ms-status', `dp[${i}]=${dp[i]}，全局最大仍 = ${best}`);
            }
            setMetrics(String(i + 1), `最大 ${best}`);
            State.setTimeout(() => { s7GridState('s7-ms', 0, i - 1, 'select'); cellState('s7-ms-a', i - 1, 'mute'); }, spd(360));
        });
    }
    tl.add(850, () => {
        for (let k = bestStart; k <= bestEnd; k++) { cellState('s7-ms-a', k, 'done'); s7GridState('s7-ms', 0, k, 'done'); }
        explain(`✓ 最大子段和 = ${best}，对应连续区间 a[${bestStart}..${bestEnd}] = [${a.slice(bestStart, bestEnd + 1).join(', ')}]。Kadane 一趟扫描 O(n)、O(1) 空间。`, 'success');
        codeHL([10, 13]);
        s7Status('s7-ms-status', `✓ 最大子段和 = ${best}`);
        setMetrics(String(a.length + 1), `最大 ${best}`, 'O(n)');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 18. 回溯法入门（backtrackingIntro / 状态空间树 + 剪枝） ==================== */
Simulators.backtrackingIntro = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 回溯法入门 =====', 'info');
    explain('回溯 = DFS 系统地试探状态空间树：沿一个分支深入，一旦违反约束（界限函数）就「剪枝」并回退到上一步换下一个选择。', 'info');
    explain('示例：从 {3, 5, 7} 选若干数，找子集和恰为 8（子集和问题）。每层决定一个数「选/不选」。', 'info');
    setMetrics('0', '目标和=8', 'DFS+剪枝');

    // 状态空间树：根 -> 选3/不选3 -> ... 这里画一棵示意树并标注剪枝
    const nodes = {
        r: { x: 230, y: 30, box: true, bw: 70, label: '和=0' },
        a: { x: 120, y: 105, box: true, bw: 60, label: '+3=3' },
        b: { x: 340, y: 105, box: true, bw: 60, label: '跳3' },
        a1: { x: 65, y: 185, box: true, bw: 58, label: '+5=8' },
        a2: { x: 175, y: 185, box: true, bw: 58, label: '跳5' },
        b1: { x: 290, y: 185, box: true, bw: 58, label: '+5=5' },
        b2: { x: 400, y: 185, box: true, bw: 58, label: '跳5' },
        a11: { x: 65, y: 262, box: true, bw: 58, label: '✓ 解' },
        b11: { x: 290, y: 262, box: true, bw: 58, label: '+7=12' }
    };
    const edges = [
        { a: 'r', b: 'a' }, { a: 'r', b: 'b' },
        { a: 'a', b: 'a1' }, { a: 'a', b: 'a2' },
        { a: 'b', b: 'b1' }, { a: 'b', b: 'b2' },
        { a: 'a1', b: 'a11' }, { a: 'b1', b: 'b11' }
    ];

    viz(`
        <div style="padding:10px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:6px">状态空间树：每层「选/不选」一个数，超过目标即剪枝回退</div>
            ${s7NetHTML('s7-bt', nodes, edges, { width: 470, height: 295 })}
            <div id="s7-bt-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">从根开始 DFS...</div>
        </div>
    `);

    const tl = s7Timeline();
    const visit = (id, st, edge, msg, status) => tl.add(850, () => {
        s7NodeState('s7-bt', id, st);
        if (edge) s7EdgeColor('s7-bt', edge[0], edge[1], st === 'back' ? 'var(--red)' : 'var(--blue)', 3);
        explain(msg, st === 'back' ? 'warn' : st === 'done' ? 'info' : 'info');
        codeHL(st === 'done' ? [4, 8] : st === 'back' ? 15 : [13, 14]);
        s7Status('s7-bt-status', status);
    });

    visit('r', 'active', null, '根：当前和 0，目标 8。先尝试「选 3」这一分支（DFS 深入）。', '根 和=0 → 深入');
    visit('a', 'active', ['r', 'a'], '选 3：当前和 = 3，未超目标，继续往下试 5。', '选3 → 和=3');
    visit('a1', 'done', ['a', 'a1'], '再选 5：和 = 3+5 = 8 = 目标 ✓ 找到一个解 {3,5}！', '✓ 找到解 {3,5} 和=8');
    visit('b1', 'active', ['b', 'b1'], '回到根的「跳过 3」分支演示剪枝：现在和 = 5，再试选 7...', '跳3→选5 → 和=5');
    visit('b11', 'back', ['b1', 'b11'], '选 7：和 = 5+7 = 12 > 8 超过目标！违反约束 → 剪枝，不再往这棵子树深入，回退。', '✘ 和=12>8 剪枝回退');

    tl.add(900, () => {
        explain('回溯三要素：① 选择（往下走一步）② 约束/界限函数（提前判定此路不通就剪枝）③ 回退（撤销选择，试下一个）。', 'info');
        codeHL(17);
        s7Status('s7-bt-status', '选择 → 约束剪枝 → 回退');
    });
    tl.add(800, () => {
        explain('✓ 回溯 = 暴力枚举 + 剪枝。剪枝越早越有效，能把指数级搜索空间大幅缩小。N 皇后、排列、迷宫、数独都靠它。', 'success');
        codeHL(18);
        s7Status('s7-bt-status', '✓ DFS 试错 + 约束剪枝 + 回退');
        setMetrics('done', '找到解 {3,5}', '回溯');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 19. N 皇后问题（nQueens / 棋盘回溯） ==================== */
Simulators.nQueens = function(mod) {
    const { $, explain, State } = Utils;
    const N = 4;

    explain('===== N 皇后问题 =====', 'info');
    explain(`在 ${N}×${N} 棋盘放 ${N} 个皇后，使其两两不同行、不同列、不同对角线。逐行放置，用回溯试错。`, 'info');
    explain('对每行从左到右试列：与已放皇后冲突就标红跳过；整行无处可放就回退到上一行换位置。', 'info');
    setMetrics('0', `${N} 皇后`, '棋盘回溯');

    viz(`
        <div style="padding:14px;text-align:center">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:10px">逐行放皇后 ♛：绿=成功放置，红=冲突回退</div>
            ${s7BoardHTML('s7-nq', N, N, { cell: 48 })}
            <div id="s7-nq-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">从第 0 行开始放置...</div>
        </div>
    `);

    // 预演回溯，记录每一步动作用于动画
    const steps = [];
    const cols = new Array(N).fill(-1);
    const safe = (r, c) => {
        for (let i = 0; i < r; i++) {
            if (cols[i] === c) return false;
            if (Math.abs(cols[i] - c) === Math.abs(i - r)) return false;
        }
        return true;
    };
    let solved = false;
    const solve = (r) => {
        if (solved) return;
        if (r === N) { solved = true; steps.push({ act: 'solved' }); return; }
        for (let c = 0; c < N; c++) {
            steps.push({ act: 'try', r, c });
            if (safe(r, c)) {
                cols[r] = c;
                steps.push({ act: 'place', r, c });
                solve(r + 1);
                if (solved) return;
                steps.push({ act: 'remove', r, c });
                cols[r] = -1;
            } else {
                steps.push({ act: 'conflict', r, c });
            }
        }
        steps.push({ act: 'backtrack', r });
    };
    solve(0);

    const tl = s7Timeline();
    let placed = 0, tries = 0;
    steps.forEach((s) => {
        tl.add(520, () => {
            if (s.act === 'try') {
                tries++;
                s7BoardSet('s7-nq', s.r, s.c, '?', 'active');
                explain(`第 ${s.r} 行：尝试第 ${s.c} 列。`, 'info');
                codeHL([14, 15]);
                s7Status('s7-nq-status', `行 ${s.r}：试列 ${s.c}`);
                setMetrics(String(tries), `已放 ${placed}`);
            } else if (s.act === 'conflict') {
                s7BoardSet('s7-nq', s.r, s.c, '✘', 'back');
                explain(`  列 ${s.c} 与已有皇后同列/同对角线，冲突 ✘。`, 'warn');
                codeHL([5, 6, 7]);
                s7Status('s7-nq-status', `行 ${s.r} 列 ${s.c}：冲突，跳过`);
                State.setTimeout(() => s7BoardSet('s7-nq', s.r, s.c, '', 'default'), spd(300));
            } else if (s.act === 'place') {
                placed++;
                s7BoardSet('s7-nq', s.r, s.c, '♛', 'select');
                explain(`  列 ${s.c} 安全，放置皇后 ♛（已放 ${placed} 个）。进入下一行。`, 'info');
                codeHL([16, 17]);
                s7Status('s7-nq-status', `行 ${s.r} 列 ${s.c}：放置 ♛`);
                setMetrics(String(tries), `已放 ${placed}`);
            } else if (s.act === 'remove') {
                placed--;
                s7BoardSet('s7-nq', s.r, s.c, '', 'default');
                explain(`  上一行 ${s.r} 的列 ${s.c} 导致后续无解 → 撤销该皇后，回溯换下一列。`, 'warn');
                codeHL(18);
                s7Status('s7-nq-status', `回退：撤销行 ${s.r} 列 ${s.c}`);
            } else if (s.act === 'backtrack') {
                explain(`第 ${s.r} 行所有列都失败 → 回退到第 ${s.r - 1} 行。`, 'warn');
                codeHL(18);
                s7Status('s7-nq-status', `行 ${s.r} 无解，回退到行 ${s.r - 1}`);
            } else if (s.act === 'solved') {
                explain(`✓ 全部 ${N} 行放置成功，找到一组合法解！`, 'success');
                codeHL(12);
                s7Status('s7-nq-status', `✓ ${N} 皇后求解成功`);
            }
        });
    });
    tl.add(700, () => {
        explain(`✓ N 皇后用回溯：逐行放置 + 列/对角线冲突检测（界限函数）剪枝 + 失败回退。${N} 皇后共 2 个解。`, 'success');
        codeHL(23);
        s7Status('s7-nq-status', `✓ N 皇后完成，复杂度优于暴力 N^N`);
        setMetrics(String(tries + 1), `已放 ${N}`, '回溯剪枝');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 20. 排列问题与界限函数（permutationProblem / 回溯树） ==================== */
Simulators.permutationProblem = function(mod) {
    const { $, explain, State } = Utils;
    const elems = ['A', 'B', 'C'];

    explain('===== 排列问题与界限函数 =====', 'info');
    explain('生成 {A,B,C} 的全排列：回溯树每层选一个「尚未使用」的元素，用过标记防止重复（界限函数）。', 'info');
    explain('选满 3 个就得到一个排列（叶子），然后回退换下一个选择。共 3! = 6 个排列。', 'info');
    setMetrics('0', '0/6 排列', '回溯枚举');

    // 回溯树布局：根 + 3 个一级 + 6 个二级 + 6 个叶子
    const nodes = {
        r: { x: 235, y: 28, box: true, bw: 44, label: '·' },
        // 第一层：选第 1 个
        L0: { x: 90, y: 95, box: true, bw: 40, label: 'A' },
        L1: { x: 235, y: 95, box: true, bw: 40, label: 'B' },
        L2: { x: 380, y: 95, box: true, bw: 40, label: 'C' }
    };
    // 第二层 + 叶子：为节省篇幅，只把 A 分支完全展开，B、C 分支用叶子标签直接展示
    const edges = [{ a: 'r', b: 'L0' }, { a: 'r', b: 'L1' }, { a: 'r', b: 'L2' }];
    // A 分支：AB, AC -> ABC, ACB
    nodes['A0'] = { x: 50, y: 165, box: true, bw: 44, label: 'AB' };
    nodes['A1'] = { x: 130, y: 165, box: true, bw: 44, label: 'AC' };
    nodes['A0L'] = { x: 50, y: 235, box: true, bw: 50, label: 'ABC' };
    nodes['A1L'] = { x: 130, y: 235, box: true, bw: 50, label: 'ACB' };
    edges.push({ a: 'L0', b: 'A0' }, { a: 'L0', b: 'A1' }, { a: 'A0', b: 'A0L' }, { a: 'A1', b: 'A1L' });
    // B 分支叶子
    nodes['B0L'] = { x: 210, y: 200, box: true, bw: 50, label: 'BAC' };
    nodes['B1L'] = { x: 268, y: 235, box: true, bw: 50, label: 'BCA' };
    edges.push({ a: 'L1', b: 'B0L' }, { a: 'L1', b: 'B1L' });
    // C 分支叶子
    nodes['C0L'] = { x: 350, y: 200, box: true, bw: 50, label: 'CAB' };
    nodes['C1L'] = { x: 410, y: 235, box: true, bw: 50, label: 'CBA' };
    edges.push({ a: 'L2', b: 'C0L' }, { a: 'L2', b: 'C1L' });

    viz(`
        <div style="padding:10px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:4px">排列回溯树：每层挑一个未用元素，叶子=完整排列</div>
            ${s7NetHTML('s7-pm', nodes, edges, { width: 480, height: 270 })}
            <div style="text-align:center;margin-top:6px;font-size:12px">已生成排列：<span id="s7-pm-out" style="font-family:var(--mono);color:var(--green)">—</span></div>
            <div id="s7-pm-status" style="margin-top:6px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">DFS 生成排列...</div>
        </div>
    `);

    const found = [];
    const tl = s7Timeline();
    // 访问顺序：A -> AB -> ABC(叶) -> AC -> ACB(叶) -> 回退 -> B -> BAC,BCA -> C -> CAB,CBA
    const seq = [
        { id: 'L0', e: ['r', 'L0'], st: 'active', msg: '选第1个 = A（标记 A 已用）。', leaf: false },
        { id: 'A0', e: ['L0', 'A0'], st: 'active', msg: '在剩余 {B,C} 中选 B → 前缀 AB。', leaf: false },
        { id: 'A0L', e: ['A0', 'A0L'], st: 'done', msg: '只剩 C，必选 → 排列 ABC ✓。', leaf: 'ABC' },
        { id: 'A1', e: ['L0', 'A1'], st: 'active', msg: '回退到 A，换选 C → 前缀 AC。', leaf: false },
        { id: 'A1L', e: ['A1', 'A1L'], st: 'done', msg: '只剩 B，必选 → 排列 ACB ✓。', leaf: 'ACB' },
        { id: 'L1', e: ['r', 'L1'], st: 'active', msg: 'A 分支耗尽，回退到根，选第1个 = B。', leaf: false },
        { id: 'B0L', e: ['L1', 'B0L'], st: 'done', msg: 'B 分支展开 → 排列 BAC ✓。', leaf: 'BAC' },
        { id: 'B1L', e: ['L1', 'B1L'], st: 'done', msg: 'B 分支换序 → 排列 BCA ✓。', leaf: 'BCA' },
        { id: 'L2', e: ['r', 'L2'], st: 'active', msg: '回退到根，选第1个 = C。', leaf: false },
        { id: 'C0L', e: ['L2', 'C0L'], st: 'done', msg: 'C 分支展开 → 排列 CAB ✓。', leaf: 'CAB' },
        { id: 'C1L', e: ['L2', 'C1L'], st: 'done', msg: 'C 分支换序 → 排列 CBA ✓。', leaf: 'CBA' }
    ];
    seq.forEach(step => {
        tl.add(640, () => {
            s7NodeState('s7-pm', step.id, step.st);
            s7EdgeColor('s7-pm', step.e[0], step.e[1], step.leaf ? 'var(--green)' : 'var(--blue)', 3);
            if (step.leaf) {
                found.push(step.leaf);
                if ($('s7-pm-out')) $('s7-pm-out').textContent = found.join(', ');
                setMetrics(String(found.length), `${found.length}/6 排列`);
            }
            explain(step.msg, step.leaf ? 'info' : 'info');
            codeHL(step.leaf ? [5, 6] : [11, 12, 13]);
            s7Status('s7-pm-status', step.leaf ? `生成排列 ${step.leaf}（第 ${found.length} 个）` : step.msg);
        });
    });
    tl.add(800, () => {
        explain(`✓ 全排列共 ${found.length} 个：${found.join(', ')}。界限函数「元素是否已用」保证每个元素每条路径只出现一次，避免重复与无效分支。`, 'success');
        codeHL([15, 19]);
        s7Status('s7-pm-status', `✓ 6 个排列全部生成`);
        setMetrics('6', '6/6 排列', 'O(n·n!)');
        State.setRunning(mod, false);
    });
    tl.run();
};

/* ==================== 21. 迷宫老鼠与数独求解（ratMazeSudoku / 网格回溯） ==================== */
Simulators.ratMazeSudoku = function(mod) {
    const { $, explain, State } = Utils;
    // 5x5 迷宫：1=通路，0=墙；从 (0,0) 到 (4,4)
    const maze = [
        [1, 0, 0, 0, 0],
        [1, 1, 0, 1, 0],
        [0, 1, 0, 1, 0],
        [0, 1, 1, 1, 1],
        [0, 0, 0, 0, 1]
    ];
    const R = 5, C = 5;

    explain('===== 迷宫老鼠求解（网格回溯） =====', 'info');
    explain('老鼠从左上角 (0,0) 走到右下角 (4,4)，只能走通路(亮格)、不能穿墙(暗格)。用回溯在网格中试路径。', 'info');
    explain('每格按「下→右→上→左」顺序试探：能走就标记为路径前进；走进死胡同就回退并把该格还原。', 'info');
    setMetrics('0', '迷宫 5×5', '网格回溯');

    viz(`
        <div style="padding:14px;text-align:center">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:10px">绿=当前路径，红=死路回退，灰=墙</div>
            ${s7BoardHTML('s7-rm', R, C, { cell: 44 })}
            <div id="s7-rm-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">从 (0,0) 出发探路...</div>
        </div>
    `);

    // 先把墙画出来
    const initWalls = () => {
        for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
            if (maze[r][c] === 0) s7BoardSet('s7-rm', r, c, '', 'wall');
        }
    };

    // 预演回溯
    const steps = [];
    const visited = [];
    for (let i = 0; i < R; i++) visited.push(new Array(C).fill(false));
    let reached = false;
    const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const solve = (r, c) => {
        if (reached) return;
        if (r < 0 || c < 0 || r >= R || c >= C || maze[r][c] === 0 || visited[r][c]) return;
        visited[r][c] = true;
        steps.push({ act: 'enter', r, c });
        if (r === R - 1 && c === C - 1) { reached = true; steps.push({ act: 'goal', r, c }); return; }
        for (const d of dirs) {
            solve(r + d[0], c + d[1]);
            if (reached) return;
        }
        steps.push({ act: 'deadend', r, c });
        visited[r][c] = false;
    };
    solve(0, 0);

    const tl = s7Timeline();
    tl.add(500, () => { initWalls(); codeHL([4, 5, 6, 7]); s7Status('s7-rm-status', '迷宫已加载，墙为暗格'); });

    let stepCount = 0;
    steps.forEach((s) => {
        tl.add(420, () => {
            stepCount++;
            if (s.act === 'enter') {
                s7BoardSet('s7-rm', s.r, s.c, '•', 'select');
                explain(`进入 (${s.r},${s.c})：可走，标记为路径，继续探索。`, 'info');
                codeHL([18, 19]);
                s7Status('s7-rm-status', `前进到 (${s.r},${s.c})`);
            } else if (s.act === 'deadend') {
                s7BoardSet('s7-rm', s.r, s.c, '✘', 'back');
                explain(`(${s.r},${s.c}) 四个方向都走不通 → 死胡同，回退并还原该格。`, 'warn');
                codeHL([22, 23]);
                s7Status('s7-rm-status', `死路 (${s.r},${s.c})，回退`);
                State.setTimeout(() => s7BoardSet('s7-rm', s.r, s.c, '', 'default'), spd(280));
            } else if (s.act === 'goal') {
                s7BoardSet('s7-rm', s.r, s.c, '★', 'done');
                explain(`✓ 到达终点 (${s.r},${s.c})！绿色格子连成一条从起点到终点的合法路径。`, 'success');
                codeHL([13, 14, 15]);
                s7Status('s7-rm-status', `✓ 抵达终点 (${R - 1},${C - 1})`);
            }
            setMetrics(String(stepCount), `步 ${stepCount}`);
        });
    });
    tl.add(750, () => {
        explain('数独同理：在空格里按行/列/宫约束逐个试数字 1-9，填进去无冲突就深入下一格，填不进就回退换数——都是网格回溯。', 'info');
        codeHL([27, 28]);
        s7Status('s7-rm-status', '迷宫=找路径，数独=填数字，同为网格回溯');
    });
    tl.add(750, () => {
        explain('✓ 网格回溯通法：在当前格枚举所有合法选择 → 选一个深入 → 失败则撤销回退。迷宫老鼠、数独、单词搜索皆适用。', 'success');
        codeHL([20, 21]);
        s7Status('s7-rm-status', '✓ 网格回溯：试探 → 前进 → 回退');
        setMetrics(String(stepCount + 1), '路径已找到', '网格回溯');
        State.setRunning(mod, false);
    });
    tl.run();
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
