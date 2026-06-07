/**
 * 模块四 · 链表 —— 参考代码（C/C++）
 *
 * 结构：window.CODE_DATA.linkedlist[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.linkedlist.topics 的键一致。
 * 待填充：把每个空字符串替换为该知识点的 C/C++ 实现（带中文注释）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.linkedlist = {
    "why-linked-list": `// 为何需要链表：数组大小固定，扩容要重新申请内存并整体搬迁
#include <stdio.h>
#include <stdlib.h>

void arrayProblem() {
    int size = 5;
    int *a = (int*)malloc(size * sizeof(int));  // 一开始只能定一个固定大小
    for (int i = 0; i < size; i++) a[i] = i + 1;

    // 现在要存第 6 个元素，但数组已满 —— 必须扩容：
    int *b = (int*)malloc(2 * size * sizeof(int));  // ① 申请更大的新数组
    for (int i = 0; i < size; i++) b[i] = a[i];     // ② 旧数据整体拷贝，O(n)
    free(a);                                         // ③ 释放旧数组
    a = b;                                           // ④ 指向新数组
    a[size] = 6;
    free(a);
}

// 链表方案：节点离散分配，按需增长，不需要预先定大小、也不必整体搬迁
struct Node { int data; struct Node *next; };

struct Node* newNode(int x) {
    struct Node *p = (struct Node*)malloc(sizeof(struct Node));  // 用多少申请多少
    p->data = x;
    p->next = NULL;
    return p;
}`,

    "linked-list-basics": `// 链表节点 = 数据域 data + 指针域 next（指向下一个节点）
#include <stdio.h>
#include <stdlib.h>

struct Node { int data; struct Node *next; };
struct Node *head = NULL;   // 头指针，指向第一个节点；空链表为 NULL

// 用数组创建一条链表（尾插法）
void create(int A[], int n) {
    struct Node *last, *t;
    head = (struct Node*)malloc(sizeof(struct Node));
    head->data = A[0];
    head->next = NULL;
    last = head;
    for (int i = 1; i < n; i++) {
        t = (struct Node*)malloc(sizeof(struct Node));
        t->data = A[i];
        t->next = NULL;
        last->next = t;   // 接到链尾
        last = t;         // last 后移
    }
}

// 循环遍历显示
void display(struct Node *p) {
    while (p != NULL) {           // 直到走到 NULL 结束
        printf("%d ", p->data);
        p = p->next;              // 指针后移
    }
    printf("\\n");
}

// 递归显示（先打印再递归 => 正序）
void displayRec(struct Node *p) {
    if (p != NULL) {
        printf("%d ", p->data);
        displayRec(p->next);
    }
}`,

    "ll-count-sum-max": `// 遍历链表完成计数、求和、求最大值三种聚合操作
#include <stdio.h>
struct Node { int data; struct Node *next; };

// 计数：走一遍数节点个数
int count(struct Node *p) {
    int c = 0;
    while (p != NULL) { c++; p = p->next; }
    return c;
}

// 递归计数
int countRec(struct Node *p) {
    if (p == NULL) return 0;
    return 1 + countRec(p->next);
}

// 求和
int sum(struct Node *p) {
    int s = 0;
    while (p != NULL) { s += p->data; p = p->next; }
    return s;
}

// 求最大值
int maxVal(struct Node *p) {
    int m = -2147483648;          // 初始化为最小可能值
    while (p != NULL) {
        if (p->data > m) m = p->data;   // 刷新最大值
        p = p->next;
    }
    return m;
}`,

    "ll-search": `// 链表查找：只能线性扫描（不支持随机访问）
#include <stdio.h>
struct Node { int data; struct Node *next; };

// 普通线性查找：找到返回节点指针，找不到返回 NULL
struct Node* search(struct Node *p, int key) {
    while (p != NULL) {
        if (p->data == key) return p;   // 命中
        p = p->next;
    }
    return NULL;
}

// 改进：移到前端 (Move To Head)
// 把命中节点挪到链表头，使高频访问的元素下次更快被找到
struct Node* searchMTF(struct Node **head, int key) {
    struct Node *p = *head, *prev = NULL;
    while (p != NULL) {
        if (p->data == key) {
            if (prev != NULL) {          // 不是头节点才需要搬移
                prev->next = p->next;    // 前驱跳过 p
                p->next = *head;         // p 接到原头部之前
                *head = p;               // 更新头指针
            }
            return p;
        }
        prev = p;
        p = p->next;
    }
    return NULL;
}`,

    "ll-insert": `// 链表插入：定位需遍历 O(n)，改指针本身 O(1)
#include <stdio.h>
#include <stdlib.h>
struct Node { int data; struct Node *next; };

// 在位置 index 处插入 x（index 从 0 开始，0 表示插在表头）
void insert(struct Node **head, int index, int x) {
    struct Node *t = (struct Node*)malloc(sizeof(struct Node));
    t->data = x;

    if (index == 0) {            // 头插：新节点成为第一个
        t->next = *head;
        *head = t;
        return;
    }
    struct Node *p = *head;
    for (int i = 0; i < index - 1 && p != NULL; i++)
        p = p->next;             // 走到第 index-1 个节点（前驱）
    if (p != NULL) {
        t->next = p->next;       // ① 新节点指向后继
        p->next = t;             // ② 前驱指向新节点（顺序不能反）
    }
}

// 尾插：插到链表末尾
void insertLast(struct Node **head, int x) {
    struct Node *t = (struct Node*)malloc(sizeof(struct Node));
    t->data = x;
    t->next = NULL;
    if (*head == NULL) { *head = t; return; }
    struct Node *p = *head;
    while (p->next != NULL) p = p->next;   // 走到最后一个节点
    p->next = t;
}`,

    "ll-insert-sorted": `// 有序链表插入：找到第一个比 x 大的节点，插在它前面，保持升序
#include <stdio.h>
#include <stdlib.h>
struct Node { int data; struct Node *next; };

void sortedInsert(struct Node **head, int x) {
    struct Node *t = (struct Node*)malloc(sizeof(struct Node));
    t->data = x;
    t->next = NULL;

    struct Node *p = *head, *prev = NULL;
    // 一直走到 p 为 NULL 或 p->data >= x，prev 即插入点的前驱
    while (p != NULL && p->data < x) {
        prev = p;
        p = p->next;
    }
    if (prev == NULL) {          // 插在表头（x 最小，或链表为空）
        t->next = *head;
        *head = t;
    } else {                     // 插在 prev 与 p 之间
        t->next = prev->next;
        prev->next = t;
    }
}`,

    "ll-delete": `// 链表删除：让前驱指针跳过目标节点，再释放其内存
#include <stdio.h>
#include <stdlib.h>
struct Node { int data; struct Node *next; };

// 删除位置 index 处的节点（index 从 0 开始），返回被删的值
int deleteAt(struct Node **head, int index) {
    if (*head == NULL) return -1;
    struct Node *p = *head, *prev = NULL;
    int x;

    if (index == 0) {            // 删头节点
        *head = p->next;         // 头指针后移
        x = p->data;
        free(p);                 // 释放内存
        return x;
    }
    for (int i = 0; i < index && p != NULL; i++) {
        prev = p;                // 记录前驱
        p = p->next;
    }
    if (p != NULL) {
        prev->next = p->next;    // 前驱跳过 p
        x = p->data;
        free(p);                 // 释放 p
        return x;
    }
    return -1;
}

// 按值删除第一个匹配的节点
void deleteByValue(struct Node **head, int key) {
    struct Node *p = *head, *prev = NULL;
    while (p != NULL && p->data != key) { prev = p; p = p->next; }
    if (p == NULL) return;                 // 未找到
    if (prev == NULL) *head = p->next;     // 删头
    else prev->next = p->next;             // 删中间/尾
    free(p);
}`,

    "ll-sorted-duplicates": `// 一趟遍历判断是否升序有序；删除已排序链表中的重复节点
#include <stdio.h>
#include <stdlib.h>
struct Node { int data; struct Node *next; };

// 判断链表是否非递减有序：相邻逆序则返回 0
int isSorted(struct Node *p) {
    int prev = -2147483648;        // 上一个值，初始为最小
    while (p != NULL) {
        if (p->data < prev) return 0;   // 出现下降，非有序
        prev = p->data;
        p = p->next;
    }
    return 1;                       // 全程不下降，有序
}

// 删除有序链表中的重复元素（相同值相邻，保留一个）
void removeDuplicates(struct Node *p) {
    struct Node *q = p ? p->next : NULL;
    while (q != NULL) {
        if (p->data != q->data) {   // 值不同，两指针一起前移
            p = q;
            q = q->next;
        } else {                    // 值相同，删除 q
            p->next = q->next;      // p 跳过 q
            free(q);
            q = p->next;            // q 指向新的后继
        }
    }
}`,

    "ll-reverse": `// 链表反转：把每个节点的 next 指向其前驱
#include <stdio.h>
struct Node { int data; struct Node *next; };

// 滑动指针法（三指针）：O(n) 时间，O(1) 空间
struct Node* reverse(struct Node *head) {
    struct Node *prev = NULL, *curr = head, *next = NULL;
    while (curr != NULL) {
        next = curr->next;   // ① 先记住后继，防止断链
        curr->next = prev;   // ② 当前节点反向指向前驱
        prev = curr;         // ③ prev 前移
        curr = next;         // ④ curr 前移
    }
    return prev;             // prev 最终指向新的头节点
}

// 递归反转：先到表尾，再回溯改指向
struct Node* reverseRec(struct Node *p) {
    if (p == NULL || p->next == NULL) return p;   // 基准：空或单节点
    struct Node *newHead = reverseRec(p->next);   // 反转后半部分
    p->next->next = p;        // 让后继反过来指向自己
    p->next = NULL;           // 断开原来的指向
    return newHead;           // 新头始终是原链表的最后一个节点
}`,

    "ll-concat-merge": `// 连接：把第二条链表接到第一条尾部；合并：归并两条有序链表
#include <stdio.h>
struct Node { int data; struct Node *next; };

// 连接 first 与 second，返回连接后的头
struct Node* concat(struct Node *first, struct Node *second) {
    if (first == NULL) return second;
    struct Node *p = first;
    while (p->next != NULL) p = p->next;   // 走到 first 的尾部
    p->next = second;                      // 尾部接上 second
    return first;
}

// 归并两条升序链表，结果仍升序（原地拼接，不新建节点）
struct Node* merge(struct Node *a, struct Node *b) {
    struct Node dummy;        // 哑结点，简化头部处理
    struct Node *tail = &dummy;
    dummy.next = NULL;
    while (a != NULL && b != NULL) {
        if (a->data <= b->data) { tail->next = a; a = a->next; }
        else                    { tail->next = b; b = b->next; }
        tail = tail->next;
    }
    tail->next = (a != NULL) ? a : b;   // 接上剩余的那一条
    return dummy.next;
}`,

    "ll-loop-detection": `// 检测环：Floyd 快慢指针（龟兔赛跑）
#include <stdio.h>
struct Node { int data; struct Node *next; };

// 有环返回 1，无环返回 0
int hasLoop(struct Node *head) {
    struct Node *slow = head, *fast = head;
    do {
        if (slow != NULL) slow = slow->next;        // 慢指针走 1 步
        if (fast != NULL && fast->next != NULL)
            fast = fast->next->next;                // 快指针走 2 步
        else
            fast = NULL;                            // 快指针到 NULL：无环
    } while (slow != NULL && fast != NULL && slow != fast);
    // 若两指针相遇 (slow == fast) 则存在环
    return (slow != NULL && slow == fast) ? 1 : 0;
}`,

    "circular-linked-list": `// 循环链表：尾节点的 next 指回头节点，遍历靠 "回到 head" 判终止
#include <stdio.h>
#include <stdlib.h>
struct Node { int data; struct Node *next; };
struct Node *head = NULL;

// 用 do-while 遍历显示（普通 while 会因为永不为 NULL 而死循环）
void display(struct Node *h) {
    struct Node *p = h;
    if (h == NULL) return;
    do {
        printf("%d ", p->data);
        p = p->next;
    } while (p != h);          // 回到头节点即结束
    printf("\\n");
}

// 在表头插入，并维护循环性
void insertFront(struct Node **head, int x) {
    struct Node *t = (struct Node*)malloc(sizeof(struct Node));
    t->data = x;
    if (*head == NULL) {       // 空表：自己指向自己
        t->next = t;
        *head = t;
        return;
    }
    struct Node *last = *head;
    while (last->next != *head) last = last->next;  // 找到尾节点
    t->next = *head;           // 新节点指向原头
    last->next = t;            // 尾节点指向新头
    *head = t;                 // 更新头指针
}`,

    "doubly-linked-list": `// 双向链表：每个节点含 prev 与 next，可双向遍历
#include <stdio.h>
#include <stdlib.h>
struct Node { struct Node *prev; int data; struct Node *next; };

// 头插
void insertFront(struct Node **head, int x) {
    struct Node *t = (struct Node*)malloc(sizeof(struct Node));
    t->data = x;
    t->prev = NULL;
    t->next = *head;
    if (*head != NULL) (*head)->prev = t;   // 原头的 prev 指向新节点
    *head = t;
}

// 删除指定节点 p（无需找前驱，直接用 p->prev）
void deleteNode(struct Node **head, struct Node *p) {
    if (p == NULL) return;
    if (p->prev != NULL) p->prev->next = p->next;  // 前驱接后继
    else *head = p->next;                          // p 是头节点
    if (p->next != NULL) p->next->prev = p->prev;  // 后继接前驱
    free(p);
}

// 反转：交换每个节点的 prev 与 next
struct Node* reverse(struct Node *head) {
    struct Node *temp = NULL, *p = head;
    while (p != NULL) {
        temp = p->prev;        // 交换 prev 与 next
        p->prev = p->next;
        p->next = temp;
        p = p->prev;           // 注意：交换后，原 next 现在是 prev
    }
    if (temp != NULL) head = temp->prev;   // temp 停在原尾节点的前一格
    return head;
}`,

    "ll-array-comparison": `// 数组 vs 链表 —— 选型对比（无固定代码，列要点）
//
// 维度            数组                      链表
// ----------------------------------------------------------------
// 内存            连续，需预先定容量        离散，按需分配
// 随机访问 a[i]   O(1) 下标直达             O(n) 必须从头遍历
// 插入/删除头部   O(n) 整体搬迁             O(1) 只改指针
// 额外空间        无                        每节点多一个指针域
// 缓存友好        好（局部性强）            差（节点分散）
//
// 选型口诀：
//   频繁随机访问、元素个数稳定  -> 用数组
//   频繁头尾增删、大小不可预知  -> 用链表
//
// 各类链表：
//   单链表    —— 只能单向遍历，结构最省
//   双向链表  —— 可双向遍历，删除/反向更方便，多一指针
//   循环链表  —— 首尾相连，适合轮转调度
struct ArrayList { int *a; int size; int length; };          // 数组结构
struct Node      { int data; struct Node *next; };           // 链表结构`,

    "ll-challenges": `// 链表经典题：① 快慢指针找中间节点 ② 找两链表的交点
#include <stdio.h>
struct Node { int data; struct Node *next; };

// 找中间节点：慢指针走 1 步，快指针走 2 步，快到尾时慢即中点
struct Node* findMiddle(struct Node *head) {
    struct Node *slow = head, *fast = head;
    while (fast != NULL && fast->next != NULL) {
        slow = slow->next;          // 1 步
        fast = fast->next->next;    // 2 步
    }
    return slow;                    // 偶数个节点时返回靠后的中点
}

// 找两条链表的交点（Y 形相交，返回相交起点）
struct Node* getIntersection(struct Node *a, struct Node *b) {
    int la = 0, lb = 0;
    struct Node *p = a, *q = b;
    while (p != NULL) { la++; p = p->next; }   // 量长度 la
    while (q != NULL) { lb++; q = q->next; }   // 量长度 lb

    p = a; q = b;
    int d = la - lb;
    while (d > 0)  { p = p->next; d--; }       // 长链先走差值步
    while (d < 0)  { q = q->next; d++; }
    while (p != NULL && q != NULL) {           // 之后同步前进
        if (p == q) return p;                  // 指针相等即交点
        p = p->next;
        q = q->next;
    }
    return NULL;                               // 不相交
}`,

    "ll-applications": `// 链表应用：① 多项式相加 ② 稀疏矩阵的三元组链式存储
#include <stdio.h>
#include <stdlib.h>

// 多项式项：系数 coeff、指数 exp、指向下一项
struct PolyNode { int coeff; int exp; struct PolyNode *next; };

// 两个按指数降序的多项式相加
struct PolyNode* addPoly(struct PolyNode *a, struct PolyNode *b) {
    struct PolyNode dummy, *tail = &dummy;
    dummy.next = NULL;
    while (a != NULL && b != NULL) {
        struct PolyNode *t = (struct PolyNode*)malloc(sizeof(struct PolyNode));
        t->next = NULL;
        if (a->exp == b->exp) {            // 同指数：系数相加
            t->coeff = a->coeff + b->coeff;
            t->exp = a->exp;
            a = a->next; b = b->next;
        } else if (a->exp > b->exp) {      // a 指数大：先取 a
            t->coeff = a->coeff; t->exp = a->exp; a = a->next;
        } else {                           // b 指数大：先取 b
            t->coeff = b->coeff; t->exp = b->exp; b = b->next;
        }
        tail->next = t; tail = t;
    }
    tail->next = (a != NULL) ? a : b;      // 接上剩余项
    return dummy.next;
}

// 稀疏矩阵：只存非零元素的 (行, 列, 值)，节省内存
struct MatrixNode {
    int row, col, value;
    struct MatrixNode *next;
};`
};
