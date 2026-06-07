/**
 * 🏗️ 建造工坊参考面板内容 —— 亲手搭建一套票务微服务系统
 *
 * 结构：window.CODE_DATA_BUILDLAB[阶段key] = { lang, code }
 * 阶段 key（与 buildlab.js 的 STAGES 一致）：
 *   plan / auth / common / tickets / orders / expiration / payments / k8s / cicd
 *
 * 内容忠实取材自课程英文字幕（02-25 去重主线），用真实 TypeScript / YAML / 事件定义呈现，
 * 不编造、不照抄未公开源码。逐行渲染、行号从 1 开始，供 buildlab.js 用 codeHL(n) 点亮对应行。
 */
window.CODE_DATA_BUILDLAB = {};

// ⓪ 架构规划 —— 拆 5 服务 + 事件设计（来源：05 Resource/Service Types + Events and Architecture Design）
window.CODE_DATA_BUILDLAB.plan = {
    lang: 'text',
    code: `// 票务系统架构规划：每种唯一资源各建一个服务，服务间用事件解耦
// 来源：05 App Overview / Resource Types / Service Types / Events and Architecture

服务划分（5 个独立服务，各自独占数据库）：
  auth        管 User 资源         · 注册/登录/当前用户
  tickets     管 Ticket 资源       · 挂售/改价
  orders      管 Order 资源        · 下单/取消（含 ticket 本地副本）
  expiration  无资源，只负责延时    · 订单到点过期
  payments    管 Charge 资源       · Stripe 扣款（含 order 本地副本）

事件总线 NATS Streaming · 核心事件：
  ticket:created / ticket:updated
  order:created  / order:cancelled
  expiration:complete
  payment:created

铁律：
  1) 数据库 per service —— 服务绝不直连别人的库
  2) 需要别人的数据 → 监听事件在本地维护副本，读自己的库
  3) 所有跨服务协作通过异步事件，发布方不认识订阅方`
};

// ① Auth 服务 —— JWT + Cookie 登录（来源：08-09 Auth Service / JWT / Cookie Session）
window.CODE_DATA_BUILDLAB.auth = {
    lang: 'typescript',
    code: `// auth 服务 · 注册成功签发 JWT 装进 cookie-session（来源：09 Generating a JWT）
import jwt from 'jsonwebtoken';
import { Password } from '../services/password';

router.post('/api/users/signup', [
  body('email').isEmail(),
  body('password').trim().isLength({ min: 4, max: 20 }),
], validateRequest, async (req, res) => {
  const { email, password } = req.body;

  // 邮箱唯一性校验
  const existing = await User.findOne({ email });
  if (existing) throw new BadRequestError('Email in use');

  // 密码加盐哈希后存储（pre-save 钩子里自动哈希，绝不存明文）
  const user = User.build({ email, password });
  await user.save();

  // 签发自包含 JWT：各服务用同一 JWT_KEY 本地验签，无需回 auth 查询
  const userJwt = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_KEY!            // 来自 K8s Secret 注入的环境变量
  );

  // 放进 cookie-session，随后续请求自动回传
  req.session = { jwt: userJwt };

  res.status(201).send(user);
});`
};

// ② common 包 —— Listener/Publisher/Subjects 抽象（来源：15 Reusable NATS Listeners）
window.CODE_DATA_BUILDLAB.common = {
    lang: 'typescript',
    code: `// @org/common · 抽象 Listener<T> + Subjects 枚举 + 事件接口（来源：15）
// 用 NPM 包共享，各服务安装依赖，单点维护

export enum Subjects {
  TicketCreated = 'ticket:created',
  OrderCreated = 'order:created',
  ExpirationComplete = 'expiration:complete',
  PaymentCreated = 'payment:created',
}

// 事件接口把 subject 与 data 类型绑定，泛型确保发对主题、带对数据
interface Event { subject: Subjects; data: any; }

export abstract class Listener<T extends Event> {
  abstract subject: T['subject'];        // 子类声明关心的主题
  abstract queueGroupName: string;       // 同服务多副本共用，去重
  abstract onMessage(data: T['data'], msg: Message): void;

  protected ackWait = 5 * 1000;          // 未 ack 则 5 秒后重投

  listen() {
    const sub = this.client.subscribe(
      this.subject,
      this.queueGroupName,               // queue group：组内只投一个
      this.client.subscriptionOptions()
        .setManualAckMode(true)          // 手动确认：处理成功才 ack
        .setDeliverAllAvailable()
        .setDurableName(this.queueGroupName)  // durable：记住消费进度
    );
    sub.on('message', (msg) => {
      const data = JSON.parse(msg.getData());
      this.onMessage(data, msg);         // 交给子类处理，成功后子类调 msg.ack()
    });
  }
}`
};

// ③ Tickets 服务 —— CRUD + 发 ticket 事件（来源：13/16 Publishing Ticket Creation）
window.CODE_DATA_BUILDLAB.tickets = {
    lang: 'typescript',
    code: `// tickets 服务 · 创建门票并发布 ticket:created（来源：13 创建路由 + 16 发布）
import { requireAuth, validateRequest } from '@org/common';
import { TicketCreatedPublisher } from '../events/publishers';

router.post('/api/tickets', requireAuth, [
  body('title').not().isEmpty(),
  body('price').isFloat({ gt: 0 }),
], validateRequest, async (req, res) => {
  const { title, price } = req.body;

  // 归属：把创建者 id 记到票上，后续改价要校验是不是票主
  const ticket = Ticket.build({
    title, price,
    userId: req.currentUser!.id,
  });
  await ticket.save();

  // 发布 ticket:created，data 带 version 供乐观并发控制
  await new TicketCreatedPublisher(natsWrapper.client).publish({
    id: ticket.id,
    title: ticket.title,
    price: ticket.price,
    userId: ticket.userId,
    version: ticket.version,
  });

  res.status(201).send(ticket);
});`
};

// ④ Orders 服务 —— 下单 / $in 防超卖 / 发 order:created（来源：17 Order Creation Logic）
window.CODE_DATA_BUILDLAB.orders = {
    lang: 'typescript',
    code: `// orders 服务 · 防超卖下单 + 设过期时间 + 发 order:created（来源：17）
const EXPIRATION_WINDOW_SECONDS = 15 * 60;   // 15 分钟支付窗口

router.post('/api/orders', requireAuth, async (req, res) => {
  const { ticketId } = req.body;

  // 从本地副本查票（监听 ticket 事件维护，不直连 tickets 服务）
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw new NotFoundError();

  // 防超卖：这张票是否已被「未取消」的订单占用？
  const isReserved = await ticket.isReserved();   // $in 状态查询
  if (isReserved) {
    throw new BadRequestError('Ticket is already reserved');
  }

  // 计算过期时刻
  const expiration = new Date();
  expiration.setSeconds(expiration.getSeconds() + EXPIRATION_WINDOW_SECONDS);

  const order = Order.build({
    userId: req.currentUser!.id,
    status: OrderStatus.Created,
    expiresAt: expiration,
    ticket,
  });
  await order.save();

  // 发 order:created，带 expiresAt 时间锚点，expiration 服务据此安排取消
  await new OrderCreatedPublisher(natsWrapper.client).publish({
    id: order.id, version: order.version, status: order.status,
    userId: order.userId, expiresAt: order.expiresAt.toISOString(),
    ticket: { id: ticket.id, price: ticket.price },
  });

  res.status(201).send(order);
});`
};

// ⑤ Expiration 服务 —— Bull 延时 → expiration:complete（来源：20 Bull / Delaying Job）
window.CODE_DATA_BUILDLAB.expiration = {
    lang: 'typescript',
    code: `// expiration 服务 · 用 Bull(Redis) 延时队列实现「到点过期」（来源：20）
import Queue from 'bull';

interface Payload { orderId: string; }

// 创建队列，连到 Redis
const expirationQueue = new Queue('order:expiration', {
  redis: { host: process.env.REDIS_HOST },
});

// 处理器：延时结束后被调用，发布 expiration:complete
expirationQueue.process(async (job) => {
  await new ExpirationCompletePublisher(natsWrapper.client).publish({
    orderId: job.data.orderId,
  });
});

// OrderCreated 监听器：收到订单 → 算 delay → 入队（带 delay）
export class OrderCreatedListener extends Listener {
  subject = Subjects.OrderCreated;
  queueGroupName = 'expiration-service';

  async onMessage(data, msg) {
    // 还要等多久 = 过期时刻 - 现在
    const delay = new Date(data.expiresAt).getTime() - Date.now();

    await expirationQueue.add(
      { orderId: data.id },
      { delay }                       // Bull 持有任务到点才出队处理
    );
    msg.ack();
  }
}`
};

// ⑥ Payments 服务 —— Stripe 扣款 → payment:created → 订单 Complete（来源：21）
window.CODE_DATA_BUILDLAB.payments = {
    lang: 'typescript',
    code: `// payments 服务 · 三道闸门校验 + Stripe 扣款 + 发 payment:created（来源：21）
import { stripe } from '../stripe';

router.post('/api/payments', requireAuth, [
  body('token').not().isEmpty(),
  body('orderId').not().isEmpty(),
], validateRequest, async (req, res) => {
  const { token, orderId } = req.body;

  // 闸门①：订单存在？（本地副本，监听 order 事件维护）
  const order = await Order.findById(orderId);
  if (!order) throw new NotFoundError();

  // 闸门②：是本人的订单？（防替他人付款）
  if (order.userId !== req.currentUser!.id) throw new NotAuthorizedError();

  // 闸门③：订单未被取消？
  if (order.status === OrderStatus.Cancelled) {
    throw new BadRequestError('Cannot pay for a cancelled order');
  }

  // 三关全过 → 用一次性 token 向 Stripe 扣款（卡号不经过本服务器）
  const charge = await stripe.charges.create({
    currency: 'usd',
    amount: order.price * 100,        // Stripe 以「分」为单位
    source: token,
  });

  const payment = Payment.build({ orderId, stripeId: charge.id });
  await payment.save();

  // 发 payment:created → orders 监听后把订单置 Complete（终态，不再被过期取消）
  await new PaymentCreatedPublisher(natsWrapper.client).publish({
    id: payment.id, orderId: payment.orderId, stripeId: payment.stripeId,
  });

  res.status(201).send({ id: payment.id });
});`
};

// ⑦ K8s 部署 —— Deployment + Service + Ingress + Skaffold（来源：04-05 K8s/Ingress/Skaffold）
window.CODE_DATA_BUILDLAB.k8s = {
    lang: 'yaml',
    code: `# 每个服务一套 Deployment + ClusterIP Service（来源：04/05）
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-depl
spec:
  replicas: 1
  selector:
    matchLabels:
      app: orders
  template:
    metadata:
      labels:
        app: orders
    spec:
      containers:
        - name: orders
          image: stephengrider/orders        # 来自镜像仓库
          env:
            - name: JWT_KEY                    # 从 K8s Secret 注入
              valueFrom:
                secretKeyRef:
                  name: jwt-secret
                  key: JWT_KEY
---
apiVersion: v1
kind: Service
metadata:
  name: orders-srv
spec:
  selector:
    app: orders
  ports:
    - name: orders
      port: 3000
# Ingress-Nginx 按 path 路由：/api/orders 到 orders-srv:3000
# 本地用 Skaffold 监听文件变更，自动重建并同步进集群`
};

// ⑧ CI/CD 上线 —— GitHub Actions + 滚动部署 + 域名（来源：23 CI/CD / Deployment / Domain）
window.CODE_DATA_BUILDLAB.cicd = {
    lang: 'yaml',
    code: `# .github/workflows/deploy-orders.yml —— 合并 master 触发部署（来源：23）
name: deploy-orders
on:
  push:
    branches: [main]
    paths: ['orders/**']          # 只在 orders 目录变更时触发（选择性）

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      # 构建并推送新镜像到镜像仓库
      - run: cd orders && docker build -t stephengrider/orders .
      - run: docker login -u $DOCKER_USER -p $DOCKER_PASS
      - run: docker push stephengrider/orders
      # 连上托管集群，滚动重启对应 Deployment 拉取新镜像
      - uses: digitalocean/action-doctl@v2
        with:
          token: secrets.DIGITALOCEAN_ACCESS_TOKEN
      - run: doctl kubernetes cluster kubeconfig save ticketing
      - run: kubectl rollout restart deployment orders-depl
# 上线最后一跳：买域名 -> DNS 指向集群 LoadBalancer -> Ingress 配真实 host
# PR 触发测试红绿门禁，合并 main 自动滚动部署，prod 与 dev 用不同 manifest`
};
