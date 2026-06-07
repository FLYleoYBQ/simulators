# 后端模拟器 · 补全「代码面板 + 代码联动高亮」交接说明

> 新会话只需说一句：「**读 `h:\后端\后端工程知识全景物理模拟器\AI补全交接.md`，照里面的流程补全代码面板和高亮**」即可接手。
> 本文件记录改造目标、现状诊断、精确步骤与验收标准。

## 一、要做什么（一句话）

给**已有**的后端模拟器（58 知识点、动画已完成）补上算法范例那套缺失的两样东西：
1. **参考代码/配置面板**：每个知识点在可视化区下方显示对应的代码/配置（语法高亮 + 一键复制）。
2. **代码联动高亮 codeHL**：动画每走一步，用 `codeHL(行号)` 点亮面板里对应的代码行。

> ⚠️ 这是**升级改造**，不是从零做。动画、知识图谱、前置知识弹窗都已存在，**不要推倒重来**。

## 二、黄金范例（一切照它抄）

`h:\算法\数据结构与算法全景物理模拟器` 是已完成的新结构范例（127 知识点，代码面板 + codeHL 全部做好）。
本次改造就是把它的代码面板 + codeHL 机制**移植**到后端项目。必读它的：
- `simulators-common.js`：`codeHL` / `codeHLClear` 的定义（核心机制，整段抄过来）。
- `app.js`：`renderCodePanel`（代码面板渲染）、`highlightCpp`（语法高亮）、`escapeHtml`、
  `bindCopyCode`（复制按钮）、以及 `cl-${行号}` 的逐行渲染方式。
- `codes/code-5-treesheaps.js`：代码数据文件格式 `window.CODE_DATA.<模块key> = { "知识点key": "代码字符串" }`。
- `index.html`：代码面板容器 `<div class="code-panel" id="code-panel">` 的位置与脚本加载顺序。
- `style.css`：`.code-panel / .code-line / .cl-active / .ln / .lc` 等高亮样式。

## 三、现状诊断（本项目当前缺什么——已核查）

项目 `h:\后端\后端工程知识全景物理模拟器`，**老版结构**，体检结果：

- **58 个知识点**，分布在 **10 个模块**（index.html 标签）：
  `comm`(通信模式) / `proto`(协议栈) / `sec`(安全) / `https`(HTTPS组合) / `exec`(执行模式) /
  `proxy`(代理) / `arch`(架构) / `lb`(负载均衡) / `cases`(实战案例) / `kernel`(内核安全)。
- `simulators.js` 是**单文件**（约 3336 行、58 个 `Simulators.xxx` 函数）——没有按模块拆分。
- ❌ **没有 `codes/` 目录、没有 `window.CODE_DATA`** → 完全没有代码内容。
- ❌ **没有 `simulators-common.js`** → 没有 `codeHL` / `codeHLClear` 机制。
- ❌ `app.js` **没有** `renderCodePanel` / `code-panel` / `highlightCpp` → 没有代码面板 UI。
- ❌ 58 个动画函数**全部没有调用 `codeHL`** → 即使有面板也不会联动。
- ❌ data.js 知识点**没有 `prereq` / `prereqSims` 字段**（算法范例已有；本次可选做，见第六节）。
- ✅ 已有：动画（58 函数）、minisim.js 前置小模拟、knowledgemap.js 知识图谱 6 tab、check.py。
- 知识点数据结构（data.js）形如：
  `"request-response": { num, name, level, concept, scenario, simulate: "requestResponse" }`
  （字段名与算法项目一致，但**缺** code 相关字段——代码放在独立的 `codes/` 文件里，靠知识点 key 关联）。

## 四、内容从哪来（铁律）

每个知识点的「代码/配置」内容，**必须来自 `h:\后端\TXT`（8 章后端文本教程）对应章节**，
或该知识点动画演示的真实技术细节，**不得凭空发挥、不得张冠李戴**。
后端知识点大多没有"标准源码"，所以面板内容按知识点类型灵活选：
- 协议类（TCP/TLS/HTTP2…）：放**报文结构 / 握手时序伪代码 / 状态机**。
- 负载均衡 / 代理 / 架构：放 **nginx / HAProxy 配置片段** 或 **调度伪代码**。
- 执行模式 / 内核（epoll/socket/线程模型）：放 **C / 系统调用伪代码**。
- 通信模式（轮询/SSE/WebSocket/pubsub）：放 **JS / 伪代码** 客户端-服务端片段。
- 面板内容要**与该知识点的动画步骤一一对应**，这样 codeHL(行号) 才点得准。

## 五、精确改造步骤（按序做，每步可独立验证）

### 步骤 0 · 先决策：simulators.js 要不要拆分？
单文件 3336 行不影响功能，但子智能体并行改 58 个函数会冲突。**建议拆成 `simulators-N-xxx.js`**
（按 10 个模块拆，或按现有顺序拆几段），拆完更新 index.html 脚本引用、check.py 已支持合并 `simulators-*.js`。
若不想拆，也可单文件内改，但子智能体只能串行。**先和用户确认拆/不拆。**

### 步骤 1 · 移植 codeHL 机制（新建 simulators-common.js）
从范例 `simulators-common.js` 复制 `codeHL` / `codeHLClear` 两个函数及末尾的
`window.codeHL = codeHL; window.codeHLClear = codeHLClear;` 导出。本项目若已有 spd/viz/setMetrics
（在 simulators.js 顶部或 utils.js），不要重复定义，只补 codeHL 部分。在 index.html 的
`simulators.js` **之前**引入 `simulators-common.js`。

### 步骤 2 · app.js 植入代码面板
从范例 app.js 抄三段过来：`escapeHtml`、`highlightCpp`（**关键字表换成各语言通用集**：
C/JS/nginx 关键字混合，或按内容类型选高亮）、`renderCodePanel`（逐行渲染成 `<div class="code-line" id="cl-${n}">`）
和 `bindCopyCode`。然后在渲染知识点详情的地方插入 `<div class="code-panel" id="code-panel">` 容器
并调用 renderCodePanel；切换知识点时刷新面板 + 调用 `window.codeHLClear()`。启动模拟前也要 codeHLClear()。

### 步骤 3 · 加样式（style.css）
从范例 style.css 抄 `.code-panel / .code-head / .code-body / .code-line / .cl-active / .ln / .lc /
.code-copy / .code-empty` 等规则。

### 步骤 4 · 建 codes/ 代码数据（58 个知识点的内容）
按模块建 `codes/code-comm.js` ~ `codes/code-kernel.js`（或 code-1.js…），每个文件：
`window.CODE_DATA = window.CODE_DATA || {}; window.CODE_DATA.<模块key> = { "知识点key": \`代码字符串\`, ... };`
知识点 key 必须与 data.js 中该模块 topics 的 key **完全一致**。内容来自 TXT 教程（见第四节）。
在 index.html 引入所有 codes/*.js（在 app.js 之前）。

### 步骤 5 · 给 58 个动画函数接入 codeHL（核心工作量）
逐个函数：对照它的动画步骤，在每个 `State.setTimeout(...)` 步骤里加 `codeHL(行号)` 或 `codeHL([n1,n2])`，
行号指向该知识点 codes 里**真正对应那一步的代码行**。这是最花时间、也最容易出错的部分（行号要对齐）。

### 步骤 6 · （可选）补 prereq / prereqSims
若想与算法项目完全对齐，给 data.js 每个知识点补 `prereq`（前置知识文字）和 `prereqSims`（概念小模拟 key）。
但注意：算法范例的 check.py 第 9 项会校验这两个字段——**若后端 check.py 没有第 9 项就不强制**。
确认后端 check.py 是否含该项，再决定是否必做。

## 六、验收标准（交付前必须全绿，证据优先）

在项目目录下（PowerShell，命令用分号分隔，不用 &&）：

1. **语法检查**：每个 js 文件 `node --check 文件名` 退出码 0（含新建的 simulators-common.js、codes/*.js）。
2. **质量检查**：`python check.py` → 「✅ 全部检查通过！」（先确认它的检查项，可能需配合拆分后的多文件）。
3. **代码内容齐全**：58 个知识点都有对应 CODE_DATA 内容，无遗漏、key 与 data.js 对齐。
   核验思路：遍历 KNOWLEDGE_DATA 每个模块每个知识点 key，确认 CODE_DATA[模块][key] 存在
   （仿照范例 _integration.js 的 vm 加载方式读 data.js，避免 const 导出取不到 window 的问题）。
4. **codeHL 接入验收**：复制范例 `_hlcheck.js` 改路径与模块 key，验证每个动画函数都调用了 codeHL、
   行号都在该知识点代码行数范围内（不越界）、运行无异常。
   - 注意：`_hlcheck.js` 的 DOM 桩 mkEl() 必须实现 setAttribute/getAttribute，每函数 settle ≥8000ms，否则时序串扰误报越界。
5. **集成检查**：复制范例 `_integration.js` 改路径，确认所有函数可执行、面板渲染、词典零缺失。
6. **浏览器实测**：双击 index.html，逐知识点点「启动模拟」，肉眼确认面板有代码、高亮跟随动画走。
7. 临时脚本（_xxx.js）验证完即删；`_hlcheck.js` / `_integration.js` 作为可复用验收脚本保留。

## 七、踩过的坑（前几个项目经验）

- 中文路径在 cmd 传参会乱码；`$` 变量经 cmd 被吞 → 复杂逻辑写成脚本文件再 `node 文件名` 运行；用 cwd 传相对路径。
- check.py 只静态分析，**通过 ≠ 功能对** → 必须再跑集成 + codeHL 验收看证据。
- codeHL 行号是 **1-based**，对应 codes 里代码字符串的物理行（与范例 app.js 渲染的 `cl-${i+1}` 一致）。
  接面板内容时**先定好代码、数清行号，再写 codeHL(行号)**，否则容易错位。
- 子智能体可能被中断或只报喜不报忧 → 主控务必自己实跑验证脚本。
- 写文件单次 ≤50 行，超长用多次追加。全程中文，代码标识符英文。

## 八、当前状态

- [x] 现状已诊断：58 知识点 / 10 模块；缺 codes、simulators-common(codeHL)、app 代码面板、函数未接 codeHL
- [x] 方案已定：移植算法范例的代码面板 + codeHL 机制；面板内容放代码/配置/伪代码，来源 = `h:\后端\TXT`
- [x] 步骤 0：已确认拆分。原单文件 `simulators.js`（3336 行）已按 10 模块拆为 `simulators-1-comm.js` ~
      `simulators-10-kernel.js`（58 函数 + 6 个模块内 helper：OSI高亮归 proto、updateLBServers 归 lb、
      renderHttpsTimeline/fireHttpsStep/setHttpsSummary 归 https）。已建 `simulators-common.js`
      （`Simulators` 容器 + codeHL/codeHLClear）。原 simulators.js 已删。
      已同步改 index.html 脚本引用、移植 check.py 多文件合并逻辑（`_load_files` + `check_required_files`）。
      验证：拆分集合校验 58+6 零丢失零重复；11 个 js 文件 `node --check` 全过；`python check.py` ✅ 全部检查通过。
- [ ] 步骤 1-3：移植 codeHL 机制 + app 代码面板 + 样式（框架层）—— ✅ 已完成
      · simulators-common.js 已含 codeHL/codeHLClear（步骤 0 时建好）。
      · app.js 已植入 escapeHtml / highlightCode（多语言关键字集：C/JS/nginx/配置）/ renderCodePanel /
        bindCopyCode / fallbackCopy；renderModule 插入 `<div class="code-panel" id="code-panel">` 容器；
        切换知识点刷新面板 + codeHLClear；启动模拟前 codeHLClear。
      · style.css 追加 .code-panel/.code-head/.code-body/.code-line/.cl-active/.ln/.lc/.code-copy/.code-empty
        及 .c-kw/.c-str/.c-num/.c-cmt 高亮配色。
      · 验证：app.js + style.css 无诊断；node --check app.js OK；python check.py ✅ 全部通过。
      · 注意：面板现在对所有知识点显示「待补充」占位（CODE_DATA 尚未建），属预期，待步骤 4 填充。
- [ ] 步骤 4：建 codes/ 填 58 知识点代码内容（子智能体分模块并行）—— ✅ 已完成
      · 建了 codes/code-{comm,proto,sec,https,exec,proxy,arch,lb,cases,kernel}.js 共 10 个文件，58 知识点全部有代码，
        key 与 data.js 完全对齐，内容来源 h:\后端\TXT 各章。index.html 已在 app.js 前引入全部 10 个 codes 文件。
- [ ] 步骤 5：58 个动画函数接入 codeHL（子智能体分模块并行）—— ✅ 已完成
      · comm 由主控做样板，其余 9 模块子智能体并行接入；58 个函数全部接 codeHL，行号对齐代码物理行。
      · 验收脚本 _hlcheck.js（行号越界静态校验）与 _integration.js（DOM 桩实跑全部函数）已保留为可复用工具。
- [ ] 步骤 6（可选）：补 prereq / prereqSims —— 本项目 check.py 无第 9 项校验，不强制；暂未做。
- [x] 全套验证全绿：
      · 全部 js（含 codes/* simulators-* common app）node --check 通过；getDiagnostics 无报错。
      · python check.py → ✅ 全部检查通过。
      · node _hlcheck.js（全模块）→ 校验函数数=58，问题数=0，PASS 行号全部对齐。
      · 内容齐全：58 知识点 CODE_DATA 缺失=0 空=0 无多余 key。
      · node _integration.js → 58 函数实跑无异常、58 代码就位、40 小模拟 OK、init 代码面板渲染 OK，PASS。
      · 待人工：浏览器双击 index.html 逐知识点点「启动模拟」，肉眼确认面板高亮跟随动画（自动化已尽，最后一步建议人工过目）。

## 九、追加模块：全栈实战（从零造一个应用）

在 10 模块全部完成后，应用户要求新增第 11 个模块 `fullstack`（标签「🚀 全栈实战」），
解决「感受不到运用所学知识开发一个完整全栈应用」的体验缺口。

- 定位：一条**连贯叙事线**，8 个知识点 = 造应用的 8 个阶段，每步动画都点明「运用了前面学过的哪个模块」。
  901 需求/协议选型 → 902 搭 HTTP 服务 → 903 配 HTTPS → 904 JWT 认证 → 905 实时(WS/SSE)
  → 906 反向代理+负载均衡横向扩展 → 907 连接池+COUNT 优化 → 908 端口耗尽调优+OWASP 加固上线。
- 新增/改动文件：
  · data.js 末尾加 `fullstack` 模块（8 知识点）。
  · index.html 加标签 `data-mod="fullstack"`、引入 `simulators-11-fullstack.js` 与 `codes/code-fullstack.js`。
  · app.js 把 fullstack 加入通用 renderVisualArea / renderControlPanel 分支。
  · 新建 `simulators-11-fullstack.js`（8 函数，顶部贯穿式「8 阶段进度条」）+ `codes/code-fullstack.js`（8 段代码）。
  · `_hlcheck.js` 的 MOD_FILE 注册表补 `fullstack: 'simulators-11-fullstack.js'`（否则校验该模块会报找不到文件）。
- 验证全绿：node --check 通过；check.py ✅（66 函数对应、HTML 11 标签=11 模块）；
  `node _hlcheck.js fullstack` PASS（8 函数行号零越界）；`node _integration.js` PASS（11 模块/66 知识点全执行、代码就位、面板渲染）。
- 注意：designSelect 用 `codeHL(f.hl)` 变量点亮 4 个 feats（运行时点亮 7/9/11/13 行，正常），_hlcheck 静态只数字面量调用，属已知局限非 bug（同 proto·osi）。
