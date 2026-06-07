/**
 * 模块三 · Docker 容器化 (docker) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.docker[知识点key]
 * key 必须与 data.js 中 docker.topics 的键完全一致：
 *   why-docker / what-is-container / container-lifecycle /
 *   dockerfile / build-cache / dockerizing-services
 *
 * 内容忠实取材自课程字幕（Section 24 Docker 附录 + Section 03 Posts 服务容器化），
 * 改写为真实 Dockerfile / docker 命令 / 分层清单，逐行渲染、行号从 1 开始，
 * 供 simulators-3-docker.js 用 codeHL(n) 点亮对应行（行号不越界）。
 * 素材来源：24/002,009,014,025,028,032 + 03/006。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.docker = {
    // 001 为什么需要 Docker —— 环境差异噩梦 → 一条命令跑起来
    'why-docker': `# 为什么需要 Docker —— 环境差异噩梦 → 一条命令跑起来
# 来源：Section 24 · 002 Why Use Docker

## 痛点：手动安装软件的死循环（以 Redis 为例）
# ① 照官方文档敲下安装命令
$ <按文档逐条安装>          # 缺某个程序 -> 安装报错
# ② Google 排查 -> 补依赖 -> 重试
# ③ 换台机器 / 改天再装 -> 又冒出新的错误
# 「在我机器上能跑」 != 在你机器上也能跑

## Docker 的解法：一条命令直接跑
$ docker run -it redis     # 短暂停顿后，Redis 实例瞬间就绪

## 为什么可以这么简单？
# 镜像里已打包好：代码 + 运行时 + 依赖 + 系统库
# 任何装了 Docker 的机器，运行环境字节级一致
# -> 不必在每台机器重复折腾安装与依赖`,

    // 002 镜像与容器的本质 —— namespace 隔离 + cgroup 限额
    'what-is-container': `// 镜像与容器的本质 —— namespace 隔离 + cgroup 限额
// 来源：Section 24 · 009 What's a Container

// 操作系统内核 (kernel)：程序与硬件之间的中间层
程序(Chrome/Node) --system call--> kernel --> 硬件(硬盘/CPU/内存)
// 程序不直接碰硬件，而是通过「系统调用」请求内核代劳

// 难题：Chrome 要 Python2，Node 要 Python3，但不能并存
// 解法① namespace（命名空间）：按进程隔离资源视图
namespace: 给 Chrome 划一段硬盘放 Python2
namespace: 给 Node   划一段硬盘放 Python3
// 内核看 system call 来自哪个进程，定向到对应的那段资源
// 可隔离：硬盘区域 / 网络设备 / 进程间通信 / 可见进程

// 解法② cgroup（控制组）：限制进程能用多少资源
cgroup: 限制内存 / CPU / 磁盘 IO / 网络带宽 用量

// 容器 = 一个(组)进程 + 专属的一段资源
容器 = 运行的进程 + namespace 隔离 + cgroup 限额
// 它不是虚拟机，没有自己的内核，只是被「关进单间」的进程

// 镜像 -> 容器：镜像 = 文件系统快照 + 启动命令
// 内核划资源段 -> 放入镜像文件快照 -> 执行启动命令 -> 进程诞生`,

    // 003 容器生命周期与常用命令 —— run=create+start，状态机流转
    'container-lifecycle': `// 容器生命周期与常用命令
// 来源：Section 24 · 014 Container Lifecycle

// docker run = docker create + docker start
$ docker create hello-world      // 创建：备好文件系统快照，返回容器 ID
$ docker start -a <容器ID>       // 启动：执行启动命令；-a 附着并打印输出
// create 管「准备文件系统」，start 管「执行启动命令」

// 状态机流转：
// [Created] --start--> [Running] --进程退出--> [Exited 已停止]
//             [Running] --stop----------------> [Exited]
//             [Exited]  --rm------------------> [Removed 已删除]
// 容器主进程一旦退出，容器就停止（Exited）

// 日常操作手册：
$ docker ps               // 看「运行中」的容器
$ docker ps --all         // 看启动过的所有容器（含已退出）
$ docker logs <ID>        // 取容器输出的日志（不重新运行）
$ docker exec -it <ID> sh // 进正在运行的容器里执行命令（排错）
$ docker stop <ID>        // 停止容器（发 SIGTERM 优雅关闭）
$ docker rm <ID>          // 删除已停止的容器
// run 默认打印容器输出；start 默认不打印，需 -a 附着`,

    // 004 Dockerfile 与镜像分层 —— 每条指令生成一只读层
    'dockerfile': `# Dockerfile 与镜像分层 —— 每条指令生成一只读层
# 来源：Section 24 · 025 Creating / 028 Dockerfile Teardown

# 每行 = 一个「指令(instruction)」+「参数(argument)」
FROM alpine                 # ① 选基础镜像（一切的起点）
RUN  apk add --update redis # ② 构建时执行命令：装依赖/软件
CMD  ["redis-server"]       # ③ 容器启动时默认执行的命令

# 三条最常用指令：
#   FROM —— 指定作为基底的镜像
#   RUN  —— 准备镜像时执行命令（生成新层）
#   CMD  —— 镜像跑成容器时执行的启动命令

# 分层模型：每条指令都在上一层之上叠加一只读层
#   层0  FROM alpine          -> 基础文件系统快照
#   层1  RUN apk add redis    -> 在层0上加 redis，得新快照
#   层2  CMD [redis-server]   -> 记录启动命令，得最终镜像
# 层层只读叠加 = 最终镜像；容器运行时再盖一层可写层

# 构建：Dockerfile 交给 Docker client -> server 逐行解释执行
$ docker build .            # 末尾输出最终镜像的 ID`,

    // 005 构建缓存与层优化 —— 命中缓存 vs 失效重建
    'build-cache': `# 构建缓存与层优化 —— 命中缓存 vs 失效重建
# 来源：Section 24 · 032 Rebuilds with Cache

# 规则：某层及其之前都没变 -> 复用缓存；一旦变了 -> 它及其后全部重建

# ❌ 反例：源码先 COPY，改一行代码就重装依赖
FROM node:alpine
WORKDIR /app
COPY ./ ./              # 源码一变，这层失效
RUN  npm install        # -> 依赖被迫重新安装（慢）
CMD  ["npm", "start"]

# ✅ 正解：不常变的依赖安装放前，源码 COPY 放后
FROM node:alpine
WORKDIR /app
COPY package.json ./    # 只拷依赖清单
RUN  npm install        # package.json 没变 -> 命中缓存(using cache)
COPY ./ ./              # 源码变只让这层及之后重建
CMD  ["npm", "start"]

# 只改源码时：第 14~17 行命中缓存，仅第 18 行起重建 -> 重建飞快
# 经验：可能变动的指令，尽量往 Dockerfile 下方放`,

    // 006 给各服务容器化 —— 各写 Dockerfile，build -t 打标签，push 仓库
    'dockerizing-services': `# 给各服务容器化 —— 各写 Dockerfile，build -t 打标签，push 仓库
# 来源：Section 03 · 006 Dockerizing the Posts Service

# posts/Dockerfile —— 博客系统的 posts 服务
FROM node:alpine            # 基础镜像：带 Node 的精简版
WORKDIR /app                # 设定后续指令的工作目录
COPY package.json ./        # 先拷依赖清单（缓存友好）
RUN  npm install            # 安装依赖
COPY ./ ./                  # 再拷其余源码
CMD  ["npm", "start"]       # 启动命令

# posts/.dockerignore —— 别把本机 node_modules 拷进镜像
node_modules                # 镜像构建时会自行安装依赖

# 为每个服务各写一个 Dockerfile：posts / comments / query / moderation ...
# 构建并打标签（-t = tag）：
$ cd posts    && docker build -t yourname/posts .
$ cd comments && docker build -t yourname/comments .
# 推送到镜像仓库（如 Docker Hub），供 K8s 拉取：
$ docker push yourname/posts
$ docker push yourname/comments
# 至此每个微服务都成了可移植镜像 -> 下一步交给 Kubernetes 编排`,
};
