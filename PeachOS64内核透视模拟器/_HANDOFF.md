# 交接说明 · PeachOS 64 位内核透视模拟器（供新会话多智能体接手）

> 新会话先读本文件 + `_IMPL_GUIDE.md`（实现契约），再分派子智能体。
> 本项目仿照 32 位版《PeachOS 内核透视模拟器》，但**透视对象换成 64 位源码**，体现 long mode、UEFI、图形界面、GPT 等新架构。

## 一、项目定位

《手搓 OS 内核源码透视物理模拟器》（PeachOS **64 位** / Part 2 课程），基于 `h:\算法\_simulator-template` 框架，与 32 位版同构。
最大特色：**源码透视**——每个知识点动画的每一步用 `codeHL(行号)` 联动高亮真实源码片段，参考代码面板顶部显示「📂 真实文件路径 · 第 N-M 行」。

- 项目根：`h:\全栈\短线程内核32位\PeachOS64内核透视模拟器`
- **真实源码根**：`h:\全栈\短线程内核32位\64位源码\PeachOS64BitCourse\PeachOS64Bit`（含 `src/` 与 `programs/`）。路径用正斜杠读取。
- 参照成品（强烈建议对照）：`h:\全栈\短线程内核32位\PeachOS内核透视模拟器`（32 位版，已 100% 完成且 check.py 全过，含 buildlab 建造工坊）

## 二、64 位 vs 32 位的关键差异（决定本项目内容，务必体现）

| 维度 | 32 位（Part 1） | 64 位（Part 2，本项目） |
|------|----------------|------------------------|
| 运行模式 | 实模式→保护模式(32位) | 实模式→保护模式→**long mode(64位)** |
| 引导 | BIOS + 0x7C00 传统引导 | BIOS 引导 + **E820 内存探测** + 进 long mode；课程含 **UEFI/framebuffer** |
| 分页 | 二级页表(1024×1024×4KB=4GB) | **四级页表 PML4→PDPT→PD→PT**，48 位虚址 |
| 屏幕 | VGA 文本模式 0xB8000 | **UEFI framebuffer 像素图形** + 字体渲染 + 图形终端 |
| 磁盘分区 | 单盘 MBR | **GPT 多分区**（disk/gpt.c），每分区挂为虚拟盘 |
| 中断 | idt.c 内联 PIC | idt.c + **独立 irq.c** |
| 容器 | 无 | **lib/vector** 动态数组 |
| 寄存器 | eax/ebx... 32位 | rax/rbx/r8~r15 64位；调用约定 System V AMD64（寄存器传参） |

## 三、真实源码文件清单（src 下，按子系统）

- `src/boot/boot.asm` — 实模式→保护模式，E820 内存探测(`load_memory_map`)，结尾 0xAA55
- `src/kernel.asm` `src/kernel.c` — 内核入口、long mode 后的 C 主流程
- `src/gdt/gdt.c gdt.asm gdt.h` — 64 位 GDT（含 long mode 段、TSS）
- `src/idt/idt.c idt.asm idt.h` `irq.c irq.h` — 64 位 IDT 表项 + IRQ 处理
- `src/io/io.asm io.h` — in/out 端口封装
- `src/memory/memory.c` `memory/heap/heap.c kheap.c` `memory/paging/paging.c paging.asm` — 多堆、四级分页
- `src/disk/disk.c gpt.c streamer.c` — 磁盘驱动 + **GPT 分区** + 流
- `src/fs/file.c pparser.c` `fs/fat/fat16.c` — VFS + FAT16（支持多分区）
- `src/graphics/graphics.c font.c terminal.c window.h` `graphics/image/` — **像素图形子系统**
- `src/task/task.c task.asm process.c tss.asm tss.h` — 64 位任务/进程/上下文切换
- `src/isr80h/isr80h.c file.c heap.c io.c misc.c process.c` — 系统调用（含 file/heap/io 分类）
- `src/keyboard/keyboard.c classic.c` — 键盘子系统
- `src/loader/formats/` — ELF64 加载器
- `src/string/string.c` `src/lib/vector/` — 字符串、动态数组
- `programs/stdlib shell blank simple` — 用户态 stdlib 与示例程序

## 四、建议模块划分（12 模块，待新会话精读源码后在 data.js 定稿）

> 注意：与 32 位**重合的概念课文案可借鉴**，但实现课必须对准 64 位源码、体现上表差异。

1. `boot` 🥾 引导与 long mode 之路（实模式→保护模式→E820→long mode）
2. `longmode` 🧬 进入 64 位长模式（四级页表初建、CR4.PAE、EFER.LME、分页开关）
3. `gdt` 🧱 64 位 GDT 与段（long mode 段描述符、TSS）
4. `idt` ⚡ 中断系统（64 位 IDT 门、IRQ、PIC/APIC）
5. `memory` 🧠 内存管理（E820 多堆、四级分页 PML4、按需映射）
6. `graphics` 🖼️ 图形子系统（UEFI framebuffer 画像素、字体渲染、图形终端）— **64 位独有亮点**
7. `disk` 💽 磁盘与 GPT 分区（GPT 解析、多分区挂载、磁盘流）
8. `fs` 💾 文件系统（VFS、FAT16、多分区路径）
9. `task` ⚙️ 任务与进程（64 位现场 r8~r15、上下文切换、TSS）
10. `syscall` 📞 系统调用与用户态（int 0x80 在 64 位、isr80h 分类命令）
11. `userland` 🧩 ELF64 加载 + stdlib + shell
12. `extras` 🛠️ lib/vector、窗口系统、字符串等收尾

每模块约 6~12 个知识点，全项目目标约 90~130 个知识点（参照 32 位 137 个）。

## 五、要产出的文件（与 32 位版同构）

**地基（本次已就位 ✅）**：utils.js / style.css / simulators-common.js / app.js / check.py（从 32 位版复制，数据驱动、无需改）；codes/ 目录已建。

**待新会话产出**：
- `data.js` ⭐ —— 契约核心。含 `KNOWLEDGE_DATA`（12 模块知识点，每个含 num/name/level/concept/scenario/simulate/srcFile/srcLines/prereq/prereqSims）+ `PREREQUISITE_DATA`（前置概念分类，每项含 id/name/desc/sim）+ 尾部 `if (typeof module!=='undefined') module.exports={KNOWLEDGE_DATA,PREREQUISITE_DATA};`。**必须先精读源码再定稿**，srcLines 填真实物理行号。
- `index.html` —— 12 模块标签 + 全部脚本加载顺序（参照 32 位版，把 boot 等替换为 64 位模块 key；含 buildlab modal + 按钮）。
- `simulators-1-*.js ~ simulators-12-*.js`（每模块一个，函数名 = data.js 的 simulate 字段）
- `codes/code-1-*.js ~ code-12-*.js`（每模块一个，key = data.js 知识点 key，code 摘自真实 64 位源码）
- `minisim.js` —— 前置小模拟（约 40~50 个，覆盖 data.js 所有 prereqSims 引用的 sim；含 PREREQ_SIM_LABELS 表 + window 导出）
- `knowledgemap.js` —— 知识图谱 6 tab（story/overview/journey/layers/decision/practice）+ glossary 词典（覆盖 story/overview/journey 中所有 tech/arch-node/seq-tag 标签，100%）
- `buildlab.js` + `codes/code-buildlab.js` + `_buildlab_check.js` —— 建造工坊（64 位 10 阶段流水线：引导→long mode→GDT→中断→内存→图形→GPT磁盘→文件系统→任务→系统调用通电；参照 32 位版 buildlab.js 结构，**自绑定不改 app.js**）

## 六、多智能体分派建议（控制单会话上下文）

**第 0 波（主控亲自做，建契约）**：精读 64 位源码各子系统 → 定稿 `data.js`（12 模块全部知识点 + PREREQUISITE_DATA）→ 写 `index.html`。data.js 是所有子智能体的契约，必须先于一切。

**第 1 波（并行 3~4 个子智能体，每个负责 3~4 个模块的 simulators + codes）**：
- 子A：模块 1-3（boot / longmode / gdt）的 simulators-N + codes/code-N
- 子B：模块 4-6（idt / memory / graphics）
- 子C：模块 7-9（disk / fs / task）
- 子D：模块 10-12（syscall / userland / extras）
每个子智能体读 `_IMPL_GUIDE.md` + 自己模块的真实源码，产出两类文件，自检 `node --check`。

**第 2 波（并行 2 个，互不冲突）**：
- 子E：minisim.js（按 data.js 的 PREREQUISITE_DATA 实现全部前置小模拟 + 标签表 + 导出）
- 子F：knowledgemap.js（6 tab + glossary 全覆盖）

**第 3 波（1 个或主控）**：buildlab.js + codes/code-buildlab.js + _buildlab_check.js（参照 32 位版移植，主题改 64 位 10 阶段）

**第 4 波（主控验收）**：`python check.py "项目根"` 9 项全过；`node _buildlab_check.js` 通过；浏览器实测。

⚠️ 关键约束：**禁止 2 个子智能体并行写同一文件**；data.js 必须最先定稿；各子智能体只碰自己分到的 simulators-N + code-N。

## 七、硬性约束（务必遵守）

- 不改地基文件：utils.js / style.css / simulators-common.js / app.js / check.py（数据驱动，已就位）。
- 模拟器函数：签名 `function(mod)`，≥4 条 explain（含 success 收尾），≥3 步 `State.setTimeout`（**禁止裸 setTimeout**，minisim 内部豁免），每步配 `codeHL(行号)`，结尾 `State.setRunning(mod,false)`，DOM 访问用 `if($('id'))` 防御，文件尾 `if(typeof window!=='undefined') window.Simulators=Simulators;`。
- codeHL 行号必须 ≤ 该知识点 code 字符串实际行数（不越界）；code 内容摘自真实 64 位源码，**严禁编造**。
- 所有文件尾部加 window 导出。
- check.py 9 项硬校验（见下）。

## 八、check.py 9 项校验（与 32 位版同一脚本）

1. data.js 的 simulate ↔ Simulators.xxx 一一对应
2. 无重复函数定义
3. minisim：data.js 的 sim ↔ MiniSimulators.xxx 覆盖
4. knowledgemap：story/overview/journey 的 tech/arch-node/seq-tag 标签 100% 在 glossary 有词条
5. 裸 setTimeout 检查（minisim.js 豁免）
6. 模拟函数质量（有 setRunning(x,false) + 动画标记 + ≥2 explain）
7. index.html 模块标签 ↔ data.js KNOWLEDGE 模块一致
8. 必需文件存在：index.html/style.css/utils.js/app.js/data.js/minisim.js/knowledgemap.js + simulators-*.js
9. 前置知识 prereq/prereqSims 字段完整 + prereqSims 引用的 sim 均在 minisim 实现

## 九、快速校验命令

```powershell
# minisim 覆盖率
$d='h:\全栈\短线程内核32位\PeachOS64内核透视模拟器'; $mini=Get-Content "$d\minisim.js" -Raw -Encoding UTF8; $def=[regex]::Matches($mini,'MiniSimulators\.(\w+)\s*=\s*function')|%{$_.Groups[1].Value}|?{-not $_.StartsWith('_')}|Select -Unique; $data=Get-Content "$d\data.js" -Raw -Encoding UTF8; $sims=[regex]::Matches($data,'sim: "(\w+)"')|%{$_.Groups[1].Value}|Select -Unique; $miss=$sims|?{$def -notcontains $_}; "minisim: $($def.Count)/$($sims.Count) | 缺: $(if($miss){$miss -join ','}else{'无'})"

# 全量校验（9 项全过 = 退出码 0）
python check.py "h:\全栈\短线程内核32位\PeachOS64内核透视模拟器"

# 建造工坊验收
node _buildlab_check.js
```
