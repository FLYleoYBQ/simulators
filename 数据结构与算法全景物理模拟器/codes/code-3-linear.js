/**
 * 模块三 · 数组·字符串·矩阵 —— 参考代码（C/C++）
 *
 * 结构：window.CODE_DATA.linear[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.linear.topics 的键一致。
 * 待填充：把每个空字符串替换为该知识点的 C/C++ 实现（带中文注释）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.linear = {
    "array-intro": `// 数组：相同类型元素的连续内存集合，下标从 0 开始
#include <stdio.h>
int main() {
    int A[5] = {2, 4, 6, 8, 10};   // 声明并初始化，长度 5
    int B[5] = {0};                 // 全部初始化为 0
    int C[] = {1, 2, 3};            // 由初始值推断长度为 3

    // 下标随机访问：地址 = 首地址 + i * 元素大小，故 O(1)
    A[2] = 60;                      // 修改第 3 个元素
    for (int i = 0; i < 5; i++)     // 遍历：O(n)
        printf("A[%d] = %d\\n", i, A[i]);
    return 0;
}`,

    "static-dynamic-array": `// 静态数组：编译期确定大小，分配在栈区，作用域结束自动回收
void staticArray() {
    int A[5];                       // 大小固定为 5，无法改变
    A[0] = 10;
}                                   // 函数返回时 A 自动销毁

// 动态数组：运行期决定大小，分配在堆区，需手动释放
#include <stdlib.h>
void dynamicArray(int n) {
    int *A = (int*)malloc(n * sizeof(int));  // C 风格
    // C++ 风格：int *A = new int[n];
    if (A == NULL) return;          // 申请失败要判空
    for (int i = 0; i < n; i++) A[i] = i;
    free(A);                        // 用完释放（C++ 用 delete[] A）
}`,

    "increase-array-size": `// 数组容量满了如何"增大"：申请更大空间 + 搬迁数据 + 释放旧空间
#include <stdlib.h>
int* growArray(int *A, int oldSize, int newSize) {
    int *B = (int*)malloc(newSize * sizeof(int));  // ① 申请更大数组
    for (int i = 0; i < oldSize; i++)
        B[i] = A[i];                // ② 旧数据逐个拷贝到新数组
    free(A);                        // ③ 释放旧数组，避免内存泄漏
    return B;                       // 返回新数组首地址
}
// 常见策略：容量翻倍（oldSize*2），均摊插入复杂度 O(1)`,

    "2d-array": `// 二维数组：行 x 列的矩阵，本质仍是连续内存
#include <stdlib.h>
int main() {
    int A[3][4] = {{1,2,3,4},{5,6,7,8},{9,10,11,12}};  // 3 行 4 列
    A[1][2] = 70;                   // 访问第 2 行第 3 列

    // 动态二维数组（指针的指针）：每行单独申请
    int rows = 3, cols = 4;
    int **B = (int**)malloc(rows * sizeof(int*));
    for (int i = 0; i < rows; i++)
        B[i] = (int*)malloc(cols * sizeof(int));
    B[0][0] = 100;
    for (int i = 0; i < rows; i++) free(B[i]);  // 先释放每行
    free(B);                                     // 再释放行指针数组
    return 0;
}`,

    "row-col-major": `// 二维数组在一维内存中的两种排布方式
// 设数组 A[m][n]，元素 A[i][j]，首地址 base，元素大小 w

// 行主序 Row-Major（C/C++ 采用）：按行铺开，先存完第 0 行再第 1 行
int rowMajor(int base, int i, int j, int n, int w) {
    // 前面已存满 i 整行(i*n) + 本行前 j 个
    return base + (i * n + j) * w;
}

// 列主序 Column-Major（Fortran 采用）：按列铺开
int colMajor(int base, int i, int j, int m, int w) {
    // 前面已存满 j 整列(j*m) + 本列前 i 个
    return base + (j * m + i) * w;
}
// 例 A[3][4]，base=1000，w=4：A[1][2] 行主序 = 1000 + (1*4+2)*4 = 1024`,

    "nd-array-formula": `// 多维数组地址公式（行主序），下标从 0 开始
// 一维 A[L0]：    addr(i)     = base + i * w
// 二维 A[L0][L1]：addr(i,j)   = base + (i*L1 + j) * w
// 三维 A[L0][L1][L2]：
int addr3D(int base, int i, int j, int k,
           int L1, int L2, int w) {
    // i 跳过 i 个"面"(L1*L2)，j 跳过 j 个"行"(L2)，再加 k
    return base + (i * L1 * L2 + j * L2 + k) * w;
}
// 例 A[3][4][5]，base=1000，w=4：A[1][2][3]
//   = 1000 + (1*4*5 + 2*5 + 3)*4 = 1000 + 33*4 = 1132`,

    "array-adt": `// 数组 ADT = 数据表示(指针+size+length) + 操作集合
#include <stdio.h>
struct Array {
    int *A;          // 指向堆上的数组空间
    int size;        // 总容量
    int length;      // 当前实际元素个数
};

void display(struct Array arr) {        // 显示：O(n)
    for (int i = 0; i < arr.length; i++)
        printf("%d ", arr.A[i]);
    printf("\\n");
}
void append(struct Array *arr, int x) { // 末尾追加：O(1)
    if (arr->length < arr->size)
        arr->A[arr->length++] = x;
}
int get(struct Array arr, int index) {  // 取值：O(1)
    if (index >= 0 && index < arr.length) return arr.A[index];
    return -1;
}`,

    "array-insert-delete": `// 在 index 处插入 x：index 及之后元素整体右移，腾出位置。O(n)
void insert(int A[], int *length, int index, int x) {
    if (index < 0 || index > *length) return;   // 合法位置 0..length
    for (int i = *length; i > index; i--)
        A[i] = A[i - 1];            // 从后往前右移，避免覆盖
    A[index] = x;                   // 空出的位置放入新元素
    (*length)++;                    // 长度加一
}

// 删除 index 处元素：返回被删值，之后元素整体左移。O(n)
int delete(int A[], int *length, int index) {
    if (index < 0 || index >= *length) return -1;
    int x = A[index];               // 暂存被删元素
    for (int i = index; i < *length - 1; i++)
        A[i] = A[i + 1];            // 从前往后左移，覆盖被删位
    (*length)--;                    // 长度减一
    return x;
}`,

    "linear-search": `// 线性查找：从头到尾逐个比较，找到返回下标，否则返回 -1。O(n)
int linearSearch(int A[], int n, int key) {
    for (int i = 0; i < n; i++)
        if (A[i] == key) return i;  // 命中即返回
    return -1;                      // 全部比较完仍未找到
}

// 改进一：Transposition 找到后与前一个元素交换，热点数据前移
int searchSwap(int A[], int n, int key) {
    for (int i = 0; i < n; i++)
        if (A[i] == key) {
            if (i > 0) { int t = A[i]; A[i] = A[i-1]; A[i-1] = t; }
            return i;
        }
    return -1;
}
// 改进二：Move-to-front 直接把命中元素移到队首（频繁访问更高效）`,

    "binary-search": `// 二分查找：要求数组有序。每次比较中值，规模折半。O(log n)
// 迭代版
int binarySearch(int A[], int n, int key) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;   // 防止 (low+high) 溢出
        if (A[mid] == key)      return mid;  // 命中
        else if (key < A[mid])  high = mid - 1;  // 去左半区
        else                    low  = mid + 1;  // 去右半区
    }
    return -1;                  // 区间为空，未找到
}

// 递归版
int binarySearchRec(int A[], int low, int high, int key) {
    if (low > high) return -1;
    int mid = low + (high - low) / 2;
    if (A[mid] == key)     return mid;
    if (key < A[mid])      return binarySearchRec(A, low, mid - 1, key);
    else                   return binarySearchRec(A, mid + 1, high, key);
}`,

    "array-operations": `// 数组常用操作集合
// 取值 / 修改：O(1)
int get(int A[], int n, int i)        { return (i>=0 && i<n) ? A[i] : -1; }
void set(int A[], int n, int i, int x){ if (i>=0 && i<n) A[i] = x; }

int maxVal(int A[], int n) {            // 求最大值：O(n)
    int m = A[0];
    for (int i = 1; i < n; i++) if (A[i] > m) m = A[i];
    return m;
}
double average(int A[], int n) {        // 求平均：O(n)
    int sum = 0;
    for (int i = 0; i < n; i++) sum += A[i];
    return (double)sum / n;
}
void reverse(int A[], int n) {          // 原地反转：双指针 O(n)
    for (int i = 0, j = n - 1; i < j; i++, j--) {
        int t = A[i]; A[i] = A[j]; A[j] = t;
    }
}`,

    "array-set-operations": `// 两个有序数组的集合运算（类似归并），均为 O(m+n)
// 并集：两数组所有元素去重合并
int unionSet(int A[], int m, int B[], int n, int C[]) {
    int i = 0, j = 0, k = 0;
    while (i < m && j < n) {
        if      (A[i] < B[j]) C[k++] = A[i++];
        else if (A[i] > B[j]) C[k++] = B[j++];
        else { C[k++] = A[i++]; j++; }   // 相等只取一次
    }
    while (i < m) C[k++] = A[i++];        // 收尾剩余
    while (j < n) C[k++] = B[j++];
    return k;                             // 返回结果长度
}

// 交集：同时出现在两数组中的元素
int intersection(int A[], int m, int B[], int n, int C[]) {
    int i = 0, j = 0, k = 0;
    while (i < m && j < n) {
        if      (A[i] < B[j]) i++;
        else if (A[i] > B[j]) j++;
        else { C[k++] = A[i++]; j++; }    // 相等才收集
    }
    return k;
}`,

    "array-challenges": `// 经典题一：找出唯一只出现一次的数（其余成对）—— 异或抵消，O(n)
int findSingle(int A[], int n) {
    int x = 0;
    for (int i = 0; i < n; i++) x ^= A[i];  // 相同数异或为 0
    return x;
}

// 经典题二：找出缺失的数字（1..n 中缺一个）
int findMissing(int A[], int n) {           // A 含 n-1 个数
    int total = n * (n + 1) / 2;            // 1..n 完整和
    for (int i = 0; i < n - 1; i++) total -= A[i];
    return total;                           // 差值即缺失数
}

// 经典题三：把所有 0 移到数组末尾，非 0 保持相对顺序
void moveZeros(int A[], int n) {
    int j = 0;                              // j 指向下一个非 0 应放位置
    for (int i = 0; i < n; i++)
        if (A[i] != 0) { int t=A[i]; A[i]=A[j]; A[j]=t; j++; }
}`,

    "strings-intro": `// 字符串：以 '\\0' 结尾的字符数组
#include <stdio.h>
int main() {
    char s[] = "Hello";   // 实际占 6 字节：H e l l o \\0
    int len = 0;
    while (s[len] != '\\0') len++;        // 手动求长度：遇 \\0 停止
    printf("length = %d\\n", len);        // 输出 5

    int vowels = 0, words = 1;
    for (int i = 0; s[i] != '\\0'; i++) {
        char c = s[i];
        if (c=='a'||c=='e'||c=='i'||c=='o'||c=='u'||
            c=='A'||c=='E'||c=='I'||c=='O'||c=='U') vowels++;
        if (c == ' ') words++;            // 空格分隔单词
    }
    printf("vowels=%d words=%d\\n", vowels, words);
    return 0;
}`,

    "string-reverse-palindrome": `// 原地反转字符串：首尾双指针向中间交换。O(n)
#include <string.h>
void reverse(char s[]) {
    int i = 0, j = strlen(s) - 1;
    while (i < j) {
        char t = s[i]; s[i] = s[j]; s[j] = t;
        i++; j--;
    }
}

// 回文判断：正读反读相同。首尾比较，遇不等即否。O(n)
int isPalindrome(char s[]) {
    int i = 0, j = strlen(s) - 1;
    while (i < j) {
        if (s[i] != s[j]) return 0;   // 有一对不相等 -> 不是回文
        i++; j--;
    }
    return 1;                          // 全部对称 -> 是回文
}
// "level" 是回文，"hello" 不是`,

    "string-duplicates-anagram": `// 找重复字符：用位掩码记录已出现字母（仅小写 a-z）。O(n)
#include <string.h>
void findDuplicates(char s[]) {
    long h = 0;                        // 26 位，每位代表一个字母
    for (int i = 0; s[i] != '\\0'; i++) {
        long x = 1L << (s[i] - 'a');   // 该字母对应的位
        if (h & x) {                   // 该位已置 1 -> 重复
            // 此处可打印重复字符 s[i]
        } else h = h | x;              // 否则标记为出现过
    }
}

// 变位词判断：字母种类与个数完全相同（"listen" 与 "silent"）。O(n)
int isAnagram(char a[], char b[]) {
    if (strlen(a) != strlen(b)) return 0;
    int cnt[26] = {0};
    for (int i = 0; a[i]; i++) cnt[a[i] - 'a']++;  // a 中字母计数 +1
    for (int i = 0; b[i]; i++) {
        cnt[b[i] - 'a']--;             // b 中字母计数 -1
        if (cnt[b[i] - 'a'] < 0) return 0;  // 出现负数说明不匹配
    }
    return 1;                          // 全部抵消为 0 -> 是变位词
}`,

    "diagonal-matrix": `// 对角矩阵：仅主对角线 (i==j) 非零，其余全为 0
// 只需存 n 个对角元素，省去 n*n 空间
#include <stdlib.h>
struct Matrix {
    int *A;     // 长度 n，只存对角线
    int n;      // 阶数
};

// 设值：非对角位置忽略（恒为 0）
void set(struct Matrix *m, int i, int j, int x) {
    if (i == j) m->A[i - 1] = x;       // 下标按 1..n 计，存到 A[i-1]
}
// 取值：对角返回存储值，非对角直接返回 0
int get(struct Matrix m, int i, int j) {
    if (i == j) return m.A[i - 1];
    return 0;
}`,

    "triangular-matrix": `// 下三角矩阵：仅 i>=j 处非零。按行主序压缩存储到一维
// 第 i 行(1..n)前面已有 1+2+...+(i-1) = i*(i-1)/2 个元素
int lowerIndex(int i, int j) {
    // 返回 A[i][j] 在压缩数组中的下标，要求 i >= j
    return i * (i - 1) / 2 + (j - 1);
}

// 上三角矩阵：仅 i<=j 处非零，列主序映射
// 第 j 列(1..n)前面已有 1+2+...+(j-1) = j*(j-1)/2 个元素
int upperIndex(int i, int j) {
    return j * (j - 1) / 2 + (i - 1);
}

int get(int A[], int i, int j) {        // 以下三角为例取值
    if (i >= j) return A[lowerIndex(i, j)];
    return 0;                            // 上半区恒为 0
}
// n 阶三角矩阵只需 n(n+1)/2 个存储单元`,

    "symmetric-band-matrix": `// 对称矩阵：A[i][j] == A[j][i]，只需存下三角 n(n+1)/2 个元素
int symIndex(int i, int j) {
    if (i < j) { int t = i; i = j; j = t; }   // 上半区映射到下半区
    return i * (i - 1) / 2 + (j - 1);          // 行主序下三角公式
}

// 三对角矩阵：仅 |i-j| <= 1 处非零，按行存非零带，共 3n-2 个元素
// 下标按 1..n 计；统一映射公式 index = 2*i + j - 3
int triDiagIndex(int i, int j) {
    if (i - j >= -1 && i - j <= 1)  // 仅三条对角线上有效
        return 2 * i + j - 3;
    return -1;                      // 带外恒为 0
}

// 托普利茨矩阵：每条对角线元素相同，A[i][j]==A[i-1][j-1]
// 只需存第一行 + 第一列，共 2n-1 个元素即可还原整个矩阵`,

    "sparse-matrix": `// 稀疏矩阵：非零元素极少。三元组表示 (行, 列, 值)
#include <stdio.h>
#include <stdlib.h>
struct Element { int i, j, x; };        // 一个非零元素
struct Sparse  {
    int m, n, num;                      // 行数、列数、非零个数
    struct Element *e;                  // 三元组数组
};

// 两个稀疏矩阵相加：同步扫描两者三元组（类似归并）
struct Sparse* add(struct Sparse *A, struct Sparse *B) {
    struct Sparse *C = (struct Sparse*)malloc(sizeof(struct Sparse));
    C->e = (struct Element*)malloc((A->num + B->num) * sizeof(struct Element));
    C->m = A->m; C->n = A->n;
    int i = 0, j = 0, k = 0;
    while (i < A->num && j < B->num) {
        // 比较行优先、再比较列，决定取哪个元素
        if (A->e[i].i < B->e[j].i) C->e[k++] = A->e[i++];
        else if (A->e[i].i > B->e[j].i) C->e[k++] = B->e[j++];
        else {  // 同一行，比较列
            if (A->e[i].j < B->e[j].j)      C->e[k++] = A->e[i++];
            else if (A->e[i].j > B->e[j].j) C->e[k++] = B->e[j++];
            else {  // 行列都相同 -> 值相加
                C->e[k] = A->e[i];
                C->e[k++].x = A->e[i++].x + B->e[j++].x;
            }
        }
    }
    while (i < A->num) C->e[k++] = A->e[i++];   // 收尾
    while (j < B->num) C->e[k++] = B->e[j++];
    C->num = k;
    return C;
}`,

    "polynomial": `// 多项式：用 (系数 coeff, 指数 exp) 的项数组表示，按指数降序
#include <stdio.h>
#include <stdlib.h>
struct Term { int coeff, exp; };
struct Poly { int n; struct Term *t; };  // n 个项

// 求值：在 x 处计算多项式的值，逐项累加 coeff * x^exp
double evaluate(struct Poly *p, double x) {
    double sum = 0;
    for (int i = 0; i < p->n; i++) {
        double term = p->t[i].coeff;
        for (int e = 0; e < p->t[i].exp; e++) term *= x;  // x 的幂
        sum += term;
    }
    return sum;
}

// 多项式相加：同指数项系数相加（类似归并，指数降序）
struct Poly* add(struct Poly *A, struct Poly *B) {
    struct Poly *C = (struct Poly*)malloc(sizeof(struct Poly));
    C->t = (struct Term*)malloc((A->n + B->n) * sizeof(struct Term));
    int i = 0, j = 0, k = 0;
    while (i < A->n && j < B->n) {
        if (A->t[i].exp > B->t[j].exp)      C->t[k++] = A->t[i++];
        else if (A->t[i].exp < B->t[j].exp) C->t[k++] = B->t[j++];
        else {  // 指数相同 -> 系数相加
            C->t[k].exp = A->t[i].exp;
            C->t[k++].coeff = A->t[i++].coeff + B->t[j++].coeff;
        }
    }
    while (i < A->n) C->t[k++] = A->t[i++];
    while (j < B->n) C->t[k++] = B->t[j++];
    C->n = k;
    return C;
}`
};
