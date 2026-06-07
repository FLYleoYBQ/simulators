# 数据结构与算法全景物理模拟器

基于 `_simulator-template` 框架制作，把 Abdul Bari《数据结构与算法 C/C++》课程
（28 章字幕，已清洗时间戳）做成可交互的可视化模拟器。

## 🚀 打开方式

直接双击 `index.html`（纯前端，无需服务器）。

## 📁 文件结构

```
├── index.html                      # 页面骨架（7 个模块标签）
├── style.css                       # 框架样式（不改）
├── utils.js                        # 框架工具函数（不改）
├── app.js                          # 主控逻辑（数据驱动，新增模块无需改）
├── data.js                         # ⭐ 知识点定义（8 模块 / 137 知识点）
├── simulators-common.js            # ⭐ 公共助手 spd/viz/setMetrics/pendingSim（最先加载）
├── simulators-1-basics.js          # 模块一 · 基础·内存·递归    —— ✅ 真实动画（16）
├── simulators-2-cpp.js             # 模块二 · C/C++ 基础         —— ✅ 真实动画（13）
├── simulators-3-linear.js          # 模块三 · 数组·字符串·矩阵   —— ✅ 真实动画（21）
├── simulators-4-linkedlist.js      # 模块四 · 链表               —— ✅ 真实动画（16）
├── simulators-5-treesheaps.js      # 模块五 · 栈·队列·树·堆       —— ✅ 真实动画（25）
├── simulators-6-sortgraph.js       # 模块六 · 排序·哈希·图        —— ✅ 真实动画（15）
├── simulators-7-strategy.js        # 模块七 · 算法分析与策略      —— ✅ 真实动画（21）
├── simulators-8-fullstack.js       # 模块八 · 算法实战·全栈电商  —— ✅ 真实动画（10）
├── minisim.js                      # 前置知识小模拟器（12 个，已实现）
├── knowledgemap.js                 # 知识图谱（6 tab + 56 词条，覆盖全课程）
├── codes/                          # ⭐ 参考代码（按模块分文件，137 段 C/C++）
│   └── code-1..8-*.js              #   window.CODE_DATA[模块][知识点key] = 代码
└── check.py                        # 质量检查脚本（已适配多文件 + 委托）
```

## 📄 参考代码面板

每个知识点在可视化区下方都有「参考代码」面板，展示该知识点的 **C/C++ 实现（带中文注释）**，
支持语法高亮与一键复制。代码数据放在 `codes/code-N-*.js`（与程序分离、按模块分文件），
渲染/转义/高亮/复制逻辑在 `app.js`，样式在 `style.css` 的「参考代码面板」段。
新增知识点配代码：在对应 `codes/code-N-*.js` 加一条 `"key": 代码字符串`（key 与 data.js 一致）。

## 🗂️ 8 模块 ←→ 28 章映射

| 模块 | 文件 | 覆盖章节 | 知识点 |
|------|------|---------|--------|
| 一 基础·内存·递归 | simulators-1-basics | 1,3,4,5 | 16 |
| 二 C/C++ 基础 | simulators-2-cpp | 2 | 13 |
| 三 数组·字符串·矩阵 | simulators-3-linear | 6-10 | 21 |
| 四 链表 | simulators-4-linkedlist | 11-12 | 16 |
| 五 栈·队列·树·堆 | simulators-5-treesheaps | 13-19 | 25 |
| 六 排序·哈希·图 | simulators-6-sortgraph | 20-22 | 15 |
| 七 算法分析与策略 | simulators-7-strategy | 23-28 | 21 |
| 八 算法实战·全栈电商 | simulators-8-fullstack | 综合应用 | 10 |
| **合计** | | **28 章 + 综合** | **137** |

> 覆盖粒度为「概念级全覆盖」：每个概念课对应一个知识点；同一主题的
> C/C++ 实现、Let's Code、Demo 归并到对应概念，不单独拆条。

## 📊 当前进度

- ✅ **结构 100% 就位**：28 章全部纳入，加上模块八综合应用，137 个知识点都有可运行的模拟函数。
- ✅ **全部 8 模块（137 个）均已是真实结构化动画**（不再有占位）。
- ✅ 前置知识（12）、知识总览（137）、知识图谱（6 tab + 词典）均完整。

## 🎨 可视化规范（DSA 专用）

针对「数据结构与算法」，可视化以**结构本身的变化**为主，不用装饰性飞行小球：
- 数组/查找/排序：单元格 / 柱状图 + 状态配色（比较黄、交换粉、已排序绿、基准紫、失活灰）
- 指针/下标：箭头标记指向具体位置
- 链表：节点方块 + 指针箭头，插删时箭头改向
- 栈/队列：竖直堆叠 / 横向序列 + top/front/rear 指针
- 树/堆/图：节点圆圈 + SVG 连线，遍历高亮访问顺序
- DP：二维/一维表格逐格填入，高亮转移来源
- 回溯：棋盘/网格/状态树，试探→冲突标红回退→成功标绿

公共助手见 `simulators-common.js`（DSA_STATE / arrayCells / cellState / barChart 等），
各模块文件内另有自己的私有渲染助手（ll-/t5-/g6-/s7- 前缀）。

## � 如何把占位替换成真实动画（后续会话/子智能体）

1. 打开某个 `simulators-N-xxx.js`，找到 `Simulators.xxx = function(mod) { pendingSim(...) }`。
2. 参照 `simulators-1-basics.js` 的写法重写函数体：
   - 用 `viz(\`...\`)` 渲染可视化 HTML（容器 id 用 `#dynamic-visual` 内的自定义 id）
   - 用 `State.setTimeout` 串联 ≥3 步动画，配 `flyBall` / `classList` / DOM 变化
   - 用 `Utils.explain(...)` 输出 ≥4 条说明，用 `setMetrics(...)` 更新指标卡
   - 结尾必须 `State.setRunning(mod, false)`
3. 对应章节字幕在 `H:\算法\TXT\<章号>\`，动画要贴合字幕讲解的实际内容。
4. 完成后跑验证（见下）。

## ✅ 质量验证

```powershell
python check.py          # 8 项静态检查，当前全部通过
```

另已用 Node 验证：所有 JS 文件语法无误；137 个主模拟 + 12 个小模拟运行时调用无异常；
知识图谱 6 tab 均能渲染；56 个关键词 100% 有词条。

## 🤖 分批/并行开发建议

每个模块文件相互独立，可分配给不同会话或子智能体并行实现，互不冲突。
完成一个模块后跑一次 `python check.py` + 浏览器实测即可。
