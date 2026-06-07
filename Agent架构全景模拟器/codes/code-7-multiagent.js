/**
 * 模块七 · 子智能体与协调 (multiagent) —— 参考面板内容（真实源码节选 / 忠实伪代码）
 *
 * 结构：window.CODE_DATA.multiagent[知识点key]
 * key 必须与 data.js 中 multiagent.topics 的键完全一致：
 *   agent-tool / builtin-agents / fork-mode / agent-isolation /
 *   coordinator-arch / worker-allocation / coordinator-vs-fork
 *
 * 内容优先取真实源码节选（标注来源文件），逐行渲染，行号从 1 开始，
 * 供 simulators-7-multiagent.js 用 codeHL(n) 点亮对应物理行（行号不越界）。
 * 素材来源：claude-code-analysis-main/src/tools/AgentTool + src/coordinator
 *           + src/constants/tools.ts + claude-code-book 第 9、10 章。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.multiagent = {
    // 001 AgentTool 架构 —— 来源 src/tools/AgentTool/AgentTool.tsx + agentToolUtils.ts
    'agent-tool': `// 来源: src/tools/AgentTool/AgentTool.tsx（真实源码节选，已精简）
// AgentTool —— 父 Agent「调用另一个 Agent」，子任务结果摘要回灌父级

// 输入 schema：描述 + 任务 prompt + 子智能体类型 + 后台开关
const baseInputSchema = z.object({
  description: z.string(),                 // 3-5 词任务摘要
  prompt: z.string(),                      // 交给子 Agent 的完整任务
  subagent_type: z.string().optional(),    // 选哪种内置/自定义 Agent
  run_in_background: z.boolean().optional(),
});

// call()：路由 -> 组装工具池 -> 跑子 Agent -> 收集结果
async function call(input, toolUseContext) {
  const agentDef = resolveAgent(input.subagent_type);   // 默认 general-purpose
  const tools = assembleToolPool(agentDef, toolUseContext);
  const agentId = createAgentId();

  // 子 Agent 复用 query() 主循环，独立跑完整个生命周期
  const agentMessages = [];
  for await (const m of runAgent({ agentDef, tools, prompt: input.prompt })) {
    agentMessages.push(m);
  }
  // 把子 Agent 结果摘要回灌父级，父级据此继续编排
  return finalizeAgentTool(agentMessages, agentId);
}

// finalizeAgentTool：只取最后一条 assistant 文本作为「摘要」
function finalizeAgentTool(messages, agentId) {
  const last = getLastAssistantMessage(messages);
  const content = last.message.content.filter(b => b.type === 'text');
  return { agentId, content, totalToolUseCount: countToolUses(messages) };
}`,

    // 002 四种内置 Agent —— 来源 src/tools/AgentTool/builtInAgents.ts
    'builtin-agents': `// 来源: src/tools/AgentTool/builtInAgents.ts（真实源码节选，已精简）
// getBuiltInAgents —— 返回当前环境可用的内置智能体列表

export function getBuiltInAgents() {
  // Coordinator 模式下改用 worker 智能体（懒加载避免循环依赖）
  if (isCoordinatorMode()) {
    return require('../../coordinator/workerAgent.js').getCoordinatorAgents();
  }

  const agents = [GENERAL_PURPOSE_AGENT];        // ③ 执行：全工具 tools:['*']

  // ① 探索 + ② 规划：只读搜索 / 架构规划（受 feature gate 控制）
  if (areExplorePlanAgentsEnabled()) {
    agents.push(EXPLORE_AGENT, PLAN_AGENT);
  }

  // ④ 验证：对抗性验证 Agent，红色 UI、后台运行、禁改文件
  if (feature('VERIFICATION_AGENT')) {
    agents.push(VERIFICATION_AGENT);
  }
  return agents;
}

// 四种工作模式各为特定领域专家：
// Explore      —— 只读探索：haiku 模型 + omitClaudeMd，禁 Edit/Write
// Plan         —— 结构化规划：复用 Explore 工具集，输出「关键文件」清单
// General      —— 万能执行：tools:['*']，默认信任、边界后移
// Verification —— 对抗性验证：color:'red'、background:true，专挖最后 20% 的坑`,

    // 003 Fork 缓存安全并行 —— 来源 src/tools/AgentTool/forkSubagent.ts
    'fork-mode': `// 来源: src/tools/AgentTool/forkSubagent.ts（真实源码节选，已精简）
// Fork 模式：父上下文「字节级复制」给多个并行子 agent，命中 prompt cache

// 合成 Fork 智能体定义：不在注册表里，省略 subagent_type 时触发
export const FORK_AGENT = {
  agentType: 'fork',
  tools: ['*'],              // useExactTools：直接拿父工具池，保证字节一致
  model: 'inherit',          // 同模型才能复用父缓存
  permissionMode: 'bubble',  // 权限提示冒泡回父终端
  getSystemPrompt: () => '', // 不重建！改用父已渲染的 systemPrompt 字节
};

// buildForkedMessages：构造所有 Fork 子 agent 字节一致的请求前缀
function buildForkedMessages(directive, assistantMessage) {
  const toolUseBlocks = assistantMessage.message.content
    .filter(b => b.type === 'tool_use');

  // 每个 tool_use 配一个「统一占位符」结果 —— 所有子 agent 完全相同
  const toolResults = toolUseBlocks.map(b => ({
    type: 'tool_result', tool_use_id: b.id,
    content: [{ type: 'text', text: 'Fork started — processing in background' }],
  }));

  // 结果：[...历史, assistant(全部 tool_use), user(占位结果..., 指令)]
  // 只有最后的 directive 文本不同 -> 最大化缓存命中面积
  return [assistantMessage, createUserMessage({
    content: [...toolResults, { type: 'text', text: buildChildMessage(directive) }],
  })];
}

// 递归 Fork 防护：扫描历史里的 fork 边界标签，已是 fork 子进程则拒绝再 fork
function isInForkChild(messages) {
  // querySource 为主防线（不受压缩影响），消息扫描为后备
  return messages.some(m => m.type === 'user' && hasTag(m, FORK_BOILERPLATE_TAG));
}`,

    // 004 子智能体工具隔离 —— 来源 src/constants/tools.ts + agentToolUtils.ts
    'agent-isolation': `// 来源: src/constants/tools.ts + AgentTool/agentToolUtils.ts（真实源码节选）
// 全局禁止列表 + 三层工具过滤，裁剪子 Agent 能力边界

// 全局禁止列表：所有子 Agent 都不能用这些工具
export const ALL_AGENT_DISALLOWED_TOOLS = new Set([
  TASK_OUTPUT_TOOL_NAME,        // 防递归取输出
  EXIT_PLAN_MODE_TOOL_NAME,     // Plan mode 仅主线程
  ENTER_PLAN_MODE_TOOL_NAME,
  AGENT_TOOL_NAME,              // 关键：禁止子 Agent 再递归创建 Agent
  ASK_USER_QUESTION_TOOL_NAME,  // 子 Agent 不能向用户提问
  TASK_STOP_TOOL_NAME,          // 需主线程任务状态
]);

// 异步（后台）Agent 白名单：进一步收窄到核心工具
export const ASYNC_AGENT_ALLOWED_TOOLS = new Set([
  FILE_READ_TOOL_NAME, GREP_TOOL_NAME, GLOB_TOOL_NAME,
  FILE_EDIT_TOOL_NAME, FILE_WRITE_TOOL_NAME, WEB_SEARCH_TOOL_NAME, /* ... */
]);

// filterToolsForAgent：最终仲裁者 —— 三层过滤
function filterToolsForAgent({ tools, isAsync }) {
  return tools.filter(tool => {
    if (tool.name.startsWith('mcp__')) return true;              // 1. MCP 始终可用
    if (ALL_AGENT_DISALLOWED_TOOLS.has(tool.name)) return false; // 2. 全局禁止排除
    if (isAsync && !ASYNC_AGENT_ALLOWED_TOOLS.has(tool.name)) {  // 3. 异步走白名单
      return false;
    }
    return true;
  });
}`,

    // 005 Coordinator 协调器架构 —— 来源 src/coordinator/coordinatorMode.ts
    'coordinator-arch': `// 来源: src/coordinator/coordinatorMode.ts（真实源码节选，已精简）
// Coordinator：只编排不执行，双重门控 + 派发 Worker 并行领任务回报

// 双重门控：编译期 feature gate + 运行期环境变量
export function isCoordinatorMode() {
  if (feature('COORDINATOR_MODE')) {                 // ① 编译时是否含此功能
    return isEnvTruthy(process.env.CLAUDE_CODE_COORDINATOR_MODE); // ② 运行时显式启用
  }
  return false;
}

// 协调器只有 4 个编排工具，没有 Read/Write/Edit/Bash 等执行工具
const COORDINATOR_MODE_ALLOWED_TOOLS = new Set([
  AGENT_TOOL_NAME,            // 生成 Worker 并派任务
  TASK_STOP_TOOL_NAME,        // 停止跑偏的 Worker
  SEND_MESSAGE_TOOL_NAME,     // 向 Worker 发后续消息
  SYNTHETIC_OUTPUT_TOOL_NAME, // 结构化输出
]);

// 系统提示把主线程身份重写为「编排者」
function getCoordinatorSystemPrompt() {
  return \`You are Claude Code, an AI assistant that orchestrates
software engineering tasks across multiple workers.
  - 直接回答简单问题，复杂任务委派给 Worker
  - 不要用一个 Worker 去检查另一个 Worker
  - 并行 fan out 独立 Worker；写操作按文件集串行
  - Worker 结果是内部信号，用 <task-notification> 回流，不是对话方\`;
}

// 四阶段工作流：Research(并行) -> Synthesis(协调器) -> Implementation -> Verification`,

    // 006 工作器工具分配与寻址 —— 来源 coordinatorMode.ts + SendMessageTool
    'worker-allocation': `// 来源: src/coordinator/coordinatorMode.ts + SendMessageTool（真实源码节选）
// Worker 工具集 + 四种寻址 + mailbox/Scratchpad 协作空间

// 内部工具集：Worker「不该看到」的协调器专属工具
const INTERNAL_WORKER_TOOLS = new Set([
  TEAM_CREATE_TOOL_NAME, TEAM_DELETE_TOOL_NAME,
  SEND_MESSAGE_TOOL_NAME, SYNTHETIC_OUTPUT_TOOL_NAME,
]);

// 按模式返回 Worker 可用工具：Simple 只 3 个，Full 给全白名单
function getCoordinatorUserContext(mcpClients, scratchpadDir) {
  const workerTools = isEnvTruthy(process.env.CLAUDE_CODE_SIMPLE)
    ? [BASH, READ, EDIT].sort().join(', ')                  // Simple 模式
    : [...ASYNC_AGENT_ALLOWED_TOOLS]                         // Full 模式
        .filter(n => !INTERNAL_WORKER_TOOLS.has(n)).sort().join(', ');

  let content = \`Workers have access to: \${workerTools}\`;
  // Scratchpad：免权限提示的跨 Worker 共享目录，存放持久中间产物
  if (scratchpadDir) {
    content += \`\\nScratchpad: \${scratchpadDir} — durable cross-worker knowledge\`;
  }
  return { workerToolsContext: content };
}

// SendMessage 四种寻址：点对点 / 广播 / 跨进程 / 跨会话
//   to: "researcher"        -> 点对点：发给指定 Worker
//   to: "*"                 -> 广播：发给全体 Worker（线性开销，慎用）
//   to: "uds:/path.sock"    -> 同机另一个 CLI 会话（ListPeers 发现）
//   to: "bridge:session_.." -> 跨机远程会话（Remote Control）
// mailbox：每个 Worker 一个 inbox 文件，带锁文件防并发写冲突`,

    // 007 Coordinator vs Fork 对比 —— 来源 forkSubagent.ts + book 第10章
    'coordinator-vs-fork': `// 来源: src/tools/AgentTool/forkSubagent.ts + 第10章（对比与故障恢复）
// Fork(同质并行) vs Coordinator(异质编排)，含 Worker 失败恢复

// ① 模式互斥：Coordinator 激活时 Fork 被自动禁用
function isForkSubagentEnabled() {
  if (!feature('FORK_SUBAGENT')) return false;
  if (isCoordinatorMode()) return false;   // 协调器已有自己的委派模型
  if (getIsNonInteractiveSession()) return false;
  return true;
}

// ② 两种模式核心区别
// 维度   | Fork 模式            | Coordinator 模式
// 架构   | 去中心化对等并行     | 中心化协调者-工作者
// 上下文 | 继承完整父上下文     | Worker 只看到分配的任务
// 通信   | 无直接通信、各自独立 | 协调器中转 + Scratchpad 共享
// 缓存   | 字节级共享、命中缓存 | 不共享缓存前缀
// 适用   | 独立并行调查/搜索    | 需协调的多步骤长流程

// ③ Worker 失败的故障恢复策略（依据 <task-notification> status）
function onWorkerFailure(notification) {
  switch (classify(notification.status)) {
    case 'retryable':                            // 测试失败/构建错误
      return sendMessage(notification.taskId, '带完整错误上下文继续修正');
    case 'needs-adjust':                         // maxTurns 耗尽/部分完成
      return spawnFresh('用已完成的 80% 编写规格，标注待补充区域');
    case 'fatal':
      return reportToUser('致命错误，标记整个任务失败');
  }
}`
};
