/**
 * 模块七 · 图片与元数据优化 —— 参考代码（Next.js App Router）
 *
 * 结构：window.CODE_DATA.images[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.images.topics 的键一致：
 *   next-image / image-size / image-fill / image-loader / metadata
 * 代码忠于 Next.js 标准：import Image from 'next/image'、width/height/priority/fill/sizes、
 *   自定义 loader（Cloudinary）、export const metadata、export async function generateMetadata、
 *   布局与页面 metadata 合并覆盖。
 * 行号与 simulators-7-images.js 中的 codeHL 调用一一对应（1-based，勿越界）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.images = {
    // ① Next Image 组件原理与用法：原生 <img> vs next/image（19 行）
    "next-image": `// app/page.js —— 原生 <img> vs next/image 对比
import Image from 'next/image';            // 从 next/image 导入 Image 组件
import logo from '@/assets/logo.png';      // 静态导入：构建时分析出宽高

export default function Page() {
  return (
    <>
      {/* 原生标签：不优化，需手写懒加载/响应式，易布局抖动 */}
      <img src="/logo.png" alt="Logo" />

      {/* next/image：自动懒加载 + 响应式 srcset + 现代格式(WebP/AVIF) */}
      <Image
        src={logo}            // 静态导入对象，自带 width/height
        alt="Logo"
        placeholder="blur"    // 加载时先显示模糊占位，防止布局抖动(CLS)
      />
    </>
  );
}`,

    // ② 控制尺寸 & priority & 未知尺寸：三种确定尺寸的方式（23 行）
    "image-size": `// 三种确定 next/image 尺寸的方式
import Image from 'next/image';
import hero from '@/assets/hero.png';     // 静态导入

export default function Page() {
  return (
    <>
      {/* ① 静态导入：自动带 width/height，无需手写 */}
      <Image src={hero} alt="Hero" priority />  {/* priority 预加载首屏关键图 */}

      {/* ② 远程图片：必须显式声明 width/height，避免布局抖动 */}
      <Image
        src="https://cdn.example.com/p.jpg"
        alt="Remote"
        width={800}
        height={600}
      />

      {/* ③ 尺寸未知：用 fill 让图片填满父容器（见下一节） */}
      <Image src="/unknown.jpg" alt="Unknown" fill />
    </>
  );
}`,

    // ③ fill 属性与 CSS：填满相对定位父容器 + object-fit（17 行）
    "image-fill": `// fill：填满相对定位的父容器，配 object-fit 控制裁剪
import Image from 'next/image';

export default function Avatar() {
  return (
    // 父容器必须有定位(relative) 与明确尺寸，fill 才知道填多大
    <div style={{ position: 'relative', width: '200px', height: '200px' }}>
      <Image
        src="https://cdn.example.com/user.jpg"
        alt="User"
        fill                      // 不写 width/height，绝对定位铺满父容器
        sizes="200px"             // 告知浏览器实际显示宽度，挑选合适 srcset
        style={{ objectFit: 'cover' }}  // cover 裁剪填满 / contain 完整不裁
      />
    </div>
  );
}`,

    // ④ 图片 loader 与 Cloudinary：自定义 loader 改写 URL（23 行）
    "image-loader": `// 自定义 loader：把 src 改写成 Cloudinary 按需裁剪的 URL
import Image from 'next/image';

// loader 接收 {src, width, quality}，返回最终请求的图片 URL
function cloudinaryLoader({ src, width, quality }) {
  const params = ['f_auto', 'c_limit', \`w_\${width}\`, \`q_\${quality || 'auto'}\`];
  // f_auto 自动选格式 / c_limit 限宽 / w_ 宽度 / q_ 质量
  return \`https://res.cloudinary.com/demo/image/upload/\${params.join(',')}\${src}\`;
}

export default function Banner() {
  return (
    <Image
      loader={cloudinaryLoader}   // 用自定义 loader 取代 Next 默认优化器
      src="/banner.jpg"           // 会被传入 loader 的 src 参数
      alt="Banner"
      width={1200}
      height={400}
    />
  );
}

// 也可在 next.config.js 用 loaderFile 指向该函数做全局配置`,

    // ⑤ 静态/动态/布局元数据：metadata 对象 + generateMetadata + 合并覆盖（19 行）
    "metadata": `// app/layout.js —— 布局级静态 metadata（作用于所有子页，可被覆盖）
export const metadata = {
  title: { default: 'My Site', template: '%s | My Site' }, // 模板：子页标题套壳
  description: '一个用 Next.js 构建的站点',
};

// app/blog/page.js —— 页面级静态 metadata（合并并覆盖布局的同名字段）
export const metadata = {
  title: 'Blog',          // 经模板渲染为 "Blog | My Site"
};

// app/blog/[slug]/page.js —— 动态 metadata：按参数/请求数据生成
export async function generateMetadata({ params }) {
  const post = await getPost(params.slug);   // 运行时取数据
  return {
    title: post.title,
    openGraph: { images: [post.cover] },     // 社交分享卡片图
  };
}`
};
