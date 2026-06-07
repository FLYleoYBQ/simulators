/**
 * 模块七 · 运行机制（引擎·执行上下文·作用域·提升·this·内存） —— 参考代码（JavaScript）
 *
 * 结构：window.CODE_DATA.engine[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.engine.topics 的键一致。
 * 注意：本文件用模板字面量存代码，内部反引号需写成 \`，${} 需写成 \${}。
 * 代码取自 Jonas《The Complete JavaScript Course》第 08 章（TXT/08）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.engine = {
    "js-high-level": `// JS 高层概览：JS 是一门多特性的高级语言
// 1) 高级 + 垃圾回收：内存自动分配与释放，无需手动管理
let age = 23;                 // 不必声明类型，引擎自动管理内存

// 2) 动态类型：变量类型在运行时才确定，可随重新赋值改变
age = 'twenty-three';         // 同一变量可从 Number 变为 String
console.log(typeof age);      // 'string'

// 3) 一等函数：函数是值，可赋给变量、当参数传递
const greet = () => console.log('Hello');
[greet].forEach(fn => fn());  // 函数被当作普通值传递

// 4) 单线程 + 非阻塞事件循环：耗时任务交给后台，回调稍后执行
setTimeout(() => console.log('后台任务完成'), 0);
console.log('主线程先继续往下执行'); // 同步代码先输出`,

    "engine-runtime": `// JS 引擎：把源代码变成可执行的机器码并运行
// 引擎两大组件：调用栈（执行代码）+ 堆（存放对象）

// 1) 解析（parse）：读代码 → 生成抽象语法树 AST
const x = 23;   // 被拆成 const / x / 23 等有意义的片段存入 AST

// 2) 编译（JIT）：把 AST 即时编译成机器码并立即执行
function add(a, b) { return a + b; }
console.log(add(2, 3)); // 在调用栈中执行，结果 5

// 3) 运行时 runtime = 引擎 + Web API + 回调队列 + 事件循环
//    Web API：DOM、定时器、console 等并非语言本身
document.addEventListener('click', () => console.log('点击回调'));
//    事件触发后回调先进回调队列，待栈空时由事件循环送入栈执行`,

    "execution-context": `// 执行上下文与调用栈：代码到底如何被执行
// 顶层代码先在“全局执行上下文”中运行
const name = 'Jonas';

// 函数声明/表达式先声明，被调用时才创建各自的执行上下文
const first = () => {
  let a = 1;
  const b = second(7, 9); // 调用 second → 新上下文压栈
  return a + b;
};

function second(x, y) {
  var c = 2;
  return x + y + c;       // 返回后该上下文出栈
}

const x = first();        // first 上下文压栈 → 调 second → 再压栈
console.log(x);           // 19，全部出栈后回到全局上下文`,

    "scope-scope-chain": `'use strict';
// 作用域与作用域链：内层沿链向外查找变量
function calcAge(birthYear) {
  const age = 2037 - birthYear;   // calcAge 函数作用域

  function printAge() {           // 嵌套函数 → 新作用域
    // firstName 不在本作用域，沿作用域链向外查找到全局
    let output = \`\${firstName}, you are \${age}\`;
    console.log(output);

    if (birthYear >= 1981 && birthYear <= 1996) {
      const str = 'millennial';   // 块级作用域，仅在 if 内可见
      var millennial = true;      // var 无视块，属于函数作用域
      console.log(str);
    }
    console.log(millennial);      // ✓ var 可访问；str 在此会报错
  }

  printAge();
  return age;
}
const firstName = 'Jonas';        // 全局变量，先声明后被内层使用
calcAge(1991);`,

    "hoisting-tdz": `// 提升与 TDZ（暂时性死区）
// 1) var 变量被提升并初始化为 undefined
console.log(me);        // undefined（已提升，但未赋值）

// 2) let / const 也被提升，但处于 TDZ，访问即报错
// console.log(job);    // ReferenceError: 不能在初始化前访问
// console.log(year);   // ReferenceError（同样在 TDZ）

var me = 'Jonas';       // 此后 me 才真正被赋值
let job = 'teacher';    // 从作用域开始到此处都是 job 的 TDZ
const year = 1991;

// 3) 函数声明整体提升，可先调用后定义
console.log(addDecl(2, 3)); // 5（函数声明已完整提升）
function addDecl(a, b) { return a + b; }

// 4) 函数表达式/箭头函数遵循变量规则，处于 TDZ 不可先用
// console.log(addExpr(2, 3)); // ReferenceError
const addExpr = (a, b) => a + b;`,

    "this-keyword": `'use strict';
// this 关键字：取决于函数“如何被调用”

// 1) 全局作用域中：this 指向 window（浏览器）
console.log(this);

// 2) 普通函数调用：严格模式下 this 为 undefined
const calcAge = function (birthYear) {
  console.log(2037 - birthYear);
  console.log(this);        // undefined（无归属对象）
};
calcAge(1991);

// 3) 方法调用：this 指向“点”前面调用它的对象
const jonas = {
  year: 1991,
  calcAge: function () {
    console.log(this);      // jonas 对象
    return 2037 - this.year;
  },
};
console.log(jonas.calcAge()); // 46，this 即 jonas`,

    "regular-vs-arrow": `// 常规函数 vs 箭头函数：this 与 arguments 的差异
const jonas = {
  firstName: 'Jonas',
  year: 1991,

  // ✗ 箭头函数当方法：this 继承外层（全局），取不到 firstName
  greet: () => console.log(\`Hey \${this.firstName}\`),

  calcAge: function () {     // ✓ 常规函数方法：this = jonas
    console.log(2037 - this.year);

    // 函数内的普通函数：this 为 undefined（常见陷阱）
    const isMillennial = () => {
      // 箭头函数继承 calcAge 的 this（jonas），可用 this.year
      console.log(this.year >= 1981 && this.year <= 1996);
    };
    isMillennial();
  },
};
jonas.greet();      // Hey undefined（箭头函数的坑）
jonas.calcAge();    // 46 + true`,

    "primitives-vs-objects": `// 内存管理：原始值 vs 对象
// 1) 原始值存在调用栈，赋值即拷贝“值”本身
let age = 30;
let oldAge = age;     // 把 30 复制一份给 oldAge
age = 31;             // 改 age 不影响 oldAge
console.log(age, oldAge);   // 31 30（各自独立）

// 2) 对象存在堆中，变量在栈里只持有“引用（地址）”
const me = { name: 'Jonas', age: 30 };
const friend = me;    // 复制的是引用，二者指向同一对象
friend.age = 27;      // 通过 friend 修改堆中的对象
console.log('Friend:', friend.age); // 27
console.log('Me:', me.age);         // 27（同一对象，一起变）`,

    "object-references": `// 对象引用：浅拷贝 vs 深拷贝
const jessica = {
  firstName: 'Jessica',
  lastName: 'Williams',
  age: 27,
  family: ['Alice', 'Bob'],   // 嵌套对象（数组也是对象）
};

// 1) 浅拷贝：展开运算符只复制第一层
const jessicaCopy = { ...jessica };
jessicaCopy.lastName = 'Davis';   // ✓ 第一层各自独立
jessicaCopy.family.push('Mary');  // ✗ 嵌套数组仍是同一引用
console.log(jessica.family);      // ['Alice','Bob','Mary'] 被连累

// 2) 深拷贝：structuredClone 复制所有层级
const jessicaClone = structuredClone(jessica);
jessicaClone.family.push('John'); // 只改克隆体
console.log(jessica.family);      // 原对象不受影响`,

    "garbage-collection": `// 内存管理：垃圾回收（标记-清除 mark-and-sweep）
// 1) 从“根”（全局上下文、运行中的函数等）出发标记可达对象
let hobbies = { name: 'sports' };  // 被全局变量引用 → 可达，存活
let tasks = { name: 'study' };     // 同样可达

// 2) 切断引用后对象变得不可达，会在清除阶段被回收
tasks = null;   // study 对象无人引用 → 标记阶段判定为“死”→ 回收

// 3) 内存泄漏：未清理的定时器/监听器会一直引用对象，无法回收
const timer = setInterval(() => {
  console.log('tick'); // 回调闭包让其引用的对象始终“可达”
}, 1000);

// 用完务必清除，断开这条根引用，避免内存泄漏
clearInterval(timer);`,
};
