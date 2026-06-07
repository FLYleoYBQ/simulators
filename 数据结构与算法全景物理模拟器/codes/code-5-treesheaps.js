/**
 * 模块五 · 栈·队列·树·堆 —— 参考代码（C/C++）
 *
 * 结构：window.CODE_DATA.treesheaps[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.treesheaps.topics 的键一致。
 * 待填充：把每个空字符串替换为该知识点的 C/C++ 实现（带中文注释）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.treesheaps = {
    "stack-intro": `// 栈 Stack：后进先出 LIFO，只在一端（栈顶 top）进出
// 核心操作：push 压栈、pop 弹栈、peek 取栈顶、isEmpty 判空
// 应用：函数调用栈、表达式求值、括号匹配、撤销操作

#include <stdio.h>
#define SIZE 100
int stack[SIZE];     // 用数组存放元素
int top = -1;        // top 指向栈顶元素下标，-1 表示空栈

void push(int x) {
    if (top == SIZE - 1) return;  // 上溢：栈满
    stack[++top] = x;             // 先移动 top 再放入
}
int pop() {
    if (top == -1) return -1;     // 下溢：栈空
    return stack[top--];          // 先取值再移动 top
}
int main() {
    push(10); push(20); push(30);
    printf("%d ", pop());  // 30，最后进的最先出
    printf("%d ", pop());  // 20
    return 0;
}`,  // 栈的引入

    "stack-array": `// 栈的数组实现：用结构体封装容量、栈顶与数组指针
#include <stdio.h>
#include <stdlib.h>

struct Stack {
    int size;     // 容量
    int top;      // 栈顶下标
    int *arr;     // 动态数组
};

void create(struct Stack *s, int size) {
    s->size = size;
    s->top = -1;
    s->arr = (int*)malloc(size * sizeof(int));
}
int isFull(struct Stack *s)  { return s->top == s->size - 1; }
int isEmpty(struct Stack *s) { return s->top == -1; }

void push(struct Stack *s, int x) {
    if (isFull(s)) { printf("栈满\\n"); return; }
    s->arr[++s->top] = x;          // 入栈
}
int pop(struct Stack *s) {
    if (isEmpty(s)) return -1;     // 空栈
    return s->arr[s->top--];       // 出栈
}
int peek(struct Stack *s, int i) {  // 取从栈顶往下第 i 个
    int idx = s->top - i + 1;
    return (idx < 0) ? -1 : s->arr[idx];
}
// push/pop/peek 均为 O(1)；缺点：容量固定`,  // 栈的数组实现

    "stack-linkedlist": `// 栈的链表实现：把链表头当作栈顶，头插头删即 O(1)
#include <stdio.h>
#include <stdlib.h>

struct Node {
    int data;
    struct Node *next;
};
struct Node *top = NULL;   // 栈顶指针（指向链表头）

void push(int x) {
    struct Node *t = (struct Node*)malloc(sizeof(struct Node));
    if (t == NULL) { printf("堆已满\\n"); return; }  // 申请失败即上溢
    t->data = x;
    t->next = top;   // 新节点指向原栈顶
    top = t;         // 更新栈顶为新节点
}
int pop() {
    if (top == NULL) return -1;   // 栈空
    struct Node *t = top;
    int x = t->data;
    top = top->next;  // 栈顶下移
    free(t);          // 释放被弹出节点
    return x;
}
int peek() { return top ? top->data : -1; }  // 取栈顶
// 优点：容量只受内存限制，无需预设大小`,  // 栈的链表实现

    "parenthesis-matching": `// 括号匹配：遇左括号压栈，遇右括号弹栈并比对类型
#include <stdio.h>
#include <string.h>
char stack[100];
int top = -1;

int match(char a, char b) {      // 判断一对括号是否匹配
    return (a=='(' && b==')') || (a=='[' && b==']') || (a=='{' && b=='}');
}
int isBalanced(char *exp) {
    for (int i = 0; exp[i] != '\\0'; i++) {
        char c = exp[i];
        if (c=='(' || c=='[' || c=='{') {
            stack[++top] = c;                 // 左括号入栈
        } else if (c==')' || c==']' || c=='}') {
            if (top == -1) return 0;          // 右括号多余 -> 不匹配
            if (!match(stack[top--], c)) return 0;  // 类型不符 -> 不匹配
        }
    }
    return top == -1;   // 最终栈空才平衡（无多余左括号）
}
// isBalanced("{[()]}") = 1；isBalanced("(]") = 0`,  // 括号匹配

    "infix-to-postfix": `// 中缀转后缀：用栈处理运算符优先级
// 规则：操作数直接输出；运算符与栈顶比优先级，低则先弹出再压入
#include <stdio.h>
#include <ctype.h>
char stack[100]; int top = -1;

int pre(char x) {                 // 运算符优先级
    if (x=='+' || x=='-') return 1;
    if (x=='*' || x=='/') return 2;
    return 0;
}
void infixToPostfix(char *infix, char *postfix) {
    int j = 0;
    for (int i = 0; infix[i]; i++) {
        char c = infix[i];
        if (isalnum(c)) {                       // 操作数：直接输出
            postfix[j++] = c;
        } else {                                // 运算符
            // 栈顶优先级 >= 当前则先弹出（保证左结合）
            while (top != -1 && pre(stack[top]) >= pre(c))
                postfix[j++] = stack[top--];
            stack[++top] = c;                   // 当前运算符入栈
        }
    }
    while (top != -1) postfix[j++] = stack[top--];  // 弹出剩余运算符
    postfix[j] = '\\0';
}
// "a+b*c" -> "abc*+"`,  // 中缀转后缀

    "postfix-evaluation": `// 后缀表达式求值：操作数压栈，遇运算符弹出两数运算再压回
#include <stdio.h>
#include <ctype.h>
int stack[100]; int top = -1;

int evalPostfix(char *postfix) {
    for (int i = 0; postfix[i]; i++) {
        char c = postfix[i];
        if (isdigit(c)) {
            stack[++top] = c - '0';      // 字符转数字后入栈
        } else {
            int b = stack[top--];        // 注意顺序：后弹的是左操作数
            int a = stack[top--];
            int r;
            switch (c) {                 // 按运算符计算
                case '+': r = a + b; break;
                case '-': r = a - b; break;
                case '*': r = a * b; break;
                case '/': r = a / b; break;
                default:  r = 0;
            }
            stack[++top] = r;            // 结果压回栈
        }
    }
    return stack[top];   // 栈中最后剩下的就是答案
}
// evalPostfix("234*+") = 2 + 3*4 = 14`,  // 后缀表达式求值

    "queue-adt": `// 队列 Queue：先进先出 FIFO，队尾入队、队头出队
// 核心操作：enqueue 入队、dequeue 出队、front 取队头、isEmpty 判空
// 应用：任务调度、广度优先搜索 BFS、缓冲区

struct Queue {
    int size;     // 容量
    int front;    // 队头下标
    int rear;     // 队尾下标
    int *arr;     // 数据数组
};

// 逻辑模型：
//   front --> [a][b][c] <-- rear
//   enqueue 在 rear 端加入，dequeue 从 front 端取出
// 关键不变式：front 之前的元素已出队，rear 之后的位置为空
// 两个常见实现：① 数组（含循环队列）  ② 链表
// enqueue / dequeue 都应做到 O(1)`,  // 队列 ADT

    "queue-array": `// 队列的数组实现：front 指向队头前一格，rear 指向队尾元素
#include <stdio.h>
#include <stdlib.h>

struct Queue {
    int size, front, rear;
    int *arr;
};
void create(struct Queue *q, int size) {
    q->size = size;
    q->front = q->rear = -1;       // 初始空队列
    q->arr = (int*)malloc(size * sizeof(int));
}
void enqueue(struct Queue *q, int x) {
    if (q->rear == q->size - 1) { printf("队满\\n"); return; }  // 上溢
    q->arr[++q->rear] = x;         // 队尾推进并放入
}
int dequeue(struct Queue *q) {
    if (q->front == q->rear) return -1;   // 队空
    return q->arr[++q->front];     // 队头推进并取出
}
// 缺陷：front 出队后前部空间无法复用 -> 假溢出
//      解决办法见「循环队列」`,  // 队列的数组实现

    "circular-queue": `// 循环队列：下标用取模回绕，复用出队腾出的空间
#include <stdio.h>
#define SIZE 5
int arr[SIZE];
int front = 0, rear = 0;   // 留一个空位区分队空/队满

int isEmpty() { return front == rear; }
int isFull()  { return (rear + 1) % SIZE == front; }  // 牺牲一格判满

void enqueue(int x) {
    if (isFull()) { printf("队满\\n"); return; }
    rear = (rear + 1) % SIZE;   // 取模回绕
    arr[rear] = x;
}
int dequeue() {
    if (isEmpty()) return -1;
    front = (front + 1) % SIZE; // 取模回绕
    return arr[front];
}
// rear/front 走到末尾后回到 0，循环利用数组空间
// enqueue / dequeue 均为 O(1)`,  // 循环队列

    "queue-linkedlist": `// 队列的链表实现：front 指队头出队，rear 指队尾入队
#include <stdio.h>
#include <stdlib.h>

struct Node {
    int data;
    struct Node *next;
};
struct Node *front = NULL, *rear = NULL;

void enqueue(int x) {
    struct Node *t = (struct Node*)malloc(sizeof(struct Node));
    if (t == NULL) return;        // 申请失败
    t->data = x; t->next = NULL;
    if (rear == NULL) front = rear = t;   // 空队列：首个节点
    else { rear->next = t; rear = t; }    // 接到队尾并更新 rear
}
int dequeue() {
    if (front == NULL) return -1;         // 队空
    struct Node *t = front;
    int x = t->data;
    front = front->next;                  // 队头后移
    if (front == NULL) rear = NULL;       // 队列变空时同步 rear
    free(t);
    return x;
}
// 无容量限制，入队出队均 O(1)`,  // 队列的链表实现

    "deque-priority-queue": `// 一、双端队列 Deque：两端都能入队/出队
// 操作：pushFront / pushRear / popFront / popRear
// 可用双向链表或循环数组实现，是栈与队列的超集

// 二、优先队列 Priority Queue：出队的总是优先级最高者
// 与到达顺序无关，常用「堆」实现：插入/删除 O(log n)

// 三、双栈模拟队列：用两个栈实现 FIFO
struct Queue {
    int in[100], out[100];   // in 负责入队，out 负责出队
    int topIn, topOut;
};
void enqueue(struct Queue *q, int x) {
    q->in[++q->topIn] = x;   // 入队全压到 in 栈
}
int dequeue(struct Queue *q) {
    if (q->topOut == -1) {                  // out 空时把 in 倒过来
        while (q->topIn != -1)              // 倒一次即反转顺序
            q->out[++q->topOut] = q->in[q->topIn--];
    }
    if (q->topOut == -1) return -1;         // 两栈皆空
    return q->out[q->topOut--];             // 从 out 弹出即 FIFO
}`,  // 双端队列·优先队列·双栈队列

    "tree-terminology": `// 树 Tree：一对多的层级结构，n 个节点有 n-1 条边
// 术语：
//   根 root      —— 唯一无父节点的节点
//   父/子 parent/child —— 相邻两层的关系
//   叶子 leaf    —— 没有孩子的节点
//   度 degree    —— 一个节点的孩子个数
//   层 level     —— 根为第 1 层（或第 0 层）
//   高度 height  —— 从节点到最深叶子的最长边数
//   深度 depth   —— 从根到该节点的边数

struct TreeNode {
    int data;
    struct TreeNode *firstChild;   // 第一个孩子
    struct TreeNode *nextSibling;  // 下一个兄弟（左孩子右兄弟表示法）
};
// 用「左孩子-右兄弟」可把任意多叉树存成二叉链表`,  // 树的术语与计数

    "binary-tree-types": `// 二叉树：每个节点至多两个孩子（左、右）
// 性质：高度为 h 的二叉树，节点数范围 [h+1, 2^(h+1)-1]
//       n 个节点的二叉树，最小高度 floor(log2 n)
// 常见类型：
//   满二叉树 full   —— 每个节点要么 0 个要么 2 个孩子
//   完全二叉树 complete —— 除最后一层外都满，最后一层左对齐
//   完美二叉树 perfect —— 所有叶子在同一层
//   斜树 skewed    —— 每层只有一个节点（退化成链表）

struct Node {
    int data;
    struct Node *left;   // 左孩子
    struct Node *right;  // 右孩子
};
// 完全二叉树可用数组紧凑存储：
//   下标 i 的左孩子 2i+1，右孩子 2i+2，父节点 (i-1)/2`,  // 二叉树类型与性质

    "n-ary-tree": `// n 叉树：每个节点最多 n 个孩子
// 关系分析：设有 T 个节点、每节点 n 个孩子指针
//   总指针数  = T * n
//   非空指针数 = 边数 = T - 1
//   空指针数  = T*n - (T-1) = T*(n-1) + 1
// 例：二叉树(n=2) 空指针数 = T + 1，约一半指针被浪费

// 度数与节点数关系（设 deg_i 为节点 i 的度）：
//   边数 = sum(deg_i) = 节点总数 - 1
struct NaryNode {
    int data;
    struct NaryNode *child[10];  // 固定 n 个孩子指针
    int childCount;
};
// 浪费空间多 -> 实际常用「左孩子右兄弟」转为二叉树存储`,  // n 叉树分析

    "binary-tree-representation": `// 二叉树的两种表示法
#include <stdlib.h>

// 一、数组表示（适合完全二叉树）
//   根放下标 1；节点 i 的左孩子 2i，右孩子 2i+1，父 i/2
int tree[100];   // tree[i] = 节点值，0 表示空

// 二、链式表示（通用，最常用）
struct Node {
    int data;
    struct Node *left;
    struct Node *right;
};
struct Node* createNode(int x) {
    struct Node *t = (struct Node*)malloc(sizeof(struct Node));
    t->data = x;
    t->left = t->right = NULL;   // 叶子节点左右为空
    return t;
}
// 链式表示：n 个节点共有 n+1 个空指针域
// 数组表示：稀疏树会浪费大量空间，完全二叉树最省`,  // 二叉树的表示

    "tree-traversal": `// 二叉树四种遍历
#include <stdio.h>
struct Node { int data; struct Node *left, *right; };

void preorder(struct Node *p) {     // 前序：根 -> 左 -> 右
    if (p) { printf("%d ", p->data); preorder(p->left); preorder(p->right); }
}
void inorder(struct Node *p) {      // 中序：左 -> 根 -> 右
    if (p) { inorder(p->left); printf("%d ", p->data); inorder(p->right); }
}
void postorder(struct Node *p) {    // 后序：左 -> 右 -> 根
    if (p) { postorder(p->left); postorder(p->right); printf("%d ", p->data); }
}

// 层序遍历：借助队列，逐层从左到右
void levelorder(struct Node *root) {
    struct Node *q[100]; int f = 0, r = 0;
    if (root) q[r++] = root;
    while (f < r) {
        struct Node *p = q[f++];        // 出队
        printf("%d ", p->data);
        if (p->left)  q[r++] = p->left;  // 孩子依次入队
        if (p->right) q[r++] = p->right;
    }
}`,  // 二叉树遍历

    "tree-from-traversal": `// 由遍历序列重建二叉树
// 关键：前序的第一个 / 后序的最后一个 = 根；
//       在中序中找到根，左侧为左子树、右侧为右子树
#include <stdlib.h>
struct Node { int data; struct Node *left, *right; };

// 用「前序 + 中序」重建
int preIdx = 0;
struct Node* build(int pre[], int in[], int inStart, int inEnd) {
    if (inStart > inEnd) return NULL;            // 区间为空
    struct Node *node = (struct Node*)malloc(sizeof(struct Node));
    node->data = pre[preIdx++];                  // 前序当前值为根
    node->left = node->right = NULL;
    int i = inStart;
    while (i <= inEnd && in[i] != node->data) i++;  // 中序里定位根
    node->left  = build(pre, in, inStart, i - 1);   // 左子树
    node->right = build(pre, in, i + 1, inEnd);     // 右子树
    return node;
}
// 注意：仅前序+后序无法唯一确定一棵树，必须含中序`,  // 由遍历重建树

    "tree-height-count": `// 求二叉树的高度、节点数、叶子数（均为后序递归）
#include <stdio.h>
struct Node { int data; struct Node *left, *right; };

int height(struct Node *p) {           // 高度 = 左右子树最大高度 + 1
    if (p == NULL) return -1;          // 空树高度记为 -1（按边计）
    int lh = height(p->left);
    int rh = height(p->right);
    return (lh > rh ? lh : rh) + 1;
}
int count(struct Node *p) {            // 节点总数 = 左 + 右 + 1
    if (p == NULL) return 0;
    return count(p->left) + count(p->right) + 1;
}
int countLeaf(struct Node *p) {        // 叶子数：左右皆空才 +1
    if (p == NULL) return 0;
    if (p->left == NULL && p->right == NULL) return 1;
    return countLeaf(p->left) + countLeaf(p->right);
}
// 三者都遍历每个节点一次，时间 O(n)`,  // 树的高度与节点计数

    "bst": `// 二叉搜索树 BST：左子树 < 根 < 右子树，中序遍历得有序序列
#include <stdlib.h>
struct Node { int data; struct Node *left, *right; };

struct Node* insert(struct Node *root, int x) {
    if (root == NULL) {                       // 找到空位即插入
        struct Node *t = (struct Node*)malloc(sizeof(struct Node));
        t->data = x; t->left = t->right = NULL;
        return t;
    }
    if (x < root->data)      root->left  = insert(root->left, x);  // 去左
    else if (x > root->data) root->right = insert(root->right, x); // 去右
    return root;                              // 相等则不插入
}
struct Node* search(struct Node *root, int key) {
    if (root == NULL || root->data == key) return root;
    return key < root->data ? search(root->left, key)
                            : search(root->right, key);
}
struct Node* findMin(struct Node *p) { while (p->left) p = p->left; return p; }

struct Node* deleteNode(struct Node *root, int x) {
    if (root == NULL) return NULL;
    if (x < root->data)      root->left  = deleteNode(root->left, x);
    else if (x > root->data) root->right = deleteNode(root->right, x);
    else {                                    // 命中待删节点
        if (root->left == NULL)  { struct Node *r = root->right; free(root); return r; }
        if (root->right == NULL) { struct Node *l = root->left;  free(root); return l; }
        struct Node *succ = findMin(root->right);  // 用右子树最小值顶替
        root->data = succ->data;
        root->right = deleteNode(root->right, succ->data);
    }
    return root;
}
// 平均查找/插入/删除 O(log n)`,  // 二叉搜索树 BST

    "bst-drawback": `// BST 的缺陷：按有序数据插入会退化成「斜树」，操作降为 O(n)
#include <stdlib.h>
struct Node { int data; struct Node *left, *right; };

// 依次插入 10,20,30,40 -> 没有左孩子，退化成链表：
//   10
//     \\
//      20
//        \\
//         30
//           \\
//            40
// 此时 search(40) 要走 4 步 = O(n)，失去二分优势

// 根本原因：BST 不会自动平衡，高度可能达到 n-1
// 解决：引入自平衡树（AVL、红黑树），插入后通过旋转把高度
//      约束在 O(log n)，保证最坏情况也高效
int height(struct Node *p) {
    if (p == NULL) return -1;
    int l = height(p->left), r = height(p->right);
    return (l > r ? l : r) + 1;   // 斜树时 height ≈ n-1
}`,  // BST 的缺陷

    "avl-tree": `// AVL 树：带平衡因子的 BST，任意节点左右子树高度差 <= 1
#include <stdlib.h>
struct Node { int data, height; struct Node *left, *right; };

int h(struct Node *p) { return p ? p->height : -1; }
int max(int a, int b) { return a > b ? a : b; }
int bf(struct Node *p) { return h(p->left) - h(p->right); } // 平衡因子

struct Node* rightRotate(struct Node *y) {   // LL 型：右旋
    struct Node *x = y->left;
    y->left = x->right;
    x->right = y;
    y->height = max(h(y->left), h(y->right)) + 1;
    x->height = max(h(x->left), h(x->right)) + 1;
    return x;                                 // x 成为新根
}
struct Node* leftRotate(struct Node *x) {    // RR 型：左旋
    struct Node *y = x->right;
    x->right = y->left;
    y->left = x;
    x->height = max(h(x->left), h(x->right)) + 1;
    y->height = max(h(y->left), h(y->right)) + 1;
    return y;
}
struct Node* insert(struct Node *node, int key) {
    if (node == NULL) {
        struct Node *t = (struct Node*)malloc(sizeof(struct Node));
        t->data = key; t->height = 0; t->left = t->right = NULL;
        return t;
    }
    if (key < node->data) node->left  = insert(node->left, key);
    else                  node->right = insert(node->right, key);
    node->height = max(h(node->left), h(node->right)) + 1;

    int b = bf(node);                          // 检查并修复失衡
    if (b > 1 && key < node->left->data)  return rightRotate(node);          // LL
    if (b < -1 && key > node->right->data) return leftRotate(node);          // RR
    if (b > 1 && key > node->left->data)  { node->left = leftRotate(node->left); return rightRotate(node); }  // LR
    if (b < -1 && key < node->right->data) { node->right = rightRotate(node->right); return leftRotate(node); } // RL
    return node;
}`,  // AVL 树

    "23-234-tree": `// 2-3 树与 2-3-4 树：多路平衡查找树，所有叶子始终在同一层
// 节点类型：
//   2-节点：1 个关键字、2 个孩子
//   3-节点：2 个关键字、3 个孩子
//   4-节点：3 个关键字、4 个孩子（仅 2-3-4 树有）

struct Node234 {
    int keys[3];        // 最多 3 个关键字
    struct Node234 *child[4];  // 最多 4 个孩子
    int numKeys;        // 当前关键字个数
};

// 插入策略（自顶向下）：
//   1. 沿途遇到 4-节点就「分裂」：中间键上移到父节点，
//      左右各成一个 2-节点
//   2. 到达叶子后插入关键字
//   3. 因为提前分裂，父节点一定有空位，绝不会上溢
// 关键不变式：通过分裂/合并维持「所有叶子同层」-> 完美平衡
// 2-3-4 树与红黑树一一对应（红黑树是其二叉化表示）`,  // 2-3 树与 2-3-4 树

    "red-black-tree": `// 红黑树：自平衡 BST，靠 5 条规则把最长路径 <= 2 倍最短路径
// 规则：① 节点非红即黑 ② 根为黑 ③ 红节点的孩子必为黑
//       ④ 叶子(NIL)为黑 ⑤ 任一节点到各叶子的黑节点数相同
#include <stdlib.h>
enum Color { RED, BLACK };
struct Node {
    int data;
    enum Color color;          // 新插入节点先染红，破坏最少
    struct Node *left, *right, *parent;
};

// 插入修复核心思路（新节点 z 为红色，可能与红父冲突）：
//   情形1：叔叔为红 -> 父、叔变黑，祖父变红，递归向上处理祖父
//   情形2：叔叔为黑且 z 为内侧 -> 对父节点旋转，转成情形3
//   情形3：叔叔为黑且 z 为外侧 -> 父变黑、祖父变红，对祖父旋转
void fixInsert(struct Node **root, struct Node *z) {
    while (z->parent && z->parent->color == RED) {
        // 取祖父、叔叔，按上述三种情形做「重新染色 + 旋转」
        // 旋转方向取决于父节点是祖父的左孩子还是右孩子
        // ...（左右对称，篇幅所限省略具体旋转代码）
    }
    (*root)->color = BLACK;    // 规则②：最后强制根为黑
}
// 插入/删除/查找均 O(log n)，比 AVL 旋转更少，写库常用`,  // 红黑树

    "heap": `// 堆 Heap：完全二叉树，用数组存储；大顶堆中父 >= 子
//   下标 i：左孩子 2i+1，右孩子 2i+2，父 (i-1)/2
#include <stdio.h>
int heap[100];
int n = 0;          // 当前元素个数

void insert(int x) {            // 插入：放末尾后「上浮」
    int i = n++;
    heap[i] = x;
    while (i > 0 && heap[(i-1)/2] < heap[i]) {   // 比父大则交换
        int t = heap[i]; heap[i] = heap[(i-1)/2]; heap[(i-1)/2] = t;
        i = (i-1)/2;            // 继续与新父比较
    }
}
int deleteMax() {               // 删除堆顶：末尾顶替后「下沉」
    int root = heap[0];
    heap[0] = heap[--n];
    int i = 0;
    while (1) {
        int l = 2*i+1, r = 2*i+2, big = i;
        if (l < n && heap[l] > heap[big]) big = l;   // 找最大孩子
        if (r < n && heap[r] > heap[big]) big = r;
        if (big == i) break;                          // 已就位
        int t = heap[i]; heap[i] = heap[big]; heap[big] = t;
        i = big;               // 继续下沉
    }
    return root;
}
// 堆排序：反复 deleteMax 取出的元素即降序/升序序列
// 插入与删除均为 O(log n)`,  // 堆与堆排序

    "heapify-priority": `// Heapify 建堆：自底向上对每个非叶节点「下沉」，O(n) 建成堆
#include <stdio.h>

void siftDown(int a[], int n, int i) {   // 让以 i 为根的子树满足堆性质
    while (1) {
        int l = 2*i+1, r = 2*i+2, big = i;
        if (l < n && a[l] > a[big]) big = l;
        if (r < n && a[r] > a[big]) big = r;
        if (big == i) break;
        int t = a[i]; a[i] = a[big]; a[big] = t;  // 与较大孩子交换
        i = big;
    }
}
void buildHeap(int a[], int n) {
    // 从最后一个非叶节点 (n/2-1) 倒着下沉，比逐个插入更快
    for (int i = n/2 - 1; i >= 0; i--) siftDown(a, n, i);
}
void heapSort(int a[], int n) {
    buildHeap(a, n);
    for (int i = n - 1; i > 0; i--) {     // 反复把堆顶换到末尾
        int t = a[0]; a[0] = a[i]; a[i] = t;
        siftDown(a, i, 0);                // 缩小范围后重新下沉
    }
}
// 优先队列即用堆实现：入队 = insert，出队最高优先级 = deleteMax`  // Heapify 与优先队列
};
