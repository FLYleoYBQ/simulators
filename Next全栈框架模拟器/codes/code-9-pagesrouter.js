/**
 * 模块九 · Pages Router 路由体系 —— 参考代码（Next.js Pages Router）
 *
 * 结构：window.CODE_DATA.pagesrouter[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.pagesrouter.topics 的键一致。
 * 代码忠于 Pages Router 标准：pages 目录「文件即路由」、index.js、[id].js 动态路由、
 * [...slug].js catch-all、useRouter().query 取参、next/link 导航、router.push 编程式跳转、
 * pages/404.js 自定义未找到页、pages/_app.js 用 Component+pageProps 包裹所有页面。
 * 重要区别：Pages Router 是「文件名即路由」，不是 App Router 的「文件夹 + page.js」。
 * 行号与 simulators-9-pagesrouter.js 中的 codeHL 调用一一对应。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.pagesrouter = {
    // ① Pages 文件路由原理 & 首个页面（15 行）
    "pages-file-routing": `// pages/index.js —— Pages Router：文件即路由，无需 page.js
// 这个文件默认导出的组件，就是首页 /
export default function HomePage() {
  return <h1>欢迎来到首页</h1>;
}

// pages/about.js —— 文件名即 URL：/about
export default function AboutPage() {
  return <h1>关于我们</h1>;
}

// 文件 → URL 映射关系：
//   pages/index.js  ->  /
//   pages/about.js  ->  /about
// Pages Router 是「文件即路由」，不像 App Router 要文件夹 + page.js`,

    // ② 嵌套路径与路由（15 行）
    "pages-nested": `// 用文件夹嵌套表达多级路径（文件夹名 = 路径段）
// pages/portfolio/index.js  ->  /portfolio
export default function PortfolioPage() {
  return <h1>作品集首页</h1>;
}

// pages/portfolio/list.js  ->  /portfolio/list
export default function PortfolioListPage() {
  return <h1>作品列表</h1>;
}

// 文件夹层级 → URL 层级：
//   pages/portfolio/index.js   ->  /portfolio
//   pages/portfolio/list.js    ->  /portfolio/list
//   pages/portfolio/clients.js ->  /portfolio/clients`,

    // ③ 动态路径与提取参数（15 行）
    "pages-dynamic": `// pages/portfolio/[id].js —— 方括号文件名 = 动态路由
import { useRouter } from 'next/router';

export default function PortfolioItemPage() {
  const router = useRouter();
  // 访问 /portfolio/abc  =>  router.query.id === 'abc'
  const itemId = router.query.id;
  return <h1>作品详情：{itemId}</h1>;
}

// 服务端也能取参（getStaticProps / getServerSideProps）：
export async function getServerSideProps(context) {
  const itemId = context.params.id;   // 与 query.id 同值
  return { props: { itemId } };
}`,

    // ④ 嵌套动态路由（15 行）
    "pages-nested-dynamic": `// pages/clients/[id]/index.js  ->  /clients/:id
import { useRouter } from 'next/router';

export default function ClientProjectsPage() {
  const router = useRouter();
  const clientId = router.query.id;          // 第一个动态段
  return <h1>客户 {clientId} 的项目列表</h1>;
}

// pages/clients/[id]/[clientproject].js
//   ->  /clients/:id/:clientproject（两个动态段）
export default function ProjectPage() {
  const { id, clientproject } = useRouter().query;
  return <h1>客户 {id} 的项目 {clientproject}</h1>;
}`,

    // ⑤ catch-all 路由（Pages）（15 行）
    "pages-catch-all": `// pages/[...slug].js —— catch-all：捕获任意多段路径
import { useRouter } from 'next/router';

export default function CatchAllPage() {
  const router = useRouter();
  // 访问 /2024/05  =>  router.query.slug === ['2024', '05']
  const slug = router.query.slug;
  if (!slug) return <p>加载中…</p>;
  const year = slug[0];
  const month = slug[1];
  return <h1>{year} 年 {month} 月的活动</h1>;
}

// 用途：用一个文件接住 /events/2024、/events/2024/05 等可变段，
// 服务端用 context.params.slug 得到同样的段数组。`,

    // ⑥ Link 导航 & href 写法（19 行）
    "pages-link": `import Link from 'next/link';

export default function Nav() {
  return (
    <nav>
      {/* ① href 写字符串：最常见 */}
      <Link href="/">首页</Link>
      <Link href="/portfolio">作品集</Link>

      {/* ② 动态路径用模板字符串拼接 */}
      <Link href={\`/portfolio/\${itemId}\`}>某作品</Link>

      {/* ③ href 写对象：{ pathname, query } */}
      <Link href={{ pathname: '/clients/[id]', query: { id: 'max' } }}>
        客户 Max
      </Link>
    </nav>
  );
}`,

    // ⑦ 编程式导航（21 行）
    "pages-programmatic": `import { useRouter } from 'next/router';

export default function FilterForm() {
  const router = useRouter();

  function handleSubmit(event) {
    event.preventDefault();
    const year = '2024';
    const month = '05';
    // 用代码跳转（不是点链接）：push 一个新路径
    router.push(\`/events/\${year}/\${month}\`);
  }

  // 也可携带查询参数对象：
  // router.push({ pathname: '/events', query: { year } });
  return (
    <form onSubmit={handleSubmit}>
      <button>筛选活动</button>
    </form>
  );
}`,

    // ⑧ 自定义 404 & _app 布局包装（21 行）
    "pages-404-app": `// pages/404.js —— 自定义「未找到」页，整站 404 自动使用
export default function NotFoundPage() {
  return (
    <div className="not-found">
      <h1>404 - 页面不存在</h1>
      <p>抱歉，找不到你要访问的页面。</p>
    </div>
  );
}

// pages/_app.js —— 包裹「所有」页面的根组件（全局布局/状态）
import Layout from '../components/layout';

export default function MyApp({ Component, pageProps }) {
  // Component 是当前路由页面，pageProps 是它的预取数据
  return (
    <Layout>
      <Component {...pageProps} />
    </Layout>
  );
}`,

    // ⑨ Events 项目串联（页面/组件/筛选）（30 行）
    "events-project": `// Events 实战项目（Pages Router）目录结构串联：
//   pages/index.js                     -> 首页：精选活动
//   pages/events/index.js              -> 全部活动页
//   pages/events/[eventId].js          -> 活动详情（动态路由）
//   pages/events/[...slug].js          -> 按年月筛选（catch-all）
//   components/events/event-list.js    -> 复用的活动列表组件
//   components/events/events-search.js -> 筛选表单组件

// pages/events/index.js —— 列表 + 筛选入口
import { useRouter } from 'next/router';
import EventList from '../../components/events/event-list';
import EventsSearch from '../../components/events/events-search';
import { getAllEvents } from '../../dummy-data';

export default function AllEventsPage() {
  const router = useRouter();
  const events = getAllEvents();

  // 筛选表单提交后，编程式跳转到 catch-all 筛选页
  function findEventsHandler(year, month) {
    router.push(\`/events/\${year}/\${month}\`);
  }

  return (
    <div>
      <EventsSearch onSearch={findEventsHandler} />
      <EventList items={events} />
    </div>
  );
}`
};
