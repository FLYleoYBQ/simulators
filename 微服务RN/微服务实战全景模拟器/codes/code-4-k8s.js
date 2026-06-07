/**
 * 模块四 · Kubernetes 编排 (k8s) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.k8s[知识点key] = `真实 K8s YAML 清单 / kubectl 命令`
 * key 必须与 data.js 中 k8s.topics 的键完全一致：
 *   why-k8s / k8s-terminology / pod / deployment /
 *   service-types / cluster-ip-communication / ingress-nginx / skaffold
 *
 * 内容忠实取材自课程 04 模块字幕（K8s 术语 / Creating a Pod / Deployments /
 * Updating Deployments / Networking With Services / Cluster IP / Ingress / Skaffold）。
 * 逐行渲染、行号从 1 开始，供 simulators-4-k8s.js 用 codeHL(n) 点亮对应行。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.k8s = {

    // 001 为什么需要 K8s —— 手动管容器是灾难 vs 声明期望状态持续调和
    'why-k8s': `# 为什么需要 Kubernetes —— 从手动管容器到声明式编排
# 来源：04 模块 K8s 术语与编排动机讲解（忠实取材）

# —— 旧办法：手动 docker run 管理几十个容器（灾难） ——
docker run -d posts:0.0.1          # 一个个手动启动
docker run -d comments:0.0.1
docker run -d event-bus:0.0.1
# ... 还有几十个容器要逐个照看
# 痛点：容器崩了要人工发现并重启；要扩容得手动再 run 一份；
#       容器 IP 多变，联网全靠人工记录；机器宕机要手动迁移 -> 全崩

# —— 新办法：K8s 声明「期望状态」，集群持续把实际拉向期望 ——
# 你只描述「我想要什么」，不写「一步步怎么做」
desired:
  posts:    { replicas: 3 }        # 我要 3 个 posts 副本
  comments: { replicas: 2 }        # 我要 2 个 comments 副本

# K8s 控制循环 reconcile(期望, 实际)，永不停歇：
#   实际 < 期望 -> 自动新建 Pod（自愈 / 扩容）
#   实际 > 期望 -> 自动删除多余 Pod（缩容）
#   Pod 崩溃    -> 自动重建，无需人工介入
# 一句话：你声明目标，K8s 负责达成并持续维持`,

    // 002 核心术语与配置文件 —— Cluster/Node/Pod/Deployment/Service 层级 + YAML
    'k8s-terminology': `# K8s 核心术语与配置文件 —— 对象层级关系
# 来源：04 模块「Important Kubernetes Terminology」（忠实取材）

# Cluster（集群）：一组 Node + 一个 Master，是运行代码的全部基础设施
# └─ Node（节点）：一台虚拟机，运行我们丢给集群的各种容器
#    本地默认只有 1 个 Node；上线后可能有成百上千个 Node
#    └─ Pod（最小部署单元）：包裹一个（或紧密相关的几个）容器
#       本课中 Pod 与容器近似 1:1，可互换理解
#
# Deployment（部署）：监控一组相同的 Pod
#   某个 Pod 崩溃 / 停止 -> Deployment 自动重建它
#
# Service（服务）：提供一个好记的 URL，
#   让集群内其他 Pod 能轻松访问到某个 Pod（注意与「应用服务」区分）

# —— 所有对象都用 YAML 声明式描述 ——
apiVersion: v1
kind: Pod            # 想创建的对象类型：Pod / Deployment / Service ...
metadata:
  name: posts        # 对象名字
spec:
  containers:        # 这个对象的期望规格
    - name: posts
      image: stephengrider/posts:0.0.1
# kubectl apply -f posts.yaml   把声明喂给集群，由 K8s 决定怎么做`,

    // 003 Pod 与调度 —— 最小单元封装容器，调度器分到某 Node 运行
    'pod': `# Pod 与调度 —— 最小部署单元，调度器分到某 Node 运行
# 来源：04 模块「Creating a Pod」（忠实取材）

# 第一步：重新构建镜像并打标签（带版本号，便于在配置里精确引用）
# docker build -t stephengrider/posts:0.0.1 .

# 第二步：写 Pod 配置文件 infra/k8s/posts.yaml
apiVersion: v1          # 使用的 API 版本
kind: Pod               # 要创建的对象类型 = Pod（注意大写 P）
metadata:
  name: posts           # 这个 Pod 的名字
spec:
  containers:           # Pod 里要跑哪些容器
    - name: posts       # 容器名
      image: stephengrider/posts:0.0.1   # 用刚构建的镜像

# 第三步：把配置喂给集群创建对象
# kubectl apply -f posts.yaml      -> pod/posts created
# 调度器 Scheduler 挑一台合适的 Node，把这个 Pod 放上去运行

# 第四步：查看 Pod 状态
# kubectl get pods
# NAME    READY   STATUS    RESTARTS   AGE
# posts   1/1     Running   0          50s`,

    // 004 Deployment 与滚动更新 —— 声明副本数持续维持、自愈、零停机
    'deployment': `# Deployment 与滚动更新 —— 声明副本数、自愈、零停机发布
# 来源：04 模块「Introducing / Updating Deployments」（忠实取材）

apiVersion: apps/v1
kind: Deployment
metadata:
  name: posts-depl
spec:
  replicas: 3             # 期望副本数：始终保证有 3 个相同的 Pod
  selector:
    matchLabels:
      app: posts          # 通过标签管理这组 Pod
  template:               # Pod 模板：每个副本都长这样
    metadata:
      labels:
        app: posts
    spec:
      containers:
        - name: posts
          image: stephengrider/posts:0.0.1

# 职责一 · 自愈：任一 Pod 崩溃/消失 -> Deployment 立刻重建，维持 3 个
# 职责二 · 滚动更新：改镜像版本后 kubectl apply
#   后台先起新版 Pod，跑起来后逐个替换旧 Pod，旧的慢慢退场
#   新旧交替进行 -> 服务全程不中断（零停机）
# kubectl apply -f posts-depl.yaml   -> deployment configured（非 created）`,

    // 005 Service 四种类型 —— ClusterIP/NodePort/LoadBalancer/ExternalName
    'service-types': `# Service 四种类型 —— 为多变的 Pod IP 提供稳定入口
# 来源：04 模块「Networking With Services」（忠实取材）
# Pod 重建后 IP 会变，别人没法靠 IP 找它 -> 用 Service 提供稳定访问

# ① ClusterIP：集群内虚拟 IP，只把 Pod 暴露给集群内其他 Pod（服务间通信）
apiVersion: v1
kind: Service
spec:
  type: ClusterIP        # 默认类型；访问路径：Pod -> ClusterIP -> 目标 Pod

# ② NodePort：在每个 Node 上开一个端口，把 Pod 暴露给集群外
#    访问路径：外部浏览器 -> NodeIP:NodePort -> Pod（一般仅开发用）
  # type: NodePort

# ③ LoadBalancer：让集群向云厂商申请负载均衡器，把外部流量引入 Pod
#    访问路径：外部 -> 云 LoadBalancer -> Pod（生产对外的正确方式）
  # type: LoadBalancer

# ④ ExternalName：把 Service 映射到外部域名（高级、少用，仅需知道存在）
  # type: ExternalName

# 实战中最常用两种：ClusterIP（内部通信）+ LoadBalancer（对外暴露）`,

    // 006 ClusterIP 服务间通信 —— 用 Service 名互访，K8s DNS 解析
    'cluster-ip-communication': `# ClusterIP 服务间通信 —— 用 Service 名互访，K8s DNS 解析
# 来源：04 模块「Setting Up Cluster IP Services」（忠实取材）
# Pod 拿到的是随机 IP，事先不可知 -> 不能直连，要经 ClusterIP Service

# 为 event-bus Pod 建一个 ClusterIP Service
apiVersion: v1
kind: Service
metadata:
  name: event-bus-srv      # 这个名字就是别人访问它用的主机名
spec:
  selector:
    app: event-bus         # 把流量转发到带此标签的 Pod
  ports:
    - port: 4005

# posts 代码里：不再硬编码 IP，直接用 Service 名做主机名
axios.post('http://event-bus-srv:4005/events', { ... })
# event-bus 回发事件给 posts，也经 posts 的 ClusterIP Service
axios.post('http://posts-srv:4000/events', { ... })

# K8s 内置 DNS 把 Service 名（event-bus-srv）解析到对应的 ClusterIP
# 再由 Service 转发到背后真正的 Pod —— 名字稳定，IP 随便变`,

    // 007 Ingress-Nginx 路由 —— 按 path 分发到不同 Service
    'ingress-nginx': `# Ingress-Nginx 路由 —— 按 path 把外部流量分发到不同 Service
# 来源：04 模块「Load Balancers and Ingress」（忠实取材）
# LoadBalancer 把流量引入集群，Ingress 控制器（含路由规则）再按 path 分发

apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: ingress-srv
  annotations:
    kubernetes.io/ingress.class: nginx
spec:
  rules:
    - http:
        paths:
          - path: /posts            # /posts 的请求
            pathType: Prefix
            backend:
              service:
                name: posts-srv     # -> 转发到 posts 的 ClusterIP Service
                port: { number: 4000 }
          - path: /api/comments     # /api/comments 的请求
            pathType: Prefix
            backend:
              service:
                name: comments-srv  # -> 转发到 comments 的 ClusterIP Service
                port: { number: 4001 }
# 一个统一入口，按 URL 路径像七层路由器一样分流；前端无需关心后端拓扑`,

    // 008 Skaffold 开发工作流 —— 监听变化自动重建/同步/应用清单
    'skaffold': `# Skaffold 开发工作流 —— 改代码即生效的自动循环
# 来源：04 模块「Introducing Skaffold」（忠实取材）
# 手动流程太痛苦：改码 -> 重建镜像 -> push -> kubectl 命令；Skaffold 自动跑完

apiVersion: skaffold/v2beta29
kind: Config
deploy:
  kubectl:
    manifests:
      - ./infra/k8s/*.yaml      # 启动时自动 apply 这些清单；退出时自动删除
build:
  local:
    push: false                 # 本地开发不 push 到镜像仓库
  artifacts:
    - image: stephengrider/posts
      context: posts
      sync:                     # 同步规则：文件变化直接拷进运行中的 Pod
        manual:
          - src: 'src/**/*.js'
            dest: .

# 启动：skaffold dev
# 监听源码变化 -> 命中 sync 规则就直接同步文件进 Pod（秒级生效）
#              -> 否则自动重建镜像并更新 Deployment
# 体验几乎和不用 K8s 一样快；Ctrl+C 退出时自动清理所有相关对象`,
};
