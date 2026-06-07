// 建造工坊独立验收（64 位）：mock DOM + mock Utils 加载 codes/code-buildlab.js + buildlab.js，
// 校验：① 10 阶段 render 可执行、goToStage 不抛异常、codeHL 行号不越界、代码面板含 cl-1..cl-N；
//       ② 真实交互链路——renderShell 注入 + bindControls 后，点击「下一/上一阶段」「时间轴节点」能切换阶段。
// 用法：node _buildlab_check.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

let curMaxLines = 0;          // 当前阶段代码真实行数（codeHL 上界）
let oorHits = [];            // 越界命中记录
let activeStage = null;

function mkEl(tag) {
    const handlers = {};
    const el = {
        _tag: tag || 'div', _html: '', _txt: '', _onclick: null,
        _attrs: {}, dataset: {}, _class: {},
        style: new Proxy({}, { get: () => '', set: () => true }),
        classList: {
            add(c) { el._class[c] = true; }, remove(c) { delete el._class[c]; },
            toggle(c, f) { el._class[c] = (f === undefined) ? !el._class[c] : !!f; },
            contains(c) { return !!el._class[c]; }
        },
        set innerHTML(v) { this._html = String(v); }, get innerHTML() { return this._html; },
        set textContent(v) { this._txt = String(v); }, get textContent() { return this._txt; },
        set outerHTML(v) { this._html = String(v); }, get outerHTML() { return this._html; },
        set onclick(v) { this._onclick = v; }, get onclick() { return this._onclick; },
        appendChild() {}, removeChild() {}, remove() {}, insertBefore() {},
        setAttribute(k, v) { this._attrs[k] = v; }, getAttribute(k) { return this._attrs[k] != null ? this._attrs[k] : null; },
        removeAttribute(k) { delete this._attrs[k]; },
        querySelector() { return mkEl(); }, querySelectorAll() { return []; },
        addEventListener(ev, fn) { (handlers[ev] = handlers[ev] || []).push(fn); },
        getBoundingClientRect() { return { top: 0, left: 0, bottom: 0, right: 0, width: 0, height: 0 }; },
        get firstElementChild() { return mkEl(); }, get children() { return []; },
        scrollIntoView() {}, scrollTo() {}, focus() {}, select() {}, lastChild: null,
        click() { if (typeof this._onclick === 'function') this._onclick({ stopPropagation() {}, target: this }); }
    };
    return el;
}

const store = {};
const timelineNodes = [];

const sandbox = {};
sandbox.window = sandbox;
sandbox.navigator = {};
sandbox.console = console;
sandbox.Math = Math; sandbox.Date = Date; sandbox.Array = Array; sandbox.Object = Object;
sandbox.JSON = JSON; sandbox.Proxy = Proxy;
sandbox.document = {
    readyState: 'complete',
    getElementById: (id) => {
        const m = /^cl-(\d+)$/.exec(id);
        if (m) {
            const n = Number(m[1]);
            if (n < 1 || n > curMaxLines) return null;   // 越界行 → null（codeHL 应跳过）
        }
        return store[id] || (store[id] = mkEl());
    },
    createElement: (t) => mkEl(t),
    querySelector: () => mkEl(),
    querySelectorAll: (sel) => {
        if (sel && sel.indexOf('bl-tl-node') >= 0) return timelineNodes;
        return [];
    },
    addEventListener() {}, body: mkEl()
};

let timerQueue = [];
function drainTimers() {
    let guard = 0;
    while (timerQueue.length && guard < 100000) {
        const t = timerQueue.shift();
        try { t(); } catch (e) { throw new Error('[' + activeStage + '] 定时器回调抛错: ' + e.message); }
        guard++;
    }
}
sandbox.Utils = {
    $: (id) => sandbox.document.getElementById(id),
    log() {},
    explain() {},
    State: {
        setTimeout: (fn) => { if (typeof fn === 'function') timerQueue.push(fn); return timerQueue.length; },
        clearAll() { timerQueue = []; },
        setRunning() {}, isRunning() { return false; }
    }
};
// 模拟项目真实的 codeHL：按 #cl-N 找元素（越界 id 返回 null），记录越界命中
sandbox.codeHL = function (lines) {
    if (lines === undefined || lines === null) return;
    const arr = Array.isArray(lines) ? lines : [lines];
    for (const n of arr) {
        if (n == null || n < 1) continue;
        if (n > curMaxLines) { oorHits.push({ stage: activeStage, line: n, max: curMaxLines }); continue; }
        sandbox.document.getElementById('cl-' + n);
    }
};
sandbox.codeHLClear = function () {};

vm.createContext(sandbox);

function load(f) {
    const src = fs.readFileSync(path.join(__dirname, f), 'utf8');
    vm.runInContext(src, sandbox, { filename: f });
}

let problems = 0;
function fail(msg) { console.log('✗ ' + msg); problems++; }

try {
    load('codes/code-buildlab.js');
    load('buildlab.js');
} catch (e) {
    console.log('✗ 加载失败: ' + e.message);
    process.exit(1);
}

const BL = sandbox.window.BuildLab;
const CD = sandbox.window.CODE_DATA_BUILDLAB;
if (!BL) { console.log('✗ window.BuildLab 未导出'); process.exit(1); }
if (!CD) { console.log('✗ window.CODE_DATA_BUILDLAB 未导出'); process.exit(1); }

const EXPECT = ['boot', 'longmode', 'gdt', 'interrupt', 'memory', 'graphics', 'disk', 'fs', 'task', 'syscall'];
const stageKeys = (BL.stages || []).map(s => s.key);
if (stageKeys.join(',') !== EXPECT.join(',')) {
    fail('阶段 key 顺序不符，期望 ' + EXPECT.join('/') + '，实际 ' + stageKeys.join('/'));
}
console.log('阶段数: ' + stageKeys.length + '（' + stageKeys.join(' → ') + '）');

// 每阶段代码数据存在且非空，且 lineCounts 与真实行数一致
for (const k of EXPECT) {
    const d = CD[k];
    const code = d && typeof d === 'object' ? d.code : d;
    if (!code || String(code).trim().length < 20) { fail('阶段 ' + k + ' 缺代码面板内容'); continue; }
    const realLines = String(code).replace(/\r\n/g, '\n').split('\n').length;
    const declared = (BL.lineCounts || {})[k];
    if (declared !== realLines) fail('阶段 ' + k + ' lineCounts(' + declared + ') 与真实行数(' + realLines + ') 不一致');
}

try { store['buildlab-content'] = mkEl(); BL.renderShell(); } catch (e) { fail('renderShell 抛错: ' + e.message); }

for (const k of EXPECT) {
    activeStage = k;
    const d = CD[k];
    const code = d && typeof d === 'object' ? d.code : d;
    curMaxLines = String(code).replace(/\r\n/g, '\n').split('\n').length;
    oorHits = [];
    timerQueue = [];
    let html;
    try { html = BL.render(k); } catch (e) { fail(k + ' render 抛错: ' + e.message); continue; }
    if (typeof html !== 'string' || html.indexOf('code-line') < 0 || html.indexOf('cl-1"') < 0) {
        fail(k + ' render 输出缺 code-line / cl-1');
    }
    if (html.indexOf('id="cl-' + curMaxLines + '"') < 0) {
        fail(k + ' render 输出缺末行 cl-' + curMaxLines);
    }
    try { BL.goToStage(k); drainTimers(); }
    catch (e) { fail(k + ' goToStage/动画抛错: ' + e.message); continue; }
    if (oorHits.length) {
        fail(k + ' codeHL 行号越界: ' + oorHits.map(h => h.line + '(max' + h.max + ')').join(','));
    } else {
        console.log('✓ ' + k + ' 动画 OK（codeHL 行号 ≤ ' + curMaxLines + '，无越界，无异常）');
    }
}

try { BL.reset(); drainTimers(); BL.pause(); BL.current(); } catch (e) { fail('play/pause/reset 抛错: ' + e.message); }

(function interactionCheck() {
    if (typeof BL.bindControls !== 'function') {
        fail('未导出 bindControls，接线方无法绑定控制按钮事件');
        return;
    }
    ['bl-prev', 'bl-next', 'bl-play', 'bl-reset', 'bl-root', 'bl-stage', 'bl-code', 'bl-explain', 'bl-timeline']
        .forEach(id => { store[id] = mkEl(); });
    timelineNodes.length = 0;
    EXPECT.forEach(k => {
        const node = mkEl('button');
        node.setAttribute('data-stage', k);
        node.dataset.stage = k;
        timelineNodes.push(node);
    });

    activeStage = 'boot'; curMaxLines = 99;
    try {
        BL.renderShell();
        BL.bindControls();
        BL.goToStage('boot');
        drainTimers();
    } catch (e) { fail('打开流程（renderShell+bindControls+goToStage）抛错: ' + e.message); return; }

    const before = BL.current();
    const nextBtn = store['bl-next'];
    if (!nextBtn || typeof nextBtn.onclick !== 'function') {
        fail('#bl-next 未绑定 onclick —— 点「下一阶段」不会有反应');
        return;
    }
    try { nextBtn.click(); drainTimers(); } catch (e) { fail('点击 #bl-next 抛错: ' + e.message); return; }
    const after = BL.current();
    if (after === before || after !== 'longmode') {
        fail('点击「下一阶段」后阶段未推进（' + before + ' → ' + after + '，期望 longmode）');
    } else {
        console.log('✓ 交互：点击「下一阶段」 ' + before + ' → ' + after);
    }

    const prevBtn = store['bl-prev'];
    if (prevBtn && typeof prevBtn.onclick === 'function') {
        try { prevBtn.click(); drainTimers(); } catch (e) { fail('点击 #bl-prev 抛错: ' + e.message); }
        if (BL.current() !== 'boot') fail('点击「上一阶段」后未回到 boot（实际 ' + BL.current() + '）');
        else console.log('✓ 交互：点击「上一阶段」 longmode → boot');
    } else {
        fail('#bl-prev 未绑定 onclick');
    }

    const tNode = timelineNodes.find(n => n.getAttribute('data-stage') === 'task');
    if (tNode && typeof tNode.onclick === 'function') {
        try { tNode.click(); drainTimers(); } catch (e) { fail('点击时间轴节点抛错: ' + e.message); }
        if (BL.current() !== 'task') fail('点击时间轴节点 task 后未跳转（实际 ' + BL.current() + '）');
        else console.log('✓ 交互：点击时间轴节点 → task');
    } else {
        fail('时间轴节点未绑定 onclick —— 点节点不会切换阶段');
    }
})();

console.log('\n' + (problems === 0 ? '✅ 建造工坊验收通过，无任何问题' : '❌ 发现 ' + problems + ' 个问题'));
process.exit(problems ? 1 : 0);
