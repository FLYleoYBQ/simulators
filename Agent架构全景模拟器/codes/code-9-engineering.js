/**
 * 模块九 · 工程实践 (engineering) —— 参考面板内容（真实源码节选 / 忠实伪代码）
 *
 * 结构：window.CODE_DATA.engineering[知识点key]
 * key 必须与 data.js 中 engineering.topics 的键完全一致：
 *   query-engine / streaming-executor / startup-optimization /
 *   cost-tracking / cache-strategy / plan-mode / workflow-schedule
 *
 * 内容优先取真实源码节选（标注来源文件），逐行渲染，行号从 1 开始，
 * 供 simulators-9-engineering.js 用 codeHL(n) 点亮对应物理行（行号不越界）。
 * 素材来源：claude-code-analysis-main/src/{QueryEngine,query,cost-tracker,tasks,Task}.ts
 *           + src/services/tools/toolOrchestration.ts + src/utils/modelCost.ts
 *           + claude-code-book 第 13、14 章。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.engineering = {
    // 001 QueryEngine 生命周期 —— 来源 src/QueryEngine.ts
    'query-engine': `// 来源: src/QueryEngine.ts（真实源码节选，已精简）
// QueryEngine 拥有「查询生命周期 + 会话状态」，REPL 与无头 SDK 共用同一条路径
export class QueryEngine {
  private config: QueryEngineConfig
  private mutableMessages: Message[]               // 消息历史
  private abortController: AbortController          // 中止控制
  private permissionDenials: SDKPermissionDenial[] // 权限拒绝记录
  private totalUsage: NonNullableUsage             // 用量统计
  private readFileState: FileStateCache            // 文件状态缓存
  private discoveredSkillNames = new Set<string>() // 本轮发现的技能

  constructor(config: QueryEngineConfig) {
    this.config = config
    this.mutableMessages = config.initialMessages ?? []   // 状态跨 turn 持久
    this.abortController = config.abortController ?? createAbortController()
    this.permissionDenials = []
    this.totalUsage = EMPTY_USAGE
  }

  // 每次用户发消息 = 启动一个新 turn；状态在 turn 之间保持不丢
  async *submitMessage(prompt): AsyncGenerator<SDKMessage> {
    this.discoveredSkillNames.clear()
    const systemPrompt = await fetchSystemPromptParts(...)   // 构建系统提示
    yield buildSystemInitMessage({ tools, model, agents })   // 先发 init 消息

    // 进入核心 query() 主循环，流式逐条产出消息
    for await (const message of query({ messages, systemPrompt, ... })) {
      if (message.type === 'assistant') yield* normalizeMessage(message)
      if (message.type === 'stream_event') updateUsage(currentUsage, ...)
    }
    // 收尾：汇总成本与用量
    yield { type: 'result', total_cost_usd: getTotalCost(), usage: this.totalUsage }
  }
}`,

    // 002 StreamingToolExecutor 并发控制 —— 来源 src/services/tools/toolOrchestration.ts
    'streaming-executor': `// 来源: src/services/tools/toolOrchestration.ts（真实源码节选，已精简）
// 流到即执行：工具一边从模型流式到达，一边按并发安全分组调度
export async function* runTools(toolUseMessages, assistantMessages, canUseTool, ctx) {
  let currentContext = ctx
  // 把连续工具切成「批」：单个非安全工具 / 多个连续只读工具
  for (const { isConcurrencySafe, blocks } of partitionToolCalls(toolUseMessages, ctx)) {
    if (isConcurrencySafe) {
      // 只读批：并行跑（Read / Grep / Glob / WebFetch）
      yield* runToolsConcurrently(blocks, assistantMessages, canUseTool, currentContext)
    } else {
      // 有副作用批：串行排队、独占执行（Bash / Edit / Write）
      yield* runToolsSerially(blocks, assistantMessages, canUseTool, currentContext)
    }
  }
}

// 分组：相邻的并发安全工具合并入同一批，否则各自单独成批
function partitionToolCalls(toolUseMessages, ctx) {
  return toolUseMessages.reduce((acc, toolUse) => {
    const tool = findToolByName(ctx.options.tools, toolUse.name)
    const parsed = tool?.inputSchema.safeParse(toolUse.input)
    const safe = parsed?.success ? Boolean(tool.isConcurrencySafe(parsed.data)) : false
    if (safe && acc[acc.length - 1]?.isConcurrencySafe) {
      acc[acc.length - 1].blocks.push(toolUse)             // 追加进当前只读批
    } else {
      acc.push({ isConcurrencySafe: safe, blocks: [toolUse] })  // 否则新开一批
    }
    return acc
  }, [])
}

// 并发上限默认 10：parseInt(env.CLAUDE_CODE_MAX_TOOL_USE_CONCURRENCY) || 10
// 结果按添加顺序缓冲输出；Bash 失败经 siblingAbortController 级联取消兄弟`,

    // 003 启动性能优化 —— 来源 src/entrypoints 启动路径 + 第13章
    'startup-optimization': `// 来源: src/entrypoints 启动路径 + 第13章（并行预取 / 延迟加载）
// 目标：把 CLI 启动从 160ms 压到 65ms —— 让 I/O 与 import 链赛跑

// ① 性能探针最先执行，给每个启动阶段打时间戳
headlessProfilerCheckpoint('startup_begin')

// ② 并行预取：在模块评估最早阶段 spawn 子进程，与 65ms import 链并行
const mdm = startMdmRawRead()             // macOS plutil / Windows reg query（~30ms）
const keychain = startKeychainPrefetch()  // OAuth token + legacy key 并行（~65ms）

// ③ 延迟加载：重量级依赖首次用时才 require（MessageSelector 拉入 React/ink）
const messageSelector = () => require('src/components/MessageSelector.js')

// ④ 条件导入 + 死代码消除：特性开关关闭则整棵依赖树被 Bundler 剔除
const snipModule = feature('HISTORY_SNIP')
  ? require('./services/compact/snipCompact.js')
  : null

// ⑤ 惰性 Schema：工具 inputSchema 用 lazySchema，首次访问才构建 Zod
const inputSchema = lazySchema(() => z.object({ /* ... */ }))

// ⑥ 后续初始化阶段 await 预取结果，此时子进程大概率已完成，等待≈0
const mdmConfig = await mdm
const creds = await keychain

// 收益核算：
//   串行 = import(65) + MDM(30) + key#1(32) + key#2(33) = 160ms
//   并行 = max(65, 30, 32, 33)                          =  65ms  ↓59%`,

    // 004 令牌成本追踪 —— 来源 src/utils/modelCost.ts + src/cost-tracker.ts
    'cost-tracking': `// 来源: src/utils/modelCost.ts + src/cost-tracker.ts（真实源码节选）
// 成本引擎：输入 / 输出 / 缓存读 / 缓存写 分别计价，实时累计会话成本

// Sonnet 标准档位（每百万 token 美元价）
export const COST_TIER_3_15 = {
  inputTokens: 3,                 // 输入 $3
  outputTokens: 15,               // 输出 $15（约输入的 5 倍）
  promptCacheWriteTokens: 3.75,   // 缓存写入 +25%
  promptCacheReadTokens: 0.3,     // 缓存读取 -90%
  webSearchRequests: 0.01,
}

// 四类 token 分别折算后求和 = 单次请求成本
function tokensToUSDCost(c, usage) {
  return (
    (usage.input_tokens / 1e6) * c.inputTokens +
    (usage.output_tokens / 1e6) * c.outputTokens +
    ((usage.cache_read_input_tokens ?? 0) / 1e6) * c.promptCacheReadTokens +
    ((usage.cache_creation_input_tokens ?? 0) / 1e6) * c.promptCacheWriteTokens
  )
}

// 实时累计到会话总量（updateUsage 用 > 0 守卫，防真实值被 0 覆盖）
export function addToTotalSessionCost(cost, usage, model) {
  const modelUsage = addToTotalModelUsage(cost, usage, model)
  addToTotalCostState(cost, modelUsage, model)   // 累加进会话总成本
  return cost
}

// 预算上限 maxBudgetUsd：累计接近上限即分级告警，>=100% 硬停对话循环`,

    // 005 缓存优化策略 —— 来源 第13章 缓存优化策略 + CacheSafeParams
    'cache-strategy': `// 来源: 第13章 缓存优化策略 + CacheSafeParams（忠实伪代码）
// 提示缓存键 = 5 维度，全部字节级匹配才命中；任一变化即缓存断裂
type CacheSafeParams = {
  systemPrompt: string            // ① 系统提示 + userContext + systemContext
  tools: Tool[]                   // ② 工具集（toolUseContext）
  model: string                   // ③ 模型标识
  messagesPrefix: Message[]       // ④ 消息历史前缀（fork 继承父消息）
  thinkingConfig: ThinkingConfig  // ⑤ thinking 开关 / budget_tokens
}

// 三个维度榨取缓存命中率：
// 维度一：系统提示稳定性 —— 禁止注入时间戳，工具列表排序后注入
function buildStableSystemPrompt(parts) {
  return asSystemPrompt(parts.map(normalize).sort())   // 保证字节稳定
}

// 维度二：子智能体继承 —— fork 拼接父消息前缀，命中父请求缓存
function buildForkedMessages(forkContext, promptMessages) {
  return [...forkContext, ...promptMessages]   // 共享完全相同的前缀
}

// 维度三：消息历史不可变 —— 只追加不修改，附件不穿插进对话之间
messages.push(newMessage)   // append-only，保住缓存前缀连续

// 经济账（Sonnet）：200K 输入，命中率 80% 时
//   无缓存 = $0.60；命中 = 0.60*0.2 + 0.60*0.8*0.1 = $0.168  ↓72%
// 监控基线：整体命中率 > 70%，Fork 命中率 > 85%`,

    // 006 Plan 模式与计划验证 —— 来源 src/tools EnterPlanMode/ExitPlanModeV2 + 第14章
    'plan-mode': `// 来源: src/tools EnterPlanMode / ExitPlanModeV2（第14章，忠实伪代码）
// Plan 模式：只读探索（规划）与可写执行（实施）分离，先想后做
// 进入：保存原模式 → 切换为 plan 权限上下文（仅只读工具可用）
function enterPlanMode(ctx, setAppState) {
  if (ctx.isAgentContext) throw new Error('子 Agent 禁止进入 Plan 模式')
  setAppState(prev => ({ ...prev, prePlanMode: prev.mode }))  // 保存原模式
  prepareContextForPlanMode()                    // 运行 classifier activation
  setAppState(prev => ({ ...prev, mode: 'plan' }))  // 切换为只读模式
  return PLAN_MODE_INSTRUCTIONS                  // 返回 6 步行为指令
}

// Plan 模式 6 步：理解→发现→比较→澄清→设计→呈现（全程只读）
const PLAN_MODE_INSTRUCTIONS = \`1. 探索代码库理解既有模式
2. 识别相似特性与架构    3. 对比多方案权衡
4. 需要时用 AskUserQuestion  5. 设计具体实施策略
6. 用 ExitPlanMode 呈现计划 —— 此前严禁写或改任何文件\`

// 退出：恢复原模式，含断路器防御
function exitPlanMode(ctx, setAppState) {
  let mode = ctx.prePlanMode                     // 读回保存值
  if (mode === 'auto' && !isAutoModeGateOpen()) {
    mode = 'default'                             // 断路器：auto 已关 → 回退 default
  }
  setAppState(prev => ({ ...prev, mode }))
  registerPlanVerificationHook()   // context clear 之后注册验证 Agent
  return promptForApproval(mode)   // 本地审批 UI / teammate 走 mailbox
}`,

    // 007 工作流与调度系统 —— 来源 src/tasks.ts + src/Task.ts + 第14章
    'workflow-schedule': `// 来源: src/tasks.ts + src/Task.ts + 第14章 调度系统（真实源码 + 忠实伪代码）
// 工作流串联多步骤；调度系统用 cron 定时触发；后台任务 + 主动模式

// 任务类型：本地 shell / 本地 agent / 远程 agent / 工作流 / 监控 / dream
export type TaskType =
  | 'local_bash' | 'local_agent' | 'remote_agent'
  | 'local_workflow' | 'monitor_mcp' | 'dream'

// 按特性开关装配可用任务（WorkflowTool 受 WORKFLOW_SCRIPTS 门控）
export function getAllTasks(): Task[] {
  const tasks = [LocalShellTask, LocalAgentTask, RemoteAgentTask, DreamTask]
  if (feature('WORKFLOW_SCRIPTS')) tasks.push(LocalWorkflowTask)
  if (feature('MONITOR_TOOL')) tasks.push(MonitorMcpTask)
  return tasks
}

// ScheduleCronTool：本地定时任务，存 .claude/scheduled_tasks.json
//   { id, cron: "0 * * * *", prompt, recurring: true, durable }
//   one-shot：触发一次即删除；recurring：重复触发，7 天自动过期

// CronScheduler 三大防护：
function createCronScheduler() {
  tryAcquireSchedulerLock()   // ① 文件锁：多会话不重复触发同一任务
  addJitter(intervalMs)       // ② Jitter：分散触发，防惊群效应（≤15min）
  detectMissedTasks()         // ③ 错过检测：启动时补报已过期任务
}

// SleepTool：后台暂停等待（轮询部署 / 限速适配），期间不耗 token
// RemoteTriggerTool：远程触发 list/get/create/update/run —— CI / 监控驱动`
};
