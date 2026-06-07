# 更新日志 (CHANGELOG)

本文件记录《Agent 架构全景模拟器（解码 Claude Code / Agent Harness）》的重要变更。
格式参考 Keep a Changelog，日期采用 YYYY-MM-DD。

## [未发布]

### 新增 (Added)
- **🏗️ 建造工坊（Build Lab）独立全屏视图**：用九阶段连贯流水线演示「亲手组装一套 Agent Harness」的完整过程。
  中央一台"逐步被组装的 Harness 机器"每阶段装上对应部件并点亮，右侧真实代码（取自第 15 章）逐行 codeHL 联动高亮，
  支持单步 / 上一步 / 下一步 / 自动连播 / 重置。九阶段：⓪选型决策 → ①对话循环(心脏) → ②工具系统(双手) →
  ③权限管线(护栏) → ④上下文管理(工作记忆) → ⑤记忆系统(档案柜) → ⑥钩子系统(插孔) → ⑦组装通电(六部件接线跑通任务) → ⑧可观测性(四层仪表盘)。
  - 新增 `buildlab.js`（动画逻辑 + 播放控制，导出 `window.BuildLab` / `window.openBuildLab`）。
  - 新增 `codes/code-buildlab.js`（九阶段代码面板数据 `window.CODE_DATA_BUILDLAB`，内容取自第 15 章真实示例与决策表）。
  - 接线：`index.html` 加「🏗️ 建造工坊」按钮 + `#buildlab-modal` + 脚本引入；`app.js` 绑定打开/关闭（关闭时暂停连播）；`style.css` 追加 `.bl-` 样式。
  - 复用全局 codeHL 机制与 CSS 变量配色，与既有「知识图谱」同款全屏 modal 模式接入，不改动已冻结的 `data.js` 契约。

- **知识图谱词典与渲染入口补全**（`knowledgemap.js`）：此前文件仅有 6 个页签的 HTML 函数
  （story / overview / journey / layers / decision / practice），缺少词典、渲染入口与导出，导致页面知识图谱按钮报错。
  - 新增 `KnowledgeMap.glossary` **共 87 条关键词词典**，100% 覆盖全部 `tech / arch-node / seq-tag` 标签；
    每条含 name / desc / detail / usage，内容取自素材 `claude-code-book` 正文与附录 D 术语表（忠实素材、未臆造）。
  - 新增 `KnowledgeMap.render(tab)` 渲染入口（未知页签给出占位提示）与 `window.KnowledgeMap` 导出。

### 修复 (Fixed)
- **代码联动高亮时页面整体跳动**（`simulators-common.js` 的 `codeHL`）：原用 `scrollIntoView({block:'center'})`
  会冒泡滚动所有可滚动祖先（含整个页面）。改为只在参考面板的滚动容器 `.code-body` 内部，用
  `getBoundingClientRect` 计算高亮行相对偏移并设置容器 `scrollTop` 居中，页面本身不再滚动；找不到容器时安全跳过。

### 维护与质量 (Tooling)
- `check.py`：适配本项目「分模块文件」布局——`simulators.js` 由必需改为可选，缺失时用全部
  `simulators-*.js` 的聚合内容作替身参与 check1（data ↔ 模拟函数对应）与 check8（必需文件）检查；
  对仍使用单一 `simulators.js` 的项目（如架构项目）行为保持不变。
- `_integration.js` / `_hlcheck.js`：由硬编码架构项目文件名，改为**从 `index.html` 动态解析 `<script>` 顺序**加载，
  天然适配本项目 `simulators-1~10` / `codes/code-1~10` / `sourcemap` / `minisim` / `knowledgemap` 布局；
  并为二者的 mock DOM 补 `firstElementChild` / `children`，修复 `mcpArch` 在抽干定时器时访问 `firstElementChild` 的报错。
- `simulators-common.js`：将头部注释中的示例 `S.xxx` 改为 `S.<名称>`，避免被 `check.py` 误判为「未使用函数」。

### 验证 (Verified)
- `python check.py` → 9 项全部通过：关键词 87 / 词典 87，10 模块 65 知识点，prereq / prereqSims 各 65。
- `node _integration.js` → 全站集成终检通过：65 模拟函数执行无异常、65 参考面板就位、20 前置小模拟、6 tab 渲染、词典 0 缺失、init 含面板。
- `node _hlcheck.js` → 65 个模拟函数全部接入 codeHL，0 行号越界、0 运行异常。
- `node _buildlab_check.js` → 建造工坊 9 阶段全部 render 正常、goToStage 动画无异常、codeHL 行号零越界（各阶段严格 ≤ 真实行数）、代码面板含完整 cl-1..cl-N。
- 全部 32 个 `.js` 文件 `node --check` 退出码 0。
- 待办：浏览器双击 `index.html` 逐模块逐知识点人工实测（动画 / 面板高亮 / 源码透视 / 知识图谱与词典弹窗 / 建造工坊九阶段播放）。
