# 子智能体实现规范（Agent 架构全景模拟器）

> 每个模块子智能体只负责自己那一个 `simulators-N-xxx.js` + `codes/code-N-xxx.js`，不碰别人的文件，不改框架文件（utils.js / app.js / style.css / simulators-common.js / data.js / index.html）。

## 0. 必读上下文
- 本项目 `data.js`：你的模块定义在 `KNOWLEDGE_DATA.<模块key>`，每个知识点的 `simulate` 字段就是你要实现的函数名。
- 范例蓝本（务必先打开抄结构与动画写法）：
  - `h:\架构\V1\软件架构与系统设计物理模拟器\simulators-api.js`（动画 + codeHL 实战写法）
  - `h:\架构\V1\软件架构与系统设计物理模拟器\codes\code-3-api-blocks.js`（参考面板 CODE_DATA 写法）
- 真实源码与素材（参考面板内容来源，**忠实素材、不得照抄编造**）：
  - 反编译源码：`h:\agent管理\claude-code-analysis-main\src\`
  - 机制分析：`h:\agent管理\claude-code-analysis-main\analysis\`
  - 中文书：`h:\agent管理\claude-code-book\`

## 1. 文件一：simulators-N-xxx.js（动画）
顶部用 IIFE 注入全局容器，逐个实现本模块每个 `simulate` 函数：

```js
/**
 * 模块N · <模块名> —— 动画模拟器
 * 知识点: fnA / fnB / ...
 */
(function (S) {

S.fnA = function (mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 标题 =====', 'info');
    explain('概念一句话', 'info');
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `<div style="padding:12px;width:100%">...结构化可视化...</div>`;
    }
    State.setTimeout(function () {
        explain('① 第一步说明', 'info');
        codeHL([3, 4]);                 // 点亮参考面板第 3-4 行
        // ...DOM 状态变化（高亮/移动/出现）...
    }, 500);
    State.setTimeout(function () {
        explain('② 第二步', 'info'); codeHL(7);
    }, 1500);
    // ... 至少 3 步，配合结构化动画 ...
    State.setTimeout(function () {
        explain('✓ 演示完成', 'success');
        State.setRunning(mod, false);   // 必须释放运行锁（mod 是传入参数）
    }, 最后时间);
};

// ... 其余函数 ...

})(window.Simulators);
```

### 硬性要求（check.py / _integration.js / _hlcheck.js 会校验）
1. **函数名与 data.js 的 simulate 字段完全一致**，本模块全部知识点都要实现，不得遗漏。
2. 每个函数 **≥3 步** `State.setTimeout` 串联动画；**禁止裸 setTimeout**（必须 `State.setTimeout`）。
3. 每个函数 **≥2 条 explain**（实际请写 4+ 条，含一条 success 收尾）。
4. 每个函数必须有 **结构化视觉变化**：`innerHTML` 渲染 + 后续 `.style.`/`classList`/`flyBall` 等改变（**禁止只靠装饰性 flyBall 充数**，要画机制本身：循环转圈、闸门开合、分区分组、状态机迁移、token 条回落、Fork 复制等）。
5. 每个函数 **必须调用 `State.setRunning(mod, false)` 收尾**（用传入的 mod 参数）。
6. **每个函数必须接入 `codeHL`**：动画每步点亮参考面板对应行；行号必须在该知识点 code 字符串的实际行数范围内（不越界）。
7. 所有 DOM 访问防御：`if ($('xxx')) {...}`。
8. 颜色用 CSS 变量：`var(--blue)` 当前 / `var(--yellow)` 比较 / `var(--pink)` 激活 / `var(--green)` 完成 / `var(--purple)` 关键 / `var(--text-muted)` 失活。

## 2. 文件二：codes/code-N-xxx.js（参考面板）
```js
/**
 * 模块N · <模块名> —— 参考面板内容（真实源码节选 / 伪代码 / 数据流清单）
 * 结构：window.CODE_DATA.<模块key>[知识点key]
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.<模块key> = {
    'topic-key-a': `// 来源: src/query.ts（真实源码节选，已精简）
async function* queryLoop(...) {
  while (true) {
    ...
  }
}`,
    'topic-key-b': `# 数据流清单 / 伪代码 ...`
};
```
要求：
- key 必须与 data.js 中本模块 topics 的键 **完全一致**，每个知识点都要有。
- 内容优先放**真实源码节选**（标注来源文件），过长时用书里忠实伪代码/数据流清单补充。
- 每段 code 字符串 **>20 字符**、**逐行有意义**（供 codeHL 按行点亮）。
- 行数要够（建议 12-40 行），让动画各步能点亮不同行。
- 用 TS/JSON/伪代码；注释用 `//` 或 `#`（app.js 的 highlightGeneric 已认这两种）。

## 3. 自检
写完在项目目录跑：`node --check simulators-N-xxx.js` 和 `node --check codes/code-N-xxx.js`，退出码必须为 0。
确认本模块 data.js 里每个 simulate 函数都已实现、每个 topic-key 都有 CODE_DATA 条目、每个函数都调用了 codeHL 且行号不越界。
