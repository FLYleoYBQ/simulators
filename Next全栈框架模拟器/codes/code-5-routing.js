/**
 * 模块五 · 高级路由 —— 参考代码（Next.js App Router）
 *
 * 结构：window.CODE_DATA.routing[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.routing.topics 的键一致。
 * 代码忠于 Next.js 标准：notFound()/not-found.js、@slot 并行路由、[...slug] catch-all、
 * error.js 段级错误边界、动态段内嵌套路由、(.)(..) 拦截路由、(group) 路由组、
 * route.js（GET/POST）与 middleware.js。
 * 行号与 simulators-5-routing.js 中的 codeHL 调用一一对应。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.routing = {
    // ① Not Found 错误与页面（21 行）
    "notfound-page": `// app/news/[slug]/page.js —— 资源不存在时调用 notFound()
import { notFound } from 'next/navigation';
import { getNewsItem } from '@/lib/news';

export default async function NewsDetail({ params }) {
  const news = await getNewsItem(params.slug);
  if (!news) {
    notFound();          // 抛出 NEXT_NOT_FOUND，渲染中断
  }
  return <article>{news.title}</article>;
}

// app/news/[slug]/not-found.js —— 由最近的 not-found 文件兜底
export default function NotFound() {
  return (
    <main className="not-found">
      <h1>未找到</h1>
      <p>抱歉，找不到对应的新闻。</p>
    </main>
  );
}`,

    // ② 并行路由 parallel routes（19 行）
    "parallel-routes": `// app/dashboard/layout.js —— 布局把多个命名插槽并行渲染
export default function DashboardLayout({ children, team, analytics }) {
  return (
    <div className="dashboard">
      <section>{children}</section>   {/* 主页面 page.js */}
      <section>{team}</section>       {/* @team 插槽 */}
      <section>{analytics}</section>  {/* @analytics 插槽 */}
    </div>
  );
}

// 文件结构（@ 开头的文件夹即命名插槽，不影响 URL）：
//   app/dashboard/layout.js
//   app/dashboard/page.js            -> children
//   app/dashboard/@team/page.js      -> team 插槽
//   app/dashboard/@team/loading.js   -> 该插槽独立的加载态
//   app/dashboard/@team/error.js     -> 该插槽独立的错误态
//   app/dashboard/@analytics/page.js -> analytics 插槽
//   app/dashboard/@analytics/default.js -> 未匹配时的回退`,

    // ③ catch-all 路由 & 多段处理（18 行）
    "catch-all": `// app/docs/[...slug]/page.js —— catch-all 捕获任意多段路径
export default function DocsPage({ params }) {
  // 访问 /docs/a/b/c  =>  params.slug === ['a', 'b', 'c']
  const segments = params.slug;          // 段数组
  return (
    <div>
      <p>共 {segments.length} 段</p>
      <ul>
        {segments.map((seg) => <li key={seg}>{seg}</li>)}
      </ul>
    </div>
  );
}

// 两种写法的差异：
//   [...slug]    必选：/docs 不匹配，至少要有一段
//   [[...slug]]  可选：/docs 也匹配，此时 params.slug === undefined
//   课程的事件筛选页 /events/[...slug] 就用它接收 [年, 月]`,

    // ④ 路由相关错误 & error 页（22 行）
    "route-error": `// app/news/[slug]/error.js —— 段级错误边界（必须是 Client Component）
'use client';

export default function Error({ error, reset }) {
  return (
    <div className="error">
      <h2>出错了</h2>
      <p>{error.message}</p>
      {/* reset() 重新渲染该段，尝试从错误中恢复 */}
      <button onClick={() => reset()}>重试</button>
    </div>
  );
}

// app/news/[slug]/page.js —— 渲染期抛出的错误会冒泡到上面的 error.js
export default async function NewsDetail({ params }) {
  const data = await fetchNews(params.slug);
  if (data.broken) {
    throw new Error('数据损坏，无法渲染');   // 被最近的 error 边界捕获
  }
  return <article>{data.title}</article>;
}`,

    // ⑤ 动态路由内嵌套路由（22 行）
    "nested-dynamic": `// 文件结构：在动态段 [slug] 内继续建子路由
//   app/news/[slug]/page.js         -> /news/abc       新闻详情
//   app/news/[slug]/image/page.js   -> /news/abc/image  详情下的子页面

// app/news/[slug]/page.js
import Link from 'next/link';

export default function NewsDetail({ params }) {
  return (
    <article>
      <h1>新闻 {params.slug}</h1>
      {/* 子路由继承父级的动态参数 */}
      <Link href={\`/news/\${params.slug}/image\`}>查看大图</Link>
    </article>
  );
}

// app/news/[slug]/image/page.js —— 子页面同样能拿到 [slug]
export default function NewsImage({ params }) {
  // params.slug 仍是父动态段的值
  return <img src={\`/images/\${params.slug}.jpg\`} alt={params.slug} />;
}`,

    // ⑥ 拦截路由 intercepting routes（22 行）
    "intercepting": `// 拦截路由：用约定符匹配「被拦截的路径层级」
//   (.)      拦截同级
//   (..)     拦截上一级
//   (..)(..) 拦截上两级
//   (...)    从 app 根拦截

// 文件结构：列表页点击图片时用模态框预览，而非整页跳转
//   app/feed/page.js                 图片列表
//   app/photo/[id]/page.js           /photo/1 完整详情页（直接访问/刷新）
//   app/feed/(..)photo/[id]/page.js  从 feed 拦截到 /photo/1 -> 模态框

// app/feed/(..)photo/[id]/page.js —— 拦截时渲染为模态框
import { Modal } from '@/components/modal';

export default function PhotoModal({ params }) {
  // 客户端导航到 /photo/1 时显示此模态；直接刷新该 URL 则回退到完整页
  return (
    <Modal>
      <img src={\`/photos/\${params.id}.jpg\`} alt="预览" />
    </Modal>
  );
}`,

    // ⑦ 路由组 route groups（21 行）
    "route-groups": `// 路由组：用 (folder) 组织路由 / 共享布局，括号名不出现在 URL 中
// 文件结构：
//   app/(marketing)/layout.js      -> 营销区专属布局
//   app/(marketing)/about/page.js  -> URL 是 /about（没有 marketing）
//   app/(marketing)/blog/page.js   -> URL 是 /blog
//   app/(shop)/layout.js           -> 商城区专属布局
//   app/(shop)/cart/page.js        -> URL 是 /cart（没有 shop）

// app/(marketing)/layout.js —— 只作用于本组内的页面
export default function MarketingLayout({ children }) {
  return (
    <div className="marketing">
      <MarketingNav />
      {children}
    </div>
  );
}

// 用途：
//   ① 按团队/区域分组，给不同分组套不同布局
//   ② 纯组织代码，URL 路径完全不受 (group) 影响`,

    // ⑧ Route Handlers（API）& 中间件（28 行）
    "handlers-middleware": `// app/api/posts/route.js —— Route Handler：用 HTTP 方法名导出构建 API
import { NextResponse } from 'next/server';

export async function GET(request) {
  const posts = await db.posts.findMany();
  return NextResponse.json(posts);        // 返回 JSON 响应
}

export async function POST(request) {
  const body = await request.json();
  const created = await db.posts.create(body);
  return NextResponse.json(created, { status: 201 });
}

// middleware.js —— 放在项目根，请求到达路由「之前」运行
import { NextResponse } from 'next/server';

export function middleware(request) {
  // 未登录访问 /dashboard 时，先一步重定向到登录页
  const token = request.cookies.get('token');
  if (!token && request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();             // 放行，继续到目标路由
}

// 只对匹配的路径运行中间件
export const config = { matcher: ['/dashboard/:path*'] };`
};
