/**
 * 知识图谱页面 - 6 个页签内容（覆盖《Go 全栈电商实战》16 章）
 *
 * tab：story 故事串讲 / overview 整体架构 / journey 学习路线 /
 *      layers 技术对照 / decision 选型决策 / practice 实战清单
 *
 * 维护要点：故事/架构/路线中所有 tech、arch-node、seq-tag 三类标签
 * 的文本，都必须在 glossary 中有同名词条，否则点击显示「暂无说明」。
 */

const KnowledgeMap = {};

// ==================== 0. 故事串讲 ====================
KnowledgeMap.story = function() {
    return `
        <div class="story-wrap">
            <div class="story-intro">
                <h2>🛒 比喻：从零开张一家「线上小卖部」</h2>
                <p>这门课不是零散知识点，而是带你用 <span class="tech">Go</span> 一砖一瓦盖起一个真实电商系统：从摆一个收银台，到接入 <span class="tech">Stripe</span> 收款、建数据库记账、做会员订阅、上锁认证、发邮件、搭后台、拆微服务。下面用「开店」把 16 章串起来。</p>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第2-3章</span>🏗️ 先支起收银台：Web 应用基础</h3>
                <p class="story-text">
                    开店第一步是有个店面。用 <span class="tech">net/http</span> 起一个最简单的服务器，再用 <span class="tech">路由</span> 把不同网址分给不同 <span class="tech">handler</span> 处理。
                    页面用 <span class="tech">Go template</span> 渲染，收款页放一个 <span class="tech">表单</span>。反复编译运行很烦？写个 <span class="tech">Makefile</span> 一条命令搞定。
                </p>
                <div class="story-quote">📚 涉及知识：开发环境、net/http、路由与 render、Go 模板、表单、Makefile</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第3-4章</span>💳 接入收款机：Stripe 支付</h3>
                <p class="story-text">
                    自己碰银行卡号风险太大，于是请 <span class="tech">Stripe</span> 当收款机。它给两把钥匙：<span class="tech">可发布密钥</span> 放前端，<span class="tech">私密密钥</span> 留后端。
                    前端用 <span class="tech">stripe.js</span> 安全收卡号，核心是 <span class="tech">PaymentIntent</span> 流程：后端用私钥创建意图、拿 <span class="tech">client_secret</span> 回前端确认扣款。成功后生成 <span class="tech">收据</span>，金额用 <span class="tech">formatCurrency</span> 把「分」显示成「元」。
                </p>
                <div class="story-quote">📚 涉及知识：Stripe 架构与密钥、stripe.js、客户端校验、PaymentIntent、收据、formatCurrency</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第4章</span>🗄️ 记一本账：数据库与模型</h3>
                <p class="story-text">
                    卖出去得记账。用 <span class="tech">database/sql</span> 连上 <span class="tech">MariaDB</span>，给每张表配一个 <span class="tech">struct</span> 当 <span class="tech">数据模型</span>。
                    查询都挂在 <span class="tech">DBModel</span> 上、带 <span class="tech">context</span> 超时；用 <span class="tech">ExecContext</span> 插入交易和订单，靠 <span class="tech">LastInsertId</span> 拿主键把 customer、transaction、order 串成一条下单链路。
                </p>
                <div class="story-quote">📚 涉及知识：连接池、数据模型、context 超时、插入交易/订单、保存客户串联</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第5章</span>🔁 办张会员卡：订阅扣费</h3>
                <p class="story-text">
                    除了单次买，还能办月卡。在 Stripe 建一个按月计费的 <span class="tech">Plan</span>，前端先生成 <span class="tech">PaymentMethod</span>，
                    后端据此创建 <span class="tech">Customer</span> 并 <span class="tech">订阅</span> 到计划，再把会员订单存库、出一张订阅收据。
                </p>
                <div class="story-quote">📚 涉及知识：Stripe Plan、订阅 JS、创建客户并订阅、保存订阅信息、订阅收据</div>
            </div>

            <div class="story-chapter warn">
                <h3><span class="ch-num">第6-7章</span>🔐 给后门上锁：认证与授权</h3>
                <p class="story-text">
                    后台不能谁都进。登录时前端把邮箱密码 POST 给后端，用 <span class="tech">bcrypt</span> 比对密码，通过就发一个 <span class="tech">token</span>：
                    明文回浏览器存 <span class="tech">localStorage</span>，哈希存库。之后每次请求带上 token，由 <span class="tech">中间件</span> 校验放行。前端也用 <span class="tech">session</span> 守卫页面，登出即清。
                </p>
                <div class="story-quote">📚 涉及知识：登录流程、writeJSON、bcrypt、token、token 存储、中间件、前端守卫、会话存库</div>
            </div>

            <div class="story-chapter danger">
                <h3><span class="ch-num">第8章</span>📧 找回钥匙：邮件与安全</h3>
                <p class="story-text">
                    忘了密码怎么办？用 <span class="tech">SMTP</span> 把重置邮件发到 <span class="tech">Mailtrap</span> 沙箱测试。
                    链接用 <span class="tech">urlsigner</span> 签名防篡改、设 <span class="tech">过期时间</span>，邮箱本身还用 <span class="tech">AES</span> <span class="tech">加密</span> 进一步锁死，最后更新 bcrypt 密码。
                </p>
                <div class="story-quote">📚 涉及知识：SMTP 邮件、签名链接、密码重置、链接过期、AES 加密</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第9-13章</span>📊 开个管理后台：运营</h3>
                <p class="story-text">
                    生意做大要管。后台用 <span class="tech">JOIN</span> 查询把销售列表拼出来、渲染成表格；点开看单笔详情。
                    能 <span class="tech">退款</span>、能<span class="tech">取消订阅</span>；订单太多就 <span class="tech">分页</span>。还能做<span class="tech">用户管理</span>，删人时用 <span class="tech">WebSocket</span> 实时把他踢下线。
                </p>
                <div class="story-quote">📚 涉及知识：销售列表、单笔详情、退款、取消订阅、分页、用户 CRUD、WebSocket</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第14-16章</span>🧩 分店与连锁：微服务进阶</h3>
                <p class="story-text">
                    单体太重，把开发票拆成独立的 <span class="tech">微服务</span>：主应用售出后通过 HTTP 调它，它用 <span class="tech">PDF</span> 生成发票再邮寄。
                    输入用 <span class="tech">数据校验</span> 包把关。最后展望比 REST 更高效的 <span class="tech">gRPC</span> 与 <span class="tech">SOA</span> 思想。
                </p>
                <div class="story-quote">📚 涉及知识：微服务概念、搭建微服务、PDF 发票、服务间调用、数据校验、gRPC/SOA</div>
            </div>

            <div class="story-summary">
                <h3>🎯 三条主线</h3>
                <p>① <b>一条支付主线</b>：表单 → stripe.js → PaymentIntent → 落库 → 收据，先单次后订阅。<br>
                   ② <b>一条安全主线</b>：bcrypt 存密码 → token 鉴权 → 中间件保护 → 签名+加密的密码重置。<br>
                   ③ <b>一条工程主线</b>：从单体的前端/后端双应用，到拆出微服务、展望 gRPC，是真实项目的演进路径。</p>
            </div>
        </div>
    `;
};

// ==================== 1. 整体架构 ====================
KnowledgeMap.overview = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:14px;color:var(--text-dim);font-size:13px">
                系统分五层：底层是<b>语言与工具</b>，往上是<b>Web 层</b>、<b>业务与支付</b>、<b>数据与安全</b>，顶层是<b>架构演进</b>。点击节点查看说明。
            </p>
            <div class="arch-map">
                <div class="arch-tier" style="border-left-color:var(--purple)">
                    <div class="arch-tier-title"><span>第 5 层 · 架构演进</span><span style="font-size:11px;color:var(--text-dim)">从单体到分布式</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">微服务</div>
                        <div class="arch-node">服务间调用</div>
                        <div class="arch-node">gRPC</div>
                        <div class="arch-node">SOA</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--pink)">
                    <div class="arch-tier-title"><span>第 4 层 · 数据与安全</span><span style="font-size:11px;color:var(--text-dim)">持久化与防护</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">MariaDB</div>
                        <div class="arch-node">数据模型</div>
                        <div class="arch-node">bcrypt</div>
                        <div class="arch-node">token</div>
                        <div class="arch-node">中间件</div>
                        <div class="arch-node">AES 加密</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--green)">
                    <div class="arch-tier-title"><span>第 3 层 · 业务与支付</span><span style="font-size:11px;color:var(--text-dim)">电商核心功能</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">Stripe</div>
                        <div class="arch-node">PaymentIntent</div>
                        <div class="arch-node">订阅</div>
                        <div class="arch-node">退款</div>
                        <div class="arch-node">分页</div>
                        <div class="arch-node">用户管理</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--blue)">
                    <div class="arch-tier-title"><span>第 2 层 · Web 层</span><span style="font-size:11px;color:var(--text-dim)">收发请求、渲染页面</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">net/http</div>
                        <div class="arch-node">路由</div>
                        <div class="arch-node">handler</div>
                        <div class="arch-node">Go template</div>
                        <div class="arch-node">WebSocket</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--yellow)">
                    <div class="arch-tier-title"><span>第 1 层 · 语言与工具</span><span style="font-size:11px;color:var(--text-dim)">一切的前提</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">Go</div>
                        <div class="arch-node">struct</div>
                        <div class="arch-node">接口</div>
                        <div class="arch-node">goroutine</div>
                        <div class="arch-node">Makefile</div>
                    </div>
                </div>
            </div>
        </div>
    `;
};

// ==================== 2. 学习路线（时序） ====================
KnowledgeMap.journey = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:12px;color:var(--text-dim);font-size:13px">推荐学习顺序：跟着课程从搭店面到拆微服务，逐步递进。</p>
            <div class="seq-diagram">
                <div class="seq-actors">
                    <div class="seq-actor">Web 基础</div>
                    <div class="seq-actor">支付</div>
                    <div class="seq-actor">数据库</div>
                    <div class="seq-actor">订阅</div>
                    <div class="seq-actor">认证</div>
                    <div class="seq-actor">后台</div>
                    <div class="seq-actor">微服务</div>
                </div>
                <div class="seq-step"><div class="seq-time">第1步</div><div class="seq-content">先用 <span class="seq-tag">net/http</span> 与 <span class="seq-tag">Go template</span> 搭出能显示页面、收表单的 Web 应用骨架。</div></div>
                <div class="seq-step"><div class="seq-time">第2步</div><div class="seq-content">接入 <span class="seq-tag">Stripe</span>，打通 <span class="seq-tag">PaymentIntent</span> 一次性收款的前后端时序。</div></div>
                <div class="seq-step"><div class="seq-time">第3步</div><div class="seq-content">用 <span class="seq-tag">database/sql</span> 连 <span class="seq-tag">MariaDB</span>，把客户、交易、订单落库。</div></div>
                <div class="seq-step"><div class="seq-time">第4步</div><div class="seq-content">在支付基础上加 <span class="seq-tag">订阅</span>，理解周期扣费与一次性付款的差异。</div></div>
                <div class="seq-step"><div class="seq-time">第5步</div><div class="seq-content">用 <span class="seq-tag">bcrypt</span> + <span class="seq-tag">token</span> + <span class="seq-tag">中间件</span> 给后台上锁，再做密码重置。</div></div>
                <div class="seq-step"><div class="seq-time">第6步</div><div class="seq-content">搭管理 <span class="seq-tag">后台</span>：列表、退款、<span class="seq-tag">分页</span>、用户管理、<span class="seq-tag">WebSocket</span> 实时控制。</div></div>
                <div class="seq-step"><div class="seq-time">第7步</div><div class="seq-content">最后把发票拆成 <span class="seq-tag">微服务</span>，并展望 <span class="seq-tag">gRPC</span> 等服务间通信方案。</div></div>
            </div>
        </div>
    `;
};

// ==================== 3. 技术对照 ====================
KnowledgeMap.layers = function() {
    return `
        <div class="map-section active">
            <h3 style="color:var(--blue);font-size:14px;margin:6px 0 10px">🧩 一次性支付 vs 订阅 vs 退款/取消</h3>
            <table class="kg-table">
                <tr><th>能力</th><th>Stripe 对象</th><th>关键调用</th><th>状态落库</th></tr>
                <tr><td>一次性收款</td><td>PaymentIntent</td><td class="good">paymentintent.New</td><td>cleared(已清算)</td></tr>
                <tr><td>会员订阅</td><td>Subscription</td><td class="good">customer + subscribe</td><td>cleared</td></tr>
                <tr><td>退款</td><td>Refund</td><td class="neutral">refund.New</td><td class="bad">refunded(状态2)</td></tr>
                <tr><td>取消订阅</td><td>Subscription</td><td class="neutral">sub.Update</td><td class="bad">cancelled(状态3)</td></tr>
            </table>

            <h3 style="color:var(--purple);font-size:14px;margin:18px 0 10px">🔐 认证关键件对照</h3>
            <table class="kg-table">
                <tr><th>东西</th><th>存哪里</th><th>作用</th><th>说明</th></tr>
                <tr><td>密码哈希</td><td>users 表</td><td>校验登录</td><td class="good">bcrypt 单向加盐，不可逆</td></tr>
                <tr><td>token 明文</td><td>浏览器 localStorage</td><td>每次请求携带</td><td>放进 Authorization: Bearer</td></tr>
                <tr><td>token 哈希</td><td>tokens 表</td><td>校验 token 真伪</td><td class="good">sha256，明文不入库</td></tr>
                <tr><td>session</td><td>sessions 表(scs)</td><td>前端页面登录态</td><td>存库后重启不丢</td></tr>
            </table>

            <h3 style="color:var(--green);font-size:14px;margin:18px 0 10px">🖧 前端 ↔ 后端 ↔ 第三方 分工</h3>
            <table class="kg-table">
                <tr><th>层</th><th>持有</th><th>典型职责</th></tr>
                <tr><td>浏览器(前端)</td><td>可发布密钥 / token 明文</td><td>stripe.js 收卡号、fetch 调 API、渲染</td></tr>
                <tr><td>后端 API</td><td>私密密钥 / 数据库连接</td><td>创建 PaymentIntent、读写库、签发校验 token</td></tr>
                <tr><td>Stripe</td><td>真实卡号(代管)</td><td>处理扣款/退款/订阅，返回 client_secret</td></tr>
            </table>
        </div>
    `;
};

// ==================== 4. 选型决策 ====================
KnowledgeMap.decision = function() {
    return `
        <div class="map-section active">
            <h3 style="color:var(--blue);font-size:14px;margin:14px 0 8px">💳 该用一次性付款还是订阅？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 这次收费是「一锤子买卖」还是「周期续费」？</div>
                <div class="tree-node a indent">买一次就结束 → PaymentIntent 一次性收款</div>
                <div class="tree-node a indent">按月/按年自动续 → Stripe Plan + 订阅</div>
                <div class="tree-node a indent">要退钱 → 一次性用 Refund；订阅用 sub.Update 取消</div>
            </div>

            <h3 style="color:var(--green);font-size:14px;margin:18px 0 8px">🔑 密钥与敏感数据放哪？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 这个值能不能让浏览器看到？</div>
                <div class="tree-node a indent">能公开 → 可发布密钥 pk_ 下发前端</div>
                <div class="tree-node a indent">绝不能 → 私密密钥 sk_ 只留后端</div>
                <div class="tree-node a indent">银行卡号 → 谁都不存，交给 Stripe 代管</div>
                <div class="tree-node a indent">密码 → 只存 bcrypt 哈希，绝不存明文</div>
            </div>

            <h3 style="color:var(--yellow);font-size:14px;margin:18px 0 8px">🛡️ 该用哪种鉴权方式？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 是 API 调用还是多页面浏览？</div>
                <div class="tree-node a indent">前后端分离的 API → token + 中间件（无状态）</div>
                <div class="tree-node a indent">服务端渲染的多页应用 → session 守卫页面</div>
                <div class="tree-node a indent">要重启不丢登录态 → session 存数据库(scs)</div>
            </div>

            <h3 style="color:var(--purple);font-size:14px;margin:18px 0 8px">🧩 该拆微服务还是留单体？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 这块功能独立、可单独部署吗？</div>
                <div class="tree-node a indent">职责单一、可独立伸缩 → 拆成微服务（如发票服务）</div>
                <div class="tree-node a indent">耦合紧、改动频繁 → 暂留单体，避免过早拆分</div>
                <div class="tree-node a indent">服务间要高效通信 → 考虑 gRPC 取代 REST+JSON</div>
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
                    <h3>🌐 Web 基础</h3>
                    <ul>
                        <li>用 net/http 起服务、注册路由到 handler</li>
                        <li>抽出统一的 render 模板渲染函数</li>
                        <li>用 Go template 渲染含动态数据的页面</li>
                        <li>写 Makefile 一键 build / start / stop</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>💳 Stripe 支付</h3>
                    <ul>
                        <li>分清可发布密钥与私密密钥的用途</li>
                        <li>讲清 PaymentIntent 前后端时序</li>
                        <li>明白卡号为何不经过自己服务器</li>
                        <li>用 formatCurrency 正确显示金额（先转 float 再除）</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🗄️ 数据库</h3>
                    <ul>
                        <li>配置连接池并用 Ping 验证可用</li>
                        <li>给每张表写映射 struct 与 DBModel 方法</li>
                        <li>查询带 context 超时、用 ? 占位符防注入</li>
                        <li>ExecContext + LastInsertId 串联下单链路</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🔐 认证安全</h3>
                    <ul>
                        <li>用 bcrypt 存储与比对密码</li>
                        <li>生成 token：明文回前端、哈希存库</li>
                        <li>写中间件从 Bearer 头校验并保护路由</li>
                        <li>密码重置链接签名 + 设过期 + AES 加密</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>📊 后台运营</h3>
                    <ul>
                        <li>JOIN 多表查询并渲染成表格</li>
                        <li>实现退款与取消订阅，区分订单状态</li>
                        <li>用 LIMIT/OFFSET 做分页与翻页条</li>
                        <li>用 WebSocket 删用户即时登出</li>
                    </ul>
                </div>
                <div class="checklist-card warn">
                    <h3>⚠️ 常见陷阱</h3>
                    <ul>
                        <li>私密密钥误下发前端 → 严重安全事故</li>
                        <li>金额用浮点存 → 误差；应以「分」存整数</li>
                        <li>密码存明文或用普通哈希 → 用 bcrypt</li>
                        <li>SQL 拼字符串 → 注入风险；用占位符 ?</li>
                        <li>删用户忘清 token → 残留令牌仍可用</li>
                    </ul>
                </div>
            </div>
        </div>
    `;
};

// ==================== 关键词词典 ====================
// 覆盖 story / overview / journey 中所有 tech / arch-node / seq-tag 词
KnowledgeMap.glossary = {
    // —— 语言与工具 ——
    'Go': { name: 'Go 语言', desc: '谷歌出品的静态强类型编译语言，语法简洁、并发友好，本课用它写前后端服务。', detail: '内建 goroutine/channel 并发、接口隐式实现、(value, error) 错误处理惯例。', usage: '本课全部后端代码' },
    'struct': { name: '结构体 struct', desc: '把多个字段打包成一个自定义类型，是 Go 表达数据的基本方式。', detail: '本课的数据模型、配置、JSON 载体都是 struct。', usage: 'models、application 配置' },
    '接口': { name: '接口 interface', desc: 'Go 接口是方法集合，类型只要实现了这些方法就隐式满足该接口，无需显式声明。', usage: '数据库抽象、io.Writer、解耦依赖' },
    'goroutine': { name: 'goroutine 与 channel', desc: 'go 关键字启动的轻量并发执行单元，channel 在它们之间安全传递数据。', detail: '本课 WebSocket 监听就用 goroutine 持续读消息。', usage: '并发任务、WebSocket' },
    'Makefile': { name: 'Makefile', desc: '用 make 执行的构建脚本，把编译、启动、停止定义成目标，一条命令搞定。', detail: '常见目标：build 编译、start 启动、stop 停止前后端。', usage: '简化反复编译运行' },

    // —— Web 层 ——
    'net/http': { name: 'net/http', desc: 'Go 标准库的 HTTP 包，用它能起 Web 服务器、注册 handler、收发请求响应。', detail: 'http.HandleFunc 注册路由，http.ListenAndServe 监听端口。', usage: 'Web 应用入口' },
    '路由': { name: '路由（Routing）', desc: '把不同的 URL 路径映射到对应的处理函数；本课用第三方路由器 chi。', detail: 'chi 支持路径参数 {id}、路由分组与中间件挂载。', usage: '组织页面与 API 路径' },
    'handler': { name: 'handler（处理器）', desc: '处理某个路由请求的函数，签名为 (w http.ResponseWriter, r *http.Request)。', usage: '响应一个请求' },
    'Go template': { name: 'Go template（html/template）', desc: 'Go 的 HTML 模板引擎，把动态数据渲染进 .gohtml 页面，并自动转义防 XSS。', detail: '支持 base 布局模板、模板缓存与自定义函数（如 formatCurrency）。', usage: '渲染商品/收据等页面' },
    '表单': { name: '表单（Form）', desc: 'HTML 表单收集用户输入；后端用 r.ParseForm + r.Form.Get 读取。', usage: '虚拟终端收款表单' },
    'WebSocket': { name: 'WebSocket', desc: '在浏览器与服务端之间建立的全双工长连接，服务端可主动向浏览器推消息。', detail: '本课用 gorilla/websocket：删用户时服务端广播 logout，命中的浏览器即时登出。', usage: '实时通知、踢出被删用户' },

    // —— 支付 ——
    'Stripe': { name: 'Stripe', desc: '主流在线支付平台，代为处理银行卡信息，让你的服务器不直接接触敏感卡号。', detail: '提供可发布密钥（前端）与私密密钥（后端）分权，符合 PCI 合规。', usage: '收款、退款、订阅' },
    '可发布密钥': { name: '可发布密钥（pk_）', desc: 'Stripe 的公开密钥，可安全下发到前端，用于初始化 stripe.js。', usage: '前端初始化 Stripe' },
    '私密密钥': { name: '私密密钥（sk_）', desc: 'Stripe 的保密密钥，只能留在后端，用于创建 PaymentIntent、退款等敏感操作。', detail: '一旦泄露到前端就是严重安全事故。', usage: '后端调用 Stripe API' },
    'stripe.js': { name: 'stripe.js', desc: 'Stripe 的前端库，用 Elements 挂载一个由 Stripe 托管的安全卡号输入框。', detail: '卡号在 iframe 里，宿主页面读不到原始卡号，从源头规避泄露。', usage: '安全采集银行卡信息' },
    'PaymentIntent': { name: 'PaymentIntent（支付意图）', desc: 'Stripe 一次性收款的核心对象，描述一笔待完成支付，状态随生命周期变化。', detail: '后端用私钥创建并拿到 client_secret，前端用它 confirmCardPayment 完成扣款。', usage: '一次性收款核心流程' },
    'PaymentMethod': { name: 'PaymentMethod', desc: '代表一种支付方式（如某张卡），订阅流程先由前端用卡信息创建它，再交给后端。', usage: '订阅前的支付方式' },
    'client_secret': { name: 'client_secret', desc: 'Stripe 为某次支付下发的临时凭证，前端凭它在浏览器侧确认支付。', usage: '前端确认扣款' },
    '收据': { name: '收据（Receipt）', desc: '支付成功后渲染的凭证页，展示卡后四位、金额、银行返回码等安全信息。', usage: '给客户支付凭证' },
    'formatCurrency': { name: 'formatCurrency', desc: '自定义模板函数，把以「分」为单位的整数金额换算成带货币符号的字符串。', detail: '关键：先 float32(n)/float32(100) 再相除，不能写成 float32(n/100)。', usage: '页面正确显示价格' },
    'Plan': { name: 'Stripe Plan / Price', desc: '在 Stripe 后台定义的周期计费方案（如每月 X 元），订阅按周期自动扣费。', usage: 'Bronze Plan 月度会员' },
    'Customer': { name: 'Stripe Customer', desc: 'Stripe 中代表一位客户的对象，订阅前要先用 PaymentMethod 创建它。', usage: '把用户变成订阅客户' },
    '订阅': { name: '订阅（Subscription）', desc: '把客户绑定到某个 Plan，按周期自动扣费，区别于一次性付款。', detail: '取消用 sub.Update 设 CancelAtPeriodEnd，本期末停续费。', usage: '会员制周期收费' },
    '退款': { name: '退款（Refund）', desc: '对已完成的一次性支付退钱：cards 包调 refund.New，再把订单状态改为 refunded。', detail: '需带上 PaymentIntent 与退款金额（int64）。', usage: '后台一键退款' },
    '取消订阅': { name: '取消订阅', desc: '订阅没有 PaymentIntent，不能走退款；用保存的 subscription id 调 sub.Update 取消。', detail: '订单状态改为 cancelled(3)，与退款的 refunded(2) 区分。', usage: '后台取消会员' },

    // —— 数据库 ——
    'database/sql': { name: 'database/sql', desc: 'Go 标准库的数据库访问包，配合驱动操作 MySQL/MariaDB，管理连接池。', detail: 'sql.Open 准备连接池，Ping 才真正连接。', usage: '后端持久化基础' },
    'MariaDB': { name: 'MariaDB', desc: 'MySQL 的开源分支，本课的关系型数据库，存 widgets/orders/transactions/customers 等表。', usage: '数据持久化' },
    '数据模型': { name: '数据模型（models）', desc: '为数据库每张表建一个映射的 Go struct，用代码表达数据库结构。', detail: '配合 DBModel 把查询方法集中挂载。', usage: '用代码表达数据库表' },
    'DBModel': { name: 'DBModel', desc: '包住 *sql.DB 连接池的类型，所有数据库查询方法都挂在它上面。', usage: '集中管理数据库访问' },
    'context': { name: 'context 超时', desc: '用 context.WithTimeout 给每次数据库查询设最长耗时，超时自动取消。', detail: 'defer cancel() 兜底释放，避免慢查询拖垮服务。', usage: '可靠的数据库访问' },
    'ExecContext': { name: 'ExecContext', desc: '带 context 执行写操作（INSERT/UPDATE/DELETE）的方法，配合占位符 ? 防注入。', usage: '插入/更新数据库' },
    'LastInsertId': { name: 'LastInsertId', desc: '写入后取回数据库刚生成的自增主键，用它把交易、订单、客户关联起来。', usage: '获取新记录主键' },
    'JOIN': { name: 'JOIN 连接查询', desc: '用 left join 把 orders/widgets/transactions/customers 多张表按外键拼到一起。', usage: '后台销售列表' },
    '分页': { name: '分页（Pagination）', desc: '用 SQL 的 limit ? offset ? 把数据切块按页取，避免一次取太多。', detail: 'offset=(当前页-1)×每页条数；另查 count 得总数算总页数。', usage: '海量订单分页浏览' },
    '用户管理': { name: '用户管理（CRUD）', desc: '后台对管理员用户做增删改查：列表、回填表单、保存编辑、删除。', detail: '删用户后还要清掉 tokens 表里的残留令牌（无外键级联）。', usage: '管理后台账号' },

    // —— 认证安全 ——
    'bcrypt': { name: 'bcrypt', desc: '单向加盐密码哈希算法，只能正向算、不能反推明文，用来安全存储密码。', detail: '登录时用 CompareHashAndPassword 比对，绝不存明文。', usage: '密码存储与校验' },
    'token': { name: 'token（认证令牌）', desc: '登录成功生成的随机令牌：明文回前端、sha256 哈希存库，后续请求据此鉴权。', detail: 'crypto/rand 生成 16 字节 → base32 明文 → sha256 哈希 + 过期时间。', usage: '无状态 API 鉴权' },
    'localStorage': { name: 'localStorage', desc: '浏览器本地存储，前端把 token 明文存这里，每次请求放进 Authorization 头携带。', usage: '前端保存登录态' },
    '中间件': { name: '中间件（Middleware）', desc: '夹在请求与 handler 之间的处理层，先校验 token 通过才放行受保护路由。', detail: 'mux.Route + mux.Use(app.auth) 把一组路由统一保护。', usage: '保护后端 API' },
    'session': { name: '会话 session', desc: '服务端为登录用户保存的状态，本课用 scs 管理器把它存进数据库表。', detail: 'session.Store = mysqlstore.New(conn)，重启不丢登录态。', usage: '前端页面登录态' },
    '后台': { name: '管理后台', desc: '受保护的运营界面：查看销售、退款、取消订阅、分页、用户管理等。', usage: '运营管理' },

    // —— 邮件与安全 ——
    'SMTP': { name: 'SMTP 邮件', desc: '用 SMTP 协议发送邮件，本课把密码重置等通知邮件发到 Mailtrap 沙箱测试。', usage: '通知/重置邮件' },
    'Mailtrap': { name: 'Mailtrap', desc: '邮件沙箱服务，捕获发出的邮件供开发测试，不会真投递到用户邮箱。', usage: '安全测试发信' },
    'urlsigner': { name: '签名链接 urlsigner', desc: '用 goalone 给重置链接签名，服务端可校验链接未被篡改。', usage: '防伪造的重置链接' },
    '过期时间': { name: '过期时间（Expiry）', desc: '给签名链接或 token 设有效期（如 60 分钟），过期校验失败即拒绝。', usage: '限制链接/令牌时效' },
    'AES': { name: 'AES 加密', desc: '对称加密算法，本课用它对邮件中携带的 email 加解密，进一步锁定重置请求。', usage: '保护链接内敏感信息' },
    '加密': { name: '加密（Encryption）', desc: '把明文变成密文、只有持密钥者能解开；本课用 AES 加解密邮件中的 email。', usage: '保护敏感数据' },
    'AES 加密': { name: 'AES 加密', desc: '用 AES 对称算法加解密数据，本课 encryption 包用它锁住密码重置链接里的 email。', usage: '链接内敏感信息加密' },

    // —— 微服务 ——
    '微服务': { name: '微服务（Microservice）', desc: '把单体拆成各司其职、独立部署、通过网络通信的小服务。', detail: '本课把开发票拆成独立的 invoice 微服务。', usage: '系统解耦与独立伸缩' },
    '服务间调用': { name: '服务间调用', desc: '一个服务通过网络（如 HTTP）调用另一个服务；主应用售出后调发票微服务。', usage: '服务协作完成业务' },
    'PDF': { name: 'PDF 发票', desc: '发票微服务用 PDF 库根据订单数据生成 PDF 文件，再作为附件邮寄。', usage: '自动开发票' },
    '数据校验': { name: '数据校验（Validation）', desc: '封装 Validator 收集字段错误，在 API 后端校验请求数据是否合法。', usage: '统一的输入校验' },
    'gRPC': { name: 'gRPC', desc: '基于 HTTP/2 与 protobuf 的高效远程调用框架，比 REST+JSON 更快、更省带宽。', detail: '用 .proto 定义服务与消息，生成强类型 stub。', usage: '高效的服务间通信' },
    'SOA': { name: 'SOA（面向服务架构）', desc: '把系统拆成可复用、松耦合的服务并通过标准接口协作的架构思想。', usage: '架构设计理念' }
};

// 渲染指定 tab
KnowledgeMap.render = function(tab) {
    const fn = KnowledgeMap[tab];
    if (!fn || typeof fn !== 'function') return '<div style="padding:40px;text-align:center;color:var(--text-dim)">未知页签</div>';
    return fn();
};

if (typeof window !== 'undefined') window.KnowledgeMap = KnowledgeMap;
