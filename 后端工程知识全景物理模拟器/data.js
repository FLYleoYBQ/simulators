/**
 * 数据配置文件 - 所有知识点和前置知识的定义
 * 便于后期维护和扩展
 */

const KNOWLEDGE_DATA = {
    // ========== 通信模式 ==========
    comm: {
        title: "通信模式层",
        topics: {
            "request-response": {
                num: "002",
                name: "请求-响应",
                level: "basic",
                concept: "最基础的通信模式：客户端发送请求，服务端处理后返回响应。简单直观，但不适合实时推送。",
                scenario: "REST API、网页请求、DNS查询、SQL查询、RPC调用",
                simulate: "requestResponse"
            },
            "sync-async": {
                num: "003", 
                name: "同步与异步",
                level: "basic",
                concept: "同步：调用后等待结果；异步：调用后立即返回，结果通过回调获取。",
                scenario: "同步用于简单请求，异步用于耗时操作",
                simulate: "syncAsync"
            },
            "push": {
                num: "004",
                name: "推送模式",
                level: "intermediate",
                concept: "服务端主动向客户端推送数据，无需客户端请求。需要保持长连接。",
                scenario: "即时通讯、实时通知、股票行情",
                simulate: "push"
            },
            "polling": {
                num: "005",
                name: "轮询",
                level: "basic",
                concept: "客户端定时发送请求检查更新。实现简单但效率低，浪费带宽。",
                scenario: "兼容性要求高的场景、简单通知检查",
                simulate: "polling"
            },
            "long-polling": {
                num: "006",
                name: "长轮询",
                level: "intermediate",
                concept: "请求保持连接直到有消息或超时。比普通轮询效率高，但仍需反复建立连接。",
                scenario: "即时通讯(早期)、消息推送",
                simulate: "longPolling"
            },
            "sse": {
                num: "007",
                name: "服务器推送事件",
                level: "intermediate",
                concept: "基于HTTP的单向推送，服务端可持续发送事件。轻量级，但只能服务端到客户端。",
                scenario: "股票行情、实时通知、新闻推送",
                simulate: "sse"
            },
            "pubsub": {
                num: "008",
                name: "发布订阅",
                level: "advanced",
                concept: "通过消息代理解耦发布者和订阅者。支持一对多通信，消息持久化。",
                scenario: "消息队列、事件驱动架构、微服务通信",
                simulate: "pubsub"
            },
            "multiplexing": {
                num: "009",
                name: "多路复用/解复用",
                level: "advanced",
                concept: "多个数据流共享同一连接（多路复用）或反之（连接池）。HTTP/2 多路复用、连接池都是实例。",
                scenario: "HTTP/2、QUIC、数据库连接池",
                simulate: "multiplexingDemo"
            }
        }
    },

    // ========== 协议栈 ==========
    proto: {
        title: "协议栈层",
        topics: {
            "proto-prop": {
                num: "002",
                name: "协议属性",
                level: "basic",
                concept: "协议的5大属性：数据格式、传输模式、寻址、可靠性、流向。理解这些才能选对协议。",
                scenario: "协议设计与选型",
                simulate: "protoProperties"
            },
            "osi": {
                num: "003",
                name: "OSI模型",
                level: "basic",
                concept: "开放系统互连参考模型，7层架构：物理层→数据链路层→网络层→传输层→会话层→表示层→应用层。",
                scenario: "理解网络协议分层、排查网络问题",
                simulate: "osi"
            },
            "ip": {
                num: "004",
                name: "IP协议",
                level: "basic",
                concept: "网络层协议，提供寻址和路由。IPv4: 32位; IPv6: 128位。包含TTL防止无限循环。",
                scenario: "所有网络通信",
                simulate: "ipProtocol"
            },
            "udp": {
                num: "005",
                name: "UDP协议",
                level: "basic",
                concept: "无连接、不可靠传输，头部仅8字节。速度快但不保证送达。",
                scenario: "视频直播、在线游戏、DNS查询",
                simulate: "udp"
            },
            "tcp": {
                num: "006",
                name: "TCP协议",
                level: "intermediate",
                concept: "面向连接、可靠传输，通过三次握手建立连接，提供顺序保证和重传机制。",
                scenario: "网页浏览、文件传输、邮件收发",
                simulate: "tcp"
            },
            "tls": {
                num: "007",
                name: "TLS协议",
                level: "intermediate",
                concept: "传输层安全协议，通过握手建立加密通道。TLS 1.3只需1-RTT。",
                scenario: "HTTPS、安全通信",
                simulate: "tls"
            },
            "http1": {
                num: "008",
                name: "HTTP/1.1",
                level: "basic",
                concept: "文本协议，支持持久连接。存在队头阻塞问题，每个请求需等待前一个完成。",
                scenario: "传统Web应用",
                simulate: "http1"
            },
            "websocket": {
                num: "010",
                name: "WebSocket",
                level: "intermediate",
                concept: "全双工通信协议，基于HTTP升级握手。保持长连接，双向实时通信。",
                scenario: "聊天应用、协作工具、在线游戏",
                simulate: "websocket"
            },
            "http2": {
                num: "011",
                name: "HTTP/2",
                level: "intermediate",
                concept: "二进制分帧，多路复用解决队头阻塞，头部压缩。仍基于TCP。",
                scenario: "现代Web应用、API服务",
                simulate: "http2"
            },
            "http3": {
                num: "012",
                name: "HTTP/3",
                level: "advanced",
                concept: "基于QUIC(UDP)，彻底解决队头阻塞，支持0-RTT握手。更快更可靠。",
                scenario: "高性能Web应用、移动端优化",
                simulate: "http3"
            },
            "grpc": {
                num: "013",
                name: "gRPC",
                level: "advanced",
                concept: "Google开源的高性能RPC框架，基于HTTP/2 + Protobuf。支持4种调用模式：一元、服务端流、客户端流、双向流。",
                scenario: "微服务内部通信、移动端API",
                simulate: "grpc"
            },
            "webrtc": {
                num: "014",
                name: "WebRTC",
                level: "advanced",
                concept: "浏览器实时音视频通信协议。基于UDP+SRTP，使用ICE/STUN/TURN进行NAT穿透。",
                scenario: "视频会议、P2P通话、屏幕共享",
                simulate: "webrtc"
            }
        }
    },

    // ========== 安全模型 ==========
    sec: {
        title: "安全模型层",
        topics: {
            "tls-handshake": {
                num: "009",
                name: "TLS握手",
                level: "intermediate",
                concept: "客户端与服务端协商密钥的过程。TLS 1.3简化为1-RTT，更快更安全。",
                scenario: "HTTPS连接建立",
                simulate: "tlsHandshake"
            },
            "certificate": {
                num: "009",
                name: "证书验证",
                level: "intermediate",
                concept: "CA签发的数字证书用于验证服务器身份，包含公钥和签名。",
                scenario: "HTTPS、代码签名",
                simulate: "certificate"
            },
            "encryption": {
                num: "009",
                name: "加密通信",
                level: "basic",
                concept: "对称加密用于数据传输(快)，非对称加密用于密钥交换(安全)。",
                scenario: "所有安全通信",
                simulate: "encryption"
            }
        }
    },

    // ========== 架构模式 ==========
    arch: {
        title: "架构模式层",
        topics: {
            "stateless": {
                num: "010",
                name: "无状态架构",
                level: "basic",
                concept: "每个请求独立处理，不依赖服务端会话。易扩展、易恢复，但需外部存储会话。",
                scenario: "REST API、微服务无状态层",
                simulate: "stateless"
            },
            "stateful": {
                num: "010",
                name: "有状态架构",
                level: "intermediate",
                concept: "服务端保存会话状态，响应更快但扩展复杂，需要会话同步。",
                scenario: "WebSocket服务、游戏服务器",
                simulate: "stateful"
            },
            "sidecar": {
                num: "011",
                name: "Sidecar模式",
                level: "advanced",
                concept: "主应用旁运行辅助进程，处理日志、监控、安全等横切关注点。",
                scenario: "Service Mesh、微服务基础设施",
                simulate: "sidecar"
            },
            "process-thread": {
                num: "004",
                name: "进程线程模型",
                level: "intermediate",
                concept: "进程：独立内存空间，隔离性好；线程：共享内存，切换快。Nginx多进程，Redis单线程。",
                scenario: "服务器架构设计",
                simulate: "processThread"
            }
        }
    },

    // ========== 负载均衡 ==========
    lb: {
        title: "负载均衡层",
        topics: {
            "round-robin": {
                num: "LB01",
                name: "轮询算法",
                level: "basic",
                concept: "按顺序依次分配请求到每台服务器。实现简单，但不考虑服务器性能差异。",
                scenario: "服务器配置相近的场景",
                simulate: "roundRobin"
            },
            "weighted": {
                num: "LB02",
                name: "加权轮询",
                level: "basic",
                concept: "根据服务器配置分配权重，高性能服务器处理更多请求。",
                scenario: "服务器配置差异大的集群",
                simulate: "weighted"
            },
            "least-conn": {
                num: "LB03",
                name: "最少连接",
                level: "intermediate",
                concept: "动态感知服务器当前连接数，将请求分配给最空闲的服务器。",
                scenario: "长连接服务、WebSocket",
                simulate: "leastConn"
            },
            "hash": {
                num: "LB04",
                name: "一致性哈希",
                level: "advanced",
                concept: "根据请求特征(如用户ID)计算哈希，同一用户总是路由到同一服务器。",
                scenario: "会话保持、缓存命中",
                simulate: "hash"
            }
        }
    },

    // ========== HTTPS 组合 ==========
    https: {
        title: "HTTPS 通信组合",
        topics: {
            "tls12-tcp": {
                num: "402",
                name: "TLS 1.2 over TCP",
                level: "intermediate",
                concept: "经典 HTTPS 模型。需要 TCP 三次握手 + TLS 1.2 双 RTT 握手，共 3-RTT 才能传数据。",
                scenario: "兼容性要求高的旧系统",
                simulate: "httpsTls12"
            },
            "tls13-tcp": {
                num: "403",
                name: "TLS 1.3 over TCP",
                level: "intermediate",
                concept: "TLS 1.3 简化握手为 1-RTT。配合 TCP 三次握手共 2-RTT 即可传数据，比 TLS 1.2 节省 1-RTT。",
                scenario: "现代 HTTPS 部署",
                simulate: "httpsTls13"
            },
            "https-quic": {
                num: "404",
                name: "HTTPS over QUIC",
                level: "advanced",
                concept: "QUIC 在传输层就集成了 TLS 1.3。首次连接 1-RTT 完成传输+加密握手。",
                scenario: "HTTP/3 部署",
                simulate: "httpsQuic"
            },
            "tfo-tls13": {
                num: "405",
                name: "TFO + TLS 1.3",
                level: "advanced",
                concept: "TCP Fast Open 让 TCP 握手 SYN 包就携带数据。配合 TLS 1.3 减少握手开销。",
                scenario: "重连场景的优化",
                simulate: "tfoTls13"
            },
            "tls13-0rtt": {
                num: "406",
                name: "TLS 1.3 + 0-RTT",
                level: "advanced",
                concept: "重新连接时使用之前的会话票据，0-RTT 直接发数据。但有重放攻击风险。",
                scenario: "已访问过的网站快速重连",
                simulate: "tls130rtt"
            },
            "quic-0rtt": {
                num: "407",
                name: "QUIC + 0-RTT",
                level: "advanced",
                concept: "QUIC 的杀手锏：重连时 0-RTT 完成所有握手，立即发送数据。",
                scenario: "移动网络切换、CDN加速",
                simulate: "quic0rtt"
            }
        }
    },

    // ========== 后端执行模式 ==========
    exec: {
        title: "后端执行模式",
        topics: {
            "process-thread-cpu": {
                num: "502",
                name: "进程/线程与CPU",
                level: "intermediate",
                concept: "进程独立内存空间但开销大；线程共享内存切换快。两者都需竞争CPU时间片。",
                scenario: "服务器架构设计",
                simulate: "processThreadCpu"
            },
            "accept-conn": {
                num: "503",
                name: "接受连接原理",
                level: "intermediate",
                concept: "内核维护两个队列：SYN队列（半连接）和Accept队列（全连接）。accept()从Accept队列取连接。",
                scenario: "理解连接积压、SYN洪水攻击",
                simulate: "acceptConn"
            },
            "socket-rw": {
                num: "504",
                name: "Socket 读写",
                level: "intermediate",
                concept: "send/recv并不直接传数据。send将数据放入发送缓冲区由内核异步发送；recv从接收缓冲区读取。",
                scenario: "高性能I/O编程",
                simulate: "socketRW"
            },
            "lar-roles": {
                num: "505",
                name: "Listener/Acceptor/Reader",
                level: "intermediate",
                concept: "三种角色：Listener监听端口、Acceptor接受连接、Reader读取数据。可由同一线程或不同线程承担。",
                scenario: "理解服务器架构",
                simulate: "larRoles"
            },
            "single-thread": {
                num: "506",
                name: "单线程模型",
                level: "basic",
                concept: "一个线程承担所有Listener+Acceptor+Reader职责。简单但CPU瓶颈明显。Node.js默认模式。",
                scenario: "Node.js、Redis、单核场景",
                simulate: "singleThread"
            },
            "single-listener-multi-reader": {
                num: "507",
                name: "单监听多读取",
                level: "intermediate",
                concept: "一个Acceptor接受连接，多个Reader并行处理读写。Memcached采用此模式。",
                scenario: "I/O密集型多核服务",
                simulate: "singleListenerMultiReader"
            },
            "msg-load-balancing": {
                num: "508",
                name: "消息负载均衡",
                level: "advanced",
                concept: "Reader读取消息后放入共享队列，Worker线程池竞争消费。RabbitMQ、消息队列模式。",
                scenario: "消息处理、任务队列",
                simulate: "msgLoadBalancing"
            },
            "multi-acceptor": {
                num: "509",
                name: "多Acceptor线程",
                level: "advanced",
                concept: "多个线程同时accept()同一个socket。会触发thundering herd（惊群）问题。",
                scenario: "Apache prefork、传统多进程服务器",
                simulate: "multiAcceptor"
            },
            "socket-sharding": {
                num: "510",
                name: "Socket Sharding",
                level: "advanced",
                concept: "SO_REUSEPORT让多个进程绑定同一端口，内核级别分配连接。Nginx 1.9+采用此方案。",
                scenario: "Nginx、高性能服务器",
                simulate: "socketSharding"
            },
            "idempotency": {
                num: "511",
                name: "幂等性",
                level: "intermediate",
                concept: "同一请求重复执行多次结果相同。GET/PUT/DELETE是幂等的，POST不是。重试场景必须考虑。",
                scenario: "支付、订单、API设计",
                simulate: "idempotency"
            },
            "nagle": {
                num: "512",
                name: "Nagle算法",
                level: "advanced",
                concept: "TCP默认开启，将小包合并成大包发送以提高带宽利用率。但会增加延迟，实时应用需关闭(TCP_NODELAY)。",
                scenario: "实时游戏、SSH、telnet需禁用",
                simulate: "nagle"
            }
        }
    },

    // ========== 代理 ==========
    proxy: {
        title: "代理与负载均衡器",
        topics: {
            "forward-reverse": {
                num: "601",
                name: "正向 vs 反向代理",
                level: "basic",
                concept: "正向代理代表客户端访问外部(VPN);反向代理代表服务端接收请求(Nginx)。客户端是否知情是关键区别。",
                scenario: "翻墙、CDN、API网关",
                simulate: "forwardReverse"
            },
            "l4-l7": {
                num: "602",
                name: "L4 vs L7 负载均衡",
                level: "intermediate",
                concept: "L4基于IP+端口转发(快但不懂内容);L7解析应用层协议(灵活但开销大)。LVS是L4,Nginx是L7。",
                scenario: "选择负载均衡方案",
                simulate: "l4l7"
            },
            "ws-proxying": {
                num: "603",
                name: "WebSocket代理",
                level: "advanced",
                concept: "WebSocket是长连接，代理需处理Upgrade握手并保持TCP通道。L7代理需识别WS协议。",
                scenario: "Nginx代理WebSocket、API网关",
                simulate: "wsProxying"
            }
        }
    },

    // ========== 实战案例 ==========
    cases: {
        title: "实战案例",
        topics: {
            "chatgpt-sse": {
                num: "701",
                name: "ChatGPT 的 SSE",
                level: "intermediate",
                concept: "ChatGPT 流式输出使用 SSE 实现。每生成一个 token 就推送一个事件，给用户打字机效果。",
                scenario: "AI 流式响应、长文本生成",
                simulate: "chatgptSse"
            },
            "request-journey": {
                num: "704",
                name: "请求的完整旅程",
                level: "advanced",
                concept: "从浏览器输入URL到看到页面：DNS解析→TCP握手→TLS握手→HTTP请求→后端处理→响应渲染。",
                scenario: "面试题、性能优化",
                simulate: "requestJourney"
            },
            "jwt": {
                num: "705",
                name: "JWT 令牌",
                level: "intermediate",
                concept: "无状态身份令牌，由Header.Payload.Signature组成。优点：无需服务端存储；缺点：无法主动撤销、体积大。",
                scenario: "API认证、单点登录",
                simulate: "jwt"
            },
            "select-count": {
                num: "706",
                name: "SELECT COUNT 性能",
                level: "intermediate",
                concept: "SELECT COUNT(*)在大表上需全表扫描，可能极慢。MyISAM存储行数;InnoDB需要实时计算。",
                scenario: "数据库性能调优",
                simulate: "selectCount"
            }
        }
    },

    // ========== 内核与安全 ==========
    kernel: {
        title: "内核与安全",
        topics: {
            "kernel-conn": {
                num: "801",
                name: "内核连接管理",
                level: "advanced",
                concept: "内核为每个TCP连接维护socket结构、发送/接收缓冲区、序列号、窗口等状态。占用约5-10KB内存。",
                scenario: "C10K、C100K问题",
                simulate: "kernelConn"
            },
            "port-exhaustion": {
                num: "802",
                name: "TCP端口耗尽",
                level: "advanced",
                concept: "客户端发起大量连接时，源端口范围(默认32768-60999)耗尽会导致连接失败。需调整端口范围或复用。",
                scenario: "高并发客户端、压测",
                simulate: "portExhaustion"
            },
            "owasp": {
                num: "804",
                name: "OWASP 安全建议",
                level: "intermediate",
                concept: "OWASP Top 10：注入、失效认证、敏感数据泄露、XXE、失效访问控制、安全配置错误、XSS、不安全反序列化等。",
                scenario: "Web应用安全设计",
                simulate: "owasp"
            }
        }
    },

    // ========== 全栈实战：从零造一个应用 ==========
    fullstack: {
        title: "全栈实战 · 从零造一个应用",
        topics: {
            "req-design": {
                num: "901",
                name: "需求分析与协议选型",
                level: "basic",
                concept: "造应用第一步：按实时性/可靠性/流向需求选协议。运用【协议栈·协议5大属性】和【通信模式】——查询类用 HTTP 请求-响应，实时类用 WebSocket，内部服务用 gRPC。",
                scenario: "项目启动、技术选型评审",
                simulate: "designSelect"
            },
            "http-server": {
                num: "902",
                name: "搭建 HTTP 服务接收请求",
                level: "basic",
                concept: "起一个后端服务。运用【通信模式·请求-响应】和【执行模式·接受连接/Socket读写/单线程事件循环】——socket→bind→listen→accept→read→处理→write 这条链路真正跑起来。",
                scenario: "搭建 API 服务骨架",
                simulate: "httpServer"
            },
            "tls-setup": {
                num: "903",
                name: "配置 HTTPS 加密",
                level: "intermediate",
                concept: "给服务加锁。运用【安全·TLS握手/证书验证】和【HTTPS组合】——申请证书、启用 TLS 1.3、把 HTTP 升级为 HTTPS，让传输加密且可信。",
                scenario: "生产环境必备的传输安全",
                simulate: "tlsSetup"
            },
            "auth-jwt": {
                num: "904",
                name: "用户认证与会话",
                level: "intermediate",
                concept: "让应用认得用户。运用【实战·JWT】和【架构·无状态】——登录签发 JWT，后续请求带 Token，服务端验签即识别身份，无需服务端存会话，便于横向扩展。",
                scenario: "注册登录、API 鉴权",
                simulate: "authJwt"
            },
            "realtime": {
                num: "905",
                name: "实时特性（通知与聊天）",
                level: "intermediate",
                concept: "加实时能力。运用【通信模式·推送/SSE/WebSocket】——聊天和双向交互用 WebSocket，单向进度/通知流用 SSE，按场景选最轻的方案。",
                scenario: "站内通知、在线聊天、进度推送",
                simulate: "realtimeFeature"
            },
            "scale-out": {
                num: "906",
                name: "横向扩展扛流量",
                level: "advanced",
                concept: "流量变大后扩容。运用【代理·反向代理/L4-L7】【负载均衡·轮询/最少连接】【架构·无状态】——Nginx 反向代理 + 多实例 + 负载均衡，把请求摊到多台机器。",
                scenario: "应对增长、消除单点",
                simulate: "scaleOut"
            },
            "data-perf": {
                num: "907",
                name: "数据层与性能优化",
                level: "intermediate",
                concept: "解决数据库瓶颈。运用【实战·SELECT COUNT 陷阱】和【多路复用·连接池】——用连接池复用 DB 连接、加索引、用缓存/估算替代大表 COUNT，把慢查询治理掉。",
                scenario: "数据库调优、降低延迟",
                simulate: "dataPerf"
            },
            "ship-secure": {
                num: "908",
                name: "上线与安全加固",
                level: "advanced",
                concept: "发布前收尾。运用【内核·端口耗尽】和【安全·OWASP Top 10】——压测发现端口/连接瓶颈并调优，按 OWASP 清单加固，配好监控日志再上线。",
                scenario: "压测、安全审计、正式发布",
                simulate: "shipSecure"
            }
        }
    }
};

// ========== 前置知识库 ==========
const PREREQUISITE_DATA = {
    network: {
        title: "🌐 网络基础",
        keywords: [
            { id: "osi", name: "OSI模型", desc: "开放系统互连参考模型，7层网络架构", sim: "osi" },
            { id: "packet", name: "数据包", desc: "网络传输的基本单位，包含头部和数据", sim: "packet" },
            { id: "port", name: "端口", desc: "16位数字(0-65535)，标识主机上的应用程序", sim: "port" },
            { id: "ip", name: "IP地址", desc: "网络层地址，标识网络中的设备", sim: "ip" },
            { id: "mac", name: "MAC地址", desc: "网卡的硬件地址，48位，如 AA:BB:CC:DD:EE:FF", sim: "mac" },
            { id: "subnet", name: "子网掩码", desc: "划分网络号和主机号，如 255.255.255.0", sim: "subnet" },
            { id: "gateway", name: "网关", desc: "连接不同网络的设备，路由器是典型网关", sim: "gateway" },
            { id: "dns", name: "DNS解析", desc: "域名→IP的映射，递归+迭代查询", sim: "dns" },
            { id: "cdn", name: "CDN", desc: "内容分发网络，就近访问加速", sim: "cdn" },
            { id: "multiplexing", name: "多路复用", desc: "多个信号共享同一传输通道的技术", sim: "multiplex" },
            { id: "rtt", name: "RTT", desc: "往返时间，数据从发送到收到确认的时间", sim: "rtt" },
            { id: "http-status", name: "HTTP状态码", desc: "1xx/2xx/3xx/4xx/5xx 五大类", sim: "httpStatus" }
        ]
    },
    transport: {
        title: "📡 传输协议",
        keywords: [
            { id: "tcp", name: "TCP", desc: "传输控制协议，可靠、有序、面向连接", sim: "tcp" },
            { id: "udp", name: "UDP", desc: "用户数据报协议，快速、无连接、不保证送达", sim: "udp" },
            { id: "handshake", name: "三次握手", desc: "TCP建立连接：SYN→SYN-ACK→ACK", sim: "handshake" },
            { id: "wave", name: "四次挥手", desc: "TCP断开连接：FIN→ACK→FIN→ACK", sim: "wave" },
            { id: "flow-control", name: "流量控制", desc: "防止发送方淹没接收方的机制", sim: "flow" },
            { id: "congestion", name: "拥塞控制", desc: "防止网络过载的算法(慢启动、拥塞避免)", sim: "congestion" },
            { id: "sliding-window", name: "滑动窗口", desc: "TCP批量发送的窗口机制，避免逐个确认", sim: "slidingWindow" },
            { id: "keepalive", name: "Keep-Alive", desc: "复用TCP连接，减少握手开销", sim: "keepalive" },
            { id: "time-wait", name: "TIME_WAIT", desc: "TCP连接关闭后的等待状态(2MSL)", sim: "timeWait" }
        ]
    },
    security: {
        title: "🔒 安全概念",
        keywords: [
            { id: "symmetric", name: "对称加密", desc: "加解密使用同一密钥，速度快(AES, ChaCha20)", sim: "symmetric" },
            { id: "asymmetric", name: "非对称加密", desc: "公钥加密私钥解密，用于密钥交换(RSA, ECDSA)", sim: "asymmetric" },
            { id: "hash", name: "哈希算法", desc: "单向压缩函数，如 SHA-256、MD5", sim: "hash" },
            { id: "hmac", name: "HMAC", desc: "带密钥的哈希消息认证码", sim: "hmac" },
            { id: "certificate", name: "数字证书", desc: "CA签发的身份证明，包含公钥和签名", sim: "cert" },
            { id: "pfs", name: "前向保密", desc: "密钥泄露不影响历史通信安全", sim: "pfs" },
            { id: "csrf", name: "CSRF", desc: "跨站请求伪造，借用户身份发起请求", sim: "csrf" },
            { id: "xss", name: "XSS", desc: "跨站脚本攻击，注入恶意JS到页面", sim: "xss" },
            { id: "sql-injection", name: "SQL注入", desc: "通过输入构造恶意SQL查询", sim: "sqlInjection" }
        ]
    },
    system: {
        title: "💻 系统概念",
        keywords: [
            { id: "process", name: "进程", desc: "程序的运行实例，独立内存空间", sim: "process" },
            { id: "thread", name: "线程", desc: "进程内的执行单元，共享内存", sim: "thread" },
            { id: "socket", name: "Socket", desc: "网络通信端点，文件描述符", sim: "socket" },
            { id: "fd", name: "文件描述符", desc: "内核用于标识打开文件的整数", sim: "fd" },
            { id: "context-switch", name: "上下文切换", desc: "CPU从一个进程切换到另一个的开销", sim: "context" },
            { id: "blocking-io", name: "阻塞/非阻塞I/O", desc: "I/O 调用是否立即返回", sim: "blockingIO" },
            { id: "epoll", name: "epoll", desc: "Linux 高性能事件通知机制", sim: "epoll" },
            { id: "zero-copy", name: "零拷贝", desc: "避免内核态-用户态数据拷贝", sim: "zeroCopy" },
            { id: "memory-mapping", name: "内存映射", desc: "mmap 将文件映射到进程地址空间", sim: "mmap" },
            { id: "ipc", name: "进程间通信", desc: "管道、共享内存、消息队列、信号", sim: "ipc" }
        ]
    }
};

// 导出
if (typeof module !== 'undefined') module.exports = { KNOWLEDGE_DATA, PREREQUISITE_DATA };
