/**
 * 模块六 · DOM 操作与事件 —— 参考代码（JavaScript）
 *
 * 结构：window.CODE_DATA.domevents[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.domevents.topics 的键一致。
 * 注意：本文件用模板字面量存代码，内部反引号需写成 \`，${} 需写成 \${}。
 * 课程来源：第 07 章（Guess My Number / Modal）+ 第 13 章（Bankist Website）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.domevents = {
    "what-is-dom": `// DOM = Document Object Model：HTML 的对象化树形表示
// 浏览器加载 HTML 时自动构建 DOM 树，每个元素是一个节点对象
// document 是入口对象，是树最顶端的特殊对象

// 通过 document 访问 DOM，再读取元素文本
console.log(document.querySelector('.message').textContent);
// 'Start guessing...'

// DOM 并不是 JavaScript 语言本身的一部分
// 它属于浏览器实现的 Web API（库），自动可用
// 所以同样的 DOM 操作在各浏览器中表现一致`,

    "selecting-manipulating": `// 1) 选择元素：document.querySelector 返回第一个匹配元素
// 2) 读取内容：.textContent
console.log(document.querySelector('.message').textContent);

// 设置（写入）元素内容：用 = 赋新值
document.querySelector('.message').textContent = '🎉 Correct Number!';

// 普通元素读写文本用 textContent
document.querySelector('.number').textContent = 13;
document.querySelector('.score').textContent = 10;

// 输入框 <input> 用 value 读写它的值
console.log(document.querySelector('.guess').value); // 读取
document.querySelector('.guess').value = 23;          // 写入`,

    "handling-click": `// 事件：页面上发生的事，如点击、移动、按键
// 事件监听器：等待某事件发生后执行回调（事件处理器）

// 1) 先选中事件发生的元素（Check 按钮）
document.querySelector('.check').addEventListener('click', function () {
  // 2) 点击时读取输入框的值（界面取值通常是字符串）
  const guess = Number(document.querySelector('.guess').value);
  console.log(guess, typeof guess);

  // 3) 第一个场景：没有输入
  if (!guess) {
    document.querySelector('.message').textContent = '⛔️ No number!';
  }
});`,

    "manipulating-css": `// DOM 也包含 CSS 样式，可用 JS 动态修改

// 选中要操作的元素（整个页面用 body）
// 通过 .style.属性名 设置内联样式
// 注意：属性名用驼峰式（background-color → backgroundColor）
document.querySelector('body').style.backgroundColor = '#60b347';

// 值必须是字符串，且带单位
document.querySelector('.number').style.width = '30rem';

// 这些样式作为「内联样式」直接写到元素的 style 属性上
// 不会修改 CSS 文件本身
console.log(document.querySelector('body').style.backgroundColor);`,

    "handling-keypress": `// 键盘事件是全局事件，通常监听在整个 document 上
// 三种键盘事件：keydown / keypress / keyup，常用 keydown

document.addEventListener('keydown', function (e) {
  // 事件对象 e 包含本次事件的所有信息
  console.log(e.key); // 被按下的键名，如 'Escape' / 'Enter'

  // 用 e.key 判断按了哪个键
  if (e.key === 'Escape') {
    // 仅当弹窗可见（不含 hidden 类）时才关闭
    if (!modal.classList.contains('hidden')) {
      closeModal();
    }
  }
});`,

    "how-dom-works": `// DOM API 内部按节点类型组织，靠「继承」共享方法
// EventTarget（最顶层）
//   ├─ Node（每个节点都是 Node）
//   │    ├─ Element → HTMLElement → HTMLButtonElement ...
//   │    ├─ Text（文本节点）
//   │    ├─ Comment（注释节点）
//   │    └─ Document（document 也是一种节点）
//   └─ Window

// 因为继承，addEventListener 对所有节点都可用
document.querySelector('.btn').addEventListener('click', function () {
  console.log('每种节点都继承自 EventTarget，故都能监听事件');
});`,

    "select-create-delete": `// —— 选择 ——
const header = document.querySelector('.header');
const allSections = document.querySelectorAll('.section'); // NodeList
console.log(document.getElementById('section--1'));         // 按 id
const allButtons = document.getElementsByTagName('button'); // 动态 HTMLCollection

// —— 创建 ——
const message = document.createElement('div');     // 创建但还不在 DOM 中
message.classList.add('cookie-message');
message.innerHTML = 'We use cookies. <button class="btn">Got it!</button>';

// —— 插入 ——
header.prepend(message); // 作为第一个子元素
header.append(message);  // 移动到最后一个子元素（元素唯一）

// —— 删除 ——
document.querySelector('.btn').addEventListener('click', function () {
  message.remove();
});`,

    "styles-attributes-classes": `// —— 样式 ——
const logo = document.querySelector('.nav__logo');
message.style.backgroundColor = '#37383d';        // 设置内联样式
console.log(getComputedStyle(message).height);    // 读取最终计算样式
// 修改 CSS 自定义属性（变量）
document.documentElement.style.setProperty('--color-primary', 'orangered');

// —— 属性 ——
console.log(logo.alt, logo.src);                   // 标准属性
console.log(logo.getAttribute('src'));             // 相对 URL
logo.setAttribute('company', 'Bankist');           // 自定义属性
console.log(logo.dataset.versionNumber);           // data-version-number

// —— 类 ——
logo.classList.add('c');     logo.classList.remove('c');
logo.classList.toggle('c');  console.log(logo.classList.contains('c'));`,

    "smooth-scrolling": `const btnScrollTo = document.querySelector('.btn--scroll-to');
const section1 = document.querySelector('#section--1');

btnScrollTo.addEventListener('click', function (e) {
  // 旧方法：手动计算坐标后 scrollTo
  const s1coords = section1.getBoundingClientRect();
  window.scrollTo({
    left: s1coords.left + window.pageXOffset,
    top: s1coords.top + window.pageYOffset, // 相对页面顶部的绝对位置
    behavior: 'smooth',
  });

  // 现代方法（推荐）：一行搞定平滑滚动
  section1.scrollIntoView({ behavior: 'smooth' });
});`,

    "event-types-handlers": `const h1 = document.querySelector('h1');

// 方式 1：addEventListener（推荐，可加多个、可移除）
const alertH1 = function (e) {
  alert('You are reading the heading!');
  // 监听一次后移除
  h1.removeEventListener('mouseenter', alertH1);
};
h1.addEventListener('mouseenter', alertH1);

// 方式 2：on-事件属性（旧式，会被覆盖）
h1.onmouseenter = function (e) {
  alert('onmouseenter 老式写法');
};

// 一段时间后移除监听器
setTimeout(() => h1.removeEventListener('mouseenter', alertH1), 3000);`,

    "event-propagation": `// 事件传播三阶段：捕获(下行) → 目标 → 冒泡(上行)
const randomColor = () =>
  \`rgb(\${Math.random() * 255},\${Math.random() * 255},\${Math.random() * 255})\`;

// 给链接、其父容器、导航栏都加同名处理器
document.querySelector('.nav__link').addEventListener('click', function (e) {
  this.style.backgroundColor = randomColor();
  console.log('LINK', e.target, e.currentTarget); // target=源头, currentTarget=this
  // e.stopPropagation(); // 阻止冒泡（一般不建议）
});
document.querySelector('.nav__links').addEventListener('click', function (e) {
  this.style.backgroundColor = randomColor(); // 冒泡：父元素也被触发
});
document.querySelector('.nav').addEventListener('click', function (e) {
  this.style.backgroundColor = randomColor(); // 继续向上冒泡
});`,

    "event-delegation": `// 事件委托：把监听器放在共同父元素，借冒泡 + e.target 判断来源
// 优点：只需 1 个处理器，且能处理动态新增的元素

document.querySelector('.nav__links').addEventListener('click', function (e) {
  e.preventDefault(); // 阻止锚点默认跳转

  // 匹配策略：只处理点中链接的情况
  if (e.target.classList.contains('nav__link')) {
    // 从被点链接读取 href（如 "#section--1"），它本身就是选择器
    const id = e.target.getAttribute('href');
    // 据此找到目标区块并平滑滚动
    document.querySelector(id).scrollIntoView({ behavior: 'smooth' });
  }
});`,

    "dom-traversing": `const h1 = document.querySelector('h1');

// —— 向下：选择子元素 ——
console.log(h1.querySelectorAll('.highlight')); // 所有后代（任意深度）
console.log(h1.childNodes);                      // 全部节点（含文本/注释）
console.log(h1.children);                        // 仅直接子元素 HTMLCollection
h1.firstElementChild.style.color = 'white';
h1.lastElementChild.style.color = 'orangered';

// —— 向上：选择父元素 ——
console.log(h1.parentElement);          // 直接父元素
h1.closest('.header').style.background = 'var(--gradient-secondary)'; // 最近匹配祖先

// —— 横向：选择兄弟 ——
console.log(h1.previousElementSibling, h1.nextElementSibling);
[...h1.parentElement.children].forEach(function (el) {
  if (el !== h1) el.style.transform = 'scale(0.5)'; // 除自己外的兄弟
});`,

    "building-tabs": `const tabs = document.querySelectorAll('.operations__tab');
const tabsContainer = document.querySelector('.operations__tab-container');
const tabsContent = document.querySelectorAll('.operations__content');

// 事件委托：监听父容器
tabsContainer.addEventListener('click', function (e) {
  // closest 向上找到按钮本身（即便点中按钮里的 span）
  const clicked = e.target.closest('.operations__tab');

  // 守卫语句：点到空白处 clicked 为 null，直接返回
  if (!clicked) return;

  // 先清除所有激活态，再激活被点的
  tabs.forEach(t => t.classList.remove('operations__tab--active'));
  tabsContent.forEach(c => c.classList.remove('operations__content--active'));
  clicked.classList.add('operations__tab--active');

  // 用 data-tab 找到对应内容区并激活
  document
    .querySelector(\`.operations__content--\${clicked.dataset.tab}\`)
    .classList.add('operations__content--active');
});`,

    "passing-args-handlers": `const nav = document.querySelector('.nav');

// 处理器只能有一个真实参数(event)，用 bind 把额外数据存进 this
const handleHover = function (e) {
  if (e.target.classList.contains('nav__link')) {
    const link = e.target;
    const siblings = link.closest('.nav').querySelectorAll('.nav__link');
    const logo = link.closest('.nav').querySelector('img');
    siblings.forEach(el => {
      if (el !== link) el.style.opacity = this; // this 即传入的透明度
    });
    logo.style.opacity = this;
  }
};

// bind 返回新函数，并把 this 绑定为指定值（即"参数"）
nav.addEventListener('mouseover', handleHover.bind(0.5));
nav.addEventListener('mouseout', handleHover.bind(1));`,

    "sticky-nav-scroll": `const nav = document.querySelector('.nav');
const section1 = document.querySelector('#section--1');

// 先取得第一区块距页面顶部的初始坐标
const initialCoords = section1.getBoundingClientRect();

// 监听 window 的 scroll 事件（频繁触发，性能较差）
window.addEventListener('scroll', function () {
  // window.scrollY 是当前滚动距离
  if (window.scrollY > initialCoords.top) {
    nav.classList.add('sticky');   // 超过阈值：吸顶
  } else {
    nav.classList.remove('sticky');
  }
});`,

    "intersection-observer": `const nav = document.querySelector('.nav');
const header = document.querySelector('.header');
const navHeight = nav.getBoundingClientRect().height;

// 回调：当观察目标与 root 的交叉比例越过 threshold 时触发
const stickyNav = function (entries) {
  const [entry] = entries; // 解构取第一个 entry
  if (!entry.isIntersecting) nav.classList.add('sticky');
  else nav.classList.remove('sticky');
};

// 创建观察器：root=null 表示视口，rootMargin 提前 navHeight 触发
const headerObserver = new IntersectionObserver(stickyNav, {
  root: null,
  threshold: 0,
  rootMargin: \`-\${navHeight}px\`,
});
headerObserver.observe(header); // 开始观察 header`,

    "reveal-on-scroll": `const allSections = document.querySelectorAll('.section');

// 元素进入视口 15% 时移除隐藏类，触发 CSS 淡入上滑
const revealSection = function (entries, observer) {
  const [entry] = entries;
  if (!entry.isIntersecting) return;            // 守卫：未相交则跳过
  entry.target.classList.remove('section--hidden');
  observer.unobserve(entry.target);             // 显示后停止观察，省性能
};

const sectionObserver = new IntersectionObserver(revealSection, {
  root: null,
  threshold: 0.15,
});

// 用同一个观察器观察全部区块，并先用 JS 加上隐藏类
allSections.forEach(function (section) {
  sectionObserver.observe(section);
  section.classList.add('section--hidden');
});`,

    "lazy-loading-images": `// 只选带 data-src 的图片（先显示低清占位 + 模糊滤镜）
const imgTargets = document.querySelectorAll('img[data-src]');

const loadImg = function (entries, observer) {
  const [entry] = entries;
  if (!entry.isIntersecting) return; // 守卫

  // 把高清地址换到 src（在后台异步加载）
  entry.target.src = entry.target.dataset.src;
  // 图片加载完成后再去掉模糊类，避免显示未加载完的图
  entry.target.addEventListener('load', function () {
    entry.target.classList.remove('lazy-img');
  });
  observer.unobserve(entry.target);
};

const imgObserver = new IntersectionObserver(loadImg, {
  root: null,
  threshold: 0,
  rootMargin: '200px', // 提前 200px 开始加载，用户无感
});
imgTargets.forEach(img => imgObserver.observe(img));`,

    "building-slider": `const slides = document.querySelectorAll('.slide');
const btnRight = document.querySelector('.slider__btn--right');
const btnLeft = document.querySelector('.slider__btn--left');
let curSlide = 0;
const maxSlide = slides.length;

// 通过 translateX 把所有幻灯片横向排布到对应位置
const goToSlide = function (slide) {
  slides.forEach(
    (s, i) => (s.style.transform = \`translateX(\${100 * (i - slide)}%)\`)
  );
};
goToSlide(0); // 初始位置：0%,100%,200%...

const nextSlide = function () {
  curSlide = curSlide === maxSlide - 1 ? 0 : curSlide + 1; // 到尾循环回首
  goToSlide(curSlide);
};
const prevSlide = function () {
  curSlide = curSlide === 0 ? maxSlide - 1 : curSlide - 1;
  goToSlide(curSlide);
};
btnRight.addEventListener('click', nextSlide);
btnLeft.addEventListener('click', prevSlide);
// 方向键也可切换
document.addEventListener('keydown', function (e) {
  if (e.key === 'ArrowLeft') prevSlide();
  if (e.key === 'ArrowRight') nextSlide();
});`,

    "lifecycle-dom-events": `// 1) DOMContentLoaded：HTML 解析完、DOM 树构建好就触发
//    （不等图片等外部资源）。脚本放 body 末尾或用 defer 时无需包裹它
document.addEventListener('DOMContentLoaded', function (e) {
  console.log('HTML parsed and DOM tree built!', e);
});

// 2) load：整页（含图片、CSS 等资源）全部加载完后由 window 触发
window.addEventListener('load', function (e) {
  console.log('Page fully loaded', e);
});

// 3) beforeunload：用户即将离开页面前触发，可弹出确认
window.addEventListener('beforeunload', function (e) {
  e.preventDefault();
  e.returnValue = ''; // 历史原因：设空串以显示离开确认框
});`,

    "defer-async": `<!-- 1) 头部无属性：解析 HTML 时停下来下载并执行脚本（最差，勿用） -->
<script src="script.js"></script>

<!-- 2) body 末尾：HTML 解析完才遇到脚本（传统做法） -->
<!-- <script src="script.js"></script> 放在 </body> 前 -->

<!-- 3) async：与解析 HTML 并行下载，下载完立即执行（会打断解析） -->
<!--    不保证执行顺序，适合无依赖的第三方脚本（如统计） -->
<script async src="analytics.js"></script>

<!-- 4) defer：并行下载，等 HTML 解析完后按顺序执行（推荐） -->
<!--    保证顺序、不打断解析，适合自己的脚本与有依赖的库 -->
<script defer src="script.js"></script>`
};
