/**
 * 模块八 · 文件系统（VFS · FAT16）—— 主面板模拟器
 *
 * 知识点（与 data.js fs.topics 的 simulate 字段一一对应，共 8 个）：
 *   vfsLayer64 / pathParser64 / fat16Resolve / fat16Structures /
 *   fat16ClusterChain / fat16Resolver / vfsFopen64 / vfsFread64
 *
 * codeHL(n) 对齐 codes/code-8-fs.js 对应 code 字符串的「面板相对行号」(第 1 行=1)。
 * DOM id 统一加 fs 前缀避免冲突；所有 DOM 访问均做 if($('id')) 防御。
 */

// ===== M8-01 VFS 虚拟文件系统层（src/fs/file.c）=====
Simulators.vfsLayer64 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== VFS 虚拟文件系统层 =====', 'info');
    explain('VFS 维护 filesystems[](注册的驱动) 与 file_descriptors[](打开的文件)两张表。', 'info');
    explain('fs_static_load 把 fat16_init() 注册进表，fs_resolve 遍历找能识别该盘的驱动。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:10px;margin-bottom:12px">
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">filesystems[]</div>
                    <div id="fs-vl-fs0" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;text-align:center">[0] 空</div>
                </div>
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">file_descriptors[]</div>
                    <div id="fs-vl-fd0" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;text-align:center">[0] 空</div>
                </div>
            </div>
            <div id="fs-vl-resolve" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;font-family:var(--mono);font-size:12px;text-align:center">fs_resolve(disk) → ?</div>
            <div id="fs-vl-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-vl-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">VFS 中枢启动…</div>
        </div>`);
    setMetrics(0, 0, '多态分发');
    const steps = [
        { hl: [2, 3], t: '两张全局表：filesystems[] 与 file_descriptors[]', el: null, s: '建立两张表' },
        { hl: [14, 16], t: 'fs_static_load → fat16_init() 注册进 filesystems[0]', el: 'fs-vl-fs0', s: '注册 FAT16' },
        { hl: [20, 26], t: 'fs_resolve 遍历驱动，调每个 resolve 探测磁盘', el: null, rv: 'fs_resolve(disk) → 遍历中…', s: 'fs_resolve 遍历' },
        { hl: [26, 30], t: 'FAT16 的 resolve 返回 0 → 认领该盘', el: 'fs-vl-fd0', rv: 'fs_resolve(disk) → &fat16_fs ✓', s: '✓ 驱动认领磁盘' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.el && $(s.el)) { $(s.el).textContent = s.el === 'fs-vl-fs0' ? '[0] FAT16' : '[ ] 待 fopen 分配'; $(s.el).style.color = 'var(--green)'; $(s.el).style.borderColor = 'var(--green)'; }
        if (s.rv && $('fs-vl-resolve')) { $('fs-vl-resolve').textContent = s.rv; if (i === 3) $('fs-vl-resolve').style.color = 'var(--green)'; }
        if ($('fs-vl-pipe')) flyBall($('fs-vl-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--purple)', dur: '0.7s' });
        if ($('fs-vl-status')) $('fs-vl-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '多态分发');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ VFS 用统一函数指针屏蔽底层格式，「一个 fopen 调任意文件系统」成立。', 'success');
        if ($('fs-vl-status')) $('fs-vl-status').textContent = '✓ VFS 层就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M8-02 路径解析器（多分区）（src/fs/pparser.c）=====
Simulators.pathParser64 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 路径解析器（多分区）=====', 'info');
    explain('把 "@:/folder/file.txt" 拆成「驱动号 + 路径段链表」；@ 解析为主文件系统盘。', 'info');
    explain('pathparser_parse 先取驱动号，再循环切出每一段串成链表，是 fopen 第一步。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-family:var(--mono);font-size:13px;text-align:center;margin-bottom:12px">输入：<span style="color:var(--yellow)">"@:/folder/file.txt"</span></div>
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
        { hl: [4, 5], t: 'pathparser_path_valid_format：校验 "@:/" 格式', el: null, s: '校验路径格式' },
        { hl: [9, 14], t: '@ → disk_primary_fs_disk()->id，取主盘号', el: 'fs-pp-drive', val: 'drive_no = 主盘 id', s: '解析 @ 驱动号' },
        { hl: [35, 38], t: 'parse_path_part：切出第一段 "folder" 挂到根上', el: 'fs-pp-p1', s: '切出段 folder' },
        { hl: [40, 43], t: '循环切出 "file.txt"，串成链表，遇结尾停止', el: 'fs-pp-p2', s: '✓ 路径段链表成型' }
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
        explain('✓ 路径变成 驱动号 + 段链表，@ 让程序无需关心主盘到底是几号分区。', 'success');
        if ($('fs-pp-status')) $('fs-pp-status').textContent = '✓ 路径解析完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M8-03 FAT16 识别 fat16_resolve（src/fs/fat/fat16.c）=====
Simulators.fat16Resolve = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== FAT16 识别 fat16_resolve =====', 'info');
    explain('VFS 调它探测磁盘：用磁盘流读引导扇区到 fat_header，校验扩展头签名 0x29。', 'info');
    explain('签名通过且能读出根目录，就把 fat16_fs 挂到 disk->filesystem，认领成功。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">探测磁盘是否为 FAT16</div>
            <div id="fs-fr-box" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;line-height:1.9">
                <div id="fs-fr-f1">fat_private = ?</div>
                <div id="fs-fr-f2">header.signature = ?</div>
                <div id="fs-fr-f3">root_directory = ?</div>
                <div id="fs-fr-f4">disk->filesystem = ?</div>
            </div>
            <div id="fs-fr-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-fr-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">探测文件系统…</div>
        </div>`);
    setMetrics(0, 0, '识别 FAT16');
    const steps = [
        { hl: [5, 6], t: 'kzalloc fat_private 私有数据', fld: 'fs-fr-f1', val: 'fat_private = kzalloc()', s: '分配私有数据' },
        { hl: [12, 15], t: '用磁盘流读引导扇区到 fat_header', fld: null, s: '读引导扇区' },
        { hl: [18, 20], t: '校验扩展头 signature == 0x29', fld: 'fs-fr-f2', val: 'header.signature = 0x29 ✓', s: '校验签名' },
        { hl: [22, 25], t: 'fat16_get_root_directory 读根目录项', fld: 'fs-fr-f3', val: 'root_directory ✓', s: '读根目录' },
        { hl: [8, 9], t: '认领成功：disk->filesystem = &fat16_fs', fld: 'fs-fr-f4', val: 'disk->filesystem = &fat16_fs', s: '✓ FAT16 认领磁盘' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.fld && $(s.fld)) { $(s.fld).textContent = s.val; $(s.fld).style.color = 'var(--green)'; }
        if ($('fs-fr-pipe')) flyBall($('fs-fr-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 4 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('fs-fr-status')) $('fs-fr-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '识别 FAT16');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 签名 0x29 + 根目录可读 → 这是 FAT16 盘，VFS 据此把读写都转发给 fat16_*。', 'success');
        if ($('fs-fr-status')) $('fs-fr-status').textContent = '✓ FAT16 识别完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M8-04 FAT16 结构体建模（src/fs/fat/fat16.c）=====
Simulators.fat16Structures = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== FAT16 结构体建模 =====', 'info');
    explain('FAT16 用一组 __attribute__((packed)) 结构体精确匹配磁盘上的字节布局。', 'info');
    explain('核心：fat_header(BPB) / 32 字节目录项 / 统一 fat_item / 驱动私有 fat_private。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;flex-direction:column;gap:8px;font-family:var(--mono);font-size:11px">
                <div id="fs-fs-h" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px;opacity:.4">struct fat_header（BPB：扇区/簇/FAT 参数）</div>
                <div id="fs-fs-d" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px;opacity:.4">struct fat_directory_item（32B：名/簇/大小）</div>
                <div id="fs-fs-i" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px;opacity:.4">struct fat_item（文件 | 目录 联合体）</div>
                <div id="fs-fs-p" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px;opacity:.4">struct fat_private（头+根目录+三条流）</div>
            </div>
            <div id="fs-fs-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-fs-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">建模 FAT16 结构…</div>
        </div>`);
    setMetrics(0, 0, '数据建模');
    const steps = [
        { hl: [2, 13], t: 'fat_header(BPB)：bytes_per_sector / sectors_per_cluster / sectors_per_fat 等', box: 'fs-fs-h', s: '定义 BPB 头' },
        { hl: [18, 32], t: '32 字节目录项：filename/ext/attribute/簇号高低 16 位/filesize', box: 'fs-fs-d', s: '定义目录项' },
        { hl: [36, 42], t: 'fat_item：union 让一项既能当文件又能当目录，type 区分', box: 'fs-fs-i', s: '定义 fat_item' },
        { hl: [46, 53], t: 'fat_private：header + root_directory + 三条磁盘流', box: 'fs-fs-p', s: '✓ 私有数据成型' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.opacity = '1'; $(s.box).style.borderColor = 'var(--green)'; }
        if ($('fs-fs-pipe')) flyBall($('fs-fs-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--purple)', dur: '0.7s' });
        if ($('fs-fs-status')) $('fs-fs-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '数据建模');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ packed 结构体让 C 能把磁盘字节直接当成结构体读，是 FAT16 解析的基石。', 'success');
        if ($('fs-fs-status')) $('fs-fs-status').textContent = '✓ 结构建模完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M8-05 FAT 簇链跟随（src/fs/fat/fat16.c）=====
Simulators.fat16ClusterChain = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== FAT 簇链跟随 =====', 'info');
    explain('文件的簇分散在磁盘各处，FAT 表把它们串成链：每项存「下一个簇号」。', 'info');
    explain('fat16_get_cluster_for_offset 按偏移算要跳几个簇，沿 FAT 链逐项跟随。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">读偏移 → 起始簇=2，沿 FAT 链跳转</div>
            <div style="display:flex;gap:6px;margin-bottom:14px;font-family:var(--mono);font-size:12px">
                <div id="fs-cc-c2" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 0">簇2<br><span style="color:var(--text-dim)">→4</span></div>
                <div id="fs-cc-c4" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 0">簇4<br><span style="color:var(--text-dim)">→5</span></div>
                <div id="fs-cc-c5" style="flex:1;text-align:center;background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px 0">簇5<br><span style="color:var(--text-dim)">0xFFF8</span></div>
            </div>
            <div id="fs-cc-chain" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;font-family:var(--mono);font-size:13px;text-align:center;color:var(--green)">链：?</div>
            <div id="fs-cc-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-cc-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">跟随簇链…</div>
        </div>`);
    setMetrics(0, 0, 'O(簇数)');
    const steps = [
        { hl: [2, 5], t: 'fat16_get_fat_entry：从 fat_read_stream 读某簇的 FAT 表项', box: null, chain: '链：从起始簇 2 出发', s: '准备读 FAT 表' },
        { hl: [26, 27], t: 'clusters_ahead = offset / 簇字节数，算要跳几簇', box: 'fs-cc-c2', chain: '链：簇2 (clusters_ahead=2)', s: '算跳跃簇数' },
        { hl: [29], t: 'FAT[2]=4 → 跳到簇4', box: 'fs-cc-c4', chain: '链：2 → 4', s: '簇2 → 簇4' },
        { hl: [30, 31], t: 'FAT[4]=5 → 跳到簇5；检查 >=0xFFF8 链尾', box: 'fs-cc-c5', chain: '链：2 → 4 → 5', s: '簇4 → 簇5' },
        { hl: [35], t: '到达目标簇 cluster_to_use=5，返回它', box: 'fs-cc-c5', chain: '链：2 → 4 → 5 ✓', s: '✓ 定位到目标簇' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = i === 4 ? 'var(--green)' : 'var(--blue)'; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if (s.chain && $('fs-cc-chain')) $('fs-cc-chain').textContent = s.chain;
        if ($('fs-cc-pipe')) flyBall($('fs-cc-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 4 ? 'var(--green)' : 'var(--purple)', dur: '0.7s' });
        if ($('fs-cc-status')) $('fs-cc-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(簇数)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 沿 FAT 链逐簇跟随、遇 >=0xFFF8 停止，把分散的簇还原成连续文件。', 'success');
        if ($('fs-cc-status')) $('fs-cc-status').textContent = '✓ 簇链跟随完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M8-06 按路径定位 fat_item（src/fs/fat/fat16.c）=====
Simulators.fat16Resolver = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 按路径定位 fat_item =====', 'info');
    explain('fopen 拿到路径段链表后，要沿链逐级在目录里找对应项，定位到目标文件/目录。', 'info');
    explain('fat16_get_directory_entry 先在根目录找首段，是目录则进入下一级继续找。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">路径 @:/folder/file.txt 逐级定位</div>
            <div style="display:flex;align-items:center;gap:8px;justify-content:center;font-family:var(--mono);font-size:12px;margin-bottom:12px">
                <div id="fs-rs-root" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px">根目录</div>
                <span style="color:var(--text-dim)">→</span>
                <div id="fs-rs-folder" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px;opacity:.4">folder/</div>
                <span style="color:var(--text-dim)">→</span>
                <div id="fs-rs-file" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px;opacity:.4">file.txt</div>
            </div>
            <div id="fs-rs-cur" style="background:rgba(0,0,0,.3);border-radius:6px;padding:10px;font-family:var(--mono);font-size:12px;text-align:center">current_item = ?</div>
            <div id="fs-rs-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-rs-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">逐级定位…</div>
        </div>`);
    setMetrics(0, 0, 'O(路径深度)');
    const steps = [
        { hl: [26, 28], t: 'fat16_find_item_in_directory 在根目录找首段 "folder"', box: 'fs-rs-folder', cur: 'current_item = folder/ (目录)', s: '根目录找 folder' },
        { hl: [32, 36], t: 'folder 是目录(FAT_ITEM_TYPE_DIRECTORY)，可进入下一级', box: 'fs-rs-folder', cur: 'current_item = folder/ → 进入', s: '确认是目录' },
        { hl: [38, 42], t: '进入 folder，找下一段 "file.txt"', box: 'fs-rs-file', cur: 'current_item = file.txt', s: '子目录找 file' },
        { hl: [7, 12], t: 'find_item_in_directory 拼 8.3 全名 istrncmp 匹配', box: 'fs-rs-file', cur: 'current_item = file.txt ✓', s: '✓ 定位到目标项' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.opacity = '1'; $(s.box).style.borderColor = i === 3 ? 'var(--green)' : 'var(--blue)'; }
        if (s.cur && $('fs-rs-cur')) { $('fs-rs-cur').textContent = s.cur; if (i === 3) $('fs-rs-cur').style.color = 'var(--green)'; }
        if ($('fs-rs-pipe')) flyBall($('fs-rs-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('fs-rs-status')) $('fs-rs-status').textContent = s.s;
        setMetrics(i + 1, i + 1, 'O(路径深度)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 沿 path_part 链逐级进目录，最终拿到目标 fat_item，这是 fopen 的查找内核。', 'success');
        if ($('fs-rs-status')) $('fs-rs-status').textContent = '✓ 路径定位完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M8-07 VFS fopen 打开文件（src/fs/file.c）=====
Simulators.vfsFopen64 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== VFS fopen 打开文件 =====', 'info');
    explain('fopen 是打开文件统一入口：解析路径→取盘→校验模式→调驱动 open→分配句柄。', 'info');
    explain('file_new_descriptor 分配从 1 起的整数句柄，返回给用户。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">fopen("@:/file.txt", "r")</div>
            <div id="fs-fo-box" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;line-height:1.9">
                <div id="fs-fo-s1">① 解析路径 = ?</div>
                <div id="fs-fo-s2">② 取磁盘 = ?</div>
                <div id="fs-fo-s3">③ 解析模式 = ?</div>
                <div id="fs-fo-s4">④ 驱动 open = ?</div>
                <div id="fs-fo-s5">⑤ 分配句柄 = ?</div>
            </div>
            <div id="fs-fo-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-fo-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">打开文件…</div>
        </div>`);
    setMetrics(0, 0, '打开文件');
    const steps = [
        { hl: [10, 13], t: 'pathparser_parse 拆路径，校验不能只有根', el: 'fs-fo-s1', val: '① 解析路径 → 驱动号+段链', s: '解析路径' },
        { hl: [15, 18], t: 'disk_get 取盘并确认它有 filesystem', el: 'fs-fo-s2', val: '② 取磁盘 → disk(FAT16)', s: '取磁盘' },
        { hl: [20, 22], t: 'file_get_mode_by_string 解析 "r" 模式', el: 'fs-fo-s3', val: '③ 解析模式 → FILE_MODE_READ', s: '解析模式' },
        { hl: [24, 26], t: '调 disk->filesystem->open(即 fat16_open)', el: 'fs-fo-s4', val: '④ 驱动 open → 私有数据', s: '调驱动 open' },
        { hl: [30, 36], t: 'file_new_descriptor 分配句柄(从 1 起)返回', el: 'fs-fo-s5', val: '⑤ 分配句柄 → fd = 1', s: '✓ 返回文件句柄' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.el && $(s.el)) { $(s.el).textContent = s.val; $(s.el).style.color = i === 4 ? 'var(--green)' : 'var(--blue)'; }
        if ($('fs-fo-pipe')) flyBall($('fs-fo-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 4 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('fs-fo-status')) $('fs-fo-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '打开文件');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ fopen 把「路径字符串」变成「整数句柄」，后续 fread/fseek/fclose 都用它。', 'success');
        if ($('fs-fo-status')) $('fs-fo-status').textContent = '✓ 文件打开完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M8-08 VFS fread 读文件（src/fs/file.c）=====
Simulators.vfsFread64 = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== VFS fread 读文件 =====', 'info');
    explain('fread 是读文件统一入口：由 fd 找描述符与驱动，委托其 read 把数据读入缓冲。', 'info');
    explain('FAT16 的 read 会沿簇链用 disk_stream 把 size×nmemb 字节拼成连续文件流。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">fread(ptr, size, nmemb, fd=1)</div>
            <div style="display:flex;flex-direction:column;gap:8px;font-family:var(--mono);font-size:12px">
                <div id="fs-fd-app" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px;text-align:center">应用：fread(ptr, size, nmemb, fd)</div>
                <div style="text-align:center;color:var(--text-dim)">▼ 由 fd 找驱动 ▼</div>
                <div id="fs-fd-vfs" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px;text-align:center">VFS：desc->filesystem->read(...)</div>
                <div style="text-align:center;color:var(--text-dim)">▼ 函数指针分发 ▼</div>
                <div id="fs-fd-fat" style="background:rgba(0,0,0,.3);border:2px solid var(--border);border-radius:6px;padding:10px;text-align:center">FAT16：fat16_read 沿簇链读</div>
            </div>
            <div id="fs-fd-pipe" class="viz-stage" style="height:40px;margin:12px 0"></div>
            <div id="fs-fd-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">读取文件…</div>
        </div>`);
    setMetrics(0, 0, '委托分发');
    const steps = [
        { hl: [2], t: '应用调用统一的 fread(ptr, size, nmemb, fd)', box: 'fs-fd-app', s: 'fread 统一入口' },
        { hl: [5, 7], t: '参数校验：size/nmemb 非零、fd>=1', box: 'fs-fd-app', s: '参数校验' },
        { hl: [9, 11], t: 'file_get_descriptor(fd) 找到描述符', box: 'fs-fd-vfs', s: '由 fd 找描述符' },
        { hl: [13, 16], t: 'desc->filesystem->read 转发给 fat16_read', box: 'fs-fd-fat', s: '✓ 调到 FAT16 读' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if (s.box && $(s.box)) { $(s.box).style.borderColor = i === 3 ? 'var(--green)' : 'var(--blue)'; $(s.box).classList.add('node-flash'); State.setTimeout(() => { if ($(s.box)) $(s.box).classList.remove('node-flash'); }, spd(500)); }
        if ($('fs-fd-pipe')) flyBall($('fs-fd-pipe'), { dir: 'l2r', label: String(i + 1), color: i === 3 ? 'var(--green)' : 'var(--blue)', dur: '0.7s' });
        if ($('fs-fd-status')) $('fs-fd-status').textContent = s.s;
        setMetrics(i + 1, i + 1, '委托分发');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ fread 不关心是哪种文件系统，照函数指针把读请求转给该盘的驱动即可。', 'success');
        if ($('fs-fd-status')) $('fs-fd-status').textContent = '✓ 文件读取完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
