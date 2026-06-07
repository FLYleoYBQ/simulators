/**
 * 参考代码 / 配置 · 模块7 架构模式（arch）
 *
 * 内容来源：h:\后端\TXT\02\010 Stateful vs Stateless.en.txt、011 Sidecar Pattern.en.txt，
 *           以及 h:\后端\TXT\05\002 进程线程章节。
 * key 必须与 data.js 中 arch.topics 的 key 完全一致：stateless / stateful / sidecar / process-thread。
 * 每段代码的物理行号与对应动画函数的步骤对齐，供 simulators-7-arch.js 里 codeHL(行号) 点亮。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.arch = {
    // 行级动画对齐：① 请求独立 ② 任意实例 ③ 外部存储读会话 ④ 写回响应 ⑤ 自由扩展
    "stateless": `// 无状态架构：会话存外部，任意实例都能处理任意请求
async function handle(req) {
  // ① 每个请求独立，不依赖本机内存
  const sid = req.cookies.sessionId;
  // ② 负载均衡可转发到任意实例
  const instance = pickAnyInstance();
  // ③ 实例从外部存储读取会话 / 数据
  const session = await store.get(sid);   // Redis / DB
  const result = process(req, session);
  // ④ 写回响应，本机不保留状态
  return reply(result);
}
// ⑤ 实例可任意增减：崩溃重启后照常工作
function scale(n) {
  spawnInstances(n);
}`,

    // 行级动画对齐：取会话标识 / 会话粘性 / 命中返回 / 未命中创建并缓存 / 崩溃丢失
    "stateful": `// 有状态架构：会话存服务端内存，依赖它一直存在
const sessions = new Map();   // 本机内存中的会话表
function handle(req) {
  // ① 取出请求携带的会话标识
  const sid = req.cookies.sessionId;
  // ② 会话粘性：同一用户固定路由到同一实例
  if (sessions.has(sid)) {
    // ③ 命中本机内存，直接返回，低延迟
    return reply(sessions.get(sid));
  }
  // ④ 未命中：创建新会话并存入本机内存
  const session = createSession(req);
  sessions.set(sid, session);
  return reply(session);
}
// ⑤ 实例崩溃重启，内存会话丢失，用户被迫重新登录`,

    // 行级动画对齐：① 入站经边车 ② 转发主应用 ③ 出站记指标，主应用只写业务
    "sidecar": `// Sidecar：主应用旁运行辅助进程，接管横切关注点
// —— 主应用：只写纯业务，协议 / 安全交给边车 ——
app.get('/data', (req, res) => {
  res.json(queryDB());     // 只管业务逻辑
});
// —— Sidecar 边车代理：与主应用同机（loopback）——
sidecar.on('request', req => {
  authMTLS(req);           // ① 入站：mTLS 认证
  req.headers.traceId = newTraceId();  // 注入追踪ID
  accessLog(req);          // 记录访问日志
  const res = forward(req, '127.0.0.1');  // ② 转发给主应用
  recordMetric(res.latency);  // ③ 出站：记录指标
  return res;              // 返回响应给调用方
});`,

    // 行级动画对齐：进程模型 / 线程模型（共享内存加锁）/ 事件循环（单线程非阻塞）
    "process-thread": `// 进程 vs 线程 vs 事件循环：三种并发执行模型
// —— 进程模型：各自独立内存，崩溃隔离（Nginx 多进程）——
for (let i = 0; i < cores; i++) {
  fork();        // 每个进程独立内存，互不影响
}
// —— 线程模型：共享内存，切换快，需加锁（Apache / Java）——
for (let i = 0; i < n; i++) {
  spawnThread(() => {
    lock(sharedMem);     // 共享内存需互斥锁，防竞态
    update(sharedMem);
    unlock(sharedMem);
  });
}
// —— 事件循环：单线程 + 非阻塞 I/O，无锁高并发（Node / Redis）——
while (true) {
  const ev = eventQueue.pop();
  handleNonBlocking(ev);   // 不阻塞，处理完取下一个
}`
};
