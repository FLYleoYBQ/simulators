/**
 * 模拟器公共助手 —— 所有 simulators*.js 共享
 *
 * 必须在所有 simulators*.js 之前加载（见 index.html 脚本顺序）。
 * 这里只集中定义「代码联动高亮 codeHL」，不重复声明 Simulators 容器
 * （Simulators 由 simulators.js 用 const 声明，本文件不碰，避免重复声明报错）。
 */

/**
 * 代码联动高亮：点亮参考面板（配置/伪代码/决策清单）中指定的行。
 * 动画走到第几步就点亮对应行。
 * @param {number|number[]} lines  1-based 行号，可单个或数组；传空/0 清除全部高亮
 *
 * 用法（在模拟器每一步里，与 explain 并列调用）：
 *   explain('① 请求进入网关', 'info'); codeHL(5);        // 点亮第 5 行
 *   explain('② 路由到后端', 'info'); codeHL([7, 8]);      // 同时点亮 7、8 行
 * 行号对应 codes/code-*.js 里该知识点字符串的物理行（第 1 行为 1）。
 */
function codeHL(lines) {
    if (typeof document === 'undefined') return;
    // 清除旧高亮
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
    // 把第一行滚动到可视区域中部
    if (first && first.scrollIntoView) {
        try { first.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { first.scrollIntoView(false); }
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
