// 可复用验收脚本：校验各模块动画函数的 codeHL 行号是否都在对应知识点代码行数范围内（不越界），
// 并检查每个有代码的知识点函数都调用了 codeHL。
//
// 用法：node _hlcheck.js            // 校验所有已建 codes 的模块
//       node _hlcheck.js comm proto // 只校验指定模块
//
// 原理：vm 加载 data.js + codes/code-*.js 拿到 simulate->key、key->代码行数；
//       正则提取 simulators-N-*.js 里每个 Simulators.fn 的 codeHL(...) 行号逐一核对。
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const DIR = __dirname;
const read = f => fs.readFileSync(path.join(DIR, f), 'utf8');

// 模块 key -> 分模块模拟器文件名
const MOD_FILE = {
    comm: 'simulators-1-comm.js', proto: 'simulators-2-proto.js', sec: 'simulators-3-sec.js',
    https: 'simulators-4-https.js', exec: 'simulators-5-exec.js', proxy: 'simulators-6-proxy.js',
    arch: 'simulators-7-arch.js', lb: 'simulators-8-lb.js', cases: 'simulators-9-cases.js',
    kernel: 'simulators-10-kernel.js', fullstack: 'simulators-11-fullstack.js'
};

// 加载 data.js 与所有 codes/code-*.js
const sandbox = { window: {}, module: {} };
vm.createContext(sandbox);
vm.runInContext(read('data.js'), sandbox);
const codesDir = path.join(DIR, 'codes');
if (fs.existsSync(codesDir)) {
    fs.readdirSync(codesDir).filter(f => /^code-.*\.js$/.test(f))
        .forEach(f => vm.runInContext(read(path.join('codes', f)), sandbox));
}
const KNOWLEDGE = sandbox.KNOWLEDGE_DATA || (sandbox.module.exports && sandbox.module.exports.KNOWLEDGE_DATA);
const CODE = sandbox.window.CODE_DATA || {};

// 待校验模块：命令行指定，或所有已建 CODE_DATA 的模块
let mods = process.argv.slice(2);
if (mods.length === 0) mods = Object.keys(CODE);

let totalProblems = 0, totalChecked = 0;
mods.forEach(mod => {
    if (!KNOWLEDGE[mod]) { console.log('!! 未知模块: ' + mod); totalProblems++; return; }
    if (!CODE[mod]) { console.log('!! 模块 ' + mod + ' 尚无 CODE_DATA（codes/code-' + mod + '.js 未建）'); return; }
    const file = MOD_FILE[mod];
    if (!file || !fs.existsSync(path.join(DIR, file))) { console.log('!! 找不到模拟器文件: ' + file); totalProblems++; return; }

    console.log('\n===== 模块 ' + mod + '（' + file + '）=====');
    const topics = KNOWLEDGE[mod].topics;
    const sim2key = {};
    for (const key in topics) sim2key[topics[key].simulate] = key;
    const key2lines = {};
    for (const key in CODE[mod]) key2lines[key] = CODE[mod][key].replace(/\r\n/g, '\n').split('\n').length;

    const src = read(file);
    const defRe = /^Simulators\.(\w+)\s*=\s*function/gm;
    const starts = [];
    let m;
    while ((m = defRe.exec(src)) !== null) starts.push({ name: m[1], idx: m.index });

    starts.forEach((st, i) => {
        const key = sim2key[st.name];
        if (!key) return; // 该函数不是本模块知识点（理论上不会发生）
        const end = i + 1 < starts.length ? starts[i + 1].idx : src.length;
        const body = src.slice(st.idx, end);
        const maxLine = key2lines[key];
        if (!maxLine) { console.log('x ' + st.name + '(' + key + ') 在 CODE_DATA.' + mod + ' 无代码'); totalProblems++; return; }

        const hlRe = /codeHL\(\s*(\[[^\]]*\]|\d+)\s*\)/g;
        let h, nums = [];
        while ((h = hlRe.exec(body)) !== null) {
            const parts = h[1].replace(/[\[\]\s]/g, '').split(',').filter(Boolean).map(Number);
            nums.push.apply(nums, parts);
        }
        totalChecked++;
        if (nums.length === 0) { console.log('x ' + st.name + '(' + key + ') 未调用 codeHL'); totalProblems++; return; }
        const over = nums.filter(n => n < 1 || n > maxLine);
        if (over.length) {
            console.log('x ' + st.name + '(' + key + ') 行号越界 ' + JSON.stringify(over) + '（代码共 ' + maxLine + ' 行）');
            totalProblems++;
        } else {
            console.log('OK ' + st.name + '(' + key + ') codeHL ' + nums.length + ' 处，范围 1..' + maxLine);
        }
    });
});

console.log('\n校验函数数=' + totalChecked + '，问题数=' + totalProblems);
console.log(totalProblems === 0 ? 'PASS codeHL 行号全部对齐' : 'FAIL 存在越界/缺失');
process.exit(totalProblems === 0 ? 0 : 1);
