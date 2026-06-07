/**
 * 模块一 · 基础·内存·递归 —— 参考代码（C/C++）
 *
 * 结构：window.CODE_DATA.basics[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.basics.topics 的键一致。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.basics = {
    "course-intro": `// 数据结构 = 数据在内存中的组织方式
// 物理结构：数组（连续） / 链表（离散）
// 逻辑结构：栈、队列、树、图
// 本课程用 C/C++ 从零实现这些结构，重点：理解 + 会写。

#include <stdio.h>
int main() {
    // 一个最简单的 C 程序：数据 + 操作
    int data[5] = {10, 20, 30, 40, 50};   // 数据
    int sum = 0;
    for (int i = 0; i < 5; i++) sum += data[i];  // 操作
    printf("sum = %d\\n", sum);
    return 0;
}`,

    "stack-vs-heap": `#include <stdlib.h>

// fun1 在堆上申请内存并返回指针，用来演示栈帧与堆分配
int* fun1(int n) {
    int *p = (int*)malloc(n * sizeof(int));  // 堆区：手动申请
    for (int i = 0; i < n; i++) p[i] = i;
    return p;                  // fun1 返回，其栈帧弹出（堆内存仍在）
}

int main() {
    int x = 3;                 // 栈区：main 的局部变量，自动管理
    int *p = fun1(x);          // 调用 fun1，其栈帧压入调用栈
    // ... 使用 p ...
    free(p);                   // 堆内存必须手动释放，否则内存泄漏
    p = NULL;                  // 置空，避免悬空指针
    return 0;                  // main 返回，栈帧弹出
}`,

    "physical-logical": `// 物理结构：数据在内存中如何排布
int arr[5] = {10, 20, 30, 40, 50};   // 数组：连续内存

struct Node {                         // 链表：离散 + 指针串联
    int data;
    struct Node *next;
};

// 逻辑结构：数据如何被使用（建立在物理结构之上）
//   栈(LIFO) / 队列(FIFO) / 树(层级) / 图(网状)
// 例：栈既可用数组实现，也可用链表实现 —— 物理与逻辑解耦`,

    "adt": `// 抽象数据类型 ADT = 数据表示 + 操作集合，对外隐藏实现
class ArrayADT {
private:                       // 内部数据：对外隐藏
    int *arr;
    int size;
    int length;
public:                        // 公开操作：对外暴露
    ArrayADT(int sz) { arr = new int[sz]; size = sz; length = 0; }
    ~ArrayADT() { delete[] arr; }
    int  get(int i)          { return (i >= 0 && i < length) ? arr[i] : -1; }
    void set(int i, int x)   { if (i >= 0 && i < length) arr[i] = x; }
    void append(int x)       { if (length < size) arr[length++] = x; }
    int  search(int key);    // 声明：调用者无需关心内部用数组实现
};`,

    "time-complexity": `// 不同复杂度随 n 增长的差异（运算次数）
//   O(1)      常数：一步完成
//   O(log n)  对数：每次折半
//   O(n)      线性：扫描一遍
//   O(n log n)线性对数：归并/快排
//   O(n^2)    平方：双层循环
//   O(2^n)    指数：朴素递归（不可用于大 n）

int constant(int *a)            { return a[0]; }            // O(1)
int linear(int *a, int n) {                                  // O(n)
    int s = 0;
    for (int i = 0; i < n; i++) s += a[i];
    return s;
}`,

    "complexity-from-code": `// 口诀：顺序看最大项，循环看次数，折半看对数，嵌套相乘
void demo(int *a, int n) {
    int x = a[0] + a[1];                 // O(1)  常数语句

    for (int i = 0; i < n; i++)          // O(n)  单层循环
        a[i] = 0;

    for (int i = 0; i < n; i++)          // O(n^2) 双层嵌套
        for (int j = 0; j < n; j++)
            x += a[i] * a[j];

    while (n > 1) n = n / 2;             // O(log n) 每次规模折半
}`,

    "recursion-trace": `// 递归 = 下行展开 + 上行返回
void fun(int n) {
    if (n > 0) {            // 基准条件：n <= 0 时停止下行
        printf("%d ", n);  // 下行时打印：3 2 1
        fun(n - 1);        // 调用自身，规模减小
    }
}
// fun(3) 输出：3 2 1
// 下行：fun(3)->fun(2)->fun(1)->fun(0)
// 上行：fun(0)->fun(1)->fun(2)->fun(3) 依次返回`,

    "recursion-stack": `// 每次递归调用都在栈上压入一个活动记录
void fun(int n) {
    // 活动记录包含：参数 n、返回地址、局部变量
    if (n > 0) {
        printf("%d ", n);
        fun(n - 1);    // 压栈：fun(3)->fun(2)->fun(1)->fun(0)
    }
    // 返回时弹栈，释放该层活动记录
}
// 递归深度 = 最大栈高度 = 空间复杂度 O(n)
// 深度过大会导致栈溢出 (stack overflow)`,

    "recursion-types": `// 1. 尾递归：递归调用是最后一步（可优化成循环）
void tail(int n) { if (n > 0) { printf("%d", n); tail(n - 1); } }

// 2. 头递归：动作在返回时进行
void head(int n) { if (n > 0) { head(n - 1); printf("%d", n); } }

// 3. 树形递归：一次调用自身多次
int tree(int n) { if (n > 0) return tree(n-1) + tree(n-1); return 0; }

// 4. 间接递归：A 调 B，B 调 A
void A(int n); void B(int n);
void A(int n) { if (n > 0) { printf("%d", n); B(n - 1); } }
void B(int n) { if (n > 1) { printf("%d", n); A(n / 2); } }

// 5. 嵌套递归：参数本身又是一次递归
int nest(int n) { if (n > 100) return n - 10; return nest(nest(n + 11)); }`,

    "sum-natural": `// 自然数求和：sum(n) = n + sum(n-1)，基准 sum(0) = 0
int sumN(int n) {
    if (n == 0) return 0;      // 基准条件
    return n + sumN(n - 1);    // 递归：当前 n 加上前 n-1 的和
}
// sumN(5) = 5+4+3+2+1+0 = 15

// 也可用公式一步算出（O(1)）：
int sumFormula(int n) { return n * (n + 1) / 2; }`,

    "factorial": `// 阶乘：fact(n) = n * fact(n-1)，基准 fact(0) = 1
long long fact(int n) {
    if (n == 0) return 1;        // 基准条件
    return (long long)n * fact(n - 1);  // 递归
}
// fact(5) = 5*4*3*2*1 = 120
// 线性递归，时间 O(n)，空间 O(n)（递归栈深度）

// 迭代版（空间 O(1)）：
long long factIter(int n) {
    long long r = 1;
    for (int i = 2; i <= n; i++) r *= i;
    return r;
}`,

    "power": `// 朴素幂：O(n)
double powNaive(double m, int n) {
    if (n == 0) return 1;
    return m * powNaive(m, n - 1);
}

// 快速幂：每次指数折半，O(log n)
double powFast(double m, int n) {
    if (n == 0) return 1;
    double half = powFast(m, n / 2);   // 只算一半
    if (n % 2 == 0) return half * half;        // 偶数：half^2
    else            return half * half * m;    // 奇数：half^2 * m
}
// pow(2,8): 朴素 8 次乘法；快速幂仅 4 次`,

    "taylor-series": `// 泰勒级数 e^x = 1 + x/1! + x^2/2! + x^3/3! + ...
// 霍纳法则：从内层往外累乘，减少重复的幂与阶乘计算

// 递归 + 静态变量同时累计阶乘的分母与 x 的幂
double e(double x, int n) {
    static double p = 1, f = 1;   // p = x 的幂，f = 阶乘
    double r;
    if (n == 0) return 1;
    r = e(x, n - 1);              // 先递归算前 n-1 项
    p = p * x;                    // 累乘得 x^n
    f = f * n;                    // 累乘得 n!
    return r + p / f;             // 加上第 n 项 x^n / n!
}
// e(1, 10) ≈ 2.718282（项数越多越逼近 e）

// 迭代 + 霍纳法则（自内向外，效率更高）：
double eHorner(double x, int n) {
    double s = 1;
    for (int i = n; i > 0; i--) s = 1 + x * s / i;  // (1 + x/i * (...))
    return s;
}`,

    "fibonacci": `// 朴素递归：O(2^n)，存在大量重复子问题
int fibNaive(int n) {
    if (n < 2) return n;
    return fibNaive(n - 1) + fibNaive(n - 2);
}

// 记忆化：缓存已算结果，O(n)
int memo[100];
int fibMemo(int n) {
    if (n < 2) return n;
    if (memo[n] != 0) return memo[n];     // 命中缓存，直接返回
    return memo[n] = fibMemo(n - 1) + fibMemo(n - 2);
}
// fib(5) = 5；记忆化把指数级降为线性`,

    "ncr": `// 组合数 C(n,r) = C(n-1,r-1) + C(n-1,r)（帕斯卡三角递推）
int nCr(int n, int r) {
    if (r == 0 || r == n) return 1;       // 边界：两条斜边都是 1
    return nCr(n - 1, r - 1) + nCr(n - 1, r);  // 上方左右两数之和
}
// C(5,2) = 10 = C(4,1) + C(4,2) = 4 + 6`,

    "tower-of-hanoi": `// 汉诺塔：把 n 个盘从 from 经 aux 移到 to
void hanoi(int n, char from, char aux, char to) {
    if (n == 0) return;                    // 基准：无盘可移
    hanoi(n - 1, from, to, aux);           // ① n-1 个移到辅助柱
    printf("移动盘 %d: %c -> %c\\n", n, from, to);  // ② 最大盘移到目标
    hanoi(n - 1, aux, from, to);           // ③ n-1 个移到目标柱
}
// hanoi(3, 'A', 'B', 'C')：共 2^3 - 1 = 7 次移动
// n 个盘需要 2^n - 1 次移动`
};
