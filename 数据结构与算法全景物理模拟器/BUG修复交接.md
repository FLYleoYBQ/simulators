# 算法模拟器 · BUG 修复与全面体检 交接说明

> 新会话说：「**读 `h:\算法\数据结构与算法全景物理模拟器\BUG修复交接.md`，按里面排查并修复**」即可接手。
> 本项目已完成 127 知识点（动画 + 代码面板 + 代码联动高亮 codeHL），现在要做的是**查错与修复**。

## 一、用户已明确报告的问题（优先处理）

都在 `simulators-5-treesheaps.js`（模块五·栈队列树堆）：

1. **栈、队列的动画和代码高亮有问题**。
   涉及函数：`stackIntro` / `stackArray` / `stackLinkedList`（栈），
   `queueAdt` / `queueArray` / `circularQueue` / `queueLinkedList`（队列）。
   要查：动画步骤是否正确、`codeHL(行号)` 是否指向对应代码的正确行、行号是否越界。
2. **红黑树 `redBlackTree` 好像不对**。
   要查：红黑树的染色/旋转演示是否符合规则、动画与讲解是否自洽、codeHL 行号是否对。
   注意范例代码里红黑树是「节点定义 + 插入修复思路 + 注释」的简化版，动画不应宣称完整删除等它没实现的内容。

## 二、排查方法（已有现成工具，直接用）

项目目录 `h:\算法\数据结构与算法全景物理模拟器` 下（PowerShell，命令用分号分隔）：

1. **代码联动高亮验收**（最可能暴露问题）：`node _hlcheck.js treesheaps`
   - 它会运行模块五每个函数，报告：未接入 codeHL 的、**行号越界的**、运行异常的。
   - 注意脚本特性：mkEl() 桩已实现 setAttribute；每函数 settle 时间需 ≥8000ms（已设），
     否则上一函数的 setTimeout 回调会串扰到下一函数导致**行号越界误报**。看到越界先确认是不是串扰
     （对照该函数自身的 codeHL 调用与其代码行数，范例里 llLoopDetection 的 [25] 就是串扰误报）。
2. **集成检查**：`node _integration.js` —— 确认所有函数能跑、不抛异常、词典齐全。
3. **质量检查**：`python check.py` —— 静态检查（注意：通过≠功能对）。
4. **逐函数核对**：打开 `simulators-5-treesheaps.js` 找到问题函数，对照
   `codes/code-5-treesheaps.js` 里同名知识点的代码，逐句确认 codeHL(行号) 指向的是不是
   动画当前步骤真正对应的那行代码。代码行数可用：
   `node -e "global.window={};require('./codes/code-5-treesheaps.js');var o=window.CODE_DATA.treesheaps;for(var k in o)console.log(k, o[k].split(String.fromCharCode(10)).length+'行')"`

## 三、修复后的验证（缺一不可，证据优先）

1. `node --check simulators-5-treesheaps.js` 退出码 0。
2. `node _hlcheck.js treesheaps` → 未接入 0、越界 0、异常 0。
3. `node _hlcheck.js`（全量）确认没把别的模块改坏。
4. `node _integration.js` → 全绿。
5. `python check.py` → ✅ 全部检查通过。
6. 浏览器实测：双击 index.html，切到「树与堆」模块，逐个点栈/队列/红黑树知识点，
   点「启动模拟」，肉眼确认动画正确、代码面板对应行高亮跟随动画走。

## 四、建议顺手做的全面体检（用户说"其他模块检测"）

报告的只是模块五，但应顺手全量体检，避免同类问题潜伏在别处：

1. **全量 codeHL 验收**：`node _hlcheck.js`（不带参数，跑全部 7 模块 127 函数）。
   重点看「行号越界」清单——这是最容易出错的（动画步骤与代码行对不上）。
   逐个核实是真越界还是 settle 串扰误报。
2. **全量集成**：`node _integration.js`，确认 127 函数 + 12 小模拟 + 6 图谱 tab + 词典全绿。
3. **抽查动画与讲解一致性**：对每模块挑 2-3 个知识点，对照对应章节字幕
   （`h:\算法\TXT\<章号>\`）确认动画演示的算法步骤没讲错（尤其平衡树、堆、图、DP、回溯这些复杂的）。
4. 发现的问题按「先报告的模块五 → 再其它模块」顺序修，每修一个就跑一次 _hlcheck 对应模块。

## 五、项目关键结构（速查）

- 动画：`simulators-1-basics.js` ~ `simulators-7-strategy.js`（每模块一个）
- 公共助手 + codeHL 机制：`simulators-common.js`（codeHL/codeHLClear 在此定义）
- 代码数据：`codes/code-1-*.js` ~ `code-7-*.js`
- 渲染/高亮/代码面板：`app.js`（highlightCpp / renderCodePanel / codeHL 行渲染）
- 数据定义：`data.js`（7 模块 127 知识点）
- 验收脚本：`_hlcheck.js`（codeHL 验收）、`_integration.js`（集成）、`check.py`（静态）
- 模块五文件大、函数多（25 个知识点），是本次重点。

## 六、模块 key 对照（_hlcheck.js / _integration.js 用）

basics(16) / cpp(13) / linear(21) / linkedlist(16) / treesheaps(25) / sortgraph(15) / strategy(21)
