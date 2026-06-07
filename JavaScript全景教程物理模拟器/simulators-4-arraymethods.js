/**
 * 模块四 · 数组方法与函数式数据处理 —— 主面板模拟器
 *
 * 对应章节：第 11 章（Bankist 数组方法）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染动画。
 *
 * 契约：State.setTimeout 串联 ≥3 步、explain ≥4 条、每步 codeHL 点亮对应代码行、
 *       收尾 State.setRunning('arraymethods', false)，DOM 访问前防御，专属 id 用 am4- 前缀。
 *
 * 公共助手 spd/viz/setMetrics/arrayCells/cellState/cellValue/codeHL 定义在 simulators-common.js。
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M4-01 简单数组方法 (slice/splice) ====================
Simulators.simpleArrayMethods = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 简单数组方法 (slice/splice) =====', 'info');
    explain('slice 非破坏性截取、splice 破坏性增删，reverse/concat/join 各有用途。', 'info');
    setMetrics('0', '-', '切片与拼接');

    viz(`<div style="padding:20px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:12px">arr = ['a','b','c','d','e']</div>
        ${arrayCells('am4s', ['a', 'b', 'c', 'd', 'e'])}
        <div id="am4s-out" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:13px;text-align:center">操作结果</div>
    </div>`);

    State.setTimeout(() => {
        explain('① slice(2)：从下标 2 截取到末尾，返回新数组，原数组不动。', 'info');
        codeHL([4, 5]);
        for (let i = 0; i < 5; i++) cellState('am4s', i, i >= 2 ? 'done' : 'idle');
        if ($('am4s-out')) $('am4s-out').textContent = "arr.slice(2) → ['c','d','e']";
        setMetrics('1');
    }, spd(600));
    State.setTimeout(() => {
        explain('② slice(2,4)：end 不包含，只取下标 2、3。', 'info');
        codeHL(6);
        for (let i = 0; i < 5; i++) cellState('am4s', i, (i === 2 || i === 3) ? 'done' : 'idle');
        if ($('am4s-out')) $('am4s-out').textContent = "arr.slice(2, 4) → ['c','d']";
        setMetrics('2');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ splice(1,2)：破坏性删除下标 1 起的 2 个元素，原数组被改。', 'warn');
        codeHL([9, 12]);
        for (let i = 0; i < 5; i++) cellState('am4s', i, (i === 1 || i === 2) ? 'change' : 'default');
        if ($('am4s-out')) $('am4s-out').textContent = "arr.splice(1, 2) → 原数组变 ['a','d','e']";
        setMetrics('3');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ concat 拼接、join 用分隔符连成字符串，均不改原数组。', 'info');
        codeHL([18, 19]);
        for (let i = 0; i < 5; i++) cellState('am4s', i, 'current');
        if ($('am4s-out')) $('am4s-out').textContent = "letters.join(' - ') → 'a - d - e - ...'";
        setMetrics('4');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 记住：slice 非破坏、splice/reverse 破坏，按是否要保留原数组选择。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M4-02 新的 at 方法 ====================
Simulators.atMethod = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 新的 at 方法 =====', 'info');
    explain('arr.at(i) 支持负索引，取末尾元素更直观，也适用于字符串。', 'info');
    setMetrics('0', '-', 'at 取值');

    viz(`<div style="padding:20px">
        ${arrayCells('am4at', ['23', '11', '64'])}
        <div id="am4at-out" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:13px;text-align:center">at 取值结果</div>
    </div>`);

    State.setTimeout(() => {
        explain('① arr.at(0) 等价于 arr[0]，取第一个元素 23。', 'info');
        codeHL([5, 7]);
        cellState('am4at', 0, 'current');
        if ($('am4at-out')) $('am4at-out').textContent = 'arr.at(0) → 23';
        setMetrics('1');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 传统取末尾要写 arr[arr.length-1]，略繁琐。', 'info');
        codeHL(10);
        cellState('am4at', 0, 'idle'); cellState('am4at', 2, 'compare');
        if ($('am4at-out')) $('am4at-out').textContent = 'arr[arr.length - 1] → 64';
        setMetrics('2');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ arr.at(-1) 用负索引直接取最后一个，最简洁。', 'info');
        codeHL(12);
        cellState('am4at', 2, 'done');
        if ($('am4at-out')) $('am4at-out').textContent = 'arr.at(-1) → 64';
        setMetrics('3');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ at(-2) 取倒数第二个 11；at 同样适用于字符串。', 'info');
        codeHL([13, 16, 17]);
        cellState('am4at', 2, 'idle'); cellState('am4at', 1, 'key');
        if ($('am4at-out')) $('am4at-out').textContent = "arr.at(-2) → 11 ; 'jonas'.at(-1) → 's'";
        setMetrics('4');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 要从末尾取值或做方法链时，优先用 at。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M4-03 forEach 遍历数组 ====================
Simulators.forEachArray = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== forEach 遍历数组 =====', 'info');
    explain('forEach 把回调交给高阶函数，每次迭代传入 (元素,下标,数组)。', 'info');
    setMetrics('0', '-', '副作用遍历');

    const data = ['200', '450', '-400', '3000'];
    viz(`<div style="padding:20px">
        ${arrayCells('am4fe', data)}
        <div id="am4fe-log" style="margin-top:16px;padding:12px;background:#000;border-radius:6px;min-height:60px;font-family:var(--mono);font-size:12px;color:var(--green)">控制台输出：</div>
    </div>`);

    const logs = [];
    data.forEach((mov, idx) => {
        State.setTimeout(() => {
            const n = Number(mov);
            const txt = n > 0 ? `第${idx + 1}笔：存入 ${n}` : `第${idx + 1}笔：取出 ${Math.abs(n)}`;
            explain(`迭代 ${idx}：当前元素 ${mov}，${txt}`, 'info');
            codeHL([11, 13, 14]);
            for (let j = 0; j < data.length; j++) cellState('am4fe', j, j === idx ? 'current' : (j < idx ? 'done' : 'default'));
            logs.push(txt);
            if ($('am4fe-log')) $('am4fe-log').innerHTML = '控制台输出：<br>' + logs.join('<br>');
            setMetrics(String(idx + 1));
        }, spd(600 + idx * 900));
    });
    State.setTimeout(() => {
        explain('✓ forEach 总会遍历完整个数组，无法 break/continue，适合纯副作用。', 'success');
        codeHL(16);
        for (let j = 0; j < data.length; j++) cellState('am4fe', j, 'done');
        State.setRunning(mod, false);
    }, spd(600 + data.length * 900));
};

// ==================== M4-04 forEach 用于 Map 与 Set ====================
Simulators.forEachMapSet = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== forEach 用于 Map 与 Set =====', 'info');
    explain('Map 回调收到 (值,键,map)；Set 没有键，键等于值。', 'info');
    setMetrics('0', '-', 'Map/Set 遍历');

    viz(`<div style="padding:18px">
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">Map（键→值）：</div>
        ${memCells('am4ms', [{ name: 'USD', value: 'dollar' }, { name: 'EUR', value: 'Euro' }, { name: 'GBP', value: 'Pound' }])}
        <div id="am4ms-log" style="margin-top:14px;padding:10px;background:#000;border-radius:6px;min-height:48px;font-family:var(--mono);font-size:12px;color:var(--green)">控制台输出：</div>
    </div>`);

    const entries = [['USD', 'dollar'], ['EUR', 'Euro'], ['GBP', 'Pound']];
    const logs = [];
    entries.forEach((e, idx) => {
        State.setTimeout(() => {
            explain(`Map 迭代 ${idx}：值=${e[1]}，键=${e[0]}。`, 'info');
            codeHL([9, 10]);
            for (let j = 0; j < 3; j++) memState('am4ms', j, j === idx ? 'current' : (j < idx ? 'done' : 'default'));
            logs.push(`${e[0]}: ${e[1]}`);
            if ($('am4ms-log')) $('am4ms-log').innerHTML = '控制台输出：<br>' + logs.join('<br>');
            setMetrics(String(idx + 1));
        }, spd(600 + idx * 850));
    });
    State.setTimeout(() => {
        explain('Set 去重后遍历：第二个参数（键）= 值，用 _ 表示丢弃。', 'info');
        codeHL([14, 16, 18]);
        for (let j = 0; j < 3; j++) memState('am4ms', j, 'key');
        if ($('am4ms-log')) $('am4ms-log').innerHTML += '<br>USD: USD（Set 键=值）';
    }, spd(600 + 3 * 850));
    State.setTimeout(() => {
        explain('✓ forEach 在 Map/Set 上保持同样三参签名，便于记忆。', 'success');
        State.setRunning(mod, false);
    }, spd(600 + 4 * 850));
};

// ==================== M4-05 创建 DOM 元素（数据渲染）====================
Simulators.creatingDomElements = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 创建 DOM 元素（数据渲染）=====', 'info');
    explain('用 forEach 把数据逐条渲染为 DOM，insertAdjacentHTML 注入容器。', 'info');
    setMetrics('0', '-', '列表渲染');

    const data = [200, 450, -400];
    viz(`<div style="padding:18px">
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">数据数组：</div>
        ${arrayCells('am4dom', ['200', '450', '-400'])}
        <div style="font-size:12px;color:var(--text-dim);margin:12px 0 6px">渲染出的流水行：</div>
        <div id="am4dom-list" style="display:flex;flex-direction:column;gap:6px;min-height:60px"></div>
    </div>`);

    data.forEach((mov, idx) => {
        State.setTimeout(() => {
            const type = mov > 0 ? 'deposit 存入' : 'withdrawal 取出';
            explain(`迭代 ${idx}：根据正负判定类型，拼接 HTML 行并注入。`, 'info');
            codeHL([6, 8, 11]);
            for (let j = 0; j < data.length; j++) cellState('am4dom', j, j === idx ? 'current' : (j < idx ? 'done' : 'default'));
            if ($('am4dom-list')) {
                const row = document.createElement('div');
                row.className = 'data-in';
                row.style.cssText = 'display:flex;justify-content:space-between;padding:8px 12px;border-radius:6px;font-family:var(--mono);font-size:12px;background:' + (mov > 0 ? 'rgba(34,197,94,.14)' : 'rgba(236,72,153,.14)');
                row.innerHTML = `<span>${idx + 1} ${type}</span><span>${mov}€</span>`;
                $('am4dom-list').insertBefore(row, $('am4dom-list').firstChild);
            }
            setMetrics(String(idx + 1));
        }, spd(600 + idx * 950));
    });
    State.setTimeout(() => {
        explain('✓ 数据驱动渲染：先清空容器，再 forEach 注入，是列表 UI 的核心套路。', 'success');
        codeHL([4, 18]);
        State.setRunning(mod, false);
    }, spd(600 + data.length * 950));
};

// ==================== M4-06 数据转换：map/filter/reduce 概览 ====================
Simulators.dataTransformations = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 数据转换：map/filter/reduce 概览 =====', 'info');
    explain('map 变换、filter 过滤、reduce 归约，是函数式数据处理三大核心。', 'info');
    setMetrics('0', '-', '三大方法');

    viz(`<div style="padding:18px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:8px">arr = [1,2,3,4,5]</div>
        ${arrayCells('am4dt', ['1', '2', '3', '4', '5'])}
        <div id="am4dt-out" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:13px;text-align:center">结果</div>
    </div>`);

    State.setTimeout(() => {
        explain('① map：每格 ×2，返回等长新数组 [2,4,6,8,10]。', 'info');
        codeHL([4, 5]);
        for (let i = 0; i < 5; i++) { cellState('am4dt', i, 'change'); cellValue('am4dt', i, String((i + 1) * 2)); }
        if ($('am4dt-out')) $('am4dt-out').textContent = 'map(x=>x*2) → [2,4,6,8,10]';
        setMetrics('1');
    }, spd(700));
    State.setTimeout(() => {
        explain('② filter：保留 >2 的格子，得到更短数组 [3,4,5]。', 'info');
        codeHL([8, 9]);
        for (let i = 0; i < 5; i++) { cellValue('am4dt', i, String(i + 1)); cellState('am4dt', i, i + 1 > 2 ? 'done' : 'idle'); }
        if ($('am4dt-out')) $('am4dt-out').textContent = 'filter(x=>x>2) → [3,4,5]';
        setMetrics('2');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ reduce：累加器逐步累积，归约成单值 15。', 'info');
        codeHL([12, 13]);
        for (let i = 0; i < 5; i++) cellState('am4dt', i, 'current');
        if ($('am4dt-out')) $('am4dt-out').textContent = 'reduce((a,x)=>a+x,0) → 15';
        setMetrics('3');
    }, spd(3300));
    State.setTimeout(() => {
        explain('④ 三者都接受回调，且都不修改原数组。', 'info');
        codeHL([16, 17]);
        setMetrics('4');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 等长变换用 map，筛选用 filter，求单值用 reduce。', 'success');
        State.setRunning(mod, false);
    }, spd(5500));
};

// ==================== M4-07 map 方法 ====================
Simulators.mapMethod = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== map 方法 =====', 'info');
    explain('map 把每个元素经回调变换出新值，逐格映射到等长新数组。', 'info');
    setMetrics('0', '-', '数据映射');

    const data = [200, 450, -400, 3000];
    viz(`<div style="padding:18px">
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">原数组 movements（欧元）：</div>
        ${arrayCells('am4map', ['200', '450', '-400', '3000'])}
        <div style="font-size:12px;color:var(--text-dim);margin:12px 0 6px">新数组 movementsUSD（×1.1）：</div>
        ${arrayCells('am4map2', ['·', '·', '·', '·'])}
    </div>`);

    data.forEach((mov, idx) => {
        State.setTimeout(() => {
            const usd = (mov * 1.1).toFixed(0);
            explain(`迭代 ${idx}：${mov} × 1.1 = ${usd}，把新值放进新数组对应位置。`, 'info');
            codeHL([6, 7]);
            cellState('am4map', idx, 'current');
            cellValue('am4map2', idx, usd); cellState('am4map2', idx, 'change');
            setMetrics(String(idx + 1));
        }, spd(600 + idx * 850));
    });
    State.setTimeout(() => {
        explain('原数组完全不变，map 只产出一个等长新数组（非破坏性）。', 'info');
        codeHL([9, 10]);
        for (let j = 0; j < data.length; j++) { cellState('am4map', j, 'done'); cellState('am4map2', j, 'done'); }
    }, spd(600 + data.length * 850));
    State.setTimeout(() => {
        explain('✓ map 是函数式核心：一进一出、长度不变、不改原数组。', 'success');
        codeHL([13, 16, 17]);
        State.setRunning(mod, false);
    }, spd(600 + (data.length + 1) * 850));
};

// ==================== M4-08 filter 方法 ====================
Simulators.filterMethod = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== filter 方法 =====', 'info');
    explain('filter 用回调返回布尔值，保留为真的格子、淘汰为假的格子。', 'info');
    setMetrics('0', '-', '条件筛选');

    const data = [200, 450, -400, 3000, -650];
    viz(`<div style="padding:18px">
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">movements：保留 mov > 0 的存款</div>
        ${arrayCells('am4flt', ['200', '450', '-400', '3000', '-650'])}
        <div id="am4flt-out" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:13px;text-align:center">deposits = []</div>
    </div>`);

    const kept = [];
    data.forEach((mov, idx) => {
        State.setTimeout(() => {
            const pass = mov > 0;
            explain(`迭代 ${idx}：mov=${mov}，条件 mov>0 为 ${pass}，${pass ? '保留' : '淘汰'}。`, pass ? 'info' : 'warn');
            codeHL([5, 6]);
            cellState('am4flt', idx, pass ? 'done' : 'idle');
            if (pass) kept.push(mov);
            if ($('am4flt-out')) $('am4flt-out').textContent = 'deposits = [' + kept.join(', ') + ']';
            setMetrics(String(idx + 1));
        }, spd(600 + idx * 800));
    });
    State.setTimeout(() => {
        explain('只有通过条件的元素进入新数组，其余被过滤掉。', 'info');
        codeHL([8, 16]);
    }, spd(600 + data.length * 800));
    State.setTimeout(() => {
        explain('✓ filter 返回更短的新数组；想取反就把条件改成 mov < 0。', 'success');
        codeHL(17);
        State.setRunning(mod, false);
    }, spd(600 + (data.length + 1) * 800));
};

// ==================== M4-09 reduce 方法 ====================
Simulators.reduceMethod = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== reduce 方法 =====', 'info');
    explain('reduce 用累加器（acc）逐步累积，最终把数组归约成一个值。', 'info');
    setMetrics('0', '-', '聚合求和');

    const data = [200, 450, -400, 3000];
    viz(`<div style="padding:18px">
        ${arrayCells('am4red', ['200', '450', '-400', '3000'])}
        <div style="margin-top:16px;display:flex;align-items:center;justify-content:center;gap:14px">
            <div style="font-size:12px;color:var(--text-dim)">累加器 acc：</div>
            <div id="am4red-acc" style="min-width:90px;text-align:center;padding:12px;border:2px solid var(--purple);border-radius:10px;font-family:var(--mono);font-size:18px;color:var(--purple);transition:all .25s">0</div>
        </div>
    </div>`);

    let acc = 0;
    data.forEach((mov, idx) => {
        State.setTimeout(() => {
            explain(`迭代 ${idx}：acc(${acc}) + cur(${mov}) = ${acc + mov}，返回新累加器。`, 'info');
            codeHL([5, 6, 7]);
            cellState('am4red', idx, 'current');
            acc += mov;
            if ($('am4red-acc')) { $('am4red-acc').textContent = String(acc); $('am4red-acc').style.transform = 'scale(1.12)'; }
            setMetrics(String(idx + 1));
        }, spd(600 + idx * 950));
        State.setTimeout(() => {
            cellState('am4red', idx, 'done');
            if ($('am4red-acc')) $('am4red-acc').style.transform = 'scale(1)';
        }, spd(600 + idx * 950 + 400));
    });
    State.setTimeout(() => {
        explain(`累加器像滚雪球越滚越大，最终余额 = ${acc}。`, 'info');
        codeHL([8, 9]);
    }, spd(600 + data.length * 950));
    State.setTimeout(() => {
        explain('✓ reduce 最强大：改一改逻辑还能求最大值、计数、构造对象。', 'success');
        codeHL([15, 16, 17, 19]);
        State.setRunning(mod, false);
    }, spd(600 + (data.length + 1) * 950));
};

// ==================== M4-10 方法链 ====================
Simulators.methodChaining = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 方法链 =====', 'info');
    explain('filter→map→reduce 串成数据管道，数据从一端流入、处理后流出。', 'info');
    setMetrics('0', '-', '数据管道');

    viz(`<div style="padding:18px">
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">原始数据 movements：</div>
        ${arrayCells('am4ch', ['200', '450', '-400', '3000', '-650'])}
        <div id="am4ch-stage" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:13px;text-align:center">管道：filter → map → reduce</div>
    </div>`);

    State.setTimeout(() => {
        explain('① filter(mov>0)：先过滤出存款 [200,450,3000]。', 'info');
        codeHL(7);
        cellState('am4ch', 0, 'done'); cellState('am4ch', 1, 'done'); cellState('am4ch', 2, 'idle'); cellState('am4ch', 3, 'done'); cellState('am4ch', 4, 'idle');
        if ($('am4ch-stage')) $('am4ch-stage').textContent = '① filter → [200, 450, 3000]';
        setMetrics('1');
    }, spd(700));
    State.setTimeout(() => {
        explain('② map(×1.1)：把存款换算成美元 [220,495,3300]。', 'info');
        codeHL(8);
        cellValue('am4ch', 0, '220'); cellValue('am4ch', 1, '495'); cellValue('am4ch', 3, '3300');
        cellState('am4ch', 0, 'change'); cellState('am4ch', 1, 'change'); cellState('am4ch', 3, 'change');
        if ($('am4ch-stage')) $('am4ch-stage').textContent = '② map → [220, 495, 3300]';
        setMetrics('2');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ reduce(+)：累加得总额 4015，管道输出单个值。', 'info');
        codeHL(9);
        cellState('am4ch', 0, 'current'); cellState('am4ch', 1, 'current'); cellState('am4ch', 3, 'current');
        if ($('am4ch-stage')) $('am4ch-stage').textContent = '③ reduce → 4015（totalDepositsUSD）';
        setMetrics('3');
    }, spd(3300));
    State.setTimeout(() => {
        explain('调试时可用回调第三参 arr 查看每一步的中间数组。', 'info');
        codeHL([13, 15, 16]);
        setMetrics('4');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 只能在返回数组的方法后继续链；reduce 返回值，链到此为止。', 'success');
        codeHL(20);
        State.setRunning(mod, false);
    }, spd(5500));
};

// ==================== M4-11 find 方法 ====================
Simulators.findMethod = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== find 方法 =====', 'info');
    explain('find 返回第一个满足条件的元素本身（不是数组），找不到返回 undefined。', 'info');
    setMetrics('0', '-', '查找元素');

    const data = [200, 450, -400, 3000, -650];
    viz(`<div style="padding:18px">
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">找第一笔取款 mov < 0：</div>
        ${arrayCells('am4fd', ['200', '450', '-400', '3000', '-650'])}
        <div id="am4fd-out" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:13px;text-align:center">扫描中…</div>
    </div>`);

    let found = false;
    data.forEach((mov, idx) => {
        State.setTimeout(() => {
            if (found) return;
            const hit = mov < 0;
            explain(`检查下标 ${idx}：mov=${mov}，条件 mov<0 为 ${hit}。`, hit ? 'info' : 'warn');
            codeHL([4, 5]);
            cellState('am4fd', idx, hit ? 'done' : 'compare');
            if (hit) {
                found = true;
                if ($('am4fd-out')) $('am4fd-out').textContent = 'firstWithdrawal = ' + mov + '（立即返回，停止扫描）';
            }
            setMetrics(String(idx + 1));
        }, spd(600 + idx * 800));
    });
    State.setTimeout(() => {
        explain('对象数组里 find 更有用：按 owner 精确定位唯一账户。', 'info');
        codeHL([9, 14, 15]);
    }, spd(600 + 3 * 800));
    State.setTimeout(() => {
        explain('✓ find 返回单个元素，filter 返回数组——这是两者的根本区别。', 'success');
        codeHL(18);
        State.setRunning(mod, false);
    }, spd(600 + 4 * 800));
};

// ==================== M4-12 findIndex 方法 ====================
Simulators.findIndexMethod = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== findIndex 方法 =====', 'info');
    explain('findIndex 返回第一个满足条件元素的下标，常配 splice 精确删除。', 'info');
    setMetrics('0', '-', '定位下标');

    const users = ['js', 'jd', 'stw'];
    viz(`<div style="padding:18px">
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">accounts（按 username 找 'stw'）：</div>
        ${arrayCells('am4fi', ['js', 'jd', 'stw'], { showIndex: true })}
        <div id="am4fi-out" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:13px;text-align:center">扫描中…</div>
    </div>`);

    let found = false;
    users.forEach((u, idx) => {
        State.setTimeout(() => {
            if (found) return;
            const hit = u === 'stw';
            explain(`检查下标 ${idx}：username='${u}'，是否等于 'stw' → ${hit}。`, hit ? 'info' : 'warn');
            codeHL([10, 11]);
            cellState('am4fi', idx, hit ? 'done' : 'compare');
            if (hit) { found = true; if ($('am4fi-out')) $('am4fi-out').textContent = 'index = ' + idx; }
            setMetrics(String(idx + 1));
        }, spd(600 + idx * 850));
    });
    State.setTimeout(() => {
        explain('拿到下标后用 splice(index,1) 精确删除该账户（破坏性）。', 'warn');
        codeHL([13, 16]);
        cellState('am4fi', 2, 'change');
        if ($('am4fi-out')) $('am4fi-out').textContent = 'accounts.splice(2, 1) → 删除 stw';
    }, spd(600 + users.length * 850));
    State.setTimeout(() => {
        explain('✓ 与 indexOf 区别：findIndex 接受条件回调，indexOf 只能比相等。', 'success');
        codeHL(20);
        State.setRunning(mod, false);
    }, spd(600 + (users.length + 1) * 850));
};

// ==================== M4-13 findLast 与 findLastIndex ====================
Simulators.findLast = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== findLast 与 findLastIndex =====', 'info');
    explain('ES2023：从末尾向前查找首个满足条件的元素及其下标。', 'info');
    setMetrics('0', '-', '倒序查找');

    const data = [200, 450, -400, 3000, -650, -130, 70, 1300];
    viz(`<div style="padding:18px">
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">从右往左找最后一笔取款 mov < 0：</div>
        ${arrayCells('am4fl', ['200', '450', '-400', '3000', '-650', '-130', '70', '1300'])}
        <div id="am4fl-out" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:13px;text-align:center">从末尾开始扫描…</div>
    </div>`);

    const order = [7, 6, 5];
    let found = false;
    order.forEach((idx, step) => {
        State.setTimeout(() => {
            if (found) return;
            const mov = data[idx];
            const hit = mov < 0;
            explain(`从右第 ${step + 1} 个（下标 ${idx}）：mov=${mov}，mov<0 → ${hit}。`, hit ? 'info' : 'warn');
            codeHL([4, 5]);
            cellState('am4fl', idx, hit ? 'done' : 'compare');
            if (hit) { found = true; if ($('am4fl-out')) $('am4fl-out').textContent = 'lastWithdrawal = ' + mov + '（下标 ' + idx + '）'; }
            setMetrics(String(step + 1));
        }, spd(600 + step * 850));
    });
    State.setTimeout(() => {
        explain('findLastIndex 同理返回下标，可算「距今几笔」。', 'info');
        codeHL([8, 9, 10, 12]);
    }, spd(600 + order.length * 850));
    State.setTimeout(() => {
        explain('✓ 处理有序数据、取最新一次出现时，findLast 系列最合适。', 'success');
        codeHL([15, 16]);
        State.setRunning(mod, false);
    }, spd(600 + (order.length + 1) * 850));
};

// ==================== M4-14 some 与 every ====================
Simulators.someEvery = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== some 与 every =====', 'info');
    explain('some 任一满足即真，every 全部满足才真，都返回布尔值。', 'info');
    setMetrics('0', '-', '存在/全称');

    viz(`<div style="padding:18px">
        ${arrayCells('am4se', ['200', '450', '-400', '3000', '-650'])}
        <div style="display:flex;gap:14px;margin-top:16px">
            <div id="am4se-some" style="flex:1;border:1px solid var(--blue);border-radius:8px;padding:12px;text-align:center">
                <div style="color:var(--blue);font-size:13px;margin-bottom:6px">some(mov>0)「任一」</div>
                <div id="am4se-sr" style="font-size:18px">?</div>
            </div>
            <div id="am4se-every" style="flex:1;border:1px solid var(--yellow);border-radius:8px;padding:12px;text-align:center">
                <div style="color:var(--yellow);font-size:13px;margin-bottom:6px">every(mov>0)「全部」</div>
                <div id="am4se-er" style="font-size:18px">?</div>
            </div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① includes 只能测相等：movements.includes(-130) → true。', 'info');
        codeHL([4, 5]);
        setMetrics('1');
    }, spd(700));
    State.setTimeout(() => {
        explain('② some：只要有一个 mov>0 就为 true（200 已满足）。', 'info');
        codeHL([7, 8]);
        cellState('am4se', 0, 'done'); cellState('am4se', 1, 'done'); cellState('am4se', 3, 'done');
        if ($('am4se-sr')) { $('am4se-sr').textContent = 'true'; $('am4se-sr').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ every：需全部 mov>0，但存在负数，故为 false。', 'warn');
        codeHL([12, 13]);
        cellState('am4se', 2, 'key'); cellState('am4se', 4, 'key');
        if ($('am4se-er')) { $('am4se-er').textContent = 'false'; $('am4se-er').style.color = 'var(--pink)'; }
        setMetrics('3');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ 回调可抽成独立函数复用（DRY），传给 some/every/filter。', 'info');
        codeHL([16, 17, 18]);
        setMetrics('4');
    }, spd(4200));
    State.setTimeout(() => {
        explain('✓ 需要存在性判断用 some，需要全员达标用 every。', 'success');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M4-15 flat 与 flatMap ====================
Simulators.flatFlatMap = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== flat 与 flatMap =====', 'info');
    explain('flat 按深度展平嵌套数组；flatMap = map 后 flat 一层。', 'info');
    setMetrics('0', '-', '展平嵌套');

    viz(`<div style="padding:18px">
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">嵌套数组 [[1,2,3],[4,5,6],7,8]：</div>
        ${arrayCells('am4ft', ['[1,2,3]', '[4,5,6]', '7', '8'], { showIndex: false })}
        <div id="am4ft-out" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:13px;text-align:center">展平结果</div>
    </div>`);

    State.setTimeout(() => {
        explain('① flat()：默认展平一层，得到 [1,2,3,4,5,6,7,8]。', 'info');
        codeHL([2, 3]);
        for (let i = 0; i < 4; i++) cellState('am4ft', i, 'current');
        if ($('am4ft-out')) $('am4ft-out').textContent = 'arr.flat() → [1,2,3,4,5,6,7,8]';
        setMetrics('1');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 更深的嵌套需指定深度：flat(2) 才能展两层。', 'info');
        codeHL([6, 7, 8]);
        if ($('am4ft-out')) $('am4ft-out').textContent = 'arrDeep.flat(2) → [1,2,3,4,5,6,7,8]';
        setMetrics('2');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ map 取出各账户流水→flat→reduce 求总余额。', 'info');
        codeHL([16, 17, 18, 19]);
        for (let i = 0; i < 4; i++) cellState('am4ft', i, 'done');
        if ($('am4ft-out')) $('am4ft-out').textContent = 'accounts.map(...).flat().reduce(...)';
        setMetrics('3');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ flatMap = map + flat(1)，性能更好，但只能展一层。', 'info');
        codeHL([23, 24, 25]);
        setMetrics('4');
    }, spd(4200));
    State.setTimeout(() => {
        explain('✓ 先映射再展平的常见组合就用 flatMap；深层嵌套仍用 flat(深度)。', 'success');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M4-16 数组排序 ====================
Simulators.sortingArrays = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 数组排序 =====', 'info');
    explain('sort 默认按字符串排序，传比较函数实现数值排序（破坏性）。', 'info');
    setMetrics('0', '-', '排序');

    viz(`<div style="padding:18px">
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">movements 数值升序 (a,b)=>a-b：</div>
        ${arrayCells('am4st', ['450', '-400', '3000', '-130', '70'])}
        <div id="am4st-out" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:13px;text-align:center">比较函数：返回 &lt;0 保持，&gt;0 交换</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 比较相邻 450 与 -400：a>b 返回正数 → 交换顺序。', 'info');
        codeHL([10, 11]);
        cellState('am4st', 0, 'compare'); cellState('am4st', 1, 'compare');
        if ($('am4st-out')) $('am4st-out').textContent = 'a=450, b=-400 → a-b>0 → 交换';
        setMetrics('1');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 交换后 -400 前移；sort 反复比较直到整体升序。', 'info');
        codeHL([12, 14]);
        cellValue('am4st', 0, '-400'); cellValue('am4st', 1, '450');
        cellState('am4st', 0, 'change'); cellState('am4st', 1, 'change');
        setMetrics('2');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 升序完成：[-400,-130,70,450,3000]，原数组被改（破坏性）。', 'warn');
        codeHL([17, 18]);
        ['-400', '-130', '70', '450', '3000'].forEach((v, i) => { cellValue('am4st', i, v); cellState('am4st', i, 'done'); });
        if ($('am4st-out')) $('am4st-out').textContent = 'a-b → [-400,-130,70,450,3000]';
        setMetrics('3');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ 降序只需把比较函数改成 (a,b)=>b-a。', 'info');
        codeHL([19, 20]);
        setMetrics('4');
    }, spd(4200));
    State.setTimeout(() => {
        explain('✓ 数字排序写 a-b/b-a；想保留原数组用下一节的 toSorted。', 'success');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M4-17 数组分组 ====================
Simulators.groupingArrays = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 数组分组 =====', 'info');
    explain('ES2024 Object.groupBy 按回调返回的键，把元素分进各组。', 'info');
    setMetrics('0', '-', '分类聚合');

    const data = [200, 450, -400, 3000, -650];
    viz(`<div style="padding:18px">
        ${arrayCells('am4gp', ['200', '450', '-400', '3000', '-650'])}
        <div style="display:flex;gap:14px;margin-top:16px">
            <div style="flex:1;border:1px solid var(--green);border-radius:8px;padding:10px">
                <div style="color:var(--green);font-size:12px;margin-bottom:6px">deposits</div>
                <div id="am4gp-dep" style="font-family:var(--mono);font-size:12px;min-height:20px"></div>
            </div>
            <div style="flex:1;border:1px solid var(--pink);border-radius:8px;padding:10px">
                <div style="color:var(--pink);font-size:12px;margin-bottom:6px">withdrawals</div>
                <div id="am4gp-wd" style="font-family:var(--mono);font-size:12px;min-height:20px"></div>
            </div>
        </div>
    </div>`);

    const dep = [], wd = [];
    data.forEach((mov, idx) => {
        State.setTimeout(() => {
            const isDep = mov > 0;
            explain(`迭代 ${idx}：mov=${mov} → 分进 ${isDep ? 'deposits' : 'withdrawals'} 组。`, 'info');
            codeHL([5, 6]);
            cellState('am4gp', idx, isDep ? 'done' : 'change');
            (isDep ? dep : wd).push(mov);
            if ($('am4gp-dep')) $('am4gp-dep').textContent = '[' + dep.join(', ') + ']';
            if ($('am4gp-wd')) $('am4gp-wd').textContent = '[' + wd.join(', ') + ']';
            setMetrics(String(idx + 1));
        }, spd(600 + idx * 800));
    });
    State.setTimeout(() => {
        explain('回调返回的字符串成为对象的键，常按对象属性（如 type）分组。', 'info');
        codeHL([22, 23]);
    }, spd(600 + data.length * 800));
    State.setTimeout(() => {
        explain('✓ Object.groupBy 不是数组方法，第一参传数组、第二参传分组回调。', 'success');
        codeHL([4, 24]);
        State.setRunning(mod, false);
    }, spd(600 + (data.length + 1) * 800));
};

// ==================== M4-18 创建与填充数组的更多方式 ====================
Simulators.creatingFillingArrays = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 创建与填充数组的更多方式 =====', 'info');
    explain('Array(n) 生成空位、fill 填充、Array.from 配映射回调程序化生成。', 'info');
    setMetrics('0', '-', '生成序列');

    viz(`<div style="padding:18px">
        ${arrayCells('am4cf', ['空', '空', '空', '空', '空', '空', '空'], { showIndex: true })}
        <div id="am4cf-out" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:13px;text-align:center">new Array(7) → 7 个空位</div>
    </div>`);

    State.setTimeout(() => {
        explain('① new Array(7) 只传一个数 → 生成 7 个空位（陷阱，map 无效）。', 'warn');
        codeHL([3, 4]);
        for (let i = 0; i < 7; i++) cellState('am4cf', i, 'idle');
        setMetrics('1');
    }, spd(700));
    State.setTimeout(() => {
        explain('② fill(1) 把整个数组填满 1（破坏性），可指定起止下标。', 'info');
        codeHL([7, 8]);
        for (let i = 0; i < 7; i++) { cellValue('am4cf', i, '1'); cellState('am4cf', i, 'change'); }
        if ($('am4cf-out')) $('am4cf-out').textContent = 'x.fill(1) → [1,1,1,1,1,1,1]';
        setMetrics('2');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ Array.from({length:7}, (_,i)=>i+1) 程序化生成 1..7，最干净。', 'info');
        codeHL([16, 17]);
        for (let i = 0; i < 7; i++) { cellValue('am4cf', i, String(i + 1)); cellState('am4cf', i, 'done'); }
        if ($('am4cf-out')) $('am4cf-out').textContent = 'Array.from → [1,2,3,4,5,6,7]';
        setMetrics('3');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ Array.from 还能把 NodeList 等类数组转成真数组。', 'info');
        codeHL([19, 20]);
        setMetrics('4');
    }, spd(4200));
    State.setTimeout(() => {
        explain('✓ 已有数据手写字面量；需程序化生成序列首选 Array.from。', 'success');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M4-19 非破坏性方法 toReversed/toSorted/with ====================
Simulators.nonDestructiveMethods = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 非破坏性方法 toReversed/toSorted/with =====', 'info');
    explain('ES2023 提供返回新数组、保留原数组的版本，利于不可变数据。', 'info');
    setMetrics('0', '-', '不可变数据');

    viz(`<div style="padding:18px">
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">原数组 movements（始终不变）：</div>
        ${arrayCells('am4nd', ['200', '450', '-400', '3000'])}
        <div style="font-size:12px;color:var(--text-dim);margin:12px 0 6px">操作产出的新数组：</div>
        ${arrayCells('am4nd2', ['·', '·', '·', '·'])}
    </div>`);

    State.setTimeout(() => {
        explain('① toReversed()：返回反转后的新数组，原数组保持不变。', 'info');
        codeHL([5, 6, 7]);
        ['3000', '-400', '450', '200'].forEach((v, i) => { cellValue('am4nd2', i, v); cellState('am4nd2', i, 'change'); });
        for (let i = 0; i < 4; i++) cellState('am4nd', i, 'done');
        setMetrics('1');
    }, spd(700));
    State.setTimeout(() => {
        explain('② toSorted((a,b)=>a-b)：返回升序新数组，原数组不动。', 'info');
        codeHL([9, 10, 11]);
        ['-400', '200', '450', '3000'].forEach((v, i) => { cellValue('am4nd2', i, v); cellState('am4nd2', i, 'done'); });
        setMetrics('2');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ with(1, 2000)：替换下标 1 为 2000，返回新数组。', 'info');
        codeHL([13, 15]);
        ['200', '2000', '-400', '3000'].forEach((v, i) => { cellValue('am4nd2', i, v); cellState('am4nd2', i, i === 1 ? 'key' : 'current'); });
        setMetrics('3');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ 原数组下标 1 仍是 450，完全未被修改。', 'info');
        codeHL([16, 17]);
        cellState('am4nd', 1, 'compare');
        setMetrics('4');
    }, spd(4200));
    State.setTimeout(() => {
        explain('✓ 需要保留原数组就用 toReversed/toSorted/toSpliced/with 这套。', 'success');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M4-20 数组方法选型 ====================
Simulators.arrayMethodChoice = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 数组方法选型 =====', 'info');
    explain('先问「我到底想要什么」，再按变换/过滤/归约/查找/判断/遍历选方法。', 'info');
    setMetrics('0', '-', '方法决策');

    viz(`<div style="padding:18px">
        ${arrayCells('am4mc', ['200', '450', '-400', '3000'])}
        <div id="am4mc-out" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:13px;text-align:center;min-height:20px">需求 → 方法</div>
    </div>`);

    const steps = [
        { t: '想要等长新数组（变换）→ map', line: [4, 5], st: 'change' },
        { t: '想要更短新数组（过滤）→ filter', line: [7, 8], st: 'done' },
        { t: '想归约成单值（求和/最值）→ reduce', line: [10, 11], st: 'current' },
        { t: '想要单元素→find，想要下标→findIndex', line: [13, 14], st: 'key' },
        { t: '想要布尔判断→includes/some/every', line: [16, 17], st: 'compare' },
        { t: '只遍历做副作用→forEach', line: [19, 20], st: 'idle' }
    ];
    steps.forEach((s, idx) => {
        State.setTimeout(() => {
            explain(`${idx + 1}. ${s.t}`, 'info');
            codeHL(s.line);
            for (let j = 0; j < 4; j++) cellState('am4mc', j, s.st);
            if ($('am4mc-out')) $('am4mc-out').textContent = s.t;
            setMetrics(String(idx + 1));
        }, spd(600 + idx * 800));
    });
    State.setTimeout(() => {
        explain('✓ 把「想要什么」问清楚，30 个数组方法就能各归其位。', 'success');
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 800));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
