/**
 * 模块七 · 算法分析与策略 —— 参考代码（C/C++）
 *
 * 结构：window.CODE_DATA.strategy[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.strategy.topics 的键一致。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.strategy = {
    "recurrence-intro": `// 递推关系：用方程描述递归算法的运行时间 T(n)
// 下面的函数每次把规模减 1，并做 O(1) 的常数工作
int test(int n) {
    if (n > 0) {              // 基准之外才递归
        printf("%d ", n);    // O(1) 工作
        return test(n - 1);  // 规模减 1 的递归调用
    }
    return 0;                 // 基准条件
}
// 由代码列出递推关系：
//   T(n) = T(n-1) + 1   (n > 0)
//   T(0) = 1            (基准条件)
// 求解此方程即得时间复杂度：T(n) = n + 1 = O(n)`,

    "recurrence-decreasing": `// 递减型递推：T(n) = T(n-1) + n，基准 T(1) = 1
// 用回代法（back substitution）逐层展开求解：
//   T(n) = T(n-1) + n
//        = T(n-2) + (n-1) + n
//        = T(n-3) + (n-2) + (n-1) + n
//        ...
//        = T(1) + 2 + 3 + ... + n
//        = 1 + 2 + ... + n = n(n+1)/2 = O(n^2)
// 对应递归代码（每层做 O(n) 工作 + 规模减 1）：
int test(int n) {
    if (n > 0) {
        for (int i = 0; i < n; i++) printf("* ");  // O(n) 工作
        return test(n - 1);                         // 规模减 1
    }
    return 0;
}`,

    "master-decreasing": `// 递减型主定理：求解 T(n) = a*T(n-b) + f(n)
// 其中 a>0, b>0, 设 f(n) = O(n^k)。结论：
//   情形 1：a < 1  =>  T(n) = O(n^k)            （f(n) 主导）
//   情形 2：a = 1  =>  T(n) = O(n^(k+1))         （多累加一层 n）
//   情形 3：a > 1  =>  T(n) = O(n^k * a^(n/b))   （调用次数指数级主导）
// 示例：T(n) = 2*T(n-1) + 1，对应 a=2, b=1, k=0
//        属情形 3 => O(2^n)，正是下面的二叉递归
int callTwice(int n) {
    if (n <= 0) return 1;                              // 基准
    return callTwice(n - 1) + callTwice(n - 1) + 1;   // a=2, b=1, f(n)=O(1)
}`,

    "recurrence-dividing": `// 分治型递推：T(n) = 2·T(n/2) + n，基准 T(1) = 1（如归并排序）
// 递归树法求解（关键：每一层的总代价都是 n）：
//   第 0 层：1 个规模 n   的合并 = 1·n     = n
//   第 1 层：2 个规模 n/2 的合并 = 2·(n/2) = n
//   第 2 层：4 个规模 n/4 的合并 = 4·(n/4) = n
//   …… 树高 = log2(n)（每次折半到 1），共 log2(n) 层
//   => T(n) = 每层(n) × 层数(log2 n) = O(n log n)
// 对应归并排序：分两半递归 + 一次线性合并，故 T(n)=2T(n/2)+n
void mergeSort(int a[], int lo, int hi) {
    if (lo >= hi) return;                  // 基准：区间只剩 1 个元素
    int mid = (lo + hi) / 2;               // 折半：问题规模 n -> n/2
    mergeSort(a, lo, mid);                 // 解左子问题 T(n/2)
    mergeSort(a, mid + 1, hi);             // 解右子问题 T(n/2)
    merge(a, lo, mid, hi);                 // 合并两半 O(n) = 每层的 n
}`,

    "master-dividing": `// 分治型主定理：求解 T(n) = a*T(n/b) + f(n)，a>=1, b>1
// 比较 f(n) 与 n^(log_b a) 的增长：
//   情形 1：f(n) = O(n^(log_b a - e))  => T(n) = Θ(n^(log_b a))
//   情形 2：f(n) = Θ(n^(log_b a))      => T(n) = Θ(n^(log_b a) * log n)
//   情形 3：f(n) = Ω(n^(log_b a + e))  => T(n) = Θ(f(n))
// 归并排序：T(n) = 2*T(n/2) + O(n)，a=2,b=2 => n^(log2 2)=n，属情形 2
//   => T(n) = Θ(n log n)
void merge(int a[], int l, int m, int r);   // 合并两段有序区间
void mergeSort(int a[], int l, int r) {
    if (l < r) {
        int m = (l + r) / 2;
        mergeSort(a, l, m);        // a 个子问题之一（规模 n/b）
        mergeSort(a, m + 1, r);    // 另一支
        merge(a, l, m, r);         // f(n) = O(n) 的合并代价
    }
}`,

    "asymptotic-notation": `// 渐进记号：描述 n 趋大时函数的增长量级
//   大 O  (上界)：f(n) = O(g(n))    存在 c,n0 使 f(n) <= c*g(n)   —— 最坏不超过
//   大 Ω (下界)：f(n) = Ω(g(n))    存在 c,n0 使 f(n) >= c*g(n)   —— 最好不低于
//   大 Θ (紧界)：f(n) = Θ(g(n))    同时是上界和下界            —— 精确量级
// 例：f(n) = 2n + 3
//   O(n)：取 c=3, n0=3，则 2n+3 <= 3n          成立 => 上界 O(n)
//   Ω(n)：取 c=2,        则 2n+3 >= 2n          成立 => 下界 Ω(n)
//   Θ(n)：上下界量级一致               => f(n) = Θ(n)
// 常见量级从小到大：O(1) < O(log n) < O(n) < O(n log n) < O(n^2) < O(2^n) < O(n!)
int example(int a[], int n) {
    int s = 0;
    for (int i = 0; i < n; i++) s += a[i];   // 循环 n 次 => Θ(n)
    return s;
}`,

    "best-worst-case": `// 最好/最坏/平均情况：同一算法对不同输入的运行时间不同
// 以线性查找为例：
int linearSearch(int a[], int n, int key) {
    for (int i = 0; i < n; i++)      // 逐个比较
        if (a[i] == key) return i;   // 命中即返回
    return -1;                        // 未找到
}
// 最好情况 (Best)：key 在第 0 个位置 => 比较 1 次       => Ω(1)
// 最坏情况 (Worst)：key 在末尾或不存在 => 比较 n 次     => O(n)
// 平均情况 (Average)：期望比较 (n+1)/2 次               => Θ(n)
// 分析算法通常关注"最坏情况"，因为它给出性能保证的上界`,

    "divide-conquer": `// 分治法三步：① 分解为子问题 ② 递归解子问题 ③ 合并子问题解
// 归并排序：把数组对半分，分别排序后合并两段有序序列
void merge(int a[], int l, int m, int r) {
    int n1 = m - l + 1, n2 = r - m;
    int L[100], R[100];
    for (int i = 0; i < n1; i++) L[i] = a[l + i];      // 拷出左段
    for (int j = 0; j < n2; j++) R[j] = a[m + 1 + j];  // 拷出右段
    int i = 0, j = 0, k = l;
    while (i < n1 && j < n2)                            // 双指针归并
        a[k++] = (L[i] <= R[j]) ? L[i++] : R[j++];
    while (i < n1) a[k++] = L[i++];                     // 收尾左段
    while (j < n2) a[k++] = R[j++];                     // 收尾右段
}
void mergeSort(int a[], int l, int r) {
    if (l < r) {
        int m = (l + r) / 2;
        mergeSort(a, l, m);        // ① 解左半子问题
        mergeSort(a, m + 1, r);    // ② 解右半子问题
        merge(a, l, m, r);         // ③ 合并 => O(n)
    }
}
// 递推 T(n)=2T(n/2)+O(n) => O(n log n)`,

    "greedy-knapsack": `// 贪心法·分数背包：物品可切分，按"单位价值"从高到低装入
// 贪心策略每步取当前最优（性价比最高），最终得全局最优
struct Item { int value, weight; };

double fractionalKnapsack(struct Item it[], int n, int capacity) {
    // 按 value/weight 降序排序（此处用冒泡示意核心思想）
    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - 1 - i; j++) {
            double r1 = (double)it[j].value / it[j].weight;
            double r2 = (double)it[j + 1].value / it[j + 1].weight;
            if (r1 < r2) { struct Item t = it[j]; it[j] = it[j + 1]; it[j + 1] = t; }
        }
    double total = 0;
    for (int i = 0; i < n && capacity > 0; i++) {
        if (it[i].weight <= capacity) {       // 整件装入
            capacity -= it[i].weight;
            total    += it[i].value;
        } else {                               // 装不下则切分一部分
            total    += it[i].value * ((double)capacity / it[i].weight);
            capacity  = 0;                      // 背包已满
        }
    }
    return total;   // 最大总价值
}`,

    "mst": `// 最小生成树·Kruskal：按边权升序选边，用并查集避免成环
#define MAXV 100
int parent[MAXV];
int find(int x) {                         // 并查集查找（带路径压缩）
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}
struct Edge { int u, v, w; };

int kruskal(struct Edge e[], int edgeCount, int n) {
    for (int i = 0; i < n; i++) parent[i] = i;        // 每个顶点自成一集
    // 按权重 w 升序排序（核心：贪心选最小边）
    for (int i = 0; i < edgeCount - 1; i++)
        for (int j = 0; j < edgeCount - 1 - i; j++)
            if (e[j].w > e[j + 1].w) { struct Edge t = e[j]; e[j] = e[j + 1]; e[j + 1] = t; }
    int cost = 0, used = 0;
    for (int i = 0; i < edgeCount && used < n - 1; i++) {
        int ru = find(e[i].u), rv = find(e[i].v);
        if (ru != rv) {              // 两端不在同一集合，不会成环
            parent[ru] = rv;         // 合并
            cost += e[i].w;          // 累加权重
            used++;                  // 已选边数
        }
    }
    return cost;   // 最小生成树总权重
}`,

    "dijkstra": `// Dijkstra 单源最短路（邻接矩阵版，权重非负）
#define V 6
#define INF 1000000
int minDistVertex(int dist[], int visited[]) {
    int min = INF, idx = -1;
    for (int v = 0; v < V; v++)               // 选出未访问中距离最小的顶点
        if (!visited[v] && dist[v] < min) { min = dist[v]; idx = v; }
    return idx;
}
void dijkstra(int graph[V][V], int src, int dist[]) {
    int visited[V] = {0};
    for (int i = 0; i < V; i++) dist[i] = INF;
    dist[src] = 0;                            // 源点到自身距离 0
    for (int c = 0; c < V - 1; c++) {
        int u = minDistVertex(dist, visited);  // 贪心：取当前最近顶点
        if (u == -1) break;
        visited[u] = 1;                        // 确定 u 的最短距离
        for (int v = 0; v < V; v++)            // 松弛 u 的所有邻边
            if (!visited[v] && graph[u][v] &&
                dist[u] + graph[u][v] < dist[v])
                dist[v] = dist[u] + graph[u][v];
    }
}
// 时间复杂度 O(V^2)，dist[] 即源点到各点的最短距离`,

    "optimal-merge": `// 最优合并模式：合并 n 个有序文件，每次合并代价 = 两文件长度之和
// 贪心策略：每次都选当前最短的两个文件先合并（类似哈夫曼）
int optimalMerge(int size[], int n) {
    int totalCost = 0;
    // 简化实现：每轮线性找出最小的两个，合并后放回（教学示意）
    while (n > 1) {
        int i1 = 0;                              // 最小
        for (int i = 1; i < n; i++) if (size[i] < size[i1]) i1 = i;
        int first = size[i1];
        size[i1] = size[n - 1]; n--;             // 移除最小元素
        int i2 = 0;                              // 次小
        for (int i = 1; i < n; i++) if (size[i] < size[i2]) i2 = i;
        int second = size[i2];
        int merged = first + second;             // 本次合并代价
        totalCost += merged;
        size[i2] = merged;                       // 合并结果放回参与后续
    }
    return totalCost;   // 最小总合并代价
}`,

    "dp-intro": `// 动态规划：把大问题拆成重叠子问题，存表避免重复计算
// 斐波那契：朴素递归 O(2^n)，自底向上填表降为 O(n)
int fibDP(int n) {
    if (n < 2) return n;
    int dp[100];
    dp[0] = 0; dp[1] = 1;                 // 边界（最小子问题）
    for (int i = 2; i <= n; i++)
        dp[i] = dp[i - 1] + dp[i - 2];    // 状态转移方程
    return dp[n];                          // 自底向上，无重复计算
}
// DP 三要素：① 最优子结构 ② 重叠子问题 ③ 状态转移方程
// 记忆化（自顶向下）与填表（自底向上）是 DP 的两种实现方式`,

    "knapsack-01": `// 0/1 背包：每件物品只能选或不选，求容量内最大价值
// 状态 dp[i][w] = 前 i 件物品、容量 w 时的最大价值
int knapsack01(int wt[], int val[], int n, int W) {
    int dp[100][1000];
    for (int w = 0; w <= W; w++) dp[0][w] = 0;   // 无物品时价值为 0
    for (int i = 1; i <= n; i++) {
        for (int w = 0; w <= W; w++) {
            dp[i][w] = dp[i - 1][w];              // 不选第 i 件
            if (wt[i - 1] <= w) {                 // 装得下才考虑选
                int take = val[i - 1] + dp[i - 1][w - wt[i - 1]];
                if (take > dp[i][w]) dp[i][w] = take;  // 选与不选取较大
            }
        }
    }
    return dp[n][W];   // 最大总价值
}
// 转移方程：dp[i][w] = max(dp[i-1][w], val[i]+dp[i-1][w-wt[i]])
// 时间复杂度 O(n*W)`,

    "matrix-chain": `// 矩阵链乘法：求最优加括号方式，使标量乘法次数最少
// p[] 长度 n+1，第 i 个矩阵规模为 p[i-1] x p[i]
int matrixChain(int p[], int n) {
    int dp[100][100];
    for (int i = 1; i <= n; i++) dp[i][i] = 0;   // 单个矩阵无需乘法
    for (int len = 2; len <= n; len++) {          // 按链长由短到长
        for (int i = 1; i <= n - len + 1; i++) {
            int j = i + len - 1;
            dp[i][j] = 1000000000;                // 先置极大
            for (int k = i; k < j; k++) {         // 枚举分割点 k
                int cost = dp[i][k] + dp[k + 1][j]
                         + p[i - 1] * p[k] * p[j];  // 合并两段的乘法代价
                if (cost < dp[i][j]) dp[i][j] = cost;
            }
        }
    }
    return dp[1][n];   // 整条链的最少乘法次数
}
// 区间 DP，时间复杂度 O(n^3)`,

    "lcs": `// 最长公共子序列 LCS：求两序列保持相对顺序的最长公共部分
// dp[i][j] = X 前 i 个字符与 Y 前 j 个字符的 LCS 长度
int lcs(char X[], char Y[], int m, int n) {
    int dp[100][100];
    for (int i = 0; i <= m; i++) dp[i][0] = 0;   // 任一串为空则 LCS = 0
    for (int j = 0; j <= n; j++) dp[0][j] = 0;
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (X[i - 1] == Y[j - 1])             // 当前字符相等
                dp[i][j] = dp[i - 1][j - 1] + 1;  // 在对角线基础上 +1
            else                                  // 不等则取上方/左方较大
                dp[i][j] = (dp[i - 1][j] > dp[i][j - 1])
                         ? dp[i - 1][j] : dp[i][j - 1];
        }
    }
    return dp[m][n];   // 最长公共子序列长度
}
// 例："ABCBDAB" 与 "BDCAB" 的 LCS 长度为 4，时间 O(m*n)`,

    "max-subarray": `// 最大子段和·Kadane 算法：求连续子数组的最大和，O(n)
int maxSubArray(int a[], int n) {
    int best = a[0];      // 全局最优解
    int cur  = a[0];      // 以当前元素结尾的最大和
    for (int i = 1; i < n; i++) {
        // 要么把当前元素接到前面，要么从当前元素重新开始
        cur = (cur + a[i] > a[i]) ? cur + a[i] : a[i];
        if (cur > best) best = cur;    // 更新全局最优
    }
    return best;
}
// 例：[-2,1,-3,4,-1,2,1,-5,4] => 最大子段和为 6（子数组 [4,-1,2,1]）
// 关键：cur 为负时丢弃，从下一个元素重新累计`,

    "backtracking-intro": `// 回溯法框架：系统地尝试每个选择，行不通就撤销（回溯）再试下一个
// 以求所有子集为例：每个元素都有"选/不选"两种分支
void subsets(int a[], int n, int idx, int chosen[], int cnt) {
    if (idx == n) {                      // 到达决策终点：输出一个子集
        printf("{ ");
        for (int i = 0; i < cnt; i++) printf("%d ", chosen[i]);
        printf("}\\n");
        return;
    }
    // 分支①：不选 a[idx]
    subsets(a, n, idx + 1, chosen, cnt);
    // 分支②：选 a[idx]
    chosen[cnt] = a[idx];                // 做选择
    subsets(a, n, idx + 1, chosen, cnt + 1);
    // 返回时 cnt 自动恢复，相当于撤销选择（回溯）
}
// 回溯三步：做选择 -> 递归探索 -> 撤销选择
// 配合"界限函数"剪枝可大幅减少搜索空间`,

    "n-queens": `// N 皇后：在 N*N 棋盘放 N 个皇后，互不在同行/同列/同对角线
int board[20];   // board[r] = 第 r 行皇后所在列
int isSafe(int row, int col) {
    for (int r = 0; r < row; r++) {                 // 检查已放置的行
        if (board[r] == col) return 0;              // 同列冲突
        if (board[r] - r == col - row) return 0;    // 同主对角线
        if (board[r] + r == col + row) return 0;    // 同副对角线
    }
    return 1;                                        // 安全
}
int solveNQueens(int row, int n) {
    if (row == n) return 1;                          // 全部放好，得一个解
    int count = 0;
    for (int col = 0; col < n; col++) {              // 尝试每一列
        if (isSafe(row, col)) {
            board[row] = col;                        // 放置（做选择）
            count += solveNQueens(row + 1, n);       // 探索下一行
            // 进入下一轮循环即覆盖 board[row]，相当于回溯
        }
    }
    return count;   // 该行起所有可行解数量
}
// solveNQueens(0, 4) 返回 2（4 皇后有 2 个解）`,

    "permutation-problem": `// 全排列：输出数组的所有排列，用"已用标记 + 界限函数"避免重复
int used[20];                       // 标记某元素是否已用（界限函数）
int perm[20];                       // 当前排列
void permute(int a[], int n, int depth) {
    if (depth == n) {               // 选满 n 个，输出一个排列
        for (int i = 0; i < n; i++) printf("%d ", perm[i]);
        printf("\\n");
        return;
    }
    for (int i = 0; i < n; i++) {
        if (!used[i]) {             // 界限：只选还没用过的元素
            used[i] = 1;            // 标记已用（做选择）
            perm[depth] = a[i];
            permute(a, n, depth + 1);  // 探索下一位
            used[i] = 0;           // 撤销标记（回溯）
        }
    }
}
// permute({1,2,3}, 3, 0) 输出 3! = 6 个排列`,

    "rat-maze-sudoku": `// 迷宫老鼠：从左上 (0,0) 走到右下 (n-1,n-1)，1 可走 0 是墙
// 每步尝试向下/向右，走不通就回溯
#define N 4
int maze[N][N] = {
    {1,0,0,0},
    {1,1,0,1},
    {0,1,0,0},
    {1,1,1,1}
};
int sol[N][N];   // 记录路径

int solveMaze(int x, int y) {
    if (x == N - 1 && y == N - 1 && maze[x][y] == 1) {
        sol[x][y] = 1;                 // 到达终点
        return 1;
    }
    // 越界、撞墙或已走过则该路不通
    if (x >= 0 && x < N && y >= 0 && y < N && maze[x][y] == 1 && sol[x][y] == 0) {
        sol[x][y] = 1;                 // 标记走过（做选择）
        if (solveMaze(x + 1, y)) return 1;   // 尝试向下
        if (solveMaze(x, y + 1)) return 1;   // 尝试向右
        sol[x][y] = 0;                 // 两路皆不通 => 回溯撤销
        return 0;
    }
    return 0;
}
// 数独思路同理：对每个空格枚举 1~9，检查行/列/3x3 宫是否合法，
// 合法则填入并递归下一空格，失败则清空回溯，直到填满整个棋盘。`
};
