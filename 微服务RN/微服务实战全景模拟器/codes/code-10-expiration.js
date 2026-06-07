/**
 * 模块十 · 过期服务与延时队列 (expiration) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.expiration[知识点key]
 * key 必须与 data.js 中 expiration.topics 的键完全一致：
 *   expiration-service / bull-redis-queue /
 *   delayed-job / expiration-event-chain
 *
 * 内容忠实取材自课程英文字幕（20 模块），用真实 Bull / Redis / TS 代码、
 * job 流转清单、跨服务事件链清单呈现，不编造、不照抄未公开源码。
 * 逐行渲染，行号从 1 开始，供 simulators-10-expiration.js 用 codeHL(n) 点亮对应行。
 * 素材来源：
 *   20/001 The Expiration Service / 20/002 Expiration Options /
 *   20/008 What's Bull All About / 20/009 Creating a Queue /
 *   20/012 Delaying Job Processing / 20/014 Publishing an Event on Job Processing /
 *   20/016 Emitting the Order Cancelled Event
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.expiration = {
    // 001 Expiration 服务与选型（来源：001 The Expiration Service / 002 Expiration Options）
    'expiration-service': `// Expiration 服务 —— 专责「订单到点取消」
// 来源：001 The Expiration Service / 002 Expiration Options
//
// 唯一职责：监听 OrderCreated → 等到 expiresAt 时刻 → 发布 ExpirationComplete
// 它没有路由、没有 Express server，本质就是「一个 Listener + 一个 Publisher」
// 关键边界：它「不」负责真正取消订单，只负责「到点提醒」；
//          要不要取消由 Orders 服务自己判断（用户可能已付款，竞态由 Orders 收口）

// —— 计时方案的四个选项 ——
// 选项①：直接 setTimeout(fn, ms)
//   ✗ 定时器只存在「内存」里，服务一重启全部丢失 → 永远不会再发 ExpirationComplete
// 选项②：收 OrderCreated 后若 expiresAt 未到就「不 ack」，靠 NATS 每 5 秒重投反复轮询
//   ✗ 把「重投次数」既当业务逻辑又当告警指标，两者纠缠，后期排查极混乱
// 选项③：让 event bus 自身延迟 15 分钟再投递（scheduled / delayed message）
//   ✗ NATS Streaming 不支持延迟消息，方案直接作废
// 选项④：用 Bull + Redis 延时队列  ✓ 本项目采用
//   job 持久化在 Redis，服务重启也不丢；到点由 Redis 通知 worker 处理

import { Listener, OrderCreatedEvent, Subjects } from '@xkcd/common';
import { Message } from 'node-nats-streaming';
import { queueGroupName } from './queue-group-name';
import { expirationQueue } from '../../queues/expiration-queue';

export class OrderCreatedListener extends Listener<OrderCreatedEvent> {
  subject: Subjects.OrderCreated = Subjects.OrderCreated;
  queueGroupName = queueGroupName;

  async onMessage(data: OrderCreatedEvent['data'], msg: Message) {
    // expiresAt 不是「等 15 分钟」，而是「等这个未来时刻从将来变成过去」
    const delay = new Date(data.expiresAt).getTime() - new Date().getTime();
    console.log('等待', delay, 'ms 后过期订单', data.id);

    // 把 orderId 作为 job 入队，设 delay 让它延时到点才被处理
    await expirationQueue.add({ orderId: data.id }, { delay });

    msg.ack();   // job 已安全交给 Redis 保管，确认这条 NATS 事件
  }
}`,

    // 002 Bull + Redis 队列原理（来源：008 What's Bull All About）
    'bull-redis-queue': `// Bull + Redis 任务队列原理（来源：008 What's Bull All About）

// —— Bull 的经典用法（背景示例，非本项目结构）——
// 用户请求把视频从 MP4 转成 MKV，转码很耗 CPU：
//   [Web 服务器] 收到请求 → 把一个 job 丢进 Redis（不在 web 进程里硬扛）
//   [Redis]      保管一份 job 列表
//   [Worker 服务器] 持续轮询 Redis，取出 job → 转码 → 回报 Redis「已完成」
// Bull 在 web 端与 worker 端「两边都用」，全程串起：建 job → 处理 → 回报

// —— 核心术语 ——
// job   ：一个普通 JS 对象，描述「要对某样东西做的一段处理」，存进 Redis
// queue ：Bull 的主抽象，代表一串待排队、待逐步处理的消息
// worker：处理逻辑，持续从队列取 job 来处理
// Redis ：内存数据库，专门用来暂存这一串 job

// —— 与 NATS Streaming 的异同 ——
// 像：都是「发一条消息 → 另一端取出处理」的收发模型
// 不像：Bull 面向「少量一次性小任务 + 延时」，不适合服务间海量异步消息
//       真正的跨服务事件仍交给 NATS；Bull 只借它的「延时 + 持久化」能力

// —— 本项目的特殊点 ——
// Expiration 服务里「没有」单独的 worker 服务器：
//   web 端与 worker 端合并成同一个进程，
//   只为拿到 Bull 的两样东西：① 延时投递 ② job 持久化（服务挂了 job 还在 Redis）
import Queue from 'bull';

// 第一参数：channel 名（往哪个 Redis 桶里暂存这种 job）
// 第二参数：options，告诉 Bull 连接哪个 Redis 实例
const exampleQueue = new Queue('order:expiration', {
  redis: { host: process.env.REDIS_HOST },
});`,

    // 003 事件入队与延时处理（来源：009 Creating a Queue / 012 Delaying Job Processing）
    'delayed-job': `// 事件入队与延时处理（来源：009 Creating a Queue / 012 Delaying Job Processing）
// 文件：src/queues/expiration-queue.ts
import Queue from 'bull';
import { ExpirationCompletePublisher } from '../events/publishers/expiration-complete-publisher';
import { natsWrapper } from '../nats-wrapper';

// 用接口描述「job 里要塞什么数据」——本项目只需要 orderId
interface Payload {
  orderId: string;
}

// 用泛型 <Payload> 绑定队列：入队/取出时 TypeScript 都能校验数据形状
const expirationQueue = new Queue<Payload>('order:expiration', {
  redis: { host: process.env.REDIS_HOST },   // 连接集群里的 Redis 实例
});

// process：worker 端逻辑。Redis 到点把 job 投回来，这里取出处理
expirationQueue.process(async (job) => {
  // job 不是裸数据，而是「包着数据 + 元信息（创建时间 / id...）」的对象
  // job.data 才是我们入队时塞进去的 Payload，job.data.orderId 有自动补全
  console.log('该过期订单了：', job.data.orderId);
});

export { expirationQueue };

// —— 入队侧：在 OrderCreatedListener.onMessage 里 ——
// 计算「从现在到 expiresAt 还剩多少毫秒」作为 delay
const delay = new Date(data.expiresAt).getTime() - new Date().getTime();
console.log('等待', delay, 'ms 后过期订单');

// add(数据, 选项)：第二参数 delay = 毫秒数
// Redis 会替我们计时，到点前 worker 完全不会收到这个 job（无需空等）
await expirationQueue.add(
  { orderId: data.id },   // 这一份对象必须匹配 Payload 接口
  { delay },              // 例如 1 分钟 ≈ 60000；课程把 15 分钟调成 1 分钟便于测试
);`,

    // 004 过期完成事件链（来源：014 Publishing an Event on Job Processing / 016 Emitting the Order Cancelled Event）
    'expiration-event-chain': `// 过期完成事件链（来源：014 Publishing an Event / 016 Emitting Order Cancelled）
// 一条 job 到期，触发跨三个服务的「取消事件链」

// ① Expiration 服务：job 到期 → 在 process 里发布 ExpirationComplete
expirationQueue.process(async (job) => {
  new ExpirationCompletePublisher(natsWrapper.client).publish({
    orderId: job.data.orderId,   // 事件里只需带 orderId
  });
});

// ② Orders 服务：监听 ExpirationComplete → 决定是否真的取消
//    文件：src/events/listeners/expiration-complete-listener.ts
async onMessage(data: ExpirationCompleteEvent['data'], msg: Message) {
  const order = await Order.findById(data.orderId).populate('ticket');
  if (!order) throw new Error('订单不存在');

  // 关键：已完成（付款）的订单「拒绝」被过期取消 —— 收口付款 / 过期的竞态
  if (order.status === OrderStatus.Complete) return msg.ack();

  order.set({ status: OrderStatus.Cancelled });   // 置为已取消
  await order.save();

  // 取消后立刻广播 OrderCancelled，带上 version 供乐观并发使用
  await new OrderCancelledPublisher(this.client).publish({
    id: order.id,
    version: order.version,
    ticket: { id: order.ticket.id },
  });
  msg.ack();
}

// ③ Tickets 服务：监听 OrderCancelled → 解除该票的预留
//    把 ticket.orderId 置空，isReserved() 即视为「未被预留」，票重新可售
async onMessage(data: OrderCancelledEvent['data'], msg: Message) {
  const ticket = await Ticket.findById(data.ticket.id);
  if (!ticket) throw new Error('票不存在');

  ticket.set({ orderId: undefined });   // 解除预留
  await ticket.save();
  await new TicketUpdatedPublisher(this.client).publish({
    id: ticket.id,
    version: ticket.version,
    orderId: ticket.orderId,
  });
  msg.ack();
}
// 完整链路：job 到期 → ExpirationComplete → Orders 置 Cancelled + OrderCancelled
//          → Tickets 解除预留 → 票重新可被他人购买`,
};
