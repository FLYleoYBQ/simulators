/**
 * 模块十一 · 项目实战 —— 参考代码（JavaScript）
 *
 * 结构：window.CODE_DATA.projects[知识点key] = "代码字符串"
 * key 必须与 data.js 中 KNOWLEDGE_DATA.projects.topics 的键一致。
 * 来源：Jonas《The Complete JavaScript Course》六大项目
 *   Guess My Number / Modal / Pig Game（TXT/07）、Bankist App（TXT/11+12）、
 *   Mapty（TXT/15）、Forkify（TXT/18）。
 * 注意：本文件用模板字面量存代码，内部反引号写成 \`，${} 写成 \${}。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.projects = {
    "guess-game-logic": `// 猜数字：游戏逻辑（在 handler 外定义状态，保证只生成一次）
let secretNumber = Math.trunc(Math.random() * 20) + 1; // 1~20 的秘密数
let score = 20;                                        // 初始分数

document.querySelector('.check').addEventListener('click', function () {
  const guess = Number(document.querySelector('.guess').value); // 读取输入
  if (!guess) {
    document.querySelector('.message').textContent = '⛔️ No number!';
  } else if (guess === secretNumber) {                 // 猜对
    document.querySelector('.message').textContent = '🎉 Correct Number!';
    document.querySelector('.number').textContent = secretNumber;
  } else if (guess !== secretNumber) {                 // 猜错
    if (score > 1) {
      document.querySelector('.message').textContent =
        guess > secretNumber ? '📈 Too high!' : '📉 Too low!';
      score--;                                         // 每次错误扣 1 分
      document.querySelector('.score').textContent = score;
    } else {
      document.querySelector('.message').textContent = '💥 You lost!';
      document.querySelector('.score').textContent = 0;
    }
  }
});`,

    "guess-highscore-dry": `// 猜数字：最高分与 DRY 重构
let secretNumber = Math.trunc(Math.random() * 20) + 1;
let score = 20;
let highscore = 0;                       // 最高分从 0 起，首胜必刷新

// DRY：把重复的「显示消息」抽成一个函数，消除重复代码
const displayMessage = function (message) {
  document.querySelector('.message').textContent = message;
};

document.querySelector('.check').addEventListener('click', function () {
  const guess = Number(document.querySelector('.guess').value);
  if (guess === secretNumber) {
    displayMessage('🎉 Correct Number!');
    document.querySelector('.number').textContent = secretNumber;
    if (score > highscore) {             // 当前分大于最高分则刷新
      highscore = score;
      document.querySelector('.highscore').textContent = highscore;
    }
  }
});

// Play again：重置分数与秘密数，但保留 highscore
document.querySelector('.again').addEventListener('click', function () {
  score = 20;
  secretNumber = Math.trunc(Math.random() * 20) + 1;
  displayMessage('Start guessing...');
  document.querySelector('.score').textContent = score;
});`,

    "modal-window": `// 模态窗口：用 classList 切换 hidden 类显隐
const modal = document.querySelector('.modal');
const overlay = document.querySelector('.overlay');
const btnCloseModal = document.querySelector('.close-modal');
const btnsOpenModal = document.querySelectorAll('.show-modal');

const openModal = function () {
  modal.classList.remove('hidden');     // 移除 hidden 显示弹窗
  overlay.classList.remove('hidden');   // 同时显示遮罩
};
const closeModal = function () {
  modal.classList.add('hidden');        // 加回 hidden 隐藏弹窗
  overlay.classList.add('hidden');
};

// 三个打开按钮共用 openModal
for (let i = 0; i < btnsOpenModal.length; i++)
  btnsOpenModal[i].addEventListener('click', openModal);

btnCloseModal.addEventListener('click', closeModal); // 关闭按钮
overlay.addEventListener('click', closeModal);        // 点遮罩关闭

// Esc 键关闭：只在弹窗可见时才关
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
});`,

    "pig-game-roll": `// Pig Game：掷骰与玩家切换
let scores, currentScore, activePlayer, playing;

const init = function () {                 // 初始化所有状态
  scores = [0, 0];
  currentScore = 0;
  activePlayer = 0;                        // 0 号玩家先手
  playing = true;
};
init();

const switchPlayer = function () {
  document.getElementById(\`current--\${activePlayer}\`).textContent = 0;
  currentScore = 0;                        // 回合分清零
  activePlayer = activePlayer === 0 ? 1 : 0; // 切换玩家
  document.querySelector('.player--0').classList.toggle('player--active');
  document.querySelector('.player--1').classList.toggle('player--active');
};

document.querySelector('.btn--roll').addEventListener('click', function () {
  if (playing) {
    const dice = Math.trunc(Math.random() * 6) + 1; // 掷 1~6
    document.querySelector('.dice').src = \`dice-\${dice}.png\`;
    if (dice !== 1) {                      // 非 1：累加回合分
      currentScore += dice;
      document.getElementById(\`current--\${activePlayer}\`).textContent = currentScore;
    } else {
      switchPlayer();                      // 掷到 1：换人
    }
  }
});`,

    "pig-game-hold-reset": `// Pig Game：保存分数 hold 与重置 new
document.querySelector('.btn--hold').addEventListener('click', function () {
  if (playing) {
    // 1) 把当前回合分加到该玩家总分
    scores[activePlayer] += currentScore;
    document.getElementById(\`score--\${activePlayer}\`).textContent =
      scores[activePlayer];

    // 2) 判断是否达到 100 分获胜
    if (scores[activePlayer] >= 100) {
      playing = false;                     // 锁定游戏
      document.querySelector('.dice').classList.add('hidden');
      document
        .querySelector(\`.player--\${activePlayer}\`)
        .classList.add('player--winner');
      document
        .querySelector(\`.player--\${activePlayer}\`)
        .classList.remove('player--active');
    } else {
      switchPlayer();                      // 未到 100，换人
    }
  }
});

// New game：调用 init 重置所有状态与 UI
document.querySelector('.btn--new').addEventListener('click', init);`,

    "bankist-login": `// Bankist App：实现登录
let currentAccount;

btnLogin.addEventListener('click', function (e) {
  e.preventDefault();                       // 阻止表单提交刷新页面
  // 用 find 在 accounts 中按 username 查找账户
  currentAccount = accounts.find(
    acc => acc.username === inputLoginUsername.value
  );
  // 可选链：账户不存在时短路，不报错
  if (currentAccount?.pin === Number(inputLoginPin.value)) {
    // 显示欢迎语 + 界面（只取名字第一个词）
    labelWelcome.textContent = \`Welcome back, \${
      currentAccount.owner.split(' ')[0]
    }\`;
    containerApp.style.opacity = 100;
    // 清空输入并让 PIN 框失焦
    inputLoginUsername.value = inputLoginPin.value = '';
    inputLoginPin.blur();
    updateUI(currentAccount);               // 刷新余额/明细/汇总
  }
});`,

    "bankist-transfer": `// Bankist App：实现转账
btnTransfer.addEventListener('click', function (e) {
  e.preventDefault();
  const amount = Number(inputTransferAmount.value);
  const receiverAcc = accounts.find(
    acc => acc.username === inputTransferTo.value
  );
  inputTransferAmount.value = inputTransferTo.value = '';

  // 校验：金额为正、余额充足、收款人存在且不是自己
  if (
    amount > 0 &&
    receiverAcc &&
    currentAccount.balance >= amount &&
    receiverAcc?.username !== currentAccount.username
  ) {
    currentAccount.movements.push(-amount);  // 自己减
    receiverAcc.movements.push(amount);       // 对方加
    updateUI(currentAccount);                 // 刷新 UI
  }
});`,

    "bankist-dates-logout": `// Bankist App：日期与倒计时登出
const startLogOutTimer = function () {
  const tick = function () {
    const min = String(Math.trunc(time / 60)).padStart(2, '0');
    const sec = String(time % 60).padStart(2, '0');
    labelTimer.textContent = \`\${min}:\${sec}\`;  // 格式化为 mm:ss
    if (time === 0) {                            // 到 0 自动登出
      clearInterval(timer);
      labelWelcome.textContent = 'Log in to get started';
      containerApp.style.opacity = 0;
    }
    time--;                                      // 每秒递减（放最后）
  };
  let time = 120;                                // 倒计时 2 分钟
  tick();                                        // 立即执行一次
  const timer = setInterval(tick, 1000);         // 之后每秒执行
  return timer;
};

// 显示交易日期：用 Intl 本地化格式
const now = new Date();
labelDate.textContent = new Intl.DateTimeFormat('en-US').format(now);`,

    "mapty-planning": `// Mapty：项目概览与规划（用户故事 → 功能 → 流程图）
/*
 * 1) 用户故事（User Stories）：以「作为[用户]，我想[动作]，以便[收益]」描述需求
 *    - 作为用户，我想记录跑步锻炼及位置/距离/时间/配速/步频
 *    - 作为用户，我想记录骑行锻炼及位置/距离/时间/速度/海拔
 *    - 作为用户，我想在地图上看到所有锻炼
 *    - 作为用户，我想离开后再回来时仍能看到锻炼（持久化）
 *
 * 2) 功能（Features）：地图定位、点击地图记录、表单输入、列表展示、localStorage
 *
 * 3) 流程图（Flowchart）：什么事件发生 → 触发什么动作 → 更新什么数据/界面
 *
 * 4) 架构（Architecture）：如何组织代码（这里最终用 class App 集中管理）
 */
console.log('规划先行：用户故事驱动功能，流程图驱动实现，架构组织代码。');`,

    "mapty-geolocation": `// Mapty：使用 Geolocation API 获取坐标
if (navigator.geolocation) {                 // 老浏览器兼容判断
  navigator.geolocation.getCurrentPosition(
    function (position) {                    // 成功回调
      const { latitude } = position.coords;  // 解构出纬度
      const { longitude } = position.coords; // 解构出经度
      console.log(latitude, longitude);
      // 拼出谷歌地图链接，验证坐标
      console.log(\`https://www.google.com/maps/@\${latitude},\${longitude}\`);
      const coords = [latitude, longitude];
      // 拿到坐标后即可加载地图（下一步用 Leaflet）
    },
    function () {                            // 失败回调
      alert('Could not get your position');
    }
  );
}`,

    "mapty-leaflet-map": `// Mapty：用 Leaflet 第三方库显示地图
// HTML <head> 先引入 leaflet.css 与 leaflet.js（带 defer）
navigator.geolocation.getCurrentPosition(function (position) {
  const { latitude, longitude } = position.coords;
  const coords = [latitude, longitude];

  // L 是 Leaflet 暴露的全局命名空间；'map' 是容器元素 id
  const map = L.map('map').setView(coords, 13);  // 13 为缩放级别

  // 瓦片图层：地图由一格格 tile 组成，这里用 OpenStreetMap
  L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap',
  }).addTo(map);

  // 在坐标处放一个标记
  L.marker(coords).addTo(map).bindPopup('You are here!').openPopup();
});`,

    "mapty-map-marker": `// Mapty：监听地图点击，在点击处放标记
let mapEvent;

map.on('click', function (mapE) {            // Leaflet 的地图点击事件
  mapEvent = mapE;
  const { lat, lng } = mapEvent.latlng;      // 点击处坐标
  L.marker([lat, lng])
    .addTo(map)
    .bindPopup(
      L.popup({                              // 自定义弹出框样式
        maxWidth: 250,
        minWidth: 100,
        autoClose: false,                    // 不自动关闭
        closeOnClick: false,
        className: 'running-popup',
      })
    )
    .setPopupContent('Workout')
    .openPopup();
});`,

    "mapty-render-form": `// Mapty：点击地图显示表单，切换跑步/骑行字段
const form = document.querySelector('.form');
const inputType = document.querySelector('.form__input--type');

map.on('click', function (mapE) {
  mapEvent = mapE;
  form.classList.remove('hidden');           // 显示表单
  inputDistance.focus();                     // 聚焦距离输入
});

// 切换运动类型：跑步显示步频，骑行显示海拔
inputType.addEventListener('change', function () {
  inputElevation
    .closest('.form__row')
    .classList.toggle('form__row--hidden');
  inputCadence
    .closest('.form__row')
    .classList.toggle('form__row--hidden');
});`,

    "mapty-architecture": `// Mapty：用 class App 重构，把状态与方法集中管理
class App {
  #map;                       // 私有字段：地图实例
  #mapEvent;                  // 私有字段：地图点击事件
  #workouts = [];             // 私有字段：所有锻炼

  constructor() {
    this._getPosition();      // 构造时即获取定位
    // 事件绑定：注意用 bind 修正 this 指向当前实例
    form.addEventListener('submit', this._newWorkout.bind(this));
    inputType.addEventListener('change', this._toggleElevationField);
  }

  _getPosition() {
    if (navigator.geolocation)
      navigator.geolocation.getCurrentPosition(
        this._loadMap.bind(this),  // 回调里 this 默认 undefined，需 bind
        function () {
          alert('Could not get your position');
        }
      );
  }
}
const app = new App();        // 启动应用`,

    "mapty-workout-classes": `// Mapty：用类继承管理锻炼数据
class Workout {               // 父类：公共数据
  date = new Date();
  id = (Date.now() + '').slice(-10);  // 用时间戳生成简单唯一 id
  constructor(coords, distance, duration) {
    this.coords = coords;     // [纬度, 经度]
    this.distance = distance; // 公里
    this.duration = duration; // 分钟
  }
}

class Running extends Workout {       // 子类：跑步
  type = 'running';
  constructor(coords, distance, duration, cadence) {
    super(coords, distance, duration);
    this.cadence = cadence;
    this.calcPace();          // 构造里直接算配速
  }
  calcPace() {
    this.pace = this.duration / this.distance; // 分钟/公里
    return this.pace;
  }
}

class Cycling extends Workout {       // 子类：骑行
  type = 'cycling';
  constructor(coords, distance, duration, elevationGain) {
    super(coords, distance, duration);
    this.elevationGain = elevationGain;
    this.calcSpeed();
  }
  calcSpeed() {
    this.speed = this.distance / (this.duration / 60); // 公里/小时
    return this.speed;
  }
}`,

    "mapty-new-workout": `// Mapty：创建新锻炼（校验 → 建对象 → 入数组 → 放标记）
_newWorkout(e) {
  e.preventDefault();
  // 小工具：校验所有输入是否为有限正数
  const validInputs = (...inputs) => inputs.every(inp => Number.isFinite(inp));
  const allPositive = (...inputs) => inputs.every(inp => inp > 0);

  const type = inputType.value;
  const distance = +inputDistance.value;
  const duration = +inputDuration.value;
  const { lat, lng } = this.#mapEvent.latlng;
  let workout;

  if (type === 'running') {
    const cadence = +inputCadence.value;
    if (!validInputs(distance, duration, cadence) || !allPositive(distance, duration, cadence))
      return alert('Inputs have to be positive numbers!');
    workout = new Running([lat, lng], distance, duration, cadence);
  }
  if (type === 'cycling') {
    const elevation = +inputElevation.value;
    if (!validInputs(distance, duration, elevation) || !allPositive(distance, duration))
      return alert('Inputs have to be positive numbers!');
    workout = new Cycling([lat, lng], distance, duration, elevation);
  }
  this.#workouts.push(workout);      // 入数组
  this._renderWorkoutMarker(workout); // 放地图标记
}`,

    "mapty-render-list": `// Mapty：把锻炼渲染为侧边栏列表项
_renderWorkout(workout) {
  let html = \`
    <li class="workout workout--\${workout.type}" data-id="\${workout.id}">
      <h2 class="workout__title">\${workout.description}</h2>
      <div class="workout__details">
        <span class="workout__icon">\${workout.type === 'running' ? '🏃' : '🚴'}</span>
        <span class="workout__value">\${workout.distance}</span>
        <span class="workout__unit">km</span>
      </div>\`;

  if (workout.type === 'running')
    html += \`
      <div class="workout__details">
        <span class="workout__value">\${workout.pace.toFixed(1)}</span>
        <span class="workout__unit">min/km</span>
      </div></li>\`;

  if (workout.type === 'cycling')
    html += \`
      <div class="workout__details">
        <span class="workout__value">\${workout.speed.toFixed(1)}</span>
        <span class="workout__unit">km/h</span>
      </div></li>\`;

  form.insertAdjacentHTML('afterend', html);  // 插到表单后面
}`,

    "mapty-move-marker": `// Mapty：点击列表项平移地图到对应标记
containerWorkouts.addEventListener('click', function (e) {
  // 事件委托：找到被点的 .workout 元素
  const workoutEl = e.target.closest('.workout');
  if (!workoutEl) return;                       // 守卫：点空白处不处理

  // 用 data-id 在数组里找出对应的锻炼对象
  const workout = this.#workouts.find(
    work => work.id === workoutEl.dataset.id
  );

  // setView 把地图平移到该锻炼坐标，带动画
  this.#map.setView(workout.coords, 13, {
    animate: true,
    pan: { duration: 1 },
  });
}.bind(app));`,

    "mapty-localstorage": `// Mapty：用 localStorage 持久化锻炼数据
_setLocalStorage() {
  // 对象 → JSON 字符串存入浏览器本地存储
  localStorage.setItem('workouts', JSON.stringify(this.#workouts));
}

_getLocalStorage() {
  const data = JSON.parse(localStorage.getItem('workouts'));
  if (!data) return;                  // 没数据直接返回
  this.#workouts = data;              // 恢复数组
  // ⚠️ 注意：从 JSON 还原的是普通对象，原型链已丢失（无 calcPace 等方法）
  this.#workouts.forEach(work => {
    this._renderWorkout(work);        // 渲染到列表
  });
}

// 清空存储并刷新页面
reset() {
  localStorage.removeItem('workouts');
  location.reload();
}`,

    "forkify-planning": `// Forkify：项目概览与规划（MVC 架构 + 用户故事）
/*
 * 用户故事：
 *   - 作为用户，我想搜索菜谱，以便找到想做的菜
 *   - 作为用户，我想调整份量，以便按人数计算配料
 *   - 作为用户，我想收藏菜谱（书签），以便日后再看
 *   - 作为用户，我想上传自己的菜谱
 *
 * 功能：搜索+分页、加载渲染菜谱、调整份量、书签、上传
 *
 * MVC 架构（关注点分离）：
 *   Model      —— 数据与业务逻辑（state、AJAX）
 *   View       —— 渲染与 UI（每个视图一个类）
 *   Controller —— 协调 Model 与 View（处理事件）
 */
import * as model from './model.js';
import recipeView from './views/recipeView.js';
console.log('Forkify：MVC 分层，Controller 居中协调 Model 与 View。');`,

    "forkify-load-recipe": `// Forkify：用 async/await + fetch 从 API 加载菜谱
const loadRecipe = async function (id) {
  try {
    // 1) 请求菜谱：fetch 返回 Promise，await 等待结果
    const res = await fetch(
      \`https://forkify-api.herokuapp.com/api/v2/recipes/\${id}\`
    );
    const data = await res.json();        // 再 await 解析 JSON

    // 2) 手动抛错：fetch 不会因 404 拒绝，需检查 ok
    if (!res.ok) throw new Error(\`\${data.message} (\${res.status})\`);

    // 3) 重命名字段（去掉下划线），存入 state
    const { recipe } = data.data;
    state.recipe = {
      id: recipe.id,
      title: recipe.title,
      publisher: recipe.publisher,
      sourceUrl: recipe.source_url,
      image: recipe.image_url,
      servings: recipe.servings,
      cookingTime: recipe.cooking_time,
      ingredients: recipe.ingredients,
    };
  } catch (err) {
    alert(err);                           // 简单错误处理
  }
};`,

    "forkify-render-recipe": `// Forkify：用模板字符串把菜谱渲染到页面
const renderRecipe = function (recipe) {
  const markup = \`
    <figure class="recipe__fig">
      <img src="\${recipe.image}" alt="\${recipe.title}" class="recipe__img" />
      <h1 class="recipe__title"><span>\${recipe.title}</span></h1>
    </figure>
    <div class="recipe__details">
      <span class="recipe__info-data">\${recipe.cookingTime}</span> minutes
      <span class="recipe__info-data">\${recipe.servings}</span> servings
    </div>
    <ul class="recipe__ingredient-list">
      \${recipe.ingredients
        .map(
          ing => \`<li class="recipe__ingredient">
            \${ing.quantity ?? ''} \${ing.unit} \${ing.description}
          </li>\`
        )
        .join('')}
    </ul>\`;

  // 渲染前先清空容器，再插入新 HTML
  recipeContainer.innerHTML = '';
  recipeContainer.insertAdjacentHTML('afterbegin', markup);
};`,

    "forkify-events": `// Forkify：监听 load 与 hashchange 事件加载菜谱
const showRecipe = async function () {
  // 从 URL 取出 hash（# 后面的菜谱 id），去掉首字符 #
  const id = window.location.hash.slice(1);
  if (!id) return;                      // 守卫：没有 id 不处理
  await loadRecipe(id);                 // 加载并渲染
};

// 多事件复用同一处理器：切换 hash、刷新页面都触发
['hashchange', 'load'].forEach(ev =>
  window.addEventListener(ev, showRecipe)
);

// 等价写法：
// window.addEventListener('hashchange', showRecipe);
// window.addEventListener('load', showRecipe);`,

    "forkify-mvc": `// Forkify：MVC 架构与重构（Controller 协调 Model 与 View）
// ---- model.js（数据层）----
export const state = { recipe: {} };
export const loadRecipe = async function (id) {
  const data = await getJSON(\`\${API_URL}\${id}\`);
  state.recipe = createRecipeObject(data); // 业务逻辑：整理数据
};

// ---- recipeView.js（视图层，类）----
class RecipeView {
  _parentElement = document.querySelector('.recipe');
  render(data) {                            // 只管渲染，不碰数据
    this._data = data;
    this._parentElement.innerHTML = this._generateMarkup();
  }
}

// ---- controller.js（控制层，协调者）----
const controlRecipes = async function () {
  const id = window.location.hash.slice(1);
  recipeView.renderSpinner();
  await model.loadRecipe(id);               // 调用 Model
  recipeView.render(model.state.recipe);    // 调用 View
};`,

    "forkify-helpers-config": `// Forkify：辅助函数 helpers.js 与配置 config.js
// ---- config.js：集中存放常量（只放会复用的"魔法值"）----
export const API_URL = 'https://forkify-api.herokuapp.com/api/v2/recipes/';
export const TIMEOUT_SEC = 10;
export const RES_PER_PAGE = 10;

// ---- helpers.js：抽取可复用逻辑 ----
const timeout = function (s) {            // 超时保护：避免请求卡死
  return new Promise(function (_, reject) {
    setTimeout(function () {
      reject(new Error(\`Request took too long! Timeout after \${s} seconds\`));
    }, s * 1000);
  });
};

export const getJSON = async function (url) {
  // Promise.race：请求与超时谁先完成用谁
  const res = await Promise.race([fetch(url), timeout(TIMEOUT_SEC)]);
  const data = await res.json();
  if (!res.ok) throw new Error(\`\${data.message} (\${res.status})\`);
  return data;
};`,

    "forkify-pubsub": `// Forkify：发布-订阅模式（解耦 View 与 Controller）
// View 监听事件却不知道"如何处理"，Controller 提供处理器却不碰 DOM
// ---- recipeView.js（发布者：暴露 addHandler 订阅事件）----
class RecipeView {
  // 订阅方法：接收一个 handler 回调
  addHandlerRender(handler) {
    // load / hashchange 触发时调用注入进来的 handler
    ['hashchange', 'load'].forEach(ev =>
      window.addEventListener(ev, handler)
    );
  }
}

// ---- controller.js（订阅者：注入回调函数）----
const controlRecipes = async function () {
  const id = window.location.hash.slice(1);
  await model.loadRecipe(id);
  recipeView.render(model.state.recipe);
};

const init = function () {
  // 把控制器函数订阅到视图：View 在合适时机回调它
  recipeView.addHandlerRender(controlRecipes);
};
init();`,

    "forkify-error-success": `// Forkify：View 基类统一 renderError / renderMessage
class View {
  _data;

  renderError(message = this._errorMessage) {
    const markup = \`
      <div class="error">
        <p>\${message}</p>
      </div>\`;
    this._clear();
    this._parentElement.insertAdjacentHTML('afterbegin', markup);
  }

  renderMessage(message = this._message) {
    const markup = \`
      <div class="message">
        <p>\${message}</p>
      </div>\`;
    this._clear();
    this._parentElement.insertAdjacentHTML('afterbegin', markup);
  }

  _clear() {
    this._parentElement.innerHTML = '';    // 清空容器
  }
}
// 各视图 extends View，即可复用 renderError / renderMessage`,

    "forkify-search": `// Forkify：实现搜索结果
// ---- model.js ----
export const loadSearchResults = async function (query) {
  try {
    state.search.query = query;
    const data = await getJSON(\`\${API_URL}?search=\${query}\`);
    // map 整理每条结果的字段
    state.search.results = data.data.recipes.map(rec => ({
      id: rec.id,
      title: rec.title,
      publisher: rec.publisher,
      image: rec.image_url,
    }));
    state.search.page = 1;                 // 重置到第一页
  } catch (err) {
    throw err;
  }
};

// ---- controller.js ----
const controlSearchResults = async function () {
  const query = searchView.getQuery();     // 1) 读取搜索词
  if (!query) return;
  await model.loadSearchResults(query);     // 2) 请求结果
  resultsView.render(model.getSearchResultsPage()); // 3) 渲染当前页
};`,

    "forkify-pagination": `// Forkify：实现分页（按页切片 + 渲染上一页/下一页按钮）
// ---- model.js：按页返回 10 条结果 ----
export const getSearchResultsPage = function (page = state.search.page) {
  state.search.page = page;
  const start = (page - 1) * state.search.resultsPerPage; // 0, 10, 20...
  const end = page * state.search.resultsPerPage;          // 10, 20, 30...
  return state.search.results.slice(start, end);
};

// ---- paginationView.js：按场景渲染按钮 ----
_generateMarkup() {
  const curPage = this._data.page;
  const numPages = Math.ceil(
    this._data.results.length / this._data.resultsPerPage
  );
  // 第一页且有更多页：只显示"下一页"
  if (curPage === 1 && numPages > 1) return this._btnNext(curPage);
  // 最后一页：只显示"上一页"
  if (curPage === numPages && numPages > 1) return this._btnPrev(curPage);
  // 中间页：两个按钮都显示
  if (curPage < numPages) return this._btnPrev(curPage) + this._btnNext(curPage);
  return '';                               // 只有一页：不显示按钮
}`,

    "forkify-servings": `// Forkify：按份量比例更新各配料用量
// ---- model.js ----
export const updateServings = function (newServings) {
  state.recipe.ingredients.forEach(ing => {
    // 新用量 = 旧用量 * 新份量 / 旧份量
    ing.quantity = (ing.quantity * newServings) / state.recipe.servings;
  });
  state.recipe.servings = newServings;     // 更新份量
};

// ---- controller.js ----
const controlServings = function (newServings) {
  model.updateServings(newServings);       // 1) 更新 state 数据
  recipeView.update(model.state.recipe);   // 2) 只更新变化的 DOM
};

// 视图里按 + / - 按钮读取 data-update-to 得到新份量
// <button data-update-to="\${servings + 1}">+</button>`,

    "forkify-dom-updates": `// Forkify：DOM 更新算法（只更新变化的节点）
update(data) {
  this._data = data;
  const newMarkup = this._generateMarkup();    // 生成新标记字符串

  // 把字符串转成虚拟 DOM 片段，便于逐节点比较
  const newDOM = document.createRange().createContextualFragment(newMarkup);
  const newElements = Array.from(newDOM.querySelectorAll('*'));
  const curElements = Array.from(this._parentElement.querySelectorAll('*'));

  newElements.forEach((newEl, i) => {
    const curEl = curElements[i];
    // 1) 文本变了才更新文本内容
    if (
      !newEl.isEqualNode(curEl) &&
      newEl.firstChild?.nodeValue.trim() !== ''
    ) {
      curEl.textContent = newEl.textContent;
    }
    // 2) 属性变了才更新属性（如 data-update-to）
    if (!newEl.isEqualNode(curEl))
      Array.from(newEl.attributes).forEach(attr =>
        curEl.setAttribute(attr.name, attr.value)
      );
  });
}`,

    "forkify-bookmarks": `// Forkify：实现书签（增删 + 持久化 + 渲染状态）
export const addBookmark = function (recipe) {
  state.bookmarks.push(recipe);                  // 加入书签数组
  // 标记当前菜谱已收藏
  if (recipe.id === state.recipe.id) state.recipe.bookmarked = true;
  persistBookmarks();                            // 存入 localStorage
};

export const deleteBookmark = function (id) {
  const index = state.bookmarks.findIndex(el => el.id === id);
  state.bookmarks.splice(index, 1);              // 按下标删除
  if (id === state.recipe.id) state.recipe.bookmarked = false;
  persistBookmarks();
};

const persistBookmarks = function () {
  localStorage.setItem('bookmarks', JSON.stringify(state.bookmarks));
};

// 启动时恢复书签
const init = function () {
  const storage = localStorage.getItem('bookmarks');
  if (storage) state.bookmarks = JSON.parse(storage);
};`,

    "forkify-upload": `// Forkify：上传新菜谱（收集表单 → 转格式 → POST）
export const uploadRecipe = async function (newRecipe) {
  try {
    // 1) 把表单条目转成 API 需要的 ingredients 数组
    const ingredients = Object.entries(newRecipe)
      .filter(entry => entry[0].startsWith('ingredient') && entry[1] !== '')
      .map(ing => {
        const ingArr = ing[1].split(',').map(el => el.trim());
        const [quantity, unit, description] = ingArr;
        return { quantity: quantity ? +quantity : null, unit, description };
      });

    // 2) 组装菜谱对象
    const recipe = {
      title: newRecipe.title,
      source_url: newRecipe.sourceUrl,
      cooking_time: +newRecipe.cookingTime,
      servings: +newRecipe.servings,
      ingredients,
    };

    // 3) POST 上传到 API，并把返回数据存入 state
    const data = await sendJSON(\`\${API_URL}?key=\${KEY}\`, recipe);
    state.recipe = createRecipeObject(data);
    addBookmark(state.recipe);
  } catch (err) {
    throw err;
  }
};`,

    "forkify-finishing": `// Forkify：收尾与发布（加载动画、错误处理、构建）
// 1) 加载动画：每个异步操作前先渲染 spinner
class View {
  renderSpinner() {
    const markup = \`
      <div class="spinner">
        <svg><use href="\${icons}#icon-loader"></use></svg>
      </div>\`;
    this._clear();
    this._parentElement.insertAdjacentHTML('afterbegin', markup);
  }
}

// 2) 完善错误处理：try/catch + renderError
const controlRecipes = async function () {
  try {
    recipeView.renderSpinner();
    await model.loadRecipe(id);
    recipeView.render(model.state.recipe);
  } catch (err) {
    recipeView.renderError();      // 友好提示
  }
};

// 3) 构建发布：用 Parcel 打包压缩
//    npm run build  →  生成 dist/ 目录，部署到服务器
console.log('收尾：spinner + 错误提示 + 打包构建，应用即可发布。');`
};
