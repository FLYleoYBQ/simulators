/**
 * 模块十三 · 全栈应用开发完整体验 —— 参考代码（JavaScript）
 *
 * 结构：window.CODE_DATA.fullstack[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.fullstack.topics 的键一致。
 * 主线：用已学 JS 从零造一个完整的「待办/笔记」全栈应用，
 *       走完 需求 → 前端 → 后端 → 数据库 → 认证 → 部署 全流程。
 * 注意：本文件用模板字面量存代码，内部如出现反引号写成 \`，${} 写成 \${}。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.fullstack = {
    "fullstack-overview": `// 全栈三层架构总览：浏览器（前端）→ 服务器（后端）→ 数据库
// 这是一个待办应用（Todo App）的最小骨架，贯穿整个模块的学习

// ① 前端（浏览器）：负责 UI 与用户交互，通过 fetch 调用后端 API
async function loadTodos() {
  const res = await fetch('/api/todos');   // 向服务器发起 HTTP 请求
  const todos = await res.json();          // 解析 JSON 响应
  renderTodos(todos);                      // 把数据渲染成 DOM 列表
}

// ② 后端（服务器）：接收请求、处理业务逻辑、读写数据库
function handleGetTodos(req, res) {
  const todos = db.query('SELECT * FROM todos'); // 读数据库
  res.json(todos);                               // 以 JSON 返回前端
}

// ③ 数据库：持久化存储，应用重启后数据依然存在
const db = {
  todos: [{ id: 1, text: '学习全栈开发', done: false }],
  query(sql) { return this.todos; }              // 简化的查询
};

// 三层各司其职、单向依赖：
//   前端不直接连数据库，必须经由后端 API（关注点分离）
//   后端是唯一能读写数据库的一方，便于统一做校验与鉴权
loadTodos();`,

    "fullstack-planning": `// 需求规划：从用户故事出发，推导功能清单与数据模型

// ① 用户故事（User Stories）：以「作为…我想…以便…」描述需求
const userStories = [
  '作为用户，我想新增待办，以便记录要做的事',
  '作为用户，我想标记完成，以便区分进度',
  '作为用户，我想删除待办，以便清理列表',
  '作为用户，我想登录，以便在多设备同步我的数据'
];

// ② 功能清单（Features）：把每条故事拆成可实现的功能点
const features = {
  create: 'POST   /api/todos      新增待办',
  read:   'GET    /api/todos      列出待办',
  update: 'PATCH  /api/todos/:id  切换完成状态',
  remove: 'DELETE /api/todos/:id  删除待办',
  auth:   'POST   /api/login      登录获取 token'
};

// ③ 数据模型（Data Model）：定义实体的字段与类型
const todoSchema = {
  id: 'number',        // 主键
  text: 'string',      // 待办内容
  done: 'boolean',     // 是否完成
  userId: 'number',    // 所属用户（外键）
  createdAt: 'string'  // 创建时间
};

console.log('共', userStories.length, '条用户故事，', Object.keys(features).length, '个功能');`,

    "fullstack-structure": `// 项目结构：前后端目录划分 + ES 模块拆分（import / export）

// 目录约定（注释示意）：
//   client/  前端：index.html、app.js、api.js、ui.js
//   server/  后端：server.js、routes.js、db.js
//   shared/  共享：validators.js（前后端都用的校验规则）

// —— client/api.js：封装与后端的通信细节 ——
export async function fetchTodos() {
  const res = await fetch('/api/todos');
  return res.json();
}

// —— client/ui.js：只负责把数据渲染成界面 ——
export function renderTodos(todos, container) {
  container.innerHTML = todos
    .map(function (t) { return '<li>' + t.text + '</li>'; })
    .join('');
}

// —— client/app.js：入口文件，组合各模块 ——
import { fetchTodos } from './api.js';
import { renderTodos } from './ui.js';

const list = document.querySelector('#list');
fetchTodos().then(function (todos) {
  renderTodos(todos, list);   // 拉数据 + 渲染
});
// 每个模块职责单一，便于独立维护与测试`,

    "fullstack-frontend-ui": `// 前端 UI：把待办数据渲染成 DOM 列表
const state = { todos: [] };

// 根据数据生成列表 HTML 并写入容器
function renderTodos(todos) {
  const list = document.querySelector('#todo-list');
  if (todos.length === 0) {
    list.innerHTML = '<li class="empty">暂无待办，先添加一条吧</li>';
    return;
  }
  list.innerHTML = todos.map(function (t) {
    const cls = t.done ? 'done' : '';
    return (
      '<li class="' + cls + '" data-id="' + t.id + '">' +
        '<input type="checkbox" ' + (t.done ? 'checked' : '') + '>' +
        '<span>' + t.text + '</span>' +
        '<button class="del">×</button>' +
      '</li>'
    );
  }).join('');
}

// 初始渲染：先放两条示例数据看看效果
state.todos = [
  { id: 1, text: '搭建前端骨架', done: true },
  { id: 2, text: '渲染待办列表', done: false }
];
renderTodos(state.todos);`,

    "fullstack-state": `// 应用状态：用内存中的数组/对象集中管理「单一数据源」
const state = {
  todos: [],        // 待办列表
  filter: 'all',    // 过滤：all | active | done
  user: null        // 当前登录用户
};

// 所有修改都通过函数进行，便于追踪状态变化
function addTodo(text) {
  const todo = { id: Date.now(), text: text, done: false };
  state.todos.push(todo);     // 修改状态
  return todo;
}

function toggleTodo(id) {
  const t = state.todos.find(function (x) { return x.id === id; });
  if (t) t.done = !t.done;    // 切换完成标记
}

function removeTodo(id) {
  state.todos = state.todos.filter(function (x) { return x.id !== id; });
}

// 派生数据：根据 filter 实时计算要显示的列表（不另存，避免不一致）
function visibleTodos() {
  if (state.filter === 'active') return state.todos.filter(function (t) { return !t.done; });
  if (state.filter === 'done') return state.todos.filter(function (t) { return t.done; });
  return state.todos;
}

addTodo('集中管理状态');
console.log('可见条数：', visibleTodos().length);`,

    "fullstack-events": `// 事件委托：在父容器上监听一次，处理所有子项的交互
const list = document.querySelector('#todo-list');

// 新增表单提交
document.querySelector('#todo-form').addEventListener('submit', function (e) {
  e.preventDefault();                       // 阻止默认的页面刷新
  const input = document.querySelector('#todo-input');
  const text = input.value.trim();
  if (!text) return;
  addTodo(text);                            // 修改状态
  render();                                 // 重新渲染
  input.value = '';
});

// 用一个监听器处理「勾选完成」和「删除」两种操作
list.addEventListener('click', function (e) {
  const li = e.target.closest('li');        // 找到所在的待办项
  if (!li) return;
  const id = Number(li.dataset.id);
  if (e.target.matches('.del')) {           // 点了删除按钮
    removeTodo(id);
  } else if (e.target.matches('input')) {   // 点了复选框
    toggleTodo(id);
  }
  render();
});
// 委托的好处：动态新增的待办项无需重新绑定事件`,

    "fullstack-backend": `// 后端：用 Node 内置 http 模块起服务并做路由分发
const http = require('http');

// 路由分发：根据「方法 + 路径」决定交给哪个处理函数
function router(req, res) {
  const method = req.method;
  const url = req.url;
  if (method === 'GET' && url === '/api/todos') {
    return getTodos(req, res);
  }
  if (method === 'POST' && url === '/api/todos') {
    return createTodo(req, res);
  }
  // 没有匹配到的路由统一返回 404
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }));
}

function getTodos(req, res) {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify([{ id: 1, text: 'hello', done: false }]));
}

const server = http.createServer(router);
server.listen(3000, function () {
  console.log('服务器已启动：http://localhost:3000');
});`,

    "fullstack-rest-api": `// REST API：用 HTTP 方法 + 资源路径表达 CRUD（Express 风格）
const express = require('express');
const app = express();
app.use(express.json());           // 解析 JSON 请求体

let todos = [{ id: 1, text: 'REST', done: false }];

// 读取全部（Read）
app.get('/api/todos', function (req, res) {
  res.json(todos);
});

// 新增（Create）
app.post('/api/todos', function (req, res) {
  const todo = { id: Date.now(), text: req.body.text, done: false };
  todos.push(todo);
  res.status(201).json(todo);      // 201 Created
});

// 更新（Update）：用路径参数 :id 定位资源
app.patch('/api/todos/:id', function (req, res) {
  const t = todos.find(function (x) { return x.id === Number(req.params.id); });
  if (!t) return res.status(404).json({ error: '未找到' });
  t.done = req.body.done;
  res.json(t);
});

// 删除（Delete）
app.delete('/api/todos/:id', function (req, res) {
  todos = todos.filter(function (x) { return x.id !== Number(req.params.id); });
  res.status(204).end();           // 204 No Content
});

app.listen(3000);`,

    "fullstack-fetch": `// 前端用 fetch + async/await 调用后端 API（一次往返）
async function apiRequest(url, options) {
  // 统一封装：自动带上 JSON 头、解析响应、抛出错误
  const res = await fetch(url, Object.assign({
    headers: { 'Content-Type': 'application/json' }
  }, options));
  if (!res.ok) {
    throw new Error('请求失败：' + res.status); // 4xx/5xx 主动报错
  }
  return res.json();
}

// 获取待办列表（GET）
async function getTodos() {
  return apiRequest('/api/todos');
}

// 新增待办（POST，携带 JSON 请求体）
async function createTodo(text) {
  return apiRequest('/api/todos', {
    method: 'POST',
    body: JSON.stringify({ text: text })
  });
}

// 调用方：用 try/catch 处理网络异常
getTodos()
  .then(function (todos) { console.log('拿到', todos.length, '条'); })
  .catch(function (err) { console.error(err.message); });`,

    "fullstack-persistence": `// 数据持久化：后端把数据读写到数据库（这里用 SQLite 风格示意）
const Database = require('better-sqlite3');
const db = new Database('todos.db');

// 建表：应用首次启动时确保表存在
db.exec(\`
  CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    done INTEGER DEFAULT 0,
    userId INTEGER
  )
\`);

// 插入：用「预处理语句 + 参数占位符」防止 SQL 注入
function insertTodo(text, userId) {
  const stmt = db.prepare('INSERT INTO todos (text, userId) VALUES (?, ?)');
  const info = stmt.run(text, userId);
  return info.lastInsertRowid;        // 返回新行主键
}

// 查询：按用户取出其全部待办
function selectTodos(userId) {
  return db.prepare('SELECT * FROM todos WHERE userId = ?').all(userId);
}

// 数据写进磁盘后，进程重启数据依然存在（持久化的意义）
const id = insertTodo('持久化我的待办', 1);
console.log('已写入数据库，新主键 =', id);`,

    "fullstack-crud": `// CRUD 端到端：前端动作 → API → 数据库 → 返回 → 重新渲染
import { apiRequest } from './api.js';

const store = { todos: [] };

// 读：进入页面时加载（Read）
async function load() {
  store.todos = await apiRequest('/api/todos');
  render(store.todos);
}

// 增：提交表单（Create）
async function create(text) {
  const todo = await apiRequest('/api/todos', {
    method: 'POST', body: JSON.stringify({ text: text })
  });
  store.todos.push(todo);   // 后端返回带 id 的对象，加入本地状态
  render(store.todos);
}

// 改：勾选完成（Update）
async function toggle(id, done) {
  await apiRequest('/api/todos/' + id, {
    method: 'PATCH', body: JSON.stringify({ done: done })
  });
  await load();             // 简单起见，改完重新拉取
}

// 删：点击删除（Delete）
async function remove(id) {
  await apiRequest('/api/todos/' + id, { method: 'DELETE' });
  store.todos = store.todos.filter(function (t) { return t.id !== id; });
  render(store.todos);
}`,

    "fullstack-auth": `// 认证：登录 → 签发 token → 后续请求携带 token 鉴权
const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET;     // 密钥从环境变量读取

// ① 登录：校验账号密码，通过后签发一个有时效的 token
app.post('/api/login', function (req, res) {
  const user = findUser(req.body.username);
  if (!user || !checkPassword(req.body.password, user.hash)) {
    return res.status(401).json({ error: '账号或密码错误' });
  }
  const token = jwt.sign({ uid: user.id }, SECRET, { expiresIn: '2h' });
  res.json({ token: token });              // 前端保存这个 token
});

// ② 鉴权中间件：从请求头取出 token 并验证
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, SECRET);  // 验证签名与有效期
    next();                                // 通过，放行到真正的处理函数
  } catch (e) {
    res.status(401).json({ error: '未登录或登录已过期' });
  }
}

// ③ 受保护的接口：必须先过 auth 才能访问
app.get('/api/todos', auth, getTodos);`,

    "fullstack-validation": `// 双重校验：前端先校验提升体验，后端再校验保证安全
// —— shared/validators.js：前后端复用同一套规则 ——
export function validateTodo(input) {
  const errors = [];
  if (typeof input.text !== 'string') {
    errors.push('text 必须是字符串');
  } else if (input.text.trim().length === 0) {
    errors.push('待办内容不能为空');
  } else if (input.text.length > 100) {
    errors.push('待办内容不能超过 100 字');
  }
  return { valid: errors.length === 0, errors: errors };
}

// —— 前端：提交前先校验，不合格直接提示，省一次请求 ——
function onSubmit(text) {
  const r = validateTodo({ text: text });
  if (!r.valid) { showError(r.errors[0]); return; }
  createTodo(text);
}

// —— 后端：永远不信任客户端，用 try/catch 兜底再校验一次 ——
app.post('/api/todos', function (req, res) {
  try {
    const r = validateTodo(req.body);
    if (!r.valid) return res.status(400).json({ errors: r.errors });
    const todo = insertTodo(req.body.text);
    res.status(201).json(todo);
  } catch (e) {
    res.status(500).json({ error: '服务器内部错误' });
  }
});`,

    "fullstack-async-state": `// 异步状态机：loading / error / success 三态驱动 UI
const ui = { status: 'idle', data: null, error: null };

// 集中切换状态并触发重绘
function setStatus(status, payload) {
  ui.status = status;
  if (status === 'success') { ui.data = payload; ui.error = null; }
  if (status === 'error') { ui.error = payload; }
  render(ui);
}

// 渲染时根据状态显示不同界面
function render(ui) {
  const box = document.querySelector('#app');
  if (ui.status === 'loading') box.innerHTML = '<p class="spinner">加载中…</p>';
  else if (ui.status === 'error') box.innerHTML = '<p class="err">' + ui.error + '</p>';
  else if (ui.status === 'success') box.innerHTML = renderList(ui.data);
}

// 异步流程：请求前 loading，成功 success，失败 error
async function loadTodos() {
  setStatus('loading');
  try {
    const todos = await apiRequest('/api/todos');
    setStatus('success', todos);
  } catch (e) {
    setStatus('error', '加载失败，请重试');
  }
}

loadTodos();`,

    "fullstack-env-config": `// 环境配置：把可变配置与密钥从代码里分离（.env 文件）
require('dotenv').config();        // 读取 .env 到 process.env

// .env 文件内容示意（绝不提交到 Git，加入 .gitignore）：
//   PORT=3000
//   DATABASE_URL=postgres://localhost/todos
//   JWT_SECRET=super-secret-key
//   NODE_ENV=development

// 集中读取并提供默认值，避免散落各处
const config = {
  port: process.env.PORT || 3000,
  dbUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  isProd: process.env.NODE_ENV === 'production'
};

// 启动前做必填校验：缺关键密钥就快速失败（fail fast）
function assertConfig(cfg) {
  if (!cfg.jwtSecret) throw new Error('缺少 JWT_SECRET 环境变量');
  if (!cfg.dbUrl) throw new Error('缺少 DATABASE_URL 环境变量');
}

assertConfig(config);
// 同一份代码，靠不同的环境变量在「开发 / 生产」间切换
app.listen(config.port, function () {
  console.log('运行环境：', config.isProd ? '生产' : '开发');
});`,

    "fullstack-build": `// 构建：把源码打包成可部署的产物（以 esbuild 为例）
const esbuild = require('esbuild');

// 前端打包：多个 ES 模块 → 一个压缩后的 bundle.js
async function buildClient() {
  await esbuild.build({
    entryPoints: ['client/app.js'],   // 入口文件
    bundle: true,                     // 把 import 的依赖打进同一个文件
    minify: true,                     // 压缩：去空格、缩短变量名
    sourcemap: true,                  // 生成 sourcemap 便于线上调试
    target: ['es2018'],               // 兼容目标浏览器
    outfile: 'dist/bundle.js'         // 输出产物
  });
  console.log('前端打包完成 → dist/bundle.js');
}

// 在 package.json 里登记脚本，统一用 npm run 调用：
//   "scripts": {
//     "build": "node build.js",
//     "start": "node server/server.js"
//   }
buildClient().catch(function (err) {
  console.error('构建失败：', err);
  process.exit(1);                    // 非 0 退出码，让 CI 知道失败
});`,

    "fullstack-deploy": `// 部署：Git push → CI/CD 流水线 → 自动上线
// —— .github/workflows/deploy.yml（GitHub Actions 示意）——
//   on:
//     push:
//       branches: [main]          # 推到 main 分支即触发
//   jobs:
//     deploy:
//       runs-on: ubuntu-latest
//       steps:
//         - uses: actions/checkout@v4
//         - run: npm ci            # 干净安装依赖
//         - run: npm test          # 跑测试，红了就停
//         - run: npm run build     # 构建产物
//         - run: npm run deploy    # 部署到服务器/平台

// 本地触发流程（开发者只需推代码）：
//   git add .
//   git commit -m "feat: 完成待办全栈应用"
//   git push origin main

// 部署脚本里通常做的事：
function deploy() {
  runStep('安装依赖', 'npm ci');
  runStep('运行测试', 'npm test');
  runStep('构建产物', 'npm run build');
  runStep('上传并重启', 'rsync dist/ && pm2 restart app');
  console.log('🚀 已上线，访问 https://todo.example.com');
}

function runStep(name, cmd) { console.log('▶', name, '：', cmd); }
deploy();`,

    "fullstack-recap": `// 串讲：一次「新增待办」请求的完整生命周期
// 把整个模块学到的环节连成一条线

async function fullRequestLifecycle(text) {
  // ① 前端校验：不合格直接拦截（fullstack-validation）
  const r = validateTodo({ text: text });
  if (!r.valid) return showError(r.errors[0]);

  // ② 进入 loading 状态（fullstack-async-state）
  setStatus('loading');

  // ③ fetch 携带认证 token 发请求（fullstack-fetch / fullstack-auth）
  const res = await fetch('/api/todos', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + getToken()
    },
    body: JSON.stringify({ text: text })
  });

  // ④ 后端：鉴权 → 再校验 → 写数据库 → 返回（backend/persistence）
  const todo = await res.json();

  // ⑤ 更新本地状态并重新渲染（fullstack-state / frontend-ui）
  store.todos.push(todo);
  setStatus('success', store.todos);
  // 至此，浏览器 → 服务器 → 数据库 → 浏览器 的闭环完成
}

fullRequestLifecycle('体验完整的全栈开发');`
};
