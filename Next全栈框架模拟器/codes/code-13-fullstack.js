/**
 * 模块十三 · 全栈实战体验（从零到上线）—— 参考代码（Next.js App Router 标准）
 *
 * 结构：window.CODE_DATA.fullstack[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.fullstack.topics 的键一致（共 10 个）。
 *
 * 这一模块是一条贯穿全课程的「开发流水线」：
 *   规划 → 初始化 → 路由 → 组件 → 数据库 → 读 → 写 → 认证 → 打磨 → 部署
 * 每段代码都是这条流水线某一步的真实产物，忠于 Maximilian 课程教的标准做法：
 *   create-next-app、App Router、Server / Client Components、Server Actions、
 *   SQLite(better-sqlite3) / MongoDB、密码哈希 + session、Vercel 部署。
 *
 * 行号与 simulators-13-fullstack.js 中的 codeHL 调用一一对应（每段从第 1 行起算）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.fullstack = {
    // ① 需求规划与技术选型 —— 20 行（动手前先想清全局）
    "fs-plan": `// 需求规划（动手写代码前先想清全局）—— 以「美食分享 App」为例
// 1) 要做什么：访客浏览菜谱，登录后可发布自己的菜谱
//
// 2) 页面草图（决定路由结构）：
//    /              首页（精选菜谱）
//    /meals         全部菜谱列表
//    /meals/[slug]  菜谱详情（动态路由）
//    /meals/share   发布菜谱（需登录）
//
// 3) 数据模型（决定表 / 集合结构）：
//    meals(id, slug, title, image, summary, instructions, creator)
//    users(id, email, password)
//
// 4) 技术选型决策：
//    - 路由：App Router（Server Components 默认，利于取数与 SEO）
//    - 渲染：列表 / 详情用 SSG + 按需重验证；个性化页用 SSR
//    - 数据库：起步用 SQLite（零配置、随项目走），后续可换 PostgreSQL
//    - 写数据：Server Actions（表单直连服务端，无需手写 API）
//    - 部署：推 Git → Vercel 自动构建上线
export const projectPlan = { name: 'NextFoods', router: 'app', db: 'sqlite' };`,

    // ② 初始化项目与目录结构 —— 17 行（搭好可生长的骨架）
    "fs-init": `# 1) 一条命令起项目（交互式选择 App Router / JS / ESLint）
npx create-next-app@latest nextfoods

# 2) 进入项目并启动开发服务器
cd nextfoods
npm run dev            # 打开 http://localhost:3000

# 3) 规划可生长的目录结构（遵循保留文件名约定）
nextfoods/
├─ app/                # App Router：每个文件夹即一段路由
│  ├─ layout.js        # 根布局（<html><body> + 全站导航）
│  ├─ page.js          # 首页 /
│  └─ globals.css      # 全局样式
├─ components/         # 可复用 UI 组件（header、meal-item…）
├─ lib/                # 数据访问与工具函数（meals.js、db）
├─ public/             # 静态资源（图片、favicon）
└─ next.config.mjs     # Next 配置`,

    // ③ 搭建页面与路由骨架 —— 30 行（先把页面走通）
    "fs-routing": `// app/layout.js —— 共享根布局：导航在所有页面间保持不变
import MainHeader from '@/components/main-header';

export default function RootLayout({ children }) {
  return (
    <html lang="zh">
      <body>
        <MainHeader />              {/* 全站导航，跨页面不重新渲染 */}
        <main>{children}</main>     {/* 各页面内容插槽 */}
      </body>
    </html>
  );
}

// 文件即路由：app/page.js → /        app/meals/page.js → /meals
//   app/meals/[slug]/page.js → /meals/:slug（详情动态页，按 slug 取参）
//   app/meals/share/page.js → /meals/share（发布页）

// components/main-header.js —— 用 <Link> 串起整站导航流（无刷新跳转）
import Link from 'next/link';

export default function MainHeader() {
  return (
    <nav>
      <Link href="/">首页</Link>
      <Link href="/meals">全部菜谱</Link>
      <Link href="/meals/share">发布菜谱</Link>
    </nav>
  );
}`,

    // ④ 拆分组件与界面 —— 32 行（清爽可维护 + Server/Client 边界）
    "fs-components": `// app/meals/page.js —— 页面由多个组件组合（Server Component，默认）
import MealsGrid from '@/components/meals/meals-grid';
import { getMeals } from '@/lib/meals';

export default async function MealsPage() {
  const meals = await getMeals();        // 服务端组件可直接 await 取数
  return <MealsGrid meals={meals} />;
}

// components/meals/meals-grid.js —— 纯展示组件（Server Component）
import MealItem from './meal-item';
import classes from './meals-grid.module.css';   // CSS Modules：样式局部隔离

export default function MealsGrid({ meals }) {
  return (
    <ul className={classes.grid}>
      {meals.map((meal) => (
        <li key={meal.id}><MealItem {...meal} /></li>
      ))}
    </ul>
  );
}

// components/nav-link.js —— 需要交互 / 浏览器 hook → 标记为 Client Component
'use client';
import { usePathname } from 'next/navigation';

export default function NavLink({ href, children }) {
  const path = usePathname();            // 用到客户端 hook，必须是客户端组件
  const active = path.startsWith(href);
  return <a className={active ? 'active' : ''} href={href}>{children}</a>;
}`,

    // ⑤ 接入数据库 —— 32 行（SQLite + 数据访问层）
    "fs-database": `// 1) 安装数据库驱动（Maximilian 课程用 better-sqlite3，零配置随项目走）
//    npm install better-sqlite3

// initdb.js —— 建表 + 灌入初始数据（只运行一次：node initdb.js）
import sql from 'better-sqlite3';
const db = sql('meals.db');

db.prepare(\`
  CREATE TABLE IF NOT EXISTS meals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    image TEXT NOT NULL,
    summary TEXT NOT NULL,
    instructions TEXT NOT NULL,
    creator TEXT NOT NULL,
    creator_email TEXT NOT NULL
  )
\`).run();

// lib/meals.js —— 数据访问层：页面只调用这里，不直接散落 SQL
import sql from 'better-sqlite3';
const db = sql('meals.db');

export async function getMeals() {
  await new Promise((r) => setTimeout(r, 200));   // 模拟延迟，便于演示 loading
  return db.prepare('SELECT * FROM meals').all();
}

export function getMeal(slug) {
  return db.prepare('SELECT * FROM meals WHERE slug = ?').get(slug);  // 参数化防注入
}`,

    // ⑥ 读取并渲染数据 —— 26 行（Server Component + Suspense + loading）
    "fs-read": `// app/meals/page.js —— 在 Server Component 中直接 await 取数并渲染
import { Suspense } from 'react';
import { getMeals } from '@/lib/meals';
import MealsGrid from '@/components/meals/meals-grid';

async function Meals() {
  const meals = await getMeals();          // 服务端取数，渲染好的 HTML 直接发给浏览器
  return <MealsGrid meals={meals} />;
}

export default function MealsPage() {
  return (
    <main>
      <h1>全部菜谱</h1>
      {/* 用 Suspense 包住慢组件：取数期间先显示 fallback */}
      <Suspense fallback={<p>正在加载菜谱…</p>}>
        <Meals />
      </Suspense>
    </main>
  );
}

// app/meals/loading.js —— 整个路由段的加载态（数据未就绪时自动显示）
export default function MealsLoading() {
  return <p className="loading">菜谱加载中…</p>;
}`,

    // ⑦ 表单写入与数据变更 —— 34 行（Server Action + 校验 + revalidate）
    "fs-write": `// app/meals/share/page.js —— 表单的 action 直接绑定一个 Server Action
import { shareMeal } from '@/lib/actions';

export default function ShareMealPage() {
  return (
    <form action={shareMeal}>           {/* 提交时在服务端运行 shareMeal */}
      <input name="title" required />
      <input name="creator" required />
      <textarea name="instructions" required />
      <button type="submit">发布菜谱</button>
    </form>
  );
}

// lib/actions.js —— Server Action：校验 → 写库 → 重新验证缓存 → 跳转
'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { saveMeal } from './meals';

export async function shareMeal(formData) {
  const meal = {
    title: formData.get('title'),
    creator: formData.get('creator'),
    instructions: formData.get('instructions'),
  };
  // ① 服务端校验输入（绝不信任客户端）
  if (!meal.title?.trim() || !meal.instructions?.trim()) {
    throw new Error('输入不合法');
  }
  await saveMeal(meal);                 // ② 写入数据库
  revalidatePath('/meals');             // ③ 让列表页缓存失效，下次显示新数据
  redirect('/meals');                   // ④ 跳回列表页
}`,

    // ⑧ 加入用户认证 —— 34 行（哈希 + session + cookie + 守卫）
    "fs-auth": `// lib/auth.js —— 认证核心：哈希密码 + 创建会话 + 写 cookie
import { hash, verify } from '@node-rs/argon2';   // 安全的密码哈希算法
import { cookies } from 'next/headers';
import { createSession, validateSession } from './session';

// 注册：把明文密码哈希后再入库（数据库永不保存明文）
export async function registerUser(email, password) {
  const passwordHash = await hash(password);
  const user = await saveUser({ email, password: passwordHash });
  await startSession(user.id);
}

// 登录：取出哈希与输入比对，成功才建会话
export async function loginUser(email, password) {
  const user = await getUserByEmail(email);
  if (!user || !(await verify(user.password, password))) {
    throw new Error('邮箱或密码错误');
  }
  await startSession(user.id);
}

// 会话：服务端生成 sessionId，存进 HttpOnly cookie（防 XSS 窃取）
async function startSession(userId) {
  const session = await createSession(userId);
  cookies().set('session', session.id, { httpOnly: true, secure: true });
}

// 守卫：受保护页面 / 动作先校验会话，未登录则拦截
export async function requireUser() {
  const sessionId = cookies().get('session')?.value;
  const user = await validateSession(sessionId);
  if (!user) throw new Error('请先登录');
  return user;
}`,

    // ⑨ 优化与打磨 —— 30 行（图片 + metadata + error/404 + 通知）
    "fs-polish": `// ① 图片优化：用 next/image 自动压缩、懒加载、按需裁剪尺寸
import Image from 'next/image';
export function MealImage({ src, alt }) {
  return <Image src={src} alt={alt} width={400} height={300} />;
}

// ② SEO：导出 metadata（静态）或 generateMetadata（动态）
export const metadata = {
  title: 'NextFoods · 美食分享',
  description: '浏览并分享来自世界各地的家常菜谱。',
};

// ③ 全局错误边界：app/error.js（必须是 Client Component）
'use client';
export default function Error({ error, reset }) {
  return (
    <main>
      <h1>出错了</h1>
      <button onClick={reset}>重试</button>
    </main>
  );
}

// ④ 404 边界：app/not-found.js（找不到资源时自动渲染）
export default function NotFound() {
  return <h1>页面或菜谱不存在</h1>;
}

// ⑤ 全局通知：用 Context 在发布成功 / 失败时给用户即时反馈
// <NotificationContextProvider> 包裹根布局，任意组件可触发 toast`,

    // ⑩ 构建与部署上线 —— 23 行（build → git → Vercel → CDN）
    "fs-deploy": `# 1) 本地先跑生产构建，提前发现错误、检查产物体积
npm run build          # 生成 .next 优化产物（静态页 + 服务端代码）
npm start              # 本地以生产模式预览，确认一切正常

# 2) 用环境变量管理密钥（绝不把密钥提交进 Git）
# .env.local（仅本地，需加入 .gitignore）
AUTH_SECRET=xxxxx
DATABASE_URL=file:./meals.db

# next.config.mjs —— 只暴露需要给浏览器的公开变量
const nextConfig = {
  env: { SITE_NAME: 'NextFoods' },
};
export default nextConfig;

# 3) 推 Git，由 Vercel 自动构建部署
git init
git add .
git commit -m "feat: NextFoods 全栈应用"
git push origin main   # 连接 Vercel 后，每次 push 自动触发构建

# 4) Vercel 构建成功 → 产物分发到全球 CDN → 🎉 应用正式上线
#    生产域名：https://nextfoods.vercel.app`
};
