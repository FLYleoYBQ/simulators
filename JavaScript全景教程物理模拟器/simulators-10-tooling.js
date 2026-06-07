/**
 * 模块十 · 现代工程化（模块·NPM·打包·Babel）—— 主面板模拟器
 *
 * 对应章节：第 17 章（现代 JS 开发：模块 / NPM / Parcel / Babel / 整洁与函数式代码）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染结构化动画。
 *
 * 契约：State.setTimeout 串联 ≥3 步、explain ≥4 条、每步 codeHL 点亮对应代码行、
 *       收尾 State.setRunning(mod, false)，DOM 访问前防御，专属 id 用 tl10- 前缀。
 *
 * 公共助手 spd/viz/setMetrics/codeHL/memCells 等定义在 simulators-common.js。
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// 高亮某个流水线阶段盒（tl10- 前缀），带防御
function tl10Stage(id, color) {
    const { $ } = Utils;
    if (!$(id)) return;
    $(id).style.borderColor = color || 'var(--blue)';
    $(id).style.background = 'rgba(0,229,255,.12)';
    $(id).style.boxShadow = '0 0 12px rgba(0,229,255,.25)';
}

// ==================== M10-01 现代 JS 开发概览 ====================
Simulators.modernJsOverview = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 现代 JS 开发概览 =====', 'info');
    explain('今天我们不再把所有代码写进一个大脚本直接发给浏览器。', 'info');
    explain('源码先拆成模块，再经打包、转译，最终产出可部署的 bundle。', 'info');
    setMetrics('0', '-', '工程化');

    viz(`<div style="padding:18px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:14px">现代 JS 构建流水线</div>
        <div style="display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap">
            <div id="tl10-stage-0" style="border:1px solid var(--border);border-radius:8px;padding:12px 14px;font-size:13px;transition:all .3s;text-align:center">📄 源码模块<br><span style="font-size:11px;color:var(--text-dim)">script.js + 第三方包</span></div>
            <div style="color:var(--blue)">→</div>
            <div id="tl10-stage-1" style="border:1px solid var(--border);border-radius:8px;padding:12px 14px;font-size:13px;transition:all .3s;text-align:center">📦 打包<br><span style="font-size:11px;color:var(--text-dim)">合并·消冗余·压缩</span></div>
            <div style="color:var(--blue)">→</div>
            <div id="tl10-stage-2" style="border:1px solid var(--border);border-radius:8px;padding:12px 14px;font-size:13px;transition:all .3s;text-align:center">🔧 转译<br><span style="font-size:11px;color:var(--text-dim)">Babel → ES5</span></div>
            <div style="color:var(--blue)">→</div>
            <div id="tl10-stage-3" style="border:1px solid var(--border);border-radius:8px;padding:12px 14px;font-size:13px;transition:all .3s;text-align:center">🚀 bundle<br><span style="font-size:11px;color:var(--text-dim)">部署生产</span></div>
        </div>
        <div id="tl10-note" style="margin-top:18px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">演示中...</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 开发阶段：把项目拆成多个模块，并引入 NPM 上的第三方包。', 'info');
        codeHL([2, 3]); tl10Stage('tl10-stage-0', 'var(--blue)');
        if ($('tl10-note')) $('tl10-note').textContent = '开发：模块化组织 + 复用第三方包';
        setMetrics('1');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 构建第一步：打包，把所有模块合并成一个大文件并消除无用代码。', 'info');
        codeHL([6, 7]); tl10Stage('tl10-stage-1', 'var(--purple)');
        if ($('tl10-note')) $('tl10-note').textContent = '打包：旧浏览器不支持模块，合并更利于性能';
        setMetrics('2');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 构建第二步：用 Babel 把现代语法转译回 ES5，兼容旧浏览器。', 'info');
        codeHL([8, 9, 10]); tl10Stage('tl10-stage-2', 'var(--yellow)');
        if ($('tl10-note')) $('tl10-note').textContent = '转译 + 填充：让老 IE 也能运行';
        setMetrics('3');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 产出最终 bundle.js，部署到服务器供真实用户使用。', 'info');
        codeHL([12, 13]); tl10Stage('tl10-stage-3', 'var(--green)');
        if ($('tl10-note')) $('tl10-note').textContent = '产物：一个压缩好的 bundle 上线生产';
        setMetrics('4');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 这正是专业开发者今天编写 JavaScript 的完整工作流。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M10-02 JS 模块概览 ====================
Simulators.modulesOverview = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== JS 模块概览 =====', 'info');
    explain('模块是可复用的代码单元，通常对应一个独立文件。', 'info');
    explain('模块通过导出公共 API、导入依赖来彼此组合。', 'info');
    setMetrics('0', '-', '模块');

    viz(`<div style="padding:18px">
        <div style="display:flex;gap:16px;justify-content:center;align-items:stretch;flex-wrap:wrap">
            <div id="tl10-mod-math" style="flex:1;min-width:180px;border:1px solid var(--border);border-radius:8px;padding:12px;transition:all .3s">
                <div style="color:var(--purple);font-size:12px;margin-bottom:8px;font-family:var(--mono)">📦 math.js（被依赖）</div>
                <div id="tl10-exp-pi" style="font-family:var(--mono);font-size:12px;padding:4px;border-radius:4px;transition:all .25s">export PI</div>
                <div id="tl10-exp-rand" style="font-family:var(--mono);font-size:12px;padding:4px;border-radius:4px;transition:all .25s">export rand()</div>
            </div>
            <div style="display:flex;align-items:center;color:var(--blue);font-size:20px">⇄</div>
            <div id="tl10-mod-index" style="flex:1;min-width:180px;border:1px solid var(--border);border-radius:8px;padding:12px;transition:all .3s">
                <div style="color:var(--blue);font-size:12px;margin-bottom:8px;font-family:var(--mono)">📄 index.js（依赖方）</div>
                <div id="tl10-imp" style="font-family:var(--mono);font-size:12px;padding:4px;border-radius:4px;transition:all .25s">import { PI, rand }</div>
                <div id="tl10-use" style="font-family:var(--mono);font-size:12px;padding:4px;border-radius:4px;transition:all .25s">使用公共 API</div>
            </div>
        </div>
        <div id="tl10-note" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">模块优势：组合·隔离·抽象·组织·复用</div>
    </div>`);

    State.setTimeout(() => {
        explain('① math.js 用 export 暴露公共 API：常量 PI 与函数 rand。', 'info');
        codeHL([4, 5]);
        if ($('tl10-exp-pi')) { $('tl10-exp-pi').style.background = 'rgba(168,85,247,.18)'; $('tl10-exp-pi').style.color = 'var(--purple)'; }
        if ($('tl10-mod-math')) $('tl10-mod-math').style.borderColor = 'var(--purple)';
        setMetrics('1');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 模块内部的实现细节被封装，外界只看到导出的部分。', 'info');
        codeHL([6, 7, 8]);
        if ($('tl10-exp-rand')) { $('tl10-exp-rand').style.background = 'rgba(168,85,247,.18)'; $('tl10-exp-rand').style.color = 'var(--purple)'; }
        setMetrics('2');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ index.js 用 import 导入，即与 math.js 建立依赖关系。', 'info');
        codeHL(11);
        if ($('tl10-imp')) { $('tl10-imp').style.background = 'rgba(0,229,255,.15)'; $('tl10-imp').style.color = 'var(--blue)'; }
        if ($('tl10-mod-index')) $('tl10-mod-index').style.borderColor = 'var(--blue)';
        setMetrics('3');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 依赖方复用导出的公共 API，无需关心其内部细节。', 'info');
        codeHL(12);
        if ($('tl10-use')) { $('tl10-use').style.background = 'rgba(34,197,94,.15)'; $('tl10-use').style.color = 'var(--green)'; }
        setMetrics('4');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 模块让我们像搭积木一样组合软件，是现代代码组织的基础。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M10-03 ES6 模块的导出与导入 ====================
Simulators.es6Modules = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== ES6 模块的导出与导入 =====', 'info');
    explain('命名导出可导出多个值；默认导出每个模块只有一个。', 'info');
    explain('import 是对导出值的实时引用（live binding），不是拷贝。', 'info');
    setMetrics('0', '-', 'ES6 模块');

    viz(`<div style="padding:16px">
        <div style="display:flex;gap:14px;justify-content:center;align-items:stretch;flex-wrap:wrap">
            <div id="tl10-box-exp" style="flex:1;min-width:200px;border:1px solid var(--purple);border-radius:8px;padding:12px;transition:all .3s">
                <div style="color:var(--purple);font-size:12px;margin-bottom:8px;font-family:var(--mono)">📤 shoppingCart.js</div>
                <div id="tl10-e-cart" style="font-family:var(--mono);font-size:12px;padding:4px;border-radius:4px;transition:all .25s">export const cart = []</div>
                <div id="tl10-e-add" style="font-family:var(--mono);font-size:12px;padding:4px;border-radius:4px;transition:all .25s">export addToCart</div>
                <div id="tl10-e-def" style="font-family:var(--mono);font-size:12px;padding:4px;border-radius:4px;transition:all .25s">export default …</div>
            </div>
            <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--blue);font-size:12px">
                <div id="tl10-wire" style="font-size:22px;transition:all .3s">⇢</div>
                <div style="font-size:10px;color:var(--text-dim)">live binding</div>
            </div>
            <div id="tl10-box-imp" style="flex:1;min-width:200px;border:1px solid var(--blue);border-radius:8px;padding:12px;transition:all .3s">
                <div style="color:var(--blue);font-size:12px;margin-bottom:8px;font-family:var(--mono)">📥 script.js</div>
                <div id="tl10-i-imp" style="font-family:var(--mono);font-size:12px;padding:4px;border-radius:4px;transition:all .25s">import add, { cart, addToCart }</div>
                <div id="tl10-i-cart" style="font-family:var(--mono);font-size:13px;padding:6px;border-radius:4px;margin-top:6px;background:rgba(0,0,0,.3)">cart = []</div>
            </div>
        </div>
        <div id="tl10-note" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">观察导出 → 导入的连线与实时引用</div>
    </div>`);

    State.setTimeout(() => {
        explain('① shoppingCart.js 命名导出 cart 数组与 addToCart 函数。', 'info');
        codeHL([4, 5]);
        if ($('tl10-e-cart')) { $('tl10-e-cart').style.background = 'rgba(168,85,247,.18)'; $('tl10-e-cart').style.color = 'var(--purple)'; }
        if ($('tl10-e-add')) { $('tl10-e-add').style.background = 'rgba(168,85,247,.18)'; $('tl10-e-add').style.color = 'var(--purple)'; }
        setMetrics('1');
    }, spd(600));
    State.setTimeout(() => {
        explain('② 还有一个默认导出；命名导入需用花括号，默认导入可任意命名。', 'info');
        codeHL([10, 11]);
        if ($('tl10-e-def')) { $('tl10-e-def').style.background = 'rgba(168,85,247,.18)'; $('tl10-e-def').style.color = 'var(--purple)'; }
        if ($('tl10-i-imp')) { $('tl10-i-imp').style.background = 'rgba(0,229,255,.15)'; $('tl10-i-imp').style.color = 'var(--blue)'; }
        if ($('tl10-wire')) { $('tl10-wire').textContent = '⇒'; $('tl10-wire').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(1700));
    State.setTimeout(() => {
        explain('③ 导入模块顶层代码先执行，故 addToCart 推入新对象到 cart。', 'info');
        codeHL([16, 19]);
        if ($('tl10-i-cart')) { $('tl10-i-cart').textContent = "cart = [{ bread, 5 }]"; $('tl10-i-cart').style.color = 'var(--pink)'; }
        if ($('tl10-e-cart')) $('tl10-e-cart').style.background = 'rgba(236,72,153,.2)';
        setMetrics('3');
    }, spd(2800));
    State.setTimeout(() => {
        explain('④ 导入方读到的 cart 已含新元素——证明它是实时引用而非拷贝。', 'warn');
        codeHL(20);
        if ($('tl10-i-cart')) $('tl10-i-cart').style.background = 'rgba(34,197,94,.15)';
        if ($('tl10-note')) $('tl10-note').textContent = 'import 指向同一块内存：导出值变化，导入处同步变化';
        setMetrics('4');
    }, spd(3900));
    State.setTimeout(() => {
        explain('✓ 命名导出适合多值，默认导出适合单值；记住 import 是 live binding。', 'success');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M10-04 顶层 await (ES2022) ====================
Simulators.topLevelAwait = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 顶层 await (ES2022) =====', 'info');
    explain('从 ES2022 起，模块顶层可直接用 await，无需包在 async 函数里。', 'info');
    explain('代价：顶层 await 会阻塞整个模块及导入它的模块。', 'warn');
    setMetrics('0', '-', '顶层 await');

    viz(`<div style="padding:18px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:12px">模块顶层执行时间线（仅限 type=module）</div>
        <div style="display:flex;flex-direction:column;gap:8px;max-width:460px;margin:0 auto">
            <div id="tl10-t-0" style="border:1px solid var(--border);border-radius:6px;padding:9px 12px;font-family:var(--mono);font-size:12px;transition:all .3s">await fetch(posts)</div>
            <div id="tl10-t-1" style="border:1px solid var(--border);border-radius:6px;padding:9px 12px;font-family:var(--mono);font-size:12px;transition:all .3s">await res.json()</div>
            <div id="tl10-t-2" style="border:1px solid var(--border);border-radius:6px;padding:9px 12px;font-family:var(--mono);font-size:12px;transition:all .3s">console.log(data)</div>
            <div id="tl10-t-3" style="border:1px solid var(--border);border-radius:6px;padding:9px 12px;font-family:var(--mono);font-size:12px;transition:all .3s">后续代码（被阻塞，须等待）</div>
        </div>
        <div id="tl10-note" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">演示中...</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 顶层直接 await 一个 fetch 请求，发起 HTTP 请求并等待响应。', 'info');
        codeHL([2, 3]);
        if ($('tl10-t-0')) { $('tl10-t-0').style.background = 'rgba(234,179,8,.18)'; $('tl10-t-0').style.borderColor = 'var(--yellow)'; }
        if ($('tl10-note')) $('tl10-note').textContent = '⏳ 等待请求返回……';
        setMetrics('1');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 再次 await 把响应解析成 JSON，然后打印数据。', 'info');
        codeHL([4, 5]);
        if ($('tl10-t-0')) { $('tl10-t-0').style.background = 'rgba(34,197,94,.15)'; $('tl10-t-0').style.borderColor = 'var(--green)'; }
        if ($('tl10-t-1')) { $('tl10-t-1').style.background = 'rgba(234,179,8,.18)'; $('tl10-t-1').style.borderColor = 'var(--yellow)'; }
        if ($('tl10-t-2')) { $('tl10-t-2').style.background = 'rgba(0,229,255,.15)'; $('tl10-t-2').style.borderColor = 'var(--blue)'; }
        setMetrics('2');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 关键点：上面的等待会阻塞模块，后续代码必须排队等它完成。', 'warn');
        codeHL([7, 8]);
        if ($('tl10-t-3')) { $('tl10-t-3').style.background = 'rgba(236,72,153,.18)'; $('tl10-t-3').style.borderColor = 'var(--pink)'; }
        if ($('tl10-note')) $('tl10-note').textContent = '顶层 await 阻塞整个模块的后续执行';
        setMetrics('3');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ 更实用：用 await 直接拿到 async 函数（getLastPost）返回的数据。', 'info');
        codeHL([11, 12, 13, 14, 15, 16]);
        if ($('tl10-t-3')) { $('tl10-t-3').style.background = 'rgba(34,197,94,.12)'; $('tl10-t-3').style.borderColor = 'var(--green)'; }
        setMetrics('4');
    }, spd(4300));
    State.setTimeout(() => {
        explain('✓ 顶层 await 很方便，但会阻塞模块乃至导入它的模块，需谨慎使用。', 'success');
        State.setRunning(mod, false);
    }, spd(5500));
};

// ==================== M10-05 模块模式 ====================
Simulators.modulePattern = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 模块模式 =====', 'info');
    explain('ES6 之前用 IIFE + 闭包实现模块：私有数据 + 公共 API。', 'info');
    explain('函数天然提供私有作用域，返回对象即对外暴露的接口。', 'info');
    setMetrics('0', '-', '模块模式');

    viz(`<div style="padding:16px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:12px">IIFE 作用域盒（一次执行，闭包长存）</div>
        <div id="tl10-scope" style="border:2px dashed var(--purple);border-radius:10px;padding:14px;transition:all .3s">
            <div style="font-size:11px;color:var(--purple);margin-bottom:8px;font-family:var(--mono)">▢ (function(){ … })() 私有作用域</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
                <div id="tl10-p-cart" style="border:1px solid var(--border);border-radius:6px;padding:5px 9px;font-family:var(--mono);font-size:11px;transition:all .25s">cart</div>
                <div id="tl10-p-ship" style="border:1px solid var(--border);border-radius:6px;padding:5px 9px;font-family:var(--mono);font-size:11px;transition:all .25s">shippingCost 🔒</div>
                <div id="tl10-p-add" style="border:1px solid var(--border);border-radius:6px;padding:5px 9px;font-family:var(--mono);font-size:11px;transition:all .25s">addToCart()</div>
                <div id="tl10-p-order" style="border:1px solid var(--border);border-radius:6px;padding:5px 9px;font-family:var(--mono);font-size:11px;transition:all .25s">orderStock() 🔒</div>
            </div>
        </div>
        <div style="text-align:center;color:var(--green);margin:8px 0">↓ return 公共 API</div>
        <div id="tl10-api" style="border:1px solid var(--green);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;text-align:center;transition:all .3s">ShoppingCart2 = { addToCart, cart, totalPrice, totalQuantity }</div>
        <div id="tl10-note" style="margin-top:12px;padding:9px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">🔒 = 未导出，保持私有</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 写一个 IIFE（立即调用函数表达式），它只执行一次创建私有作用域。', 'info');
        codeHL([2, 3]);
        if ($('tl10-scope')) $('tl10-scope').style.background = 'rgba(168,85,247,.08)';
        setMetrics('1');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 函数内部的 cart、shippingCost 等都是私有数据，外部无法直接访问。', 'info');
        codeHL([4, 5, 6, 7]);
        if ($('tl10-p-cart')) { $('tl10-p-cart').style.background = 'rgba(168,85,247,.18)'; $('tl10-p-cart').style.color = 'var(--purple)'; }
        if ($('tl10-p-ship')) { $('tl10-p-ship').style.background = 'rgba(168,85,247,.18)'; $('tl10-p-ship').style.color = 'var(--purple)'; }
        if ($('tl10-p-order')) { $('tl10-p-order').style.background = 'rgba(168,85,247,.18)'; $('tl10-p-order').style.color = 'var(--purple)'; }
        setMetrics('2');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ return 一个对象作为公共 API，只暴露想公开的内容。', 'info');
        codeHL([16, 17]);
        if ($('tl10-api')) $('tl10-api').style.background = 'rgba(34,197,94,.15)';
        if ($('tl10-p-add')) { $('tl10-p-add').style.background = 'rgba(34,197,94,.18)'; $('tl10-p-add').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ 调用 addToCart 仍能操作私有 cart——闭包让函数记住其出生作用域。', 'info');
        codeHL([19, 20, 21]);
        if ($('tl10-note')) $('tl10-note').textContent = 'ShoppingCart2.shippingCost → undefined（私有，访问不到）';
        setMetrics('4');
    }, spd(4300));
    State.setTimeout(() => {
        explain('✓ 模块模式靠闭包封装，至今仍可见；但 ES6 模块解决了它的文件/打包局限。', 'success');
        State.setRunning(mod, false);
    }, spd(5400));
};

// ==================== M10-06 CommonJS 模块 ====================
Simulators.commonjs = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== CommonJS 模块 =====', 'info');
    explain('CommonJS 是 Node.js 长期使用的模块系统，采用同步加载。', 'info');
    explain('用 module.exports / exports 导出，用 require 导入。', 'info');
    setMetrics('0', '-', 'CommonJS');

    viz(`<div style="padding:16px">
        <div style="display:flex;gap:14px;justify-content:center;align-items:stretch;flex-wrap:wrap">
            <div id="tl10-cjs-exp" style="flex:1;min-width:200px;border:1px solid var(--yellow);border-radius:8px;padding:12px;transition:all .3s">
                <div style="color:var(--yellow);font-size:12px;margin-bottom:8px;font-family:var(--mono)">📤 导出（Node）</div>
                <div id="tl10-cjs-e" style="font-family:var(--mono);font-size:12px;padding:5px;border-radius:4px;transition:all .25s">exports.addToCart = fn</div>
            </div>
            <div style="display:flex;align-items:center;color:var(--blue);font-size:18px">⇢</div>
            <div id="tl10-cjs-imp" style="flex:1;min-width:200px;border:1px solid var(--blue);border-radius:8px;padding:12px;transition:all .3s">
                <div style="color:var(--blue);font-size:12px;margin-bottom:8px;font-family:var(--mono)">📥 导入（Node）</div>
                <div id="tl10-cjs-i" style="font-family:var(--mono);font-size:12px;padding:5px;border-radius:4px;transition:all .25s">require('./shoppingCart.js')</div>
            </div>
        </div>
        <div id="tl10-note" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">浏览器原生不支持，需 Node 环境或打包工具</div>
    </div>`);

    State.setTimeout(() => {
        explain('① CommonJS 中一个文件就是一个模块，与 ES6 模块一致。', 'info');
        codeHL([2, 3]);
        if ($('tl10-cjs-exp')) $('tl10-cjs-exp').style.background = 'rgba(234,179,8,.08)';
        setMetrics('1');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 用 exports.xxx 导出值（它其实是 module.exports 上的属性）。', 'info');
        codeHL([6, 7, 8, 9]);
        if ($('tl10-cjs-e')) { $('tl10-cjs-e').style.background = 'rgba(234,179,8,.18)'; $('tl10-cjs-e').style.color = 'var(--yellow)'; }
        setMetrics('2');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 用 require 函数同步加载模块，立即返回导出对象。', 'info');
        codeHL([12, 13]);
        if ($('tl10-cjs-i')) { $('tl10-cjs-i').style.background = 'rgba(0,229,255,.15)'; $('tl10-cjs-i').style.color = 'var(--blue)'; }
        setMetrics('3');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ NPM 上大量老包仍用 CommonJS，故现实中会经常遇到它。', 'info');
        codeHL(13);
        if ($('tl10-note')) $('tl10-note').textContent = 'exports / require 在 Node 中可用，浏览器不可用';
        setMetrics('4');
    }, spd(4200));
    State.setTimeout(() => {
        explain('✓ CommonJS 同步、运行时加载；ES6 模块静态、可打包，未来将逐步取代它。', 'success');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M10-07 NPM 简介 ====================
Simulators.npmIntro = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== NPM 简介 =====', 'info');
    explain('NPM 既是包仓库，也是装在电脑上的命令行工具。', 'info');
    explain('package.json 记录依赖与脚本；node_modules 存放包代码。', 'info');
    setMetrics('0', '-', 'NPM');

    viz(`<div style="padding:16px">
        <div style="display:flex;flex-direction:column;gap:8px;max-width:480px;margin:0 auto">
            <div id="tl10-npm-0" style="border:1px solid var(--border);border-radius:6px;padding:9px 12px;font-family:var(--mono);font-size:12px;transition:all .3s">$ npm init → 生成 package.json</div>
            <div id="tl10-npm-1" style="border:1px solid var(--border);border-radius:6px;padding:9px 12px;font-family:var(--mono);font-size:12px;transition:all .3s">$ npm i lodash-es → 写入 dependencies</div>
            <div id="tl10-npm-2" style="border:1px solid var(--border);border-radius:6px;padding:9px 12px;font-family:var(--mono);font-size:12px;transition:all .3s">import cloneDeep → 深拷贝</div>
            <div id="tl10-npm-3" style="border:1px solid var(--border);border-radius:6px;padding:9px 12px;font-family:var(--mono);font-size:12px;transition:all .3s">node_modules（不提交，可一键还原）</div>
        </div>
        <div id="tl10-clone" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">原对象 vs 深拷贝</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 在项目里 npm init，生成记录配置与依赖的 package.json。', 'info');
        codeHL([2, 3]);
        if ($('tl10-npm-0')) { $('tl10-npm-0').style.background = 'rgba(0,229,255,.15)'; $('tl10-npm-0').style.borderColor = 'var(--blue)'; }
        setMetrics('1');
    }, spd(700));
    State.setTimeout(() => {
        explain('② npm i 安装第三方依赖，代码下载到 node_modules 并写入 dependencies。', 'info');
        codeHL([6, 7, 8]);
        if ($('tl10-npm-1')) { $('tl10-npm-1').style.background = 'rgba(168,85,247,.15)'; $('tl10-npm-1').style.borderColor = 'var(--purple)'; }
        setMetrics('2');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 导入并使用包：cloneDeep 安全深拷贝，改原对象不影响副本。', 'info');
        codeHL([11, 12, 13, 14, 15]);
        if ($('tl10-npm-2')) { $('tl10-npm-2').style.background = 'rgba(34,197,94,.15)'; $('tl10-npm-2').style.borderColor = 'var(--green)'; }
        if ($('tl10-clone')) { $('tl10-clone').textContent = 'state.quantity=10 → 副本仍为 5'; $('tl10-clone').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ node_modules 不提交版本库；用 npm i 按 package.json 一键还原全部依赖。', 'info');
        codeHL([15, 16]);
        if ($('tl10-npm-3')) { $('tl10-npm-3').style.background = 'rgba(234,179,8,.12)'; $('tl10-npm-3').style.borderColor = 'var(--yellow)'; }
        setMetrics('4');
    }, spd(4200));
    State.setTimeout(() => {
        explain('✓ NPM 让我们像专业开发者一样管理依赖、复用开源代码。', 'success');
        State.setRunning(mod, false);
    }, spd(5300));
};

// ==================== M10-08 用 Parcel 打包与 NPM 脚本 ====================
Simulators.parcelNpmScripts = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 用 Parcel 打包与 NPM 脚本 =====', 'info');
    explain('Parcel 是零配置打包工具，开箱即用，支持热模块替换。', 'info');
    explain('用 package.json 的 scripts 把常用命令固定下来。', 'info');
    setMetrics('0', '-', '打包');

    viz(`<div style="padding:18px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:14px">源码 → Parcel 打包 → 产物（dist/）</div>
        <div style="display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap">
            <div id="tl10-pc-src" style="border:1px solid var(--border);border-radius:8px;padding:10px 12px;font-size:12px;text-align:center;transition:all .3s">📄 多个源码模块<br>script.js · shoppingCart.js · lodash</div>
            <div style="color:var(--blue);font-size:18px">→</div>
            <div id="tl10-pc-box" style="border:1px solid var(--border);border-radius:8px;padding:10px 12px;font-size:12px;text-align:center;transition:all .3s">⚙️ Parcel<br><span style="font-size:11px;color:var(--text-dim)">合并·HMR</span></div>
            <div style="color:var(--blue);font-size:18px">→</div>
            <div id="tl10-pc-out" style="border:1px solid var(--border);border-radius:8px;padding:10px 12px;font-size:12px;text-align:center;transition:all .3s">🚀 dist/<br><span style="font-size:11px;color:var(--text-dim)">bundle</span></div>
        </div>
        <div id="tl10-note" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">演示中...</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 把 Parcel 装成开发依赖（devDependency），它只用于构建，不进最终代码。', 'info');
        codeHL([2, 3]);
        if ($('tl10-pc-src')) tl10Stage('tl10-pc-src', 'var(--blue)');
        if ($('tl10-note')) $('tl10-note').textContent = 'npm install parcel --save-dev';
        setMetrics('1');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 用 npx parcel index.html 启动开发服务器，自动打包多个模块。', 'info');
        codeHL([6, 7]);
        if ($('tl10-pc-box')) tl10Stage('tl10-pc-box', 'var(--purple)');
        if ($('tl10-note')) $('tl10-note').textContent = 'npx parcel index.html → 自动合并模块';
        setMetrics('2');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 热模块替换（HMR）：改动模块后无需整页刷新即可注入新代码。', 'info');
        codeHL([10, 11, 12]);
        if ($('tl10-note')) $('tl10-note').textContent = 'module.hot.accept() → 保持页面状态';
        setMetrics('3');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ 在 scripts 里定义 start 与 build，再用 npm run 运行即可。', 'info');
        codeHL([15, 16, 17, 18]);
        if ($('tl10-pc-out')) tl10Stage('tl10-pc-out', 'var(--green)');
        if ($('tl10-note')) $('tl10-note').textContent = 'npm run start（开发） / npm run build（生产压缩）';
        setMetrics('4');
    }, spd(4300));
    State.setTimeout(() => {
        explain('✓ Parcel 零配置 + NPM 脚本，让打包与构建流程既简单又可复用。', 'success');
        State.setRunning(mod, false);
    }, spd(5400));
};

// ==================== M10-09 配置 Babel 与 Polyfill ====================
Simulators.babelPolyfilling = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 配置 Babel 与 Polyfill =====', 'info');
    explain('Babel 把现代语法转译回 ES5；Parcel 默认已集成 preset-env。', 'info');
    explain('转译只能处理「语法」，新「API」要靠 polyfill 填充。', 'info');
    setMetrics('0', '-', 'Babel');

    viz(`<div style="padding:18px">
        <div style="display:flex;gap:14px;justify-content:center;align-items:stretch;flex-wrap:wrap">
            <div id="tl10-ba-src" style="flex:1;min-width:180px;border:1px solid var(--blue);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;transition:all .3s">
                <div style="color:var(--blue);font-size:11px;margin-bottom:6px">现代源码 (ES6+)</div>
                class · arrow · const<br>Array.find · Promise · async
            </div>
            <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px">
                <div id="tl10-ba-babel" style="font-size:11px;color:var(--yellow);border:1px solid var(--yellow);border-radius:6px;padding:4px 8px;transition:all .3s">Babel 转译</div>
                <div id="tl10-ba-poly" style="font-size:11px;color:var(--pink);border:1px solid var(--pink);border-radius:6px;padding:4px 8px;transition:all .3s">core-js 填充</div>
            </div>
            <div id="tl10-ba-out" style="flex:1;min-width:180px;border:1px solid var(--green);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;transition:all .3s">
                <div style="color:var(--green);font-size:11px;margin-bottom:6px">产物 (ES5 + 填充)</div>
                <span id="tl10-ba-syntax">var · function</span><br><span id="tl10-ba-api">find/Promise 由 polyfill 提供</span>
            </div>
        </div>
        <div id="tl10-note" style="margin-top:16px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">演示中...</div>
    </div>`);

    State.setTimeout(() => {
        explain('① preset-env 会基于浏览器支持，自动决定哪些特性需要转译。', 'info');
        codeHL([2, 3]);
        if ($('tl10-ba-src')) $('tl10-ba-src').style.background = 'rgba(0,229,255,.08)';
        if ($('tl10-note')) $('tl10-note').textContent = 'Parcel 默认用 Babel + preset-env';
        setMetrics('1');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 转译：class、箭头函数、const 等语法被改写为等价的 ES5 写法。', 'info');
        codeHL([5, 6, 7, 8, 9, 10, 11]);
        if ($('tl10-ba-babel')) { $('tl10-ba-babel').style.background = 'rgba(234,179,8,.18)'; }
        if ($('tl10-ba-syntax')) $('tl10-ba-syntax').style.color = 'var(--green)';
        if ($('tl10-note')) $('tl10-note').textContent = 'class/箭头/const → var + function（仅语法）';
        setMetrics('2');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 填充：Promise、Array.find 等新 API 无法转译，需 core-js 重建实现。', 'warn');
        codeHL([14, 15]);
        if ($('tl10-ba-poly')) { $('tl10-ba-poly').style.background = 'rgba(236,72,153,.18)'; }
        if ($('tl10-ba-api')) $('tl10-ba-api').style.color = 'var(--green)';
        if ($('tl10-note')) $('tl10-note').textContent = "import 'core-js/stable' → 重建 find/Promise";
        setMetrics('3');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ async 函数还需 regenerator-runtime 填充其运行时。', 'info');
        codeHL([16, 17]);
        if ($('tl10-ba-out')) $('tl10-ba-out').style.background = 'rgba(34,197,94,.1)';
        if ($('tl10-note')) $('tl10-note').textContent = "regenerator-runtime → 支持 async/await";
        setMetrics('4');
    }, spd(4300));
    State.setTimeout(() => {
        explain('✓ 转译管语法、polyfill 管 API，二者配合让代码在旧浏览器也能跑。', 'success');
        State.setRunning(mod, false);
    }, spd(5400));
};

// ==================== M10-10 编写整洁现代的 JS ====================
Simulators.cleanModernJs = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 编写整洁现代的 JS =====', 'info');
    explain('整洁代码：可读、命名清晰、DRY、用 const/let 与严格相等。', 'info');
    explain('函数小而专一，避免嵌套，异步优先 async/await。', 'info');
    setMetrics('0', '-', '整洁代码');

    viz(`<div style="padding:16px">
        <div style="display:flex;flex-direction:column;gap:8px;max-width:520px;margin:0 auto">
            <div id="tl10-cl-0" style="border-left:3px solid var(--border);border-radius:0 6px 6px 0;padding:8px 12px;font-size:12px;background:rgba(255,255,255,.02);transition:all .3s">📝 描述性命名：变量按内容、函数按行为</div>
            <div id="tl10-cl-1" style="border-left:3px solid var(--border);border-radius:0 6px 6px 0;padding:8px 12px;font-size:12px;background:rgba(255,255,255,.02);transition:all .3s">🔒 用 const/let，永不用 var；用 === 严格比较</div>
            <div id="tl10-cl-2" style="border-left:3px solid var(--border);border-radius:0 6px 6px 0;padding:8px 12px;font-size:12px;background:rgba(255,255,255,.02);transition:all .3s">🎯 函数只做一件事，参数 ≤ 3，善用默认参数</div>
            <div id="tl10-cl-3" style="border-left:3px solid var(--border);border-radius:0 6px 6px 0;padding:8px 12px;font-size:12px;background:rgba(255,255,255,.02);transition:all .3s">🪜 守卫子句/可选链避免嵌套；异步用 async/await</div>
        </div>
        <div id="tl10-note" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐条点亮整洁代码原则</div>
    </div>`);

    const hl = (id) => { if ($(id)) { $(id).style.borderLeftColor = 'var(--green)'; $(id).style.background = 'rgba(34,197,94,.1)'; } };

    State.setTimeout(() => {
        explain('① 给变量和函数取描述性的名字，让代码自解释。', 'info');
        codeHL([2, 3, 4, 5]); hl('tl10-cl-0');
        setMetrics('1');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 始终用 const/let 替代 var，用 === 做强类型比较。', 'info');
        codeHL([7, 8, 9]); hl('tl10-cl-1');
        setMetrics('2');
    }, spd(1800));
    State.setTimeout(() => {
        explain('③ 一个函数只做一件事，参数不超过三个，能用默认参数就用。', 'info');
        codeHL([11, 12]); hl('tl10-cl-2');
        setMetrics('3');
    }, spd(2900));
    State.setTimeout(() => {
        explain('④ 用守卫子句、可选链与三元避免深层嵌套；异步优先 async/await。', 'info');
        codeHL([14, 15]); hl('tl10-cl-3');
        if ($('tl10-note')) $('tl10-note').textContent = 'getLimit 用 ?. 与 ?? 一行搞定，避免 if 嵌套';
        setMetrics('4');
    }, spd(4000));
    State.setTimeout(() => {
        explain('✓ 整洁代码不仅自己易维护，也方便团队协作与未来回看。', 'success');
        codeHL([17, 18]);
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M10-11 声明式与函数式 JS 原则 ====================
Simulators.declarativeFunctional = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 声明式与函数式 JS 原则 =====', 'info');
    explain('命令式说「怎么做」，声明式说「要什么」。', 'info');
    explain('函数式：纯函数、不可变、无副作用。', 'info');
    setMetrics('0', '-', '函数式');

    viz(`<div style="padding:16px">
        <div style="display:flex;gap:14px;justify-content:center;align-items:stretch;flex-wrap:wrap">
            <div id="tl10-imp" style="flex:1;min-width:200px;border:1px solid var(--pink);border-radius:8px;padding:12px;transition:all .3s">
                <div style="color:var(--pink);font-size:12px;margin-bottom:8px">命令式（怎么做）</div>
                <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.6">建空数组<br>i = 0 计数<br>循环到 length<br>逐个赋值 arr[i]*2</div>
            </div>
            <div style="display:flex;align-items:center;color:var(--green);font-size:18px">⇒</div>
            <div id="tl10-dec" style="flex:1;min-width:200px;border:1px solid var(--green);border-radius:8px;padding:12px;transition:all .3s">
                <div style="color:var(--green);font-size:12px;margin-bottom:8px">声明式（要什么）</div>
                <div style="font-family:var(--mono);font-size:12px;color:var(--green)">arr.map(n =&gt; n * 2)</div>
            </div>
        </div>
        <div style="display:flex;gap:8px;justify-content:center;margin-top:12px;flex-wrap:wrap">
            <div id="tl10-fp-pure" style="border:1px solid var(--border);border-radius:6px;padding:6px 10px;font-size:11px;transition:all .25s">纯函数</div>
            <div id="tl10-fp-immut" style="border:1px solid var(--border);border-radius:6px;padding:6px 10px;font-size:11px;transition:all .25s">不可变</div>
            <div id="tl10-fp-side" style="border:1px solid var(--border);border-radius:6px;padding:6px 10px;font-size:11px;transition:all .25s">无副作用</div>
        </div>
        <div id="tl10-note" style="margin-top:12px;padding:9px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">演示中...</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 命令式：一步步告诉计算机怎么做——建数组、计数、循环、赋值。', 'warn');
        codeHL([2, 3, 4, 5, 6, 7]);
        if ($('tl10-imp')) $('tl10-imp').style.background = 'rgba(236,72,153,.08)';
        if ($('tl10-note')) $('tl10-note').textContent = '命令式：暴露所有细节步骤';
        setMetrics('1');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 声明式：只描述要什么——map 把每个元素乘 2，细节被抽象掉。', 'info');
        codeHL([9, 10]);
        if ($('tl10-dec')) $('tl10-dec').style.background = 'rgba(34,197,94,.1)';
        if ($('tl10-note')) $('tl10-note').textContent = '声明式：一行表达意图，更易读';
        setMetrics('2');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 纯函数：相同输入永得相同输出，且不读写任何外部变量。', 'info');
        codeHL([12, 13]);
        if ($('tl10-fp-pure')) { $('tl10-fp-pure').style.background = 'rgba(0,229,255,.15)'; $('tl10-fp-pure').style.borderColor = 'var(--blue)'; }
        if ($('tl10-fp-side')) { $('tl10-fp-side').style.background = 'rgba(0,229,255,.15)'; $('tl10-fp-side').style.borderColor = 'var(--blue)'; }
        setMetrics('3');
    }, spd(3000));
    State.setTimeout(() => {
        explain('④ 不可变：不改原数据，用 freeze + 展开运算符基于副本得到新状态。', 'info');
        codeHL([16, 17]);
        if ($('tl10-fp-immut')) { $('tl10-fp-immut').style.background = 'rgba(168,85,247,.18)'; $('tl10-fp-immut').style.borderColor = 'var(--purple)'; }
        if ($('tl10-note')) $('tl10-note').textContent = 'map/filter/reduce + 不可变 = 现代函数式风格';
        setMetrics('4');
    }, spd(4100));
    State.setTimeout(() => {
        explain('✓ 声明式与函数式让数据流更清晰、bug 更少，是 React/Redux 的基石。', 'success');
        codeHL(18);
        State.setRunning(mod, false);
    }, spd(5200));
};

// ==================== M10-12 重构劣质代码 ====================
Simulators.refactoringCode = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 重构劣质代码 =====', 'info');
    explain('把命令式、可变、重复的代码重构为声明式、不可变、纯函数。', 'info');
    explain('核心手法：默认参数、三元/可选链、Object.freeze、返回副本。', 'info');
    setMetrics('0', '-', '重构');

    viz(`<div style="padding:16px">
        <div style="display:flex;gap:14px;justify-content:center;align-items:stretch;flex-wrap:wrap">
            <div id="tl10-bad" style="flex:1;min-width:200px;border:1px solid var(--pink);border-radius:8px;padding:12px;transition:all .3s">
                <div style="color:var(--pink);font-size:12px;margin-bottom:8px">❌ 重构前（劣质）</div>
                <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.7">var 声明<br>嵌套 if/else<br>直接 push 改外部<br>函数有副作用</div>
            </div>
            <div style="display:flex;align-items:center;color:var(--green);font-size:18px">⇒</div>
            <div id="tl10-good" style="flex:1;min-width:200px;border:1px solid var(--green);border-radius:8px;padding:12px;transition:all .3s">
                <div style="color:var(--green);font-size:12px;margin-bottom:8px">✅ 重构后（整洁）</div>
                <div id="tl10-good-list" style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.7">…</div>
            </div>
        </div>
        <div id="tl10-note" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">演示中...</div>
    </div>`);

    const setGood = (txt) => { if ($('tl10-good-list')) { $('tl10-good-list').innerHTML = txt; $('tl10-good-list').style.color = 'var(--green)'; } };

    State.setTimeout(() => {
        explain('① 劣质代码：var、嵌套 if、直接 mutate 外部数组，函数带副作用。', 'warn');
        codeHL([2, 3, 4, 5, 6]);
        if ($('tl10-bad')) $('tl10-bad').style.background = 'rgba(236,72,153,.08)';
        if ($('tl10-note')) $('tl10-note').textContent = '问题：不可读、可变、重复';
        setMetrics('1');
    }, spd(700));
    State.setTimeout(() => {
        explain('② 第一步：用 Object.freeze 锁住数据，抽出纯函数 getLimit + 默认值。', 'info');
        codeHL([10, 11]);
        if ($('tl10-good')) $('tl10-good').style.background = 'rgba(34,197,94,.08)';
        setGood('Object.freeze 锁数据<br>getLimit 纯函数 + ??');
        setMetrics('2');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 第二步：用三元替代嵌套 if，用展开运算符返回新数组（不改原数据）。', 'info');
        codeHL([13, 14, 15, 16, 17]);
        setGood('cleanUser 不改参数<br>三元替代嵌套 if<br>[...state, 新项] 返回副本');
        setMetrics('3');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ 结果：addExpense 成为纯函数，原 budget 始终不被改动。', 'info');
        codeHL([18, 19, 20, 21]);
        setGood('addExpense 是纯函数<br>原 budget 未被改动<br>声明式 + 不可变 ✓');
        if ($('tl10-note')) $('tl10-note').textContent = '同样手法可把 for 循环重构为 map/filter/reduce';
        setMetrics('4');
    }, spd(4200));
    State.setTimeout(() => {
        explain('✓ 重构遵循整洁与函数式原则，让代码更专业、更易维护。', 'success');
        State.setRunning(mod, false);
    }, spd(5300));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
