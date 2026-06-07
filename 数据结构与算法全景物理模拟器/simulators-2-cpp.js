/**
 * 🧰 模块二 · C/C++ 编程基础 —— 主面板模拟器
 *
 * 对应课程章节：02（数组/结构体/指针/引用/函数/参数传递/类/模板）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染真实算法动画。
 *
 * 约定（与 simulators-1-basics.js 一致）：
 *   - 所有定时器使用 State.setTimeout（禁止裸 setTimeout）
 *   - 所有 DOM 访问用 if ($('xxx')) 防御
 *   - 自定义 id 统一加 cpp- 前缀，避免与其它模块冲突
 *   - 结尾必须 State.setRunning(mod, false)
 *
 * 公共助手 spd / viz / setMetrics / pendingSim 定义在 simulators-common.js（先加载）。
 */

var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== 1. 数组基础 ====================
Simulators.arraysBasics = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 数组基础 =====', 'info');
    explain('数组把同类型元素连续存放在内存里，地址 = 基址 + 下标 × 元素大小。', 'info');
    setMetrics('0', '-', 'O(1) 访问');

    const base = 200, size = 4;
    const arr = [10, 20, 30, 40, 50];

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">int A[5] = {10,20,30,40,50}; 元素大小 ${size} 字节，基址 ${base}</div>
            <div id="cpp-arr-row" style="display:flex;gap:6px;margin-bottom:14px">
                ${arr.map((v, i) => `
                    <div id="cpp-arr-${i}" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:6px;overflow:hidden">
                        <div style="font-size:10px;color:var(--text-muted);background:rgba(0,0,0,.3);padding:2px">[${i}] · ${base + i * size}</div>
                        <div style="font-family:var(--mono);font-size:16px;padding:10px 0;color:var(--blue)">${v}</div>
                    </div>
                `).join('')}
            </div>
            <div id="cpp-arr-pipe" class="viz-stage" style="height:36px;background:rgba(0,0,0,.3);border-radius:6px;margin-bottom:10px"></div>
            <div id="cpp-arr-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备随机访问...</div>
        </div>
    `);

    const accesses = [2, 4, 0];
    accesses.forEach((idx, step) => {
        State.setTimeout(() => {
            const addr = base + idx * size;
            for (let i = 0; i < arr.length; i++) {
                if ($(`cpp-arr-${i}`)) $(`cpp-arr-${i}`).style.outline = 'none';
            }
            if ($(`cpp-arr-${idx}`)) {
                $(`cpp-arr-${idx}`).classList.add('node-flash');
                $(`cpp-arr-${idx}`).style.outline = '2px solid var(--yellow)';
            }
            flyBall($('cpp-arr-pipe'), { dir: 'l2r', label: `[${idx}]`, color: 'var(--yellow)', dur: '0.7s', top: '50%' });
            explain(`访问 A[${idx}]：地址 = ${base} + ${idx}×${size} = ${addr}，直接定位，O(1)。`, 'info');
            codeHL([4, 16]);
            if ($('cpp-arr-status')) $('cpp-arr-status').textContent = `A[${idx}] = ${arr[idx]}（地址 ${addr}）一步到位`;
            setMetrics(String(step + 1), `访问 ${step + 1} 次`);
        }, spd(600 + step * 1100));
    });

    State.setTimeout(() => {
        explain('✓ 因为地址可由公式直接算出，任意下标访问都是常数时间 O(1)。', 'success');
        if ($('cpp-arr-status')) $('cpp-arr-status').textContent = '✓ 连续内存 + 公式寻址 = 随机访问 O(1)';
        State.setRunning(mod, false);
    }, spd(600 + accesses.length * 1100));
};

// ==================== 2. 结构体 ====================
Simulators.structures = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 结构体 struct =====', 'info');
    explain('结构体把多个不同类型的字段打包成一个整体，在内存里连续存放。', 'info');
    setMetrics('0', '-', '复合类型');

    const fields = [
        { name: 'roll', type: 'int', size: 4, val: '12', color: 'var(--blue)' },
        { name: 'name', type: 'char[8]', size: 8, val: '"Tom"', color: 'var(--green)' },
        { name: 'marks', type: 'float', size: 4, val: '88.5', color: 'var(--yellow)' }
    ];

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:10px">struct Student { int roll; char name[8]; float marks; };</div>
            <div style="border:2px solid var(--purple);border-radius:10px;overflow:hidden">
                <div style="background:rgba(168,85,247,.15);color:var(--purple);text-align:center;padding:6px;font-size:12px">一个 Student 对象（连续内存）</div>
                <div id="cpp-st-fields" style="display:flex;min-height:74px"></div>
            </div>
            <div id="cpp-st-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">逐个字段填入...</div>
        </div>
    `);

    let offset = 0;
    fields.forEach((f, i) => {
        const cur = offset;
        State.setTimeout(() => {
            if ($('cpp-st-fields')) {
                const el = document.createElement('div');
                el.className = 'bounce-in';
                el.style.cssText = `flex:${f.size};border-right:1px dashed var(--border);padding:10px;text-align:center;background:rgba(0,0,0,.25)`;
                el.innerHTML = `<div style="font-size:10px;color:var(--text-muted)">偏移 +${cur} · ${f.size}B</div>
                                <div style="font-family:var(--mono);font-size:13px;color:${f.color};margin:4px 0">${f.name}</div>
                                <div style="font-family:var(--mono);font-size:12px">${f.val}</div>`;
                $('cpp-st-fields').appendChild(el);
            }
            explain(`字段 ${f.name}（${f.type}）放在偏移 +${cur}，占 ${f.size} 字节。`, 'info');
            codeHL([4, 5][i] || 9);
            if ($('cpp-st-status')) $('cpp-st-status').textContent = `s.${f.name} = ${f.val}，偏移 +${cur}`;
            setMetrics(String(i + 1), `${cur + f.size} 字节`);
        }, spd(600 + i * 1000));
        offset += f.size;
    });

    State.setTimeout(() => {
        explain('用点运算符访问成员：s.roll、s.marks，编译器按偏移量定位到对应字段。', 'info');
        codeHL([10, 11]);
        if ($('cpp-st-fields')) $('cpp-st-fields').classList.add('cpu-flash');
        if ($('cpp-st-status')) $('cpp-st-status').textContent = 's.roll / s.name / s.marks —— 点运算符按偏移定位';
    }, spd(600 + fields.length * 1000));

    State.setTimeout(() => {
        explain(`✓ Student 整体约 ${offset} 字节（不计对齐），把不同类型字段打包成一个自定义类型。`, 'success');
        if ($('cpp-st-status')) $('cpp-st-status').textContent = `✓ 结构体 = 多类型字段连续打包（约 ${offset} 字节）`;
        State.setRunning(mod, false);
    }, spd(600 + fields.length * 1000 + 1000));
};

// ==================== 3. 指针 ====================
Simulators.pointers = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 指针 Pointer =====', 'info');
    explain('指针是存储「另一个变量地址」的变量：& 取地址，* 解引用。', 'info');
    setMetrics('0', '-', '间接访问');

    viz(`
        <div style="padding:14px">
            <div style="display:flex;gap:40px;align-items:center;justify-content:center;margin-bottom:14px">
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">变量 a（地址 200）</div>
                    <div id="cpp-ptr-a" style="border:2px solid var(--green);border-radius:8px;padding:14px 22px;font-family:var(--mono);font-size:18px;color:var(--green)">10</div>
                </div>
                <div id="cpp-ptr-arrow" style="font-size:20px;color:var(--text-muted)">　　</div>
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">指针 p（int*）</div>
                    <div id="cpp-ptr-p" style="border:2px solid var(--blue);border-radius:8px;padding:14px 22px;font-family:var(--mono);font-size:16px;color:var(--blue)">?</div>
                </div>
            </div>
            <div id="cpp-ptr-pipe" class="viz-stage" style="height:32px;background:rgba(0,0,0,.3);border-radius:6px;margin-bottom:10px"></div>
            <div id="cpp-ptr-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">int a = 10; int *p;</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① p = &a：把 a 的地址（200）存进指针 p，于是 p 指向 a。', 'info');
        codeHL(6);
        if ($('cpp-ptr-p')) { $('cpp-ptr-p').textContent = '200'; $('cpp-ptr-p').classList.add('bounce-in'); }
        if ($('cpp-ptr-arrow')) $('cpp-ptr-arrow').textContent = '◀──';
        flyBall($('cpp-ptr-pipe'), { dir: 'r2l', label: '&a', color: 'var(--blue)', dur: '0.7s', top: '50%' });
        if ($('cpp-ptr-status')) $('cpp-ptr-status').textContent = 'p = &a; → p 保存地址 200';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② *p 解引用：顺着 p 里的地址找到 a，读出它的值 10。', 'info');
        codeHL(10);
        if ($('cpp-ptr-a')) $('cpp-ptr-a').classList.add('node-flash');
        flyBall($('cpp-ptr-pipe'), { dir: 'l2r', label: '*p', color: 'var(--yellow)', dur: '0.7s', top: '50%' });
        if ($('cpp-ptr-status')) $('cpp-ptr-status').textContent = '*p 读取 → 10';
        setMetrics('2');
    }, spd(1900));

    State.setTimeout(() => {
        explain('③ *p = 99：通过指针间接修改 a 的值（一个函数借此能改另一处的数据）。', 'warn');
        codeHL(12);
        if ($('cpp-ptr-a')) { $('cpp-ptr-a').textContent = '99'; $('cpp-ptr-a').classList.add('node-flash'); }
        if ($('cpp-ptr-status')) $('cpp-ptr-status').textContent = '*p = 99; → a 变成 99';
        setMetrics('3');
    }, spd(3100));

    State.setTimeout(() => {
        explain('✓ 指针 = 地址的容器，支撑动态内存、链表、树等链式结构。', 'success');
        if ($('cpp-ptr-status')) $('cpp-ptr-status').textContent = '✓ & 取地址 · * 解引用 · 间接访问';
        State.setRunning(mod, false);
    }, spd(4300));
};

// ==================== 4. C++ 引用 ====================
Simulators.referenceCpp = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== C++ 引用 Reference =====', 'info');
    explain('引用是已有变量的别名（另一个名字），不额外占内存，操作引用即操作原变量。', 'info');
    setMetrics('0', '-', '别名');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:12px">int a = 10; int &r = a;  // r 是 a 的别名</div>
            <div style="display:flex;justify-content:center;margin-bottom:14px">
                <div id="cpp-ref-cell" style="border:2px solid var(--green);border-radius:10px;padding:18px 30px;text-align:center">
                    <div style="font-family:var(--mono);font-size:22px;color:var(--green)" id="cpp-ref-val">10</div>
                    <div style="font-size:11px;color:var(--text-muted);margin-top:6px">同一块内存（地址 200）</div>
                    <div id="cpp-ref-tags" style="margin-top:8px;display:flex;gap:8px;justify-content:center"></div>
                </div>
            </div>
            <div id="cpp-ref-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">创建变量 a...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 变量 a 占据地址 200，值为 10。', 'info');
        codeHL(5);
        if ($('cpp-ref-tags')) $('cpp-ref-tags').innerHTML = `<span style="background:var(--green);color:#000;border-radius:4px;padding:2px 8px;font-family:var(--mono);font-size:12px">a</span>`;
        if ($('cpp-ref-status')) $('cpp-ref-status').textContent = 'int a = 10; → a 指向地址 200';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② int &r = a：r 成为 a 的别名，没有分配新内存，r 和 a 指向同一格。', 'info');
        codeHL(6);
        if ($('cpp-ref-tags')) $('cpp-ref-tags').innerHTML += `<span class="bounce-in" style="background:var(--blue);color:#000;border-radius:4px;padding:2px 8px;font-family:var(--mono);font-size:12px">r（别名）</span>`;
        if ($('cpp-ref-cell')) $('cpp-ref-cell').classList.add('node-flash');
        if ($('cpp-ref-status')) $('cpp-ref-status').textContent = 'int &r = a; → r 与 a 是同一块内存';
        setMetrics('2');
    }, spd(1900));

    State.setTimeout(() => {
        explain('③ r = 50：通过别名修改，a 也同步变成 50（本来就是同一格内存）。', 'warn');
        codeHL(8);
        if ($('cpp-ref-val')) { $('cpp-ref-val').textContent = '50'; $('cpp-ref-val').classList.add('node-flash'); }
        if ($('cpp-ref-status')) $('cpp-ref-status').textContent = 'r = 50; → a 同时变为 50';
        setMetrics('3');
    }, spd(3100));

    State.setTimeout(() => {
        explain('✓ 引用 vs 指针：引用更安全简洁、无需解引用，常用于高效参数传递。', 'success');
        if ($('cpp-ref-status')) $('cpp-ref-status').textContent = '✓ 引用 = 别名，操作引用即操作原变量';
        State.setRunning(mod, false);
    }, spd(4300));
};

// ==================== 5. 指向结构体的指针 ====================
Simulators.pointerToStructure = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 指向结构体的指针 =====', 'info');
    explain('用指针指向结构体后，通过 -> 运算符访问成员（链表/树节点的核心用法）。', 'info');
    setMetrics('0', '-', '-> 访问');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:12px">struct Rect { int len; int wid; }; Rect r = {10,5}; Rect *p = &r;</div>
            <div style="display:flex;gap:40px;align-items:center;justify-content:center;margin-bottom:14px">
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">指针 p（Rect*）</div>
                    <div id="cpp-pts-p" style="border:2px solid var(--blue);border-radius:8px;padding:14px 18px;font-family:var(--mono);font-size:14px;color:var(--blue)">?</div>
                </div>
                <div id="cpp-pts-pipe" class="viz-stage" style="width:90px;height:32px"></div>
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">结构体 r（地址 300）</div>
                    <div style="border:2px solid var(--purple);border-radius:8px;overflow:hidden">
                        <div id="cpp-pts-len" style="padding:8px 18px;font-family:var(--mono);font-size:13px;border-bottom:1px dashed var(--border)">len = 10</div>
                        <div id="cpp-pts-wid" style="padding:8px 18px;font-family:var(--mono);font-size:13px">wid = 5</div>
                    </div>
                </div>
            </div>
            <div id="cpp-pts-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备指向结构体...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① p = &r：指针 p 保存结构体 r 的地址 300。', 'info');
        codeHL(11);
        if ($('cpp-pts-p')) { $('cpp-pts-p').textContent = '300'; $('cpp-pts-p').classList.add('bounce-in'); }
        flyBall($('cpp-pts-pipe'), { dir: 'l2r', label: '&r', color: 'var(--blue)', dur: '0.7s', top: '50%' });
        if ($('cpp-pts-status')) $('cpp-pts-status').textContent = 'Rect *p = &r; → p 指向地址 300';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② p->len 等价于 (*p).len：顺着指针访问成员 len。', 'info');
        codeHL(14);
        if ($('cpp-pts-len')) $('cpp-pts-len').classList.add('node-flash');
        flyBall($('cpp-pts-pipe'), { dir: 'l2r', label: '->len', color: 'var(--yellow)', dur: '0.8s', top: '50%' });
        if ($('cpp-pts-status')) $('cpp-pts-status').textContent = 'p->len 读取 → 10';
        setMetrics('2');
    }, spd(1900));

    State.setTimeout(() => {
        explain('③ p->wid = 8：通过指针修改成员，结构体 r 的 wid 同步改变。', 'warn');
        codeHL(15);
        if ($('cpp-pts-wid')) { $('cpp-pts-wid').textContent = 'wid = 8'; $('cpp-pts-wid').classList.add('node-flash'); }
        if ($('cpp-pts-status')) $('cpp-pts-status').textContent = 'p->wid = 8; → r.wid 变为 8';
        setMetrics('3');
    }, spd(3100));

    State.setTimeout(() => {
        explain('✓ -> 是「解引用 + 取成员」的简写，链表 node->next、树 root->left 都靠它。', 'success');
        if ($('cpp-pts-status')) $('cpp-pts-status').textContent = '✓ p->成员 = (*p).成员，链式结构的基石';
        State.setRunning(mod, false);
    }, spd(4300));
};

// ==================== 6. 函数 ====================
Simulators.functions = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 函数 Function =====', 'info');
    explain('函数把一段逻辑封装成可复用单元：接收参数、执行逻辑、返回结果。', 'info');
    setMetrics('0', '-', '模块化');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:12px">int add(int x, int y){ return x + y; }  调用 add(3, 4)</div>
            <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:14px">
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-dim)">实参</div>
                    <div id="cpp-fn-args" style="font-family:var(--mono);font-size:14px;color:var(--green)">3, 4</div>
                </div>
                <div id="cpp-fn-pipe-in" class="viz-stage" style="width:80px;height:30px"></div>
                <div id="cpp-fn-box" style="border:2px solid var(--blue);border-radius:10px;padding:14px 18px;text-align:center;min-width:130px">
                    <div style="color:var(--blue);font-size:13px">add(x, y)</div>
                    <div id="cpp-fn-body" style="font-family:var(--mono);font-size:12px;color:var(--text-dim);margin-top:6px">return x + y</div>
                </div>
                <div id="cpp-fn-pipe-out" class="viz-stage" style="width:80px;height:30px"></div>
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-dim)">返回值</div>
                    <div id="cpp-fn-ret" style="font-family:var(--mono);font-size:14px;color:var(--yellow)">?</div>
                </div>
            </div>
            <div id="cpp-fn-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备调用函数...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 调用 add(3, 4)：实参 3、4 传入函数，赋给形参 x、y。', 'info');
        codeHL(15);
        flyBall($('cpp-fn-pipe-in'), { dir: 'l2r', label: '3,4', color: 'var(--green)', dur: '0.8s', top: '50%' });
        if ($('cpp-fn-box')) $('cpp-fn-box').classList.add('node-flash');
        if ($('cpp-fn-status')) $('cpp-fn-status').textContent = '传入实参：x=3, y=4';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 执行函数体 return x + y，计算 3 + 4 = 7。', 'info');
        codeHL([5, 6]);
        if ($('cpp-fn-body')) { $('cpp-fn-body').textContent = 'return 3 + 4'; $('cpp-fn-body').classList.add('cpu-flash'); }
        if ($('cpp-fn-status')) $('cpp-fn-status').textContent = '函数体执行：3 + 4 = 7';
        setMetrics('2');
    }, spd(1900));

    State.setTimeout(() => {
        explain('③ 函数返回 7，控制权和结果回到调用处。', 'success');
        codeHL([6, 16]);
        if ($('cpp-fn-ret')) { $('cpp-fn-ret').textContent = '7'; $('cpp-fn-ret').classList.add('bounce-in'); }
        flyBall($('cpp-fn-pipe-out'), { dir: 'l2r', label: '7', color: 'var(--yellow)', dur: '0.8s', top: '50%' });
        if ($('cpp-fn-status')) $('cpp-fn-status').textContent = '返回结果 7';
        setMetrics('3');
    }, spd(3100));

    State.setTimeout(() => {
        explain('✓ 函数让代码可复用、可测试、可组合，是模块化编程的基本单元。', 'success');
        if ($('cpp-fn-status')) $('cpp-fn-status').textContent = '✓ 参数进 → 逻辑算 → 结果出';
        State.setRunning(mod, false);
    }, spd(4300));
};

// ==================== 7. 参数传递方式 ====================
Simulators.parameterPassing = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 参数传递方式 =====', 'info');
    explain('以交换两数 swap 为例，对比传值 / 传地址 / 传引用三种方式能否改到原变量。', 'info');
    setMetrics('0', '-', '三种方式');

    viz(`
        <div style="padding:14px">
            <div style="display:flex;justify-content:space-around;margin-bottom:14px">
                <div style="text-align:center"><div style="font-size:11px;color:var(--text-dim)">main 的 a</div><div id="cpp-pp-a" style="font-family:var(--mono);font-size:18px;color:var(--green)">10</div></div>
                <div style="text-align:center"><div style="font-size:11px;color:var(--text-dim)">main 的 b</div><div id="cpp-pp-b" style="font-family:var(--mono);font-size:18px;color:var(--green)">20</div></div>
            </div>
            <div id="cpp-pp-pipe" class="viz-stage" style="height:32px;background:rgba(0,0,0,.3);border-radius:6px;margin-bottom:10px"></div>
            <div id="cpp-pp-rows" style="display:flex;flex-direction:column;gap:8px"></div>
            <div id="cpp-pp-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">a=10, b=20</div>
        </div>
    `);

    const ways = [
        { name: '传值 swap(int x,int y)', changed: false, color: 'var(--red)', note: '拷贝副本，交换只发生在副本上，原值不变。' },
        { name: '传地址 swap(int*x,int*y)', changed: true, color: 'var(--blue)', note: '传地址，函数用 *x/*y 间接改到原值。' },
        { name: '传引用 swap(int&x,int&y)', changed: true, color: 'var(--green)', note: '形参是原变量别名，直接改到原值。' }
    ];

    ways.forEach((w, i) => {
        State.setTimeout(() => {
            if ($('cpp-pp-a')) $('cpp-pp-a').textContent = '10';
            if ($('cpp-pp-b')) $('cpp-pp-b').textContent = '20';
            flyBall($('cpp-pp-pipe'), { dir: 'l2r', label: w.changed ? '↔' : '✗', color: w.color, dur: '0.8s', top: '50%' });
            if ($('cpp-pp-rows')) {
                const el = document.createElement('div');
                el.className = 'data-in';
                el.style.cssText = `border-left:3px solid ${w.color};border-radius:0 6px 6px 0;background:rgba(0,0,0,.25);padding:6px 10px;font-size:12px`;
                el.innerHTML = `<span style="font-family:var(--mono);color:${w.color}">${w.name}</span> — ${w.note}`;
                $('cpp-pp-rows').appendChild(el);
            }
            State.setTimeout(() => {
                if (w.changed) {
                    if ($('cpp-pp-a')) { $('cpp-pp-a').textContent = '20'; $('cpp-pp-a').classList.add('node-flash'); }
                    if ($('cpp-pp-b')) { $('cpp-pp-b').textContent = '10'; $('cpp-pp-b').classList.add('node-flash'); }
                }
                if ($('cpp-pp-status')) $('cpp-pp-status').textContent = w.changed ? `${w.name} 后：a=20, b=10（已交换）` : `${w.name} 后：a=10, b=20（未变）`;
            }, spd(400));
            explain(`${w.name}：${w.note}`, w.changed ? 'info' : 'warn');
            codeHL([[6, 7], [11, 12], [16, 17]][i]);
            setMetrics(String(i + 1));
        }, spd(700 + i * 1500));
    });

    State.setTimeout(() => {
        explain('✓ 要改原变量用传地址或传引用；传值适合只读或返回结果的场景。', 'success');
        if ($('cpp-pp-status')) $('cpp-pp-status').textContent = '✓ 传值改不到原值，传地址/传引用可以';
        State.setRunning(mod, false);
    }, spd(700 + ways.length * 1500));
};

// ==================== 8. 数组作参数 ====================
Simulators.arrayAsParameter = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 数组作参数 =====', 'info');
    explain('数组传参时退化为指针（只传基址），函数内拿不到长度，必须额外传 size。', 'info');
    setMetrics('0', '-', '退化为指针');

    const arr = [5, 8, 3, 9, 2];

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">void fun(int A[], int n){...}  调用 fun(A, 5)</div>
            <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">main 的数组 A（基址 400）</div>
            <div id="cpp-ap-row" style="display:flex;gap:6px;margin-bottom:12px">
                ${arr.map((v, i) => `<div id="cpp-ap-${i}" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:6px;padding:10px 0;font-family:var(--mono);font-size:14px">${v}</div>`).join('')}
            </div>
            <div id="cpp-ap-pipe" class="viz-stage" style="height:32px;background:rgba(0,0,0,.3);border-radius:6px;margin-bottom:10px"></div>
            <div id="cpp-ap-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备传参...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 调用 fun(A, 5)：数组名 A 退化为指针，只把基址 400 传进去，不复制元素。', 'info');
        codeHL(5);
        flyBall($('cpp-ap-pipe'), { dir: 'l2r', label: '基址400', color: 'var(--blue)', dur: '0.9s', top: '50%' });
        if ($('cpp-ap-status')) $('cpp-ap-status').textContent = 'A 退化为 int*，函数收到基址 400 + n=5';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 函数内 sizeof(A) 只得到指针大小，无法推出元素个数，所以必须靠传入的 n。', 'warn');
        codeHL(20);
        if ($('cpp-ap-status')) $('cpp-ap-status').textContent = '函数内拿不到长度 → 依赖参数 n=5 遍历';
        setMetrics('2');
    }, spd(1900));

    State.setTimeout(() => {
        explain('③ 因为是同一块内存，函数遍历并修改元素会直接反映到 main 的数组上。', 'info');
        codeHL([14, 15]);
        arr.forEach((v, i) => State.setTimeout(() => {
            if ($(`cpp-ap-${i}`)) { $(`cpp-ap-${i}`).textContent = String(v * 2); $(`cpp-ap-${i}`).classList.add('node-flash'); }
        }, spd(i * 220)));
        if ($('cpp-ap-status')) $('cpp-ap-status').textContent = '函数把每个元素 ×2 → 原数组同步改变';
        setMetrics('3');
    }, spd(3100));

    State.setTimeout(() => {
        explain('✓ 数组只能按地址传递，函数与调用者共享同一份数据，必须额外传长度 n。', 'success');
        if ($('cpp-ap-status')) $('cpp-ap-status').textContent = '✓ 传基址 + 传 size，改动直达原数组';
        State.setRunning(mod, false);
    }, spd(3100 + arr.length * 220 + 1100));
};

// ==================== 9. 结构体作参数 ====================
Simulators.structureAsParameter = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 结构体作参数 =====', 'info');
    explain('结构体传值会整体拷贝（开销大且改不到原值）；大结构应传指针或引用。', 'info');
    setMetrics('0', '-', '拷贝 vs 共享');

    viz(`
        <div style="padding:14px;display:grid;grid-template-columns:1fr 1fr;gap:14px">
            <div style="border:1px solid var(--red);border-radius:8px;padding:12px">
                <div style="color:var(--red);font-size:13px;margin-bottom:8px">传值 fun(Rect r)</div>
                <div style="display:flex;gap:8px;align-items:center;justify-content:center">
                    <div id="cpp-sp-orig1" style="border:1px solid var(--border);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;text-align:center">原件<br>len=10</div>
                    <div id="cpp-sp-v-pipe" class="viz-stage" style="width:50px;height:28px"></div>
                    <div id="cpp-sp-copy" style="border:1px dashed var(--red);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;text-align:center;opacity:.3">副本<br>?</div>
                </div>
                <div id="cpp-sp-v-note" style="margin-top:8px;font-size:11px;color:var(--text-dim);text-align:center">整块复制，改副本无效</div>
            </div>
            <div style="border:1px solid var(--green);border-radius:8px;padding:12px">
                <div style="color:var(--green);font-size:13px;margin-bottom:8px">传指针/引用 fun(Rect*)</div>
                <div style="display:flex;gap:8px;align-items:center;justify-content:center">
                    <div id="cpp-sp-ptr" style="border:1px solid var(--blue);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;text-align:center">p</div>
                    <div id="cpp-sp-r-pipe" class="viz-stage" style="width:50px;height:28px"></div>
                    <div id="cpp-sp-orig2" style="border:1px solid var(--border);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;text-align:center">原件<br>len=10</div>
                </div>
                <div id="cpp-sp-r-note" style="margin-top:8px;font-size:11px;color:var(--text-dim);text-align:center">只传地址，直接改原件</div>
            </div>
        </div>
        <div id="cpp-sp-status" style="margin:0 14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">对比两种方式...</div>
    `);

    State.setTimeout(() => {
        explain('① 传值：把整个结构体逐字节复制成副本，结构越大拷贝开销越高。', 'warn');
        codeHL(9);
        flyBall($('cpp-sp-v-pipe'), { dir: 'l2r', label: 'copy', color: 'var(--red)', dur: '0.9s', top: '50%' });
        State.setTimeout(() => { if ($('cpp-sp-copy')) { $('cpp-sp-copy').style.opacity = '1'; $('cpp-sp-copy').innerHTML = '副本<br>len=10'; $('cpp-sp-copy').classList.add('bounce-in'); } }, spd(500));
        if ($('cpp-sp-status')) $('cpp-sp-status').textContent = '传值：复制整个结构体 → 函数改的是副本';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 传值时函数把副本 len 改成 99，原件 len 仍是 10，改动丢失。', 'warn');
        codeHL(10);
        if ($('cpp-sp-copy')) { $('cpp-sp-copy').innerHTML = '副本<br>len=99'; $('cpp-sp-copy').classList.add('node-flash'); }
        if ($('cpp-sp-v-note')) $('cpp-sp-v-note').textContent = '副本=99，原件仍=10 ✗';
        if ($('cpp-sp-status')) $('cpp-sp-status').textContent = '副本改为 99，原件不受影响';
        setMetrics('2');
    }, spd(2200));

    State.setTimeout(() => {
        explain('③ 传指针/引用：只传一个地址（几字节），函数直接定位到原件。', 'info');
        codeHL([14, 15]);
        flyBall($('cpp-sp-r-pipe'), { dir: 'l2r', label: '&r', color: 'var(--green)', dur: '0.9s', top: '50%' });
        if ($('cpp-sp-orig2')) { $('cpp-sp-orig2').innerHTML = '原件<br>len=99'; $('cpp-sp-orig2').classList.add('node-flash'); }
        if ($('cpp-sp-r-note')) $('cpp-sp-r-note').textContent = '原件直接改为 99 ✓';
        if ($('cpp-sp-status')) $('cpp-sp-status').textContent = '传地址：无拷贝，直接改原件为 99';
        setMetrics('3');
    }, spd(3700));

    State.setTimeout(() => {
        explain('✓ 大结构体优先传指针/引用：避免拷贝开销；只读时加 const 防误改。', 'success');
        if ($('cpp-sp-status')) $('cpp-sp-status').textContent = '✓ 小且只读可传值，大结构传指针/引用';
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== 10. 结构体与函数（C 风格 ADT 雏形）====================
Simulators.structuresAndFunctions = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 结构体与函数（C 风格）=====', 'info');
    explain('C 风格 ADT：数据用 struct 表示，操作用一组接收 struct 指针的函数，数据与操作分离。', 'info');
    setMetrics('0', '-', '面向过程');

    viz(`
        <div style="padding:14px;display:grid;grid-template-columns:200px 1fr;gap:16px">
            <div>
                <div style="font-size:12px;color:var(--purple);margin-bottom:8px">📦 数据 struct Rect</div>
                <div id="cpp-sf-data" style="border:2px solid var(--purple);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px">
                    <div id="cpp-sf-len">len = 10</div>
                    <div id="cpp-sf-wid" style="margin-top:6px">wid = 5</div>
                    <div id="cpp-sf-area" style="margin-top:6px;color:var(--yellow)">area = ?</div>
                </div>
            </div>
            <div>
                <div style="font-size:12px;color:var(--green);margin-bottom:8px">🔧 操作（接收 Rect* 的函数）</div>
                <div id="cpp-sf-pipe" class="viz-stage" style="height:30px;background:rgba(0,0,0,.3);border-radius:6px;margin-bottom:8px"></div>
                <div id="cpp-sf-ops" style="display:flex;flex-direction:column;gap:6px"></div>
            </div>
        </div>
        <div id="cpp-sf-status" style="margin:0 14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">数据与操作分离...</div>
    `);

    const ops = [
        { call: 'initialize(&r, 10, 5)', note: '函数收到 Rect* 指针，设置 len=10, wid=5。', act: () => {} },
        { call: 'area(&r)', note: '通过指针读 len、wid，算出面积 50。', act: () => { if ($('cpp-sf-area')) { $('cpp-sf-area').textContent = 'area = 50'; $('cpp-sf-area').classList.add('node-flash'); } } },
        { call: 'changeLength(&r, 20)', note: '通过指针把 len 改成 20，原结构体同步更新。', act: () => { if ($('cpp-sf-len')) { $('cpp-sf-len').textContent = 'len = 20'; $('cpp-sf-len').classList.add('node-flash'); } if ($('cpp-sf-area')) $('cpp-sf-area').textContent = 'area = 100'; } }
    ];

    ops.forEach((op, i) => {
        State.setTimeout(() => {
            if ($('cpp-sf-ops')) {
                const el = document.createElement('div');
                el.className = 'data-in';
                el.style.cssText = 'background:rgba(34,197,94,.1);border-left:3px solid var(--green);border-radius:0 6px 6px 0;padding:6px 10px;font-family:var(--mono);font-size:12px';
                el.textContent = op.call;
                $('cpp-sf-ops').appendChild(el);
            }
            flyBall($('cpp-sf-pipe'), { dir: 'r2l', label: '&r', color: 'var(--green)', dur: '0.7s', top: '50%' });
            if ($('cpp-sf-data')) $('cpp-sf-data').classList.add('cpu-flash');
            op.act();
            explain(`${op.call} —— ${op.note}`, 'info');
            codeHL([[10, 11, 12], [15, 16], [11]][i]);
            if ($('cpp-sf-status')) $('cpp-sf-status').textContent = `调用 ${op.call}`;
            setMetrics(String(i + 1));
        }, spd(700 + i * 1300));
    });

    State.setTimeout(() => {
        explain('✓ 数据(struct) 与操作(function) 分离，函数靠 struct* 共享数据——这正是 ADT 雏形，下一步就能封装成 C++ class。', 'success');
        if ($('cpp-sf-status')) $('cpp-sf-status').textContent = '✓ struct + 函数群 = 面向过程的 ADT';
        State.setRunning(mod, false);
    }, spd(700 + ops.length * 1300));
};

// ==================== 11. 从 C 程序到 C++ 类 ====================
Simulators.cToCppClass = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 从 C 程序到 C++ 类 =====', 'info');
    explain('把分离的 struct 和全局函数收进一个 class：数据设为 private，操作设为 public。', 'info');
    setMetrics('0', '-', '封装');

    viz(`
        <div style="padding:14px;display:grid;grid-template-columns:1fr 60px 1fr;gap:10px;align-items:center">
            <div style="border:1px solid var(--border);border-radius:8px;padding:12px">
                <div style="font-size:12px;color:var(--yellow);margin-bottom:8px">C 风格（分散）</div>
                <div id="cpp-cc-struct" style="border:1px dashed var(--purple);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;margin-bottom:8px">struct Rect { len; wid; };</div>
                <div id="cpp-cc-funcs" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px">
                    <div class="cpp-cc-fn" style="background:rgba(0,0,0,.25);border-radius:4px;padding:4px 6px">initialize(Rect*,...)</div>
                    <div class="cpp-cc-fn" style="background:rgba(0,0,0,.25);border-radius:4px;padding:4px 6px">area(Rect*)</div>
                    <div class="cpp-cc-fn" style="background:rgba(0,0,0,.25);border-radius:4px;padding:4px 6px">changeLength(Rect*,...)</div>
                </div>
            </div>
            <div id="cpp-cc-pipe" class="viz-stage" style="height:60px"></div>
            <div style="border:2px solid var(--green);border-radius:8px;padding:12px">
                <div style="font-size:12px;color:var(--green);margin-bottom:8px">C++ class（封装）</div>
                <div id="cpp-cc-class" style="font-family:var(--mono);font-size:11px;opacity:.25;transition:opacity .4s">
                    <div style="color:var(--green)">class Rect {</div>
                    <div id="cpp-cc-priv" style="margin-left:10px;color:var(--red)">private: len; wid;</div>
                    <div id="cpp-cc-pub" style="margin-left:10px;color:var(--blue)">public:</div>
                    <div style="margin-left:20px">initialize(...)</div>
                    <div style="margin-left:20px">area()</div>
                    <div style="margin-left:20px">changeLength(...)</div>
                    <div style="color:var(--green)">};</div>
                </div>
            </div>
        </div>
        <div id="cpp-cc-status" style="margin:0 14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备封装...</div>
    `);

    State.setTimeout(() => {
        explain('① struct 变成 class 的数据成员；这些函数本就只服务于 Rect，把它们搬进类里。', 'info');
        codeHL([6, 8, 9]);
        flyBall($('cpp-cc-pipe'), { dir: 'l2r', label: '收编', color: 'var(--green)', dur: '0.9s', top: '50%' });
        if ($('cpp-cc-class')) $('cpp-cc-class').style.opacity = '1';
        if ($('cpp-cc-struct')) $('cpp-cc-struct').classList.add('node-flash');
        if ($('cpp-cc-status')) $('cpp-cc-status').textContent = 'struct + 全局函数 → 聚拢进 class Rect';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 函数成为成员函数后不再需要 Rect* 参数：len、wid 在类内直接可访问。', 'info');
        codeHL([11, 12, 13]);
        document.querySelectorAll('.cpp-cc-fn').forEach((el, i) => State.setTimeout(() => el.classList.add('node-flash'), spd(i * 200)));
        if ($('cpp-cc-pub')) $('cpp-cc-pub').classList.add('node-flash');
        if ($('cpp-cc-status')) $('cpp-cc-status').textContent = '成员函数直接访问 len/wid，去掉显式 Rect* 参数';
        setMetrics('2');
    }, spd(2000));

    State.setTimeout(() => {
        explain('③ 数据设 private 隐藏起来，操作设 public 对外开放——这就是封装与信息隐藏。', 'warn');
        codeHL([7, 10]);
        if ($('cpp-cc-priv')) $('cpp-cc-priv').classList.add('node-flash');
        if ($('cpp-cc-status')) $('cpp-cc-status').textContent = 'private 数据 + public 方法 = 封装';
        setMetrics('3');
    }, spd(3300));

    State.setTimeout(() => {
        explain('✓ 调用从 area(&r) 变成 r.area()；数据与操作合为一体，从面向过程迈向面向对象。', 'success');
        if ($('cpp-cc-status')) $('cpp-cc-status').textContent = '✓ r.area() / r.changeLength() —— C 程序变 C++ 类';
        State.setRunning(mod, false);
    }, spd(4600));
};

// ==================== 12. C++ 类与构造函数 ====================
Simulators.cppClassConstructor = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== C++ 类与构造函数 =====', 'info');
    explain('构造函数与类同名、无返回类型，在创建对象那一刻自动调用，完成初始化。', 'info');
    setMetrics('0', '-', '自动初始化');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:10px">class Rect { Rect(int l,int b){len=l; wid=b;} };  执行 Rect r(10, 5);</div>
            <div style="display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:14px">
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-dim)">Rect r(10, 5)</div>
                    <div id="cpp-ctor-args" style="font-family:var(--mono);font-size:14px;color:var(--green)">l=10, b=5</div>
                </div>
                <div id="cpp-ctor-pipe" class="viz-stage" style="width:90px;height:30px"></div>
                <div id="cpp-ctor-obj" style="border:2px solid var(--blue);border-radius:10px;padding:14px 20px;text-align:center;opacity:.3;transition:opacity .4s">
                    <div style="color:var(--blue);font-size:13px;margin-bottom:6px">对象 r</div>
                    <div id="cpp-ctor-len" style="font-family:var(--mono);font-size:12px">len = ?</div>
                    <div id="cpp-ctor-wid" style="font-family:var(--mono);font-size:12px">wid = ?</div>
                </div>
            </div>
            <div id="cpp-ctor-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备创建对象...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 执行 Rect r(10, 5)：为对象 r 在内存中分配空间（此时成员还未初始化）。', 'info');
        codeHL(21);
        if ($('cpp-ctor-obj')) { $('cpp-ctor-obj').style.opacity = '1'; $('cpp-ctor-obj').classList.add('bounce-in'); }
        if ($('cpp-ctor-status')) $('cpp-ctor-status').textContent = '分配对象 r 的内存';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 构造函数 Rect(int l,int b) 被自动调用，实参 10、5 传入。', 'info');
        codeHL(11);
        flyBall($('cpp-ctor-pipe'), { dir: 'l2r', label: '10,5', color: 'var(--green)', dur: '0.8s', top: '50%' });
        if ($('cpp-ctor-obj')) $('cpp-ctor-obj').classList.add('cpu-flash');
        if ($('cpp-ctor-status')) $('cpp-ctor-status').textContent = '自动调用构造函数 Rect(10, 5)';
        setMetrics('2');
    }, spd(1900));

    State.setTimeout(() => {
        explain('③ 构造函数体执行 len=l; wid=b;，对象成员被初始化为 10 和 5。', 'success');
        codeHL([12, 13]);
        if ($('cpp-ctor-len')) { $('cpp-ctor-len').textContent = 'len = 10'; $('cpp-ctor-len').classList.add('node-flash'); }
        if ($('cpp-ctor-wid')) { $('cpp-ctor-wid').textContent = 'wid = 5'; $('cpp-ctor-wid').classList.add('node-flash'); }
        if ($('cpp-ctor-status')) $('cpp-ctor-status').textContent = 'len=10, wid=5 初始化完成';
        setMetrics('3');
    }, spd(3100));

    State.setTimeout(() => {
        explain('✓ 构造函数把「声明」和「初始化」合二为一，对象一诞生就处于有效状态。', 'success');
        if ($('cpp-ctor-status')) $('cpp-ctor-status').textContent = '✓ 创建对象即自动初始化，无需手动 init';
        State.setRunning(mod, false);
    }, spd(4300));
};

// ==================== 13. 模板类 ====================
Simulators.templateClassMain = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 模板类 Template Class =====', 'info');
    explain('用类型参数 T 写一份通用代码，编译期按实际类型生成具体版本（泛型）。', 'info');
    setMetrics('0', '-', '编译期泛型');

    viz(`
        <div style="padding:14px">
            <div style="border:2px solid var(--purple);border-radius:10px;padding:12px;margin-bottom:14px">
                <div style="font-size:12px;color:var(--purple);margin-bottom:6px">通用模板 template&lt;class T&gt;</div>
                <div style="font-family:var(--mono);font-size:12px;line-height:1.6">
                    class Arithmetic {<br>
                    &nbsp;&nbsp;<span style="color:var(--yellow)">T</span> a, b;<br>
                    &nbsp;&nbsp;<span style="color:var(--yellow)">T</span> add(){ return a + b; }<br>
                    };
                </div>
            </div>
            <div id="cpp-tpl-pipe" class="viz-stage" style="height:32px;background:rgba(0,0,0,.3);border-radius:6px;margin-bottom:12px"></div>
            <div id="cpp-tpl-insts" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px"></div>
            <div id="cpp-tpl-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">编译期实例化...</div>
        </div>
    `);

    const insts = [
        { type: 'int', obj: 'Arithmetic<int> a1(10, 5)', res: 'add() = 15', color: 'var(--blue)' },
        { type: 'float', obj: 'Arithmetic<float> a2(1.5, 1.2)', res: 'add() = 2.7', color: 'var(--green)' },
        { type: 'double', obj: 'Arithmetic<double> a3(3.14, 2.0)', res: 'add() = 5.14', color: 'var(--yellow)' }
    ];

    insts.forEach((it, i) => {
        State.setTimeout(() => {
            flyBall($('cpp-tpl-pipe'), { dir: 'l2r', label: `T=${it.type}`, color: it.color, dur: '0.8s', top: '50%' });
            if ($('cpp-tpl-insts')) {
                const el = document.createElement('div');
                el.className = 'bounce-in';
                el.style.cssText = `border:1px solid ${it.color};border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px`;
                el.innerHTML = `<div style="color:${it.color};margin-bottom:6px">T → ${it.type}</div>
                                <div style="color:var(--text-dim);font-size:10px">${it.obj}</div>
                                <div style="margin-top:6px;color:${it.color}">${it.res}</div>`;
                $('cpp-tpl-insts').appendChild(el);
            }
            explain(`实例化 T=${it.type}：编译器生成专门的 ${it.type} 版本，${it.res}。`, 'info');
            codeHL([[5, 20], [15, 23], [8, 9]][i]);
            if ($('cpp-tpl-status')) $('cpp-tpl-status').textContent = `生成 ${it.type} 版本 → ${it.res}`;
            setMetrics(String(i + 1), `${i + 1} 个实例`);
        }, spd(700 + i * 1200));
    });

    State.setTimeout(() => {
        explain('✓ 同一份模板自动适配 int/float/double…无需为每种类型重复写类，是 STL 容器（vector、stack）的基础。', 'success');
        if ($('cpp-tpl-status')) $('cpp-tpl-status').textContent = '✓ 一份代码，多种类型，编译期生成';
        State.setRunning(mod, false);
    }, spd(700 + insts.length * 1200));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
