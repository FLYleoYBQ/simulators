/**
 * 模块六 · 排序·哈希·图 —— 参考代码（C/C++）
 *
 * 结构：window.CODE_DATA.sortgraph[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.sortgraph.topics 的键一致。
 * 待填充：把每个空字符串替换为该知识点的 C/C++ 实现（带中文注释）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.sortgraph = {
    "sort-criteria": `// 评价一个排序算法的五个标准：
//   1. 比较次数 (comparisons)：元素之间比较了多少次
//   2. 交换/移动次数 (swaps)：数据搬动了多少次
//   3. 稳定性 (stable)：相等元素的相对前后顺序是否保持不变
//   4. 是否原地 (in-place)：是否只用 O(1) 额外空间
//   5. 自适应性 (adaptive)：输入越有序是否越快
//
// 常见算法对比：
//   冒泡  O(n^2)   稳定   原地   自适应(加标志)
//   插入  O(n^2)   稳定   原地   自适应
//   选择  O(n^2)   不稳定 原地   非自适应
//   快排  O(nlogn) 不稳定 原地   一般
//   归并  O(nlogn) 稳定   非原地 非自适应
//   计数  O(n+k)   稳定   非原地 非比较排序

#include <stdio.h>

// 演示稳定性：对 (键, 序号) 排序后，看相等键的序号是否仍递增
struct Item { int key; int idx; };

// 这是一个稳定的相邻交换：只有严格大于才交换，相等不动
void stableCheck(struct Item a[], int n) {
    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - 1 - i; j++)
            if (a[j].key > a[j + 1].key) {   // 相等时不交换 -> 保持稳定
                struct Item t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
            }
}`,  // 排序的分析标准

    "bubble-sort": `#include <stdio.h>

// 冒泡排序：相邻两两比较，把较大的不断"冒"到末尾
// 时间 O(n^2)，空间 O(1)，稳定；加标志位后近乎有序时可达 O(n)
void bubbleSort(int a[], int n) {
    for (int i = 0; i < n - 1; i++) {        // 共需 n-1 趟
        int swapped = 0;                     // 本趟是否发生交换
        for (int j = 0; j < n - 1 - i; j++) {// 末尾 i 个已就位，无需再比
            if (a[j] > a[j + 1]) {           // 逆序则交换
                int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
                swapped = 1;
            }
        }
        if (swapped == 0) break;             // 一趟无交换说明已有序，提前结束
    }
}

int main() {
    int a[] = {5, 1, 4, 2, 8};
    int n = sizeof(a) / sizeof(a[0]);
    bubbleSort(a, n);
    for (int i = 0; i < n; i++) printf("%d ", a[i]);  // 1 2 4 5 8
    return 0;
}`,  // 冒泡排序

    "insertion-sort": `#include <stdio.h>

// 插入排序：把每个元素插入到它前面"已排好序"的部分中
// 时间 O(n^2)，最好 O(n)（已有序），空间 O(1)，稳定，自适应
void insertionSort(int a[], int n) {
    for (int i = 1; i < n; i++) {     // 从第 2 个元素开始，逐个插入
        int key = a[i];               // 待插入的元素
        int j = i - 1;
        // 把比 key 大的元素整体右移，给 key 腾位置
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;               // 插入到正确位置
    }
}

int main() {
    int a[] = {9, 5, 1, 4, 3};
    int n = sizeof(a) / sizeof(a[0]);
    insertionSort(a, n);
    for (int i = 0; i < n; i++) printf("%d ", a[i]);  // 1 3 4 5 9
    return 0;
}`,  // 插入排序

    "selection-sort": `#include <stdio.h>

// 选择排序：每趟从未排序区选出最小元素，放到已排序区末尾
// 时间 O(n^2)，空间 O(1)，交换次数仅 O(n)；不稳定
void selectionSort(int a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int min = i;                       // 假设当前位置就是最小
        for (int j = i + 1; j < n; j++)    // 在剩余元素中找真正的最小
            if (a[j] < a[min]) min = j;
        if (min != i) {                    // 把最小值交换到位置 i
            int t = a[i]; a[i] = a[min]; a[min] = t;
        }
    }
}

int main() {
    int a[] = {64, 25, 12, 22, 11};
    int n = sizeof(a) / sizeof(a[0]);
    selectionSort(a, n);
    for (int i = 0; i < n; i++) printf("%d ", a[i]);  // 11 12 22 25 64
    return 0;
}`,  // 选择排序

    "quick-sort": `#include <stdio.h>

// 分区：以 a[high] 为基准，把小于它的放左边，返回基准最终下标
int partition(int a[], int low, int high) {
    int pivot = a[high];        // 选最右元素作基准
    int i = low - 1;            // i 指向"小于基准区"的末尾
    for (int j = low; j < high; j++) {
        if (a[j] < pivot) {     // 比基准小就交换到左区
            i++;
            int t = a[i]; a[i] = a[j]; a[j] = t;
        }
    }
    int t = a[i + 1]; a[i + 1] = a[high]; a[high] = t;  // 基准归位
    return i + 1;
}

// 快速排序：分区后对左右两段递归
// 平均 O(n log n)，最坏 O(n^2)，原地，不稳定
void quickSort(int a[], int low, int high) {
    if (low < high) {
        int p = partition(a, low, high);  // 基准就位
        quickSort(a, low, p - 1);         // 排基准左边
        quickSort(a, p + 1, high);        // 排基准右边
    }
}

int main() {
    int a[] = {10, 7, 8, 9, 1, 5};
    int n = sizeof(a) / sizeof(a[0]);
    quickSort(a, 0, n - 1);
    for (int i = 0; i < n; i++) printf("%d ", a[i]);  // 1 5 7 8 9 10
    return 0;
}`,  // 快速排序

    "merge-sort": `#include <stdio.h>

// 合并两个有序段 a[low..mid] 与 a[mid+1..high]
void merge(int a[], int low, int mid, int high) {
    int temp[100];               // 辅助数组（教学用定长）
    int i = low, j = mid + 1, k = low;
    while (i <= mid && j <= high)            // 两段都还有元素
        temp[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];  // <= 保证稳定
    while (i <= mid)  temp[k++] = a[i++];    // 复制左段剩余
    while (j <= high) temp[k++] = a[j++];    // 复制右段剩余
    for (int x = low; x <= high; x++) a[x] = temp[x];  // 写回原数组
}

// 递归归并排序：拆半 -> 各自排序 -> 合并
// 时间 O(n log n)，空间 O(n)，稳定
void mergeSort(int a[], int low, int high) {
    if (low < high) {
        int mid = (low + high) / 2;
        mergeSort(a, low, mid);
        mergeSort(a, mid + 1, high);
        merge(a, low, mid, high);
    }
}

int main() {
    int a[] = {38, 27, 43, 3, 9, 82, 10};
    int n = sizeof(a) / sizeof(a[0]);
    mergeSort(a, 0, n - 1);
    for (int i = 0; i < n; i++) printf("%d ", a[i]);  // 3 9 10 27 38 43 82
    return 0;
}`,  // 归并排序

    "count-bucket-radix": `#include <stdio.h>
#include <string.h>

// 计数排序：统计每个值出现的次数，再按序还原
// 适用整数且取值范围 k 不大；时间 O(n+k)，稳定，非原地
void countingSort(int a[], int n) {
    int max = a[0];
    for (int i = 1; i < n; i++) if (a[i] > max) max = a[i];  // 找最大值定范围

    int count[100];
    memset(count, 0, sizeof(count));
    for (int i = 0; i < n; i++) count[a[i]]++;     // 统计每个值的频次

    int k = 0;
    for (int v = 0; v <= max; v++)                 // 按值从小到大还原
        while (count[v]-- > 0) a[k++] = v;
}

// 桶排序思路：把数据按区间分到若干"桶"，桶内排序后依次取出
//   适合数据均匀分布在 [0,1) 或某区间，平均 O(n)。

// 基数排序思路：从最低位到最高位，对每一位做一次稳定的计数排序
//   适合定长整数/字符串；d 位则做 d 趟，时间 O(d*(n+k))。

int main() {
    int a[] = {4, 2, 2, 8, 3, 3, 1};
    int n = sizeof(a) / sizeof(a[0]);
    countingSort(a, n);
    for (int i = 0; i < n; i++) printf("%d ", a[i]);  // 1 2 2 3 3 4 8
    return 0;
}`,  // 计数·桶·基数排序

    "shell-sort": `#include <stdio.h>

// 希尔排序：插入排序的改进，按递减间隔 gap 分组做插入排序
// gap 逐步缩小到 1，最后一趟即普通插入排序；不稳定，原地
void shellSort(int a[], int n) {
    for (int gap = n / 2; gap > 0; gap /= 2) {   // 间隔每次折半
        for (int i = gap; i < n; i++) {          // 对每个 gap 组做插入
            int key = a[i];
            int j = i;
            // 组内比较：相隔 gap 的元素之间插入
            while (j >= gap && a[j - gap] > key) {
                a[j] = a[j - gap];
                j -= gap;
            }
            a[j] = key;
        }
    }
}

int main() {
    int a[] = {23, 12, 1, 8, 34, 54, 2, 3};
    int n = sizeof(a) / sizeof(a[0]);
    shellSort(a, n);
    for (int i = 0; i < n; i++) printf("%d ", a[i]);  // 1 2 3 8 12 23 34 54
    return 0;
}`,  // 希尔排序

    "hashing-intro": `#include <stdio.h>
#include <stdlib.h>

#define SIZE 10                 // 哈希表桶数量

// 链地址法：每个桶是一条链表，冲突的键挂在同一条链上
struct Node {
    int data;
    struct Node *next;
};
struct Node *table[SIZE];       // 桶数组，每个元素是链表头指针

int hashFunc(int key) {
    return key % SIZE;          // 除留余数法
}

// 插入：头插到对应桶的链表
void insert(int key) {
    int h = hashFunc(key);
    struct Node *node = (struct Node*)malloc(sizeof(struct Node));
    node->data = key;
    node->next = table[h];      // 新结点指向原链头
    table[h] = node;            // 成为新的链头
}

// 查找：在对应桶的链表上顺序查找
int search(int key) {
    struct Node *p = table[hashFunc(key)];
    while (p != NULL) {
        if (p->data == key) return 1;  // 找到
        p = p->next;
    }
    return 0;                          // 未找到
}

int main() {
    for (int i = 0; i < SIZE; i++) table[i] = NULL;  // 初始化空桶
    insert(12); insert(22); insert(42);   // 12、22、42 都落在桶 2，形成链
    printf("%d %d\\n", search(22), search(99));  // 1 0
    return 0;
}`,  // 哈希与链地址法

    "open-addressing": `#include <stdio.h>

#define SIZE 10
int table[SIZE];                // 直接存在表内，-1 表示空槽

void initTable() {
    for (int i = 0; i < SIZE; i++) table[i] = -1;
}

// 线性探测：冲突时依次往后探测 (h+i) % SIZE
void insertLinear(int key) {
    int h = key % SIZE;
    for (int i = 0; i < SIZE; i++) {
        int pos = (h + i) % SIZE;
        if (table[pos] == -1) { table[pos] = key; return; }  // 找到空槽
    }
    // 表满则插入失败
}

// 二次探测：冲突时按 (h + i*i) % SIZE 跳跃，缓解聚集
void insertQuadratic(int key) {
    int h = key % SIZE;
    for (int i = 0; i < SIZE; i++) {
        int pos = (h + i * i) % SIZE;
        if (table[pos] == -1) { table[pos] = key; return; }
    }
}

// 线性探测查找：从 h 开始逐个比对，遇空槽即停止
int searchLinear(int key) {
    int h = key % SIZE;
    for (int i = 0; i < SIZE; i++) {
        int pos = (h + i) % SIZE;
        if (table[pos] == -1)  return -1;   // 空槽，说明不存在
        if (table[pos] == key) return pos;  // 命中
    }
    return -1;
}

int main() {
    initTable();
    insertLinear(12); insertLinear(22); insertLinear(32);  // 都映射到槽 2
    printf("%d\\n", searchLinear(22));  // 输出其所在槽位下标
    return 0;
}`,  // 开放地址法

    "hash-functions": `#include <stdio.h>
#include <string.h>

#define SIZE 11                 // 桶数取质数，分布更均匀

// 1. 除留余数法：最常用，key 对表长取模
int divisionHash(int key) {
    return key % SIZE;
}

// 2. 平方取中法：取 key 平方后中间几位，混合了所有位的影响
int midSquareHash(int key) {
    long sq = (long)key * key;  // 平方
    return (int)((sq / 10) % SIZE);  // 取中间一段再取模（简化示意）
}

// 3. 折叠法：把数字按段相加，再取模
int foldingHash(int key) {
    int sum = 0;
    while (key > 0) {           // 每两位一段相加
        sum += key % 100;
        key /= 100;
    }
    return sum % SIZE;
}

// 4. 字符串哈希：常用多项式滚动（这里用 BKDR 思路）
int stringHash(const char *s) {
    unsigned long h = 0;
    for (int i = 0; s[i]; i++) h = h * 31 + s[i];  // 31 是常用乘子
    return (int)(h % SIZE);
}

int main() {
    printf("%d %d\\n", divisionHash(125), foldingHash(123456));
    printf("%d\\n", stringHash("hash"));
    return 0;
}`,  // 哈希函数设计

    "graph-representation": `#include <stdio.h>

#define V 5                     // 顶点数

// 表示一：邻接矩阵 adj[i][j]=1 表示 i 到 j 有边
// 优点：判断两点是否相邻 O(1)；缺点：稀疏图浪费空间 O(V^2)
int adjMatrix[V][V];

void addEdgeMatrix(int u, int v) {
    adjMatrix[u][v] = 1;
    adjMatrix[v][u] = 1;        // 无向图对称；有向图只写一行
}

// 表示二：邻接表，每个顶点挂一条邻居链表
// 优点：节省空间 O(V+E)，适合稀疏图
struct Node {
    int dest;
    struct Node *next;
};
struct Node *adjList[V];

void addEdgeList(int u, int v) {
    // 把 v 头插到 u 的邻居链
    struct Node *n1 = (struct Node*)malloc(sizeof(struct Node));
    n1->dest = v; n1->next = adjList[u]; adjList[u] = n1;
    // 无向图再把 u 加到 v 的链
    struct Node *n2 = (struct Node*)malloc(sizeof(struct Node));
    n2->dest = u; n2->next = adjList[v]; adjList[v] = n2;
}

int main() {
    for (int i = 0; i < V; i++) adjList[i] = NULL;
    addEdgeMatrix(0, 1); addEdgeMatrix(0, 4);
    addEdgeList(0, 1);   addEdgeList(0, 4);
    printf("matrix[0][1] = %d\\n", adjMatrix[0][1]);  // 1
    return 0;
}`,  // 图的表示

    "bfs": `#include <stdio.h>

#define V 6
int adj[V][V];                  // 邻接矩阵表示的图
int visited[V];                 // 标记是否已访问

int queue[V], front = 0, rear = 0;          // 简单数组队列
void enqueue(int x) { queue[rear++] = x; }
int  dequeue()      { return queue[front++]; }
int  isEmpty()      { return front == rear; }

// 广度优先：用队列逐层向外扩展，可求无权图最短路（层数）
void bfs(int start) {
    visited[start] = 1;
    enqueue(start);
    while (!isEmpty()) {
        int u = dequeue();          // 取出队首
        printf("%d ", u);           // 访问
        for (int v = 0; v < V; v++) // 把所有未访问邻居入队
            if (adj[u][v] && !visited[v]) {
                visited[v] = 1;     // 入队即标记，避免重复入队
                enqueue(v);
            }
    }
}

int main() {
    // 构造一条无向边的辅助：这里直接手动建图
    int edges[][2] = {{0,1},{0,2},{1,3},{2,4},{3,5}};
    for (int i = 0; i < 5; i++) {
        int u = edges[i][0], v = edges[i][1];
        adj[u][v] = adj[v][u] = 1;
    }
    bfs(0);                         // 0 1 2 3 4 5
    return 0;
}`,  // 广度优先搜索 BFS

    "dfs": `#include <stdio.h>

#define V 6
int adj[V][V];
int visited[V];

// 深度优先（递归版）：一路走到底，无路可走再回溯
void dfsRecursive(int u) {
    visited[u] = 1;
    printf("%d ", u);               // 访问当前结点
    for (int v = 0; v < V; v++)     // 沿第一个未访问邻居深入
        if (adj[u][v] && !visited[v])
            dfsRecursive(v);
}

// 深度优先（显式栈版）：用栈模拟递归
void dfsStack(int start) {
    int stack[V], top = -1;
    int seen[V] = {0};
    stack[++top] = start;
    while (top >= 0) {
        int u = stack[top--];       // 出栈
        if (seen[u]) continue;
        seen[u] = 1;
        printf("%d ", u);
        // 邻居入栈（逆序入栈可让较小编号先出栈）
        for (int v = V - 1; v >= 0; v--)
            if (adj[u][v] && !seen[v]) stack[++top] = v;
    }
}

int main() {
    int edges[][2] = {{0,1},{0,2},{1,3},{2,4},{3,5}};
    for (int i = 0; i < 5; i++) {
        int u = edges[i][0], v = edges[i][1];
        adj[u][v] = adj[v][u] = 1;
    }
    dfsRecursive(0);                // 递归版深度遍历
    return 0;
}`,  // 深度优先搜索 DFS

    "disjoint-set": `#include <stdio.h>

#define N 7
int parent[N];                  // parent[i] 指向 i 的父节点
int rnk[N];                     // 按秩合并用的"树高"估计

// 初始化：每个元素自成一个集合，父节点指向自己
void makeSet() {
    for (int i = 0; i < N; i++) { parent[i] = i; rnk[i] = 0; }
}

// 查找根（代表元）+ 路径压缩：把沿途结点直接挂到根上
int find(int x) {
    if (parent[x] != x)
        parent[x] = find(parent[x]);   // 递归找根并压缩路径
    return parent[x];
}

// 合并两个集合：按秩合并，矮树挂到高树下
void unionSet(int a, int b) {
    int ra = find(a), rb = find(b);
    if (ra == rb) return;              // 已在同一集合（连通）
    if (rnk[ra] < rnk[rb]) parent[ra] = rb;
    else if (rnk[ra] > rnk[rb]) parent[rb] = ra;
    else { parent[rb] = ra; rnk[ra]++; }
}

int main() {
    makeSet();
    unionSet(0, 1); unionSet(1, 2); unionSet(3, 4);
    // 0,1,2 同一集合；3,4 同一集合
    printf("%d %d\\n", find(0) == find(2), find(0) == find(3));  // 1 0
    return 0;
}`  // 不相交子集
};
