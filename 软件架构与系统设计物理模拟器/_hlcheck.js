// 验收：运行每个模拟器，确认它调用了 codeHL，且行号都在该知识点参考面板的行数范围内。
// 用法：node _hlcheck.js [模块key]   不传则检查全部模块
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const targetMod = process.argv[2] || null;
let curMaxLines = 0;

function mkEl() {
    const el = {
        style: { cssText: '', setProperty() {} },
        classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
        _children: [], dataset: {},
        set innerHTML(v) { this._html = v; }, get innerHTML() { return this._html || ''; },
        appendChild(c) { this._children.push(c); return c; },
        removeChild() {}, remove() {},
        setAttribute() {}, getAttribute() { return null; }, removeAttribute() {},
        querySelector() { return mkEl(); }, querySelectorAll() { return []; },
        addEventListener() {}, getBoundingClientRect() { return { top: 0, left: 0, bottom: 0, right: 0, width: 0, height: 0 }; },
        set textContent(v) { this._txt = v; }, get textContent() { return this._txt || ''; },
        insertBefore() {}, set onclick(v) {}, lastChild: null, scrollIntoView() {}
    };
    return el;
}

const sandbox = {};
sandbox.window = sandbox;
sandbox.navigator = {}; sandbox.console = console;

// 确定性假定时器：把 setTimeout 回调按延迟排队，由 drainTimers() 同步抽干，
// 不做真实等待。这样既快，又能保证「逐函数抽干」时不会与下一个函数串扰。
let timerQueue = [];
let timerId = 1;
sandbox.setTimeout = function(fn, ms) {
    if (typeof fn === 'function') timerQueue.push({ id: timerId, ms: ms || 0, fn });
    return timerId++;
};
sandbox.clearTimeout = function(id) { timerQueue = timerQueue.filter(t => t.id !== id); };
sandbox.setInterval = function() { return 0; };   // 模拟器不应使用 setInterval
sandbox.clearInterval = function() {};
function drainTimers() {
    // 反复执行直到没有待处理定时器（回调里可能再排新定时器）
    let guard = 0;
    while (timerQueue.length && guard < 100000) {
        timerQueue.sort((a, b) => a.ms - b.ms);
        const t = timerQueue.shift();
        try { t.fn(); } catch (e) { if (activeFn && stats[activeFn]) stats[activeFn].threw = e.message; }
        guard++;
    }
}
sandbox.Math = Math; sandbox.Date = Date; sandbox.Array = Array; sandbox.Object = Object;
sandbox.document = {
    getElementById: (id) => {
        const m = /^cl-(\d+)$/.exec(id);
        if (m) { const n = Number(m[1]); return (n >= 1 && n <= curMaxLines) ? mkEl() : null; }
        return mkEl();
    },
    createElement: () => mkEl(), querySelectorAll: () => [], addEventListener() {}, body: mkEl()
};
vm.createContext(sandbox);

const files = [
    'data.js', 'utils.js', 'simulators-common.js',
    'simulators.js', 'simulators-quality.js', 'simulators-api.js',
    'simulators-db.js', 'simulators-stream.js', 'simulators-cases.js',
    'minisim.js', 'knowledgemap.js',
    'codes/code-1-intro.js', 'codes/code-2-quality.js', 'codes/code-3-api-blocks.js',
    'codes/code-4-db-patterns.js', 'codes/code-5-stream.js', 'codes/code-6-bigdata-cases.js'
];
for (const f of files) {
    let src = fs.readFileSync(path.join(__dirname, f), 'utf8');
    if (f === 'data.js') src = 'window.KNOWLEDGE_DATA={};window.PREREQUISITE_DATA={};'
        + src.replace(/const KNOWLEDGE_DATA/, 'var KNOWLEDGE_DATA = window.KNOWLEDGE_DATA')
             .replace(/const PREREQUISITE_DATA/, 'var PREREQUISITE_DATA = window.PREREQUISITE_DATA')
        + '\nwindow.KNOWLEDGE_DATA=KNOWLEDGE_DATA;window.PREREQUISITE_DATA=PREREQUISITE_DATA;';
    if (f === 'utils.js') src = src + '\nif(typeof Utils!=="undefined")window.Utils=Utils;';
    if (f === 'simulators.js') src = src + '\nif(typeof Simulators!=="undefined")window.Simulators=Simulators;';
    vm.runInContext(src, sandbox, { filename: f });
}

const KD = sandbox.window.KNOWLEDGE_DATA;
const Sim = sandbox.window.Simulators;
const CD = sandbox.window.CODE_DATA;

// 收集每个函数的 codeHL 调用
const stats = {};   // fnName -> {calls, oor[], threw}
let activeFn = null;
sandbox.codeHL = function(lines) {
    if (!activeFn) return;
    const arr = Array.isArray(lines) ? lines : [lines];
    for (const n of arr) {
        if (n == null) continue;
        stats[activeFn].calls++;
        if (n < 1 || n > stats[activeFn].maxLines) stats[activeFn].oor.push(n);
    }
};
sandbox.codeHLClear = function() {};

const entries = [];
for (const mod in KD) {
    if (targetMod && mod !== targetMod) continue;
    for (const key in KD[mod].topics) entries.push([mod, key]);
}

// 逐个串行执行：设置 activeFn，跑函数，再同步抽干它排下的所有定时器
for (let i = 0; i < entries.length; i++) {
    const [mod, key] = entries[i];
    const fnName = KD[mod].topics[key].simulate;
    const entry = (CD && CD[mod] && CD[mod][key]) || '';
    const code = (entry && typeof entry === 'object') ? (entry.code || '') : entry;
    const maxLines = (code || '').replace(/\r\n/g, '\n').split('\n').length;
    curMaxLines = maxLines;
    activeFn = fnName;
    stats[fnName] = { mod, calls: 0, oor: [], threw: null, maxLines };
    sandbox.window.__animSpeed = 5;
    timerQueue = [];                 // 清掉上一函数残留定时器，避免串扰
    try { Sim[fnName](mod); } catch (e) { stats[fnName].threw = e.message; }
    drainTimers();                   // 同步跑完该函数所有 setTimeout 回调
}
finish();

function finish() {
    let wired = 0; const nowire = [], oor = [], errs = [];
    for (const fn in stats) {
        const s = stats[fn];
        if (s.threw) errs.push(fn + ': ' + s.threw);
        if (s.calls > 0) wired++; else nowire.push(s.mod + '.' + fn);
        if (s.oor.length) oor.push(fn + ' -> [' + s.oor.join(',') + '] (max ' + s.maxLines + ')');
    }
    console.log('\n==== 代码联动高亮验收 ' + (targetMod ? '(' + targetMod + ')' : '(全部)') + ' ====');
    console.log('函数总数: ' + entries.length);
    console.log('已接入 codeHL: ' + wired);
    console.log('未接入: ' + nowire.length + (nowire.length ? ' -> ' + nowire.join(', ') : ''));
    console.log('行号越界: ' + oor.length + (oor.length ? ' -> ' + oor.join(' | ') : ''));
    console.log('运行异常: ' + errs.length + (errs.length ? ' -> ' + errs.join(' | ') : ''));
    const ok = (nowire.length === 0 && oor.length === 0 && errs.length === 0);
    console.log(ok ? '\n✅ 全部函数已正确接入代码联动高亮' : '\n❌ 存在未接入/越界/异常');
    process.exit(ok ? 0 : 1);
}
