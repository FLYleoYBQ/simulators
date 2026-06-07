/**
 * 模块十 · Pages Router 数据获取与预渲染 —— 参考代码（Next.js Pages Router 标准）
 *
 * 结构：window.CODE_DATA.prerender[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.prerender.topics 的键一致。
 * 代码忠于 Pages Router 预渲染标准：
 *   - getStaticProps：构建期(build time)运行取数 → 注入 props → 生成静态 HTML（SSG）
 *   - revalidate：ISR 增量静态再生成，后台按秒数定时重建
 *   - getStaticPaths + fallback(false/true/'blocking')：动态路由预生成与按需生成
 *   - getServerSideProps + context(params/req/res)：每次请求时(request time)运行取数（SSR）
 *   - 客户端 fetch / useSWR：高频私有数据在浏览器取，缓存 + 重验证，可结合预取
 * 关键区分：「构建期」只跑一次 vs「每次请求」都跑。
 * 行号与 simulators-10-prerender.js 中的 codeHL 调用一一对应（每段从第 1 行起算）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.prerender = {
    // ① 传统数据获取问题 & 预渲染原理 —— 19 行
    "prerender-concept": `// 传统纯客户端取数：组件先渲染空壳，挂载后才 fetch → 首屏空屏、SEO 抓不到数据
import { useState, useEffect } from 'react';

function ClientOnlyPage() {
  const [posts, setPosts] = useState([]);   // 初始为空 → 首屏没有内容
  useEffect(() => {
    // 浏览器 hydration 之后才发请求，爬虫看到的是空列表
    fetch('/api/posts')
      .then((res) => res.json())
      .then((data) => setPosts(data));
  }, []);
  if (posts.length === 0) return <p>Loading...</p>;   // 空屏 / 加载态
  return <ul>{posts.map((p) => <li key={p.id}>{p.title}</li>)}</ul>;
}

// Next.js 默认「预渲染」：先在服务端取好数据，生成带数据的完整 HTML 发给浏览器
// （首屏即有内容、利于 SEO），随后下载 JS 进行 hydration（注水）变成可交互页面
export default ClientOnlyPage;`,

    // ② getStaticProps（SSG）—— 23 行
    "getstaticprops": `// pages/products/index.js —— SSG：构建期取数生成静态 HTML
function ProductsPage(props) {
  // props.products 在「构建期」就已注入，组件直接拿到数据渲染
  return (
    <ul>
      {props.products.map((p) => (
        <li key={p.id}>{p.title}</li>
      ))}
    </ul>
  );
}

// 仅在「构建期(build time)」于服务端运行一次：取数 → 注入 props → 生成静态页
export async function getStaticProps(context) {
  const res = await fetch('https://api.example.com/products');
  const products = await res.json();

  return {
    props: { products },   // 返回的对象会作为 props 传给页面组件
  };
}

export default ProductsPage;`,

    // ③ 服务端代码 & 文件系统 —— 21 行
    "server-side-code": `// pages/index.js —— getStaticProps 内的代码只在服务端跑，可读文件系统
import fs from 'fs/promises';
import path from 'path';

function HomePage(props) {
  return <ProductList items={props.products} />;
}

export async function getStaticProps() {
  // 下面这些只在「服务端/构建期」执行，不会被打包进客户端 bundle：
  const filePath = path.join(process.cwd(), 'data', 'products.json');
  const jsonData = await fs.readFile(filePath);   // 直接读本地文件系统
  const data = JSON.parse(jsonData);

  // 也可在此连接数据库、使用私密密钥，浏览器永远看不到这些代码
  return {
    props: { products: data.products },
  };
}

export default HomePage;`,

    // ④ ISR 增量静态生成 —— 21 行
    "isr": `// pages/index.js —— ISR：静态页 + 后台按 revalidate 秒数定时重新生成
export async function getStaticProps() {
  const res = await fetch('https://api.example.com/sales');
  const sales = await res.json();

  return {
    props: { sales },
    // 关键：每隔 10 秒，最多重新生成一次该页面（增量静态再生成）
    revalidate: 10,
  };
}
// 行为：
// ① 构建期先生成一份静态 HTML（首批访客拿到它，极快）
// ② 距上次生成超过 10 秒后的第一个请求，仍先返回旧页面（stale）
// ③ 同时在「后台」重新运行 getStaticProps 生成新页面
// ④ 新页面就绪后替换缓存，后续访客即可看到最新数据
function SalesPage(props) {
  return <SalesList sales={props.sales} />;
}

export default SalesPage;`,

    // ⑤ getStaticPaths & 动态参数 —— 25 行
    "getstaticpaths": `// pages/products/[pid].js —— 动态路由：声明要预渲染哪些参数
function ProductDetail(props) {
  return <h1>{props.product.title}</h1>;
}

// ① 声明需要在构建期预生成的参数集合（每个 params 对应一个页面）
export async function getStaticPaths() {
  return {
    paths: [
      { params: { pid: 'p1' } },
      { params: { pid: 'p2' } },
      { params: { pid: 'p3' } },
    ],
    fallback: false,   // 未列出的路径直接 404
  };
}

// ② Next 为上面每个 pid 各调用一次 getStaticProps 生成对应静态页
export async function getStaticProps(context) {
  const { pid } = context.params;          // 取出当前动态参数
  const product = await loadProduct(pid);
  return { props: { product } };
}

export default ProductDetail;`,

    // ⑥ fallback 页面 & Not Found —— 29 行
    "fallback": `// pages/products/[pid].js —— fallback：未预生成的路径按需即时生成
import { useRouter } from 'next/router';

function ProductDetail(props) {
  const router = useRouter();
  // fallback: true 时，未预生成的页面会先渲染「加载中」骨架
  if (router.isFallback) {
    return <p>Loading product...</p>;
  }
  return <h1>{props.product.title}</h1>;
}

export async function getStaticPaths() {
  return {
    paths: [{ params: { pid: 'p1' } }],   // 只预生成热门页
    fallback: true,    // 其余路径首次请求时即时生成（也可用 'blocking'）
  };
}

export async function getStaticProps(context) {
  const { pid } = context.params;
  const product = await loadProduct(pid);
  if (!product) {
    return { notFound: true };   // 数据不存在 → 返回 404 页面
  }
  return { props: { product } };
}

export default ProductDetail;`,

    // ⑦ getServerSideProps（SSR）& context —— 21 行
    "getserversideprops": `// pages/user-profile.js —— SSR：每次请求都在服务端运行取数
function UserProfile(props) {
  return <h1>欢迎，{props.username}</h1>;
}

// 每次「请求时(request time)」都在服务端运行，可访问请求上下文 context
export async function getServerSideProps(context) {
  const { params, req, res } = context;   // 拿到本次请求的参数 / req / res

  // 可读取 cookie、header 等请求信息，做鉴权或个性化
  const userId = req.cookies.userId;
  const profile = await loadProfile(userId);

  return {
    props: {
      username: profile.name,   // 注入到页面 props
    },
  };
}

export default UserProfile;`,

    // ⑧ 客户端数据获取 & useSWR & 结合预取 —— 25 行
    "client-swr": `// 高频/私有数据：在客户端获取，并用 useSWR 做缓存与重验证
import useSWR from 'swr';

const fetcher = (url) => fetch(url).then((res) => res.json());

function LastSales(props) {
  // fallbackData：用预渲染(getStaticProps)取好的数据作为首屏初始值
  const { data, error, isLoading } = useSWR(
    '/api/last-sales',
    fetcher,
    { fallbackData: props.sales, refreshInterval: 5000 },
  );

  if (error) return <p>加载失败</p>;
  if (isLoading) return <p>Loading...</p>;
  return <SalesList sales={data} />;   // SWR 自动缓存并后台重验证
}

// 预取：首屏用 SSG 数据，挂载后 SWR 再向 API 拉最新值
export async function getStaticProps() {
  const sales = await loadSales();
  return { props: { sales }, revalidate: 60 };
}

export default LastSales;`,

    // ⑨ Events 预渲染实战 —— 22 行
    "events-prerender": `// Events 项目：按页面特性选择不同预渲染策略
// ① 首页（精选活动，数据稳定）→ SSG + ISR
export async function getStaticProps() {
  const featured = await getFeaturedEvents();
  return { props: { events: featured }, revalidate: 1800 };
}

// ② 活动详情页（动态路由）→ getStaticPaths 预生成 + fallback 按需
export async function getStaticPaths() {
  const events = await getFeaturedEvents();
  const paths = events.map((e) => ({ params: { eventId: e.id } }));
  return { paths, fallback: 'blocking' };
}

// ③ 全部活动 / 筛选页（依赖请求、实时性强）→ SSR
export async function getServerSideProps(context) {
  const { params } = context;
  const events = await getFilteredEvents(params.slug);
  return { props: { events } };
}

// ④ 客户端：用 useSWR 拉取用户相关或频繁变动的数据，结合预取`
};
