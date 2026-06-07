// 验收：运行每个模拟器，确认它调用了 codeHL，且行号都在该知识点代码行数范围内。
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
sandbox.setTimeout = setTimeout; sandbox.clearTimeout = clearTimeout;
sandbox.setInterval = setInterval; sandbox.clearInterval = clearInterval;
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
    'data.js','utils.js','simulators-common.js',
    'simulators-1-gobasics.js','simulators-2-webbasics.js','simulators-3-stripe.js',
    'simulators-4-database.js','simulators-5-subscription.js','simulators-6-auth.js',
    'simulators-7-mailsec.js','simulators-8-admin.js','simulators-9-micro.js',
    'minisim.js','knowledgemap.js',
    'codes/code-1-gobasics.js','codes/code-2-webbasics.js','codes/code-3-stripe.js',
    'codes/code-4-database.js','codes/code-5-subscription.js','codes/code-6-auth.js',
    'codes/code-7-mailsec.js','codes/code-8-admin.js','codes/code-9-micro.js'
];
for (const f of files) {
    let src = fs.readFileSync(path.join(__dirname, f), 'utf8');
    if (f === 'data.js') src = 'window.KNOWLEDGE_DATA={};window.PREREQUISITE_DATA={};'
        + src.replace(/const KNOWLEDGE_DATA/, 'var KNOWLEDGE_DATA = window.KNOWLEDGE_DATA')
             .replace(/const PREREQUISITE_DATA/, 'var PREREQUISITE_DATA = window.PREREQUISITE_DATA')
        + '\nwindow.KNOWLEDGE_DATA=KNOWLEDGE_DATA;window.PREREQUISITE_DATA=PREREQUISITE_DATA;';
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

// 逐个串行执行：设置 activeFn，跑函数，等其所有定时器完成后再下一个
let i = 0;
function runNext() {
    if (i >= entries.length) return finish();
    const [mod, key] = entries[i++];
    const fnName = KD[mod].topics[key].simulate;
    const entry = (CD[mod] && CD[mod][key]) || '';
    const code = (entry && typeof entry === 'object') ? (entry.code || '') : entry;
    const maxLines = code.replace(/\r\n/g, '\n').split('\n').length;
    curMaxLines = maxLines;
    activeFn = fnName;
    stats[fnName] = { mod, calls: 0, oor: [], threw: null, maxLines };
    sandbox.window.__animSpeed = 5;
    try { Sim[fnName](mod); } catch (e) { stats[fnName].threw = e.message; }
    // 动画最长约 9s 原始时长，5x 速约 5.5s；给 8s 确保所有 setTimeout 全部跑完，
    // 避免上一函数的回调串扰到下一函数导致行号误判
    setTimeout(runNext, 8000);
}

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

runNext();
