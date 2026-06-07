/**
 * 知识图谱页面 - 6 个页签内容（覆盖 PeachOS 32 位内核全 12 模块）
 *
 * tab：story 故事串讲 / overview 整体架构 / journey 学习路线 /
 *      layers 对照表 / decision 选型决策 / practice 实战清单
 *
 * 主题：手搓 32 位 x86 操作系统内核（NASM + C），主线为
 *      boot 引导 → 保护模式 → 屏幕 → 内存分页 → 文件系统 →
 *      任务/进程 → 系统调用 → 键盘 → ELF 加载 → 标准库 → 多任务。
 *
 * 维护铁律（check.py 第 4 项强校验）：
 *   story / overview / journey 三个页签里所有
 *   <span class="tech">X</span>、class="arch-node">X<、class="seq-tag">X<
 *   的 X，都必须在 glossary 里有一个同名 key（'X': { name: ... }），
 *   逐字一致（空格、大小写、标点都算），否则点击只会显示「暂无说明」。
 */

const KnowledgeMap = {};

// ==================== 0. 故事串讲 ====================
// 贯穿比喻：把内核从上电到跑用户程序，想象成「在一片荒地上从零建起一座城市」。
KnowledgeMap.story = function() {
    return `
        <div class="story-wrap">
            <div class="story-intro">
                <h2>🏙️ 比喻：把内核想象成「一座刚通电、白手起家建起来的城市」</h2>
                <p>裸机像一片刚拉好电网的荒地，CPU 是唯一醒着的工人。从第一声「通电」开始，我们要立规矩、修马路、盖政府、建档案馆、招市民，最后让千家万户同时点亮灯火。下面用这座城市把 PeachOS 内核的 12 个模块串成一条主线。</p>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第1章</span>🔌 通电点名：BIOS 把第一块砖交给我们</h3>
                <p class="story-text">
                    电网一通，固化在主板 ROM 里的<span class="tech">BIOS</span>先自检，然后去磁盘第一个 512 字节的<span class="tech">引导扇区</span>拿「开工图纸」，把它搬到物理地址<span class="tech">0x7C00</span>。
                    BIOS 只认一个暗号：扇区最后两字节必须是<span class="tech">0xAA55</span>，对上了才肯把控制权交出来。此刻 CPU 还处在 16 位的<span class="tech">实模式</span>，像个只会用老规矩办事的临时工头。
                </p>
                <div class="story-quote">📚 涉及模块：模块一 · 引导与实模式</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第2章</span>🗺️ 老城区的地址规矩：实模式分段</h3>
                <p class="story-text">
                    这座城市最早的门牌号很土：要找一个地方，得报「街区 + 门牌」两个数，靠<span class="tech">分段寻址</span>（段值×16 再加偏移）算出真实位置。
                    干活时 CPU 把街区号存在<span class="tech">段寄存器</span>里，代码段、数据段、栈段各管一摊。要叫某个工种来帮忙，就翻内存最底部那张电话簿<span class="tech">IVT</span>，按编号拨号——这就是实模式的中断。
                </p>
                <div class="story-quote">📚 涉及模块：模块一 · 实模式分段与中断向量表</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第3章</span>🏛️ 升级为现代都市：切进保护模式</h3>
                <p class="story-text">
                    老规矩寻址范围太小、谁都能乱闯。于是我们颁布一部「城市宪法」<span class="tech">GDT</span>，重新登记每块地的范围和权限，再扳动<span class="tech">CR0</span>的开关把城市切进 32 位<span class="tech">保护模式</span>，从此能管 4GB 土地。
                    还得先打通一条历史上被焊死的地址线<span class="tech">A20</span>，否则高位地址会诡异地绕回低处。现在城市有了阶级：政府办公在最高权限的<span class="tech">Ring0</span>，普通市民只能待在受限的<span class="tech">Ring3</span>。
                </p>
                <div class="story-quote">📚 涉及模块：模块二 · 保护模式与 C 环境</div>
            </div>

            <div class="story-chapter warn">
                <h3><span class="ch-num">第4章</span>📞 城市总机：重建中断系统</h3>
                <p class="story-text">
                    现代都市的电话簿换成了更正规的<span class="tech">IDT</span>，每个分机 8 字节，记着该找谁、什么权限能拨。
                    各种硬件求助信号<span class="tech">IRQ</span>先汇总到一台叫<span class="tech">PIC</span>的总机，再转给 CPU。CPU 想跟外设说话，要走专门的<span class="tech">IO端口</span>，用 in 读、out 写，像对着特定窗口递条子。
                </p>
                <div class="story-quote">📚 涉及模块：模块三 · 中断描述符表与 PIC</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第5章</span>📺 城市大屏：把字打到屏幕上</h3>
                <p class="story-text">
                    城市中心立了块公告大屏，它的内容直接映射到一段特殊内存<span class="tech">显存</span>（起始 0xB8000）。
                    在<span class="tech">VGA文本模式</span>下，每个字符占两字节：一字节存字符、一字节存颜色。内核只要往对应偏移写「(颜色<<8)|字符」，大屏上立刻就出现一行字——内核终于会「说话」了。
                </p>
                <div class="story-quote">📚 涉及模块：模块三 · 文本模式与写屏幕</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第6章</span>🏗️ 土地管理局：内存分页</h3>
                <p class="story-text">
                    城市要发展，土地必须统一规划。我们引入<span class="tech">分页</span>：把 4GB 地址切成 4KB 一块的小地块，用一张<span class="tech">页目录</span>指向若干<span class="tech">页表</span>，再由页表把每个<span class="tech">虚拟地址</span>翻译成真实物理地块。
                    规划图的总入口地址写进<span class="tech">CR3</span>，CPU 据此查表。要临时分配建材，就向<span class="tech">内核堆</span>申请，堆用一张<span class="tech">位图</span>记录哪块用了、哪块空着。
                </p>
                <div class="story-quote">📚 涉及模块：模块四 · 内存管理（堆与分页）</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第7章</span>🗄️ 市档案馆：磁盘与文件系统</h3>
                <p class="story-text">
                    城市需要长期保存资料。最底层是硬盘，CPU 用<span class="tech">ATA</span>控制器、按线性编号<span class="tech">LBA</span>一次读一个<span class="tech">扇区</span>（512 字节）。
                    为了存大文件，若干扇区打包成<span class="tech">簇</span>，再用<span class="tech">FAT16</span>这张「簇接龙表」把分散的簇串成完整文件。我们再盖一层<span class="tech">VFS</span>统一门面，对外只暴露 fopen/fread；中间靠<span class="tech">磁盘流</span>屏蔽扇区边界、靠<span class="tech">路径解析器</span>把「0:/bin/sh」拆开逐级查找；每个打开的文件发一个<span class="tech">文件描述符</span>当取件号。
                </p>
                <div class="story-quote">📚 涉及模块：模块五 · 磁盘与文件系统</div>
            </div>

            <div class="story-chapter warn">
                <h3><span class="ch-num">第8章</span>👷 招募市民：任务与进程</h3>
                <p class="story-text">
                    光有政府还不够，城市要招人干活。一个被加载进来的程序就是一个<span class="tech">进程</span>（资源容器），它内部真正在跑的执行流叫<span class="tech">任务</span>，任务保存着一整套寄存器现场和自己的页目录。
                    当 CPU 要从政府降到市民身份去办事，靠一段叫<span class="tech">TSS</span>的「值班记录」找到内核专用的栈。在多个任务之间来回倒班、保存现场再恢复现场，就是<span class="tech">上下文切换</span>。
                </p>
                <div class="story-quote">📚 涉及模块：模块六 · 任务与进程</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第9章</span>🪟 政务服务窗口：系统调用</h3>
                <p class="story-text">
                    Ring3 的市民没权限直接动硬件，想打印、想要内存，只能去政务大厅排队。这个统一窗口就是<span class="tech">软中断</span><span class="tech">int 0x80</span>：市民把要办的业务编号放进 eax、参数压栈，一声 int 就「陷入」内核。
                    内核按编号查一张函数表，办完把结果塞回 eax 递出来——这一整套受控的「市民求内核办事」机制，就是<span class="tech">系统调用</span>。
                </p>
                <div class="story-quote">📚 涉及模块：模块七 · 系统调用与用户态</div>
            </div>

            <div class="story-chapter danger">
                <h3><span class="ch-num">第10章</span>👁️ 城市的耳朵：键盘输入</h3>
                <p class="story-text">
                    市民得能向城市表达诉求。敲一下键盘，<span class="tech">PS2控制器</span>就在端口 0x60 放下一个<span class="tech">扫描码</span>，并拉响中断<span class="tech">IRQ1</span>。
                    内核在中断里把扫描码查表翻成 ASCII，丢进当前进程的<span class="tech">环形缓冲</span>排队。用户程序调 getkey 时，再从缓冲里弹出最早那个字符——输入链路就此打通。
                </p>
                <div class="story-quote">📚 涉及模块：模块八 · 键盘驱动</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第11章</span>📋 入籍审核：ELF 加载器</h3>
                <p class="story-text">
                    外来程序想成为市民，得交一份标准履历表<span class="tech">ELF</span>。内核先验魔数，再读<span class="tech">程序头表</span>，照着上面写的「哪段装到哪个虚拟地址」把代码、数据映射进进程的地址空间，最后把任务的<span class="tech">入口地址</span>设成表里的 e_entry。
                    这份履历表的内存布局，正是程序编译时由一份<span class="tech">链接脚本</span>精确排版决定的。
                </p>
                <div class="story-quote">📚 涉及模块：模块九 · ELF 加载器</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第12章</span>🛎️ 服务大厅与万家灯火：标准库、Shell 与多任务</h3>
                <p class="story-text">
                    为了让市民办事不必每次都背业务编号，我们配套一套<span class="tech">标准库</span>，把系统调用包装成 print、<span class="tech">malloc</span>、<span class="tech">printf</span>这些顺手的函数。再写一个常驻的门面程序<span class="tech">Shell</span>：显示提示符、读一行命令、加载并运行对应程序。
                    最后让<span class="tech">时钟中断</span>定期触发<span class="tech">调度</span>，在多个任务的现场之间快速<span class="tech">上下文切换</span>，于是一座城市里千家万户的程序看起来在同时运行——<span class="tech">多任务</span>内核大功告成。
                </p>
                <div class="story-quote">📚 涉及模块：模块十/十一 · 用户程序、stdlib 与多任务</div>
            </div>

            <div class="story-summary">
                <h3>🎯 三条贯穿全课的主线</h3>
                <p>① <b>权限层层收紧</b>：从实模式无保护，到保护模式 Ring0/Ring3 隔离，再到分页给每个进程独立地址空间，「安全」是内核演进的主旋律。<br>
                   ② <b>抽象层层叠高</b>：扇区→簇→FAT16→VFS→fopen，硬件细节被一层层包起来，上层只面对干净接口。<br>
                   ③ <b>一切以中断为枢纽</b>：硬件 IRQ、系统调用 int 0x80、时钟驱动的多任务调度，本质都是「中断 + 保存/恢复现场」。</p>
            </div>
        </div>
    `;
};

// ==================== 1. 整体架构 ====================
// 六层分层架构：从底层引导，到顶层用户程序。节点用 arch-node 标记，须进 glossary。
KnowledgeMap.overview = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:14px;color:var(--text-dim);font-size:13px">
                整个 32 位内核可分六层：最底是<b>引导层</b>，往上依次是<b>CPU 模式与中断</b>、<b>内存管理</b>、<b>文件系统</b>、<b>任务与进程</b>，顶层是<b>用户程序</b>。点击节点查看说明。
            </p>
            <div class="arch-map">
                <div class="arch-tier" style="border-left-color:var(--pink)">
                    <div class="arch-tier-title"><span>第 6 层 · 用户程序</span><span style="font-size:11px;color:var(--text-dim)">Ring3 跑的市民程序</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">Shell</div>
                        <div class="arch-node">标准库</div>
                        <div class="arch-node">ELF</div>
                        <div class="arch-node">用户态</div>
                        <div class="arch-node">多任务</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--purple)">
                    <div class="arch-tier-title"><span>第 5 层 · 任务与进程</span><span style="font-size:11px;color:var(--text-dim)">把程序变成可调度的执行流</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">进程</div>
                        <div class="arch-node">任务</div>
                        <div class="arch-node">TSS</div>
                        <div class="arch-node">上下文切换</div>
                        <div class="arch-node">系统调用</div>
                        <div class="arch-node">调度</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--green)">
                    <div class="arch-tier-title"><span>第 4 层 · 文件系统</span><span style="font-size:11px;color:var(--text-dim)">在扇区之上组织文件</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">VFS</div>
                        <div class="arch-node">FAT16</div>
                        <div class="arch-node">路径解析器</div>
                        <div class="arch-node">磁盘流</div>
                        <div class="arch-node">文件描述符</div>
                        <div class="arch-node">ATA</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--blue)">
                    <div class="arch-tier-title"><span>第 3 层 · 内存管理</span><span style="font-size:11px;color:var(--text-dim)">虚拟内存与动态分配</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">分页</div>
                        <div class="arch-node">页目录</div>
                        <div class="arch-node">页表</div>
                        <div class="arch-node">虚拟地址</div>
                        <div class="arch-node">内核堆</div>
                        <div class="arch-node">位图</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--yellow)">
                    <div class="arch-tier-title"><span>第 2 层 · CPU 模式与中断</span><span style="font-size:11px;color:var(--text-dim)">保护模式与中断分发</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">保护模式</div>
                        <div class="arch-node">GDT</div>
                        <div class="arch-node">IDT</div>
                        <div class="arch-node">PIC</div>
                        <div class="arch-node">显存</div>
                        <div class="arch-node">IO端口</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--red)">
                    <div class="arch-tier-title"><span>第 1 层 · 引导层</span><span style="font-size:11px;color:var(--text-dim)">从上电到把内核搬进内存</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">BIOS</div>
                        <div class="arch-node">引导扇区</div>
                        <div class="arch-node">实模式</div>
                        <div class="arch-node">A20</div>
                        <div class="arch-node">IVT</div>
                    </div>
                </div>
            </div>
        </div>
    `;
};

// ==================== 2. 学习路线（时序） ====================
// 按学习顺序排的时序步骤。步骤里关键词用 seq-tag 标记，须进 glossary。
KnowledgeMap.journey = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:12px;color:var(--text-dim);font-size:13px">推荐学习顺序：严格沿主线，从裸机一路盖到多任务，每一步都依赖前一步。</p>
            <div class="seq-diagram">
                <div class="seq-actors">
                    <div class="seq-actor">引导</div>
                    <div class="seq-actor">模式/中断</div>
                    <div class="seq-actor">内存</div>
                    <div class="seq-actor">文件</div>
                    <div class="seq-actor">进程</div>
                    <div class="seq-actor">用户态</div>
                </div>
                <div class="seq-step"><div class="seq-time">第1步</div><div class="seq-content">先吃透<span class="seq-tag">启动流程</span>：BIOS 把<span class="seq-tag">引导扇区</span>装到 0x7C00，写出第一个会打字的 512 字节扇区。</div></div>
                <div class="seq-step"><div class="seq-time">第2步</div><div class="seq-content">理解<span class="seq-tag">实模式</span>的<span class="seq-tag">分段寻址</span>与<span class="seq-tag">IVT</span>，看懂老规矩才知道为何要升级。</div></div>
                <div class="seq-step"><div class="seq-time">第3步</div><div class="seq-content">加载<span class="seq-tag">GDT</span>、打开<span class="seq-tag">A20</span>、置 CR0，切进<span class="seq-tag">保护模式</span>，再 call 进 C 世界。</div></div>
                <div class="seq-step"><div class="seq-time">第4步</div><div class="seq-content">建好<span class="seq-tag">IDT</span>与<span class="seq-tag">PIC</span>，让中断可用；顺手把字打到<span class="seq-tag">显存</span>上。</div></div>
                <div class="seq-step"><div class="seq-time">第5步</div><div class="seq-content">实现<span class="seq-tag">内核堆</span>与<span class="seq-tag">分页</span>，为每个程序准备独立的<span class="seq-tag">虚拟地址</span>空间。</div></div>
                <div class="seq-step"><div class="seq-time">第6步</div><div class="seq-content">沿<span class="seq-tag">ATA</span>→<span class="seq-tag">FAT16</span>→<span class="seq-tag">VFS</span>盖好文件系统，跑通 fopen/fread。</div></div>
                <div class="seq-step"><div class="seq-time">第7步</div><div class="seq-content">定义<span class="seq-tag">进程</span>与<span class="seq-tag">任务</span>，配好<span class="seq-tag">TSS</span>，用 iret 第一次降到<span class="seq-tag">用户态</span>。</div></div>
                <div class="seq-step"><div class="seq-time">第8步</div><div class="seq-content">开通<span class="seq-tag">int 0x80</span><span class="seq-tag">系统调用</span>与<span class="seq-tag">键盘</span>输入，让用户程序能打印、能读键。</div></div>
                <div class="seq-step"><div class="seq-time">第9步</div><div class="seq-content">写<span class="seq-tag">ELF</span>加载器与<span class="seq-tag">标准库</span>，做出<span class="seq-tag">Shell</span>，最后靠<span class="seq-tag">调度</span>实现<span class="seq-tag">多任务</span>。</div></div>
            </div>
        </div>
    `;
};

// ==================== 3. 对照表 ====================
// 多张对照表帮助厘清易混概念。表格用 kg-table（与参考实现一致）。
KnowledgeMap.layers = function() {
    return `
        <div class="map-section active">
            <h3 style="color:var(--blue);font-size:14px;margin:6px 0 10px">🔀 实模式 vs 保护模式</h3>
            <table class="kg-table">
                <tr><th>维度</th><th>实模式（Real Mode）</th><th>保护模式（Protected Mode）</th></tr>
                <tr><td>位宽</td><td class="neutral">16 位</td><td class="good">32 位</td></tr>
                <tr><td>可寻址内存</td><td class="bad">1 MB</td><td class="good">4 GB</td></tr>
                <tr><td>寻址方式</td><td>段×16 + 偏移</td><td>段选择子查 GDT 得基址 + 偏移</td></tr>
                <tr><td>内存保护</td><td class="bad">无，谁都能乱写</td><td class="good">有，越权触发异常</td></tr>
                <tr><td>特权级</td><td class="bad">无区分</td><td class="good">Ring0~Ring3 四级</td></tr>
                <tr><td>中断表</td><td>IVT（每项 4 字节）</td><td>IDT（每项 8 字节）</td></tr>
                <tr><td>调用 BIOS</td><td class="good">可直接 int 调用</td><td class="bad">不可，需自写驱动</td></tr>
            </table>

            <h3 style="color:var(--purple);font-size:14px;margin:18px 0 10px">🧠 虚拟地址 vs 物理地址</h3>
            <table class="kg-table">
                <tr><th>维度</th><th>虚拟地址</th><th>物理地址</th></tr>
                <tr><td>谁看到</td><td>程序/进程看到的地址</td><td>内存条上真实的地址</td></tr>
                <tr><td>是否需翻译</td><td class="neutral">需经页目录+页表翻译</td><td class="good">CPU 最终送到地址总线的</td></tr>
                <tr><td>翻译依据</td><td colspan="2">CR3 指向页目录 → 页表项 → 物理页帧 + 页内偏移</td></tr>
                <tr><td>隔离性</td><td class="good">每个进程一套，互相看不见</td><td class="bad">全局唯一，共享</td></tr>
                <tr><td>粒度</td><td colspan="2">以 4KB 页为单位映射</td></tr>
                <tr><td>典型用途</td><td>进程隔离、按需映射、缺页处理</td><td>真正存放代码与数据</td></tr>
            </table>

            <h3 style="color:var(--green);font-size:14px;margin:18px 0 10px">⚙️ 进程 vs 任务 vs 线程</h3>
            <table class="kg-table">
                <tr><th>概念</th><th>本质</th><th>在 PeachOS 中</th><th>持有什么</th></tr>
                <tr><td>进程</td><td>资源容器</td><td>struct process</td><td>内存映像、栈、页目录、文件、关联任务</td></tr>
                <tr><td>任务</td><td>执行流（现场）</td><td>struct task</td><td>一套寄存器现场 + 指向所属进程</td></tr>
                <tr><td>线程</td><td>同进程内的多执行流</td><td class="neutral">本课未深入</td><td>共享进程地址空间，各有独立栈与现场</td></tr>
                <tr><td>关系</td><td colspan="3">PeachOS 里一个进程当前对应一个任务；多任务=在多个任务的现场间切换</td></tr>
            </table>

            <h3 style="color:var(--yellow);font-size:14px;margin:18px 0 10px">📞 IVT vs IDT（两代中断表）</h3>
            <table class="kg-table">
                <tr><th>维度</th><th>IVT（实模式）</th><th>IDT（保护模式）</th></tr>
                <tr><td>位置</td><td>物理地址 0 起的最低 1KB</td><td>任意，由 IDTR 指向</td></tr>
                <tr><td>每项大小</td><td>4 字节（段:偏移）</td><td>8 字节（偏移+选择子+属性）</td></tr>
                <tr><td>项数</td><td colspan="2">都是 256 项（0~255）</td></tr>
                <tr><td>权限控制</td><td class="bad">无</td><td class="good">门描述符带 DPL，可控 Ring3 能否触发</td></tr>
                <tr><td>加载指令</td><td class="neutral">开机已就位，无需加载</td><td>lidt 加载 IDTR</td></tr>
            </table>

            <h3 style="color:var(--pink);font-size:14px;margin:18px 0 10px">💾 扇区 vs 簇 vs 块（存储单位）</h3>
            <table class="kg-table">
                <tr><th>单位</th><th>大小</th><th>谁定义</th><th>作用</th></tr>
                <tr><td>扇区（Sector）</td><td>512 字节</td><td>磁盘硬件</td><td>磁盘最小读写单位，ATA/LBA 按它读</td></tr>
                <tr><td>簇（Cluster）</td><td>若干扇区</td><td>文件系统</td><td>FAT16 分配文件的最小单位，用簇链串接</td></tr>
                <tr><td>页（Page）</td><td>4096 字节</td><td>分页机制</td><td>虚拟内存映射与内核堆对齐的单位</td></tr>
            </table>
        </div>
    `;
};

// ==================== 4. 选型决策 ====================
// 多棵决策树，覆盖内核实现里典型的「该用哪种方案」抉择。
KnowledgeMap.decision = function() {
    return `
        <div class="map-section active">
            <h3 style="color:var(--blue);font-size:14px;margin:14px 0 8px">📞 中断分发：用 IVT 还是 IDT？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 当前 CPU 处于哪种模式？</div>
                <div class="tree-node a indent">还在 16 位实模式（引导早期）→ 用 IVT，int n 直接查最低 1KB</div>
                <div class="tree-node a indent">已切到 32 位保护模式 → 必须用 IDT，lidt 加载后才能响应中断</div>
                <div class="tree-node q indent">需要让用户态(Ring3)主动触发某中断吗？</div>
                <div class="tree-node a indent2">是（如 int 0x80）→ 把该门的 DPL 设为 3</div>
                <div class="tree-node a indent2">否（硬件中断/CPU 异常）→ DPL 保持 0，禁止用户触发</div>
            </div>

            <h3 style="color:var(--green);font-size:14px;margin:18px 0 8px">🧠 内存管理：靠分段还是分页？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 想达到什么目的？</div>
                <div class="tree-node a indent">仅需进入保护模式、划分代码/数据/特权段 → 用分段（GDT）即可</div>
                <div class="tree-node a indent">要让每个进程有独立地址空间、互不干扰 → 必须上分页</div>
                <div class="tree-node a indent">要按需映射、同一虚拟地址映到不同物理页 → 分页</div>
                <div class="tree-node a indent">PeachOS 的选择 → GDT 用「平坦段」(基址0、限长4GB)，隔离全交给分页</div>
            </div>

            <h3 style="color:var(--yellow);font-size:14px;margin:18px 0 8px">🔔 等待硬件：轮询还是中断？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 这次硬件交互的特点？</div>
                <div class="tree-node a indent">读盘这种「发命令后短暂等就绪」→ 轮询状态位(BSY/DRQ)简单直接</div>
                <div class="tree-node a indent">键盘这种「不知何时来、来了要立刻响应」→ 用中断(IRQ1)</div>
                <div class="tree-node a indent">想让 CPU 等待时还能干别的 → 中断 + 缓冲区</div>
                <div class="tree-node a indent">权衡 → 轮询浪费 CPU 但实现简单，中断高效但要管好现场与 EOI</div>
            </div>

            <h3 style="color:var(--purple);font-size:14px;margin:18px 0 8px">👤 跨地址空间传参：直接解引用还是先拷贝？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 内核拿到的是用户传来的指针吗？</div>
                <div class="tree-node a indent">是 → 该指针是用户虚拟地址，内核页表下可能指向别处，不能直接解引用</div>
                <div class="tree-node a indent2">正确做法 → 临时映射用户页或切页目录，把数据 copy 进内核再用</div>
                <div class="tree-node a indent">是内核自己的指针 → 可直接访问</div>
                <div class="tree-node a indent">教训 → 信任用户指针会导致内核读到错误内存甚至被攻击</div>
            </div>

            <h3 style="color:var(--pink);font-size:14px;margin:18px 0 8px">🔀 运行模型：单任务还是多任务？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 同时要跑几个程序？</div>
                <div class="tree-node a indent">只跑一个程序到结束 → 单任务，加载后 iret 进去即可</div>
                <div class="tree-node a indent">要多个程序看起来并发 → 多任务：每个任务存独立现场+页目录</div>
                <div class="tree-node a indent2">切换时机 → 时钟中断到来时触发调度，保存当前现场、恢复下一个</div>
                <div class="tree-node a indent2">隔离保障 → 每个进程独立页目录，切任务时一并切 CR3</div>
            </div>

            <h3 style="color:var(--blue);font-size:14px;margin:18px 0 8px">📦 可执行格式：纯二进制还是 ELF？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 程序的结构复杂吗？</div>
                <div class="tree-node a indent">最简单的扁平镜像、固定加载地址 → 纯二进制，整文件读进来跳进去</div>
                <div class="tree-node a indent">有多个段、各段有不同虚拟地址与权限 → 用 ELF，按程序头表分段映射</div>
                <div class="tree-node a indent">PeachOS 的做法 → process_load 先试 ELF，解析失败再退回当纯二进制</div>
            </div>
        </div>
    `;
};

// ==================== 5. 实战清单 ====================
// 实战卡片：调试、踩坑、工具链。容器用 checklist-grid / checklist-card。
KnowledgeMap.practice = function() {
    return `
        <div class="map-section active">
            <div class="checklist-grid">
                <div class="checklist-card">
                    <h3>🧱 引导与镜像制作</h3>
                    <ul>
                        <li>用 nasm -f bin 把 boot.asm 编成纯二进制，开头 ORG 0x7C00</li>
                        <li>用 times 510-($-$$) db 0 填满到 510 字节，再 dw 0xAA55 收尾</li>
                        <li>用 dd 把 boot.bin 写到镜像/U盘的物理扇区 0</li>
                        <li>上真机前确认开头是 jmp short start + nop，留好 FAT16 BPB 头</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🖥️ QEMU 调试三态</h3>
                    <ul>
                        <li>qemu-system-i386 -hda os.bin 直接当硬盘启动看效果</li>
                        <li>加 -S -s 让 QEMU 启动即暂停，等 gdb 连上（端口 1234）</li>
                        <li>-d int,cpu_reset 打印中断与复位日志，定位三重故障</li>
                        <li>-monitor stdio 进监视器，用 info registers / x 看寄存器和内存</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🐞 GDB 连接与单步</h3>
                    <ul>
                        <li>target remote localhost:1234 连上 QEMU 的 gdbstub</li>
                        <li>用 i686-elf 工具链产物保留调试符号，add-symbol-file 加载</li>
                        <li>实模式调试用 set architecture i8086；切保护模式后改回 i386</li>
                        <li>break kernel_main、layout asm，单步看段寄存器与栈变化</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>📐 对齐与链接脚本</h3>
                    <ul>
                        <li>linker.ld 里把汇编入口段放最前，保证跳进内核第一条就是它</li>
                        <li>各段按 ALIGN(4096) 对齐，配合分页按页映射</li>
                        <li>硬件结构体（GDT/IDT/目录项）用 __attribute__((packed)) 防填充</li>
                        <li>用户程序用独立 linker.ld 链接到约定虚拟基址</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🔍 分页与内存排查</h3>
                    <ul>
                        <li>开分页前先确认页目录/页表已建好，CR3 指向页目录物理地址</li>
                        <li>置 CR0 的 PG 位的那一刻起，所有地址都要能被翻译，否则立刻跑飞</li>
                        <li>给进程映射时，虚拟地址、物理地址、标志位三者都要对</li>
                        <li>内核堆按 4096 对齐分配，越界会踩到相邻块的占用表</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>💾 文件系统联调</h3>
                    <ul>
                        <li>制作 FAT16 镜像后，用 mount 挂载塞进测试程序再卸载</li>
                        <li>fopen 失败先查路径解析器：盘符、分隔符、大小写</li>
                        <li>fread 读错位多半是磁盘流的跨扇区偏移算错</li>
                        <li>8.3 文件名记得去掉填充空格、用点拼接扩展名再比较</li>
                    </ul>
                </div>
                <div class="checklist-card warn">
                    <h3>⚠️ 常见踩坑</h3>
                    <ul>
                        <li>忘了开 A20，地址在 1MB 处诡异回绕</li>
                        <li>切保护模式后没远跳刷新 CS，仍在执行 16 位译码</li>
                        <li>中断处理结束忘发 EOI，之后再也收不到该 IRQ</li>
                        <li>直接解引用用户态指针，内核读到错误数据或崩溃</li>
                        <li>结构体没 packed，字段偏移和硬件期望对不上</li>
                        <li>恢复寄存器现场时栈偏移算错，切回任务后跑飞</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>📋 端到端验收</h3>
                    <ul>
                        <li>启动后内核能在屏幕打印 banner，说明引导+显存通了</li>
                        <li>敲键盘有回显，说明 IDT+PIC+键盘+缓冲全链路通</li>
                        <li>shell 里能 ls / 运行一个用户程序，说明 FS+ELF+进程通</li>
                        <li>同时跑两个程序不互相干扰，说明分页隔离+多任务调度通</li>
                    </ul>
                </div>
            </div>
        </div>
    `;
};

// ==================== 关键词词典 ====================
// 覆盖 story / overview / journey 中所有 tech / arch-node / seq-tag 词。
// 每个 key 必须与 span 内文字逐字一致，check.py 第 4 项据此校验。
KnowledgeMap.glossary = {
    // —— 引导层 ——
    'BIOS': { name: 'BIOS（基本输入输出系统）', desc: '固化在主板 ROM 里的固件，开机最先运行，负责硬件自检并加载引导扇区。', detail: '它把磁盘第一个扇区读到 0x7C00、校验 0xAA55 后跳过去执行，是内核的「接生婆」。', usage: '上电启动、提供实模式 int 0x10/0x13 等服务' },
    '引导扇区': { name: '引导扇区（Boot Sector）', desc: '磁盘第一个 512 字节扇区，存放引导加载程序，BIOS 会把它整块搬进内存。', detail: '末尾两字节必须是 0xAA55 作为可引导标志，对应 boot.asm 结尾的 dw 0xAA55。', usage: '系统启动的第一段可执行代码' },
    '0x7C00': { name: '0x7C00（引导加载地址）', desc: 'BIOS 约定把引导扇区加载到的物理内存地址。', detail: 'boot.asm 用 ORG 0x7C00 告诉汇编器代码将从这里运行，否则标号地址会算错。', usage: '引导程序的内存定位基准' },
    '0xAA55': { name: '0xAA55（引导签名）', desc: '引导扇区最后两字节的魔数标志，BIOS 据此判断该扇区是否可引导。', detail: '因 x86 小端序，物理上是 55 AA；缺少它 BIOS 会拒绝引导。', usage: '标记一个扇区为合法引导扇区' },
    '实模式': { name: '实模式（Real Mode）', desc: 'x86 开机即处的 16 位模式，只能寻址 1MB、无内存保护、可直接调用 BIOS。', detail: '采用「段×16+偏移」寻址，是切换到保护模式前的初始状态。', usage: '引导早期、调用 BIOS 中断' },
    '分段寻址': { name: '分段寻址（实模式）', desc: '实模式下用「段寄存器值×16 + 偏移」算出 20 位物理地址。', detail: '例如 CS:IP、DS:SI、SS:SP 各自组合；这是实模式访问内存的唯一方式。', usage: '看懂 boot.asm 设置各段寄存器的代码' },
    '段寄存器': { name: '段寄存器（Segment Register）', desc: 'CS/DS/ES/SS/FS/GS，实模式存段基址、保护模式存段选择子。', detail: '代码段 CS、数据段 DS、栈段 SS 分工明确，切模式后含义从「基址」变为「选择子」。', usage: '内存分段访问的核心寄存器' },
    'IVT': { name: 'IVT（中断向量表）', desc: '实模式下位于物理地址 0 的最低 1KB，256 个 4 字节的「段:偏移」入口。', detail: 'int n 指令会跳到第 n 项指向的处理程序，是 int 0x10/0x13 能工作的原理。', usage: '实模式中断分发；保护模式被 IDT 取代' },
    'A20': { name: 'A20 地址线', desc: '第 21 根地址线，因 8086 兼容历史默认关闭，关闭时地址会在 1MB 处回绕。', detail: '通过键盘控制器或端口 0x92 的第 2 位将其打开，才能访问 1MB 以上内存。', usage: '进入保护模式前解锁高位地址' },

    // —— CPU 模式与中断 ——
    'GDT': { name: 'GDT（全局描述符表）', desc: '保护模式的「段登记册」，每个表项(段描述符)记录段基址、限长与权限。', detail: '段寄存器存的选择子就是 GDT 的索引；PeachOS 用平坦段并新增 Ring3 段与 TSS 段。', usage: '进入保护模式、划分特权级与段' },
    'CR0': { name: 'CR0（控制寄存器0）', desc: '控制 CPU 工作模式的寄存器，最低位 PE 开保护模式，PG 位开分页。', detail: '置 PE 位后需远跳刷新流水线才真正进入 32 位执行；置 PG 位前页表必须就绪。', usage: '切换保护模式、启用分页' },
    '保护模式': { name: '保护模式（Protected Mode）', desc: '32 位运行模式，支持 4GB 寻址、特权级与内存保护，是现代内核的运行模式。', detail: '靠 GDT 描述段、靠 Ring0~Ring3 隔离权限、可配合分页做虚拟内存。', usage: '32 位内核的基本运行环境' },
    'Ring0': { name: 'Ring0（内核态）', desc: '最高特权级，可执行特权指令、直接访问硬件，内核运行于此。', detail: '与 Ring3 配合实现权限隔离；用户经系统调用陷入后临时进入 Ring0。', usage: '内核代码、中断处理运行级别' },
    'Ring3': { name: 'Ring3（用户态）', desc: '最低特权级，不能执行特权指令、不能直接碰硬件，用户程序运行于此。', detail: '想用内核服务必须经 int 0x80 系统调用陷入；越权会触发保护异常。', usage: '用户进程运行级别' },
    'IDT': { name: 'IDT（中断描述符表）', desc: '保护模式的中断表，256 个 8 字节门描述符，含偏移、段选择子、类型与 DPL。', detail: '用 lidt 加载 IDTR；门的 DPL 决定 Ring3 能否触发（int 0x80 设为 3）。', usage: '保护模式中断/异常/系统调用分发' },
    'IRQ': { name: 'IRQ（硬件中断请求）', desc: '外部设备(时钟、键盘、磁盘等)向 CPU 发出的中断请求信号。', detail: '先经 PIC 汇集并重映射成中断号，再由 IDT 找到处理程序；处理完要发 EOI。', usage: '硬件异步通知 CPU' },
    'PIC': { name: 'PIC（可编程中断控制器）', desc: '8259 芯片，把多路硬件 IRQ 汇集并按优先级转交给 CPU。', detail: '主从两片级联，需向 0x20/0xA0 写 ICW 重映射避免与 CPU 异常号冲突。', usage: '管理硬件中断、重映射 IRQ' },
    'IO端口': { name: 'IO 端口（端口 I/O）', desc: 'x86 独立于内存的 I/O 地址空间，用 in/out 指令读写设备寄存器。', detail: 'PeachOS 用 io.asm 封装 insb/outb 供 C 调用，是 PIC、ATA、键盘等驱动的通信底座。', usage: '与硬件设备交换数据' },
    '显存': { name: '显存（Video Memory）', desc: 'VGA 文本模式下从 0xB8000 起的一段内存，写入即显示到屏幕。', detail: '每个字符占 2 字节(字符 + 颜色属性)，80×25；内核写它即可输出文字。', usage: '内核向屏幕打印字符' },
    'VGA文本模式': { name: 'VGA 文本模式', desc: '显卡的字符显示模式，屏幕分 80 列×25 行，每格由「字符+颜色」两字节描述。', detail: '内核往显存对应偏移写 (颜色<<8)|字符 即可显示；并维护行列光标。', usage: '内核早期的文本输出' },

    // —— 内存管理 ——
    '分页': { name: '分页（Paging）', desc: '把虚拟地址经页目录/页表映射到 4KB 物理页的机制，实现隔离与虚拟内存。', detail: '32 位虚拟地址拆成「页目录索引(10)+页表索引(10)+页内偏移(12)」两级查表。', usage: '进程地址空间隔离、按需映射' },
    '页目录': { name: '页目录（Page Directory）', desc: '分页的一级表，1024 项，每项指向一个页表。', detail: '其物理地址写入 CR3；进程切换时换页目录即换整个地址空间。', usage: '分页一级映射、进程地址空间根' },
    '页表': { name: '页表（Page Table）', desc: '分页的二级表，1024 项，每项指向一个 4KB 物理页帧并带权限标志。', detail: '页表项含物理页地址与存在/可写/用户位；paging_set 修改它即可改映射。', usage: '虚拟页到物理页的最终映射' },
    '虚拟地址': { name: '虚拟地址（Virtual Address）', desc: '程序看到的地址，需经页目录与页表翻译成物理地址才能访问内存。', detail: '每个进程一套映射，相同虚拟地址在不同进程可指向不同物理页，实现隔离。', usage: '进程内的统一编址' },
    'CR3': { name: 'CR3（页目录基址寄存器）', desc: '存放当前页目录的物理地址，CPU 据此开始两级查表翻译地址。', detail: '切换进程时写新的 CR3 即切换整个虚拟地址空间(paging_switch)。', usage: '启用分页、进程地址空间切换' },
    '内核堆': { name: '内核堆（Kernel Heap）', desc: '内核里一大块可动态切分的内存，提供 kmalloc/kfree 动态分配。', detail: '用一张占用表(位图/entry table)标记每个 4096 字节块是否被占用。', usage: '内核动态分配数据结构' },
    '位图': { name: '位图（Bitmap/占用表）', desc: '用每个表项标记一块内存是空闲还是占用的数据结构。', detail: 'heap.c 用 entry table 标 TAKEN/FREE/FIRST/HAS_N，malloc 找连续空闲块、free 清表归还。', usage: '内核堆的块占用管理' },

    // —— 文件系统 ——
    'ATA': { name: 'ATA（磁盘控制器）', desc: '硬盘接口标准，CPU 通过 0x1F0-0x1F7 端口向其发命令、读写扇区。', detail: '流程：选盘、发 LBA 与扇区数、发读命令、轮询 BSY/DRQ、insw 读 256 字×N。', usage: '内核读取磁盘扇区的物理层' },
    'LBA': { name: 'LBA（逻辑块寻址）', desc: '把磁盘扇区从 0 开始线性编号的寻址方式，取代老式 CHS。', detail: 'ata_lba_read 把 LBA 拆进端口寄存器即可定位扇区，比柱面/磁头/扇区直观。', usage: '按编号读取磁盘扇区' },
    '扇区': { name: '扇区（Sector）', desc: '磁盘最小的读写单位，通常 512 字节。', detail: '引导扇区、FAT 表、文件数据都以扇区为基本块；磁盘流在它之上提供字节级读取。', usage: '磁盘 I/O 的基本单位' },
    '簇': { name: '簇（Cluster）', desc: '文件系统分配空间的最小单位，由若干连续扇区组成。', detail: 'FAT16 用簇链(每个簇指向下一个簇)把分散的簇串成完整文件，0xFFFF 表示结束。', usage: 'FAT 文件系统的分配单位' },
    'FAT16': { name: 'FAT16（文件分配表文件系统）', desc: '用一张「簇→下一簇」链表组织文件的简单文件系统。', detail: 'PeachOS 实现 fat16_resolve 识别磁盘、解析目录项、沿簇链读文件，并注册进 VFS。', usage: 'PeachOS 的具体磁盘文件系统' },
    'VFS': { name: 'VFS（虚拟文件系统层）', desc: '统一的文件接口层，对外暴露 fopen/fread/fseek/fstat/fclose，下接多种文件系统。', detail: '维护 filesystems[] 与 file_descriptors[]，fs_resolve 挑出能识别该盘的驱动。', usage: '一套接口调用任意文件系统' },
    '磁盘流': { name: '磁盘流（Disk Stream）', desc: '建在块设备之上的字节级读取接口，屏蔽 512 字节扇区边界。', detail: '让上层能从任意字节偏移读任意长度，FAT 解析按字节读结构体全靠它。', usage: '按字节读取磁盘、跨扇区拼接' },
    '路径解析器': { name: '路径解析器（Path Parser）', desc: '把形如 "0:/bin/sh" 的路径拆成「驱动号 + 路径段链表」。', detail: 'pparser 解析出的路径段供 VFS/FAT16 逐级在目录中查找目标文件。', usage: 'fopen 定位文件的第一步' },
    '文件描述符': { name: '文件描述符（File Descriptor）', desc: '打开文件后内核返回的整数句柄，索引到一张描述符表。', detail: '后续 fread/fseek/fstat/fclose 都用它找到对应文件与驱动；关闭时归还槽位。', usage: '标识与操作已打开的文件' },

    // —— 任务与进程 ——
    '进程': { name: '进程（Process）', desc: '资源容器，持有程序的内存映像、栈、页目录、打开的文件与关联任务。', detail: 'struct process 由 process_load 创建并登记进 processes[] 表，是「可运行程序」的主体。', usage: '组织一个程序运行所需的全部资源' },
    '任务': { name: '任务（Task）', desc: '真正被调度执行的执行流，保存一整套寄存器现场与所属进程指针。', detail: 'struct task 含 registers 现场、独立页目录、前后指针构成链表；多任务=在多个任务现场间切换。', usage: '调度与上下文切换的单位' },
    'TSS': { name: 'TSS（任务状态段）', desc: '保存 Ring0 栈指针(ss0/esp0)的特殊段，特权级切换时 CPU 据此找内核栈。', detail: '用 ltr 加载；当用户态 int 进内核时，CPU 从 TSS 取内核栈，是 Ring3→Ring0 切换的硬件机制。', usage: '支撑特权级切换' },
    '上下文切换': { name: '上下文切换（Context Switch）', desc: '保存当前任务的寄存器现场、恢复下一个任务现场，从而切换执行流。', detail: '切任务时一并切 CR3(页目录)，确保各进程地址空间隔离；是多任务的核心动作。', usage: '多任务并发的底层机制' },

    // —— 系统调用与用户态 ——
    '软中断': { name: '软中断（Software Interrupt）', desc: '由 int 指令主动触发的中断，用作用户态陷入内核的受控入口。', detail: '与硬件 IRQ 相对；PeachOS 用 int 0x80 作为系统调用的软中断号。', usage: '用户态进入内核的通道' },
    'int 0x80': { name: 'int 0x80（系统调用中断）', desc: 'PeachOS 约定的系统调用入口中断号，用户态触发后陷入内核。', detail: '在 IDT 把 0x80 门 DPL 设为 3 允许 Ring3 调用；约定 eax 放命令号、参数压栈。', usage: '发起系统调用' },
    '系统调用': { name: '系统调用（System Call）', desc: '用户态请求内核代办特权操作(打印、申请内存、读键等)的受控机制。', detail: '用户把命令号放 eax、参数压栈、int 0x80 陷入；内核查函数表执行后用 eax 返回结果。', usage: '用户程序使用内核服务' },
    '用户态': { name: '用户态（Userland）', desc: '程序在 Ring3 受限运行的状态，不能直接访问硬件，需经系统调用进内核。', detail: '与内核态(Ring0)隔离，是 TSS、任务切换、系统调用存在的根本原因。', usage: '运行不可信用户程序' },

    // —— 键盘 ——
    'PS2控制器': { name: 'PS2 控制器', desc: '管理键盘的控制器，键盘按键经它在端口 0x60 产生数据并触发 IRQ1。', detail: '命令端口 0x64、数据端口 0x60；驱动初始化它并注册 IRQ1 处理程序。', usage: '键盘硬件接入' },
    '扫描码': { name: '扫描码（Scan Code）', desc: '键盘按下/抬起时产生的硬件编码，并非 ASCII，需查表转换。', detail: '驱动维护 scan_set 映射表把扫描码转成字符，并结合 Shift/Caps 决定大小写。', usage: '键盘输入的原始编码' },
    'IRQ1': { name: 'IRQ1（键盘中断）', desc: '键盘专用的硬件中断请求线，按键时由 PIC 转给 CPU。', detail: '内核在 IRQ1 处理里读 0x60 扫描码、转 ASCII、压入当前进程键盘缓冲。', usage: '触发键盘输入处理' },
    '环形缓冲': { name: '环形缓冲（Ring Buffer）', desc: '首尾相接的固定大小队列，键盘中断写入、用户读取各持一指针。', detail: '中断里 push 字符、getkey 时 pop 最早字符，避免快速输入丢键。', usage: '缓存键盘输入字符' },
    '键盘': { name: '键盘（Keyboard 子系统）', desc: 'PeachOS 仿 VFS 思路做的虚拟键盘层 + PS2 具体驱动 + 进程键盘缓冲。', detail: '从扫描码到 ASCII 再到环形缓冲，最后由 getkey 系统调用交给用户程序。', usage: '交互式输入的整条链路' },

    // —— ELF 加载 ——
    'ELF': { name: 'ELF（可执行与可链接格式）', desc: '标准可执行文件格式：ELF 头 + 程序头表 + 节区。', detail: '内核校验魔数 0x7F"ELF"、读 e_entry 入口、按程序头表把 PT_LOAD 段映射到虚拟地址。', usage: '加载结构化的用户程序' },
    '程序头表': { name: '程序头表（Program Header Table）', desc: 'ELF 中描述「哪些段要加载、装到哪个虚拟地址」的表。', detail: '加载器遍历它挑出 PT_LOAD 段、记录虚拟地址范围，决定进程内存布局并逐段映射。', usage: 'ELF 加载时的段映射依据' },
    '入口地址': { name: '入口地址（Entry Point）', desc: 'ELF 头里的 e_entry，程序开始执行的第一条指令的虚拟地址。', detail: '加载完成后内核把任务的 eip 设为它，iret 后 CPU 从这里开始跑用户代码。', usage: '设置进程起始执行点' },
    '链接脚本': { name: '链接脚本（Linker Script）', desc: 'linker.ld，告诉链接器各段如何排布、入口在哪、加载到什么地址。', detail: '内核用它保证汇编入口在最前、各段按页对齐；用户程序用它链接到约定虚拟基址。', usage: '控制可执行文件的内存布局' },

    // —— 标准库 / Shell / 多任务 ——
    '标准库': { name: '标准库（stdlib）', desc: '用户态的 C 库，把系统调用包装成 print、malloc、free、printf 等顺手函数。', detail: '用汇编 peachos.asm 封装 int 0x80 调用，再用 C 实现 itoa、printf、字符串函数等。', usage: '让用户程序方便地用内核服务' },
    'malloc': { name: 'malloc（用户态内存分配）', desc: '标准库函数，经系统调用向内核为当前进程分配一块内存并返回指针。', detail: '内核分配物理内存后在进程页表建立映射、记入 allocations 表，使指针在用户空间可用。', usage: '用户程序动态申请内存' },
    'printf': { name: 'printf（格式化输出）', desc: '标准库函数，解析 %s/%d/%c 格式串并用 va_list 逐项格式化输出。', detail: '底层依赖 putchar 逐字符输出、itoa 把整数转字符串，是用户程序最常用的输出函数。', usage: '用户程序格式化打印' },
    'Shell': { name: 'Shell（命令行界面）', desc: '常驻用户程序：打印提示符→读一行命令→解析→加载并运行对应程序→回到循环。', detail: '依赖按行读取(getkey 累积)、printf 输出与「加载程序」系统调用，是人机交互的门面。', usage: '运行其他程序的命令行' },
    '时钟中断': { name: '时钟中断（Timer Interrupt）', desc: '定时器周期性产生的硬件中断，用作多任务抢占式调度的节拍。', detail: '每次时钟中断到来即触发调度，保存当前任务现场、切到下一个任务。', usage: '驱动多任务时间片轮转' },
    '调度': { name: '调度（Scheduling）', desc: '内核决定接下来运行哪个任务，并在任务现场之间切换。', detail: '配合时钟中断在多个任务间轮转，保存/恢复寄存器现场并切换 CR3。', usage: '实现多任务并发' },
    '多任务': { name: '多任务（Multitasking）', desc: '内核在多个任务的寄存器现场间快速切换，使多个程序看起来同时运行。', detail: '每个任务独立现场+独立页目录，靠时钟中断驱动调度，是整门课的收束高潮。', usage: '同时运行多个用户程序' },

    // —— 学习路线 seq-tag 专用 ——
    '启动流程': { name: '启动流程（Boot Process）', desc: '上电→BIOS 自检→读引导扇区到 0x7C00→校验 0xAA55→跳转执行的全过程。', detail: '理解它才能明白 boot.asm 为何 ORG 0x7C00、结尾为何 dw 0xAA55。', usage: '内核运行的起点链路' }
};

// 渲染指定 tab：返回 HTML 字符串（与 app.js 中 KnowledgeMap.render(t) 的调用约定一致）
KnowledgeMap.render = function(tab) {
    const fn = KnowledgeMap[tab];
    if (!fn || typeof fn !== 'function') return '<div style="padding:40px;text-align:center;color:var(--text-dim)">未知页签</div>';
    return fn();
};

if (typeof window !== 'undefined') window.KnowledgeMap = KnowledgeMap;
