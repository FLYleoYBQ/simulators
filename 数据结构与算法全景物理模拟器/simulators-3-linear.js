/**
 * 📊 模块三 · 数组·字符串·矩阵 —— 主面板模拟器
 *
 * 对应课程章节：06（数组表示）、07（数组 ADT/查找）、08-10（字符串与矩阵）。
 * 设计原则：让学习者「看见数据结构本身」——用单元格 arrayCells + 状态配色
 * （compare/swap/sorted/pivot/muted）、指针箭头 pointerTag、CSS grid 网格，
 * 而不是抽象飞行小球。
 *
 * 公共助手见 simulators-common.js：
 *   DSA_STATE / arrayCells / cellState / cellValue / pointerTag /
 *   barChart / barState / barValue / viz / setMetrics / spd
 * 约定：
 *   - 定时器统一 State.setTimeout（禁止裸 setTimeout）
 *   - DOM 访问用 if ($('xxx')) 防御，自定义 id 加 ln- 前缀
 *   - 结尾必须 State.setRunning(mod, false)
 */

var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== 1. 数组的引入与声明 ====================
Simulators.arrayIntro = function(mod) {
    const { $, explain, State } = Utils;
    const vals = [12, 25, 7, 40, 18];
    const base = 200, size = 4;

    explain('===== 数组的引入与声明 =====', 'info');
    explain('数组 = 相同类型元素的连续内存块，声明时确定类型与长度：int A[5]。', 'info');
    setMetrics('0', '-', 'O(1) 访问');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:8px">
                声明 <span style="font-family:var(--mono);color:var(--blue)">int A[5];</span> —— 5 个 int 连续存放
            </div>
            ${arrayCells('ln-ai', vals)}
            <div id="ln-ai-addr" style="display:flex;gap:6px;justify-content:center;margin-top:6px"></div>
            <div id="ln-ai-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备讲解数组三要素...</div>
        </div>
    `);

    // 地址行（与单元格对齐）
    if ($('ln-ai-addr')) {
        $('ln-ai-addr').innerHTML = vals.map((v, i) =>
            `<div id="ln-ai-ad-${i}" style="min-width:40px;text-align:center;font-family:var(--mono);font-size:10px;color:var(--text-muted)">&nbsp;</div>`
        ).join('');
    }

    State.setTimeout(() => {
        explain('① 三要素：基地址（首元素地址）、元素类型大小、下标 index 从 0 开始。', 'info');
        codeHL(4);
        for (let i = 0; i < vals.length; i++) cellState('ln-ai', i, 'active');
        if ($('ln-ai-status')) $('ln-ai-status').textContent = '基址 = 200，每个 int 占 4 字节';
        setMetrics('1');
    }, spd(600));

    State.setTimeout(() => {
        explain('② 编译器用公式定位：address(A[i]) = 基址 + i × 元素大小。', 'info');
        codeHL(8);
        vals.forEach((v, i) => {
            if ($(`ln-ai-ad-${i}`)) $(`ln-ai-ad-${i}`).textContent = (base + i * size);
        });
        if ($('ln-ai-status')) $('ln-ai-status').textContent = 'A[i] 地址 = 200 + i × 4';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 随机访问 A[3]：直接算出地址 200 + 3×4 = 212，一步到位，O(1)。', 'info');
        codeHL(9);
        for (let i = 0; i < vals.length; i++) cellState('ln-ai', i, i === 3 ? 'pivot' : 'muted');
        if ($('ln-ai-ad-3')) $('ln-ai-ad-3').style.color = 'var(--purple)';
        if ($('ln-ai-status')) $('ln-ai-status').textContent = 'A[3] = 40 @ 地址 212（无需遍历）';
        setMetrics('3', '1 次寻址');
    }, spd(2900));

    State.setTimeout(() => {
        explain('✓ 数组优势：连续内存 + 下标公式 = O(1) 随机访问；代价是大小固定。', 'success');
        for (let i = 0; i < vals.length; i++) cellState('ln-ai', i, 'sorted');
        if ($('ln-ai-status')) $('ln-ai-status').textContent = '✓ 连续存储，下标即地址';
        State.setRunning(mod, false);
    }, spd(4100));
};

// ==================== 2. 静态数组 vs 动态数组 ====================
Simulators.staticDynamicArray = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 静态数组 vs 动态数组 =====', 'info');
    explain('静态数组在栈上、编译期定大小；动态数组在堆上、运行时 malloc 定大小。', 'info');
    setMetrics('0', '-', '存储位置对比');

    viz(`
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:14px">
            <div style="border:1px solid var(--blue);border-radius:8px;padding:12px">
                <div style="color:var(--blue);font-size:13px;margin-bottom:8px">📌 静态数组（栈 Stack）</div>
                <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);margin-bottom:8px">int A[5];</div>
                ${arrayCells('ln-sd-s', [0, 0, 0, 0, 0])}
                <div id="ln-sd-s-note" style="margin-top:8px;font-size:11px;color:var(--text-muted)">大小固定，函数结束自动回收</div>
            </div>
            <div style="border:1px solid var(--green);border-radius:8px;padding:12px">
                <div style="color:var(--green);font-size:13px;margin-bottom:8px">🧩 动态数组（堆 Heap）</div>
                <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);margin-bottom:8px">int* p = malloc(...)</div>
                <div id="ln-sd-d-wrap">${arrayCells('ln-sd-d', [0, 0, 0])}</div>
                <div id="ln-sd-d-note" style="margin-top:8px;font-size:11px;color:var(--text-muted)">运行时申请，需手动 free</div>
            </div>
        </div>
        <div id="ln-sd-status" style="margin:0 14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">对比两类数组...</div>
    `);

    State.setTimeout(() => {
        explain('① 静态数组：int A[5] 编译时即在栈帧中预留 5 格，地址连续。', 'info');
        codeHL(3);
        [0, 1, 2, 3, 4].forEach((i) => State.setTimeout(() => cellState('ln-sd-s', i, 'active'), spd(i * 120)));
        if ($('ln-sd-status')) $('ln-sd-status').textContent = '静态：栈上固定 5 格，速度快但不可变长';
        setMetrics('1');
    }, spd(600));

    State.setTimeout(() => {
        explain('② 动态数组：运行时按需 malloc，大小可由用户输入决定。', 'info');
        codeHL([9, 10]);
        [0, 1, 2].forEach((i) => State.setTimeout(() => cellState('ln-sd-d', i, 'sorted'), spd(i * 120)));
        if ($('ln-sd-status')) $('ln-sd-status').textContent = '动态：堆上申请 3 格，运行期才确定';
        setMetrics('2');
    }, spd(1800));

    State.setTimeout(() => {
        explain('③ 需求变大时，动态数组可重新 malloc 扩到更大；静态数组无能为力。', 'warn');
        codeHL(14);
        if ($('ln-sd-d-wrap')) $('ln-sd-d-wrap').innerHTML = arrayCells('ln-sd-d', [0, 0, 0, 0, 0, 0]);
        for (let i = 0; i < 6; i++) cellState('ln-sd-d', i, 'sorted');
        if ($('ln-sd-status')) $('ln-sd-status').textContent = '动态扩容到 6 格（静态做不到）';
        setMetrics('3', '可变长');
    }, spd(3000));

    State.setTimeout(() => {
        explain('✓ 选择：大小已知用静态（省心）；大小不定用动态（灵活，但记得 free 防泄漏）。', 'success');
        if ($('ln-sd-status')) $('ln-sd-status').textContent = '✓ 静态省心 · 动态灵活';
        State.setRunning(mod, false);
    }, spd(4200));
};

// ==================== 3. 增大数组容量 ====================
Simulators.increaseArraySize = function(mod) {
    const { $, explain, State } = Utils;
    const oldVals = [10, 20, 30, 40];

    explain('===== 增大数组容量 =====', 'info');
    explain('数组无法原地变长，扩容三步：申请更大新数组 → 拷贝旧元素 → 释放旧数组。', 'info');
    setMetrics('0', '0 次拷贝', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--blue);margin-bottom:6px">旧数组（容量 4，已满）</div>
            ${arrayCells('ln-ia-old', oldVals)}
            <div style="text-align:center;font-size:18px;color:var(--text-muted);margin:10px 0">⬇ 申请 2 倍容量并逐个拷贝</div>
            <div style="font-size:12px;color:var(--green);margin-bottom:6px">新数组（容量 8）</div>
            ${arrayCells('ln-ia-new', ['', '', '', '', '', '', '', ''])}
            <div id="ln-ia-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">旧数组已满，触发扩容...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 在堆上申请一块 2 倍大小的新数组（容量 8），此时为空。', 'info');
        codeHL(4);
        for (let i = 0; i < 8; i++) cellState('ln-ia-new', i, 'active');
        if ($('ln-ia-status')) $('ln-ia-status').textContent = '新数组分配完成，准备搬运数据';
        setMetrics('1');
    }, spd(700));

    // 逐个拷贝
    oldVals.forEach((v, i) => {
        State.setTimeout(() => {
            cellState('ln-ia-old', i, 'compare');
            cellValue('ln-ia-new', i, v);
            cellState('ln-ia-new', i, 'sorted');
            explain(`拷贝 A[${i}] = ${v} 到新数组对应位置。`, 'info');
            codeHL([5, 6]);
            if ($('ln-ia-status')) $('ln-ia-status').textContent = `搬运第 ${i + 1}/${oldVals.length} 个元素：${v}`;
            setMetrics(String(i + 2), `${i + 1} 次拷贝`);
        }, spd(1500 + i * 800));
    });

    State.setTimeout(() => {
        explain('② 拷贝完成，释放（free）旧数组，指针指向新数组。', 'warn');
        codeHL(7);
        for (let i = 0; i < oldVals.length; i++) cellState('ln-ia-old', i, 'muted');
        if ($('ln-ia-status')) $('ln-ia-status').textContent = '旧数组已释放，新增空位待填充';
    }, spd(1500 + oldVals.length * 800 + 200));

    State.setTimeout(() => {
        explain('✓ 这正是 C++ vector / Java ArrayList 的扩容原理：拷贝 n 个元素，单次 O(n)。', 'success');
        if ($('ln-ia-status')) $('ln-ia-status').textContent = '✓ 扩容 = 申请 + 拷贝 + 释放';
        State.setRunning(mod, false);
    }, spd(1500 + oldVals.length * 800 + 1200));
};

// ==================== 4. 二维数组 ====================
Simulators.twoDArray = function(mod) {
    const { $, explain, State } = Utils;
    const R = 3, C = 4;
    const grid = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]];

    explain('===== 二维数组 =====', 'info');
    explain('二维数组 = 数组的数组：A[3][4] 表示 3 行 4 列，用 A[i][j] 访问。', 'info');
    setMetrics('0', '-', '行 × 列');

    let cells = '';
    for (let i = 0; i < R; i++) {
        for (let j = 0; j < C; j++) {
            cells += `<div id="ln-2d-${i}-${j}" data-st="default" style="display:flex;align-items:center;justify-content:center;height:46px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:14px;transition:all .25s">${grid[i][j]}</div>`;
        }
    }

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:10px">
                <span style="font-family:var(--mono);color:var(--blue)">int A[3][4];</span> —— 3 行 4 列网格
            </div>
            <div style="display:grid;grid-template-columns:repeat(${C}, 56px);gap:6px;justify-content:center">${cells}</div>
            <div id="ln-2d-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">用行号、列号定位元素...</div>
        </div>
    `);

    const setG = (i, j, st) => {
        const el = $(`ln-2d-${i}-${j}`);
        if (!el) return;
        const c = (typeof DSA_STATE !== 'undefined' && DSA_STATE[st]) || { bg: 'rgba(0,0,0,.3)', bd: 'var(--border)', fg: 'var(--text)' };
        el.style.background = c.bg; el.style.borderColor = c.bd; el.style.color = c.fg;
    };

    State.setTimeout(() => {
        explain('① 逐行扫描：第 0 行高亮，元素为 A[0][0..3]。', 'info');
        codeHL(4);
        for (let j = 0; j < C; j++) State.setTimeout(() => setG(0, j, 'active'), spd(j * 100));
        if ($('ln-2d-status')) $('ln-2d-status').textContent = '第 0 行：A[0][0..3]';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 每一行本身就是一个一维数组，A 是「指向行的指针」。', 'info');
        codeHL([9, 10, 11]);
        for (let i = 0; i < R; i++) State.setTimeout(() => { for (let j = 0; j < C; j++) setG(i, j, 'muted'); }, spd(i * 250));
        if ($('ln-2d-status')) $('ln-2d-status').textContent = '3 行 = 3 个长度为 4 的一维数组';
        setMetrics('2');
    }, spd(1800));

    State.setTimeout(() => {
        explain('③ 定位单个元素 A[1][2]：先选第 1 行，再取第 2 列。', 'info');
        codeHL(5);
        setG(1, 2, 'pivot');
        if ($('ln-2d-status')) $('ln-2d-status').textContent = 'A[1][2] = 7（行号 1，列号 2）';
        setMetrics('3', '行1列2');
    }, spd(3000));

    State.setTimeout(() => {
        explain('✓ 二维数组三种声明：静态 A[3][4]、指针数组 int*[3]、双指针 int**（堆）。', 'success');
        for (let j = 0; j < C; j++) setG(1, j, 'sorted');
        if ($('ln-2d-status')) $('ln-2d-status').textContent = '✓ A[i][j]：行优先定位';
        State.setRunning(mod, false);
    }, spd(4200));
};

// ==================== 5. 行主序与列主序映射 ====================
Simulators.rowColMajor = function(mod) {
    const { $, explain, State } = Utils;
    const R = 3, C = 4;
    let label = 0;
    const grid = [];
    for (let i = 0; i < R; i++) { grid[i] = []; for (let j = 0; j < C; j++) grid[i][j] = `${i},${j}`; }

    explain('===== 行主序与列主序映射 =====', 'info');
    explain('二维数组实际存在一维内存里。行主序：按行铺开；列主序：按列铺开。', 'info');
    setMetrics('0', '-', '二维→一维');

    let cells = '';
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        cells += `<div id="ln-rc-g-${i}-${j}" data-st="default" style="display:flex;align-items:center;justify-content:center;height:42px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:12px;transition:all .25s">${grid[i][j]}</div>`;
    }
    let lin = '';
    for (let k = 0; k < R * C; k++) {
        lin += `<div id="ln-rc-l-${k}" style="min-width:36px;text-align:center;border:1px dashed var(--border);border-radius:5px;padding:6px 2px;font-family:var(--mono);font-size:11px;color:var(--text-muted);transition:all .25s">·</div>`;
    }

    viz(`
        <div style="padding:14px">
            <div style="display:flex;gap:24px;justify-content:center;flex-wrap:wrap">
                <div>
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px;text-align:center">二维视图 A[3][4]</div>
                    <div style="display:grid;grid-template-columns:repeat(${C}, 48px);gap:5px">${cells}</div>
                </div>
            </div>
            <div style="font-size:11px;color:var(--text-dim);margin:12px 0 6px;text-align:center">一维内存（基址 200）</div>
            <div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap">${lin}</div>
            <div id="ln-rc-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">选择映射方式...</div>
        </div>
    `);

    const setG = (i, j, st) => {
        const el = $(`ln-rc-g-${i}-${j}`);
        if (!el) return;
        const c = (typeof DSA_STATE !== 'undefined' && DSA_STATE[st]) || DSA_STATE.default;
        el.style.background = c.bg; el.style.borderColor = c.bd; el.style.color = c.fg;
    };
    const fillLin = (k, text, color) => {
        const el = $(`ln-rc-l-${k}`);
        if (!el) return;
        el.textContent = text; el.style.color = color; el.style.borderColor = color; el.style.borderStyle = 'solid';
        el.classList.add('bounce-in');
    };

    // 行主序：i 外层，j 内层
    let order = [];
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) order.push([i, j]);

    State.setTimeout(() => {
        explain('① 行主序（Row-major，C/C++ 采用）：第 0 行整行先存，再存第 1 行……', 'info');
        codeHL(4);
        if ($('ln-rc-status')) $('ln-rc-status').textContent = '行主序：行 0 → 行 1 → 行 2 依次铺开';
        setMetrics('1', '-', 'Row-major');
    }, spd(600));

    order.forEach((p, k) => {
        State.setTimeout(() => {
            const [i, j] = p;
            setG(i, j, 'active');
            fillLin(k, `${i},${j}`, 'var(--blue)');
            codeHL(7);
            if ($('ln-rc-status')) $('ln-rc-status').textContent = `A[${i}][${j}] → 一维下标 ${k}（= ${i}×4 + ${j}）`;
        }, spd(900 + k * 320));
    });

    const afterRow = 900 + order.length * 320;

    State.setTimeout(() => {
        explain('② 行主序公式：addr = 基址 + (i × 列数 + j) × 元素大小。', 'info');
        explain('例：A[1][2] → 200 + (1×4 + 2)×4 = 200 + 24 = 224。', 'info');
        codeHL([5, 7]);
        setG(1, 2, 'pivot');
        if ($('ln-rc-l-6')) { $('ln-rc-l-6').style.background = 'rgba(168,85,247,.22)'; $('ln-rc-l-6').style.color = 'var(--purple)'; }
        if ($('ln-rc-status')) $('ln-rc-status').textContent = 'A[1][2] 在一维第 6 个位置 @ 224';
        setMetrics('2');
    }, spd(afterRow + 300));

    State.setTimeout(() => {
        explain('③ 对比列主序（Column-major，Fortran/MATLAB）：先存第 0 列整列再换列。', 'warn');
        codeHL([10, 11]);
        // 重置并按列主序重新填充
        for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) setG(i, j, 'muted');
        for (let k = 0; k < R * C; k++) { const el = $(`ln-rc-l-${k}`); if (el) { el.textContent = '·'; el.style.color = 'var(--text-muted)'; el.style.borderColor = 'var(--border)'; el.style.borderStyle = 'dashed'; el.style.background = 'transparent'; } }
        let colOrder = [];
        for (let j = 0; j < C; j++) for (let i = 0; i < R; i++) colOrder.push([i, j]);
        colOrder.forEach((p, k) => {
            State.setTimeout(() => {
                const [i, j] = p;
                setG(i, j, 'compare');
                fillLin(k, `${i},${j}`, 'var(--yellow)');
                if ($('ln-rc-status')) $('ln-rc-status').textContent = `列主序：A[${i}][${j}] → 一维下标 ${k}`;
            }, spd(k * 260));
        });
        setMetrics('3', '-', 'Col-major');
    }, spd(afterRow + 1500));

    State.setTimeout(() => {
        explain('✓ 行主序按行连续，列主序按列连续——映射不同，公式因此不同。', 'success');
        if ($('ln-rc-status')) $('ln-rc-status').textContent = '✓ 行主序 vs 列主序：内存铺开顺序不同';
        State.setRunning(mod, false);
    }, spd(afterRow + 1500 + R * C * 260 + 400));
};

// ==================== 6. 多维数组地址公式 ====================
Simulators.ndArrayFormula = function(mod) {
    const { $, explain, State } = Utils;
    // 以 3D 数组 A[2][3][4] 为例
    const d = [2, 3, 4];
    const idx = [1, 2, 3];
    const base = 1000, esize = 4;

    explain('===== 多维数组地址公式 =====', 'info');
    explain('n 维数组地址 = 基址 + (各维下标 × 该维之后所有维大小之积) 之和 × 元素大小。', 'info');
    setMetrics('0', '-', 'O(1) 寻址');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim);margin-bottom:10px">
                <span style="font-family:var(--mono);color:var(--blue)">int A[2][3][4];</span> 访问 <span style="font-family:var(--mono);color:var(--purple)">A[1][2][3]</span>
            </div>
            <div id="ln-nd-dims" style="display:flex;gap:8px;justify-content:center;margin-bottom:14px"></div>
            <div id="ln-nd-steps" style="display:flex;flex-direction:column;gap:6px;font-family:var(--mono);font-size:12px"></div>
            <div id="ln-nd-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐维累加偏移...</div>
        </div>
    `);

    if ($('ln-nd-dims')) {
        $('ln-nd-dims').innerHTML = d.map((dim, k) =>
            `<div id="ln-nd-dim-${k}" style="border:1px solid var(--border);border-radius:6px;padding:8px 12px;text-align:center;transition:all .25s">
                <div style="font-size:10px;color:var(--text-muted)">第 ${k} 维</div>
                <div style="font-family:var(--mono);font-size:13px">size=${dim}</div>
                <div style="font-size:10px;color:var(--blue)">idx=${idx[k]}</div>
            </div>`
        ).join('');
    }

    const addStep = (html, color) => {
        if (!$('ln-nd-steps')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.25);border-left:3px solid ${color};border-radius:0 6px 6px 0;padding:6px 10px`;
        e.innerHTML = html;
        $('ln-nd-steps').appendChild(e);
    };

    // 计算各维步长（行主序）：stride[k] = 后面维度之积
    const stride = d.map((_, k) => d.slice(k + 1).reduce((a, b) => a * b, 1));
    let offset = 0;

    [0, 1, 2].forEach((k) => {
        State.setTimeout(() => {
            const el = $(`ln-nd-dim-${k}`);
            if (el) { el.style.background = 'rgba(0,229,255,.18)'; el.style.borderColor = 'var(--blue)'; }
            const contrib = idx[k] * stride[k];
            offset += contrib;
            addStep(`第 ${k} 维：idx ${idx[k]} × 步长 ${stride[k]} = <b style="color:var(--blue)">${contrib}</b>`, 'var(--blue)');
            explain(`第 ${k} 维贡献偏移：${idx[k]} × ${stride[k]} = ${contrib}（步长 = 后面各维之积）。`, 'info');
            codeHL(8);
            if ($('ln-nd-status')) $('ln-nd-status').textContent = `累计元素偏移 = ${offset}`;
            setMetrics(String(k + 1));
        }, spd(700 + k * 1000));
    });

    State.setTimeout(() => {
        const addr = base + offset * esize;
        addStep(`总偏移 = ${offset} 个元素 → 字节 = ${offset} × ${esize} = ${offset * esize}`, 'var(--purple)');
        addStep(`地址 = 基址 ${base} + ${offset * esize} = <b style="color:var(--green)">${addr}</b>`, 'var(--green)');
        explain(`合计偏移 ${offset} 个元素，地址 = ${base} + ${offset}×${esize} = ${addr}。`, 'info');
        codeHL([5, 6]);
        if ($('ln-nd-status')) $('ln-nd-status').textContent = `A[1][2][3] @ 地址 ${addr}`;
        setMetrics('4', `偏移 ${offset}`);
    }, spd(700 + 3 * 1000 + 400));

    State.setTimeout(() => {
        explain('✓ 任意维度都靠一组步长一次算出地址，所以多维数组随机访问仍是 O(1)。', 'success');
        codeHL([2, 3, 4]);
        if ($('ln-nd-status')) $('ln-nd-status').textContent = '✓ 步长法：多维寻址同样 O(1)';
        State.setRunning(mod, false);
    }, spd(700 + 3 * 1000 + 1600));
};

// ==================== 7. 数组 ADT ====================
Simulators.arrayAdt = function(mod) {
    const { $, explain, State } = Utils;
    let vals = [5, 9, 2, 7];
    const cap = 8;

    explain('===== 数组 ADT =====', 'info');
    explain('数组 ADT 封装三个数据：arr（堆内存）、size（容量）、length（已用个数），并暴露操作。', 'info');
    setMetrics('0', 'len 4 / cap 8', 'ADT');

    viz(`
        <div style="padding:14px">
            <div style="display:flex;gap:10px;justify-content:center;margin-bottom:12px;font-family:var(--mono);font-size:11px">
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:6px 10px">size = <span id="ln-adt-size" style="color:var(--blue)">8</span></div>
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:6px 10px">length = <span id="ln-adt-len" style="color:var(--green)">4</span></div>
            </div>
            <div id="ln-adt-wrap">${arrayCells('ln-adt', [5, 9, 2, 7, '', '', '', ''])}</div>
            <div id="ln-adt-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">演示 ADT 操作序列...</div>
        </div>
    `);
    // 标记空位为 muted
    State.setTimeout(() => { for (let i = vals.length; i < cap; i++) cellState('ln-adt', i, 'muted'); }, spd(50));

    const refreshLen = () => { if ($('ln-adt-len')) $('ln-adt-len').textContent = vals.length; };

    State.setTimeout(() => {
        explain('① display()：从下标 0 遍历到 length-1，输出全部有效元素。', 'info');
        codeHL([9, 10, 11]);
        vals.forEach((v, i) => State.setTimeout(() => cellState('ln-adt', i, 'active'), spd(i * 150)));
        if ($('ln-adt-status')) $('ln-adt-status').textContent = 'display：遍历 [0, length) = 5 9 2 7';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② append(11)：在 length 处写入新值，length 自增（容量够，O(1)）。', 'info');
        codeHL([14, 15, 16]);
        vals.push(11);
        cellValue('ln-adt', 4, 11); cellState('ln-adt', 4, 'sorted');
        refreshLen();
        if ($('ln-adt-status')) $('ln-adt-status').textContent = 'append(11)：写入下标 4，length → 5';
        setMetrics('2', 'len 5 / cap 8');
    }, spd(2200));

    State.setTimeout(() => {
        explain('③ get(2) / set(2, 99)：按下标 O(1) 读写，体现数组随机访问的优势。', 'info');
        codeHL([18, 19]);
        cellValue('ln-adt', 2, 99); cellState('ln-adt', 2, 'pivot');
        if ($('ln-adt-status')) $('ln-adt-status').textContent = 'set(2, 99)：下标 2 的值 2 → 99';
        setMetrics('3');
    }, spd(3400));

    State.setTimeout(() => {
        explain('✓ 数组 ADT = 数据(arr/size/length) + 操作(display/append/get/set/insert/delete)，对外隐藏实现。', 'success');
        if ($('ln-adt-status')) $('ln-adt-status').textContent = '✓ 数据 + 操作 = 抽象数据类型';
        State.setRunning(mod, false);
    }, spd(4600));
};

// ==================== 8. 数组插入与删除 ====================
Simulators.arrayInsertDelete = function(mod) {
    const { $, explain, State } = Utils;
    // 初始有效元素 5 个，容量 8
    let vals = [10, 20, 30, 40, 50, '', '', ''];
    let len = 5;
    const insAt = 2, insVal = 25;

    explain('===== 数组插入与删除 =====', 'info');
    explain('在中间插入要把后面元素整体后移；删除要把后面元素整体前移，均为 O(n)。', 'info');
    setMetrics('0', '0 次移动', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">在下标 ${insAt} 插入值 ${insVal}（后续元素右移）</div>
            ${arrayCells('ln-id', vals)}
            <div id="ln-id-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备插入...</div>
        </div>
    `);
    State.setTimeout(() => { for (let i = len; i < 8; i++) cellState('ln-id', i, 'muted'); }, spd(50));

    // 插入：从末尾往 insAt 方向逐个后移
    let moves = 0;
    const shiftSeq = [];
    for (let i = len - 1; i >= insAt; i--) shiftSeq.push(i);

    shiftSeq.forEach((i, step) => {
        State.setTimeout(() => {
            moves++;
            cellValue('ln-id', i + 1, vals[i]);
            cellState('ln-id', i + 1, 'swap');
            cellState('ln-id', i, 'compare');
            explain(`后移：A[${i}] = ${vals[i]} 复制到 A[${i + 1}]，为插入腾位。`, 'info');
            codeHL([4, 5]);
            if ($('ln-id-status')) $('ln-id-status').textContent = `第 ${step + 1} 次后移：A[${i}] → A[${i + 1}]`;
            setMetrics(String(step + 1), `${moves} 次移动`);
        }, spd(700 + step * 800));
    });

    const afterShift = 700 + shiftSeq.length * 800;

    State.setTimeout(() => {
        vals.splice(insAt, 0, insVal); vals = vals.slice(0, 8); len++;
        cellValue('ln-id', insAt, insVal); cellState('ln-id', insAt, 'pivot');
        explain(`插入：把 ${insVal} 写入空出来的 A[${insAt}]，length → ${len}。`, 'success');
        codeHL([6, 7]);
        if ($('ln-id-status')) $('ln-id-status').textContent = `插入完成：A[${insAt}] = ${insVal}`;
        setMetrics(undefined, `len ${len}`);
    }, spd(afterShift + 300));

    // 删除：删除下标 4，后面元素前移
    const delAt = 4;
    State.setTimeout(() => {
        explain(`接下来演示删除 A[${delAt}]：后面元素整体前移覆盖。`, 'warn');
        codeHL([11, 13]);
        cellState('ln-id', delAt, 'compare');
        if ($('ln-id-status')) $('ln-id-status').textContent = `删除 A[${delAt}]，后续元素左移`;
    }, spd(afterShift + 1300));

    State.setTimeout(() => {
        // 当前 vals 长度 6（10,20,25,30,40,50），删 index4=40
        let cur = [10, 20, 25, 30, 40, 50];
        for (let i = delAt; i < cur.length - 1; i++) {
            cellValue('ln-id', i, cur[i + 1]);
            cellState('ln-id', i, 'swap');
        }
        cellValue('ln-id', cur.length - 1, '');
        cellState('ln-id', cur.length - 1, 'muted');
        explain('删除：A[5] 前移到 A[4]，末尾置空，length 减一。', 'info');
        codeHL([14, 15, 16]);
        if ($('ln-id-status')) $('ln-id-status').textContent = '删除完成：后续元素已前移';
        setMetrics(undefined, 'len 5');
    }, spd(afterShift + 2200));

    State.setTimeout(() => {
        explain('✓ 结论：插入/删除最坏要移动 n 个元素，时间 O(n)；这是数组的主要代价。', 'success');
        if ($('ln-id-status')) $('ln-id-status').textContent = '✓ 插入后移 · 删除前移 · 均 O(n)';
        State.setRunning(mod, false);
    }, spd(afterShift + 3200));
};

// ==================== 9. 线性查找及改进 ====================
Simulators.linearSearch = function(mod) {
    const { $, explain, State } = Utils;
    const vals = [23, 11, 8, 42, 16, 7, 30];
    const key = 16;
    const targetIdx = vals.indexOf(key);

    explain('===== 线性查找 =====', 'info');
    explain(`从下标 0 起逐个比较，直到找到 key=${key} 或扫描结束。无序数组只能这样找。`, 'info');
    setMetrics('0', '0 次比较', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">在无序数组中查找 key = <span style="color:var(--yellow)">${key}</span></div>
            ${arrayCells('ln-ls', vals)}
            <div id="ln-ls-ptr" style="height:22px;margin-top:4px;text-align:center"></div>
            <div id="ln-ls-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">从头开始逐个比较...</div>
        </div>
    `);

    let cmp = 0;
    for (let i = 0; i <= targetIdx; i++) {
        State.setTimeout(() => {
            cmp++;
            if (i > 0) cellState('ln-ls', i - 1, 'muted');
            else codeHL(2);
            cellState('ln-ls', i, 'compare');
            const hit = (vals[i] === key);
            if ($('ln-ls-ptr')) $('ln-ls-ptr').innerHTML = pointerTag(`i=${i}`, hit ? 'var(--green)' : 'var(--yellow)');
            explain(`比较 A[${i}] = ${vals[i]} 与 ${key}：${hit ? '相等，命中！' : '不等，继续下一个'}。`, hit ? 'success' : 'info');
            codeHL(hit ? 4 : 3);
            if ($('ln-ls-status')) $('ln-ls-status').textContent = hit ? `命中：A[${i}] = ${key}` : `A[${i}] = ${vals[i]} ≠ ${key}`;
            setMetrics(String(i + 1), `${cmp} 次比较`);
            if (hit) cellState('ln-ls', i, 'sorted');
        }, spd(600 + i * 850));
    }

    const afterScan = 600 + (targetIdx + 1) * 850;

    State.setTimeout(() => {
        explain('✓ 命中前比较了 5 次。线性查找平均比较 n/2 次，最坏 n 次，复杂度 O(n)。', 'success');
        explain('改进：若该元素常被查，可用「前移/转置」策略把它挪近开头，加速后续查找。', 'info');
        codeHL([9, 12, 17]);
        if ($('ln-ls-status')) $('ln-ls-status').textContent = '✓ 线性查找 O(n)，可用前移法优化热点';
        State.setRunning(mod, false);
    }, spd(afterScan + 400));
};

// ==================== 10. 二分查找 ====================
Simulators.binarySearch = function(mod) {
    const { $, explain, State } = Utils;
    const vals = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
    const key = 23;

    explain('===== 二分查找 =====', 'info');
    explain(`前提：数组必须有序。用 low/high/mid 不断折半，每次排除一半，O(log n)。查找 key=${key}。`, 'info');
    setMetrics('0', '0 次比较', 'O(log n)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">有序数组中查找 key = <span style="color:var(--yellow)">${key}</span></div>
            ${arrayCells('ln-bs', vals)}
            <div id="ln-bs-ptr" style="height:24px;margin-top:6px;display:flex;gap:6px;justify-content:center;font-family:var(--mono);font-size:11px"></div>
            <div id="ln-bs-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">设 low=0, high=9...</div>
        </div>
    `);

    // 预先计算二分步骤
    let low = 0, high = vals.length - 1;
    const steps = [];
    while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        const cmp = vals[mid] === key ? 0 : (key < vals[mid] ? -1 : 1);
        steps.push({ low, high, mid, cmp });
        if (cmp === 0) break;
        else if (cmp < 0) high = mid - 1;
        else low = mid + 1;
    }

    const showPtr = (lo, hi, mid) => {
        if ($('ln-bs-ptr')) {
            $('ln-bs-ptr').innerHTML =
                pointerTag(`low=${lo}`, 'var(--blue)') + ' ' +
                pointerTag(`mid=${mid}`, 'var(--yellow)') + ' ' +
                pointerTag(`high=${hi}`, 'var(--pink)');
        }
    };

    let cmpCount = 0;
    steps.forEach((s, k) => {
        State.setTimeout(() => {
            cmpCount++;
            // 排除区间外的格子标 muted
            for (let i = 0; i < vals.length; i++) {
                if (i < s.low || i > s.high) cellState('ln-bs', i, 'muted');
                else cellState('ln-bs', i, 'default');
            }
            cellState('ln-bs', s.mid, 'compare');
            showPtr(s.low, s.high, s.mid);
            if (s.cmp === 0) {
                cellState('ln-bs', s.mid, 'sorted');
                explain(`mid=${s.mid}，A[${s.mid}]=${vals[s.mid]} == ${key}，命中！`, 'success');
                codeHL([6, 7]);
                if ($('ln-bs-status')) $('ln-bs-status').textContent = `命中：A[${s.mid}] = ${key}`;
            } else if (s.cmp < 0) {
                explain(`mid=${s.mid}，A[${s.mid}]=${vals[s.mid]} > ${key} → 目标在左半，high = mid-1 = ${s.mid - 1}。`, 'info');
                codeHL([6, 8]);
                if ($('ln-bs-status')) $('ln-bs-status').textContent = `A[${s.mid}]=${vals[s.mid]} 太大，舍弃右半`;
            } else {
                explain(`mid=${s.mid}，A[${s.mid}]=${vals[s.mid]} < ${key} → 目标在右半，low = mid+1 = ${s.mid + 1}。`, 'info');
                codeHL([6, 9]);
                if ($('ln-bs-status')) $('ln-bs-status').textContent = `A[${s.mid}]=${vals[s.mid]} 太小，舍弃左半`;
            }
            setMetrics(String(k + 1), `${cmpCount} 次比较`);
        }, spd(700 + k * 1300));
    });

    State.setTimeout(() => {
        explain(`✓ 仅 ${steps.length} 次比较就定位（线性查找需 6 次）。每步规模减半 → O(log n)。`, 'success');
        codeHL([4, 5, 6]);
        if ($('ln-bs-status')) $('ln-bs-status').textContent = '✓ 折半排除，O(log n)';
        State.setRunning(mod, false);
    }, spd(700 + steps.length * 1300 + 300));
};

// ==================== 11. 数组常用操作 ====================
Simulators.arrayOperations = function(mod) {
    const { $, explain, State } = Utils;
    const vals = [15, 4, 28, 9, 21];

    explain('===== 数组常用操作 =====', 'info');
    explain('演示三个典型操作：单扫描求 Max、求平均 Avg、双指针 Reverse 反转。', 'info');
    setMetrics('0', '-', 'O(n)');

    viz(`
        <div style="padding:14px">
            ${arrayCells('ln-op', vals)}
            <div id="ln-op-ptr" style="height:22px;margin-top:6px;text-align:center"></div>
            <div id="ln-op-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">操作 1：求最大值...</div>
        </div>
    `);

    // 阶段一：求 Max
    let maxIdx = 0, ops = 0;
    vals.forEach((v, i) => {
        State.setTimeout(() => {
            ops++;
            if (i > 0) cellState('ln-op', i - 1, vals[i - 1] === vals[maxIdx] && maxIdx === i - 1 ? 'pivot' : 'muted');
            cellState('ln-op', i, 'compare');
            if (vals[i] > vals[maxIdx]) maxIdx = i;
            if ($('ln-op-ptr')) $('ln-op-ptr').innerHTML = pointerTag(`i=${i}`, 'var(--yellow)');
            explain(`扫描 A[${i}] = ${vals[i]}，当前最大值 = ${vals[maxIdx]}（在下标 ${maxIdx}）。`, 'info');
            codeHL([7, 8]);
            if ($('ln-op-status')) $('ln-op-status').textContent = `Max 扫描中，当前最大 ${vals[maxIdx]}`;
            setMetrics(String(i + 1), `max=${vals[maxIdx]}`);
        }, spd(500 + i * 600));
    });

    const afterMax = 500 + vals.length * 600;

    State.setTimeout(() => {
        for (let i = 0; i < vals.length; i++) cellState('ln-op', i, i === maxIdx ? 'pivot' : 'default');
        explain(`✓ 单次扫描求得 Max = ${vals[maxIdx]}（O(n)）。求 Min/Avg/Sum 同理一趟搞定。`, 'success');
        const avg = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
        codeHL([11, 12, 13, 14]);
        if ($('ln-op-status')) $('ln-op-status').textContent = `Max=${vals[maxIdx]}，Avg=${avg}`;
    }, spd(afterMax + 300));

    // 阶段二：Reverse 双指针
    const revSteps = [];
    let l = 0, r = vals.length - 1;
    const work = vals.slice();
    while (l < r) { revSteps.push([l, r]); l++; r--; }

    State.setTimeout(() => {
        explain('操作 2：Reverse 反转——左右双指针向中间靠拢，逐对交换。', 'info');
        codeHL([16, 17]);
        if ($('ln-op-status')) $('ln-op-status').textContent = '反转：双指针 l 与 r 对向交换';
    }, spd(afterMax + 1300));

    revSteps.forEach((p, k) => {
        State.setTimeout(() => {
            const [a, b] = p;
            for (let i = 0; i < work.length; i++) cellState('ln-op', i, 'default');
            cellState('ln-op', a, 'swap'); cellState('ln-op', b, 'swap');
            const tmp = work[a]; work[a] = work[b]; work[b] = tmp;
            cellValue('ln-op', a, work[a]); cellValue('ln-op', b, work[b]);
            if ($('ln-op-ptr')) $('ln-op-ptr').innerHTML = pointerTag(`l=${a}`, 'var(--pink)') + ' ' + pointerTag(`r=${b}`, 'var(--pink)');
            explain(`交换 A[${a}] ↔ A[${b}]。`, 'info');
            codeHL(18);
            if ($('ln-op-status')) $('ln-op-status').textContent = `交换下标 ${a} 与 ${b}`;
            setMetrics(undefined, `交换 ${k + 1} 次`);
        }, spd(afterMax + 1900 + k * 800));
    });

    State.setTimeout(() => {
        for (let i = 0; i < work.length; i++) cellState('ln-op', i, 'sorted');
        explain('✓ 反转完成，只需 n/2 次交换，O(n)。这类操作都是数组工具箱的基础。', 'success');
        if ($('ln-op-status')) $('ln-op-status').textContent = '✓ Max / Avg / Reverse 均 O(n)';
        State.setRunning(mod, false);
    }, spd(afterMax + 1900 + revSteps.length * 800 + 300));
};

// ==================== 12. 数组集合运算 ====================
Simulators.arraySetOperations = function(mod) {
    const { $, explain, State } = Utils;
    const A = [1, 4, 7, 9];
    const B = [2, 4, 6, 9];

    explain('===== 数组集合运算（并集） =====', 'info');
    explain('两个有序数组求并集：双指针归并，谁小取谁，相等只取一个，O(m+n)。', 'info');
    setMetrics('0', '-', 'O(m+n)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--blue);margin-bottom:4px">数组 A（有序）</div>
            ${arrayCells('ln-set-a', A)}
            <div id="ln-set-pa" style="height:20px;text-align:center;margin-top:2px"></div>
            <div style="font-size:12px;color:var(--green);margin:8px 0 4px">数组 B（有序）</div>
            ${arrayCells('ln-set-b', B)}
            <div id="ln-set-pb" style="height:20px;text-align:center;margin-top:2px"></div>
            <div style="font-size:12px;color:var(--purple);margin:10px 0 4px">并集结果 A ∪ B</div>
            <div id="ln-set-res" style="display:flex;gap:6px;justify-content:center;min-height:46px;flex-wrap:wrap"></div>
            <div id="ln-set-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">归并开始：i=0, j=0...</div>
        </div>
    `);

    // 预计算归并步骤
    const steps = [];
    let i = 0, j = 0;
    const result = [];
    while (i < A.length && j < B.length) {
        if (A[i] < B[j]) { result.push(A[i]); steps.push({ i, j, take: 'A', val: A[i] }); i++; }
        else if (A[i] > B[j]) { result.push(B[j]); steps.push({ i, j, take: 'B', val: B[j] }); j++; }
        else { result.push(A[i]); steps.push({ i, j, take: 'both', val: A[i] }); i++; j++; }
    }
    while (i < A.length) { result.push(A[i]); steps.push({ i, j, take: 'A', val: A[i] }); i++; }
    while (j < B.length) { result.push(B[j]); steps.push({ i, j, take: 'B', val: B[j] }); j++; }

    const addRes = (v) => {
        if (!$('ln-set-res')) return;
        const e = document.createElement('div');
        e.className = 'bounce-in';
        e.style.cssText = 'min-width:36px;text-align:center;padding:9px 6px;border:1px solid var(--purple);border-radius:6px;font-family:var(--mono);font-size:14px;color:var(--purple);background:rgba(168,85,247,.15)';
        e.textContent = v;
        $('ln-set-res').appendChild(e);
    };

    steps.forEach((s, k) => {
        State.setTimeout(() => {
            for (let x = 0; x < A.length; x++) cellState('ln-set-a', x, x < s.i ? 'muted' : 'default');
            for (let x = 0; x < B.length; x++) cellState('ln-set-b', x, x < s.j ? 'muted' : 'default');
            if (s.take === 'A' || s.take === 'both') cellState('ln-set-a', s.i, 'compare');
            if (s.take === 'B' || s.take === 'both') cellState('ln-set-b', s.j, 'compare');
            if ($('ln-set-pa')) $('ln-set-pa').innerHTML = s.i < A.length ? pointerTag(`i=${s.i}`, 'var(--blue)') : '';
            if ($('ln-set-pb')) $('ln-set-pb').innerHTML = s.j < B.length ? pointerTag(`j=${s.j}`, 'var(--green)') : '';
            addRes(s.val);
            let msg = s.take === 'both'
                ? `A[${s.i}] = B[${s.j}] = ${s.val}，相等只取一个，i,j 同时前进。`
                : (s.take === 'A' ? `A[${s.i}]=${s.val} < B[${s.j}]，取 A 的，i 前进。` : `B[${s.j}]=${s.val} < A[${s.i}]，取 B 的，j 前进。`);
            explain(msg, s.take === 'both' ? 'warn' : 'info');
            codeHL(s.take === 'both' ? 8 : (s.take === 'A' ? 6 : 7));
            if ($('ln-set-status')) $('ln-set-status').textContent = `取 ${s.val} 进入并集`;
            setMetrics(String(k + 1));
        }, spd(700 + k * 1000));
    });

    State.setTimeout(() => {
        explain(`✓ 并集 = [${result.join(', ')}]。交集（双方都有才取）、差集（只在 A 取）原理相同。`, 'success');
        codeHL([10, 11, 12]);
        if ($('ln-set-status')) $('ln-set-status').textContent = '✓ 归并式集合运算 O(m+n)';
        State.setRunning(mod, false);
    }, spd(700 + steps.length * 1000 + 300));
};

// ==================== 13. 数组经典题 ====================
Simulators.arrayChallenges = function(mod) {
    const { $, explain, State } = Utils;
    const vals = [3, 8, 2, 11, 5, 9];
    const target = 13; // 找和为 13 的一对：8+5 或 2+11

    explain('===== 数组经典题：两数之和 =====', 'info');
    explain(`在数组中找两个数之和 = ${target}。这里用哈希集合一趟扫描，O(n)。`, 'info');
    setMetrics('0', '0 次查表', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">目标和 target = <span style="color:var(--yellow)">${target}</span></div>
            ${arrayCells('ln-ch', vals)}
            <div id="ln-ch-ptr" style="height:22px;margin-top:6px;text-align:center"></div>
            <div style="font-size:11px;color:var(--text-dim);margin-top:8px">已见过的值（哈希集合）：</div>
            <div id="ln-ch-set" style="display:flex;gap:6px;flex-wrap:wrap;min-height:30px;margin-top:4px"></div>
            <div id="ln-ch-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐个扫描，查找互补数...</div>
        </div>
    `);

    const seen = new Set();
    let found = null;
    const seq = [];
    for (let i = 0; i < vals.length; i++) {
        const need = target - vals[i];
        seq.push({ i, need, hit: seen.has(need), partner: need });
        if (seen.has(need)) { found = [need, vals[i]]; break; }
        seen.add(vals[i]);
    }

    const addSeen = (v) => {
        if (!$('ln-ch-set')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'min-width:30px;text-align:center;padding:5px 8px;border:1px solid var(--blue);border-radius:5px;font-family:var(--mono);font-size:12px;color:var(--blue)';
        e.textContent = v;
        $('ln-ch-set').appendChild(e);
    };

    let lookups = 0;
    seq.forEach((s, k) => {
        State.setTimeout(() => {
            lookups++;
            if (k > 0 && !seq[k - 1].hit) cellState('ln-ch', seq[k - 1].i, 'muted');
            cellState('ln-ch', s.i, 'compare');
            if ($('ln-ch-ptr')) $('ln-ch-ptr').innerHTML = pointerTag(`i=${s.i}`, 'var(--yellow)');
            if (s.hit) {
                cellState('ln-ch', s.i, 'sorted');
                explain(`A[${s.i}]=${vals[s.i]}，需要 ${s.need}，集合里已有 ${s.need} → 找到一对！`, 'success');
                codeHL([18, 19]);
                if ($('ln-ch-status')) $('ln-ch-status').textContent = `命中：${s.need} + ${vals[s.i]} = ${target}`;
            } else {
                explain(`A[${s.i}]=${vals[s.i]}，需要 ${s.need}，集合里没有 → 把 ${vals[s.i]} 加入集合。`, 'info');
                addSeen(vals[s.i]);
                codeHL([3, 4]);
                if ($('ln-ch-status')) $('ln-ch-status').textContent = `缺 ${s.need}，记录 ${vals[s.i]}`;
            }
            setMetrics(String(k + 1), `${lookups} 次查表`);
        }, spd(700 + k * 1000));
    });

    State.setTimeout(() => {
        if (found) {
            // 高亮命中的两个值
            const ai = vals.indexOf(found[0]);
            if (ai >= 0) cellState('ln-ch', ai, 'pivot');
            explain(`✓ 哈希法把暴力 O(n²) 的双层循环降到 O(n)：${found[0]} + ${found[1]} = ${target}。`, 'success');
        } else {
            explain('✓ 哈希法把暴力 O(n²) 降到 O(n)。', 'success');
        }
        explain('同类技巧：找缺失数用求和差、找重复用集合/位运算、求最值用单扫描。', 'info');
        codeHL([2, 9, 16]);
        if ($('ln-ch-status')) $('ln-ch-status').textContent = '✓ 空间换时间：O(n) 解两数之和';
        State.setRunning(mod, false);
    }, spd(700 + seq.length * 1000 + 400));
};

// ==================== 14. 字符串基础操作 ====================
Simulators.stringsIntro = function(mod) {
    const { $, explain, State } = Utils;
    const str = 'HeLLo';
    const chars = str.split('').concat(['\\0']);

    explain('===== 字符串基础操作 =====', 'info');
    explain('C 字符串 = 以 \\0（空字符）结尾的 char 数组。求长度就是数到 \\0 为止。', 'info');
    setMetrics('0', '0 次扫描', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">char s[] = "HeLLo";（末尾自动补 \\0）</div>
            ${arrayCells('ln-si', chars)}
            <div id="ln-si-ptr" style="height:22px;margin-top:6px;text-align:center"></div>
            <div style="display:flex;gap:10px;justify-content:center;margin-top:8px;font-family:var(--mono);font-size:12px">
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:6px 10px">length = <span id="ln-si-len" style="color:var(--blue)">0</span></div>
                <div style="background:rgba(0,0,0,.3);border-radius:6px;padding:6px 10px">大写转换：<span id="ln-si-up" style="color:var(--green)">-</span></div>
            </div>
            <div id="ln-si-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">扫描到 \\0 计算长度...</div>
        </div>
    `);

    // 阶段一：扫描求长度
    let len = 0;
    str.split('').forEach((ch, i) => {
        State.setTimeout(() => {
            len++;
            if (i > 0) cellState('ln-si', i - 1, 'sorted');
            cellState('ln-si', i, 'compare');
            if ($('ln-si-ptr')) $('ln-si-ptr').innerHTML = pointerTag(`i=${i}`, 'var(--yellow)');
            if ($('ln-si-len')) $('ln-si-len').textContent = len;
            explain(`读到字符 '${ch}'（非 \\0），长度计数 → ${len}。`, 'info');
            codeHL(6);
            if ($('ln-si-status')) $('ln-si-status').textContent = `当前字符 '${ch}'，长度 ${len}`;
            setMetrics(String(i + 1), `len=${len}`);
        }, spd(500 + i * 600));
    });

    const afterLen = 500 + str.length * 600;

    State.setTimeout(() => {
        cellState('ln-si', str.length - 1, 'sorted');
        cellState('ln-si', str.length, 'pivot');
        if ($('ln-si-ptr')) $('ln-si-ptr').innerHTML = pointerTag(`i=${str.length}`, 'var(--purple)');
        explain(`遇到 \\0，停止。字符串长度 = ${str.length}。`, 'success');
        codeHL([6, 7]);
        if ($('ln-si-status')) $('ln-si-status').textContent = `遇到 \\0，长度确定为 ${str.length}`;
    }, spd(afterLen + 300));

    // 阶段二：大写转换
    State.setTimeout(() => {
        explain('大小写转换：小写字母 ASCII 减 32 得大写（差值为 32）。', 'info');
        codeHL([10, 11]);
        str.split('').forEach((ch, i) => {
            const up = ch.toUpperCase();
            cellValue('ln-si', i, up);
            cellState('ln-si', i, up === ch ? 'muted' : 'swap');
        });
        if ($('ln-si-up')) $('ln-si-up').textContent = str.toUpperCase();
        if ($('ln-si-status')) $('ln-si-status').textContent = '全部转为大写：HELLO';
        setMetrics(undefined, 'HELLO');
    }, spd(afterLen + 1300));

    State.setTimeout(() => {
        explain('✓ 字符串本质是字符数组：长度、大小写、统计元音/单词都靠一趟 O(n) 扫描。', 'success');
        if ($('ln-si-status')) $('ln-si-status').textContent = '✓ 字符数组 + \\0 结尾';
        State.setRunning(mod, false);
    }, spd(afterLen + 2300));
};

// ==================== 15. 字符串反转与回文 ====================
Simulators.stringReversePalindrome = function(mod) {
    const { $, explain, State } = Utils;
    const str = 'MADAM';
    const chars = str.split('');

    explain('===== 字符串反转与回文 =====', 'info');
    explain('双指针 l、r 从两端向中间走，逐对比较/交换。相等到底则为回文。', 'info');
    setMetrics('0', '0 次比较', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">判断 "${str}" 是否回文（双指针对向比较）</div>
            ${arrayCells('ln-sr', chars)}
            <div id="ln-sr-ptr" style="height:22px;margin-top:6px;display:flex;gap:8px;justify-content:center"></div>
            <div id="ln-sr-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">设 l=0, r=${chars.length - 1}...</div>
        </div>
    `);

    // 预计算双指针步骤
    const steps = [];
    let l = 0, r = chars.length - 1;
    let palindrome = true;
    while (l < r) {
        const eq = chars[l] === chars[r];
        steps.push({ l, r, eq });
        if (!eq) { palindrome = false; break; }
        l++; r--;
    }

    steps.forEach((s, k) => {
        State.setTimeout(() => {
            for (let i = 0; i < chars.length; i++) {
                if (i < s.l || i > s.r) cellState('ln-sr', i, 'sorted');
                else cellState('ln-sr', i, 'default');
            }
            cellState('ln-sr', s.l, 'compare');
            cellState('ln-sr', s.r, 'compare');
            if ($('ln-sr-ptr')) $('ln-sr-ptr').innerHTML = pointerTag(`l=${s.l}`, 'var(--blue)') + pointerTag(`r=${s.r}`, 'var(--pink)');
            explain(`比较 s[${s.l}]='${chars[s.l]}' 与 s[${s.r}]='${chars[s.r]}'：${s.eq ? '相等 ✓' : '不等 ✗'}。`, s.eq ? 'info' : 'warn');
            codeHL(s.eq ? [14, 16] : 15);
            if ($('ln-sr-status')) $('ln-sr-status').textContent = s.eq ? `s[${s.l}] == s[${s.r}]，继续内移` : `s[${s.l}] ≠ s[${s.r}]，非回文`;
            setMetrics(String(k + 1), `${k + 1} 次比较`);
        }, spd(700 + k * 1100));
    });

    const afterCmp = 700 + steps.length * 1100;

    State.setTimeout(() => {
        if (palindrome) {
            for (let i = 0; i < chars.length; i++) cellState('ln-sr', i, 'sorted');
            explain(`✓ 所有对向字符都相等，"${str}" 是回文。`, 'success');
            codeHL(18);
            if ($('ln-sr-status')) $('ln-sr-status').textContent = `✓ "${str}" 是回文`;
        } else {
            explain(`✗ 存在不匹配，"${str}" 不是回文。`, 'warn');
            codeHL(15);
            if ($('ln-sr-status')) $('ln-sr-status').textContent = `"${str}" 不是回文`;
        }
        explain('反转同理：把「比较」换成「交换」即可原地反转字符串，只需 n/2 步。', 'info');
        codeHL([5, 6, 7]);
        State.setRunning(mod, false);
    }, spd(afterCmp + 400));
};

// ==================== 16. 重复字符·变位词·排列 ====================
Simulators.stringDuplicatesAnagram = function(mod) {
    const { $, explain, State } = Utils;
    const A = 'LISTEN';
    const B = 'SILENT';

    explain('===== 变位词判定（Anagram） =====', 'info');
    explain('变位词 = 字母完全相同、顺序不同。用计数数组：A 全部 +1，B 全部 -1，最终全 0 即是。', 'info');
    setMetrics('0', '-', 'O(n)');

    // 用 6 个槽演示用到的字母
    const letters = ['L', 'I', 'S', 'T', 'E', 'N'];
    viz(`
        <div style="padding:14px">
            <div style="display:flex;gap:24px;justify-content:center;flex-wrap:wrap;margin-bottom:10px">
                <div><div style="font-size:11px;color:var(--blue);margin-bottom:4px;text-align:center">字符串 A = "${A}"（计数 +1）</div>${arrayCells('ln-da-a', A.split(''))}</div>
                <div><div style="font-size:11px;color:var(--pink);margin-bottom:4px;text-align:center">字符串 B = "${B}"（计数 -1）</div>${arrayCells('ln-da-b', B.split(''))}</div>
            </div>
            <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px;text-align:center">字母计数表（目标：全部归零）</div>
            <div id="ln-da-cnt" style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"></div>
            <div id="ln-da-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">建立计数表...</div>
        </div>
    `);

    const count = {};
    letters.forEach(c => count[c] = 0);
    if ($('ln-da-cnt')) {
        $('ln-da-cnt').innerHTML = letters.map(c =>
            `<div style="text-align:center">
                <div style="font-family:var(--mono);font-size:13px;color:var(--text)">${c}</div>
                <div id="ln-da-c-${c}" style="min-width:34px;border:1px solid var(--border);border-radius:6px;padding:6px;font-family:var(--mono);font-size:14px;transition:all .25s">0</div>
            </div>`
        ).join('');
    }
    const setCnt = (c, color) => {
        if ($(`ln-da-c-${c}`)) {
            $(`ln-da-c-${c}`).textContent = count[c];
            $(`ln-da-c-${c}`).style.color = color;
            $(`ln-da-c-${c}`).style.borderColor = color;
        }
    };

    // 阶段一：A +1
    A.split('').forEach((c, i) => {
        State.setTimeout(() => {
            cellState('ln-da-a', i, 'active');
            count[c]++;
            setCnt(c, 'var(--blue)');
            explain(`A 的 '${c}'：计数 [${c}] +1 → ${count[c]}。`, 'info');
            codeHL(17);
            if ($('ln-da-status')) $('ln-da-status').textContent = `统计 A：'${c}' → ${count[c]}`;
            setMetrics(String(i + 1));
        }, spd(400 + i * 450));
    });

    const afterA = 400 + A.length * 450;

    // 阶段二：B -1
    B.split('').forEach((c, i) => {
        State.setTimeout(() => {
            cellState('ln-da-b', i, 'compare');
            count[c]--;
            setCnt(c, count[c] === 0 ? 'var(--green)' : 'var(--pink)');
            explain(`B 的 '${c}'：计数 [${c}] -1 → ${count[c]}。`, 'info');
            codeHL([18, 19, 20]);
            if ($('ln-da-status')) $('ln-da-status').textContent = `抵消 B：'${c}' → ${count[c]}`;
            setMetrics(String(A.length + i + 1));
        }, spd(afterA + 300 + i * 450));
    });

    const afterB = afterA + 300 + B.length * 450;

    State.setTimeout(() => {
        const allZero = letters.every(c => count[c] === 0);
        letters.forEach(c => setCnt(c, count[c] === 0 ? 'var(--green)' : 'var(--red)'));
        if (allZero) {
            explain(`✓ 计数表全部归零 → "${A}" 与 "${B}" 是变位词！`, 'success');
            codeHL(22);
            if ($('ln-da-status')) $('ln-da-status').textContent = '✓ 全 0 → 是变位词';
        } else {
            explain('✗ 存在非零计数 → 不是变位词。', 'warn');
            codeHL(20);
            if ($('ln-da-status')) $('ln-da-status').textContent = '存在非零 → 非变位词';
        }
        explain('同模块技巧：找重复字符用计数/位掩码；全排列用回溯递归逐位固定。', 'info');
        codeHL([6, 7, 9]);
        State.setRunning(mod, false);
    }, spd(afterB + 400));
};

// ==================== 17. 对角矩阵 ====================
Simulators.diagonalMatrix = function(mod) {
    const { $, explain, State } = Utils;
    const n = 4;
    const diag = [3, 7, 5, 9];

    explain('===== 对角矩阵 =====', 'info');
    explain('对角矩阵只有主对角线 M[i][i] 非零，其余全是 0。只需存 n 个对角元素。', 'info');
    setMetrics('0', `n²=${n * n} → ${n}`, '压缩 n');

    let cells = '';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const v = (i === j) ? diag[i] : 0;
        cells += `<div id="ln-dg-${i}-${j}" data-st="default" style="display:flex;align-items:center;justify-content:center;height:42px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:13px;color:${v ? 'var(--text)' : 'var(--text-muted)'};transition:all .25s">${v}</div>`;
    }
    let store = '';
    for (let k = 0; k < n; k++) store += `<div id="ln-dg-s-${k}" style="min-width:36px;text-align:center;border:1px dashed var(--border);border-radius:5px;padding:8px 4px;font-family:var(--mono);font-size:12px;color:var(--text-muted)">·</div>`;

    viz(`
        <div style="padding:14px">
            <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px;text-align:center">4×4 对角矩阵（灰色 = 0，无需存储）</div>
            <div style="display:grid;grid-template-columns:repeat(${n}, 48px);gap:5px;justify-content:center">${cells}</div>
            <div style="font-size:11px;color:var(--green);margin:12px 0 6px;text-align:center">压缩存储 D[n]（只存对角线）</div>
            <div style="display:flex;gap:5px;justify-content:center">${store}</div>
            <div id="ln-dg-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">抽取对角元素...</div>
        </div>
    `);

    const setG = (i, j, st) => {
        const el = $(`ln-dg-${i}-${j}`); if (!el) return;
        const c = (typeof DSA_STATE !== 'undefined' && DSA_STATE[st]) || DSA_STATE.default;
        el.style.background = c.bg; el.style.borderColor = c.bd; el.style.color = c.fg;
    };

    State.setTimeout(() => {
        explain('① 先看完整矩阵：只有 i==j 的格子有值，非对角线全 0，浪费空间。', 'info');
        codeHL([4, 5, 6]);
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) setG(i, j, 'muted');
        if ($('ln-dg-status')) $('ln-dg-status').textContent = `n×n = ${n * n} 格中只有 ${n} 个非零`;
        setMetrics('1');
    }, spd(700));

    diag.forEach((v, k) => {
        State.setTimeout(() => {
            setG(k, k, 'pivot');
            if ($(`ln-dg-s-${k}`)) { const e = $(`ln-dg-s-${k}`); e.textContent = v; e.style.color = 'var(--green)'; e.style.borderColor = 'var(--green)'; e.style.borderStyle = 'solid'; e.classList.add('bounce-in'); }
            explain(`抽取 M[${k}][${k}] = ${v} → 存到 D[${k}]。访问公式：M[i][i] = D[i]。`, 'info');
            codeHL([10, 11]);
            if ($('ln-dg-status')) $('ln-dg-status').textContent = `D[${k}] = ${v}`;
            setMetrics(String(k + 2));
        }, spd(1400 + k * 800));
    });

    State.setTimeout(() => {
        explain(`✓ 存储从 n²=${n * n} 降到 n=${n}。访问 M[i][j]：i==j 返回 D[i]，否则直接返回 0。`, 'success');
        codeHL([14, 15, 16]);
        if ($('ln-dg-status')) $('ln-dg-status').textContent = '✓ 对角矩阵：只存 n 个元素';
        State.setRunning(mod, false);
    }, spd(1400 + n * 800 + 300));
};

// ==================== 18. 三角矩阵 ====================
Simulators.triangularMatrix = function(mod) {
    const { $, explain, State } = Utils;
    const n = 4;
    // 下三角矩阵
    const M = [
        [1, 0, 0, 0],
        [2, 3, 0, 0],
        [4, 5, 6, 0],
        [7, 8, 9, 10]
    ];

    explain('===== 三角矩阵 =====', 'info');
    explain('下三角矩阵：上三角全为 0。只需存 n(n+1)/2 个非零元素，行主序依次铺开。', 'info');
    setMetrics('0', `${n * n} → ${n * (n + 1) / 2}`, '压缩一半');

    let cells = '';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const lower = i >= j;
        cells += `<div id="ln-tr-${i}-${j}" data-st="default" style="display:flex;align-items:center;justify-content:center;height:42px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:13px;color:${lower ? 'var(--text)' : 'var(--text-muted)'};transition:all .25s">${M[i][j]}</div>`;
    }
    const total = n * (n + 1) / 2;
    let store = '';
    for (let k = 0; k < total; k++) store += `<div id="ln-tr-s-${k}" style="min-width:32px;text-align:center;border:1px dashed var(--border);border-radius:5px;padding:7px 3px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">·</div>`;

    viz(`
        <div style="padding:14px">
            <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px;text-align:center">4×4 下三角矩阵（灰色上三角 = 0）</div>
            <div style="display:grid;grid-template-columns:repeat(${n}, 48px);gap:5px;justify-content:center">${cells}</div>
            <div style="font-size:11px;color:var(--green);margin:12px 0 6px;text-align:center">行主序压缩存储（只存下三角 ${total} 个）</div>
            <div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap">${store}</div>
            <div id="ln-tr-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">按行抽取下三角元素...</div>
        </div>
    `);

    const setG = (i, j, st) => {
        const el = $(`ln-tr-${i}-${j}`); if (!el) return;
        const c = (typeof DSA_STATE !== 'undefined' && DSA_STATE[st]) || DSA_STATE.default;
        el.style.background = c.bg; el.style.borderColor = c.bd; el.style.color = c.fg;
    };

    State.setTimeout(() => {
        explain('① 上三角（i<j）全是 0，存它们纯属浪费，只保留下三角（i≥j）。', 'info');
        codeHL([1, 16]);
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i < j) setG(i, j, 'muted');
        if ($('ln-tr-status')) $('ln-tr-status').textContent = `丢弃上三角，保留 ${total} 个下三角元素`;
        setMetrics('1');
    }, spd(700));

    // 行主序抽取下三角
    let k = 0;
    const order = [];
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) order.push([i, j]);

    order.forEach((p, step) => {
        State.setTimeout(() => {
            const [i, j] = p;
            setG(i, j, 'active');
            if ($(`ln-tr-s-${step}`)) { const e = $(`ln-tr-s-${step}`); e.textContent = M[i][j]; e.style.color = 'var(--green)'; e.style.borderColor = 'var(--green)'; e.style.borderStyle = 'solid'; e.classList.add('bounce-in'); }
            explain(`M[${i}][${j}] = ${M[i][j]} → 压缩下标 ${step}（公式：i(i+1)/2 + j）。`, 'info');
            codeHL([3, 5]);
            if ($('ln-tr-status')) $('ln-tr-status').textContent = `M[${i}][${j}] → A[${step}]`;
            setMetrics(String(step + 2));
        }, spd(1400 + step * 450));
    });

    State.setTimeout(() => {
        explain(`✓ 下三角行主序公式：index = i(i+1)/2 + j。存储从 ${n * n} 降到 ${total}，省近一半。`, 'success');
        codeHL([14, 15, 18]);
        if ($('ln-tr-status')) $('ln-tr-status').textContent = '✓ 三角矩阵：i(i+1)/2 + j';
        State.setRunning(mod, false);
    }, spd(1400 + order.length * 450 + 300));
};

// ==================== 19. 对称·三对角·托普利茨矩阵 ====================
Simulators.symmetricBandMatrix = function(mod) {
    const { $, explain, State } = Utils;
    const n = 4;
    // 三对角矩阵：仅主对角线与上下相邻对角线非零
    const M = [
        [2, 1, 0, 0],
        [3, 4, 5, 0],
        [0, 6, 7, 8],
        [0, 0, 9, 1]
    ];

    explain('===== 三对角带状矩阵 =====', 'info');
    explain('三对角矩阵：只有 |i-j| ≤ 1 的元素非零（主对角线 + 上下两条），其余为 0。', 'info');
    setMetrics('0', `${n * n} → ${3 * n - 2}`, '压缩 3n-2');

    let cells = '';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const band = Math.abs(i - j) <= 1;
        cells += `<div id="ln-sb-${i}-${j}" data-st="default" style="display:flex;align-items:center;justify-content:center;height:42px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:13px;color:${band ? 'var(--text)' : 'var(--text-muted)'};transition:all .25s">${M[i][j]}</div>`;
    }
    const total = 3 * n - 2;
    let store = '';
    for (let k = 0; k < total; k++) store += `<div id="ln-sb-s-${k}" style="min-width:32px;text-align:center;border:1px dashed var(--border);border-radius:5px;padding:7px 3px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">·</div>`;

    viz(`
        <div style="padding:14px">
            <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px;text-align:center">4×4 三对角矩阵（灰色 = 远离对角线的 0）</div>
            <div style="display:grid;grid-template-columns:repeat(${n}, 48px);gap:5px;justify-content:center">${cells}</div>
            <div style="font-size:11px;color:var(--green);margin:12px 0 6px;text-align:center">压缩存储（只存 3n-2 = ${total} 个带内元素）</div>
            <div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap">${store}</div>
            <div id="ln-sb-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">抽取带状非零元素...</div>
        </div>
    `);

    const setG = (i, j, st) => {
        const el = $(`ln-sb-${i}-${j}`); if (!el) return;
        const c = (typeof DSA_STATE !== 'undefined' && DSA_STATE[st]) || DSA_STATE.default;
        el.style.background = c.bg; el.style.borderColor = c.bd; el.style.color = c.fg;
    };

    State.setTimeout(() => {
        explain('① 把 |i-j| > 1 的格子（远离对角线）标记为恒 0，无需存储。', 'info');
        codeHL([7, 12]);
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (Math.abs(i - j) > 1) setG(i, j, 'muted');
        if ($('ln-sb-status')) $('ln-sb-status').textContent = `只保留三条对角线 = ${total} 个元素`;
        setMetrics('1');
    }, spd(700));

    // 按行抽取带内元素
    const order = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (Math.abs(i - j) <= 1) order.push([i, j]);

    order.forEach((p, step) => {
        State.setTimeout(() => {
            const [i, j] = p;
            const role = i === j ? 'pivot' : 'active';
            setG(i, j, role);
            if ($(`ln-sb-s-${step}`)) { const e = $(`ln-sb-s-${step}`); e.textContent = M[i][j]; e.style.color = 'var(--green)'; e.style.borderColor = 'var(--green)'; e.style.borderStyle = 'solid'; e.classList.add('bounce-in'); }
            explain(`带内元素 M[${i}][${j}] = ${M[i][j]} → 压缩存到 A[${step}]。`, 'info');
            codeHL([9, 10, 11]);
            if ($('ln-sb-status')) $('ln-sb-status').textContent = `M[${i}][${j}] → A[${step}]`;
            setMetrics(String(step + 2));
        }, spd(1400 + step * 400));
    });

    State.setTimeout(() => {
        explain(`✓ 三对角存储 3n-2 = ${total}（≈线性）。对称矩阵存一半三角；Toeplitz 矩阵每条对角线常数，只存首行首列。`, 'success');
        codeHL([1, 2, 3, 15, 16]);
        if ($('ln-sb-status')) $('ln-sb-status').textContent = '✓ 结构化稀疏：按规律只存有效元素';
        State.setRunning(mod, false);
    }, spd(1400 + order.length * 400 + 300));
};

// ==================== 20. 稀疏矩阵 ====================
Simulators.sparseMatrix = function(mod) {
    const { $, explain, State } = Utils;
    const n = 5;
    // 大量 0，少量非零
    const M = [
        [0, 0, 5, 0, 0],
        [0, 8, 0, 0, 0],
        [0, 0, 0, 0, 3],
        [6, 0, 0, 0, 0],
        [0, 0, 0, 7, 0]
    ];

    explain('===== 稀疏矩阵 =====', 'info');
    explain('稀疏矩阵：绝大多数元素是 0。用三元组 (行, 列, 值) 只记录非零元素，极省空间。', 'info');
    setMetrics('0', `${n * n} 格`, '三元组');

    let cells = '';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const v = M[i][j];
        cells += `<div id="ln-sp-${i}-${j}" data-st="default" style="display:flex;align-items:center;justify-content:center;height:38px;border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:12px;color:${v ? 'var(--text)' : 'var(--text-muted)'};transition:all .25s">${v}</div>`;
    }

    viz(`
        <div style="padding:14px">
            <div style="display:flex;gap:24px;justify-content:center;flex-wrap:wrap">
                <div>
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px;text-align:center">5×5 稀疏矩阵</div>
                    <div style="display:grid;grid-template-columns:repeat(${n}, 44px);gap:4px">${cells}</div>
                </div>
                <div>
                    <div style="font-size:11px;color:var(--green);margin-bottom:6px;text-align:center">三元组表 (row, col, val)</div>
                    <div id="ln-sp-trip" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:12px">
                        <div style="color:var(--text-muted);border-bottom:1px solid var(--border);padding-bottom:3px">row  col  val</div>
                    </div>
                </div>
            </div>
            <div id="ln-sp-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">扫描矩阵，抽取非零元素...</div>
        </div>
    `);

    const setG = (i, j, st) => {
        const el = $(`ln-sp-${i}-${j}`); if (!el) return;
        const c = (typeof DSA_STATE !== 'undefined' && DSA_STATE[st]) || DSA_STATE.default;
        el.style.background = c.bg; el.style.borderColor = c.bd; el.style.color = c.fg;
    };

    // 收集非零元素
    const nz = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (M[i][j] !== 0) nz.push([i, j, M[i][j]]);

    State.setTimeout(() => {
        explain(`① 全矩阵 ${n * n} = 25 格，但只有 ${nz.length} 个非零，零占了 ${((1 - nz.length / 25) * 100).toFixed(0)}%。`, 'info');
        codeHL([5, 6, 7]);
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (M[i][j] === 0) setG(i, j, 'muted');
        if ($('ln-sp-status')) $('ln-sp-status').textContent = `存全部 25 格太浪费`;
        setMetrics('1', `${nz.length} 非零`);
    }, spd(700));

    nz.forEach((t, k) => {
        State.setTimeout(() => {
            const [i, j, v] = t;
            setG(i, j, 'pivot');
            if ($('ln-sp-trip')) {
                const e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'color:var(--green);background:rgba(34,197,94,.1);border-radius:4px;padding:2px 6px';
                e.textContent = ` ${i}    ${j}    ${v}`;
                $('ln-sp-trip').appendChild(e);
            }
            explain(`非零 M[${i}][${j}] = ${v} → 记录三元组 (${i}, ${j}, ${v})。`, 'info');
            codeHL(4);
            if ($('ln-sp-status')) $('ln-sp-status').textContent = `三元组 (${i}, ${j}, ${v})`;
            setMetrics(String(k + 2));
        }, spd(1400 + k * 800));
    });

    State.setTimeout(() => {
        explain(`✓ 三元组只用 ${nz.length} 行（加 1 行维度头）即可表示整个矩阵。矩阵加法只需归并两张三元组表。`, 'success');
        codeHL([11, 16, 18, 19]);
        if ($('ln-sp-status')) $('ln-sp-status').textContent = '✓ 稀疏矩阵：只存非零三元组';
        State.setRunning(mod, false);
    }, spd(1400 + nz.length * 800 + 300));
};

// ==================== 21. 多项式表示与运算 ====================
Simulators.polynomial = function(mod) {
    const { $, explain, State } = Utils;
    // P(x) = 4x^3 + 0x^2 + 2x + 5
    const terms = [{ c: 4, e: 3 }, { c: 2, e: 1 }, { c: 5, e: 0 }];
    const x = 2;

    explain('===== 多项式表示与运算 =====', 'info');
    explain('多项式用 (系数 coef, 指数 exp) 数组表示，跳过零项。这里用秦九韶法求值。', 'info');
    setMetrics('0', '-', 'O(n)');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:10px;font-family:var(--mono)">P(x) = 4x³ + 2x + 5</div>
            <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px;text-align:center">项数组（系数, 指数）</div>
            <div id="ln-poly-terms" style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"></div>
            <div style="font-size:11px;color:var(--text-dim);margin:12px 0 6px;text-align:center">秦九韶法逐项求值 @ x = ${x}</div>
            <div id="ln-poly-calc" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:12px"></div>
            <div id="ln-poly-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">构建项数组...</div>
        </div>
    `);

    if ($('ln-poly-terms')) {
        $('ln-poly-terms').innerHTML = terms.map((t, k) =>
            `<div id="ln-poly-t-${k}" style="border:1px solid var(--border);border-radius:6px;padding:8px 12px;text-align:center;transition:all .25s">
                <div style="font-family:var(--mono);font-size:14px;color:var(--blue)">${t.c}</div>
                <div style="font-size:9px;color:var(--text-muted)">x^${t.e}</div>
            </div>`
        ).join('');
    }

    const addCalc = (html, color) => {
        if (!$('ln-poly-calc')) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.25);border-left:3px solid ${color};border-radius:0 6px 6px 0;padding:5px 10px`;
        e.innerHTML = html;
        $('ln-poly-calc').appendChild(e);
    };

    State.setTimeout(() => {
        explain('① 用数组存非零项：(4,3)、(2,1)、(5,0)，零系数项（x²）直接省略。', 'info');
        codeHL([4, 5]);
        terms.forEach((t, k) => State.setTimeout(() => {
            const el = $(`ln-poly-t-${k}`);
            if (el) { el.style.background = 'rgba(0,229,255,.18)'; el.style.borderColor = 'var(--blue)'; }
        }, spd(k * 250)));
        if ($('ln-poly-status')) $('ln-poly-status').textContent = '3 个非零项已存入数组';
        setMetrics('1');
    }, spd(700));

    // 秦九韶法：把系数按降幂排成 [4,0,2,5]，result = ((4*x+0)*x+2)*x+5
    const coefs = [4, 0, 2, 5];
    let result = 0;
    coefs.forEach((c, k) => {
        State.setTimeout(() => {
            const prev = result;
            result = result * x + c;
            addCalc(`第 ${k + 1} 步：(${prev} × ${x}) + ${c} = <b style="color:var(--green)">${result}</b>`, 'var(--green)');
            explain(`秦九韶：result = ${prev} × ${x} + ${c} = ${result}（每步一乘一加）。`, 'info');
            codeHL([10, 11, 12, 13]);
            if ($('ln-poly-status')) $('ln-poly-status').textContent = `累计 result = ${result}`;
            setMetrics(String(k + 2));
        }, spd(1500 + k * 800));
    });

    State.setTimeout(() => {
        // 校验：4*8 + 2*2 + 5 = 32 + 4 + 5 = 41
        explain(`✓ P(2) = 4×8 + 2×2 + 5 = ${result}。秦九韶法只需 n 次乘法，优于逐项幂运算。`, 'success');
        explain('多项式加法：按指数归并两个项数组，同指数系数相加（类似集合并集）。', 'info');
        codeHL([15, 19, 24, 25]);
        if ($('ln-poly-status')) $('ln-poly-status').textContent = `✓ P(2) = ${result}`;
        State.setRunning(mod, false);
    }, spd(1500 + coefs.length * 800 + 300));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
