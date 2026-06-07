/**
 * 模块十二 · 工具·调试·命令行·Git·部署 —— 主面板模拟器
 *
 * 对应章节：第 01 章（编辑器）+ 第 05 章（环境/学习/调试/AI）+ 第 06 章（HTML/CSS/盒模型）
 *           + 第 17 章 009（命令行）+ 第 19 章（Git/GitHub/Netlify 部署 CI）+ 第 20 章（后续方向）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染动画。
 *
 * 契约：State.setTimeout 串联 ≥3 步、explain ≥4 条、每步 codeHL 点亮对应代码行、
 *       收尾 State.setRunning('devtools', false)，DOM 访问前防御，专属 id 用 dt12- 前缀。
 *       css-box-model 画四层盒子；git-basics 画三区流转；command-line 画终端逐步执行；
 *       netlify-ci 画 push→构建→部署 流水线；html-structure 用公共助手 domTree。
 *
 * 公共助手 spd/viz/setMetrics/codeHL/domTree/domState/memCells/arrayCells 见 simulators-common.js。
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M12-01 代码编辑器与 Prettier 配置 ====================
Simulators.editorPrettier = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 代码编辑器与 Prettier 配置 =====', 'info');
    explain('VS Code 安装 Prettier 扩展，保存时自动格式化，统一代码风格。', 'info');
    setMetrics('0', '-', '编辑器配置');

    viz(`<div style="padding:16px;display:flex;flex-direction:column;gap:12px">
        <div id="dt12-ext" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;transition:all .25s">① 扩展面板：安装 Prettier - Code formatter</div>
        <div id="dt12-cfg" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .25s">② .prettierrc：{ "singleQuote": true }</div>
        <div style="display:flex;gap:10px">
            <div style="flex:1">
                <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">保存前：</div>
                <div id="dt12-before" style="padding:10px;background:rgba(236,72,153,.1);border-radius:6px;font-family:var(--mono);font-size:12px">const f = (a) =&gt; a;</div>
            </div>
            <div style="flex:1">
                <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">保存后：</div>
                <div id="dt12-after" style="padding:10px;background:rgba(34,197,94,.1);border-radius:6px;font-family:var(--mono);font-size:12px;min-height:18px"></div>
            </div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① 在扩展面板搜索并安装 Prettier，再设为默认格式化器。', 'info');
        codeHL([1, 2, 3]);
        if ($('dt12-ext')) $('dt12-ext').style.background = 'rgba(0,229,255,.12)';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 新建 .prettierrc，写入 singleQuote、arrowParens 等偏好。', 'info');
        codeHL([7, 8, 9]);
        if ($('dt12-cfg')) $('dt12-cfg').style.background = 'rgba(168,85,247,.15)';
        setMetrics('1');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 勾选 Format On Save：保存即触发格式化。', 'info');
        codeHL(4);
        if ($('dt12-before')) $('dt12-before').style.borderColor = 'var(--yellow)';
        setMetrics('2');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 双引号变单引号、单参数箭头函数去括号，风格统一。', 'success');
        codeHL([12, 13]);
        if ($('dt12-after')) { $('dt12-after').textContent = 'const f = a => a;'; $('dt12-after').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ Prettier 是约定式格式化器，让你和团队代码长得一样。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M12-02 安装 Node.js 与搭建开发环境 ====================
Simulators.nodeSetup = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 安装 Node.js 与搭建开发环境 =====', 'info');
    explain('安装 Node，用 npm 装 live-server，实现保存即自动刷新。', 'info');
    setMetrics('0', '-', '环境搭建');

    viz(`<div style="padding:16px">
        <div id="dt12-term" style="background:#000;border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;color:var(--green);min-height:120px">
            <div style="color:var(--text-dim)">$ 终端等待命令...</div>
        </div>
        <div id="dt12-browser" style="margin-top:12px;border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;text-align:center;transition:all .25s">🌐 浏览器：未连接</div>
    </div>`);

    const log = (html) => { if ($('dt12-term')) $('dt12-term').innerHTML += '<div>' + html + '</div>'; };

    State.setTimeout(() => {
        explain('① node -v 输出版本号，说明 Node.js 安装成功。', 'info');
        codeHL([3, 4]); log('$ node -v<br><span style="color:var(--blue)">v20.11.0</span>');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 用 npm 全局安装 live-server（Mac 前面要加 sudo）。', 'info');
        codeHL([6, 7]); log('$ npm install live-server -g<br><span style="color:var(--text-dim)">added 1 package</span>');
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 在项目文件夹执行 live-server，自动打开 index.html。', 'info');
        codeHL([9, 10]); log('$ live-server<br><span style="color:var(--yellow)">Serving "./" at http://127.0.0.1:8080</span>');
        if ($('dt12-browser')) { $('dt12-browser').textContent = '🌐 浏览器：已连接 index.html'; $('dt12-browser').style.borderColor = 'var(--green)'; }
        setMetrics('2');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ 改动并保存任意文件，浏览器自动重载，无需手动刷新。', 'success');
        codeHL(12);
        if ($('dt12-browser')) { $('dt12-browser').textContent = '🌐 检测到改动 → 自动重新加载 ✓'; $('dt12-browser').style.background = 'rgba(34,197,94,.12)'; }
        setMetrics('3');
    }, spd(4300));
    State.setTimeout(() => {
        explain('✓ 这就是真实开发工作流：编辑器 + 终端 + 自动刷新。', 'success');
        State.setRunning(mod, false);
    }, spd(5400));
};

// ==================== M12-03 如何学习编程 ====================
Simulators.howToLearn = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 如何学习编程 =====', 'info');
    explain('设目标、动手敲、立刻强化、坚持练习是成长关键。', 'info');
    setMetrics('0', '-', '学习方法');

    const steps = ['设定具体目标', '理解后再前进', '亲手敲不复制', '学完立刻强化', '坚持自建项目'];
    viz(`<div style="padding:18px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:12px">高效学习编程的五个关键</div>
        <div style="display:flex;flex-direction:column;gap:8px">
            ${steps.map((s, i) => `<div id="dt12-ln-${i}" style="padding:9px 12px;border:1px solid var(--border);border-radius:6px;font-size:13px;opacity:.4;transition:all .3s">${i + 1}. ${s}</div>`).join('')}
        </div>
    </div>`);

    const light = (i, color) => { if ($('dt12-ln-' + i)) { $('dt12-ln-' + i).style.opacity = '1'; $('dt12-ln-' + i).style.borderColor = color; $('dt12-ln-' + i).style.background = 'rgba(0,229,255,.08)'; } };

    State.setTimeout(() => {
        explain('① 先设定具体、可衡量、有时限的目标，再制定计划。', 'info');
        codeHL([1, 2]); light(0, 'var(--blue)');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 不要只复制代码——真正理解后再前进，不懂不走。', 'info');
        codeHL(3); light(1, 'var(--blue)'); light(2, 'var(--blue)');
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ 强化：学完函数就为生活写个函数（如求平均分）。', 'info');
        codeHL([6, 7, 8]); light(3, 'var(--purple)');
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 亲手运行并验证结果，知识才会真正留在脑中。', 'info');
        codeHL([9, 10, 12]); light(4, 'var(--green)');
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 主动练习、走出舒适区、坚持自建项目才能成长。', 'success');
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M12-04 像开发者一样思考 ====================
Simulators.thinkLikeDev = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 像开发者一样思考 =====', 'info');
    explain('四步解题框架：理解问题→拆分→研究→写伪代码再编码。', 'info');
    setMetrics('0', '-', '问题解决');

    const phases = ['① 理解问题', '② 拆分子问题', '③ 研究查资料', '④ 伪代码→编码'];
    viz(`<div style="padding:18px">
        <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:14px">
            ${phases.map((p, i) => `<div id="dt12-ph-${i}" style="flex:1;text-align:center;padding:8px;border:1px solid var(--border);border-radius:6px;font-size:12px;opacity:.4;transition:all .3s">${p}</div>`).join('')}
        </div>
        <div id="dt12-pseudo" style="padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;min-height:40px;color:var(--text-dim)">伪代码区...</div>
    </div>`);

    const on = (i) => { if ($('dt12-ph-' + i)) { $('dt12-ph-' + i).style.opacity = '1'; $('dt12-ph-' + i).style.borderColor = 'var(--blue)'; $('dt12-ph-' + i).style.background = 'rgba(0,229,255,.12)'; } };

    State.setTimeout(() => {
        explain('① 理解问题：反转「字符串/数字/数组」，对象无序不反转。', 'info');
        codeHL([1, 2]); on(0);
    }, spd(700));
    State.setTimeout(() => {
        explain('② 拆分：判类型→反转字符串→反转数字→反转数组→返回。', 'info');
        codeHL([5, 6, 7, 8, 9]); on(1);
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ 不会的子问题就研究：Google / StackOverflow / MDN。', 'info');
        codeHL([4, 10]); on(2);
        if ($('dt12-pseudo')) { $('dt12-pseudo').innerHTML = 'IF type 非 string/number/array → return value'; $('dt12-pseudo').style.color = 'var(--text)'; }
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 先写伪代码（给人看），再翻译成真正的 JS 实现。', 'info');
        codeHL([12, 13, 14]); on(3);
        if ($('dt12-pseudo')) { $('dt12-pseudo').innerHTML = "reverse('hello') → 'olleh'"; $('dt12-pseudo').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 冷静、有逻辑地分解大问题，是开发者的核心技能。', 'success');
        codeHL(16);
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M12-05 善用 Google / StackOverflow / MDN ====================
Simulators.useGoogleMdn = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 善用 Google / StackOverflow / MDN =====', 'info');
    explain('用搜索与文档解决真实问题：求温度振幅并忽略传感器错误。', 'info');
    setMetrics('0', '-', '查阅资料');

    viz(`<div style="padding:16px">
        ${arrayCells('dt12g', ['3', '-2', "'error'", '9', '17', '5'], { showIndex: false })}
        <div id="dt12-research" style="margin-top:14px;padding:10px;background:rgba(0,229,255,.08);border-radius:6px;font-size:12px;text-align:center">🔍 研究中...</div>
        <div id="dt12-amp" style="margin-top:10px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:13px;text-align:center">max=? min=? 振幅=?</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 先理解：振幅 = 最高温 - 最低温，数据里有传感器错误。', 'info');
        codeHL([1, 2, 3]);
        if ($('dt12-research')) $('dt12-research').textContent = '🔍 Google: JavaScript get max value in array';
    }, spd(700));
    State.setTimeout(() => {
        explain('② 借鉴 StackOverflow 思路：先假设首元素为 max/min。', 'info');
        codeHL([5, 6, 7]); cellState('dt12g', 0, 'current');
        if ($('dt12-amp')) $('dt12-amp').textContent = 'max=3 min=3 振幅=?';
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ 遍历时用 typeof 判断，非数字就 continue 忽略错误。', 'info');
        codeHL([8, 9, 10]); cellState('dt12g', 2, 'key');
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 逐个比较更新 max 与 min，最后相减得到振幅。', 'info');
        codeHL([11, 12, 14]); cellState('dt12g', 4, 'done'); cellState('dt12g', 1, 'done');
        if ($('dt12-amp')) { $('dt12-amp').textContent = 'max=17 min=-2 振幅=19'; $('dt12-amp').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ MDN 是最佳文档，理解后自己实现，别直接照抄代码。', 'success');
        codeHL(16);
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M12-06 调试（修复错误） ====================
Simulators.debugging = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 调试（修复错误） =====', 'info');
    explain('调试是一个流程：识别 → 复现 → 定位 → 修复 → 防止。', 'info');
    setMetrics('0', '-', '调试流程');

    const stages = ['① 识别 bug', '② 复现', '③ 定位', '④ 修复', '⑤ 防止'];
    viz(`<div style="padding:16px">
        <div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:14px">
            ${stages.map((s, i) => `<div id="dt12-bg-${i}" style="flex:1;text-align:center;padding:8px 4px;border:1px solid var(--border);border-radius:6px;font-size:11px;opacity:.4;transition:all .3s">${s}</div>`).join('')}
        </div>
        <div id="dt12-bug" style="padding:12px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:13px;text-align:center;color:var(--pink)">10 + 273 → '10273' ❓</div>
    </div>`);

    const on = (i, color) => { if ($('dt12-bg-' + i)) { $('dt12-bg-' + i).style.opacity = '1'; $('dt12-bg-' + i).style.borderColor = color; $('dt12-bg-' + i).style.background = 'rgba(0,229,255,.1)'; } };

    State.setTimeout(() => {
        explain('① 识别：转开尔文得到 "10273" 而非 283，明显有 bug。', 'warn');
        codeHL([1, 2]); on(0, 'var(--pink)');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 复现并定位：prompt 永远返回字符串，value 是 "10"。', 'info');
        codeHL([3, 4, 7]); on(1, 'var(--yellow)'); on(2, 'var(--yellow)');
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ 根因：字符串 + 数字触发拼接，所以 "10" + 273 = "10273"。', 'warn');
        codeHL([9, 10]); on(2, 'var(--pink)');
        if ($('dt12-bug')) $('dt12-bug').textContent = "'10' + 273 → '10273'（拼接）";
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 修复：用 Number(value) 先转数字再相加，得到 283。', 'success');
        codeHL([13, 14]); on(3, 'var(--green)'); on(4, 'var(--green)');
        if ($('dt12-bug')) { $('dt12-bug').textContent = 'Number("10") + 273 → 283 ✓'; $('dt12-bug').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 最后防止：在相似代码里排查同类 bug，必要时写测试。', 'success');
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M12-07 用控制台与断点调试 ====================
Simulators.consoleBreakpoints = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 用控制台与断点调试 =====', 'info');
    explain('console 系列方法 + debugger 断点单步，是定位 bug 的利器。', 'info');
    setMetrics('0', '-', '调试工具');

    viz(`<div style="padding:16px">
        <div id="dt12-console" style="background:#000;border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;min-height:90px">
            <div style="color:var(--text-dim)">控制台输出：</div>
        </div>
        <div id="dt12-dbg" style="margin-top:12px;border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;text-align:center;transition:all .3s">⏸ 调试器：未暂停</div>
    </div>`);

    const out = (html) => { if ($('dt12-console')) $('dt12-console').innerHTML += '<div>' + html + '</div>'; };

    State.setTimeout(() => {
        explain('① console.log 打印普通信息，是最常用的调试手段。', 'info');
        codeHL([4, 5]); out('<span style="color:var(--green)">10</span>');
    }, spd(700));
    State.setTimeout(() => {
        explain('② console.warn / error 生成黄色警告与红色错误。', 'info');
        codeHL([6, 7]); out('<span style="color:var(--yellow)">⚠ 这是一条警告</span>'); out('<span style="color:var(--pink)">✖ 这是一条错误</span>');
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ console.table 把对象以表格展示，结构一目了然。', 'info');
        codeHL(8); out('<span style="color:var(--blue)">┌ type ┬ unit ┬ value ┐</span>');
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ debugger 语句让浏览器在此暂停，可逐行查看变量。', 'info');
        codeHL([10, 11, 12]);
        if ($('dt12-dbg')) { $('dt12-dbg').textContent = '⏸ 已在 debugger 处暂停：kelvin = 283'; $('dt12-dbg').style.borderColor = 'var(--purple)'; $('dt12-dbg').style.background = 'rgba(168,85,247,.12)'; }
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 小 bug 用 console，复杂 bug 用断点单步，事半功倍。', 'success');
        codeHL(13);
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M12-08 AI 工具的兴起 ====================
Simulators.aiTools = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== AI 工具的兴起 =====', 'info');
    explain('ChatGPT/Copilot/Cursor 辅助编程，但要理解原理而非盲信。', 'info');
    setMetrics('0', '-', 'AI 辅助');

    const flow = ['理解问题', '写清晰 Prompt', 'AI 生成代码', '审查+测试', '整合进项目'];
    viz(`<div style="padding:18px">
        <div style="display:flex;align-items:center;gap:4px;justify-content:center;flex-wrap:wrap">
            ${flow.map((f, i) => `<div id="dt12-ai-${i}" style="padding:8px 10px;border:1px solid var(--border);border-radius:6px;font-size:11px;opacity:.4;transition:all .3s">${f}</div>${i < flow.length - 1 ? '<span style="color:var(--text-dim)">→</span>' : ''}`).join('')}
        </div>
        <div id="dt12-ai-note" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">AI 是助手，不是替代</div>
    </div>`);

    const on = (i, color) => { if ($('dt12-ai-' + i)) { $('dt12-ai-' + i).style.opacity = '1'; $('dt12-ai-' + i).style.borderColor = color; $('dt12-ai-' + i).style.background = 'rgba(0,229,255,.1)'; } };

    State.setTimeout(() => {
        explain('① 先 100% 理解要解决的问题，否则只会引入垃圾代码。', 'info');
        codeHL([1, 2]); on(0, 'var(--blue)');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 写具体而清晰的 Prompt：给出语言、目标、风格上下文。', 'info');
        codeHL([7, 8, 9, 10]); on(1, 'var(--blue)');
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ AI 生成代码后，必须自己看懂并彻底测试（常藏 bug）。', 'warn');
        codeHL([4, 5]); on(2, 'var(--yellow)'); on(3, 'var(--yellow)');
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 只有确认 100% 正确、自己也能写出，才整合进代码库。', 'success');
        codeHL([12, 13]); on(4, 'var(--green)');
        if ($('dt12-ai-note')) { $('dt12-ai-note').textContent = '理解 + 验证后再用，AI 帮你提速而非替你思考'; $('dt12-ai-note').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 把 AI 当助手做重复劳动，核心逻辑仍由你掌控。', 'success');
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M12-09 HTML 基本结构与元素 ====================
Simulators.htmlStructure = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== HTML 基本结构与元素 =====', 'info');
    explain('DOCTYPE 声明 + html/head/body 构成页面骨架。', 'info');
    explain('浏览器按这棵树解析并渲染页面内容。', 'info');
    setMetrics('0', '-', '页面骨架');

    viz(`<div style="padding:14px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:10px">HTML 文档的树形结构</div>
        ${domTree('dt12h', [
            { tag: 'html', depth: 0 },
            { tag: 'head', depth: 1 },
            { tag: 'title', depth: 2 },
            { tag: 'body', depth: 1 },
            { tag: 'h1', depth: 2 },
            { tag: 'p', depth: 2 }
        ])}
    </div>`);

    State.setTimeout(() => {
        explain('① <!DOCTYPE html> 声明文档为 HTML5，html 是根元素。', 'info');
        codeHL([1, 2]); domState('dt12h', 0, 'key');
    }, spd(700));
    State.setTimeout(() => {
        explain('② head 放页面设置（不可见）：meta 编码、title 标题。', 'info');
        codeHL([3, 4, 5, 6]); domState('dt12h', 1, 'current'); domState('dt12h', 2, 'current');
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ body 放页面上可见的内容：标题、段落等。', 'info');
        codeHL([7, 10]); domState('dt12h', 3, 'current');
        setMetrics('2');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ h1 是一级标题，p 是段落，都用开闭标签包裹内容。', 'info');
        codeHL([8, 9]); domState('dt12h', 4, 'done'); domState('dt12h', 5, 'done');
        setMetrics('3');
    }, spd(4300));
    State.setTimeout(() => {
        explain('✓ 在 VS Code 输入 ! + Tab 可快速生成这套骨架。', 'success');
        codeHL(11);
        State.setRunning(mod, false);
    }, spd(5400));
};

// ==================== M12-10 属性、类与 ID ====================
Simulators.attributesClassesIds = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 属性、类与 ID =====', 'info');
    explain('属性描述元素；class 可复用、id 唯一，都用于标识元素。', 'info');
    setMetrics('0', '-', '元素标识');

    viz(`<div style="padding:16px;display:flex;flex-direction:column;gap:10px">
        <div id="dt12-attr" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .25s">&lt;a href="..."&gt; 链接</div>
        <div id="dt12-img" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .25s">&lt;img src="..." id="course-image"&gt;</div>
        <div id="dt12-cls" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .25s">&lt;p class="first"&gt; 段落（class 可重复）</div>
        <div id="dt12-id" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .25s">&lt;form id="your-name"&gt;（id 唯一）</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 属性描述元素：a 元素用 href 指定链接地址。', 'info');
        codeHL([1, 3, 4]);
        if ($('dt12-attr')) $('dt12-attr').style.background = 'rgba(0,229,255,.12)';
    }, spd(700));
    State.setTimeout(() => {
        explain('② img 用 src 指定图片地址，是个无闭合标签的元素。', 'info');
        codeHL([6, 7]);
        if ($('dt12-img')) $('dt12-img').style.background = 'rgba(0,229,255,.12)';
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ class 用于分组，可在多个元素上重复使用。', 'info');
        codeHL([3, 8]);
        if ($('dt12-cls')) { $('dt12-cls').style.background = 'rgba(34,197,94,.12)'; $('dt12-cls').style.borderColor = 'var(--green)'; }
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ id 必须全页唯一，CSS 与 JS 都靠 class/id 选元素。', 'info');
        codeHL([9, 10, 11]);
        if ($('dt12-id')) { $('dt12-id').style.background = 'rgba(168,85,247,.12)'; $('dt12-id').style.borderColor = 'var(--purple)'; }
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 实践中优先用 class 选元素，id 留给真正唯一的元素。', 'success');
        codeHL(13);
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M12-11 CSS 基础样式 ====================
Simulators.cssBasics = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== CSS 基础样式 =====', 'info');
    explain('选择器 + 声明块（属性: 值）为元素设置颜色、字体等样式。', 'info');
    setMetrics('0', '-', '页面美化');

    viz(`<div style="padding:16px">
        <div id="dt12-page" style="border:1px solid var(--border);border-radius:8px;padding:16px;transition:all .35s;background:#1a1a1a">
            <div id="dt12-h1" style="font-size:18px;transition:all .35s">JavaScript 很有趣</div>
            <div id="dt12-p" style="font-size:13px;margin-top:8px;transition:all .35s">这是一个段落元素。</div>
            <div id="dt12-form" style="margin-top:10px;padding:8px;border:1px solid transparent;border-radius:6px;font-size:12px;transition:all .35s">表单区</div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① body 选择器设置背景色与字体，字体会被子元素继承。', 'info');
        codeHL([2, 3, 4, 5]);
        if ($('dt12-page')) $('dt12-page').style.background = '#f7f7f7';
        if ($('dt12-h1')) $('dt12-h1').style.color = '#222';
        if ($('dt12-p')) $('dt12-p').style.color = '#222';
    }, spd(700));
    State.setTimeout(() => {
        explain('② 元素选择器 h1 覆盖默认字号，设为 40px。', 'info');
        codeHL([7, 8, 9]);
        if ($('dt12-h1')) $('dt12-h1').style.fontSize = '24px';
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ 类选择器（.first）用点号，把段落文字设为红色。', 'info');
        codeHL([10, 11, 12]);
        if ($('dt12-p')) $('dt12-p').style.color = 'var(--pink)';
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ id 选择器（#your-name）用井号，给表单加边框。', 'info');
        codeHL([13, 14, 15]);
        if ($('dt12-form')) $('dt12-form').style.borderColor = '#444';
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 这些选择器在 JS 选元素时同样适用，务必掌握。', 'success');
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M12-12 CSS 盒模型 ====================
Simulators.cssBoxModel = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== CSS 盒模型 =====', 'info');
    explain('每个元素都是一个盒子：content/padding/border/margin 四层。', 'info');
    setMetrics('0', '-', '布局基础');

    viz(`<div style="padding:16px;display:flex;justify-content:center">
        <div id="dt12-margin" style="border:2px dashed var(--text-muted);padding:22px;border-radius:4px;transition:all .35s">
            <div style="font-size:10px;color:var(--text-muted);position:relative;top:-16px">margin（盒子间外部空隙）</div>
            <div id="dt12-border" style="border:6px solid var(--border);border-radius:4px;transition:all .35s">
                <div id="dt12-padding" style="padding:22px;background:rgba(234,179,8,.12);transition:all .35s">
                    <div style="font-size:10px;color:var(--yellow);position:relative;top:-14px">padding</div>
                    <div id="dt12-content" style="background:rgba(0,229,255,.18);padding:16px;text-align:center;font-family:var(--mono);font-size:12px;transition:all .35s">content<br>width 400px</div>
                </div>
            </div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① 最内层是 content 内容区，可用 width/height 定大小。', 'info');
        codeHL([7, 8]);
        if ($('dt12-content')) $('dt12-content').style.background = 'rgba(0,229,255,.35)';
    }, spd(700));
    State.setTimeout(() => {
        explain('② padding 是内容与边框之间的内部留白。', 'info');
        codeHL(9);
        if ($('dt12-padding')) $('dt12-padding').style.background = 'rgba(234,179,8,.3)';
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ border 边框包住 padding 与 content。', 'info');
        codeHL(10);
        if ($('dt12-border')) $('dt12-border').style.borderColor = 'var(--purple)';
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ margin 是盒子之间的外部空隙，在边框之外。', 'info');
        codeHL(11);
        if ($('dt12-margin')) $('dt12-margin').style.borderColor = 'var(--green)';
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ box-sizing:border-box 让 width 含 padding 与 border。', 'success');
        codeHL([2, 3, 4, 5]);
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M12-13 命令行简介 ====================
Simulators.commandLine = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 命令行简介 =====', 'info');
    explain('用 ls/cd/mkdir/touch/rm 等命令在文件系统中导航与操作。', 'info');
    setMetrics('0', '-', '终端操作');

    viz(`<div style="padding:16px">
        <div id="dt12-cli" style="background:#000;border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;color:var(--green);min-height:110px">
            <div style="color:var(--text-dim)">project $ _</div>
        </div>
        <div id="dt12-fs" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px">📁 project/</div>
    </div>`);

    const cli = (html) => { if ($('dt12-cli')) $('dt12-cli').innerHTML += '<div>' + html + '</div>'; };

    State.setTimeout(() => {
        explain('① ls 列出当前文件夹内容（Windows 用 dir）。', 'info');
        codeHL([1, 2]); cli('$ ls<br><span style="color:var(--blue)">index.html  app.js</span>');
    }, spd(700));
    State.setTimeout(() => {
        explain('② cd 切换目录，.. 表示上一级，Tab 可自动补全。', 'info');
        codeHL([3, 4]); cli('$ cd 13-advanced');
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ mkdir 建文件夹、touch 建文件（可一次多个）。', 'info');
        codeHL([7, 8]); cli('$ mkdir test<br>$ touch index.html app.js');
        if ($('dt12-fs')) $('dt12-fs').innerHTML = '📁 project/<br>&nbsp;&nbsp;📁 test/　📄 index.html　📄 app.js';
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ mv 移动、rm 删除文件，rm -R 递归删除文件夹。', 'info');
        codeHL([9, 10, 11]); cli('$ rm -R test<br><span style="color:var(--pink)">test 已删除</span>');
        if ($('dt12-fs')) $('dt12-fs').innerHTML = '📁 project/<br>&nbsp;&nbsp;📄 index.html　📄 app.js';
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 命令行是 Web 开发者必备技能，所有构建工具都靠它。', 'success');
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M12-14 用 Netlify 简单部署 ====================
Simulators.netlifyDeploy = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 用 Netlify 简单部署 =====', 'info');
    explain('先构建出 dist 文件夹，再拖拽到 Netlify 即可发布。', 'info');
    setMetrics('0', '-', '快速部署');

    viz(`<div style="padding:16px;display:flex;align-items:center;justify-content:center;gap:14px">
        <div id="dt12-src" style="border:1px solid var(--border);border-radius:8px;padding:14px;text-align:center;font-size:12px;transition:all .3s">📁 源码<br>index.html</div>
        <div id="dt12-arrow1" style="color:var(--text-dim);opacity:.3;transition:all .3s">build →</div>
        <div id="dt12-dist" style="border:1px solid var(--border);border-radius:8px;padding:14px;text-align:center;font-size:12px;opacity:.4;transition:all .3s">📦 dist<br>（压缩包）</div>
        <div id="dt12-arrow2" style="color:var(--text-dim);opacity:.3;transition:all .3s">拖拽 →</div>
        <div id="dt12-net" style="border:1px solid var(--border);border-radius:8px;padding:14px;text-align:center;font-size:12px;opacity:.4;transition:all .3s">🌐 Netlify<br>已上线</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 开发用 start，部署前要先生成生产环境最终包。', 'info');
        codeHL([1, 3]);
        if ($('dt12-src')) $('dt12-src').style.background = 'rgba(0,229,255,.12)';
    }, spd(700));
    State.setTimeout(() => {
        explain('② npm run build 用 Parcel 压缩并输出到 dist 文件夹。', 'info');
        codeHL([4, 5]);
        if ($('dt12-arrow1')) $('dt12-arrow1').style.opacity = '1';
        if ($('dt12-dist')) { $('dt12-dist').style.opacity = '1'; $('dt12-dist').style.borderColor = 'var(--yellow)'; }
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ Netlify 只托管纯前端：HTML/CSS/JS/图片，无后端。', 'info');
        codeHL([7, 8]);
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 把 dist 文件夹拖拽到 netlify.com 即部署完成。', 'success');
        codeHL([10, 11, 12]);
        if ($('dt12-arrow2')) $('dt12-arrow2').style.opacity = '1';
        if ($('dt12-net')) { $('dt12-net').style.opacity = '1'; $('dt12-net').style.borderColor = 'var(--green)'; $('dt12-net').style.background = 'rgba(34,197,94,.12)'; }
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 自动获得 HTTPS 证书与全球 CDN 加速，全程免费。', 'success');
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M12-15 配置 Git 与 GitHub ====================
Simulators.gitGithubSetup = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 配置 Git 与 GitHub =====', 'info');
    explain('安装 Git、配置用户名邮箱、初始化仓库、注册 GitHub。', 'info');
    setMetrics('0', '-', '版本控制准备');

    viz(`<div style="padding:16px">
        <div id="dt12-gterm" style="background:#000;border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;color:var(--green);min-height:100px">
            <div style="color:var(--text-dim)">$ 配置 Git...</div>
        </div>
        <div id="dt12-repo" style="margin-top:12px;border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;text-align:center;transition:all .3s">📁 本地仓库：未初始化</div>
    </div>`);

    const g = (html) => { if ($('dt12-gterm')) $('dt12-gterm').innerHTML += '<div>' + html + '</div>'; };

    State.setTimeout(() => {
        explain('① git --version 验证 Git 是否安装成功。', 'info');
        codeHL([3, 4]); g('$ git --version<br><span style="color:var(--blue)">git version 2.43.0</span>');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 全局配置用户名与邮箱（与 GitHub 账号一致）。', 'info');
        codeHL([6, 7, 8]); g('$ git config --global user.name "Jonas"');
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 在项目根目录 git init 初始化本地仓库。', 'info');
        codeHL([10, 11]); g('$ git init<br><span style="color:var(--yellow)">Initialized empty Git repository</span>');
        if ($('dt12-repo')) { $('dt12-repo').textContent = '📁 本地仓库：已初始化 ✓'; $('dt12-repo').style.borderColor = 'var(--green)'; $('dt12-repo').style.background = 'rgba(34,197,94,.1)'; }
        setMetrics('2');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ 到 github.com 注册账号，用于把仓库存到云端。', 'info');
        codeHL(13);
        setMetrics('3');
    }, spd(4300));
    State.setTimeout(() => {
        explain('✓ 全局配置一台电脑只需做一次，之后所有仓库通用。', 'success');
        State.setRunning(mod, false);
    }, spd(5400));
};

// ==================== M12-16 Git 基础 ====================
Simulators.gitBasics = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Git 基础 =====', 'info');
    explain('文件在三个区流转：工作区 → 暂存区 → 仓库。', 'info');
    setMetrics('0', '-', '版本管理');

    viz(`<div style="padding:16px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <div id="dt12-work" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:14px;text-align:center;font-size:12px;transition:all .3s">📝 工作区<br><span style="font-size:10px;color:var(--text-dim)">working dir</span></div>
            <div id="dt12-a1" style="color:var(--text-dim);font-family:var(--mono);font-size:11px;opacity:.3;transition:all .3s">add →</div>
            <div id="dt12-stage" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:14px;text-align:center;font-size:12px;opacity:.5;transition:all .3s">📤 暂存区<br><span style="font-size:10px;color:var(--text-dim)">staging</span></div>
            <div id="dt12-a2" style="color:var(--text-dim);font-family:var(--mono);font-size:11px;opacity:.3;transition:all .3s">commit →</div>
            <div id="dt12-repo2" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:14px;text-align:center;font-size:12px;opacity:.5;transition:all .3s">📚 仓库<br><span style="font-size:10px;color:var(--text-dim)">repository</span></div>
        </div>
        <div id="dt12-gstatus" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">git status</div>
    </div>`);

    State.setTimeout(() => {
        explain('① .gitignore 列出不纳入仓库的文件（node_modules/dist）。', 'info');
        codeHL([3, 4]);
        if ($('dt12-work')) $('dt12-work').style.background = 'rgba(0,229,255,.12)';
    }, spd(700));
    State.setTimeout(() => {
        explain('② git status 查看状态：哪些文件未跟踪或已修改。', 'info');
        codeHL(6);
        if ($('dt12-gstatus')) $('dt12-gstatus').textContent = 'Untracked files: index.html ...';
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ git add -A 把工作区改动加入暂存区。', 'info');
        codeHL(7);
        if ($('dt12-a1')) $('dt12-a1').style.opacity = '1';
        if ($('dt12-stage')) { $('dt12-stage').style.opacity = '1'; $('dt12-stage').style.borderColor = 'var(--yellow)'; $('dt12-stage').style.background = 'rgba(234,179,8,.12)'; }
        setMetrics('1');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ git commit -m 把暂存内容作为快照提交到仓库。', 'success');
        codeHL([8, 9]);
        if ($('dt12-a2')) $('dt12-a2').style.opacity = '1';
        if ($('dt12-repo2')) { $('dt12-repo2').style.opacity = '1'; $('dt12-repo2').style.borderColor = 'var(--green)'; $('dt12-repo2').style.background = 'rgba(34,197,94,.12)'; }
        if ($('dt12-gstatus')) { $('dt12-gstatus').textContent = 'working tree clean ✓'; $('dt12-gstatus').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(4000));
    State.setTimeout(() => {
        explain('⑤ git log 看提交历史，git reset --hard HEAD 回到上次提交。', 'info');
        codeHL([11, 12]);
        setMetrics('3');
    }, spd(5100));
    State.setTimeout(() => {
        explain('✓ add→commit 是基本节奏，每次重大改动前都该提交。', 'success');
        State.setRunning(mod, false);
    }, spd(6200));
};

// ==================== M12-17 推送到 GitHub ====================
Simulators.pushToGithub = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 推送到 GitHub =====', 'info');
    explain('用 remote add 连接远程仓库，再用 push 推送本地代码。', 'info');
    setMetrics('0', '-', '代码托管');

    viz(`<div style="padding:16px;display:flex;align-items:center;justify-content:center;gap:16px">
        <div id="dt12-local" style="border:1px solid var(--border);border-radius:8px;padding:16px;text-align:center;font-size:12px;transition:all .3s">💻 本地仓库<br><span style="font-size:10px;color:var(--text-dim)">master</span></div>
        <div id="dt12-push" style="text-align:center;color:var(--text-dim);font-family:var(--mono);font-size:11px;opacity:.3;transition:all .3s">push origin →</div>
        <div id="dt12-remote" style="border:1px solid var(--border);border-radius:8px;padding:16px;text-align:center;font-size:12px;opacity:.4;transition:all .3s">☁️ GitHub<br><span style="font-size:10px;color:var(--text-dim)">origin</span></div>
    </div>`);

    State.setTimeout(() => {
        explain('① 在 GitHub 新建空仓库，复制它给出的 remote 命令。', 'info');
        codeHL([3, 4]);
        if ($('dt12-local')) $('dt12-local').style.background = 'rgba(0,229,255,.12)';
    }, spd(700));
    State.setTimeout(() => {
        explain('② git remote add origin <url> 把远程地址命名为 origin。', 'info');
        codeHL(5);
        if ($('dt12-remote')) { $('dt12-remote').style.opacity = '1'; $('dt12-remote').style.borderColor = 'var(--purple)'; }
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ git push origin master 把 master 分支推到远程。', 'success');
        codeHL([7, 8]);
        if ($('dt12-push')) $('dt12-push').style.opacity = '1';
        if ($('dt12-remote')) { $('dt12-remote').style.background = 'rgba(34,197,94,.12)'; $('dt12-remote').style.borderColor = 'var(--green)'; }
        setMetrics('2');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ 在另一台电脑可用 git pull 把云端代码取回本地。', 'info');
        codeHL([10, 11]);
        setMetrics('3');
    }, spd(4300));
    State.setTimeout(() => {
        explain('✓ origin 是远程仓库的标准名字，GitHub 也是你的作品集。', 'success');
        State.setRunning(mod, false);
    }, spd(5400));
};

// ==================== M12-18 用 Netlify 配置持续集成 ====================
Simulators.netlifyCi = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 用 Netlify 配置持续集成 =====', 'info');
    explain('连接 GitHub 仓库后，push 即自动构建并部署（CI/CD）。', 'info');
    setMetrics('0', '-', '自动化部署');

    const stages = ['📝 git push', '☁️ GitHub', '⚙️ 自动构建', '🌐 自动部署'];
    viz(`<div style="padding:16px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
            ${stages.map((s, i) => `<div id="dt12-ci-${i}" style="flex:1;text-align:center;padding:12px 4px;border:1px solid var(--border);border-radius:8px;font-size:11px;opacity:.4;transition:all .35s">${s}</div>${i < stages.length - 1 ? '<span style="color:var(--text-dim)">→</span>' : ''}`).join('')}
        </div>
        <div id="dt12-pipe" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">流水线等待触发...</div>
    </div>`);

    const on = (i, color) => { if ($('dt12-ci-' + i)) { $('dt12-ci-' + i).style.opacity = '1'; $('dt12-ci-' + i).style.borderColor = color; $('dt12-ci-' + i).style.background = 'rgba(0,229,255,.12)'; } };

    State.setTimeout(() => {
        explain('① 在 Netlify 后台连接 GitHub 仓库，设置构建命令。', 'info');
        codeHL([3, 4]); on(0, 'var(--blue)');
        if ($('dt12-pipe')) $('dt12-pipe').textContent = 'Build command: npm run build';
    }, spd(700));
    State.setTimeout(() => {
        explain('② 本地 git push origin master 把改动推到 GitHub。', 'info');
        codeHL([11, 12, 13]); on(1, 'var(--purple)');
        if ($('dt12-pipe')) $('dt12-pipe').textContent = 'Publish directory: dist';
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ Netlify 检测到改动，自动运行构建命令生成 dist。', 'info');
        codeHL([6, 7, 8]); on(2, 'var(--yellow)');
        if ($('dt12-pipe')) { $('dt12-pipe').textContent = '⚙️ Building... npm run build'; $('dt12-pipe').style.color = 'var(--yellow)'; }
        setMetrics('2');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ 构建完成后自动部署，线上站点随之更新。', 'success');
        codeHL([10, 13]); on(3, 'var(--green)');
        if ($('dt12-pipe')) { $('dt12-pipe').textContent = '🌐 Site is live ✓'; $('dt12-pipe').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4300));
    State.setTimeout(() => {
        explain('✓ 一次配置，此后只需 add→commit→push，部署全自动。', 'success');
        State.setRunning(mod, false);
    }, spd(5400));
};

// ==================== M12-19 后续学习方向 ====================
Simulators.whereToGo = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 后续学习方向 =====', 'info');
    explain('框架、TypeScript、Node 后端等进阶路线，关键是持续练习。', 'info');
    setMetrics('0', '-', '成长规划');

    const roadmap = ['练习项目', 'React/Vue', 'Node 后端', 'TypeScript', '测试与工程化'];
    viz(`<div style="padding:18px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:12px">JavaScript 之后的成长路线</div>
        <div style="display:flex;flex-direction:column;gap:8px">
            ${roadmap.map((r, i) => `<div id="dt12-rm-${i}" style="padding:9px 12px;border:1px solid var(--border);border-radius:6px;font-size:13px;opacity:.4;transition:all .3s">第 ${i + 1} 步：${r}</div>`).join('')}
        </div>
    </div>`);

    const on = (i, color) => { if ($('dt12-rm-' + i)) { $('dt12-rm-' + i).style.opacity = '1'; $('dt12-rm-' + i).style.borderColor = color; $('dt12-rm-' + i).style.background = 'rgba(0,229,255,.08)'; } };

    State.setTimeout(() => {
        explain('① 课程只是开始，先持续练习：自建小项目、做挑战。', 'info');
        codeHL([1, 2]); on(0, 'var(--blue)');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 学流行框架/库：React、Angular、Vue 构建复杂应用。', 'info');
        codeHL(3); on(1, 'var(--blue)');
        setMetrics('1');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ 学后端 Node.js 与数据库，成为全栈开发者。', 'info');
        codeHL([4, 5]); on(2, 'var(--purple)');
        setMetrics('2');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 补齐工程化技能：版本控制、测试、构建工具。', 'info');
        codeHL([6, 8, 9]); on(3, 'var(--green)'); on(4, 'var(--green)');
        setMetrics('3');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 前端变化很快，永不停止学习，亲手构建才能真正成长。', 'success');
        codeHL(10);
        State.setRunning(mod, false);
    }, spd(5100));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
