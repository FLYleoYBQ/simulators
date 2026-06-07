/**
 * 模块五 · 🔢 数字·日期·国际化·计时器 —— 参考代码（JavaScript）
 *
 * 结构：window.CODE_DATA.numbersdates[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.numbersdates.topics 的键一致。
 * 注意：本文件用模板字面量存代码，内部反引号需写成 \`，${} 需写成 \${}。
 * 代码依据 Jonas《The Complete JavaScript Course》第 12 章字幕还原。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.numbersdates = {
    "converting-checking-numbers": `// 在 JS 中所有数字都是 64 位浮点数，整数与小数同属 Number
console.log(23 === 23.0);            // true：23 和 23.0 完全相同
console.log(0.1 + 0.2);              // 0.30000000000000004（二进制精度误差）

// 把字符串转成数字：Number() 或更简洁的一元 + 运算符
console.log(Number('23'));           // 23
console.log(+'23');                  // 23：+ 会触发类型转换

// 解析（parsing）：从含单位的字符串里抽取数字
console.log(Number.parseInt('30px', 10));   // 30（第二个参数是进制）
console.log(Number.parseFloat('2.5rem'));   // 2.5：读取小数部分

// 检查数字：isFinite 是判断「是不是真正数字」的首选
console.log(Number.isNaN(+'abc'));   // true：转换失败得到 NaN
console.log(Number.isFinite(20));    // true
console.log(Number.isFinite(23 / 0));// false：Infinity 不是有限数
console.log(Number.isInteger(23));   // true：判断整数`,

    "math-rounding": `// 平方根属于 Math 命名空间
console.log(Math.sqrt(25));          // 5
console.log(25 ** (1 / 2));          // 5：用指数运算符同样可求平方根

// 求最大 / 最小值（会做类型转换，但不做解析）
console.log(Math.max(5, 18, 23, 11, 2));    // 23
console.log(Math.min(5, 18, 23, 11, 2));    // 2

// Math 还有常量，如圆周率 PI
console.log(Math.PI * Number.parseFloat('10px') ** 2);  // 半径10的圆面积

// 生成 [min, max] 区间内的随机整数
const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;
console.log(randomInt(10, 20));

// 取整：round 四舍五入、ceil 向上、floor 向下、trunc 截断
console.log(Math.round(23.6));       // 24
console.log(Math.ceil(23.3));        // 24
console.log(Math.floor(23.9));       // 23
console.log(Math.trunc(23.9));       // 23

// 浮点数保留小数位：toFixed 返回字符串
console.log((2.7).toFixed(3));       // '2.700'
console.log(+(2.345).toFixed(2));    // 2.35：前置 + 再转回数字`,

    "remainder": `// 取余运算符 % 返回除法的余数
console.log(5 % 2);          // 1：5 = 2 * 2 + 1
console.log(8 % 3);          // 2：8 = 2 * 3 + 2

// 余数为 0 表示能整除，可用来判断奇偶
const isEven = n => n % 2 === 0;
console.log(isEven(8));      // true：偶数
console.log(isEven(23));     // false：奇数

// 实战：每隔 N 个元素做不同处理（每 2 个 / 每 3 个）
const rows = [0, 1, 2, 3, 4, 5, 6, 7, 8];
rows.forEach(function (row, i) {
  // i 能被 2 整除 → 第 0、2、4… 个，染成橙红
  if (i % 2 === 0) console.log(i, 'orangered');
  // i 能被 3 整除 → 第 0、3、6… 个，染成蓝色
  if (i % 3 === 0) console.log(i, 'blue');
});`,

    "numeric-separators": `// 数字分隔符（ES2021）：用下划线 _ 分隔大数字，提升可读性
const diameter = 287_460_000_000;   // 太阳系直径
console.log(diameter);               // 287460000000：引擎忽略下划线

// 下划线可放在任意数字之间，赋予语义
const priceCents = 345_99;           // 345 元 99 分
console.log(priceCents);             // 34599

const transferFee = 15_00;           // 看起来像 15 元 00 分
console.log(transferFee);            // 1500

// 限制：只能放在数字之间，不能在开头/结尾/小数点旁/连续两个
const PI = 3.1415;
console.log(PI);

// 注意：字符串里的下划线无法被正确解析为数字
console.log(Number('230_000'));      // NaN
console.log(Number.parseInt('230_000'));  // 230：只取下划线前的部分`,

    "bigint": `// 普通数字只有 53 位用于存储，超过即不安全
console.log(2 ** 53 - 1);                 // 最大安全整数
console.log(Number.MAX_SAFE_INTEGER);     // 同上
console.log(2 ** 53 + 1);                 // 超出后精度丢失

// BigInt（ES2020）：可表示任意大的整数，末尾加 n
console.log(48572948572945723945723n);    // 字面量加 n
console.log(BigInt(485729));              // 用构造函数（适合较小数）

// 运算符照常工作，但不能与普通 Number 混用
console.log(10000n + 10000n);             // 20000n
const huge = 20289830237283728378n;
const num = 23;
console.log(huge * BigInt(num));          // 需先转成 BigInt

// 例外：比较与字符串拼接可混用
console.log(20n > 15);                    // true
console.log(20n === 20);                  // false：类型不同
console.log(huge + ' is REALLY big!!!');  // 拼接时转成字符串

// 除法会截断小数部分，返回最接近的 BigInt
console.log(10n / 3n);                     // 3n`,

    "creating-dates": `// 创建日期有四种方式，都用 new Date 构造函数
const now = new Date();                       // ① 当前日期时间
console.log(now);

const fromStr = new Date('Dec 24, 2015');     // ② 解析日期字符串
console.log(fromStr);

// ③ 传入年、月、日、时、分、秒（月份从 0 开始！）
const future = new Date(2037, 10, 19, 15, 23);// 2037-11-19 15:23
console.log(future);
console.log(new Date(2037, 10, 31));          // 自动修正为 12 月 1 日

// ④ 传入自 1970-01-01 起的毫秒数（时间戳）
console.log(new Date(0));                      // 1970-01-01
console.log(new Date(3 * 24 * 60 * 60 * 1000));// 三天后

// 日期对象的读取方法
console.log(future.getFullYear());   // 2037
console.log(future.getMonth());      // 10（零基）
console.log(future.getDate());       // 19（几号）
console.log(future.getDay());        // 星期几（0=周日）
console.log(future.toISOString());   // ISO 标准字符串
console.log(future.getTime());       // 时间戳（毫秒）
console.log(Date.now());             // 当前时间戳`,

    "operations-with-dates": `// 把日期转成数字会得到时间戳（毫秒），于是可做减法运算
const future = new Date(2037, 10, 19, 15, 23);
console.log(Number(future));         // 时间戳（毫秒）
console.log(+future);                // 同上，一元 + 转换

// 计算两个日期相差的天数：毫秒差 ÷ 一天的毫秒数
const calcDaysPassed = (date1, date2) =>
  Math.abs(date2 - date1) / (1000 * 60 * 60 * 24);

// 1000ms=1s，*60=1min，*60=1h，*24=1天
const days1 = calcDaysPassed(
  new Date(2037, 3, 14),
  new Date(2037, 3, 24)
);
console.log(days1);                  // 10（相差 10 天）

// 用 Math.round 处理含时分的情况，避免出现小数天数
console.log(Math.round(days1));      // 10`,

    "intl-dates": `// 国际化 API：Intl.DateTimeFormat 按地区格式化日期时间
const now = new Date();

// 最简单的用法：传入 locale 字符串（语言-国家）
console.log(new Intl.DateTimeFormat('en-US').format(now)); // 月/日/年
console.log(new Intl.DateTimeFormat('en-GB').format(now)); // 日/月/年
console.log(new Intl.DateTimeFormat('ar-SY').format(now)); // 阿拉伯语

// 用 options 对象自定义要显示的部分
const options = {
  hour: 'numeric',
  minute: 'numeric',
  day: 'numeric',
  month: 'long',     // long / numeric / 2-digit
  year: 'numeric',
  weekday: 'long',
};
console.log(new Intl.DateTimeFormat('en-US', options).format(now));

// 直接读取浏览器语言，自动适配用户所在地区
const locale = navigator.language;
console.log(locale);
console.log(new Intl.DateTimeFormat(locale, options).format(now));`,

    "intl-numbers": `// 国际化 API：Intl.NumberFormat 按地区格式化数字
const num = 3884764.23;

// 不同地区的千位分隔符与小数点不同
console.log(new Intl.NumberFormat('en-US').format(num)); // 3,884,764.23
console.log(new Intl.NumberFormat('de-DE').format(num)); // 3.884.764,23
console.log(new Intl.NumberFormat('ar-SY').format(num)); // 阿拉伯数字

// 用 options 指定样式：unit（单位）
const opt1 = { style: 'unit', unit: 'mile-per-hour' };
console.log(new Intl.NumberFormat('en-US', opt1).format(num));

// percent（百分比）
const opt2 = { style: 'percent' };
console.log(new Intl.NumberFormat('en-US', opt2).format(0.25)); // 25%

// currency（货币）：必须显式指定 currency，与 locale 独立
const opt3 = { style: 'currency', currency: 'EUR' };
console.log(new Intl.NumberFormat('en-US', opt3).format(num)); // €
console.log(new Intl.NumberFormat('de-DE', opt3).format(num));`,

    "timers": `// setTimeout：延迟一次性执行（这里 3 秒后送达披萨）
const ingredients = ['olives', 'spinach'];
const pizzaTimer = setTimeout(
  (ing1, ing2) => console.log(\`Here is your pizza with \${ing1} and \${ing2} 🍕\`),
  3000,            // 延迟毫秒数
  ...ingredients   // 第三个参数起会作为回调实参
);
console.log('Waiting...');   // 不会被阻塞，立即打印

// 在延迟到达前可用 clearTimeout 取消
if (ingredients.includes('spinach')) clearTimeout(pizzaTimer);

// setInterval：每隔固定时间重复执行（这里每秒打印时钟）
const clock = setInterval(function () {
  const time = new Date();
  console.log(time);
}, 1000);

// 用 clearInterval 停止周期计时器
setTimeout(() => clearInterval(clock), 5000);  // 5 秒后停止时钟`,

    "countdown-timer": `// 倒计时：用 setInterval 每秒递减，到 0 时清除并登出
const startLogOutTimer = function () {
  // tick 函数负责「显示 + 判断」，每次调用执行一次
  const tick = function () {
    // 把剩余秒数换算成「分:秒」并补零
    const min = String(Math.trunc(time / 60)).padStart(2, '0');
    const sec = String(time % 60).padStart(2, '0');
    // 显示到界面（这里用 console 代替 DOM 标签）
    console.log(\`\${min}:\${sec}\`);
    // 到 0 秒：停止计时器并登出用户
    if (time === 0) {
      clearInterval(timer);
      console.log('登出用户');
    }
    // 先显示再递减，确保 00:00 也能展示
    time--;
  };

  let time = 120;        // 初始 120 秒（两分钟）
  tick();                // 立即调用一次，避免开头延迟 1 秒
  const timer = setInterval(tick, 1000);  // 之后每秒调用
  return timer;          // 返回计时器以便外部清除/重置
};
startLogOutTimer();`,
};
