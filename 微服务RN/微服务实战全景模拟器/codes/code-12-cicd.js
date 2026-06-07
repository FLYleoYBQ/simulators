/**
 * 模块十二 · CI/CD 与生产部署 (cicd) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.cicd[知识点key] = `真实 GitHub Actions YAML / kubectl 命令`
 * key 必须与 data.js 中 cicd.topics 的键完全一致：
 *   github-actions-test / selective-parallel-test / hosted-cluster-deploy /
 *   prod-vs-dev-manifest / domain-go-live
 *
 * 内容忠实取材自课程 23 模块字幕（Development Workflow / Creating a GitHub Action /
 * Running Tests on PR Creation / Running Tests in Parallel / Selective Test Execution /
 * Building an Image in an Action / Applying Kubernetes Manifests / Prod vs Dev Manifest
 * Files / Configuring the Domain Name）。
 * 逐行渲染、行号从 1 开始，供 simulators-12-cicd.js 用 codeHL(n) 点亮对应行。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.cicd = {

    // 001 GitHub Actions 跑测试 —— PR 触发 checkout→装依赖→跑测试→红绿门禁
    'github-actions-test': `# .github/workflows/tests-auth.yml —— PR 触发跑 auth 服务测试
# 来源：003 Creating a GitHub Action / 006 Running Tests on PR Creation

name: tests-auth            # 工作流名称（与文件名呼应）

on: pull_request            # 触发时机：创建 PR 即触发
                            # 写成 pull_request 还会在「更新 / 重开」PR 时触发

jobs:
  build:
    runs-on: ubuntu-latest          # 在 GitHub 托管的 Ubuntu 容器里跑
    steps:
      - uses: actions/checkout@v2   # ① 把仓库代码 checkout 进容器
      - run: cd auth && npm install && npm run test:ci  # ② 装依赖→跑该服务测试

# 工作流程（PR 触发的红绿门禁）：
#   1. 开发者把改动提交到非 master 分支，push 到 GitHub
#   2. 在 GitHub UI 手动创建 PR：把该分支合并进 master
#   3. 创建 / 更新 PR 这个「GitHub 事件」触发本工作流
#   4. checkout 代码 → cd 进 auth → npm install → npm run test:ci
#   5. 测试全过 → 绿色对勾「All checks have passed」，可安全合并
#      任一失败 → 整体套件失败，PR 标红阻止合并，需先修好再推
# 注意：脚本是 test:ci 不是 test —— CI 里不能用 watch 模式挂住进程`,

    // 002 并行与选择性测试 —— 每服务一个 workflow，paths 过滤 + 多 workflow 并行
    'selective-parallel-test': `# 每个服务一个独立 workflow 文件，互不依赖 → 并行跑
# 来源：008 Running Tests in Parallel / 010 Selective Test Execution

# .github/workflows/tests-auth.yml
name: tests-auth
on:
  pull_request:
    paths:                  # 选择性触发：仅当 auth 目录有改动才跑本工作流
      - 'auth/**'           # auth 下任意文件变化才触发；否则整段不跑
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - run: cd auth && npm install && npm run test:ci

# .github/workflows/tests-orders.yml（同结构，只换目录）
#   paths: ['orders/**']        run: cd orders && npm install && npm run test:ci
# .github/workflows/tests-tickets.yml   -> tickets/**   cd tickets
# .github/workflows/tests-payments.yml  -> payments/**  cd payments

# 为何要拆成多个 workflow（而非一个 workflow 里多条 run）：
#   • 一个文件多条 run = 串行：auth 跑完才跑 orders…，总时长累加（数分钟）
#   • 每服务一个 workflow = 并行：同一 PR 事件同时触发，几乎同时跑完
# 选择性触发的依据：服务彼此独立，改 auth 不会弄坏 payments
#   GitHub 看整个 PR 改了哪些文件（非最新一次 commit）来决定跑哪些 workflow
#   只改了 auth + orders → 只有这两个工作流执行，tickets/payments 不跑`,
};

window.CODE_DATA.cicd['hosted-cluster-deploy'] =
    // 003 托管集群与镜像部署 —— 合并到 master 触发 构建镜像→push→滚动重启
`# .github/workflows/deploy-auth.yml —— 合并到 master 触发部署 auth
# 来源：016 Building an Image in an Action（构建并推送镜像 + 滚动部署）

name: deploy-auth
on:
  push:                     # 注意是 push 不是 pull_request
    branches:
      - master              # 合并 / 关闭 PR 实质就是向 master 一次 push
    paths:
      - 'auth/**'           # 仅当 auth 目录变化才部署该服务
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - run: cd auth && docker build -t stephengrider/auth .   # ① 构建镜像
      - run: docker login -u $DOCKER_USERNAME -p $DOCKER_PASSWORD  # ② 登录
        env:                # 密钥不写进脚本，从仓库加密 Secret 注入环境变量
          DOCKER_USERNAME: \${{ secrets.DOCKER_USERNAME }}
          DOCKER_PASSWORD: \${{ secrets.DOCKER_PASSWORD }}
      - run: docker push stephengrider/auth                    # ③ 推送到 Docker Hub
      - uses: digitalocean/action-doctl@v2     # ④ 装 doctl 并连上托管集群
        with:
          token: \${{ secrets.DIGITALOCEAN_ACCESS_TOKEN }}
      - run: doctl kubernetes cluster kubeconfig save ticketing
      - run: kubectl rollout restart deployment auth-depl      # ⑤ 滚动拉新镜像

# 持续部署链路：PR 合并进 master → push 事件触发本工作流 →
#   构建新镜像 → push 到镜像仓库 → kubectl rollout restart 让 Deployment
#   逐个用新镜像替换旧 Pod（滚动更新，零停机）→ 新代码自动上线`;

window.CODE_DATA.cicd['prod-vs-dev-manifest'] =
    // 004 Prod/Dev 清单与 Secret —— 目录拆分 / Skaffold 同步 / 手动建 Secret / 装 Ingress
`# 生产与开发清单分目录管理 + 手动建 Secret + 新集群装 Ingress-Nginx
# 来源：019 Applying Kubernetes Manifests / 020 Prod vs Dev Manifest Files

infra/
  k8s/        ← 通用清单：dev 与 prod 都要 apply（各 Deployment / Service）
  k8s-dev/    ← 仅开发集群：ingress-srv.yaml（host: ticketing.dev）
  k8s-prod/   ← 仅生产集群：ingress-srv.yaml（host: 真实域名）

# dev：Skaffold 本地热同步，额外带上 k8s-dev 目录的清单
# skaffold.yaml
deploy:
  kubectl:
    manifests:
      - ./infra/k8s/*.yaml
      - ./infra/k8s-dev/*.yaml      # 仅本地开发用的 ingress（ticketing.dev）

# prod：部署 Action 同时 apply 通用目录 + 生产目录（去掉开发专用配置）
# .github/workflows/deploy-manifests.yml 的两步
- run: kubectl apply -f infra/k8s
- run: kubectl apply -f infra/k8s-prod    # 生产专用 ingress（真实域名）

# 生产密钥：不放进镜像 / 代码 / 清单，用 kubectl 手动在集群里建 Secret
kubectl create secret generic jwt-secret --from-literal=JWT_KEY=asdf
#   Deployment 里用 env.valueFrom.secretKeyRef 注入，代码读 process.env.JWT_KEY

# 新建的生产集群是空的，没有 Ingress 控制器 → 需单独装一次 Ingress-Nginx
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/.../do/deploy.yaml`;

window.CODE_DATA.cicd['domain-go-live'] =
    // 005 域名配置与上线 —— 买域名→DNS 指向集群 LB→Ingress host→真实域名访问
`# 域名上线：买域名 → DNS 指向集群 LoadBalancer → Ingress 配 host
# 来源：028 Configuring the Domain Name

# ① 在域名商（如 Namecheap）把 Name Servers 改成 Custom DNS，指向云厂商
#    ns1.digitalocean.com / ns2.digitalocean.com / ns3.digitalocean.com

# ② 云控制台 Networking → Domains 添加你买的域名，再加两条解析记录：
#    A      @     -> 指向集群创建出的 LoadBalancer（其公网 IP）   TTL 30s
#    CNAME  www   -> 别名指向 @（让 www.域名 也解析到同一入口）   TTL 30s
#    集群的 LoadBalancer 是外部流量进入 Ingress-Nginx 的唯一入口

# ③ 改生产 Ingress 的 host 为真实域名（infra/k8s-prod/ingress-srv.yaml）
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: ingress-srv
  annotations:
    kubernetes.io/ingress.class: nginx
spec:
  rules:
    - host: www.ticketing-app.xyz   # 由 ticketing.dev 换成真实域名（带 www）
      http:
        paths:
          - path: /api/users/?(.*)
            pathType: Prefix
            backend:
              service: { name: auth-srv, port: { number: 3000 } }

# ④ 提 PR → 合并进 master → deploy-manifests 工作流 apply 生产清单
#    等 DNS 生效（约 10~15 分钟）→ 浏览器访问真实域名即可看到票务系统
# 全链路：用户 → DNS 解析到 LoadBalancer IP → Ingress 按 host/path 分发 → 各服务`;
