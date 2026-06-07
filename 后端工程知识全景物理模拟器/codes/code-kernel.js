/**
 * 参考代码 / 配置 · 模块10 内核与安全（kernel）
 *
 * 内容来源：h:\后端\TXT\08（001 内核如何管理后端连接 / 002 TCP 端口耗尽 / 004 OWASP 安全建议）。
 * key 必须与 data.js 中 kernel.topics 的 key 完全一致（kernel-conn / port-exhaustion / owasp）。
 * 每段代码的物理行号与对应动画函数的步骤对齐，供 simulators-10-kernel.js 里 codeHL(行号) 点亮。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.kernel = {
    // 行级动画对齐：① 创建监听 socket（SYN/accept 队列） ② 每连接分配 struct sock ③ accept 取连接 ④ 内存估算
    "kernel-conn": `// 内核如何管理后端 TCP 连接（C 伪代码）
// 创建监听 socket：内核为它准备 SYN 队列 + accept 队列
int lfd = socket(AF_INET, SOCK_STREAM, 0);
bind(lfd, &addr, sizeof(addr));   // 绑定 IP + 端口
listen(lfd, backlog);             // SYN 队列 / accept 队列就绪
// 每条连接，内核分配一个 struct sock 结构
struct sock {
  struct tuple4 id;     // 源IP+源端口+目的IP+目的端口
  int    state;         // 状态机：SYN_RCVD / ESTABLISHED ...
  uint32 seq, ack;      // 序列号 / 确认号 / 滑动窗口
  char   send_buf[BUF]; // 发送缓冲区
  char   recv_buf[BUF]; // 接收缓冲区
};                      // 每条连接约占 5-10 KB 内存
// accept 取出一条已完成三次握手的连接
struct sock *conn = accept(lfd);  // 从 accept 队列弹出一份 struct sock
// 连接数 x 5-10KB：百万连接需 5-10 GB 内存
size_t total_mem = conn_count * 5 * KB;  // C10K -> C10M 的难点`,

    // 行级动画对齐：① 四元组唯一标识连接 ② 仅源端口可变(约28K) ③ 端口耗尽连接失败 ④ 修复手段
    "port-exhaustion": `// TCP 端口耗尽：源端口范围被占满，新连接无法建立
// 一条连接由四元组唯一标识
struct tuple4 {
  ip_t   src_ip;    // 源IP：客户端固定
  port_t src_port;  // 源端口：内核临时分配（唯一变量）
  ip_t   dst_ip;    // 目的IP：服务端固定
  port_t dst_port;  // 目的端口：服务端固定（如 443）
};
// 三项固定，只剩源端口可变 -> 范围 32768~60999 约 28K
for (port = 32768; port <= 60999; port++) {
  conn = connect(dst_ip, dst_port);  // 每条连接占用一个源端口
  if (conn < 0) {
    // 端口用尽：Cannot assign requested address
    perror("端口耗尽，新连接无法建立");
    break;
  }
}
// 修复：复用连接/连接池、缩短 TIME_WAIT、调大端口范围
use_connection_pool();`,

    // 行级动画对齐：第 2~11 行依次对应 A01~A10 十类风险，由 hl[i]() 逐条点亮
    "owasp": `// OWASP Top 10：后端常见安全风险与代码示例（每行一类风险）
db.query("SELECT * FROM orders WHERE id=" + req.params.id);  // A01 失效的访问控制：未校验资源归属
http.post("http://api/login", { password: pwd });            // A02 加密失败：明文传输应改用 TLS
db.query("SELECT * FROM users WHERE name='" + name + "'");   // A03 注入：输入 ' OR '1'='1 可绕过
resetPassword(user);                                         // A04 不安全设计：未限频/缺威胁建模
app.use(debugMode);                                          // A05 配置错误：默认账号 admin:admin
require("log4j@1.0");                                        // A06 漏洞组件：依赖含漏洞的过时库
if (pwd === input) login();                                  // A07 认证失败：无失败锁定可暴力破解
script.src = "http://cdn/x.js";                              // A08 完整性失败：加载未签名脚本
processRequest(req);                                         // A09 日志监控不足：缺少审计日志
fetch(req.query.url);                                        // A10 SSRF：未校验目标可访问内网`
};
