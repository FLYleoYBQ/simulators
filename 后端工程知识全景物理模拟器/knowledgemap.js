/**
 * 知识图谱页面 - 用图表方式串联所有知识点
 * 帮助理解、记忆、并能在实际项目中运用
 */

const KnowledgeMap = {};

// ==================== 0. 故事串讲 ====================
KnowledgeMap.story = function() {
    return `
        <div class="story-wrap">
            <div class="story-intro">
                <h2>🍔 一个外卖订单的奇幻漂流</h2>
                <p>把"老王在周五晚上点一份麻辣烫"的全过程当作后端工程的隐喻，用 12 个章节串起所有知识点。读完你就理解了：从域名解析、TCP 握手、负载均衡，到数据库查询、缓存、消息队列、安全防护的全部内容。</p>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第1章</span>📞 老王打开外卖APP（HTTPS 起点）</h3>
                <p class="story-text">
                    周五晚上 7 点，老王肚子饿了，掏出手机打开"美团"。手指点击图标的瞬间，APP 需要"找到"美团的服务器。但老王只知道域名 <span class="tech">meituan.com</span>，不知道服务器的 IP 地址。
                </p>
                <p class="story-text">
                    APP 先问手机：<i>"你认识 meituan.com 吗？"</i> 手机的 <span class="tech">DNS缓存</span> 一查：上次访问过，IP 是 1.2.3.4。如果没缓存，就问运营商的 DNS，再不行就一路递归找根 DNS、.com 顶级 DNS、最后是美团的权威 DNS。
                </p>
                <div class="story-quote">📚 涉及知识：DNS 解析、IP 地址、UDP（DNS 用 UDP 53 端口，因为快，丢了重发就行）</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第2章</span>🤝 跟服务器打招呼（TCP 三次握手）</h3>
                <p class="story-text">
                    拿到 IP 后，APP 不能直接发数据。就像两个人见面要先握手介绍，APP 跟服务器要先 <span class="tech">三次握手</span>：
                </p>
                <p class="story-text">
                    ① APP："你好，我能跟你说话吗？"（SYN）<br>
                    ② 服务器："可以，你能听到我说话吗？"（SYN-ACK）<br>
                    ③ APP："能听到，开始吧！"（ACK）
                </p>
                <p class="story-text">
                    握手成功后，双方都记住了一个 <span class="tech">连接四元组</span>（你的IP+端口，我的IP+端口），后续数据来都靠这四元组找到对应的会话。如果中途其中一方下线，还需要 <span class="tech">四次挥手</span> 优雅断开。
                </p>
                <div class="story-quote">📚 涉及知识：TCP 协议、三次握手、四次挥手、Socket、四元组</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第3章</span>🔒 在公开场合悄悄说话（TLS 加密）</h3>
                <p class="story-text">
                    可是！如果数据明文发出去，老王的密码、银行卡号都能被路由器、WiFi 主、任何中间人看到。所以握手完之后，要再来一次 <span class="tech">TLS 握手</span>，建立一条"私密通道"。
                </p>
                <p class="story-text">
                    服务器先把自己的"身份证"（<span class="tech">数字证书</span>）给 APP 看。APP 翻出手机内置的"权威机构名录"（根 CA 列表），验证证书是不是真的。验证通过后，双方用 <span class="tech">非对称加密</span> 安全地交换一把"会话密钥"，之后所有通信都用这把密钥 <span class="tech">对称加密</span>（速度快）。
                </p>
                <p class="story-text">
                    现代的 <span class="tech">TLS 1.3</span> 把握手压缩到 1-RTT，重连还能 0-RTT。即使有人偷偷录下了所有加密流量，将来服务器私钥泄露也解不出来——这叫 <span class="tech">前向保密</span>。
                </p>
                <div class="story-quote">📚 涉及知识：TLS、证书链、对称/非对称加密、前向保密、HMAC</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第4章</span>📦 把订单装进信封（HTTP 协议）</h3>
                <p class="story-text">
                    老王选好"麻辣烫"，点了"下单"。APP 把订单数据装进 <span class="tech">HTTP 请求</span>：方法是 POST，路径是 /api/order，body 里写着 {"food":"麻辣烫"}。
                </p>
                <p class="story-text">
                    早期的 <span class="tech">HTTP/1.1</span> 像单线服务员：一个请求等响应，再发下一个。用户头像、菜品图片、店铺信息都得排队。后来 <span class="tech">HTTP/2</span> 出来，把请求拆成"二进制帧"，所有请求并行处理（多路复用）。最新的 <span class="tech">HTTP/3</span> 直接抛弃 TCP，改用 <span class="tech">QUIC</span>（基于 UDP），彻底解决了 TCP 的队头阻塞问题。
                </p>
                <div class="story-quote">📚 涉及知识：HTTP/1.1/2/3、QUIC、多路复用、队头阻塞</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第5章</span>🚀 抄近路：CDN 边缘节点</h3>
                <p class="story-text">
                    老王点的是上海餐馆，APP 服务器在北京。但请求并没有直奔北京——而是先到了离老王最近的 <span class="tech">CDN</span> 节点（比如杭州的边缘机房）。
                </p>
                <p class="story-text">
                    CDN 想：<i>"图片、CSS 这些静态资源我有缓存，直接给老王。但订单是动态的，我得回源。"</i> CDN 节点就用一条已经建好的长连接（<span class="tech">Keep-Alive</span>）把请求转给北京的源站。这样老王的体验快得多。
                </p>
                <div class="story-quote">📚 涉及知识：CDN、Keep-Alive、缓存策略</div>
            </div>

            <div class="story-chapter warn">
                <h3><span class="ch-num">第6章</span>🛡️ 第一道关：API 网关</h3>
                <p class="story-text">
                    请求到达美团机房，第一个迎接它的是 <span class="tech">L4 负载均衡</span>（比如 LVS）：它只看 IP+端口，把请求闪电般转给后面的某台机器。这层快得吓人，每秒能处理百万包。
                </p>
                <p class="story-text">
                    然后是 <span class="tech">Nginx</span>（<span class="tech">L7 反向代理</span>），它能解析 HTTP，看到 URL 是 /api/order，就路由到"订单服务"集群；如果是 /api/restaurant，就路由到"店铺服务"。Nginx 还顺便把 HTTPS 的 SSL 解开（<span class="tech">SSL 终结</span>），后端就可以收到明文 HTTP，省点 CPU。
                </p>
                <p class="story-text">
                    紧接着是 <span class="tech">API 网关</span>：检查老王的 <span class="tech">JWT 令牌</span> 是不是有效（无状态认证，无需查数据库）、是不是触发了 <span class="tech">限流</span>（防止恶意刷单）、有没有触发 <span class="tech">熔断</span>（下游挂了就直接拒绝）。
                </p>
                <div class="story-quote">📚 涉及知识：L4/L7 负载均衡、反向代理、JWT、限流熔断</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第7章</span>⚖️ 选个伙计干活（负载均衡算法）</h3>
                <p class="story-text">
                    网关认证完毕，要把请求交给订单服务集群中的某台机器。集群有 100 台机器，怎么选？
                </p>
                <p class="story-text">
                    最简单的 <span class="tech">轮询</span>：第1个请求给机器1，第2个给机器2... 公平但忽略性能差异。<br>
                    更聪明的 <span class="tech">加权轮询</span>：性能好的机器分到更多请求。<br>
                    动态的 <span class="tech">最少连接</span>：哪台机器现在最闲就给谁。<br>
                    特殊场景的 <span class="tech">一致性哈希</span>：同一个用户的请求总到同一台（缓存命中率高）。
                </p>
                <div class="story-quote">📚 涉及知识：负载均衡 4 种算法、健康检查</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第8章</span>⚙️ 后端机器内部：从 accept() 到处理</h3>
                <p class="story-text">
                    请求终于到了订单服务的某台机器。这台机器内部上演着精密的舞蹈：
                </p>
                <p class="story-text">
                    操作系统内核维护着两个队列。新连接先进 <span class="tech">SYN 队列</span>，三次握手完成后转到 <span class="tech">Accept 队列</span>。应用程序调用 <span class="tech">accept()</span> 把连接拿出来。如果队列满了，新连接就被拒绝（<span class="tech">backlog</span> 参数控制队列大小）。
                </p>
                <p class="story-text">
                    Nginx 用多个 <span class="tech">Worker 进程</span>，每个 Worker 用 <span class="tech">事件循环</span>（基于 <span class="tech">epoll</span>）单线程处理几万个连接。Node.js 也是同样模型。如果是 Java 服务器，可能用 <span class="tech">线程池</span>，每个连接一个线程。
                </p>
                <p class="story-text">
                    现代 Linux 还提供 <span class="tech">SO_REUSEPORT</span>：多个进程绑定同一端口，内核自动分配连接，避免"惊群"问题。
                </p>
                <div class="story-quote">📚 涉及知识：accept 队列、epoll、事件循环、SO_REUSEPORT、惊群</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第9章</span>🧠 应用处理订单</h3>
                <p class="story-text">
                    订单服务接到请求后，开始执行业务逻辑：
                </p>
                <p class="story-text">
                    ① 检查 Redis 缓存里老王的"会员等级"（命中！1ms 返回）。<br>
                    ② 查 MySQL 看餐厅是否在营业（用了索引，5ms 返回）。<br>
                    ③ 调用"风控服务"：用 <span class="tech">gRPC</span>（基于 HTTP/2，比 REST 快）异步调用，传 Protobuf 序列化的二进制数据。<br>
                    ④ 调用"库存服务"扣减库存——这一步必须 <span class="tech">幂等</span>：万一网络抖动重试，也只能扣一次！订单服务传一个 <span class="tech">idempotency-key</span>，库存服务记下这个 key 已处理过。
                </p>
                <p class="story-text">
                    服务都设计成 <span class="tech">无状态</span>：会话不存在内存，全在 Redis。任何机器挂了，请求换台继续，无感知。
                </p>
                <div class="story-quote">📚 涉及知识：gRPC、幂等性、无状态架构、Redis 缓存、连接池</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第10章</span>📨 异步派发任务（消息队列）</h3>
                <p class="story-text">
                    订单创建成功！但还有很多事情要做：通知餐厅、推送骑手、发短信给老王、更新数据仓库... 如果都串行做，老王得等 10 秒。
                </p>
                <p class="story-text">
                    解决办法：发一条消息到 <span class="tech">Kafka</span>（<span class="tech">发布订阅</span> 模式）。多个消费者订阅这条消息：餐厅系统看到就发单，推送系统就给骑手 push，短信系统就发短信。订单服务立即返回，老王只等了 50ms。
                </p>
                <p class="story-text">
                    与此同时，老王的 APP 通过 <span class="tech">SSE</span> 长连接接收订单状态变化（"已派单"、"骑手已接"、"配送中"）。如果是司机端那种双向频繁交互，就用 <span class="tech">WebSocket</span>。
                </p>
                <div class="story-quote">📚 涉及知识：发布订阅、Kafka、SSE、WebSocket、异步处理</div>
            </div>

            <div class="story-chapter danger">
                <h3><span class="ch-num">第11章</span>⚠️ 隐藏的危险（安全风险）</h3>
                <p class="story-text">
                    一切看起来很美好，但黑客在虎视眈眈：
                </p>
                <p class="story-text">
                    🐛 黑客在评论里写 <span class="tech">&lt;script&gt;alert("xss")&lt;/script&gt;</span>，如果后端没转义，所有看到这条评论的用户都会执行恶意脚本——这是 <span class="tech">XSS</span>。<br>
                    🐛 黑客在登录框输入 <span class="tech">' OR '1'='1</span>，如果后端拼接 SQL 不做参数化，黑客就能绕过密码——这是 <span class="tech">SQL 注入</span>。<br>
                    🐛 黑客做个钓鱼网站，里面藏一个 &lt;img src="meituan.com/transfer?to=hacker"&gt;。老王登录过美团，浏览器自动带 cookie 发请求——这是 <span class="tech">CSRF</span>。<br>
                    🐛 黑客对登录接口暴力破解，每秒尝试 1000 个密码——需要 <span class="tech">限流</span> 防御。
                </p>
                <p class="story-text">
                    防御措施：所有 SQL 用参数化查询、所有输出 HTML 转义、Cookie 设置 <span class="tech">SameSite=Lax</span>、密码用 <span class="tech">bcrypt</span> 哈希存储、敏感操作要 <span class="tech">CSRF Token</span>、登录限流 + 验证码。
                </p>
                <div class="story-quote">📚 涉及知识：XSS、SQL注入、CSRF、OWASP Top 10</div>
            </div>

            <div class="story-chapter warn">
                <h3><span class="ch-num">第12章</span>🐧 内核才是真正的主角</h3>
                <p class="story-text">
                    这一切的背后，<span class="tech">Linux 内核</span> 默默扛起了所有重活。每个 TCP 连接占用 5-10KB 内存（4元组、状态机、序列号、缓冲区）。100 万连接就是 10GB 内存——这就是为什么从 C10K 到 C10M 这么难。
                </p>
                <p class="story-text">
                    高并发服务器还得调内核参数：<span class="tech">ulimit -n 65535</span>（防 fd 耗尽）、<span class="tech">tcp_tw_reuse=1</span>（复用 TIME_WAIT 端口）、<span class="tech">somaxconn</span>（accept 队列大小）。实时应用还得 <span class="tech">TCP_NODELAY=1</span> 关掉 Nagle 算法（默认会合并小包，增加 200ms 延迟）。
                </p>
                <p class="story-text">
                    传输大文件用 <span class="tech">sendfile()</span> 零拷贝，避免数据在内核态和用户态之间反复拷贝。这就是 Nginx、Kafka 高性能的秘密。
                </p>
                <div class="story-quote">📚 涉及知识：内核参数、零拷贝、TIME_WAIT、Nagle 算法</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第13章</span>✅ 老王终于吃上了麻辣烫</h3>
                <p class="story-text">
                    50 分钟后，骑手把麻辣烫送到老王手里。老王不知道的是：从他点击下单到看到"订单已创建"，只用了 200ms。这 200ms 里发生了：
                </p>
                <p class="story-text">
                    DNS 解析 → TCP 握手 → TLS 握手 → CDN 加速 → 多层负载均衡 → API 网关认证限流 → 后端事件循环处理 → Redis 缓存命中 → MySQL 索引查询 → gRPC 微服务调用 → 幂等扣减库存 → Kafka 异步派单 → SSE 推送状态。
                </p>
                <p class="story-text">
                    每一个环节背后，都是一代代工程师在"性能 vs 简单"、"可靠 vs 速度"、"灵活 vs 复杂"之间反复权衡的结果。
                </p>
            </div>

            <div class="story-summary">
                <h3>🎯 这个故事告诉我们什么？</h3>
                <p style="font-size:13px;line-height:1.9;color:var(--text)">
                    <strong>1. 后端不是单点，而是一条流水线</strong>：从 DNS 到数据库，每个环节都可能成为瓶颈。出问题时，分层定位才能快速找到。
                </p>
                <p style="font-size:13px;line-height:1.9;color:var(--text)">
                    <strong>2. 一切都是权衡</strong>：HTTP/1.1 简单但慢，HTTP/3 快但复杂；同步好懂但不能扩，异步高效但难调试。没有万能方案。
                </p>
                <p style="font-size:13px;line-height:1.9;color:var(--text)">
                    <strong>3. 内核默默扛着</strong>：你写的应用代码可能就 1000 行，但跑起来涉及内核数百万行的精密协作。理解内核是高级工程师的分水岭。
                </p>
                <p style="font-size:13px;line-height:1.9;color:var(--text)">
                    <strong>4. 安全是底线</strong>：哪怕只是一个评论框、一个登录页，背后都有无数双眼睛在窥伺。永远不要相信用户输入。
                </p>
                <p style="font-size:13px;line-height:1.9;color:var(--text)">
                    <strong>5. 用户感知的"快"</strong>，其实是工程师在每一层抠出来的毫秒。CDN、缓存、连接池、零拷贝、异步、批量... 每一个技巧都值得深究。
                </p>
            </div>

            <div style="margin-top:14px;padding:12px;background:rgba(0,229,255,0.05);border-radius:8px;text-align:center;font-size:12px;color:var(--text-dim)">
                💡 现在再回头看其他页签（架构图、时序图、决策树、清单），你会发现知识点都串起来了
            </div>
        </div>
    `;
};

// ==================== 1. 整体架构图 ====================
KnowledgeMap.overview = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:14px;color:var(--text-dim);font-size:13px">
                💡 一个完整的后端系统，从用户请求到数据库，涉及的所有层次：
            </p>
            <div class="arch-map">
                <div class="arch-tier" style="border-left-color:var(--pink)">
                    <div class="arch-tier-title">
                        <span>🌍 接入层 - 用户接触</span>
                        <span style="font-size:11px;color:var(--text-dim)">面向公网</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">DNS 解析</div>
                        <div class="arch-node">CDN 节点</div>
                        <div class="arch-node">防火墙/WAF</div>
                        <div class="arch-node">L4 LB (LVS/ELB)</div>
                    </div>
                </div>

                <div class="arch-tier" style="border-left-color:var(--blue)">
                    <div class="arch-tier-title">
                        <span>🔌 协议层 - 数据传输</span>
                        <span style="font-size:11px;color:var(--text-dim)">第3-4模块</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">TCP/UDP</div>
                        <div class="arch-node">TLS 1.3</div>
                        <div class="arch-node">HTTP/1.1</div>
                        <div class="arch-node">HTTP/2</div>
                        <div class="arch-node">HTTP/3 (QUIC)</div>
                        <div class="arch-node">WebSocket</div>
                        <div class="arch-node">gRPC</div>
                    </div>
                </div>

                <div class="arch-tier" style="border-left-color:var(--yellow)">
                    <div class="arch-tier-title">
                        <span>🔀 网关层 - 路由调度</span>
                        <span style="font-size:11px;color:var(--text-dim)">第6模块</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">Nginx (L7)</div>
                        <div class="arch-node">API Gateway</div>
                        <div class="arch-node">反向代理</div>
                        <div class="arch-node">负载均衡算法</div>
                        <div class="arch-node">SSL 终结</div>
                        <div class="arch-node">限流熔断</div>
                    </div>
                </div>

                <div class="arch-tier" style="border-left-color:var(--green)">
                    <div class="arch-tier-title">
                        <span>⚙️ 应用层 - 业务逻辑</span>
                        <span style="font-size:11px;color:var(--text-dim)">第5模块</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">单/多进程</div>
                        <div class="arch-node">事件循环</div>
                        <div class="arch-node">线程池</div>
                        <div class="arch-node">无状态服务</div>
                        <div class="arch-node">Sidecar (Istio)</div>
                        <div class="arch-node">JWT 认证</div>
                    </div>
                </div>

                <div class="arch-tier" style="border-left-color:var(--purple)">
                    <div class="arch-tier-title">
                        <span>📡 通信层 - 服务间交互</span>
                        <span style="font-size:11px;color:var(--text-dim)">第2模块</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">同步 RPC</div>
                        <div class="arch-node">异步消息队列</div>
                        <div class="arch-node">Pub/Sub</div>
                        <div class="arch-node">SSE 流</div>
                        <div class="arch-node">WebSocket 推送</div>
                    </div>
                </div>

                <div class="arch-tier" style="border-left-color:#f97316">
                    <div class="arch-tier-title">
                        <span>💾 存储层 - 数据持久化</span>
                        <span style="font-size:11px;color:var(--text-dim)">第7模块</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">MySQL/PostgreSQL</div>
                        <div class="arch-node">Redis 缓存</div>
                        <div class="arch-node">MongoDB</div>
                        <div class="arch-node">Elasticsearch</div>
                        <div class="arch-node">对象存储 S3</div>
                        <div class="arch-node">消息队列 Kafka</div>
                    </div>
                </div>

                <div class="arch-tier" style="border-left-color:var(--red)">
                    <div class="arch-tier-title">
                        <span>🐧 内核层 - 操作系统支撑</span>
                        <span style="font-size:11px;color:var(--text-dim)">第8模块</span>
                    </div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">epoll/kqueue</div>
                        <div class="arch-node">Socket 缓冲区</div>
                        <div class="arch-node">SO_REUSEPORT</div>
                        <div class="arch-node">TCP 端口</div>
                        <div class="arch-node">零拷贝</div>
                        <div class="arch-node">文件描述符</div>
                    </div>
                </div>
            </div>

            <div style="margin-top:20px;padding:12px;background:rgba(0,229,255,0.05);border-radius:6px;border-left:3px solid var(--blue);font-size:12px;line-height:1.7">
                <strong style="color:var(--blue)">💡 记忆口诀：</strong><br>
                <span style="color:var(--text-dim)">用户访问 → DNS找站 → CDN分发 → 网关路由 → 应用处理 → 服务通信 → 存储读写 → 内核支撑</span><br>
                每一层都有自己的"权衡"：性能 vs 灵活性、可靠性 vs 速度、扩展性 vs 简单性
            </div>
        </div>
    `;
};

// ==================== 2. 请求时序图 ====================
KnowledgeMap.journey = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:14px;color:var(--text-dim);font-size:13px">
                ⏱️ 浏览器输入 https://example.com 到看到页面，整个旅程发生了什么：
            </p>
            <div class="seq-diagram">
                <div class="seq-actors">
                    <div class="seq-actor">📱<br>浏览器</div>
                    <div class="seq-actor">🌐<br>DNS</div>
                    <div class="seq-actor">🏢<br>CDN</div>
                    <div class="seq-actor">🔀<br>负载均衡</div>
                    <div class="seq-actor">⚙️<br>应用</div>
                    <div class="seq-actor">💾<br>数据库</div>
                </div>

                <div class="seq-step">
                    <div class="seq-time">T+0ms</div>
                    <div class="seq-content">
                        浏览器 <span class="seq-arrow">→</span> DNS：查询 example.com 的 IP
                        <span class="seq-tag">DNS 缓存</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+30ms</div>
                    <div class="seq-content">
                        DNS <span class="seq-arrow">→</span> 浏览器：返回 IP 地址（递归查询完成）
                        <span class="seq-tag">UDP 53 端口</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+50ms</div>
                    <div class="seq-content">
                        浏览器 <span class="seq-arrow">→</span> CDN：TCP 三次握手 (1 RTT)
                        <span class="seq-tag">SYN/SYN-ACK/ACK</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+100ms</div>
                    <div class="seq-content">
                        浏览器 <span class="seq-arrow">↔</span> CDN：TLS 1.3 握手 (1 RTT)
                        <span class="seq-tag">证书验证</span>
                        <span class="seq-tag">密钥交换</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+150ms</div>
                    <div class="seq-content">
                        浏览器 <span class="seq-arrow">→</span> CDN：HTTP/2 GET /
                        <span class="seq-tag">头部压缩 HPACK</span>
                        <span class="seq-tag">多路复用</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+155ms</div>
                    <div class="seq-content">
                        CDN <span class="seq-arrow">→</span> 负载均衡：缓存未命中，回源
                        <span class="seq-tag">L4/L7</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+170ms</div>
                    <div class="seq-content">
                        负载均衡 <span class="seq-arrow">→</span> 应用：选择健康节点 (轮询/最少连接)
                        <span class="seq-tag">健康检查</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+175ms</div>
                    <div class="seq-content">
                        应用：检查 JWT 令牌、限流、解析请求
                        <span class="seq-tag">无状态</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+180ms</div>
                    <div class="seq-content">
                        应用 <span class="seq-arrow">→</span> 数据库：查询 SQL（连接池复用）
                        <span class="seq-tag">索引扫描</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+200ms</div>
                    <div class="seq-content">
                        数据库 <span class="seq-arrow">→</span> 应用：返回结果集
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+210ms</div>
                    <div class="seq-content">
                        应用：渲染 HTML / 序列化 JSON
                        <span class="seq-tag">压缩 gzip</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+250ms</div>
                    <div class="seq-content">
                        应用 <span class="seq-arrow">→</span> CDN：响应回流
                        <span class="seq-tag">写回缓存</span>
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+280ms</div>
                    <div class="seq-content">
                        CDN <span class="seq-arrow">→</span> 浏览器：HTTP/2 响应帧（边接收边渲染）
                    </div>
                </div>
                <div class="seq-step">
                    <div class="seq-time">T+350ms</div>
                    <div class="seq-content" style="color:var(--green)">
                        ✓ 浏览器：DOMContentLoaded（首屏可交互）
                    </div>
                </div>
            </div>

            <div style="margin-top:14px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;font-size:12px">
                <div style="padding:10px;background:rgba(0,229,255,0.05);border-radius:6px;border-left:3px solid var(--blue)">
                    <strong>🚀 优化点1：减少 RTT</strong><br>
                    <span style="color:var(--text-dim)">DNS 预解析、HTTP/3 0-RTT、TLS 1.3</span>
                </div>
                <div style="padding:10px;background:rgba(168,85,247,0.05);border-radius:6px;border-left:3px solid var(--purple)">
                    <strong>📦 优化点2：减少传输量</strong><br>
                    <span style="color:var(--text-dim)">gzip/Brotli、HPACK、CDN 缓存、图片懒加载</span>
                </div>
                <div style="padding:10px;background:rgba(34,197,94,0.05);border-radius:6px;border-left:3px solid var(--green)">
                    <strong>⚡ 优化点3：减少处理时间</strong><br>
                    <span style="color:var(--text-dim)">索引、连接池、缓存、异步处理</span>
                </div>
            </div>
        </div>
    `;
};

// ==================== 3. 分层对照表 ====================
KnowledgeMap.layers = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:14px;color:var(--text-dim);font-size:13px">
                📚 一张表看懂 OSI 7 层、TCP/IP 4 层与每层涉及的知识点：
            </p>
            <div class="layer-compare">
                <div class="layer-row header">
                    <div>OSI 层</div>
                    <div>TCP/IP</div>
                    <div>主要协议/技术</div>
                    <div>常见问题/工具</div>
                </div>
                <div class="layer-row">
                    <div class="layer-name">7 应用层</div>
                    <div class="layer-l4">应用层</div>
                    <div>HTTP/1.1, HTTP/2, HTTP/3, WebSocket, gRPC, DNS, FTP, SMTP, SSH</div>
                    <div>队头阻塞、API 设计、JWT、CORS</div>
                </div>
                <div class="layer-row">
                    <div class="layer-name">6 表示层</div>
                    <div class="layer-l4">应用层</div>
                    <div>TLS/SSL, 加密、压缩、序列化(JSON/Protobuf)</div>
                    <div>证书过期、握手延迟、PFS</div>
                </div>
                <div class="layer-row">
                    <div class="layer-name">5 会话层</div>
                    <div class="layer-l4">应用层</div>
                    <div>会话管理、Session、Cookie</div>
                    <div>会话粘性、CSRF</div>
                </div>
                <div class="layer-row">
                    <div class="layer-name">4 传输层</div>
                    <div class="layer-l4">传输层</div>
                    <div>TCP, UDP, QUIC, 端口</div>
                    <div>三次握手、流控、拥塞控制、TIME_WAIT、端口耗尽</div>
                </div>
                <div class="layer-row">
                    <div class="layer-name">3 网络层</div>
                    <div class="layer-l4">网络层</div>
                    <div>IP(IPv4/IPv6), ICMP, 路由</div>
                    <div>NAT、TTL、ping/traceroute</div>
                </div>
                <div class="layer-row">
                    <div class="layer-name">2 数据链路层</div>
                    <div class="layer-l4">链路层</div>
                    <div>Ethernet, ARP, MAC, VLAN</div>
                    <div>广播风暴、MTU</div>
                </div>
                <div class="layer-row">
                    <div class="layer-name">1 物理层</div>
                    <div class="layer-l4">链路层</div>
                    <div>电信号、光纤、无线电、网卡</div>
                    <div>布线、信号衰减</div>
                </div>
            </div>

            <p style="margin:20px 0 10px;color:var(--text-dim);font-size:13px">
                🔧 不同代理的工作层次（决定能做什么）：
            </p>
            <table class="kg-table">
                <tr>
                    <th>类型</th>
                    <th>工作层</th>
                    <th>能看到</th>
                    <th>典型产品</th>
                    <th>性能</th>
                    <th>适用场景</th>
                </tr>
                <tr>
                    <td>L4 负载均衡</td>
                    <td class="layer-l4">L4</td>
                    <td>IP + 端口</td>
                    <td>LVS, F5, AWS NLB</td>
                    <td class="good">⚡⚡⚡ 极快</td>
                    <td>高 QPS、TCP 透传</td>
                </tr>
                <tr>
                    <td>L7 反向代理</td>
                    <td class="layer-l4">L7</td>
                    <td>URL + Header + Body</td>
                    <td>Nginx, HAProxy, Envoy</td>
                    <td class="neutral">⚡⚡ 中等</td>
                    <td>路由规则、SSL 终结</td>
                </tr>
                <tr>
                    <td>API 网关</td>
                    <td class="layer-l4">L7</td>
                    <td>完整请求语义</td>
                    <td>Kong, APISIX, Spring Cloud Gateway</td>
                    <td class="bad">⚡ 较慢</td>
                    <td>认证鉴权、限流、路由</td>
                </tr>
                <tr>
                    <td>Service Mesh</td>
                    <td class="layer-l4">L4+L7</td>
                    <td>服务间所有流量</td>
                    <td>Istio Envoy, Linkerd</td>
                    <td class="neutral">⚡⚡ 中等</td>
                    <td>微服务治理</td>
                </tr>
            </table>

            <p style="margin:20px 0 10px;color:var(--text-dim);font-size:13px">
                🌟 通信模式速查：
            </p>
            <table class="kg-table">
                <tr>
                    <th>模式</th>
                    <th>方向</th>
                    <th>实时性</th>
                    <th>资源消耗</th>
                    <th>典型协议</th>
                    <th>用例</th>
                </tr>
                <tr>
                    <td>请求-响应</td>
                    <td>双向（同步）</td>
                    <td class="bad">差</td>
                    <td class="good">低</td>
                    <td>HTTP, RPC, SQL</td>
                    <td>REST API, 数据查询</td>
                </tr>
                <tr>
                    <td>轮询</td>
                    <td>客户端拉取</td>
                    <td class="bad">差</td>
                    <td class="bad">高（浪费）</td>
                    <td>HTTP</td>
                    <td>兼容性优先</td>
                </tr>
                <tr>
                    <td>长轮询</td>
                    <td>客户端拉取</td>
                    <td class="neutral">中</td>
                    <td class="neutral">中</td>
                    <td>HTTP</td>
                    <td>消息通知（旧）</td>
                </tr>
                <tr>
                    <td>SSE</td>
                    <td>服务端推送（单向）</td>
                    <td class="good">好</td>
                    <td class="good">低</td>
                    <td>HTTP</td>
                    <td>ChatGPT 流式输出、行情</td>
                </tr>
                <tr>
                    <td>WebSocket</td>
                    <td>全双工</td>
                    <td class="good">极好</td>
                    <td class="neutral">中</td>
                    <td>WebSocket</td>
                    <td>聊天、协作</td>
                </tr>
                <tr>
                    <td>Pub/Sub</td>
                    <td>多对多</td>
                    <td class="good">好</td>
                    <td class="neutral">中</td>
                    <td>Kafka, RabbitMQ</td>
                    <td>事件驱动、解耦</td>
                </tr>
                <tr>
                    <td>gRPC 流</td>
                    <td>四种模式</td>
                    <td class="good">好</td>
                    <td class="good">低</td>
                    <td>HTTP/2</td>
                    <td>微服务间高频通信</td>
                </tr>
            </table>
        </div>
    `;
};

// ==================== 4. 选型决策树 ====================
KnowledgeMap.decision = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:14px;color:var(--text-dim);font-size:13px">
                🧭 实战中的关键决策树（按问题类型分类）：
            </p>

            <h3 style="color:var(--blue);font-size:14px;margin:14px 0 8px">📡 通信方式选择</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 通信方向？</div>
                <div class="tree-node a indent">客户端→服务端：用 REST/RPC（请求-响应）</div>
                <div class="tree-node a indent">服务端→客户端单向：用 <strong>SSE</strong>（轻量）</div>
                <div class="tree-node a indent">双向实时：用 <strong>WebSocket</strong></div>
                <div class="tree-node a indent">多对多解耦：用 <strong>Pub/Sub (Kafka)</strong></div>
                <div class="tree-node q">Q: 微服务内部调用？</div>
                <div class="tree-node a indent">高性能、强类型：<strong>gRPC</strong></div>
                <div class="tree-node a indent">已有 REST 生态：<strong>HTTP/2 + JSON</strong></div>
                <div class="tree-node a indent">异步解耦：<strong>消息队列</strong></div>
            </div>

            <h3 style="color:var(--green);font-size:14px;margin:14px 0 8px">🔌 协议选择</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 是否需要可靠传输？</div>
                <div class="tree-node a indent">是 → TCP（HTTP, gRPC, WebSocket）</div>
                <div class="tree-node a indent2">现代选 <strong>HTTP/2</strong>（多路复用）或 <strong>HTTP/3</strong>（解决队头阻塞）</div>
                <div class="tree-node a indent">否 → UDP（视频直播、游戏、DNS）</div>
                <div class="tree-node a indent2">需要可靠 + 性能：<strong>QUIC（基于UDP但可靠）</strong></div>
                <div class="tree-node q">Q: TLS 版本？</div>
                <div class="tree-node a indent">无脑选 TLS 1.3（1-RTT、强制 PFS、移除不安全套件）</div>
                <div class="tree-node a indent">兼容性场景：保留 TLS 1.2</div>
            </div>

            <h3 style="color:var(--purple);font-size:14px;margin:14px 0 8px">⚖️ 负载均衡算法</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 服务器配置一致？</div>
                <div class="tree-node a indent">是 → <strong>轮询</strong>（最简单）</div>
                <div class="tree-node a indent">否 → <strong>加权轮询</strong>（按配置分权重）</div>
                <div class="tree-node q">Q: 是长连接服务？</div>
                <div class="tree-node a indent">是 → <strong>最少连接</strong>（动态感知）</div>
                <div class="tree-node q">Q: 需要会话粘性/缓存命中？</div>
                <div class="tree-node a indent">是 → <strong>一致性哈希</strong>（同用户去同节点）</div>
            </div>

            <h3 style="color:var(--yellow);font-size:14px;margin:14px 0 8px">🏗️ 架构选择</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 服务是否有状态？</div>
                <div class="tree-node a indent">优先选无状态：<strong>会话存 Redis</strong>，应用本身无状态</div>
                <div class="tree-node a indent2">优势：水平扩展容易、故障恢复快</div>
                <div class="tree-node a indent">必须有状态：<strong>会话粘性 + 主备</strong></div>
                <div class="tree-node q">Q: 后端 I/O 密集还是 CPU 密集？</div>
                <div class="tree-node a indent">I/O 密集：<strong>事件循环（Node.js）+ 异步</strong></div>
                <div class="tree-node a indent">CPU 密集：<strong>多进程（Nginx 模型）</strong></div>
                <div class="tree-node a indent">混合：<strong>多进程 + 每进程事件循环</strong>（Nginx 已是）</div>
            </div>

            <h3 style="color:var(--pink);font-size:14px;margin:14px 0 8px">🔒 安全决策</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 用户认证方案？</div>
                <div class="tree-node a indent">需要立即登出：<strong>Session + Redis</strong></div>
                <div class="tree-node a indent">分布式微服务、SSO：<strong>JWT</strong>（注意刷新机制）</div>
                <div class="tree-node a indent">第三方登录：<strong>OAuth 2.0</strong></div>
                <div class="tree-node q">Q: 防御措施 Top 3？</div>
                <div class="tree-node a indent">所有 SQL 用 <strong>参数化查询</strong>（防注入）</div>
                <div class="tree-node a indent">所有输出 <strong>HTML 转义</strong>（防 XSS）</div>
                <div class="tree-node a indent">Cookie 设置 <strong>SameSite=Lax</strong>（防 CSRF）</div>
            </div>

            <h3 style="color:#f97316;font-size:14px;margin:14px 0 8px">🚀 性能优化</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 慢在哪？</div>
                <div class="tree-node a indent">网络慢：<strong>CDN + HTTP/2 + Keep-Alive</strong></div>
                <div class="tree-node a indent">数据库慢：<strong>索引 + 缓存 + 读写分离</strong></div>
                <div class="tree-node a indent">应用慢：<strong>异步 + 连接池 + 火焰图分析</strong></div>
                <div class="tree-node a indent">内核慢：<strong>调大 backlog/buffer、SO_REUSEPORT</strong></div>
            </div>
        </div>
    `;
};

// ==================== 5. 实战清单 ====================
KnowledgeMap.practice = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:14px;color:var(--text-dim);font-size:13px">
                💼 实战检查清单：项目落地时必须确认的项目（看完能直接用！）
            </p>
            <div class="checklist-grid">
                <div class="checklist-card">
                    <h3>🌐 网络与协议</h3>
                    <ul>
                        <li>启用 HTTP/2 或 HTTP/3 减少延迟</li>
                        <li>开启 TLS 1.3 + 强加密套件</li>
                        <li>配置 HSTS 强制 HTTPS</li>
                        <li>使用 CDN 加速静态资源</li>
                        <li>开启 gzip/Brotli 压缩</li>
                        <li>设置合理的缓存头 (Cache-Control)</li>
                        <li>WebSocket 路径在 Nginx 配置 Upgrade 头</li>
                        <li>调整 keepalive_timeout（默认 65s 通常够）</li>
                    </ul>
                </div>

                <div class="checklist-card">
                    <h3>🔀 网关与负载均衡</h3>
                    <ul>
                        <li>配置健康检查（HTTP 200 才路由）</li>
                        <li>设置合理的 timeout（连接/读/写）</li>
                        <li>开启限流（漏桶/令牌桶）</li>
                        <li>实现熔断（Circuit Breaker）</li>
                        <li>启用 access_log 用于排查</li>
                        <li>WebSocket 设置长 read_timeout (3600s)</li>
                        <li>多 worker 进程 + SO_REUSEPORT</li>
                        <li>SSL 终结放在网关</li>
                    </ul>
                </div>

                <div class="checklist-card">
                    <h3>⚙️ 应用层</h3>
                    <ul>
                        <li>API 设计遵循 RESTful 或 gRPC 规范</li>
                        <li>所有写操作支持幂等（idempotency-key）</li>
                        <li>使用 JWT 时要考虑撤销机制（黑名单）</li>
                        <li>使用连接池（DB、Redis、HTTP Client）</li>
                        <li>异步处理慢操作（消息队列）</li>
                        <li>配置 graceful shutdown</li>
                        <li>统一错误处理 + 友好错误信息</li>
                        <li>请求链路追踪（traceId）</li>
                    </ul>
                </div>

                <div class="checklist-card">
                    <h3>💾 数据存储</h3>
                    <ul>
                        <li>慢查询监控 + 自动告警</li>
                        <li>所有 SQL 使用参数化查询</li>
                        <li>大表 COUNT(*) 用缓存或估算</li>
                        <li>主从复制 + 读写分离</li>
                        <li>合理使用索引（不要太多）</li>
                        <li>使用 Redis 缓存热点数据</li>
                        <li>定期备份 + 演练恢复</li>
                        <li>数据库连接超时和重试策略</li>
                    </ul>
                </div>

                <div class="checklist-card warn">
                    <h3>⚠️ 安全（绝不可忽略）</h3>
                    <ul>
                        <li>SQL 注入：100% 使用预处理语句</li>
                        <li>XSS：输出 HTML 转义、CSP 头</li>
                        <li>CSRF：Cookie SameSite=Lax / CSRF Token</li>
                        <li>密码：bcrypt/Argon2 哈希，绝不明文</li>
                        <li>API 限流防暴力破解</li>
                        <li>敏感数据加密存储</li>
                        <li>定期更新依赖（log4j 教训）</li>
                        <li>日志不打敏感信息（密码/token）</li>
                    </ul>
                </div>

                <div class="checklist-card warn">
                    <h3>⚠️ 内核调优（高并发）</h3>
                    <ul>
                        <li>ulimit -n 65535+（避免 fd 耗尽）</li>
                        <li>net.ipv4.tcp_tw_reuse=1（TIME_WAIT 复用）</li>
                        <li>net.ipv4.ip_local_port_range 调大</li>
                        <li>net.core.somaxconn 调大（accept 队列）</li>
                        <li>实时应用 TCP_NODELAY=1（关 Nagle）</li>
                        <li>大文件传输用 sendfile（零拷贝）</li>
                        <li>使用 SO_REUSEPORT 多进程绑定同端口</li>
                        <li>开启 BBR 拥塞控制（高带宽场景）</li>
                    </ul>
                </div>

                <div class="checklist-card">
                    <h3>📊 可观测性</h3>
                    <ul>
                        <li>结构化日志 (JSON 格式)</li>
                        <li>统一日志收集 (ELK/Loki)</li>
                        <li>指标监控 (Prometheus + Grafana)</li>
                        <li>分布式追踪 (Jaeger/Zipkin)</li>
                        <li>关键 SLI：延迟、错误率、吞吐量</li>
                        <li>告警分级 (P0-P3)</li>
                        <li>请求 ID 贯穿全链路</li>
                        <li>关键操作审计日志</li>
                    </ul>
                </div>

                <div class="checklist-card">
                    <h3>🧪 部署运维</h3>
                    <ul>
                        <li>容器化部署（Docker/K8s）</li>
                        <li>蓝绿/金丝雀发布</li>
                        <li>自动化 CI/CD</li>
                        <li>配置中心（不硬编码）</li>
                        <li>密钥管理（Vault/KMS）</li>
                        <li>水平扩展能力（无状态）</li>
                        <li>容量规划 + 压测</li>
                        <li>故障演练（混沌工程）</li>
                    </ul>
                </div>
            </div>

            <div style="margin-top:20px;padding:14px;background:linear-gradient(135deg,rgba(0,229,255,0.1),rgba(168,85,247,0.1));border-radius:8px;border:1px solid var(--blue)">
                <div style="font-weight:bold;color:var(--blue);margin-bottom:8px">🎯 三大记忆法则：</div>
                <div style="font-size:13px;line-height:1.8;color:var(--text)">
                    <strong>① 一切皆权衡</strong>：性能 ↔ 简单、可靠 ↔ 速度、灵活 ↔ 复杂。没有银弹，只有取舍。<br>
                    <strong>② 分层是关键</strong>：理解每层职责，问题排查就能精准定位。从应用层往下查。<br>
                    <strong>③ 演进而非革命</strong>：HTTP/1.1→2→3、TLS 1.2→1.3、单进程→多进程→Sidecar。每一步都解决前一步的痛点。
                </div>
            </div>
        </div>
    `;
};

// 渲染指定 tab
KnowledgeMap.render = function(tab) {
    const fn = KnowledgeMap[tab];
    if (!fn) return '<div style="padding:40px;text-align:center;color:var(--text-dim)">未知页签</div>';
    return fn();
};

if (typeof window !== 'undefined') window.KnowledgeMap = KnowledgeMap;


// ==================== 关键词词典 ====================
KnowledgeMap.glossary = {
    // 网络基础
    'DNS': { name: 'DNS', desc: '域名系统（Domain Name System），把域名翻译成 IP 地址。比如 google.com → 142.250.66.46。', detail: '查询过程：本机缓存 → hosts 文件 → 本地 DNS（运营商）→ 根 DNS → TLD DNS → 权威 DNS。使用 UDP 53 端口（快且无连接，丢了重发即可）。', usage: '调试：dig / nslookup' },
    'DNS缓存': { name: 'DNS 缓存', desc: '在客户端、本地 DNS 服务器各级缓存查询结果，避免每次都做完整递归查询。', detail: 'TTL 决定缓存时长。TTL 短→更新快但请求多；TTL 长→缓存效率高但变更慢。' },
    'CDN': { name: 'CDN（内容分发网络）', desc: '在全球部署的边缘服务器，把静态资源缓存到离用户最近的节点，减少访问延迟。', detail: '工作原理：用户访问域名 → DNS 解析到最近的 CDN 节点 → 节点查缓存 → 命中直接返回，未命中则回源拉取。', usage: '阿里云 CDN、Cloudflare、Akamai' },
    'IP地址': { name: 'IP 地址', desc: '网络中设备的唯一标识。IPv4 是 32 位（如 192.168.1.1），IPv6 是 128 位。' },
    
    // 协议
    'TCP': { name: 'TCP（传输控制协议）', desc: '可靠、有序、面向连接的传输层协议。', detail: '保证数据按发送顺序到达且不丢失。需要三次握手建立连接，四次挥手关闭。流量控制（滑动窗口）防止淹没接收方，拥塞控制（慢启动+拥塞避免）防止网络过载。', usage: 'HTTP、SSH、邮件等大多数应用层协议都基于 TCP' },
    'UDP': { name: 'UDP（用户数据报协议）', desc: '无连接、不可靠传输。头部仅 8 字节，速度快但不保证送达。', detail: '适合：丢一两个包不影响的场景。', usage: 'DNS、视频直播、在线游戏、QUIC' },
    'QUIC': { name: 'QUIC', desc: '基于 UDP 实现的"可靠传输+加密"协议，是 HTTP/3 的底层。', detail: '解决 TCP 队头阻塞、减少握手 RTT、支持连接迁移（手机切 WiFi 不断开）。', usage: 'Google、CloudFlare、HTTP/3 默认协议' },
    '三次握手': { name: 'TCP 三次握手', desc: '建立 TCP 连接的过程：SYN → SYN-ACK → ACK。', detail: '目的：双方确认对方的发送和接收能力，并交换初始序列号。' },
    '四次挥手': { name: 'TCP 四次挥手', desc: '关闭 TCP 连接的过程：FIN → ACK → FIN → ACK。', detail: '为什么是 4 次？因为收到 FIN 后可能还有数据要发，所以先 ACK，等数据发完再 FIN。' },
    '连接四元组': { name: '连接四元组', desc: '(源IP, 源端口, 目的IP, 目的端口) 唯一标识一个 TCP 连接。', detail: '内核通过哈希这四元组找到对应的 sock 结构。' },
    '队头阻塞': { name: '队头阻塞 (HOL Blocking)', desc: '前面的请求/包阻塞了后面的请求/包。', detail: 'HTTP/1.1 应用层队头阻塞（一个慢请求阻塞后续）；TCP 传输层队头阻塞（一个丢包阻塞后续 segment）；HTTP/2 解决了应用层但 TCP 层仍存在；HTTP/3（QUIC）彻底解决。' },
    'Keep-Alive': { name: 'HTTP Keep-Alive', desc: '复用同一个 TCP 连接发多个 HTTP 请求，避免每次都握手。', detail: 'Header: Connection: keep-alive。HTTP/1.1 默认开启。', usage: 'Nginx 配置 keepalive_timeout' },
    
    // HTTP 系列
    'HTTP/1.1': { name: 'HTTP/1.1', desc: '基于文本的应用层协议。支持持久连接（Keep-Alive），但同一连接上请求只能串行处理。' },
    'HTTP/2': { name: 'HTTP/2', desc: '二进制分帧协议。同一 TCP 连接上多请求并行（多路复用），头部压缩（HPACK），服务器推送。' },
    'HTTP/3': { name: 'HTTP/3', desc: '基于 QUIC（UDP）的最新 HTTP 版本。解决 TCP 队头阻塞，1-RTT 握手，支持连接迁移。' },
    '多路复用': { name: '多路复用 (Multiplexing)', desc: '多个数据流共享同一个连接。', detail: 'HTTP/2 在同一 TCP 上跑多个流；QUIC 在 UDP 上跑多个独立流。反向是连接池（多个请求复用一组连接）。' },
    
    // TLS 安全
    'TLS': { name: 'TLS（传输层安全）', desc: '为应用层提供加密、身份认证、完整性保护。', detail: 'TLS 1.2 握手 2-RTT，TLS 1.3 简化为 1-RTT 甚至 0-RTT（重连）。基于"非对称加密交换密钥 + 对称加密传数据"的混合方案。' },
    'TLS 1.3': { name: 'TLS 1.3', desc: '2018 年定稿。1-RTT 握手、强制前向保密、移除不安全套件（RC4、MD5 等）。' },
    'TLS握手': { name: 'TLS 握手', desc: '客户端和服务端协商加密参数、验证身份、生成会话密钥的过程。', detail: '步骤：ClientHello → ServerHello+Cert → KeyExchange → Finished。' },
    '数字证书': { name: '数字证书', desc: 'CA 签发的身份证明，包含公钥和签名。', detail: '验证流程：服务端发送证书链 → 客户端用根 CA 公钥验签 → 检查域名 → 检查有效期 → 检查吊销状态。' },
    '证书链': { name: '证书链', desc: '从域名证书向上追溯到根 CA 的链条。', detail: '示例：example.com 证书 ← Let\'s Encrypt 中间 CA ← ISRG 根 CA（操作系统/浏览器内置）。' },
    '对称加密': { name: '对称加密', desc: '加解密使用同一密钥，速度极快（GB/s 级）。', detail: '常见算法：AES-256-GCM、ChaCha20-Poly1305。', usage: 'TLS 数据传输阶段' },
    '非对称加密': { name: '非对称加密', desc: '公钥加密、私钥解密。解决密钥分发问题，但速度慢（MB/s 级）。', detail: '常见算法：RSA-2048、ECDSA、Ed25519。', usage: 'TLS 握手阶段交换密钥、数字签名' },
    '前向保密': { name: '前向保密 (PFS)', desc: '即使将来私钥泄露，历史通信仍安全。', detail: '通过每次会话生成临时密钥实现（DHE/ECDHE）。TLS 1.3 强制要求。' },
    'HMAC': { name: 'HMAC', desc: '带密钥的哈希消息认证码，用于消息完整性验证。', detail: 'HMAC-SHA256(消息, 密钥) → 摘要。接收方用相同密钥重算，对比结果。' },
    'bcrypt': { name: 'bcrypt', desc: '专门用于密码哈希的算法。', detail: '故意慢（每次需要 100ms+），让暴力破解代价极高。还内置盐（salt）防彩虹表攻击。', usage: '存储用户密码（绝不能用 MD5/SHA-256 直接哈希密码！）' },
    
    // 通信模式
    'SSE': { name: 'SSE（服务器推送事件）', desc: '基于 HTTP 的单向推送：服务端持续向客户端发送事件流。', detail: 'Content-Type: text/event-stream。比 WebSocket 简单、自带断线重连、对代理友好。', usage: 'ChatGPT 流式输出、股票行情、消息通知' },
    'WebSocket': { name: 'WebSocket', desc: '全双工通信协议。', detail: '通过 HTTP Upgrade 握手升级，之后双方可任意发送数据。', usage: '聊天、协作工具、在线游戏' },
    '发布订阅': { name: '发布订阅 (Pub/Sub)', desc: '通过消息代理解耦发布者和订阅者。', detail: '发布者把消息发到 topic，订阅者订阅 topic 接收消息。一对多通信，支持持久化。', usage: 'Kafka、RabbitMQ、Redis Pub/Sub' },
    'Kafka': { name: 'Kafka', desc: '分布式消息队列/流处理平台。', detail: '高吞吐（百万 TPS）、持久化、支持回放。基于 Topic + Partition + Consumer Group。', usage: '日志收集、事件驱动架构、流处理' },
    '异步处理': { name: '异步处理', desc: '请求接收后立即返回，实际处理在后台进行。', detail: '通过消息队列实现。优点：响应快、解耦、可扩展。', usage: '发送邮件、生成报表、批量处理' },
    'gRPC': { name: 'gRPC', desc: 'Google 开源的高性能 RPC 框架，基于 HTTP/2 + Protobuf。', detail: '4 种调用模式：Unary（一元）、Server Streaming、Client Streaming、Bidirectional。', usage: '微服务内部高频通信' },
    
    // 网关与负载均衡
    'L4 负载均衡': { name: 'L4 负载均衡', desc: '基于 IP+端口转发 TCP/UDP 包，不解析应用层数据。', detail: '速度极快（每秒百万包），但只能做简单转发。', usage: 'LVS、F5、AWS NLB' },
    'L7 反向代理': { name: 'L7 反向代理', desc: '解析 HTTP，可基于 URL/Header/Body 做路由决策。', detail: '能力强但开销大。', usage: 'Nginx、HAProxy、Envoy' },
    'Nginx': { name: 'Nginx', desc: '高性能 Web 服务器和反向代理。', detail: '基于 epoll 事件驱动模型，多 Worker 进程，单 Worker 处理几万连接。' },
    'API 网关': { name: 'API 网关', desc: '统一入口，处理认证、限流、熔断、路由、协议转换等横切关注点。', usage: 'Kong、APISIX、Spring Cloud Gateway' },
    'SSL 终结': { name: 'SSL 终结 (Termination)', desc: '在网关解密 HTTPS，后端用明文 HTTP 通信。', detail: '后端节省 TLS 计算开销，但内网必须可信。' },
    '限流': { name: '限流 (Rate Limiting)', desc: '限制单位时间内的请求数量，防止过载。', detail: '常见算法：固定窗口、滑动窗口、令牌桶、漏桶。', usage: 'Nginx limit_req、Redis 实现' },
    '熔断': { name: '熔断 (Circuit Breaker)', desc: '当下游服务故障率高时，直接拒绝请求，避免雪崩。', detail: '三种状态：Closed（正常）、Open（熔断）、Half-Open（半开探测）。', usage: 'Hystrix、Sentinel、Resilience4j' },
    
    // 负载均衡算法
    '轮询': { name: '轮询 (Round Robin)', desc: '依次将请求分配给每台服务器。', detail: '简单公平，但忽略服务器性能差异。' },
    '加权轮询': { name: '加权轮询', desc: '按权重分配请求，性能强的机器分到更多。' },
    '最少连接': { name: '最少连接', desc: '动态选择当前连接数最少的服务器。', usage: '长连接服务（WebSocket、数据库代理）' },
    '一致性哈希': { name: '一致性哈希', desc: '根据请求特征（如用户ID）哈希，同一用户总到同一服务器。', usage: '会话保持、缓存命中率优化' },
    
    // 应用架构
    '无状态': { name: '无状态架构', desc: '应用本身不保留会话信息，会话存外部（如 Redis）。', detail: '优势：易水平扩展、易故障恢复、负载均衡简单。' },
    '事件循环': { name: '事件循环 (Event Loop)', desc: '单线程 + 非阻塞 I/O。一个线程在循环里处理所有 I/O 事件。', detail: '基于 epoll/kqueue。', usage: 'Node.js、Redis、Nginx Worker' },
    'Worker 进程': { name: 'Worker 进程', desc: 'Master 进程派生的工作进程，负责实际处理请求。', usage: 'Nginx 模式：1 个 Master + N 个 Worker（N = CPU 核心数）' },
    '线程池': { name: '线程池', desc: '预先创建一组线程，请求来了从池中取一个处理，完成后归还。', detail: '避免频繁创建/销毁线程的开销。' },
    '幂等': { name: '幂等性', desc: '同一请求执行 N 次的结果与 1 次相同。', detail: 'GET/PUT/DELETE 通常是幂等的，POST 不是。重试场景必须考虑幂等。' },
    'idempotency-key': { name: 'idempotency-key', desc: '客户端为请求生成的唯一 key，服务端用它去重。', detail: '常用于支付、下单等关键操作的重试。' },
    '幂等性': { name: '幂等性', desc: '同一请求执行 N 次的结果与 1 次相同。', detail: 'GET/PUT/DELETE 通常是幂等的，POST 不是。' },
    'JWT': { name: 'JWT（JSON Web Token）', desc: '无状态身份令牌，由 Header.Payload.Signature 组成。', detail: '优点：无需服务端存储；缺点：无法主动撤销、Payload 不加密。' },
    'JWT 令牌': { name: 'JWT 令牌', desc: '同 JWT。无状态认证令牌。' },
    'Sidecar': { name: 'Sidecar 模式', desc: '主应用旁边运行一个辅助容器/进程，处理日志、监控、安全等横切关注点。', detail: '主应用专注业务逻辑，Sidecar 处理基础设施。', usage: 'Istio Envoy、Linkerd、Dapr' },
    
    // 系统/内核
    'Socket': { name: 'Socket', desc: '网络通信的端点，本质是一个文件描述符。', detail: '内核维护连接状态：四元组、序列号、缓冲区等。' },
    'epoll': { name: 'epoll', desc: 'Linux 高性能事件通知机制。', detail: 'select/poll 是 O(n)（要扫描全部 fd），epoll 是 O(1)（只返回就绪的 fd）。', usage: 'Nginx、Redis、Node.js' },
    'SYN 队列': { name: 'SYN 队列', desc: '内核为半连接（已收 SYN 但未完成握手）维护的队列。', detail: '太满会被丢弃。SYN 洪水攻击就是塞满这个队列。' },
    'Accept 队列': { name: 'Accept 队列', desc: '内核为已完成三次握手的连接维护的队列。', detail: '应用调用 accept() 从队列取出。满了新连接会被拒绝。' },
    'accept()': { name: 'accept()', desc: '系统调用，从 Accept 队列取出已建立的连接。' },
    'backlog': { name: 'backlog', desc: 'listen() 时设置的 Accept 队列大小。', detail: '内核参数 net.core.somaxconn 也限制了实际值。' },
    'SO_REUSEPORT': { name: 'SO_REUSEPORT', desc: '允许多个进程绑定同一端口，内核负责按四元组哈希分配连接。', detail: 'Linux 3.9+，避免传统 accept 惊群问题。', usage: 'Nginx 1.9.1+ 默认开启' },
    '惊群': { name: '惊群效应', desc: '多个进程/线程同时阻塞在一个事件上，事件触发时全部被唤醒，但只有一个能成功处理。', detail: '现代解决方案：SO_REUSEPORT、内核 accept_mutex。' },
    'TIME_WAIT': { name: 'TIME_WAIT 状态', desc: '主动关闭方在四次挥手后进入的状态，等待 2×MSL（默认 60s）后释放。', detail: '高并发短连接会累积大量 TIME_WAIT，可能耗尽端口。' },
    'ulimit -n 65535': { name: 'ulimit -n', desc: '单个进程最大文件描述符数。', detail: '默认 1024，高并发服务必须调大。' },
    'tcp_tw_reuse=1': { name: 'tcp_tw_reuse', desc: '内核参数，允许复用 TIME_WAIT 状态的端口。', detail: '解决端口耗尽问题。' },
    'somaxconn': { name: 'somaxconn', desc: '内核参数，Accept 队列的最大长度。' },
    'TCP_NODELAY=1': { name: 'TCP_NODELAY', desc: '关闭 Nagle 算法，让小包立即发送。', detail: 'Nagle 算法默认会合并小包以节省带宽，但会增加 200ms 延迟。', usage: 'SSH、实时游戏、远程桌面必须关闭' },
    'sendfile()': { name: 'sendfile()', desc: '零拷贝系统调用，让数据直接从磁盘到网卡，不经过用户空间。', detail: '传统读写需要 4 次拷贝，sendfile 只需 2 次。', usage: 'Nginx 静态文件、Kafka' },
    'sendfile': { name: 'sendfile()', desc: '零拷贝系统调用。' },
    '零拷贝': { name: '零拷贝', desc: '避免数据在内核态和用户态之间反复拷贝。', detail: 'sendfile/splice/mmap 等机制。' },
    'Linux 内核': { name: 'Linux 内核', desc: '操作系统的核心，管理硬件、进程、网络、文件系统。' },
    '系统调用': { name: '系统调用', desc: '应用程序通过它请求内核服务（如读文件、发送数据）。' },
    
    // 数据库与缓存
    'MySQL': { name: 'MySQL', desc: '最流行的关系型数据库。', detail: '默认存储引擎 InnoDB（支持事务、行锁、MVCC）。' },
    'Redis': { name: 'Redis', desc: '基于内存的 Key-Value 数据库，单线程事件循环。', detail: '常用作缓存、分布式锁、消息队列、计数器。' },
    'MVCC': { name: 'MVCC（多版本并发控制）', desc: '通过维护多个数据版本实现读写不阻塞。', detail: 'InnoDB 通过 undo log 实现，每行记录隐藏列保存事务版本号。' },
    '索引': { name: '数据库索引', desc: '加速查询的数据结构。', detail: 'B+ 树最常用。索引太多影响写入性能。' },
    '连接池': { name: '连接池', desc: '预先创建一批数据库/HTTP 连接，复用避免每次新建。', detail: '关键参数：最大连接数、空闲超时、获取超时。' },
    'Protobuf': { name: 'Protocol Buffers', desc: 'Google 的二进制序列化格式。', detail: '比 JSON 体积小 3-10 倍，解析快。需要 .proto 文件定义 schema。' },
    
    // 安全
    'XSS': { name: 'XSS（跨站脚本攻击）', desc: '攻击者注入恶意 JS 到网页，借受害者浏览器执行。', detail: '防御：输出 HTML 转义、CSP 头、HttpOnly Cookie。' },
    'SQL 注入': { name: 'SQL 注入', desc: '通过构造恶意输入改变 SQL 语义。', detail: '防御：所有 SQL 必须用参数化查询/预处理语句。绝不拼接！' },
    'SQL注入': { name: 'SQL 注入', desc: '通过构造恶意输入改变 SQL 语义。', detail: '防御：参数化查询。' },
    'CSRF': { name: 'CSRF（跨站请求伪造）', desc: '诱骗用户访问恶意网站，借用户身份发起请求。', detail: '防御：SameSite Cookie、CSRF Token、Referer 检查。' },
    'CSRF Token': { name: 'CSRF Token', desc: '后端为表单生成的随机 token，提交时验证。', detail: '攻击者无法获取此 token，所以无法伪造请求。' },
    'SameSite=Lax': { name: 'SameSite Cookie', desc: 'Cookie 属性，控制跨站请求时是否携带 cookie。', detail: 'Strict 最严（任何跨站不带）、Lax 折中（导航类带）、None 不限制。' },
    
    // 一些特殊语法
    "&lt;script&gt;alert(\"xss\")&lt;/script&gt;": { name: 'XSS 注入示例', desc: '攻击者写入这段代码，如果不做转义，浏览器会执行 alert。', detail: '防御：把 < > " 等字符转义为 &lt; &gt; &quot;。' },
    "' OR '1'='1": { name: 'SQL 注入示例', desc: '经典注入 payload。', detail: 'SELECT * FROM users WHERE name=\'\' OR \'1\'=\'1\' 永远为真，绕过登录。' }
};

// 按需补充别名
KnowledgeMap.glossary['HPACK'] = { name: 'HPACK', desc: 'HTTP/2 的头部压缩算法，用静态表+动态表+霍夫曼编码大幅减小头部体积。' };
KnowledgeMap.glossary['gzip'] = { name: 'gzip', desc: 'HTTP 压缩算法，基于 DEFLATE。Brotli 是更现代的替代品。' };
KnowledgeMap.glossary['Brotli'] = { name: 'Brotli', desc: 'Google 开源的压缩算法，比 gzip 压缩率高 15-25%。' };


// ==================== 补全缺失的词条 ====================

const _moreGlossary = {
    // 故事中出现的别名/示例
    'meituan.com': { name: '示例域名', desc: '故事中老王访问的外卖服务域名。', detail: '类似 taobao.com、qq.com 这样的真实域名。' },
    'DNS 缓存': { name: 'DNS 缓存', desc: '在客户端、本地 DNS 服务器各级缓存查询结果。', detail: 'TTL 决定缓存时长。短 TTL 更新快但请求多，长 TTL 缓存效率高但变更慢。' },
    'DNS 解析': { name: 'DNS 解析', desc: '把域名翻译成 IP 地址的过程。', detail: '本机缓存 → hosts → 本地 DNS（运营商）→ 根 DNS → TLD DNS → 权威 DNS。' },
    'UDP 53 端口': { name: 'UDP 53 端口', desc: 'DNS 标准端口。', detail: 'DNS 用 UDP 而非 TCP，因为查询包小、丢了重发即可、无需建立连接，速度快。' },
    'HTTP 请求': { name: 'HTTP 请求', desc: 'HTTP 协议中客户端发送的消息。', detail: '由请求行（GET/POST + URL + 版本）、Header（Host、Cookie 等）、Body 组成。' },
    
    // 架构图中的节点
    'CDN 节点': { name: 'CDN 节点', desc: '分布在全球各地的边缘服务器，缓存源站资源。', detail: '用户访问时 DNS 智能调度到最近的节点，减少延迟。' },
    '防火墙/WAF': { name: '防火墙/WAF', desc: '网络防火墙过滤 IP/端口；WAF（Web 应用防火墙）过滤 HTTP 层攻击（XSS、SQL 注入、爬虫）。', usage: 'AWS WAF、Cloudflare、ModSecurity' },
    'L4 LB (LVS/ELB)': { name: 'L4 负载均衡器', desc: '工作在传输层，仅根据 IP+端口转发包。', detail: 'LVS 是 Linux 内核级方案；AWS NLB、F5 也属此类。性能极致（百万包/秒）。' },
    'TCP/UDP': { name: 'TCP / UDP', desc: '两大传输层协议。TCP 可靠面向连接，UDP 快速无连接。' },
    'TLS 握手': { name: 'TLS 握手', desc: '客户端和服务端协商加密参数、验证身份、生成会话密钥的过程。', detail: '步骤：ClientHello → ServerHello+Cert → KeyExchange → Finished。TLS 1.3 简化为 1-RTT。' },
    'HTTP/3 (QUIC)': { name: 'HTTP/3 (QUIC)', desc: '基于 QUIC（UDP）的 HTTP 版本，彻底解决 TCP 队头阻塞。' },
    'Nginx (L7)': { name: 'Nginx', desc: '高性能 Web 服务器和 L7 反向代理。' },
    'API Gateway': { name: 'API 网关', desc: '统一入口，处理认证、限流、熔断、路由、协议转换。', usage: 'Kong、APISIX、Spring Cloud Gateway' },
    '反向代理': { name: '反向代理', desc: '代表服务端接收请求，客户端不知道后端集群存在。', detail: '与正向代理（代表客户端访问外部）相对。', usage: 'Nginx、HAProxy、Envoy' },
    '负载均衡算法': { name: '负载均衡算法', desc: '决定如何分配请求到后端节点的策略。', detail: '常见：轮询、加权轮询、最少连接、一致性哈希、随机。' },
    '健康检查': { name: '健康检查 (Health Check)', desc: '负载均衡器定期探测后端节点是否存活。', detail: '常用方式：TCP 连接探测、HTTP /health 返回 200。失败的节点会被摘除。' },
    '限流熔断': { name: '限流 + 熔断', desc: '两种保护机制。限流防止过载，熔断隔离故障。' },
    
    // 应用层
    '单/多进程': { name: '进程模型', desc: '后端应用可以单进程或多进程运行。', detail: '多进程：内存隔离，崩溃不影响（Nginx Worker）；单进程：开销小（Node.js）。' },
    '事件循环': { name: '事件循环', desc: '单线程 + 非阻塞 I/O，循环处理事件。', usage: 'Node.js、Redis、Nginx Worker 内部' },
    '线程池': { name: '线程池', desc: '预创建一组线程复用。', detail: '关键参数：核心线程数、最大线程数、队列长度、超时时间。' },
    '无状态服务': { name: '无状态服务', desc: '应用本身不保留会话信息，会话存外部。', detail: '优势：易水平扩展、易故障恢复。' },
    'Sidecar (Istio)': { name: 'Sidecar 模式', desc: '主应用旁运行辅助容器/进程，处理基础设施关注点。', usage: 'Istio Envoy、Linkerd、Dapr' },
    'JWT 认证': { name: 'JWT 认证', desc: '基于 JWT 令牌的无状态认证方式。', detail: '客户端在 Header: Authorization: Bearer <token> 中携带，服务端验签即可识别用户。' },
    
    // 通信层
    '同步 RPC': { name: '同步 RPC', desc: '远程过程调用，调用方阻塞等待结果。', usage: 'gRPC（Unary 模式）、Thrift、Dubbo' },
    '异步消息队列': { name: '异步消息队列', desc: '通过消息中间件解耦生产者和消费者。', usage: 'Kafka、RabbitMQ、RocketMQ' },
    'Pub/Sub': { name: '发布订阅', desc: '一对多通信模式，发布者发到 topic，订阅者订阅 topic 接收。' },
    'SSE 流': { name: 'SSE（服务器推送事件）', desc: '基于 HTTP 的单向推送流。', usage: 'ChatGPT 流式输出、行情推送' },
    'WebSocket 推送': { name: 'WebSocket 推送', desc: '基于 WebSocket 的服务端主动推送（双向通道）。' },
    
    // 数据存储
    'MySQL/PostgreSQL': { name: '关系型数据库', desc: 'MySQL 和 PostgreSQL 是最常用的开源关系型数据库。', detail: 'MySQL 简单易用、生态成熟；PostgreSQL 功能丰富、SQL 标准支持好。' },
    'Redis 缓存': { name: 'Redis 缓存', desc: '基于内存的 Key-Value 存储，常用作缓存。', detail: '响应时间 <1ms，支持多种数据结构（String/Hash/List/Set/ZSet）。' },
    'MongoDB': { name: 'MongoDB', desc: '文档型 NoSQL 数据库，存 JSON-like 文档。', detail: '适合 schema 不固定的场景。支持复杂查询、聚合、索引。' },
    'Elasticsearch': { name: 'Elasticsearch', desc: '基于 Lucene 的分布式搜索引擎。', detail: '倒排索引实现全文检索，常用于日志分析（ELK）和搜索功能。' },
    '对象存储 S3': { name: '对象存储 S3', desc: 'AWS S3 风格的分布式对象存储。', detail: '通过 HTTP API 上传/下载文件，无限扩展，按用量付费。', usage: 'AWS S3、阿里云 OSS、腾讯云 COS、MinIO' },
    '消息队列 Kafka': { name: 'Kafka', desc: '高吞吐分布式消息队列。', detail: 'Topic + Partition + Consumer Group。百万 TPS，持久化，支持回放。' },
    '索引扫描': { name: '索引扫描', desc: '数据库通过索引快速定位数据，避免全表扫描。', detail: 'B+ 树是最常用的索引结构。EXPLAIN 命令查看执行计划。' },
    '写回缓存': { name: '写回缓存', desc: 'CDN/缓存层将源站返回的数据缓存起来，下次相同请求直接返回。', detail: '关键参数：TTL（缓存有效期）、回源策略。' },
    
    // 内核层
    'epoll/kqueue': { name: 'epoll / kqueue', desc: '高性能事件通知机制。', detail: 'epoll 是 Linux 的，kqueue 是 BSD/macOS 的。功能类似，O(1) 返回就绪 fd。' },
    'Socket 缓冲区': { name: 'Socket 缓冲区', desc: '内核为每个 Socket 维护的发送/接收缓冲区。', detail: 'send() 把数据放入发送缓冲区由内核异步发送，recv() 从接收缓冲区读取。可通过 SO_SNDBUF/SO_RCVBUF 调整。' },
    'TCP 端口': { name: 'TCP 端口', desc: '16 位数字（0-65535），标识进程。', detail: '客户端临时端口范围默认 32768-60999，约 28K 个。短连接太多会耗尽。' },
    '文件描述符': { name: '文件描述符 (fd)', desc: '内核中标识打开资源（文件、Socket）的整数。', detail: 'Linux 每进程默认 1024，高并发服务需 ulimit -n 调高。' },
    
    // 流程标签
    'SYN/SYN-ACK/ACK': { name: 'TCP 三次握手包', desc: '客户端发 SYN（synchronize）请求建立连接 → 服务端回 SYN-ACK 同意 → 客户端 ACK 确认。', detail: 'seq 是初始序列号，双方各自维护。' },
    '证书验证': { name: '证书验证', desc: '客户端验证服务端证书有效性的过程。', detail: '检查项：① 签发链完整且根 CA 受信任 ② 域名匹配 ③ 未过期 ④ 未吊销（CRL/OCSP）。' },
    '密钥交换': { name: '密钥交换', desc: '通信双方安全协商出相同会话密钥的过程。', detail: 'TLS 1.3 强制使用 ECDHE（椭圆曲线 DH 临时密钥），保证前向保密。' },
    '头部压缩 HPACK': { name: 'HPACK', desc: 'HTTP/2 的头部压缩算法。', detail: '通过静态表 + 动态表 + 霍夫曼编码大幅减小头部体积。例如 :method GET 只占 1 字节。' },
    '压缩 gzip': { name: 'gzip 压缩', desc: 'HTTP 响应体压缩算法。', detail: '基于 DEFLATE，对文本类内容（HTML/CSS/JS/JSON）压缩比 70%-90%。请求 Header: Accept-Encoding: gzip。' },
    'L4/L7': { name: 'L4 / L7', desc: '负载均衡的两个工作层次。L4 = 传输层（TCP/UDP），L7 = 应用层（HTTP）。' },
    
    // XSS 示例的特殊编码
    '&lt;script&gt;alert("xss")&lt;/script&gt;': { name: 'XSS 注入示例', desc: '攻击者在评论/输入框中提交这段代码。', detail: '如果后端不做转义直接渲染到页面，浏览器会执行 alert。防御：把 <、>、"、& 等字符转义为 HTML 实体。' },
    'XSS 注入示例': { name: 'XSS 注入示例', desc: '攻击者在评论/输入框中提交恶意 JS 代码。' }
};

// 合并到主词典
Object.assign(KnowledgeMap.glossary, _moreGlossary);
