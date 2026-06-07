/**
 * 模块十三 · 全栈应用开发完整体验 —— 主面板模拟器
 *
 * 主线：用已学的 JS 知识，从零造一个完整的「待办/笔记」全栈应用，
 *       带学习者走完 需求 → 前端 → 后端 → 数据库 → 认证 → 部署 的全流程。
 *
 * 契约：每个函数 ≥2 条开场 explain + viz() 结构化可视化 + State.setTimeout 串 ≥3 步
 *       （每步 explain 且 codeHL 点亮 1~20 内的代码行）+ 收尾 State.setRunning(mod,false)，
 *       全函数 explain ≥4 条，DOM 访问前 if($('id')) 防御，专属 id 用 fs13- 前缀。
 *
 * 可视化策略（结构化真实动画，禁止装饰性飞行小球作为主可视化）：
 *   三层架构盒（浏览器/服务器/数据库）、请求往返管线、状态机、CRUD 列表、
 *   目录树、调用栈、事件循环分区等。
 *
 * 公共助手 spd/viz/setMetrics/codeHL 等定义在 simulators-common.js。
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

/* —— 模块内部小工具：渲染三层架构盒（浏览器 / 服务器 / 数据库）—— */
function fs13ThreeTier(opt) {
    opt = opt || {};
    function box(id, icon, title, color, sub) {
        return '<div id="' + id + '" style="flex:1;border:2px solid ' + color + ';border-radius:10px;padding:12px;text-align:center;background:rgba(0,0,0,.25);transition:all .3s">'
            + '<div style="font-size:22px">' + icon + '</div>'
            + '<div style="font-size:12px;color:' + color + ';margin-top:4px">' + title + '</div>'
            + '<div style="font-size:11px;color:var(--text-dim);margin-top:4px">' + (sub || '') + '</div>'
            + '</div>';
    }
    return '<div style="display:flex;align-items:center;gap:8px;padding:8px">'
        + box('fs13-tier-fe', '🖥️', '浏览器 / 前端', 'var(--blue)', 'UI + 交互')
        + '<div id="fs13-arrow-1" style="font-size:18px;color:var(--text-muted)">⇄</div>'
        + box('fs13-tier-be', '⚙️', '服务器 / 后端', 'var(--green)', '路由 + 逻辑')
        + '<div id="fs13-arrow-2" style="font-size:18px;color:var(--text-muted)">⇄</div>'
        + box('fs13-tier-db', '🗄️', '数据库', 'var(--purple)', '持久化存储')
        + '</div>';
}

// ==================== M13-01 全栈三层架构总览 ====================
Simulators.fullstackOverview = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 全栈三层架构总览 =====', 'info');
    explain('全栈 = 浏览器(前端) + 服务器(后端) + 数据库三层协作。', 'info');
    setMetrics('0', '-', '三层架构');

    viz(`<div style="padding:14px">
        ${fs13ThreeTier()}
        <div id="fs13-ov-msg" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:8px;font-family:var(--mono);font-size:12px;text-align:center">点击运行，观察一次数据流向</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 前端在浏览器运行，负责界面与交互，通过 fetch 发起请求。', 'info');
        codeHL([4, 5, 6]);
        if ($('fs13-tier-fe')) $('fs13-tier-fe').style.background = 'rgba(0,229,255,.18)';
        if ($('fs13-ov-msg')) $('fs13-ov-msg').textContent = '前端 fetch("/api/todos") 发出请求 →';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 后端接收请求、处理业务逻辑，是唯一能读写数据库的一方。', 'info');
        codeHL([12, 13, 14]);
        if ($('fs13-tier-be')) $('fs13-tier-be').style.background = 'rgba(34,197,94,.18)';
        if ($('fs13-arrow-1')) $('fs13-arrow-1').style.color = 'var(--blue)';
        if ($('fs13-ov-msg')) $('fs13-ov-msg').textContent = '后端路由命中 → 查询数据库';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 数据库持久化数据，应用重启后数据依然存在。', 'info');
        codeHL([18, 19, 20]);
        if ($('fs13-tier-db')) $('fs13-tier-db').style.background = 'rgba(168,85,247,.2)';
        if ($('fs13-arrow-2')) $('fs13-arrow-2').style.color = 'var(--green)';
        if ($('fs13-ov-msg')) $('fs13-ov-msg').textContent = '数据库返回数据 → 后端 → 前端渲染';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 单向依赖：前端不直连数据库，必须经后端 API（关注点分离）。', 'info');
        codeHL([16, 17]);
        if ($('fs13-ov-msg')) $('fs13-ov-msg').textContent = '✓ 三层各司其职：UI / 逻辑 / 存储';
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 全栈开发就是让这三层正确协作的完整工程。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M13-02 需求规划 ====================
Simulators.fullstackPlanning = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 需求规划：用户故事 → 功能 → 数据模型 =====', 'info');
    explain('动手写代码前，先想清楚要做什么、需要哪些数据。', 'info');
    setMetrics('0', '-', '需求分析');

    viz(`<div style="padding:14px;display:flex;flex-direction:column;gap:10px">
        <div id="fs13-pl-story" style="border:1px solid var(--blue);border-radius:8px;padding:10px;opacity:.4;transition:all .3s">
            <div style="font-size:11px;color:var(--blue)">① 用户故事</div>
            <div id="fs13-pl-story-c" style="font-size:12px;color:var(--text-dim);margin-top:4px">作为用户，我想…以便…</div>
        </div>
        <div style="text-align:center;color:var(--text-muted)">↓ 拆解</div>
        <div id="fs13-pl-feat" style="border:1px solid var(--green);border-radius:8px;padding:10px;opacity:.4;transition:all .3s">
            <div style="font-size:11px;color:var(--green)">② 功能清单</div>
            <div id="fs13-pl-feat-c" style="font-size:12px;color:var(--text-dim);margin-top:4px">增 / 删 / 改 / 查 / 登录</div>
        </div>
        <div style="text-align:center;color:var(--text-muted)">↓ 抽象</div>
        <div id="fs13-pl-model" style="border:1px solid var(--purple);border-radius:8px;padding:10px;opacity:.4;transition:all .3s">
            <div style="font-size:11px;color:var(--purple)">③ 数据模型</div>
            <div id="fs13-pl-model-c" style="font-size:12px;color:var(--text-dim);margin-top:4px;font-family:var(--mono)">{ id, text, done, userId }</div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① 用户故事：以「作为…我想…以便…」描述真实需求。', 'info');
        codeHL([4, 5, 6]);
        if ($('fs13-pl-story')) $('fs13-pl-story').style.opacity = '1';
        if ($('fs13-pl-story-c')) $('fs13-pl-story-c').textContent = '作为用户，我想新增/标记/删除待办';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 把每条故事拆成可实现的功能点（对应一个个 API）。', 'info');
        codeHL([13, 14, 15]);
        if ($('fs13-pl-feat')) $('fs13-pl-feat').style.opacity = '1';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 数据模型：定义实体字段与类型，是前后端共同的契约。', 'info');
        codeHL([18, 19, 20]);
        if ($('fs13-pl-model')) $('fs13-pl-model').style.opacity = '1';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 规划顺序：故事驱动功能，功能驱动数据，避免盲目编码。', 'info');
        codeHL([9, 10]);
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 想清楚再动手，是全栈开发省返工的关键一步。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M13-03 项目结构与模块拆分 ====================
Simulators.fullstackStructure = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 项目结构：前后端目录 + ES 模块拆分 =====', 'info');
    explain('合理的目录与模块拆分让职责清晰、便于维护。', 'info');
    setMetrics('0', '-', '模块化');

    viz(`<div style="padding:14px">
        <div style="display:flex;gap:10px">
            <div style="flex:1">
                <div id="fs13-st-client" style="border:1px solid var(--blue);border-radius:8px;padding:10px;transition:all .3s">
                    <div style="font-size:12px;color:var(--blue)">📁 client/（前端）</div>
                    <div id="fs13-st-c1" style="font-size:11px;color:var(--text-dim);font-family:var(--mono);margin-top:6px">app.js</div>
                    <div id="fs13-st-c2" style="font-size:11px;color:var(--text-dim);font-family:var(--mono)">api.js</div>
                    <div id="fs13-st-c3" style="font-size:11px;color:var(--text-dim);font-family:var(--mono)">ui.js</div>
                </div>
            </div>
            <div style="flex:1">
                <div id="fs13-st-server" style="border:1px solid var(--green);border-radius:8px;padding:10px;transition:all .3s">
                    <div style="font-size:12px;color:var(--green)">📁 server/（后端）</div>
                    <div style="font-size:11px;color:var(--text-dim);font-family:var(--mono);margin-top:6px">server.js</div>
                    <div style="font-size:11px;color:var(--text-dim);font-family:var(--mono)">routes.js</div>
                    <div style="font-size:11px;color:var(--text-dim);font-family:var(--mono)">db.js</div>
                </div>
            </div>
        </div>
        <div id="fs13-st-msg" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:8px;font-family:var(--mono);font-size:12px;text-align:center">import / export 把模块连起来</div>
    </div>`);

    State.setTimeout(() => {
        explain('① api.js 用 export 暴露 fetchTodos，封装通信细节。', 'info');
        codeHL([8, 9, 10]);
        if ($('fs13-st-c2')) $('fs13-st-c2').style.color = 'var(--blue)';
        if ($('fs13-st-msg')) $('fs13-st-msg').textContent = 'export async function fetchTodos()';
    }, spd(800));
    State.setTimeout(() => {
        explain('② ui.js 用 export 暴露 renderTodos，只负责渲染界面。', 'info');
        codeHL([14, 15, 16]);
        if ($('fs13-st-c3')) $('fs13-st-c3').style.color = 'var(--blue)';
        if ($('fs13-st-msg')) $('fs13-st-msg').textContent = 'export function renderTodos()';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ app.js 用 import 组合各模块，是程序入口。', 'info');
        codeHL([20, 21]);
        if ($('fs13-st-c1')) $('fs13-st-c1').style.color = 'var(--blue)';
        if ($('fs13-st-client')) $('fs13-st-client').style.background = 'rgba(0,229,255,.12)';
        if ($('fs13-st-msg')) $('fs13-st-msg').textContent = 'import { fetchTodos } from "./api.js"';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 前后端目录分离，每个文件职责单一，便于独立维护测试。', 'info');
        codeHL([1, 2, 3]);
        if ($('fs13-st-server')) $('fs13-st-server').style.background = 'rgba(34,197,94,.12)';
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 好的结构是后续所有功能能稳步叠加的地基。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M13-04 前端 UI：渲染待办列表 ====================
Simulators.fullstackFrontendUi = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 前端 UI：把数据渲染成 DOM 列表 =====', 'info');
    explain('用 map 把待办数组拼成 HTML，写进容器即可成列表。', 'info');
    setMetrics('0', '-', 'DOM 渲染');

    viz(`<div style="padding:14px">
        <div style="display:flex;gap:12px;align-items:flex-start">
            <div style="flex:1">
                <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">数据（state.todos）</div>
                <div id="fs13-ui-data" style="font-family:var(--mono);font-size:11px;background:rgba(0,0,0,.3);border-radius:6px;padding:8px;color:var(--text-dim)">[]</div>
            </div>
            <div style="font-size:18px;color:var(--blue);align-self:center">→</div>
            <div style="flex:1">
                <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">界面（#todo-list）</div>
                <ul id="fs13-ui-list" style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;min-height:80px"></ul>
            </div>
        </div>
        <div id="fs13-ui-msg" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">点击运行，观察「数据 → 界面」</div>
    </div>`);

    function renderItem(text, done) {
        return '<li style="display:flex;align-items:center;gap:8px;border:1px solid var(--border);border-radius:6px;padding:6px 10px;font-size:12px;' + (done ? 'opacity:.6;text-decoration:line-through' : '') + '">'
            + '<input type="checkbox" ' + (done ? 'checked' : '') + ' disabled><span>' + text + '</span></li>';
    }

    State.setTimeout(() => {
        explain('① 状态为空数组时，渲染「暂无待办」的占位提示。', 'info');
        codeHL([6, 7, 8]);
        if ($('fs13-ui-list')) $('fs13-ui-list').innerHTML = '<li style="color:var(--text-muted);font-size:12px;text-align:center;padding:10px">暂无待办，先添加一条吧</li>';
        if ($('fs13-ui-msg')) $('fs13-ui-msg').textContent = 'todos.length === 0 → 占位提示';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 数据进来了：用 map 遍历每条待办生成 <li>。', 'info');
        codeHL([11, 12, 13]);
        if ($('fs13-ui-data')) $('fs13-ui-data').textContent = '[{text:"搭建前端骨架",done:true}]';
        if ($('fs13-ui-list')) $('fs13-ui-list').innerHTML = renderItem('搭建前端骨架', true);
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 多条数据时拼接 join("")，一次性写入 innerHTML。', 'info');
        codeHL([14, 15, 16]);
        if ($('fs13-ui-data')) $('fs13-ui-data').textContent = '[{…done:true},{…done:false}]';
        if ($('fs13-ui-list')) $('fs13-ui-list').innerHTML = renderItem('搭建前端骨架', true) + renderItem('渲染待办列表', false);
        if ($('fs13-ui-msg')) $('fs13-ui-msg').textContent = 'todos.map(...).join("") → innerHTML';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ done 字段决定样式：完成项加删除线，体现状态映射界面。', 'info');
        codeHL([12, 13]);
        if ($('fs13-ui-msg')) $('fs13-ui-msg').textContent = '✓ UI 是状态的纯函数：相同数据 → 相同界面';
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 前端的核心：把数据变成用户看得见的界面。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M13-05 应用状态管理 ====================
Simulators.fullstackState = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 应用状态：内存里的单一数据源 =====', 'info');
    explain('用一个 state 对象集中保存数据，所有修改都走函数。', 'info');
    setMetrics('0', '-', '状态管理');

    viz(`<div style="padding:14px">
        ${memCells('fs13s', [
            { name: 'todos', value: '[]' },
            { name: 'filter', value: '"all"' },
            { name: 'user', value: 'null' }
        ])}
        <div id="fs13-s-msg" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:8px;font-family:var(--mono);font-size:12px;text-align:center">state 是整个应用的「单一数据源」</div>
    </div>`);

    State.setTimeout(() => {
        explain('① state 对象集中持有 todos / filter / user 三块数据。', 'info');
        codeHL([2, 3, 4]);
        memState('fs13s', 0, 'current'); memState('fs13s', 1, 'current'); memState('fs13s', 2, 'current');
    }, spd(800));
    State.setTimeout(() => {
        explain('② addTodo 往 todos 里 push 一条，修改集中可追踪。', 'info');
        codeHL([8, 9, 10]);
        memValue('fs13s', 0, '[{id,text,done}]'); memState('fs13s', 0, 'change');
        if ($('fs13-s-msg')) $('fs13-s-msg').textContent = 'addTodo("...") → state.todos.push(todo)';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ toggleTodo 用 find 定位后翻转 done 标记。', 'info');
        codeHL([14, 15, 16]);
        if ($('fs13-s-msg')) $('fs13-s-msg').textContent = 'toggleTodo(id) → t.done = !t.done';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 派生数据（visibleTodos）实时算出，不另存避免不一致。', 'info');
        codeHL([18, 19, 20]);
        memValue('fs13s', 1, '"active"'); memState('fs13s', 1, 'key');
        if ($('fs13-s-msg')) $('fs13-s-msg').textContent = 'filter 变化 → visibleTodos() 实时过滤';
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 单一数据源让界面与数据始终一致，便于排查问题。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M13-06 事件委托驱动交互 ====================
Simulators.fullstackEvents = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 事件委托：一个监听器处理所有子项 =====', 'info');
    explain('在父容器监听 click，用 closest/matches 判断点到了谁。', 'info');
    setMetrics('0', '-', '事件委托');

    viz(`<div style="padding:14px">
        <div id="fs13-ev-list" style="border:2px dashed var(--blue);border-radius:8px;padding:10px">
            <div style="font-size:11px;color:var(--blue);margin-bottom:8px">#todo-list（在此绑定唯一监听器）</div>
            <div id="fs13-ev-i1" style="display:flex;align-items:center;gap:8px;border:1px solid var(--border);border-radius:6px;padding:6px 10px;margin-bottom:6px;font-size:12px;transition:all .3s"><input type="checkbox" disabled><span>学习事件委托</span><button style="margin-left:auto;border:none;background:var(--pink);color:#000;border-radius:4px;padding:1px 7px">×</button></div>
            <div id="fs13-ev-i2" style="display:flex;align-items:center;gap:8px;border:1px solid var(--border);border-radius:6px;padding:6px 10px;font-size:12px;transition:all .3s"><input type="checkbox" disabled><span>新增的待办项</span><button style="margin-left:auto;border:none;background:var(--pink);color:#000;border-radius:4px;padding:1px 7px">×</button></div>
        </div>
        <div id="fs13-ev-msg" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:8px;font-family:var(--mono);font-size:12px;text-align:center">点击运行</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 表单 submit 时 preventDefault，阻止页面刷新。', 'info');
        codeHL([5, 6, 7]);
        if ($('fs13-ev-msg')) $('fs13-ev-msg').textContent = 'form.submit → e.preventDefault()';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 点击事件冒泡到 #todo-list，用 closest("li") 找到所在项。', 'info');
        codeHL([16, 17, 18]);
        if ($('fs13-ev-i1')) $('fs13-ev-i1').style.background = 'rgba(0,229,255,.15)';
        if ($('fs13-ev-msg')) $('fs13-ev-msg').textContent = 'e.target.closest("li") → 定位待办项';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 用 matches(".del") 判断：点的是删除按钮就删除。', 'info');
        codeHL([19, 20, 21]);
        if ($('fs13-ev-i1')) { $('fs13-ev-i1').style.opacity = '0'; $('fs13-ev-i1').style.transform = 'translateX(30px)'; }
        if ($('fs13-ev-msg')) $('fs13-ev-msg').textContent = 'matches(".del") → removeTodo(id)';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 委托的好处：动态新增的待办项无需重新绑定事件。', 'info');
        codeHL([22, 23]);
        if ($('fs13-ev-i2')) $('fs13-ev-i2').style.background = 'rgba(34,197,94,.15)';
        if ($('fs13-ev-msg')) $('fs13-ev-msg').textContent = '✓ 新项自动享有同一套交互逻辑';
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 事件委托减少监听器数量，对动态列表尤其高效。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M13-07 后端：HTTP 服务与路由分发 ====================
Simulators.fullstackBackend = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 后端：Node HTTP 服务 + 路由分发 =====', 'info');
    explain('服务器收到请求后，按「方法 + 路径」分发给对应处理函数。', 'info');
    setMetrics('0', '-', '路由分发');

    viz(`<div style="padding:14px">
        <div id="fs13-be-req" style="border:1px solid var(--blue);border-radius:8px;padding:8px;font-family:var(--mono);font-size:12px;text-align:center;color:var(--blue)">收到请求：GET /api/todos</div>
        <div style="text-align:center;color:var(--text-muted);margin:6px">↓ router(req, res)</div>
        <div style="display:flex;flex-direction:column;gap:6px">
            <div id="fs13-be-r1" style="border:1px solid var(--border);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;transition:all .3s">GET  /api/todos  → getTodos()</div>
            <div id="fs13-be-r2" style="border:1px solid var(--border);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;transition:all .3s">POST /api/todos  → createTodo()</div>
            <div id="fs13-be-r3" style="border:1px solid var(--border);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;transition:all .3s">否则 → 404 Not Found</div>
        </div>
        <div id="fs13-be-msg" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:8px;font-size:12px;text-align:center">点击运行</div>
    </div>`);

    State.setTimeout(() => {
        explain('① http.createServer 起服务，每个请求都进入 router。', 'info');
        codeHL([2, 3, 4]);
        if ($('fs13-be-msg')) $('fs13-be-msg').textContent = 'server.listen(3000) 监听端口';
    }, spd(800));
    State.setTimeout(() => {
        explain('② router 读取 req.method 与 req.url 作为分发依据。', 'info');
        codeHL([6, 7, 8]);
        if ($('fs13-be-req')) $('fs13-be-req').style.background = 'rgba(0,229,255,.15)';
        if ($('fs13-be-msg')) $('fs13-be-msg').textContent = 'method="GET", url="/api/todos"';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 匹配到 GET /api/todos，交给 getTodos 处理。', 'info');
        codeHL([9, 10, 11]);
        if ($('fs13-be-r1')) { $('fs13-be-r1').style.background = 'rgba(34,197,94,.18)'; $('fs13-be-r1').style.borderColor = 'var(--green)'; }
        if ($('fs13-be-msg')) $('fs13-be-msg').textContent = '命中路由 → getTodos(req, res)';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 没有任何路由匹配时，统一返回 404 Not Found。', 'info');
        codeHL([15, 16, 17]);
        if ($('fs13-be-r3')) $('fs13-be-r3').style.borderColor = 'var(--pink)';
        if ($('fs13-be-msg')) $('fs13-be-msg').textContent = '兜底：res.writeHead(404)';
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 路由分发是后端的「总机」，把请求接到正确的处理函数。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M13-08 REST API 设计 ====================
Simulators.fullstackRestApi = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== REST API：用 HTTP 方法 + 路径表达 CRUD =====', 'info');
    explain('同一资源 /api/todos，靠不同方法表达不同操作。', 'info');
    setMetrics('0', '-', 'RESTful');

    viz(`<div style="padding:14px">
        <div style="display:flex;flex-direction:column;gap:6px">
            <div id="fs13-rest-get" style="display:flex;gap:10px;align-items:center;border:1px solid var(--border);border-radius:6px;padding:8px;transition:all .3s"><span style="background:var(--green);color:#000;border-radius:4px;padding:2px 8px;font-family:var(--mono);font-size:11px">GET</span><span style="font-family:var(--mono);font-size:12px">/api/todos</span><span style="color:var(--text-dim);font-size:11px;margin-left:auto">查询全部</span></div>
            <div id="fs13-rest-post" style="display:flex;gap:10px;align-items:center;border:1px solid var(--border);border-radius:6px;padding:8px;transition:all .3s"><span style="background:var(--blue);color:#000;border-radius:4px;padding:2px 8px;font-family:var(--mono);font-size:11px">POST</span><span style="font-family:var(--mono);font-size:12px">/api/todos</span><span style="color:var(--text-dim);font-size:11px;margin-left:auto">新增</span></div>
            <div id="fs13-rest-patch" style="display:flex;gap:10px;align-items:center;border:1px solid var(--border);border-radius:6px;padding:8px;transition:all .3s"><span style="background:var(--yellow);color:#000;border-radius:4px;padding:2px 8px;font-family:var(--mono);font-size:11px">PATCH</span><span style="font-family:var(--mono);font-size:12px">/api/todos/:id</span><span style="color:var(--text-dim);font-size:11px;margin-left:auto">更新</span></div>
            <div id="fs13-rest-del" style="display:flex;gap:10px;align-items:center;border:1px solid var(--border);border-radius:6px;padding:8px;transition:all .3s"><span style="background:var(--pink);color:#000;border-radius:4px;padding:2px 8px;font-family:var(--mono);font-size:11px">DELETE</span><span style="font-family:var(--mono);font-size:12px">/api/todos/:id</span><span style="color:var(--text-dim);font-size:11px;margin-left:auto">删除</span></div>
        </div>
        <div id="fs13-rest-msg" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:8px;font-size:12px;text-align:center">点击运行</div>
    </div>`);

    State.setTimeout(() => {
        explain('① GET 读取：app.get 返回 todos 列表（Read）。', 'info');
        codeHL([8, 9, 10]);
        if ($('fs13-rest-get')) $('fs13-rest-get').style.background = 'rgba(34,197,94,.15)';
        if ($('fs13-rest-msg')) $('fs13-rest-msg').textContent = 'GET → res.json(todos)';
    }, spd(800));
    State.setTimeout(() => {
        explain('② POST 新增：返回 201 Created 与新建对象（Create）。', 'info');
        codeHL([13, 14, 15]);
        if ($('fs13-rest-post')) $('fs13-rest-post').style.background = 'rgba(0,229,255,.15)';
        if ($('fs13-rest-msg')) $('fs13-rest-msg').textContent = 'POST → res.status(201).json(todo)';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ PATCH 更新：用路径参数 :id 定位资源（Update）。', 'info');
        codeHL([18, 19, 20]);
        if ($('fs13-rest-patch')) $('fs13-rest-patch').style.background = 'rgba(234,179,8,.15)';
        if ($('fs13-rest-msg')) $('fs13-rest-msg').textContent = 'PATCH /:id → 更新 done 字段';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ DELETE 删除：成功返回 204 No Content（Delete）。', 'info');
        codeHL([1, 2, 3]);
        if ($('fs13-rest-del')) $('fs13-rest-del').style.background = 'rgba(236,72,153,.15)';
        if ($('fs13-rest-msg')) $('fs13-rest-msg').textContent = 'DELETE /:id → res.status(204).end()';
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ REST 用统一的方法语义表达 CRUD，前后端约定一目了然。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M13-09 fetch + async/await 请求往返 ====================
Simulators.fullstackFetch = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== fetch + async/await：一次请求往返 =====', 'info');
    explain('前端发请求 → 服务器处理 → 响应回来 → 解析 JSON。', 'info');
    setMetrics('0', '-', '请求往返');

    viz(`<div style="padding:14px">
        <div style="display:flex;align-items:center;gap:6px">
            <div id="fs13-ft-fe" style="flex:1;border:2px solid var(--blue);border-radius:8px;padding:10px;text-align:center;font-size:12px;color:var(--blue)">🖥️ 前端</div>
            <div id="fs13-ft-pipe" style="flex:2;position:relative;height:40px;border-top:2px dashed var(--border);border-bottom:2px dashed var(--border)">
                <div id="fs13-ft-pkt" style="position:absolute;left:0;top:50%;transform:translateY(-50%);background:var(--yellow);color:#000;border-radius:5px;padding:3px 8px;font-family:var(--mono);font-size:11px;transition:left .8s ease,background .3s">req</div>
            </div>
            <div id="fs13-ft-be" style="flex:1;border:2px solid var(--green);border-radius:8px;padding:10px;text-align:center;font-size:12px;color:var(--green)">⚙️ 后端</div>
        </div>
        <div id="fs13-ft-msg" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:8px;font-family:var(--mono);font-size:12px;text-align:center">await fetch(...)</div>
    </div>`);

    State.setTimeout(() => {
        explain('① await fetch 发出请求，函数在此挂起等待响应。', 'info');
        codeHL([4, 5, 6]);
        if ($('fs13-ft-pkt')) { $('fs13-ft-pkt').style.left = 'calc(100% - 40px)'; }
        if ($('fs13-ft-msg')) $('fs13-ft-msg').textContent = '请求在路上…（await 挂起）';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 服务器处理完，把响应（res）发回前端。', 'info');
        codeHL([8, 9, 10]);
        if ($('fs13-ft-pkt')) { $('fs13-ft-pkt').textContent = 'res'; $('fs13-ft-pkt').style.background = 'var(--green)'; $('fs13-ft-pkt').style.left = '0'; }
        if ($('fs13-ft-be')) $('fs13-ft-be').style.background = 'rgba(34,197,94,.18)';
        if ($('fs13-ft-msg')) $('fs13-ft-msg').textContent = '响应返回 → res.ok 检查状态';
        setMetrics('1');
    }, spd(2200));
    State.setTimeout(() => {
        explain('③ res.json() 再 await 一次，把响应体解析为 JS 对象。', 'info');
        codeHL([11, 12, 13]);
        if ($('fs13-ft-fe')) $('fs13-ft-fe').style.background = 'rgba(0,229,255,.18)';
        if ($('fs13-ft-msg')) $('fs13-ft-msg').textContent = 'const todos = await res.json()';
        setMetrics('2');
    }, spd(3600));
    State.setTimeout(() => {
        explain('④ 失败时（!res.ok）主动 throw，由 catch 统一处理。', 'info');
        codeHL([7, 8]);
        if ($('fs13-ft-msg')) $('fs13-ft-msg').textContent = '.catch(err => ...) 处理网络/状态错误';
        setMetrics('3');
    }, spd(4800));
    State.setTimeout(() => {
        explain('✓ async/await 让异步往返读起来像同步，逻辑清晰。', 'success');
        State.setRunning(mod, false);
    }, spd(6000));
};

// ==================== M13-10 数据库持久化 ====================
Simulators.fullstackPersistence = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 数据持久化：把数据写进数据库 =====', 'info');
    explain('内存数据进程一停就没了，数据库把数据存到磁盘长久保留。', 'info');
    setMetrics('0', '-', '持久化');

    viz(`<div style="padding:14px">
        <div style="display:flex;align-items:center;gap:8px">
            <div id="fs13-pe-app" style="flex:1;border:2px solid var(--green);border-radius:8px;padding:10px;text-align:center;font-size:12px;color:var(--green)">⚙️ 后端进程</div>
            <div id="fs13-pe-arrow" style="font-size:18px;color:var(--text-muted)">→</div>
            <div id="fs13-pe-db" style="flex:1;border:2px solid var(--purple);border-radius:8px;padding:10px;text-align:center;font-size:12px;color:var(--purple)">🗄️ 数据库（磁盘）</div>
        </div>
        <div style="margin-top:12px">
            <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">todos 表</div>
            <div id="fs13-pe-rows" style="display:flex;flex-direction:column;gap:5px;min-height:40px"></div>
        </div>
        <div id="fs13-pe-msg" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:8px;font-family:var(--mono);font-size:12px;text-align:center">点击运行</div>
    </div>`);

    function row(id, text) {
        return '<div style="border:1px solid var(--border);border-radius:6px;padding:6px 10px;font-family:var(--mono);font-size:11px;background:rgba(168,85,247,.1)">id=' + id + ' · text="' + text + '"</div>';
    }

    State.setTimeout(() => {
        explain('① 首次启动用 CREATE TABLE IF NOT EXISTS 确保表存在。', 'info');
        codeHL([5, 6, 7]);
        if ($('fs13-pe-db')) $('fs13-pe-db').style.background = 'rgba(168,85,247,.18)';
        if ($('fs13-pe-msg')) $('fs13-pe-msg').textContent = 'CREATE TABLE IF NOT EXISTS todos(...)';
    }, spd(800));
    State.setTimeout(() => {
        explain('② INSERT 用「预处理语句 + 占位符 ?」防止 SQL 注入。', 'info');
        codeHL([15, 16, 17]);
        if ($('fs13-pe-arrow')) $('fs13-pe-arrow').style.color = 'var(--green)';
        if ($('fs13-pe-rows')) $('fs13-pe-rows').innerHTML = row(1, '持久化我的待办');
        if ($('fs13-pe-msg')) $('fs13-pe-msg').textContent = 'INSERT ... VALUES (?, ?) → 写入磁盘';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 数据已落盘：进程重启、断电后数据依然存在。', 'info');
        codeHL([18, 19, 20]);
        if ($('fs13-pe-rows')) $('fs13-pe-rows').innerHTML = row(1, '持久化我的待办') + row(2, '断电也不丢');
        if ($('fs13-pe-msg')) $('fs13-pe-msg').textContent = '✓ 数据落盘，重启后仍在';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ SELECT ... WHERE userId=? 按用户取出其全部待办。', 'info');
        codeHL([22, 23, 24]);
        if ($('fs13-pe-app')) $('fs13-pe-app').style.background = 'rgba(34,197,94,.18)';
        if ($('fs13-pe-msg')) $('fs13-pe-msg').textContent = 'SELECT * FROM todos WHERE userId = ?';
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 数据库是全栈应用的「记忆」，让数据跨会话存活。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M13-11 CRUD 端到端数据流 ====================
Simulators.fullstackCrud = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== CRUD 端到端：前端动作贯穿到数据库 =====', 'info');
    explain('一条待办从「增」到「删」，走遍前端、API、数据库。', 'info');
    setMetrics('0', '-', 'CRUD');

    viz(`<div style="padding:14px">
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:12px">
            <div style="flex:1;border:1px solid var(--blue);border-radius:6px;padding:6px;text-align:center;font-size:11px;color:var(--blue)">前端 store</div>
            <div style="color:var(--text-muted)">→</div>
            <div style="flex:1;border:1px solid var(--green);border-radius:6px;padding:6px;text-align:center;font-size:11px;color:var(--green)">API</div>
            <div style="color:var(--text-muted)">→</div>
            <div style="flex:1;border:1px solid var(--purple);border-radius:6px;padding:6px;text-align:center;font-size:11px;color:var(--purple)">数据库</div>
        </div>
        <ul id="fs13-cr-list" style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;min-height:80px"></ul>
        <div id="fs13-cr-msg" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:8px;font-family:var(--mono);font-size:12px;text-align:center">点击运行</div>
    </div>`);

    function item(text, done) {
        return '<li style="display:flex;align-items:center;gap:8px;border:1px solid var(--border);border-radius:6px;padding:6px 10px;font-size:12px;' + (done ? 'opacity:.6;text-decoration:line-through' : '') + '"><input type="checkbox" ' + (done ? 'checked' : '') + ' disabled><span>' + text + '</span></li>';
    }

    State.setTimeout(() => {
        explain('① 读（Read）：进入页面 await apiRequest 拉取列表并渲染。', 'info');
        codeHL([6, 7, 8]);
        if ($('fs13-cr-list')) $('fs13-cr-list').innerHTML = item('已存在的待办', false);
        if ($('fs13-cr-msg')) $('fs13-cr-msg').textContent = 'load() → GET /api/todos';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 增（Create）：POST 后把返回的带 id 对象加入本地 store。', 'info');
        codeHL([11, 12, 13]);
        if ($('fs13-cr-list')) $('fs13-cr-list').innerHTML = item('已存在的待办', false) + item('新增的待办', false);
        if ($('fs13-cr-msg')) $('fs13-cr-msg').textContent = 'create() → POST → store.todos.push';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 改（Update）：PATCH 切换 done，再重新拉取保持一致。', 'info');
        codeHL([17, 18, 19]);
        if ($('fs13-cr-list')) $('fs13-cr-list').innerHTML = item('已存在的待办', true) + item('新增的待办', false);
        if ($('fs13-cr-msg')) $('fs13-cr-msg').textContent = 'toggle(id,true) → PATCH /:id';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 删（Delete）：DELETE 后用 filter 从本地 store 移除。', 'info');
        codeHL([13, 14, 15]);
        if ($('fs13-cr-list')) $('fs13-cr-list').innerHTML = item('新增的待办', false);
        if ($('fs13-cr-msg')) $('fs13-cr-msg').textContent = 'remove(id) → DELETE → filter';
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ CRUD 是绝大多数业务应用的骨架，端到端打通即成型。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M13-12 认证：登录与鉴权 ====================
Simulators.fullstackAuth = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 认证：登录 → token → 鉴权 =====', 'info');
    explain('登录换取一个有时效的 token，之后每次请求都带上它。', 'info');
    setMetrics('0', '-', '认证授权');

    viz(`<div style="padding:14px">
        <div style="display:flex;flex-direction:column;gap:8px">
            <div id="fs13-au-1" style="border:1px solid var(--blue);border-radius:8px;padding:8px;font-size:12px;opacity:.4;transition:all .3s">① 提交账号密码 → POST /api/login</div>
            <div id="fs13-au-2" style="border:1px solid var(--green);border-radius:8px;padding:8px;font-size:12px;opacity:.4;transition:all .3s">② 校验通过 → 签发 token</div>
            <div id="fs13-au-3" style="border:1px solid var(--yellow);border-radius:8px;padding:8px;font-size:12px;opacity:.4;transition:all .3s">③ 后续请求头带 Authorization: Bearer ...</div>
            <div id="fs13-au-4" style="border:1px solid var(--purple);border-radius:8px;padding:8px;font-size:12px;opacity:.4;transition:all .3s">④ 中间件验证 token → 放行 / 拒绝</div>
        </div>
        <div id="fs13-au-msg" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:8px;font-family:var(--mono);font-size:12px;text-align:center">点击运行</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 登录接口校验账号密码，密码用哈希比对而非明文。', 'info');
        codeHL([5, 6, 7]);
        if ($('fs13-au-1')) $('fs13-au-1').style.opacity = '1';
        if ($('fs13-au-msg')) $('fs13-au-msg').textContent = 'checkPassword(pwd, user.hash)';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 校验通过 → jwt.sign 签发带有效期的 token 返回前端。', 'info');
        codeHL([9, 10, 11]);
        if ($('fs13-au-2')) $('fs13-au-2').style.opacity = '1';
        if ($('fs13-au-msg')) $('fs13-au-msg').textContent = 'jwt.sign({uid}, SECRET, {expiresIn:"2h"})';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 前端保存 token，后续请求在头部带上 Bearer token。', 'info');
        codeHL([15, 16, 17]);
        if ($('fs13-au-3')) $('fs13-au-3').style.opacity = '1';
        if ($('fs13-au-msg')) $('fs13-au-msg').textContent = 'Authorization: Bearer <token>';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 鉴权中间件 jwt.verify 验签：通过 next()，否则 401。', 'info');
        codeHL([18, 19, 20]);
        if ($('fs13-au-4')) $('fs13-au-4').style.opacity = '1';
        if ($('fs13-au-msg')) $('fs13-au-msg').textContent = 'jwt.verify(token, SECRET) → next() / 401';
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 认证解决「你是谁」，鉴权解决「你能不能访问」。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M13-13 前后端双重校验 ====================
Simulators.fullstackValidation = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 双重校验：前端提体验，后端保安全 =====', 'info');
    explain('前端校验给即时反馈，后端校验是不可绕过的最后防线。', 'info');
    setMetrics('0', '-', '数据校验');

    viz(`<div style="padding:14px">
        <div style="display:flex;align-items:center;gap:8px">
            <div id="fs13-va-fe" style="flex:1;border:2px solid var(--blue);border-radius:8px;padding:10px;text-align:center;font-size:12px;color:var(--blue)">🖥️ 前端校验<br><span style="font-size:10px;color:var(--text-dim)">提交前拦截</span></div>
            <div id="fs13-va-arrow" style="font-size:18px;color:var(--text-muted)">→</div>
            <div id="fs13-va-be" style="flex:1;border:2px solid var(--green);border-radius:8px;padding:10px;text-align:center;font-size:12px;color:var(--green)">⚙️ 后端校验<br><span style="font-size:10px;color:var(--text-dim)">最后防线</span></div>
        </div>
        <div id="fs13-va-msg" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:8px;font-family:var(--mono);font-size:12px;text-align:center">点击运行</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 校验规则放在 shared/，前后端复用同一套逻辑（DRY）。', 'info');
        codeHL([3, 4, 5]);
        if ($('fs13-va-msg')) $('fs13-va-msg').textContent = 'validateTodo(input) → { valid, errors }';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 前端先校验：内容为空就直接提示，省一次无效请求。', 'info');
        codeHL([16, 17, 18]);
        if ($('fs13-va-fe')) $('fs13-va-fe').style.background = 'rgba(0,229,255,.18)';
        if ($('fs13-va-msg')) $('fs13-va-msg').textContent = '!r.valid → showError，不发请求';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 后端永远不信任客户端，收到请求再校验一次。', 'info');
        codeHL([10, 11, 12]);
        if ($('fs13-va-arrow')) $('fs13-va-arrow').style.color = 'var(--green)';
        if ($('fs13-va-be')) $('fs13-va-be').style.background = 'rgba(34,197,94,.18)';
        if ($('fs13-va-msg')) $('fs13-va-msg').textContent = '后端再校验 → 400 Bad Request';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ try/catch 兜底：意外异常返回 500，不让服务崩溃。', 'info');
        codeHL([13, 14, 15]);
        if ($('fs13-va-msg')) $('fs13-va-msg').textContent = 'catch(e) → res.status(500)';
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 前端可被绕过，后端校验才是数据安全的根本保障。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M13-14 异步状态机（loading/error/success） ====================
Simulators.fullstackAsyncState = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 异步状态机：loading / error / success =====', 'info');
    explain('异步请求有三态，UI 随状态切换，用户体验才完整。', 'info');
    setMetrics('0', '-', '状态机');

    viz(`<div style="padding:14px">
        <div style="display:flex;gap:8px;justify-content:center;margin-bottom:14px">
            <div id="fs13-as-idle" style="border:2px solid var(--text-muted);border-radius:8px;padding:8px 12px;font-size:12px;color:var(--text-muted);transition:all .3s">idle</div>
            <div style="align-self:center;color:var(--text-muted)">→</div>
            <div id="fs13-as-loading" style="border:2px solid var(--yellow);border-radius:8px;padding:8px 12px;font-size:12px;color:var(--yellow);opacity:.4;transition:all .3s">loading</div>
            <div style="align-self:center;color:var(--text-muted)">→</div>
            <div id="fs13-as-success" style="border:2px solid var(--green);border-radius:8px;padding:8px 12px;font-size:12px;color:var(--green);opacity:.4;transition:all .3s">success</div>
            <div id="fs13-as-error" style="border:2px solid var(--pink);border-radius:8px;padding:8px 12px;font-size:12px;color:var(--pink);opacity:.4;transition:all .3s">error</div>
        </div>
        <div id="fs13-as-ui" style="border:1px dashed var(--border);border-radius:8px;padding:16px;text-align:center;font-size:13px;min-height:40px">界面：等待开始</div>
        <div id="fs13-as-msg" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:8px;font-family:var(--mono);font-size:12px;text-align:center">点击运行</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 请求发起前置为 loading，界面显示加载动画。', 'info');
        codeHL([2, 3, 4]);
        if ($('fs13-as-idle')) $('fs13-as-idle').style.opacity = '.4';
        if ($('fs13-as-loading')) { $('fs13-as-loading').style.opacity = '1'; $('fs13-as-loading').style.background = 'rgba(234,179,8,.18)'; }
        if ($('fs13-as-ui')) $('fs13-as-ui').innerHTML = '<span style="color:var(--yellow)">⏳ 加载中…</span>';
        if ($('fs13-as-msg')) $('fs13-as-msg').textContent = 'setStatus("loading")';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 成功 → success：用返回的数据渲染列表。', 'info');
        codeHL([16, 17, 18]);
        if ($('fs13-as-loading')) $('fs13-as-loading').style.opacity = '.4';
        if ($('fs13-as-success')) { $('fs13-as-success').style.opacity = '1'; $('fs13-as-success').style.background = 'rgba(34,197,94,.18)'; }
        if ($('fs13-as-ui')) $('fs13-as-ui').innerHTML = '<span style="color:var(--green)">✓ 已加载 5 条待办</span>';
        if ($('fs13-as-msg')) $('fs13-as-msg').textContent = 'setStatus("success", todos)';
        setMetrics('1');
    }, spd(2200));
    State.setTimeout(() => {
        explain('③ 失败 → error：catch 捕获后切到错误态显示提示。', 'info');
        codeHL([19, 20, 21]);
        if ($('fs13-as-success')) $('fs13-as-success').style.opacity = '.4';
        if ($('fs13-as-error')) { $('fs13-as-error').style.opacity = '1'; $('fs13-as-error').style.background = 'rgba(236,72,153,.18)'; }
        if ($('fs13-as-ui')) $('fs13-as-ui').innerHTML = '<span style="color:var(--pink)">✗ 加载失败，请重试</span>';
        if ($('fs13-as-msg')) $('fs13-as-msg').textContent = 'catch → setStatus("error", msg)';
        setMetrics('2');
    }, spd(3600));
    State.setTimeout(() => {
        explain('④ 集中用 setStatus 切换状态并触发重绘，逻辑清晰统一。', 'info');
        codeHL([6, 7, 8]);
        if ($('fs13-as-msg')) $('fs13-as-msg').textContent = 'render(ui) 按 status 显示不同界面';
        setMetrics('3');
    }, spd(4800));
    State.setTimeout(() => {
        explain('✓ 显式管理三态，避免「点了没反应」「转圈卡死」的糟糕体验。', 'success');
        State.setRunning(mod, false);
    }, spd(6000));
};

// ==================== M13-15 环境变量与配置分离 ====================
Simulators.fullstackEnvConfig = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 环境配置：分离配置与密钥 =====', 'info');
    explain('把端口、数据库地址、密钥放进 .env，代码里只读不写死。', 'info');
    setMetrics('0', '-', '配置管理');

    viz(`<div style="padding:14px">
        <div style="display:flex;gap:10px">
            <div id="fs13-en-dev" style="flex:1;border:2px solid var(--blue);border-radius:8px;padding:10px;transition:all .3s">
                <div style="font-size:12px;color:var(--blue)">🧪 开发环境 .env</div>
                <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);margin-top:6px">PORT=3000<br>NODE_ENV=development</div>
            </div>
            <div id="fs13-en-prod" style="flex:1;border:2px solid var(--green);border-radius:8px;padding:10px;transition:all .3s">
                <div style="font-size:12px;color:var(--green)">🚀 生产环境 .env</div>
                <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);margin-top:6px">PORT=80<br>NODE_ENV=production</div>
            </div>
        </div>
        <div id="fs13-en-code" style="margin-top:12px;border:1px dashed var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;text-align:center">同一份代码读取 process.env</div>
        <div id="fs13-en-msg" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:8px;font-size:12px;text-align:center">点击运行</div>
    </div>`);

    State.setTimeout(() => {
        explain('① dotenv 把 .env 文件加载进 process.env。', 'info');
        codeHL([2, 3, 4]);
        if ($('fs13-en-code')) $('fs13-en-code').textContent = 'require("dotenv").config()';
        if ($('fs13-en-msg')) $('fs13-en-msg').textContent = '.env 加入 .gitignore，绝不提交';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 集中读取并给默认值，避免配置散落各处。', 'info');
        codeHL([11, 12, 13]);
        if ($('fs13-en-code')) $('fs13-en-code').innerHTML = 'config = { port: process.env.PORT || 3000, ... }';
        if ($('fs13-en-msg')) $('fs13-en-msg').textContent = '密钥从环境变量来，不写进代码';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 启动前校验必填项，缺密钥就快速失败（fail fast）。', 'info');
        codeHL([17, 18, 19]);
        if ($('fs13-en-msg')) $('fs13-en-msg').textContent = 'assertConfig：缺 JWT_SECRET 直接抛错';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 同一份代码靠不同 .env 在开发/生产间切换。', 'info');
        codeHL([6, 7, 8]);
        if ($('fs13-en-dev')) $('fs13-en-dev').style.background = 'rgba(0,229,255,.12)';
        if ($('fs13-en-prod')) $('fs13-en-prod').style.background = 'rgba(34,197,94,.12)';
        if ($('fs13-en-msg')) $('fs13-en-msg').textContent = '✓ 配置与代码分离，安全又灵活';
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 密钥进环境变量、不进 Git，是安全开发的基本功。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M13-16 构建：源码打包成产物 ====================
Simulators.fullstackBuild = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 构建：把源码打包成可部署的产物 =====', 'info');
    explain('多个源码模块 → 打包工具 → 一个压缩后的 bundle。', 'info');
    setMetrics('0', '-', '构建打包');

    viz(`<div style="padding:14px">
        <div style="display:flex;align-items:center;gap:8px">
            <div style="flex:1">
                <div id="fs13-bd-s1" style="border:1px solid var(--blue);border-radius:6px;padding:6px 8px;font-family:var(--mono);font-size:11px;margin-bottom:5px;transition:all .3s">app.js</div>
                <div id="fs13-bd-s2" style="border:1px solid var(--blue);border-radius:6px;padding:6px 8px;font-family:var(--mono);font-size:11px;margin-bottom:5px;transition:all .3s">api.js</div>
                <div id="fs13-bd-s3" style="border:1px solid var(--blue);border-radius:6px;padding:6px 8px;font-family:var(--mono);font-size:11px;transition:all .3s">ui.js</div>
            </div>
            <div id="fs13-bd-tool" style="border:2px solid var(--yellow);border-radius:8px;padding:10px;text-align:center;font-size:11px;color:var(--yellow);transition:all .3s">📦 esbuild<br>打包/压缩</div>
            <div id="fs13-bd-out" style="flex:1;border:2px solid var(--green);border-radius:8px;padding:14px;text-align:center;font-family:var(--mono);font-size:11px;color:var(--green);opacity:.4;transition:all .3s">dist/bundle.js</div>
        </div>
        <div id="fs13-bd-msg" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:8px;font-size:12px;text-align:center">点击运行</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 指定入口文件 app.js，bundle 顺着 import 找全部依赖。', 'info');
        codeHL([5, 6, 7]);
        if ($('fs13-bd-s1')) $('fs13-bd-s1').style.background = 'rgba(0,229,255,.18)';
        if ($('fs13-bd-msg')) $('fs13-bd-msg').textContent = 'entryPoints: ["client/app.js"], bundle: true';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 打包工具把多个模块合并、压缩（minify）成一个文件。', 'info');
        codeHL([8, 9, 10]);
        if ($('fs13-bd-s2')) $('fs13-bd-s2').style.background = 'rgba(0,229,255,.18)';
        if ($('fs13-bd-s3')) $('fs13-bd-s3').style.background = 'rgba(0,229,255,.18)';
        if ($('fs13-bd-tool')) $('fs13-bd-tool').style.background = 'rgba(234,179,8,.18)';
        if ($('fs13-bd-msg')) $('fs13-bd-msg').textContent = 'minify: true → 去空格、缩短变量名';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 产出 dist/bundle.js，附带 sourcemap 便于线上调试。', 'info');
        codeHL([11, 12, 13]);
        if ($('fs13-bd-out')) { $('fs13-bd-out').style.opacity = '1'; $('fs13-bd-out').style.background = 'rgba(34,197,94,.18)'; }
        if ($('fs13-bd-msg')) $('fs13-bd-msg').textContent = 'outfile: "dist/bundle.js" + sourcemap';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 在 package.json 用 scripts 登记 npm run build 统一调用。', 'info');
        codeHL([16, 17, 18]);
        if ($('fs13-bd-msg')) $('fs13-bd-msg').textContent = 'npm run build → node build.js';
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 构建把开发期的多文件源码，变成浏览器高效加载的产物。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M13-17 部署：Git push → CI/CD → 线上 ====================
Simulators.fullstackDeploy = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 部署：Git push → CI/CD → 自动上线 =====', 'info');
    explain('推代码触发流水线，自动跑测试、构建、发布到线上。', 'info');
    setMetrics('0', '-', '部署上线');

    viz(`<div style="padding:14px">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center">
            <div id="fs13-dp-1" style="border:1px solid var(--blue);border-radius:8px;padding:8px 10px;font-size:11px;color:var(--blue);opacity:.4;transition:all .3s">git push</div>
            <span style="color:var(--text-muted)">→</span>
            <div id="fs13-dp-2" style="border:1px solid var(--yellow);border-radius:8px;padding:8px 10px;font-size:11px;color:var(--yellow);opacity:.4;transition:all .3s">npm test</div>
            <span style="color:var(--text-muted)">→</span>
            <div id="fs13-dp-3" style="border:1px solid var(--purple);border-radius:8px;padding:8px 10px;font-size:11px;color:var(--purple);opacity:.4;transition:all .3s">npm run build</div>
            <span style="color:var(--text-muted)">→</span>
            <div id="fs13-dp-4" style="border:1px solid var(--green);border-radius:8px;padding:8px 10px;font-size:11px;color:var(--green);opacity:.4;transition:all .3s">🚀 上线</div>
        </div>
        <div id="fs13-dp-msg" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:8px;font-family:var(--mono);font-size:12px;text-align:center">点击运行</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 开发者只需 git push 到 main 分支，即触发流水线。', 'info');
        codeHL([4, 5, 6]);
        if ($('fs13-dp-1')) { $('fs13-dp-1').style.opacity = '1'; $('fs13-dp-1').style.background = 'rgba(0,229,255,.18)'; }
        if ($('fs13-dp-msg')) $('fs13-dp-msg').textContent = 'git push origin main → 触发 CI';
    }, spd(800));
    State.setTimeout(() => {
        explain('② CI 干净安装依赖并跑测试，测试红了立即停止。', 'info');
        codeHL([11, 12, 13]);
        if ($('fs13-dp-2')) { $('fs13-dp-2').style.opacity = '1'; $('fs13-dp-2').style.background = 'rgba(234,179,8,.18)'; }
        if ($('fs13-dp-msg')) $('fs13-dp-msg').textContent = 'npm ci && npm test（失败即中断）';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 测试通过 → 构建产物，准备发布物料。', 'info');
        codeHL([14, 15, 16]);
        if ($('fs13-dp-3')) { $('fs13-dp-3').style.opacity = '1'; $('fs13-dp-3').style.background = 'rgba(168,85,247,.18)'; }
        if ($('fs13-dp-msg')) $('fs13-dp-msg').textContent = 'npm run build → dist/';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 上传产物并重启服务，应用正式上线对外提供访问。', 'info');
        codeHL([17, 18, 19]);
        if ($('fs13-dp-4')) { $('fs13-dp-4').style.opacity = '1'; $('fs13-dp-4').style.background = 'rgba(34,197,94,.18)'; }
        if ($('fs13-dp-msg')) $('fs13-dp-msg').textContent = '🚀 https://todo.example.com 已上线';
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ CI/CD 把「测试→构建→发布」自动化，发版又快又稳。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M13-18 串讲：一次完整请求生命周期 ====================
Simulators.fullstackRecap = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 串讲：一次「新增待办」的完整生命周期 =====', 'info');
    explain('把本模块所有环节串成一条线，走完浏览器→服务器→数据库的闭环。', 'info');
    setMetrics('0', '-', '全链路');

    viz(`<div style="padding:14px">
        ${fs13ThreeTier()}
        <div id="fs13-rc-flow" style="margin-top:12px;display:flex;flex-direction:column;gap:5px"></div>
        <div id="fs13-rc-msg" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:8px;font-family:var(--mono);font-size:12px;text-align:center">点击运行，观察完整闭环</div>
    </div>`);

    function step(text, color) {
        var box = $('fs13-rc-flow');
        if (!box) return;
        var el = document.createElement('div');
        el.className = 'data-in';
        el.style.cssText = 'border-left:3px solid ' + color + ';border-radius:0 6px 6px 0;background:rgba(0,0,0,.25);padding:6px 10px;font-size:12px';
        el.innerHTML = text;
        box.appendChild(el);
    }

    State.setTimeout(() => {
        explain('① 前端校验 + 进入 loading 态，再 fetch 携带 token 发请求。', 'info');
        codeHL([5, 6, 7]);
        if ($('fs13-tier-fe')) $('fs13-tier-fe').style.background = 'rgba(0,229,255,.18)';
        step('① 前端：校验 → loading → fetch(带 Bearer token)', 'var(--blue)');
        if ($('fs13-rc-msg')) $('fs13-rc-msg').textContent = '浏览器发出 POST /api/todos';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 后端：鉴权中间件验 token → 再次校验请求体。', 'info');
        codeHL([12, 13, 14]);
        if ($('fs13-tier-be')) $('fs13-tier-be').style.background = 'rgba(34,197,94,.18)';
        if ($('fs13-arrow-1')) $('fs13-arrow-1').style.color = 'var(--blue)';
        step('② 后端：jwt.verify 鉴权 → validateTodo 校验', 'var(--green)');
        if ($('fs13-rc-msg')) $('fs13-rc-msg').textContent = '服务器鉴权 + 校验通过';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 数据库：INSERT 写入并返回带 id 的新记录。', 'info');
        codeHL([16, 17, 18]);
        if ($('fs13-tier-db')) $('fs13-tier-db').style.background = 'rgba(168,85,247,.2)';
        if ($('fs13-arrow-2')) $('fs13-arrow-2').style.color = 'var(--green)';
        step('③ 数据库：INSERT → 返回 { id, text, done }', 'var(--purple)');
        if ($('fs13-rc-msg')) $('fs13-rc-msg').textContent = '数据落库，回传新对象';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 响应回到前端：更新本地 state 并切到 success，重新渲染。', 'info');
        codeHL([19, 20, 21]);
        step('④ 前端：store.push → success → 重渲染列表', 'var(--blue)');
        if ($('fs13-rc-msg')) $('fs13-rc-msg').textContent = '✓ 浏览器→服务器→数据库→浏览器 闭环完成';
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 这条链路就是全栈开发的全貌：每层协作，缺一不可。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
