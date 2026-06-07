# 模拟器质量规范（SPEC）

任何 AI 或开发者基于本模板创建新课程模拟器时，**必须严格遵守**以下规范。

> 这份规范是验收标准，不达标不算完成。

---

## 一、知识点完整性规范

### 必须做到
- [ ] **覆盖率 = 100%**：课程目录中的每个知识点，都必须在 `data.js` 中有对应条目
- [ ] **简单核对**：知识点数量 ≥ 课程目录章节数

### 检查方法
对照课程目录文件（如 `Course Outline.txt`），逐个核对：
```
课程章节1.1 → data.js 中是否有？
课程章节1.2 → data.js 中是否有？
...
```

### 不达标处理
**禁止"减项交付"**。如果 AI 因上下文限制只做了一部分，必须明确列出"未完成清单"，由人工或后续轮次补全。**绝不能默默跳过**。

---

## 二、模拟函数规范

### data.js 与 simulators.js 必须一一对应

```js
// data.js 中
"my-topic": {
    num: "M1-01",            // 编号
    name: "知识点名",         // 显示名
    level: "basic",          // basic | intermediate | advanced
    concept: "核心概念一句话", // 「💡 核心概念」卡片
    scenario: "适用场景",     // 「🎯 适用场景」卡片
    simulate: "myTopicFn",   // ← 主模拟函数名（须与 simulators.js 同名）
    prereq: "先修什么 + 它解决什么问题/有什么用", // 「📚 前置知识」卡片文字（必填）
    prereqSims: ["stackLifo", "pointer"]        // 前置概念小模拟 key 列表（必填，引用 minisim.js）
}

// simulators.js 中必须有
Simulators.myTopicFn = function() { ... }   // ← 同名函数
```

> **前置知识字段约定（prereq / prereqSims）**
> - `prereq`（字符串，必填）：用 1-3 句中文讲清「学这个知识点前要先掌握什么」+「它解决什么问题、有什么用」。详情区渲染为「📚 前置知识」卡片。
> - `prereqSims`（字符串数组，必填）：列出 1-3 个最相关的**概念小模拟 key**，渲染成卡片底部可点击的 🔬 小按钮，点开在弹窗里播放交互动画。
> - 这些 key 必须是 `minisim.js` 中已实现的 `MiniSimulators.xxx` 概念小模拟，且在 `PREREQ_SIM_LABELS` 标签表中有对应中文名。
> - 概念小模拟是**跨知识点复用**的基石（如 `stackLifo` / `binaryTreeMini` / `dpTable` 等，共约 35 个）；新知识点应优先复用已有概念，仅当确实缺少某个基石概念时才在 minisim.js 新增并登记到 `PREREQ_SIM_LABELS`。
> - `check.py` 第 9 项会校验：每个知识点都有 prereq/prereqSims，且 prereqSims 引用的 key 在 minisim.js 真实存在。


### 每个模拟函数必须包含

```js
Simulators.xxx = function(参数) {
    const { $, explain, State, flyBall } = Utils;
    
    // ✅ 必须项 1：起始说明
    explain('===== 标题 =====', 'info');
    explain('概念说明', 'info');
    
    // ✅ 必须项 2：可视化 HTML 渲染
    if ($('dynamic-visual')) {  // ← 防御性编程
        $('dynamic-visual').innerHTML = `...`;
    }
    
    // ✅ 必须项 3：至少 3 步动画（State.setTimeout 串联）
    State.setTimeout(() => { ... }, 500);
    State.setTimeout(() => { ... }, 1500);
    State.setTimeout(() => { ... }, 2500);
    
    // ✅ 必须项 4：至少 1 次 flyBall 动画或等价的视觉变化
    flyBall($('xxx'), { ... });
    
    // ✅ 必须项 5：收尾（必填，否则按钮一直禁用）
    State.setTimeout(() => {
        explain('✓ 演示完成', 'success');
        State.setRunning('模块ID', false);   // ← 必须释放运行锁
    }, 最后一步时间);
};
```

### ❌ 禁止的反模式

```js
// ❌ 反例 1：纯文本说明，无任何动画
Simulators.bad1 = function() {
    explain('TCP 协议是 ...', 'info');
    explain('它的特点是 ...', 'info');
    State.setRunning('mod', false);
};

// ❌ 反例 2：忘记释放运行锁
Simulators.bad2 = function() {
    explain('演示', 'info');
    flyBall(...);
    // 缺少 State.setRunning('mod', false)
    // → 用户再点启动按钮就没反应了
};

// ❌ 反例 3：使用裸 setTimeout
Simulators.bad3 = function() {
    setTimeout(() => { ... }, 1000);   // ❌
    // 应该用 State.setTimeout，否则重置时定时器不会被清理
};

// ❌ 反例 4：硬编码 DOM 直接操作而不防御
Simulators.bad4 = function() {
    document.getElementById('xxx').innerHTML = '...';  // ❌ 可能 null
    // 应该用 if ($('xxx')) ... 防御
};
```

---

## 三、动画质量规范

每个主面板模拟器必须满足：

| 维度 | 最低要求 |
|------|---------|
| 动画时长 | 3-15 秒 |
| 视觉变化 | ≥ 3 次（飞行球、节点高亮、状态变化等） |
| 文字说明 | ≥ 4 条（与动画同步出现） |
| 收尾标记 | 必有 ✓ 或 success 类型说明 |
| 颜色使用 | 至少 2 种主题色 |

### 推荐动画模式（直接套用）

**模式 A：请求-响应**
```js
flyBall(pipe, { dir: 'l2r', label: 'REQ', color: 'var(--blue)' });
// 等响应
flyBall(pipe, { dir: 'r2l', label: 'RES', color: 'var(--green)' });
```

**模式 B：多步骤**
```js
const steps = ['步骤1', '步骤2', '步骤3'];
steps.forEach((s, i) => State.setTimeout(() => {
    explain(`${i+1}. ${s}`, 'info');
    // 高亮对应区域
}, i * 800));
```

**模式 C：循环渐进**
```js
let n = 0;
const intv = State.setInterval(() => {
    if (++n > 10) { clearInterval(intv); State.setRunning('mod', false); return; }
    // 每次循环动作
}, 500);
```

---

## 四、知识图谱规范

`knowledgemap.js` 必须实现 **6 个 tab**：

| tab | 内容要求 |
|-----|---------|
| `story` | 用一个生活化比喻串起所有知识点，至少 8 章 |
| `overview` | 至少 5 层架构图，每层至少 4 个节点 |
| `journey` | 至少 8 步时序图，标注时间戳 |
| `layers` | 至少 2 张对照表 |
| `decision` | 至少 4 棵决策树 |
| `practice` | 至少 6 张实战清单 |

### 关键词词典覆盖率

```
故事+架构+时序中所有 <span class="tech"> 标签的内容
→ 必须 100% 在 KnowledgeMap.glossary 中有词条
```

每个词条至少包含 `name` + `desc`，建议补充 `detail` 和 `usage`。

---

## 五、代码质量规范

### 必须遵守

1. **所有定时器使用 State.setTimeout / State.setInterval**（不能裸用）
2. **所有 DOM 访问必须防御**（`if ($('xxx')) ...`）
3. **不能定义重复函数**（同名 Simulators.xxx 只能有一个）
4. **不能改框架层文件**（utils.js、style.css、app.js 框架部分）
5. **必须有 `if (typeof window !== 'undefined') window.X = X` 导出语句**

### 命名约定

```js
// 模块ID：小写字母（comm, proto, sec, arch, lb, ...）
// 知识点ID：kebab-case（request-response, tcp-handshake）
// 模拟函数名：camelCase（requestResponse, tcpHandshake）
// DOM ID：kebab-case + 模块前缀（comm-pipe, tls-step-1）
```

---

## 六、最终验收清单

将代码提交前，逐条确认：

### 内容完整性
- [ ] 课程目录所有知识点都已包含
- [ ] data.js 中每个知识点都有 simulate 字段
- [ ] simulators.js 中每个 simulate 字段都有对应函数
- [ ] minisim.js 中每个前置知识 sim 字段都有对应函数
- [ ] data.js 中每个知识点都有 prereq 与 prereqSims 字段
- [ ] 每个 prereqSims 引用的概念小模拟都在 minisim.js 中存在（运行 `python check.py` 第 9 项校验）

### 功能可用性  
- [ ] 浏览器打开 index.html 无报错
- [ ] 每个模块标签都能切换
- [ ] 每个知识点都能点击
- [ ] 每个模拟器点"启动"都有动画
- [ ] 重置按钮能正常清理状态
- [ ] 前置知识弹窗 → 小模拟器 → 返回 流程完整
- [ ] 知识图谱 6 个 tab 都能切换
- [ ] 知识图谱中关键词点击都有气泡

### 内容质量
- [ ] 主模拟器都有动画（不只是文本）
- [ ] 累积说明面板有内容输出
- [ ] 没有"暂无详细说明"的关键词
- [ ] 故事章节 ≥ 8 章
- [ ] 实战清单 ≥ 6 张

### 代码质量
- [ ] 浏览器 Console 无报错
- [ ] 没有重复定义的函数
- [ ] 没有硬编码超长字符串（应该拆成模板）

如果有任何一项不达标，**重新审视并修复**。
