# 实现契约（所有子智能体必读）

本项目是《手搓 OS 内核源码透视模拟器》（PeachOS 32 位）。框架文件（utils.js / style.css / simulators-common.js / app.js）已就位，**不要改动**。data.js / index.html 已定稿，**不要改动**。你只负责创建分配给你的 `simulators-N-X.js` 与 `codes/code-N-X.js` 两个文件。

## 一、目录与真实源码位置

- 项目根：`h:\全栈\短线程内核32位\PeachOS内核透视模拟器`
- 真实源码根：`h:\全栈\短线程内核32位\32位源码\PeachOS`（含 `src/` 与 `programs/`）
- **必须用 read 工具实际读取真实源码**，代码片段必须摘自真实文件，禁止编造。读取时路径用正斜杠，例：`h:/全栈/短线程内核32位/32位源码/PeachOS/src/memory/heap/heap.c`

## 二、框架 API（simulators-common.js 已全局提供，直接用）

```js
// 容器与说明
const { $, explain, State, flyBall } = Utils;
explain('文字', 'info'|'success'|'warn'|'error');  // 累积说明
viz(html);                       // 渲染主可视化区 #dynamic-visual（已防御）
setMetrics(steps, ops, complexity); // 更新三个指标卡，传 undefined 跳过某项
codeHL(n) 或 codeHL([a,b]);       // 点亮参考代码面板第 n 行（面板相对行号，1 起）
codeHL();                        // 传空清除高亮
State.setTimeout(fn, ms);        // 必须用这个，禁止裸 setTimeout
State.setInterval(fn, ms);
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
4. 用 `viz(...)` 渲染可视化 HTML（DOM id 用模块前缀避免冲突，如 `boot-pipe`）。
5. 用 `State.setTimeout` 串联 **≥3 步**动画；每步配 `codeHL(行号)` 点亮对应代码行；有视觉变化（flyBall / innerHTML / style 改变 / cellState 等）。
6. 用 `setMetrics(...)` 更新指标。
7. 结尾必须 `explain('✓ ...', 'success')` + `State.setRunning(mod, false)`。
8. 所有 DOM 访问防御：`if ($('xxx')) ...`。
9. 文件尾部：`if (typeof window!=='undefined') window.Simulators = Simulators;`
10. 直接写 `Simulators.xxx = function(mod){...}` 即可，因为 simulators-common.js 已先加载并声明了全局 `Simulators`，无需重新声明。

## 四、codes/code-N-X.js 结构（源码透视核心）

```js
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.模块ID = {
    "知识点key": {
        srcFile: "src/memory/heap/heap.c",   // 真实相对路径；概念课填 null
        srcLines: [45, 78],                    // 真实文件物理行号区间；概念课填 null
        code: `<从真实源码摘录的片段，保留原样，可加中文注释辅助理解但不改原逻辑>`
    }
};
```

- `srcLines` 必须是该片段在**真实文件里的物理行号**（含版权头偏移，文件前约 28~30 行是 GPL 注释头）。读文件时记下起止行。
- 概念课（data.js 里 srcFile 为 null 的知识点）：`srcFile:null, srcLines:null`，code 放一小段示意性伪代码（顶部注释写明"示意"）。**每个知识点 key 都要有 code 条目，不能漏**。
- **codeHL 对齐**：模拟器里 `codeHL(n)` 的 n 是这段 `code` 字符串的**面板相对行号**（第 1 行=1），不是文件物理行号。务必数准你写的 code 字符串每一行，让动画步骤点亮正确的行。
- 代码字符串用模板字符串包裹；若片段内含反引号或 `${` 需转义。汇编源码(.asm)正常写即可，app.js 会按 `.asm` 扩展名自动用汇编高亮。

## 五、完整示例（照抄这个风格）

simulators 里：
```js
Simulators.readingDisk = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 从硬盘读取(ATA/LBA) =====', 'info');
    explain('引导扇区仅 512B，需用 ATA 把内核从后续扇区读进内存。', 'info');
    viz(`
        <div style="padding:16px">
            <div id="rd-pipe" class="viz-stage" style="height:44px;margin-bottom:14px"></div>
            <div id="rd-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备读盘…</div>
        </div>`);
    setMetrics(0, 0, 'O(扇区数)');
    const steps = [
        { t:'发送 LBA 高 8 位到 0x1F6', hl:[5,7] },
        { t:'发送扇区总数到 0x1F2', hl:[10,11] },
        { t:'发读命令 0x20、轮询 BSY', hl:[14,16] },
        { t:'insw 读 256 字/扇区到内存', hl:[19,21] }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i+1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('rd-status')) $('rd-status').textContent = s.t;
        flyBall($('rd-pipe'), { dir:'l2r', label:String(i+1), color:'var(--blue)', dur:'0.7s' });
        setMetrics(i+1, (i+1)*256, 'O(扇区数)');
    }, 500 + i*900));
    State.setTimeout(() => {
        explain('✓ 内核已从磁盘读入内存，准备跳转执行。', 'success');
        if ($('rd-status')) $('rd-status').textContent = '✓ 读盘完成';
        codeHL();
        State.setRunning(mod, false);
    }, 500 + steps.length*900);
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
```

codes 里（行号摘自真实 boot.asm）：
```js
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.boot = window.CODE_DATA.boot || {};
window.CODE_DATA.boot["reading-disk"] = {
    srcFile: "src/boot/boot.asm",
    srcLines: [137, 171],
    code: `ata_lba_read:
    mov ebx, eax          ; 备份 LBA
    shr eax, 24
    or eax, 0xE0          ; 选择主盘
    mov dx, 0x1F6
    out dx, al            ; 发送 LBA 高 8 位`
};
```

注意：示例中 `codeHL([5,7])` 对应 code 字符串的第 5~7 行，不是文件的物理行。务必自己数准。

## 六、自检

写完后确认：①每个 simulate 函数都存在且签名 `(mod)`；②每个函数有 ≥3 步 State.setTimeout + ≥4 explain + setRunning(mod,false) + 多次 codeHL；③codes 的 key 与 data.js 知识点 key 一致且每个 key 都有 code；④codeHL 行号不超过 code 字符串实际行数；⑤文件结尾有 window 导出。
