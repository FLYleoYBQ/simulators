/**
 * 模块五 · 磁盘与文件系统 —— 主面板模拟器
 *
 * 知识点（与 data.js fs.topics 的 simulate 字段一一对应，共 23 个）：
 *   prepareReadDisk / ataReadC / improveDiskDriver / whatIsFilesystem(概念) /
 *   pathParserTopic / diskStreamTopic / fatExplained(概念) / createFatFs / vfsLayer(概念) /
 *   vfsCore / fat16Core / fat16Structures / fat16Resolver /
 *   vfsFopen / fat16Fopen / vfsFread / fat16Fread / vfsFseek / fat16Fseek /
 *   vfsFstat / fat16Fstat / vfsFclose / fat16Fclose
 *
 * codeHL(n) 对齐 codes/code-5-fs.js 对应 code 字符串的「面板相对行号」(第 1 行=1)。
 * DOM id 统一加 fs 前缀避免冲突；所有 DOM 访问均做 if($('id')) 防御。
 */

// ===== M5-01 准备从硬盘读取（src/disk/disk.h）=====
Simulators.prepareReadDisk = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 准备从硬盘读取 =====', 'info');
    explain('引导阶段用汇编 ata_lba_read 读盘；进入 C 后要把磁盘抽象成结构化的驱动子系统。', 'info');
    explain('核心是 struct disk：用一个结构体描述「一块盘」的类型、扇区大小与绑定的文件系统。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">struct disk —— C 层磁盘抽象</div>
            <div id="fs-prd-disk" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;line-height:1.9">
                <div id="fs-prd-f1">type = ?</div>
                <div id="fs-prd-f2">sector_size = ?</div>
                <div id="fs-prd-f3">filesystem = ?</div>
                <div id="fs-prd-f4">fs_private = ?</div>
            </div>
            <div id="fs-prd-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-prd-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">规划磁盘驱动接口…</div>
        </div>`);
    setMetrics(0, 0, '抽象层');
    const steps = [
        { hl: [2, 5], t: '定义 struct disk：记录磁盘类型与扇区大小(512B)', fld: 'fs-prd-f1', val: 'type = REAL', s: 'struct disk 成型' },
        { hl: [7], t: 'id 字段：标识这是第几块盘(目前只有 0 号)', fld: 'fs-prd-f2', val: 'sector_size = 512', s: '记录扇区大小' },
        { hl: [9, 10], t: 'filesystem/fs_private：绑定的文件系统与其私有数据', fld: 'fs-prd-f3', val: 'filesystem = (待认领)', s: '预留 FS 绑定位' },
        { hl: [14, 16], t: '对外接口：disk_search_and_init / disk_get / disk_read_block', fld: 'fs-prd-f4', val: 'fs_private = NULL', s: '接口规划完成' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($(s.fld)) { $(s.fld).textContent = s.val; $(s.fld).style.color = 'var(--green)'; }
        if ($('fs-prd-pipe')) flyBall($('fs-prd-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--blue)', dur: '0.7s' });
        if ($('fs-prd-status')) $('fs-prd-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '抽象层');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 磁盘被抽象成 struct disk，上层不再直接碰端口，为 VFS 解耦硬件打基础。', 'success');
        if ($('fs-prd-status')) $('fs-prd-status').textContent = '✓ 磁盘接口已规划';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-02 用 ATA 控制器在 C 中读盘（src/disk/disk.c）=====
Simulators.ataReadC = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 用 ATA 控制器在 C 中读盘 =====', 'info');
    explain('C 层 disk_read_sector 复刻汇编 ata_lba_read：向 0x1F0~0x1F7 端口发命令再读数据。', 'info');
    explain('流程：选盘+发 LBA → 发扇区数 → 发读命令 0x20 → 轮询状态 → insw 读 256 字/扇区。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:8px;margin-bottom:12px;font-family:var(--mono);font-size:11px">
                <div id="fs-ata-cpu" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px">CPU<br><span style="color:var(--text-dim)">out/in 端口</span></div>
                <div id="fs-ata-ctrl" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px">ATA 控制器<br><span style="color:var(--text-dim)">0x1F0~0x1F7</span></div>
                <div id="fs-ata-buf" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px">内存 buf<br><span id="fs-ata-cnt" style="color:var(--text-dim)">0 字</span></div>
            </div>
            <div id="fs-ata-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="fs-ata-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备读盘…</div>
        </div>`);
    setMetrics(0, 0, 'O(扇区数)');
    const steps = [
        { hl: [4, 5], t: 'outb(0x1F6) 选主盘+LBA 高位；outb(0x1F2) 发扇区总数', box: 'fs-ata-ctrl', c: 'var(--blue)', s: '发选盘+扇区数' },
        { hl: [6, 8], t: 'outb(0x1F3/4/5) 发 LBA 低/中/高 8 位', box: 'fs-ata-ctrl', c: 'var(--blue)', s: '发 LBA 地址' },
        { hl: [9], t: 'outb(0x1F7,0x20) 发读命令', box: 'fs-ata-ctrl', c: 'var(--yellow)', s: '发读命令 0x20' },
        { hl: [15, 19], t: '轮询 0x1F7：等 DRQ(0x08) 置位表示数据就绪', box: 'fs-ata-ctrl', c: 'var(--yellow)', s: '轮询等待就绪' },
        { hl: [22, 26], t: 'insw(0x1F0) 循环读 256 字 = 512 字节到 buf', box: 'fs-ata-buf', c: 'var(--green)', s: '✓ 读入 512 字节' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = s.c; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if ($('fs-ata-pipe')) flyBall($('fs-ata-pipe'), { dir: i === 4 ? 'r2l' : 'l2r', label: i === 4 ? 'in' : 'out', color: s.c, dur: '0.7s' });
        if (i === 4 && $('fs-ata-cnt')) $('fs-ata-cnt').textContent = '512 字节';
        if ($('fs-ata-status')) $('fs-ata-status').textContent = s.s;
        setMetrics(i + 1, i === 4 ? 256 : 0, 'O(扇区数)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ disk_read_sector 是文件系统的物理读层：上面所有 fread 最终都落到它。', 'success');
        if ($('fs-ata-status')) $('fs-ata-status').textContent = '✓ 扇区读取完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-03 改进磁盘驱动（src/disk/disk.c）=====
Simulators.improveDiskDriver = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 改进磁盘驱动 =====', 'info');
    explain('裸读盘函数不够：要封装成 struct disk + 统一入口 disk_read_block。', 'info');
    explain('disk_search_and_init 填好结构体后调 fs_resolve，让 VFS 认领文件系统。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">磁盘驱动分层：上层只看统一接口，硬件细节被封装</div>
            <div style="display:flex;flex-direction:column;gap:8px;font-family:var(--mono);font-size:11px">
                <div id="fs-idd-block" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;text-align:center">disk_read_block(idisk, lba, total, buf)<br><span style="color:var(--text-dim)">统一读块入口</span></div>
                <div style="text-align:center;color:var(--text-dim)">▼ 校验后转交 ▼</div>
                <div id="fs-idd-sector" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;text-align:center">disk_read_sector(lba, total, buf)<br><span style="color:var(--text-dim)">底层 ATA 端口读</span></div>
            </div>
            <div id="fs-idd-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-idd-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">封装磁盘驱动…</div>
        </div>`);
    setMetrics(0, 0, '解耦');
    const steps = [
        { hl: [4, 6], t: 'disk_search_and_init：memset 清零，填类型与扇区大小', box: null, s: '初始化 struct disk' },
        { hl: [8], t: 'disk.filesystem = fs_resolve(&disk)：让驱动认领磁盘', box: null, s: 'fs_resolve 认领' },
        { hl: [12, 16], t: 'disk_get(0) 返回全局 disk 指针', box: null, s: 'disk_get 取盘' },
        { hl: [22, 26], t: 'disk_read_block 校验是本盘后转交 disk_read_sector', box: 'fs-idd-block', s: '✓ 统一读块入口' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = 'var(--green)'; }
        if (i === 3 && $('fs-idd-sector')) $('fs-idd-sector').style.borderColor = 'var(--blue)';
        if ($('fs-idd-pipe')) flyBall($('fs-idd-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('fs-idd-status')) $('fs-idd-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '解耦');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 磁盘抽象成 disk + 统一读接口，上层 VFS/FAT16 不必关心端口细节。', 'success');
        if ($('fs-idd-status')) $('fs-idd-status').textContent = '✓ 驱动封装完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-04 什么是文件系统（概念课）=====
Simulators.whatIsFilesystem = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 什么是文件系统 =====', 'info');
    explain('磁盘底层只认「扇区」——512 字节一块、只有编号没有名字。', 'info');
    explain('文件系统在扇区之上加一层「目录项 + 簇链」，把磁盘变成有文件名的存储。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">从裸扇区到「有名字的文件」</div>
            <div id="fs-wif-sectors" style="display:flex;gap:4px;margin-bottom:14px">
                ${[0, 1, 2, 3, 4, 5].map(i => `<div id="fs-wif-s${i}" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;padding:8px 0;font-family:var(--mono);font-size:11px">扇区${i}</div>`).join('')}
            </div>
            <div id="fs-wif-layer" style="background:rgba(0,0,0,.3);border:2px dashed var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;line-height:1.8;color:var(--text-dim)">
                <div id="fs-wif-l1">文件系统组织层：?</div>
                <div id="fs-wif-l2">fopen("0:/a.txt") → ?</div>
            </div>
            <div id="fs-wif-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-wif-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">理解文件抽象…</div>
        </div>`);
    setMetrics(0, 0, '抽象');
    const steps = [
        { hl: [4], t: '裸磁盘：一堆 512B 扇区，只有编号没有名字', s: '只有编号的扇区' },
        { hl: [9, 13], t: '加一层目录项：记录文件名、起始簇、大小', l: 'fs-wif-l1', lv: '文件系统组织层：目录项{name, first_cluster, size}', s: '加入目录项' },
        { hl: [15, 16], t: '于是能用名字打开：fopen("0:/a.txt","r")', l: 'fs-wif-l2', lv: 'fopen("0:/a.txt") → 顺簇链读出内容', s: '用文件名访问' },
        { hl: [17], t: '总纲：pparser 解析路径 → VFS 选驱动 → FAT16 读内容', s: '✓ 文件抽象成立' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (i === 0) [0, 1, 2, 3, 4, 5].forEach(k => { if ($('fs-wif-s' + k)) $('fs-wif-s' + k).style.borderColor = 'var(--blue)'; });
        if (s.l && $(s.l)) { $(s.l).textContent = s.lv; $(s.l).style.color = 'var(--green)'; }
        if (i === 1 && $('fs-wif-layer')) $('fs-wif-layer').style.borderColor = 'var(--green)';
        if ($('fs-wif-pipe')) flyBall($('fs-wif-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--purple)', dur: '0.7s' });
        if ($('fs-wif-status')) $('fs-wif-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '抽象');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 文件系统 = 建在扇区之上的组织层，是 pparser、VFS、FAT16 的总纲。', 'success');
        if ($('fs-wif-status')) $('fs-wif-status').textContent = '✓ 文件系统概念建立';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-05 创建路径解析器（src/fs/pparser.c）=====
Simulators.pathParserTopic = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 创建路径解析器 =====', 'info');
    explain('把 "0:/folder/file.txt" 拆成「驱动号 + 路径段链表」，是 fopen 找文件的第一步。', 'info');
    explain('pathparser_parse 先取驱动号，再循环切出每一段串成链表。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-family:var(--mono);font-size:13px;text-align:center;margin-bottom:12px">输入：<span style="color:var(--yellow)">"0:/folder/file.txt"</span></div>
            <div style="display:flex;align-items:center;gap:6px;justify-content:center;flex-wrap:wrap;font-family:var(--mono);font-size:12px">
                <div id="fs-pp-drive" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px 12px">drive_no = ?</div>
                <span style="color:var(--text-dim)">→</span>
                <div id="fs-pp-p1" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px 12px;opacity:.3">"folder"</div>
                <span id="fs-pp-arrow1" style="color:var(--text-dim);opacity:.3">→</span>
                <div id="fs-pp-p2" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px 12px;opacity:.3">"file.txt"</div>
                <span id="fs-pp-arrow2" style="color:var(--text-dim);opacity:.3">→</span>
                <div id="fs-pp-null" style="opacity:.3">NULL</div>
            </div>
            <div id="fs-pp-pipe" class="viz-stage" style="height:40px;margin:14px 0"></div>
            <div id="fs-pp-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">开始解析路径…</div>
        </div>`);
    setMetrics(0, 0, 'O(段数)');
    const steps = [
        { hl: [13, 14], t: 'get_drive_by_path：校验 "0:/" 格式，取驱动号=0，指针推进 3 字节', el: 'fs-pp-drive', val: 'drive_no = 0', s: '取得驱动号 0' },
        { hl: [17, 18], t: 'create_root：建根节点记录驱动号', el: null, s: '创建 path_root' },
        { hl: [21, 23], t: 'parse_path_part：切出第一段 "folder" 挂到根上', el: 'fs-pp-p1', s: '切出段 folder' },
        { hl: [26, 30], t: '循环切出 "file.txt"，串成链表，遇结尾停止', el: 'fs-pp-p2', s: '✓ 路径段链表成型' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.el && $(s.el)) { $(s.el).style.opacity = '1'; $(s.el).style.borderColor = 'var(--green)'; if (s.val) $(s.el).textContent = s.val; }
        if (i === 2 && $('fs-pp-arrow1')) $('fs-pp-arrow1').style.opacity = '1';
        if (i === 3 && $('fs-pp-arrow2')) { $('fs-pp-arrow2').style.opacity = '1'; if ($('fs-pp-null')) $('fs-pp-null').style.opacity = '1'; }
        if ($('fs-pp-pipe')) flyBall($('fs-pp-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--blue)', dur: '0.7s' });
        if ($('fs-pp-status')) $('fs-pp-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(段数)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 路径变成 驱动号 + 段链表，fopen 就能沿链逐级定位目录与文件。', 'success');
        if ($('fs-pp-status')) $('fs-pp-status').textContent = '✓ 路径解析完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-06 创建磁盘流（src/disk/streamer.c）=====
Simulators.diskStreamTopic = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 创建磁盘流 =====', 'info');
    explain('磁盘只能按 512B 扇区整块读，但解析结构体常要从任意字节偏移读任意长度。', 'info');
    explain('disk_stream 把块设备包装成「字节流」：内部算扇区+偏移、跨扇区递归续读。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">从 pos=500 读 24 字节（跨扇区演示）</div>
            <div style="display:flex;gap:4px;margin-bottom:12px;font-family:var(--mono);font-size:11px">
                <div id="fs-ds-sec0" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;padding:10px 0">扇区0<br>[0..511]</div>
                <div id="fs-ds-sec1" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:4px;padding:10px 0">扇区1<br>[512..1023]</div>
            </div>
            <div id="fs-ds-info" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;font-family:var(--mono);font-size:12px;line-height:1.8">
                <div id="fs-ds-pos">pos = 500</div>
                <div id="fs-ds-calc">sector = ?, offset = ?</div>
            </div>
            <div id="fs-ds-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-ds-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备字节流读取…</div>
        </div>`);
    setMetrics(0, 0, '字节流');
    const steps = [
        { hl: [2, 9], t: 'diskstreamer_new：绑定磁盘，pos 从 0 开始', box: null, calc: null, s: '创建磁盘流' },
        { hl: [22, 24], t: 'read：pos=500 → sector=500/512=0，offset=500%512=500', box: 'fs-ds-sec0', calc: 'sector = 0, offset = 500', s: '定位扇区0偏移500' },
        { hl: [26, 30], t: 'overflow! offset+24>512 → 本扇区只能读 12 字节', box: 'fs-ds-sec0', calc: 'sector = 0, 本次读 12 字节', s: '读到扇区末尾' },
        { hl: [33, 41], t: '整扇区读进 buf，拷出需要的字节，pos 前移', box: 'fs-ds-sec0', calc: 'pos → 512', s: '拷出 12 字节' },
        { hl: [44, 47], t: '剩余 12 字节递归续读下一扇区', box: 'fs-ds-sec1', calc: 'sector = 1, 续读 12 字节', s: '✓ 跨扇区读完 24 字节' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = 'var(--green)'; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if (s.calc && $('fs-ds-calc')) { $('fs-ds-calc').textContent = s.calc; $('fs-ds-calc').style.color = 'var(--green)'; }
        if ($('fs-ds-pipe')) flyBall($('fs-ds-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 4 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('fs-ds-status')) $('fs-ds-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '字节流');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ disk_stream 屏蔽扇区边界，FAT 解析时按字节读结构体全靠它。', 'success');
        if ($('fs-ds-status')) $('fs-ds-status').textContent = '✓ 字节流读取完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-07 文件分配表(FAT)详解（概念课）=====
Simulators.fatExplained = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 文件分配表(FAT)详解 =====', 'info');
    explain('FAT 是一张「簇 → 下一簇」的链表：每个表项指向文件的下一个簇。', 'info');
    explain('0xFFFF/0xFFF8 表示链结束，0xFF7 表示坏簇，0x000 表示空闲。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">读 file_A（起始簇=2）：顺着 FAT 链跳转</div>
            <div style="display:flex;gap:6px;margin-bottom:14px;font-family:var(--mono);font-size:12px">
                <div id="fs-fat-c2" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 0">簇2<br><span style="color:var(--text-dim)">→4</span></div>
                <div id="fs-fat-c3" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 0;opacity:.4">簇3<br><span style="color:var(--text-dim)">→5</span></div>
                <div id="fs-fat-c4" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 0">簇4<br><span style="color:var(--text-dim)">→5</span></div>
                <div id="fs-fat-c5" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 0">簇5<br><span style="color:var(--text-dim)">END</span></div>
            </div>
            <div id="fs-fat-chain" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;font-family:var(--mono);font-size:13px;text-align:center;color:var(--green)">链：?</div>
            <div id="fs-fat-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-fat-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">理解簇链…</div>
        </div>`);
    setMetrics(0, 0, '簇链表');
    const steps = [
        { hl: [4, 8], t: 'FAT 表：每个簇号对应一个表项，存「下一个簇号」', box: null, chain: '链：从起始簇 2 出发', s: 'FAT 表是簇链' },
        { hl: [12, 13], t: '起始簇=2，读簇2 数据，FAT[2]=4 → 跳簇4', box: 'fs-fat-c2', chain: '链：2 → 4', s: '簇2 → 簇4' },
        { hl: [14], t: '读簇4 数据，FAT[4]=5 → 跳簇5', box: 'fs-fat-c4', chain: '链：2 → 4 → 5', s: '簇4 → 簇5' },
        { hl: [12, 15], t: '读簇5 数据，FAT[5]=0xFFFF → 链结束', box: 'fs-fat-c5', chain: '链：2 → 4 → 5 → END', s: '✓ 文件读完' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = i === 3 ? 'var(--red)' : 'var(--green)'; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if (s.chain && $('fs-fat-chain')) $('fs-fat-chain').textContent = s.chain;
        if ($('fs-fat-pipe')) flyBall($('fs-fat-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--purple)', dur: '0.7s' });
        if ($('fs-fat-status')) $('fs-fat-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '簇链表');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ FAT 把分散的簇串成文件，同时也是空间分配表，是 FAT16 驱动的核心结构。', 'success');
        if ($('fs-fat-status')) $('fs-fat-status').textContent = '✓ 簇链概念建立';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-08 开始创建 FAT 文件系统（src/fs/fat/fat16.c）=====
Simulators.createFatFs = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 开始创建 FAT 文件系统 =====', 'info');
    explain('搭 FAT16 驱动骨架：定义 fat_private 私有数据，填好 filesystem 函数指针表。', 'info');
    explain('fat16_init 给驱动起名 "FAT16"，返回 filesystem 让 VFS 注册。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">fat16_fs —— 函数指针表（VFS 回调）</div>
            <div id="fs-cff-vtbl" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;line-height:1.9">
                <div id="fs-cff-r">.resolve = ?</div>
                <div id="fs-cff-o">.open / .read / .seek = ?</div>
                <div id="fs-cff-c">.stat / .close = ?</div>
                <div id="fs-cff-n">.name = ?</div>
            </div>
            <div id="fs-cff-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-cff-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">搭建驱动骨架…</div>
        </div>`);
    setMetrics(0, 0, '注册驱动');
    const steps = [
        { hl: [2, 9], t: 'fat_private：保存 header、root_directory 与三条磁盘流', el: null, s: '定义私有数据' },
        { hl: [12, 14], t: 'fat16_fs.resolve = fat16_resolve：认领磁盘的回调', el: 'fs-cff-r', val: '.resolve = fat16_resolve', s: '绑定 resolve' },
        { hl: [15, 20], t: '绑定 open/read/seek/stat/close 等回调', el: 'fs-cff-o', val: '.open .read .seek = fat16_*', s: '绑定 IO 回调' },
        { hl: [23, 27], t: 'fat16_init：strcpy 起名 "FAT16"，返回给 VFS 注册', el: 'fs-cff-n', val: '.name = "FAT16"', s: '✓ 驱动可被注册' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.el && $(s.el)) { $(s.el).textContent = s.val; $(s.el).style.color = 'var(--green)'; }
        if (i === 2 && $('fs-cff-c')) { $('fs-cff-c').textContent = '.stat .close = fat16_*'; $('fs-cff-c').style.color = 'var(--green)'; }
        if ($('fs-cff-pipe')) flyBall($('fs-cff-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--blue)', dur: '0.7s' });
        if ($('fs-cff-status')) $('fs-cff-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '注册驱动');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ FAT16 驱动骨架就绪：私有数据 + 函数指针表，等 fs_static_load 把它注册进 VFS。', 'success');
        if ($('fs-cff-status')) $('fs-cff-status').textContent = '✓ FAT16 骨架完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-09 理解虚拟文件系统(VFS)层（概念课）=====
Simulators.vfsLayer = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 理解虚拟文件系统(VFS)层 =====', 'info');
    explain('VFS 用一套统一函数指针(resolve/open/read/seek/stat/close)屏蔽底层格式。', 'info');
    explain('上层只调一个 fread，VFS 转发给该盘绑定的具体驱动——FAT16 或别的。', 'info');
    viz(`
        <div style="padding:16px">
            <div id="fs-vl-app" style="text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;margin-bottom:8px">应用：fread(ptr, ..., fd)</div>
            <div style="text-align:center;color:var(--text-dim);margin-bottom:8px">▼ 统一接口 ▼</div>
            <div id="fs-vl-vfs" style="text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;margin-bottom:8px">VFS：desc->filesystem->read(...)</div>
            <div style="text-align:center;color:var(--text-dim);margin-bottom:8px">▼ 函数指针分发 ▼</div>
            <div style="display:flex;gap:8px;font-family:var(--mono);font-size:11px">
                <div id="fs-vl-fat" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px">FAT16<br>fat16_read</div>
                <div id="fs-vl-ext" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px dashed var(--border);border-radius:8px;padding:10px;opacity:.5">ext2 / NTFS<br>(可扩展)</div>
            </div>
            <div id="fs-vl-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-vl-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">理解 VFS 抽象…</div>
        </div>`);
    setMetrics(0, 0, '多态分发');
    const steps = [
        { hl: [4, 12], t: '每种文件系统实现同一套回调，填进 filesystem 结构', box: null, s: '统一回调接口' },
        { hl: [15], t: '应用调用统一的 fread(ptr, size, nmemb, fd)', box: 'fs-vl-app', s: 'fread 统一入口' },
        { hl: [16, 18], t: 'VFS 取描述符，照函数指针转发给该盘的驱动', box: 'fs-vl-vfs', s: 'VFS 分发' },
        { hl: [18, 20], t: '本盘绑定 FAT16 → 实际调 fat16_read', box: 'fs-vl-fat', s: '✓ 调到 FAT16' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = 'var(--green)'; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if ($('fs-vl-pipe')) flyBall($('fs-vl-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--purple)', dur: '0.7s' });
        if ($('fs-vl-status')) $('fs-vl-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '多态分发');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ VFS 让「一个 fopen 调任意文件系统」成立，想加新格式只需实现同一套回调。', 'success');
        if ($('fs-vl-status')) $('fs-vl-status').textContent = '✓ VFS 层理解完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-10 实现 VFS 核心功能（src/fs/file.c）=====
Simulators.vfsCore = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 VFS 核心功能 =====', 'info');
    explain('VFS 维护两张全局表：filesystems[](注册的驱动) 与 file_descriptors[](打开的文件)。', 'info');
    explain('fs_resolve 遍历各驱动，找出能识别该磁盘的那个；file_new_descriptor 分配句柄。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;margin-bottom:12px">
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">filesystems[]</div>
                    <div id="fs-vc-fs0" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;text-align:center">[0] 空</div>
                </div>
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">file_descriptors[]</div>
                    <div id="fs-vc-fd0" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;text-align:center">[0] 空</div>
                </div>
            </div>
            <div id="fs-vc-resolve" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;font-family:var(--mono);font-size:12px;text-align:center">fs_resolve(disk) → ?</div>
            <div id="fs-vc-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-vc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">VFS 中枢启动…</div>
        </div>`);
    setMetrics(0, 0, '注册表');
    const steps = [
        { hl: [2, 3], t: '两张全局表：filesystems[] 与 file_descriptors[]', el: null, s: '建立两张表' },
        { hl: [27, 36], t: 'fat16_init() 注册进 filesystems[0]', el: 'fs-vc-fs0', val: '[0] FAT16', s: '注册 FAT16' },
        { hl: [29, 35], t: 'fs_resolve：遍历，谁 resolve(disk)==0 就认领', el: 'fs-vc-resolve', val: 'fs_resolve(disk) → FAT16', s: 'fs_resolve 认领' },
        { hl: [6, 16], t: 'file_new_descriptor：找空槽，下标+1 作为句柄', el: 'fs-vc-fd0', val: '[0] fd=1', s: '✓ 分配描述符' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.el && $(s.el)) { $(s.el).textContent = s.val; $(s.el).style.color = 'var(--green)'; $(s.el).style.borderColor = 'var(--green)'; }
        if ($('fs-vc-pipe')) flyBall($('fs-vc-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--blue)', dur: '0.7s' });
        if ($('fs-vc-status')) $('fs-vc-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '注册表');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ VFS 中枢：注册表 + 描述符表 + fs_resolve 分发，是 fopen/fread 的底座。', 'success');
        if ($('fs-vc-status')) $('fs-vc-status').textContent = '✓ VFS 核心就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-11 实现 FAT16 驱动核心（src/fs/fat/fat16.c）=====
Simulators.fat16Core = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 FAT16 驱动核心 =====', 'info');
    explain('fat16_resolve 是 VFS 认领磁盘时调的回调：读引导扇区、校验签名、解析根目录。', 'info');
    explain('签名是否 0x29 决定这块盘归不归 FAT16 管，不是就回滚释放。', 'info');
    viz(`
        <div style="padding:16px">
            <div id="fs-fc-steps" style="display:flex;flex-direction:column;gap:8px;font-family:var(--mono);font-size:12px">
                <div id="fs-fc-1" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px">① 建三条磁盘流 + 读引导扇区到 header</div>
                <div id="fs-fc-2" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px">② 校验扩展头 signature == 0x29 ?</div>
                <div id="fs-fc-3" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px">③ 读取并解析根目录</div>
                <div id="fs-fc-4" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px">④ 返回 0 → VFS 认领成功</div>
            </div>
            <div id="fs-fc-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-fc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">尝试认领磁盘…</div>
        </div>`);
    setMetrics(0, 0, '识别盘');
    const steps = [
        { hl: [5, 17], t: 'init_private 建流，diskstreamer_read 读引导扇区到 header', box: 'fs-fc-1', s: '读引导扇区' },
        { hl: [21, 25], t: '校验 extended_header.signature == 0x29', box: 'fs-fc-2', s: '校验签名 0x29' },
        { hl: [28, 32], t: 'fat16_get_root_directory 读取并解析根目录', box: 'fs-fc-3', s: '解析根目录' },
        { hl: [34, 36], t: 'res=0 返回；若失败则 kfree 回滚 fs_private', box: 'fs-fc-4', s: '✓ 认领为 FAT16' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = 'var(--green)'; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if ($('fs-fc-pipe')) flyBall($('fs-fc-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('fs-fc-status')) $('fs-fc-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '识别盘');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ fat16_resolve 让 VFS 认出这是 FAT16 盘，根目录已就绪，可以开始 fopen。', 'success');
        if ($('fs-fc-status')) $('fs-fc-status').textContent = '✓ FAT16 磁盘已识别';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-12 实现 FAT16 结构体（src/fs/fat/fat16.c）=====
Simulators.fat16Structures = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 FAT16 结构体 =====', 'info');
    explain('核心三件套：32 字节目录项、统一 fat_item(文件或目录)、文件描述符。', 'info');
    explain('目录项记录文件名/起始簇/大小；fat_item 用联合体二选一；描述符记录读位置。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;flex-direction:column;gap:8px;font-family:var(--mono);font-size:11px">
                <div id="fs-fs-item" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px">fat_directory_item (32B)<br><span style="color:var(--text-dim)">filename[8].ext[3] | attribute | first_cluster | filesize</span></div>
                <div id="fs-fs-fitem" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px">fat_item<br><span style="color:var(--text-dim)">union { item* | directory* } + type</span></div>
                <div id="fs-fs-desc" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:10px">fat_file_descriptor<br><span style="color:var(--text-dim)">item* + pos(读位置)</span></div>
            </div>
            <div id="fs-fs-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-fs-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">定义 FAT16 数据模型…</div>
        </div>`);
    setMetrics(0, 0, '数据建模');
    const steps = [
        { hl: [2, 17], t: 'fat_directory_item：32 字节，磁盘上每个文件/目录的元数据', box: 'fs-fs-item', s: '目录项 (32B)' },
        { hl: [9, 14], t: '起始簇拆成 high/low 16 位 + filesize 记录大小', box: 'fs-fs-item', s: '起始簇+大小' },
        { hl: [20, 27], t: 'fat_item：用联合体统一表示「文件」或「目录」', box: 'fs-fs-fitem', s: '统一 fat_item' },
        { hl: [30, 34], t: 'fat_file_descriptor：指向 fat_item 并记录读位置 pos', box: 'fs-fs-desc', s: '✓ 描述符建模' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = 'var(--green)'; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if ($('fs-fs-pipe')) flyBall($('fs-fs-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--blue)', dur: '0.7s' });
        if ($('fs-fs-status')) $('fs-fs-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '数据建模');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 这三个结构是后面 resolve/open/read 的载体：目录项来自磁盘，fat_item/描述符在堆上。', 'success');
        if ($('fs-fs-status')) $('fs-fs-status').textContent = '✓ FAT16 结构体就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-13 实现 FAT16 解析函数（src/fs/fat/fat16.c）=====
Simulators.fat16Resolver = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 FAT16 解析函数 =====', 'info');
    explain('fat16_get_directory_entry 沿 pparser 的路径段逐级在目录里查名字。', 'info');
    explain('先在根目录找第一段，是目录就钻进去找下一段，直到命中目标文件。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-family:var(--mono);font-size:12px;text-align:center;margin-bottom:12px">解析 <span style="color:var(--yellow)">0:/BIN/SH</span>：root → BIN → SH</div>
            <div style="display:flex;align-items:center;gap:6px;justify-content:center;font-family:var(--mono);font-size:12px">
                <div id="fs-fr-root" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 14px">root/</div>
                <span style="color:var(--text-dim)">→</span>
                <div id="fs-fr-bin" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 14px;opacity:.4">BIN/</div>
                <span style="color:var(--text-dim)">→</span>
                <div id="fs-fr-sh" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 14px;opacity:.4">SH</div>
            </div>
            <div id="fs-fr-pipe" class="viz-stage" style="height:40px;margin:14px 0"></div>
            <div id="fs-fr-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">开始逐级定位…</div>
        </div>`);
    setMetrics(0, 0, 'O(深度)');
    const steps = [
        { hl: [2, 13], t: 'find_item_in_directory：在目录里逐项比对文件名', box: 'fs-fr-root', s: '准备查找函数' },
        { hl: [21, 24], t: '在根目录找第一段 "BIN"，得到 root_item', box: 'fs-fr-bin', s: '根目录命中 BIN' },
        { hl: [26, 30], t: 'BIN 是目录 → 钻进去找下一段 "SH"', box: 'fs-fr-bin', s: '进入子目录 BIN' },
        { hl: [31, 35], t: '在 BIN 目录里找到 SH，释放上级、返回 SH 的 fat_item', box: 'fs-fr-sh', s: '✓ 命中目标 SH' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.opacity = '1'; $(s.box).style.borderColor = i === 3 ? 'var(--green)' : 'var(--blue)'; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if ($('fs-fr-pipe')) flyBall($('fs-fr-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('fs-fr-status')) $('fs-fr-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(深度)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 沿路径段逐级查名字，把路径解析成具体 fat_item，这就是 fopen 的查找内核。', 'success');
        if ($('fs-fr-status')) $('fs-fr-status').textContent = '✓ 路径解析到 fat_item';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-14 实现 VFS fopen（src/fs/file.c）=====
Simulators.vfsFopen = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 VFS fopen =====', 'info');
    explain('统一打开入口：解析路径 → 取磁盘 → 委托驱动 open → 分配描述符返回整数句柄。', 'info');
    explain('这是用户读文件的总入口，把「路径字符串」变成「整数文件句柄」。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-family:var(--mono);font-size:12px;text-align:center;margin-bottom:12px">fopen(<span style="color:var(--yellow)">"0:/hello.txt"</span>, "r")</div>
            <div id="fs-vfo-flow" style="display:flex;flex-direction:column;gap:6px;font-family:var(--mono);font-size:11px">
                <div id="fs-vfo-1" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px">① pathparser_parse → 驱动号+段链表</div>
                <div id="fs-vfo-2" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px">② disk_get(0) → 确认已绑定 filesystem</div>
                <div id="fs-vfo-3" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px">③ filesystem->open(...) → 私有数据</div>
                <div id="fs-vfo-4" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px">④ file_new_descriptor → 返回句柄 fd</div>
            </div>
            <div id="fs-vfo-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-vfo-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">打开文件中…</div>
        </div>`);
    setMetrics(0, 0, '统一入口');
    const steps = [
        { hl: [5, 8], t: 'pathparser_parse 解析路径，校验非空', box: 'fs-vfo-1', s: '① 解析路径' },
        { hl: [11, 14], t: 'disk_get(drive_no) 取磁盘，确认已绑定文件系统', box: 'fs-vfo-2', s: '② 取磁盘' },
        { hl: [21, 23], t: 'filesystem->open 委托驱动打开，拿私有数据', box: 'fs-vfo-3', s: '③ 委托 open' },
        { hl: [26, 33], t: 'file_new_descriptor 分配槽位，返回整数句柄', box: 'fs-vfo-4', s: '✓ 返回句柄 fd' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = i === 3 ? 'var(--green)' : 'var(--blue)'; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if ($('fs-vfo-pipe')) flyBall($('fs-vfo-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('fs-vfo-status')) $('fs-vfo-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '统一入口');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ fopen 把路径变成整数句柄，后续 fread/fseek/fclose 都拿这个 fd 操作。', 'success');
        if ($('fs-vfo-status')) $('fs-vfo-status').textContent = '✓ 文件已打开 fd=1';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-15 实现 FAT16 fopen（src/fs/fat/fat16.c）=====
Simulators.fat16Fopen = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 FAT16 fopen =====', 'info');
    explain('VFS fopen 第③步委托到这里：FAT16 解析路径拿到 fat_item，封装成描述符。', 'info');
    explain('本实现只支持只读(r)，并把读位置 pos 初始化为 0。', 'info');
    viz(`
        <div style="padding:16px">
            <div id="fs-ffo-flow" style="display:flex;flex-direction:column;gap:8px;font-family:var(--mono);font-size:12px">
                <div id="fs-ffo-1" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px">① 校验 mode == FILE_MODE_READ（只读）</div>
                <div id="fs-ffo-2" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px">② kzalloc 分配 fat_file_descriptor</div>
                <div id="fs-ffo-3" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px">③ get_directory_entry → 拿到 fat_item</div>
                <div id="fs-ffo-4" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px">④ pos = 0，返回私有数据给 VFS</div>
            </div>
            <div id="fs-ffo-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-ffo-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">FAT16 打开中…</div>
        </div>`);
    setMetrics(0, 0, 'FAT16 open');
    const steps = [
        { hl: [6, 10], t: '只支持只读：mode != READ 直接返回 -ERDONLY', box: 'fs-ffo-1', s: '校验只读模式' },
        { hl: [12, 13], t: 'kzalloc 分配 fat_file_descriptor', box: 'fs-ffo-2', s: '分配描述符' },
        { hl: [15, 17], t: 'get_directory_entry 沿路径解析到 fat_item', box: 'fs-ffo-3', s: '解析到 fat_item' },
        { hl: [19, 20], t: 'pos=0 起始，返回 descriptor 作为私有数据', box: 'fs-ffo-4', s: '✓ 返回给 VFS' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = i === 3 ? 'var(--green)' : 'var(--blue)'; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if ($('fs-ffo-pipe')) flyBall($('fs-ffo-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('fs-ffo-status')) $('fs-ffo-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'FAT16 open');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ FAT16 的 fat_file_descriptor 就是 VFS 句柄里的 private，记着 fat_item 与读位置。', 'success');
        if ($('fs-ffo-status')) $('fs-ffo-status').textContent = '✓ FAT16 文件已打开';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-16 实现 VFS fread（src/fs/file.c）=====
Simulators.vfsFread = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 VFS fread =====', 'info');
    explain('统一读取入口：校验参数 → 按句柄取描述符 → 委托驱动 read。', 'info');
    explain('fread 本身不碰磁盘，只是「找到对的驱动并转发」。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-family:var(--mono);font-size:12px;text-align:center;margin-bottom:12px">fread(ptr, size, nmemb, <span style="color:var(--yellow)">fd</span>)</div>
            <div style="display:flex;align-items:center;gap:8px;justify-content:center;font-family:var(--mono);font-size:11px">
                <div id="fs-vfr-fd" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px">fd → 描述符</div>
                <span style="color:var(--text-dim)">→</span>
                <div id="fs-vfr-disp" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px;opacity:.4">filesystem->read</div>
                <span style="color:var(--text-dim)">→</span>
                <div id="fs-vfr-buf" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px;opacity:.4">ptr 缓冲区</div>
            </div>
            <div id="fs-vfr-pipe" class="viz-stage" style="height:40px;margin:14px 0"></div>
            <div id="fs-vfr-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">读取文件内容…</div>
        </div>`);
    setMetrics(0, 0, '统一入口');
    const steps = [
        { hl: [5, 9], t: '校验 size/nmemb/fd 合法，否则 -EINVARG', box: null, s: '参数校验' },
        { hl: [11, 16], t: 'file_get_descriptor(fd) 由句柄取描述符', box: 'fs-vfr-fd', s: '句柄→描述符' },
        { hl: [19], t: 'desc->filesystem->read 委托给具体驱动', box: 'fs-vfr-disp', s: '委托驱动 read' },
        { hl: [19, 20], t: 'size×nmemb 字节被读进 ptr 缓冲区', box: 'fs-vfr-buf', s: '✓ 数据入缓冲区' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.opacity = '1'; $(s.box).style.borderColor = i === 3 ? 'var(--green)' : 'var(--blue)'; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if ($('fs-vfr-pipe')) flyBall($('fs-vfr-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('fs-vfr-status')) $('fs-vfr-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '统一入口');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ fread 是「转发器」：靠 fd 找到对的文件系统，把读的活儿交给它。', 'success');
        if ($('fs-vfr-status')) $('fs-vfr-status').textContent = '✓ 读取已委托完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-17 实现 FAT16 fread（src/fs/fat/fat16.c）=====
Simulators.fat16Fread = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 FAT16 fread =====', 'info');
    explain('真正读数据：从 fat_item 起始簇出发，沿 FAT 簇链跳转，用 disk_stream 逐块读。', 'info');
    explain('循环 nmemb 次，每次读 size 字节，读完前移 out_ptr 与 offset。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">读 nmemb 个元素：沿簇链拼出连续文件数据</div>
            <div style="display:flex;gap:6px;margin-bottom:12px;font-family:var(--mono);font-size:11px">
                <div id="fs-ffr-c0" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 0">起始簇</div>
                <div id="fs-ffr-c1" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 0;opacity:.4">下一簇</div>
                <div id="fs-ffr-buf" style="flex:1.4;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 0;opacity:.4">out_ptr<br><span id="fs-ffr-cnt" style="color:var(--text-dim)">0 字节</span></div>
            </div>
            <div id="fs-ffr-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="fs-ffr-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">FAT16 读取中…</div>
        </div>`);
    setMetrics(0, 0, 'O(簇数)');
    const steps = [
        { hl: [5, 7], t: '取目录项 item 与当前读位置 offset = pos', box: 'fs-ffr-c0', s: '取起始簇与 offset' },
        { hl: [11, 12], t: 'fat16_read_internal：按起始簇+offset 沿簇链定位读 size 字节', box: 'fs-ffr-c0', s: '读第 1 个元素' },
        { hl: [13, 14], t: 'out_ptr += size; offset += size 前移', box: 'fs-ffr-c1', cnt: 'size 字节', s: '前移指针续读' },
        { hl: [16, 18], t: '循环 nmemb 次后回写 pos，返回成功个数', box: 'fs-ffr-buf', cnt: 'size×nmemb 字节', s: '✓ 数据已拼接' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.opacity = '1'; $(s.box).style.borderColor = i === 3 ? 'var(--green)' : 'var(--blue)'; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if (s.cnt && $('fs-ffr-cnt')) $('fs-ffr-cnt').textContent = s.cnt;
        if ($('fs-ffr-pipe')) flyBall($('fs-ffr-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('fs-ffr-status')) $('fs-ffr-status').textContent = s.s;
        setMetrics(i + 1, (i + 1), 'O(簇数)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ FAT16 fread 沿簇链把磁盘上分散的簇拼成连续文件数据，回写 pos 支持续读。', 'success');
        if ($('fs-ffr-status')) $('fs-ffr-status').textContent = '✓ FAT16 读取完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-18 实现 VFS fseek（src/fs/file.c）=====
Simulators.vfsFseek = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 VFS fseek =====', 'info');
    explain('统一定位入口：按句柄取描述符，委托驱动按 SEEK_SET/CUR/END 调整读位置。', 'info');
    explain('有了 fseek，程序就能随机访问文件，而不只是从头顺序读。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-family:var(--mono);font-size:12px;text-align:center;margin-bottom:12px">fseek(fd, offset, <span style="color:var(--yellow)">whence</span>)</div>
            <div style="display:flex;gap:8px;margin-bottom:12px;font-family:var(--mono);font-size:11px">
                <div id="fs-vfk-set" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 0">SEEK_SET<br>从头定位</div>
                <div id="fs-vfk-cur" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 0">SEEK_CUR<br>相对当前</div>
                <div id="fs-vfk-end" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 0">SEEK_END<br>相对末尾</div>
            </div>
            <div id="fs-vfk-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="fs-vfk-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">调整读位置…</div>
        </div>`);
    setMetrics(0, 0, '随机访问');
    const steps = [
        { hl: [5, 10], t: 'file_get_descriptor(fd) 取描述符，校验存在', box: null, s: '取描述符' },
        { hl: [13], t: 'desc->filesystem->seek 委托具体驱动', box: 'fs-vfk-set', s: '委托驱动 seek' },
        { hl: [13], t: 'whence=SEEK_SET：从文件头定位到 offset', box: 'fs-vfk-set', s: 'SEEK_SET 定位' },
        { hl: [13, 14], t: 'whence=SEEK_CUR：在当前位置基础上相对移动', box: 'fs-vfk-cur', s: '✓ 随机访问就绪' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = i === 3 ? 'var(--green)' : 'var(--blue)'; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if ($('fs-vfk-pipe')) flyBall($('fs-vfk-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('fs-vfk-status')) $('fs-vfk-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '随机访问');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ fseek 让文件支持随机访问：跳到任意偏移再 fread，无需从头读起。', 'success');
        if ($('fs-vfk-status')) $('fs-vfk-status').textContent = '✓ 定位入口完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-19 实现 FAT16 fseek（src/fs/fat/fat16.c）=====
Simulators.fat16Fseek = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 FAT16 fseek =====', 'info');
    explain('FAT16 的定位实现：先做类型与越界检查，再按 whence 更新描述符的 pos。', 'info');
    explain('SEEK_SET 直接设 pos，SEEK_CUR 累加，SEEK_END 本实现未支持(-EUNIMP)。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">文件内读位置 pos（文件大小 filesize）</div>
            <div id="fs-ffk-bar" style="position:relative;height:30px;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;margin-bottom:6px">
                <div id="fs-ffk-cursor" style="position:absolute;left:0;top:0;height:100%;width:4px;background:var(--yellow);border-radius:2px;transition:left .4s"></div>
            </div>
            <div id="fs-ffk-posval" style="font-family:var(--mono);font-size:12px;text-align:center;margin-bottom:10px">pos = 0</div>
            <div id="fs-ffk-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="fs-ffk-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">FAT16 定位中…</div>
        </div>`);
    setMetrics(0, 0, 'FAT16 seek');
    const steps = [
        { hl: [5, 10], t: '校验 desc_item->type == FILE：只能 seek 文件', left: '0%', pos: 'pos = 0', s: '类型检查' },
        { hl: [12, 17], t: '越界检查：offset >= filesize 返回 -EIO', left: '0%', pos: 'pos = 0', s: '越界检查' },
        { hl: [19, 23], t: 'SEEK_SET：desc->pos = offset（跳到 40%）', left: '40%', pos: 'pos = offset', s: 'SEEK_SET 跳转' },
        { hl: [27, 30], t: 'SEEK_CUR：desc->pos += offset（再相对前移）', left: '70%', pos: 'pos += offset', s: '✓ pos 已更新' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('fs-ffk-cursor')) $('fs-ffk-cursor').style.left = s.left;
        if ($('fs-ffk-posval')) { $('fs-ffk-posval').textContent = s.pos; $('fs-ffk-posval').style.color = i >= 2 ? 'var(--green)' : 'var(--text)'; }
        if ($('fs-ffk-pipe')) flyBall($('fs-ffk-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('fs-ffk-status')) $('fs-ffk-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'FAT16 seek');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ FAT16 fseek 仅更新描述符的 pos，下一次 fread 就从新位置沿簇链读。', 'success');
        if ($('fs-ffk-status')) $('fs-ffk-status').textContent = '✓ 读位置已定位';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-20 实现 VFS fstat（src/fs/file.c）=====
Simulators.vfsFstat = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 VFS fstat =====', 'info');
    explain('统一属性查询：按句柄取描述符，委托驱动把文件大小、标志填进 file_stat。', 'info');
    explain('程序在读之前可先 fstat 知道文件多大、能否写。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-family:var(--mono);font-size:12px;text-align:center;margin-bottom:12px">fstat(fd, <span style="color:var(--yellow)">&stat</span>)</div>
            <div id="fs-vft-stat" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;line-height:1.9">
                <div id="fs-vft-size">filesize = ?</div>
                <div id="fs-vft-flags">flags = ?</div>
            </div>
            <div id="fs-vft-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-vft-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">查询文件属性…</div>
        </div>`);
    setMetrics(0, 0, '查属性');
    const steps = [
        { hl: [5, 10], t: 'file_get_descriptor(fd) 取描述符，校验存在', el: null, s: '取描述符' },
        { hl: [13], t: 'desc->filesystem->stat 委托具体驱动', el: null, s: '委托驱动 stat' },
        { hl: [13], t: '驱动填入 filesize（文件大小）', el: 'fs-vft-size', val: 'filesize = 1024', s: '得到文件大小' },
        { hl: [13], t: '驱动填入 flags（如只读标志）', el: 'fs-vft-flags', val: 'flags = READ_ONLY', s: '✓ 属性已填好' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.el && $(s.el)) { $(s.el).textContent = s.val; $(s.el).style.color = 'var(--green)'; }
        if ($('fs-vft-pipe')) flyBall($('fs-vft-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('fs-vft-status')) $('fs-vft-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '查属性');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ fstat 把元信息填进 file_stat，让程序读前心里有数(大小/只读)。', 'success');
        if ($('fs-vft-status')) $('fs-vft-status').textContent = '✓ 属性查询完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-21 实现 FAT16 fstat（src/fs/fat/fat16.c）=====
Simulators.fat16Fstat = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 FAT16 fstat =====', 'info');
    explain('从 fat_item 的目录项里取出文件大小(filesize)与属性位，填进 file_stat。', 'info');
    explain('若目录项的 attribute 带只读位，就给 stat->flags 置上 READ_ONLY。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;align-items:center;justify-content:center;font-family:var(--mono);font-size:11px;margin-bottom:12px">
                <div id="fs-fft-item" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px">目录项<br>filesize / attribute</div>
                <span style="color:var(--text-dim)">→ 拷贝 →</span>
                <div id="fs-fft-stat" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px">file_stat<br><span id="fs-fft-detail" style="color:var(--text-dim)">size=? flags=?</span></div>
            </div>
            <div id="fs-fft-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="fs-fft-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">FAT16 取属性…</div>
        </div>`);
    setMetrics(0, 0, 'FAT16 stat');
    const steps = [
        { hl: [5, 9], t: '校验 desc_item->type == FILE，否则 -EINVARG', box: 'fs-fft-item', detail: 'size=? flags=?', s: '类型检查' },
        { hl: [12], t: '取出真实目录项 ritem = desc_item->item', box: 'fs-fft-item', detail: 'size=? flags=?', s: '取目录项' },
        { hl: [13, 14], t: 'stat->filesize = ritem->filesize；flags 清零', box: 'fs-fft-stat', detail: 'size=1024 flags=0', s: '填文件大小' },
        { hl: [16, 19], t: 'attribute 含只读位 → flags |= READ_ONLY', box: 'fs-fft-stat', detail: 'size=1024 flags=RO', s: '✓ 属性已填' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = i >= 2 ? 'var(--green)' : 'var(--blue)'; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if (s.detail && $('fs-fft-detail')) { $('fs-fft-detail').textContent = s.detail; if (i >= 2) $('fs-fft-detail').style.color = 'var(--green)'; }
        if ($('fs-fft-pipe')) flyBall($('fs-fft-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('fs-fft-status')) $('fs-fft-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'FAT16 stat');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ FAT16 fstat 从目录项取大小与只读位填入 file_stat，是 VFS fstat 的具体落地。', 'success');
        if ($('fs-fft-status')) $('fs-fft-status').textContent = '✓ FAT16 属性就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-22 实现 VFS fclose（src/fs/file.c）=====
Simulators.vfsFclose = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 VFS fclose =====', 'info');
    explain('统一关闭入口：委托驱动释放私有数据，成功后归还文件描述符槽位。', 'info');
    explain('不关闭就会泄漏描述符与堆内存，描述符表很快被占满。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;align-items:center;justify-content:center;font-family:var(--mono);font-size:11px;margin-bottom:12px">
                <div id="fs-vfc-fd" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--green);border-radius:6px;padding:10px">file_descriptors[0]<br>fd=1 占用</div>
                <span style="color:var(--text-dim)">→</span>
                <div id="fs-vfc-free" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px;opacity:.4">归还槽位<br>[0] 空</div>
            </div>
            <div id="fs-vfc-pipe" class="viz-stage" style="height:40px;margin-bottom:10px"></div>
            <div id="fs-vfc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">关闭文件…</div>
        </div>`);
    setMetrics(0, 0, '回收');
    const steps = [
        { hl: [5, 10], t: 'file_get_descriptor(fd) 取描述符，校验存在', box: 'fs-vfc-fd', s: '取描述符' },
        { hl: [13], t: 'desc->filesystem->close 委托驱动释放私有数据', box: 'fs-vfc-fd', s: '委托驱动 close' },
        { hl: [14, 17], t: '关闭成功 → file_free_descriptor 清空槽位', box: 'fs-vfc-free', s: '归还槽位' },
        { hl: [16], t: 'file_descriptors[index-1]=0，描述符可复用', box: 'fs-vfc-free', s: '✓ 资源已回收' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (i === 2 && $('fs-vfc-fd')) { $('fs-vfc-fd').style.opacity = '.4'; $('fs-vfc-fd').style.borderColor = 'var(--border)'; }
        if (i >= 2 && $('fs-vfc-free')) { $('fs-vfc-free').style.opacity = '1'; $('fs-vfc-free').style.borderColor = 'var(--green)'; }
        if ($('fs-vfc-pipe')) flyBall($('fs-vfc-pipe'), { dir: 'r2l', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--yellow)', dur: '0.7s' });
        if ($('fs-vfc-status')) $('fs-vfc-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '回收');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ fclose 委托驱动释放内存并归还槽位，避免文件描述符泄漏。', 'success');
        if ($('fs-vfc-status')) $('fs-vfc-status').textContent = '✓ 文件已关闭';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M5-23 实现 FAT16 fclose（src/fs/fat/fat16.c）=====
Simulators.fat16Fclose = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 实现 FAT16 fclose =====', 'info');
    explain('用 kfree 释放 fat_file_descriptor 及其引用的 fat_item，呼应模块四的堆管理。', 'info');
    explain('先释放 fat_item(及它的目录/目录项)，再释放描述符本身，顺序不能反。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">释放顺序：先内层 fat_item，再外层描述符</div>
            <div style="display:flex;flex-direction:column;gap:8px;font-family:var(--mono);font-size:11px">
                <div id="fs-ffc-item" style="background:rgba(0,0,0,.3);border:2px solid var(--green);border-radius:6px;padding:10px">① fat16_fat_item_free(desc->item)<br><span style="color:var(--text-dim)">释放 fat_item + 目录/目录项</span></div>
                <div id="fs-ffc-desc" style="background:rgba(0,0,0,.3);border:2px solid var(--green);border-radius:6px;padding:10px">② kfree(desc)<br><span style="color:var(--text-dim)">释放描述符本身</span></div>
            </div>
            <div id="fs-ffc-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-ffc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">FAT16 关闭中…</div>
        </div>`);
    setMetrics(0, 0, 'kfree');
    const steps = [
        { hl: [9, 10], t: 'fat16_close 把 private 强转成 fat_file_descriptor', box: null, s: '取 FAT 描述符' },
        { hl: [2, 4], t: 'fat16_fat_item_free：先释放内层 fat_item', box: 'fs-ffc-item', s: '①释放 fat_item' },
        { hl: [5], t: 'kfree(desc)：再释放外层描述符', box: 'fs-ffc-desc', s: '②释放描述符' },
        { hl: [11, 12], t: '返回 0，堆内存全部归还', box: null, s: '✓ 内存已释放' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (i === 1 && $('fs-ffc-item')) { $('fs-ffc-item').style.opacity = '.4'; $('fs-ffc-item').classList.add('node-flash'); State.setTimeout(() => { if ($('fs-ffc-item')) $('fs-ffc-item').classList.remove('node-flash'); }, spd(500)); }
        if (i === 2 && $('fs-ffc-desc')) { $('fs-ffc-desc').style.opacity = '.4'; $('fs-ffc-desc').classList.add('node-flash'); State.setTimeout(() => { if ($('fs-ffc-desc')) $('fs-ffc-desc').classList.remove('node-flash'); }, spd(500)); }
        if ($('fs-ffc-pipe')) flyBall($('fs-ffc-pipe'), { dir: 'r2l', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--yellow)', dur: '0.7s' });
        if ($('fs-ffc-status')) $('fs-ffc-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'kfree');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ FAT16 fclose 按「内层→外层」顺序 kfree，是打开文件资源的正确回收。', 'success');
        if ($('fs-ffc-status')) $('fs-ffc-status').textContent = '✓ FAT16 文件已关闭';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
