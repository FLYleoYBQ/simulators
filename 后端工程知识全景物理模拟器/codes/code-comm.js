/**
 * 参考代码 / 配置 · 模块1 通信模式（comm）
 *
 * 内容来源：h:\后端\TXT\02（请求响应 / 同步异步 / 推送 / 轮询 / 长轮询 / SSE / 发布订阅 / 多路复用）。
 * key 必须与 data.js 中 comm.topics 的 key 完全一致。
 * 每段代码的物理行号与对应动画函数的步骤对齐，供 simulators-1-comm.js 里 codeHL(行号) 点亮。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.comm = {
    // 行级动画对齐：① 构造请求 ② 发送 ③ 服务端解析+处理 ④ 回写响应 ⑤ 客户端消费
    "request-response": `// 请求-响应：客户端发请求，服务端处理后回响应
async function requestResponse() {
  // ① 客户端构造请求（方法 + 路径 + 头部）
  const req = {
    method: 'GET',
    path: '/api/data',
    headers: { Host: 'example.com' }
  };
  // ② 发送请求，等待网络传输
  send(req);
  // ③ 服务端解析请求边界，再处理（查库 / 调用）
  const parsed = server.parse(req);
  const result = server.process(parsed);
  // ④ 服务端序列化并回写响应
  const res = { status: 200, body: serialize(result) };
  reply(res);
  // ⑤ 客户端收到响应并消费
  return consume(res);
}`,

    // 同步：发一个等一个（阻塞）；异步：发了就走，回调收结果
    "sync-async": `// 同步 vs 异步：能否在等待时做其他事
// —— 同步：发一个等一个 ——
function sync() {
  const r1 = send(req1);   // 阻塞，线程被挂起
  wait(r1);                // 期间什么都做不了
  const r2 = send(req2);   // 收到 r1 才能发 r2
}
// —— 异步：发了就走，回调里收结果 ——
function async() {
  [1, 2, 3].forEach(i => {
    send(req(i), onDone);  // 不阻塞，连续发出
  });
  function onDone(res) {   // 响应到达时回调
    consume(res);
  }
}`,

    // 推送：服务端通过长连接主动发数据，无需客户端请求
    "push": `// 推送：服务端通过长连接主动发数据
const conns = [];                 // 已连接客户端
wss.on('connection', conn => {    // ① 建立长连接
  conns.push(conn);
});
function onEvent(data) {          // ② 有事件产生时
  for (const c of conns) {        // ③ 遍历所有连接
    c.send(data);                 // ④ 主动推送，无需请求
  }
}`,

    // 轮询：客户端定时发请求问"有更新吗"，多数为空响应
    "polling": `// 轮询：客户端定时发请求问"有更新吗"
setInterval(() => {              // ① 每隔固定间隔
  const res = ask('/updates');  // ② 发请求检查
  if (res.hasMsg) {             // ③ 有新消息？
    consume(res.msg);           //    有：消费
  } else {
    // 无：本次请求白发，浪费带宽
  }
}, intervalMs);`,

    // 长轮询：请求挂起，直到有消息或超时才返回
    "long-polling": `// 长轮询：请求挂起，直到有消息或超时才返回
app.get('/poll', (req, res) => {  // ① 客户端发请求
  waitForMessage(timeout, msg => {// ② 服务端暂不响应，挂起等待
    res.json(msg);                // ③ 有消息：返回并关闭连接
  });                             //    客户端随即再次发起长轮询
});`,

    // SSE：基于 HTTP 的服务端单向事件流
    "sse": `// SSE：基于 HTTP 的服务端单向事件流
const es = new EventSource('/stream'); // ① 客户端建立 EventSource
es.onmessage = e => consume(e.data);   // ② 收到事件就消费
// —— 服务端 ——
res.writeHead(200, {                   // ③ 声明事件流类型
  'Content-Type': 'text/event-stream'
});
setInterval(() => {                    // ④ 持续推送事件
  res.write('data: ' + JSON.stringify(payload)); // 一条 data: 事件
}, 1000);`,

    // 发布订阅：通过消息代理解耦发布者与订阅者
    "pubsub": `// 发布订阅：通过消息代理解耦发布者与订阅者
broker.publish('updates', msg);    // ① 发布者发消息到 topic
// —— 消息代理 ——
function onPublish(topic, msg) {   // ② 代理收到并存储
  const subs = subscribers[topic]; // ③ 查找该 topic 的订阅者
  for (const s of subs) {
    s.deliver(msg);                // ④ 逐个推送给订阅者
  }
}`,

    // 多路复用：多个流共享一条连接（MUX 混合 / DEMUX 还原）
    "multiplexing": `// 多路复用：多个流共享一条连接传输
// —— 发送端 MUX：打标签后混合发送 ——
for (const stream of [A, B, C]) {    // ① 3 个独立数据流
  conn.write(tag(stream.id, chunk)); // ② 帧上带 streamId
}
// —— 接收端 DEMUX：按标签还原 ——
conn.onFrame(frame => {              // ③ 收到帧
  streams[frame.id].push(frame);     // ④ 按 streamId 归位还原
});`
};
