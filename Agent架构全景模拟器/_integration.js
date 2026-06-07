// 全站集成终检：按 index.html 的脚本顺序在共享全局加载所有文件，
// 逐项验证 模拟器/小模拟器/知识图谱/参考面板 全部贯通。
// 用法：node _integration.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const store = {};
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
        addEventListener() {},
        getBoundingClientRect() { return { top: 0, left: 0, bottom: 0, right: 0, width: 0, height: 0 }; },
        set textContent(v) { this._txt = v; }, get textContent() { return this._txt || ''; },
        insertBefore() {}, set onclick(v) {}, lastChild: null, select() {}, focus() {}, scrollIntoView() {},
        get firstElementChild() { return mkEl(); }, get children() { return []; }
    };
    return el;
}

const sandbox = {};
sandbox.window = sandbox;
sandbox.navigator = {};
sandbox.console = console;
sandbox.setTimeout = setTimeout; sandbox.clearTimeout = clearTimeout;
sandbox.setInterval = setInterval; sandbox.clearInterval = clearInterval;
sandbox.Math = Math; sandbox.Date = Date;
let initFn = null;
sandbox.document = {
    getElementById: (id) => store[id] || (store[id] = mkEl()),
    createElement: () => mkEl(),
    querySelectorAll: () => [],
    addEventListener: (ev, fn) => { if (ev === 'DOMContentLoaded') initFn = fn; },
    body: mkEl()
};
vm.createContext(sandbox);

// 解析 index.html 的脚本加载顺序，确保和真实页面一致
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const scripts = [];
const re = /<script src="([^"]+)"><\/script>/g;
let m;
while ((m = re.exec(html)) !== null) scripts.push(m[1]);
console.log('index.html 脚本顺序: ' + scripts.length + ' 个');

let problems = 0;
for (const f of scripts) {
    let src = fs.readFileSync(path.join(__dirname, f), 'utf8');
    if (f === 'data.js') {
        src = 'window.KNOWLEDGE_DATA={};window.PREREQUISITE_DATA={};' + src
            + '\nwindow.KNOWLEDGE_DATA=KNOWLEDGE_DATA;window.PREREQUISITE_DATA=PREREQUISITE_DATA;';
    }
    if (f === 'utils.js') {
        src = src + '\nif(typeof Utils!=="undefined")window.Utils=Utils;';
    }
    if (f === 'simulators.js') {
        src = src + '\nif(typeof Simulators!=="undefined")window.Simulators=Simulators;';
    }
    if (f === 'minisim.js') {
        src = src + '\nif(typeof MiniSimulators!=="undefined")window.MiniSimulators=MiniSimulators;';
    }
    if (f === 'knowledgemap.js') {
        src = src + '\nif(typeof KnowledgeMap!=="undefined")window.KnowledgeMap=KnowledgeMap;';
    }
    try { vm.runInContext(src, sandbox, { filename: f }); }
    catch (e) { console.log('✗ 加载失败 ' + f + ': ' + e.message); problems++; }
}

const W = sandbox;
const KD = W.KNOWLEDGE_DATA, PD = W.PREREQUISITE_DATA;
const Sim = W.Simulators, Mini = W.MiniSimulators, KMap = W.KnowledgeMap, CD = W.CODE_DATA, Utils = W.Utils;

// 1) 模块/知识点数量
let topicN = 0, modN = 0;
for (const mod in KD) { modN++; topicN += Object.keys(KD[mod].topics).length; }
console.log('模块 ' + modN + '，知识点 ' + topicN);

// 2) 每个知识点：模拟函数存在 + 可执行 + 有参考面板内容
let simOK = 0, codeOK = 0;
for (const mod in KD) {
    for (const k in KD[mod].topics) {
        const fn = KD[mod].topics[k].simulate;
        if (typeof Sim[fn] === 'function') {
            try { Utils.State.clearAll(); Sim[fn](mod); simOK++; }
            catch (e) { console.log('✗ ' + fn + ' 执行抛错: ' + e.message); problems++; }
        } else { console.log('✗ 缺模拟函数 ' + mod + '.' + fn); problems++; }
        const entry = CD && CD[mod] && CD[mod][k];
        const codeStr = (entry && typeof entry === 'object') ? (entry.code || '') : (entry || '');
        if (codeStr && codeStr.trim().length > 20) codeOK++;
        else { console.log('✗ 缺参考面板内容 ' + mod + '.' + k); problems++; }
    }
}
console.log('模拟函数执行 OK ' + simOK + '，参考面板就位 ' + codeOK);

// 3) 前置知识
let miniOK = 0, miniN = 0;
for (const cat in PD) for (const kw of PD[cat].keywords) {
    miniN++;
    if (typeof Mini[kw.sim] === 'function') {
        try { Mini[kw.sim](mkEl()); miniOK++; } catch (e) { console.log('✗ mini ' + kw.sim + ': ' + e.message); problems++; }
    } else { console.log('✗ 缺小模拟 ' + kw.sim); problems++; }
}
console.log('前置知识 ' + miniN + '，小模拟执行 OK ' + miniOK);

// 4) 知识图谱 6 tab + 词典覆盖
const tabs = ['story', 'overview', 'journey', 'layers', 'decision', 'practice'];
let allHtml = '';
for (const t of tabs) {
    try { const h = KMap.render(t); allHtml += h; if (typeof h !== 'string' || h.length < 50) { console.log('✗ tab 渲染异常 ' + t); problems++; } }
    catch (e) { console.log('✗ tab ' + t + ': ' + e.message); problems++; }
}
const terms = new Set();
for (const rx of [/class="tech"[^>]*>([^<]+)</g, /class="arch-node"[^>]*>([^<]+)</g, /class="seq-tag"[^>]*>([^<]+)</g]) {
    let mm; while ((mm = rx.exec(allHtml)) !== null) terms.add(mm[1].trim());
}
let missTerm = 0;
for (const t of terms) if (!KMap.glossary[t]) { console.log('✗ 词典缺 ' + t); missTerm++; problems++; }
console.log('知识图谱 6 tab 渲染 OK，关键词 ' + terms.size + ' 词典缺 ' + missTerm);

// 5) init 全流程（渲染首模块 + 参考面板）
try { if (initFn) initFn(); } catch (e) { console.log('✗ init 出错: ' + e.message); problems++; }
const mainHtml = store['main-content'] ? store['main-content'].innerHTML : '';
if (mainHtml.indexOf('参考面板') >= 0 && mainHtml.indexOf('code-line') >= 0) console.log('init 渲染 OK（含参考面板 + 逐行高亮容器）');
else { console.log('✗ init 渲染缺参考面板'); problems++; }

console.log('\n' + (problems === 0 ? '✅ 全站集成终检通过，无任何问题' : '❌ 发现 ' + problems + ' 个问题'));
process.exit(problems ? 1 : 0);
