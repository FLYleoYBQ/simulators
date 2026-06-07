/**
 * 模块一 · 微服务通信基础 (comm) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.comm[知识点key]
 * key 必须与 data.js 中 comm.topics 的键完全一致：
 *   monolith-vs-micro / service-split / sync-communication /
 *   cors-errors / request-minimization
 *
 * 内容忠实取材自课程英文字幕（02 模块），用真实 Express/JS 代码、
 * HTTP 请求流清单、架构对比清单呈现，不编造、不照抄未公开源码。
 * 逐行渲染，行号从 1 开始，供 simulators-1-comm.js 用 codeHL(n) 点亮对应行。
 * 素材来源：
 *   02/002 App Overview / 02/004 Posts Service Creation /
 *   02/012 Handling CORS Errors / 02/017 Request Minimization /
 *   02/018 An Async Solution
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.comm = {
    // 001 单体 vs 微服务（来源：02 App Overview + 017 Request Minimization）
    'monolith-vs-micro': `# 单体 vs 微服务架构对比
# 来源：02 App Overview / 017 Request Minimization Strategies

## 单体架构 Monolith —— 所有功能塞进一个进程一个数据库
[单一进程] Express App
  ├─ 路由 /posts          # 帖子逻辑
  ├─ 路由 /comments       # 评论逻辑
  └─ 单一数据库 (posts + comments 同库)
# 跨资源聚合极简单：GET /posts?comments=true
#   一次查询即可返回「帖子内嵌评论」
# 代价：改一处要整体重新部署；一个 bug 可拖垮整个应用

## 微服务 Microservices —— 按资源拆成独立服务
# 课程铁律：每一种唯一资源(resource) 各建一个独立 service
Posts Service    :4000   ── 独立代码库 ── 独立数据
Comments Service :4001   ── 独立代码库 ── 独立数据
# 每个服务只管自己的资源，互不直接访问对方数据库
# 收益：可独立开发 / 部署 / 扩容，故障隔离
# 代价：跨资源聚合变难，引出同步 / 异步通信难题

## 改动影响范围
# 单体    ：动 comments 逻辑 -> 整个 App 重部署 + 整体回归
# 微服务  ：动 Comments Service -> 只重部署该服务，Posts 不受影响`,

    // 002 服务拆分 Posts/Comments（来源：02 Posts Service Creation）
    'service-split': `// Posts Service —— 独立 Express 应用（来源：004 Posts Service Creation）
// 监听 4000 端口，数据全部存内存（重启即丢，玩具项目可接受）
const express = require('express');
const { randomBytes } = require('crypto');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());          // 解析 JSON 请求体

const posts = {};                    // 内存仓库：本服务独占的数据

app.get('/posts', (req, res) => {
  res.send(posts);                   // 列出本服务所有帖子
});

app.post('/posts', (req, res) => {
  const id = randomBytes(4).toString('hex');  // 随机生成 4 字节 hex id
  const { title } = req.body;        // 约定 body 带 title 字符串
  posts[id] = { id, title };         // 存进内存仓库
  res.status(201).send(posts[id]);   // 201 = 资源已创建
});

app.listen(4000, () => {
  console.log('Posts Service listening on 4000');
});

// Comments Service 同理：另一个 Express 应用，监听 4001，
// 维护自己的 commentsByPostId 内存数据，与 Posts 互不共享。`,

    // 003 同步通信与直连耦合（来源：02 Request Minimization Strategies）
    'sync-communication': `// 同步通信：A 服务直接 HTTP 调 B 服务（来源：017 Request Minimization）
// 场景：Posts Service 为返回「帖子+评论」，直接去问 Comments Service
const axios = require('axios');

app.get('/posts', async (req, res) => {
  const posts = { /* 本服务的帖子 */ };

  // 直连：遍历每个帖子，同步请求 Comments Service 要评论
  for (let post of Object.values(posts)) {
    const resp = await axios.get(
      \`http://localhost:4001/posts/\${post.id}/comments\`  // 直接 HTTP 调 B
    );
    post.comments = resp.data;       // 把评论拼进帖子
  }

  res.send(posts);                   // 组装好的「帖子+评论」整包返回
});

// —— 直连耦合的代价 ——
// 1. 强依赖：Comments Service 挂了，本请求 fail，Posts 也跟着 fail
//    -> 既看不到评论，连帖子也返回不了
// 2. 多一次服务间往返：B 变慢 -> 浏览器整体响应被拖慢
// 3. 依赖蔓延：B 又要调 C、D... 形成请求「树 / 网」，问题被放大`,

    // 004 CORS 跨域处理（来源：02 Handling CORS Errors）
    'cors-errors': `// CORS 跨域处理（来源：012 Handling CORS Errors）
// 现象：浏览器在 http://localhost:3000 (React)
//      向   http://localhost:4000 (Posts API) 发请求
//      端口不同 = 不同源 -> 同源策略(Same-Origin Policy)拦截

// 浏览器侧无解：改 React 代码 / 加配置都没用，
// 必须由「被请求的服务器」返回特定 CORS 响应头来放行。

// 服务端解决：安装并挂载 cors 中间件
//   $ npm install cors      (posts 与 comments 两个服务都要装)
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());        // 作为中间件挂上，给响应加 CORS 头放行跨域

// 放行后，浏览器请求流程：
//  1. JS 发起 POST http://localhost:4000/posts
//  2. 服务器响应带 Access-Control-Allow-Origin 头
//  3. 浏览器校验通过 -> 拿到 201，帖子创建成功
// 新增任何服务都从一开始就挂 cors，避免再次踩坑。`,

    // 005 请求最小化的困境（来源：02 Request Minimization + An Async Solution）
    'request-minimization': `// 请求最小化的困境（来源：017 Request Minimization / 018 An Async Solution）
// 渲染一个页面，前端要串行发一堆请求：

// 第 1 步：拿所有帖子
GET http://localhost:4000/posts        -> [post1, post2, post3]

// 第 2~N 步：每个帖子各发一次请求拿评论（N+1 问题）
GET http://localhost:4001/posts/post1/comments
GET http://localhost:4001/posts/post2/comments
GET http://localhost:4001/posts/post3/comments
// 3 个帖子 = 1 + 3 = 4 次请求，帖子越多请求数线性爆炸

// 目标：把这一切压成「一次请求」拿到全部帖子 + 评论

// 方案 A（同步直连）：Posts Service 替前端聚合
//   -> 引入服务间依赖；Comments 挂了整体挂；往返叠加延迟
//   -> 服务从 2 个涨到几十个时，依赖关系变成「请求网」失控

// 方案 B（异步事件）：引入 Query 物化视图服务
//   -> 各服务 emit 事件，Query 监听并预拼好「页面需要的形状」
//   -> 前端只查 Query 一次；服务互不依赖，谁挂了 Query 照常工作
// 困境的根因催生了下一模块「事件驱动架构」`,
};
