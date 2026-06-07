/**
 * 模块二 · 事件驱动架构 (events) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.events[知识点key]
 * key 必须与 data.js 中 events.topics 的键完全一致：
 *   async-event-solution / event-bus / emit-receive /
 *   query-service / moderation-flow / event-sync
 *
 * 内容忠实取材自 Stephen Grider「微服务实战」课第 02 章英文字幕：
 *   018 An Async Solution / 020 Event Bus Overview /
 *   022 A Basic Event Bus Implementation / 025 Receiving Events /
 *   026 Creating the Data Query Service / 033 Creating the Moderation Service /
 *   040 Dealing with Missing Events / 042 Implementing Event Sync
 * 均为课程公开讲解的 Express 事件总线写法，未编造、未照抄未公开源码。
 *
 * 逐行渲染，行号从 1 开始，供 simulators-2-events.js 用 codeHL(n) 点亮对应行。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.events = {
    // 001 异步事件方案 —— 用事件广播替代服务间直接询问（来源：02/018）
    'async-event-solution': `# 异步事件方案 —— 用「广播事件」替代服务间直接询问
# 来源：02/018 An Async Solution

## 旧：同步直连（紧耦合）
#   React → 问 Posts 取帖子 → 再问 Comments 取评论 → 前端自己拼
#   服务越多、页面要聚合的数据越多 → 请求数与依赖关系爆炸

## 新：异步事件（解耦）
#   引入 event broker（事件总线）：接收各服务发来的通知(event)，
#   再把这些 event 路由给所有其它服务，谁关心谁处理，互不直接调用。

# 1) Posts 服务创建帖子后，emit 一个事件：
{
  type: 'PostCreated',
  data: { id: 'ba1jp5', title: 'new post' }
}

# 2) 该事件被丢给 event bus，bus 广播给所有订阅者
#    Posts / Comments / Query 服务都能收到这条事件

# 3) 新增 Query 服务：订阅 PostCreated / CommentCreated，
#    预先把帖子+评论组装成「页面需要的形状」：
posts = {
  'ba1jp5': {
    id: 'ba1jp5',
    title: 'new post',
    comments: []           // 暂时空数组，等评论事件再填
  }
}

# 4) 评论创建时 emit CommentCreated：
{
  type: 'CommentCreated',
  data: { id: 'tj56', content: 'a comment', postId: 'ba1jp5' }
}
# Query 找到 postId 对应帖子，把评论塞进它的 comments 数组

# 优点：Query 不直接依赖任何服务；别的服务宕机它照常工作；
#       前端只需一次请求即可拿到全部数据（非常快）。
# 代价：数据重复（Posts 与 Query 各存一份）+ 理解成本更高。`,

    // 002 手写 Event Bus —— 极简 Express 广播站（来源：02/020 + 02/022）
    'event-bus': `// 手写 Event Bus —— 极简 Express「广播站」
// 来源：02/020 Event Bus Overview + 02/022 A Basic Event Bus Implementation

const express = require('express');
const bodyParser = require('body-parser');
const axios = require('axios');

const app = express();
app.use(bodyParser.json());

// 收到任何事件，就「原样转发」给所有服务
app.post('/events', (req, res) => {
  const event = req.body;            // 事件可以是任意结构（JSON/字符串…）

  axios.post('http://localhost:4000/events', event);  // → Posts
  axios.post('http://localhost:4001/events', event);  // → Comments
  axios.post('http://localhost:4002/events', event);  // → Query

  res.send({ status: 'OK' });        // 告诉发出者：收到了
});

app.listen(4005, () => {
  console.log('Event Bus listening on 4005');
});

// 本质：某服务 POST 一个事件过来，bus 就把它「回声」给所有服务，
// 包括最初 emit 这个事件的服务自己。
// 注意：这里假设三个 POST 都会成功，没有失败处理（后面会成为隐患）。`,

    // 003 emit 与 receive 事件 —— 发布端 + 接收端两端（来源：02/025）
    'emit-receive': `// emit 与 receive 事件 —— 发布端 + 接收端两端落地
// 来源：02/025 Receiving Events

// ===== Posts 服务：创建帖子时 emit 事件 =====
app.post('/posts', async (req, res) => {
  const id = randomBytes(4).toString('hex');
  const { title } = req.body;
  posts[id] = { id, title };         // 先存进本服务自己的数据

  // 业务动作后，emit 一个事件给 event bus
  await axios.post('http://localhost:4005/events', {
    type: 'PostCreated',
    data: { id, title }
  });

  res.status(201).send(posts[id]);
});

// ===== 任意服务：开 /events 路由 receive 事件 =====
app.post('/events', (req, res) => {
  const { type, data } = req.body;
  console.log('Received Event', type);  // 按 type 决定要不要处理
  res.send({});                      // 回应 bus：收到了
});

// event bus 会把事件广播回所有服务，
// 包括最初 emit 它的 Posts 服务自己（自己也会收到这条 PostCreated）。`,

    // 004 Query 物化视图服务 —— 预拼页面形状，查一次即可（来源：02/026）
    'query-service': `// Query 物化视图服务 —— 预先拼好「页面形状」，前端查一次即可
// 来源：02/026 Creating the Data Query Service

const posts = {};   // 物化视图：帖子 + 其下评论，拼成页面需要的形状

// 一个端点：接收所有事件，按类型更新视图
app.post('/events', (req, res) => {
  const { type, data } = req.body;

  if (type === 'PostCreated') {
    const { id, title } = data;
    posts[id] = { id, title, comments: [] };   // 新帖子，评论先空
  }

  if (type === 'CommentCreated') {
    const { id, content, postId } = data;
    const post = posts[postId];                // 找到所属帖子
    post.comments.push({ id, content });       // 评论塞进数组
  }

  res.send({});
});

// 另一个端点：前端只需 GET /posts 一次，就能拿到全部帖子+评论
app.get('/posts', (req, res) => {
  res.send(posts);
});

app.listen(4002, () => console.log('Query listening on 4002'));
// Query 不 emit 事件、不依赖任何服务，故别的服务宕机它照常工作，且极快。`,

    // 005 Moderation 审核与资源更新 —— 事件触发事件的事件链（来源：02/033）
    'moderation-flow': `// Moderation 审核与资源更新 —— 「事件触发事件」的事件链
// 来源：02/033 Creating the Moderation Service

// ① Comments 服务：评论创建时状态先为 pending（待审核）
const status = 'pending';
comments.push({ id, content, status });
await axios.post('http://localhost:4005/events', {
  type: 'CommentCreated',
  data: { id, content, status, postId }
});

// ② Moderation 服务：订阅 CommentCreated，做审核
app.post('/events', async (req, res) => {
  const { type, data } = req.body;
  if (type === 'CommentCreated') {
    const status = data.content.includes('orange')
      ? 'rejected' : 'approved';
    // 审核完成 → emit CommentModerated（又一条事件）
    await axios.post('http://localhost:4005/events', {
      type: 'CommentModerated',
      data: { id: data.id, status, postId: data.postId }
    });
  }
  res.send({});
});

// ③ Comments 服务：订阅 CommentModerated，更新状态后再 emit
//    CommentUpdated → 形成 created → moderated → updated 事件链
if (type === 'CommentModerated') {
  const comment = comments.find(c => c.id === data.id);
  comment.status = data.status;    // 把 pending 改为 approved/rejected
  await axios.post('http://localhost:4005/events', {
    type: 'CommentUpdated',
    data: comment
  });
}`,

    // 006 丢失事件与事件同步 —— 宕机漏事件后补齐（来源：02/040 + 02/042）
    'event-sync': `// 丢失事件与事件同步 —— 宕机漏事件后如何补齐（最终一致）
// 来源：02/040 Dealing with Missing Events + 02/042 Implementing Event Sync

// ===== Event Bus：把每个事件持久化进数组 =====
const events = [];                 // 真实环境应落库，会越来越大

app.post('/events', (req, res) => {
  const event = req.body;
  events.push(event);              // 转发之前先「存档」
  axios.post('http://localhost:4000/events', event);
  axios.post('http://localhost:4001/events', event);
  axios.post('http://localhost:4002/events', event);
  axios.post('http://localhost:4003/events', event);
  res.send({ status: 'OK' });
});

// 新增端点：把历史上发生过的所有事件全部吐出来
app.get('/events', (req, res) => {
  res.send(events);                // 供刚上线/重启的服务重放
});

// ===== Query 服务：上线后向 bus 请求全部历史事件并重放 =====
app.listen(4002, async () => {
  console.log('Query listening on 4002');
  const res = await axios.get('http://localhost:4005/events');
  for (let event of res.data) {    // 逐条用同一套逻辑处理
    console.log('Processing event', event.type);
    handleEvent(event.type, event.data);
  }
});

// 复用的事件处理函数（在线收事件、补齐重放都走它）
function handleEvent(type, data) { /* 更新本地视图 */ }
// 既解决「服务宕机漏事件」，也解决「服务很久后才上线」—— 最终一致。`,
};
