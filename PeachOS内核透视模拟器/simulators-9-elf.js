/**
 * 模块九 · ELF 加载器 —— 主面板模拟器
 *
 * 知识点（与 data.js elf.topics 的 simulate 字段一一对应）：
 *   elfExplained / elfLoader1 / elfLoader2 / elfLoader3 /
 *   elfLoader4 / elfLoader5 / elfLoader6
 *
 * codeHL(n) 对齐 codes/code-9-elf.js 对应 code 字符串的「面板相对行号」(第 1 行=1)。
 * DOM id 统一用 elf- 前缀，避免与其他模块冲突；所有 DOM 访问均做 if($('id')) 防御。
 */

// ===== M9-01 ELF 文件结构详解（概念课）=====
Simulators.elfExplained = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== ELF 文件结构详解 =====', 'info');
    explain('ELF = 文件头(ELF Header) + 程序头表(Program Headers) + 节区(Sections)。', 'info');
    explain('文件头里有魔数 0x7F"ELF"、入口 e_entry、程序头表偏移 e_phoff。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;margin-bottom:14px">
                <div id="elf-x-hdr" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-size:11px">
                    <div style="font-size:20px">🧾</div><b style="color:var(--blue)">ELF Header</b>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:6px">魔数 / e_entry / e_phoff</div>
                </div>
                <div id="elf-x-ph" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-size:11px">
                    <div style="font-size:20px">📦</div><b style="color:var(--purple)">Program Headers</b>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:6px">PT_LOAD 段 → p_vaddr</div>
                </div>
                <div id="elf-x-sec" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-size:11px">
                    <div style="font-size:20px">🗂️</div><b style="color:var(--green)">Sections</b>
                    <div style="font-size:10px;color:var(--text-dim);margin-top:6px">.text / .data / 符号表</div>
                </div>
            </div>
            <div id="elf-x-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="elf-x-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备解析 ELF 结构…</div>
        </div>`);
    setMetrics(0, 0, 'ELF 格式');
    const steps = [
        { hl: [5], box: 'elf-x-hdr', c: 'var(--blue)', t: '魔数 e_ident[0..3] = 0x7F "E" "L" "F"，标识这是 ELF 文件', s: '① 校验魔数' },
        { hl: [7], box: 'elf-x-hdr', c: 'var(--blue)', t: 'e_entry：程序入口虚拟地址，CPU 从这里开始执行', s: '② 读 e_entry 入口' },
        { hl: [13, 16], box: 'elf-x-ph', c: 'var(--purple)', t: '程序头表：每个 PT_LOAD 段描述「加载到哪个 p_vaddr」', s: '③ 遍历程序头' },
        { hl: [22], box: 'elf-x-sec', c: 'var(--green)', t: '加载器流程：校验魔数 → 遍历程序头 → 映射段 → 跳 e_entry', s: '④ 段加载就位' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).classList.add('node-flash'); }
        if ($('elf-x-pipe')) flyBall($('elf-x-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('elf-x-status')) $('elf-x-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'ELF 格式');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 理解 ELF 头与程序头，是后面实现 ELF 加载器的格式基础。', 'success');
        if ($('elf-x-status')) $('elf-x-status').textContent = '✓ ELF 结构解析完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M9-02 实现 ELF 加载器(1)：校验魔数与类型（src/loader/formats/elfloader.c）=====
Simulators.elfLoader1 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 ELF 加载器(1)：合法性校验 =====', 'info');
    explain('加载器读懂文件的第一步：逐项校验魔数、位宽、字节序、可执行类型。', 'info');
    explain('任一项不通过即视为非法 ELF，返回 -EINFORMAT。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">elf_validate_loaded() 逐项校验</div>
            <div id="elf-v-list" style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px">
                <div id="elf-v-0" style="display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px;font-size:12px;font-family:var(--mono)"><span style="width:18px">·</span>魔数 0x7F"ELF"</div>
                <div id="elf-v-1" style="display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px;font-size:12px;font-family:var(--mono)"><span style="width:18px">·</span>位宽 ELFCLASS32(32 位)</div>
                <div id="elf-v-2" style="display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px;font-size:12px;font-family:var(--mono)"><span style="width:18px">·</span>字节序 ELFDATA2LSB(小端)</div>
                <div id="elf-v-3" style="display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px;font-size:12px;font-family:var(--mono)"><span style="width:18px">·</span>类型 ET_EXEC(可执行)</div>
            </div>
            <div id="elf-v-pipe" class="viz-stage" style="height:38px;margin-bottom:10px"></div>
            <div id="elf-v-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">开始校验…</div>
        </div>`);
    setMetrics(0, 0, 'O(1) 校验');
    const steps = [
        { hl: [2, 7], id: 'elf-v-0', t: 'elf_valid_signature：比对前 4 字节是否为 0x7F"ELF"', s: '魔数通过' },
        { hl: [10, 13], id: 'elf-v-1', t: 'elf_valid_class：e_ident[EI_CLASS] 必须是 ELFCLASS32', s: '32 位通过' },
        { hl: [16, 19], id: 'elf-v-2', t: 'elf_valid_encoding：e_ident[EI_DATA] 必须是小端', s: '字节序通过' },
        { hl: [22, 25], id: 'elf-v-3', t: 'elf_is_executable：e_type==ET_EXEC 且入口≥程序基址', s: '可执行通过' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($(s.id)) {
            $(s.id).style.borderColor = 'var(--green)';
            $(s.id).firstElementChild.textContent = '✓';
            $(s.id).firstElementChild.style.color = 'var(--green)';
        }
        if ($('elf-v-pipe')) flyBall($('elf-v-pipe'), { dir: 'l2r', label: '✓', color: 'var(--green)', dur: '0.6s' });
        if ($('elf-v-status')) $('elf-v-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(1) 校验');
    }, spd(600 + i * 950)));
    State.setTimeout(() => {
        explain('✓ 四项全过 → 返回 PEACHOS_ALL_OK，确认这是合法的 32 位 ELF。', 'success');
        if ($('elf-v-status')) $('elf-v-status').textContent = '✓ 合法 ELF（PEACHOS_ALL_OK）';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 950));
};

// ===== M9-03 实现 ELF 加载器(2)：载入镜像并定位指针（src/loader/formats/elfloader.c）=====
Simulators.elfLoader2 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 ELF 加载器(2)：elf_load 载入镜像 =====', 'info');
    explain('封装 elf_file：打开文件、按大小分配内存、整体读入，再交给解析。', 'info');
    explain('读进来后即可用 elf_header/elf_pheader 在内存里定位各结构指针。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;align-items:center;margin-bottom:14px">
                <div id="elf-l-disk" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:14px;font-size:12px">💽<br><b>磁盘文件</b><div style="font-size:10px;color:var(--text-dim)">blank.elf</div></div>
                <div style="font-size:20px;color:var(--text-dim)">→</div>
                <div id="elf-l-mem" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:14px;font-size:12px">🧠<br><b>elf_memory</b><div id="elf-l-memsz" style="font-size:10px;color:var(--text-dim)">未分配</div></div>
            </div>
            <div id="elf-l-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="elf-l-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备 elf_load…</div>
        </div>`);
    setMetrics(0, 0, 'O(文件大小)');
    const steps = [
        { hl: [4], t: 'fopen(filename,"r")：打开 ELF 文件得到 fd', s: 'fopen 打开文件', sz: null, fly: true },
        { hl: [8], t: 'fstat(fd,&stat)：取得文件字节数 filesize', s: 'fstat 读取大小', sz: 'filesize 已知', fly: false },
        { hl: [10], t: 'kzalloc(stat.filesize)：按大小在堆上分配 elf_memory', s: 'kzalloc 分配内存', sz: '已分配', fly: false },
        { hl: [11], t: 'fread 把整个文件读入 elf_memory', s: 'fread 整体读入', sz: '镜像就位', fly: true },
        { hl: [13], t: 'elf_process_loaded：校验并解析程序头', s: 'process_loaded 解析', sz: '镜像就位', fly: true }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.sz && $('elf-l-memsz')) $('elf-l-memsz').textContent = s.sz;
        if (i === 2 && $('elf-l-mem')) { $('elf-l-mem').style.borderColor = 'var(--purple)'; $('elf-l-mem').classList.add('node-flash'); }
        if (s.fly && $('elf-l-pipe')) flyBall($('elf-l-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--blue)', dur: '0.7s' });
        if ($('elf-l-status')) $('elf-l-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(文件大小)');
    }, spd(600 + i * 950)));
    State.setTimeout(() => {
        explain('✓ ELF 镜像已整体载入内存，elf_file 建立完毕，可定位头与各段。', 'success');
        if ($('elf-l-status')) $('elf-l-status').textContent = '✓ elf_load 完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 950));
};

// ===== M9-04 实现 ELF 加载器(3)：遍历程序头找 PT_LOAD（src/loader/formats/elfloader.c）=====
Simulators.elfLoader3 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 ELF 加载器(3)：识别可加载段 =====', 'info');
    explain('遍历程序头表的 e_phnum 项，挑出 p_type==PT_LOAD 的可加载段。', 'info');
    explain('非 PT_LOAD（如 PT_DYNAMIC/PT_NOTE）跳过，不进内存映像。', 'info');
    const rows = [
        { type: 'PT_PHDR', load: false },
        { type: 'PT_LOAD', load: true },
        { type: 'PT_LOAD', load: true },
        { type: 'PT_NOTE', load: false }
    ];
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">for i in 0..e_phnum：elf_process_pheader(phdr[i])</div>
            <div id="elf-p-list" style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px">
                ${rows.map((r, i) => `<div id="elf-p-${i}" style="display:flex;align-items:center;gap:10px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px;font-size:12px;font-family:var(--mono)"><span style="color:var(--text-dim)">phdr[${i}]</span><b style="color:${r.load ? 'var(--purple)' : 'var(--text-muted)'}">${r.type}</b><span id="elf-p-tag-${i}" style="margin-left:auto;font-size:11px;color:var(--text-dim)">待判定</span></div>`).join('')}
            </div>
            <div id="elf-p-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="elf-p-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">开始遍历程序头…</div>
        </div>`);
    setMetrics(0, 0, 'O(e_phnum)');
    let loaded = 0;
    rows.forEach((r, i) => State.setTimeout(() => {
        explain(`${i + 1}. phdr[${i}] 类型 ${r.type} → ${r.load ? '命中 PT_LOAD，记为可加载段' : '非 PT_LOAD，跳过'}`, r.load ? 'info' : 'warn');
        codeHL(r.load ? [7, 8] : [5]);
        if ($('elf-p-' + i)) $('elf-p-' + i).style.borderColor = r.load ? 'var(--purple)' : 'var(--border)';
        if ($('elf-p-tag-' + i)) { $('elf-p-tag-' + i).textContent = r.load ? '✓ 可加载' : '跳过'; $('elf-p-tag-' + i).style.color = r.load ? 'var(--green)' : 'var(--text-muted)'; }
        if (r.load) { loaded++; if ($('elf-p-pipe')) flyBall($('elf-p-pipe'), { dir: 'l2r', label: 'LOAD', color: 'var(--purple)', dur: '0.7s' }); }
        if ($('elf-p-status')) $('elf-p-status').textContent = `已扫描 ${i + 1}/${rows.length}，命中 PT_LOAD ${loaded} 个`;
        setMetrics(i + 1, loaded, 'O(e_phnum)');
    }, spd(600 + i * 950)));
    State.setTimeout(() => {
        explain(`✓ 遍历完成：${rows.length} 个程序头中找出 ${loaded} 个 PT_LOAD 可加载段。`, 'success');
        codeHL([19, 22]);
        if ($('elf-p-status')) $('elf-p-status').textContent = `✓ 命中 ${loaded} 个 PT_LOAD 段`;
        State.setTimeout(() => { codeHL(); State.setRunning(mod, false); }, spd(700));
    }, spd(600 + rows.length * 950));
};

// ===== M9-05 实现 ELF 加载器(4)：计算虚拟基址与上界（src/loader/formats/elfloader.c）=====
Simulators.elfLoader4 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 ELF 加载器(4)：规划内存布局 =====', 'info');
    explain('每遇一个 PT_LOAD 段，更新整个程序的最低虚拟基址与最高结束地址。', 'info');
    explain('virtual_base 取最小 p_vaddr；virtual_end 取最大 (p_vaddr+p_filesz)。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-dim);margin-bottom:4px"><span>低地址</span><span>虚拟地址空间</span><span>高地址</span></div>
            <div id="elf-b-bar" style="position:relative;height:44px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;margin-bottom:12px;overflow:hidden">
                <div id="elf-b-seg" style="position:absolute;top:6px;bottom:6px;left:50%;width:0;background:linear-gradient(90deg,var(--purple),var(--blue));border-radius:4px;transition:all .5s"></div>
            </div>
            <div style="display:flex;gap:10px;margin-bottom:12px">
                <div style="flex:1;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px;font-size:12px;font-family:var(--mono)">virtual_base = <span id="elf-b-base" style="color:var(--green)">0x0</span></div>
                <div style="flex:1;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px;font-size:12px;font-family:var(--mono)">virtual_end = <span id="elf-b-end" style="color:var(--yellow)">0x0</span></div>
            </div>
            <div id="elf-b-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="elf-b-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备计算基址…</div>
        </div>`);
    setMetrics(0, 0, '内存布局');
    // 模拟两个 PT_LOAD 段：先来 .text，再来更高的 .data
    const segs = [
        { name: '.text 段', left: 20, width: 30, hl: [5, 6], set: [8, 9], baseStr: '0x400000', endStr: '0x401000' },
        { name: '.data 段', left: 20, width: 64, hl: [13], set: [17, 18], baseStr: '0x400000', endStr: '0x403000' }
    ];
    segs.forEach((s, i) => {
        State.setTimeout(() => {
            explain(`${i + 1}a. 处理 ${s.name}：判断它的 p_vaddr 是否为当前最低基址`, 'info');
            codeHL(s.hl);
            if ($('elf-b-pipe')) flyBall($('elf-b-pipe'), { dir: 'l2r', label: s.name, color: 'var(--purple)', dur: '0.7s' });
            if ($('elf-b-status')) $('elf-b-status').textContent = `载入 ${s.name}`;
        }, spd(600 + i * 1500));
        State.setTimeout(() => {
            explain(`${i + 1}b. 更新 virtual_base=${s.baseStr}，virtual_end=${s.endStr}`, 'info');
            codeHL(s.set);
            if ($('elf-b-seg')) { $('elf-b-seg').style.left = s.left + '%'; $('elf-b-seg').style.width = s.width + '%'; }
            if ($('elf-b-base')) $('elf-b-base').textContent = s.baseStr;
            if ($('elf-b-end')) $('elf-b-end').textContent = s.endStr;
            setMetrics(i + 1, i + 1, '内存布局');
        }, spd(600 + i * 1500 + 750));
    });
    State.setTimeout(() => {
        explain('✓ 算出 [virtual_base, virtual_end)，即可据此为程序分配所需物理内存。', 'success');
        if ($('elf-b-status')) $('elf-b-status').textContent = '✓ 基址/上界计算完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + segs.length * 1500 + 200));
};

// ===== M9-06 实现 ELF 加载器(5)：接入进程加载多格式（src/task/process.c）=====
Simulators.elfLoader5 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 ELF 加载器(5)：进程加载多格式 =====', 'info');
    explain('process_load_data 先按 ELF 解析，失败(-EINFORMAT)再退回当纯二进制。', 'info');
    explain('如此内核同时支持 ELF 与纯二进制两种可执行格式。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">process_load_data() 格式决策</div>
            <div style="display:flex;gap:10px;margin-bottom:14px">
                <div id="elf-d-try" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-size:12px">🧩<br><b>process_load_elf</b><div id="elf-d-try-tag" style="font-size:10px;color:var(--text-dim);margin-top:4px">待尝试</div></div>
                <div id="elf-d-bin" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-size:12px">📄<br><b>process_load_binary</b><div id="elf-d-bin-tag" style="font-size:10px;color:var(--text-dim);margin-top:4px">备用回退</div></div>
            </div>
            <div id="elf-d-pipe" class="viz-stage" style="height:38px;margin-bottom:10px"></div>
            <div id="elf-d-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备加载程序…</div>
        </div>`);
    setMetrics(0, 0, '多格式');
    const steps = [
        { hl: [17], t: 'process_load_data 先调用 process_load_elf 尝试 ELF', s: '① 先试 ELF', box: 'elf-d-try', c: 'var(--blue)' },
        { hl: [5], t: 'process_load_elf → elf_load 解析文件', s: 'elf_load 解析', box: 'elf-d-try', c: 'var(--blue)' },
        { hl: [8], t: '解析成功：filetype=PROCESS_FILETYPE_ELF，挂上 elf_file', s: '✓ 识别为 ELF', box: 'elf-d-try', c: 'var(--green)' },
        { hl: [18, 21], t: '若 elf_load 返回 -EINFORMAT，则退回 process_load_binary', s: '回退分支(备用)', box: 'elf-d-bin', c: 'var(--yellow)' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, i === 3 ? 'warn' : 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).classList.add('node-flash'); }
        if (i === 2 && $('elf-d-try-tag')) { $('elf-d-try-tag').textContent = '✓ ELF 命中'; $('elf-d-try-tag').style.color = 'var(--green)'; }
        if (i === 3 && $('elf-d-bin-tag')) $('elf-d-bin-tag').textContent = '非 ELF 时启用';
        if ($('elf-d-pipe')) flyBall($('elf-d-pipe'), { dir: i === 3 ? 'r2l' : 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('elf-d-status')) $('elf-d-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '多格式');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ ELF 已接入进程加载流程，内核可同时装载 ELF 与纯二进制程序。', 'success');
        if ($('elf-d-status')) $('elf-d-status').textContent = '✓ 多格式加载就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M9-07 实现 ELF 加载器(6)：段到页表映射（src/task/process.c）=====
Simulators.elfLoader6 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 ELF 加载器(6)：段到页表映射 =====', 'info');
    explain('process_map_elf 遍历每个程序头，把物理内存映射进进程页表的 p_vaddr。', 'info');
    explain('段可写(PF_W)时追加 PAGING_IS_WRITEABLE，地址按页对齐后调用 paging_map_to。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;align-items:stretch;margin-bottom:14px">
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">物理内存(elf_memory)</div>
                    <div id="elf-m-phys" style="display:flex;flex-direction:column;gap:6px">
                        <div id="elf-m-p0" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px;font-size:11px;font-family:var(--mono)">.text(R-X)</div>
                        <div id="elf-m-p1" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;padding:8px;font-size:11px;font-family:var(--mono)">.data(RW-)</div>
                    </div>
                </div>
                <div style="display:flex;align-items:center;font-size:20px;color:var(--text-dim)">⇒</div>
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">进程页表(虚拟地址)</div>
                    <div style="display:flex;flex-direction:column;gap:6px">
                        <div id="elf-m-v0" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:8px;font-size:11px;font-family:var(--mono)">0x400000 空</div>
                        <div id="elf-m-v1" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:6px;padding:8px;font-size:11px;font-family:var(--mono)">0x401000 空</div>
                    </div>
                </div>
            </div>
            <div id="elf-m-pipe" class="viz-stage" style="height:38px;margin-bottom:10px"></div>
            <div id="elf-m-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备映射段…</div>
        </div>`);
    setMetrics(0, 0, 'O(e_phnum)');
    const steps = [
        { hl: [5, 6], t: 'elf_header/elf_pheader 取得程序头表 phdrs', s: '定位程序头表', map: null, fly: false },
        { hl: [8, 11], t: 'for 循环：取 phdr[i] 的物理地址 elf_phdr_phys_address', s: '取段物理地址', map: null, fly: true },
        { hl: [12, 13], t: '.text 段 flags=PRESENT|ACCESS_ALL（只读不含 PF_W）', s: '.text → 0x400000', map: 0, fly: true, perm: 'R-X' },
        { hl: [13, 15], t: '.data 段含 PF_W → flags 追加 PAGING_IS_WRITEABLE', s: '.data → 0x401000', map: 1, fly: true, perm: 'RW-' },
        { hl: [18, 21], t: 'paging_map_to：按页对齐把物理地址映射进进程页表', s: '映射写入页表', map: null, fly: true }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.map !== null && $('elf-m-v' + s.map)) {
            const phys = $('elf-m-p' + s.map);
            $('elf-m-v' + s.map).style.borderStyle = 'solid';
            $('elf-m-v' + s.map).style.borderColor = 'var(--green)';
            $('elf-m-v' + s.map).textContent = (s.map === 0 ? '0x400000 ' : '0x401000 ') + s.perm;
            $('elf-m-v' + s.map).classList.add('node-flash');
            if (phys) phys.style.borderColor = 'var(--purple)';
        }
        if (s.fly && $('elf-m-pipe')) flyBall($('elf-m-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--purple)', dur: '0.7s' });
        if ($('elf-m-status')) $('elf-m-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(e_phnum)');
    }, spd(600 + i * 950)));
    State.setTimeout(() => {
        explain('✓ 各 PT_LOAD 段已映射到进程页表，任务入口设为 e_entry，ELF 程序可在自身地址空间运行。', 'success');
        if ($('elf-m-status')) $('elf-m-status').textContent = '✓ 段映射完成，进程就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 950));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
