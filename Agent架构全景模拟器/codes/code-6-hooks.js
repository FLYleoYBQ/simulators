/**
 * 模块六 · 钩子系统 (hooks) —— 参考面板内容（真实源码节选 / 忠实伪代码 / JSON 协议）
 *
 * 结构：window.CODE_DATA.hooks[知识点key]
 * key 必须与 data.js 中 hooks.topics 的键完全一致：
 *   hook-types / lifecycle-events / hook-response / hook-security
 *
 * 内容优先取真实源码节选（标注来源文件），逐行渲染，行号从 1 开始，
 * 供 simulators-6-hooks.js 用 codeHL(n) 点亮对应物理行。
 * 素材来源：claude-code-analysis-main/src/{schemas,types,utils,entrypoints} + claude-code-book 第 8 章。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.hooks = {
    // 001 五种钩子类型与执行模型 —— 来源 src/schemas/hooks.ts + src/utils/hooks.ts
    'hook-types': `// 来源: src/schemas/hooks.ts + src/utils/hooks.ts（已精简）
// 观察者 + 责任链：多钩子监听同一事件，按优先级依次执行，任一可阻断

// 1) 四种可持久化钩子：以 type 字段判别（discriminated union）
type HookCommand =
  | { type: 'command'; command: string; timeout?: number; once?: boolean } // Shell
  | { type: 'prompt';  prompt: string;  model?: string }   // LLM 单步评估
  | { type: 'agent';   prompt: string }                    // LLM 多步验证
  | { type: 'http';    url: string; allowedEnvVars?: string[] }; // HTTP 端点
// 第五种 FunctionHook 仅运行时存在（TS 回调，不可持久化为 JSON）

// 2) 责任链执行：收集匹配钩子 → 按优先级排序 → 依次处理
async function executeHooks(event, input) {
  const matched = await getMatchingHooks(event, input);  // 观察者：多钩子监听
  const chain = sortMatchersByPriority(matched);         // user>project>local>plugin
  for (const hook of chain) {                            // 责任链：逐个处理
    const res = await runSingleHook(hook, input);
    if (res.decision === 'block') {                      // 任一钩子可阻断
      return { outcome: 'blocking', reason: res.reason };// 信号传播被截断，短路
    }
  }
  return { outcome: 'success' };                          // 全链放行，继续正常流程
}
// 核心引擎无需了解扩展逻辑 → 核心系统与用户自定义逻辑彻底解耦`,

    // 002 26 个生命周期事件 —— 来源 src/entrypoints/sdk/coreTypes.ts
    'lifecycle-events': `// 来源: src/entrypoints/sdk/coreTypes.ts —— HOOK_EVENTS 数组（核心生命周期事件）
export const HOOK_EVENTS = [
  'PreToolUse',          // 工具调用：执行前拦截 / 改写输入（可阻断）
  'PostToolUse',         // 工具调用：成功后审计 / 覆写 MCP 输出
  'PostToolUseFailure',  // 工具调用：失败诊断与上报
  'Notification',        // 用户交互：通知集成
  'UserPromptSubmit',    // 用户交互：改写 / 阻止用户消息（可阻断）
  'SessionStart',        // 会话管理：环境初始化（阻断被忽略，优雅降级）
  'SessionEnd',          // 会话管理：清理 / 摘要（超时 1500ms）
  'Stop',                // 会话管理：强制继续 / 质量把关（可阻断）
  'StopFailure',         // 会话管理：API 错误上报（发后即忘）
  'SubagentStart',       // 子代理：启动监控
  'SubagentStop',        // 子代理：结果验证（可阻断）
  'PreCompact',          // 压缩：自定义压缩指令（可阻断）
  'PostCompact',         // 压缩：压缩质量检查
  'PermissionRequest',   // 权限：自动审批（可阻断）
  'PermissionDenied',    // 权限：替代方案建议
  'Setup',               // 初始化：仓库环境准备
  'TeammateIdle',        // 协作：队友空闲提醒
  'TaskCreated',         // 任务：创建
  'TaskCompleted',       // 任务：完成
  'Elicitation',         // MCP 交互：请求用户输入
  'ElicitationResult',   // MCP 交互：输入结果
  'ConfigChange',        // 配置：变更审计（可阻断）
  'WorktreeCreate',      // 环境：工作树创建
  'WorktreeRemove',      // 环境：工作树移除
  'InstructionsLoaded',  // 指令：加载审计（仅可观测）
  'CwdChanged',          // 环境：工作目录变更
  'FileChanged',         // 环境：文件变更
] as const;
// 把一次执行循环想象成流水线：每个工位（事件）都装了传感器，钩子是控制单元`,

    // 003 钩子响应协议 —— 来源 src/types/hooks.ts (syncHookResponseSchema)
    'hook-response': `// 来源: src/types/hooks.ts —— syncHookResponseSchema（钩子 JSON 响应协议，已精简）
// 钩子输出是结构化 JSON，而非纯文本 → 可拦截 / 改写输入 / 注入上下文
const syncHookResponseSchema = z.object({
  continue:       z.boolean().optional(),   // false → 助手停止继续生成
  suppressOutput: z.boolean().optional(),   // 隐藏 stdout 不进 transcript
  stopReason:     z.string().optional(),    // continue=false 时展示的说明
  decision:       z.enum(['approve', 'block']).optional(), // 顶层全局决策
  reason:         z.string().optional(),    // block 的原因（展示给模型）
  systemMessage:  z.string().optional(),    // 展示给用户的告警
  // 事件特定结构化输出：以 hookEventName 判别目标事件
  hookSpecificOutput: z.union([
    z.object({
      hookEventName: z.literal('PreToolUse'),
      permissionDecision: z.enum(['allow', 'deny', 'ask']).optional(),
      permissionDecisionReason: z.string().optional(),
      updatedInput: z.record(z.string(), z.unknown()).optional(),  // 改写工具输入
      additionalContext: z.string().optional(),                    // 注入上下文
    }),
    z.object({
      hookEventName: z.literal('UserPromptSubmit'),
      additionalContext: z.string().optional(),  // 不改原输入，仅附加上下文
    }),
    z.object({
      hookEventName: z.literal('PostToolUse'),
      updatedMCPToolOutput: z.unknown().optional(),  // 覆写 MCP 工具输出
    }),
  ]).optional(),
});
// 聚合结果 outcome：success | blocking | non_blocking_error | cancelled
// 默认放行，显式阻止：无 decision 字段或非法 JSON → 按退出码语义继续`,

    // 004 钩子配置与三层安全 —— 来源 src/utils/hooks.ts (executeHooks 安全门禁)
    'hook-security': `// 来源: src/utils/hooks.ts —— executeHooks 安全门禁（三层纵深防御，已精简）
async function executeHooks(hookInput) {
  // 第 0 层：SDK 简化模式（CLAUDE_CODE_SIMPLE）直接跳过钩子
  if (isEnvTruthy(process.env.CLAUDE_CODE_SIMPLE)) return [];

  // 第 1 层：全局禁用开关（企业策略 disableAllHooks）—— 终极急停
  if (shouldDisableAllHooksIncludingManaged()) {
    logForDebugging("Skipping hooks: 'disableAllHooks' managed setting");
    return [];
  }

  // 第 2 层：工作区信任检查（交互模式下所有钩子都要求工作区已被信任）
  // 防止克隆的第三方仓库 .claude/settings.json 注入恶意钩子（供应链攻击）
  if (shouldSkipHookDueToTrust()) {
    logForDebugging('Skipping hook: workspace trust not accepted');
    return [];
  }

  // 第 3 层：仅托管钩子模式（allowManagedHooksOnly）
  // 屏蔽 user/project/local 配置的钩子，只跑企业管理员部署的托管钩子
  const matched = await getMatchingHooks(hookInput); // 内部按 managedOnly 过滤
  if (matched.length === 0) return [];

  // 进程隔离 + 超时：command 钩子在独立子进程执行，10 秒超时按错误处理（非阻塞）
  return await runHooksInParallel(matched, { timeoutMs: 10_000 });
}

// getMatchingHooks 内部：仅托管模式下剔除非插件钩子（屏蔽项目级钩子）
//   if (managedOnly && 'pluginRoot' in matcher) continue;
// 六层优先级合并：userSettings>projectSettings>localSettings>plugin>builtin>session`
};
