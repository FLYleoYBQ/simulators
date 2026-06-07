/**
 * 模块二 · C/C++ 基础 —— 参考代码（C/C++）
 *
 * 结构：window.CODE_DATA.cpp[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.cpp.topics 的键一致。
 * 待填充：把每个空字符串替换为该知识点的 C/C++ 实现（带中文注释）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.cpp = {
    "arrays-basics": `// 数组：一组相同类型、在内存中连续存放的元素
#include <stdio.h>
int main() {
    int A[5] = {2, 4, 6, 8, 10};   // 声明并初始化，下标从 0 开始
    int B[5];                       // 只声明，元素为随机值（未初始化）

    B[0] = 1;                       // 用下标赋值
    B[1] = 3;

    // 用 sizeof 计算元素个数：总字节数 / 单个元素字节数
    int n = sizeof(A) / sizeof(A[0]);
    for (int i = 0; i < n; i++)     // 遍历数组
        printf("A[%d] = %d\\n", i, A[i]);

    // 数组名即首元素地址，A[i] 等价于 *(A + i)
    printf("第3个元素 = %d\\n", *(A + 2));   // 输出 6
    return 0;
}`,  // 数组基础

    "structures": `// 结构体：把不同类型的数据打包成一个自定义类型
#include <stdio.h>
struct Rectangle {     // 定义一个矩形结构体
    int length;        // 成员：长
    int breadth;       // 成员：宽
};

int main() {
    struct Rectangle r = {10, 5};   // 定义变量并初始化各成员
    r.length = 20;                  // 用点运算符访问/修改成员
    int area = r.length * r.breadth;
    printf("面积 = %d\\n", area);    // 20 * 5 = 100
    // 结构体大小 = 各成员大小之和（可能因对齐而补齐）
    printf("sizeof = %lu 字节\\n", sizeof(struct Rectangle));
    return 0;
}`,  // 结构体

    "pointers": `// 指针：保存另一个变量地址的变量
#include <stdio.h>
#include <stdlib.h>
int main() {
    int a = 10;
    int *p = &a;        // p 保存 a 的地址（& 取地址运算符）

    printf("a 的值 = %d\\n", a);
    printf("a 的地址 = %p\\n", (void*)p);
    printf("*p（解引用取值）= %d\\n", *p);   // *p 即 a 的值 10

    *p = 25;            // 通过指针间接修改 a
    printf("修改后 a = %d\\n", a);            // 输出 25

    // 指针也可指向堆内存
    int *q = (int*)malloc(sizeof(int));      // 在堆上申请一个 int
    *q = 99;
    printf("堆上的值 = %d\\n", *q);
    free(q);            // 用完必须释放，避免内存泄漏
    return 0;
}`,  // 指针

    "reference": `// 引用（C++ 特性）：已有变量的别名，必须初始化且不可改绑
#include <iostream>
using namespace std;
int main() {
    int a = 10;
    int &r = a;     // r 是 a 的别名，二者指向同一块内存

    r = 25;         // 改 r 就是改 a（无需解引用，比指针更简洁）
    cout << "a = " << a << endl;   // 输出 25

    // 引用常用于函数形参，实现高效且直接修改实参
    int &r2 = a;    // 同一变量可有多个引用
    r2++;
    cout << "a = " << a << endl;   // 输出 26
    return 0;
}`,  // C++ 引用

    "pointer-to-structure": `// 指向结构体的指针：用 -> 运算符访问成员
#include <stdio.h>
#include <stdlib.h>
struct Rectangle {
    int length;
    int breadth;
};

int main() {
    struct Rectangle r = {10, 5};
    struct Rectangle *p = &r;       // p 指向结构体变量 r

    // 两种等价写法：(*p).成员 与 p->成员，推荐用 ->
    printf("length = %d\\n", (*p).length);   // 10
    p->breadth = 20;                          // 通过指针修改成员
    printf("breadth = %d\\n", r.breadth);     // 20

    // 在堆上动态创建结构体
    struct Rectangle *q = (struct Rectangle*)malloc(sizeof(struct Rectangle));
    q->length = 8;
    q->breadth = 3;
    printf("堆上面积 = %d\\n", q->length * q->breadth);
    free(q);
    return 0;
}`,  // 指向结构体的指针

    "functions": `// 函数：一段可复用的代码，有返回类型、名字、参数列表
#include <stdio.h>

// 函数定义：求两数之和
int add(int a, int b) {
    return a + b;          // 返回结果
}

// 无返回值的函数用 void
void greet() {
    printf("Hello\\n");
}

int main() {
    int s = add(10, 20);   // 调用函数，传入实参 10、20
    printf("和 = %d\\n", s);  // 30
    greet();
    return 0;
}`,  // 函数

    "parameter-passing": `// 三种参数传递方式：以交换两数为例
#include <iostream>
using namespace std;

// 1. 传值：复制实参，函数内修改不影响外部（交换无效）
void swapByValue(int x, int y) {
    int t = x; x = y; y = t;
}

// 2. 传地址：传入指针，通过解引用修改外部变量（交换有效）
void swapByAddress(int *x, int *y) {
    int t = *x; *x = *y; *y = t;
}

// 3. 传引用（C++）：形参是实参的别名，写法最简洁（交换有效）
void swapByReference(int &x, int &y) {
    int t = x; x = y; y = t;
}

int main() {
    int a = 10, b = 20;
    swapByValue(a, b);             // a、b 不变，仍为 10、20
    cout << a << " " << b << endl;
    swapByAddress(&a, &b);         // 传地址，交换成功 -> 20 10
    cout << a << " " << b << endl;
    swapByReference(a, b);         // 传引用，再次交换 -> 10 20
    cout << a << " " << b << endl;
    return 0;
}`,  // 参数传递方式

    "array-as-parameter": `// 数组作参数：实际只传首地址，函数内无法用 sizeof 得到长度
#include <stdio.h>

// 因此必须额外传入元素个数 n
int sum(int A[], int n) {       // int A[] 等价于 int *A
    int s = 0;
    for (int i = 0; i < n; i++)
        s += A[i];              // 直接操作原数组，非副本
    return s;
}

// 函数内修改会反映到原数组（因为传的是地址）
void doubleAll(int A[], int n) {
    for (int i = 0; i < n; i++)
        A[i] *= 2;
}

int main() {
    int A[5] = {1, 2, 3, 4, 5};
    int n = sizeof(A) / sizeof(A[0]);   // 长度只能在 main 里算
    printf("和 = %d\\n", sum(A, n));     // 15
    doubleAll(A, n);
    printf("翻倍后首元素 = %d\\n", A[0]); // 2
    return 0;
}`,  // 数组作参数

    "structure-as-parameter": `// 结构体作参数：默认传值会整体复制（开销大），传地址更高效
#include <stdio.h>
struct Rectangle {
    int length;
    int breadth;
};

// 传值：得到副本，修改不影响外部
int area(struct Rectangle r) {
    return r.length * r.breadth;
}

// 传地址：用指针，可修改外部结构体且不复制
void scale(struct Rectangle *p, int factor) {
    p->length  *= factor;
    p->breadth *= factor;
}

int main() {
    struct Rectangle r = {10, 5};
    printf("面积 = %d\\n", area(r));   // 50
    scale(&r, 2);                      // 传地址放大 2 倍
    printf("放大后面积 = %d\\n", area(r)); // 200
    return 0;
}`,  // 结构体作参数

    "structures-and-functions": `// 结构体 + 函数 = C 风格的抽象数据类型（ADT）
// 数据用结构体表示，操作用函数实现，并通过指针修改
#include <stdio.h>
struct Rectangle {
    int length;
    int breadth;
};

// 初始化：通过指针给结构体赋初值
void initialize(struct Rectangle *r, int l, int b) {
    r->length = l;
    r->breadth = b;
}

int area(struct Rectangle r) {        // 计算面积
    return r.length * r.breadth;
}

int perimeter(struct Rectangle r) {   // 计算周长
    return 2 * (r.length + r.breadth);
}

int main() {
    struct Rectangle r;
    initialize(&r, 10, 5);            // 用函数操作数据
    printf("面积 = %d, 周长 = %d\\n", area(r), perimeter(r));
    return 0;   // 数据与操作分离，是面向对象的雏形
}`,  // 结构体与函数（C 风格）

    "c-to-cpp-class": `// 从 C 风格（结构体 + 外部函数）演进到 C++ 类
// 类把数据成员与成员函数封装在一起，数据默认私有
#include <iostream>
using namespace std;

class Rectangle {
private:                 // 私有：外部不能直接访问，实现封装
    int length;
    int breadth;
public:                  // 公开：对外提供的操作接口
    void initialize(int l, int b) { length = l; breadth = b; }
    int area()      { return length * breadth; }       // 直接访问成员
    int perimeter() { return 2 * (length + breadth); }
};

int main() {
    Rectangle r;                 // 创建对象
    r.initialize(10, 5);         // 通过对象调用成员函数
    cout << "面积 = " << r.area() << endl;        // 50
    cout << "周长 = " << r.perimeter() << endl;   // 30
    // r.length = 1;             // 错误：length 是私有成员
    return 0;
}`,  // 从 C 程序到 C++ 类

    "cpp-class-constructor": `// 构造函数：与类同名、无返回类型，创建对象时自动调用，用于初始化
#include <iostream>
using namespace std;

class Rectangle {
private:
    int length;
    int breadth;
public:
    Rectangle() { length = 1; breadth = 1; }      // 默认构造函数
    Rectangle(int l, int b) {                      // 带参构造函数（重载）
        length = l;
        breadth = b;
    }
    int area() { return length * breadth; }
    ~Rectangle() { cout << "对象销毁\\n"; }         // 析构函数：对象消亡时调用
};

int main() {
    Rectangle r1;            // 调用默认构造 -> 1 x 1
    Rectangle r2(10, 5);     // 调用带参构造 -> 10 x 5
    cout << "r1 面积 = " << r1.area() << endl;   // 1
    cout << "r2 面积 = " << r2.area() << endl;   // 50
    return 0;                // 函数结束时自动调用析构函数
}`,  // C++ 类与构造函数

    "template-class": `// 模板类：把数据类型参数化，一套代码适配多种类型（泛型）
#include <iostream>
using namespace std;

template <class T>          // T 是类型占位符，使用时再指定
class Arithmetic {
private:
    T a;                    // 成员类型由 T 决定
    T b;
public:
    Arithmetic(T a, T b) {  // 构造函数初始化两个操作数
        this->a = a;
        this->b = b;
    }
    T add() { return a + b; }       // 加法，返回类型也是 T
    T sub() { return a - b; }       // 减法
};

int main() {
    Arithmetic<int> ai(10, 5);          // T = int
    cout << "整数和 = " << ai.add() << endl;     // 15

    Arithmetic<float> af(2.5f, 1.2f);   // T = float，同一套代码复用
    cout << "浮点和 = " << af.add() << endl;     // 3.7
    return 0;
}`  // 模板类
};
