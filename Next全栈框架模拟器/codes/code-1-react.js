/**
 * 模块一 · React 基础（复习）—— 参考代码（React / JSX，函数组件 + Hooks）
 *
 * 结构：window.CODE_DATA.react[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.react.topics 的键一致。
 * 代码用现代函数组件 + Hooks 写法，行号与 simulators-1-react.js 中的 codeHL 对应。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.react = {
    // ① React 是什么 & SPA 原理（14 行）
    "react-what": `// React：声明式 UI 库 —— 你描述「UI 长什么样」，React 负责更新真实 DOM
import { createRoot } from 'react-dom/client';

// 一个组件就是返回 UI 描述（JSX）的函数
function App() {
  return <h1>Hello React SPA</h1>;
}

// SPA：整个页面只有一个根节点，JS 在客户端接管渲染
const root = createRoot(document.getElementById('root'));
root.render(<App />);

// 切换视图时，React 用「虚拟 DOM」对比新旧差异，
// 只更新变化的真实 DOM 节点，而不是整页刷新（不向服务器请求新 HTML）。`,

    // ② 创建项目 & 工程结构（23 行）
    "react-project": `// ① 脚手架创建项目（命令行）
//   npm create vite@latest my-app -- --template react
//   cd my-app && npm install && npm run dev

// ② 工程结构（约定）
//   my-app/
//   ├─ index.html      唯一 HTML，含 <div id="root">
//   ├─ package.json    依赖与脚本（dev / build）
//   └─ src/
//      ├─ main.jsx     入口文件
//      └─ App.jsx      根组件

// ③ src/main.jsx —— 应用入口，把根组件挂载到页面
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);`,

    // ③ 组件与 JSX、动态值（19 行）
    "components-jsx": `// 组件 = 首字母大写、返回 JSX 的函数
function Greeting() {
  const userName = 'Max';            // 普通 JS 变量
  const hour = new Date().getHours();

  // JSX：看起来像 HTML，实际是 JS 表达式
  // 用 {} 嵌入动态值；{} 内可放任意 JS 表达式
  return (
    <div className="greeting">
      <h2>你好，{userName}！</h2>
      <p>现在是 {hour} 点</p>
      <p>{hour < 12 ? '上午好' : '下午好'}</p>
    </div>
  );
}

// JSX 最终被编译器转成 React.createElement 调用：
// <h2>你好</h2>  ->  React.createElement('h2', null, '你好')
export default Greeting;`,

    // ④ props 与组件复用（24 行）
    "props-reuse": `// 子组件：通过 props 接收父组件传来的数据
function UserCard(props) {
  return (
    <div className="card">
      <h3>{props.name}</h3>
      <p>{props.role}</p>
    </div>
  );
}

// 也可在参数里解构 props，更简洁
function UserCardX({ name, role }) {
  return <div className="card">{name} - {role}</div>;
}

// 父组件：同一个组件传不同 props，实现复用
function App() {
  return (
    <section>
      <UserCard name="Max" role="讲师" />
      <UserCard name="Lin" role="学员" />
    </section>
  );
}`,

    // ⑤ CSS Modules 样式作用域（19 行）
    "css-modules": `/* Button.module.css —— 文件名以 .module.css 结尾即开启局部作用域 */
.button {
  padding: 8px 16px;
  background: #00e5ff;
  border-radius: 6px;
}

// Button.jsx —— 把 module.css 当对象导入
import styles from './Button.module.css';

function Button({ label }) {
  // styles.button 在编译时被替换为唯一类名，如 Button_button__a1b2
  return <button className={styles.button}>{label}</button>;
}

// 编译结果（浏览器里实际的 class）：
//   <button class="Button_button__a1b2">提交</button>
// 不同组件即使都叫 .button 也不会互相冲突 —— 这就是「作用域隔离」
export default Button;`,

    // ⑥ 事件处理（19 行）
    "events": `function Counter() {
  // 事件处理函数：定义在组件内部
  function handleClick() {
    console.log('按钮被点击');
  }

  // 注意：onClick 要传「函数引用」，不要写成 handleClick()（那是立即调用）
  return (
    <div>
      <button onClick={handleClick}>点我</button>

      {/* 需要传参时，用箭头函数包一层 */}
      <button onClick={() => handleClick('A')}>带参数</button>

      {/* 合成事件对象 e：可拿到 e.target 等 */}
      <input onChange={(e) => console.log(e.target.value)} />
    </div>
  );
}`,

    // ⑦ state 与 useState（20 行）
    "state-usestate": `import { useState } from 'react';

function Counter() {
  // useState 返回 [当前值, 更新函数]，初始值 0
  const [count, setCount] = useState(0);

  function increment() {
    // 调用 setCount 会触发组件「重新渲染」，用新值再跑一遍函数
    setCount(count + 1);
  }

  function incrementTwice() {
    // 依赖先前状态时，用「函数式更新」拿到最新值，避免批处理丢更新
    setCount(prev => prev + 1);
    setCount(prev => prev + 1);
  }

  // 每次重渲染，count 都是这一帧的快照
  return <button onClick={increment}>点击次数：{count}</button>;
}`,

    // ⑧ 状态提升 & children prop（23 行）
    "lifting-children": `import { useState } from 'react';

// 状态提升：把共享 state 放到最近的公共父组件
function Parent() {
  const [value, setValue] = useState('');

  return (
    <Card>                              {/* children prop：包裹任意内容 */}
      <SearchInput value={value} onChange={setValue} />
      <Result keyword={value} />
    </Card>
  );
}

// children prop：组件标签之间的内容，通过 props.children 渲染
function Card({ children }) {
  return <div className="card">{children}</div>;
}

// 子组件把用户输入「上报」给父组件，再由父组件下发给兄弟组件
function SearchInput({ value, onChange }) {
  return <input value={value} onChange={e => onChange(e.target.value)} />;
}`,

    // ⑨ 条件渲染 & 列表渲染（23 行）
    "conditional-list": `function TodoList({ todos, isLoading }) {
  // 条件渲染①：if / 提前 return
  if (isLoading) {
    return <p>加载中...</p>;
  }

  return (
    <div>
      {/* 条件渲染②：&& 短路，左真才渲染右边 */}
      {todos.length === 0 && <p>暂无待办</p>}

      {/* 条件渲染③：三元表达式 */}
      <span>{todos.length > 0 ? '有任务' : '空闲'}</span>

      {/* 列表渲染：用 map 把数组映射成一组元素 */}
      <ul>
        {todos.map(todo => (
          <li key={todo.id}>{todo.text}</li>
        ))}
      </ul>
    </div>
  );
}`,

    // ⑩ 表单提交与受控输入（22 行）
    "forms": `import { useState } from 'react';

function LoginForm() {
  // 受控输入：用 state 作为输入框的「唯一数据源」
  const [email, setEmail] = useState('');

  function handleSubmit(e) {
    e.preventDefault();        // 阻止表单默认提交（整页刷新）
    console.log('提交：', email);
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* value 绑定 state，onChange 写回 state，形成闭环 */}
      <input
        value={email}
        onChange={e => setEmail(e.target.value)}
      />
      <button type="submit">登录</button>
    </form>
  );
}`,

    // ⑪ HTTP 请求 + useEffect + 加载态（28 行）
    "effect-fetch": `import { useState, useEffect } from 'react';

function Users() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // useEffect：处理副作用。[] 空依赖 = 仅在「挂载后」执行一次
  useEffect(() => {
    async function load() {
      setIsLoading(true);            // ① 进入加载态
      try {
        const res = await fetch('/api/users');
        if (!res.ok) throw new Error('请求失败');
        setUsers(await res.json());  // ② 成功：写入数据
      } catch (err) {
        setError(err.message);       // ③ 失败：记录错误
      } finally {
        setIsLoading(false);         // ④ 收尾：退出加载态
      }
    }
    load();
  }, []);

  if (isLoading) return <p>加载中...</p>;
  if (error) return <p>出错了：{error}</p>;
  return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>;
}`,

    // ⑫ React Router 路由与导航（29 行）
    "react-router": `import { createBrowserRouter, RouterProvider, Link, useNavigate } from 'react-router-dom';

// ① 定义路由表：路径 -> 组件，支持嵌套与动态段 :id
const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,        // 布局路由：包裹子路由
    children: [
      { index: true, element: <Home /> },
      { path: 'events', element: <Events /> },
      { path: 'events/:id', element: <EventDetail /> },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

// ② 声明式导航：<Link> 客户端跳转，不整页刷新
function Nav() {
  return <Link to="/events">活动列表</Link>;
}

// ③ 编程式导航：在事件里跳转
function GoButton() {
  const navigate = useNavigate();
  return <button onClick={() => navigate('/events')}>去活动页</button>;
}`,

    // ⑬ React Context（24 行）
    "react-context": `import { createContext, useContext, useState } from 'react';

// ① 创建 Context（可给默认值）
const ThemeContext = createContext('light');

// ② Provider 在顶层「提供」值，其下所有层级都能读到
function App() {
  const [theme, setTheme] = useState('dark');
  return (
    <ThemeContext.Provider value={theme}>
      <Page />        {/* 中间层不需要逐层透传 props */}
    </ThemeContext.Provider>
  );
}

function Page() {
  return <Toolbar />;     // 中间组件对 theme 一无所知
}

// ③ 任意深度的后代用 useContext 直接「消费」值
function Toolbar() {
  const theme = useContext(ThemeContext);
  return <div className={theme}>当前主题：{theme}</div>;
}`
};
