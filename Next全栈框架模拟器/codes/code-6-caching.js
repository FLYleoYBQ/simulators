/**
 * 模块六 · Next.js 缓存机制 —— 参考代码（Next.js App Router）
 *
 * 结构：window.CODE_DATA.caching[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.caching.topics 的键一致。
 * 代码忠于 Next.js 缓存标准：请求记忆化（Request Memoization）、数据缓存（Data Cache）、
 * 全路由缓存（Full Route Cache）、路由器缓存（Router Cache），以及 fetch 的
 * cache:'force-cache'/'no-store'、next:{revalidate,tags}、React cache()、
 * revalidatePath / revalidateTag、export const revalidate / dynamic 等真实 API。
 * 行号与 simulators-6-caching.js 中的 codeHL 一一对应（行号从 1 开始）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.caching = {
    // ① 四种缓存类型总览（19 行）
    "cache-overview": `// Next.js 四层缓存机制总览（按「请求处理阶段」从外到内排列）
// 注意：缓存激进程度与版本相关——Next 14 最激进，Next 15+ 默认更保守。

// ① 请求记忆化 Request Memoization（服务端 · 单次渲染内）
//    同一次渲染中相同配置的 fetch 只真正发出一次，自动去重。
const a = await fetch('https://api.example.com/posts'); // 真正请求
const b = await fetch('https://api.example.com/posts'); // 命中记忆化，不重复发

// ② 数据缓存 Data Cache（服务端 · 跨请求持久）
//    fetch 结果被持久缓存、跨请求复用，直到被重新验证。
await fetch('https://api.example.com/posts', { cache: 'force-cache' });

// ③ 全路由缓存 Full Route Cache（服务端 · 构建期）
//    静态渲染路由的 HTML 与 RSC Payload 被缓存，请求直接命中。
export const dynamic = 'force-static';

// ④ 路由器缓存 Router Cache（客户端 · 浏览器内存）
//    浏览器缓存已访问页面的 RSC Payload，加速客户端导航。
//    前三层都在服务端，唯独路由器缓存在客户端。`,

    // ② 请求记忆化 Request Memoization（23 行）
    "request-memo": `// app/page.js —— 请求记忆化：同一次渲染内相同 fetch 自动去重
import { cache } from 'react';

// 同一次服务器渲染中，多个组件可能各自获取同一份数据
async function getUser(id) {
  // 相同 URL + 相同选项的 fetch：只有第一次真正发出请求
  const res = await fetch(\`https://api.example.com/users/\${id}\`);
  return res.json();
}

// Layout 与 Page 都调用 getUser(1)，但底层 fetch 只命中网络一次
export default async function Page() {
  const user = await getUser(1);   // ① 真正请求，结果存入记忆化表
  return <Profile user={user} />;
}

// 对「非 fetch」的自定义数据源（如数据库），用 React cache() 手动记忆化
export const getUserFromDb = cache(async (id) => {
  // 同一次渲染内相同参数只查库一次
  return db.user.findUnique({ where: { id } });
});

// 关键：记忆化仅存活于「单次渲染」，渲染结束即丢弃，不跨请求。`,

    // ③ 数据缓存 Data Cache & 设置（26 行）
    "data-cache": `// app/products/page.js —— 数据缓存 Data Cache：fetch 结果跨请求持久化
export default async function ProductsPage() {
  // ① 强制缓存：结果写入 Data Cache，后续请求命中（HIT），不再访问数据源
  const cached = await fetch('https://api.shop.com/products', {
    cache: 'force-cache',
  });

  // ② 不缓存：每次请求都重新获取（MISS），适合高频变化数据
  const fresh = await fetch('https://api.shop.com/cart', {
    cache: 'no-store',
  });

  // ③ 基于时间重新验证：缓存最多有效 N 秒，过期后下次请求后台刷新
  const isr = await fetch('https://api.shop.com/deals', {
    next: { revalidate: 3600 },   // 每小时重新验证一次
  });

  // ④ 打标签：便于之后用 revalidateTag 精准失效这条缓存
  const tagged = await fetch('https://api.shop.com/news', {
    next: { tags: ['news'] },
  });

  return <ProductList /* ...使用以上数据... */ />;
}

// 也可用路由段配置统一控制：export const revalidate = 3600;`,

    // ④ 全路由缓存 Full Route Cache（21 行）
    "full-route-cache": `// app/blog/page.js —— 全路由缓存 Full Route Cache（构建期静态渲染）
// 若页面只用被缓存的数据、无动态 API，则构建时即被「静态渲染」，
// 其 HTML 与 RSC Payload 被缓存，生产环境请求直接命中、无需重新渲染。
export default async function BlogPage() {
  // 这里的 fetch 命中 Data Cache → 页面可被静态渲染并整体缓存
  const posts = await fetch('https://api.blog.com/posts').then((r) => r.json());

  return (
    <ul>
      {posts.map((p) => (
        <li key={p.id}>{p.title}</li>
      ))}
    </ul>
  );
}

// —— 何时「跳过」全路由缓存（转为动态渲染，每次请求都重新生成）——
// 1) 使用了动态函数：cookies()、headers()、searchParams
// 2) 某个 fetch 设了 { cache: 'no-store' }
// 3) 显式声明该路由为动态渲染：
export const dynamic = 'force-dynamic';`,

    // ⑤ 按需失效 revalidatePath / revalidateTag（24 行）
    "on-demand": `// app/actions.js —— 按需失效：数据变更后精准清除相关缓存
'use server';
import { revalidatePath, revalidateTag } from 'next/cache';

// 在 Server Action 里更新数据，然后让对应缓存失效
export async function addPost(formData) {
  await db.post.create({ data: { title: formData.get('title') } });

  // ① 按「路径」失效：清除该页面的全路由缓存与其数据缓存
  revalidatePath('/blog');

  // ② 按「标签」失效：清除所有带该 tag 的 fetch 数据缓存
  //    （需在 fetch 时设置 next: { tags: ['posts'] }）
  revalidateTag('posts');
}

// 失效不会立刻重建页面，而是把缓存「标记为过期」，
// 下一次请求到来时才重新获取数据并重新渲染（再次写入缓存）。

// 也可在 Route Handler 中按需触发，例如 webhook：
export async function POST() {
  revalidateTag('posts');
  return Response.json({ revalidated: true });
}`
};
