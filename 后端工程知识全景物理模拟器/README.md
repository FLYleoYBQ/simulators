# 知识模拟器框架

一个用于将课程知识可视化、互动化的通用框架。当前实例：**后端工程知识全景**。

## 文件职责（重点理解）

```
├── index.html         # 页面骨架 + 模块标签（标签数量与名称依内容而定）
├── style.css          # 通用样式（深空主题，可保持不变）
│
├── 【框架核心 - 复用部分】
├── utils.js           # 工具函数：log、explain、State、flyBall 等（不改）
├── app.js             # 主控逻辑：模块切换、弹窗管理、关键词气泡（少量配置即可）
│
├── 【内容数据 - 每门课程必改】
├── data.js            # 模块和知识点定义（KNOWLEDGE_DATA + PREREQUISITE_DATA）
│
├── 【模拟器实现 - 每门课程必改】
├── simulators.js      # 主面板模拟器（每个知识点一个函数）
├── minisim.js         # 小模拟器（前置知识用）
│
└── 【知识图谱 - 每门课程必改】
    └── knowledgemap.js # 故事、架构图、时序图、决策树、实战清单、词典
```

## 创建一门新课程的步骤

### 1. 复制项目
```
cp -r 后端工程知识全景物理模拟器 新课程模拟器
```

### 2. 改 data.js（最关键）

定义新课程的"模块"和"知识点"：

```js
const KNOWLEDGE_DATA = {
    模块ID: {
        title: "模块名称",
        topics: {
            知识点ID: {
                num: "001",                    // 编号
                name: "知识点名称",
                level: "basic" | "intermediate" | "advanced",
                concept: "核心概念一句话描述",
                scenario: "适用场景",
                simulate: "模拟函数名"          // 必须与 simulators.js 中函数名匹配
            },
            // ... 更多知识点
        }
    },
    // ... 更多模块
};

const PREREQUISITE_DATA = {
    分类ID: {
        title: "分类标题",
        keywords: [
            { id: "kw1", name: "关键词", desc: "一句话说明", sim: "小模拟函数名" }
        ]
    }
};
```

### 3. 改 index.html 的模块标签

```html
<nav class="module-tabs">
    <button class="tab active" data-mod="模块ID1">📡 模块名1</button>
    <button class="tab" data-mod="模块ID2">🔌 模块名2</button>
    ...
</nav>
```

`data-mod` 必须与 data.js 中的模块 key 一致。

### 4. 改 app.js 中的模块特定逻辑

主要修改 `renderVisualArea()` 和 `renderControlPanel()` 两个函数：
- 为新模块添加专属的可视化区域 HTML
- 为新模块添加专属的控制参数（滑块、下拉等）

如果新模块是通用展示型，直接用 `dynamic-visual` 容器：

```js
if (['模块ID1', '模块ID2'].includes(mod)) {
    return `<div class="visual-box"><div id="dynamic-visual"></div></div>`;
}
```

### 5. 写 simulators.js 中的模拟函数

每个知识点的 `simulate` 字段对应一个函数：

```js
Simulators.我的函数名 = function(参数) {
    const { $, explain, State, flyBall } = Utils;
    
    explain('===== 演示开始 =====', 'info');
    
    // 1. 渲染可视化 HTML 到 #dynamic-visual
    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `<div>...</div>`;
    }
    
    // 2. 用 State.setTimeout 串联动画
    State.setTimeout(() => {
        explain('第一步说明', 'info');
        flyBall($('some-pipe'), { color: 'var(--blue)', label: 'X', dur: '0.8s' });
    }, 500);
    
    // 3. 完成后释放运行锁
    State.setTimeout(() => {
        explain('✓ 演示完成', 'success');
        State.setRunning('模块ID', false);
    }, 3000);
};
```

参数约定：
- `comm` 模块：`(latency, freq)`
- `arch` 模块：`(concurrency)`
- `lb` 模块：`(rate)`
- 其他模块：无参数

### 6. 写 minisim.js 中的小模拟函数

```js
MiniSimulators.我的小模拟 = function(container) {
    container.innerHTML = miniWrap(`
        <p>说明文字</p>
        <div class="mini-stage" id="my-stage">
            <!-- 可视化 -->
        </div>
        <div class="mini-result" id="my-result">默认提示</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._myAnim()">▶ 演示</button>`);
};

MiniSimulators._myAnim = function() {
    miniBall(document.getElementById('my-stage'), { color: 'var(--blue)', label: '!', dur: '0.8s' });
    document.getElementById('my-result').textContent = '动画中...';
};
```

### 7. 写 knowledgemap.js（最后做）

包含 5 个页签的内容生成函数：
- `KnowledgeMap.story` - 故事串讲（用一个比喻把所有知识点串起来）
- `KnowledgeMap.overview` - 整体架构图
- `KnowledgeMap.journey` - 请求时序图
- `KnowledgeMap.layers` - 分层对照表
- `KnowledgeMap.decision` - 选型决策树
- `KnowledgeMap.practice` - 实战清单

以及关键词词典：
```js
KnowledgeMap.glossary = {
    '关键词': { 
        name: '完整名称', 
        desc: '简短描述', 
        detail: '详细解释',  // 可选
        usage: '应用场景'    // 可选
    }
};
```

## 工具函数速查（utils.js）

| 函数 | 用途 |
|------|------|
| `Utils.$(id)` | 获取 DOM 元素 |
| `Utils.$$(selector)` | 选择多个元素 |
| `Utils.log(msg, type)` | 写入底部日志终端 |
| `Utils.explain(msg, type)` | 写入右侧累积说明面板 |
| `Utils.flyBall(container, opts)` | 在容器内发射飞行球 |
| `Utils.State.setTimeout(fn, ms)` | 安全的延时（重置时自动清理） |
| `Utils.State.setInterval(fn, ms)` | 安全的定时器 |
| `Utils.State.clearAll()` | 清理所有定时器 |
| `Utils.State.setRunning(key, bool)` | 设置/释放运行锁 |

`type` 可选值：`info` / `success` / `warn` / `error` / `sys`

## 颜色变量（style.css）

```
var(--blue)    青蓝  - 信息、客户端
var(--green)   绿    - 成功、响应
var(--purple)  紫    - 强调、特殊
var(--yellow)  黄    - 警告、待处理
var(--red)     红    - 错误、危险
var(--pink)    粉    - 特殊标记
var(--orange)  橙    - 中性
```

## 创建新课程的最小工作量

如果新课程结构和当前类似（模块化分章节），只需：
1. **改 data.js**（结构化定义内容） - 0.5 天
2. **写每个知识点的模拟函数**（参考已有模式） - 1-2 天
3. **写小模拟器**（可选，22 个左右） - 1 天
4. **写故事和图表**（knowledgemap.js） - 0.5 天

总计：**3-5 天可以做完一门课程**。

## 持续优化建议

- 把 simulators.js 按模块拆成多个文件（如 `sim-comm.js`、`sim-proto.js`）便于维护
- 把 knowledgemap.js 中的故事和图表也按 tab 拆文件
- 提取出可复用的"动画模板"（如 RTT 时序图、握手时序图、负载分发图）
