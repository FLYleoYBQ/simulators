/**
 * 模块二 · Next.js 入门与 App Router 基础 —— 参考代码（Next.js App Router）
 *
 * 结构：window.CODE_DATA.intro[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.intro.topics 的键一致。
 * 代码取自 Next.js App Router 标准用法（create-next-app、app 目录、page/layout、
 * <Link>、[slug] params），行号与 simulators-2-intro.js 中的 codeHL 一一对应。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.intro = {
    // ① Next.js 是什么 / 为何用 / 核心特性（21 行）
    "nextjs-what": `// Next.js：基于 React 的全栈框架
// 核心特性：服务端渲染(SSR) + 文件路由 + 全栈能力 + 内置优化

// app/page.js —— 这就是首页（URL "/"），默认是「服务端组件」
export default async function HomePage() {
  // ① 可直接在组件里 await 取数（运行在服务器，不暴露给浏览器）
  const res = await fetch('https://api.example.com/posts');
  const posts = await res.json();

  // ② 服务器把组件渲染成 HTML 再发给浏览器（利于首屏与 SEO）
  return (
    <main>
      <h1>最新文章</h1>
      <ul>
        {posts.map((p) => (
          <li key={p.id}>{p.title}</li>
        ))}
      </ul>
    </main>
  );
}`,

    // ② 创建 Next 项目 & 结构剖析（22 行）
    "create-next": `// ① 用脚手架创建项目（命令行，一条命令搞定）
//   npx create-next-app@latest my-app
//   cd my-app && npm run dev   → http://localhost:3000

// ② App Router 项目结构（约定优于配置）
//   my-app/
//   ├─ app/              路由与页面都放这里
//   │  ├─ layout.js      根布局（必需，包裹所有页面）
//   │  ├─ page.js        首页（对应 URL "/"）
//   │  └─ globals.css    全局样式
//   ├─ public/           静态资源（图片等）
//   ├─ next.config.js    Next 配置
//   └─ package.json      依赖与脚本

// ③ app/layout.js —— 根布局，定义 <html>/<body> 外壳
export default function RootLayout({ children }) {
  return (
    <html lang="zh">
      <body>{children}</body>
    </html>
  );
}`,

    // ③ Pages Router vs App Router 两套体系（19 行）
    "router-vs-router": `// 同一个 Next 项目里，两套路由体系「二选一」（也可共存）

// ───── 旧：Pages Router（pages/ 目录）─────
// pages/about.js → URL "/about"
export default function About() {       // 默认是客户端组件
  return <h1>关于我们</h1>;
}
// 数据获取靠 getStaticProps / getServerSideProps（特殊导出函数）
export async function getServerSideProps() {
  return { props: { now: Date.now() } };
}

// ───── 新：App Router（app/ 目录）─────
// app/about/page.js → URL "/about"
export default async function AboutPage() {  // 默认是服务端组件(RSC)
  // 直接 await 取数，无需特殊导出函数；还支持 layout / Server Actions
  const data = await getData();
  return <h1>关于我们 {data}</h1>;
}`,

    // ④ 文件路由 & 新增路由（22 行）
    "file-routing": `// App Router：app/ 下的「文件夹」= URL 路径段，page.js = 该路径的页面

// 文件结构                         映射到的 URL
//   app/
//   ├─ page.js                  →  /
//   ├─ about/
//   │  └─ page.js               →  /about
//   └─ blog/
//      ├─ page.js               →  /blog
//      └─ settings/
//         └─ page.js            →  /blog/settings

// 新增一个路由：只需新建文件夹 + page.js，无需任何路由配置表
// app/about/page.js
export default function AboutPage() {
  return (
    <main>
      <h1>关于页面</h1>
      <p>新建 app/about/page.js，URL /about 立即可用</p>
    </main>
  );
}`,

    // ⑤ 页面间导航（Link 错与对）（18 行）
    "navigation": `// 页面间导航：用 next/link 的 <Link>，不要用原生 <a>
import Link from 'next/link';

export default function Navbar() {
  return (
    <nav>
      {/* ✅ 对：<Link> 客户端导航，不整页刷新，保留已加载的 JS/状态 */}
      <Link href="/">首页</Link>
      <Link href="/blog">博客</Link>

      {/* ❌ 错：原生 <a> 会向服务器请求新文档、整页刷新、丢失状态 */}
      <a href="/blog">博客（会刷新整页）</a>
    </nav>
  );
}

// <Link> 原理：拦截点击，用 History API 改地址栏 + 只替换变化的页面内容，
// 并自动预取(prefetch)视口内链接的目标，跳转近乎瞬时。`,

    // ⑥ 页面与布局 layout（21 行）
    "pages-layouts": `// app/layout.js —— 布局会「包裹」其文件夹下所有页面
// 导航切换页面时，布局组件不会重新渲染（状态/滚动位置得以保留）
export default function DashboardLayout({ children }) {
  return (
    <section>
      {/* 这部分（侧边栏）在子页面间切换时保持不变 */}
      <aside>
        <nav>仪表盘导航</nav>
      </aside>

      {/* children = 当前匹配的子页面，只有它随路由变化 */}
      <main>{children}</main>
    </section>
  );
}

// app/dashboard/page.js —— 被上面的布局包裹
export default function DashboardPage() {
  return <h1>仪表盘首页</h1>;
}
// 布局可层层嵌套：根布局 → 区段布局 → 页面，由外到内包裹。`,

    // ⑦ 保留文件名约定 & 项目组织（17 行）
    "reserved-files": `// App Router 的「保留文件名」—— 每个名字有固定职责，放进路由文件夹即生效
//   app/blog/
//   ├─ layout.js      该段的共享布局（包裹下面的页面）
//   ├─ page.js        该段的页面 UI（必需，才能被访问）
//   ├─ loading.js     加载态（数据未就绪时显示，基于 Suspense）
//   ├─ error.js       错误边界（渲染出错时的后备 UI，需 'use client'）
//   ├─ not-found.js   404 兜底 UI（notFound() 触发）
//   └─ route.js       API 端点（与 page.js 互斥，导出 GET/POST 等）

// 这些「保留名」之外的文件可任意命名，作为普通组件共存：
// app/blog/PostCard.js（自定义组件，不会被当成路由）
export default function PostCard({ title }) {
  return <article className="card">{title}</article>;
}

// 关键：只有 page.js / route.js 才会对外暴露 URL；
// layout/loading/error/not-found 是「包裹/状态/兜底」的特殊角色。`,

    // ⑧ 动态路由与路由参数（21 行）
    "dynamic-routes-app": `// 动态路由：用方括号文件夹 [slug] 匹配 URL 中「会变化的那一段」
//   app/blog/[slug]/page.js
//     /blog/hello   → params.slug = "hello"
//     /blog/nextjs  → params.slug = "nextjs"

// app/blog/[slug]/page.js —— 页面通过 props.params 拿到实际值
export default async function PostPage({ params }) {
  // params 里的键名 = 文件夹名（去掉方括号），这里是 slug
  const { slug } = params;

  // 用这个参数去取对应数据
  const post = await getPostBySlug(slug);

  return (
    <article>
      <h1>{post.title}</h1>
      <p>当前 slug：{slug}</p>
    </article>
  );
}
// 还能预生成：导出 generateStaticParams 列出要静态化的 slug 集合。`
};
