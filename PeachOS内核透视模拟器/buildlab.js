/**
 * 🏗️ 建造工坊 (BuildLab) —— 全屏「亲手从零搓出一套 OS 内核」连贯流水线动画
 *
 * 定位：用十阶段连贯流水线，演示 PeachOS 内核从「上电引导」到「多任务通电跑起来」的
 *       完整开发流程。中央是一台「逐步被组装的内核机器」（主视觉），每进入一个阶段就
 *       给机器装上对应子系统并点亮，已装部件保持点亮（体现逐步建造成型）；右侧代码面板
 *       复用项目统一的 codeHL 机制逐行高亮联动真实源码。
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
        { key: 'boot',      title: '① 引导扇区',   part: '上电 · 0x7C00 → 0xAA55',    icon: '🥾', partKey: 'boot',      color: COLOR.red },
        { key: 'pmode',     title: '② 保护模式',   part: '开 A20 · GDT · 读盘装内核',  icon: '🛡️', partKey: 'pmode',     color: COLOR.yellow },
        { key: 'screen',    title: '③ 屏幕输出',   part: '0xB8000 文本显存写字符',     icon: '🖥️', partKey: 'screen',    color: COLOR.blue },
        { key: 'interrupt', title: '④ 中断系统',   part: 'IDT · PIC · int 0x80 入口',  icon: '⚡', partKey: 'interrupt', color: COLOR.purple },
        { key: 'memory',    title: '⑤ 内存管理',   part: '内核堆位图 · 4GB 分页',      icon: '🧠', partKey: 'memory',    color: COLOR.blue },
        { key: 'fs',        title: '⑥ 文件系统',   part: 'ATA → FAT16 → VFS · fopen',  icon: '💾', partKey: 'fs',        color: COLOR.green },
        { key: 'task',      title: '⑦ 任务进程',   part: 'TSS · 寄存器现场 · 切换',    icon: '⚙️', partKey: 'task',      color: COLOR.blue },
        { key: 'syscall',   title: '⑧ 系统调用',   part: 'int 0x80 陷入 · 命令分发',   icon: '📞', partKey: 'syscall',   color: COLOR.purple },
        { key: 'userland',  title: '⑨ 用户程序',   part: 'ELF 校验 · 程序头映射',      icon: '🧩', partKey: 'userland',  color: COLOR.blue },
        { key: 'multitask', title: '⑩ 多任务通电', part: '组装全部子系统 · 跑起任务',  icon: '🔀', partKey: null,        color: COLOR.green }
    ];

    // 各阶段代码片段总行数（codeHL 行号严格 ≤ 此值，1-based；与 codes/code-buildlab.js 实测一致）
    var LINES = {
        boot: 25, pmode: 25, screen: 26, interrupt: 27, memory: 27,
        fs: 26, task: 29, syscall: 26, userland: 29, multitask: 24
    };

    // 中央机器的九个核心子系统（按建造顺序，multitask 阶段把它们全部通电）
    var CORE_PARTS = [
        { pk: 'boot',      icon: '🥾', label: '引导' },
        { pk: 'pmode',     icon: '🛡️', label: '保护模式' },
        { pk: 'screen',    icon: '🖥️', label: '屏幕' },
        { pk: 'interrupt', icon: '⚡', label: '中断' },
        { pk: 'memory',    icon: '🧠', label: '内存' },
        { pk: 'fs',        icon: '💾', label: '文件系统' },
        { pk: 'task',      icon: '⚙️', label: '任务' },
        { pk: 'syscall',   icon: '📞', label: '系统调用' },
        { pk: 'userland',  icon: '🧩', label: '用户程序' }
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
                'min-width:88px;padding:6px 8px;border:1px solid ' + bc + ';border-radius:8px;' +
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
            return '<div id="bl-part-' + p.pk + '" style="flex:1 1 0;min-width:74px;text-align:center;' +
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
            '🏗️ PeachOS 内核机器 · 逐步建造成型</div>' +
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
        var inner = '';

        if (key === 'boot') {
            inner = head('🥾 ① 引导扇区 · 上电 → 0x7C00 → 校验 0xAA55', COLOR.red) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-boot0') + '>上电<br>BIOS 自检</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-boot1') + '>读首扇区<br>到 0x7C00</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-boot2') + '>校验<br>0xAA55</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-boot3') + '>实模式<br>初始化段</div>' +
                '</div>' +
                '<div id="bl-boot-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;font-size:11px;color:var(--text-muted)">引导程序接力，准备切保护模式</div>';
        } else if (key === 'pmode') {
            inner = head('🛡️ ② 保护模式 · 开 A20 + 加载 GDT + 读盘装内核', COLOR.yellow) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-pm0') + '>lgdt<br>加载 GDT</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-pm1') + '>CR0.PE=1<br>进保护模式</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-pm2') + '>开 A20<br>解锁高地址</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-pm3') + '>ATA/LBA<br>读盘到 1MB</div>' +
                '</div>' +
                '<div id="bl-pm-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;font-size:11px;color:var(--text-muted)">内核被读入内存，跳转执行 kernel_main</div>';
        } else if (key === 'screen') {
            inner = head('🖥️ ③ 屏幕输出 · 往 0xB8000 文本显存写字符', COLOR.blue) +
                '<div style="max-width:460px;margin:0 auto">' +
                '<div id="bl-vid" style="font-family:var(--mono);font-size:18px;letter-spacing:4px;text-align:center;background:#000;border:1px solid var(--border);border-radius:6px;padding:12px;min-height:26px"></div>' +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:10px">' +
                '<div ' + boxStyle('bl-sc0') + '>video_mem<br>= 0xB8000</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-sc1') + '>make_char<br>颜色|字符</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-sc2') + '>putchar<br>写偏移</div>' +
                '</div></div>';
        } else if (key === 'interrupt') {
            inner = head('⚡ ④ 中断系统 · 填 IDT 表项 + 注册 int 0x80 与时钟', COLOR.purple) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-int0') + '>idt_set<br>填表项</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-int1') + '>填满<br>256 项</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-int2') + '>0x80<br>系统调用入口</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-int3') + '>0x20<br>时钟调度</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-int4') + '>lidt<br>加载 IDT</div>' +
                '</div>' +
                '<div id="bl-int-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;font-size:11px;color:var(--text-muted)">中断可用：硬件 IRQ、异常、系统调用各就各位</div>';
        } else if (key === 'memory') {
            inner = head('🧠 ⑤ 内存管理 · 堆位图找空闲块 + 分页两级表映射', COLOR.blue) +
                '<div style="display:flex;gap:12px;justify-content:center;align-items:center;flex-wrap:wrap">' +
                '<div style="flex:0 0 220px">' +
                '<div style="font-size:11px;color:var(--purple);text-align:center;margin-bottom:6px">内核堆占用表</div>' +
                '<div id="bl-heap-blocks" style="display:flex;gap:3px;justify-content:center"></div>' +
                '</div>' +
                '<span style="color:var(--text-muted)">+</span>' +
                '<div style="flex:0 0 200px">' +
                '<div style="font-size:11px;color:var(--purple);text-align:center;margin-bottom:6px">分页映射</div>' +
                '<div ' + boxStyle('bl-pgmap') + '>虚拟地址 → 页目录 → 页表 → 物理页(4KB)</div>' +
                '</div></div>' +
                '<div id="bl-mem-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;font-size:11px;color:var(--text-muted)">每个进程都以为独占连续的 4GB 空间</div>';
        } else if (key === 'fs') {
            inner = head('💾 ⑥ 文件系统 · fopen 经 VFS 分派到 FAT16 驱动', COLOR.green) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-fs0') + '>fopen<br>0:/bin/sh</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-fs1') + '>路径解析<br>驱动号+段链</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-fs2') + '>VFS resolve<br>挑文件系统</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-fs3') + '>FAT16 open<br>读簇链</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-fs4') + '>返回 fd<br>文件描述符</div>' +
                '</div>';
        } else if (key === 'task') {
            inner = head('⚙️ ⑦ 任务进程 · 保存现场 → 切页目录 → 恢复下一个', COLOR.blue) +
                '<div style="display:flex;align-items:center;justify-content:space-around;font-family:var(--mono);font-size:12px;margin-bottom:10px">' +
                '<span id="bl-task-cur" style="color:var(--blue)">任务 A 运行中</span>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<span id="bl-task-next" style="color:var(--text-muted)">任务 B 就绪</span>' +
                '</div>' +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-tk0') + '>保存 A 现场<br>registers</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-tk1') + '>切 CR3<br>换页目录</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-tk2') + '>恢复 B 现场<br>task_return</div>' +
                '</div>';
        } else if (key === 'syscall') {
            inner = head('📞 ⑧ 系统调用 · 用户态 int 0x80 陷入内核执行', COLOR.purple) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div id="bl-sys-ring3" style="opacity:0.5;transition:all .4s;border:1px solid var(--yellow);border-radius:8px;padding:8px;font-size:11px;color:var(--yellow);text-align:center">Ring3 用户态<br>eax=命令号</div>' +
                '<span style="color:var(--text-muted)">→ int 0x80 →</span>' +
                '<div ' + boxStyle('bl-sys0') + '>切内核页<br>kernel_page</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-sys1') + '>存用户现场<br>save_state</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-sys2') + '>按号分发<br>command_func</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-sys3') + '>iret 回<br>Ring3</div>' +
                '</div>';
        } else if (key === 'userland') {
            inner = head('🧩 ⑨ 用户程序 · 校验 ELF + 按程序头映射进内存', COLOR.blue) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-ul0') + '>校验魔数<br>0x7F ELF</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-ul1') + '>验 32 位<br>ELFCLASS32</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-ul2') + '>读程序头<br>e_phoff</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-ul3') + '>映射 PT_LOAD<br>段到虚址</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-ul4') + '>设 eip<br>=e_entry</div>' +
                '</div>';
        } else if (key === 'multitask') {
            inner = head('🔀 ⑩ 多任务通电 · kernel_main 组装全部子系统并跑起来', COLOR.green) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:3px;flex-wrap:wrap;font-size:10px">' +
                '<div id="bl-mt-seg0" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">屏幕+GDT</div>' +
                '<span id="bl-mt-arr0" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-mt-seg1" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">堆+FS+磁盘</div>' +
                '<span id="bl-mt-arr1" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-mt-seg2" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">IDT+TSS</div>' +
                '<span id="bl-mt-arr2" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-mt-seg3" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">分页+系统调用</div>' +
                '<span id="bl-mt-arr3" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-mt-seg4" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">加载进程</div>' +
                '<span id="bl-mt-arr4" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-mt-seg5" style="opacity:0.45;transition:all .4s;border:1px solid var(--green);border-radius:6px;padding:6px 8px;color:var(--text-muted)">⚡ 通电跑起</div>' +
                '</div>' +
                '<div id="bl-mt-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;font-size:11px;color:var(--text-muted)">时钟中断驱动调度：一台真正能跑的内核诞生 🎉</div>';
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
            later(function () { say('① 上电，CPU 复位执行 BIOS，BIOS 自检并选启动盘', 'info'); hl([1, 4]); activate('bl-boot0', COLOR.red); }, 400);
            later(function () { say('② BIOS 把启动盘第 1 扇区（512B）读到物理地址 0x7C00', 'info'); hl([6, 9]); activate('bl-boot1', COLOR.yellow); }, 1500);
            later(function () { say('③ 校验扇区结尾魔数 0xAA55，合法才肯交出控制权', 'info'); hl([24, 25]); activate('bl-boot2', COLOR.purple); }, 2600);
            later(function () { say('④ 引导程序在 16 位实模式下关中断、初始化段寄存器与栈', 'info'); hl([10, 15]); activate('bl-boot3', COLOR.blue); }, 3700);
            later(function () {
                say('✓ 引导就位：第一段可执行代码跑起来了，准备升级到保护模式', 'success');
                hl([16, 22]);
                css('bl-boot-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                markInstalled('boot');
                if (done) done();
            }, 4900);
        },
        pmode: function (done) {
            say('===== 🛡️ ② 保护模式 · 给内核机器装上「保护模式」 =====', 'info');
            later(function () { say('① lgdt 加载 GDT：登记代码段/数据段的基址与权限', 'info'); hl([18, 22]); activate('bl-pm0', COLOR.yellow); }, 400);
            later(function () { say('② 置 CR0.PE 位 + 远跳，CPU 正式进入 32 位保护模式', 'info'); hl([1, 5]); activate('bl-pm1', COLOR.purple); }, 1500);
            later(function () { say('③ 打开 A20 地址线，否则 1MB 以上地址会诡异回绕', 'warn'); hl([6, 9]); activate('bl-pm2', COLOR.blue); }, 2600);
            later(function () { say('④ 用 ATA/LBA 经 0x1F0~0x1F7 端口把内核读到 1MB 处', 'info'); hl([11, 22]); activate('bl-pm3', COLOR.green); }, 3700);
            later(function () {
                say('✓ 保护模式就位：内核已入内存，跳转执行 kernel_main', 'success');
                hl([15, 15]);
                css('bl-pm-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                markInstalled('pmode');
                if (done) done();
            }, 4900);
        },
        screen: function (done) {
            say('===== 🖥️ ③ 屏幕输出 · 给内核机器装上「屏幕」 =====', 'info');
            later(function () { say('① video_mem 指向文本显存固定基址 0xB8000', 'info'); hl([1, 3]); activate('bl-sc0', COLOR.blue); }, 400);
            later(function () { say('② make_char：高字节存颜色，低字节存 ASCII，合成 16 位', 'info'); hl([5, 8]); activate('bl-sc1', COLOR.purple); }, 1500);
            later(function () {
                say('③ putchar：行列换算成显存偏移后写入，立刻上屏', 'info'); hl([9, 13]); activate('bl-sc2', COLOR.green);
                var v = byId('bl-vid'); if (v) v.textContent = 'PeachOS';
            }, 2600);
            later(function () { say('④ writechar 处理换行/光标，print 逐字符输出整串', 'info'); hl([14, 19]); }, 3700);
            later(function () {
                say('✓ 屏幕就位：内核终于会「说话」，可打印调试信息', 'success');
                hl([21, 26]);
                markInstalled('screen');
                if (done) done();
            }, 4800);
        },
        interrupt: function (done) {
            say('===== ⚡ ④ 中断系统 · 给内核机器装上「中断」 =====', 'info');
            later(function () { say('① idt_set 填一个 IDT 表项：入口偏移 + 选择子 + 属性', 'info'); hl([1, 9]); activate('bl-int0', COLOR.blue); }, 400);
            later(function () { say('② idt_init 先用统一入口表填满全部 256 项', 'info'); hl([10, 17]); activate('bl-int1', COLOR.purple); }, 1500);
            later(function () { say('③ 把 0x80 设为系统调用软中断入口 isr80h_wrapper', 'info'); hl([18, 18]); activate('bl-int2', COLOR.pink); }, 2600);
            later(function () { say('④ 给时钟中断 0x20 注册 idt_clock 调度回调', 'info'); hl([20, 22]); activate('bl-int3', COLOR.yellow); }, 3700);
            later(function () {
                say('✓ 中断就位：lidt 加载 IDT，硬件中断/异常/系统调用各就各位', 'success');
                hl([23, 27]); activate('bl-int4', COLOR.green);
                css('bl-int-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                markInstalled('interrupt');
                if (done) done();
            }, 4800);
        },
        memory: function (done) {
            say('===== 🧠 ⑤ 内存管理 · 给内核机器装上「内存」 =====', 'info');
            var box = byId('bl-heap-blocks');
            if (box) {
                box.innerHTML = '';
                for (var i = 0; i < 8; i++) {
                    var b = document.createElement('div');
                    b.id = 'bl-hb' + i;
                    b.style.cssText = 'width:24px;height:24px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:9px;color:var(--text-muted)';
                    b.textContent = i;
                    box.appendChild(b);
                }
            }
            later(function () { say('① 内核堆用一张占用表（位图）记录每块 TAKEN/FREE', 'info'); hl([1, 3]); }, 400);
            later(function () {
                say('② heap_get_start_block 从左扫描，找连续的空闲块', 'info'); hl([4, 14]);
                [0, 1, 2].forEach(function (k) { var e = byId('bl-hb' + k); if (e) { e.style.background = 'rgba(34,197,94,.35)'; e.style.borderColor = 'var(--green)'; e.style.color = 'var(--green)'; } });
            }, 1500);
            later(function () { say('③ 凑够所需块数就标记占用、返回首地址', 'info'); hl([15, 17]); }, 2600);
            later(function () { say('④ 分页：paging_set 把虚拟地址写进两级表，映射到物理页', 'info'); hl([19, 24]); activate('bl-pgmap', COLOR.blue); }, 3700);
            later(function () {
                say('✓ 内存就位：堆可动态分配，分页给每个进程独立 4GB 空间', 'success');
                hl([25, 27]); complete('bl-pgmap');
                css('bl-mem-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                markInstalled('memory');
                if (done) done();
            }, 4800);
        },
        fs: function (done) {
            say('===== 💾 ⑥ 文件系统 · 给内核机器装上「文件系统」 =====', 'info');
            later(function () { say('① 用户调 fopen("0:/bin/sh")，统一入口不关心底层格式', 'info'); hl([13, 18]); activate('bl-fs0', COLOR.blue); }, 400);
            later(function () { say('② 路径解析：拆成驱动号 0 + 路径段链表', 'info'); hl([16, 18]); activate('bl-fs1', COLOR.purple); }, 1500);
            later(function () { say('③ fs_resolve 逐个问文件系统：你能识别这块盘吗？FAT16 认领', 'info'); hl([1, 11]); activate('bl-fs2', COLOR.yellow); }, 2600);
            later(function () { say('④ 交给 FAT16 驱动 open，顺簇链读出文件', 'info'); hl([19, 20]); activate('bl-fs3', COLOR.pink); }, 3700);
            later(function () {
                say('✓ 文件系统就位：分配文件描述符 fd 返回给上层', 'success');
                hl([21, 26]); activate('bl-fs4', COLOR.green);
                markInstalled('fs');
                if (done) done();
            }, 4800);
        },
        task: function (done) {
            say('===== ⚙️ ⑦ 任务进程 · 给内核机器装上「任务」 =====', 'info');
            later(function () { say('① task_next 取下一个任务（链表轮转）', 'info'); hl([1, 6]); activate('bl-tk0', COLOR.blue); }, 400);
            later(function () {
                say('② task_save_state 把被打断任务的整套寄存器现场存起来', 'info'); hl([13, 28]);
                var cur = byId('bl-task-cur'); if (cur) cur.textContent = '任务 A 暂停';
            }, 1500);
            later(function () { say('③ task_switch 切到下个任务的页目录（换 CR3 = 换地址空间）', 'info'); hl([7, 12]); activate('bl-tk1', COLOR.purple); }, 2600);
            later(function () {
                say('④ task_return 把现场灌回 CPU，跳进任务继续跑', 'info'); hl([1, 6]); activate('bl-tk2', COLOR.green);
                var nx = byId('bl-task-next'); if (nx) { nx.textContent = '任务 B 运行中'; nx.style.color = COLOR.green; }
            }, 3700);
            later(function () {
                say('✓ 任务就位：进程+任务可保存/恢复现场，为多任务打底', 'success');
                hl([29, 29]);
                markInstalled('task');
                if (done) done();
            }, 4800);
        },
        syscall: function (done) {
            say('===== 📞 ⑧ 系统调用 · 给内核机器装上「系统调用」 =====', 'info');
            later(function () { say('① 用户态(Ring3) 把命令号放进 eax，执行 int 0x80 陷入', 'info'); hl([19, 20]); activate('bl-sys-ring3', COLOR.yellow); }, 400);
            later(function () { say('② isr80h_handler 先 kernel_page 切到内核地址空间', 'info'); hl([19, 22]); activate('bl-sys0', COLOR.blue); }, 1500);
            later(function () { say('③ 保存用户态现场，再按命令号分发到处理函数', 'info'); hl([7, 16]); activate('bl-sys1', COLOR.purple); later(function () { activate('bl-sys2', COLOR.pink); }, 300); }, 2600);
            later(function () { say('④ 命令执行完，结果经 eax 回传', 'info'); hl([1, 6]); }, 3700);
            later(function () {
                say('✓ 系统调用就位：task_page 切回用户态，iret 返回 Ring3', 'success');
                hl([23, 26]); activate('bl-sys3', COLOR.green);
                markInstalled('syscall');
                if (done) done();
            }, 4800);
        },
        userland: function (done) {
            say('===== 🧩 ⑨ 用户程序 · 给内核机器装上「用户程序」 =====', 'info');
            later(function () { say('① 校验 ELF 魔数 0x7F "ELF"，确认是合法可执行文件', 'info'); hl([1, 5]); activate('bl-ul0', COLOR.blue); }, 400);
            later(function () { say('② 校验是 32 位（ELFCLASS32）且为可执行类型', 'info'); hl([6, 18]); activate('bl-ul1', COLOR.purple); }, 1500);
            later(function () { say('③ 读程序头表偏移 e_phoff，定位各可加载段', 'info'); hl([19, 23]); activate('bl-ul2', COLOR.yellow); }, 2600);
            later(function () { say('④ 把 PT_LOAD 段按程序头映射到进程虚拟地址空间', 'info'); hl([24, 28]); activate('bl-ul3', COLOR.pink); }, 3700);
            later(function () {
                say('✓ 用户程序就位：任务 eip 设为 e_entry，调度即从此执行', 'success');
                hl([29, 29]); activate('bl-ul4', COLOR.green);
                markInstalled('userland');
                if (done) done();
            }, 4800);
        },
        multitask: function (done) {
            say('===== 🔀 ⑩ 多任务通电 · kernel_main 组装全部子系统并跑起来 =====', 'info');
            CORE_PARTS.forEach(function (p) { markInstalled(p.pk); });
            var segs = ['bl-mt-seg0', 'bl-mt-seg1', 'bl-mt-seg2', 'bl-mt-seg3', 'bl-mt-seg4', 'bl-mt-seg5'];
            function lightSeg(i, color) {
                css(segs[i], { opacity: '1', borderColor: color, color: COLOR.text, boxShadow: '0 0 10px ' + color });
                if (i > 0) css('bl-mt-arr' + (i - 1), { color: color });
            }
            later(function () { say('① 初始化屏幕、加载 GDT', 'info'); hl([1, 4]); lightSeg(0, COLOR.blue); }, 400);
            later(function () { say('② 初始化内核堆、文件系统、探测磁盘', 'info'); hl([5, 7]); lightSeg(1, COLOR.purple); }, 1400);
            later(function () { say('③ 装好中断表 IDT，配置 TSS（特权级切换找内核栈）', 'info'); hl([8, 11]); lightSeg(2, COLOR.yellow); }, 2400);
            later(function () { say('④ 开启分页、注册系统调用、初始化键盘', 'info'); hl([12, 18]); lightSeg(3, COLOR.pink); }, 3400);
            later(function () { say('⑤ 加载用户程序为进程（ELF → 任务）', 'info'); hl([19, 21]); lightSeg(4, COLOR.blue); }, 4400);
            later(function () {
                say('✓ 通电成功：task_run_first_ever_task 跑起首个任务，时钟中断驱动多任务轮转 🎉', 'success');
                hl([22, 24]); lightSeg(5, COLOR.green);
                css('bl-mt-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                var n = byId('bl-mt-note'); if (n) n.textContent = '🎉 一台真正能跑的 PeachOS 内核诞生：从上电到多任务全链路打通';
                state.installed.multitask = true;
                refreshTimeline();
                if (done) done();
            }, 5400);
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
            say('🎉 十阶段建造流水线全部完成：一套 PeachOS 内核已亲手搓成', 'success');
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
