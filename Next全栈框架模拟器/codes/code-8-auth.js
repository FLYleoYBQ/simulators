/**
 * 模块八 · 认证 —— 参考代码（Next.js 认证标准）
 *
 * 结构：window.CODE_DATA.auth[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.auth.topics 的键一致。
 * 代码忠于课程认证标准：
 *   - App Router 用 Lucia：lucia 实例、createSession、HttpOnly cookie、validateRequest
 *   - Pages Router 用 next-auth：CredentialsProvider、useSession
 *   - bcrypt 加盐哈希、邮箱唯一校验、服务端/客户端路由守卫、保护 API、改密码
 *   - 安全红线：绝不存明文密码，一律 bcrypt 加盐哈希
 * 行号与 simulators-8-auth.js 中的 codeHL 调用一一对应（每段从第 1 行起算）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.auth = {
    // ① 认证原理（React/Next）—— 23 行
    "auth-theory": `// 认证(Authentication) = 证明"你是谁"，核心是凭证(credential)的发放与校验
// ① 用户提交邮箱 + 密码登录
// ② 服务端校验通过后，创建会话并下发凭证(sessionId 存入 HttpOnly cookie)
// ③ 之后每次请求，浏览器自动带上 cookie；服务端读取并校验，确认身份
// ④ 登出时销毁会话、清除 cookie

// —— 服务端：登录成功后发放凭证 ——
export async function login(email, password) {
  const user = await db.user.findByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new Error('Invalid credentials');         // 凭证错误，拒绝
  }
  const session = await createSession(user.id);      // 创建会话记录
  const cookie = createSessionCookie(session.id);    // 生成 HttpOnly cookie
  return cookie;                                     // 下发给浏览器保存
}

// —— 服务端：后续请求携带 cookie 证明身份 ——
export async function whoAmI(request) {
  const sessionId = request.cookies.get('auth_session');  // 读取凭证
  const { user } = await validateSession(sessionId);      // 校验会话
  return user;   // 校验通过即"已认证"，否则视为游客
}`,

    // ② 用户注册：提取与校验输入 —— 24 行
    "signup-validate": `'use server';
// 注册第一步：从表单提取输入，并在服务端做格式 / 长度校验
export async function signup(prevState, formData) {
  // ① 提取输入
  const email = formData.get('email');
  const password = formData.get('password');

  // ② 服务端校验（永远不要只信任前端校验）
  const errors = {};
  if (!email || !email.includes('@')) {
    errors.email = '请输入有效的邮箱地址';
  }
  if (!password || password.trim().length < 8) {
    errors.password = '密码至少需要 8 个字符';
  }

  // ③ 有错误就回传：保留输入、回显错误
  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  // ④ 校验通过 → 进入下一步：哈希密码并存储
  await createUser(email, password);
}`,

    // ③ 密码哈希 & 正确存储 & 去重 —— 25 行
    "password-hash": `import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';

// 安全存储密码：绝不存明文，用 bcrypt 加盐哈希
export async function createUser(email, password) {
  // ① 邮箱唯一性检查：避免重复注册
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    throw new Error('该邮箱已被注册');
  }

  // ② bcrypt 加盐哈希(cost = 12)：同一密码每次哈希结果都不同
  const hashedPassword = await bcrypt.hash(password, 12);

  // ③ 只存哈希值，绝不存明文密码
  const user = await db.user.create({
    data: { email, password: hashedPassword },
  });
  return user.id;
}

// 登录时用 compare 校验：明文与哈希比对，不可逆向解密
export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}`,

    // ④ Lucia 实例 & next-auth 选型 —— 29 行
    "auth-package": `// ───── App Router：用 Lucia 创建认证实例 ─────
// lib/auth.js
import { Lucia } from 'lucia';
import { adapter } from './db';     // 数据库适配器（管理 user / session 表）

export const lucia = new Lucia(adapter, {
  sessionCookie: {
    expires: false,                 // 会话 cookie 不随浏览器关闭而过期
    attributes: { secure: process.env.NODE_ENV === 'production' },
  },
  getUserAttributes: (attr) => ({ email: attr.email }),
});

// ───── Pages Router：用 next-auth 配置 Credentials Provider ─────
// pages/api/auth/[...nextauth].js
import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

export default NextAuth({
  providers: [
    CredentialsProvider({
      async authorize(credentials) {
        const user = await verifyUser(credentials.email, credentials.password);
        return user || null;        // 返回 user 即登录成功，null 失败
      },
    }),
  ],
  session: { strategy: 'jwt' },
});`,

    // ⑤ session 与 cookie 配置 —— 18 行
    "session-cookie": `import { lucia } from '@/lib/auth';
import { cookies } from 'next/headers';

// 登录成功后：创建 session 记录 + 把 sessionId 写入 HttpOnly cookie
export async function startSession(userId) {
  // ① 在数据库创建一条会话记录，返回带 id 的 session
  const session = await lucia.createSession(userId, {});

  // ② 由 sessionId 生成 cookie（含名称、值与安全属性）
  const sessionCookie = lucia.createSessionCookie(session.id);

  // ③ 写入响应 cookie；HttpOnly 让前端 JS 读不到，防 XSS 窃取
  cookies().set(
    sessionCookie.name,
    sessionCookie.value,
    sessionCookie.attributes,   // { httpOnly, secure, sameSite, path, maxAge }
  );
}`,

    // ⑥ 验证会话 & 管理会话 —— 26 行
    "verify-session": `import { lucia } from '@/lib/auth';
import { cookies } from 'next/headers';
import { cache } from 'react';

// 每次请求：读取 cookie 中的 sessionId 并校验会话是否有效
export const validateRequest = cache(async () => {
  // ① 从请求 cookie 中取出 sessionId
  const sessionId = cookies().get(lucia.sessionCookieName)?.value ?? null;
  if (!sessionId) {
    return { user: null, session: null };   // 无凭证 = 游客
  }

  // ② 校验会话：查库确认 session 存在且未过期
  const { session, user } = await lucia.validateSession(sessionId);

  // ③ 会话被刷新或失效时，同步更新 / 清除 cookie
  if (session && session.fresh) {
    const c = lucia.createSessionCookie(session.id);
    cookies().set(c.name, c.value, c.attributes);
  }
  if (!session) {
    const c = lucia.createBlankSessionCookie();
    cookies().set(c.name, c.value, c.attributes);
  }
  return { user, session };
});`,

    // ⑦ 路由保护（客户端/服务端守卫）—— 29 行
    "route-protect": `// ───── 服务端守卫：渲染前校验，未登录直接重定向 ─────
// app/dashboard/page.js (Server Component)
import { redirect } from 'next/navigation';
import { validateRequest } from '@/lib/auth';

export default async function DashboardPage() {
  const { user } = await validateRequest();
  if (!user) {
    redirect('/login');          // 未登录：渲染前就跳走，不泄露页面内容
  }
  return <h1>欢迎，{user.email}</h1>;
}

// ───── 客户端守卫：组件挂载后检查 session 再跳转 ─────
// app/profile/guard.js (Client Component)
'use client';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function ClientGuard({ children }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  if (status === 'loading') return <p>加载中…</p>;
  if (!session) {
    router.push('/login');       // 客户端在挂载后检查并跳转
    return null;
  }
  return children;
}`,

    // ⑧ 登录 / 登出 —— 28 行
    "login-logout": `'use server';
import { lucia, validateRequest } from '@/lib/auth';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

// ───── 登录：校验凭证 → 建会话 → 下发 cookie ─────
export async function login(prevState, formData) {
  const email = formData.get('email');
  const password = formData.get('password');
  const user = await verifyUser(email, password);    // 校验邮箱 + 密码
  if (!user) {
    return { error: '邮箱或密码错误' };
  }
  const session = await lucia.createSession(user.id, {});
  const c = lucia.createSessionCookie(session.id);
  cookies().set(c.name, c.value, c.attributes);       // 建立登录态
  redirect('/');
}

// ───── 登出：销毁 session → 清除 cookie ─────
export async function logout() {
  const { session } = await validateRequest();
  if (!session) return { error: '未登录' };
  await lucia.invalidateSession(session.id);          // 销毁服务端会话
  const c = lucia.createBlankSessionCookie();         // 生成空白 cookie
  cookies().set(c.name, c.value, c.attributes);       // 覆盖清除浏览器 cookie
  redirect('/login');
}`,

    // ⑨ 保护 API 路由 & 改密码 —— 26 行
    "protect-api-changepw": `import { validateRequest } from '@/lib/auth';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';

// ───── 保护 API 路由：先校验 session，再处理业务 ─────
// app/api/account/route.js
export async function POST(request) {
  // ① 守卫：未登录直接 401，绝不执行后续逻辑
  const { user } = await validateRequest();
  if (!user) {
    return Response.json({ error: '未授权' }, { status: 401 });
  }

  // ② 改密码：必须先校验旧密码
  const { oldPassword, newPassword } = await request.json();
  const record = await db.user.findUnique({ where: { id: user.id } });
  const ok = await bcrypt.compare(oldPassword, record.password);
  if (!ok) {
    return Response.json({ error: '旧密码不正确' }, { status: 400 });
  }

  // ③ 哈希新密码后更新（依然绝不存明文）
  const newHash = await bcrypt.hash(newPassword, 12);
  await db.user.update({ where: { id: user.id }, data: { password: newHash } });
  return Response.json({ ok: true });
}`
};
