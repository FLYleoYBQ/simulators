/**
 * 参考代码 / 配置 · 模块5 后端执行模式（exec）
 *
 * 内容来源：h:\后端\TXT\05（进程/线程 ~ Nagle 算法 共 11 节）及对应动画演示的真实技术细节。
 * 执行模式/内核类知识点放 C / 系统调用伪代码（socket/bind/listen/accept/epoll/send/recv 等）。
 * key 必须与 data.js 中 exec.topics 的 key 完全一致。
 * 每段代码的物理行号与对应动画函数的步骤对齐，供 simulators-5-exec.js 里 codeHL(行号) 点亮。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.exec = {
    // 行级对齐：① 进程 fork ② 线程 pthread ③ 多任务入队 ④ 调度器轮转 ⑤ 排队等待
    "process-thread-cpu": `// 进程 vs 线程：都要竞争 CPU 时间片
// 进程：独立内存空间，上下文切换 ~3-10us
pid_t pid = fork();           // 创建进程，复制整个地址空间
if (pid == 0) {
    run_worker();             // 子进程：独立的堆/栈
}
// 线程：共享内存，上下文切换 ~1-3us
pthread_t t;
pthread_create(&t, NULL, run_worker, NULL); // 共享同一地址空间
// 8 个任务，4 核 CPU
for (int i = 0; i < 8; i++)
    spawn_task(i);            // 任务进入就绪队列
// 内核调度器按时间片轮转分配 CPU
schedule_round_robin(cpus = 4); // 每片几毫秒，到点切换
// 超过核数的任务排队等待 -> 阻塞与延迟`,

    // 行级对齐：① SYN 队列 ② 移入 Accept 队列 ③ accept() 取出 ④ 队列满/SYN 洪水
    "accept-conn": `// 内核维护 SYN 队列(半连接) 与 Accept 队列(全连接)
int fd = socket(AF_INET, SOCK_STREAM, 0);
bind(fd, &addr, sizeof(addr));    // 绑定 IP + 端口
listen(fd, backlog);              // backlog 控制 Accept 队列大小
// —— 以下由内核完成（应用无感知）——
// 1) 收到客户端 SYN，建半连接，记入 SYN 队列
//    内核回 SYN-ACK，状态 SYN_RECV
// 2) 收到客户端 ACK，三次握手完成
//    连接从 SYN 队列移入 Accept 队列
while (1) {
    // 3) 应用调用 accept()，从 Accept 队列取出连接
    int conn = accept(fd, NULL, NULL); // 队列空则阻塞
    handle(conn);                 // 得到连接 fd，开始读写
}
// 4) 队列满 -> 新连接被丢弃 / 拒绝
//    SYN 洪水：只发 SYN 不发 ACK，撑爆 SYN 队列`,

    // 行级对齐：① send 入发送缓冲区 ② 内核异步发出 ③ 响应入接收缓冲区 ④ recv 拷贝出来
    "socket-rw": `// send/recv 只与内核缓冲区交互，不直接收发网络数据
char buf[4096];
// 1) send()：把数据从应用拷贝进发送缓冲区(SO_SNDBUF)
int n = send(fd, data, len, 0);   // 拷贝完即返回，不等对端
// 2) 内核按 TCP 协议异步把发送缓冲区数据发到网卡
//    应用此时已可继续做别的事
// 3) 对端响应到达，内核放入接收缓冲区(SO_RCVBUF)
//    并回 ACK、更新滑动窗口
// 4) recv()：从接收缓冲区把数据拷贝到应用内存
int m = recv(fd, buf, sizeof(buf), 0);
// 缓冲区满 -> send 阻塞或返回 EAGAIN
// 缓冲区空 -> recv 阻塞（非阻塞则 EAGAIN）`,

    // 行级对齐：① Listener listen ② Acceptor accept ③ Reader read ④ 分工=架构
    "lar-roles": `// 三种角色：Listener / Acceptor / Reader 可同线程或分线程
// 1) Listener：listen() 监听端口，持有 socket
int sock = socket(AF_INET, SOCK_STREAM, 0);
listen(sock, backlog);            // 等待连接就绪事件
// 2) Acceptor：accept() 取出连接，分配 fd
int conn = accept(sock, NULL, NULL);
// 3) Reader：read() 读取数据并处理业务
char buf[4096];
read(conn, buf, sizeof(buf));     // 读请求字节
handle_request(buf);              // 解析 + 处理
// 三角色分工方式不同 -> 不同的服务器架构`,

    // 行级对齐：① 事件循环 epoll_wait ② 派发 accept/读写 ③ 慢任务阻塞 ④ 优点与应用
    "single-thread": `// 单线程事件循环：一个线程兼任 Listener+Acceptor+Reader
int ep = epoll_create1(0);
epoll_ctl(ep, EPOLL_CTL_ADD, listen_fd, &ev); // 注册监听 fd
while (1) {                       // 事件循环
    int n = epoll_wait(ep, events, MAX, -1);  // 等待就绪事件
    for (int i = 0; i < n; i++) {
        if (events[i].data.fd == listen_fd)
            accept_new_conn(ep);  // 新连接：accept 后注册
        else
            handle_io(events[i]); // 就绪连接：非阻塞读写
    }
    // 单个慢任务会阻塞整个事件循环
}
// 优点：无锁、无竞争、代码简单
// 优点：基于 epoll 可撑 10k+ 并发连接
// 应用：Node.js(libuv)、Redis、Nginx Worker`,

    // 行级对齐：① 主线程 accept ② 轮询分发 ③ Reader 池并行 ④ 主从 Reactor
    "single-listener-multi-reader": `// 单 Listener / 多 Reader (Memcached 主从 Reactor)
// 主线程：只负责 accept()
void *main_loop() {
    int conn = accept(listen_fd, NULL, NULL);
    int r = next_reader_round_robin(); // 轮询选一个 Reader
    dispatch(readers[r], conn);   // 把连接交给某个 Reader
}
// Reader 池：N 个线程，每个处理多个连接
void *reader_loop(int id) {
    int ep = epoll_create1(0);    // 每个 Reader 独立 epoll
    while (1) {
        epoll_wait(ep, events, MAX, -1);
        handle_io(events);        // 并行读写，利用多核
    }
}
// 主线程 accept，Reader 池并行 I/O：经典主从 Reactor`,

    // 行级对齐：① Reader 入队 ② Worker 抢锁出队 ③ 处理 ④ 解耦/消息队列
    "msg-load-balancing": `// 消息负载均衡：Reader 读取 -> 共享队列 -> Worker 池竞争消费
Queue shared_q;                   // 线程安全的共享队列
Mutex lock;                       // 保护队列的互斥锁
// —— Reader：读取并解析请求，投递消息 ——
void reader() {
    Msg m = parse(read(conn));    // 读连接并解析成消息
    enqueue(&shared_q, m);        // 放入共享队列
}
// —— Worker 池：多个线程竞争消费 ——
void worker(int id) {
    while (1) {
        lock_acquire(&lock);      // 抢锁
        Msg m = dequeue(&shared_q); // 取出一条消息
        lock_release(&lock);
        process(m);               // 执行业务（解耦于读取）
    }
}
// 应用：RabbitMQ、Kafka 消费者组`,

    // 行级对齐：① 共享 socket ② 全部唤醒 ③ 仅一个抢到 ④ accept_mutex / REUSEPORT
    "multi-acceptor": `// 多 Acceptor 共享一个 socket：会触发惊群(thundering herd)
int sock = socket(AF_INET, SOCK_STREAM, 0);
listen(sock, backlog);            // 同一个监听 socket
// 启动 N 个线程，都对同一 socket 调 accept()
void *acceptor(int id) {
    while (1) {
        // 新连接到来 -> 所有 Acceptor 都被唤醒（惊群）
        int conn = accept(sock, NULL, NULL);
        if (conn < 0) continue;   // 只有一个抢到，其余白醒
        handle(conn);             // 抢到者独占该连接
    }
}
// Linux 优化：accept_mutex 让每次只唤醒一个线程
// 现代方案：SO_REUSEPORT 让内核分流（见下一节）`,

    // 行级对齐：① 设 SO_REUSEPORT 绑定 ② 内核按四元组哈希分流 ③ 本进程独占 ④ 支持版本
    "socket-sharding": `// Socket Sharding：SO_REUSEPORT 让多进程绑定同一端口
int sock = socket(AF_INET, SOCK_STREAM, 0);
int on = 1;
setsockopt(sock, SOL_SOCKET, SO_REUSEPORT, &on, sizeof(on));
bind(sock, &addr, sizeof(addr));  // 多个进程绑定同一 IP:端口
listen(sock, backlog);            // 每个进程有独立的队列
while (1) {
    // 内核按连接四元组哈希，把连接分到某个进程（无锁）
    int conn = accept(sock, NULL, NULL);
    handle(conn);                 // 本进程独占，无惊群无竞争
}
// Linux 3.9+ 支持；Nginx 1.9.1+ 默认开启`,

    // 行级对齐：① 非幂等扣款 ② 重试重复扣 ③ 带 key 去重 ④ 命中去重返回原结果
    "idempotency": `// 幂等性：同一请求重复执行，结果不变（重试安全）
// 非幂等：直接扣款，重试会重复扣
POST /pay { amount: 100 }
balance = balance - amount;       // 第一次：1000 -> 900
// 响应丢失，客户端重试同一请求
balance = balance - amount;       // 重试又扣：900 -> 800（错误！）
// 幂等：携带唯一 idempotency-key 去重
POST /pay { amount: 100, key: "abc123" }
if (seen(key)) return saved_result(key); // key 已处理则直接返回
balance = balance - amount;       // 首次：1000 -> 900
save_result(key, result);         // 记录 key 与结果
// 重试同一 key：命中去重，余额仍为 900
// 约定：GET/PUT/DELETE 幂等，POST 默认不幂等`,

    // 行级对齐：① 连续写小数据 ② Nagle 合并大包 ③ TCP_NODELAY 立即发 ④ 场景取舍
    "nagle": `// Nagle 算法：合并小包，减少 40 字节头部浪费
// 应用连续写入小数据 H e l l o
for (char *c = "Hello"; *c; c++)
    send(fd, c, 1, 0);            // 每次只写 1 字节
// —— 开启 Nagle（默认）——
// 有未确认数据时，小包先缓存，等凑满 MSS 或收到 ACK 再发
// 结果：多个字节合并成 1 个大包，省带宽但增加延迟
// —— 关闭 Nagle：TCP_NODELAY ——
int on = 1;
setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &on, sizeof(on));
// 每个小包立即发送：低延迟，但带宽开销大
// SSH / 实时游戏 / TLS 握手：需 TCP_NODELAY=1
// HTTP 等批量传输：保持默认 Nagle 即可`
};
