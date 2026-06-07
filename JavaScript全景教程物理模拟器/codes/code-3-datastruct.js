/**
 * 模块三 · 数组·对象·现代操作符 —— 参考代码（JavaScript）
 *
 * 结构：window.CODE_DATA.datastruct[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.datastruct.topics 的键一致。
 * 课程来源：Jonas《The Complete JavaScript Course》第 03 章与第 09 章字幕。
 * 注意：本文件用模板字面量存代码，内部反引号需写成 \`，${} 需写成 \${}。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.datastruct = {
    "array-intro": `// 数组：有序集合，用方括号字面量创建（最常用）
const friends = ['Michael', 'Steven', 'Peter'];
console.log(friends);

// 另一种方式：用 Array() 构造函数创建
const years = new Array(1991, 1984, 2008, 2020);

// 下标从 0 开始访问；length 取元素个数
console.log(friends[0]);                    // Michael
console.log(friends[2]);                    // Peter
console.log(friends.length);                // 3
console.log(friends[friends.length - 1]);   // 最后一个 Peter

// 数组可变（即使用 const 声明）：修改单个元素
friends[2] = 'Jay';
console.log(friends);                       // ['Michael','Steven','Jay']`,

    "array-basic-ops": `const friends = ['Michael', 'Steven', 'Peter'];

// push：在末尾添加元素，返回新长度
const newLength = friends.push('Jay');
console.log(friends, newLength);            // 长度 4

// unshift：在开头添加元素
friends.unshift('John');
console.log(friends);                       // ['John','Michael',...]

// pop：删除并返回最后一个元素
const popped = friends.pop();
console.log(popped);                        // 'Jay'

// shift：删除并返回第一个元素
friends.shift();                            // 删除 'John'

// indexOf 查下标；includes 用严格相等判断是否存在
console.log(friends.indexOf('Steven'));     // 1
console.log(friends.includes('Steven'));    // true
console.log(friends.includes('Bob'));       // false`,

    "object-intro": `// 对象：用花括号定义键值对集合，按名字（键）访问
const jonas = {
  firstName: 'Jonas',
  lastName: 'Schmedtmann',
  age: 2037 - 1991,                          // 值可以是任意表达式
  job: 'teacher',
  friends: ['Michael', 'Peter', 'Steven'],   // 值可以是数组
};
console.log(jonas);

// 每个键也叫属性（property），这里共有 5 个属性
// 对象用于无序的结构化数据，按名字而非顺序检索
console.log(jonas.firstName);                // Jonas`,

    "dot-vs-bracket": `const jonas = {
  firstName: 'Jonas',
  lastName: 'Schmedtmann',
  age: 46,
  job: 'teacher',
};

// 点表示法：直接写固定的属性名
console.log(jonas.lastName);                 // Schmedtmann

// 方括号表示法：里面可放任意表达式（计算属性名）
console.log(jonas['lastName']);              // Schmedtmann
const nameKey = 'Name';
console.log(jonas['first' + nameKey]);       // jonas['firstName']

// 访问不存在的属性得到 undefined
console.log(jonas.location);                 // undefined

// 用点 / 方括号都能新增属性
jonas.location = 'Portugal';
jonas['twitter'] = '@jonasschmedtman';`,

    "object-methods": `const jonas = {
  firstName: 'Jonas',
  birthYear: 1991,
  hasDriversLicense: true,

  // 值为函数的属性即「方法」；用 this 引用所属对象
  calcAge: function () {
    this.age = 2037 - this.birthYear;
    return this.age;
  },

  getSummary: function () {
    return \`\${this.firstName} 今年 \${this.calcAge()} 岁，\` +
      \`\${this.hasDriversLicense ? '有' : '没有'}驾照。\`;
  },
};

console.log(jonas.calcAge());                // 46，this 指向 jonas
console.log(jonas.getSummary());`,

    "for-loop": `// for 循环有三部分：① 初始计数器 ② 条件 ③ 更新计数器
// 只要条件为真就反复执行代码块
for (let rep = 1; rep <= 10; rep++) {
  console.log(\`举重第 \${rep} 次 🏋️\`);
}

// 计数器 rep 从 1 开始，每轮 +1
// 当 rep 变成 11 时条件 rep <= 10 为假，循环停止
// 因此这段代码恰好执行 10 次
console.log('循环结束');`,

    "looping-arrays-break": `const jonasArray = ['Jonas', 'Schmedtmann', 46, 'teacher', ['Michael', 'Peter'], true];
const types = [];

// 用 for 遍历数组：计数器从 0 到 length-1
for (let i = 0; i < jonasArray.length; i++) {
  // continue：跳过本次迭代，只打印字符串
  if (typeof jonasArray[i] !== 'string') continue;
  console.log(jonasArray[i], typeof jonasArray[i]);
  types.push(typeof jonasArray[i]);
}

// break：遇到第一个数字就彻底终止整个循环
for (let i = 0; i < jonasArray.length; i++) {
  if (typeof jonasArray[i] === 'number') break;
  console.log(jonasArray[i]);
}`,

    "looping-backwards-nested": `const jonas = ['Jonas', 'Schmedtmann', 46, 'teacher', ['Michael', 'Peter']];

// 反向循环：从 length-1 递减到 0
for (let i = jonas.length - 1; i >= 0; i--) {
  console.log(i, jonas[i]);
}

// 循环嵌套：外层 3 组动作，内层每组重复 5 次
for (let exercise = 1; exercise < 4; exercise++) {
  console.log(\`---- 开始第 \${exercise} 组动作 ----\`);
  for (let rep = 1; rep < 6; rep++) {
    console.log(\`动作 \${exercise}：举重第 \${rep} 次 🏋️\`);
  }
}`,

    "while-loop": `// while 循环：只指定条件，适合次数未知的场景
let rep = 1;
while (rep <= 10) {
  console.log(\`举重第 \${rep} 次 🏋️\`);
  rep++;
}

// 经典例子：掷骰子直到出现 6（事先不知道要掷几次）
let dice = Math.trunc(Math.random() * 6) + 1;
while (dice !== 6) {
  console.log(\`你掷出了 \${dice}\`);
  dice = Math.trunc(Math.random() * 6) + 1;
  if (dice === 6) console.log('循环即将结束');
}`,

    "array-destructuring": `const arr = [2, 3, 4];

// 数组解构：按位置把元素拆进独立变量
const [x, y, z] = arr;
console.log(x, y, z);                        // 2 3 4

// 跳过元素：中间留空
const [first, , third] = ['Italian', 'Pizzeria', 'Vegetarian'];
console.log(first, third);                   // Italian Vegetarian

// 交换变量：无需临时变量
let [main, secondary] = ['Italian', 'Vegetarian'];
[main, secondary] = [secondary, main];
console.log(main, secondary);                // Vegetarian Italian

// 嵌套解构 + 默认值
const [p = 1, q = 1, r = 1] = [8, 9];
console.log(p, q, r);                        // 8 9 1`,

    "object-destructuring": `const restaurant = {
  name: 'Classico Italiano',
  categories: ['Italian', 'Pizzeria'],
  openingHours: { fri: { open: 11, close: 23 } },
};

// 对象解构：用花括号按键名提取
const { name, categories } = restaurant;
console.log(name, categories);

// 重命名 + 默认值
const { name: restaurantName, menu = [] } = restaurant;
console.log(restaurantName, menu);           // Classico Italiano []

// 嵌套解构：取出 fri 里的 open / close
const { fri: { open: o, close: c } } = restaurant.openingHours;
console.log(o, c);                           // 11 23`,

    "spread-operator": `const arr = [7, 8, 9];

// 展开运算符 ...：把数组展开成独立元素
const newArr = [1, 2, ...arr];
console.log(newArr);                         // [1,2,7,8,9]
console.log(...newArr);                      // 1 2 7 8 9

// 复制数组（浅拷贝）
const arrCopy = [...arr];

// 合并两个数组
const menu = [...['Pizza'], ...['Bread', 'Salad']];

// 字符串也是可迭代对象，可被展开
const letters = [...'Jonas'];
console.log(letters);                        // ['J','o','n','a','s']

// 自 ES2018 起对象也能展开（复制 / 合并）
const newRestaurant = { foundedIn: 1998, ...{ name: 'Classico' } };
console.log(newRestaurant);`,

    "rest-pattern": `// Rest 模式：出现在赋值左侧，把剩余元素打包成数组
const [a, b, ...others] = [1, 2, 3, 4, 5];
console.log(a, b, others);                   // 1 2 [3,4,5]

// 对象的 Rest：把剩余属性收集成新对象
const { sat, ...weekdays } = { thu: 1, fri: 2, sat: 3 };
console.log(weekdays);                       // { thu:1, fri:2 }

// Rest 参数：把任意数量实参收集成数组
const add = function (...numbers) {
  let sum = 0;
  for (let i = 0; i < numbers.length; i++) sum += numbers[i];
  return sum;
};
console.log(add(2, 3));                      // 5
console.log(add(5, 3, 7, 2));                // 17
const x = [23, 5, 7];
console.log(add(...x));                      // 展开后再被 Rest 收集 = 35`,

    "short-circuiting": `// || 短路：返回第一个真值；都为假则返回最后一个
console.log(3 || 'Jonas');                   // 3
console.log('' || 'Jonas');                  // Jonas
console.log(undefined || null);              // null
console.log(undefined || 0 || '' || 'Hello'); // Hello

// 用 || 设默认值（但 0 会被当成假值，有坑）
const restaurant = { numGuests: 0 };
const guests = restaurant.numGuests || 10;
console.log(guests);                         // 10（其实应为 0）

// && 短路：返回第一个假值；都为真则返回最后一个
console.log(0 && 'Jonas');                   // 0
console.log(7 && 'Jonas');                   // Jonas

// 用 && 在存在时才执行
restaurant.orderPizza && restaurant.orderPizza('mushrooms');`,

    "nullish-coalescing": `const restaurant = { numGuests: 0 };

// || 的问题：0 是假值，会错误地取默认值
const guests = restaurant.numGuests || 10;
console.log(guests);                         // 10（不是我们想要的）

// ?? 空值合并：只有 null / undefined 才取右侧
// 0 与空串被视为有效值
const guestsCorrect = restaurant.numGuests ?? 10;
console.log(guestsCorrect);                  // 0 ✓

// 当属性真的不存在（undefined）时才用默认值
const waiters = restaurant.numWaiters ?? 5;
console.log(waiters);                        // 5`,

    "logical-assignment": `const rest1 = { name: 'Capri', numGuests: 0 };
const rest2 = { name: 'La Piazza', owner: 'Giovanni' };

// ||= 逻辑或赋值：当前为假值时才赋值（0 会被覆盖，有坑）
rest1.numGuests ||= 10;                      // 0 被错误改成 10
rest2.numGuests ||= 10;                      // undefined -> 10

// ??= 逻辑空值赋值：仅 null/undefined 时赋值（推荐）
rest1.numGuests ??= 10;                      // 0 保持不变
rest2.numGuests ??= 10;                      // undefined -> 10

// &&= 逻辑与赋值：当前为真值时才赋值
rest2.owner &&= 'ANONYMOUS';                 // Giovanni -> ANONYMOUS
console.log(rest1, rest2);`,

    "for-of": `const menu = ['Focaccia', 'Pasta', 'Pizza', 'Risotto'];

// for-of：直接遍历可迭代对象的每个值
for (const item of menu) console.log(item);

// 仍可使用 continue 与 break
for (const item of menu) {
  if (item === 'Pizza') break;
  console.log(item);
}

// 需要下标时用 entries()，并用解构取出 [下标, 元素]
for (const [i, el] of menu.entries()) {
  console.log(\`\${i + 1}: \${el}\`);
}`,

    "enhanced-object-literals": `const openingHours = {
  thu: { open: 12, close: 22 },
  fri: { open: 11, close: 23 },
};

const weekdays = ['mon', 'tue', 'wed', 'thu', 'fri'];

const restaurant = {
  name: 'Classico Italiano',

  // ① 属性简写：变量名即属性名
  openingHours,

  // ② 方法简写：省略 function 关键字
  order(starterIndex, mainIndex) {
    return [starterIndex, mainIndex];
  },

  // ③ 计算属性名：方括号内的表达式作为键
  [\`day-\${weekdays[3]}\`]: 'Thursday',
};
console.log(restaurant.openingHours, restaurant['day-thu']);`,

    "optional-chaining": `const restaurant = {
  name: 'Classico',
  openingHours: { fri: { open: 11, close: 23 } },
  order(s, m) { return [s, m]; },
};

// 可选链 ?.：属性不存在时立即返回 undefined，不报错
console.log(restaurant.openingHours.mon?.open);    // undefined
console.log(restaurant.openingHours?.fri?.open);   // 11

// 配合空值合并设默认值
const open = restaurant.openingHours.mon?.open ?? '休息';
console.log(open);                                 // 休息

// 方法调用前先检查方法是否存在
console.log(restaurant.order?.(0, 1) ?? '方法不存在');      // [0,1]
console.log(restaurant.orderRisotto?.(0) ?? '方法不存在');`,

    "looping-objects": `const openingHours = {
  thu: { open: 12, close: 22 },
  fri: { open: 11, close: 23 },
  sat: { open: 0, close: 24 },
};

// Object.keys：遍历属性名（键）
const properties = Object.keys(openingHours);
console.log(\`本店一周营业 \${properties.length} 天\`);

// Object.values：遍历属性值
for (const v of Object.values(openingHours)) console.log(v);

// Object.entries：同时取键和值，并解构
for (const [day, { open, close }] of Object.entries(openingHours)) {
  console.log(\`\${day} 营业：\${open} 点到 \${close} 点\`);
}`,

    "sets": `// Set：唯一值的集合，传入可迭代对象创建，自动去重
const ordersSet = new Set(['Pasta', 'Pizza', 'Pizza', 'Risotto', 'Pasta']);
console.log(ordersSet);                      // {'Pasta','Pizza','Risotto'}

console.log(ordersSet.size);                 // 3（注意是 size 不是 length）
console.log(ordersSet.has('Pizza'));         // true
ordersSet.add('Garlic Bread');               // 添加元素
ordersSet.delete('Risotto');                 // 删除元素

// 遍历 Set
for (const order of ordersSet) console.log(order);

// 最常见用途：数组去重
const staff = ['Waiter', 'Chef', 'Waiter', 'Manager', 'Chef'];
const staffUnique = [...new Set(staff)];
console.log(staffUnique);                    // ['Waiter','Chef','Manager']`,

    "set-operations": `const italian = new Set(['pasta', 'gnocchi', 'tomatoes', 'olive oil', 'garlic', 'basil']);
const mexican = new Set(['tortillas', 'beans', 'rice', 'tomatoes', 'avocado', 'garlic']);

// 交集 intersection：两个集合都有的元素
const common = italian.intersection(mexican);
console.log([...common]);                    // ['tomatoes','garlic']

// 并集 union：两集合所有元素（去重）
const fusion = italian.union(mexican);
console.log(fusion.size);

// 差集 difference：在前者但不在后者
const onlyItalian = italian.difference(mexican);
console.log([...onlyItalian]);               // ['pasta','gnocchi','olive oil','basil']

// 对称差 / 是否不相交
console.log(italian.symmetricDifference(mexican).size);
console.log(italian.isDisjointFrom(mexican)); // false`,

    "maps-fundamentals": `// Map：键可以是任意类型的键值映射
const rest = new Map();

// set 返回更新后的 map，可链式调用
rest.set('name', 'Classico Italiano');
rest.set(1, 'Firenze, Italy').set(2, 'Lisbon, Portugal');
rest.set('open', 11).set('close', 23)
    .set(true, 'We are open').set(false, 'We are closed');

// get 按键读取；键的数据类型必须一致
console.log(rest.get('name'));               // Classico Italiano
console.log(rest.get(1));                    // Firenze, Italy

// 用布尔值作键的巧妙用法
const time = 21;
console.log(rest.get(time > rest.get('open') && time < rest.get('close')));

console.log(rest.has('open'));               // true
rest.delete(2);
console.log(rest.size);`,

    "maps-iteration": `// 直接用「数组的数组」创建 Map（无需逐个 set）
const question = new Map([
  ['question', '最好的编程语言？'],
  [1, 'C'],
  [2, 'Java'],
  [3, 'JavaScript'],
  ['correct', 3],
  [true, '答对了 🎉'],
  [false, '再试一次'],
]);

// 对象转 Map：Object.entries 的结构正好匹配
const hours = new Map(Object.entries({ open: 11, close: 23 }));
console.log(hours.get('open'));              // 11

// 遍历 Map：每项是 [键, 值]，可解构
for (const [key, value] of question) {
  if (typeof key === 'number') console.log(\`答案 \${key}: \${value}\`);
}

// Map 转回数组
console.log([...question]);`,

    "data-structure-choice": `// 四种内置数据结构的选型：先看是否需要「键值对」
// 1) 简单值列表 → 数组 或 Set
const tasks = ['code', 'eat', 'sleep'];          // 有序、可重复 → 数组
const uniqueTags = new Set(['js', 'css', 'js']); // 仅需唯一值 → Set

// 2) 键值对（用键描述值）→ 对象 或 Map
const user = { name: 'Jonas', job: 'teacher' };      // 易写易取、可含方法 → 对象
const meta = new Map([['count', 3], [true, 'on']]);  // 任意类型键 → Map

// Web API 返回的 JSON 常是「对象的数组」
const recipes = [
  { title: 'Pizza', publisher: 'Jonas' },
  { title: 'Pasta', publisher: 'Maria' },
];
console.log(recipes.length, uniqueTags.size, meta.get(true));`,

    "working-with-strings": `const airline = 'TAP Air Portugal';
const plane = 'A320';

// 索引取字符 与 length
console.log(plane[0], airline.length);              // A 16

// indexOf / slice 截取子串（非破坏性，返回新串）
console.log(airline.indexOf('r'));                  // 6
console.log(airline.slice(4));                      // Air Portugal
console.log(airline.slice(0, airline.indexOf(' '))); // TAP

// 大小写转换
console.log(airline.toUpperCase(), 'jonas'.toUpperCase());

// trim 去空白、replace 替换、split / join 拆分与拼接
console.log('  hello@jonas.io \\n'.trim());
console.log('288,97£'.replace('£', '$').replace(',', '.'));
console.log('a+very+nice+string'.split('+'));
console.log(['Mr.', 'Jonas'].join(' '));

// includes/startsWith 返回布尔；padStart 补齐
console.log(plane.startsWith('A'), plane.includes('320'));
console.log('4321'.padStart(8, '*'));               // ****4321`,
};
