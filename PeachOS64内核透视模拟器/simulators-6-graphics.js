/**
 * 模块六 · 图形子系统（framebuffer）—— 主面板模拟器（64 位亮点）
 *
 * 知识点（与 data.js graphics.topics 的 simulate 字段一一对应）：
 *   framebufferIntro / graphicsSetup / drawPixel / pasteFramebuffer /
 *   fontLoad / fontDraw / terminalCreate / terminalWrite
 *
 * 64 位用「像素 framebuffer」取代 32 位 0xB8000 文本显存，故本模块用
 * 像素网格 / 字体位图方块来可视化，体现图形子系统亮点。
 * codeHL(n) 对齐 codes/code-6-graphics.js 对应 code 字符串的「面板相对行号」。
 * DOM id 一律用 gfx- 前缀，避免与其他模块冲突。
 */

// ===== M6-01 UEFI framebuffer 原理（概念课）=====
Simulators.framebufferIntro = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== UEFI framebuffer 原理 =====', 'info');
    explain('64 位屏幕是「像素 framebuffer」，每像素含 RGB 分量（4 字节）。', 'info');
    explain('写某像素 = 给 framebuffer[(y×pixels_per_scanline)+x] 赋值。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">像素网格（每格 = 一个 RGB 像素）vs 32 位 0xB8000 文本</div>
            <div id="gfx-grid" style="display:grid;grid-template-columns:repeat(12,1fr);gap:2px;margin-bottom:12px;max-width:360px"></div>
            <div id="gfx-addr" style="font-family:var(--mono);font-size:11px;color:var(--blue);margin-bottom:8px;min-height:16px"></div>
            <div id="gfx-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备点亮像素…</div>
        </div>`);
    const COLS = 12, ROWS = 6;
    if ($('gfx-grid')) {
        let h = '';
        for (let i = 0; i < COLS * ROWS; i++) h += `<div id="gfx-px-${i}" style="aspect-ratio:1;background:rgba(0,0,0,.5);border:1px solid var(--border);border-radius:2px;transition:all .25s"></div>`;
        $('gfx-grid').innerHTML = h;
    }
    setMetrics(0, `${COLS}×${ROWS}`, '4 B/像素');
    const targets = [
        { x: 2, y: 1, c: 'var(--red)', n: 'RGB(红)' },
        { x: 6, y: 2, c: 'var(--green)', n: 'RGB(绿)' },
        { x: 9, y: 4, c: 'var(--blue)', n: 'RGB(蓝)' }
    ];
    const steps = [
        { hl: [2, 7], t: '像素结构体：blue/green/red/reserved 共 4 字节' },
        { hl: [10, 11], t: 'framebuffer 是线性像素内存 + pixels_per_scanline' },
        { hl: [16], t: '写像素 = framebuffer[(y×scanline)+x] = color' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        if ($('gfx-status')) $('gfx-status').textContent = s.t;
        setMetrics(i + 1, `${COLS}×${ROWS}`, '4 B/像素');
    }, spd(500 + i * 800)));
    targets.forEach((t, i) => State.setTimeout(() => {
        const idx = t.y * COLS + t.x;
        const el = $('gfx-px-' + idx);
        if (el) { el.style.background = t.c; el.style.borderColor = t.c; el.classList.add('node-flash'); }
        if ($('gfx-addr')) $('gfx-addr').textContent = `framebuffer[(${t.y}×${COLS})+${t.x}] = ${t.n}`;
        flyBall($('gfx-grid'), { dir: 'l2r', label: '•', color: t.c, dur: '0.5s' });
    }, spd(2900 + i * 700)));
    State.setTimeout(() => {
        explain('✓ framebuffer 让内核能画任意像素，是 32 位文本模式的彻底升级。', 'success');
        if ($('gfx-status')) $('gfx-status').textContent = '✓ 像素寻址原理已演示';
        codeHL();
        State.setRunning(mod, false);
    }, spd(2900 + targets.length * 700 + 400));
};

// ===== M6-02 初始化图形系统 graphics_setup（src/graphics/graphics.c）=====
Simulators.graphicsSetup = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 初始化图形系统 graphics_setup =====', 'info');
    explain('保存真实 framebuffer 参数，分配后备缓冲并映射到真实显存。', 'info');
    explain('再建 children 向量、清屏、加载图像格式，是一切绘制的前提。', 'info');
    viz(`
        <div style="padding:16px">
            <div id="gfx-steps" style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px"></div>
            <div style="font-size:11px;color:var(--text-dim);margin-bottom:4px">后备缓冲 → 真实显存（清屏）</div>
            <div id="gfx-grid" style="display:grid;grid-template-columns:repeat(12,1fr);gap:2px;margin-bottom:10px;max-width:360px"></div>
            <div id="gfx-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">图形系统启动…</div>
        </div>`);
    const labels = ['保存真实 framebuffer 参数', '分配后备缓冲 + children 向量', 'paging_map_to 映射到真实显存', '逐像素清屏', '加载图像格式 + redraw'];
    if ($('gfx-steps')) {
        $('gfx-steps').innerHTML = labels.map((l, i) =>
            `<div id="gfx-st-${i}" style="padding:7px 10px;background:rgba(0,0,0,.3);border-left:3px solid var(--border);border-radius:0 6px 6px 0;font-size:11px;opacity:.4;transition:all .3s">${i + 1}. ${l}</div>`).join('');
    }
    const COLS = 12, ROWS = 4;
    if ($('gfx-grid')) {
        let h = '';
        for (let i = 0; i < COLS * ROWS; i++) h += `<div id="gfx-px-${i}" style="aspect-ratio:1;background:rgba(34,197,94,.25);border:1px solid var(--border);border-radius:2px;transition:all .25s"></div>`;
        $('gfx-grid').innerHTML = h;
    }
    setMetrics(0, 0, 'O(像素)');
    const steps = [
        { hl: [8, 13], t: '记录 framebuffer 基址/分辨率/scanline' },
        { hl: [16, 19], t: 'kzalloc 后备缓冲、本地 pixels、children 向量' },
        { hl: [24, 25], t: 'paging_map_to 把后备缓冲映射到真实显存' },
        { hl: [29, 33], t: '双层循环逐像素写黑（清屏）' },
        { hl: [38, 39], t: 'graphics_image_formats_init + graphics_redraw_all' }
    ];
    steps.forEach((s, i) => State.setTimeout(() => {
        explain(`${i + 1}. ${s.t}`, 'info');
        codeHL(s.hl);
        const st = $('gfx-st-' + i);
        if (st) { st.style.opacity = '1'; st.style.borderLeftColor = 'var(--blue)'; st.style.background = 'rgba(0,229,255,.1)'; }
        if (i === 2) flyBall($('gfx-grid'), { dir: 'l2r', label: 'map', color: 'var(--purple)', dur: '0.7s' });
        if (i === 3) {
            for (let p = 0; p < COLS * ROWS; p++) State.setTimeout(() => { const e = $('gfx-px-' + p); if (e) { e.style.background = 'rgba(0,0,0,.6)'; e.style.borderColor = 'var(--border)'; } }, spd(p * 20));
        }
        if ($('gfx-status')) $('gfx-status').textContent = s.t;
        setMetrics(i + 1, i + 1, 'O(像素)');
    }, spd(600 + i * 1000)));
    State.setTimeout(() => {
        explain('✓ 图形子系统就绪：后备缓冲、显存映射、清屏全部完成。', 'success');
        if ($('gfx-status')) $('gfx-status').textContent = '✓ graphics_setup 完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 1000));
};

// ===== M6-03 绘制像素 graphics_draw_pixel（src/graphics/graphics.c）=====
Simulators.drawPixel = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 绘制像素 graphics_draw_pixel =====', 'info');
    explain('所有更高层绘制（矩形/字符/图像）最终都落到这个最小单元。', 'info');
    explain('先比对 ignore_color，再边界检查，最后写 pixels[y*width+x]。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">draw_pixel(g, 5, 2, 蓝) 的判定流程</div>
            <div id="gfx-grid" style="display:grid;grid-template-columns:repeat(10,1fr);gap:2px;margin-bottom:12px;max-width:320px"></div>
            <div id="gfx-judge" style="display:flex;gap:8px;margin-bottom:10px">
                <div id="gfx-j0" style="flex:1;text-align:center;padding:8px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px;font-family:var(--mono)">ignore 色?</div>
                <div id="gfx-j1" style="flex:1;text-align:center;padding:8px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px;font-family:var(--mono)">x&lt;w && y&lt;h?</div>
                <div id="gfx-j2" style="flex:1;text-align:center;padding:8px 4px;background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:6px;font-size:10px;font-family:var(--mono)">写缓冲</div>
            </div>
            <div id="gfx-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备绘制 (5,2)…</div>
        </div>`);
    const COLS = 10, ROWS = 5, TX = 5, TY = 2;
    if ($('gfx-grid')) {
        let h = '';
        for (let i = 0; i < COLS * ROWS; i++) h += `<div id="gfx-px-${i}" style="aspect-ratio:1;background:rgba(0,0,0,.5);border:1px solid var(--border);border-radius:2px;transition:all .25s"></div>`;
        $('gfx-grid').innerHTML = h;
    }
    setMetrics(0, 0, 'O(1)');
    State.setTimeout(() => {
        explain('① ignore_color 检查：若像素等于 ignore 色则直接 return。', 'info');
        codeHL([4, 6]);
        if ($('gfx-j0')) { $('gfx-j0').style.borderColor = 'var(--yellow)'; $('gfx-j0').style.background = 'rgba(234,179,8,.12)'; $('gfx-j0').classList.add('node-flash'); }
        if ($('gfx-status')) $('gfx-status').textContent = 'ignore_color 比对（本次不命中）';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 命中 ignore 色才 return；本次蓝色不等于 ignore，继续。', 'info');
        codeHL([8, 10]);
        if ($('gfx-status')) $('gfx-status').textContent = '未命中 ignore 色，继续绘制';
    }, spd(1600));
    State.setTimeout(() => {
        explain('③ 边界检查：x < width && y < height。', 'info');
        codeHL([15]);
        if ($('gfx-j1')) { $('gfx-j1').style.borderColor = 'var(--blue)'; $('gfx-j1').style.background = 'rgba(0,229,255,.12)'; $('gfx-j1').classList.add('node-flash'); }
        const idx = TY * COLS + TX;
        const el = $('gfx-px-' + idx);
        if (el) { el.style.outline = '2px solid var(--blue)'; }
        if ($('gfx-status')) $('gfx-status').textContent = '(5,2) 在界内 ✓';
        setMetrics(1, 1, 'O(1)');
    }, spd(2600));
    State.setTimeout(() => {
        explain('④ pixels[y*width+x] = pixel：写入本地像素缓冲。', 'info');
        codeHL([17]);
        if ($('gfx-j2')) { $('gfx-j2').style.borderColor = 'var(--green)'; $('gfx-j2').style.background = 'rgba(34,197,94,.15)'; $('gfx-j2').classList.add('node-flash'); }
        const idx = TY * COLS + TX;
        const el = $('gfx-px-' + idx);
        if (el) { el.style.background = 'var(--blue)'; el.style.borderColor = 'var(--blue)'; el.style.outline = 'none'; el.classList.add('node-flash'); }
        if ($('gfx-status')) $('gfx-status').textContent = `pixels[${TY}*${COLS}+${TX}] = 蓝`;
        setMetrics(2, 2, 'O(1)');
    }, spd(3600));
    State.setTimeout(() => {
        explain('✓ 一个像素写入完成，矩形/字符/图像都由它千百次叠加而成。', 'success');
        if ($('gfx-status')) $('gfx-status').textContent = '✓ 像素 (5,2) 已绘制';
        codeHL();
        State.setRunning(mod, false);
    }, spd(4600));
};

// ===== M6-04 合成到屏幕 framebuffer（src/graphics/graphics.c）=====
Simulators.pasteFramebuffer = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 合成到屏幕 framebuffer =====', 'info');
    explain('把某图层局部像素按透明键裁剪后逐行拷到屏幕真实 framebuffer。', 'info');
    explain('源矩形裁剪 → 目标矩形裁剪 → 逐像素拷贝（跳过透明键）。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="display:flex;gap:14px;margin-bottom:12px">
                <div style="flex:1">
                    <div style="font-size:10px;color:var(--text-dim);margin-bottom:4px">源图层 pixels</div>
                    <div id="gfx-src" style="display:grid;grid-template-columns:repeat(6,1fr);gap:2px"></div>
                </div>
                <div id="gfx-pipe" class="viz-stage" style="flex:0.6;height:auto"></div>
                <div style="flex:1">
                    <div style="font-size:10px;color:var(--text-dim);margin-bottom:4px">屏幕 framebuffer</div>
                    <div id="gfx-dst" style="display:grid;grid-template-columns:repeat(6,1fr);gap:2px"></div>
                </div>
            </div>
            <div id="gfx-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备合成…</div>
        </div>`);
    const N = 36;
    // 源：含一个透明键(黑)区域，其余有色
    const srcColors = [];
    for (let i = 0; i < N; i++) srcColors.push((i % 7 === 0) ? null : 'var(--purple)'); // null = 透明键
    if ($('gfx-src')) {
        $('gfx-src').innerHTML = srcColors.map((c, i) =>
            `<div id="gfx-s-${i}" style="aspect-ratio:1;background:${c || 'rgba(0,0,0,.6)'};border:1px solid var(--border);border-radius:2px"></div>`).join('');
    }
    if ($('gfx-dst')) {
        let h = '';
        for (let i = 0; i < N; i++) h += `<div id="gfx-d-${i}" style="aspect-ratio:1;background:rgba(0,0,0,.5);border:1px solid var(--border);border-radius:2px;transition:all .2s"></div>`;
        $('gfx-dst').innerHTML = h;
    }
    setMetrics(0, 0, 'O(w·h)');
    State.setTimeout(() => {
        explain('① 源矩形裁剪到源图层范围（final_w/final_h）。', 'info');
        codeHL([8, 15]);
        if ($('gfx-status')) $('gfx-status').textContent = '源矩形裁剪';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 目标矩形裁剪到屏幕范围（clipped_w/clipped_h）。', 'info');
        codeHL([17, 25]);
        if ($('gfx-status')) $('gfx-status').textContent = '目标矩形裁剪到屏幕';
    }, spd(1600));
    State.setTimeout(() => {
        explain('③ 进入逐行逐像素拷贝循环。', 'info');
        codeHL([28, 31]);
        if ($('gfx-status')) $('gfx-status').textContent = '逐行逐像素拷贝…';
        flyBall($('gfx-pipe'), { dir: 'l2r', label: '→', color: 'var(--purple)', dur: '0.6s', top: '50%' });
    }, spd(2600));
    State.setTimeout(() => {
        explain('④ 透明键命中则 continue 跳过，不写屏。', 'info');
        codeHL([34, 37]);
        if ($('gfx-status')) $('gfx-status').textContent = '命中透明键 → 跳过';
    }, spd(3600));
    State.setTimeout(() => {
        explain('⑤ 其余像素写 screen->framebuffer[(y*scanline)+x]。', 'info');
        codeHL([40]);
        srcColors.forEach((c, i) => State.setTimeout(() => {
            const d = $('gfx-d-' + i);
            if (!d) return;
            if (c) { d.style.background = c; d.style.borderColor = c; }
            else { d.style.outline = '1px dashed var(--yellow)'; } // 透明键位置保留底色
        }, spd(i * 35)));
        if ($('gfx-status')) $('gfx-status').textContent = '有色像素写入屏幕 framebuffer';
        setMetrics(N, N, 'O(w·h)');
    }, spd(4600));
    State.setTimeout(() => {
        explain('✓ 图层已合成到真实屏幕，透明键位置保留底图（窗口/终端刷新的核心）。', 'success');
        if ($('gfx-status')) $('gfx-status').textContent = '✓ 合成完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(4600 + N * 35 + 400));
};

// ===== M6-05 位图字体加载 font_load（src/graphics/font.c）=====
Simulators.fontLoad = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 位图字体加载 font_load =====', 'info');
    explain('从 BMP 字体图按字符网格逐像素提取，非黑像素置位生成位图。', 'info');
    explain('每个字符变成一串 bit（1=画点，0=留白），缓存进 loaded_fonts。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">字体图中的字符 'A'（8×8 像素 → 位图）</div>
            <div style="display:flex;gap:18px;align-items:center;margin-bottom:12px">
                <div>
                    <div style="font-size:10px;color:var(--text-dim);margin-bottom:4px">源像素（黑/非黑）</div>
                    <div id="gfx-src" style="display:grid;grid-template-columns:repeat(8,1fr);gap:1px;width:160px"></div>
                </div>
                <div style="font-size:20px;color:var(--text-muted)">→</div>
                <div>
                    <div style="font-size:10px;color:var(--text-dim);margin-bottom:4px">字符位图（bit）</div>
                    <div id="gfx-bmp" style="display:grid;grid-template-columns:repeat(8,1fr);gap:1px;width:160px"></div>
                </div>
            </div>
            <div id="gfx-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">加载字体图…</div>
        </div>`);
    // 8x8 'A' 位图
    const A = [
        0,0,1,1,1,0,0,0,
        0,1,1,0,1,1,0,0,
        0,1,1,0,1,1,0,0,
        0,1,1,1,1,1,0,0,
        0,1,1,0,1,1,0,0,
        0,1,1,0,1,1,0,0,
        0,1,1,0,1,1,0,0,
        0,0,0,0,0,0,0,0
    ];
    if ($('gfx-src')) {
        $('gfx-src').innerHTML = A.map((b, i) =>
            `<div id="gfx-s-${i}" style="aspect-ratio:1;background:${b ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.7)'};border-radius:1px"></div>`).join('');
    }
    if ($('gfx-bmp')) {
        let h = '';
        for (let i = 0; i < 64; i++) h += `<div id="gfx-b-${i}" style="aspect-ratio:1;background:rgba(0,0,0,.4);border:1px solid var(--border);border-radius:1px;transition:all .15s"></div>`;
        $('gfx-bmp').innerHTML = h;
    }
    setMetrics(0, 0, '8×8 bit');
    State.setTimeout(() => {
        explain('① graphics_image_load：读入 BMP 字体图。', 'info');
        codeHL([4, 5]);
        if ($('gfx-status')) $('gfx-status').textContent = '读入字体图';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 按每字符 8×8 把字体图切成字符网格。', 'info');
        codeHL([8, 11]);
        if ($('gfx-status')) $('gfx-status').textContent = 'characters_per_row / total_rows';
    }, spd(1600));
    State.setTimeout(() => {
        explain('③ 为字符集 kzalloc 位图缓冲（每字符 width×height 个 bit）。', 'info');
        codeHL([14, 16]);
        if ($('gfx-status')) $('gfx-status').textContent = 'kzalloc 位图缓冲';
    }, spd(2600));
    State.setTimeout(() => {
        explain('④ 逐像素扫描：非黑像素 → 对应 bit 置 1。', 'info');
        codeHL([28, 34]);
        if ($('gfx-status')) $('gfx-status').textContent = '非黑像素 → bit 置 1';
        let on = 0;
        A.forEach((b, i) => State.setTimeout(() => {
            if (b) {
                const e = $('gfx-b-' + i);
                if (e) { e.style.background = 'var(--green)'; e.style.borderColor = 'var(--green)'; }
                on++;
                setMetrics(on, on, '8×8 bit');
            }
        }, spd(i * 45)));
    }, spd(3600));
    State.setTimeout(() => {
        explain('⑤ font_create 封装成 font，缓存进 loaded_fonts。', 'info');
        codeHL([38]);
        if ($('gfx-status')) $('gfx-status').textContent = "✓ 字符 'A' 位图生成";
    }, spd(3600 + 64 * 45 + 200));
    State.setTimeout(() => {
        explain('✓ 字体图变成可绘制的位图字体，是文字渲染的数据来源。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(3600 + 64 * 45 + 1000));
};

// ===== M6-06 绘制字符 font_draw（src/graphics/font.c）=====
Simulators.fontDraw = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 绘制字符 font_draw =====', 'info');
    explain('遍历字符位图每个 bit，置位的 bit 调 graphics_draw_pixel 画点。', 'info');
    explain('画完再 graphics_redraw_graphics_to_screen 把该区域刷到屏幕。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">逐 bit 绘制字符 'H' 到屏幕</div>
            <div id="gfx-bmp" style="display:grid;grid-template-columns:repeat(8,1fr);gap:1px;width:200px;margin-bottom:12px"></div>
            <div id="gfx-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备绘制字符…</div>
        </div>`);
    const H = [
        0,1,1,0,0,1,1,0,
        0,1,1,0,0,1,1,0,
        0,1,1,0,0,1,1,0,
        0,1,1,1,1,1,1,0,
        0,1,1,1,1,1,1,0,
        0,1,1,0,0,1,1,0,
        0,1,1,0,0,1,1,0,
        0,1,1,0,0,1,1,0
    ];
    if ($('gfx-bmp')) {
        $('gfx-bmp').innerHTML = H.map((b, i) =>
            `<div id="gfx-b-${i}" data-bit="${b}" style="aspect-ratio:1;background:rgba(0,0,0,.5);border:1px solid var(--border);border-radius:1px;transition:all .12s"></div>`).join('');
    }
    setMetrics(0, 0, 'O(w·h)');
    State.setTimeout(() => {
        explain('① 校验 font 与字符索引是否越界。', 'info');
        codeHL([6, 7]);
        if ($('gfx-status')) $('gfx-status').textContent = '校验 font / index';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 算出该字符位图在 character_data 中的起点。', 'info');
        codeHL([9, 10]);
        if ($('gfx-status')) $('gfx-status').textContent = 'character_index = idx × bytes_per_char';
    }, spd(1500));
    State.setTimeout(() => {
        explain('③ 双层循环遍历每个 bit（width × height）。', 'info');
        codeHL([11, 16]);
        if ($('gfx-status')) $('gfx-status').textContent = '遍历位图每个 bit';
    }, spd(2400));
    State.setTimeout(() => {
        explain('④ bit 置位 → graphics_draw_pixel 在对应坐标画 font_color。', 'info');
        codeHL([17, 20]);
        if ($('gfx-status')) $('gfx-status').textContent = '置位 bit → 画像素';
        let on = 0;
        H.forEach((b, i) => State.setTimeout(() => {
            const e = $('gfx-b-' + i);
            if (!e) return;
            if (b) { e.style.background = 'var(--yellow)'; e.style.borderColor = 'var(--yellow)'; e.classList.add('node-flash'); on++; setMetrics(on, on, 'O(w·h)'); }
        }, spd(i * 40)));
    }, spd(3300));
    State.setTimeout(() => {
        explain('⑤ graphics_redraw_graphics_to_screen 把字符区域刷到屏幕。', 'info');
        codeHL([25, 26]);
        if ($('gfx-status')) $('gfx-status').textContent = "✓ 字符 'H' 已刷到屏幕";
    }, spd(3300 + 64 * 40 + 200));
    State.setTimeout(() => {
        explain('✓ 一个字符画好；font_draw_text 循环它即可画整串字符串。', 'success');
        codeHL();
        State.setRunning(mod, false);
    }, spd(3300 + 64 * 40 + 1000));
};

// ===== M6-07 图形终端 terminal_create（src/graphics/terminal.c）=====
Simulators.terminalCreate = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 图形终端 terminal_create =====', 'info');
    explain('在 framebuffer 上划一块区域当文本终端：记录字体、光标、背景。', 'info');
    explain('是 print() 能在像素图形界面上输出文字的容器。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">在屏幕上圈定终端区域（绿框）</div>
            <div id="gfx-screen" style="position:relative;width:280px;height:150px;background:rgba(0,0,0,.5);border:1px solid var(--border);border-radius:6px;margin-bottom:12px">
                <div id="gfx-term" style="position:absolute;left:40px;top:30px;width:0;height:0;background:rgba(34,197,94,.12);border:2px solid var(--green);border-radius:4px;transition:all .5s;overflow:hidden">
                    <div id="gfx-cur" style="position:absolute;left:4px;top:4px;width:6px;height:12px;background:var(--green);opacity:0;transition:opacity .3s"></div>
                </div>
            </div>
            <div id="gfx-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">准备创建终端…</div>
        </div>`);
    setMetrics(0, 0, 'O(区域)');
    State.setTimeout(() => {
        explain('① 校验 font 与 graphics_info 非空。', 'info');
        codeHL([6, 7]);
        if ($('gfx-status')) $('gfx-status').textContent = '校验 font / graphics_info';
    }, spd(600));
    State.setTimeout(() => {
        explain('② 校验起点落在分辨率范围内。', 'info');
        codeHL([9, 12]);
        if ($('gfx-status')) $('gfx-status').textContent = '起点边界检查';
    }, spd(1600));
    State.setTimeout(() => {
        explain('③ kzalloc 一个 terminal 结构。', 'info');
        codeHL([14, 15]);
        if ($('gfx-status')) $('gfx-status').textContent = 'kzalloc terminal';
    }, spd(2600));
    State.setTimeout(() => {
        explain('④ 记录 font/font_color/光标行列/bounds。', 'info');
        codeHL([17, 26]);
        const t = $('gfx-term');
        if (t) { t.style.width = '200px'; t.style.height = '90px'; }
        const c = $('gfx-cur');
        if (c) c.style.opacity = '1';
        if ($('gfx-status')) $('gfx-status').textContent = '设字体/光标(0,0)/bounds';
        setMetrics(1, 1, 'O(区域)');
    }, spd(3600));
    State.setTimeout(() => {
        explain('⑤ terminal_background_save 备份背景，push 进终端向量。', 'info');
        codeHL([28, 29]);
        flyBall($('gfx-screen'), { dir: 'l2r', label: '终端', color: 'var(--green)', dur: '0.7s' });
        const t = $('gfx-term');
        if (t) t.classList.add('node-flash');
        if ($('gfx-status')) $('gfx-status').textContent = '备份背景 + push 终端向量';
        setMetrics(2, 2, 'O(区域)');
    }, spd(4600));
    State.setTimeout(() => {
        explain('✓ 图形终端创建完成，光标停在 (0,0)，可开始输出文字。', 'success');
        if ($('gfx-status')) $('gfx-status').textContent = '✓ 终端就绪';
        codeHL();
        State.setRunning(mod, false);
    }, spd(5600));
};

// ===== M6-08 终端写字符与换行 terminal_write（src/graphics/terminal.c）=====
Simulators.terminalWrite = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 终端写字符与换行 =====', 'info');
    explain('处理 \\n 换行、退格；普通字符算出绝对像素坐标 font_draw 后推进光标。', 'info');
    explain('到行末自动折行，是终端逐字符输出的核心。', 'info');
    viz(`
        <div style="padding:16px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">在终端网格里逐字符输出 "Hi\\nOK"</div>
            <div id="gfx-term" style="display:grid;grid-template-columns:repeat(6,1fr);gap:3px;width:240px;margin-bottom:12px"></div>
            <div id="gfx-cursor" style="font-family:var(--mono);font-size:11px;color:var(--green);margin-bottom:8px">光标：row 0, col 0</div>
            <div id="gfx-status" style="padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center;font-family:var(--mono)">等待输入…</div>
        </div>`);
    const COLS = 6, ROWS = 3;
    if ($('gfx-term')) {
        let h = '';
        for (let i = 0; i < COLS * ROWS; i++) h += `<div id="gfx-cell-${i}" style="aspect-ratio:1;background:rgba(0,0,0,.4);border:1px solid var(--border);border-radius:3px;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:14px;color:var(--green);transition:all .2s"></div>`;
        $('gfx-term').innerHTML = h;
    }
    setMetrics(0, 0, '逐字符');
    // 输入序列：H i \n O K  → (row,col)
    const seq = [
        { ch: 'H', nl: false, row: 0, col: 0 },
        { ch: 'i', nl: false, row: 0, col: 1 },
        { ch: '\\n', nl: true, row: 1, col: 0 },
        { ch: 'O', nl: false, row: 1, col: 0 },
        { ch: 'K', nl: false, row: 1, col: 1 }
    ];
    const setCursor = (r, c) => { if ($('gfx-cursor')) $('gfx-cursor').textContent = `光标：row ${r}, col ${c}`; };
    State.setTimeout(() => {
        explain('① 普通字符：terminal_abs_x_for_next_character 算绝对像素坐标。', 'info');
        codeHL([21, 22]);
        if ($('gfx-status')) $('gfx-status').textContent = 'abs_x = abs + col×字宽';
    }, spd(600));
    State.setTimeout(() => {
        explain('② font_draw 在该坐标画字符，再 update_position 推进光标。', 'info');
        codeHL([23, 24]);
        if ($('gfx-status')) $('gfx-status').textContent = 'font_draw + 推进光标';
    }, spd(1600));
    // 逐字符演示
    seq.forEach((s, i) => State.setTimeout(() => {
        if (s.nl) {
            explain("③ 遇到 '\\n' → terminal_handle_newline：换行回首列。", 'info');
            codeHL([9, 13]);
            setCursor(s.row, s.col);
            if ($('gfx-status')) $('gfx-status').textContent = '换行 → row+1, col=0';
        } else {
            const idx = s.row * COLS + s.col;
            const cell = $('gfx-cell-' + idx);
            if (cell) { cell.textContent = s.ch; cell.style.background = 'rgba(34,197,94,.18)'; cell.style.borderColor = 'var(--green)'; cell.classList.add('node-flash'); }
            setCursor(s.row, s.col + 1);
            if (i < 2) codeHL([21, 24]);
            if ($('gfx-status')) $('gfx-status').textContent = `画字符 '${s.ch}' @ (row ${s.row}, col ${s.col})`;
        }
        setMetrics(i + 1, i + 1, '逐字符');
    }, spd(2600 + i * 800)));
    State.setTimeout(() => {
        explain('✓ 终端逐字符输出完成，换行/折行/光标推进全部由 terminal_write 驱动。', 'success');
        if ($('gfx-status')) $('gfx-status').textContent = '✓ 输出 "Hi/OK" 完成';
        codeHL();
        State.setRunning(mod, false);
    }, spd(2600 + seq.length * 800 + 400));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
