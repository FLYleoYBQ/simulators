/**
 * 模块四 · 配置与记忆 (config) —— 参考面板内容（真实源码节选 / 忠实伪代码）
 *
 * 结构：window.CODE_DATA.config[知识点key]
 * key 必须与 data.js 中 config.topics 的键完全一致：
 *   config-layers / supply-chain-defense / feature-flags / state-store /
 *   memory-types / memory-format / memory-extraction / cache-aware-memory
 *
 * 内容优先取真实源码节选（标注来源文件），逐行渲染，行号从 1 开始，
 * 供 simulators-4-config.js 用 codeHL(n) 点亮对应物理行（不越界）。
 * 素材来源：
 *   src/utils/settings/constants.ts、src/utils/settings/pluginOnlyPolicy.ts、
 *   src/state/store.ts、src/memdir/memdir.ts、src/memdir/memoryTypes.ts、
 *   src/services/extractMemories/extractMemories.ts、src/utils/forkedAgent.ts、
 *   claude-code-book 第 5/6 章、analysis/04a-Agent Memory 机制是怎么做的.md
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.config = {
    // 001 六层配置优先级链 —— 来源 src/utils/settings/constants.ts
    'config-layers': `// 来源: src/utils/settings/constants.ts —— SETTING_SOURCES
// 六层配置源：顺序即优先级，后加载者覆盖前者（pluginSettings 为隐藏基底）
export const SETTING_SOURCES = [
  'userSettings',     // ① 用户全局 ~/.claude/settings.json
  'projectSettings',  // ② 项目共享 .claude/settings.json（入 Git）
  'localSettings',    // ③ 项目本地 settings.local.json（gitignore）
  'flagSettings',     // ④ CLI --settings 一次性覆盖
  'policySettings',   // ⑤ 企业策略 managed-settings.json（最高）
] as const;

// loadSettingsFromDisk(): 从低到高逐层深度合并，后者覆盖前者
function mergeAllSettings() {
  let merged = loadPluginSettings();        // 最低层基底
  for (const src of SETTING_SOURCES) {       // 依次叠加 5 层
    const layer = loadSettingsForSource(src);
    merged = mergeWith(merged, layer, settingsMergeCustomizer);
  }
  return merged;   // 同名标量：高优先级层最终生效
}

// settingsMergeCustomizer —— 三类字段三种合并策略
function settingsMergeCustomizer(base, incoming) {
  if (Array.isArray(base)) return uniq([...base, ...incoming]); // 数组拼接去重
  return undefined;  // 对象深度合并 / 标量直接覆盖
}`,

    // 002 安全边界与供应链防御 —— 来源 pluginOnlyPolicy.ts + hooksSnapshot.ts
    'supply-chain-defense': `// 来源: src/utils/settings/pluginOnlyPolicy.ts + 钩子快照模块
// 风险：projectSettings 随 Git 提交，克隆恶意仓库即被注入 hooks/配置
// 防御核心 —— 在所有安全敏感检查中系统性排除 projectSettings

// 仅托管 hooks：开启后只信任 policySettings 里的 hooks
function shouldAllowManagedHooksOnly() {
  return getSettingsForSource('policySettings')
    ?.allowManagedHooksOnly === true;
}

// 危险模式确认对话：有意排除 projectSettings（RCE 风险）
function skipDangerousModePermissionPrompt() {
  // projectSettings is intentionally excluded —
  // a malicious project could otherwise auto-bypass the dialog
  const trusted = ['userSettings', 'localSettings',
                   'flagSettings', 'policySettings'];
  return trusted.some(src => readFlag(src, 'skipDangerous'));
}

// pluginOnlyPolicy: 可锁定 skills/agents/hooks/mcp 四个定制面
function isRestrictedToPluginOnly(surface) {
  const policy = getPolicy('strictPluginOnlyCustomization');
  if (policy === true) return true;            // 锁全部
  return Array.isArray(policy) && policy.includes(surface);
}

// 被锁定时仅信任：plugin / policySettings / built-in
// 用户级(~/.claude) 与 项目级(.claude) 定制全部阻断`,

    // 003 功能开关系统 —— 来源 feature() + GrowthBook（书 §5.3）
    'feature-flags': `// 来源: 全局 feature() 函数 + GrowthBook 实验框架（书 §5.3）
// 双层功能开关：编译时死代码消除 vs 运行时灰度

// ① 编译时开关 —— bundler 在 false 时彻底删除该分支
if (feature('EXTRACT_MEMORIES')) {
  enableBackgroundMemoryExtraction();   // 未启用时此代码不存在于产物
}

// 主要编译时标志（未启用 = 包体积为零、无运行时开销）
const COMPILE_FLAGS = {
  KAIROS:                'Assistant 长驻会话模式',
  EXTRACT_MEMORIES:      '后台记忆提取',
  TRANSCRIPT_CLASSIFIER: '自动模式分类器',
  DAEMON:                '后台守护进程',
};

// ② 运行时开关 —— GrowthBook，无需重新部署即可灰度
// 函数名直白声明语义：值来自缓存、可能已过时
function getFeatureValue_CACHED_MAY_BE_STALE(name, defaultValue) {
  const config = growthbookCache.read();   // 同步读缓存，不阻塞启动
  return config?.[name] ?? defaultValue;
}

// 随机动物名实验标志，避免语义偏见、不与 feature() 冲突
getFeatureValue_CACHED_MAY_BE_STALE('tengu_bramble_lintel', 1);`,

    // 004 状态管理 store —— 来源 src/state/store.ts（真实源码，仅 34 行）
    'state-store': `// 来源: src/state/store.ts —— 极简不可变 Store（灵感来自 Zustand）
type Listener = () => void;
type OnChange<T> = (args: { newState: T; oldState: T }) => void;

export type Store<T> = {
  getState: () => T;
  setState: (updater: (prev: T) => T) => void;   // 接收 (prev)=>next 函数
  subscribe: (listener: Listener) => () => void;  // 返回取消订阅的清理函数
};

export function createStore<T>(initialState: T, onChange?: OnChange<T>): Store<T> {
  let state = initialState;
  const listeners = new Set<Listener>();          // Set 自动去重

  return {
    getState: () => state,

    setState: (updater) => {
      const prev = state;
      const next = updater(prev);                 // 调用者返回全新对象
      if (Object.is(next, prev)) return;          // 引用相等 → 不通知
      state = next;
      onChange?.({ newState: next, oldState: prev });
      for (const listener of listeners) listener(); // 通知所有订阅者
    },

    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);     // cleanup 模式
    },
  };
}`,

    // 005 四种记忆类型分类学 —— 来源 src/memdir/memoryTypes.ts
    'memory-types': `// 来源: src/memdir/memoryTypes.ts —— 闭合四类型分类系统
// 核心原则：只保存「无法从当前项目状态推导」的信息
export const MEMORY_TYPES = ['user', 'feedback', 'project', 'reference'] as const;
type MemoryType = (typeof MEMORY_TYPES)[number];   // 严格校验，闭合枚举

// 四种类型的语义（来自 buildMemoryLines 的 TYPES_SECTION）
const TYPES = {
  user:      '用户画像 —— 角色/目标/知识背景',
  feedback:  '反馈指导 —— 纠正与确认过的做法（含 Why）',
  project:   '项目状态 —— 决策/截止日期/进行中的工作',
  reference: '外部引用 —— Linear/Grafana/Slack 等指针',
};

// 明确排除（WHAT_NOT_TO_SAVE）—— 这些都可实时重新获取
const WHAT_NOT_TO_SAVE = [
  '代码模式 / 架构 / 文件路径  → 阅读代码可得',
  'Git 历史                   → git log / git blame 是权威',
  '调试解决方案                → 已在代码与 commit message 中',
  '临时任务细节                → 仅属当前对话的工作记忆',
];

// 工作记忆(上下文窗口) vs 长期记忆(memdir) 分层
function shouldSave(info) {
  if (isDerivableFromCode(info)) return false;  // 可推导 → 不存
  return MEMORY_TYPES.includes(classify(info)); // 必须落入四类之一
}`,

    // 006 记忆文件格式 —— 来源 src/memdir/memdir.ts
    'memory-format': `// 来源: src/memdir/memdir.ts —— 文件化记忆 + MEMORY.md 索引
export const ENTRYPOINT_NAME = 'MEMORY.md';
export const MAX_ENTRYPOINT_LINES = 200;
export const MAX_ENTRYPOINT_BYTES = 25_000;

// 每条记忆是独立 Markdown 文件，带 YAML frontmatter：
// ---
// name: pre-commit-lint
// description: 提交前必须运行 npm run lint（一行相关性描述）
// type: feedback        # 必须是四种类型之一（严格校验）
// ---

// 双步保存法（buildMemoryLines 注入到系统提示）
// Step 1: 写记忆正文到独立文件，如 feedback_testing.md
// Step 2: 在 MEMORY.md 追加一行索引：- [Title](file.md) — 一行钩子

// 双重容量保护：先按行截断，再按字节截断
function truncateEntrypointContent(content) {
  const lines = splitLines(content);
  const wasLineTruncated = lines.length > MAX_ENTRYPOINT_LINES;
  let out = wasLineTruncated
    ? joinLines(lines.slice(0, MAX_ENTRYPOINT_LINES))   // ① 行上限
    : content;
  if (out.length > MAX_ENTRYPOINT_BYTES) {              // ② 字节上限
    out = out.slice(0, lastNewlineBefore(out, MAX_ENTRYPOINT_BYTES));
  }
  return out + truncationWarning(wasLineTruncated);    // 超限追加警告
}

// 记忆路径校验复用配置系统安全策略：projectSettings 被排除
// 默认目录 ~/.claude/projects/<sanitized-git-root>/memory/`,

    // 007 自动记忆提取(Fork) —— 来源 src/services/extractMemories/extractMemories.ts
    'memory-extraction': `// 来源: src/services/extractMemories/extractMemories.ts
// 基于 Fork 模式后台提取：对话结束(无 tool_use)时由 handleStopHooks 触发

async function runExtraction({ context, isTrailingRun }) {
  // 互斥：主 Agent 本轮已主动写记忆 → 后台跳过，避免重复
  if (mainAgentWroteMemoryThisTurn(context)) {
    logEvent('tengu_extract_memories_skipped_direct_write');
    return;
  }

  // 节流：每攒够 N 个有效轮次才提取一次（默认 tengu_bramble_lintel=1）
  // 尾随提取(trailing)处理的是已完成的工作 → 跳过节流
  if (!isTrailingRun) {
    turnsSinceLastExtraction++;
    if (turnsSinceLastExtraction < throttleThreshold) return;
  }

  // 预注入记忆目录清单，省去一轮 ls；提高每次提取的信息密度
  const manifest = formatMemoryManifest(await scanMemoryFiles(memoryDir));

  // Fork 后台子 agent：共享父级缓存参数 + 受限工具权限
  const result = await runForkedAgent({
    cacheSafeParams: createCacheSafeParams(context),  // 命中提示缓存
    canUseTool: createAutoMemCanUseTool(memoryDir),   // 白名单
    forkLabel: 'extract_memories',
  });
}

// 工具权限白名单（最小权限原则）
function createAutoMemCanUseTool(memoryDir) {
  // Read/Grep/Glob 不限；Bash 仅只读；Edit/Write 仅限记忆目录内
  // 其他工具一律 deny —— 后台 agent 不触发网络等副作用
}`,

    // 008 缓存感知的记忆架构 —— 来源 src/utils/forkedAgent.ts
    'cache-aware-memory': `// 来源: src/utils/forkedAgent.ts —— 缓存感知的 Fork 记忆架构
// 原理：提示缓存(prompt cache)按「前缀相同」命中，复用已算 KV cache

// CacheSafeParams：从父对话提取的「缓存安全」共享参数
type CacheSafeParams = {
  systemPrompt:   string;   // 父级已渲染的系统提示（前缀完全一致）
  userContext:    string;
  systemContext:  string;
  toolUseContext: ToolUseContext;
  messageHistory: Message[];
};

function createCacheSafeParams(context) {
  // 提取的前缀与主对话逐字节相同 → API 侧命中缓存前缀
  return pick(context, [
    'systemPrompt', 'userContext', 'systemContext',
    'toolUseContext', 'messageHistory',
  ]);
}

// 关键约束：工具列表是 API 缓存 key 的一部分
// → forked agent 必须用「相同工具列表」，否则缓存不命中
// → 差异化只能放在运行时 canUseTool 回调里过滤（接口一致，行为可变）
const fork = await runForkedAgent({
  cacheSafeParams,                        // 复用父级前缀 → 命中缓存
  canUseTool: createAutoMemCanUseTool(),  // 同列表，仅执行时过滤权限
});

// 成本：80K tokens 重发 $0.24 → 缓存命中仅 $0.008（节省 ~96.7%）`
};
