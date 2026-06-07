/**
 * 模块二 · 函数与作用域 —— 参考代码（JavaScript）
 *
 * 课程来源：Jonas《The Complete JavaScript Course》第 03 章（函数基础）与第 10 章（函数进阶）。
 * 结构：window.CODE_DATA.functions[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.functions.topics 的键一致（14 个）。
 * 注意：本文件用模板字面量存代码，内部反引号需写成 \`，${} 需写成 \${}。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.functions = {
    "function-basics": `// 函数：把可复用逻辑封装起来，接收参数、返回值，用括号调用
// 像一台机器：输入 → 加工（函数体）→ 输出
function fruitProcessor(apples, oranges) {
  // apples、oranges 是参数（占位符），调用时被实参填充
  const juice = \`Juice with \${apples} apples and \${oranges} oranges.\`;
  return juice;            // 用 return 把结果带出函数
}

// 调用（invoke / call / run）函数：用函数名加括号，传入实参
const appleJuice = fruitProcessor(5, 0);   // apples=5, oranges=0
console.log(appleJuice);                   // Juice with 5 apples and 0 oranges.

// 同一个函数可用不同实参反复复用，得到不同输出
const appleOrangeJuice = fruitProcessor(2, 4);
console.log(appleOrangeJuice);             // Juice with 2 apples and 4 oranges.`,

    "declaration-vs-expression": `// 1) 函数声明：用 function 关键字声明，会被提升（可先用后定义）
console.log(calcAge1(1991));        // 46 —— 声明在下方，仍可先调用

function calcAge1(birthYear) {
  return 2037 - birthYear;          // 当前年份减去出生年份
}

// 2) 函数表达式：把匿名函数存进变量，不会提升
const calcAge2 = function (birthYear) {
  return 2037 - birthYear;
};
const age2 = calcAge2(1991);
console.log(age2);                  // 46

// 表达式不能在定义前调用，否则报错：
// console.log(calcAge2(1991));     // ❌ Cannot access 'calcAge2' before initialization
// 函数本质是值，所以才能存进变量里`,

    "arrow-functions": `// 箭头函数：函数表达式的简洁写法，单表达式可隐式返回
// 一个参数 + 单行返回：省略括号、花括号与 return
const calcAge3 = birthYear => 2037 - birthYear;
console.log(calcAge3(1991));        // 46（自动返回）

// 多行函数体：需要花括号，且必须显式 return
const yearsUntilRetirement = (birthYear, firstName) => {
  const age = 2037 - birthYear;     // 先算年龄
  const retirement = 65 - age;      // 退休年龄 65 减去当前年龄
  return \`\${firstName} retires in \${retirement} years\`;
};
console.log(yearsUntilRetirement(1991, 'Jonas'));  // Jonas retires in 19 years
console.log(yearsUntilRetirement(1980, 'Bob'));    // Bob retires in 8 years
// 注意：箭头函数没有自己的 this（后续章节详解）`,

    "functions-calling-functions": `// 一个函数内部调用另一个函数，组合出复杂逻辑（DRY 原则）
// 先定义"切水果"这台小机器：把一个水果切成 4 块
function cutFruitPieces(fruit) {
  return fruit * 4;                 // 2 个苹果 → 8 块
}

// fruitProcessor 内部调用 cutFruitPieces 完成切块
function fruitProcessor(apples, oranges) {
  const applePieces = cutFruitPieces(apples);    // 调用其他函数
  const orangePieces = cutFruitPieces(oranges);  // 再调用一次
  const juice = \`Juice with \${applePieces} pieces of apple and \${orangePieces} pieces of orange.\`;
  return juice;
}

// 调用 fruitProcessor 会触发它内部对 cutFruitPieces 的两次调用
console.log(fruitProcessor(2, 3));  // 8 pieces of apple / 12 pieces of orange
// 好处：切法变了只需改 cutFruitPieces 一处`,

    "default-parameters": `// 默认参数（ES6）：形参可设默认值，未传或传 undefined 时生效
const bookings = [];

const createBooking = function (
  flightNum,
  numPassengers = 1,                // 默认 1 位乘客
  price = 199 * numPassengers       // 默认值可引用前面的参数
) {
  // 增强对象字面量：属性名简写
  const booking = { flightNum, numPassengers, price };
  console.log(booking);
  bookings.push(booking);
};

createBooking('LH123');             // 用默认值：1 位，199
createBooking('LH123', 2, 800);     // 覆盖默认值
createBooking('LH123', 5);          // price 按 5 人动态计算 = 995
createBooking('LH123', undefined, 1000);  // 传 undefined 跳过该参数，用默认 1`,

    "value-vs-reference": `// 值传递 vs 引用传递：原始值拷贝值，对象拷贝引用
const flight = 'LH234';             // 原始类型（字符串）
const jonas = {                     // 引用类型（对象）
  name: 'Jonas Schmedtmann',
  passport: 24739479284,
};

const checkIn = function (flightNum, passenger) {
  flightNum = 'LH999';              // 修改的是副本，不影响外部 flight
  passenger.name = 'Mr. ' + passenger.name;  // 修改的是同一个对象
};

checkIn(flight, jonas);
console.log(flight);                // LH234 —— 原始值未变（按值拷贝）
console.log(jonas);                 // name 变成 Mr. Jonas（对象被改）
// JS 只有按值传递：对象传入的"值"是指向堆里对象的引用地址`,

    "first-class-hof": `// 一等函数：函数被当作值，可存变量、作属性、传参、被返回
const add = (a, b) => a + b;        // 函数存进变量
const counter = {
  value: 23,
  inc: function () { this.value++; }  // 函数作为对象的属性（方法）
};

// 高阶函数 1：接收另一个函数作为参数（回调）
const greet = () => console.log('Hey!');
// addEventListener 是高阶函数，greet 是被传入的回调
// btn.addEventListener('click', greet);

// 高阶函数 2：返回一个新函数
const count = function () {
  let counter = 0;
  return function () { counter++; };  // 返回函数
};
console.log(add(2, 5));             // 7
console.log(typeof add);            // 'function'（函数其实是对象）`,

    "functions-accepting-callbacks": `// 接收回调的函数：把函数作为参数传入，由高阶函数在合适时机调用
// 两个低层级的字符串转换函数
const oneWord = function (str) {
  return str.replace(/ /g, '').toLowerCase();   // 去空格并转小写
};
const upperFirstWord = function (str) {
  const [first, ...others] = str.split(' ');    // 解构出首词与其余词
  return [first.toUpperCase(), ...others].join(' ');
};

// 高阶函数：第二个参数 fn 是回调，由 transformer 负责调用
const transformer = function (str, fn) {
  console.log(\`Transformed: \${fn(str)}\`);       // 在这里调用回调
  console.log(\`Transformed by: \${fn.name}\`);    // 函数也有 name 属性
};

transformer('JavaScript is the best!', upperFirstWord);  // 传入回调本身
transformer('JavaScript is the best!', oneWord);
// 回调让我们把"怎么转换"的细节抽象出去（abstraction）`,

    "functions-returning-functions": `// 返回函数的函数：函数工厂，是闭包的基础
const greet = function (greeting) {
  // 返回一个新函数，它能记住外层的 greeting
  return function (name) {
    console.log(\`\${greeting} \${name}\`);
  };
};

// greet('Hey') 返回的是一个函数，存进 greeterHey
const greeterHey = greet('Hey');
greeterHey('Jonas');                // Hey Jonas
greeterHey('Steven');               // Hey Steven

// 也可以一步到位：连续两次调用
greet('Hello')('Jonas');            // Hello Jonas

// 全箭头函数写法（一个箭头函数返回另一个箭头函数）
const greetArrow = greeting => name => console.log(\`\${greeting} \${name}\`);
greetArrow('Hi')('Jonas');          // Hi Jonas`,

    "call-apply": `// call 与 apply：手动设置函数调用时的 this
const lufthansa = {
  airline: 'Lufthansa',
  iataCode: 'LH',
  bookings: [],
  book(flightNum, name) {           // 方法：this 指向调用它的对象
    console.log(\`\${name} booked a seat on \${this.airline} flight \${this.iataCode}\${flightNum}\`);
    this.bookings.push({ flight: \`\${this.iataCode}\${flightNum}\`, name });
  },
};
lufthansa.book(239, 'Jonas');       // this = lufthansa

const eurowings = { airline: 'Eurowings', iataCode: 'EW', bookings: [] };
const book = lufthansa.book;        // 取出方法，变成普通函数，this 丢失

// call：第一个参数指定 this，其余逐个传参
book.call(eurowings, 23, 'Sarah Williams');   // this = eurowings
// apply：参数以数组传入（现代多用 call + 展开运算符代替）
const flightData = [583, 'George Cooper'];
book.apply(eurowings, flightData);
book.call(eurowings, ...flightData);           // 等价写法`,

    "bind": `// bind：返回一个 this 被永久绑定的新函数（不立即调用）
const lufthansa = {
  airline: 'Lufthansa', iataCode: 'LH', bookings: [],
  book(flightNum, name) {
    console.log(\`\${name} booked on \${this.airline} \${this.iataCode}\${flightNum}\`);
  },
};
const eurowings = { airline: 'Eurowings', iataCode: 'EW', bookings: [] };

// bind 把 this 固定为 eurowings，返回新函数
const bookEW = lufthansa.book.bind(eurowings);
bookEW(23, 'Steven Williams');      // 像普通函数一样调用，this 已绑定

// 偏函数（partial application）：预设部分参数
const bookEW23 = lufthansa.book.bind(eurowings, 23);  // 预设航班号 23
bookEW23('Jonas');                  // 只需再传姓名

// 不关心 this 时用 null 占位，只为预设参数
const addTax = (rate, value) => value + value * rate;
const addVAT = addTax.bind(null, 0.23);   // 预设税率 23%
console.log(addVAT(100));           // 123`,

    "iife": `// IIFE：立即调用函数表达式 —— 定义后立刻执行一次，创建私有作用域
// 用括号把函数包成表达式，紧跟 () 立即调用
(function () {
  console.log('This will never run again');
  const isPrivate = 23;             // 被封装在函数作用域内，外部无法访问
})();

// 箭头函数版 IIFE
(() => console.log('This will ALSO never run again'))();

// 外部访问内部变量会报错（数据私有 / 封装）
// console.log(isPrivate);          // ❌ ReferenceError

// 现代 JS：若只为创建私有作用域，用块级作用域 + let/const 即可
{
  const isPrivate = 23;             // 块级作用域，外部访问不到
  var notPrivate = 46;              // var 无视块，会泄漏到外部
}
console.log(notPrivate);            // 46（var 泄漏）`,

    "closures": `// 闭包：函数记住其"出生地"的变量环境，即使外层函数已返回
const secureBooking = function () {
  let passengerCount = 0;           // 私有变量，外部无法直接访问

  // 返回的内层函数"closes over"了 passengerCount
  return function () {
    passengerCount++;               // 仍能读写外层变量
    console.log(\`\${passengerCount} passengers\`);
  };
};

// secureBooking 执行完后其执行上下文已出栈，但变量环境被闭包保留
const booker = secureBooking();

booker();                           // 1 passengers
booker();                           // 2 passengers
booker();                           // 3 passengers

// booker 背着一个"背包"：装着出生时的 passengerCount
console.dir(booker);                // [[Scopes]] 里能看到闭包变量`,

    "more-closures": `// 更多闭包示例 1：重新赋值函数也会产生闭包
let f;
const g = function () {
  const a = 23;
  f = function () { console.log(a * 2); };  // f 闭包捕获 g 里的 a
};
g();
f();                                // 46 —— g 已返回，a 仍可访问

// 示例 2：定时器回调闭包
const boardPassengers = function (n, wait) {
  const perGroup = n / 3;           // 局部变量
  setTimeout(function () {
    // 回调在 wait 秒后执行，仍记得 n 与 perGroup（闭包）
    console.log(\`We are now boarding all \${n} passengers\`);
    console.log(\`There are 3 groups, each with \${perGroup} passengers\`);
  }, wait * 1000);
  console.log(\`Will start boarding in \${wait} seconds\`);
};
boardPassengers(180, 3);            // 3 秒后才打印登机信息`,
};
