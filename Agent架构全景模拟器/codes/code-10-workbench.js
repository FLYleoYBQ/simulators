/**
 * 模块十 · 实战工作台 (workbench) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.workbench[知识点key]
 * key 必须与 data.js 中 workbench.topics 的键完全一致：
 *   build-step1-loop / build-step2-tools / build-step3-permission /
 *   build-step4-context / build-step5-memory / build-step6-hooks /
 *   build-assemble / build-selection / build-observability
 *
 * 内容直接取自《claude-code-book》第 15 章「构建你自己的 Agent Harness」的
 * 真实 TypeScript 代码示例（agentLoop / buildTool / checkToolPermission /
 * ContextManager / MemoryStore / HookRunner 等），按参考面板逐行渲染做了精简，
 * 并把书中的模板字符串改写为字符串拼接（避免破坏本文件的模板字面量）。
 * 逐行渲染，行号从 1 开始，供 simulators-10-workbench.js 用 codeHL(n) 点亮对应行。
 * 素材来源：claude-code-book/第四部分-工程实践篇/15-构建你自己的Agent-Harness.md
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.workbench = {
    // 001 Step1 搭对话循环 —— 来源：书 15.2 Step1 · agentLoop.ts
    'build-step1-loop': `// 来源: 书 15.2 Step1 · agentLoop.ts (AsyncGenerator + while 对话循环)
interface LoopState {
  messages: Message[]              // 对话消息列表，不可变、整体替换
  turnCount: number                // 已进行轮次
  abortController: AbortController  // 中止信号源
}
// 主循环：异步生成器，逐事件 yield 给消费端
export async function* agentLoop(messages, tools, deps) {
  let state = { messages, turnCount: 0, abortController: new AbortController() }
  while (true) {
    const { messages: cur, abortController } = state  // 解构状态快照
    const assistantBlocks = [], toolUseBlocks = []
    // 1. 流式调用模型，逐块收集并 yield
    for await (const block of deps.callModel(cur, tools, abortController.signal)) {
      assistantBlocks.push(block)
      if (block.type === 'tool_use') toolUseBlocks.push(block)
      yield { type: 'assistant', content: block }
    }
    // 2. 无 tool_use -> 对话自然结束
    if (toolUseBlocks.length === 0) {
      yield { type: 'complete' }
      return { reason: 'completed' }
    }
    // 3. 执行工具，收集 tool_result
    const toolResults = []
    for (const call of toolUseBlocks) {
      const tool = tools.find(t => t.name === call.name)
      const result = await tool.execute(call.input ?? {})
      toolResults.push({ type: 'tool_result', tool_use_id: call.id, content: stringify(result) })
      yield { type: 'tool_results', content: toolResults }
    }
    // 4. 状态整体替换，进入下一轮（不可变更新）
    state = { ...state, turnCount: state.turnCount + 1, messages: [...cur,
      { role: 'assistant', content: assistantBlocks },
      { role: 'user', content: toolResults } ] }
  }
}`,

    // 002 Step2 搭工具系统 —— 来源：书 15.2 Step2 · toolSystem.ts
    'build-step2-tools': `// 来源: 书 15.2 Step2 · toolSystem.ts (buildTool 工厂 + fail-closed 默认值)
import { z } from 'zod'
// 1) Tool 协议：name/description/inputSchema/execute + 安全标记
export interface Tool {
  name: string
  description: string
  inputSchema: z.ZodType             // Zod 运行时校验 LLM 不可预测的入参
  execute: (input) => Promise<unknown>
  isReadOnly: (input) => boolean         // 只读？
  isConcurrencySafe: (input) => boolean  // 可并发？
  isDestructive: (input) => boolean      // 破坏性？
  checkPermissions: (input) => Promise<{ allowed: boolean }>
}
// 2) TOOL_DEFAULTS：fail-closed —— 默认假设最危险情况
const TOOL_DEFAULTS = {
  isEnabled: () => true,
  isReadOnly: () => false,           // assume writes（假设会写）
  isConcurrencySafe: () => false,    // assume not safe（假设不安全）
  isDestructive: () => false,
  checkPermissions: async () => ({ allowed: true }),
}
// 3) 工厂：默认值打底，新工具只覆盖自己特有的部分
export function buildTool(def) {
  return { ...TOOL_DEFAULTS, ...def }
}
// 4) 示例：read_file 工具，显式声明只读 + 并发安全
const readFileTool = buildTool({
  name: 'read_file',
  description: 'Read the contents of a file',
  inputSchema: z.object({
    path: z.string().describe('Absolute path to the file'),
    offset: z.number().optional(),
    limit: z.number().optional(),
  }),
  isReadOnly: () => true,            // 显式覆盖默认值
  isConcurrencySafe: () => true,
  async execute(input) {
    const fs = await import('fs/promises')
    return await fs.readFile(input.path, 'utf-8')
  },
})`,

    // 003 Step3 搭权限管线 —— 来源：书 15.2 Step3 · permissions.ts
    'build-step3-permission': `// 来源: 书 15.2 Step3 · permissions.ts (checkToolPermission 四阶段短路管线)
export type PermissionDecision =
  | { allowed: true }
  | { allowed: false; reason: string }

export async function checkToolPermission(tool, input, context) {
  // 阶段 1：工具自身输入校验（validateInput）
  if (tool.validateInput) {
    const v = await tool.validateInput(input, context)
    if (!v.result) return { allowed: false, reason: v.message }  // 短路返回
  }
  // 阶段 2：工具自身权限检查（checkPermissions）
  const toolPerm = await tool.checkPermissions(input)
  if (!toolPerm.allowed)
    return { allowed: false, reason: toolPerm.reason ?? 'Denied by tool' }
  // 阶段 3：用户配置规则匹配（allow / deny / unknown）
  const rule = matchPermissionRules(tool.name, input, context.rules)
  if (rule !== 'unknown')
    return rule === 'allow'
      ? { allowed: true }
      : { allowed: false, reason: 'Blocked by ' + rule + ' rule' }
  // 阶段 4：交互模式下弹窗让用户确认
  if (context.mode === 'interactive') {
    const ok = await context.promptUser('Allow ' + tool.name + ' to execute?')
    return ok ? { allowed: true } : { allowed: false, reason: 'User denied' }
  }
  // 非交互且无规则命中 -> Fail Fast 拒绝
  return { allowed: false, reason: 'Non-interactive: no matching rule' }
}`,

    // 004 Step4 搭上下文管理 —— 来源：书 15.2 Step4 · contextManager.ts
    'build-step4-context': `// 来源: 书 15.2 Step4 · contextManager.ts (多级 CompressionStrategy)
export interface CompressionStrategy {
  name: string
  shouldTrigger: (tokenCount, limit) => boolean   // 何时触发
  compress: (messages) => Promise<Message[]>      // 如何压缩
}
// 策略 1：历史裁剪 snip —— 最廉价，> 70% 触发
const snipStrategy = {
  name: 'snip',
  shouldTrigger: (c, limit) => c > limit * 0.7,
  async compress(messages) {
    const systemMsgs = messages.filter(m => m.role === 'system')
    const recentMsgs = messages.slice(-20)        // 保留系统消息 + 最近 20 条
    return [...systemMsgs, ...recentMsgs]
  },
}
// 策略 2：摘要压缩 summary —— 中等成本，> 90% 触发
const summaryStrategy = {
  name: 'summary',
  shouldTrigger: (c, limit) => c > limit * 0.9,
  async compress(messages) {
    const summary = await generateSummary(messages) // 用 LLM 生成对话摘要
    return [ messages[0], { role: 'user', content: '[摘要] ' + summary } ]
  },
}
// 管理器：按 token 占用逐级尝试，命中即压缩并返回
export class ContextManager {
  strategies = [snipStrategy, summaryStrategy]
  async manageContext(messages, tokenCount, tokenLimit) {
    for (const s of this.strategies) {
      if (s.shouldTrigger(tokenCount, tokenLimit)) {
        const compressed = await s.compress(messages)
        return { messages: compressed, wasCompressed: true }
      }
    }
    return { messages, wasCompressed: false }
  }
}`,

    // 005 Step5 搭记忆系统 —— 来源：书 15.2 Step5 · memory.ts
    'build-step5-memory': `// 来源: 书 15.2 Step5 · memory.ts (MemoryStore 提取/存储/注入)
export interface MemoryEntry {
  content: string
  source: 'extracted' | 'explicit' | 'project_file'  // 记忆来源
  timestamp: number
  relevance: number          // 相关性评分（0~1）
}
export class MemoryStore {
  store = new Map()
  // 1) 提取并存储：从最近对话提取高价值事实
  async extractAndStore(messages) {
    const lastExchange = messages.slice(-4)         // 看最近 4 条交换
    const extraction = await extractKeyFacts(lastExchange)
    for (const fact of extraction.facts) {
      this.store.set(fact.key, {
        content: fact.value,
        source: 'extracted',
        timestamp: Date.now(),
        relevance: fact.relevance,
      })
    }
  }
  // 2) 选择性注入：按相关性排序，只取最相关的 N 条
  getRelevantMemories(query, limit = 5) {
    return Array.from(this.store.values())
      .filter(m => m.relevance > 0.3)   // 过滤低相关，避免稀释关键信息
      .sort((a, b) => b.relevance - a.relevance)
      .slice(0, limit)
  }
}
// 设计三问：提取什么(高价值事实) / 存多久(时效+频率衰减) / 何时注入(按相关性选择性注入)`,

    // 006 Step6 搭钩子系统 —— 来源：书 15.2 Step6 · hooks.ts
    'build-step6-hooks': `// 来源: 书 15.2 Step6 · hooks.ts (HookRunner 事件过滤 + spawn 进程 + 阻塞短路)
export type HookEvent =
  | 'pre_tool_use' | 'post_tool_use'
  | 'session_start' | 'session_end' | 'stop'
export interface HookResult {
  outcome: 'success' | 'blocking' | 'error'
  decision?: 'approve' | 'block'
  reason?: string
}
export class HookRunner {
  constructor(private config) {}
  async runHooks(event, input, toolName) {
    // 1) 按 event + matcher 过滤出匹配的钩子
    const matching = this.config.filter(h => {
      if (h.event !== event) return false
      if (h.matcher && toolName && !h.matcher.includes(toolName)) return false
      return true
    })
    const results = []
    for (const hook of matching) {
      const result = await this.executeHook(hook, input)
      results.push(result)
      if (result.outcome === 'blocking') break   // 2) 阻塞型结果短路
    }
    return results
  }
  // 3) 独立进程执行：spawn + 10s 超时，钩子是建议者非命令者
  async executeHook(hook, input) {
    const { spawn } = await import('child_process')
    return new Promise(resolve => {
      const child = spawn(hook.command, [], {
        shell: true,
        env: { ...process.env, HOOK_INPUT: stringify(input) },
        timeout: 10000,            // 超时即视为 error，不卡住主循环
      })
      let stdout = ''
      child.stdout?.on('data', d => (stdout += d))
      child.on('close', code => {
        if (code !== 0) resolve({ outcome: code === 2 ? 'blocking' : 'error', reason: stdout })
        else resolve({ outcome: 'success' })
      })
    })
  }
}`,

    // 007 组装最小可运行 Harness —— 来源：书 15.2 组件关系图 + 延伸练习
    'build-assemble': `// 来源: 书 15.2 组件关系图 + 延伸练习「最小可运行 Harness」组装
// 把六块按数据流接线：输入->循环->权限->工具->结果回灌，钩子在工具前后插入
async function* runHarness(userInput, deps) {
  const tools = [readFileTool]                       // Step2 工具集
  const perm = new PermissionContext(rules)          // Step3 权限上下文
  const ctx = new ContextManager()                   // Step4 上下文管理
  const memory = new MemoryStore()                   // Step5 记忆
  const hooks = new HookRunner(hookConfig)           // Step6 钩子

  // 1. 会话开始钩子 + 注入相关记忆
  await hooks.runHooks('session_start', { userInput })
  const mem = memory.getRelevantMemories(userInput)
  let messages = [systemPrompt, ...mem, { role: 'user', content: userInput }]

  // 2. 进入 Step1 对话循环
  for await (const ev of agentLoop(messages, tools, deps)) {
    if (ev.type !== 'tool_results') { yield ev; continue }
    for (const call of ev.toolCalls) {
      const tool = tools.find(t => t.name === call.name)
      // 3. PreToolUse 钩子 -> 阻塞则跳过该工具
      const pre = await hooks.runHooks('pre_tool_use', call.input, call.name)
      if (pre.some(r => r.outcome === 'blocking')) continue
      // 4. Step3 权限管线：四阶段短路
      const decision = await checkToolPermission(tool, call.input, perm)
      if (!decision.allowed) { yield { type: 'denied', reason: decision.reason }; continue }
      // 5. Step2 执行工具，结果回灌循环
      const result = await tool.execute(call.input)
      // 6. PostToolUse 钩子处理结果
      await hooks.runHooks('post_tool_use', { input: call.input, result }, call.name)
      yield { type: 'tool_results', content: result }
    }
    // 7. Step4 上下文超限则压缩
    const r = await ctx.manageContext(messages, countTokens(messages), LIMIT)
    if (r.wasCompressed) messages = r.messages
  }
  // 8. 收尾：提取记忆 + 会话结束钩子
  await memory.extractAndStore(messages)
  await hooks.runHooks('session_end', { messages })
}`,

    // 008 选型决策与运行时选择 —— 来源：书 15.1 决策树 + 运行时矩阵
    'build-selection': `# 来源: 书 15.1「何时用 Harness vs 简单 API」决策树 + 运行时选型矩阵
# —— 三维决策树（任一维度为否则降级到更轻的方案）——
function chooseArchitecture(task) {
  // 维度 1：需要多轮自主循环吗？（观察->思考->行动->再观察）
  if (!task.needsAutonomousLoop) return 'Simple API'   // 翻译/摘要/分类
  // 维度 2：涉及副作用操作吗？（文件 / 命令 / 网络）
  if (!task.hasSideEffects) return 'Simple API'
  // 维度 3：需要成本控制和安全吗？
  if (!task.needsCostSafety) return 'Function Calling' // 单轮工具调用
  return 'Agent Harness'                               // 完整架构
}
# 经验法则：只做「输入->输出」转换用简单 API；
#           需要「观察->思考->行动->再观察」循环才上 Harness
#
# —— 运行时选型权衡矩阵（来自书 15.1）——
# 维度           | Bun    | Node.js | Python
# 启动速度        | 极快   | 中等    | 慢
# TypeScript原生  | 是     | 需编译  | 否
# 包生态成熟度     | 中等   | 极高    | 极高
# 特性开关支持     | 内置   | 需工具  | 需工具
# 部署普遍性       | 新兴   | 广泛    | 广泛
# 类型安全         | 强     | 强      | 弱
# 异步模型         | 原生   | 原生    | asyncio
# 选型结论：
#  - CLI 工具优先 Bun：冷启动约 Node 的 1/3，原生跑 .ts、内置特性开关
#  - 已有 Node 基建的服务端：Node.js 完全可行，包生态最成熟
#  - 数据科学 / ML 场景：Python，但类型安全与工具生态弱于 TS`,

    // 009 可观测性四层 —— 来源：书 15.3 / 15.4 可观测性的分层设计
    'build-observability': `# 来源: 书 15.3 / 15.4「可观测性四层」实施路线图（投入由低到高）
# —— 第一层：结构化日志（投入低 / 收益高）——
log({
  event: 'tool_execution',
  tool: 'read_file',
  duration_ms: 45,
  input_size: 128,
  output_size: 15234,
  cache_hit: true,
  query_chain_id: 'abc123',   // 串联子 Agent 的链路 ID
  turn_number: 5,
})
# —— 第二层：聚合指标（投入中 / 收益中）——
#   延迟分布 : 模型调用 / 工具执行 P50 / P95 / P99
#   Token预算: 输入/输出消耗趋势、压缩频率
#   错误率   : 按类型分（模型错误 / 工具错误 / 权限拒绝）
#   行为指标 : 平均每轮工具调用数、完成轮次、用户中断率
# —— 第三层：分布式追踪（投入高 / 收益高）——
#   用唯一 query_chain_id 串联一次请求触发的全部子 Agent
#   引入 OpenTelemetry，分配 trace_id / span_id，链路可视化
# —— 第四层：异常检测（投入高 / 收益渐进）——
#   建立正常行为基线，自动识别异常模式并告警：
#   - 单轮工具调用数突增 -> Agent 可能陷入死循环
#   - Token 消耗骤升     -> 工具返回了意外的大量数据
#   - 错误率突然上升     -> 外部 API 出现问题`
};
