/**
 * 模块五 · 上下文管理 (context) —— 参考面板内容（真实源码节选 / 忠实伪代码）
 *
 * 结构：window.CODE_DATA.context[知识点key]
 * key 必须与 data.js 中 KNOWLEDGE_DATA.context.topics 的键一致。
 * 内容逐行渲染，行号从 1 开始，供 simulators-5-context.js 里 codeHL(n) 点亮对应物理行。
 *
 * 素材来源：
 *   - claude-code-analysis-main/src/utils/context.ts
 *   - claude-code-analysis-main/src/services/compact/autoCompact.ts
 *   - claude-code-analysis-main/src/services/compact/microCompact.ts
 *   - claude-code-analysis-main/src/services/compact/prompt.ts
 *   - claude-code-book/第二部分-核心系统篇/07-上下文管理-Agent的工作记忆.md
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.context = {
    // 001 上下文窗口约束 —— 有效窗口公式（src/utils/context.ts + autoCompact.ts）
    'context-window': `// 来源: src/utils/context.ts + services/compact/autoCompact.ts（真实源码节选）
// 每轮对话都要把完整历史打包重发给模型：
//   系统提示 + 工具定义 + 对话历史 + 工具结果
// 历史只增不减，迟早撞上模型上下文窗口的天花板

// 默认上下文窗口 200k（Claude 3 系默认值）
export const MODEL_CONTEXT_WINDOW_DEFAULT = 200_000

// 预留给 Summary 的最大输出 token（压缩摘要输出 p99.99 ≈ 17,387）
const MAX_OUTPUT_TOKENS_FOR_SUMMARY = 20_000

// 有效窗口 = 总窗口 − 系统提示 − 工具定义 − 输出预留
export function getEffectiveContextWindowSize(model) {
  // 预留空间 = min(模型最大输出, 20_000)
  const reservedForSummary = Math.min(
    getMaxOutputTokensForModel(model),
    MAX_OUTPUT_TOKENS_FOR_SUMMARY,
  )
  let contextWindow = getContextWindowForModel(model)
  // 划走输出预留，剩下的才是对话可承载量
  return contextWindow - reservedForSummary
}

// 例：窗口 200,000，最大输出 16,384
//   预留   = min(16384, 20000) = 16,384
//   有效窗口 = 200000 − 16384  = 183,616 token`,

    // 002 四级渐进压缩 —— Snip→MicroCompact→Collapse→AutoCompact（书 7.2 + 源码）
    'four-level-compaction': `// 来源: 书第7章 7.2 + microCompact.ts + autoCompact.ts
// 四级渐进压缩：成本从低到高，前一级不够才激活下一级

// —— Level 1: Snip（裁剪）无 LLM，标记清除，成本≈0 ——
const CLEARED = '[Old tool result content cleared]'
function snip(toolResults) {              // 把旧工具结果替换为标记
  return replaceWithMarker(toolResults)   // 保留消息链，仅释放 token
}

// —— Level 2: MicroCompact（微压缩）无 LLM，时间触发 ——
function maybeTimeBasedMicrocompact(messages, cfg) {
  const gap = now - lastAssistantTime     // 距上次助手消息的间隔
  if (gap < cfg.gapThresholdMinutes) return null // 缓存仍热，跳过
  const keepRecent = Math.max(1, cfg.keepRecent) // 至少保留最近 1 个
  clearOldToolResults(messages, keepRecent)      // 其余清成标记
}

// —— Level 3: Collapse（折叠）部分 LLM，主动重构 ——
// 90% 利用率开始 commit 压缩，95% 阻止新 spawn
// 抑制 autocompact（两者在 93% 临界点会竞争）

// —— Level 4: AutoCompact（全量摘要）完整 LLM，最贵兜底 ——
export const AUTOCOMPACT_BUFFER_TOKENS = 13_000
function shouldAutoCompact(messages, model) {
  const tokens = tokenCountWithEstimation(messages)
  const threshold = getEffectiveWindow(model) - AUTOCOMPACT_BUFFER_TOKENS
  return tokens >= threshold              // 超阈值 → 调 LLM 生成摘要
}`,

    // 003 压缩提示工程 —— 双阶段输出 + 9 章节约束（src/services/compact/prompt.ts）
    'compaction-prompt': `// 来源: src/services/compact/prompt.ts（真实源码节选，已精简）
// 压缩质量取决于提示设计：双阶段输出 + 严格格式约束

// ① 防工具调用前导（压缩跑在受限 forked agent，最多 1 轮）
const NO_TOOLS_PREAMBLE =
  "CRITICAL: Respond with TEXT ONLY. Do NOT call any tools." +
  "Tool calls will be REJECTED and waste your only turn."

// ② 要求模型输出两个 XML 块
// <analysis> 思维草稿本 —— 组织思路，最终被丢弃（不进上下文）
// <summary>  正式摘要   —— 含结构化 9 个章节，保留进新上下文

// summary 的 9 个章节（BASE_COMPACT_PROMPT）：
//   1. Primary Request and Intent  用户的显式请求与意图
//   2. Key Technical Concepts      关键技术概念
//   3. Files and Code Sections     涉及的文件与代码片段
//   4. Errors and fixes            遇到的错误及修复
//   5. Problem Solving             已解决/进行中的问题
//   6. All user messages           所有非工具结果的用户消息
//   7. Pending Tasks               待办任务
//   8. Current Work                当前正在做的工作
//   9. Optional Next Step          下一步（须与最近请求一致）

// ③ 后处理：丢弃 analysis，提取 summary
function formatCompactSummary(raw) {
  raw = stripBlock(raw, "analysis")        // 丢弃思考草稿，省 token
  const sum = extractBlock(raw, "summary") // 提取正式摘要
  return sum ? "Summary: " + sum.trim() : raw // 仅摘要进上下文
}`,

    // 004 令牌预算追踪 —— 多档阈值预警（autoCompact.ts calculateTokenWarningState）
    'token-budget': `// 来源: autoCompact.ts calculateTokenWarningState（真实源码节选）
// 主动预算追踪：多档阈值，逼近时预警并触发对应级别压缩

export const AUTOCOMPACT_BUFFER_TOKENS       = 13_000 // 压缩触发缓冲
export const WARNING_THRESHOLD_BUFFER_TOKENS = 20_000 // 警告缓冲
export const ERROR_THRESHOLD_BUFFER_TOKENS   = 20_000 // 错误缓冲
export const MANUAL_COMPACT_BUFFER_TOKENS    = 3_000  // 阻塞缓冲

function calculateTokenWarningState(tokenUsage, model) {
  const threshold = getAutoCompactThreshold(model)
  // 剩余空间百分比（展示给用户）
  const percentLeft = Math.max(0,
    Math.round(((threshold - tokenUsage) / threshold) * 100))

  const warningThreshold = threshold - WARNING_THRESHOLD_BUFFER_TOKENS
  const errorThreshold   = threshold - ERROR_THRESHOLD_BUFFER_TOKENS
  const blockingLimit    = effectiveWindow - MANUAL_COMPACT_BUFFER_TOKENS

  return {
    percentLeft,
    isAboveWarningThreshold:     tokenUsage >= warningThreshold, // 黄
    isAboveErrorThreshold:       tokenUsage >= errorThreshold,   // 红
    isAboveAutoCompactThreshold: tokenUsage >= threshold,        // 压缩
    isAtBlockingLimit:           tokenUsage >= blockingLimit,    // 阻塞
  }
}

// 区间：≤85% 安全 | 85-90% 警告 | 90-95% 自动压缩 | 95-100% 阻塞`,

    // 005 压缩断路器 —— consecutiveFailures 达 3 跳闸（autoCompact.ts autoCompactIfNeeded）
    'circuit-breaker': `// 来源: autoCompact.ts autoCompactIfNeeded（真实源码节选）
// 断路器：连续压缩失败达阈值就停发，避免出错-重试死循环

// BQ 2026-03-10: 1,279 个会话曾出现 50+ 次连续失败（最高 3,272）
// 每天全网浪费约 250K 次注定失败的 API 调用
const MAX_CONSECUTIVE_AUTOCOMPACT_FAILURES = 3

// AutoCompactTrackingState: { consecutiveFailures } 连续失败次数，成功清零
async function autoCompactIfNeeded(messages, ctx, tracking) {
  // 熔断：已达阈值就直接跳过，不再尝试
  if (tracking?.consecutiveFailures !== undefined &&
      tracking.consecutiveFailures >= MAX_CONSECUTIVE_AUTOCOMPACT_FAILURES) {
    return { wasCompacted: false }   // 断开，退出循环
  }

  try {
    const result = await compactConversation(messages, ctx)
    // 成功 → 失败计数清零
    return { wasCompacted: true, consecutiveFailures: 0 }
  } catch (error) {
    // 失败 → 计数 +1，向上层传递触发熔断
    const next = (tracking?.consecutiveFailures ?? 0) + 1
    return { wasCompacted: false, consecutiveFailures: next }
  }
}`
};
