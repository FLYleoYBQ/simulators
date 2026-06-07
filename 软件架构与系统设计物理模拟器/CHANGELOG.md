# 更新日志 (CHANGELOG)

本文件记录《软件架构与系统设计物理模拟器》的重要变更。
格式参考 Keep a Changelog，日期采用 YYYY-MM-DD。

## [未发布]

### 新增 (Added)
- **参考面板 + 代码联动高亮 (codeHL)**：本课为概念讲解型、无源代码，故在可视化区下方新增「📄 参考面板」，放置 **配置片段 / 伪代码 / 架构决策清单** 代替源码，并支持动画每一步点亮面板对应行。
  - `simulators-common.js`（新增文件）：定义全局 `codeHL(行号|行号数组)` 与 `codeHLClear()`，逐行点亮/清除参考面板高亮，在所有 `simulators*.js` 之前加载。
  - `codes/code-1-intro.js … code-6-bigdata-cases.js`（新增 6 文件）：按模块存放全部 37 个知识点的参考面板内容（`window.CODE_DATA[模块][知识点key]`），内容均忠实于对应章字幕（无凭空发挥）。
  - `app.js`：新增 `renderCodePanel`（逐行渲染 + 行号 + 语言标注）、`highlightGeneric`（通用高亮器，识别 `#`/`//` 注释、字符串、数字及 nginx/REST/伪代码/架构关键字，替代算法课的 C/C++ `highlightCpp`）、`bindCopyCode`（一键复制原文）；在启动/重置/切换知识点/切换模块时调用 `codeHLClear` 清高亮；模拟函数启动改为 `simFn(mod)` 并加 try/catch 容错。
  - `index.html`：脚本顺序加入 `simulators-common.js`（置于各 simulators 之前）与 6 个 `codes/code-*.js`。
  - `style.css`：新增 `.code-panel` / `.code-head` / `.code-body` / `.code-line` / `.code-line.cl-active`（联动高亮）/ `.c-kw|.c-str|.c-num|.c-cmt`（语法配色）等样式。
  - 全部 37 个模拟函数（intro/quality/api/blocks/db/patterns/stream/bigdata/cases）接入 `codeHL`，动画每步点亮参考面板对应行。
- **前置知识体系（逐知识点 prereq + 可交互概念小模拟）**：
  - `data.js`：37 个知识点各新增 `prereq`（先修什么 + 解决什么问题）与 `prereqSims`（1-4 个最相关概念小模拟 key）字段；新增 `PREREQ_SIM_LABELS`（key → 中文按钮名）。
  - `minisim.js`：新增 6 个架构专属概念小模拟——负载均衡 `miniLoadBalance`、发布订阅 `miniPubSub`、一致性哈希 `miniConsistentHash`、数据分片 `miniSharding`、网络分区 `miniPartition`、窗口聚合 `miniWindowAgg`，连同原有 21 个共 27 个。
  - `app.js`：知识点详情区新增「📚 前置知识」卡片与可点击的 🔬 小模拟按钮（`bindPrereqSimEvents`，复用 mini-sim 弹窗）。
  - `style.css`：新增 `.card-prereq` / `.prereq-sim-row` / `.prereq-sim-btn` 样式。

### 维护与质量 (Tooling)
- `check.py`：升级为 9 项检查，新增第 9 项「前置知识 prereq / prereqSims 字段」——校验 37 个知识点均有 `prereq`/`prereqSims`，且 `prereqSims` 引用的概念小模拟在 `minisim.js` 真实存在；原有检查编号同步更新为 `/9`。
- `_integration.js`（新增）：全站集成终检脚本，按 `index.html` 脚本顺序在共享沙箱加载全部文件，校验 37 模拟函数可执行、37 参考面板就位、6 tab 知识图谱渲染、词典零缺失、init 渲染含参考面板。
- `_hlcheck.js`（新增）：代码联动高亮验收脚本，逐函数运行并用确定性假定时器同步抽干，校验每个函数已接入 `codeHL` 且行号不越界、无运行异常；支持 `node _hlcheck.js [模块key]` 按模块验收。

### 验证 (Verified)
- `python check.py` 9/9 全部检查通过（37 知识点 prereq/prereqSims 齐全、27 前置小模拟、关键词 59 项词典覆盖 0 缺）。
- `node --check` 校验全部 18 个 js 文件语法通过（退出码 0）。
- `python audit.py` 深度语义审计 37 个函数无截断 / 占位符 / ID 悬空 / 括号失衡。
- `node _integration.js` 全站集成终检通过：37 模拟函数可执行、37 参考面板就位、6 tab 渲染、init 含面板。
- `node _hlcheck.js` 代码联动高亮验收通过：37 个函数全部接入 codeHL、0 行号越界、0 运行异常。
- [ ] 浏览器实测（双击 `index.html` 逐知识点点「启动模拟」肉眼确认动画与面板高亮）——待人工确认。
