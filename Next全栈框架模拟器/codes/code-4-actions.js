/**
 * 模块四 · Server Actions 与表单 —— 参考代码（Next.js App Router）
 *
 * 结构：window.CODE_DATA.actions[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.actions.topics 的键一致。
 * 代码忠于 Next.js 标准：'use server'、form action、useFormStatus、
 * useActionState(useFormState)、useOptimistic、revalidatePath/Tag、slugify、xss。
 * 行号与 simulators-4-actions.js 中的 codeHL 调用一一对应。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.actions = {
    // ① 表单与变更选项分析（22 行）
    "mutation-options": `// 数据变更（mutation）有两种主流方案，Next 推荐方案 B
// ───── 方案 A：API 路由 + 客户端 fetch（传统、样板多） ─────
// app/api/posts/route.js
export async function POST(request) {
  const data = await request.json();   // 手动解析请求体
  await db.posts.create(data);         // 写入数据库
  return Response.json({ ok: true });  // 手动返回响应
}
// 客户端组件里还要自己写 fetch、序列化、错误处理
async function submit(formData) {
  await fetch('/api/posts', {
    method: 'POST',
    body: JSON.stringify(Object.fromEntries(formData)),
  });
}

// ───── 方案 B：Server Actions（无需 API 端点，推荐） ─────
async function createPost(formData) {
  'use server';                        // 标记：只在服务端运行
  await db.posts.create({ title: formData.get('title') });
}
// <form action={createPost}> —— 提交即在服务端执行，省去整条 API 链路`,

    // ② Server Actions 表单提交（21 行）
    "server-actions": `// app/blog/new/page.js —— Server Component 内联定义 Server Action
import { db } from '@/lib/db';

export default function NewPostPage() {
  // 'use server' 指令让这个异步函数只在服务端执行
  async function createPost(formData) {
    'use server';
    const title = formData.get('title');       // 读取表单字段
    const content = formData.get('content');
    await db.posts.create({ title, content }); // 直接写库，无需 API
  }

  // form 的 action 直接绑定 Server Action，提交即触发往返
  return (
    <form action={createPost}>
      <input name="title" />
      <textarea name="content" />
      <button type="submit">发布</button>
    </form>
  );
}`,

    // ③ Server Actions 独立文件存放（23 行）
    "actions-separate": `// actions/posts.js —— 文件顶部一行 'use server'，整个文件都是 Server Actions
'use server';
import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function createPost(formData) {
  const title = formData.get('title');
  await db.posts.create({ title });
  revalidatePath('/blog');           // 变更后刷新缓存
}

// app/blog/form.js —— Client Component 安全导入并使用
'use client';
import { createPost } from '@/actions/posts';

export default function PostForm() {
  // 客户端组件不能内联定义 Server Action，但可以导入独立文件里的
  return (
    <form action={createPost}>
      <input name="title" />
      <button type="submit">提交</button>
    </form>
  );
}`,

    // ④ 图片选择器 & 上传存储（26 行）
    "image-upload": `'use client';
import { useState } from 'react';

// ① 客户端：自定义图片选择器，选图后本地预览
export default function ImagePicker() {
  const [preview, setPreview] = useState();
  function handleChange(event) {
    const file = event.target.files[0];              // 拿到 File 对象
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result); // 生成 base64 预览
    reader.readAsDataURL(file);
  }
  return (
    <>
      {preview && <img src={preview} alt="预览" />}
      <input type="file" name="image" accept="image/png, image/jpeg"
             onChange={handleChange} />
    </>
  );
}

// ② 服务端 Action：接收 File → 存盘 → 把路径写库
export async function saveMeal(formData) {
  'use server';
  const image = formData.get('image');               // 取出 File 对象
  const bytes = Buffer.from(await image.arrayBuffer());
  const path = \`public/images/\${Date.now()}-\${image.name}\`;
  await fs.writeFile(path, bytes);                   // 写入磁盘/云存储
  await db.meals.create({ image: path.slice(6) });   // 路径入库（非文件本身）
}`,

    // ⑤ slug 生成 & XSS 防护（19 行）
    "slug-xss": `import slugify from 'slugify';
import xss from 'xss';

export async function savePost(formData) {
  'use server';
  const title = formData.get('title');

  // slug：把标题转成 URL 友好的标识（小写、用连字符连接）
  const slug = slugify(title, { lower: true });  // "Hello World" -> "hello-world"

  // XSS 清洗：剔除用户富文本里的恶意 <script>/onerror 等
  const rawContent = formData.get('content');
  const safeContent = xss(rawContent);

  await db.posts.create({
    slug,                 // 作为唯一、安全的 URL 段
    title,
    content: safeContent, // 清洗后的安全内容才入库
  });
}`,

    // ⑥ useFormStatus 提交状态（21 行）
    "useformstatus": `'use client';
import { useFormStatus } from 'react-dom';

// useFormStatus 必须在 <form> 的「子组件」里调用，才能读到所属表单状态
function SubmitButton() {
  const { pending } = useFormStatus();   // pending：是否正在提交
  return (
    <button type="submit" disabled={pending}>
      {pending ? '提交中…' : '发布'}
    </button>
  );
}

// 父表单：提交期间 SubmitButton 自动进入 pending（无需手写 state）
export default function PostForm({ action }) {
  return (
    <form action={action}>
      <input name="title" />
      <SubmitButton />
    </form>
  );
}`,

    // ⑦ useFormState 服务端校验（26 行）
    "useformstate": `'use client';
import { useActionState } from 'react';   // 旧称 useFormState
import { createPost } from '@/actions/posts';

export default function PostForm() {
  // state = Action 的返回值；formAction 包装后交给 <form>
  const [state, formAction] = useActionState(createPost, { errors: null });

  return (
    <form action={formAction}>
      {/* 服务端回传 enteredValues，保留用户已填内容 */}
      <input name="title" defaultValue={state.enteredValues?.title} />
      {/* 校验失败时回传 errors，在此回显 */}
      {state.errors && <ul>{state.errors.map(e => <li key={e}>{e}</li>)}</ul>}
      <button type="submit">提交</button>
    </form>
  );
}

// actions/posts.js —— Action 多收一个 prevState 参数
export async function createPost(prevState, formData) {
  'use server';
  const title = formData.get('title');
  if (!title || title.trim() === '') {              // 服务端校验
    return { errors: ['标题不能为空'], enteredValues: { title } };
  }
  await db.posts.create({ title });
}`,

    // ⑧ Server Action 替代触发方式（24 行）
    "action-trigger": `'use client';
import { useTransition } from 'react';
import { likePost } from '@/actions/posts';

export default function LikeButton({ postId }) {
  const [isPending, startTransition] = useTransition();

  // 方式①：非表单场景，用 startTransition 手动调用 Action
  function handleLike() {
    startTransition(async () => {
      await likePost(postId);
    });
  }

  // 方式②：用 bind 预先绑定参数，再交给 form action
  const likeWithId = likePost.bind(null, postId);

  return (
    <>
      <button onClick={handleLike} disabled={isPending}>👍 点赞</button>
      <form action={likeWithId}>
        <button type="submit">表单方式点赞</button>
      </form>
    </>
  );
}`,

    // ⑨ 缓存重新验证 revalidate（19 行）
    "revalidate": `'use server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { db } from '@/lib/db';

export async function createPost(formData) {
  await db.posts.create({ title: formData.get('title') });

  // 生产构建会缓存静态页；变更后必须主动失效，否则一直显示旧数据
  revalidatePath('/blog');     // 按路径失效：下次访问 /blog 时重新生成
  // revalidateTag('posts');   // 或按标签失效（与下面 fetch 的 tag 对应）
}

// 读取端给 fetch 打标签，便于按 tag 精准失效
export async function getPosts() {
  const res = await fetch('https://api.example.com/posts', {
    next: { tags: ['posts'] },
  });
  return res.json();
}`,

    // ⑩ 乐观更新 useOptimistic（21 行）
    "optimistic": `'use client';
import { useOptimistic } from 'react';
import { addVote } from '@/actions/posts';

export default function VoteButton({ post }) {
  // useOptimistic：在 Action 完成前先「乐观」更新 UI
  const [optimisticVotes, addOptimistic] = useOptimistic(
    post.votes,
    (current, amount) => current + amount,   // 乐观更新规则
  );

  async function handleVote() {
    addOptimistic(1);          // ① 立即把 UI +1（不等服务端）
    await addVote(post.id);    // ② 真正提交；失败时 React 自动回滚
  }

  return (
    <button onClick={handleVote}>
      👍 {optimisticVotes}
    </button>
  );
}`
};
