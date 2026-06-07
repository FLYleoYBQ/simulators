/**
 * 模块一 · 语言基础与语法 —— 参考代码（JavaScript）
 *
 * 结构：window.CODE_DATA.basics[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.basics.topics 的键一致。
 * 注意：本文件用模板字面量存代码，内部反引号需写成 \`，${} 需写成 \${}。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.basics = {
    "first-script": `// 1) 内联脚本：直接写在 HTML 的 <script> 标签里
let js = 'amazing';
if (js === 'amazing') alert('JavaScript is FUN!');
console.log(40 + 8 + 23 - 10);

// 2) 外链脚本（推荐）：放在 </body> 结束标签前
//   <script src="script.js"></script>
// 浏览器解析到 <script> 时下载并执行其中的 JS`,

    "values-variables": `// 值是信息的最小单元；变量是存放值的命名容器
let firstName = 'Jonas';
console.log(firstName);

// 同一个变量可以多次复用
console.log(firstName, firstName, firstName);

// 变量命名规范：camelCase，不能以数字开头，不能用保留字
let myFirstJob = 'Programmer';
let job1 = 'teacher';
let PI = 3.1415;  // 常量惯例用大写`,

    "data-types": `// JS 有 7 种原始类型 + 对象
let age = 23;                  // Number：始终是浮点数
let firstName = 'Jonas';       // String
let fullAge = true;            // Boolean：true / false
let year;                      // Undefined：声明未赋值
let children = null;           // Null：空值

console.log(typeof age);       // 'number'
console.log(typeof firstName); // 'string'
console.log(typeof fullAge);   // 'boolean'
console.log(typeof year);      // 'undefined'
console.log(typeof null);      // 'object'（历史遗留 bug）`,

    "let-const-var": `// let：声明可重新赋值（可变）的变量，块级作用域
let age = 30;
age = 31;          // 允许重新赋值（mutate）

// const：声明不可重新赋值的变量，块级作用域
const birthYear = 1991;
// birthYear = 1990;  // ❌ TypeError: Assignment to constant variable
// const job;         // ❌ 必须初始化

// var：老式声明，函数级作用域（尽量不用）
var job = 'programmer';
job = 'teacher';`,

    "operators": `// 算术运算符
const now = 2037;
const ageJonas = now - 1991;
const ageSarah = now - 2018;
console.log(ageJonas, ageSarah, ageJonas * 2, ageJonas / 10, 2 ** 3);

// 字符串拼接（+ 运算符）
const firstName = 'Jonas';
const lastName = 'Schmedtmann';
console.log(firstName + ' ' + lastName);

// 赋值运算符
let x = 10 + 5;   // 15
x += 10;          // x = x + 10 = 25
x++;              // x = x + 1 = 26

// 比较运算符，结果是布尔值
console.log(ageJonas > ageSarah);   // true`,

    "operator-precedence": `// 运算符有优先级与结合性，决定求值顺序
const now = 2037;
const ageJonas = now - 1991;
const ageSarah = now - 2018;

// 比较运算符(>) 优先级高于赋值(=)，先算右边再赋值
console.log(now - 1991 > now - 2018);

// 赋值是从右向左结合
let x, y;
x = y = 25 - 10 - 5;   // 先 y = 10，再 x = 10
console.log(x, y);     // 10 10

// 乘除优先于加减；用括号显式提升优先级
const averageAge = (ageJonas + ageSarah) / 2;
console.log(averageAge);`,

    "strings-template": `const firstName = 'Jonas';
const job = 'teacher';
const birthYear = 1991;
const year = 2037;

// 老式拼接：大量 + 与引号，易出错
const jonasOld = "I'm " + firstName + ', a ' + (year - birthYear) + ' year old ' + job;

// 模板字面量：反引号 + \${} 内嵌任意表达式
const jonas = \`I'm \${firstName}, a \${year - birthYear} year old \${job}!\`;
console.log(jonas);

// 模板字面量天然支持多行字符串
console.log(\`String
multiple
lines\`);`,

    "if-else": `const age = 15;

// if/else 根据布尔条件选择分支
if (age >= 18) {
  console.log('Sarah can start driving license 🚗');
} else {
  const yearsLeft = 18 - age;
  console.log(\`Sarah is too young. Wait another \${yearsLeft} years :)\`);
}

// 条件里声明的变量是块级作用域
const birthYear = 2012;
let century;
if (birthYear <= 2000) {
  century = 20;
} else {
  century = 21;
}
console.log(century);`,

    "type-conversion": `// 类型转换（type conversion）：显式手动转换
const inputYear = '1991';        // 字符串
console.log(Number(inputYear));      // 1991（数字）
console.log(Number(inputYear) + 18); // 2009
console.log(Number('Jonas'));        // NaN（Not a Number）
console.log(String(23));             // '23'

// 类型强制转换（coercion）：运算时隐式发生
console.log('I am ' + 23 + ' years old');  // + 把数字转成字符串
console.log('23' - '10' - 3);   // 10（- 把字符串转成数字）
console.log('23' * '2');        // 46
console.log('23' + '10');       // '2310'（拼接）`,

    "truthy-falsy": `// 5 个假值（falsy）：转布尔为 false
// 0, '', undefined, null, NaN
console.log(Boolean(0));          // false
console.log(Boolean(''));         // false
console.log(Boolean(undefined));  // false
console.log(Boolean('Jonas'));    // true（非空字符串为真）
console.log(Boolean({}));         // true（对象总为真）

// 在 if 条件里发生隐式布尔转换
const money = 0;
if (money) {
  console.log("Don't spend it all ;)");
} else {
  console.log('You should get a job!');   // 0 为假，走这里
}

let height;
if (height) console.log('YAY!');
else console.log('height is UNDEFINED');  // undefined 为假`,

    "equality": `const age = 18;

// === 严格相等：不做类型转换（推荐）
if (age === 18) console.log('You just became an adult :D (strict)');

// == 宽松相等：会强制类型转换，易出 bug
if (age == '18') console.log('You just became an adult :D (loose)');
// '18' == 18 为 true，因为 == 把字符串转成数字

// 实战：读取输入后用 === 比较
const favourite = Number(prompt("What's your favourite number?"));
if (favourite === 23) {
  console.log('Cool! 23 is an amazing number!');
} else if (favourite === 7) {
  console.log('7 is also a cool number');
}

// 不等：!== 严格不等（优先用），!= 宽松不等
if (favourite !== 23) console.log('Why not 23?');`,

    "boolean-logic": `// 布尔逻辑：用 AND / OR / NOT 组合真值
const hasDriversLicense = true;   // A
const hasGoodVision = true;       // B

// AND (&&)：两者都为真才为真
console.log(hasDriversLicense && hasGoodVision);  // true
// OR (||)：任一为真即为真
console.log(hasDriversLicense || hasGoodVision);  // true
// NOT (!)：取反
console.log(!hasDriversLicense);                  // false

const isTired = false;            // C
console.log(hasDriversLicense && hasGoodVision && !isTired);  // true`,

    "logical-operators": `const hasDriversLicense = true;
const hasGoodVision = true;
const isTired = false;

// 组合多个条件做决策
if (hasDriversLicense && hasGoodVision && !isTired) {
  console.log('Sarah is able to drive!');
} else {
  console.log('Someone else should drive...');
}

// && 和 || 存在短路特性（后续模块详解）
console.log(true && 'some string');   // 'some string'
console.log(false || 'default');      // 'default'`,

    "switch": `const day = 'monday';

// switch 用 === 把表达式与各 case 比较
switch (day) {
  case 'monday':  // day === 'monday'
    console.log('Plan course structure');
    console.log('Go to coding meetup');
    break;        // 必须 break，否则会穿透到下一个 case
  case 'tuesday':
    console.log('Prepare theory videos');
    break;
  case 'wednesday':  // 多个 case 共享同一段逻辑
  case 'thursday':
    console.log('Write code examples');
    break;
  default:           // 都不匹配时执行
    console.log('Not a valid day!');
}`,

    "statements-expressions": `// 表达式：产生一个值
console.log(3 + 4);              // 7 是表达式的值
console.log(1991);               // 字面量也是表达式
console.log(true && false);      // 表达式

// 语句：执行一个动作，不直接产生值
const age = 23;                  // 声明语句
if (age > 18) {                  // if 语句
  console.log('adult');
}

// 模板字面量的 \${} 内只能放表达式，不能放语句
const me = 'Jonas';
console.log(\`I'm \${2037 - 1991} years old \${me}\`);  // 三元等表达式 OK`,

    "ternary": `const age = 23;

// 三元运算符：condition ? 真值 : 假值（是表达式，产生值）
age >= 18
  ? console.log('I like to drink wine 🍷')
  : console.log('I like to drink water 💧');

// 因为它产生值，所以可以直接赋值给变量
const drink = age >= 18 ? 'wine 🍷' : 'water 💧';
console.log(drink);

// 也可以内嵌进模板字面量
console.log(\`I like to drink \${age >= 18 ? 'wine 🍷' : 'water 💧'}\`);`,

    "js-versions": `// ES5（2009）：所有浏览器全面支持，无需转译
var name = 'Jonas';

// ES6 / ES2015：重大更新（let/const、箭头函数、类、模板字面量...）
const greet = () => 'Hello';

// ES6+：之后每年（ES2016、2017...）增量发布新特性
const arr = [1, 2, 3];
console.log(arr.includes(2));   // ES2016

// ESNext：尚在提案/草案中的未来特性
// 现代浏览器支持大部分 ES6+；旧浏览器需 Babel 转译 + polyfill`,

    "strict-mode": `'use strict';   // 必须放在脚本/函数的第一行

// 1) 禁止意外创建全局变量（漏写声明会报错）
let hasDriversLicense = false;
const passTest = true;
if (passTest) hasDriversLicense = true;   // 若误写 hasDriverLicense 会报错

// 2) 把一些静默错误变成显式抛错，更易调试
// 3) 保留未来可能成为关键字的标识符
// const interface = 'Audio';   // ❌ SyntaxError
// const private = 534;         // ❌ SyntaxError

if (hasDriversLicense) console.log('I can drive :D');`
};
