/**
 * 模块五 · 数据库 (db) + 模块六 · 架构模式 (patterns) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.db[key] / window.CODE_DATA.patterns[key]
 * key 必须与 data.js 中对应模块 topics 的键一致。
 * 内容为「建表/伪代码/选型决策清单」，逐行渲染，行号从 1 开始，
 * 供 simulators-db.js 里 codeHL(n) 点亮对应物理行。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.db = {
    // 关系型数据库与 ACID —— SQL 建表 + 转账事务（讲解来自 06/001 字幕）
    'relational-db': `# 关系型数据库与 ACID —— SQL 建表 + 转账事务（讲解来自 06/001 字幕）
# 数据存放在「表」中：每行是一条记录，所有记录共享一组预定义列(列=名字+类型+约束)

## 1. 预定义 Schema 建表（结构必须提前定义好，改 Schema 需停机维护）
CREATE TABLE users (
  id     INT PRIMARY KEY,            # 主键：唯一标识一条记录
  name   VARCHAR(50) NOT NULL,
  email  VARCHAR(100) UNIQUE
);
CREATE TABLE orders (
  id       INT PRIMARY KEY,
  user_id  INT REFERENCES users(id),     # 外键：建立表与表之间的关系
  amount   DECIMAL CHECK (amount >= 0)    # 约束：金额非负
);

## 2. JOIN 关联两表，消除数据重复（省存储 = 省成本）
SELECT u.name, o.amount
FROM users u JOIN orders o ON u.id = o.user_id;

## 3. ACID 事务：一组操作对外表现为「单个操作」（转账示例）
BEGIN TRANSACTION;
  UPDATE accounts SET balance = balance - 100 WHERE user = 'Alice';
  UPDATE accounts SET balance = balance + 100 WHERE user = 'Bob';
COMMIT;            # 全部成功才提交
ROLLBACK;          # 任一步失败则整体回滚，绝不停在中间态

## 4. ACID 四性
# A 原子性 Atomicity:   一组操作要么全发生、要么全不发生(非全即无)
# C 一致性 Consistency: 已提交的事务对后续查询可见，且不违反任何约束
# I 隔离性 Isolation:   并发事务互不可见对方的中间状态
# D 持久性 Durability:  事务一旦完成，最终状态永久保存(断电也不丢)`,

    // 非关系型数据库 (NoSQL) —— 三大类选型决策（讲解来自 06/003 字幕）
    'nosql-db': `# 非关系型数据库 (NoSQL) —— 三大类选型决策表（讲解来自 06/003 字幕）
# 动机：解决关系库的痛点——固定 Schema 太死、表结构不贴近编程语言、读偏慢

## 共同特点
# - 灵活 Schema：同组记录无需相同结构，可单独给某些记录加字段
# - 原生数据结构：贴近 list/map/对象，通常省去 ORM 翻译
# - 面向更快的查询(按用例优化)，代价是弱化复杂分析/JOIN，且很少支持 ACID

## 1. 键值存储 (Key-Value)   代表: Redis / DynamoDB
#   模型: key -> value(对数据库不透明，可为整数/字符串/数组/二进制 blob)
#   像一个超大规模 HashMap / 字典，读写 O(1)
#   适用: 计数器、缓存页面/数据、会话 Session、排行榜

## 2. 文档存储 (Document)    代表: MongoDB / CouchDB
#   模型: 集合中存一个个文档，每个文档像带不同属性的对象
#   文档(JSON / YAML / XML)更易映射到编程语言里的对象
#   适用: 用户画像(字段各异)、内容管理(图片/评论/视频)、实时大数据

## 3. 图数据库 (Graph)       代表: Neo4j
#   模型: 文档存储的扩展，强化「连接 / 遍历 / 分析」记录间关系
#   专为导航与分析记录之间的关系而优化
#   适用: 欺诈检测、推荐引擎(电商)、社交关系网络

## 选型口诀
# 需要复杂分析 / JOIN / ACID         -> 选关系型数据库
# 数据非结构化 / 读性能第一 / 只按 key 取 -> 选 NoSQL(再按访问模式细分三类)`,

    // 数据库优化三技术 —— 索引 / 复制 / 分片（讲解来自 06/005 字幕）
    'db-optimization': `# 数据库优化三技术 —— 索引 / 复制 / 分片（讲解来自 06/005 字幕）
# 三者彼此正交，实际大规模系统中常常同时使用

## 技术① 索引 Indexing —— 提升查询性能
# 目的: 在亚线性时间内定位记录，避免全表扫描(大表极慢)
# 原理: 由某列(或多列)建一张「映射表」: 列值 -> 记录
#   放进 HashMap   -> 等值查找极快(如 WHERE city = 'LA' 立即返回)
#   放进 B-Tree    -> 值有序，范围查询 / 排序为 O(log N)
# 复合索引: 由多列组成，(city, last_name) 直接命中，免去线性扫描
# 代价: 占额外空间 + 写操作变慢(每次写还要更新索引表)

## 技术② 复制 Replication —— 提升可用性 + 吞吐
# 做法: 同一份数据在多台机器上跑多个副本 replica
# 收益: 消除单点故障(一个副本挂了，查询转到可用副本) + 读吞吐更高
# 主从模式: 主节点负责写入，从节点异步同步，读请求分摊到各从节点
# 代价: 复杂度大增，尤其写 / 更新 / 删除时的并发冲突与一致性保证

## 技术③ 分片 Partitioning / Sharding —— 提升可扩展性
# 做法: 把数据「拆开」分散到不同数据库实例(各跑一台机器)
# 收益: 存得比单机更多 + 不同分片的查询可完全并行
# 分片策略: Hash 分片(分布均匀) / Range 分片(范围查询友好)
# 代价: 同样变成分布式库，需把查询路由到正确分片，并防止某分片过大

## 备注
# 索引也广泛用于 NoSQL(如文档存储)
# 分片在 NoSQL 中是一等特性(记录天然解耦，易于分散)
# 分片思路也可用于拆分基础设施(付费用户 / 免费用户分流到不同机器)`,

    // CAP 定理 —— 网络分区时 CP vs AP 决策（讲解来自 06/007 字幕）
    'cap-theorem': `# CAP 定理 —— 网络分区时 CP vs AP 决策表（讲解来自 06/007 字幕）
# Eric Brewer 提出: 存在网络分区时，分布式库无法同时保证一致性与可用性，只能二选一

## 术语定义(CAP 语境下)
# C 一致性 Consistency: 每个读请求返回「最近一次写」或一个错误
# A 可用性 Availability: 每个请求都返回非错误响应(但不保证含最新值)
# P 分区容错 Partition Tolerance: 任意数量消息丢失 / 延迟，系统仍继续运转

## 场景: 多副本 KV 存储，Replica 3 因网络故障被隔离
# Service A 在 Replica 1 多次更新 counter，Replica 3 收不到更新
# 此时 Service B 向 Replica 3 发读请求，只能二选一：

## 决策表(仅在网络分区发生时才需要取舍)
# +------------+----------------------------------+------------------------+
# |  选择      |  行为                            |  代价                  |
# +------------+----------------------------------+------------------------+
# | CP 保一致  | Replica 3 返回错误，让其稍后重试   | 牺牲可用性(拒绝服务)    |
# | AP 保可用  | Replica 3 返回自己的旧值          | 牺牲一致性(读到旧值)    |
# +------------+----------------------------------+------------------------+

## 实战取舍(网络分区在分布式系统中不可避免，故 P 必选)
# 库存计数(在线商店) -> 选 CP: 宁可暂时不可用，也不能超卖(真金白银损失)
# 点赞 / 浏览数(社交) -> 选 AP: 短暂不一致可接受，不能让用户点不了赞
# 提示: C 与 A 并非黑即白，更像一个可调旋钮，按需求平衡(加一致性 = 减可用性)
# 只有单机(集中式)库才能同时保 C + A —— 但无法扩展、性能 / 容错差`
};
window.CODE_DATA.patterns = {
    // 多层架构 (Multi-Tier) —— 表示层/应用层/数据层（讲解来自 07/002 字幕）
    'multi-tier': `# 多层架构 (Multi-Tier) —— 表示层 / 应用层 / 数据层（讲解来自 07/002 字幕）
# 把系统拆成多个「物理 + 逻辑」层，每层职责受限，可独立部署 / 升级 / 扩展

## 注意区分两个概念
# 多层 Multi-Tier:  各层物理上跑在不同基础设施 -> 才算不同 tier
# 多分层 Multilayer: 单个应用内部的逻辑分层，运行时仍是一个 tier

## 两条约束(简化设计、保持松耦合)
# [1] 相邻层之间用 Client-Server 模型通信(很适合 RESTful API)
# [2] 不鼓励「跳层」通信，否则造成层间紧耦合

## 三层架构(最经典的 Web 服务模型)
# -- 表示层 Presentation Tier ----------------------
#    职责: 展示信息 + 接收用户输入(图形界面 GUI)
#    形态: 浏览器网页 / 移动 App / 桌面 GUI
#    原则: 不放业务逻辑(客户端代码可见，避免规则泄露 / 被篡改)
# -- 应用层 Application / Business Tier -------------
#    职责: 实现功能需求，处理表示层数据并施加业务逻辑
#    无状态化后可置于负载均衡器之后，水平扩展任意多实例
# -- 数据层 Data Tier ------------------------------
#    职责: 存储与持久化用户 / 业务数据(文件系统、数据库)
#    可用复制 / 分片等手段扩展

## 变体与权衡
# 一层: 独立单机应用       二层: (表示 + 业务) <-> 数据层
# 三层: UI <-> 业务 <-> DB(最常用)   四层: 多加 API 网关层(安全 / 格式转换 / 缓存)
# 缺点: 业务集中在单体应用 -> CPU / 内存吃紧 + 开发速度受限(合并冲突多)
# 超过四层极少见: 跳层受限会让每个请求穿过更多服务，增加延迟`,

    // 微服务架构 (Microservices) —— 服务拆分 + 独立数据库（讲解来自 07/004 字幕）
    'microservices': `# 微服务架构 (Microservices) —— 服务拆分 + 独立数据库（讲解来自 07/004 字幕）
# 把业务逻辑组织为一组「松耦合、可独立部署」的服务，每个服务由小团队拥有

## 动机(单体三层架构长大后的痛点)
# 代码库庞大: 难排错 / 难加功能 / IDE 加载慢
# 组织扩展难: 人越多合并冲突越多，会议越长越低效

## 核心优势
# 代码库小: 开发 / 构建 / 测试更快，新人更快上手
# 性能与扩展: 单实例更省 CPU / 内存，可用低端机水平加实例
# 组织扩展: 每个团队自主选语言 / 框架 / 发布节奏
# 故障隔离 Fault Isolation: 一个服务崩溃，更易隔离止损

## 最佳实践①: 单一职责原则 Single Responsibility
# 每个服务只负责一个业务能力 / 领域 / 资源 / 动作
# 目标: 任何一次改动只落在一个服务里，不牵动多团队
# 电商示例: 商品搜索 / 商品库存 / 结账 / 税费计算 / 账单 各司其职

## 最佳实践②: 每个服务独立数据库(关键!)
# 若两服务共享一个库 -> 任何 Schema / 文档结构变更都要多团队协调
# 各自独享库 -> 数据库成为服务的「实现细节」，可透明替换 / 升级
# 拆库时数据要切得让每个服务尽量自给自足，少调用其他服务
# 代价: 接受一定的数据冗余(duplication)

## 服务间通信
# 通过 API 调用(REST / gRPC)，彼此不共享数据库
# 忠告: 先用简单的单体，等它撑不住了再迁移到微服务`,

    // 事件驱动架构 (Event-Driven) —— 发布订阅事件流（讲解来自 07/006 字幕）
    'event-driven': `// 事件驱动架构 (Event-Driven) —— 发布订阅事件流（讲解来自 07/006 字幕）
// 用「不可变事件」代替「直接调用」，消除服务间的直接依赖

// 事件 = 对一个事实或变化的不可变陈述(immutable)
//   事实事件: 用户点击广告 / 商品被加入购物车
//   变化事件: 游戏玩家移动 / IoT 设备改变位置

// 三大组件
//   生产者 Producer -> 事件通道 Event Channel(消息代理) -> 消费者 Consumer

// 1) 生产者发布事件(发布后即返回，无需等待任何消费者响应)
producer.publish('TransferCompleted', { from: 'Alice', to: 'Bob', amount: 500 });

// 2) 多个消费者各自订阅同一通道，异步并行处理(彼此不知道对方存在)
broker.subscribe('TransferCompleted', notifyService.onEvent);    // 发邮件通知
broker.subscribe('TransferCompleted', fraudService.onEvent);     // 欺诈检测
broker.subscribe('TransferCompleted', analyticsService.onEvent); // 统计分析

// 银行示例: 前端服务发布「账户操作」事件 -> 账户服务订阅并更新余额
// 解耦威力: 新增「手机通知 / 欺诈检测 / 合规审计」服务时
//   只需订阅同一通道，无需改动前端服务或任何已有服务

// 收益
//   - 解耦微服务 -> 更高的水平 + 组织可扩展性
//   - 异步通信 -> 生产者不阻塞等待
//   - 实时分析事件流 -> 检测模式并即时响应(如欺诈检测看最近交易)

// 衍生模式(见 CQRS / ES 知识点)
//   - Event Sourcing 事件溯源: 只存事件，重放即得当前状态
//   - CQRS: 读写分离，各用各自优化的数据库`,

    // CQRS + 事件溯源 —— 读写分离 + 事件追加（讲解来自 07/006 字幕）
    'cqrs-es': `// CQRS + 事件溯源 (Event Sourcing) —— 读写分离 + 事件追加（讲解来自 07/006 字幕）
// CQRS = Command Query Responsibility Segregation 命令查询职责分离

// 一、事件溯源 Event Sourcing: 不存「当前状态」，只存「事件日志」
// 事件不可变 -> 永不修改，只向日志末尾追加(append-only)
eventStore.append({ seq: 1, type: 'OrderPlaced',     data: { user: 1, item: 'Book', qty: 2 } });
eventStore.append({ seq: 2, type: 'PaymentReceived', data: { order: 1, amount: 30 } });
eventStore.append({ seq: 3, type: 'OrderShipped',    data: { tracking: 'SF001' } });

// 重放事件链即可重建任意时刻的状态(天然带完整审计轨迹)
function rebuildState(events) {
  return events.reduce(function (state, e) { return apply(state, e); }, {}); // 重放 #1->#2->#3 = 当前状态
}
// 纠错只是「追加一条补偿事件」，无需修改 / 删除历史(被盗刷则补记一笔退款)
// 还可定期追加「快照事件」(如每月一次)，加速查询

// 二、CQRS: 把「写路径 Command」与「读路径 Query」彻底分开
// 写侧服务A: 接收命令 -> 验证 -> 在写优化库落库 -> 并发布更新事件
function handleCommand(cmd) {
  validate(cmd);                        // 验证库存 / 权限
  var evt = decide(cmd);                // 生成不可变事件 OrderPlaced
  eventStore.append(evt);               // 只追加
  broker.publish('OrderChanged', evt);  // 通知读侧
}
// 读侧服务B: 订阅事件 -> 异步投影到「读优化库 / 物化视图」(反范式化、预计算)
broker.subscribe('OrderChanged', function (evt) { materializedView.apply(evt); });
query('SELECT * FROM order_view');      // 读请求只走服务B，毫秒级响应

// CQRS 解决的两个问题
//   1) 读写都高负载时互相争用 -> 拆成两库各自优化
//   2) 跨多个微服务库做 JOIN 很慢 -> 服务C 订阅各方事件，维护可直接查询的物化视图`
};
