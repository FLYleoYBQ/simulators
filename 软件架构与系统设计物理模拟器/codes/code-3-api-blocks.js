/**
 * 模块三 · API设计 (api) + 模块四 · 构建块 (blocks) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.api[key] / window.CODE_DATA.blocks[key]
 * key 必须与 data.js 中对应模块 topics 的键一致。
 * 内容为「配置片段 / 伪代码 / 架构决策清单」，逐行渲染，行号从 1 开始，
 * 供 simulators-api.js 里 codeHL(n) 点亮对应物理行。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.api = {
    // API 设计最佳实践 —— 架构决策清单（讲解来自 04/001 字幕）
    'api-design': `# API 设计最佳实践 —— 架构决策清单
# API 是工程师与客户端应用之间的「契约」，隐藏系统内部实现

## 1. API 分类（按客户端类型选择）
public   : 面向公众开放，要求先注册 register 再调用，便于管控与黑名单
private  : 仅组织内部团队使用，不对外暴露系统
partner  : 仅对有商业合作关系（客户协议）的伙伴开放

## 2. 核心设计原则（best practices）
[1] 封装 encapsulation
    # 完全隐藏内部设计与实现，并与内部实现解耦
    # 内部随时可重构，不破坏与现有客户端的契约
[2] 易用 ease-of-use
    # 同一数据/任务只提供一种方式，命名清晰，只暴露必要信息，全局一致
[3] 幂等 idempotent
    # 同一操作执行多次与一次效果相同（如更新用户地址）
    # 网络会丢消息/丢响应，幂等让客户端可安全重试
[4] 分页 pagination
    # 大数据集分段返回：指定每页大小 size + 偏移量 offset
    # 取下一段就递增 offset，避免一次返回上千条记录
[5] 异步 asynchronous
    # 耗时操作（大报表/大数据分析/视频压缩）立即返回标识符
    # 客户端凭标识符轮询进度，最终取最终结果
[6] 版本管理 versioning
    # 显式版本号，可同时维护两个版本
    # 与客户端沟通后，逐步废弃旧版本`,

    // RPC —— IDL 接口定义伪代码（讲解来自 04/003 字幕）
    'rpc': `// RPC 远程过程调用 —— IDL 接口定义（伪代码）
// 目标：远程调用看起来/用起来像本地方法（local transparency 本地透明）

// 1) 用接口描述语言 IDL 声明服务接口与数据类型
service UserService {
  // 声明可被远程调用的方法
  rpc GetUser(UserRequest) returns (UserResponse);
  rpc DebitAccount(DebitRequest) returns (DebitResponse);
}
// 自定义类型编译后生成 DTO（数据传输对象）
message UserRequest  { int32  userId = 1; }
message UserResponse { string name   = 1; int32 age = 2; }

// 2) 框架的编译器/代码生成工具由 IDL 生成两端 stub：
//    client_stub —— 客户端桩：序列化(marshalling)参数并发起连接
//    server_stub —— 服务端桩：反序列化、调用真实实现、回传结果

// 3) 运行时调用链路（对开发者透明）：
//    result = getUser(1)            # 看似本地调用
//      -> client_stub 序列化参数并发送
//      -> 网络传输到 server_stub
//      -> server_stub 反序列化 -> 调用真实 getUserImpl()
//      -> 结果序列化回传 -> client_stub 反序列化 -> 返回值

// 选型建议（来自字幕）：
//  - 适合后端到后端、系统内部组件间通信，可跨编程语言
//  - 缺点：比本地方法慢、不可靠；用幂等 + 异步方法缓解
//  - 若需直接用 HTTP cookie/header，则应改选 REST`,

    // REST —— 端点定义 GET/POST/PUT/DELETE（讲解来自 04/005 字幕）
    'rest-api': `# REST API —— 端点定义（资源导向 + HTTP 方法）
# REST = Representational State Transfer，是一组架构约束，不是协议
# 客户端请求某个具名「资源」，系统返回该资源「当前状态的表示」

## 资源命名约定（best practices）
#  - 资源用名词，动作用 HTTP 方法（动词）
#  - 集合用复数，简单资源用单数；用 / 表示层级
#  - 名字唯一、URL 友好、含义清晰（避免 items/objects 等泛词）

## 资源层级（电影流媒体示例）
GET    /movies                 # 集合资源：电影列表
GET    /movies/{id}            # 简单资源：单部电影
GET    /movies/{id}/reviews    # 子资源：该电影的评论集合
GET    /movies/{id}/actors     # 子资源：演员集合

## 四个操作 -> 映射到 HTTP 方法
GET    /users          # 读取：安全(safe)、幂等、默认可缓存
POST   /users          # 创建新资源：非幂等 -> 201 Created
PUT    /users/{id}     # 更新已有资源：幂等
DELETE /users/{id}     # 删除资源：幂等

## 关键约束（带来可扩展/高可用/高性能）
#  - 无状态 stateless：服务端不存会话，每个请求自包含 -> 易水平扩展
#  - 可缓存 cacheable：响应显式标记可缓存，省一次往返
#  - HATEOAS：响应附带超媒体链接，驱动客户端状态流转
#  - 请求体格式常用 JSON（XML 也可接受）`
};
window.CODE_DATA.blocks = {
    // 负载均衡 —— nginx upstream/server 配置片段（讲解来自 05/001 字幕）
    'load-balancing': `# 负载均衡 —— nginx 配置片段
# 角色：在一组服务器间均衡流量，对客户端隐藏服务器数量与 IP，更安全

# 定义后端服务器组（upstream）
upstream backend_pool {
    # 默认策略：轮询 round-robin（DNS 负载均衡也只有这种简单策略）
    server 10.0.0.11:8080;            # S1
    server 10.0.0.12:8080;            # S2
    server 10.0.0.13:8080 weight=2;   # S3 硬件更强 -> 加权
    # 主动健康检查：自动剔除不可达/过慢节点（DNS 做不到）
    # health_check interval=5s fails=3 passes=2;
}

server {
    listen 443 ssl;        # 软/硬件 LB：所有流量经过 LB，后端 IP 不暴露
    location / {
        proxy_pass http://backend_pool;
    }
}

# 四种负载均衡方案（来自字幕）：
#  1) DNS     —— 最便宜，返回 IP 列表轮询；缺点：不健康检查、暴露 IP
#  2) 硬件 LB —— 专用设备，为负载均衡优化
#  3) 软件 LB —— 通用机器上运行的程序，可用于内部服务间解耦
#  4) GSLB    —— DNS + LB 混合，按地理位置/负载就近路由，支持容灾
# 提供的质量属性：高可扩展 + 高可用 + 高吞吐 + 可维护（滚动发布）`,

    // 消息代理 —— 生产者/消费者/队列 伪代码（讲解来自 05/003 字幕）
    'message-broker': `// 消息代理 —— 生产者/消费者/队列 伪代码
// 作用：用队列存储消息，彻底解耦发送方与接收方，实现异步架构

// 生产者：发完即走，不等接收方确认（接收方甚至可不在线）
function producer() {
    order = receiveOrderFromUser();
    broker.send("orders", order);   // 投递到队列即返回
    return ackToUser();             // 立即给用户回执
}

// 队列：缓冲消息，吸收突发流量（削峰填谷）
//   大促时海量下单 -> 全部入队，慢慢消费，服务不被压垮

// 消费者：按自己的处理能力从队列拉取
function consumer() {
    while (true) {
        msg = broker.receive("orders");   // 队列为空则等待
        fulfillOrder(msg);                // 预订票 -> 扣款 -> 发确认邮件
    }
}

// 发布/订阅 Pub/Sub：一条消息广播给多个订阅者，新增服务零改动
broker.publish("orders", order);
broker.subscribe("orders", emailService);     // 订阅者1：发确认邮件
broker.subscribe("orders", analyticsService); // 订阅者2：购买分析
broker.subscribe("orders", pushService);      // 订阅者3：推送通知

// 质量属性：高可用（容错/防消息丢失）+ 高可扩展（缓冲突发）
// 代价：相比同步通信多一层间接，增加少量延迟`,

    // API 网关 —— 路由 + 认证 + 限流 配置清单（讲解来自 05/005 字幕）
    'api-gateway': `# API 网关 —— 路由 + 认证 + 限流 配置清单（API 组合模式）
# 网关坐落在客户端与后端微服务之间，是系统的统一入口

# 1) 安全：在唯一入口集中处理（避免每个服务各自重复实现）
security:
  ssl_termination: true        # SSL 终止：解密 HTTPS，再以明文转发内部服务
  authentication: jwt          # 鉴权：验证身份，拦截冒充者
  authorization: role-based    # 授权：按角色/权限决定可执行操作
  rate_limit: 100/min          # 限流：阻挡 DoS 攻击与滥用

# 2) 请求路由 + API 组合（一次请求 -> 拆分 -> 聚合）
routes:
  - match: GET /api/home
    # 网关并行调用多个服务，再把结果聚合为一个响应
    compose:
      - frontend-service
      - user-service
      - video-service
      - comments-service

# 3) 性能与可观测
caching: true        # 缓存静态内容与部分响应，命中则直接返回
monitoring: true     # 集中监控流量/负载，突增或骤降时告警

# 4) 协议转换：外部 REST/JSON 与 内部 gRPC / 旧服务 XML、HTTP1 互转
protocol_translation: rest-json -> internal-grpc

# 反模式提醒（来自字幕）：
#  - 网关里不要放业务逻辑（否则又退化成大单体）
#  - 网关是单点故障 -> 部署多实例 + 置于负载均衡之后
#  - 不要为优化而绕过网关，破坏抽象`,

    // CDN —— Pull/Push 缓存与回源决策表（讲解来自 05/007 字幕）
    'cdn': `# CDN 内容分发网络 —— Pull/Push 缓存与回源决策表
# 目标：把静态内容（图片/HTML/CSS/JS/视频）缓存到离用户近的边缘节点(edge/PoP)
# 收益：降低延迟、提升可用性、抵御 DDoS（恶意流量被分散到 CDN）

## 回源流程（Cache Miss -> 回源 -> 缓存 -> 后续命中）
# 1) 用户首次请求 style.css -> 边缘节点缓存未命中(MISS)
# 2) 边缘节点回源：向源服务器拉取资源（延迟较高）
# 3) 边缘节点缓存该资源并返回用户
# 4) 后续请求命中(HIT) -> 直接由边缘节点返回，省去回源往返

## 两种缓存策略对比（决策表）
# 策略 | 触发方式               | 优点                  | 缺点
# Pull | 首次请求时回源拉取 + TTL | 维护成本低，配置即可    | 首批用户延迟高；TTL 同时过期引发回源峰值
# Push | 源站主动上传/发布到边缘  | 流量几乎不回源，源站可短暂宕机 | 内容变更需主动重发，否则陈旧

## 选型建议（来自字幕）
#  - 通用网站/博客/电商：内容多、变更不定 -> 选 Pull（拉取）
#  - 直播/大型发布/固定资源：内容稳定或一次性 -> 选 Push（推送）
#  - Pull 仍需维持源站高可用：资源过期且源站不可用时用户会报错
#  - Push 若内容频繁变更，必须主动更新，否则用户拿到过期内容
# 配置示例：
#   cache: style.css  ttl=86400s  strategy=pull
#   purge: /v2/app.js             # 发布新版后清缓存，强制回源`
};
