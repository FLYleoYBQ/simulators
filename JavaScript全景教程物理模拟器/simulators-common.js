/**
 * 模拟器公共助手 —— 所有 simulators-N-*.js 共享
 *
 * 必须在所有 simulators-N 文件之前加载（见 index.html 脚本顺序）。
 * 这里集中定义 Simulators 容器、动画速度、可视化容器、指标卡、占位动画、
 * 代码联动高亮，以及 JavaScript 专用的结构化可视化助手
 * （内存格子 / 调用栈 / 作用域链 / DOM 树 / 事件循环 / Promise 状态机 / 原型链 / 数组单元格）。
 */

// 全局模拟器容器（各分模块文件向其挂载函数）
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// 动画速度换算：滑块 3 = 1x 基准，越大越快
function spd(ms) {
    const s = (typeof window !== 'undefined' && window.__animSpeed) || 3;
    return Math.max(60, Math.round(ms * (3 / s)));
}

// 设置可视化容器内容（带防御）
function viz(html) {
    const { $ } = Utils;
    if ($('dynamic-visual')) {
        $('dynamic-visual').style.cssText = 'min-height:300px;display:block;color:var(--text)';
        $('dynamic-visual').innerHTML = html;
    }
}

// 更新指标卡（步骤 / 操作数 / 要点）
function setMetrics(steps, ops, complexity) {
    const { metric } = Utils;
    if (steps !== undefined) metric('m-steps', steps);
    if (ops !== undefined) metric('m-ops', ops);
    if (complexity !== undefined) metric('m-complexity', complexity);
}

/**
 * 代码联动高亮：点亮参考代码面板中指定的行（动画走到第几步就点亮对应代码行）。
 * @param {number|number[]} lines  1-based 行号，可单个或数组；传空/0 清除所有高亮
 *
 * 用法（在模拟器每一步里，与 explain 并列调用）：
 *   explain('① 声明变量', 'info'); codeHL(5);        // 点亮第 5 行
 *   explain('② 进入循环', 'info'); codeHL([7, 8]);    // 同时点亮 7、8 行
 * 行号对应 codes/code-N-*.js 里该知识点代码字符串的物理行（第 1 行为 1）。
 */
function codeHL(lines) {
    if (typeof document === 'undefined') return;
    var prev = document.querySelectorAll('.code-line.cl-active');
    for (var i = 0; i < prev.length; i++) prev[i].classList.remove('cl-active');
    if (lines === undefined || lines === null) return;
    var arr = Array.isArray(lines) ? lines : [lines];
    var first = null;
    for (var j = 0; j < arr.length; j++) {
        var n = arr[j];
        if (!n || n < 1) continue;
        var el = document.getElementById('cl-' + n);
        if (el) { el.classList.add('cl-active'); if (first === null) first = el; }
    }
    if (first && first.scrollIntoView) {
        try { first.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { first.scrollIntoView(false); }
    }
}

// 清除代码高亮（重置 / 切换知识点时调用）
function codeHLClear() {
    if (typeof document === 'undefined') return;
    var prev = document.querySelectorAll('.code-line.cl-active');
    for (var i = 0; i < prev.length; i++) prev[i].classList.remove('cl-active');
}

/**
 * 通用占位动画：用于尚未实现真实动画的知识点。
 * 仍满足质量契约（动画 + 多条 explain + 释放运行锁），保证站点可用、check.py 通过。
 */
function pendingSim(mod, title, points) {
    const { $, explain, State, flyBall } = Utils;

    explain(`===== ${title} =====`, 'info');
    explain('该知识点的精细动画将在后续批次实现，此处先用占位演示讲解要点。', 'warn');

    if ($('dynamic-visual')) {
        $('dynamic-visual').style.cssText = 'min-height:300px;display:block;color:var(--text)';
        $('dynamic-visual').innerHTML = `
            <div style="padding:20px">
                <div style="text-align:center;font-size:14px;color:var(--blue);margin-bottom:16px">🚧 ${title}</div>
                <div id="ps-pipe" class="viz-stage" style="height:40px;margin-bottom:16px"></div>
                <div id="ps-points" style="display:flex;flex-direction:column;gap:6px"></div>
                <div class="mini-progress" style="margin-top:16px"><div id="ps-bar" class="mini-progress-fill"></div></div>
                <div id="ps-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">演示中...</div>
            </div>`;
    }

    const list = points && points.length ? points : ['核心概念', '操作步骤', '使用场景'];
    list.forEach((p, i) => {
        State.setTimeout(() => {
            if ($('ps-points')) {
                const e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,229,255,.08);border-left:3px solid var(--blue);border-radius:0 6px 6px 0;padding:6px 10px;font-size:12px';
                e.textContent = `${i + 1}. ${p}`;
                $('ps-points').appendChild(e);
            }
            flyBall($('ps-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--blue)', dur: '0.7s', top: '50%' });
            if ($('ps-bar')) $('ps-bar').style.width = Math.round(((i + 1) / list.length) * 100) + '%';
            if ($('ps-status')) $('ps-status').textContent = p;
            explain(`要点 ${i + 1}：${p}`, 'info');
            codeHL(1);
        }, spd(500 + i * 900));
    });

    State.setTimeout(() => {
        explain('✓ 占位演示完成（真实动画见后续批次）。', 'success');
        if ($('ps-status')) $('ps-status').textContent = '✓ 完成';
        State.setRunning(mod, false);
    }, spd(500 + list.length * 900));
}

/* ====================================================================
 * JS 可视化状态配色（语义化，全模块统一）
 *   current(蓝) / compare(黄) / change(粉) / done(绿) / key(紫) / idle(灰)
 * ==================================================================== */
const JS_STATE = {
    default: { bg: 'rgba(0,0,0,.30)', bd: 'var(--border)', fg: 'var(--text)' },
    current: { bg: 'rgba(0,229,255,.18)', bd: 'var(--blue)',   fg: 'var(--blue)' },
    compare: { bg: 'rgba(234,179,8,.18)', bd: 'var(--yellow)', fg: 'var(--yellow)' },
    change:  { bg: 'rgba(236,72,153,.20)', bd: 'var(--pink)',  fg: 'var(--pink)' },
    done:    { bg: 'rgba(34,197,94,.18)', bd: 'var(--green)',  fg: 'var(--green)' },
    key:     { bg: 'rgba(168,85,247,.22)', bd: 'var(--purple)', fg: 'var(--purple)' },
    idle:    { bg: 'rgba(0,0,0,.18)', bd: 'var(--border)', fg: 'var(--text-muted)' }
};

/* —— 内存格子：变量名 → 值（基础/类型/let-const-var/原始值 vs 对象）—— */
// vars: [{name, value, kind}]  kind 决定标签色（可选）；每格 id = `${prefix}-mc-${i}`
function memCells(prefix, vars) {
    const cells = (vars || []).map(function(v, i) {
        const kind = v.kind ? '<span style="font-size:9px;color:var(--purple)">' + v.kind + '</span> ' : '';
        return '<div id="' + prefix + '-mc-' + i + '" data-st="default" '
            + 'style="display:flex;flex-direction:column;min-width:88px;border:1px solid var(--border);border-radius:8px;overflow:hidden;transition:all .25s">'
            + '<div style="background:rgba(0,0,0,.3);padding:3px 8px;font-size:11px;color:var(--text-dim);font-family:var(--mono)">' + kind + (v.name || '') + '</div>'
            + '<div class="' + prefix + '-mcv" style="padding:9px 8px;font-family:var(--mono);font-size:14px;color:var(--text);text-align:center">' + (v.value === undefined ? '<i style="color:var(--text-muted)">undefined</i>' : v.value) + '</div>'
            + '</div>';
    }).join('');
    return '<div id="' + prefix + '-mcrow" style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;padding:6px">' + cells + '</div>';
}
function memState(prefix, i, state) {
    var el = document.getElementById(prefix + '-mc-' + i);
    if (!el) return;
    var c = JS_STATE[state] || JS_STATE.default;
    el.style.background = c.bg; el.style.borderColor = c.bd;
    var v = el.querySelector('.' + prefix + '-mcv'); if (v) v.style.color = c.fg;
}
function memValue(prefix, i, value) {
    var el = document.getElementById(prefix + '-mc-' + i);
    if (!el) return;
    var v = el.querySelector('.' + prefix + '-mcv');
    if (v) v.innerHTML = (value === undefined ? '<i style="color:var(--text-muted)">undefined</i>' : value);
}

/* —— 调用栈帧：压栈/弹栈（执行上下文/递归/事件循环的栈区）—— */
// 返回一个竖直栈容器；用 stackPush/stackPop 增删帧
function callStack(prefix, frames) {
    const items = (frames || []).map(function(f, i) {
        return '<div class="' + prefix + '-frame" style="background:rgba(0,229,255,.14);border:1px solid var(--blue);border-radius:6px;padding:8px 10px;font-family:var(--mono);font-size:12px;color:var(--blue);text-align:center">' + f + '</div>';
    }).join('');
    return '<div style="display:flex;flex-direction:column;align-items:center">'
        + '<div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">📚 调用栈（栈顶在上）</div>'
        + '<div id="' + prefix + '-stack" style="display:flex;flex-direction:column-reverse;gap:6px;min-height:60px;min-width:160px;padding:8px;border:1px dashed var(--border);border-radius:8px;background:rgba(0,0,0,.2)">' + items + '</div>'
        + '</div>';
}
function stackPush(prefix, label, color) {
    var box = document.getElementById(prefix + '-stack');
    if (!box) return null;
    var el = document.createElement('div');
    el.className = prefix + '-frame';
    el.style.cssText = 'background:rgba(0,229,255,.14);border:1px solid ' + (color || 'var(--blue)') + ';border-radius:6px;padding:8px 10px;font-family:var(--mono);font-size:12px;color:' + (color || 'var(--blue)') + ';text-align:center';
    el.innerHTML = label;
    box.appendChild(el);
    return el;
}
function stackPop(prefix) {
    var box = document.getElementById(prefix + '-stack');
    if (!box || !box.lastChild) return;
    var el = box.lastChild;
    el.style.opacity = '0';
    el.style.transform = 'translateX(40px)';
    setTimeout(function() { if (el && el.parentNode) el.parentNode.removeChild(el); }, 280);
}

/* —— 作用域链嵌套盒（作用域/闭包：外层变量被内层函数记住）—— */
// scopes: [{name, vars:[..]}]  从外到内嵌套渲染
function scopeChain(prefix, scopes) {
    function build(list, idx) {
        if (idx >= list.length) return '';
        const s = list[idx];
        const varsHtml = (s.vars || []).map(function(v) {
            return '<span style="display:inline-block;background:rgba(0,0,0,.3);border-radius:4px;padding:2px 8px;margin:2px;font-family:var(--mono);font-size:11px;color:var(--text)">' + v + '</span>';
        }).join('');
        const colors = ['var(--purple)', 'var(--blue)', 'var(--green)', 'var(--yellow)', 'var(--pink)'];
        const col = colors[idx % colors.length];
        return '<div id="' + prefix + '-scope-' + idx + '" style="border:1px solid ' + col + ';border-radius:8px;padding:10px;margin:6px 0;transition:all .25s">'
            + '<div style="font-size:11px;color:' + col + ';margin-bottom:6px;font-family:var(--mono)">▢ ' + (s.name || ('scope ' + idx)) + '</div>'
            + '<div>' + varsHtml + '</div>'
            + build(list, idx + 1)
            + '</div>';
    }
    return '<div style="padding:6px">' + build(scopes || [], 0) + '</div>';
}
function scopeState(prefix, idx, state) {
    var el = document.getElementById(prefix + '-scope-' + idx);
    if (!el) return;
    var c = JS_STATE[state] || JS_STATE.default;
    el.style.background = c.bg;
}

/* —— DOM 树节点（DOM 操作/事件传播：冒泡 capture/target/bubble）—— */
// nodes: [{tag, id, depth}]  按 depth 缩进；每个 id = `${prefix}-dn-${i}`
function domTree(prefix, nodes) {
    const items = (nodes || []).map(function(n, i) {
        const pad = (n.depth || 0) * 22;
        return '<div id="' + prefix + '-dn-' + i + '" data-st="default" '
            + 'style="margin-left:' + pad + 'px;border:1px solid var(--border);border-radius:6px;padding:6px 10px;margin-top:5px;font-family:var(--mono);font-size:12px;color:var(--text);transition:all .25s;display:inline-block">'
            + '&lt;' + n.tag + (n.id ? ' id="' + n.id + '"' : '') + '&gt;'
            + '</div><br>';
    }).join('');
    return '<div style="padding:8px">' + items + '</div>';
}
function domState(prefix, i, state) {
    var el = document.getElementById(prefix + '-dn-' + i);
    if (!el) return;
    var c = JS_STATE[state] || JS_STATE.default;
    el.style.background = c.bg; el.style.borderColor = c.bd; el.style.color = c.fg;
}

/* —— 事件循环：调用栈 + Web API + 宏任务队列 + 微任务队列 四区联动 —— */
function eventLoopViz(prefix) {
    return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:8px">'
        + '<div style="border:1px solid var(--blue);border-radius:8px;padding:8px">'
        +   '<div style="font-size:11px;color:var(--blue);margin-bottom:6px;text-align:center">📚 调用栈 Call Stack</div>'
        +   '<div id="' + prefix + '-stack" style="display:flex;flex-direction:column-reverse;gap:4px;min-height:70px"></div>'
        + '</div>'
        + '<div style="border:1px solid var(--purple);border-radius:8px;padding:8px">'
        +   '<div style="font-size:11px;color:var(--purple);margin-bottom:6px;text-align:center">🌐 Web API</div>'
        +   '<div id="' + prefix + '-webapi" style="display:flex;flex-direction:column;gap:4px;min-height:70px"></div>'
        + '</div>'
        + '<div style="border:1px solid var(--pink);border-radius:8px;padding:8px">'
        +   '<div style="font-size:11px;color:var(--pink);margin-bottom:6px;text-align:center">⚡ 微任务队列 Microtask</div>'
        +   '<div id="' + prefix + '-micro" style="display:flex;gap:4px;min-height:34px;flex-wrap:wrap"></div>'
        + '</div>'
        + '<div style="border:1px solid var(--yellow);border-radius:8px;padding:8px">'
        +   '<div style="font-size:11px;color:var(--yellow);margin-bottom:6px;text-align:center">📥 宏任务队列 Macrotask</div>'
        +   '<div id="' + prefix + '-macro" style="display:flex;gap:4px;min-height:34px;flex-wrap:wrap"></div>'
        + '</div>'
        + '</div>';
}
// 向事件循环某区域加一个标签块；zone: stack|webapi|micro|macro
function elPush(prefix, zone, label, color) {
    var box = document.getElementById(prefix + '-' + zone);
    if (!box) return null;
    var el = document.createElement('div');
    el.style.cssText = 'background:' + (color || 'rgba(0,229,255,.5)') + ';color:#000;border-radius:5px;padding:5px 9px;font-family:var(--mono);font-size:11px;text-align:center';
    el.innerHTML = label;
    box.appendChild(el);
    return el;
}
function elPop(prefix, zone) {
    var box = document.getElementById(prefix + '-' + zone);
    if (!box || !box.lastChild) return;
    var el = box.lastChild;
    el.style.opacity = '0';
    setTimeout(function() { if (el && el.parentNode) el.parentNode.removeChild(el); }, 260);
}
function elClearZone(prefix, zone) {
    var box = document.getElementById(prefix + '-' + zone);
    if (box) box.innerHTML = '';
}

/* —— Promise 状态机：pending → fulfilled / rejected —— */
function promiseState(prefix) {
    return '<div style="display:flex;align-items:center;justify-content:center;gap:18px;padding:18px">'
        + '<div id="' + prefix + '-pending" style="border:2px solid var(--yellow);border-radius:50%;width:96px;height:96px;display:flex;align-items:center;justify-content:center;flex-direction:column;color:var(--yellow);font-size:12px;transition:all .3s">⏳<br>pending</div>'
        + '<div style="display:flex;flex-direction:column;gap:18px">'
        +   '<div style="color:var(--text-dim);font-size:11px">─ resolve →</div>'
        +   '<div style="color:var(--text-dim);font-size:11px">─ reject →</div>'
        + '</div>'
        + '<div style="display:flex;flex-direction:column;gap:14px">'
        +   '<div id="' + prefix + '-fulfilled" style="border:2px solid var(--green);border-radius:12px;padding:12px 16px;color:var(--green);font-size:12px;opacity:.4;transition:all .3s">✓ fulfilled</div>'
        +   '<div id="' + prefix + '-rejected" style="border:2px solid var(--pink);border-radius:12px;padding:12px 16px;color:var(--pink);font-size:12px;opacity:.4;transition:all .3s">✗ rejected</div>'
        + '</div>'
        + '</div>';
}
// settle: 'fulfilled' | 'rejected'
function promiseSettle(prefix, settle) {
    var pend = document.getElementById(prefix + '-pending');
    var target = document.getElementById(prefix + '-' + settle);
    if (pend) { pend.style.opacity = '.3'; pend.style.transform = 'scale(.85)'; }
    if (target) { target.style.opacity = '1'; target.style.transform = 'scale(1.1)'; target.style.boxShadow = '0 0 16px currentColor'; }
}

/* —— 原型链：obj → prototype → Object.prototype → null（沿 __proto__ 向上查找）—— */
// links: ['dog', 'Dog.prototype', 'Object.prototype', 'null']
function protoChain(prefix, links) {
    const items = (links || []).map(function(l, i) {
        const arrow = i < links.length - 1 ? '<div style="text-align:center;color:var(--purple);font-size:11px;font-family:var(--mono)">↓ __proto__</div>' : '';
        const isNull = (l === 'null');
        return '<div id="' + prefix + '-pl-' + i + '" data-st="default" '
            + 'style="border:1px solid ' + (isNull ? 'var(--text-muted)' : 'var(--purple)') + ';border-radius:8px;padding:8px 14px;font-family:var(--mono);font-size:12px;color:' + (isNull ? 'var(--text-muted)' : 'var(--text)') + ';text-align:center;transition:all .25s">' + l + '</div>' + arrow;
    }).join('');
    return '<div style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px">' + items + '</div>';
}
function protoState(prefix, i, state) {
    var el = document.getElementById(prefix + '-pl-' + i);
    if (!el) return;
    var c = JS_STATE[state] || JS_STATE.default;
    el.style.background = c.bg; el.style.borderColor = c.bd; el.style.color = c.fg;
}

/* —— 数组单元格（数组方法 map/filter/reduce/排序）—— */
function arrayCells(prefix, values, opts) {
    opts = opts || {};
    const showIndex = opts.showIndex !== false;
    const cells = (values || []).map(function(v, i) {
        return '<div id="' + prefix + '-cell-' + i + '" data-st="default" '
            + 'style="min-width:42px;text-align:center;border:1px solid var(--border);border-radius:6px;overflow:hidden;transition:all .25s">'
            + (showIndex ? '<div style="font-size:9px;color:var(--text-muted);background:rgba(0,0,0,.3);padding:1px">' + i + '</div>' : '')
            + '<div class="' + prefix + '-val" style="font-family:var(--mono);font-size:15px;padding:9px 6px;color:var(--text)">' + v + '</div>'
            + '</div>';
    }).join('');
    return '<div id="' + prefix + '-row" style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">' + cells + '</div>';
}
function cellState(prefix, i, state) {
    var el = document.getElementById(prefix + '-cell-' + i);
    if (!el) return;
    var c = JS_STATE[state] || JS_STATE.default;
    el.style.background = c.bg; el.style.borderColor = c.bd;
    var val = el.querySelector('.' + prefix + '-val'); if (val) val.style.color = c.fg;
}
function cellValue(prefix, i, v) {
    var el = document.getElementById(prefix + '-cell-' + i);
    if (!el) return;
    var val = el.querySelector('.' + prefix + '-val'); if (val) val.textContent = v;
}

if (typeof window !== 'undefined') {
    window.Simulators = Simulators;
    window.codeHL = codeHL;
    window.codeHLClear = codeHLClear;
}
