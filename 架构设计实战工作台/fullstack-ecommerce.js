/**
 * 阶段五·全栈实现 —— 电商案例（挂到 CASES.ecommerce.stage5）
 * 必须在 data.js 之后、engine/stages 之前加载。
 * 数据契约见 stages.js 顶部 renderStage5 注释。
 * 内容铁律：取材自第 10 章电商三讲字幕，不凭空发挥。
 */
(function () {
    if (typeof window === 'undefined' || !window.CASES || !window.CASES.ecommerce) return;

    window.CASES.ecommerce.stage5 = {
        intro: '前四阶段你已经把这个电商市场平台从模糊需求一路推导到可扩展、高可用的最终架构。现在该亲手把它实现成一个可运行的全栈应用：先为每一层选定合适的技术，再自底向上把数据层、后端微服务、API 网关、前端一层层搭起来，然后让一次真实的「买家结账下单」请求穿过整座全栈塔，最后完成上线部署。',

        // ① 技术选型：5 个槽，每槽恰好 1 个 correct，全部依据字幕
        stackChoices: [
            {
                slot: 'product',
                label: '商品存储（商品标题/描述/价格/可选属性）',
                options: [
                    { id: 'p-doc', label: 'NoSQL 文档库', correct: true, feedback: '对：不同类型商品的可选属性（尺码、颜色、特性）各不相同，文档库的弹性 schema 最合适。' },
                    { id: 'p-sql', label: '关系型 SQL', correct: false, feedback: '不合适：商品属性灵活多变，固定表结构难以容纳每种商品不同的可选字段。' },
                    { id: 'p-kv', label: '高性能键值存储', correct: false, feedback: '不合适：KV 只适合按主键取简单值，存不下结构复杂、需按多字段查询的商品文档。' }
                ]
            },
            {
                slot: 'inventory',
                label: '库存存储（每个商品 ID 的当前库存）',
                options: [
                    { id: 'i-kv', label: '高性能键值存储（KV）', correct: true, feedback: '对：库存就是「商品ID → 数量」，结构极简、无 schema，KV 读写性能最高。' },
                    { id: 'i-doc', label: 'NoSQL 文档库', correct: false, feedback: '不必要：库存只是一个计数值，用文档库属于杀鸡用牛刀，性能不如 KV。' },
                    { id: 'i-sql', label: '关系型 SQL', correct: false, feedback: '不必要：简单计数无需关系型能力，KV 的简单结构能提供更高吞吐。' }
                ]
            },
            {
                slot: 'search',
                label: '店面搜索读模型（标题/描述/类目检索）',
                options: [
                    { id: 's-search', label: 'NoSQL + 文本搜索引擎（AP）', correct: true, feedback: '对：买家读密集、可放宽一致性，选 AP 读优化库并对标题/描述/类目建索引，搜索极快。' },
                    { id: 's-source', label: '直接查商品服务的写库', correct: false, feedback: '错：会让商家写与百万买家读相互争用；应按 CQRS 拆出独立读模型。' },
                    { id: 's-kv', label: '高性能键值存储', correct: false, feedback: '不合适：KV 不支持按标题/描述做全文检索，无法满足搜索需求。' }
                ]
            },
            {
                slot: 'order',
                label: '订单存储（订单状态随流程变化）',
                options: [
                    { id: 'o-es', label: '事件溯源（状态以事件追加）', correct: true, feedback: '对：以事件追加而非覆盖，可获得完整审计、故障恢复，通知服务也能直接订阅事件。' },
                    { id: 'o-row', label: '单表覆盖更新订单记录', correct: false, feedback: '错：每次更新都覆盖，会丢失「何时发生了什么」的审计轨迹，也不利于故障恢复。' },
                    { id: 'o-kv', label: '高性能键值存储', correct: false, feedback: '不合适：订单需要按时间追踪每一次状态变化，KV 难以承载事件流与审计。' }
                ]
            },
            {
                slot: 'analytics',
                label: '商家分析（实时在看人数 + 历史/预测趋势）',
                options: [
                    { id: 'a-lambda', label: 'Lambda 架构（速度层 + 批处理层）', correct: true, feedback: '对：速度层出实时「当前在看人数」，批处理层定时融合多源数据出历史与预测趋势。' },
                    { id: 'a-batch', label: '只做批处理', correct: false, feedback: '不够：批处理给不出「当前在看人数」这种实时指标。' },
                    { id: 'a-speed', label: '只做实时流处理', correct: false, feedback: '不够：纯实时难以融合多源历史数据做深度准确的趋势与预测。' }
                ]
            }
        ],

        // ② 逐层实现：自顶向下 4 层，渲染时自底向上堆成全栈塔
        layers: [
            {
                id: 'frontend',
                name: '前端(Web+移动)',
                icon: '🖥️',
                desc: '店面/管理台/结账',
                tasks: [
                    { id: 'fe-cart', label: '购物车 100% 存在客户端（浏览器/App）', good: true, why: '字幕明确：购物车完全在客户端，直到用户进入结账页系统才需要关心其中的商品。' },
                    { id: 'fe-page', label: '商品列表与搜索结果用 API 分页加载', good: true, why: '一次把店里所有商品加载到用户设备不现实，列表与搜索都用 API 分页。' },
                    { id: 'fe-img', label: '前端直接向对象存储/CDN 拉取商品缩略图', good: true, why: '前端/移动端代码自行调用对象存储取图，列表用小缩略图而非原图以加速。' },
                    { id: 'fe-tax', label: '在前端本地硬编码税费计算', good: false, why: '错：税费由服务端税费服务按价格、类型和用户 IP 定位计算，不该放前端。' }
                ],
                snippet: {
                    lang: 'JavaScript (前端)',
                    code: `// 购物车 100% 存在客户端（浏览器/App），结账时才提交
const cart = loadCartFromLocalStorage();            // 读取本地购物车
// 1) 先向服务端询价：含税总价由税费服务计算
const quote = await api.post('/checkout/quote', {
  items: cart.map(i => ({ id: i.productId, qty: i.qty }))  // 商品ID + 数量
});
renderTotal(quote.subtotal, quote.tax, quote.total); // 展示含税明细
// 2) 用户填好配送/支付信息后，一键下单
async function placeOrder(shipping, payment) {
  const res = await api.post('/orders', { items: cart, shipping, payment });
  // 收到库存确认即返回订单号，计费/发货在后端异步进行
  showConfirmation(res.orderId);
  clearLocalCart();                                  // 下单成功清空本地购物车
}
// 商品图片走对象存储/CDN 的缩略图地址，列表加载更快
function thumbUrl(productId) {
  return CDN_BASE + '/thumbs/' + productId + '.webp';
}`
                }
            },
            {
                id: 'gateway',
                name: 'API 网关',
                icon: '🚪',
                desc: 'Web/移动统一接入按来源路由',
                tasks: [
                    { id: 'gw-unify', label: '所有 Web/移动请求统一进 API 网关', good: true, why: '不论来源，全部请求先到 API 网关，由它再分发到相关服务。' },
                    { id: 'gw-route', label: '按请求类型/设备来源路由到相应服务', good: true, why: '网关根据请求类型或发起设备类型，把请求送到合适的后端服务。' },
                    { id: 'gw-html', label: '店面网页由 storefront-web 渲染 HTML，移动端只走 API', good: true, why: '浏览器需要渲染并返回 HTML 页面，移动端无需返回页面，只接收 API 调用。' },
                    { id: 'gw-db', label: '让网关直接连数据库执行查询', good: false, why: '错：网关只负责按来源路由分发，业务查询由各微服务及其数据库完成。' }
                ],
                snippet: {
                    lang: '网关配置',
                    code: `# API 网关：web 与移动端统一接入，按来源/路径路由到对应微服务
routes:
  # 店面网页：由 storefront-web 渲染 HTML 返回
  - match: { host: "www.shop.com", path: "/" }
    route_to: storefront-web
  # 商品列表 / 搜索：高频只读 -> 商品搜索服务（AP 读模型）
  - match: { path: "/api/products*" }
    route_to: product-search-service
  # 结账询价：算含税总价 -> 税费服务
  - match: { path: "/api/checkout/quote" }
    route_to: tax-service
  # 下单：写订单 -> 订单服务
  - match: { path: "/api/orders*", method: POST }
    route_to: order-service
  # 移动端只走 API，不返回 HTML 页面
  - match: { header: { x-client: "mobile" } }
    strip_html: true`
                }
            },
            {
                id: 'backend',
                name: '后端微服务',
                icon: '⚙️',
                desc: '商品/库存/搜索/税费/订单(ES)/通知/分析',
                tasks: [
                    { id: 'be-tax', label: '税费服务读价格直连商品服务（源头、强一致）', good: true, why: '结账要求一致性，所以税费服务直接去商品服务这个真值源头取价格。' },
                    { id: 'be-confirm', label: '订单服务收到库存响应即回确认，计费/发货异步进行', good: true, why: '只等库存服务响应就回确认，计费与发货依次异步处理，换取更高性能与可用性。' },
                    { id: 'be-es', label: '订单状态用事件溯源追加，通知服务订阅事件发邮件/推送', good: true, why: '事件溯源带来审计与故障恢复；通知服务可订阅同一主题发邮件/推送，无需订单服务知晓。' },
                    { id: 'be-recover', label: '加订单恢复服务订阅事件，续跑卡住的在途订单', good: true, why: '若实例在计费后、发货前崩溃，恢复服务检测到超时未发货的在途订单可让其从断点续跑。' },
                    { id: 'be-sync', label: '订单服务同步等待第三方支付与物流全部完成再回确认', good: false, why: '错：第三方响应不可控，同步等待会拖垮性能与可用性；应只等库存即确认，其余异步。' }
                ],
                snippet: {
                    lang: '伪代码(后端)',
                    code: `# 订单服务（事件溯源）：收到库存响应即回确认，计费/发货异步
function handlePlaceOrder(order):
    appendEvent(order.id, "ORDER_CREATED", order)     # 事件追加，绝不覆盖
    inv = inventoryService.reserve(order.items)       # 直连库存(KV)扣减
    if not inv.ok:
        reply(order.id, "库存不足")                    # 宁可报错也不超卖
        return
    appendEvent(order.id, "INVENTORY_RESERVED")
    reply(order.id, "订单已确认")                       # 立即回确认给用户
    # 以下异步：先计费，再安排发货（依赖第三方，慢且不可控）
    async:
        bill = paymentAPI.charge(order.payment)        # 调支付第三方 API
        appendEvent(order.id, "BILLED", bill)
        ship = deliveryAPI.schedule(order.shipping)    # 调物流第三方 API
        appendEvent(order.id, "SHIPPING_SCHEDULED", ship)
# 通知服务订阅订单事件发邮件/推送；orders_recovery 续跑卡住的在途订单`
                }
            },
            {
                id: 'data',
                name: '数据层',
                icon: '🗄️',
                desc: 'SQL+NoSQL+KV+对象存储+消息代理',
                tasks: [
                    { id: 'da-sql', label: '商家信息与凭据存关系型 SQL（安全、强一致）', good: true, why: '商家管理服务用 SQL 库安全地存储商家信息及其登录凭据。' },
                    { id: 'da-doc', label: '商品存 NoSQL 文档库（可选属性灵活）', good: true, why: '不同商品的可选属性各异，选文档库以容纳灵活的商品 schema。' },
                    { id: 'da-kv', label: '库存存高性能键值存储', good: true, why: '库存按商品 ID 存当前数量，KV 结构简单、性能极高。' },
                    { id: 'da-obj', label: '商品图片与缩略图存对象存储', good: true, why: '图片放对象存储，并在上传时额外生成缩略图供列表使用、配合 CDN。' },
                    { id: 'da-mq', label: '用消息代理承载商品更新与订单事件流', good: true, why: '商品更新经消息代理同步给搜索服务，订单/浏览事件也经消息代理驱动分析与通知。' },
                    { id: 'da-blob', label: '把商品图片以 base64 直接塞进 SQL', good: false, why: '错：大二进制图片应放对象存储，塞进 SQL 会拖垮数据库性能与体积。' }
                ],
                snippet: {
                    lang: '数据建模',
                    code: `-- 商家信息与凭据：关系型 SQL（强一致、需安全存储）
TABLE merchants (id PK, email, password_hash, created_at)

// 商品：NoSQL 文档库（不同商品的可选属性各不相同）
products = { _id, merchantId, title, desc, price,
             categories: [...], images: [...],
             attributes: { size?, color?, feature? } }  // 可选属性灵活

// 库存：高性能键值存储（结构简单、读写极快）
KV:  inventory[productId] -> count

// 图片 + 自动生成的缩略图：对象存储（前端/CDN 直取）
OBJECT_STORE: /imgs/{productId}.jpg  /thumbs/{productId}.webp

// 搜索读模型：NoSQL + 文本搜索引擎，对 标题/描述/类目 建索引（AP）
SEARCH_INDEX(title, desc, categories) -> productDoc

# 跨服务同步：商品更新 / 订单状态 经「消息代理」事件流转
TOPIC: product-updates, order-events`
                }
            }
        ],

        // ③ 端到端联调：买家结账下单
        trace: {
            intro: '跟随一次「买家结账下单」的真实请求，看它穿过你亲手搭的每一层：前端提交购物车 -> API 网关路由 -> 税费服务直连商品服务取真实价 -> 订单服务写事件 -> 收到库存响应即回确认 -> 支付/物流异步 -> 通知服务发邮件与推送。',
            steps: [
                { layer: '前端(店面)', label: '提交购物车询价', detail: '用户进入结账页，前端把购物车里的商品与数量打包发出请求。' },
                { layer: 'API 网关', label: '按来源路由', detail: '网关识别 web/移动来源，把询价请求转给税费服务。' },
                { layer: '税费服务', label: '直连商品服务算含税总价', detail: '因为要一致性，直接去商品服务源头取真实价格，再按价格/类型/用户 IP 定位算税，返回含税明细。' },
                { layer: '前端(结账)', label: '填信息并一键下单', detail: '用户填好配送与支付信息点购买，请求携带全部信息经网关进入订单服务。' },
                { layer: '订单服务', label: '写事件并扣库存', detail: '订单服务以事件溯源追加 ORDER_CREATED，调库存服务(KV)扣减库存。' },
                { layer: '订单服务', label: '收到库存响应即回确认', detail: '只要拿到库存服务的成功响应就立刻把下单确认返回给用户。' },
                { layer: '后端(异步)', label: '计费与发货异步进行', detail: '随后异步调用支付 API 计费、调用物流 API 安排发货，各阶段都追加事件。' },
                { layer: '通知服务', label: '全程邮件 + 推送', detail: '通知服务订阅订单事件，在每个阶段发邮件与推送；物流回调时再次通知用户直到送达。' }
            ]
        },

        // ④ 上线部署清单：>=4 good + 1 bad
        deploy: [
            { id: 'dp-merchant-cp', label: '商家库配 CP + 主库带少量副本（高可用）', good: true, why: '商家要求一致性，库存/商品库选 CP；商家规模小无需分片，但主库 + 少量副本保证高可用与读性能。' },
            { id: 'dp-store-ap', label: '店面/搜索库配 AP + 多副本分散在不同机器', good: true, why: '搜索请求海量、可用性优先于一致性，配 AP 并跑多副本分散到不同机器；税费库同样多副本。' },
            { id: 'dp-thumb-cdn', label: '生成缩略图 + 接入 CDN 降图片延迟', good: true, why: '列表用缩略图代替原图，再叠加 CDN，让图片更快送达用户设备；搜索服务还可加内存缓存热门查询。' },
            { id: 'dp-lb-scale', label: '服务前置负载均衡 + 自动扩缩，事件驱动缓冲购买峰值', good: true, why: '服务置于负载均衡之后并按流量自动扩缩；事件驱动架构让订单在消息代理排队，按第三方处理能力消费以扛住峰值。' },
            { id: 'dp-multi-dc', label: '多数据中心 + 全局负载均衡（就近 + 容灾）', good: true, why: '在多个数据中心运行，用全局负载均衡按位置把流量导到最近的数据中心，某中心故障可切换容灾。' },
            { id: 'dp-sync-3rd', label: '下单时同步等待第三方支付与物流返回再确认', good: false, why: '错：第三方响应不可控，同步等待会拖累性能与可用性；应只等库存即确认，计费/发货异步。' }
        ]
    };
})();
