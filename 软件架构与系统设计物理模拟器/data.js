/**
 * 数据配置 - 软件架构与系统设计课程
 * 9 个模块，37 个知识点
 *
 * 每个知识点字段：
 *   num/name/level/concept/scenario/simulate  —— 基础字段
 *   prereq      —— 前置知识文字（学本知识点前应先具备什么、它建立在谁之上）
 *   prereqSims  —— 前置概念小模拟 key 列表（引用 minisim.js 中的 MiniSimulators 函数名）
 */

const KNOWLEDGE_DATA = {
    intro: {
        title: "架构基础",
        topics: {
            "arch-definition": {
                num: "001", name: "软件架构定义", level: "basic",
                concept: "软件架构是系统结构的高层描述，包含组件及其通信方式，是设计阶段的输出和实现阶段的输入",
                scenario: "任何软件项目的初始设计阶段",
                simulate: "archDefinition",
                prereq: "全课程起点，只需知道软件是「分阶段开发」的：先设计、再实现。架构正是设计阶段产出、给实现阶段当蓝图的那张「结构图」，明确组件有哪些、彼此怎么通信。",
                prereqSims: ["miniSdlc", "miniClientServer"]
            },
            "arch-drivers": {
                num: "002", name: "架构驱动因素", level: "basic",
                concept: "功能需求、质量属性和系统约束三大类需求共同驱动架构决策",
                scenario: "大规模系统设计的需求收集阶段",
                simulate: "archDrivers",
                prereq: "需先理解「软件架构定义」。架构不是凭空画的，而是被三类需求推着走：功能（系统要做什么）、质量属性（多快/多稳）、约束（不能碰什么）。先认清这三股驱动力。",
                prereqSims: ["miniSdlc", "miniUml"]
            },
            "feature-requirements": {
                num: "003", name: "功能需求收集", level: "basic",
                concept: "通过识别参与者、用例场景和事件交互流系统化地捕获功能需求",
                scenario: "产品需求文档编写、用例建模",
                simulate: "featureRequirements",
                prereq: "需先了解「架构驱动因素」里的功能需求一类。本节教你系统化地抓功能：先找参与者（谁用），再列用例（做什么），最后用交互流（请求-响应）串起来。",
                prereqSims: ["miniUml", "miniClientServer"]
            },
            "quality-attribute-reqs": {
                num: "004", name: "质量属性需求", level: "intermediate",
                concept: "质量属性必须可测量、需权衡取舍、需评估可行性",
                scenario: "非功能需求定义、架构权衡分析",
                simulate: "qualityAttributeReqs",
                prereq: "需先收集完「功能需求」。功能说清「做什么」，质量属性补上「做到多好」——必须可量化（如延迟<200ms）、要权衡（快和省常冲突），是后面整章质量属性的总纲。",
                prereqSims: ["miniScaling", "miniLatency"]
            },
            "system-constraints": {
                num: "005", name: "系统约束", level: "intermediate",
                concept: "技术/商业/法律三类约束限制架构自由度，需区分真约束和自加约束",
                scenario: "技术选型受限、合规要求、预算约束场景",
                simulate: "systemConstraints",
                prereq: "需先理解「架构驱动因素」三件套。约束是其中最硬的一类：技术（必须用某栈）、商业（预算/工期）、法律（数据合规）。学会区分真约束与「自己吓自己」的伪约束。",
                prereqSims: ["miniSdlc"]
            }
        }
    },
    quality: {
        title: "质量属性",
        topics: {
            "performance": {
                num: "001", name: "性能", level: "basic",
                concept: "响应时间=处理时间+等待时间，用百分位分布(P95/P99)而非平均值衡量",
                scenario: "API性能优化、延迟敏感型应用",
                simulate: "performanceMetrics",
                prereq: "需先有「质量属性需求」的可量化意识，并知道请求要排队。性能=处理时间+排队等待时间，关键是用 P95/P99 百分位看长尾，而不是被平均值骗了。",
                prereqSims: ["miniLatency", "miniQueue"]
            },
            "scalability": {
                num: "002", name: "可扩展性", level: "intermediate",
                concept: "垂直扩展(升级硬件)、水平扩展(增加实例)、团队扩展(拆分代码库)三个正交维度",
                scenario: "用户增长、流量峰值、团队扩张",
                simulate: "scalabilityDimensions",
                prereq: "需先有「扩展」的朴素概念和单体的痛点。本节把扩展拆成三个正交维度：垂直（升级单机）、水平（加机器+负载均衡）、团队（拆代码库），是后面负载均衡、微服务的总思路。",
                prereqSims: ["miniScaling", "miniLoadBalance", "miniMonolith"]
            },
            "availability": {
                num: "003", name: "可用性", level: "basic",
                concept: "可用性=MTBF/(MTBF+MTTR)，行业标准≥99.9%(三个9)",
                scenario: "SLA定义、高可用系统设计",
                simulate: "availabilityNines",
                prereq: "需先理解节点会「故障-恢复」，以及用副本兜底的想法。可用性用「几个9」衡量，公式=MTBF/(MTBF+MTTR)，缩短恢复时间 MTTR 是提升可用性的关键。",
                prereqSims: ["miniFailover", "miniReplication"]
            },
            "fault-tolerance": {
                num: "004", name: "容错与高可用", level: "advanced",
                concept: "通过故障预防(冗余)、故障检测(健康检查)、故障恢复(回滚)实现容错",
                scenario: "分布式系统、生产环境可靠性保障",
                simulate: "faultTolerance",
                prereq: "需先掌握「可用性」与故障转移、数据复制。容错三板斧：预防（冗余双活/主备）、检测（健康检查探针）、恢复（自动切换/回滚），共同把单点故障挡在门外。",
                prereqSims: ["miniFailover", "miniReplication", "miniClientServer"]
            },
            "sla-slo-sli": {
                num: "005", name: "SLA·SLO·SLI", level: "intermediate",
                concept: "SLA是法律合同，SLO是目标值，SLI是实际度量指标",
                scenario: "服务级别管理、运维监控告警",
                simulate: "slaSloSli",
                prereq: "需先理解「可用性」和延迟等可度量指标。三者层层落地：SLI 是实测值（如本月可用率），SLO 是内部目标，SLA 是对客户的法律承诺与赔偿条款。",
                prereqSims: ["miniLatency", "miniFailover"]
            }
        }
    },
    api: {
        title: "API 设计",
        topics: {
            "api-design": {
                num: "001", name: "API设计最佳实践", level: "basic",
                concept: "完全封装、幂等性、分页、异步操作、版本管理是API设计五大原则",
                scenario: "公共/内部/合作伙伴API设计",
                simulate: "apiDesignPrinciples",
                prereq: "需先理解「API 是什么」和幂等性。本节给出五大原则：隐藏内部实现、保证幂等、大结果分页、耗时操作异步化、用版本号平滑演进。",
                prereqSims: ["miniApiConcept", "miniIdempotent", "miniJson"]
            },
            "rpc": {
                num: "002", name: "RPC远程过程调用", level: "intermediate",
                concept: "RPC通过IDL定义接口，自动生成存根代码，实现跨语言远程方法调用",
                scenario: "后端服务间通信、公司间API调用",
                simulate: "rpcMechanism",
                prereq: "需先理解 API 概念、序列化和客户端-服务器模型。RPC 让调远程方法像调本地函数：用 IDL 定义接口、自动生成存根、参数序列化后跨网络传输。",
                prereqSims: ["miniApiConcept", "miniSerialization", "miniClientServer"]
            },
            "rest-api": {
                num: "003", name: "REST API", level: "basic",
                concept: "REST以资源为中心，通过HTTP方法(GET/POST/PUT/DELETE)操作，无状态且可缓存",
                scenario: "Web服务、移动端API、第三方开放平台",
                simulate: "restApiFlow",
                prereq: "需先掌握 HTTP 协议和 API 概念。REST 以「资源」为核心，用 HTTP 动词表达操作、用 JSON 传数据、保持无状态从而天然可缓存可水平扩展。",
                prereqSims: ["miniHttp", "miniApiConcept", "miniJson"]
            }
        }
    },
    blocks: {
        title: "构建块",
        topics: {
            "load-balancing": {
                num: "001", name: "DNS与负载均衡", level: "basic",
                concept: "负载均衡器在服务器组间分配流量，支持DNS/硬件/软件/GSLB四种方案",
                scenario: "高流量Web服务、多数据中心部署",
                simulate: "loadBalancing",
                prereq: "需先懂 DNS 域名解析、客户端-服务器模型，以及水平扩展为何要分流。负载均衡器把请求分发到多台后端，某台宕机则自动摘除，是水平扩展的落地装置。",
                prereqSims: ["miniDns", "miniLoadBalance", "miniClientServer"]
            },
            "message-broker": {
                num: "002", name: "消息代理", level: "intermediate",
                concept: "消息代理通过队列解耦发送者和接收者，支持Pub/Sub模式实现异步通信",
                scenario: "异步处理、流量削峰、事件通知",
                simulate: "messageBroker",
                prereq: "需先掌握队列(FIFO)和发布订阅模型。消息代理用队列把生产者和消费者解耦：生产者只管投递，消费者按自己节奏消费，实现削峰填谷与异步通知。",
                prereqSims: ["miniQueue", "miniPubSub"]
            },
            "api-gateway": {
                num: "003", name: "API 网关", level: "intermediate",
                concept: "API网关是客户端与微服务之间的统一入口，提供路由/安全/缓存/协议转换",
                scenario: "微服务架构、移动端统一接入",
                simulate: "apiGateway",
                prereq: "需先理解 API 概念、客户端-服务器模型与缓存。网关是微服务前的统一门面：集中做认证、限流、路由、缓存、协议转换，让客户端只面对一个入口。",
                prereqSims: ["miniApiConcept", "miniClientServer", "miniCache"]
            },
            "cdn": {
                num: "004", name: "CDN内容分发", level: "basic",
                concept: "CDN通过全球边缘服务器缓存内容，支持Pull和Push两种缓存策略",
                scenario: "静态资源加速、视频流分发、全球化部署",
                simulate: "cdnDelivery",
                prereq: "需先理解缓存机制、DNS 与网络延迟。CDN 把内容缓存到离用户最近的边缘节点，命中就近返回、未命中回源，靠缩短物理距离来降延迟。",
                prereqSims: ["miniCache", "miniDns", "miniLatency"]
            }
        }
    },
    db: {
        title: "数据库",
        topics: {
            "relational-db": {
                num: "001", name: "关系型数据库与ACID", level: "basic",
                concept: "关系型数据库通过Schema/SQL/JOIN提供强一致性，ACID保证原子性/一致性/隔离性/持久性",
                scenario: "金融交易、用户管理、需要复杂查询的场景",
                simulate: "relationalDb",
                prereq: "需先掌握 SQL 查询、事务和索引。关系库用固定 Schema + SQL + JOIN 提供强一致性，ACID 四性保证转账这类操作要么全成、要么全败。",
                prereqSims: ["miniSql", "miniTransaction", "miniDbIndex"]
            },
            "nosql-db": {
                num: "002", name: "非关系型数据库", level: "intermediate",
                concept: "NoSQL提供灵活Schema和高性能，分为键值存储/文档存储/图数据库三大类",
                scenario: "缓存、实时大数据、非结构化数据存储",
                simulate: "nosqlDb",
                prereq: "需先理解哈希表的 O(1) 查找和 JSON 结构。NoSQL 放弃固定 Schema 换取灵活与高性能，分键值、文档、图三大类，各自对应不同访问模式。",
                prereqSims: ["miniHashTable", "miniJson"]
            },
            "db-optimization": {
                num: "003", name: "数据库优化技术", level: "advanced",
                concept: "索引加速读取、复制提升可用性、分区/分片支持水平扩展，三者可正交组合",
                scenario: "大规模数据库性能调优",
                simulate: "dbOptimization",
                prereq: "需先懂索引、数据复制和分片。三招正交组合：索引加速查询、复制做读写分离+高可用、分片把数据水平拆开突破单机上限。",
                prereqSims: ["miniDbIndex", "miniReplication", "miniSharding"]
            },
            "cap-theorem": {
                num: "004", name: "CAP定理", level: "advanced",
                concept: "分布式系统在网络分区时只能在一致性(C)和可用性(A)之间选择其一",
                scenario: "分布式数据库选型、CP vs AP决策",
                simulate: "capTheorem",
                prereq: "需先理解数据复制、网络分区和一致性哈希的路由。CAP 说：网络分区(P)发生时，只能二选一——要么拒绝服务保一致性(CP)，要么继续服务但可能读到旧值(AP)。",
                prereqSims: ["miniReplication", "miniPartition", "miniConsistentHash"]
            }
        }
    },
    patterns: {
        title: "架构模式",
        topics: {
            "multi-tier": {
                num: "001", name: "多层架构", level: "basic",
                concept: "将系统分为表示层/应用层/数据层，层间通过Client-Server模型通信",
                scenario: "Web应用、企业级系统",
                simulate: "multiTier",
                prereq: "需先掌握客户端-服务器模型和单体的概念。多层架构把系统纵向切成表示层/应用层/数据层，每层只与相邻层通信，是最经典的单体组织方式。",
                prereqSims: ["miniClientServer", "miniMonolith"]
            },
            "microservices": {
                num: "002", name: "微服务架构", level: "intermediate",
                concept: "将业务逻辑拆分为松耦合/独立部署的小服务，每服务独立数据库",
                scenario: "大型复杂系统、需要独立扩展和部署的场景",
                simulate: "microservices",
                prereq: "需先理解单体的局限、可扩展性（团队维度）和 API 概念。微服务把单体按业务拆成多个独立部署、各自掌管数据库的小服务，换来独立扩展与故障隔离。",
                prereqSims: ["miniMonolith", "miniScaling", "miniApiConcept"]
            },
            "event-driven": {
                num: "003", name: "事件驱动架构", level: "intermediate",
                concept: "基于不可变事件的异步通信，消除服务间直接依赖",
                scenario: "银行系统、实时数据流、需要松耦合的场景",
                simulate: "eventDriven",
                prereq: "需先掌握发布订阅和队列。事件驱动用「发布不可变事件」代替「直接调用」，服务间不再彼此知道对方，靠事件总线异步解耦。",
                prereqSims: ["miniPubSub", "miniQueue"]
            },
            "cqrs-es": {
                num: "004", name: "CQRS与事件溯源", level: "advanced",
                concept: "CQRS分离读写路径，Event Sourcing只追加事件而非修改状态",
                scenario: "高并发读写、审计追溯、订单系统",
                simulate: "cqrsEventSourcing",
                prereq: "需先理解事件驱动（发布订阅）和数据复制。CQRS 把读路径与写路径拆开各自优化；Event Sourcing 不改状态、只追加事件，天然带完整审计轨迹。",
                prereqSims: ["miniPubSub", "miniReplication"]
            }
        }
    },
    stream: {
        title: "流处理",
        topics: {
            "tumbling-window": {
                num: "001", name: "翻滚窗口", level: "basic",
                concept: "将时间划分为固定大小不重叠的窗口，每个事件只属于一个窗口",
                scenario: "传感器数据聚合、日志分析、周期性统计",
                simulate: "tumblingWindow",
                prereq: "需先理解事件像队列一样源源不断到达，以及「按时间窗聚合」的想法。翻滚窗口把时间切成固定、不重叠的段，每个事件只落进一个窗口，是最简单的窗口。",
                prereqSims: ["miniWindowAgg", "miniQueue"]
            },
            "hopping-window": {
                num: "002", name: "跳跃窗口", level: "intermediate",
                concept: "窗口可重叠，步进间隔独立于窗口大小，同一事件可属于多个窗口",
                scenario: "股票均价、实时仪表盘、趋势检测",
                simulate: "hoppingWindow",
                prereq: "需先掌握「翻滚窗口」的窗口聚合。跳跃窗口让窗口大小与步进间隔解耦，相邻窗口可重叠，于是同一事件可能被多个窗口统计，适合算移动均值。",
                prereqSims: ["miniWindowAgg"]
            },
            "sliding-window": {
                num: "003", name: "滑动窗口", level: "intermediate",
                concept: "每个新事件启动新窗口，步进间隔动态对齐事件到达",
                scenario: "欺诈检测、API限流、DDoS防护",
                simulate: "slidingWindow",
                prereq: "需先理解窗口聚合与跳跃窗口的重叠思想。滑动窗口由「事件到达」触发而非固定时钟，每来一个事件就看最近一段时间的累计，适合限流和异常检测。",
                prereqSims: ["miniWindowAgg"]
            },
            "session-window": {
                num: "004", name: "会话窗口", level: "intermediate",
                concept: "窗口大小动态，基于持续活动，以不活跃超时关闭，每个Key一个窗口",
                scenario: "用户行为分析、IoT设备监控、导航会话",
                simulate: "sessionWindow",
                prereq: "需先掌握窗口聚合的基本概念。会话窗口没有固定长度，按「活动是否持续」动态伸缩，一旦超过空闲超时就关闭，每个用户/Key 各有自己的会话。",
                prereqSims: ["miniWindowAgg"]
            },
            "stream-time": {
                num: "005", name: "时间语义与迟到事件", level: "advanced",
                concept: "事件时间vs到达时间的选择，迟到事件通过宽限期或水位线处理",
                scenario: "乱序事件流、离线数据上传、跨时区事件",
                simulate: "streamTime",
                prereq: "需先理解窗口聚合和事件按队列陆续到达。本节区分「事件发生时间」与「系统收到时间」，并用宽限期/水位线兜住乱序、迟到的事件。",
                prereqSims: ["miniWindowAgg", "miniQueue"]
            }
        }
    },
    bigdata: {
        title: "大数据",
        topics: {
            "bigdata-intro": {
                num: "001", name: "大数据3V", level: "basic",
                concept: "Volume(量)、Variety(多样性)、Velocity(速率)定义大数据三大特征",
                scenario: "海量数据处理、IoT数据流、社交媒体分析",
                simulate: "bigData3V",
                prereq: "需先有扩展和数据分片的概念。大数据用 3V 刻画挑战：Volume（单机存不下→要分片）、Variety（结构各异）、Velocity（来得太快→要流处理）。",
                prereqSims: ["miniScaling", "miniSharding"]
            },
            "batch-realtime": {
                num: "002", name: "批处理vs实时处理", level: "intermediate",
                concept: "批处理适合深度分析但延迟高，实时处理低延迟但难以做复杂分析",
                scenario: "数据管道设计、分析系统选型",
                simulate: "batchVsRealtime",
                prereq: "需先理解队列缓冲和窗口聚合。两种范式：批处理攒一大批离线算（准但慢），流/实时处理来一条算一条（快但难做复杂分析），各有取舍。",
                prereqSims: ["miniQueue", "miniWindowAgg"]
            },
            "lambda-arch": {
                num: "003", name: "Lambda架构", level: "advanced",
                concept: "批处理层(准确)+速度层(低延迟)+服务层(查询)三层混合架构",
                scenario: "AdTech、共享出行、日志分析",
                simulate: "lambdaArchitecture",
                prereq: "需先掌握批处理 vs 实时、窗口聚合和分片。Lambda 同时跑批处理层（保准确）和速度层（保低延迟），由服务层合并两者结果对外查询。",
                prereqSims: ["miniWindowAgg", "miniSharding", "miniQueue"]
            }
        }
    },
    cases: {
        title: "实战设计",
        topics: {
            "forum-design": {
                num: "001", name: "论坛需求与API", level: "intermediate",
                concept: "系统设计四步法：需求收集→API定义→功能架构→非功能优化",
                scenario: "社区产品、UGC平台设计",
                simulate: "forumDesign",
                prereq: "需先会用用例图收集需求、懂 API 概念和客户端-服务器交互。本节走系统设计四步法第一步：把论坛的功能需求理清，定义出发帖/投票/排名等 API。",
                prereqSims: ["miniApiConcept", "miniUml", "miniClientServer"]
            },
            "forum-arch": {
                num: "002", name: "论坛架构设计", level: "advanced",
                concept: "微服务拆分(User/Post/Vote/Ranking)+CQRS排名+CDN/缓存/分片优化",
                scenario: "高可扩展论坛、Reddit类系统",
                simulate: "forumArchitecture",
                prereq: "需先掌握负载均衡、分片、缓存和发布订阅。本节把论坛需求落成可扩展架构：服务拆分、热点帖用缓存/CDN、排名走异步、海量数据靠分片。",
                prereqSims: ["miniLoadBalance", "miniSharding", "miniCache", "miniPubSub"]
            },
            "ecommerce-design": {
                num: "003", name: "电商需求与时序图", level: "intermediate",
                concept: "商家vs买家双角色设计，不同角色对一致性/可用性/性能需求差异显著",
                scenario: "电商平台、双边市场设计",
                simulate: "ecommerceDesign",
                prereq: "需先会用序列图表达交互、懂 API 概念。电商是双边市场：买家重可用与性能（浏览不能卡），商家重一致性（库存/对账不能错），需分别建模。",
                prereqSims: ["miniUml", "miniApiConcept"]
            },
            "ecommerce-arch": {
                num: "004", name: "电商架构设计", level: "advanced",
                concept: "CQRS搜索+Event Sourcing订单+Lambda分析，多数据中心全球部署",
                scenario: "大规模电商平台、全球化部署",
                simulate: "ecommerceArchitecture",
                prereq: "需先掌握分片、发布订阅、数据复制和缓存。本节综合落地：搜索走 CQRS 读模型、订单用事件溯源、分析接 Lambda，多数据中心+复制做全球部署。",
                prereqSims: ["miniSharding", "miniPubSub", "miniReplication", "miniCache"]
            }
        }
    }
};

const PREREQUISITE_DATA = {
    network: {
        title: "🌐 网络基础",
        keywords: [
            { id: "http", name: "HTTP协议", desc: "超文本传输协议，Web通信的基础", sim: "miniHttp" },
            { id: "tcp", name: "TCP/IP", desc: "可靠的面向连接的传输层协议", sim: "miniTcp" },
            { id: "dns-basic", name: "DNS域名系统", desc: "将域名解析为IP地址的分布式系统", sim: "miniDns" },
            { id: "latency", name: "网络延迟", desc: "数据包从源到目的地的传输时间", sim: "miniLatency" }
        ]
    },
    programming: {
        title: "💻 编程基础",
        keywords: [
            { id: "api-basic", name: "API概念", desc: "应用程序编程接口，定义软件组件间的通信规范", sim: "miniApiConcept" },
            { id: "json", name: "JSON格式", desc: "轻量级数据交换格式，键值对结构", sim: "miniJson" },
            { id: "serialization", name: "序列化", desc: "将对象转换为可传输/存储的字节流", sim: "miniSerialization" },
            { id: "queue-ds", name: "队列数据结构", desc: "先进先出(FIFO)的线性数据结构", sim: "miniQueue" }
        ]
    },
    database: {
        title: "🗄️ 数据库基础",
        keywords: [
            { id: "sql-basic", name: "SQL查询", desc: "结构化查询语言，用于关系型数据库操作", sim: "miniSql" },
            { id: "index-basic", name: "数据库索引", desc: "加速数据检索的辅助数据结构", sim: "miniDbIndex" },
            { id: "transaction", name: "数据库事务", desc: "一组不可分割的数据库操作序列", sim: "miniTransaction" },
            { id: "hash-table", name: "哈希表", desc: "基于哈希函数的O(1)键值查找数据结构", sim: "miniHashTable" }
        ]
    },
    distributed: {
        title: "🔗 分布式基础",
        keywords: [
            { id: "client-server", name: "客户端-服务器模型", desc: "请求方(客户端)与响应方(服务器)的基本通信架构", sim: "miniClientServer" },
            { id: "replication", name: "数据复制", desc: "在多台机器上维护数据副本以提高可用性", sim: "miniReplication" },
            { id: "failover", name: "故障转移", desc: "主节点故障时自动切换到备用节点", sim: "miniFailover" },
            { id: "cache", name: "缓存机制", desc: "将热点数据存储在快速访问的存储层", sim: "miniCache" },
            { id: "load-balance", name: "负载均衡", desc: "把请求分摊到多台后端实例，避免单点过载", sim: "miniLoadBalance" },
            { id: "pubsub", name: "发布订阅", desc: "生产者发布消息到主题，多个订阅者各自接收", sim: "miniPubSub" },
            { id: "consistent-hash", name: "一致性哈希", desc: "哈希环上路由key，增删节点时只迁移少量数据", sim: "miniConsistentHash" },
            { id: "sharding", name: "数据分片", desc: "按key把数据水平拆分到多个分片，突破单机容量", sim: "miniSharding" },
            { id: "partition", name: "网络分区", desc: "分布式节点间网络中断，被分隔成互不可达的子群", sim: "miniPartition" }
        ]
    },
    engineering: {
        title: "⚙️ 工程实践",
        keywords: [
            { id: "uml", name: "UML序列图", desc: "可视化系统组件间交互时序的标准化图表", sim: "miniUml" },
            { id: "sdlc", name: "软件开发生命周期", desc: "设计→实现→测试→部署的标准化流程", sim: "miniSdlc" },
            { id: "monolith", name: "单体架构", desc: "所有功能打包在单一应用中的架构模式", sim: "miniMonolith" },
            { id: "scaling", name: "扩展概念", desc: "通过增加资源来处理更多工作负载", sim: "miniScaling" },
            { id: "idempotent", name: "幂等性", desc: "操作执行多次与执行一次结果相同", sim: "miniIdempotent" },
            { id: "window-agg", name: "窗口聚合", desc: "把无界事件流按时间窗切段，在每段内做统计", sim: "miniWindowAgg" }
        ]
    }
};

// 前置概念小模拟中文名登记（供详情区 🔬 按钮显示）
const PREREQ_SIM_LABELS = {
    miniHttp: "HTTP协议", miniTcp: "TCP/IP", miniDns: "DNS域名系统", miniLatency: "网络延迟",
    miniApiConcept: "API概念", miniJson: "JSON格式", miniSerialization: "序列化", miniQueue: "队列",
    miniSql: "SQL查询", miniDbIndex: "数据库索引", miniTransaction: "数据库事务", miniHashTable: "哈希表",
    miniClientServer: "客户端-服务器", miniReplication: "数据复制", miniFailover: "故障转移", miniCache: "缓存机制",
    miniUml: "UML序列图", miniSdlc: "软件开发生命周期", miniMonolith: "单体架构", miniScaling: "扩展概念",
    miniIdempotent: "幂等性",
    miniLoadBalance: "负载均衡", miniPubSub: "发布订阅", miniConsistentHash: "一致性哈希",
    miniSharding: "数据分片", miniPartition: "网络分区", miniWindowAgg: "窗口聚合"
};

if (typeof window !== 'undefined') {
    window.PREREQ_SIM_LABELS = PREREQ_SIM_LABELS;
}

if (typeof module !== 'undefined') module.exports = { KNOWLEDGE_DATA, PREREQUISITE_DATA, PREREQ_SIM_LABELS };
