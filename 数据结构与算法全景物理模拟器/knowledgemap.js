/**
 * 知识图谱页面 - 6 个页签内容（覆盖全课程 28 章）
 *
 * tab：story 故事串讲 / overview 整体架构 / journey 学习路线 /
 *      layers 复杂度对照 / decision 选型决策 / practice 实战清单
 *
 * 维护要点：故事/架构/时序中所有 tech、arch-node、seq-tag 三类标签
 * 的文本，都必须在 glossary 中有同名词条，否则点击显示「暂无说明」。
 */

const KnowledgeMap = {};

// ==================== 0. 故事串讲 ====================
KnowledgeMap.story = function() {
    return `
        <div class="story-wrap">
            <div class="story-intro">
                <h2>📦 比喻：把数据结构想象成「一座仓库的管理之道」</h2>
                <p>数据是货物，内存是仓库。怎么摆货（物理结构）、怎么取货（逻辑结构）、怎么快速找货（算法），就是这门课的全部。下面用一座仓库把 28 章串起来。</p>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第1章</span>🏗️ 仓库的地基：内存与复杂度</h3>
                <p class="story-text">
                    仓库的货架按编号排成一条直线，这就是<span class="tech">内存</span>——每个格子有唯一<span class="tech">地址</span>。
                    临时用的小推车随用随还，放在<span class="tech">栈区</span>；要长期占用的大件，得专门申请仓位，放在<span class="tech">堆区</span>。
                    我们还得知道每种取货方式要花多少工时，这就是<span class="tech">时间复杂度</span>和<span class="tech">空间复杂度</span>。
                </p>
                <div class="story-quote">📚 涉及知识：栈vs堆内存、物理vs逻辑结构、ADT、时间/空间复杂度</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第2章</span>🔁 镜子迷宫：递归</h3>
                <p class="story-text">
                    走进一个对着镜子的房间，每面镜子里又是一个同样的房间——这就是<span class="tech">递归</span>。
                    每进一层就在<span class="tech">调用栈</span>上记一笔，走到尽头的<span class="tech">基准条件</span>才开始往回退。
                    <span class="tech">汉诺塔</span>、<span class="tech">斐波那契</span>都是镜子迷宫；聪明的做法是把走过的路记下来，这叫<span class="tech">记忆化</span>。
                </p>
                <div class="story-quote">📚 涉及知识：递归追踪、递归用栈、递归种类、阶乘、幂、斐波那契、nCr、汉诺塔</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第3章</span>📊 一排货架：数组与字符串</h3>
                <p class="story-text">
                    最简单的摆法是一长排连续货架，这就是<span class="tech">数组</span>，靠编号一步到位（O(1)）。
                    如果货架已按编号排好序，找货可以每次砍掉一半，这就是<span class="tech">二分查找</span>。
                    一串字符也是数组，叫<span class="tech">字符串</span>。货架大部分是空的？用<span class="tech">稀疏矩阵</span>只记非空格子。
                </p>
                <div class="story-quote">📚 涉及知识：数组ADT、线性查找、二分查找、字符串、矩阵、稀疏矩阵、多项式</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第4章</span>🔗 灵活的货串：链表</h3>
                <p class="story-text">
                    货物散落各处，每件货上贴张纸条指向下一件——这就是<span class="tech">链表</span>。
                    插货删货只改纸条（O(1)），但找货得顺着纸条一件件走。
                    纸条指回头是<span class="tech">循环链表</span>，前后都有纸条是<span class="tech">双向链表</span>。
                </p>
                <div class="story-quote">📚 涉及知识：单链表、循环链表、双向链表、链表vs数组</div>
            </div>

            <div class="story-chapter warn">
                <h3><span class="ch-num">第5章</span>📚 两种取货口：栈与队列</h3>
                <p class="story-text">
                    只能从顶上拿的一摞箱子是<span class="tech">栈</span>（后进先出），用来做<span class="tech">括号匹配</span>、表达式求值。
                    排队取货、先到先得是<span class="tech">队列</span>（先进先出）；把队尾接回队头省空间叫<span class="tech">循环队列</span>。
                </p>
                <div class="story-quote">📚 涉及知识：栈、括号匹配、中缀转后缀、队列、循环队列、双端队列、优先队列</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第6章</span>🌳 家谱树：树与查找树</h3>
                <p class="story-text">
                    货物按层级分类，像一棵倒挂的<span class="tech">二叉树</span>，访问要靠<span class="tech">树的遍历</span>。
                    左小右大地摆放就是<span class="tech">二叉搜索树</span>，找货平均 O(log n)。
                    但树可能长歪，于是有自动配平的<span class="tech">AVL树</span>和<span class="tech">红黑树</span>。
                </p>
                <div class="story-quote">📚 涉及知识：二叉树术语、遍历、BST、AVL树、2-3-4树、红黑树</div>
            </div>

            <div class="story-chapter danger">
                <h3><span class="ch-num">第7章</span>⛰️ 优先通道：堆</h3>
                <p class="story-text">
                    永远让最重要的货在最顶上，这就是<span class="tech">堆</span>。它是<span class="tech">优先队列</span>的最佳实现，
                    反复取顶就能排序，这叫<span class="tech">堆排序</span>，O(n log n)。
                </p>
                <div class="story-quote">📚 涉及知识：堆、堆插入删除、堆排序、Heapify、堆做优先队列</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第8章</span>🔀 整理货架：排序与哈希</h3>
                <p class="story-text">
                    把货排整齐有很多办法：相邻交换的<span class="tech">冒泡排序</span>、分区递归的<span class="tech">快速排序</span>、
                    分治合并的<span class="tech">归并排序</span>，还有不比较的<span class="tech">计数排序</span>。
                    想不排序也能秒找？给每件货算个编号直接定位，这就是<span class="tech">哈希表</span>，冲突了就用<span class="tech">链地址法</span>或<span class="tech">开放地址法</span>。
                </p>
                <div class="story-quote">📚 涉及知识：冒泡/插入/选择/快排/归并/计数/基数/希尔排序、哈希、冲突解决</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第9章</span>🕸️ 货运网络：图</h3>
                <p class="story-text">
                    仓库之间有路相连，构成一张<span class="tech">图</span>。逐层扩散地走是<span class="tech">BFS</span>（用队列），
                    一条路走到黑再回头是<span class="tech">DFS</span>（用栈）。
                </p>
                <div class="story-quote">📚 涉及知识：图表示、BFS、DFS、不相交子集</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第10章</span>🧠 运货心法：算法策略</h3>
                <p class="story-text">
                    分析耗时靠<span class="tech">递推关系</span>和<span class="tech">主定理</span>。解决问题有四大心法：
                    拆成小问题的<span class="tech">分治法</span>、每步选当下最优的<span class="tech">贪心法</span>、
                    填表避免重算的<span class="tech">动态规划</span>、试错剪枝的<span class="tech">回溯法</span>。
                </p>
                <div class="story-quote">📚 涉及知识：递推/主定理、渐进记号、分治、贪心、动态规划、回溯</div>
            </div>

            <div class="story-summary">
                <h3>🎯 三大核心法则</h3>
                <p>① <b>结构决定效率</b>：选对数据结构，问题就解决了一半。<br>
                   ② <b>复杂度先行</b>：动手前先估量级，O(n²) 在大数据下就是灾难。<br>
                   ③ <b>策略可复用</b>：分治/贪心/DP/回溯是解决新问题的通用武器。</p>
            </div>
        </div>
    `;
};

// ==================== 1. 整体架构 ====================
KnowledgeMap.overview = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:14px;color:var(--text-dim);font-size:13px">
                整门课分五层：底层是<b>基础</b>，往上是<b>线性结构</b>、<b>层级/网状结构</b>、<b>算法处理</b>，顶层是<b>通用策略</b>。点击节点查看说明。
            </p>
            <div class="arch-map">
                <div class="arch-tier" style="border-left-color:var(--purple)">
                    <div class="arch-tier-title"><span>第 5 层 · 算法策略</span><span style="font-size:11px;color:var(--text-dim)">解决新问题的通用武器</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">分治法</div>
                        <div class="arch-node">贪心法</div>
                        <div class="arch-node">动态规划</div>
                        <div class="arch-node">回溯法</div>
                        <div class="arch-node">主定理</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--pink)">
                    <div class="arch-tier-title"><span>第 4 层 · 算法处理</span><span style="font-size:11px;color:var(--text-dim)">在结构上做排序/查找/遍历</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">二分查找</div>
                        <div class="arch-node">冒泡排序</div>
                        <div class="arch-node">快速排序</div>
                        <div class="arch-node">归并排序</div>
                        <div class="arch-node">堆排序</div>
                        <div class="arch-node">BFS</div>
                        <div class="arch-node">DFS</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--green)">
                    <div class="arch-tier-title"><span>第 3 层 · 层级与网状结构</span><span style="font-size:11px;color:var(--text-dim)">非线性逻辑结构</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">二叉树</div>
                        <div class="arch-node">二叉搜索树</div>
                        <div class="arch-node">AVL树</div>
                        <div class="arch-node">红黑树</div>
                        <div class="arch-node">堆</div>
                        <div class="arch-node">哈希表</div>
                        <div class="arch-node">图</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--blue)">
                    <div class="arch-tier-title"><span>第 2 层 · 线性结构</span><span style="font-size:11px;color:var(--text-dim)">数据排成一条线</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">数组</div>
                        <div class="arch-node">字符串</div>
                        <div class="arch-node">链表</div>
                        <div class="arch-node">栈</div>
                        <div class="arch-node">队列</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--yellow)">
                    <div class="arch-tier-title"><span>第 1 层 · 基础地基</span><span style="font-size:11px;color:var(--text-dim)">一切的前提</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">内存</div>
                        <div class="arch-node">栈区</div>
                        <div class="arch-node">堆区</div>
                        <div class="arch-node">递归</div>
                        <div class="arch-node">时间复杂度</div>
                        <div class="arch-node">空间复杂度</div>
                    </div>
                </div>
            </div>
        </div>
    `;
};

// ==================== 2. 学习路线（时序） ====================
KnowledgeMap.journey = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:12px;color:var(--text-dim);font-size:13px">推荐学习顺序：从地基到策略，逐层递进。</p>
            <div class="seq-diagram">
                <div class="seq-actors">
                    <div class="seq-actor">基础</div>
                    <div class="seq-actor">递归</div>
                    <div class="seq-actor">线性表</div>
                    <div class="seq-actor">树/堆</div>
                    <div class="seq-actor">排序/图</div>
                    <div class="seq-actor">策略</div>
                </div>
                <div class="seq-step"><div class="seq-time">第1步</div><div class="seq-content">先懂<span class="seq-tag">内存模型</span>与<span class="seq-tag">复杂度</span>，建立度量算法好坏的标尺。</div></div>
                <div class="seq-step"><div class="seq-time">第2步</div><div class="seq-content">攻克<span class="seq-tag">递归</span>——后面大量操作都用递归定义，是最重要的思维工具。</div></div>
                <div class="seq-step"><div class="seq-time">第3步</div><div class="seq-content">掌握<span class="seq-tag">数组</span>和<span class="seq-tag">链表</span>两大物理结构，理解连续与离散的取舍。</div></div>
                <div class="seq-step"><div class="seq-time">第4步</div><div class="seq-content">在物理结构上搭<span class="seq-tag">栈</span>与<span class="seq-tag">队列</span>，体会逻辑结构的封装。</div></div>
                <div class="seq-step"><div class="seq-time">第5步</div><div class="seq-content">进入非线性的<span class="seq-tag">树</span>与<span class="seq-tag">堆</span>，学会层级组织与平衡。</div></div>
                <div class="seq-step"><div class="seq-time">第6步</div><div class="seq-content">系统学习<span class="seq-tag">排序</span>、<span class="seq-tag">哈希</span>与<span class="seq-tag">图</span>遍历，综合运用前面的结构。</div></div>
                <div class="seq-step"><div class="seq-time">第7步</div><div class="seq-content">最后提炼<span class="seq-tag">分治</span>、<span class="seq-tag">贪心</span>、<span class="seq-tag">DP</span>、<span class="seq-tag">回溯</span>四大策略，举一反三。</div></div>
            </div>
        </div>
    `;
};

// ==================== 3. 复杂度对照 ====================
KnowledgeMap.layers = function() {
    return `
        <div class="map-section active">
            <h3 style="color:var(--blue);font-size:14px;margin:6px 0 10px">📊 常见操作的时间复杂度对照</h3>
            <table class="kg-table">
                <tr><th>数据结构</th><th>访问</th><th>查找</th><th>插入</th><th>删除</th><th>说明</th></tr>
                <tr><td>数组</td><td class="good">O(1)</td><td class="neutral">O(n)</td><td class="bad">O(n)</td><td class="bad">O(n)</td><td>随机访问快，增删慢</td></tr>
                <tr><td>有序数组</td><td class="good">O(1)</td><td class="good">O(log n)</td><td class="bad">O(n)</td><td class="bad">O(n)</td><td>可二分查找</td></tr>
                <tr><td>单链表</td><td class="bad">O(n)</td><td class="bad">O(n)</td><td class="good">O(1)</td><td class="good">O(1)</td><td>增删快，访问慢</td></tr>
                <tr><td>栈/队列</td><td class="neutral">O(n)</td><td class="neutral">O(n)</td><td class="good">O(1)</td><td class="good">O(1)</td><td>受限的线性表</td></tr>
                <tr><td>二叉搜索树</td><td class="good">O(log n)</td><td class="good">O(log n)</td><td class="good">O(log n)</td><td class="good">O(log n)</td><td>需保持平衡，否则退化 O(n)</td></tr>
                <tr><td>AVL/红黑树</td><td class="good">O(log n)</td><td class="good">O(log n)</td><td class="good">O(log n)</td><td class="good">O(log n)</td><td>自平衡，最坏也是对数</td></tr>
                <tr><td>哈希表</td><td>—</td><td class="good">O(1)</td><td class="good">O(1)</td><td class="good">O(1)</td><td>平均 O(1)，最坏 O(n)</td></tr>
                <tr><td>堆</td><td class="neutral">O(1)取顶</td><td class="bad">O(n)</td><td class="good">O(log n)</td><td class="good">O(log n)</td><td>只保证堆顶最值</td></tr>
            </table>

            <h3 style="color:var(--purple);font-size:14px;margin:18px 0 10px">🔀 排序算法对照</h3>
            <table class="kg-table">
                <tr><th>算法</th><th>平均</th><th>最坏</th><th>空间</th><th>稳定性</th></tr>
                <tr><td>冒泡排序</td><td class="bad">O(n²)</td><td class="bad">O(n²)</td><td class="good">O(1)</td><td class="good">稳定</td></tr>
                <tr><td>插入排序</td><td class="bad">O(n²)</td><td class="bad">O(n²)</td><td class="good">O(1)</td><td class="good">稳定</td></tr>
                <tr><td>选择排序</td><td class="bad">O(n²)</td><td class="bad">O(n²)</td><td class="good">O(1)</td><td class="bad">不稳定</td></tr>
                <tr><td>快速排序</td><td class="good">O(n log n)</td><td class="bad">O(n²)</td><td class="neutral">O(log n)</td><td class="bad">不稳定</td></tr>
                <tr><td>归并排序</td><td class="good">O(n log n)</td><td class="good">O(n log n)</td><td class="bad">O(n)</td><td class="good">稳定</td></tr>
                <tr><td>堆排序</td><td class="good">O(n log n)</td><td class="good">O(n log n)</td><td class="good">O(1)</td><td class="bad">不稳定</td></tr>
                <tr><td>计数排序</td><td class="good">O(n+k)</td><td class="good">O(n+k)</td><td class="bad">O(k)</td><td class="good">稳定</td></tr>
            </table>
        </div>
    `;
};

// ==================== 4. 选型决策 ====================
KnowledgeMap.decision = function() {
    return `
        <div class="map-section active">
            <h3 style="color:var(--blue);font-size:14px;margin:14px 0 8px">🗂️ 该选哪种数据结构？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 需要频繁按下标随机访问吗？</div>
                <div class="tree-node a indent">是 → 用数组（O(1) 访问）</div>
                <div class="tree-node q indent">否 → 需要频繁在中间插入/删除吗？</div>
                <div class="tree-node a indent2">是 → 用链表（O(1) 增删）</div>
                <div class="tree-node a indent2">否 → 看访问模式：只在一端进出？</div>
                <div class="tree-node a indent3">栈顶进出 → 栈；两端先进先出 → 队列</div>
            </div>

            <h3 style="color:var(--green);font-size:14px;margin:18px 0 8px">🔍 该用哪种查找？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 数据有序吗？</div>
                <div class="tree-node a indent">无序、量小 → 线性查找 O(n)</div>
                <div class="tree-node a indent">有序、静态 → 二分查找 O(log n)</div>
                <div class="tree-node a indent">需动态增删且常查 → 二叉搜索树/平衡树</div>
                <div class="tree-node a indent">要求平均 O(1) → 哈希表</div>
            </div>

            <h3 style="color:var(--yellow);font-size:14px;margin:18px 0 8px">📐 该用哪种排序？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 数据规模与要求？</div>
                <div class="tree-node a indent">规模小/教学 → 冒泡、插入、选择</div>
                <div class="tree-node a indent">通用大规模 → 快速排序（平均最快）</div>
                <div class="tree-node a indent">要求稳定且最坏可控 → 归并排序</div>
                <div class="tree-node a indent">键范围小的整数 → 计数/基数排序</div>
            </div>

            <h3 style="color:var(--purple);font-size:14px;margin:18px 0 8px">🧠 该用哪种算法策略？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 问题有什么特征？</div>
                <div class="tree-node a indent">能拆成同构子问题 → 分治法</div>
                <div class="tree-node a indent">每步局部最优能导出全局最优 → 贪心法</div>
                <div class="tree-node a indent">子问题重叠 + 最优子结构 → 动态规划</div>
                <div class="tree-node a indent">需枚举所有可行解 + 约束剪枝 → 回溯法</div>
            </div>
        </div>
    `;
};

// ==================== 5. 实战清单 ====================
KnowledgeMap.practice = function() {
    return `
        <div class="map-section active">
            <div class="checklist-grid">
                <div class="checklist-card">
                    <h3>🧱 基础必备</h3>
                    <ul>
                        <li>能画出程序的栈区/堆区内存布局</li>
                        <li>看到代码能口算时间复杂度</li>
                        <li>区分物理结构与逻辑结构</li>
                        <li>理解 malloc/free 与内存泄漏</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🔁 递归功力</h3>
                    <ul>
                        <li>能手画递归调用栈与返回顺序</li>
                        <li>写出阶乘/幂/斐波那契的递归式</li>
                        <li>会用记忆化消除重复子问题</li>
                        <li>能推导汉诺塔的 2ⁿ-1 次移动</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>📊 线性结构</h3>
                    <ul>
                        <li>实现数组的插入/删除/查找</li>
                        <li>手写二分查找不出错（边界！）</li>
                        <li>实现单链表的增删改查与反转</li>
                        <li>用栈做括号匹配、中缀转后缀</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🌳 树与堆</h3>
                    <ul>
                        <li>三种遍历的递归与迭代写法</li>
                        <li>BST 的查找/插入/删除</li>
                        <li>理解 AVL 旋转与红黑树规则</li>
                        <li>实现堆的插入、删顶与堆排序</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🔀 排序与图</h3>
                    <ul>
                        <li>默写快排与归并的分治过程</li>
                        <li>分析各排序的稳定性与复杂度</li>
                        <li>实现哈希表与冲突解决</li>
                        <li>用 BFS/DFS 遍历邻接表</li>
                    </ul>
                </div>
                <div class="checklist-card warn">
                    <h3>⚠️ 常见陷阱</h3>
                    <ul>
                        <li>二分查找的 mid 溢出与死循环</li>
                        <li>链表操作丢失指针导致断链</li>
                        <li>递归无基准条件 → 栈溢出</li>
                        <li>快排选基准不当 → 退化 O(n²)</li>
                        <li>哈希函数设计差 → 大量冲突</li>
                    </ul>
                </div>
            </div>
        </div>
    `;
};

// ==================== 关键词词典 ====================
// 覆盖 story / overview / journey 中所有 tech / arch-node / seq-tag 词
KnowledgeMap.glossary = {
    // —— 基础 ——
    '内存': { name: '内存（主存）', desc: '程序运行时存放代码和数据的地方，被划分为按字节编址的连续单元。', detail: '课程假设 64KB 内存，地址 0~65535，每个字节有唯一线性地址。', usage: '理解一切数据结构的物理基础' },
    '地址': { name: '内存地址', desc: '每个字节单元的唯一编号，是线性的单一数值（不是坐标）。', usage: '指针存储的就是地址' },
    '栈区': { name: '栈区（Stack）', desc: '由编译器自动管理的内存区，存放函数活动记录（参数、局部变量），调用压栈、返回弹栈。', detail: '后进先出，分配释放极快，但空间有限，递归过深会栈溢出。', usage: '局部变量、函数调用' },
    '堆区': { name: '堆区（Heap）', desc: '由程序员手动管理的内存区，用 malloc/new 申请、free/delete 释放。', detail: '空间大、生命周期灵活，但忘记释放会内存泄漏。', usage: '动态数组、链表节点' },
    '时间复杂度': { name: '时间复杂度', desc: '描述算法运行时间随输入规模 n 增长的快慢，用大 O 记号表示。', detail: '常见：O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ)。', usage: '评估算法效率' },
    '空间复杂度': { name: '空间复杂度', desc: '描述算法额外占用的内存随规模 n 的增长。', detail: '递归的空间复杂度通常等于最大递归深度。', usage: '评估内存占用' },

    // —— 递归 ——
    '递归': { name: '递归（Recursion）', desc: '函数直接或间接调用自身，把大问题化为同构的小问题。', detail: '分下行（展开到基准）和上行（逐层返回）两个阶段。', usage: '树遍历、分治、回溯' },
    '调用栈': { name: '调用栈', desc: '每次函数调用在栈上压入一个活动记录，返回时弹出。', detail: '递归深度决定栈高度，过深会栈溢出。', usage: '递归的空间来源' },
    '基准条件': { name: '基准条件（Base Case）', desc: '递归停止下行的条件，没有它递归会无限进行导致栈溢出。', usage: '每个递归必须有' },
    '记忆化': { name: '记忆化（Memoization）', desc: '把已算过的子问题结果缓存起来，再次需要时直接取用。', detail: '可把斐波那契从 O(2ⁿ) 降到 O(n)，是动态规划的自顶向下形式。', usage: '消除重叠子问题' },
    '汉诺塔': { name: '汉诺塔（Tower of Hanoi）', desc: '把 n 个盘从 A 经 B 移到 C，大盘不能压小盘，每次移一个。', detail: '移动次数 = 2ⁿ-1，是递归分治的经典演示。', usage: '理解递归分解' },
    '斐波那契': { name: '斐波那契数列', desc: 'fib(n)=fib(n-1)+fib(n-2)，朴素递归有大量重复计算。', detail: '用记忆化或迭代可优化到 O(n)。', usage: '重叠子问题的典型' },

    // —— 线性结构 ——
    '数组': { name: '数组（Array）', desc: '连续内存存放同类型元素，靠下标 O(1) 随机访问。', detail: '地址 = 基址 + 下标 × 元素大小。插入删除需移动元素 O(n)。', usage: '最基础的线性表' },
    '字符串': { name: '字符串（String）', desc: '字符组成的数组，常以 \\0 结尾（C 风格）。', usage: '文本处理、模式匹配' },
    '二分查找': { name: '二分查找', desc: '在有序数组中用 low/high/mid 不断折半，O(log n) 定位目标。', detail: '前提是数据有序；注意 mid 计算溢出和边界处理。', usage: '有序数据的快速查找' },
    '稀疏矩阵': { name: '稀疏矩阵', desc: '绝大多数元素为零的矩阵，用 (行,列,值) 三元组只存非零元素。', usage: '节省存储空间' },
    '链表': { name: '链表（Linked List）', desc: '节点 = 数据 + 指向下一节点的指针，节点在内存中分散存放。', detail: '插入删除只改指针 O(1)，但访问需从头遍历 O(n)。', usage: '频繁增删、大小不定' },
    '循环链表': { name: '循环链表', desc: '尾节点指针指回头节点，形成环，可从任意节点遍历全部。', usage: '轮转调度' },
    '双向链表': { name: '双向链表', desc: '每个节点同时有前驱和后继指针，可双向遍历。', usage: '需要反向访问时' },
    '栈': { name: '栈（Stack）', desc: '只在栈顶进出的线性表，后进先出（LIFO）。', detail: 'push 压栈、pop 弹栈，可用数组或链表实现。', usage: '括号匹配、函数调用、表达式求值' },
    '括号匹配': { name: '括号匹配', desc: '用栈检查表达式中括号是否正确配对：遇左括号压栈，遇右括号弹栈匹配。', usage: '编译器语法检查' },
    '队列': { name: '队列（Queue）', desc: '队尾入队、队头出队的线性表，先进先出（FIFO）。', usage: 'BFS、任务调度、缓冲区' },
    '循环队列': { name: '循环队列', desc: '把数组首尾相连，用取模复用空间，避免假溢出。', usage: '固定大小缓冲区' },

    // —— 树与堆 ——
    '二叉树': { name: '二叉树', desc: '每个节点最多两个子节点的树，是最常用的树结构。', detail: '有满、完全、严格等多种形态，遍历分前/中/后/层序。', usage: '层级数据组织' },
    '树的遍历': { name: '树的遍历', desc: '系统访问树中每个节点：前序(根左右)、中序(左根右)、后序(左右根)、层序(逐层)。', usage: '树的各种处理基础' },
    '二叉搜索树': { name: '二叉搜索树（BST）', desc: '左子树 < 根 < 右子树，中序遍历得到有序序列。', detail: '查找/插入/删除平均 O(log n)，但可能退化成链表 O(n)。', usage: '有序动态集合' },
    'AVL树': { name: 'AVL 树', desc: '通过旋转保持左右子树高度差不超过 1 的自平衡 BST。', detail: '插入/删除后用 LL/LR/RL/RR 旋转恢复平衡，最坏也是 O(log n)。', usage: '查找密集场景' },
    '红黑树': { name: '红黑树', desc: '用红黑着色规则近似平衡的 BST，插入删除调整代价比 AVL 小。', detail: '等价于 2-3-4 树。', usage: 'C++ map、Java TreeMap' },
    '堆': { name: '堆（Heap）', desc: '完全二叉树，父节点恒大于(大顶堆)或小于(小顶堆)子节点。', detail: '插入上浮、删顶下沉，均为 O(log n)，常用数组存储。', usage: '优先队列、堆排序、Top-K' },
    '堆排序': { name: '堆排序', desc: '反复取出堆顶最值并调整，得到有序序列，O(n log n) 且原地。', usage: '不稳定但空间 O(1) 的排序' },
    '优先队列': { name: '优先队列', desc: '出队的总是优先级最高的元素，常用堆实现。', usage: 'Dijkstra、任务调度' },
    '哈希表': { name: '哈希表（Hash Table）', desc: '用哈希函数把键映射到桶下标，平均 O(1) 存取。', detail: '冲突用链地址法或开放地址法解决。', usage: '字典、去重、缓存' },
    '链地址法': { name: '链地址法（Chaining）', desc: '每个桶挂一条链表，冲突的元素都加到对应链表上。', usage: '哈希冲突解决' },
    '开放地址法': { name: '开放地址法', desc: '冲突时按探测序列（线性/二次/双重哈希）找下一个空桶。', usage: '哈希冲突解决' },
    '图': { name: '图（Graph）', desc: '由顶点和边组成的网状结构，可用邻接矩阵或邻接表表示。', detail: '分有向/无向、带权/无权。', usage: '网络、路径、关系建模' },
    'BFS': { name: '广度优先搜索（BFS）', desc: '从起点逐层向外扩展，用队列实现。', detail: '可求无权图最短路径。', usage: '层级遍历、最短路' },
    'DFS': { name: '深度优先搜索（DFS）', desc: '沿一条路一直走到底再回溯，用栈或递归实现。', usage: '连通性、拓扑排序、回溯' },

    // —— 排序 ——
    '冒泡排序': { name: '冒泡排序', desc: '相邻元素两两比较交换，大元素逐趟冒到末尾，O(n²)、稳定。', usage: '教学、小规模' },
    '快速排序': { name: '快速排序', desc: '选基准分区（左小右大）再递归，平均 O(n log n)。', detail: '基准选不好会退化到 O(n²)；不稳定。', usage: '通用高效排序' },
    '归并排序': { name: '归并排序', desc: '分治：拆两半各自排序，再合并两个有序序列，稳定 O(n log n)。', detail: '需 O(n) 额外空间。', usage: '要求稳定、外部排序' },
    '计数排序': { name: '计数排序', desc: '统计每个键出现次数再还原，不基于比较，O(n+k)。', detail: '适合键范围 k 不大的整数。', usage: '小范围整数排序' },

    // —— 策略 ——
    '递推关系': { name: '递推关系（Recurrence）', desc: '用 T(n) 表示递归算法的运行时间方程，如 T(n)=2T(n/2)+n。', usage: '分析递归/分治复杂度' },
    '主定理': { name: '主定理（Master Theorem）', desc: '快速求解 T(n)=aT(n/b)+f(n) 形式分治递推复杂度的公式。', usage: '一眼看出分治算法复杂度' },
    '分治法': { name: '分治法（Divide & Conquer）', desc: '把问题分解成同构子问题，递归求解后合并结果。', detail: '二分查找、归并排序、快速排序都是分治。', usage: '大问题拆小问题' },
    '贪心法': { name: '贪心法（Greedy）', desc: '每一步都选当前最优，期望得到全局最优，不回溯。', detail: '需证明贪心选择性质，否则可能错。', usage: '分数背包、MST、Dijkstra' },
    '动态规划': { name: '动态规划（DP）', desc: '把重叠子问题的解存入表格避免重算，适用于有最优子结构的问题。', detail: '分记忆化(自顶向下)和填表(自底向上)两种。', usage: '0/1背包、LCS、最大子段和' },
    'DP': { name: '动态规划（DP）', desc: '动态规划的简称：存储重叠子问题的解以避免重复计算。', usage: '最优化问题' },
    '回溯法': { name: '回溯法（Backtracking）', desc: '深度优先尝试所有可能，遇约束不满足就剪枝回退。', detail: 'N 皇后、数独、迷宫的通用解法。', usage: '组合搜索、约束满足' },

    // —— 学习路线 seq-tag 专用 ——
    '内存模型': { name: '内存模型', desc: '程序运行时主存分为代码区、栈区、堆区的布局模型。', usage: '理解变量存放位置' },
    '复杂度': { name: '复杂度', desc: '时间复杂度与空间复杂度的统称，衡量算法的效率与开销。', usage: '算法分析的核心' },
    '树': { name: '树（Tree）', desc: '一对多的层级结构，有根、子节点、叶子等概念。', usage: '层级组织数据' },
    '排序': { name: '排序', desc: '把一组数据按关键字重新排列成有序序列的过程。', usage: '便于查找与处理' },
    '哈希': { name: '哈希（Hashing）', desc: '用哈希函数把键映射到存储位置，实现平均 O(1) 存取。', usage: '快速查找' },
    '分治': { name: '分治', desc: '分治法的简称：分解→求解→合并。', usage: '归并、快排' },
    '贪心': { name: '贪心', desc: '贪心法的简称：每步取局部最优。', usage: '优化问题' },
    '回溯': { name: '回溯', desc: '回溯法的简称：深度优先试错，约束不满足即剪枝回退。', usage: 'N 皇后、数独' }
};

// 渲染指定 tab
KnowledgeMap.render = function(tab) {
    const fn = KnowledgeMap[tab];
    if (!fn || typeof fn !== 'function') return '<div style="padding:40px;text-align:center;color:var(--text-dim)">未知页签</div>';
    return fn();
};

if (typeof window !== 'undefined') window.KnowledgeMap = KnowledgeMap;
