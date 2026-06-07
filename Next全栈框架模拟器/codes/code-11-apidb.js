/**
 * 模块十一 · API Routes 与数据库 —— 参考代码（Next.js Pages Router 标准）
 *
 * 结构：window.CODE_DATA.apidb[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.apidb.topics 的键一致（共 7 个）。
 * 代码忠于 Maximilian 课程的标准做法：
 *   - pages/api/*.js 文件即后端端点，函数签名 handler(req, res)
 *   - 按 req.method 分支、从 req.body 解析、用 res.status().json() 返回
 *   - 前端用 fetch('/api/xxx') 通信；getStaticProps 内应直接复用查询逻辑而非 fetch 自身 API
 *   - pages/api/[id].js 动态端点用 req.query 取参
 *   - MongoClient.connect → db().collection() → insertOne / find().toArray() → client.close()
 *   - 用 try/catch 包裹连接与操作，配合状态码返回，保证健壮性
 * 行号与 simulators-11-apidb.js 中的 codeHL 调用一一对应（每段从第 1 行起算）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.apidb = {
    // ① API Routes 概念 —— 16 行
    "api-concept": `// pages/api/feedback.js —— 文件即 API 端点：放进 pages/api 就成为后端路由
// 访问路径由文件路径决定：本文件 → /api/feedback
function handler(req, res) {
  // 服务端处理函数：接收请求对象 req、响应对象 res
  // 这段代码只在服务端运行，不会被打包进客户端 bundle
  if (req.method === 'POST') {
    // 处理写入类请求...
    res.status(201).json({ message: '已创建' });
  } else {
    // 处理读取类请求...
    res.status(200).json({ message: 'GET 响应' });
  }
}

// 前端与后端同处一个 Next 项目，无需单独搭建 Express 服务器
export default handler;`,

    // ② 编写 API 路由 & 解析请求 —— 23 行
    "api-write-parse": `// pages/api/feedback.js —— 按 req.method 分支处理 & 解析请求体
function handler(req, res) {
  if (req.method === 'POST') {
    // 从 req.body 解析前端提交的数据
    const email = req.body.email;
    const feedbackText = req.body.text;

    // 组装新记录（实际项目里会写入数据库）
    const newFeedback = {
      id: new Date().toISOString(),
      email: email,
      text: feedbackText,
    };

    // 用状态码 + json 返回创建结果
    res.status(201).json({ message: '已保存', feedback: newFeedback });
  } else {
    // 其他方法（如 GET）返回数据列表
    res.status(200).json({ feedbacks: [] });
  }
}

export default handler;`,

    // ③ 发送请求到 API 路由 —— 21 行
    "api-send": `// 前端组件：用 fetch 向 /api 端点发 POST 请求并处理响应/错误
async function submitFeedback(enteredEmail, enteredText) {
  try {
    const response = await fetch('/api/feedback', {
      method: 'POST',
      body: JSON.stringify({ email: enteredEmail, text: enteredText }),
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new Error('请求失败');   // 非 2xx 状态视为错误
    }

    const data = await response.json();   // 解析后端返回的 json
    console.log(data.message);
    return data;
  } catch (error) {
    console.error('提交出错：', error);
  }
}`,

    // ④ 用 API 路由取数 & 预渲染页面 —— 25 行
    "api-prerender": `// pages/index.js —— API 路由与预渲染结合的两种方式
import { MongoClient } from 'mongodb';

// 方式一：页面在客户端调用自己的 API 取数（适合高频/私有数据）
function HomePage(props) {
  return <ProductList items={props.products} />;
}

// 方式二：在 getStaticProps 内「直接写取数逻辑」，而不是 fetch 自己的 API
// （构建期 fetch 自身 /api 取不到，应直接复用数据库查询逻辑）
export async function getStaticProps() {
  const client = await MongoClient.connect('mongodb://...');
  const db = client.db();
  const products = await db.collection('products').find().toArray();
  client.close();

  return {
    props: {
      products: products.map((p) => ({ id: p._id.toString(), title: p.title })),
    },
    revalidate: 60,
  };
}

export default HomePage;`,

    // ⑤ 动态 API 路由 & 文件组织 —— 21 行
    "api-dynamic": `// pages/api/products/[pid].js —— 动态 API 路由：用 req.query 取路径参数
function handler(req, res) {
  // 文件名 [pid] → 通过 req.query.pid 拿到 URL 中的动态段
  const productId = req.query.pid;

  if (req.method === 'GET') {
    // 按 id 查询单个资源
    const product = getProductById(productId);
    res.status(200).json({ product });
  } else if (req.method === 'PATCH') {
    // 更新该资源
    res.status(200).json({ message: 'updated', id: productId });
  } else if (req.method === 'DELETE') {
    res.status(200).json({ message: 'deleted', id: productId });
  }
}

// 文件组织（RESTful 风格）：
//   pages/api/products/index.js   → /api/products      列表 / 创建
//   pages/api/products/[pid].js   → /api/products/123  单资源增删改查
export default handler;`,

    // ⑥ MongoDB 连接与查询 —— 23 行
    "mongodb-connect": `// pages/api/newsletter.js —— 在 API 路由内连接 MongoDB 并查询
import { MongoClient } from 'mongodb';

async function handler(req, res) {
  // ① 用连接字符串建立到 MongoDB 的连接（Atlas 云或本地）
  const client = await MongoClient.connect(
    'mongodb+srv://user:pass@cluster.mongodb.net/myDb'
  );

  // ② 选择数据库与集合（collection 类似 SQL 里的表）
  const db = client.db();
  const collection = db.collection('emails');

  // ③ 执行查询：find().toArray() 取出文档数组
  const documents = await collection.find().toArray();

  // ④ 用完务必关闭连接，释放资源
  client.close();

  res.status(200).json({ emails: documents });
}

export default handler;`,

    // ⑦ 插入/读取数据 & 错误处理 —— 38 行
    "mongodb-crud": `// pages/api/feedback.js —— 插入/读取 + try/catch 错误处理
import { MongoClient } from 'mongodb';

async function handler(req, res) {
  let client;
  // ① 连接数据库，失败则返回 500
  try {
    client = await MongoClient.connect(process.env.MONGODB_URI);
  } catch (error) {
    res.status(500).json({ message: '连接数据库失败' });
    return;
  }

  const db = client.db();

  if (req.method === 'POST') {
    // ② 写入：insertOne 插入一条文档
    const newDoc = { email: req.body.email, text: req.body.text };
    try {
      const result = await db.collection('feedback').insertOne(newDoc);
      newDoc.id = result.insertedId;
    } catch (error) {
      client.close();
      res.status(500).json({ message: '写入数据失败' });
      return;
    }
    res.status(201).json({ message: '已保存', feedback: newDoc });
  } else {
    // ③ 读取：find().toArray() 取出全部文档
    const documents = await db.collection('feedback').find().toArray();
    res.status(200).json({ feedbacks: documents });
  }

  // ④ 关闭连接
  client.close();
}

export default handler;`
};
