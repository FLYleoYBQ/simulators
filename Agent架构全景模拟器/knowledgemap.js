/**
 * 知识图谱页面 - 6 个页签完整内容（Agent 架构全景 · 解码 Claude Code / Agent Harness）
 *
 * 每个 tab 对应一个函数，返回 HTML 字符串：
 *   story    故事串讲——一个生活化比喻串起全部 10 个模块
 *   overview 整体架构——分层架构图
 *   journey  数据流时序——一个完整请求的全过程
 *   layers   分层对照——对照表
 *   decision 选型决策——决策树
 *   practice 实战清单——清单卡
 *
 * 关键词词典 glossary 决定了哪些标签（tech / arch-node / seq-tag）可点击查看说明。
 * 硬性约束：story / overview / journey（以及其余 tab）中出现的每一个
 *   class="tech" / class="arch-node" / class="seq-tag" 文本，都必须在 glossary 里有同名词条。
 */

const KnowledgeMap = {};

// ==================== 0. 故事串讲 ====================
KnowledgeMap.story = function() {
    return `
        <div class="story-wrap">
            <div class="story-intro">
                <h2>📖 把天才关进玻璃房，再给它装上手脚</h2>
                <p>想象你雇来一位智商极高、博学无边的天才，却把他关在一间封闭的玻璃房里：
                他能动脑、会说话，但<b>没有手脚、没有记忆、看不见也碰不到外面的世界</b>。
                <span class="tech">LLM</span> 就是这位天才。要让他真正替你干活，你得在玻璃房外搭一整套工作间——
                给他装上机械手（工具）、门口配上保安（权限）、墙上挂白板和档案柜（上下文与记忆）、
                教他分身术（子智能体）、再接上对外的电话线（MCP/Bridge），最后用一颗永不停跳的心脏
                （主循环）驱动这一切。这套工作间，就是 <span class="tech">Agent Harness</span>。
                读完这 11 章，你就掌握了 Claude Code 的全部架构。</p>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第1章</span>🧠 雇来一位玻璃房里的天才</h3>
                <p class="story-text">
                    起初你只是和这位天才聊天。后来你发现，当你不再问他「告诉我答案」，而是问他
                    「该<b>做什么</b>、用<b>哪个工具</b>、传<b>什么参数</b>」时，他就从一个聊天伙伴变成了
                    <span class="tech">推理引擎</span>——一个会编排外部世界的任务大脑。他输出的不再是闲聊，
                    而是结构化的 <span class="tech">工具调用</span> 指令。但天才本人碰不到工具，于是你需要一层运行时来替他
                    执行指令、回灌结果。最朴素的做法是 <span class="tech">简单封装</span>：写个
                    <code>while(调API; 解析; 执行工具)</code> 的小循环。可它假设一切理想——不超时、格式永远对、窗口无限大。
                    真实世界没这么温柔，于是真正的 <span class="tech">Agent Harness</span> 必须直面流式、权限、上下文、
                    错误恢复、状态、扩展六大工程挑战。它们的设计取舍，几乎都能追溯到同一组 <span class="tech">五大设计原则</span>。
                </p>
                <div class="story-quote">📚 涉及知识：智能体编程新范式、Harness vs 简单封装、五大设计原则</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第2章</span>🫀 给天才装上一颗心脏</h3>
                <p class="story-text">
                    工作间的心脏是 <span class="tech">AsyncGenerator 主循环</span>：一个 <code>while(true)</code> 的异步生成器，
                    一圈圈地转——建请求 → 流式调模型 → 抽出工具调用 → 过权限 → 执行 → 把结果回灌进对话 → 判定继续还是停。
                    心跳的每一拍叫一个 <span class="tech">Turn</span>。循环不会永远转，模型给出纯文本回复、或触发错误/中断时就停，
                    系统枚举了 <span class="tech">十种终止原因</span>。为了让这颗心脏在 CLI、IDE、SDK、服务器里都能跳，
                    系统把「调模型、压缩消息、生成 UUID」等 I/O 抽象成 <span class="tech">QueryDeps</span> 接口注入进来，
                    这正是 <span class="tech">依赖注入</span> 的威力：生产注入真实 I/O，测试注入假实现。
                    而每转一圈，循环不会原地改字段，而是整体替换出一个全新的 <span class="tech">不可变 State</span> 对象——
                    这种 <span class="tech">State 状态转换</span> 让每一次变化都可追溯、可回滚。
                </p>
                <div class="story-quote">📚 涉及知识：异步生成器主循环、Turn 生命周期、十种终止原因、QueryDeps 依赖注入、State 状态转换模型</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第3章</span>🦾 锻造一副标准化的机械手</h3>
                <p class="story-text">
                    天才要动手，就得有工具。每件工具都遵循同一份类型契约——<span class="tech">Tool 协议</span>：
                    必填 name、description、<span class="tech">inputSchema</span>（用 <span class="tech">Zod</span> 描述参数）、execute，
                    外加只读/并发安全/破坏性等行为声明。为了少写样板，工厂函数 <span class="tech">buildTool</span> 自动补默认值，
                    而默认值采用 <span class="tech">fail-closed</span>：宁可假设最危险（串行 + 需确认），也不放过隐患。
                    所有工具汇总在 <span class="tech">工具注册表</span> 这个单一事实来源里，可按 <span class="tech">Feature Flag</span> 条件注册、
                    可延迟加载、发给模型前还能按权限过滤。其中最万能也最危险的是 <span class="tech">BashTool</span>——
                    同一条 git 命令既可能安全也可能要命。当模型一口气吐出多个工具调用时，
                    <span class="tech">StreamingToolExecutor</span> 按 <span class="tech">并发安全</span> 做 <span class="tech">并发分区</span>：
                    安全的并行跑、不安全的串行跑，既快又不打架。
                </p>
                <div class="story-quote">📚 涉及知识：Tool 五要素协议、buildTool 工厂、工具注册、BashTool、并发分区与流式执行器</div>
            </div>

            <div class="story-chapter warn">
                <h3><span class="ch-num">第4章</span>🛡️ 门口设四道安检</h3>
                <p class="story-text">
                    天才有了手，更得有人盯着他别乱来。每个工具调用执行前，都要穿过
                    <span class="tech">四阶段权限管线</span>：<span class="tech">validateInput</span>（输入校验）→
                    <span class="tech">checkPermissions</span>（工具权限）→ <span class="tech">PreToolUse</span>（钩子前置拦截）→
                    <span class="tech">canUseTool</span>（用户确认）。任一道闸门拒绝，后面就不再跑——这是 Fail Fast 的纵深防御。
                    决策所需的模式、规则、历史都打包在 <span class="tech">PermissionContext</span> 里传递；
                    一次性授权用 <span class="tech">ResolveOnce</span> 实现，像一张单程机票，兑换后他人再也用不了。
                    松紧度由 <span class="tech">权限模式</span> 谱系控制，从「每次确认」到「全部放行」。
                    对付 shell 命令这种上下文相关的风险，<span class="tech">Bash 分类器</span> 用 <span class="tech">Promise.race</span>
                    让前缀规则与模型分类赛跑，谁先出结果用谁——兼顾精度与延迟。
                </p>
                <div class="story-quote">📚 涉及知识：四阶段权限管线、PermissionContext 与 ResolveOnce、五种权限模式、Bash 推测分类器</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第5章</span>🧬 天才的基因与记忆宫殿</h3>
                <p class="story-text">
                    工作间的脾性来自配置。启动时系统从六个来源加载并按优先级层层覆盖，这就是 <span class="tech">六层配置</span>，
                    像基因一样决定行为。但基因也可能被污染：项目级配置会随 Git 提交，clone 一个恶意仓库就可能被注入坏配置，
                    于是安全检查里系统性排除项目级配置，这叫 <span class="tech">供应链防御</span>。要不要重新部署就能开关功能？
                    <span class="tech">功能开关</span> 分编译时与运行时两层搞定。运行时状态由极简的 <span class="tech">状态管理 store</span> 托管，
                    更新接收 (prev)=>next 函数、用引用相等避免无谓通知。记忆则分两类：当前对话是 <span class="tech">工作记忆</span>，
                    跨会话沉淀的是 <span class="tech">长期记忆</span>，<span class="tech">四种记忆类型</span> 构成闭合分类，黄金法则是只存「无法重新推导」的信息。
                    记忆以带 frontmatter 的 Markdown 存进 <span class="tech">memdir</span>，<span class="tech">CLAUDE.md</span> 充当索引。
                    系统还会在后台基于 <span class="tech">Fork</span> 做 <span class="tech">记忆提取</span>，并继承父级提示命中 <span class="tech">prompt cache</span>，省钱又省时。
                </p>
                <div class="story-quote">📚 涉及知识：六层配置、供应链防御、功能开关、状态 store、四种记忆类型、记忆文件格式、自动记忆提取、缓存感知记忆</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第6章</span>🪟 给有限的脑容量瘦身</h3>
                <p class="story-text">
                    天才的脑容量有上限。每一轮都要把完整历史（系统提示 + 对话 + 工具结果）重新打包发给他，
                    历史只增不减，迟早撞上 <span class="tech">上下文窗口</span> 的天花板。系统用 <span class="tech">四级压缩</span> 从便宜到贵逐级应对：
                    先 <span class="tech">Snip</span> 裁掉旧工具结果，再 <span class="tech">MicroCompact</span> 微压缩，再 <span class="tech">Collapse</span> 折叠，
                    最后才动用最贵的 <span class="tech">AutoCompact</span> 全量摘要。摘要质量靠 <span class="tech">压缩提示工程</span> 兜底，
                    严格约束输出格式，保住关键决策与未完成任务、丢弃可重得的细节。系统还主动做 <span class="tech">令牌预算</span> 追踪，
                    逼近阈值就预警。万一压缩反复失败，<span class="tech">压缩断路器</span> 在连续 3 次失败后跳闸退出，绝不陷入死循环。
                </p>
                <div class="story-quote">📚 涉及知识：上下文窗口约束、四级渐进压缩、压缩提示工程、令牌预算追踪、压缩断路器</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第7章</span>🪝 在墙上凿出可插拔的孔</h3>
                <p class="story-text">
                    你想在不改源码的前提下，往工作间的关键节点塞自定义逻辑。<span class="tech">Hook</span> 就是这些插孔：
                    它本质是 <span class="tech">观察者模式</span> + <span class="tech">责任链</span>——每个事件是信号，多个钩子按优先级依次监听，任一可阻断传播。
                    系统在 <span class="tech">26 个生命周期事件</span> 上开了扩展点，从 SessionStart 到 Stop、从 <span class="tech">PreToolUse</span> 到 PreCompact 无所不包。
                    钩子不只是返回退出码，而是输出 <span class="tech">钩子响应协议</span> 这种结构化 JSON，能批准/拦截工具、改写输入、注入上下文。
                    既然钩子可能来自第三方，系统用 <span class="tech">三层安全</span> 守住：独立进程隔离、10 秒超时、屏蔽来自项目仓库的钩子。
                </p>
                <div class="story-quote">📚 涉及知识：五种钩子类型与执行模型、26 个生命周期事件、钩子响应协议、钩子配置与三层安全</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第8章</span>👥 天才学会了分身术</h3>
                <p class="story-text">
                    任务太大，一个人忙不过来，于是天才学会分身。<span class="tech">AgentTool</span> 让主 Agent 能「调用另一个 Agent」：
                    派发子任务，子 Agent 独立跑完把摘要带回，实现递归组合。系统内置覆盖探索/规划/执行/验证的 <span class="tech">内置 Agent</span>。
                    要并行又不浪费 token？<span class="tech">Fork</span> 把父上下文字节级复制给多个子 agent，因继承
                    <span class="tech">renderedSystemPrompt</span> 而命中 <span class="tech">prompt cache</span>，还带递归深度防护。
                    为防失控，<span class="tech">子智能体隔离</span> 用全局禁止列表裁掉子 Agent 的危险能力。
                    更大规模时上 <span class="tech">Coordinator</span> 协调器：它「只编排不执行」，把任务派给多个 <span class="tech">Worker</span>，
                    Worker 之间靠 <span class="tech">mailbox</span> 收发消息、用 <span class="tech">Scratchpad</span> 共享中间产物。
                </p>
                <div class="story-quote">📚 涉及知识：AgentTool 架构、四种内置 Agent、Fork 缓存安全并行、子智能体隔离、Coordinator、Worker 寻址与协作</div>
            </div>

            <div class="story-chapter warn">
                <h3><span class="ch-num">第9章</span>🔌 给天才接上外线电话</h3>
                <p class="story-text">
                    玻璃房不能与世隔绝。<span class="tech">Skill</span> 是介于工具与插件之间的可复用能力，用 <span class="tech">SKILL.md</span>
                    （frontmatter + prompt 模板）声明，零配置可用、有配置强大；按内置→用户→项目分层加载。
                    一组相关工具+技能+配置可打包成 <span class="tech">插件</span> 分发给生态。要接外部工具服务器，就用 <span class="tech">MCP</span> 标准协议：
                    连接按 <span class="tech">五态连接</span> 状态机管理，断了能重连；外部工具经发现→映射→注册三步融入系统，
                    并用 <span class="tech">三段命名</span>（mcp__服务器__工具）避免冲突，对主循环透明。如果说 MCP 是 Agent 与工具服务器的方言，
                    那 <span class="tech">Bridge</span> 就是 Agent 与整个外部世界（VS Code/JetBrains/Claude.ai）双向通信的通用语言。
                </p>
                <div class="story-quote">📚 涉及知识：技能系统架构、SKILL.md、技能分层加载、插件系统、MCP 五态连接、MCP 三段命名集成、Bridge 双向通信</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第10章</span>⚙️ 把工作间打磨成精密仪器</h3>
                <p class="story-text">
                    能跑还不够，要又快又省又稳。<span class="tech">QueryEngine</span> 拥有查询生命周期与会话状态，让交互式
                    <span class="tech">REPL</span> 与 <span class="tech">无头 SDK</span> 共享同一套经验证的路径。<span class="tech">StreamingToolExecutor</span>
                    流到即执行，最大化吞吐。<span class="tech">启动性能优化</span> 用并行预取 + 延迟加载把启动从 160ms 压到 65ms。
                    <span class="tech">成本追踪</span> 按输入/输出/缓存分别计价，实时累计花费；<span class="tech">缓存优化策略</span>
                    从系统提示稳定性、子 Agent 继承、消息不可变三维度榨取 <span class="tech">prompt cache</span> 命中率。
                    动手前先想清楚的 <span class="tech">Plan 模式</span> 只用只读工具收集信息、由验证 Agent 审查计划；
                    <span class="tech">工作流与调度</span> 则用 cron/触发器把多步骤自动化。
                </p>
                <div class="story-quote">📚 涉及知识：QueryEngine 生命周期、流式并发执行、启动优化、成本追踪、缓存策略、Plan 模式、工作流与调度</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第11章</span>🏗️ 亲手组装一台最小 Harness</h3>
                <p class="story-text">
                    最后，你把前面的零件亲手拼成一台能跑的机器：先搭 <span class="tech">AsyncGenerator 主循环</span>（心脏），
                    再用 <span class="tech">buildTool</span> 造工具（双手），接上 <span class="tech">四阶段权限管线</span>（护栏），
                    挂上 <span class="tech">上下文窗口</span> 管理与压缩（工作记忆瘦身）、记忆系统（<span class="tech">长期记忆</span>），
                    凿上 <span class="tech">Hook</span> 扩展点，最终按数据流接线跑通一次完整任务。生产环境还要补上 <span class="tech">可观测性</span>
                    四层：结构化日志 → 聚合指标 → 用 query_chain_id 串联子 Agent 的分布式追踪 → 异常检测。
                    什么时候该上 Harness？只做「输入→输出」的转换用 <span class="tech">简单封装</span> 足矣；
                    需要「观察→思考→行动→再观察」的自主循环，才请出 <span class="tech">Agent Harness</span>。
                </p>
                <div class="story-quote">📚 涉及知识：六步组装最小 Harness、选型决策与运行时选择、可观测性四层</div>
            </div>

            <div class="story-summary">
                <h3>🎯 三条贯穿全局的法则</h3>
                <p><b>1. 大脑与躯干分离</b>：LLM 只负责推理，Harness 负责一切「动手」——工具、权限、记忆、扩展都是躯干。换大脑（换模型）不必重写躯干。</p>
                <p><b>2. 安全默认、纵深防御</b>：从 fail-closed 工具默认值，到四阶段权限管线，再到钩子三层安全与 MCP 多层防御，危险永远要过好几道闸门。</p>
                <p><b>3. 缓存与不可变是省钱的钥匙</b>：不可变 State 让回滚安全，renderedSystemPrompt 的稳定让 prompt cache 命中，Fork 继承让并行不翻倍付费。</p>
            </div>
        </div>
    `;
};

// ==================== 1. 整体架构 ====================
KnowledgeMap.overview = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:14px;color:var(--text-dim);font-size:13px">
                从宏观俯瞰 Agent Harness 的分层结构：上层是入口，往下依次是驱动核心、能力、安全、记忆，
                最底是面向外部世界的扩展。每个节点可点击查看说明。
            </p>
            <div class="arch-map">
                <div class="arch-tier" style="border-left-color:var(--blue)">
                    <div class="arch-tier-title">
                        <span>🚪 入口层（表现层）</span>
                        <span style="font-size:11px;color:var(--text-dim)">用户与外部如何接入 Agent</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">CLI</div>
                        <div class="arch-node">REPL</div>
                        <div class="arch-node">无头 SDK</div>
                        <div class="arch-node">Ink 渲染</div>
                        <div class="arch-node">Bridge</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--purple)">
                    <div class="arch-tier-title">
                        <span>🫀 查询内核（驱动核心）</span>
                        <span style="font-size:11px;color:var(--text-dim)">驱动任务自主推进的心脏</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">QueryEngine</div>
                        <div class="arch-node">AsyncGenerator 主循环</div>
                        <div class="arch-node">Turn</div>
                        <div class="arch-node">QueryDeps</div>
                        <div class="arch-node">不可变 State</div>
                        <div class="arch-node">十种终止原因</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--green)">
                    <div class="arch-tier-title">
                        <span>🦾 工具与执行层（能力层）</span>
                        <span style="font-size:11px;color:var(--text-dim)">Agent 真正动手的能力</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">Tool 协议</div>
                        <div class="arch-node">buildTool</div>
                        <div class="arch-node">工具注册表</div>
                        <div class="arch-node">BashTool</div>
                        <div class="arch-node">StreamingToolExecutor</div>
                        <div class="arch-node">并发分区</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--red)">
                    <div class="arch-tier-title">
                        <span>🛡️ 权限与安全层</span>
                        <span style="font-size:11px;color:var(--text-dim)">每个危险操作前的纵深防御</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">四阶段权限管线</div>
                        <div class="arch-node">PermissionContext</div>
                        <div class="arch-node">ResolveOnce</div>
                        <div class="arch-node">权限模式</div>
                        <div class="arch-node">Bash 分类器</div>
                        <div class="arch-node">供应链防御</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--yellow)">
                    <div class="arch-tier-title">
                        <span>🧬 上下文与记忆层</span>
                        <span style="font-size:11px;color:var(--text-dim)">工作记忆瘦身 + 长期记忆沉淀</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">上下文窗口</div>
                        <div class="arch-node">四级压缩</div>
                        <div class="arch-node">压缩断路器</div>
                        <div class="arch-node">令牌预算</div>
                        <div class="arch-node">四种记忆类型</div>
                        <div class="arch-node">CLAUDE.md</div>
                        <div class="arch-node">prompt cache</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--blue)">
                    <div class="arch-tier-title">
                        <span>👥 协调与扩展层</span>
                        <span style="font-size:11px;color:var(--text-dim)">多智能体协作 + 对外世界连接</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">AgentTool</div>
                        <div class="arch-node">Fork</div>
                        <div class="arch-node">Coordinator</div>
                        <div class="arch-node">Worker</div>
                        <div class="arch-node">Hook</div>
                        <div class="arch-node">Skill</div>
                        <div class="arch-node">MCP</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--green)">
                    <div class="arch-tier-title">
                        <span>⚙️ 工程基础设施层</span>
                        <span style="font-size:11px;color:var(--text-dim)">让系统又快又省又可观测</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">功能开关</div>
                        <div class="arch-node">启动性能优化</div>
                        <div class="arch-node">成本追踪</div>
                        <div class="arch-node">缓存优化策略</div>
                        <div class="arch-node">可观测性</div>
                        <div class="arch-node">工作流与调度</div>
                    </div>
                </div>
            </div>
        </div>
    `;
};

// ==================== 2. 数据流时序 ====================
KnowledgeMap.journey = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:14px;color:var(--text-dim);font-size:13px">
                一次完整的请求，如何从用户回车出发，穿过主循环、权限、工具，再把结果回灌给模型，最终给出回复。
                这是 Agent Harness 「观察→思考→行动→再观察」一圈心跳的全过程。
            </p>
            <div class="seq-diagram">
                <div class="seq-actors">
                    <div class="seq-actor">👤 用户</div>
                    <div class="seq-actor">🫀 主循环</div>
                    <div class="seq-actor">🧬 上下文</div>
                    <div class="seq-actor">🤖 LLM</div>
                    <div class="seq-actor">🛡️ 权限</div>
                    <div class="seq-actor">🦾 执行器</div>
                    <div class="seq-actor">🪝 钩子</div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">① 输入</div>
                    <div class="seq-content">
                        👤 用户 <span class="seq-arrow">→</span> 🫀 主循环：回车提交一条指令，进入一个新 <span class="seq-tag">Turn</span>
                        <span class="seq-tag">QueryEngine</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">② 预处理</div>
                    <div class="seq-content">
                        🫀 主循环 <span class="seq-arrow">→</span> 🧬 上下文：组装系统提示 + 历史 + 工具定义，按需触发
                        <span class="seq-tag">四级压缩</span> 让 token 落回 <span class="seq-tag">上下文窗口</span> 内
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">③ 建请求</div>
                    <div class="seq-content">
                        🧬 上下文 <span class="seq-arrow">→</span> 🤖 LLM：发出 API 请求，稳定的
                        <span class="seq-tag">renderedSystemPrompt</span> 命中 <span class="seq-tag">prompt cache</span>，只为新增 token 付费
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">④ 流式响应</div>
                    <div class="seq-content">
                        🤖 LLM <span class="seq-arrow">→</span> 🫀 主循环：以 <span class="seq-tag">AsyncGenerator 主循环</span> 流式接收增量，
                        边到边渲染，并解析出一批 <span class="seq-tag">工具调用</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">⑤ 分区调度</div>
                    <div class="seq-content">
                        🫀 主循环 <span class="seq-arrow">→</span> 🦾 执行器：<span class="seq-tag">StreamingToolExecutor</span> 按
                        <span class="seq-tag">并发安全</span> 做 <span class="seq-tag">并发分区</span>，安全的并行、不安全的串行
                    </div>
                </div>
                <div class="seq-step" style="border-left-color:var(--red)">
                    <div class="seq-time">⑥ 安检</div>
                    <div class="seq-content">
                        🦾 执行器 <span class="seq-arrow">→</span> 🛡️ 权限：每个工具过 <span class="seq-tag">四阶段权限管线</span>，
                        其中 <span class="seq-tag">PreToolUse</span> 调用 <span class="seq-tag">Hook</span> 做前置拦截
                    </div>
                </div>
                <div class="seq-step" style="border-left-color:var(--yellow)">
                    <div class="seq-time">⑦ 确认</div>
                    <div class="seq-content">
                        🛡️ 权限 <span class="seq-arrow">→</span> 👤 用户：依当前 <span class="seq-tag">权限模式</span>，危险操作弹确认；
                        Bash 命令交给 <span class="seq-tag">Bash 分类器</span> 快速判定
                    </div>
                </div>
                <div class="seq-step" style="border-left-color:var(--green)">
                    <div class="seq-time">⑧ 执行</div>
                    <div class="seq-content">
                        🦾 执行器：放行后真正执行工具（如 <span class="seq-tag">BashTool</span> 跑命令、读写文件），收集输出
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">⑨ 回灌</div>
                    <div class="seq-content">
                        🦾 执行器 <span class="seq-arrow">→</span> 🫀 主循环：把工具结果作为 tool_result 注入对话，
                        整体替换出新的 <span class="seq-tag">不可变 State</span> 进入下一圈
                    </div>
                </div>
                <div class="seq-step" style="border-left-color:var(--green)">
                    <div class="seq-time">⑩ 收尾</div>
                    <div class="seq-content">
                        🫀 主循环：若本轮模型给出纯文本回复（无工具调用），命中 <span class="seq-tag">十种终止原因</span> 之一，
                        循环结束并把答案交给 👤 用户；否则带着新结果再调 🤖 LLM
                    </div>
                </div>
            </div>
        </div>
    `;
};

// ==================== 3. 分层对照 ====================
KnowledgeMap.layers = function() {
    return `
        <div class="map-section active">
            <h3 style="color:var(--blue);font-size:14px;margin:14px 0 8px">📊 对照表一：Harness vs 简单封装</h3>
            <table class="kg-table">
                <tr>
                    <th>工程挑战</th><th>简单封装（玩具级）</th><th>Agent Harness（工业级）</th>
                </tr>
                <tr><td>响应方式</td><td class="bad">等整段返回再处理</td><td class="good">流式增量，边到边渲染</td></tr>
                <tr><td>安全边界</td><td class="bad">无，直接执行工具</td><td class="good">四阶段权限管线 + 确认</td></tr>
                <tr><td>上下文</td><td class="bad">假设窗口无限</td><td class="good">四级压缩 + 令牌预算</td></tr>
                <tr><td>错误恢复</td><td class="bad">报错即崩</td><td class="good">断路器 + 重试 + 终止判定</td></tr>
                <tr><td>状态管理</td><td class="bad">散落变量</td><td class="good">不可变 State 整体替换</td></tr>
                <tr><td>扩展性</td><td class="bad">改源码</td><td class="good">钩子 / 技能 / MCP / 插件</td></tr>
                <tr><td>适用</td><td>一次性「输入→输出」转换</td><td>多轮自主「观察→行动」循环</td></tr>
            </table>

            <h3 style="color:var(--yellow);font-size:14px;margin:24px 0 8px">📊 对照表二：四级渐进压缩（从便宜到贵）</h3>
            <table class="kg-table">
                <tr>
                    <th>级别</th><th>策略</th><th>做什么</th><th>代价 / 触发时机</th>
                </tr>
                <tr><td>L1</td><td class="good">Snip 裁剪</td><td>裁掉旧的、可重得的工具结果</td><td class="good">最便宜，最先触发</td></tr>
                <tr><td>L2</td><td>MicroCompact 微压缩</td><td>轻量缩减、维护缓存边界</td><td>较便宜</td></tr>
                <tr><td>L3</td><td>Collapse 折叠</td><td>折叠大段内容、可选恢复</td><td>中等</td></tr>
                <tr><td>L4</td><td class="bad">AutoCompact 全量摘要</td><td>整段重写为结构化摘要</td><td class="bad">最贵，最后才动用</td></tr>
            </table>

            <h3 style="color:var(--green);font-size:14px;margin:24px 0 8px">📊 对照表三：Fork vs Coordinator 两种多智能体模式</h3>
            <div class="layer-compare">
                <div class="layer-row header">
                    <div>维度</div><div>类型</div><div>Fork 模式</div><div>Coordinator 模式</div>
                </div>
                <div class="layer-row">
                    <div class="layer-name">协作形态</div><div class="layer-l4">并行</div>
                    <div>同质：同一上下文分叉出多个分身</div><div>异质：中央调度长流程</div>
                </div>
                <div class="layer-row">
                    <div class="layer-name">上下文</div><div class="layer-l4">继承</div>
                    <div class="good">字节级复制父级，命中 prompt cache</div><div>各 Worker 独立上下文</div>
                </div>
                <div class="layer-row">
                    <div class="layer-name">协调者</div><div class="layer-l4">角色</div>
                    <div>无中心，子任务对等</div><div>协调器只编排不执行</div>
                </div>
                <div class="layer-row">
                    <div class="layer-name">通信</div><div class="layer-l4">方式</div>
                    <div>结果摘要回灌父级</div><div>mailbox 收发 + Scratchpad 共享</div>
                </div>
                <div class="layer-row">
                    <div class="layer-name">适用</div><div class="layer-l4">场景</div>
                    <div class="good">同任务并行加速</div><div class="good">大规模异质任务编排</div>
                </div>
            </div>

            <h3 style="color:var(--purple);font-size:14px;margin:24px 0 8px">📊 对照表四：扩展机制谱系（从轻到重）</h3>
            <table class="kg-table">
                <tr>
                    <th>机制</th><th>定位</th><th>载体</th><th>面向人群</th>
                </tr>
                <tr><td>Hook 钩子</td><td>生命周期注入逻辑</td><td>Shell 命令 / HTTP 端点</td><td>运维 / 高级用户</td></tr>
                <tr><td>Skill 技能</td><td>可复用 prompt 能力</td><td>SKILL.md 模板</td><td>高级用户</td></tr>
                <tr><td>插件 Plugin</td><td>带生命周期的工具包</td><td>标准目录结构</td><td>生态开发者</td></tr>
                <tr><td>MCP 服务器</td><td>外部工具协议</td><td>mcp__server__tool</td><td>第三方服务</td></tr>
                <tr><td>Bridge 桥接</td><td>与外部世界双向通信</td><td>IDE / 平台通道</td><td>IDE / 平台集成</td></tr>
            </table>
        </div>
    `;
};

// ==================== 4. 选型决策 ====================
KnowledgeMap.decision = function() {
    return `
        <div class="map-section active">
            <h3 style="color:var(--blue);font-size:14px;margin:14px 0 8px">🧭 决策树一：该上 Harness 还是简单 API 调用？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 任务是否需要「观察→思考→行动→再观察」的多轮循环？</div>
                <div class="tree-node a indent">❌ 否，只是一次性「输入→输出」转换 → 用 <span class="tech">简单封装</span> 即可，别过度工程</div>
                <div class="tree-node q indent">Q: 是 → 是否涉及有副作用的操作（改文件 / 跑命令 / 调外部）？</div>
                <div class="tree-node a indent2">❌ 纯读取分析 → 轻量 <span class="tech">Agent Harness</span>，权限可放宽</div>
                <div class="tree-node q indent2">Q: 是 → 是否需要成本 / 安全管控？</div>
                <div class="tree-node a indent3">✅ 需要 → 完整 <span class="tech">Agent Harness</span>（<span class="tech">四阶段权限管线</span> + <span class="tech">令牌预算</span>）</div>
                <div class="tree-node a indent3">➖ 内部可信场景 → Harness 但简化权限</div>
            </div>

            <h3 style="color:var(--green);font-size:14px;margin:24px 0 8px">👥 决策树二：Fork 还是 Coordinator？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 子任务是同质（相似）还是异质（差异大）？</div>
                <div class="tree-node a indent">🔁 同质且共享同一上下文 → <span class="tech">Fork</span>（继承 <span class="tech">renderedSystemPrompt</span> 命中 <span class="tech">prompt cache</span>）</div>
                <div class="tree-node q indent">Q: 异质 → 是否需要中央调度长流程？</div>
                <div class="tree-node a indent2">✅ 需要编排 / 汇总 / 多角色 → <span class="tech">Coordinator</span> + 多个 <span class="tech">Worker</span></div>
                <div class="tree-node q indent2">Q: 否 → 只是想委派一个独立子任务？</div>
                <div class="tree-node a indent3">✅ 单个委派 → 直接用 <span class="tech">AgentTool</span> 派发子 Agent</div>
                <div class="tree-node a indent3">⚠️ 任何情况都记得开 <span class="tech">子智能体隔离</span>，禁止递归失控</div>
            </div>

            <h3 style="color:var(--yellow);font-size:14px;margin:24px 0 8px">🪟 决策树三：token 逼近上限，选哪级压缩？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 历史里是否有大量旧的、可重得的工具结果？</div>
                <div class="tree-node a indent">✅ 有 → 先用最便宜的 <span class="tech">Snip</span> 裁掉它们</div>
                <div class="tree-node q indent">Q: 裁完仍偏高 → 想保留缓存边界做轻量缩减？</div>
                <div class="tree-node a indent2">✅ 是 → <span class="tech">MicroCompact</span> 微压缩</div>
                <div class="tree-node q indent2">Q: 还不够 → 内容可折叠且允许用户恢复？</div>
                <div class="tree-node a indent3">✅ 是 → <span class="tech">Collapse</span> 折叠</div>
                <div class="tree-node a indent3">❌ 仍超限 → 最后才动用最贵的 <span class="tech">AutoCompact</span> 全量摘要（连续失败 3 次触发 <span class="tech">压缩断路器</span>）</div>
            </div>

            <h3 style="color:var(--red);font-size:14px;margin:24px 0 8px">🪝 决策树四：需要扩展，选哪种机制？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 你想在生命周期节点拦截 / 改写 / 注入逻辑？</div>
                <div class="tree-node a indent">✅ 是 → 用 <span class="tech">Hook</span>（挂到 <span class="tech">PreToolUse</span> 等 <span class="tech">26 个生命周期事件</span>）</div>
                <div class="tree-node q indent">Q: 否 → 你想封装一段可复用的领域 prompt 能力？</div>
                <div class="tree-node a indent2">✅ 是 → 写一个 <span class="tech">Skill</span>（<span class="tech">SKILL.md</span> 模板）</div>
                <div class="tree-node q indent2">Q: 否 → 你要接入的是外部工具服务器吗？</div>
                <div class="tree-node a indent3">✅ 第三方工具 → 用 <span class="tech">MCP</span>（<span class="tech">三段命名</span> + 多层安全）</div>
                <div class="tree-node a indent3">📦 想打包分发一整套能力 → 做成 <span class="tech">插件</span></div>
            </div>
        </div>
    `;
};

// ==================== 5. 实战清单 ====================
KnowledgeMap.practice = function() {
    return `
        <div class="map-section active">
            <div class="checklist-grid">
                <div class="checklist-card">
                    <h3>🫀 主循环搭建清单</h3>
                    <ul>
                        <li>用 <span class="tech">AsyncGenerator 主循环</span> 实现 while(true)，每轮可暂停 / 恢复 / 取消</li>
                        <li>每轮流程固定：建请求 → 流式调模型 → 抽工具调用 → 过权限 → 执行 → 回灌结果</li>
                        <li>明确「无工具调用即结束」，并枚举完整的 <span class="tech">十种终止原因</span></li>
                        <li>跨迭代状态封装在 <span class="tech">不可变 State</span>，continue 处整体替换而非改字段</li>
                        <li>把模型调用 / 压缩 / UUID 等 I/O 抽象成 <span class="tech">QueryDeps</span> 注入，方便测试</li>
                        <li>核心逻辑环境无关，让 <span class="tech">REPL</span> 与 <span class="tech">无头 SDK</span> 共享同一路径</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🦾 工具系统清单</h3>
                    <ul>
                        <li>每个工具遵循 <span class="tech">Tool 协议</span>：name / description / <span class="tech">inputSchema</span> / execute 必填</li>
                        <li>用 <span class="tech">Zod</span> 定义 inputSchema，让校验、文档、类型同源于一份 Schema</li>
                        <li><span class="tech">buildTool</span> 默认值采用 <span class="tech">fail-closed</span>：未声明即按最危险处理</li>
                        <li>新工具显式声明 isReadOnly / isConcurrencySafe，默认串行 + 需确认</li>
                        <li>发送给模型前按权限过滤掉禁用工具，避免诱导调用</li>
                        <li>多工具调用交给 <span class="tech">StreamingToolExecutor</span> 按 <span class="tech">并发安全</span> 分区</li>
                    </ul>
                </div>
                <div class="checklist-card warn">
                    <h3>🛡️ 权限与安全清单</h3>
                    <ul>
                        <li>每个工具执行前必过 <span class="tech">四阶段权限管线</span>，任一阶段拒绝即短路（Fail Fast）</li>
                        <li>权限模式选择遵循最小权限：默认严格，按场景上调而非默认放行</li>
                        <li>Bash 命令解析语义而非匹配命令名，危险子命令（push --force 等）默认拒绝</li>
                        <li>⚠️ 安全敏感检查中系统性排除项目级配置，做好 <span class="tech">供应链防御</span></li>
                        <li>钩子在独立进程执行、设 10 秒超时、屏蔽来自项目仓库的钩子</li>
                        <li>MCP 工具来自第三方不可信，叠加作用域 + 服务器审批 + 白名单多层防御</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🪟 上下文与记忆清单</h3>
                    <ul>
                        <li>实时追踪 <span class="tech">令牌预算</span>，设多档阈值，逼近上限提前预警</li>
                        <li>压缩按 <span class="tech">四级压缩</span> 从便宜到贵逐级激活，能不摘要就不摘要</li>
                        <li>摘要严格约束输出格式，保住关键决策 / 约定 / 未完成任务</li>
                        <li>压缩连续失败用 <span class="tech">压缩断路器</span> 兜底，3 次失败跳闸退出，不死循环</li>
                        <li>长期记忆只存「无法重新推导」的信息，可重得的不进 <span class="tech">CLAUDE.md</span></li>
                        <li>记忆提取复用父级提示命中 <span class="tech">prompt cache</span>，并用节流控制频率</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>👥 多智能体协作清单</h3>
                    <ul>
                        <li>同质并行用 <span class="tech">Fork</span>，让子 agent 继承父上下文命中缓存</li>
                        <li>异质长流程用 <span class="tech">Coordinator</span>，协调器只编排不执行</li>
                        <li>始终开启 <span class="tech">子智能体隔离</span>：用全局禁止列表防止递归创建 Agent</li>
                        <li>按 Agent 类型裁剪工具集，子 Agent 不应拥有超出任务的能力</li>
                        <li>Worker 间通信用 mailbox，中间产物放 Scratchpad 共享</li>
                        <li>规划复杂变更先进 <span class="tech">Plan 模式</span>，只读探索 + 验证 Agent 审查后再执行</li>
                    </ul>
                </div>
                <div class="checklist-card warn">
                    <h3>⚙️ 生产工程清单</h3>
                    <ul>
                        <li>启动路径做 <span class="tech">启动性能优化</span>：并行预取 + 延迟加载，性能探针最先执行</li>
                        <li><span class="tech">成本追踪</span> 按输入 / 输出 / 缓存分别计价，实时累计并可设上限</li>
                        <li><span class="tech">缓存优化策略</span>：保证系统提示字节稳定、消息历史只追加不改</li>
                        <li>用 <span class="tech">功能开关</span> 做灰度 / A-B / 紧急禁用，编译时开关消除未启用代码</li>
                        <li>定时与多步骤任务交给 <span class="tech">工作流与调度</span>（cron / 触发器 / 后台任务）</li>
                        <li>上线 <span class="tech">可观测性</span> 四层：结构化日志 → 指标 → 分布式追踪 → 异常检测</li>
                    </ul>
                </div>
            </div>
        </div>
    `;
};

// ==================== 关键词词典（覆盖全部 tech/arch-node/seq-tag 标签）====================
KnowledgeMap.glossary = {
    'LLM': {
        name: 'LLM 大语言模型',
        desc: '基于 Transformer 架构的大规模预训练语言模型，是智能体的推理核心。',
        detail: '在 Claude Code 中，LLM 本身只负责推理——接收上下文、输出文本或结构化的工具调用指令，本身碰不到外部世界。它通过 Agent Harness 与工具系统交互。换大脑（换模型）不必重写躯干（Harness）。',
        usage: '智能体的"大脑"，负责理解任务、规划步骤、决定调用哪个工具'
    },
    'Agent Harness': {
        name: 'Agent Harness 智能体线束 / 执行框架',
        desc: '包裹大语言模型的运行时基础设施层，负责工具调度、权限管控、上下文管理、流式渲染等核心能力的编排与执行。',
        detail: '这是 Claude Code 最核心的架构概念，定义了 LLM 与外部世界交互的标准框架。比喻：给玻璃房里的天才（LLM）装上机械手（工具）、保安（权限）、白板档案柜（上下文与记忆）、分身术（子智能体）、外线电话（MCP）和一颗永不停跳的心脏（主循环）。',
        usage: '需要"观察→思考→行动→再观察"自主循环的场景'
    },
    '推理引擎': {
        name: '推理引擎',
        desc: '把 LLM 从"聊天伙伴"重新定位为"任务大脑"的视角：不问它要答案，而问它该做什么、用哪个工具、传什么参数。',
        detail: '当输入从"告诉我答案"变成结构化的工具调用编排请求时，LLM 输出的不再是闲聊，而是可执行的工具调用指令。这是 Agent 范式区别于普通对话的关键认知转变。',
        usage: '理解 Agent 编程范式的起点'
    },
    '简单封装': {
        name: '简单封装（玩具级 Agent）',
        desc: '最朴素的 Agent 实现：一个 while(调 API；解析；执行工具) 的小循环。',
        detail: '它假设一切理想——不超时、格式永远对、窗口无限大、工具永不出错。适合一次性"输入→输出"的转换任务。但真实世界没这么温柔，副作用操作、上下文上限、错误恢复都需要工业级处理。',
        usage: '仅做无副作用的一次性转换时足矣，别过度工程'
    },
    '五大设计原则': {
        name: '五大设计原则',
        desc: 'Agent Harness 设计取舍背后的一组核心原则，几乎所有工程决策都能追溯到它们。',
        detail: '贯穿全书的法则集中体现为三条：大脑与躯干分离（LLM 只推理，Harness 负责动手）；安全默认、纵深防御（危险操作要过好几道闸门）；缓存与不可变是省钱的钥匙（不可变 State 让回滚安全，稳定的 system prompt 命中缓存）。',
        usage: '指导如何在流式、权限、上下文、错误恢复、状态、扩展六大挑战间做取舍'
    },
    'AsyncGenerator 主循环': {
        name: 'AsyncGenerator 主循环',
        desc: '用 async function* 声明、以 while(true) 一圈圈转动的异步生成器，是驱动任务自主推进的"心脏"。',
        detail: '每转一圈：建请求 → 流式调模型 → 抽出工具调用 → 过权限 → 执行 → 把结果回灌进对话 → 判定继续还是停。通过 yield 逐步产出增量结果，可暂停/恢复/取消。是 Claude Code 流式输出的核心编程原语。',
        usage: '查询引擎和流式工具执行器都基于此模式'
    },
    'Turn': {
        name: 'Turn 轮次',
        desc: '对话主循环的一次完整迭代，从发送消息到模型、到接收完整响应，即心跳的一拍。',
        detail: '一个用户请求可能触发多个 Turn——当模型需要调用工具时，执行结果回灌后会进入新的 Turn 再次调模型，直到模型给出不含工具调用的纯文本回复为止。',
        usage: '衡量一次任务消耗的迭代次数与 token'
    },
    '十种终止原因': {
        name: '十种终止原因',
        desc: '主循环不会永远转，系统枚举了完整的十种停止条件。',
        detail: '最核心的判定是：模型给出纯文本回复（无工具调用，stop_reason=end_turn）即结束；其余包括用户中断、达到最大轮次、触发错误、被钩子拦截、达到 token 上限等。完整枚举终止原因是工业级 Harness 区别于玩具的标志之一。',
        usage: '保证循环可控、不会失控空转'
    },
    'QueryDeps': {
        name: 'QueryDeps 依赖注入接口',
        desc: '把"调模型、压缩消息、生成 UUID"等 I/O 抽象成接口注入进主循环，而非硬编码。',
        detail: '生产环境注入真实 I/O 实现，测试环境注入假实现。这正是依赖注入的威力，让核心循环逻辑与具体运行环境解耦，可在 CLI、IDE、SDK、服务器里复用同一套经验证的路径。',
        usage: '让主循环可测试、跨环境复用'
    },
    '依赖注入': {
        name: '依赖注入 (Dependency Injection)',
        desc: '把组件依赖的外部能力作为参数从外部传入，而不是在内部直接创建。',
        detail: '在 Harness 中体现为 QueryDeps：模型调用、上下文压缩、ID 生成等都通过接口注入。好处是解耦与可测——生产注入真实实现，测试注入 mock，核心逻辑一字不改。',
        usage: '提升可测试性与环境适配能力'
    },
    'State 状态转换': {
        name: 'State 状态转换模型',
        desc: '主循环每转一圈不原地修改字段，而是整体替换出一个全新的不可变 State 对象。',
        detail: '这种"转换而非修改"让每一次变化都可追溯、可回滚，并配合 prompt cache 友好的消息不可变策略。continue 处整体替换出新 State 进入下一圈。',
        usage: '保证状态变化安全、可回滚、可审计'
    },
    '不可变 State': {
        name: '不可变 State',
        desc: '跨迭代的运行时状态被封装在不可变对象里，更新时整体替换而非就地改字段。',
        detail: '不可变性让回滚安全（保留旧 State 即可恢复现场），也让消息历史只追加不修改，从而最大化命中 prompt cache。是"缓存与不可变是省钱钥匙"原则的体现。',
        usage: '可靠的状态管理与缓存优化'
    },
    'QueryEngine': {
        name: 'QueryEngine 查询引擎',
        desc: '管理完整对话生命周期（从接收用户输入到输出最终回复）的核心引擎。',
        detail: '协调模型调用、工具执行和上下文管理，封装了与 Anthropic Messages API 的所有通信细节。让交互式 REPL 与无头 SDK 共享同一套经过验证的执行路径。',
        usage: '统一交互式与无头两种运行形态的内核'
    },
    'CLI': {
        name: 'CLI 命令行界面',
        desc: 'Claude Code 的主要交互入口，基于终端的文本界面。',
        detail: '使用 Ink 框架渲染 React 组件，负责参数解析、REPL 初始化和用户输入捕获。是表现层（入口层）的核心组成。',
        usage: '用户从终端启动并与 Agent 交互的入口'
    },
    'REPL': {
        name: 'REPL 交互式循环',
        desc: 'Read-Eval-Print Loop，Claude Code 的主界面循环。',
        detail: '持续接收用户输入、执行处理、渲染输出，形成交互闭环。基于 Ink 框架渲染。与无头 SDK 共享 QueryEngine 同一套内核逻辑。',
        usage: '人机交互式的主工作界面'
    },
    '无头 SDK': {
        name: '无头 SDK (Headless SDK)',
        desc: '没有终端界面、供程序化调用的运行形态。',
        detail: '与交互式 REPL 共享同一套 QueryEngine 与主循环路径，区别只在于输入输出渠道。核心逻辑做到环境无关，是依赖注入设计带来的红利。',
        usage: '在 CI、服务端、自动化脚本中嵌入 Agent 能力'
    },
    'Ink 渲染': {
        name: 'Ink 渲染框架',
        desc: '基于 React 的终端 UI 渲染框架。',
        detail: 'Claude Code 用它将 React 组件树渲染为终端文本输出，是表现层的核心技术。让终端 UI 也能用组件化、声明式的方式构建。',
        usage: '把 React 组件渲染成终端界面'
    },
    'Bridge': {
        name: 'Bridge 桥接模式',
        desc: 'Agent 与整个外部世界（VS Code、JetBrains、Claude.ai）双向通信的通用语言。',
        detail: '如果说 MCP 是 Agent 与工具服务器之间的方言，那 Bridge 就是 Agent 与外部宿主环境双向通信的协议，支持权限回调和状态同步，常配合 JWT 做安全认证。',
        usage: 'IDE / 平台集成时的双向通信通道'
    },
};

// ---- 工具系统 ----
KnowledgeMap.glossary['Tool 协议'] = {
    name: 'Tool 协议（工具接口）',
    desc: '所有工具必须遵循的标准类型契约，是工具系统的单一契约。',
    detail: '必填 name、description、inputSchema（用 Zod 描述参数）、execute；外加行为声明 isEnabled / isReadOnly / isConcurrencySafe / isDestructive / checkPermissions 等。统一协议让注册、过滤、权限判定、并发调度都能以一致方式处理任意工具。',
    usage: '定义一件新工具时必须实现的标准接口'
};
KnowledgeMap.glossary['inputSchema'] = {
    name: 'inputSchema 输入模式',
    desc: '工具参数的结构化定义，用 Zod 描述。',
    detail: '让参数校验、文档生成、类型提示三者同源于一份 Schema。模型据此知道每个工具接受什么参数，运行时据此校验输入合法性。',
    usage: '声明工具接受的参数及其类型约束'
};
KnowledgeMap.glossary['Zod'] = {
    name: 'Zod 验证库',
    desc: '用于运行时类型校验的 TypeScript 库，工具的 inputSchema 用它定义。',
    detail: '每个工具的输入参数都通过 Zod Schema 验证，校验、文档、类型补全提示同源于同一份 Schema，避免三处各写一遍导致不一致。',
    usage: '定义并校验工具输入参数'
};
KnowledgeMap.glossary['buildTool'] = {
    name: 'buildTool 工具工厂函数',
    desc: '创建工具实例的统一工厂函数，为未显式定义的方法填充安全默认值。',
    detail: '为 isEnabled、isReadOnly、isConcurrencySafe、isDestructive 等未声明的方法补默认值，且默认值采用 fail-closed：宁可假设最危险（串行 + 需确认），也不放过隐患。减少样板代码的同时保证安全基线。',
    usage: '少写样板地批量造工具'
};
KnowledgeMap.glossary['fail-closed'] = {
    name: 'fail-closed 安全默认',
    desc: '当某项行为未显式声明时，默认按最危险的情况处理。',
    detail: 'buildTool 的默认值策略：未声明只读就当作会写、未声明并发安全就串行执行、未声明免确认就需要用户确认。"宁可错杀、不可放过"的纵深防御思路。',
    usage: '为工具属性提供安全的兜底默认值'
};
KnowledgeMap.glossary['工具注册表'] = {
    name: '工具注册表 (Tool Registry)',
    desc: '全局工具注册、发现与组装的中心模块，是工具的单一事实来源。',
    detail: '负责将内置工具与 MCP 动态工具合并，按名称排序后去重（内置工具优先）。可按 Feature Flag 条件注册、可延迟加载、发给模型前还能按权限过滤。',
    usage: '集中管理所有可用工具'
};
KnowledgeMap.glossary['BashTool'] = {
    name: 'BashTool',
    desc: '执行 shell 命令的工具，最万能也最危险。',
    detail: '同一条 git 命令既可能安全（git status）也可能要命（git push --force）。因此它的权限判定不能只看命令名，而要解析命令语义，交给 Bash 分类器处理。',
    usage: '运行任意 shell 命令'
};
KnowledgeMap.glossary['StreamingToolExecutor'] = {
    name: 'StreamingToolExecutor 流式工具执行器',
    desc: '以流式方式执行工具并在执行过程中实时渲染输出的模块。',
    detail: '当模型一口气吐出多个工具调用时，它按 concurrencySafe 做并发分区：安全的并行跑、不安全的串行跑，流到即执行，既快又不打架，最大化吞吐。',
    usage: '调度一批工具调用的并行/串行执行'
};
KnowledgeMap.glossary['并发分区'] = {
    name: '并发分区',
    desc: '把一批工具调用按并发安全性分组：安全的并行执行、不安全的串行执行。',
    detail: '采用贪心分组：遍历工具调用，并发安全的归入可并行组、其余串行。既榨取并行带来的速度，又避免有副作用的工具相互打架。',
    usage: '在保证安全的前提下加速多工具执行'
};
KnowledgeMap.glossary['并发安全'] = {
    name: '并发安全 (Concurrency Safe)',
    desc: '工具的属性之一，标记为并发安全的工具可被同时调度执行。',
    detail: '只读工具（如 Glob、Grep、读文件）通常并发安全，可并行；有写副作用的工具默认非并发安全，需串行以避免竞态。该属性驱动 StreamingToolExecutor 的分区决策。',
    usage: '决定工具能否与其他工具并行执行'
};
KnowledgeMap.glossary['工具调用'] = {
    name: '工具调用 (tool_use)',
    desc: '模型输出的结构化指令，指明要调用哪个工具、传什么参数。',
    detail: '模型流式响应里被解析出的 tool_use 块。主循环抽出它们、过权限、执行，再把结果作为 tool_result 回灌进对话。是 LLM 操控外部世界的唯一途径。',
    usage: '模型请求执行某个工具的载体'
};

// ---- 权限与安全 ----
KnowledgeMap.glossary['四阶段权限管线'] = {
    name: '四阶段权限管线',
    desc: '工具执行前依次穿过的四道闸门，任一拒绝即短路（Fail Fast）。',
    detail: '顺序为 validateInput（输入校验）→ checkPermissions（工具权限）→ PreToolUse（钩子前置拦截）→ canUseTool（用户确认）。这是纵深防御：危险操作要连过好几道关。',
    usage: '每个工具执行前的安全决策链'
};
KnowledgeMap.glossary['validateInput'] = {
    name: 'validateInput 输入校验',
    desc: '权限管线第一阶段：校验工具输入参数是否合法。',
    detail: '依据 inputSchema 等约束检查参数，非法输入在最前面就被挡下，避免把坏数据送进后续阶段。Fail Fast 的第一道关。',
    usage: '拦截不合法的工具输入'
};
KnowledgeMap.glossary['checkPermissions'] = {
    name: 'checkPermissions 工具权限检查',
    desc: '权限管线第二阶段：依据规则与权限模式判定该工具调用是否被允许。',
    detail: '结合 Always Deny > Always Allow > Always Ask 的规则优先级与当前权限模式做判定，决策所需的上下文打包在 PermissionContext 里传递。',
    usage: '基于规则判定工具是否放行'
};
KnowledgeMap.glossary['PreToolUse'] = {
    name: 'PreToolUse 工具执行前钩子',
    desc: '权限管线第三阶段，也是一种生命周期钩子：在工具执行前触发。',
    detail: '可用于修改输入参数或直接阻止执行。是钩子系统挂载到权限管线的扩展点，让用户能在不改源码的前提下前置拦截工具调用。',
    usage: '在工具执行前注入自定义校验/改写逻辑'
};
KnowledgeMap.glossary['canUseTool'] = {
    name: 'canUseTool 用户确认',
    desc: '权限管线第四阶段：向用户弹出确认对话框，由人最终拍板。',
    detail: '依当前权限模式决定是否需要确认；一次性授权通过 ResolveOnce 实现，确认后兑换即失效。是纵深防御的最后一道人工闸门。',
    usage: '危险操作执行前的人工确认'
};
KnowledgeMap.glossary['PermissionContext'] = {
    name: 'PermissionContext 工具权限上下文',
    desc: '包含当前权限模式、已授权规则和待处理检查的状态对象。',
    detail: '贯穿工具执行的权限决策流程，把判定所需的模式、规则、历史都打包在一起传递，使各阶段共享一致的决策依据。',
    usage: '在权限管线各阶段间传递决策上下文'
};
KnowledgeMap.glossary['ResolveOnce'] = {
    name: 'ResolveOnce 一次性授权',
    desc: '只能兑换一次的授权令牌，像一张单程机票。',
    detail: '用户授予一次性许可后，该许可被兑换即失效，他人或后续调用再也用不了。防止一次确认被反复滥用。',
    usage: '实现"仅此一次"的权限放行'
};
KnowledgeMap.glossary['权限模式'] = {
    name: '权限模式 (Permission Mode)',
    desc: '控制智能体自主执行级别的设置，构成从严到松的谱系。',
    detail: '从"每次确认"（ask）、"编辑自动放行"（auto-edit）到"完全自动"（full-auto / 全部放行）。遵循最小权限原则：默认严格，按场景上调而非默认放行。配合转录分类器可自动推断模式。',
    usage: '调节人工确认与自主执行的松紧度'
};
KnowledgeMap.glossary['Bash 分类器'] = {
    name: 'Bash 分类器',
    desc: '对 shell 命令做安全性分类的模块，用 Promise.race 兼顾精度与延迟。',
    detail: '让前缀规则匹配与模型分类赛跑，谁先出结果用谁：简单命令规则秒判，复杂命令交模型判语义。解析命令语义而非仅匹配命令名，危险子命令（如 push --force）默认拒绝。',
    usage: '判定一条 Bash 命令是否安全可自动放行'
};
KnowledgeMap.glossary['Promise.race'] = {
    name: 'Promise.race 竞速',
    desc: '同时发起多个异步任务，谁先完成就用谁的结果。',
    detail: 'Bash 分类器用它让"前缀规则匹配"与"模型分类"并行赛跑：规则命中就秒返、否则等模型给出语义判定。兼顾低延迟与高精度。',
    usage: '在多个候选结果中取最先到达的那个'
};
KnowledgeMap.glossary['供应链防御'] = {
    name: '供应链防御',
    desc: '在安全敏感检查中系统性排除项目级配置，防止恶意仓库注入坏配置。',
    detail: '项目级配置会随 Git 提交，clone 一个恶意仓库就可能被注入危险配置。因此涉及权限与安全的判定一律不信任项目级来源，只认更可信的全局/用户级配置。',
    usage: '抵御通过仓库配置发起的供应链攻击'
};

// ---- 配置与记忆 ----
KnowledgeMap.glossary['六层配置'] = {
    name: '六层配置优先级链',
    desc: '启动时从六个来源加载配置并按优先级层层覆盖，像基因一样决定行为。',
    detail: '低优先级到高优先级逐层覆盖，最终生效值取最高优先级者。核心是设置系统的多级模型：全局（~/.claude）、项目（.claude）、本地（.claude/settings.local.json）等层级叠加。注意：安全敏感项会系统性排除项目级来源（供应链防御）。',
    usage: '决定各项配置最终生效值的来源与覆盖关系'
};
KnowledgeMap.glossary['功能开关'] = {
    name: '功能开关 (Feature Flag)',
    desc: '控制特定功能代码是否启用的布尔开关，分编译时与运行时两层。',
    detail: '编译时通过 Bun define 注入布尔值，为 false 的分支经死代码消除被整段移除，减小产物体积；运行时门控（Runtime Gate）则编译时为 true、运行时还需额外条件（环境变量/服务端配置）才真正激活。',
    usage: '做灰度发布、A/B 实验、紧急禁用'
};
KnowledgeMap.glossary['Feature Flag'] = {
    name: 'Feature Flag 功能标志',
    desc: '编译时通过 Bun define 注入的布尔开关，控制功能代码是否包含在产物中。',
    detail: '标志为 false 时，其守卫的代码分支通过死代码消除被整段移除。工具注册表也可按 Feature Flag 条件注册工具。详见附录 C 功能标志速查表。',
    usage: '在编译期决定功能是否进入最终产物'
};
KnowledgeMap.glossary['状态管理 store'] = {
    name: '状态管理 store',
    desc: '极简的中心化运行时状态容器，配合 selector 模式高效订阅。',
    detail: '更新接收 (prev)=>next 函数返回新状态，用引用相等避免无谓通知；selector 模式让组件只订阅关心的状态子集，避免不必要的重渲染。',
    usage: '管理全局运行时状态'
};
KnowledgeMap.glossary['四种记忆类型'] = {
    name: '四种记忆类型',
    desc: '构成闭合分类的记忆体系：当前对话是工作记忆，跨会话沉淀的是长期记忆。',
    detail: '按"作用域 × 持续期"划分为四类（如会话内/跨会话、用户级/项目级），覆盖从临时上下文到持久知识的完整谱系。黄金法则：只存"无法重新推导"的信息，可重得的不进记忆。',
    usage: '区分不同生命周期与作用域的记忆'
};
KnowledgeMap.glossary['工作记忆'] = {
    name: '工作记忆',
    desc: '当前对话进行中的上下文，随会话存在、会话结束即逝。',
    detail: '即正在进行的对话历史本身，受上下文窗口约束，需要靠四级压缩来瘦身。与跨会话沉淀的长期记忆相对。',
    usage: '承载当前任务的即时上下文'
};
KnowledgeMap.glossary['长期记忆'] = {
    name: '长期记忆',
    desc: '跨会话持久化的知识，存进记忆文件系统，下次会话仍可用。',
    detail: '以带 frontmatter 的 Markdown 存进 memdir，CLAUDE.md 充当索引。只存"无法重新推导"的信息（用户偏好、项目约定等），可重得的细节不入库。',
    usage: '沉淀跨会话复用的偏好与项目知识'
};
KnowledgeMap.glossary['CLAUDE.md'] = {
    name: 'CLAUDE.md 记忆文件',
    desc: '记忆系统的核心载体与索引文件。',
    detail: '支持全局级（~/.claude/CLAUDE.md）、项目级（项目根目录）和目录级的嵌套层级。内容在每轮对话开始时通过记忆注入被合并进系统提示。只记录无法重新推导的关键信息。',
    usage: '声明并索引长期记忆内容'
};
KnowledgeMap.glossary['memdir'] = {
    name: 'memdir 记忆目录',
    desc: '存放长期记忆文件的目录，记忆以带 frontmatter 的 Markdown 落盘其中。',
    detail: '每条记忆是一份带 frontmatter 元数据的 Markdown，CLAUDE.md 充当索引串联它们。这种纯文本存储便于版本管理与人工审阅。',
    usage: '持久化记忆文件的存储位置'
};
KnowledgeMap.glossary['记忆提取'] = {
    name: '记忆提取 (Extract Memories)',
    desc: '会话结束时自动从对话内容中识别并抽取可复用知识，持久化到记忆系统。',
    detail: '系统在后台基于 Fork 做提取，子任务继承父级提示从而命中 prompt cache，省钱又省时；并用节流控制提取频率，避免频繁触发。',
    usage: '自动沉淀对话中产生的可复用知识'
};
KnowledgeMap.glossary['prompt cache'] = {
    name: 'prompt cache 提示缓存',
    desc: 'Anthropic API 对重复出现的系统提示和上下文前缀进行缓存的机制。',
    detail: '稳定的 renderedSystemPrompt 命中缓存后只为新增 token 付费，大幅降低延迟和成本。不可变消息历史、Fork 上下文继承都是为了保住缓存命中率。',
    usage: '降低重复上下文的延迟与费用'
};

// ---- 上下文管理 ----
KnowledgeMap.glossary['上下文窗口'] = {
    name: '上下文窗口 (Context Window)',
    desc: '模型单次请求可处理的最大 token 数量限制。',
    detail: '每轮都要把完整历史（系统提示 + 对话 + 工具结果）重新打包发给模型，历史只增不减，迟早撞上这道天花板。是所有上下文管理策略的根本约束。',
    usage: '约束一次请求能容纳多少上下文'
};
KnowledgeMap.glossary['四级压缩'] = {
    name: '四级渐进压缩',
    desc: '从便宜到贵逐级应对上下文膨胀的压缩策略：Snip → MicroCompact → Collapse → AutoCompact。',
    detail: '先 Snip 裁掉旧工具结果，再 MicroCompact 微压缩，再 Collapse 折叠，最后才动用最贵的 AutoCompact 全量摘要。能不摘要就不摘要，按需逐级激活。',
    usage: '在 token 逼近上限时分级释放空间'
};
KnowledgeMap.glossary['Snip'] = {
    name: 'Snip 裁剪（History Snip）',
    desc: '四级压缩中最便宜、最先触发的一级：裁掉旧的、可重得的工具结果。',
    detail: '对已处理的对话历史做智能裁剪，保留关键信息的同时大幅缩减 token 占用。旧工具结果通常可重新获取，优先裁它们代价最低。',
    usage: '低成本释放上下文空间'
};
KnowledgeMap.glossary['MicroCompact'] = {
    name: 'MicroCompact 微压缩',
    desc: '不触发完整压缩的轻量级缩减策略，维护缓存边界。',
    detail: '在 Snip 之后、仍偏高时使用。配合缓存式微压缩（Cached Micro Compact）维护 prompt cache 的边界标记，避免压缩导致缓存全面失效。',
    usage: '较便宜地进一步缩减上下文且少破坏缓存'
};
KnowledgeMap.glossary['Collapse'] = {
    name: 'Collapse 折叠（Context Collapse）',
    desc: '比传统压缩更激进的缩减策略，可折叠大段内容并允许用户恢复。',
    detail: '采用专门的折叠 UI 让用户感知被折叠的内容并可选择恢复。成本中等，在 MicroCompact 仍不够时使用。',
    usage: '折叠大段内容、保留可恢复入口'
};
KnowledgeMap.glossary['AutoCompact'] = {
    name: 'AutoCompact 全量摘要',
    desc: '四级压缩中最贵、最后才动用的一级：把整段历史重写为结构化摘要。',
    detail: '当对话接近 token 阈值时自动触发，无需用户手动干预。摘要质量靠压缩提示工程兜底，严格约束输出格式以保住关键决策与未完成任务。',
    usage: '其余手段都不够时整段重写为摘要'
};
KnowledgeMap.glossary['压缩提示工程'] = {
    name: '压缩提示工程',
    desc: '约束 AutoCompact 摘要质量的提示设计。',
    detail: '严格约束输出格式，保住关键决策、约定与未完成任务，丢弃可重新获取的细节。摘要不是随意缩写，而是有结构、有取舍的重写。',
    usage: '保证全量摘要不丢关键信息'
};
KnowledgeMap.glossary['令牌预算'] = {
    name: '令牌预算 (Token Budget)',
    desc: '对单次会话可用 token 总量进行规划和监控的管理机制。',
    detail: '实时追踪用量，设多档阈值，逼近上限提前预警并触发相应级别的压缩。主动管理而非被动撞墙。',
    usage: '预警与调度上下文资源'
};
KnowledgeMap.glossary['压缩断路器'] = {
    name: '压缩断路器',
    desc: '压缩反复失败时跳闸退出的保护机制，防止死循环。',
    detail: '借用断路器模式：连续 3 次压缩失败后跳闸，停止重试并安全退出，绝不陷入"压缩失败→再压缩→再失败"的死循环。',
    usage: '兜底压缩失败、避免无限重试'
};

// ---- 钩子系统 ----
KnowledgeMap.glossary['Hook'] = {
    name: 'Hook 钩子',
    desc: '在特定生命周期事件触发的用户自定义脚本或回调，本质是观察者模式 + 责任链。',
    detail: '让你在不改源码的前提下，往工作间的关键节点塞自定义逻辑。每个事件是信号，多个钩子按优先级依次监听，任一可阻断传播（责任链）。是 Claude Code 生命周期扩展的核心机制。',
    usage: '在生命周期节点拦截/改写/注入逻辑'
};
KnowledgeMap.glossary['26 个生命周期事件'] = {
    name: '26 个生命周期事件',
    desc: '系统开放给钩子的扩展点总数，从 SessionStart 到 Stop 全覆盖。',
    detail: '涵盖 SessionStart、PreToolUse、PostToolUse、PreCompact、Stop 等，从会话开始/结束到工具执行前后、压缩前等无所不包，让扩展能精确挂到任意关键时刻。',
    usage: '选择钩子挂载的具体时机'
};
KnowledgeMap.glossary['钩子响应协议'] = {
    name: '钩子响应协议',
    desc: '钩子返回的结构化 JSON，能批准/拦截工具、改写输入、注入上下文。',
    detail: '钩子不只是返回退出码，而是输出结构化响应：可决定放行还是阻断、可修改工具输入参数、可向对话注入额外上下文。比单纯的成功/失败码表达力强得多。',
    usage: '让钩子以结构化方式影响主流程'
};
KnowledgeMap.glossary['观察者模式'] = {
    name: '观察者模式',
    desc: '一个事件源（被观察者）状态变化时，通知所有订阅它的观察者。',
    detail: '钩子系统的底层模型之一：每个生命周期事件是信号源，注册在该事件上的多个钩子都会被依次通知。实现事件与处理逻辑的解耦。',
    usage: '事件驱动的解耦扩展'
};
KnowledgeMap.glossary['责任链'] = {
    name: '责任链模式',
    desc: '多个处理者排成一条链，请求沿链传递，任一处理者可处理或阻断。',
    detail: '钩子按优先级排成链，事件沿链传播，任一钩子可中止后续传播（如 PreToolUse 拦截工具）。与权限管线的 Fail Fast 短路是同一思路。',
    usage: '让多个钩子按序协作、可中断'
};
KnowledgeMap.glossary['三层安全'] = {
    name: '三层安全（钩子）',
    desc: '钩子来自第三方，用三道防线守住安全。',
    detail: '独立进程隔离（钩子在单独进程执行，崩溃不影响主程序）、10 秒超时（防止钩子卡死主流程）、屏蔽来自项目仓库的钩子（防止 clone 恶意仓库被注入钩子）。',
    usage: '安全地运行第三方钩子'
};

// ---- 子智能体与协调 ----
KnowledgeMap.glossary['AgentTool'] = {
    name: 'AgentTool 子智能体工具',
    desc: '让主 Agent 能"调用另一个 Agent"的工具，实现递归组合。',
    detail: '派发子任务给一个子 Agent，子 Agent 独立跑完把摘要带回主 Agent。把"调用一个 Agent"本身封装成一件工具，从而可以像调普通工具一样派发子任务。',
    usage: '派发独立子任务给子智能体'
};
KnowledgeMap.glossary['内置 Agent'] = {
    name: '四种内置 Agent',
    desc: '系统预置的、覆盖探索/规划/执行/验证的子智能体。',
    detail: '不同内置 Agent 各司其职：探索型收集信息、规划型拆解任务、执行型动手实现、验证型审查结果。Agent 来源分内置、用户、项目三种。',
    usage: '直接复用预置的专职子智能体'
};
KnowledgeMap.glossary['Fork'] = {
    name: 'Fork 模式 / Fork 子智能体',
    desc: '把父上下文字节级复制给多个子 agent 并行执行的模式。',
    detail: '子 agent 因继承 renderedSystemPrompt 而命中 prompt cache，并行又不浪费 token；带递归深度防护避免无限分叉。子智能体通过递归调用 Main Loop 实现嵌套执行。',
    usage: '同质子任务的缓存友好并行'
};
KnowledgeMap.glossary['renderedSystemPrompt'] = {
    name: 'renderedSystemPrompt 已渲染系统提示',
    desc: '渲染完成、字节稳定的系统提示文本，是命中 prompt cache 的关键。',
    detail: 'Fork 出的子 agent 继承父级的 renderedSystemPrompt，由于前缀字节完全一致，得以命中 prompt cache，让并行子任务不必重复为相同前缀付费。',
    usage: '让子任务继承并复用缓存前缀'
};
KnowledgeMap.glossary['子智能体隔离'] = {
    name: '子智能体隔离',
    desc: '用全局禁止列表裁掉子 Agent 的危险能力，防止失控。',
    detail: '子 Agent 不应拥有超出任务的能力（尤其是递归再创建 Agent 的能力）。通过全局禁止列表（如禁止子 Agent 再调 AgentTool）防止递归创建失控。',
    usage: '约束子智能体的能力边界'
};
KnowledgeMap.glossary['Coordinator'] = {
    name: 'Coordinator 协调器模式',
    desc: '多智能体协作中的中枢角色，"只编排不执行"。',
    detail: '把任务派给多个 Worker，负责任务分发、进度汇总和结果整合，自己不直接动手执行具体子任务。适合大规模异质任务的长流程编排。',
    usage: '中央调度多 Worker 的长流程'
};
KnowledgeMap.glossary['Worker'] = {
    name: 'Worker 工作者',
    desc: '在 Coordinator 模式中实际领任务、执行、回报的执行单元。',
    detail: '多个 Worker 并行领取协调器派发的任务，彼此之间靠 mailbox 收发消息、用 Scratchpad 共享中间产物，完成后向协调器回报。',
    usage: '实际执行协调器分发的子任务'
};
KnowledgeMap.glossary['mailbox'] = {
    name: 'mailbox 信箱',
    desc: 'Worker 之间收发消息的通信机制。',
    detail: '多 Worker 协作时通过 mailbox 异步收发消息，实现解耦的点对点/广播通信，配合 Scratchpad 完成团队协作。',
    usage: 'Worker 间的消息传递'
};
KnowledgeMap.glossary['Scratchpad'] = {
    name: 'Scratchpad 共享便笺',
    desc: '多个 Worker 共享中间产物的公共区域。',
    detail: '协作过程中产生的中间结果放入 Scratchpad 供其他 Worker 读取，避免重复劳动、便于汇总。与 mailbox 一起构成团队协作的基础设施。',
    usage: '共享多智能体协作的中间产物'
};

// ---- 技能与 MCP ----
KnowledgeMap.glossary['Skill'] = {
    name: 'Skill 技能',
    desc: '介于工具与插件之间的可复用能力，用 SKILL.md 声明，通过斜杠命令触发。',
    detail: '通过提示词模板和工具定义扩展智能体在特定领域的专业能力。零配置可用、有配置更强大；按内置→用户→项目分层加载。通过 slash command（如 /commit）触发调用。',
    usage: '封装可复用的领域 prompt 能力'
};
KnowledgeMap.glossary['SKILL.md'] = {
    name: 'SKILL.md 技能定义文件',
    desc: '声明一个技能的文件，由 frontmatter 元数据 + prompt 模板组成。',
    detail: 'frontmatter 描述技能名、触发方式、所需工具等元信息，正文是 prompt 模板。支持三级参数替换，让同一模板适配不同输入。',
    usage: '定义一个技能的元数据与提示模板'
};
KnowledgeMap.glossary['插件'] = {
    name: '插件 (Plugin)',
    desc: '把一组相关工具 + 技能 + 配置打包成标准目录结构，分发给生态。',
    detail: '带生命周期的工具包，面向生态开发者，按标准目录结构组织，便于安装、分发和复用。是比单个技能更重的扩展单元。',
    usage: '打包分发一整套能力给社区'
};
KnowledgeMap.glossary['MCP'] = {
    name: 'MCP 模型上下文协议',
    desc: 'Anthropic 定义的标准协议，允许外部工具服务器向模型提供上下文和可调用工具。',
    detail: 'Claude Code 实现了完整的 MCP 客户端。外部工具经发现→映射→注册三步融入系统，用三段命名（mcp__服务器__工具）避免冲突，对主循环透明。连接按五态状态机管理。',
    usage: '接入第三方外部工具服务器'
};
KnowledgeMap.glossary['五态连接'] = {
    name: 'MCP 五态连接',
    desc: 'MCP 连接的状态机：disconnected → connecting → connected → failed → reconnecting。',
    detail: '把连接生命周期建模为有限状态机，连接断了能自动迁移到 reconnecting 重连。状态机让连接管理清晰、可恢复。',
    usage: '管理与外部 MCP 服务器的连接生命周期'
};
KnowledgeMap.glossary['三段命名'] = {
    name: '三段式工具命名',
    desc: 'MCP 外部工具的命名规范：mcp__服务器名__工具名。',
    detail: '用三段式前缀给外部工具命名，避免与内置工具或不同服务器的同名工具冲突。命名拼装对主循环透明——主循环像调用普通工具一样调用 MCP 工具。',
    usage: '为外部工具生成无冲突的全局名'
};

// ---- 工程实践 ----
KnowledgeMap.glossary['启动性能优化'] = {
    name: '启动性能优化',
    desc: '用并行预取 + 延迟加载把启动从 160ms 压到 65ms。',
    detail: '性能探针最先执行；可并行的初始化任务并行预取；非必需模块延迟加载（用到才加载）。启动路径上的每一毫秒都精打细算。',
    usage: '缩短冷启动时间'
};
KnowledgeMap.glossary['成本追踪'] = {
    name: '成本追踪',
    desc: '按输入 / 输出 / 缓存分别计价，实时累计花费并可设上限。',
    detail: '不同 token 类型（输入、输出、缓存读/写）单价不同，分别计量后实时累计当前会话花费，支持设置成本上限。让用量与开销透明可控。',
    usage: '实时监控与限制 API 开销'
};
KnowledgeMap.glossary['缓存优化策略'] = {
    name: '缓存优化策略',
    desc: '从三个维度榨取 prompt cache 命中率。',
    detail: '系统提示字节稳定（renderedSystemPrompt 不抖动）、子 Agent 继承父上下文、消息历史只追加不修改。三者共同保证缓存前缀稳定，最大化命中。',
    usage: '提升 prompt cache 命中、降本'
};
KnowledgeMap.glossary['Plan 模式'] = {
    name: 'Plan 模式',
    desc: '"先想后做"的规划模式：进入后只允许使用只读工具收集信息。',
    detail: '由 Ultraplan 提供交互式规划界面，允许用户在执行前审查、修改、确认复杂任务计划；只用只读工具探索，由验证 Agent 审查计划后再执行。',
    usage: '复杂变更执行前的只读规划与审查'
};
KnowledgeMap.glossary['工作流与调度'] = {
    name: '工作流与调度',
    desc: '用 cron / 触发器 / 后台任务把多步骤任务自动化。',
    detail: '基于时间（cron）或事件驱动的调度机制，让智能体在无人值守时按计划执行多步骤工作流。涵盖工作流脚本与智能体触发器。',
    usage: '定时与多步骤任务的自动化编排'
};
KnowledgeMap.glossary['可观测性'] = {
    name: '可观测性四层',
    desc: '生产环境的四层观测体系：结构化日志 → 聚合指标 → 分布式追踪 → 异常检测。',
    detail: '结构化日志记录事件，聚合指标看整体趋势，用 query_chain_id 串联子 Agent 的分布式追踪定位跨 Agent 链路，异常检测主动发现问题。层层递进、由细到粗。',
    usage: '让线上系统可观测、可定位问题'
};

// ==================== 渲染入口 ====================
// 渲染指定 tab，未知 tab 给出占位提示
KnowledgeMap.render = function(tab) {
    const fn = KnowledgeMap[tab];
    if (typeof fn !== 'function') {
        return '<div style="padding:40px;text-align:center;color:var(--text-dim)">未知页签</div>';
    }
    return fn();
};

if (typeof window !== 'undefined') window.KnowledgeMap = KnowledgeMap;
