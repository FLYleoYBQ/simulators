/**
 * 数据配置 - 《JavaScript 全景教程》的所有模块和知识点
 *
 * 课程来源：Jonas《The Complete JavaScript Course》20 章视频字幕（TXT/01 ~ TXT/20）。
 * 概念级全覆盖，跨章归并为 12 个主题模块，共 220 个知识点。
 *
 * 维护说明：
 *   - simulate 字段必须与某个 Simulators.xxx 函数名一致（全局唯一）
 *   - 未实现真实动画的知识点，其函数体可暂时调用 pendingSim(mod, 标题, [...要点])
 *   - level: basic | intermediate | advanced（仅用于总览页配色）
 *   - topicKey 用 kebab-case，须与 codes/code-N-*.js 的键完全一致
 *
 * 章节讲次 → 知识点 可追溯映射见各知识点 concept 后的「章节」标注（来源字幕路径）。
 * 纯导览讲次（各章 Section Intro、04 Pathways、20 Where to Go）不单独建知识点。
 */

const KNOWLEDGE_DATA = {
    // ============ 模块一：语言基础与语法（第 02 章 + 第 03 章严格模式）18 ============
    basics: {
        title: "🧱 模块一 · 语言基础与语法",
        topics: {
            "first-script": { num: "M1-01", name: "第一段 JS 与脚本引入", level: "basic", concept: "用 <script> 内联或 src 外链把 JS 接入 HTML，浏览器加载并执行。", scenario: "项目入口、脚本组织。", simulate: "firstScriptLink", prereq: "需先了解 HTML 页面结构与浏览器如何加载资源", prereqSims: ["htmlDomTree", "browserRender"] },
            "values-variables": { num: "M1-02", name: "值与变量", level: "basic", concept: "值是信息的最小单元；变量是命名的存储容器，用 = 把值绑定到名字。", scenario: "保存与复用数据。", simulate: "valuesVariables", prereq: "无特殊前置，可直接学习", prereqSims: ["variableBox"] },
            "data-types": { num: "M1-03", name: "数据类型", level: "basic", concept: "7 种原始类型（Number/String/Boolean/Undefined/Null/Symbol/BigInt）与 Object。", scenario: "理解 typeof 与值的本质。", simulate: "dataTypes", prereq: "需先理解变量是存放值的盒子", prereqSims: ["variableBox", "dataTypeIntuition"] },
            "let-const-var": { num: "M1-04", name: "let / const / var", level: "basic", concept: "let 可变块级、const 不可重新赋值块级、var 函数级且会提升。", scenario: "声明变量的现代方式。", simulate: "letConstVar", prereq: "需先理解值与变量、赋值的概念", prereqSims: ["variableBox", "assignmentMini"] },
            "operators": { num: "M1-05", name: "基本运算符", level: "basic", concept: "算术、赋值、比较运算符对值进行运算并产生新值。", scenario: "数值与逻辑计算。", simulate: "basicOperators", prereq: "需先认识变量与数据类型", prereqSims: ["variableBox", "operatorMini"] },
            "operator-precedence": { num: "M1-06", name: "运算符优先级", level: "basic", concept: "不同运算符有优先级与结合性，决定表达式求值顺序。", scenario: "复杂表达式求值。", simulate: "operatorPrecedence", prereq: "需先掌握基本运算符", prereqSims: ["operatorMini"] },
            "strings-template": { num: "M1-07", name: "字符串与模板字面量", level: "basic", concept: "反引号 ${} 内嵌表达式，支持多行字符串。", scenario: "拼接动态文本。", simulate: "stringsTemplate", prereq: "需先了解字符串数据类型与变量", prereqSims: ["dataTypeIntuition", "templateLiteralMini"] },
            "if-else": { num: "M1-08", name: "if / else 决策", level: "basic", concept: "根据布尔条件选择执行不同代码分支。", scenario: "条件控制流。", simulate: "ifElse", prereq: "需先理解布尔值与比较运算", prereqSims: ["booleanLogicMini"] },
            "type-conversion": { num: "M1-09", name: "类型转换与强制转换", level: "intermediate", concept: "显式 Number()/String() 转换；运算时的隐式强制转换。", scenario: "处理用户输入。", simulate: "typeConversion", prereq: "需先理解数据类型与运算符", prereqSims: ["dataTypeIntuition", "typeCoercionMini"] },
            "truthy-falsy": { num: "M1-10", name: "真值与假值", level: "intermediate", concept: "5 个假值：0、空串、undefined、null、NaN，其余皆真。", scenario: "条件判断中的隐式布尔。", simulate: "truthyFalsy", prereq: "需先理解布尔值与数据类型", prereqSims: ["truthyFalsyMini", "booleanLogicMini"] },
            "equality": { num: "M1-11", name: "相等运算符 == vs ===", level: "intermediate", concept: "=== 严格相等不转换类型；== 宽松相等会强制转换。", scenario: "安全比较。", simulate: "equalityOperators", prereq: "需先理解类型转换与布尔判断", prereqSims: ["equalityMini", "typeCoercionMini"] },
            "boolean-logic": { num: "M1-12", name: "布尔逻辑", level: "basic", concept: "与/或/非（AND/OR/NOT）组合布尔值的真值表。", scenario: "条件组合。", simulate: "booleanLogic", prereq: "需先认识布尔值与真值假值", prereqSims: ["booleanLogicMini"] },
            "logical-operators": { num: "M1-13", name: "逻辑运算符", level: "intermediate", concept: "&&、||、! 的运算规则与短路行为。", scenario: "条件表达式。", simulate: "logicalOperators", prereq: "需先掌握布尔逻辑与真值假值", prereqSims: ["booleanLogicMini", "truthyFalsyMini"] },
            "switch": { num: "M1-14", name: "switch 语句", level: "basic", concept: "用 === 匹配多个 case，注意 break 与穿透。", scenario: "多分支选择。", simulate: "switchStatement", prereq: "需先理解相等比较与 if 分支", prereqSims: ["switchMini", "equalityMini"] },
            "statements-expressions": { num: "M1-15", name: "语句与表达式", level: "basic", concept: "表达式产生值，语句执行动作；模板字面量只接受表达式。", scenario: "理解语法结构。", simulate: "statementsExpressions", prereq: "需先接触运算符与表达式求值", prereqSims: ["operatorMini"] },
            "ternary": { num: "M1-16", name: "条件（三元）运算符", level: "intermediate", concept: "condition ? a : b 是产生值的表达式，可内嵌于模板字面量。", scenario: "简洁条件赋值。", simulate: "ternaryOperator", prereq: "需先理解 if/else 与布尔条件", prereqSims: ["ternaryMini", "booleanLogicMini"] },
            "js-versions": { num: "M1-17", name: "JS 版本：ES5 / ES6+ / ESNext", level: "basic", concept: "ES5 全面支持；ES6+ 逐年发布；ESNext 指未来特性，需转译/polyfill。", scenario: "兼容性决策。", simulate: "jsVersions", prereq: "无特殊前置，可直接学习", prereqSims: ["consoleTool"] },
            "strict-mode": { num: "M1-18", name: "激活严格模式", level: "intermediate", concept: "文件首行 use strict 开启更严格的错误检查，禁止意外全局变量。", scenario: "写更安全的代码。", simulate: "strictMode", prereq: "需先写过基本的变量与函数", prereqSims: ["variableBox", "consoleTool"] }
        }
    },

    // ============ 模块二：函数与作用域（第 03 章函数 + 第 10 章）14 ============
    functions: {
        title: "🔧 模块二 · 函数与作用域",
        topics: {
            "function-basics": { num: "M2-01", name: "函数基础", level: "basic", concept: "函数把可复用逻辑封装起来，接收参数、返回值，用括号调用。", scenario: "代码复用。", simulate: "functionBasics", prereq: "需先理解变量、值与返回结果", prereqSims: ["functionMachine", "returnValueMini"] },
            "declaration-vs-expression": { num: "M2-02", name: "函数声明 vs 函数表达式", level: "basic", concept: "声明会被提升可先用后定义；表达式存入变量，不提升。", scenario: "选择函数定义形式。", simulate: "declarationVsExpression", prereq: "需先掌握函数基础与变量提升直觉", prereqSims: ["functionMachine", "hoistingMini"] },
            "arrow-functions": { num: "M2-03", name: "箭头函数", level: "basic", concept: "简洁语法，单表达式可隐式返回，无自己的 this。", scenario: "回调、简短函数。", simulate: "arrowFunctions", prereq: "需先掌握函数基础", prereqSims: ["functionMachine"] },
            "functions-calling-functions": { num: "M2-04", name: "函数调用其他函数", level: "basic", concept: "一个函数内部调用另一个函数，组合出复杂逻辑。", scenario: "逻辑分解。", simulate: "functionsCallingFunctions", prereq: "需先理解函数调用与返回值", prereqSims: ["functionMachine", "callStackMini"] },
            "default-parameters": { num: "M2-05", name: "默认参数", level: "intermediate", concept: "形参可设默认值，未传或传 undefined 时生效，可引用前面的参数。", scenario: "可选参数。", simulate: "defaultParameters", prereq: "需先理解函数参数", prereqSims: ["functionMachine"] },
            "value-vs-reference": { num: "M2-06", name: "值传递 vs 引用传递", level: "intermediate", concept: "原始值按值拷贝传入；对象传入的是引用，函数内修改会影响原对象。", scenario: "避免意外修改。", simulate: "valueVsReference", prereq: "需先理解原始值与对象的内存模型", prereqSims: ["memoryModelMini", "objectBasicMini"] },
            "first-class-hof": { num: "M2-07", name: "一等函数与高阶函数", level: "intermediate", concept: "函数是值，可作参数传递或被返回；接收/返回函数的称高阶函数。", scenario: "函数式编程基础。", simulate: "firstClassHof", prereq: "需先理解函数是值（一等公民）", prereqSims: ["functionMachine", "hofMini"] },
            "functions-accepting-callbacks": { num: "M2-08", name: "接收回调的函数", level: "intermediate", concept: "把函数作为参数传入，由高阶函数在合适时机调用（回调）。", scenario: "抽象与解耦。", simulate: "functionsAcceptingCallbacks", prereq: "需先理解高阶函数与把函数当参数", prereqSims: ["callbackMini", "hofMini"] },
            "functions-returning-functions": { num: "M2-09", name: "返回函数的函数", level: "advanced", concept: "函数返回另一个函数，形成函数工厂，是闭包的基础。", scenario: "柯里化、配置化。", simulate: "functionsReturningFunctions", prereq: "需先理解高阶函数与作用域", prereqSims: ["hofMini", "scopeMini"] },
            "call-apply": { num: "M2-10", name: "call 与 apply 方法", level: "advanced", concept: "手动设置函数调用时的 this，call 逐个传参，apply 传数组。", scenario: "借用方法、显式绑定。", simulate: "callApply", prereq: "需先理解 this 指向与对象方法", prereqSims: ["thisBindingMini", "objectBasicMini"] },
            "bind": { num: "M2-11", name: "bind 方法", level: "advanced", concept: "返回一个 this 被永久绑定的新函数，可预设部分参数（偏函数）。", scenario: "事件处理器、偏函数。", simulate: "bindMethod", prereq: "需先理解 this 绑定与 call/apply", prereqSims: ["thisBindingMini"] },
            "iife": { num: "M2-12", name: "立即调用函数表达式 IIFE", level: "intermediate", concept: "定义后立即执行一次的函数，用于创建私有作用域。", scenario: "隔离变量、一次性初始化。", simulate: "iife", prereq: "需先理解函数表达式与作用域", prereqSims: ["functionMachine", "scopeMini"] },
            "closures": { num: "M2-13", name: "闭包", level: "advanced", concept: "函数记住其定义时的词法环境，即使外层函数已返回仍能访问其变量。", scenario: "数据私有、状态保持。", simulate: "closures", prereq: "需先理解函数、作用域与作用域链", prereqSims: ["functionMachine", "scopeChainMini", "closureMini"] },
            "more-closures": { num: "M2-14", name: "更多闭包示例", level: "advanced", concept: "定时器、重新赋值、IIFE 等多种触发闭包的场景。", scenario: "深入理解闭包。", simulate: "moreClosures", prereq: "需先理解闭包的基本原理", prereqSims: ["closureMini", "scopeChainMini"] }
        }
    },

    // ============ 模块三：数组·对象·现代操作符（第 03 章 + 第 09 章）26 ============
    datastruct: {
        title: "📦 模块三 · 数组·对象·现代操作符",
        topics: {
            "array-intro": { num: "M3-01", name: "数组入门", level: "basic", concept: "用 [] 或 Array() 创建有序集合，下标从 0 开始访问元素。", scenario: "存放列表数据。", simulate: "arrayIntro", prereq: "需先理解变量与数据类型", prereqSims: ["variableBox", "arrayBasicMini"] },
            "array-basic-ops": { num: "M3-02", name: "数组基本操作（方法）", level: "basic", concept: "push/unshift 加、pop/shift 删、indexOf/includes 查。", scenario: "增删查改数组。", simulate: "arrayBasicOps", prereq: "需先掌握数组基础", prereqSims: ["arrayBasicMini"] },
            "object-intro": { num: "M3-03", name: "对象入门", level: "basic", concept: "用 {} 定义键值对集合，键无序，按名字访问。", scenario: "结构化数据。", simulate: "objectIntro", prereq: "需先理解变量与数据类型", prereqSims: ["objectBasicMini", "variableBox"] },
            "dot-vs-bracket": { num: "M3-04", name: "点表示法 vs 方括号表示法", level: "basic", concept: "点访问固定键；方括号可用变量或表达式动态访问键。", scenario: "动态属性访问。", simulate: "dotVsBracket", prereq: "需先掌握对象基础", prereqSims: ["objectBasicMini"] },
            "object-methods": { num: "M3-05", name: "对象方法", level: "basic", concept: "值为函数的属性即方法，用 this 引用所属对象。", scenario: "对象行为封装。", simulate: "objectMethods", prereq: "需先理解对象与 this", prereqSims: ["objectBasicMini", "thisBindingMini"] },
            "for-loop": { num: "M3-06", name: "for 循环迭代", level: "basic", concept: "for(init;condition;update) 按计数器重复执行代码块。", scenario: "已知次数的重复。", simulate: "forLoop", prereq: "需先理解变量与循环重复的直觉", prereqSims: ["loopRepeat"] },
            "looping-arrays-break": { num: "M3-07", name: "遍历数组、break 与 continue", level: "basic", concept: "用 for 遍历数组；continue 跳过本次、break 终止循环。", scenario: "条件遍历。", simulate: "loopingArraysBreak", prereq: "需先掌握数组与 for 循环", prereqSims: ["loopRepeat", "arrayBasicMini"] },
            "looping-backwards-nested": { num: "M3-08", name: "反向循环与循环嵌套", level: "intermediate", concept: "从末尾递减遍历；循环里套循环处理二维数据。", scenario: "矩阵、组合。", simulate: "loopingBackwardsNested", prereq: "需先掌握基本 for 循环遍历数组", prereqSims: ["loopRepeat", "arrayBasicMini"] },
            "while-loop": { num: "M3-09", name: "while 循环", level: "basic", concept: "条件为真时反复执行，适合次数未知的场景。", scenario: "不定次数循环。", simulate: "whileLoop", prereq: "需先理解循环与布尔条件", prereqSims: ["loopRepeat", "booleanLogicMini"] },
            "array-destructuring": { num: "M3-10", name: "数组解构", level: "intermediate", concept: "用 [a,b]=arr 按位置提取元素，支持跳过、默认值、交换、嵌套。", scenario: "拆解数组。", simulate: "arrayDestructuring", prereq: "需先掌握数组基础", prereqSims: ["arrayBasicMini", "destructureMini"] },
            "object-destructuring": { num: "M3-11", name: "对象解构", level: "intermediate", concept: "用 {a,b}=obj 按键提取，支持重命名、默认值、嵌套。", scenario: "拆解对象/参数。", simulate: "objectDestructuring", prereq: "需先掌握对象基础", prereqSims: ["objectBasicMini", "destructureMini"] },
            "spread-operator": { num: "M3-12", name: "展开运算符 (...)", level: "intermediate", concept: "把可迭代对象展开为独立元素，用于复制、合并、传参。", scenario: "数组/对象复制合并。", simulate: "spreadOperator", prereq: "需先理解数组、对象与迭代", prereqSims: ["spreadRestMini", "arrayBasicMini"] },
            "rest-pattern": { num: "M3-13", name: "剩余模式与剩余参数", level: "intermediate", concept: "... 在赋值左侧/参数末尾把剩余元素收集成数组。", scenario: "不定参数。", simulate: "restPattern", prereq: "需先理解展开运算符与函数参数", prereqSims: ["spreadRestMini", "functionMachine"] },
            "short-circuiting": { num: "M3-14", name: "短路求值 (&& 与 ||)", level: "intermediate", concept: "|| 返回第一个真值，&& 返回第一个假值，可设默认值。", scenario: "默认值、条件执行。", simulate: "shortCircuiting", prereq: "需先掌握逻辑运算符与真值假值", prereqSims: ["booleanLogicMini", "truthyFalsyMini"] },
            "nullish-coalescing": { num: "M3-15", name: "空值合并运算符 (??)", level: "intermediate", concept: "?? 仅在左侧为 null/undefined 时取右侧，0 与空串视为有效。", scenario: "安全默认值。", simulate: "nullishCoalescing", prereq: "需先理解短路求值与真值假值", prereqSims: ["truthyFalsyMini", "booleanLogicMini"] },
            "logical-assignment": { num: "M3-16", name: "逻辑赋值运算符", level: "intermediate", concept: "||=、&&=、??= 把逻辑运算与赋值结合。", scenario: "条件赋值简写。", simulate: "logicalAssignment", prereq: "需先掌握逻辑运算符与赋值", prereqSims: ["assignmentMini", "booleanLogicMini"] },
            "for-of": { num: "M3-17", name: "for-of 循环", level: "basic", concept: "直接遍历可迭代对象的值，可用 entries() 取下标。", scenario: "遍历数组/Map/Set。", simulate: "forOf", prereq: "需先掌握数组与迭代概念", prereqSims: ["iterationMini", "arrayBasicMini"] },
            "enhanced-object-literals": { num: "M3-18", name: "增强对象字面量", level: "intermediate", concept: "属性简写、计算属性名、方法简写三种 ES6 写法。", scenario: "简洁对象定义。", simulate: "enhancedObjectLiterals", prereq: "需先掌握对象基础", prereqSims: ["objectBasicMini"] },
            "optional-chaining": { num: "M3-19", name: "可选链 (?.)", level: "intermediate", concept: "?. 在属性不存在时短路返回 undefined，避免报错。", scenario: "安全访问深层属性。", simulate: "optionalChaining", prereq: "需先理解对象的嵌套访问", prereqSims: ["objectBasicMini"] },
            "looping-objects": { num: "M3-20", name: "遍历对象：keys/values/entries", level: "intermediate", concept: "Object.keys/values/entries 取键/值/键值对再遍历。", scenario: "对象迭代。", simulate: "loopingObjects", prereq: "需先掌握对象与迭代", prereqSims: ["objectBasicMini", "iterationMini"] },
            "sets": { num: "M3-21", name: "Set 集合", level: "intermediate", concept: "存放唯一值的集合，可去重、判存在、求大小。", scenario: "去重、成员检测。", simulate: "sets", prereq: "需先掌握数组基础", prereqSims: ["setMapMini", "arrayBasicMini"] },
            "set-operations": { num: "M3-22", name: "Set 的新操作", level: "advanced", concept: "intersection/union/difference 等集合运算（ES2024）。", scenario: "集合代数。", simulate: "setOperations", prereq: "需先理解 Set 集合", prereqSims: ["setMapMini"] },
            "maps-fundamentals": { num: "M3-23", name: "Map 基础", level: "intermediate", concept: "任意类型作键的键值映射，set/get/has/delete 链式操作。", scenario: "键值存储。", simulate: "mapsFundamentals", prereq: "需先理解对象与键值对", prereqSims: ["setMapMini", "objectBasicMini"] },
            "maps-iteration": { num: "M3-24", name: "Map 迭代", level: "intermediate", concept: "从数组构造 Map，并遍历；对象与 Map 互转。", scenario: "结构化数据迭代。", simulate: "mapsIteration", prereq: "需先掌握 Map 基础与迭代", prereqSims: ["setMapMini", "iterationMini"] },
            "data-structure-choice": { num: "M3-25", name: "数据结构选型", level: "intermediate", concept: "数组 vs Set vs 对象 vs Map 的适用场景对比。", scenario: "选对容器。", simulate: "dataStructureChoice", prereq: "需先认识数组、对象、Set、Map", prereqSims: ["arrayBasicMini", "objectBasicMini", "setMapMini"] },
            "working-with-strings": { num: "M3-26", name: "字符串处理", level: "intermediate", concept: "索引、slice、大小写、replace、split/join、trim、padStart 等方法。", scenario: "文本处理。", simulate: "workingWithStrings", prereq: "需先理解字符串与方法调用直觉", prereqSims: ["dataTypeIntuition", "methodChainMini"] }
        }
    },

    // ============ 模块四：数组方法与函数式数据处理（第 11 章）20 ============
    arraymethods: {
        title: "🔁 模块四 · 数组方法与函数式数据处理",
        topics: {
            "simple-array-methods": { num: "M4-01", name: "简单数组方法 (slice/splice)", level: "basic", concept: "slice 非破坏性截取，splice 破坏性增删，reverse/concat/join。", scenario: "数组切片与拼接。", simulate: "simpleArrayMethods", prereq: "需先掌握数组基础与下标", prereqSims: ["arrayBasicMini"] },
            "at-method": { num: "M4-02", name: "新的 at 方法", level: "basic", concept: "arr.at(i) 支持负索引取末尾元素，也适用于字符串。", scenario: "取最后一个元素。", simulate: "atMethod", prereq: "需先掌握数组基础与下标访问", prereqSims: ["arrayBasicMini"] },
            "foreach": { num: "M4-03", name: "forEach 遍历数组", level: "basic", concept: "对每个元素执行回调，回调收到 (元素,下标,数组)，不能 break。", scenario: "副作用遍历。", simulate: "forEachArray", prereq: "需先理解数组与回调函数", prereqSims: ["arrayBasicMini", "callbackMini"] },
            "foreach-map-set": { num: "M4-04", name: "forEach 用于 Map 与 Set", level: "intermediate", concept: "Map 回调收到 (值,键,map)；Set 的键等于值。", scenario: "遍历 Map/Set。", simulate: "forEachMapSet", prereq: "需先掌握 forEach 与 Map/Set", prereqSims: ["callbackMini", "setMapMini"] },
            "creating-dom-elements": { num: "M4-05", name: "创建 DOM 元素（数据渲染）", level: "intermediate", concept: "用数组方法把数据渲染为 DOM，insertAdjacentHTML 注入。", scenario: "列表渲染。", simulate: "creatingDomElements", prereq: "需先掌握数组遍历与 DOM 选择", prereqSims: ["arrayBasicMini", "domSelectMini"] },
            "data-transformations": { num: "M4-06", name: "数据转换：map/filter/reduce 概览", level: "intermediate", concept: "map 变换、filter 过滤、reduce 归约，三大函数式核心。", scenario: "数据管道。", simulate: "dataTransformations", prereq: "需先理解数组与回调函数", prereqSims: ["mapFilterReduceMini", "callbackMini"] },
            "map-method": { num: "M4-07", name: "map 方法", level: "intermediate", concept: "返回每个元素经回调变换后的新数组（非破坏性）。", scenario: "数据映射。", simulate: "mapMethod", prereq: "需先理解回调函数与数组", prereqSims: ["mapFilterReduceMini", "callbackMini"] },
            "filter-method": { num: "M4-08", name: "filter 方法", level: "intermediate", concept: "返回回调为真的元素组成的新数组。", scenario: "条件筛选。", simulate: "filterMethod", prereq: "需先理解回调与布尔条件", prereqSims: ["mapFilterReduceMini", "booleanLogicMini"] },
            "reduce-method": { num: "M4-09", name: "reduce 方法", level: "advanced", concept: "用累加器把数组归约为单个值，可求和、求最值、计数。", scenario: "聚合计算。", simulate: "reduceMethod", prereq: "需先理解回调与累加器思想", prereqSims: ["mapFilterReduceMini", "callbackMini"] },
            "method-chaining": { num: "M4-10", name: "方法链", level: "advanced", concept: "filter→map→reduce 链式串联形成数据处理管道。", scenario: "复合数据处理。", simulate: "methodChaining", prereq: "需先掌握 map/filter/reduce", prereqSims: ["methodChainMini", "mapFilterReduceMini"] },
            "find-method": { num: "M4-11", name: "find 方法", level: "intermediate", concept: "返回第一个满足条件的元素（找不到返回 undefined）。", scenario: "查找单个元素。", simulate: "findMethod", prereq: "需先理解回调与布尔条件", prereqSims: ["callbackMini", "booleanLogicMini"] },
            "findindex-method": { num: "M4-12", name: "findIndex 方法", level: "intermediate", concept: "返回第一个满足条件元素的下标，用于精确删除。", scenario: "按条件定位下标。", simulate: "findIndexMethod", prereq: "需先理解 find 与数组下标", prereqSims: ["callbackMini", "arrayBasicMini"] },
            "findlast": { num: "M4-13", name: "findLast 与 findLastIndex", level: "intermediate", concept: "从末尾向前查找首个满足条件的元素及其下标。", scenario: "倒序查找。", simulate: "findLast", prereq: "需先掌握 find 与 findIndex", prereqSims: ["callbackMini", "arrayBasicMini"] },
            "some-every": { num: "M4-14", name: "some 与 every", level: "intermediate", concept: "some 任一满足即真，every 全部满足才真。", scenario: "存在性/全称判断。", simulate: "someEvery", prereq: "需先理解回调与布尔逻辑", prereqSims: ["callbackMini", "booleanLogicMini"] },
            "flat-flatmap": { num: "M4-15", name: "flat 与 flatMap", level: "intermediate", concept: "flat 按深度展平嵌套数组，flatMap = map 后 flat 一层。", scenario: "展平嵌套。", simulate: "flatFlatMap", prereq: "需先掌握 map 方法与嵌套数组", prereqSims: ["mapFilterReduceMini", "arrayBasicMini"] },
            "sorting-arrays": { num: "M4-16", name: "数组排序", level: "advanced", concept: "sort 默认按字符串排序，传比较函数实现数值/对象排序（破坏性）。", scenario: "排序数据。", simulate: "sortingArrays", prereq: "需先理解回调与比较返回值", prereqSims: ["sortCompareMini", "callbackMini"] },
            "grouping-arrays": { num: "M4-17", name: "数组分组", level: "intermediate", concept: "Object.groupBy 按回调返回的键把元素分组。", scenario: "分类聚合。", simulate: "groupingArrays", prereq: "需先掌握 reduce 与对象", prereqSims: ["mapFilterReduceMini", "objectBasicMini"] },
            "creating-filling-arrays": { num: "M4-18", name: "创建与填充数组的更多方式", level: "intermediate", concept: "Array.from、fill、{length} + map 程序化生成数组。", scenario: "生成序列。", simulate: "creatingFillingArrays", prereq: "需先掌握数组基础与 map", prereqSims: ["arrayBasicMini", "mapFilterReduceMini"] },
            "non-destructive-methods": { num: "M4-19", name: "非破坏性方法 toReversed/toSorted/with", level: "intermediate", concept: "ES2023 返回新数组而不改原数组的版本。", scenario: "不可变数据。", simulate: "nonDestructiveMethods", prereq: "需先理解破坏性方法与数组复制", prereqSims: ["arrayBasicMini", "spreadRestMini"] },
            "array-method-choice": { num: "M4-20", name: "数组方法选型", level: "intermediate", concept: "按需求（变换/过滤/归约/查找/判断）选择合适的数组方法。", scenario: "方法决策。", simulate: "arrayMethodChoice", prereq: "需先认识各类数组方法", prereqSims: ["mapFilterReduceMini", "methodChainMini"] }
        }
    },

    // ============ 模块五：数字·日期·国际化·计时器（第 12 章）11 ============
    numbersdates: {
        title: "🔢 模块五 · 数字·日期·国际化·计时器",
        topics: {
            "converting-checking-numbers": { num: "M5-01", name: "数字转换与检查", level: "basic", concept: "Number/parseInt/parseFloat 转换；isNaN/isFinite/isInteger 检查。", scenario: "解析与校验数字。", simulate: "convertingCheckingNumbers", prereq: "需先理解数据类型与类型转换", prereqSims: ["dataTypeIntuition", "typeCoercionMini"] },
            "math-rounding": { num: "M5-02", name: "数学运算与取整", level: "basic", concept: "Math.sqrt/max/min/round/ceil/floor/trunc 与 toFixed。", scenario: "数学计算与取整。", simulate: "mathRounding", prereq: "需先理解数字类型", prereqSims: ["dataTypeIntuition"] },
            "remainder": { num: "M5-03", name: "取余运算符", level: "basic", concept: "% 求余数，用于判断奇偶、整除、每隔 N 个。", scenario: "周期性逻辑。", simulate: "remainderOperator", prereq: "需先掌握基本运算符", prereqSims: ["operatorMini"] },
            "numeric-separators": { num: "M5-04", name: "数字分隔符", level: "basic", concept: "用下划线 _ 分隔大数字提升可读性，引擎忽略它。", scenario: "书写大数字。", simulate: "numericSeparators", prereq: "需先认识数字类型", prereqSims: ["dataTypeIntuition"] },
            "bigint": { num: "M5-05", name: "BigInt", level: "intermediate", concept: "表示超出安全整数范围的大整数，末尾加 n，不能与 Number 混用。", scenario: "超大整数运算。", simulate: "bigInt", prereq: "需先理解数字类型及其精度限制", prereqSims: ["dataTypeIntuition", "typeCoercionMini"] },
            "creating-dates": { num: "M5-06", name: "创建日期", level: "intermediate", concept: "new Date() 的四种创建方式与年月日时分秒读取。", scenario: "时间戳与日期。", simulate: "creatingDates", prereq: "需先理解对象与构造调用", prereqSims: ["objectBasicMini"] },
            "operations-with-dates": { num: "M5-07", name: "日期运算", level: "intermediate", concept: "日期转毫秒做减法，求两日期相差天数。", scenario: "时间差计算。", simulate: "operationsWithDates", prereq: "需先理解日期对象与数字运算", prereqSims: ["objectBasicMini", "operatorMini"] },
            "intl-dates": { num: "M5-08", name: "国际化日期 (Intl)", level: "advanced", concept: "Intl.DateTimeFormat 按地区/选项格式化日期时间。", scenario: "本地化日期显示。", simulate: "intlDates", prereq: "需先掌握日期对象基础", prereqSims: ["objectBasicMini"] },
            "intl-numbers": { num: "M5-09", name: "国际化数字 (Intl)", level: "advanced", concept: "Intl.NumberFormat 按地区格式化货币、单位、百分比。", scenario: "本地化数字显示。", simulate: "intlNumbers", prereq: "需先理解数字类型与对象配置", prereqSims: ["dataTypeIntuition", "objectBasicMini"] },
            "timers": { num: "M5-10", name: "定时器：setTimeout 与 setInterval", level: "intermediate", concept: "setTimeout 延迟一次，setInterval 周期重复，可 clear 取消。", scenario: "延时与轮询。", simulate: "timers", prereq: "需先理解回调函数与事件循环", prereqSims: ["timerMini", "callbackMini"] },
            "countdown-timer": { num: "M5-11", name: "倒计时定时器实现", level: "intermediate", concept: "用 setInterval 每秒递减，到 0 时清除，格式化显示分秒。", scenario: "倒计时、自动登出。", simulate: "countdownTimer", prereq: "需先掌握 setInterval 定时器", prereqSims: ["timerMini", "callbackMini"] }
        }
    },

    // ============ 模块六：DOM 操作与事件（第 07 章 DOM + 第 13 章）22 ============
    domevents: {
        title: "🌳 模块六 · DOM 操作与事件",
        topics: {
            "what-is-dom": { num: "M6-01", name: "什么是 DOM 与 DOM 操作", level: "basic", concept: "DOM 是 HTML 的对象化树形表示，JS 通过它读写页面。", scenario: "页面动态化基础。", simulate: "whatIsDom", prereq: "需先了解 HTML 与 DOM 树", prereqSims: ["htmlDomTree"] },
            "selecting-manipulating": { num: "M6-02", name: "选择与操作元素", level: "basic", concept: "querySelector 选元素，textContent/value 读写内容。", scenario: "读写页面元素。", simulate: "selectingManipulating", prereq: "需先理解 DOM 树与选择器", prereqSims: ["domSelectMini", "htmlDomTree"] },
            "handling-click": { num: "M6-03", name: "处理点击事件", level: "basic", concept: "addEventListener('click', fn) 在点击时执行回调。", scenario: "按钮交互。", simulate: "handlingClick", prereq: "需先掌握 DOM 选择与回调函数", prereqSims: ["domSelectMini", "callbackMini"] },
            "manipulating-css": { num: "M6-04", name: "操作 CSS 样式", level: "basic", concept: "element.style.prop 设置内联样式（值为字符串）。", scenario: "动态改样式。", simulate: "manipulatingCss", prereq: "需先理解 DOM 选择与 CSS 样式", prereqSims: ["domSelectMini", "cssSelector"] },
            "handling-keypress": { num: "M6-05", name: "处理键盘事件", level: "intermediate", concept: "keydown 事件的 e.key 判断按键，如 Escape 关闭弹窗。", scenario: "键盘交互。", simulate: "handlingKeypress", prereq: "需先掌握事件监听与回调", prereqSims: ["callbackMini", "domSelectMini"] },
            "how-dom-works": { num: "M6-06", name: "DOM 的真正工作原理", level: "intermediate", concept: "DOM 是连接 JS 与页面的 API，节点继承自 EventTarget。", scenario: "理解 DOM 架构。", simulate: "howDomWorks", prereq: "需先了解 DOM 与 HTML 树结构", prereqSims: ["htmlDomTree", "domSelectMini"] },
            "select-create-delete": { num: "M6-07", name: "选择、创建与删除元素", level: "intermediate", concept: "createElement/insertAdjacentHTML 创建，prepend/append/remove 增删。", scenario: "动态构建 DOM。", simulate: "selectCreateDelete", prereq: "需先掌握 DOM 选择与树结构", prereqSims: ["domSelectMini", "htmlDomTree"] },
            "styles-attributes-classes": { num: "M6-08", name: "样式、属性与类", level: "intermediate", concept: "style、getAttribute、classList.add/remove/toggle 操作元素。", scenario: "元素状态管理。", simulate: "stylesAttributesClasses", prereq: "需先理解 DOM 元素与 CSS", prereqSims: ["domSelectMini", "cssSelector"] },
            "smooth-scrolling": { num: "M6-09", name: "平滑滚动", level: "intermediate", concept: "getBoundingClientRect + scrollTo 或 scrollIntoView 实现平滑滚动。", scenario: "页面导航。", simulate: "smoothScrolling", prereq: "需先掌握 DOM 选择与元素坐标", prereqSims: ["domSelectMini"] },
            "event-types-handlers": { num: "M6-10", name: "事件类型与事件处理器", level: "intermediate", concept: "addEventListener vs on-属性，removeEventListener 解绑。", scenario: "事件绑定管理。", simulate: "eventTypesHandlers", prereq: "需先理解事件监听与回调函数", prereqSims: ["callbackMini", "domSelectMini"] },
            "event-propagation": { num: "M6-11", name: "事件传播：冒泡与捕获", level: "advanced", concept: "事件经历捕获→目标→冒泡三阶段，stopPropagation 可阻止。", scenario: "理解事件流。", simulate: "eventPropagation", prereq: "需先理解 DOM 树与事件监听", prereqSims: ["eventBubbleMini", "htmlDomTree"] },
            "event-delegation": { num: "M6-12", name: "事件委托：实现页面导航", level: "advanced", concept: "在共同父元素监听，借冒泡用 e.target 判断来源。", scenario: "高效事件管理。", simulate: "eventDelegation", prereq: "需先理解事件冒泡", prereqSims: ["eventDelegateMini", "eventBubbleMini"] },
            "dom-traversing": { num: "M6-13", name: "DOM 遍历", level: "intermediate", concept: "closest/parentElement/children/siblings 在树中上下查找。", scenario: "相对定位元素。", simulate: "domTraversing", prereq: "需先理解 DOM 树的父子兄弟关系", prereqSims: ["htmlDomTree", "domSelectMini"] },
            "building-tabs": { num: "M6-14", name: "构建标签页组件", level: "advanced", concept: "用事件委托 + 切换激活类实现标签页交互。", scenario: "标签页 UI。", simulate: "buildingTabs", prereq: "需先掌握事件委托与类操作", prereqSims: ["eventDelegateMini", "domSelectMini"] },
            "passing-args-handlers": { num: "M6-15", name: "向事件处理器传参", level: "intermediate", concept: "用 bind 或闭包给 handler 预设参数，this 收到额外数据。", scenario: "复用处理器。", simulate: "passingArgsHandlers", prereq: "需先理解事件处理器与 this/bind", prereqSims: ["callbackMini", "thisBindingMini"] },
            "sticky-nav-scroll": { num: "M6-16", name: "实现粘性导航：scroll 事件", level: "advanced", concept: "监听 window scroll，超过阈值时给导航加 sticky 类。", scenario: "吸顶导航。", simulate: "stickyNavScroll", prereq: "需先掌握 scroll 事件监听", prereqSims: ["callbackMini", "domSelectMini"] },
            "intersection-observer": { num: "M6-17", name: "Intersection Observer API", level: "advanced", concept: "异步观察元素与视口的交叉，比 scroll 事件更高效。", scenario: "懒加载、滚动动画。", simulate: "intersectionObserver", prereq: "需先理解回调与异步观察", prereqSims: ["callbackMini", "domSelectMini"] },
            "reveal-on-scroll": { num: "M6-18", name: "滚动显现元素", level: "intermediate", concept: "用 Observer 在元素进入视口时移除隐藏类淡入。", scenario: "滚动动画。", simulate: "revealOnScroll", prereq: "需先掌握 Observer 与类操作", prereqSims: ["callbackMini", "domSelectMini"] },
            "lazy-loading-images": { num: "M6-19", name: "图片懒加载", level: "advanced", concept: "先加载低清占位，进入视口时换高清 src 并去模糊。", scenario: "性能优化。", simulate: "lazyLoadingImages", prereq: "需先掌握 Observer 与 DOM 属性操作", prereqSims: ["callbackMini", "domSelectMini"] },
            "building-slider": { num: "M6-20", name: "构建滑块组件", level: "advanced", concept: "用 transform: translateX 切换幻灯片，配点与方向键。", scenario: "轮播图。", simulate: "buildingSlider", prereq: "需先掌握 DOM 操作与事件监听", prereqSims: ["domSelectMini", "eventBubbleMini"] },
            "lifecycle-dom-events": { num: "M6-21", name: "生命周期 DOM 事件", level: "intermediate", concept: "DOMContentLoaded、load、beforeunload 三个生命周期事件。", scenario: "页面加载时机。", simulate: "lifecycleDomEvents", prereq: "需先理解事件监听与页面加载", prereqSims: ["callbackMini", "browserRender"] },
            "defer-async": { num: "M6-22", name: "高效脚本加载：defer 与 async", level: "intermediate", concept: "async 下载完即执行不保序；defer 下载后等解析完按序执行。", scenario: "脚本加载优化。", simulate: "deferAsync", prereq: "需先了解浏览器解析与脚本加载", prereqSims: ["browserRender", "htmlDomTree"] }
        }
    },

    // ============ 模块七：运行机制（第 08 章）10 ============
    engine: {
        title: "⚙️ 模块七 · 运行机制（引擎·上下文·this·内存）",
        topics: {
            "js-high-level": { num: "M7-01", name: "JS 高层概览", level: "basic", concept: "JS 是高级、垃圾回收、解释/JIT 编译、多范式、单线程的语言。", scenario: "建立全局认知。", simulate: "jsHighLevel", prereq: "无特殊前置，建立全局认知即可", prereqSims: ["callStackMini"] },
            "engine-runtime": { num: "M7-02", name: "JS 引擎与运行时", level: "intermediate", concept: "引擎含调用栈与堆；运行时还含 Web API、回调队列、事件循环。", scenario: "理解执行环境。", simulate: "engineRuntime", prereq: "需先了解调用栈与事件循环概念", prereqSims: ["callStackMini", "eventLoopMini"] },
            "execution-context": { num: "M7-03", name: "执行上下文与调用栈", level: "advanced", concept: "每次函数调用创建执行上下文压入调用栈，含变量环境、作用域链、this。", scenario: "代码如何执行。", simulate: "executionContext", prereq: "需先理解函数调用与调用栈", prereqSims: ["callStackMini", "executionContextMini"] },
            "scope-scope-chain": { num: "M7-04", name: "作用域与作用域链", level: "advanced", concept: "全局/函数/块级作用域；内层沿作用域链向外查找变量。", scenario: "变量可见性。", simulate: "scopeChainSim", prereq: "需先理解作用域与变量查找", prereqSims: ["scopeChainMini", "scopeMini"] },
            "hoisting-tdz": { num: "M7-05", name: "变量环境：提升与 TDZ", level: "advanced", concept: "var 提升为 undefined，函数声明整体提升，let/const 处于暂时性死区。", scenario: "理解声明时机。", simulate: "hoistingTdz", prereq: "需先理解变量声明与执行上下文", prereqSims: ["hoistingMini", "executionContextMini"] },
            "this-keyword": { num: "M7-06", name: "this 关键字", level: "intermediate", concept: "this 取决于调用方式：方法调用指向对象，普通调用为 undefined（严格）。", scenario: "理解 this 指向。", simulate: "thisKeyword", prereq: "需先理解函数调用方式与对象方法", prereqSims: ["thisBindingMini", "objectBasicMini"] },
            "regular-vs-arrow": { num: "M7-07", name: "常规函数 vs 箭头函数", level: "intermediate", concept: "箭头函数无自己的 this/arguments，从外层词法继承 this。", scenario: "选择函数形式。", simulate: "regularVsArrow", prereq: "需先理解 this 绑定与箭头函数", prereqSims: ["thisBindingMini", "functionMachine"] },
            "primitives-vs-objects": { num: "M7-08", name: "内存管理：原始值 vs 对象", level: "intermediate", concept: "原始值存于调用栈，对象存于堆，变量持有堆地址引用。", scenario: "理解赋值与拷贝。", simulate: "primitivesVsObjects", prereq: "需先理解数据类型与变量", prereqSims: ["memoryModelMini", "dataTypeIntuition"] },
            "object-references": { num: "M7-09", name: "对象引用：浅拷贝 vs 深拷贝", level: "advanced", concept: "展开做浅拷贝只复制一层，structuredClone 做深拷贝。", scenario: "安全复制对象。", simulate: "objectReferences", prereq: "需先理解原始值与对象的内存模型", prereqSims: ["memoryModelMini", "objectBasicMini"] },
            "garbage-collection": { num: "M7-10", name: "内存管理：垃圾回收", level: "advanced", concept: "标记-清除算法从根出发回收不可达对象，避免内存泄漏。", scenario: "内存生命周期。", simulate: "garbageCollection", prereq: "需先理解内存模型与对象引用", prereqSims: ["memoryModelMini", "gcMini"] }
        }
    },

    // ============ 模块八：面向对象（第 14 章）16 ============
    oop: {
        title: "🧬 模块八 · 面向对象（原型·类·继承）",
        topics: {
            "what-is-oop": { num: "M8-01", name: "什么是面向对象编程", level: "basic", concept: "用类作蓝图创建对象实例；四大支柱：抽象/封装/继承/多态。", scenario: "OOP 思想。", simulate: "whatIsOop", prereq: "需先理解对象与封装的直觉", prereqSims: ["objectBasicMini"] },
            "oop-in-js": { num: "M8-02", name: "JS 中的 OOP（原型）", level: "intermediate", concept: "JS 用原型实现 OOP，对象通过原型链委托访问方法。", scenario: "理解 JS 的 OOP。", simulate: "oopInJs", prereq: "需先理解对象与原型概念", prereqSims: ["objectBasicMini", "prototypeChainMini"] },
            "constructor-functions": { num: "M8-03", name: "构造函数与 new 运算符", level: "intermediate", concept: "new 创建空对象、绑定 this、连接原型、返回对象四步。", scenario: "创建实例。", simulate: "constructorFunctions", prereq: "需先理解函数、this 与 new", prereqSims: ["functionMachine", "thisBindingMini"] },
            "prototypes": { num: "M8-04", name: "原型", level: "advanced", concept: "每个构造函数有 prototype，实例共享其上的方法。", scenario: "方法共享。", simulate: "prototypes", prereq: "需先理解构造函数与对象", prereqSims: ["prototypeChainMini", "objectBasicMini"] },
            "prototypal-inheritance": { num: "M8-05", name: "原型继承与原型链", level: "advanced", concept: "实例 __proto__ 指向构造函数 prototype，逐级向上查找。", scenario: "属性查找机制。", simulate: "prototypalInheritance", prereq: "需先理解原型与原型链", prereqSims: ["prototypeChainMini", "inheritanceMini"] },
            "prototypal-inheritance-builtins": { num: "M8-06", name: "内置对象的原型继承", level: "advanced", concept: "数组等内置对象也走原型链，可（谨慎）扩展原型。", scenario: "理解内置原型。", simulate: "prototypalInheritanceBuiltins", prereq: "需先理解原型链查找机制", prereqSims: ["prototypeChainMini"] },
            "es6-classes": { num: "M8-07", name: "ES6 类", level: "intermediate", concept: "class 是构造函数 + 原型的语法糖，方法自动挂在 prototype。", scenario: "现代 OOP 语法。", simulate: "es6Classes", prereq: "需先理解构造函数与原型", prereqSims: ["classMini", "prototypeChainMini"] },
            "setters-getters": { num: "M8-08", name: "setter 与 getter", level: "intermediate", concept: "用 get/set 把方法当属性访问，可校验与计算。", scenario: "受控属性访问。", simulate: "settersGetters", prereq: "需先掌握类与对象方法", prereqSims: ["classMini", "objectBasicMini"] },
            "static-methods": { num: "M8-09", name: "静态方法", level: "intermediate", concept: "static 方法挂在类本身而非实例，如 Array.from。", scenario: "工具方法。", simulate: "staticMethods", prereq: "需先理解类与实例的区别", prereqSims: ["classMini"] },
            "object-create": { num: "M8-10", name: "Object.create", level: "advanced", concept: "直接指定原型创建对象，不经过构造函数。", scenario: "纯原型继承。", simulate: "objectCreate", prereq: "需先理解原型与原型链", prereqSims: ["prototypeChainMini", "objectBasicMini"] },
            "inheritance-constructor": { num: "M8-11", name: "类间继承：构造函数方式", level: "advanced", concept: "用 Parent.call(this) + Object.create 串联原型链实现继承。", scenario: "ES5 继承。", simulate: "inheritanceConstructor", prereq: "需先掌握构造函数与原型链", prereqSims: ["prototypeChainMini", "inheritanceMini"] },
            "inheritance-es6": { num: "M8-12", name: "类间继承：ES6 类方式", level: "advanced", concept: "extends + super 简洁实现继承，super 调用父构造与方法。", scenario: "现代继承。", simulate: "inheritanceEs6", prereq: "需先掌握 ES6 类", prereqSims: ["classMini", "inheritanceMini"] },
            "inheritance-object-create": { num: "M8-13", name: "类间继承：Object.create 方式", level: "advanced", concept: "手动用 Object.create 链接对象原型实现继承。", scenario: "理解继承本质。", simulate: "inheritanceObjectCreate", prereq: "需先理解 Object.create 与原型链", prereqSims: ["prototypeChainMini", "inheritanceMini"] },
            "encapsulation-private": { num: "M8-14", name: "封装：私有类字段与方法", level: "advanced", concept: "# 前缀声明真正私有的字段与方法，外部不可访问。", scenario: "数据保护。", simulate: "encapsulationPrivate", prereq: "需先理解类与封装思想", prereqSims: ["classMini", "encapsulationMini"] },
            "chaining-methods": { num: "M8-15", name: "链式方法", level: "intermediate", concept: "方法返回 this 即可链式调用（如 deposit().withdraw()）。", scenario: "流式 API。", simulate: "chainingMethods", prereq: "需先理解类方法与 this 返回", prereqSims: ["classMini", "methodChainMini"] },
            "es6-classes-summary": { num: "M8-16", name: "ES6 类总结", level: "intermediate", concept: "汇总类的字段、方法、继承、封装、链式等要点。", scenario: "OOP 复习。", simulate: "es6ClassesSummary", prereq: "需先学完类的各项特性", prereqSims: ["classMini", "inheritanceMini"] }
        }
    },

    // ============ 模块九：异步编程（第 16 章）18 ============
    async: {
        title: "⏳ 模块九 · 异步编程（回调·Promise·async/await·AJAX）",
        topics: {
            "async-ajax-api": { num: "M9-01", name: "异步 JS、AJAX 与 API", level: "basic", concept: "异步代码不阻塞主线程；AJAX 向 API 请求数据后再处理。", scenario: "数据获取概念。", simulate: "asyncAjaxApi", prereq: "需先理解函数、回调与 HTTP 请求", prereqSims: ["callbackMini", "httpBasic"] },
            "first-ajax-xhr": { num: "M9-02", name: "第一个 AJAX 调用：XMLHttpRequest", level: "intermediate", concept: "用 XMLHttpRequest open/send 发请求，load 事件里解析响应。", scenario: "老式 AJAX。", simulate: "firstAjaxXhr", prereq: "需先理解回调与 HTTP 请求响应", prereqSims: ["ajaxFetchMini", "httpBasic"] },
            "how-web-works": { num: "M9-03", name: "Web 工作原理：请求与响应", level: "intermediate", concept: "DNS 解析→TCP/IP 建连→HTTP 请求→服务器响应的全过程。", scenario: "理解网络通信。", simulate: "howWebWorks", prereq: "需先了解 HTTP 请求与响应", prereqSims: ["httpBasic"] },
            "callback-hell": { num: "M9-04", name: "回调地狱", level: "intermediate", concept: "嵌套回调形成难以维护的金字塔结构。", scenario: "引出 Promise。", simulate: "callbackHell", prereq: "需先理解回调函数的嵌套", prereqSims: ["callbackMini"] },
            "promises-fetch": { num: "M9-05", name: "Promise 与 Fetch API", level: "intermediate", concept: "Promise 是异步结果的占位容器；fetch 返回 Promise。", scenario: "现代异步。", simulate: "promisesFetch", prereq: "需先理解回调与异步请求", prereqSims: ["promiseStateMini", "ajaxFetchMini"] },
            "consuming-promises": { num: "M9-06", name: "消费 Promise", level: "intermediate", concept: "用 then 注册成功回调，链式处理 response.json()。", scenario: "处理异步结果。", simulate: "consumingPromises", prereq: "需先理解 Promise 状态机", prereqSims: ["promiseStateMini"] },
            "chaining-promises": { num: "M9-07", name: "链接 Promise", level: "advanced", concept: "在 then 里返回新 Promise，扁平链接避免回调地狱。", scenario: "顺序异步。", simulate: "chainingPromises", prereq: "需先掌握消费 Promise 与 then", prereqSims: ["promiseStateMini"] },
            "handling-rejections": { num: "M9-08", name: "处理被拒绝的 Promise", level: "advanced", concept: "用 catch 捕获链中任意错误，finally 收尾。", scenario: "错误处理。", simulate: "handlingRejections", prereq: "需先掌握 Promise 链", prereqSims: ["promiseStateMini"] },
            "throwing-errors": { num: "M9-09", name: "手动抛出错误", level: "advanced", concept: "fetch 不会因 404 拒绝，需检查 ok 并 throw 触发 catch。", scenario: "健壮错误处理。", simulate: "throwingErrors", prereq: "需先理解 Promise 拒绝与 catch", prereqSims: ["promiseStateMini"] },
            "event-loop": { num: "M9-10", name: "事件循环", level: "advanced", concept: "调用栈空时事件循环把微任务、宏任务依次推入栈执行。", scenario: "异步调度核心。", simulate: "eventLoop", prereq: "需先理解调用栈与回调队列", prereqSims: ["eventLoopMini", "callStackMini"] },
            "event-loop-practice": { num: "M9-11", name: "事件循环实战", level: "advanced", concept: "微任务（Promise）优先于宏任务（timer）执行的顺序演示。", scenario: "预测执行顺序。", simulate: "eventLoopPractice", prereq: "需先理解事件循环与微/宏任务", prereqSims: ["eventLoopMini"] },
            "building-promise": { num: "M9-12", name: "构建一个简单的 Promise", level: "advanced", concept: "new Promise((resolve,reject)=>{}) 自己创建并 settle Promise。", scenario: "封装异步。", simulate: "buildingPromise", prereq: "需先理解 Promise 状态机", prereqSims: ["promiseStateMini", "callbackMini"] },
            "promisifying": { num: "M9-13", name: "Promise 化 Geolocation API", level: "advanced", concept: "把基于回调的 API 包装成返回 Promise 的函数。", scenario: "改造回调 API。", simulate: "promisifying", prereq: "需先掌握 Promise 与回调 API", prereqSims: ["promiseStateMini", "callbackMini"] },
            "async-await": { num: "M9-14", name: "用 async/await 消费 Promise", level: "intermediate", concept: "async 函数里 await 暂停等待 Promise，写法像同步。", scenario: "现代异步语法。", simulate: "asyncAwait", prereq: "需先掌握 Promise 与 then 链", prereqSims: ["asyncAwaitMini", "promiseStateMini"] },
            "try-catch": { num: "M9-15", name: "try...catch 错误处理", level: "intermediate", concept: "用 try/catch 包裹 await 捕获异步错误。", scenario: "async 错误处理。", simulate: "tryCatch", prereq: "需先理解 async/await 与错误", prereqSims: ["asyncAwaitMini"] },
            "returning-async": { num: "M9-16", name: "从异步函数返回值", level: "advanced", concept: "async 函数总返回 Promise，返回值需再 then/await 取出。", scenario: "异步返回值。", simulate: "returningAsync", prereq: "需先理解 async 函数返回 Promise", prereqSims: ["asyncAwaitMini", "promiseStateMini"] },
            "running-promises-parallel": { num: "M9-17", name: "并行运行 Promise", level: "advanced", concept: "Promise.all 并行等待全部完成，任一失败即拒绝。", scenario: "并发请求。", simulate: "runningPromisesParallel", prereq: "需先掌握 Promise 与 async/await", prereqSims: ["promiseStateMini", "asyncAwaitMini"] },
            "promise-combinators": { num: "M9-18", name: "其他 Promise 组合器", level: "advanced", concept: "race 取最快、allSettled 全部结果、any 首个成功。", scenario: "高级并发控制。", simulate: "promiseCombinators", prereq: "需先理解 Promise.all 与并发", prereqSims: ["promiseStateMini", "asyncAwaitMini"] }
        }
    },

    // ============ 模块十：现代工程化（第 17 章）12 ============
    tooling: {
        title: "🏗️ 模块十 · 现代工程化（模块·NPM·打包·Babel）",
        topics: {
            "modern-js-overview": { num: "M10-01", name: "现代 JS 开发概览", level: "basic", concept: "源码经模块、打包工具、转译后产出可部署的 JS。", scenario: "工程化全貌。", simulate: "modernJsOverview", prereq: "无特殊前置，了解开发流程全貌即可", prereqSims: ["moduleMini", "bundlerMini"] },
            "modules-overview": { num: "M10-02", name: "JS 模块概览", level: "intermediate", concept: "模块是可复用代码单元，通过导入导出组合，隔离作用域。", scenario: "代码组织。", simulate: "modulesOverview", prereq: "需先理解作用域与代码复用", prereqSims: ["moduleMini", "scopeMini"] },
            "es6-modules": { num: "M10-03", name: "ES6 模块的导出与导入", level: "intermediate", concept: "命名导出/默认导出，import 静态加载，存在 live binding。", scenario: "现代模块系统。", simulate: "es6Modules", prereq: "需先理解模块概念与导入导出", prereqSims: ["moduleMini"] },
            "top-level-await": { num: "M10-04", name: "顶层 await (ES2022)", level: "advanced", concept: "模块顶层可直接用 await，会阻塞该模块及导入它的模块。", scenario: "模块级异步。", simulate: "topLevelAwait", prereq: "需先掌握 ES6 模块与 async/await", prereqSims: ["moduleMini", "asyncAwaitMini"] },
            "module-pattern": { num: "M10-05", name: "模块模式", level: "intermediate", concept: "用 IIFE + 闭包创建私有作用域并暴露公共 API（ES6 前方案）。", scenario: "传统封装。", simulate: "modulePattern", prereq: "需先理解 IIFE 与闭包", prereqSims: ["closureMini", "moduleMini"] },
            "commonjs": { num: "M10-06", name: "CommonJS 模块", level: "intermediate", concept: "Node 用 require/module.exports 同步加载模块。", scenario: "Node 模块。", simulate: "commonjs", prereq: "需先理解模块导入导出", prereqSims: ["moduleMini", "npmMini"] },
            "npm-intro": { num: "M10-07", name: "NPM 简介", level: "basic", concept: "npm 管理依赖，package.json 记录依赖与脚本。", scenario: "依赖管理。", simulate: "npmIntro", prereq: "需先理解模块与依赖概念", prereqSims: ["npmMini", "moduleMini"] },
            "parcel-npm-scripts": { num: "M10-08", name: "用 Parcel 打包与 NPM 脚本", level: "intermediate", concept: "Parcel 零配置打包，热模块替换，npm scripts 定义命令。", scenario: "打包构建。", simulate: "parcelNpmScripts", prereq: "需先理解 NPM 与打包概念", prereqSims: ["bundlerMini", "npmMini"] },
            "babel-polyfilling": { num: "M10-09", name: "配置 Babel 与 Polyfill", level: "advanced", concept: "Babel 转译新语法，core-js/regenerator 填补 API。", scenario: "兼容旧浏览器。", simulate: "babelPolyfilling", prereq: "需先理解打包工具与 JS 版本", prereqSims: ["bundlerMini"] },
            "clean-modern-js": { num: "M10-10", name: "编写整洁现代的 JS", level: "intermediate", concept: "可读、一致、DRY、命名清晰等整洁代码原则。", scenario: "代码质量。", simulate: "cleanModernJs", prereq: "需先有一定 JS 编码经验", prereqSims: ["moduleMini"] },
            "declarative-functional": { num: "M10-11", name: "声明式与函数式 JS 原则", level: "advanced", concept: "纯函数、不可变、无副作用，声明式优于命令式。", scenario: "函数式范式。", simulate: "declarativeFunctional", prereq: "需先掌握高阶函数与数组方法", prereqSims: ["hofMini", "mapFilterReduceMini"] },
            "refactoring-code": { num: "M10-12", name: "重构劣质代码", level: "intermediate", concept: "把命令式、重复的代码重构为声明式、函数式风格。", scenario: "代码改进。", simulate: "refactoringCode", prereq: "需先理解函数式与声明式风格", prereqSims: ["hofMini", "mapFilterReduceMini"] }
        }
    },

    // ============ 模块十一：项目实战（第 07/11/12/15/18 章项目步骤）34 ============
    projects: {
        title: "🚀 模块十一 · 项目实战",
        topics: {
            "guess-game-logic": { num: "M11-01", name: "猜数字：游戏逻辑", level: "basic", concept: "生成随机秘密数，读取输入比较，更新提示与分数。", scenario: "DOM + 条件实战。", simulate: "guessGameLogic", prereq: "需先掌握 DOM 选择与条件分支", prereqSims: ["domSelectMini", "booleanLogicMini"] },
            "guess-highscore-dry": { num: "M11-02", name: "猜数字：最高分与 DRY 重构", level: "basic", concept: "记录最高分，抽取重复的显示逻辑减少重复（DRY）。", scenario: "重构练习。", simulate: "guessHighscoreDry", prereq: "需先掌握 DOM 操作与函数抽取", prereqSims: ["domSelectMini", "functionMachine"] },
            "modal-window": { num: "M11-03", name: "模态窗口（classList 显隐）", level: "basic", concept: "用 classList 切换 hidden 类显隐弹窗与遮罩，多种关闭方式。", scenario: "弹窗组件。", simulate: "modalWindow", prereq: "需先掌握 DOM 选择与类操作", prereqSims: ["domSelectMini", "eventBubbleMini"] },
            "pig-game-roll": { num: "M11-04", name: "Pig Game：掷骰与玩家切换", level: "intermediate", concept: "随机掷骰，掷到 1 则切换玩家，累加当前回合分。", scenario: "游戏状态机。", simulate: "pigGameRoll", prereq: "需先掌握 DOM 操作与状态变量", prereqSims: ["domSelectMini", "variableBox"] },
            "pig-game-hold-reset": { num: "M11-05", name: "Pig Game：保存分数与重置", level: "intermediate", concept: "hold 累加到总分判胜负；reset 初始化所有状态。", scenario: "完整游戏循环。", simulate: "pigGameHoldReset", prereq: "需先掌握游戏状态与条件判断", prereqSims: ["variableBox", "booleanLogicMini"] },
            "bankist-login": { num: "M11-06", name: "Bankist App：实现登录", level: "intermediate", concept: "校验用户名与 PIN，显示界面并欢迎，更新 UI。", scenario: "登录流程。", simulate: "bankistLogin", prereq: "需先掌握数组方法与 DOM 操作", prereqSims: ["mapFilterReduceMini", "domSelectMini"] },
            "bankist-transfer": { num: "M11-07", name: "Bankist App：实现转账", level: "intermediate", concept: "校验金额与收款人，双方 movements 更新，刷新 UI。", scenario: "转账逻辑。", simulate: "bankistTransfer", prereq: "需先掌握数组方法与条件校验", prereqSims: ["mapFilterReduceMini", "booleanLogicMini"] },
            "bankist-dates-logout": { num: "M11-08", name: "Bankist App：日期与倒计时登出", level: "intermediate", concept: "显示交易日期，倒计时到 0 自动登出。", scenario: "时间与安全。", simulate: "bankistDatesLogout", prereq: "需先掌握日期与定时器", prereqSims: ["timerMini", "domSelectMini"] },
            "mapty-planning": { num: "M11-09", name: "Mapty：项目概览与规划", level: "basic", concept: "用户故事、功能、流程图驱动项目规划。", scenario: "项目规划方法。", simulate: "maptyPlanning", prereq: "无特殊前置，学习项目规划方法", prereqSims: ["consoleTool"] },
            "mapty-geolocation": { num: "M11-10", name: "Mapty：使用 Geolocation API", level: "intermediate", concept: "getCurrentPosition 获取经纬度坐标。", scenario: "定位用户。", simulate: "maptyGeolocation", prereq: "需先理解回调函数与浏览器 API", prereqSims: ["callbackMini"] },
            "mapty-leaflet-map": { num: "M11-11", name: "Mapty：用 Leaflet 显示地图", level: "intermediate", concept: "用第三方库 Leaflet 在坐标处渲染交互地图。", scenario: "集成地图库。", simulate: "maptyLeafletMap", prereq: "需先理解第三方库与回调", prereqSims: ["callbackMini", "npmMini"] },
            "mapty-map-marker": { num: "M11-12", name: "Mapty：显示地图标记", level: "intermediate", concept: "监听地图点击事件，在点击处放置标记与弹出框。", scenario: "地图交互。", simulate: "maptyMapMarker", prereq: "需先掌握事件监听与回调", prereqSims: ["callbackMini", "eventBubbleMini"] },
            "mapty-render-form": { num: "M11-13", name: "Mapty：渲染锻炼输入表单", level: "intermediate", concept: "点击地图显示表单，切换跑步/骑行字段。", scenario: "表单交互。", simulate: "maptyRenderForm", prereq: "需先掌握 DOM 操作与事件", prereqSims: ["domSelectMini", "eventBubbleMini"] },
            "mapty-architecture": { num: "M11-14", name: "Mapty：项目架构与重构", level: "advanced", concept: "用 class App 重构，constructor 里加载与绑定。", scenario: "OOP 架构。", simulate: "maptyArchitecture", prereq: "需先理解 ES6 类与 this 绑定", prereqSims: ["classMini", "thisBindingMini"] },
            "mapty-workout-classes": { num: "M11-15", name: "Mapty：用类管理锻炼数据", level: "advanced", concept: "Workout 父类与 Running/Cycling 子类继承计算配速。", scenario: "类继承实战。", simulate: "maptyWorkoutClasses", prereq: "需先掌握类的继承", prereqSims: ["classMini", "inheritanceMini"] },
            "mapty-new-workout": { num: "M11-16", name: "Mapty：创建新锻炼", level: "advanced", concept: "校验输入、按类型建对象、入数组、放标记。", scenario: "对象创建流程。", simulate: "maptyNewWorkout", prereq: "需先掌握类与输入校验", prereqSims: ["classMini", "booleanLogicMini"] },
            "mapty-render-list": { num: "M11-17", name: "Mapty：渲染锻炼列表", level: "intermediate", concept: "按类型把锻炼渲染为侧边栏列表项。", scenario: "数据渲染。", simulate: "maptyRenderList", prereq: "需先掌握模板字符串与 DOM 渲染", prereqSims: ["templateLiteralMini", "domSelectMini"] },
            "mapty-move-marker": { num: "M11-18", name: "Mapty：点击移动到标记", level: "intermediate", concept: "点击列表项用 setView 平移地图到对应坐标。", scenario: "列表与地图联动。", simulate: "maptyMoveMarker", prereq: "需先掌握事件委托与 DOM 遍历", prereqSims: ["eventDelegateMini", "domSelectMini"] },
            "mapty-localstorage": { num: "M11-19", name: "Mapty：localStorage 持久化", level: "intermediate", concept: "把锻炼存入 localStorage，刷新后恢复（注意原型丢失）。", scenario: "数据持久化。", simulate: "maptyLocalstorage", prereq: "需先理解对象序列化与原型", prereqSims: ["objectBasicMini", "prototypeChainMini"] },
            "forkify-planning": { num: "M11-20", name: "Forkify：项目概览与规划", level: "basic", concept: "MVC 架构总览、用户故事、功能与流程图规划。", scenario: "大型项目规划。", simulate: "forkifyPlanning", prereq: "无特殊前置，了解 MVC 架构思想", prereqSims: ["moduleMini"] },
            "forkify-load-recipe": { num: "M11-21", name: "Forkify：从 API 加载菜谱", level: "intermediate", concept: "用 async/await + fetch 从 API 加载菜谱数据。", scenario: "API 集成。", simulate: "forkifyLoadRecipe", prereq: "需先掌握 async/await 与 fetch", prereqSims: ["asyncAwaitMini", "ajaxFetchMini"] },
            "forkify-render-recipe": { num: "M11-22", name: "Forkify：渲染菜谱", level: "intermediate", concept: "用模板字符串把菜谱数据渲染到页面。", scenario: "视图渲染。", simulate: "forkifyRenderRecipe", prereq: "需先掌握模板字符串与 DOM 渲染", prereqSims: ["templateLiteralMini", "domSelectMini"] },
            "forkify-events": { num: "M11-23", name: "Forkify：load 与 hashchange 事件", level: "intermediate", concept: "监听 URL hash 变化加载对应菜谱，多事件复用。", scenario: "路由式加载。", simulate: "forkifyEvents", prereq: "需先掌握事件监听与回调", prereqSims: ["callbackMini", "domSelectMini"] },
            "forkify-mvc": { num: "M11-24", name: "Forkify：MVC 架构与重构", level: "advanced", concept: "Model 管数据、View 管渲染、Controller 协调三者。", scenario: "架构分层。", simulate: "forkifyMvc", prereq: "需先理解模块与类", prereqSims: ["moduleMini", "classMini"] },
            "forkify-helpers-config": { num: "M11-25", name: "Forkify：辅助函数与配置文件", level: "intermediate", concept: "抽取 helpers.js 与 config.js 集中复用逻辑与常量。", scenario: "工程化组织。", simulate: "forkifyHelpersConfig", prereq: "需先掌握模块导入导出", prereqSims: ["moduleMini"] },
            "forkify-pubsub": { num: "M11-26", name: "Forkify：发布-订阅模式", level: "advanced", concept: "View 暴露 addHandler 订阅，Controller 注入回调解耦。", scenario: "MVC 通信。", simulate: "forkifyPubsub", prereq: "需先理解回调与解耦思想", prereqSims: ["callbackMini", "classMini"] },
            "forkify-error-success": { num: "M11-27", name: "Forkify：错误与成功消息", level: "intermediate", concept: "View 基类统一 renderError/renderMessage。", scenario: "用户反馈。", simulate: "forkifyErrorSuccess", prereq: "需先掌握类继承与 DOM 渲染", prereqSims: ["classMini", "domSelectMini"] },
            "forkify-search": { num: "M11-28", name: "Forkify：实现搜索结果", level: "intermediate", concept: "读取搜索词、请求结果、渲染结果列表。", scenario: "搜索功能。", simulate: "forkifySearch", prereq: "需先掌握 async/await 与渲染", prereqSims: ["asyncAwaitMini", "domSelectMini"] },
            "forkify-pagination": { num: "M11-29", name: "Forkify：实现分页", level: "advanced", concept: "按页切片结果，渲染上一页/下一页按钮。", scenario: "分页逻辑。", simulate: "forkifyPagination", prereq: "需先掌握数组切片与事件", prereqSims: ["arrayBasicMini", "eventDelegateMini"] },
            "forkify-servings": { num: "M11-30", name: "Forkify：更新菜谱份量", level: "intermediate", concept: "按份量比例更新各配料用量并重渲染。", scenario: "数据联动。", simulate: "forkifyServings", prereq: "需先掌握数组 map 与 DOM 更新", prereqSims: ["mapFilterReduceMini", "domSelectMini"] },
            "forkify-dom-updates": { num: "M11-31", name: "Forkify：DOM 更新算法", level: "advanced", concept: "比较新旧虚拟 DOM，只更新变化的节点与属性。", scenario: "高效更新。", simulate: "forkifyDomUpdates", prereq: "需先理解 DOM 树的比较与遍历", prereqSims: ["domSelectMini", "htmlDomTree"] },
            "forkify-bookmarks": { num: "M11-32", name: "Forkify：实现书签", level: "advanced", concept: "增删书签、持久化、渲染书签列表与状态。", scenario: "收藏功能。", simulate: "forkifyBookmarks", prereq: "需先掌握数组方法与本地存储", prereqSims: ["mapFilterReduceMini", "objectBasicMini"] },
            "forkify-upload": { num: "M11-33", name: "Forkify：上传新菜谱", level: "advanced", concept: "收集表单数据、POST 上传、转换格式并渲染。", scenario: "数据上传。", simulate: "forkifyUpload", prereq: "需先掌握表单数据与 fetch 上传", prereqSims: ["ajaxFetchMini", "asyncAwaitMini"] },
            "forkify-finishing": { num: "M11-34", name: "Forkify：收尾与发布", level: "intermediate", concept: "完善加载动画、错误处理与构建发布。", scenario: "项目收尾。", simulate: "forkifyFinishing", prereq: "需先完成 Forkify 主体功能", prereqSims: ["moduleMini", "deployMini"] }
        }
    },

    // ============ 模块十二：工具·调试·命令行·Git·部署（第 01/05/06/17/19/20 章）19 ============
    devtools: {
        title: "🛠️ 模块十二 · 工具·调试·命令行·Git·部署",
        topics: {
            "editor-prettier": { num: "M12-01", name: "代码编辑器与 Prettier 配置", level: "basic", concept: "VS Code 安装扩展，Prettier 自动格式化保持风格统一。", scenario: "开发环境配置。", simulate: "editorPrettier", prereq: "无特殊前置，配置开发环境即可", prereqSims: ["consoleTool"] },
            "node-setup": { num: "M12-02", name: "安装 Node.js 与搭建开发环境", level: "basic", concept: "安装 Node、用 live-server 本地预览，配置工作流。", scenario: "环境搭建。", simulate: "nodeSetup", prereq: "无特殊前置，搭建开发环境", prereqSims: ["npmMini", "commandLineMini"] },
            "how-to-learn": { num: "M12-03", name: "如何学习编程", level: "basic", concept: "主动学习、动手实践、挑战自己、保持耐心。", scenario: "学习方法。", simulate: "howToLearn", prereq: "无特殊前置，学习方法论", prereqSims: ["consoleTool"] },
            "think-like-dev": { num: "M12-04", name: "像开发者一样思考", level: "intermediate", concept: "理解问题→拆分→研究→伪代码→编码的解题流程。", scenario: "问题解决。", simulate: "thinkLikeDev", prereq: "无特殊前置，培养解题思维", prereqSims: ["consoleTool"] },
            "use-google-mdn": { num: "M12-05", name: "善用 Google / StackOverflow / MDN", level: "basic", concept: "高效搜索、阅读 MDN 文档、参考 StackOverflow 答案。", scenario: "查阅资料。", simulate: "useGoogleMdn", prereq: "无特殊前置，学会查阅资料", prereqSims: ["consoleTool"] },
            "debugging": { num: "M12-06", name: "调试（修复错误）", level: "intermediate", concept: "识别 bug、复现、定位、修复、防止的调试流程。", scenario: "排查问题。", simulate: "debugging", prereq: "需先理解程序的执行流程", prereqSims: ["consoleTool", "callStackMini"] },
            "console-breakpoints": { num: "M12-07", name: "用控制台与断点调试", level: "intermediate", concept: "console 系列方法与开发者工具断点单步调试。", scenario: "调试工具。", simulate: "consoleBreakpoints", prereq: "需先理解调用栈与执行流程", prereqSims: ["consoleTool", "callStackMini"] },
            "ai-tools": { num: "M12-08", name: "AI 工具的兴起", level: "basic", concept: "ChatGPT 等 AI 辅助编程，需理解原理而非盲信。", scenario: "AI 辅助开发。", simulate: "aiTools", prereq: "无特殊前置，了解 AI 辅助编程", prereqSims: ["consoleTool"] },
            "html-structure": { num: "M12-09", name: "HTML 基本结构与元素", level: "basic", concept: "DOCTYPE、html/head/body、常用标签构成页面结构。", scenario: "页面骨架。", simulate: "htmlStructure", prereq: "无特殊前置，了解网页结构", prereqSims: ["htmlDomTree"] },
            "attributes-classes-ids": { num: "M12-10", name: "属性、类与 ID", level: "basic", concept: "用 class/id 标识元素，属性提供附加信息。", scenario: "元素标识。", simulate: "attributesClassesIds", prereq: "需先了解 HTML 标签结构", prereqSims: ["htmlDomTree", "cssSelector"] },
            "css-basics": { num: "M12-11", name: "CSS 基础样式", level: "basic", concept: "选择器 + 声明块设置颜色、字体、布局等样式。", scenario: "页面美化。", simulate: "cssBasics", prereq: "需先了解 HTML 与选择器", prereqSims: ["cssSelector", "htmlDomTree"] },
            "css-box-model": { num: "M12-12", name: "CSS 盒模型", level: "intermediate", concept: "content/padding/border/margin 四层构成元素盒子。", scenario: "布局基础。", simulate: "cssBoxModel", prereq: "需先掌握 CSS 基础样式", prereqSims: ["boxModelMini", "cssSelector"] },
            "command-line": { num: "M12-13", name: "命令行简介", level: "basic", concept: "cd/ls/mkdir/touch 等命令导航与操作文件系统。", scenario: "终端操作。", simulate: "commandLine", prereq: "无特殊前置，熟悉终端操作", prereqSims: ["commandLineMini"] },
            "netlify-deploy": { num: "M12-14", name: "用 Netlify 简单部署", level: "basic", concept: "拖拽文件夹到 Netlify 即可发布静态站点。", scenario: "快速部署。", simulate: "netlifyDeploy", prereq: "需先有可发布的静态文件", prereqSims: ["deployMini"] },
            "git-github-setup": { num: "M12-15", name: "配置 Git 与 GitHub", level: "basic", concept: "安装 Git、配置用户名邮箱、创建 GitHub 账号。", scenario: "版本控制准备。", simulate: "gitGithubSetup", prereq: "无特殊前置，准备版本控制环境", prereqSims: ["gitFlowMini", "commandLineMini"] },
            "git-basics": { num: "M12-16", name: "Git 基础", level: "intermediate", concept: "工作区→暂存区→仓库；add/commit/status/log 流程。", scenario: "版本管理。", simulate: "gitBasics", prereq: "需先安装并配置 Git", prereqSims: ["gitFlowMini", "commandLineMini"] },
            "push-to-github": { num: "M12-17", name: "推送到 GitHub", level: "intermediate", concept: "remote add + push 把本地仓库推送到远程。", scenario: "代码托管。", simulate: "pushToGithub", prereq: "需先掌握 Git 基础提交流程", prereqSims: ["gitFlowMini"] },
            "netlify-ci": { num: "M12-18", name: "用 Netlify 配置持续集成", level: "intermediate", concept: "连接 GitHub 仓库，push 后自动构建部署（CI/CD）。", scenario: "自动化部署。", simulate: "netlifyCi", prereq: "需先掌握 Git 推送与部署", prereqSims: ["gitFlowMini", "deployMini"] },
            "where-to-go": { num: "M12-19", name: "后续学习方向", level: "basic", concept: "框架、TypeScript、Node 后端等进阶学习路线。", scenario: "成长规划。", simulate: "whereToGo", prereq: "无特殊前置，规划进阶方向", prereqSims: ["consoleTool"] }
        }
    },

    // ============ 模块十三：全栈应用开发完整体验（用所学 JS 串成一条完整全栈主线，以待办应用贯穿）18 ============
    fullstack: {
        title: "🌐 模块十三 · 全栈应用开发完整体验",
        topics: {
            "fullstack-overview": { num: "M13-01", name: "全栈应用全景架构", level: "basic", concept: "全栈应用由浏览器(前端)、服务器(后端)、数据库三层协作，前端经 API 间接访问数据。", scenario: "建立全栈整体认知。", simulate: "fullstackOverview", prereq: "需先理解 HTTP 请求响应与浏览器渲染", prereqSims: ["httpBasic", "browserRender"] },
            "fullstack-planning": { num: "M13-02", name: "需求规划与数据建模", level: "basic", concept: "从用户故事推导功能清单，再抽象出实体的字段与类型作为前后端契约。", scenario: "动手前想清楚做什么、要哪些数据。", simulate: "fullstackPlanning", prereq: "需先理解对象与用控制台观察数据", prereqSims: ["objectBasicMini", "consoleTool"] },
            "fullstack-structure": { num: "M13-03", name: "项目结构与模块拆分", level: "intermediate", concept: "前后端分目录，用 import/export 把单一职责的模块组合起来。", scenario: "让项目职责清晰、便于维护。", simulate: "fullstackStructure", prereq: "需先理解 ES 模块与 NPM 依赖", prereqSims: ["moduleMini", "npmMini"] },
            "fullstack-frontend-ui": { num: "M13-04", name: "前端 UI 构建（DOM 渲染）", level: "basic", concept: "用 map 把数据数组拼成 HTML 写入容器，把状态变成用户看得见的界面。", scenario: "渲染待办列表界面。", simulate: "fullstackFrontendUi", prereq: "需先掌握 DOM 选择与 HTML 树结构", prereqSims: ["domSelectMini", "htmlDomTree"] },
            "fullstack-state": { num: "M13-05", name: "前端状态管理", level: "intermediate", concept: "用一个 state 对象集中保存数据作为单一数据源，所有修改都走函数。", scenario: "保持界面与数据一致。", simulate: "fullstackState", prereq: "需先掌握对象与数组基础", prereqSims: ["objectBasicMini", "arrayBasicMini"] },
            "fullstack-events": { num: "M13-06", name: "事件与用户交互", level: "intermediate", concept: "在父容器用事件委托监听一次，借冒泡处理所有子项的增删与勾选。", scenario: "驱动待办增删交互。", simulate: "fullstackEvents", prereq: "需先理解事件委托与回调函数", prereqSims: ["eventDelegateMini", "callbackMini"] },
            "fullstack-backend": { num: "M13-07", name: "后端服务器与路由", level: "intermediate", concept: "用 Node 起 HTTP 服务，按「方法 + 路径」把请求分发给对应处理函数。", scenario: "搭建后端服务入口。", simulate: "fullstackBackend", prereq: "需先理解模块与回调函数", prereqSims: ["moduleMini", "callbackMini"] },
            "fullstack-rest-api": { num: "M13-08", name: "REST API 设计", level: "intermediate", concept: "同一资源路径靠 GET/POST/PATCH/DELETE 不同方法表达增删改查。", scenario: "设计清晰的接口约定。", simulate: "fullstackRestApi", prereq: "需先理解 HTTP 请求与对象结构", prereqSims: ["httpBasic", "objectBasicMini"] },
            "fullstack-fetch": { num: "M13-09", name: "前后端通信（fetch）", level: "intermediate", concept: "前端用 fetch + async/await 发请求、等响应、解析 JSON，完成一次往返。", scenario: "让前端拿到后端数据。", simulate: "fullstackFetch", prereq: "需先掌握 fetch 与 async/await", prereqSims: ["ajaxFetchMini", "asyncAwaitMini"] },
            "fullstack-persistence": { num: "M13-10", name: "数据持久化（数据库）", level: "intermediate", concept: "后端把数据写入数据库存到磁盘，应用重启后数据依然存在。", scenario: "让数据跨会话存活。", simulate: "fullstackPersistence", prereq: "需先理解对象与键值映射", prereqSims: ["objectBasicMini", "setMapMini"] },
            "fullstack-crud": { num: "M13-11", name: "完整 CRUD 数据流", level: "advanced", concept: "一条数据从增到删，端到端走遍前端 store、API、数据库并保持一致。", scenario: "打通业务应用骨架。", simulate: "fullstackCrud", prereq: "需先掌握数组方法与 async/await", prereqSims: ["mapFilterReduceMini", "asyncAwaitMini"] },
            "fullstack-auth": { num: "M13-12", name: "用户认证与会话", level: "advanced", concept: "登录换取有时效的 token，后续请求携带它，中间件验签后放行或拒绝。", scenario: "区分用户身份与权限。", simulate: "fullstackAuth", prereq: "需先理解 HTTP 头与对象", prereqSims: ["httpBasic", "objectBasicMini"] },
            "fullstack-validation": { num: "M13-13", name: "校验与错误处理", level: "intermediate", concept: "前端校验提升体验，后端校验保证安全，try/catch 兜底意外异常。", scenario: "保障数据正确与服务健壮。", simulate: "fullstackValidation", prereq: "需先理解布尔逻辑与 Promise 拒绝", prereqSims: ["booleanLogicMini", "promiseStateMini"] },
            "fullstack-async-state": { num: "M13-14", name: "异步加载状态管理", level: "intermediate", concept: "异步请求有 loading/error/success 三态，UI 随状态切换才完整。", scenario: "避免点了没反应、转圈卡死。", simulate: "fullstackAsyncState", prereq: "需先理解 Promise 状态机与 async/await", prereqSims: ["promiseStateMini", "asyncAwaitMini"] },
            "fullstack-env-config": { num: "M13-15", name: "环境配置与密钥管理", level: "intermediate", concept: "把端口、数据库地址、密钥放进 .env，代码只读取不写死，且不进 Git。", scenario: "在开发/生产间安全切换。", simulate: "fullstackEnvConfig", prereq: "需先理解模块与控制台输出", prereqSims: ["moduleMini", "consoleTool"] },
            "fullstack-build": { num: "M13-16", name: "构建与打包", level: "intermediate", concept: "打包工具顺着 import 把多个源码模块合并、压缩成可部署的产物。", scenario: "产出浏览器高效加载的文件。", simulate: "fullstackBuild", prereq: "需先理解打包工具与 NPM 脚本", prereqSims: ["bundlerMini", "npmMini"] },
            "fullstack-deploy": { num: "M13-17", name: "部署与持续集成上线", level: "intermediate", concept: "git push 触发 CI/CD 流水线，自动跑测试、构建、发布到线上。", scenario: "自动化发版上线。", simulate: "fullstackDeploy", prereq: "需先掌握 Git 流程与部署概念", prereqSims: ["gitFlowMini", "deployMini"] },
            "fullstack-recap": { num: "M13-18", name: "全栈请求生命周期闭环", level: "advanced", concept: "把所有环节串成一条线：浏览器 → 服务器 → 数据库 → 浏览器的完整闭环。", scenario: "建立端到端全链路认知。", simulate: "fullstackRecap", prereq: "需先理解 HTTP 往返与事件循环", prereqSims: ["httpBasic", "eventLoopMini"] }
        }
    }
};

// ============ 前置知识库（按主题分组，覆盖 58 个基石概念，弹窗浏览用）============
const PREREQUISITE_DATA = {
    web: {
        title: "🌐 Web 与 HTML/CSS 基础",
        keywords: [
            { id: "html-dom-tree", name: "HTML 与 DOM 树", desc: "标签如何被解析成节点树", sim: "htmlDomTree" },
            { id: "css-selector", name: "CSS 选择器", desc: "用选择器定位元素并设样式", sim: "cssSelector" },
            { id: "browser-render", name: "浏览器渲染流程", desc: "解析 HTML/CSS 构建树再绘制", sim: "browserRender" },
            { id: "box-model", name: "CSS 盒模型", desc: "content/padding/border/margin 四层", sim: "boxModelMini" },
            { id: "http-basic", name: "HTTP 请求与响应", desc: "客户端请求、服务器响应的往返", sim: "httpBasic" }
        ]
    },
    prog: {
        title: "🧩 编程预备概念",
        keywords: [
            { id: "variable-box", name: "变量是盒子", desc: "命名容器，存放可变的值", sim: "variableBox" },
            { id: "data-type", name: "数据类型直觉", desc: "数字、字符串、布尔等值的种类", sim: "dataTypeIntuition" },
            { id: "operator-mini", name: "运算符求值", desc: "运算符对值运算产生新值", sim: "operatorMini" },
            { id: "assignment-mini", name: "赋值更新", desc: "把值绑定到变量并可更新", sim: "assignmentMini" },
            { id: "boolean-logic-mini", name: "布尔与条件", desc: "真/假驱动程序走不同分支", sim: "booleanLogicMini" },
            { id: "loop-repeat", name: "循环是重复", desc: "按条件反复执行同一段代码", sim: "loopRepeat" }
        ]
    },
    lang: {
        title: "🔤 语言核心语义",
        keywords: [
            { id: "type-coercion", name: "类型转换", desc: "运算时类型的隐式/显式转换", sim: "typeCoercionMini" },
            { id: "truthy-falsy", name: "真值与假值", desc: "哪些值在条件中视为真或假", sim: "truthyFalsyMini" },
            { id: "equality-mini", name: "相等比较", desc: "== 与 === 的差异", sim: "equalityMini" },
            { id: "template-literal", name: "模板字面量", desc: "反引号内嵌表达式拼接文本", sim: "templateLiteralMini" },
            { id: "ternary-mini", name: "三元运算符", desc: "condition ? a : b 产生值", sim: "ternaryMini" },
            { id: "switch-mini", name: "switch 分支", desc: "用 === 匹配多个 case", sim: "switchMini" }
        ]
    },
    func: {
        title: "🔧 函数与作用域",
        keywords: [
            { id: "function-machine", name: "函数是机器", desc: "输入参数、处理、输出返回值", sim: "functionMachine" },
            { id: "return-value", name: "返回值", desc: "函数把结果交还给调用处", sim: "returnValueMini" },
            { id: "callback-mini", name: "回调函数", desc: "把函数当参数交由别人调用", sim: "callbackMini" },
            { id: "hof-mini", name: "高阶函数", desc: "接收或返回函数的函数", sim: "hofMini" },
            { id: "scope-mini", name: "作用域", desc: "变量的可见范围", sim: "scopeMini" },
            { id: "scope-chain", name: "作用域链", desc: "内层沿链向外查找变量", sim: "scopeChainMini" },
            { id: "closure-mini", name: "闭包", desc: "函数记住定义时的词法环境", sim: "closureMini" },
            { id: "this-binding", name: "this 绑定", desc: "this 指向取决于谁调用", sim: "thisBindingMini" }
        ]
    },
    data: {
        title: "📦 数组与对象",
        keywords: [
            { id: "array-basic", name: "数组基础", desc: "有序集合，下标从 0 访问", sim: "arrayBasicMini" },
            { id: "object-basic", name: "对象基础", desc: "键值对集合，按名字访问", sim: "objectBasicMini" },
            { id: "destructure-mini", name: "解构赋值", desc: "按位置或键提取到变量", sim: "destructureMini" },
            { id: "spread-rest", name: "展开与剩余", desc: "... 展开元素或收集剩余", sim: "spreadRestMini" },
            { id: "iteration-mini", name: "迭代遍历", desc: "依次访问集合中的每个元素", sim: "iterationMini" },
            { id: "set-map", name: "Set 与 Map", desc: "去重集合与键值映射", sim: "setMapMini" }
        ]
    },
    array: {
        title: "🔁 数组方法",
        keywords: [
            { id: "map-filter-reduce", name: "数组三剑客", desc: "map 变换、filter 过滤、reduce 归约", sim: "mapFilterReduceMini" },
            { id: "method-chain", name: "方法链", desc: "链式串联多个数组方法", sim: "methodChainMini" },
            { id: "sort-compare", name: "排序比较", desc: "用比较函数决定元素顺序", sim: "sortCompareMini" }
        ]
    },
    engine: {
        title: "⚙️ 运行机制（引擎·上下文·内存）",
        keywords: [
            { id: "call-stack-mini", name: "调用栈", desc: "函数调用压栈、返回弹栈", sim: "callStackMini" },
            { id: "execution-context", name: "执行上下文", desc: "每次调用创建的运行环境", sim: "executionContextMini" },
            { id: "hoisting-mini", name: "提升与 TDZ", desc: "声明被提前与暂时性死区", sim: "hoistingMini" },
            { id: "memory-model", name: "栈区与堆区", desc: "原始值在栈、对象在堆", sim: "memoryModelMini" },
            { id: "gc-mini", name: "垃圾回收", desc: "回收不可达对象释放内存", sim: "gcMini" }
        ]
    },
    dom: {
        title: "🌳 DOM 与事件",
        keywords: [
            { id: "dom-select", name: "DOM 选择", desc: "用选择器拿到页面元素", sim: "domSelectMini" },
            { id: "event-bubble", name: "事件冒泡", desc: "事件从目标向外层逐级传播", sim: "eventBubbleMini" },
            { id: "event-delegate", name: "事件委托", desc: "在父元素统一监听子元素事件", sim: "eventDelegateMini" }
        ]
    },
    asyncPre: {
        title: "⏳ 异步编程",
        keywords: [
            { id: "event-loop-mini", name: "事件循环", desc: "栈空后从队列取任务执行", sim: "eventLoopMini" },
            { id: "timer-mini", name: "定时器", desc: "setTimeout/setInterval 延时执行", sim: "timerMini" },
            { id: "promise-state", name: "Promise 状态机", desc: "pending→fulfilled/rejected", sim: "promiseStateMini" },
            { id: "async-await", name: "async/await", desc: "用同步写法消费 Promise", sim: "asyncAwaitMini" },
            { id: "ajax-fetch", name: "AJAX 与 fetch", desc: "向服务器请求数据并处理", sim: "ajaxFetchMini" }
        ]
    },
    oop: {
        title: "🧬 面向对象",
        keywords: [
            { id: "prototype-chain", name: "原型链", desc: "对象沿原型链查找属性方法", sim: "prototypeChainMini" },
            { id: "class-mini", name: "类与实例", desc: "用类作蓝图创建对象实例", sim: "classMini" },
            { id: "inheritance-mini", name: "继承", desc: "子类复用并扩展父类", sim: "inheritanceMini" },
            { id: "encapsulation-mini", name: "封装", desc: "隐藏内部细节、暴露接口", sim: "encapsulationMini" }
        ]
    },
    tooling: {
        title: "🏗️ 工程化与工具链",
        keywords: [
            { id: "module-mini", name: "ES6 模块", desc: "用导入导出组合复用代码", sim: "moduleMini" },
            { id: "npm-mini", name: "NPM 包管理", desc: "管理项目依赖与脚本", sim: "npmMini" },
            { id: "bundler-mini", name: "打包工具", desc: "把多个模块打包成可部署文件", sim: "bundlerMini" },
            { id: "git-flow", name: "Git 流程", desc: "工作区→暂存区→仓库的提交流程", sim: "gitFlowMini" },
            { id: "command-line", name: "命令行", desc: "用命令导航与操作文件系统", sim: "commandLineMini" },
            { id: "deploy-mini", name: "部署上线", desc: "把站点发布到线上环境", sim: "deployMini" }
        ]
    },
    runtime: {
        title: "🛠️ 调试与开发者工具",
        keywords: [
            { id: "console-tool", name: "控制台与开发者工具", desc: "用 console 与断点观察程序", sim: "consoleTool" }
        ]
    }
};

if (typeof module !== 'undefined') module.exports = { KNOWLEDGE_DATA, PREREQUISITE_DATA };
