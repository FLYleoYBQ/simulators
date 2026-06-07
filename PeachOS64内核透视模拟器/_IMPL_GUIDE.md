# 实现契约（所有子智能体必读）· PeachOS 64 位内核透视模拟器

本项目是《手搓 OS 内核源码透视模拟器》（PeachOS **64 位** / Part 2）。框架文件（utils.js / style.css / simulators-common.js / app.js / check.py）已就位，**不要改动**。`data.js` / `index.html` 由主控定稿，子智能体**不要改动**。你只负责创建分配给你的 `simulators-N-X.js` 与 `codes/code-N-X.js` 两个文件。

## 一、目录与真实源码位置

- 项目根：`h:\全栈\短线程内核32位\PeachOS64内核透视模拟器`
- **真实 64 位源码根**：`h:\全栈\短线程内核32位\64位源码\PeachOS64BitCourse\PeachOS64Bit`（含 `src/` 与 `programs/`）
- **必须用 read 工具实际读取真实源码**，代码片段必须摘自真实文件，禁止编造。读取时路径用正斜杠，例：
  `h:/全栈/短线程内核32位/64位源码/PeachOS64BitCourse/PeachOS64Bit/src/memory/paging/paging.c`
- 写法可对照 32 位成品：`h:\全栈\短线程内核32位\PeachOS内核透视模拟器\simulators-*.js` 与 `codes/code-*.js`

## 二、框架 API（simulators-common.js 已全局提供，直接用）

```js
const { $, explain, State, flyBall } = Utils;
explain('文字', 'info'|'success'|'warn'|'error');  // 累积说明
viz(html);                       // 渲染主可视化区 #dynamic-visual（已防御）
setMetrics(steps, ops, complexity); // 更新三个指标卡，传 undefined 跳过某项
codeHL(n) 或 codeHL([a,b]);       // 点亮参考代码面板第 n 行（面板相对行号，1 起）；codeHL() 清除
State.setTimeout(fn, ms);        // 必须用这个，禁止裸 setTimeout
State.setRunning('模块ID', false); // 收尾必须调用，释放运行锁
flyBall($('容器id'), { dir:'l2r'|'r2l', label:'A', color:'var(--blue)', dur:'0.8s', top:'50%' });
spd(ms);                         // 可选：按动画速度换算延时
// 结构化可视化助手（可选）：arrayCells/cellState/cellValue/barChart/barState/pointerTag
```

调色板 CSS 变量：`--blue --purple --green --yellow --red --pink --text --text-dim --text-muted --border --mono`

## 三、每个模拟函数的硬性要求（SPEC，逐条满足，否则 check.py 不过）

1. 函数名必须与 data.js 中该知识点的 `simulate` 字段**完全一致**，挂在 `Simulators.xxx`。
2. 函数签名 `function(mod)`，`mod` 是模块ID（用于释放运行锁）。
3. 起始 ≥2 条 `explain`；全程 ≥4 条 `explain`。
4. 用 `viz(...)` 渲染可视化 HTML（DOM id 用模块前缀避免冲突，如 `lm-pml4`、`gfx-fb`）。
5. 用 `State.setTimeout` 串联 **≥3 步**动画；每步配 `codeHL(行号)` 点亮对应代码行；有视觉变化（flyBall / innerHTML / style 改变 / cellState 等）。
6. 用 `setMetrics(...)` 更新指标。
7. 结尾必须 `explain('✓ ...', 'success')` + `State.setRunning(mod, false)`。
8. 所有 DOM 访问防御：`if ($('xxx')) ...`。
9. 文件尾部：`if (typeof window!=='undefined') window.Simulators = Simulators;`
10. 直接写 `Simulators.xxx = function(mod){...}` 即可（simulators-common.js 已先声明全局 `Simulators`）。

## 四、codes/code-N-X.js 结构（源码透视核心）

```js
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.模块ID = {
    "知识点key": {
        srcFile: "src/memory/paging/paging.c",  // 真实相对路径；概念课填 null
        srcLines: [45, 78],                       // 真实文件物理行号区间；概念课填 null
        code: `<从真实 64 位源码摘录的片段，保留原样，可加中文注释辅助理解但不改原逻辑>`
    }
};
```

- `srcLines` 必须是该片段在**真实文件里的物理行号**（含 GPL 版权头偏移，文件前约 25 行是注释头）。读文件时记下起止行。
- 概念课（data.js 里 srcFile 为 null 的知识点）：`srcFile:null, srcLines:null`，code 放一小段示意性伪代码（顶部注释写明"示意"）。**每个知识点 key 都要有 code 条目，不能漏**。
- **codeHL 对齐**：模拟器里 `codeHL(n)` 的 n 是这段 `code` 字符串的**面板相对行号**（第 1 行=1），不是文件物理行号。务必数准你写的 code 字符串每一行，让动画步骤点亮正确的行。**行号不得超过 code 字符串实际行数。**
- 代码字符串用模板字符串包裹；若片段含反引号或 `${` 需转义（用 `\\n` 等）。汇编源码(.asm)正常写即可，app.js 会按 `.asm` 扩展名自动用汇编高亮。

## 五、64 位特别提示（写代码片段与文案时体现，区别于 32 位）

- 寄存器用 64 位名：`rax/rbx/rcx/rdx/rsi/rdi/rbp/rsp/r8~r15/rip`；现场保存比 32 位多了 r8~r15。
- 分页是**四级**：`PML4 → PDPT → PD → PT`，每级 512 项（不是 32 位的两级 1024 项）；开启走 CR4.PAE + EFER.LME + CR0.PG。
- 屏幕是**像素 framebuffer**（不是 0xB8000 文本）：graphics.c 直接往 framebuffer 写像素，font.c 按位图字体画字符，terminal.c 在图形上模拟终端。
- 磁盘是 **GPT 多分区**：gpt.c 解析 GPT 头与分区项，每个分区挂成一块虚拟盘。
- 系统调用 isr80h 拆成 file.c / heap.c / io.c / misc.c / process.c 分类。
- lib/vector 是动态数组（push/资源管理），可作为前置概念或 extras 模块知识点。

## 六、完整示例（照抄这个风格）

simulators 里（以 long mode 四级分页为例）：
```js
Simulators.enableLongMode = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 进入 64 位长模式 =====', 'info');
    explain('需建好四级页表，再依次置 CR4.PAE、EFER.LME、CR0.PG。', 'info');
    viz(`
        <div style="padding:16px">
            <div id="lm-pipe" class="viz-stage" style="height:44px;margin-bottom:14px"></div>
            <div id="lm-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备…</div>
        </div>`);
    setMetrics(0, 0, 'O(1)');
    const steps = [
        { t:'建 PML4→PDPT→PD→PT 四级页表', hl:[3,6] },
        { t:'置 CR4.PAE 位（物理地址扩展）', hl:[8,9] },
        { t:'置 EFER.LME 位（长模式使能）', hl:[11,12] },
        { t:'置 CR0.PG 开分页，正式进入 long mode', hl:[14,16] }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('lm-status')) $('lm-status').textContent = s.t;
        flyBall($('lm-pipe'), { dir:'l2r', label:String(i+1), color:'var(--purple)', dur:'0.7s' });
        setMetrics(i+1, undefined, 'O(1)');
    }, 500 + i*900));
    State.setTimeout(() => {
        explain('✓ CPU 已进入 64 位长模式，可用 rax/r8~r15 与 48 位虚址。', 'success');
        if ($('lm-status')) $('lm-status').textContent = '✓ long mode 已启用';
        codeHL();
        State.setRunning(mod, false);
    }, 500 + steps.length*900);
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
```

codes 里（行号摘自真实源码，自己数准 code 字符串的相对行）：
```js
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.longmode = window.CODE_DATA.longmode || {};
window.CODE_DATA.longmode["enable-long-mode"] = {
    srcFile: "src/boot/boot.asm",   // 或真实承载 long mode 切换的文件
    srcLines: [0, 0],                // 读文件后填真实物理行号
    code: `; 建立四级页表后切换到 long mode（节选自真实源码）
mov eax, cr4
or eax, 1 << 5        ; CR4.PAE = 1
mov cr4, eax
mov ecx, 0xC0000080   ; EFER MSR
rdmsr
or eax, 1 << 8        ; EFER.LME = 1
wrmsr
mov eax, cr0
or eax, 1 << 31       ; CR0.PG = 1
mov cr0, eax`         // 这段共 N 行，codeHL 行号不得超过 N
};
```

## 七、自检

写完后确认：
1. 每个 simulate 函数都存在且签名 `(mod)`；
2. 每个函数 ≥3 步 State.setTimeout + ≥4 explain + setRunning(mod,false) + 多次 codeHL；
3. codes 的 key 与 data.js 知识点 key 一致，且每个 key 都有 code；
4. codeHL 行号 ≤ code 字符串实际行数（不越界）；
5. 文件结尾有 window 导出；
6. 跑 `node --check simulators-N-X.js` 和 `node --check codes/code-N-X.js`，退出码 0。
