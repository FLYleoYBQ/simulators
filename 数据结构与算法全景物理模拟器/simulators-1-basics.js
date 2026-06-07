/**
 * 模块一 · 基础与递归 —— 主面板模拟器
 *
 * 对应课程章节：04（内存/ADT/复杂度）、05（递归）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染动画。
 *
 * 约定：
 *   - 所有定时器使用 State.setTimeout / State.setInterval
 *   - 所有 DOM 访问用 if ($('xxx')) 防御
 *   - 结尾必须 State.setRunning(mod, false)
 */

// 公共助手 spd / viz / setMetrics / pendingSim 定义在 simulators-common.js（先加载）
// 本文件只实现模块一的真实算法动画函数。
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== 1. 栈内存 vs 堆内存 ====================
Simulators.stackVsHeap = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 栈内存 vs 堆内存 =====', 'info');
    explain('程序运行时，主存被划分为：代码区、栈区、堆区。', 'info');
    setMetrics('0', '-', '-');

    viz(`
        <div style="display:flex;gap:14px;height:280px;padding:10px">
            <div style="flex:1;display:flex;flex-direction:column;border:1px solid var(--border);border-radius:8px;overflow:hidden">
                <div style="background:rgba(168,85,247,.15);color:var(--purple);text-align:center;padding:6px;font-size:12px">代码区 Code</div>
                <div id="sec-code" style="padding:8px;font-size:11px;color:var(--text-dim);font-family:var(--mono);min-height:46px">main() 机器码<br>fun1() 机器码</div>
                <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:6px;font-size:12px">栈区 Stack（自动管理 ↓）</div>
                <div id="sec-stack" style="flex:1;padding:8px;display:flex;flex-direction:column;gap:6px"></div>
            </div>
            <div style="flex:1;display:flex;flex-direction:column;border:1px solid var(--border);border-radius:8px;overflow:hidden">
                <div style="background:rgba(34,197,94,.15);color:var(--green);text-align:center;padding:6px;font-size:12px">堆区 Heap（手动 malloc/free ↑）</div>
                <div id="sec-heap" class="viz-stage" style="flex:1;padding:8px;display:flex;flex-direction:column-reverse;gap:6px"></div>
            </div>
        </div>
        <div id="svh-status" style="margin:0 10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备执行程序...</div>
    `);

    const pushStack = (label, color) => {
        if (!$('sec-stack')) return;
        const el = document.createElement('div');
        el.className = 'q-item-in';
        el.style.cssText = `background:${color};color:#000;border-radius:6px;padding:8px;font-size:11px;font-family:var(--mono)`;
        el.innerHTML = label;
        $('sec-stack').appendChild(el);
        return el;
    };

    State.setTimeout(() => {
        explain('① 程序从 main() 开始执行，机器码已在代码区。', 'info');
        codeHL(10);
        if ($('sec-code')) $('sec-code').classList.add('cpu-flash');
        if ($('svh-status')) $('svh-status').textContent = 'main() 开始执行';
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② main() 的活动记录压入栈，含局部变量 x = 3。', 'info');
        codeHL(11);
        pushStack('main()<br>x = 3', 'var(--blue)');
        if ($('svh-status')) $('svh-status').textContent = '栈：压入 main() 活动记录';
        setMetrics('2');
    }, spd(1400));

    State.setTimeout(() => {
        explain('③ main() 调用 fun1(x)，fun1() 的活动记录也压入栈。', 'info');
        codeHL([12, 4]);
        pushStack('fun1()<br>n = 3', 'rgba(0,229,255,.6)');
        if ($('svh-status')) $('svh-status').textContent = '栈：压入 fun1() 活动记录';
        setMetrics('3');
    }, spd(2400));

    State.setTimeout(() => {
        explain('④ fun1() 中 malloc 在堆区申请一块内存，返回地址给栈上的指针。', 'info');
        codeHL(5);
        if ($('sec-heap')) {
            const block = document.createElement('div');
            block.className = 'bounce-in';
            block.style.cssText = 'background:rgba(34,197,94,.5);color:#000;border-radius:6px;padding:10px;font-size:11px;font-family:var(--mono);text-align:center';
            block.innerHTML = '0x1A40<br>int[5]';
            $('sec-heap').appendChild(block);
            flyBall($('sec-heap'), { dir: 'r2l', label: '↑', color: 'var(--green)', dur: '0.8s', top: '50%' });
        }
        if ($('svh-status')) $('svh-status').textContent = '堆：malloc 分配 int[5]';
        setMetrics('4');
    }, spd(3400));

    State.setTimeout(() => {
        explain('⑤ fun1() 返回，它的活动记录自动弹栈；但堆内存若不 free 会泄漏！', 'warn');
        codeHL([7, 14]);
        if ($('sec-stack') && $('sec-stack').lastChild) {
            $('sec-stack').lastChild.classList.add('q-item-out');
        }
        if ($('svh-status')) $('svh-status').textContent = '栈：fun1() 弹栈（堆需手动 free）';
        setMetrics('5');
    }, spd(4600));

    State.setTimeout(() => {
        explain('✓ 关键区别：栈由编译器自动压/弹，堆由程序员 malloc/free 手动管理。', 'success');
        if ($('svh-status')) $('svh-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(5800));
};

// ==================== 2. 物理结构 vs 逻辑结构 ====================
Simulators.physicalLogical = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 物理结构 vs 逻辑结构 =====', 'info');
    explain('物理结构决定数据「怎么存」，逻辑结构决定数据「怎么用」。', 'info');
    setMetrics('0', '-', '-');

    viz(`
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:10px">
            <div style="border:1px solid var(--blue);border-radius:8px;padding:12px">
                <div style="color:var(--blue);font-size:13px;margin-bottom:10px">📦 物理结构（内存排布）</div>
                <div id="phys-array" style="margin-bottom:14px">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">数组：连续内存</div>
                    <div style="display:flex;gap:2px">
                        ${[10,20,30,40,50].map(v => `<div class="pl-cell" style="flex:1;text-align:center;padding:8px 0;background:rgba(0,0,0,.3);border-radius:4px;font-family:var(--mono);font-size:11px">${v}</div>`).join('')}
                    </div>
                </div>
                <div id="phys-list">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">链表：分散 + 指针串联</div>
                    <div style="display:flex;align-items:center;gap:2px;font-size:11px;font-family:var(--mono)">
                        ${[10,20,30].map(v => `<div class="pl-node" style="background:rgba(0,0,0,.3);border-radius:4px;padding:8px 6px">${v}</div><span style="color:var(--blue)">→</span>`).join('')}
                        <span style="color:var(--text-muted)">∅</span>
                    </div>
                </div>
            </div>
            <div style="border:1px solid var(--purple);border-radius:8px;padding:12px">
                <div style="color:var(--purple);font-size:13px;margin-bottom:10px">🧠 逻辑结构（使用方式）</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                    <div class="pl-logic" data-k="stack" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;text-align:center;font-size:12px">📚 栈<br><small style="color:var(--text-dim)">LIFO</small></div>
                    <div class="pl-logic" data-k="queue" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;text-align:center;font-size:12px">🎫 队列<br><small style="color:var(--text-dim)">FIFO</small></div>
                    <div class="pl-logic" data-k="tree" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;text-align:center;font-size:12px">🌳 树<br><small style="color:var(--text-dim)">层级</small></div>
                    <div class="pl-logic" data-k="graph" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;text-align:center;font-size:12px">🕸️ 图<br><small style="color:var(--text-dim)">网状</small></div>
                </div>
            </div>
        </div>
        <div id="pl-status" style="margin:0 10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">两类结构的关系...</div>
    `);

    State.setTimeout(() => {
        explain('① 物理结构只有两种：数组（连续）和链表（指针串联）。', 'info');
        codeHL(2);
        document.querySelectorAll('.pl-cell').forEach((c, i) => State.setTimeout(() => c.classList.add('node-flash'), i * spd(120)));
        if ($('pl-status')) $('pl-status').textContent = '数组：地址连续，支持下标 O(1) 随机访问';
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 链表节点散落在内存各处，靠指针连成逻辑上的一条线。', 'info');
        codeHL([4, 5, 6, 7]);
        document.querySelectorAll('.pl-node').forEach((c, i) => State.setTimeout(() => c.classList.add('node-flash'), i * spd(150)));
        if ($('pl-status')) $('pl-status').textContent = '链表：节点分散，插删 O(1)，访问需遍历 O(n)';
        setMetrics('2');
    }, spd(1800));

    State.setTimeout(() => {
        explain('③ 逻辑结构（栈/队列/树/图）都建立在物理结构之上。', 'info');
        codeHL([9, 10]);
        document.querySelectorAll('.pl-logic').forEach((c, i) => State.setTimeout(() => {
            c.classList.add('node-flash');
            c.style.borderLeft = '3px solid var(--purple)';
        }, i * spd(250)));
        if ($('pl-status')) $('pl-status').textContent = '逻辑结构：定义数据如何被组织和操作';
        setMetrics('3');
    }, spd(3000));

    State.setTimeout(() => {
        explain('✓ 例：栈/队列既可用数组实现，也可用链表实现——物理与逻辑解耦。', 'success');
        if ($('pl-status')) $('pl-status').textContent = '✓ 物理决定存储，逻辑决定用法';
        State.setRunning(mod, false);
    }, spd(4600));
};

// ==================== 3. 抽象数据类型 ADT ====================
Simulators.adt = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 抽象数据类型 ADT =====', 'info');
    explain('ADT = 数据表示 + 操作集合，对外隐藏内部实现。', 'info');
    setMetrics('0', '-', '-');

    viz(`
        <div style="padding:14px;display:flex;flex-direction:column;align-items:center;gap:14px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim)">外部调用者只看到接口，看不到内部实现 ▼</div>
            <div id="adt-pipe" class="viz-stage" style="width:80%;height:40px;background:rgba(0,0,0,.3);border-radius:6px"></div>
            <div style="width:80%;border:2px solid var(--blue);border-radius:10px;overflow:hidden">
                <div style="background:rgba(0,229,255,.15);color:var(--blue);padding:8px;text-align:center;font-size:13px">Array ADT（封装边界）</div>
                <div style="display:flex;gap:10px;padding:12px">
                    <div style="flex:1">
                        <div style="font-size:11px;color:var(--yellow);margin-bottom:6px">🔒 内部数据（private）</div>
                        <div id="adt-data" style="font-family:var(--mono);font-size:11px;background:rgba(0,0,0,.3);border-radius:6px;padding:8px;color:var(--text-dim)">int* arr<br>int size<br>int length</div>
                    </div>
                    <div style="flex:1">
                        <div style="font-size:11px;color:var(--green);margin-bottom:6px">🔓 公开操作（public）</div>
                        <div id="adt-ops" style="display:flex;flex-direction:column;gap:4px">
                            ${['get(i)','set(i,x)','append(x)','search(key)'].map(o => `<div class="adt-op" style="font-family:var(--mono);font-size:11px;background:rgba(34,197,94,.1);border-radius:4px;padding:4px 8px">${o}</div>`).join('')}
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div id="adt-status" style="margin:0 10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备调用...</div>
    `);

    const ops = ['get(i)', 'set(i,x)', 'append(x)', 'search(key)'];
    ops.forEach((op, i) => {
        State.setTimeout(() => {
            explain(`调用接口 ${op}：外部只需调用，无需关心内部用数组怎么实现。`, 'info');
            // 四个公开操作分别对应代码：get→行10、set→行11、append→行12、search→行13
            codeHL([10, 11, 12, 13][i]);
            flyBall($('adt-pipe'), { dir: 'l2r', label: '调用', color: 'var(--green)', dur: '0.7s', top: '50%' });
            const opEl = document.querySelectorAll('.adt-op')[i];
            if (opEl) opEl.classList.add('node-flash');
            if ($('adt-data')) $('adt-data').classList.add('cpu-flash');
            if ($('adt-status')) $('adt-status').textContent = `执行 ${op} → 内部操作 arr/size/length`;
            setMetrics(String(i + 1));
        }, spd(500 + i * 900));
    });

    State.setTimeout(() => {
        explain('✓ 这正是 C++ 的 class：数据成员私有，成员函数公开。封装 = 信息隐藏。', 'success');
        if ($('adt-status')) $('adt-status').textContent = '✓ 数据 + 操作 = 抽象数据类型';
        State.setRunning(mod, false);
    }, spd(500 + ops.length * 900));
};

// ==================== 4. 时间复杂度增长曲线 ====================
Simulators.timeComplexity = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 时间复杂度增长曲线 =====', 'info');
    explain('随着规模 n 增大，不同复杂度的运行量呈现巨大差异。', 'info');
    setMetrics('n=1', '-', '对比');

    const classes = [
        { name: 'O(1)',       color: 'var(--green)',  fn: n => 1 },
        { name: 'O(log n)',   color: 'var(--blue)',   fn: n => Math.log2(n) + 1 },
        { name: 'O(n)',       color: 'var(--yellow)', fn: n => n },
        { name: 'O(n log n)', color: 'var(--purple)', fn: n => n * (Math.log2(n) + 1) },
        { name: 'O(n²)',      color: 'var(--pink)',   fn: n => n * n },
        { name: 'O(2ⁿ)',      color: 'var(--red)',    fn: n => Math.pow(2, n) }
    ];

    viz(`
        <div style="padding:14px">
            <div style="display:flex;flex-direction:column;gap:10px">
                ${classes.map((c, i) => `
                    <div style="display:flex;align-items:center;gap:10px">
                        <div style="width:80px;font-family:var(--mono);font-size:12px;color:${c.color}">${c.name}</div>
                        <div style="flex:1;height:22px;background:rgba(0,0,0,.3);border-radius:4px;overflow:hidden">
                            <div id="tc-bar-${i}" style="height:100%;width:0%;background:${c.color};border-radius:4px;transition:width .4s ease"></div>
                        </div>
                        <div id="tc-val-${i}" style="width:90px;text-align:right;font-family:var(--mono);font-size:11px;color:var(--text-dim)">0</div>
                    </div>
                `).join('')}
            </div>
            <div id="tc-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">n = 1</div>
        </div>
    `);

    const ns = [1, 2, 4, 8, 16, 32];
    ns.forEach((n, step) => {
        State.setTimeout(() => {
            const vals = classes.map(c => c.fn(n));
            const max = Math.max(...vals);
            classes.forEach((c, i) => {
                const v = c.fn(n);
                if ($(`tc-bar-${i}`)) $(`tc-bar-${i}`).style.width = Math.min(100, (v / max) * 100) + '%';
                if ($(`tc-val-${i}`)) $(`tc-val-${i}`).textContent = v >= 10000 ? v.toExponential(1) : Math.round(v);
            });
            explain(`n = ${n}：O(n²)=${n*n}，O(2ⁿ)=${Math.pow(2,n)}。指数级迅速失控。`, step >= 4 ? 'warn' : 'info');
            codeHL([2, 3, 4, 5, 6, 7]);
            if ($('tc-status')) $('tc-status').textContent = `当前规模 n = ${n}`;
            setMetrics(`n=${n}`, `2ⁿ=${Math.pow(2,n)}`);
        }, spd(500 + step * 1000));
    });

    State.setTimeout(() => {
        explain('✓ 结论：n 较大时，O(n²) 和 O(2ⁿ) 算法不可用，必须优化到 O(n log n) 以内。', 'success');
        if ($('tc-status')) $('tc-status').textContent = '✓ 增长阶决定算法可行性';
        State.setRunning(mod, false);
    }, spd(500 + ns.length * 1000));
};

// ==================== 5. 从代码推导复杂度 ====================
Simulators.complexityFromCode = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 从代码推导时间复杂度 =====', 'info');
    explain('把循环结构映射成增长阶，是分析算法的基本功。', 'info');
    setMetrics('0', '-', '-');

    const cases = [
        { code: 'x = a + b;', big: 'O(1)', why: '单条语句，与 n 无关，常数时间。', color: 'var(--green)' },
        { code: 'for (i=0; i&lt;n; i++)\n    sum += a[i];', big: 'O(n)', why: '单层循环执行 n 次，线性时间。', color: 'var(--yellow)' },
        { code: 'for (i=0; i&lt;n; i++)\n  for (j=0; j&lt;n; j++)\n    c[i][j] = 0;', big: 'O(n²)', why: '双层嵌套循环，n×n 次，平方时间。', color: 'var(--pink)' },
        { code: 'while (n &gt; 1)\n    n = n / 2;', big: 'O(log n)', why: '每次规模折半，执行 log₂n 次，对数时间。', color: 'var(--blue)' }
    ];

    viz(`
        <div style="padding:14px;display:flex;flex-direction:column;gap:10px">
            ${cases.map((c, i) => `
                <div id="cfc-row-${i}" style="display:flex;gap:12px;align-items:center;background:rgba(0,0,0,.3);border-radius:8px;padding:10px;opacity:.4;transition:all .3s">
                    <pre style="flex:1;margin:0;font-family:var(--mono);font-size:11px;color:var(--text);white-space:pre-wrap">${c.code}</pre>
                    <div id="cfc-big-${i}" style="font-family:var(--mono);font-size:16px;font-weight:bold;color:${c.color};min-width:80px;text-align:center">?</div>
                </div>
            `).join('')}
            <div id="cfc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">逐段分析...</div>
        </div>
    `);

    cases.forEach((c, i) => {
        State.setTimeout(() => {
            const row = $(`cfc-row-${i}`);
            if (row) { row.style.opacity = '1'; row.classList.add('step-highlight'); }
            if ($(`cfc-big-${i}`)) { $(`cfc-big-${i}`).textContent = c.big; $(`cfc-big-${i}`).classList.add('bounce-in'); }
            explain(`${c.big}：${c.why}`, 'info');
            codeHL([[3], [5, 6], [8, 9, 10], [12]][i]);
            if ($('cfc-status')) $('cfc-status').textContent = `${c.code.split('\n')[0]} … → ${c.big}`;
            setMetrics(String(i + 1), '-', c.big);
        }, spd(600 + i * 1300));
    });

    State.setTimeout(() => {
        explain('✓ 口诀：顺序看最大项，循环看次数，折半看对数，嵌套相乘。', 'success');
        if ($('cfc-status')) $('cfc-status').textContent = '✓ 取最高阶项，去掉系数与低阶项';
        State.setRunning(mod, false);
    }, spd(600 + cases.length * 1300));
};

// ==================== 6. 递归的执行与追踪 ====================
Simulators.recursionTrace = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 递归的执行与追踪 =====', 'info');
    explain('以 fun(3) 为例：先「下行」展开到基准，再「上行」依次返回。', 'info');
    setMetrics('0', '-', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:10px">
                void fun(n){ if(n&gt;0){ printf(n); fun(n-1); } }
            </div>
            <div id="rt-tree" style="display:flex;flex-direction:column;gap:6px"></div>
            <div id="rt-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">开始调用 fun(3)</div>
        </div>
    `);

    const calls = [3, 2, 1, 0];
    // 下行：展开调用
    calls.forEach((n, i) => {
        State.setTimeout(() => {
            if ($('rt-tree')) {
                const el = document.createElement('div');
                el.id = `rt-call-${n}`;
                el.className = 'data-in';
                el.style.cssText = `margin-left:${i * 28}px;background:rgba(0,229,255,.1);border-left:3px solid var(--blue);border-radius:0 6px 6px 0;padding:6px 10px;font-family:var(--mono);font-size:12px`;
                el.innerHTML = n > 0 ? `fun(${n}) → 打印 ${n}，再调用 fun(${n - 1})` : `fun(0) → n 不大于 0，<span style="color:var(--green)">基准条件，返回</span>`;
                $('rt-tree').appendChild(el);
            }
            if (n > 0) explain(`下行：fun(${n}) 打印 ${n}，暂停在此调用 fun(${n - 1})。`, 'info');
            else explain('到达基准条件 fun(0)，停止下行，开始上行返回。', 'warn');
            codeHL(n > 0 ? [4, 5] : 3);
            if ($('rt-status')) $('rt-status').textContent = n > 0 ? `下行展开：fun(${n})` : '到达基准 fun(0)';
            setMetrics(String(i + 1));
        }, spd(500 + i * 900));
    });

    // 上行：返回
    const ret = [0, 1, 2, 3];
    ret.forEach((n, i) => {
        State.setTimeout(() => {
            const el = $(`rt-call-${n}`);
            if (el) { el.style.borderLeftColor = 'var(--green)'; el.style.background = 'rgba(34,197,94,.12)'; el.classList.add('node-flash'); }
            explain(`上行：fun(${n}) 执行完毕返回到上一层。`, 'success');
            codeHL(7);
            if ($('rt-status')) $('rt-status').textContent = `上行返回：fun(${n}) 完成`;
        }, spd(500 + calls.length * 900 + i * 700));
    });

    State.setTimeout(() => {
        explain('✓ 输出顺序 3 2 1（下行打印）。递归 = 下行展开 + 上行回收。', 'success');
        if ($('rt-status')) $('rt-status').textContent = '✓ 输出：3 2 1';
        State.setRunning(mod, false);
    }, spd(500 + calls.length * 900 + ret.length * 700 + 300));
};

// ==================== 7. 递归如何使用栈 ====================
Simulators.recursionStack = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 递归如何使用栈 =====', 'info');
    explain('每次递归调用都在栈上压入一个「活动记录」，返回时弹出。', 'info');
    setMetrics('0', '栈深 0', 'O(n) 空间');

    viz(`
        <div style="display:flex;gap:14px;padding:14px;height:280px">
            <div style="flex:1;display:flex;flex-direction:column">
                <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:8px">调用动作</div>
                <div id="rs-action" style="flex:1;display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
            </div>
            <div style="width:160px;display:flex;flex-direction:column">
                <div style="text-align:center;font-size:12px;color:var(--blue);margin-bottom:8px">📚 调用栈（栈顶在上）</div>
                <div id="rs-stack" style="flex:1;display:flex;flex-direction:column-reverse;gap:4px;border:1px solid var(--border);border-radius:8px;padding:8px;background:rgba(0,0,0,.3)"></div>
            </div>
        </div>
        <div id="rs-status" style="margin:0 14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">fun(3) 调用开始</div>
    `);

    let depth = 0;
    const log2 = (msg) => { if ($('rs-action')) { const e = document.createElement('div'); e.className = 'data-in'; e.textContent = msg; $('rs-action').appendChild(e); } };
    const push = (n) => {
        depth++;
        if ($('rs-stack')) {
            const e = document.createElement('div');
            e.id = `rs-ar-${n}`;
            e.className = 'q-item-in';
            e.style.cssText = 'background:var(--blue);color:#000;border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;text-align:center';
            e.textContent = `fun(n=${n})`;
            $('rs-stack').appendChild(e);
        }
        setMetrics(undefined, `栈深 ${depth}`);
    };
    const pop = (n) => {
        depth--;
        const e = $(`rs-ar-${n}`);
        if (e) { e.classList.add('q-item-out'); State.setTimeout(() => e.remove(), spd(300)); }
        setMetrics(undefined, `栈深 ${depth}`);
    };

    const push3 = [3, 2, 1, 0];
    push3.forEach((n, i) => {
        State.setTimeout(() => {
            push(n);
            log2(`压入 fun(${n}) 活动记录`);
            explain(`调用 fun(${n})：创建活动记录压栈，保存参数 n=${n}。`, 'info');
            codeHL(6);
            if ($('rs-status')) $('rs-status').textContent = `压栈 fun(${n})，当前栈深 ${i + 1}`;
            setMetrics(String(i + 1));
        }, spd(500 + i * 800));
    });

    const popOrder = [0, 1, 2, 3];
    popOrder.forEach((n, i) => {
        State.setTimeout(() => {
            pop(n);
            log2(`弹出 fun(${n})`);
            explain(`fun(${n}) 返回：活动记录弹栈，释放其局部变量。`, 'success');
            codeHL(8);
            if ($('rs-status')) $('rs-status').textContent = `弹栈 fun(${n})`;
        }, spd(500 + push3.length * 800 + i * 700));
    });

    State.setTimeout(() => {
        explain('✓ 递归深度 = 最大栈高度。深度过大会栈溢出（stack overflow）！', 'warn');
        if ($('rs-status')) $('rs-status').textContent = '✓ 空间复杂度 = O(递归深度)';
        State.setRunning(mod, false);
    }, spd(500 + push3.length * 800 + popOrder.length * 700 + 300));
};

// ==================== 8. 递归的种类 ====================
Simulators.recursionTypes = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 递归的种类 =====', 'info');
    explain('按递归调用的位置和数量，递归分为五种典型形态。', 'info');
    setMetrics('0', '-', '-');

    const types = [
        { name: '尾递归', en: 'Tail', desc: '递归调用是函数最后一步，可优化成循环。', color: 'var(--green)' },
        { name: '头递归', en: 'Head', desc: '递归调用在最前，处理动作在返回时进行。', color: 'var(--blue)' },
        { name: '树形递归', en: 'Tree', desc: '一次调用自身多次（如斐波那契），调用呈树状展开。', color: 'var(--purple)' },
        { name: '间接递归', en: 'Indirect', desc: 'A 调用 B，B 又调用 A，形成环。', color: 'var(--yellow)' },
        { name: '嵌套递归', en: 'Nested', desc: '递归调用的参数本身又是一次递归调用。', color: 'var(--pink)' }
    ];

    viz(`
        <div style="padding:14px;display:grid;grid-template-columns:1fr 1fr;gap:10px">
            ${types.map((t, i) => `
                <div id="rtp-${i}" style="background:rgba(0,0,0,.3);border-radius:8px;padding:12px;opacity:.35;transition:all .3s;border-left:3px solid ${t.color}">
                    <div style="font-size:13px;color:${t.color};margin-bottom:4px">${t.name} <small style="color:var(--text-muted)">${t.en}</small></div>
                    <div style="font-size:11px;color:var(--text-dim);line-height:1.5">${t.desc}</div>
                </div>
            `).join('')}
        </div>
        <div id="rtp-status" style="margin:0 14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">逐一展示...</div>
    `);

    types.forEach((t, i) => {
        State.setTimeout(() => {
            const el = $(`rtp-${i}`);
            if (el) { el.style.opacity = '1'; el.classList.add('node-flash'); }
            explain(`${t.name}（${t.en}）：${t.desc}`, 'info');
            codeHL([2, 5, 8, 12, 16][i]);
            if ($('rtp-status')) $('rtp-status').textContent = `${t.name} ${t.en} Recursion`;
            setMetrics(String(i + 1));
        }, spd(500 + i * 1100));
    });

    State.setTimeout(() => {
        explain('✓ 尾递归最易转循环；树形递归常有重复子问题，需记忆化优化。', 'success');
        if ($('rtp-status')) $('rtp-status').textContent = '✓ 五种递归形态';
        State.setRunning(mod, false);
    }, spd(500 + types.length * 1100));
};

// ==================== 9. 阶乘递归 ====================
Simulators.factorial = function(mod) {
    const { $, explain, State } = Utils;
    const N = 5;

    explain('===== 阶乘递归 fact(5) =====', 'info');
    explain('fact(n) = n × fact(n-1)，基准 fact(0) = 1。', 'info');
    setMetrics('0', '-', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div id="fac-chain" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:14px;font-family:var(--mono);font-size:12px"></div>
            <div id="fac-calc" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:12px"></div>
            <div id="fac-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">展开中...</div>
        </div>
    `);

    // 下行展开
    for (let n = N; n >= 0; n--) {
        const step = N - n;
        State.setTimeout(() => {
            if ($('fac-chain')) {
                const e = document.createElement('span');
                e.className = 'bounce-in';
                e.style.cssText = 'background:rgba(0,229,255,.12);border-radius:4px;padding:4px 8px;color:var(--blue)';
                e.textContent = n > 0 ? `fact(${n})` : 'fact(0)=1';
                $('fac-chain').appendChild(e);
                if (n > 0) { const s = document.createElement('span'); s.textContent = '='+n+'×'; s.style.color = 'var(--text-dim)'; $('fac-chain').appendChild(s); }
            }
            explain(n > 0 ? `下行：fact(${n}) 等待 fact(${n - 1}) 的结果。` : '基准：fact(0) = 1，开始回算。', n > 0 ? 'info' : 'warn');
            codeHL(n > 0 ? 4 : 3);
            if ($('fac-status')) $('fac-status').textContent = `展开 fact(${n})`;
            setMetrics(String(step + 1));
        }, spd(400 + step * 700));
    }

    // 上行回算
    let acc = 1;
    for (let n = 1; n <= N; n++) {
        const step = n;
        State.setTimeout(() => {
            acc *= n;
            if ($('fac-calc')) {
                const e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'color:var(--green)';
                e.textContent = `fact(${n}) = ${n} × fact(${n - 1}) = ${acc}`;
                $('fac-calc').appendChild(e);
            }
            explain(`上行：fact(${n}) = ${n} × ${acc / n} = ${acc}`, 'success');
            codeHL(4);
            if ($('fac-status')) $('fac-status').textContent = `回算 fact(${n}) = ${acc}`;
            setMetrics(undefined, `结果 ${acc}`);
        }, spd(400 + (N + 1) * 700 + n * 700));
    }

    State.setTimeout(() => {
        explain(`✓ fact(5) = 120。线性递归，深度 5，时间 O(n)。`, 'success');
        if ($('fac-status')) $('fac-status').textContent = '✓ 5! = 120';
        State.setRunning(mod, false);
    }, spd(400 + (N + 1) * 700 + (N + 1) * 700));
};

// ==================== 10. 幂运算递归（含快速幂对比）====================
Simulators.power = function(mod) {
    const { $, explain, State } = Utils;
    const base = 2, exp = 8;

    explain('===== 幂运算递归 pow(2,8) =====', 'info');
    explain('朴素：pow(m,n)=m×pow(m,n-1)，O(n)；快速幂折半，O(log n)。', 'info');
    setMetrics('0', '-', '对比');

    viz(`
        <div style="padding:14px;display:grid;grid-template-columns:1fr 1fr;gap:14px">
            <div style="border:1px solid var(--yellow);border-radius:8px;padding:12px">
                <div style="color:var(--yellow);font-size:13px;margin-bottom:8px">朴素递归 O(n)</div>
                <div id="pow-naive" style="display:flex;flex-direction:column;gap:3px;font-family:var(--mono);font-size:11px"></div>
                <div style="margin-top:8px;font-size:11px;color:var(--text-dim)">乘法次数：<span id="pow-naive-cnt" style="color:var(--yellow)">0</span></div>
            </div>
            <div style="border:1px solid var(--green);border-radius:8px;padding:12px">
                <div style="color:var(--green);font-size:13px;margin-bottom:8px">快速幂 O(log n)</div>
                <div id="pow-fast" style="display:flex;flex-direction:column;gap:3px;font-family:var(--mono);font-size:11px"></div>
                <div style="margin-top:8px;font-size:11px;color:var(--text-dim)">乘法次数：<span id="pow-fast-cnt" style="color:var(--green)">0</span></div>
            </div>
        </div>
        <div id="pow-status" style="margin:0 14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">对比两种实现...</div>
    `);

    // 朴素：8 层
    let naiveCnt = 0;
    for (let n = exp; n >= 1; n--) {
        const step = exp - n;
        State.setTimeout(() => {
            naiveCnt++;
            if ($('pow-naive')) { const e = document.createElement('div'); e.className = 'data-in'; e.style.color = 'var(--yellow)'; e.textContent = `pow(2,${n}) = 2 × pow(2,${n - 1})`; $('pow-naive').appendChild(e); }
            if ($('pow-naive-cnt')) $('pow-naive-cnt').textContent = naiveCnt;
            codeHL(4);
            if ($('pow-status')) $('pow-status').textContent = `朴素递归第 ${naiveCnt} 次乘法`;
            setMetrics(String(step + 1));
        }, spd(400 + step * 450));
    }

    // 快速幂：pow(2,8)=pow(2,4)²=pow(2,2)²...  约 3 层
    const fastSteps = ['pow(2,8) = pow(2,4)²', 'pow(2,4) = pow(2,2)²', 'pow(2,2) = pow(2,1)²', 'pow(2,1) = 2'];
    let fastCnt = 0;
    fastSteps.forEach((s, i) => {
        State.setTimeout(() => {
            fastCnt++;
            if ($('pow-fast')) { const e = document.createElement('div'); e.className = 'data-in'; e.style.color = 'var(--green)'; e.textContent = s; $('pow-fast').appendChild(e); }
            if ($('pow-fast-cnt')) $('pow-fast-cnt').textContent = fastCnt;
            codeHL([10, 11, 12]);
        }, spd(400 + exp * 450 + i * 600));
    });

    State.setTimeout(() => {
        explain(`✓ pow(2,8)=256。朴素 8 次乘法，快速幂仅 ${fastSteps.length} 次。n 越大差距越悬殊。`, 'success');
        if ($('pow-status')) $('pow-status').textContent = '✓ 快速幂：每次指数折半';
        setMetrics(undefined, '256', 'O(log n)');
        State.setRunning(mod, false);
    }, spd(400 + exp * 450 + fastSteps.length * 600));
};

// ==================== 11. 斐波那契与记忆化 ====================
Simulators.fibonacci = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 斐波那契与记忆化 =====', 'info');
    explain('朴素递归 fib(n)=fib(n-1)+fib(n-2) 会重复计算大量子问题。', 'info');
    setMetrics('0', '调用 0', 'O(2ⁿ)→O(n)');

    viz(`
        <div style="padding:14px;display:grid;grid-template-columns:1fr 1fr;gap:14px">
            <div style="border:1px solid var(--red);border-radius:8px;padding:12px">
                <div style="color:var(--red);font-size:13px;margin-bottom:8px">朴素递归 fib(5) · O(2ⁿ)</div>
                <div id="fib-tree" style="font-family:var(--mono);font-size:10px;line-height:1.6"></div>
                <div style="margin-top:8px;font-size:11px;color:var(--text-dim)">总调用次数：<span id="fib-naive-cnt" style="color:var(--red)">0</span></div>
            </div>
            <div style="border:1px solid var(--green);border-radius:8px;padding:12px">
                <div style="color:var(--green);font-size:13px;margin-bottom:8px">记忆化 · O(n)</div>
                <div id="fib-memo" style="display:flex;flex-wrap:wrap;gap:4px;font-family:var(--mono);font-size:11px"></div>
                <div style="margin-top:8px;font-size:11px;color:var(--text-dim)">计算次数：<span id="fib-memo-cnt" style="color:var(--green)">0</span></div>
            </div>
        </div>
        <div id="fib-status" style="margin:0 14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">对比...</div>
    `);

    // 朴素：列出 fib(5) 的调用树（含重复）
    const tree = [
        'fib(5)', ' fib(4)', '  fib(3)', '   fib(2)', '    fib(1)=1', '    fib(0)=0',
        '   fib(1)=1', '  fib(2) ↩重复', ' fib(3) ↩重复'
    ];
    let nCnt = 0;
    tree.forEach((line, i) => {
        State.setTimeout(() => {
            nCnt++;
            if ($('fib-tree')) {
                const e = document.createElement('div');
                e.className = 'data-in';
                const dup = line.includes('重复');
                e.style.color = dup ? 'var(--red)' : 'var(--text-dim)';
                e.textContent = line.replace(/ /g, '\u00A0');
                $('fib-tree').appendChild(e);
            }
            if ($('fib-naive-cnt')) $('fib-naive-cnt').textContent = nCnt;
            if (line.includes('重复')) explain(`朴素递归中 ${line.trim().replace(' ↩重复','')} 被重复计算！`, 'warn');
            codeHL(4);
            if ($('fib-status')) $('fib-status').textContent = '朴素递归展开调用树（红色为重复子问题）';
            setMetrics(String(i + 1));
        }, spd(400 + i * 500));
    });

    // 记忆化：fib(0)..fib(5) 各算一次
    const fibs = [0, 1, 1, 2, 3, 5];
    fibs.forEach((v, i) => {
        State.setTimeout(() => {
            if ($('fib-memo')) {
                const e = document.createElement('div');
                e.className = 'bounce-in';
                e.style.cssText = 'background:rgba(34,197,94,.15);border-radius:4px;padding:4px 8px;color:var(--green)';
                e.textContent = `fib(${i})=${v}`;
                $('fib-memo').appendChild(e);
                flyBall($('fib-memo'), { dir: 'l2r', label: '存', color: 'var(--green)', dur: '0.5s', top: '50%' });
            }
            // 记忆化核心：先查缓存命中（行11），未命中则计算并写入 memo（行12）
            codeHL([11, 12]);
            if ($('fib-memo-cnt')) $('fib-memo-cnt').textContent = i + 1;
        }, spd(400 + tree.length * 500 + i * 500));
    });

    State.setTimeout(() => {
        explain(`✓ fib(5)=5。朴素调用 ${tree.length} 次（含重复），记忆化只算 6 次。缓存消除重叠子问题。`, 'success');
        if ($('fib-status')) $('fib-status').textContent = '✓ 记忆化：O(2ⁿ) 降为 O(n)';
        State.setRunning(mod, false);
    }, spd(400 + tree.length * 500 + fibs.length * 500));
};

// ==================== 12. 组合数 nCr 递归（帕斯卡三角）====================
Simulators.ncr = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 组合数 nCr 递归 =====', 'info');
    explain('C(n,r) = C(n-1,r-1) + C(n-1,r)，正是帕斯卡三角形的递推。', 'info');
    setMetrics('0', '-', '帕斯卡');

    const rows = 6;
    let cells = '';
    for (let n = 0; n < rows; n++) {
        cells += `<div style="display:flex;justify-content:center;gap:6px;margin-bottom:6px">`;
        for (let r = 0; r <= n; r++) {
            cells += `<div id="pas-${n}-${r}" class="pas-cell" style="width:40px;height:32px;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;opacity:.3;transition:all .3s">·</div>`;
        }
        cells += `</div>`;
    }

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:12px">帕斯卡三角形：每个数 = 上方左右两数之和</div>
            ${cells}
            <div id="ncr-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐行生成...</div>
        </div>
    `);

    const C = (n, r) => { let res = 1; for (let i = 0; i < r; i++) res = res * (n - i) / (i + 1); return Math.round(res); };
    let stepCnt = 0, t = 500;
    for (let n = 0; n < rows; n++) {
        for (let r = 0; r <= n; r++) {
            const delay = t;
            const val = C(n, r);
            const isEdge = (r === 0 || r === n);
            State.setTimeout(() => {
                const cell = $(`pas-${n}-${r}`);
                if (cell) {
                    cell.textContent = val;
                    cell.style.opacity = '1';
                    cell.style.background = isEdge ? 'rgba(34,197,94,.2)' : 'rgba(0,229,255,.15)';
                    cell.style.color = isEdge ? 'var(--green)' : 'var(--blue)';
                    cell.classList.add('bounce-in');
                }
                codeHL(isEdge ? 3 : 4);
                stepCnt++;
                setMetrics(String(stepCnt), `C(${n},${r})=${val}`);
            }, spd(delay));
            t += 300;
        }
    }

    State.setTimeout(() => {
        explain('两条边界 C(n,0)=C(n,n)=1（绿色），内部由上方两数相加（蓝色）。', 'info');
        explain('✓ 例：C(5,2)=10 = C(4,1)+C(4,2) = 4+6。递归边界 + 叠加。', 'success');
        if ($('ncr-status')) $('ncr-status').textContent = '✓ C(n,r)=C(n-1,r-1)+C(n-1,r)';
        State.setRunning(mod, false);
    }, spd(t + 200));
};

// ==================== 13. 汉诺塔 ====================
Simulators.towerOfHanoi = function(mod) {
    const { $, explain, State } = Utils;
    const N = 3;

    explain('===== 汉诺塔（3 个盘）=====', 'info');
    explain('规则：每次只移一个盘，大盘不能压在小盘上。', 'info');
    explain('策略：把 n-1 个移到辅助柱 → 最大盘移到目标 → 再把 n-1 个移过去。', 'info');
    setMetrics('0', '移动 0', `2ⁿ-1 = ${Math.pow(2, N) - 1}`);

    const pegColors = ['var(--blue)', 'var(--yellow)', 'var(--green)'];
    const diskColors = ['var(--green)', 'var(--blue)', 'var(--yellow)', 'var(--pink)', 'var(--purple)'];
    // pegs[i] = 盘子数组，底大顶小；初始 A=[3,2,1]
    const pegs = [[], [], []];
    for (let d = N; d >= 1; d--) pegs[0].push(d);

    function renderPegs() {
        const names = ['A 源', 'B 辅助', 'C 目标'];
        let html = '<div style="display:flex;justify-content:space-around;align-items:flex-end;height:200px;padding:14px">';
        for (let p = 0; p < 3; p++) {
            html += `<div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;flex:1;height:100%">
                <div style="display:flex;flex-direction:column-reverse;align-items:center;gap:3px;flex:1;justify-content:flex-start">`;
            pegs[p].forEach(d => {
                const w = 28 + d * 22;
                html += `<div style="width:${w}px;height:18px;background:${diskColors[d - 1]};border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:10px;color:#000;font-weight:bold">${d}</div>`;
            });
            html += `</div>
                <div style="width:80%;height:4px;background:var(--text-muted);border-radius:2px;margin-top:4px"></div>
                <div style="font-size:11px;color:${pegColors[p]};margin-top:4px">${names[p]}</div>
            </div>`;
        }
        html += '</div>';
        return html;
    }

    viz(`<div id="hanoi-board">${renderPegs()}</div>
         <div id="hanoi-status" style="margin:0 14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">开始求解...</div>`);

    // 生成移动序列
    const moves = [];
    (function solve(n, from, aux, to) {
        if (n === 0) return;
        solve(n - 1, from, to, aux);
        moves.push([n, from, to]);
        solve(n - 1, aux, from, to);
    })(N, 0, 1, 2);

    const pegName = ['A', 'B', 'C'];
    moves.forEach((mv, i) => {
        State.setTimeout(() => {
            const [disk, from, to] = mv;
            const d = pegs[from].pop();
            pegs[to].push(d);
            if ($('hanoi-board')) $('hanoi-board').innerHTML = renderPegs();
            explain(`第 ${i + 1} 步：把盘 ${disk} 从 ${pegName[from]} 移到 ${pegName[to]}。`, 'info');
            codeHL(5);
            if ($('hanoi-status')) $('hanoi-status').textContent = `移动 ${pegName[from]} → ${pegName[to]}（盘 ${disk}）`;
            setMetrics(String(i + 1), `移动 ${i + 1}`);
        }, spd(700 + i * 850));
    });

    State.setTimeout(() => {
        explain(`✓ 完成！3 个盘共 ${moves.length} 次移动 = 2³-1 = 7。n 个盘需 2ⁿ-1 次。`, 'success');
        if ($('hanoi-status')) $('hanoi-status').textContent = '✓ 全部移到 C，共 7 步';
        State.setRunning(mod, false);
    }, spd(700 + moves.length * 850));
};

// ==================== 14. 课程导览 ====================
Simulators.courseIntro = function(mod) {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 课程导览 =====', 'info');
    explain('数据结构 = 数据在内存中的组织方式，分物理结构与逻辑结构。', 'info');
    setMetrics('0', '-', '全景');

    viz(`
        <div style="padding:16px">
            <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:14px">本课程要回答的核心问题</div>
            <div id="ci-pipe" class="viz-stage" style="height:36px;margin-bottom:14px"></div>
            <div id="ci-list" style="display:flex;flex-direction:column;gap:8px"></div>
            <div id="ci-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">导览中...</div>
        </div>
    `);

    const qs = [
        { q: '数据怎么存？', a: '物理结构：数组（连续）与链表（离散）', c: 'var(--blue)' },
        { q: '数据怎么用？', a: '逻辑结构：栈、队列、树、图', c: 'var(--purple)' },
        { q: '怎么衡量好坏？', a: '时间复杂度与空间复杂度', c: 'var(--yellow)' },
        { q: '怎么解决新问题？', a: '分治、贪心、动态规划、回溯', c: 'var(--green)' }
    ];
    // 四个问题对应代码注释行：怎么存→行2(物理结构)、怎么用→行3(逻辑结构)、
    // 怎么衡量→行1(数据结构总述，是评价的对象)、怎么解决→行4(本课程方法)
    const ciLines = [2, 3, 1, 4];
    qs.forEach((it, i) => {
        State.setTimeout(() => {
            if ($('ci-list')) {
                const e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${it.c};border-radius:0 6px 6px 0;padding:8px 12px;font-size:12px`;
                e.innerHTML = `<b style="color:${it.c}">${it.q}</b> → ${it.a}`;
                $('ci-list').appendChild(e);
            }
            flyBall($('ci-pipe'), { dir: 'l2r', label: String(i + 1), color: it.c, dur: '0.7s', top: '50%' });
            explain(`${it.q} ${it.a}`, 'info');
            codeHL(ciLines[i]);
            if ($('ci-status')) $('ci-status').textContent = it.q;
            setMetrics(String(i + 1));
        }, spd(500 + i * 1000));
    });

    State.setTimeout(() => {
        explain('✓ 本课用 C/C++ 从零实现这些结构，重点在「理解 + 会写」。', 'success');
        if ($('ci-status')) $('ci-status').textContent = '✓ 七大模块，循序渐进';
        State.setRunning(mod, false);
    }, spd(500 + qs.length * 1000));
};

// ==================== 15. 自然数求和递归 ====================
Simulators.sumNatural = function(mod) {
    const { $, explain, State } = Utils;
    const N = 5;

    explain('===== 自然数求和 sum(5) =====', 'info');
    explain('sum(n) = n + sum(n-1)，基准 sum(0) = 0。', 'info');
    setMetrics('0', '-', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div id="sn-chain" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:14px;font-family:var(--mono);font-size:12px"></div>
            <div id="sn-calc" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:12px"></div>
            <div id="sn-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">展开中...</div>
        </div>
    `);

    for (let n = N; n >= 0; n--) {
        const step = N - n;
        State.setTimeout(() => {
            if ($('sn-chain')) {
                const e = document.createElement('span');
                e.className = 'bounce-in';
                e.style.cssText = 'background:rgba(0,229,255,.12);border-radius:4px;padding:4px 8px;color:var(--blue)';
                e.textContent = n > 0 ? `sum(${n})` : 'sum(0)=0';
                $('sn-chain').appendChild(e);
                if (n > 0) { const s = document.createElement('span'); s.textContent = `=${n}+`; s.style.color = 'var(--text-dim)'; $('sn-chain').appendChild(s); }
            }
            explain(n > 0 ? `下行：sum(${n}) 等待 sum(${n - 1})。` : '基准：sum(0)=0，开始回算。', n > 0 ? 'info' : 'warn');
            codeHL(n > 0 ? 4 : 3);
            if ($('sn-status')) $('sn-status').textContent = `展开 sum(${n})`;
            setMetrics(String(step + 1));
        }, spd(400 + step * 650));
    }

    let acc = 0;
    for (let n = 1; n <= N; n++) {
        State.setTimeout(() => {
            acc += n;
            if ($('sn-calc')) {
                const e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'color:var(--green)';
                e.textContent = `sum(${n}) = ${n} + sum(${n - 1}) = ${acc}`;
                $('sn-calc').appendChild(e);
            }
            explain(`上行：sum(${n}) = ${n} + ${acc - n} = ${acc}`, 'success');
            codeHL(4);
            if ($('sn-status')) $('sn-status').textContent = `回算 sum(${n}) = ${acc}`;
            setMetrics(undefined, `结果 ${acc}`);
        }, spd(400 + (N + 1) * 650 + n * 650));
    }

    State.setTimeout(() => {
        explain('✓ sum(5)=15。也可用公式 n(n+1)/2 一步算出。', 'success');
        if ($('sn-status')) $('sn-status').textContent = '✓ sum(5) = 15';
        State.setRunning(mod, false);
    }, spd(400 + (N + 1) * 650 + (N + 1) * 650));
};

// ==================== 16. 泰勒级数与霍纳法则 ====================
Simulators.taylorSeries = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    const x = 1, terms = 6;

    explain('===== 泰勒级数 e^x（霍纳法则）=====', 'info');
    explain('e^x = 1 + x/1 + x²/2! + x³/3! + ...，霍纳法则自内向外累乘减少运算。', 'info');
    setMetrics('0', '项 0', '近似');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-family:var(--mono);font-size:12px;color:var(--text-dim);margin-bottom:12px">e^x ≈ 1 + x/1!(1 + x/2(1 + x/3(...)))</div>
            <div id="ts-pipe" class="viz-stage" style="height:36px;margin-bottom:12px"></div>
            <div id="ts-terms" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:12px"></div>
            <div style="margin-top:10px;font-size:12px">当前近似值：<span id="ts-sum" style="color:var(--green);font-family:var(--mono)">1.000000</span> <span style="color:var(--text-muted)">（真值 e≈2.718282）</span></div>
            <div id="ts-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">逐项累加...</div>
        </div>
    `);

    let sum = 1, fact = 1, xp = 1;
    for (let k = 1; k <= terms; k++) {
        State.setTimeout(() => {
            fact *= k; xp *= x;
            const term = xp / fact;
            sum += term;
            if ($('ts-terms')) {
                const e = document.createElement('div');
                e.className = 'data-in';
                e.style.color = 'var(--blue)';
                e.textContent = `第${k}项: x^${k}/${k}! = ${term.toFixed(6)}`;
                $('ts-terms').appendChild(e);
            }
            flyBall($('ts-pipe'), { dir: 'l2r', label: '+', color: 'var(--blue)', dur: '0.6s', top: '50%' });
            if ($('ts-sum')) $('ts-sum').textContent = sum.toFixed(6);
            explain(`加入第 ${k} 项 ${term.toFixed(6)}，累加和 = ${sum.toFixed(6)}`, 'info');
            // 第 k 项 = x^n/n!：累乘 x^n（行10）、累乘 n!（行11）、加上该项 r+p/f（行12）
            codeHL([10, 11, 12]);
            if ($('ts-status')) $('ts-status').textContent = `已累加 ${k} 项，近似 ${sum.toFixed(4)}`;
            setMetrics(String(k), `项 ${k}`);
        }, spd(500 + (k - 1) * 900));
    }

    State.setTimeout(() => {
        explain('✓ 项数越多越逼近 e≈2.718282。霍纳法则避免重复算幂和阶乘，更高效。', 'success');
        if ($('ts-status')) $('ts-status').textContent = '✓ 级数收敛到 e';
        State.setRunning(mod, false);
    }, spd(500 + terms * 900));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
