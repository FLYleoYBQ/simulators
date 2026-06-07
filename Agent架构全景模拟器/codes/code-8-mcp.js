/**
 * 模块八 · 技能与 MCP (mcp) —— 参考面板内容（真实源码节选 / 忠实伪代码 / 配置清单）
 *
 * 结构：window.CODE_DATA.mcp[知识点key]
 * key 必须与 data.js 中 mcp.topics 的键完全一致：
 *   skill-arch / skill-format / skill-loading / plugin-system /
 *   mcp-arch / mcp-integration / mcp-security / bridge-system
 *
 * 内容优先取真实源码节选（标注来源文件），逐行渲染，行号从 1 开始，
 * 供 simulators-8-mcp.js 用 codeHL(n) 点亮对应物理行（行号不越界）。
 * 素材来源：claude-code-analysis-main/src/skills + plugins + services/mcp + bridge
 *           + analysis/04c-Skills + 04d-MCP + claude-code-book 第 11、12 章。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.mcp = {
    // 001 技能系统架构 —— 来源 src/skills/bundledSkills.ts + 第11章
    'skill-arch': `// 来源: src/skills/bundledSkills.ts + 第11章（技能系统多层架构）
// 技能 = 介于工具与插件之间的扩展层：零配置可用，有配置强大

// 技能的三种来源，统一编译为 Command 对象
type LoadedFrom = 'skills' | 'bundled' | 'mcp';
//   skills  —— 文件系统：.claude/skills/<name>/SKILL.md（Markdown 声明）
//   bundled —— 内建打包：TS 代码 registerBundledSkill() 编译进二进制
//   mcp     —— 协议映射：来自 MCP Server 的工具能力

// ① Markdown 层：高级用户零代码声明一个可复用能力
//    ~/.claude/skills/my-skill/SKILL.md → 启动时自动发现注册

// ② TS 层：开发者用代码注册「内建技能」(verify/debug/simplify…)
export function registerBundledSkill(definition: BundledSkillDefinition) {
  const command: Command = {
    type: 'prompt',
    name: definition.name,
    description: definition.description,
    allowedTools: definition.allowedTools ?? [],          // 默认空数组
    disableModelInvocation: definition.disableModelInvocation ?? false,
    userInvocable: definition.userInvocable ?? true,
    source: 'bundled',
    loadedFrom: 'bundled',
    getPromptForCommand,                                  // 延迟生成 prompt
  };
  bundledSkills.push(command);                            // 注入内部注册表
}

// 设计目标：低门槛扩展（Markdown）+ 深度内建（TS）并存，统一为 Command`,

    // 002 SKILL.md frontmatter —— 来源 第11章 + src/skills/loadSkillsDir.ts
    'skill-format': `# 来源: 第11章 + src/skills/loadSkillsDir.ts（SKILL.md 格式 + 三级参数替换）
# 一个 SKILL.md = YAML frontmatter（元数据） + 正文（prompt 模板）

---
name: git-status-helper          # 技能名（缺省取目录名）
description: 查看 Git 状态并给出建议   # 描述（模型据此决定何时调用）
allowed-tools: [Bash, Read]      # 该技能可用的工具白名单
model: inherit                   # 模型：inherit = 继承主会话
when_to_use: 当用户询问仓库状态时   # 触发提示
argument-hint: "[分支名]"         # 参数提示
context: inline                  # inline 快操作 / fork 耗时任务
paths: ["**/*.go"]               # 条件技能：改到匹配文件时自动激活
user-invocable: true             # 是否出现在 / 命令列表
---

# 正文是带占位符的 prompt 模板，调用时执行三级替换：

# 【第1级】CLI 参数替换 substituteArguments(content, args)
当前分析分支：$1

# 【第2级】内置变量替换 CLAUDE_SKILL_DIR / CLAUDE_SESSION_ID
技能目录位于：\${CLAUDE_SKILL_DIR}
会话标识：\${CLAUDE_SESSION_ID}

# 【第3级】内嵌 Shell 执行 executeShellCommandsInPrompt（仅受信任来源）
最近提交：!\`git log --oneline -5\`
# 安全切断：loadedFrom === 'mcp' 时跳过本级，杜绝远程 RCE`,

    // 003 技能分层加载 —— 来源 src/skills/loadSkillsDir.ts:getSkillDirCommands
    'skill-loading': `// 来源: src/skills/loadSkillsDir.ts:getSkillDirCommands（分层加载 + 去重）
// 分层加载：管理策略 → 用户 → 项目 → 额外目录 → 旧版命令，同名高层级覆盖

export const getSkillDirCommands = memoize(async (cwd: string) => {
  const userSkillsDir    = join(getClaudeConfigHomeDir(), 'skills');     // 用户级
  const managedSkillsDir = join(getManagedFilePath(), '.claude', 'skills'); // 策略级
  const projectSkillsDirs = getProjectDirsUpToHome('skills', cwd);       // 项目级(向上爬)

  // 并行加载所有来源（互相独立、不同目录、无共享状态）
  const [managedSkills, userSkills, projectSkillsNested,
         additionalSkillsNested, legacyCommands] = await Promise.all([
    loadSkillsFromSkillsDir(managedSkillsDir, 'policySettings'),  // ① 管理策略级
    loadSkillsFromSkillsDir(userSkillsDir,    'userSettings'),    // ② 用户级
    Promise.all(projectSkillsDirs.map(d =>                        // ③ 项目级(多目录)
      loadSkillsFromSkillsDir(d, 'projectSettings'))),
    Promise.all(additionalDirs.map(d =>                          // ④ --add-dir
      loadSkillsFromSkillsDir(join(d, '.claude', 'skills'), 'projectSettings'))),
    loadSkillsFromCommandsDir(cwd),                              // ⑤ 旧版 /commands/
  ]);

  // 合并后按 realpath 取真实路径去重（防软链 / 重叠目录重复加载）
  const all = [...managedSkills, ...userSkills, ...projectSkillsNested.flat(),
               ...additionalSkillsNested.flat(), ...legacyCommands];
  return deduplicateByRealpath(all);   // 同名先到先得 → 高层级优先覆盖
});`,

    // 004 插件系统 —— 来源 第11章 + src/types/plugin.ts + builtinPlugins.ts
    'plugin-system': `# 来源: 第11章 + src/types/plugin.ts（插件目录结构与生命周期）
# 插件 = 带生命周期的工具包，把相关 工具+技能+配置 打包成可分发单元

## 标准目录结构
my-plugin/
├── plugin.json           # 插件清单：name / version / description
├── commands/             # 自定义 slash 命令（技能）
│   ├── build.md
│   └── deploy.md
├── agents/               # 自定义子智能体
│   └── test-runner.md
├── skills/               # SKILL.md 技能集合
└── hooks/
    └── hooks.json        # 生命周期钩子配置

## 内建插件定义（TS）：可在 /plugin UI 中启停
type BuiltinPluginDefinition = {
  name: string                      # 用 {name}@builtin 标识
  description: string
  version?: string
  skills?: BundledSkillDefinition[] # 提供的技能
  hooks?: HooksSettings             # 提供的钩子
  mcpServers?: Record<string, McpServerConfig>  # 提供的 MCP 服务器
  isAvailable?: () => boolean       # 不可用则整体隐藏
  defaultEnabled?: boolean          # 用户设置前的默认启停
}

## 加载策略：缓存优先 + 尽力而为（单组件失败不中断整体）
# marketplace 插件 > session-only(--plugin-dir) > builtin
# 收集错误到 PluginLoadResult.errors，避免「一个坏苹果毁了整桶」`,

    // 005 MCP 架构与五态连接 —— 来源 src/services/mcp/client.ts + 第12章
    'mcp-arch': `// 来源: src/services/mcp/client.ts + 第12章（MCP 架构与连接状态机）
// MCP = AI 世界的「USB-C」：标准化外部工具协议，传输无关 + 安全内嵌

// connectToServer：用 memoize 包装，同一 server 配置只建一次连接
export const connectToServer = memoize(async (name, serverRef) => {
  let transport;
  if (serverRef.type === 'sse') {                 // 远程 HTTP 长连接
    transport = new SSEClientTransport(serverRef.url, { authProvider });
  } else if (serverRef.type === 'ws' || serverRef.type === 'ws-ide') {
    transport = new WebSocketTransport(serverRef.url);   // 全双工(IDE)
  } else if (serverRef.type === 'http') {
    transport = new StreamableHTTPClientTransport(serverRef.url);
  } else {                                         // 默认 stdio：本地进程
    transport = new StdioClientTransport({ command, args, env });
  }
  const client = new Client({ name: 'claude-code' });
  await client.connect(transport);
  return { client, transport };
});

// 八种传输：stdio / sse / sse-ide / http / ws / ws-ide / sdk / claudeai-proxy
// 连接状态机（断了能自动重连，指数退避 1s→2s→4s）：
//   disconnected --connect--> connecting
//   connecting   --成功-----> connected     （工具进入工具池）
//   connected    --error----> failed
//   failed       --retry----> reconnecting  （指数退避）
//   reconnecting --成功-----> connected
// 仅 connected 状态的工具才出现在工具列表 —— 可用性是动态的`,

    // 006 MCP 工具集成(三段命名) —— 来源 src/services/mcp/mcpStringUtils.ts + 第12章
    'mcp-integration': `// 来源: src/services/mcp/mcpStringUtils.ts + 第12章（三阶段 + 三段命名）
// 外部工具 → 内部能力：发现 → 映射 → 注册，对主循环完全透明

// 三段式命名：把服务器名作为命名空间，避免跨 server 同名冲突
export function buildMcpToolName(serverName: string, toolName: string) {
  return \`mcp__\${serverName}__\${toolName}\`;
  //   mcp__github__create_issue
  //   mcp__filesystem__read_file
  //   mcp__ide__getDiagnostics
}

// 【阶段1】发现 Discovery：对 Connected 的 server 发 tools/list
//   服务器返回每个工具的 名称 / 描述 / 输入Schema / 行为注解(hints)

// 【阶段2】映射 Mapping：
//   ① Unicode 清理（不信任任何外部输入）
//   ② 前缀决策 → buildMcpToolName 拼出 mcp__server__tool 全限定名
//   ③ 构造内部 Tool 对象，注解桥接：
//        readOnlyHint    → isConcurrencySafe()  影响并发调度
//        destructiveHint → isDestructive()      影响权限提示级别
//        _meta.alwaysLoad→ 跳过延迟加载，直接注入 system prompt

// 【阶段3】注册 Registration：合并进统一工具池
function assembleToolPool(builtin: Tool[], mcp: Tool[]) {
  return [...builtin, ...mcp.filter(isIncludedMcpTool)]
    .sort((a, b) => a.name.localeCompare(b.name))
    .filter(deduplicateByName());   // 内建优先，去重
}
// 对模型而言：无论内建还是 MCP，都只是 Tool 接口的一个实例`,

    // 007 MCP 权限与安全 —— 来源 第12章 12.3 + src/services/mcp
    'mcp-security': `# 来源: 第12章 12.3 + src/services/mcp（MCP 多层安全防御）
# MCP 工具来自第三方、行为不可控 → 默认不信任，层层设防

## 防线① 配置作用域（7 层，就近原则 + 硬约束）
# enterprise / managed —— 组织 / IT 级硬约束，低层级不可覆盖
# project / user / local —— 软配置，就近优先
# dynamic / claudeai —— 会话级临时，结束即消失

## 防线② 服务器审批（连接前拦截，安全左移）
filterMcpServersByPolicy(server):
  if server.type === 'sdk':        return ALLOW   # 同进程，豁免策略
  if matches(deniedMcpServers):    return BLOCK   # 黑名单：绝对优先
  if allowedMcpServers && !match:  return BLOCK   # 白名单：默认拒绝
  return ALLOW
# 匹配支持 名称 / 命令数组 / URL 通配符（防换名绕过）

## 防线③ 工具白名单（仅限 IDE 类型 server）
ALLOWED_IDE_TOOLS = ['mcp__ide__executeCode', 'mcp__ide__getDiagnostics']
# 发现阶段就过滤：不在白名单的工具根本不进注册表，模型无从调用

## 防线④ 插件去重（按签名识别「同一底层进程 / URL」）
#   stdio → stdio:JSON([command, ...args])
#   远程  → url:原始URL（CCR 代理先解包）
#   优先级：手动配置 > 插件配置 > claude.ai 连接器
# 深度防御 Defense in Depth：一层被绕过，其余层仍然兜底`,

    // 008 Bridge 双向通信系统 —— 来源 第12章 12.4 + src/bridge
    'bridge-system': `// 来源: 第12章 12.4 + src/bridge/*（Bridge 双向通信系统）
// Bridge = Agent 与外部世界（IDE / claude.ai）的「通用语言」，双向通信

// ▼ 出站流（CLI → 外部）：单向推送，简单
//   对话消息 / 工具调用结果 / 状态变更 / 错误诊断 → 经传输层发给 IDE

// ▼ 入站流（外部 → CLI）：可改 CLI 状态，需三重过滤
function routeInboundMessage(msg) {
  switch (msg.kind) {
    case 'permission-response':                  // 第1重：权限响应
      return routeToPermissionPipeline(msg);     //   IDE 里点「允许 / 拒绝」
    case 'control-request':                      // 第2重：控制请求
      if (isOutboundOnly && msg.subtype !== 'initialize')
        return reject('需本地启用 Remote Control'); // 安全边界
      return handleServerControlRequest(msg);    // set_model / interrupt…
    case 'user-message':                         // 第3重：用户消息
      if (sentAsOutbound(msg.uuid)) return drop();    // 回声过滤
      if (seen.has(msg.uuid))       return drop();    // 重投递过滤
      return deliverToCLI(msg);
  }
}

// BoundedUUIDSet：环形缓冲(FIFO)，O(capacity) 内存恒定，做重复检测
// 传输层抽象 ReplBridgeTransport（策略模式）：
//   v1 = HybridTransport（WebSocket 读 + HTTP POST 写）—— 遗留
//   v2 = SSETransport 读 + CCRClient 写 —— SSE 序列号延续(只发增量)
//        + Epoch 心跳 + 闭包式每实例认证（多会话隔离）`
};
