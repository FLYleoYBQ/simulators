/**
 * 知识图谱页面 - 6 个页签内容（覆盖 PeachOS 64 位内核全 12 模块 / Part 2）
 *
 * tab：story 故事串讲 / overview 整体架构 / journey 学习路线 /
 *      layers 对照表(重点 64 位 vs 32 位差异) / decision 选型决策 / practice 实战清单
 *
 * 主题：手搓 64 位 x86-64 操作系统内核（NASM + C），主线为
 *      引导 → long mode 四级页表 → 64 位 GDT/TSS → 中断 IDT/IRQ →
 *      E820 多堆与四级分页 → UEFI framebuffer 图形 → GPT 多分区磁盘 →
 *      VFS/FAT16 文件系统 → 64 位任务/进程 → int 0x80 系统调用 →
 *      ELF64 加载与用户态 → vector/键盘/收尾。
 *
 * 维护铁律（check.py 第 4 项强校验）：
 *   story / overview / journey 三个页签里所有
 *   <span class="tech">X</span>、class="arch-node">X<、class="seq-tag">X<
 *   的 X，都必须在 glossary 里有一个同名 key（'X': { name: ... }），
 *   逐字一致（空格、大小写、标点都算），否则点击只会显示「暂无说明」。
 *   本文件策略：先把 64 位关键术语全部放进 glossary，再在三个页签里只引用它们。
 */

const KnowledgeMap = {};

// ==================== 0. 故事串讲 ====================
// 贯穿比喻：把 64 位内核从上电到跑用户程序，想象成「把一座平房小镇升级为有四级地址体系、
// 像素大屏、多分区档案馆的现代化大都市」。
KnowledgeMap.story = function() {
    return `
        <div class="story-wrap">
            <div class="story-intro">
                <h2>🏙️ 比喻：把 64 位内核想象成「从平房小镇升级成的现代化大都市」</h2>
                <p>32 位的小镇只能管 4GB 土地、靠两级地址簿寻路、用文本告示牌沟通。64 位这座大都市要管的土地以 TB 计：得换上四级地址体系、立起像素大屏、把档案馆拆成多个分区。下面用这座城市的「升级改造」把 PeachOS 64 位内核的 12 个模块串成一条主线。</p>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第1章</span>🔌 通电点名：BIOS 交砖，顺便清点家底</h3>
                <p class="story-text">
                    电网一通，主板固件<span class="tech">BIOS</span>先自检，再去磁盘第一个 512 字节的<span class="tech">引导扇区</span>拿「开工图纸」，搬到物理地址<span class="tech">0x7C00</span>，校验暗号<span class="tech">0xAA55</span>对上才肯交权。此刻 CPU 还在 16 位<span class="tech">实模式</span>。
                    与 32 位不同，64 位大都市开工前必须先「清点家底」：用 BIOS 中断把内存地图<span class="tech">E820</span>逐条读出来记下，还要打通历史遗留的<span class="tech">A20</span>地址线，才能动用 1MB 以上的广阔土地。
                </p>
                <div class="story-quote">📚 涉及模块：模块一 · 引导与 long mode 之路</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第2章</span>🧬 升级地址体系：切入 long mode</h3>
                <p class="story-text">
                    小镇的两级地址簿装不下大都市。我们改用四层目录的<span class="tech">四级页表</span>：顶层<span class="tech">PML4</span>往下逐级指路，48 位门牌号一路翻译成真实地块。
                    打开 <span class="tech">CR4</span> 的物理地址扩展开关、把顶层页表根地址写进<span class="tech">CR3</span>、再扳动开关，城市便从 32 位<span class="tech">保护模式</span>一跃进入 64 位<span class="tech">长模式</span>——寄存器更宽更多，正式成为现代化都市。
                </p>
                <div class="story-quote">📚 涉及模块：模块二 · 进入 64 位长模式</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第3章</span>🧱 重立城市宪法：64 位 GDT 与值班簿</h3>
                <p class="story-text">
                    长模式下分段「形存实简」：隔离交给分页，但仍要一部<span class="tech">GDT</span>登记代码/数据段，靠<span class="tech">段选择子</span>选中它们，并标明这是 64 位段、属于哪个特权级。
                    政府办公在最高权限的<span class="tech">Ring0</span>，市民只能待在受限的<span class="tech">Ring3</span>。当 CPU 要从政府降到市民身份办事，靠一段叫<span class="tech">TSS</span>的「值班簿」找到内核专用的栈——64 位下它的描述符占两个表项、更宽更长。
                </p>
                <div class="story-quote">📚 涉及模块：模块三 · 64 位 GDT 与段</div>
            </div>

            <div class="story-chapter warn">
                <h3><span class="ch-num">第4章</span>⚡ 城市总机：64 位中断系统</h3>
                <p class="story-text">
                    大都市的电话簿换成更大的<span class="tech">IDT</span>：每个分机 16 字节，偏移扩到 64 位。每个<span class="tech">中断门</span>记着该找谁、什么权限能拨，CPU 按<span class="tech">中断向量</span>（向量号）查表。
                    各种硬件求助信号<span class="tech">IRQ</span>先汇总到总机<span class="tech">PIC</span>，被重映射到 0x20 起避开 CPU 异常号；处理完必须发一声<span class="tech">EOI</span>销账，否则这条线就再也不响了。市民专用的求助通道则是软中断<span class="tech">int 0x80</span>。
                </p>
                <div class="story-quote">📚 涉及模块：模块四 · 中断系统（IDT / IRQ）</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第5章</span>🧠 土地管理总局：E820 多堆与四级分页</h3>
                <p class="story-text">
                    城市要发展，土地必须统一规划。我们按第 1 章清点的<span class="tech">E820</span>内存图，把分散的大块物理内存做成多个堆串起来管理——这就是<span class="tech">多堆</span>，比 32 位单一<span class="tech">内核堆</span>更能应对不连续的内存段。
                    寻路则全程走<span class="tech">四级页表</span>：把<span class="tech">虚拟地址</span>按 <span class="tech">48位虚址</span>规则拆成四级索引，逐级查到最终的<span class="tech">页表项</span>取出物理地块。改了某个映射后，要用<span class="tech">invlpg</span>让该页的<span class="tech">TLB</span>缓存失效，下次重新查表才不会用到旧门牌。
                </p>
                <div class="story-quote">📚 涉及模块：模块五 · 内存管理（E820 · 四级分页）</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第6章</span>🖼️ 城市大屏：UEFI framebuffer 像素图形</h3>
                <p class="story-text">
                    小镇只有一块文本告示牌，大都市立起了真正的像素大屏。它的内容直接映射到一大块显存<span class="tech">framebuffer</span>，每个<span class="tech">像素</span>由红绿蓝三分量<span class="tech">RGB</span>组成，按 (y×每行像素+x) 寻址。
                    要写字，先把图片字模做成<span class="tech">位图字体</span>，再逐个点亮像素画出字符。最后在大屏上划一块区域当<span class="tech">图形终端</span>，内核就能在图形界面里像终端一样输出文字了——这是 64 位版相对文本模式的彻底升级。
                </p>
                <div class="story-quote">📚 涉及模块：模块六 · 图形子系统（framebuffer）</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第7章</span>💽 多区档案馆：GPT 多分区磁盘</h3>
                <p class="story-text">
                    最底层仍是硬盘，CPU 用<span class="tech">ATA</span>控制器、按线性编号<span class="tech">LBA</span>一次读一个<span class="tech">扇区</span>（512 字节），若干扇区打包成<span class="tech">簇</span>。
                    与 32 位单盘 MBR 不同，64 位大都市用<span class="tech">GPT</span>把磁盘划成多个<span class="tech">分区</span>，每个分区都挂成一块独立虚拟盘。要按字节读结构体而非整扇区，则靠<span class="tech">磁盘流</span>屏蔽 512 字节的边界。
                </p>
                <div class="story-quote">📚 涉及模块：模块七 · 磁盘与 GPT 分区</div>
            </div>

            <div class="story-chapter warn">
                <h3><span class="ch-num">第8章</span>💾 统一门面：VFS 与 FAT16</h3>
                <p class="story-text">
                    档案馆要对外提供统一的取件窗口。我们盖一层<span class="tech">VFS</span>，对外只暴露 fopen/fread，下面接<span class="tech">FAT16</span>这种具体文件系统。
                    打开文件先经<span class="tech">路径解析器</span>把「0:/dir/file」或「@:/file」拆成分区号加路径段，沿目录逐级找到文件，再发一个<span class="tech">文件描述符</span>当取件号；后续读写都凭它找回文件与驱动。
                </p>
                <div class="story-quote">📚 涉及模块：模块八 · 文件系统（VFS · FAT16）</div>
            </div>

            <div class="story-chapter danger">
                <h3><span class="ch-num">第9章</span>⚙️ 招募市民：64 位任务与进程</h3>
                <p class="story-text">
                    一个被加载进来的程序就是一个<span class="tech">进程</span>（资源容器），它内部真正在跑的执行流叫<span class="tech">任务</span>。64 位任务保存的现场比 32 位更大，多了<span class="tech">r8~r15</span>这八个通用寄存器。
                    每个进程持有独立的页表，在多个任务之间倒班、保存现场再恢复现场，并顺手切换页表根，就是<span class="tech">上下文切换</span>；而 CPU 从市民升到政府办事时，依旧靠<span class="tech">TSS</span>找到内核栈。
                </p>
                <div class="story-quote">📚 涉及模块：模块九 · 任务与进程</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第10章</span>📞 政务服务窗口：系统调用</h3>
                <p class="story-text">
                    <span class="tech">Ring3</span> 的市民没权限直接动硬件，想打印、想要内存，只能去政务大厅排队。统一窗口就是软中断<span class="tech">int 0x80</span>：把业务编号放进 rax、参数压栈，一声 int 就陷入内核。
                    内核按编号查一张函数表，办完把结果塞回 rax 递出来——这一整套受控的「市民请内核代劳」机制，就是<span class="tech">系统调用</span>，也是<span class="tech">用户态</span>与内核之间唯一的合法通道。
                </p>
                <div class="story-quote">📚 涉及模块：模块十 · 系统调用与用户态</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第11章</span>🧩 入籍审核：ELF64 加载与第一个市民</h3>
                <p class="story-text">
                    外来程序想成为市民，得交一份标准 64 位履历表<span class="tech">ELF64</span>。内核先验魔数与「这是 64 位可执行」的类别，再读<span class="tech">程序头表</span>，照着上面「哪段装到哪个虚拟地址、什么权限」把各段映射进进程的四级页表，并把任务的<span class="tech">入口地址</span>设成表里的 e_entry。
                    为了让市民办事顺手，配套一套<span class="tech">标准库</span>把系统调用包装成 print/malloc——它们遵循 64 位的<span class="tech">System V AMD64</span>调用约定用寄存器传参。最后写一个常驻门面程序<span class="tech">Shell</span>，靠 <span class="tech">iretq</span> 把 CPU 第一次降到 Ring3，城市迎来第一位住户。
                </p>
                <div class="story-quote">📚 涉及模块：模块十一 · ELF64 加载与用户程序</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第12章</span>🛠️ 万家灯火：容器、键盘与多任务</h3>
                <p class="story-text">
                    大都市的磁盘、进程、图形子系统都要存一堆会增长的列表，于是 64 位版新增了通用动态数组<span class="tech">vector</span>，不够就自动扩容。
                    市民敲键盘的按键先进当前进程的<span class="tech">环形缓冲</span>排队，用户程序再取走。最后让<span class="tech">时钟中断</span>定期触发<span class="tech">调度</span>，在多个任务现场间快速<span class="tech">上下文切换</span>，于是千家万户的程序看起来同时运行——<span class="tech">多任务</span>的 64 位内核大功告成。
                </p>
                <div class="story-quote">📚 涉及模块：模块十二 · 容器·键盘·收尾</div>
            </div>

            <div class="story-summary">
                <h3>🎯 三条贯穿 64 位版的主线</h3>
                <p>① <b>地址空间整体变宽</b>：32 位两级页表只管 4GB，64 位用<span class="tech">四级页表</span>+48 位虚址管起以 TB 计的土地，<span class="tech">多堆</span>应对不连续内存段。<br>
                   ② <b>人机交互整体升级</b>：文本告示牌换成像素<span class="tech">framebuffer</span>，单盘 MBR 换成<span class="tech">GPT</span>多分区，处处用<span class="tech">vector</span>动态容器组织数据。<br>
                   ③ <b>寄存器与约定换代</b>：现场多出<span class="tech">r8~r15</span>，用户态/内核态切换靠<span class="tech">iretq</span>，函数调用遵循<span class="tech">System V AMD64</span>用寄存器传参，但「一切以中断为枢纽」的内核哲学不变。</p>
            </div>
        </div>
    `;
};

// ==================== 1. 整体架构 ====================
// 十层分层架构：从底层引导，到顶层用户态。节点用 arch-node 标记，须进 glossary。
KnowledgeMap.overview = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:14px;color:var(--text-dim);font-size:13px">
                整个 64 位内核可分十层：从最底的<b>引导</b>，经<b>长模式</b>、<b>内存</b>、<b>中断</b>、<b>图形</b>、<b>磁盘</b>、<b>文件系统</b>、<b>任务</b>、<b>系统调用</b>，到顶层的<b>用户态</b>。点击节点查看说明。
            </p>
            <div class="arch-map">
                <div class="arch-tier" style="border-left-color:var(--pink)">
                    <div class="arch-tier-title"><span>第 10 层 · 用户态</span><span style="font-size:11px;color:var(--text-dim)">Ring3 跑的市民程序</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">Shell</div>
                        <div class="arch-node">标准库</div>
                        <div class="arch-node">ELF64</div>
                        <div class="arch-node">用户态</div>
                        <div class="arch-node">多任务</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--orange)">
                    <div class="arch-tier-title"><span>第 9 层 · 系统调用</span><span style="font-size:11px;color:var(--text-dim)">用户态进内核的受控通道</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">int 0x80</div>
                        <div class="arch-node">系统调用</div>
                        <div class="arch-node">System V AMD64</div>
                        <div class="arch-node">iretq</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--purple)">
                    <div class="arch-tier-title"><span>第 8 层 · 任务与进程</span><span style="font-size:11px;color:var(--text-dim)">把程序变成可调度执行流</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">进程</div>
                        <div class="arch-node">任务</div>
                        <div class="arch-node">TSS</div>
                        <div class="arch-node">上下文切换</div>
                        <div class="arch-node">r8~r15</div>
                        <div class="arch-node">调度</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--green)">
                    <div class="arch-tier-title"><span>第 7 层 · 文件系统</span><span style="font-size:11px;color:var(--text-dim)">在分区之上组织文件</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">VFS</div>
                        <div class="arch-node">FAT16</div>
                        <div class="arch-node">路径解析器</div>
                        <div class="arch-node">文件描述符</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--teal)">
                    <div class="arch-tier-title"><span>第 6 层 · 磁盘与分区</span><span style="font-size:11px;color:var(--text-dim)">GPT 多分区与字节流</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">GPT</div>
                        <div class="arch-node">分区</div>
                        <div class="arch-node">磁盘流</div>
                        <div class="arch-node">ATA</div>
                        <div class="arch-node">LBA</div>
                        <div class="arch-node">扇区</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--cyan)">
                    <div class="arch-tier-title"><span>第 5 层 · 图形子系统</span><span style="font-size:11px;color:var(--text-dim)">64 位独有：像素图形</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">framebuffer</div>
                        <div class="arch-node">像素</div>
                        <div class="arch-node">RGB</div>
                        <div class="arch-node">位图字体</div>
                        <div class="arch-node">图形终端</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--blue)">
                    <div class="arch-tier-title"><span>第 4 层 · 中断系统</span><span style="font-size:11px;color:var(--text-dim)">IDT / IRQ 中断分发</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">IDT</div>
                        <div class="arch-node">中断门</div>
                        <div class="arch-node">中断向量</div>
                        <div class="arch-node">IRQ</div>
                        <div class="arch-node">PIC</div>
                        <div class="arch-node">EOI</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--indigo)">
                    <div class="arch-tier-title"><span>第 3 层 · 内存管理</span><span style="font-size:11px;color:var(--text-dim)">E820 多堆与四级分页</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">E820</div>
                        <div class="arch-node">多堆</div>
                        <div class="arch-node">四级页表</div>
                        <div class="arch-node">PML4</div>
                        <div class="arch-node">页表项</div>
                        <div class="arch-node">虚拟地址</div>
                        <div class="arch-node">TLB</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--yellow)">
                    <div class="arch-tier-title"><span>第 2 层 · 长模式与段</span><span style="font-size:11px;color:var(--text-dim)">进入 64 位运行环境</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">长模式</div>
                        <div class="arch-node">CR4</div>
                        <div class="arch-node">CR3</div>
                        <div class="arch-node">GDT</div>
                        <div class="arch-node">段选择子</div>
                        <div class="arch-node">Ring0</div>
                        <div class="arch-node">Ring3</div>
                    </div>
                </div>
                <div class="arch-tier" style="border-left-color:var(--red)">
                    <div class="arch-tier-title"><span>第 1 层 · 引导层</span><span style="font-size:11px;color:var(--text-dim)">上电到进入保护模式</span></div>
                    <div class="arch-tier-nodes">
                        <div class="arch-node">BIOS</div>
                        <div class="arch-node">引导扇区</div>
                        <div class="arch-node">0x7C00</div>
                        <div class="arch-node">0xAA55</div>
                        <div class="arch-node">实模式</div>
                        <div class="arch-node">A20</div>
                        <div class="arch-node">保护模式</div>
                    </div>
                </div>
            </div>
        </div>
    `;
};

// ==================== 2. 学习路线（时序） ====================
// 按学习顺序排的 12 阶段。阶段关键词用 seq-tag 标记，须进 glossary。
KnowledgeMap.journey = function() {
    return `
        <div class="map-section active">
            <p style="margin-bottom:12px;color:var(--text-dim);font-size:13px">推荐学习顺序：12 个模块严格沿主线，从裸机一路盖到 64 位多任务用户态，每一步都依赖前一步。</p>
            <div class="seq-diagram">
                <div class="seq-actors">
                    <div class="seq-actor">引导</div>
                    <div class="seq-actor">长模式</div>
                    <div class="seq-actor">中断</div>
                    <div class="seq-actor">内存/图形</div>
                    <div class="seq-actor">磁盘/文件</div>
                    <div class="seq-actor">进程/用户态</div>
                </div>
                <div class="seq-step"><div class="seq-time">阶段1</div><div class="seq-content"><span class="seq-tag">引导与 long mode 之路</span>：吃透 BIOS 把<span class="seq-tag">引导扇区</span>装到 0x7C00，并在实模式用<span class="seq-tag">E820</span>探测内存、打开<span class="seq-tag">A20</span>。</div></div>
                <div class="seq-step"><div class="seq-time">阶段2</div><div class="seq-content"><span class="seq-tag">进入 64 位长模式</span>：建初始<span class="seq-tag">四级页表</span>、写 <span class="seq-tag">CR3</span>、开 <span class="seq-tag">CR4</span> PAE，切入<span class="seq-tag">长模式</span>跳进 C。</div></div>
                <div class="seq-step"><div class="seq-time">阶段3</div><div class="seq-content"><span class="seq-tag">64 位 GDT 与段</span>：铺好 64 位代码/数据段与用户段，装载 <span class="seq-tag">TSS</span>，为降权到 Ring3 备好内核栈。</div></div>
                <div class="seq-step"><div class="seq-time">阶段4</div><div class="seq-content"><span class="seq-tag">中断系统</span>：填 16 字节的 <span class="seq-tag">IDT</span> 门、重映射 <span class="seq-tag">PIC</span>、拆出独立 IRQ 管理，让中断可用。</div></div>
                <div class="seq-step"><div class="seq-time">阶段5</div><div class="seq-content"><span class="seq-tag">内存管理</span>：解析<span class="seq-tag">E820</span>建<span class="seq-tag">多堆</span>，实现 <span class="seq-tag">四级页表</span> 的映射与<span class="seq-tag">虚拟地址</span>翻译。</div></div>
                <div class="seq-step"><div class="seq-time">阶段6</div><div class="seq-content"><span class="seq-tag">图形子系统</span>：在 <span class="seq-tag">framebuffer</span> 上画<span class="seq-tag">像素</span>、加载<span class="seq-tag">位图字体</span>、做出<span class="seq-tag">图形终端</span>输出文字。</div></div>
                <div class="seq-step"><div class="seq-time">阶段7</div><div class="seq-content"><span class="seq-tag">磁盘与 GPT 分区</span>：沿 <span class="seq-tag">ATA</span> 读扇区，解析 <span class="seq-tag">GPT</span> 把各<span class="seq-tag">分区</span>挂为虚拟盘，用<span class="seq-tag">磁盘流</span>按字节读。</div></div>
                <div class="seq-step"><div class="seq-time">阶段8</div><div class="seq-content"><span class="seq-tag">文件系统</span>：盖 <span class="seq-tag">VFS</span>、实现 <span class="seq-tag">FAT16</span>、写<span class="seq-tag">路径解析器</span>，跑通跨分区 fopen/fread。</div></div>
                <div class="seq-step"><div class="seq-time">阶段9</div><div class="seq-content"><span class="seq-tag">任务与进程</span>：定义保存 <span class="seq-tag">r8~r15</span> 现场的<span class="seq-tag">任务</span>与<span class="seq-tag">进程</span>，实现<span class="seq-tag">上下文切换</span>。</div></div>
                <div class="seq-step"><div class="seq-time">阶段10</div><div class="seq-content"><span class="seq-tag">系统调用与用户态</span>：开通 <span class="seq-tag">int 0x80</span> 门、注册命令表，让用户程序能<span class="seq-tag">系统调用</span>请内核办事。</div></div>
                <div class="seq-step"><div class="seq-time">阶段11</div><div class="seq-content"><span class="seq-tag">ELF64 加载与用户程序</span>：写 <span class="seq-tag">ELF64</span> 加载器与<span class="seq-tag">标准库</span>，用 <span class="seq-tag">iretq</span> 首次降到 Ring3 跑 <span class="seq-tag">Shell</span>。</div></div>
                <div class="seq-step"><div class="seq-time">阶段12</div><div class="seq-content"><span class="seq-tag">容器·键盘·收尾</span>：补上动态数组 <span class="seq-tag">vector</span>、键盘<span class="seq-tag">环形缓冲</span>，靠<span class="seq-tag">调度</span>实现<span class="seq-tag">多任务</span>收束全课。</div></div>
            </div>
        </div>
    `;
};

// ==================== 3. 对照表（重点：64 位 vs 32 位差异） ====================
// 普通 HTML 表格即可（check.py 只校验 story/overview/journey 的标签），用 kg-table 样式。
KnowledgeMap.layers = function() {
    return `
        <div class="map-section active">
            <h3 style="color:var(--orange);font-size:15px;margin:6px 0 10px">🆚 64 位（Part 2）vs 32 位（Part 1）八大差异总览</h3>
            <p style="margin-bottom:10px;color:var(--text-dim);font-size:13px">这张表是理解本课程的纲：每一行都是 64 位内核相对 32 位的关键升级，也对应本项目各模块的重点。</p>
            <table class="kg-table">
                <tr><th>维度</th><th>32 位（Part 1）</th><th>64 位（Part 2 · 本项目）</th></tr>
                <tr><td>运行模式</td><td class="neutral">实模式 → 保护模式(32位)</td><td class="good">实模式 → 保护模式 → <b>long mode(64位)</b></td></tr>
                <tr><td>分页</td><td class="neutral">两级页表（页目录+页表，1024×1024×4KB=4GB）</td><td class="good"><b>四级页表 PML4→PDPT→PD→PT</b>，48 位虚址</td></tr>
                <tr><td>屏幕</td><td class="neutral">VGA 文本模式 0xB8000，字符+颜色</td><td class="good"><b>UEFI framebuffer 像素图形</b> + 字体渲染 + 图形终端</td></tr>
                <tr><td>磁盘分区</td><td class="neutral">单盘 MBR</td><td class="good"><b>GPT 多分区</b>，每分区挂为一块虚拟盘</td></tr>
                <tr><td>中断管理</td><td class="neutral">idt.c 内联 PIC，门 8 字节</td><td class="good">idt.c + <b>独立 irq.c</b>，门 16 字节(偏移扩 64 位)</td></tr>
                <tr><td>通用容器</td><td class="bad">无（各处手写链表/数组）</td><td class="good"><b>lib/vector</b> 动态数组，子系统广泛复用</td></tr>
                <tr><td>寄存器</td><td class="neutral">eax/ebx/... 8 个 32 位</td><td class="good">rax/rbx/... + <b>r8~r15</b>，16 个 64 位</td></tr>
                <tr><td>调用约定</td><td class="neutral">cdecl，参数全压栈</td><td class="good"><b>System V AMD64</b>，前 6 参走 rdi/rsi/rdx/rcx/r8/r9</td></tr>
            </table>

            <h3 style="color:var(--purple);font-size:14px;margin:18px 0 10px">🧬 两级分页 vs 四级分页</h3>
            <table class="kg-table">
                <tr><th>维度</th><th>32 位两级分页</th><th>64 位四级分页</th></tr>
                <tr><td>层级</td><td>页目录 → 页表（2 级）</td><td class="good">PML4 → PDPT → PD → PT（4 级）</td></tr>
                <tr><td>每级项数</td><td>1024 项（×4 字节）</td><td>512 项（×8 字节）</td></tr>
                <tr><td>虚址拆分</td><td>10 + 10 + 12 位</td><td class="good">9 + 9 + 9 + 9 + 12 位（共 48 位）</td></tr>
                <tr><td>可寻址</td><td class="neutral">4 GB</td><td class="good">256 TB（48 位虚址）</td></tr>
                <tr><td>页表根</td><td colspan="2">都由 CR3 指向（32 位指页目录，64 位指 PML4）</td></tr>
                <tr><td>大页支持</td><td>4MB 大页(PSE)</td><td class="good">2MB / 1GB 大页，初始页表常用 2MB 恒等映射</td></tr>
            </table>

            <h3 style="color:var(--cyan);font-size:14px;margin:18px 0 10px">🖼️ VGA 文本模式 vs UEFI framebuffer</h3>
            <table class="kg-table">
                <tr><th>维度</th><th>VGA 文本模式（32 位）</th><th>framebuffer 像素图形（64 位）</th></tr>
                <tr><td>显存起址</td><td>固定 0xB8000</td><td class="good">UEFI 传入的像素缓冲基址（需映射）</td></tr>
                <tr><td>最小单元</td><td>一个字符格（2 字节：字符+颜色）</td><td class="good">一个像素（RGB 分量，常 4 字节）</td></tr>
                <tr><td>寻址</td><td>行×80 + 列</td><td class="good">y × 每行像素数 + x</td></tr>
                <tr><td>能画什么</td><td class="bad">只能显示预定义字符</td><td class="good">任意图形：矩形、图片、自绘字体、窗口</td></tr>
                <tr><td>文字来源</td><td>显卡内置字模</td><td class="good">自己加载位图字体，逐 bit 点亮像素</td></tr>
                <tr><td>终端</td><td>直接写显存即出字</td><td class="good">在 framebuffer 上自建图形终端模拟文本</td></tr>
            </table>

            <h3 style="color:var(--teal);font-size:14px;margin:18px 0 10px">💽 MBR 单盘 vs GPT 多分区</h3>
            <table class="kg-table">
                <tr><th>维度</th><th>MBR（32 位课程）</th><th>GPT（64 位课程）</th></tr>
                <tr><td>分区表位置</td><td>引导扇区内 64 字节，最多 4 主分区</td><td class="good">LBA1 起的 GPT 头 + 分区项数组</td></tr>
                <tr><td>签名校验</td><td>0xAA55</td><td class="good">'EFI PART' 魔数</td></tr>
                <tr><td>分区数量</td><td class="bad">主分区最多 4 个</td><td class="good">默认 128 项，远多于 MBR</td></tr>
                <tr><td>分区标识</td><td>分区类型字节</td><td class="good">128 位 GUID</td></tr>
                <tr><td>内核处理</td><td>单盘直接挂文件系统</td><td class="good">每个非空分区 disk_create_new 挂为虚拟盘</td></tr>
            </table>

            <h3 style="color:var(--blue);font-size:14px;margin:18px 0 10px">⚡ 32 位中断门 vs 64 位中断门</h3>
            <table class="kg-table">
                <tr><th>维度</th><th>32 位 IDT 门</th><th>64 位 IDT 门</th></tr>
                <tr><td>每项大小</td><td>8 字节</td><td class="good">16 字节</td></tr>
                <tr><td>偏移位宽</td><td>32 位（offset_low/high）</td><td class="good">64 位（offset_1/2/3 三段）</td></tr>
                <tr><td>新增字段</td><td class="neutral">无</td><td class="good">IST（中断栈表）索引</td></tr>
                <tr><td>IRQ 代码</td><td>idt.c 内联处理 PIC</td><td class="good">拆出独立 irq.c 管理屏蔽/开启</td></tr>
                <tr><td>项数</td><td colspan="2">都覆盖 0~255 向量；本课 64 位填满 512 项表</td></tr>
            </table>

            <h3 style="color:var(--green);font-size:14px;margin:18px 0 10px">⚙️ 32 位现场 vs 64 位现场 / 调用约定</h3>
            <table class="kg-table">
                <tr><th>维度</th><th>32 位</th><th>64 位</th></tr>
                <tr><td>通用寄存器</td><td>eax/ebx/ecx/edx/esi/edi/ebp/esp（8 个）</td><td class="good">rax... + r8~r15（16 个）</td></tr>
                <tr><td>任务现场</td><td>保存 8 个 32 位寄存器</td><td class="good">保存更多更宽寄存器（含 r8~r15）</td></tr>
                <tr><td>函数传参</td><td class="neutral">cdecl：参数全压栈</td><td class="good">System V AMD64：前 6 参用寄存器</td></tr>
                <tr><td>返回值</td><td>eax</td><td class="good">rax</td></tr>
                <tr><td>降权返回</td><td>iret</td><td class="good">iretq（64 位远返回）</td></tr>
                <tr><td>系统调用传参</td><td>命令号入 eax、参数压栈</td><td class="good">命令号入 rax、参数压栈，int 0x80 触发</td></tr>
            </table>
        </div>
    `;
};

// ==================== 4. 选型决策 ====================
// 多棵决策树，覆盖 64 位内核实现里典型的「为什么这样设计」抉择。
KnowledgeMap.decision = function() {
    return `
        <div class="map-section active">
            <h3 style="color:var(--purple);font-size:14px;margin:14px 0 8px">🧬 为什么用四级页表，而不是沿用两级？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 64 位要管多大的地址空间？</div>
                <div class="tree-node a indent">两级页表（10+10+12 位）只能覆盖 4GB → 远不够 64 位用</div>
                <div class="tree-node a indent">long mode 规定用 48 位虚址、每级 512 项(9 位索引) → 自然得到 4 级</div>
                <div class="tree-node a indent">PML4→PDPT→PD→PT 四级，48 位虚址覆盖 256TB，按需逐级建表省内存</div>
                <div class="tree-node a indent2">代价 → 多一次查表，但有 TLB 缓存命中后几乎无损；改映射后须 invlpg</div>
                <div class="tree-node a indent2">初始页表用 2MB 大页恒等映射首 1GB，少建一级 PT，进长模式即可用</div>
            </div>

            <h3 style="color:var(--teal);font-size:14px;margin:18px 0 8px">💽 为什么用 GPT，而不是 MBR？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 磁盘要支持几个分区、多大容量？</div>
                <div class="tree-node a indent">MBR 主分区最多 4 个、用 32 位 LBA(约 2TB 上限) → 不够现代磁盘</div>
                <div class="tree-node a indent">GPT 默认 128 个分区项、64 位 LBA、128 位 GUID 标识 → 容量与数量都够</div>
                <div class="tree-node a indent">内核做法 → 读 LBA1 的 'EFI PART' 头，遍历分区项，非空 GUID 各挂一块虚拟盘</div>
                <div class="tree-node a indent2">好处 → 每个分区像独立盘，配合相对寻址(starting_lba+lba)天然隔离</div>
            </div>

            <h3 style="color:var(--cyan);font-size:14px;margin:18px 0 8px">🖼️ 为什么用 framebuffer，而不是文本模式？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 内核需要怎样的显示能力？</div>
                <div class="tree-node a indent">只想打印字符、不在乎美观 → 文本模式 0xB8000 写字符+颜色最省事</div>
                <div class="tree-node a indent">要画图形、窗口、自定义字体、做 GUI → 必须用像素 framebuffer</div>
                <div class="tree-node a indent">UEFI 启动环境本就提供像素 framebuffer，没有传统 VGA 文本模式</div>
                <div class="tree-node a indent2">代价 → 要自己加载位图字体、逐像素绘制、维护后备缓冲与合成</div>
                <div class="tree-node a indent2">收益 → 可在像素屏上自建图形终端，为窗口系统打基础</div>
            </div>

            <h3 style="color:var(--green);font-size:14px;margin:18px 0 8px">📦 为什么用 ELF64，而不是纯二进制？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 用户程序的结构复杂吗？</div>
                <div class="tree-node a indent">扁平镜像、固定加载地址 → 纯二进制，整文件读进来跳进去即可</div>
                <div class="tree-node a indent">有多段(代码/数据/bss)、各段不同虚址与权限 → 用 ELF64 按程序头分段映射</div>
                <div class="tree-node a indent">内核做法 → 先验 ELFCLASS64 合法性，按 PT_LOAD 段的 p_vaddr/p_flags 映射，可写段加 RW</div>
                <div class="tree-node a indent2">兜底 → 校验失败(-EINFORMAT)时退回当纯二进制加载，兼容简单程序</div>
            </div>

            <h3 style="color:var(--indigo);font-size:14px;margin:18px 0 8px">🧠 物理内存不连续，单堆还是多堆？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: E820 报告的可用内存是一整块吗？</div>
                <div class="tree-node a indent">真实机器上常是好几段被保留区隔开 → 单堆只能用其中一段，浪费其余</div>
                <div class="tree-node a indent">多堆 → 把每个可用段各做一个 heap 串成链表，分配时逐堆尝试</div>
                <div class="tree-node a indent2">大块分配失败时 → 用分页把多个物理碎片映射成连续虚址再返回</div>
                <div class="tree-node a indent">这是 64 位相对 32 位单堆的关键升级，应对内存段不连续</div>
            </div>

            <h3 style="color:var(--blue);font-size:14px;margin:18px 0 8px">👤 跨地址空间传参：直接解引用还是先拷贝？</h3>
            <div class="decision-tree">
                <div class="tree-node q">Q: 内核拿到的是用户传来的指针吗？</div>
                <div class="tree-node a indent">是 → 该指针是用户虚拟地址，在内核四级页表下可能指向别处，不能直接解引用</div>
                <div class="tree-node a indent2">正确做法 → 切到任务页表读、或临时映射，把数据 copy 进内核(copy_string_from_task)</div>
                <div class="tree-node a indent2">读栈参数 → task_get_stack_item 切到用户页表取 rsp[index] 再切回</div>
                <div class="tree-node a indent">教训 → 信任用户指针会读到错误内存甚至被攻击；还要校验缓冲在进程合法范围内</div>
            </div>
        </div>
    `;
};

// ==================== 5. 实战清单 ====================
// 实战卡片：环境、调试、64 位踩坑、验收。容器用 checklist-grid / checklist-card。
KnowledgeMap.practice = function() {
    return `
        <div class="map-section active">
            <div class="checklist-grid">
                <div class="checklist-card">
                    <h3>🎓 学完你能做什么</h3>
                    <ul>
                        <li>讲清「上电→long mode→四级分页→图形→GPT→多任务→用户态」整条 64 位主线</li>
                        <li>看懂 boot.asm/kernel.asm 如何从实模式一路切进 64 位长模式</li>
                        <li>手画 48 位虚址经 PML4→PDPT→PD→PT 翻译成物理地址的全过程</li>
                        <li>说明 framebuffer 画像素、GPT 挂分区、ELF64 加载与 32 位的本质区别</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🧱 引导与镜像制作</h3>
                    <ul>
                        <li>nasm -f bin 把 boot.asm 编成纯二进制，开头 ORG 0x7C00</li>
                        <li>实模式里用 int 0x15/EAX=0xE820 逐条读内存图，存到约定地址</li>
                        <li>times 510-($-$$) db 0 填满再 dw 0xAA55 收尾</li>
                        <li>课程用 GPT 镜像：确保 LBA1 有合法 'EFI PART' 头与分区项</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🖥️ QEMU 调试 64 位</h3>
                    <ul>
                        <li>qemu-system-x86_64 启动（注意不是 i386，否则不进 long mode）</li>
                        <li>加 -S -s 启动即暂停，等 gdb 连上端口 1234</li>
                        <li>-d int,cpu_reset 打印中断与复位日志，定位三重故障</li>
                        <li>-monitor stdio 进监视器，info registers 看 rax/r8~r15/cr3</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🐞 GDB 与长模式</h3>
                    <ul>
                        <li>target remote localhost:1234 连上 QEMU gdbstub</li>
                        <li>进 long mode 后 set architecture i386:x86-64 才能正确反汇编</li>
                        <li>info registers cr0 cr3 cr4 / efer 确认 PG、PAE、LME 已置位</li>
                        <li>break long_mode_entry、kernel_main，单步看页表与段切换</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🔍 四级分页排查</h3>
                    <ul>
                        <li>进长模式前确认 PML4/PDPT/PD 已建好，CR3 指向 PML4 物理地址</li>
                        <li>虚址拆分务必 (va>>39/30/21/12)&0x1FF，错一位就映射到别处</li>
                        <li>页表项要带 present/rw/user 标志，缺 present 会触发缺页</li>
                        <li>动态改映射后忘了 invlpg，CPU 仍用旧 TLB 缓存导致诡异 bug</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>🖼️ 图形与 GPT 联调</h3>
                    <ul>
                        <li>framebuffer 基址须先 paging_map_to 映射，否则写显存触发缺页</li>
                        <li>像素下标 y×每行像素数+x，scanline 常不等于宽度，别用错</li>
                        <li>GPT 挂载先校验 'EFI PART' 签名，跳过全零 GUID 的分区项</li>
                        <li>分区相对寻址 starting_lba+lba，越界检查防读到别的分区</li>
                    </ul>
                </div>
                <div class="checklist-card warn">
                    <h3>⚠️ 64 位常见踩坑</h3>
                    <ul>
                        <li>忘了开 A20，地址在 1MB 处诡异回绕</li>
                        <li>没开 CR4.PAE 就想进 long mode，直接三重故障重启</li>
                        <li>切 64 位代码段没用 retfq 远跳刷新 CS，仍按 32 位译码</li>
                        <li>中断处理结束忘发 EOI(outb 0x20)，之后再收不到该 IRQ</li>
                        <li>结构体没 packed，GPT/IDT/页表项字段偏移和硬件对不上</li>
                        <li>按 32 位 cdecl 取参，实际 64 位首参在 rdi，参数全取错</li>
                        <li>直接解引用用户态指针，没切页表/校验范围，内核读飞</li>
                    </ul>
                </div>
                <div class="checklist-card">
                    <h3>📋 端到端验收</h3>
                    <ul>
                        <li>启动后图形终端能打印 banner，说明引导+长模式+framebuffer 通了</li>
                        <li>敲键盘有回显，说明 IDT+PIC+键盘+环形缓冲全链路通</li>
                        <li>能从 GPT 某分区 fopen 并 fread 文件，说明磁盘+GPT+VFS+FAT16 通</li>
                        <li>shell 里能运行 ELF64 程序、同时跑多个不互相干扰，说明分页隔离+多任务通</li>
                    </ul>
                </div>
            </div>
        </div>
    `;
};

// ==================== 关键词词典 ====================
// 覆盖 story / overview / journey 中所有 tech / arch-node / seq-tag 词。
// 每个 key 必须与 span 内文字逐字一致（含空格、大小写、标点），check.py 第 4 项据此校验。
KnowledgeMap.glossary = {
    // —— 引导层 ——
    'BIOS': { name: 'BIOS（基本输入输出系统）', desc: '固化在主板 ROM 里的固件，开机最先运行，负责硬件自检并加载引导扇区。', detail: '它把磁盘第一个扇区读到 0x7C00、校验 0xAA55 后跳过去执行；64 位课程还靠它的 int 0x15 做 E820 内存探测。', usage: '上电启动、提供实模式 BIOS 服务' },
    '引导扇区': { name: '引导扇区（Boot Sector）', desc: '磁盘第一个 512 字节扇区，存放引导加载程序，BIOS 会把它整块搬进内存。', detail: '末尾两字节必须是 0xAA55 作为可引导标志，对应 boot.asm 结尾的 dw 0xAA55。', usage: '系统启动的第一段可执行代码' },
    '0x7C00': { name: '0x7C00（引导加载地址）', desc: 'BIOS 约定把引导扇区加载到的物理内存地址。', detail: 'boot.asm 用 ORG 0x7C00 告诉汇编器代码将从这里运行，否则标号地址会算错。', usage: '引导程序的内存定位基准' },
    '0xAA55': { name: '0xAA55（引导签名）', desc: '引导扇区最后两字节的魔数标志，BIOS 据此判断该扇区是否可引导。', detail: '因 x86 小端序，物理上是 55 AA；缺少它 BIOS 会拒绝引导。', usage: '标记一个扇区为合法引导扇区' },
    '实模式': { name: '实模式（Real Mode）', desc: 'x86 开机即处的 16 位模式，只能寻址 1MB、无内存保护、可直接调用 BIOS。', detail: '采用「段×16+偏移」寻址，是切换到保护模式、再进 long mode 前的初始状态。', usage: '引导早期、调用 BIOS 中断与 E820 探测' },
    'E820': { name: 'E820（BIOS 内存探测）', desc: '用 BIOS int 0x15/EAX=0xE820 逐条读取物理内存图（base/length/type）的方法。', detail: '64 位内核必须先知道有多少可用内存：boot.asm 反复调用得到内存段列表，存到固定地址供内核解析，是多堆划分的数据来源。', usage: '启动期清点物理内存' },
    'A20': { name: 'A20 地址线', desc: '第 21 根地址线，因 8086 兼容历史默认关闭，关闭时地址会在 1MB 处回绕。', detail: '通过端口 0x92 的某一位将其打开，才能访问 1MB 以上内存。', usage: '进入保护模式前解锁高位地址' },

    // —— 长模式与段 ——
    '四级页表': { name: '四级页表（4-Level Paging）', desc: '64 位长模式的分页结构：PML4→PDPT→PD→PT，每级 512 项。', detail: '48 位虚址按 9+9+9+9+12 位拆成四级索引加页内偏移；相对 32 位两级(1024×1024)，它能覆盖 256TB 地址空间。', usage: '64 位内存映射的核心机制' },
    'PML4': { name: 'PML4（页映射 4 级表）', desc: '四级页表的最顶层表，512 项，每项指向一个 PDPT。', detail: '其物理基址写入 CR3；切换进程即换 PML4，等于换整个地址空间。', usage: '四级分页的根表' },
    'CR4': { name: 'CR4（控制寄存器4）', desc: '控制 CPU 扩展特性的寄存器，其 PAE 位是进入 long mode 的前提。', detail: '进长模式需先置 CR4.PAE 开物理地址扩展，再设 EFER.LME、开 CR0.PG，缺一步会三重故障。', usage: '启用 PAE、进入长模式' },
    'CR3': { name: 'CR3（页表根寄存器）', desc: '存放当前页表根的物理地址，64 位下指向 PML4。', detail: 'CPU 据此开始四级查表翻译地址；切换进程时写新的 CR3 即切换整个虚拟地址空间(paging_switch)。', usage: '启用分页、进程地址空间切换' },
    '保护模式': { name: '保护模式（Protected Mode）', desc: '32 位运行模式，支持 4GB 寻址、特权级与分段，是进入 long mode 的中转站。', detail: 'boot.asm 先置 CR0.PE、远跳进 32 位，再建四级页表切入 64 位长模式。', usage: '实模式到长模式之间的过渡' },
    '长模式': { name: '长模式（Long Mode）', desc: 'x86-64 的 64 位运行模式：64 位寄存器、48 位虚址、强制分页。', detail: '提供 rax/r8~r15 等更宽更多寄存器，遵循 System V AMD64 调用约定，是现代 64 位内核的运行环境。', usage: '64 位内核的基本运行模式' },
    'GDT': { name: 'GDT（全局描述符表）', desc: '段登记册，记录代码/数据段权限与特权级；长模式下分段「形存实简」。', detail: '64 位用平坦模型，隔离交给分页，但仍要 64 位代码/数据段(L 位)、用户段与 TSS 段；段选择子是它的索引。', usage: '划分特权级、选对 64 位段' },
    '段选择子': { name: '段选择子（Segment Selector）', desc: '指向 GDT 表项的索引，低 2 位是请求特权级 RPL，如 0x18/0x2B。', detail: '64 位代码段选择子 0x18、用户代码段 0x2B(RPL=3)；段寄存器存的就是它。', usage: '选中 GDT 中的某个段' },
    'Ring0': { name: 'Ring0（内核态）', desc: '最高特权级，可执行特权指令、直接访问硬件，内核运行于此。', detail: '与 Ring3 配合实现权限隔离；用户经 int 0x80 陷入后临时进入 Ring0。', usage: '内核代码、中断处理运行级别' },
    'Ring3': { name: 'Ring3（用户态）', desc: '最低特权级，不能执行特权指令、不能直接碰硬件，用户程序运行于此。', detail: '想用内核服务必须经 int 0x80 系统调用陷入；内核靠 iretq 把 CPU 降到这一级跑用户代码。', usage: '用户进程运行级别' },
    'TSS': { name: 'TSS（任务状态段）', desc: '保存 Ring0 栈指针(rsp0)的特殊段，特权级切换时 CPU 据此找内核栈。', detail: '64 位 TSS 描述符占两个 GDT 项(16 字节)、基址扩到 64 位；用 ltr 加载，是 Ring3→Ring0 切换的硬件机制。', usage: '支撑特权级切换' },

    // —— 中断系统 ——
    'IDT': { name: 'IDT（中断描述符表）', desc: '长模式的中断表，每项 16 字节的门描述符，偏移扩到 64 位。', detail: '比 32 位(8 字节)更大，新增 IST 字段；用 lidt 加载，CPU 按向量号查门找处理程序。', usage: '中断/异常/系统调用分发' },
    '中断门': { name: '中断门（Interrupt Gate）', desc: 'IDT 里的一项，记录处理函数地址、段选择子、IST 与类型属性(含 DPL)。', detail: '64 位把地址拆成 offset_1/2/3 三段；异常门 DPL=0、int 0x80 门 DPL=3 才允许 Ring3 触发。', usage: '登记一个中断处理入口' },
    '中断向量': { name: '中断向量号（Interrupt Vector）', desc: 'CPU 用来索引 IDT 的中断编号(0~255)，每个向量对应一个门。', detail: '前 32 个(0~31)是 CPU 异常，PIC 把硬件 IRQ 重映射到 0x20 起，0x80 是系统调用；本课填满 512 项表。', usage: '定位 IDT 中的处理程序' },
    'IRQ': { name: 'IRQ（硬件中断请求）', desc: '外部设备(时钟、键盘、磁盘等)向 CPU 发出的中断请求信号。', detail: '先经 PIC 汇集并重映射成向量号，再由 IDT 找到处理程序；64 位版把开关掩码逻辑拆进独立 irq.c。', usage: '硬件异步通知 CPU' },
    'PIC': { name: 'PIC（可编程中断控制器）', desc: '8259 芯片，把多路硬件 IRQ 汇集并按优先级转交给 CPU。', detail: '主从两片级联，需向 0x20/0xA0 写 ICW 把中断号重映射到 0x20/0x28，避免与 CPU 异常号冲突。', usage: '管理硬件中断、重映射 IRQ' },
    'EOI': { name: 'EOI（中断结束信号）', desc: '中断处理完后向 PIC 发的「结束」通知，通常是 outb(0x20, 0x20)。', detail: '不发 EOI，PIC 会认为该中断还在处理，之后再也不转发同线 IRQ；是中断处理的必要收尾。', usage: '通知 PIC 可继续转发中断' },
    'int 0x80': { name: 'int 0x80（系统调用中断）', desc: 'PeachOS 约定的系统调用入口中断号，用户态触发后陷入内核。', detail: '在 IDT 把 0x80 门 DPL 设为 3 允许 Ring3 调用；64 位约定 rax 放命令号、参数压栈。', usage: '发起系统调用' },

    // —— 内存管理 ——
    '多堆': { name: '多堆（Multiheap）', desc: '64 位把多个不连续的物理内存段各做一个 heap 串成链表统一管理。', detail: 'multiheap_alloc 逐堆尝试分配；大块失败时还能用分页把多个物理碎片映射成连续虚址，是相对 32 位单堆的升级。', usage: '管理分散的大块物理内存' },
    '内核堆': { name: '内核堆（Kernel Heap）', desc: '内核里可动态切分的内存，提供 kmalloc/kzalloc/kfree。', detail: '用占用表标记每个块是否被占用；64 位版在其之上再封装多堆应对内存段不连续。', usage: '内核动态分配数据结构' },
    '虚拟地址': { name: '虚拟地址（Virtual Address）', desc: '程序看到的地址，需经四级页表翻译成物理地址才能访问内存。', detail: '每个进程一套映射，相同虚拟地址在不同进程可指向不同物理页，实现隔离。', usage: '进程内的统一编址' },
    '48位虚址': { name: '48 位虚址翻译', desc: '长模式实际使用 48 位虚拟地址，按 9+9+9+9+12 位拆成四级索引加页内偏移。', detail: '(va>>39/30/21/12)&0x1FF 分别取 PML4/PDPT/PD/PT 索引，低 12 位是页内偏移。', usage: '四级分页的地址拆分规则' },
    '页表项': { name: '页表项（Page Table Entry）', desc: '页表最末级的一项，含物理页帧地址与 present/rw/user 等标志位。', detail: 'paging_map 沿四级表逐级建表，最终在 PT 项填物理页地址与权限位；缺 present 会触发缺页。', usage: '虚拟页到物理页的最终映射' },
    'invlpg': { name: 'invlpg（TLB 失效指令）', desc: '使某个虚址对应的 TLB 缓存项失效，强制 CPU 下次重新查页表。', detail: 'paging_invalidate_tlb_entry 执行 invlpg [addr]；动态改了映射后必须调用，否则 CPU 继续用旧的虚实映射缓存。', usage: '页表修改后刷新缓存' },
    'TLB': { name: 'TLB（地址翻译缓存）', desc: '缓存最近的虚址→物理址映射，命中后无需再走四级查表，加速访问。', detail: '改了页表后旧缓存仍在，需用 invlpg 让对应项失效，保证映射修改即时生效。', usage: '加速地址翻译' },

    // —— 图形子系统 ——
    'framebuffer': { name: 'framebuffer（帧缓冲/像素显存）', desc: 'UEFI 提供的一大块像素内存，写某像素即显示到屏幕，取代文本模式。', detail: '每像素含 RGB 分量(常 4 字节)，按 (y×每行像素数+x) 寻址；基址需先映射进页表才能写。', usage: '64 位图形输出的物理基础' },
    '像素': { name: '像素（Pixel）', desc: 'framebuffer 的最小绘制单元，由红绿蓝分量组成的一个点。', detail: 'graphics_draw_pixel 边界检查后写本地像素缓冲对应下标，所有更高层绘制最终都落到它。', usage: '图形绘制的最小单位' },
    'RGB': { name: 'RGB（红绿蓝像素分量）', desc: '一个像素由红、绿、蓝三个颜色分量组合而成。', detail: '内核按 framebuffer 的像素格式组装 RGB 值写入显存，决定该点显示的颜色。', usage: '表示像素颜色' },
    '位图字体': { name: '位图字体（Bitmap Font）', desc: '把字符用像素位图表示：置位的 bit 画点，拼成字形。', detail: 'font_load 从 BMP 字体图按字符网格逐像素提取生成每字符位图，font_draw 逐 bit 检查置位处画像素。', usage: '在图形界面渲染文字' },
    '图形终端': { name: '图形终端（Graphics Terminal）', desc: '在 framebuffer 上划一块区域模拟文本终端，记录字体与光标行列。', detail: 'terminal_write 按字体宽高把光标换算成绝对像素坐标，font_draw 画字符并处理换行回卷，让内核在像素屏上输出文字。', usage: '图形界面下的文本输出' },

    // —— 磁盘与 GPT ——
    'ATA': { name: 'ATA（磁盘控制器）', desc: '硬盘接口标准，CPU 通过 0x1F0-0x1F7 端口向其发命令、读写扇区。', detail: '流程：选盘、发 LBA 与扇区数、发读命令 0x20、轮询 BSY/DRQ、insw 读 256 字×N。', usage: '内核读取磁盘扇区的物理层' },
    'LBA': { name: 'LBA（逻辑块寻址）', desc: '把磁盘扇区从 0 开始线性编号的寻址方式，取代老式 CHS。', detail: 'disk_read_sector 把 LBA 拆进端口寄存器即可定位扇区；分区读取再加上 starting_lba 得绝对扇区。', usage: '按编号读取磁盘扇区' },
    '扇区': { name: '扇区（Sector）', desc: '磁盘最小的读写单位，通常 512 字节。', detail: '引导扇区、GPT 头、FAT 表、文件数据都以扇区为基本块；磁盘流在它之上提供字节级读取。', usage: '磁盘 I/O 的基本单位' },
    '簇': { name: '簇（Cluster）', desc: '文件系统分配空间的最小单位，由若干连续扇区组成。', detail: 'FAT16 用簇链(每个簇指向下一个簇)把分散的簇串成完整文件，>=0xFFF8 表示链尾。', usage: 'FAT 文件系统的分配单位' },
    'GPT': { name: 'GPT（GUID 分区表）', desc: '现代磁盘分区方案，LBA1 起 GPT 头 + 分区项数组，取代 MBR。', detail: '校验 \'EFI PART\' 签名，默认 128 个分区项、用 128 位 GUID 标识；本课把每个非空分区挂为虚拟盘。', usage: '识别并管理多分区磁盘' },
    '分区': { name: '分区（Partition）', desc: '磁盘上划出的一段连续扇区区域，GPT 下每个分区挂成一块独立虚拟盘。', detail: 'disk_create_new 按分区项的 starting/ending_lba 创建 PARTITION 类型盘；相对寻址 starting_lba+lba 隔离访问。', usage: '把磁盘划成多个独立存储区' },
    '磁盘流': { name: '磁盘流（Disk Stream）', desc: '建在块设备之上的字节级读取接口，屏蔽 512 字节扇区边界。', detail: 'diskstreamer_read 把任意字节偏移拆成扇区+偏移，跨扇区递归续读，让 GPT/FAT 能按字节读结构体。', usage: '按字节读取磁盘、跨扇区拼接' },

    // —— 文件系统 ——
    'VFS': { name: 'VFS（虚拟文件系统层）', desc: '统一的文件接口层，对外暴露 fopen/fread/fseek/fstat/fclose，下接多种文件系统。', detail: '用函数指针把 fat16 等驱动注册进 filesystems[]，fs_resolve 挑出能识别该盘的驱动。', usage: '一套接口调用任意文件系统' },
    'FAT16': { name: 'FAT16（文件分配表文件系统）', desc: '用一张「簇→下一簇」链表组织文件的简单文件系统。', detail: 'fat16_resolve 校验引导扇区扩展头签名 0x29 识别磁盘，沿簇链读文件，并注册进 VFS；支持多分区。', usage: 'PeachOS 的具体磁盘文件系统' },
    '路径解析器': { name: '路径解析器（Path Parser）', desc: '把形如 "0:/dir/file" 或 "@:/file" 的路径拆成「驱动号 + 路径段链表」。', detail: '@ 解析为主文件系统盘；解析出的路径段供 VFS/FAT16 逐级在目录中查找目标文件，是 fopen 第一步。', usage: 'fopen 定位文件的第一步' },
    '文件描述符': { name: '文件描述符（File Descriptor）', desc: '打开文件后内核返回的整数句柄，索引到一张描述符表。', detail: '从 1 起分配；后续 fread/fseek/fstat/fclose 都用它找到对应文件与驱动。', usage: '标识与操作已打开的文件' },

    // —— 任务与进程 ——
    '进程': { name: '进程（Process）', desc: '资源容器，持有独立四级页表、程序映像、栈、打开的文件与关联任务。', detail: 'process_load_for_slot 读程序、建独立页表、映射内存、创建任务，是「磁盘程序→可运行进程」的总装。', usage: '组织一个程序运行所需的全部资源' },
    '任务': { name: '任务（Task）', desc: '真正被调度执行的执行流，保存一整套 64 位寄存器现场与所属进程指针。', detail: 'task 含 rip/rsp/rflags/cs/ss/rax~rsi 与 r8~r15 现场，链入任务链表；多任务=在多个任务现场间切换。', usage: '调度与上下文切换的单位' },
    'r8~r15': { name: 'r8~r15（64 位新增通用寄存器）', desc: 'x86-64 相对 32 位新增的八个 64 位通用寄存器。', detail: '使通用寄存器从 8 个增至 16 个；64 位任务现场比 32 位多保存这八个，调用约定也用 r8/r9 传第 5、6 个参数。', usage: '扩充寄存器、加速函数调用' },
    '上下文切换': { name: '上下文切换（Context Switch）', desc: '保存当前任务的寄存器现场、恢复下一个任务现场，从而切换执行流。', detail: 'task_switch 设 current_task 并 paging_switch 切到目标进程页表(换 CR3)，再 task_return 恢复现场，是多任务核心。', usage: '多任务并发的底层机制' },
    '系统调用': { name: '系统调用（System Call）', desc: '用户态请求内核代办特权操作(打印、申请内存、读键等)的受控机制。', detail: '用户把命令号放 rax、参数压栈、int 0x80 陷入；内核切内核页表、查命令表执行后用 rax 返回结果。', usage: '用户程序使用内核服务' },
    '用户态': { name: '用户态（Userland）', desc: '程序在 Ring3 受限运行的状态，不能直接访问硬件，需经系统调用进内核。', detail: '与内核态(Ring0)隔离，是 TSS、任务切换、系统调用存在的根本原因；内核用 iretq 降到这一级。', usage: '运行不可信用户程序' },

    // —— ELF64 与用户程序 ——
    'ELF64': { name: 'ELF64（64 位可执行格式）', desc: '64 位可执行文件格式：ELF 头(魔数+64 位入口)+程序头表+段。', detail: '加载器校验魔数 0x7F"ELF" 与 ELFCLASS64，按 e_phoff 读程序头，把 PT_LOAD 段映射到虚拟地址；只接受 64 位 ELF。', usage: '加载结构化的 64 位用户程序' },
    '程序头表': { name: '程序头表（Program Header Table）', desc: 'ELF 中描述「哪些段要加载、装到哪个虚拟地址、什么权限」的表。', detail: '加载器遍历 e_phnum 个程序头挑出 PT_LOAD 段，按 p_vaddr/p_memsz/p_flags 映射，可写段加 RW，bss 清零。', usage: 'ELF 加载时的段映射依据' },
    '入口地址': { name: '入口地址（Entry Point）', desc: 'ELF 头里的 e_entry，程序开始执行的第一条指令的虚拟地址。', detail: '加载完成后内核把任务的 rip 设为它，iretq 后 CPU 从这里开始跑用户代码。', usage: '设置进程起始执行点' },
    '标准库': { name: '标准库（stdlib）', desc: '用户态的 C 库，把系统调用包装成 print、malloc、free、fopen 等顺手函数。', detail: '用汇编 peachos.asm 把命令号放 rax、参数压栈、int 0x80 封装系统调用，再用 C 实现 itoa、printf 等。', usage: '让用户程序方便地用内核服务' },
    'System V AMD64': { name: 'System V AMD64（64 位调用约定）', desc: 'x86-64 的标准函数调用约定：前六个参数经寄存器传递，返回值在 rax。', detail: '前六参依次走 rdi/rsi/rdx/rcx/r8/r9，多出的才压栈；内核 C 函数与汇编底座都按它取参(如首参在 rdi)。', usage: '64 位函数传参与返回规范' },
    'Shell': { name: 'Shell（命令行界面）', desc: '常驻用户程序：打印提示符→读一行命令→交给系统调用加载并运行对应程序→循环。', detail: '跑在 Ring3，依赖 readline 读输入、print 输出与「运行系统命令」系统调用，是人机交互门面。', usage: '运行其他程序的命令行' },
    'iretq': { name: 'iretq（64 位中断返回）', desc: '长模式的中断返回指令，按栈上 SS/RSP/RFLAGS/CS/RIP 帧恢复执行。', detail: 'task_return 在栈上伪造用户 ss/rsp/rflags/cs(0x2B)/rip，恢复通用寄存器后 iretq 一步降到 Ring3 跑用户代码。', usage: '内核态降权返回用户态' },

    // —— 容器·键盘·收尾 ——
    'vector': { name: 'vector（动态数组容器）', desc: '64 位版新增的通用动态数组，按元素大小存储，不够时 krealloc 扩容。', detail: 'lib/vector 被磁盘/进程/图形子系统广泛复用；push 末尾追加并按需扩容，扩容会使旧指针失效故 at 返回拷贝值。', usage: '内核里的通用动态容器' },
    '环形缓冲': { name: '环形缓冲（Ring Buffer）', desc: '首尾相接的固定大小队列，键盘中断写入、用户读取各持一指针。', detail: '每个进程有自己的键盘环形缓冲：push 写 tail、pop 读 head，按大小取模回绕，避免快速输入丢键。', usage: '缓存键盘输入字符' },
    '时钟中断': { name: '时钟中断（Timer Interrupt）', desc: '定时器周期性产生的硬件中断(0x20)，用作多任务抢占式调度的节拍。', detail: 'idt_clock 每次触发先发 EOI，再 task_next() 切到下一个任务，是时间片轮转的心跳。', usage: '驱动多任务时间片轮转' },
    '调度': { name: '调度（Scheduling）', desc: '内核决定接下来运行哪个任务，并在任务现场之间切换。', detail: '配合时钟中断在多个任务间轮转，保存/恢复 64 位寄存器现场并切换 CR3(页表)。', usage: '实现多任务并发' },
    '多任务': { name: '多任务（Multitasking）', desc: '内核在多个任务的寄存器现场间快速切换，使多个程序看起来同时运行。', detail: '每个任务独立现场+独立四级页表，靠时钟中断驱动调度，是整门课的收束高潮。', usage: '同时运行多个用户程序' },

    // —— 学习路线 seq-tag 模块名专用 ——
    '引导与 long mode 之路': { name: '模块一 · 引导与 long mode 之路', desc: '从上电到进入 long mode 的引导阶段：实模式初始化、E820 探测、保护模式中转。', detail: '对应 boot.asm/kernel.asm：清段建栈、开 A20、int 0x15 探测内存、铺最小 GDT、切 32 位再准备进 64 位。', usage: '64 位内核启动的第一阶段' },
    '进入 64 位长模式': { name: '模块二 · 进入 64 位长模式', desc: '建初始四级页表、写 CR3、开 CR4.PAE，正式以 64 位代码执行并跳进 C。', detail: '用 2MB 大页恒等映射首 1GB，long_mode_entry 换 CR3 加载 64 位 GDT，retfq 刷新 CS 后 jmp kernel_main。', usage: '切入 64 位运行环境' },
    '64 位 GDT 与段': { name: '模块三 · 64 位 GDT 与段', desc: '铺设 long mode 代码/数据段、用户段与 64 位 TSS 描述符。', detail: '64 位代码段置 L 位、用户段 DPL=3，TSS 描述符占两个表项；ltr 加载 TSS 为降权到 Ring3 备好内核栈。', usage: '建立 64 位分段与特权级' },
    '中断系统': { name: '模块四 · 中断系统（IDT / IRQ）', desc: '填 16 字节的 64 位中断门、重映射 PIC、拆出独立 irq.c 管理硬件中断。', detail: 'idt_init 批量填 512 项门、单独设除零与 0x80 门，interrupt_handler 统一分发并发 EOI。', usage: '让 CPU 能响应中断与系统调用' },
    '内存管理': { name: '模块五 · 内存管理（E820 · 四级分页）', desc: '解析 E820 建多堆，实现四级页表的映射、翻译与地址空间切换。', detail: 'paging_map 按四级索引逐级建表，paging_map_to 批量映射，多堆应对物理内存段不连续。', usage: '管理物理内存与虚拟地址空间' },
    '图形子系统': { name: '模块六 · 图形子系统（framebuffer）', desc: '在 UEFI framebuffer 上画像素、加载位图字体、做出图形终端。', detail: 'graphics_setup 备份显存参数与后备缓冲，draw_pixel/paste 合成，font/terminal 在像素屏上输出文字。', usage: '64 位独有的像素图形输出' },
    '磁盘与 GPT 分区': { name: '模块七 · 磁盘与 GPT 分区', desc: '沿 ATA 读扇区，解析 GPT 把各分区挂为虚拟盘，用磁盘流按字节读。', detail: 'gpt_init 校验 \'EFI PART\' 头，遍历分区项创建 PARTITION 虚拟盘，disk_read_block 按相对 LBA 隔离访问。', usage: '识别并访问多分区磁盘' },
    '文件系统': { name: '模块八 · 文件系统（VFS · FAT16）', desc: '盖 VFS、实现 FAT16、写路径解析器，跑通跨分区 fopen/fread。', detail: 'fs_resolve 挑驱动，pathparser 拆路径，fat16 沿簇链读文件，文件描述符标识打开的文件。', usage: '在分区之上组织与读取文件' },
    '任务与进程': { name: '模块九 · 任务与进程', desc: '定义保存 r8~r15 现场的 64 位任务与持有独立页表的进程，实现上下文切换。', detail: 'task_save_state 存现场、task_return 用 iretq 降权，process 总装磁盘程序，跨页表安全取用户参数。', usage: '把程序变成可调度的执行流' },
    '系统调用与用户态': { name: '模块十 · 系统调用与用户态', desc: '开通 int 0x80 门、注册命令表，让用户程序请内核加载程序、读文件等。', detail: 'isr80h_handler 切内核页表、查 isr80h_commands[] 分发，结果经 rax 返回；命令含进程加载、退出等。', usage: '用户态与内核的受控边界' },
    'ELF64 加载与用户程序': { name: '模块十一 · ELF64 加载与用户程序', desc: '写 ELF64 加载器与 stdlib，做出 Shell，用 iretq 首次降到 Ring3。', detail: 'elf_load 校验并处理程序头，process_map_elf 映射各段，kernel_main 末尾加载 @:/blank.elf 跑首个进程。', usage: '加载并运行 64 位用户程序' },
    '容器·键盘·收尾': { name: '模块十二 · 容器·键盘·收尾', desc: '补上动态数组 vector、键盘环形缓冲与字符串工具，串成可运行内核。', detail: 'lib/vector 被各子系统复用，keyboard 环形缓冲桥接中断与 getkey，kernel_main 总装并跑第一个用户进程。', usage: '收束全课的基础设施' }
};

// 渲染指定 tab：返回 HTML 字符串（与 app.js 中 KnowledgeMap.render(t) 的调用约定一致）
KnowledgeMap.render = function(tab) {
    const fn = KnowledgeMap[tab];
    if (!fn || typeof fn !== 'function') return '<div style="padding:40px;text-align:center;color:var(--text-dim)">未知页签</div>';
    return fn();
};

if (typeof window !== 'undefined') window.KnowledgeMap = KnowledgeMap;
