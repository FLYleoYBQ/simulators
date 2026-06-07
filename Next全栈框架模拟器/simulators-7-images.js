/**
 * 模块七 · 图片与元数据优化 —— 主面板模拟器
 *
 * 对应课程章节：08（next/image 与 Metadata API）。
 * 核心表达手法：不画装饰性飞行小球，而是用「机制对比图 / 尺寸标注 / URL 改写流 / 合并叠加表」
 *               让学习者看清 next/image 与 Metadata API 的真实工作原理。
 *
 * 约定（与 simulators-common.js / utils.js 契约一致）：
 *   - 公共助手 viz / spd / setMetrics / codeHL 已在 simulators-common.js 定义，勿重复定义
 *   - 所有延时用 Utils.State.setTimeout，且数值包 spd()，禁止裸 setTimeout
 *   - 每个函数结尾最后一个 setTimeout 调用 State.setRunning(mod, false) 释放运行锁
 *   - 配色用 CSS 变量：var(--blue/green/yellow/purple/pink/text/text-dim/text-muted/border)
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== 模块内私有视图助手（img 前缀，避免与其他分模块文件冲突） ====================
// 更新底部状态条
function imgStatus(text, color) {
    const el = document.getElementById('img-status');
    if (el) { el.innerHTML = text; el.style.color = color || 'var(--text)'; }
}

// 给某个特性条打勾 ✓ / 打叉 ✗（用于「机制对比」）
function imgMark(id, ok, note) {
    const el = document.getElementById(id);
    if (!el) return;
    const color = ok ? 'var(--green)' : 'var(--pink)';
    el.style.borderColor = color;
    el.style.color = color;
    el.innerHTML = (ok ? '✓ ' : '✗ ') + el.getAttribute('data-label') + (note ? ' <span style="color:var(--text-muted)">' + note + '</span>' : '');
}

// ==================== M7-01 Next Image 组件原理与用法 ====================
Simulators.nextImage = function(mod) {
    const { explain, State } = Utils;

    explain('===== Next Image 组件原理与用法 =====', 'info');
    explain('next/image 的 <Image> 组件替代原生 <img>，自动做四件优化：懒加载、响应式 srcset、格式转换、防布局抖动。', 'info');
    setMetrics('0', '原生 vs next', '对比');

    // 左：原生 <img>（默认全是缺失项）；右：next/image（逐步点亮优化项）
    const features = ['懒加载', '响应式 srcset', '现代格式(WebP/AVIF)', '防布局抖动(CLS)'];
    const leftRows = features.map((f, i) =>
        '<div id="ni-l-' + i + '" data-label="' + f + '" style="border:1px solid var(--border);border-radius:6px;padding:7px 9px;font-size:12px;color:var(--text-muted)">— ' + f + '</div>'
    ).join('');
    const rightRows = features.map((f, i) =>
        '<div id="ni-r-' + i + '" data-label="' + f + '" style="border:1px solid var(--border);border-radius:6px;padding:7px 9px;font-size:12px;color:var(--text-muted)">— ' + f + '</div>'
    ).join('');

    viz(`
        <div style="padding:10px">
            <div style="text-align:center;font-size:13px;color:var(--text);margin-bottom:12px">同一张图：原生 &lt;img&gt; ↔ next/image &lt;Image&gt; 优化能力对比</div>
            <div style="display:flex;gap:12px">
                <div id="ni-native" style="flex:1;border:1px solid var(--border);border-radius:10px;padding:12px;transition:all .3s">
                    <div style="color:var(--text-dim);font-size:13px;font-weight:bold;margin-bottom:8px">🏷️ 原生 &lt;img&gt;</div>
                    <div style="height:60px;border:1px dashed var(--border);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--text-muted);margin-bottom:10px">&lt;img src="/logo.png"&gt;</div>
                    <div style="display:flex;flex-direction:column;gap:6px">${leftRows}</div>
                </div>
                <div id="ni-next" style="flex:1;border:1px solid var(--blue);border-radius:10px;padding:12px;transition:all .3s">
                    <div style="color:var(--blue);font-size:13px;font-weight:bold;margin-bottom:8px">⚡ next/image &lt;Image&gt;</div>
                    <div id="ni-frame" style="height:60px;border:1px dashed var(--blue);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--blue);margin-bottom:10px;transition:all .3s">&lt;Image src={logo}&gt;</div>
                    <div style="display:flex;flex-direction:column;gap:6px">${rightRows}</div>
                </div>
            </div>
            <div id="img-status" style="margin-top:12px;padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备对比…</div>
        </div>`);

    State.setTimeout(() => {
        explain('① 原生 <img> 只是把图片原样塞进页面：首屏外的图也立即下载，不挑尺寸、不换格式。', 'warn');
        codeHL(9);
        for (let i = 0; i < 4; i++) imgMark('ni-l-' + i, false);
        imgStatus('原生 &lt;img&gt;：四项优化全靠你手写，默认都没有', 'var(--pink)');
        setMetrics('1');
    }, spd(600));

    State.setTimeout(() => {
        explain('② 换成 next/image：默认开启「懒加载」，视口外的图延迟到滚动到附近才请求。', 'info');
        codeHL([2, 12]);
        imgMark('ni-r-0', true, '默认开启');
        imgStatus('next/image：① 懒加载 —— 视口外延迟加载，省流量加速首屏', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 它会生成多套尺寸的 srcset，浏览器按屏幕宽度/DPR 挑最合适的那张下载。', 'info');
        codeHL(13);
        imgMark('ni-r-1', true, 'srcset');
        imgStatus('next/image：② 响应式 —— 手机下小图、桌面下大图，不浪费像素', 'var(--blue)');
        setMetrics('3');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 服务端按浏览器支持自动转 WebP / AVIF 等现代格式，体积更小。', 'info');
        codeHL(11);
        imgMark('ni-r-2', true, '自动转换');
        imgStatus('next/image：③ 格式转换 —— 同画质下体积显著更小', 'var(--blue)');
        setMetrics('4');
    }, spd(3900));

    State.setTimeout(() => {
        explain('⑤ 因为知道宽高，会预留占位空间（可配 placeholder="blur" 模糊过渡），避免图片加载完把布局挤动（CLS）。', 'success');
        codeHL(15);
        imgMark('ni-r-3', true, 'blur 占位');
        if (document.getElementById('ni-frame')) document.getElementById('ni-frame').style.background = 'rgba(0,229,255,.12)';
        imgStatus('next/image：④ 防布局抖动 —— 先占位再去模糊，页面不跳动', 'var(--blue)');
        setMetrics('5');
    }, spd(5000));

    State.setTimeout(() => {
        explain('✓ 结论：把 <img> 换成 <Image>，懒加载/响应式/格式转换/防抖动四项优化「开箱即用」。', 'success');
        imgStatus('✓ next/image 用更少代码拿到更好的图片性能', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(6100));
};

// ==================== M7-02 控制尺寸 & priority & 未知尺寸 ====================
Simulators.imageSize = function(mod) {
    const { explain, State } = Utils;

    explain('===== 控制尺寸 & priority & 未知尺寸 =====', 'info');
    explain('next/image 必须知道宽高才能预留空间。来源不同，确定尺寸的方式也不同。', 'info');
    setMetrics('0', '3 种来源', '尺寸');

    viz(`
        <div style="padding:10px">
            <div style="text-align:center;font-size:13px;color:var(--text);margin-bottom:12px">三种图片来源 → 三种确定尺寸的方式</div>
            <div style="display:flex;flex-direction:column;gap:10px">
                <div id="sz-a" style="border:1px solid var(--border);border-radius:10px;padding:10px;display:flex;align-items:center;gap:12px;transition:all .3s">
                    <div style="width:90px;height:54px;border:1px solid var(--green);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--green)">静态导入</div>
                    <div style="flex:1">
                        <div style="font-size:12px;color:var(--text)">① import hero from '@/assets/hero.png'</div>
                        <div id="sz-a-dim" style="font-size:11px;color:var(--text-muted);margin-top:4px">尺寸：待构建分析…</div>
                    </div>
                    <div id="sz-a-prio" style="font-size:11px;color:var(--text-muted);border:1px solid var(--border);border-radius:4px;padding:3px 7px">priority?</div>
                </div>
                <div id="sz-b" style="border:1px solid var(--border);border-radius:10px;padding:10px;display:flex;align-items:center;gap:12px;transition:all .3s">
                    <div style="width:90px;height:54px;border:1px solid var(--yellow);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--yellow)">远程 URL</div>
                    <div style="flex:1">
                        <div style="font-size:12px;color:var(--text)">② src="https://cdn.example.com/p.jpg"</div>
                        <div id="sz-b-dim" style="font-size:11px;color:var(--text-muted);margin-top:4px">尺寸：构建期无法得知 ⚠️</div>
                    </div>
                </div>
                <div id="sz-c" style="border:1px solid var(--border);border-radius:10px;padding:10px;display:flex;align-items:center;gap:12px;transition:all .3s">
                    <div style="width:90px;height:54px;border:1px solid var(--purple);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--purple)">尺寸未知</div>
                    <div style="flex:1">
                        <div style="font-size:12px;color:var(--text)">③ 容器尺寸由 CSS 决定</div>
                        <div id="sz-c-dim" style="font-size:11px;color:var(--text-muted);margin-top:4px">方案：待定…</div>
                    </div>
                </div>
            </div>
            <div id="img-status" style="margin-top:12px;padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备分析…</div>
        </div>`);

    State.setTimeout(() => {
        explain('① 静态导入：构建时 Next 读取本地图片文件，自动解析出真实宽高，无需手写 width/height。', 'info');
        codeHL([3, 9]);
        if (document.getElementById('sz-a')) document.getElementById('sz-a').style.borderColor = 'var(--green)';
        if (document.getElementById('sz-a-dim')) { document.getElementById('sz-a-dim').textContent = '尺寸：自动得到 1600×900（构建期分析）'; document.getElementById('sz-a-dim').style.color = 'var(--green)'; }
        imgStatus('静态导入图：宽高「自带」，最省心', 'var(--green)');
        setMetrics('1');
    }, spd(600));

    State.setTimeout(() => {
        explain('② priority：给首屏关键大图（如 LCP 主视觉）加 priority，Next 会预加载它、跳过懒加载。', 'info');
        codeHL(9);
        if (document.getElementById('sz-a-prio')) { document.getElementById('sz-a-prio').textContent = '✓ priority 预加载'; document.getElementById('sz-a-prio').style.color = 'var(--blue)'; document.getElementById('sz-a-prio').style.borderColor = 'var(--blue)'; }
        imgStatus('priority：首屏关键图提前加载，改善 LCP（懒加载反而会拖慢首屏图）', 'var(--blue)');
        setMetrics('2');
    }, spd(1800));

    State.setTimeout(() => {
        explain('③ 远程图片：构建期拿不到文件，必须由你显式写 width / height，Next 才能据此预留空间。', 'info');
        codeHL([13, 15, 16]);
        if (document.getElementById('sz-b')) document.getElementById('sz-b').style.borderColor = 'var(--yellow)';
        if (document.getElementById('sz-b-dim')) { document.getElementById('sz-b-dim').textContent = '尺寸：手动声明 width={800} height={600}'; document.getElementById('sz-b-dim').style.color = 'var(--yellow)'; }
        imgStatus('远程图：必须显式 width/height（否则报错），数值是「比例 + 预留空间」', 'var(--yellow)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 若远程图既不给 width/height 也不用 fill，会因无法预留空间而报错并造成布局抖动。', 'warn');
        codeHL(12);
        if (document.getElementById('sz-b')) document.getElementById('sz-b').style.boxShadow = '0 0 14px rgba(236,72,153,.35)';
        imgStatus('⚠️ 漏写尺寸 = 编译报错 / 布局抖动，二选一必须给', 'var(--pink)');
        setMetrics('4');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ 尺寸真的未知（如容器自适应）时，用 fill：让图片填满父容器，不再需要 width/height。', 'success');
        codeHL(20);
        if (document.getElementById('sz-c')) document.getElementById('sz-c').style.borderColor = 'var(--purple)';
        if (document.getElementById('sz-c-dim')) { document.getElementById('sz-c-dim').textContent = '方案：fill —— 填满相对定位父容器（下一节详解）'; document.getElementById('sz-c-dim').style.color = 'var(--purple)'; }
        imgStatus('✓ 静态导入自带 / 远程显式声明 / 未知用 fill —— 三选一', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(5100));
};

// ==================== M7-03 fill 属性与 CSS ====================
Simulators.imageFill = function(mod) {
    const { explain, State } = Utils;

    explain('===== fill 属性与 CSS =====', 'info');
    explain('fill 让 <Image> 绝对定位铺满父容器，适合尺寸由 CSS 决定的场景，配 object-fit 控制裁剪。', 'info');
    setMetrics('0', 'fill', 'object-fit');

    viz(`
        <div style="padding:10px">
            <div style="text-align:center;font-size:13px;color:var(--text);margin-bottom:12px">fill：图片填满「相对定位」的父容器</div>
            <div style="display:flex;gap:18px;align-items:center;justify-content:center">
                <div style="text-align:center">
                    <div id="fl-parent" style="position:relative;width:200px;height:160px;border:2px dashed var(--border);border-radius:10px;overflow:hidden;display:flex;align-items:center;justify-content:center;transition:all .3s">
                        <div id="fl-img" style="position:absolute;inset:0;background:linear-gradient(135deg,var(--blue),var(--purple));opacity:0;display:flex;align-items:center;justify-content:center;color:#000;font-size:12px;font-weight:bold;transition:all .4s">&lt;Image fill&gt;</div>
                        <span id="fl-hint" style="font-size:11px;color:var(--text-muted)">父容器 200×160</span>
                    </div>
                    <div id="fl-fitlabel" style="font-size:11px;color:var(--text-muted);margin-top:6px">object-fit: —</div>
                </div>
                <div style="flex:1;max-width:280px;display:flex;flex-direction:column;gap:6px">
                    <div id="fl-c1" style="border:1px solid var(--border);border-radius:6px;padding:7px 9px;font-size:11px;color:var(--text-muted)">① 父容器 position: relative</div>
                    <div id="fl-c2" style="border:1px solid var(--border);border-radius:6px;padding:7px 9px;font-size:11px;color:var(--text-muted)">② &lt;Image fill&gt; 绝对定位铺满</div>
                    <div id="fl-c3" style="border:1px solid var(--border);border-radius:6px;padding:7px 9px;font-size:11px;color:var(--text-muted)">③ sizes 告知显示宽度</div>
                    <div id="fl-c4" style="border:1px solid var(--border);border-radius:6px;padding:7px 9px;font-size:11px;color:var(--text-muted)">④ object-fit 控制裁剪</div>
                </div>
            </div>
            <div id="img-status" style="margin-top:12px;padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备演示…</div>
        </div>`);

    const litRow = (id, color) => {
        const el = document.getElementById(id);
        if (el) { el.style.borderColor = color; el.style.color = color; }
    };

    State.setTimeout(() => {
        explain('① 前提：父容器必须有定位（position: relative）和确定的尺寸，fill 的图才知道铺多大。', 'info');
        codeHL(7);
        litRow('fl-c1', 'var(--green)');
        if (document.getElementById('fl-parent')) document.getElementById('fl-parent').style.borderColor = 'var(--green)';
        imgStatus('父容器：position: relative + 明确宽高，是 fill 的「画布」', 'var(--green)');
        setMetrics('1');
    }, spd(600));

    State.setTimeout(() => {
        explain('② 加上 fill：不写 width/height，图片用绝对定位铺满整个父容器（inset: 0）。', 'info');
        codeHL(11);
        litRow('fl-c2', 'var(--blue)');
        if (document.getElementById('fl-img')) document.getElementById('fl-img').style.opacity = '1';
        if (document.getElementById('fl-hint')) document.getElementById('fl-hint').style.opacity = '0';
        imgStatus('fill：图片 absolute + inset:0，完全铺满父容器', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ fill 模式下浏览器不知道显示宽度，必须配 sizes 提示，才能从 srcset 挑对尺寸。', 'info');
        codeHL(12);
        litRow('fl-c3', 'var(--yellow)');
        imgStatus('sizes="200px"：告诉浏览器实际显示宽度，避免下载过大图', 'var(--yellow)');
        setMetrics('3');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ object-fit: cover —— 等比放大裁剪、填满容器不留白（最常用于封面/头像）。', 'info');
        codeHL(13);
        litRow('fl-c4', 'var(--purple)');
        if (document.getElementById('fl-img')) {
            document.getElementById('fl-img').style.transform = 'scale(1.25)';
            document.getElementById('fl-img').textContent = 'cover（裁剪铺满）';
        }
        if (document.getElementById('fl-fitlabel')) { document.getElementById('fl-fitlabel').textContent = 'object-fit: cover'; document.getElementById('fl-fitlabel').style.color = 'var(--purple)'; }
        imgStatus('object-fit: cover —— 铺满不变形，超出部分被裁掉', 'var(--purple)');
        setMetrics('4');
    }, spd(3900));

    State.setTimeout(() => {
        explain('⑤ 换成 object-fit: contain —— 完整显示整张图、不裁剪，可能在容器内留白。', 'success');
        codeHL(13);
        if (document.getElementById('fl-img')) {
            document.getElementById('fl-img').style.transform = 'scale(0.78)';
            document.getElementById('fl-img').textContent = 'contain（完整留白）';
        }
        if (document.getElementById('fl-fitlabel')) document.getElementById('fl-fitlabel').textContent = 'object-fit: contain';
        imgStatus('✓ fill 铺满父容器，cover 裁剪 / contain 留白由 object-fit 决定', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(5000));
};

// ==================== M7-04 图片 loader 与 Cloudinary ====================
Simulators.imageLoader = function(mod) {
    const { explain, State } = Utils;

    explain('===== 图片 loader 与 Cloudinary =====', 'info');
    explain('自定义 loader 接管「生成图片 URL」这一步：把 src 改写成 Cloudinary 等 CDN 的按需裁剪地址。', 'info');
    setMetrics('0', 'URL 改写', 'loader');

    viz(`
        <div style="padding:10px">
            <div style="text-align:center;font-size:13px;color:var(--text);margin-bottom:12px">自定义 loader：src → Cloudinary 按需裁剪 URL</div>
            <div style="display:flex;align-items:stretch;gap:10px">
                <div id="ld-in" style="flex:1;border:1px solid var(--border);border-radius:10px;padding:10px;transition:all .3s">
                    <div style="font-size:12px;color:var(--blue);font-weight:bold;margin-bottom:8px">📥 loader 入参</div>
                    <div id="ld-args" style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.8">
                        <div>src: <span style="color:var(--text)">"/banner.jpg"</span></div>
                        <div id="ld-w">width: <span style="color:var(--text-muted)">?</span></div>
                        <div>quality: <span style="color:var(--text)">auto</span></div>
                    </div>
                </div>
                <div style="width:50px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:18px">→</div>
                <div id="ld-fn" style="flex:1;border:1px solid var(--border);border-radius:10px;padding:10px;transition:all .3s">
                    <div style="font-size:12px;color:var(--yellow);font-weight:bold;margin-bottom:8px">⚙️ cloudinaryLoader</div>
                    <div id="ld-params" style="display:flex;flex-wrap:wrap;gap:5px"></div>
                </div>
            </div>
            <div style="text-align:center;color:var(--text-muted);margin:8px 0">↓ 拼接返回</div>
            <div id="ld-url" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px;color:var(--text-muted);word-break:break-all;transition:all .3s">最终 URL：待生成…</div>
            <div id="img-status" style="margin-top:12px;padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备改写…</div>
        </div>`);

    const addParam = (text, color) => {
        const box = document.getElementById('ld-params');
        if (!box) return;
        const e = document.createElement('span');
        e.className = 'data-in';
        e.style.cssText = 'background:rgba(234,179,8,.15);border:1px solid ' + color + ';color:' + color + ';border-radius:4px;padding:3px 7px;font-family:var(--mono);font-size:11px';
        e.textContent = text;
        box.appendChild(e);
    };

    State.setTimeout(() => {
        explain('① 给 <Image> 传 loader 属性，就用我们的函数取代 Next 默认的图片优化器。', 'info');
        codeHL(14);
        if (document.getElementById('ld-fn')) document.getElementById('ld-fn').style.borderColor = 'var(--yellow)';
        imgStatus('loader={cloudinaryLoader}：把「生成图片 URL」交给自定义函数', 'var(--yellow)');
        setMetrics('1');
    }, spd(600));

    State.setTimeout(() => {
        explain('② 浏览器要某个宽度的图时，Next 就以 {src, width, quality} 调用 loader（width 随响应式变化）。', 'info');
        codeHL(5);
        if (document.getElementById('ld-in')) document.getElementById('ld-in').style.borderColor = 'var(--blue)';
        if (document.getElementById('ld-w')) document.getElementById('ld-w').innerHTML = 'width: <span style="color:var(--text)">800</span>';
        imgStatus('loader 入参：{ src, width, quality } —— width 由响应式 srcset 驱动', 'var(--blue)');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 函数把这些值拼成 Cloudinary 的转换参数：f_auto 自动格式、c_limit 限宽、w_ 宽度、q_ 质量。', 'info');
        codeHL([6, 7]);
        addParam('f_auto', 'var(--yellow)');
        State.setTimeout(() => addParam('c_limit', 'var(--yellow)'), spd(250));
        State.setTimeout(() => addParam('w_800', 'var(--green)'), spd(500));
        State.setTimeout(() => addParam('q_auto', 'var(--yellow)'), spd(750));
        imgStatus('拼装转换参数：f_auto,c_limit,w_800,q_auto', 'var(--yellow)');
        setMetrics('3');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 返回最终 URL：把参数嵌进 Cloudinary 的 /upload/ 路径，再接上原始 src。', 'success');
        codeHL(8);
        if (document.getElementById('ld-url')) {
            document.getElementById('ld-url').innerHTML = 'https://res.cloudinary.com/demo/image/upload/<span style="color:var(--green)">f_auto,c_limit,w_800,q_auto</span>/banner.jpg';
            document.getElementById('ld-url').style.borderColor = 'var(--green)';
            document.getElementById('ld-url').style.color = 'var(--text)';
        }
        imgStatus('返回改写后的 CDN URL —— 浏览器直接向 Cloudinary 请求', 'var(--green)');
        setMetrics('4');
    }, spd(4200));

    State.setTimeout(() => {
        explain('⑤ Cloudinary 按 URL 里的参数实时裁剪/转码并经 CDN 返回，图片优化彻底交给第三方。', 'success');
        codeHL(1);
        imgStatus('✓ 自定义 loader = 用 URL 约定把优化外包给图片 CDN', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(5400));
};

// ==================== M7-05 静态/动态/布局元数据 metadata ====================
Simulators.metadataSim = function(mod) {
    const { explain, State } = Utils;

    explain('===== 静态/动态/布局元数据 metadata =====', 'info');
    explain('Metadata API 有三种写法：布局 metadata（基底）、页面 metadata（静态覆盖）、generateMetadata（动态生成）。', 'info');
    setMetrics('0', '布局/页面/动态', '合并');

    viz(`
        <div style="padding:10px">
            <div style="text-align:center;font-size:13px;color:var(--text);margin-bottom:12px">metadata 自上而下合并，子页同名字段覆盖父级</div>
            <div style="display:flex;gap:10px">
                <div style="flex:1;display:flex;flex-direction:column;gap:8px">
                    <div id="md-layout" style="border:1px solid var(--border);border-radius:8px;padding:9px;transition:all .3s">
                        <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:5px">① layout.js · 布局 metadata（基底）</div>
                        <div id="md-layout-body" style="font-family:var(--mono);font-size:10.5px;color:var(--text-muted);line-height:1.7">等待解析…</div>
                    </div>
                    <div id="md-page" style="border:1px solid var(--border);border-radius:8px;padding:9px;transition:all .3s">
                        <div style="font-size:11px;color:var(--green);font-weight:bold;margin-bottom:5px">② page.js · 页面 metadata（静态覆盖）</div>
                        <div id="md-page-body" style="font-family:var(--mono);font-size:10.5px;color:var(--text-muted);line-height:1.7">等待解析…</div>
                    </div>
                    <div id="md-gen" style="border:1px solid var(--border);border-radius:8px;padding:9px;transition:all .3s">
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:5px">③ [slug]/page.js · generateMetadata（动态）</div>
                        <div id="md-gen-body" style="font-family:var(--mono);font-size:10.5px;color:var(--text-muted);line-height:1.7">等待解析…</div>
                    </div>
                </div>
                <div style="width:40px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:18px">⇒</div>
                <div id="md-result" style="flex:1;border:1px solid var(--yellow);border-radius:8px;padding:10px;transition:all .3s">
                    <div style="font-size:11px;color:var(--yellow);font-weight:bold;margin-bottom:6px">🧩 合并后输出到 &lt;head&gt;</div>
                    <div id="md-head" style="font-family:var(--mono);font-size:10.5px;color:var(--text-dim);line-height:1.9">尚未合并…</div>
                </div>
            </div>
            <div id="img-status" style="margin-top:12px;padding:8px 12px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;color:var(--text)">准备合并…</div>
        </div>`);

    State.setTimeout(() => {
        explain('① 布局 metadata 是基底：导出 metadata 对象，作用于其下所有页面（title 可用 template 模板套壳）。', 'info');
        codeHL([2, 3, 4]);
        if (document.getElementById('md-layout')) document.getElementById('md-layout').style.borderColor = 'var(--purple)';
        if (document.getElementById('md-layout-body')) document.getElementById('md-layout-body').innerHTML = "title.template: '%s | My Site'<br>title.default: 'My Site'<br>description: '...站点'";
        if (document.getElementById('md-head')) document.getElementById('md-head').innerHTML = '&lt;title&gt;My Site&lt;/title&gt;<br>&lt;meta name="description" content="...站点"&gt;';
        imgStatus('布局 metadata：所有子页共享的基底（title 模板 + 默认描述）', 'var(--purple)');
        setMetrics('1');
    }, spd(600));

    State.setTimeout(() => {
        explain('② 页面静态 metadata：再导出一个 metadata 对象，与布局「合并」，同名字段「覆盖」布局的值。', 'info');
        codeHL([8, 9]);
        if (document.getElementById('md-page')) document.getElementById('md-page').style.borderColor = 'var(--green)';
        if (document.getElementById('md-page-body')) document.getElementById('md-page-body').innerHTML = "title: 'Blog'  // 覆盖 title";
        imgStatus('页面 metadata：title 覆盖布局；description 未写则继承布局', 'var(--green)');
        setMetrics('2');
    }, spd(1800));

    State.setTimeout(() => {
        explain('③ 模板生效：布局的 title.template 把页面 title 套成 "Blog | My Site"，description 沿用布局基底。', 'success');
        codeHL(3);
        if (document.getElementById('md-head')) document.getElementById('md-head').innerHTML = '&lt;title&gt;<span style="color:var(--green)">Blog | My Site</span>&lt;/title&gt;<br>&lt;meta name="description" content="...站点"&gt; <span style="color:var(--text-muted)">(继承)</span>';
        imgStatus("套模板：'Blog' →(template '%s | My Site')→ 'Blog | My Site'", 'var(--green)');
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 动态路由用 generateMetadata：在运行时按 params 取数据，返回的对象同样并入合并结果。', 'info');
        codeHL([13, 14]);
        if (document.getElementById('md-gen')) document.getElementById('md-gen').style.borderColor = 'var(--blue)';
        if (document.getElementById('md-gen-body')) document.getElementById('md-gen-body').innerHTML = "async generateMetadata({params})<br>→ title: post.title (运行时取数据)";
        if (document.getElementById('md-head')) document.getElementById('md-head').innerHTML = '&lt;title&gt;<span style="color:var(--blue)">我的第一篇文章 | My Site</span>&lt;/title&gt;<br>&lt;meta name="description" content="...站点"&gt;';
        imgStatus('generateMetadata：按 slug 取文章标题，动态生成 title', 'var(--blue)');
        setMetrics('4');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ 同样能输出 openGraph 等社交字段，最终全部并入 <head>，供 SEO 与分享卡片使用。', 'success');
        codeHL(17);
        if (document.getElementById('md-head')) document.getElementById('md-head').innerHTML += '<br>&lt;meta property="og:image" content="<span style="color:var(--pink)">/cover.jpg</span>"&gt;';
        if (document.getElementById('md-result')) document.getElementById('md-result').style.boxShadow = '0 0 14px rgba(234,179,8,.3)';
        imgStatus('✓ 布局基底 + 页面/动态覆盖 = 合并后的最终 &lt;head&gt;', 'var(--green)');
        State.setRunning(mod, false);
    }, spd(5200));
};
