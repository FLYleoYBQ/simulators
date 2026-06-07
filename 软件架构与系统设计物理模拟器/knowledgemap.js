/**
 * 知识图谱页面 - 6 个页签完整内容
 *
 * 每个 tab 对应一个函数，返回 HTML 字符串。
 * 关键词词典 glossary 决定了哪些标签可点击查看说明。
 */

const KnowledgeMap = {};

// ==================== 0. 故事串讲 ====================
KnowledgeMap.story = function() {
    return `
        <div class="story-wrap">
            <div class="story-intro">
                <h2>📖 从零建造一座数字城市</h2>
                <p>想象你是一位城市规划师，从一块空地开始，一步步建设一座数百万人居住的数字城市。
                每一章对应系统设计的一个核心领域——读完这个故事，你将掌握全部知识点。</p>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第1章</span>📞 打通第一条电话线</h3>
                <p class="story-text">
                    城市的第一步是通信。你拉了一条电话线，连接市长办公室和施工现场。
                    这就是 <span class="tech">HTTP协议</span> 的本质——一个客户端发出请求，另一端返回响应。
                    但电话接通之前，双方要先确认线路畅通：「你好？」「我在！」「那我开始说了」——
                    这就是 <span class="tech">TCP/IP</span> 的三次握手。而要找到对方的电话号码，
                    你需要查号台——<span class="tech">DNS</span> 系统。信号从市中心到郊区需要 2 毫秒，
                    到另一个大陆需要 200 毫秒，这就是 <span class="tech">网络延迟</span> 的物理限制。
                </p>
                <div class="story-quote">📚 涉及知识：HTTP协议、TCP三次握手、DNS域名解析、网络延迟</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第2章</span>🏗️ 建造第一栋办公楼</h3>
                <p class="story-text">
                    有了通信，你开始设计第一栋建筑。建筑图纸就是你的 <span class="tech">API</span>——
                    它定义了「谁可以进入」和「能做什么」，但不暴露内部结构。
                    施工队之间通过标准化的工单传递信息，这些工单用 <span class="tech">JSON</span> 格式，
                    因为它简洁、通用、机器和人都能读懂。工单从指挥部到工地的传递过程，就是
                    <span class="tech">序列化</span> 和反序列化——把立体的「对象」压扁成可以传真的「字节流」。
                    施工队按先来后到的顺序排队领取工单，这就是 <span class="tech">队列</span> 数据结构。
                </p>
                <div class="story-quote">📚 涉及知识：API概念、JSON格式、序列化/反序列化、队列数据结构</div>
            </div>

            <div class="story-chapter warn">
                <h3><span class="ch-num">第3章</span>🗄️ 城市档案馆的诞生</h3>
                <p class="story-text">
                    城市越来越大，需要一个档案馆来记录所有居民和建筑信息。你用
                    <span class="tech">SQL</span> 作为查询语言——「找出所有住在北区、年龄大于 30 的居民」。
                    但随着人口增长，翻遍全部档案太慢了，于是你建了目录——<span class="tech">索引</span>，
                    像书的目录一样直接跳到目标页。有时候一笔业务涉及多个操作，比如转账必须
                    同时从 A 扣钱、给 B 加钱，这就需要 <span class="tech">事务</span> 保证原子性。
                    档案柜按照姓名首字母分格存放，这个分格机制就是 <span class="tech">哈希表</span>。
                </p>
                <div class="story-quote">📚 涉及知识：SQL查询、数据库索引、数据库事务(ACID)、哈希表</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第4章</span>🌐 城市联网</h3>
                <p class="story-text">
                    一栋楼不够用了。你开始建设分布式基础设施——市政大厅（服务器）和居民家（客户端）
                    形成经典的 <span class="tech">客户端-服务器</span> 模型。档案馆的数据太重要，不能只存一份，
                    于是你在东区和西区各建了一个备份，这就是 <span class="tech">数据复制</span>。
                    当主档案馆失火时，备份馆自动接管服务——<span class="tech">故障转移</span>。
                    为了加速，你在每个社区设了一个公告板，把热点公告贴在上面——这就是 <span class="tech">缓存</span>。
                </p>
                <div class="story-quote">📚 涉及知识：客户端-服务器模型、数据复制、故障转移、缓存机制</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第5章</span>📐 城市规划的工程范式</h3>
                <p class="story-text">
                    城市越建越大，你需要正规的工程方法论。首先用 <span class="tech">UML序列图</span>
                    画出每项市政服务的时序流程。然后建立 <span class="tech">SDLC</span>——
                    设计→实现→测试→部署→监控的标准化迭代循环。初期你把所有部门放在一栋大楼里
                    ——<span class="tech">单体架构</span>，简单高效。当人口暴增时，你有两个选择：
                    把大楼加盖到 100 层（<span class="tech">垂直扩展</span>）或者多建几栋楼
                    （<span class="tech">水平扩展</span>）。公文发放不能重复，收到多次相同公文只执行一次
                    ——这就是 <span class="tech">幂等性</span>。
                </p>
                <div class="story-quote">📚 涉及知识：UML序列图、SDLC、单体架构、垂直/水平扩展、幂等性</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第6章</span>🏛️ 建筑蓝图与质量标准</h3>
                <p class="story-text">
                    作为城市总规划师，你要定义 <span class="tech">软件架构</span> ——城市的总体布局。
                    三大力量驱动你的决策：居民需要什么功能（<span class="tech">功能需求</span>）、
                    建筑必须多牢固（<span class="tech">质量属性</span>）、以及预算和法规限制
                    （<span class="tech">系统约束</span>）。你为每栋建筑设定 <span class="tech">性能</span> 标准
                    ——电梯等待不超过 30 秒（P95延迟），同时设计城市的 <span class="tech">可扩展性</span>
                    以应对人口增长。最终，你与居民签订服务协议——<span class="tech">SLA</span>，
                    承诺城市服务可用率 99.99%。
                </p>
                <div class="story-quote">📚 涉及知识：软件架构定义、架构驱动因素、功能/质量属性/约束需求、性能、可扩展性、SLA/SLO/SLI</div>
            </div>

            <div class="story-chapter warn">
                <h3><span class="ch-num">第7章</span>🔌 城市的服务接口与基础设施</h3>
                <p class="story-text">
                    城市需要标准化的服务窗口。你设计了 <span class="tech">REST API</span>，
                    让居民通过统一的地址（URL）和动作（GET/POST/PUT/DELETE）获取服务。
                    部门之间的内部通信用更快的 <span class="tech">RPC</span>——像内线电话一样高效。
                    城市入口设置了一个大门——<span class="tech">API网关</span>，统一处理身份验证、
                    流量控制和日志记录。为了让郊区居民也能快速获取信息，你在各区部署了
                    <span class="tech">CDN</span> 公告站。入口处的交通警察——<span class="tech">负载均衡</span>，
                    把车流均匀分配到各条道路。紧急公告通过城市广播系统下发，收听者不需要排队等候——
                    这就是 <span class="tech">消息代理</span> 的发布/订阅模式。
                </p>
                <div class="story-quote">📚 涉及知识：REST API、RPC、API网关、CDN、负载均衡、消息代理</div>
            </div>

            <div class="story-chapter danger">
                <h3><span class="ch-num">第8章</span>🗃️ 城市数据的存储与权衡</h3>
                <p class="story-text">
                    随着城市数据爆炸式增长，单一档案馆无法满足所有需求。
                    你引入了 <span class="tech">关系型数据库</span> 管理结构化的居民信息（强一致性、复杂查询），
                    同时用 <span class="tech">NoSQL</span> 存储灵活多变的社交动态。
                    为了应对海量数据，你对档案进行了三大优化：<span class="tech">索引</span> 加速读取、
                    <span class="tech">数据复制</span> 提升可用性、<span class="tech">分片</span> 支持水平扩展。
                    但分布式存储带来了一个根本性难题——<span class="tech">CAP定理</span>：
                    网络故障时，你只能在一致性和可用性之间二选一。
                </p>
                <div class="story-quote">📚 涉及知识：关系型数据库/ACID、NoSQL、数据库优化(索引/复制/分片)、CAP定理</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第9章</span>🏗️ 城市的建筑风格演变</h3>
                <p class="story-text">
                    城市从一栋大楼发展到了一个街区。你开始采用 <span class="tech">多层架构</span>，
                    将城市服务分为前台接待（表示层）、业务办理（应用层）和档案管理（数据层）。
                    当某些部门排队太长时，你把它们独立出来——<span class="tech">微服务</span> 架构诞生了。
                    部门之间不再直接打电话，而是通过公告板发布事件——<span class="tech">事件驱动架构</span>。
                    最先进的部门甚至实现了 <span class="tech">CQRS</span>，查询窗口和办理窗口完全分离，
                    并用 <span class="tech">事件溯源</span> 记录每一次状态变更。
                </p>
                <div class="story-quote">📚 涉及知识：多层架构、微服务、事件驱动架构、CQRS与事件溯源</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第10章</span>🌊 数据洪流与实战</h3>
                <p class="story-text">
                    城市进入大数据时代。海量传感器数据具备 <span class="tech">3V</span> 特征——
                    体量巨大(Volume)、类型多样(Variety)、速率飞快(Velocity)。
                    你建立了两条数据管道：<span class="tech">批处理</span> 做隔夜深度分析，
                    <span class="tech">实时处理</span> 做即时告警。为了兼得两者的优势，你采用了
                    <span class="tech">Lambda架构</span>——批处理层保证准确性，速度层保证低延迟。
                    数据流通过不同的时间 <span class="tech">窗口</span>（翻滚/跳跃/滑动/会话）进行聚合分析。
                    最终，你将所有知识应用到实战中，设计了一个百万用户的 <span class="tech">论坛</span>
                    和一个全球化 <span class="tech">电商平台</span>。
                </p>
                <div class="story-quote">📚 涉及知识：大数据3V、批处理vs实时、Lambda架构、流处理窗口、论坛设计、电商设计</div>
            </div>

            <div class="story-summary">
                <h3>🎯 三大核心法则</h3>
                <p><b>1. 权衡法则</b>：没有银弹，每个设计决策都是在性能、一致性、复杂度之间的权衡。</p>
                <p><b>2. 分而治之</b>：从单体到微服务，从单机到分布式，复杂性通过拆分来管理。</p>
                <p><b>3. 数据为王</b>：架构设计的核心是数据如何流动、存储和转换。选对数据模型，架构就成功了一半。</p>
            </div>
        </div>
    `;
};

// ==================== 1. 整体架构 ====================
KnowledgeMap.overview = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:14px;color:var(--text-dim);font-size:13px">
                从宏观视角俯瞰整个知识体系：9 大模块从基础到实战层层递进。每个节点可点击查看详细说明。
            </p>
            <div class="arch-map">
                <div class="arch-tier" style="border-left-color:var(--blue)">
                    <div class="arch-tier-title">
                        <span>🏛️ 架构基础层</span>
                        <span style="font-size:11px;color:var(--text-dim)">系统设计的起点——定义「做什么」和「受什么约束」</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">软件架构</div>
                        <div class="arch-node">功能需求</div>
                        <div class="arch-node">质量属性</div>
                        <div class="arch-node">系统约束</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--green)">
                    <div class="arch-tier-title">
                        <span>📊 质量属性层</span>
                        <span style="font-size:11px;color:var(--text-dim)">非功能需求量化——定义系统「好不好」</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">性能</div>
                        <div class="arch-node">可扩展性</div>
                        <div class="arch-node">可用性</div>
                        <div class="arch-node">容错</div>
                        <div class="arch-node">SLA</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--yellow)">
                    <div class="arch-tier-title">
                        <span>🔌 接口层</span>
                        <span style="font-size:11px;color:var(--text-dim)">系统之间如何通信</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">REST API</div>
                        <div class="arch-node">RPC</div>
                        <div class="arch-node">API网关</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--purple)">
                    <div class="arch-tier-title">
                        <span>🧱 构建块层</span>
                        <span style="font-size:11px;color:var(--text-dim)">组装系统的核心组件</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">负载均衡</div>
                        <div class="arch-node">消息代理</div>
                        <div class="arch-node">CDN</div>
                        <div class="arch-node">缓存</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--red)">
                    <div class="arch-tier-title">
                        <span>🗄️ 数据层</span>
                        <span style="font-size:11px;color:var(--text-dim)">数据如何存储、查询和扩展</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">关系型数据库</div>
                        <div class="arch-node">NoSQL</div>
                        <div class="arch-node">索引</div>
                        <div class="arch-node">分片</div>
                        <div class="arch-node">CAP定理</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--blue)">
                    <div class="arch-tier-title">
                        <span>🏗️ 架构模式层</span>
                        <span style="font-size:11px;color:var(--text-dim)">经过验证的系统组织方式</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">多层架构</div>
                        <div class="arch-node">微服务</div>
                        <div class="arch-node">事件驱动</div>
                        <div class="arch-node">CQRS</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--green)">
                    <div class="arch-tier-title">
                        <span>🌊 数据处理层</span>
                        <span style="font-size:11px;color:var(--text-dim)">大规模数据的流转与计算</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">3V</div>
                        <div class="arch-node">批处理</div>
                        <div class="arch-node">实时处理</div>
                        <div class="arch-node">Lambda架构</div>
                        <div class="arch-node">窗口</div>
                    </div>
                </div>
            </div>
        </div>
    `;
};

// ==================== 2. 时序流程 ====================
KnowledgeMap.journey = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:14px;color:var(--text-dim);font-size:13px">
                一次完整的电商购物请求，如何穿越系统架构的每一层。
            </p>
            <div class="seq-diagram">
                <div class="seq-actors">
                    <div class="seq-actor">👤 用户</div>
                    <div class="seq-actor">🌐 CDN</div>
                    <div class="seq-actor">🚪 网关</div>
                    <div class="seq-actor">⚙️ 商品服务</div>
                    <div class="seq-actor">🗄️ 数据库</div>
                    <div class="seq-actor">⚡ 缓存</div>
                    <div class="seq-actor">📬 消息队列</div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+0ms</div>
                    <div class="seq-content">
                        👤 用户 <span class="seq-arrow">→</span> 🌐 CDN：请求商品页面
                        <span class="seq-tag">DNS</span> <span class="seq-tag">HTTP协议</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+5ms</div>
                    <div class="seq-content">
                        🌐 CDN <span class="seq-arrow">→</span> 👤 用户：返回静态资源（HTML/CSS/JS/图片）
                        <span class="seq-tag">CDN</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+50ms</div>
                    <div class="seq-content">
                        👤 用户 <span class="seq-arrow">→</span> 🚪 网关：GET /api/products/123
                        <span class="seq-tag">REST API</span> <span class="seq-tag">负载均衡</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+52ms</div>
                    <div class="seq-content">
                        🚪 网关：身份验证 + 限流检查 + 路由
                        <span class="seq-tag">API网关</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+55ms</div>
                    <div class="seq-content">
                        🚪 网关 <span class="seq-arrow">→</span> ⚙️ 商品服务：转发请求
                        <span class="seq-tag">RPC</span> <span class="seq-tag">微服务</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+56ms</div>
                    <div class="seq-content">
                        ⚙️ 商品服务 <span class="seq-arrow">→</span> ⚡ 缓存：查询 product:123
                        <span class="seq-tag">缓存</span>
                    </div>
                </div>
                <div class="seq-step" style="border-left-color:var(--red)">
                    <div class="seq-time">T+57ms</div>
                    <div class="seq-content">
                        ⚡ 缓存 <span class="seq-arrow">→</span> ⚙️ 商品服务：MISS（缓存未命中）
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+58ms</div>
                    <div class="seq-content">
                        ⚙️ 商品服务 <span class="seq-arrow">→</span> 🗄️ 数据库：SELECT * FROM products WHERE id=123
                        <span class="seq-tag">SQL</span> <span class="seq-tag">索引</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+65ms</div>
                    <div class="seq-content">
                        🗄️ 数据库 <span class="seq-arrow">→</span> ⚙️ 商品服务：返回商品数据
                        <span class="seq-tag">关系型数据库</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+66ms</div>
                    <div class="seq-content">
                        ⚙️ 商品服务 <span class="seq-arrow">→</span> ⚡ 缓存：写入缓存 (TTL=300s)
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+67ms</div>
                    <div class="seq-content">
                        ⚙️ 商品服务 <span class="seq-arrow">→</span> 📬 消息队列：发布「商品被浏览」事件
                        <span class="seq-tag">消息代理</span> <span class="seq-tag">事件驱动</span>
                    </div>
                </div>
                <div class="seq-step" style="border-left-color:var(--green)">
                    <div class="seq-time">T+70ms</div>
                    <div class="seq-content">
                        ⚙️ 商品服务 <span class="seq-arrow">→</span> 👤 用户：200 OK + 商品JSON
                        <span class="seq-tag">JSON</span> <span class="seq-tag">性能</span>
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
            <h3 style="color:var(--blue);font-size:14px;margin:14px 0 8px">📊 对照表一：数据库选型对照</h3>
            <table class="kg-table">
                <tr>
                    <th>维度</th><th>关系型数据库 (SQL)</th><th>NoSQL 数据库</th>
                </tr>
                <tr><td>数据模型</td><td>表/行/列，强Schema</td><td>文档/键值/图，灵活Schema</td></tr>
                <tr><td>一致性</td><td class="good">强一致性 (ACID)</td><td class="bad">最终一致性 (BASE)</td></tr>
                <tr><td>查询能力</td><td class="good">复杂JOIN + SQL</td><td class="bad">简单查询，不支持JOIN</td></tr>
                <tr><td>水平扩展</td><td class="bad">困难，需分库分表</td><td class="good">天生支持分片</td></tr>
                <tr><td>写入性能</td><td>中等</td><td class="good">极高（追加写入）</td></tr>
                <tr><td>典型产品</td><td>MySQL, PostgreSQL</td><td>MongoDB, Redis, Cassandra</td></tr>
                <tr><td>适用场景</td><td>金融、ERP、关系复杂</td><td>缓存、日志、社交动态</td></tr>
            </table>

            <h3 style="color:var(--yellow);font-size:14px;margin:24px 0 8px">📊 对照表二：架构模式对照</h3>
            <table class="kg-table">
                <tr>
                    <th>维度</th><th>单体架构</th><th>微服务架构</th><th>事件驱动架构</th>
                </tr>
                <tr><td>部署单元</td><td>一个进程</td><td>多个独立服务</td><td>多个事件处理器</td></tr>
                <tr><td>通信方式</td><td class="good">函数调用（最快）</td><td>REST/RPC（同步）</td><td class="good">消息/事件（异步）</td></tr>
                <tr><td>数据管理</td><td>共享数据库</td><td>每服务独立DB</td><td>事件日志</td></tr>
                <tr><td>团队扩展</td><td class="bad">困难（代码耦合）</td><td class="good">每团队独立服务</td><td class="good">松耦合</td></tr>
                <tr><td>复杂度</td><td class="good">低</td><td class="bad">高（网络/一致性）</td><td class="bad">高（最终一致性）</td></tr>
                <tr><td>适合阶段</td><td>早期/小团队</td><td>成长期/大团队</td><td>高并发/松耦合</td></tr>
            </table>

            <h3 style="color:var(--green);font-size:14px;margin:24px 0 8px">📊 对照表三：API 风格对照</h3>
            <table class="kg-table">
                <tr>
                    <th>维度</th><th>REST</th><th>RPC (gRPC)</th><th>GraphQL</th>
                </tr>
                <tr><td>核心理念</td><td>资源中心</td><td>方法中心</td><td>查询中心</td></tr>
                <tr><td>传输协议</td><td>HTTP/1.1</td><td>HTTP/2</td><td>HTTP</td></tr>
                <tr><td>数据格式</td><td>JSON</td><td class="good">Protobuf（二进制）</td><td>JSON</td></tr>
                <tr><td>性能</td><td>中等</td><td class="good">高（二进制+流）</td><td>中等</td></tr>
                <tr><td>灵活性</td><td class="bad">固定端点</td><td class="bad">固定方法</td><td class="good">客户端自定义查询</td></tr>
                <tr><td>适用场景</td><td>公开API/Web</td><td>内部微服务间</td><td>复杂前端/聚合</td></tr>
            </table>

            <h3 style="color:var(--purple);font-size:14px;margin:24px 0 8px">📊 对照表四：扩展策略对照</h3>
            <table class="kg-table">
                <tr>
                    <th>维度</th><th>垂直扩展 (Scale Up)</th><th>水平扩展 (Scale Out)</th>
                </tr>
                <tr><td>方式</td><td>升级单机硬件</td><td>增加机器数量</td></tr>
                <tr><td>上限</td><td class="bad">受硬件天花板限制</td><td class="good">理论上无上限</td></tr>
                <tr><td>代码改动</td><td class="good">零改动</td><td class="bad">需要无状态设计</td></tr>
                <tr><td>单点故障</td><td class="bad">存在</td><td class="good">天然冗余</td></tr>
                <tr><td>成本曲线</td><td class="bad">指数增长</td><td class="good">线性增长</td></tr>
                <tr><td>典型做法</td><td>加CPU/内存/SSD</td><td>负载均衡+多实例</td></tr>
            </table>
        </div>
    `;
};

// ==================== 4. 选型决策 ====================
KnowledgeMap.decision = function() {
    return `
        <div class="map-section active">
            <h3 style="color:var(--blue);font-size:14px;margin:14px 0 8px">🗃️ 决策树一：数据库选型</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 数据是否有复杂的关系和事务需求？</div>
                <div class="tree-node a indent">✅ 是 → 选择 <span class="tech">关系型数据库</span> (MySQL / PostgreSQL)</div>
                <div class="tree-node q indent">Q: 否 → 数据访问模式是什么？</div>
                <div class="tree-node a indent" style="margin-left:40px">🔑 键值查找为主 → <span class="tech">Redis</span> / DynamoDB</div>
                <div class="tree-node a indent" style="margin-left:40px">📄 文档嵌套为主 → <span class="tech">MongoDB</span></div>
                <div class="tree-node a indent" style="margin-left:40px">🕸️ 关系图谱为主 → <span class="tech">Neo4j</span> (图数据库)</div>
                <div class="tree-node a indent" style="margin-left:40px">📊 宽列/时序为主 → <span class="tech">Cassandra</span> / InfluxDB</div>
            </div>

            <h3 style="color:var(--green);font-size:14px;margin:24px 0 8px">🏗️ 决策树二：架构模式选型</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 团队规模多大？</div>
                <div class="tree-node a indent">👤 ≤5人 → <span class="tech">单体架构</span>（不要过早微服务化）</div>
                <div class="tree-node q indent">Q: >5人 → 服务间是否需要强一致性？</div>
                <div class="tree-node a indent" style="margin-left:40px">✅ 需要强一致 → <span class="tech">微服务</span> + 同步RPC</div>
                <div class="tree-node q indent" style="margin-left:40px">Q: 否 → 是否有大量异步处理？</div>
                <div class="tree-node a indent" style="margin-left:60px">✅ 大量异步 → <span class="tech">事件驱动架构</span></div>
                <div class="tree-node a indent" style="margin-left:60px">❌ 少量异步 → <span class="tech">微服务</span> + 消息队列混合</div>
            </div>

            <h3 style="color:var(--yellow);font-size:14px;margin:24px 0 8px">📡 决策树三：API 风格选型</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: API 是对外公开还是内部使用？</div>
                <div class="tree-node a indent">🌐 对外公开 → <span class="tech">REST API</span>（最通用、文档最友好）</div>
                <div class="tree-node q indent">Q: 内部使用 → 对延迟敏感程度？</div>
                <div class="tree-node a indent" style="margin-left:40px">⚡ 极度敏感（<10ms）→ <span class="tech">RPC</span> (gRPC + Protobuf)</div>
                <div class="tree-node q indent" style="margin-left:40px">Q: 否 → 前端是否需要灵活查询？</div>
                <div class="tree-node a indent" style="margin-left:60px">✅ 复杂聚合查询 → GraphQL</div>
                <div class="tree-node a indent" style="margin-left:60px">❌ 简单CRUD → <span class="tech">REST API</span></div>
            </div>

            <h3 style="color:var(--red);font-size:14px;margin:24px 0 8px">⚡ 决策树四：缓存策略选型</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 数据一致性要求高吗？</div>
                <div class="tree-node a indent">✅ 极高（金融数据）→ 不缓存，或 Write-Through（同步写穿）</div>
                <div class="tree-node q indent">Q: 否 → 读写比是多少？</div>
                <div class="tree-node a indent" style="margin-left:40px">📖 读远多于写（>10:1）→ <span class="tech">缓存</span> + Cache-Aside（旁路缓存）</div>
                <div class="tree-node a indent" style="margin-left:40px">✏️ 写多读少 → Write-Behind（异步写回）</div>
                <div class="tree-node q indent" style="margin-left:40px">Q: 读写均衡 → 能容忍短暂不一致吗？</div>
                <div class="tree-node a indent" style="margin-left:60px">✅ 能 → TTL 过期 + 缓存，设 TTL=30-300s</div>
                <div class="tree-node a indent" style="margin-left:60px">❌ 不能 → Write-Through + 短 TTL</div>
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
                    <h3>🌐 网络与通信清单</h3>
                    <ul>
                        <li>确认所有外部调用设置超时（connect + read timeout）</li>
                        <li>对 HTTP 请求实施重试机制（指数退避 + 最大重试次数）</li>
                        <li>为重试操作保证<span class="tech">幂等性</span>，避免重复扣款/创建</li>
                        <li>DNS 缓存 TTL 不超过 5 分钟，防止故障转移失效</li>
                        <li>跨区域调用考虑<span class="tech">网络延迟</span>，评估是否需要数据本地化</li>
                        <li>使用<span class="tech">CDN</span>加速静态资源和多媒体文件分发</li>
                        <li>API 响应 gzip 压缩，减少传输体积 60-80%</li>
                    </ul>
                </div>
                <div class="checklist-card warn">
                    <h3>⚠️ 数据库安全清单</h3>
                    <ul>
                        <li>所有用户输入必须参数化查询，禁止拼接 <span class="tech">SQL</span></li>
                        <li>敏感字段（密码、密钥）加密存储，永不明文</li>
                        <li>数据库连接使用连接池（min=5, max=20）</li>
                        <li>高频查询字段必须建<span class="tech">索引</span>，定期审查慢查询日志</li>
                        <li>关键业务操作必须包在<span class="tech">事务</span>中，保证原子性</li>
                        <li>读写分离场景注意<span class="tech">数据复制</span>延迟（从库可能落后 1-5s）</li>
                        <li>定期全量备份 + 增量备份，验证恢复流程</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🏗️ 架构设计清单</h3>
                    <ul>
                        <li>明确<span class="tech">功能需求</span>清单——所有用例必须有验收标准</li>
                        <li><span class="tech">质量属性</span>必须可量化：P99 延迟 < 200ms, 可用性 ≥ 99.9%</li>
                        <li>识别<span class="tech">系统约束</span>：技术栈/预算/合规/团队技能</li>
                        <li>小团队从<span class="tech">单体架构</span>开始，验证商业模式后再拆分</li>
                        <li>微服务边界按业务领域（DDD）划分，不按技术层划分</li>
                        <li><span class="tech">CAP定理</span>：分区时一致性 vs 可用性，做出明确选择</li>
                        <li>每个服务必须有健康检查端点（/health）</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>📡 API 设计清单</h3>
                    <ul>
                        <li><span class="tech">REST API</span> 命名用复数名词（/users 不是 /getUser）</li>
                        <li>分页必须实现：offset/limit 或 cursor-based</li>
                        <li>返回标准 HTTP 状态码：200/201/400/401/403/404/500</li>
                        <li>版本管理：URL 路径版本 (/v1/) 或 Header 版本</li>
                        <li>大操作使用异步接口：返回 202 + 轮询/回调</li>
                        <li>错误响应包含机器可读错误码和人类可读消息</li>
                        <li>限流保护：每用户每分钟最多 60 次请求</li>
                    </ul>
                </div>
                <div class="checklist-card warn">
                    <h3>🚨 高可用清单</h3>
                    <ul>
                        <li>无单点故障：关键路径至少 2 个实例 + <span class="tech">负载均衡</span></li>
                        <li><span class="tech">故障转移</span>自动化：健康检查间隔 < 10s</li>
                        <li>数据至少 3 副本，跨可用区部署</li>
                        <li><span class="tech">SLA</span> 明确定义：99.9% = 年停机 8.7 小时</li>
                        <li>灰度发布：新版本先导流 5% 流量，观察 30 分钟</li>
                        <li>回滚预案：任何部署必须能在 5 分钟内回滚到上一版本</li>
                        <li>混沌工程：定期模拟故障（Kill 进程/断网络/注入延迟）</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🌊 数据处理清单</h3>
                    <ul>
                        <li>评估数据量级——超过单机内存 → 考虑<span class="tech">分片</span></li>
                        <li>实时需求用流处理（Kafka Streams / Flink），离线用批处理（Spark）</li>
                        <li>流处理窗口选择：固定统计用<span class="tech">翻滚窗口</span>，趋势分析用跳跃窗口</li>
                        <li>处理迟到事件：设置合理的宽限期（grace period）</li>
                        <li>数据管道必须幂等——重跑不产生重复数据</li>
                        <li>监控数据管道延迟和积压量，设置告警阈值</li>
                        <li><span class="tech">Lambda架构</span>批处理层定期修正速度层的近似结果</li>
                    </ul>
                </div>
            </div>
        </div>
    `;
};

// ==================== 关键词词典 (≥80条) ====================
KnowledgeMap.glossary = {
    'HTTP协议': {
        name: 'HTTP 超文本传输协议',
        desc: '应用层协议，定义客户端与服务器间请求-响应的通信规范。',
        detail: '主要方法：GET(读取)、POST(创建)、PUT(替换)、PATCH(部分更新)、DELETE(删除)。HTTP/1.1 使用文本协议，HTTP/2 使用二进制帧+多路复用。',
        usage: '所有 Web 应用、REST API、浏览器与服务器通信'
    },
    'TCP/IP': {
        name: 'TCP/IP 传输控制协议',
        desc: '面向连接的可靠传输层协议，通过三次握手建立连接，保证数据有序、完整到达。',
        detail: '三次握手：SYN→SYN-ACK→ACK。四次挥手关闭连接。通过序列号、确认号、滑动窗口实现流量控制和拥塞控制。',
        usage: 'HTTP、数据库连接、文件传输等几乎所有可靠通信'
    },
    'DNS': {
        name: 'DNS 域名系统',
        desc: '分布式命名系统，将人类可读的域名翻译为机器可识别的 IP 地址。',
        detail: '查询链路：浏览器缓存→OS缓存→本地DNS→根DNS→TLD DNS→权威DNS。支持 A/AAAA/CNAME/MX 等记录类型。',
        usage: '所有域名访问、CDN路由、负载均衡（DNS轮询）'
    },
    '网络延迟': {
        name: '网络延迟 (Latency)',
        desc: '数据包从源到目的地的单程传输时间，受物理距离、路由跳数和网络拥塞影响。',
        detail: '光在光纤中约 200km/ms。同城 ~1ms，跨洲 ~100-300ms。RTT = 2 × 单程延迟。',
        usage: '性能优化、CDN部署决策、数据中心选址'
    },
    'API': {
        name: 'API 应用程序编程接口',
        desc: '定义软件组件间通信的规范和契约，调用者只需知道输入和输出。',
        detail: '好的 API 应具备：完全封装（隐藏实现）、幂等性、向后兼容、良好的错误处理和文档。',
        usage: 'Web服务、SDK、操作系统接口、第三方集成'
    },
    'JSON': {
        name: 'JSON (JavaScript Object Notation)',
        desc: '轻量级数据交换格式，使用键值对组织数据，支持嵌套。',
        detail: '6种数据类型：字符串、数字、布尔、null、数组、对象。比XML更紧凑，人类可读。',
        usage: 'REST API数据传输、配置文件、NoSQL文档存储'
    },
    '序列化': {
        name: '序列化 / 反序列化',
        desc: '将内存对象转换为可传输/存储的字节流（序列化），反向还原为对象（反序列化）。',
        detail: '常见格式：JSON（可读性好）、Protobuf（紧凑高效）、MessagePack（二进制JSON）、XML。',
        usage: '网络通信、数据持久化、进程间通信、缓存存储'
    },
    '队列': {
        name: '队列 (Queue, FIFO)',
        desc: '先进先出的线性数据结构——新元素从队尾入队，取元素从队首出队。',
        detail: '时间复杂度：入队O(1)、出队O(1)。变体：优先队列、双端队列、环形队列。',
        usage: '消息队列(RabbitMQ)、任务调度、BFS算法、打印队列'
    },
    'SQL': {
        name: 'SQL 结构化查询语言',
        desc: '用于关系型数据库的标准化查询语言。',
        detail: '核心子句：SELECT(选列) FROM(指表) WHERE(过滤) JOIN(连接) GROUP BY(分组) ORDER BY(排序) LIMIT(分页)。',
        usage: 'MySQL、PostgreSQL、Oracle、SQL Server'
    },
    '索引': {
        name: '数据库索引 (Index)',
        desc: '通过额外的数据结构加速数据检索，将全表扫描 O(n) 降为 O(log n)。',
        detail: '常见类型：B+树索引（范围查询）、哈希索引（等值查询）、全文索引（文本搜索）。索引加速读取但减慢写入。',
        usage: '高频查询字段、主键、外键、搜索条件字段'
    },
    '事务': {
        name: '数据库事务 (Transaction)',
        desc: '一组不可分割的数据库操作，保证 ACID 四大特性。',
        detail: 'A=原子性(全部成功或回滚)、C=一致性(数据约束不被破坏)、I=隔离性(并发事务互不干扰)、D=持久性(提交后永久保存)。',
        usage: '银行转账、库存扣减、订单创建等需要数据一致性的操作'
    },
    '哈希表': {
        name: '哈希表 (Hash Table)',
        desc: '基于哈希函数将 key 映射到数组桶位的数据结构，平均 O(1) 查找。',
        detail: '哈希冲突解决：链地址法（最常用）、开放地址法。负载因子超过 0.75 时扩容。',
        usage: 'HashMap/Dictionary/对象、缓存、去重、数据库哈希索引'
    },
    '客户端-服务器': {
        name: '客户端-服务器模型 (C/S)',
        desc: '最基础的分布式通信模式：客户端发起请求，服务器处理并返回响应。',
        detail: '服务器持续监听端口。客户端按需连接。可以一对一或一对多。',
        usage: 'Web应用、移动App、数据库连接、游戏服务器'
    },
    '数据复制': {
        name: '数据复制 (Replication)',
        desc: '在多台机器上维护数据副本，提高可用性和读性能。',
        detail: '同步复制：强一致但延迟高。异步复制：性能好但有丢数据风险。半同步：折中方案。',
        usage: 'MySQL主从复制、Redis Sentinel、MongoDB副本集'
    },
    '故障转移': {
        name: '故障转移 (Failover)',
        desc: '主节点故障时自动切换到备用节点，保证服务不中断。',
        detail: '步骤：健康检查→故障检测→选主→流量切换→数据同步。MTTR(平均恢复时间)是关键指标。',
        usage: '数据库高可用、DNS故障转移、负载均衡器健康检查'
    },
    '缓存': {
        name: '缓存 (Cache)',
        desc: '将热点数据存储在快速存储层（如内存），加速重复访问。',
        detail: '策略：Cache-Aside(旁路)、Write-Through(写穿)、Write-Behind(写回)。淘汰算法：LRU/LFU/TTL。',
        usage: 'Redis、Memcached、浏览器缓存、CDN边缘缓存'
    },
    'UML序列图': {
        name: 'UML 序列图 (Sequence Diagram)',
        desc: '可视化系统组件间的交互时序，从上到下表示时间流逝。',
        detail: '核心元素：参与者(Actor)、生命线(Lifeline)、消息箭头(实线=同步/虚线=异步)、返回箭头。',
        usage: '系统设计文档、需求评审、面试白板'
    },
    'SDLC': {
        name: '软件开发生命周期',
        desc: '软件从需求到上线的标准化流程：设计→实现→测试→部署→监控。',
        detail: '模型：瀑布(顺序)、敏捷(迭代)、DevOps(持续交付)。敏捷 Sprint 通常 1-4 周。',
        usage: '所有软件项目的项目管理和流程规范'
    },
    '单体架构': {
        name: '单体架构 (Monolithic)',
        desc: '所有功能模块打包在单一可部署单元中运行。',
        detail: '优点：开发简单、调试方便、事务容易。缺点：扩展困难、部署风险大、技术栈绑定。',
        usage: '初创项目、小团队、概念验证(MVP)阶段'
    },
    '可扩展性': {
        name: '可扩展性 (Scalability)',
        desc: '系统通过增加资源来处理更多工作负载的能力。',
        detail: '三个维度：垂直扩展(升级硬件)、水平扩展(加机器)、团队扩展(拆代码库)。',
        usage: '系统容量规划、架构设计、成本预估'
    },
    '垂直扩展': {
        name: '垂直扩展 (Scale Up)',
        desc: '通过升级单台机器的配置（CPU/内存/磁盘）来提升处理能力。',
        detail: '优点：无需改代码。缺点：有硬件天花板、成本指数增长、存在单点故障。',
        usage: '数据库服务器升级、缓存服务器扩容'
    },
    '水平扩展': {
        name: '水平扩展 (Scale Out)',
        desc: '通过增加机器数量来分担工作负载。',
        detail: '前提：应用必须无状态或状态外置。需要负载均衡器分配流量。',
        usage: 'Web服务器集群、Kubernetes Pod扩缩容'
    },
    '幂等性': {
        name: '幂等性 (Idempotency)',
        desc: '同一操作执行一次和执行多次的效果完全相同。',
        detail: 'GET/PUT/DELETE 天然幂等。POST 不幂等，需通过请求ID去重。分布式系统中重试安全的关键保障。',
        usage: '支付接口防重复扣款、消息队列消费者去重'
    },
    '软件架构': {
        name: '软件架构 (Software Architecture)',
        desc: '系统结构的高层描述，包含组件、组件间关系和设计原则。',
        detail: '架构是设计阶段的输出和实现阶段的输入。好的架构应可演进、可测试、可维护。',
        usage: '任何软件项目的初始设计阶段'
    },
    '功能需求': {
        name: '功能需求 (Functional Requirements)',
        desc: '系统必须实现的业务功能——用户能用系统做什么。',
        detail: '通过识别参与者(Actor)、用例(Use Case)和事件流(Event Flow)系统化捕获。',
        usage: '产品需求文档(PRD)、用户故事、验收测试'
    },
    '质量属性': {
        name: '质量属性 (Quality Attributes)',
        desc: '系统的非功能特性——系统做得多好（性能、可用性、安全性等）。',
        detail: '必须可测量、可验证。不同质量属性之间通常存在权衡（如一致性vs性能）。',
        usage: '非功能需求定义、架构权衡分析(ATAM)'
    },
    '系统约束': {
        name: '系统约束 (System Constraints)',
        desc: '限制架构自由度的外部条件：技术约束、商业约束、法律约束。',
        detail: '需要区分真约束（不可改变）和自加约束（可以谈判）。约束越多自由度越小。',
        usage: '技术选型受限、合规要求(GDPR)、预算约束'
    },
    '性能': {
        name: '性能 (Performance)',
        desc: '系统处理请求的速度和效率。',
        detail: '响应时间=处理时间+等待时间。用百分位(P95/P99)而非平均值衡量。尾延迟影响用户体验。',
        usage: 'API性能优化、延迟敏感型应用'
    },
    '可用性': {
        name: '可用性 (Availability)',
        desc: '系统正常运行时间的占比，公式：MTBF/(MTBF+MTTR)。',
        detail: '99.9%(三个9)=年停机8.7h。99.99%(四个9)=年停机52.6min。串联系统可用性=各组件可用性之积。',
        usage: 'SLA定义、高可用系统设计'
    },
    '容错': {
        name: '容错 (Fault Tolerance)',
        desc: '系统在部分组件发生故障时仍能继续提供服务的能力。',
        detail: '三步策略：故障预防(冗余)→故障检测(健康检查/心跳)→故障恢复(自动切换/回滚)。',
        usage: '分布式系统、生产环境可靠性保障'
    },
    'SLA': {
        name: 'SLA / SLO / SLI',
        desc: 'SLA(法律合同)定义服务承诺，SLO(目标值)定义内部目标，SLI(度量指标)定义如何衡量。',
        detail: 'SLI(如p99延迟=50ms) → SLO(目标:p99<100ms) → SLA(承诺:99.9%可用，违反赔偿10%)。',
        usage: '云服务商合同、内部运维目标、监控告警'
    },
    'REST API': {
        name: 'REST (Representational State Transfer)',
        desc: '以资源为中心的 API 设计风格，通过 HTTP 方法操作资源，无状态且可缓存。',
        detail: '资源用URL标识(如/users/42)。GET=读、POST=创建、PUT=全量更新、PATCH=部分更新、DELETE=删除。',
        usage: 'Web服务、移动端API、开放平台、第三方集成'
    },
    'RPC': {
        name: 'RPC 远程过程调用',
        desc: '让远程服务调用看起来像本地函数调用一样简单。',
        detail: '流程：IDL定义接口→代码生成器→客户端存根→序列化→网络传输→服务端存根→执行。gRPC使用HTTP/2+Protobuf。',
        usage: '微服务间高性能通信、跨语言服务调用'
    },
    'API网关': {
        name: 'API 网关 (API Gateway)',
        desc: '客户端与后端微服务之间的统一入口，提供路由/认证/限流/缓存/协议转换。',
        detail: '类似反向代理但更智能。可实现请求聚合(BFF)、协议转换(REST→gRPC)、灰度路由。',
        usage: 'Kong、Nginx、Spring Cloud Gateway、AWS API Gateway'
    },
    'CDN': {
        name: 'CDN 内容分发网络',
        desc: '通过全球边缘服务器缓存内容，让用户从最近的节点获取数据。',
        detail: 'Pull模式(首次请求回源)和Push模式(主动推送)。缓存命中率越高效果越好。',
        usage: '静态资源加速、视频流分发、全球化部署'
    },
    '负载均衡': {
        name: '负载均衡 (Load Balancer)',
        desc: '在多台服务器间分配流量，避免单点过载。',
        detail: '算法：轮询(Round Robin)、最少连接(Least Connections)、加权轮询、IP哈希。L4(传输层)/L7(应用层)。',
        usage: 'Nginx、HAProxy、AWS ALB/NLB、K8s Service'
    },
    '消息代理': {
        name: '消息代理 (Message Broker)',
        desc: '通过队列解耦发送者和接收者，支持点对点和发布/订阅两种模式。',
        detail: '保证：至少一次/至多一次/恰好一次投递。支持持久化、消息确认(ACK)、死信队列(DLQ)。',
        usage: 'RabbitMQ、Apache Kafka、AWS SQS/SNS、Redis Streams'
    },
    '关系型数据库': {
        name: '关系型数据库 (RDBMS)',
        desc: '以表(Table)为基本数据模型，通过SQL查询，ACID保证事务一致性。',
        detail: '强Schema约束、支持复杂JOIN查询、外键引用完整性。垂直扩展为主，水平扩展需要分库分表。',
        usage: 'MySQL、PostgreSQL、Oracle、SQL Server'
    },
    'NoSQL': {
        name: 'NoSQL 非关系型数据库',
        desc: '泛指非表结构的数据库，提供灵活Schema和高性能。',
        detail: '键值存储(Redis)、文档存储(MongoDB)、列族存储(Cassandra)、图数据库(Neo4j)。通常遵循BASE而非ACID。',
        usage: '缓存、实时大数据、非结构化数据、社交图谱'
    },
    '分片': {
        name: '数据库分片 (Sharding)',
        desc: '将数据水平拆分到多个数据库实例上，每个实例只存储一部分数据。',
        detail: '分片键选择至关重要。范围分片(Range)和哈希分片(Hash)各有利弊。跨分片查询和事务是难点。',
        usage: '海量数据场景、水平扩展、多租户系统'
    },
    'CAP定理': {
        name: 'CAP 定理',
        desc: '分布式系统在网络分区(P)发生时，只能在一致性(C)和可用性(A)之间二选一。',
        detail: 'CP系统(如ZooKeeper)：分区时拒绝写入保一致性。AP系统(如Cassandra)：分区时继续服务但可能不一致。',
        usage: '分布式数据库选型、CP vs AP策略决策'
    },
    '多层架构': {
        name: '多层架构 (Multi-Tier)',
        desc: '将系统分为表示层/应用层/数据层，层间通过定义良好的接口通信。',
        detail: '经典三层：UI(表示) → Business Logic(应用) → Data Access(数据)。层间单向依赖，下层不依赖上层。',
        usage: 'Web应用、企业级系统'
    },
    '微服务': {
        name: '微服务架构 (Microservices)',
        desc: '将业务拆分为松耦合、独立部署的小服务，每个服务有独立数据库。',
        detail: '优点：独立部署/扩展/技术栈选择。代价：网络通信开销、分布式事务复杂性、运维成本增加。',
        usage: 'Netflix、Amazon、大型互联网公司'
    },
    '事件驱动': {
        name: '事件驱动架构 (EDA)',
        desc: '基于不可变事件的异步通信模式，消除服务间直接依赖。',
        detail: '核心概念：事件(Event)是已发生事实的不可变记录。发布者不关心谁消费，消费者不关心谁发布。',
        usage: '银行系统(交易事件)、物联网(传感器事件)、实时数据流'
    },
    '事件驱动架构': {
        name: '事件驱动架构 (EDA)',
        desc: '基于不可变事件的异步通信模式，消除服务间直接依赖。',
        detail: '核心概念：事件(Event)是已发生事实的不可变记录。发布者不关心谁消费，消费者不关心谁发布。',
        usage: '银行系统(交易事件)、物联网(传感器事件)、实时数据流'
    },
    'CQRS': {
        name: 'CQRS (命令查询职责分离)',
        desc: '将读(Query)和写(Command)分离为独立的数据模型和服务。',
        detail: '写模型针对一致性优化，读模型针对查询性能优化。读写模型通过事件同步。',
        usage: '高并发读写场景、排行榜、搜索系统'
    },
    '事件溯源': {
        name: '事件溯源 (Event Sourcing)',
        desc: '不存储当前状态，而是存储导致状态变化的所有事件序列。',
        detail: '当前状态 = 所有事件的回放结果。事件不可变、只追加。支持完整的审计追溯和时间旅行。',
        usage: '银行账户(交易历史)、版本控制(Git)、订单生命周期'
    },
    '3V': {
        name: '大数据 3V 特征',
        desc: 'Volume(体量大)、Variety(类型多)、Velocity(速率快)——定义大数据的三大特征。',
        detail: 'Volume:TB/PB级。Variety:结构化+半结构化+非结构化。Velocity:实时流入。',
        usage: '判断是否需要大数据技术栈的评估标准'
    },
    '批处理': {
        name: '批处理 (Batch Processing)',
        desc: '对有界数据集进行一次性的全量处理，适合深度分析。',
        detail: '特点：延迟高(分钟~小时)、精确度高、可重跑。典型框架：MapReduce、Spark。',
        usage: '日报/周报生成、数据仓库ETL、机器学习模型训练'
    },
    '实时处理': {
        name: '实时/流处理 (Stream Processing)',
        desc: '对无界数据流进行持续的低延迟处理。',
        detail: '特点：延迟低(毫秒~秒)、近似计算、持续运行。典型框架：Kafka Streams、Apache Flink。',
        usage: '实时告警、欺诈检测、实时仪表盘'
    },
    'Lambda架构': {
        name: 'Lambda 架构',
        desc: '批处理层(准确)+速度层(低延迟)+服务层(查询) 三层混合架构。',
        detail: '批处理层定期重算精确结果，速度层提供近实时的增量结果，服务层合并两者提供查询。',
        usage: 'AdTech点击分析、出行平台定价、日志分析'
    },
    '翻滚窗口': {
        name: '翻滚窗口 (Tumbling Window)',
        desc: '将时间轴划分为固定大小、不重叠的窗口，每个事件只属于一个窗口。',
        detail: '窗口大小固定(如每5秒)，窗口间无重叠、无间隔。最简单的窗口类型。',
        usage: '传感器数据每分钟聚合、流量统计'
    },
    '窗口': {
        name: '流处理窗口 (Window)',
        desc: '将无界数据流切分为有界的时间段进行聚合计算。',
        detail: '四种类型：翻滚(固定不重叠)、跳跃(固定可重叠)、滑动(事件触发)、会话(活动驱动)。',
        usage: '流式聚合、实时统计、异常检测'
    },
    '论坛': {
        name: '论坛系统设计',
        desc: '系统设计四步法的实战案例：需求→API→功能架构→非功能优化。',
        detail: '核心服务：用户服务+帖子服务+投票服务+排名服务。CQRS处理热帖排名。',
        usage: 'Reddit、Stack Overflow、社区产品'
    },
    '电商平台': {
        name: '电商平台设计',
        desc: '双角色(商家/买家)系统设计，综合应用微服务+CQRS+事件溯源+Lambda。',
        detail: '商家侧重一致性(库存准确)，买家侧重可用性(搜索不中断)。全球部署需多数据中心。',
        usage: '淘宝、Amazon、双边市场平台'
    },
    'Redis': {
        name: 'Redis',
        desc: '内存键值存储，支持多种数据结构（字符串/列表/集合/哈希/有序集合）。',
        detail: '读写性能10万+ QPS。支持持久化(RDB/AOF)、集群分片、发布订阅。单线程模型。',
        usage: '缓存、会话存储、排行榜、分布式锁'
    },
    'MongoDB': {
        name: 'MongoDB',
        desc: '文档型NoSQL数据库，以BSON(二进制JSON)格式存储数据。',
        detail: '灵活Schema、支持嵌套文档、水平扩展(分片)。不擅长复杂JOIN和多文档事务。',
        usage: '内容管理、用户画像、物联网数据、游戏数据'
    },
    'Neo4j': {
        name: 'Neo4j',
        desc: '图数据库，以节点和关系作为一等公民，擅长处理高度关联的数据。',
        detail: '使用Cypher查询语言。关系遍历性能远超SQL JOIN。',
        usage: '社交网络、推荐系统、知识图谱、欺诈检测'
    },
    'Cassandra': {
        name: 'Apache Cassandra',
        desc: '宽列存储NoSQL，分布式、高可用、无主节点架构。',
        detail: 'AP系统(高可用+最终一致性)。线性水平扩展。写入性能极高。',
        usage: '时序数据、IoT传感器、消息存储、日志系统'
    },
    'Protobuf': {
        name: 'Protocol Buffers (Protobuf)',
        desc: 'Google开源的二进制序列化格式，比JSON紧凑3-10倍。',
        detail: '通过.proto文件定义Schema，代码生成器自动生成多语言序列化代码。',
        usage: 'gRPC通信、内部微服务、高性能数据传输'
    },
    'ACID': {
        name: 'ACID 事务特性',
        desc: '原子性(Atomicity)、一致性(Consistency)、隔离性(Isolation)、持久性(Durability)。',
        detail: '隔离级别从低到高：读未提交→读已提交→可重复读→串行化。级别越高性能越低。',
        usage: '关系型数据库事务保证'
    },
    'BASE': {
        name: 'BASE 一致性模型',
        desc: 'Basically Available + Soft state + Eventually consistent，与ACID对应的弱一致性模型。',
        detail: '系统基本可用、状态可以暂时不一致、最终会达到一致。适合高可用分布式系统。',
        usage: 'NoSQL数据库、分布式缓存、消息队列'
    },
    'gRPC': {
        name: 'gRPC',
        desc: 'Google开源的高性能RPC框架，基于HTTP/2和Protobuf。',
        detail: '支持四种通信模式：一元RPC、服务端流、客户端流、双向流。',
        usage: '微服务间高性能通信、移动端到服务端'
    },
    'Kafka': {
        name: 'Apache Kafka',
        desc: '分布式事件流平台，支持高吞吐量的发布/订阅和流处理。',
        detail: '核心概念：Topic(主题)、Partition(分区)、Consumer Group(消费者组)。消息持久化到磁盘。',
        usage: '事件驱动架构、日志聚合、流处理管道'
    },
    'Nginx': {
        name: 'Nginx',
        desc: '高性能Web服务器和反向代理，常用作负载均衡器和静态文件服务器。',
        detail: '事件驱动、非阻塞I/O模型。支持L7负载均衡、SSL终端、HTTP缓存。',
        usage: '反向代理、负载均衡、静态资源服务、API网关'
    },
    'Kubernetes': {
        name: 'Kubernetes (K8s)',
        desc: '容器编排平台，自动化部署、扩缩容和管理容器化应用。',
        detail: '核心概念：Pod(最小部署单元)、Service(服务发现)、Deployment(声明式部署)、Ingress(入口路由)。',
        usage: '微服务部署、CI/CD、自动扩缩容'
    },
    'Docker': {
        name: 'Docker',
        desc: '容器化技术，将应用及其依赖打包成标准化的镜像，可在任何环境运行。',
        detail: '核心概念：Dockerfile(构建配置)、Image(镜像)、Container(容器)。容器比虚拟机更轻量。',
        usage: '开发环境一致性、CI/CD流水线、微服务打包'
    },
    'MapReduce': {
        name: 'MapReduce',
        desc: '大规模数据处理的编程模型：Map(映射转换) + Reduce(归约聚合)。',
        detail: 'Map阶段并行处理数据分片，Shuffle阶段按Key重分布，Reduce阶段聚合结果。',
        usage: 'Hadoop生态、大规模日志分析、离线ETL'
    },
    'Spark': {
        name: 'Apache Spark',
        desc: '统一的大数据处理引擎，支持批处理和流处理，比MapReduce快10-100倍。',
        detail: '核心抽象：RDD(弹性分布式数据集)/DataFrame/Dataset。内存计算，支持SQL/流/ML/图计算。',
        usage: '数据仓库查询、实时流分析、机器学习训练'
    },
    'Flink': {
        name: 'Apache Flink',
        desc: '原生流处理引擎，支持精确一次语义和事件时间处理。',
        detail: '真正的流处理(非微批)。支持复杂事件处理(CEP)、状态管理和Checkpoint容错。',
        usage: '实时风控、IoT流处理、实时ETL'
    },
    'P99': {
        name: 'P99 百分位延迟',
        desc: '99%的请求在此延迟之内完成——衡量尾延迟的关键指标。',
        detail: 'P50=中位数，P95=95%请求，P99=99%请求。P99比平均值更能反映用户体验。',
        usage: '性能监控、SLO定义、性能回归检测'
    },
    'MTBF': {
        name: 'MTBF 平均故障间隔',
        desc: 'Mean Time Between Failures，系统两次故障之间的平均运行时间。',
        detail: 'MTBF越高越好。可用性 = MTBF / (MTBF + MTTR)。',
        usage: '可靠性工程、SLA计算、硬件选型'
    },
    'MTTR': {
        name: 'MTTR 平均恢复时间',
        desc: 'Mean Time To Recovery，从故障发生到恢复服务的平均时间。',
        detail: 'MTTR越低越好。通过自动故障转移、快速回滚和预案演练来降低MTTR。',
        usage: '运维SLO、故障恢复流程优化'
    },
    'DDD': {
        name: '领域驱动设计 (Domain-Driven Design)',
        desc: '以业务领域为核心来组织软件结构的设计方法论。',
        detail: '核心概念：限界上下文(Bounded Context)、聚合根(Aggregate Root)、领域事件(Domain Event)。',
        usage: '微服务边界划分、复杂业务建模'
    },
    'CI/CD': {
        name: 'CI/CD 持续集成/持续部署',
        desc: 'CI=代码提交后自动构建和测试。CD=测试通过后自动部署到生产环境。',
        detail: '工具链：Git→Jenkins/GitHub Actions→Docker→K8s。每次提交都应触发自动化流水线。',
        usage: '所有现代软件开发团队的标准实践'
    },
    'SSL/TLS': {
        name: 'SSL/TLS 传输层安全',
        desc: '在TCP之上提供加密通信的安全协议，HTTPS = HTTP + TLS。',
        detail: '通过证书验证服务器身份，通过对称加密保护数据传输，通过握手协商密钥。',
        usage: '所有Web通信、API安全、数据传输加密'
    },
    'JWT': {
        name: 'JWT (JSON Web Token)',
        desc: '一种自包含的令牌格式，用于身份验证和信息交换。',
        detail: '结构：Header.Payload.Signature(Base64编码)。无状态验证，服务端不需存储会话。',
        usage: 'API身份验证、单点登录(SSO)、微服务间认证'
    },
    'OAuth': {
        name: 'OAuth 2.0',
        desc: '授权框架，允许第三方应用在用户授权下访问其在其他服务上的资源。',
        detail: '四种授权模式：授权码、隐式、密码、客户端凭证。分离认证和授权。',
        usage: '第三方登录(微信/Google)、API授权'
    },
    'WebSocket': {
        name: 'WebSocket',
        desc: '全双工通信协议，在单个TCP连接上实现服务端和客户端的双向实时通信。',
        detail: '通过HTTP握手升级协议。保持长连接，服务端可主动推送。比HTTP轮询更高效。',
        usage: '实时聊天、股票行情、在线游戏、协作编辑'
    },
    'GraphQL': {
        name: 'GraphQL',
        desc: 'Facebook开源的查询语言，客户端可精确指定需要的数据字段。',
        detail: '单一端点，客户端定义查询结构。避免REST的过度获取(over-fetching)和获取不足(under-fetching)。',
        usage: '复杂前端、移动端节省流量、聚合多数据源'
    },
    'LRU': {
        name: 'LRU (最近最少使用)',
        desc: '缓存淘汰策略——当缓存满时，淘汰最近最少被访问的数据。',
        detail: '通常用哈希表+双向链表实现，保证O(1)的查找和淘汰。',
        usage: 'Redis内存淘汰、操作系统页面置换、浏览器缓存'
    },
    'TTL': {
        name: 'TTL (Time To Live)',
        desc: '数据的存活时间——超过TTL后数据自动过期/失效。',
        detail: '应用场景：DNS缓存TTL、Redis键过期、CDN缓存刷新周期。',
        usage: '缓存过期策略、DNS记录管理、令牌有效期'
    },
    'Saga': {
        name: 'Saga 分布式事务模式',
        desc: '将长事务拆分为一系列本地事务，每个事务有对应的补偿操作。',
        detail: '编排式(中心协调器)和协作式(事件驱动)两种实现。失败时按逆序执行补偿操作。',
        usage: '跨微服务事务、订单→支付→库存扣减'
    },
    '熔断器': {
        name: '熔断器模式 (Circuit Breaker)',
        desc: '当下游服务故障率超过阈值时自动切断调用，防止雪崩效应。',
        detail: '三种状态：关闭(正常调用)→打开(快速失败)→半开(试探恢复)。',
        usage: 'Hystrix、Resilience4j、Sentinel'
    },
    '限流': {
        name: '限流 (Rate Limiting)',
        desc: '控制单位时间内的请求数量，保护系统不被过载。',
        detail: '算法：令牌桶(Token Bucket)、漏桶(Leaky Bucket)、固定窗口、滑动窗口。',
        usage: 'API防刷、DDoS防护、资源配额'
    },
    '服务发现': {
        name: '服务发现 (Service Discovery)',
        desc: '微服务动态注册和发现彼此地址的机制。',
        detail: '客户端发现(服务直接查询注册中心)和服务端发现(通过负载均衡器路由)两种模式。',
        usage: 'Consul、Eureka、K8s DNS、Nacos'
    },
    '消息确认': {
        name: '消息确认 (ACK)',
        desc: '消费者处理完消息后向消息代理发送确认，确保消息不丢失。',
        detail: '自动ACK(性能好但可能丢)和手动ACK(安全但需处理重复)。未ACK的消息会被重新投递。',
        usage: 'RabbitMQ手动确认、Kafka消费者提交偏移量'
    },
    '死信队列': {
        name: '死信队列 (DLQ)',
        desc: '存放无法被正常消费的消息的特殊队列，用于后续排查和处理。',
        detail: '消息进入DLQ的原因：消费失败超过重试次数、消息过期、队列满了。',
        usage: 'RabbitMQ DLX、AWS SQS DLQ、异常消息兜底'
    },
    '蓝绿部署': {
        name: '蓝绿部署 (Blue-Green)',
        desc: '维护两套完全相同的生产环境，通过切换路由实现零停机发布。',
        detail: '蓝=当前版本，绿=新版本。验证绿环境后切换流量。回滚只需切回蓝环境。',
        usage: '零停机部署、大版本发布'
    },
    '金丝雀发布': {
        name: '金丝雀发布 (Canary Release)',
        desc: '先将新版本部署到小部分流量(如5%)，观察指标无异常后逐步扩大。',
        detail: '可按用户ID/地理位置/随机比例进行流量分配。异常时立即回滚。',
        usage: '渐进式发布、A/B测试、风险控制'
    },
    '幂等': {
        name: '幂等性 (Idempotency)',
        desc: '同一操作执行多次与执行一次效果完全相同。',
        detail: 'GET/PUT/DELETE天然幂等。POST需要请求ID去重。分布式系统重试安全的关键。',
        usage: '支付防重复、消息消费去重'
    }
};

// 渲染指定 tab
KnowledgeMap.render = function(tab) {
    const fn = KnowledgeMap[tab];
    if (!fn) return '<div style="padding:40px;text-align:center;color:var(--text-dim)">未知页签</div>';
    return fn();
};

if (typeof window !== 'undefined') window.KnowledgeMap = KnowledgeMap;
