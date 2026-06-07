/**
 * 数据配置 -《Go 全栈电商实战》课程的所有模块和知识点
 *
 * 课程来源：16 章 / 164 课视频字幕（GOTXT/01 ~ GOTXT/16），用 Stripe 从零搭一个电商系统。
 * 粒度约定：项目实战课采用「知识点提炼式」——把课程涉及的核心技术点提炼为知识点，
 *           每个知识点严格映射到具体章节，内容只来自该课字幕，不凭空发挥。
 *
 * 维护说明：
 *   - simulate 字段必须与某个 Simulators.xxx 函数名一致
 *   - 未实现真实动画的知识点，其函数体可暂时调用 pendingSim(mod, 标题, [...要点])
 *   - level: basic | intermediate | advanced（仅用于总览页配色）
 *   - 模块一为「补充·初级」内容（本课默认会 Go 基础），需与正课区分。
 */

const KNOWLEDGE_DATA = {
    // ============ 模块一 · Go 语言基础（补充·初级，非本课直接内容）============
    gobasics: {
        title: "🐹 模块一 · Go 语言基础（补充·初级）",
        topics: {
            "go-var-type": { num: "M1-01", name: "变量、类型与零值", level: "basic", concept: "var/:= 声明变量；未赋值时取类型零值（数值 0、字符串 \"\"、布尔 false、指针 nil）。", scenario: "理解 Go 静态类型与默认值。", simulate: "goVarType" },
            "go-func": { num: "M1-02", name: "函数与多返回值", level: "basic", concept: "Go 函数可返回多个值，惯用 (结果, error) 模式同时返回数据与错误。", scenario: "贯穿全课的函数签名风格。", simulate: "goFunc" },
            "go-struct": { num: "M1-03", name: "结构体 struct", level: "basic", concept: "把多个字段打包成自定义类型，用作数据模型与配置载体。", scenario: "models、application 配置都是 struct。", simulate: "goStruct" },
            "go-slice": { num: "M1-04", name: "切片 slice", level: "basic", concept: "基于底层数组的动态序列，含 len/cap，用 append 增长。", scenario: "存放查询结果列表。", simulate: "goSlice" },
            "go-map": { num: "M1-05", name: "map 映射", level: "basic", concept: "键值对集合，O(1) 查找，常用于模板数据与 JSON 解码目标。", scenario: "template data、配置。", simulate: "goMap" },
            "go-pointer": { num: "M1-06", name: "指针", level: "basic", concept: "保存变量地址，& 取地址、* 解引用，方法接收者常用指针避免拷贝。", scenario: "传递大结构、修改原值。", simulate: "goPointer" },
            "go-interface": { num: "M1-07", name: "接口 interface", level: "intermediate", concept: "接口是方法集合，任何实现了这些方法的类型都隐式满足该接口。", scenario: "数据库抽象、io.Writer。", simulate: "goInterface" },
            "go-method": { num: "M1-08", name: "方法 method", level: "intermediate", concept: "给类型绑定带接收者的函数，(app *application) Handler 即方法。", scenario: "把 handler 挂到 application 上。", simulate: "goMethod" },
            "go-error": { num: "M1-09", name: "错误处理 error", level: "basic", concept: "error 是内建接口，惯用 if err != nil 显式检查并向上传递。", scenario: "全课贯穿的错误处理风格。", simulate: "goError" },
            "go-goroutine": { num: "M1-10", name: "goroutine 与 channel", level: "intermediate", concept: "go 关键字启动轻量并发，channel 在 goroutine 间安全传递数据。", scenario: "WebSocket、并发任务。", simulate: "goGoroutine" },
            "go-module": { num: "M1-11", name: "包与 go mod", level: "basic", concept: "package 组织代码，go mod 管理依赖与版本（go.mod/go.sum）。", scenario: "项目依赖管理。", simulate: "goModule" }
        }
    },

    // ============ 模块二 · Web 应用基础（第 2-3 章）============
    webbasics: {
        title: "🌐 模块二 · Web 应用基础",
        topics: {
            "dev-env": { num: "M2-01", name: "开发环境搭建", level: "basic", concept: "安装 Go、IDE、Stripe 账号、make、MariaDB 与数据库客户端，准备实战环境。", scenario: "第 2 章环境准备。", simulate: "devEnv" },
            "http-server": { num: "M2-02", name: "net/http 搭建服务器", level: "basic", concept: "用 net/http 起一个最简 Web 服务：http.HandleFunc + ListenAndServe。", scenario: "前端 web 应用入口。", simulate: "httpServer" },
            "routing": { num: "M2-03", name: "路由与 render 渲染函数", level: "intermediate", concept: "用第三方路由（chi）注册路径到 handler，并抽出统一的 render 模板渲染函数。", scenario: "组织前端页面路由。", simulate: "routing" },
            "templates": { num: "M2-04", name: "Go template 模板渲染", level: "intermediate", concept: "html/template 解析 .gohtml，支持 base 模板与缓存，渲染动态页面。", scenario: "渲染商品/虚拟终端页。", simulate: "templates" },
            "forms": { num: "M2-05", name: "表单处理", level: "basic", concept: "构建支付表单，前端收集卡号等信息交给 stripe.js 处理。", scenario: "虚拟终端收款表单。", simulate: "forms" },
            "makefile": { num: "M2-06", name: "Makefile 构建", level: "basic", concept: "用 Makefile 定义 build/start/stop 目标，一条命令编译并启动前后端。", scenario: "简化反复编译运行。", simulate: "makefile" }
        }
    },

    // ============ 模块三 · Stripe 支付集成（第 3-4 章）============
    stripe: {
        title: "💳 模块三 · Stripe 支付集成",
        topics: {
            "stripe-arch": { num: "M3-01", name: "Stripe 架构与密钥", level: "basic", concept: "Stripe 用可发布密钥（前端）与私密密钥（后端）分权；敏感卡号永不经过自己服务器。", scenario: "理解 PCI 合规的支付架构。", simulate: "stripeArch" },
            "stripe-js": { num: "M3-02", name: "stripe.js 前端集成", level: "intermediate", concept: "引入 stripe.js，用 Elements 挂载安全卡号输入框，前端直连 Stripe。", scenario: "安全采集银行卡信息。", simulate: "stripeJs" },
            "client-validation": { num: "M3-03", name: "客户端校验", level: "basic", concept: "提交前用 JavaScript 校验表单、禁用按钮、显示处理中状态，防止重复提交。", scenario: "提升支付体验与健壮性。", simulate: "clientValidation" },
            "payment-intent": { num: "M3-04", name: "PaymentIntent 前后端时序", level: "advanced", concept: "前端建卡 → 调后端创建 PaymentIntent → 拿 client_secret → confirmCardPayment 完成扣款。", scenario: "Stripe 一次性收款核心流程。", simulate: "paymentIntent" },
            "receipt": { num: "M3-05", name: "收据生成", level: "basic", concept: "支付成功后把交易信息（卡后四位、金额、银行返回码）渲染成收据页。", scenario: "给客户支付凭证。", simulate: "receipt" },
            "format-currency": { num: "M3-06", name: "formatCurrency 模板函数", level: "basic", concept: "Stripe 金额以分为单位，自定义模板函数把分换算为带货币符号的金额字符串。", scenario: "页面正确显示价格。", simulate: "formatCurrency" }
        }
    },

    // ============ 模块四 · 数据库与模型（第 4 章）============
    database: {
        title: "🗄️ 模块四 · 数据库与模型",
        topics: {
            "db-connect": { num: "M4-01", name: "创建数据库与连接", level: "intermediate", concept: "用 database/sql + 驱动连接 MariaDB，配置连接池并 Ping 验证可用。", scenario: "后端持久化基础。", simulate: "dbConnect" },
            "models": { num: "M4-02", name: "数据模型 models", level: "intermediate", concept: "为 widgets/orders/transactions/customers 建表，并用 struct 一一映射成模型。", scenario: "用代码表达数据库结构。", simulate: "models" },
            "crud-context": { num: "M4-03", name: "CRUD 函数与 context 超时", level: "intermediate", concept: "DBModel 上挂查询方法，每次用 context.WithTimeout 控制查询超时。", scenario: "可靠的数据库访问层。", simulate: "crudContext" },
            "insert-txn-order": { num: "M4-04", name: "插入 transaction 与 order", level: "intermediate", concept: "用 ExecContext + LastInsertId 插入交易和订单记录，返回新主键。", scenario: "落库一笔销售。", simulate: "insertTxnOrder" },
            "save-customer": { num: "M4-05", name: "保存 customer 并整合存库", level: "intermediate", concept: "在 handler 里依次保存 customer、transaction、order，串成完整下单链路。", scenario: "一次支付的完整持久化。", simulate: "saveCustomer" }
        }
    },

    // ============ 模块五 · 订阅与周期扣费（第 5 章）============
    subscription: {
        title: "🔁 模块五 · 订阅与周期扣费",
        topics: {
            "stripe-plan": { num: "M5-01", name: "Stripe Plan 与订阅机制", level: "intermediate", concept: "在 Stripe 后台建按月计费的 Plan/Price，订阅按周期自动扣费，区别于一次性付款。", scenario: "Bronze Plan 月度会员。", simulate: "stripePlan" },
            "subscribe-js": { num: "M5-02", name: "订阅前端 JavaScript", level: "intermediate", concept: "前端先用卡信息创建 PaymentMethod，再把它交给后端发起订阅。", scenario: "会员订阅页交互。", simulate: "subscribeJs" },
            "create-subscribe": { num: "M5-03", name: "创建 customer 并订阅", level: "advanced", concept: "后端用 PaymentMethod 创建 Stripe Customer，再 Subscribe 到指定 Plan。", scenario: "把用户变成订阅客户。", simulate: "createSubscribe" },
            "save-subscription": { num: "M5-04", name: "保存订阅与交易信息", level: "intermediate", concept: "订阅成功后把 customer、订阅交易、order（含 PaymentIntent/subscription id）存库。", scenario: "记录会员订单。", simulate: "saveSubscription" },
            "subscription-receipt": { num: "M5-05", name: "订阅收据页", level: "basic", concept: "为 Bronze Plan 订阅渲染专门的收据确认页。", scenario: "会员订阅凭证。", simulate: "subscriptionReceipt" }
        }
    },

    // ============ 模块六 · 认证与授权（第 6-7 章）============
    auth: {
        title: "🔐 模块六 · 认证与授权",
        topics: {
            "login-flow": { num: "M6-01", name: "登录流程", level: "intermediate", concept: "登录页 JS 把邮箱密码以 JSON POST 到后端 /authenticate，由后端验证。", scenario: "后台管理登录。", simulate: "loginFlow" },
            "write-json": { num: "M6-02", name: "writeJSON 与错误 helper", level: "basic", concept: "封装 writeJSON/readJSON/badRequest/invalidCredentials 等 helper 统一 API 响应。", scenario: "整洁的 JSON API 层。", simulate: "writeJson" },
            "password-match": { num: "M6-03", name: "密码校验 passwordMatches", level: "intermediate", concept: "用 bcrypt.CompareHashAndPassword 比对明文与库里哈希，匹配失败返回无效凭证。", scenario: "安全校验密码。", simulate: "passwordMatch" },
            "token": { num: "M6-04", name: "token 生成与校验", level: "advanced", concept: "登录成功生成随机 token（含明文+哈希+过期），后续请求据此鉴权。", scenario: "无状态 API 鉴权。", simulate: "tokenGenVerify" },
            "token-store": { num: "M6-05", name: "token 存储（DB + localStorage）", level: "intermediate", concept: "token 哈希存数据库便于校验，明文存浏览器 localStorage 供前端携带。", scenario: "跨请求保持登录态。", simulate: "tokenStore" },
            "middleware": { num: "M6-06", name: "中间件保护路由", level: "advanced", concept: "Auth 中间件从 Authorization 头取 token、校验通过才放行受保护的 handler。", scenario: "保护后端 API。", simulate: "authMiddleware" },
            "frontend-auth": { num: "M6-07", name: "前端认证中间件与登出", level: "intermediate", concept: "前端用中间件检查登录态保护页面，登出时清 token 与会话。", scenario: "前端路由守卫。", simulate: "frontendAuth" },
            "session": { num: "M6-08", name: "会话 session 存库", level: "intermediate", concept: "用 scs 会话管理器把 session 存到数据库表，跨重启保持登录。", scenario: "服务端会话持久化。", simulate: "sessionStore" }
        }
    },

    // ============ 模块七 · 邮件与安全（第 8 章）============
    mailsec: {
        title: "📧 模块七 · 邮件与安全",
        topics: {
            "smtp-mail": { num: "M7-01", name: "SMTP 发送邮件 / Mailtrap", level: "intermediate", concept: "用 SMTP 客户端把 HTML/纯文本邮件发到 Mailtrap 沙箱，安全测试发信。", scenario: "密码重置等通知邮件。", simulate: "smtpMail" },
            "url-signer": { num: "M7-02", name: "签名链接 urlsigner", level: "advanced", concept: "用 goalone 给重置链接签名，服务端可校验链接未被篡改。", scenario: "防伪造的重置链接。", simulate: "urlSigner" },
            "password-reset": { num: "M7-03", name: "密码重置流程", level: "intermediate", concept: "用户请求 → 发签名重置邮件 → 打开重置页 → 后端更新 bcrypt 密码。", scenario: "找回密码完整闭环。", simulate: "passwordReset" },
            "reset-expiry": { num: "M7-04", name: "重置链接过期控制", level: "intermediate", concept: "给签名链接设有效期（如 60 分钟），过期校验失败拒绝重置。", scenario: "限制链接时效。", simulate: "resetExpiry" },
            "encryption": { num: "M7-05", name: "加密包 encryption", level: "advanced", concept: "用 AES 加密包对邮件中携带的 email 加解密，进一步锁定重置请求。", scenario: "保护链接内敏感信息。", simulate: "encryption" }
        }
    },

    // ============ 模块八 · 后台管理与运营（第 9-13 章）============
    admin: {
        title: "📊 模块八 · 后台管理与运营",
        topics: {
            "sales-list": { num: "M8-01", name: "销售列表查询与表格", level: "intermediate", concept: "后端 JOIN 查询所有销售 → API 返回 JSON → 前端 fetch 渲染成表格。", scenario: "后台查看所有订单。", simulate: "salesList" },
            "sale-detail": { num: "M8-02", name: "显示单个销售/订阅", level: "intermediate", concept: "点击列表项按 id 查单笔详情，区分一次性销售与订阅展示不同操作。", scenario: "订单详情页。", simulate: "saleDetail" },
            "refund": { num: "M8-03", name: "退款 refund", level: "advanced", concept: "cards 包加 Refund 方法调 Stripe 退款，后端处理后把订单状态改为 refunded。", scenario: "后台一键退款。", simulate: "refund" },
            "cancel-subscription": { num: "M8-04", name: "取消订阅", level: "advanced", concept: "用保存的 subscription id 调 Stripe 取消订阅，并把订单状态改为已取消。", scenario: "后台取消会员。", simulate: "cancelSubscription" },
            "pagination": { num: "M8-05", name: "分页 pagination", level: "intermediate", concept: "数据库用 LIMIT/OFFSET 分页查询，后端返回当前页与总数，前端渲染翻页条。", scenario: "海量订单分页浏览。", simulate: "pagination" },
            "user-crud": { num: "M8-06", name: "用户管理 CRUD", level: "intermediate", concept: "后台增删改查管理员用户：列表、表单回填、保存编辑、删除。", scenario: "管理后台账号。", simulate: "userCrud" },
            "websocket": { num: "M8-07", name: "WebSocket 实时通信", level: "advanced", concept: "用 WebSocket 在服务端与所有浏览器间广播，删除用户时实时把其登出。", scenario: "实时踢出被删用户。", simulate: "websocket" }
        }
    },

    // ============ 模块九 · 微服务与进阶（第 14-16 章）============
    micro: {
        title: "🧩 模块九 · 微服务与进阶",
        topics: {
            "microservice-concept": { num: "M9-01", name: "微服务概念", level: "basic", concept: "把单体拆成各司其职、独立部署、通过网络通信的小服务。", scenario: "理解微服务架构取舍。", simulate: "microserviceConcept" },
            "microservice-build": { num: "M9-02", name: "搭建微服务并接收数据", level: "intermediate", concept: "新建独立的发票微服务，暴露 HTTP 端点接收 JSON 发票数据。", scenario: "拆出发票服务。", simulate: "microserviceBuild" },
            "pdf-invoice": { num: "M9-03", name: "PDF 发票生成", level: "advanced", concept: "微服务用 PDF 库根据订单数据生成 PDF 发票文件。", scenario: "自动开发票。", simulate: "pdfInvoice" },
            "service-call": { num: "M9-04", name: "服务间调用", level: "intermediate", concept: "Widget 售出后主应用通过 HTTP 调用发票微服务，生成并邮寄发票。", scenario: "服务协作完成业务。", simulate: "serviceCall" },
            "validation": { num: "M9-05", name: "数据校验包 validation", level: "intermediate", concept: "封装 Validator 收集字段错误，在 API 后端校验请求数据合法性。", scenario: "统一的输入校验。", simulate: "validation" },
            "grpc-soa": { num: "M9-06", name: "gRPC、SOA 与展望", level: "basic", concept: "对比 REST，介绍 gRPC 高效的服务间通信与 SOA 面向服务架构思想。", scenario: "进阶通信方案展望。", simulate: "grpcSoa" }
        }
    }
};

// ============ 前置知识库（开发环境 + Go 语言预备 + Web/支付概念）============
// 说明：前置知识分两部分——
//   ① 通用预备（开发环境 + Web/支付概念）：学全课之前要会的环境与通识。
//   ② 九个「模块速览」：与 KNOWLEDGE_DATA 的 9 模块 59 个知识点一一对应，
//      每条用通俗话讲清「这是什么 + 有什么用」，并配一个小模拟演示，
//      让学习者在进正课动画前先建立整体印象。
const PREREQUISITE_DATA = {
    env: {
        title: "🛠️ 开发环境（第 2 章）",
        keywords: [
            { id: "go-install", name: "安装 Go", desc: "下载安装 Go SDK、配置 go 命令；用于本地编译运行项目", sim: "goInstall" },
            { id: "ide-setup", name: "IDE 配置", desc: "VS Code / GoLand + Go 插件与模板高亮；让写 Go 更高效", sim: "ideSetupGo" },
            { id: "stripe-account", name: "Stripe 账号", desc: "注册免费账号拿测试公私钥；接入支付的前提", sim: "stripeAccount" },
            { id: "mariadb", name: "MariaDB 与 make", desc: "装数据库、客户端与 make；用于数据持久化与一键构建", sim: "mariadbSetup" }
        ]
    },
    web: {
        title: "🌐 通用 Web 与支付概念",
        keywords: [
            { id: "http-cycle", name: "HTTP 请求-响应", desc: "客户端发请求、服务端回响应的基本循环；理解一切 Web 交互", sim: "httpCycle" },
            { id: "json-api", name: "JSON API", desc: "前后端用 JSON 交换数据；贯穿全课前后端通信", sim: "jsonApi" },
            { id: "client-secret", name: "client_secret", desc: "Stripe 在前端确认支付的临时凭证；支付流程关键", sim: "clientSecret" },
            { id: "bcrypt-pre", name: "bcrypt 哈希", desc: "单向加盐哈希安全存密码；认证模块的基础", sim: "bcryptPre" }
        ]
    },
    m1: {
        title: "🐹 模块一速览 · Go 语言基础",
        keywords: [
            { id: "p-go-var", name: "变量、类型与零值", desc: "var/:= 声明变量，未赋值取零值；读懂全课变量声明", sim: "preGoVarType" },
            { id: "p-go-func", name: "函数与多返回值", desc: "函数可返回 (结果, error)；全课通用的函数签名风格", sim: "preGoFunc" },
            { id: "p-go-struct", name: "结构体 struct", desc: "把多字段打包成自定义类型；数据模型与配置都靠它", sim: "preGoStruct" },
            { id: "p-go-slice", name: "切片 slice", desc: "可 append 增长的动态序列；承载查询结果列表", sim: "preGoSlice" },
            { id: "p-go-map", name: "map 映射", desc: "键值对集合、O(1) 查找；模板数据与 JSON 解码常用", sim: "preGoMap" },
            { id: "p-go-pointer", name: "指针", desc: "保存变量地址、可改原值；方法接收者与传大结构", sim: "preGoPointer" },
            { id: "p-go-interface", name: "接口 interface", desc: "隐式实现的方法集合；解耦依赖、做数据库抽象", sim: "preGoInterface" },
            { id: "p-go-method", name: "方法 method", desc: "带接收者的函数；把 handler 挂到 application 上", sim: "preGoMethod" },
            { id: "p-go-error", name: "错误处理 error", desc: "if err != nil 显式检查并上传；全课错误处理惯例", sim: "preGoError" },
            { id: "p-go-conc", name: "goroutine 与 channel", desc: "go 启并发、channel 传数据；WebSocket 与并发任务的基础", sim: "preGoConcurrency" },
            { id: "p-go-mod", name: "包与 go mod", desc: "package 组织代码、go mod 管依赖；项目工程化基础", sim: "preGoModule" }
        ]
    },
    m2: {
        title: "🌐 模块二速览 · Web 应用基础",
        keywords: [
            { id: "p-dev-env", name: "开发环境搭建", desc: "装齐 Go/IDE/Stripe/make/MariaDB；实战前的准备", sim: "preDevEnv" },
            { id: "p-http-server", name: "net/http 服务器", desc: "用标准库起最简 Web 服务；前端应用入口", sim: "preHttpServer" },
            { id: "p-routing", name: "路由与 render", desc: "chi 把路径分给 handler + 统一渲染函数；组织页面", sim: "preRouting" },
            { id: "p-templates", name: "Go template 渲染", desc: "html/template 渲染动态页；渲染商品/收据页", sim: "preTemplates" },
            { id: "p-forms", name: "表单处理", desc: "收集用户输入交给后端；虚拟终端收款表单", sim: "preForms" },
            { id: "p-makefile", name: "Makefile 构建", desc: "定义 build/start/stop 目标；一键编译运行", sim: "preMakefile" }
        ]
    },
    m3: {
        title: "💳 模块三速览 · Stripe 支付",
        keywords: [
            { id: "p-stripe-arch", name: "Stripe 架构与密钥", desc: "公钥前端、私钥后端，卡号不过自家服务器；PCI 合规根基", sim: "preStripeArch" },
            { id: "p-stripe-js", name: "stripe.js 集成", desc: "用 Elements 挂安全卡号框；安全采集卡信息", sim: "preStripeJs" },
            { id: "p-client-valid", name: "客户端校验", desc: "提交前校验并防重复点击；提升支付体验与健壮性", sim: "preClientValidation" },
            { id: "p-payment-intent", name: "PaymentIntent 时序", desc: "建卡→后端创建意图→client_secret→确认扣款；一次性收款核心", sim: "prePaymentIntent" },
            { id: "p-receipt", name: "收据生成", desc: "支付成功渲染凭证页；给客户支付凭证", sim: "preReceipt" },
            { id: "p-format-currency", name: "formatCurrency", desc: "把「分」换算成带符号金额；页面正确显示价格", sim: "preFormatCurrency" }
        ]
    },
    m4: {
        title: "🗄️ 模块四速览 · 数据库与模型",
        keywords: [
            { id: "p-db-connect", name: "连接数据库", desc: "database/sql 连 MariaDB、Ping 验证；后端持久化基础", sim: "preDbConnect" },
            { id: "p-models", name: "数据模型 models", desc: "每张表配一个 struct；用代码表达数据库结构", sim: "preModels" },
            { id: "p-crud-ctx", name: "CRUD 与 context", desc: "查询挂 DBModel、带超时；可靠的数据库访问", sim: "preCrudContext" },
            { id: "p-insert", name: "插入交易与订单", desc: "ExecContext+LastInsertId 拿主键；落库一笔销售", sim: "preInsertTxnOrder" },
            { id: "p-save-customer", name: "保存客户并串联", desc: "customer→transaction→order 顺序落库；完整下单链路", sim: "preSaveCustomer" }
        ]
    },
    m5: {
        title: "🔁 模块五速览 · 订阅扣费",
        keywords: [
            { id: "p-stripe-plan", name: "Stripe Plan 订阅", desc: "按月计费方案、自动续费；会员月卡机制", sim: "preStripePlan" },
            { id: "p-subscribe-js", name: "订阅前端 JS", desc: "先建 PaymentMethod 再交后端；会员订阅页交互", sim: "preSubscribeJs" },
            { id: "p-create-sub", name: "创建客户并订阅", desc: "用 PaymentMethod 建 Customer 再订阅 Plan；把用户变订阅客户", sim: "preCreateSubscribe" },
            { id: "p-save-sub", name: "保存订阅信息", desc: "存 customer/订阅交易/order；记录会员订单", sim: "preSaveSubscription" },
            { id: "p-sub-receipt", name: "订阅收据页", desc: "渲染会员订阅确认页；会员凭证", sim: "preSubscriptionReceipt" }
        ]
    },
    m6: {
        title: "🔐 模块六速览 · 认证与授权",
        keywords: [
            { id: "p-login", name: "登录流程", desc: "邮箱密码 JSON POST 后端认证；后台登录起点", sim: "preLoginFlow" },
            { id: "p-write-json", name: "writeJSON helper", desc: "统一读写 JSON 与错误响应；整洁的 API 层", sim: "preWriteJson" },
            { id: "p-pwd-match", name: "密码校验", desc: "bcrypt 比对哈希与明文；安全校验密码", sim: "prePasswordMatch" },
            { id: "p-token", name: "token 生成校验", desc: "随机明文+哈希+过期；无状态 API 鉴权", sim: "preTokenGen" },
            { id: "p-token-store", name: "token 存储", desc: "哈希存库、明文存 localStorage；跨请求保持登录", sim: "preTokenStore" },
            { id: "p-auth-mw", name: "中间件保护路由", desc: "从 Bearer 头校验 token 才放行；保护后端 API", sim: "preAuthMiddleware" },
            { id: "p-frontend-auth", name: "前端守卫与登出", desc: "session 查登录态、登出清 token；前端路由守卫", sim: "preFrontendAuth" },
            { id: "p-session", name: "会话 session 存库", desc: "scs 把 session 存数据库；重启不丢登录态", sim: "preSessionStore" }
        ]
    },
    m7: {
        title: "📧 模块七速览 · 邮件与安全",
        keywords: [
            { id: "p-smtp", name: "SMTP 发邮件", desc: "SMTP 发到 Mailtrap 沙箱测试；密码重置等通知", sim: "preSmtpMail" },
            { id: "p-url-signer", name: "签名链接", desc: "goalone 给链接签名防篡改；防伪造重置链接", sim: "preUrlSigner" },
            { id: "p-pwd-reset", name: "密码重置流程", desc: "发邮件→重置页→更新 bcrypt 密码；找回密码闭环", sim: "prePasswordReset" },
            { id: "p-reset-expiry", name: "重置链接过期", desc: "给签名链接设有效期；限制链接时效", sim: "preResetExpiry" },
            { id: "p-encryption", name: "加密包 AES", desc: "AES 加解密邮件里的 email；保护链接内敏感信息", sim: "preEncryption" }
        ]
    },
    m8: {
        title: "📊 模块八速览 · 后台运营",
        keywords: [
            { id: "p-sales-list", name: "销售列表", desc: "JOIN 查询→API→前端表格；后台看所有订单", sim: "preSalesList" },
            { id: "p-sale-detail", name: "单笔详情", desc: "按 id 查单笔、区分销售/订阅；订单详情页", sim: "preSaleDetail" },
            { id: "p-refund", name: "退款", desc: "调 Stripe 退款、改状态 refunded；后台一键退款", sim: "preRefund" },
            { id: "p-cancel-sub", name: "取消订阅", desc: "sub.Update 本期末取消；后台取消会员", sim: "preCancelSub" },
            { id: "p-pagination", name: "分页", desc: "LIMIT/OFFSET 切块取、翻页条；海量订单浏览", sim: "prePagination" },
            { id: "p-user-crud", name: "用户管理", desc: "管理员账号增删改查；管理后台账号", sim: "preUserCrud" },
            { id: "p-websocket", name: "WebSocket 实时", desc: "服务端广播、删用户即时登出；实时踢出", sim: "preWebsocket" }
        ]
    },
    m9: {
        title: "🧩 模块九速览 · 微服务进阶",
        keywords: [
            { id: "p-micro-concept", name: "微服务概念", desc: "拆成独立部署的小服务；理解架构取舍", sim: "preMicroConcept" },
            { id: "p-micro-build", name: "搭建微服务", desc: "独立服务暴露 HTTP 收 JSON；拆出发票服务", sim: "preMicroBuild" },
            { id: "p-pdf", name: "PDF 发票", desc: "按订单数据生成 PDF；自动开发票", sim: "prePdfInvoice" },
            { id: "p-service-call", name: "服务间调用", desc: "主应用 HTTP 调微服务；服务协作完成业务", sim: "preServiceCall" },
            { id: "p-validation", name: "数据校验", desc: "Validator 收集字段错误；统一输入校验", sim: "preValidation" },
            { id: "p-grpc", name: "gRPC 与 SOA", desc: "比 REST 高效的通信与面向服务架构；进阶展望", sim: "preGrpcSoa" }
        ]
    }
};

if (typeof module !== 'undefined') module.exports = { KNOWLEDGE_DATA, PREREQUISITE_DATA };
