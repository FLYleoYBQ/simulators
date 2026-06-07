/**
 * 模块六 · 测试体系 (testing) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.testing[知识点key]
 * key 必须与 data.js 中 testing.topics 的键完全一致：
 *   testing-architecture / app-refactor / test-environment /
 *   request-validation-test / auth-test-helper
 *
 * 内容忠实取材自课程英文字幕（10 模块），用真实 Jest / supertest /
 * mongodb-memory-server 代码呈现，不编造、不照抄未公开源码。
 * 逐行渲染，行号从 1 开始，供 simulators-6-testing.js 用 codeHL(n) 点亮对应行。
 * 素材来源：
 *   10/001 Scope of Testing      / 10/003 Testing Architecture /
 *   10/004 Index to App Refactor / 10/008 Test Environment Setup /
 *   10/011 Testing Invalid Input / 10/019 Easy Auth Solution /
 *   10/021 Auth Helper Function
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.testing = {
    // 001 测试目标与架构（来源：001 Scope of Testing / 003 Testing Architecture）
    'testing-architecture': `// 测试目标与架构（来源：001 Scope of Testing / 003 Testing Architecture）
// 微服务测试的核心问题：每个测试的「范围(scope)」该划多大？

// ── 测试范围的四个层级（由小到大）──
// ① 单段代码隔离测试      例：单独测 requireAuth 中间件（传统单元测试）
// ② 多段代码协作测试      例：请求穿过若干中间件再到路由处理器
// ③ 多组件协作测试        例：本服务与 MongoDB / event bus 如何交互
// ④ 多服务协作测试(E2E)   例：同时起 orders + tickets，一个发事件另一个收

// ⚠️ 第④层端到端太复杂：要起测试用 K8s 集群、发请求、断言结果，脆弱又慢
//    → 本课程不写跨服务 E2E，只在「服务内」隔离测试

// ✅ 聚焦目标①：向本服务发请求，断言响应 / 断言写入 MongoDB 的数据
//    暂不测 模型 与 事件 emit/receive（后续模块再补）

// ── 测试工具栈（全部在内存里快速跑）──
// package.json:
//   "scripts": { "test": "jest --watchAll --no-cache" }
const libs = {
  jest: 'Jest 测试运行器：执行测试、断言、watch 模式',
  supertest: 'supertest：向 Express app 发「假请求」，无需真实网络',
  'mongodb-memory-server': '内存版 MongoDB：测试用，无需本机安装 Mongo'
};
// 一次测试流程：起内存 Mongo → 起 Express app → supertest 发请求 → 断言
module.exports = libs;`,

    // 002 app 与 index 分离重构（来源：003 Testing Architecture / 004 Index to App Refactor）
    'app-refactor': `// app 与 index 分离重构（来源：003 Testing Architecture / 004 Index to App Refactor）
// 问题：supertest 需要拿到 express app 变量；但 app 与「启动监听」混在一起没法测

// ❌ 重构前 index.ts：创建 app + 中间件 + 立刻 listen(3000) 全混在一起
//    app.listen(3000) 写死端口 → 多个服务同机跑测试会端口冲突

// ✅ app.ts —— 只「配置」app，绝不 listen，导出纯 app
import express from 'express';
import 'express-async-errors';
import { json } from 'body-parser';
import { currentUserRouter } from './routes/current-user';
import { signupRouter } from './routes/signup';
import { errorHandler } from './middlewares/error-handler';

const app = express();
app.use(json());
app.use(currentUserRouter);
app.use(signupRouter);
app.use(errorHandler);

export { app };               // 命名导出：必须带花括号，不能直接 export app

// ✅ index.ts —— 只负责「启动」：连接 Mongo + 真正 listen
import mongoose from 'mongoose';
import { app } from './app';

const start = async () => {
  await mongoose.connect('mongodb://auth-mongo-srv:27017/auth');
  app.listen(3000, () => console.log('Listening on 3000!'));   // 仅生产/开发
};
start();

// 测试文件只 import { app } 交给 supertest；app 未监听时 supertest 会自动
// 在「临时端口(ephemeral port)」上监听 → 多服务可在同机并行跑测试不冲突`,

    // 003 Jest + 内存 MongoDB 环境（来源：008 Test Environment Setup）
    'test-environment': `// Jest + 内存 MongoDB 环境（来源：008 Test Environment Setup）
// package.json 里给 Jest 的配置：
//   "jest": {
//     "preset": "ts-jest",          // 让 Jest 看懂 TypeScript
//     "testEnvironment": "node",
//     "setupFilesAfterEnv": ["./src/test/setup.ts"]   // 启动后先跑此文件
//   }

// src/test/setup.ts —— 测试环境的生命周期钩子
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { app } from '../app';

let mongo: any;                  // 提到外层，afterAll 才能访问到

// beforeAll：所有测试开始前，起一份内存 Mongo 并让 Mongoose 连上
beforeAll(async () => {
  mongo = new MongoMemoryServer();
  const mongoUri = await mongo.getUri();
  await mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
});

// beforeEach：每个测试前清空所有集合 → 测试间互不污染，各自从干净状态开始
beforeEach(async () => {
  const collections = await mongoose.connection.db.collections();
  for (let collection of collections) {
    await collection.deleteMany({});
  }
});

// afterAll：所有测试跑完，停掉内存 Mongo 并断开 Mongoose
afterAll(async () => {
  await mongo.stop();
  await mongoose.connection.close();
});`,

    // 004 请求校验测试（来源：011 Testing Invalid Input）
    'request-validation-test': `// 请求校验测试（来源：011 Testing Invalid Input）
// 用 supertest 向 /api/users/signup 发各种输入，断言状态码
import request from 'supertest';
import { app } from '../../app';

it('returns a 201 on successful signup', async () => {
  return request(app)
    .post('/api/users/signup')
    .send({ email: 'test@test.com', password: 'password' })
    .expect(201);                          // 合法输入 → 201 Created
});

it('returns a 400 with an invalid email', async () => {
  return request(app)
    .post('/api/users/signup')
    .send({ email: 'not-an-email', password: 'password' })
    .expect(400);                          // express-validator 拦下非法邮箱
});

it('returns a 400 with an invalid password', async () => {
  return request(app)
    .post('/api/users/signup')
    .send({ email: 'test@test.com', password: 'p' })  // 长度 <4 不合法
    .expect(400);
});

it('returns a 400 with missing email and password', async () => {
  // 一个测试里发两条请求：用 await 串起来
  await request(app)
    .post('/api/users/signup')
    .send({ email: 'test@test.com' })      // 缺 password
    .expect(400);
  await request(app)
    .post('/api/users/signup')
    .send({ password: 'password' })        // 缺 email
    .expect(400);
});`,

    // 005 认证 Helper 与 Cookie 难题（来源：019 Easy Auth Solution / 021 Auth Helper Function）
    'auth-test-helper': `// 认证 Helper 与 Cookie 难题（来源：019 Easy Auth Solution / 021 Auth Helper Function）
// 难题：受保护路由测试需「已登录态」；每个测试都手写登录太啰嗦

// ── 笨办法（019）：测试里手动抓 cookie 再注入下一个请求 ──
// const signupResponse = await request(app)
//   .post('/api/users/signup').send({ email, password }).expect(201);
// const cookie = signupResponse.get('Set-Cookie');   // 抓认证 cookie
// await request(app).get('/api/users/currentuser')
//   .set('Cookie', cookie).expect(200);              // 注入 cookie 伪造登录态

// ── 好办法（021）：把登录封装成全局 helper，放进 setup.ts ──
import request from 'supertest';
import { app } from '../app';

// 告诉 TypeScript：global 上有个 signin 方法
declare global {
  namespace NodeJS {
    interface Global {
      signin(): Promise<string[]>;        // 解析出 cookie（字符串数组）
    }
  }
}

global.signin = async () => {
  const email = 'test@test.com';
  const password = 'password';
  const response = await request(app)
    .post('/api/users/signup')
    .send({ email, password })
    .expect(201);
  const cookie = response.get('Set-Cookie');   // 拿到注册返回的 Set-Cookie
  return cookie;                                // 返回给各测试注入
};

// 任何需要登录态的测试，一行搞定：
//   const cookie = await global.signin();
//   await request(app).post('/api/tickets').set('Cookie', cookie).send({...});`,
};
