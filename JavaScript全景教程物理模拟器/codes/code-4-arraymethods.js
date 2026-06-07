/**
 * 模块四 · 数组方法与函数式数据处理 —— 参考代码（JavaScript）
 *
 * 结构：window.CODE_DATA.arraymethods[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.arraymethods.topics 的键一致。
 * 注意：本文件用模板字面量存代码，内部反引号需写成 \`，${} 需写成 \${}。
 * 代码取自 Jonas《The Complete JavaScript Course》第 11 章 Bankist 项目风格。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.arraymethods = {
    "simple-array-methods": `// 简单数组方法：slice / splice / reverse / concat / join
let arr = ['a', 'b', 'c', 'd', 'e'];

// slice 非破坏性：返回新数组，原数组不变（end 不包含）
console.log(arr.slice(2));        // ['c','d','e']
console.log(arr.slice(2, 4));     // ['c','d']
console.log(arr.slice(-1));       // ['e']（负索引从末尾取）

// splice 破坏性：会改变原数组（参数2为删除个数）
arr.splice(-1);                   // 删掉最后一个元素
console.log(arr);                 // ['a','b','c','d']
arr.splice(1, 2);                 // 从下标1删2个
console.log(arr);                 // ['a','d']

// reverse 破坏性反转；concat / join 非破坏性
const arr2 = ['j', 'i', 'h', 'g', 'f'];
console.log(arr2.reverse());      // ['f','g','h','i','j']（原数组被改）
const letters = arr.concat(arr2); // 拼接为新数组
console.log(letters.join(' - ')); // 用分隔符连成字符串`,

    "at-method": `// ES2022 新增的 at 方法
const arr = [23, 11, 64];

// 传统取值：方括号表示法
console.log(arr[0]);          // 23
// 新写法：at 方法，语义更直观
console.log(arr.at(0));       // 23

// 取最后一个元素的三种方式
console.log(arr[arr.length - 1]); // 64（传统：length-1）
console.log(arr.slice(-1)[0]);    // 64（slice 取末尾再解包）
console.log(arr.at(-1));          // 64（at 支持负索引，最简洁）
console.log(arr.at(-2));          // 11（倒数第二个）

// at 也适用于字符串
console.log('jonas'.at(0));   // 'j'
console.log('jonas'.at(-1));  // 's'`,

    "foreach": `// forEach 遍历数组（注意：无法 break / continue）
const movements = [200, 450, -400, 3000, -650, -130, 70, 1300];

// for-of 写法作对比
for (const mov of movements) {
  if (mov > 0) console.log(\`存入 \${mov}\`);
  else console.log(\`取出 \${Math.abs(mov)}\`);
}

// forEach：把回调交给高阶函数，由它在每次迭代时调用
movements.forEach(function (mov, i, arr) {
  // 回调收到三个参数：当前元素、下标、整个数组
  if (mov > 0) console.log(\`第\${i + 1}笔：存入 \${mov}\`);
  else console.log(\`第\${i + 1}笔：取出 \${Math.abs(mov)}\`);
});
// forEach 总是遍历完整个数组，无法中途跳出`,

    "foreach-map-set": `// forEach 也适用于 Map 与 Set
const currencies = new Map([
  ['USD', 'United States dollar'],
  ['EUR', 'Euro'],
  ['GBP', 'Pound sterling'],
]);

// Map 的回调收到 (值, 键, 整个map)
currencies.forEach(function (value, key, map) {
  console.log(\`\${key}: \${value}\`);
});

// Set 没有键也没有下标，所以键 = 值
const currenciesUnique = new Set(['USD', 'GBP', 'USD', 'EUR', 'EUR']);
console.log(currenciesUnique);  // {'USD','GBP','EUR'}（自动去重）
currenciesUnique.forEach(function (value, _value, set) {
  // 第二个参数无意义，用 _ 表示丢弃变量
  console.log(\`\${value}: \${value}\`);
});`,

    "creating-dom-elements": `// 用数组方法把数据渲染成 DOM（Bankist 显示流水）
const displayMovements = function (movements) {
  // 先清空容器
  containerMovements.innerHTML = '';

  movements.forEach(function (mov, i) {
    // 根据正负决定类型文案
    const type = mov > 0 ? 'deposit' : 'withdrawal';

    // 拼接每一行的 HTML 模板
    const html = \`
      <div class="movements__row">
        <div class="movements__type movements__type--\${type}">\${i + 1} \${type}</div>
        <div class="movements__value">\${mov}€</div>
      </div>\`;

    // insertAdjacentHTML 把字符串注入到容器顶部
    containerMovements.insertAdjacentHTML('afterbegin', html);
  });
};`,

    "data-transformations": `// 三大数据转换方法总览：map / filter / reduce
const arr = [1, 2, 3, 4, 5];

// map：变换每个元素 → 返回等长新数组
const doubled = arr.map(x => x * 2);
console.log(doubled);   // [2,4,6,8,10]

// filter：保留满足条件的元素 → 返回更短新数组
const big = arr.filter(x => x > 2);
console.log(big);       // [3,4,5]

// reduce：把所有元素归约成一个值（累加器像滚雪球）
const sum = arr.reduce((acc, x) => acc + x, 0);
console.log(sum);       // 15

// 三者都接受回调函数，且都不修改原数组
console.log(arr);       // [1,2,3,4,5]`,

    "map-method": `// map 方法：把每个元素映射成新值，返回新数组
const movements = [200, 450, -400, 3000, -650, -130, 70, 1300];
const euroToUsd = 1.1;

// 把欧元金额逐个换算成美元
const movementsUSD = movements.map(function (mov) {
  return mov * euroToUsd;   // 返回值进入新数组对应位置
});
console.log(movements);     // 原数组不变
console.log(movementsUSD);  // 全部 ×1.1 后的新数组

// 用箭头函数可极简为一行
const movementsUSD2 = movements.map(mov => mov * euroToUsd);

// 回调同样能拿到下标，用三元构造描述字符串
const descriptions = movements.map(
  (mov, i) => \`第\${i + 1}笔：\${mov > 0 ? '存入' : '取出'} \${Math.abs(mov)}\`
);
console.log(descriptions);`,

    "filter-method": `// filter 方法：返回回调为真的元素组成的新数组
const movements = [200, 450, -400, 3000, -650, -130, 70, 1300];

// 取出所有存款（大于 0 的元素）
const deposits = movements.filter(function (mov) {
  return mov > 0;   // 返回布尔值，true 才保留
});
console.log(deposits);   // [200,450,3000,70,1300]

// 用 for-of 实现同样效果作对比
const depositsFor = [];
for (const mov of movements) if (mov > 0) depositsFor.push(mov);
console.log(depositsFor);

// 取出所有取款（小于 0），箭头函数版
const withdrawals = movements.filter(mov => mov < 0);
console.log(withdrawals); // [-400,-650,-130]`,

    "reduce-method": `// reduce 方法：用累加器把数组归约成单个值
const movements = [200, 450, -400, 3000, -650, -130, 70, 1300];

// 求总余额：acc 是累加器，第二参 0 是初始值
const balance = movements.reduce(function (acc, cur, i) {
  console.log(\`第\${i}次迭代，累加器：\${acc}\`);
  return acc + cur;   // 返回值成为下次迭代的 acc
}, 0);
console.log(balance);   // 3840

// 箭头函数极简版
const balance2 = movements.reduce((acc, cur) => acc + cur, 0);

// reduce 也能求最大值（初始值取首元素）
const max = movements.reduce(
  (acc, mov) => (acc > mov ? acc : mov),
  movements[0]
);
console.log(max);       // 3000`,

    "method-chaining": `// 方法链：filter → map → reduce 串成数据管道
const movements = [200, 450, -400, 3000, -650, -130, 70, 1300];
const euroToUsd = 1.1;

// 取出存款 → 换算美元 → 求总和，一气呵成
const totalDepositsUSD = movements
  .filter(mov => mov > 0)             // ① 过滤出存款
  .map(mov => mov * euroToUsd)        // ② 换算成美元
  .reduce((acc, mov) => acc + mov, 0); // ③ 累加求和
console.log(totalDepositsUSD);

// 调试链条时可用第三个参数 arr 查看中间数组
const result = movements
  .filter(mov => mov > 0)
  .map((mov, i, arr) => {
    console.log(arr);   // 打印上一步 filter 的结果
    return mov * euroToUsd;
  })
  .reduce((acc, mov) => acc + mov, 0);
// 注意：reduce 返回值，其后不能再链 map/filter`,

    "find-method": `// find 方法：返回第一个满足条件的元素（不是数组）
const movements = [200, 450, -400, 3000, -650, -130, 70, 1300];

// 找出第一笔取款
const firstWithdrawal = movements.find(mov => mov < 0);
console.log(firstWithdrawal);   // -400（只返回元素本身）

// 在对象数组里按属性查找（Bankist 登录核心）
const accounts = [
  { owner: 'Jonas Schmedtmann', movements: [200, -100], pin: 1111 },
  { owner: 'Jessica Davis', movements: [5000, -400], pin: 2222 },
];

// 根据 owner 精确定位唯一账户对象
const account = accounts.find(acc => acc.owner === 'Jessica Davis');
console.log(account);   // 返回 Jessica 那个对象

// find 与 filter 区别：find 返回单个元素，filter 返回数组`,

    "findindex-method": `// findIndex 方法：返回第一个满足条件元素的下标
const accounts = [
  { owner: 'Jonas Schmedtmann', username: 'js', pin: 1111 },
  { owner: 'Jessica Davis', username: 'jd', pin: 2222 },
  { owner: 'Steven Williams', username: 'stw', pin: 3333 },
];
const currentAccount = accounts[2];

// 关闭账户：先用 findIndex 找到位置，再用 splice 删除
const index = accounts.findIndex(
  acc => acc.username === currentAccount.username
);
console.log(index);     // 2

// 用得到的下标精确删除该账户
accounts.splice(index, 1);
console.log(accounts);  // Steven 已被移除

// 与 indexOf 区别：findIndex 接受条件回调，indexOf 只比相等
console.log([1, 2, 3].indexOf(2));  // 1`,

    "findlast": `// ES2023 findLast / findLastIndex：从末尾向前查找
const movements = [200, 450, -400, 3000, -650, -130, 70, 1300];

// findLast：返回最后一个满足条件的元素
const lastWithdrawal = movements.findLast(mov => mov < 0);
console.log(lastWithdrawal);    // -130（从右往左找到的第一个负数）

// findLastIndex：返回该元素的下标
const latestLargeMovementIndex = movements.findLastIndex(
  mov => Math.abs(mov) > 1000
);
console.log(latestLargeMovementIndex);  // 7

// 常用于「最近一次」场景：距今几笔
const ago = movements.length - 1 - latestLargeMovementIndex;
console.log(\`最近一笔大额发生在 \${ago} 笔之前\`);
// 适合处理有序数据，取最新出现的记录`,

    "some-every": `// some / every：返回布尔值的存在性与全称判断
const movements = [200, 450, -400, 3000, -650, -130, 70, 1300];

// includes 只能测相等
console.log(movements.includes(-130));   // true

// some：任一元素满足条件即为 true（相当于「任意」）
const anyDeposits = movements.some(mov => mov > 0);
console.log(anyDeposits);                // true
console.log(movements.some(mov => mov > 5000));  // false

// every：所有元素都满足才为 true（相当于「全部」）
console.log(movements.every(mov => mov > 0));    // false
console.log([100, 200, 300].every(mov => mov > 0)); // true

// 回调可抽出来复用（DRY 原则）
const deposit = mov => mov > 0;
console.log(movements.filter(deposit));`,

    "flat-flatmap": `// flat / flatMap：展平嵌套数组
const arr = [[1, 2, 3], [4, 5, 6], 7, 8];
console.log(arr.flat());          // [1,2,3,4,5,6,7,8]（默认展平一层）

// 多层嵌套需指定深度
const arrDeep = [[[1, 2], 3], [4, [5, 6]], 7, 8];
console.log(arrDeep.flat());      // 仍有内层数组
console.log(arrDeep.flat(2));     // [1,2,3,4,5,6,7,8]（展两层）

const accounts = [
  { owner: 'Jonas', movements: [200, -100, 340] },
  { owner: 'Jessica', movements: [5000, -400] },
];

// map 后 flat：先取出各账户流水再合并
const overall = accounts
  .map(acc => acc.movements)
  .flat()
  .reduce((acc, mov) => acc + mov, 0);
console.log(overall);

// flatMap = map + flat(1)，性能更好（只能展一层）
const overall2 = accounts
  .flatMap(acc => acc.movements)
  .reduce((acc, mov) => acc + mov, 0);
console.log(overall2);`,

    "sorting-arrays": `// 数组排序 sort（破坏性，会改变原数组）
const owners = ['Jonas', 'Zach', 'Adam', 'Martha'];
console.log(owners.sort());   // 字符串按字母升序

// 数字直接 sort 会按字符串排，结果不对
const movements = [200, 450, -400, 3000, -650, -130, 70, 1300];

// 传比较函数：返回 <0 保持 a,b；返回 >0 交换为 b,a
// 升序：a - b
movements.sort((a, b) => {
  if (a > b) return 1;    // a 大 → 交换
  if (a < b) return -1;   // a 小 → 保持
});
console.log(movements);   // 升序

// 简化：数字升序直接 a - b，降序 b - a
movements.sort((a, b) => a - b);
console.log(movements);   // 升序
movements.sort((a, b) => b - a);
console.log(movements);   // 降序`,

    "grouping-arrays": `// ES2024 数组分组 Object.groupBy（注意：不是数组方法）
const movements = [200, 450, -400, 3000, -650, -130, 70, 1300];

// 按存款/取款分组，回调返回的字符串即为分组键
const grouped = Object.groupBy(movements, movement =>
  movement > 0 ? 'deposits' : 'withdrawals'
);
console.log(grouped);   // { deposits:[...], withdrawals:[...] }

const accounts = [
  { owner: 'Jonas', type: 'premium', movements: [1, 2, 3, 4, 5, 6, 7, 8] },
  { owner: 'Jessica', type: 'standard', movements: [1, 2, 3, 4] },
  { owner: 'Steven', type: 'premium', movements: [1] },
];

// 按多档活跃度分组
const byActivity = Object.groupBy(accounts, acc => {
  const n = acc.movements.length;
  return n >= 8 ? 'very active' : n >= 4 ? 'active' : 'moderate';
});

// 直接解构对象属性作为分组键（最常用）
const byType = Object.groupBy(accounts, ({ type }) => type);
console.log(byType);`,

    "creating-filling-arrays": `// 程序化创建与填充数组
// Array(n) 只传一个数 → 生成 n 个空位（陷阱！）
const x = new Array(7);
console.log(x);           // [空 ×7]，map 对它无效

// fill：用值填充（破坏性），可指定起止下标
x.fill(1);
console.log(x);           // [1,1,1,1,1,1,1]
const arr = [1, 2, 3, 4, 5];
arr.fill(23, 1, 3);       // 下标1到3（不含3）填 23
console.log(arr);         // [1,23,23,4,5]

// Array.from：传 {length} + 映射回调，最干净
const ones = Array.from({ length: 7 }, () => 1);
console.log(ones);        // 七个 1
const seq = Array.from({ length: 7 }, (_, i) => i + 1);
console.log(seq);         // [1,2,3,4,5,6,7]（_ 表示丢弃当前值）

// Array.from 还能把类数组（NodeList）转成真数组
// const movs = Array.from(document.querySelectorAll('.movements__value'));`,

    "non-destructive-methods": `// ES2023 非破坏性方法：返回新数组，原数组不变
const movements = [200, 450, -400, 3000, -650, -130, 70, 1300];

// 旧的 reverse 会改原数组；toReversed 不会
const reversed = movements.toReversed();
console.log(reversed);    // 反转后的新数组
console.log(movements);   // 原数组保持不变

// toSorted 对应 sort，toSpliced 对应 splice
const sorted = movements.toSorted((a, b) => a - b);
console.log(sorted);      // 升序新数组，原数组不动

// with(index, value)：替换某位置，返回新数组
// 旧写法直接赋值会改原数组：movements[1] = 2000;
const newMovements = movements.with(1, 2000);
console.log(newMovements); // 下标1变为 2000 的新数组
console.log(movements);    // 原数组下标1仍是 450`,

    "array-method-choice": `// 数组方法选型：先问「我到底想要什么？」
const movements = [200, 450, -400, 3000, -650, -130, 70, 1300];

// 想要等长的新数组（变换）→ map
const usd = movements.map(mov => mov * 1.1);

// 想要更短的新数组（过滤）→ filter
const deposits = movements.filter(mov => mov > 0);

// 想归约成单个值（求和/最值/计数）→ reduce
const balance = movements.reduce((acc, mov) => acc + mov, 0);

// 想要单个元素 → find；想要下标 → findIndex
const firstNeg = movements.find(mov => mov < 0);

// 想要布尔判断（是否包含/任一/全部）→ includes / some / every
const hasDeposit = movements.some(mov => mov > 0);

// 只是遍历做副作用、不要返回值 → forEach
movements.forEach(mov => console.log(mov));`
};
