/**
 * 模块七 · 跨服务复用与票务服务 (shared) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.shared[知识点key]
 * key 必须与 data.js 中 shared.topics 的键完全一致：
 *   code-sharing-npm / ticketing-service / ticket-model-permission /
 *   nats-listener-class / subjects-events-interface / publisher-singleton
 *
 * 内容忠实取材自 Stephen Grider「微服务实战」课字幕：
 *   12/001 Shared Logic Between Services / 12/004 Publishing NPM Modules /
 *   13/006 Test-First Approach / 13/015 Defining the Ticket Model /
 *   13/024 Permission Checking / 15/002 The Listener Abstract Class /
 *   15/006 Subjects Enum / 15/012 Custom Publisher
 * 均为课程公开讲解的 common 模块 / 抽象类 / 枚举 / 接口写法，未编造、未照抄未公开源码。
 *
 * 逐行渲染，行号从 1 开始，供 simulators-7-shared.js 用 codeHL(n) 点亮对应行。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.shared = {
    // 001 共享代码与私有 NPM 模块（来源：12/001 Shared Logic / 12/004 Publishing NPM）
    'code-sharing-npm': `// 共享代码与私有 NPM 模块（来源：12/001 Shared Logic / 12/004 Publishing NPM Modules）
// 痛点：auth 服务里写好的「自定义错误类 + 中间件 + 请求校验」
//       在 tickets、orders 等服务里又要照抄一遍 —— 复制粘贴 = 多处维护、易漂移

// ── 解法：抽出一个 common 包，发布到私有 NPM organization，各服务装依赖 ──

// 1) common 包的 package.json：name 用 @组织名/包名 的 scoped 格式
{
  "name": "@srg-tickets/common",   // @组织名/包名 → 发布进该 organization
  "version": "1.0.0",              // 发布包后 name 与 version 变得至关重要
  "main": "./build/index.js",      // 入口：编译后的 JS
  "types": "./build/index.d.ts"    // 类型声明：让使用方获得 TS 类型提示
}

// 2) common/src/index.ts：统一出口，把要共享的东西集中 re-export
export * from './errors/not-authorized-error';   // 自定义错误类
export * from './errors/request-validation-error';
export * from './middlewares/error-handler';     // 错误处理中间件
export * from './middlewares/require-auth';       // 鉴权中间件
export * from './middlewares/current-user';
export * from './events/subjects';                // 事件主题枚举（后续）

// 3) 发布流程（必须先提交到 git，NPM 才允许 publish）
//    $ git init && git add . && git commit -m "initial"
//    $ npm publish --access public   // 不加 public 会当私有包（要付费）

// 4) 任意服务安装并使用（单一来源，改一处全局受益）
//    $ npm install @srg-tickets/common
import { requireAuth, NotAuthorizedError } from '@srg-tickets/common';
// auth / tickets / orders 都装同一个包：错误格式、鉴权逻辑全集群一致`,

    // 002 Tickets 服务与测试先行（来源：13/006 Test-First Approach）
    'ticketing-service': `// Tickets 服务 · 测试先行（来源：13/006 Test-First Approach）
// 复用 common 包搭好骨架后，先写路由测试，再补实现（TDD）

// 服务复用 common：app.ts 直接装上共享中间件
import express from 'express';
import { errorHandler, currentUser } from '@srg-tickets/common';
const app = express();
app.use(currentUser);       // 来自 common：解析 JWT 挂 req.currentUser
app.use(errorHandler);      // 来自 common：统一错误响应结构

// ── 测试先行：先为 4 个路由各写 it 块，再让它们逐个变绿 ──
// src/routes/__test__/new.test.ts —— create 路由的测试
import request from 'supertest';

it('监听 /api/tickets 的 POST 请求（路由存在）', async () => {
  const res = await request(app).post('/api/tickets').send({});
  expect(res.status).not.toEqual(404);          // 不应是 404
});

it('未登录访问被拒绝', async () => {
  await request(app).post('/api/tickets').send({}).expect(401);
});

it('登录后非法 title / price 返回 400', async () => {
  await request(app).post('/api/tickets')
    .set('Cookie', global.signin())             // 注入伪造登录态
    .send({ title: '', price: 10 }).expect(400);
});

it('合法输入成功创建 ticket（201）', async () => {
  await request(app).post('/api/tickets')
    .set('Cookie', global.signin())
    .send({ title: 'concert', price: 20 }).expect(201);
});

// index(GET /) / show(GET /:id) / update(PUT /:id) 同样先写测试再实现
// 先跑 npm run test：全红 → 写实现 → 逐个变绿，最后全绿才算完成`,

    // 003 Ticket 模型与权限校验（来源：13/015 Ticket Model / 13/024 Permission Checking）
    'ticket-model-permission': `// Ticket 模型 + 归属权限校验（来源：13/015 Ticket Model / 13/024 Permission Checking）
import mongoose from 'mongoose';

// 三个接口：构建属性 / 文档属性 / 模型属性（Mongoose + TS 协作三件套）
interface TicketAttrs { title: string; price: number; userId: string; }
interface TicketDoc extends mongoose.Document {
  title: string; price: number; userId: string;
}
interface TicketModel extends mongoose.Model<TicketDoc> {
  build(attrs: TicketAttrs): TicketDoc;     // 自定义 build，获得类型安全
}

const ticketSchema = new mongoose.Schema({
  title: { type: String, required: true },  // 大写 String = JS 构造器(给 Mongoose)
  price: { type: Number, required: true },
  userId: { type: String, required: true }  // 记录这张票属于哪个用户
});

// build 静态方法：创建 ticket 的唯一入口，TS 校验 attrs 形状
ticketSchema.statics.build = (attrs: TicketAttrs) => new Ticket(attrs);
const Ticket = mongoose.model<TicketDoc, TicketModel>('Ticket', ticketSchema);

// ── 更新路由：先 requireAuth，再校验归属（只能改自己的票）──
router.put('/api/tickets/:id', requireAuth, async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) throw new NotFoundError();

  // 关键：票上的 userId 必须等于当前登录用户 id，否则 401 越权
  if (ticket.userId !== req.currentUser!.id) {
    throw new NotAuthorizedError();           // → 序列化成 401 响应
  }

  ticket.set({ title: req.body.title, price: req.body.price });
  await ticket.save();
  res.send(ticket);
});
// 测试验证：用「另一个随机用户」的 cookie 去改 → 必须拿到 401`,

    // 004 NATS Listener 抽象类（来源：15/002 The Listener Abstract Class）
    'nats-listener-class': `// abstract Listener 基类（来源：15/002 The Listener Abstract Class）
// 思路：每个监听器的 ack 模式、durable、手动确认都一样 →
//       沉淀进抽象基类；子类只需填 subject / queueGroupName / onMessage 三处
import { Message, Stan } from 'node-nats-streaming';

abstract class Listener {
  abstract subject: string;          // ← 子类必填①：监听哪个频道
  abstract queueGroupName: string;   // ← 子类必填②：所属 queue group
  abstract onMessage(data: any, msg: Message): void;  // ← 子类必填③：收到后做什么

  private client: Stan;              // 已连接好的 NATS 客户端（构造时传入）
  protected ackWait = 5 * 1000;      // ack 超时 5s（默认 30s），子类可覆盖

  constructor(client: Stan) { this.client = client; }

  // 固定的订阅选项：基类统一封装，子类不用再写
  subscriptionOptions() {
    return this.client
      .subscriptionOptions()
      .setDeliverAllAvailable()       // 首次订阅收取该频道全部历史事件
      .setManualAckMode(true)         // 手动 ack：处理成功才确认
      .setAckWait(this.ackWait)
      .setDurableName(this.queueGroupName);  // durable 复用 queue group 名
  }

  // 模板方法 listen()：固定流程，调用子类填的 subject / onMessage
  listen() {
    const subscription = this.client.subscribe(
      this.subject,                   // 用子类的 subject
      this.queueGroupName,            // 用子类的 queue group
      this.subscriptionOptions()
    );
    subscription.on('message', (msg: Message) => {
      console.log(\`Message received: \${this.subject} / \${this.queueGroupName}\`);
      const parsedData = this.parseMessage(msg);  // 基类统一解析
      this.onMessage(parsedData, msg);            // 交给子类处理
    });
  }

  parseMessage(msg: Message) {
    const data = msg.getData();       // string 或 Buffer 都兼容
    return typeof data === 'string'
      ? JSON.parse(data)
      : JSON.parse(data.toString('utf8'));
  }
}

// 子类只填三处即可得到一个完整监听器：
class TicketCreatedListener extends Listener {
  subject = 'ticket:created';
  queueGroupName = 'orders-service';
  onMessage(data: any, msg: Message) { console.log(data); msg.ack(); }
}`,

    // 005 Subjects 枚举与事件接口（来源：15/006 Subjects Enum）
    'subjects-events-interface': `// Subjects 枚举 + 事件接口（来源：15/006 Subjects Enum）
// 目标：用类型系统让「发错主题名 / 写错 data 形状」在编译期就报错

// 1) events/subjects.ts：枚举统一所有主题字符串，杜绝拼写错误
export enum Subjects {
  TicketCreated = 'ticket:created',   // 左边是程序里引用的名字
  TicketUpdated = 'ticket:updated',   // 右边是 NATS 真正用的频道字符串
  OrderCreated = 'order:created',
  OrderUpdated = 'order:updated'
}

// 2) 每个事件定义一个接口：声明它的 subject 与 data 形状（强绑定）
export interface TicketCreatedEvent {
  subject: Subjects.TicketCreated;    // 主题被锁死为枚举的某一个成员
  data: {                             // data 形状也被锁死
    id: string;
    title: string;
    price: number;
  };
}

// 3) 基类用泛型 T 绑定 subject 与 data，编译期保证收发一致
interface Event {
  subject: Subjects;                  // 任意事件的 subject 必属于枚举
  data: any;
}

abstract class Listener<T extends Event> {
  abstract subject: T['subject'];     // 子类的 subject 只能是 T 约定的那个
  abstract onMessage(data: T['data'], msg: Message): void;  // data 形状受 T 约束
}

// 子类绑定具体事件类型 → 填错主题或 data 字段，TS 立刻报错：
class TicketCreatedListener extends Listener<TicketCreatedEvent> {
  subject = Subjects.TicketCreated;   // ✓ 必须是 TicketCreated，写别的报错
  onMessage(data: TicketCreatedEvent['data']) {
    console.log(data.title, data.price);  // ✓ data 字段有类型提示
    // data.name → ✗ 编译错误：TicketCreated 的 data 没有 name 字段
  }
}`,

    // 006 Publisher 抽象类与 NATS 单例（来源：15/012 Custom Publisher）
    'publisher-singleton': `// Publisher 抽象类 + NATS 客户端单例（来源：15/012 Custom Publisher）
// 与 Listener 对称：抽象基类统一封装 publish，子类只填 subject

abstract class Publisher<T extends Event> {
  abstract subject: T['subject'];     // ← 子类必填：发布到哪个主题
  private client: Stan;
  constructor(client: Stan) { this.client = client; }

  // 对称封装的 publish：data 形状受泛型 T 约束，发错结构编译期报错
  publish(data: T['data']): Promise<void> {
    return new Promise((resolve, reject) => {
      this.client.publish(this.subject, JSON.stringify(data), (err) => {
        if (err) return reject(err);
        console.log('Event published to subject', this.subject);
        resolve();
      });
    });
  }
}

// 子类只填 subject：
class TicketCreatedPublisher extends Publisher<TicketCreatedEvent> {
  subject = Subjects.TicketCreated;   // publish 已由基类提供，无需重写
}

// ── NATS 客户端单例：跨文件共享同一条连接 ──
// nats-wrapper.ts：用单例避免每个文件各自连接，测试时可整体 mock
class NatsWrapper {
  private _client?: Stan;

  get client() {                      // 取连接前必须已 connect，否则报错
    if (!this._client) throw new Error('Cannot access NATS client before connecting');
    return this._client;
  }

  connect(clusterId: string, clientId: string, url: string) {
    this._client = nats.connect(clusterId, clientId, { url });
    return new Promise<void>((resolve, reject) => {
      this.client.on('connect', () => resolve());
      this.client.on('error', (err) => reject(err));
    });
  }
}

export const natsWrapper = new NatsWrapper();   // 整个服务共享这一个实例

// 用法：index.ts 里 connect 一次，其它文件直接 natsWrapper.client 复用
new TicketCreatedPublisher(natsWrapper.client).publish({
  id: '123', title: 'concert', price: 20
});
// 测试中：jest.mock('../nats-wrapper') 整体替换，断言 publish 被调用`,
};
