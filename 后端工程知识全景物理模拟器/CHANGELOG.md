# 更新日志

本项目所有重要变更记录于此。

## [未发布]

### 变更
- **拆分 simulators.js**：原单文件 `simulators.js`（3336 行 / 58 个模拟函数）按 10 个模块拆分为
  `simulators-1-comm.js` ~ `simulators-10-kernel.js`，便于维护与子智能体分模块并行编辑。
  - 模块内 helper 随其模块归位：OSI 高亮（`highlightOSILayer`/`clearOSIHighlight`）归 proto、
    `updateLBServers` 归 lb、HTTPS 时序图（`renderHttpsTimeline`/`fireHttpsStep`/`setHttpsSummary`）归 https。
  - 新增 `simulators-common.js`：集中定义 `Simulators` 容器，并移植「代码联动高亮」机制
    `codeHL` / `codeHLClear`（供后续代码面板使用）。
  - `index.html` 脚本引用同步更新（common 先于分模块、分模块先于 app.js）。
  - `check.py` 移植多文件合并逻辑：无单文件 `simulators.js` 时自动合并 `simulators-*.js` 做检查。
  - 验证：拆分集合校验 58 函数 + 6 helper 零丢失零重复；11 个 js 文件 `node --check` 全过；`python check.py` 全部通过。

### 新增
- **代码面板框架层（步骤 1-3）**：移植算法范例的「参考代码面板 + 代码联动高亮」机制。
  - `app.js`：新增 `escapeHtml` / `highlightCode`（多语言关键字集：C/JS/nginx/配置/伪代码）/
    `renderCodePanel` / `bindCopyCode` / `fallbackCopy`；`renderModule` 插入 `code-panel` 容器；
    切换知识点刷新面板并 `codeHLClear`；启动模拟前 `codeHLClear`。
  - `style.css`：追加 `.code-panel` / `.code-head` / `.code-body` / `.code-line` / `.cl-active` /
    `.ln` / `.lc` / `.code-copy` / `.code-empty` 及 `.c-kw/.c-str/.c-num/.c-cmt` 语法高亮配色。
  - 当前面板对所有知识点显示「待补充」占位（CODE_DATA 数据待步骤 4 填充）。
  - 验证：app.js + style.css 无诊断；`node --check app.js` OK；`python check.py` 全部通过。

- **代码内容 + codeHL 联动（步骤 4-5）**：为全部 58 个知识点补齐参考代码并接入代码联动高亮。
  - 新增 `codes/code-{comm,proto,sec,https,exec,proxy,arch,lb,cases,kernel}.js` 共 10 个数据文件，
    58 个知识点全部有代码（key 与 data.js 对齐，内容来源 `h:\后端\TXT` 各章），`index.html` 在 app.js 前引入。
  - 58 个动画函数全部接入 `codeHL(行号)`，每个动画步骤点亮代码面板对应行（行号对齐代码物理行）。
  - 新增可复用验收脚本：`_hlcheck.js`（codeHL 行号越界静态校验）、`_integration.js`（DOM 桩实跑全部函数的集成终检）。
  - 验证全绿：全部 js `node --check` 通过；`python check.py` ✅；`node _hlcheck.js` 58 函数行号零越界；
    内容齐全 58/58 无缺失无多余；`node _integration.js` 58 函数实跑无异常、40 小模拟 OK、init 代码面板渲染 OK。

### 新增
- **全栈实战模块（第 11 个模块 fullstack）**：新增「🚀 全栈实战 · 从零造一个应用」模块，
  以一条连贯叙事线串起前面所学，解决「感受不到运用所学知识开发完整应用」的体验缺口。
  - 8 个阶段（知识点）：需求/协议选型 → 搭 HTTP 服务 → 配 HTTPS → JWT 认证 → 实时(WS/SSE)
    → 反向代理+负载均衡扩展 → 连接池+COUNT 优化 → 端口耗尽调优+OWASP 加固上线；每步点明运用了前面哪个模块。
  - `data.js` 加 fullstack 模块；`index.html` 加标签与脚本引入；`app.js` 把 fullstack 并入通用渲染分支。
  - 新建 `simulators-11-fullstack.js`（8 动画函数 + 贯穿式 8 阶段进度条 + codeHL）与 `codes/code-fullstack.js`（8 段代码）。
  - `_hlcheck.js` 的 MOD_FILE 注册表补充 fullstack 映射。
  - 验证全绿：`node --check` 通过；`python check.py` ✅（66 函数对应、HTML 11 标签=11 模块）；
    `node _hlcheck.js fullstack` PASS（行号零越界）；`node _integration.js` PASS（11 模块/66 知识点全执行、面板渲染 OK）。
