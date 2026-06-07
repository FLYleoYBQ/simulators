/**
 * 模块十二 · 内核改进与汇编基础 —— 主面板模拟器
 *
 * 知识点（与 data.js extras.topics 的 simulate 字段一一对应）：
 *   内核改进(实现课)：fixFatDirItem / fixFatOpen / fixRootDirectory /
 *                     fixProcessLoadBinary / fixFatToString / fixRestoreRegisters /
 *                     finalKernelImprovements
 *   汇编基础+彩蛋(概念课)：whatIsAssembly / installEmulator / helloWorldAssembly /
 *                     transistorsLogicGates / registers8086 / segmentationExplained /
 *                     stackSubroutinesEndian / bonusLecture
 *
 * codeHL(n) 对齐 codes/code-12-extras.js 对应 code 字符串的「面板相对行号」(第 1 行=1)。
 * DOM id 统一用 ex 前缀避免冲突。
 */

// ===== M12-01 改进目录项创建函数（src/fs/fat/fat16.c）=====
Simulators.fixFatDirItem = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 改进目录项创建函数 =====', 'info');
    explain('fat16_new_fat_item_for_directory_item：把一条目录项转成内核用的 fat_item。', 'info');
    explain('修复点：分配失败要防御，且必须按 attribute 区分「子目录」与「普通文件」两条分支。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">fat_directory_item → fat_item（类型分派）</div>
            <div style="display:flex;gap:14px;align-items:center;margin-bottom:14px">
                <div id="ex-fdi-src" style="min-width:140px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px">
                    <div style="color:var(--text-dim);margin-bottom:4px">目录项 item</div>
                    <div id="ex-fdi-attr">attribute = ?</div>
                </div>
                <div id="ex-fdi-pipe" class="viz-stage" style="flex:1;height:40px"></div>
                <div style="display:flex;flex-direction:column;gap:6px">
                    <div id="ex-fdi-dir" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:8px 12px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">📁 DIRECTORY</div>
                    <div id="ex-fdi-file" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:8px 12px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">📄 FILE</div>
                </div>
            </div>
            <div id="ex-fdi-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备分配 fat_item…</div>
        </div>`);
    setMetrics(0, 0, '类型分派');
    const steps = [
        { hl: [5, 7], t: 'kzalloc 分配 fat_item；分配失败立刻 return 0（防空指针）', s: 'kzalloc + 失败防御' },
        { hl: [10], t: '检查 attribute & FAT_FILE_SUBDIRECTORY 判定是否为子目录', s: '判定 attribute 子目录位', act: 'attr' },
        { hl: [12, 13], t: '是目录：递归 load 子目录，type = DIRECTORY', s: '→ 目录分支', act: 'dir' },
        { hl: [18, 19], t: '是文件：clone 目录项，type = FILE', s: '→ 文件分支', act: 'file' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.act === 'attr' && $('ex-fdi-attr')) { $('ex-fdi-attr').innerHTML = 'attribute = <span style="color:var(--yellow)">0x10</span>'; if ($('ex-fdi-src')) $('ex-fdi-src').style.borderColor = 'var(--yellow)'; }
        if (s.act === 'dir' && $('ex-fdi-dir')) { $('ex-fdi-dir').style.borderColor = 'var(--purple)'; $('ex-fdi-dir').style.color = 'var(--purple)'; $('ex-fdi-dir').classList.add('node-flash'); }
        if (s.act === 'file' && $('ex-fdi-file')) { $('ex-fdi-file').style.borderColor = 'var(--green)'; $('ex-fdi-file').style.color = 'var(--green)'; $('ex-fdi-file').classList.add('node-flash'); }
        if ($('ex-fdi-pipe')) flyBall($('ex-fdi-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 2 ? 'var(--purple)' : i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('ex-fdi-status')) $('ex-fdi-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '类型分派');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 目录项按 attribute 正确分派为目录/文件，并加上分配失败防御，FAT16 更健壮。', 'success');
        if ($('ex-fdi-status')) $('ex-fdi-status').textContent = '✓ 目录项分派修复完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M12-02 改进 fat16_open 函数（src/fs/fat/fat16.c）=====
Simulators.fixFatOpen = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 改进 fat16_open 函数 =====', 'info');
    explain('fat16_open：把路径解析成文件描述符，目前文件系统只支持只读打开。', 'info');
    explain('修复点：严格校验打开模式、每一步失败都跳到统一出口清理资源并返回错误码。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">fat16_open 打开流程（带错误清理）</div>
            <div id="ex-fo-flow" style="display:flex;flex-direction:column;gap:5px;margin-bottom:12px"></div>
            <div id="ex-fo-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="ex-fo-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备打开文件…</div>
        </div>`);
    const flow = ['① 校验 mode 是否只读', '② kzalloc 文件描述符', '③ 解析路径取目录项', '④ pos=0，返回描述符', '⑤ err_out：kfree + 返回错误码'];
    if ($('ex-fo-flow')) $('ex-fo-flow').innerHTML = flow.map((f, i) => `<div id="ex-fo-f-${i}" style="padding:6px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${f}</div>`).join('');
    setMetrics(0, 0, '只读校验');
    const steps = [
        { hl: [6, 9], t: 'mode != FILE_MODE_READ → err=-ERDONLY，goto err_out', idx: 0, c: 'var(--yellow)', s: '校验只读模式' },
        { hl: [12, 16], t: 'kzalloc 描述符；为空 → err=-ENOMEM', idx: 1, c: 'var(--blue)', s: '分配描述符' },
        { hl: [19, 23], t: 'fat16_get_directory_entry 解析路径；找不到 → err=-EIO', idx: 2, c: 'var(--purple)', s: '解析路径取目录项' },
        { hl: [26, 27], t: 'pos=0，成功返回描述符指针', idx: 3, c: 'var(--green)', s: '成功返回描述符' },
        { hl: [29, 32], t: 'err_out：统一 kfree 已分配资源，返回 ERROR(err_code)', idx: 4, c: 'var(--red)', s: '出错清理 + 返回错误码' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, i === 4 ? 'warn' : 'info');
        codeHL(s.hl);
        const el = $('ex-fo-f-' + s.idx);
        if (el) { el.style.borderLeftColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.45)'; el.classList.add('node-flash'); }
        if ($('ex-fo-pipe')) flyBall($('ex-fo-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('ex-fo-status')) $('ex-fo-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '只读校验');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 模式校验 + 统一错误出口，非法打开不再留下脏资源，崩溃风险消除。', 'success');
        if ($('ex-fo-status')) $('ex-fo-status').textContent = '✓ fat16_open 健壮性修复完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M12-03 改进根目录读取函数（src/fs/fat/fat16.c）=====
Simulators.fixRootDirectory = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 改进根目录读取函数 =====', 'info');
    explain('fat16_get_root_directory：定位 FAT16 根目录并把所有目录项读入内存。', 'info');
    explain('修复点：根目录起始扇区计算、目录大小不整除时向上取整、目录项总数统计。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">磁盘布局：保留区 → FAT 区 → 根目录区</div>
            <div id="ex-rd-layout" style="display:flex;gap:4px;margin-bottom:14px"></div>
            <div id="ex-rd-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="ex-rd-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备计算根目录位置…</div>
        </div>`);
    const zones = [
        { n: '保留扇区', c: 'var(--text-muted)' },
        { n: 'FAT 副本 1', c: 'var(--text-muted)' },
        { n: 'FAT 副本 2', c: 'var(--text-muted)' },
        { n: '根目录区', c: 'var(--text-muted)' }
    ];
    if ($('ex-rd-layout')) $('ex-rd-layout').innerHTML = zones.map((z, i) => `<div id="ex-rd-z-${i}" style="flex:1;padding:10px 6px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;text-align:center;font-family:var(--mono);font-size:10px;color:${z.c}">${z.n}</div>`).join('');
    setMetrics(0, 0, 'O(根目录大小)');
    const steps = [
        { hl: [8, 10], t: 'root_dir_sector_pos = fat_copies×sectors_per_fat + reserved', idx: [0, 1, 2], c: 'var(--blue)', s: '计算起始扇区' },
        { hl: [12, 15], t: 'root_dir_size 不整除扇区 → total_sectors 向上取整 +1', idx: [3], c: 'var(--yellow)', s: '扇区数向上取整' },
        { hl: [18, 19], t: 'kzalloc 按目录大小分配缓冲；失败 → ENOMEM', idx: [3], c: 'var(--purple)', s: '分配根目录缓冲' },
        { hl: [23, 26], t: 'seek 到根目录起始字节，整块 read 进内存', idx: [3], c: 'var(--pink)', s: 'seek + read 根目录' },
        { hl: [28, 31], t: '填充 directory：item / total / 起止扇区', idx: [3], c: 'var(--green)', s: '填充目录结构' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.idx.forEach(k => { const el = $('ex-rd-z-' + k); if (el) { el.style.borderColor = s.c; el.style.color = s.c; el.classList.add('node-flash'); } });
        if ($('ex-rd-pipe')) flyBall($('ex-rd-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('ex-rd-status')) $('ex-rd-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(根目录大小)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 起始扇区与目录项数计算修正后，根目录下所有文件都能被正确枚举。', 'success');
        if ($('ex-rd-status')) $('ex-rd-status').textContent = '✓ 根目录读取修复完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M12-04 改进二进制加载函数（src/task/process.c）=====
Simulators.fixProcessLoadBinary = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 改进二进制加载函数 =====', 'info');
    explain('process_load_binary：把磁盘上的纯二进制程序读进进程内存。', 'info');
    explain('修复点：fstat 取真实大小、按大小分配、读失败要回滚释放内存，避免脏状态。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">二进制加载流水线（含错误回滚）</div>
            <div id="ex-pb-flow" style="display:flex;flex-direction:column;gap:5px;margin-bottom:12px"></div>
            <div id="ex-pb-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="ex-pb-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备加载二进制…</div>
        </div>`);
    const flow = ['① fopen 打开文件', '② fstat 取文件大小', '③ kzalloc 按大小分配', '④ fread 读入内容', '⑤ 记录 filetype/ptr/size', '⑥ 出错则 kfree 回滚 + fclose'];
    if ($('ex-pb-flow')) $('ex-pb-flow').innerHTML = flow.map((f, i) => `<div id="ex-pb-f-${i}" style="padding:6px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${f}</div>`).join('');
    setMetrics(0, 0, 'O(文件大小)');
    const steps = [
        { hl: [6, 7], t: 'fopen 打开文件；失败 → -EIO', idx: 0, c: 'var(--blue)', s: 'fopen' },
        { hl: [9, 12], t: 'fstat 取文件大小（按真实 size 分配的依据）', idx: 1, c: 'var(--blue)', s: 'fstat 取大小' },
        { hl: [14, 15], t: 'kzalloc(stat.filesize)；失败 → -ENOMEM', idx: 2, c: 'var(--purple)', s: '分配内存' },
        { hl: [17, 18], t: 'fread 读入；返回不等于 1 → -EIO', idx: 3, c: 'var(--pink)', s: 'fread 读入' },
        { hl: [20, 22], t: '成功：记录 filetype=BINARY / ptr / size', idx: 4, c: 'var(--green)', s: '记录进程字段' },
        { hl: [24, 29], t: 'res<0 回滚 kfree，最后必 fclose', idx: 5, c: 'var(--red)', s: '出错回滚 + fclose' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, i === 5 ? 'warn' : 'info');
        codeHL(s.hl);
        const el = $('ex-pb-f-' + s.idx);
        if (el) { el.style.borderLeftColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.45)'; el.classList.add('node-flash'); }
        if ($('ex-pb-pipe')) flyBall($('ex-pb-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('ex-pb-status')) $('ex-pb-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(文件大小)');
    }, spd(600 + i * 950)));
    State.setTimeout(() => {
        explain('✓ 按真实大小分配 + 失败回滚 + 必关 fd，加载半途出错也不会留下脏内存。', 'success');
        if ($('ex-pb-status')) $('ex-pb-status').textContent = '✓ 二进制加载修复完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 950));
};

// ===== M12-05 改进 FAT 文件名转换（src/fs/fat/fat16.c）=====
Simulators.fixFatToString = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 改进 FAT 文件名转换 =====', 'info');
    explain('FAT 目录项里的文件名是定长字段、用空格(0x20)填充，需转成正常 C 字符串。', 'info');
    explain('fat16_to_proper_string：逐字符拷贝，遇填充空格停止，最后补结束符。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">原始定长字段 "HELLO   "（8字节，空格填充）→ "HELLO"</div>
            <div id="ex-fs-cells" style="display:flex;gap:4px;margin-bottom:12px"></div>
            <div id="ex-fs-out" style="padding:8px 12px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:13px;margin-bottom:12px">out = "<span id="ex-fs-outstr"></span><span style="color:var(--text-muted)">_</span>"</div>
            <div id="ex-fs-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备转换文件名…</div>
        </div>`);
    const chars = ['H', 'E', 'L', 'L', 'O', '·', '·', '·'];
    if ($('ex-fs-cells')) $('ex-fs-cells').innerHTML = chars.map((c, i) => `<div id="ex-fs-c-${i}" style="flex:1;aspect-ratio:1;background:rgba(0,0,0,.35);border:1px solid var(--border);border-radius:4px;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:14px;color:${i < 5 ? 'var(--text)' : 'var(--text-muted)'}">${c}</div>`).join('');
    setMetrics(0, 0, 'O(字段长度)');
    const steps = [
        { hl: [6], t: 'while 条件：遇 0x00(结束) 或 0x20(空格填充) 即停止', s: '进入拷贝循环', act: 'loop' },
        { hl: [8, 10], t: '逐字符拷贝 H/E/L/L/O，in 与 out 指针同步前移', s: '拷贝有效字符', act: 'copy' },
        { hl: [12, 13], t: '防越界：i 达到 size-1 上限就 break', s: '边界保护', act: 'bound' },
        { hl: [16], t: "遇到空格 → 退出循环，补 '\\0' 结束符", s: "补结束符 '\\0'", act: 'term' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.act === 'copy') {
            for (let k = 0; k < 5; k++) { const el = $('ex-fs-c-' + k); if (el) { el.style.borderColor = 'var(--green)'; el.style.color = 'var(--green)'; } }
            if ($('ex-fs-outstr')) $('ex-fs-outstr').textContent = 'HELLO';
        }
        if (s.act === 'bound') { for (let k = 5; k < 8; k++) { const el = $('ex-fs-c-' + k); if (el) { el.style.borderColor = 'var(--yellow)'; } } }
        if (s.act === 'term') { if ($('ex-fs-out')) { $('ex-fs-out').innerHTML = 'out = "<span style="color:var(--green)">HELLO</span>\\0"'; $('ex-fs-out').classList.add('node-flash'); } }
        if ($('ex-fs-status')) $('ex-fs-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(字段长度)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 去掉填充空格并补结束符，8.3 文件名显示正确，配合扩展名拼接出 "FILE.TXT"。', 'success');
        if ($('ex-fs-status')) $('ex-fs-status').textContent = '✓ 文件名转换修复完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M12-06 改进寄存器恢复函数（src/task/task.asm）=====
Simulators.fixRestoreRegisters = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 改进寄存器恢复函数 =====', 'info');
    explain('restore_general_purpose_registers：切回任务时，按 regs 结构体偏移还原通用寄存器。', 'info');
    explain('修复点：栈偏移与结构体字段必须精确对应，且 ebx 要放最后还原(它是基址)。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;align-items:flex-start;margin-bottom:12px">
                <div style="min-width:150px">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">struct registers（按偏移）</div>
                    <div id="ex-rr-struct" style="display:flex;flex-direction:column;gap:3px"></div>
                </div>
                <div style="flex:1">
                    <div id="ex-rr-pipe" class="viz-stage" style="height:36px;margin-bottom:8px"></div>
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">CPU 通用寄存器</div>
                    <div id="ex-rr-regs" style="display:grid;grid-template-columns:repeat(2,1fr);gap:4px"></div>
                </div>
            </div>
            <div id="ex-rr-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备恢复寄存器现场…</div>
        </div>`);
    const fields = [['[ebx+0]', 'edi'], ['[ebx+4]', 'esi'], ['[ebx+8]', 'ebp'], ['[ebx+12]', 'ebx'], ['[ebx+16]', 'edx'], ['[ebx+20]', 'ecx'], ['[ebx+24]', 'eax']];
    if ($('ex-rr-struct')) $('ex-rr-struct').innerHTML = fields.map((f, i) => `<div id="ex-rr-sf-${i}" style="padding:4px 8px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">${f[0]} → ${f[1]}</div>`).join('');
    const regs = ['edi', 'esi', 'ebp', 'edx', 'ecx', 'eax', 'ebx'];
    if ($('ex-rr-regs')) $('ex-rr-regs').innerHTML = regs.map(r => `<div id="ex-rr-r-${r}" style="padding:6px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;text-align:center;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${r} = ?</div>`).join('');
    setMetrics(0, 0, '现场还原');
    const steps = [
        { hl: [3, 4], t: 'push ebp / mov ebp,esp：建立栈帧', s: '函数序言', regs: [] },
        { hl: [5], t: 'mov ebx,[ebp+8]：取入口参数 regs 结构体指针', s: '取 regs 指针', regs: [] },
        { hl: [6, 11], t: '按偏移逐个还原 edi/esi/ebp/edx/ecx/eax', s: '还原 edi..eax', regs: ['edi', 'esi', 'ebp', 'edx', 'ecx', 'eax'] },
        { hl: [12, 14], t: 'ebx 放最后还原(之前当基址用)，add esp,4 后 ret', s: 'ebx 最后还原 + ret', regs: ['ebx'] }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        s.regs.forEach(r => { const el = $('ex-rr-r-' + r); if (el) { el.style.borderColor = r === 'ebx' ? 'var(--yellow)' : 'var(--green)'; el.style.color = r === 'ebx' ? 'var(--yellow)' : 'var(--green)'; el.textContent = r + ' ✓'; el.classList.add('node-flash'); } });
        if ($('ex-rr-pipe')) flyBall($('ex-rr-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--yellow)' : 'var(--blue)', dur: '0.7s' });
        if ($('ex-rr-status')) $('ex-rr-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '现场还原');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 栈偏移与字段精确对应、ebx 末位还原，任务切回时寄存器现场完整无误。', 'success');
        if ($('ex-rr-status')) $('ex-rr-status').textContent = '✓ 寄存器恢复修复完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M12-07 最终内核改进（src/kernel.c kernel_main 收尾）=====
Simulators.finalKernelImprovements = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 最终内核改进 =====', 'info');
    explain('kernel_main 收尾：分页就绪后注册系统调用、初始化键盘、加载并运行第一个进程。', 'info');
    explain('这是 32 位内核主线的收官：从初始化一路串到「降权进入用户态跑 shell」。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">kernel_main 收官流水线</div>
            <div id="ex-fk-flow" style="display:flex;flex-direction:column;gap:5px;margin-bottom:12px"></div>
            <div id="ex-fk-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="ex-fk-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">内核初始化中…</div>
        </div>`);
    const flow = ['① terminal/gdt/heap/fs/disk/idt/tss 初始化', '② 分页：建 4GB 页表 → 切换 → 开启', '③ 注册系统调用 + 初始化键盘', '④ 加载首个进程(失败则 panic)', '⑤ 注入命令行参数', '⑥ task_run_first_ever_task → 进用户态'];
    if ($('ex-fk-flow')) $('ex-fk-flow').innerHTML = flow.map((f, i) => `<div id="ex-fk-f-${i}" style="padding:6px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${f}</div>`).join('');
    setMetrics(0, 0, '内核收官');
    const steps = [
        { hl: [3], t: '前置：terminal/gdt/heap/fs/disk/idt/tss 已初始化', idx: 0, c: 'var(--text-dim)', s: '基础设施就绪' },
        { hl: [5, 7], t: 'paging_new_4gb → paging_switch → enable_paging', idx: 1, c: 'var(--blue)', s: '分页开启' },
        { hl: [10, 11], t: 'isr80h_register_commands + keyboard_init', idx: 2, c: 'var(--purple)', s: '系统调用 + 键盘' },
        { hl: [15, 17], t: 'process_load_switch 加载 blank.elf；失败 panic 停机', idx: 3, c: 'var(--yellow)', s: '加载首个进程' },
        { hl: [21, 23], t: 'process_inject_arguments 注入命令行参数', idx: 4, c: 'var(--pink)', s: '注入参数' },
        { hl: [26, 27], t: 'task_run_first_ever_task：降权进用户态运行 shell', idx: 5, c: 'var(--green)', s: '✓ 进入用户态 shell' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const el = $('ex-fk-f-' + s.idx);
        if (el) { el.style.borderLeftColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.45)'; el.classList.add('node-flash'); }
        if ($('ex-fk-pipe')) flyBall($('ex-fk-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('ex-fk-status')) $('ex-fk-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '内核收官');
    }, spd(600 + i * 950)));
    State.setTimeout(() => {
        explain('✓ 32 位内核主线收官：初始化齐备，第一个用户进程在 Ring3 跑起来，shell 就绪。', 'success');
        if ($('ex-fk-status')) $('ex-fk-status').textContent = '✓ 内核稳定运行多任务 shell';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 950));
};

// ===== M12-08 什么是汇编语言（概念课）=====
Simulators.whatIsAssembly = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 什么是汇编语言 =====', 'info');
    explain('汇编语言是 CPU 机器指令的「人类可读助记符」，一条汇编 ≈ 一条机器指令。', 'info');
    explain('它是最贴近硬件的语言：前面所有 .asm 文件正是用它写成的。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">汇编助记符 ──汇编器(nasm)──▶ 机器码字节</div>
            <div id="ex-wa-rows" style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px"></div>
            <div id="ex-wa-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="ex-wa-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备翻译为机器码…</div>
        </div>`);
    const rows = [['mov eax, 1', 'B8 01 00 00 00'], ['add eax, 2', '83 C0 02'], ['int 0x80', 'CD 80']];
    if ($('ex-wa-rows')) $('ex-wa-rows').innerHTML = rows.map((r, i) => `<div id="ex-wa-r-${i}" style="display:flex;justify-content:space-between;padding:6px 12px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:5px;font-family:var(--mono);font-size:12px"><span style="color:var(--text)">${r[0]}</span><span id="ex-wa-m-${i}" style="color:var(--text-muted)">??</span></div>`).join('');
    setMetrics(0, 0, '1:1 指令');
    const steps = [
        { hl: [1, 2], t: '汇编几乎与机器码一一对应：一条助记符 → 一条机器指令', idx: -1, s: '一一对应关系' },
        { hl: [5], t: 'mov eax,1 → 机器码 B8 01 00 00 00', idx: 0, s: '翻译 mov' },
        { hl: [6, 7], t: 'add/int 也各自翻译成对应机器码字节', idx: 1, s: '翻译 add / int' },
        { hl: [9, 10], t: 'CPU 取指→译码→执行，吃进去的正是这些字节', idx: 2, s: 'CPU 执行机器码' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.idx >= 0) { const m = $('ex-wa-m-' + s.idx); if (m) { m.textContent = rows[s.idx][1]; m.style.color = 'var(--green)'; } const r = $('ex-wa-r-' + s.idx); if (r) r.classList.add('node-flash'); if (i === 2) { const m2 = $('ex-wa-m-2'); if (m2) { m2.textContent = rows[2][1]; m2.style.color = 'var(--green)'; } } }
        if ($('ex-wa-pipe')) flyBall($('ex-wa-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--blue)', dur: '0.7s' });
        if ($('ex-wa-status')) $('ex-wa-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '1:1 指令');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 汇编 = 机器码的人类可读形式，掌握它就能读懂内核里的每个 .asm 文件。', 'success');
        if ($('ex-wa-status')) $('ex-wa-status').textContent = '✓ 理解汇编与机器码的关系';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M12-09 安装模拟器（概念课）=====
Simulators.installEmulator = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 安装模拟器 =====', 'info');
    explain('学汇编最好的方式是「单步执行 + 实时看寄存器/内存」，需要汇编器与模拟器。', 'info');
    explain('nasm 把 .asm 编译成机器码，qemu 在虚拟机里运行，gdb 负责单步调试。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">汇编练习环境三件套</div>
            <div id="ex-ie-tools" style="display:flex;gap:10px;margin-bottom:14px"></div>
            <div id="ex-ie-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="ex-ie-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备搭建环境…</div>
        </div>`);
    const tools = [['🔧', 'nasm', '汇编器'], ['🖥️', 'qemu', '模拟器'], ['🐞', 'gdb', '调试器']];
    if ($('ex-ie-tools')) $('ex-ie-tools').innerHTML = tools.map((t, i) => `<div id="ex-ie-t-${i}" style="flex:1;text-align:center;padding:14px 8px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)"><div style="font-size:18px">${t[0]}</div><b>${t[1]}</b><div style="font-size:9px;color:var(--text-dim);margin-top:4px">${t[2]}</div></div>`).join('');
    setMetrics(0, 0, '3 工具');
    const steps = [
        { hl: [1, 2], t: '目标：能单步执行、实时观察寄存器与内存变化', idx: -1, c: 'var(--blue)', s: '明确目标' },
        { hl: [5, 6], t: 'apt install nasm / qemu：装汇编器与模拟器', idx: 0, c: 'var(--green)', s: '安装 nasm/qemu' },
        { hl: [9, 10], t: 'nasm 编译 .asm → .bin，qemu 启动运行', idx: 1, c: 'var(--purple)', s: '编译并运行' },
        { hl: [13, 14], t: 'qemu -s -S 等待，gdb 连上后单步看 eax/esp/内存', idx: 2, c: 'var(--pink)', s: '接 gdb 单步调试' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.idx >= 0) { const el = $('ex-ie-t-' + s.idx); if (el) { el.style.borderColor = s.c; el.style.color = s.c; el.classList.add('node-flash'); } }
        if (i === 1) { const el2 = $('ex-ie-t-1'); if (el2) { el2.style.borderColor = 'var(--green)'; el2.style.color = 'var(--green)'; } }
        if ($('ex-ie-pipe')) flyBall($('ex-ie-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('ex-ie-status')) $('ex-ie-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '3 工具');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 有了 nasm+qemu+gdb，就能动手写汇编、单步观察 CPU 内部状态变化。', 'success');
        if ($('ex-ie-status')) $('ex-ie-status').textContent = '✓ 汇编练习环境就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M12-10 汇编中的 Hello World（概念课）=====
Simulators.helloWorldAssembly = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 汇编中的 Hello World =====', 'info');
    explain('最小汇编程序的骨架：数据段放字符串、代码段放指令、用系统调用输出。', 'info');
    explain('把参数放进 eax/ebx/ecx/edx 寄存器，再 int 0x80 陷入内核执行 write。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">最小汇编程序结构</div>
            <div id="ex-hw-parts" style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px"></div>
            <div id="ex-hw-pipe" class="viz-stage" style="height:36px;margin-bottom:8px"></div>
            <div id="ex-hw-screen" style="background:#000;border:2px solid var(--border);border-radius:6px;padding:12px;min-height:36px;font-family:var(--mono);font-size:12px;color:#ddd;margin-bottom:10px">输出：</div>
            <div id="ex-hw-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备运行 Hello World…</div>
        </div>`);
    const parts = ['📦 section .data — 字符串 msg + 长度 len', '⚙️ section .text — _start 入口', '📨 mov eax/ebx/ecx/edx — 准备 write 参数', '⬇️ int 0x80 — 陷入内核执行', '🚪 sys_exit — 退出程序'];
    if ($('ex-hw-parts')) $('ex-hw-parts').innerHTML = parts.map((p, i) => `<div id="ex-hw-p-${i}" style="padding:6px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${p}</div>`).join('');
    setMetrics(0, 0, '最小程序');
    const steps = [
        { hl: [2, 4], t: 'section .data：定义 msg 字符串与 len 长度', idx: 0, c: 'var(--blue)', s: '数据段' },
        { hl: [6, 8], t: 'section .text + global _start：代码段与入口', idx: 1, c: 'var(--purple)', s: '代码段 + 入口' },
        { hl: [9, 13], t: 'eax=4(write)/ebx=1(stdout)/ecx=msg/edx=len → int 0x80', idx: 2, c: 'var(--green)', s: 'write 系统调用', out: true },
        { hl: [15, 17], t: 'eax=1(exit)/ebx=0 → int 0x80 退出', idx: 4, c: 'var(--pink)', s: 'exit 退出' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const el = $('ex-hw-p-' + s.idx); if (el) { el.style.borderLeftColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.45)'; el.classList.add('node-flash'); }
        if (i === 2) { const p3 = $('ex-hw-p-3'); if (p3) { p3.style.borderLeftColor = 'var(--green)'; p3.style.color = 'var(--green)'; } }
        if (s.out && $('ex-hw-screen')) $('ex-hw-screen').innerHTML = '输出：<span style="color:var(--green)">Hello, World!</span>';
        if ($('ex-hw-pipe')) flyBall($('ex-hw-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('ex-hw-status')) $('ex-hw-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '最小程序');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 数据段+代码段+系统调用就是最小汇编程序的骨架，理解它就懂了汇编程序结构。', 'success');
        if ($('ex-hw-status')) $('ex-hw-status').textContent = '✓ Hello World 运行完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M12-11 晶体管与逻辑门（概念课）=====
Simulators.transistorsLogicGates = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 晶体管与逻辑门 =====', 'info');
    explain('晶体管是受电压控制的开关(导通=1/截止=0)，是数字电路最底层的物理元件。', 'info');
    explain('晶体管组合出与/或/非门，逻辑门再组合成加法器等运算单元——这就是 CPU 的物理基础。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">晶体管 → 逻辑门 → 加法器 → ALU</div>
            <div id="ex-tg-chain" style="display:flex;gap:6px;align-items:center;margin-bottom:14px"></div>
            <div id="ex-tg-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="ex-tg-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备演示底层链条…</div>
        </div>`);
    const chain = ['🔌 晶体管', '🚪 逻辑门', '➕ 半加器', '🧮 ALU'];
    if ($('ex-tg-chain')) $('ex-tg-chain').innerHTML = chain.map((c, i) => `<div id="ex-tg-c-${i}" style="flex:1;text-align:center;padding:12px 6px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${c}</div>`).join('');
    setMetrics(0, 0, '物理基础');
    const steps = [
        { hl: [2], t: '晶体管 = 受电压控制的开关，对应二进制 1 / 0', idx: 0, c: 'var(--blue)', s: '晶体管：开关' },
        { hl: [5, 7], t: '组合出基本逻辑门：AND / OR / NOT', idx: 1, c: 'var(--purple)', s: '逻辑门：与/或/非' },
        { hl: [10, 11], t: '逻辑门拼出半加器：sum=XOR、carry=AND', idx: 2, c: 'var(--yellow)', s: '半加器：和+进位' },
        { hl: [13, 14], t: '半加器→全加器→多位加法器→ALU，CPU 能算术判断', idx: 3, c: 'var(--green)', s: 'ALU：运算单元' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const el = $('ex-tg-c-' + s.idx); if (el) { el.style.borderColor = s.c; el.style.color = s.c; el.classList.add('node-flash'); }
        if ($('ex-tg-pipe')) flyBall($('ex-tg-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('ex-tg-status')) $('ex-tg-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '物理基础');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 从晶体管到 ALU 这条链，解释了 CPU 为何能用电路做加减与逻辑判断。', 'success');
        if ($('ex-tg-status')) $('ex-tg-status').textContent = '✓ 理解处理器物理基础';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M12-12 8086 的寄存器（概念课）=====
Simulators.registers8086 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 8086 的寄存器 =====', 'info');
    explain('8086 寄存器分四类：通用寄存器、指针与变址寄存器、段寄存器、标志寄存器。', 'info');
    explain('看懂它们的分工，再回看 boot.asm/io.asm 里 mov eax/dx 等操作就一目了然。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">8086 / IA-32 寄存器全景</div>
            <div id="ex-rg-groups" style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px"></div>
            <div id="ex-rg-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="ex-rg-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备梳理寄存器…</div>
        </div>`);
    const groups = [['通用寄存器', 'AX BX CX DX'], ['指针与变址', 'SP BP SI DI'], ['段寄存器', 'CS DS SS ES'], ['32 位扩展', 'EAX … (E 前缀)']];
    if ($('ex-rg-groups')) $('ex-rg-groups').innerHTML = groups.map((g, i) => `<div id="ex-rg-g-${i}" style="display:flex;justify-content:space-between;padding:8px 12px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:11px;color:var(--text-muted)"><b>${g[0]}</b><span>${g[1]}</span></div>`).join('');
    setMetrics(0, 0, '4 类寄存器');
    const steps = [
        { hl: [3, 6], t: '通用寄存器 AX/BX/CX/DX：累加/基址/计数/数据，可拆 16/8 位', idx: 0, c: 'var(--blue)', s: '通用寄存器' },
        { hl: [9, 12], t: '指针变址 SP/BP/SI/DI：栈顶/栈帧/串源/串目的', idx: 1, c: 'var(--purple)', s: '指针与变址' },
        { hl: [15, 16], t: '段寄存器 CS/DS/SS/ES：配合偏移定位代码/数据/栈', idx: 2, c: 'var(--yellow)', s: '段寄存器' },
        { hl: [18], t: '32 位扩展：EAX/EBX… 前缀 E = Extended', idx: 3, c: 'var(--green)', s: '32 位扩展' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const el = $('ex-rg-g-' + s.idx); if (el) { el.style.borderColor = s.c; el.style.color = s.c; el.classList.add('node-flash'); }
        if ($('ex-rg-pipe')) flyBall($('ex-rg-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('ex-rg-status')) $('ex-rg-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '4 类寄存器');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 寄存器分工清晰后，前面汇编里每条 mov 在操作什么就都能看懂了。', 'success');
        if ($('ex-rg-status')) $('ex-rg-status').textContent = '✓ 8086 寄存器全景梳理完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M12-13 分段内存模型详解（概念课）=====
Simulators.segmentationExplained = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 分段内存模型详解 =====', 'info');
    explain('实模式：物理地址 = 段×16 + 偏移，段寄存器直接当基址，可寻址 1MB。', 'info');
    explain('保护模式：段寄存器存「段选择子」，查 GDT 取出基址/限长/权限，含越界与特权检查。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;margin-bottom:12px">
                <div id="ex-se-real" style="flex:1;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">
                    <b style="color:var(--blue)">实模式</b>
                    <div style="margin-top:6px">seg×16 + off</div>
                    <div id="ex-se-real-r" style="margin-top:4px;color:var(--text-dim)">phys = ?</div>
                </div>
                <div id="ex-se-prot" style="flex:1;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">
                    <b style="color:var(--purple)">保护模式</b>
                    <div style="margin-top:6px">选择子 → 查 GDT</div>
                    <div id="ex-se-prot-r" style="margin-top:4px;color:var(--text-dim)">base + off = ?</div>
                </div>
            </div>
            <div id="ex-se-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="ex-se-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备对比两种分段…</div>
        </div>`);
    setMetrics(0, 0, '段:偏移');
    const steps = [
        { hl: [3, 5], t: '实模式：phys = 0x1000×16 + 0x20 = 0x10020', c: 'var(--blue)', s: '实模式寻址', act: 'real' },
        { hl: [7, 8], t: '保护模式：段寄存器存选择子(索引+TI+RPL)，不再是基址', c: 'var(--purple)', s: '段选择子', act: 'prot1' },
        { hl: [10, 13], t: '用选择子查 GDT 取 base/limit/权限，做越界与特权检查', c: 'var(--yellow)', s: '查 GDT + 保护检查', act: 'prot2' },
        { hl: [15], t: '同一种「段:偏移」写法，两种模式含义完全不同', c: 'var(--green)', s: '含义对比', act: 'done' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.act === 'real') { if ($('ex-se-real-r')) { $('ex-se-real-r').innerHTML = 'phys = <span style="color:var(--blue)">0x10020</span>'; } if ($('ex-se-real')) { $('ex-se-real').style.borderColor = 'var(--blue)'; $('ex-se-real').classList.add('node-flash'); } }
        if (s.act === 'prot1' && $('ex-se-prot')) { $('ex-se-prot').style.borderColor = 'var(--purple)'; }
        if (s.act === 'prot2' && $('ex-se-prot-r')) { $('ex-se-prot-r').innerHTML = 'base + off = <span style="color:var(--yellow)">线性地址</span>'; if ($('ex-se-prot')) $('ex-se-prot').classList.add('node-flash'); }
        if ($('ex-se-pipe')) flyBall($('ex-se-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('ex-se-status')) $('ex-se-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '段:偏移');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 实模式段当基址、保护模式段是选择子——这串起了模块一与模块二的寻址知识。', 'success');
        if ($('ex-se-status')) $('ex-se-status').textContent = '✓ 两种分段模型对比完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M12-14 栈·子程序·字节序（概念课）=====
Simulators.stackSubroutinesEndian = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 栈·子程序·字节序 =====', 'info');
    explain('栈向低地址增长，push/pop 保存返回地址与局部数据；call/ret 配对实现子程序调用。', 'info');
    explain('函数靠 push ebp / mov ebp,esp 建立栈帧；x86 是小端：低字节存低地址。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;margin-bottom:12px">
                <div style="min-width:150px">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">栈(向低地址增长)</div>
                    <div id="ex-st-stack" style="display:flex;flex-direction:column;gap:3px"></div>
                </div>
                <div style="flex:1">
                    <div id="ex-st-pipe" class="viz-stage" style="height:36px;margin-bottom:8px"></div>
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">小端存储 0x12345678</div>
                    <div id="ex-st-endian" style="display:flex;gap:4px"></div>
                </div>
            </div>
            <div id="ex-st-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备演示栈与子程序…</div>
        </div>`);
    if ($('ex-st-stack')) $('ex-st-stack').innerHTML = ['返回地址', '保存的 ebp', '局部变量'].map((s, i) => `<div id="ex-st-s-${i}" style="padding:6px 8px;background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:4px;font-family:var(--mono);font-size:10px;color:var(--text-muted)">${s}</div>`).join('');
    const bytes = [['78', '低地址'], ['56', ''], ['34', ''], ['12', '高地址']];
    if ($('ex-st-endian')) $('ex-st-endian').innerHTML = bytes.map((b, i) => `<div id="ex-st-b-${i}" style="flex:1;text-align:center;padding:8px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)"><b>${b[0]}</b><div style="font-size:8px;color:var(--text-dim)">${b[1]}</div></div>`).join('');
    setMetrics(0, 0, '栈/小端');
    const steps = [
        { hl: [3, 5], t: '栈向低地址增长：push 压入(esp-=4)、pop 弹出(esp+=4)', c: 'var(--blue)', s: 'push / pop', act: 'push' },
        { hl: [7, 8], t: 'call 压入返回地址并跳转；ret 弹出返回地址跳回', c: 'var(--purple)', s: 'call / ret', act: 'call' },
        { hl: [11, 16], t: '函数序言 push ebp/mov ebp,esp 建栈帧；收尾 pop ebp/ret', c: 'var(--yellow)', s: '栈帧序言与收尾', act: 'frame' },
        { hl: [18, 19], t: '小端：0x12345678 存为 78 56 34 12(低字节在低地址)', c: 'var(--green)', s: '小端字节序', act: 'endian' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.act === 'push' || s.act === 'call') { const el = $('ex-st-s-' + i); if (el) { el.style.borderStyle = 'solid'; el.style.borderColor = s.c; el.style.color = s.c; el.classList.add('node-flash'); } }
        if (s.act === 'frame') { const el = $('ex-st-s-1'); if (el) { el.style.borderStyle = 'solid'; el.style.borderColor = s.c; el.style.color = s.c; el.classList.add('node-flash'); } }
        if (s.act === 'endian') { bytes.forEach((b, k) => { const el = $('ex-st-b-' + k); if (el) { el.style.borderColor = 'var(--green)'; el.style.color = 'var(--green)'; el.classList.add('node-flash'); } }); }
        if ($('ex-st-pipe')) flyBall($('ex-st-pipe'), { dir: s.act === 'call' ? 'l2r' : 'r2l', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('ex-st-status')) $('ex-st-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '栈/小端');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 栈+call/ret+栈帧解释了函数如何调用，小端解释了多字节数据的内存布局。', 'success');
        if ($('ex-st-status')) $('ex-st-status').textContent = '✓ 栈·子程序·字节序理解完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M12-15 彩蛋 · 通往 64 位（概念课）=====
Simulators.bonusLecture = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 彩蛋 · 通往 64 位 =====', 'info');
    explain('回顾 32 位主线：从 16 位引导一路走到保护模式、分页、文件系统、多任务、用户态 shell。', 'info');
    explain('下一步是 64 位长模式(Long Mode)：4 级页表、16 个通用寄存器、48 位虚拟地址。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">32 位主线回顾 → 通往 64 位</div>
            <div id="ex-bl-done" style="padding:8px 12px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-bottom:12px">32 位主线…</div>
            <div id="ex-bl-steps" style="display:flex;flex-direction:column;gap:5px;margin-bottom:12px"></div>
            <div id="ex-bl-pipe" class="viz-stage" style="height:36px;margin-bottom:10px"></div>
            <div id="ex-bl-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备展望 64 位…</div>
        </div>`);
    const bl = ['① 检测 CPU 是否支持长模式', '② CR4.PAE=1 开启物理地址扩展', '③ 装载 4 级页表 PML4 + 置 EFER.LME', '④ enable_paging 正式进入 64 位'];
    if ($('ex-bl-steps')) $('ex-bl-steps').innerHTML = bl.map((b, i) => `<div id="ex-bl-b-${i}" style="padding:6px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:4px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">${b}</div>`).join('');
    setMetrics(0, 0, '32 → 64 位');
    const steps = [
        { hl: [4, 5], t: '回顾 32 位主线：boot→保护模式→分页→FAT16→任务→用户态 shell', idx: -1, c: 'var(--blue)', s: '32 位主线回顾', done: true },
        { hl: [8, 9], t: 'cpuid 检测长模式支持 → 开启 CR4.PAE', idx: 0, c: 'var(--purple)', s: '检测 + PAE' },
        { hl: [10, 12], t: '装 4 级页表 PML4，置 EFER.LME，再 enable_paging', idx: 2, c: 'var(--yellow)', s: '4 级页表 + 长模式' },
        { hl: [15, 16], t: '64 位新增 RAX..R15、48 位虚址；可做 GUI 内核', idx: 3, c: 'var(--green)', s: '展望 64 位与 GUI' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.done && $('ex-bl-done')) { $('ex-bl-done').innerHTML = 'boot16 → 保护模式 → 分页 → FAT16 → 任务/进程 → <span style="color:var(--green)">用户态 shell ✓</span>'; $('ex-bl-done').style.borderColor = 'var(--green)'; }
        if (s.idx >= 0) { const el = $('ex-bl-b-' + s.idx); if (el) { el.style.borderLeftColor = s.c; el.style.color = s.c; el.style.background = 'rgba(0,0,0,.45)'; el.classList.add('node-flash'); } if (i === 2) { const e1 = $('ex-bl-b-1'); if (e1) { e1.style.borderLeftColor = s.c; e1.style.color = s.c; } } }
        if ($('ex-bl-pipe')) flyBall($('ex-bl-pipe'), { dir: 'l2r', label: String(i + 1), color: s.c, dur: '0.7s' });
        if ($('ex-bl-status')) $('ex-bl-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '32 → 64 位');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 32 位内核圆满收官，长模式与 GUI 内核正是本模拟器第二阶段(64 位)要做的内容。', 'success');
        if ($('ex-bl-status')) $('ex-bl-status').textContent = '✓ 课程展望完成，通往 64 位';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
