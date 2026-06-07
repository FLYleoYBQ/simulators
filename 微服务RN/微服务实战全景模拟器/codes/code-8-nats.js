/**
 * 模块八 · NATS Streaming (nats) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.nats[知识点key]
 * key 必须与 data.js 中 nats.topics 的键完全一致：
 *   nats-overview / publish-listen / queue-groups /
 *   manual-ack-durable / concurrency-issues
 *
 * 内容忠实取材自课程英文字幕（14 模块），用真实 node-nats-streaming
 * 客户端代码、订阅选项链、事件流清单呈现，不编造、不照抄未公开源码。
 * 逐行渲染，行号从 1 开始，供 simulators-8-nats.js 用 codeHL(n) 点亮对应行。
 * 素材来源：
 *   14/005 Big Notes on NATS Streaming / 14/008 Publishing Events /
 *   14/010 Listening For Data / 14/013 Queue Groups /
 *   14/014 Manual Ack Mode / 14/017 Core Concurrency Issues /
 *   14/022 Event Redelivery / 14/023 Durable Subscriptions
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.nats = {
    // 001 NATS Streaming 概览（来源：005 Big Notes on NATS Streaming）
    'nats-overview': `# NATS Streaming 概览 —— 生产级事件总线
# 来源：005 Big Notes on NATS Streaming

## 自定义 Event Bus（旧） vs NATS Streaming（新）
# 旧：服务用 axios POST 给 Event Bus，它再 axios 群发给「每个」服务
#     连发出者自己都收到一份（无用），全靠 Express + Axios 拼凑
# 新：改用客户端库 node-nats-streaming 收发，整体是回调/事件风格

## 机制一：channel / subject（频道，两词通用）
# 不再「一条事件群发所有人」；publish 必须指定一个具体 channel
# 只有 subscribe 了该 channel 的服务才收到，未订阅者收不到
#   ticket:created  -> 订阅它的 order-service 收到
#                   -> 没订阅的 payment-service 收不到

## 机制二：事件存储与历史重放
# NATS Streaming 默认把发过的所有事件存内存
# 也可配置持久化到 flat file / MySQL / Postgres
# 新服务上线、或服务宕机重启后，可索取错过的历史事件全量补齐

## 部署形态：一个 Deployment 跑在 K8s 集群，各服务作为客户端连接
# nats-depl.yaml（节选）
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nats-depl
spec:
  template:
    spec:
      containers:
        - name: nats
          image: nats-streaming:0.17.0
          args: ['-p', '4222', '-cid', 'ticketing']  # 端口 / cluster-id`,

    // 002 发布与监听事件（来源：008 Publishing Events / 010 Listening For Data）
    'publish-listen': `// 发布与监听事件（来源：008 Publishing / 010 Listening）
// node-nats-streaming 是回调/事件风格，不用 async/await
import nats from 'node-nats-streaming';

// ===== 发布端 publisher.ts =====
// connect(clusterId, clientId, { url })
const stan = nats.connect('ticketing', 'abc123', {
  url: 'http://localhost:4222',   // 本地 kubectl port-forward 进集群内 NATS
});

stan.on('connect', () => {
  // gotcha：只能发字符串，对象必须先 JSON 序列化
  const data = JSON.stringify({
    id: '123', title: 'concert', price: 20,
  });

  // publish(subject, data, callback)
  // subject = 频道名，描述事件类型 -> ticket:created
  stan.publish('ticket:created', data, () => {
    console.log('Event published');
  });
});

// ===== 监听端 listener.ts =====
const client = nats.connect('ticketing', '123', { url });

client.on('connect', () => {
  // 先创建 subscription，再监听它的 'message' 事件（非传入回调）
  const subscription = client.subscribe('ticket:created');

  subscription.on('message', (msg) => {
    const data = msg.getData();       // 取出事件数据（字符串）
    console.log('msg #' + msg.getSequence(), JSON.parse(data));
  });
});`,

    // 003 Queue Group 负载均衡（来源：013 Queue Groups）
    'queue-groups': `// Queue Group 负载均衡（来源：013 Queue Groups）
// 问题：同一服务跑 2 个副本，每条事件被两个副本「各收一次」
//       -> 同一条 comment 被插入两次 / 重复处理（double processing）

// 解决：让同种服务的所有实例加入「同一个 queue group」
//       NATS 对组内只挑「一个」成员投递（负载均衡 + 防重复）
import nats from 'node-nats-streaming';
const stan = nats.connect('ticketing', randomId(), { url });

stan.on('connect', () => {
  // subscribe(subject, queueGroupName, options)
  //   第 2 个参数就是 queue group 名（字符串）
  //   习惯用服务名命名，组内成员必须用完全相同的字符串
  const subscription = stan.subscribe(
    'ticket:created',                // 监听的 channel
    'orders-service-queue-group'     // 加入的 queue group
  );

  subscription.on('message', (msg) => {
    console.log('只投给组内一个成员', msg.getData());
  });
});

// 投递规则：
//   同一 channel 下可建多个 queue group
//   一条事件 -> 每个 group 各投给「组内一个」成员（轮询/随机）
//   不在任何 group、只裸订阅 channel 的服务 -> 仍各收一份完整副本
//   作用：多副本不会把同一事件处理两次、三次、四次`,

    // 004 Manual Ack 与持久订阅（来源：014 Manual Ack / 022 Redelivery / 023 Durable）
    'manual-ack-durable': `// Manual Ack 与持久订阅（来源：014 / 022 / 023）
import nats from 'node-nats-streaming';
const stan = nats.connect('ticketing', randomId(), { url });

stan.on('connect', () => {
  // 订阅选项通过「链式方法」设置（不是传 options 对象）
  const options = stan
    .subscriptionOptions()
    .setManualAckMode(true)             // (1) 关闭自动 ack，改手动确认
    .setDeliverAllAvailable()           // (2) 首次订阅补发历史上所有事件
    .setDurableName('orders-service');  // (3) 持久订阅：用 ID 记住处理进度

  const subscription = stan.subscribe(
    'ticket:created',
    'orders-service-queue-group',  // 配 queue group：短暂全断开也不丢 durable 记录
    options
  );

  subscription.on('message', (msg) => {
    const data = msg.getData();
    try {
      saveToDatabase(JSON.parse(data));  // 真正处理：可能失败/数据库宕机
      msg.ack();             // (4) 仅处理成功才 ack，告诉 NATS「这条搞定了」
    } catch (err) {
      // 不调用 ack：NATS 约 30 秒未收到确认 -> 自动重投给组内另一成员
      // 保证「至少一次」投递，事件不因处理失败而丢失
    }
  });
});

// 默认行为：事件一到就自动标记已处理 -> 处理中报错则事件永久丢失
// deliverAllAvailable + durableName + queueGroup 三者配合：
//   首次补发全部历史；之后只发该订阅错过的；重启从断点续收、不重复`,

    // 005 并发与乱序问题（来源：017 Core Concurrency Issues）
    'concurrency-issues': `// 并发与乱序问题（来源：017 Core Concurrency Issues）
// 全课程最重要一节：异步事件在「数据一致性」上极难管理

// 场景：银行 account-service 跑 2 个副本，同一 queue group
//   事件：account:deposit / account:withdraw
//   硬性业务规则：余额任何时刻都不能 < 0

// —— 理想顺序（不会出错）——
//   deposit 70   -> 余额 70
//   deposit 40   -> 余额 110
//   withdraw 100 -> 余额 10    OK

// —— 失败场景一：某副本处理失败，30 秒后才重投 ——
//   deposit 70 投给副本A，A 处理失败（文件锁/校验拒绝/连接断）-> 不 ack
//   等待重投的 30 秒内，publisher 已发出 deposit 40、withdraw 100
//   withdraw 100 落在余额 40 上 -> 余额 -60  业务崩溃

// —— 失败场景二：两副本快慢不均 ——
//   A 积压 100 条（慢）；B 刚启动空闲（快）
//   deposit 堆在 A，withdraw 100 被 B 秒处理 -> 在 0 上扣款  崩溃

// —— 失败场景三：副本假死 ——
//   A 已崩溃，但 NATS 10~20 秒内仍以为它活着，继续投递给 A
//   这些事件无人处理，withdraw 却在别处先执行  崩溃

// —— 失败场景四：同一事件被处理两次 ——
//   硬盘读 110 耗时 29.99s，刚读完即到 30s 超时 -> NATS 重投给 B
//   A 写回 10，B 又在 110 基础上扣 100... 顺序彻底错乱  崩溃

// 根因：多副本并发 + 失败重投 -> 事件「乱序到达」（可能先 update 后 create）
//   NATS（及任何 event bus）都不保证顺序，换个总线也一样
// 解法：不能靠总线解决，必须在「应用层」用版本号判断事件先后
//   -> 引出下一模块「乐观并发控制 OCC」：记录带 version，
//      只处理「正好是当前版本下一个」的事件，否则不 ack 等重投`,
};
