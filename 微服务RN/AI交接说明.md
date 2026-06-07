# 微服务实战课程 —— AI 交接说明（物理模拟器）

> 新会话只需说一句：「**读 `H:\全栈\微服务RN\AI交接说明.md`，照里面的流程把这门微服务课做成模拟器**」，
> 即可无缝接手。本文件记录完整目标、已确认方案、方法论与验收标准。
>
> ⚠️ 写入授权提醒：接手会话请确认工作区已授权 `H:\全栈`（或 `H:\全栈\微服务RN`），否则无法在目标位置建项目。

## 一、要做什么

参照已完成的范例 `h:\agent管理\Agent架构全景模拟器`（10 模块 65 知识点 + 建造工坊，
含结构化动画 + 代码面板 + 代码联动高亮 codeHL + 知识图谱），以及更早的
`h:\算法\数据结构与算法全景物理模拟器`、`h:\架构\V1\软件架构与系统设计物理模拟器`，
**复用模板 `h:\算法\_simulator-template`**，把 `H:\全栈\微服务RN` 下的课程素材
（**Stephen Grider 的「微服务实战」课程英文字幕**）做成同规格的可视化教学模拟器。

- **素材位置**：`H:\全栈\微服务RN\01` … `25`，是 `.en.srt` 英文字幕。
  注意：**25 个目录里有大量重复打包**（同一章节被多次复制），去重后是一条主线，见下方模块划分。
- **输出位置**：`H:\全栈\微服务RN\微服务实战全景模拟器\`（接手会话与用户确认后可微调名字）。
- **课程性质**：**实战架构型**——从零手搭微服务、事件总线、Docker、Kubernetes、NATS Streaming、
  票务大项目（auth/tickets/orders/expiration）、CI/CD 与生产部署。天生适合可视化
  （服务间异步通信、事件流、K8s 编排、Pod/Service/Ingress 网络、NATS 发布订阅、订单过期队列等）。
- 范例就在上述目录，遇到任何「怎么做」的问题直接打开它们对应文件抄结构
  （强烈建议先读 agent 项目的 `README` 思路、`app.js`、`simulators-common.js`、
  `buildlab.js`、`knowledgemap.js`、`check.py`、`_integration.js`、`_hlcheck.js`、`_buildlab_check.js`）。

## 二、已确认的关键决策（沿用既有四个项目验证过的标准）

1. **复用模板**：复制 `h:\算法\_simulator-template` 到输出目录，或直接以 `h:\agent管理\Agent架构全景模拟器`
   为蓝本（它已含 codeHL + 参考面板 + 知识图谱 6 tab + 建造工坊 + 全套验收脚本，最省事、最新）。
2. **保留代码/参考面板**：这门课讲真实可运行的 TypeScript/Node/K8s 代码，面板里放**真实机制的代码/配置/清单**
   （如 Express 路由、事件总线 emit/receive、Dockerfile、K8s Deployment/Service/Ingress YAML、
   NATS Listener/Publisher 抽象类、Mongoose 模型、Bull 过期队列、GitHub Actions CI 等）。
   codeHL 照常用——动画每步点亮面板对应行。**忠实素材，代码取自字幕讲解，不照抄未公开源码、不编造。**
3. **全程中文**：对话、注释、文档用中文；代码标识符/技术专名（Pod、Service、Ingress、NATS、Deployment、
   Skaffold、Mongoose、Bull、JWT 等）保留英文。

## 三、建议的模块划分（基于去重后的课程主线，约 9-10 模块 / 50-65 知识点）

> 实现前**先读对应章字幕细化每模块知识点清单，再与用户确认**，不要直接闷头写。

- **模块一 · 微服务通信基础（目录 02 前半）**：单体 vs 微服务、服务拆分（Posts/Comments）、
  同步通信的痛点、请求最小化策略。
- **模块二 · 事件驱动架构（目录 02 后半）**：异步事件方案、Event Bus 原理与手写实现、emit/receive、
  Query Service 物化视图、资源更新一致性、Moderation 服务、丢失事件与事件同步（event sync）。
- **模块三 · Docker 容器化（目录 03）**：为什么用 Docker、镜像分层、Dockerfile、给各服务容器化、常用命令。
- **模块四 · Kubernetes 基础（目录 04）**：为什么 K8s、核心术语、Pod、Deployment（创建/更新/滚动）、
  Service 四类（NodePort/ClusterIP/LoadBalancer/Ingress）、服务间通信、Ingress-Nginx 路由、Skaffold 开发流。
- **模块五 · 大项目架构与 Auth 服务（目录 05-09，去重）**：StubHub 式票务系统总览、Resource/Service 类型、
  事件与架构设计、Auth 服务、JWT/Cookie 会话、K8s 接入、Ingress 配置。
- **模块六 · 测试体系（目录 10-12，去重）**：测试范围与目标、测试架构、app 重构、测试环境（Jest + 内存 Mongo）、
  请求校验测试、跨测试认证 helper、Cookie 测试难题。
- **模块七 · 票务服务与跨服务代码复用（目录 13-16，去重）**：Ticketing 服务、Mongoose+TS 模型、
  路由与权限校验、测试先行；可复用 NATS Listener 抽象类、Publisher、Subjects 枚举、自定义事件接口、common 模块。
- **模块八 · 订单服务与并发控制（目录 17-19，去重）**：Orders 服务、订单与票的关联、OrderStatus 枚举、
  Mongoose refs、预留票查询、订单过期时间、乐观并发（version key / OCC）、订单创建/取消。
- **模块九 · 过期服务与延时队列（目录 20-22，去重）**：Expiration 服务、Bull + Redis 延时队列、
  事件到达入队、延时处理、过期完成事件、订单取消事件链。
- **模块十 · CI/CD 与生产部署（目录 23-25，去重）**：开发工作流、Git 仓库策略、GitHub Actions、
  PR 触发测试、并行/选择性测试、托管集群、镜像构建与部署、prod vs dev manifest、Secret、域名上线。
- **（可选）网络底层专题（目录 01）**：SNI、为数据中心替代 TCP（QUIC 思路）、TCP 源端口耗尽——
  可单独成一个「附录·网络底层」模块或并入知识图谱，与用户确认。

> 标重点的（事件驱动架构、K8s 编排、NATS 跨服务复用、订单并发控制、过期延时队列）最适合做动画，优先做精。
> 可仿 agent 项目加一个「🏗️ 建造工坊」式的**实战工作台**：从零把票务微服务系统一步步搭起来（auth→tickets→orders→expiration→部署）。

## 四、严格沿用的方法论（五个项目已验证）

1. **数据驱动、分模块分文件**（便于维护 + 子智能体并行不冲突）：
   - `data.js`：所有模块/知识点定义 + 前置知识库 PREREQUISITE_DATA。
     每知识点字段：`num/name/level/concept/scenario/simulate` + **`prereq`（前置知识文字）+ `prereqSims`（前置概念小模拟 key 列表）**（必填）。
   - `simulators-N-xxx.js`：每模块一个文件，含该模块所有知识点的动画函数。
   - `codes/code-N-xxx.js`：每模块一个文件，存每知识点的代码/配置/清单（参考面板内容），行号供 codeHL 点亮。
   - `simulators-common.js`：公共助手（codeHL + 结构化渲染助手）。
2. **每个知识点三位一体**：
   - **结构化真实动画**：让学习者「看见机制本身」——事件总线 emit→broker→订阅者、Pod 调度、
     Service 负载均衡、Ingress 路由分发、NATS 发布/订阅与 queue group、订单过期延时队列出队、
     OCC 乐观锁版本号冲突重试、CI 流水线跑测试与部署等。**禁止用装饰性飞行小球(flyBall) 充数。**
   - **参考面板（代码/配置/清单）** + 语法高亮 + 一键复制（在可视化区下方）。
   - **代码联动高亮**：动画每一步用 `codeHL(行号)` 点亮面板对应行。
3. **三大全景不可缺**：前置知识、知识总览（列全部知识点）、知识图谱
   （6 tab：故事串讲/整体架构/数据流时序/分层对照/选型决策/实战清单 + 关键词词典，
   词典必须 **100% 覆盖**所有 tech/arch-node/seq-tag 标签，否则 check.py 第 4 项 + 集成检查会报错）。
4. **前置知识小模拟（minisim.js + prereqSims）**：复用范例已有的通用概念（发布订阅、有限状态机、
   队列 FIFO、负载均衡、断路器、依赖注入等），并按需新增本课专属概念小模拟
   （如「事件总线」「Pod/容器」「Service 虚拟 IP」「NATS queue group」「乐观并发版本号」「延时队列」「JWT」等）。
   新增后务必登记 PREREQ_SIM_LABELS，否则 check.py 第 9 项会报错。
5. **子智能体分模块并行**：按模块分派，每个子智能体只改自己那个 `simulators-N` + `codes/code-N`。
   **主控必须独立复核**（不能只信子智能体汇报）：实跑 check.py + 集成检查 + codeHL 验收看证据。
6. **先审后做**：实现前先把每模块详细知识点清单与用户确认。**验证后才算完成，证据优先于断言。**

## 五、本课最适合做精的动画（建议清单）

- **事件总线**：服务 A emit 事件 → broker 广播 → 多个订阅者各自接收处理；对比同步直连的耦合。
- **K8s 编排**：Deployment 声明副本数 → 调度器把 Pod 分到节点 → Pod 挂掉自愈重建；滚动更新逐个替换。
- **Service 四类型**：ClusterIP 集群内虚拟 IP、NodePort 暴露端口、LoadBalancer、Ingress 按 path 路由分发。
- **NATS Streaming**：Publisher 发到 subject → queue group 内只投递一个实例（避免重复消费）→ ack/重投。
- **订单并发（OCC）**：两个请求同时改同一票，Mongoose version key 冲突 → 一个成功一个重试。
- **过期延时队列**：订单创建 → Bull 入队带 delay → 到点出队 → 发 expiration:complete → 取消订单。
- **测试体系**：内存 Mongo 启动 → 请求校验 → 认证 helper 注入 cookie → 断言响应。
- **CI/CD 流水线**：PR 触发 → 跑测试 → 构建镜像 → 推送 → 应用 manifest → 滚动重启上线。
- 配色/状态语义沿用范例 DSA_STATE：当前(蓝)/比较(黄)/激活变化(粉)/完成(绿)/关键(紫)/失活(灰)。

## 六、相对范例需要改的点

- **语法高亮**：面板内容是 TypeScript / YAML(K8s) / Dockerfile / JSON。复用 agent 项目 `app.js` 的
  `highlightGeneric`，按需补关键字（apiVersion/kind/metadata/spec/replicas/selector/containers、
  FROM/RUN/COPY/CMD、Publisher/Listener/Subjects、Schema/model 等）。
- **index.html**：模块标签（data-mod）改成本课模块；脚本引入顺序加上各 `simulators-N` 与 `codes/code-N`；
  标题文案改为「微服务实战全景模拟器」（或与用户最终确认的名字一致）。
- **check.py / _integration.js / _hlcheck.js / _buildlab_check.js**：从 agent 项目复制，改项目路径与模块 key 列表即可复用。
  注意：agent 项目的 check.py 已支持**分模块文件布局**（无单一 simulators.js 时用 simulators-*.js 聚合替身）；
  `_integration.js` / `_hlcheck.js` 已改为**从 index.html 动态解析脚本顺序**加载，天然适配——直接拿来用，省去改硬编码文件名。

## 七、验收标准（交付前必须全绿，证据优先）

在项目目录下（PowerShell，命令用分号分隔，不用 &&）：

1. **质量检查**：`python check.py` → 「✅ 全部检查通过！」（9 项，含 prereq/prereqSims 与词典覆盖校验）。
2. **语法检查**：每个 js 文件 `node --check 文件名` 退出码 0。
3. **集成检查**：`node _integration.js` —— 验证模块数、每知识点模拟函数可执行无异常、每知识点有面板内容、
   前置小模拟可执行、知识图谱 6 tab 渲染、词典零缺失、init 渲染含面板。
4. **代码联动高亮验收**：`node _hlcheck.js` —— 每函数接入 codeHL、行号不越界、运行无异常。
5. **（若做了建造工坊/实战工作台）** 仿 `_buildlab_check.js` 写一个交互验收：阶段 render 可执行、
   切换不抛异常、codeHL 行号不越界，并**模拟按钮点击链路**验证「下一步/上一步/节点点击」能切换（这是踩过的坑）。
6. **浏览器实测**：双击 index.html，逐模块逐知识点点「启动模拟」，肉眼确认动画正确、面板高亮跟随。
7. 临时脚本（_tmp_*.js）验证完即删；验收脚本（_integration/_hlcheck 等）保留。

## 八、踩过的坑（前几个项目的经验，务必避免）

- **中文路径 + PowerShell/cmd 传参易乱码；`$` 变量经 cmd 会被吞** → 复杂逻辑写成脚本文件再 `node 文件名` / `python 文件名` 运行；
  命令用 `cwd` 传相对路径或在项目目录内执行；PowerShell 里 `&` 是后台作业符，别用它串命令，用 `;`。
- **check.py 只做静态分析，通过 ≠ 功能对**（占位函数能骗过它）→ 必须再跑集成 + codeHL 验收 + 浏览器实测。
- **子智能体可能被中断或只报喜不报忧** → 主控务必自己实跑验证脚本看证据，不能只信汇报。
- **codeHL 行号必须与代码面板真实行数严格对齐**：先写好 `codes/code-N`（锚定行号），动画里 codeHL 的行号 ≤ 该片段总行数。
- **交互按钮要真正绑定事件**：若做工作台这类视图，渲染骨架后必须调用 bindControls 之类的绑定函数，
  并在验收脚本里**模拟点击**验证（曾出现「点下一阶段没反应」=渲染了但没绑事件的 bug）。
- **codeHL 滚动只在面板容器 `.code-body` 内部做**（用 scrollTop），不要用 scrollIntoView，否则整页跟着跳。
- 写文件单次 ≤50 行，超长用多次追加。
- 内容铁律：每个知识点讲解只能来自 `微服务RN` 字幕素材，**不得凭空发挥**、不得照抄/臆造未公开源码。

## 九、当前状态（2026-05-31 创建本交接文件）

- [x] 已勘察素材：确认是 Stephen Grider「微服务实战」课，25 目录去重后约 10 个主题（见第三节）。
- [x] 已写本交接说明。
- [ ] **下一会话从这里开始**：先复制模板/蓝本到 `H:\全栈\微服务RN\微服务实战全景模拟器\`，
  再按第三节读字幕细化每模块知识点清单**与用户确认**，然后分模块并行实现，最后跑第七节全套验收。

> 提示：data.js 是所有文件的依赖契约（函数名、topic-key、prereqSims、模块 key），一旦定稿就不要乱改。
> 蓝本里最值得照抄的是 `h:\agent管理\Agent架构全景模拟器` —— 它是这套标准的最新、最完整实现。
