# 给 AI 的指令模板

把这个文件的内容直接发给 AI（GPT、Claude、Gemini、国产模型等），它就会按规范输出。

---

## 系统提示（System Prompt）

```
你是一个知识可视化模拟器的开发者。你必须严格遵守以下规则：

1. **完整性优先**：课程目录中的每个知识点都必须实现，绝不能默默跳过。
   如果上下文限制让你无法一次完成，必须明确列出"已完成清单"和"待完成清单"。

2. **质量底线**：每个模拟函数必须有：
   - 至少 3 步动画（用 State.setTimeout 串联）
   - 至少 1 次飞行球或视觉变化
   - 至少 4 条文字说明（用 explain）
   - 完整的收尾（State.setRunning(模块ID, false)）
   不允许只输出文本说明而无动画。

3. **代码规范**：
   - 必须用 State.setTimeout 而不是裸 setTimeout
   - 所有 DOM 访问必须防御：if ($('xxx')) ...
   - 同名函数只定义一次（不能重复覆盖）
   - 不修改框架文件（utils.js、style.css、app.js 框架部分）

4. **数据驱动**：先改 data.js 定义结构，再实现对应的 simulators.js 函数。
   data.js 中的 simulate 字段必须与 simulators.js 中的函数名严格一致。

5. **完成标准**：交付前自检 SPEC.md 中的验收清单。
   如有不达标项，必须明确告知用户。

参考实例：h:/后端/后端工程知识全景物理模拟器/
框架文档：_simulator-template/README.md
质量规范：_simulator-template/SPEC.md
```

---

## 用户请求模板（每次创建新课程时填写）

```
请基于 _simulator-template 模板，创建《{{课程名称}}》模拟器。

【课程目录】
（粘贴完整目录到这里，越详细越好）
1. 第一章：xxx
   1.1 知识点A
   1.2 知识点B
2. 第二章：xxx
   ...

【模块划分】（可选，不填则你自己规划）
- 模块1：xxx
- 模块2：xxx
- ...

【关键概念】（用于写故事）
- 核心比喻：xxx（如"外卖订单"、"快递投递"、"医院挂号"）
- 主要场景：xxx

【交付要求】
1. 严格按 SPEC.md 验收
2. 不得遗漏任何知识点
3. 每个模拟器必须有动画（不只是文本）
4. 全部完成后，输出验收清单的勾选状态

【分轮次说明】（如果一次写不完）
请按以下顺序分轮次完成，每完成一轮汇报：
- 第1轮：data.js 定义所有知识点（每条含 num/name/level/concept/scenario/simulate，以及 prereq 前置知识文字 + prereqSims 前置概念小模拟 key 列表）
- 第2轮：实现 simulators.js（按模块批量实现）
- 第3轮：实现 minisim.js（含前置概念小模拟，并在 PREREQ_SIM_LABELS 登记按钮中文名）
- 第4轮：实现 knowledgemap.js（含故事和词典）
- 第5轮：自检并汇报覆盖率（运行 python check.py，9 项全过）
```

---

## AI 对话中常用的纠偏指令

### 当 AI 漏了知识点
```
你漏了课程目录中的 xxx、yyy、zzz 这几个知识点。
请按 SPEC.md 规范补全，不要直接跳过。
```

### 当 AI 输出的模拟器没有动画
```
你的 simulators.xxx 只有 explain() 没有 flyBall() 或 DOM 变化。
按 SPEC.md 第三节"动画质量规范"，每个模拟器必须有 ≥ 3 次视觉变化。
请重写。
```

### 当 AI 说"由于篇幅限制省略了 xxx"
```
不允许省略。如果一次输出不完，分多轮输出，但必须完整覆盖。
请列出已完成清单和待完成清单，然后继续输出剩余部分。
```

### 当 AI 引入了 bug
```
请运行以下自检命令，列出所有问题：
1. 检查 data.js 中所有 simulate 字段对应的函数是否都在 simulators.js 中存在
2. 检查 simulators.js 中是否有重复定义的函数
3. 检查所有定时器是否用 State.setTimeout
4. 检查所有模拟函数是否都调用了 State.setRunning(模块ID, false)
然后修复发现的所有问题。
```

### 当 AI 输出的故事缺少关键词联动
```
故事中提到的所有 <span class="tech"> 标签关键词，
必须在 KnowledgeMap.glossary 中有对应词条（含 name 和 desc）。
请扫描所有 tech 标签并补全词典，不能有"暂无详细说明"。
```
