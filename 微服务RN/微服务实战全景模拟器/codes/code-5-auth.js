/**
 * 模块五 · 票务架构与 Auth 服务 (auth) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.auth[知识点key]
 * key 必须与 data.js 中 auth.topics 的键完全一致：
 *   ticketing-overview / resource-service-design / auth-service-setup /
 *   error-handling-middleware / mongoose-user-model / password-hashing /
 *   jwt-cookie-session / k8s-secrets / current-user-middleware
 *
 * 内容忠实取材自课程英文字幕（05 / 07 / 08 / 09 模块），用真实
 * TypeScript / Express / Mongoose / K8s 代码与架构清单呈现，不编造。
 * 逐行渲染，行号从 1 开始，供 simulators-5-auth.js 用 codeHL(n) 点亮对应行。
 * 素材来源：
 *   05/001 Big Ticket Items / 05/003 Resource Types /
 *   05/005 Events and Architecture Design /
 *   07/009 Building an Error Handling Middleware /
 *   08/004 Getting TypeScript and Mongoose to Cooperate /
 *   08/014 Adding Password Hashing /
 *   09/005 Reminder on Cookies vs JWT's /
 *   09/012 Securely Storing Secrets with Kubernetes /
 *   09/024 Creating a Current User Middleware
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.auth = {
    // 001 票务系统架构总览（来源：05/005 Events and Architecture Design）
    'ticketing-overview': `# ticketing 票务大项目 —— 服务全景（来源：005 Architecture Design）
# 仿 StubHub：用户挂售门票，他人下单购买，到点支付，超时自动取消

## 前端
Next.js 客户端          # 服务端渲染 (SSR) React，浏览器里展示内容

## 五个后端服务（都是 Express + node，各带独立 MongoDB）
auth        服务  ──  独立 MongoDB   # 用户注册/登录/当前用户
tickets     服务  ──  独立 MongoDB   # 挂售的门票
orders      服务  ──  独立 MongoDB   # 购买意图（下单）
expiration  服务  ──  Redis          # 订单超时计时（唯一用 Redis）
payments    服务  ──  独立 MongoDB   # Stripe 收款

## 铁律：每个服务独占自己的数据库，互不直接访问对方的库
#   服务之间只通过「事件」协作，不做同步直连

## 事件总线：NATS Streaming Server（不再自己手写）
#   各服务把事件发给 NATS，NATS 再把事件回声给所有其它服务
#   注意：此 NATS ≠ 网络里的 NAT(地址转换)，只是重名

## common 共享库
#   抽出错误类 / 中间件 / 事件定义，发布成 NPM 模块给各服务复用`,

    // 002 Resource 与 Service 设计（来源：05/003 Resource Types + 005 Events）
    'resource-service-design': `# 架构设计核心产物：资源清单 + 事件清单（来源：003 / 005）

## 第一步：列出资源类型（每种资源决定一个服务边界）
User    { email, password }                       # 用户
Ticket  { title, price, userId, orderId }          # 一张待买卖的门票
Order   { userId, status, ticketId, expiresAt }    # 购买意图（含过期时间）
Charge  { orderId, status, amount,                 # 一次扣款
          stripeId, stripeRefundId }

## 第二步：为每个服务规划「发哪些 / 听哪些」事件
# auth 服务
#   发：UserCreated / UserUpdated
# tickets 服务
#   发：TicketCreated / TicketUpdated
#   听：OrderCreated（锁票）/ OrderCancelled（解锁）
# orders 服务
#   发：OrderCreated / OrderCancelled
#   听：TicketCreated / TicketUpdated（本地存票副本）
#       ExpirationComplete（到点取消）
# expiration 服务
#   发：ExpirationComplete
#   听：OrderCreated（安排到点取消）

## 设计要点（字幕反复强调）
#   事件清单是架构核心：先想清谁发谁听，再写代码
#   每个事件的属性名 / 类型必须钉死，避免一个服务发 username
#   另一个服务却读 name 造成的拼写错（后续用 TS 接口约束）`,

    // 003 Auth 服务与 K8s 接入（来源：05/005 + K8s 模块）
    'auth-service-setup': `// Auth 服务：Express + TypeScript 搭建（来源：架构设计 + K8s 接入）
import express from 'express';
import { json } from 'body-parser';

const app = express();
app.use(json());                 // 解析 JSON 请求体

app.get('/api/users/currentuser', (req, res) => {
  res.send('Auth service is up');
});

app.listen(3000, () => {
  console.log('Auth listening on 3000');
});
// ─────────────────────────────────────────────
// K8s 清单①：Deployment 跑容器（声明期望副本）
//   apiVersion: apps/v1   kind: Deployment
//   spec.template.spec.containers: [{ image: user/auth }]
// ─────────────────────────────────────────────
// K8s 清单②：ClusterIP Service 给 Pod 稳定的集群内入口
//   kind: Service   spec.type: ClusterIP
//   selector: app=auth   ports: 3000
// ─────────────────────────────────────────────
// K8s 清单③：Ingress 按 path 把外部流量路由进来
//   path: /api/users/?(.*)  ->  service: auth-srv:3000
//   于是浏览器访问 /api/users 就打到 Auth 服务
// ─────────────────────────────────────────────
// Skaffold：监听源码变化 -> 自动同步进 Pod / 重建，本地开发循环`,

    // 004 统一错误处理中间件（来源：07/009 Building an Error Handling Middleware）
    'error-handling-middleware': `// 统一错误处理（来源：009 Building an Error Handling Middleware）
// 目标：所有错误都返回同一种结构，前端不必应付 30 种格式

// ① 抽象错误基类：约定 statusCode 与 serializeErrors()
export abstract class CustomError extends Error {
  abstract statusCode: number;
  constructor(message: string) {
    super(message);
    Object.setPrototypeOf(this, CustomError.prototype);
  }
  // 子类各自把内部错误转成统一形状
  abstract serializeErrors(): { message: string; field?: string }[];
}

// ② 具体错误：请求校验失败 -> 400
export class RequestValidationError extends CustomError {
  statusCode = 400;
  constructor(private errors: ValidationError[]) {
    super('Invalid request parameters');
    Object.setPrototypeOf(this, RequestValidationError.prototype);
  }
  serializeErrors() {
    return this.errors.map((e) => ({ message: e.msg, field: e.param }));
  }
}

// ③ 错误处理中间件：必须是「四参数」函数 (err, req, res, next)
import { Request, Response, NextFunction } from 'express';
export const errorHandler = (
  err: Error, req: Request, res: Response, next: NextFunction
) => {
  if (err instanceof CustomError) {
    // 自定义错误：用它的状态码 + 序列化结果
    return res.status(err.statusCode).send({ errors: err.serializeErrors() });
  }
  // 兜底：未知错误也包成同一结构
  res.status(400).send({ errors: [{ message: 'Something went wrong' }] });
};

// ④ 接到所有路由之后（index.ts）
//    app.use(errorHandler);
// 路由里只要 throw new RequestValidationError(...)
// Express 会自动把它丢给 errorHandler，前端永远拿到 { errors: [...] }`,

    // 005 Mongoose 模型与 TS 集成（来源：08/004 Getting TypeScript and Mongoose to Cooperate）
    'mongoose-user-model': `// Mongoose + TypeScript 协作（来源：004 Getting TS and Mongoose to Cooperate）
import mongoose from 'mongoose';

// 难点①：new User({...}) 时 TS 不知道该传什么属性（写错 hard 也不报错）
// 难点②：存进库后文档会多出 createdAt 等属性，与传入的属性不一致
// 解法：用三个接口分别描述「构建/文档/模型」三套属性

// 接口① 构建属性：创建一个 User 需要传入的字段
interface UserAttrs {
  email: string;
  password: string;
}

// 接口② 文档属性：一个 User 文档实例真正拥有的属性（可能更多）
interface UserDoc extends mongoose.Document {
  email: string;
  password: string;
}

// 接口③ 模型属性：给 Model 加一个类型安全的 build 静态方法
interface UserModel extends mongoose.Model<UserDoc> {
  build(attrs: UserAttrs): UserDoc;
}

const userSchema = new mongoose.Schema({
  email: { type: String, required: true },
  password: { type: String, required: true },
});

// 把 build 挂到 statics：只接受 UserAttrs，编译期就拦住拼写错
userSchema.statics.build = (attrs: UserAttrs) => {
  return new User(attrs);
};

// 用三个接口做泛型参数，得到完全类型安全的 Model
const User = mongoose.model<UserDoc, UserModel>('User', userSchema);

// 今后一律用 User.build(...) 而不是 new User(...)
//   User.build({ email: 'a@b.com', password: 'pw' });  // ✓ 类型检查
//   User.build({ email: 'a@b.com', hard: 'pw' });       // ✗ 编译报错
export { User };`,

    // 006 密码哈希与 Pre-Save 钩子（来源：08/014 Adding Password Hashing）
    'password-hashing': `// 密码哈希：绝不存明文（来源：014 Adding Password Hashing）
import { scrypt, randomBytes } from 'crypto';
import { promisify } from 'util';

// scrypt 是回调式，promisify 成 Promise 以便 async/await
const scryptAsync = promisify(scrypt);

export class Password {
  // 加盐哈希：返回 "哈希.盐" 拼接的字符串
  static async toHash(password: string) {
    const salt = randomBytes(8).toString('hex');        // 随机盐
    const buf = (await scryptAsync(password, salt, 64)) as Buffer;
    return \`\${buf.toString('hex')}.\${salt}\`;           // 哈希.盐
  }

  // 登录比对：用存储时的同一个盐重新哈希再比，不是解密
  static async compare(storedPassword: string, suppliedPassword: string) {
    const [hashedPassword, salt] = storedPassword.split('.');
    const buf = (await scryptAsync(suppliedPassword, salt, 64)) as Buffer;
    return buf.toString('hex') === hashedPassword;       // 相等才放行
  }
}

// pre('save') 钩子：保存前自动哈希密码（注册 / 改密都自动生效）
userSchema.pre('save', async function (done) {
  // 只有密码被改过才重新哈希（避免重复哈希已是哈希的值）
  if (this.isModified('password')) {
    const hashed = await Password.toHash(this.get('password'));
    this.set('password', hashed);
  }
  done();
});

// 登录路由里：取出库里的 "哈希.盐"，与用户输入比对
//   const ok = await Password.compare(user.password, suppliedPassword);
//   if (!ok) throw new BadRequestError('Invalid credentials');`,

    // 007 JWT 与 Cookie 会话（来源：09/005 Reminder on Cookies vs JWT's）
    'jwt-cookie-session': `// JWT 与 Cookie 会话（来源：005 Reminder on Cookies vs JWT's）
// 关键认知：Cookie 与 JWT 不是一回事，别画等号！
//   Cookie = 传输机制（浏览器自动存、自动随同源请求带上，可装任意数据）
//   JWT    = 认证载荷（自包含用户信息，可被独立解码验证）

// 微服务认证选型：JWT 存进 Cookie
//   - JWT 自包含：用户信息签在令牌里，各服务无需共享会话存储
//   - 各服务用同一签名密钥独立验证，去掉集中式会话瓶颈
//   - 放进 Cookie：浏览器自动携带，配合 Next.js SSR 也能透传

import jwt from 'jsonwebtoken';
import cookieSession from 'cookie-session';

// ① 用 cookie-session 承载（不加密、仅 base64，所以才放可解码的 JWT）
app.use(cookieSession({ signed: false, secure: true }));

// ② 登录/注册成功后：生成 JWT 并塞进 cookie session
const userJwt = jwt.sign(
  { id: user.id, email: user.email },   // payload：自包含用户信息
  process.env.JWT_KEY!                   // 签名密钥（来自 K8s Secret）
);
req.session = { jwt: userJwt };          // 写入 cookie，浏览器自动保存

// ③ 后续请求浏览器自动带上 cookie，任意服务都能独立验证：
//    const payload = jwt.verify(req.session.jwt, process.env.JWT_KEY!);
//    -> 无需调用 auth 服务，本地即可确认「是谁、是否登录」`,

    // 008 K8s Secret 管理密钥（来源：09/012 Securely Storing Secrets with Kubernetes）
    'k8s-secrets': `# K8s Secret 注入密钥（来源：012 Securely Storing Secrets）
# 问题：JWT 签名密钥要给所有服务共享，但绝不能写进代码或镜像

## ① 用命令创建一个 Secret 对象，存键值对
kubectl create secret generic jwt-secret \\
  --from-literal=JWT_KEY=asdf      # 密钥只存在集群里，不进 Git/镜像

## ② Deployment 里把 Secret 以环境变量注入容器
#    spec.template.spec.containers:
#      - name: auth
#        image: user/auth
#        env:
#          - name: JWT_KEY                 # 容器内的环境变量名
#            valueFrom:
#              secretKeyRef:
#                name: jwt-secret          # 引用上面创建的 Secret
#                key: JWT_KEY              # 取其中这个键

## ③ 容器启动后，密钥就在该容器的环境变量里
#    Node 代码只从 process.env 读取，镜像里不留任何痕迹
const key = process.env.JWT_KEY;

## ④ 启动时做一次「防呆」检查：没配 Secret 直接报错退出
if (!process.env.JWT_KEY) {
  throw new Error('JWT_KEY must be defined');   // 提前暴露配置缺失
}
# 这样一处创建、安全注入，所有需要它的服务都能拿到同一个密钥`,

    // 009 当前用户中间件与路由保护（来源：09/024 Creating a Current User Middleware）
    'current-user-middleware': `// 当前用户中间件 + 路由保护（来源：024 Current User Middleware）
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface UserPayload { id: string; email: string; }

// ① 扩展 Express 的 Request 类型：让 req.currentUser 合法
//    （TS 默认不允许往已定义的类型上随意加属性）
declare global {
  namespace Express {
    interface Request {
      currentUser?: UserPayload;
    }
  }
}

// ② currentUser 中间件：解析 cookie 里的 JWT，挂到 req.currentUser
//    解不出也不报错，只是「没登录」，交给下一个中间件判定
export const currentUser = (req: Request, res: Response, next: NextFunction) => {
  // 没有 session 或没有 jwt -> 直接放行（视为未登录）
  if (!req.session?.jwt) {
    return next();
  }
  try {
    const payload = jwt.verify(
      req.session.jwt,
      process.env.JWT_KEY!
    ) as UserPayload;
    req.currentUser = payload;        // 验证通过：挂上当前用户
  } catch (err) {
    // 解码失败也不抛错，继续当作未登录
  }
  next();                             // 无论成败都进入下一个中间件
};

// ③ requireAuth 中间件：拦截未登录请求
import { NotAuthorizedError } from '../errors/not-authorized-error';
export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!req.currentUser) {
    throw new NotAuthorizedError();   // -> 错误中间件统一序列化为 401
  }
  next();
};

// ④ 受保护路由：两个中间件串联使用
//    app.use(currentUser);
//    router.get('/api/orders', requireAuth, (req, res) => { ... });`,
};
