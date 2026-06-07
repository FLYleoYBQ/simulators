/**
 * 架构设计实战工作台 —— 案例数据（严格取材自课程第 10 章字幕）
 *
 * 两个案例，每个含「真实开发流程」四阶段：
 *   stage1 needs   需求澄清：从候选问题里挑该问的 → 收集功能/质量属性/约束三类需求
 *   stage2 api     API 设计四子步：识别实体 → 映射 URI → 资源表示 → 分配 HTTP 方法
 *   stage3 funcArch功能架构图：把服务拖到画布满足功能需求
 *   stage4 nonFunc 非功能精化：叠加构建块满足质量属性，直到达标
 *
 * 内容铁律：讲解只能来自该课字幕，不得凭空发挥。
 */

const CASES = {
    forum: {
        id: "forum",
        icon: "💬",
        title: "高可扩展讨论论坛",
        brief: "设计一个面向全球数百万用户的公共讨论论坛：发帖、评论、对帖子/评论顶或踩、首页展示最热帖子。",
        // ============ 阶段一：需求澄清 ============
        stage1: {
            intro: "客户只给了一句模糊的任务。作为架构师，第一步永远是「提问澄清」。从下面挑出该问的关键问题，把范围收窄。",
            // 该问的好问题（命中得分）+ 干扰项（跑题/实现细节过早）
            questions: [
                { id: "q-auth", text: "是任何人都能发帖/查看，还是只有登录用户能发帖？", good: true, why: "界定参与者与权限，是功能需求的起点。" },
                { id: "q-content", text: "一个帖子能包含什么？纯文本、图片还是视频？", good: true, why: "决定存储选型（文本 vs 对象存储）。" },
                { id: "q-popular", text: "「最热帖子」如何定义？怎么算热门？", good: true, why: "字幕明确：热度 = 24 小时内 顶数 − 踩数。" },
                { id: "q-comment", text: "评论是扁平列表还是树状结构？", good: true, why: "字幕确认：评论按时间顺序的扁平列表。" },
                { id: "q-scale", text: "预期用户规模与流量峰值如何？", good: true, why: "驱动可扩展性这一关键质量属性。" },
                { id: "q-color", text: "首页按钮用什么颜色？", good: false, why: "这是 UI 细节，不是架构阶段该问的。" },
                { id: "q-lang", text: "后端必须用哪种编程语言？", good: false, why: "属于实现/约束细节，设计初期应推迟。" },
                { id: "q-font", text: "帖子正文用什么字体渲染？", good: false, why: "纯前端表现，与架构无关。" }
            ],
            mustPick: 5, // 需选出的好问题数
            // 澄清后得到的需求（分三类，供展示「收集成果」）
            functional: [
                "用户可注册、登录后才能发帖/投票/评论",
                "可创建帖子：标题 + 话题标签 + 含文本与图片的正文",
                "可对任意帖子评论，评论按时间顺序扁平排列",
                "用户可随时删除自己的帖子或评论",
                "登录用户可对帖子/评论 顶(upvote) 或 踩(downvote)",
                "首页展示「过去 24 小时」最热帖子（热度=顶−踩）"
            ],
            quality: [
                { k: "可扩展性", v: "从极低流量增长到百万用户，需扛住突发峰值" },
                { k: "性能", v: "每次交互在数百毫秒内响应" },
                { k: "可用性", v: "三个 9 即可（非银行级关键系统）" },
                { k: "一致性 vs 可用性", v: "帖子/评论/投票 优先可用性，牺牲强一致" },
                { k: "持久性", v: "数据除非显式删除否则永不丢失" }
            ],
            constraints: ["真实系统可能有云厂商/技术栈约束，本设计中忽略"],
            // CAP 关键决策点
            capDecision: {
                question: "对于帖子/评论/投票数据，在「一致性」与「可用性」之间，你选哪个？",
                options: [
                    { id: "ap", label: "优先可用性 (AP)", correct: true, feedback: "✅ 正确。用户不在意是否看到全球最新的票数，优先可用性能提升性能与体验。" },
                    { id: "cp", label: "优先一致性 (CP)", correct: false, feedback: "❌ 偏保守。论坛不是银行，强一致会拖慢性能；字幕选择 AP。" }
                ]
            }
        },
        // ============ 阶段二：API 设计 ============
        stage2: {
            intro: "需求清楚后定义 REST API。课程的四子步：① 识别实体 → ② 映射 URI → ③ 定义资源表示 → ④ 分配 HTTP 方法。",
            entities: ["用户 User", "帖子 Post", "图片 Image", "评论 Comment", "投票 Vote"],
            // HTTP 方法分配题：每个操作选正确动词
            endpoints: [
                { op: "用户注册 / 登录", correct: "POST", why: "登录需在消息体里传密码（Https 自动加密），且语义上是「创建会话/令牌」→ POST。", trap: "GET 会把密码暴露在 URL 中。" },
                { op: "创建帖子", correct: "POST", why: "创建资源 → POST。" },
                { op: "查看帖子 / 帖子列表", correct: "GET", why: "读取资源 → GET。" },
                { op: "删除帖子", correct: "DELETE", why: "删除资源 → DELETE。" },
                { op: "为帖子发表评论", correct: "POST", why: "在 /posts/{id}/comments 下创建子资源 → POST。" },
                { op: "顶 / 踩 帖子或评论", correct: "POST", why: "创建一条投票记录 → POST。" },
                { op: "上传图片", correct: "POST", why: "图片放消息体上传 → POST；取图用 GET 图片 URL。" }
            ],
            methods: ["GET", "POST", "PUT", "DELETE"],
            // 关键观察
            observation: {
                title: "关键观察：API 分页",
                text: "首页活跃帖可能成千上万，绝不能一次全加载到浏览器。必须用 API 分页（每页 20 条），前端可用「无限滚动」包装。评论同理。",
                quiz: {
                    q: "面对「首页可能有上万帖子」且「数百毫秒响应」的要求，API 该怎么设计？",
                    options: [
                        { id: "page", label: "分页，每页返回 20 条", correct: true, feedback: "✅ 正确。分页限制单次数据量，满足性能要求。" },
                        { id: "all", label: "一次返回全部帖子", correct: false, feedback: "❌ 会拖垮浏览器与延迟，违反性能要求。" }
                    ]
                }
            }
        },
        // ============ 阶段三：功能架构图 ============
        stage3: {
            intro: "先忽略质量属性，只用最少的服务满足功能需求。从右侧组件库把需要的服务拖（点击）到画布。",
            // 正确应放入的功能组件（命中得分），加干扰项
            palette: [
                { id: "webapp", name: "Web App 服务", icon: "🌐", need: true, why: "服务静态/动态内容到用户浏览器。" },
                { id: "user-svc", name: "用户服务 + SQL", icon: "👤", need: true, why: "注册/登录；用户与密码安全表示存 SQL 表。" },
                { id: "post-svc", name: "帖子&评论服务 + NoSQL", icon: "📝", need: true, why: "帖子结构开放用 NoSQL；评论结构相近合并进同一服务便于联查。" },
                { id: "object-store", name: "对象存储 (图片)", icon: "🖼️", need: true, why: "存帖子图片；浏览器按 URL 直接取图。" },
                { id: "vote-svc", name: "投票服务 + DB", icon: "👍", need: true, why: "单独记录每票(用户ID+实体ID+±1+时间戳)，防重复投票、支持 24h 窗口统计。" },
                { id: "rank-svc", name: "排名服务 + 读优化库", icon: "📊", need: true, why: "用「物化视图」模式从投票库与帖子库拉数据，算出排好序的热门帖。" },
                { id: "ml-svc", name: "推荐 ML 服务", icon: "🤖", need: false, why: "需求里没有个性化推荐，属过度设计。" },
                { id: "chat-svc", name: "实时聊天服务", icon: "💬", need: false, why: "论坛需求不含实时聊天，跑题了。" }
            ],
            // 连线/数据流关键点（用判断题表达，避免过度复杂的拖拽连线）
            insights: [
                { q: "评论应该独立成一个微服务，还是并入帖子服务？", options: [
                    { id: "merge", label: "并入帖子服务（同库）", correct: true, feedback: "✅ 评论结构与帖子相近且更简单，合并便于「帖子+评论」一起加载。" },
                    { id: "split", label: "独立微服务+独立库", correct: false, feedback: "❌ 字幕选择合并以保持简单、便于联查（虽然拆分也不算错，但本案取合并）。" }
                ]},
                { q: "投票为什么不能只维护一个计数器？", options: [
                    { id: "record", label: "要按用户记录每票，防重复投+支持24h窗口", correct: true, feedback: "✅ 计数器无法防一人多投，也无法做 24h 滑动窗口统计。" },
                    { id: "counter", label: "计数器就够了", correct: false, feedback: "❌ 无法限制每人只投一次，也无法做时间窗统计。" }
                ]},
                { q: "首页热门帖如何高效地跨「投票库」和「帖子库」聚合？", options: [
                    { id: "materialized", label: "排名服务 + 物化视图（读优化库）", correct: true, feedback: "✅ 用物化视图模式，由排名服务预先算好排序结果供直接读取。" },
                    { id: "realtime", label: "每次请求都实时 JOIN 两个库", correct: false, feedback: "❌ 实时跨库连接+排序代价高昂，且没有强一致要求。" }
                ]},
                { q: "排名（24h 滑动窗口、代价高、无需实时精确）适合用什么处理方式？", options: [
                    { id: "batch", label: "批处理：每 10~60 分钟跑一次", correct: true, feedback: "✅ 无严格实时要求 + 计算昂贵 → 批处理最合适。" },
                    { id: "stream", label: "每来一票就实时重排全部帖子", correct: false, feedback: "❌ 持续重算排名极其昂贵且无必要。" }
                ]}
            ]
        },
        // ============ 阶段四：非功能精化 ============
        stage4: {
            intro: "功能能跑了，但还没满足质量属性。逐项叠加构建块，把右侧「质量仪表」从未达标拉到达标。",
            // 每个质量目标 → 应采取的措施（可多选命中）
            goals: [
                {
                    id: "scalability", name: "可扩展性", icon: "📈", start: 30, target: 80,
                    measures: [
                        { id: "lb", name: "各服务前置负载均衡", good: true, gain: 25, why: "按各服务流量独立横向扩展。" },
                        { id: "gateway", name: "API 网关解耦前后端", good: true, gain: 15, why: "前端与内部结构解耦，提升组织可扩展性。" },
                        { id: "shard", name: "帖子/评论库分片", good: true, gain: 20, why: "帖子按 postID 哈希分片；评论按 (postID,commentID) 复合索引范围分片。" },
                        { id: "buy-bigger", name: "只把数据库换成更贵的单机", good: false, gain: -10, why: "垂直扩展有物理上限，无法应对百万级。" }
                    ]
                },
                {
                    id: "performance", name: "性能", icon: "🚀", start: 35, target: 80,
                    measures: [
                        { id: "cdn", name: "图片/静态页走 CDN", good: true, gain: 25, why: "边缘节点就近分发图片，显著降页面加载延迟。" },
                        { id: "cache", name: "API 网关缓存热门帖", good: true, gain: 20, why: "高峰期少数热帖被大量浏览，缓存几分钟刷新一次。" },
                        { id: "index", name: "数据库加索引(postID/复合索引)", good: true, gain: 15, why: "常数时间定位帖子/批量取评论。" },
                        { id: "broker", name: "投票经消息代理异步汇总总票数", good: true, gain: 15, why: "把票数缓冲进消息代理，削峰后慢慢更新帖子的总顶/总踩字段。" }
                    ]
                },
                {
                    id: "availability", name: "高可用 & 持久性", icon: "🛡️", start: 30, target: 80,
                    measures: [
                        { id: "replica", name: "数据库/消息代理/服务 多副本复制", good: true, gain: 25, why: "实例或分片崩溃可切换，且天然带读性能与持久性。" },
                        { id: "multi-dc", name: "多数据中心 + 全局负载均衡", good: true, gain: 25, why: "区域灾难可切换，顺带让系统更靠近全球用户。" },
                        { id: "ap-config", name: "数据库配置为 AP（可用+分区容忍）", good: true, gain: 15, why: "贯彻先前「可用性优先」的取舍，配合滚动备份保证不丢数据。" },
                        { id: "single", name: "全部跑在单台超级服务器上", good: false, gain: -15, why: "单点故障，违背高可用。" }
                    ]
                }
            ]
        }
    },

    ecommerce: {
        id: "ecommerce",
        icon: "🛒",
        title: "电商市场平台",
        brief: "设计面向全球数千万用户的电商市场：商家上架/管理商品，买家浏览、搜索、下单购买。注意有「商家」和「买家」两类参与者。",
        stage1: {
            intro: "这个系统有两类参与者：商家与买家，必须分别澄清。挑出该问的关键问题。",
            questions: [
                { id: "q-product-type", text: "卖的是数字商品还是有库存的实物商品？", good: true, why: "字幕确认：有限库存的实物商品。" },
                { id: "q-merchant-ops", text: "商家能对已有商品做哪些操作？", good: true, why: "界定商家功能：创建/改属性/改库存/看数据。" },
                { id: "q-merchant-data", text: "要给商家提供哪些销售数据（分析）？", good: true, why: "引出实时在看人数 + 历史/预测趋势分析需求。" },
                { id: "q-buyer-reg", text: "买家必须注册才能浏览购买吗？", good: true, why: "字幕确认：浏览无需注册。" },
                { id: "q-search", text: "需要提供怎样的商品搜索能力？", good: true, why: "搜索按标题/类目/描述，是买家核心功能。" },
                { id: "q-checkout", text: "结账流程哪些部分需要我们设计？", good: true, why: "购物车纯客户端；含税总价、下单、支付/物流交第三方。" },
                { id: "q-logo", text: "平台 Logo 该怎么设计？", good: false, why: "品牌视觉，与架构无关。" },
                { id: "q-review", text: "评论评分系统的星星动画怎么做？", good: false, why: "字幕明确商品评论不在本设计范围内。" }
            ],
            mustPick: 5,
            functional: [
                "商家：注册登录、创建商品、改属性、改库存、查看商品数据（商品管理系统）",
                "商家：仪表盘看实时在看人数 + 历史与预测趋势（分析）",
                "买家：浏览 + 按标题/类目/描述搜索商品（店面，免注册）",
                "买家：结账——看含税总价、填配送/支付、一键下单",
                "下单后全程邮件 + 推送通知；购物车 100% 在客户端",
                "支付与物流可外包给第三方 API"
            ],
            quality: [
                { k: "商家·可扩展性", v: "仅数百商家、数千商品、更新很少 → 要求低" },
                { k: "商家·性能/可用", v: "P50<1s 可接受；可用性 99.5% 够用" },
                { k: "商家·一致性", v: "商品/库存偏 CP（必须看到最准数据）" },
                { k: "买家·可扩展性", v: "数千万用户、大促峰值 → 要求极高" },
                { k: "买家·性能", v: "店面 P50<200ms、P99<500ms；结账 P99<1s" },
                { k: "买家·一致性", v: "店面偏 AP（有数据就行），库存偏 CP（不能超卖）" },
                { k: "买家·可用", v: "无对外 SLA，但内部至少四个 9" }
            ],
            constraints: ["支付、物流外包第三方 API；购物车存于客户端"],
            capDecision: {
                question: "同一个电商系统里，商家侧（库存/商品）和买家侧（店面浏览）应如何做一致性取舍？",
                options: [
                    { id: "split", label: "商家侧 CP、买家侧 AP（差异化）", correct: true, feedback: "✅ 正确。商家要准（不能超卖→CP），买家要随时可浏览（→AP）。同系统不同角色取舍相反。" },
                    { id: "allcp", label: "整个系统统一强一致 CP", correct: false, feedback: "❌ 会牺牲买家侧的可用性与性能；字幕做差异化取舍。" }
                ]
            }
        },
        stage2: {
            intro: "电商案例用「序列图」梳理需求后，API 较技术性，课程略过细节。这里聚焦关键决策与方法。",
            entities: ["商家 Merchant", "商品 Product", "库存 Inventory", "订单 Order", "图片 Image"],
            endpoints: [
                { op: "商家注册 / 登录", correct: "POST", why: "创建会话/令牌 + 凭据走消息体 → POST。" },
                { op: "创建新商品", correct: "POST", why: "创建资源 → POST。" },
                { op: "更新商品属性 / 价格", correct: "PUT", why: "更新已有资源 → PUT。" },
                { op: "更新商品库存", correct: "PUT", why: "更新已有库存记录 → PUT。" },
                { op: "浏览商品列表", correct: "GET", why: "读取且需分页 → GET。" },
                { op: "搜索商品", correct: "GET", why: "读取查询结果且分页 → GET。" },
                { op: "提交订单（下单）", correct: "POST", why: "创建订单 → POST。" }
            ],
            methods: ["GET", "POST", "PUT", "DELETE"],
            observation: {
                title: "关键工具：序列图",
                text: "面对两类参与者、多个外部服务、众多功能时，用序列图把每条用户旅程（商家上架、买家浏览、买家结账）的交互逐步画清，确保不漏需求。",
                quiz: {
                    q: "结账时要不要一直占着用户连接，等支付确认+物流安排都完成再回复？",
                    options: [
                        { id: "async", label: "收到库存服务响应即回确认，支付/物流异步进行", correct: true, feedback: "✅ 正确。不受第三方响应时延拖累，提升性能与可用性；代价是支付/物流问题事后用通知告知。" },
                        { id: "sync", label: "同步等全部完成再回复用户", correct: false, feedback: "❌ 依赖第三方及时响应，带来性能与可用性风险。" }
                    ]
                }
            }
        },
        stage3: {
            intro: "用微服务把商家、买家、下单的职责分到不同服务。把需要的服务拖（点击）到画布满足功能需求。",
            palette: [
                { id: "pms", name: "商品管理服务 + SQL", icon: "🏪", need: true, why: "商家 Web 管理台；SQL 存商家信息与凭据。" },
                { id: "product-svc", name: "商品服务 + NoSQL文档库", icon: "📦", need: true, why: "商品属性可选不一，用文档库；图片存对象存储。" },
                { id: "inventory-svc", name: "库存服务 + KV存储", icon: "🔢", need: true, why: "高性能键值存储读写每个商品库存。" },
                { id: "gateway", name: "API 网关", icon: "🚪", need: true, why: "Web 与移动端请求统一接入，按来源路由到对应服务。" },
                { id: "search-svc", name: "商品搜索服务 + 文本搜索引擎", icon: "🔍", need: true, why: "CQRS 读模型：经消息代理接收商品更新，读优化库 + 文本索引，AP 优先。" },
                { id: "tax-svc", name: "税费服务", icon: "🧾", need: true, why: "按价格/类型/IP 定位算税；读价直连商品服务源头保一致。" },
                { id: "order-svc", name: "订单服务 (事件溯源)", icon: "📋", need: true, why: "订单状态以事件追加存储，便于审计与故障恢复。" },
                { id: "notify-svc", name: "通知服务", icon: "📧", need: true, why: "订阅订单事件发邮件/推送；暴露 API 给物流回调。" },
                { id: "analytics-svc", name: "分析服务 (Lambda架构)", icon: "📊", need: true, why: "速度层算实时在看人数，批处理层算历史与预测趋势。" },
                { id: "forum-svc", name: "论坛/社区服务", icon: "🗣️", need: false, why: "电商需求不含社区论坛，跑题。" }
            ],
            insights: [
                { q: "商家写密集要一致、买家读密集要可用，二者对商品库需求冲突，怎么解？", options: [
                    { id: "cqrs", label: "CQRS：拆出独立的商品搜索服务（读模型）", correct: true, feedback: "✅ 用 CQRS 把写路径(商品服务)与读路径(搜索服务)分开，经消息代理同步，各自优化。" },
                    { id: "one", label: "商家买家都直接打同一个商品库", correct: false, feedback: "❌ 读写争用 + 一致性/可用性需求冲突无法同时满足。" }
                ]},
                { q: "订单为什么用事件溯源(Event Sourcing)而不是直接覆盖订单记录？", options: [
                    { id: "es", label: "事件追加可审计 + 故障恢复 + 便于通知服务订阅", correct: true, feedback: "✅ 覆盖记录无法审计；事件溯源支持订单恢复服务续跑卡住的订单，通知服务也能订阅。" },
                    { id: "overwrite", label: "直接覆盖订单记录更简单", correct: false, feedback: "❌ 失去完整审计轨迹，且难做故障恢复。" }
                ]},
                { q: "订单服务计费后、通知物流前崩溃了，怎么兜底？", options: [
                    { id: "recovery", label: "订单恢复服务订阅事件，发现卡住的在途订单续跑", correct: true, feedback: "✅ 每个更新都带时间戳存在消息代理里，恢复服务可让订单从断点继续。" },
                    { id: "ignore", label: "让用户重新下单", correct: false, feedback: "❌ 体验差且可能重复扣款，违背可靠性。" }
                ]},
                { q: "商家分析既要实时在看人数、又要历史与预测趋势，用什么架构？", options: [
                    { id: "lambda", label: "Lambda 架构：速度层(实时) + 批处理层(历史/预测)", correct: true, feedback: "✅ 速度层出实时数、批处理层融合多源数据出趋势，正是 Lambda 的典型用例。" },
                    { id: "batch-only", label: "只用批处理", correct: false, feedback: "❌ 拿不到「当前在看人数」这种实时数据。" }
                ]}
            ]
        },
        stage4: {
            intro: "商家侧规模小、买家侧规模巨大，质量目标差异很大。分别叠加构建块把质量仪表拉到达标。",
            goals: [
                {
                    id: "merchant", name: "商家侧（小规模·重一致）", icon: "🏪", start: 40, target: 80,
                    measures: [
                        { id: "m-lb", name: "管理/商品/库存服务前置负载均衡+少量实例", good: true, gain: 20, why: "商家少、更新少，少量实例足够。" },
                        { id: "m-replica", name: "商家库主从复制(少量副本)", good: true, gain: 20, why: "高可用必备，但无需重度分片。" },
                        { id: "m-cp", name: "库存/商品库配置为 CP", good: true, gain: 25, why: "商家必须看到最准的商品/库存数据。" },
                        { id: "m-overshard", name: "商家库重度分片成上百片", good: false, gain: -10, why: "仅数千商品，过度分片是浪费。" }
                    ]
                },
                {
                    id: "storefront", name: "买家店面（海量·重可用/性能）", icon: "🔍", start: 25, target: 85,
                    measures: [
                        { id: "s-autoscale", name: "服务负载均衡 + 自动扩缩", good: true, gain: 20, why: "大促/闪购峰值时大幅横向扩展。" },
                        { id: "s-replica-ap", name: "搜索/税费库多副本 + 配置为 AP", good: true, gain: 20, why: "店面可用性优先于一致性。" },
                        { id: "s-thumb-cdn", name: "生成缩略图 + CDN 分发", good: true, gain: 25, why: "列表用缩略图代替原图，再叠加 CDN，大幅降页面加载时延。" },
                        { id: "s-cache", name: "搜索服务加内存缓存热门查询", good: true, gain: 15, why: "热门查询不必反复打库。" }
                    ]
                },
                {
                    id: "checkout", name: "买家结账 & 全局", icon: "🌍", start: 35, target: 80,
                    measures: [
                        { id: "c-event", name: "事件驱动缓冲下单峰值", good: true, gain: 20, why: "订单缓冲进消息代理，按第三方处理能力消费。" },
                        { id: "c-kv", name: "库存用高性能 KV 存储", good: true, gain: 15, why: "结构简单无 Schema，天然高性能。" },
                        { id: "c-multi-dc", name: "多数据中心 + 全局负载均衡", good: true, gain: 25, why: "就近接入 + 区域故障可切换。" },
                        { id: "c-sync-third", name: "同步等待第三方支付/物流完成", good: false, gain: -15, why: "受第三方时延拖累，损害性能与可用性。" }
                    ]
                }
            ]
        }
    }
};

if (typeof window !== 'undefined') window.CASES = CASES;
if (typeof module !== 'undefined') module.exports = { CASES };
