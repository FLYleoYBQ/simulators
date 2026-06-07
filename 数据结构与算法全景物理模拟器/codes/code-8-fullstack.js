/**
 * 模块八 · 算法实战·全栈电商 —— 参考代码（C/C++）
 *
 * 结构：window.CODE_DATA.fullstack[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.fullstack.topics 的键一致。
 *
 * 约定：每段代码与对应模拟器动画讲解的是同一个算法，
 * simulators-8-fullstack.js 里的 codeHL(行号) 与这里代码字符串的物理行一一对应（第 1 行为 1）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.fullstack = {

    // ============ M8-01 搜索框自动补全 · Trie 前缀树 ============
    "ec-autocomplete": `// 搜索框自动补全：Trie（前缀树）
// 把所有商品词按字符建树，公共前缀只存一份；查询只与输入长度有关。
struct TrieNode {
    TrieNode* child[26];   // 26 个小写字母分支
    bool isWord;           // 该节点是否是一个完整词的结尾
};

// 插入一个商品词
void insert(TrieNode* root, const char* word) {
    TrieNode* p = root;
    for (int i = 0; word[i]; i++) {
        int c = word[i] - 'a';
        if (!p->child[c]) p->child[c] = newNode();  // 没有分支就新建
        p = p->child[c];                            // 沿分支下行一层
    }
    p->isWord = true;                               // 词尾打标记
}

// 按前缀查找：先沿前缀走到对应节点，再收集子树里所有词
TrieNode* findPrefix(TrieNode* root, const char* prefix) {
    TrieNode* p = root;
    for (int i = 0; prefix[i]; i++) {
        int c = prefix[i] - 'a';
        if (!p->child[c]) return nullptr;  // 前缀不存在，无候选词
        p = p->child[c];
    }
    return p;   // 以该节点为根的子树即全部候选词
}`,

    // ============ M8-02 热搜榜与销量 Top-K · 最小堆 ============
    "ec-hot-ranking": `// 热搜榜 Top-K：大小为 K 的最小堆
// 堆顶永远是 K 个候选里最小的，新值比堆顶大才有资格替换它。
int heap[K], hsize = 0;

void siftDown(int i) {              // 下沉：维护最小堆性质
    while (2 * i + 1 < hsize) {
        int c = 2 * i + 1;          // 左孩子
        if (c + 1 < hsize && heap[c + 1] < heap[c]) c++;  // 取较小孩子
        if (heap[i] <= heap[c]) break;                    // 已满足堆序
        swap(heap[i], heap[c]);
        i = c;
    }
}

// 遍历全部商品销量，维护销量最高的 K 个
void topK(int sales[], int n) {
    for (int i = 0; i < n; i++) {
        if (hsize < K) {                       // 堆没满，直接放入并上浮
            heap[hsize++] = sales[i];
            siftUp(hsize - 1);
        } else if (sales[i] > heap[0]) {       // 比最小的大，替换堆顶
            heap[0] = sales[i];
            siftDown(0);                       // 重新下沉到正确位置
        }
    }
}`,

    // ============ M8-03 商品详情缓存淘汰 · LRU ============
    "ec-lru-cache": `// 商品详情缓存 LRU：哈希表 + 双向链表
// 哈希表 O(1) 定位节点，双向链表按"最近使用"排序，表头最新、表尾最旧。
struct Node { int key, val; Node *prev, *next; };
unordered_map<int, Node*> map;     // key -> 链表节点
Node *head, *tail;                 // 哨兵头尾

void moveToHead(Node* x) {         // 把节点摘下来挂到表头
    x->prev->next = x->next;
    x->next->prev = x->prev;
    x->next = head->next; x->prev = head;
    head->next->prev = x; head->next = x;
}

int get(int key) {
    if (!map.count(key)) return -1;        // 未命中
    Node* x = map[key];
    moveToHead(x);                         // 命中：提升为最近使用
    return x->val;
}

void put(int key, int val) {
    if (map.count(key)) { map[key]->val = val; moveToHead(map[key]); return; }
    if (map.size() == CAP) {               // 容量满：淘汰表尾最久未用
        Node* old = tail->prev;
        map.erase(old->key);
        old->prev->next = tail; tail->prev = old->prev;
    }
    Node* x = new Node{key, val};
    map[key] = x; addToHead(x);
}`,

    // ============ M8-04 猜你喜欢·关系链推荐 · 图 BFS ============
    "ec-recommend": `// 猜你喜欢：在"用户-商品"关系图上做 BFS 逐层扩散
// 第 1 跳到用户买过的商品，第 2 跳到"买了相同商品的人还买了什么"。
vector<int> adj[MAXN];   // 邻接表：adj[u] = u 直接相连的节点
bool visited[MAXN];

vector<int> recommend(int start) {
    queue<int> q;
    q.push(start);
    visited[start] = true;
    vector<int> result;
    int depth = 0;
    while (!q.empty() && depth < 2) {       // 只扩散两跳
        int sz = q.size();                  // 当前层的节点数
        for (int i = 0; i < sz; i++) {      // 逐层处理
            int u = q.front(); q.pop();
            for (int v : adj[u]) {          // 遍历邻居
                if (!visited[v]) {
                    visited[v] = true;
                    q.push(v);
                    if (depth == 1) result.push_back(v);  // 第二跳即推荐
                }
            }
        }
        depth++;
    }
    return result;
}`,

    // ============ M8-05 凑单满减最优组合 · 0/1 背包 DP ============
    "ec-coupon-knapsack": `// 凑单满减最优：0/1 背包动态规划
// dp[j] = 预算 j 元时能拿到的最大优惠；每件商品选或不选。
int dp[W + 1];   // W = 预算上限

int bestCoupon(int price[], int save[], int n) {
    for (int j = 0; j <= W; j++) dp[j] = 0;     // 初始化：不买任何商品优惠为 0
    for (int i = 0; i < n; i++) {               // 逐件商品考虑
        for (int j = W; j >= price[i]; j--) {   // 逆序更新，保证每件只选一次
            // 不选 i：dp[j] 不变；选 i：dp[j-price[i]] + save[i]
            dp[j] = max(dp[j], dp[j - price[i]] + save[i]);
        }
    }
    return dp[W];   // 预算 W 下的最大优惠
}`,

    // ============ M8-06 秒杀接口限流 · 环形队列滑动窗口 ============
    "ec-rate-limit": `// 秒杀限流：环形队列实现滑动窗口
// 队列存最近请求的时间戳；新请求先弹掉窗口外的旧记录，未满才放行。
long buf[CAP];          // 环形缓冲区，存时间戳
int head = 0, tail = 0; // 队头/队尾下标
int count = 0;          // 当前窗口内的请求数

bool allow(long now) {
    // 1) 弹出窗口外（now - WINDOW 之前）的旧时间戳
    while (count > 0 && buf[head] <= now - WINDOW) {
        head = (head + 1) % CAP;   // 取模回绕
        count--;
    }
    // 2) 窗口内请求数已达上限 -> 拒绝
    if (count >= LIMIT) return false;
    // 3) 放行：记录本次时间戳入队
    buf[tail] = now;
    tail = (tail + 1) % CAP;       // 取模回绕
    count++;
    return true;
}`,

    // ============ M8-07 商品库数据库索引 · 二叉搜索树 ============
    "ec-db-index": `// 商品库索引：二叉搜索树（B+ 树思想的简化代表）
// 左子树都比根小、右子树都比根大；查找像二分一样每次砍掉一半。
struct TreeNode { int id; Product* data; TreeNode *left, *right; };

// 按主键 id 等值查询：沿树比较下行
Product* search(TreeNode* root, int id) {
    TreeNode* p = root;
    while (p) {
        if (id == p->id) return p->data;   // 命中
        else if (id < p->id) p = p->left;  // 目标更小，进左子树
        else                 p = p->right; // 目标更大，进右子树
    }
    return nullptr;   // 未找到
}

// 范围查询 [lo, hi]：中序遍历天然有序，只收集落在区间内的节点
void rangeQuery(TreeNode* p, int lo, int hi, vector<Product*>& out) {
    if (!p) return;
    if (p->id > lo) rangeQuery(p->left, lo, hi, out);   // 先看左（更小的）
    if (lo <= p->id && p->id <= hi) out.push_back(p->data);
    if (p->id < hi) rangeQuery(p->right, lo, hi, out);  // 再看右（更大的）
}`,

    // ============ M8-08 商品列表分页排序 · 快速排序 ============
    "ec-pagination-sort": `// 商品列表分页排序：快速排序 + 分页切片
// 先按价格快排，再按页大小取出当前页。
int partition(int a[], int lo, int hi) {
    int pivot = a[hi];        // 选最右元素作基准
    int i = lo - 1;
    for (int j = lo; j < hi; j++) {
        if (a[j] < pivot) {   // 比基准小的换到左区
            i++;
            swap(a[i], a[j]);
        }
    }
    swap(a[i + 1], a[hi]);    // 基准归位
    return i + 1;
}

void quickSort(int a[], int lo, int hi) {
    if (lo >= hi) return;
    int p = partition(a, lo, hi);   // 分区：左 < 基准 < 右
    quickSort(a, lo, p - 1);        // 递归排左半
    quickSort(a, p + 1, hi);        // 递归排右半
}

// 排好序后取第 page 页（每页 size 条）
void getPage(int a[], int n, int page, int size) {
    quickSort(a, 0, n - 1);
    int start = page * size;        // 切片起点 = 页号 × 每页条数
    for (int i = start; i < start + size && i < n; i++) output(a[i]);
}`,

    // ============ M8-09 评论敏感词过滤 · Trie 字典树匹配 ============
    "ec-sensitive-filter": `// 评论敏感词过滤：把敏感词表建成 Trie，对评论逐字符扫描匹配
struct TrieNode { TrieNode* child[26]; bool isEnd; };

// 扫描评论，命中敏感词就打码（替换成 *）
void filter(TrieNode* root, char* text, int len) {
    for (int i = 0; i < len; i++) {     // 以每个位置为起点尝试匹配
        TrieNode* p = root;
        int j = i;
        while (j < len && p->child[text[j] - 'a']) {
            p = p->child[text[j] - 'a'];    // 沿 Trie 下行
            j++;
            if (p->isEnd) {                 // 走到某个敏感词结尾
                for (int k = i; k < j; k++) text[k] = '*';  // 打码
                break;
            }
        }
    }
}`,

    // ============ M8-10 下单全链路串讲 · 综合 ============
    "ec-order-pipeline": `// 下单全链路：把前面学的结构串成一次完整下单流程
// 每一步背后都是模块八某个知识点对应的数据结构/算法。
void placeOrder(User* user, const char* keyword) {
    // 1) 搜索：Trie 前缀树给出候选商品（M8-01）
    auto candidates = trie.findPrefix(keyword);
    // 2) 排序分页：快排按销量/价格排序后切片（M8-08）
    quickSort(candidates);
    auto page = getPage(candidates, 0, 20);
    // 3) 读详情：先查 LRU 缓存，未命中再回源（M8-03）
    Product* p = lru.get(productId);
    if (!p) { p = db.search(productId); lru.put(productId, p); }  // BST 索引 M8-07
    // 4) 凑单：背包 DP 算最优满减组合（M8-05）
    int saved = bestCoupon(cart.prices, cart.saves, cart.n);
    // 5) 限流：环形队列滑动窗口挡住超额请求（M8-06）
    if (!rateLimiter.allow(now())) return reject();
    // 6) 落库：订单写入数据库（走 BST 索引）
    db.insert(newOrder(user, cart, saved));
    // 7) 推荐：图 BFS 给出"买了还买"猜你喜欢（M8-04）
    auto recos = recommend(user->id);
    render(page, recos);
}`
};
