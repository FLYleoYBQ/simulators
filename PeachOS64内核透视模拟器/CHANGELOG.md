# 更新日志 · PeachOS 64 位内核透视模拟器

本文件记录《手搓 OS 内核源码透视模拟器》（PeachOS 64 位 / Part 2）的重要变更。

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)，版本遵循语义化版本。

## [1.0.0] - 2026-06-01

首个完整版本。基于 `_simulator-template` 框架，透视对象为真实 64 位源码
`64位源码/PeachOS64BitCourse/PeachOS64Bit`，与 32 位版（Part 1）同构但全面体现 64 位新架构。

### 新增

- **数据契约 `data.js`**：12 个模块、98 个知识点，每个知识点含 num/name/level/concept/scenario/simulate/srcFile/srcLines/prereq/prereqSims 字段；`PREREQUISITE_DATA` 收录 48 个前置概念，按 7 大类组织。
- **页面入口 `index.html`**：12 模块标签与 `KNOWLEDGE_DATA` 键一一对应，按依赖顺序加载全部脚本（含建造工坊与 12 组 codes）。
- **模拟器 `simulators-1~12-*.js`**：98 个模拟函数，逐步动画 + `codeHL` 联动真实源码行高亮。
- **源码透视 `codes/code-1~12-*.js`**：98 个知识点的真实 64 位源码片段，标注物理行号，面板顶部显示「📂 路径 · 第 N-M 行」。
- **前置小模拟 `minisim.js`**：48 个概念小模拟，覆盖 data.js 全部 `prereqSims` 引用，含 `PREREQ_SIM_LABELS` 标签表。
- **知识图谱 `knowledgemap.js`**：6 个标签页（故事串讲 / 整体架构 / 学习路线 / 对照表 / 选型决策 / 实战清单）+ 78 条术语词典。
- **建造工坊 `buildlab.js` + `codes/code-buildlab.js` + `_buildlab_check.js`**：10 阶段流水线，从上电引导到系统调用通电逐步组装一台 64 位内核机器；零侵入自绑定，不改 app.js。

### 模块构成（12 个）

1. 🥾 引导与 long mode 之路（boot）
2. 🧬 进入 64 位长模式（longmode）
3. 🧱 64 位 GDT 与段（gdt）
4. ⚡ 中断系统 IDT / IRQ（idt）
5. 🧠 内存管理 · E820 多堆 · 四级分页（memory）
6. 🖼️ 图形子系统 · framebuffer（graphics）
7. 💽 磁盘与 GPT 分区（disk）
8. 💾 文件系统 · VFS · FAT16（fs）
9. ⚙️ 任务与进程（task）
10. 📞 系统调用与用户态（syscall）
11. 🧩 ELF64 加载与用户程序（userland）
12. 🛠️ 容器 · 键盘 · 收尾（extras）

### 64 位特色（区别于 32 位 Part 1）

- 运行模式：实模式 → 保护模式 → **long mode**（64 位）。
- 分页：**四级页表 PML4 → PDPT → PD → PT**，48 位虚址、CR4.PAE / EFER.LME / CR0.PG。
- 内存探测：**E820**（int 0x15 / EAX=0xE820）+ 多堆管理。
- 图形：**UEFI framebuffer 像素绘制**（取代 0xB8000 文本显存）+ 位图字体 + 图形终端。
- 磁盘：**GPT 多分区**（取代单盘 MBR），每分区挂为虚拟盘。
- 中断：64 位 IDT（每项 16 字节）+ 独立 `irq.c`。
- 寄存器：rax/r8~r15，**System V AMD64** 调用约定（寄存器传参）。
- 容器：新增 `lib/vector` 动态数组。

### 验证

- `python check.py` 9 项硬校验全部通过（data↔simulators 98/98、minisim 48/48、知识图谱关键词 79/79、模块标签 12/12、前置字段 98/98，无重复定义 / 无裸 setTimeout / 模拟质量达标）。
- `node _buildlab_check.js` 通过（10 阶段动画 codeHL 无越界、上一/下一阶段与时间轴节点交互正常）。
- 全部 33 个 JS 文件 `node --check` 零语法错误。

### 约束

- 未改动地基文件：`utils.js` / `style.css` / `simulators-common.js` / `app.js` / `check.py`。
- 所有源码片段摘自真实 64 位源码，未编造；`codeHL` 行号不越界。

### 待办

- 浏览器端像素级动画表现需人工实测确认。
