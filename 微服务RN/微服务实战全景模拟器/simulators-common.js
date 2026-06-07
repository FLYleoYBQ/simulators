/**
 * 模拟器公共助手 —— 所有 simulators-N-*.js 共享
 *
 * 必须在所有 simulators-N-*.js 之前加载（见 index.html 脚本顺序）。
 * 本项目按模块分文件（simulators-1 … simulators-10），没有基底 simulators.js，
 * 因此在这里声明全局 Simulators 容器，各模块文件用
 *   (function(S){ S.<名称> = function(){...}; })(window.Simulators);
 * 的方式独立扩展，互不冲突（便于子智能体并行实现）。
 */

// 全局模拟器容器（仅声明一次）
if (typeof window !== 'undefined') {
    window.Simulators = window.Simulators || {};
}
var Simulators = (typeof window !== 'undefined') ? window.Simulators : {};

/**
 * 代码联动高亮：点亮参考面板（真实源码节选/伪代码/数据流清单）中指定的行。
 * 动画走到第几步就点亮对应行。
 * @param {number|number[]} lines  1-based 行号，可单个或数组；传空/0 清除全部高亮
 *
 * 用法（在模拟器每一步里，与 explain 并列调用）：
 *   explain('① 请求进入主循环', 'info'); codeHL(5);        // 点亮第 5 行
 *   explain('② 解析 tool_use', 'info'); codeHL([7, 8]);     // 同时点亮 7、8 行
 * 行号对应 codes/code-*.js 里该知识点字符串的物理行（第 1 行为 1）。
 */
function codeHL(lines) {
    if (typeof document === 'undefined') return;
    var prev = document.querySelectorAll('.code-line.cl-active');
    for (var i = 0; i < prev.length; i++) prev[i].classList.remove('cl-active');
    if (lines === undefined || lines === null) return;
    var arr = Array.isArray(lines) ? lines : [lines];
    var first = null;
    for (var j = 0; j < arr.length; j++) {
        var n = arr[j];
        if (!n || n < 1) continue;
        var el = document.getElementById('cl-' + n);
        if (el) { el.classList.add('cl-active'); if (first === null) first = el; }
    }
    if (first) {
        // 只在参考面板的滚动容器（.code-body）内部滚动，避免 scrollIntoView 冒泡
        // 带动整个页面跟着跳动。用 rect 计算高亮行相对容器的偏移并居中，
        // 不依赖 offsetTop 的定位祖先假设。
        var box = first.closest ? first.closest('.code-body') : null;
        if (box) {
            var lineRect = first.getBoundingClientRect();
            var boxRect = box.getBoundingClientRect();
            var target = box.scrollTop + (lineRect.top - boxRect.top)
                - (box.clientHeight - lineRect.height) / 2;
            if (target < 0) target = 0;
            try { box.scrollTo({ top: target, behavior: 'smooth' }); }
            catch (e) { box.scrollTop = target; }
        }
    }
}

// 清除代码高亮（重置 / 切换知识点时调用）
function codeHLClear() {
    if (typeof document === 'undefined') return;
    var prev = document.querySelectorAll('.code-line.cl-active');
    for (var i = 0; i < prev.length; i++) prev[i].classList.remove('cl-active');
}

if (typeof window !== 'undefined') {
    window.codeHL = codeHL;
    window.codeHLClear = codeHLClear;
}
