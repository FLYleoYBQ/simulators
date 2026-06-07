/**
 * 参考代码 / 配置 · 模块9 实战案例（cases）
 *
 * 内容来源：h:\后端\TXT\07（001 ChatGPT SSE / 004 Journey of a Request / 005 JWT / 006 SELECT COUNT）。
 * key 必须与 data.js 中 cases.topics 的 key 完全一致：chatgpt-sse / request-journey / jwt / select-count。
 * 每段代码的物理行号与对应动画函数的步骤对齐，供 simulators-9-cases.js 里 codeHL(行号) 点亮。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.cases = {
    // 行级动画对齐：①声明事件流 ②③逐 token 推送事件 ④[DONE] ⑤⑥⑦客户端实时渲染
    "chatgpt-sse": `// ChatGPT SSE：每生成一个 token 就推送一个事件
// —— 服务端：流式推送 ——
res.writeHead(200, {                 // ① 声明事件流类型
  'Content-Type': 'text/event-stream',
  'Connection': 'keep-alive'
});
for (const token of model.generate(prompt)) { // ② 模型逐 token 生成
  res.write('data: ' + JSON.stringify({ token })); // ③ 每个 token 一个事件
}
res.write('data: [DONE]');           // ④ 结束标记
// —— 客户端：实时渲染 ——
const es = new EventSource('/chat'); // ⑤ 建立 SSE 连接
es.onmessage = (e) => {              // ⑥ 收到事件就消费
  output.textContent += parse(e.data).token; // ⑦ 打字机效果追加
};`,

    // 行级动画对齐：①URL解析 ②DNS ③TCP ④TLS ⑤HTTP ⑥CDN ⑦反代 ⑧应用 ⑨响应渲染
    "request-journey": `// 一次请求的完整旅程：浏览器输入 URL 到看到页面
function journey(url) {
  const parts = parseUrl(url);            // ① URL 解析
  const ip = dns.resolve(parts.host);     // ② DNS 查询（缓存→递归）
  const conn = tcp.connect(ip, 443);      // ③ TCP 三次握手
  const tls = conn.tlsHandshake();        // ④ TLS 握手，验证证书
  tls.send('GET ' + parts.path);          // ⑤ 发送 HTTP 请求
  const edge = cdn.lookup(parts.path);    // ⑥ CDN 边缘查缓存或回源
  const upstream = nginx.route(edge);     // ⑦ 反向代理路由到后端
  const data = app.handle(upstream);      // ⑧ 应用处理、查询数据库
  return browser.render(data);            // ⑨ 响应返回并渲染
}`,

    // 行级动画对齐：①Header ②Payload ③签名 ④拼接发送 ⑤客户端带Token ⑥服务端验签
    "jwt": `// JWT：Header.Payload.Signature，无状态身份令牌
// —— 服务端签发 ——
const header = { alg: 'HS256', typ: 'JWT' };          // ① 声明签名算法
const payload = { user_id: 123, role: 'admin', exp }; // ② 用户信息+过期时间
const data = base64(header) + '.' + base64(payload);  // 拼接前两段
const signature = hmacSha256(data, SECRET);           // ③ 用密钥签名，防篡改
const token = data + '.' + signature;                 // ④ 拼成 JWT 返回客户端
// —— 客户端后续请求 ——
fetch('/api', { headers: { auth: 'Bearer ' + token } }); // ⑤ 带上 Token
// —— 服务端校验 ——
const seg = token.split('.');                         // 拆三段
const valid = hmacSha256(seg[0] + '.' + seg[1], SECRET) === seg[2]; // ⑥ 同密钥验签
if (valid) trust(decode(seg[1]));                     // 验签通过即识别用户`,

    // 行级动画对齐：②③MyISAM元数据O(1) ④⑤InnoDB全表扫描 ⑥MVCC原因 ⑦⑧⑨⑩⑪优化方案
    "select-count": `-- SELECT COUNT(*) 在大表上的性能对比
-- ① MyISAM：行数存于表元数据，O(1) 直接读取
SELECT COUNT(*) FROM grades;        -- MyISAM 瞬间返回
-- ② InnoDB（默认）：MVCC 多版本，需全表扫描
SELECT COUNT(*) FROM grades;        -- InnoDB 逐行判断可见性
-- 1000 万行 → 全表扫描可能 10 秒以上
-- ③ 优化：用估算值代替精确值（统计信息）
EXPLAIN SELECT * FROM grades;       -- 读 planner 估算行数，毫秒级
-- ④ 其他优化方案
-- Redis 缓存计数 / 触发器维护 count 表
-- 只 COUNT 索引列：SELECT COUNT(id) FROM grades;`
};
