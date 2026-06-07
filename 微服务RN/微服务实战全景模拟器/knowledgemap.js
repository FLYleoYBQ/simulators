/**
 * 知识图谱页面 - 6 个页签完整内容（微服务实战全景 · Stephen Grider「微服务实战」票务系统）
 *
 * 每个 tab 对应一个函数，返回 HTML 字符串：
 *   story    故事串讲——用「开一家在线票务集市(StubHub 式)」串起 12 模块演进
 *   overview 整体架构——票务系统分层架构图（Ingress → 五服务 → 各自 MongoDB + NATS + Redis）
 *   journey  数据流时序——一次「下单到支付完成」的完整事件流
 *   layers   分层对照——单体 vs 微服务、同步 vs 异步、dev vs prod 等对照表
 *   decision 选型决策——何时拆微服务 / 同步还是事件 / 要不要 OCC / 过期方案选型
 *   practice 实战清单——上线检查清单卡
 *
 * 关键词词典 glossary 决定了哪些标签（tech / arch-node / seq-tag）可点击查看说明。
 * 硬性约束：6 个 tab 中出现的每一个 class="tech" / class="arch-node" / class="seq-tag"
 *   标签文本，都必须在 glossary 里有 key 完全相同的词条，否则集成检查报「词典缺 N」。
 */

const KnowledgeMap = {};

// ==================== 0. 故事串讲 ====================
KnowledgeMap.story = function() {
    return `
        <div class="story-wrap">
            <div class="story-intro">
                <h2>📖 开一家「在线票务集市」，从一坨代码到一支微服务舰队</h2>
                <p>想象你要开一家像 StubHub 那样的<b>在线票务集市</b>：用户登录后把手里的演唱会门票挂出来卖，
                别人看中就下单，下单后必须 15 分钟内付款，否则票自动放回市场。这件事听起来简单，
                可一旦真要把它做大、做稳、做到能上线，你会发现背后需要一整支井井有条的「微服务舰队」。
                这 12 章，就是带你从「把所有功能塞进一坨代码」的 <span class="tech">单体架构</span> 起步，
                一步步拆服务、接事件、装容器、上集群、做认证、补测试、抽公共包、换生产级事件流、
                扛住并发乱序、处理过期与支付，最后用 CI/CD 把整套系统推上公网。读完，你就握住了
                一套真实的 <span class="tech">微服务</span> 票务系统的全貌。</p>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第1章</span>🧱 一坨代码的甜蜜与诅咒</h3>
                <p class="story-text">
                    最初你图快，把用户、门票、订单、支付全塞进一个 <span class="tech">单体架构</span> 应用，共用一个数据库。
                    跨资源聚合确实简单，可它牵一发动全身：支付模块一崩，整个集市跟着下线。于是你决定改造成
                    <span class="tech">微服务</span>，按资源做 <span class="tech">服务拆分</span>——用户归 Auth、门票归 Tickets、订单归 Orders……
                    每个服务一套独立进程、独立数据。但服务一多，新麻烦来了：要拼一个页面得让服务彼此
                    <span class="tech">同步通信</span>、互相 HTTP 直连，依赖链越长越脆；前端跨端口调用还一头撞上浏览器的
                    <span class="tech">CORS</span> 拦截。你开始思考 <span class="tech">请求最小化</span>：能不能让前端只问一处就拿到拼好的数据？
                </p>
                <div class="story-quote">📚 涉及知识：单体架构、微服务、服务拆分、同步通信、CORS、请求最小化</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第2章</span>📡 让服务们「发广播」而不是「打电话」</h3>
                <p class="story-text">
                    同步直连像打电话，对方不在线整条链就断。你改用 <span class="tech">事件驱动架构</span>：服务不再互相点名，
                    而是把「发生了什么」作为事件抛给中间人 <span class="tech">Event Bus</span>，谁关心谁订阅，这就是
                    <span class="tech">发布订阅</span>。为了让前端零跨服务调用，你建一个只读的 <span class="tech">Query 服务</span>，
                    它订阅所有事件、在本地把数据预先拼成页面需要的 <span class="tech">物化视图</span>。代价是数据会短暂不同步，
                    但你接受 <span class="tech">最终一致性</span>，并用 <span class="tech">事件重放</span> 让宕机错过事件的服务重启后追平。
                </p>
                <div class="story-quote">📚 涉及知识：事件驱动架构、Event Bus、发布订阅、Query 服务、物化视图、最终一致性、事件重放</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第3章</span>📦 给每个服务打包一个「集装箱」</h3>
                <p class="story-text">
                    「在我机器上能跑」是部署噩梦的根源。你把每个服务连同运行时和依赖一起塞进
                    <span class="tech">Docker容器</span>，到哪都一致地跑。镜像由一层层只读层叠加而成（<span class="tech">镜像分层</span>），
                    你用 <span class="tech">Dockerfile</span> 逐条指令描述怎么构建，还学会把不常变的依赖安装放前面，
                    利用 <span class="tech">构建缓存</span> 让改代码后的重建又快又省。最后给每个服务打好镜像推到
                    <span class="tech">镜像仓库</span>，为上集群做好准备。
                </p>
                <div class="story-quote">📚 涉及知识：Docker容器、镜像分层、Dockerfile、构建缓存、镜像仓库</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第4章</span>🚢 请一位「集装箱码头调度长」</h3>
                <p class="story-text">
                    几十个容器手动 docker run 根本管不过来。你请出 <span class="tech">Kubernetes</span> 当调度长：
                    最小单位是 <span class="tech">Pod</span>，用 <span class="tech">Deployment</span> 声明「我要 N 个副本」，挂了自动重建、
                    升级时 <span class="tech">滚动更新</span> 零停机。会漂移的 Pod 靠 <span class="tech">Service</span> 给出稳定入口，集群内用
                    <span class="tech">ClusterIP</span> 以服务名互相访问，外部流量统一从 <span class="tech">Ingress-Nginx</span> 按路径分发进来。
                    本地开发则用 <span class="tech">Skaffold</span> 实现「改代码即生效」。这一切的内核，是你只声明
                    <span class="tech">声明式期望状态</span>，剩下的交给集群自动维持。
                </p>
                <div class="story-quote">📚 涉及知识：Kubernetes、Pod、Deployment、滚动更新、Service、ClusterIP、Ingress-Nginx、Skaffold、声明式期望状态</div>
            </div>

            <div class="story-chapter warn">
                <h3><span class="ch-num">第5章</span>🔐 给集市发「身份手环」</h3>
                <p class="story-text">
                    集市要认人，于是有了第一个真实服务 <span class="tech">Auth服务</span>。它用 <span class="tech">Mongoose</span> 配
                    <span class="tech">TypeScript</span> 定义用户模型，注册时用 <span class="tech">密码哈希</span> 加盐存储绝不留明文。
                    登录成功签发自包含的 <span class="tech">JWT</span>，装进 <span class="tech">Cookie会话</span> 随请求自动传递，各服务用同一密钥本地验签。
                    五花八门的报错被 <span class="tech">错误处理中间件</span> 收口成统一格式；签名密钥这类机密交给 <span class="tech">K8s Secret</span>
                    保管、以环境变量注入。两个可复用中间件分工：<span class="tech">currentUser中间件</span> 解出当前用户、
                    <span class="tech">requireAuth</span> 挡住未登录访问。
                </p>
                <div class="story-quote">📚 涉及知识：Auth服务、Mongoose、TypeScript、密码哈希、JWT、Cookie会话、错误处理中间件、K8s Secret、currentUser中间件、requireAuth</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第6章</span>🧪 给每个服务配一个「质检车间」</h3>
                <p class="story-text">
                    服务越多越不敢手改。你用 <span class="tech">Jest</span> 给每个服务建质检车间，把 app 创建与服务器启动拆开，
                    再用 <span class="tech">supertest</span> 直接把请求喂给 app（不真正监听端口）。测试数据库用
                    <span class="tech">内存MongoDB</span>，每个用例跑前清库、互不污染。输入校验交给 <span class="tech">express-validator</span>，
                    断言非法输入返回 400、合法输入成功。受保护路由怎么测？写一个 <span class="tech">测试认证helper</span>
                    直接合成带签名的登录 cookie，免去每次真走登录流程。
                </p>
                <div class="story-quote">📚 涉及知识：Jest、supertest、内存MongoDB、express-validator、测试认证helper</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第7章</span>📚 把通用零件抽进「公共工具箱」</h3>
                <p class="story-text">
                    错误类、中间件、事件定义被复制粘贴到每个服务，改一处要改五处。你把它们抽成一个发布到 NPM 的
                    <span class="tech">共享NPM包</span>（即 <span class="tech">common模块</span>），各服务作为依赖安装、单点维护。
                    接着实现核心的 <span class="tech">Tickets服务</span>：管门票资源、做 <span class="tech">归属校验</span> 确保只有票主能改自己的票。
                    为了消除事件收发的样板，你用面向对象封装出 <span class="tech">Listener抽象类</span>，用 <span class="tech">Subjects枚举</span>
                    把主题名和数据形状在类型层面绑定，再写对称的 <span class="tech">Publisher</span>，并把连接收进一个 <span class="tech">NATS单例</span>。
                </p>
                <div class="story-quote">📚 涉及知识：共享NPM包、common模块、Tickets服务、归属校验、Listener抽象类、Subjects枚举、Publisher、NATS单例</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第8章</span>🌊 换上一条工业级「传送带」</h3>
                <p class="story-text">
                    手写的事件总线扛不住生产。你换上 <span class="tech">NATS Streaming</span>：事件被服务器持久化、可靠投递。
                    同一服务的多个副本加入同一 <span class="tech">queue group</span>，保证一条事件在组内只被处理一次，既分摊负载又不重复。
                    开启 <span class="tech">manual ack</span>：处理成功才确认、否则超时重投；再配 <span class="tech">durable订阅</span> 记住消费进度，
                    服务掉线重连后把错过的事件补上。可这条传送带也有暗面——并行消费加重投会带来
                    <span class="tech">并发乱序</span>，这正是下一章要降伏的恶龙。
                </p>
                <div class="story-quote">📚 涉及知识：NATS Streaming、queue group、manual ack、durable订阅、并发乱序</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第9章</span>🛒 下单，但绝不能「一票两卖」</h3>
                <p class="story-text">
                    <span class="tech">Orders服务</span> 不直接调 Tickets，而是监听门票事件在本地存一份副本，下单只读自己的库。
                    订单状态用 <span class="tech">OrderStatus枚举</span> 固定（Created/Cancelled/AwaitingPayment/Complete），
                    用 <span class="tech">Mongoose Refs</span> 关联门票，并用状态查询判断票是否已被有效订单占用，杜绝一票两卖。
                    面对上一章的乱序事件，你祭出 <span class="tech">乐观并发控制</span>：给每条记录加 <span class="tech">版本号</span>，
                    更新必须匹配「指定 id + 指定版本」才生效并自增，两个并发更新只有一个能成功。
                </p>
                <div class="story-quote">📚 涉及知识：Orders服务、OrderStatus枚举、Mongoose Refs、乐观并发控制、版本号</div>
            </div>

            <div class="story-chapter warn">
                <h3><span class="ch-num">第10章</span>⏰ 给每张订单装一个「沙漏」</h3>
                <p class="story-text">
                    订单创建后 15 分钟没付款就得自动取消。你专设一个 <span class="tech">Expiration服务</span> 负责「等待」：
                    它监听订单创建，用 <span class="tech">Bull</span> 任务队列（底层是 <span class="tech">Redis</span>）实现 <span class="tech">延时队列</span>——
                    任务入队时带上 delay，计算「还要等多久」，到点才出队触发，发出过期完成事件，
                    交给订单服务把没付款的订单取消、把票放回市场。
                </p>
                <div class="story-quote">📚 涉及知识：Expiration服务、Bull、Redis、延时队列</div>
            </div>

            <div class="story-chapter danger">
                <h3><span class="ch-num">第11章</span>💳 真金白银的最后一跳</h3>
                <p class="story-text">
                    <span class="tech">Payments服务</span> 只复制订单中用得到的字段（状态/价格/归属/版本）。扣款用 <span class="tech">Stripe</span>：
                    前端把卡号换成一次性 token，后端只拿 token 发起扣款，真实卡号全程不经过我们的服务器。
                    扣款前先过 <span class="tech">支付校验</span> 三道闸门：订单存在、是本人、未取消。最后一个难题是
                    「付款」与「过期取消」的 <span class="tech">竞态</span>：你在过期监听里加守卫，已完成的订单即便到点也不再取消，
                    完美收口整个购票闭环。
                </p>
                <div class="story-quote">📚 涉及知识：Payments服务、Stripe、支付校验、竞态</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第12章</span>🚀 红绿灯把关，正式开门营业</h3>
                <p class="story-text">
                    能跑还要能持续交付。你用 <span class="tech">GitHub Actions</span> 在每个 PR 自动跑测试，不绿不许合；
                    再用 <span class="tech">选择性测试</span> 让改谁测谁、互不相干的服务并行测，缩短反馈。合入主干后自动
                    <span class="tech">托管集群部署</span>：构建推镜像、滚动重启对应 Deployment。开发与生产配置用
                    <span class="tech">prod-vs-dev</span> 分离，最后买域名、把 DNS 指向集群入口完成 <span class="tech">域名上线</span>，
                    集市正式对公网开门营业。
                </p>
                <div class="story-quote">📚 涉及知识：GitHub Actions、选择性测试、托管集群部署、prod-vs-dev、域名上线</div>
            </div>

            <div class="story-summary">
                <h3>🎯 三条贯穿全局的法则</h3>
                <p><b>1. 每种资源一个服务、各管各的库</b>：服务需要别人的数据时不直接调用，而是订阅事件在本地存副本，读自己的库，从根上解除同步耦合。</p>
                <p><b>2. 异步换来弹性，也带来乱序</b>：事件驱动让服务松耦合、可独立伸缩，但必须用版本号 + 乐观并发控制 + 顺序处理来驯服并发乱序。</p>
                <p><b>3. 安全与一致性要层层兜底</b>：从密码哈希、JWT 验签、K8s Secret，到 manual ack、durable 订阅、过期与支付的竞态守卫，每个危险点都要有兜底。</p>
            </div>
        </div>
    `;
};

// ==================== 1. 整体架构 ====================
KnowledgeMap.overview = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:14px;color:var(--text-dim);font-size:13px">
                俯瞰票务系统的分层架构：外部请求从统一入口进来，按路径分发到五个独立微服务，
                每个服务独占自己的数据库，服务之间通过事件总线异步协作，过期则借助延时队列。每个节点可点击查看说明。
            </p>
            <div class="arch-map">
                <div class="arch-tier" style="border-left-color:var(--blue)">
                    <div class="arch-tier-title">
                        <span>🚪 入口层（客户端与网关）</span>
                        <span style="font-size:11px;color:var(--text-dim)">外部请求如何进入集群</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">客户端</div>
                        <div class="arch-node">Ingress-Nginx</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--purple)">
                    <div class="arch-tier-title">
                        <span>🧩 微服务层（五个独立服务）</span>
                        <span style="font-size:11px;color:var(--text-dim)">每种资源各一个服务，独占数据库</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">Auth服务</div>
                        <div class="arch-node">Tickets服务</div>
                        <div class="arch-node">Orders服务</div>
                        <div class="arch-node">Expiration服务</div>
                        <div class="arch-node">Payments服务</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--green)">
                    <div class="arch-tier-title">
                        <span>🗄️ 数据层（每服务独立 DB）</span>
                        <span style="font-size:11px;color:var(--text-dim)">数据库 per service，互不共享</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">Auth-MongoDB</div>
                        <div class="arch-node">Tickets-MongoDB</div>
                        <div class="arch-node">Orders-MongoDB</div>
                        <div class="arch-node">Payments-MongoDB</div>
                        <div class="arch-node">Redis</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--yellow)">
                    <div class="arch-tier-title">
                        <span>🌊 事件与异步层</span>
                        <span style="font-size:11px;color:var(--text-dim)">服务间靠事件解耦协作</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">NATS Streaming</div>
                        <div class="arch-node">queue group</div>
                        <div class="arch-node">Bull</div>
                        <div class="arch-node">延时队列</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--red)">
                    <div class="arch-tier-title">
                        <span>🔐 安全与配置层</span>
                        <span style="font-size:11px;color:var(--text-dim)">认证、密钥与外部支付</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">JWT</div>
                        <div class="arch-node">Cookie会话</div>
                        <div class="arch-node">K8s Secret</div>
                        <div class="arch-node">Stripe</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--blue)">
                    <div class="arch-tier-title">
                        <span>⚙️ 编排与交付层</span>
                        <span style="font-size:11px;color:var(--text-dim)">容器编排与持续部署</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">Kubernetes</div>
                        <div class="arch-node">Deployment</div>
                        <div class="arch-node">Service</div>
                        <div class="arch-node">Skaffold</div>
                        <div class="arch-node">GitHub Actions</div>
                    </div>
                </div>
            </div>
            <p style="margin-top:14px;color:var(--text-dim);font-size:12px;line-height:1.8">
                💡 读图要点：<b>客户端</b> 的所有请求先到 <b>Ingress-Nginx</b>，按 URL 路径（/api/users、/api/tickets、
                /api/orders、/api/payments）路由到对应服务；每个服务用自己的 <b>MongoDB</b>，绝不跨库直连；
                需要别人的数据时，订阅 <b>NATS Streaming</b> 上的事件在本地维护副本；订单过期靠 <b>Expiration服务</b>
                把延时任务放进基于 <b>Redis</b> 的 <b>Bull</b> 队列。
            </p>
        </div>
    `;
};

// ==================== 2. 数据流时序 ====================
KnowledgeMap.journey = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:14px;color:var(--text-dim);font-size:13px">
                追踪一次完整的购票闭环：从用户下单，到事件在各服务间流转锁票、计时、扣款，最终订单走向完成。
                这是事件驱动票务系统「一处变更、多处响应」的全过程。
            </p>
            <div class="seq-diagram">
                <div class="seq-actors">
                    <div class="seq-actor">👤 用户</div>
                    <div class="seq-actor">🛒 Orders</div>
                    <div class="seq-actor">🌊 NATS</div>
                    <div class="seq-actor">⏰ Expiration</div>
                    <div class="seq-actor">🎫 Tickets</div>
                    <div class="seq-actor">💳 Payments</div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">① 下单</div>
                    <div class="seq-content">
                        👤 用户 <span class="seq-arrow">→</span> 🛒 Orders：选中一张票点击下单，Orders 校验票未被占用、
                        设 15 分钟过期时间，创建订单（状态 Created）
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">② 广播创建</div>
                    <div class="seq-content">
                        🛒 Orders <span class="seq-arrow">→</span> 🌊 NATS：发布 <span class="seq-tag">OrderCreated</span> 事件，
                        data 带 expiresAt 时间锚点与 version
                    </div>
                </div>
                <div class="seq-step" style="border-left-color:var(--yellow)">
                    <div class="seq-time">③ 锁票</div>
                    <div class="seq-content">
                        🌊 NATS <span class="seq-arrow">→</span> 🎫 Tickets：监听 <span class="seq-tag">OrderCreated</span>，给被下单的票打上
                        orderId 标记锁定，再发 <span class="seq-tag">ticket:updated</span> 让各服务同步
                    </div>
                </div>
                <div class="seq-step" style="border-left-color:var(--yellow)">
                    <div class="seq-time">④ 入队计时</div>
                    <div class="seq-content">
                        🌊 NATS <span class="seq-arrow">→</span> ⏰ Expiration：监听 <span class="seq-tag">OrderCreated</span>，
                        计算 delay = expiresAt - now，把任务放进 <span class="seq-tag">Bull</span> 延时队列开始倒计时
                    </div>
                </div>
                <div class="seq-step" style="border-left-color:var(--green)">
                    <div class="seq-time">⑤ 发起支付</div>
                    <div class="seq-content">
                        👤 用户 <span class="seq-arrow">→</span> 💳 Payments：15 分钟内提交支付，Payments 过 <span class="seq-tag">支付校验</span>
                        三道闸门后用 <span class="seq-tag">Stripe</span> 扣款
                    </div>
                </div>
                <div class="seq-step" style="border-left-color:var(--green)">
                    <div class="seq-time">⑥ 支付完成</div>
                    <div class="seq-content">
                        💳 Payments <span class="seq-arrow">→</span> 🌊 NATS：扣款成功后存 Payment 记录并发布
                        <span class="seq-tag">PaymentCreated</span> 事件
                    </div>
                </div>
                <div class="seq-step" style="border-left-color:var(--green)">
                    <div class="seq-time">⑦ 订单收尾</div>
                    <div class="seq-content">
                        🌊 NATS <span class="seq-arrow">→</span> 🛒 Orders：监听 <span class="seq-tag">PaymentCreated</span>，把订单状态置为
                        <span class="seq-tag">OrderComplete</span>，购票闭环完成
                    </div>
                </div>
                <div class="seq-step" style="border-left-color:var(--red)">
                    <div class="seq-time">⑧ 过期分支</div>
                    <div class="seq-content">
                        ⏰ Expiration：若到点仍未付款，延时任务触发，发布 <span class="seq-tag">ExpirationComplete</span>；
                        Orders 监听后把未完成订单取消，发 <span class="seq-tag">OrderCancelled</span> 让 🎫 Tickets 解锁、票回市场
                    </div>
                </div>
                <div class="seq-step" style="border-left-color:var(--purple)">
                    <div class="seq-time">⑨ 竞态守卫</div>
                    <div class="seq-content">
                        🛒 Orders：过期监听里加守卫——已是 <span class="seq-tag">OrderComplete</span> 的订单即便到点也不取消，
                        收口「付款 vs 过期」的 <span class="seq-tag">竞态</span>；乱序事件靠 <span class="seq-tag">版本号</span> 按序处理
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
            <h3 style="color:var(--blue);font-size:14px;margin:14px 0 8px">📊 对照表一：单体架构 vs 微服务</h3>
            <table class="kg-table">
                <tr>
                    <th>维度</th><th>单体架构</th><th>微服务</th>
                </tr>
                <tr><td>数据库</td><td class="neutral">所有功能共用一个库</td><td class="good">每种资源独占一个库</td></tr>
                <tr><td>部署</td><td class="bad">整体打包，一起上下线</td><td class="good">服务各自独立部署</td></tr>
                <tr><td>故障影响</td><td class="bad">一处崩溃全站受牵连</td><td class="good">故障隔离在单个服务</td></tr>
                <tr><td>扩容</td><td class="bad">整体扩，浪费资源</td><td class="good">按热点服务单独扩容</td></tr>
                <tr><td>跨资源聚合</td><td class="good">单库 join，简单直接</td><td class="neutral">靠事件 + 物化视图</td></tr>
                <tr><td>适用</td><td>小项目、团队小、变更少</td><td>规模大、需独立伸缩与隔离</td></tr>
            </table>

            <h3 style="color:var(--yellow);font-size:14px;margin:24px 0 8px">📊 对照表二：同步通信 vs 异步事件</h3>
            <table class="kg-table">
                <tr>
                    <th>维度</th><th>同步通信（HTTP 直连）</th><th>事件驱动架构（异步）</th>
                </tr>
                <tr><td>耦合度</td><td class="bad">强耦合，需知道对方地址</td><td class="good">解耦，发布方不认识订阅方</td></tr>
                <tr><td>可用性</td><td class="bad">下游挂掉整条链失败</td><td class="good">事件可暂存，恢复后补处理</td></tr>
                <tr><td>延迟</td><td class="bad">依赖链越长延迟越叠加</td><td class="good">读自己的本地副本，几乎零延迟</td></tr>
                <tr><td>数据一致性</td><td class="good">强一致，读即最新</td><td class="neutral">最终一致性，有短暂滞后</td></tr>
                <tr><td>新增服务</td><td class="bad">要改动已有服务</td><td class="good">订阅事件即可，不动旧服务</td></tr>
                <tr><td>新风险</td><td>级联失败</td><td class="bad">并发乱序，需版本号兜底</td></tr>
            </table>

            <h3 style="color:var(--green);font-size:14px;margin:24px 0 8px">📊 对照表三：手写 Event Bus vs NATS Streaming</h3>
            <div class="layer-compare">
                <div class="layer-row header">
                    <div>维度</div><div>对比项</div><div>手写 Event Bus</div><div>NATS Streaming</div>
                </div>
                <div class="layer-row">
                    <div class="layer-name">持久化</div><div class="layer-l4">可靠性</div>
                    <div class="bad">内存转发，挂了即丢</div><div class="good">服务器持久化，可重放</div>
                </div>
                <div class="layer-row">
                    <div class="layer-name">投递保证</div><div class="layer-l4">确认</div>
                    <div>发完即忘</div><div class="good">manual ack，失败重投</div>
                </div>
                <div class="layer-row">
                    <div class="layer-name">多副本</div><div class="layer-l4">去重</div>
                    <div class="bad">每个副本都收到，重复处理</div><div class="good">queue group 组内只投一个</div>
                </div>
                <div class="layer-row">
                    <div class="layer-name">离线补发</div><div class="layer-l4">续传</div>
                    <div class="bad">宕机期间事件错过</div><div class="good">durable订阅 记进度补发</div>
                </div>
                <div class="layer-row">
                    <div class="layer-name">定位</div><div class="layer-l4">场景</div>
                    <div>教学演示，理解原理</div><div class="good">生产级事件流</div>
                </div>
            </div>

            <h3 style="color:var(--purple);font-size:14px;margin:24px 0 8px">📊 对照表四：开发环境 vs 生产环境</h3>
            <table class="kg-table">
                <tr>
                    <th>维度</th><th>开发（dev）</th><th>生产（prod）</th>
                </tr>
                <tr><td>集群</td><td>本地集群 + Skaffold 热同步</td><td>托管集群部署</td></tr>
                <tr><td>镜像 tag</td><td class="neutral">latest，频繁重建</td><td class="good">固定版本 tag，可回滚</td></tr>
                <tr><td>Ingress host</td><td>本地 hosts 假域名</td><td>真实域名（域名上线）</td></tr>
                <tr><td>密钥</td><td>开发用 K8s Secret</td><td class="good">生产集群单独创建 Secret</td></tr>
                <tr><td>测试与部署</td><td>本地手动跑</td><td class="good">GitHub Actions 自动门禁 + 部署</td></tr>
            </table>
        </div>
    `;
};

// ==================== 4. 选型决策 ====================
KnowledgeMap.decision = function() {
    return `
        <div class="map-section active">
            <h3 style="color:var(--blue);font-size:14px;margin:14px 0 8px">🧭 决策树一：要不要拆成微服务？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 团队规模小、业务简单、变更不频繁？</div>
                <div class="tree-node a indent">✅ 是 → 先用 <span class="tech">单体架构</span>，别过度拆分，单库聚合最省事</div>
                <div class="tree-node q indent">Q: 否 → 不同业务模块需要独立伸缩 / 独立部署 / 故障隔离？</div>
                <div class="tree-node a indent2">✅ 需要 → 上 <span class="tech">微服务</span>，按资源做 <span class="tech">服务拆分</span>，每服务独占数据库</div>
                <div class="tree-node q indent2">Q: 拆完发现跨服务读数据很频繁？</div>
                <div class="tree-node a indent3">✅ 建 <span class="tech">Query 服务</span> 维护 <span class="tech">物化视图</span>，把读时聚合改为写时预聚合</div>
                <div class="tree-node a indent3">⚠️ 接受 <span class="tech">最终一致性</span>：副本会短暂滞后，但换来解耦与弹性</div>
            </div>

            <h3 style="color:var(--green);font-size:14px;margin:24px 0 8px">📡 决策树二：服务间通信，同步还是事件？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 调用需要立即拿到返回值且强一致？</div>
                <div class="tree-node a indent">➖ 极少数场景可用 <span class="tech">同步通信</span>，但要警惕级联失败与延迟叠加</div>
                <div class="tree-node q indent">Q: 大多数情况 → 一个变更需要通知多个服务？</div>
                <div class="tree-node a indent2">✅ 用 <span class="tech">事件驱动架构</span> + <span class="tech">发布订阅</span>，发布方不认识订阅方</div>
                <div class="tree-node q indent2">Q: 是教学演示还是生产环境？</div>
                <div class="tree-node a indent3">📚 教学理解原理 → 手写 <span class="tech">Event Bus</span></div>
                <div class="tree-node a indent3">🚀 生产 → 用 <span class="tech">NATS Streaming</span>（持久化 + <span class="tech">manual ack</span> + <span class="tech">queue group</span>）</div>
            </div>

            <h3 style="color:var(--yellow);font-size:14px;margin:24px 0 8px">⚙️ 决策树三：异步事件下，要不要乐观并发控制？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 资源会被并发更新，或事件可能乱序到达？</div>
                <div class="tree-node a indent">✅ 是（如订单/门票被多服务更新）→ 必须上 <span class="tech">乐观并发控制</span></div>
                <div class="tree-node q indent">Q: 怎么做？</div>
                <div class="tree-node a indent2">🔢 给文档加 <span class="tech">版本号</span>，更新匹配「id + version」才生效并自增</div>
                <div class="tree-node a indent2">📨 事件 data 带 version，监听端只处理「版本恰好衔接」的事件</div>
                <div class="tree-node q indent2">Q: 超前到达的事件怎么办？</div>
                <div class="tree-node a indent3">✅ 不 ack，靠 <span class="tech">manual ack</span> 重投延后，等前序事件补齐再按序应用</div>
            </div>

            <h3 style="color:var(--red);font-size:14px;margin:24px 0 8px">⏰ 决策树四：订单过期怎么实现？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 需要在精确时刻（如 15 分钟后）触发一次性动作？</div>
                <div class="tree-node a indent">❌ 用 setInterval 轮询扫库 → 不精确、不可靠、浪费资源，不推荐</div>
                <div class="tree-node q indent">Q: 是 → 用专门的延时机制？</div>
                <div class="tree-node a indent2">✅ 专设 <span class="tech">Expiration服务</span>，用 <span class="tech">Bull</span> + <span class="tech">Redis</span> 实现 <span class="tech">延时队列</span></div>
                <div class="tree-node a indent2">⏳ 任务入队设 delay = expiresAt - now，到点出队发过期事件</div>
                <div class="tree-node q indent2">Q: 过期取消和支付完成可能同时发生？</div>
                <div class="tree-node a indent3">✅ 加 <span class="tech">竞态</span> 守卫：已完成的订单即便到点也不再取消</div>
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
                    <h3>🧩 服务拆分与数据清单</h3>
                    <ul>
                        <li>铁律：每种唯一资源各建一个服务，做彻底的 <span class="tech">服务拆分</span></li>
                        <li>每个服务独占自己的数据库，绝不跨服务直连别人的库</li>
                        <li>需要别人的数据时，订阅事件在本地维护副本，下单只读自己的库（<span class="tech">Orders服务</span> 即如此）</li>
                        <li>用 <span class="tech">Query 服务</span> 维护 <span class="tech">物化视图</span>，让前端零跨服务调用</li>
                        <li>接受 <span class="tech">最终一致性</span>，并准备好 <span class="tech">事件重放</span> 让落后服务追平</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🌊 事件系统清单</h3>
                    <ul>
                        <li>生产用 <span class="tech">NATS Streaming</span>，不用手写 <span class="tech">Event Bus</span></li>
                        <li>同一服务的多副本加入同一 <span class="tech">queue group</span>，防止事件被重复消费</li>
                        <li>开启 <span class="tech">manual ack</span>：处理成功才确认，失败靠超时重投兜底</li>
                        <li>配 <span class="tech">durable订阅</span> 记住消费进度，服务掉线重连后补发错过的事件</li>
                        <li>用 <span class="tech">Listener抽象类</span> 消除监听样板，<span class="tech">Subjects枚举</span> 绑定主题与数据形状</li>
                        <li>NATS 客户端用 <span class="tech">NATS单例</span> 管理，全应用共享一个连接、便于 mock</li>
                    </ul>
                </div>
                <div class="checklist-card warn">
                    <h3>⚙️ 并发与一致性清单</h3>
                    <ul>
                        <li>每条记录加 <span class="tech">版本号</span>，用 <span class="tech">乐观并发控制</span> 防后写覆盖先写</li>
                        <li>事件 data 必须带 version，监听端只处理「版本恰好衔接」的事件</li>
                        <li>超前到达的事件不 ack，让其重投延后，等前序补齐再按序应用（驯服 <span class="tech">并发乱序</span>）</li>
                        <li>用 <span class="tech">OrderStatus枚举</span> 固定状态，禁用魔法字符串</li>
                        <li>下单前用 <span class="tech">Mongoose Refs</span> 状态查询判断票是否被占用，杜绝一票两卖</li>
                        <li>「付款 vs 过期」加 <span class="tech">竞态</span> 守卫：已完成订单到点也不取消</li>
                    </ul>
                </div>
                <div class="checklist-card warn">
                    <h3>🔐 认证与安全清单</h3>
                    <ul>
                        <li>密码绝不明文，用 <span class="tech">密码哈希</span> 加盐存储，登录时比对哈希</li>
                        <li>认证用 <span class="tech">JWT</span> 装进 <span class="tech">Cookie会话</span>，各服务用共享密钥本地验签</li>
                        <li>签名密钥用 <span class="tech">K8s Secret</span> 管理，绝不硬编码进镜像或提交进 Git</li>
                        <li>用 <span class="tech">currentUser中间件</span> 解出当前用户、<span class="tech">requireAuth</span> 挡住未登录访问</li>
                        <li>更新资源做 <span class="tech">归属校验</span>：确认操作者就是资源拥有者</li>
                        <li>支付前过 <span class="tech">支付校验</span> 三道闸门：订单存在、是本人、未取消，再用 <span class="tech">Stripe</span> 扣款</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🚢 容器与编排清单</h3>
                    <ul>
                        <li>每个服务写 <span class="tech">Dockerfile</span>，先拷依赖清单装依赖、再拷源码，吃满 <span class="tech">构建缓存</span></li>
                        <li>每个服务一个 <span class="tech">Deployment</span> 管副本，升级用 <span class="tech">滚动更新</span> 零停机</li>
                        <li>会漂移的 <span class="tech">Pod</span> 用 <span class="tech">Service</span> 给稳定入口，集群内用 <span class="tech">ClusterIP</span> 服务名互访</li>
                        <li>外部流量统一从 <span class="tech">Ingress-Nginx</span> 按路径分发到各服务</li>
                        <li>本地开发用 <span class="tech">Skaffold</span> 实现改代码即生效</li>
                        <li>只声明 <span class="tech">声明式期望状态</span>，把维持现状交给 <span class="tech">Kubernetes</span></li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🚀 测试与上线清单</h3>
                    <ul>
                        <li>每个服务独立测试：拆开 app 与 server，用 <span class="tech">supertest</span> 直接打 app</li>
                        <li>测试库用 <span class="tech">内存MongoDB</span>，每个用例跑前清库、互不污染</li>
                        <li>用 <span class="tech">测试认证helper</span> 合成登录 cookie，便捷测受保护路由</li>
                        <li>通用代码抽进 <span class="tech">共享NPM包</span>（<span class="tech">common模块</span>），单点维护</li>
                        <li>用 <span class="tech">GitHub Actions</span> 做 PR 红绿门禁，<span class="tech">选择性测试</span> 改谁测谁</li>
                        <li>合入主干自动 <span class="tech">托管集群部署</span>，<span class="tech">prod-vs-dev</span> 配置分离，最后 <span class="tech">域名上线</span></li>
                    </ul>
                </div>
            </div>
        </div>
    `;
};

// ==================== 关键词词典（覆盖全部 tech/arch-node/seq-tag 标签）====================
// ⚠ 6 个 tab 中出现的每一个标签文本，下面都必须有 key 完全相同的词条。
KnowledgeMap.glossary = {};

// ---- 模块一：微服务通信基础 ----
KnowledgeMap.glossary['单体架构'] = {
    name: '单体架构 (Monolith)',
    desc: '把所有功能塞进一个进程、共享一个数据库的传统架构。',
    detail: '跨资源聚合简单（单库 join 即可），但牵一发动全身：任一模块崩溃会拖垮整个应用，且只能整体部署、整体扩容。是微服务演进的起点与对照物。',
    usage: '小项目、小团队、变更不频繁时最省事'
};
KnowledgeMap.glossary['微服务'] = {
    name: '微服务 (Microservices)',
    desc: '按资源把系统拆成多个独立服务，各自独占数据、可独立开发/部署/扩容。',
    detail: '每个服务边界清晰、故障隔离，能针对热点单独扩容。代价是跨服务协作变复杂，需要事件驱动、物化视图、版本控制等机制兜底。',
    usage: '系统规模大、需要独立伸缩与故障隔离时'
};
KnowledgeMap.glossary['服务拆分'] = {
    name: '服务拆分 (Service Decomposition)',
    desc: '按资源垂直拆分系统：每种唯一资源各建一个服务。',
    detail: '课程铁律——Posts 归 Posts 服务、门票归 Tickets 服务，各自一套进程、端口、数据库，互不共享数据库。是落地微服务的第一步。',
    usage: '规划服务边界、确定每个服务管什么资源'
};
KnowledgeMap.glossary['同步通信'] = {
    name: '同步通信 (Synchronous)',
    desc: '服务之间直接互相 HTTP 调用、阻塞等待对方返回。',
    detail: '强耦合：依赖链越长延迟越叠加，任一下游挂掉整条链失败，新服务还需知道所有相关服务地址。是引出异步事件方案的痛点来源。',
    usage: '极少数需强一致、即时返回的场景'
};
KnowledgeMap.glossary['CORS'] = {
    name: 'CORS 跨域资源共享',
    desc: '浏览器同源策略下，前端向不同源服务发请求会被拦截的机制。',
    detail: '前端调用不同端口/域名的微服务时会触发跨域拦截；服务端需返回正确的 Access-Control 响应头，或用 cors 中间件显式放行。',
    usage: '解决前端调用多个微服务时的跨域报错'
};
KnowledgeMap.glossary['请求最小化'] = {
    name: '请求最小化策略',
    desc: '减少渲染一个页面所需的请求数：理想是前端只问一处就拿到拼好的数据。',
    detail: '请求越多越慢越脆。思路是把跨服务聚合从「读取时现场拉」挪到「写入时预先拼好」，为事件驱动与物化视图铺垫。',
    usage: '权衡读时聚合 vs 写时预聚合'
};

// ---- 模块二：事件驱动架构 ----
KnowledgeMap.glossary['事件驱动架构'] = {
    name: '事件驱动架构 (Event-Driven)',
    desc: '服务不再互相直连，而是把「发生了什么」作为事件抛给中间人，谁关心谁订阅。',
    detail: '实现时间与空间解耦：发布方不必知道订阅方是谁，新增服务只需订阅事件、不改动已有服务。是微服务协作的主线方案。',
    usage: '一个变更需要通知多个服务时'
};
KnowledgeMap.glossary['Event Bus'] = {
    name: 'Event Bus 事件总线',
    desc: '居中接收事件再广播给所有监听者的中间件。',
    detail: 'RabbitMQ/Kafka/NATS 是现成方案；课程先用极简 Express 应用手写：收到 POST /events 就转发给所有服务。理解它有助于看清事件总线本质。',
    usage: '让服务彼此解耦、通过事件协作'
};
KnowledgeMap.glossary['发布订阅'] = {
    name: '发布订阅 (Pub/Sub)',
    desc: '发布者把消息发到主题，多个订阅者各自接收，彼此不直接认识。',
    detail: '事件驱动的底层通信模型。服务在状态变更后发布事件，关心该事件的服务订阅处理，实现解耦的一对多通信。',
    usage: '事件驱动系统的基础通信范式'
};
KnowledgeMap.glossary['Query 服务'] = {
    name: 'Query Service 查询服务',
    desc: '一个只读服务，订阅所有事件、在本地把数据预先拼成前端需要的形状。',
    detail: '前端只问它一个，渲染零跨服务调用。它监听 PostCreated/CommentCreated 等事件维护物化视图，把聚合成本从读取时转移到写入时。',
    usage: '用物化视图消除前端的跨服务聚合'
};
KnowledgeMap.glossary['物化视图'] = {
    name: '物化视图 (Materialized View)',
    desc: '预先把多个来源的数据拼成查询所需形状并存下来的只读副本。',
    detail: '在事件发生时（写入时）就更新好视图，读取时直接取用、无需现场聚合。Query 服务维护的就是物化视图。',
    usage: '把读时聚合改为写时预聚合，加速读取'
};
KnowledgeMap.glossary['最终一致性'] = {
    name: '最终一致性 (Eventual Consistency)',
    desc: '各服务的数据副本会短暂滞后，但在事件传播完成后最终收敛一致。',
    detail: '异步事件带来的必然取舍：放弃强一致换取解耦与弹性。系统设计需容忍这种短暂滞后，并用版本号保证收敛正确。',
    usage: '接受副本短暂滞后以换取松耦合'
};
KnowledgeMap.glossary['事件重放'] = {
    name: '事件重放 (Event Replay)',
    desc: '让宕机错过事件的服务，重启后拉取并重新处理历史事件以追平。',
    detail: '事件总线持久化事件并支持补发，新上线或恢复的服务可重放历史事件把本地数据追平，应对服务离线导致的不一致。',
    usage: '服务恢复后把落后的数据追平'
};

// ---- 模块三：Docker 容器化 ----
KnowledgeMap.glossary['Docker容器'] = {
    name: 'Docker 容器',
    desc: '把应用 + 运行时 + 依赖打包成可移植单元，复用宿主内核运行。',
    detail: '不是虚拟机：靠 namespace 隔离、cgroup 限资源，比虚拟机轻得多。镜像是只读模板，容器是镜像的运行实例 + 可写层，根治「在我机器上能跑」。',
    usage: '保证应用在任何环境一致地运行'
};
KnowledgeMap.glossary['镜像分层'] = {
    name: '镜像分层 (Image Layers)',
    desc: '镜像由一层层只读层叠加而成，每条 Dockerfile 指令生成一层。',
    detail: '分层是构建缓存的基础：未变的层在重建时直接复用。理解分层才能优化 Dockerfile 的指令顺序。',
    usage: '理解镜像结构与构建缓存'
};
KnowledgeMap.glossary['Dockerfile'] = {
    name: 'Dockerfile',
    desc: '用逐条指令（FROM/WORKDIR/COPY/RUN/CMD）描述如何构建镜像的文件。',
    detail: '每条指令在前一层之上叠加一个新层：FROM 选基础镜像、COPY 拷文件、RUN 装依赖、CMD 定启动命令。是把服务打包成镜像的蓝图。',
    usage: '声明一个服务镜像的构建步骤'
};
KnowledgeMap.glossary['构建缓存'] = {
    name: '构建缓存 (Build Cache)',
    desc: '构建时每层可缓存，某层或其输入变了才重建该层及之后的层。',
    detail: '关键优化：把不常变的（COPY package.json + RUN install）放前面、常变的（COPY 源码）放后面，让改代码时不必重装依赖。',
    usage: '优化 Dockerfile 让重建又快又省'
};
KnowledgeMap.glossary['镜像仓库'] = {
    name: '镜像仓库 (Image Registry)',
    desc: '存放和分发 Docker 镜像的远程仓库，如 Docker Hub。',
    detail: 'docker build 打好标签（用户名/服务名）后推送到镜像仓库，集群从仓库拉取镜像运行。是容器从本地走向集群的中转站。',
    usage: '集中存放并分发服务镜像'
};

// ---- 模块四：Kubernetes 编排 ----
KnowledgeMap.glossary['Kubernetes'] = {
    name: 'Kubernetes (K8s)',
    desc: '容器编排器：声明期望状态后由它自动达成并维持。',
    detail: '几十个容器手动管理（重启、扩缩、联网、更新）不现实。K8s 自动调度容器、自愈、滚动更新、提供服务发现与负载均衡。',
    usage: '大规模容器的自动化编排'
};
KnowledgeMap.glossary['Pod'] = {
    name: 'Pod',
    desc: 'K8s 最小调度单位，包一个或多个紧密耦合的容器。',
    detail: '用 YAML 声明 apiVersion/kind/metadata/spec，kubectl apply -f 提交给集群。Pod 会被随时重建，IP 会变，因此需要 Service 给稳定入口。',
    usage: '在集群里运行容器的基本单位'
};
KnowledgeMap.glossary['Deployment'] = {
    name: 'Deployment',
    desc: '声明「我要 N 个某 Pod 副本」，控制器持续比对并维持的资源。',
    detail: 'Pod 挂了自动重建（自愈）；改镜像版本时滚动更新逐个替换，保证服务不中断。是声明式编排的核心载体。',
    usage: '管理一组 Pod 副本与版本升级'
};
KnowledgeMap.glossary['滚动更新'] = {
    name: '滚动更新 (Rolling Update)',
    desc: '升级时新旧 Pod 逐个替换，保证服务全程不中断。',
    detail: 'Deployment 改镜像版本后，控制器一边起新 Pod 一边停旧 Pod，平滑过渡实现零停机部署。',
    usage: '零停机地升级服务版本'
};
KnowledgeMap.glossary['Service'] = {
    name: 'Service',
    desc: '为会漂移的 Pod 提供稳定网络入口的资源。',
    detail: 'Pod IP 会变，Service 提供稳定访问点。四种类型：ClusterIP（集群内）、NodePort（节点端口）、LoadBalancer（云 LB）、再配 Ingress 做外部路由。',
    usage: '给会被重建的 Pod 一个稳定地址'
};
KnowledgeMap.glossary['ClusterIP'] = {
    name: 'ClusterIP',
    desc: '只在集群内部可达的虚拟 IP 类型 Service，用于服务间通信。',
    detail: 'Pod 间不用 IP 互连，而用 ClusterIP Service 名作稳定 DNS 域名，K8s 内置 DNS 解析到当前虚拟 IP，再负载均衡到后端 Pod。',
    usage: '让服务用服务名而非 IP 互相调用'
};
KnowledgeMap.glossary['Ingress-Nginx'] = {
    name: 'Ingress-Nginx 路由',
    desc: '集群的七层入口网关，按 host/path 规则把外部请求分发到不同 Service。',
    detail: '一个入口统一对外，内部按 URL 路径（如 /api/users、/api/tickets）路由到对应微服务。Ingress-Nginx 是 Ingress 的常用实现。',
    usage: '用一个入口按路径分发外部流量'
};
KnowledgeMap.glossary['Skaffold'] = {
    name: 'Skaffold',
    desc: '专为 K8s 开发循环设计的工具：监听文件变化，自动重建并同步进集群。',
    detail: '本地改代码后自动构建镜像、更新集群（甚至热同步文件），退出时清理资源。省去手动 build/push/apply，让 K8s 开发像本地开发一样顺。',
    usage: '建立改代码即生效的本地开发循环'
};
KnowledgeMap.glossary['声明式期望状态'] = {
    name: '声明式期望状态',
    desc: '只声明「我要什么」，控制器持续比对并自动维持现状。',
    detail: 'K8s 的核心工作方式：写 YAML 描述期望（如「要 3 个副本」），集群负责把现实变成期望并持续维持，而非命令式地一步步操作。',
    usage: '理解 K8s 自愈与编排的根本原理'
};

// ---- 模块五：票务架构与 Auth 服务 ----
KnowledgeMap.glossary['Auth服务'] = {
    name: 'Auth 服务',
    desc: '负责用户注册、登录与身份认证的微服务。',
    detail: '用 Express + Mongoose + MongoDB，跑在 K8s 里：自身一个 Deployment，配套 MongoDB Deployment，Ingress 把 /api/users 路由进来。是票务系统第一个真实落地的服务。',
    usage: '管理用户资源与登录态'
};
KnowledgeMap.glossary['Mongoose'] = {
    name: 'Mongoose',
    desc: 'Node.js 的 MongoDB 对象建模库，用 Schema 定义文档结构。',
    detail: '提供模型、校验、中间件钩子（如 pre-save）等能力。与 TS 协作时需用接口分别描述属性/文档/模型三层，配 build 工厂方法做类型检查。',
    usage: '定义并操作 MongoDB 数据模型'
};
KnowledgeMap.glossary['TypeScript'] = {
    name: 'TypeScript',
    desc: '为 JavaScript 添加静态类型的超集语言。',
    detail: '用接口描述对象形状、用泛型参数化类型，编译期检查。在本课中贯穿模型定义、事件接口、Listener/Publisher 泛型，编译期就杜绝发错事件。',
    usage: '给微服务代码加类型安全'
};
KnowledgeMap.glossary['密码哈希'] = {
    name: '密码哈希 (Password Hashing)',
    desc: '密码绝不明文存储，用加盐单向哈希（如 scrypt）保存。',
    detail: '在 Mongoose pre(save) 钩子里自动哈希密码，登录时用 timing-safe 方式比较哈希而非明文，全程不存、不比明文。',
    usage: '安全地存储与校验用户密码'
};
KnowledgeMap.glossary['JWT'] = {
    name: 'JWT (JSON Web Token)',
    desc: '自包含的签名令牌，承载身份信息，可被各服务用共享密钥本地验证。',
    detail: '登录成功签发自包含 JWT，各服务用同一密钥本地验签、无需回 auth 服务查询，实现无状态认证。是微服务认证的首选载体。',
    usage: '承载并本地校验用户身份'
};
KnowledgeMap.glossary['Cookie会话'] = {
    name: 'Cookie 会话',
    desc: '用 cookie-session 把 JWT 放进 cookie，随请求自动传递。',
    detail: '微服务认证选「JWT 装进 cookie」：浏览器每次请求自动带上 cookie，服务端取出其中的 JWT 验签。比手动管理 Authorization 头更省事。',
    usage: '让身份令牌随请求自动传递'
};
KnowledgeMap.glossary['错误处理中间件'] = {
    name: '统一错误处理中间件',
    desc: '把任意来源的错误转成结构一致 JSON 响应的 Express 中间件。',
    detail: '错误来源各异（校验失败/数据库连不上/路由不存在），用自定义错误基类（各自带 serializeErrors）+ 错误中间件统一捕获，输出 { errors: [...] } 一致结构。',
    usage: '让前端拿到结构统一的错误响应'
};
KnowledgeMap.glossary['K8s Secret'] = {
    name: 'K8s Secret',
    desc: '在集群里安全存储敏感信息（如 JWT 签名密钥）的资源。',
    detail: '密钥不能硬编码进镜像或提交进 Git。用 kubectl create secret 存进集群，再通过 Pod 的 env 注入容器，代码用 process.env 读取。',
    usage: '安全地把密钥喂给服务'
};
KnowledgeMap.glossary['currentUser中间件'] = {
    name: 'currentUser 中间件',
    desc: '从 cookie 解出 JWT 验签、把用户挂到 req.currentUser 的中间件（失败也放行）。',
    detail: '与 requireAuth 分工：currentUser 负责解析登录态（无论有无登录都放行），requireAuth 负责强制拦截。配合 TS 类型增强 req。',
    usage: '解析当前登录用户'
};
KnowledgeMap.glossary['requireAuth'] = {
    name: 'requireAuth 中间件',
    desc: '拦住未登录请求的鉴权中间件。',
    detail: '放在受保护路由前，若 req.currentUser 不存在则抛未授权错误。与 currentUser 组合使用：先解析用户，再强制要求已登录。',
    usage: '保护需要登录才能访问的路由'
};

// ---- 模块六：测试体系 ----
KnowledgeMap.glossary['Jest'] = {
    name: 'Jest',
    desc: 'JavaScript/TypeScript 的测试框架，本课用它给每个服务写测试。',
    detail: '提供 describe/it 组织用例、beforeAll/beforeEach/afterAll 钩子管理生命周期。微服务测试聚焦单服务内的路由、模型、监听器。',
    usage: '组织与运行服务的单元/集成测试'
};
KnowledgeMap.glossary['supertest'] = {
    name: 'supertest',
    desc: '直接把 HTTP 请求喂给 Express app 对象（不真正监听端口）的测试库。',
    detail: '断言响应而非端到端跨服务。配合 app/index 拆分重构（app 只导出不 listen），测试快速且无需真实网络。',
    usage: '对路由 handler 发请求并断言响应'
};
KnowledgeMap.glossary['内存MongoDB'] = {
    name: '内存 MongoDB (mongodb-memory-server)',
    desc: '在内存里起一个临时 Mongo，做快速隔离的测试数据库。',
    detail: 'beforeAll 连接、beforeEach 清空所有集合、afterAll 关闭，保证每个测试从干净状态开始、互不污染，不依赖外部数据库、运行飞快。',
    usage: '搭建隔离的测试数据库环境'
};
KnowledgeMap.glossary['express-validator'] = {
    name: 'express-validator',
    desc: '声明式校验请求字段的中间件库。',
    detail: '用它声明字段规则，配合 validateRequest 中间件统一处理校验结果。测试发非法/合法输入，断言 400/201，覆盖边界条件。',
    usage: '校验并把关请求输入'
};
KnowledgeMap.glossary['测试认证helper'] = {
    name: '测试认证 helper (global.signin)',
    desc: '测试里伪造登录状态的全局帮助函数。',
    detail: '生成合法 JWT payload → 用密钥签名 → 构造 session cookie 字符串，供 supertest 的 .set(Cookie, ...) 注入，免去每次真走登录流程就能测受保护路由。',
    usage: '在测试中便捷地伪造登录态'
};

// ---- 模块七：跨服务复用与票务服务 ----
KnowledgeMap.glossary['共享NPM包'] = {
    name: '共享 NPM 包 (@org/common)',
    desc: '把多服务都要用的通用代码抽成独立 NPM 包，各服务作为依赖安装。',
    detail: '错误类、中间件、事件定义不能复制粘贴；抽成 @org/common 包发布，单点维护、版本可控，改一处即可全局更新。',
    usage: '在独立部署的服务间共享通用代码'
};
KnowledgeMap.glossary['common模块'] = {
    name: 'common 模块',
    desc: '共享 NPM 包的内容主体：通用错误类、中间件、事件类型与枚举。',
    detail: '里面放抽象错误基类、currentUser/requireAuth/错误处理等中间件、Subjects 枚举与事件接口、Listener/Publisher 抽象类，被各服务统一引用。',
    usage: '集中存放跨服务复用的代码'
};
KnowledgeMap.glossary['Tickets服务'] = {
    name: 'Tickets 服务',
    desc: '管理门票资源的微服务：门票的增改查。',
    detail: '建 Ticket 模型（title/price/userId）、CRUD 路由、加 requireAuth 保护；采用测试先行：先写测试描述期望行为，再实现路由。',
    usage: '实现票务核心的门票管理'
};
KnowledgeMap.glossary['归属校验'] = {
    name: '归属校验 (Ownership Check)',
    desc: '更新资源时校验操作者就是资源拥有者，防止越权修改。',
    detail: '更新门票要双重校验：requireAuth 确保已登录，再比对 ticket.userId === req.currentUser.id 确保是票主；非票主返回 401，票不存在返回 404。',
    usage: '确保只有拥有者能修改自己的资源'
};
KnowledgeMap.glossary['Listener抽象类'] = {
    name: 'Listener 抽象类',
    desc: '用抽象基类封装事件监听器的通用样板，子类只填差异部分。',
    detail: '每个监听器都要 subscribe/setAckMode/queue group/解析数据/ack；抽成抽象基类 Listener<T>，子类只填 subject/queueGroupName/onMessage，复用全部样板。',
    usage: '消除事件监听器的重复样板代码'
};
KnowledgeMap.glossary['Subjects枚举'] = {
    name: 'Subjects 枚举',
    desc: '用枚举固定事件主题名字符串，避免魔法字符串。',
    detail: '配自定义事件接口绑定 subject↔data 类型，TS 泛型让 Listener/Publisher 在编译期确保发对主题、带对数据形状，杜绝发错事件。',
    usage: '用类型约束事件的主题与载荷'
};
KnowledgeMap.glossary['Publisher'] = {
    name: 'Publisher 抽象类',
    desc: '用抽象基类封装事件发布逻辑，与 Listener 对称。',
    detail: '抽象 Publisher<T> 封装把事件数据序列化后 publish 到主题的通用逻辑，子类只声明自己负责发布的 subject 与数据类型。',
    usage: '统一管理事件发布逻辑'
};
KnowledgeMap.glossary['NATS单例'] = {
    name: 'NATS 单例 (natsWrapper)',
    desc: '用单例模式管理 NATS 客户端连接，全应用共享唯一实例。',
    detail: 'natsWrapper 持有唯一连接，各处 import 同一实例，避免重复连接；测试时可整体替换为 mock，便于隔离。',
    usage: '统一管理 NATS 连接、便于测试'
};

// ---- 模块八：NATS Streaming 事件流 ----
KnowledgeMap.glossary['NATS Streaming'] = {
    name: 'NATS Streaming',
    desc: '生产级事件总线：事件被服务器持久化，支持订阅、确认与重放。',
    detail: 'Publisher 把事件发到某 subject，Subscriber 订阅 subject 收事件；客户端用 clientID 标识连接。与简易 Express 总线的核心区别是可靠投递与重放。',
    usage: '替换手写总线，接入生产级事件流'
};
KnowledgeMap.glossary['queue group'] = {
    name: 'Queue Group 队列组',
    desc: '把同一服务的多个副本加入同一组，保证一条事件组内只投递给一个成员。',
    detail: '同一服务跑多个副本都订阅同一 subject 会重复处理；加入同一 queue group 后，NATS 在组内只挑一个实例投递每条事件，既分摊负载又防重复。',
    usage: '多副本服务下避免事件被重复处理'
};
KnowledgeMap.glossary['manual ack'] = {
    name: 'Manual Ack 手动确认',
    desc: '处理成功才 msg.ack()，否则超时重投，保证事件不丢。',
    detail: '开启手动确认后，未确认的消息会在超时后重新投递。这是可靠投递的基础，也是顺序处理（超前事件不 ack 让其重投）的实现手段。',
    usage: '保证事件被可靠处理、失败重投'
};
KnowledgeMap.glossary['durable订阅'] = {
    name: 'Durable Subscription 持久订阅',
    desc: '记住每个订阅消费到哪里，服务离线期间的事件重连后补发。',
    detail: '掉线不丢、重启追平：durable 订阅持久化消费进度，服务重连后把错过的事件补发过来。配合 manual ack 构成完整的可靠投递。',
    usage: '保证服务离线期间的事件不丢失'
};
KnowledgeMap.glossary['并发乱序'] = {
    name: '并发与乱序事件',
    desc: 'queue group 多实例并行 + 重投会导致事件乱序到达、旧版本覆盖新版本。',
    detail: '如 update 早于 create、旧数据覆盖新数据。这是分布式事件系统的核心难题，需用版本号控制兜底，是异步事件的暗面。',
    usage: '认清异步事件的顺序与并发陷阱'
};

// ---- 模块九：订单服务与乐观并发 ----
KnowledgeMap.glossary['Orders服务'] = {
    name: 'Orders 服务',
    desc: '管理订单资源的微服务：下单、查询、取消。',
    detail: '不直接调 tickets 服务（避免同步耦合），而是监听 ticket 事件在本地维护一份 Ticket 副本，下单时只读自己的库。是「本地副本解耦」原则的典范。',
    usage: '处理下单与订单生命周期'
};
KnowledgeMap.glossary['OrderStatus枚举'] = {
    name: 'OrderStatus 状态枚举',
    desc: '用枚举固定订单状态：Created/Cancelled/AwaitingPayment/Complete。',
    detail: '定义在 common 包，禁用魔法字符串；状态流转构成清晰的状态机：Created→(取消/过期)→Cancelled，或 Created→AwaitingPayment→Complete。',
    usage: '表达订单的生命周期状态'
};
KnowledgeMap.glossary['Mongoose Refs'] = {
    name: 'Mongoose Refs 与预留查询',
    desc: 'Order 用 ref 关联 Ticket，并用状态查询防止同一张票被多人下单。',
    detail: 'populate 取出完整门票；下单前用 $in 查这张票是否存在「未取消」的订单（Created/AwaitingPayment/Complete），被占用则拒绝，防超卖。',
    usage: '关联门票并防止一票两卖'
};
KnowledgeMap.glossary['乐观并发控制'] = {
    name: '乐观并发控制 (OCC)',
    desc: '用版本号防止并发/乱序事件错误覆盖数据。',
    detail: '用 mongoose-update-if-current 给文档加 version，更新时条件「id 且 version=N」匹配才改并自增，不匹配则失败，杜绝后写覆盖先写。两个并发更新只有一个成功。',
    usage: '防止并发/乱序事件错误覆盖数据'
};
KnowledgeMap.glossary['版本号'] = {
    name: '版本号 (version)',
    desc: '每条记录与每个事件携带的版本字段，是乐观并发与顺序处理的核心。',
    detail: '记录更新时自增 version；事件 data 带 version，监听器只处理「版本恰好衔接」的事件（查 version-1），超前事件不 ack 让其重投，等缺失的前序事件补齐后按序应用。',
    usage: '保证更新与事件按版本顺序生效'
};

// ---- 模块十：过期服务与延时队列 ----
KnowledgeMap.glossary['Expiration服务'] = {
    name: 'Expiration 服务',
    desc: '专门负责「等待并定时触发」的微服务：监听订单创建，到点发过期事件。',
    detail: '订单创建后 15 分钟未付款要自动取消；它监听 OrderCreated，记下过期时刻，时间一到就发 ExpirationComplete，触发后续取消流程。',
    usage: '负责订单的定时过期触发'
};
KnowledgeMap.glossary['Bull'] = {
    name: 'Bull 任务队列',
    desc: '基于 Redis 的 Node.js 任务队列，支持延时任务。',
    detail: '创建 queue 定义 process 处理逻辑；不是普通 FIFO，而是支持 delay 选项——任务入队后延迟指定毫秒才被处理，正好满足「订单 15 分钟后过期」的延时需求。',
    usage: '实现可靠的延时任务触发'
};
KnowledgeMap.glossary['Redis'] = {
    name: 'Redis',
    desc: '内存数据存储，Bull 任务队列的底层存储引擎。',
    detail: 'Bull 用 Redis 持久化任务与延时信息，保证任务即使服务重启也不丢失。在票务系统里专门支撑过期延时队列。',
    usage: '为延时队列提供持久化存储'
};
KnowledgeMap.glossary['延时队列'] = {
    name: '延时队列 (Delayed Queue)',
    desc: '任务入队时设延时，到点才出队处理，实现定时触发。',
    detail: 'OrderCreated 监听器收到事件→计算 delay = expiresAt - now→把 {orderId} 入队设 delay→ack；延时结束 Bull 调 process 回调取 orderId，发布 ExpirationComplete。',
    usage: '把订单剩余等待时间转成队列延时'
};

// ---- 模块十一：支付服务与 Stripe ----
KnowledgeMap.glossary['Payments服务'] = {
    name: 'Payments 服务',
    desc: '管理支付的微服务：校验订单、调用 Stripe 扣款、发布支付事件。',
    detail: '只需订单的部分字段（id/status/version/userId/price），在本地建精简 Order 模型仅复制需要的字段；监听 OrderCreated/OrderCancelled 维护副本。',
    usage: '处理订单的支付扣款'
};
KnowledgeMap.glossary['Stripe'] = {
    name: 'Stripe 收款',
    desc: '第三方支付平台：前端把卡号换成一次性 token，后端用 token 扣款。',
    detail: '前端用 Stripe.js 把卡号换成 token（卡号不经过自己服务器）；后端用 stripe.charges.create({source:token,amount}) 扣款；amount 以「分」为单位。免去 PCI 合规重担。',
    usage: '安全地完成真实扣款'
};
KnowledgeMap.glossary['支付校验'] = {
    name: '支付前的订单校验',
    desc: '扣款前过三道闸门：订单存在、属于本人、未取消。',
    detail: '订单不存在返回 404、不属于当前用户返回 401（防替他人付款）、订单已取消返回 400；任一不过直接拒绝、绝不扣款，保护用户资金安全。',
    usage: '在扣款前严格校验订单合法性'
};
KnowledgeMap.glossary['竞态'] = {
    name: '竞态 (Race Condition)',
    desc: '「支付完成」与「过期取消」可能同时发生导致的状态冲突。',
    detail: '扣款成功→emit PaymentCreated→Orders 置订单 Complete；过期监听里加守卫：已 Complete 的订单即便到点也不再取消，收口付款 vs 过期的竞态。',
    usage: '收口付款与过期取消的状态竞争'
};

// ---- 模块十二：CI/CD 与生产部署 ----
KnowledgeMap.glossary['GitHub Actions'] = {
    name: 'GitHub Actions',
    desc: '在 .github/workflows 写 YAML 定义的 CI/CD 自动化流程。',
    detail: 'on pull_request 触发，jobs 里 checkout→装依赖→跑 npm test；PR 页面直接显示测试通过/失败，挡住坏代码合入。合入主干则触发部署流程。',
    usage: '用 CI 自动跑测试与部署把关'
};
KnowledgeMap.glossary['选择性测试'] = {
    name: '并行与选择性测试',
    desc: 'monorepo 里只测改动相关的服务，多服务测试并行跑。',
    detail: '给每个服务配独立 workflow 并用 paths 过滤，只在相关目录变更时触发，改谁测谁、互不相干的服务并行，缩短反馈时间，避免每次全量空跑。',
    usage: '加速 CI、只测改动相关的服务'
};
KnowledgeMap.glossary['托管集群部署'] = {
    name: '托管集群部署',
    desc: '合入主干后自动构建镜像、推送并滚动重启对应 Deployment。',
    detail: '合入 master 触发部署 workflow：docker build 构建镜像→推送到镜像仓库→kubectl set image 滚动重启对应 Deployment，让托管集群拉取新镜像上线。',
    usage: '把合并的代码自动部署到云集群'
};
KnowledgeMap.glossary['prod-vs-dev'] = {
    name: 'Prod vs Dev 配置分离',
    desc: '开发与生产用不同的 manifest 配置，互不串扰。',
    detail: '开发用 Skaffold + 本地集群，生产用云托管集群；manifest 分 dev 与 prod（域名、镜像 tag、Ingress host 不同），Secret 在生产集群手动创建，避免开发配置泄漏到生产。',
    usage: '区分开发与生产环境的配置'
};
KnowledgeMap.glossary['域名上线'] = {
    name: '域名配置与正式上线',
    desc: '买域名、把 DNS 指向集群入口、Ingress 配真实 host，对公网开放。',
    detail: '买域名→把域名 DNS 指向集群的 LoadBalancer 入口→Ingress 配置匹配真实 host→访问域名走通整个票务系统，完成从本地到公网的最后一跳。',
    usage: '把系统绑定真实域名对公网上线'
};

// ---- overview 架构图专有节点 ----
KnowledgeMap.glossary['客户端'] = {
    name: '客户端 (Client)',
    desc: '用户使用的前端应用（如 React），所有请求的起点。',
    detail: '前端把所有请求发往集群的统一入口 Ingress-Nginx，由它按路径分发到各微服务。客户端不直接访问任何单个服务的内部地址。',
    usage: '发起用户请求的前端应用'
};
KnowledgeMap.glossary['Auth-MongoDB'] = {
    name: 'Auth 专属 MongoDB',
    desc: 'Auth 服务独占的数据库，存用户数据。',
    detail: '体现「数据库 per service」原则：Auth 服务有自己的 MongoDB Deployment，其他服务不直接访问它，需要用户数据时靠订阅事件维护副本。',
    usage: '存储用户资源数据'
};
KnowledgeMap.glossary['Tickets-MongoDB'] = {
    name: 'Tickets 专属 MongoDB',
    desc: 'Tickets 服务独占的数据库，存门票数据。',
    detail: '门票资源的权威数据源。门票变更时 Tickets 服务发出事件，其他服务据此更新本地副本，绝不跨库直连。',
    usage: '存储门票资源数据'
};
KnowledgeMap.glossary['Orders-MongoDB'] = {
    name: 'Orders 专属 MongoDB',
    desc: 'Orders 服务独占的数据库，存订单与门票副本。',
    detail: '存订单数据，以及通过监听 ticket 事件维护的本地 Ticket 副本，使下单时只读自己的库、无需同步调用 Tickets 服务。',
    usage: '存储订单数据与门票本地副本'
};
KnowledgeMap.glossary['Payments-MongoDB'] = {
    name: 'Payments 专属 MongoDB',
    desc: 'Payments 服务独占的数据库，存支付记录与精简订单副本。',
    detail: '只复制订单中支付用得到的字段（id/status/version/userId/price），以及支付成功后的 Payment 记录，保持精简、按版本同步。',
    usage: '存储支付记录与订单精简副本'
};

// ---- journey 时序图事件名（seq-tag）----
KnowledgeMap.glossary['OrderCreated'] = {
    name: 'OrderCreated 事件',
    desc: '订单创建后发布的事件，携带 expiresAt 时间锚点与 version。',
    detail: 'Orders 服务创建订单后发布。Tickets 服务监听它锁票，Expiration 服务监听它入队计时，是购票闭环的起点事件。',
    usage: '广播「订单已创建」给关心的服务'
};
KnowledgeMap.glossary['ticket:updated'] = {
    name: 'ticket:updated 事件',
    desc: '门票被更新（如锁定/解锁）后 Tickets 服务发布的事件。',
    detail: '门票被某订单锁定（打上 orderId）或解锁后，Tickets 服务发出此事件，让 Orders/Payments 等服务同步本地门票副本。事件带 version 供乐观并发控制。',
    usage: '同步门票变更到各服务副本'
};
KnowledgeMap.glossary['PaymentCreated'] = {
    name: 'PaymentCreated 事件',
    desc: '支付成功后 Payments 服务发布的事件。',
    detail: 'Stripe 扣款成功并存下 Payment 记录后发布。Orders 服务监听它把订单状态置为 Complete，是购票闭环的收尾事件。',
    usage: '广播「支付已完成」'
};
KnowledgeMap.glossary['ExpirationComplete'] = {
    name: 'ExpirationComplete 事件',
    desc: '订单过期时限到达时 Expiration 服务发布的事件。',
    detail: 'Bull 延时任务到点触发，取出 orderId 发布此事件。Orders 服务监听后把未完成的订单取消。是过期取消事件链的起点。',
    usage: '广播「订单已到期」'
};
KnowledgeMap.glossary['OrderCancelled'] = {
    name: 'OrderCancelled 事件',
    desc: '订单被取消（过期或主动）后 Orders 服务发布的事件。',
    detail: 'Orders 把订单置 Cancelled 后发出。Tickets 服务监听它给门票解锁、把票放回市场，Payments 服务据此同步状态。',
    usage: '广播「订单已取消」触发解锁'
};
KnowledgeMap.glossary['OrderComplete'] = {
    name: 'OrderComplete 订单完成态',
    desc: '订单支付成功后的最终状态（OrderStatus 的 Complete）。',
    detail: 'Orders 服务监听 PaymentCreated 后把订单置为此状态。过期监听里加守卫：已是 Complete 的订单即便到点也不再取消，收口竞态。',
    usage: '标记订单走向支付完成'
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
