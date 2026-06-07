# 更新日志 (CHANGELOG)

本文件记录《数据结构与算法全景物理模拟器》的重要变更。
格式参考 Keep a Changelog，日期采用 YYYY-MM-DD。

## [未发布]

### 新增 (Added)
- **前置知识卡片接入可交互概念小模拟**：为全部 7 模块 127 个知识点的「📚 前置知识」卡片加入可点击的 🔬 小模拟按钮，点击即在弹窗中播放对应概念的交互动画。
  - `minisim.js`：扩建概念小模拟库，新增 23 个数据结构基石小模拟（栈区与堆区、递归调用栈、记忆化、分治思想、二分查找、链表节点、栈 LIFO、队列 FIFO、取模回绕、二叉树、BST 有序性、遍历顺序、堆序性质、树旋转、比较与交换、哈希映射、顶点与边、BFS 逐层、DFS 深入、贪心选择、DP 填表、回溯试错、并查集），连同原有 12 个共 35 个；新增 `PREREQ_SIM_LABELS` 标签表（key → 中文按钮名）。
  - `data.js`：127 个知识点各新增 `prereqSims` 字段，引用 1-3 个最相关的概念小模拟。
  - `app.js`：`renderKnowledgeCards` 渲染前置小模拟按钮；新增 `bindPrereqSimEvents`，复用既有 mini-sim 弹窗播放；在模块渲染与知识点切换两处接通。
  - `style.css`：新增 `.prereq-sim-row` / `.prereq-sim-btn` 样式。
- **逐知识点前置知识说明**：为全部 127 个知识点新增 `prereq` 字段（讲清「先修什么 + 它解决什么问题 / 有什么用」），并在知识点详情区新增「📚 前置知识」卡片（`app.js` 渲染 + `style.css` 的 `.card-prereq` 样式）。

### 维护与质量 (Tooling)
- `check.py`：新增第 9 项检查「前置知识 prereq / prereqSims 字段」——校验 127 个知识点均有 `prereq`/`prereqSims`，且 `prereqSims` 引用的概念小模拟在 `minisim.js` 真实存在（防止以后新增知识点漏写字段或写错引用）；原有检查编号同步更新为 `/9`。
- `SPEC.md`：补充知识点条目完整字段示例与「前置知识字段约定（prereq / prereqSims）」说明，并在内容完整性验收清单加入两条对应检查项。
- `AI_PROMPT.md`：分轮次说明中明确第 1 轮 data.js 需含 prereq/prereqSims、第 3 轮 minisim 需登记 `PREREQ_SIM_LABELS`、第 5 轮自检运行 `python check.py`（9 项全过）。

### 验证 (Verified)
- `node --check` 校验 data.js / app.js / minisim.js 语法全部通过。
- 127 个知识点的 `prereq` 与 `prereqSims` 完整无缺，`prereqSims` 引用的小模拟全部真实存在（零坏引用）。
- `node _integration.js` 全站集成终检通过；`python check.py` 8/8 全部检查通过。
