/**
 * 模块三 · Server Components 与数据获取 —— 参考代码（Next.js App Router）
 *
 * 结构：window.CODE_DATA.server[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.server.topics 的键一致。
 * 代码忠于 Next.js App Router 数据获取标准：Server Component 默认、'use client'、
 * async/await 直连数据源、loading.js、<Suspense>、error.js、not-found.js、notFound()。
 * 行号与 simulators-3-server.js 中的 codeHL 一一对应（行号从 1 开始）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.server = {
    // ① RSC 与文件路由原理（19 行）
    "rsc-concept": `// app/page.js —— App Router 中组件「默认」就是 React Server Component（RSC）
// 文件路由：app/page.js 自动对应 URL "/"，无需手写路由表

// 没有 'use client'，所以这是 Server Component：只在服务端运行
export default async function HomePage() {
  // 服务端可直接执行：读环境变量、连数据库、读文件……
  const now = new Date().toLocaleString();

  // 返回的 JSX 在服务端被渲染成 HTML 字符串
  return (
    <main>
      <h1>首页（服务端渲染）</h1>
      <p>渲染时间：{now}</p>
    </main>
  );
}

// 关键：RSC 的组件代码不会打包进客户端 JS bundle，
// 浏览器收到的是「现成的 HTML」，首屏更快、更利于 SEO。`,

    // ② Server vs Client Components 何时用谁（24 行）
    "server-vs-client": `// app/post/page.js —— Server Component（默认）：能取数、不能用 useState/事件
import LikeButton from './like-button';

export default async function PostPage() {
  const post = await getPost();          // ✅ 服务端直接取数

  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.body}</p>
      {/* 把「交互」下推到叶子组件，客户端边界越小越好 */}
      <LikeButton initial={post.likes} />
    </article>
  );
}

// app/post/like-button.js —— 顶部声明 'use client' 才能用状态与事件
'use client';
import { useState } from 'react';

export default function LikeButton({ initial }) {
  const [likes, setLikes] = useState(initial);   // ✅ 客户端交互
  return <button onClick={() => setLikes(likes + 1)}>👍 {likes}</button>;
}`,

    // ③ 服务端数据获取（直连数据源）（21 行）
    "server-fetch": `// app/users/page.js —— async Server Component 直连数据源取数
import sql from '@/lib/db';

// 组件本身就是 async 函数，可在渲染前 await 数据
export default async function UsersPage() {
  // ① 直接查询数据库（运行在服务端，凭证不会暴露给浏览器）
  const users = await sql\`SELECT id, name FROM users\`;

  // ② 也可以 await fetch 外部 API
  // const res = await fetch('https://api.example.com/users');
  // const users = await res.json();

  // ③ 数据就绪后直接渲染，无需客户端二次请求、无 loading 闪烁
  return (
    <ul>
      {users.map((u) => (
        <li key={u.id}>{u.name}</li>
      ))}
    </ul>
  );
}`,

    // ④ 客户端数据获取（21 行）
    "client-fetch": `'use client';                       // 客户端组件才能用 useEffect/useState
import { useState, useEffect } from 'react';

export default function LiveComments({ postId }) {
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // 请求发生在「浏览器」里，组件挂载后执行
  useEffect(() => {
    async function load() {
      setIsLoading(true);
      const res = await fetch(\`/api/comments?post=\${postId}\`);
      setComments(await res.json());
      setIsLoading(false);
    }
    load();
  }, [postId]);

  if (isLoading) return <p>评论加载中...</p>;   // 客户端取数伴随加载态
  return <ul>{comments.map((c) => <li key={c.id}>{c.text}</li>)}</ul>;
}`,

    // ⑤ SQLite/数据库集成 & 整库迁移（25 行）
    "db-integration": `// lib/db.js —— 用 better-sqlite3 在服务端连接本地 SQLite
import sql from 'better-sqlite3';
const db = sql('data.db');           // 打开（或创建）数据库文件

// 整库迁移：用脚本建表，并把硬编码数据灌入数据库
export function initDb() {
  db.prepare(\`
    CREATE TABLE IF NOT EXISTS meals (
      id INTEGER PRIMARY KEY,
      title TEXT,
      slug TEXT UNIQUE
    )
  \`).run();
}

// 查询封装：供 Server Component 直接调用（只在服务端运行）
export function getMeals() {
  return db.prepare('SELECT * FROM meals').all();
}

// app/meals/page.js —— Server Component 里直接查库
export default async function MealsPage() {
  const meals = getMeals();          // 无需 API 层，直接读数据库
  return <MealsGrid meals={meals} />;
}`,

    // ⑥ loading.js 加载态（19 行）
    "loading-ui": `// app/meals/loading.js —— 与 page.js 同级，数据加载时自动显示
// Next 基于 Suspense 实现：page 在服务端 await 数据期间，
// 先把这个 loading UI 流式发给浏览器作为「后备界面」。
export default function MealsLoading() {
  return (
    <main className="loading">
      <p>正在抓取美食数据，请稍候…</p>
      <div className="spinner" />
    </main>
  );
}

// app/meals/page.js —— 慢数据页面（无需手写 loading 状态）
export default async function MealsPage() {
  const meals = await getSlowMeals();   // 这段 await 期间 loading.js 顶上
  return <MealsGrid meals={meals} />;
}

// 数据就绪后，Next 用真正的页面内容替换掉 loading UI。`,

    // ⑦ Suspense 与流式响应（23 行）
    "suspense-stream": `// app/dashboard/page.js —— 用 <Suspense> 做细粒度流式渲染
import { Suspense } from 'react';

export default function DashboardPage() {
  return (
    <section>
      {/* 外壳（标题等）先渲染，立刻流式发给浏览器 */}
      <h1>仪表盘</h1>

      {/* 慢组件被 Suspense 包裹：先显示 fallback，不阻塞整页 */}
      <Suspense fallback={<p>销售数据加载中…</p>}>
        <SalesReport />
      </Suspense>
    </section>
  );
}

// 慢的 async Server Component
async function SalesReport() {
  const data = await getSalesSlow();    // 耗时查询
  // 就绪后，Next 把这块 HTML 作为「后续分块」补流到对应占位
  return <Chart data={data} />;
}`,

    // ⑧ 错误处理 error & not-found（26 行）
    "error-notfound": `// app/meals/[slug]/page.js —— 抛错 / 触发 not-found
import { notFound } from 'next/navigation';

export default async function MealPage({ params }) {
  const meal = await getMeal(params.slug);
  if (!meal) {
    notFound();                  // 找不到资源 → 交给 not-found.js
  }
  return <MealDetail meal={meal} />;
}

// app/meals/error.js —— 必须是客户端组件，捕获本段渲染错误
'use client';
export default function Error({ error, reset }) {
  return (
    <main>
      <h1>出错了！</h1>
      <button onClick={reset}>重试</button>   {/* reset 重新渲染 */}
    </main>
  );
}

// app/meals/not-found.js —— notFound() 触发时显示的 404 兜底
export default function NotFound() {
  return <p>未找到对应的美食。</p>;
}`
};
