/**
 * 模块二 · 保护模式与 C 环境 —— 模拟器实现
 *
 * 知识点 → simulate 函数（与 data.js 完全一致）：
 *   what-is-pmode       → whatIsPmode      （概念课）
 *   switch-pmode        → switchPmode      （boot.asm 切换三步曲 + GDT）
 *   restructure-project → restructureProject（Makefile 编译/链接规则）
 *   a20-line            → a20Line          （boot.asm 端口 0x92 开 A20）
 *   cross-compiler      → crossCompiler    （概念课）
 *   load-32-kernel      → load32Kernel     （boot.asm 读盘到 0x100000）
 *   clean-object-files  → cleanObjectFiles （Makefile clean 规则）
 *   alignment-issues    → alignmentIssues  （linker.ld 段对齐布局）
 *   c-in-pmode          → cInPmode         （kernel.asm 交棒给 C）
 *
 * 框架 API 由 simulators-common.js / utils.js 提供：
 *   viz / setMetrics / codeHL / spd 为全局函数；
 *   $ / explain / State / flyBall 从 Utils 解构。
 */

/* ============ M2-01 什么是保护模式（概念课） ============ */
Simulators.whatIsPmode = function (mod) {
    const { $, explain, State } = Utils;
    explain('===== 什么是保护模式（Protected Mode） =====', 'info');
    explain('80386 引入的 32 位运行模式，是现代内核的根基。我们对比实模式逐项展开。', 'info');

    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:12px;margin-bottom:16px">
                <div id="pm-real" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:12px;background:rgba(0,0,0,.25)">
                    <div style="text-align:center;color:var(--text-dim);font-size:13px;margin-bottom:8px">实模式 (Real Mode)</div>
                    <div id="pm-real-body" style="font-size:12px;color:var(--text-muted);line-height:1.9"></div>
                </div>
                <div id="pm-prot" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:12px;background:rgba(0,0,0,.25)">
                    <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:8px">保护模式 (Protected Mode)</div>
                    <div id="pm-prot-body" style="font-size:12px;color:var(--text-dim);line-height:1.9"></div>
                </div>
            </div>
            <div id="pm-bar" class="viz-stage" style="height:40px;margin-bottom:12px"></div>
            <div id="pm-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">对比中…</div>
        </div>`);
    setMetrics(0, 0, '32-bit');

    const rows = [
        { hl: 6,        real: '寻址：20 位地址线 → 最多 1MB', prot: '寻址：32 位地址线 → 4GB 空间' },
        { hl: [8, 10],  real: '权限：无特权级，代码随意访问', prot: '特权级 Ring0~Ring3，越权触发 #GP' },
        { hl: [12, 13], real: '内存：段=地址×16，无保护',     prot: '段靠 GDT 描述：基址/限长/权限' },
        { hl: 14,       real: '进入：上电默认即实模式',       prot: '进入：lgdt → CR0.PE=1 → 远跳' }
    ];
    rows.forEach((r, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${r.prot}`, i === rows.length - 1 ? 'success' : 'info');
        codeHL(r.hl);
        if ($('pm-real-body')) $('pm-real-body').innerHTML += `<div class="data-in">· ${r.real}</div>`;
        if ($('pm-prot-body')) $('pm-prot-body').innerHTML += `<div class="data-in" style="color:var(--green)">✓ ${r.prot}</div>`;
        if ($('pm-status')) $('pm-status').textContent = r.prot;
        if ($('pm-bar')) Utils.flyBall($('pm-bar'), { dir: 'l2r', label: String(i + 1), color: 'var(--blue)', dur: '0.7s' });
        setMetrics(i + 1, undefined, '32-bit');
    }, spd(500 + i * 1000)));

    State.setTimeout(() => {
        explain('✓ 保护模式带来 4GB 寻址、特权级与内存保护，是 32 位内核能跑起来的前提。', 'success');
        if ($('pm-status')) $('pm-status').textContent = '✓ 这就是我们要切换过去的目标模式';
        codeHL();
        State.setRunning(mod, false);
    }, spd(500 + rows.length * 1000));
};

/* ============ M2-02 切换到保护模式（boot.asm 78-114） ============ */
Simulators.switchPmode = function (mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 切换到保护模式（切换三步曲） =====', 'info');
    explain('实模式下需：① 加载 GDT ② 置 CR0.PE=1 ③ 远跳刷新 CS，把 CPU 推进 32 位世界。', 'info');

    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;margin-bottom:14px">
                <div id="pm2-gdtr" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;background:rgba(0,0,0,.25)">
                    <div style="font-size:11px;color:var(--text-muted)">GDTR</div>
                    <div id="pm2-gdtr-v" style="font-family:var(--mono);font-size:13px;color:var(--text-dim)">空</div>
                </div>
                <div id="pm2-cr0" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;background:rgba(0,0,0,.25)">
                    <div style="font-size:11px;color:var(--text-muted)">CR0.PE</div>
                    <div id="pm2-cr0-v" style="font-family:var(--mono);font-size:13px;color:var(--text-dim)">0</div>
                </div>
                <div id="pm2-cs" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;background:rgba(0,0,0,.25)">
                    <div style="font-size:11px;color:var(--text-muted)">CPU 模式</div>
                    <div id="pm2-cs-v" style="font-family:var(--mono);font-size:13px;color:var(--yellow)">16-bit 实模式</div>
                </div>
            </div>
            <div id="pm2-pipe" class="viz-stage" style="height:44px;margin-bottom:12px"></div>
            <div id="pm2-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备切换…</div>
        </div>`);
    setMetrics(0, 0, '3 步');

    const steps = [
        { t: 'cli 关中断，lgdt 把 GDT 基址/限长装入 GDTR', hl: [2, 3], color: 'var(--purple)', go: () => {
            if ($('pm2-gdtr-v')) { $('pm2-gdtr-v').textContent = 'gdt_start'; $('pm2-gdtr-v').style.color = 'var(--purple)'; }
        } },
        { t: '读 cr0，or 0x1 置 PE 位，写回 cr0 → 进入保护模式', hl: [4, 6], color: 'var(--blue)', go: () => {
            if ($('pm2-cr0-v')) { $('pm2-cr0-v').textContent = '1'; $('pm2-cr0-v').style.color = 'var(--blue)'; }
        } },
        { t: 'jmp CODE_SEG:load32 远跳，刷新流水线与 CS', hl: 7, color: 'var(--green)', go: () => {
            if ($('pm2-cs-v')) { $('pm2-cs-v').textContent = '32-bit 保护模式'; $('pm2-cs-v').style.color = 'var(--green)'; }
        } },
        { t: 'GDT 描述符：限长(end-start-1) + 基址(start)', hl: [35, 37], color: 'var(--yellow)', go: () => {
            if ($('pm2-gdtr')) $('pm2-gdtr').style.borderColor = 'var(--yellow)';
        } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('pm2-status')) $('pm2-status').textContent = s.t;
        if ($('pm2-pipe')) flyBall($('pm2-pipe'), { dir: 'l2r', label: String(i + 1), color: s.color, dur: '0.8s' });
        s.go();
        setMetrics(i + 1, i + 1, '3 步');
    }, spd(600 + i * 1100)));

    State.setTimeout(() => {
        explain('✓ CPU 已进入 32 位保护模式，CS 指向 GDT 的代码段(0x08)。', 'success');
        if ($('pm2-status')) $('pm2-status').textContent = '✓ 已进入 32 位保护模式';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1100));
};

/* ============ M2-03 重构项目结构（Makefile 45-56） ============ */
Simulators.restructureProject = function (mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 重构项目结构（Makefile 分离编译再链接） =====', 'info');
    explain('引导器与内核拆成独立编译单元：各源文件单独编译为 .o，最后链接成 kernel.bin。', 'info');

    viz(`
        <div style="padding:16px">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:14px">
                <div id="pm3-src" style="border:1px solid var(--border);border-radius:8px;padding:10px;background:rgba(0,0,0,.25);min-width:120px">
                    <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px">源文件</div>
                    <div id="pm3-srclist" style="font-family:var(--mono);font-size:11px;line-height:1.8;color:var(--text-dim)">boot.asm<br>kernel.asm<br>kernel.c</div>
                </div>
                <div style="color:var(--text-muted)">→</div>
                <div id="pm3-obj" style="border:1px solid var(--border);border-radius:8px;padding:10px;background:rgba(0,0,0,.25);min-width:120px">
                    <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px">目标文件</div>
                    <div id="pm3-objlist" style="font-family:var(--mono);font-size:11px;line-height:1.8;color:var(--text-muted)">(待生成)</div>
                </div>
                <div style="color:var(--text-muted)">→</div>
                <div id="pm3-bin" style="border:1px solid var(--border);border-radius:8px;padding:10px;background:rgba(0,0,0,.25);min-width:110px;text-align:center">
                    <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px">产物</div>
                    <div id="pm3-binv" style="font-family:var(--mono);font-size:12px;color:var(--text-muted)">—</div>
                </div>
            </div>
            <div id="pm3-pipe" class="viz-stage" style="height:40px;margin-bottom:12px"></div>
            <div id="pm3-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备构建…</div>
        </div>`);
    setMetrics(0, 0, '分离编译');

    const steps = [
        { t: 'nasm -f bin 编译 boot.asm → boot.bin（引导扇区独立）', hl: [5, 6], obj: 'boot.bin' },
        { t: 'nasm -f elf 编译 kernel.asm → kernel.asm.o（保留符号 -g）', hl: [8, 9], obj: 'kernel.asm.o' },
        { t: 'i686-elf-gcc 编译 kernel.c → kernel.o（交叉编译器）', hl: [11, 12], obj: 'kernel.o' },
        { t: 'ld 重定位 + gcc 按 linker.ld 链接 → kernel.bin', hl: [1, 3], obj: '__link__' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('pm3-status')) $('pm3-status').textContent = s.t;
        if ($('pm3-pipe')) flyBall($('pm3-pipe'), { dir: 'l2r', label: 'o', color: 'var(--purple)', dur: '0.8s' });
        if (s.obj === '__link__') {
            if ($('pm3-binv')) { $('pm3-binv').textContent = 'kernel.bin'; $('pm3-binv').style.color = 'var(--green)'; }
            if ($('pm3-bin')) $('pm3-bin').style.borderColor = 'var(--green)';
        } else if ($('pm3-objlist')) {
            if ($('pm3-objlist').textContent.indexOf('待生成') >= 0) $('pm3-objlist').innerHTML = '';
            $('pm3-objlist').innerHTML += `<div class="data-in" style="color:var(--blue)">${s.obj}</div>`;
        }
        setMetrics(i + 1, i + 1, '分离编译');
    }, spd(600 + i * 1100)));

    State.setTimeout(() => {
        explain('✓ 各子系统独立编译为 .o，再统一链接，几十个文件得以协作。', 'success');
        if ($('pm3-status')) $('pm3-status').textContent = '✓ 构建完成：boot.bin + kernel.bin';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1100));
};

/* ============ M2-04 启用 A20 地址线（boot.asm 116-128） ============ */
Simulators.a20Line = function (mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 启用 A20 地址线 =====', 'info');
    explain('A20 默认关闭是 8086 兼容遗留：地址会在 1MB 处回绕。通过端口 0x92 第 1 位打开它。', 'info');

    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:12px;margin-bottom:14px">
                <div style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;background:rgba(0,0,0,.25)">
                    <div style="font-size:11px;color:var(--text-muted)">端口 0x92 (bit1)</div>
                    <div id="pm4-bit" style="font-family:var(--mono);font-size:18px;color:var(--red)">0</div>
                </div>
                <div style="flex:2;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;background:rgba(0,0,0,.25)">
                    <div style="font-size:11px;color:var(--text-muted)">地址 0x100000 访问结果</div>
                    <div id="pm4-addr" style="font-family:var(--mono);font-size:14px;color:var(--red)">回绕到 0x00000（1MB 处折返）</div>
                </div>
            </div>
            <div id="pm4-pipe" class="viz-stage" style="height:40px;margin-bottom:12px"></div>
            <div id="pm4-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">A20 关闭中…</div>
        </div>`);
    setMetrics(0, 0, 'port 0x92');

    const steps = [
        { t: 'in al, 0x92 — 读系统控制端口 0x92 当前值', hl: 11, color: 'var(--blue)' },
        { t: 'or al, 2 — 置第 1 位(bit1)=1，准备打开 A20', hl: 12, color: 'var(--yellow)', go: () => {
            if ($('pm4-bit')) { $('pm4-bit').textContent = '1'; $('pm4-bit').style.color = 'var(--yellow)'; }
        } },
        { t: 'out 0x92, al — 写回端口，A20 正式开启', hl: 13, color: 'var(--green)', go: () => {
            if ($('pm4-bit')) $('pm4-bit').style.color = 'var(--green)';
            if ($('pm4-addr')) { $('pm4-addr').textContent = '正确访问 1MB 以上内存 ✓'; $('pm4-addr').style.color = 'var(--green)'; }
        } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('pm4-status')) $('pm4-status').textContent = s.t;
        if ($('pm4-pipe')) flyBall($('pm4-pipe'), { dir: 'l2r', label: String(i + 1), color: s.color, dur: '0.8s' });
        if (s.go) s.go();
        setMetrics(i + 1, i + 1, 'port 0x92');
    }, spd(600 + i * 1100)));

    State.setTimeout(() => {
        explain('✓ A20 已打开，1MB 以上地址不再回绕，可把内核装到 0x100000。', 'success');
        if ($('pm4-status')) $('pm4-status').textContent = '✓ A20 已启用';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1100));
};

/* ============ M2-05 构建交叉编译器（概念课） ============ */
Simulators.crossCompiler = function (mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 构建交叉编译器（i686-elf-gcc） =====', 'info');
    explain('宿主 gcc 会链接宿主 libc 与启动代码，不能用于裸机；需自建 i686-elf 工具链。', 'info');

    viz(`
        <div style="padding:16px">
            <div id="pm5-steps" style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px"></div>
            <div id="pm5-pipe" class="viz-stage" style="height:40px;margin-bottom:12px"></div>
            <div class="mini-progress"><div id="pm5-bar" class="mini-progress-fill" style="width:0%"></div></div>
            <div id="pm5-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备构建工具链…</div>
        </div>`);
    setMetrics(0, 0, 'i686-elf');

    const steps = [
        { t: '配置目标三元组 i686-elf，编译 binutils（as / ld）', hl: [4, 6] },
        { t: '编译 GCC 的 C 前端 + libgcc（--without-headers）', hl: [10, 12] },
        { t: 'install-gcc 安装交叉编译器到 $PREFIX/bin', hl: 13 },
        { t: '用 i686-elf-gcc -ffreestanding -nostdlib 编内核', hl: 16 }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('pm5-steps')) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = 'background:rgba(168,85,247,.10);border-left:3px solid var(--purple);border-radius:0 6px 6px 0;padding:6px 10px;font-size:12px';
            e.textContent = `${i + 1}. ${s.t}`;
            $('pm5-steps').appendChild(e);
        }
        if ($('pm5-pipe')) flyBall($('pm5-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--purple)', dur: '0.8s' });
        if ($('pm5-bar')) $('pm5-bar').style.width = Math.round(((i + 1) / steps.length) * 100) + '%';
        if ($('pm5-status')) $('pm5-status').textContent = s.t;
        setMetrics(i + 1, undefined, 'i686-elf');
    }, spd(600 + i * 1000)));

    State.setTimeout(() => {
        explain('✓ 交叉编译器就绪，从此可用 C 写不依赖宿主 OS 的裸机内核。', 'success');
        if ($('pm5-status')) $('pm5-status').textContent = '✓ i686-elf 工具链构建完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

/* ============ M2-06 加载 32 位内核（boot.asm 130-137） ============ */
Simulators.load32Kernel = function (mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 加载 32 位内核到 0x100000 =====', 'info');
    explain('保护模式下用 ATA 驱动把内核从磁盘搬到 1MB(0x100000)，再远跳过去执行。', 'info');

    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;margin-bottom:14px">
                <div style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;background:rgba(0,0,0,.25)">
                    <div style="font-size:11px;color:var(--text-muted)">EAX (起始 LBA)</div>
                    <div id="pm6-eax" style="font-family:var(--mono);font-size:14px;color:var(--text-dim)">—</div>
                </div>
                <div style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;background:rgba(0,0,0,.25)">
                    <div style="font-size:11px;color:var(--text-muted)">ECX (扇区数)</div>
                    <div id="pm6-ecx" style="font-family:var(--mono);font-size:14px;color:var(--text-dim)">—</div>
                </div>
                <div style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;background:rgba(0,0,0,.25)">
                    <div style="font-size:11px;color:var(--text-muted)">EDI (目标地址)</div>
                    <div id="pm6-edi" style="font-family:var(--mono);font-size:14px;color:var(--text-dim)">—</div>
                </div>
            </div>
            <div id="pm6-pipe" class="viz-stage" style="height:44px;margin-bottom:10px"></div>
            <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-muted);margin-bottom:6px">
                <span>💽 磁盘扇区 1+</span><span id="pm6-mem-tag">🧠 内存 0x100000</span>
            </div>
            <div id="pm6-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备装载…</div>
        </div>`);
    setMetrics(0, 0, 'O(扇区数)');

    const steps = [
        { t: 'mov eax, 1 — 起始 LBA=1（boot 扇区之后）', hl: 2, go: () => { if ($('pm6-eax')) { $('pm6-eax').textContent = '1'; $('pm6-eax').style.color = 'var(--blue)'; } } },
        { t: 'mov ecx, 100 — 要读取 100 个扇区', hl: 3, go: () => { if ($('pm6-ecx')) { $('pm6-ecx').textContent = '100'; $('pm6-ecx').style.color = 'var(--blue)'; } } },
        { t: 'mov edi, 0x0100000 — 目标内存 = 1MB', hl: 4, go: () => { if ($('pm6-edi')) { $('pm6-edi').textContent = '0x100000'; $('pm6-edi').style.color = 'var(--yellow)'; } } },
        { t: 'call ata_lba_read — ATA 驱动逐扇区读入', hl: 7, fly: true },
        { t: 'jmp CODE_SEG:0x0100000 — 跳到 1MB 执行内核', hl: 8, go: () => { if ($('pm6-mem-tag')) $('pm6-mem-tag').style.color = 'var(--green)'; } }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('pm6-status')) $('pm6-status').textContent = s.t;
        if (s.go) s.go();
        if (s.fly && $('pm6-pipe')) {
            flyBall($('pm6-pipe'), { dir: 'l2r', label: 'K', color: 'var(--green)', dur: '0.9s' });
            State.setTimeout(() => { if ($('pm6-pipe')) flyBall($('pm6-pipe'), { dir: 'l2r', label: 'K', color: 'var(--green)', dur: '0.9s', top: '60%' }); }, spd(250));
        } else if ($('pm6-pipe')) {
            flyBall($('pm6-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--blue)', dur: '0.8s' });
        }
        setMetrics(i + 1, (i + 1) * 100, 'O(扇区数)');
    }, spd(600 + i * 1050)));

    State.setTimeout(() => {
        explain('✓ 内核已读入 0x100000 并跳转执行；编译时保留 -g 调试符号便于 gdb。', 'success');
        if ($('pm6-status')) $('pm6-status').textContent = '✓ 内核装载并跳转完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1050));
};

/* ============ M2-07 清理目标文件（Makefile 156-166） ============ */
Simulators.cleanObjectFiles = function (mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 清理目标文件（make clean） =====', 'info');
    explain('陈旧的 .o / .bin 会污染链接结果。clean 规则把构建产物全部删除，回到干净状态。', 'info');

    viz(`
        <div style="padding:16px">
            <div id="pm7-files" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:14px">
                <span class="pm7-f" data-k="user" style="font-family:var(--mono);font-size:11px;padding:5px 9px;border:1px solid var(--border);border-radius:6px;background:rgba(0,0,0,.25)">programs/*.o</span>
                <span class="pm7-f" data-k="boot" style="font-family:var(--mono);font-size:11px;padding:5px 9px;border:1px solid var(--border);border-radius:6px;background:rgba(0,0,0,.25)">boot.bin</span>
                <span class="pm7-f" data-k="boot" style="font-family:var(--mono);font-size:11px;padding:5px 9px;border:1px solid var(--border);border-radius:6px;background:rgba(0,0,0,.25)">kernel.bin</span>
                <span class="pm7-f" data-k="boot" style="font-family:var(--mono);font-size:11px;padding:5px 9px;border:1px solid var(--border);border-radius:6px;background:rgba(0,0,0,.25)">os.bin</span>
                <span class="pm7-f" data-k="files" style="font-family:var(--mono);font-size:11px;padding:5px 9px;border:1px solid var(--border);border-radius:6px;background:rgba(0,0,0,.25)">build/*.o</span>
                <span class="pm7-f" data-k="full" style="font-family:var(--mono);font-size:11px;padding:5px 9px;border:1px solid var(--border);border-radius:6px;background:rgba(0,0,0,.25)">kernelfull.o</span>
            </div>
            <div id="pm7-pipe" class="viz-stage" style="height:40px;margin-bottom:12px"></div>
            <div id="pm7-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备清理…</div>
        </div>`);
    setMetrics(0, 0, 'make clean');

    function wipe(k) {
        if (typeof document === 'undefined') return;
        const els = document.querySelectorAll('.pm7-f[data-k="' + k + '"]');
        for (let i = 0; i < els.length; i++) {
            els[i].style.opacity = '0.25';
            els[i].style.textDecoration = 'line-through';
            els[i].style.borderColor = 'var(--red)';
            els[i].style.color = 'var(--red)';
        }
    }
    const steps = [
        { t: 'user_programs_clean：进入各 programs 子目录 make clean', hl: [1, 4], k: 'user' },
        { t: 'rm -rf boot.bin / kernel.bin / os.bin', hl: [7, 9], k: 'boot' },
        { t: 'rm -rf ${FILES}：删除所有中间 .o', hl: 10, k: 'files' },
        { t: 'rm -rf kernelfull.o：删除链接中间产物', hl: 11, k: 'full' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('pm7-status')) $('pm7-status').textContent = s.t;
        if ($('pm7-pipe')) flyBall($('pm7-pipe'), { dir: 'r2l', label: '🗑', color: 'var(--red)', dur: '0.8s' });
        wipe(s.k);
        setMetrics(i + 1, i + 1, 'make clean');
    }, spd(600 + i * 1050)));

    State.setTimeout(() => {
        explain('✓ 构建目录已清空，下次 make 从干净状态重新编译，避免陈旧目标文件干扰。', 'success');
        if ($('pm7-status')) $('pm7-status').textContent = '✓ 清理完成，构建环境干净';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1050));
};

/* ============ M2-08 处理对齐问题（linker.ld 32-62） ============ */
Simulators.alignmentIssues = function (mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 处理对齐问题（链接脚本控制段布局） =====', 'info');
    explain('内核从 1MB 装载，各段需 4KB 对齐，且汇编入口(.asm)必须紧随 .text，否则跳进去会跑飞。', 'info');

    viz(`
        <div style="padding:16px">
            <div style="font-size:11px;color:var(--text-muted);margin-bottom:8px">内存布局（基址 0x100000，每段 ALIGN 4096）：</div>
            <div id="pm8-layout" style="display:flex;flex-direction:column;gap:4px;margin-bottom:14px"></div>
            <div id="pm8-pipe" class="viz-stage" style="height:38px;margin-bottom:12px"></div>
            <div id="pm8-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备布局…</div>
        </div>`);
    setMetrics(0, 0, 'ALIGN 4096');

    const segs = [
        { name: '.text  (C 代码)',   addr: '0x100000', hl: [6, 8],   color: 'var(--blue)' },
        { name: '.asm   (汇编入口)', addr: '0x101000', hl: [11, 13], color: 'var(--purple)' },
        { name: '.rodata',          addr: '0x102000', hl: [16, 19], color: 'var(--yellow)' },
        { name: '.data',            addr: '0x103000', hl: [21, 24], color: 'var(--green)' },
        { name: '.bss   (COMMON)',  addr: '0x104000', hl: [26, 29], color: 'var(--pink)' }
    ];
    segs.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. 段 ${s.name} 对齐放在 ${s.addr}`, 'info');
        codeHL(s.hl);
        if ($('pm8-layout')) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = `display:flex;justify-content:space-between;align-items:center;border:1px solid ${s.color};border-left:4px solid ${s.color};border-radius:6px;padding:7px 12px;background:rgba(0,0,0,.25)`;
            e.innerHTML = `<span style="font-family:var(--mono);font-size:12px;color:${s.color}">${s.name}</span><span style="font-family:var(--mono);font-size:11px;color:var(--text-muted)">${s.addr}</span>`;
            $('pm8-layout').appendChild(e);
        }
        if ($('pm8-pipe')) flyBall($('pm8-pipe'), { dir: 'l2r', label: String(i + 1), color: s.color, dur: '0.7s' });
        if ($('pm8-status')) $('pm8-status').textContent = `放置 ${s.name} @ ${s.addr}`;
        setMetrics(i + 1, undefined, 'ALIGN 4096');
    }, spd(500 + i * 950)));

    State.setTimeout(() => {
        explain('✓ ENTRY(_start) 指定入口，OUTPUT_FORMAT(binary) 产出纯二进制；各段 4KB 对齐排好，跳进内核不再跑飞。', 'success');
        codeHL([1, 2]);
        if ($('pm8-status')) $('pm8-status').textContent = '✓ 段布局完成，入口 _start 就位';
        State.setRunning(mod, false);
    }, spd(500 + segs.length * 950));
};

/* ============ M2-09 保护模式下运行 C 代码（kernel.asm 30-66） ============ */
Simulators.cInPmode = function (mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 保护模式下运行 C 代码（asm 交棒给 C） =====', 'info');
    explain('kernel.asm 的 _start 先初始化段寄存器与栈、重映射 PIC，最后 call kernel_main 进入 C。', 'info');

    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;margin-bottom:14px">
                <div id="pm9-asm" style="flex:1;border:1px solid var(--purple);border-radius:8px;padding:12px;background:rgba(168,85,247,.08)">
                    <div style="text-align:center;color:var(--purple);font-size:13px;margin-bottom:8px">kernel.asm（_start）</div>
                    <div id="pm9-asm-body" style="font-size:12px;color:var(--text-dim);line-height:1.9;min-height:90px"></div>
                </div>
                <div id="pm9-arrow" style="display:flex;align-items:center;color:var(--text-muted);font-size:20px">→</div>
                <div id="pm9-c" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:12px;background:rgba(0,0,0,.25)">
                    <div style="text-align:center;color:var(--text-muted);font-size:13px;margin-bottom:8px">kernel_main（C）</div>
                    <div id="pm9-c-body" style="font-size:12px;color:var(--text-muted);line-height:1.9;min-height:90px;text-align:center;padding-top:24px">等待交棒…</div>
                </div>
            </div>
            <div id="pm9-pipe" class="viz-stage" style="height:40px;margin-bottom:12px"></div>
            <div id="pm9-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">汇编入口准备中…</div>
        </div>`);
    setMetrics(0, 0, 'asm→C');

    const steps = [
        { t: 'extern kernel_main：声明将调用的 C 函数', hl: 5 },
        { t: '用 DATA_SEG(0x10) 初始化 ds/es/fs/gs/ss', hl: [11, 16] },
        { t: 'mov ebp/esp = 0x00200000：建立 C 运行栈', hl: [17, 18] },
        { t: '重映射主 PIC：中断向量挪到 0x20 起', hl: [21, 32] },
        { t: 'call kernel_main：正式进入 C 世界', hl: 35, hand: true }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('pm9-status')) $('pm9-status').textContent = s.t;
        if ($('pm9-asm-body')) $('pm9-asm-body').innerHTML += `<div class="data-in">· ${s.t}</div>`;
        if (s.hand) {
            if ($('pm9-pipe')) flyBall($('pm9-pipe'), { dir: 'l2r', label: 'C', color: 'var(--green)', dur: '0.9s' });
            if ($('pm9-c-body')) { $('pm9-c-body').innerHTML = 'void kernel_main()<br>✓ C 代码开始执行'; $('pm9-c-body').style.color = 'var(--green)'; }
            if ($('pm9-c')) $('pm9-c').style.borderColor = 'var(--green)';
            if ($('pm9-arrow')) $('pm9-arrow').style.color = 'var(--green)';
        } else if ($('pm9-pipe')) {
            flyBall($('pm9-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--purple)', dur: '0.7s' });
        }
        setMetrics(i + 1, i + 1, 'asm→C');
    }, spd(600 + i * 1050)));

    State.setTimeout(() => {
        explain('✓ 段寄存器与栈就绪后 call kernel_main，完成从汇编到 C 的交接，之后即可用 C 写内核。', 'success');
        if ($('pm9-status')) $('pm9-status').textContent = '✓ 已进入 C 的 kernel_main';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1050));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
