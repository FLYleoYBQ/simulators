/**
 * 模块九 · 异步编程（回调·Promise·async/await·AJAX）—— 参考代码（JavaScript）
 *
 * 结构：window.CODE_DATA.async[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.async.topics 的键一致。
 * 注意：本文件用模板字面量存代码，内部反引号需写成 \`，${} 需写成 \${}。
 * 代码取材自 Jonas《The Complete JavaScript Course》第 16 章（TXT/16）。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.async = {
    "async-ajax-api": `// 同步代码：逐行阻塞执行
const p = document.querySelector('.p');
p.textContent = 'My name is Jonas!';   // 同步，立即执行
alert('Text set!');                    // alert 会阻塞，必须点掉才继续

// 异步代码：不阻塞主线程，注册回调延后执行
setTimeout(function () {
  p.textContent = '5 秒后才执行';       // 定时器在后台计时
}, 5000);
p.style.color = 'red';                 // 不等定时器，立即继续

// 设置图片 src 也是异步：图片在后台加载，load 后回调触发
const img = document.querySelector('.dog');
img.src = 'dog.jpg';                   // 异步加载
img.addEventListener('load', function () {
  img.classList.add('fadeIn');         // 加载完成才执行
});`,

    "first-ajax-xhr": `// 老式 AJAX：用 XMLHttpRequest 发请求
const request = new XMLHttpRequest();
// open(请求方法, URL)：GET 用于获取数据
request.open('GET', 'https://restcountries.com/v2/name/portugal');
// send() 把请求发往后台，非阻塞
request.send();

// 数据到达后会触发 load 事件，在回调里解析响应
request.addEventListener('load', function () {
  // responseText 是 JSON 字符串，需要 parse 成对象
  const [data] = JSON.parse(this.responseText);
  console.log(data);                       // 国家数据对象
});

// 封装成函数即可复用，多次调用会并行发起请求
function getCountryData(country) {
  const req = new XMLHttpRequest();
  req.open('GET', \`https://restcountries.com/v2/name/\${country}\`);
  req.send();
}`,

    "how-web-works": `// 在地址栏/代码里请求一个 URL 时，背后发生这些步骤：
// 1) DNS 解析：把域名翻译成服务器 IP 地址
//    https://restcountries.com  →  104.27.x.x
// 2) TCP/IP 建立连接（TCP 三次握手）
// 3) 构造 HTTP 请求报文并发送给服务器
const requestLine = 'GET /v2/name/portugal HTTP/1.1';
const headers = 'Host: restcountries.com';
// 4) 服务器处理请求，从数据库取数据
// 5) 返回 HTTP 响应报文（状态行 + 响应头 + body）
const statusLine = 'HTTP/1.1 200 OK';
const body = '[{ "name": "Portugal", "capital": "Lisbon" }]';
// 6) 数据可能分多个 TCP 包传回，浏览器重组后交给 JS
console.log(statusLine, body);`,

    "callback-hell": `// 回调地狱：异步任务必须按顺序时，回调里再套回调
const request = new XMLHttpRequest();
request.open('GET', 'https://restcountries.com/v2/name/portugal');
request.send();
request.addEventListener('load', function () {
  const [data] = JSON.parse(this.responseText);
  renderCountry(data);                     // 渲染第一个国家
  // 第二个请求依赖第一个的 borders 数据
  const neighbour = data.borders[0];
  if (!neighbour) return;
  const request2 = new XMLHttpRequest();   // 嵌套的第二个请求
  request2.open('GET', \`https://restcountries.com/v2/alpha/\${neighbour}\`);
  request2.send();
  request2.addEventListener('load', function () {
    const data2 = JSON.parse(this.responseText);
    renderCountry(data2, 'neighbour');     // 回调里再嵌回调 → 金字塔
  });
});`,

    "promises-fetch": `// fetch 调用立即返回一个 Promise（异步结果的占位容器）
const request = fetch('https://restcountries.com/v2/name/portugal');
console.log(request);            // Promise { <pending> }

// Promise 生命周期：
//   pending（进行中）→ settled（已敲定）
//   settled 有两种：fulfilled（成功）/ rejected（失败）
// 且一个 Promise 只会 settle 一次，状态不可再变

// fetch 用 URL 即可发起 GET 请求；复杂请求可传第二个选项对象
const url = 'https://restcountries.com/v2/name/portugal';
fetch(url).then(function (response) {
  console.log(response);         // Response 对象，状态从 pending 变 fulfilled
});`,

    "consuming-promises": `// 消费 Promise：用 then 注册成功回调
const getCountryData = function (country) {
  // fetch 返回 Promise，then 在 fulfilled 时拿到 response
  fetch(\`https://restcountries.com/v2/name/\${country}\`)
    .then(function (response) {
      console.log(response);
      // response.json() 也是异步的，返回一个新的 Promise
      return response.json();
    })
    .then(function (data) {
      // 第二个 then 拿到解析后的数据
      console.log(data);
      renderCountry(data[0]);
    });
};
getCountryData('portugal');`,

    "chaining-promises": `// 链接 Promise：在 then 里 return 新 Promise，扁平串联
const getCountryAndNeighbour = function (country) {
  fetch(\`https://restcountries.com/v2/name/\${country}\`)
    .then(response => response.json())
    .then(data => {
      renderCountry(data[0]);               // 渲染第一个国家
      const neighbour = data[0].borders[0];
      if (!neighbour) return;
      // 关键：return 新 Promise，让链继续而非嵌套
      return fetch(\`https://restcountries.com/v2/alpha/\${neighbour}\`);
    })
    .then(response => response.json())       // 继续在链上处理
    .then(data => renderCountry(data, 'neighbour'));
};
getCountryAndNeighbour('portugal');`,

    "handling-rejections": `// 处理拒绝：用 catch 捕获链中任意错误，finally 收尾
const getCountryData = function (country) {
  fetch(\`https://restcountries.com/v2/name/\${country}\`)
    .then(response => response.json())
    .then(data => renderCountry(data[0]))
    // catch 放在链末尾，捕获前面任意一步的拒绝
    .catch(err => {
      console.error(\`\${err} 💥💥💥\`);
      renderError(\`出错了：\${err.message}\`);
    })
    // finally 无论成功失败都会执行，常用于关闭加载动画
    .finally(() => {
      countriesContainer.style.opacity = 1;
    });
};
// 错误会沿链向下传播，直到被 catch 捕获
getCountryData('portugal');`,

    "throwing-errors": `// fetch 遇到 404 不会自动 reject，需手动检查并抛错
const getJSON = function (url, errorMsg = 'Something went wrong') {
  return fetch(url).then(response => {
    // response.ok 为 false（如 404）时手动 throw
    if (!response.ok)
      throw new Error(\`\${errorMsg} (\${response.status})\`);
    return response.json();
  });
};

const getCountryData = function (country) {
  getJSON(\`https://restcountries.com/v2/name/\${country}\`, '国家未找到')
    .then(data => {
      renderCountry(data[0]);
      const neighbour = data[0].borders?.[0];
      if (!neighbour) throw new Error('没有邻国！');  // 手动抛错
      return getJSON(\`https://restcountries.com/v2/alpha/\${neighbour}\`, '国家未找到');
    })
    .then(data => renderCountry(data, 'neighbour'))
    .catch(err => renderError(\`\${err.message}\`));   // 统一捕获
};`,

    "event-loop": `// 事件循环：单线程下实现非阻塞并发的协调机制
// 运行时四大部分：调用栈 / Web API / 微任务队列 / 宏任务队列
console.log('Test start');               // ① 同步，进调用栈直接执行

setTimeout(() => console.log('0 sec timer'), 0);  // ② 定时器交给 Web API
// 计时结束后回调进【宏任务队列】callback queue

Promise.resolve('Resolved promise 1')    // ③ 立即敲定的 Promise
  .then(res => console.log(res));         // then 回调进【微任务队列】

console.log('Test end');                 // ④ 同步，直接执行

// 调用栈清空后，事件循环优先清空微任务队列，再取宏任务
// 因此输出：Test start → Test end → Resolved promise 1 → 0 sec timer`,

    "event-loop-practice": `// 实战：预测下列代码的输出顺序
console.log('Test start');               // 1) 同步
setTimeout(() => console.log('0 sec timer'), 0);  // 宏任务

Promise.resolve('Resolved promise 1').then(res => console.log(res)); // 微任务

// 微任务里再做耗时循环，会延后宏任务（定时器）
Promise.resolve('Resolved promise 2').then(res => {
  for (let i = 0; i < 1000000000; i++) {}  // 模拟长耗时微任务
  console.log(res);
});

console.log('Test end');                 // 2) 同步
// 输出：Test start → Test end → promise 1 → promise 2 →（很久后）0 sec timer
// 结论：微任务优先于宏任务；定时器的 0ms 不是保证，只是最早`,

    "building-promise": `// 用构造函数自己创建 Promise（模拟抽奖）
const lotteryPromise = new Promise(function (resolve, reject) {
  // executor 函数在 new 时立即执行，含异步逻辑
  console.log('彩票开奖中...');
  setTimeout(function () {
    if (Math.random() >= 0.5) {
      resolve('You WIN 💰');              // 标记为 fulfilled
    } else {
      reject(new Error('You lost 💩'));   // 标记为 rejected
    }
  }, 2000);
});

// 消费自建的 Promise
lotteryPromise
  .then(res => console.log(res))
  .catch(err => console.error(err));

// promise 化 setTimeout：封装成返回 Promise 的 wait 函数
const wait = function (seconds) {
  return new Promise(resolve => setTimeout(resolve, seconds * 1000));
};
wait(1).then(() => console.log('等待 1 秒结束'));`,

    "promisifying": `// Promise 化：把基于回调的 API 包装成返回 Promise 的函数
const getPosition = function () {
  return new Promise(function (resolve, reject) {
    // 旧 API：getCurrentPosition(成功回调, 失败回调)
    navigator.geolocation.getCurrentPosition(resolve, reject);
    // resolve 直接作为成功回调，自动收到 position 对象
    // reject 直接作为失败回调，自动收到 error 对象
  });
};

// 消费：像同步一样链式拿到坐标
getPosition()
  .then(pos => {
    const { latitude: lat, longitude: lng } = pos.coords;
    console.log(lat, lng);
    return fetch(\`https://geocode.xyz/\${lat},\${lng}?geoit=json\`);
  })
  .then(res => res.json())
  .then(data => console.log(\`你在 \${data.country}\`))
  .catch(err => console.error(err.message));`,

    "async-await": `// async 函数：内部可用 await 暂停等待 Promise
const whereAmI = async function (country) {
  // await 暂停函数执行直到 Promise fulfilled（不阻塞主线程）
  const res = await fetch(\`https://restcountries.com/v2/name/\${country}\`);
  // 拿到 response 后继续，再 await json()
  const data = await res.json();
  // 写法像同步：直接把结果赋值给变量
  renderCountry(data[0]);
  return data;
};

console.log('1: 函数调用前');             // 先打印
whereAmI('portugal');                    // async 函数被丢到后台运行
console.log('2: 函数调用后');             // 不等待，立即打印
// 输出顺序：1 → 2 →（数据到达后）渲染`,

    "try-catch": `// async/await 用 try...catch 捕获异步错误
const whereAmI = async function (country) {
  try {
    // 把可能出错的 await 放进 try 块
    const res = await fetch(\`https://restcountries.com/v2/name/\${country}\`);
    if (!res.ok) throw new Error('国家未找到');   // 手动抛错
    const data = await res.json();
    renderCountry(data[0]);
  } catch (err) {
    // catch 拿到错误对象，统一处理
    console.error(\`\${err} 💥\`);
    renderError(\`出错了：\${err.message}\`);
  }
};
whereAmI('portugal');`,

    "returning-async": `// async 函数总是返回 Promise
const whereAmI = async function (country) {
  try {
    const res = await fetch(\`https://restcountries.com/v2/name/\${country}\`);
    const data = await res.json();
    // 这里 return 的值会成为 Promise 的 fulfilled 值
    return \`你在 \${data[0].capital}\`;
  } catch (err) {
    // 必须 rethrow，否则外部 Promise 仍是 fulfilled
    throw err;
  }
};

// 取返回值方式一：then
whereAmI('portugal').then(city => console.log(city));

// 方式二：在另一个 async 函数（这里用 IIFE）里 await
(async function () {
  try {
    const city = await whereAmI('portugal');
    console.log(city);
  } catch (err) {
    console.error(err.message);
  }
})();`,

    "running-promises-parallel": `// 并行运行多个互不依赖的 Promise
const get3Countries = async function (c1, c2, c3) {
  try {
    // ❌ 串行：每个 await 都要等上一个完成，浪费时间
    // const [d1] = await getJSON(url1);
    // const [d2] = await getJSON(url2);
    // ✅ 并行：Promise.all 同时发起，全部完成才 resolve
    const data = await Promise.all([
      getJSON(\`https://restcountries.com/v2/name/\${c1}\`),
      getJSON(\`https://restcountries.com/v2/name/\${c2}\`),
      getJSON(\`https://restcountries.com/v2/name/\${c3}\`),
    ]);
    // 返回值是按顺序排列的结果数组
    console.log(data.map(d => d[0].capital));
  } catch (err) {
    console.error(err);    // 任一拒绝则整体短路拒绝
  }
};
get3Countries('portugal', 'canada', 'tanzania');`,

    "promise-combinators": `// 其他组合器：race / allSettled / any
// 1) Promise.race：第一个 settle 的（无论成功失败）胜出
(async function () {
  const res = await Promise.race([
    getJSON(\`https://restcountries.com/v2/name/italy\`),
    getJSON(\`https://restcountries.com/v2/name/egypt\`),
  ]);
  console.log(res[0]);   // 谁先到用谁，常用于超时控制
})();

// 2) Promise.allSettled：返回全部结果，永不短路
Promise.allSettled([
  Promise.resolve('成功'),
  Promise.reject('失败'),
]).then(res => console.log(res));   // 含 status: fulfilled / rejected

// 3) Promise.any：返回第一个 fulfilled，忽略被拒绝的
Promise.any([
  Promise.reject('失败'),
  Promise.resolve('成功'),
]).then(res => console.log(res));   // → '成功'`
};
