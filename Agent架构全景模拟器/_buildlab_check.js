// 建造工坊独立验收：mock DOM + mock Utils 加载 code-buildlab.js + buildlab.js，
// 校验：① 9 阶段 render 可执行、goToStage 不抛异常、codeHL 行号不越界、代码面板含 cl-1..cl-N；
//       ② 真实交互链路——renderShell 注入 + bindControls 后，点击「下一/上一阶段」「时间轴节点」能切换阶段。
// 用法：node _buildlab_check.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

let curMaxLines = 0;          // 当前阶段代码真实行数（codeHL 上界）
let oorHits = [];            // 越界命中记录
let activeStage = null;

// —— mock 元素：支持 onclick 存取触发、data-stage 属性、class 标记 —— //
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
        // 测试辅助：触发点击
        click() { if (typeof this._onclick === 'function') this._onclick({ stopPropagation() {} }); }
    };
    return el;
}

const store = {};                 // id -> 元素（稳定复用，便于点击后再取同一元素）
const timelineNodes = [];         // 模拟时间轴节点集合（带 data-stage）

const sandbox = {};
sandbox.window = sandbox;
sandbox.navigator = {};
sandbox.console = console;
sandbox.Math = Math; sandbox.Date = Date; sandbox.Array = Array; sandbox.Object = Object;
sandbox.JSON = JSON;
sandbox.document = {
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
        // 时间轴节点选择器：返回预建的 9 个带 data-stage 的节点
        if (sel && sel.indexOf('bl-tl-node') >= 0) return timelineNodes;
        return [];
    },
    addEventListener() {}, body: mkEl()
};

// mock Utils：确定性定时器（同步抽干）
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
    explain() {},
    State: {
        setTimeout: (fn) => { if (typeof fn === 'function') timerQueue.push(fn); return timerQueue.length; },
        clearAll() { timerQueue = []; },
        setRunning() {}, isRunning() { return false; }
    }
};
sandbox.codeHL = function (lines) {
    const arr = Array.isArray(lines) ? lines : [lines];
    for (const n of arr) {
        if (n == null) continue;
        if (n < 1 || n > curMaxLines) oorHits.push({ stage: activeStage, line: n, max: curMaxLines });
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

// 1) 加载依赖文件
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

// 2) 阶段数组校验
const EXPECT = ['select', 'loop', 'tools', 'permission', 'context', 'memory', 'hooks', 'assemble', 'observability'];
const stageKeys = (BL.stages || []).map(s => s.key);
if (stageKeys.join(',') !== EXPECT.join(',')) {
    fail('阶段 key 顺序不符，期望 ' + EXPECT.join('/') + '，实际 ' + stageKeys.join('/'));
}
console.log('阶段数: ' + stageKeys.length + '（' + stageKeys.join(' → ') + '）');

// 3) 每阶段代码数据存在且非空
for (const k of EXPECT) {
    const d = CD[k];
    const code = d && typeof d === 'object' ? d.code : d;
    if (!code || String(code).trim().length < 20) fail('阶段 ' + k + ' 缺代码面板内容');
}

// 4) 逐阶段：render + goToStage + 抽干动画，校验越界 + 代码面板行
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

// 5) play/pause/reset 不抛异常
try { BL.reset(); drainTimers(); BL.pause(); BL.current(); } catch (e) { fail('play/pause/reset 抛错: ' + e.message); }

// 6) 真实交互链路：模拟接线方打开流程，验证按钮点击能切换阶段（覆盖"点下一阶段没反应"这类 bug）
//    步骤：renderShell 注入 → bindControls → 点击 #bl-next / #bl-prev / 时间轴节点 → current 应随之变化
(function interactionCheck() {
    if (typeof BL.bindControls !== 'function') {
        fail('未导出 bindControls，接线方无法绑定控制按钮事件（会导致按钮点击无反应）');
        return;
    }
    // 重置 mock：重建关键控件元素 + 9 个时间轴节点
    ['bl-prev', 'bl-next', 'bl-play', 'bl-reset', 'bl-root', 'bl-stage', 'bl-code', 'bl-explain', 'bl-timeline']
        .forEach(id => { store[id] = mkEl(); });
    timelineNodes.length = 0;
    EXPECT.forEach(k => {
        const node = mkEl('button');
        node.setAttribute('data-stage', k);
        node.dataset.stage = k;
        timelineNodes.push(node);
    });

    // 接线方真实流程：注入骨架 → 绑定控制 → 切到首阶段
    activeStage = 'select'; curMaxLines = 99;          // 放宽行号上界，避免点击链路里误报越界
    try {
        BL.renderShell();
        BL.bindControls();
        BL.goToStage('select');
        drainTimers();
    } catch (e) { fail('打开流程（renderShell+bindControls+goToStage）抛错: ' + e.message); return; }

    // 点击「下一阶段」：current 应从 select → loop
    const before = BL.current();
    const nextBtn = store['bl-next'];
    if (!nextBtn || typeof nextBtn.onclick !== 'function') {
        fail('#bl-next 未绑定 onclick —— 点「下一阶段」不会有反应');
        return;
    }
    try { nextBtn.click(); drainTimers(); } catch (e) { fail('点击 #bl-next 抛错: ' + e.message); return; }
    const after = BL.current();
    if (after === before || after !== 'loop') {
        fail('点击「下一阶段」后阶段未推进（' + before + ' → ' + after + '，期望 loop）');
    } else {
        console.log('✓ 交互：点击「下一阶段」 ' + before + ' → ' + after);
    }

    // 点击「上一阶段」：loop → select
    const prevBtn = store['bl-prev'];
    if (prevBtn && typeof prevBtn.onclick === 'function') {
        try { prevBtn.click(); drainTimers(); } catch (e) { fail('点击 #bl-prev 抛错: ' + e.message); }
        if (BL.current() !== 'select') fail('点击「上一阶段」后未回到 select（实际 ' + BL.current() + '）');
        else console.log('✓ 交互：点击「上一阶段」 loop → select');
    } else {
        fail('#bl-prev 未绑定 onclick');
    }

    // 点击时间轴节点（hooks）：应直接跳到该阶段
    const hooksNode = timelineNodes.find(n => n.getAttribute('data-stage') === 'hooks');
    if (hooksNode && typeof hooksNode.onclick === 'function') {
        try { hooksNode.click(); drainTimers(); } catch (e) { fail('点击时间轴节点抛错: ' + e.message); }
        if (BL.current() !== 'hooks') fail('点击时间轴节点 hooks 后未跳转（实际 ' + BL.current() + '）');
        else console.log('✓ 交互：点击时间轴节点 → hooks');
    } else {
        fail('时间轴节点未绑定 onclick —— 点节点不会切换阶段');
    }
})();

console.log('\n' + (problems === 0 ? '✅ 建造工坊验收通过，无任何问题' : '❌ 发现 ' + problems + ' 个问题'));
process.exit(problems ? 1 : 0);
