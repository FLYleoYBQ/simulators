/**
 * 模块九 · 订单服务与乐观并发 (orders) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.orders[知识点key]
 * key 必须与 data.js 中 orders.topics 的键完全一致：
 *   orders-service-setup / order-status-enum / mongoose-refs /
 *   order-expiration-time / optimistic-concurrency / event-versioning
 *
 * 内容忠实取材自课程英文字幕（17 / 19 模块），用真实 TS/Mongoose
 * 代码、$in 状态查询、update-if-current 更新条件、版本匹配监听器呈现，
 * 不编造、不照抄未公开源码。逐行渲染，行号从 1 开始，
 * 供 simulators-9-orders.js 用 codeHL(n) 点亮对应行。
 * 素材来源：
 *   17/001 The Orders Service / 17/006 Subtle Service Coupling /
 *   17/010 Creating an Order Status Enum / 17/011 More on Mongoose Refs /
 *   17/014 Finding Reserved Tickets / 17/016 Order Expiration Times /
 *   19/013 Optimistic Concurrency Control / 19/014 Mongoose Update-If-Current /
 *   19/020 Including Versions in Events / 19/032 Out-Of-Order Events
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.orders = {
    // 001 Orders 服务与服务耦合（来源：001 The Orders Service / 006 Subtle Service Coupling）
    'orders-service-setup': `// Orders 服务 —— 下单 / 更新 / 支付的归属服务（来源：001 The Orders Service）
// 一条 Order 记录要存：userId、status、expiresAt、以及它锁定的 ticket
// 难点：下单要知道票价，但「直接 HTTP 去问 Tickets 服务」会引入耦合

// ❌ 反例：同步直连 Tickets 服务（006 Subtle Service Coupling）
//   const { data } = await axios.get(\`http://tickets-srv/api/tickets/\${id}\`);
//   - Tickets 挂了 → 下单也挂；Tickets 改了数据库结构 → Orders 也被迫改
//   - Orders 不该对「谁提供票数据、用什么数据库」做任何假设

// ✅ 正解：在 Orders 服务内复制一份 ticket 数据（001 The Orders Service）
//   Orders 库里单独建一个 tickets 集合，只存下单时用得到的字段：
//     title（标题）、price（票价）、version（版本号，供乐观并发用）
import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
  title: { type: String, required: true },
  price: { type: Number, required: true },
  // version 由 update-if-current 插件追踪（见「乐观并发控制」一节）
});

// 通过监听事件来维护这份副本：Orders 不主动问，而是被动收事件
// ticket:created → 在本地 tickets 集合插入一条副本
new TicketCreatedListener(client).listen();
// ticket:updated → 找到本地副本并更新 title / price
new TicketUpdatedListener(client).listen();

// 关键认知（006）：Orders 只关心「有人发出了这些事件」，
//   不关心是不是叫 tickets 的服务发的 —— 发事件的服务可改造甚至消失，
//   只要事件还在发，Orders 就照常工作，服务间彻底解耦。`,

    // 002 OrderStatus 枚举与状态流转（来源：010 Creating an Order Status Enum）
    'order-status-enum': `// OrderStatus 枚举 —— 放在 common 共享模块，各服务统一引用（来源：010）
// 一个订单一生只可能处于这四种状态之一，禁止用魔法字符串
export enum OrderStatus {
  // 订单已创建，但它要买的票尚未确认锁定（可能存在竞态）
  Created = 'created',

  // 取消态（catch-all，三种情况都收口到这里）：
  //   ① 创建订单时发现票已被别人预留，锁票失败
  //   ② 用户主动取消订单
  //   ③ 15 分钟内未付款，订单过期
  Cancelled = 'cancelled',

  // 订单已成功锁定票，正在等待用户付款
  AwaitingPayment = 'awaiting:payment',

  // 订单已锁票且用户付款成功，全流程完成
  Complete = 'complete',
}

// 状态流转（状态机）：
//   Created ──(锁票失败 / 用户取消 / 过期)──▶ Cancelled
//   Created ──(锁票成功，等待付款)────────▶ AwaitingPayment
//   AwaitingPayment ──(付款成功)───────────▶ Complete

// 在 Mongoose schema 上落地约束，连同顶部的 TS 类型一起收口 status：
const orderSchema = new mongoose.Schema({
  status: {
    type: String,
    required: true,
    enum: Object.values(OrderStatus),   // 只允许枚举内的取值
    default: OrderStatus.Created,        // 新订单默认 Created
  },
});`,

    // 003 Mongoose Refs 关联与预留查询（来源：011 More on Mongoose Refs / 014 Finding Reserved Tickets）
    'mongoose-refs': `// Order 用 ref 关联 Ticket，并做防超卖预留查询（来源：011 / 014）
import mongoose from 'mongoose';
import { OrderStatus } from '@sgtickets/common';

// 1) Order schema 里 ticket 字段是一个指向 Ticket 文档的 ref（引用）
const orderSchema = new mongoose.Schema({
  status: { type: String, required: true, default: OrderStatus.Created },
  expiresAt: { type: mongoose.Schema.Types.Date },
  ticket: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ticket',          // 关联到本地 tickets 集合
  },
});

// 2) 下单路由：先把要买的票从本地副本查出来
const ticket = await Ticket.findById(req.body.ticketId);
if (!ticket) throw new NotFoundError();

// 3) 核心校验：这张票是否已被「未取消」的订单预留？
//    被预留 = 存在某订单，它的 ticket 是这张票，
//             且 status 不是 Cancelled（created / awaiting / complete 都算占用）
const existingOrder = await Order.findOne({
  ticket: ticket,
  status: {
    $in: [                  // $in：status 落在这组「活跃」状态里即视为占用
      OrderStatus.Created,
      OrderStatus.AwaitingPayment,
      OrderStatus.Complete,
    ],
  },
});

// 4) 查到了 → 票已被别人锁定，拒绝下单，防止一票多卖（超卖）
if (existingOrder) {
  throw new BadRequestError('Ticket is already reserved');
}

// 读取订单时 .populate('ticket') 即可拿到 order.ticket.price / .title
const order = await Order.findById(id).populate('ticket');`,

    // 004 订单过期时间与事件发布（来源：016 Order Expiration Times）
    'order-expiration-time': `// 订单过期时间 expiresAt + 发布 OrderCreated 事件（来源：016）

// 把「支付时限」抽成显眼常量，而非埋进代码深处（也可改成环境变量）
const EXPIRATION_WINDOW_SECONDS = 15 * 60;   // 15 分钟 = 用户付款的窗口

// 1) 以「此刻」为基准，向后推进 15 分钟得到过期时间点
const expiration = new Date();
expiration.setSeconds(expiration.getSeconds() + EXPIRATION_WINDOW_SECONDS);

// 2) 构建并保存订单，expiresAt 即上面算出的过期时间
const order = Order.build({
  userId: req.currentUser!.id,
  status: OrderStatus.Created,
  expiresAt: expiration,
  ticket,
});
await order.save();

// 3) 发布 OrderCreated 事件，data 里带上 expiresAt（toISOString 序列化）
//    过期服务（expiration）监听它，按这个时间点安排「到点取消」
await new OrderCreatedPublisher(this.client).publish({
  id: order.id,
  version: order.version,
  status: order.status,
  userId: order.userId,
  expiresAt: order.expiresAt.toISOString(),   // ★ 时间锚点
  ticket: {
    id: order.ticket.id,
    price: order.ticket.price,
  },
});

// 4) 返回 201 与订单本体
res.status(201).send(order);`,

    // 005 乐观并发控制 OCC（来源：013 Optimistic Concurrency Control / 014 Mongoose Update-If-Current）
    'optimistic-concurrency': `// 乐观并发控制 OCC —— update-if-current（来源：013 / 014）
import { updateIfCurrentPlugin } from 'mongoose-update-if-current';

// 在 schema 上挂插件；把默认的 __v 重命名为更直观的 version
ticketSchema.set('versionKey', 'version');
ticketSchema.plugin(updateIfCurrentPlugin);

// 用法照旧：取记录 → 改字段 → save，version 由插件自动维护
const ticket = await Ticket.findById(id);   // 取出 version = 1 的记录
ticket.set({ price: 10 });
await ticket.save();
// save 时 Mongoose 发给 MongoDB 的更新请求等价于：
//   db.tickets.updateOne(
//     { _id: id, version: 1 },                          // ★ 条件带上「当前 version」
//     { $set: { price: 10 }, $inc: { version: 1 } }     // 命中才改，且 version + 1
//   );

// 命中（库里确实是 version 1）→ 更新成功，version 变为 2
// 不命中（库里已被别人改成别的 version）→ 0 条匹配 → 抛错，交应用处理

// 并发示意：两个请求都基于 version 1 同时来改 ——
//   请求 A：{ _id, version: 1 } 命中 → 改成功，version → 2
//   请求 B：{ _id, version: 1 } 此刻已无匹配（已是 2）→ 失败，需重试
// 结论：两个并发更新只有一个成功，杜绝「后写覆盖先写」
// 该策略不限 MongoDB，对多数数据库通用；只针对「更新」，插入默认 version 0`,

    // 006 事件版本与乱序处理（来源：020 Including Versions in Events / 032 Out-Of-Order Events）
    'event-versioning': `// 事件版本与乱序处理（来源：020 / 032）
// 每个事件的 data 里都带 version：四类事件统一加 version: number

// 监听器：用 version 把乱序事件挡在门外，保证按序应用
class TicketUpdatedListener extends Listener {
  async onMessage(data, msg) {
    // ★ 只认「正好是当前版本下一个」的事件：
    //   查询要求库里的 version 恰好等于 事件 version - 1
    const ticket = await Ticket.findByEvent({
      id: data.id,
      version: data.version - 1,   // 前一版本
    });

    // 找不到匹配的前一版本 → 中间漏了事件（乱序到达）
    if (!ticket) {
      // 不调用 msg.ack()！NATS 会在约 5 秒后重新投递这条事件，
      // 等错过的前序版本先被处理、库里版本追上来，重投时即可命中
      return;
    }

    // 命中：按序应用本次更新，version 随 save 自增
    ticket.set({ title: data.title, price: data.price });
    await ticket.save();

    // 处理成功，确认消息，NATS 不再重投
    msg.ack();
  }
}

// 乱序场景：库里 ticket version = 1，事件 v2、v3 到达，但 v3 先来 ——
//   收到 v3：找 version = 2 的记录 → 没有 → 不 ack → 等重投
//   收到 v2：找 version = 1 的记录 → 命中 → 应用，库 → 2
//   v3 重投：找 version = 2 的记录 → 命中 → 应用，库 → 3，最终按序收敛`,
};
