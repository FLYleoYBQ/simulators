/**
 * 模块八 · 面向对象（原型·类·继承） —— 参考代码（JavaScript）
 *
 * 结构：window.CODE_DATA.oop[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.oop.topics 的键一致。
 * 注意：本文件用模板字面量存代码，内部反引号需写成 \`，${} 需写成 \${}。
 * 代码取自 Jonas《The Complete JavaScript Course》第 14 章（OOP）字幕还原。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.oop = {
    "what-is-oop": `// 面向对象编程（OOP）：用类作蓝图，批量创建对象实例
// 类只是抽象计划，实例才是真实可用的对象
class User {
  constructor(username, password, email) {
    this.username = username;   // 数据 → 称为属性 (properties)
    this.password = password;
    this.email = email;
  }
  login(password) {             // 行为 → 称为方法 (methods)
    // 校验密码后登录
  }
  sendMessage() { /* ... */ }
}

// 从类创建实例（instantiation）
const user = new User('jonas', '1234', 'a@b.com');

// 四大支柱：抽象 / 封装 / 继承 / 多态`,

    "oop-in-js": `// JS 用「原型」实现 OOP：每个对象都链接到一个原型对象
// 原型上的方法/属性，所有链接到它的对象都能访问（原型继承 / 委托）
const num = [1, 2, 3, 4];

// 我们能用 map，正是因为原型继承
console.log(num.map(v => v * 2));   // [2, 4, 6, 8]

// map 其实定义在 Array.prototype 上，而不是 num 自己身上
// 所以 MDN 文档里写作 Array.prototype.map
console.log(num.__proto__ === Array.prototype);   // true

// 对象把「行为」委托给它的原型，这就是 JS OOP 的核心
// 实现方式有三种：构造函数 / ES6 类 / Object.create`,

    "constructor-functions": `// 构造函数：用函数创建对象，约定首字母大写
// 箭头函数不能当构造函数（没有自己的 this）
const Person = function (firstName, birthYear) {
  // new 调用时，this 指向新创建的空对象
  this.firstName = firstName;   // 实例属性
  this.birthYear = birthYear;
};

// 用 new 运算符调用，背后发生四步：
// ① 创建一个新的空对象
// ② 函数被调用，this = 这个新对象
// ③ 新对象被链接到构造函数的 prototype
// ④ 自动返回这个新对象
const jonas = new Person('Jonas', 1991);
console.log(jonas);                       // Person {firstName: 'Jonas', birthYear: 1991}
console.log(jonas instanceof Person);     // true`,

    "prototypes": `// 每个函数都自动拥有一个 prototype 属性（构造函数也不例外）
const Person = function (firstName, birthYear) {
  this.firstName = firstName;
  this.birthYear = birthYear;
};

// 把方法挂到 prototype 上，所有实例共享同一份，避免重复拷贝
Person.prototype.calcAge = function () {
  console.log(2037 - this.birthYear);
};

const jonas = new Person('Jonas', 1991);
jonas.calcAge();                                     // 46，方法来自原型
console.log(jonas.__proto__ === Person.prototype);   // true

// 也能在原型上放共享属性
Person.prototype.species = 'Homo Sapiens';
console.log(jonas.hasOwnProperty('firstName'));   // true（自身属性）
console.log(jonas.hasOwnProperty('species'));     // false（来自原型）`,

    "prototypal-inheritance": `// 原型链：对象自身找不到属性/方法时，沿 __proto__ 逐级向上查找
const Person = function (firstName, birthYear) {
  this.firstName = firstName;
  this.birthYear = birthYear;
};
Person.prototype.calcAge = function () {
  console.log(2037 - this.birthYear);
};

const jonas = new Person('Jonas', 1991);

// jonas 自身没有 calcAge → 去 Person.prototype 找到了
jonas.calcAge();

// jonas → Person.prototype → Object.prototype → null
console.log(jonas.__proto__);                       // Person.prototype
console.log(jonas.__proto__.__proto__);             // Object.prototype
console.log(jonas.__proto__.__proto__.__proto__);   // null（链的尽头）
console.log(Person.prototype.constructor === Person);   // true`,

    "prototypal-inheritance-builtins": `// 内置对象（如数组）同样走原型链
const arr = [3, 6, 6, 5, 6, 9, 9];   // 等价于 new Array(...)

// 数组方法都来自 Array.prototype
console.log(arr.__proto__ === Array.prototype);   // true
console.log(arr.__proto__.__proto__);             // Object.prototype

// 可以（谨慎地）扩展内置原型 —— 团队项目中不推荐
Array.prototype.unique = function () {
  return [...new Set(this)];
};
console.log(arr.unique());                         // [3, 6, 5, 9]

// DOM 元素、函数本质都是对象，各自有很深的原型链
const h1 = document.querySelector('h1');
console.dir(h1);                                   // 原型链可达 6~7 层`,

    "es6-classes": `// ES6 class 是构造函数 + 原型的「语法糖」
class PersonCl {
  constructor(fullName, birthYear) {
    this.fullName = fullName;     // 实例属性
    this.birthYear = birthYear;
  }

  // 方法自动挂到 PersonCl.prototype 上（不在实例自身）
  calcAge() {
    console.log(2037 - this.birthYear);
  }
  greet() {
    console.log(\`Hey \${this.fullName}\`);
  }
}

const jessica = new PersonCl('Jessica Davis', 1996);
jessica.calcAge();                                       // 41
console.log(jessica.__proto__ === PersonCl.prototype);   // true
// 注意：类不会提升；类体始终在严格模式下执行`,

    "setters-getters": `class PersonCl {
  constructor(fullName, birthYear) {
    this.fullName = fullName;   // 赋值时会触发下面的 setter
    this.birthYear = birthYear;
  }

  // getter：像访问属性一样读取计算值
  get age() {
    return 2037 - this.birthYear;
  }

  // setter：赋值时做校验；与已有属性同名时约定加下划线 _
  set fullName(name) {
    if (name.includes(' ')) this._fullName = name;
    else alert(\`\${name} is not a full name!\`);
  }
  get fullName() {
    return this._fullName;
  }
}

const jessica = new PersonCl('Jessica Davis', 1996);
console.log(jessica.age);        // 41（当作属性读取）
console.log(jessica.fullName);   // Jessica Davis`,

    "static-methods": `// 静态方法挂在「类/构造函数本身」上，而不是实例的原型上
const Person = function (firstName, birthYear) {
  this.firstName = firstName;
  this.birthYear = birthYear;
};

// 给构造函数添加静态方法
Person.hey = function () {
  console.log('Hey there 👋');
};
Person.hey();          // 可用
// jonas.hey();        // ❌ 实例无法继承静态方法

class PersonCl {
  constructor(fullName) { this.fullName = fullName; }
  // 类里用 static 关键字声明静态方法
  static hey() {
    console.log('Hey there 👋');
  }
}
PersonCl.hey();        // 内置的 Array.from、Number.parseFloat 也是静态方法`,

    "object-create": `// Object.create：直接指定原型来创建对象（无需构造函数 / new）
const PersonProto = {
  calcAge() {
    console.log(2037 - this.birthYear);
  },
  // 类似构造器的手动初始化方法
  init(firstName, birthYear) {
    this.firstName = firstName;
    this.birthYear = birthYear;
  },
};

// steven 的原型就是 PersonProto
const steven = Object.create(PersonProto);
steven.name = 'Steven';
steven.birthYear = 2002;
steven.calcAge();                                  // 35
console.log(steven.__proto__ === PersonProto);     // true

const sarah = Object.create(PersonProto);
sarah.init('Sarah', 1979);   // 用 init 编程式初始化
sarah.calcAge();`,

    "inheritance-constructor": `// 类间继承（构造函数方式）：Person 作父类，Student 作子类
const Person = function (firstName, birthYear) {
  this.firstName = firstName;
  this.birthYear = birthYear;
};
Person.prototype.calcAge = function () {
  console.log(2037 - this.birthYear);
};

const Student = function (firstName, birthYear, course) {
  // 用 call 借用父构造函数并设置 this，避免重复代码
  Person.call(this, firstName, birthYear);
  this.course = course;
};

// 关键：用 Object.create 链接两个 prototype（必须在添加方法之前）
Student.prototype = Object.create(Person.prototype);
Student.prototype.constructor = Student;   // 修正 constructor 指向

Student.prototype.introduce = function () {
  console.log(\`My name is \${this.firstName} and I study \${this.course}\`);
};

const mike = new Student('Mike', 2020, 'Computer Science');
mike.introduce();
mike.calcAge();                            // 继承自 Person.prototype
console.log(mike instanceof Person);       // true`,

    "inheritance-es6": `// 类间继承（ES6 类方式）：extends + super
class PersonCl {
  constructor(fullName, birthYear) {
    this.fullName = fullName;
    this.birthYear = birthYear;
  }
  calcAge() {
    console.log(2037 - this.birthYear);
  }
}

// extends 自动建立原型链
class StudentCl extends PersonCl {
  constructor(fullName, birthYear, course) {
    // super 必须最先调用，负责创建 this（即父类构造）
    super(fullName, birthYear);
    this.course = course;
  }
  introduce() {
    console.log(\`My name is \${this.fullName} and I study \${this.course}\`);
  }
  // 多态：重写（覆盖 / 遮蔽）父类同名方法
  calcAge() {
    console.log(\`I'm \${2037 - this.birthYear}, but feel older.\`);
  }
}

const martha = new StudentCl('Martha Jones', 2012, 'Computer Science');
martha.introduce();
martha.calcAge();`,

    "inheritance-object-create": `// 类间继承（Object.create 方式）：纯对象互相链接
const PersonProto = {
  calcAge() {
    console.log(2037 - this.birthYear);
  },
  init(firstName, birthYear) {
    this.firstName = firstName;
    this.birthYear = birthYear;
  },
};

// 让 StudentProto 的原型是 PersonProto（在链中插入一层）
const StudentProto = Object.create(PersonProto);
StudentProto.init = function (firstName, birthYear, course) {
  PersonProto.init.call(this, firstName, birthYear);   // 复用父级 init
  this.course = course;
};
StudentProto.introduce = function () {
  console.log(\`My name is \${this.firstName} and I study \${this.course}\`);
};

// jay → StudentProto → PersonProto → Object.prototype
const jay = Object.create(StudentProto);
jay.init('Jay', 2010, 'Computer Science');
jay.introduce();
jay.calcAge();`,

    "encapsulation-private": `// 封装：用 # 前缀声明真正私有的字段与方法，外部无法访问
class Account {
  locale = navigator.language;   // 公有字段（所有实例都有）
  #movements = [];               // 私有字段（外部不可读写）
  #pin;                          // 先声明私有字段

  constructor(owner, currency, pin) {
    this.owner = owner;
    this.currency = currency;
    this.#pin = pin;             // 在构造器里赋值
  }

  // 公有方法 = 公共接口（API）
  deposit(val) { this.#movements.push(val); return this; }
  getMovements() { return this.#movements; }

  // 私有方法（内部使用，不对外暴露）
  #approveLoan(val) { return true; }
  requestLoan(val) {
    if (this.#approveLoan(val)) this.deposit(val);
  }
}

const acc1 = new Account('Jonas', 'EUR', 1111);
acc1.deposit(250);
// console.log(acc1.#movements);   // ❌ 报错：私有字段只能在类内部访问
console.log(acc1.getMovements());  // 通过公共接口读取`,

    "chaining-methods": `// 链式方法：让方法返回 this，就能像数组方法那样连续调用
class Account {
  #movements = [];
  constructor(owner) { this.owner = owner; }

  deposit(val) {
    this.#movements.push(val);
    return this;          // 返回对象自身 → 可继续链式调用
  }
  withdraw(val) {
    this.deposit(-val);
    return this;          // 同样返回 this
  }
  getMovements() {
    return this.#movements;   // 这个读取方法不返回 this，不可链
  }
}

const acc1 = new Account('Jonas');
// 每一步都返回 acc1，于是能一直链下去
acc1.deposit(300).withdraw(100).deposit(50).withdraw(40);
console.log(acc1.getMovements());   // [300, -100, 50, -40]`,

    "es6-classes-summary": `// ES6 类总结：字段 / 方法 / 继承 / 封装 / getter-setter 全家桶
class Student extends Person {
  university = 'University of Lisbon';   // 公有字段（所有实例相同）
  #studyHours = 0;                       // 私有字段（封装）
  static numSubjects = 10;               // 静态公有字段（只在类上）

  constructor(fullName, birthYear, startStudying) {
    super(fullName, birthYear);          // 子类必须先调用 super
    this.startStudying = startStudying;  // 实例属性（依赖输入）
  }

  introduce() {                          // 公有方法
    console.log(\`I study at \${this.university}\`);
  }
  #makeCoffee() { return 'Coffee'; }     // 私有方法

  get testScore() { return this._testScore; }         // getter
  set testScore(score) { this._testScore = score; }   // setter

  static printCurriculum() {             // 静态方法（仅类可用）
    console.log(\`There are \${this.numSubjects} subjects\`);
  }
}
// 要点：类是构造函数语法糖；不提升；一等公民；类体在严格模式下执行`,
};
