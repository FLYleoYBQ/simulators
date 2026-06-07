/**
 * 模块七 · 磁盘与 GPT 分区 —— 主面板模拟器
 *
 * 知识点（与 data.js disk.topics 的 simulate 字段一一对应，共 7 个）：
 *   ataReadSector / diskAbstraction / diskReadBlock /
 *   gptHeader / gptMount / diskStream64 / diskSearchInit
 *
 * codeHL(n) 对齐 codes/code-7-disk.js 对应 code 字符串的「面板相对行号」(第 1 行=1)。
 * DOM id 统一加 dsk 前缀避免冲突；所有 DOM 访问均做 if($('id')) 防御。
 */

// ===== M7-01 ATA 读扇区 disk_read_sector（src/disk/disk.c）=====
Simulators.ataReadSector = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== ATA 读扇区 disk_read_sector =====', 'info');
    explain('C 层物理读盘：向 ATA 端口 0x1F0~0x1F7 发命令，再 insw 把扇区数据读进内存。', 'info');
    explain('流程：等 BSY → 选盘+发 LBA/扇区数 → 发 0x20 命令 → 轮询 DRQ → insw 256 字/扇区。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:8px;margin-bottom:12px;font-family:var(--mono);font-size:11px">
                <div id="dsk-ata-cpu" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px">CPU<br><span style="color:var(--text-dim)">outb/insw</span></div>
                <div id="dsk-ata-ctrl" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px">ATA 控制器<br><span style="color:var(--text-dim)">0x1F0~0x1F7</span></div>
                <div id="dsk-ata-buf" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px">内存 buf<br><span id="dsk-ata-cnt" style="color:var(--text-dim)">0 字</span></div>
            </div>
            <div id="dsk-ata-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="dsk-ata-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备读盘…</div>
        </div>`);
    setMetrics(0, 0, 'O(扇区数)');
    const steps = [
        { hl: [3, 4], t: '轮询 0x1F7：等 BSY(0x80) 位清零', box: 'dsk-ata-ctrl', c: 'var(--yellow)', s: '等待磁盘空闲' },
        { hl: [6, 11], t: 'outb 选盘(0x1F6)、发扇区数(0x1F2)、发 LBA 低/中/高', box: 'dsk-ata-ctrl', c: 'var(--blue)', s: '发选盘+LBA' },
        { hl: [13], t: 'outb(0x1F7, 0x20) 发读扇区命令', box: 'dsk-ata-ctrl', c: 'var(--yellow)', s: '发读命令 0x20' },
        { hl: [18, 21], t: '轮询 0x1F7：等 DRQ(0x08) 置位表示数据就绪', box: 'dsk-ata-ctrl', c: 'var(--yellow)', s: '轮询等待就绪' },
        { hl: [22, 24], t: 'insw(0x1F0) 循环读 256 字 = 512 字节到 buf', box: 'dsk-ata-buf', c: 'var(--green)', s: '✓ 读入 512 字节' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if ($('dsk-ata-pipe')) flyBall($('dsk-ata-pipe'), { dir: i === 4 ? 'r2l' : 'l2r', label: i === 4 ? 'in' : 'out', color: s.c, dur: '0.7s' });
        if (i === 4 && $('dsk-ata-cnt')) $('dsk-ata-cnt').textContent = '512 字节';
        if ($('dsk-ata-status')) $('dsk-ata-status').textContent = s.s;
        setMetrics(i + 1, i === 4 ? 256 : 0, 'O(扇区数)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ disk_read_sector 是文件系统最底层的物理读：上面所有 fread 最终都落到它。', 'success');
        if ($('dsk-ata-status')) $('dsk-ata-status').textContent = '✓ 扇区读取完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M7-02 磁盘抽象与虚拟盘 disk_create_new（src/disk/disk.c）=====
Simulators.diskAbstraction = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 磁盘抽象与虚拟盘 =====', 'info');
    explain('把磁盘抽象成 struct disk：真实盘(REAL)与 GPT 分区(PARTITION)统一用同一结构。', 'info');
    explain('disk_create_new 填好类型/盘号/起止 LBA，fs_resolve 探测文件系统，push 进磁盘向量。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">struct disk —— 统一磁盘抽象</div>
            <div id="dsk-abs-box" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;line-height:1.9">
                <div id="dsk-abs-f1">type = ?</div>
                <div id="dsk-abs-f2">id / sector_size / lba = ?</div>
                <div id="dsk-abs-f3">filesystem = ?</div>
                <div id="dsk-abs-f4">→ disk_vector = ?</div>
            </div>
            <div id="dsk-abs-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="dsk-abs-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">创建磁盘抽象…</div>
        </div>`);
    setMetrics(0, 0, '抽象层');
    const steps = [
        { hl: [6, 7], t: 'kzalloc 一个 struct disk', fld: 'dsk-abs-f1', val: 'type = (待定)', s: '分配 struct disk' },
        { hl: [8, 12], t: '填 type(REAL/PARTITION)、id、sector_size、起止 LBA', fld: 'dsk-abs-f2', val: 'id=0, sector=512, lba=[s,e]', s: '填充字段' },
        { hl: [14, 15], t: 'fs_resolve(disk)：探测该盘的文件系统', fld: 'dsk-abs-f3', val: 'filesystem = FAT16?', s: 'fs_resolve 探测' },
        { hl: [27, 28], t: 'vector_push 把盘加入 disk_vector', fld: 'dsk-abs-f4', val: '→ disk_vector[id]', s: '✓ 入磁盘向量' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.fld && $(s.fld)) { $(s.fld).textContent = s.val; $(s.fld).style.color = 'var(--green)'; }
        if ($('dsk-abs-pipe')) flyBall($('dsk-abs-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--blue)', dur: '0.7s' });
        if ($('dsk-abs-status')) $('dsk-abs-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '抽象层');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 真实盘与每个 GPT 分区都成了一块 struct disk，这是 64 位多分区的基础。', 'success');
        if ($('dsk-abs-status')) $('dsk-abs-status').textContent = '✓ 磁盘抽象完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M7-03 分区相对寻址 disk_read_block（src/disk/disk.c）=====
Simulators.diskReadBlock = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 分区相对寻址 disk_read_block =====', 'info');
    explain('每个分区有自己的 starting_lba：分区内相对 LBA 要加上它才是磁盘上的绝对扇区。', 'info');
    explain('disk_read_block 算绝对 LBA、做越界检查(不越到别的分区)，再调 disk_read_sector。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">分区2 内读相对 lba=10（starting_lba=2048）</div>
            <div id="dsk-rb-calc" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;font-family:var(--mono);font-size:13px;line-height:1.9">
                <div id="dsk-rb-c1">relative lba = 10</div>
                <div id="dsk-rb-c2">absolute_lba = starting_lba + lba = ?</div>
                <div id="dsk-rb-c3">越界检查 = ?</div>
            </div>
            <div id="dsk-rb-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="dsk-rb-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备分区寻址…</div>
        </div>`);
    setMetrics(0, 0, '分区隔离');
    const steps = [
        { hl: [5, 6], t: 'absolute_lba = starting_lba(2048) + lba(10) = 2058', el: 'dsk-rb-c2', val: 'absolute_lba = 2048 + 10 = 2058', s: '算绝对扇区' },
        { hl: [8, 9], t: '检查 absolute_ending_lba 是否越过本分区 ending_lba', el: 'dsk-rb-c3', val: '越界检查：2058 在分区范围内', s: '越界检查' },
        { hl: [11, 12], t: '若越界且非主盘 → 返回 -EIO 拒绝(隔离其他分区)', el: 'dsk-rb-c3', val: '越界检查：通过(未越界)', s: '通过隔离校验' },
        { hl: [15], t: '校验通过 → disk_read_sector(2058, total, buf)', el: null, s: '✓ 转交底层读' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.el && $(s.el)) { $(s.el).textContent = s.val; $(s.el).style.color = i === 2 ? 'var(--green)' : 'var(--yellow)'; }
        if (i === 3 && $('dsk-rb-calc')) $('dsk-rb-calc').style.borderColor = 'var(--green)';
        if ($('dsk-rb-pipe')) flyBall($('dsk-rb-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('dsk-rb-status')) $('dsk-rb-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '分区隔离');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 相对→绝对 LBA + 越界检查，让每个 GPT 分区像独立盘一样安全寻址。', 'success');
        if ($('dsk-rb-status')) $('dsk-rb-status').textContent = '✓ 分区寻址完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M7-04 读取 GPT 分区表头（src/disk/gpt.c）=====
Simulators.gptHeader = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 读取 GPT 分区表头 =====', 'info');
    explain('GPT 头在 LBA1（保护性 MBR 之后），含签名、分区项数组起始 LBA、项数与项大小。', 'info');
    explain('gpt_partition_table_header_read 读 LBA1 到结构体，gpt_init 校验 "EFI PART" 签名。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:4px;margin-bottom:12px;font-family:var(--mono);font-size:11px">
                <div id="dsk-gh-lba0" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;padding:10px 0">LBA0<br>保护性 MBR</div>
                <div id="dsk-gh-lba1" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:4px;padding:10px 0">LBA1<br>GPT 头</div>
                <div id="dsk-gh-lba2" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;padding:10px 0">LBA2+<br>分区项数组</div>
            </div>
            <div id="dsk-gh-info" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;font-family:var(--mono);font-size:12px;line-height:1.8">
                <div id="dsk-gh-sig">signature = ?</div>
                <div id="dsk-gh-arr">guid_array_lba_start = ?</div>
            </div>
            <div id="dsk-gh-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="dsk-gh-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">识别 GPT 磁盘…</div>
        </div>`);
    setMetrics(0, 0, '识别 GPT');
    const steps = [
        { hl: [5, 6], t: '在栈上备一个扇区大小的缓冲', box: null, s: '准备扇区缓冲' },
        { hl: [8, 9], t: 'disk_read_block(LBA1) 读 GPT 头扇区', box: 'dsk-gh-lba1', s: '读 LBA1' },
        { hl: [11, 12], t: 'memcpy 拷进 gpt_partition_table_header 结构体', box: 'dsk-gh-lba1', el: 'dsk-gh-arr', val: 'guid_array_lba_start = 2', s: '解析头字段' },
        { hl: [17, 19], t: '校验 signature == "EFI PART"，确认是 GPT 盘', box: null, el: 'dsk-gh-sig', val: 'signature = "EFI PART" ✓', s: '✓ 是 GPT 盘' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = 'var(--green)'; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if (s.el && $(s.el)) { $(s.el).textContent = s.val; $(s.el).style.color = 'var(--green)'; }
        if ($('dsk-gh-pipe')) flyBall($('dsk-gh-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('dsk-gh-status')) $('dsk-gh-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '识别 GPT');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 读到并校验 GPT 头，取得分区项数组位置，GPT 多分区取代了 32 位的单盘 MBR。', 'success');
        if ($('dsk-gh-status')) $('dsk-gh-status').textContent = '✓ GPT 头识别完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M7-05 挂载 GPT 各分区为虚拟盘（src/disk/gpt.c）=====
Simulators.gptMount = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 挂载 GPT 各分区为虚拟盘 =====', 'info');
    explain('用磁盘流定位到分区项数组，逐条读分区项，GUID 非空就 disk_create_new 挂成虚拟盘。', 'info');
    explain('每个有效分区按 starting/ending_lba 创建一块 PARTITION 类型的 struct disk。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">遍历分区项数组 → 挂载虚拟盘</div>
            <div id="dsk-gm-entries" style="display:flex;gap:6px;margin-bottom:12px;font-family:var(--mono);font-size:11px">
                <div id="dsk-gm-e0" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 0;opacity:.4">项0<br>GUID 空</div>
                <div id="dsk-gm-e1" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 0;opacity:.4">项1<br>EFI</div>
                <div id="dsk-gm-e2" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 0;opacity:.4">项2<br>FAT16</div>
            </div>
            <div id="dsk-gm-disks" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;font-family:var(--mono);font-size:12px;text-align:center;color:var(--text-dim)">虚拟盘：?</div>
            <div id="dsk-gm-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="dsk-gm-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">挂载分区…</div>
        </div>`);
    setMetrics(0, 0, 'O(分区数)');
    const steps = [
        { hl: [5, 8], t: '读头字段：项数、数组起始 LBA、项大小', box: null, s: '读数组参数' },
        { hl: [10, 11], t: 'diskstreamer 定位到分区项数组起始字节', box: null, s: '定位到数组' },
        { hl: [13, 17], t: '循环 diskstreamer_read 逐条读分区项', box: 'dsk-gm-e0', disks: '虚拟盘：(扫描中)', s: '读分区项' },
        { hl: [21, 24], t: '项0 GUID 全零 → 跳过；项1/2 有效', box: 'dsk-gm-e1', disks: '虚拟盘：识别有效分区', s: '跳过空槽' },
        { hl: [25, 28], t: 'disk_create_new(PARTITION) 把项1/2 挂为虚拟盘', box: 'dsk-gm-e2', disks: '虚拟盘：disk[1]=EFI, disk[2]=FAT16', s: '✓ 挂载完成' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.opacity = '1'; $(s.box).style.borderColor = i >= 3 ? 'var(--green)' : 'var(--blue)'; }
        if (s.disks && $('dsk-gm-disks')) { $('dsk-gm-disks').textContent = s.disks; if (i === 4) $('dsk-gm-disks').style.color = 'var(--green)'; }
        if ($('dsk-gm-pipe')) flyBall($('dsk-gm-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 4 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('dsk-gm-status')) $('dsk-gm-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(分区数)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 每个 GPT 分区都被挂成独立虚拟盘，上层用盘号即可分别访问各分区。', 'success');
        if ($('dsk-gm-status')) $('dsk-gm-status').textContent = '✓ 分区全部挂载';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M7-06 磁盘流 disk_stream（src/disk/streamer.c）=====
Simulators.diskStream64 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 磁盘流 disk_stream =====', 'info');
    explain('磁盘只能按 512B 扇区整块读，但解析结构体常要从任意字节偏移读任意长度。', 'info');
    explain('diskstreamer_read 把 pos 拆成扇区+偏移、读块后拷出需要字节，溢出则递归续读。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">从 pos=500 读 24 字节（跨扇区演示）</div>
            <div style="display:flex;gap:4px;margin-bottom:12px;font-family:var(--mono);font-size:11px">
                <div id="dsk-ds-sec0" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;padding:10px 0">扇区0<br>[0..511]</div>
                <div id="dsk-ds-sec1" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;padding:10px 0">扇区1<br>[512..1023]</div>
            </div>
            <div id="dsk-ds-info" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;font-family:var(--mono);font-size:12px;line-height:1.8">
                <div id="dsk-ds-pos">pos = 500</div>
                <div id="dsk-ds-calc">sector = ?, offset = ?</div>
            </div>
            <div id="dsk-ds-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="dsk-ds-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备字节流读取…</div>
        </div>`);
    setMetrics(0, 0, '字节流');
    const steps = [
        { hl: [5, 6], t: 'pos=500 → sector=500/512=0，offset=500%512=500', box: 'dsk-ds-sec0', calc: 'sector = 0, offset = 500', s: '定位扇区0偏移500' },
        { hl: [8, 12], t: 'overflow! offset+24>512 → 本扇区只能读 12 字节', box: 'dsk-ds-sec0', calc: 'overflow! 本次读 12 字节', s: '检测跨扇区' },
        { hl: [14, 15], t: 'disk_read_block 整扇区读进 buf', box: 'dsk-ds-sec0', calc: '读扇区0进 buf', s: '读到扇区0' },
        { hl: [17, 19], t: '从 offset=500 拷出 12 字节，pos 前移到 512', box: 'dsk-ds-sec0', calc: 'pos → 512，拷出 12 字节', s: '拷出 12 字节' },
        { hl: [21, 24], t: '剩余 12 字节递归续读扇区1', box: 'dsk-ds-sec1', calc: 'sector = 1, 续读 12 字节', s: '✓ 跨扇区读完 24 字节' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = 'var(--green)'; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if (s.calc && $('dsk-ds-calc')) { $('dsk-ds-calc').textContent = s.calc; $('dsk-ds-calc').style.color = 'var(--green)'; }
        if ($('dsk-ds-pipe')) flyBall($('dsk-ds-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 4 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('dsk-ds-status')) $('dsk-ds-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '字节流');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ disk_stream 屏蔽 512B 扇区边界，GPT/FAT 解析时按字节读结构体全靠它。', 'success');
        if ($('dsk-ds-status')) $('dsk-ds-status').textContent = '✓ 字节流读取完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M7-07 磁盘枚举初始化 disk_search_and_init（src/disk/disk.c）=====
Simulators.diskSearchInit = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 磁盘枚举初始化 =====', 'info');
    explain('内核启动时建 disk_vector，先注册 0 号真实盘(REAL)，之后 gpt_init 再追加分区。', 'info');
    explain('disk_search_and_init 是 kernel_main 里磁盘子系统的入口。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">磁盘子系统启动 → 注册 0 号真实盘</div>
            <div id="dsk-si-vec" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;line-height:1.9">
                <div id="dsk-si-v1">disk_vector = ?</div>
                <div id="dsk-si-v2">[0] REAL disk = ?</div>
                <div id="dsk-si-v3">[1..] 分区 = ?</div>
            </div>
            <div id="dsk-si-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="dsk-si-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">枚举磁盘…</div>
        </div>`);
    setMetrics(0, 0, '枚举');
    const steps = [
        { hl: [5, 6], t: 'vector_new 建磁盘向量(元素 struct disk*，初容量 4)', el: 'dsk-si-v1', val: 'disk_vector = [] (容量 4)', s: '建磁盘向量' },
        { hl: [7], t: '校验向量分配成功', el: null, s: '校验分配' },
        { hl: [9, 11], t: 'disk_create_new(REAL,0,0) 注册 0 号真实盘', el: 'dsk-si-v2', val: '[0] REAL disk ✓', s: '注册主盘' },
        { hl: [15], t: '之后 kernel_main 调 gpt_init 追加各分区', el: 'dsk-si-v3', val: '[1..] 待 gpt_init 挂载', s: '✓ 入口就绪' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.el && $(s.el)) { $(s.el).textContent = s.val; $(s.el).style.color = i === 3 ? 'var(--yellow)' : 'var(--green)'; }
        if ($('dsk-si-pipe')) flyBall($('dsk-si-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--blue)', dur: '0.7s' });
        if ($('dsk-si-status')) $('dsk-si-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '枚举');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 磁盘向量建好、主盘就位，磁盘子系统启动完成，等 GPT 挂载分区。', 'success');
        if ($('dsk-si-status')) $('dsk-si-status').textContent = '✓ 磁盘枚举完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
