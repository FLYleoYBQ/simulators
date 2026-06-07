/**
 * 数据配置 - 微服务实战全景模拟器（Stephen Grider「微服务实战」课程）
 * 12 个模块，63 知识点 + 前置知识库 + 概念小模拟
 *
 * 素材来源：H:\全栈\微服务RN 课程英文字幕（01-25 去重后主线）。
 * 内容忠实字幕讲解，代码取自字幕中演示的真实机制（Express / Event Bus / Dockerfile /
 * K8s YAML / NATS Listener-Publisher / Mongoose / Bull / GitHub Actions / Stripe 等），
 * 不照抄未公开源码、不编造。
 *
 * 每个知识点字段：
 *   num/name/level/concept/scenario/simulate  —— 基础字段
 *   prereq      —— 前置知识文字（学本知识点前应先具备什么）
 *   prereqSims  —— 前置概念小模拟 key 列表（引用 minisim.js 中的 MiniSimulators 函数名）
 *
 * ⚠ 契约冻结：模块 key、topic key、simulate 函数名与现有 simulators-* / codes/code-* 严格对应，
 *   改动需同步对应文件，否则 check.py / 集成检查会报错。
 */

const KNOWLEDGE_DATA = {
    comm: {
        title: "微服务通信基础",
        topics: {
            "monolith-vs-micro": {
                num: "001", name: "单体 vs 微服务", level: "basic",
                concept: "单体把所有功能塞进一个进程共享一个数据库，跨资源聚合简单但牵一发动全身；微服务按资源拆成独立服务，各自独占数据，可独立开发/部署/扩容、故障隔离",
                scenario: "理解为何从单体演进到微服务，以及代价",
                simulate: "monolithVsMicro",
                prereq: "全课程起点。只需知道一个 Web 应用是「客户端发请求、服务端处理并读写数据库」。本节讲清单体把所有逻辑打包成一坨的好处与瓶颈，引出微服务「每种资源一个服务」的拆分思路。",
                prereqSims: ["miniContainer", "miniSyncVsAsync"]
            },
            "service-split": {
                num: "002", name: "服务拆分(Posts/Comments)", level: "basic",
                concept: "按资源垂直拆分：Posts 服务只管帖子、Comments 服务只管评论，各自一套 Express + 端口 + 数据存储，互不共享数据库，是课程「每种唯一资源各建一个服务」铁律的落地",
                scenario: "用博客小项目演示如何把功能切成独立服务",
                simulate: "serviceSplit",
                prereq: "需先理解单体与微服务的区别。本节动手把一个博客拆成 Posts 与 Comments 两个独立 Express 服务，每个服务自己的端口、自己的内存数据，体会「数据库 per service」。",
                prereqSims: ["miniContainer", "miniMiddleware"]
            },
            "sync-communication": {
                num: "003", name: "同步通信的痛点", level: "intermediate",
                concept: "服务直接互相 HTTP 调用（同步）会带来强耦合：依赖链越长延迟越高，任一下游挂掉整条链失败，且新服务需要知道所有相关服务地址",
                scenario: "看清直连同步通信为何难以扩展",
                simulate: "syncCommunication",
                prereq: "需先理解服务拆分。本节展示当某功能需要同时拿 Posts 和 Comments 数据时，同步直连会让服务彼此依赖、延迟叠加、级联失败，从而引出异步方案。",
                prereqSims: ["miniSyncVsAsync", "miniMiddleware"]
            },
            "cors-errors": {
                num: "004", name: "处理 CORS 跨域错误", level: "basic",
                concept: "浏览器同源策略：前端向不同源的服务发请求会被 CORS 拦截；服务端需返回正确的 Access-Control 响应头（或用 cors 中间件）放行跨域请求",
                scenario: "解决前端调用多个微服务时的跨域报错",
                simulate: "corsErrors",
                prereq: "需先理解 HTTP 请求/响应与中间件。本节解决一个实际报错：前端 React 应用调用不同端口的服务时被浏览器跨域策略拦下，服务端要用 CORS 头或中间件显式允许。",
                prereqSims: ["miniMiddleware", "miniSyncVsAsync"]
            },
            "request-minimization": {
                num: "005", name: "请求最小化策略", level: "intermediate",
                concept: "为渲染一个页面要发的请求越多越慢越脆；理想是前端只问一个「查询服务」拿到拼好的数据，把跨服务聚合从读取时挪到写入时",
                scenario: "权衡同步聚合 vs 预先物化的取舍",
                simulate: "requestMinimization",
                prereq: "需先理解同步通信的痛点。本节对比两条路：读时现场聚合（每次都跨服务拉数据）vs 写时预聚合（事件发生时就把视图更新好），为事件驱动与物化视图铺垫。",
                prereqSims: ["miniSyncVsAsync", "miniPubSub"]
            }
        }
    },
    events: {
        title: "事件驱动架构",
        topics: {
            "async-event-solution": {
                num: "001", name: "异步事件方案", level: "intermediate",
                concept: "服务不再互相直连，而是把「发生了什么」作为事件抛给中间人；谁关心谁订阅，发布方不必知道订阅方是谁，实现时间与空间解耦",
                scenario: "用异步事件替代脆弱的同步直连",
                simulate: "asyncEventSolution",
                prereq: "需先理解请求最小化与同步痛点。本节提出异步方案：引入一个 Event Bus 居中转发，服务间不再直接认识彼此，新增服务只需订阅事件，不改动已有服务。",
                prereqSims: ["miniSyncVsAsync", "miniPubSub"]
            },
            "event-bus": {
                num: "002", name: "Event Bus 原理与手写", level: "intermediate",
                concept: "事件总线接收事件再广播给所有监听者；RabbitMQ/Kafka/NATS 是现成方案，本课先用一个极简 Express 应用手写：收到 POST /events 就转发给所有服务",
                scenario: "从零理解事件总线背后到底在做什么",
                simulate: "eventBus",
                prereq: "需先理解异步事件方案与发布订阅。本节亲手用 Express 写一个最简单的事件总线：它就是个 /events 路由，收到事件后把同样的数据 POST 给每个服务，echo 给全场。",
                prereqSims: ["miniEventBus", "miniPubSub"]
            },
            "emit-receive": {
                num: "003", name: "发出与接收事件", level: "intermediate",
                concept: "服务在状态变更后向 Event Bus emit 事件（如 PostCreated/CommentCreated）；每个服务暴露 POST /events 接收事件，按 event.type 分发处理",
                scenario: "服务间通过事件而非直连来传播变化",
                simulate: "emitReceive",
                prereq: "需先理解手写 Event Bus。本节让 Posts 服务创建帖子后 emit PostCreated、Comments 服务创建评论后 emit CommentCreated，并在各服务的 /events 路由里 switch 处理收到的事件。",
                prereqSims: ["miniPubSub", "miniEventBus"]
            },
            "query-service": {
                num: "004", name: "Query Service 物化视图", level: "advanced",
                concept: "新建一个只读的 Query 服务，订阅所有事件、在本地把 Posts 和 Comments 预先拼成前端需要的形状；前端只问它一个，渲染零跨服务调用",
                scenario: "用物化视图把读取时聚合改为写入时聚合",
                simulate: "queryService",
                prereq: "需先理解发出/接收事件与请求最小化。本节建立 Query 服务：它监听 PostCreated/CommentCreated，维护一份已拼好的数据结构，前端一次 GET 就拿到一切，把聚合成本转移到写入时。",
                prereqSims: ["miniEventBus", "miniPubSub"]
            },
            "moderation-flow": {
                num: "005", name: "Moderation 服务与资源更新", level: "advanced",
                concept: "新增 Moderation 服务审核评论：监听 CommentCreated→判定 approved/rejected→emit CommentUpdated；Query 用 CommentUpdated 更新状态，演示资源更新事件",
                scenario: "在事件流中插入审核环节并回写状态",
                simulate: "moderationFlow",
                prereq: "需先理解 Query 物化视图。本节加入审核服务，引出「资源更新」这一类事件：评论先以 pending 进入，审核后发 CommentUpdated 带最终状态，所有订阅者据此更新本地副本。",
                prereqSims: ["miniPubSub", "miniFSM"]
            },
            "event-sync": {
                num: "006", name: "丢失事件与事件同步", level: "advanced",
                concept: "服务宕机期间错过的事件会让本地数据落后；解决思路：事件总线持久化事件并支持「补发」，新上线/恢复的服务可重放历史事件把自己追平",
                scenario: "应对服务离线导致的数据不一致",
                simulate: "eventSync",
                prereq: "需先理解事件驱动与发布订阅。本节直面一个现实问题：服务挂了就会漏事件。方案是让事件总线把事件存进数据库，并提供查询接口，服务重启后拉取错过的事件重新处理。",
                prereqSims: ["miniAckRedeliver", "miniPubSub"]
            }
        }
    },
    docker: {
        title: "Docker 容器化",
        topics: {
            "why-docker": {
                num: "001", name: "为什么用 Docker", level: "basic",
                concept: "「在我机器上能跑」源于环境差异，部署还要装依赖、配环境、解决端口冲突；Docker 把应用 + 运行时 + 依赖打包成可移植镜像，到哪都一致地跑",
                scenario: "理解 Docker 解决的根本问题：环境一致性",
                simulate: "whyDocker",
                prereq: "全模块起点。只需知道程序运行需要特定版本的语言运行时和依赖库。本节讲清部署难题的根源：环境差异。Docker 用「连环境一起打包」根治它，也为后续 K8s 编排铺路。",
                prereqSims: ["miniContainer", "miniImageLayer"]
            },
            "what-is-container": {
                num: "002", name: "容器到底是什么", level: "basic",
                concept: "容器不是虚拟机：它复用宿主内核，靠 namespace 隔离进程/网络/文件系统、靠 cgroup 限制资源；镜像是只读模板，容器是镜像的运行实例 + 可写层",
                scenario: "分清镜像与容器、容器与虚拟机",
                simulate: "whatIsContainer",
                prereq: "需先理解为什么用 Docker。本节揭开容器的本质：它就是被操作系统隔离机制关进沙箱的普通进程，比虚拟机轻得多。镜像像「类」、容器像「实例」。",
                prereqSims: ["miniContainer", "miniImageLayer"]
            },
            "container-lifecycle": {
                num: "003", name: "容器生命周期与命令", level: "basic",
                concept: "docker run = create + start；容器有 created/running/stopped 状态；docker ps 看运行中、docker exec 进入、docker logs 看输出、docker stop 优雅停止",
                scenario: "掌握日常操作容器的命令心智模型",
                simulate: "containerLifecycle",
                prereq: "需先理解镜像与容器的关系。本节梳理容器的状态流转：从镜像创建、启动、运行、停止到删除，以及对应的 docker 命令，建立操作容器的状态机心智。",
                prereqSims: ["miniContainer", "miniFSM"]
            },
            "dockerfile": {
                num: "004", name: "Dockerfile 与镜像构建", level: "intermediate",
                concept: "Dockerfile 逐条指令(FROM/WORKDIR/COPY/RUN/CMD)构建镜像；每条指令生成一层只读层叠加；FROM 选基础镜像、COPY 拷文件、RUN 装依赖、CMD 定启动命令",
                scenario: "编写 Dockerfile 把服务打包成镜像",
                simulate: "dockerfile",
                prereq: "需先理解镜像是文件系统快照。本节逐行拆解 Dockerfile：每条指令在前一层之上叠加一个新层，最终摞成完整镜像。理解分层是理解构建缓存的前提。",
                prereqSims: ["miniImageLayer", "miniContainer"]
            },
            "build-cache": {
                num: "005", name: "构建缓存与缓存失效", level: "intermediate",
                concept: "构建时每层可缓存；某层指令或其输入变了就「缓存失效」，该层及之后全部重建；故把不常变的(COPY package.json + RUN install)放前面、常变的(COPY 源码)放后面",
                scenario: "优化 Dockerfile 让重建又快又省",
                simulate: "buildCache",
                prereq: "需先理解 Dockerfile 分层。本节讲一个关键优化：Docker 按层缓存，只要某层没变就直接复用。先拷依赖清单装依赖、再拷源码，能让改代码时不必重装 npm 依赖。",
                prereqSims: ["miniImageLayer", "miniContainer"]
            },
            "dockerizing-services": {
                num: "006", name: "给各服务容器化", level: "intermediate",
                concept: "给 Posts/Comments/Query 等每个服务各写一个 Dockerfile，docker build -t 用户名/服务名 打标签，推送到镜像仓库，为后续 K8s 编排做准备",
                scenario: "把博客的每个微服务打包成镜像",
                simulate: "dockerizingServices",
                prereq: "需先理解 Dockerfile 与构建缓存。本节给博客项目的每个服务都加上 Dockerfile，构建并打标签（用户名/服务名），让每个微服务都有可移植的镜像，为容器编排做好准备。",
                prereqSims: ["miniImageLayer", "miniContainer"]
            }
        }
    },
    k8s: {
        title: "Kubernetes 编排",
        topics: {
            "why-k8s": {
                num: "001", name: "为什么需要 Kubernetes", level: "basic",
                concept: "几十个容器手动 docker run 无法管理：谁挂了要重启、要扩容、要互相通信、要滚动更新。K8s 是容器编排器，声明期望状态后由它自动达成并维持",
                scenario: "理解从单机 Docker 到集群编排的跨越",
                simulate: "whyK8s",
                prereq: "需先会用 Docker 跑单个容器。本节讲清当服务多到几十个时，手动管理容器（重启、扩缩、联网、更新）变得不可能，需要一个自动化的编排系统来声明式管理。",
                prereqSims: ["miniContainer", "miniDesiredState"]
            },
            "k8s-terminology": {
                num: "002", name: "K8s 核心术语", level: "basic",
                concept: "Cluster(集群)=Master+Nodes；Node 是运行容器的机器；Pod 包容器；Deployment 管 Pod 副本；Service 提供稳定网络；kubectl 是命令行客户端",
                scenario: "建立 K8s 各概念的关系地图",
                simulate: "k8sTerminology",
                prereq: "需先理解为什么需要 K8s。本节铺开 K8s 的术语地图：集群由主节点和工作节点组成，Pod/Deployment/Service 各司其职，先认清它们的层级与关系，再逐个深入。",
                prereqSims: ["miniContainer", "miniDesiredState"]
            },
            "pod": {
                num: "003", name: "Pod 与配置文件", level: "intermediate",
                concept: "Pod 是 K8s 最小调度单位，包一个或多个紧密耦合的容器；用 YAML 声明 apiVersion/kind/metadata/spec，kubectl apply -f 提交给集群",
                scenario: "用配置文件创建运行容器的 Pod",
                simulate: "podSim",
                prereq: "需先理解 K8s 术语。本节引入最小单位 Pod（容器的包装），并讲 K8s 的工作方式：写 YAML 描述「我要什么」，apply 给集群，集群负责把它变成现实。",
                prereqSims: ["miniContainer", "miniDesiredState"]
            },
            "deployment": {
                num: "004", name: "Deployment 与滚动更新", level: "advanced",
                concept: "Deployment 声明「我要 N 个某 Pod 副本」，控制器持续比对并维持；Pod 挂了自动重建；改镜像版本时滚动更新逐个替换，保证服务不中断",
                scenario: "用 Deployment 管理 Pod 副本与版本升级",
                simulate: "deploymentSim",
                prereq: "需先理解 Pod 与期望状态。本节用 Deployment 管理一组 Pod：声明副本数后控制器会自愈（挂了重建）和滚动更新（新旧 Pod 逐个替换，零停机），体现声明式编排的威力。",
                prereqSims: ["miniDesiredState", "miniLoadBalance"]
            },
            "service-types": {
                num: "005", name: "Service 四种类型", level: "advanced",
                concept: "Pod IP 会变，Service 提供稳定入口：ClusterIP(集群内虚拟IP)、NodePort(暴露节点端口)、LoadBalancer(云负载均衡)、再配 Ingress 做外部路由",
                scenario: "为会漂移的 Pod 提供稳定的网络访问",
                simulate: "serviceTypes",
                prereq: "需先理解 Deployment 与 Pod 会被随时重建（IP 会变）。本节用 Service 给 Pod 一个稳定的虚拟入口，并区分四种类型各自的暴露范围：集群内、节点端口、云 LB、外部路由。",
                prereqSims: ["miniVirtualIP", "miniLoadBalance"]
            },
            "cluster-ip-communication": {
                num: "006", name: "ClusterIP 集群内通信", level: "intermediate",
                concept: "Pod 间不用 IP 互连，而用 ClusterIP Service 名作为稳定 DNS 域名；K8s 内置 DNS 把 service 名解析到当前虚拟 IP，再负载均衡到后端 Pod",
                scenario: "让服务用服务名而非 IP 互相调用",
                simulate: "clusterIpCommunication",
                prereq: "需先理解 ClusterIP Service。本节讲集群内通信：服务之间通过 Service 名（K8s DNS 自动解析）互相访问，不再硬编码 IP，地址稳定且自带负载均衡。",
                prereqSims: ["miniVirtualIP", "miniLoadBalance"]
            },
            "ingress-nginx": {
                num: "007", name: "Ingress-Nginx 路由", level: "advanced",
                concept: "Ingress 是集群的「七层入口网关」，按 host/path 规则把外部请求分发到不同 Service；Ingress-Nginx 是其实现，一个入口统一对外、内部按路径路由到各微服务",
                scenario: "用一个入口按路径把流量分发到各服务",
                simulate: "ingressNginx",
                prereq: "需先理解 Service 类型与集群内通信。本节用 Ingress-Nginx 做统一入口：外部所有请求先进 Ingress，再按 URL 路径（如 /api/posts、/api/tickets）路由到对应 Service。",
                prereqSims: ["miniVirtualIP", "miniLoadBalance"]
            },
            "skaffold": {
                num: "008", name: "Skaffold 开发工作流", level: "intermediate",
                concept: "本地改代码→自动构建镜像→更新集群很繁琐；Skaffold 监听文件变化，自动重建并同步进 Pod（甚至热同步文件），还在退出时清理资源，专为 K8s 开发循环设计",
                scenario: "建立改代码即时生效的 K8s 本地开发循环",
                simulate: "skaffoldSim",
                prereq: "需先理解 Deployment 与 Pod 更新流程。本节用 Skaffold 自动化开发循环：保存文件后它自动重建镜像并应用到集群，省去手动 build/push/apply，让 K8s 开发像本地开发一样顺。",
                prereqSims: ["miniDesiredState", "miniImageLayer"]
            }
        }
    },
    auth: {
        title: "票务架构与 Auth 服务",
        topics: {
            "ticketing-overview": {
                num: "001", name: "票务系统架构总览", level: "intermediate",
                concept: "StubHub 式票务系统：用户登录后挂售门票，他人下单锁定 15 分钟内付款；拆成 auth/tickets/orders/expiration/payments 五个服务 + 共享事件总线 NATS",
                scenario: "建立贯穿后半课程的大项目全景",
                simulate: "ticketingOverview",
                prereq: "需先理解微服务拆分与事件驱动。本节给出大项目蓝图：把票务业务拆成五个服务，梳理每个服务管什么资源、发什么事件、听什么事件，是后续所有模块的地图。",
                prereqSims: ["miniPubSub", "miniContainer"]
            },
            "resource-service-design": {
                num: "002", name: "资源与服务设计", level: "intermediate",
                concept: "课程铁律：每种唯一资源各建一个服务；列出 User/Ticket/Order/Charge 四类资源，规划各服务边界、各自数据库、以及它们之间用哪些事件协作",
                scenario: "把业务资源映射成服务与事件",
                simulate: "resourceServiceDesign",
                prereq: "需先理解票务系统总览。本节做架构设计：把资源（用户、门票、订单、支付）一一对应到服务，明确每个服务自己的数据库，并列出服务间通过哪些事件解耦协作。",
                prereqSims: ["miniPubSub", "miniFSM"]
            },
            "auth-service-setup": {
                num: "003", name: "Auth 服务搭建", level: "intermediate",
                concept: "Auth 服务用 Express + Mongoose + MongoDB，跑在 K8s 里：建 Deployment + ClusterIP Service + MongoDB Deployment，Ingress 把 /api/users 路由进来",
                scenario: "在集群里搭起第一个真实服务",
                simulate: "authServiceSetup",
                prereq: "需先理解 K8s Deployment/Service/Ingress 与 Mongoose。本节把 auth 服务真正跑进集群：服务自身一个 Deployment，配套一个 MongoDB Deployment，Ingress 按路径把用户请求引进来。",
                prereqSims: ["miniContainer", "miniInMemoryDB"]
            },
            "error-handling-middleware": {
                num: "004", name: "统一错误处理中间件", level: "advanced",
                concept: "错误来源各异(校验失败/数据库连不上/路由不存在)，响应格式必须统一；用自定义错误基类(各自带 serializeErrors)+ Express 错误中间件，把任意错误转成一致 JSON",
                scenario: "让前端拿到结构一致的错误响应",
                simulate: "errorHandlingMiddleware",
                prereq: "需先理解 Express 中间件链与类继承。本节解决错误响应五花八门的问题：定义抽象错误基类，每种错误自己知道怎么序列化，错误中间件统一捕获并输出 { errors: [...] } 一致结构。",
                prereqSims: ["miniMiddleware", "miniAbstractClass"]
            },
            "mongoose-user-model": {
                num: "005", name: "Mongoose 模型与 TS 协作", level: "advanced",
                concept: "Mongoose 默认类型与 TS 不合拍：用接口分别描述「属性/文档/模型」三层，配 schema.statics.build 工厂方法，让 TS 在创建文档时做类型检查",
                scenario: "让 TypeScript 正确约束 Mongoose 模型",
                simulate: "mongooseUserModel",
                prereq: "需先理解 TypeScript 接口与泛型。本节攻克 Mongoose+TS 的协作难题：用三个接口分别声明创建属性、文档实例、模型静态方法，并加 build 静态工厂，绕开 new Model() 的类型缺陷。",
                prereqSims: ["miniTypeCheck", "miniInMemoryDB"]
            },
            "password-hashing": {
                num: "006", name: "密码哈希与 Pre-Save 钩子", level: "intermediate",
                concept: "密码绝不明文存储：用 scrypt 加盐哈希；在 Mongoose pre('save') 钩子里自动哈希密码，登录时用 timing-safe 比较哈希而非明文",
                scenario: "安全地存储与校验用户密码",
                simulate: "passwordHashing",
                prereq: "需先理解密码哈希与 Mongoose 文档。本节实现密码安全：保存用户前用 pre-save 钩子自动加盐哈希，登录时把输入哈希后与库里比对，全程不存、不比明文。",
                prereqSims: ["miniHashCompare", "miniInMemoryDB"]
            },
            "jwt-cookie-session": {
                num: "007", name: "JWT + Cookie 会话", level: "advanced",
                concept: "微服务认证选「JWT 装进 cookie」：登录成功签发自包含 JWT，用 cookie-session 放进 cookie 随请求传；各服务用同一密钥本地校验，无需回 auth 服务",
                scenario: "为微服务选定无状态的认证方案",
                simulate: "jwtCookieSession",
                prereq: "需先理解 JWT 令牌与 Cookie 会话。本节权衡并落地认证方案：用 JWT 承载身份、放进 cookie 随请求自动传递，各服务用共享密钥本地验签，避免每次都回 auth 服务查询。",
                prereqSims: ["miniJWT", "miniHashCompare"]
            },
            "k8s-secrets": {
                num: "008", name: "K8s Secret 管理密钥", level: "intermediate",
                concept: "JWT 签名密钥不能硬编码进镜像或提交进 Git；用 kubectl create secret 把密钥存进集群，再通过 Pod 的 env 注入容器，代码用 process.env 读取",
                scenario: "安全地把签名密钥喂给服务",
                simulate: "k8sSecrets",
                prereq: "需先理解 Pod 与环境变量、JWT 密钥。本节讲密钥管理：JWT 签名密钥这类敏感信息用 K8s Secret 存储，以环境变量形式注入 Pod，既不进镜像也不进代码仓库。",
                prereqSims: ["miniContainer", "miniJWT"]
            },
            "current-user-middleware": {
                num: "009", name: "当前用户与鉴权中间件", level: "advanced",
                concept: "两个中间件分工：currentUser 从 cookie 解出 JWT 验签、把用户挂到 req.currentUser（失败也放行）；requireAuth 拦住未登录请求；配合 TS 类型增强 req",
                scenario: "在路由上复用登录态解析与强制鉴权",
                simulate: "currentUserMiddleware",
                prereq: "需先理解 JWT/Cookie 与中间件链。本节实现两个可复用中间件：currentUser 负责解出并验证当前用户，requireAuth 负责挡住未登录访问，二者组合保护受限路由。",
                prereqSims: ["miniJWT", "miniMiddleware"]
            }
        }
    },
    testing: {
        title: "测试体系",
        topics: {
            "testing-architecture": {
                num: "001", name: "测试范围与架构", level: "intermediate",
                concept: "微服务测试聚焦单服务内：路由 handler、模型方法、事件监听器；用 supertest 发请求打 Express app（不真正监听端口），断言响应而非端到端跨服务",
                scenario: "确定测什么、怎么测、测到哪一层",
                simulate: "testingArchitecture",
                prereq: "需先理解服务由路由/模型/中间件组成。本节定测试策略：每个服务独立测自己的请求处理与数据逻辑，用 supertest 直接把请求喂给 app 对象，快速且无需真实网络。",
                prereqSims: ["miniMiddleware", "miniInMemoryDB"]
            },
            "app-refactor": {
                num: "002", name: "app 与 index 拆分重构", level: "basic",
                concept: "为可测试性，把 Express app 创建与服务器启动拆开：app.ts 只导出 app（不 listen），index.ts 负责连数据库 + listen；测试直接 import app 用 supertest 打它",
                scenario: "重构出可被测试直接调用的 app 对象",
                simulate: "appRefactor",
                prereq: "需先理解测试架构。本节做关键重构：把「创建 app」与「启动监听」分离，让测试能拿到不监听端口的 app 实例，用 supertest 直接发请求，是可测试性的前提。",
                prereqSims: ["miniMiddleware", "miniInMemoryDB"]
            },
            "test-environment": {
                num: "003", name: "Jest + 内存 Mongo 环境", level: "advanced",
                concept: "用 mongodb-memory-server 在内存里起一个临时 Mongo；beforeAll 连接、beforeEach 清空所有集合、afterAll 关闭，保证每个测试从干净状态开始、互不污染",
                scenario: "搭建快速隔离的测试数据库环境",
                simulate: "testEnvironment",
                prereq: "需先理解 Mongoose 连接数据库。本节搭测试环境：每次测试套件启动一个内存版 Mongo，每个 it 跑前清库，实现测试间完全隔离，不依赖外部数据库、运行飞快。",
                prereqSims: ["miniInMemoryDB", "miniContainer"]
            },
            "request-validation-test": {
                num: "004", name: "请求校验测试", level: "intermediate",
                concept: "用 express-validator 声明字段规则，配合 validateRequest 中间件；测试用 supertest 发非法/合法输入，断言 400/201，覆盖边界条件",
                scenario: "测试输入校验是否按预期拒绝/放行",
                simulate: "requestValidationTest",
                prereq: "需先理解测试环境与中间件。本节测请求校验：发送缺字段、格式错的请求断言返回 400，发送合法请求断言成功，确保校验中间件正确把关。",
                prereqSims: ["miniMiddleware", "miniInMemoryDB"]
            },
            "auth-test-helper": {
                num: "005", name: "跨测试认证 helper", level: "advanced",
                concept: "受保护路由需登录态；测试里抽一个 global.signin helper：生成合法 JWT payload→用密钥签名→构造 session cookie 字符串，供 supertest 的 .set('Cookie', ...) 注入",
                scenario: "在测试中便捷地伪造登录状态",
                simulate: "authTestHelper",
                prereq: "需先理解 JWT/Cookie 认证与测试环境。本节解决「测受保护路由需要登录」的难题：写一个全局 signin 帮助函数，直接合成带签名 JWT 的 cookie，免去每次真实走登录流程。",
                prereqSims: ["miniJWT", "miniInMemoryDB"]
            }
        }
    },
    shared: {
        title: "跨服务复用与票务服务",
        topics: {
            "code-sharing-npm": {
                num: "001", name: "共享代码与 NPM 包", level: "intermediate",
                concept: "多个服务都要用的错误类、中间件、事件定义不能复制粘贴；抽成独立 @org/common NPM 包发布，各服务作为依赖安装，单点维护、版本可控",
                scenario: "在独立部署的服务间共享通用代码",
                simulate: "codeSharingNpm",
                prereq: "需先理解服务彼此独立、不共享代码库。本节讲代码复用：把通用的错误类、中间件、事件类型抽到一个发布到 NPM 的 common 包，各服务 npm install 引用，改一处即可全局更新。",
                prereqSims: ["miniAbstractClass", "miniMiddleware"]
            },
            "ticketing-service": {
                num: "002", name: "Ticketing 服务与测试先行", level: "intermediate",
                concept: "Tickets 服务管门票资源：建 Ticket 模型(title/price/userId)、CRUD 路由、加 requireAuth 保护；采用 test-first：先写测试描述期望行为，再实现路由",
                scenario: "用测试驱动实现票务核心服务",
                simulate: "ticketingService",
                prereq: "需先理解 Mongoose 模型、认证中间件与测试体系。本节实现 tickets 服务：定义门票模型、增改查路由、权限保护，并贯彻测试先行——先写失败的测试，再写代码让它变绿。",
                prereqSims: ["miniInMemoryDB", "miniMiddleware"]
            },
            "ticket-model-permission": {
                num: "003", name: "Ticket 模型与归属校验", level: "intermediate",
                concept: "更新门票要双重校验：requireAuth 确保已登录，再比对 ticket.userId === req.currentUser.id 确保是票主；非票主返回 401，票不存在返回 404",
                scenario: "确保只有资源拥有者能修改资源",
                simulate: "ticketModelPermission",
                prereq: "需先理解认证中间件与 Ticket 模型。本节做授权校验：编辑门票时不仅要登录，还要验证当前用户就是这张票的创建者，防止越权修改他人资源。",
                prereqSims: ["miniMiddleware", "miniJWT"]
            },
            "nats-listener-class": {
                num: "004", name: "Listener 抽象类", level: "advanced",
                concept: "每个事件监听器都要 subscribe/setAckMode/queue group/解析数据/ack；抽成抽象基类 Listener<T>，子类只填 subject/queueGroupName/onMessage，复用全部样板",
                scenario: "用抽象类消除监听器的重复样板",
                simulate: "natsListenerClass",
                prereq: "需先理解类继承与抽象方法、发布订阅。本节用面向对象封装 NATS 监听器：把订阅、ack 模式、queue group、数据解析等通用逻辑放进抽象基类，子类只声明自己关心的 subject 和处理逻辑。",
                prereqSims: ["miniAbstractClass", "miniPubSub"]
            },
            "subjects-events-interface": {
                num: "005", name: "Subjects 枚举与事件接口", level: "advanced",
                concept: "用 Subjects 枚举固定主题名字符串、自定义事件接口绑定 subject↔data 类型；TS 泛型让 Listener/Publisher 在编译期确保发对主题、带对数据形状",
                scenario: "用类型系统约束事件的主题与载荷",
                simulate: "subjectsEventsInterface",
                prereq: "需先理解 Listener 抽象类与 TS 泛型。本节用 Subjects 枚举 + 事件接口把「主题名」和「数据结构」在类型层面绑定，再用泛型贯穿监听器与发布器，编译期就杜绝发错事件。",
                prereqSims: ["miniTypeCheck", "miniAbstractClass"]
            },
            "publisher-singleton": {
                num: "006", name: "Publisher 与 NATS 单例", level: "advanced",
                concept: "用抽象 Publisher<T> 封装发布逻辑；NATS 客户端用单例模式管理：natsWrapper 持有唯一连接，各处 import 同一实例，避免重复连接、便于测试 mock",
                scenario: "统一管理事件发布与 NATS 连接",
                simulate: "publisherSingleton",
                prereq: "需先理解 Listener 抽象类与事件接口。本节做对称的 Publisher 抽象，并用单例封装 NATS 客户端：全应用共享同一个连接实例，发布事件时取它，测试时可整体替换为 mock。",
                prereqSims: ["miniAbstractClass", "miniPubSub"]
            }
        }
    },
    nats: {
        title: "NATS Streaming 事件流",
        topics: {
            "nats-overview": {
                num: "001", name: "NATS Streaming 概览", level: "intermediate",
                concept: "NATS Streaming 是生产级事件总线：Publisher 把事件发到某 subject，Subscriber 订阅 subject 收事件；事件被服务器持久化，客户端用 clientID 标识连接",
                scenario: "替换手写总线，接入生产级事件流",
                simulate: "natsOverview",
                prereq: "需先理解手写 Event Bus 的局限。本节引入 NATS Streaming：一个真正的事件流服务器，支持持久化、订阅、确认。它与简易 Express 总线的核心区别是可靠投递与重放。",
                prereqSims: ["miniEventBus", "miniPubSub"]
            },
            "publish-listen": {
                num: "002", name: "发布与监听事件", level: "intermediate",
                concept: "Publisher 用 stan.publish(subject, data, cb) 发字符串化的事件；Listener 用 stan.subscribe(subject) 收，监听 message 事件拿 msg.getData() 解析",
                scenario: "在 NATS 上完成基本的收发",
                simulate: "publishListen",
                prereq: "需先理解 NATS 概览与发布订阅。本节做基本收发：发布方把事件数据序列化后 publish 到主题，订阅方订阅主题、在回调里取出数据反序列化，跑通最小事件流。",
                prereqSims: ["miniPubSub", "miniEventBus"]
            },
            "queue-groups": {
                num: "003", name: "Queue Group 防重复消费", level: "advanced",
                concept: "同一服务跑多个副本都订阅同一 subject 会重复处理；把它们加入同一 queue group，NATS 保证一条事件在组内只投递给一个成员，实现负载均衡且不重复",
                scenario: "多副本服务下避免事件被重复处理",
                simulate: "queueGroups",
                prereq: "需先理解发布订阅与负载均衡。本节解决多副本重复消费：把同一服务的所有实例放进一个 queue group，NATS 在组内只挑一个实例投递每条事件，既分摊负载又防重复。",
                prereqSims: ["miniLoadBalance", "miniPubSub"]
            },
            "manual-ack-durable": {
                num: "004", name: "Manual Ack 与持久订阅", level: "advanced",
                concept: "开启 manual ack：处理成功才 msg.ack()，否则超时重投，保证不丢；durable subscription 记住消费进度，服务离线期间的事件重连后补发，掉线不丢、重启追平",
                scenario: "保证事件被可靠处理且离线不丢",
                simulate: "manualAckDurable",
                prereq: "需先理解发布订阅与确认重投。本节开启可靠投递：手动确认确保处理成功才 ack、失败靠重投兜底；持久订阅记住每个订阅消费到哪，服务重连后把错过的事件补发过来。",
                prereqSims: ["miniAckRedeliver", "miniPubSub"]
            },
            "concurrency-issues": {
                num: "005", name: "并发与乱序事件问题", level: "advanced",
                concept: "queue group 多实例并行处理 + 重投，会导致事件乱序到达（如 update 早于 create、旧版本覆盖新版本）；这是分布式事件系统的核心难题，需版本号控制兜底",
                scenario: "认清异步事件带来的顺序与并发陷阱",
                simulate: "concurrencyIssues",
                prereq: "需先理解 queue group 与重投。本节揭示异步事件的暗面：并行消费和重投会让事件乱序、重复，导致数据被错误覆盖。这为下一模块的乐观并发控制（版本号）埋下伏笔。",
                prereqSims: ["miniAckRedeliver", "miniOCC"]
            }
        }
    },
    orders: {
        title: "订单服务与乐观并发",
        topics: {
            "orders-service-setup": {
                num: "001", name: "Orders 服务与服务耦合", level: "intermediate",
                concept: "Orders 服务管订单：下单要知道票价与票是否可订；它不直接调 tickets 服务（同步耦合），而是监听 ticket 事件在本地维护一份 Ticket 副本，读自己的库",
                scenario: "用本地数据副本解除服务间同步依赖",
                simulate: "ordersServiceSetup",
                prereq: "需先理解事件驱动与物化视图。本节实现 orders 服务，并强调一个原则：服务需要别人的数据时不直接调用对方，而是订阅事件在本地存一份副本，下单时只读自己的数据库。",
                prereqSims: ["miniPubSub", "miniInMemoryDB"]
            },
            "order-status-enum": {
                num: "002", name: "OrderStatus 状态枚举", level: "intermediate",
                concept: "订单状态用 OrderStatus 枚举固定在 common 包：Created/Cancelled/AwaitingPayment/Complete，禁用魔法字符串；状态流转构成清晰的状态机",
                scenario: "用枚举表达订单的生命周期状态",
                simulate: "orderStatusEnum",
                prereq: "需先理解共享 common 包与状态机。本节用枚举把订单的四种状态固化下来：Created→(锁票失败/取消/过期)→Cancelled、Created→AwaitingPayment→Complete，各服务统一引用同一枚举。",
                prereqSims: ["miniFSM", "miniAbstractClass"]
            },
            "mongoose-refs": {
                num: "003", name: "Mongoose Refs 与预留查询", level: "advanced",
                concept: "Order 用 ref 关联 Ticket，populate 取出完整门票；下单前用 $in 查这张票是否存在「未取消」的订单(Created/AwaitingPayment/Complete)，被占用则拒绝，防超卖",
                scenario: "关联门票并防止同一张票被多人下单",
                simulate: "mongooseRefs",
                prereq: "需先理解 Mongoose 模型与本地副本。本节建立订单与门票的关联：用 ref + populate 引用门票，并用 $in 状态查询判断票是否已被有效订单占用，未占用才允许下单，杜绝一票多卖。",
                prereqSims: ["miniInMemoryDB", "miniOCC"]
            },
            "order-expiration-time": {
                num: "004", name: "订单过期时间与发布事件", level: "advanced",
                concept: "把支付时限抽成常量(15 分钟)，以此刻向后推算 expiresAt；创建订单后发布 OrderCreated 事件，data 带 expiresAt(toISOString)，供过期服务安排到点取消",
                scenario: "给订单设定过期时刻并广播创建事件",
                simulate: "orderExpirationTime",
                prereq: "需先理解订单状态与事件发布。本节给订单设过期时间：以当前时间加 15 分钟得到 expiresAt 存入订单，并发出携带该时间锚点的 OrderCreated 事件，过期服务据此安排延时取消。",
                prereqSims: ["miniDelayQueue", "miniPubSub"]
            },
            "optimistic-concurrency": {
                num: "005", name: "乐观并发控制(OCC)", level: "advanced",
                concept: "乱序事件可能用旧数据覆盖新数据；用 mongoose-update-if-current 给文档加 version，更新时条件「id 且 version=N」匹配才改并自增，不匹配则失败，杜绝后写覆盖先写",
                scenario: "用版本号防止并发/乱序事件错误覆盖数据",
                simulate: "optimisticConcurrency",
                prereq: "需先理解乱序事件问题与乐观锁。本节用乐观并发控制兜底：每条记录带版本号，更新请求必须匹配「指定 id + 指定版本」才生效并把版本加一，两个并发更新只有一个成功。",
                prereqSims: ["miniOCC", "miniInMemoryDB"]
            },
            "event-versioning": {
                num: "006", name: "事件版本与乱序处理", level: "advanced",
                concept: "每个事件 data 带 version；监听器只处理「版本恰好衔接」的事件(查 version-1)，超前事件不 ack 让其重投，等缺失的前序事件补齐后按序应用，最终收敛",
                scenario: "在接收端保证事件按版本顺序生效",
                simulate: "eventVersioning",
                prereq: "需先理解 OCC 与 manual ack。本节在监听端落实顺序保证：事件携带 version，只处理版本号恰好衔接的事件，超前的先不确认、靠重投延后，从而把乱序事件重新拉回正确顺序。",
                prereqSims: ["miniOCC", "miniAckRedeliver"]
            }
        }
    },
    expiration: {
        title: "过期服务与延时队列",
        topics: {
            "expiration-service": {
                num: "001", name: "Expiration 服务设计", level: "intermediate",
                concept: "订单创建后 15 分钟未付款要自动取消；专设 Expiration 服务监听 OrderCreated，到点后发 ExpirationComplete 事件；难点在「如何延时到精确时刻再触发」",
                scenario: "设计一个负责定时触发的独立服务",
                simulate: "expirationService",
                prereq: "需先理解订单过期时间与事件驱动。本节设计过期服务：它专门负责「等待」——监听订单创建，记下过期时刻，时间一到就发出过期完成事件，触发后续取消流程。",
                prereqSims: ["miniDelayQueue", "miniPubSub"]
            },
            "bull-redis-queue": {
                num: "002", name: "Bull + Redis 延时队列", level: "advanced",
                concept: "用 Bull 任务队列(底层 Redis)实现延时：创建 queue 定义 process 处理逻辑；不是普通 FIFO，而是支持 delay 选项——任务入队后延迟指定毫秒才被处理",
                scenario: "用任务队列实现可靠的延时触发",
                simulate: "bullRedisQueue",
                prereq: "需先理解队列与延时队列概念。本节引入 Bull：一个基于 Redis 的任务队列。它能给任务设 delay，让任务到点才出队执行，正好满足「订单 15 分钟后过期」这种延时需求。",
                prereqSims: ["miniDelayQueue", "miniInMemoryDB"]
            },
            "delayed-job": {
                num: "003", name: "延时任务入队与处理", level: "advanced",
                concept: "OrderCreated 监听器收到事件→计算 delay = expiresAt - now→把 {orderId} 入队设 delay→ack；延时结束 Bull 调 process 回调取 orderId，发布 ExpirationComplete",
                scenario: "把订单剩余等待时间转成队列延时并到点触发",
                simulate: "delayedJob",
                prereq: "需先理解 Bull 延时队列与 NATS 监听器。本节连接两者：过期服务收到订单后计算还要等多久，把任务带着延时丢进 Bull；延时结束触发处理函数，取出订单 id 发出过期完成事件。",
                prereqSims: ["miniDelayQueue", "miniPubSub"]
            },
            "expiration-event-chain": {
                num: "004", name: "过期取消事件链", level: "advanced",
                concept: "ExpirationComplete→Orders 服务监听→若订单未完成则置 Cancelled 并 emit OrderCancelled→tickets 解锁、payments 标记取消；已付款(Complete)订单则放过",
                scenario: "追踪过期触发的跨服务取消级联",
                simulate: "expirationEventChain",
                prereq: "需先理解过期完成事件与各服务监听器。本节串起完整事件链：过期完成后订单服务取消未付款订单并广播 OrderCancelled，门票解除锁定、支付同步状态；已完成订单则被守卫放过。",
                prereqSims: ["miniPubSub", "miniFSM"]
            }
        }
    },
    payments: {
        title: "支付服务与 Stripe",
        topics: {
            "payments-service-setup": {
                num: "001", name: "Payments 服务与字段复制", level: "intermediate",
                concept: "Payments 服务管支付：只需订单的部分字段(id/status/version/userId/price)，在本地建精简 Order 模型仅复制需要的字段；监听 OrderCreated/OrderCancelled 维护副本",
                scenario: "为支付按需在本地复制订单数据",
                simulate: "paymentsServiceSetup",
                prereq: "需先理解本地数据副本与事件驱动。本节实现支付服务，并强调「只复制用得到的字段」：支付不关心门票详情，只需订单的状态、价格、归属和版本，本地模型保持精简、按版本同步。",
                prereqSims: ["miniPubSub", "miniOCC"]
            },
            "stripe-charge": {
                num: "002", name: "Stripe 收款流程", level: "advanced",
                concept: "前端用 Stripe.js 把卡号换成一次性 token(卡号不经过自己服务器)；后端用 stripe.charges.create({source:token,amount}) 扣款；amount 以「分」为单位",
                scenario: "安全地通过 Stripe 完成真实扣款",
                simulate: "stripeCharge",
                prereq: "需先理解前后端职责与密钥管理。本节接入 Stripe：浏览器里的 Stripe JS 把卡信息直接换成 token，后端只拿 token 发起扣款，真实卡号全程不经过我们的服务器，免去合规重担。",
                prereqSims: ["miniJWT", "miniMiddleware"]
            },
            "payment-validation": {
                num: "003", name: "支付前的订单校验", level: "intermediate",
                concept: "扣款前过三道闸门：订单存在(否则404)、订单属于当前用户(否则401，防替他人付款)、订单未取消(Cancelled 则400)；任一不过直接拒绝、绝不扣款",
                scenario: "在扣款前严格校验订单合法性",
                simulate: "paymentValidation",
                prereq: "需先理解订单状态复制与中间件。本节做支付前的守门：确认订单存在、是本人订单、未被取消，三道闸门全过才向 Stripe 发起扣款，保护用户资金安全。",
                prereqSims: ["miniMiddleware", "miniFSM"]
            },
            "payment-complete-event": {
                num: "004", name: "订单完成事件与竞态收口", level: "advanced",
                concept: "扣款成功→存 Payment 记录→emit PaymentCreated→Orders 监听后把订单置 Complete；过期监听里加守卫：已 Complete 的订单即便到点也不再取消，收口付款 vs 过期竞态",
                scenario: "用支付事件驱动订单走向完成态",
                simulate: "paymentCompleteEvent",
                prereq: "需先理解事件发布与订单状态机。本节收尾整个购票闭环：支付成功发出 PaymentCreated，订单服务据此标记订单 Complete；并在过期监听里放过已完成订单，解决付款与过期取消的竞态。",
                prereqSims: ["miniPubSub", "miniFSM"]
            }
        }
    },
    cicd: {
        title: "CI/CD 与生产部署",
        topics: {
            "github-actions-test": {
                num: "001", name: "GitHub Actions 触发测试", level: "advanced",
                concept: "在 .github/workflows 写 YAML：on pull_request 触发，jobs 里 checkout→装依赖→跑 npm test；PR 页面直接显示测试通过/失败，挡住坏代码合入",
                scenario: "用 CI 在合入前自动跑测试把关",
                simulate: "githubActionsTest",
                prereq: "需先理解开发工作流与测试体系。本节配置 GitHub Actions：用 workflow YAML 声明在 PR 时自动检出代码、安装依赖、运行测试，让每个 PR 都被自动验证，不绿不许合。",
                prereqSims: ["miniContainer", "miniInMemoryDB"]
            },
            "selective-parallel-test": {
                num: "002", name: "并行与选择性测试", level: "intermediate",
                concept: "monorepo 里只改了某服务时不必全量测；给每个服务配独立 workflow 并用 paths 过滤，只在相关目录变更时触发，多服务测试并行跑，缩短反馈时间",
                scenario: "只测改动相关的服务以加速 CI",
                simulate: "selectiveParallelTest",
                prereq: "需先理解 GitHub Actions 工作流。本节优化 CI 效率：给每个服务配独立 workflow 并用 paths 限定触发范围，改谁测谁、互不相干的服务并行测试，避免每次都全量空跑。",
                prereqSims: ["miniLoadBalance", "miniContainer"]
            },
            "hosted-cluster-deploy": {
                num: "003", name: "托管集群部署", level: "advanced",
                concept: "合入 master 触发部署 workflow：docker build 构建镜像→推送到镜像仓库→kubectl set image 滚动重启对应 Deployment，让托管集群拉取新镜像上线",
                scenario: "把合并的代码自动构建并部署到云集群",
                simulate: "hostedClusterDeploy",
                prereq: "需先理解 Deployment 滚动更新与镜像构建。本节实现自动部署：主干更新后 CI 构建并推送新镜像，再用 kubectl 触发对应 Deployment 滚动重启，零停机地把新版本推上托管集群。",
                prereqSims: ["miniContainer", "miniDesiredState"]
            },
            "prod-vs-dev-manifest": {
                num: "004", name: "Prod vs Dev 配置分离", level: "advanced",
                concept: "开发用 Skaffold + 本地集群，生产用云托管集群；manifest 分 dev 与 prod(域名、镜像 tag、Ingress host 不同)，Secret 在生产集群手动创建，避免开发配置泄漏到生产",
                scenario: "区分开发与生产环境的配置",
                simulate: "prodVsDevManifest",
                prereq: "需先理解 K8s manifest 与 Secret。本节分离环境：开发与生产用不同的 manifest（域名、镜像来源、Ingress 主机不同），生产密钥单独创建，确保两套环境配置互不串扰。",
                prereqSims: ["miniDesiredState", "miniVirtualIP"]
            },
            "domain-go-live": {
                num: "005", name: "域名配置与正式上线", level: "intermediate",
                concept: "买域名→把域名 DNS 指向集群的 LoadBalancer 入口→Ingress 配置匹配真实 host→访问域名走通整个票务系统，完成从本地到公网的最后一跳",
                scenario: "把系统绑定真实域名对公网上线",
                simulate: "domainGoLive",
                prereq: "需先理解 Ingress 与 LoadBalancer。本节完成上线最后一步：注册域名、把它的 DNS 解析指向集群入口、Ingress 按真实域名路由，让公网用户通过域名访问整套票务微服务。",
                prereqSims: ["miniVirtualIP", "miniLoadBalance"]
            }
        }
    }
};

// ==================== 前置知识库 ====================
// 每个前置概念都有一个 minisim.js 中的小模拟（sim 字段），供详情区 🔬 与前置知识弹窗播放。
// ⚠ sim 字段必须与 minisim.js 中 MiniSimulators.xxx 实际函数名一致（共 18 个）。

const PREREQUISITE_DATA = {
    webbasics: {
        title: "🌐 Web 与服务基础",
        keywords: [
            { id: "sync-async", name: "同步 vs 异步通信", desc: "同步直连要等对方返回；异步把消息抛给中间人，发完即走、解耦", sim: "miniSyncVsAsync" },
            { id: "middleware", name: "Express 中间件链", desc: "请求依次穿过一串中间件函数，每个可处理、放行或终止", sim: "miniMiddleware" },
            { id: "load-balance", name: "负载均衡", desc: "把请求/任务分摊到多个后端实例，分散压力", sim: "miniLoadBalance" },
            { id: "virtual-ip", name: "稳定虚拟 IP / 服务发现", desc: "用稳定的虚拟 IP / 服务名屏蔽后端实例地址变化", sim: "miniVirtualIP" }
        ]
    },
    eventing: {
        title: "📡 事件与消息传递",
        keywords: [
            { id: "pubsub", name: "发布订阅", desc: "发布者发消息到主题，多个订阅者各自接收，彼此不直接认识", sim: "miniPubSub" },
            { id: "event-bus", name: "事件总线", desc: "居中接收事件并广播给所有监听者，让服务彼此解耦", sim: "miniEventBus" },
            { id: "ack-redeliver", name: "确认与重投", desc: "处理成功才确认(ack)，未确认的消息超时后重新投递", sim: "miniAckRedeliver" }
        ]
    },
    container: {
        title: "📦 容器与编排",
        keywords: [
            { id: "container", name: "容器", desc: "把应用与其依赖打包成可移植单元，复用宿主内核运行", sim: "miniContainer" },
            { id: "image-layer", name: "镜像分层与缓存", desc: "镜像由只读层叠加，未变的层在重建时直接复用", sim: "miniImageLayer" },
            { id: "desired-state", name: "声明式期望状态", desc: "声明「我要什么」，控制器持续比对并自动维持现状", sim: "miniDesiredState" }
        ]
    },
    backend: {
        title: "🗄️ 后端与数据",
        keywords: [
            { id: "jwt", name: "JWT 令牌", desc: "自包含的签名令牌，承载身份信息，可被各服务本地验证", sim: "miniJWT" },
            { id: "hash-compare", name: "密码哈希与比对", desc: "密码加盐单向哈希存储，登录时比对哈希而非明文", sim: "miniHashCompare" },
            { id: "in-memory-db", name: "内存数据库与文档", desc: "用内存版数据库做隔离测试，按 Schema 存取文档", sim: "miniInMemoryDB" },
            { id: "fsm", name: "状态机", desc: "对象在有限状态间按事件迁移，任一时刻只处于一个状态", sim: "miniFSM" }
        ]
    },
    typescript: {
        title: "🔷 TypeScript 与工程",
        keywords: [
            { id: "type-check", name: "TS 接口与类型检查", desc: "用接口描述对象形状、用泛型参数化类型，编译期检查", sim: "miniTypeCheck" },
            { id: "abstract-class", name: "类继承与抽象类", desc: "基类封装通用逻辑，子类继承并填空，复用消除样板", sim: "miniAbstractClass" }
        ]
    },
    concurrency: {
        title: "⚙️ 并发与队列",
        keywords: [
            { id: "occ", name: "乐观并发(版本号)", desc: "更新时校验版本号，匹配才改并自增，不匹配则拒绝重试", sim: "miniOCC" },
            { id: "delay-queue", name: "延时队列", desc: "任务入队时设延时，到点才出队处理，实现定时触发", sim: "miniDelayQueue" }
        ]
    }
};

// 前置概念小模拟中文名登记（供详情区 🔬 按钮显示）
// ⚠ key 必须与 minisim.js 实际实现的 18 个 MiniSimulators 函数名一致。
const PREREQ_SIM_LABELS = {
    miniSyncVsAsync: "同步 vs 异步通信", miniMiddleware: "Express 中间件链", miniLoadBalance: "负载均衡",
    miniVirtualIP: "稳定虚拟 IP / 服务发现", miniPubSub: "发布订阅", miniEventBus: "事件总线",
    miniAckRedeliver: "确认与重投", miniContainer: "容器", miniImageLayer: "镜像分层与缓存",
    miniDesiredState: "声明式期望状态", miniJWT: "JWT 令牌", miniHashCompare: "密码哈希与比对",
    miniInMemoryDB: "内存数据库与文档", miniFSM: "状态机", miniTypeCheck: "TS 接口与类型检查",
    miniAbstractClass: "类继承与抽象类", miniOCC: "乐观并发(版本号)", miniDelayQueue: "延时队列"
};

if (typeof window !== 'undefined') {
    window.PREREQ_SIM_LABELS = PREREQ_SIM_LABELS;
}

if (typeof module !== 'undefined') module.exports = { KNOWLEDGE_DATA, PREREQUISITE_DATA, PREREQ_SIM_LABELS };
