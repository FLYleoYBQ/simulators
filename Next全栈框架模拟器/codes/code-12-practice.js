/**
 * 模块十二 · 其余实战要点 —— 参考代码（Next.js Pages Router 标准）
 *
 * 结构：window.CODE_DATA.practice[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.practice.topics 的键一致（共 9 个）。
 * 代码忠于 Maximilian 课程标准：
 *   - next/head 的 <Head> 设置 title/meta，可动态拼接，多层 Head 后者合并覆盖前者
 *   - _app.js 是所有页面的根组件（全局布局/状态）；_document.js 定制 html/body 结构
 *   - next/image 的 <Image> 优化图片，需 width/height，远程图片在 next.config 配 domains
 *   - React Context 提供全局通知 state 与 show/hide，任意组件触发，统一渲染并自动消失
 *   - createPortal 把节点渲染到 body 下的 overlay 根，脱离父级层叠上下文
 *   - 读取本地 .md，用 gray-matter 解析 front-matter + 正文，react-markdown 渲染 JSX
 *   - 联系表单 → /api/contact → 写入 MongoDB → 用通知 Context 反馈状态
 *   - next build 生产构建 + 环境变量分环境；推 Git 由 Vercel 自动部署，密钥走环境变量
 * 行号与 simulators-12-practice.js 中的 codeHL 调用一一对应（每段从第 1 行起算）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.practice = {
    // ① head 元数据（Pages）& 动态 & 合并 —— 21 行
    "head-metadata": `// pages/[eventId].js —— 用 next/head 设置（可动态拼接的）页面元数据
import Head from 'next/head';

function EventDetailPage(props) {
  const event = props.selectedEvent;
  return (
    <>
      <Head>
        {/* 动态拼接 title 与 description */}
        <title>{event.title}</title>
        <meta name="description" content={event.description} />
      </Head>
      <EventContent item={event} />
    </>
  );
}

// 多层 <Head> 会「合并」：内层（页面）同名标签覆盖外层（_app）的默认值
// 例如 _app.js 里设默认 title，本页再设具体 title → 以本页为准
export default EventDetailPage;`,

    // ② _app.js 与 _document.js —— 34 行
    "app-document": `// pages/_app.js —— 所有页面共享的根组件（放全局布局、全局状态 Provider）
import Layout from '../components/layout';
import '../styles/globals.css';

function MyApp({ Component, pageProps }) {
  // Component 是当前被访问的页面，pageProps 是其 props
  return (
    <Layout>
      <Component {...pageProps} />
    </Layout>
  );
}

export default MyApp;

// pages/_document.js —— 定制服务端输出的 html/body 文档结构（仅服务端渲染一次）
import Document, { Html, Head, Main, NextScript } from 'next/document';

class MyDocument extends Document {
  render() {
    return (
      <Html lang="zh">
        <Head />
        <body>
          <div id="overlays"></div>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default MyDocument;`,

    // ③ Next Image（Pages 体系）—— 22 行
    "pages-next-image": `// 用 next/image 的 <Image> 自动优化图片（懒加载、按需尺寸、现代格式）
import Image from 'next/image';

function EventLogo({ image, alt }) {
  return (
    <Image
      src={'/' + image}
      alt={alt}
      width={250}
      height={160}
    />
  );
}

// 远程图片需在 next.config.js 中声明允许的域名：
// module.exports = {
//   images: {
//     domains: ['res.cloudinary.com'],
//   },
// };

export default EventLogo;`,

    // ④ React Context 通知系统 —— 39 行
    "context-notification": `// store/notification-context.js —— 用 Context 提供全局通知状态与方法
import { createContext, useState, useEffect } from 'react';

const NotificationContext = createContext({
  notification: null,
  showNotification: function () {},
  hideNotification: function () {},
});

export function NotificationContextProvider(props) {
  const [activeNotification, setActiveNotification] = useState(null);

  // 成功/错误通知 3 秒后自动消失
  useEffect(() => {
    if (activeNotification && activeNotification.status !== 'pending') {
      const timer = setTimeout(() => setActiveNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [activeNotification]);

  function showNotificationHandler(data) {
    setActiveNotification(data);
  }
  function hideNotificationHandler() {
    setActiveNotification(null);
  }

  const context = {
    notification: activeNotification,
    showNotification: showNotificationHandler,
    hideNotification: hideNotificationHandler,
  };

  // 在 _app.js 用 <NotificationContextProvider> 包裹，任意组件即可消费
  return (
    <NotificationContext.Provider value={context}>
      {props.children}
    </NotificationContext.Provider>
  );
}

export default NotificationContext;`,

    // ⑤ React Portals —— 24 行
    "react-portals": `// components/ui/notification.js —— 用 createPortal 渲染到 body 下的 overlay 根
import ReactDOM from 'react-dom';

function Notification(props) {
  const content = (
    <div className={'notification ' + props.status}>
      <h2>{props.title}</h2>
      <p>{props.message}</p>
    </div>
  );

  // createPortal(要渲染的 JSX, 真实 DOM 目标节点)
  // 目标节点 #notifications 写在 _document.js 的 <body> 里
  return ReactDOM.createPortal(
    content,
    document.getElementById('notifications')
  );
}

// 好处：组件在 React 树里仍是子组件（可拿 props/context），
// 但真实 DOM 被「跳跃」挂到 body 下，脱离父级的 overflow/z-index 层叠限制
export default Notification;`,

    // ⑥ Markdown 数据源博客 —— 31 行
    "markdown-blog": `// lib/posts-util.js —— 读取本地 .md 文件，解析 front-matter 与正文
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const postsDirectory = path.join(process.cwd(), 'posts');

export function getPostData(fileName) {
  const filePath = path.join(postsDirectory, fileName);
  const fileContent = fs.readFileSync(filePath, 'utf-8');

  // gray-matter 把文件拆成：元数据 data + 正文 content
  const { data, content } = matter(fileContent);

  return { slug: fileName.replace(/\\.md$/, ''), ...data, content };
}

// pages/blog/[slug].js —— 用 react-markdown 把正文渲染为 JSX
import ReactMarkdown from 'react-markdown';

function PostDetail(props) {
  const post = props.post;
  return (
    <article>
      <h1>{post.title}</h1>
      <ReactMarkdown>{post.content}</ReactMarkdown>
    </article>
  );
}

export default PostDetail;`,

    // ⑦ 联系表单 + API + MongoDB + 通知 —— 38 行
    "contact-form": `// components/contact/contact-form.js —— 表单提交 → API → MongoDB → 通知
import { useContext } from 'react';
import NotificationContext from '../../store/notification-context';

function ContactForm() {
  const notifyCtx = useContext(NotificationContext);

  async function sendMessageHandler(event) {
    event.preventDefault();
    notifyCtx.showNotification({ title: '发送中', message: '正在发送…', status: 'pending' });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ email, name, message }),
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error('发送失败');
      notifyCtx.showNotification({ title: '成功', message: '消息已发送！', status: 'success' });
    } catch (error) {
      notifyCtx.showNotification({ title: '错误', message: error.message, status: 'error' });
    }
  }

  return <form onSubmit={sendMessageHandler}>{/* ...输入框... */}</form>;
}

// pages/api/contact.js —— 接收并写入 MongoDB
export default async function handler(req, res) {
  if (req.method === 'POST') {
    const client = await MongoClient.connect(process.env.MONGODB_URI);
    await client.db().collection('messages').insertOne(req.body);
    client.close();
    res.status(201).json({ message: '已存储' });
  }
}`,

    // ⑧ 部署：构建优化 & 环境变量 —— 26 行
    "deploy-optimize": `// next.config.js —— 分环境配置 & 环境变量（上线前的构建优化）
const { PHASE_DEVELOPMENT_SERVER } = require('next/constants');

module.exports = (phase) => {
  // 开发阶段与生产阶段使用不同的环境变量
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    return {
      env: {
        mongodb_uri: 'mongodb+srv://dev-user:devpass@cluster/dev',
      },
    };
  }
  return {
    env: {
      mongodb_uri: 'mongodb+srv://prod-user:prodpass@cluster/prod',
    },
  };
};

// 上线前检查清单：
//   1) 移除多余 console.log 与 dev 依赖
//   2) 用环境变量管理连接串/密钥，勿写死在代码里
//   3) 运行生产构建：next build（输出体积更小、已优化）
//   4) 本地用 next start 预览生产版本，确认无误再部署`,

    // ⑨ 部署到 Vercel & export & 密钥安全 —— 23 行
    "deploy-vercel": `// 部署到 Vercel：推 Git 仓库即自动构建部署（CI/CD）
// 1) 把项目推送到 GitHub / GitLab
//      git add .
//      git commit -m "ready to deploy"
//      git push
// 2) 在 Vercel 导入该仓库 → 每次 push 自动触发构建并分发到全球 CDN
// 3) 在 Vercel 项目设置的 Environment Variables 里填入密钥
//    （如 MONGODB_URI），切勿把密钥提交进 git 仓库

// package.json —— 纯静态站点可用 export 导出（无 SSR / API 时）
// {
//   "scripts": {
//     "build": "next build",
//     "export": "next export"
//   }
// }

// 密钥安全要点：
//   - 服务端代码（getStaticProps / API 路由）才能读 process.env 私密变量
//   - 需要暴露给浏览器的变量必须以 NEXT_PUBLIC_ 开头
//   - .env.local 加入 .gitignore，绝不提交真实密钥到仓库`
};
