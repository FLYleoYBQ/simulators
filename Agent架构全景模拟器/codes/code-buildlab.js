/**
 * 建造工坊 (Build Lab) —— 参考面板内容（九阶段流水线）
 *
 * 结构：window.CODE_DATA_BUILDLAB[阶段key] = { lang, code }
 * 阶段 key（已冻结，与 buildlab.js 严格一致）：
 *   select / loop / tools / permission / context / memory / hooks / assemble / observability
 *
 * 内容直接取自《claude-code-book》第 15 章「构建你自己的 Agent Harness」的真实
 * TypeScript 代码示例与决策表，按参考面板逐行渲染做了精简；模板字符串改写为拼接，
 * 避免破坏本文件自身的模板字面量。
 * 逐行渲染、行号从 1 开始，供 buildlab.js 用 codeHL(n) 点亮对应行。
 * 素材来源：claude-code-book/第四部分-工程实践篇/15-构建你自己的Agent-Harness.md
 */
window.CODE_DATA_BUILDLAB = {};

// ⓪ 选型决策 —— 来源：书 15.1 何时用 Harness + 运行时选型
window.CODE_DATA_BUILDLAB.select = {
    lang: 'text',
    code: `// 决策经验法则（书 15.1）：先判断要不要上 Harness，再选运行时
// 维度一：需要"观察→思考→行动→再观察"的多轮自主循环吗？
if (!需要多轮自主循环) return '简单 API 调用'   // 翻译/摘要/分类，别过度工程
// 维度二：涉及副作用操作吗（文件 / 命令 / 网络）？
if (!涉及副作用) return '简单 API 调用'
// 维度三：需要成本控制与安全管控吗？
if (!需要成本与安全) return 'Function Calling 单轮工具调用'
return 'Agent Harness 完整架构'                  // 满足以上 → 上完整 Harness

// 运行时选型权衡矩阵（书 15.1）
// 维度          Bun      Node.js   Python
// 启动速度      极快     中等      慢
// TS 原生       是       需编译    否
// 包生态        中等     极高      极高
// 特性开关      内置     需工具    需工具
// → Claude Code 选 Bun：冷启动约为 Node 的 1/3，原生 TS，编译期特性开关`
};

// ① 对话循环 —— 来源：书 15.2 Step1 · agentLoop.ts
window.CODE_DATA_BUILDLAB.loop = {
    lang: 'typescript',
    code: `// 来源: 书 15.2 Step1 · agentLoop.ts —— Harness 的心脏
export async function* agentLoop(messages, tools, deps) {
  // 状态封装在单一对象，每轮整体替换（不可变 State 模式）
  let state = { messages, turnCount: 0, abortController: new AbortController() }
  while (true) {
    const { messages: cur, abortController } = state
    const assistantBlocks = [], toolUseBlocks = []
    // 流式调用模型，逐块 yield 给消费端
    for await (const block of deps.callModel(cur, tools, abortController.signal)) {
      assistantBlocks.push(block)
      if (block.type === 'tool_use') toolUseBlocks.push(block)
      yield { type: 'assistant', content: block }
    }
    // 没有工具调用 → 对话自然结束（十种终止原因之一）
    if (toolUseBlocks.length === 0) { yield { type: 'complete' }; return { reason: 'completed' } }
    // 执行工具，收集结果回灌
    const toolResults = await runTools(toolUseBlocks, tools)
    yield { type: 'tool_results', content: toolResults }
    // 写出新 State，进入下一轮
    state = { ...state, messages: [...cur,
      { role: 'assistant', content: assistantBlocks },
      { role: 'user', content: toolResults }],
      turnCount: state.turnCount + 1 }
  }
}`
};

// ② 工具系统 —— 来源：书 15.2 Step2 · toolSystem.ts
window.CODE_DATA_BUILDLAB.tools = {
    lang: 'typescript',
    code: `// 来源: 书 15.2 Step2 · toolSystem.ts —— Harness 的双手
// 默认值集合：fail-closed（对应 Claude Code 的 TOOL_DEFAULTS）
const TOOL_DEFAULTS = {
  isEnabled: () => true,
  isReadOnly: () => false,         // 假设会写
  isConcurrencySafe: () => false,  // 假设不安全 → 串行
  isDestructive: () => false,
  checkPermissions: async () => ({ allowed: true }),
}
// 工厂函数：只声明工具特有部分，通用行为由默认值补齐
export function buildTool(def) {
  return { ...TOOL_DEFAULTS, ...def }
}
// 示例：只读、并发安全的文件读取工具
const readFileTool = buildTool({
  name: 'read_file',
  description: 'Read the contents of a file',
  inputSchema: z.object({ path: z.string(), limit: z.number().optional() }),
  isReadOnly: () => true,          // 显式声明后才放宽
  isConcurrencySafe: () => true,
  async execute(input) { return await fs.readFile(input.path, 'utf-8') },
})`
};

// ③ 权限管线 —— 来源：书 15.2 Step3 · permissions.ts
window.CODE_DATA_BUILDLAB.permission = {
    lang: 'typescript',
    code: `// 来源: 书 15.2 Step3 · permissions.ts —— Harness 的护栏（四阶段短路）
export async function checkToolPermission(tool, input, context) {
  // 阶段 1：输入校验 validateInput —— 不合法立即拒绝
  if (tool.validateInput) {
    const v = await tool.validateInput(input, context)
    if (!v.result) return { allowed: false, reason: v.message }
  }
  // 阶段 2：工具自身权限 checkPermissions
  const p = await tool.checkPermissions(input)
  if (!p.allowed) return { allowed: false, reason: p.reason ?? 'Denied by tool' }
  // 阶段 3：用户配置规则匹配（allow / deny / unknown）
  const rule = matchPermissionRules(tool.name, input, context.rules)
  if (rule !== 'unknown')
    return rule === 'allow' ? { allowed: true }
                            : { allowed: false, reason: 'Blocked by ' + rule + ' rule' }
  // 阶段 4：交互模式下弹用户确认
  if (context.mode === 'interactive') {
    const ok = await context.promptUser('Allow ' + tool.name + ' to execute?')
    return ok ? { allowed: true } : { allowed: false, reason: 'User denied' }
  }
  return { allowed: false, reason: 'Non-interactive: no matching rule' }
}`
};

// ④ 上下文管理 —— 来源：书 15.2 Step4 · contextManager.ts
window.CODE_DATA_BUILDLAB.context = {
    lang: 'typescript',
    code: `// 来源: 书 15.2 Step4 · contextManager.ts —— Harness 的工作记忆（渐进压缩）
// 策略 1：历史裁剪（最廉价），占用 > 70% 触发
const snipStrategy = {
  name: 'snip',
  shouldTrigger: (count, limit) => count > limit * 0.7,
  async compress(messages) {
    const systemMsgs = messages.filter(m => m.role === 'system')
    const recentMsgs = messages.slice(-20)   // 保留系统消息 + 最近 20 条
    return [...systemMsgs, ...recentMsgs]
  },
}
// 策略 2：摘要压缩（中等成本），占用 > 90% 触发
const summaryStrategy = {
  name: 'summary',
  shouldTrigger: (count, limit) => count > limit * 0.9,
  async compress(messages) {
    const summary = await generateSummary(messages)
    return [messages[0], { role: 'user', content: '[Summary]\\n' + summary }]
  },
}
export class ContextManager {
  strategies = [snipStrategy, summaryStrategy]   // 从便宜到贵
  async manageContext(messages, tokenCount, tokenLimit) {
    for (const s of this.strategies)             // 逐级尝试，命中即返回
      if (s.shouldTrigger(tokenCount, tokenLimit))
        return { messages: await s.compress(messages), wasCompressed: true }
    return { messages, wasCompressed: false }
  }
}`
};

// ⑤ 记忆系统 —— 来源：书 15.2 Step5 · memory.ts
window.CODE_DATA_BUILDLAB.memory = {
    lang: 'typescript',
    code: `// 来源: 书 15.2 Step5 · memory.ts —— Harness 的长期记忆
export class MemoryStore {
  store = new Map()
  // 提取什么：从最近对话提取高价值事实（偏好/约定/决策），低价值的丢弃
  async extractAndStore(messages) {
    const lastExchange = messages.slice(-4)
    const extraction = await extractKeyFacts(lastExchange)
    for (const fact of extraction.facts) {
      this.store.set(fact.key, {
        content: fact.value,
        source: 'extracted',
        timestamp: Date.now(),
        relevance: fact.relevance,    // 相关性，用于衰减与排序
      })
    }
  }
  // 何时注入：按相关性排序，只选最相关的少量片段，避免稀释关键信息
  getRelevantMemories(query, limit = 5) {
    return Array.from(this.store.values())
      .filter(m => m.relevance > 0.3)
      .sort((a, b) => b.relevance - a.relevance)
      .slice(0, limit)
  }
}`
};

// ⑥ 钩子系统 —— 来源：书 15.2 Step6 · hooks.ts
window.CODE_DATA_BUILDLAB.hooks = {
    lang: 'typescript',
    code: `// 来源: 书 15.2 Step6 · hooks.ts —— Harness 的扩展点（独立进程 + 超时）
export class HookRunner {
  constructor(config) { this.config = config }
  async runHooks(event, input, toolName) {
    // 按事件类型 + 工具名 matcher 过滤命中的钩子
    const matching = this.config.filter(h => {
      if (h.event !== event) return false
      if (h.matcher && toolName && !h.matcher.includes(toolName)) return false
      return true
    })
    const results = []
    for (const hook of matching) {
      const result = await this.executeHook(hook, input)
      results.push(result)
      if (result.outcome === 'blocking') break   // 阻塞型结果短路后续
    }
    return results
  }
  // 钩子在独立进程执行，10s 超时；是"建议者"而非"命令者"
  async executeHook(hook, input) {
    const child = spawn(hook.command, [], {
      shell: true,
      env: { ...process.env, HOOK_INPUT: JSON.stringify(input) },
      timeout: 10000,
    })
    // exit code 2 视为 blocking，其余非 0 视为 error，0 为 success
    return await collectResult(child)
  }
}`
};

// ⑦ 组装通电 —— 来源：书 15.2 六大组件数据流接线
window.CODE_DATA_BUILDLAB.assemble = {
    lang: 'typescript',
    code: `// 来源: 书 15.2 核心组件实现路线图 —— 六块接线，跑通一次完整任务
// 用户输入 → 对话循环(心脏) → 权限管线(护栏) → 工具系统(双手) → 结果回灌
async function* runHarness(userInput, deps) {
  const tools = [readFileTool, writeFileTool, bashTool]   // Step2 工具
  const ctx = new ContextManager()                        // Step4 上下文
  const mem = new MemoryStore()                           // Step5 记忆
  const hooks = new HookRunner(loadHookConfig())          // Step6 钩子

  for await (const ev of agentLoop([sys(userInput)], tools, {  // Step1 循环
    ...deps,
    // 每个工具调用前：先过 PreToolUse 钩子，再过四阶段权限管线（Step3）
    async beforeTool(tool, input, context) {
      const hr = await hooks.runHooks('pre_tool_use', input, tool.name)
      if (hr.some(r => r.decision === 'block')) return { allowed: false }
      return await checkToolPermission(tool, input, context)
    },
    // 每轮结束：压缩上下文 + 提取记忆
    async afterTurn(messages, tokenCount, tokenLimit) {
      await mem.extractAndStore(messages)
      return await ctx.manageContext(messages, tokenCount, tokenLimit)
    },
  })) {
    yield ev    // 事件流向 UI / SDK 消费端
  }
}`
};

// ⑧ 可观测性 —— 来源：书 15.3 / 15.4 可观测性四层
window.CODE_DATA_BUILDLAB.observability = {
    lang: 'typescript',
    code: `// 来源: 书 15.3 可观测性四层 —— 让生产级 Harness 可观测、可定位
// 第一层：结构化日志（投入低、收益高）—— 关键路径埋点
log({
  event: 'tool_execution',
  tool: 'read_file',
  duration_ms: 45,
  output_size: 15234,
  cache_hit: true,
  query_chain_id: 'abc123',   // 串联子 Agent 的链路 ID
  turn_number: 5,
})
// 第二层：聚合指标 —— P50/P95/P99 延迟、token 消耗率、错误率、每轮工具调用数
// 第三层：分布式追踪 —— 用 query_chain_id 把一个请求触发的所有子 Agent 串起来
// 第四层：异常检测 —— 基于基线自动告警：
//   · 单轮工具调用数突增 → Agent 可能陷入循环
//   · token 消耗飙升     → 工具返回了意外的大量数据
//   · 错误率突然上升     → 外部 API 故障
// 实施顺序：日志 → 指标 → 追踪 → 异常检测（逐层加投入）`
};
