/**
 * 模块三 · 权限管线 (permission) —— 参考面板内容（真实源码节选 / 忠实伪代码）
 *
 * 结构：window.CODE_DATA.permission[知识点key]
 * key 必须与 data.js 中 permission.topics 的键完全一致：
 *   four-stage-pipeline / permission-context / permission-modes / bash-classifier
 *
 * 内容优先取真实源码节选（标注来源文件），逐行渲染，行号从 1 开始，
 * 供 simulators-3-permission.js 用 codeHL(n) 点亮对应物理行。
 * 素材来源：claude-code-analysis-main/src/utils/permissions + analysis/02 + claude-code-book 第 4 章。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.permission = {
    // 001 四阶段权限管线 —— 来源 src/utils/permissions/permissions.ts
    'four-stage-pipeline': `// 来源: src/utils/permissions/permissions.ts
// hasPermissionsToUseToolInner —— 四阶段权限管线（已精简）
async function hasPermissionsToUseToolInner(tool, input, context) {
  const ctx = context.getAppState().toolPermissionContext;

  // 闸门一/2a：工具级 deny 规则（最高优先级，不可覆盖）
  const denyRule = getDenyRuleForTool(ctx, tool);
  if (denyRule) {
    return { behavior: 'deny', decisionReason: { type: 'rule', rule: denyRule } };
  }

  // 闸门二/1b：工具级 ask 规则（强制弹确认，沙箱命令可豁免）
  const askRule = getAskRuleForTool(ctx, tool);
  if (askRule) {
    return { behavior: 'ask', decisionReason: { type: 'rule', rule: askRule } };
  }

  // 闸门三/1c：checkPermissions —— 工具自身的上下文评估
  let toolResult = { behavior: 'passthrough' };     // 默认交给后续阶段
  try {
    const parsed = tool.inputSchema.parse(input);   // 闸门零：Zod 输入校验
    toolResult = await tool.checkPermissions(parsed, context);
  } catch (e) {
    logError(e);                                    // 校验失败 -> 优雅降级
  }
  if (toolResult.behavior === 'deny') return toolResult;  // 1d 短路拒绝

  // 1f：内容级 ask 规则优先于 bypass（如 Bash(npm publish:*)）
  if (toolResult.behavior === 'ask' &&
      toolResult.decisionReason?.type === 'rule') {
    return toolResult;
  }

  // 闸门四/2a：bypass 模式放行（deny 与 safetyCheck 仍然生效）
  if (ctx.mode === 'bypassPermissions') {
    return { behavior: 'allow', updatedInput: input };
  }
  return toolResult;   // passthrough -> 最终由交互式提示转为 ask
}`,

    // 002 PermissionContext 与 ResolveOnce —— 来源 src/hooks/toolPermission/PermissionContext.ts
    'permission-context': `// 来源: src/hooks/toolPermission/PermissionContext.ts
// ToolPermissionContext（不可变快照）+ ResolveOnce「单程机票」

// 权限上下文：所有字段 readonly，每次更新产生新对象
type ToolPermissionContext = {
  readonly mode: PermissionMode;            // 当前权限模式
  readonly alwaysAllowRules: RulesBySource; // allow 规则（按来源索引）
  readonly alwaysDenyRules: RulesBySource;  // deny 规则
  readonly alwaysAskRules: RulesBySource;   // ask 规则
  readonly isBypassPermissionsModeAvailable: boolean;
};

// 决策来源：信任等级 hook > user > classifier
type PermissionApprovalSource =
  | { type: 'hook'; permanent?: boolean }
  | { type: 'user'; permanent: boolean }
  | { type: 'classifier' };

// ResolveOnce：用户点击与分类器返回竞争，claim() 先到先得
function createResolveOnce(resolve) {
  let claimed = false;        // 「已兑换」标志，无锁互斥
  let delivered = false;
  return {
    resolve(value) {
      if (delivered) return;  // 只兑现一次
      delivered = true;
      claimed = true;
      resolve(value);
    },
    isResolved() {
      return claimed;
    },
    claim() {                 // 原子 check-and-mark
      if (claimed) return false;  // 已被他人占用 -> 抢票失败
      claimed = true;
      return true;            // 抢到单程机票 -> 独占决策权
    },
  };
}`,

    // 003 五种权限模式谱系 —— 来源 src/utils/permissions/PermissionMode.ts
    'permission-modes': `// 来源: src/utils/permissions/PermissionMode.ts
// 五种权限模式谱系：从严到宽 + 内部模式信息隐藏

const PERMISSION_MODE_CONFIG = {
  // 1 default：最严，每次工具调用都要用户确认
  default:           { title: 'Default',            color: 'text',       external: 'default' },
  // 2 plan：只读为主，写入工具(Edit/Write)被 deny
  plan:              { title: 'Plan Mode',          color: 'planMode',   external: 'plan' },
  // 3 acceptEdits：自动批准文件编辑，命令仍需确认
  acceptEdits:       { title: 'Accept edits',       color: 'autoAccept', external: 'acceptEdits' },
  // 4 auto：AI 分类器自动审批（ant-only，对外伪装成 default）
  auto:              { title: 'Auto mode',          color: 'warning',    external: 'default' },
  // 5 bypassPermissions：最宽，除 deny 与 safetyCheck 外全放行
  bypassPermissions: { title: 'Bypass Permissions', color: 'error',      external: 'bypassPermissions' },
};

// 内部模式（auto / bubble）不对外暴露 —— 信息隐藏原则
function isExternalPermissionMode(mode) {
  if (process.env.USER_TYPE !== 'ant') return true;
  return mode !== 'auto' && mode !== 'bubble';
}

// bubble（内部模式）：子智能体权限冒泡回主体，边界不超过主体
function toExternalPermissionMode(mode) {
  const config = PERMISSION_MODE_CONFIG[mode] ?? PERMISSION_MODE_CONFIG.default;
  return config.external;
}`,

    // 004 Bash 规则匹配与推测分类器 —— 来源 shellRuleMatching.ts + bashPermissions.ts
    'bash-classifier': `// 来源: src/utils/permissions/shellRuleMatching.ts
//      + src/tools/BashTool/bashPermissions.ts（已精简）
// Bash 规则前缀匹配 与 推测性分类器 Promise.race 赛跑

// 1) 解析规则：先 :* 前缀，再通配符，最后精确（从宽到窄）
function parseShellPermissionRule(rule) {
  const prefix = permissionRuleExtractPrefix(rule);  // "npm:*" -> "npm"
  if (prefix !== null) {
    return { type: 'prefix', prefix };               // Bash(npm:*)
  }
  if (hasWildcards(rule)) {
    return { type: 'wildcard', pattern: rule };       // Bash(git commit *)
  }
  return { type: 'exact', command: rule };            // Bash(npm test)
}

// 2) 投机性分类器：与 2 秒定时器赛跑，谁先出结果用谁
async function awaitClassifierAutoApproval(check, signal) {
  const classify = classifyBashCommand(check.command, check.cwd, signal);
  const timeout = new Promise(resolve =>
    setTimeout(() => resolve({ matches: false }), 2000));  // 2s 甜蜜点

  const result = await Promise.race([classify, timeout]);

  // 仅高置信度匹配才自动放行，否则回退到交互式提示
  if (result.matches && result.confidence === 'high') {
    return { type: 'classifier', classifier: 'bash_allow',
             reason: 'Allowed: ' + result.matchedDescription };
  }
  return undefined;   // 超时或低置信 -> 让用户在终端手动确认
}`
};
