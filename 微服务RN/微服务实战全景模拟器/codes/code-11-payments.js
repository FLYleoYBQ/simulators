/**
 * 模块十一 · 支付服务与 Stripe (payments) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.payments[知识点key]
 * key 必须与 data.js 中 payments.topics 的键完全一致：
 *   payments-service-setup / stripe-charge /
 *   payment-validation / payment-complete-event
 *
 * 内容忠实取材自课程英文字幕（21 模块），用真实 TypeScript / Stripe /
 * Mongoose 代码、事件流清单呈现，不编造、不照抄未公开源码。
 * 逐行渲染，行号从 1 开始，供 simulators-11-payments.js 用 codeHL(n) 点亮对应行。
 * 素材来源：
 *   21/001 The Payments Service / 21/004 Replicated Fields /
 *   21/012 Payments Flow with Stripe / 21/013 Implementing the Create Charge Handler /
 *   21/014 Validating Order Payment / 21/027 Publishing a Payment Created Event /
 *   21/029 Marking an Order as Complete
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.payments = {
    // 001 Payments 服务与数据复制（来源：001 The Payments Service / 004 Replicated Fields）
    'payments-service-setup': `// Payments 服务 · 监听订单事件维护本地 Order 副本（来源：001 / 004 Replicated Fields）
// 铁律：付款要校验订单，但绝不直连 Orders 服务 —— 监听事件在本地复制一份精简 Order
import mongoose from 'mongoose';
import { OrderStatus } from '@org/common';   // 与 Orders 服务共享同一状态枚举

// ① 决定从 OrderCreated 事件里「复制哪些字段」到本地 orders 集合
//    只留支付真正用得上的：id / status / userId / price / version
//    丢弃 expiresAt：过期判定是 Expiration / Orders 的职责，不归 Payments 管
interface OrderAttrs {
  id: string;        // 必须与 Orders 服务里同一订单 id 完全一致，才能跨服务对应同一条记录
  status: OrderStatus;
  userId: string;    // 谁创建的订单 —— 用于校验「只能本人付款」
  price: number;     // 这笔订单应收多少钱 —— 用于校验金额
  version: number;   // 沿用版本号，保证乱序事件按序应用（OCC）
}

// ② 本地 Order 模型：_id 直接采用事件携带的 id，跨服务 id 对齐
const orderSchema = new mongoose.Schema({
  status: { type: String, required: true },
  userId: { type: String, required: true },
  price:  { type: Number, required: true },
});
orderSchema.set('versionKey', 'version');     // 用 version 字段做版本号
orderSchema.plugin(updateIfCurrentPlugin);    // OCC：更新时校验版本

// ③ 监听 OrderCreated：把订单复制进本地集合（含价格，供后续校验金额）
class OrderCreatedListener extends Listener<OrderCreatedEvent> {
  async onMessage(data: OrderCreatedEvent['data'], msg: Message) {
    const order = Order.build({
      id: data.id, price: data.ticket.price,     // 只取 ticket.price，丢弃 ticket.id / title
      status: data.status, userId: data.userId, version: data.version,
    });
    await order.save();
    msg.ack();                                   // 复制完成，确认消费
  }
}

// ④ 监听 OrderCancelled：按 id 找本地副本，把状态改为 Cancelled
//    订单一旦取消，Payments 之后必须拒绝任何对它的付款
class OrderCancelledListener extends Listener<OrderCancelledEvent> {
  async onMessage(data: OrderCancelledEvent['data'], msg: Message) {
    const order = await Order.findByEvent(data);   // 按 id 与 version-1 匹配，防乱序
    order.set({ status: OrderStatus.Cancelled });
    await order.save();
    msg.ack();
  }
}`,

    // 002 Stripe 收款流程（来源：012 Payments Flow with Stripe / 013 Create Charge Handler）
    'stripe-charge': `// Stripe 收款流程（来源：012 Payments Flow with Stripe / 013 Create Charge Handler）
// 核心安全点：真实卡号永不经过我们自己的服务器，全权交给 Stripe 处理

// ===== 前端（浏览器里运行的 Stripe JS）=====
// 1) 用户看到票价与「Buy Now」按钮，点击后 Stripe JS 弹出收银台 modal
// 2) modal 由 Stripe JS 创建，用户在里面填姓名 + 卡号（这一步我们碰不到卡号）
// 3) Stripe JS 把卡号直接发给 Stripe API，换回一个 token（一次性预授权，未扣款）
StripeCheckout.configure({
  key: 'pk_test_xxx',                  // 公钥（可公开放在前端）
  token: (stripeToken) => {            // 拿到 token 的回调
    // 4) 我们的 JS 只拿到 token，绝不接触真实卡号，再把 token POST 给后端
    axios.post('/api/payments', {
      token: stripeToken.id,           // 一次性令牌
      orderId: order.id,               // 要支付的订单 id
    });
  },
});

// ===== 后端（Payments 服务）=====
// 5) 后端只收到 token，拿它向 Stripe API 发起真正的扣款（charge）
import { stripe } from '../stripe';    // 封装好的 Stripe 客户端（用私钥初始化）

router.post('/api/payments', requireAuth, async (req, res) => {
  const { token, orderId } = req.body;
  // …此处先做订单校验（见下个知识点）…校验通过后才扣款：
  await stripe.charges.create({
    amount: order.price * 100,         // Stripe 以「分」为单位，$20 -> 2000
    currency: 'usd',
    source: token,                     // 用一次性 token 作为支付来源，而非卡号
  });
  res.status(201).send({ success: true });
});

// 术语：Stripe 世界里的 charge 就是「一次扣款 / 付款」
// 安全收益：卡号只在「浏览器 <-> Stripe」之间流动，我们的服务器零接触、免合规重担`,

    // 003 支付前的订单校验（来源：013 Create Charge Handler / 014 Validating Order Payment）
    'payment-validation': `// 支付前的订单校验（来源：013 Create Charge Handler / 014 Validating Order Payment）
// 真正 charge 之前，请求要穿过「三道闸门」，任一不过直接拒绝、绝不扣款
import { requireAuth, validateRequest, NotFoundError,
         NotAuthorizedError, BadRequestError, OrderStatus } from '@org/common';

router.post(
  '/api/payments',
  requireAuth,                              // 闸门 0：未登录直接挡掉
  [
    body('token').not().isEmpty(),          // 必须带 token
    body('orderId').not().isEmpty(),        // 必须带 orderId
  ],
  validateRequest,                          // 校验中间件（别忘了挂，否则校验形同虚设）
  async (req: Request, res: Response) => {
    const { token, orderId } = req.body;

    // 闸门 1：订单必须存在，否则 404
    const order = await Order.findById(orderId);
    if (!order) {
      throw new NotFoundError();            // 找不到要付款的订单
    }

    // 闸门 2：订单必须属于当前用户，否则 401（防止替别人的订单付款）
    if (order.userId !== req.currentUser!.id) {
      throw new NotAuthorizedError();
    }

    // 闸门 3：订单不能已被取消，否则 400（取消的订单不可再付款）
    if (order.status === OrderStatus.Cancelled) {
      throw new BadRequestError('Cannot pay for an cancelled order');
    }

    // 三道闸门全过 —— 才轮到真正向 Stripe 发起扣款
    await stripe.charges.create({
      amount: order.price * 100,
      currency: 'usd',
      source: token,
    });
    res.status(201).send({ success: true });
  }
);`,

    // 004 订单完成事件（来源：027 Publishing a Payment Created Event / 029 Marking an Order as Complete）
    'payment-complete-event': `// 订单完成事件链与竞态收口（来源：027 Publishing Payment Created / 029 Marking an Order Complete）
// 扣款成功 -> 存 Payment -> 发 PaymentCreated -> Orders 置 Complete -> 完成的订单拒绝被过期取消

// ===== Payments 服务：扣款成功后存记录并发事件 =====
const charge = await stripe.charges.create({
  amount: order.price * 100, currency: 'usd', source: token,
});

// 1) 存一条 Payment 记录：关联 orderId 与 Stripe 的 charge id
const payment = Payment.build({ orderId, stripeId: charge.id });
await payment.save();

// 2) 发布 PaymentCreated 事件，告诉全世界「这笔订单付过钱了」
await new PaymentCreatedPublisher(natsClient).publish({
  id: payment.id,
  orderId: payment.orderId,
  stripeId: payment.stripeId,           // 预留给未来「退款 / 对账」类服务
});
res.status(201).send({ id: payment.id });

// ===== Orders 服务：监听 PaymentCreated，把订单置为 Complete =====
class PaymentCreatedListener extends Listener<PaymentCreatedEvent> {
  async onMessage(data: PaymentCreatedEvent['data'], msg: Message) {
    const order = await Order.findById(data.orderId);
    if (!order) throw new Error('Order not found');
    order.set({ status: OrderStatus.Complete });   // 标记为已完成
    await order.save();
    msg.ack();
  }
}

// ===== 竞态收口：付款 vs 过期取消（来源：029 + 001 提到的逻辑漏洞）=====
// Expiration 服务到点会发 ExpirationComplete，Orders 据此取消订单。
// 漏洞：若订单已付款，到点事件不该再把它取消。修复在 Orders 的过期监听里：
class ExpirationCompleteListener extends Listener<ExpirationCompleteEvent> {
  async onMessage(data: ExpirationCompleteEvent['data'], msg: Message) {
    const order = await Order.findById(data.orderId);
    if (!order) throw new Error('Order not found');
    // 关键守卫：已完成（付过款）的订单直接放过，不再取消
    if (order.status === OrderStatus.Complete) {
      return msg.ack();
    }
    order.set({ status: OrderStatus.Cancelled });
    await order.save();
    msg.ack();
  }
}`,
};
