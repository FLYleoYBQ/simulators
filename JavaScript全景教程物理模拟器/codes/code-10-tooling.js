/**
 * 模块十 · 现代工程化（模块·NPM·打包·Babel）—— 参考代码（JavaScript）
 *
 * 结构：window.CODE_DATA.tooling[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.tooling.topics 的键一致。
 * 注意：本文件用模板字面量存代码，内部反引号需写成 \`，${} 需写成 \${}。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.tooling = {
    "modern-js-overview": `// 现代 JS 开发概览：源码经过模块化、打包、转译后产出可部署文件
// ① 开发阶段：把项目拆分成多个模块，并引入第三方包
import { addToCart } from './shoppingCart.js';   // 自己写的模块
import cloneDeep from 'lodash-es';               // 来自 NPM 的第三方包

// ② 构建（build）第一步：打包（bundling）
//    把所有模块合并成一个大文件，同时消除无用代码、压缩体积
// ③ 构建第二步：转译 + 填充（transpiling + polyfilling）
//    用 Babel 把现代语法转回 ES5，让旧浏览器也能运行

// ④ 最终得到一个 bundle.js，部署到 Web 服务器供生产环境使用
const pipeline = ['源码', '打包', '转译', 'bundle'];
console.log('现代 JS 构建流程：' + pipeline.join(' → '));`,

    "modules-overview": `// JS 模块概览：模块是可复用代码单元，通过导入导出组合
// 每个模块是一个独立文件，拥有自己的私有作用域

// math.js —— 一个模块，导出（export）公共 API
export const PI = 3.1415;                 // 命名导出一个常量
export function rand() {                  // 命名导出一个函数
  return Math.random();                   // 模块的实现细节被封装
}

// index.js —— 依赖（dependency）上面的模块
import { PI, rand } from './math.js';     // 导入即建立依赖关系
console.log(PI, rand());                  // 复用模块暴露的公共 API
// 模块优势：组合、隔离、抽象、组织、复用`,

    "es6-modules": `// ===== shoppingCart.js（导出模块）=====
console.log('exporting module');            // 模块顶层代码先于导入方执行
const shippingCost = 10;                     // 私有变量，默认对外不可见
export const cart = [];                      // 命名导出：数组（live binding）
export const addToCart = function (product, quantity) {
  cart.push({ product, quantity });          // 改动会实时反映到导入方
  console.log(\`\${quantity} \${product} 已加入购物车\`);
};
const totalPrice = 237;
export { totalPrice, totalPrice as price };  // 一次导出多个并可改名
export default function (product) {          // 默认导出：每个模块仅一个
  cart.push({ product, quantity: 1 });
}

// ===== script.js（导入模块）=====
import add, { cart, addToCart, price } from './shoppingCart.js';
import * as ShoppingCart from './shoppingCart.js'; // 整体命名空间导入
console.log('importing module');             // 它会在导出模块之后才打印
addToCart('bread', 5);                       // 调用命名导入的函数
console.log(cart, price);                    // import 是对导出值的实时引用`,

    "top-level-await": `// 顶层 await（ES2022）：模块顶层可直接使用 await（仅限模块）
// ① 最简单的例子：直接 await 一个 fetch 请求
const res = await fetch('https://jsonplaceholder.typicode.com/posts');
const data = await res.json();              // 再次 await 解析 JSON
console.log(data);                          // 无需包在 async 函数里

// ② 注意：顶层 await 会阻塞整个模块的后续执行
console.log('这一行要等上面的请求完成后才会执行');

// ③ 配合 async 函数返回值更实用
const getLastPost = async function () {
  const r = await fetch('https://jsonplaceholder.typicode.com/posts');
  const d = await r.json();
  return { title: d.at(-1).title, text: d.at(-1).body };
};
const lastPost = await getLastPost();        // 顶层 await 直接拿到结果
console.log(lastPost);
// ④ 若一个模块导入了含顶层 await 的模块，也会一起被阻塞`,

    "module-pattern": `// 模块模式：ES6 之前用 IIFE + 闭包实现封装（私有数据 + 公共 API）
const ShoppingCart2 = (function () {
  // —— 以下都是私有数据，外部无法直接访问 ——
  const cart = [];
  const shippingCost = 10;
  const totalPrice = 237;
  const totalQuantity = 23;
  const addToCart = function (product, quantity) {
    cart.push({ product, quantity });        // 操作私有的 cart
    console.log(\`\${quantity} \${product} 已加入（运费 \${shippingCost}）\`);
  };
  const orderStock = function () {           // 这个不导出，保持私有
    console.log('从供应商订货');
  };
  // —— 返回对象即公共 API，只暴露想公开的内容 ——
  return { addToCart, cart, totalPrice, totalQuantity };
})();                                         // 立即调用，只执行一次

ShoppingCart2.addToCart('apple', 4);          // 通过公共 API 操作
ShoppingCart2.addToCart('pizza', 2);          // 闭包让函数记住其出生作用域
console.log(ShoppingCart2.shippingCost);      // undefined：私有数据访问不到`,

    "commonjs": `// CommonJS 模块：Node.js 长期使用的模块系统（同步加载）
// 一个文件就是一个模块；浏览器原生不支持，需打包工具或 Node 环境

// ===== 导出：使用 exports.xxx（实为 module.exports 上的属性）=====
exports.addToCart = function (product, quantity) {
  cart.push({ product, quantity });
  console.log(\`\${quantity} \${product} 已加入（CommonJS）\`);
};

// ===== 导入：使用 require 函数同步加载 =====
const { addToCart } = require('./shoppingCart.js');
addToCart('bread', 5);                       // require 在 Node 中同步返回模块
// NPM 上大量老包仍用 CommonJS，故现实中仍会经常见到它`,

    "npm-intro": `// NPM 简介：Node 包管理器，既是仓库也是命令行工具
// ① 在项目里初始化，生成 package.json 记录配置与依赖
//    $ npm init

// ② 安装第三方依赖，会写入 package.json 的 dependencies
//    $ npm install leaflet        （简写 npm i leaflet）
//    包代码会下载到 node_modules 文件夹

// ③ 在代码里导入并使用安装好的包
import cloneDeep from 'lodash-es';            // 深拷贝工具函数
const state = { cart: [{ product: 'bread', quantity: 5 }] };
const stateClone = cloneDeep(state);          // 安全的深拷贝
state.cart[0].quantity = 10;                  // 修改原对象
console.log(stateClone.cart[0].quantity);     // 仍是 5，互不影响

// ④ node_modules 不要提交；用 npm i 按 package.json 一键还原`,

    "parcel-npm-scripts": `// 用 Parcel 打包与 NPM 脚本
// ① 安装开发依赖（devDependency）：构建工具，不进入最终代码
//    $ npm install parcel --save-dev

// ② 用 NPX 启动开发服务器，入口为 index.html
//    $ npx parcel index.html      （自动打包 + 热更新 HMR）

// ③ 热模块替换：改动模块后无需整页刷新即可注入新代码
if (module.hot) {
  module.hot.accept();                        // 只有 Parcel 能理解这段代码
}

// ④ 用 package.json 的 scripts 定义命令，简化重复操作
//    "scripts": {
//      "start": "parcel index.html",         开发：npm run start
//      "build": "parcel build index.html"    生产：npm run build（压缩+消冗余）
//    }
console.log('源码 → Parcel 打包 → dist/ 产物');`,

    "babel-polyfilling": `// 配置 Babel 与 Polyfill：让现代代码在旧浏览器也能运行
// Parcel 默认用 Babel + preset-env 自动转译（基于浏览器支持选择特性）

// ① 转译（transpiling）：只能转「语法」，把 ES6+ 语法改写为 ES5
class Person {
  greeting = 'Hey';                           // 类字段会被转译为构造函数赋值
  constructor(name) {
    this.name = name;
    console.log(\`\${this.greeting} \${this.name}\`);
  }
}
const jonas = new Person('Jonas');            // 箭头函数、class 等都会被转译

// ② 填充（polyfilling）：转译无法处理「新 API」，需引入实现
import 'core-js/stable';                       // 填充 Promise、Array.find 等
import 'regenerator-runtime/runtime';          // 填充 async 函数所需运行时
const found = [1, 2, 3].find((n) => n >= 2);   // find 由 polyfill 重建提供
console.log(found);`,

    "clean-modern-js": `// 编写整洁现代的 JS：可读、一致、DRY、命名清晰
// ① 用描述性的名字：变量按「内容」命名，函数按「行为」命名
const daysUntilDeadline = 7;                  // 一眼看懂含义
const calcAveragePrice = (prices) =>          // 函数名说明它做什么
  prices.reduce((acc, p) => acc + p, 0) / prices.length;

// ② 始终用 const / let，永不用 var；用 === 做强类型比较
const isActive = true;
if (daysUntilDeadline === 7) console.log('一周后截止');

// ③ 一个函数只做一件事，参数不超过三个，善用默认参数
const greet = (name = '访客') => \`你好，\${name}\`;

// ④ 用守卫子句/可选链提前返回，避免深层嵌套
const getLimit = (limits, user) => limits?.[user] ?? 0;

// ⑤ 异步优先用 async/await，并用 Promise.all 并行
console.log(greet(), calcAveragePrice([10, 20, 30]));`,

    "declarative-functional": `// 声明式与函数式 JS 原则
// 命令式（imperative）：一步步告诉计算机「怎么做」
const arr = [2, 4, 6];
const doubledImperative = [];
for (let i = 0; i < arr.length; i++) {        // 手动建数组、计数、循环
  doubledImperative[i] = arr[i] * 2;
}

// 声明式（declarative）：只描述「要什么」，隐藏具体步骤
const doubledDeclarative = arr.map((n) => n * 2);   // 一行表达意图

// 纯函数：相同输入永远得到相同输出，且无副作用
const pureAdd = (a, b) => a + b;              // 不读写任何外部变量

// 不可变性：不改原数据，而是基于副本返回新数据
const state = Object.freeze({ score: 10 });   // 冻结防止被修改
const newState = { ...state, score: 20 };     // 复制后再改
console.log(doubledDeclarative, pureAdd(2, 3), newState);`,

    "refactoring-code": `// 重构劣质代码：从命令式、可变、重复 → 声明式、不可变、纯函数
// —— 重构前（劣质）：var、嵌套 if、直接修改外部数据 ——
// var add = function (value, user) {
//   if (user) { user = user; } else { user = 'jonas'; }
//   if (spendingLimits[user]) { ... 一堆嵌套 ... }
//   budget.push({ value: -value, user });    // 直接 mutate 外部数组
// };

// —— 重构后（整洁、函数式）——
const spendingLimits = Object.freeze({ jonas: 1500, matilda: 100 });
const getLimit = (limits, user) => limits?.[user] ?? 0;  // 纯函数 + 默认值

const addExpense = function (state, limits, value, description, user = 'jonas') {
  const cleanUser = user.toLowerCase();       // 不改参数，建新变量
  return value <= getLimit(limits, cleanUser) // 三元替代嵌套 if
    ? [...state, { value: -value, description, user: cleanUser }]  // 返回副本
    : state;                                   // 条件不满足则原样返回
};
const budget = Object.freeze([]);             // 冻结，强制不可变
const newBudget = addExpense(budget, spendingLimits, 10, 'pizza');
console.log(newBudget);                       // 原 budget 未被改动`
};
