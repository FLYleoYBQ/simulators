/**
 * 模块八 · 大数据 (bigdata) + 模块九 · 实战设计 (cases) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.bigdata[key] / window.CODE_DATA.cases[key]
 * key 必须与 data.js 中对应模块 topics 的键一致。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.bigdata = {
    // ====== 001 大数据 3V ======
    "bigdata-intro": `# 大数据 3V 特征 —— 判定是否需要大数据技术的核心标准
# 来源：大数据导论
#
# 大数据定义：数据集「太大 / 太复杂 / 来得太快」，
#   超出传统应用「足够快地处理并产生价值」的能力。
# 三大最突出特征：Volume(量) / Variety(多样性) / Velocity(速率)

# ① Volume 量 —— 需要处理、存储、分析的数据「数量」
volume:
  scale: TB / PB 级，甚至每天更多
  examples:
    - 互联网搜索：分析整个互联网，提供即时搜索
    - 医疗系统：采集分析患者数据，辅助预防/检测疾病
    - 实时安防：分析遍布城市的多路摄像头视频流以打击犯罪
    - 天气预测：汇聚卫星与各地传感器数据，预警风暴/海啸

# ② Variety 多样性 —— 来自多源、可能无结构的多种数据
variety:
  contrast: 传统系统只处理少量「结构化、定义良好」的数据
  fusion:   通过「数据融合」合并多源数据，发现单一数据源看不到的隐藏模式
  example:  社交媒体采集 点击/点赞/分享/发帖、观看时长、广告悬停时长
  insight:  聚合多用户数据 → 检测互联网趋势与兴趣聚类

# ③ Velocity 速率 —— 持续高速流入的数据流
velocity:
  cause:         要么系统规模大，要么事件频率高
  example_scale: 全球在线商店，每天数百万用户浏览购买
  example_iot:   设备不多，但每个传感器(车辆/机器人)持续高频上报位置/速度

# 价值：存储处理大数据复杂且昂贵，但收益通常大于成本
# 三种收益形式：可视化 / 即席查询(ad hoc) / 预测分析(异常检测、ML模型)`,

    // ====== 002 批处理 vs 实时处理 ======
    "batch-realtime": `# 批处理 vs 实时处理 —— 两种大数据处理范式对比决策表
# 来源：大数据处理策略（事件驱动架构）
#
# 问题：源源不断的原始数据实时涌入，如何处理以产出分析/可视化/预测？
# 两种策略：批处理(Batch) 与 实时处理(Real-time)

# ① 批处理 Batch —— 攒一批再算
batch:
  store:     原始数据存入分布式文件系统/数据库，只追加、永不修改
  principle: 不逐条处理，而是按「固定计划」或「固定记录数」成批处理
  schedule:  可每月/每天/每小时运行；每次只取上次以来的新数据
  output:    产出最新「视图」存入结构化、带索引的库供查询
  use_case:  在线课程评分加权、搜索引擎周期性爬取建索引

# ② 实时处理 Real-time —— 来一条算一条
realtime:
  pipeline:  每个事件进入队列/消息代理，处理任务逐条处理后更新查询库
  advantage: 数据一到即可分析响应，无需等待数小时
  use_case:  日志/指标实时监控、在线股票撮合与实时报价

# ③ 权衡对比（决策表）
#   维度        批处理                实时处理
#   延迟        高(分钟~小时)          低(毫秒~秒)
#   实现难度    简单(不担心延迟)        较难
#   可用性      高(旧视图仍可查)        —
#   效率/吞吐   高(成批更高效)          逐条较低
#   容错        高(原数据在,可改bug重跑) —
#   分析深度    深(跨年/数据融合/ML)    浅(仅近期数据,难做融合)
# 结论：批处理重「深度与准确」，实时重「即时响应」，按延迟需求取舍`,

    // ====== 003 Lambda 架构 ======
    "lambda-arch": `# Lambda 架构 —— 批处理 + 实时处理的混合架构
# 来源：Lambda 架构（Nathan Marz 提出）
#
# 动机：很多场景同时需要「批处理的深度准确」与「实时的低延迟」，
#   单选其一都不够 → Lambda 兼得两者之长。
# 三层：批处理层(Batch) + 速度层(Speed) + 服务层(Serving)

# 数据进入系统后，同时分发到 批处理层 与 速度层（双写）
on_event(data):
    batch_layer.append(data)    # 双写：批处理层
    speed_layer.ingest(data)    # 双写：速度层

# ① 批处理层 Batch Layer —— 系统记录 + 预计算批视图
batch_layer:
    master_set: 不可变，只追加、永不修改；存于分布式文件系统
    job:        周期扫描「全量」数据，可顺带纠错/去重
    output:     覆盖只读的预计算批视图；追求「完美准确」

# ② 速度层 Speed Layer —— 补偿批处理的高延迟
speed_layer:
    pipeline: 数据入队列/消息代理，逐条实时处理写入实时视图
    scope:    只处理「最新」数据，不求完整、不做复杂纠正
    role:     填补「当下」与「上次批处理完成」之间的空档

# ③ 服务层 Serving Layer —— 合并响应即席查询
serving_layer.query(q):
    return merge(batch_view, realtime_view)   # 历史(批) ∪ 最新(实时)

# 实践场景(AdTech)：广告 曝光/点击/购买 三类事件
#   "当前在看广告人数" → 走速度层
#   "过去24h曝光数"    → 合并：近2h(速度层) + 前22h(批处理层)
#   "投入产出比 ROI"   → 依赖批处理层的深度分析与数据融合`
};
window.CODE_DATA.cases = {
    // ====== 001 论坛需求与 API ======
    "forum-design": `# 论坛系统设计(一) —— 需求收集 + REST API
# 来源：设计高可扩展讨论论坛 1（需求与 API）
#
# 任务：设计可扩展公共讨论论坛 —— 发帖、评论、投票(顶/踩)、热门信息流
# 系统设计四步法：收集需求 → 定义 API → 功能架构 → 优化非功能需求

# ① 功能需求 Functional
functional:
  - 用户注册/登录后才能发帖、投票、评论
  - 发帖：标题 + 话题标签 + 正文(文本与图片)
  - 评论：对任意帖子评论，按时间顺序平铺为扁平列表
  - 删除：用户可随时删除自己的帖子或评论
  - 投票：登录用户对帖子/评论 顶(upvote) 或 踩(downvote)
  - 信息流：首页展示「过去24小时」最热帖子(热度=顶数-踩数)

# ② 非功能需求 Non-functional
nonfunctional:
  scalability: 可从极低流量增长到百万用户，并扛住突发峰值
  performance: 每次交互在数百毫秒内响应
  availability: 三个9即可(非银行级关键系统)
  tradeoff:    帖子/评论/投票 优先「可用性」over「一致性」
  durability:  数据除非显式删除，否则永不丢失

# ③ REST API(四步：实体 → URI → 表示 → HTTP 方法)
api:
  POST   /users                 注册 / 登录(创建会话令牌,故用POST)
  POST   /posts                 创建帖子
  GET    /posts                 获取帖子(分页,每页20条)
  DELETE /posts/{id}            删除帖子
  POST   /posts/{id}/comments   发表评论
  GET    /posts/{id}/comments   获取评论列表(分页/无限滚动)
  POST   /posts/{id}/votes      顶/踩 帖子或评论
  POST   /images                上传图片(GET 按URL取图)
# 关键观察：必须用 API 分页限制单次返回数据量(满足性能要求)`,

    // ====== 002 论坛架构设计 ======
    "forum-arch": `# 论坛系统设计(二) —— 微服务架构与非功能优化
# 来源：设计高可扩展讨论论坛 2 & 3（功能架构 / 最终架构）
# 思路：先按功能需求拆服务，再叠加 可扩展/性能/高可用 的非功能优化

# ① 微服务拆分（每个领域一个服务 + 独立数据库）
services:
  user_service:         用户注册/登录，SQL 库存账号与密码安全表示
  post_comment_service: 帖子+评论合并(结构相近),NoSQL 文档库;图片存对象存储
  voting_service:       独立投票库,每票记 用户ID+帖ID+(+1/-1)+时间戳,防重复投票
  ranking_service:      物化视图模式,读优化库,排好序待取

# ② 排名服务用「批处理」算热门(24h 滑动窗口)
ranking_job:
  schedule: 每 10/30/60 分钟运行一次(无需实时精确排序)
  step1:    向投票服务取「过去24h」的所有投票
  step2:    按帖子汇总 顶-踩 并按热度排序
  step3:    从帖子服务拉取内容存读优化库;首页取 top20(分页 offset)

# ③ 可扩展性 Scalability
scalability:
  - 每个服务前置负载均衡器,按各自流量独立横向扩展
  - API 网关解耦前端与内部结构,提升组织可扩展性
  - 帖子按 postID 哈希分片;评论按 (postID,commentID) 复合索引 + 范围分片

# ④ 性能 Performance
performance:
  - 图片走 CDN(pull 模型,长TTL)就近分发;静态 HTML 也卸载到 CDN
  - API 网关层缓存热门帖,每几分钟刷新(契合可用性优先)
  - 数据库加索引(postID/复合索引)加速查询
  - 投票经消息代理异步汇总到帖子的 总顶/总踩 字段(削峰)

# ⑤ 高可用 & 持久性
availability:
  - 数据库/消息代理/服务 全部多副本复制
  - 多数据中心部署 + 全局负载均衡,区域故障可切换
  - 选 AP(可用+分区容忍) 配置 + 复制 + 滚动备份 保证不丢数据`,

    // ====== 003 电商需求与时序图 ======
    "ecommerce-design": `# 电商平台设计(一) —— 双角色需求 + 时序图
# 来源：设计电商市场平台 1（需求与时序图）
#
# 任务：可扩展电商市场,商家上架销售,用户浏览/搜索/购买(全球数百万用户)
# 两类参与者：商家(Merchant) 与 买家(Buyer),需分别澄清功能

# ① 商家侧 Merchant —— 低频写,要求强一致
merchant:
  product_mgmt: 注册登录、创建商品、改属性、改库存、查看商品数据
  analytics:    商家仪表盘看「实时在看人数」+ 历史与预测趋势
  quality:      规模小(数百商家),延迟可放宽(P50<1s),库存/商品偏CP,可用99.5%

# ② 买家侧 Buyer —— 高频读,要求高可用
buyer:
  storefront: 浏览 + 按标题/类目/描述搜索,无需注册,商品评论不在范围
  checkout:   加购物车(纯客户端)→结账页看含税总价→填配送/支付→一键下单
  notify:     下单后全程 邮件 + 推送 通知
  quality:    规模大(千万用户),P50<200ms/P99<500ms;店面偏AP,库存偏CP,可用≥99.99%

# ③ 买家购买时序图(Sequence Diagram)
sequence:
  1. 买家 → 系统：请求商品列表(API 分页)
  2. 买家 → 系统：搜索商品(分页)
  3. 买家 → 系统：提交购物车(商品+数量) → 返回含税总价
  4. 买家 → 系统：填好信息点购买 → 记录订单、扣库存、回确认
  5. 系统 → 支付API：计费; 系统 → 物流API：安排发货(异步)
  6. 各阶段 → 用户：邮件 + 推送;物流进展回调 → 再次通知

# 核心洞察：同一系统内 商家(CP) 与 买家(AP) 的 CAP 需求相反 → 差异化架构
# 第三方可外包：支付、物流 交给 third-party API`,

    // ====== 004 电商架构设计 ======
    "ecommerce-arch": `# 电商平台设计(二) —— 微服务全景：CQRS + 事件溯源 + Lambda
# 来源：设计电商市场平台 2 & 3（功能图 / 最终架构）
# 用微服务把 商家/买家/下单 的职责分到不同代码库与团队

# ① 商家侧服务
merchant_side:
  product_management_service: web 管理台,SQL 库存商家信息与凭据
  product_service:            商品写模型,NoSQL 文档库(商品属性可选/不一)
  inventory_service:          库存读写,高性能键值存储(KV)
  object_store:               存商品图片(并生成缩略图)

# ② CQRS 拆分搜索读路径（商家写 vs 买家读 冲突）
cqrs_search:
  problem:                解决 商家写密集要一致 / 买家读密集要可用 的冲突
  product_search_service: 经消息代理接收 product_service 的商品更新事件
  store:                  读优化库(AP),NoSQL + 文本搜索引擎,对标题/描述/类目建索引
  gateway:                API 网关统一接入 web/移动端 请求

# ③ 结账与订单（Event Sourcing 事件溯源）
checkout:
  tax_service:          按价格/类型/IP定位算税(读价直连 product_service 源头)
  order_flow:           收到库存服务响应即回确认,计费与发货「异步」依次进行
  event_sourcing:       订单状态以事件追加存储 → 审计、故障恢复
  recovery:             orders_recovery 订阅事件,卡住的在途订单可续跑
  notification_service: 订阅订单事件发 邮件/推送;暴露API给物流回调

# ④ 商家分析（Lambda 架构）
analytics_lambda:
  source:      商品被浏览/订单完成 各发事件到消息代理
  speed_layer: 实时 —「当前在看人数」; batch_layer: 定时 — 历史与预测趋势(数据融合)

# ⑤ 非功能优化（最终）
nonfunctional:
  - 服务前置负载均衡 + 自动扩缩;商家库 CP,店面/搜索库 AP
  - 缩略图 + CDN 降图片延迟;搜索服务加内存缓存热门查询
  - 数据库多副本复制;事件驱动缓冲购买峰值;多数据中心+全局负载均衡容灾`
};
