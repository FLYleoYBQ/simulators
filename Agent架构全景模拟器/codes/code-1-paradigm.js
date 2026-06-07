/**
 * 模块一 · 范式与心跳 (paradigm) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.paradigm[知识点key]
 * key 必须与 data.js 中 paradigm.topics 的键完全一致：
 *   paradigm-shift / harness-vs-wrapper / five-principles / tech-stack /
 *   main-loop / turn-lifecycle / query-deps / state-transition
 *
 * 内容优先取真实源码节选（标注来源文件），过长处用书中忠实伪代码/数据流清单补充。
 * 逐行渲染，行号从 1 开始，供 simulators-1-paradigm.js 用 codeHL(n) 点亮对应行。
 * 素材来源：claude-code-book 第 1/2 章 + claude-code-analysis-main/src + analysis/01。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.paradigm = {
    // 001 智能体编程新范式 —— LLM 从对话伙伴到推理引擎（来源：书 01 章 1.1 节）
    'paradigm-shift': `# 范式转移：LLM 从「对话伙伴」到「推理引擎」
# 来源：claude-code-book/01-智能体编程的新范式.md (1.1)

## 旧范式：LLM 作为对话伙伴（封闭系统）
loop {
  user_prompt = read_human_input()   # 人类提问
  text = llm.generate(user_prompt)   # 模型只能「说话」
  print(text)                        # 输出纯文本，等待下一轮
}
# 局限：不能读文件、不能跑命令、不能操作 Git
# 每次与外部世界交互都要「人类胶水」手动搬运 -> 低效易错

## 新范式：LLM 作为推理引擎（开放系统编排器）
while (not done) {
  decision = llm.reason(context)     # 决定调用哪个工具、传什么参数
  if (decision.type == "tool_use") {
    result = execute_tool(decision.name, decision.input)  # 与真实世界握手
    context = context + result       # 工具结果回灌上下文
  } else {
    return decision.text             # 纯文本回复 -> 任务结束
  }
}
# 工具调用让 LLM 接上：文件系统 / Git / 终端 / 搜索引擎 / 代码解释器
# 角色从「被动文本生成器」变为「主动任务编排器」`,

    // 002 Harness vs 简单封装 —— 六大工程挑战（来源：书 01 章 1.1 节反模式警告）
    'harness-vs-wrapper': `// Harness vs 简单封装：差距在六大工程挑战
// 来源：claude-code-book/01-智能体编程的新范式.md

// —— 简单封装（玩具级）：假设一切理想 ——
async function naiveAgent() {
  while (true) {                 // 反模式警告里的「玩具循环」
    const res = await callAPI()  // 假设：永不超时
    const tool = parseResponse(res)  // 假设：格式永远正确
    executeTool(tool)            // 假设：一切操作都安全
  }
}
// 隐含假设：不超时 / 格式永对 / 窗口无限 / 操作都安全 / 不用看进度

// —— Agent Harness（工业级）：直面六大现实挑战 ——
interface AgentHarness {
  streaming:      "流式输出：增量渲染思考过程，可中断、可背压"
  permission:     "权限管控：rm -rf / 必须拦截，分层判定风险"
  contextMgmt:    "上下文管理：窗口被填满时分级压缩，不丢关键信息"
  errorRecovery:  "错误恢复：超时/格式错/截断都有恢复策略，不死循环"
  statePersist:   "状态持久化：中断可恢复，子智能体共享，不可变更新"
  extensibility:  "可扩展性：第三方安全注册工具，支持 MCP 外部协议"
}
// 一句话：Harness 是围绕 LLM 的运行时框架，
// 把「文本生成器」升级为「能安全可靠高效与外部世界交互的自主智能体」`,

    // 003 五大设计原则（来源：书 01 章 1.3 节）
    'five-principles': `# Agent Harness 设计哲学 · 五大原则
# 来源：claude-code-book/01-智能体编程的新范式.md (1.3)
# 五条原则相互支撑，是架构「为什么这样设计」的红线

[1] 异步流式优先 (Async Generator First)
    # 对话循环建立在 AsyncGenerator 之上
    # 同时满足：流式输出 + 可取消 + 类型安全（回调/Promise/事件都做不到）

[2] 安全边界内嵌 (Security at the Perimeter)
    # 权限不是附加层，而是内嵌进核心管线
    # 纵深防御：可见性过滤 -> 输入校验 -> 权限决策 -> 运行时防护

[3] 缓存感知设计 (Cache-Aware Architecture)
    # 系统提示字节稳定 + 子智能体继承 renderedSystemPrompt + 消息只追加
    # 最大化命中 prompt cache，降低成本与延迟

[4] 渐进式能力扩展 (Progressive Capability)
    # 四级扩展：Tool -> Skill -> Plugin -> MCP Server
    # 每类贡献者在最适合的抽象层工作，能力边界运行时可扩展

[5] 不可变状态流转 (Immutable State Flow)
    # Updater 函数 (prev)=>next + 引用相等检查 + 整体替换
    # 状态可追溯、可回滚，Fork/推测执行安全
# 依赖关系：[1]->[2][3]，[5]->[4][2]，[2]->[3]`,

    // 004 技术栈选型（来源：书 01 章 1.2 节技术栈表）
    'tech-stack': `# Claude Code 技术栈选型 —— 用正确的工具解决正确的问题
# 来源：claude-code-book/01-智能体编程的新范式.md (1.2 技术栈表)

# 组件        选择                 设计考量              为什么不选替代方案
runtime   : Bun                # 原生 TS / 快启动 / 原生 fetch
          # ✗ Node.js 需编译步骤；✗ Deno 生态成熟度不足
terminalUI: React + Ink        # 组件化 / 声明式渲染 / 复用 React 生态
          # ✗ blessed/ncurses 过于底层；✗ console.log 无法处理复杂布局
cliFramework: Commander.js     # 成熟参数解析 / 子命令支持
          # ✗ yargs 更重；✗ oclif 面向大型 CLI 项目
schema    : Zod v4             # 运行时类型安全 / 校验工具输入 / 生成 JSON Schema
          # ✗ Joi 不支持类型推导；✗ io-ts 学习曲线陡峭
llmSdk    : @anthropic-ai/sdk  # 官方 SDK / 流式响应 / 重试逻辑
          # ✗ 直接 fetch 缺类型安全与重试

# 两个关键洞察：
# · React+Ink：终端 UI 不比 Web UI 低一等，进度条/权限弹窗都是 React 组件
# · Zod：LLM 生成的参数不可预测，运行时校验 + 同一 Schema 即文档发给模型`,

    // 005 while(true) 异步生成器主循环（来源：真实源码 src/query.ts + analysis/01）
    'main-loop': `// while(true) 异步生成器主循环 —— Agent 的心脏
// 来源：src/query.ts queryLoop（真实源码节选，已精简）
export async function* query(
  params: QueryParams,
): AsyncGenerator<StreamEvent | Message | ..., Terminal> {
  let state: State = { messages: params.messages, turnCount: 1, ... }

  while (true) {                              // 无限循环 + continue 管理状态
    const { messages, toolUseContext } = state          // ① 解构当前状态
    yield { type: 'stream_request_start' }              // 通知 UI 新请求开始

    let messagesForQuery = getMessagesAfterCompactBoundary(messages)
    messagesForQuery = await applyToolResultBudget(...)  // ② 上下文预处理管线
    const r = await deps.autocompact(messagesForQuery, ...)

    for await (const message of deps.callModel({ ... })) {  // ③ 流式调 LLM
      if (message.type === 'assistant') assistantMessages.push(message)
      if (hasToolUse(message)) toolUseBlocks.push(...)   // ④ 抽取 tool_use
      yield message
    }
    if (toolUseBlocks.length === 0) {                    // 无工具 -> 终止
      return { reason: 'completed' }
    }
    for await (const update of runTools(toolUseBlocks, canUseTool, ctx)) {
      yield update                                       // ⑤ 过权限 + 执行工具
      toolResults.push(update.message)                   // ⑥ 收集结果
    }
    state = {                                            // ⑦ 整体替换状态
      messages: [...messagesForQuery, ...assistantMessages, ...toolResults],
      turnCount: nextTurnCount,
      transition: { reason: 'next_turn' },
    }
    continue                                             // 回灌结果 -> 下一圈
  }
}`,

    // 006 一个完整 Turn 的生命周期（来源：书 02 章 2.2 节 + query.ts 终止原因）
    'turn-lifecycle': `// 一个完整 Turn 的生命周期 —— queryLoop 内部一轮迭代
// 来源：claude-code-book/02-对话循环.md (2.2) + src/query.ts

// 阶段一：状态初始化（快照语义，一次性解构读取）
const { messages, toolUseContext, turnCount } = state

// 阶段二：上下文预处理（七步压缩管线，从轻量到重量）
applyToolResultBudget()   // ① 工具结果预算：超大结果截断/落盘
snipCompactIfNeeded()     // ② Snip 裁剪过长历史
microcompact()            // ③ Microcompact 缓存友好的轻量压缩
applyCollapsesIfNeeded()  // ④ Context Collapse 折叠冗余消息
assembleSystemPrompt()    // ⑤ 系统提示组装（顺序稳定保缓存）
autocompact()             // ⑥ Autocompact 全量摘要（最后防线）
if (isAtBlockingLimit) return { reason: 'blocking_limit' }  // ⑦ token 阻断

// 阶段三：API 调用（流式接收，文本与 tool_use 可混合）
for await (const ev of callModel(...)) { yield ev }

// 阶段四：工具调用检测与执行（权限 -> 并发分区 -> 流式执行）
if (noToolUse) return { reason: 'completed' }
for await (const u of runTools(...)) { yield u }

// 阶段五：工具结果回填 + 附件注入 -> continue 回到阶段一

// 十种终止原因（细粒度可观测性）：
//  completed / aborted_streaming / aborted_tools / max_turns /
//  blocking_limit / prompt_too_long / model_error /
//  stop_hook_prevented / hook_stopped / image_error`,

    // 007 QueryDeps 依赖注入（来源：真实源码 src/query/deps.ts，几乎全文）
    'query-deps': `// QueryDeps 依赖注入 —— 让核心循环环境无关、可测试
// 来源：src/query/deps.ts（真实源码节选）

// I/O 依赖抽象为接口：把循环里「与外部世界交互」的边界点收拢
// Scope is intentionally narrow (4 deps) to prove the pattern.
export type QueryDeps = {
  // -- model：调用 LLM（流式）
  callModel: typeof queryModelWithStreaming
  // -- compaction：消息压缩
  microcompact: typeof microcompactMessages
  autocompact: typeof autoCompactIfNeeded
  // -- platform：UUID 生成
  uuid: () => string
}

// 生产环境：注入真实 I/O 实现
export function productionDeps(): QueryDeps {
  return {
    callModel: queryModelWithStreaming,   // 真实 API
    microcompact: microcompactMessages,
    autocompact: autoCompactIfNeeded,
    uuid: randomUUID,                      // 真随机 UUID
  }
}

// 主循环中取依赖：未提供则用生产默认值
const deps = params.deps ?? productionDeps()

// 测试 / 多端：传入 mock 依赖，无需 spyOn-per-module
// query({ ...params, deps: { callModel: fakeModel, uuid: () => 'fixed' } })
// 一套循环逻辑无缝跑在 CLI / IDE / SDK / Server 多环境`,

    // 008 State 状态转换模型（来源：真实源码 src/query.ts State 类型与 continue 站点）
    'state-transition': `// State 状态转换模型 —— 不可变 + 整体替换 + 可追溯
// 来源：src/query.ts（真实源码节选）

// 跨迭代的可变循环状态（每次 continue 构造全新对象）
type State = {
  messages: Message[]
  toolUseContext: ToolUseContext
  autoCompactTracking: AutoCompactTrackingState | undefined
  maxOutputTokensRecoveryCount: number
  turnCount: number
  // 上一次为何 continue：让测试无需检查消息内容即可断言恢复路径
  transition: Continue | undefined
}

// Continue（继续循环）与 Terminal（终止）两类信号
type Continue = { reason: 'next_turn' | 'reactive_compact_retry' | ... }
type Terminal = { reason: 'completed' | 'blocking_limit' | ... }

// 正常工具调用后：整体替换为新 State，而非逐字段改
const next: State = {
  messages: [...messagesForQuery, ...assistantMessages, ...toolResults],
  toolUseContext: toolUseContextWithQueryTracking,
  turnCount: nextTurnCount,
  maxOutputTokensRecoveryCount: 0,
  transition: { reason: 'next_turn' },   // 记录「我是怎么来到这里的」
}
state = next
continue                                  // Continue 态 -> 回到循环顶部

// 七条 Continue 恢复路径各自构造独立 State，互不冲突：
//  next_turn / max_output_tokens_recovery / max_output_tokens_escalate /
//  reactive_compact_retry / collapse_drain_retry /
//  stop_hook_blocking / token_budget_continuation
// Terminal 态：return { reason } 结束生成器，交还调用方`,
};
