/**
 * 数据配置 - 《Next.js 全栈框架》课程的所有模块和知识点
 *
 * 课程来源：23 章视频字幕（h:\全栈\RN\01 ~ 23，名为 RN 实为 Maximilian 的完整 Next.js 课程），
 *           概念级全覆盖、重叠去重合并，归并为 12 大模块、100 个知识点。
 * 注意：课程同时覆盖 App Router（新）与 Pages Router（旧）两套体系，本数据已分清归类。
 *
 * 粒度约定：每个核心技术概念对应一个知识点；同一概念在 App/Pages 两套或多个项目里
 *           反复出现时，归并到同一知识点（内容只来自对应课字幕，不偏离教程）。
 *
 * 维护说明：
 *   - simulate 字段必须与某个 Simulators.xxx 函数名一致
 *   - 未实现真实动画的知识点，其函数体可暂时调用 pendingSim(mod, 标题, [...要点])
 *   - level: basic | intermediate | advanced（仅用于总览页配色）
 *   - srt 字段记录该知识点覆盖的真实课次，便于追溯「不偏离教程」
 */

const KNOWLEDGE_DATA = {
    // ============ 模块 1：React 基础（复习/补充）第 2 章 ============
    react: {
        title: "⚛️ 模块一 · React 基础（复习）",
        topics: {
            "react-what": { num: "M1-01", name: "React 是什么 & SPA 原理", level: "basic", srt: "02/003,040,041,042,043", concept: "React 是构建用户界面的声明式库，通过虚拟 DOM 差异更新真实 DOM；单页应用 SPA 在客户端切换视图而不整页刷新。", scenario: "理解 React 与 SPA 的运行模型。", simulate: "reactWhat" },
            "react-project": { num: "M1-02", name: "创建项目 & 工程结构", level: "basic", srt: "02/004,005,006,044,047", concept: "用 Vite/CRA 脚手架创建项目；src 入口、组件树、package.json 依赖与脚本构成基本工程结构。", scenario: "从零起步一个 React 项目。", simulate: "reactProject" },
            "components-jsx": { num: "M1-03", name: "组件与 JSX、动态值", level: "basic", srt: "02/007,008,009,048,049,051", concept: "组件是返回 JSX 的函数；JSX 用 {} 嵌入动态表达式，最终被编译为 createElement 调用。", scenario: "构建可复用 UI 单元。", simulate: "componentsJsx" },
            "props-reuse": { num: "M1-04", name: "props 与组件复用", level: "basic", srt: "02/010,011,050,053,061", concept: "父组件通过属性把数据传给子组件，子组件用 props 接收，实现同一组件多处复用。", scenario: "数据自上而下传递。", simulate: "propsReuse" },
            "css-modules": { num: "M1-05", name: "CSS Modules 样式作用域", level: "basic", srt: "02/012,059", concept: "*.module.css 让类名局部作用域化，编译为唯一类名，避免全局样式冲突。", scenario: "组件级样式隔离。", simulate: "cssModulesReact" },
            "events": { num: "M1-06", name: "事件处理", level: "basic", srt: "02/015,052", concept: "用 onClick 等合成事件绑定函数，传函数引用而非调用结果。", scenario: "响应用户交互。", simulate: "eventsReact" },
            "state-usestate": { num: "M1-07", name: "state 与 useState", level: "intermediate", srt: "02/016,023,054,055,071", concept: "useState 让组件拥有可变状态，setState 触发重渲染；依赖先前状态时用函数式更新。", scenario: "让 UI 随数据变化。", simulate: "stateUseState" },
            "lifting-children": { num: "M1-08", name: "状态提升 & children prop", level: "intermediate", srt: "02/017,018,062", concept: "把共享状态上提到最近公共父组件；children prop 让组件包裹任意内容形成包装组件。", scenario: "兄弟组件共享数据、构建容器组件。", simulate: "liftingChildren" },
            "conditional-list": { num: "M1-09", name: "条件渲染 & 列表渲染", level: "intermediate", srt: "02/019,024,060", concept: "用三元/&& 按条件渲染；用 map 渲染列表并给每项加 key 帮助 diff。", scenario: "动态渲染集合与分支 UI。", simulate: "conditionalList" },
            "forms": { num: "M1-10", name: "表单提交与受控输入", level: "intermediate", srt: "02/021,022,063,064", concept: "受控组件用 state 同步输入值；提交时 preventDefault 阻止默认刷新再处理数据。", scenario: "采集用户输入。", simulate: "formsReact" },
            "effect-fetch": { num: "M1-11", name: "HTTP 请求 + useEffect + 加载态", level: "intermediate", srt: "02/025,026,027,028,065,066,068,069", concept: "useEffect 处理副作用，在挂载后发起 fetch，用 loading/error 状态管理请求生命周期。", scenario: "从后端获取与提交数据。", simulate: "effectFetch" },
            "react-router": { num: "M1-12", name: "React Router 路由与导航", level: "intermediate", srt: "02/029-036,057,058,067", concept: "react-router 在客户端按路径渲染组件，含嵌套/布局路由、Link 与编程式导航、loader/action、动态路由。", scenario: "纯客户端路由（对比 Next 文件路由）。", simulate: "reactRouter" },
            "react-context": { num: "M1-13", name: "React Context", level: "intermediate", srt: "02/070,072,073", concept: "Context 跨层级共享状态，避免逐层透传 props；Provider 提供值，useContext 消费。", scenario: "全局状态（主题、购物车）。", simulate: "reactContext" }
        }
    },

    // ============ 模块 2：Next.js 入门与 App Router 基础 第 1、3、22 章 ============
    intro: {
        title: "🚀 模块二 · Next.js 入门与 App Router 基础",
        topics: {
            "nextjs-what": { num: "M2-01", name: "Next.js 是什么 / 为何用 / 核心特性", level: "basic", srt: "01/002,003,22/002,003,004,005", concept: "Next.js 是基于 React 的全栈框架，提供服务端渲染、文件路由、全栈能力、优化与约定优于配置。", scenario: "理解为何在 React 之上用 Next。", simulate: "nextjsWhat" },
            "create-next": { num: "M2-02", name: "创建 Next 项目 & 结构剖析", level: "basic", srt: "01/004,005,006,22/006,008", concept: "create-next-app 脚手架；app/ 或 pages/ 目录、约定文件、next.config 构成项目骨架。", scenario: "起步一个 Next 项目。", simulate: "createNext" },
            "router-vs-router": { num: "M2-03", name: "Pages Router vs App Router 两套体系", level: "basic", srt: "01/007,22/007", concept: "App Router（app/，RSC、layout、Server Actions）是新体系；Pages Router（pages/，getStaticProps 等）是旧体系，两者并存。", scenario: "分清两套路由模型。", simulate: "routerVsRouter" },
            "file-routing": { num: "M2-04", name: "文件路由 & 新增路由", level: "basic", srt: "03/002,003,004,22/009", concept: "app 目录下的文件夹即路由段，page.js 暴露页面，新增文件夹即新增 URL。", scenario: "用文件系统定义页面。", simulate: "fileRouting" },
            "navigation": { num: "M2-05", name: "页面间导航（Link 错与对）", level: "basic", srt: "03/005,22/013", concept: "用 <Link> 客户端导航保留 SPA 体验，用 <a> 会整页刷新丢失状态。", scenario: "页面跳转。", simulate: "navigationApp" },
            "pages-layouts": { num: "M2-06", name: "页面与布局 layout", level: "intermediate", srt: "03/006,013,014", concept: "layout.js 包裹其路由段下所有页面，导航时布局保持不重渲，可嵌套。", scenario: "共享导航栏/页脚。", simulate: "pagesLayouts" },
            "reserved-files": { num: "M2-07", name: "保留文件名约定 & 项目组织", level: "intermediate", srt: "03/007", concept: "page/layout/loading/error/not-found 等保留文件名各有职责，自定义组件可任意命名共存。", scenario: "组织 Next 项目文件。", simulate: "reservedFiles" },
            "dynamic-routes-app": { num: "M2-08", name: "动态路由与路由参数", level: "intermediate", srt: "03/009,22/011,012", concept: "[id] 文件夹定义动态段，页面通过 params 接收实际值。", scenario: "详情页等参数化路由。", simulate: "dynamicRoutesApp" }
        }
    },

    // ============ 模块 3：Server Components 与数据获取 第 3、5、4 章·重点动画 ============
    server: {
        title: "🖥️ 模块三 · Server Components 与数据获取",
        topics: {
            "rsc-concept": { num: "M3-01", name: "RSC 与文件路由原理", level: "intermediate", srt: "03/003,020", concept: "App Router 中组件默认是 React Server Components，在服务端渲染为 HTML 后下发，不带 JS 到客户端。", scenario: "理解服务端组件渲染模型。", simulate: "rscConcept" },
            "server-vs-client": { num: "M3-02", name: "Server vs Client Components 何时用谁", level: "intermediate", srt: "03/020,021,04/013,05/005", concept: "默认 Server Component；需要交互/状态/浏览器 API 时用 'use client' 标记，尽量把客户端边界下推到叶子。", scenario: "划分服务端/客户端边界。", simulate: "serverVsClient" },
            "server-fetch": { num: "M3-03", name: "服务端数据获取（直连数据源）", level: "intermediate", srt: "03/024,05/004", concept: "Server Component 可写 async 直接 await 数据库/API，数据在服务端取好再渲染，无需客户端额外请求。", scenario: "服务端取数渲染页面。", simulate: "serverFetch" },
            "client-fetch": { num: "M3-04", name: "客户端数据获取", level: "intermediate", srt: "05/003", concept: "在 Client Component 用 useEffect+fetch 或 SWR 取数，请求发生在浏览器，伴随加载态。", scenario: "需要客户端实时/交互数据。", simulate: "clientFetch" },
            "db-integration": { num: "M3-05", name: "SQLite/数据库集成 & 整库迁移", level: "intermediate", srt: "03/023,05/007", concept: "用 better-sqlite3 等在服务端连库读写，把硬编码/后端数据迁移到本地数据库直接查询。", scenario: "全栈数据持久化。", simulate: "dbIntegration" },
            "loading-ui": { num: "M3-06", name: "loading.js 加载态", level: "basic", srt: "03/025,05/006", concept: "loading.js 在同级页面数据加载时自动作为后备 UI 显示，基于 Suspense 实现。", scenario: "页面级加载占位。", simulate: "loadingUi" },
            "suspense-stream": { num: "M3-07", name: "Suspense 与流式响应", level: "advanced", srt: "03/026,05/008", concept: "用 <Suspense> 包裹慢组件，先把外壳流式发给浏览器，数据就绪后再补流对应片段，细粒度加载。", scenario: "局部慢数据不阻塞整页。", simulate: "suspenseStream" },
            "error-notfound": { num: "M3-08", name: "错误处理 error & not-found", level: "intermediate", srt: "03/027,028,030", concept: "error.js 捕获渲染错误显示后备并提供 reset；notFound() 抛出由 not-found.js 兜底显示 404。", scenario: "优雅处理异常与缺失。", simulate: "errorNotfound" }
        }
    },

    // ============ 模块 4：Server Actions 与表单 第 3、6 章·重点动画 ============
    actions: {
        title: "📨 模块四 · Server Actions 与表单",
        topics: {
            "mutation-options": { num: "M4-01", name: "表单与变更选项分析", level: "intermediate", srt: "06/002,003", concept: "提交数据可走 API 路由 + 客户端 fetch，或用 Server Actions 直接在服务端处理 form action。", scenario: "选择数据变更方案。", simulate: "mutationOptions" },
            "server-actions": { num: "M4-02", name: "Server Actions 表单提交", level: "advanced", srt: "03/035,06/004", concept: "用 'use server' 标记的异步函数作为 <form action>，提交时在服务端执行，无需手写 API 端点。", scenario: "服务端处理表单。", simulate: "serverActions" },
            "actions-separate": { num: "M4-03", name: "Server Actions 独立文件存放", level: "intermediate", srt: "03/036,06/010", concept: "把 'use server' 函数放到独立文件（顶部 'use server'），供 Client Component 安全导入调用。", scenario: "组织与复用 Actions。", simulate: "actionsSeparate" },
            "image-upload": { num: "M4-04", name: "图片选择器 & 上传存储", level: "advanced", srt: "03/031,032,033,038,06/012", concept: "自定义图片输入组件做预览，Server Action 接收 File，存储到云/磁盘并把路径写入数据库。", scenario: "文件上传场景。", simulate: "imageUpload" },
            "slug-xss": { num: "M4-05", name: "slug 生成 & XSS 防护", level: "intermediate", srt: "03/037", concept: "用 slugify 生成 URL 友好标识，用 xss 库清洗用户富文本，防止脚本注入。", scenario: "安全存储用户内容。", simulate: "slugXss" },
            "useformstatus": { num: "M4-06", name: "useFormStatus 提交状态", level: "intermediate", srt: "03/039,06/006", concept: "useFormStatus 在表单子组件读取 pending 状态，提交期间禁用按钮/显示加载。", scenario: "提交反馈。", simulate: "useFormStatusSim" },
            "useformstate": { num: "M4-07", name: "useFormState 服务端校验", level: "advanced", srt: "03/040,042,06/008,009", concept: "useFormState（useActionState）把 Action 返回值回传组件，用于显示服务端校验错误并保留输入。", scenario: "表单校验与错误回显。", simulate: "useFormStateSim" },
            "action-trigger": { num: "M4-08", name: "Server Action 替代触发方式", level: "intermediate", srt: "06/013", concept: "除 form action 外，可用 startTransition/手动调用、bind 传参等方式触发 Server Action。", scenario: "非表单场景调用 Action。", simulate: "actionTrigger" },
            "revalidate": { num: "M4-09", name: "缓存重新验证 revalidate", level: "advanced", srt: "03/043,044,045,06/014,016", concept: "生产构建会缓存页面；变更后用 revalidatePath/revalidateTag 让缓存失效以显示新数据；勿把文件存本地磁盘。", scenario: "变更后刷新缓存数据。", simulate: "revalidateSim" },
            "optimistic": { num: "M4-10", name: "乐观更新 useOptimistic", level: "advanced", srt: "06/015", concept: "useOptimistic 在 Action 完成前先乐观地更新 UI，失败再回滚，提升交互即时感。", scenario: "点赞/投票等即时反馈。", simulate: "optimisticSim" }
        }
    },

    // ============ 模块 5：高级路由 第 4 章·重点动画 ============
    routing: {
        title: "🧭 模块五 · 高级路由",
        topics: {
            "notfound-page": { num: "M5-01", name: "Not Found 错误与页面", level: "intermediate", srt: "04/006", concept: "notFound() 触发最近的 not-found.js；可在布局/页面层定制不同的未找到提示。", scenario: "资源缺失提示。", simulate: "notfoundPage" },
            "parallel-routes": { num: "M5-02", name: "并行路由 parallel routes", level: "advanced", srt: "04/007,008", concept: "用 @slot 命名插槽在同一布局并行渲染多个独立页面区域，各自有自己的加载/错误态。", scenario: "仪表盘多区并行。", simulate: "parallelRoutes" },
            "catch-all": { num: "M5-03", name: "catch-all 路由 & 多段处理", level: "advanced", srt: "04/009,010", concept: "[...slug] 捕获任意多段路径，[[...slug]] 可选捕获含空路径，params 得到段数组。", scenario: "文档/筛选等多段 URL。", simulate: "catchAll" },
            "route-error": { num: "M5-04", name: "路由相关错误 & error 页", level: "intermediate", srt: "04/011,012", concept: "渲染期抛错冒泡到最近 error.js（Client Component），提供 error 与 reset 重试。", scenario: "段级错误边界。", simulate: "routeError" },
            "nested-dynamic": { num: "M5-05", name: "动态路由内嵌套路由", level: "intermediate", srt: "04/014", concept: "在 [id] 动态段内继续建子路由文件夹，形成 /news/[id]/image 等嵌套结构。", scenario: "详情页下的子页面。", simulate: "nestedDynamic" },
            "intercepting": { num: "M5-06", name: "拦截路由 intercepting routes", level: "advanced", srt: "04/015,016", concept: "用 (.)、(..) 约定拦截导航，在当前上下文（如模态框）显示目标页，直接访问 URL 仍是完整页。", scenario: "图片/详情模态预览。", simulate: "intercepting" },
            "route-groups": { num: "M5-07", name: "路由组 route groups", level: "intermediate", srt: "04/020", concept: "(group) 文件夹只用于组织与共享布局，不出现在 URL 中。", scenario: "按区域分组布局而不影响路径。", simulate: "routeGroups" },
            "handlers-middleware": { num: "M5-08", name: "Route Handlers（API）& 中间件", level: "advanced", srt: "04/021,022", concept: "route.js 用 GET/POST 等导出构建 API 端点；middleware.js 在请求到达路由前拦截、重定向或改写。", scenario: "App Router 下的 API 与请求拦截。", simulate: "handlersMiddleware" }
        }
    },

    // ============ 模块 6：Next.js 缓存机制 第 7 章·重点动画 ============
    caching: {
        title: "💾 模块六 · Next.js 缓存机制",
        topics: {
            "cache-overview": { num: "M6-01", name: "四种缓存类型总览", level: "intermediate", srt: "07/002", concept: "Next 有四层缓存：请求记忆化、数据缓存、全路由缓存、路由器缓存，分别作用于不同阶段。", scenario: "建立缓存全局观。", simulate: "cacheOverview" },
            "request-memo": { num: "M6-02", name: "请求记忆化 Request Memoization", level: "advanced", srt: "07/004,009", concept: "同一次渲染中对相同 fetch 的重复调用会被自动去重，只真正请求一次，可为自定义数据源用 cache() 实现。", scenario: "同一渲染内复用请求。", simulate: "requestMemo" },
            "data-cache": { num: "M6-03", name: "数据缓存 Data Cache & 设置", level: "advanced", srt: "07/005,006,010", concept: "fetch 结果跨请求持久缓存，用 cache/next.revalidate 选项控制，可设时间或不缓存。", scenario: "控制数据新鲜度。", simulate: "dataCache" },
            "full-route-cache": { num: "M6-04", name: "全路由缓存 Full Route Cache", level: "advanced", srt: "07/007", concept: "构建期静态渲染的路由其 HTML/RSC 负载被缓存，请求直接命中；动态渲染则跳过。", scenario: "静态页极速响应。", simulate: "fullRouteCache" },
            "on-demand": { num: "M6-05", name: "按需失效 revalidatePath/Tag", level: "advanced", srt: "07/008,011", concept: "数据变更后用 revalidatePath 或 revalidateTag 精准清除相关缓存，下次请求重新生成。", scenario: "内容更新后及时生效。", simulate: "onDemand" }
        }
    },

    // ============ 模块 7：图片与元数据优化 第 8 章 ============
    images: {
        title: "🖼️ 模块七 · 图片与元数据优化",
        topics: {
            "next-image": { num: "M7-01", name: "Next Image 组件原理与用法", level: "basic", srt: "08/002,003", concept: "next/image 自动做懒加载、响应式 srcset、格式转换与防布局抖动，替代原生 <img>。", scenario: "优化页面图片。", simulate: "nextImage" },
            "image-size": { num: "M7-02", name: "控制尺寸 & priority & 未知尺寸", level: "intermediate", srt: "08/004,005,006", concept: "静态导入图片自带宽高；远程图需显式 width/height 或 fill；priority 预加载首屏关键图。", scenario: "处理各种图片来源。", simulate: "imageSize" },
            "image-fill": { num: "M7-03", name: "fill 属性与 CSS", level: "intermediate", srt: "08/007", concept: "fill 让图片填满相对定位的父容器，配合 object-fit 控制裁剪方式。", scenario: "尺寸未知的容器填充图。", simulate: "imageFill" },
            "image-loader": { num: "M7-04", name: "图片 loader 与 Cloudinary", level: "advanced", srt: "08/008", concept: "自定义 loader 把 src 改写为 CDN（如 Cloudinary）按需裁剪的 URL，交给第三方处理图片。", scenario: "接入图片 CDN。", simulate: "imageLoader" },
            "metadata": { num: "M7-05", name: "静态/动态/布局元数据 metadata", level: "intermediate", srt: "08/009,010,011,012", concept: "导出 metadata 对象设静态元数据，generateMetadata 函数生成动态元数据，布局元数据被子页合并覆盖。", scenario: "SEO 与社交分享卡片。", simulate: "metadataSim" }
        }
    },

    // ============ 模块 8：认证 第 9、21 章 ============
    auth: {
        title: "🔐 模块八 · 认证",
        topics: {
            "auth-theory": { num: "M8-01", name: "认证原理（React/Next）", level: "intermediate", srt: "09/007,21/003", concept: "认证 = 登录后服务端发放凭证（session/token），后续请求携带凭证证明身份，服务端校验。", scenario: "理解认证全流程。", simulate: "authTheory" },
            "signup-validate": { num: "M8-02", name: "用户注册：提取与校验输入", level: "intermediate", srt: "09/003,21/006,007", concept: "从表单提取邮箱密码，做服务端格式与长度校验，校验通过才进入存储。", scenario: "注册入口。", simulate: "signupValidate" },
            "password-hash": { num: "M8-03", name: "密码哈希 & 正确存储 & 去重", level: "advanced", srt: "09/004,005,006,21/008", concept: "绝不存明文密码，用 bcrypt 加盐哈希；插入前检查邮箱唯一，避免重复注册。", scenario: "安全存储凭证。", simulate: "passwordHash" },
            "auth-package": { num: "M8-04", name: "Lucia 实例 & next-auth 选型", level: "advanced", srt: "09/008,009,21/005,009", concept: "用成熟库管理认证：App Router 用 Lucia 创建实例，Pages Router 用 next-auth 配置 Credentials Provider。", scenario: "选择并初始化认证库。", simulate: "authPackage" },
            "session-cookie": { num: "M8-05", name: "session 与 cookie 配置", level: "advanced", srt: "09/010,011", concept: "登录成功创建 session 记录，把 sessionId 写入 HttpOnly cookie 下发浏览器。", scenario: "维持登录态。", simulate: "sessionCookie" },
            "verify-session": { num: "M8-06", name: "验证会话 & 管理会话", level: "advanced", srt: "09/012,21/011,016", concept: "每次请求读取 cookie 中的 session 校验有效性，前端用 SessionProvider 读取当前用户。", scenario: "确认用户身份。", simulate: "verifySession" },
            "route-protect": { num: "M8-07", name: "路由保护（客户端/服务端守卫）", level: "advanced", srt: "09/013,21/013,014,015", concept: "服务端守卫在渲染前校验会话并重定向；客户端守卫在组件内检查 session 决定是否跳转。", scenario: "保护需登录页面。", simulate: "routeProtect" },
            "login-logout": { num: "M8-08", name: "登录 / 登出", level: "intermediate", srt: "09/014,015,016,019,21/010,012", concept: "登录走 Server Action 或 signin 请求建会话；登出销毁 session 并清除 cookie；用查询参数切换登录/注册模式。", scenario: "完整登录登出闭环。", simulate: "loginLogout" },
            "protect-api-changepw": { num: "M8-09", name: "保护 API 路由 & 改密码", level: "advanced", srt: "21/018,019,020", concept: "在 API 路由内先校验 session 再处理；改密码需校验旧密码、哈希新密码后更新。", scenario: "保护接口与敏感操作。", simulate: "protectApiChangepw" }
        }
    },

    // ============ 模块 9：Pages Router 路由体系 第 11、12、22 章 ============
    pagesrouter: {
        title: "📄 模块九 · Pages Router 路由体系",
        topics: {
            "pages-file-routing": { num: "M9-01", name: "Pages 文件路由原理 & 首个页面", level: "basic", srt: "11/005,006,007,22/004,015", concept: "pages 目录下文件名即路由，index.js 对应根，文件默认导出的组件即页面。", scenario: "旧体系建页面。", simulate: "pagesFileRouting" },
            "pages-nested": { num: "M9-02", name: "嵌套路径与路由", level: "basic", srt: "11/008,22/010", concept: "用文件夹嵌套形成多级路径，如 pages/portfolio/list.js → /portfolio/list。", scenario: "多级页面结构。", simulate: "pagesNested" },
            "pages-dynamic": { num: "M9-03", name: "动态路径与提取参数", level: "intermediate", srt: "11/009,010,22/012", concept: "[id].js 定义动态路由，用 useRouter().query 或服务端 context.params 提取参数。", scenario: "参数化详情页。", simulate: "pagesDynamic" },
            "pages-nested-dynamic": { num: "M9-04", name: "嵌套动态路由", level: "intermediate", srt: "11/011", concept: "用 [...] 文件夹嵌套构建 /clients/[id]/[project] 这类多动态段路由。", scenario: "多级动态结构。", simulate: "pagesNestedDynamic" },
            "pages-catch-all": { num: "M9-05", name: "catch-all 路由（Pages）", level: "intermediate", srt: "11/012,12/015", concept: "[...slug].js 捕获任意段，query.slug 得到段数组，用于筛选等灵活路径。", scenario: "可变段 URL。", simulate: "pagesCatchAll" },
            "pages-link": { num: "M9-06", name: "Link 导航 & href 写法", level: "basic", srt: "11/013,014,015,22/013", concept: "next/link 客户端导航；href 可为字符串或 {pathname,query} 对象形式。", scenario: "页面跳转。", simulate: "pagesLink" },
            "pages-programmatic": { num: "M9-07", name: "编程式导航", level: "intermediate", srt: "11/016,12/014,22/019", concept: "useRouter().push() 在事件回调里以代码方式跳转，可携带查询参数。", scenario: "提交后跳转。", simulate: "pagesProgrammatic" },
            "pages-404-app": { num: "M9-08", name: "自定义 404 & _app 布局包装", level: "intermediate", srt: "11/017,12/011,22/018", concept: "pages/404.js 自定义未找到页；_app.js 包裹所有页面用于全局布局与状态。", scenario: "全局壳与错误页。", simulate: "pages404App" },
            "events-project": { num: "M9-09", name: "Events 项目串联（页面/组件/筛选）", level: "intermediate", srt: "12/002-013,016", concept: "用 Events 实战把页面、组件拆分、按钮图标、详情动态路由、布局、筛选表单串成完整应用。", scenario: "Pages Router 综合实战。", simulate: "eventsProject" }
        }
    },

    // ============ 模块 10：Pages Router 数据获取与预渲染 第 13、14、22 章·重点动画 ============
    prerender: {
        title: "📦 模块十 · Pages Router 数据获取与预渲染",
        topics: {
            "prerender-concept": { num: "M10-01", name: "传统数据获取问题 & 预渲染原理", level: "intermediate", srt: "13/002,003,005,008,22/003,021", concept: "纯客户端取数有空屏与 SEO 问题；Next 默认预渲染页面，先发带数据的 HTML 再注水（hydration）。", scenario: "理解为何要预渲染。", simulate: "prerenderConcept" },
            "getstaticprops": { num: "M10-02", name: "getStaticProps（SSG）", level: "intermediate", srt: "13/004,006,011,22/022,023", concept: "getStaticProps 在构建期运行取数，把 props 注入页面，生成静态 HTML，访问极快。", scenario: "数据不常变的页面。", simulate: "getStaticPropsSim" },
            "server-side-code": { num: "M10-03", name: "服务端代码 & 文件系统", level: "intermediate", srt: "13/007,14/005", concept: "getStaticProps 内的代码只在服务端运行，可读文件系统/连数据库，不会打包进客户端。", scenario: "构建期读本地数据。", simulate: "serverSideCode" },
            "isr": { num: "M10-04", name: "ISR 增量静态生成", level: "advanced", srt: "13/009,010", concept: "getStaticProps 加 revalidate 秒数，使页面在后台按间隔重新生成，兼顾静态速度与数据新鲜。", scenario: "数据周期更新的静态页。", simulate: "isrSim" },
            "getstaticpaths": { num: "M10-05", name: "getStaticPaths & 动态参数", level: "advanced", srt: "13/012,013,014,015,22/025,026", concept: "动态页用 getStaticPaths 声明要预渲染的参数集合，配合 getStaticProps 为每个参数生成页面。", scenario: "预生成动态详情页。", simulate: "getStaticPathsSim" },
            "fallback": { num: "M10-06", name: "fallback 页面 & Not Found", level: "advanced", srt: "13/016,017,018,22/034", concept: "fallback: true/blocking 让未预生成的路径在请求时即时生成；notFound 返回 404。", scenario: "海量动态页按需生成。", simulate: "fallbackSim" },
            "getserversideprops": { num: "M10-07", name: "getServerSideProps（SSR）& context", level: "advanced", srt: "13/019,020,021,022,023,22/024", concept: "getServerSideProps 在每次请求时运行取数，适合高频变化或依赖请求（context.req/params）的数据。", scenario: "请求级实时数据。", simulate: "getServerSidePropsSim" },
            "client-swr": { num: "M10-08", name: "客户端数据获取 & useSWR & 结合预取", level: "intermediate", srt: "13/024,025,027,028", concept: "高频私有数据用客户端获取；useSWR 提供缓存、重验证与轮询，可与预取数据结合。", scenario: "用户私有/实时数据。", simulate: "clientSwr" },
            "events-prerender": { num: "M10-09", name: "Events 预渲染实战", level: "advanced", srt: "14/003,004,006,007,008", concept: "在 Events 项目里综合用 SSG（首页）、getStaticPaths、SSR（全部活动页）与客户端获取。", scenario: "预渲染策略综合实战。", simulate: "eventsPrerender" }
        }
    },

    // ============ 模块 11：API Routes 与数据库 第 16、17、22 章 ============
    apidb: {
        title: "🗄️ 模块十一 · API Routes 与数据库",
        topics: {
            "api-concept": { num: "M11-01", name: "API Routes 概念", level: "intermediate", srt: "16/002,22/027", concept: "pages/api 下的文件成为后端 API 端点，函数接收 (req,res)，与前端同项目共存。", scenario: "在 Next 内写后端。", simulate: "apiConcept" },
            "api-write-parse": { num: "M11-02", name: "编写 API 路由 & 解析请求", level: "intermediate", srt: "16/003,005", concept: "按 req.method 分支处理，从 req.body 解析数据，用 res.status().json() 返回。", scenario: "处理表单提交。", simulate: "apiWriteParse" },
            "api-send": { num: "M11-03", name: "发送请求到 API 路由", level: "intermediate", srt: "16/006,22/029", concept: "前端用 fetch 向 /api/xxx 发 POST/GET，处理响应与错误。", scenario: "前后端通信。", simulate: "apiSend" },
            "api-prerender": { num: "M11-04", name: "用 API 路由取数 & 预渲染页面", level: "advanced", srt: "16/007,008", concept: "页面客户端调 API 取数，或在 getStaticProps 内直接调用逻辑（而非 fetch 自身 API）预渲染。", scenario: "API 与预渲染结合。", simulate: "apiPrerender" },
            "api-dynamic": { num: "M11-05", name: "动态 API 路由 & 文件组织", level: "advanced", srt: "16/009,010", concept: "pages/api/[id].js 定义动态 API，用 req.query 取参；可按资源分目录组织端点。", scenario: "RESTful 风格端点。", simulate: "apiDynamic" },
            "mongodb-connect": { num: "M11-06", name: "MongoDB 连接与查询", level: "advanced", srt: "17/006,007,22/028", concept: "用 MongoClient 在 API 路由内连接数据库，获取 collection 执行查询，用完关闭连接。", scenario: "接入 MongoDB。", simulate: "mongodbConnect" },
            "mongodb-crud": { num: "M11-07", name: "插入/读取数据 & 错误处理", level: "advanced", srt: "17/003,004,005,008,009,010,011,22/030,031", concept: "用 insertOne 写入、find().toArray() 读取，对连接与操作做 try/catch 错误处理与状态码返回。", scenario: "数据库增删查 + 健壮性。", simulate: "mongodbCrud" }
        }
    },

    // ============ 模块 12：其余实战要点 第 15、18、19、20 章 ============
    practice: {
        title: "🏗️ 模块十二 · 其余实战要点",
        topics: {
            "head-metadata": { num: "M12-01", name: "head 元数据（Pages）& 动态 & 合并", level: "intermediate", srt: "15/002,003,004,005,007,22/032", concept: "Pages Router 用 next/head 的 <Head> 设置 title/meta，可动态拼接，多层 Head 后者合并覆盖前者。", scenario: "旧体系 SEO 元数据。", simulate: "headMetadata" },
            "app-document": { num: "M12-02", name: "_app.js 与 _document.js", level: "intermediate", srt: "15/006,008,19/026", concept: "_app.js 是所有页面的根组件（全局布局/状态）；_document.js 定制 html/body 等服务端文档结构。", scenario: "全局壳与文档定制。", simulate: "appDocument" },
            "pages-next-image": { num: "M12-03", name: "Next Image（Pages 体系）", level: "intermediate", srt: "15/009,010,011", concept: "Pages Router 同样用 next/image 优化图片，需配置 width/height，按文档配置远程域名。", scenario: "旧体系图片优化。", simulate: "pagesNextImage" },
            "context-notification": { num: "M12-04", name: "React Context 通知系统", level: "intermediate", srt: "18/003,004,005,006,007,008", concept: "用 Context 提供全局通知状态与 show/hide 方法，任意组件触发，统一渲染并自动消失。", scenario: "全局通知/Toast。", simulate: "contextNotification" },
            "react-portals": { num: "M12-05", name: "React Portals", level: "intermediate", srt: "19/027", concept: "createPortal 把组件渲染到 DOM 树的其他节点（如 body 下的 overlay 根），脱离父级层叠上下文。", scenario: "模态框/通知浮层。", simulate: "reactPortals" },
            "markdown-blog": { num: "M12-06", name: "Markdown 数据源博客", level: "advanced", srt: "19/012,013,014,015,016,018,019", concept: "读取本地 .md 文件解析 front-matter 与正文，用 react-markdown 渲染为 JSX，含图片与代码高亮。", scenario: "文件型内容博客。", simulate: "markdownBlog" },
            "contact-form": { num: "M12-07", name: "联系表单 + API + MongoDB + 通知", level: "advanced", srt: "19/020,021,022,023,024", concept: "前端表单提交到 contact API，写入 MongoDB，并用通知 Context 反馈发送状态。", scenario: "全栈表单闭环。", simulate: "contactForm" },
            "deploy-optimize": { num: "M12-08", name: "部署：构建优化 & 环境变量", level: "intermediate", srt: "20/002,003,004,005,006", concept: "部署前检查优化代码，用 next.config 与环境变量分环境配置，跑 production build 减小体积。", scenario: "上线前准备。", simulate: "deployOptimize" },
            "deploy-vercel": { num: "M12-09", name: "部署到 Vercel & export & 密钥安全", level: "intermediate", srt: "20/007,008,009", concept: "推 Git 由 Vercel 自动构建部署；纯静态可用 export 导出；密钥经环境变量管理，勿提交仓库。", scenario: "正式发布。", simulate: "deployVercel" }
        }
    },

    // ============ 模块 13：全栈实战体验（从零到上线，贯穿全课程）============
    fullstack: {
        title: "🏆 模块十三 · 全栈实战体验（从零到上线）",
        topics: {
            "fs-plan": { num: "M13-01", name: "① 需求规划与技术选型", level: "intermediate", srt: "贯穿·12/002,03/010", concept: "明确要做什么应用、画出页面与数据模型，决定用 App Router 还是 Pages Router、SSG/SSR、用什么数据库。", scenario: "动手写代码前先想清全局。", simulate: "fsPlan" },
            "fs-init": { num: "M13-02", name: "② 初始化项目与目录结构", level: "basic", srt: "贯穿·01/004,03/002,007", concept: "create-next-app 起项目，按保留文件名约定规划 app/、components/、lib/ 目录，配好全局布局与样式。", scenario: "搭好可生长的骨架。", simulate: "fsInit" },
            "fs-routing": { num: "M13-03", name: "③ 搭建页面与路由骨架", level: "intermediate", srt: "贯穿·03/004,006,009", concept: "用文件路由建出首页、列表页、详情动态页，用 layout 共享导航，用 Link 串起整站导航流。", scenario: "先把页面走通。", simulate: "fsRouting" },
            "fs-components": { num: "M13-04", name: "④ 拆分组件与界面", level: "intermediate", srt: "贯穿·02/050,03/017", concept: "把页面拆成可复用组件，分清 Server/Client Component 边界，用 CSS Modules 隔离样式。", scenario: "把界面搭得清爽可维护。", simulate: "fsComponents" },
            "fs-database": { num: "M13-05", name: "⑤ 接入数据库", level: "advanced", srt: "贯穿·03/023,17/006", concept: "选型并连接数据库（SQLite/MongoDB），设计表/集合结构，写好连接与查询的数据访问层。", scenario: "让应用有真实数据。", simulate: "fsDatabase" },
            "fs-read": { num: "M13-06", name: "⑥ 读取并渲染数据", level: "advanced", srt: "贯穿·03/024,05/004,13/006", concept: "在 Server Component 或 getStaticProps/getServerSideProps 中取数渲染，配 loading 与 Suspense 处理加载态。", scenario: "把数据显示到页面上。", simulate: "fsRead" },
            "fs-write": { num: "M13-07", name: "⑦ 表单写入与数据变更", level: "advanced", srt: "贯穿·03/035,06/004,16/005", concept: "用 Server Action 或 API Route 处理表单提交、校验输入、写库，再 revalidate 让页面显示新数据。", scenario: "让用户能创建内容。", simulate: "fsWrite" },
            "fs-auth": { num: "M13-08", name: "⑧ 加入用户认证", level: "advanced", srt: "贯穿·09/003,21/006", concept: "接入注册/登录、密码哈希、session+cookie，保护需登录的页面与接口。", scenario: "区分访客与登录用户。", simulate: "fsAuth" },
            "fs-polish": { num: "M13-09", name: "⑨ 优化与打磨", level: "intermediate", srt: "贯穿·08/002,009,18/006", concept: "用 Next Image 优化图片、配 metadata 做 SEO、加全局通知反馈、处理 error/not-found 边界。", scenario: "从能用到好用。", simulate: "fsPolish" },
            "fs-deploy": { num: "M13-10", name: "⑩ 构建与部署上线", level: "intermediate", srt: "贯穿·20/004,006,007", concept: "本地 production build 检查、配环境变量管理密钥、推 Git 由 Vercel 自动部署，完成从零到上线的闭环。", scenario: "把作品真正发布给世界。", simulate: "fsDeploy" }
        }
    }
};

// ============ 前置知识库（学习本课程前需具备的预备概念，全覆盖 100 个主知识点的底层依赖）============
// 设计目标：5 大组共 37 个预备概念，确保每个主模块用到的底层概念都能在此找到出处。
const PREREQUISITE_DATA = {
    js: {
        title: "🟨 JavaScript 核心",
        keywords: [
            { id: "js-arrow", name: "箭头函数", desc: "() => {} 简洁函数写法，并继承外层 this", sim: "jsArrow" },
            { id: "js-async", name: "async/await", desc: "以同步写法处理 Promise 异步流程", sim: "jsAsync" },
            { id: "js-promise", name: "Promise", desc: "异步操作的占位对象，pending→fulfilled/rejected", sim: "jsPromise" },
            { id: "js-destructure", name: "解构与展开", desc: "{a,b}=obj、[x,...rest]=arr、...spread", sim: "jsDestructure" },
            { id: "js-module", name: "ES 模块", desc: "import / export 组织与复用代码", sim: "jsModule" },
            { id: "js-array", name: "数组方法", desc: "map/filter/find/reduce 等函数式遍历", sim: "jsArray" },
            { id: "js-template", name: "模板字符串", desc: "反引号字符串 + ${} 内插表达式", sim: "jsTemplate" },
            { id: "js-optional", name: "可选链与空值合并", desc: "?. 安全取值，?? 提供默认值", sim: "jsOptional" }
        ]
    },
    react: {
        title: "⚛️ React 预备",
        keywords: [
            { id: "pre-component", name: "组件与 JSX", desc: "返回 JSX 的函数构成 UI 单元", sim: "preComponent" },
            { id: "pre-props", name: "props", desc: "父向子单向传递数据", sim: "preProps" },
            { id: "pre-state", name: "useState 状态", desc: "组件内可变数据，变化触发重渲染", sim: "preState" },
            { id: "pre-effect", name: "useEffect 副作用", desc: "在渲染后执行数据获取等副作用", sim: "preEffect" },
            { id: "pre-event", name: "事件处理", desc: "onClick 等绑定函数引用响应交互", sim: "preEvent" },
            { id: "pre-render", name: "条件与列表渲染", desc: "三元/&& 分支，map 渲染列表 + key", sim: "preRender" },
            { id: "pre-context", name: "Context", desc: "跨层级共享状态，免逐层透传 props", sim: "preContext" },
            { id: "pre-hookrules", name: "Hooks 规则", desc: "只在组件顶层调用，不在条件/循环里", sim: "preHookRules" }
        ]
    },
    web: {
        title: "🌐 Web 基础",
        keywords: [
            { id: "pre-http", name: "HTTP 请求", desc: "请求-响应模型、方法、状态码", sim: "preHttp" },
            { id: "pre-fetch", name: "fetch API", desc: "浏览器/Node 发起网络请求，返回 Promise", sim: "preFetch" },
            { id: "pre-csr-ssr", name: "CSR vs SSR", desc: "客户端渲染与服务端渲染的区别", sim: "preCsrSsr" },
            { id: "pre-cookie", name: "Cookie 与会话", desc: "浏览器随请求携带的小数据，维持登录态", sim: "preCookie" },
            { id: "pre-json", name: "JSON", desc: "键值数据交换格式，parse/stringify 互转", sim: "preJson" },
            { id: "pre-form", name: "表单与 FormData", desc: "HTML 表单提交与 FormData 收集字段", sim: "preForm" },
            { id: "pre-url", name: "URL 与查询参数", desc: "路径、查询串 ?k=v、路由参数的构成", sim: "preUrl" }
        ]
    },
    server: {
        title: "🖥️ 服务端与数据",
        keywords: [
            { id: "pre-node", name: "Node 与 npm", desc: "运行 JS 的服务端环境与包管理", sim: "preNode" },
            { id: "pre-fs", name: "文件系统", desc: "服务端读写本地文件（fs 模块）", sim: "preFs" },
            { id: "pre-db", name: "数据库与 SQL", desc: "表/集合、增删查改的基本概念", sim: "preDb" },
            { id: "pre-env", name: "环境变量", desc: ".env 分环境配置，隔离密钥", sim: "preEnv" },
            { id: "pre-hash", name: "密码哈希", desc: "单向不可逆加盐存储，绝不存明文", sim: "preHash" },
            { id: "pre-cache", name: "缓存概念", desc: "存结果复用，命中/失效/重新验证", sim: "preCache" },
            { id: "pre-clientserver", name: "客户端 vs 服务端代码", desc: "代码跑在浏览器还是服务器，能力不同", sim: "preClientServer" }
        ]
    },
    tooling: {
        title: "🧰 工程与工具",
        keywords: [
            { id: "pre-ts", name: "TypeScript 基础", desc: "给 JS 加类型，编译期发现错误", sim: "preTs" },
            { id: "pre-cli", name: "CLI 与脚手架", desc: "命令行运行 npx create-next-app 等", sim: "preCli" },
            { id: "pre-git", name: "Git 与部署", desc: "版本管理 + 推仓库触发自动部署", sim: "preGit" },
            { id: "pre-build", name: "构建与打包", desc: "源码经构建生成可部署产物", sim: "preBuild" },
            { id: "pre-path", name: "模块解析与路径", desc: "相对路径与别名 import 的解析", sim: "prePath" },
            { id: "pre-seo", name: "SEO 与元数据", desc: "title/meta 影响搜索与分享展示", sim: "preSeo" },
            { id: "pre-image", name: "图片优化基础", desc: "懒加载、响应式尺寸、格式与防抖动", sim: "preImage" }
        ]
    },
    framework: {
        title: "🧩 框架核心概念（支撑高级主题）",
        keywords: [
            { id: "pre-layout", name: "嵌套布局", desc: "用布局组件包裹页面，跨页面共享外壳且不重渲染", sim: "preLayout" },
            { id: "pre-suspense", name: "Suspense 与流式", desc: "先发外壳占位，数据就绪再补流对应片段", sim: "preSuspense" },
            { id: "pre-prerender", name: "预渲染与 hydration", desc: "服务端先生成带数据 HTML，浏览器再注水变可交互", sim: "prePrerender" },
            { id: "pre-routematch", name: "路由与路径匹配", desc: "URL 如何匹配文件路由：静态/动态/catch-all 段", sim: "preRouteMatch" },
            { id: "pre-middleware", name: "中间件与请求拦截", desc: "请求到达路由前统一拦截、重定向或改写", sim: "preMiddleware" },
            { id: "pre-authflow", name: "认证与会话", desc: "登录发凭证→请求带凭证→服务端校验身份", sim: "preAuthFlow" },
            { id: "pre-optimistic", name: "乐观更新", desc: "操作未完成先更新 UI，失败再回滚", sim: "preOptimistic" },
            { id: "pre-routercache", name: "路由器缓存", desc: "客户端缓存已访问路由，导航更快", sim: "preRouterCache" },
            { id: "pre-dom-portal", name: "DOM 树与 Portal", desc: "把组件渲染到 DOM 树其他节点，脱离父层叠", sim: "preDomPortal" },
            { id: "pre-markdown", name: "Markdown 与内容解析", desc: "解析 .md 的 front-matter 与正文渲染为页面", sim: "preMarkdown" },
            { id: "pre-nosql", name: "NoSQL 文档数据库", desc: "MongoDB 用集合/文档存数据，无固定表结构", sim: "preNoSql" }
        ]
    }
};

if (typeof module !== 'undefined') module.exports = { KNOWLEDGE_DATA, PREREQUISITE_DATA };
