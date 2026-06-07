/**
 * 数据配置 - 《数据结构与算法》课程的所有模块和知识点
 *
 * 课程来源：28 章视频字幕（TXT/01 ~ TXT/28），概念级全覆盖，归并为 7 大模块。
 * 粒度约定：每个「概念课」对应一个知识点；同一主题的 C 实现 / C++ 实现 / Let's Code / Demo
 *           归并到对应概念，不单独拆条（避免冗余）。
 *
 * 维护说明：
 *   - simulate 字段必须与某个 Simulators.xxx 函数名一致
 *   - 未实现真实动画的知识点，其函数体可暂时调用 pendingSim(mod, 标题, [...要点])
 *   - level: basic | intermediate | advanced（仅用于总览页配色）
 */

const KNOWLEDGE_DATA = {
    // ============ 模块 1：基础（内存·复杂度·递归）第 1,3,4,5 章 ============
    basics: {
        title: "🧱 模块一 · 基础（内存·复杂度·递归）",
        topics: {
            "course-intro": { num: "M1-01", name: "课程导览", level: "basic", concept: "数据结构 = 数据在内存中的组织方式；分物理结构与逻辑结构两大类。", scenario: "建立全局认知。", simulate: "courseIntro", prereq: "全课程起点，无需任何前置。先建立「数据结构＝数据在内存中的组织方式」这张总地图，之后学数组、链表、树、图时才知道每种结构在解决什么问题。", prereqSims: ["memoryLayout"] },
            "stack-vs-heap": { num: "M1-02", name: "栈内存 vs 堆内存", level: "basic", concept: "主存分代码区、栈区、堆区。栈自动管理活动记录，堆由 malloc/free 手动管理。", scenario: "理解局部变量、动态分配、内存泄漏。", simulate: "stackVsHeap", prereq: "需先看过「课程导览」。理解内存分区是后面一切的地基——只有知道局部变量在栈、动态数据在堆，才能看懂链表/树为什么要 malloc 节点、为什么会内存泄漏。", prereqSims: ["memoryLayout", "pointer"] },
            "physical-logical": { num: "M1-03", name: "物理结构 vs 逻辑结构", level: "basic", concept: "物理结构（数组/链表）决定内存排布；逻辑结构（栈/队列/树/图）决定使用方式。", scenario: "选择数据结构前先分清两者。", simulate: "physicalLogical", prereq: "需先懂「栈内存 vs 堆内存」。本节区分「数据怎么存」（物理）和「数据怎么用」（逻辑）——这是选型的第一思维框架，比如栈这个逻辑结构既能用数组也能用链表实现。", prereqSims: ["arrayBasic", "stackLifo"] },
            "adt": { num: "M1-04", name: "抽象数据类型 ADT", level: "basic", concept: "ADT = 数据表示 + 操作集合，对外隐藏实现。C++ class 是其载体。", scenario: "封装与信息隐藏。", simulate: "adt", prereq: "需先理解「物理 vs 逻辑结构」。ADT 把「能做什么操作」与「内部怎么实现」分开，是后面每个数据结构（栈/队列/链表/树）统一的封装思路，解决「换实现不影响使用者」的问题。", prereqSims: ["cppClass"] },
            "time-complexity": { num: "M1-05", name: "时间复杂度增长曲线", level: "basic", concept: "比较 O(1)~O(2ⁿ) 随 n 增长的速度差异。", scenario: "评估算法可行性。", simulate: "timeComplexity", prereq: "无算法前置，会基本函数增长即可。它给你一把「尺子」衡量算法快慢——没有这把尺子，后面就无法判断二分查找为何比线性查找好、快排为何优于冒泡。", prereqSims: ["bigO", "asymptotic"] },
            "complexity-from-code": { num: "M1-06", name: "从代码推导复杂度", level: "intermediate", concept: "顺序取最高阶、循环看次数、折半看对数、嵌套相乘。", scenario: "看代码估量级。", simulate: "complexityFromCode", prereq: "需先掌握「时间复杂度增长曲线」。本节教你拿到一段代码就能口算量级，是后续分析每个算法效率的基本功，解决「看不出这段循环到底多慢」的问题。", prereqSims: ["bigO"] },
            "recursion-trace": { num: "M1-07", name: "递归的执行与追踪", level: "intermediate", concept: "递归分下行展开与上行返回两个阶段。", scenario: "理解递归执行轨迹。", simulate: "recursionTrace", prereq: "需先懂函数调用与「栈内存」。递归是后面树遍历、分治、回溯的共同思维工具，先看清它「下行展开、上行返回」的执行轨迹，才不会被层层调用绕晕。", prereqSims: ["recursionCall"] },
            "recursion-stack": { num: "M1-08", name: "递归如何使用栈", level: "intermediate", concept: "每次递归调用压入活动记录，返回时弹出，深度决定栈空间。", scenario: "递归空间复杂度与栈溢出。", simulate: "recursionStack", prereq: "需先懂「递归的执行与追踪」和「栈区」。本节揭示递归的空间代价＝最大调用深度，解释为什么递归过深会栈溢出，是评估递归算法内存的依据。", prereqSims: ["recursionCall", "stackLifo", "memoryLayout"] },
            "recursion-types": { num: "M1-09", name: "递归的种类", level: "intermediate", concept: "尾/头/树形/间接/嵌套递归，按调用位置与数量区分。", scenario: "识别递归形态。", simulate: "recursionTypes", prereq: "需先掌握「递归的执行与追踪」。认识不同递归形态（尾递归、树形递归等）能帮你判断哪种能优化、哪种会指数爆炸（如斐波那契的树形递归）。", prereqSims: ["recursionCall"] },
            "sum-natural": { num: "M1-10", name: "自然数求和递归", level: "basic", concept: "sum(n) = n + sum(n-1)，基准 sum(0)=0。", scenario: "最简单的线性递归。", simulate: "sumNatural", prereq: "需先理解「递归的执行与追踪」。这是最简单的线性递归，用来打稳「找递推式 + 写基准条件」的基本功，再去挑战阶乘、幂等更复杂的递归。", prereqSims: ["recursionCall"] },
            "factorial": { num: "M1-11", name: "阶乘递归", level: "basic", concept: "n! = n × (n-1)!，基准 0!=1。", scenario: "排列组合基础。", simulate: "factorial", prereq: "建议先做「自然数求和递归」。结构几乎一样（把加号换成乘号），用来巩固线性递归，也是后面组合数 nCr、排列计数的基础。", prereqSims: ["recursionCall"] },
            "power": { num: "M1-12", name: "幂运算递归", level: "intermediate", concept: "朴素 O(n)，快速幂折半 O(log n)。", scenario: "大整数幂、模幂。", simulate: "power", prereq: "需先懂线性递归（阶乘）和「时间复杂度」。本节对比朴素 O(n) 与快速幂 O(log n)，第一次体会「折半」带来的对数级加速，是分治思想的雏形。", prereqSims: ["recursionCall", "divideConquerMini"] },
            "taylor-series": { num: "M1-13", name: "泰勒级数与霍纳法则", level: "advanced", concept: "用递归累加 e^x 的泰勒展开，霍纳法则减少乘法次数。", scenario: "数值计算中的递归。", simulate: "taylorSeries", prereq: "需先掌握「幂运算递归」与「从代码推导复杂度」。本节展示递归在数值计算中的应用，并用霍纳法则把多次幂运算的乘法次数大幅压缩，体会算法优化的实际收益。", prereqSims: ["recursionCall"] },
            "fibonacci": { num: "M1-14", name: "斐波那契与记忆化", level: "intermediate", concept: "朴素 O(2ⁿ) 有重复子问题，记忆化降为 O(n)。", scenario: "DP 入门。", simulate: "fibonacci", prereq: "需先懂「递归的种类」（树形递归）和「时间复杂度」。它暴露重复子问题导致的指数爆炸，再用记忆化降到 O(n)——这正是动态规划的入门思想，模块七 DP 会反复用到。", prereqSims: ["recursionCall", "memoization"] },
            "ncr": { num: "M1-15", name: "组合数 nCr 递归", level: "intermediate", concept: "C(n,r)=C(n-1,r-1)+C(n-1,r)，即帕斯卡三角。", scenario: "组合计数。", simulate: "ncr", prereq: "建议先做「斐波那契与记忆化」。nCr 同样存在重叠子问题（帕斯卡三角），是练习「识别重复计算并记忆化」的又一典型，也支撑后面的组合计数问题。", prereqSims: ["recursionCall", "memoization"] },
            "tower-of-hanoi": { num: "M1-16", name: "汉诺塔", level: "advanced", concept: "n 盘从 A 经 B 到 C，移动次数 2ⁿ-1。", scenario: "递归分治经典。", simulate: "towerOfHanoi", prereq: "需先牢固掌握「递归的执行与追踪」。汉诺塔是把大问题分解为同构小问题的递归分治经典，理解它对后续分治法（归并、快排）的「分解→求解→合并」思路至关重要。", prereqSims: ["recursionCall", "divideConquerMini"] }
        }
    },

    // ============ 模块 2：C/C++ 编程基础 第 2 章 ============
    cpp: {
        title: "🧰 模块二 · C/C++ 编程基础",
        topics: {
            "arrays-basics": { num: "M2-01", name: "数组基础", level: "basic", concept: "连续内存存放同类型元素，下标从 0 开始随机访问。", scenario: "一切线性结构的起点。", simulate: "arraysBasics", prereq: "需先懂模块一的「栈内存 vs 堆内存」，知道内存是连续编址的。数组是把同类型元素挨着放、用下标 O(1) 随机访问，它是后面栈、队列、哈希表、堆等几乎所有线性结构的物理底座。", prereqSims: ["arrayBasic", "memoryLayout"] },
            "structures": { num: "M2-02", name: "结构体", level: "basic", concept: "把多个不同类型字段打包成一个整体，连续存放。", scenario: "自定义复合数据。", simulate: "structures", prereq: "需先掌握「数组基础」和基本数据类型。结构体把多个不同类型的字段打包成一个整体连续存放，是自定义复合数据的手段，也是后面链表节点、树节点的雏形。", prereqSims: ["structure", "memoryLayout"] },
            "pointers": { num: "M2-03", name: "指针", level: "basic", concept: "存储变量地址的变量，* 解引用、& 取地址。", scenario: "动态内存、链式结构。", simulate: "pointers", prereq: "需先理解模块一的「栈内存 vs 堆内存」，知道每个变量都有地址。指针就是存地址的变量，用 * 解引用、& 取地址；它是动态内存分配和链表、树等链式结构的核心，没有它就接不起一个个节点。", prereqSims: ["pointer", "memoryLayout"] },
            "reference": { num: "M2-04", name: "C++ 引用", level: "basic", concept: "变量的别名，操作引用即操作原变量。", scenario: "高效参数传递。", simulate: "referenceCpp", prereq: "建议先学完「指针」再看引用。引用是变量的别名，操作引用就是操作原变量，写法比指针更简洁安全；它主要用来做高效的参数传递，避免大对象被整体拷贝。", prereqSims: ["reference", "pointer"] },
            "pointer-to-structure": { num: "M2-05", name: "指向结构体的指针", level: "intermediate", concept: "用 -> 通过指针访问结构体成员。", scenario: "链表/树节点访问。", simulate: "pointerToStructure", prereq: "需先同时掌握「结构体」和「指针」。本节教你用 -> 通过指针访问结构体成员，这正是后面遍历链表、树时写 node->next、node->data 的关键语法。", prereqSims: ["pointer", "structure"] },
            "functions": { num: "M2-06", name: "函数", level: "basic", concept: "把一段逻辑封装成可复用单元，有参数和返回值。", scenario: "模块化编程。", simulate: "functions", prereq: "会写基本语句和变量即可。函数把一段逻辑封装成带参数和返回值的可复用单元，是模块化编程的基础，后面每个数据结构的操作（插入、删除、查找）都靠函数来组织。", prereqSims: ["paramPass"] },
            "parameter-passing": { num: "M2-07", name: "参数传递方式", level: "intermediate", concept: "传值（拷贝）、传地址（指针）、传引用（别名）三种方式。", scenario: "决定能否改到原值。", simulate: "parameterPassing", prereq: "需先学过「函数」「指针」和「C++ 引用」。本节讲传值（拷贝）、传地址（指针）、传引用（别名）三种方式，核心解决「函数内部到底能不能改到外面的原值」这个新手常搞混的问题。", prereqSims: ["paramPass", "pointer", "reference"] },
            "array-as-parameter": { num: "M2-08", name: "数组作参数", level: "intermediate", concept: "数组传参退化为指针，函数内得不到长度，需额外传 size。", scenario: "数组处理函数。", simulate: "arrayAsParameter", prereq: "需先懂「数组基础」「指针」和「参数传递方式」。数组传进函数会退化成指针，函数里拿不到真实长度，所以必须额外传一个 size；想清楚这点才能在后面写数组算法时不数错边界。", prereqSims: ["arrayBasic", "paramPass", "pointer"] },
            "structure-as-parameter": { num: "M2-09", name: "结构体作参数", level: "intermediate", concept: "传值会整体拷贝，大结构应传指针/引用。", scenario: "结构体函数。", simulate: "structureAsParameter", prereq: "需先掌握「结构体」和「参数传递方式」。结构体传值会整体拷贝、开销大，所以大结构通常传指针或引用；这是后面把节点、对象传进函数时必须有的性能常识。", prereqSims: ["structure", "paramPass"] },
            "structures-and-functions": { num: "M2-10", name: "结构体与函数（C 风格）", level: "intermediate", concept: "把数据(struct)与操作(function)分开，函数接收 struct 指针。", scenario: "面向过程的 ADT 雏形。", simulate: "structuresAndFunctions", prereq: "需先学完「结构体」「函数」和「指向结构体的指针」。本节把数据（struct）和操作（function）分开、让函数接收 struct 指针，这是面向过程实现抽象数据类型的雏形，也是下一步封装成类的过渡。", prereqSims: ["structure", "paramPass"] },
            "c-to-cpp-class": { num: "M2-11", name: "从 C 程序到 C++ 类", level: "intermediate", concept: "把 struct + 全局函数封装成 class 的成员，数据私有、操作公开。", scenario: "面向对象迁移。", simulate: "cToCppClass", prereq: "需先理解「结构体与函数（C 风格）」和模块一的「抽象数据类型 ADT」。本节把分散的 struct 加全局函数封装进一个 class，做到数据私有、操作公开，完成从面向过程到面向对象的迁移。", prereqSims: ["cppClass", "structure"] },
            "cpp-class-constructor": { num: "M2-12", name: "C++ 类与构造函数", level: "intermediate", concept: "类封装数据与方法，构造函数在创建对象时自动初始化。", scenario: "对象的创建与初始化。", simulate: "cppClassConstructor", prereq: "需先看过「从 C 程序到 C++ 类」。本节加入构造函数，让对象在创建时自动完成初始化、避免忘记赋初值；后面所有用 class 实现的数据结构都靠它来准备好初始状态。", prereqSims: ["cppClass"] },
            "template-class": { num: "M2-13", name: "模板类", level: "advanced", concept: "用类型参数 T 写通用代码，编译期为每种类型生成具体版本。", scenario: "通用数据结构。", simulate: "templateClassMain", prereq: "需先掌握「C++ 类与构造函数」。模板类用类型参数 T 写一份通用代码，编译期为每种类型生成具体版本；它是后面通用栈、队列、链表等容器能装任意类型数据的基础。", prereqSims: ["templateClass", "cppClass"] }
        }
    },

    // ============ 模块 3：数组·字符串·矩阵 第 6-10 章 ============
    linear: {
        title: "📊 模块三 · 数组·字符串·矩阵",
        topics: {
            "array-intro": { num: "M3-01", name: "数组的引入与声明", level: "basic", concept: "数组是固定大小的连续内存，需先声明类型和长度。", scenario: "线性表存储。", simulate: "arrayIntro", prereq: "需先懂模块二的「数组基础」和「栈内存 vs 堆内存」。本节正式引入数组的声明方式——先定好类型和长度，编译器才能在连续内存里划出固定大小的空间；它是整个线性结构模块的起点，后面字符串、矩阵都建立在这之上。", prereqSims: ["arrayBasic", "memoryLayout"] },
            "static-dynamic-array": { num: "M3-02", name: "静态数组 vs 动态数组", level: "intermediate", concept: "静态在栈上、大小固定；动态在堆上、可 malloc 调整。", scenario: "运行时确定大小。", simulate: "staticDynamicArray", prereq: "需先学过「数组的引入与声明」和模块二的「指针」。静态数组建在栈上、编译期定死大小，动态数组用指针在堆上 malloc、运行时才决定大小；搞清两者区别，才能解决「事先不知道要存多少个元素」的实际痛点。", prereqSims: ["arrayBasic", "pointer", "memoryLayout"] },
            "increase-array-size": { num: "M3-03", name: "增大数组容量", level: "intermediate", concept: "申请更大新数组、拷贝旧元素、释放旧数组。", scenario: "动态扩容（vector 原理）。", simulate: "increaseArraySize", prereq: "需先掌握「静态数组 vs 动态数组」和模块二的「指针」。本节讲扩容三步：申请更大的新数组、把旧元素逐个拷过去、释放旧数组；这正是 C++ vector、Java ArrayList 自动增长的底层原理，解决「数组满了怎么办」的问题。", prereqSims: ["arrayBasic", "pointer"] },
            "2d-array": { num: "M3-04", name: "二维数组", level: "intermediate", concept: "数组的数组，可静态、指针数组或双指针多种声明。", scenario: "矩阵、表格。", simulate: "twoDArray", prereq: "需先懂「数组的引入与声明」和模块二的「指针」。二维数组本质是「数组的数组」，可以用静态二维、指针数组或双指针多种方式声明；它是后面矩阵、表格类数据的存储基础，也是理解地址映射的前提。", prereqSims: ["arrayBasic", "pointer"] },
            "row-col-major": { num: "M3-05", name: "行主序与列主序映射", level: "advanced", concept: "二维下标到一维地址的映射：行主序按行排，列主序按列排。", scenario: "编译器内存布局。", simulate: "rowColMajor", prereq: "需先掌握「二维数组」。本节揭示二维下标在内存里其实是一维排布：行主序按行铺、列主序按列铺；理解这套映射能帮你看懂编译器的内存布局，也是下一节多维地址公式的基础。", prereqSims: ["arrayBasic"] },
            "nd-array-formula": { num: "M3-06", name: "多维数组地址公式", level: "advanced", concept: "n 维数组元素地址 = 基址 + 各维下标 × 各维步长之和。", scenario: "高维数据寻址。", simulate: "ndArrayFormula", prereq: "需先理解「行主序与列主序映射」。本节把二维的寻址思路推广到 n 维：元素地址＝基址＋各维下标乘以各维步长再求和；它解决高维数据（如三维体素、张量）怎么用一块连续内存精确定位的问题。", prereqSims: ["arrayBasic"] },
            "array-adt": { num: "M3-07", name: "数组 ADT", level: "intermediate", concept: "封装 arr/size/length，提供 display/insert/delete 等操作。", scenario: "完整的数组抽象。", simulate: "arrayAdt", prereq: "需先学过「数组的引入与声明」「增大数组容量」和模块一的「抽象数据类型 ADT」。本节把 arr、size、length 连同 display、insert、delete 等操作打包成一个完整的数组抽象，让使用者只管调操作、不用关心内部细节，是后面所有数组功能的统一容器。", prereqSims: ["arrayBasic", "cppClass"] },
            "array-insert-delete": { num: "M3-08", name: "数组插入与删除", level: "intermediate", concept: "插入需后移元素、删除需前移元素，均 O(n)。", scenario: "维护有序/无序表。", simulate: "arrayInsertDelete", prereq: "需先掌握「数组 ADT」和模块一的「时间复杂度增长曲线」。数组元素连续存放，所以中间插入要把后面元素整体后移、删除要整体前移，都是 O(n)；理解这个代价正是后面学链表「为什么插删更快」的对照动机。", prereqSims: ["arrayBasic", "bigO"] },
            "linear-search": { num: "M3-09", name: "线性查找及改进", level: "basic", concept: "逐个比较 O(n)，可用转置/前移改进高频元素查找。", scenario: "无序数据查找。", simulate: "linearSearch", prereq: "需先懂「数组 ADT」和模块一的「时间复杂度增长曲线」。线性查找就是从头到尾逐个比较，最坏 O(n)，还能用「找到后前移或交换」来加速高频元素；它是最朴素的查找方法，也是理解二分查找为何更快的起点。", prereqSims: ["arrayBasic", "bigO"] },
            "binary-search": { num: "M3-10", name: "二分查找", level: "intermediate", concept: "有序数组用 low/high/mid 折半，O(log n)。", scenario: "有序数据快速查找。", simulate: "binarySearch", prereq: "需先学过「线性查找及改进」，并对照模块一「幂运算递归」里的折半思想。二分查找要求数组有序，每次用 low、high、mid 把范围砍一半，做到 O(log n)；它是「有序就能加速」的代表，后面查找树、平衡树都延续这个折半思路。", prereqSims: ["binarySearchMini", "arrayBasic"] },
            "array-operations": { num: "M3-11", name: "数组常用操作", level: "intermediate", concept: "Get/Set/Max/Min/Avg/Reverse/Shift、判断有序、合并。", scenario: "数组工具函数。", simulate: "arrayOperations", prereq: "需先掌握「数组 ADT」和「数组插入与删除」。本节汇总取值、设值、求最值、求平均、反转、移位、判断有序、合并等常用操作，把数组当成一套工具函数来用；这些小操作是后面解经典题和实现集合运算的零件。", prereqSims: ["arrayBasic", "sortSwap"] },
            "array-set-operations": { num: "M3-12", name: "数组集合运算", level: "intermediate", concept: "有序数组的并集、交集、差集，归并式遍历。", scenario: "集合运算。", simulate: "arraySetOperations", prereq: "需先掌握「数组常用操作」，并懂得「数组是否有序」的判断。本节在两个有序数组上用归并式双指针遍历求并集、交集、差集；它解决集合运算问题，归并的双指针手法也直接为后面归并排序、合并有序链表打底。", prereqSims: ["arrayBasic"] },
            "array-challenges": { num: "M3-13", name: "数组经典题", level: "advanced", concept: "找缺失元素、找重复、找和为 K 的对、单扫描求最值。", scenario: "面试高频题。", simulate: "arrayChallenges", prereq: "需先综合掌握「线性查找」「数组常用操作」和模块一的「时间复杂度」。本节用找缺失元素、找重复、找和为 K 的数对、单趟扫描求最值等面试高频题，训练「一次遍历＋空间换时间」的解题套路，是把前面基础串起来实战的环节。", prereqSims: ["arrayBasic", "hashMap"] },
            "strings-intro": { num: "M3-14", name: "字符串基础操作", level: "basic", concept: "字符数组以 \\0 结尾；求长度、大小写转换、统计单词与元音。", scenario: "文本处理。", simulate: "stringsIntro", prereq: "需先掌握「数组的引入与声明」和模块二的字符类型。C 字符串就是以空字符结尾的字符数组，本节练求长度、大小写转换、统计单词与元音等基础操作；它是后面所有字符串算法（反转、回文、变位词）的入门地基。", prereqSims: ["arrayBasic"] },
            "string-reverse-palindrome": { num: "M3-15", name: "字符串反转与回文", level: "intermediate", concept: "双指针交换反转；比较判断回文。", scenario: "字符串判定。", simulate: "stringReversePalindrome", prereq: "需先学过「字符串基础操作」，并熟悉「数组常用操作」里的反转。本节用头尾双指针交换实现反转，再靠比较判断回文；双指针对撞是字符串和数组里极常用的手法，后面很多判定题都会复用。", prereqSims: ["arrayBasic"] },
            "string-duplicates-anagram": { num: "M3-16", name: "重复字符·变位词·排列", level: "advanced", concept: "用哈希或位运算找重复；判断变位词；生成全排列。", scenario: "字符串组合问题。", simulate: "stringDuplicatesAnagram", prereq: "需先掌握「字符串基础操作」与「字符串反转与回文」。本节用哈希表或位运算找重复字符、判断两串是否为变位词，并递归生成全排列；它把字符统计和递归回溯结合起来，是字符串组合类问题的进阶训练。", prereqSims: ["hashMap", "backtrackMini"] },
            "diagonal-matrix": { num: "M3-17", name: "对角矩阵", level: "intermediate", concept: "只有对角线非零，只存 n 个元素。", scenario: "特殊矩阵压缩。", simulate: "diagonalMatrix", prereq: "需先掌握「二维数组」和「行主序与列主序映射」。对角矩阵只有主对角线非零，所以没必要存整个 n×n，只存 n 个对角元素即可；它是特殊矩阵压缩存储的最简单入门，引出后面三角、对称、带状矩阵的压缩思路。", prereqSims: ["arrayBasic"] },
            "triangular-matrix": { num: "M3-18", name: "三角矩阵", level: "advanced", concept: "上/下三角矩阵的行主序、列主序压缩映射。", scenario: "节省一半存储。", simulate: "triangularMatrix", prereq: "需先学过「对角矩阵」和「行主序与列主序映射」。上/下三角矩阵约一半元素是零，本节推导用行主序或列主序把非零部分压进一维数组的下标公式，能节省近一半存储，是从对角矩阵到更复杂压缩矩阵的过渡。", prereqSims: ["arrayBasic"] },
            "symmetric-band-matrix": { num: "M3-19", name: "对称·三对角·托普利茨矩阵", level: "advanced", concept: "对称矩阵、三对角带状矩阵、Toeplitz 矩阵的压缩。", scenario: "结构化稀疏。", simulate: "symmetricBandMatrix", prereq: "需先掌握「三角矩阵」的压缩映射。本节把压缩思想推广到对称矩阵、三对角带状矩阵和托普利茨矩阵，它们都靠特定的结构规律只存少量元素；属于结构化稀疏的进阶，为下一节真正的稀疏矩阵做铺垫。", prereqSims: ["arrayBasic"] },
            "sparse-matrix": { num: "M3-20", name: "稀疏矩阵", level: "intermediate", concept: "用 (行,列,值) 三元组只存非零元素，并实现加法。", scenario: "大量零的矩阵。", simulate: "sparseMatrix", prereq: "需先理解「二维数组」和前面几节的矩阵压缩思想。当矩阵里绝大多数元素是零且分布无规律时，用 (行,列,值) 三元组只记非零元素最省空间，本节还实现三元组相加；这是处理大规模稀疏数据的实用技巧，后面链表章节还会用链表再实现一遍。", prereqSims: ["arrayBasic"] },
            "polynomial": { num: "M3-21", name: "多项式表示与运算", level: "intermediate", concept: "用 (系数,指数) 数组表示，支持求值与加法。", scenario: "符号计算。", simulate: "polynomial", prereq: "需先掌握「数组 ADT」，思路上可类比「稀疏矩阵」的只存有效项。本节用 (系数,指数) 数组表示多项式并实现求值与加法，是把数组用于符号计算的典型应用，也和稀疏存储一脉相承。", prereqSims: ["arrayBasic"] }
        }
    },

    // ============ 模块 4：链表 第 11-12 章 ============
    linkedlist: {
        title: "🔗 模块四 · 链表",
        topics: {
            "why-linked-list": { num: "M4-01", name: "为何需要链表", level: "basic", concept: "数组大小固定、扩容代价高；链表动态分配、按需增长。", scenario: "大小不定的动态表。", simulate: "whyLinkedList", prereq: "需先学过模块三的「数组插入与删除」和「增大数组容量」。本节点出数组大小固定、中间插删要整体搬迁、扩容还得申请新数组再拷贝的痛点，从而引出链表这种按需分配、插删只改指针的动态结构；它是整个链表模块的动机和起点。", prereqSims: ["arrayBasic", "linkedNode", "memoryLayout"] },
            "linked-list-basics": { num: "M4-02", name: "链表的概念与显示", level: "basic", concept: "节点 = 数据 + next 指针；遍历显示用循环或递归。", scenario: "链式存储基础。", simulate: "linkedListBasics", prereq: "需先掌握模块二的「结构体」「指针」和「指向结构体的指针」。本节用 数据加 next 指针 来定义节点，把一个个堆上的节点靠指针串成一条链子，再用循环或递归遍历显示；它是后面所有链表操作的共同基础。", prereqSims: ["linkedNode", "pointer"] },
            "ll-count-sum-max": { num: "M4-03", name: "计数·求和·最大值", level: "basic", concept: "遍历链表统计节点数、累加、求最大元素。", scenario: "链表聚合操作。", simulate: "llCountSumMax", prereq: "需先学会「链表的概念与显示」里的遍历方法。本节在 一路走 next 到空 的遍历骨架上做统计：边走边数节点个数、累加数据、记录最大值；它是练熟链表遍历套路的入门操作，后面查找、删除都复用这种走链子的手法。", prereqSims: ["linkedNode"] },
            "ll-search": { num: "M4-04", name: "链表查找及改进", level: "intermediate", concept: "线性查找节点；移到前端改进高频查找。", scenario: "链表查找。", simulate: "llSearch", prereq: "需先掌握「链表的概念与显示」，可对照模块三的「线性查找及改进」。本节从头逐个比较节点值来定位目标，并用 把命中节点移到表头 的小技巧加速高频查找；它解决在链表里找元素的基本问题，也呼应数组线性查找的思路。", prereqSims: ["linkedNode"] },
            "ll-insert": { num: "M4-05", name: "链表插入", level: "intermediate", concept: "在指定位置/头/尾插入，只改指针 O(1)（定位需遍历）。", scenario: "构建链表。", simulate: "llInsert", prereq: "需先掌握「链表的概念与显示」和模块二的「指向结构体的指针」。本节在头部、尾部或指定位置插入节点，只要改几根指针就是 O(1)（定位位置仍需遍历）；和模块三「数组插入与删除」的整体后移一对照，正好凸显链表插入快的优势。", prereqSims: ["linkedNode", "pointer"] },
            "ll-insert-sorted": { num: "M4-06", name: "有序链表插入", level: "intermediate", concept: "找到合适位置插入，保持链表有序。", scenario: "维护有序链表。", simulate: "llInsertSorted", prereq: "需先学会「链表插入」。本节先遍历找到第一个比新值大的位置，再把新节点插进去，从而始终保持链表有序；它是后面用插入法构建有序表、做有序合并和去重的基础。", prereqSims: ["linkedNode"] },
            "ll-delete": { num: "M4-07", name: "链表删除", level: "intermediate", concept: "改前驱指针跳过目标节点并释放内存。", scenario: "删除节点。", simulate: "llDelete", prereq: "需先掌握「链表插入」和模块二的「指向结构体的指针」。本节通过改前驱节点的 next 指针跳过目标节点、再释放它的内存来完成删除；记牢 先抓住前驱再改指针 这个套路，才能避免断链和内存泄漏。", prereqSims: ["linkedNode", "pointer"] },
            "ll-sorted-duplicates": { num: "M4-08", name: "判断有序·去重", level: "intermediate", concept: "一趟遍历判断是否有序；删除有序链表中的重复节点。", scenario: "链表清理。", simulate: "llSortedDuplicates", prereq: "需先学会「链表的概念与显示」和「链表删除」。本节一趟遍历比较相邻节点来判断链表是否有序，并把有序链表里值相同的重复节点删掉；它属于链表清理类操作，复用了遍历和删除两项基本功。", prereqSims: ["linkedNode"] },
            "ll-reverse": { num: "M4-09", name: "链表反转", level: "intermediate", concept: "滑动指针法或递归反转 next 指向。", scenario: "经典链表操作。", simulate: "llReverse", prereq: "需先牢固掌握「链表的概念与显示」和指针操作，递归版还要懂模块一的「递归的执行与追踪」。本节用三个滑动指针逐个掉转 next 的指向，或用递归来反转；它是最经典的链表指针练习，专门训练 别把链子弄断 的指针思维。", prereqSims: ["linkedNode", "recursionCall"] },
            "ll-concat-merge": { num: "M4-10", name: "连接与合并链表", level: "intermediate", concept: "拼接两条链表；归并两条有序链表。", scenario: "合并数据。", simulate: "llConcatMerge", prereq: "需先掌握「链表的概念与显示」和「有序链表插入」，可对照模块三的「数组集合运算」。本节把两条链表首尾相接，或用双指针归并两条有序链表成一条有序链表；这里的归并手法直接为后面的归并排序打下基础。", prereqSims: ["linkedNode"] },
            "ll-loop-detection": { num: "M4-11", name: "检测链表环", level: "advanced", concept: "快慢指针（Floyd）判断是否存在环。", scenario: "环检测。", simulate: "llLoopDetection", prereq: "需先掌握「链表的概念与显示」的遍历。本节用快慢指针（Floyd 龟兔法）一个每次走一步、一个每次走两步，两者相遇就说明链表有环；它解决 遍历链表会不会陷入死循环 的隐患，是面试里的高频考点。", prereqSims: ["linkedNode"] },
            "circular-linked-list": { num: "M4-12", name: "循环链表", level: "intermediate", concept: "尾节点指回头节点，显示/插入/删除需注意终止条件。", scenario: "轮转调度。", simulate: "circularLinkedList", prereq: "需先学完「链表的概念与显示」「链表插入」和「链表删除」。循环链表把尾节点的 next 指回头节点，所以遍历和插删时不能再拿 next 为空 当终止条件，要改成判断 是否又回到了头节点；它常用于轮转调度这类需要循环访问的场景。", prereqSims: ["linkedNode", "modCircular"] },
            "doubly-linked-list": { num: "M4-13", name: "双向链表", level: "intermediate", concept: "每节点含 prev 与 next，支持双向遍历、插入、删除、反转。", scenario: "需反向访问。", simulate: "doublyLinkedList", prereq: "需先掌握「链表的概念与显示」「链表插入」和「链表删除」。双向链表每个节点多一个 prev 指针，既能往后也能往前走，插入删除时要同时维护 prev 和 next 两组指针；它解决单链表 只能单向走、删除还得先找前驱 的不便。", prereqSims: ["linkedNode", "pointer"] },
            "ll-array-comparison": { num: "M4-14", name: "链表对比与选型", level: "intermediate", concept: "数组 vs 链表、各类链表的优劣对比。", scenario: "结构选型。", simulate: "llArrayComparison", prereq: "需先学过模块三的「数组插入与删除」以及本模块的链表插入、删除、双向链表和循环链表。本节横向对比数组和链表、各类链表在随机访问、插删效率、内存占用上的优劣；它帮你在实际问题里做出 到底该用哪种结构 的选型决策。", prereqSims: ["arrayBasic", "linkedNode"] },
            "ll-challenges": { num: "M4-15", name: "链表经典题", level: "advanced", concept: "找中间节点（快慢指针）、找两链表交点。", scenario: "面试高频题。", simulate: "llChallenges", prereq: "需先综合掌握链表遍历和「检测链表环」里的快慢指针技巧。本节用快慢指针找中间节点、找两条链表的交点等面试高频题，把前面学的指针操作串起来实战，训练 一趟遍历就把问题解决 的套路。", prereqSims: ["linkedNode"] },
            "ll-applications": { num: "M4-16", name: "链表应用：稀疏矩阵·多项式", level: "advanced", concept: "用链表表示稀疏矩阵和多项式并运算。", scenario: "链表实战。", simulate: "llApplications", prereq: "需先掌握「链表插入」「有序链表插入」和「连接与合并链表」，并对照模块三的「二维数组」。本节用链表只存非零项来表示稀疏矩阵、用链表表示多项式并做加法与乘法；它展示链表 省内存、易增删 在真实问题中的实战价值。", prereqSims: ["linkedNode", "arrayBasic"] }
        }
    },

    // ============ 模块 5：栈·队列·树·堆 第 13-19 章 ============
    treesheaps: {
        title: "🌳 模块五 · 栈·队列·树·堆",
        topics: {
            "stack-intro": { num: "M5-01", name: "栈的引入", level: "basic", concept: "只在栈顶进出的线性表，后进先出（LIFO）。", scenario: "函数调用、撤销。", simulate: "stackIntro", prereq: "需先懂模块一的「物理结构 vs 逻辑结构」和模块二「数组基础」。栈是只在一端进出、后进先出（LIFO）的逻辑结构，用来支撑函数调用、撤销操作；它是后面括号匹配、表达式求值的核心工具。", prereqSims: ["stackLifo"] },
            "stack-array": { num: "M5-02", name: "栈的数组实现", level: "basic", concept: "用数组 + top 指针实现 push/pop/peek。", scenario: "定长栈。", simulate: "stackArray", prereq: "需先掌握「栈的引入」和模块二「数组基础」。本节用数组加一个 top 指针实现 push/pop/peek，是栈最直接的落地方式，解决「栈到底怎么存」的问题，缺点是容量固定。", prereqSims: ["stackLifo","arrayBasic"] },
            "stack-linkedlist": { num: "M5-03", name: "栈的链表实现", level: "intermediate", concept: "在链表头部 push/pop，无容量限制。", scenario: "动态栈。", simulate: "stackLinkedList", prereq: "需先学过「栈的数组实现」和模块四的链表。本节改用在链表头部 push/pop，去掉了数组的容量上限，解决定长栈装不下的痛点，是动态栈的实现。", prereqSims: ["stackLifo","linkedNode"] },
            "parenthesis-matching": { num: "M5-04", name: "括号匹配", level: "intermediate", concept: "遇左括号压栈，遇右括号弹栈匹配，检查表达式合法。", scenario: "语法检查。", simulate: "parenthesisMatching", prereq: "需先掌握「栈的引入」。本节用栈处理括号：遇左括号压栈、遇右括号弹栈匹配，借助 LIFO 特性检查表达式是否合法，是栈的第一个经典应用。", prereqSims: ["stackLifo"] },
            "infix-to-postfix": { num: "M5-05", name: "中缀转后缀", level: "advanced", concept: "用栈处理运算符优先级与结合性，含括号与一元运算符。", scenario: "表达式解析。", simulate: "infixToPostfix", prereq: "需先学过「栈的引入」和「括号匹配」。本节用栈处理运算符的优先级与结合性，把人读的中缀式转成机器好算的后缀式，是表达式解析的关键一步。", prereqSims: ["stackLifo"] },
            "postfix-evaluation": { num: "M5-06", name: "后缀表达式求值", level: "intermediate", concept: "遇操作数压栈，遇运算符弹两个计算再压回。", scenario: "表达式计算。", simulate: "postfixEvaluation", prereq: "需先掌握「中缀转后缀」。本节承接上一步：遇操作数压栈、遇运算符弹两个算完再压回，最终算出表达式的值，让计算机真正完成表达式计算。", prereqSims: ["stackLifo"] },
            "queue-adt": { num: "M5-07", name: "队列 ADT", level: "basic", concept: "队尾入队、队头出队，先进先出（FIFO）。", scenario: "缓冲、调度。", simulate: "queueAdt", prereq: "需先懂模块一「抽象数据类型 ADT」，并用「栈的引入」作对照。队列是队尾进、队头出的先进先出（FIFO）结构，用于缓冲与调度；先建立它的操作约定，再去看各种实现方式。", prereqSims: ["queueFifo"] },
            "queue-array": { num: "M5-08", name: "队列的数组实现", level: "intermediate", concept: "单指针或双指针（front/rear）实现，存在假溢出问题。", scenario: "定长队列。", simulate: "queueArray", prereq: "需先掌握「队列 ADT」和模块二「数组基础」。本节用数组加 front/rear 指针实现队列，但会遇到「假溢出」——前面明明空着却报满，这个痛点正好引出下一节的循环队列。", prereqSims: ["queueFifo","arrayBasic"] },
            "circular-queue": { num: "M5-09", name: "循环队列", level: "intermediate", concept: "首尾相连取模复用空间，解决假溢出。", scenario: "固定缓冲区。", simulate: "circularQueue", prereq: "需先学过「队列的数组实现」并理解它的假溢出问题。本节让首尾相连、下标取模来复用空间，彻底解决假溢出，是固定缓冲区最常用的队列实现。", prereqSims: ["queueFifo","modCircular"] },
            "queue-linkedlist": { num: "M5-10", name: "队列的链表实现", level: "intermediate", concept: "用链表 + front/rear 指针，无容量限制。", scenario: "动态队列。", simulate: "queueLinkedList", prereq: "需先掌握「队列 ADT」和模块四的链表。本节用链表加 front/rear 指针实现队列，去掉容量上限，解决定长队列装不下的问题，是动态队列。", prereqSims: ["queueFifo","linkedNode"] },
            "deque-priority-queue": { num: "M5-11", name: "双端队列·优先队列·双栈队列", level: "advanced", concept: "DEQUE 两端可进出；优先队列按优先级出队；两个栈模拟队列。", scenario: "高级队列变体。", simulate: "dequePriorityQueue", prereq: "需先学完「栈的引入」和前面的队列实现（数组、循环、链表）。本节讲三种进阶变体：双端队列两端都能进出、优先队列按优先级出队、用两个栈模拟队列，拓展队列的玩法。", prereqSims: ["queueFifo","stackLifo","heapProperty"] },
            "tree-terminology": { num: "M5-12", name: "树的术语与计数", level: "basic", concept: "根/叶/高度/度等术语；N 节点二叉树的形态数（卡特兰数）。", scenario: "树的基础概念。", simulate: "treeTerminology", prereq: "需先懂模块一的「物理结构 vs 逻辑结构」，并复习前面线性结构作对照。本节是树的入门：先认清根、叶、高度、度等术语，并用卡特兰数算二叉树的形态数；这些概念是后面所有树章节的共同语言。", prereqSims: ["binaryTreeMini"] },
            "binary-tree-types": { num: "M5-13", name: "二叉树类型与性质", level: "intermediate", concept: "满/完全/严格二叉树，高度与节点数、内外节点关系。", scenario: "树的分类。", simulate: "binaryTreeTypes", prereq: "需先掌握「树的术语与计数」。本节给二叉树分类——满、完全、严格，并推导高度与节点数、内外节点的数量关系，是后面理解堆（完全二叉树）和各种树性质的基础。", prereqSims: ["binaryTreeMini"] },
            "n-ary-tree": { num: "M5-14", name: "n 叉树分析", level: "intermediate", concept: "每节点最多 n 个孩子，分析其节点与高度关系。", scenario: "多叉树。", simulate: "nAryTree", prereq: "需先学过「树的术语与计数」和「二叉树类型与性质」。本节把二叉树推广到每个节点最多 n 个孩子的 n 叉树，分析它的节点数与高度关系，拓宽对多分支树的认识。", prereqSims: ["binaryTreeMini"] },
            "binary-tree-representation": { num: "M5-15", name: "二叉树的表示", level: "intermediate", concept: "数组表示（下标关系）与链式表示（左右指针）。", scenario: "树的存储。", simulate: "binaryTreeRepresentation", prereq: "需先掌握「二叉树类型与性质」，以及模块二「数组基础」和「指针」。本节讲两种存树方式：数组表示（靠下标父子关系）和链式表示（左右指针）；选好存法，后面的遍历和各种操作才有载体。", prereqSims: ["binaryTreeMini","arrayBasic","pointer"] },
            "tree-traversal": { num: "M5-16", name: "二叉树遍历", level: "intermediate", concept: "前序/中序/后序（递归与迭代）、层序（用队列）。", scenario: "树处理基础。", simulate: "treeTraversal", prereq: "需先掌握「二叉树的表示」，并用到模块一的递归和本模块的队列。本节讲前序、中序、后序（递归与迭代）以及用队列实现的层序遍历，是几乎所有树算法的处理基础。", prereqSims: ["treeTraversalMini","recursionCall"] },
            "tree-from-traversal": { num: "M5-17", name: "由遍历重建树", level: "advanced", concept: "前序+中序 或 后序+中序 唯一确定一棵二叉树。", scenario: "树重建。", simulate: "treeFromTraversal", prereq: "需先熟练掌握「二叉树遍历」。本节反过来：用前序加中序、或后序加中序唯一确定一棵二叉树，解决「已知遍历序列怎么还原原树」的问题，加深对遍历本质的理解。", prereqSims: ["treeTraversalMini"] },
            "tree-height-count": { num: "M5-18", name: "树的高度与节点计数", level: "intermediate", concept: "递归求高度、节点数、叶子数。", scenario: "树的统计。", simulate: "treeHeightCount", prereq: "需先掌握「二叉树遍历」和模块一的递归。本节用递归求树的高度、节点数和叶子数，是把遍历思想用于树的统计计算，也是后面判断平衡、分析复杂度的常用工具。", prereqSims: ["binaryTreeMini","recursionCall"] },
            "bst": { num: "M5-19", name: "二叉搜索树 BST", level: "intermediate", concept: "左 < 根 < 右；查找/插入/删除平均 O(log n)，可从前序重建。", scenario: "有序动态集合。", simulate: "bst", prereq: "需先掌握「二叉树遍历」和「二叉树的表示」。BST 让左小于根、根小于右，于是查找、插入、删除平均都是 O(log n)，是实现有序动态集合的关键，也是后续平衡树的起点。", prereqSims: ["bstProperty","binaryTreeMini"] },
            "bst-drawback": { num: "M5-20", name: "BST 的缺陷", level: "intermediate", concept: "顺序插入会退化成链表，高度 O(n)，需平衡。", scenario: "引出平衡树。", simulate: "bstDrawback", prereq: "需先掌握「二叉搜索树 BST」。本节揭示 BST 的硬伤：按顺序插入会退化成一条链表、高度变成 O(n)，查找又慢回线性；这个痛点正是后面 AVL、红黑树等平衡树要解决的。", prereqSims: ["bstProperty"] },
            "avl-tree": { num: "M5-21", name: "AVL 树", level: "advanced", concept: "用 LL/LR/RL/RR 旋转保持平衡因子 ≤1，最坏 O(log n)。", scenario: "查找密集场景。", simulate: "avlTree", prereq: "需先掌握「二叉搜索树 BST」并理解「BST 的缺陷」。AVL 树用 LL/LR/RL/RR 四种旋转把平衡因子控制在 1 以内，保证最坏也是 O(log n)，专门解决 BST 退化成链表的问题，适合查找密集场景。", prereqSims: ["bstProperty","rotationMini"] },
            "23-234-tree": { num: "M5-22", name: "2-3 树与 2-3-4 树", level: "advanced", concept: "多路平衡查找树，节点可含多个键，分裂保持平衡。", scenario: "B 树前身。", simulate: "twoThreeFourTree", prereq: "需先掌握「二叉搜索树 BST」并见识过「AVL 树」的平衡思路。本节换一种平衡手段：让一个节点装多个键、通过分裂保持平衡，这就是多路平衡查找树，也是 B 树的前身和下一节红黑树的等价模型。", prereqSims: ["bstProperty"] },
            "red-black-tree": { num: "M5-23", name: "红黑树", level: "advanced", concept: "用红黑着色规则近似平衡，插入删除调整代价小，等价 2-3-4 树。", scenario: "STL map / TreeMap。", simulate: "redBlackTree", prereq: "需先学过「AVL 树」和「2-3 树与 2-3-4 树」。红黑树用红黑着色规则做近似平衡，插入删除时调整代价比 AVL 小，本质等价于 2-3-4 树；它是 C++ 的 map、Java 的 TreeMap 等工业容器的底层实现。", prereqSims: ["bstProperty","rotationMini"] },
            "heap": { num: "M5-24", name: "堆与堆排序", level: "advanced", concept: "完全二叉树 + 堆序；插入上浮、删顶下沉；堆排序 O(n log n)。", scenario: "优先队列、Top-K。", simulate: "heap", prereq: "需先理解「二叉树类型与性质」里的完全二叉树和「二叉树的表示」（数组表示）。堆是完全二叉树加堆序，插入靠上浮、删顶靠下沉，并能做到 O(n log n) 的堆排序，是优先队列和 Top-K 问题的核心结构。", prereqSims: ["heapProperty","binaryTreeMini"] },
            "heapify-priority": { num: "M5-25", name: "Heapify 与优先队列", level: "advanced", concept: "自底向上 O(n) 建堆；堆作优先队列。", scenario: "高效建堆。", simulate: "heapifyPriority", prereq: "需先掌握「堆与堆排序」。本节讲自底向上 O(n) 一次性建堆（比逐个插入更快），并把堆当作优先队列来用，解决高效建堆和按优先级取出元素的实际需求。", prereqSims: ["heapProperty"] }
        }
    },

    // ============ 模块 6：排序·哈希·图 第 20-22 章 ============
    sortgraph: {
        title: "🔀 模块六 · 排序·哈希·图",
        topics: {
            "sort-criteria": { num: "M6-01", name: "排序的分析标准", level: "basic", concept: "比较次数、交换次数、稳定性、原地与否、自适应性。", scenario: "评价排序算法。", simulate: "sortCriteria", prereq: "需先掌握模块一「时间复杂度增长曲线」和「从代码推导复杂度」。本节给排序算法立一把尺子——比较次数、交换次数、稳不稳定、是否原地、能不能自适应；有了这套标准，模块六后面每种排序的好坏才有得比。", prereqSims: ["sortSwap","bigO"] },
            "bubble-sort": { num: "M6-02", name: "冒泡排序", level: "basic", concept: "相邻比较交换，大数冒到末尾，可加标志提前结束。O(n²) 稳定。", scenario: "教学、小规模。", simulate: "bubbleSort", prereq: "需先看过「排序的分析标准」，并熟悉模块三「数组常用操作」「数组插入与删除」和模块一「时间复杂度增长曲线」。冒泡排序靠相邻两两比较、把大数一路冒到末尾，是最直观的入门排序，帮你建立对排序过程的第一印象。", prereqSims: ["sortSwap"] },
            "insertion-sort": { num: "M6-03", name: "插入排序", level: "basic", concept: "把元素插入前面已排好的部分，近乎有序时高效。O(n²) 稳定。", scenario: "小规模/近有序。", simulate: "insertionSort", prereq: "需先掌握「排序的分析标准」和模块三「数组插入与删除」（元素后移）。插入排序像理扑克牌，把当前元素插到前面已排好的部分里，遇到近乎有序的数据特别快，解决「数据基本有序时还能更省事」的问题。", prereqSims: ["sortSwap"] },
            "selection-sort": { num: "M6-04", name: "选择排序", level: "basic", concept: "每趟选最小放到前面，交换次数少。O(n²) 不稳定。", scenario: "交换代价高时。", simulate: "selectionSort", prereq: "需先掌握「排序的分析标准」和模块三「数组常用操作」里的求最值、交换。选择排序每趟从剩下的元素里挑一个最小的放到前面，最大特点是交换次数很少，适合「交换代价很高」的场景。", prereqSims: ["sortSwap"] },
            "quick-sort": { num: "M6-05", name: "快速排序", level: "advanced", concept: "选基准分区（左小右大）再递归，平均 O(n log n)。", scenario: "通用高效排序。", simulate: "quickSort", prereq: "需先掌握前面的简单排序，并打牢模块一「递归的执行与追踪」和模块七要展开的「分治」思想。快排选一个基准把数据分成左小右大两堆再各自递归，平均 O(n log n)，是实际工程里最常用的通用排序。", prereqSims: ["sortSwap","divideConquerMini","recursionCall"] },
            "merge-sort": { num: "M6-06", name: "归并排序", level: "advanced", concept: "分治拆半各自排序再合并，稳定 O(n log n)，含迭代与递归。", scenario: "稳定/外部排序。", simulate: "mergeSort", prereq: "需先掌握模块一「递归」与分治思想，并熟悉模块三「数组集合运算」或模块四「连接与合并链表」里的归并双指针。归并排序把数组拆半各自排好再合并，稳定且稳定 O(n log n)，是处理大数据和外部排序的首选。", prereqSims: ["divideConquerMini","sortSwap"] },
            "count-bucket-radix": { num: "M6-07", name: "计数·桶·基数排序", level: "advanced", concept: "非比较排序，按键分配到桶/位，O(n+k)。", scenario: "整数/定长键。", simulate: "countBucketRadix", prereq: "需先理解「排序的分析标准」和模块三「数组基础」（用下标当桶）。这三种是不靠比较的排序，按键值直接分配到桶或按位分配，能做到 O(n+k)；它解决「整数或定长键想突破比较排序 O(n log n) 下限」的问题。", prereqSims: ["arrayBasic","sortSwap"] },
            "shell-sort": { num: "M6-08", name: "希尔排序", level: "advanced", concept: "按递减间隔分组插入排序，改进插入排序。", scenario: "中等规模。", simulate: "shellSort", prereq: "需先吃透「插入排序」，因为希尔排序就是它的升级版。希尔排序按递减的间隔把元素分组做插入排序，让元素能大步前移、提前消除大量逆序，从而改进插入排序在乱序时偏慢的缺点，适合中等规模数据。", prereqSims: ["sortSwap"] },
            "hashing-intro": { num: "M6-09", name: "哈希与链地址法", level: "intermediate", concept: "哈希函数映射键到桶，冲突用链表挂接（链地址法）。", scenario: "字典、去重。", simulate: "hashingChaining", prereq: "需先掌握模块二「数组基础」和模块四的链表。哈希用一个函数把键直接算成数组下标，理想下查找接近 O(1)；冲突时在该桶挂一条链表（链地址法）。它解决「想又快又方便地做字典和去重」的核心问题。", prereqSims: ["hashMap","linkedNode"] },
            "open-addressing": { num: "M6-10", name: "开放地址法", level: "advanced", concept: "线性探测、二次探测、双重哈希解决冲突。", scenario: "紧凑哈希表。", simulate: "openAddressing", prereq: "需先掌握「哈希与链地址法」和模块二「数组基础」。开放地址法不挂链表，冲突了就按线性探测、二次探测或双重哈希在数组里另找空位；它解决链地址法要额外存指针的开销，做出更紧凑、全在一块数组里的哈希表。", prereqSims: ["hashMap","arrayBasic"] },
            "hash-functions": { num: "M6-11", name: "哈希函数设计", level: "intermediate", concept: "除留余数、折叠、平方取中；好函数应均匀分散。", scenario: "减少冲突。", simulate: "hashFunctions", prereq: "需先理解「哈希与链地址法」里冲突是怎么来的。本节专讲怎么设计哈希函数——除留余数、折叠、平方取中等，目标是让键尽量均匀分散；函数设计得好坏直接决定冲突多不多，是哈希表性能的关键。", prereqSims: ["hashMap"] },
            "graph-representation": { num: "M6-12", name: "图的表示", level: "intermediate", concept: "邻接矩阵与邻接表表示有向/无向图。", scenario: "图建模。", simulate: "graphRepresentation", prereq: "需先掌握模块三「二维数组」（用来做邻接矩阵）和模块四的链表（用来做邻接表）。本节讲怎么把有向图、无向图存进计算机：邻接矩阵直观但费内存，邻接表省空间；选好表示法，后面的 BFS、DFS 才有数据可遍历。", prereqSims: ["graphEdge","arrayBasic","linkedNode"] },
            "bfs": { num: "M6-13", name: "广度优先搜索 BFS", level: "advanced", concept: "用队列逐层扩展，可求无权图最短路。", scenario: "层级遍历。", simulate: "bfs", prereq: "需先掌握「图的表示」和模块五的「队列 ADT」。BFS 借助队列从起点一圈一圈向外扩展，先访问近的再访问远的，能在无权图里求最短路；它是图遍历的两大基本算法之一，常用于层级遍历和最短步数问题。", prereqSims: ["bfsQueue","graphEdge","queueFifo"] },
            "dfs": { num: "M6-14", name: "深度优先搜索 DFS", level: "advanced", concept: "用栈/递归一路到底再回溯。", scenario: "连通性、拓扑。", simulate: "dfs", prereq: "需先掌握「图的表示」，并懂模块五的「栈」和模块一「递归的执行与追踪」。DFS 沿一条路一直走到底再回溯，可以用栈或递归实现；它和 BFS 互补，常用于判断连通性、求拓扑排序、找路径等问题。", prereqSims: ["dfsStack","graphEdge","stackLifo"] },
            "disjoint-set": { num: "M6-15", name: "不相交子集", level: "advanced", concept: "并查集表示，用于环检测与连通分量。", scenario: "Kruskal、连通性。", simulate: "disjointSet", prereq: "需先掌握模块二「数组基础」（用数组存每个点的父亲）和模块五的「树」概念。并查集把元素分成若干不相交的集合，能极快地合并集合、查询两点是否同一组；它专门解决连通分量和环检测问题，也是模块七 Kruskal 求最小生成树的关键工具。", prereqSims: ["disjointSetMini","graphEdge"] }
        }
    },

    // ============ 模块 7：算法分析与策略 第 23-28 章 ============
    strategy: {
        title: "🧠 模块七 · 算法分析与策略",
        topics: {
            "recurrence-intro": { num: "M7-01", name: "递推关系", level: "advanced", concept: "用 T(n) 方程描述递归算法的运行时间。", scenario: "分析递归耗时。", simulate: "recurrenceIntro", prereq: "需先掌握模块一「递归的执行与追踪」「时间复杂度增长曲线」和「从代码推导复杂度」。本节教你用 T(n) 方程把递归算法的耗时写下来，这是后面解递推式、套主定理给递归算法定阶的第一步。", prereqSims: ["recursionCall","bigO"] },
            "recurrence-decreasing": { num: "M7-02", name: "递减型递推求解", level: "advanced", concept: "T(n)=T(n-1)+1 / +n、T(n)=2T(n-1)+1 的展开求解。", scenario: "递减递归分析。", simulate: "recurrenceDecreasing", prereq: "需先学会「递推关系」怎么列方程。本节专门解 T(n)=T(n-1)+1、T(n)=2T(n-1)+1 这类递减型递推，靠一层层展开累加求出复杂度，是分析『每次问题规模减一』那类递归的方法。", prereqSims: ["recursionCall"] },
            "master-decreasing": { num: "M7-03", name: "递减型主定理", level: "advanced", concept: "针对 T(n)=aT(n-b)+f(n) 的快速求阶法则。", scenario: "一眼定阶。", simulate: "masterDecreasing", prereq: "需先做过「递减型递推求解」，体会过手动展开累加有多繁琐。本节给出针对 T(n)=aT(n-b)+f(n) 的主定理，套公式就能一眼定阶，省去每次展开求和的功夫。", prereqSims: ["recursionCall","bigO"] },
            "recurrence-dividing": { num: "M7-04", name: "分治型递推求解", level: "advanced", concept: "T(n)=T(n/2)+1 / +n、T(n)=2T(n/2)+n 等的求解。", scenario: "分治算法分析。", simulate: "recurrenceDividing", prereq: "需先掌握「递推关系」和「递减型递推求解」的展开思路。本节解 T(n)=T(n/2)+1、T(n)=2T(n/2)+n 这类分治型递推，对应二分查找、归并排序等『每次问题规模折半』的算法分析。", prereqSims: ["divideConquerMini","recursionCall"] },
            "master-dividing": { num: "M7-05", name: "分治型主定理", level: "advanced", concept: "T(n)=aT(n/b)+f(n) 比较 n^(log_b a) 与 f(n) 定阶。", scenario: "分治复杂度。", simulate: "masterDividing", prereq: "需先做过「分治型递推求解」。本节给出 T(n)=aT(n/b)+f(n) 的主定理：比较 n 的 log_b a 次方和 f(n) 谁大就能直接定阶，是快速判断归并、快排等分治算法复杂度的利器。", prereqSims: ["divideConquerMini","bigO"] },
            "asymptotic-notation": { num: "M7-06", name: "渐进记号", level: "intermediate", concept: "大 O（上界）、Ω（下界）、Θ（紧界）的定义与使用。", scenario: "严谨描述复杂度。", simulate: "asymptoticNotation", prereq: "需先看过模块一「时间复杂度增长曲线」，对算法快慢有直观感受。本节给出大 O（上界）、Ω（下界）、Θ（紧界）的严谨定义，让你不再只会口头说『大概多快』，而是能精确界定算法复杂度的范围。", prereqSims: ["bigO","asymptotic"] },
            "best-worst-case": { num: "M7-07", name: "最好与最坏情况分析", level: "intermediate", concept: "同一算法在不同输入下的运行时间区间。", scenario: "全面评估算法。", simulate: "bestWorstCase", prereq: "需先掌握「渐进记号」和模块一「从代码推导复杂度」。本节分析同一个算法在不同输入下的运行时间区间——最好、最坏、平均，解决『为什么快排平均很快但最坏会退化』这类问题，帮你全面评估算法。", prereqSims: ["bigO","asymptotic"] },
            "divide-conquer": { num: "M7-08", name: "分治法", level: "advanced", concept: "分解→解子问题→合并；二分查找、归并、快排、Strassen。", scenario: "大问题拆小。", simulate: "divideConquer", prereq: "需先熟悉模块一「递归的执行与追踪」，以及模块六「归并排序」「快速排序」和模块三「二分查找」这些分治实例。本节把它们提炼成『分解→解子问题→合并』的通用范式，是后面理解一切分治算法（含 Strassen 矩阵乘法）的总纲。", prereqSims: ["divideConquerMini","recursionCall"] },
            "greedy-knapsack": { num: "M7-09", name: "贪心法与分数背包", level: "advanced", concept: "每步选当前最优；分数背包按单位价值贪心。", scenario: "优化问题。", simulate: "greedyKnapsack", prereq: "需先掌握基本的复杂度分析，并熟悉模块六的排序（贪心常要先排序）。本节是贪心策略的入门：每一步都选当前看起来最优的选择，用分数背包（按单位价值排序后贪心装）作范例；它是后面最小生成树、Dijkstra、最优合并等贪心算法的思想源头。", prereqSims: ["greedyChoice"] },
            "mst": { num: "M7-10", name: "最小生成树（Kruskal/Prim）", level: "advanced", concept: "Kruskal 按边贪心 + 并查集；Prim 按点扩展。", scenario: "网络布线。", simulate: "mst", prereq: "需先掌握贪心入门「贪心法与分数背包」、模块六「图的表示」「不相交子集」（并查集）和模块五的优先队列。最小生成树用贪心思想：Kruskal 按边权从小到大选边并用并查集判环，Prim 按点扩展用优先队列取最近点；它解决『用最小总代价把所有点连通』的网络布线类问题。", prereqSims: ["greedyChoice","graphEdge","disjointSetMini"] },
            "dijkstra": { num: "M7-11", name: "Dijkstra 最短路", level: "advanced", concept: "单源最短路，贪心 + 优先队列逐步确定最短距离。", scenario: "路径规划。", simulate: "dijkstra", prereq: "需先掌握「贪心法与分数背包」的贪心思路、模块六「图的表示」和模块五「Heapify 与优先队列」。Dijkstra 用贪心每次确定一个离起点最近的点，借优先队列加速；它解决非负权图的单源最短路，是地图导航、路径规划的核心算法。", prereqSims: ["greedyChoice","graphEdge","heapProperty"] },
            "optimal-merge": { num: "M7-12", name: "最优合并模式", level: "advanced", concept: "用贪心（霍夫曼思想）最小化合并代价。", scenario: "文件合并、编码。", simulate: "optimalMerge", prereq: "需先掌握「贪心法与分数背包」和模块五的优先队列（堆）。最优合并用贪心（霍夫曼思想）每次挑两个最小的先合并，让总合并代价最小；它解决多文件合并、最优编码这类『反复两两合并、想让总开销最低』的问题。", prereqSims: ["greedyChoice","heapProperty"] },
            "dp-intro": { num: "M7-13", name: "动态规划入门", level: "advanced", concept: "重叠子问题 + 最优子结构；递归→记忆化→填表。", scenario: "DP 思想。", simulate: "dpIntro", prereq: "需先吃透模块一「斐波那契与记忆化」，那是 DP 的雏形。本节正式引入动态规划：当问题有重叠子问题和最优子结构时，把递归改成记忆化、再改成填表自底向上算；它是后面 0/1 背包、矩阵链、LCS 等一系列 DP 问题的总入口。", prereqSims: ["dpTable","memoization"] },
            "knapsack-01": { num: "M7-14", name: "0/1 背包", level: "advanced", concept: "集合法、递归、记忆化、填表四种解法。", scenario: "资源分配。", simulate: "knapsack01", prereq: "需先掌握「动态规划入门」的填表思路（并对照模块一「斐波那契与记忆化」）。0/1 背包讲每件物品只能拿或不拿，用集合法、递归、记忆化、填表四种解法层层递进；它是资源分配类 DP 的经典模板。", prereqSims: ["dpTable","memoization"] },
            "matrix-chain": { num: "M7-15", name: "矩阵链乘法", level: "advanced", concept: "DP 求最优加括号方式，最小化标量乘法次数。", scenario: "计算优化。", simulate: "matrixChain", prereq: "需先掌握「动态规划入门」的区间填表思想。矩阵链乘法用 DP 求最优的加括号方式，让标量乘法次数最少；它是『区间型 DP』的代表，解决一串矩阵连乘怎么算最省的计算优化问题。", prereqSims: ["dpTable"] },
            "lcs": { num: "M7-16", name: "最长公共子序列 LCS", level: "advanced", concept: "DP 填表求两序列的最长公共子序列。", scenario: "diff、生物序列。", simulate: "lcs", prereq: "需先掌握「动态规划入门」的二维填表方法。LCS 用 DP 表逐格比较两个序列、求最长公共子序列；它是文本 diff、版本比对和生物基因序列比对的基础算法。", prereqSims: ["dpTable"] },
            "max-subarray": { num: "M7-17", name: "最大子段和（Kadane）", level: "advanced", concept: "DP/Kadane O(n)、分治 O(n log n) 多种解法。", scenario: "信号、金融。", simulate: "maxSubarray", prereq: "需先掌握「动态规划入门」，了解「分治法」更佳。本节求连续子数组的最大和：Kadane 用 DP 思想 O(n) 扫一遍，也能用分治 O(n log n) 解；它常用于信号处理、金融收益区间等『找最赚的一段』的问题。", prereqSims: ["dpTable","divideConquerMini"] },
            "backtracking-intro": { num: "M7-18", name: "回溯法入门", level: "advanced", concept: "递归/暴力/回溯辨析；DFS 试错 + 约束剪枝。", scenario: "组合搜索。", simulate: "backtrackingIntro", prereq: "需先掌握模块六「深度优先搜索 DFS」和模块一「递归的执行与追踪」。回溯就是带剪枝的 DFS 试错：沿一条路往下试，违反约束就回退换下一种；它是后面 N 皇后、排列、迷宫、数独等组合搜索问题的通用框架。", prereqSims: ["backtrackMini","dfsStack","recursionCall"] },
            "n-queens": { num: "M7-19", name: "N 皇后问题", level: "advanced", concept: "逐行放皇后，冲突则回退，界限函数剪枝。", scenario: "约束满足经典。", simulate: "nQueens", prereq: "需先掌握「回溯法入门」的试错回退框架。N 皇后逐行放皇后，一旦与已放的皇后冲突就回退，并用界限函数提前剪掉不可能的分支；它是约束满足问题的经典入门题。", prereqSims: ["backtrackMini"] },
            "permutation-problem": { num: "M7-20", name: "排列问题与界限函数", level: "advanced", concept: "回溯生成全排列，用界限函数剪掉无效分支。", scenario: "排列枚举。", simulate: "permutationProblem", prereq: "需先掌握「回溯法入门」，看过「N 皇后问题」的剪枝更好。本节用回溯生成全排列，并用界限函数剪掉无效分支，避免盲目枚举；它教你把回溯模板套到『枚举所有排列』这类问题上并提速。", prereqSims: ["backtrackMini"] },
            "rat-maze-sudoku": { num: "M7-21", name: "迷宫老鼠与数独求解", level: "advanced", concept: "回溯在网格中尝试路径/填数，失败即回退。", scenario: "路径搜索、约束求解。", simulate: "ratMazeSudoku", prereq: "需先掌握「回溯法入门」并做过「N 皇后问题」。本节把回溯用到网格上：迷宫老鼠尝试每个方向走、数独在空格里试填数字，走不通或填错就回退；它是回溯解决路径搜索与约束求解的综合实战。", prereqSims: ["backtrackMini"] }
        }
    },

    // ============ 模块 8：算法实战·全栈电商（综合应用，把前 7 模块结构用到真实功能上）============
    fullstack: {
        title: "🛒 模块八 · 算法实战·全栈电商",
        topics: {
            "ec-autocomplete": { num: "M8-01", name: "搜索框自动补全", level: "intermediate", concept: "把全部商品词按字符建成 Trie 前缀树，用户每输入一个字符就沿树下行，收集该前缀下的所有词作候选。", scenario: "电商搜索框、输入法联想、命令行补全。", simulate: "ecAutocomplete", prereq: "需先掌握模块五「二叉树」与树的遍历思想，了解模块一「数组/字符串」。本节解决『用户刚打一两个字就要秒出候选词』的问题：用 Trie 把公共前缀合并，查询只与输入长度有关而与词库大小无关，这是搜索框联想、敏感词匹配等功能的基石。", prereqSims: ["binaryTreeMini", "treeTraversalMini"] },
            "ec-hot-ranking": { num: "M8-02", name: "热搜榜与销量 Top-K", level: "intermediate", concept: "用大小为 K 的最小堆维护当前销量最高的 K 件商品：新值比堆顶大就替换堆顶并下沉，遍历一遍即得 Top-K。", scenario: "热搜榜、销量排行、日志取最大 N 项。", simulate: "ecHotRanking", prereq: "需先掌握模块五「堆」的堆序性质与上浮/下沉操作，了解模块七「复杂度」。本节解决『海量商品里只要前 K 名、不想全排序』的问题：最小堆让取 Top-K 从 O(n log n) 全排序降到 O(n log K)，是排行榜、推荐召回的常用手段。", prereqSims: ["heapProperty", "bigO"] },
            "ec-lru-cache": { num: "M8-03", name: "商品详情缓存淘汰 LRU", level: "advanced", concept: "哈希表负责 O(1) 定位节点，双向链表按访问顺序排列：命中就把节点移到表头，容量满时淘汰表尾最久未用的节点。", scenario: "商品详情页缓存、CDN、操作系统页面置换。", simulate: "ecLruCache", prereq: "需先掌握模块四「双向链表」的增删指针操作与模块六「哈希表」的 O(1) 查找。本节解决『缓存空间有限、该淘汰谁』的问题：哈希表 + 双向链表配合，让查询、更新、淘汰都做到 O(1)，是高并发服务缓存层的经典结构。", prereqSims: ["linkedNode", "hashMap"] },
            "ec-recommend": { num: "M8-04", name: "猜你喜欢·关系链推荐", level: "advanced", concept: "把『用户-商品-用户』建成图，从当前用户出发做 BFS 逐层扩散，第二跳邻居就是『买了相同商品的人还买了什么』的推荐来源。", scenario: "猜你喜欢、好友推荐、协同过滤召回。", simulate: "ecRecommend", prereq: "需先掌握模块六「图」的顶点/邻接表表示与 BFS 逐层遍历，了解队列。本节解决『根据关系链找相关商品/好友』的问题：BFS 按距离分层扩散，能自然给出『二度人脉』式推荐，是社交与电商召回的基础算法。", prereqSims: ["graphEdge", "bfsQueue"] },
            "ec-coupon-knapsack": { num: "M8-05", name: "凑单满减最优组合", level: "advanced", concept: "把『凑满 W 元用券最优』建模成 0/1 背包：每件商品选或不选，dp[j] 表示预算 j 下的最大优惠，逆序更新避免重复选取。", scenario: "凑单满减、预算选品、资源分配。", simulate: "ecCouponKnapsack", prereq: "需先掌握模块七「动态规划」的填表思想与状态转移，了解贪心为何在此不最优。本节解决『预算固定下怎么搭配商品让优惠最大』的问题：0/1 背包用 DP 表枚举所有可行组合，避免贪心的局部最优陷阱。", prereqSims: ["dpTable", "greedyChoice"] },
            "ec-rate-limit": { num: "M8-06", name: "秒杀接口限流", level: "intermediate", concept: "用固定大小的环形队列记录最近请求的时间戳，新请求到来时弹掉窗口外的旧时间戳，队列未满才放行——即滑动窗口限流。", scenario: "秒杀限流、API 防刷、流量整形。", simulate: "ecRateLimit", prereq: "需先掌握模块五「队列(FIFO)」与下标取模回绕的环形缓冲思想。本节解决『秒杀瞬间海量请求要挡住一部分』的问题：环形队列以 O(1) 维护『最近 1 秒内的请求数』，实现滑动窗口限流，是高并发网关的常见组件。", prereqSims: ["queueFifo", "modCircular"] },
            "ec-db-index": { num: "M8-07", name: "商品库数据库索引", level: "advanced", concept: "把商品按主键建成二叉搜索树（B+ 树的简化代表），查找/插入沿树比较下行，有序性让范围查询和等值查询都达到 O(log n)。", scenario: "数据库主键索引、有序集合、范围查询。", simulate: "ecDbIndex", prereq: "需先掌握模块五「二叉搜索树」的有序性质与模块三「二分查找」。本节解决『百万商品里按 id 秒查、按价格区间快速筛』的问题：索引用 BST/B+ 树把全表扫描的 O(n) 降到 O(log n)，是数据库高效查询的核心。", prereqSims: ["bstProperty", "binarySearchMini"] },
            "ec-pagination-sort": { num: "M8-08", name: "商品列表分页排序", level: "intermediate", concept: "用快速排序按价格/销量对结果集排序：选基准 partition 把数组分成两半再递归，排好序后按页大小切片返回当前页。", scenario: "商品列表排序、分页查询、结果集排序。", simulate: "ecPaginationSort", prereq: "需先掌握模块六「快速排序」的 partition 分区与模块七「分治」思想。本节解决『搜索结果按价格/销量排序再分页展示』的问题：快排以平均 O(n log n) 把结果集排好，再做分页切片，是列表页排序的标准做法。", prereqSims: ["sortSwap", "divideConquerMini"] },
            "ec-sensitive-filter": { num: "M8-09", name: "评论敏感词过滤", level: "intermediate", concept: "把敏感词表建成 Trie，对评论逐字符扫描，沿树匹配；命中完整词路径即判定包含敏感词并打码。", scenario: "评论/弹幕过滤、内容审核、关键词检索。", simulate: "ecSensitiveFilter", prereq: "需先了解模块五「树」与「自动补全」用到的 Trie 结构。本节解决『一段评论里快速查出是否含多个敏感词』的问题：多模式串共享前缀建成一棵 Trie，一次扫描即可匹配所有词，比逐词 indexOf 高效得多。", prereqSims: ["binaryTreeMini", "hashMap"] },
            "ec-order-pipeline": { num: "M8-10", name: "下单全链路串讲", level: "advanced", concept: "把一次完整下单拆成『搜索→选品→加购→凑单→限流→落库→推荐』，逐环点亮，串起前面各知识点对应的数据结构与算法。", scenario: "全栈应用串讲、架构总览、知识整合。", simulate: "ecOrderPipeline", prereq: "建议先把模块八前 9 个知识点都看过一遍。本节不引入新结构，而是把一次真实下单流程的每个环节与对应的数据结构/算法对应起来（搜索=Trie、热榜=堆、缓存=LRU、推荐=图 BFS、凑单=背包 DP、限流=环形队列、索引=BST、排序=快排），帮你建立『算法如何拼成一个完整全栈应用』的整体认知。", prereqSims: ["graphEdge", "hashMap", "dpTable"] }
        }
    }
};

// ============ 前置知识库（开发环境 + 复杂度记号 + 核心预备概念）============
const PREREQUISITE_DATA = {
    env: {
        title: "🛠️ 开发环境（第 3 章）",
        keywords: [
            { id: "online-compiler", name: "在线编译器", desc: "无需安装，浏览器里直接编译运行 C/C++", sim: "onlineCompiler" },
            { id: "ide-setup", name: "IDE 安装", desc: "CodeBlocks / Dev-C++ / Visual Studio / Xcode 配置", sim: "ideSetup" },
            { id: "debugging", name: "调试技巧", desc: "断点、单步、查看变量与调用栈", sim: "debugging" }
        ]
    },
    concept: {
        title: "🧩 核心预备概念",
        keywords: [
            { id: "pointer", name: "指针", desc: "存储变量地址的变量，* 取值、& 取地址", sim: "pointer" },
            { id: "structure", name: "结构体", desc: "把多个不同类型字段打包成整体", sim: "structure" },
            { id: "reference", name: "引用", desc: "C++ 中变量的别名", sim: "reference" },
            { id: "array", name: "数组", desc: "连续内存、下标随机访问", sim: "arrayBasic" },
            { id: "param-pass", name: "参数传递", desc: "传值 / 传地址 / 传引用", sim: "paramPass" },
            { id: "class", name: "类与构造函数", desc: "封装数据与方法，构造时初始化", sim: "cppClass" },
            { id: "template", name: "模板类", desc: "用类型参数写通用结构", sim: "templateClass" }
        ]
    },
    complexity: {
        title: "⏱️ 复杂度记号",
        keywords: [
            { id: "bigo", name: "大 O 记号", desc: "上界，描述最坏情况增长阶", sim: "bigO" },
            { id: "asymptotic", name: "渐进比较", desc: "n 足够大时函数增长速度排序", sim: "asymptotic" }
        ]
    }
};

if (typeof module !== 'undefined') module.exports = { KNOWLEDGE_DATA, PREREQUISITE_DATA };
