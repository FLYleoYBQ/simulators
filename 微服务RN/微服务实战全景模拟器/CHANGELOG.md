# 更新日志 (CHANGELOG)

本文件记录《微服务实战全景模拟器》（Stephen Grider「微服务实战」票务系统课程）的重要变更。
格式参考 Keep a Changelog，日期采用 YYYY-MM-DD。

## [未发布]

### 项目概览
以 `h:\agent管理\Agent架构全景模拟器` 为蓝本，把 `H:\全栈\微服务RN` 下的课程英文字幕
（01-25 去重后主线）做成同规格的可视化教学模拟器。

- **12 个模块、69 个知识点**：微服务通信基础(comm) / 事件驱动架构(events) / Docker 容器化(docker) /
  Kubernetes 编排(k8s) / 票务架构与 Auth(auth) / 测试体系(testing) / 跨服务复用与票务(shared) /
  NATS Streaming(nats) / 订单与乐观并发(orders) / 过期与延时队列(expiration) / 支付与 Stripe(payments) /
  CI/CD 与部署(cicd)。
- **18 个前置概念小模拟**（minisim.js）+ **三大全景**（前置知识 / 知识总览 / 知识图谱 6 tab）。
- **建造工坊**：「亲手搭建一套票务微服务系统」九阶段连贯流水线
  （架构规划 → Auth → common → Tickets → Orders → Expiration → Payments → K8s 部署 → CI/CD 上线）。

### 新增 (Added)
- **data.js**：12 模块 69 知识点的数据契约，每知识点含 num/name/level/concept/scenario/simulate +
  prereq + prereqSims；PREREQUISITE_DATA 6 分类 18 概念 + PREREQ_SIM_LABELS。
- **simulators-1~12-*.js**：69 个知识点动画，画机制本身（事件总线广播、Pod 调度滚动更新、
  Service 四类型、NATS queue group/manual ack/durable、订单 $in 防超卖、乐观并发版本冲突重试、
  乱序事件按序收敛、Bull 延时队列到点出队、Stripe token 扣款、过期取消事件链、CI 红绿门禁、
  滚动部署、域名上线等），每步用 codeHL 点亮 codes 对应行。
- **codes/code-1~12-*.js**：每知识点的参考面板内容（真实 TS/YAML/Dockerfile/事件定义），行号锚定供 codeHL。
- **minisim.js**：18 个微服务专属前置小模拟（同步vs异步/中间件/负载均衡/虚拟IP/发布订阅/事件总线/
  确认重投/容器/镜像分层/期望状态/JWT/密码哈希/内存DB/状态机/TS接口/抽象类/OCC/延时队列）。
- **knowledgemap.js**：知识图谱 6 tab（故事串讲/整体架构/数据流时序/分层对照/选型决策/实战清单）+
  84 条关键词词典，100% 覆盖全部 tech/arch-node/seq-tag 标签。
- **buildlab.js + codes/code-buildlab.js**：票务系统建造工坊九阶段，中央「逐步点亮的架构图」+
  右侧代码面板 codeHL 联动，支持上一步/下一步/自动连播/重置/时间轴节点点击。
- **index.html**：12 模块标签 + 按依赖顺序引入全部脚本；标题「微服务实战全景模拟器」。

### 维护与质量 (Tooling)
- `_buildlab_check.js`：阶段 key 与点击断言由硬编码改为从 `BuildLab.stages` 动态读取，
  适配本项目「票务系统」九阶段（plan/auth/common/tickets/orders/expiration/payments/k8s/cicd）。
- `check.py` / `_integration.js` / `_hlcheck.js`：沿用蓝本（从 index.html 动态解析脚本顺序），直接适配。

### 验证 (Verified)
- `python check.py` → 全部检查通过（9 项）：12 模块 69 知识点，prereq/prereqSims 各 69，
  关键词 84 / 词典 84（缺 0）。
- `node _integration.js` → 全站集成终检通过：69 模拟函数执行无异常、69 参考面板就位、
  18 前置小模拟、知识图谱 6 tab 渲染、词典 0 缺失、init 含面板。
- `node _hlcheck.js` → 69 函数全部接入 codeHL，0 行号越界、0 运行异常。
- `node _buildlab_check.js` → 建造工坊 9 阶段 render 正常、codeHL 零越界、上一步/下一步/时间轴点击链路正常。
- 全部 38 个 `.js` 文件 `node --check` 退出码 0。
- 待办：浏览器双击 `index.html` 逐模块逐知识点人工实测（动画/面板高亮/知识图谱词典弹窗/建造工坊播放）。

### 备注：本次会话的恢复处理
- 上一会话已产出约 80% 工作（10 个 simulators、12 个 codes、minisim、sourcemap），采用模块命名
  comm/events/docker/k8s/auth/testing/shared/nats/orders/expiration/payments/cicd。
- 本次会话初期一度误用新命名覆盖 data.js，发现后反推遗留产出的原契约重建 data.js，挽救既有工作；
  并补齐缺失的 simulators-9-orders / simulators-11-payments / simulators-12-cicd 后 3 函数，
  整体重写跑题的 knowledgemap.js 与 buildlab.js（原为 Agent Harness 内容）为票务微服务课程内容。
