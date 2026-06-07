# 交接说明 · PeachOS 内核透视模拟器（供新会话多智能体接手）

> 本文档记录截至交接时的真实进度与剩余任务。新会话先读本文件 + `_IMPL_GUIDE.md`（实现契约），再分派子智能体。

## 一、项目定位

《手搓 OS 内核源码透视物理模拟器》（PeachOS 32 位），基于 `h:\算法\_simulator-template` 框架。
最大特色：**源码透视**——每个知识点动画的每一步用 `codeHL(行号)` 联动高亮真实源码片段，参考代码面板顶部显示「📂 真实文件路径 · 第 N-M 行」。

- 项目根：`h:\全栈\短线程内核32位\PeachOS内核透视模拟器`
- 真实源码根：`h:\全栈\短线程内核32位\32位源码\PeachOS`（`src/` 与 `programs/`），路径用正斜杠读取
- 12 模块 / 137 知识点，已在 `data.js` 定稿（**不要改 data.js / index.html / 框架文件**）

## 二、已完成 ✅

- **框架层就位且已增强**：utils.js / style.css / simulators-common.js / app.js / check.py（均从参考成品复制）。
  - app.js 已增强：新增 `highlightAsm`（NASM 汇编高亮）、`renderSrcLocator`（源码定位标签）、`getCodeEntry`（支持 codes 带 srcFile/srcLines）。
  - style.css 末尾已追加 `.c-dir/.c-reg`（asm 配色）与 `.src-locator` 样式。
- **data.js**：137 知识点全部定义，含 srcFile/srcLines/prereq/prereqSims；PREREQUISITE_DATA 50 个前置概念。模块顺序正确（boot→pmode→screen→memory→fs→task→syscall→keyboard→elf→stdlib→multitask→extras）。
- **index.html**：12 模块标签 + 全部脚本加载顺序就位。
- **simulators-N-*.js：12 个文件全部完成，137/137 函数**，0 占位，codeHL 已对齐各自 codes。
- **codes/code-N-*.js：12 个文件全部完成，137 条目**，代码摘自真实源码（已抽查核实非编造）。

## 三、剩余任务 ⚠️（新会话要做的）

### 任务 A：补全 minisim.js（最重要，check.py 第9项强校验）
- 现状：`minisim.js` 已存在，但**只实现了 15/50** 个前置小模拟，`PREREQ_SIM_LABELS` 已定义。
- **还缺 35 个**（必须全部真实实现 `MiniSimulators.xxx = function(container){...}`，渲染交互式小演示，可用 miniWrap/miniBall/miniSet 助手；参考 `h:\算法\数据结构与算法全景物理模拟器\minisim.js` 写法）：
  ```
  ivtMini, idtMini, picIrq, isrFrame, int80Mini, portIO, biosService,
  memoryLayout, heapAlloc, bitmap, pagingMini, pageTableMini, virtualAddr, stackMini, textVideoMem,
  ataLba, sectorCluster, diskStream, fatTable, vfsMini, fileDescriptor, pathParser,
  tssMini, taskState, processMini, contextSwitch, multitask, elfStruct, programLoad, linkerScript,
  bootProcess, structurePeach, linkedNode, keyboardScan, keyBuffer, asciiTable
  ```
  （以脚本实测为准，运行下方校验命令确认当前真实缺口）
- 每个函数名必须与 data.js 中 PREREQUISITE_DATA 的 `sim` 字段一致，并已在 `PREREQ_SIM_LABELS` 登记中文名。
- 校验：`MiniSimulators` 公开函数（非 `_` 开头）必须 ≥ 50，覆盖 data.js 所有 sim 引用。

### 任务 B：创建 knowledgemap.js（缺失）
- 实现 `window.KnowledgeMap`，含 `render(tab)` 与 `glossary` 词典。
- 6 个 tab：`story`（故事串讲，用一个比喻串起内核全流程，≥8 章）/ `overview`（架构图，≥5层）/ `journey`（学习路线时序，≥8步）/ `layers`（对照表，≥2张）/ `decision`（选型决策树，≥4棵）/ `practice`（实战清单，≥6张）。
- 词典覆盖：story/overview/journey 中所有 `<span class="tech">` / `class="arch-node"` / `class="seq-tag"` 标签内容，**必须 100%** 在 `glossary` 有词条（含 name + desc，建议加 detail/usage）。否则 check.py 第4项报错。
- 参考 `h:\算法\数据结构与算法全景物理模拟器\knowledgemap.js` 的结构。

### 任务 C：末轮验收（A、B 完成后）
1. 跑 `python check.py "h:\全栈\短线程内核32位\PeachOS内核透视模拟器"`，9 项全过（退出码 0）。
2. 浏览器打开 index.html 实测：12 模块可切换、知识点可点、模拟器点启动有动画、源码定位标签正确显示、前置小模拟弹窗可播放、知识图谱 6 tab 可切换+关键词气泡可点。
3. 如有 `_hlcheck.js` 风格校验则跑它，确保 codeHL 行号无越界。

## 四、多智能体分派建议

- **子智能体1**：任务 A（minisim 补全到 50）——读 `_IMPL_GUIDE.md` 第二节框架 API + 参考成品 minisim.js，按 data.js 的 PREREQUISITE_DATA 的 desc 实现每个小模拟。
- **子智能体2**：任务 B（knowledgemap.js）——读参考成品 knowledgemap.js 结构，以 PeachOS 内核为主题写 6 tab + 词典。
- 两者并行，互不冲突（不同文件）。完成后主控跑任务 C 验收。

## 五、硬性约束（务必遵守，来自 SPEC / _IMPL_GUIDE）

- 不改 data.js / index.html / utils.js / style.css / simulators-common.js / app.js。
- 所有定时器用 State.setTimeout（minisim 内部允许裸 setTimeout，check.py 已豁免）。
- 所有 DOM 访问用 if($('id')) 防御。
- 文件尾部加 `if (typeof window!=='undefined') window.XXX = XXX;` 导出。
- 严禁占位/省略，严禁编造源码——代码片段必须摘自真实文件。

## 六、快速校验命令（新会话开工前先跑，确认真实状态）

```powershell
# minisim 覆盖率
$d='h:\全栈\短线程内核32位\PeachOS内核透视模拟器'; $mini=Get-Content "$d\minisim.js" -Raw -Encoding UTF8; $def=[regex]::Matches($mini,'MiniSimulators\.(\w+)\s*=\s*function') | ForEach-Object {$_.Groups[1].Value} | Where-Object {-not $_.StartsWith('_')} | Select-Object -Unique; $data=Get-Content "$d\data.js" -Raw -Encoding UTF8; $sims=[regex]::Matches($data,'sim: "(\w+)"') | ForEach-Object {$_.Groups[1].Value} | Select-Object -Unique; $miss=$sims | Where-Object {$def -notcontains $_}; "minisim: $($def.Count)/$($sims.Count) | 缺: $(if($miss){$miss -join ','}else{'无'})"

# 全量校验
python check.py "h:\全栈\短线程内核32位\PeachOS内核透视模拟器"
```
