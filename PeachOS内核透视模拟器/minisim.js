/**
 * PeachOS 内核透视模拟器 · 前置知识小模拟器集合
 *
 * 每个前置概念对应一个函数，函数名与 data.js 中 PREREQUISITE_DATA 各项的 sim 字段一致。
 * 函数接收 container DOM，渲染交互式动画演示，帮助理解内核源码所需的基石概念。
 *
 * 结构约定：
 *   MiniSimulators.<名称>      -> function(container){ container.innerHTML = miniWrap(...) }  // 渲染
 *   MiniSimulators._<名称>Anim -> function(){...}                                           // 配套动画
 *   PREREQ_SIM_LABELS        : { key -> 按钮中文名 }                                       // 标签表
 *
 * 说明：本文件允许使用裸 setTimeout 做简化动画（check.py 第 5 项对 minisim.js 豁免）。
 */

const MiniSimulators = {};

function miniWrap(html, actions = '') {
    return `<div class="mini-sim">${html}${actions ? `<div class="mini-actions">${actions}</div>` : ''}</div>`;
}

function miniBall(container, opts = {}) {
    if (!container) return;
    const b = document.createElement('div');
    b.className = 'mini-ball';
    b.textContent = opts.label || '•';
    b.style.background = opts.color || 'var(--blue)';
    b.style.color = opts.text || '#000';
    b.style.setProperty('--dur', opts.dur || '1s');
    b.style.top = opts.top !== undefined ? opts.top : '50%';
    b.style.transform = 'translateY(-50%)';
    container.appendChild(b);
    setTimeout(() => b.remove(), parseFloat((opts.dur || '1s').replace('s', '')) * 1000);
    return b;
}

function miniSet(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

/* =====================================================================
 * 分类一 · 🧮 CPU 与寄存器
 * cpuRegisters segmentRegisters controlRegisters logicGate
 * asmInstr callConvention byteOrder
 * ===================================================================== */

// ==================== 通用寄存器 ====================
MiniSimulators.cpuRegisters = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">通用寄存器是 CPU 内部的<b>高速存储格</b>：EAX 常做累加器/返回值，EBX/ECX/EDX 存运算数据。</p>
        <div class="mini-stage" id="cpureg-stage">
            <div id="cpureg-grid" style="display:flex;gap:6px;justify-content:center">
                ${['EAX', 'EBX', 'ECX', 'EDX'].map(r => `<div style="text-align:center"><div style="font-size:10px;color:var(--text-muted)">${r}</div><div id="cpureg-${r}" style="width:64px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px 0;font-family:var(--mono);color:var(--blue)">0</div></div>`).join('')}
            </div>
        </div>
        <div class="mini-result" id="cpureg-result">点「执行」看 mov/add 如何改写寄存器值</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._cpuRegistersAnim()">▶ 执行 mov/add</button>`);
};
MiniSimulators._cpuRegistersAnim = function() {
    const steps = [
        { reg: 'EAX', v: '5', r: 'mov eax, 5 — 把立即数 5 装进 EAX' },
        { reg: 'EBX', v: '3', r: 'mov ebx, 3 — 把立即数 3 装进 EBX' },
        { reg: 'EAX', v: '8', r: 'add eax, ebx — EAX = 5 + 3 = 8（结果留在 EAX）' }
    ];
    ['EAX', 'EBX', 'ECX', 'EDX'].forEach(r => { const e = document.getElementById('cpureg-' + r); if (e) e.style.background = 'rgba(0,0,0,.3)'; });
    steps.forEach((s, i) => setTimeout(() => {
        const e = document.getElementById('cpureg-' + s.reg);
        if (e) { e.textContent = s.v; e.style.background = 'rgba(0,229,255,.25)'; e.classList.add('node-flash'); }
        miniBall(document.getElementById('cpureg-stage'), { label: s.v, color: 'var(--blue)', dur: '0.6s', top: '50%' });
        miniSet('cpureg-result', s.r);
    }, i * 800));
};

// ==================== 段寄存器 ====================
MiniSimulators.segmentRegisters = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">段寄存器指定「去哪取」：<b>CS</b> 代码段、<b>DS</b> 数据段、<b>SS</b> 栈段、<b>ES</b> 附加段。取指令地址 = CS:IP。</p>
        <div class="mini-stage" id="segreg-stage">
            <div id="segreg-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="segreg-result">点「分工」看四个段寄存器各管哪块</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._segmentRegistersAnim()">▶ 段分工演示</button>`);
};
MiniSimulators._segmentRegistersAnim = function() {
    const rows = [
        { n: 'CS:IP', d: '代码段:指令指针 → 下一条要执行的指令', c: 'var(--blue)' },
        { n: 'DS', d: '数据段 → mov [data], eax 访问的全局变量', c: 'var(--green)' },
        { n: 'SS:SP', d: '栈段:栈指针 → push/pop 操作的栈顶', c: 'var(--purple)' },
        { n: 'ES', d: '附加段 → 串操作 movs/stos 的目的段', c: 'var(--yellow)' }
    ];
    const box = document.getElementById('segreg-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.n}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('segreg-result', r.n + '：' + r.d);
    }, i * 700));
};

// ==================== 控制寄存器 ====================
MiniSimulators.controlRegisters = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">控制寄存器掌管 CPU 大开关：<b>CR0</b> 的 PE 位开保护模式、PG 位开分页；<b>CR3</b> 存页目录基址。</p>
        <div class="mini-stage" id="ctrlreg-stage">
            <div style="text-align:center;font-family:var(--mono);font-size:12px;margin-bottom:8px">CR0 = <span id="ctrlreg-cr0" style="color:var(--yellow)">0x00000000</span></div>
            <div id="ctrlreg-bits" style="display:flex;gap:8px;justify-content:center"></div>
        </div>
        <div class="mini-result" id="ctrlreg-result">点「置位」依次打开 PE / PG，进入保护模式+分页</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._controlRegistersAnim()">▶ 置 CR0 位</button>`);
};
MiniSimulators._controlRegistersAnim = function() {
    const box = document.getElementById('ctrlreg-bits');
    if (box) box.innerHTML = '';
    const steps = [
        { bit: 'PE(bit0)', cr0: '0x00000001', r: 'set CR0.PE：CPU 进入 32 位保护模式' },
        { bit: 'PG(bit31)', cr0: '0x80000001', r: 'set CR0.PG：开启分页，虚拟地址开始经页表翻译' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        if (box) {
            const e = document.createElement('div');
            e.className = 'bounce-in';
            e.style.cssText = 'background:rgba(234,179,8,.2);border:1px solid var(--yellow);border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:11px;color:var(--yellow)';
            e.textContent = s.bit + ' = 1';
            box.appendChild(e);
        }
        miniSet('ctrlreg-cr0', s.cr0);
        miniSet('ctrlreg-result', s.r);
    }, i * 850));
};

// ==================== 逻辑门/晶体管 ====================
MiniSimulators.logicGate = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">CPU 运算的物理底层是<b>逻辑门</b>：与门(AND)全 1 才 1、或门(OR)有 1 即 1、非门(NOT)取反。它们由晶体管开关构成。</p>
        <div class="mini-stage" id="gate-stage">
            <div style="display:flex;align-items:center;justify-content:center;gap:10px;font-family:var(--mono);font-size:12px;margin-bottom:8px">
                A = <span id="gate-a" style="color:var(--blue)">1</span> &nbsp; B = <span id="gate-b" style="color:var(--blue)">0</span>
            </div>
            <div id="gate-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:12px"></div>
        </div>
        <div class="mini-result" id="gate-result">点「通电」看三种门对 A=1,B=0 的输出</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._logicGateAnim()">▶ 通电计算</button>`);
};
MiniSimulators._logicGateAnim = function() {
    const rows = [
        { n: 'AND', out: '1 & 0 = 0', c: 'var(--red)' },
        { n: 'OR', out: '1 | 0 = 1', c: 'var(--green)' },
        { n: 'NOT A', out: '~1 = 0', c: 'var(--yellow)' }
    ];
    const box = document.getElementById('gate-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px;color:${r.c}`;
        e.textContent = r.n + '：' + r.out;
        box.appendChild(e);
        miniSet('gate-result', r.n + ' 门输出 ' + r.out + '（无数个这样的门组合出加法器、ALU）');
    }, i * 700));
};

// ==================== 汇编指令 ====================
MiniSimulators.asmInstr = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">汇编指令是机器码的<b>助记符</b>：mov 搬数据、add 加法、cmp 比较、jmp 跳转。一行汇编对应一条 CPU 指令。</p>
        <div class="mini-stage" id="asm-stage">
            <div id="asm-code" style="font-family:var(--mono);font-size:12px;line-height:1.9">
                <div id="asm-l0">mov eax, 10</div>
                <div id="asm-l1">add eax, 5</div>
                <div id="asm-l2">cmp eax, 15</div>
                <div id="asm-l3">je  equal</div>
            </div>
            <div style="margin-top:6px;font-family:var(--mono);font-size:11px;color:var(--yellow)" id="asm-reg">EAX = ?</div>
        </div>
        <div class="mini-result" id="asm-result">点「逐条执行」看 CPU 顺序取指、执行</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._asmInstrAnim()">▶ 逐条执行</button>`);
};
MiniSimulators._asmInstrAnim = function() {
    const steps = [
        { id: 'asm-l0', reg: 'EAX = 10', r: 'mov eax,10：装入 10' },
        { id: 'asm-l1', reg: 'EAX = 15', r: 'add eax,5：10+5=15' },
        { id: 'asm-l2', reg: 'EAX = 15 (ZF=1)', r: 'cmp eax,15：相等，置零标志 ZF=1' },
        { id: 'asm-l3', reg: 'EAX = 15 → 跳转 equal', r: 'je equal：ZF=1 成立，跳到 equal 标号' }
    ];
    ['asm-l0', 'asm-l1', 'asm-l2', 'asm-l3'].forEach(id => { const e = document.getElementById(id); if (e) e.style.background = 'transparent'; });
    steps.forEach((s, i) => setTimeout(() => {
        const e = document.getElementById(s.id);
        if (e) e.style.background = 'rgba(0,229,255,.2)';
        miniSet('asm-reg', s.reg);
        miniSet('asm-result', s.r);
    }, i * 800));
};

// ==================== 调用约定 ====================
MiniSimulators.callConvention = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">cdecl 约定（C 默认）：参数<b>从右往左压栈</b>、返回值放 <b>EAX</b>、由<b>调用者</b>清理栈。这是 asm 调 C 的契约。</p>
        <div class="mini-stage" id="cconv-stage">
            <div id="cconv-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="cconv-result">点「调用」演示 add(2,3) 的传参与返回</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._callConventionAnim()">▶ 调用 add(2,3)</button>`);
};
MiniSimulators._callConventionAnim = function() {
    const rows = [
        { t: 'push 3', d: '第 2 个参数先压栈', c: 'var(--blue)' },
        { t: 'push 2', d: '第 1 个参数后压栈（从右往左）', c: 'var(--blue)' },
        { t: 'call add', d: '压入返回地址，跳进函数体', c: 'var(--purple)' },
        { t: 'mov eax, 5', d: '函数算出 2+3=5，放进 EAX', c: 'var(--green)' },
        { t: 'add esp, 8', d: '调用者清栈：弹掉两个 4 字节参数', c: 'var(--yellow)' }
    ];
    const box = document.getElementById('cconv-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('cconv-result', r.t + '：' + r.d);
    }, i * 700));
};

// ==================== 字节序 ====================
MiniSimulators.byteOrder = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">x86 是<b>小端序</b>：多字节数的<b>低字节存低地址</b>。32 位整数 0x12345678 在内存里反着放。</p>
        <div class="mini-stage" id="border-stage">
            <div style="text-align:center;font-family:var(--mono);font-size:13px;margin-bottom:8px">int x = <span style="color:var(--blue)">0x12345678</span></div>
            <div id="border-cells" style="display:flex;gap:4px;justify-content:center"></div>
        </div>
        <div class="mini-result" id="border-result">点「写入内存」看字节如何逆序排布</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._byteOrderAnim()">▶ 写入内存</button>`);
};
MiniSimulators._byteOrderAnim = function() {
    const cells = [
        { addr: '0x1000', byte: '0x78', note: '最低字节' },
        { addr: '0x1001', byte: '0x56', note: '' },
        { addr: '0x1002', byte: '0x34', note: '' },
        { addr: '0x1003', byte: '0x12', note: '最高字节' }
    ];
    const box = document.getElementById('border-cells');
    if (box) box.innerHTML = '';
    cells.forEach((c, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'bounce-in';
        e.style.cssText = 'text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--green);border-radius:6px;padding:8px 6px;font-family:var(--mono);font-size:11px';
        e.innerHTML = `<div style="font-size:9px;color:var(--text-muted)">${c.addr}</div><b style="color:var(--green)">${c.byte}</b><div style="font-size:8px;color:var(--text-muted)">${c.note}</div>`;
        box.appendChild(e);
        miniSet('border-result', '地址 ' + c.addr + ' 存 ' + c.byte + (c.note ? '（' + c.note + '）' : '') + '：低字节在低地址 = 小端');
    }, i * 650));
};

/* =====================================================================
 * 分类二 · 🔁 模式与寻址
 * realModeAddr protectedMode privilegeRing gdtMini
 * segmentSelector a20Line crossCompile
 * ===================================================================== */

// ==================== 实模式寻址 ====================
MiniSimulators.realModeAddr = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">实模式物理地址 = <b>段 × 16 + 偏移</b>。段左移 4 位再加偏移，只能寻址 1MB（20 位地址线）。</p>
        <div class="mini-stage" id="rma-stage">
            <div style="text-align:center;font-family:var(--mono);font-size:13px;margin-bottom:8px">CS = <span style="color:var(--blue)">0x07C0</span> &nbsp; IP = <span style="color:var(--green)">0x0005</span></div>
            <div id="rma-steps" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:12px"></div>
        </div>
        <div class="mini-result" id="rma-result">点「计算」看段:偏移如何拼出物理地址</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._realModeAddrAnim()">▶ 计算物理地址</button>`);
};
MiniSimulators._realModeAddrAnim = function() {
    const steps = [
        { t: '段 0x07C0 × 16', d: '= 0x7C00（段左移 4 位）', c: 'var(--blue)' },
        { t: '+ 偏移 0x0005', d: '物理地址 = 0x7C00 + 0x5 = 0x7C05', c: 'var(--green)' },
        { t: '可寻址范围', d: '段最大 0xFFFF×16+0xFFFF ≈ 1MB（20 位）', c: 'var(--yellow)' }
    ];
    const box = document.getElementById('rma-steps');
    if (box) box.innerHTML = '';
    steps.forEach((s, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${s.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${s.c}">${s.t}</b> ${s.d}`;
        box.appendChild(e);
        miniSet('rma-result', s.t + ' ' + s.d);
    }, i * 800));
};

// ==================== 保护模式 ====================
MiniSimulators.protectedMode = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">保护模式 vs 实模式：从 1MB 跃到 <b>4GB</b> 寻址，引入<b>特权级</b>与<b>内存保护</b>，是 32 位内核的运行前提。</p>
        <div class="mini-stage" id="pmode-stage">
            <div id="pmode-rows" style="display:flex;flex-direction:column;gap:5px;font-size:11px"></div>
        </div>
        <div class="mini-result" id="pmode-result">点「对比」看切换到保护模式得到了什么</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._protectedModeAnim()">▶ 模式对比</button>`);
};
MiniSimulators._protectedModeAnim = function() {
    const rows = [
        { k: '寻址空间', real: '1MB（20 位）', prot: '4GB（32 位）' },
        { k: '内存保护', real: '无，可乱写', prot: '段限长/分页越界报错' },
        { k: '特权级', real: '无，全程最高权', prot: 'Ring0~3 分级' },
        { k: '多任务', real: '难', prot: 'TSS + 分页天然支持' }
    ];
    const box = document.getElementById('pmode-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'display:flex;gap:8px;background:rgba(0,0,0,.3);border-radius:4px;padding:6px 10px;font-family:var(--mono)';
        e.innerHTML = `<span style="width:64px;color:var(--text-dim)">${r.k}</span><span style="flex:1;color:var(--red)">${r.real}</span><span style="flex:1;color:var(--green)">${r.prot}</span>`;
        box.appendChild(e);
        miniSet('pmode-result', r.k + '：实模式「' + r.real + '」→ 保护模式「' + r.prot + '」');
    }, i * 750));
};

// ==================== 特权级 Ring ====================
MiniSimulators.privilegeRing = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">CPU 用 4 个<b>特权环</b>隔离权限：<b>Ring0</b> 内核全权（可执行特权指令），<b>Ring3</b> 用户态受限。</p>
        <div class="mini-stage" id="ring-stage">
            <div id="ring-rows" style="display:flex;flex-direction:column;gap:5px;font-size:11px"></div>
        </div>
        <div class="mini-result" id="ring-result">点「演示」看内核与用户程序分处哪个环</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._privilegeRingAnim()">▶ 环权限演示</button>`);
};
MiniSimulators._privilegeRingAnim = function() {
    const rows = [
        { n: 'Ring 0', d: '内核：可 lgdt/lidt/cli、读写所有内存', c: 'var(--green)' },
        { n: 'Ring 1', d: '（PeachOS 未用）驱动层', c: 'var(--text-muted)' },
        { n: 'Ring 2', d: '（PeachOS 未用）', c: 'var(--text-muted)' },
        { n: 'Ring 3', d: '用户程序：要请求服务须 int 0x80 陷入内核', c: 'var(--yellow)' }
    ];
    const box = document.getElementById('ring-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.n}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('ring-result', r.n + '：' + r.d);
    }, i * 700));
};

// ==================== GDT ====================
MiniSimulators.gdtMini = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">全局描述符表 GDT 定义每个段的<b>基址 / 限长 / 权限</b>。lgdt 加载它后，段寄存器存的是指向 GDT 表项的选择子。</p>
        <div class="mini-stage" id="gdt-stage">
            <div id="gdt-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="gdt-result">点「填表」看 PeachOS 的平坦内存 GDT</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._gdtMiniAnim()">▶ 填充 GDT</button>`);
};
MiniSimulators._gdtMiniAnim = function() {
    const rows = [
        { idx: '[0]', d: 'NULL 描述符（必须全 0，占位）', c: 'var(--text-muted)' },
        { idx: '[1]', d: '代码段 base=0 limit=4GB DPL=0 可执行', c: 'var(--blue)' },
        { idx: '[2]', d: '数据段 base=0 limit=4GB DPL=0 可读写', c: 'var(--green)' }
    ];
    const box = document.getElementById('gdt-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.idx}</b> ${r.d}`;
        box.appendChild(e);
        miniSet('gdt-result', r.idx + ' ' + r.d + (i === 2 ? '（base 都为 0 = 平坦模型）' : ''));
    }, i * 800));
};

// ==================== 段选择子 ====================
MiniSimulators.segmentSelector = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">段选择子是 16 位值：高 13 位<b>索引</b> GDT 表项，bit2 是 TI（GDT/LDT），低 2 位是 <b>RPL</b> 请求特权级。</p>
        <div class="mini-stage" id="sel-stage">
            <div style="text-align:center;font-family:var(--mono);font-size:13px;margin-bottom:8px">selector = <span style="color:var(--blue)">0x08</span> &nbsp;(0000 0000 0000 1000b)</div>
            <div id="sel-rows" style="display:flex;flex-direction:column;gap:5px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="sel-result">点「拆解」看 0x08 如何选中 GDT[1] 代码段</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._segmentSelectorAnim()">▶ 拆解 0x08</button>`);
};
MiniSimulators._segmentSelectorAnim = function() {
    const rows = [
        { t: 'RPL (低2位)', d: '= 00 → 请求特权级 Ring0', c: 'var(--yellow)' },
        { t: 'TI (bit2)', d: '= 0 → 查 GDT（非 LDT）', c: 'var(--purple)' },
        { t: '索引 (高13位)', d: '= 1 → 选中 GDT[1] = 代码段', c: 'var(--blue)' }
    ];
    const box = document.getElementById('sel-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> ${r.d}`;
        box.appendChild(e);
        miniSet('sel-result', r.t + ' ' + r.d);
    }, i * 800));
};

// ==================== A20 地址线 ====================
MiniSimulators.a20Line = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">历史遗留：A20 地址线默认关闭，超过 1MB 的地址会<b>回绕</b>到 0。须用 in/out 操作端口 0x92 打开它。</p>
        <div class="mini-stage" id="a20-stage">
            <div style="text-align:center;font-family:var(--mono);font-size:12px;margin-bottom:6px">访问地址 0x100000 (1MB)</div>
            <div style="text-align:center;font-size:13px" id="a20-state">A20 = <span style="color:var(--red)">关</span></div>
            <div style="text-align:center;font-family:var(--mono);font-size:12px;margin-top:6px" id="a20-eff">实际访问 → ?</div>
        </div>
        <div class="mini-result" id="a20-result">点「开 A20」看地址回绕如何被消除</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._a20LineAnim()">▶ 开启 A20</button>`);
};
MiniSimulators._a20LineAnim = function() {
    const steps = [
        { state: 'A20 = <span style="color:var(--red)">关</span>', eff: '实际访问 → 0x000000（回绕到 0！）', r: 'A20 关闭时第 21 位被屏蔽，1MB 地址回绕到 0，数据写错位置' },
        { state: 'in al,0x92 → or al,2 → out 0x92,al', eff: '正在操作端口 0x92 第 2 位...', r: '通过键盘控制器端口 0x92 置位，启用 A20' },
        { state: 'A20 = <span style="color:var(--green)">开</span>', eff: '实际访问 → 0x100000（正确！）', r: 'A20 打开后可正常寻址 1MB 以上，保护模式才能用满 4GB' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const st = document.getElementById('a20-state');
        if (st) st.innerHTML = s.state;
        miniSet('a20-eff', s.eff);
        miniSet('a20-result', s.r);
    }, i * 900));
};

// ==================== 交叉编译 ====================
MiniSimulators.crossCompile = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">宿主机的 gcc 会链接宿主的 libc 与启动代码，跑不了裸机。须用 <b>i686-elf 交叉编译器</b>产出纯净的裸机代码。</p>
        <div class="mini-stage" id="cross-stage">
            <div id="cross-rows" style="display:flex;flex-direction:column;gap:5px;font-size:11px"></div>
        </div>
        <div class="mini-result" id="cross-result">点「对比」看普通 gcc 与交叉编译器的差别</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._crossCompileAnim()">▶ 编译链路对比</button>`);
};
MiniSimulators._crossCompileAnim = function() {
    const rows = [
        { t: '宿主 gcc', d: '链接 glibc + crt0 启动代码，依赖 Linux 内核', c: 'var(--red)' },
        { t: '问题', d: '裸机没有操作系统，这些依赖统统不存在 → 跑飞', c: 'var(--yellow)' },
        { t: 'i686-elf-gcc', d: '交叉编译器：不带任何宿主依赖，纯裸机目标', c: 'var(--green)' },
        { t: '结果', d: '产出可直接在裸机/QEMU 上运行的内核镜像', c: 'var(--blue)' }
    ];
    const box = document.getElementById('cross-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('cross-result', r.t + '：' + r.d);
    }, i * 750));
};
/* =====================================================================
 * 分类三 · ⚡ 中断与端口
 * ivtMini idtMini picIrq isrFrame int80Mini portIO biosService
 * ===================================================================== */

// ==================== 中断向量表 IVT ====================
MiniSimulators.ivtMini = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">实模式下，物理内存最低 <b>1KB（0x000~0x3FF）</b>是中断向量表 IVT：256 个表项，每项 4 字节，存「段:偏移」指向中断处理程序入口。</p>
        <div class="mini-stage" id="ivt-stage">
            <div style="text-align:center;font-family:var(--mono);font-size:12px;margin-bottom:8px">触发中断号 INT <span id="ivt-num" style="color:var(--yellow)">?</span></div>
            <div id="ivt-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="ivt-result">点「查表」看中断号如何索引到处理程序</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._ivtMiniAnim()">▶ 触发并查表</button>`);
};
MiniSimulators._ivtMiniAnim = function() {
    const steps = [
        { num: '0x09', t: 'INT 0x09 键盘中断', d: '表项地址 = 0x09 × 4 = 0x24', c: 'var(--blue)' },
        { num: '0x09', t: '读 IVT[0x09]', d: '取出 4 字节 = 段:偏移（如 F000:E987）', c: 'var(--green)' },
        { num: '0x09', t: '跳转执行', d: 'CPU 装载 CS:IP = 该段:偏移，进入键盘处理程序', c: 'var(--purple)' }
    ];
    const box = document.getElementById('ivt-rows');
    if (box) box.innerHTML = '';
    steps.forEach((s, i) => setTimeout(() => {
        miniSet('ivt-num', s.num);
        if (box) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${s.c};border-radius:0 4px 4px 0;padding:6px 10px`;
            e.innerHTML = `<b style="color:${s.c}">${s.t}</b> — ${s.d}`;
            box.appendChild(e);
        }
        miniSet('ivt-result', s.t + '：' + s.d);
    }, i * 850));
};

// ==================== 中断描述符表 IDT ====================
MiniSimulators.idtMini = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">保护模式用 IDT 取代 IVT：每项 <b>8 字节</b>，含<b>段选择子 + 偏移 + 类型/属性（DPL、门类型）</b>。lidt 加载后由中断号索引。</p>
        <div class="mini-stage" id="idt-stage">
            <div id="idt-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="idt-result">点「填项」看一个 IDT 表项的字段构成</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._idtMiniAnim()">▶ 拆解 IDT 表项</button>`);
};
MiniSimulators._idtMiniAnim = function() {
    const rows = [
        { t: 'offset_low (2B)', d: '处理程序偏移的低 16 位', c: 'var(--blue)' },
        { t: 'selector (2B)', d: '代码段选择子 = 0x08（指向内核代码段）', c: 'var(--green)' },
        { t: 'type_attr (1B)', d: '0x8E = P=1 DPL=0 中断门（执行时关中断）', c: 'var(--yellow)' },
        { t: 'offset_high (2B)', d: '处理程序偏移的高 16 位，与低位拼成 32 位入口', c: 'var(--purple)' }
    ];
    const box = document.getElementById('idt-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('idt-result', r.t + '：' + r.d);
    }, i * 750));
};

// ==================== PIC / IRQ ====================
MiniSimulators.picIrq = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">8259 PIC 是中断「集线器」：硬件设备的 <b>IRQ0~15</b> 接到 PIC，由它仲裁后用一根 INTR 线通知 CPU，并送上中断号。处理完须发 <b>EOI</b>。</p>
        <div class="mini-stage" id="pic-stage">
            <div style="display:flex;align-items:center;justify-content:space-around;font-family:var(--mono);font-size:11px;margin-bottom:8px">
                <span id="pic-dev" style="color:var(--text-dim)">设备</span>
                <span style="color:var(--text-muted)">→</span>
                <span id="pic-chip" style="color:var(--yellow)">8259 PIC</span>
                <span style="color:var(--text-muted)">→</span>
                <span id="pic-cpu" style="color:var(--text-dim)">CPU</span>
            </div>
            <div id="pic-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="pic-result">点「敲键盘」看 IRQ1 如何走到 CPU</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._picIrqAnim()">▶ 触发 IRQ1</button>`);
};
MiniSimulators._picIrqAnim = function() {
    const steps = [
        { hi: 'pic-dev', t: '键盘按下', d: '键盘控制器拉高 IRQ1 信号线', c: 'var(--blue)' },
        { hi: 'pic-chip', t: 'PIC 仲裁', d: 'IRQ1 重映射为中断号 0x21，拉高 INTR', c: 'var(--yellow)' },
        { hi: 'pic-cpu', t: 'CPU 响应', d: '查 IDT[0x21] 执行键盘 ISR', c: 'var(--green)' },
        { hi: 'pic-chip', t: '发送 EOI', d: 'out 0x20,0x20 告知 PIC 中断处理完毕', c: 'var(--purple)' }
    ];
    const box = document.getElementById('pic-rows');
    if (box) box.innerHTML = '';
    ['pic-dev', 'pic-chip', 'pic-cpu'].forEach(id => { const e = document.getElementById(id); if (e) e.style.textShadow = 'none'; });
    steps.forEach((s, i) => setTimeout(() => {
        const hi = document.getElementById(s.hi);
        if (hi) { hi.style.textShadow = '0 0 8px currentColor'; hi.classList.add('node-flash'); }
        if (box) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${s.c};border-radius:0 4px 4px 0;padding:6px 10px`;
            e.innerHTML = `<b style="color:${s.c}">${s.t}</b> — ${s.d}`;
            box.appendChild(e);
        }
        miniSet('pic-result', s.t + '：' + s.d);
    }, i * 850));
};

// ==================== 中断栈帧 ====================
MiniSimulators.isrFrame = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">中断发生时，CPU 自动把<b>现场压栈</b>：EFLAGS、CS、EIP（有错误码的还压 error code），好让 iret 能精确返回被打断处。</p>
        <div class="mini-stage" id="isr-stage">
            <div style="text-align:center;font-size:10px;color:var(--text-muted);margin-bottom:4px">↑ 高地址（栈底）</div>
            <div id="isr-rows" style="display:flex;flex-direction:column;gap:3px;font-family:var(--mono);font-size:11px"></div>
            <div style="text-align:center;font-size:10px;color:var(--text-muted);margin-top:4px">↓ 低地址（栈顶 ESP）</div>
        </div>
        <div class="mini-result" id="isr-result">点「中断」看 CPU 自动压入哪些现场</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._isrFrameAnim()">▶ 触发中断压栈</button>`);
};
MiniSimulators._isrFrameAnim = function() {
    const rows = [
        { t: 'EFLAGS', d: '保存标志寄存器（ZF/IF 等）', c: 'var(--yellow)' },
        { t: 'CS', d: '保存被打断代码的段选择子', c: 'var(--blue)' },
        { t: 'EIP', d: '保存被打断处的下一条指令地址（返回点）', c: 'var(--green)' },
        { t: 'error code', d: '部分异常（如缺页）额外压入错误码', c: 'var(--red)' }
    ];
    const box = document.getElementById('isr-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'bounce-in';
        e.style.cssText = `text-align:center;background:rgba(0,0,0,.3);border:1px solid ${r.c};border-radius:5px;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> <span style="color:var(--text-dim);font-size:10px">${r.d}</span>`;
        box.appendChild(e);
        miniSet('isr-result', '压入 ' + r.t + '：' + r.d + '（iret 时按逆序弹出恢复）');
    }, i * 800));
};

// ==================== int 0x80 软中断 ====================
MiniSimulators.int80Mini = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">用户态（Ring3）不能直接调内核函数，要靠软中断 <b>int 0x80</b> 主动「陷入」内核：寄存器传系统调用号与参数，CPU 切到 Ring0 执行。</p>
        <div class="mini-stage" id="int80-stage">
            <div id="int80-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="int80-result">点「系统调用」看用户态如何陷入内核</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._int80MiniAnim()">▶ 发起 int 0x80</button>`);
};
MiniSimulators._int80MiniAnim = function() {
    const rows = [
        { t: 'mov eax, 1', d: '用户态：把系统调用号放进 EAX（如 1=print）', c: 'var(--yellow)' },
        { t: 'int 0x80', d: '触发软中断，CPU 由 Ring3 切到 Ring0 内核栈', c: 'var(--purple)' },
        { t: '查 IDT[0x80]', d: '跳进内核统一的系统调用分发入口', c: 'var(--blue)' },
        { t: 'dispatch eax', d: '内核按 EAX 分发到对应处理函数并执行', c: 'var(--green)' },
        { t: 'iret', d: '返回值放 EAX，iret 切回 Ring3 用户态', c: 'var(--text)' }
    ];
    const box = document.getElementById('int80-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('int80-result', r.t + '：' + r.d);
    }, i * 800));
};

// ==================== 端口 I/O ====================
MiniSimulators.portIO = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">x86 用独立的 <b>I/O 端口空间</b>访问硬件：<b>in</b> 从端口读、<b>out</b> 向端口写。端口号定位设备寄存器，与内存地址互不相干。</p>
        <div class="mini-stage" id="pio-stage">
            <div style="display:flex;align-items:center;justify-content:space-around;font-family:var(--mono);font-size:11px;margin-bottom:8px">
                <span style="color:var(--blue)">CPU</span>
                <span id="pio-dir" style="color:var(--yellow)">⇄</span>
                <span style="color:var(--green)">端口 0x60</span>
            </div>
            <div id="pio-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="pio-result">点「读写端口」看 in/out 如何操作设备</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._portIOAnim()">▶ in/out 演示</button>`);
};
MiniSimulators._portIOAnim = function() {
    const steps = [
        { dir: '←', t: 'in al, 0x60', d: '从键盘数据端口 0x60 读取扫描码到 AL', c: 'var(--green)' },
        { dir: '→', t: 'out 0x20, 0x20', d: '向 PIC 命令端口写 EOI，告知中断处理完成', c: 'var(--blue)' },
        { dir: '→', t: 'out 0x3D4, idx', d: '向显卡 CRTC 索引端口写寄存器号，设置光标', c: 'var(--purple)' }
    ];
    const box = document.getElementById('pio-rows');
    if (box) box.innerHTML = '';
    steps.forEach((s, i) => setTimeout(() => {
        miniSet('pio-dir', s.dir);
        if (box) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${s.c};border-radius:0 4px 4px 0;padding:6px 10px`;
            e.innerHTML = `<b style="color:${s.c}">${s.t}</b> — ${s.d}`;
            box.appendChild(e);
        }
        miniSet('pio-result', s.t + '：' + s.d);
    }, i * 850));
};

// ==================== BIOS 中断服务 ====================
MiniSimulators.biosService = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">实模式下 BIOS 提供成套<b>中断服务</b>：int 0x10 管显示、int 0x13 管磁盘。AH 选功能号，其它寄存器传参，引导扇区靠它读盘加载内核。</p>
        <div class="mini-stage" id="bios-stage">
            <div id="bios-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="bios-result">点「调用 BIOS」看 int 0x13 如何读磁盘扇区</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._biosServiceAnim()">▶ int 0x13 读盘</button>`);
};
MiniSimulators._biosServiceAnim = function() {
    const rows = [
        { t: 'mov ah, 0x02', d: '功能号 02 = 读扇区', c: 'var(--yellow)' },
        { t: 'mov al, 1', d: '要读 1 个扇区，es:bx 指向缓冲区', c: 'var(--blue)' },
        { t: 'int 0x13', d: '调用 BIOS 磁盘服务，从 CHS 地址读扇区', c: 'var(--purple)' },
        { t: '内核扇区入内存', d: '数据落到 es:bx，引导程序接力加载内核', c: 'var(--green)' }
    ];
    const box = document.getElementById('bios-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('bios-result', r.t + '：' + r.d);
    }, i * 800));
};
/* =====================================================================
 * 分类四 · 🧠 内存与存储
 * memoryLayout heapAlloc bitmap pagingMini pageTableMini
 * virtualAddr stackMini textVideoMem
 * ===================================================================== */

// ==================== 内存布局 ====================
MiniSimulators.memoryLayout = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">物理内存按用途<b>分区</b>：低端 BIOS/中断表、0x7C00 引导扇区、内核代码与数据、堆区向上长、栈区向下长、0xB8000 文本显存。</p>
        <div class="mini-stage" id="mlay-stage">
            <div id="mlay-rows" style="display:flex;flex-direction:column;gap:3px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="mlay-result">点「分区」看各区段从低到高的排布</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._memoryLayoutAnim()">▶ 展开地址分区</button>`);
};
MiniSimulators._memoryLayoutAnim = function() {
    const rows = [
        { a: '0x00000', t: 'IVT / BIOS 数据区', c: 'var(--text-muted)' },
        { a: '0x07C00', t: '引导扇区（512B 被 BIOS 载入处）', c: 'var(--yellow)' },
        { a: '0x100000', t: '内核代码段 .text + 数据段 .data', c: 'var(--blue)' },
        { a: '↑ 堆区', t: 'kheap 向高地址增长（malloc）', c: 'var(--green)' },
        { a: '↓ 栈区', t: '栈向低地址增长（push 减 ESP）', c: 'var(--purple)' },
        { a: '0xB8000', t: '文本模式显存（写这里即上屏）', c: 'var(--pink)' }
    ];
    const box = document.getElementById('mlay-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `display:flex;gap:8px;background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<span style="width:62px;color:${r.c}">${r.a}</span><span style="color:var(--text-dim)">${r.t}</span>`;
        box.appendChild(e);
        miniSet('mlay-result', r.a + '：' + r.t);
    }, i * 650));
};

// ==================== 堆分配 ====================
MiniSimulators.heapAlloc = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">内核堆把一大块内存切成固定大小的<b>块（block）</b>，用一张占用表记录每块状态。malloc(n) 找出连续的空闲块标记占用并返回首地址。</p>
        <div class="mini-stage" id="heap-stage">
            <div id="heap-blocks" style="display:flex;gap:3px;justify-content:center;margin-bottom:8px"></div>
            <div id="heap-log" style="font-family:var(--mono);font-size:11px;color:var(--text-dim);text-align:center"></div>
        </div>
        <div class="mini-result" id="heap-result">点「分配」看 malloc 如何切分堆块</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._heapAllocAnim()">▶ malloc 演示</button>`);
};
MiniSimulators._heapAllocAnim = function() {
    const box = document.getElementById('heap-blocks');
    if (box) {
        box.innerHTML = '';
        for (let i = 0; i < 8; i++) {
            const b = document.createElement('div');
            b.id = 'heap-b' + i;
            b.style.cssText = 'width:30px;height:30px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:9px;color:var(--text-muted)';
            b.textContent = i;
            box.appendChild(b);
        }
    }
    const steps = [
        { take: [0, 1], log: 'malloc(2 块) → 占用 block 0~1，返回首地址', r: '找到连续 2 个空闲块，标记 TAKEN 返回起始指针' },
        { take: [2, 3, 4], log: 'malloc(3 块) → 占用 block 2~4', r: '从首个空闲块 2 开始划走 3 块' },
        { take: [5], log: 'malloc(1 块) → 占用 block 5', r: '剩余空闲区继续按需切分' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        s.take.forEach(idx => { const b = document.getElementById('heap-b' + idx); if (b) { b.style.background = 'rgba(34,197,94,.35)'; b.style.borderColor = 'var(--green)'; b.style.color = 'var(--green)'; } });
        miniSet('heap-log', s.log);
        miniSet('heap-result', s.r);
    }, i * 900));
};

// ==================== 位图标记 ====================
MiniSimulators.bitmap = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">位图分配器用一张<b>状态表</b>：每个表项对应一块内存，值为 <b>TAKEN(1)</b> 或 <b>FREE(0)</b>。分配查 0、释放置 0，简单高效。</p>
        <div class="mini-stage" id="bmp-stage">
            <div id="bmp-cells" style="display:flex;gap:3px;justify-content:center;margin-bottom:8px"></div>
            <div id="bmp-log" style="font-family:var(--mono);font-size:11px;color:var(--text-dim);text-align:center"></div>
        </div>
        <div class="mini-result" id="bmp-result">点「演示」看分配与释放如何改写位图</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._bitmapAnim()">▶ 分配/释放</button>`);
};
MiniSimulators._bitmapAnim = function() {
    const box = document.getElementById('bmp-cells');
    if (box) {
        box.innerHTML = '';
        for (let i = 0; i < 8; i++) {
            const b = document.createElement('div');
            b.id = 'bmp-c' + i;
            b.style.cssText = 'width:28px;height:28px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:11px;color:var(--text-muted)';
            b.textContent = '0';
            box.appendChild(b);
        }
    }
    const steps = [
        { idx: 0, val: '1', taken: true, log: '分配 block0：位图[0] = 1 (TAKEN)', r: '从左扫到第一个 0，置 1 表示占用' },
        { idx: 1, val: '1', taken: true, log: '分配 block1：位图[1] = 1 (TAKEN)', r: '继续占用下一块' },
        { idx: 0, val: '0', taken: false, log: '释放 block0：位图[0] = 0 (FREE)', r: '释放即把对应表项清 0，重新可分配' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const c = document.getElementById('bmp-c' + s.idx);
        if (c) {
            c.textContent = s.val;
            c.style.background = s.taken ? 'rgba(239,68,68,.35)' : 'rgba(0,0,0,.3)';
            c.style.borderColor = s.taken ? 'var(--red)' : 'var(--border)';
            c.style.color = s.taken ? 'var(--red)' : 'var(--text-muted)';
            c.classList.add('node-flash');
        }
        miniSet('bmp-log', s.log);
        miniSet('bmp-result', s.r);
    }, i * 900));
};

// ==================== 分页 ====================
MiniSimulators.pagingMini = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">分页把内存切成 <b>4KB 页</b>。CPU 经页目录/页表把<b>虚拟地址</b>翻译成<b>物理地址</b>，让每个进程都以为独占连续的 4GB 空间。</p>
        <div class="mini-stage" id="pg-stage">
            <div style="display:flex;align-items:center;justify-content:space-around;font-family:var(--mono);font-size:11px;margin-bottom:8px">
                <span id="pg-v" style="color:var(--blue)">虚址 0x4000</span>
                <span style="color:var(--text-muted)">→映射→</span>
                <span id="pg-p" style="color:var(--green)">物理 ?</span>
            </div>
            <div id="pg-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="pg-result">点「翻译」看一次虚→物地址映射</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._pagingMiniAnim()">▶ 翻译地址</button>`);
};
MiniSimulators._pagingMiniAnim = function() {
    const steps = [
        { p: '物理 ?', t: 'CR3 → 页目录', d: 'CPU 从 CR3 取得当前进程页目录基址', c: 'var(--purple)' },
        { p: '物理 ?', t: '查页表项', d: '虚址高位定位页表项，得到物理页帧号', c: 'var(--yellow)' },
        { p: '物理 0x9000', t: '拼接页内偏移', d: '页帧 0x9000 + 偏移 = 最终物理地址', c: 'var(--green)' }
    ];
    const box = document.getElementById('pg-rows');
    if (box) box.innerHTML = '';
    steps.forEach((s, i) => setTimeout(() => {
        miniSet('pg-p', s.p);
        if (box) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${s.c};border-radius:0 4px 4px 0;padding:6px 10px`;
            e.innerHTML = `<b style="color:${s.c}">${s.t}</b> — ${s.d}`;
            box.appendChild(e);
        }
        miniSet('pg-result', s.t + '：' + s.d);
    }, i * 850));
};

// ==================== 页目录/页表 ====================
MiniSimulators.pageTableMini = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">32 位分页用<b>两级表</b>：1024 项<b>页目录</b>，每项指向一张含 1024 项的<b>页表</b>，每个页表项指向一个 4KB 物理页。1024×1024×4KB = 4GB。</p>
        <div class="mini-stage" id="pt-stage">
            <div id="pt-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="pt-result">点「展开」看两级表如何覆盖 4GB</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._pageTableMiniAnim()">▶ 展开两级表</button>`);
};
MiniSimulators._pageTableMiniAnim = function() {
    const rows = [
        { t: '页目录 PD', d: '1024 项，每项 4 字节，存某张页表的物理基址', c: 'var(--blue)' },
        { t: '页表 PT', d: '每张 1024 项，每项指向一个 4KB 物理页帧', c: 'var(--green)' },
        { t: '容量计算', d: '1024 × 1024 × 4KB = 4GB，正好覆盖 32 位空间', c: 'var(--yellow)' },
        { t: '存在位 P', d: '表项 P=0 时访问触发缺页异常，按需调页', c: 'var(--purple)' }
    ];
    const box = document.getElementById('pt-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('pt-result', r.t + '：' + r.d);
    }, i * 800));
};

// ==================== 虚拟地址翻译 ====================
MiniSimulators.virtualAddr = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">32 位虚拟地址被拆成三段：高 10 位<b>页目录索引</b>、中 10 位<b>页表索引</b>、低 12 位<b>页内偏移</b>（4KB=2¹²）。</p>
        <div class="mini-stage" id="va-stage">
            <div style="text-align:center;font-family:var(--mono);font-size:12px;margin-bottom:8px">虚址 = <span style="color:var(--blue)">0x00403004</span></div>
            <div id="va-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="va-result">点「拆解」看虚址三段如何逐级定位</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._virtualAddrAnim()">▶ 拆解虚址</button>`);
};
MiniSimulators._virtualAddrAnim = function() {
    const rows = [
        { t: '目录索引 [31:22]', d: '高 10 位 = 1 → 查页目录第 1 项找到页表', c: 'var(--blue)' },
        { t: '页表索引 [21:12]', d: '中 10 位 = 3 → 查该页表第 3 项找到物理页帧', c: 'var(--green)' },
        { t: '页内偏移 [11:0]', d: '低 12 位 = 0x004 → 页帧基址 + 0x004 = 物理地址', c: 'var(--yellow)' }
    ];
    const box = document.getElementById('va-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('va-result', r.t + '：' + r.d);
    }, i * 850));
};

// ==================== 栈 ====================
MiniSimulators.stackMini = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">栈是<b>后进先出（LIFO）</b>结构：push 把值放到栈顶并让 ESP 减小，pop 取出栈顶并让 ESP 增大。用来保存返回地址与局部变量。</p>
        <div class="mini-stage" id="stk-stage">
            <div id="stk-cells" style="display:flex;flex-direction:column;gap:3px;align-items:center;margin-bottom:6px"></div>
            <div id="stk-log" style="font-family:var(--mono);font-size:11px;color:var(--text-dim);text-align:center"></div>
        </div>
        <div class="mini-result" id="stk-result">点「演示」看 push/pop 如何动栈顶</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._stackMiniAnim()">▶ push/pop</button>`);
};
MiniSimulators._stackMiniAnim = function() {
    const box = document.getElementById('stk-cells');
    if (box) box.innerHTML = '';
    const make = (val, color) => {
        const e = document.createElement('div');
        e.className = 'bounce-in';
        e.style.cssText = `width:120px;text-align:center;background:rgba(0,0,0,.3);border:1px solid ${color};border-radius:5px;padding:5px;font-family:var(--mono);font-size:11px;color:${color}`;
        e.textContent = val;
        return e;
    };
    const steps = [
        { act: 'push', val: '0xAA 返回地址', color: 'var(--purple)', r: 'push：ESP -= 4，返回地址进栈顶' },
        { act: 'push', val: '局部变量 x=5', color: 'var(--blue)', r: 'push：ESP 再 -4，局部变量压在更低地址' },
        { act: 'pop', val: '', color: '', r: 'pop：弹出栈顶（局部变量），ESP += 4' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        if (box) {
            if (s.act === 'push') box.insertBefore(make(s.val, s.color), box.firstChild);
            else if (box.firstChild) box.removeChild(box.firstChild);
        }
        miniSet('stk-log', s.act.toUpperCase() + (s.val ? ' ' + s.val : ''));
        miniSet('stk-result', s.r);
    }, i * 950));
};

// ==================== 文本显存 ====================
MiniSimulators.textVideoMem = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">文本模式显存从 <b>0xB8000</b> 起，每个字符占 <b>2 字节</b>：低字节是 ASCII 码，高字节是颜色（前景/背景）。写入即刻显示在屏幕对应格。</p>
        <div class="mini-stage" id="vid-stage">
            <div id="vid-screen" style="font-family:var(--mono);font-size:16px;letter-spacing:4px;text-align:center;background:#000;border:1px solid var(--border);border-radius:6px;padding:10px;min-height:24px"></div>
            <div id="vid-log" style="font-family:var(--mono);font-size:11px;color:var(--text-dim);text-align:center;margin-top:6px"></div>
        </div>
        <div class="mini-result" id="vid-result">点「写字」看字符如何逐格写入显存</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._textVideoMemAnim()">▶ 写入 "Hi"</button>`);
};
MiniSimulators._textVideoMemAnim = function() {
    const screen = document.getElementById('vid-screen');
    if (screen) screen.innerHTML = '';
    const cells = [
        { ch: 'H', addr: '0xB8000', color: 'var(--green)', attr: '0x0A 绿字黑底', log: '[0xB8000]=\'H\'(0x48) [0xB8001]=0x0A' },
        { ch: 'i', addr: '0xB8002', color: 'var(--green)', attr: '0x0A 绿字黑底', log: '[0xB8002]=\'i\'(0x69) [0xB8003]=0x0A' }
    ];
    cells.forEach((c, i) => setTimeout(() => {
        if (screen) {
            const s = document.createElement('span');
            s.className = 'bounce-in';
            s.style.color = c.color;
            s.textContent = c.ch;
            screen.appendChild(s);
        }
        miniSet('vid-log', c.log);
        miniSet('vid-result', c.ch + ' 写入 ' + c.addr + '：字符字节 + 属性字节(' + c.attr + ')');
    }, i * 800));
    setTimeout(() => miniSet('vid-result', '每字符 2 字节连续排布，整屏 80×25 = 4000 字节显存'), cells.length * 800);
};
/* =====================================================================
 * 分类五 · 💾 磁盘与文件系统
 * ataLba sectorCluster diskStream fatTable vfsMini
 * fileDescriptor pathParser
 * ===================================================================== */

// ==================== ATA / LBA 寻址 ====================
MiniSimulators.ataLba = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">LBA 用线性<b>逻辑块号</b>取代古老的 CHS 寻址。内核经端口 <b>0x1F0~0x1F7</b> 把 LBA 拆字节写入，发读命令，再从数据端口读出扇区。</p>
        <div class="mini-stage" id="ata-stage">
            <div id="ata-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="ata-result">点「读盘」看 LBA 经各端口读出扇区</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._ataLbaAnim()">▶ 读 LBA 扇区</button>`);
};
MiniSimulators._ataLbaAnim = function() {
    const rows = [
        { t: 'out 0x1F2, 1', d: '扇区计数端口：要读 1 个扇区', c: 'var(--blue)' },
        { t: 'out 0x1F3~0x1F6, lba', d: 'LBA 低/中/高字节 + 驱动号写入端口', c: 'var(--yellow)' },
        { t: 'out 0x1F7, 0x20', d: '命令端口写 0x20 = 读扇区命令', c: 'var(--purple)' },
        { t: 'in 0x1F0 ×256', d: '从数据端口按字读出 512 字节扇区', c: 'var(--green)' }
    ];
    const box = document.getElementById('ata-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('ata-result', r.t + '：' + r.d);
    }, i * 800));
};

// ==================== 扇区与簇 ====================
MiniSimulators.sectorCluster = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px"><b>扇区</b>是磁盘最小读写单位（通常 512B）；<b>簇</b>是文件系统的分配单位，由若干连续扇区组成。文件按簇分配以减少表项数量。</p>
        <div class="mini-stage" id="sc-stage">
            <div id="sc-blocks" style="display:flex;gap:3px;justify-content:center;margin-bottom:8px;flex-wrap:wrap"></div>
            <div id="sc-log" style="font-family:var(--mono);font-size:11px;color:var(--text-dim);text-align:center"></div>
        </div>
        <div class="mini-result" id="sc-result">点「组簇」看 4 个扇区如何合成 1 个簇</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._sectorClusterAnim()">▶ 扇区组簇</button>`);
};
MiniSimulators._sectorClusterAnim = function() {
    const box = document.getElementById('sc-blocks');
    if (box) {
        box.innerHTML = '';
        for (let i = 0; i < 8; i++) {
            const b = document.createElement('div');
            b.id = 'sc-s' + i;
            b.style.cssText = 'width:34px;height:30px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:9px;color:var(--text-muted)';
            b.textContent = 'S' + i;
            box.appendChild(b);
        }
    }
    const steps = [
        { ids: [0, 1, 2, 3], color: 'var(--blue)', log: '扇区 S0~S3（每个 512B）合为簇 #0', r: '4 个连续扇区 = 1 簇（2KB），文件系统按簇登记' },
        { ids: [4, 5, 6, 7], color: 'var(--green)', log: '扇区 S4~S7 合为簇 #1', r: '下一簇 #1，文件占多簇时用 FAT 把簇串起来' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        s.ids.forEach(id => { const b = document.getElementById('sc-s' + id); if (b) { b.style.background = 'rgba(0,0,0,.45)'; b.style.borderColor = s.color; b.style.color = s.color; } });
        miniSet('sc-log', s.log);
        miniSet('sc-result', s.r);
    }, i * 1000));
};

// ==================== 磁盘流 ====================
MiniSimulators.diskStream = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">磁盘只能按扇区整块读，但上层想<b>按字节</b>定位。磁盘流封装：把字节偏移换算成「扇区号 + 扇区内偏移」，自动读扇区再取出所需字节。</p>
        <div class="mini-stage" id="ds-stage">
            <div style="text-align:center;font-family:var(--mono);font-size:12px;margin-bottom:8px">读取字节偏移 = <span style="color:var(--blue)">1030</span></div>
            <div id="ds-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="ds-result">点「定位」看字节偏移如何换算到扇区</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._diskStreamAnim()">▶ 字节定位</button>`);
};
MiniSimulators._diskStreamAnim = function() {
    const rows = [
        { t: '扇区号 = 1030 / 512', d: '= 2 → 数据落在第 2 个扇区', c: 'var(--blue)' },
        { t: '扇区内偏移 = 1030 % 512', d: '= 6 → 该扇区内第 6 字节', c: 'var(--yellow)' },
        { t: 'read sector 2', d: '读出第 2 扇区 512 字节到缓冲区', c: 'var(--purple)' },
        { t: 'buf[6]', d: '从缓冲区第 6 字节起返回，对上层呈现连续字节流', c: 'var(--green)' }
    ];
    const box = document.getElementById('ds-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('ds-result', r.t + '：' + r.d);
    }, i * 800));
};

// ==================== FAT 表 ====================
MiniSimulators.fatTable = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">FAT 是一张<b>簇链表</b>：每个表项存「下一个簇号」，文件从首簇出发顺着链一路找下去，遇到 <b>EOF</b> 标记表示文件结束。</p>
        <div class="mini-stage" id="fat-stage">
            <div id="fat-chain" style="display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap;margin-bottom:8px"></div>
            <div id="fat-log" style="font-family:var(--mono);font-size:11px;color:var(--text-dim);text-align:center"></div>
        </div>
        <div class="mini-result" id="fat-result">点「追链」看文件如何顺簇链读取</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._fatTableAnim()">▶ 追踪簇链</button>`);
};
MiniSimulators._fatTableAnim = function() {
    const box = document.getElementById('fat-chain');
    if (box) box.innerHTML = '';
    const nodes = [
        { c: '簇2', next: '→3', color: 'var(--blue)', log: 'FAT[2] = 3，文件首簇是 2，下一簇 3' },
        { c: '簇3', next: '→5', color: 'var(--green)', log: 'FAT[3] = 5，跳过被占的簇 4，下一簇 5' },
        { c: '簇5', next: 'EOF', color: 'var(--purple)', log: 'FAT[5] = 0xFFFF (EOF)，文件到此结束' }
    ];
    nodes.forEach((n, i) => setTimeout(() => {
        if (box) {
            if (i > 0) {
                const arr = document.createElement('span');
                arr.style.cssText = 'color:var(--text-muted);font-family:var(--mono)';
                arr.textContent = '→';
                box.appendChild(arr);
            }
            const e = document.createElement('div');
            e.className = 'bounce-in';
            e.style.cssText = `text-align:center;background:rgba(0,0,0,.3);border:1px solid ${n.color};border-radius:6px;padding:6px 10px;font-family:var(--mono);font-size:11px`;
            e.innerHTML = `<b style="color:${n.color}">${n.c}</b><div style="font-size:9px;color:var(--text-muted)">FAT ${n.next}</div>`;
            box.appendChild(e);
        }
        miniSet('fat-log', n.log);
        miniSet('fat-result', n.log);
    }, i * 950));
};

// ==================== VFS 虚拟文件系统 ====================
MiniSimulators.vfsMini = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">VFS 提供统一接口 <b>fopen/fread/fclose</b>，上层不关心底层是 FAT16 还是别的格式。VFS 按文件系统类型把调用<b>分派</b>给对应驱动。</p>
        <div class="mini-stage" id="vfs-stage">
            <div id="vfs-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="vfs-result">点「打开」看 fopen 如何被分派到具体驱动</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._vfsMiniAnim()">▶ fopen 分派</button>`);
};
MiniSimulators._vfsMiniAnim = function() {
    const rows = [
        { t: 'fopen("0:/a.txt")', d: '用户层统一调用，不管底层格式', c: 'var(--blue)' },
        { t: 'VFS resolve', d: 'VFS 解析驱动号 0:，查它挂载的文件系统类型', c: 'var(--yellow)' },
        { t: 'dispatch → FAT16', d: '匹配到 FAT16 驱动，调用其 fat16_open', c: 'var(--purple)' },
        { t: 'return fd', d: 'FAT16 解析目录项，返回文件描述符给上层', c: 'var(--green)' }
    ];
    const box = document.getElementById('vfs-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('vfs-result', r.t + '：' + r.d);
    }, i * 800));
};

// ==================== 文件描述符 ====================
MiniSimulators.fileDescriptor = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">打开文件返回一个<b>整数句柄 fd</b>，它索引内核的描述符表，表项记录文件位置、所属文件系统等。后续 fread(fd) 凭这个号找回文件状态。</p>
        <div class="mini-stage" id="fd-stage">
            <div id="fd-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="fd-result">点「打开」看 fd 如何索引描述符表</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._fileDescriptorAnim()">▶ 分配 fd</button>`);
};
MiniSimulators._fileDescriptorAnim = function() {
    const rows = [
        { t: 'fd 0~2', d: '预留给 stdin / stdout / stderr', c: 'var(--text-muted)' },
        { t: 'fopen → fd = 3', d: '内核在描述符表找到空槽 3 并登记', c: 'var(--blue)' },
        { t: 'table[3]', d: '存：文件偏移=0、文件系统指针、私有数据', c: 'var(--green)' },
        { t: 'fread(3, ...)', d: '凭 fd=3 取回表项，从记录的偏移继续读', c: 'var(--purple)' }
    ];
    const box = document.getElementById('fd-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('fd-result', r.t + '：' + r.d);
    }, i * 800));
};

// ==================== 路径解析 ====================
MiniSimulators.pathParser = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">内核把路径 <b>0:/dir/file</b> 拆成「<b>驱动号</b> + <b>路径段链表</b>」：先取冒号前的驱动号，再按 / 切出每一段串成链表供逐级查找。</p>
        <div class="mini-stage" id="pp-stage">
            <div style="text-align:center;font-family:var(--mono);font-size:13px;margin-bottom:8px">path = <span style="color:var(--blue)">0:/bin/sh</span></div>
            <div id="pp-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="pp-result">点「解析」看路径如何拆成驱动号 + 段链表</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._pathParserAnim()">▶ 解析路径</button>`);
};
MiniSimulators._pathParserAnim = function() {
    const rows = [
        { t: '驱动号 = 0', d: '冒号前的数字 → 0 号磁盘驱动', c: 'var(--yellow)' },
        { t: 'segment "bin"', d: '第一段路径，建立链表节点 part1', c: 'var(--blue)' },
        { t: 'segment "sh"', d: '第二段路径 part1.next = part2', c: 'var(--green)' },
        { t: 'part2.next = NULL', d: '链表结束，驱动逐段查目录即可定位文件', c: 'var(--purple)' }
    ];
    const box = document.getElementById('pp-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('pp-result', r.t + '：' + r.d);
    }, i * 800));
};
/* =====================================================================
 * 分类六 · ⚙️ 任务与程序
 * tssMini taskState processMini contextSwitch multitask
 * elfStruct programLoad linkerScript
 * ===================================================================== */

// ==================== TSS 任务状态段 ====================
MiniSimulators.tssMini = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">TSS 任务状态段在保护模式里专门保存 <b>Ring0 的栈指针 ss0:esp0</b>。当 Ring3 经中断陷入内核时，CPU 自动从 TSS 取出内核栈，切到 Ring0。</p>
        <div class="mini-stage" id="tss-stage">
            <div id="tss-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="tss-result">点「切栈」看陷入内核时如何取内核栈</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._tssMiniAnim()">▶ Ring3→Ring0 切栈</button>`);
};
MiniSimulators._tssMiniAnim = function() {
    const rows = [
        { t: 'TSS.ss0 / esp0', d: '内核启动时预设好 Ring0 栈段与栈顶', c: 'var(--blue)' },
        { t: 'Ring3 用户程序 int 0x80', d: '用户态触发中断，请求陷入内核', c: 'var(--yellow)' },
        { t: 'CPU 读 TSS', d: '硬件自动从 TSS 取出 ss0:esp0', c: 'var(--purple)' },
        { t: '切换到内核栈', d: 'SS:ESP 换成内核栈，安全地在 Ring0 运行', c: 'var(--green)' }
    ];
    const box = document.getElementById('tss-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('tss-result', r.t + '：' + r.d);
    }, i * 800));
};

// ==================== 任务现场 ====================
MiniSimulators.taskState = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">任务现场是一套<b>寄存器快照</b>：通用寄存器、段寄存器、eip、eflags、栈指针。切换任务时把它保存下来，恢复时原样灌回，任务感觉不到被中断过。</p>
        <div class="mini-stage" id="ts-stage">
            <div id="ts-grid" style="display:flex;flex-wrap:wrap;gap:5px;justify-content:center"></div>
        </div>
        <div class="mini-result" id="ts-result">点「快照」看一套现场含哪些寄存器</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._taskStateAnim()">▶ 保存现场</button>`);
};
MiniSimulators._taskStateAnim = function() {
    const regs = [
        { n: 'eax', v: '0x08', c: 'var(--blue)' },
        { n: 'ebx', v: '0x10', c: 'var(--blue)' },
        { n: 'eip', v: '0x4012', c: 'var(--green)' },
        { n: 'esp', v: '0x7FF0', c: 'var(--purple)' },
        { n: 'eflags', v: '0x202', c: 'var(--yellow)' },
        { n: 'cs', v: '0x1B', c: 'var(--pink)' }
    ];
    const box = document.getElementById('ts-grid');
    if (box) box.innerHTML = '';
    regs.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'bounce-in';
        e.style.cssText = `text-align:center;background:rgba(0,0,0,.3);border:1px solid ${r.c};border-radius:6px;padding:6px 10px;font-family:var(--mono);font-size:11px`;
        e.innerHTML = `<div style="font-size:9px;color:var(--text-muted)">${r.n}</div><b style="color:${r.c}">${r.v}</b>`;
        box.appendChild(e);
        miniSet('ts-result', '保存 ' + r.n + ' = ' + r.v + '（全部存入该任务的 registers 结构）');
    }, i * 600));
    setTimeout(() => miniSet('ts-result', '现场齐全：切回时把这些值原样写回寄存器即可无缝续跑'), regs.length * 600);
};

// ==================== 进程 ====================
MiniSimulators.processMini = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">进程是一个<b>资源容器</b>：装着程序的内存映像（代码/数据）、独立的栈、文件等资源，并关联一个或多个<b>任务</b>来真正执行。</p>
        <div class="mini-stage" id="proc-stage">
            <div id="proc-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="proc-result">点「创建」看一个进程由哪些资源构成</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._processMiniAnim()">▶ 创建进程</button>`);
};
MiniSimulators._processMiniAnim = function() {
    const rows = [
        { t: 'program image', d: '从磁盘加载的代码段 + 数据段，放进进程内存', c: 'var(--blue)' },
        { t: 'stack', d: '为进程分配独立的栈空间', c: 'var(--purple)' },
        { t: 'task', d: '创建关联任务：含寄存器现场、自己的页目录', c: 'var(--green)' },
        { t: 'allocations[]', d: '记录该进程 malloc 的内存，退出时统一回收', c: 'var(--yellow)' }
    ];
    const box = document.getElementById('proc-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('proc-result', r.t + '：' + r.d);
    }, i * 800));
};

// ==================== 上下文切换 ====================
MiniSimulators.contextSwitch = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">上下文切换的核心两步：把<b>当前任务</b>的寄存器现场保存进它的结构，再把<b>下一个任务</b>的现场恢复进 CPU，连页目录(CR3)一起换。</p>
        <div class="mini-stage" id="cs-stage">
            <div style="display:flex;align-items:center;justify-content:space-around;font-family:var(--mono);font-size:12px;margin-bottom:8px">
                <span id="cs-cur" style="color:var(--blue)">任务 A 运行中</span>
                <span style="color:var(--text-muted)">→</span>
                <span id="cs-next" style="color:var(--text-muted)">任务 B 就绪</span>
            </div>
            <div id="cs-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="cs-result">点「切换」看 A 让出 CPU、B 接管</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._contextSwitchAnim()">▶ 切 A→B</button>`);
};
MiniSimulators._contextSwitchAnim = function() {
    const steps = [
        { cur: '任务 A 暂停', next: '任务 B 就绪', t: '保存 A 现场', d: 'A 的 eax/eip/esp... 存进 taskA.registers', c: 'var(--blue)' },
        { cur: '任务 A 暂停', next: '任务 B 就绪', t: '切换页目录', d: 'CR3 ← taskB 的页目录，地址空间换成 B 的', c: 'var(--purple)' },
        { cur: '任务 A 暂停', next: '任务 B 运行中', t: '恢复 B 现场', d: '把 taskB.registers 灌回 CPU，iret 跳到 B 的 eip', c: 'var(--green)' }
    ];
    const box = document.getElementById('cs-rows');
    if (box) box.innerHTML = '';
    steps.forEach((s, i) => setTimeout(() => {
        miniSet('cs-cur', s.cur);
        const nx = document.getElementById('cs-next');
        if (nx) { nx.textContent = s.next; nx.style.color = s.next.indexOf('运行') >= 0 ? 'var(--green)' : 'var(--text-muted)'; }
        if (box) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${s.c};border-radius:0 4px 4px 0;padding:6px 10px`;
            e.innerHTML = `<b style="color:${s.c}">${s.t}</b> — ${s.d}`;
            box.appendChild(e);
        }
        miniSet('cs-result', s.t + '：' + s.d);
    }, i * 900));
};

// ==================== 多任务轮转 ====================
MiniSimulators.multitask = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">多任务靠时钟中断驱动<b>轮转</b>：每个任务跑一小段时间片，时钟一到就切到下一个任务，循环往复，宏观上看起来多个程序在同时跑。</p>
        <div class="mini-stage" id="mt-stage">
            <div id="mt-tasks" style="display:flex;gap:8px;justify-content:center;margin-bottom:8px"></div>
            <div id="mt-log" style="font-family:var(--mono);font-size:11px;color:var(--text-dim);text-align:center"></div>
        </div>
        <div class="mini-result" id="mt-result">点「轮转」看 CPU 在三个任务间切换</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._multitaskAnim()">▶ 时间片轮转</button>`);
};
MiniSimulators._multitaskAnim = function() {
    const names = ['任务A', '任务B', '任务C'];
    const box = document.getElementById('mt-tasks');
    if (box) {
        box.innerHTML = '';
        names.forEach((n, i) => {
            const e = document.createElement('div');
            e.id = 'mt-t' + i;
            e.style.cssText = 'background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:11px;color:var(--text-muted)';
            e.textContent = n;
            box.appendChild(e);
        });
    }
    const seq = [0, 1, 2, 0, 1];
    seq.forEach((idx, i) => setTimeout(() => {
        names.forEach((n, k) => { const e = document.getElementById('mt-t' + k); if (e) { e.style.background = 'rgba(0,0,0,.3)'; e.style.borderColor = 'var(--border)'; e.style.color = 'var(--text-muted)'; } });
        const cur = document.getElementById('mt-t' + idx);
        if (cur) { cur.style.background = 'rgba(34,197,94,.3)'; cur.style.borderColor = 'var(--green)'; cur.style.color = 'var(--green)'; cur.classList.add('node-flash'); }
        miniSet('mt-log', '⏱ 时钟中断 → 切到 ' + names[idx]);
        miniSet('mt-result', names[idx] + ' 占用 CPU 一个时间片，时钟到期即让出给下一个');
    }, i * 700));
};

// ==================== ELF 文件结构 ====================
MiniSimulators.elfStruct = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">ELF 是可执行文件格式：开头是 <b>ELF 头</b>（魔数 0x7F 'ELF'、入口地址 e_entry），随后是<b>程序头表</b>，描述每个要加载到内存的段。</p>
        <div class="mini-stage" id="elf-stage">
            <div id="elf-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="elf-result">点「解析」看 ELF 头与程序头如何排布</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._elfStructAnim()">▶ 解析 ELF</button>`);
};
MiniSimulators._elfStructAnim = function() {
    const rows = [
        { t: 'e_ident 魔数', d: '0x7F 45 4C 46 = "\\x7FELF"，校验是否 ELF', c: 'var(--yellow)' },
        { t: 'e_entry 入口', d: '程序第一条指令的虚拟地址（如 0x400000）', c: 'var(--blue)' },
        { t: 'e_phoff 程序头偏移', d: '指向程序头表，描述各可加载段', c: 'var(--purple)' },
        { t: 'PT_LOAD 段', d: '类型为 LOAD 的段需被映射进内存执行', c: 'var(--green)' }
    ];
    const box = document.getElementById('elf-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('elf-result', r.t + '：' + r.d);
    }, i * 800));
};

// ==================== 程序段加载 ====================
MiniSimulators.programLoad = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">加载程序：把 ELF 里每个 <b>PT_LOAD 段</b>读到内存，按程序头指定的虚拟地址<b>建立页映射</b>，最后把任务的 eip 设为 e_entry 即可开跑。</p>
        <div class="mini-stage" id="pl-stage">
            <div id="pl-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="pl-result">点「加载」看可加载段如何落到虚拟空间</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._programLoadAnim()">▶ 加载程序</button>`);
};
MiniSimulators._programLoadAnim = function() {
    const rows = [
        { t: '读 .text 段', d: '代码段读入内存物理页，映射到虚址 0x400000', c: 'var(--blue)' },
        { t: '读 .data 段', d: '数据段映射到其 p_vaddr 指定的虚拟地址', c: 'var(--green)' },
        { t: 'map pages', d: '为进程页目录建立 虚址→物理页 的映射项', c: 'var(--purple)' },
        { t: 'task.eip = e_entry', d: '把任务入口设为 ELF 入口地址，调度即从此执行', c: 'var(--yellow)' }
    ];
    const box = document.getElementById('pl-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('pl-result', r.t + '：' + r.d);
    }, i * 800));
};

// ==================== 链接脚本 ====================
MiniSimulators.linkerScript = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">linker.ld 链接脚本控制各段的<b>虚拟地址与排列顺序</b>：用 . = 0x100000 设起始地址，再依次摆放 .text / .data / .bss，决定内核在内存的布局。</p>
        <div class="mini-stage" id="ls-stage">
            <div id="ls-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="ls-result">点「布局」看链接脚本如何安排各段地址</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._linkerScriptAnim()">▶ 解析 linker.ld</button>`);
};
MiniSimulators._linkerScriptAnim = function() {
    const rows = [
        { t: '. = 0x100000', d: '设定位置计数器：内核从 1MB 处开始', c: 'var(--yellow)' },
        { t: '.text : { *(.text) }', d: '所有代码段放最前，地址从 0x100000 起', c: 'var(--blue)' },
        { t: '.data : { *(.data) }', d: '已初始化数据紧随代码段之后', c: 'var(--green)' },
        { t: '.bss : { *(.bss) }', d: '未初始化数据放最后，加载时清零', c: 'var(--purple)' }
    ];
    const box = document.getElementById('ls-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('ls-result', r.t + '：' + r.d);
    }, i * 800));
};
/* =====================================================================
 * 分类七 · 🔧 其它基石概念
 * bootProcess structurePeach linkedNode keyboardScan keyBuffer asciiTable
 * ===================================================================== */

// ==================== 启动流程 ====================
MiniSimulators.bootProcess = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">开机一条龙：通电 → BIOS 自检 → 把第一个扇区读到 <b>0x7C00</b> → 检查结尾魔数 <b>0xAA55</b> → 跳进去执行引导程序，由它接力加载内核。</p>
        <div class="mini-stage" id="boot-stage">
            <div id="boot-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="boot-result">点「开机」看从上电到执行引导扇区</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._bootProcessAnim()">▶ 模拟开机</button>`);
};
MiniSimulators._bootProcessAnim = function() {
    const rows = [
        { t: '① 上电', d: 'CPU 复位，从 0xFFFF0 取第一条指令（BIOS）', c: 'var(--yellow)' },
        { t: '② BIOS 自检', d: 'POST 检测内存/设备，选定启动盘', c: 'var(--blue)' },
        { t: '③ 读 0x7C00', d: '把启动盘第 1 扇区（512B）载入 0x7C00', c: 'var(--purple)' },
        { t: '④ 校验 0xAA55', d: '扇区最后两字节须为 0x55 0xAA，否则不可引导', c: 'var(--pink)' },
        { t: '⑤ 跳转执行', d: 'jmp 0x7C00 进入引导程序，开始加载内核', c: 'var(--green)' }
    ];
    const box = document.getElementById('boot-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('boot-result', r.t + '：' + r.d);
    }, i * 800));
};

// ==================== C 结构体 ====================
MiniSimulators.structurePeach = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">结构体把多个字段<b>连续打包</b>成一个整体。各字段按声明顺序在内存里挨着排（可能有对齐填充），用 . 访问，整块可一次性读写。</p>
        <div class="mini-stage" id="struct-stage">
            <div style="text-align:center;font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-bottom:6px">struct process { int id; char name[4]; void* ptr; }</div>
            <div id="struct-cells" style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap"></div>
        </div>
        <div class="mini-result" id="struct-result">点「打包」看字段如何连续摆放</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._structurePeachAnim()">▶ 打包字段</button>`);
};
MiniSimulators._structurePeachAnim = function() {
    const cells = [
        { off: '+0', f: 'id (4B)', c: 'var(--blue)' },
        { off: '+4', f: 'name[4]', c: 'var(--green)' },
        { off: '+8', f: 'ptr (4B)', c: 'var(--purple)' }
    ];
    const box = document.getElementById('struct-cells');
    if (box) box.innerHTML = '';
    cells.forEach((c, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'bounce-in';
        e.style.cssText = `text-align:center;background:rgba(0,0,0,.3);border:1px solid ${c.c};border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:11px`;
        e.innerHTML = `<div style="font-size:9px;color:var(--text-muted)">偏移 ${c.off}</div><b style="color:${c.c}">${c.f}</b>`;
        box.appendChild(e);
        miniSet('struct-result', '字段 ' + c.f + ' 位于结构体偏移 ' + c.off + '（总大小 = 各字段连续累加）');
    }, i * 800));
    setTimeout(() => miniSet('struct-result', '整个 struct 占 12 字节连续内存，p->ptr 即访问偏移 +8 处'), cells.length * 800);
};

// ==================== 链表节点 ====================
MiniSimulators.linkedNode = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">链表节点 = <b>数据 data</b> + <b>指针 next</b>。各节点散落在内存任意位置，靠 next 指针串成一条链，遍历时顺着指针一个个走。</p>
        <div class="mini-stage" id="ln-stage">
            <div id="ln-chain" style="display:flex;gap:4px;justify-content:center;align-items:center;flex-wrap:wrap"></div>
        </div>
        <div class="mini-result" id="ln-result">点「串联」看节点如何用 next 连成链</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._linkedNodeAnim()">▶ 串联节点</button>`);
};
MiniSimulators._linkedNodeAnim = function() {
    const nodes = [
        { data: '10', next: '→', c: 'var(--blue)', log: '节点1：data=10, next 指向节点2' },
        { data: '20', next: '→', c: 'var(--green)', log: '节点2：data=20, next 指向节点3' },
        { data: '30', next: 'NULL', c: 'var(--purple)', log: '节点3：data=30, next=NULL 表示链尾' }
    ];
    const box = document.getElementById('ln-chain');
    if (box) box.innerHTML = '';
    nodes.forEach((n, i) => setTimeout(() => {
        if (box) {
            if (i > 0) {
                const arr = document.createElement('span');
                arr.style.cssText = 'color:var(--text-muted);font-family:var(--mono);font-size:14px';
                arr.textContent = '→';
                box.appendChild(arr);
            }
            const e = document.createElement('div');
            e.className = 'bounce-in';
            e.style.cssText = `display:flex;font-family:var(--mono);font-size:11px;border:1px solid ${n.c};border-radius:6px;overflow:hidden`;
            e.innerHTML = `<span style="padding:6px 8px;background:rgba(0,0,0,.3);color:${n.c}">data=${n.data}</span><span style="padding:6px 8px;background:rgba(0,0,0,.5);color:var(--text-muted)">next ${n.next}</span>`;
            box.appendChild(e);
        }
        miniSet('ln-result', n.log);
    }, i * 850));
};

// ==================== PS2 扫描码 ====================
MiniSimulators.keyboardScan = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">键盘按键不直接给 ASCII，而是给 <b>扫描码</b>：按下发通码、松开发断码（通码|0x80）。内核查扫描码表把它翻译成字符。</p>
        <div class="mini-stage" id="ks-stage">
            <div id="ks-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="ks-result">点「按键」看扫描码如何转成字符 'A'</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._keyboardScanAnim()">▶ 按下 A 键</button>`);
};
MiniSimulators._keyboardScanAnim = function() {
    const rows = [
        { t: '按下 A', d: '键盘产生通码 0x1E，触发 IRQ1', c: 'var(--blue)' },
        { t: 'in al, 0x60', d: '内核从数据端口 0x60 读出扫描码 0x1E', c: 'var(--yellow)' },
        { t: '查扫描码表', d: 'scancode_table[0x1E] = \'A\'', c: 'var(--green)' },
        { t: '松开 A', d: '产生断码 0x9E (0x1E|0x80)，内核据此忽略', c: 'var(--purple)' }
    ];
    const box = document.getElementById('ks-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('ks-result', r.t + '：' + r.d);
    }, i * 800));
};

// ==================== 键盘环形缓冲 ====================
MiniSimulators.keyBuffer = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">键盘中断把字符放进<b>环形队列</b>：<b>head</b> 写入、<b>tail</b> 读出，指针到尾部就绕回开头。用户程序从 tail 取字符，互不丢失。</p>
        <div class="mini-stage" id="kb-stage">
            <div id="kb-cells" style="display:flex;gap:4px;justify-content:center;margin-bottom:8px"></div>
            <div id="kb-log" style="font-family:var(--mono);font-size:11px;color:var(--text-dim);text-align:center"></div>
        </div>
        <div class="mini-result" id="kb-result">点「收发」看字符如何入队再被取走</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._keyBufferAnim()">▶ 入队/出队</button>`);
};
MiniSimulators._keyBufferAnim = function() {
    const box = document.getElementById('kb-cells');
    const size = 6;
    if (box) {
        box.innerHTML = '';
        for (let i = 0; i < size; i++) {
            const c = document.createElement('div');
            c.id = 'kb-c' + i;
            c.style.cssText = 'width:30px;height:30px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:12px;color:var(--text-muted)';
            c.textContent = '·';
            box.appendChild(c);
        }
    }
    const steps = [
        { idx: 0, ch: 'H', read: false, log: "中断写入 'H' 到 head=0，head→1", r: '键盘 ISR 把字符放到 head 位置，head 前移' },
        { idx: 1, ch: 'i', read: false, log: "中断写入 'i' 到 head=1，head→2", r: '继续入队，head 环形前移' },
        { idx: 0, ch: '·', read: true, log: "用户从 tail=0 读出 'H'，tail→1", r: '用户态从 tail 取字符，tail 前移，槽位复用' }
    ];
    steps.forEach((s, i) => setTimeout(() => {
        const c = document.getElementById('kb-c' + s.idx);
        if (c) {
            c.textContent = s.ch;
            c.style.background = s.read ? 'rgba(0,0,0,.3)' : 'rgba(0,229,255,.3)';
            c.style.borderColor = s.read ? 'var(--border)' : 'var(--blue)';
            c.style.color = s.read ? 'var(--text-muted)' : 'var(--blue)';
            c.classList.add('node-flash');
        }
        miniSet('kb-log', s.log);
        miniSet('kb-result', s.r);
    }, i * 950));
};

// ==================== ASCII 编码 ====================
MiniSimulators.asciiTable = function(container) {
    container.innerHTML = miniWrap(`
        <p style="color:var(--text-dim);margin-bottom:10px">ASCII 把字符映射成数值：<b>'0'=48</b>、<b>'A'=65</b>、<b>'a'=97</b>。内核里字符本质是个小整数，靠加减偏移就能做大小写、数字转换。</p>
        <div class="mini-stage" id="ascii-stage">
            <div id="ascii-rows" style="display:flex;flex-direction:column;gap:4px;font-family:var(--mono);font-size:11px"></div>
        </div>
        <div class="mini-result" id="ascii-result">点「查表」看字符与数值如何对应换算</div>
    `, `<button class="btn-mini-action" onclick="MiniSimulators._asciiTableAnim()">▶ 字符↔数值</button>`);
};
MiniSimulators._asciiTableAnim = function() {
    const rows = [
        { t: "'0' = 48", d: "数字字符起点，'9'=57，c-'0' 得到真实数值", c: 'var(--blue)' },
        { t: "'A' = 65", d: "大写字母起点，'Z'=90", c: 'var(--green)' },
        { t: "'a' = 97", d: "小写字母起点，与大写相差 32", c: 'var(--yellow)' },
        { t: "大小写转换", d: "'A' + 32 = 'a'：加减 0x20 即可切换大小写", c: 'var(--purple)' }
    ];
    const box = document.getElementById('ascii-rows');
    if (box) box.innerHTML = '';
    rows.forEach((r, i) => setTimeout(() => {
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = `background:rgba(0,0,0,.3);border-left:3px solid ${r.c};border-radius:0 4px 4px 0;padding:6px 10px`;
        e.innerHTML = `<b style="color:${r.c}">${r.t}</b> — ${r.d}`;
        box.appendChild(e);
        miniSet('ascii-result', r.t + '：' + r.d);
    }, i * 800));
};

/* =====================================================================
 * 标签表 · key → 中文按钮名（覆盖全部 50 个前置小模拟）
 * ===================================================================== */
const PREREQ_SIM_LABELS = {
    // 🧮 CPU 与寄存器
    cpuRegisters: '通用寄存器',
    segmentRegisters: '段寄存器',
    controlRegisters: '控制寄存器',
    logicGate: '逻辑门/晶体管',
    asmInstr: '汇编指令',
    callConvention: '调用约定',
    byteOrder: '字节序',
    // 🔁 模式与寻址
    realModeAddr: '实模式寻址',
    protectedMode: '保护模式',
    privilegeRing: '特权级 Ring',
    gdtMini: 'GDT',
    segmentSelector: '段选择子',
    a20Line: 'A20 地址线',
    crossCompile: '交叉编译',
    // ⚡ 中断与端口
    ivtMini: '中断向量表 IVT',
    idtMini: '中断描述符表 IDT',
    picIrq: 'PIC/IRQ',
    isrFrame: '中断栈帧',
    int80Mini: 'int 0x80 软中断',
    portIO: '端口 I/O',
    biosService: 'BIOS 中断服务',
    // 🧠 内存与存储
    memoryLayout: '内存布局',
    heapAlloc: '堆分配',
    bitmap: '位图标记',
    pagingMini: '分页',
    pageTableMini: '页目录/页表',
    virtualAddr: '虚拟地址翻译',
    stackMini: '栈',
    textVideoMem: '文本显存',
    // 💾 磁盘与文件系统
    ataLba: 'ATA/LBA 寻址',
    sectorCluster: '扇区与簇',
    diskStream: '磁盘流',
    fatTable: 'FAT 表',
    vfsMini: 'VFS 虚拟文件系统',
    fileDescriptor: '文件描述符',
    pathParser: '路径解析',
    // ⚙️ 任务与程序
    tssMini: 'TSS 任务状态段',
    taskState: '任务现场',
    processMini: '进程',
    contextSwitch: '上下文切换',
    multitask: '多任务轮转',
    elfStruct: 'ELF 文件结构',
    programLoad: '程序段加载',
    linkerScript: '链接脚本',
    // 🔧 其它基石概念
    bootProcess: '启动流程',
    structurePeach: 'C 结构体',
    linkedNode: '链表节点',
    keyboardScan: 'PS2 扫描码',
    keyBuffer: '键盘环形缓冲',
    asciiTable: 'ASCII 编码'
};

if (typeof window !== 'undefined') {
    window.MiniSimulators = MiniSimulators;
    window.PREREQ_SIM_LABELS = PREREQ_SIM_LABELS;
}
