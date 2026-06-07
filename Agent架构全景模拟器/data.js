/**
 * 数据配置 - Agent 架构全景模拟器（解码 Claude Code / Agent Harness）
 * 10 个模块，约 50 知识点
 *
 * 素材来源：《御舆：解码 Agent Harness》15 章 + claude-code-analysis-main 反编译源码与分析。
 *
 * 每个知识点字段：
 *   num/name/level/concept/scenario/simulate  —— 基础字段
 *   prereq      —— 前置知识文字（学本知识点前应先具备什么）
 *   prereqSims  —— 前置概念小模拟 key 列表（引用 minisim.js 中的 MiniSimulators 函数名）
 */

const KNOWLEDGE_DATA = {
    paradigm: {
        title: "范式与心跳",
        topics: {
            "paradigm-shift": {
                num: "001", name: "智能体编程新范式", level: "basic",
                concept: "LLM 从「对话伙伴」演进为「推理引擎」，通过工具调用编排外部世界，催生 Agent Harness 运行时框架",
                scenario: "理解 AI 编程工具从 Chatbot 到自主 Agent 的演进脉络",
                simulate: "paradigmShift",
                prereq: "全课程起点。只需知道 LLM 能根据提示生成文本。本节讲清一个转变：当 LLM 不再只「说话」、而是决定「调用什么工具、传什么参数、如何处理结果」时，它就从对话伙伴变成了任务编排器。",
                prereqSims: ["miniLLMCall", "miniToolUse"]
            },
            "harness-vs-wrapper": {
                num: "002", name: "Harness vs 简单封装", level: "basic",
                concept: "简单封装是 while(callAPI;parseResponse;executeTool)，Harness 还要解决流式/权限/上下文/错误恢复/状态/扩展六大工程挑战",
                scenario: "辨析真正的 Agent 运行时框架与玩具级 API 封装",
                simulate: "harnessVsWrapper",
                prereq: "需先理解「智能体编程新范式」。本节对比两条路：朴素封装假设一切理想（不超时、格式永远对、窗口无限）；Harness 直面六大现实工程挑战，是工业级 Agent 的基础设施。",
                prereqSims: ["miniToolUse", "miniLLMCall"]
            },
            "five-principles": {
                num: "003", name: "五大设计原则", level: "intermediate",
                concept: "异步流式优先、安全边界内嵌、缓存感知、渐进式能力扩展、不可变状态流转，五原则相互支撑贯穿全系统",
                scenario: "建立贯穿全书的架构心智模型",
                simulate: "fivePrinciples",
                prereq: "需先理解 Harness 要解决的工程挑战。这五条原则是 Claude Code 架构的「红线」：后面每个子系统的「为什么这样设计」几乎都能追溯到其中一条。",
                prereqSims: ["miniAsyncGen", "miniImmutable"]
            },
            "tech-stack": {
                num: "004", name: "技术栈选型", level: "basic",
                concept: "Bun(快启动/原生TS)、React+Ink(声明式终端UI)、Commander(CLI)、Zod(运行时类型安全+JSON Schema)、Anthropic SDK",
                scenario: "理解 Agent Harness 的运行时与依赖选型决策",
                simulate: "techStack",
                prereq: "需先知道 Harness 是个完整工程系统。本节讲它的技术栈如何「用正确的工具解决正确的问题」：为何选 Bun 而非 Node、为何用 React+Ink 渲染终端、为何用 Zod 做参数校验。",
                prereqSims: ["miniLLMCall"]
            },
            "main-loop": {
                num: "005", name: "while(true) 异步生成器主循环", level: "advanced",
                concept: "对话主循环是 AsyncGenerator，while(true)+continue 管理状态，每轮：建请求→流式调LLM→抽tool_use→过权限→执行→回灌结果→判定继续/终止",
                scenario: "Agent 自主推进任务的核心引擎",
                simulate: "mainLoop",
                prereq: "需先理解「异步流式优先」原则与异步生成器。这是 Harness 的「心脏」：用一个可暂停可恢复的 AsyncGenerator 循环，驱动「调 LLM→执行工具→回灌」一圈圈转，直到模型给出纯文本回复。",
                prereqSims: ["miniAsyncGen", "miniToolUse", "miniFSM"]
            },
            "turn-lifecycle": {
                num: "006", name: "一个完整 Turn 的生命周期", level: "advanced",
                concept: "从用户回车到模型回复或调用工具的完整流程：预处理管线→构建API请求→流式响应→工具调用解析→结果注入，含十种终止原因",
                scenario: "逐步追踪 queryLoop 内部一轮迭代",
                simulate: "turnLifecycle",
                prereq: "需先掌握「异步生成器主循环」。本节把镜头拉近，跟随一个完整 Turn 走完预处理、请求构建、流式接收、工具解析、结果注入的每一步，并枚举循环何时终止。",
                prereqSims: ["miniAsyncGen", "miniFSM"]
            },
            "query-deps": {
                num: "007", name: "QueryDeps 依赖注入", level: "intermediate",
                concept: "把模型调用、消息压缩、UUID生成等 I/O 抽象为依赖接口注入主循环，使核心逻辑环境无关、可测试、多端复用",
                scenario: "单元测试注入模拟实现 / CLI·SDK·Server 多环境适配",
                simulate: "queryDeps",
                prereq: "需先理解主循环的结构。依赖注入让核心循环不关心自己跑在什么环境：生产注入真实 I/O，测试注入 mock，从而一套逻辑无缝跑在 CLI/IDE/SDK/Server。",
                prereqSims: ["miniDI"]
            },
            "state-transition": {
                num: "008", name: "State 状态转换模型", level: "advanced",
                concept: "跨迭代状态封装在不可变 State 对象中，每个 continue 站点整体替换而非逐字段改，状态分 Continue（继续循环）与 Terminal（终止）两类",
                scenario: "可追溯、可回滚的循环状态管理",
                simulate: "stateTransition",
                prereq: "需先掌握主循环与「不可变状态流转」原则。每轮迭代从 state 解构所需字段、在 continue 处写入全新 State 对象，使每次状态变化可追溯，Fork/推测执行时回滚安全。",
                prereqSims: ["miniImmutable", "miniFSM"]
            }
        }
    },
    tools: {
        title: "工具系统",
        topics: {
            "tool-protocol": {
                num: "001", name: "Tool<I,O,P> 五要素协议", level: "intermediate",
                concept: "每个工具遵循统一类型契约：name/description/inputSchema/execute 必填，权限/只读/并发安全/破坏性/中断行为等有默认值，接口即架构",
                scenario: "为 Agent 添加任意新的原子操作能力",
                simulate: "toolProtocol",
                prereq: "需先理解 Schema 驱动思想。Tool<Input,Output,Progress> 用类型契约规定每个工具的解剖结构：必填四要素 + 一组带默认值的行为声明，由编译器强制架构约束。",
                prereqSims: ["miniZodSchema", "miniToolUse"]
            },
            "build-tool": {
                num: "002", name: "buildTool 工厂(fail-closed)", level: "intermediate",
                concept: "工厂函数从部分定义自动填充默认值，isConcurrencySafe/isReadOnly 默认 false（fail-closed，假设最危险），新工具显式声明安全前一律串行+需确认",
                scenario: "用最少样板定义新工具，安全默认",
                simulate: "buildToolFactory",
                prereq: "需先理解 Tool 协议。buildTool 体现「单一真相源」：验证、权限、文档都从同一 Schema 派生；默认值采用 fail-closed，宁可错杀（串行/需确认）也不放过危险操作。",
                prereqSims: ["miniZodSchema", "miniDI"]
            },
            "tool-registry": {
                num: "003", name: "工具注册与动态发现", level: "intermediate",
                concept: "getAllBaseTools 是工具的单一事实来源，45+工具×12类，支持条件注册(Feature Flag)、延迟加载、工具过滤(发送LLM前隐藏禁用工具)",
                scenario: "动态扩展工具集 / 按权限隐藏工具",
                simulate: "toolRegistry",
                prereq: "需先理解 Tool 协议与功能开关。注册中心统一管理全部工具：某些工具按 Feature Flag 条件注册、部分动态导入避免循环依赖、发送给 LLM 前按权限过滤掉不该看到的工具。",
                prereqSims: ["miniToolUse", "miniFeatureFlag"]
            },
            "bash-tool": {
                num: "004", name: "BashTool 命令执行", level: "advanced",
                concept: "通用性最强的工具，shell 命令组合性高，需理解命令语义而非只匹配命令名（git status 安全 / git push --force 危险），输出超限截断落盘",
                scenario: "Agent 执行任意命令行操作",
                simulate: "bashTool",
                prereq: "需先理解 Tool 协议。Bash 是最复杂的工具：同一个 git 命令既可能安全也可能危险，因此权限判定必须解析命令结构、识别管道与重定向，而不是简单白名单。",
                prereqSims: ["miniToolUse", "miniPermGate"]
            },
            "concurrency-partition": {
                num: "005", name: "并发分区与流式执行器", level: "advanced",
                concept: "StreamingToolExecutor 把一批 tool_use 按 concurrencySafe 贪心分组：安全的并行执行、不安全的串行执行，兼顾速度/安全/结果顺序一致",
                scenario: "多工具调用的智能调度",
                simulate: "concurrencyPartition",
                prereq: "需先掌握 buildTool 的 concurrencySafe 声明与队列概念。执行器流到即执行：把连续的并发安全工具贪心地分到同一并行组，遇到不安全工具就断开，保证既快又不产生数据竞争。",
                prereqSims: ["miniToolPartition", "miniQueueDS"]
            }
        }
    },
    permission: {
        title: "权限管线",
        topics: {
            "four-stage-pipeline": {
                num: "001", name: "四阶段权限管线", level: "advanced",
                concept: "validateInput→checkPermissions→PreToolUse钩子→canUseTool 四道闸门，任一短路即拒，纵深防御 Fail Fast",
                scenario: "每个工具调用执行前的安全闸门",
                simulate: "fourStagePipeline",
                prereq: "需先理解「安全边界内嵌」原则与有限状态机。权限不是一个布尔判断，而是四级管线：输入校验→工具权限→钩子前置拦截→用户确认，前一阶段定局后一阶段就不再跑。",
                prereqSims: ["miniPermGate", "miniFSM"]
            },
            "permission-context": {
                num: "002", name: "PermissionContext 与 ResolveOnce", level: "intermediate",
                concept: "权限上下文承载模式/规则/历史决策；ResolveOnce 像单程机票，claim() 后他人无法再用，无锁实现一次性资源占用",
                scenario: "权限决策的上下文传递与一次性授权",
                simulate: "permissionContext",
                prereq: "需先理解四阶段管线。ToolPermissionContext 把权限模式、规则集、用户历史决策打包传给每个闸门；ResolveOnce 用「已兑换」标志实现无锁的一次性授权。",
                prereqSims: ["miniPermGate"]
            },
            "permission-modes": {
                num: "003", name: "五种权限模式谱系", level: "intermediate",
                concept: "default/acceptEdits/plan/bypassPermissions 等模式构成从严到宽的谱系；内部 auto/bubble 模式不对外暴露（信息隐藏）",
                scenario: "按场景选择合适的权限松紧度",
                simulate: "permissionModes",
                prereq: "需先理解权限管线如何决策。五种模式从最严（每次确认）到最宽（bypass 全放行）排成谱系，企业可组合 allow 规则+auto 模式+Hook 自动审批来减少打扰。",
                prereqSims: ["miniPermGate", "miniFSM"]
            },
            "bash-classifier": {
                num: "004", name: "Bash 规则匹配与推测分类器", level: "advanced",
                concept: "Bash 命令按规则前缀匹配 allow/deny；推测性分类器用 Promise.race 让规则匹配与 LLM 分类赛跑，谁先出结果用谁，降低延迟",
                scenario: "对 shell 命令做精细且快速的风险判定",
                simulate: "bashClassifier",
                prereq: "需先掌握 BashTool 与 Promise.race。命令风险上下文相关，系统用前缀规则做快速匹配，同时启动 LLM 分类器，二者赛跑取先到者，兼顾精度与速度。",
                prereqSims: ["miniPromiseRace", "miniPermGate"]
            }
        }
    },
    config: {
        title: "配置与记忆",
        topics: {
            "config-layers": {
                num: "001", name: "六层配置优先级链", level: "intermediate",
                concept: "企业托管→命令行→本地项目→项目→用户→默认，六层从高到低逐层覆盖合并，同名项高优先级生效",
                scenario: "多来源配置的合并与覆盖",
                simulate: "configLayers",
                prereq: "需先有「配置分层覆盖」的朴素概念。Claude Code 的配置像基因：启动时从六个来源加载，按固定优先级层层覆盖，最终得到生效配置。",
                prereqSims: ["miniConfigMerge"]
            },
            "supply-chain-defense": {
                num: "002", name: "安全边界与供应链防御", level: "advanced",
                concept: "projectSettings 会随 Git 提交，克隆恶意仓库可能加载攻击者配置，故在安全敏感检查中系统性排除 projectSettings",
                scenario: "防御通过仓库配置发起的供应链攻击",
                simulate: "supplyChainDefense",
                prereq: "需先理解六层配置链。核心风险：.claude/settings.json 进了 Git，别人 clone 你的仓库就可能被注入恶意 hooks/配置。防护是：在信任前系统性排除项目级配置。",
                prereqSims: ["miniConfigMerge", "miniPermGate"]
            },
            "feature-flags": {
                num: "003", name: "功能开关系统", level: "intermediate",
                concept: "编译时 feature() 函数（零运行时开销，未启用代码不存在）+ 运行时 GrowthBook 实验框架（无需重新部署即可灰度）双层设计",
                scenario: "渐进式发布、A/B 测试、紧急禁用",
                simulate: "featureFlags",
                prereq: "需先理解配置系统。功能开关分两层：编译时开关在构建产物里彻底消除未启用代码；运行时开关支持不重新部署就切换，对应不同发布场景。",
                prereqSims: ["miniFeatureFlag", "miniConfigMerge"]
            },
            "state-store": {
                num: "004", name: "状态管理 store", level: "intermediate",
                concept: "借鉴 Redux/Zustand：Updater 函数 (prev)=>next、引用相等性检查、订阅/取消订阅返回清理函数，极简但避免竞态与内存泄漏",
                scenario: "Agent 运行时状态的统一管理",
                simulate: "stateStore",
                prereq: "需先理解「不可变状态流转」原则。状态是 Agent 的神经系统：用极简 store 实现，更新接收 (prev)=>next 函数而非新值，引用比较避免无谓通知。",
                prereqSims: ["miniPubSub2", "miniImmutable"]
            },
            "memory-types": {
                num: "005", name: "四种记忆类型分类学", level: "intermediate",
                concept: "闭合类型系统区分四种记忆，工作记忆(上下文)与长期记忆(memdir)分层，核心原则：只保存无法重新推导的信息",
                scenario: "Agent 跨会话的知识保存",
                simulate: "memoryTypes",
                prereq: "需先理解上下文是「工作记忆」。记忆系统是「长期记忆」：跨会话持久保存。闭合类型系统枚举四种记忆，黄金法则是只存「无法从代码/工具重新得到」的信息。",
                prereqSims: ["miniMemoryClass"]
            },
            "memory-format": {
                num: "006", name: "记忆文件格式", level: "basic",
                concept: "Frontmatter 元数据 + Markdown 正文，CLAUDE.md 作为索引，memdir 目录组织，路径校验排除 projectSettings",
                scenario: "记忆的存储结构与组织方式",
                simulate: "memoryFormat",
                prereq: "需先理解四种记忆类型。记忆以带 frontmatter 的 Markdown 文件保存，CLAUDE.md 充当索引，记忆路径校验复用了配置系统的安全策略。",
                prereqSims: ["miniMemoryClass", "miniConfigMerge"]
            },
            "memory-extraction": {
                num: "007", name: "自动记忆提取(Fork)", level: "advanced",
                concept: "基于 Fork 模式后台提取关键事实，节流计数器控制频率（攒够轮次才提取），提高每次提取的信息密度并复用提示缓存",
                scenario: "对话中自动沉淀用户偏好/项目约定",
                simulate: "memoryExtraction",
                prereq: "需先理解记忆类型与 Fork 概念。系统在后台用子 agent 从近期对话提取关键事实并持久化；节流机制确保攒够足够轮次才提取，平衡成本与价值。",
                prereqSims: ["miniForkInherit", "miniMemoryClass"]
            },
            "cache-aware-memory": {
                num: "008", name: "缓存感知的记忆架构", level: "advanced",
                concept: "记忆提取复用父级 renderedSystemPrompt 命中提示缓存，避免重复传输大量 token，降低成本与延迟",
                scenario: "记忆系统与 LLM 提示缓存协同",
                simulate: "cacheAwareMemory",
                prereq: "需先理解「缓存感知」原则与记忆提取。后台提取记忆时继承父级已渲染的系统提示，从而命中 API 侧 prompt cache，只为输出 token 付费。",
                prereqSims: ["miniForkInherit", "miniMemoryClass"]
            }
        }
    },
    context: {
        title: "上下文管理",
        topics: {
            "context-window": {
                num: "001", name: "上下文窗口约束", level: "basic",
                concept: "每轮都要把完整消息历史(系统提示+对话+工具结果)打包发给模型，历史随对话膨胀，有效窗口=总窗口−系统提示−工具定义−输出预留",
                scenario: "理解为何必须做上下文压缩",
                simulate: "contextWindow",
                prereq: "需先知道 LLM 有最大 token 窗口。每轮对话都要重发完整历史，历史只增不减，迟早撞上天花板，所以必须有压缩机制兜底。",
                prereqSims: ["miniTokenWindow"]
            },
            "four-level-compaction": {
                num: "002", name: "四级渐进压缩", level: "advanced",
                concept: "Snip(裁剪旧工具结果)→MicroCompact(微压缩)→Collapse(折叠)→AutoCompact(全量摘要)，从低成本到高成本逐级激活",
                scenario: "token 逼近上限时的分级应对",
                simulate: "fourLevelCompaction",
                prereq: "需先理解上下文窗口约束。压缩分四级，从最廉价的裁剪旧工具结果，到最贵的整段摘要重写，只有前一级不够用时才激活下一级。",
                prereqSims: ["miniTokenWindow", "miniCircuitBreaker"]
            },
            "compaction-prompt": {
                num: "003", name: "压缩提示工程", level: "intermediate",
                concept: "压缩质量取决于提示设计，含多个变体与严格输出格式约束，保证摘要不丢关键信息（决策/约定/未完成任务）",
                scenario: "高质量的对话摘要生成",
                simulate: "compactionPrompt",
                prereq: "需先理解四级压缩中的摘要级。AutoCompact 用专门设计的提示让模型生成结构化摘要，严格约束输出格式，确保保留关键决策与待办，丢弃可重得的细节。",
                prereqSims: ["miniTokenWindow"]
            },
            "token-budget": {
                num: "004", name: "令牌预算追踪", level: "intermediate",
                concept: "主动的预算规划与预警：实时统计输入/输出 token，逼近阈值时预警并触发对应级别压缩",
                scenario: "长会话的成本与窗口预算管理",
                simulate: "tokenBudget",
                prereq: "需先理解上下文窗口与压缩。除了被动触发压缩，系统还主动追踪 token 预算：设置多档阈值，逼近时预警并提前安排压缩。",
                prereqSims: ["miniTokenWindow"]
            },
            "circuit-breaker": {
                num: "005", name: "压缩断路器", level: "advanced",
                concept: "autoCompactTracking.consecutiveFailures 追踪连续压缩失败次数，达阈值(3)停止重试并退出循环，避免出错-重试死循环",
                scenario: "压缩反复失败时的保护机制",
                simulate: "circuitBreaker",
                prereq: "需先理解断路器模式与四级压缩。压缩可能失败，系统记录连续失败次数，成功清零、连续 3 次失败就断开退出，而不是无限重试耗尽资源。",
                prereqSims: ["miniCircuitBreaker", "miniFSM"]
            }
        }
    },
    hooks: {
        title: "钩子系统",
        topics: {
            "hook-types": {
                num: "001", name: "五种钩子类型与执行模型", level: "intermediate",
                concept: "观察者+责任链模式，钩子是独立 Shell 命令或 HTTP 端点，按优先级依次处理，任一可阻断信号传播，核心引擎无需了解扩展逻辑",
                scenario: "不改源码在生命周期节点注入自定义逻辑",
                simulate: "hookTypes",
                prereq: "需先理解发布订阅/观察者模式。钩子让用户在不碰源码的前提下，在关键节点注入逻辑：每个事件是信号，多个钩子按优先级监听，任一可阻断传播。",
                prereqSims: ["miniPubSub2", "miniHookChain"]
            },
            "lifecycle-events": {
                num: "002", name: "26 个生命周期事件", level: "intermediate",
                concept: "HOOK_EVENTS 数组含 26 个事件，覆盖工具调用/用户交互/会话管理/子代理/压缩/权限/配置变更等所有关键节点",
                scenario: "选择正确的钩子挂载点",
                simulate: "lifecycleEvents",
                prereq: "需先理解钩子类型。系统在 26 个生命周期节点暴露扩展点，从 SessionStart 到 Stop、从 PreToolUse 到 PreCompact，覆盖 Agent 运行的每个关键时刻。",
                prereqSims: ["miniHookChain", "miniFSM"]
            },
            "hook-response": {
                num: "003", name: "钩子响应协议", level: "advanced",
                concept: "钩子输出是结构化 JSON 而非纯文本：含 outcome(success/blocking)、decision(approve/block)、reason、updatedInput，可改输入/拦截/注入上下文",
                scenario: "设计能影响 Agent 决策的高级钩子",
                simulate: "hookResponse",
                prereq: "需先理解钩子执行模型。钩子不只是返回退出码：它输出 JSON 协议，可以批准/阻断工具、改写工具输入、注入额外上下文，是钩子威力的关键。",
                prereqSims: ["miniHookChain"]
            },
            "hook-security": {
                num: "004", name: "钩子配置与三层安全", level: "advanced",
                concept: "六层优先级合并钩子配置；三层安全：独立进程隔离、10秒超时(超时视为错误非阻塞)、allowManagedHooksOnly 屏蔽项目级钩子",
                scenario: "安全地运行第三方/项目钩子",
                simulate: "hookSecurity",
                prereq: "需先理解钩子协议与配置分层。钩子在独立进程执行、有超时保护、信任模型屏蔽来自项目仓库的钩子，防止恶意仓库注入。",
                prereqSims: ["miniHookChain", "miniConfigMerge"]
            }
        }
    },
    multiagent: {
        title: "子智能体与协调",
        topics: {
            "agent-tool": {
                num: "001", name: "AgentTool 架构", level: "intermediate",
                concept: "AgentTool 实现递归组合：主 Agent 可创建子 Agent 处理子任务，子任务结果摘要回灌父级，是多智能体能力的基础",
                scenario: "把复杂任务委派给专门的子智能体",
                simulate: "agentTool",
                prereq: "需先理解 Tool 协议与主循环。AgentTool 让 Agent 能「调用另一个 Agent」：父级派发子任务，子 Agent 独立跑完把摘要带回，实现递归组合。",
                prereqSims: ["miniToolUse", "miniForkInherit"]
            },
            "builtin-agents": {
                num: "002", name: "四种内置 Agent", level: "basic",
                concept: "getBuiltInAgents 返回环境可用智能体，覆盖软件工程四种工作模式：探索、规划、执行、验证，各为特定领域专家",
                scenario: "按任务类型选择合适的内置 Agent",
                simulate: "builtinAgents",
                prereq: "需先理解 AgentTool。系统内置四种 Agent，分别擅长探索代码、规划方案、执行变更、验证结果，组合覆盖最常见的工程工作流。",
                prereqSims: ["miniForkInherit"]
            },
            "fork-mode": {
                num: "003", name: "Fork 缓存安全并行", level: "advanced",
                concept: "主 Agent 把同一时刻完整上下文「字节级复制」给多个并行子任务，子 Agent 继承 renderedSystemPrompt 命中 prompt cache，含递归 Fork 深度防护",
                scenario: "并行子任务且不浪费 token",
                simulate: "forkMode",
                prereq: "需先理解 AgentTool 与缓存感知。Fork 把父上下文字节级复制给多个子 agent 并行跑，因继承已渲染系统提示而命中缓存，避免重复传 token，并有递归深度防护。",
                prereqSims: ["miniForkInherit", "miniPromiseRace"]
            },
            "agent-isolation": {
                num: "004", name: "子智能体工具隔离", level: "intermediate",
                concept: "全局禁止列表确保子 Agent 不能再递归创建 Agent 等危险操作，工具集按 Agent 类型裁剪，防止失控",
                scenario: "限制子智能体的能力边界",
                simulate: "agentIsolation",
                prereq: "需先理解 AgentTool 与 Fork。为防止子 Agent 无限递归或越权，系统用全局禁止列表裁剪子 Agent 的可用工具，划定能力边界。",
                prereqSims: ["miniForkInherit", "miniPermGate"]
            },
            "coordinator-arch": {
                num: "005", name: "Coordinator 协调器架构", level: "advanced",
                concept: "coordinatorMode：协调器「只编排不执行」，通过双重门控派发任务给多个 Worker，Worker 并行领任务、回报",
                scenario: "大规模多智能体任务编排",
                simulate: "coordinatorArch",
                prereq: "需先理解 AgentTool 与发布订阅。Coordinator 模式下协调器自己不干活，只负责拆解任务、派发给 Worker、汇总结果，通过双重门控控制流程。",
                prereqSims: ["miniPubSub2", "miniForkInherit"]
            },
            "worker-allocation": {
                num: "006", name: "工作器工具分配与寻址", level: "advanced",
                concept: "INTERNAL_WORKER_TOOLS 定义 Worker 可用工具；四种寻址方式；swarm/mailbox 团队协作；Scratchpad 协作空间共享中间产物",
                scenario: "多 Worker 协作的通信与资源共享",
                simulate: "workerAllocation",
                prereq: "需先理解 Coordinator 架构。Worker 有专属工具集，通过四种寻址互相通信，用 mailbox 收发消息、用 Scratchpad 共享中间产物。",
                prereqSims: ["miniPubSub2", "miniQueueDS"]
            },
            "coordinator-vs-fork": {
                num: "007", name: "Coordinator vs Fork 对比", level: "intermediate",
                concept: "Fork 适合同质并行(同上下文分叉)，Coordinator 适合异质编排(中央调度长流程)，含工作者失败与部分完成的故障恢复策略",
                scenario: "为并行任务选择正确的协作模式",
                simulate: "coordinatorVsFork",
                prereq: "需先掌握 Fork 与 Coordinator 两种模式。本节对比二者：Fork 是「同一上下文分叉出多个并行分身」，Coordinator 是「中央调度异质长流程」，并讲 Worker 失败如何恢复。",
                prereqSims: ["miniForkInherit", "miniPubSub2"]
            }
        }
    },
    mcp: {
        title: "技能与 MCP",
        topics: {
            "skill-arch": {
                num: "001", name: "技能系统架构", level: "intermediate",
                concept: "多层扩展机制：Markdown 定义可复用 prompt 模板 + TS 代码注册编译时内置技能，目标「零配置可用，有配置强大」",
                scenario: "封装可复用的领域任务模板",
                simulate: "skillArch",
                prereq: "需先理解「渐进式能力扩展」原则。技能介于工具与插件之间：高级用户用 Markdown 就能声明一个可复用能力，开发者也可用 TS 注册内置技能。",
                prereqSims: ["miniFeatureFlag", "miniToolUse"]
            },
            "skill-format": {
                num: "002", name: "SKILL.md frontmatter", level: "basic",
                concept: "技能用 SKILL.md 定义：frontmatter 声明元数据，三级参数替换，正文是 prompt 模板",
                scenario: "编写一个自定义技能",
                simulate: "skillFormat",
                prereq: "需先理解技能架构。SKILL.md 用 frontmatter 配置名称/描述/参数，正文是带占位符的 prompt 模板，支持三级参数替换。",
                prereqSims: ["miniConfigMerge"]
            },
            "skill-loading": {
                num: "003", name: "技能分层加载", level: "intermediate",
                concept: "分层加载策略：内置→用户级→项目级技能依次发现与注册，同名按优先级覆盖",
                scenario: "技能的发现与优先级",
                simulate: "skillLoading",
                prereq: "需先理解技能格式与配置分层。技能从多个层级（内置/用户/项目）加载，遵循与配置类似的分层覆盖规则。",
                prereqSims: ["miniConfigMerge"]
            },
            "plugin-system": {
                num: "004", name: "插件系统", level: "intermediate",
                concept: "插件是带生命周期的工具包，有标准目录结构，组织相关工具+技能+配置，面向生态开发者",
                scenario: "打包分发一组相关能力",
                simulate: "pluginSystem",
                prereq: "需先理解技能与工具。插件是更高一级的封装：把相关工具、技能、配置打包成带生命周期的单元，供生态开发者分发。",
                prereqSims: ["miniToolUse", "miniFeatureFlag"]
            },
            "mcp-arch": {
                num: "005", name: "MCP 架构与五态连接", level: "advanced",
                concept: "MCP 标准化外部工具协议，8 种传输方式，连接状态机：disconnected→connecting→connected→failed→reconnecting",
                scenario: "接入第三方工具服务器",
                simulate: "mcpArch",
                prereq: "需先理解工具系统与有限状态机。MCP 让 Agent 在运行时动态发现外部工具服务器；连接按五态状态机管理，断了能自动重连。",
                prereqSims: ["miniFSM", "miniToolUse"]
            },
            "mcp-integration": {
                num: "006", name: "MCP 工具集成(三段命名)", level: "intermediate",
                concept: "三阶段：发现→映射→注册，外部工具以 mcp__server__tool 三段式命名融入内部工具系统，对主循环透明",
                scenario: "把外部工具变成内部能力",
                simulate: "mcpIntegration",
                prereq: "需先理解 MCP 架构与工具注册。外部工具经发现、映射、注册三步融入系统，用 mcp__服务器__工具 三段命名避免冲突，主循环像调内置工具一样调它们。",
                prereqSims: ["miniToolUse", "miniFSM"]
            },
            "mcp-security": {
                num: "007", name: "MCP 权限与安全", level: "advanced",
                concept: "外部工具行为不可控，多层防御：配置作用域→服务器审批→工具白名单→插件去重，每层针对特定威胁",
                scenario: "安全使用第三方 MCP 工具",
                simulate: "mcpSecurity",
                prereq: "需先理解 MCP 集成与权限管线。MCP 工具来自第三方不可信，系统用作用域限制、服务器审批、白名单、去重多层防御层层设防。",
                prereqSims: ["miniPermGate", "miniFSM"]
            },
            "bridge-system": {
                num: "008", name: "Bridge 双向通信系统", level: "advanced",
                concept: "Bridge 是与外部世界双向通信的核心层，实现 VS Code/JetBrains IDE 集成与 Claude.ai 远程控制，是 Agent 与外部的「通用语言」",
                scenario: "IDE 集成与远程控制",
                simulate: "bridgeSystem",
                prereq: "需先理解 MCP 协议定位。如果说 MCP 是 Agent 与工具服务器的方言，Bridge 就是 Agent 与整个外部世界（IDE/平台）的通用语言，支持双向通信。",
                prereqSims: ["miniPubSub2", "miniFSM"]
            }
        }
    },
    engineering: {
        title: "工程实践",
        topics: {
            "query-engine": {
                num: "001", name: "QueryEngine 生命周期", level: "advanced",
                concept: "QueryEngine 类拥有查询生命周期与会话状态(消息历史/文件缓存/用量统计/权限拒绝记录)，同时服务交互式 REPL 与无头 SDK",
                scenario: "一个核心、多种入口的查询管理",
                simulate: "queryEngine",
                prereq: "需先理解主循环与状态管理。QueryEngine 是对话的「生命周期管理者」，封装核心查询逻辑，让 REPL 与 SDK 两种入口共享同一套经验证的路径。",
                prereqSims: ["miniFSM", "miniDI"]
            },
            "streaming-executor": {
                num: "002", name: "StreamingToolExecutor 并发控制", level: "advanced",
                concept: "流到即执行：工具调用一边从模型流式到达一边被调度，按并发安全分组并行/串行，最大化吞吐",
                scenario: "工具调用的流式并发调度",
                simulate: "streamingExecutor",
                prereq: "需先理解并发分区与异步生成器。执行器不等模型把所有工具调用吐完才动手，而是流到一个就调度一个，并按并发安全性分组执行。",
                prereqSims: ["miniAsyncGen", "miniToolPartition"]
            },
            "startup-optimization": {
                num: "003", name: "启动性能优化", level: "intermediate",
                concept: "并行预取(MDM+Keychain)、延迟加载、惰性模块评估，把启动从 160ms 压到 65ms，性能探针最先执行",
                scenario: "CLI 工具的即开即用体验",
                simulate: "startupOptimization",
                prereq: "需先理解延迟加载思想。启动路径是用户第一印象，系统用并行预取 I/O、动态导入、惰性求值把启动时间压到用户感知不到的水平。",
                prereqSims: ["miniLazyLoad", "miniPromiseRace"]
            },
            "cost-tracking": {
                num: "004", name: "令牌成本追踪", level: "intermediate",
                concept: "成本计算引擎按输入/输出/缓存读写分别计价，实时累计会话成本，支持预算上限检查",
                scenario: "长会话的成本可观测与控制",
                simulate: "costTracking",
                prereq: "需先理解 token 预算。成本引擎区分输入 token、输出 token、缓存命中分别计价，实时统计累计花费，可设上限。",
                prereqSims: ["miniTokenWindow"]
            },
            "cache-strategy": {
                num: "005", name: "缓存优化策略", level: "advanced",
                concept: "提示缓存共享三维度：系统提示稳定性、子智能体继承、消息历史不可变性，最大化 prompt cache 命中率",
                scenario: "降低 API 成本与延迟",
                simulate: "cacheStrategy",
                prereq: "需先理解缓存感知原则与 Fork。从三个维度榨取缓存：保证系统提示字节稳定、子 Agent 继承父提示、消息历史只追加不修改。",
                prereqSims: ["miniForkInherit", "miniImmutable"]
            },
            "plan-mode": {
                num: "006", name: "Plan 模式与计划验证", level: "intermediate",
                concept: "「先想后做」：进入 Plan 模式后只能用只读工具收集信息做方案，配验证智能体审查计划，含三层恢复",
                scenario: "复杂变更前的方案设计与风险评估",
                simulate: "planMode",
                prereq: "需先理解权限模式与子智能体。Plan 模式是安全策略：先只读地探索与规划、由验证 Agent 审查计划，确认后再执行修改。",
                prereqSims: ["miniPermGate", "miniForkInherit"]
            },
            "workflow-schedule": {
                num: "007", name: "工作流与调度系统", level: "intermediate",
                concept: "WorkflowTool 串联多步骤；ScheduleCronTool 本地定时任务、RemoteTrigger 远程触发；SleepTool 后台任务与主动模式",
                scenario: "时间驱动与多步骤自动化",
                simulate: "workflowSchedule",
                prereq: "需先理解工具系统与技能。工作流把多步骤编排成可复用流程；调度系统用 cron 表达式定时触发，支持后台任务与主动模式。",
                prereqSims: ["miniQueueDS", "miniFeatureFlag"]
            }
        }
    },
    workbench: {
        title: "实战工作台",
        topics: {
            "build-step1-loop": {
                num: "001", name: "Step1 搭对话循环", level: "advanced",
                concept: "用 AsyncGenerator+while(true) 实现最小对话循环：流式调模型→收集 tool_use→执行工具→回灌结果→状态对象整体替换进入下一轮",
                scenario: "亲手搭建 Harness 第一步：心脏",
                simulate: "buildStep1Loop",
                prereq: "需先掌握模块一的主循环与异步生成器。本步把理论落地为可运行代码：定义 Message/StreamEvent/LoopState 类型，实现 agentLoop 生成器，处理「无工具调用即结束」。",
                prereqSims: ["miniAsyncGen", "miniToolUse"]
            },
            "build-step2-tools": {
                num: "002", name: "Step2 搭工具系统", level: "advanced",
                concept: "实现 buildTool 工厂与 TOOL_DEFAULTS（fail-closed），用 Zod 定义 inputSchema，示例 read_file 工具声明 isReadOnly/isConcurrencySafe",
                scenario: "亲手搭建 Harness 第二步：双手",
                simulate: "buildStep2Tools",
                prereq: "需先完成 Step1 对话循环，并理解 Tool 协议。本步实现 buildTool：默认值 fail-closed（假设不安全），新工具只需声明自己特有的部分，通用行为由工厂补齐。",
                prereqSims: ["miniZodSchema", "miniToolUse"]
            },
            "build-step3-permission": {
                num: "003", name: "Step3 搭权限管线", level: "advanced",
                concept: "实现 checkToolPermission 四阶段短路：validateInput→checkPermissions→规则匹配→交互确认，每阶段可提前返回拒绝",
                scenario: "亲手搭建 Harness 第三步：护栏",
                simulate: "buildStep3Permission",
                prereq: "需先完成 Step2 工具系统，并理解四阶段管线。本步把权限做成一条短路管线：任一阶段拒绝就不进入下一阶段，Fail Fast。",
                prereqSims: ["miniPermGate", "miniFSM"]
            },
            "build-step4-context": {
                num: "004", name: "Step4 搭上下文管理", level: "advanced",
                concept: "实现 ContextManager 与多级 CompressionStrategy：snip(>70%触发)→summary(>90%触发)，shouldTrigger 判定+compress 执行",
                scenario: "亲手搭建 Harness 第四步：工作记忆",
                simulate: "buildStep4Context",
                prereq: "需先完成 Step3，并理解四级压缩。本步实现可插拔的压缩策略：每个策略有 shouldTrigger 与 compress，ContextManager 按 token 占用逐级尝试。",
                prereqSims: ["miniTokenWindow", "miniCircuitBreaker"]
            },
            "build-step5-memory": {
                num: "005", name: "Step5 搭记忆系统", level: "intermediate",
                concept: "实现 MemoryStore：extractAndStore 从对话提取关键事实，getRelevantMemories 按相关性排序注入，解决提取什么/存多久/何时注入",
                scenario: "亲手搭建 Harness 第五步：长期记忆",
                simulate: "buildStep5Memory",
                prereq: "需先完成 Step4，并理解四种记忆类型。本步实现记忆存取：提取高价值事实、按相关性衰减、选择性注入，避免全量注入稀释关键信息。",
                prereqSims: ["miniMemoryClass", "miniForkInherit"]
            },
            "build-step6-hooks": {
                num: "006", name: "Step6 搭钩子系统", level: "advanced",
                concept: "实现 HookRunner：按 event+matcher 过滤钩子，spawn 独立进程执行(10s超时)，阻塞型结果短路，钩子是建议者非命令者",
                scenario: "亲手搭建 Harness 第六步：扩展点",
                simulate: "buildStep6Hooks",
                prereq: "需先完成 Step5，并理解钩子响应协议。本步实现钩子运行器：匹配事件、独立进程执行、超时保护、阻塞短路，把扩展能力安全地接入。",
                prereqSims: ["miniHookChain", "miniPubSub2"]
            },
            "build-assemble": {
                num: "007", name: "组装最小可运行 Harness", level: "advanced",
                concept: "把六步组件按数据流接线：用户输入→循环→权限→工具→结果回灌，钩子在 PreToolUse/PostToolUse 插入，上下文/记忆挂在循环上，跑通一次完整任务",
                scenario: "验证六大组件协同工作",
                simulate: "buildAssemble",
                prereq: "需先完成 Step1~6 全部组件。本步把六块拼成整体：理清组件间调用关系与数据流，钩子在工具前后插入，最终让一个最小 Harness 端到端跑通一次任务。",
                prereqSims: ["miniAsyncGen", "miniHookChain", "miniPermGate"]
            },
            "build-selection": {
                num: "008", name: "选型决策与运行时选择", level: "intermediate",
                concept: "三维决策树：是否多轮自主循环→是否副作用操作→是否需成本/安全控制；运行时 Bun vs Node vs Python 权衡矩阵",
                scenario: "判断何时该用 Harness 而非简单 API 调用",
                simulate: "buildSelection",
                prereq: "需先理解 Harness 与简单封装的区别。本节给出决策树：只做输入→输出转换用简单 API；需要观察→思考→行动→再观察的循环才上 Harness，并对比运行时选型。",
                prereqSims: ["miniDI", "miniFSM"]
            },
            "build-observability": {
                num: "009", name: "可观测性四层", level: "advanced",
                concept: "结构化日志→聚合指标(P50/P95/P99延迟、token、错误率)→分布式追踪(query_chain_id串联子Agent)→异常检测(循环/突增告警)",
                scenario: "生产级 Harness 的监控体系",
                simulate: "buildObservability",
                prereq: "需先完成 Harness 组装，并理解多智能体。可观测性分四层逐级投入：先打结构化日志，再聚合指标，再用 query_chain_id 做分布式追踪，最后建异常检测。",
                prereqSims: ["miniPubSub2", "miniCircuitBreaker"]
            }
        }
    }
};

// ==================== 前置知识库 ====================
// 每个前置概念都有一个 minisim.js 中的小模拟（sim 字段），供详情区 🔬 与前置知识弹窗播放。

const PREREQUISITE_DATA = {
    runtime: {
        title: "🧠 LLM 与运行时基础",
        keywords: [
            { id: "llm-call", name: "LLM 调用", desc: "向大语言模型发送提示并接收（流式）文本响应的基本交互", sim: "miniLLMCall" },
            { id: "tool-use", name: "工具调用", desc: "LLM 输出 tool_use 指令，由外部执行工具并把结果回灌给模型", sim: "miniToolUse" },
            { id: "async-gen", name: "异步生成器", desc: "async function* + yield，可暂停/恢复/取消的事件流", sim: "miniAsyncGen" },
            { id: "token-window", name: "Token 与上下文窗口", desc: "文本被切成 token，模型一次能处理的 token 总量有上限", sim: "miniTokenWindow" }
        ]
    },
    patterns: {
        title: "🧩 设计模式与并发",
        keywords: [
            { id: "fsm", name: "有限状态机", desc: "系统在有限个状态间按事件迁移，任一时刻只处于一个状态", sim: "miniFSM" },
            { id: "immutable", name: "不可变状态流转", desc: "状态更新整体替换而非原地修改，(prev)=>next 更新函数", sim: "miniImmutable" },
            { id: "pubsub2", name: "发布订阅/观察者", desc: "发布者发事件，多个订阅者各自接收，彼此解耦", sim: "miniPubSub2" },
            { id: "circuit-breaker", name: "断路器模式", desc: "连续失败达阈值即跳闸停止重试，避免雪崩", sim: "miniCircuitBreaker" },
            { id: "promise-race", name: "Promise.race 竞速", desc: "多个异步任务赛跑，谁先完成就用谁的结果", sim: "miniPromiseRace" },
            { id: "di", name: "依赖注入", desc: "把依赖从外部传入而非内部硬编码，便于替换与测试", sim: "miniDI" }
        ]
    },
    datastruct: {
        title: "🗂️ 数据结构与校验",
        keywords: [
            { id: "queue-ds", name: "队列(FIFO)", desc: "先进先出的线性结构，用于缓冲与调度", sim: "miniQueueDS" },
            { id: "zod-schema", name: "Schema 校验", desc: "用 Schema 在运行时校验数据形状，同时可生成文档", sim: "miniZodSchema" },
            { id: "config-merge", name: "配置分层合并", desc: "多来源配置按优先级层层覆盖得到最终生效值", sim: "miniConfigMerge" },
            { id: "lazy-load", name: "延迟/惰性加载", desc: "用到时才加载模块或求值，缩短启动时间", sim: "miniLazyLoad" }
        ]
    },
    agentic: {
        title: "🤖 Agent 专属概念",
        keywords: [
            { id: "tool-partition", name: "工具并发分区", desc: "把一批工具按并发安全性贪心分组：安全的并行、不安全的串行", sim: "miniToolPartition" },
            { id: "perm-gate", name: "权限闸门", desc: "工具调用依次过多道闸门，任一拦截即止", sim: "miniPermGate" },
            { id: "fork-inherit", name: "Fork 上下文继承", desc: "父上下文字节级复制给子 agent，命中提示缓存", sim: "miniForkInherit" },
            { id: "hook-chain", name: "钩子责任链", desc: "多个钩子按优先级依次处理同一事件，任一可阻断", sim: "miniHookChain" },
            { id: "memory-class", name: "记忆分类与排除", desc: "只保存无法重新推导的信息，可重得的不进长期记忆", sim: "miniMemoryClass" },
            { id: "feature-flag", name: "功能开关", desc: "用开关控制功能启用，支持编译时消除与运行时灰度", sim: "miniFeatureFlag" }
        ]
    }
};

// 前置概念小模拟中文名登记（供详情区 🔬 按钮显示）
const PREREQ_SIM_LABELS = {
    miniLLMCall: "LLM 调用", miniToolUse: "工具调用", miniAsyncGen: "异步生成器", miniTokenWindow: "Token 与上下文窗口",
    miniFSM: "有限状态机", miniImmutable: "不可变状态流转", miniPubSub2: "发布订阅/观察者",
    miniCircuitBreaker: "断路器模式", miniPromiseRace: "Promise.race 竞速", miniDI: "依赖注入",
    miniQueueDS: "队列(FIFO)", miniZodSchema: "Schema 校验", miniConfigMerge: "配置分层合并", miniLazyLoad: "延迟/惰性加载",
    miniToolPartition: "工具并发分区", miniPermGate: "权限闸门", miniForkInherit: "Fork 上下文继承",
    miniHookChain: "钩子责任链", miniMemoryClass: "记忆分类与排除", miniFeatureFlag: "功能开关"
};

if (typeof window !== 'undefined') {
    window.PREREQ_SIM_LABELS = PREREQ_SIM_LABELS;
}

if (typeof module !== 'undefined') module.exports = { KNOWLEDGE_DATA, PREREQUISITE_DATA, PREREQ_SIM_LABELS };
