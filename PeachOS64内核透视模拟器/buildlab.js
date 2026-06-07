/**
 * 🏗️ 建造工坊 (BuildLab) —— 全屏「亲手从零搓出一套 64 位 OS 内核」连贯流水线动画
 *
 * 定位：用十阶段连贯流水线，演示 PeachOS 64 位内核从「上电引导」到「系统调用通电跑起来」的
 *       完整开发流程。中央是一台「逐步被组装的内核机器」（主视觉），每进入一个阶段就
 *       给机器装上对应子系统并点亮，已装部件保持点亮（体现逐步建造成型）；右侧代码面板
 *       复用项目统一的 codeHL 机制逐行高亮联动真实 64 位源码。
 *
 * 关键约束（与项目其它模块一致）：
 *   - 复用全局 codeHL / codeHLClear（来自 simulators-common.js），不自实现高亮。
 *   - 动画一律走 Utils.State.setTimeout（禁止裸 setTimeout），用 Utils.State 管理运行态。
 *   - 代码面板渲染成项目统一结构：.code-body > .code-line#cl-N > .ln + .lc。
 *   - 所有 DOM 访问防御（if (el) {...}），以适配 mock DOM 验收。
 *   - 配色用 CSS 变量：--blue 当前 / --yellow 警告 / --purple 关键 / --green 完成 /
 *     --red 拦截 / --text-dim、--border 常态。
 *   - 不改框架文件（app.js / index.html 由外部接入，本文件自绑定打开按钮，零侵入）。
 *
 * 对外接口：window.BuildLab、window.openBuildLab。
 */
(function () {
    'use strict';

    /* ───────────────────────── 颜色常量 ───────────────────────── */
    var COLOR = {
        blue:   'var(--blue)',
        yellow: 'var(--yellow)',
        purple: 'var(--purple)',
        green:  'var(--green)',
        red:    'var(--red)',
        pink:   'var(--pink)',
        dim:    'var(--text-dim)',
        muted:  'var(--text-muted)',
        border: 'var(--border)',
        text:   'var(--text)'
    };

    /* ───────────────────────── 阶段元数据（顺序与 key 已冻结） ───────────────────────── */
    var STAGES = [
        { key: 'boot',      title: '① 引导扇区',     part: '上电 · 0x7C00 · E820 → 0xAA55',  icon: '🥾', partKey: 'boot',      color: COLOR.red },
        { key: 'longmode',  title: '② 进入长模式',   part: '四级页表 · CR3 · retfq 刷 CS',    icon: '🧬', partKey: 'longmode',  color: COLOR.yellow },
        { key: 'gdt',       title: '③ 64位GDT与TSS', part: 'L 位码段 · 用户段 · TSS 双表项',  icon: '🧱', partKey: 'gdt',       color: COLOR.blue },
        { key: 'interrupt', title: '④ 中断系统',     part: '16字节门 · 512项 · 0x80 · lidt',  icon: '⚡', partKey: 'interrupt', color: COLOR.purple },
        { key: 'memory',    title: '⑤ 内存管理',     part: 'E820 多堆 · 四级分页',            icon: '🧠', partKey: 'memory',    color: COLOR.blue },
        { key: 'graphics',  title: '⑥ 图形子系统',   part: '映射 framebuffer · 画像素 · 字体', icon: '🖼️', partKey: 'graphics',  color: COLOR.pink },
        { key: 'disk',      title: '⑦ GPT磁盘',      part: '读 GPT 头 · 挂载分区为虚拟盘',    icon: '💽', partKey: 'disk',      color: COLOR.yellow },
        { key: 'fs',        title: '⑧ 文件系统',     part: 'fopen → VFS → FAT16 簇链 → fd',   icon: '💾', partKey: 'fs',        color: COLOR.green },
        { key: 'task',      title: '⑨ 任务进程',     part: '保存64位现场 · 切CR3 · iretq',    icon: '⚙️', partKey: 'task',      color: COLOR.blue },
        { key: 'syscall',   title: '⑩ 系统调用通电', part: 'int 0x80 陷入 · kernel_main 组装', icon: '📞', partKey: null,        color: COLOR.green }
    ];

    // 各阶段代码片段总行数（codeHL 行号严格 ≤ 此值，1-based；与 codes/code-buildlab.js 实测一致）
    var LINES = {
        boot: 31, longmode: 31, gdt: 27, interrupt: 31, memory: 40,
        graphics: 27, disk: 40, fs: 32, task: 39, syscall: 32
    };

    // 中央机器的九个核心子系统（按建造顺序，syscall 阶段把它们全部通电）
    var CORE_PARTS = [
        { pk: 'boot',      icon: '🥾', label: '引导' },
        { pk: 'longmode',  icon: '🧬', label: '长模式' },
        { pk: 'gdt',       icon: '🧱', label: 'GDT/TSS' },
        { pk: 'interrupt', icon: '⚡', label: '中断' },
        { pk: 'memory',    icon: '🧠', label: '内存' },
        { pk: 'graphics',  icon: '🖼️', label: '图形' },
        { pk: 'disk',      icon: '💽', label: 'GPT磁盘' },
        { pk: 'fs',        icon: '💾', label: '文件系统' },
        { pk: 'task',      icon: '⚙️', label: '任务' }
    ];

    /* ───────────────────────── 模块内部状态 ───────────────────────── */
    var state = {
        current: 'boot',
        playing: false,
        installed: {}
    };

    /* ───────────────────────── 基础工具（全部防御式） ───────────────────────── */
    function byId(id) {
        return (typeof document !== 'undefined') ? document.getElementById(id) : null;
    }
    function U() {
        return (typeof window !== 'undefined') ? window.Utils : null;
    }
    function stageOf(key) {
        for (var i = 0; i < STAGES.length; i++) { if (STAGES[i].key === key) return STAGES[i]; }
        return null;
    }
    function indexOf(key) {
        for (var i = 0; i < STAGES.length; i++) { if (STAGES[i].key === key) return i; }
        return -1;
    }
    function escapeHtml(s) {
        return String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    // 定时器：必须走 Utils.State.setTimeout（禁止裸 setTimeout）
    function later(fn, ms) {
        var u = U();
        if (u && u.State && u.State.setTimeout) return u.State.setTimeout(fn, ms);
        return null;
    }
    function clearTimers() {
        var u = U();
        if (u && u.State && u.State.clearAll) u.State.clearAll();
    }
    function setRunning(v) {
        var u = U();
        if (u && u.State && u.State.setRunning) u.State.setRunning('buildlab', v);
    }

    // 代码联动高亮（复用全局 codeHL / codeHLClear）
    function hl(lines) {
        if (typeof window !== 'undefined' && typeof window.codeHL === 'function') window.codeHL(lines);
    }
    function hlClear() {
        if (typeof window !== 'undefined' && typeof window.codeHLClear === 'function') window.codeHLClear();
    }

    // 阶段说明：同时写入本视图 #bl-explain 与项目说明区（Utils.explain）
    function say(text, type) {
        var box = byId('bl-explain');
        if (box && typeof document !== 'undefined') {
            var item = document.createElement('div');
            item.className = 'bl-exp-item ' + (type || 'info');
            item.style.cssText = 'padding:4px 8px;margin:3px 0;border-left:3px solid ' +
                expColor(type) + ';font-size:12px;line-height:1.5;color:var(--text);' +
                'background:rgba(255,255,255,0.02);border-radius:0 4px 4px 0';
            item.textContent = text;
            box.appendChild(item);
            box.scrollTop = box.scrollHeight;
        }
        var u = U();
        if (u && u.explain) u.explain(text, type || 'info');
    }
    function expColor(type) {
        if (type === 'success') return COLOR.green;
        if (type === 'warn') return COLOR.yellow;
        if (type === 'danger') return COLOR.red;
        return COLOR.blue;
    }
    function clearExplain() {
        var box = byId('bl-explain');
        if (box) box.innerHTML = '';
    }

    // 给元素批量设置内联样式（防御式）
    function css(id, obj) {
        var e = byId(id);
        if (!e) return;
        for (var k in obj) { if (Object.prototype.hasOwnProperty.call(obj, k)) e.style[k] = obj[k]; }
    }
    function activate(id, color) {
        css(id, { opacity: '1', borderColor: color, color: COLOR.text, boxShadow: '0 0 12px ' + color });
    }
    function complete(id) {
        css(id, { opacity: '1', borderColor: COLOR.green, color: COLOR.text, boxShadow: '0 0 10px ' + COLOR.green });
    }
    function blockEl(id) {
        css(id, { opacity: '1', borderColor: COLOR.red, color: COLOR.text, boxShadow: '0 0 12px ' + COLOR.red });
    }

    /* ═══════════════════════════════════════════════════════════════════
     *  HTML 构建：骨架 / 时间轴 / 中央机器 / 阶段工作区 / 代码面板
     * ═══════════════════════════════════════════════════════════════════ */

    function timelineHTML(activeKey) {
        var nodes = STAGES.map(function (s) {
            var on = s.key === activeKey;
            var done = !!state.installed[s.key];
            var bc = on ? COLOR.blue : (done ? COLOR.green : COLOR.border);
            var col = on ? COLOR.blue : (done ? COLOR.green : COLOR.dim);
            var bg = on ? 'rgba(0,229,255,0.10)' : 'transparent';
            return '<button class="bl-tl-node" data-stage="' + s.key + '" ' +
                'style="flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;' +
                'min-width:92px;padding:6px 8px;border:1px solid ' + bc + ';border-radius:8px;' +
                'background:' + bg + ';color:' + col + ';cursor:pointer;font-size:11px;transition:all .25s">' +
                '<span style="font-size:16px">' + s.icon + '</span>' +
                '<span style="white-space:nowrap;font-weight:bold">' + escapeHtml(s.title) + '</span>' +
                '</button>';
        }).join('<span style="flex:0 0 auto;color:var(--text-muted);align-self:center">→</span>');
        return '<div id="bl-timeline" style="display:flex;align-items:stretch;gap:4px;overflow-x:auto;' +
            'padding:8px;background:rgba(0,0,0,0.25);border:1px solid var(--border);border-radius:10px">' +
            nodes + '</div>';
    }

    function chassisHTML(currentKey) {
        var st = stageOf(currentKey);
        var curPart = st ? st.partKey : null;
        var badges = CORE_PARTS.map(function (p) {
            var lit = !!state.installed[p.pk];
            var working = (curPart === p.pk) && !lit;
            var bc = lit ? COLOR.green : (working ? COLOR.blue : COLOR.border);
            var op = lit ? '1' : (working ? '0.75' : '0.35');
            var col = lit ? COLOR.text : (working ? COLOR.blue : COLOR.muted);
            var glow = lit ? '0 0 10px ' + COLOR.green : 'none';
            var dash = working ? 'dashed' : 'solid';
            return '<div id="bl-part-' + p.pk + '" style="flex:1 1 0;min-width:66px;text-align:center;' +
                'padding:8px 4px;border:1.5px ' + dash + ' ' + bc + ';border-radius:10px;opacity:' + op + ';' +
                'color:' + col + ';box-shadow:' + glow + ';transition:all .45s;background:rgba(0,0,0,0.2)">' +
                '<div style="font-size:20px;line-height:1">' + p.icon + '</div>' +
                '<div style="font-size:10px;margin-top:4px;font-weight:bold">' + p.label + '</div>' +
                '<div id="bl-part-' + p.pk + '-tag" style="font-size:9px;margin-top:2px;color:' +
                (lit ? COLOR.green : COLOR.muted) + '">' + (lit ? '已装 ✓' : (working ? '安装中…' : '未装')) + '</div>' +
                '</div>';
        }).join('');
        return '<div id="bl-machine" style="border:1px solid var(--border);border-radius:12px;padding:12px;' +
            'background:linear-gradient(180deg,rgba(168,85,247,0.05),rgba(0,0,0,0.25))">' +
            '<div style="font-size:12px;color:var(--purple);font-weight:bold;text-align:center;margin-bottom:8px">' +
            '🏗️ PeachOS 64 位内核机器 · 逐步建造成型</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:nowrap">' + badges + '</div>' +
            '</div>';
    }

    function workspaceHTML(key) {
        var head = function (txt, color) {
            return '<div style="font-size:12px;font-weight:bold;color:' + (color || COLOR.blue) +
                ';text-align:center;margin-bottom:10px">' + txt + '</div>';
        };
        var boxStyle = function (id) {
            return 'id="' + id + '" style="opacity:0.4;transition:all .4s;border:1px solid var(--border);' +
                'border-radius:8px;padding:8px 10px;font-size:11px;color:var(--text-muted);text-align:center"';
        };
        var arrow = '<span style="color:var(--text-muted)">→</span>';
        var inner = '';

        if (key === 'boot') {
            inner = head('🥾 ① 引导扇区 · 上电 → 0x7C00 → E820 探测 → 校验 0xAA55', COLOR.red) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-boot0') + '>上电<br>BIOS 自检</div>' + arrow +
                '<div ' + boxStyle('bl-boot1') + '>读首扇区<br>到 0x7C00</div>' + arrow +
                '<div ' + boxStyle('bl-boot2') + '>开 A20<br>初始化段</div>' + arrow +
                '<div ' + boxStyle('bl-boot3') + '>E820<br>探测内存</div>' + arrow +
                '<div ' + boxStyle('bl-boot4') + '>校验<br>0xAA55</div>' +
                '</div>' +
                '<div id="bl-boot-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;font-size:11px;color:var(--text-muted)">引导程序接力，准备从实模式切到长模式</div>';
        } else if (key === 'longmode') {
            inner = head('🧬 ② 进入长模式 · 四级页表 → CR3 → lgdt → retfq 刷 CS → kernel_main', COLOR.yellow) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-lm0') + '>建四级页表<br>PML4/PDPT/PD</div>' + arrow +
                '<div ' + boxStyle('bl-lm1') + '>mov cr3<br>装页表根</div>' + arrow +
                '<div ' + boxStyle('bl-lm2') + '>lgdt<br>加载64位GDT</div>' + arrow +
                '<div ' + boxStyle('bl-lm3') + '>retfq<br>刷 CS=0x18</div>' + arrow +
                '<div ' + boxStyle('bl-lm4') + '>jmp<br>kernel_main</div>' +
                '</div>' +
                '<div id="bl-lm-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;font-size:11px;color:var(--text-muted)">CPU 正式进入 64 位长模式，跳入 C 内核</div>';
        } else if (key === 'gdt') {
            inner = head('🧱 ③ 64位GDT与TSS · 64位码段(L位)/用户段/TSS 双表项', COLOR.blue) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-gdt0') + '>gdt_set<br>填段描述符</div>' + arrow +
                '<div ' + boxStyle('bl-gdt1') + '>64位码段<br>L 位=1</div>' + arrow +
                '<div ' + boxStyle('bl-gdt2') + '>用户段<br>DPL=3</div>' + arrow +
                '<div ' + boxStyle('bl-gdt3') + '>gdt_set_tss<br>64位基址</div>' + arrow +
                '<div ' + boxStyle('bl-gdt4') + '>TSS 双表项<br>tss_load</div>' +
                '</div>' +
                '<div id="bl-gdt-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;font-size:11px;color:var(--text-muted)">特权级切换时 CPU 能从 TSS 找到内核栈</div>';
        } else if (key === 'interrupt') {
            inner = head('⚡ ④ 中断系统 · 填 16 字节门 + idt_init 512 项 + 0x80 + 时钟 + lidt', COLOR.purple) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-int0') + '>idt_set<br>16字节门</div>' + arrow +
                '<div ' + boxStyle('bl-int1') + '>填满<br>512 项</div>' + arrow +
                '<div ' + boxStyle('bl-int2') + '>0x80<br>系统调用门</div>' + arrow +
                '<div ' + boxStyle('bl-int3') + '>0x20<br>时钟调度</div>' + arrow +
                '<div ' + boxStyle('bl-int4') + '>lidt<br>加载 IDT</div>' +
                '</div>' +
                '<div id="bl-int-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;font-size:11px;color:var(--text-muted)">中断可用：硬件 IRQ、异常、系统调用各就各位</div>';
        } else if (key === 'memory') {
            inner = head('🧠 ⑤ 内存管理 · E820 多堆 + 四级分页 PML4→PDPT→PD→PT', COLOR.blue) +
                '<div style="text-align:center;margin-bottom:10px">' +
                '<div style="font-size:11px;color:var(--purple);margin-bottom:6px">四级页表逐级解析虚拟地址</div>' +
                '<div style="display:flex;gap:4px;justify-content:center;align-items:center;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-mem-pml4') + '>PML4<br>va&gt;&gt;39</div>' + arrow +
                '<div ' + boxStyle('bl-mem-pdpt') + '>PDPT<br>va&gt;&gt;30</div>' + arrow +
                '<div ' + boxStyle('bl-mem-pd') + '>PD<br>va&gt;&gt;21</div>' + arrow +
                '<div ' + boxStyle('bl-mem-pt') + '>PT<br>va&gt;&gt;12</div>' + arrow +
                '<div ' + boxStyle('bl-mem-page') + '>物理页<br>4KB</div>' +
                '</div></div>' +
                '<div id="bl-mem-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:6px;font-size:11px;color:var(--text-muted)">E820 把可用内存段建成多堆，分页给每进程独立 48 位地址空间</div>';
        } else if (key === 'graphics') {
            inner = head('🖼️ ⑥ 图形子系统 · 映射 framebuffer + 画像素 + 字体', COLOR.pink) +
                '<div style="max-width:460px;margin:0 auto">' +
                '<div id="bl-fb" style="font-family:var(--mono);font-size:18px;letter-spacing:3px;text-align:center;background:#000;border:1px solid var(--border);border-radius:6px;padding:12px;min-height:26px"></div>' +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:10px">' +
                '<div ' + boxStyle('bl-gfx0') + '>登记<br>framebuffer</div>' + arrow +
                '<div ' + boxStyle('bl-gfx1') + '>paging_map_to<br>映射显存</div>' + arrow +
                '<div ' + boxStyle('bl-gfx2') + '>draw_pixel<br>逐像素绘制</div>' + arrow +
                '<div ' + boxStyle('bl-gfx3') + '>字体/重绘<br>redraw_all</div>' +
                '</div></div>';
        } else if (key === 'disk') {
            inner = head('💽 ⑦ GPT磁盘 · 读 GPT 头校验签名 + 挂载分区为虚拟盘', COLOR.yellow) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-disk0') + '>读 LBA1<br>GPT 头</div>' + arrow +
                '<div ' + boxStyle('bl-disk1') + '>校验签名<br>EFI PART</div>' + arrow +
                '<div ' + boxStyle('bl-disk2') + '>遍历<br>分区数组</div>' + arrow +
                '<div ' + boxStyle('bl-disk3') + '>跳过<br>空 GUID</div>' + arrow +
                '<div ' + boxStyle('bl-disk4') + '>disk_create<br>挂虚拟盘</div>' +
                '</div>' +
                '<div id="bl-disk-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;font-size:11px;color:var(--text-muted)">每个 GPT 分区成为一块可读写的虚拟盘</div>';
        } else if (key === 'fs') {
            inner = head('💾 ⑧ 文件系统 · fopen 经 VFS 分派到 FAT16 驱动', COLOR.green) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-fs0') + '>fopen<br>@:/blank.elf</div>' + arrow +
                '<div ' + boxStyle('bl-fs1') + '>路径解析<br>驱动号+段链</div>' + arrow +
                '<div ' + boxStyle('bl-fs2') + '>VFS resolve<br>挑文件系统</div>' + arrow +
                '<div ' + boxStyle('bl-fs3') + '>FAT16 open<br>读簇链</div>' + arrow +
                '<div ' + boxStyle('bl-fs4') + '>返回 fd<br>文件描述符</div>' +
                '</div>';
        } else if (key === 'task') {
            inner = head('⚙️ ⑨ 任务进程 · 保存64位现场 → 切CR3 → iretq 降 Ring3', COLOR.blue) +
                '<div style="display:flex;align-items:center;justify-content:space-around;font-family:var(--mono);font-size:12px;margin-bottom:10px">' +
                '<span id="bl-task-cur" style="color:var(--blue)">任务 A 运行中</span>' + arrow +
                '<span id="bl-task-next" style="color:var(--text-muted)">任务 B 就绪</span>' +
                '</div>' +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-tk0') + '>保存现场<br>r8~r15/rax</div>' + arrow +
                '<div ' + boxStyle('bl-tk1') + '>切 CR3<br>换四级页表</div>' + arrow +
                '<div ' + boxStyle('bl-tk2') + '>task_return<br>恢复现场</div>' + arrow +
                '<div ' + boxStyle('bl-tk3') + '>iretq<br>降 Ring3</div>' +
                '</div>';
        } else if (key === 'syscall') {
            inner = head('📞 ⑩ 系统调用通电 · int 0x80 陷入 + kernel_main 组装全部子系统', COLOR.green) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;margin-bottom:10px">' +
                '<div id="bl-sys-ring3" style="opacity:0.5;transition:all .4s;border:1px solid var(--yellow);border-radius:8px;padding:8px;font-size:11px;color:var(--yellow);text-align:center">Ring3 用户态<br>int 0x80</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-sys0') + '>kernel_page<br>切内核空间</div>' + arrow +
                '<div ' + boxStyle('bl-sys1') + '>存用户现场<br>save_state</div>' + arrow +
                '<div ' + boxStyle('bl-sys2') + '>按号分发<br>command_func</div>' +
                '</div>' +
                '<div style="display:flex;align-items:center;justify-content:center;gap:3px;flex-wrap:wrap;font-size:10px">' +
                '<div id="bl-mt-seg0" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">堆+分页</div>' +
                '<span id="bl-mt-arr0" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-mt-seg1" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">图形+IDT</div>' +
                '<span id="bl-mt-arr1" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-mt-seg2" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">FS+GPT磁盘</div>' +
                '<span id="bl-mt-arr2" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-mt-seg3" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">TSS+系统调用</div>' +
                '<span id="bl-mt-arr3" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-mt-seg4" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">加载进程</div>' +
                '<span id="bl-mt-arr4" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-mt-seg5" style="opacity:0.45;transition:all .4s;border:1px solid var(--green);border-radius:6px;padding:6px 8px;color:var(--text-muted)">⚡ 通电跑起</div>' +
                '</div>' +
                '<div id="bl-mt-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;font-size:11px;color:var(--text-muted)">时钟中断驱动调度：一台真正能跑的 64 位内核诞生 🎉</div>';
        }

        return '<div id="bl-work" style="margin-top:14px;border:1px solid var(--border);border-radius:12px;' +
            'padding:14px;background:rgba(0,0,0,0.2);min-height:150px">' + inner + '</div>';
    }

    function stageHTML(key) {
        return chassisHTML(key) + workspaceHTML(key);
    }

    // 代码面板 .code-body（逐行 .code-line#cl-N），复用 codeHL 机制
    function codeBodyHTML(key) {
        var total = LINES[key] || 1;
        var raw = '', lang = 'C', srcFile = '', srcLines = null;
        var data = (typeof window !== 'undefined' && window.CODE_DATA_BUILDLAB) ? window.CODE_DATA_BUILDLAB[key] : null;
        if (data && typeof data === 'object') {
            raw = data.code || '';
            lang = data.lang || lang;
            srcFile = data.srcFile || '';
            srcLines = data.srcLines || null;
        } else if (typeof data === 'string') {
            raw = data;
        }

        var lines;
        if (raw && raw.length) {
            lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
        } else {
            lines = [];
            for (var i = 1; i <= total; i++) {
                lines.push('// ' + key + ' · 代码第 ' + i + ' 行（接入 window.CODE_DATA_BUILDLAB 后显示真实源码）');
            }
        }
        var body = lines.map(function (line, idx) {
            var n = idx + 1;
            var lc = escapeHtml(line);
            if (lc === '') lc = '&nbsp;';
            return '<div class="code-line" id="cl-' + n + '"><span class="ln">' + n +
                '</span><span class="lc">' + lc + '</span></div>';
        }).join('');
        var st = stageOf(key);
        var title = st ? (st.icon + ' ' + st.title) : key;
        var locator = srcFile ?
            '<div style="font-size:10px;color:var(--text-dim);padding:4px 10px;border-bottom:1px solid var(--border)">📂 ' +
            escapeHtml(srcFile) + (srcLines ? ' · 第 ' + srcLines[0] + '-' + srcLines[1] + ' 行' : '') + '</div>' : '';
        return '<div class="code-head" style="display:flex;justify-content:space-between;align-items:center;' +
            'padding:6px 10px;border-bottom:1px solid var(--border)">' +
            '<span class="code-title" style="font-size:12px;color:var(--text)">📄 建造代码 · ' + escapeHtml(title) +
            ' <small style="color:var(--text-dim)">' + escapeHtml(lang) + '</small></span></div>' + locator +
            '<div class="code-body" id="bl-code-body" style="max-height:460px;overflow:auto;padding:6px 0">' + body + '</div>';
    }

    /* ═══════════════════════════════════════════════════════════════════
     *  对外渲染：renderShell / render
     * ═══════════════════════════════════════════════════════════════════ */

    function renderShell() {
        return '' +
            '<div id="bl-root" style="display:flex;flex-direction:column;gap:12px;width:100%;color:var(--text)">' +
                timelineHTML(state.current) +
                '<div style="display:grid;grid-template-columns:1.3fr 1fr;gap:12px;align-items:start">' +
                    '<div id="bl-stage" style="min-height:330px;border:1px solid var(--border);border-radius:12px;' +
                        'padding:12px;background:rgba(0,0,0,0.15)">' + stageHTML(state.current) + '</div>' +
                    '<div id="bl-code" style="border:1px solid var(--border);border-radius:12px;overflow:hidden;' +
                        'background:rgba(0,0,0,0.25)">' + codeBodyHTML(state.current) + '</div>' +
                '</div>' +
                '<div id="bl-explain" style="max-height:140px;overflow:auto;border:1px solid var(--border);' +
                    'border-radius:10px;padding:8px 10px;background:rgba(0,0,0,0.2)"></div>' +
                '<div id="bl-controls" style="display:flex;gap:8px;align-items:center;justify-content:center;' +
                    'padding:8px;border:1px solid var(--border);border-radius:10px;background:rgba(0,0,0,0.2)">' +
                    '<button id="bl-prev" class="btn">⏮ 上一阶段</button>' +
                    '<button id="bl-play" class="btn primary">▶ 自动连播</button>' +
                    '<button id="bl-next" class="btn">下一阶段 ⏭</button>' +
                    '<button id="bl-reset" class="btn">🔄 重置</button>' +
                '</div>' +
            '</div>';
    }

    function render(stageKey) {
        var key = stageOf(stageKey) ? stageKey : state.current;
        return '' +
            '<div id="bl-stage" style="min-height:330px;border:1px solid var(--border);border-radius:12px;' +
                'padding:12px;background:rgba(0,0,0,0.15)">' + stageHTML(key) + '</div>' +
            '<div id="bl-code" style="border:1px solid var(--border);border-radius:12px;overflow:hidden;' +
                'background:rgba(0,0,0,0.25)">' + codeBodyHTML(key) + '</div>';
    }

    function paintStage(key) {
        var stage = byId('bl-stage');
        if (stage) stage.innerHTML = stageHTML(key);
        var code = byId('bl-code');
        if (code) code.innerHTML = codeBodyHTML(key);
        refreshTimeline();
    }

    function refreshTimeline() {
        for (var i = 0; i < STAGES.length; i++) {
            var s = STAGES[i];
            var node = nodeBtn(s.key);
            if (!node) continue;
            var on = s.key === state.current;
            var done = !!state.installed[s.key];
            node.style.borderColor = on ? COLOR.blue : (done ? COLOR.green : COLOR.border);
            node.style.color = on ? COLOR.blue : (done ? COLOR.green : COLOR.dim);
            node.style.background = on ? 'rgba(0,229,255,0.10)' : 'transparent';
        }
    }
    function nodeBtn(key) {
        if (typeof document === 'undefined' || !document.querySelector) return null;
        return document.querySelector('.bl-tl-node[data-stage="' + key + '"]');
    }

    function markInstalled(pk) {
        if (!pk) return;
        state.installed[pk] = true;
        complete('bl-part-' + pk);
        css('bl-part-' + pk, { border: '1.5px solid ' + COLOR.green });
        var tag = byId('bl-part-' + pk + '-tag');
        if (tag) { tag.textContent = '已装 ✓'; tag.style.color = COLOR.green; }
    }

    /* ═══════════════════════════════════════════════════════════════════
     *  十阶段建造动画（每个 ≥4 步，配 codeHL，行号 ≤ LINES[key]）
     * ═══════════════════════════════════════════════════════════════════ */
    var PLAYERS = {
        boot: function (done) {
            say('===== 🥾 ① 引导扇区 · 给内核机器装上「引导」 =====', 'info');
            later(function () { say('① 上电，CPU 复位执行 BIOS，BIOS 把引导扇区装到 0x7C00', 'info'); hl([1, 4]); activate('bl-boot0', COLOR.red); }, 400);
            later(function () { say('② 远跳规整 CS:IP，关中断后初始化 ds/es/ss 段寄存器', 'info'); hl([6, 13]); activate('bl-boot1', COLOR.yellow); }, 1500);
            later(function () { say('③ 打开 A20 地址线，设好栈顶 0x7C00', 'warn'); hl([14, 18]); activate('bl-boot2', COLOR.blue); }, 2600);
            later(function () { say('④ 用 BIOS E820（int 0x15）逐段探测物理内存布局', 'info'); hl([21, 28]); activate('bl-boot3', COLOR.purple); }, 3700);
            later(function () {
                say('✓ 引导就位：校验结尾魔数 0xAA55 合法，准备升级到长模式', 'success');
                hl([29, 31]); activate('bl-boot4', COLOR.green);
                css('bl-boot-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                markInstalled('boot');
                if (done) done();
            }, 4900);
        },
        longmode: function (done) {
            say('===== 🧬 ② 进入长模式 · 给内核机器装上「长模式」 =====', 'info');
            later(function () { say('① 内核.asm 入口已是 [BITS 64]，准备进 64 位长模式', 'info'); hl([1, 7]); activate('bl-lm0', COLOR.yellow); }, 400);
            later(function () { say('② 把预建好的 PML4 四级页表物理地址写进 CR3', 'info'); hl([9, 11]); activate('bl-lm1', COLOR.blue); }, 1500);
            later(function () { say('③ lgdt 加载 64 位 GDT，刷新数据段与 RSP/RBP', 'info'); hl([13, 20]); activate('bl-lm2', COLOR.purple); }, 2600);
            later(function () { say('④ push 段选择子 0x18 + 标号后 retfq，把 CS 刷成 64 位码段', 'info'); hl([22, 25]); activate('bl-lm3', COLOR.pink); }, 3700);
            later(function () {
                say('✓ 长模式就位：重映射 PIC 后 jmp kernel_main 跳入 C 内核', 'success');
                hl([27, 31]); activate('bl-lm4', COLOR.green);
                css('bl-lm-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                markInstalled('longmode');
                if (done) done();
            }, 4900);
        },
        gdt: function (done) {
            say('===== 🧱 ③ 64位GDT与TSS · 给内核机器装上「GDT/TSS」 =====', 'info');
            later(function () { say('① gdt_set 填普通段描述符：基址限长拆进各字节', 'info'); hl([1, 11]); activate('bl-gdt0', COLOR.blue); }, 400);
            later(function () { say('② 64 位码段靠 high_flags 里的 L 位标记为长模式段', 'info'); hl([9, 11]); activate('bl-gdt1', COLOR.purple); }, 1500);
            later(function () { say('③ 另有用户码/数据段（DPL=3），供 Ring3 程序使用', 'info'); hl([12, 16]); activate('bl-gdt2', COLOR.yellow); }, 2600);
            later(function () { say('④ gdt_set_tss：64 位 TSS 基址扩到 64 位，占两个表项', 'info'); hl([17, 24]); activate('bl-gdt3', COLOR.pink); }, 3700);
            later(function () {
                say('✓ GDT/TSS 就位：type=0x89 标记可用 TSS，tss_load 加载', 'success');
                hl([25, 27]); activate('bl-gdt4', COLOR.green);
                css('bl-gdt-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                markInstalled('gdt');
                if (done) done();
            }, 4900);
        },
        interrupt: function (done) {
            say('===== ⚡ ④ 中断系统 · 给内核机器装上「中断」 =====', 'info');
            later(function () { say('① idt_set 填一个 64 位中断门（16 字节）：入口偏移拆成 3 段', 'info'); hl([2, 13]); activate('bl-int0', COLOR.blue); }, 400);
            later(function () { say('② idt_init 先用统一入口表填满全部 512 项', 'info'); hl([20, 27]); activate('bl-int1', COLOR.purple); }, 1500);
            later(function () { say('③ 把 0x80 设为系统调用软中断入口 isr80h_wrapper', 'info'); hl([28, 28]); activate('bl-int2', COLOR.pink); }, 2600);
            later(function () { say('④ 给时钟中断 0x20 注册 idt_clock 调度回调', 'info'); hl([15, 19]); activate('bl-int3', COLOR.yellow); }, 3700);
            later(function () {
                say('✓ 中断就位：lidt 加载 IDT，硬件中断/异常/系统调用各就各位', 'success');
                hl([29, 31]); activate('bl-int4', COLOR.green);
                css('bl-int-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                markInstalled('interrupt');
                if (done) done();
            }, 4900);
        },
        memory: function (done) {
            say('===== 🧠 ⑤ 内存管理 · 给内核机器装上「内存」 =====', 'info');
            later(function () { say('① E820 探测出的可用段建成多堆；分页从虚拟地址切出四级索引', 'info'); hl([1, 9]); activate('bl-mem-pml4', COLOR.blue); }, 400);
            later(function () { say('② PML4 项缺失就分配一张 PDPT，并标记 present/可写', 'info'); hl([10, 19]); activate('bl-mem-pdpt', COLOR.purple); }, 1500);
            later(function () { say('③ 继续逐级补建 PD 表', 'info'); hl([20, 30]); activate('bl-mem-pd', COLOR.yellow); }, 2600);
            later(function () { say('④ 再补建 PT 表，定位到最终页表项', 'info'); hl([31, 36]); activate('bl-mem-pt', COLOR.pink); }, 3700);
            later(function () {
                say('✓ 内存就位：PT 项落到物理页（>>12）+ present/RW 标志，映射完成', 'success');
                hl([37, 40]); activate('bl-mem-page', COLOR.green);
                css('bl-mem-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                markInstalled('memory');
                if (done) done();
            }, 4900);
        },
        graphics: function (done) {
            say('===== 🖼️ ⑥ 图形子系统 · 给内核机器装上「图形」 =====', 'info');
            later(function () { say('① graphics_setup 登记真实 framebuffer 的宽高与扫描线', 'info'); hl([9, 15]); activate('bl-gfx0', COLOR.pink); }, 400);
            later(function () { say('② 分配本地像素缓冲，并 paging_map_to 把它映射到显存物理地址', 'info'); hl([16, 22]); activate('bl-gfx1', COLOR.blue); }, 1500);
            later(function () {
                say('③ graphics_draw_pixel 在边界内逐像素落笔写缓冲', 'info'); hl([2, 7]); activate('bl-gfx2', COLOR.purple);
                var v = byId('bl-fb'); if (v) v.textContent = 'PeachOS 64';
            }, 2600);
            later(function () { say('④ 装载图像/字体格式 graphics_image_formats_init', 'info'); hl([23, 25]); activate('bl-gfx3', COLOR.yellow); }, 3700);
            later(function () {
                say('✓ 图形就位：graphics_redraw_all 全屏重绘，内核能上图上字了', 'success');
                hl([26, 27]);
                markInstalled('graphics');
                if (done) done();
            }, 4900);
        },
        disk: function (done) {
            say('===== 💽 ⑦ GPT磁盘 · 给内核机器装上「GPT磁盘」 =====', 'info');
            later(function () { say('① gpt_init 取 0 号盘，从 LBA1 读出 GPT 分区表头', 'info'); hl([29, 34]); activate('bl-disk0', COLOR.yellow); }, 400);
            later(function () { say('② 校验签名 "EFI PART"，确认这是一块 GPT 盘', 'info'); hl([35, 38]); activate('bl-disk1', COLOR.blue); }, 1500);
            later(function () { say('③ gpt_mount_partitions 用磁盘流遍历分区数组', 'info'); hl([11, 19]); activate('bl-disk2', COLOR.purple); }, 2600);
            later(function () { say('④ 全零 GUID 的条目跳过（不是有效分区）', 'info'); hl([20, 24]); activate('bl-disk3', COLOR.pink); }, 3700);
            later(function () {
                say('✓ GPT磁盘就位：disk_create_new 把每个分区挂成一块虚拟盘', 'success');
                hl([25, 28]); activate('bl-disk4', COLOR.green);
                css('bl-disk-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                markInstalled('disk');
                if (done) done();
            }, 4900);
        },
        fs: function (done) {
            say('===== 💾 ⑧ 文件系统 · 给内核机器装上「文件系统」 =====', 'info');
            later(function () { say('① 用户调 fopen("@:/blank.elf")，统一入口不关心底层格式', 'info'); hl([13, 18]); activate('bl-fs0', COLOR.blue); }, 400);
            later(function () { say('② 路径解析 pathparser_parse：拆成驱动号 + 路径段链表', 'info'); hl([19, 21]); activate('bl-fs1', COLOR.purple); }, 1500);
            later(function () { say('③ fs_resolve 逐个问文件系统：你能识别这块盘吗？FAT16 认领', 'info'); hl([1, 11]); activate('bl-fs2', COLOR.yellow); }, 2600);
            later(function () { say('④ 交给该盘的 FAT16 驱动 open，顺簇链读出文件', 'info'); hl([22, 24]); activate('bl-fs3', COLOR.pink); }, 3700);
            later(function () {
                say('✓ 文件系统就位：file_new_descriptor 分配 fd 返回给上层', 'success');
                hl([25, 32]); activate('bl-fs4', COLOR.green);
                markInstalled('fs');
                if (done) done();
            }, 4900);
        },
        task: function (done) {
            say('===== ⚙️ ⑨ 任务进程 · 给内核机器装上「任务」 =====', 'info');
            later(function () {
                say('① 中断进来：task_save_state 保存被打断任务的 64 位寄存器现场', 'info'); hl([15, 28]); activate('bl-tk0', COLOR.blue);
                var cur = byId('bl-task-cur'); if (cur) cur.textContent = '任务 A 暂停';
            }, 400);
            later(function () { say('② task_next 链表轮转取下一个任务', 'info'); hl([1, 6]); }, 1500);
            later(function () { say('③ task_switch 切到下个任务的页目录（换 CR3 = 换四级页表）', 'info'); hl([8, 12]); activate('bl-tk1', COLOR.purple); }, 2600);
            later(function () {
                say('④ task_return 把 SS/RSP/RFLAGS/CS/RIP 压栈，恢复通用寄存器', 'info'); hl([30, 38]); activate('bl-tk2', COLOR.pink);
                var nx = byId('bl-task-next'); if (nx) { nx.textContent = '任务 B 运行中'; nx.style.color = COLOR.green; }
            }, 3700);
            later(function () {
                say('✓ 任务就位：iretq 离开内核降到 Ring3，进程开始在用户态跑', 'success');
                hl([39, 39]); activate('bl-tk3', COLOR.green);
                markInstalled('task');
                if (done) done();
            }, 4900);
        },
        syscall: function (done) {
            say('===== 📞 ⑩ 系统调用通电 · kernel_main 组装全部子系统并跑起来 =====', 'info');
            CORE_PARTS.forEach(function (p) { markInstalled(p.pk); });
            var segs = ['bl-mt-seg0', 'bl-mt-seg1', 'bl-mt-seg2', 'bl-mt-seg3', 'bl-mt-seg4', 'bl-mt-seg5'];
            function lightSeg(i, color) {
                css(segs[i], { opacity: '1', borderColor: color, color: COLOR.text, boxShadow: '0 0 10px ' + color });
                if (i > 0) css('bl-mt-arr' + (i - 1), { color: color });
            }
            later(function () { say('① 用户态 int 0x80 陷入：isr80h_handler 先 kernel_page 切内核空间', 'info'); hl([1, 6]); activate('bl-sys-ring3', COLOR.yellow); activate('bl-sys0', COLOR.blue); }, 400);
            later(function () { say('② 保存用户态现场，再按命令号分发到处理函数，结果回传', 'info'); hl([7, 10]); activate('bl-sys1', COLOR.purple); activate('bl-sys2', COLOR.pink); }, 1500);
            later(function () { say('③ kernel_main 组装：内核堆 + E820 四级分页', 'info'); hl([12, 18]); lightSeg(0, COLOR.blue); }, 2600);
            later(function () { say('④ 图形子系统 + 中断表 IDT', 'info'); hl([19, 21]); lightSeg(1, COLOR.purple); }, 3500);
            later(function () { say('⑤ 文件系统 + 探测磁盘 + 挂载 GPT 分区', 'info'); hl([22, 25]); lightSeg(2, COLOR.yellow); }, 4300);
            later(function () { say('⑥ 装 64 位 TSS + 注册系统调用 + 键盘', 'info'); hl([26, 30]); lightSeg(3, COLOR.pink); }, 5100);
            later(function () { say('⑦ 加载用户程序为进程（@:/blank.elf → ELF → 任务）', 'info'); hl([31, 32]); lightSeg(4, COLOR.blue); }, 5900);
            later(function () {
                say('✓ 通电成功：task_run_first_ever_task 跑起首个用户进程，时钟中断驱动多任务轮转 🎉', 'success');
                hl([32, 32]); lightSeg(5, COLOR.green);
                css('bl-mt-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                var n = byId('bl-mt-note'); if (n) n.textContent = '🎉 一台真正能跑的 PeachOS 64 位内核诞生：从上电到系统调用全链路打通';
                markInstalled('boot'); markInstalled('task');
                refreshTimeline();
                if (done) done();
            }, 6700);
        }
    };

    function playStage(key, playNext) {
        var player = PLAYERS[key];
        if (!player) { if (playNext) advanceOrStop(); return; }
        player(function () {
            if (state.playing && playNext) {
                later(function () { advanceOrStop(); }, 900);
            } else if (!playNext) {
                setRunning(false);
            }
        });
    }

    function advanceOrStop() {
        var idx = indexOf(state.current);
        if (idx < 0) idx = 0;
        if (idx >= STAGES.length - 1) {
            state.playing = false;
            setRunning(false);
            updatePlayBtn();
            say('🎉 十阶段建造流水线全部完成：一套 PeachOS 64 位内核已亲手搓成', 'success');
            return;
        }
        var nextKey = STAGES[idx + 1].key;
        state.current = nextKey;
        clearTimers();
        hlClear();
        paintStage(nextKey);
        playStage(nextKey, true);
    }

    function updatePlayBtn() {
        var btn = byId('bl-play');
        if (btn) btn.textContent = state.playing ? '⏸ 暂停连播' : '▶ 自动连播';
    }

    /* ═══════════════════════════════════════════════════════════════════
     *  对外控制：goToStage / play / pause / reset / current
     * ═══════════════════════════════════════════════════════════════════ */
    function goToStage(stageKey) {
        if (!stageOf(stageKey)) return;
        clearTimers();
        hlClear();
        setRunning(true);
        state.current = stageKey;
        paintStage(stageKey);
        playStage(stageKey, state.playing);
    }

    function play() {
        state.playing = true;
        updatePlayBtn();
        clearTimers();
        hlClear();
        setRunning(true);
        paintStage(state.current);
        playStage(state.current, true);
    }

    function pause() {
        state.playing = false;
        setRunning(false);
        clearTimers();
        updatePlayBtn();
        say('⏸ 已暂停自动连播', 'warn');
    }

    function reset() {
        state.playing = false;
        state.current = STAGES[0].key;
        state.installed = {};
        clearTimers();
        hlClear();
        setRunning(false);
        clearExplain();
        var root = byId('bl-root');
        if (root) root.outerHTML = renderShell();
        bindControls();
        updatePlayBtn();
        say('🔄 已重置到 ① 引导扇区', 'info');
    }

    function current() {
        return state.current;
    }

    /* ───────────────────────── 事件绑定 ───────────────────────── */
    function bindControls() {
        var prev = byId('bl-prev');
        if (prev) prev.onclick = function () {
            state.playing = false; updatePlayBtn();
            var idx = indexOf(state.current);
            if (idx > 0) goToStage(STAGES[idx - 1].key);
        };
        var next = byId('bl-next');
        if (next) next.onclick = function () {
            state.playing = false; updatePlayBtn();
            var idx = indexOf(state.current);
            if (idx < STAGES.length - 1) goToStage(STAGES[idx + 1].key);
        };
        var playBtn = byId('bl-play');
        if (playBtn) playBtn.onclick = function () {
            if (state.playing) { pause(); } else { play(); }
        };
        var resetBtn = byId('bl-reset');
        if (resetBtn) resetBtn.onclick = function () { reset(); };

        if (typeof document !== 'undefined' && document.querySelectorAll) {
            var nodes = document.querySelectorAll('.bl-tl-node');
            for (var i = 0; i < nodes.length; i++) {
                (function (node) {
                    node.onclick = function () {
                        state.playing = false; updatePlayBtn();
                        var k = node.getAttribute('data-stage');
                        if (k) goToStage(k);
                    };
                })(nodes[i]);
            }
        }
    }

    /* ───────────────────────── 打开入口（零侵入自绑定） ───────────────────────── */
    function openBuildLab() {
        var host = byId('buildlab-content');
        if (host) {
            host.innerHTML = renderShell();
            bindControls();
        }
        var modal = byId('buildlab-modal');
        if (modal && modal.classList) modal.classList.add('show');
        state.playing = false;
        state.current = STAGES[0].key;
        state.installed = {};
        clearTimers();
        hlClear();
        // 渲染并播放首阶段
        goToStage(STAGES[0].key);
        return state.current;
    }

    // 自绑定：不改 app.js，自己给打开按钮与关闭按钮挂事件（DOM 就绪后执行）
    function wireUp() {
        var openBtn = byId('btn-buildlab');
        if (openBtn) openBtn.addEventListener('click', function () {
            openBuildLab();
            if (typeof window !== 'undefined' && window.Utils && window.Utils.log) window.Utils.log('打开建造工坊', 'sys');
        });
        // 关闭按钮 / 点遮罩：追加停掉自动连播（不覆盖 app.js 已绑定的关闭逻辑）
        var modal = byId('buildlab-modal');
        if (modal) {
            var closeBtn = modal.querySelector ? modal.querySelector('.close') : null;
            if (closeBtn) closeBtn.addEventListener('click', function () { pause(); });
            modal.addEventListener('click', function (e) {
                if (e.target === modal) { pause(); }
            });
        }
    }

    if (typeof document !== 'undefined' && document.addEventListener) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', wireUp);
        } else {
            wireUp();
        }
    }

    /* ───────────────────────── 导出 ───────────────────────── */
    if (typeof window !== 'undefined') {
        window.BuildLab = {
            stages: STAGES,
            lineCounts: LINES,
            renderShell: renderShell,
            render: render,
            goToStage: goToStage,
            bindControls: bindControls,
            play: play,
            pause: pause,
            reset: reset,
            current: current
        };
        window.openBuildLab = openBuildLab;
    }
})();
