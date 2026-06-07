/**
 * 模块十二 · 工具·调试·命令行·Git·部署 —— 参考代码
 *
 * 结构：window.CODE_DATA.devtools[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.devtools.topics 的键一致。
 * 代码可能是 JS / HTML / CSS / 命令行片段（取自 Jonas 课程第 01/05/06/17/19/20 章）。
 * 注意：本文件用模板字面量存代码，内部反引号需写成 \`，${} 需写成 \${}。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.devtools = {
    "editor-prettier": `// VS Code 配置 Prettier：保存即自动格式化，统一团队代码风格
// 第 1 步：扩展面板搜索并安装 Prettier - Code formatter
// 第 2 步：设置默认格式化器为 esbenp.prettier-vscode
// 第 3 步：勾选 Format On Save（保存时自动格式化）

// 在项目根目录新建 .prettierrc 配置文件（JSON 格式）：
{
  "singleQuote": true,   // 用单引号代替默认的双引号
  "arrowParens": "avoid" // 单参数箭头函数省略括号
}

// 保存后 Prettier 会把 "x" 改成 'x'，(a) => a 改成 a => a
const calcAge = birthYear => 2037 - birthYear;`,

    "node-setup": `# 终端命令：搭建本地开发环境（在 VS Code 集成终端执行）

# 1) 验证 Node.js 是否安装成功，能输出版本号即成功
node -v

# 2) 用 npm 全局安装 live-server（Mac 前面要加 sudo）
npm install live-server -g

# 3) 在项目文件夹启动 live-server，自动在浏览器打开 index.html
live-server

# 修改并保存任意文件后，浏览器会自动重新加载，无需手动刷新`,

    "how-to-learn": `// 学习编程的核心方法（课程「Learning How to Code」）
// 1) 设定具体、可衡量、现实、有时限的目标
// 2) 不要只复制代码——亲手敲、真正理解后再前进
// 3) 强化（Reinforcement）：学完立刻用小练习巩固

// 示例：刚学完函数，就为自己的生活写一个函数来强化
function gradesAverage(grades) {
  let sum = 0;
  for (let i = 0; i < grades.length; i++) sum += grades[i];
  return sum / grades.length; // 立刻动手用，知识才会留在脑子里
}
console.log(gradesAverage([88, 92, 79])); // 主动练习胜过被动观看`,

    "think-like-dev": `// 像开发者一样思考：四步解题框架（理解→拆分→研究→伪代码）
// 任务：写一个函数，反转传入的字符串 / 数字 / 数组

// 伪代码（pseudocode）：给人看的非正式描述，不是真正的 JS
// FUNCTION reverse(value)
//   IF type 不是 string/number/array THEN return value
//   IF value 是 string THEN 反转字符串
//   IF value 是 number THEN 反转数字
//   IF value 是 array  THEN 反转数组
//   RETURN 反转后的 value

function reverse(value) {
  if (typeof value === 'string') return value.split('').reverse().join('');
  return value; // 其余类型按同样思路逐一实现
}
console.log(reverse('hello')); // olleh`,

    "use-google-mdn": `// 用 Google / StackOverflow / MDN 解决真实问题
// 任务：给定一天温度数组，求温度振幅（最高 - 最低），忽略传感器错误
const temps = [3, -2, -6, -1, 'error', 9, 13, 17, 15, 14, 9, 5];

function calcTempAmplitude(temps) {
  let max = temps[0]; // 先假设第一个元素是最大值
  let min = temps[0]; // 先假设第一个元素是最小值
  for (let i = 0; i < temps.length; i++) {
    const curTemp = temps[i];
    if (typeof curTemp !== 'number') continue; // 忽略传感器错误
    if (curTemp > max) max = curTemp; // 发现更大值就更新
    if (curTemp < min) min = curTemp; // 发现更小值就更新
  }
  return max - min; // 振幅 = 最高 - 最低
}
console.log(calcTempAmplitude(temps)); // 23`,

    "debugging": `// 调试流程：识别 → 复现 → 定位 → 修复 → 防止
// 智能温度计：把摄氏度转开尔文（Kelvin = 摄氏度 + 273）
const measureKelvin = function () {
  const measurement = {
    type: 'temp',
    unit: 'celsius',
    value: prompt('摄氏度数？'), // 坑：prompt 永远返回字符串
  };
  // BUG：value 是字符串，+ 会做拼接而非加法 → 10 + 273 得到 '10273'
  const kelvin = measurement.value + 273;
  return kelvin;
};
// 定位后修复：用 Number(measurement.value) 把字符串转成数字
console.log(measureKelvin());`,

    "console-breakpoints": `// 用控制台与断点调试
const measurement = { type: 'temp', unit: 'celsius', value: 10 };

// 1) console 系列：普通日志 / 警告 / 错误 / 表格
console.log(measurement.value); // 普通输出
console.warn('这是一条警告');    // 黄色警告
console.error('这是一条错误');   // 红色错误
console.table(measurement);     // 以表格形式展示对象

// 2) debugger 语句：浏览器执行到此处会自动暂停，进入调试器
const kelvin = Number(measurement.value) + 273;
debugger; // 在此冻结，可逐行单步、查看每个变量的值
console.log(kelvin);`,

    "ai-tools": `// AI 工具（ChatGPT / Copilot / Cursor）的正确用法
// 工作流：理解问题 → 拆分 → 写清晰 Prompt → 审查测试 → 才整合

// 反例：不理解就照搬，AI 代码常藏 bug，会让你只会复制粘贴
// 正例：把 AI 当助手而非替代——只用它做重复、无脑的样板代码

// 一个具体而清晰的 Prompt 示例（提供语言、目标、风格上下文）：
const aiPrompt = \`用 JavaScript 写一个函数：
输入一个数字数组，返回其中的最大值；
要求用 for 循环实现，不用内置 Math.max，并加中文注释。\`;

// 关键：AI 生成后必须自己看懂、亲自测试，确认 100% 正确再用
console.log(aiPrompt);`,

    "html-structure": `<!DOCTYPE html>            <!-- 声明这是 HTML5 文档 -->
<html lang="zh">           <!-- 根元素，lang 指定语言 -->
  <head>                   <!-- 头部：页面设置，不显示在页面上 -->
    <meta charset="UTF-8" />
    <title>学习 HTML 与 CSS</title>  <!-- 标签页标题 -->
  </head>
  <body>                   <!-- 主体：页面上可见的内容 -->
    <h1>JavaScript 很有趣</h1>      <!-- 一级标题 -->
    <p>这是一个段落元素。</p>        <!-- 段落 -->
  </body>
</html>`,

    "attributes-classes-ids": `<!-- 属性(attribute)描述元素；class 与 id 用于标识元素 -->
<body>
  <p class="first">
    访问我的 <a href="https://example.com">主页</a>  <!-- href 指定链接地址 -->
  </p>
  <!-- img 用 src 指定图片地址；id 必须全页唯一 -->
  <img src="course.jpg" id="course-image" />
  <!-- class 可重复使用，id 唯一；CSS/JS 都靠它们选元素 -->
  <form id="your-name">
    <input type="text" placeholder="你的名字" />
    <button>提交</button>
  </form>
</body>`,

    "css-basics": `/* CSS：选择器 + 声明块（属性: 值）为元素设置样式 */
body {
  background-color: #f7f7f7; /* 背景色 */
  font-family: Arial;        /* 字体（会被子元素继承）*/
  font-size: 20px;           /* 字号 */
}
h1 {
  font-size: 40px;           /* 元素选择器覆盖默认字号 */
}
.first {                     /* 类选择器：点 + 类名 */
  color: red;
}
#your-name {                 /* id 选择器：井号 + id */
  border: 5px solid #444;    /* 简写属性：宽度 样式 颜色 */
}`,

    "css-box-model": `/* CSS 盒模型：每个元素 = content + padding + border + margin */
* {
  margin: 0;               /* 全局重置外边距 */
  padding: 0;              /* 全局重置内边距 */
  box-sizing: border-box;  /* 让 width 包含 padding 与 border */
}
.box {
  width: 400px;            /* content 内容区宽度 */
  padding: 25px;           /* padding：内容与边框间的内部留白 */
  border: 5px solid #444;  /* border：包住 padding 与内容的边框 */
  margin: 30px;            /* margin：盒子之间的外部空隙 */
}
/* 背景填充 content+padding+border（填充区），但不含 margin */`,

    "command-line": `# 命令行简介：在文件系统中导航与操作（Unix / Windows）
ls                    # 列出当前文件夹内容（Windows 用 dir）
cd ..                 # 进入上一级目录（.. 表示父目录）
cd 13-advanced        # 进入子目录（按 Tab 可自动补全）
clear                 # 清空终端屏幕

mkdir test            # 新建文件夹 test（make directory）
touch index.html app.js   # 新建文件（Windows 用 edit），可一次多个
mv app.js ..          # 把 app.js 移动到父目录（move）
rm app.js             # 删除文件（Windows 用 del）
rm -R test            # 递归删除文件夹（-R 表示递归）`,

    "netlify-deploy": `# 用 Netlify 简单部署（拖拽方式发布静态站点）

# 1) 先用 Parcel 生成生产环境最终包（压缩、去除死代码）
npm run build
# 等价命令：parcel build index.html --dist-dir dist

# 2) 构建产物输出到 dist 文件夹（压缩后可直接上线）
#    Netlify 只托管纯前端：HTML / CSS / JS / 图片，无数据库

# 3) 打开 netlify.com，把 dist 文件夹拖拽到页面即部署完成
#    自动获得 HTTPS（SSL 证书）与全球 CDN 加速
echo "拖拽 dist 文件夹到 Netlify 即发布"`,

    "git-github-setup": `# 配置 Git 与 GitHub（每台电脑只需配置一次）

# 1) 安装 Git 后，验证版本号
git --version

# 2) 全局配置用户名与邮箱（与 GitHub 账号一致）
git config --global user.name "Jonas Schmedtmann"
git config --global user.email "you@example.com"

# 3) 在项目根目录初始化本地仓库
git init   # 输出：Initialized empty Git repository

# 4) 到 github.com 注册账号，用于把本地仓库存到云端`,

    "git-basics": `# Git 基础：工作区 → 暂存区 → 仓库 三区流转

# .gitignore 列出不纳入仓库的文件/夹（如 node_modules、dist）
echo "node_modules/" > .gitignore

git status          # 查看状态：哪些是未跟踪/已修改文件
git add -A          # 把所有改动添加到暂存区（staging area）
git commit -m "initial commit"   # 提交快照到仓库，附信息
git log             # 查看提交历史（每条有唯一 ID），按 q 退出

# 回到上一次提交（丢弃工作区改动）
git reset --hard HEAD`,

    "push-to-github": `# 推送到 GitHub：把本地仓库同步到远程仓库

# 1) 在 GitHub 网页新建空仓库后，复制它给出的这行命令
#    添加名为 origin 的远程地址（标准名字就叫 origin）
git remote add origin https://github.com/you/forkify.git

# 2) 首次推送 master 分支到远程 origin
git push origin master   # 之后改完代码同样 add → commit → push

# 3) 在另一台电脑可用 pull 把云端代码取回本地
git pull origin master`,

    "netlify-ci": `# 用 Netlify 配置持续集成（CI/CD）：push 即自动构建部署

# package.json 里定义构建脚本，Netlify 会运行它：
#   "scripts": { "build": "parcel build index.html --dist-dir dist" }

# 在 Netlify 后台「Link site to Git」连接 GitHub 仓库，并设置：
#   Build command:     npm run build   （构建命令）
#   Publish directory: dist            （发布目录）

# 此后本地改完代码，只需以下三步，线上站点自动更新：
git add -A
git commit -m "cleaned up controller"
git push origin master   # 触发 Netlify 自动构建 + 部署`,

    "where-to-go": `// 后续学习方向（课程「Where to Go from Here」）
// 1) 持续练习：自己想小项目、做编程挑战、重建课程项目
// 2) 学框架/库：React、Angular、Vue —— 构建更复杂的应用
// 3) 学后端：Node.js、数据库，成为全栈开发者
// 4) 工程化技能：版本控制(Git)、测试、构建工具
// 5) 永不停止学习——前端变化很快，要持续跟进

const roadmap = ['练习项目', 'React/Vue', 'Node 后端', 'TypeScript', '测试与工程化'];
roadmap.forEach((step, i) => console.log(\`第 \${i + 1} 步：\${step}\`));
// 关键：课程只是开始，亲手构建项目才能真正成长`
};
