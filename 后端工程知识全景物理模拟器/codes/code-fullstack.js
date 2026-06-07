/**
 * 参考代码 / 配置 · 模块11 全栈实战 · 从零造一个应用（fullstack）
 *
 * 这是一条「从零造一个全栈应用」的连贯叙事线：8 个知识点 = 造应用的 8 个阶段。
 * 每个阶段都在“运用”前面学过的模块知识——故各段代码刻意与 code-proto / code-comm /
 * code-exec / code-sec / code-https / code-cases / code-proxy / code-lb / code-kernel
 * 技术保持一致、互不矛盾。
 *
 * key 必须与 data.js 中 fullstack.topics 的 key 完全一致：
 *   req-design / http-server / tls-setup / auth-jwt / realtime / scale-out / data-perf / ship-secure
 * 每段代码的物理行号与 simulators-11-fullstack.js 里对应函数的动画步骤一一对应，
 * 供 codeHL(行号) 点亮（第 1 行为代码字符串首行）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.fullstack = {
    // 阶段① 需求分析与协议选型 —— 运用【协议5属性】+【通信模式选型】
    // 行级对齐：①分析属性 ②HTTP ③WebSocket ④SSE ⑤gRPC ⑥汇总技术栈
    "req-design": `// 需求分析与协议选型：按需求的 5 大属性选通信协议
// 运用【协议栈·协议5属性】+【通信模式选型】
function chooseProtocol(feature) {
  // ① 列出需求关键属性（可靠性/实时性/数据流向/有无连接/消息边界）
  const need = analyze(feature);
  // ② 查询类、一问一答 -> HTTP 请求-响应
  if (need.pattern === 'request-response') return 'HTTP/JSON';
  // ③ 双向实时、聊天/协作 -> WebSocket 长连接
  if (need.realtime && need.bidirectional) return 'WebSocket';
  // ④ 服务端单向推送、进度/通知流 -> SSE
  if (need.realtime && need.serverPush) return 'SSE';
  // ⑤ 内部服务高频调用、强类型 -> gRPC
  if (need.internal && need.highThroughput) return 'gRPC';
  // ⑥ 默认回退到最通用的 HTTP
  return 'HTTP/JSON';
}
// 选型结论汇总成技术栈清单，进入下一步开发
const stack = features.map(chooseProtocol);`,

    // 阶段② 搭建 HTTP 服务 —— 运用【请求-响应】+【执行模式 accept/Socket/事件循环】
    // 行级对齐：①socket ②bind ③listen ④事件循环 ⑤accept ⑥read ⑦解析 ⑧处理 ⑨write
    "http-server": `// 搭建 HTTP 服务：socket->bind->listen->accept->read->处理->write
// 运用【通信模式·请求-响应】+【执行模式·accept/Socket/事件循环】
int fd = socket(AF_INET, SOCK_STREAM, 0); // ① 创建监听 socket
bind(fd, &addr, sizeof(addr));            // ② 绑定 IP:端口
listen(fd, backlog);                      // ③ 开始监听，进入就绪
while (1) {                               // ④ 单线程事件循环
  int conn = accept(fd, NULL, NULL);      // ⑤ 取出一个就绪连接
  char buf[4096];
  read(conn, buf, sizeof(buf));           // ⑥ 读取请求字节
  Request req = parseHttp(buf);           // ⑦ 解析请求行/头/体
  Response res = handle(req);             // ⑧ 处理：路由 + 业务
  write(conn, serialize(res));            // ⑨ 回写响应（请求-响应闭环）
  close(conn);
}`,

    // 阶段③ 配置 HTTPS —— 运用【TLS握手/证书】+【HTTPS 组合】
    // 行级对齐：①申请证书 ②监听443 ③加载证书 ④TLS1.3 ⑤握手算密钥 ⑥80->443重定向
    "tls-setup": `# 配置 HTTPS：申请证书 + 启用 TLS 1.3，把 HTTP 升级为 HTTPS
# 运用【安全·TLS握手/证书验证】+【HTTPS 组合】
# ① 用 ACME(Let's Encrypt) 申请证书，校验域名归属
certbot certonly --webroot -d api.example.com
# ② Nginx 启用 TLS：监听 443，加载证书与私钥
server {
  listen 443 ssl;
  ssl_certificate     /etc/ssl/fullchain.pem;  # 证书链（leaf + 中间CA）
  ssl_certificate_key /etc/ssl/privkey.pem;     # 服务端私钥
  ssl_protocols       TLSv1.3;                  # ③ 只启用 TLS 1.3，1-RTT 握手
  # ④ ClientHello -> ServerHello+证书 -> ECDHE 算共享密钥 -> 加密通信
}
# ⑤ 把 80 端口的明文 HTTP 永久重定向到 HTTPS
server {
  listen 80;
  return 301 https://api.example.com/;
}`,

    // 阶段④ 用户认证与会话 —— 运用【JWT】+【架构·无状态】
    // 行级对齐：①登录校验 ②签发JWT ③返回token ④请求带Token ⑤验签 ⑥无状态
    "auth-jwt": `// 用户认证：登录签发 JWT，后续请求验签识别身份（无状态）
// 运用【实战·JWT】+【架构·无状态】
// ① 登录：校验账号密码
app.post('/login', (req, res) => {
  const user = verifyPassword(req.body);
  // ② 签发 JWT：Header.Payload.Signature
  const payload = { uid: user.id, role: user.role, exp: in7days };
  const token = sign(payload, SECRET);   // 用密钥 HMAC 签名，防篡改
  res.json({ token });                   // ③ 返回客户端保存
});
// ④ 后续请求：在 Authorization 头携带 Token
fetch('/api/orders', { headers: { Authorization: 'Bearer ' + token } });
// 服务端中间件：验签即识别身份，不查会话表
function auth(req, res, next) {
  const t = req.headers.authorization.slice(7);
  if (!verify(t, SECRET)) return res.status(401).end(); // ⑤ 验签失败拒绝
  req.user = decode(t);                  // ⑥ 无状态：身份全在 Token 里
  next();                                // 任一实例都能独立校验，易扩展
}`,

    // 阶段⑤ 实时特性 —— 运用【推送 / SSE / WebSocket】
    // 行级对齐：①WS建连 ②收消息 ③广播推送 ④SSE声明 ⑤SSE推送 ⑥选型总结
    "realtime": `// 实时特性：聊天用 WebSocket(双向)，通知流用 SSE(单向)
// 运用【通信模式·推送 / SSE / WebSocket】
// —— 聊天：WebSocket 双向长连接 ——
wss.on('connection', (ws) => {        // ① 客户端 Upgrade 握手，建立长连接
  ws.on('message', (msg) => {         // ② 收到一方发来的消息
    broadcast(room, msg);             // ③ 服务端主动推送给房间内所有人
  });
});
// —— 通知：SSE 单向事件流 ——
app.get('/notify', (req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/event-stream' }); // ④ 声明事件流
  onEvent((data) => {                 // ⑤ 有新通知就推送一条 data: 事件
    res.write('data: ' + JSON.stringify(data));
  });
});
// 选型：双向交互选 WebSocket，单向推送选更轻的 SSE`,

    // 阶段⑥ 横向扩展 —— 运用【反向代理/L4-L7】+【负载均衡】+【无状态】
    // 行级对齐：①集群多实例 ②least_conn ③实例 ④L7反向代理 ⑤转发摊负载 ⑥无状态扩容
    "scale-out": `# 横向扩展：Nginx 反向代理 + 多实例 + 负载均衡
# 运用【代理·反向代理/L4-L7】+【负载均衡】+【架构·无状态】
upstream app_cluster {        # ① 后端集群（多实例，隐藏在代理之后）
  least_conn;                 # ② 负载均衡：选当前连接数最少的实例
  server 10.0.0.1:8080;       # ③ 实例（无状态，可随意增减）
  server 10.0.0.2:8080;
  server 10.0.0.3:8080;
}
server {
  listen 443 ssl;             # ④ L7 反向代理：解析 URL/Header 智能路由
  location /api/ {
    proxy_pass http://app_cluster;          # ⑤ 转发到集群，自动摊负载
  }
}
# ⑥ 因为应用无状态(JWT)，任一实例都能处理任一请求，加机器即扩容`,

    // 阶段⑦ 数据层与性能优化 —— 运用【SELECT COUNT 陷阱】+【多路复用·连接池】
    // 行级对齐：①连接池创建 ②借连接 ③COUNT陷阱 ④估算优化 ⑤索引+分页 ⑥归还连接
    "data-perf": `// 数据层性能优化：连接池复用 + 避开 COUNT 陷阱 + 加索引
// 运用【实战·SELECT COUNT 陷阱】+【多路复用·连接池】
// ① 连接池：复用固定数量 DB 连接，避免频繁握手与端口耗尽
const pool = createPool({ host: 'db', max: 20, idleTimeout: 30000 });
async function listOrders(page) {
  const conn = await pool.acquire();   // ② 从池借一条连接（多请求复用一组连接）
  try {
    // ③ 陷阱：InnoDB 大表 COUNT(*) 要全表扫描，可能 10s 以上
    // const total = await conn.query('SELECT COUNT(*) FROM orders');
    // ④ 优化：用 planner 估算值代替精确总数，毫秒级
    const total = await conn.query('EXPLAIN SELECT * FROM orders');
    // ⑤ 加索引 + 分页，只取一页数据
    const rows = await conn.query('SELECT * FROM orders WHERE uid=? LIMIT 20', page);
    return { total, rows };
  } finally {
    pool.release(conn);                // ⑥ 用完归还连接，不真正关闭
  }
}`,

    // 阶段⑧ 上线与安全加固 —— 运用【内核·端口耗尽】+【安全·OWASP Top 10】
    // 行级对齐：①压测 ②端口范围 ③TIME_WAIT复用 ④OWASP清单 ⑤监控上线
    "ship-secure": `# 上线与安全加固：压测调优 + 按 OWASP 清单加固 + 监控
# 运用【内核·端口耗尽】+【安全·OWASP Top 10】
# ① 压测：高并发短连接，暴露端口/连接瓶颈
wrk -t8 -c1000 -d60s https://api.example.com/
# ② 端口耗尽调优：扩大客户端可用端口范围
sysctl -w net.ipv4.ip_local_port_range="10000 65000"
# ③ 缩短 TIME_WAIT 并开启端口复用，缓解端口耗尽
sysctl -w net.ipv4.tcp_tw_reuse=1
# ④ 按 OWASP Top 10 清单加固：
#   A01 访问控制：每个接口校验越权(IDOR)
#   A03 注入：全部用参数化查询，过滤输入
#   A02 加密：强制 HTTPS + 安全响应头(HSTS)
#   A07 认证：登录限流，防暴力破解
# ⑤ 配监控与日志告警，灰度发布后正式上线
deploy --canary 10% then enable_monitoring()`
};
