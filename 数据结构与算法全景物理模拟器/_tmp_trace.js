// 捕获每个目标函数的 (explain 文本, codeHL 行号 -> 对应代码文本) 步骤序列
const fs = require('fs');
const path = require('path');
const vm = require('vm');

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
    getElementById: () => mkEl(),
    createElement: () => mkEl(), querySelectorAll: () => [], addEventListener() {}, body: mkEl()
};
vm.createContext(sandbox);

const files = [
    'data.js','utils.js','simulators-common.js','simulators-5-treesheaps.js',
    'minisim.js','codes/code-5-treesheaps.js'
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

const targets = {
    stackIntro: 'stack-intro', stackArray: 'stack-array', stackLinkedList: 'stack-linkedlist',
    queueAdt: 'queue-adt', queueArray: 'queue-array', circularQueue: 'circular-queue',
    queueLinkedList: 'queue-linkedlist', redBlackTree: 'red-black-tree'
};

let log = [];
let curLines = [];
sandbox.codeHL = function(lines) {
    const arr = Array.isArray(lines) ? lines : [lines];
    log.push({ type: 'HL', lines: arr, texts: arr.map(n => (n + ': ' + (curLines[n-1] !== undefined ? curLines[n-1] : '<越界>'))) });
};
sandbox.codeHLClear = function() {};
sandbox.window.Utils.explain = function(msg, type) {
    log.push({ type: 'EX', msg: msg, lvl: type });
};

const names = process.argv.slice(2);
const run = names.length ? names : Object.keys(targets);

let i = 0;
function next() {
    if (i >= run.length) { process.exit(0); return; }
    const fn = run[i++];
    const key = targets[fn];
    curLines = CD.treesheaps[key].replace(/\r\n/g,'\n').split('\n');
    log = [];
    sandbox.window.__animSpeed = 5;
    console.log('\n########## ' + fn + '  (code: ' + key + ', ' + curLines.length + ' 行) ##########');
    try { Sim[fn]('treesheaps'); } catch(e) { console.log('THREW: ' + e.message); }
    setTimeout(() => {
        log.forEach(e => {
            if (e.type === 'EX') console.log('  [explain/' + (e.lvl||'') + '] ' + e.msg);
            else console.log('      └─HL ' + JSON.stringify(e.lines) + '  =>  ' + e.texts.join('  |  '));
        });
        next();
    }, 9000);
}
next();
