/**
 * PeachOS 64 位内核透视模拟器 · 前置知识小模拟器集合
 *
 * 每个前置概念对应一个 MiniSimulators.<名称> = function(container){...}，
 * 函数名与 data.js 中 PREREQUISITE_DATA 各 keyword 的 sim 字段完全一致（共 48 个）。
 * 函数接收弹窗里的 #mini-sim-content DOM，渲染交互式可视化 + 分步动画，
 * 帮助理解 64 位内核源码所需的基石概念（四级分页、48 位虚址、像素显存、GPT、SysV ABI 等）。
 *
 * 结构约定：
 *   MiniSimulators.<名称>   -> function(container){...}   // 公开小模拟（不能以 _ 开头）
 *   _xxx(...)               -> 内部辅助（以 _ 开头，check.py 忽略，不计入公开函数）
 *   PREREQ_SIM_LABELS       -> { key -> 中文按钮名 }（48 个）
 *
 * 说明：本文件允许使用裸 setTimeout 做简化动画（check.py 第 5 项对 minisim.js 豁免）。
 */

var MiniSimulators = (typeof MiniSimulators !== 'undefined' && MiniSimulators) ? MiniSimulators : {};

/* =====================================================================
 * 内部辅助（以 _ 开头，不算公开小模拟）
 * ===================================================================== */

function _g(id) { return document.getElementById(id); }

function _set(id, html) { var e = _g(id); if (e) e.innerHTML = html; }

// 通用外壳：标题说明文字 + 一个舞台容器 + 结果行
function _shell(intro, prefix, stageInner) {
    return '<div class="mini-sim">'
        + '<p style="color:var(--text-dim);margin-bottom:10px;line-height:1.6">' + intro + '</p>'
        + '<div class="mini-stage" id="' + prefix + '-stage">' + (stageInner || '') + '</div>'
        + '<div class="mini-result" id="' + prefix + '-result">演示开始…</div>'
        + '</div>';
}

// 通用「逐行揭示」动画：rows 每项 {html, note, c}，每隔 interval 出现一行并更新结果文字
function _runRows(container, cfg) {
    var p = cfg.prefix;
    container.innerHTML = _shell(
        cfg.intro, p,
        (cfg.headHtml ? '<div style="margin-bottom:8px">' + cfg.headHtml + '</div>' : '')
        + '<div id="' + p + '-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>'
    );
    var box = _g(p + '-rows');
    var interval = cfg.interval || 780;
    cfg.rows.forEach(function (r, i) {
        setTimeout(function () {
            if (box) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid '
                    + (r.c || 'var(--blue)') + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = r.html;
                box.appendChild(e);
            }
            _set(p + '-result', r.note || r.html);
        }, i * interval);
    });
}

// 通用「自定义步骤」动画：先渲染整段 html，再按 interval 依次执行 steps[i]()
function _runSteps(container, html, steps, interval) {
    container.innerHTML = '<div class="mini-sim">' + html + '</div>';
    interval = interval || 800;
    (steps || []).forEach(function (fn, i) {
        setTimeout(function () { try { fn(i); } catch (e) {} }, i * interval);
    });
}

// 小飞球（装饰用，自动移除）
function _ball(stageId, opts) {
    var stage = _g(stageId);
    if (!stage) return;
    opts = opts || {};
    var b = document.createElement('div');
    b.className = 'mini-ball';
    b.textContent = opts.label || '•';
    b.style.background = opts.color || 'var(--blue)';
    b.style.color = opts.text || '#000';
    b.style.setProperty('--dur', opts.dur || '0.8s');
    b.style.top = opts.top !== undefined ? opts.top : '50%';
    b.style.transform = 'translateY(-50%)';
    stage.appendChild(b);
    setTimeout(function () { if (b && b.remove) b.remove(); }, 1000);
}

/* =====================================================================
 * 分类一 · 🧮 CPU 与 64 位寄存器
 * regs64 segReg controlReg64 asmInstr64 sysvAbi byteOrder asciiTable64
 * ===================================================================== */

// ==================== 64 位寄存器 ====================
MiniSimulators.regs64 = function (container) {
    var regs = ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'rbp', 'rsp',
        'r8', 'r9', 'r10', 'r11', 'r12', 'r13', 'r14', 'r15'];
    var grid = regs.map(function (r) {
        return '<div style="text-align:center">'
            + '<div style="font-size:10px;color:var(--text-muted)">' + r + '</div>'
            + '<div id="r64-' + r + '" style="width:62px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:6px 0;font-family:var(--mono);font-size:11px;color:var(--blue)">0</div>'
            + '</div>';
    }).join('');
    container.innerHTML = _shell(
        '64 位 CPU 有 <b>16 个 64 位通用寄存器</b>：32 位时代的 eax 扩成 <b>rax</b>，并新增 <b>r8~r15</b>。寄存器宽度 64 位，一次能搬 8 字节。',
        'r64',
        '<div style="display:grid;grid-template-columns:repeat(8,1fr);gap:6px">' + grid + '</div>'
    );
    var steps = [
        { reg: 'rax', v: '0x10', r: 'mov rax, 0x10 — 64 位累加器/返回值寄存器' },
        { reg: 'rdi', v: '0x1', r: 'mov rdi, 1 — SysV ABI 第 1 个整型参数走 rdi' },
        { reg: 'r8', v: '0xFF', r: 'mov r8, 0xFF — r8~r15 是 64 位新增的 8 个寄存器' },
        { reg: 'rsp', v: '0x7FF0', r: 'rsp 是 64 位栈指针，push/pop 以 8 字节为单位' }
    ];
    steps.forEach(function (s, i) {
        setTimeout(function () {
            var e = _g('r64-' + s.reg);
            if (e) { e.textContent = s.v; e.style.background = 'rgba(0,229,255,.28)'; e.style.color = 'var(--green)'; }
            _ball('r64-stage', { label: s.reg, color: 'var(--blue)' });
            _set('r64-result', s.r);
        }, i * 850);
    });
};

// ==================== 段寄存器 ====================
MiniSimulators.segReg = function (container) {
    _runRows(container, {
        prefix: 'sreg',
        intro: '段寄存器 <b>cs/ds/ss/es/fs/gs</b>。长模式下大多段基址被强制当作 0（平坦），但 <b>cs</b> 仍决定特权级，<b>fs/gs</b> 常用作线程/CPU 局部存储基址。',
        rows: [
            { html: '<b style="color:var(--blue)">cs</b> 代码段 — 长模式仍用其 L 位/DPL 标记 64 位代码与特权级', c: 'var(--blue)', note: 'cs：决定运行在 Ring0 还是 Ring3' },
            { html: '<b style="color:var(--green)">ds/es/ss</b> — 数据/附加/栈段，长模式下基址视为 0、限长忽略', c: 'var(--green)', note: 'ds/es/ss：长模式平坦化，基址=0' },
            { html: '<b style="color:var(--yellow)">fs/gs</b> — 仍可有非零基址，常配合 MSR 做 per-CPU/TLS', c: 'var(--yellow)', note: 'fs/gs：保留基址，用于局部存储' },
            { html: '<b style="color:var(--purple)">选择子</b> — 段寄存器存的是指向 GDT 的选择子，如 0x08/0x18', c: 'var(--purple)', note: '段寄存器内容是选择子，而非基址本身' }
        ]
    });
};

// ==================== 控制寄存器 ====================
MiniSimulators.controlReg64 = function (container) {
    container.innerHTML = _shell(
        '控制寄存器是进入 64 位的总开关：<b>CR4.PAE</b> 开物理地址扩展 → <b>EFER.LME</b> 使能长模式 → <b>CR0.PG</b> 开分页，<b>CR3</b> 存四级页表根 PML4 的物理基址。',
        'creg',
        '<div id="creg-list" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: 'CR4.PAE = 1', d: '物理地址扩展，64 位分页前提', c: 'var(--blue)' },
        { t: 'EFER.LME = 1', d: '写 MSR 0xC0000080，长模式使能', c: 'var(--purple)' },
        { t: 'CR3 = PML4 基址', d: '指向四级页表最顶层 PML4 的物理地址', c: 'var(--green)' },
        { t: 'CR0.PG = 1', d: '开启分页，CPU 正式进入 long mode', c: 'var(--yellow)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('creg-list');
            if (b) {
                var e = document.createElement('div');
                e.className = 'bounce-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px;color:' + r.c;
                e.innerHTML = '<b>' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('creg-result', r.t + '：' + r.d);
        }, i * 850);
    });
};

// ==================== x86-64 汇编指令 ====================
MiniSimulators.asmInstr64 = function (container) {
    container.innerHTML = _shell(
        'x86-64 汇编是机器码的助记符。注意 64 位特有指令：<b>iretq</b>（64 位中断返回）、<b>syscall</b>，操作数默认 64 位宽。',
        'asm64',
        '<div style="font-family:var(--mono);font-size:12px;line-height:1.9">'
        + '<div id="asm64-l0">mov rax, 10</div>'
        + '<div id="asm64-l1">add rax, 5</div>'
        + '<div id="asm64-l2">push rax</div>'
        + '<div id="asm64-l3">iretq</div>'
        + '</div>'
        + '<div style="margin-top:6px;font-family:var(--mono);font-size:11px;color:var(--yellow)" id="asm64-reg">rax = ?</div>'
    );
    var steps = [
        { id: 'asm64-l0', reg: 'rax = 10', r: 'mov rax,10：装入 64 位立即数 10' },
        { id: 'asm64-l1', reg: 'rax = 15', r: 'add rax,5：rax = 10 + 5 = 15' },
        { id: 'asm64-l2', reg: 'rax = 15 → [rsp]', r: 'push rax：rsp-=8，把 8 字节压栈' },
        { id: 'asm64-l3', reg: '从栈恢复 rip/cs/rflags/rsp/ss', r: 'iretq：64 位中断返回，弹出 5 项现场' }
    ];
    steps.forEach(function (s, i) {
        setTimeout(function () {
            ['asm64-l0', 'asm64-l1', 'asm64-l2', 'asm64-l3'].forEach(function (id) {
                var el = _g(id); if (el) el.style.background = 'transparent';
            });
            var e = _g(s.id); if (e) e.style.background = 'rgba(0,229,255,.22)';
            _set('asm64-reg', s.reg);
            _set('asm64-result', s.r);
        }, i * 850);
    });
};

// ==================== System V AMD64 调用约定 ====================
MiniSimulators.sysvAbi = function (container) {
    container.innerHTML = _shell(
        'System V AMD64 ABI：函数前六个整型参数<b>依次走寄存器</b> rdi → rsi → rdx → rcx → r8 → r9，更多参数才压栈；返回值放 <b>rax</b>。比 32 位 cdecl 压栈快很多。',
        'abi',
        '<div style="text-align:center;font-family:var(--mono);font-size:12px;margin-bottom:8px">调用 add6(1,2,3,4,5,6)</div>'
        + '<div id="abi-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: 'rdi = 1', d: '第 1 参数', c: 'var(--blue)' },
        { t: 'rsi = 2', d: '第 2 参数', c: 'var(--blue)' },
        { t: 'rdx = 3', d: '第 3 参数', c: 'var(--green)' },
        { t: 'rcx = 4', d: '第 4 参数', c: 'var(--green)' },
        { t: 'r8 = 5', d: '第 5 参数', c: 'var(--purple)' },
        { t: 'r9 = 6', d: '第 6 参数（满 6 个，无需压栈）', c: 'var(--purple)' },
        { t: 'rax = 21', d: '返回值放 rax：1+2+3+4+5+6=21', c: 'var(--yellow)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('abi-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:5px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('abi-result', r.t + '：' + r.d);
        }, i * 650);
    });
};

// ==================== 字节序 ====================
MiniSimulators.byteOrder = function (container) {
    container.innerHTML = _shell(
        'x86-64 是<b>小端序</b>：多字节数的<b>低字节存低地址</b>。一个 64 位数 0x1122334455667788 在内存里 8 个字节是反着排的。',
        'bo',
        '<div style="text-align:center;font-family:var(--mono);font-size:12px;margin-bottom:8px">uint64 x = <span style="color:var(--blue)">0x1122334455667788</span></div>'
        + '<div id="bo-cells" style="display:flex;gap:3px;justify-content:center;flex-wrap:wrap"></div>'
    );
    var cells = [
        { addr: '+0', byte: '0x88', note: '最低字节' },
        { addr: '+1', byte: '0x77', note: '' },
        { addr: '+2', byte: '0x66', note: '' },
        { addr: '+3', byte: '0x55', note: '' },
        { addr: '+4', byte: '0x44', note: '' },
        { addr: '+5', byte: '0x33', note: '' },
        { addr: '+6', byte: '0x22', note: '' },
        { addr: '+7', byte: '0x11', note: '最高字节' }
    ];
    cells.forEach(function (c, i) {
        setTimeout(function () {
            var b = _g('bo-cells');
            if (b) {
                var e = document.createElement('div');
                e.className = 'bounce-in';
                e.style.cssText = 'text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--green);border-radius:5px;padding:6px 5px;font-family:var(--mono);font-size:10px';
                e.innerHTML = '<div style="font-size:8px;color:var(--text-muted)">' + c.addr + '</div><b style="color:var(--green)">' + c.byte + '</b><div style="font-size:7px;color:var(--text-muted)">' + c.note + '</div>';
                b.appendChild(e);
            }
            _set('bo-result', '地址 ' + c.addr + ' 存 ' + c.byte + (c.note ? '（' + c.note + '）' : '') + '：低字节在低地址 = 小端');
        }, i * 480);
    });
};

// ==================== ASCII 编码 ====================
MiniSimulators.asciiTable64 = function (container) {
    container.innerHTML = _shell(
        "ASCII 把字符映射成数值：<b>'0'=48</b>、<b>'A'=65</b>、<b>'a'=97</b>。内核把扫描码转 ASCII、把数字字符 -48 转整数，都靠这张表。",
        'ascii',
        '<div id="ascii-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:12px"></div>'
    );
    var rows = [
        { html: "'0' → 48 (0x30)，'9' → 57，所以 c - '0' 把字符转成数字", c: 'var(--blue)', note: "'5' - '0' = 53 - 48 = 5" },
        { html: "'A' → 65 (0x41)，'Z' → 90，大写字母连续排列", c: 'var(--green)', note: "'A'=65，'B'=66 … 连续" },
        { html: "'a' → 97 (0x61)，与大写相差 32 = 0x20（仅 1 位不同）", c: 'var(--yellow)', note: "'a'-'A' = 32：大小写转换只翻一个 bit" },
        { html: "回车 '\\n' = 10，空格 = 32，控制字符在 0~31", c: 'var(--purple)', note: '控制字符占 0~31，可见字符从 32 起' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('ascii-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px;color:' + r.c;
                e.innerHTML = r.html;
                b.appendChild(e);
            }
            _set('ascii-result', r.note);
        }, i * 780);
    });
};

/* =====================================================================
 * 分类二 · 🔁 模式与长模式
 * realModeAddr protMode longModeMini privRing gdtMini segSelector a20Mini bootSeq
 * ===================================================================== */

// ==================== 实模式寻址 ====================
MiniSimulators.realModeAddr = function (container) {
    container.innerHTML = _shell(
        '上电先进<b>实模式</b>：物理地址 = <b>段 × 16 + 偏移</b>。段左移 4 位再加偏移，只能寻址 1MB（20 位地址线）。引导扇区就跑在这里。',
        'rma',
        '<div style="text-align:center;font-family:var(--mono);font-size:13px;margin-bottom:8px">CS = <span style="color:var(--blue)">0x07C0</span> &nbsp; IP = <span style="color:var(--green)">0x0005</span></div>'
        + '<div id="rma-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:12px"></div>'
    );
    var steps = [
        { t: '段 0x07C0 × 16', d: '= 0x7C00（段左移 4 位）', c: 'var(--blue)' },
        { t: '+ 偏移 0x0005', d: '物理地址 = 0x7C00 + 0x5 = 0x7C05', c: 'var(--green)' },
        { t: '可寻址范围', d: '0xFFFF×16+0xFFFF ≈ 1MB（20 位），不够 64 位用', c: 'var(--yellow)' }
    ];
    steps.forEach(function (s, i) {
        setTimeout(function () {
            var b = _g('rma-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + s.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + s.c + '">' + s.t + '</b> ' + s.d;
                b.appendChild(e);
            }
            _set('rma-result', s.t + ' ' + s.d);
        }, i * 850);
    });
};

// ==================== 保护模式 ====================
MiniSimulators.protMode = function (container) {
    container.innerHTML = _shell(
        '<b>保护模式</b>是 32 位中转站：从 1MB 跃到 4GB 寻址，引入特权级与 GDT 分段。PeachOS 先实→保，再从保护模式跳进 64 位长模式。',
        'pm',
        '<div id="pm-rows" style="display:flex;flex-direction:column;gap:5px;font-size:11px"></div>'
    );
    var rows = [
        { k: '寻址', real: '1MB（20 位）', prot: '4GB（32 位）' },
        { k: '保护', real: '无，可乱写', prot: '段限长/特权检查' },
        { k: '特权级', real: '无', prot: 'Ring0~3 分级' },
        { k: '去向', real: '—', prot: '再切到 long mode 得 64 位' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('pm-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'display:flex;gap:8px;background:rgba(0,0,0,.3);border-radius:4px;padding:6px 10px;font-family:var(--mono)';
                e.innerHTML = '<span style="width:54px;color:var(--text-dim)">' + r.k + '</span><span style="flex:1;color:var(--red)">' + r.real + '</span><span style="flex:1;color:var(--green)">' + r.prot + '</span>';
                b.appendChild(e);
            }
            _set('pm-result', r.k + '：实模式「' + r.real + '」→ 保护模式「' + r.prot + '」');
        }, i * 780);
    });
};

// ==================== 长模式 long mode ====================
MiniSimulators.longModeMini = function (container) {
    container.innerHTML = _shell(
        '<b>长模式</b>是 64 位真正的运行模式：48 位虚址、强制开分页、可用 rax/r8~r15。切换路径：实模式 → 保护模式 → 建四级页表 → 置 CR4.PAE / EFER.LME / CR0.PG。',
        'lm',
        '<div id="lm-track" style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;font-family:var(--mono);font-size:11px"></div>'
        + '<div id="lm-mode" style="text-align:center;margin-top:10px;font-size:13px;color:var(--text-muted)">当前模式：实模式 (16 位)</div>'
    );
    var stages = [
        { box: '实模式', mode: '实模式 (16 位)', c: 'var(--text-muted)' },
        { box: '保护模式', mode: '保护模式 (32 位)', c: 'var(--blue)' },
        { box: '建四级页表', mode: '保护模式 · 准备 PML4', c: 'var(--green)' },
        { box: 'PAE/LME/PG', mode: '长模式 (64 位) ✓', c: 'var(--purple)' }
    ];
    stages.forEach(function (s, i) {
        setTimeout(function () {
            var t = _g('lm-track');
            if (t) {
                var e = document.createElement('div');
                e.className = 'bounce-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border:1px solid ' + s.c + ';border-radius:6px;padding:6px 10px;color:' + s.c;
                e.textContent = (i + 1) + '. ' + s.box;
                t.appendChild(e);
            }
            _set('lm-mode', '当前模式：' + s.mode);
            _set('lm-result', '第 ' + (i + 1) + ' 步：' + s.box + ' → ' + s.mode);
        }, i * 850);
    });
};

// ==================== 特权级 Ring ====================
MiniSimulators.privRing = function (container) {
    _runRows(container, {
        prefix: 'ring',
        intro: 'CPU 用特权环隔离权限：<b>Ring0</b> 内核全权（可 lgdt/lidt/读写所有内存），<b>Ring3</b> 用户态受限，要服务须 <b>int 0x80</b> 陷入内核。',
        rows: [
            { html: '<b style="color:var(--green)">Ring 0</b> — 内核：执行特权指令、访问全部物理内存与页表', c: 'var(--green)', note: 'Ring0：内核态，最高权限' },
            { html: '<b style="color:var(--text-muted)">Ring 1/2</b> — PeachOS 未使用', c: 'var(--text-muted)', note: 'Ring1/2：保留，本系统不用' },
            { html: '<b style="color:var(--yellow)">Ring 3</b> — 用户程序：受限，不能直接碰硬件', c: 'var(--yellow)', note: 'Ring3：用户态，受保护' },
            { html: '<b style="color:var(--blue)">跨环</b> — 用户经 int 0x80 陷入 Ring0，CPU 从 TSS 取 rsp0 换内核栈', c: 'var(--blue)', note: '跨环切换由 TSS.rsp0 提供内核栈' }
        ]
    });
};

// ==================== GDT ====================
MiniSimulators.gdtMini = function (container) {
    _runRows(container, {
        prefix: 'gdt',
        intro: '全局描述符表 GDT 定义各段的<b>基址/限长/权限</b>。64 位代码段靠描述符里的 <b>L 位=1</b> 标记。lgdt 加载后段寄存器存的是指向表项的选择子。',
        rows: [
            { html: '<b style="color:var(--text-muted)">[0]</b> NULL 描述符（必须全 0，占位）', c: 'var(--text-muted)', note: 'GDT[0]：NULL，强制占位' },
            { html: '<b style="color:var(--blue)">[1] 0x08</b> 内核代码段 L=1（64 位）DPL=0 可执行', c: 'var(--blue)', note: 'GDT[1]：内核代码段，L 位=1 表示 64 位' },
            { html: '<b style="color:var(--green)">[2] 0x10</b> 内核数据段 DPL=0 可读写', c: 'var(--green)', note: 'GDT[2]：内核数据段' },
            { html: '<b style="color:var(--yellow)">[3..] 0x18/0x20</b> 用户代码/数据段 DPL=3', c: 'var(--yellow)', note: '用户段 DPL=3，供 Ring3 使用' }
        ]
    });
};

// ==================== 段选择子 ====================
MiniSimulators.segSelector = function (container) {
    container.innerHTML = _shell(
        '段选择子是 16 位值：高 13 位<b>索引</b> GDT 表项，bit2 是 TI，低 2 位是 <b>RPL</b> 请求特权级。用户代码段选择子常见 <b>0x1B</b>（索引 3，RPL=3）。',
        'sel',
        '<div style="text-align:center;font-family:var(--mono);font-size:13px;margin-bottom:8px">selector = <span style="color:var(--blue)">0x1B</span> (0000 0000 0001 1011b)</div>'
        + '<div id="sel-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: 'RPL (低2位)', d: '= 11b → 请求特权级 Ring3（用户态）', c: 'var(--yellow)' },
        { t: 'TI (bit2)', d: '= 0 → 查 GDT（非 LDT）', c: 'var(--purple)' },
        { t: '索引 (高13位)', d: '= 3 → 选中 GDT[3] = 用户代码段', c: 'var(--blue)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('sel-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> ' + r.d;
                b.appendChild(e);
            }
            _set('sel-result', r.t + ' ' + r.d);
        }, i * 820);
    });
};

// ==================== A20 地址线 ====================
MiniSimulators.a20Mini = function (container) {
    container.innerHTML = _shell(
        '历史遗留：<b>A20 地址线</b>默认关闭，超过 1MB 的地址会<b>回绕</b>到 0。须用 in/out 操作端口 <b>0x92</b> 打开它，64 位寻址才完整可用。',
        'a20',
        '<div style="text-align:center;font-family:var(--mono);font-size:12px;margin-bottom:6px">访问地址 0x100000 (1MB)</div>'
        + '<div style="text-align:center;font-size:13px" id="a20-state">A20 = <span style="color:var(--red)">关</span></div>'
        + '<div style="text-align:center;font-family:var(--mono);font-size:12px;margin-top:6px" id="a20-eff">实际访问 → ?</div>'
    );
    var steps = [
        { state: 'A20 = <span style="color:var(--red)">关</span>', eff: '实际访问 → 0x000000（回绕到 0！）', r: 'A20 关闭时第 21 位被屏蔽，1MB 地址回绕，数据写错位置' },
        { state: 'in al,0x92 → or al,2 → out 0x92,al', eff: '正在操作端口 0x92 第 1 位…', r: '通过端口 0x92 置位，启用 A20 地址线' },
        { state: 'A20 = <span style="color:var(--green)">开</span>', eff: '实际访问 → 0x100000（正确！）', r: 'A20 打开后可寻址 1MB 以上，长模式才能用满地址空间' }
    ];
    steps.forEach(function (s, i) {
        setTimeout(function () {
            _set('a20-state', s.state);
            _set('a20-eff', s.eff);
            _set('a20-result', s.r);
        }, i * 900);
    });
};

// ==================== 启动流程 ====================
MiniSimulators.bootSeq = function (container) {
    _runRows(container, {
        prefix: 'boot',
        intro: '开机启动链：<b>上电 → BIOS 自检 → 读第一个扇区到 0x7C00 → 校验末尾 0xAA55 → 跳入引导代码</b>。引导代码再切保护模式、长模式并加载内核。',
        interval: 760,
        rows: [
            { html: '<b style="color:var(--blue)">① 上电</b> — CPU 复位，从固化的 BIOS 入口开始执行', c: 'var(--blue)', note: '① CPU 复位，进入 BIOS' },
            { html: '<b style="color:var(--green)">② BIOS 自检</b> — POST 检测内存/设备，建立中断向量表', c: 'var(--green)', note: '② BIOS POST 自检' },
            { html: '<b style="color:var(--yellow)">③ 读引导扇区</b> — 把磁盘第 0 扇区 512B 读到 0x7C00', c: 'var(--yellow)', note: '③ 读 512 字节到 0x7C00' },
            { html: '<b style="color:var(--pink)">④ 校验 0xAA55</b> — 扇区最后两字节必须是 0x55 0xAA 才算有效引导', c: 'var(--pink)', note: '④ 末尾魔数 0xAA55 校验' },
            { html: '<b style="color:var(--purple)">⑤ 跳入执行</b> — jmp 0x7C00，引导代码开始切模式、加载内核', c: 'var(--purple)', note: '⑤ 跳到 0x7C00 执行引导' }
        ]
    });
};

/* =====================================================================
 * 分类三 · ⚡ 中断与端口
 * idtMini64 isrFrame64 picRemap int80Mini portIO
 * ===================================================================== */

// ==================== 64 位 IDT ====================
MiniSimulators.idtMini64 = function (container) {
    container.innerHTML = _shell(
        '长模式的中断描述符表 IDT：每项 <b>16 字节</b>（32 位时是 8 字节），把处理程序入口拆成 <b>64 位偏移</b>（offset_low/mid/high），含段选择子与门类型/DPL。lidt 加载后由中断号索引。',
        'idt64',
        '<div id="idt64-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: 'offset_low (2B)', d: '处理程序地址 bit0~15', c: 'var(--blue)' },
        { t: 'selector (2B)', d: '内核代码段选择子 0x08', c: 'var(--green)' },
        { t: 'ist+type_attr (2B)', d: 'IST 栈索引 + 0x8E 中断门 P=1 DPL=0', c: 'var(--yellow)' },
        { t: 'offset_mid (2B)', d: '处理程序地址 bit16~31', c: 'var(--purple)' },
        { t: 'offset_high (4B)', d: '处理程序地址 bit32~63（64 位特有）', c: 'var(--pink)' },
        { t: 'reserved (4B)', d: '保留清零，凑满 16 字节', c: 'var(--text-muted)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('idt64-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:5px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('idt64-result', r.t + '：' + r.d);
        }, i * 650);
    });
};

// ==================== 64 位中断栈帧 ====================
MiniSimulators.isrFrame64 = function (container) {
    container.innerHTML = _shell(
        '中断发生时，CPU 自动把现场压栈，再由内核保存通用寄存器（含 <b>r8~r15</b>）。返回用 <b>iretq</b> 弹回。64 位栈帧每项 8 字节。',
        'isr',
        '<div id="isr-stack" style="display:flex;flex-direction:column-reverse;gap:3px;font-family:var(--mono);font-size:11px;align-items:center"></div>'
        + '<div style="text-align:center;font-size:10px;color:var(--text-muted);margin-top:6px">↑ 栈从高地址向低地址增长，越靠下越后压入</div>'
    );
    var frame = [
        { t: 'ss', d: '中断前的栈段', c: 'var(--text-muted)' },
        { t: 'rsp', d: '中断前的栈指针', c: 'var(--text-muted)' },
        { t: 'rflags', d: '标志寄存器', c: 'var(--yellow)' },
        { t: 'cs', d: '中断前代码段', c: 'var(--blue)' },
        { t: 'rip', d: '中断前下一条指令地址（CPU 自动压这 5 项）', c: 'var(--green)' },
        { t: 'error code', d: '部分异常会再压错误码', c: 'var(--red)' },
        { t: 'r15…r8,rax…rdi', d: '内核手动 push 全部通用寄存器（64 位多了 r8~r15）', c: 'var(--purple)' }
    ];
    frame.forEach(function (f, i) {
        setTimeout(function () {
            var b = _g('isr-stack');
            if (b) {
                var e = document.createElement('div');
                e.className = 'bounce-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border:1px solid ' + f.c + ';border-radius:5px;padding:4px 12px;color:' + f.c + ';min-width:200px;text-align:center';
                e.innerHTML = '<b>' + f.t + '</b> <span style="color:var(--text-muted);font-size:10px">' + f.d + '</span>';
                b.appendChild(e);
            }
            _set('isr-result', '压入 ' + f.t + '：' + f.d);
        }, i * 700);
    });
};

// ==================== PIC 重映射 ====================
MiniSimulators.picRemap = function (container) {
    container.innerHTML = _shell(
        '8259 <b>PIC</b> 默认把 IRQ0~7 映射到中断号 0x08~0x0F，但这与 CPU 的异常向量（0~31）冲突。开机要把主/从 PIC <b>重映射</b>到 <b>0x20/0x28</b> 避开异常区。',
        'pic',
        '<div id="pic-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: '冲突', d: 'IRQ0(时钟) 默认 = 0x08，但 0x08 是 #DF 双重错误异常！', c: 'var(--red)' },
        { t: 'ICW1/ICW4', d: '向端口 0x20/0xA0 发初始化命令字，进入重映射', c: 'var(--yellow)' },
        { t: '主 PIC → 0x20', d: 'IRQ0~7 重映射到中断号 0x20~0x27', c: 'var(--blue)' },
        { t: '从 PIC → 0x28', d: 'IRQ8~15 重映射到中断号 0x28~0x2F', c: 'var(--green)' },
        { t: 'EOI', d: '处理完中断须向 PIC 写 0x20 发结束命令，否则不再来中断', c: 'var(--purple)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('pic-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('pic-result', r.t + '：' + r.d);
        }, i * 780);
    });
};

// ==================== int 0x80 软中断 ====================
MiniSimulators.int80Mini = function (container) {
    container.innerHTML = _shell(
        '用户程序无权直接做内核操作，需用 <b>int 0x80</b> 主动触发软中断陷入内核：把系统调用号放进寄存器，CPU 经 IDT[0x80] 跳到内核的统一入口分发。',
        'i80',
        '<div id="i80-track" style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;font-family:var(--mono);font-size:11px"></div>'
    );
    var steps = [
        { box: '用户态 Ring3', d: '准备系统调用号(如 1=print)与参数', c: 'var(--yellow)' },
        { box: 'int 0x80', d: '软中断指令，CPU 查 IDT[0x80]', c: 'var(--blue)' },
        { box: '切到 Ring0', d: 'CPU 从 TSS 取 rsp0 换内核栈，进入内核入口', c: 'var(--green)' },
        { box: '分发处理', d: '按调用号在系统调用表里找对应内核函数执行', c: 'var(--purple)' },
        { box: 'iretq 返回', d: '把返回值放 rax，iretq 回到用户态', c: 'var(--pink)' }
    ];
    steps.forEach(function (s, i) {
        setTimeout(function () {
            var t = _g('i80-track');
            if (t) {
                var e = document.createElement('div');
                e.className = 'bounce-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border:1px solid ' + s.c + ';border-radius:6px;padding:6px 10px;color:' + s.c;
                e.textContent = (i + 1) + '. ' + s.box;
                t.appendChild(e);
            }
            _set('i80-result', (i + 1) + '. ' + s.box + ' — ' + s.d);
        }, i * 820);
    });
};

// ==================== 端口 I/O ====================
MiniSimulators.portIO = function (container) {
    container.innerHTML = _shell(
        'x86 有独立的 I/O 地址空间，用 <b>in</b>/<b>out</b> 指令读写硬件端口寄存器（不同于读写内存）。如读键盘用端口 0x60，读磁盘状态用 0x1F7。',
        'pio',
        '<div id="pio-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: 'out 0x1F6, drive', d: '向磁盘端口写命令/参数（输出到设备）', c: 'var(--blue)' },
        { t: 'in al, 0x60', d: '从键盘数据端口读一个扫描码到 al（从设备输入）', c: 'var(--green)' },
        { t: 'in al, 0x1F7', d: '读磁盘状态端口，轮询 BSY/DRQ 位判断就绪', c: 'var(--yellow)' },
        { t: 'out 0x20, 0x20', d: '向 PIC 命令端口写 EOI，告知中断处理完毕', c: 'var(--purple)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('pio-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('pio-result', r.t + '：' + r.d);
        }, i * 780);
    });
};

/* =====================================================================
 * 分类四 · 🧠 内存与四级分页
 * memLayout64 e820Mini heapAlloc fourLevelMini vaddr48 pageEntry framebufferMem pixelRGB
 * ===================================================================== */

// ==================== 64 位内存布局 ====================
MiniSimulators.memLayout64 = function (container) {
    container.innerHTML = _shell(
        '64 位地址空间极大，内核把它划成功能区：低端放内核代码/数据，往上是堆，独立区域映射 <b>framebuffer 显存</b>，每个用户进程有自己的栈与映像。',
        'ml',
        '<div id="ml-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: '0x0000…0000', d: '内核代码段 .text（引导后加载到此）', c: 'var(--blue)' },
        { t: '…data/bss', d: '内核全局数据与未初始化区', c: 'var(--green)' },
        { t: 'heap', d: '内核堆，kmalloc 按块切分（向高地址增长）', c: 'var(--yellow)' },
        { t: 'framebuffer', d: '像素显存映射区，写像素即显示', c: 'var(--pink)' },
        { t: 'stack', d: '内核栈/各进程栈（向低地址增长）', c: 'var(--purple)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('ml-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('ml-result', r.t + '：' + r.d);
        }, i * 780);
    });
};

// ==================== E820 内存图 ====================
MiniSimulators.e820Mini = function (container) {
    container.innerHTML = _shell(
        '开机时用 BIOS <b>INT 0x15 / EAX=0xE820</b> 查询物理内存布局，得到一组 <b>{base, length, type}</b> 段：type=1 可用，其余为保留/ACPI 等。内核据此知道哪些内存能用。',
        'e820',
        '<div id="e820-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: '0x00000000 +0x9FC00', d: 'type=1 可用（低端常规内存）', c: 'var(--green)' },
        { t: '0x0009FC00 +0x400', d: 'type=2 保留（EBDA 扩展 BIOS 数据区）', c: 'var(--red)' },
        { t: '0x000F0000 +0x10000', d: 'type=2 保留（BIOS ROM）', c: 'var(--red)' },
        { t: '0x00100000 +大段', d: 'type=1 可用（1MB 以上主内存，内核主战场）', c: 'var(--green)' },
        { t: 'ACPI/MMIO 段', d: 'type=3/4 等：ACPI 表、设备映射，不能当普通内存', c: 'var(--yellow)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('e820-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('e820-result', r.t + '：' + r.d);
        }, i * 760);
    });
};

// ==================== 堆分配 ====================
MiniSimulators.heapAlloc = function (container) {
    container.innerHTML = _shell(
        '内核堆：把一大块内存切成固定大小的<b>块(block)</b>，用一张<b>占用表</b>标记每块空闲/占用。kmalloc 找连续空闲块、kfree 标回空闲。',
        'heap',
        '<div style="text-align:center;font-size:10px;color:var(--text-muted);margin-bottom:4px">块占用表（绿=空闲 红=占用）</div>'
        + '<div id="heap-cells" style="display:flex;gap:3px;justify-content:center;flex-wrap:wrap"></div>'
    );
    (function () {
        var box = _g('heap-cells');
        if (!box) return;
        for (var i = 0; i < 8; i++) {
            var c = document.createElement('div');
            c.id = 'heap-b' + i;
            c.style.cssText = 'width:30px;height:30px;border-radius:4px;border:1px solid var(--green);background:rgba(34,197,94,.18);font-family:var(--mono);font-size:9px;display:flex;align-items:center;justify-content:center;color:var(--green);transition:all .3s';
            c.textContent = i;
            box.appendChild(c);
        }
    })();
    var steps = [
        { mark: [0, 1, 2], r: 'kmalloc(3块)：找到 0~2 三个连续空闲块，标为占用' },
        { mark: [3, 4], r: 'kmalloc(2块)：继续分配 3~4 块' },
        { free: [0, 1, 2], r: 'kfree(第一次)：把 0~2 标回空闲，可被再次分配' },
        { mark: [5, 6, 7], r: 'kmalloc(3块)：分配尾部 5~7 块' }
    ];
    steps.forEach(function (s, i) {
        setTimeout(function () {
            (s.mark || []).forEach(function (idx) {
                var c = _g('heap-b' + idx);
                if (c) { c.style.background = 'rgba(239,68,68,.2)'; c.style.borderColor = 'var(--red)'; c.style.color = 'var(--red)'; }
            });
            (s.free || []).forEach(function (idx) {
                var c = _g('heap-b' + idx);
                if (c) { c.style.background = 'rgba(34,197,94,.18)'; c.style.borderColor = 'var(--green)'; c.style.color = 'var(--green)'; }
            });
            _set('heap-result', s.r);
        }, i * 850);
    });
};

// ==================== 四级页表 ====================
MiniSimulators.fourLevelMini = function (container) {
    container.innerHTML = _shell(
        '长模式分页是<b>四级</b>：<b>PML4 → PDPT → PD → PT</b>，每级一张表 <b>512 项</b>（512=2⁹）。CR3 指向 PML4，逐级查表最终得到物理页帧。比 32 位的两级多两层。',
        'fl',
        '<div id="fl-track" style="display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;font-family:var(--mono);font-size:11px"></div>'
    );
    var levels = [
        { n: 'CR3', d: '存最顶层 PML4 的物理基址', c: 'var(--text-muted)' },
        { n: 'PML4', d: '第 1 级，512 项，按虚址 bit39~47 取索引', c: 'var(--blue)' },
        { n: 'PDPT', d: '第 2 级，512 项，按 bit30~38 取索引', c: 'var(--green)' },
        { n: 'PD', d: '第 3 级，512 项，按 bit21~29 取索引', c: 'var(--yellow)' },
        { n: 'PT', d: '第 4 级，512 项，按 bit12~20 取索引 → 物理页帧', c: 'var(--purple)' }
    ];
    levels.forEach(function (s, i) {
        setTimeout(function () {
            var t = _g('fl-track');
            if (t) {
                if (i > 0) {
                    var arr = document.createElement('span');
                    arr.textContent = '→';
                    arr.style.color = 'var(--text-muted)';
                    t.appendChild(arr);
                }
                var e = document.createElement('div');
                e.className = 'bounce-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border:1px solid ' + s.c + ';border-radius:6px;padding:8px 10px;color:' + s.c + ';text-align:center';
                e.innerHTML = '<b>' + s.n + '</b>';
                t.appendChild(e);
            }
            _set('fl-result', s.n + '：' + s.d);
        }, i * 820);
    });
};

// ==================== 48 位虚址翻译 ====================
MiniSimulators.vaddr48 = function (container) {
    container.innerHTML = _shell(
        '长模式用 <b>48 位</b>虚拟地址，拆成 <b>9 + 9 + 9 + 9 + 12</b>：四个 9 位分别索引 PML4/PDPT/PD/PT（各 512 项），最后 12 位是 <b>页内偏移</b>（4KB 页）。',
        'va',
        '<div style="text-align:center;font-family:var(--mono);font-size:12px;margin-bottom:8px">虚址 0x0000_7F3A_2C01_5ABC</div>'
        + '<div id="va-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: 'bit47~39 (9位)', d: '→ PML4 索引（0~511），选 PML4 中一项', c: 'var(--blue)' },
        { t: 'bit38~30 (9位)', d: '→ PDPT 索引，选 PDPT 中一项', c: 'var(--green)' },
        { t: 'bit29~21 (9位)', d: '→ PD 索引，选 PD 中一项', c: 'var(--yellow)' },
        { t: 'bit20~12 (9位)', d: '→ PT 索引，选 PT 中一项 → 得物理页帧基址', c: 'var(--purple)' },
        { t: 'bit11~0 (12位)', d: '→ 页内偏移（0~4095），加到页帧基址得最终物理地址', c: 'var(--pink)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('va-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> ' + r.d;
                b.appendChild(e);
            }
            _set('va-result', r.t + ' ' + r.d);
        }, i * 800);
    });
};

// ==================== 页表项 ====================
MiniSimulators.pageEntry = function (container) {
    container.innerHTML = _shell(
        '每个页表项 8 字节(64 位)：高位放<b>物理页帧地址</b>(4KB 对齐，低 12 位恒 0 可复用)，低位是<b>标志</b>：P 存在、R/W 可写、U/S 用户可访问、NX 不可执行等。',
        'pe',
        '<div id="pe-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: 'bit0  P', d: 'Present：1=该页已映射在物理内存；0 访问触发缺页', c: 'var(--blue)' },
        { t: 'bit1  R/W', d: '0=只读，1=可读写', c: 'var(--green)' },
        { t: 'bit2  U/S', d: '0=仅内核(Ring0)，1=用户态可访问', c: 'var(--yellow)' },
        { t: 'bit12~51', d: '物理页帧基址（4KB 对齐）', c: 'var(--purple)' },
        { t: 'bit63 NX', d: 'No-Execute：1=该页数据不可当代码执行（安全位）', c: 'var(--pink)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('pe-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('pe-result', r.t + '：' + r.d);
        }, i * 780);
    });
};

// ==================== framebuffer 显存 ====================
MiniSimulators.framebufferMem = function (container) {
    container.innerHTML = _shell(
        '64 位 PeachOS 用<b>像素 framebuffer</b>（不是 0xB8000 文本显存）：屏幕是像素矩阵，像素 (x,y) 的内存地址 = <b>base + y × pitch + x × 4</b>，往那里写 RGB 即点亮。',
        'fb',
        '<div style="display:flex;gap:14px;justify-content:center;align-items:center;flex-wrap:wrap">'
        + '<div id="fb-grid" style="display:grid;grid-template-columns:repeat(6,16px);grid-template-rows:repeat(4,16px);gap:2px"></div>'
        + '<div style="font-family:var(--mono);font-size:11px;color:var(--text-dim)" id="fb-addr">addr = ?</div>'
        + '</div>'
    );
    (function () {
        var g = _g('fb-grid');
        if (!g) return;
        for (var i = 0; i < 24; i++) {
            var c = document.createElement('div');
            c.id = 'fb-px' + i;
            c.style.cssText = 'width:16px;height:16px;background:rgba(255,255,255,.06);border-radius:2px;transition:all .25s';
            g.appendChild(c);
        }
    })();
    var pitch = 6 * 4;
    var steps = [
        { idx: 1 * 6 + 2, x: 2, y: 1, color: 'var(--blue)' },
        { idx: 1 * 6 + 3, x: 3, y: 1, color: 'var(--green)' },
        { idx: 2 * 6 + 2, x: 2, y: 2, color: 'var(--yellow)' },
        { idx: 2 * 6 + 3, x: 3, y: 2, color: 'var(--pink)' }
    ];
    steps.forEach(function (s, i) {
        setTimeout(function () {
            var c = _g('fb-px' + s.idx);
            if (c) c.style.background = s.color;
            var addr = s.y * pitch + s.x * 4;
            _set('fb-addr', 'putpixel(' + s.x + ',' + s.y + ') → base + ' + addr + ' 字节');
            _set('fb-result', '像素(' + s.x + ',' + s.y + ')：地址 = base + ' + s.y + '×pitch + ' + s.x + '×4 = base+' + addr);
        }, i * 800);
    });
};

// ==================== RGB 像素 ====================
MiniSimulators.pixelRGB = function (container) {
    container.innerHTML = _shell(
        '一个像素由 <b>红/绿/蓝</b>三个分量组成（各 8 位 0~255），常按 32 位打包成 <b>0x00RRGGBB</b>。调三原色强度即可混出任意颜色。',
        'rgb',
        '<div style="display:flex;gap:16px;justify-content:center;align-items:center;flex-wrap:wrap">'
        + '<div id="rgb-swatch" style="width:60px;height:60px;border-radius:8px;border:1px solid var(--border);background:rgb(0,0,0)"></div>'
        + '<div style="font-family:var(--mono);font-size:12px" id="rgb-val">R=0 G=0 B=0</div>'
        + '</div>'
    );
    var steps = [
        { r: 255, g: 0, b: 0, hex: '0x00FF0000', t: '只开红分量 → 纯红' },
        { r: 0, g: 255, b: 0, hex: '0x0000FF00', t: '只开绿分量 → 纯绿' },
        { r: 0, g: 0, b: 255, hex: '0x000000FF', t: '只开蓝分量 → 纯蓝' },
        { r: 255, g: 200, b: 0, hex: '0x00FFC800', t: '红+绿混合 → 橙黄（三原色叠加）' }
    ];
    steps.forEach(function (s, i) {
        setTimeout(function () {
            var sw = _g('rgb-swatch');
            if (sw) sw.style.background = 'rgb(' + s.r + ',' + s.g + ',' + s.b + ')';
            _set('rgb-val', 'R=' + s.r + ' G=' + s.g + ' B=' + s.b + ' = ' + s.hex);
            _set('rgb-result', s.t + '（打包值 ' + s.hex + '）');
        }, i * 850);
    });
};

/* =====================================================================
 * 分类五 · 💾 磁盘与文件系统
 * ataLba sectorCluster diskStream gptMini fatTable vfsMini fileDescriptor pathParser
 * ===================================================================== */

// ==================== ATA/LBA 寻址 ====================
MiniSimulators.ataLba = function (container) {
    container.innerHTML = _shell(
        '<b>LBA</b> 把整块盘看作线性编号的扇区数组（0,1,2…），不用关心柱面/磁头。读盘时把 LBA 号拆字节写入 ATA 端口 <b>0x1F2~0x1F6</b>，再发读命令到 0x1F7。',
        'ata',
        '<div id="ata-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: 'out 0x1F2, 1', d: '扇区数 = 1（要读几个扇区）', c: 'var(--blue)' },
        { t: 'out 0x1F3, lba[0:7]', d: 'LBA 低 8 位', c: 'var(--green)' },
        { t: 'out 0x1F4/0x1F5', d: 'LBA 中/高 8 位', c: 'var(--green)' },
        { t: 'out 0x1F6, 0xE0|lba[24:27]', d: '驱动器号 + LBA 最高 4 位 + LBA 模式', c: 'var(--yellow)' },
        { t: 'out 0x1F7, 0x20', d: '发读命令；轮询状态后从 0x1F0 读 256 个字', c: 'var(--purple)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('ata-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('ata-result', r.t + '：' + r.d);
        }, i * 760);
    });
};

// ==================== 扇区与簇 ====================
MiniSimulators.sectorCluster = function (container) {
    container.innerHTML = _shell(
        '<b>扇区</b>(512 字节)是磁盘最小读写单位；文件系统为减少管理开销，把若干连续扇区打包成一个<b>簇</b>作为分配单位。一个 4KB 簇 = 8 个扇区。',
        'sc',
        '<div id="sc-grid" style="display:flex;gap:3px;justify-content:center;flex-wrap:wrap"></div>'
        + '<div style="text-align:center;font-size:10px;color:var(--text-muted);margin-top:6px" id="sc-cap">每个小格 = 1 扇区(512B)</div>'
    );
    (function () {
        var g = _g('sc-grid');
        if (!g) return;
        for (var i = 0; i < 8; i++) {
            var c = document.createElement('div');
            c.id = 'sc-s' + i;
            c.style.cssText = 'width:34px;height:24px;border:1px solid var(--border);border-radius:3px;background:rgba(0,0,0,.3);font-family:var(--mono);font-size:9px;display:flex;align-items:center;justify-content:center;color:var(--text-dim);transition:all .3s';
            c.textContent = 'S' + i;
            g.appendChild(c);
        }
    })();
    var steps = [
        { mark: [0, 1, 2, 3], color: 'var(--blue)', r: '簇 #0 = 扇区 S0~S3（4 个扇区打包）' },
        { mark: [4, 5, 6, 7], color: 'var(--green)', r: '簇 #1 = 扇区 S4~S7' },
        { msg: '文件最小占 1 簇：哪怕只写 1 字节，也占用整个簇（内部碎片）', r: '分配以簇为单位，故有内部碎片' }
    ];
    steps.forEach(function (s, i) {
        setTimeout(function () {
            (s.mark || []).forEach(function (idx) {
                var c = _g('sc-s' + idx);
                if (c) { c.style.background = s.color; c.style.borderColor = s.color; c.style.color = '#000'; }
            });
            if (s.msg) _set('sc-cap', s.msg);
            _set('sc-result', s.r);
        }, i * 900);
    });
};

// ==================== 磁盘流 ====================
MiniSimulators.diskStream = function (container) {
    container.innerHTML = _shell(
        '硬件只能按整扇区读，但上层想<b>按任意字节偏移</b>读。<b>磁盘流</b>在扇区之上做封装：把偏移 ÷ 512 得扇区号，余数定位扇区内位置，跨扇区自动读下一块。',
        'ds',
        '<div id="ds-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: 'stream_read(off=600, n=20)', d: '想从字节 600 起读 20 字节', c: 'var(--blue)' },
        { t: '600 / 512 = 1', d: '落在扇区 #1', c: 'var(--green)' },
        { t: '600 % 512 = 88', d: '扇区 #1 内偏移 88', c: 'var(--yellow)' },
        { t: '读扇区 #1 到缓冲', d: '从缓冲偏移 88 拷出字节；不够则继续读扇区 #2', c: 'var(--purple)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('ds-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('ds-result', r.t + '：' + r.d);
        }, i * 800);
    });
};

// ==================== GPT 分区表 ====================
MiniSimulators.gptMini = function (container) {
    container.innerHTML = _shell(
        '现代磁盘用 <b>GPT</b> 分区（取代旧 MBR）：LBA0 是保护性 MBR，<b>LBA1 是 GPT 头</b>（签名 "EFI PART"），后跟<b>分区项数组</b>，每项描述一个分区的起止 LBA 与类型 GUID，支持很多个分区。',
        'gpt',
        '<div id="gpt-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: 'LBA 0', d: '保护性 MBR（让旧工具不误删 GPT 盘）', c: 'var(--text-muted)' },
        { t: 'LBA 1', d: 'GPT 头：签名 "EFI PART" + 分区项位置/数量', c: 'var(--blue)' },
        { t: 'LBA 2…', d: '分区项数组：每项 128 字节，含起始/结束 LBA + 类型 GUID + 名称', c: 'var(--green)' },
        { t: '分区[0]', d: 'start=2048 end=… → 挂成虚拟盘 0:', c: 'var(--yellow)' },
        { t: '分区[1]', d: '又一段连续 LBA → 挂成虚拟盘 1:（GPT 支持多分区）', c: 'var(--purple)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('gpt-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('gpt-result', r.t + '：' + r.d);
        }, i * 780);
    });
};

// ==================== FAT 表 ====================
MiniSimulators.fatTable = function (container) {
    container.innerHTML = _shell(
        'FAT 文件系统用一张<b>簇链表</b>记录文件占用：FAT[簇号] 存「下一个簇号」，串成链；<b>0xFFFF</b>(EOF) 表示文件结束。读文件就是顺着链跳簇。',
        'fat',
        '<div id="fat-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: '目录项: 起始簇=2', d: '文件从簇 2 开始', c: 'var(--blue)' },
        { t: 'FAT[2] = 3', d: '簇 2 之后是簇 3', c: 'var(--green)' },
        { t: 'FAT[3] = 5', d: '簇 3 之后跳到簇 5（不必连续）', c: 'var(--yellow)' },
        { t: 'FAT[5] = 0xFFFF', d: 'EOF：文件到此结束。链路 2→3→5', c: 'var(--purple)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('fat-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('fat-result', r.t + '：' + r.d);
        }, i * 820);
    });
};

// ==================== VFS 虚拟文件系统 ====================
MiniSimulators.vfsMini = function (container) {
    container.innerHTML = _shell(
        '<b>VFS</b> 给上层统一的 fopen/fread/fclose 接口，下面挂多种具体文件系统（FAT16/FAT32…）。打开文件时 VFS 依次<b>问每个文件系统</b>「这盘是你的格式吗」，命中者接管。',
        'vfs',
        '<div id="vfs-track" style="display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;font-family:var(--mono);font-size:11px"></div>'
    );
    var steps = [
        { box: 'fopen("0:/a.txt")', d: '上层统一调用，不关心底层格式', c: 'var(--blue)' },
        { box: 'VFS 探测', d: '逐个问已注册文件系统的 resolve()', c: 'var(--yellow)' },
        { box: 'FAT16.resolve ✓', d: '某文件系统认出该盘格式，返回私有数据', c: 'var(--green)' },
        { box: '绑定后读写', d: '后续 fread 直接转发给命中的文件系统实现', c: 'var(--purple)' }
    ];
    steps.forEach(function (s, i) {
        setTimeout(function () {
            var t = _g('vfs-track');
            if (t) {
                var e = document.createElement('div');
                e.className = 'bounce-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border:1px solid ' + s.c + ';border-radius:6px;padding:6px 10px;color:' + s.c;
                e.textContent = (i + 1) + '. ' + s.box;
                t.appendChild(e);
            }
            _set('vfs-result', (i + 1) + '. ' + s.box + ' — ' + s.d);
        }, i * 850);
    });
};

// ==================== 文件描述符 ====================
MiniSimulators.fileDescriptor = function (container) {
    container.innerHTML = _shell(
        '打开文件返回一个<b>整数句柄(fd)</b>，它是内核<b>描述符表</b>的下标。表项记录该文件的位置/偏移/所属文件系统。之后 fread(fd) 用这个整数找回文件状态。',
        'fd',
        '<div id="fd-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: 'fd = fopen("0:/a.txt","r")', d: '内核在描述符表找空槽', c: 'var(--blue)' },
        { t: '分配槽位 → 返回 3', d: '0/1/2 常留给标准流，新文件得 fd=3', c: 'var(--green)' },
        { t: '表[3] = {fs, 私有, 偏移=0}', d: '槽里记下文件系统、私有数据、读写偏移', c: 'var(--yellow)' },
        { t: 'fread(3, ...)', d: '用整数 3 索引表项，定位真正的文件继续读', c: 'var(--purple)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('fd-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('fd-result', r.t + '：' + r.d);
        }, i * 800);
    });
};

// ==================== 路径解析 ====================
MiniSimulators.pathParser = function (container) {
    container.innerHTML = _shell(
        '路径解析把字符串 <b>"0:/dir/file.txt"</b> 拆成<b>驱动号 + 路径段链表</b>：冒号前是盘号，按 / 切分出各级目录名，串成链供逐级查找。',
        'pp',
        '<div style="text-align:center;font-family:var(--mono);font-size:13px;margin-bottom:8px">"0:/dir/file.txt"</div>'
        + '<div id="pp-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: '取盘号', d: '冒号前 "0" → 驱动号 0（@: 也可表示别的设备）', c: 'var(--blue)' },
        { t: '跳过 ":/"', d: '剩余 "dir/file.txt"', c: 'var(--green)' },
        { t: '按 / 切分', d: '段1="dir"，段2="file.txt"', c: 'var(--yellow)' },
        { t: '串成链表', d: 'root → "dir" → "file.txt"，供逐级目录查找', c: 'var(--purple)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('pp-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('pp-result', r.t + '：' + r.d);
        }, i * 800);
    });
};

/* =====================================================================
 * 分类六 · ⚙️ 任务·进程·程序
 * tssMini64 taskState64 contextSwitch64 processMini programLoad elfStruct
 * ===================================================================== */

// ==================== 64 位 TSS ====================
MiniSimulators.tssMini64 = function (container) {
    container.innerHTML = _shell(
        '长模式的 <b>TSS</b> 不再用于任务切换，而是存<b>特权级栈指针 rsp0/rsp1/rsp2</b> 与 IST 栈表。当用户态(Ring3)中断陷入内核(Ring0)，CPU 自动从 TSS 取 <b>rsp0</b> 当内核栈。',
        'tss',
        '<div id="tss-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: 'rsp0', d: 'Ring0 内核栈指针 ← 用户陷入内核时 CPU 取它', c: 'var(--green)' },
        { t: 'rsp1 / rsp2', d: 'Ring1/Ring2 栈（PeachOS 未用）', c: 'var(--text-muted)' },
        { t: 'IST1~7', d: '中断栈表：严重异常(如 #DF)切到独立干净栈', c: 'var(--yellow)' },
        { t: 'ltr 选择子', d: '用 ltr 指令把 GDT 里的 TSS 描述符加载进 CPU', c: 'var(--purple)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('tss-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('tss-result', r.t + '：' + r.d);
        }, i * 820);
    });
};

// ==================== 64 位任务现场 ====================
MiniSimulators.taskState64 = function (container) {
    container.innerHTML = _shell(
        '每个任务的<b>现场</b>是一套 64 位寄存器快照：rax~rdx、rsi/rdi、rbp/rsp、<b>r8~r15</b>，外加 rip/rflags/段寄存器。切换时把当前现场存进任务结构，再装入下一个任务的现场。',
        'ts',
        '<div id="ts-grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px"></div>'
    );
    var regs = ['rip', 'rflags', 'rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi',
        'rbp', 'rsp', 'r8', 'r9', 'r10', 'r11', 'r12', 'r13', 'r14', 'r15', 'cs', 'ss'];
    (function () {
        var g = _g('ts-grid');
        if (!g) return;
        regs.forEach(function (r) {
            var c = document.createElement('div');
            c.id = 'ts-' + r;
            c.style.cssText = 'background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;padding:4px;font-family:var(--mono);font-size:10px;text-align:center;color:var(--text-dim);transition:all .25s';
            c.textContent = r;
            g.appendChild(c);
        });
    })();
    var groups = [
        { regs: ['rip', 'rflags', 'cs', 'ss'], color: 'var(--blue)', r: '① 控制现场：rip 下条指令、rflags 标志、cs/ss 段' },
        { regs: ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'rbp', 'rsp'], color: 'var(--green)', r: '② 传统 8 个通用寄存器（含栈指针 rsp）' },
        { regs: ['r8', 'r9', 'r10', 'r11', 'r12', 'r13', 'r14', 'r15'], color: 'var(--purple)', r: '③ r8~r15：64 位新增，现场比 32 位多保存这 8 个' }
    ];
    groups.forEach(function (s, i) {
        setTimeout(function () {
            s.regs.forEach(function (r) {
                var c = _g('ts-' + r);
                if (c) { c.style.background = s.color; c.style.color = '#000'; c.style.borderColor = s.color; }
            });
            _set('ts-result', s.r);
        }, i * 950);
    });
};

// ==================== 上下文切换 ====================
MiniSimulators.contextSwitch64 = function (container) {
    container.innerHTML = _shell(
        '上下文切换：<b>保存</b>当前任务的 64 位寄存器现场 → <b>切换 CR3</b> 换到下一任务的页表 → <b>恢复</b>下一任务现场 → iretq 跳回它上次中断处继续跑。',
        'cs64',
        '<div id="cs64-track" style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;font-family:var(--mono);font-size:11px"></div>'
        + '<div style="text-align:center;margin-top:8px;font-size:12px" id="cs64-cur">当前运行：任务 A</div>'
    );
    var steps = [
        { box: '时钟中断', cur: '任务 A（被打断）', c: 'var(--yellow)' },
        { box: '保存 A 现场', cur: 'A 的 rax~r15/rip 存入 A 的任务结构', c: 'var(--blue)' },
        { box: '切 CR3 → B 页表', cur: '地址空间切到任务 B', c: 'var(--green)' },
        { box: '恢复 B 现场', cur: '装入 B 的寄存器快照', c: 'var(--purple)' },
        { box: 'iretq → 运行 B', cur: '任务 B（继续上次进度）', c: 'var(--pink)' }
    ];
    steps.forEach(function (s, i) {
        setTimeout(function () {
            var t = _g('cs64-track');
            if (t) {
                var e = document.createElement('div');
                e.className = 'bounce-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border:1px solid ' + s.c + ';border-radius:6px;padding:6px 9px;color:' + s.c;
                e.textContent = (i + 1) + '. ' + s.box;
                t.appendChild(e);
            }
            _set('cs64-cur', '当前：' + s.cur);
            _set('cs64-result', (i + 1) + '. ' + s.box + ' — ' + s.cur);
        }, i * 850);
    });
};

// ==================== 进程 ====================
MiniSimulators.processMini = function (container) {
    container.innerHTML = _shell(
        '<b>进程</b>是资源容器：拥有<b>独立页表</b>(私有虚拟地址空间)、内存映像(代码/数据/栈/堆)、文件句柄表与一个或多个任务。两个进程虚址相同但经各自页表映射到不同物理页，互不干扰。',
        'proc',
        '<div id="proc-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: '独立页表(CR3)', d: '私有 48 位虚址空间，与别的进程隔离', c: 'var(--blue)' },
        { t: '内存映像', d: '程序代码段 + 数据 + 栈 + 堆，映射进私有空间', c: 'var(--green)' },
        { t: '文件句柄表', d: '该进程打开的文件描述符集合', c: 'var(--yellow)' },
        { t: '任务(task)', d: '进程内的执行流，持有寄存器现场，由调度器轮转', c: 'var(--purple)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('proc-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('proc-result', r.t + '：' + r.d);
        }, i * 820);
    });
};

// ==================== 程序段加载 ====================
MiniSimulators.programLoad = function (container) {
    container.innerHTML = _shell(
        '加载程序：读 ELF → 为进程建页表 → 把各<b>可加载段</b>(代码/数据)按其虚址映射进进程空间 → 分配并映射栈 → 把入口地址设为任务的 rip → 调度运行。',
        'pl',
        '<div id="pl-track" style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;font-family:var(--mono);font-size:11px"></div>'
    );
    var steps = [
        { box: '读 ELF 文件', d: '从磁盘把程序读进内核缓冲', c: 'var(--blue)' },
        { box: '建进程页表', d: '为新进程分配独立 PML4', c: 'var(--green)' },
        { box: '映射代码/数据段', d: '把各 PT_LOAD 段映射到其指定虚址', c: 'var(--yellow)' },
        { box: '分配栈', d: '映射一段内存当用户栈，设 rsp', c: 'var(--purple)' },
        { box: 'rip = 入口', d: '把任务 rip 设为 ELF 入口地址，加入调度', c: 'var(--pink)' }
    ];
    steps.forEach(function (s, i) {
        setTimeout(function () {
            var t = _g('pl-track');
            if (t) {
                var e = document.createElement('div');
                e.className = 'bounce-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border:1px solid ' + s.c + ';border-radius:6px;padding:6px 9px;color:' + s.c;
                e.textContent = (i + 1) + '. ' + s.box;
                t.appendChild(e);
            }
            _set('pl-result', (i + 1) + '. ' + s.box + ' — ' + s.d);
        }, i * 820);
    });
};

// ==================== ELF64 结构 ====================
MiniSimulators.elfStruct = function (container) {
    container.innerHTML = _shell(
        '<b>ELF64</b> 是 64 位可执行格式：开头是 ELF 头（魔数 <b>0x7F E L F</b> + 类别=64 位 + <b>64 位入口地址 e_entry</b>），随后<b>程序头表</b>描述每个 PT_LOAD 可加载段（文件偏移→虚址、大小、权限）。',
        'elf',
        '<div id="elf-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: 'e_ident', d: '魔数 7F 45 4C 46("\\x7FELF") + EI_CLASS=2(64 位)', c: 'var(--blue)' },
        { t: 'e_entry (8B)', d: '程序入口虚址（64 位），加载后跳这里执行', c: 'var(--green)' },
        { t: 'e_phoff', d: '程序头表在文件中的偏移', c: 'var(--yellow)' },
        { t: 'Program Header', d: '每个 PT_LOAD：p_offset→p_vaddr，p_filesz/p_memsz，p_flags(RWX)', c: 'var(--purple)' },
        { t: '加载', d: '内核照程序头把段搬到 p_vaddr，再跳 e_entry', c: 'var(--pink)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('elf-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('elf-result', r.t + '：' + r.d);
        }, i * 800);
    });
};

/* =====================================================================
 * 分类七 · 🔧 容器·键盘·其它
 * structPacked linkedNode64 vectorMini bitmapFont keyboardScan keyBuffer
 * ===================================================================== */

// ==================== 紧凑结构体 ====================
MiniSimulators.structPacked = function (container) {
    container.innerHTML = _shell(
        'C 编译器默认会为结构体成员<b>对齐填充</b>，导致字节布局与硬件不符。用 <b>__attribute__((packed))</b> 取消填充，让结构体逐字节精确匹配 GDT 项/页表项/ELF 头等硬件格式。',
        'sp',
        '<div id="sp-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: 'struct { u8 a; u32 b; }', d: '默认对齐：a 后填 3 字节，总大小 8（含 3 字节空洞）', c: 'var(--red)' },
        { t: '问题', d: '硬件期望 a、b 紧挨（5 字节），多出的填充会让字段全部错位', c: 'var(--yellow)' },
        { t: '加 packed', d: '取消填充：a(1) + b(4) = 5 字节，紧凑无空洞', c: 'var(--green)' },
        { t: '用途', d: 'GDT 描述符、IDT 项、GPT 头、ELF 头都必须 packed', c: 'var(--purple)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('sp-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('sp-result', r.t + '：' + r.d);
        }, i * 820);
    });
};

// ==================== 链表节点 ====================
MiniSimulators.linkedNode64 = function (container) {
    container.innerHTML = _shell(
        '链表节点 = <b>数据 + next 指针</b>。64 位下指针是 8 字节，串起散落在内存各处的节点。内核用它管理进程链、空闲块链等。',
        'ln',
        '<div id="ln-track" style="display:flex;gap:4px;justify-content:center;align-items:center;flex-wrap:wrap;font-family:var(--mono);font-size:11px"></div>'
    );
    var nodes = [
        { v: '10', c: 'var(--blue)' },
        { v: '20', c: 'var(--green)' },
        { v: '30', c: 'var(--yellow)' },
        { v: 'NULL', c: 'var(--text-muted)' }
    ];
    nodes.forEach(function (s, i) {
        setTimeout(function () {
            var t = _g('ln-track');
            if (t) {
                if (i > 0) {
                    var arr = document.createElement('span');
                    arr.textContent = '→';
                    arr.style.color = 'var(--text-muted)';
                    t.appendChild(arr);
                }
                var e = document.createElement('div');
                e.className = 'bounce-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border:1px solid ' + s.c + ';border-radius:6px;padding:8px 10px;color:' + s.c + ';text-align:center';
                e.innerHTML = s.v === 'NULL' ? '<b>∅</b>' : '<b>' + s.v + '</b><div style="font-size:8px;color:var(--text-muted)">data|next</div>';
                t.appendChild(e);
            }
            if (s.v === 'NULL') _set('ln-result', '最后一个节点 next = NULL，标志链表结束');
            else _set('ln-result', '节点 data=' + s.v + '，next 指针(8 字节)指向下一个节点');
        }, i * 750);
    });
};

// ==================== 动态数组 vector ====================
MiniSimulators.vectorMini = function (container) {
    container.innerHTML = _shell(
        '<b>vector</b> 是按需扩容的通用数组：记录 count/capacity，存满时<b>申请更大内存→拷贝旧元素→释放旧块</b>，容量通常翻倍。它能存任意大小元素（按元素字节数寻址）。',
        'vec',
        '<div id="vec-cells" style="display:flex;gap:3px;justify-content:center;flex-wrap:wrap;min-height:30px"></div>'
        + '<div style="text-align:center;font-family:var(--mono);font-size:11px;margin-top:6px" id="vec-cap">count=0 capacity=2</div>'
    );
    var steps = [
        { add: 'A', count: 1, cap: 2, r: 'push A：count=1 ≤ cap=2，直接放', resize: false },
        { add: 'B', count: 2, cap: 2, r: 'push B：count=2 = cap，已满', resize: false },
        { add: 'C', count: 3, cap: 4, r: 'push C：满了 → 扩容到 4，拷贝 A/B 再放 C', resize: true },
        { add: 'D', count: 4, cap: 4, r: 'push D：count=4 ≤ cap=4，直接放', resize: false }
    ];
    var data = [];
    steps.forEach(function (s, i) {
        setTimeout(function () {
            data.push(s.add);
            var box = _g('vec-cells');
            if (box) {
                box.innerHTML = '';
                for (var k = 0; k < s.cap; k++) {
                    var c = document.createElement('div');
                    var filled = k < data.length;
                    c.style.cssText = 'width:30px;height:30px;border-radius:4px;border:1px solid ' + (filled ? 'var(--blue)' : 'var(--border)') + ';background:' + (filled ? 'rgba(0,229,255,.2)' : 'rgba(0,0,0,.2)') + ';font-family:var(--mono);font-size:12px;display:flex;align-items:center;justify-content:center;color:var(--blue)';
                    c.textContent = filled ? data[k] : '';
                    if (s.resize) c.className = 'bounce-in';
                    box.appendChild(c);
                }
            }
            _set('vec-cap', 'count=' + s.count + ' capacity=' + s.cap + (s.resize ? ' ← 扩容!' : ''));
            _set('vec-result', s.r);
        }, i * 900);
    });
};

// ==================== 位图字体 ====================
MiniSimulators.bitmapFont = function (container) {
    container.innerHTML = _shell(
        '图形模式没有现成文字，字符靠<b>位图字体</b>画：每个字符是一张点阵(如 8×8)，每行用一个字节表示，<b>bit=1 的位置点亮像素</b>。下面用 8×8 画字母 "H"。',
        'bf',
        '<div style="display:flex;gap:16px;justify-content:center;align-items:center;flex-wrap:wrap">'
        + '<div id="bf-grid" style="display:grid;grid-template-columns:repeat(8,14px);grid-template-rows:repeat(8,14px);gap:1px"></div>'
        + '<div style="font-family:var(--mono);font-size:11px;color:var(--text-dim)" id="bf-row">逐行扫描…</div>'
        + '</div>'
    );
    var glyph = [0x66, 0x66, 0x66, 0x7E, 0x66, 0x66, 0x66, 0x00];
    (function () {
        var g = _g('bf-grid');
        if (!g) return;
        for (var i = 0; i < 64; i++) {
            var c = document.createElement('div');
            c.id = 'bf-p' + i;
            c.style.cssText = 'width:14px;height:14px;background:rgba(255,255,255,.05);border-radius:2px;transition:all .2s';
            g.appendChild(c);
        }
    })();
    glyph.forEach(function (byte, row) {
        setTimeout(function () {
            var bits = '';
            for (var col = 0; col < 8; col++) {
                var on = (byte >> (7 - col)) & 1;
                bits += on ? '1' : '0';
                if (on) {
                    var c = _g('bf-p' + (row * 8 + col));
                    if (c) c.style.background = 'var(--green)';
                }
            }
            _set('bf-row', '第 ' + row + ' 行 0x' + byte.toString(16).toUpperCase().padStart(2, '0') + ' = ' + bits);
            _set('bf-result', '扫描第 ' + row + ' 行字节 0x' + byte.toString(16).toUpperCase() + '：bit=1 处点亮像素');
        }, row * 480);
    });
};

// ==================== PS2 扫描码 ====================
MiniSimulators.keyboardScan = function (container) {
    container.innerHTML = _shell(
        '按键不直接给 ASCII，而是产生 <b>PS/2 扫描码</b>：按下发<b>通码</b>，松开发<b>断码</b>(通码|0x80)。内核中断里读端口 0x60 拿到扫描码，再查表转成 ASCII。',
        'ks',
        '<div id="ks-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>'
    );
    var rows = [
        { t: '按下 A 键', d: '键盘产生通码 0x1E（make code）', c: 'var(--blue)' },
        { t: 'IRQ1 中断', d: 'in al, 0x60 从键盘数据端口读出 0x1E', c: 'var(--green)' },
        { t: '查表转换', d: "scancode→ascii 表：0x1E → 'a'（按下且无 shift）", c: 'var(--yellow)' },
        { t: '松开 A 键', d: '产生断码 0x9E = 0x1E | 0x80，内核据此知道是松开', c: 'var(--purple)' }
    ];
    rows.forEach(function (r, i) {
        setTimeout(function () {
            var b = _g('ks-rows');
            if (b) {
                var e = document.createElement('div');
                e.className = 'data-in';
                e.style.cssText = 'background:rgba(0,0,0,.3);border-left:3px solid ' + r.c + ';border-radius:0 4px 4px 0;padding:6px 10px';
                e.innerHTML = '<b style="color:' + r.c + '">' + r.t + '</b> — ' + r.d;
                b.appendChild(e);
            }
            _set('ks-result', r.t + '：' + r.d);
        }, i * 820);
    });
};

// ==================== 键盘环形缓冲 ====================
MiniSimulators.keyBuffer = function (container) {
    container.innerHTML = _shell(
        '中断里产出的按键先放进<b>环形缓冲区</b>：<b>写指针(tail)</b>入队、<b>读指针(head)</b>出队，指针到末尾<b>绕回</b>开头。用户态 read 慢一点也不丢键。',
        'kb',
        '<div id="kb-ring" style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap"></div>'
        + '<div style="text-align:center;font-family:var(--mono);font-size:11px;margin-top:6px" id="kb-ptr">head=0 tail=0</div>'
    );
    (function () {
        var g = _g('kb-ring');
        if (!g) return;
        for (var i = 0; i < 6; i++) {
            var c = document.createElement('div');
            c.id = 'kb-s' + i;
            c.style.cssText = 'width:32px;height:32px;border-radius:50%;border:1px solid var(--border);background:rgba(0,0,0,.3);font-family:var(--mono);font-size:11px;display:flex;align-items:center;justify-content:center;color:var(--text-dim);transition:all .3s';
            c.textContent = i;
            g.appendChild(c);
        }
    })();
    var steps = [
        { slot: 0, ch: 'H', head: 0, tail: 1, mode: 'in', r: '中断写入 H → 槽0，tail 前移到 1' },
        { slot: 1, ch: 'i', head: 0, tail: 2, mode: 'in', r: '中断写入 i → 槽1，tail 前移到 2' },
        { slot: 0, ch: '·', head: 1, tail: 2, mode: 'out', r: '用户 read 出队 H → head 前移到 1' },
        { slot: 2, ch: '!', head: 1, tail: 3, mode: 'in', r: '继续写入 !；tail 到末尾会绕回 0（环形）' }
    ];
    steps.forEach(function (s, i) {
        setTimeout(function () {
            var c = _g('kb-s' + s.slot);
            if (c) {
                c.textContent = s.ch;
                if (s.mode === 'in') { c.style.background = 'var(--green)'; c.style.color = '#000'; c.style.borderColor = 'var(--green)'; }
                else { c.style.background = 'rgba(0,0,0,.3)'; c.style.color = 'var(--text-dim)'; c.style.borderColor = 'var(--border)'; }
            }
            _set('kb-ptr', 'head=' + s.head + ' tail=' + s.tail);
            _set('kb-result', s.r);
        }, i * 880);
    });
};

/* =====================================================================
 * 标签表 · key → 中文按钮名（覆盖全部 48 个前置小模拟）
 * 取自 data.js PREREQUISITE_DATA 各 keyword 的 name 字段
 * ===================================================================== */
var PREREQ_SIM_LABELS = {
    // 🧮 CPU 与 64 位寄存器
    regs64: '64 位寄存器',
    segReg: '段寄存器',
    controlReg64: '控制寄存器',
    asmInstr64: 'x86-64 汇编指令',
    sysvAbi: 'System V AMD64 调用约定',
    byteOrder: '字节序',
    asciiTable64: 'ASCII 编码',
    // 🔁 模式与长模式
    realModeAddr: '实模式寻址',
    protMode: '保护模式',
    longModeMini: '长模式 long mode',
    privRing: '特权级 Ring',
    gdtMini: 'GDT 全局描述符表',
    segSelector: '段选择子',
    a20Mini: 'A20 地址线',
    bootSeq: '启动流程',
    // ⚡ 中断与端口
    idtMini64: '64 位 IDT',
    isrFrame64: '64 位中断栈帧',
    picRemap: 'PIC 重映射',
    int80Mini: 'int 0x80 软中断',
    portIO: '端口 I/O',
    // 🧠 内存与四级分页
    memLayout64: '64 位内存布局',
    e820Mini: 'E820 内存图',
    heapAlloc: '堆分配',
    fourLevelMini: '四级页表',
    vaddr48: '48 位虚址翻译',
    pageEntry: '页表项',
    framebufferMem: 'framebuffer 显存',
    pixelRGB: 'RGB 像素',
    // 💾 磁盘与文件系统
    ataLba: 'ATA/LBA 寻址',
    sectorCluster: '扇区与簇',
    diskStream: '磁盘流',
    gptMini: 'GPT 分区表',
    fatTable: 'FAT 表',
    vfsMini: 'VFS 虚拟文件系统',
    fileDescriptor: '文件描述符',
    pathParser: '路径解析',
    // ⚙️ 任务·进程·程序
    tssMini64: '64 位 TSS',
    taskState64: '64 位任务现场',
    contextSwitch64: '上下文切换',
    processMini: '进程',
    programLoad: '程序段加载',
    elfStruct: 'ELF64 结构',
    // 🔧 容器·键盘·其它
    structPacked: '紧凑结构体',
    linkedNode64: '链表节点',
    vectorMini: '动态数组 vector',
    bitmapFont: '位图字体',
    keyboardScan: 'PS2 扫描码',
    keyBuffer: '键盘环形缓冲'
};

if (typeof window !== 'undefined') {
    window.MiniSimulators = MiniSimulators;
    window.PREREQ_SIM_LABELS = PREREQ_SIM_LABELS;
}
