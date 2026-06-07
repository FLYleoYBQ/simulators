/**
 * 模块五 · 🔢 数字·日期·国际化·计时器 —— 主面板模拟器
 *
 * 对应章节：第 12 章（Numbers、Dates、Intl、Timers）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染动画。
 *
 * 契约：State.setTimeout 串联 ≥3 步、explain ≥4 条、每步 codeHL 点亮对应代码行、
 *       收尾 State.setRunning('numbersdates', false)，DOM 访问前防御，专属 id 用 nd5- 前缀。
 *       定时器/倒计时知识点用 State.setInterval 演示真实递减。
 *
 * 公共助手 spd/viz/setMetrics/memCells/memState/arrayCells/cellState/codeHL 见 simulators-common.js。
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M5-01 数字转换与检查 ====================
Simulators.convertingCheckingNumbers = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 数字转换与检查 =====', 'info');
    explain('JS 中所有数字都是 64 位浮点数；转换用 Number/+，检查用 isFinite/isNaN。', 'info');
    setMetrics('0', '-', '数字转换');

    viz(`<div style="padding:18px">
        ${memCells('nd5', [
            { name: "'23'", value: '?', kind: '转换' },
            { name: "'30px'", value: '?', kind: 'parseInt' },
            { name: "'2.5rem'", value: '?', kind: 'parseFloat' },
            { name: "+'abc'", value: '?', kind: '检查' }
        ])}
        <div id="nd5-cc-msg" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">等待运算...</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 浮点表示：23 === 23.0 为 true，而 0.1 + 0.2 有微小误差。', 'info');
        codeHL([2, 3]);
        if ($('nd5-cc-msg')) $('nd5-cc-msg').textContent = '0.1 + 0.2 → 0.30000000000000004';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 转换：Number(\'23\') 与 +\'23\' 都得到数字 23。', 'info');
        codeHL([6, 7]); memValue('nd5', 0, '23'); memState('nd5', 0, 'change'); setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 解析：parseInt 抽取整数 30，parseFloat 读出小数 2.5。', 'info');
        codeHL([10, 11]);
        memValue('nd5', 1, '30'); memState('nd5', 1, 'current');
        memValue('nd5', 2, '2.5'); memState('nd5', 2, 'current'); setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 检查：+\'abc\' 得到 NaN；isFinite 才是判断真数字的首选。', 'warn');
        codeHL([14, 15, 16]); memValue('nd5', 3, 'NaN'); memState('nd5', 3, 'key');
        if ($('nd5-cc-msg')) $('nd5-cc-msg').textContent = 'isFinite(23/0) → false（Infinity 不是有限数）';
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 转字符串为数字优先用 +；判断是否数字优先用 Number.isFinite。', 'success');
        codeHL(17);
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M5-02 数学运算与取整 ====================
Simulators.mathRounding = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 数学运算与取整 =====', 'info');
    explain('Math 命名空间提供 sqrt/max/min/round/ceil/floor/trunc 与 toFixed。', 'info');
    setMetrics('0', '-', '数学取整');

    viz(`<div style="padding:18px">
        ${memCells('nd5', [
            { name: 'Math.sqrt(25)', value: '?' },
            { name: 'Math.max(...)', value: '?' },
            { name: 'randomInt(10,20)', value: '?' },
            { name: 'Math.round(23.6)', value: '?' }
        ])}
        <div id="nd5-mr-out" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">取整对比</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 平方根：Math.sqrt(25) 与 25 ** (1/2) 都得 5。', 'info');
        codeHL([2, 3]); memValue('nd5', 0, '5'); memState('nd5', 0, 'change');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 最值：Math.max 取 23、Math.min 取 2（会做类型转换）。', 'info');
        codeHL([6, 7]); memValue('nd5', 1, '23'); memState('nd5', 1, 'current'); setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 随机整数：floor(random*(max-min+1))+min 生成 [min,max]。', 'info');
        codeHL([13, 14, 15]); memValue('nd5', 2, '17'); memState('nd5', 2, 'key'); setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 取整：round 四舍五入、ceil 向上、floor 向下、trunc 截断。', 'info');
        codeHL([18, 19, 20, 21]); memValue('nd5', 3, '24'); memState('nd5', 3, 'done');
        if ($('nd5-mr-out')) $('nd5-mr-out').textContent = 'round(23.6)=24 · floor(23.9)=23 · trunc(23.9)=23';
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 浮点保留小数用 (2.345).toFixed(2)，返回字符串需 + 转回数字。', 'success');
        codeHL([24, 25]);
        if ($('nd5-mr-out')) $('nd5-mr-out').textContent = "(2.345).toFixed(2) → '2.35'（字符串）";
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M5-03 取余运算符 ====================
Simulators.remainderOperator = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 取余运算符 =====', 'info');
    explain('% 返回除法余数；余数为 0 表示整除，常用于奇偶与「每隔 N 个」。', 'info');
    setMetrics('0', '-', '取余');

    viz(`<div style="padding:18px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:12px">行索引 i（0 ~ 8）</div>
        ${arrayCells('nd5', ['0', '1', '2', '3', '4', '5', '6', '7', '8'])}
        <div id="nd5-rm-msg" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:13px;text-align:center">余数演示</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 5 % 2 = 1（5 = 2×2 + 1）；8 % 3 = 2（8 = 2×3 + 2）。', 'info');
        codeHL([2, 3]);
        if ($('nd5-rm-msg')) $('nd5-rm-msg').textContent = '5 % 2 = 1 · 8 % 3 = 2';
    }, spd(600));
    State.setTimeout(() => {
        explain('② isEven：n % 2 === 0 判偶数，高亮所有偶数索引。', 'info');
        codeHL([6, 7, 8]);
        for (let i = 0; i <= 8; i++) cellState('nd5', i, i % 2 === 0 ? 'done' : 'idle');
        if ($('nd5-rm-msg')) $('nd5-rm-msg').textContent = 'i % 2 === 0 → 偶数（绿）';
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 每隔 2 个：i % 2 === 0 的行染橙红（0、2、4、6、8）。', 'info');
        codeHL([11, 12, 14]);
        for (let i = 0; i <= 8; i++) cellState('nd5', i, i % 2 === 0 ? 'change' : 'idle');
        if ($('nd5-rm-msg')) $('nd5-rm-msg').textContent = '每隔 2 个高亮：0,2,4,6,8';
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 每隔 3 个：i % 3 === 0 的行染蓝（0、3、6），可与前者叠加。', 'info');
        codeHL([13, 15, 16]);
        for (let i = 0; i <= 8; i++) cellState('nd5', i, i % 3 === 0 ? 'key' : 'idle');
        if ($('nd5-rm-msg')) $('nd5-rm-msg').textContent = '每隔 3 个高亮：0,3,6';
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 需要「每第 N 个」做周期处理时，取余运算符是首选工具。', 'success');
        codeHL(17);
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M5-04 数字分隔符 ====================
Simulators.numericSeparators = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 数字分隔符 =====', 'info');
    explain('用下划线 _ 分隔大数字提升可读性，引擎会忽略它（ES2021）。', 'info');
    setMetrics('0', '-', '分隔符');

    viz(`<div style="padding:18px">
        ${memCells('nd5', [
            { name: 'diameter', value: '287_460_000_000', kind: '直径' },
            { name: 'priceCents', value: '345_99', kind: '分' },
            { name: 'transferFee', value: '15_00', kind: '费用' },
            { name: 'PI', value: '3.1415', kind: '小数' }
        ])}
        <div id="nd5-ns-msg" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">引擎看到的值</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 287_460_000_000 一眼可读，引擎实际看到 287460000000。', 'info');
        codeHL([2, 3]); memValue('nd5', 0, '287460000000'); memState('nd5', 0, 'change');
        if ($('nd5-ns-msg')) $('nd5-ns-msg').textContent = '下划线被忽略 → 287460000000';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 下划线可放任意数字间赋予语义：345_99（元/分）、15_00。', 'info');
        codeHL([6, 7, 9, 10]);
        memValue('nd5', 1, '34599'); memState('nd5', 1, 'current');
        memValue('nd5', 2, '1500'); memState('nd5', 2, 'current'); setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 限制：不能放开头/结尾/小数点旁/连续两个，否则报错。', 'warn');
        codeHL([12, 13, 14]); memState('nd5', 3, 'key'); setMetrics('2');
        if ($('nd5-ns-msg')) $('nd5-ns-msg').textContent = '✗ _3.14 / 3._14 / 3.14_ / 3__14 都非法';
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 注意：字符串中的下划线无法被正确解析为数字。', 'warn');
        codeHL([17, 18]);
        if ($('nd5-ns-msg')) $('nd5-ns-msg').textContent = "Number('230_000') → NaN · parseInt → 230";
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 分隔符只用于书写代码字面量，不要存进字符串或 API 数据。', 'success');
        codeHL(1);
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M5-05 BigInt ====================
Simulators.bigInt = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== BigInt =====', 'info');
    explain('普通数字仅 53 位安全；BigInt 末尾加 n 可表示任意大整数（ES2020）。', 'info');
    setMetrics('0', '-', 'BigInt');

    viz(`<div style="padding:18px">
        ${memCells('nd5', [
            { name: 'MAX_SAFE_INTEGER', value: '9007199254740991', kind: 'Number' },
            { name: '...723n', value: 'BigInt', kind: '字面量' },
            { name: 'huge * 23', value: '?', kind: '混用' }
        ])}
        <div id="nd5-bi-msg" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">BigInt 运算</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 最大安全整数是 2**53-1，超过后精度丢失。', 'warn');
        codeHL([2, 3, 4]); memState('nd5', 0, 'key');
        if ($('nd5-bi-msg')) $('nd5-bi-msg').textContent = '2**53+1 与 2**53+2 可能相等（不安全）';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 创建：字面量末尾加 n，或用 BigInt() 构造函数。', 'info');
        codeHL([7, 8]); memState('nd5', 1, 'change'); setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 运算符照常，但不能与普通 Number 混用，需先 BigInt() 转换。', 'warn');
        codeHL([11, 14]); memValue('nd5', 2, 'BigInt(num)'); memState('nd5', 2, 'current');
        if ($('nd5-bi-msg')) $('nd5-bi-msg').textContent = '10000n + 10000n → 20000n';
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 例外：比较与字符串拼接可混用；=== 因类型不同返回 false。', 'info');
        codeHL([17, 18, 19]);
        if ($('nd5-bi-msg')) $('nd5-bi-msg').textContent = '20n > 15 → true · 20n === 20 → false';
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 除法会截断小数：10n / 3n → 3n。BigInt 适合超大整数场景。', 'success');
        codeHL(22);
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M5-06 创建日期 ====================
Simulators.creatingDates = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 创建日期 =====', 'info');
    explain('new Date() 有四种创建方式，并可用 getXxx 读取各组成部分。', 'info');
    setMetrics('0', '-', '创建日期');

    const ways = ['① new Date()', "② new Date('Dec 24, 2015')", '③ new Date(2037,10,19,15,23)', '④ new Date(ms)'];
    viz(`<div style="padding:18px">
        <div style="display:flex;flex-direction:column;gap:8px">
            ${ways.map((w, i) => `<div id="nd5-cd-${i}" style="padding:8px 12px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:12px;transition:all .25s">${w}</div>`).join('')}
        </div>
        <div id="nd5-cd-msg" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">读取方法</div>
    </div>`);

    State.setTimeout(() => {
        explain('① new Date() 不传参得到当前日期时间。', 'info');
        codeHL([2, 3]);
        if ($('nd5-cd-0')) { $('nd5-cd-0').style.background = 'rgba(0,229,255,.15)'; $('nd5-cd-0').style.borderColor = 'var(--blue)'; }
    }, spd(600));
    State.setTimeout(() => {
        explain('② 传日期字符串可解析（注意可靠性，最好用 JS 自己产生的串）。', 'info');
        codeHL([5, 6]);
        if ($('nd5-cd-1')) { $('nd5-cd-1').style.background = 'rgba(0,229,255,.15)'; $('nd5-cd-1').style.borderColor = 'var(--blue)'; }
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 传年月日时分秒——月份从 0 开始，超范围会自动修正。', 'warn');
        codeHL([9, 10, 11]);
        if ($('nd5-cd-2')) { $('nd5-cd-2').style.background = 'rgba(234,179,8,.18)'; $('nd5-cd-2').style.borderColor = 'var(--yellow)'; }
        if ($('nd5-cd-msg')) $('nd5-cd-msg').textContent = 'new Date(2037,10,31) → 12 月 1 日（自动修正）';
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 传毫秒时间戳（从 1970-01-01 起）：new Date(0) 即 1970。', 'info');
        codeHL([14, 15]);
        if ($('nd5-cd-3')) { $('nd5-cd-3').style.background = 'rgba(168,85,247,.2)'; $('nd5-cd-3').style.borderColor = 'var(--purple)'; }
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('⑤ 读取：getFullYear/getMonth/getDate/getDay/getTime、Date.now()。', 'info');
        codeHL([18, 19, 20, 21]);
        if ($('nd5-cd-msg')) $('nd5-cd-msg').textContent = 'getFullYear()=2037 · getMonth()=10 · getDay()=星期';
    }, spd(5000));
    State.setTimeout(() => {
        explain('✓ 四种创建方式 + getXxx/Date.now() 即可处理大多数日期需求。', 'success');
        codeHL([22, 23, 24]);
        State.setRunning(mod, false);
    }, spd(6100));
};

// ==================== M5-07 日期运算 ====================
Simulators.operationsWithDates = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 日期运算 =====', 'info');
    explain('日期转数字得到毫秒时间戳，相减再换算即可求相差天数。', 'info');
    setMetrics('0', '-', '日期运算');

    viz(`<div style="padding:18px">
        <div style="display:flex;gap:14px;justify-content:center;align-items:center">
            <div id="nd5-od-a" style="border:1px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;text-align:center">04-14</div>
            <div style="color:var(--pink);font-family:var(--mono)">−</div>
            <div id="nd5-od-b" style="border:1px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;text-align:center">04-24</div>
            <div style="color:var(--text-dim)">=</div>
            <div id="nd5-od-r" style="border:1px solid var(--green);border-radius:8px;padding:12px;font-family:var(--mono);font-size:14px;color:var(--green);text-align:center">?</div>
        </div>
        <div id="nd5-od-msg" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">毫秒 → 天</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 把日期转成数字会得到毫秒时间戳：Number(date) 或 +date。', 'info');
        codeHL([2, 3, 4]);
        if ($('nd5-od-a')) $('nd5-od-a').style.borderColor = 'var(--blue)';
        if ($('nd5-od-b')) $('nd5-od-b').style.borderColor = 'var(--blue)';
    }, spd(600));
    State.setTimeout(() => {
        explain('② calcDaysPassed：两日期相减取绝对值，再除以一天的毫秒数。', 'info');
        codeHL([7, 8]);
        if ($('nd5-od-msg')) $('nd5-od-msg').textContent = '毫秒差 / (1000*60*60*24)';
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 代入 04-14 与 04-24，得到相差 10 天。', 'info');
        codeHL([11, 12, 13, 14, 15]);
        if ($('nd5-od-r')) { $('nd5-od-r').textContent = '10 天'; $('nd5-od-r').style.boxShadow = '0 0 12px var(--green)'; }
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 含时分会出现小数天，用 Math.round 取整得到整洁结果。', 'info');
        codeHL(18);
        if ($('nd5-od-msg')) $('nd5-od-msg').textContent = 'Math.round(10.4) → 10';
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 这类天数差可用于「今天/昨天/N 天前」等友好显示。', 'success');
        codeHL(1);
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M5-08 国际化日期 (Intl) ====================
Simulators.intlDates = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 国际化日期 (Intl) =====', 'info');
    explain('Intl.DateTimeFormat 按 locale（语言-国家）与 options 格式化日期时间。', 'info');
    setMetrics('0', '-', 'Intl 日期');

    const locales = ['en-US', 'en-GB', 'ar-SY', 'pt-PT'];
    viz(`<div style="padding:18px">
        <div style="display:flex;flex-direction:column;gap:8px">
            ${locales.map((l, i) => `<div id="nd5-id-${i}" style="display:flex;justify-content:space-between;padding:8px 12px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:12px;transition:all .25s"><span style="color:var(--blue)">${l}</span><span class="nd5-id-out">—</span></div>`).join('')}
        </div>
        <div id="nd5-id-msg" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">同一日期，不同地区</div>
    </div>`);
    const outs = (typeof document !== 'undefined') ? document.querySelectorAll('.nd5-id-out') : [];
    const sample = ['8/12/2020', '12/08/2020', '٢٠٢٠/٨/١٢', '12/08/2020'];

    State.setTimeout(() => {
        explain('① 最简用法：new Intl.DateTimeFormat(locale).format(date)。', 'info');
        codeHL([5, 6, 7]);
        if (outs[0]) outs[0].textContent = sample[0];
        if (outs[1]) outs[1].textContent = sample[1];
        if ($('nd5-id-0')) $('nd5-id-0').style.borderColor = 'var(--blue)';
        if ($('nd5-id-1')) $('nd5-id-1').style.borderColor = 'var(--blue)';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 美国「月/日/年」，英国「日/月/年」——格式随地区不同。', 'info');
        codeHL(7);
        if (outs[2]) outs[2].textContent = sample[2];
        if ($('nd5-id-2')) $('nd5-id-2').style.borderColor = 'var(--purple)';
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ options 对象可定制 weekday/year/month/day/hour/minute。', 'info');
        codeHL([10, 11, 12, 13, 14, 15, 16, 17]);
        if ($('nd5-id-msg')) $('nd5-id-msg').textContent = "month:'long' → August · weekday:'long' → Wednesday";
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 把 options 作为第二参数传入即可应用完整格式。', 'info');
        codeHL(18);
        if (outs[3]) outs[3].textContent = '12/08/2020';
        if ($('nd5-id-3')) $('nd5-id-3').style.borderColor = 'var(--green)';
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ navigator.language 可读取浏览器语言，自动适配用户地区。', 'success');
        codeHL([21, 22, 23]);
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M5-09 国际化数字 (Intl) ====================
Simulators.intlNumbers = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 国际化数字 (Intl) =====', 'info');
    explain('Intl.NumberFormat 按地区格式化数字，并支持 unit/percent/currency 样式。', 'info');
    setMetrics('0', '-', 'Intl 数字');

    const rows = ['en-US', 'de-DE', 'ar-SY', '— style —'];
    viz(`<div style="padding:18px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:10px">num = 3884764.23</div>
        <div style="display:flex;flex-direction:column;gap:8px">
            ${rows.map((l, i) => `<div id="nd5-in-${i}" style="display:flex;justify-content:space-between;padding:8px 12px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:12px;transition:all .25s"><span style="color:var(--blue)">${l}</span><span class="nd5-in-out">—</span></div>`).join('')}
        </div>
        <div id="nd5-in-msg" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">分隔符与样式</div>
    </div>`);
    const outs = (typeof document !== 'undefined') ? document.querySelectorAll('.nd5-in-out') : [];

    State.setTimeout(() => {
        explain('① 千位分隔符与小数点随地区不同：美国用逗号，欧洲用点。', 'info');
        codeHL([5, 6, 7]);
        if (outs[0]) outs[0].textContent = '3,884,764.23';
        if (outs[1]) outs[1].textContent = '3.884.764,23';
        if ($('nd5-in-0')) $('nd5-in-0').style.borderColor = 'var(--blue)';
        if ($('nd5-in-1')) $('nd5-in-1').style.borderColor = 'var(--blue)';
    }, spd(600));
    State.setTimeout(() => {
        explain('② style:\'unit\' + unit:\'mile-per-hour\' 显示带单位的数字。', 'info');
        codeHL([10, 11]);
        if (outs[2]) outs[2].textContent = '٣٬٨٨٤٬٧٦٤٫٢٣';
        if (outs[3]) outs[3].textContent = '3,884,764.23 mph';
        if ($('nd5-in-3')) $('nd5-in-3').style.borderColor = 'var(--yellow)';
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ style:\'percent\' 显示百分比（会忽略 unit）。', 'info');
        codeHL([14, 15]);
        if (outs[3]) outs[3].textContent = '25%';
        if ($('nd5-in-msg')) $('nd5-in-msg').textContent = 'format(0.25) → 25%';
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ style:\'currency\' 必须显式指定 currency，与 locale 独立。', 'info');
        codeHL([18, 19, 20]);
        if (outs[3]) outs[3].textContent = '€3,884,764.23';
        if ($('nd5-in-3')) $('nd5-in-3').style.borderColor = 'var(--green)';
        if ($('nd5-in-msg')) $('nd5-in-msg').textContent = '货币符号位置随地区变化（€ 前/后）';
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 一行配置即可本地化货币、单位与百分比，免去手写格式化。', 'success');
        codeHL(2);
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M5-10 定时器：setTimeout 与 setInterval ====================
Simulators.timers = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 定时器：setTimeout 与 setInterval =====', 'info');
    explain('setTimeout 延迟一次，setInterval 周期重复；都能用 clear 取消。', 'info');
    setMetrics('0', '-', '定时器');

    viz(`<div style="padding:18px">
        <div id="nd5-tm-pizza" style="border:1px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:13px;text-align:center;transition:all .3s;margin-bottom:12px">🍕 setTimeout：等待披萨...</div>
        <div id="nd5-tm-wait" style="border:1px dashed var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;text-align:center;margin-bottom:12px">代码继续执行...</div>
        <div id="nd5-tm-clock" style="border:1px solid var(--blue);border-radius:8px;padding:14px;font-family:var(--mono);font-size:20px;text-align:center;color:var(--blue)">⏱ setInterval 时钟</div>
    </div>`);

    State.setTimeout(() => {
        explain('① setTimeout（回调, 3000, ...args）：3 秒后调用一次回调。', 'info');
        codeHL([1, 2, 3]);
        if ($('nd5-tm-pizza')) $('nd5-tm-pizza').style.borderColor = 'var(--yellow)';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 不会阻塞：注册回调后代码立刻往下执行，先打印 Waiting...。', 'info');
        codeHL(8);
        if ($('nd5-tm-wait')) { $('nd5-tm-wait').textContent = "立即打印：'Waiting...'"; $('nd5-tm-wait').style.borderColor = 'var(--green)'; }
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 延迟到达前可用 clearTimeout(timer) 取消（含 spinach 则取消）。', 'warn');
        codeHL([10, 11]);
        if ($('nd5-tm-pizza')) { $('nd5-tm-pizza').textContent = '🍕 含 spinach → clearTimeout 取消'; $('nd5-tm-pizza').style.borderColor = 'var(--pink)'; }
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ setInterval(回调, 1000)：每秒重复执行，下面用它驱动时钟。', 'info');
        codeHL([14, 15, 16, 17]); setMetrics('3');
        let tick = 0;
        const clockTimer = State.setInterval(() => {
            tick++;
            const t = new Date(2037, 10, 19, 15, 23, tick);
            if ($('nd5-tm-clock')) $('nd5-tm-clock').textContent = '⏱ ' + t.getHours() + ':' + String(t.getMinutes()).padStart(2, '0') + ':' + String(t.getSeconds()).padStart(2, '0');
            if (tick >= 5) {
                clearInterval(clockTimer);
                explain('✓ clearInterval(clock) 停止周期计时器，演示结束。', 'success');
                codeHL([19, 20]);
                if ($('nd5-tm-clock')) $('nd5-tm-clock').style.color = 'var(--green)';
                State.setRunning(mod, false);
            }
        }, spd(700));
    }, spd(3900));
};

// ==================== M5-11 倒计时定时器实现 ====================
Simulators.countdownTimer = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 倒计时定时器实现 =====', 'info');
    explain('用 setInterval 每秒递减，换算分:秒并补零，到 0 时清除并登出。', 'info');
    setMetrics('0', '-', '倒计时');

    viz(`<div style="padding:18px;text-align:center">
        <div style="color:var(--text-dim);font-size:12px;margin-bottom:12px">剩余时间（分:秒）</div>
        <div id="nd5-ct-clock" style="display:inline-block;border:2px solid var(--blue);border-radius:12px;padding:18px 30px;font-family:var(--mono);font-size:34px;color:var(--blue)">--:--</div>
        <div id="nd5-ct-msg" style="margin-top:16px;padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px">等待启动...</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 设定初始秒数并立即调用一次 tick，避免开头延迟 1 秒。', 'info');
        codeHL([19, 20]);
        if ($('nd5-ct-msg')) $('nd5-ct-msg').textContent = 'let time = 12（演示用较小值）';
    }, spd(600));
    State.setTimeout(() => {
        explain('② tick 内：min = trunc(time/60)、sec = time%60，再 padStart 补零。', 'info');
        codeHL([6, 7, 9]);
        if ($('nd5-ct-msg')) $('nd5-ct-msg').textContent = "String(sec).padStart(2,'0') → '08'";
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ setInterval 每秒调用 tick，真实递减剩余时间。', 'info');
        codeHL([20, 21]); setMetrics('2');
        let time = 12;
        const render = () => {
            const min = String(Math.trunc(time / 60)).padStart(2, '0');
            const sec = String(time % 60).padStart(2, '0');
            if ($('nd5-ct-clock')) $('nd5-ct-clock').textContent = min + ':' + sec;
        };
        render();
        const timer = State.setInterval(() => {
            time--;
            render();
            codeHL([6, 7, 9]);
            if (time <= 3 && $('nd5-ct-clock')) $('nd5-ct-clock').style.color = 'var(--pink)';
            if (time === 0) {
                clearInterval(timer);
                explain('④ 时间归零：clearInterval 停止计时器并登出用户。', 'warn');
                codeHL([11, 12, 13]);
                if ($('nd5-ct-clock')) { $('nd5-ct-clock').style.borderColor = 'var(--green)'; $('nd5-ct-clock').style.color = 'var(--green)'; }
                if ($('nd5-ct-msg')) $('nd5-ct-msg').textContent = '00:00 → clearInterval + 登出';
                explain('✓ 倒计时同样用于 Bankist 的自动登出与活动重置。', 'success');
                codeHL(24);
                State.setRunning(mod, false);
            }
        }, spd(650));
    }, spd(2800));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
