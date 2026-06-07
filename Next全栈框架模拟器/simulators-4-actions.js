/**
 * 模块四 · Server Actions 与表单 —— 主面板模拟器（重点动画模块）
 *
 * 对应课程章节：03（35~45）、06（Server Actions 实战）。
 * 核心表达手法：用「客户端表单区 ←→ 服务端 Action 区」的双区 + 提交往返箭头 + 状态高亮，
 *               让学习者看见「表单提交触发 'use server' 函数在服务端执行再返回」的完整机制。
 *
 * 约定（与 simulators-common.js / utils.js 契约一致）：
 *   - 公共助手 viz / spd / setMetrics / codeHL 已在 simulators-common.js 定义，勿重复定义
 *   - 所有延时用 Utils.State.setTimeout，且数值包 spd()
 *   - 每个函数结尾最后一个 setTimeout 调用 State.setRunning(mod, false) 释放运行锁
 *   - 配色用 CSS 变量：var(--blue/green/yellow/purple/pink/text/text-dim/text-muted/border)
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== 模块内私有视图助手（不污染全局，仅本文件复用） ====================
// 渲染「客户端 / 服务端」双区骨架：左蓝右绿，中间一条往返通道用于放飞行球与箭头
function actionsStage(opts) {
    opts = opts || {};
    const clientTitle = opts.clientTitle || "💻 客户端 Client Component";
    const serverTitle = opts.serverTitle || "🖥️ 服务端 Server（'use server'）";
    const clientBody = opts.clientBody || '';
    const serverBody = opts.serverBody || '';
    return `
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="display:flex;gap:10px;align-items:stretch">
                <div id="cli-zone" style="flex:1;border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">${clientTitle}</div>
                    <div id="cli-body" style="padding:10px;font-size:12px;color:var(--text-dim);min-height:150px">${clientBody}</div>
                </div>
                <div style="width:120px;display:flex;flex-direction:column;justify-content:center;gap:14px">
                    <div id="chan-req" class="viz-stage" style="min-height:30px;display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--text-muted)">提交 →</div>
                    <div id="chan-res" class="viz-stage" style="min-height:30px;display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--text-muted)">← 返回</div>
                </div>
                <div id="srv-zone" style="flex:1;border:1px solid var(--green);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(34,197,94,.15);color:var(--green);text-align:center;padding:7px;font-size:12px;font-weight:bold">${serverTitle}</div>
                    <div id="srv-body" style="padding:10px;font-size:12px;color:var(--text-dim);min-height:150px">${serverBody}</div>
                </div>
            </div>
            <div id="act-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`;
}

// 更新底部状态条
function actStatus(text, color) {
    const el = document.getElementById('act-status');
    if (el) { el.innerHTML = text; el.style.color = color || 'var(--text)'; }
}

// 在某通道里放一颗飞行球（req=l2r 客户端→服务端，res=r2l 服务端→客户端）
function actFly(channelId, label, color, dir) {
    const { flyBall } = Utils;
    const ch = document.getElementById(channelId);
    if (ch) flyBall(ch, { dir: dir || 'l2r', label: label || '•', color: color || 'var(--blue)', dur: '0.9s', top: '50%' });
}

// 高亮某个区（client/server），让人看清当前在哪边执行
function actGlow(zoneId, on) {
    const el = document.getElementById(zoneId);
    if (!el) return;
    el.style.boxShadow = on ? '0 0 18px rgba(0,229,255,.35)' : 'none';
}

// ==================== M4-01 表单与变更选项分析 ====================
Simulators.mutationOptions = function(mod) {
    const { explain, State } = Utils;

    explain('===== 表单与变更选项分析 =====', 'info');
    explain('提交数据有两条路：方案 A「API 路由 + 客户端 fetch」，方案 B「Server Actions」。', 'info');
    setMetrics('0', 'A/B', '对比');

    viz(`
        <div style="padding:10px">
            <div style="text-align:center;font-size:13px;color:var(--text);margin-bottom:12px">同一个「新建文章」需求，两种实现路径对比</div>
            <div style="display:flex;gap:12px">
                <div id="opt-a" style="flex:1;border:1px solid var(--border);border-radius:10px;padding:12px;transition:all .3s">
                    <div style="color:var(--yellow);font-size:13px;font-weight:bold;margin-bottom:10px">方案 A · API 路由 + fetch</div>
                    <div id="a-steps" style="display:flex;flex-direction:column;gap:6px"></div>
                </div>
                <div id="opt-b" style="flex:1;border:1px solid var(--border);border-radius:10px;padding:12px;transition:all .3s">
                    <div style="color:var(--green);font-size:13px;font-weight:bold;margin-bottom:10px">方案 B · Server Actions</div>
                    <div id="b-steps" style="display:flex;flex-direction:column;gap:6px"></div>
                </div>
            </div>
            <div id="act-status" style="margin-top:12px;padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备对比…</div>
        </div>`);

    const addStep = (boxId, text, color) => {
        const box = document.getElementById(boxId);
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.25);border-left:3px solid ${color};border-radius:0 6px 6px 0;padding:6px 8px;font-size:11px;color:var(--text)`;
        e.innerHTML = text;
        box.appendChild(e);
    };

    State.setTimeout(() => {
        explain('① 方案 A：先写一个 API 路由端点（route.js），手动解析请求体、写库、返回响应。', 'info');
        codeHL([4, 5, 6, 7]);
        addStep('a-steps', '① 写 <b>app/api/posts/route.js</b> 端点', 'var(--yellow)');
        actStatus('方案 A：第一步就要新建一条后端 API 路由');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 方案 A：客户端还得自己写 fetch、把 FormData 序列化成 JSON、处理 loading 与错误。', 'warn');
        codeHL([11, 12, 13]);
        addStep('a-steps', '② 客户端 <b>fetch(\'/api/posts\')</b> + 序列化 + 错误处理', 'var(--yellow)');
        if (document.getElementById('opt-a')) document.getElementById('opt-a').style.borderColor = 'var(--yellow)';
        actStatus('方案 A：样板代码多，前后端两头都要写', 'var(--yellow)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 方案 B：直接写一个带 \'use server\' 的异步函数，无需任何 API 端点。', 'info');
        codeHL([18, 19]);
        addStep('b-steps', '① 写带 <b>\'use server\'</b> 的异步函数', 'var(--green)');
        actStatus('方案 B：一个函数搞定服务端逻辑');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 方案 B：把该函数直接交给 <form action={createPost}>，提交即在服务端执行。', 'info');
        codeHL([20, 22]);
        addStep('b-steps', '② <b>&lt;form action={createPost}&gt;</b> 提交即运行', 'var(--green)');
        if (document.getElementById('opt-b')) document.getElementById('opt-b').style.borderColor = 'var(--green)';
        actStatus('方案 B：省去整条 API 链路，前后端一体', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('✓ 结论：Server Actions 把「定义端点 + 客户端 fetch」两步合一，是 App Router 推荐做法。', 'success');
        codeHL(17);
        actStatus('✓ 选型完成：优先用 Server Actions（B），复杂/对外才用 API 路由（A）', 'var(--green)');
        setMetrics('5');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M4-02 Server Actions 表单提交 ====================
Simulators.serverActions = function(mod) {
    const { explain, State } = Utils;

    explain('===== Server Actions 表单提交 =====', 'info');
    explain('用 \'use server\' 标记的异步函数作为 <form action>，提交时在服务端执行。', 'info');
    setMetrics('0', '往返', '客户端');

    viz(actionsStage({
        clientBody: `
            <form id="sa-form" style="display:flex;flex-direction:column;gap:8px">
                <div style="font-size:11px;color:var(--text-muted)">&lt;form action={createPost}&gt;</div>
                <input id="sa-title" readonly value="title: 我的第一篇" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:7px;color:var(--text);font-size:12px">
                <input id="sa-content" readonly value="content: 你好 Next" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:7px;color:var(--text);font-size:12px">
                <button id="sa-btn" style="background:var(--blue);color:#000;border:none;border-radius:6px;padding:8px;font-size:12px;font-weight:bold">发布</button>
            </form>`,
        serverBody: `
            <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px">createPost(formData)</div>
            <div id="sa-srv-state" style="color:var(--text-dim);font-size:12px">等待客户端提交…</div>
            <div id="sa-db" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:11px;font-family:var(--mono);color:var(--text-muted)">🗄️ db.posts：空</div>`
    }));

    State.setTimeout(() => {
        explain('① 用户在客户端表单里填好 title 与 content，点击「发布」。', 'info');
        codeHL([15, 18]);
        const btn = document.getElementById('sa-btn');
        if (btn) { btn.classList.add('cpu-flash'); btn.textContent = '提交中…'; }
        actGlow('cli-zone', true);
        actStatus('客户端：表单提交，浏览器把 FormData 发往服务端');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 提交触发往返：FormData 被发送到服务端的 createPost 函数（不暴露 API 路径）。', 'info');
        codeHL(6);
        actFly('chan-req', '📦', 'var(--blue)', 'l2r');
        actStatus('提交往返 →：FormData 流向服务端 Action');
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ \'use server\' 函数只在服务端执行：从 formData 读出字段值。', 'info');
        codeHL([7, 8, 9]);
        actGlow('cli-zone', false);
        actGlow('srv-zone', true);
        const st = document.getElementById('sa-srv-state');
        if (st) { st.innerHTML = '✅ 收到 FormData<br>title = "我的第一篇"<br>content = "你好 Next"'; st.style.color = 'var(--green)'; }
        actStatus('服务端：在 createPost 内读取 formData.get(...)', 'var(--green)');
        setMetrics('3');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 服务端直接写库（db.posts.create），无需手写任何 API 端点。', 'success');
        codeHL(10);
        const db = document.getElementById('sa-db');
        if (db) { db.innerHTML = '🗄️ db.posts：<br>{ id:1, title:"我的第一篇" }'; db.style.color = 'var(--green)'; }
        actStatus('服务端：db.posts.create({ title, content }) 写入成功', 'var(--green)');
        setMetrics('4');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ 服务端处理完返回，客户端表单恢复，整个往返无需自己写 fetch。', 'info');
        codeHL([15, 16, 17]);
        actFly('chan-res', '✓', 'var(--green)', 'r2l');
        actGlow('srv-zone', false);
        const btn = document.getElementById('sa-btn');
        if (btn) { btn.textContent = '发布'; btn.classList.remove('cpu-flash'); }
        actStatus('← 返回：服务端响应回到客户端，提交闭环完成');
        setMetrics('5');
    }, spd(5200));

    State.setTimeout(() => {
        explain('✓ Server Actions = 表单提交直接触发服务端函数，省去 API 端点与客户端 fetch。', 'success');
        actStatus('✓ 演示完成：一次「客户端表单 → 服务端 Action」往返', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6400));
};

// ==================== M4-03 Server Actions 独立文件存放 ====================
Simulators.actionsSeparate = function(mod) {
    const { explain, State } = Utils;

    explain('===== Server Actions 独立文件存放 =====', 'info');
    explain('把 \'use server\' 函数放进独立文件（顶部一行 \'use server\'），供客户端组件安全导入。', 'info');
    setMetrics('0', '导入', '解耦');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="display:flex;gap:10px;align-items:stretch">
                <div id="cli-zone" style="flex:1;border:1px solid var(--blue);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:7px;font-size:12px;font-weight:bold">💻 app/blog/form.js（'use client'）</div>
                    <div id="cli-body" style="padding:10px;font-size:12px;color:var(--text-dim);min-height:130px">
                        <div id="as-import" style="font-size:11px;font-family:var(--mono);color:var(--text-muted);margin-bottom:8px">import { createPost } from '@/actions/posts'</div>
                        <div style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px;font-size:11px">&lt;form action={createPost}&gt; … &lt;/form&gt;</div>
                    </div>
                </div>
                <div style="width:90px;display:flex;align-items:center;justify-content:center">
                    <div id="chan-req" class="viz-stage" style="min-height:30px;width:100%;display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--text-muted)">import</div>
                </div>
                <div id="srv-zone" style="flex:1;border:1px solid var(--green);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(34,197,94,.15);color:var(--green);text-align:center;padding:7px;font-size:12px;font-weight:bold">📄 actions/posts.js</div>
                    <div id="srv-body" style="padding:10px;font-size:12px;color:var(--text-dim);min-height:130px">
                        <div id="as-directive" style="font-size:11px;font-family:var(--mono);color:var(--text-muted);margin-bottom:8px">// 顶部一行</div>
                        <div id="as-fn" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px;font-size:11px;font-family:var(--mono)">export async function createPost(){…}</div>
                    </div>
                </div>
            </div>
            <div id="act-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`);

    State.setTimeout(() => {
        explain('① 痛点：Client Component（\'use client\'）里不能内联定义 Server Action。', 'warn');
        codeHL([13, 17]);
        actGlow('cli-zone', true);
        actStatus('客户端组件需要调用服务端逻辑，但不能就地写 \'use server\' 函数', 'var(--yellow)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 解法：新建独立文件 actions/posts.js，文件「顶部」写一行 \'use server\'。', 'info');
        codeHL(2);
        const d = document.getElementById('as-directive');
        if (d) { d.innerHTML = "'use server';  // 整个文件都是 Server Actions"; d.style.color = 'var(--green)'; }
        actGlow('cli-zone', false);
        actGlow('srv-zone', true);
        actStatus('服务端文件：顶部一行 \'use server\' 让该文件所有导出函数都成为 Action', 'var(--green)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 在该文件里 export 出 createPost 等函数，并可直接 revalidatePath 刷新缓存。', 'info');
        codeHL([6, 7, 8, 9]);
        const fn = document.getElementById('as-fn');
        if (fn) { fn.innerHTML = 'export async function createPost(formData){<br>&nbsp;&nbsp;await db.posts.create(...)<br>&nbsp;&nbsp;revalidatePath(\'/blog\')<br>}'; fn.style.color = 'var(--green)'; }
        actStatus('服务端文件：导出多个可复用的 Server Action', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 客户端组件用普通 import 引入这些 Action（Next 会自动建立安全的服务端调用边界）。', 'info');
        codeHL([13, 14]);
        actFly('chan-req', '⇩', 'var(--purple)', 'r2l');
        actGlow('srv-zone', false);
        actGlow('cli-zone', true);
        const im = document.getElementById('as-import');
        if (im) { im.style.color = 'var(--blue)'; im.classList.add('cpu-flash'); }
        actStatus('客户端：import { createPost } 拿到的是「服务端调用引用」，非真正的服务端代码', 'var(--blue)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 客户端把导入的 Action 交给 <form action={createPost}>，与内联写法用法一致。', 'success');
        codeHL(19);
        actGlow('cli-zone', false);
        actStatus('✓ &lt;form action={createPost}&gt; 正常工作，逻辑得以集中、复用', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 独立文件存放 = 集中管理 + 客户端可安全导入，是组织 Server Actions 的标准做法。', 'success');
        actStatus('✓ 演示完成：actions/posts.js 解耦并复用 Server Actions', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M4-04 图片选择器 & 上传存储 ====================
Simulators.imageUpload = function(mod) {
    const { explain, State } = Utils;

    explain('===== 图片选择器 & 上传存储 =====', 'info');
    explain('客户端选图预览 → Server Action 接收 File → 存盘 → 把「路径」写库（而非文件本身）。', 'info');
    setMetrics('0', '上传', '客户端');

    viz(actionsStage({
        clientTitle: '💻 ImagePicker（客户端预览）',
        serverTitle: "🖥️ saveMeal（'use server'）",
        clientBody: `
            <div style="font-size:11px;color:var(--text-muted);margin-bottom:8px">&lt;input type="file" accept="image/*"&gt;</div>
            <div id="iu-preview" style="height:90px;border:1px dashed var(--border);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--text-muted)">未选择图片</div>
            <button id="iu-btn" style="margin-top:10px;width:100%;background:rgba(0,0,0,.3);color:var(--text-dim);border:1px solid var(--border);border-radius:6px;padding:8px;font-size:12px">选择图片…</button>`,
        serverBody: `
            <div id="iu-recv" style="color:var(--text-dim);font-size:12px">等待 File 上传…</div>
            <div id="iu-disk" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:11px;font-family:var(--mono);color:var(--text-muted)">📁 磁盘/云存储：空</div>
            <div id="iu-db" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:11px;font-family:var(--mono);color:var(--text-muted)">🗄️ db.meals：空</div>`
    }));

    State.setTimeout(() => {
        explain('① 客户端组件用 input[type=file] 拿到用户选中的 File 对象。', 'info');
        codeHL([8, 9]);
        const btn = document.getElementById('iu-btn');
        if (btn) { btn.textContent = '🖼️ meal.png 已选择'; btn.style.color = 'var(--blue)'; btn.style.borderColor = 'var(--blue)'; }
        actGlow('cli-zone', true);
        actStatus('客户端：event.target.files[0] 得到 File 对象');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 用 FileReader 读成 base64 DataURL，在提交前先本地预览（不经服务端）。', 'info');
        codeHL([10, 11, 12]);
        const pv = document.getElementById('iu-preview');
        if (pv) { pv.innerHTML = '🖼️<br>meal.png 预览'; pv.style.color = 'var(--blue)'; pv.style.borderColor = 'var(--blue)'; pv.classList.add('bounce-in'); }
        actStatus('客户端：FileReader.readAsDataURL → setPreview 即时预览', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 提交表单：File 随 FormData 一起发往服务端的 saveMeal Action。', 'info');
        codeHL([17, 25]);
        actFly('chan-req', '🖼️', 'var(--blue)', 'l2r');
        actGlow('cli-zone', false);
        actGlow('srv-zone', true);
        const rv = document.getElementById('iu-recv');
        if (rv) { rv.innerHTML = '✅ 收到 File：meal.png'; rv.style.color = 'var(--green)'; }
        actStatus('提交往返 →：File 作为 FormData 字段上传到服务端', 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 服务端把 File 转成 Buffer 写入磁盘/云存储，得到一个存储路径。', 'info');
        codeHL([26, 27, 28]);
        const dk = document.getElementById('iu-disk');
        if (dk) { dk.innerHTML = '📁 已写入：<br>public/images/171-meal.png'; dk.style.color = 'var(--green)'; }
        actStatus('服务端：image.arrayBuffer() → Buffer → fs.writeFile 落盘', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 关键：数据库里只存「路径字符串」，不存文件二进制本身。', 'success');
        codeHL(29);
        const db = document.getElementById('iu-db');
        if (db) { db.innerHTML = '🗄️ db.meals：<br>{ image: "/images/171-meal.png" }'; db.style.color = 'var(--green)'; }
        actStatus('服务端：db.meals.create({ image: path }) —— 存路径，省存储/查询成本', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 上传链路：选图→本地预览→File 上传→服务端落盘→路径入库，五步闭环。', 'success');
        actFly('chan-res', '✓', 'var(--green)', 'r2l');
        actGlow('srv-zone', false);
        actStatus('✓ 演示完成：图片存储到文件系统，路径写入数据库', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M4-05 slug 生成 & XSS 防护 ====================
Simulators.slugXss = function(mod) {
    const { explain, State } = Utils;

    explain('===== slug 生成 & XSS 防护 =====', 'info');
    explain('用 slugify 把标题转成 URL 友好标识；用 xss 库清洗用户富文本，防止脚本注入。', 'info');
    setMetrics('0', '清洗', '安全');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="border:1px solid var(--blue);border-radius:10px;overflow:hidden">
                <div style="background:rgba(0,229,255,.12);color:var(--blue);padding:7px 10px;font-size:12px;font-weight:bold">① slug 生成（标题 → URL 段）</div>
                <div style="padding:10px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12px">
                    <span style="font-family:var(--mono);color:var(--text)">title = </span>
                    <span id="sx-title" style="font-family:var(--mono);background:rgba(0,0,0,.3);padding:4px 8px;border-radius:4px;color:var(--text)">"Hello World 你好"</span>
                    <span style="color:var(--blue)">— slugify →</span>
                    <span id="sx-slug" style="font-family:var(--mono);background:rgba(0,0,0,.3);padding:4px 8px;border-radius:4px;color:var(--text-muted)">…</span>
                </div>
            </div>
            <div style="border:1px solid var(--pink);border-radius:10px;overflow:hidden">
                <div style="background:rgba(236,72,153,.12);color:var(--pink);padding:7px 10px;font-size:12px;font-weight:bold">② XSS 清洗（富文本 → 安全内容）</div>
                <div style="padding:10px;display:flex;flex-direction:column;gap:8px;font-size:12px">
                    <div>原始输入 rawContent：</div>
                    <div id="sx-raw" style="font-family:var(--mono);background:rgba(239,68,68,.12);border:1px solid var(--red);padding:8px;border-radius:6px;color:var(--text);word-break:break-all">&lt;p&gt;赞&lt;/p&gt;&lt;script&gt;steal()&lt;/script&gt;</div>
                    <div id="sx-arrow" style="text-align:center;color:var(--pink);opacity:.4">— xss() 清洗 →</div>
                    <div id="sx-safe" style="font-family:var(--mono);background:rgba(0,0,0,.3);border:1px dashed var(--border);padding:8px;border-radius:6px;color:var(--text-muted);word-break:break-all">…</div>
                </div>
            </div>
            <div id="act-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`);

    State.setTimeout(() => {
        explain('① 服务端 Action 从 formData 读取用户填写的 title。', 'info');
        codeHL([4, 5, 6]);
        actStatus('服务端：const title = formData.get(\'title\')');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② slugify(title, { lower:true }) 把空格/大小写规整为「连字符 + 小写」的 URL 段。', 'info');
        codeHL(9);
        const slug = document.getElementById('sx-slug');
        if (slug) { slug.textContent = '"hello-world-ni-hao"'; slug.style.color = 'var(--blue)'; slug.classList.add('cpu-flash'); }
        actStatus('slug 生成："Hello World 你好" → "hello-world-ni-hao"', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 危险：用户富文本里可能藏 <script>，若直接入库并渲染就会触发 XSS 攻击。', 'warn');
        codeHL(12);
        const raw = document.getElementById('sx-raw');
        if (raw) raw.classList.add('blink');
        actStatus('⚠️ rawContent 含 <script>steal()</script>，直接存储 = 安全隐患', 'var(--red)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 用 xss(rawContent) 清洗：剔除/转义 <script>、onerror 等可执行内容。', 'info');
        codeHL([12, 13]);
        const raw = document.getElementById('sx-raw');
        if (raw) raw.classList.remove('blink');
        const ar = document.getElementById('sx-arrow');
        if (ar) { ar.style.opacity = '1'; ar.classList.add('cpu-flash'); }
        const safe = document.getElementById('sx-safe');
        if (safe) { safe.innerHTML = '&lt;p&gt;赞&lt;/p&gt;&nbsp;&nbsp;<span style="color:var(--green)">// &lt;script&gt; 已剔除</span>'; safe.style.color = 'var(--green)'; safe.style.borderColor = 'var(--green)'; safe.classList.add('bounce-in'); }
        actStatus('XSS 清洗：保留安全标签 <p>，移除恶意 <script>', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 只把「安全的 slug + 清洗后的内容」写库，确保 URL 友好且无脚本注入。', 'success');
        codeHL([15, 16, 17, 18, 19]);
        actStatus('服务端：db.posts.create({ slug, title, content: safeContent })', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ slug 解决「URL 友好」，xss 解决「内容安全」，二者是用户内容入库前的必备处理。', 'success');
        actStatus('✓ 演示完成：slug 规整 + XSS 清洗双保险', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M4-06 useFormStatus 提交状态 ====================
Simulators.useFormStatusSim = function(mod) {
    const { explain, State } = Utils;

    explain('===== useFormStatus 提交状态 =====', 'info');
    explain('useFormStatus 在表单「子组件」里读取 pending，提交期间自动禁用按钮 / 显示加载。', 'info');
    setMetrics('0', 'pending', '子组件');

    viz(actionsStage({
        clientTitle: '💻 PostForm + SubmitButton 子组件',
        serverTitle: "🖥️ Server Action（处理中…）",
        clientBody: `
            <form style="display:flex;flex-direction:column;gap:8px">
                <input readonly value="title: 新文章" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:7px;color:var(--text);font-size:12px">
                <div style="font-size:11px;color:var(--text-muted)">↓ SubmitButton 内：const { pending } = useFormStatus()</div>
                <button id="fs-btn" style="background:var(--blue);color:#000;border:none;border-radius:6px;padding:8px;font-size:12px;font-weight:bold">发布</button>
                <div id="fs-pending" style="font-size:11px;font-family:var(--mono);color:var(--text-muted)">pending = false</div>
            </form>`,
        serverBody: `
            <div id="fs-srv" style="color:var(--text-dim);font-size:12px">空闲，等待提交…</div>`
    }));

    State.setTimeout(() => {
        explain('① SubmitButton 是 <form> 的「子组件」，在其中调用 useFormStatus() 读取所属表单状态。', 'info');
        codeHL([5, 6]);
        actStatus('关键：useFormStatus 必须用在 form 的子组件里，才能感知该表单');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 用户点击「发布」，表单开始提交，往返启动。', 'info');
        codeHL([17, 19]);
        actFly('chan-req', '📦', 'var(--blue)', 'l2r');
        actGlow('cli-zone', true);
        actStatus('客户端：表单提交，进入处理流程');
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 提交期间 pending 自动变 true：按钮禁用、文案变「提交中…」，防止重复提交。', 'info');
        codeHL([6, 7, 8, 9]);
        const btn = document.getElementById('fs-btn');
        if (btn) { btn.textContent = '⏳ 提交中…'; btn.style.background = 'var(--text-muted)'; btn.style.cursor = 'not-allowed'; }
        const pd = document.getElementById('fs-pending');
        if (pd) { pd.textContent = 'pending = true  → disabled'; pd.style.color = 'var(--yellow)'; }
        const srv = document.getElementById('fs-srv');
        if (srv) { srv.innerHTML = '⚙️ 服务端处理中…'; srv.style.color = 'var(--yellow)'; }
        actGlow('srv-zone', true);
        actStatus('提交中：pending=true，按钮 disabled，避免用户连点', 'var(--yellow)');
        setMetrics('3');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 服务端处理完成返回，往返结束。', 'info');
        codeHL(8);
        actFly('chan-res', '✓', 'var(--green)', 'r2l');
        const srv = document.getElementById('fs-srv');
        if (srv) { srv.innerHTML = '✅ 处理完成，已返回'; srv.style.color = 'var(--green)'; }
        actGlow('srv-zone', false);
        actStatus('← 返回：服务端 Action 执行完毕', 'var(--green)');
        setMetrics('4');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ pending 自动回到 false：按钮恢复可点、文案还原，全程无需手写 loading state。', 'success');
        codeHL([5, 9]);
        const btn = document.getElementById('fs-btn');
        if (btn) { btn.textContent = '发布'; btn.style.background = 'var(--blue)'; btn.style.cursor = 'pointer'; }
        const pd = document.getElementById('fs-pending');
        if (pd) { pd.textContent = 'pending = false'; pd.style.color = 'var(--text-muted)'; }
        actGlow('cli-zone', false);
        actStatus('完成：pending 自动归 false，按钮恢复', 'var(--green)');
        setMetrics('5');
    }, spd(5200));

    State.setTimeout(() => {
        explain('✓ useFormStatus 让「提交反馈」零样板：框架自动驱动 pending，子组件按需读取即可。', 'success');
        actStatus('✓ 演示完成：pending 随提交往返自动 true→false', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6400));
};

// ==================== M4-07 useFormState 服务端校验 ====================
Simulators.useFormStateSim = function(mod) {
    const { explain, State } = Utils;

    explain('===== useFormState 服务端校验 =====', 'info');
    explain('useActionState(useFormState) 把 Action 返回值回传组件，用于回显服务端校验错误并保留输入。', 'info');
    setMetrics('0', '校验', '回显');

    viz(actionsStage({
        clientTitle: '💻 PostForm + useActionState',
        serverTitle: "🖥️ createPost(prevState, formData)",
        clientBody: `
            <form style="display:flex;flex-direction:column;gap:8px">
                <input id="us-input" value="" placeholder="title（故意留空）" readonly style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:7px;color:var(--text);font-size:12px">
                <div id="us-errors" style="min-height:18px;font-size:11px;color:var(--text-muted)">errors = null</div>
                <button id="us-btn" style="background:var(--blue);color:#000;border:none;border-radius:6px;padding:8px;font-size:12px;font-weight:bold">提交</button>
            </form>`,
        serverBody: `
            <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px">if (!title) return { errors }</div>
            <div id="us-srv" style="color:var(--text-dim);font-size:12px">等待提交…</div>`
    }));

    State.setTimeout(() => {
        explain('① useActionState(createPost, {errors:null}) 返回 [state, formAction]，state 即 Action 的返回值。', 'info');
        codeHL([6, 7]);
        actStatus('客户端：state 持有 Action 返回值，formAction 包装后交给 <form>');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 用户没填 title 就点「提交」，表单照常发起往返到服务端。', 'info');
        codeHL([9, 16]);
        const btn = document.getElementById('us-btn');
        if (btn) btn.classList.add('cpu-flash');
        actFly('chan-req', '📦', 'var(--blue)', 'l2r');
        actGlow('cli-zone', true);
        actStatus('客户端：提交空表单，FormData 发往服务端');
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ Action 多收一个 prevState 参数；在服务端做校验，发现 title 为空。', 'warn');
        codeHL([22, 23, 24, 25]);
        actGlow('cli-zone', false);
        actGlow('srv-zone', true);
        const srv = document.getElementById('us-srv');
        if (srv) { srv.innerHTML = '⚠️ 校验失败：title 为空<br>return { errors, enteredValues }'; srv.style.color = 'var(--yellow)'; }
        actStatus('服务端：校验不通过，返回 errors 与已填值 enteredValues', 'var(--yellow)');
        setMetrics('3');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ Action 的返回值被回传到客户端，成为新的 state（关键：错误信息沿原路返回组件）。', 'info');
        codeHL(7);
        actFly('chan-res', '⚠️', 'var(--yellow)', 'r2l');
        actGlow('srv-zone', false);
        actGlow('cli-zone', true);
        actStatus('← 返回：return 值回流，更新组件的 state', 'var(--yellow)');
        setMetrics('4');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ 组件用 state.errors 回显错误，用 state.enteredValues 把用户原输入填回，不丢数据。', 'success');
        codeHL([12, 13, 14]);
        const err = document.getElementById('us-errors');
        if (err) { err.innerHTML = '❌ 标题不能为空'; err.style.color = 'var(--red)'; }
        const inp = document.getElementById('us-input');
        if (inp) { inp.style.borderColor = 'var(--red)'; }
        const btn = document.getElementById('us-btn');
        if (btn) btn.classList.remove('cpu-flash');
        actGlow('cli-zone', false);
        actStatus('客户端：渲染 errors 列表 + defaultValue 保留已填内容', 'var(--green)');
        setMetrics('5');
    }, spd(5200));

    State.setTimeout(() => {
        explain('✓ useFormState/useActionState 让「服务端校验 → 错误回显」形成闭环，体验接近原生。', 'success');
        actStatus('✓ 演示完成：服务端校验错误经 return 值回传并展示', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6400));
};

// ==================== M4-08 Server Action 替代触发方式 ====================
Simulators.actionTrigger = function(mod) {
    const { explain, State } = Utils;

    explain('===== Server Action 替代触发方式 =====', 'info');
    explain('除 form action 外，还能用 startTransition 手动调用、用 bind 预绑定参数来触发 Action。', 'info');
    setMetrics('0', '3 种', '触发');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="text-align:center;font-size:12px;color:var(--text-dim)">同一个 likePost(postId) Server Action，三种触发途径</div>
            <div id="at-1" style="border:1px solid var(--border);border-radius:10px;padding:10px;transition:all .3s">
                <div style="font-size:12px;font-weight:bold;color:var(--blue)">方式 ① form action（标准）</div>
                <div style="font-size:11px;color:var(--text-dim);margin-top:4px">&lt;form action={likeWithId}&gt; 提交触发</div>
            </div>
            <div id="at-2" style="border:1px solid var(--border);border-radius:10px;padding:10px;transition:all .3s">
                <div style="font-size:12px;font-weight:bold;color:var(--purple)">方式 ② startTransition 手动调用</div>
                <div style="font-size:11px;color:var(--text-dim);margin-top:4px">非表单场景（如点赞按钮 onClick）里直接 await Action</div>
            </div>
            <div id="at-3" style="border:1px solid var(--border);border-radius:10px;padding:10px;transition:all .3s">
                <div style="font-size:12px;font-weight:bold;color:var(--green)">方式 ③ bind 预绑定参数</div>
                <div style="font-size:11px;color:var(--text-dim);margin-top:4px">likePost.bind(null, postId) 先固定参数再交给 form</div>
            </div>
            <div id="act-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`);

    const focus = (id, color) => {
        ['at-1', 'at-2', 'at-3'].forEach(x => {
            const el = document.getElementById(x);
            if (el) { el.style.borderColor = 'var(--border)'; el.style.boxShadow = 'none'; }
        });
        const el = document.getElementById(id);
        if (el) { el.style.borderColor = color; el.style.boxShadow = '0 0 14px rgba(0,0,0,.3)'; el.classList.add('cpu-flash'); }
    };

    State.setTimeout(() => {
        explain('① 方式①（标准）：把 Action 交给 <form action={...}>，由表单提交触发，前面几节都是这种。', 'info');
        codeHL([21, 22]);
        focus('at-1', 'var(--blue)');
        actStatus('方式①：form action —— 表单提交时由浏览器触发 Action', 'var(--blue)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 点赞这类「非表单」交互，用 useTransition 拿到 startTransition。', 'info');
        codeHL([6, 10]);
        focus('at-2', 'var(--purple)');
        actStatus('方式②：在 Client Component 里用 useTransition', 'var(--purple)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 在 onClick 里 startTransition(async () => await likePost(id))，手动调用且不阻塞 UI。', 'info');
        codeHL([10, 11, 12, 13]);
        focus('at-2', 'var(--purple)');
        actStatus('方式②：startTransition 包裹手动调用，isPending 反映进度', 'var(--purple)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 方式③：likePost.bind(null, postId) 先把参数固定下来，得到一个可直接交给 form 的函数。', 'info');
        codeHL(17);
        focus('at-3', 'var(--green)');
        actStatus('方式③：bind 预绑定 postId —— form action 也能携带额外参数', 'var(--green)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 三种方式触发的都是同一个服务端 likePost；区别只在「谁来调、参数怎么带」。', 'info');
        codeHL([20, 21, 22, 23]);
        ['at-1', 'at-2', 'at-3'].forEach((x, i) => {
            State.setTimeout(() => { const el = document.getElementById(x); if (el) el.classList.add('node-flash'); }, i * spd(150));
        });
        actStatus('共同点：最终都在服务端执行 likePost，只是触发入口不同', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 记住：form action 是默认；交互场景用 startTransition；要带参用 bind。', 'success');
        actStatus('✓ 演示完成：Server Action 的三种触发方式', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M4-09 缓存重新验证 revalidate ====================
Simulators.revalidateSim = function(mod) {
    const { explain, State } = Utils;

    explain('===== 缓存重新验证 revalidate =====', 'info');
    explain('生产构建会缓存页面；变更后用 revalidatePath/revalidateTag 让缓存失效，下次请求重生成。', 'info');
    setMetrics('0', '失效', '缓存');

    viz(`
        <div style="display:flex;flex-direction:column;gap:10px;padding:8px">
            <div style="display:flex;gap:10px;align-items:stretch">
                <div id="srv-zone" style="flex:1;border:1px solid var(--green);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(34,197,94,.15);color:var(--green);text-align:center;padding:7px;font-size:12px;font-weight:bold">🖥️ createPost（'use server'）</div>
                    <div style="padding:10px;font-size:12px;color:var(--text-dim);min-height:110px">
                        <div id="rv-write" style="padding:6px 8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:11px;font-family:var(--mono)">db.posts.create(...)</div>
                        <div id="rv-call" style="margin-top:8px;padding:6px 8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:11px;font-family:var(--mono);color:var(--text-muted)">revalidatePath('/blog')</div>
                    </div>
                </div>
                <div style="width:90px;display:flex;align-items:center;justify-content:center">
                    <div id="chan-inv" class="viz-stage" style="min-height:30px;width:100%;display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--text-muted)">失效 →</div>
                </div>
                <div id="cache-zone" style="flex:1;border:1px solid var(--purple);border-radius:10px;overflow:hidden;transition:all .3s">
                    <div style="background:rgba(168,85,247,.15);color:var(--purple);text-align:center;padding:7px;font-size:12px;font-weight:bold">🗂️ Full Route Cache（/blog）</div>
                    <div style="padding:10px;font-size:12px;min-height:110px">
                        <div id="rv-cache" style="padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:11px;font-family:var(--mono);color:var(--text-dim);text-align:center">📄 缓存 HTML（旧：3 篇）</div>
                        <div id="rv-cache-tag" style="margin-top:6px;text-align:center;font-size:11px;color:var(--green)">● 有效 HIT</div>
                    </div>
                </div>
            </div>
            <div id="act-status" style="padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备就绪…</div>
        </div>`);

    State.setTimeout(() => {
        explain('① 生产环境下 /blog 是静态缓存页：用户访问直接命中缓存的 HTML（极快）。', 'info');
        codeHL([13, 14, 15, 16]);
        actStatus('初始：/blog 命中 Full Route Cache，返回旧的 3 篇文章', 'var(--purple)');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② Server Action 写入了第 4 篇文章，数据库已更新。', 'info');
        codeHL([5, 6]);
        const w = document.getElementById('rv-write');
        if (w) { w.style.color = 'var(--green)'; w.classList.add('cpu-flash'); w.innerHTML = 'db.posts.create(...) ✅ 已新增第 4 篇'; }
        actGlow('srv-zone', true);
        actStatus('服务端：数据库新增一篇，但缓存仍是旧的 3 篇！', 'var(--yellow)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 问题：若不处理，缓存页一直显示旧的 3 篇，用户看不到新文章。', 'warn');
        codeHL(9);
        const c = document.getElementById('rv-cache');
        if (c) c.classList.add('blink');
        actStatus('⚠️ 缓存与数据库不一致：缓存=3 篇，数据库=4 篇', 'var(--red)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 调用 revalidatePath(\'/blog\')：发出失效信号，标记该路由缓存为过期。', 'info');
        codeHL([8, 9, 10]);
        const call = document.getElementById('rv-call');
        if (call) { call.style.color = 'var(--green)'; call.classList.add('cpu-flash'); }
        actFly('chan-inv', '✗', 'var(--yellow)', 'l2r');
        const c = document.getElementById('rv-cache');
        if (c) c.classList.remove('blink');
        const tag = document.getElementById('rv-cache-tag');
        if (tag) { tag.innerHTML = '○ 已失效 STALE'; tag.style.color = 'var(--yellow)'; }
        actGlow('srv-zone', false);
        actStatus('revalidatePath(\'/blog\')：缓存被标记失效', 'var(--yellow)');
        setMetrics('4');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 下次访问 /blog 时，Next 重新生成页面并刷新缓存，新数据出现（也可用 revalidateTag 按标签失效）。', 'success');
        codeHL([11, 14, 15, 16, 17]);
        const c = document.getElementById('rv-cache');
        if (c) { c.innerHTML = '📄 缓存 HTML（新：4 篇）'; c.style.color = 'var(--green)'; c.classList.add('bounce-in'); }
        const tag = document.getElementById('rv-cache-tag');
        if (tag) { tag.innerHTML = '● 重新生成 HIT'; tag.style.color = 'var(--green)'; }
        actStatus('下次请求：重新生成 /blog，缓存更新为 4 篇', 'var(--green)');
        setMetrics('5');
    }, spd(5300));

    State.setTimeout(() => {
        explain('✓ 变更后必须 revalidatePath/Tag，否则缓存页与数据库脱节；且勿把文件存本地磁盘（无服务器文件系统）。', 'success');
        actStatus('✓ 演示完成：写库 → revalidate 失效 → 下次请求重生成', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6500));
};

// ==================== M4-10 乐观更新 useOptimistic ====================
Simulators.optimisticSim = function(mod) {
    const { explain, State } = Utils;

    explain('===== 乐观更新 useOptimistic =====', 'info');
    explain('useOptimistic 在 Action 完成前先「乐观」更新 UI；若失败再自动回滚，提升交互即时感。', 'info');
    setMetrics('0', '乐观', 'UI');

    viz(actionsStage({
        clientTitle: '💻 VoteButton（useOptimistic）',
        serverTitle: "🖥️ addVote（'use server'）",
        clientBody: `
            <div style="display:flex;flex-direction:column;align-items:center;gap:10px;padding-top:8px">
                <button id="op-btn" style="background:var(--blue);color:#000;border:none;border-radius:8px;padding:14px 22px;font-size:16px;font-weight:bold">👍 <span id="op-count">10</span></button>
                <div id="op-state" style="font-size:11px;font-family:var(--mono);color:var(--text-muted)">optimisticVotes = 10</div>
            </div>`,
        serverBody: `
            <div id="op-srv" style="color:var(--text-dim);font-size:12px">等待投票…</div>
            <div id="op-db" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:11px;font-family:var(--mono);color:var(--text-muted)">🗄️ votes = 10</div>`
    }));

    State.setTimeout(() => {
        explain('① useOptimistic(post.votes, reducer) 返回 [乐观值, 触发函数]，初始与真实值一致（10）。', 'info');
        codeHL([7, 8, 9, 10]);
        actStatus('初始：optimisticVotes = 10，与服务端真实值一致');
        setMetrics('1');
    }, spd(500));

    State.setTimeout(() => {
        explain('② 用户点击点赞：addOptimistic(1) 立刻把 UI 票数 +1，不等服务端。', 'info');
        codeHL([14, 15]);
        const cnt = document.getElementById('op-count');
        if (cnt) cnt.textContent = '11';
        const st = document.getElementById('op-state');
        if (st) { st.textContent = 'optimisticVotes = 11（乐观）'; st.style.color = 'var(--blue)'; }
        const btn = document.getElementById('op-btn');
        if (btn) btn.classList.add('cpu-flash');
        actGlow('cli-zone', true);
        actStatus('客户端：UI 立即 10 → 11，用户「秒」看到反馈', 'var(--blue)');
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 与此同时，真正的 addVote(post.id) 才被发往服务端（UI 已经先行一步）。', 'info');
        codeHL(16);
        actFly('chan-req', '+1', 'var(--blue)', 'l2r');
        const srv = document.getElementById('op-srv');
        if (srv) { srv.innerHTML = '⚙️ 正在写入投票…'; srv.style.color = 'var(--yellow)'; }
        actGlow('srv-zone', true);
        actStatus('提交往返 →：addVote 在后台执行，UI 无需等待', 'var(--yellow)');
        setMetrics('3');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 服务端成功写库，真实值也变成 11，与乐观值一致 —— 乐观更新被「确认」。', 'success');
        codeHL(16);
        const db = document.getElementById('op-db');
        if (db) { db.innerHTML = '🗄️ votes = 11 ✅'; db.style.color = 'var(--green)'; }
        const srv = document.getElementById('op-srv');
        if (srv) { srv.innerHTML = '✅ 写入成功，votes=11'; srv.style.color = 'var(--green)'; }
        actFly('chan-res', '✓', 'var(--green)', 'r2l');
        actGlow('srv-zone', false);
        const st = document.getElementById('op-state');
        if (st) { st.textContent = 'optimisticVotes = 11（已确认）'; st.style.color = 'var(--green)'; }
        actStatus('← 返回：真实值=乐观值=11，更新被确认', 'var(--green)');
        setMetrics('4');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ 若服务端失败：React 会自动把乐观值丢弃、回滚到真实值（10），UI 复原。', 'warn');
        codeHL(17);
        const btn = document.getElementById('op-btn');
        if (btn) btn.classList.remove('cpu-flash');
        actGlow('cli-zone', false);
        actStatus('容错：失败时 useOptimistic 自动回滚到服务端真实值，无需手写还原', 'var(--yellow)');
        setMetrics('5');
    }, spd(5200));

    State.setTimeout(() => {
        explain('✓ useOptimistic = 先更新后确认：成功则一致，失败则回滚，点赞/投票等交互「零延迟感」。', 'success');
        actStatus('✓ 演示完成：乐观更新先行，Action 完成后确认或回滚', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6400));
};
